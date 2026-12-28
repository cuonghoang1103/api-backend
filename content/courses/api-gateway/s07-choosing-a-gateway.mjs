/**
 * api-gateway — Chapter 7 — Choosing a gateway / Chương 7 — Chọn gateway nào
 * Soạn: Gemini Neon (agy gemini-4-neon-high) theo scratchpad agy-a-api-gateway/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật, URL GET 200, link bài có thật, chống trùng DA-CO.md)
 * · soát kiến thức Gemini Carbon (agy gemini-4-carbon-high). Ghép bằng ghep.mjs 2026-12-28T04:53. GIỮ slug + title chương (seeder neo bằng chúng).
 */
export default {
  title: "Chapter 7 — Choosing a gateway|||Chương 7 — Chọn gateway nào",
  description: "Kong, Nginx, AWS API Gateway, Apigee, Spring Cloud Gateway — so trên cùng tiêu chí.",
  lessons: [
    {
      title: "7.1 — Kong vs plain Nginx|||7.1 — Kong so với Nginx thuần",
      slug: "api-gateway-7-1-kong-vs-nginx",
      type: "LESSON",
      isFreePreview: true,
      description: "Hiểu kiến trúc Kong chạy trên OpenResty/Nginx, đặt cùng một yêu cầu API LabFlow lên bàn cân giữa tự viết nginx.conf và dùng plugin Kong 3.9 OSS, đo độ trễ thật và bẫy bảo mật bằng ba demo Node.js.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 7 · Lesson 7.1 · Choosing a Gateway</span>
<h2>Kong vs. plain Nginx: Kong runs on OpenResty/Nginx, so the real choice is plugins vs. hand-written config</h2>
<p class="lead">Every backend developer who already knows Nginx asks the exact same question in system reviews and job interviews: <em>"If Kong is built on top of Nginx anyway, why not just write a smarter <code>nginx.conf</code> and skip installing Kong?"</em> In this lesson, you will look under Kong&#39;s hood to see how <strong>OpenResty</strong>, <strong>LuaJIT</strong>, and Nginx&#39;s request lifecycle phases actually work; implement the <strong>exact same 5-in-1 LabFlow API requirement</strong> side by side in plain <code>nginx.conf</code> and declarative <code>kong.yml</code>; measure real latency overhead and security pitfalls with three runnable Node.js demos; and learn the exact engineering line where staying on plain Nginx beats Kong — and where Kong pays for itself ten times over.</p>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/nginx/learn?lessonSlug=nginx-3-1-proxy-pass">Nginx 3.1 (proxy_pass and the trailing slash)</a>, <a href="/courses/nginx/learn?lessonSlug=nginx-7-1-limit-req">Nginx 7.1 (limit_req and burst modes)</a>, <a href="/courses/nginx/learn?lessonSlug=nginx-7-2-khoa-gioi-han">Nginx 7.2 (rate-limit keys)</a>, <a href="/courses/nginx/learn?lessonSlug=nginx-8-2-if-la-quy-du">Nginx 8.2 (why if is evil)</a>, <a href="/courses/nginx/learn?lessonSlug=nginx-8-3-map">Nginx 8.3 (map lookup tables)</a>, <a href="/courses/nginx/learn?lessonSlug=nginx-9-1-khoi-upstream">Nginx 9.1 (upstream load balancing)</a>, and <a href="/courses/nginx/learn?lessonSlug=nginx-9-5-deploy-khong-rot-request">Nginx 9.5 (zero-downtime reload)</a>: you already know how plain Nginx proxies requests, balances upstreams, maps variables, limits rates per zone, and reloads workers. This lesson does NOT re-teach Nginx directives from scratch — instead, it puts <strong>plain Nginx and Kong head to head on the exact same API governance requirement</strong> so you understand what OpenResty/Kong adds, what it costs, and which tool belongs in your stack.</p></div>

<h3>1. Under the hood: Kong IS Nginx + OpenResty + a Plugin Engine</h3>
<p>First, let us clear up the biggest misconception beginners carry into architecture interviews: <strong>Kong is NOT a rival C web server written from scratch to replace Nginx.</strong> Kong Gateway literally runs <em>on top of</em> <strong>OpenResty</strong>, which itself embeds the official <strong>Nginx C core</strong> alongside a high-speed <strong>LuaJIT</strong> runtime (a Just-In-Time compiler for the Lua programming language) and non-blocking Lua libraries (<code>lua-resty-*</code>).</p>
<p>Picture our multi-company office building analogy one more time:</p>
<ul>
  <li><strong>Plain Nginx</strong> is the steel lobby structure with ultra-fast automated glass sliding doors and a static directory board bolted to the wall (<code>nginx.conf</code>). It moves thousands of visitors per second using tiny electricity (RAM), as long as the rules are simple and rarely change.</li>
  <li><strong>OpenResty</strong> wires programmable smart sensors and non-blocking intercoms into every checkpoint of those exact same sliding doors (using LuaJIT inside Nginx&#39;s event loop) — so you can run real program logic as each visitor walks in, without blocking the doors.</li>
  <li><strong>Kong Gateway</strong> is a complete, pre-built reception operating system installed on top of OpenResty: it gives you a structured database or YAML registry of tenants (<strong>Services</strong>, <strong>Routes</strong>, <strong>Upstreams</strong>, <strong>Consumers</strong>, <strong>Credentials</strong>) and snap-in modules (<strong>Plugins</strong>) for badge checks, turnstile quotas, CORS, tracing, and logging — so you never hand-wire fragile scripts from scratch.</li>
</ul>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Layer 4 — Kong Control &amp; Plugins</span><span class="lz-v">Declarative YAML (<code>kong.yml</code> / <code>decK</code>) or PostgreSQL Admin API, dynamic Radix/expression router, Consumer/Credential model, and ordered OSS plugins (<code>key-auth</code>, <code>jwt</code>, <code>rate-limiting</code>, <code>cors</code>, <code>prometheus</code>).</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 3 — Kong Runtime &amp; PDK</span><span class="lz-v">Kong&#39;s Lua core and Plugin Development Kit (PDK) hooked directly into Nginx request phases, plus shared worker memory dictionaries (<code>lua_shared_dict</code>) and non-blocking Redis/DB sockets.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 2 — OpenResty (Nginx + LuaJIT)</span><span class="lz-v">Embeds <code>ngx_http_lua_module</code> and LuaJIT inside Nginx worker processes, providing non-blocking <em>cosockets</em> so Lua code talking to Redis or PostgreSQL never freezes the worker event loop.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 1 — Nginx C Core</span><span class="lz-v">Master + worker process model, event-driven non-blocking I/O (<code>epoll</code>/<code>kqueue</code>), TLS termination, HTTP/1.1 &amp; HTTP/2 parsing, keep-alive connection pooling to upstreams.</span></div>
</div>

<h4>How a single HTTP request flows through OpenResty / Kong phases</h4>
<p>When you boot a <code>kong:3.9</code> container, Kong actually compiles its own internal <code>nginx-kong.conf</code> file and launches Nginx workers. As each HTTP request arrives on port <code>8000</code> (or <code>8443</code>), it travels through <strong>Nginx&#39;s built-in lifecycle phases</strong> — and Kong simply runs each enabled plugin inside the exact phase it registers for, sorted by plugin priority (for example, <code>cors</code> and <code>key-auth</code> execute <em>before</em> <code>rate-limiting</code> so unauthenticated spam never burns a paying partner&#39;s quota!):</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Phase 1 — rewrite</span><span class="lz-t">Early ID &amp; Context</span><span class="lz-d"><code>rewrite_by_lua</code>: generates or reads <code>X-Request-Id</code> (<code>correlation-id</code>) and prepares request context before routing/auth.</span></div>
  <div class="lz-step"><span class="lz-k">Phase 2 — access</span><span class="lz-t">Route, Auth &amp; Quota</span><span class="lz-d"><code>access_by_lua</code>: Kong&#39;s dynamic router matches Service/Route, then executes <code>cors</code> &rarr; <code>key-auth</code>/<code>jwt</code> &rarr; <code>rate-limiting</code>. Any failure short-circuits immediately (<code>401</code>/<code>429</code>).</span></div>
  <div class="lz-step"><span class="lz-k">Phase 3 — balancer / proxy</span><span class="lz-t">Upstream Forward</span><span class="lz-d"><code>balancer_by_lua</code> selects a healthy target (weighted/consistent-hash) and Nginx&#39;s C core streams the HTTP request over a pooled keep-alive socket.</span></div>
  <div class="lz-step"><span class="lz-k">Phase 4 — header_filter &amp; log</span><span class="lz-t">Headers &amp; Telemetry</span><span class="lz-d"><code>header_filter_by_lua</code> attaches <code>RateLimit-*</code> and CORS headers (even on errors!); <code>log_by_lua</code> ships JSON logs and updates Prometheus counters asynchronously after responding.</span></div>
</div>

<p><strong>What if a custom Lua plugin runs slow blocking code inside <code>access_by_lua</code>?</strong> Because LuaJIT runs <em>inside</em> the same single-threaded Nginx worker event loop, blocking OS calls (like synchronous file I/O or heavy CPU loops) freeze every other concurrent connection handled by that worker! Official Kong plugins avoid this by using OpenResty&#39;s non-blocking cosockets (for Redis, HTTP logs, or OIDC) and offloading log shipping to the asynchronous <code>log</code> phase.</p>

<h3>2. Same requirement, two implementations: hand-written <code>nginx.conf</code> vs. Kong 3.9 OSS plugins</h3>
<p>Abstract comparisons ("Kong has plugins, Nginx has configs") never stick in real engineering work. Let us take <strong>one concrete LabFlow requirement</strong> from a real sprint ticket — <em>"Expose the Bookings Partner API at <code>/api/bookings</code>"</em> — with five everyday production rules:</p>
<ol>
  <li><strong>API Key authentication &amp; identity forwarding:</strong> Only valid partner keys (<code>partner-free</code>, <code>partner-pro</code>) may enter; unknown keys receive <code>401</code>. Forward verified <code>X-Consumer-Username</code> to <code>bookings-service</code> while <strong>stripping any forged header</strong> from the client.</li>
  <li><strong>Per-plan rate limiting:</strong> <code>partner-free</code> gets <code>2 req/min</code>; <code>partner-pro</code> gets <code>5 req/min</code>. Excess calls must return <strong>HTTP <code>429 Too Many Requests</code></strong> (RFC 6585) with <code>Retry-After</code> and remaining-quota headers.</li>
  <li><strong>Strict CORS for the LabFlow web app:</strong> Allow <code>https://labflow.edu.vn</code> (including <code>OPTIONS</code> preflight) — and keep CORS headers present even when the gateway returns <code>401</code> or <code>429</code> so the browser frontend can read the error cleanly instead of throwing a mysterious opaque CORS error!</li>
  <li><strong>Correlation ID:</strong> Attach a unique <code>X-Request-Id</code> to every request and response for log tracing (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-5-3-tracing">Lesson 5.3</a>).</li>
  <li><strong>Fast key revocation &amp; multi-node scaling:</strong> Revoke a leaked partner key rapidly without breaking syntax, and enforce the exact same quota when running <strong>2+ gateway instances</strong> behind a load balancer.</li>
</ol>

<h4>Attempt A — Building all 5 rules by hand in plain open-source <code>nginx.conf</code></h4>
<p><em>(Illustrative config — NOT executed on the authoring machine because Nginx is not installed here; the exact behavioral differences and pitfalls are demonstrated live in Node.js Demos 1–3 below.)</em></p>

<pre><code class="language-text"><span class="tok-comment"># nginx.conf — attempting all 5 LabFlow partner API rules in plain OSS Nginx</span>
<span class="tok-comment"># (illustrative only — not run on the authoring machine)</span>
events {}
http {
  <span class="tok-comment"># 1. Hand-maintained key-to-consumer &amp; tier tables (edit + reload for EVERY partner!)</span>
  map &#36;http_apikey &#36;consumer_name {
    default       "";
    "key-free-01" "partner-free";
    "key-pro-01"  "partner-pro";
  }
  map &#36;http_apikey &#36;free_rl_key {
    default       "";
    "key-free-01" "partner-free";
  }
  map &#36;http_apikey &#36;pro_rl_key {
    default       "";
    "key-pro-01"  "partner-pro";
  }
  map &#36;http_origin &#36;cors_origin {
    default                    "";
    "https://labflow.edu.vn"   "https://labflow.edu.vn";
  }

  <span class="tok-comment"># 2. Two local-RAM zones (NOT shared across 2 Nginx nodes in OSS!)</span>
  limit_req_zone &#36;free_rl_key zone=plan_free:10m rate=2r/m;
  limit_req_zone &#36;pro_rl_key  zone=plan_pro:10m  rate=5r/m;

  upstream bookings_upstream {
    server bookings-service:8080;
    keepalive 32;
  }

  server {
    listen 80;

    location /api/bookings {
      <span class="tok-comment"># 3. CORS preflight + headers (MUST write &#39;always&#39; or 401/429 lose CORS!)</span>
      add_header Access-Control-Allow-Origin &#36;cors_origin always;
      if (&#36;request_method = OPTIONS) {
        add_header Access-Control-Allow-Origin &#36;cors_origin always;
        add_header Access-Control-Allow-Headers "apikey, Content-Type" always;
        return 204;
      }

      <span class="tok-comment"># 4. Reject unknown keys (remember Nginx &#39;if&#39; quirks inside location!)</span>
      if (&#36;consumer_name = "") { return 401; }

      <span class="tok-comment"># 5. Rate limit: MUST set 429 explicitly (Nginx default is 503!).</span>
      <span class="tok-comment">#    Still NO native RateLimit-Remaining or Retry-After headers!</span>
      limit_req_status 429;
      limit_req zone=plan_free burst=1 nodelay;
      limit_req zone=plan_pro  burst=2 nodelay;

      <span class="tok-comment"># 6. Forward verified identity + built-in &#36;request_id</span>
      proxy_http_version 1.1;
      proxy_set_header Connection "";
      proxy_set_header X-Consumer-Username &#36;consumer_name;
      proxy_set_header X-Request-Id &#36;request_id;
      add_header X-Request-Id &#36;request_id always;

      proxy_pass http://bookings_upstream/v1/bookings;
    }
  }
}</code></pre>

<p>Look closely at what just happened in that 60-line <code>nginx.conf</code> — even for <em>just one route and two partners</em>:</p>
<ul>
  <li><strong>Every new partner or tier multiplies <code>map</code> blocks:</strong> Add 40 partners across 4 plans and 6 routes, and you are hand-editing hundreds of lines of static text, praying no typo slips into a copy-pasted <code>location</code> block.</li>
  <li><strong>Subtle silent defaults wait to bite you:</strong> Forget <code>limit_req_status 429;</code> and Nginx silently returns <strong><code>503 Service Temporarily Unavailable</code></strong> (making clients and monitoring think your server crashed!). Forget <code>always</code> on <code>add_header</code> and browsers fail with opaque CORS errors on every <code>401</code>/<code>429</code>. Add ONE <code>proxy_set_header</code> inside a nested <code>location</code> and Nginx <strong>silently erases every inherited <code>proxy_set_header</code></strong> from the parent <code>server</code> block!</li>
  <li><strong>Three hard walls in open-source plain Nginx:</strong>
    <ol>
      <li><em>No native <code>RateLimit-Remaining</code> / <code>Retry-After</code> headers</em> from <code>limit_req</code>.</li>
      <li><em>No shared rate-limit state across 2+ Nginx nodes:</em> <code>limit_req_zone</code> lives only in each node&#39;s local RAM — running 2 Nginx replicas behind a load balancer quietly doubles every attacker&#39;s quota!</li>
      <li><em>No native JWT signature verification:</em> Open-source Nginx cannot validate RS256/HS256 JWT signatures or <code>exp</code> claims out of the box (that belongs to commercial <strong>NGINX Plus</strong>). Teams trying to force plain Nginx to check JWTs end up adding <strong><code>auth_request</code></strong> (an extra internal HTTP round-trip to a separate auth service on <em>every single API call</em>, measured in Demo 2!), writing <strong>NJS</strong> (<code>ngx_http_js_module</code>), or writing custom <strong>OpenResty Lua</strong> — slowly rebuilding a worse, untested Kong by hand!</li>
    </ol>
  </li>
</ul>

<h4>Attempt B — The exact same 5 rules in declarative Kong 3.9 OSS (<code>kong.yml</code>)</h4>
<p><em>(Declarative config for <code>kong:3.9</code> OSS DB-less — NOT executed on the authoring machine because Docker/Kong are not installed here; the exact plugin pipeline and in-memory reload behavior run live in Demo 1 below. Remember: <code>developer.konghq.com</code> docs cover newer licensed releases such as 3.17, whereas every plugin and field below exists in open-source <code>kong:3.9</code>.)</em></p>

<pre><code class="language-yaml"><span class="tok-comment"># kong.yml — exact same 5 LabFlow partner API rules in Kong 3.9 OSS (DB-less)</span>
_format_version: "3.0"
_transform: true

services:
  - name: bookings-service
    url: http://bookings-service:8080/v1/bookings
    routes:
      - name: bookings-partner-route
        paths: ["/api/bookings"]
        strip_path: true
    plugins:
      <span class="tok-comment"># Service-scoped plugins automatically guard EVERY route under bookings-service!</span>
      - name: correlation-id
        config:
          header_name: X-Request-Id
          generator: uuid#counter
          echo_downstream: true
      - name: cors
        config:
          origins: ["https://labflow.edu.vn"]
          methods: ["GET", "POST", "OPTIONS"]
          headers: ["apikey", "Content-Type"]
          credentials: false
      - name: key-auth
        config:
          key_names: ["apikey"]
          hide_credentials: true   <span class="tok-comment"># strips raw API key before forwarding to backend</span>

consumers:
  - username: partner-free
    keyauth_credentials:
      - key: key-free-01
    plugins:
      - name: rate-limiting
        config:
          minute: 2
          policy: local            <span class="tok-comment"># swap to policy: redis + redis_host for 2+ Kong nodes!</span>
          fault_tolerant: true     <span class="tok-comment"># fail-open if Redis drops (see Lesson 3.2)</span>
          hide_client_headers: false
  - username: partner-pro
    keyauth_credentials:
      - key: key-pro-01
    plugins:
      - name: rate-limiting
        config:
          minute: 5
          policy: local
          fault_tolerant: true
          hide_client_headers: false</code></pre>

<p>To validate and push this config into your local Docker <code>kong:3.9</code> container (and test with <code>curl</code> — always storing sample keys in shell variables first):</p>

<pre><code class="language-bash"><span class="tok-comment"># Validate declarative YAML before pushing (never push broken config!)</span>
deck file validate kong.yml

<span class="tok-comment"># Push atomically into DB-less Kong&#39;s local-only Admin API (127.0.0.1:8001)</span>
curl -sS -X POST http://127.0.0.1:8001/config -F config=@kong.yml

<span class="tok-comment"># Test with partner-free key + browser Origin header</span>
KEY_FREE=key-free-01
curl -i -H "Origin: https://labflow.edu.vn" -H "apikey: $KEY_FREE" http://127.0.0.1:8000/api/bookings</code></pre>

<p><em>What you will see against a live local <code>kong:3.9</code> container: <code>POST /config</code> returns <code>HTTP 201 Created</code> and swaps the consumer/plugin table in memory immediately; requests #1 and #2 return <code>HTTP 200</code> with <code>RateLimit-Limit: 2</code>, <code>RateLimit-Remaining: 1</code> then <code>0</code>, <code>X-Request-Id</code>, and <code>Access-Control-Allow-Origin: https://labflow.edu.vn</code> (while <code>bookings-service</code> receives verified <code>X-Consumer-Username: partner-free</code> and never sees the raw API key because <code>hide_credentials: true</code>); request #3 returns <code>HTTP 429 Too Many Requests</code> with <code>Retry-After</code> AND preserves the CORS header!</em></p>

<h4>Side-by-side comparison table: plain Nginx OSS vs. Kong 3.9 OSS</h4>
<table>
  <thead>
    <tr><th>Criterion</th><th>Plain Nginx (OSS)</th><th>Kong Gateway 3.9 (OSS on OpenResty)</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Core engine</strong></td><td>Nginx C event loop</td><td>Same Nginx C event loop + OpenResty LuaJIT + Kong PDK</td></tr>
    <tr><td><strong>Config model</strong></td><td>Static text file (<code>nginx.conf</code>), <code>location</code>/<code>map</code>/<code>if</code></td><td>Structured entities (Service, Route, Upstream, Consumer, Plugin) in YAML or PostgreSQL</td></tr>
    <tr><td><strong>API Keys &amp; JWT</strong></td><td>Manual <code>map</code> (keys only); NO native JWT verify in OSS (needs NGINX Plus, NJS, <code>auth_request</code>, or custom Lua)</td><td>Built-in <code>key-auth</code>, <code>jwt</code> (set <code>claims_to_verify: [exp]</code>), <code>oauth2</code>, <code>acl</code>, auto consumer headers</td></tr>
    <tr><td><strong>Rate limiting</strong></td><td><code>limit_req</code> (leaky bucket, default 503, no <code>RateLimit-*</code> headers, single-node RAM only)</td><td><code>rate-limiting</code> plugin (per consumer/route, 429 + <code>Retry-After</code> + <code>RateLimit-*</code>, supports shared <strong>Redis</strong> across nodes)</td></tr>
    <tr><td><strong>Config update / key revoke</strong></td><td>Edit text &rarr; <code>nginx -t</code> &rarr; <code>nginx -s reload</code> (forks new worker processes, drains old ones)</td><td>DB-less: <code>POST /config</code> atomic in-memory swap (no worker fork); DB mode: live Admin API CRUD</td></tr>
    <tr><td><strong>Static files &amp; Web SSR edge</strong></td><td><strong>Best in class</strong> (<code>sendfile</code>, tiny overhead)</td><td>Not designed as a static file / web asset server</td></tr>
    <tr><td><strong>Idle RAM &amp; complexity</strong></td><td>Very low (~tens of MB), 1 binary, zero extra DB</td><td>Higher (OpenResty + LuaJIT workers; DB mode also needs PostgreSQL)</td></tr>
    <tr><td><strong>Per-request latency</strong></td><td>Lowest baseline (pure C forwarding)</td><td>Tiny in-process plugin overhead (sub-ms locally; external Redis/OIDC adds network RTT)</td></tr>
    <tr><td><strong>Observability</strong></td><td>Custom <code>log_format</code> + basic <code>stub_status</code></td><td>Built-in <code>prometheus</code>, <code>opentelemetry</code>, <code>http-log</code>, <code>file-log</code>, <code>correlation-id</code></td></tr>
    <tr><td><strong>Best fit</strong></td><td>Static site, 1–2 backends, monolith VPS (like <code>cuongthai.com</code>), outer TLS edge</td><td>Multi-service API platform, external API consumers/plans, multi-team GitOps gateway</td></tr>
  </tbody>
</table>

<div class="pitfall co-tieu-de"><p><strong>Trap 1 — swinging to either extreme ("Nginx cannot rate-limit by API key" vs. "just bolt <code>auth_request</code> + 200 lines of <code>if</code> onto Nginx to save installing Kong").</strong> Both extremes fail senior interviews! Be exact: plain Nginx <em>can</em> rate-limit by a custom header using <code>limit_req_zone &#36;http_apikey</code> and <code>map</code> tables — it simply lacks a first-class Consumer registry, standard RFC 6585 headers, and multi-node shared counters in OSS. Conversely, bolting <code>auth_request</code> onto every API call to avoid Kong adds an extra internal HTTP round-trip and failure point per request (proven in Demo 2!), while maintaining hundreds of hand-written <code>map</code>/<code>if</code>/<code>location</code> blocks invites silent security regressions (proven in Demo 3!).</p></div>

<h3>3. Reload mechanics, RAM footprint, and why <code>cuongthai.com</code> still runs plain Nginx</h3>
<p>Before jumping to "Kong is always better", stop and think like an engineer who actually pays the VPS bill and wakes up at 3 AM when RAM runs out. Running Kong on top of OpenResty brings three real operational costs that plain Nginx does not have:</p>
<ol>
  <li><strong>Memory footprint:</strong> Plain Nginx with a clean reverse-proxy config uses only a small slice of RAM. Kong loads OpenResty, LuaJIT VM instances per worker, the dynamic router cache, and plugin code — easily consuming hundreds of megabytes even at low traffic, and even more if you run Kong in PostgreSQL DB mode instead of DB-less mode.</li>
  <li><strong>Another layer to upgrade and patch:</strong> With plain Nginx, you track Nginx security advisories. With Kong, you track Kong + OpenResty + plugin compatibility — and remember from <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-0-2-cai-dat">Lesson 0.2</a> that <code>kong:3.9</code> is an open-source image while newer docs on <code>developer.konghq.com</code> include paid Enterprise plugins (<code>openid-connect</code>, <code>rate-limiting-advanced</code>, <code>canary</code>, <code>mtls-auth</code>).</li>
  <li><strong>Worker reload vs. in-memory config swap (know the nuance!):</strong>
    <ul>
      <li>In plain Nginx, <code>nginx -s reload</code> tells the master process to spawn a <strong>brand-new generation of worker processes</strong> while old workers drain existing connections. That works gracefully (zero dropped requests), <em>unless</em> you reload every 5 seconds with long-lived WebSocket/SSE connections — then multiple generations of old workers pile up in RAM!</li>
      <li>In <strong>Kong DB-less mode</strong>, <code>POST /config</code> parses the new <code>kong.yml</code> and swaps routing/consumer tables <strong>atomically in shared memory inside the existing workers</strong> — zero worker fork! Note carefully: in DB-less mode, the Admin API is still read-only for single-key deletes (you still push the full updated <code>kong.yml</code> file). Only <strong>Kong DB mode (PostgreSQL)</strong> lets you revoke one key with a single <code>DELETE</code> call without pushing the whole file.</li>
    </ul>
  </li>
</ol>

<div class="note-ct"><p><strong>Real-world decision — why <code>cuongthai.com</code> stays on plain Nginx today:</strong> Look at <code>cuongthai.com</code>&#39;s real production architecture: <code>Cloudflare (DNS + proxy) &rarr; nginx &rarr; Docker Compose</code> on a single <strong>6 GB RAM VPS</strong> running Next.js, one Express + TypeScript backend, PostgreSQL, and Redis. Adding Kong right now would eat precious RAM on a VPS that already had to move Docker image builds off the box after OOM <code>exit 137</code> kills — for <strong>zero business gain</strong>, because <code>cuongthai.com</code> has one backend API, no third-party Free/Pro API key customers, and no multi-service routing sprawl. And notice: the real front-door errors <code>cuongthai.com</code> actually hit — like the <strong>18/08/2026</strong> wrong Dockerfile (Alpine/musl + glibc Prisma) causing <strong>502 Bad Gateway for ~7 minutes</strong>, or <strong>Cloudflare cutting requests past ~100–125 seconds with HTTP 524</strong> — would have happened identically behind Kong too! Use plain Nginx until you genuinely hit multi-service / multi-consumer API needs.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Trap 2 — installing Kong (plus PostgreSQL) on a tiny single-backend monolith VPS, OR assuming Kong DB-less supports single-key Admin API deletes.</strong> A gateway is an engineering trade-off, not a status badge. On a 1-backend monolith VPS, plain Nginx is simpler, uses far less RAM, and has fewer moving parts. And if you <em>do</em> adopt Kong, know which mode you picked (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-0-2-cai-dat">Lesson 0.2</a>): DB-less swaps the entire declarative YAML in RAM via <code>POST /config</code> (great for GitOps with <code>decK</code>), whereas live per-key CRUD via Admin API requires PostgreSQL DB mode.</p></div>

<h3>4. Hands-on step-by-step: 3 real Node.js demos comparing both models</h3>
<p>Following our strict two-layer rule: the three scripts below are <strong>self-contained Node.js 22+ programs running locally on <code>127.0.0.1</code></strong> (ports <code>21430–21442</code>, zero external dependencies). Every <code>.out</code> block is copied verbatim from a single execution on the authoring machine (macOS arm64, <strong>Node v26.8.1</strong> — exact millisecond figures in Demo 2 will differ on your laptop). Meanwhile, the <code>nginx.conf</code>, <code>kong.yml</code>, and <code>curl</code> blocks in Section 2 above were NOT executed on this machine and are ready for your local Docker setup.</p>

<h4>Demo 1 — Exact same 5-in-1 LabFlow request: hand-written Nginx model vs. OpenResty/Kong phased pipeline</h4>
<p><code>chay/api-gateway-7-1-kong-vs-nginx/01-luong-openresty-va-plugin.mjs</code> runs both proxy models side by side in front of <code>bookings-service</code> (<code>:21432</code>), testing an invalid key with a browser <code>Origin</code>, 3 calls from <code>partner-free</code> (quota 2/min) with a spoofed <code>X-Consumer-Username: admin-spoofed</code> header, and revoking <code>key-pro-01</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Excerpt from chay/api-gateway-7-1-kong-vs-nginx/01-luong-openresty-va-plugin.mjs</span>
<span class="tok-comment">// OpenResty/Kong phased pipeline: rewrite -&gt; access (cors -&gt; key-auth -&gt; rate-limiting) -&gt; proxy -&gt; header_filter -&gt; log</span>
phases.push(&#39;rewrite:correlation-id&#39;);
phases.push(&#39;access:cors&#39;);
if (ctx.origin === ALLOWED_ORIGIN) ctx.corsHeader = ctx.origin;

phases.push(&#39;access:key-auth&#39;);
const entry = kongConsumers.get(req.headers[&#39;apikey&#39;] || &#39;&#39;);
if (!entry) return sendShortCircuit(401, { message: &#39;Invalid authentication credentials&#39; });

phases.push(&#39;access:rate-limiting&#39;);
const used = (kongCounters.get(entry.consumer) ?? 0) + 1;
kongCounters.set(entry.consumer, used);
if (used &gt; entry.limit) {
  ctx.rateHeaders[&#39;Retry-After&#39;] = &#39;60&#39;;
  return sendShortCircuit(429, { message: &#39;API rate limit exceeded&#39; });
}</code></pre>

<p>Run <code>node chay/api-gateway-7-1-kong-vs-nginx/01-luong-openresty-va-plugin.mjs</code> — real output:</p>

<div class="out">Demo 1: Plain Nginx config model vs OpenResty/Kong phased plugin pipeline

=== Scenario A: Invalid API key with browser Origin header ===
  [Plain Nginx model] HTTP 401 | CORS=MISSING (forgot always!)
  [Kong plugin model] HTTP 401 | CORS=https://labflow.edu.vn | phases=rewrite:correlation-id -&gt; access:cors -&gt; access:key-auth -&gt; header_filter -&gt; log

=== Scenario B: partner-free sends 3 requests (quota = 2/min) + spoofed X-Consumer-Username ===
  Req #1 | Plain Nginx -&gt; HTTP 200 (backend_saw=partner-free | rem=none)
  Req #1 | Kong Plugin -&gt; HTTP 200 (backend_saw=partner-free | rem=1)
  Req #2 | Plain Nginx -&gt; HTTP 200 (backend_saw=partner-free | rem=none)
  Req #2 | Kong Plugin -&gt; HTTP 200 (backend_saw=partner-free | rem=0)
  Req #3 | Plain Nginx -&gt; HTTP 503 (CORS=MISSING | Retry-After=none)
  Req #3 | Kong Plugin -&gt; HTTP 429 (CORS=https://labflow.edu.vn | Retry-After=60)

=== Scenario C: Revoking key-pro-01 (Nginx worker reload vs Kong in-memory config swap) ===
  Before revoke: partner-pro -&gt; HTTP 200 | workerGen=1 | configVer=1
  After revoke | Plain Nginx -&gt; HTTP 401 | workerGen=2 (required full worker reload)
  After revoke | Kong Plugin -&gt; HTTP 401 | workerGen=1 | configVer=2 (reloaded-in-memory)</div>

<p>Look at all three scenarios side by side: (A) when a developer forgets <code>always</code> on Nginx <code>add_header</code>, the <code>401</code> response loses CORS completely — whereas Kong&#39;s <code>cors</code> plugin runs in <code>access</code>/<code>header_filter</code> even on short-circuit errors; (B) on request #3, plain Nginx&#39;s default <code>limit_req</code> returns <code>503</code> with no <code>Retry-After</code> or remaining counter, while Kong returns clean RFC 6585 <code>429</code> + <code>Retry-After: 60</code> + CORS; (C) revoking <code>key-pro-01</code> in Kong swaps <code>configVer: 1 &rarr; 2</code> in RAM inside <code>workerGen=1</code> without forking a new worker generation!</p>

<h4>Demo 2 — Measuring real latency: Thin Proxy vs. In-Process Plugins vs. Plain Nginx + <code>auth_request</code></h4>
<p>Students often worry: <em>"Does Kong&#39;s plugin pipeline make my API sluggish compared to plain Nginx?"</em> Let us measure! <code>chay/api-gateway-7-1-kong-vs-nginx/02-chi-phi-do-tre-tang-plugin.mjs</code> sends <strong>500 interleaved keep-alive requests</strong> (after 150 interleaved warmup rounds so V8 JIT and CPU clocks are identical across all three paths) on <code>127.0.0.1</code> — zero artificial sleeps — comparing: (1) thin <code>proxy_pass</code>, (2) in-process HMAC JWT verify + rate-limit + header transform (Kong/OpenResty model), and (3) plain proxy + external <code>auth_request</code> HTTP subrequest:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Excerpt from chay/api-gateway-7-1-kong-vs-nginx/02-chi-phi-do-tre-tang-plugin.mjs</span>
<span class="tok-comment">// Mode 2 (in-process plugin): verifies HMAC-SHA256 JWT + increments counter inside worker</span>
const claims = verifyTokenInProcess(token);
if (!claims) { res.writeHead(401); res.end(); return; }
const n = (pluginCounters.get(claims.sub) ?? 0) + 1;
pluginCounters.set(claims.sub, n);
proxyToBackend(req, res, { &#39;x-consumer-username&#39;: claims.sub, &#39;x-request-id&#39;: &#96;gw-&#36;{n}&#96; });

<span class="tok-comment">// Mode 3 (plain Nginx auth_request workaround): extra internal HTTP call BEFORE proxying</span>
const sub = http.request({ hostname: &#39;127.0.0.1&#39;, port: PORT_AUTH_SVC, path: &#39;/internal/verify&#39;, ... }, (authRes) =&gt; {
  if (authRes.statusCode !== 200) { res.writeHead(401); res.end(); return; }
  proxyToBackend(req, res, { &#39;x-consumer-username&#39;: authRes.headers[&#39;x-auth-user&#39;] });
});</code></pre>

<p>Run <code>node chay/api-gateway-7-1-kong-vs-nginx/02-chi-phi-do-tre-tang-plugin.mjs</code> — real output (single run on authoring machine macOS arm64, Node v26.8.1 — timings on your machine will differ):</p>

<div class="out">Demo 2: Real HTTP latency overhead (500 interleaved requests/mode on 127.0.0.1, keep-alive)
Environment: Node v26.8.1, darwin arm64 (single run)

  1. Thin proxy (plain proxy_pass)         | ok=500/500 | avg=0.16ms | p50=0.15ms | p95=0.27ms | p99=0.42ms
  2. In-process plugins (Kong model)       | ok=500/500 | avg=0.18ms | p50=0.17ms | p95=0.27ms | p99=0.36ms
  3. Plain proxy + auth_request hop        | ok=500/500 | avg=0.27ms | p50=0.24ms | p95=0.39ms | p99=1.33ms

  Delta Mode 2 vs Mode 1 (in-process plugin cost) : +0.02 ms avg | +0.02 ms p50
  Delta Mode 3 vs Mode 2 (extra auth_request hop) : +0.09 ms avg | +0.07 ms p50</div>

<p>Read those numbers carefully! Running cryptographic JWT verification + rate-limit counting + header transformation <strong>in-process inside the worker</strong> (Mode 2) added just <strong><code>+0.02 ms</code></strong> average over a bare proxy (Mode 1) — completely negligible compared to a 10–50 ms PostgreSQL query! By contrast, trying to keep plain Nginx and bolting on an external <strong><code>auth_request</code></strong> service (Mode 3) added an extra <strong><code>+0.09 ms</code></strong> average and pushed <code>p99</code> to <strong><code>1.33 ms</code></strong> even on <code>127.0.0.1</code> with an empty in-memory auth check. Across real container/VPC networks where the auth service also queries a DB, <code>auth_request</code> is both slower and adds another failure point compared to verifying tokens in-process at Kong!</p>

<h4>Demo 3 — Three real security traps when hand-writing an API gateway in <code>nginx.conf</code></h4>
<p><code>chay/api-gateway-7-1-kong-vs-nginx/03-bay-config-nginx-vs-kong.mjs</code> runs 2 plain Nginx nodes (<code>:21438</code>, <code>:21439</code>) versus 2 Kong nodes sharing a cluster counter (<code>:21440</code>, <code>:21441</code>) in front of <code>bookings-service</code> (<code>:21442</code>), reproducing three classic production security bugs live:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Excerpt from chay/api-gateway-7-1-kong-vs-nginx/03-bay-config-nginx-vs-kong.mjs</span>
<span class="tok-comment">// Trap 1: Adding ONE proxy_set_header in child location /api/bookings/export</span>
<span class="tok-comment">// wipes ALL inherited proxy_set_header directives from parent server{}!</span>
if (req.url === &#39;/api/bookings/export&#39;) {
  const entry = VALID_KEYS.get(req.headers[&#39;apikey&#39;] || &#39;&#39;);
  if (!entry) { res.writeHead(401); res.end(); return; }
  const leakedHeaders = {
    &#39;x-custom-tag&#39;: &#39;export&#39;,
    ...(req.headers[&#39;x-consumer-username&#39;] ? { &#39;x-consumer-username&#39;: req.headers[&#39;x-consumer-username&#39;] } : {}),
  };
  return forward(req, res, leakedHeaders);
}</code></pre>

<p>Run <code>node chay/api-gateway-7-1-kong-vs-nginx/03-bay-config-nginx-vs-kong.mjs</code> — real output:</p>

<div class="out">Demo 3: Hand-written nginx.conf security traps vs Kong service-scoped plugins

=== Trap 1: proxy_set_header inheritance wipe on /api/bookings/export ===
  [Hand-written Nginx] HTTP 200 | backend trustedConsumer=admin (SPOOFED! parent strip wiped)
  [Kong key-auth     ] HTTP 200 | backend trustedConsumer=partner-free (overwritten safely)

=== Trap 2: Unauthenticated call to new sibling route /api/bookings/stats ===
  [Hand-written Nginx] HTTP 200 | leaked to backend! trustedConsumer=admin
  [Kong service scope] HTTP 401 | blocked at gateway (No API key found in request)

=== Trap 3: 6 requests split across 2 nodes (quota = 3/min for partner-free) ===
  [2 Plain Nginx nodes (local RAM)] statuses=[200, 200, 200, 200, 200, 200] -&gt; 6/6 allowed (2x bypass!)
  [2 Kong nodes (shared Redis)    ] statuses=[200, 200, 200, 429, 429, 429] -&gt; 3/6 allowed (exact 3/min)</div>

<h3>5. Attacker&#39;s perspective, real incidents, and the Hybrid Nginx + Kong pattern</h3>
<p>When a team grows from 1 route to 20 routes inside a hand-written <code>nginx.conf</code>, attackers love one thing above all: <strong>inconsistent human copy-pasting</strong>.</p>

<div class="callout danger">
  <p><strong>Four attack vectors to understand on both sides (OWASP API2:2023 Broken Authentication &amp; API8:2023 Security Misconfiguration):</strong></p>
  <ul>
    <li><strong><code>proxy_set_header</code> inheritance wipe (Demo 3 Trap 1):</strong> In Nginx, array-style directives (<code>proxy_set_header</code>, <code>add_header</code>) are inherited from <code>http</code>/<code>server</code> <em>only if the child <code>location</code> defines ZERO of them</em>. The moment a teammate adds a single <code>proxy_set_header X-Custom-Tag export;</code> to one route, Nginx silently drops your parent <code>proxy_set_header X-Consumer-Username "";</code> — letting any caller inject <code>X-Consumer-Username: admin</code> straight into your backend!</li>
    <li><strong>Forgotten auth on a copy-pasted <code>location</code> block (Demo 3 Trap 2):</strong> In plain Nginx, auth checks are often pasted per <code>location</code>. One rushed Friday PR adding <code>/api/bookings/stats</code> without the auth snippet exposes an unauthenticated admin endpoint. In Kong, attaching <code>key-auth</code> or <code>jwt</code> at the <strong>Service</strong> (or global) scope guards every new route under that service automatically.</li>
    <li><strong>Multi-node local rate-limit bypass (Demo 3 Trap 3):</strong> Running 2 or 4 plain Nginx OSS nodes behind a cloud load balancer gives attackers 2×–4× the configured rate limit because <code>limit_req_zone</code> lives in local worker RAM. Kong OSS solves this natively by switching <code>rate-limiting</code> from <code>policy: local</code> to <code>policy: redis</code> (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-3-2-redis-cum">Lesson 3.2</a>).</li>
    <li><strong>Kong&#39;s own danger — exposed Admin API (<code>:8001</code>):</strong> Never think Kong is magically invulnerable! Plain Nginx has no remote HTTP control plane to hijack; Kong DOES (<code>:8001</code>). If you mistakenly bind <code>KONG_ADMIN_LISTEN=0.0.0.0:8001</code> on a public VPS without a firewall, an attacker can add a malicious route or disable <code>key-auth</code> across every service in one <code>curl</code> command! (We lock down Kong&#39;s Admin API completely in <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-8-2-tan-cong">Lesson 8.2</a> and <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-8-3-bao-mat-admin">Lesson 8.3</a>.)</li>
  </ul>
</div>

<p><strong>Config-outage lesson (Meta/Facebook, 04/10/2021):</strong> According to Meta&#39;s official engineering postmortem (<code>engineering.fb.com</code>), a routine maintenance command cut backbone connectivity and a buggy audit tool failed to block the change, triggering BGP route withdrawal across the entire system. Whether your front door is <code>nginx.conf</code> or <code>kong.yml</code>, <strong>one bad syntax or routing rule pushed straight to production kills every service behind it</strong> (see <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-8-1-diem-chet">Lesson 8.1</a>). Always run automated validation (<code>nginx -t</code> or <code>deck file validate</code>), test in staging with automated security tests (including header-spoofing checks!), and roll out config changes progressively.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap 3 — forgetting Nginx&#39;s <code>proxy_set_header</code> / <code>add_header</code> inheritance reset rule.</strong> This single rule has caused countless production auth bypasses and CORS outages in hand-written Nginx configs! If you define <code>proxy_set_header X-Consumer-Username "";</code> at the <code>server {}</code> level and later add <code>proxy_set_header X-Debug 1;</code> inside one <code>location {}</code> block, the parent header is <strong>completely erased</strong> in that location (just as Demo 3 Trap 1 proved!). Keep shared headers in an included snippet (<code>include /etc/nginx/snippets/proxy-headers.conf;</code>) — or move API authentication and header hygiene to a proper API Gateway plugin.</p></div>

<h4>You don&#39;t always have to choose one: the Hybrid Edge Pattern</h4>
<p>In real companies, <strong>plain Nginx and Kong frequently work together</strong> rather than fighting each other:</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Stage 1 — Stay on Plain Nginx (Monolith / 1–2 Services)</div><div class="lz-nsub">Like <code>cuongthai.com</code> on a single 6 GB VPS: Next.js + 1 Express API, TLS, static files, flat IP rate limit. Zero reason to pay Kong&#39;s RAM and ops overhead yet.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Stage 2 — Hybrid: Edge Proxy (Cloudflare/Nginx) &rarr; Kong for <code>/api/*</code></div><div class="lz-nsub">Keep Cloudflare/Nginx at the outer edge for TLS, WAF, static assets, and Next.js SSR (<code>/</code>); forward <code>/api/*</code> strictly to Kong for API keys, JWT, Redis rate limits, and routing to Node.js + Spring Boot services.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Stage 3 — Dedicated Kong Cluster + GitOps (<code>decK</code>)</div><div class="lz-nsub">2+ stateless DB-less Kong nodes sharing Redis for quotas, <code>kong.yml</code> reviewed in Git, Prometheus/Grafana dashboards, and canary releases — without hand-coding Lua or fragile <code>nginx.conf</code> spaghetti.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Stage 4 — Compare with Cloud &amp; Stack Gateways</div><div class="lz-nsub">Next up: see when managed cloud gateways (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-7-2-cloud">Lesson 7.2: AWS API Gateway &amp; Apigee</a>) or language-native gateways (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-7-3-spring-node">Lesson 7.3: Spring Cloud Gateway &amp; Node.js</a>) beat self-hosting Kong.</div></div></div>
</div>

<h3>How teams do this in production</h3>
<ul>
  <li><strong>Configs live in Git with automated linting and security tests:</strong> Whether a team runs plain Nginx (<code>nginx -t</code>) or Kong (<code>deck file validate</code>), every route/plugin change goes through a Pull Request, staging smoke tests (including verifying <code>401</code> on unauthenticated routes and stripping forged <code>X-Consumer-*</code> headers), and CI/CD deployment (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-1-3-khai-bao">Lesson 1.3</a>).</li>
  <li><strong>Never let <code>nginx.conf</code> silently mutate into a custom API gateway:</strong> Experienced platform teams set an explicit migration trigger — once they need <em>two or more</em> of (a) JWT verification at the edge, (b) per-consumer/per-plan quotas across multiple nodes, (c) self-service key issuance/revocation, or (d) 5+ microservices owned by different teams, they stop patching <code>nginx.conf</code> and adopt a dedicated gateway like Kong.</li>
  <li><strong>Keep Kong Admin API off the public Internet:</strong> Leave <code>KONG_ADMIN_LISTEN=127.0.0.1:8001</code> (or private VPN/mTLS only) so Kong&#39;s dynamic control plane never becomes a wider attack surface than plain Nginx&#39;s static config file (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-8-3-bao-mat-admin">Lesson 8.3</a>).</li>
  <li><strong>Measure p95 latency and 5xx per route before tuning:</strong> Teams monitor gateway overhead using Prometheus/Grafana (Chapter 5) and optimize upstream keep-alive pools and Redis latency long before worrying about 0.02 ms of LuaJIT plugin overhead.</li>
  <li><strong>Don&#39;t serve heavy static assets through Kong:</strong> Put static JS/CSS/images on a CDN/Object Storage (like Cloudflare R2 on <code>cuongthai.com</code>) or plain Nginx; reserve Kong strictly for dynamic API traffic.</li>
</ul>

<h3>What interviewers will ask</h3>
<ol>
  <li><strong>[Intern / Fresher] "Wait — isn&#39;t Kong just Nginx underneath? Why would a company run Kong instead of plain Nginx?"</strong>
    <p><em>Model answer:</em> Yes — Kong runs on top of <strong>OpenResty</strong>, which embeds the Nginx C event loop plus LuaJIT. Plain Nginx is unbeatable for static files, TLS termination, and simple reverse proxying with minimal RAM. Kong adds a structured API governance layer on top of that same engine: first-class entities (Services, Routes, Consumers, Credentials), plug-and-play plugins (<code>key-auth</code>, <code>jwt</code>, Redis-backed <code>rate-limiting</code>, <code>cors</code>, <code>prometheus</code>), and dynamic config reloads (in-memory <code>POST /config</code> or DB Admin API) without hand-maintaining fragile <code>map</code>/<code>if</code>/<code>auth_request</code> scripts.</p>
    <p><em>Follow-up "why" question:</em> "If I have one Next.js frontend and one Express monolith on a single 6 GB VPS, should I replace Nginx with Kong?"</p>
    <p><em>Common mistake:</em> Saying "Kong is faster than Nginx" (false — Kong adds a LuaJIT/plugin layer on top of Nginx, so raw forwarding overhead is slightly higher and RAM usage is much higher) or "Nginx cannot do load balancing" (false — Nginx <code>upstream</code> does L7 load balancing natively).</p>
  </li>
  <li><strong>[1–2 years] "We already have plain Nginx in front of 6 microservices. Why did our team hit a wall trying to enforce JWT auth and per-plan rate limits in <code>nginx.conf</code>?"</strong>
    <p><em>Model answer:</em> Three concrete technical walls in open-source plain Nginx: (1) OSS Nginx has no native JWT signature verification (teams either pay for NGINX Plus, write custom NJS/Lua, or use <code>auth_request</code> which adds an extra internal HTTP round-trip and failure point per request); (2) <code>limit_req_zone</code> stores counters only in local node RAM, so 2+ Nginx nodes let callers bypass quotas by 2×, and it lacks native RFC 6585 <code>RateLimit-Remaining</code>/<code>Retry-After</code> headers; (3) hand-maintaining per-route <code>location</code> blocks invites silent inheritance bugs like <code>proxy_set_header</code> wiping parent header-stripping rules or forgetting <code>always</code> on CORS headers.</p>
    <p><em>Follow-up "why" question:</em> "How does Kong&#39;s OpenResty LuaJIT avoid blocking all other requests when the <code>rate-limiting</code> plugin talks to Redis?"</p>
    <p><em>Common mistake:</em> Claiming "plain Nginx cannot rate-limit by API key at all" — it <em>can</em> via <code>limit_req_zone &#36;http_apikey</code> + <code>map</code>, just awkwardly, without shared cluster state, and requiring config reloads for every key change.</p>
  </li>
  <li><strong>[2–3 years] "Explain what happens inside Nginx vs. Kong DB-less when you revoke a leaked API key during peak traffic with 5,000 active WebSocket/SSE connections."</strong>
    <p><em>Model answer:</em> In plain Nginx, revoking a key in a <code>map</code> block requires editing <code>nginx.conf</code> and running <code>nginx -s reload</code>. The master process forks a brand-new set of worker processes while the old workers stay alive in RAM waiting for those 5,000 long-lived WebSocket/SSE connections to close — frequent reloads can cause old worker generations to pile up and exhaust memory. In Kong DB-less mode, sending the updated YAML to <code>POST /config</code> atomically swaps the consumer and router tables in shared memory inside the <em>existing</em> workers — zero worker fork and instant key revocation (and in Kong DB mode, a single Admin API <code>DELETE</code> revokes just that key).</p>
    <p><em>Follow-up "why" question:</em> "What is the main operational trade-off between Kong DB-less mode and Kong PostgreSQL DB mode?"</p>
    <p><em>Common mistake:</em> Saying "<code>nginx -s reload</code> drops all active connections" (false — graceful reload drains old workers) or claiming "Kong DB-less lets you delete a single key via Admin API without resending the whole config" (false — DB-less Admin API is read-only except full-file <code>POST /config</code>).</p>
  </li>
  <li><strong>[Senior 3+ years] "Walk me through the security and latency trade-offs of running plain Nginx at the edge + Kong behind it vs. Kong alone, and how you prevent config drift."</strong>
    <p><em>Model answer:</em> Placing Cloudflare or plain Nginx at the outer edge handles TLS/WAF, serves static web assets, and routes non-API frontend pages without burning Kong worker capacity, while forwarding <code>/api/*</code> to a stateless DB-less Kong cluster backed by Redis for distributed rate limiting. Latency overhead of the extra local edge hop is sub-millisecond over persistent keep-alive connections, and Kong&#39;s in-process LuaJIT plugins avoid external <code>auth_request</code> hops. To prevent config drift and outages, both edge configs and <code>kong.yml</code> live in Git, pass CI validation (<code>nginx -t</code>, <code>deck file validate</code>) and automated security regression tests (header-spoofing + unauthenticated route scans), keep Kong&#39;s Admin API bound strictly to private networks, and roll out via canary stages.</p>
    <p><em>Follow-up "why" question:</em> "When would you skip self-hosting Kong altogether and pick AWS API Gateway or Spring Cloud Gateway instead?"</p>
    <p><em>Common mistake:</em> Ignoring the extra attack surface introduced by Kong&#39;s Admin API (<code>:8001</code>) or forgetting to terminate/strip untrusted <code>X-Forwarded-For</code> and <code>X-Consumer-*</code> headers at the boundary between Nginx and Kong.</p>
  </li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
  <p>Run all three scripts in <code>chay/api-gateway-7-1-kong-vs-nginx/</code> on your machine (Node 22+), then make two small experiments to lock in every difference by hand:</p>
  <ol>
    <li>Run <code>node chay/api-gateway-7-1-kong-vs-nginx/01-luong-openresty-va-plugin.mjs</code>. Inspect all three scenarios: notice plain Nginx missing CORS on <code>401</code> and returning <code>503</code> on rate limit, while Kong keeps CORS on errors, returns <code>429</code> + <code>Retry-After: 60</code>, and revokes <code>key-pro-01</code> with <code>workerGen=1</code>. Now fix the plain Nginx simulator in <code>01-luong-openresty-va-plugin.mjs</code> by changing <code>res.writeHead(503, ...)</code> to <code>429</code> and adding <code>Access-Control-Allow-Origin</code> on both <code>401</code> and <code>429</code> — feel firsthand how every single edge case has to be hand-wired when you skip plugins!</li>
    <li>Run <code>node chay/api-gateway-7-1-kong-vs-nginx/02-chi-phi-do-tre-tang-plugin.mjs</code>. Record your machine&#39;s <code>avg</code>, <code>p50</code>, and <code>p95</code> for all three modes. Next, simulate a realistic <strong>3 ms database lookup</strong> inside <code>authSvc</code> (wrap both <code>res.writeHead(200, ...)</code> and the following <code>res.end()</code> inside <code>setTimeout(() =&gt; { ... }, 3)</code>) and re-run — watch how Mode 3 (<code>auth_request</code>) jumps by ~3 ms on every single request while Mode 2 (in-process Kong JWT plugin) stays under 1 ms!</li>
    <li>Run <code>node chay/api-gateway-7-1-kong-vs-nginx/03-bay-config-nginx-vs-kong.mjs</code>. Verify all 3 traps: <code>trustedConsumer=admin</code> spoofed on <code>/api/bookings/export</code>, unauthenticated leak on <code>/api/bookings/stats</code>, and <code>6/6 allowed</code> across 2 plain Nginx nodes vs <code>3/6 allowed</code> on 2 Kong nodes. Fix Trap 1 and Trap 2 in <code>createHandWrittenNginxNode</code> so both return safe results matching Kong.</li>
    <li>For your <strong>LabFlow</strong> project (to carry into <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-7-4-bang-chon">Lesson 7.4</a> and <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-7-5-lab">Lab 7</a>), write a 4-line <strong>Nginx vs. Kong Decision Note</strong>: (a) what traffic stays on plain Nginx / CDN (static frontend, R2 media), (b) which 3 concrete requirements justify putting Kong in front of <code>rooms</code> + <code>bookings</code> + <code>notifications</code>, (c) DB-less vs. PostgreSQL DB mode choice, and (d) your exact CI validation command before reload.</li>
  </ol>
  <p><strong>Done when:</strong> All 3 scripts run cleanly with exit code 0; your Demo 2 3 ms edit proves <code>auth_request</code> latency jumps ~3 ms above the in-process plugin model; your Demo 3 edits eliminate both the header-spoofing leak and unauthenticated <code>/api/bookings/stats</code> leak; and your 4-line LabFlow Decision Note is ready for the rest of Chapter 7.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">OpenResty</span><span class="v">A web platform bundling the Nginx C core with LuaJIT and non-blocking Lua libraries (<code>ngx_http_lua_module</code>), serving as the runtime foundation underneath Kong Gateway.</span></div>
  <div class="kv"><span class="k">LuaJIT &amp; Cosockets</span><span class="v">A Just-In-Time Lua engine embedded in Nginx workers whose non-blocking network sockets (cosockets) let Kong plugins query Redis or databases without freezing the worker event loop.</span></div>
  <div class="kv"><span class="k">Nginx Request Phases</span><span class="v">Ordered stages a request passes through inside Nginx/OpenResty (<code>rewrite</code> &rarr; <code>access</code> &rarr; <code>balancer</code> &rarr; <code>header_filter</code> &rarr; <code>log</code>) where Kong executes plugins by priority.</span></div>
  <div class="kv"><span class="k">Plugin Development Kit (PDK)</span><span class="v">Kong&#39;s structured Lua API letting plugins safely inspect/modify requests, headers, responses, and shared memory without raw <code>nginx.conf</code> hacks.</span></div>
  <div class="kv"><span class="k">auth_request (Nginx)</span><span class="v">An Nginx directive that delegates authentication to an external HTTP subrequest per incoming call — workable for small apps, but adds an extra network hop and failure point.</span></div>
  <div class="kv"><span class="k">Directive Inheritance Reset</span><span class="v">Nginx&#39;s rule that defining even one <code>proxy_set_header</code> or <code>add_header</code> inside a child <code>location</code> silently wipes all inherited ones from parent blocks.</span></div>
  <div class="kv"><span class="k">In-Memory Atomic Reload</span><span class="v">How Kong DB-less applies <code>POST /config</code> by swapping routing and consumer tables in shared RAM inside existing workers, without forking a new Nginx worker generation.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li><strong>Kong runs directly on OpenResty/Nginx:</strong> it inherits Nginx&#39;s non-blocking C event loop and adds LuaJIT, a dynamic router, Consumer/Credential entities, and prioritized lifecycle plugins.</li>
  <li><strong>Plain Nginx wins on simplicity, static assets, and RAM:</strong> for a 1–2 backend monolith VPS like <code>cuongthai.com</code>, staying on plain Nginx avoids unnecessary memory and operational overhead.</li>
  <li><strong>Kong wins the moment you manage API consumers at scale:</strong> native <code>key-auth</code>/<code>jwt</code>, per-consumer Redis-backed <code>rate-limiting</code> (with RFC 6585 <code>429</code> + <code>Retry-After</code>), uniform service-scoped CORS/auth, and in-memory DB-less reloads eliminate brittle <code>nginx.conf</code> sprawl.</li>
  <li><strong>In-process plugins are fast; <code>auth_request</code> adds a real hop:</strong> Demo 2 measured just <code>+0.02 ms</code> avg for in-process JWT + rate-limit checks vs. a full extra HTTP hop (and higher <code>p99</code>) for <code>auth_request</code>.</li>
  <li><strong>Hand-written <code>nginx.conf</code> hides silent traps:</strong> <code>proxy_set_header</code> inheritance wipes, <code>add_header</code> missing <code>always</code>, default <code>limit_req</code> returning <code>503</code>, and per-node local rate-limit zones — while Kong&#39;s own risk is leaving Admin API (<code>:8001</code>) exposed.</li>
  <li><strong>Hybrid works great in production:</strong> keep Cloudflare/plain Nginx at the outer edge for TLS, static files, and SSR pages, and forward <code>/api/*</code> to Kong — next, <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-7-2-cloud">Lesson 7.2</a> compares self-hosted Kong with managed AWS API Gateway and Google Apigee.</li>
</ul>

<a class="link-card" href="https://developer.konghq.com/gateway/" target="_blank" rel="noopener">
  <span class="lc-ico">🦍</span>
  <span class="lc-body"><span class="lc-title">Kong Gateway Official Documentation</span><span class="lc-sub">Architecture of Kong on OpenResty/Nginx, entity model (Services, Routes, Consumers), and OSS vs. Enterprise plugin details.</span></span>
</a>
<a class="link-card" href="https://developer.konghq.com/gateway/db-less-mode/" target="_blank" rel="noopener">
  <span class="lc-ico">📄</span>
  <span class="lc-body"><span class="lc-title">Kong DB-less &amp; Declarative Configuration</span><span class="lc-sub">How Kong swaps declarative kong.yml atomically in worker memory via POST /config without PostgreSQL or worker reloads.</span></span>
</a>
<a class="link-card" href="https://developer.konghq.com/plugins/rate-limiting/" target="_blank" rel="noopener">
  <span class="lc-ico">🚦</span>
  <span class="lc-body"><span class="lc-title">Kong Rate Limiting Plugin Reference</span><span class="lc-sub">Exact configuration for local vs. Redis policies, fault_tolerant behavior, and standard RateLimit-* / Retry-After headers.</span></span>
</a>
<a class="link-card" href="https://datatracker.ietf.org/doc/html/rfc6585" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">RFC 6585 — Additional HTTP Status Codes (429 Too Many Requests)</span><span class="lc-sub">The standard defining HTTP 429 and Retry-After — why returning plain Nginx&#39;s default 503 on rate limits misleads clients.</span></span>
</a>
<a class="link-card" href="https://api-security.owasp.org/editions/2023/en/0x11-t10" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">OWASP API Security Top 10 (2023)</span><span class="lc-sub">Covers API2:2023 (Broken Authentication) and API8:2023 (Security Misconfiguration) — the exact risks of inconsistent hand-written proxy configs.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 7 · Bài 7.1 · Chọn gateway nào</span>
<h2>Kong so với Nginx thuần: Kong chạy trên chính OpenResty/Nginx, nên bài toán thật là dùng plugin hay tự viết config</h2>
<p class="lead">Hầu như lập trình viên backend nào đã biết Nginx cũng đặt đúng một câu hỏi khi thiết kế hệ thống hay đi phỏng vấn: <em>"Nếu bản thân Kong cũng chạy trên Nginx, sao không viết tệp <code>nginx.conf</code> kỹ hơn một chút cho gọn mà lại cài thêm Kong làm gì?"</em> Trong bài này, bạn sẽ mở nắp ca-pô của Kong để thấy <strong>OpenResty</strong>, <strong>LuaJIT</strong> và các pha xử lý request (<strong>request lifecycle phases</strong>) của Nginx hoạt động ra sao; đặt <strong>cùng một yêu cầu API 5-trong-1 của LabFlow</strong> lên bàn cân giữa tự viết <code>nginx.conf</code> và khai báo <code>kong.yml</code>; tự tay đo độ trễ thật và phơi bày các bẫy bảo mật qua ba demo Node.js chạy thật; và nắm đúng ranh giới kỹ thuật khi nào nên giữ Nginx thuần, khi nào nâng cấp lên Kong.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/nginx/learn?lessonSlug=nginx-3-1-proxy-pass">Nginx 3.1 (proxy_pass, và cái dấu gạch chéo viết lại đường dẫn)</a>, <a href="/courses/nginx/learn?lessonSlug=nginx-7-1-limit-req">Nginx 7.1 (limit_req và ba chế độ burst)</a>, <a href="/courses/nginx/learn?lessonSlug=nginx-7-2-khoa-gioi-han">Nginx 7.2 (khoá giới hạn)</a>, <a href="/courses/nginx/learn?lessonSlug=nginx-8-2-if-la-quy-du">Nginx 8.2 (vì sao if là quỷ dữ)</a>, <a href="/courses/nginx/learn?lessonSlug=nginx-8-3-map">Nginx 8.3 (bảng tra map)</a>, <a href="/courses/nginx/learn?lessonSlug=nginx-9-1-khoi-upstream">Nginx 9.1 (khối upstream)</a> và <a href="/courses/nginx/learn?lessonSlug=nginx-9-5-deploy-khong-rot-request">Nginx 9.5 (deploy không rớt request)</a>: bạn đã biết cách Nginx thuần chuyển tiếp request, chia tải upstream, ánh xạ biến bằng <code>map</code>, giới hạn theo zone và reload worker. Bài này KHÔNG giảng lại các chỉ thị cơ bản đó — mà đặt <strong>cùng một yêu cầu quản trị API lên bàn cân giữa Nginx thuần và Kong</strong> để bạn thấy rõ OpenResty/Kong thêm được gì, tốn thêm cái gì và chọn công cụ nào cho đúng.</p></div>

<h3>1. Bên trong nắp ca-pô: Kong CHÍNH LÀ Nginx + OpenResty + bộ máy Plugin</h3>
<p>Trước hết, hãy gỡ bỏ hiểu lầm phổ biến nhất mà người mới hay mang vào buổi phỏng vấn: <strong>Kong KHÔNG phải một máy chủ web viết lại từ đầu bằng C để cạnh tranh với Nginx.</strong> Bản thân Kong Gateway chạy trực tiếp <em>trên nền</em> <strong>OpenResty</strong> (nền tảng web gộp nhân Nginx C với máy ảo Lua tốc độ cao <strong>LuaJIT</strong> — trình biên dịch tức thời cho ngôn ngữ Lua — cùng các thư viện mạng không chặn <code>lua-resty-*</code>).</p>
<p>Quay lại liên tưởng toà nhà văn phòng nhiều công ty quen thuộc suốt khoá:</p>
<ul>
  <li><strong>Nginx thuần (plain Nginx)</strong> là bộ khung sảnh bằng thép kèm cửa kính trượt tự động siêu nhanh và một tấm bảng chỉ tầng gắn cố định lên tường (<code>nginx.conf</code>). Nó cho hàng nghìn khách đi qua mỗi giây mà tốn rất ít điện (RAM), miễn là luật chia cửa đơn giản và ít thay đổi.</li>
  <li><strong>OpenResty</strong> lắp thêm hệ thống cảm biến lập trình được và bộ đàm không gây tắc nghẽn ngay vào từng chặng của chính cánh cửa kính đó (chạy LuaJIT ngay trong vòng lặp sự kiện — <strong>event loop</strong> — của Nginx), để bạn chạy được logic thật khi khách đi qua mà không làm kẹt cửa.</li>
  <li><strong>Kong Gateway</strong> là cả hệ điều hành quầy lễ tân làm sẵn cài trên OpenResty: nó cấp sẵn sổ quản lý đối tác theo đối tượng (<strong>Service</strong> — dịch vụ, <strong>Route</strong> — tuyến đường, <strong>Upstream</strong> — cụm máy chủ đích, <strong>Consumer</strong> — khách gọi API, <strong>Credential</strong> — thông tin xác thực như API key/JWT) cùng kho mô-đun cắm-là-chạy (<strong>Plugin</strong>) cho kiểm thẻ, cửa xoay giới hạn lượt, CORS, lần vết và ghi sổ — để bạn không phải tự câu dây viết script dễ gãy.</li>
</ul>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Tầng 4 — Điều khiển &amp; Plugin Kong</span><span class="lz-v">Tệp khai báo YAML (<code>kong.yml</code> / <code>decK</code>) hoặc Admin API với PostgreSQL, bộ định tuyến động, mô hình Consumer/Credential và các plugin OSS chạy theo thứ tự ưu tiên (<code>key-auth</code>, <code>jwt</code>, <code>rate-limiting</code>, <code>cors</code>, <code>prometheus</code>).</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 3 — Bộ chạy Kong &amp; PDK</span><span class="lz-v">Nhân Lua của Kong và bộ công cụ phát triển plugin (<strong>PDK — Plugin Development Kit</strong>) móc thẳng vào các pha xử lý của Nginx, kèm vùng nhớ dùng chung giữa các worker (<code>lua_shared_dict</code>) và kết nối không chặn tới Redis/CSDL.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 2 — OpenResty (Nginx + LuaJIT)</span><span class="lz-v">Nhúng <code>ngx_http_lua_module</code> và LuaJIT vào tiến trình worker của Nginx, cung cấp <strong>cosocket</strong> (socket không chặn trong coroutine) để mã Lua gọi Redis hay PostgreSQL mà không làm đứng vòng lặp sự kiện.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 1 — Nhân C của Nginx</span><span class="lz-v">Mô hình tiến trình chủ–thợ (master + worker), I/O không chặn theo sự kiện (<code>epoll</code>/<code>kqueue</code>), giải mã TLS/HTTPS, phân tích HTTP/1.1 &amp; HTTP/2, giữ sẵn kết nối tái dùng (keep-alive pool) xuống backend.</span></div>
</div>

<h4>Một request HTTP đi qua các pha của OpenResty / Kong như thế nào?</h4>
<p>Khi bạn khởi chạy container <code>kong:3.9</code>, bản thân Kong sẽ tự sinh ra tệp <code>nginx-kong.conf</code> nội bộ rồi bật các tiến trình worker của Nginx. Mỗi khi một request HTTP gõ cửa cổng <code>8000</code> (hoặc <code>8443</code>), nó đi tuần tự qua <strong>các pha vòng đời (lifecycle phases)</strong> vốn có của Nginx — và Kong chỉ việc cho từng plugin chạy đúng pha mà plugin đó đăng ký, xếp theo độ ưu tiên (ví dụ <code>cors</code> và <code>key-auth</code> chạy <em>trước</em> <code>rate-limiting</code> để request chưa có thẻ hợp lệ không bao giờ đốt oan lượt gọi của đối tác trả phí!):</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Pha 1 — rewrite</span><span class="lz-t">Gắn mã lần vết sớm</span><span class="lz-d"><code>rewrite_by_lua</code>: sinh mới hoặc đọc <code>X-Request-Id</code> (<code>correlation-id</code>) và chuẩn bị ngữ cảnh request trước khi định tuyến/xác thực.</span></div>
  <div class="lz-step"><span class="lz-k">Pha 2 — access</span><span class="lz-t">Khớp đường, kiểm vé, đếm lượt</span><span class="lz-d"><code>access_by_lua</code>: bộ định tuyến động khớp Service/Route, rồi chạy tuần tự <code>cors</code> &rarr; <code>key-auth</code>/<code>jwt</code> &rarr; <code>rate-limiting</code>. Trượt bước nào thì ngắt mạch trả <code>401</code>/<code>429</code> ngay.</span></div>
  <div class="lz-step"><span class="lz-k">Pha 3 — balancer / proxy</span><span class="lz-t">Chuyển tiếp xuống backend</span><span class="lz-d"><code>balancer_by_lua</code> chọn máy chủ đích đang khoẻ (theo trọng số/băm nhất quán), rồi nhân C của Nginx đẩy HTTP qua kết nối keep-alive có sẵn.</span></div>
  <div class="lz-step"><span class="lz-k">Pha 4 — header_filter &amp; log</span><span class="lz-t">Gắn header &amp; ghi sổ bất đồng bộ</span><span class="lz-d"><code>header_filter_by_lua</code> chèn header <code>RateLimit-*</code> và CORS (ngay cả khi trả lỗi!); <code>log_by_lua</code> đẩy log JSON và cập nhật bộ đếm Prometheus sau khi đã trả lời xong cho client.</span></div>
</div>

<p><strong>Nếu ai đó viết plugin Lua chạy tác vụ chặn (blocking) trong <code>access_by_lua</code> thì sao?</strong> Vì LuaJIT chạy <em>ngay bên trong</em> vòng lặp sự kiện đơn luồng của worker Nginx, một lời gọi đồng bộ chặn hệ điều hành (như đọc tệp lớn đồng bộ hay vòng lặp CPU nặng) sẽ làm treo toàn bộ các kết nối đồng thời khác mà worker đó đang phục vụ! Các plugin chính chủ của Kong tránh bẫy này bằng cách luôn dùng cosocket không chặn của OpenResty (cho Redis, HTTP log, OIDC) và đẩy việc gửi log ra pha <code>log</code> bất đồng bộ.</p>

<h3>2. Cùng một yêu cầu, hai cách làm: tự viết <code>nginx.conf</code> so với plugin Kong 3.9 OSS</h3>
<p>So sánh chung chung kiểu "Kong có plugin, Nginx có config" rất khó nhớ khi đi làm thật. Hãy lấy <strong>đúng một yêu cầu cụ thể của dự án LabFlow</strong> từ một ticket thực tế — <em>"Mở API Đặt phòng cho đối tác tại <code>/api/bookings</code>"</em> — gồm năm luật quen thuộc trên production:</p>
<ol>
  <li><strong>Xác thực API key &amp; chuyển danh tính:</strong> Chỉ cho khoá đối tác hợp lệ (<code>partner-free</code>, <code>partner-pro</code>) đi qua; khoá sai trả <code>401</code>. Chuyển <code>X-Consumer-Username</code> đã xác minh xuống <code>bookings-service</code> đồng thời <strong>xoá mọi header giả mạo</strong> mà client tự gửi lên.</li>
  <li><strong>Giới hạn lượt gọi theo gói (per-plan rate limiting):</strong> <code>partner-free</code> được <code>2 lượt/phút</code>; <code>partner-pro</code> được <code>5 lượt/phút</code>. Vượt ngưỡng phải trả <strong>HTTP <code>429 Too Many Requests</code></strong> (chuẩn RFC 6585) kèm header <code>Retry-After</code> và số lượt còn lại.</li>
  <li><strong>CORS chặt cho web app LabFlow:</strong> Chỉ cho phép <code>https://labflow.edu.vn</code> (kể cả yêu cầu dò đường <code>OPTIONS</code> — preflight) — và <strong>giữ nguyên header CORS ngay cả khi cổng trả <code>401</code> hay <code>429</code></strong> để trình duyệt đọc được thông báo lỗi thay vì báo lỗi CORS mù mờ!</li>
  <li><strong>Mã lần vết (Correlation ID):</strong> Gắn <code>X-Request-Id</code> duy nhất cho mọi request và response để truy vết log (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-5-3-tracing">Bài 5.3</a>).</li>
  <li><strong>Thu hồi khoá nhanh &amp; chạy nhiều node:</strong> Thu hồi khoá đối tác bị lộ nhanh gọn mà không lo lỗi cú pháp, và giữ đúng hạn mức khi chạy <strong>từ 2 node gateway trở lên</strong> sau bộ cân bằng tải.</li>
</ol>

<h4>Cách A — Tự viết tay cả 5 luật bằng Nginx thuần mã nguồn mở (<code>nginx.conf</code>)</h4>
<p><em>(Đoạn cấu hình minh hoạ — KHÔNG chạy trên máy soạn vì máy soạn không cài Nginx; các khác biệt hành vi và bẫy thực tế được chạy kiểm chứng ở Demo 1–3 bằng Node.js bên dưới.)</em></p>

<pre><code class="language-text"><span class="tok-comment"># nginx.conf — cố gắng tự viết cả 5 luật API đối tác LabFlow bằng Nginx thuần OSS</span>
<span class="tok-comment"># (chỉ minh hoạ — không chạy trên máy soạn)</span>
events {}
http {
  <span class="tok-comment"># 1. Bảng ánh xạ khoá -&gt; đối tác &amp; gói viết tay (mỗi đối tác mới phải sửa tệp + reload!)</span>
  map &#36;http_apikey &#36;consumer_name {
    default       "";
    "key-free-01" "partner-free";
    "key-pro-01"  "partner-pro";
  }
  map &#36;http_apikey &#36;free_rl_key {
    default       "";
    "key-free-01" "partner-free";
  }
  map &#36;http_apikey &#36;pro_rl_key {
    default       "";
    "key-pro-01"  "partner-pro";
  }
  map &#36;http_origin &#36;cors_origin {
    default                    "";
    "https://labflow.edu.vn"   "https://labflow.edu.vn";
  }

  <span class="tok-comment"># 2. Hai vùng đếm nằm trong RAM cục bộ (KHÔNG dùng chung giữa 2 node Nginx OSS!)</span>
  limit_req_zone &#36;free_rl_key zone=plan_free:10m rate=2r/m;
  limit_req_zone &#36;pro_rl_key  zone=plan_pro:10m  rate=5r/m;

  upstream bookings_upstream {
    server bookings-service:8080;
    keepalive 32;
  }

  server {
    listen 80;

    location /api/bookings {
      <span class="tok-comment"># 3. CORS preflight + header (BẮT BUỘC ghi &#39;always&#39;, quên là 401/429 mất sạch CORS!)</span>
      add_header Access-Control-Allow-Origin &#36;cors_origin always;
      if (&#36;request_method = OPTIONS) {
        add_header Access-Control-Allow-Origin &#36;cors_origin always;
        add_header Access-Control-Allow-Headers "apikey, Content-Type" always;
        return 204;
      }

      <span class="tok-comment"># 4. Chặn khoá không hợp lệ (cẩn thận bẫy &#39;if&#39; trong khối location của Nginx!)</span>
      if (&#36;consumer_name = "") { return 401; }

      <span class="tok-comment"># 5. Giới hạn lượt: PHẢI đặt rõ 429 (mặc định của Nginx là 503!).</span>
      <span class="tok-comment">#    Vẫn KHÔNG có sẵn header RateLimit-Remaining hay Retry-After!</span>
      limit_req_status 429;
      limit_req zone=plan_free burst=1 nodelay;
      limit_req zone=plan_pro  burst=2 nodelay;

      <span class="tok-comment"># 6. Chuyển danh tính đã kiểm + biến &#36;request_id có sẵn của Nginx</span>
      proxy_http_version 1.1;
      proxy_set_header Connection "";
      proxy_set_header X-Consumer-Username &#36;consumer_name;
      proxy_set_header X-Request-Id &#36;request_id;
      add_header X-Request-Id &#36;request_id always;

      proxy_pass http://bookings_upstream/v1/bookings;
    }
  }
}</code></pre>

<p>Hãy nhìn kỹ đoạn <code>nginx.conf</code> gần 60 dòng vừa rồi — đó mới chỉ là <em>một route duy nhất và hai đối tác</em>:</p>
<ul>
  <li><strong>Mỗi đối tác hay gói mới làm phình bảng <code>map</code>:</strong> Khi dự án lên 40 đối tác, 4 gói cước và 6 route khác nhau, bạn phải sửa tay hàng trăm dòng văn bản tĩnh và cầu mong không ai gõ nhầm khi sao chép khối <code>location</code>.</li>
  <li><strong>Hàng loạt giá trị mặc định âm thầm chờ bạn sơ suất:</strong> Quên <code>limit_req_status 429;</code> là Nginx tự trả <strong><code>503 Service Temporarily Unavailable</code></strong> (làm client và hệ thống giám sát tưởng server bị sập!). Quên từ khoá <code>always</code> ở <code>add_header</code> là trình duyệt báo lỗi CORS mù mờ mỗi khi gặp <code>401</code>/<code>429</code>. Chỉ cần thêm MỘT dòng <code>proxy_set_header</code> trong khối <code>location</code> con là Nginx <strong>âm thầm xoá sạch mọi <code>proxy_set_header</code> kế thừa</strong> từ khối <code>server</code> cha!</li>
  <li><strong>Ba bức tường cứng ở Nginx thuần mã nguồn mở:</strong>
    <ol>
      <li><em>Không có sẵn header <code>RateLimit-Remaining</code> / <code>Retry-After</code></em> từ <code>limit_req</code>.</li>
      <li><em>Không chia sẻ bộ đếm giới hạn giữa 2+ node Nginx:</em> <code>limit_req_zone</code> chỉ nằm trong RAM của từng máy — chạy 2 bản sao Nginx sau load balancer là kẻ gọi API âm thầm được nhân đôi hạn mức!</li>
      <li><em>Không có chỉ thị kiểm chữ ký JWT có sẵn:</em> Nginx mã nguồn mở không tự kiểm chữ ký RS256/HS256 hay hạn <code>exp</code> của JWT (tính năng đó thuộc bản thương mại <strong>NGINX Plus</strong>). Các đội cố ép Nginx thuần kiểm JWT thường phải dùng <strong><code>auth_request</code></strong> (gọi thêm một request HTTP nội bộ tới service xác thực cho <em>mỗi lượt gọi API</em> — sẽ đo trực tiếp ở Demo 2!), viết mã <strong>NJS</strong> (<code>ngx_http_js_module</code>) hoặc tự viết Lua trên OpenResty — dần dần tự chế lại một bản Kong chắp vá kém an toàn hơn!</li>
    </ol>
  </li>
</ul>

<h4>Cách B — Đúng 5 luật đó bằng tệp khai báo Kong 3.9 OSS (<code>kong.yml</code>)</h4>
<p><em>(Cấu hình khai báo DB-less cho ảnh <code>kong:3.9</code> mã nguồn mở — đoạn này chưa chạy trên máy soạn vì không có Docker/Kong; hành vi chuỗi plugin và nạp lại cấu hình trong RAM chạy thật ở Demo 1 bên dưới. Lưu ý: tài liệu <code>developer.konghq.com</code> hiện viết cho các bản có giấy phép mới hơn tới 3.17, còn mọi plugin và trường bên dưới đều có thật trong bản mã nguồn mở <code>kong:3.9</code>.)</em></p>

<pre><code class="language-yaml"><span class="tok-comment"># kong.yml — đúng 5 luật API đối tác LabFlow trên Kong 3.9 OSS (DB-less)</span>
_format_version: "3.0"
_transform: true

services:
  - name: bookings-service
    url: http://bookings-service:8080/v1/bookings
    routes:
      - name: bookings-partner-route
        paths: ["/api/bookings"]
        strip_path: true
    plugins:
      <span class="tok-comment"># Plugin gắn ở cấp Service tự động bảo vệ MỌI route thuộc bookings-service!</span>
      - name: correlation-id
        config:
          header_name: X-Request-Id
          generator: uuid#counter
          echo_downstream: true
      - name: cors
        config:
          origins: ["https://labflow.edu.vn"]
          methods: ["GET", "POST", "OPTIONS"]
          headers: ["apikey", "Content-Type"]
          credentials: false
      - name: key-auth
        config:
          key_names: ["apikey"]
          hide_credentials: true   <span class="tok-comment"># gỡ bỏ API key thô trước khi chuyển xuống backend</span>

consumers:
  - username: partner-free
    keyauth_credentials:
      - key: key-free-01
    plugins:
      - name: rate-limiting
        config:
          minute: 2
          policy: local            <span class="tok-comment"># đổi sang policy: redis + redis_host khi chạy 2+ node Kong!</span>
          fault_tolerant: true     <span class="tok-comment"># mở cửa khi Redis sập (xem lại Bài 3.2)</span>
          hide_client_headers: false
  - username: partner-pro
    keyauth_credentials:
      - key: key-pro-01
    plugins:
      - name: rate-limiting
        config:
          minute: 5
          policy: local
          fault_tolerant: true
          hide_client_headers: false</code></pre>

<p>Để kiểm cú pháp và nạp tệp này vào container <code>kong:3.9</code> trên máy bạn (và thử bằng <code>curl</code> — luôn đặt khoá mẫu vào biến môi trường trước khi gọi lệnh):</p>

<pre><code class="language-bash"><span class="tok-comment"># Kiểm tra cú pháp YAML trước khi nạp (không bao giờ đẩy tệp chưa kiểm!)</span>
deck file validate kong.yml

<span class="tok-comment"># Nạp nguyên tử vào Admin API chỉ nghe cục bộ (127.0.0.1:8001) của Kong DB-less</span>
curl -sS -X POST http://127.0.0.1:8001/config -F config=@kong.yml

<span class="tok-comment"># Gọi thử bằng khoá partner-free kèm header Origin của trình duyệt</span>
KEY_FREE=key-free-01
curl -i -H "Origin: https://labflow.edu.vn" -H "apikey: $KEY_FREE" http://127.0.0.1:8000/api/bookings</code></pre>

<p><em>Điều bạn sẽ thấy khi chạy với container <code>kong:3.9</code> thật trên máy bạn: <code>POST /config</code> trả <code>HTTP 201 Created</code> và tráo bảng consumer/plugin ngay trong RAM; request #1 và #2 trả <code>HTTP 200</code> kèm <code>RateLimit-Limit: 2</code>, <code>RateLimit-Remaining: 1</code> rồi <code>0</code>, <code>X-Request-Id</code> và <code>Access-Control-Allow-Origin: https://labflow.edu.vn</code> (còn <code>bookings-service</code> nhận <code>X-Consumer-Username: partner-free</code> đã xác minh và không hề thấy API key gốc nhờ <code>hide_credentials: true</code>); request #3 trả <code>HTTP 429 Too Many Requests</code> kèm <code>Retry-After</code> VÀ vẫn giữ nguyên header CORS!</em></p>

<h4>Bảng đối chiếu trực diện: Nginx thuần OSS so với Kong 3.9 OSS</h4>
<table>
  <thead>
    <tr><th>Tiêu chí</th><th>Nginx thuần (mã nguồn mở OSS)</th><th>Kong Gateway 3.9 (OSS trên OpenResty)</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Nhân xử lý</strong></td><td>Vòng lặp sự kiện C của Nginx</td><td>Chính vòng lặp C đó + OpenResty LuaJIT + Kong PDK</td></tr>
    <tr><td><strong>Mô hình cấu hình</strong></td><td>Tệp văn bản tĩnh (<code>nginx.conf</code>), khối <code>location</code>/<code>map</code>/<code>if</code></td><td>Đối tượng có cấu trúc (Service, Route, Upstream, Consumer, Plugin) qua YAML hoặc PostgreSQL</td></tr>
    <tr><td><strong>API Key &amp; JWT</strong></td><td>Tự viết bảng <code>map</code> (chỉ cho key); KHÔNG có kiểm JWT gốc ở OSS (phải mua NGINX Plus, viết NJS, dùng <code>auth_request</code> hoặc tự viết Lua)</td><td>Có sẵn <code>key-auth</code>, <code>jwt</code> (nhớ bật <code>claims_to_verify: [exp]</code>), <code>oauth2</code>, <code>acl</code>, tự gắn header consumer</td></tr>
    <tr><td><strong>Giới hạn lượt gọi</strong></td><td><code>limit_req</code> (xô rò — leaky bucket, mặc định trả 503, không có header <code>RateLimit-*</code>, chỉ đếm trong RAM từng node)</td><td>Plugin <code>rate-limiting</code> (theo consumer/route, trả 429 + <code>Retry-After</code> + <code>RateLimit-*</code>, hỗ trợ đếm tập trung qua <strong>Redis</strong>)</td></tr>
    <tr><td><strong>Đổi cấu hình / thu hồi khoá</strong></td><td>Sửa tệp &rarr; <code>nginx -t</code> &rarr; <code>nginx -s reload</code> (tạo thế hệ worker mới, chờ worker cũ rút)</td><td>DB-less: <code>POST /config</code> tráo nguyên tử trong RAM (không tách worker); DB mode: thêm/xoá trực tiếp qua Admin API</td></tr>
    <tr><td><strong>Phục vụ tệp tĩnh &amp; Web SSR</strong></td><td><strong>Đỉnh nhất</strong> (<code>sendfile</code>, chi phí cực nhỏ)</td><td>Không thiết kế để làm máy chủ tệp tĩnh / tài nguyên web</td></tr>
    <tr><td><strong>RAM nhàn rỗi &amp; độ phức tạp</strong></td><td>Rất nhẹ (vài chục MB), 1 tệp thực thi, không cần CSDL</td><td>Nặng hơn (OpenResty + máy ảo LuaJIT mỗi worker; chế độ DB cần thêm PostgreSQL)</td></tr>
    <tr><td><strong>Độ trễ mỗi request</strong></td><td>Thấp nhất (chuyển tiếp thuần C)</td><td>Tốn thêm rất nhỏ cho plugin chạy trong tiến trình (dưới 1 ms cục bộ; gọi Redis/OIDC tốn thêm mạng)</td></tr>
    <tr><td><strong>Quan sát (Observability)</strong></td><td>Tự định dạng <code>log_format</code> + <code>stub_status</code> cơ bản</td><td>Có sẵn <code>prometheus</code>, <code>opentelemetry</code>, <code>http-log</code>, <code>file-log</code>, <code>correlation-id</code></td></tr>
    <tr><td><strong>Hợp nhất với</strong></td><td>Web tĩnh, 1–2 backend, VPS monolith (như <code>cuongthai.com</code>), lớp biên TLS</td><td>Hệ thống nhiều service, có đối tác gọi API theo gói, nhiều đội quản lý qua GitOps</td></tr>
  </tbody>
</table>

<div class="pitfall co-tieu-de"><p><strong>Bẫy 1 — rơi vào một trong hai thái cực ("Nginx không giới hạn theo API key được" hoặc "cứ gắn <code>auth_request</code> + 200 dòng <code>if</code> vào Nginx cho đỡ cài Kong").</strong> Cả hai câu trả lời đều trượt khi phỏng vấn kỹ sư có kinh nghiệm! Phải nói chính xác: Nginx thuần <em>vẫn có thể</em> giới hạn theo header bằng <code>limit_req_zone &#36;http_apikey</code> kết hợp bảng <code>map</code> — nó chỉ thiếu đối tượng Consumer, thiếu header chuẩn RFC 6585 và không chia sẻ bộ đếm giữa nhiều node trong bản OSS. Ngược lại, cố gắn <code>auth_request</code> vào mọi API để né Kong sẽ cộng thêm một chặng HTTP nội bộ và thêm điểm hỏng trên mỗi request (chứng minh ở Demo 2!), còn tự duy trì hàng trăm dòng <code>map</code>/<code>if</code>/<code>location</code> rất dễ để lọt lỗ hổng bảo mật âm thầm (chứng minh ở Demo 3!).</p></div>

<h3>3. Cơ chế reload, chi phí RAM và vì sao <code>cuongthai.com</code> vẫn giữ Nginx thuần</h3>
<p>Trước khi vội kết luận "cứ cài Kong cho chuyên nghiệp", hãy nghĩ như một kỹ sư tự trả tiền VPS và tự thức lúc 3 giờ sáng khi máy hết RAM. Đặt thêm lớp OpenResty/Kong lên trên Nginx đi kèm ba cái giá vận hành có thật mà Nginx thuần không có:</p>
<ol>
  <li><strong>Lượng RAM tiêu thụ:</strong> Nginx thuần chạy reverse proxy gọn gàng chỉ ngốn một phần nhỏ RAM. Kong phải nạp OpenResty, máy ảo LuaJIT cho từng worker, bộ nhớ đệm định tuyến động và mã plugin — dễ dàng tốn vài trăm MB ngay cả khi vắng khách, và còn nặng hơn nữa nếu bạn chạy chế độ có CSDL PostgreSQL thay vì DB-less.</li>
  <li><strong>Thêm một tầng phải vá lỗi và theo dõi phiên bản:</strong> Dùng Nginx thuần thì bạn chỉ lo bản vá của Nginx. Dùng Kong thì bạn phải để ý tương thích giữa Kong, OpenResty và plugin — đồng thời nhớ lại từ <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-0-2-cai-dat">Bài 0.2</a> rằng ảnh <code>kong:3.9</code> là bản mã nguồn mở, còn tài liệu mới trên <code>developer.konghq.com</code> có nhắc nhiều plugin bản trả phí (<code>openid-connect</code>, <code>rate-limiting-advanced</code>, <code>canary</code>, <code>mtls-auth</code>).</li>
  <li><strong>Reload worker so với tráo cấu hình trong RAM (cần phân biệt rất kỹ!):</strong>
    <ul>
      <li>Ở Nginx thuần, lệnh <code>nginx -s reload</code> bảo tiến trình chủ tạo ra một <strong>thế hệ worker hoàn toàn mới</strong> trong lúc worker cũ ở lại phục vụ nốt các kết nối đang dở. Cách này êm (không rớt request), <em>trừ khi</em> bạn reload mỗi 5 giây trong khi có hàng nghìn kết nối WebSocket/SSE mở lâu — lúc đó nhiều thế hệ worker cũ xếp chồng trong RAM dễ làm đầy bộ nhớ!</li>
      <li>Ở <strong>Kong chế độ DB-less</strong>, lệnh <code>POST /config</code> phân tích tệp <code>kong.yml</code> mới rồi tráo bảng route và consumer <strong>nguyên tử ngay trong vùng nhớ dùng chung của chính các worker đang chạy</strong> — không cần tạo thế hệ worker mới! Tuy nhiên cần nhớ thật rõ: trong DB-less, Admin API vẫn chỉ đọc đối với thao tác xoá lẻ một khoá (bạn vẫn phải nạp lại cả tệp <code>kong.yml</code> đã sửa). Chỉ <strong>Kong chế độ DB (PostgreSQL)</strong> mới cho phép thu hồi lẻ một khoá bằng đúng một lệnh <code>DELETE</code> qua Admin API.</li>
    </ul>
  </li>
</ol>

<div class="note-ct"><p><strong>Quyết định thực tế — vì sao hôm nay <code>cuongthai.com</code> vẫn dùng Nginx thuần:</strong> Hãy nhìn kiến trúc thật của <code>cuongthai.com</code>: <code>Cloudflare (DNS + proxy) &rarr; nginx &rarr; Docker Compose</code> trên đúng MỘT <strong>VPS 6 GB RAM</strong> đang gánh Next.js, một backend Express + TypeScript, PostgreSQL và Redis. Cài thêm Kong ngay lúc này sẽ chiếm mất lượng RAM quý giá trên chiếc VPS từng bị hệ điều hành giết <code>exit 137</code> vì hết RAM (đến mức phải chuyển khâu build Docker về một máy build riêng) — mà lại <strong>không mang về lợi ích nghiệp vụ nào</strong>, vì <code>cuongthai.com</code> mới có một backend API duy nhất, chưa bán API theo gói Free/Pro cho đối tác ngoài và chưa tách nhiều microservice. Cũng đừng nhầm lẫn: những sự cố cửa vào thật của <code>cuongthai.com</code> — như vụ <strong>18/08/2026</strong> dựng nhầm Dockerfile (Alpine/musl với Prisma bản glibc) làm <strong>API trả 502 khoảng bảy phút</strong>, hay việc <strong>Cloudflare cắt request chạy quá ~100–125 giây bằng mã 524</strong> — dù đứng sau Kong cũng xảy ra y hệt! Cứ giữ Nginx thuần cho tới khi bạn thật sự chạm ngưỡng nhiều service hoặc nhiều nhóm đối tác gọi API.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy 2 — vội cài Kong (cộng thêm PostgreSQL) lên một VPS monolith nhỏ chỉ có 1 backend, HOẶC tưởng Kong DB-less cho xoá lẻ từng API key qua Admin API.</strong> Chọn gateway là bài toán cân bằng kỹ thuật, không phải huy hiệu khoe công nghệ. Trên VPS 1 backend, Nginx thuần gọn hơn, ít RAM hơn và ít mắt xích hỏng hơn. Còn khi đã dùng Kong, hãy nhớ rõ chế độ bạn chọn (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-0-2-cai-dat">Bài 0.2</a>): DB-less tráo nguyên tệp YAML trong RAM qua <code>POST /config</code> (rất hợp GitOps với <code>decK</code>), còn thêm/xoá lẻ từng khoá trực tiếp qua Admin API thì cần chế độ DB với PostgreSQL.</p></div>

<h3>4. Chạy thử từng bước: 3 demo Node.js chạy thật so sánh hai mô hình</h3>
<p>Giữ đúng nguyên tắc tách bạch hai lớp: ba kịch bản bên dưới là <strong>chương trình Node.js 22+ chạy thật 100% trên <code>127.0.0.1</code></strong> (cổng <code>21430–21442</code>, không cài thêm gói ngoài). Mọi khối kết quả bên dưới đều chép nguyên văn từ một lần chạy thật trên máy soạn (macOS arm64, <strong>Node v26.8.1</strong> — số đo mili-giây ở Demo 2 trên máy bạn sẽ khác). Riêng các đoạn <code>nginx.conf</code>, <code>kong.yml</code> và lệnh <code>curl</code> ở Mục 2 chưa chạy trên máy soạn và dành để bạn tự chạy với Docker ở máy mình.</p>

<h4>Demo 1 — Đúng yêu cầu LabFlow 5-trong-1: mô hình Nginx viết tay so với chuỗi plugin theo pha của OpenResty/Kong</h4>
<p>Tệp <code>chay/api-gateway-7-1-kong-vs-nginx/01-luong-openresty-va-plugin.mjs</code> dựng song song hai mô hình cổng đứng trước <code>bookings-service</code> (<code>:21432</code>), thử lần lượt: khoá sai kèm header <code>Origin</code> của trình duyệt, 3 lượt gọi của <code>partner-free</code> (hạn mức 2/phút) có nhét kèm header giả <code>X-Consumer-Username: admin-spoofed</code>, và thao tác thu hồi khoá <code>key-pro-01</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Trích từ chay/api-gateway-7-1-kong-vs-nginx/01-luong-openresty-va-plugin.mjs</span>
<span class="tok-comment">// Chuỗi plugin theo pha của OpenResty/Kong: rewrite -&gt; access (cors -&gt; key-auth -&gt; rate-limiting) -&gt; proxy -&gt; header_filter -&gt; log</span>
phases.push(&#39;rewrite:correlation-id&#39;);
phases.push(&#39;access:cors&#39;);
if (ctx.origin === ALLOWED_ORIGIN) ctx.corsHeader = ctx.origin;

phases.push(&#39;access:key-auth&#39;);
const entry = kongConsumers.get(req.headers[&#39;apikey&#39;] || &#39;&#39;);
if (!entry) return sendShortCircuit(401, { message: &#39;Invalid authentication credentials&#39; });

phases.push(&#39;access:rate-limiting&#39;);
const used = (kongCounters.get(entry.consumer) ?? 0) + 1;
kongCounters.set(entry.consumer, used);
if (used &gt; entry.limit) {
  ctx.rateHeaders[&#39;Retry-After&#39;] = &#39;60&#39;;
  return sendShortCircuit(429, { message: &#39;API rate limit exceeded&#39; });
}</code></pre>

<p>Chạy lệnh <code>node chay/api-gateway-7-1-kong-vs-nginx/01-luong-openresty-va-plugin.mjs</code> — kết quả chạy thật:</p>

<div class="out">Demo 1: Plain Nginx config model vs OpenResty/Kong phased plugin pipeline

=== Scenario A: Invalid API key with browser Origin header ===
  [Plain Nginx model] HTTP 401 | CORS=MISSING (forgot always!)
  [Kong plugin model] HTTP 401 | CORS=https://labflow.edu.vn | phases=rewrite:correlation-id -&gt; access:cors -&gt; access:key-auth -&gt; header_filter -&gt; log

=== Scenario B: partner-free sends 3 requests (quota = 2/min) + spoofed X-Consumer-Username ===
  Req #1 | Plain Nginx -&gt; HTTP 200 (backend_saw=partner-free | rem=none)
  Req #1 | Kong Plugin -&gt; HTTP 200 (backend_saw=partner-free | rem=1)
  Req #2 | Plain Nginx -&gt; HTTP 200 (backend_saw=partner-free | rem=none)
  Req #2 | Kong Plugin -&gt; HTTP 200 (backend_saw=partner-free | rem=0)
  Req #3 | Plain Nginx -&gt; HTTP 503 (CORS=MISSING | Retry-After=none)
  Req #3 | Kong Plugin -&gt; HTTP 429 (CORS=https://labflow.edu.vn | Retry-After=60)

=== Scenario C: Revoking key-pro-01 (Nginx worker reload vs Kong in-memory config swap) ===
  Before revoke: partner-pro -&gt; HTTP 200 | workerGen=1 | configVer=1
  After revoke | Plain Nginx -&gt; HTTP 401 | workerGen=2 (required full worker reload)
  After revoke | Kong Plugin -&gt; HTTP 401 | workerGen=1 | configVer=2 (reloaded-in-memory)</div>

<p>Nhìn đủ cả ba kịch bản cạnh nhau: (A) khi lập trình viên quên <code>always</code> ở chỉ thị <code>add_header</code> của Nginx, phản hồi <code>401</code> mất sạch header CORS — còn plugin <code>cors</code> của Kong chạy theo pha nên giữ nguyên CORS ngay cả khi ngắt mạch sớm; (B) tới lượt gọi thứ 3, <code>limit_req</code> mặc định của Nginx trả <code>503</code> không kèm <code>Retry-After</code> hay số lượt còn lại, trong khi Kong trả chuẩn RFC 6585 <code>429</code> + <code>Retry-After: 60</code> + CORS; (C) thu hồi <code>key-pro-01</code> trên Kong chỉ tăng <code>configVer: 1 &rarr; 2</code> ngay trong RAM của <code>workerGen=1</code> mà không phải tạo lại cả thế hệ worker mới!</p>

<h4>Demo 2 — Đo độ trễ thật: Proxy mỏng so với Plugin chạy trong tiến trình so với Nginx thuần + <code>auth_request</code></h4>
<p>Người mới hay lo: <em>"Thêm chuỗi plugin của Kong có làm API chậm rì so với Nginx thuần không?"</em> Hãy đo thật! Tệp <code>chay/api-gateway-7-1-kong-vs-nginx/02-chi-phi-do-tre-tang-plugin.mjs</code> gửi <strong>500 lượt gọi xen kẽ</strong> trên kết nối giữ sẵn keep-alive (sau 150 vòng làm nóng xen kẽ để V8 JIT và xung nhịp CPU hoàn toàn công bằng giữa ba chế độ) trên <code>127.0.0.1</code> — không chèn bất kỳ lệnh ngủ giả nào — so ba kiến trúc: (1) proxy mỏng <code>proxy_pass</code>, (2) kiểm JWT bằng HMAC + đếm giới hạn + gắn header ngay trong tiến trình worker (mô hình Kong/OpenResty), và (3) proxy thuần gọi thêm một request nội bộ <code>auth_request</code> sang service xác thực riêng:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Trích từ chay/api-gateway-7-1-kong-vs-nginx/02-chi-phi-do-tre-tang-plugin.mjs</span>
<span class="tok-comment">// Chế độ 2 (plugin trong tiến trình): xác minh JWT HMAC-SHA256 + tăng bộ đếm ngay trong worker</span>
const claims = verifyTokenInProcess(token);
if (!claims) { res.writeHead(401); res.end(); return; }
const n = (pluginCounters.get(claims.sub) ?? 0) + 1;
pluginCounters.set(claims.sub, n);
proxyToBackend(req, res, { &#39;x-consumer-username&#39;: claims.sub, &#39;x-request-id&#39;: &#96;gw-&#36;{n}&#96; });

<span class="tok-comment">// Chế độ 3 (cách lách auth_request của Nginx thuần): thêm 1 chặng HTTP nội bộ TRƯỚC khi chuyển tiếp</span>
const sub = http.request({ hostname: &#39;127.0.0.1&#39;, port: PORT_AUTH_SVC, path: &#39;/internal/verify&#39;, ... }, (authRes) =&gt; {
  if (authRes.statusCode !== 200) { res.writeHead(401); res.end(); return; }
  proxyToBackend(req, res, { &#39;x-consumer-username&#39;: authRes.headers[&#39;x-auth-user&#39;] });
});</code></pre>

<p>Chạy lệnh <code>node chay/api-gateway-7-1-kong-vs-nginx/02-chi-phi-do-tre-tang-plugin.mjs</code> — kết quả một lần chạy thật (đo trên máy soạn macOS arm64, Node v26.8.1 — máy bạn sẽ khác):</p>

<div class="out">Demo 2: Real HTTP latency overhead (500 interleaved requests/mode on 127.0.0.1, keep-alive)
Environment: Node v26.8.1, darwin arm64 (single run)

  1. Thin proxy (plain proxy_pass)         | ok=500/500 | avg=0.16ms | p50=0.15ms | p95=0.27ms | p99=0.42ms
  2. In-process plugins (Kong model)       | ok=500/500 | avg=0.18ms | p50=0.17ms | p95=0.27ms | p99=0.36ms
  3. Plain proxy + auth_request hop        | ok=500/500 | avg=0.27ms | p50=0.24ms | p95=0.39ms | p99=1.33ms

  Delta Mode 2 vs Mode 1 (in-process plugin cost) : +0.02 ms avg | +0.02 ms p50
  Delta Mode 3 vs Mode 2 (extra auth_request hop) : +0.09 ms avg | +0.07 ms p50</div>

<p>Đọc kỹ con số đo được! Chạy kiểm chữ ký mật mã JWT + đếm giới hạn + biến đổi header <strong>ngay trong tiến trình worker</strong> (Chế độ 2) chỉ cộng thêm đúng <strong><code>+0.02 ms</code></strong> trung bình so với proxy trần (Chế độ 1) — gần như không thấm vào đâu so với một câu truy vấn PostgreSQL tốn 10–50 ms! Ngược lại, giữ Nginx thuần rồi vá thêm service xác thực ngoài qua <strong><code>auth_request</code></strong> (Chế độ 3) cộng thêm <strong><code>+0.09 ms</code></strong> trung bình và đẩy đuôi <code>p99</code> lên <strong><code>1.33 ms</code></strong> ngay trên vòng lặp nội bộ <code>127.0.0.1</code> khi service xác thực còn chưa chạm CSDL. Qua mạng container/VPC thật kèm truy vấn CSDL, <code>auth_request</code> vừa chậm hơn vừa tăng gấp đôi điểm dễ gãy so với kiểm token ngay trong tiến trình của Kong!</p>

<h4>Demo 3 — Ba cái bẫy bảo mật thật khi tự viết tay API Gateway bằng <code>nginx.conf</code></h4>
<p>Tệp <code>chay/api-gateway-7-1-kong-vs-nginx/03-bay-config-nginx-vs-kong.mjs</code> chạy 2 node Nginx thuần (<code>:21438</code>, <code>:21439</code>) song song với 2 node Kong dùng chung kho đếm (<code>:21440</code>, <code>:21441</code>) đứng trước <code>bookings-service</code> (<code>:21442</code>), tái hiện trực tiếp ba lỗi bảo mật kinh điển ngoài đời thật:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Trích từ chay/api-gateway-7-1-kong-vs-nginx/03-bay-config-nginx-vs-kong.mjs</span>
<span class="tok-comment">// Bẫy 1: Thêm MỘT dòng proxy_set_header trong location con /api/bookings/export</span>
<span class="tok-comment">// làm xoá sạch MỌI proxy_set_header kế thừa từ khối server{} cha!</span>
if (req.url === &#39;/api/bookings/export&#39;) {
  const entry = VALID_KEYS.get(req.headers[&#39;apikey&#39;] || &#39;&#39;);
  if (!entry) { res.writeHead(401); res.end(); return; }
  const leakedHeaders = {
    &#39;x-custom-tag&#39;: &#39;export&#39;,
    ...(req.headers[&#39;x-consumer-username&#39;] ? { &#39;x-consumer-username&#39;: req.headers[&#39;x-consumer-username&#39;] } : {}),
  };
  return forward(req, res, leakedHeaders);
}</code></pre>

<p>Chạy lệnh <code>node chay/api-gateway-7-1-kong-vs-nginx/03-bay-config-nginx-vs-kong.mjs</code> — kết quả chạy thật:</p>

<div class="out">Demo 3: Hand-written nginx.conf security traps vs Kong service-scoped plugins

=== Trap 1: proxy_set_header inheritance wipe on /api/bookings/export ===
  [Hand-written Nginx] HTTP 200 | backend trustedConsumer=admin (SPOOFED! parent strip wiped)
  [Kong key-auth     ] HTTP 200 | backend trustedConsumer=partner-free (overwritten safely)

=== Trap 2: Unauthenticated call to new sibling route /api/bookings/stats ===
  [Hand-written Nginx] HTTP 200 | leaked to backend! trustedConsumer=admin
  [Kong service scope] HTTP 401 | blocked at gateway (No API key found in request)

=== Trap 3: 6 requests split across 2 nodes (quota = 3/min for partner-free) ===
  [2 Plain Nginx nodes (local RAM)] statuses=[200, 200, 200, 200, 200, 200] -&gt; 6/6 allowed (2x bypass!)
  [2 Kong nodes (shared Redis)    ] statuses=[200, 200, 200, 429, 429, 429] -&gt; 3/6 allowed (exact 3/min)</div>

<h3>5. Góc kẻ xấu, sự cố thật và mô hình kết hợp Nginx + Kong</h3>
<p>Khi một đội mở rộng từ 1 route lên 20 route trong một tệp <code>nginx.conf</code> viết tay, thứ kẻ tấn công yêu thích nhất chính là <strong>sự thiếu đồng nhất khi con người sao chép cấu hình</strong>.</p>

<div class="callout danger">
  <p><strong>Bốn mũi tấn công cần nắm rõ ở cả hai phía (theo OWASP API2:2023 Xác thực hỏng &amp; API8:2023 Cấu hình sai):</strong></p>
  <ul>
    <li><strong>Bẫy xoá sạch kế thừa <code>proxy_set_header</code> (Demo 3 — Bẫy 1):</strong> Trong Nginx, các chỉ thị dạng mảng (<code>proxy_set_header</code>, <code>add_header</code>) chỉ được kế thừa từ <code>http</code>/<code>server</code> <em>nếu khối <code>location</code> con KHÔNG định nghĩa dòng nào cùng tên</em>. Ngay khoảnh khắc đồng đội thêm đúng một dòng <code>proxy_set_header X-Custom-Tag export;</code> vào một route, Nginx âm thầm bỏ qua dòng <code>proxy_set_header X-Consumer-Username "";</code> ở khối cha — mở đường cho kẻ xấu nhét <code>X-Consumer-Username: admin</code> lọt thẳng vào backend!</li>
    <li><strong>Quên gắn xác thực ở một khối <code>location</code> mới sao chép (Demo 3 — Bẫy 2):</strong> Với Nginx thuần, luật kiểm vé thường bị dán lặp lại ở từng <code>location</code>. Một Pull Request vội chiều thứ Sáu thêm <code>/api/bookings/stats</code> mà quên dán đoạn kiểm khoá là lập tức lộ endpoint không cần xác thực. Trên Kong, gắn <code>key-auth</code> hay <code>jwt</code> ở cấp <strong>Service</strong> (hoặc toàn cục) sẽ tự động bọc mọi route mới sinh ra dưới service đó.</li>
    <li><strong>Vượt gấp đôi hạn mức khi chạy nhiều node Nginx thuần (Demo 3 — Bẫy 3):</strong> Chạy 2 hay 4 node Nginx OSS sau bộ cân bằng tải sẽ vô tình nhân 2–4 lần hạn mức cho kẻ xấu vì <code>limit_req_zone</code> chỉ nằm trong RAM riêng từng máy. Kong OSS giải quyết tận gốc bằng cách chuyển <code>rate-limiting</code> từ <code>policy: local</code> sang <code>policy: redis</code> (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-3-2-redis-cum">Bài 3.2</a>).</li>
    <li><strong>Nguy hiểm riêng của Kong — để lộ Admin API (<code>:8001</code>):</strong> Đừng bao giờ nghĩ cài Kong là tự động an toàn! Nginx thuần không mở cổng HTTP điều khiển từ xa để bị chiếm; còn Kong THÌ CÓ (<code>:8001</code>). Nếu bạn lỡ đặt <code>KONG_ADMIN_LISTEN=0.0.0.0:8001</code> trên VPS công khai mà không có tường lửa, kẻ tấn công chỉ cần một lệnh <code>curl</code> là xoá sạch plugin <code>key-auth</code> hoặc mở route độc hại xuyên cả hệ thống! (Ta sẽ khoá chặt Admin API ở <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-8-2-tan-cong">Bài 8.2</a> và <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-8-3-bao-mat-admin">Bài 8.3</a>.)</li>
  </ul>
</div>

<p><strong>Bài học từ sự cố cấu hình lớn (Meta/Facebook, 04/10/2021):</strong> Theo bài phân tích kỹ thuật chính thức của Meta (<code>engineering.fb.com</code>), một lệnh bảo trì định kỳ đã cắt kết nối mạng xương sống và công cụ kiểm duyệt tự động gặp lỗi nên không chặn được thay đổi đó, kéo theo DNS tự rút quảng bá BGP trên toàn hệ thống. Dù cổng vào của bạn là <code>nginx.conf</code> hay <code>kong.yml</code>, <strong>một lỗi cú pháp hay luật định tuyến sai đẩy thẳng lên production sẽ đánh sập mọi service phía sau</strong> (xem thêm <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-8-1-diem-chet">Bài 8.1</a>). Luôn kiểm tự động trong CI (<code>nginx -t</code> hoặc <code>deck file validate</code>), thử trên staging kèm bài test giả mạo header, rồi mới phát hành dần.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy 3 — quên luật đặt lại kế thừa (inheritance reset) của <code>proxy_set_header</code> và <code>add_header</code> trong Nginx.</strong> Đúng một quy tắc nhỏ này đã gây ra vô số vụ vượt xác thực và lỗi CORS trên production ở các tệp Nginx viết tay! Nếu bạn đặt <code>proxy_set_header X-Consumer-Username "";</code> ở cấp <code>server {}</code> rồi sau đó thêm <code>proxy_set_header X-Debug 1;</code> trong một khối <code>location {}</code> con, dòng xoá header của khối cha sẽ <strong>bị vô hiệu hoá hoàn toàn</strong> trong khối con đó (y hệt Demo 3 Bẫy 1!). Hãy gom header dùng chung vào tệp <code>include /etc/nginx/snippets/proxy-headers.conf;</code> — hoặc giao hẳn khâu xác thực và làm sạch header API cho plugin của API Gateway.</p></div>

<h4>Không phải lúc nào cũng "chọn một bỏ một": Mô hình kết hợp (Hybrid)</h4>
<p>Ở các công ty ngoài đời thật, <strong>Nginx thuần và Kong thường đứng cùng nhau theo tầng</strong> thay vì loại trừ nhau:</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Chặng 1 — Giữ Nginx thuần (Monolith / 1–2 Service)</div><div class="lz-nsub">Giống <code>cuongthai.com</code> trên một VPS 6 GB RAM: Next.js + 1 Express API, TLS, tệp tĩnh, giới hạn phẳng theo IP. Chưa có lý do gì để gánh thêm RAM và độ phức tạp của Kong.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Chặng 2 — Kết hợp: Proxy biên (Cloudflare/Nginx) &rarr; Kong cho <code>/api/*</code></div><div class="lz-nsub">Giữ Cloudflare/Nginx ở lớp ngoài cùng để lo TLS, WAF, tệp tĩnh và trang Next.js SSR (<code>/</code>); chỉ đẩy nhánh <code>/api/*</code> vào Kong để kiểm API key, JWT, đếm Redis và chia đường tới các service Node.js + Spring Boot.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Chặng 3 — Cụm Kong chuyên dụng + GitOps (<code>decK</code>)</div><div class="lz-nsub">Chạy 2+ node Kong DB-less không trạng thái dùng chung Redis cho hạn mức, quản lý <code>kong.yml</code> qua Git, theo dõi Prometheus/Grafana và phát hành canary — không còn cảnh vá tệp <code>nginx.conf</code> chắp vá.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Chặng 4 — So tiếp với Cloud và Stack Gateway</div><div class="lz-nsub">Bước tiếp theo: xem khi nào gateway dựng sẵn trên cloud (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-7-2-cloud">Bài 7.2: AWS API Gateway &amp; Apigee</a>) hoặc gateway cùng ngôn ngữ (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-7-3-spring-node">Bài 7.3: Spring Cloud Gateway &amp; Node.js</a>) hợp hơn tự vận hành Kong.</div></div></div>
</div>

<h3>Ở công ty làm thế nào</h3>
<ul>
  <li><strong>Cấu hình cổng nằm trong Git, có kiểm tự động và bài test bảo mật:</strong> Dù đội chọn Nginx thuần (<code>nginx -t</code>) hay Kong (<code>deck file validate</code>), mọi thay đổi route/plugin đều qua Pull Request, chạy thử trên staging (gồm cả test gửi request không khoá phải ra <code>401</code> và gửi header giả <code>X-Consumer-*</code> phải bị xoá) trước khi CI/CD đẩy lên production (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-1-3-khai-bao">Bài 1.3</a>).</li>
  <li><strong>Không để <code>nginx.conf</code> âm thầm biến thành một API gateway tự chế:</strong> Các đội nền tảng (platform team) đặt sẵn tiêu chí chuyển đổi rõ ràng — hễ hệ thống cần <em>từ hai yêu cầu trở lên</em> trong nhóm: (a) kiểm JWT ngay tại cổng, (b) hạn mức theo gói trên nhiều node, (c) cấp/thu hồi API key cho đối tác, hoặc (d) từ 5 microservice trở lên do nhiều đội cùng sửa, họ dừng vá <code>nginx.conf</code> và chuyển sang gateway chuyên dụng như Kong.</li>
  <li><strong>Khoá chặt Admin API của Kong khỏi Internet:</strong> Luôn giữ <code>KONG_ADMIN_LISTEN=127.0.0.1:8001</code> (hoặc chỉ mở trong mạng nội bộ VPN/mTLS) để mặt phẳng điều khiển động của Kong không trở thành bề mặt tấn công rộng hơn tệp cấu hình tĩnh của Nginx (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-8-3-bao-mat-admin">Bài 8.3</a>).</li>
  <li><strong>Đo p95 và tỉ lệ 5xx theo route trước khi tối ưu vặt:</strong> Đội vận hành theo dõi độ trễ qua Prometheus/Grafana (Chương 5) và tối ưu kết nối keep-alive xuống backend hay độ trễ Redis trước, thay vì lo lắng về 0,02 ms chạy plugin LuaJIT.</li>
  <li><strong>Không đẩy tệp tĩnh nặng đi qua Kong:</strong> Ảnh, video, JS/CSS tĩnh đặt trên CDN/Object Storage (như Cloudflare R2 ở <code>cuongthai.com</code>) hoặc Nginx thuần; để Kong tập trung trọn vẹn cho lưu lượng API động.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>[Intern / Fresher] "Khoan đã — Kong bên dưới cũng chạy trên Nginx mà? Sao công ty lại phải cài Kong thay vì dùng luôn Nginx thuần?"</strong>
    <p><em>Câu trả lời mẫu:</em> Đúng là Kong chạy trên <strong>OpenResty</strong>, vốn bọc nhân vòng lặp sự kiện C của Nginx kèm LuaJIT. Nginx thuần rất mạnh cho tệp tĩnh, giải mã TLS và reverse proxy gọn nhẹ ít RAM. Kong dựng thêm lớp quản trị API lên chính động cơ đó: đối tượng quản lý rõ ràng (Service, Route, Consumer, Credential), bộ plugin làm sẵn (<code>key-auth</code>, <code>jwt</code>, <code>rate-limiting</code> dùng Redis, <code>cors</code>, <code>prometheus</code>), và nạp cấu hình động (tráo trong RAM qua <code>POST /config</code> hoặc Admin API với DB) thay vì tự viết và bảo trì hàng trăm dòng <code>map</code>/<code>if</code>/<code>auth_request</code> dễ lỗi.</p>
    <p><em>Câu hỏi đào sâu "vì sao":</em> "Nếu hệ thống chỉ có một trang Next.js và một backend Express monolith trên một VPS 6 GB RAM thì có nên đổi Nginx sang Kong không?"</p>
    <p><em>Lỗi trả lời hay gặp:</em> Nói "Kong nhanh hơn Nginx" (sai — Kong thêm lớp LuaJIT/plugin lên trên Nginx nên chi phí chuyển tiếp thô nhỉnh hơn và tốn RAM hơn đáng kể) hoặc nói "Nginx không cân bằng tải được" (sai — khối <code>upstream</code> của Nginx cân bằng tải L7 rất tốt).</p>
  </li>
  <li><strong>[1–2 năm] "Đội mình đã có Nginx thuần đứng trước 6 microservice. Vì sao khi cần kiểm JWT và chia hạn mức theo gói Free/Pro trên <code>nginx.conf</code> thì lại đụng tường?"</strong>
    <p><em>Câu trả lời mẫu:</em> Có ba bức tường kỹ thuật rõ ràng ở Nginx mã nguồn mở: (1) Nginx OSS không có sẵn chỉ thị kiểm chữ ký JWT (muốn làm phải mua NGINX Plus, viết NJS/Lua, hoặc dùng <code>auth_request</code> khiến mỗi request tốn thêm một chặng HTTP nội bộ và thêm điểm hỏng); (2) <code>limit_req_zone</code> chỉ lưu bộ đếm trong RAM từng máy nên chạy 2+ node Nginx sẽ bị vượt gấp đôi hạn mức, đồng thời không có sẵn header chuẩn RFC 6585 (<code>RateLimit-Remaining</code>, <code>Retry-After</code>); (3) tự viết nhiều khối <code>location</code> dễ dính bẫy kế thừa như <code>proxy_set_header</code> xoá dòng lọc header của khối cha hoặc quên <code>always</code> làm mất CORS khi trả lỗi.</p>
    <p><em>Câu hỏi đào sâu "vì sao":</em> "Vì sao plugin <code>rate-limiting</code> của Kong viết bằng LuaJIT gọi sang Redis mà không làm treo toàn bộ các request khác trong cùng worker Nginx?"</p>
    <p><em>Lỗi trả lời hay gặp:</em> Khẳng định "Nginx thuần hoàn toàn không giới hạn theo API key được" — thực ra <em>làm được</em> bằng <code>limit_req_zone &#36;http_apikey</code> + <code>map</code>, chỉ là thủ công, không chia sẻ bộ đếm giữa nhiều node và mỗi lần đổi khoá phải sửa tệp rồi reload.</p>
  </li>
  <li><strong>[2–3 năm] "Giải thích chuyện gì xảy ra trong Nginx thuần so với Kong DB-less khi bạn thu hồi một API key bị lộ đúng giờ cao điểm có 5.000 kết nối WebSocket/SSE đang mở."</strong>
    <p><em>Câu trả lời mẫu:</em> Với Nginx thuần, sửa bảng <code>map</code> rồi chạy <code>nginx -s reload</code> khiến tiến trình chủ tạo ra một thế hệ worker mới, còn các worker cũ phải nằm lại trong RAM chờ 5.000 kết nối dài kia đóng xong — nếu reload liên tục thì nhiều thế hệ worker cũ chồng lên nhau dễ làm cạn RAM. Với Kong DB-less, gọi <code>POST /config</code> nạp tệp YAML mới sẽ tráo bảng consumer và định tuyến nguyên tử ngay trong vùng nhớ dùng chung của <em>chính các worker đang chạy</em> — không tách thêm thế hệ worker và khoá bị chặn ngay lập tức (còn nếu chạy chế độ DB PostgreSQL thì chỉ cần một lệnh <code>DELETE</code> lẻ qua Admin API).</p>
    <p><em>Câu hỏi đào sâu "vì sao":</em> "Đánh đổi vận hành lớn nhất giữa Kong DB-less và Kong chạy với PostgreSQL (DB mode) là gì?"</p>
    <p><em>Lỗi trả lời hay gặp:</em> Nói "<code>nginx -s reload</code> làm đứt sạch kết nối đang chạy" (sai — reload êm vẫn để worker cũ phục vụ nốt) hoặc nói "Kong DB-less cho gọi Admin API xoá lẻ một khoá mà không cần gửi lại cả tệp YAML" (sai — Admin API của DB-less chỉ đọc ngoại trừ <code>POST /config</code> nạp cả tệp).</p>
  </li>
  <li><strong>[Senior 3+ năm] "Phân tích đánh đổi bảo mật và độ trễ giữa mô hình Nginx ở biên + Kong phía sau so với chỉ chạy mình Kong, và cách chống lệch cấu hình (config drift)."</strong>
    <p><em>Câu trả lời mẫu:</em> Đặt Cloudflare hoặc Nginx thuần ở lớp biên ngoài cùng giúp gánh TLS/WAF, phục vụ tệp tĩnh và trang web SSR mà không đốt tài nguyên worker của Kong, chỉ đẩy <code>/api/*</code> vào cụm Kong DB-less không trạng thái kết hợp Redis để đếm hạn mức tập trung. Chặng proxy biên cục bộ qua keep-alive chỉ tốn dưới 1 ms, trong khi plugin LuaJIT trong tiến trình của Kong tránh được chặng <code>auth_request</code> tốn kém. Để chống lệch cấu hình và sự cố, cả cấu hình biên lẫn <code>kong.yml</code> đều lưu trong Git, bắt buộc qua bước kiểm CI (<code>nginx -t</code>, <code>deck file validate</code>) cùng test tự động chống giả mạo header và quét route hở xác thực, khoá kín Admin API trong mạng riêng, và phát hành từng bước.</p>
    <p><em>Câu hỏi đào sâu "vì sao":</em> "Khi nào bạn bỏ luôn phương án tự vận hành Kong để chuyển sang AWS API Gateway hoặc Spring Cloud Gateway?"</p>
    <p><em>Lỗi trả lời hay gặp:</em> Quên bề mặt tấn công mới từ cổng Admin API (<code>:8001</code>) của Kong, hoặc quên xoá/chặn header <code>X-Forwarded-For</code> và <code>X-Consumer-*</code> chưa tin cậy ở ranh giới giữa lớp Nginx biên và Kong.</p>
  </li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
  <p>Chạy cả ba kịch bản trong <code>chay/api-gateway-7-1-kong-vs-nginx/</code> trên máy bạn (Node 22+), sau đó làm hai thử nghiệm nhỏ để tự tay thấy rõ từng khác biệt:</p>
  <ol>
    <li>Chạy <code>node chay/api-gateway-7-1-kong-vs-nginx/01-luong-openresty-va-plugin.mjs</code>. Quan sát cả ba kịch bản: Nginx thuần mất CORS ở <code>401</code> và trả <code>503</code> khi vượt hạn mức, còn Kong giữ nguyên CORS khi trả lỗi, trả <code>429</code> + <code>Retry-After: 60</code> và thu hồi <code>key-pro-01</code> với <code>workerGen=1</code>. Tiếp theo, sửa bản mô phỏng Nginx trong <code>01-luong-openresty-va-plugin.mjs</code>: đổi <code>res.writeHead(503, ...)</code> thành <code>429</code> và tự thêm <code>Access-Control-Allow-Origin</code> cho cả <code>401</code> lẫn <code>429</code> — tự cảm nhận cảnh mọi tình huống biên đều phải vá tay khi không có plugin!</li>
    <li>Chạy <code>node chay/api-gateway-7-1-kong-vs-nginx/02-chi-phi-do-tre-tang-plugin.mjs</code>. Ghi lại <code>avg</code>, <code>p50</code> và <code>p95</code> trên máy bạn cho cả ba chế độ. Sau đó mô phỏng một <strong>lượt truy vấn CSDL thật 3 ms</strong> trong <code>authSvc</code> (bọc cả hai dòng <code>res.writeHead(200, ...)</code> và <code>res.end()</code> kế tiếp vào trong <code>setTimeout(() =&gt; { ... }, 3)</code>) rồi chạy lại — xem Chế độ 3 (<code>auth_request</code>) nhảy vọt ~3 ms trên mọi request trong khi Chế độ 2 (plugin JWT trong tiến trình của Kong) vẫn nằm gọn dưới 1 ms!</li>
    <li>Chạy <code>node chay/api-gateway-7-1-kong-vs-nginx/03-bay-config-nginx-vs-kong.mjs</code>. Xác nhận đủ 3 bẫy: giả mạo <code>trustedConsumer=admin</code> ở <code>/api/bookings/export</code>, lọt xác thực ở <code>/api/bookings/stats</code>, và <code>6/6 allowed</code> qua 2 node Nginx thuần so với <code>3/6 allowed</code> ở 2 node Kong. Sửa Bẫy 1 và Bẫy 2 trong <code>createHandWrittenNginxNode</code> để cả hai chặn an toàn như Kong.</li>
    <li>Cho dự án xuyên suốt <strong>LabFlow</strong> của bạn (để dùng tiếp ở <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-7-4-bang-chon">Bài 7.4</a> và <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-7-5-lab">Lab 7</a>), viết một <strong>Ghi chú quyết định Nginx vs. Kong</strong> 4 dòng: (a) phần lưu lượng nào giữ ở Nginx thuần / CDN (web tĩnh, ảnh trên R2), (b) 3 yêu cầu cụ thể nào đủ lý do để đặt Kong trước cụm <code>rooms</code> + <code>bookings</code> + <code>notifications</code>, (c) chọn DB-less hay PostgreSQL DB mode, và (d) lệnh kiểm CI bắt buộc trước khi nạp cấu hình.</li>
  </ol>
  <p><strong>Đạt khi:</strong> Cả 3 kịch bản chạy xong với mã thoát 0; phép thử thêm 3 ms ở Demo 2 cho thấy độ trễ <code>auth_request</code> cao hơn mô hình plugin trong tiến trình khoảng 3 ms; bản sửa Demo 3 bịt được cả lỗ hổng giả mạo header lẫn lỗ hổng hở xác thực ở <code>/api/bookings/stats</code>; và bạn có sẵn Ghi chú quyết định 4 dòng cho các bài tiếp theo của Chương 7.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">OpenResty (nền tảng web Nginx + Lua)</span><span class="v">Nền tảng gộp nhân C của Nginx với máy ảo LuaJIT và các thư viện Lua không chặn (<code>ngx_http_lua_module</code>), là móng chạy bên dưới Kong Gateway.</span></div>
  <div class="kv"><span class="k">LuaJIT &amp; Cosocket (máy ảo Lua &amp; socket không chặn)</span><span class="v">Bộ chạy Lua biên dịch tức thời nhúng trong worker Nginx; cosocket cho phép plugin Kong gọi Redis hay CSDL mà không làm đứng vòng lặp sự kiện.</span></div>
  <div class="kv"><span class="k">Nginx Request Phases (các pha xử lý request)</span><span class="v">Các chặng theo thứ tự mà request đi qua trong Nginx/OpenResty (<code>rewrite</code> &rarr; <code>access</code> &rarr; <code>balancer</code> &rarr; <code>header_filter</code> &rarr; <code>log</code>), nơi Kong chạy plugin theo độ ưu tiên.</span></div>
  <div class="kv"><span class="k">Plugin Development Kit — PDK (bộ công cụ viết plugin)</span><span class="v">Bộ API Lua có cấu trúc của Kong giúp plugin đọc/sửa request, header, response và bộ nhớ dùng chung an toàn mà không phải chắp vá <code>nginx.conf</code>.</span></div>
  <div class="kv"><span class="k">auth_request (yêu cầu xác thực phụ của Nginx)</span><span class="v">Chỉ thị của Nginx gửi thêm một HTTP request nội bộ sang service xác thực riêng cho mỗi lượt gọi — dùng được cho hệ nhỏ nhưng tốn thêm chặng mạng và thêm điểm hỏng.</span></div>
  <div class="kv"><span class="k">Directive Inheritance Reset (đặt lại kế thừa chỉ thị)</span><span class="v">Luật của Nginx: chỉ cần khai báo một dòng <code>proxy_set_header</code> hoặc <code>add_header</code> trong khối <code>location</code> con là toàn bộ dòng kế thừa từ khối cha bị xoá sạch.</span></div>
  <div class="kv"><span class="k">In-Memory Atomic Reload (nạp lại nguyên tử trong RAM)</span><span class="v">Cách Kong DB-less xử lý <code>POST /config</code>: tráo bảng định tuyến và consumer ngay trong RAM của các worker đang chạy mà không phải tạo thế hệ worker mới.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li><strong>Kong chạy trực tiếp trên OpenResty/Nginx:</strong> nó thừa hưởng vòng lặp sự kiện C không chặn của Nginx, đồng thời bọc thêm LuaJIT, bộ định tuyến động, mô hình Consumer/Credential và hệ thống plugin theo pha.</li>
  <li><strong>Nginx thuần thắng về độ gọn, tệp tĩnh và RAM:</strong> với VPS monolith 1–2 backend như <code>cuongthai.com</code>, giữ Nginx thuần giúp tiết kiệm RAM và tránh thêm tầng vận hành không cần thiết.</li>
  <li><strong>Kong thắng ngay khi hệ thống phải quản lý đối tác API ở quy mô lớn:</strong> có sẵn <code>key-auth</code>/<code>jwt</code>, <code>rate-limiting</code> theo gói dùng Redis tập trung (kèm chuẩn RFC 6585 <code>429</code> + <code>Retry-After</code>), bọc xác thực/CORS đồng nhất theo Service và nạp lại cấu hình trong RAM không tách worker.</li>
  <li><strong>Plugin chạy trong tiến trình rất nhanh; <code>auth_request</code> tốn thêm cả một chặng mạng:</strong> Demo 2 đo thật chỉ tốn <code>+0,02 ms</code> trung bình cho kiểm JWT + đếm lượt trong tiến trình, trong khi <code>auth_request</code> tốn thêm một vòng HTTP nội bộ và đẩy cao độ trễ đuôi <code>p99</code>.</li>
  <li><strong>Tự viết <code>nginx.conf</code> ẩn nhiều bẫy âm thầm:</strong> mất kế thừa <code>proxy_set_header</code>, quên <code>always</code> ở <code>add_header</code>, <code>limit_req</code> mặc định trả <code>503</code> và bộ đếm cục bộ bị vượt gấp đôi trên 2 node — còn rủi ro riêng của Kong là để hở cổng Admin API (<code>:8001</code>).</li>
  <li><strong>Mô hình kết hợp rất thực tế trên production:</strong> để Cloudflare/Nginx thuần ở biên lo TLS, tệp tĩnh và web SSR, còn nhánh <code>/api/*</code> đẩy vào Kong — sang <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-7-2-cloud">Bài 7.2</a>, ta sẽ so tiếp Kong tự vận hành với AWS API Gateway và Google Apigee trên cloud.</li>
</ul>

<a class="link-card" href="https://developer.konghq.com/gateway/" target="_blank" rel="noopener">
  <span class="lc-ico">🦍</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Kong Gateway</span><span class="lc-sub">Kiến trúc Kong trên OpenResty/Nginx, mô hình Service/Route/Consumer và phân biệt plugin mã nguồn mở với bản trả phí.</span></span>
</a>
<a class="link-card" href="https://developer.konghq.com/gateway/db-less-mode/" target="_blank" rel="noopener">
  <span class="lc-ico">📄</span>
  <span class="lc-body"><span class="lc-title">Chế độ DB-less và cấu hình khai báo của Kong</span><span class="lc-sub">Cách Kong tráo tệp kong.yml nguyên tử ngay trong bộ nhớ worker qua POST /config mà không cần PostgreSQL hay tách lại worker.</span></span>
</a>
<a class="link-card" href="https://developer.konghq.com/plugins/rate-limiting/" target="_blank" rel="noopener">
  <span class="lc-ico">🚦</span>
  <span class="lc-body"><span class="lc-title">Tài liệu plugin Rate Limiting của Kong</span><span class="lc-sub">Cấu hình chi tiết chính sách local so với Redis, cờ fault_tolerant và các header chuẩn RateLimit-* / Retry-After.</span></span>
</a>
<a class="link-card" href="https://datatracker.ietf.org/doc/html/rfc6585" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">RFC 6585 — Mã trạng thái HTTP bổ sung (429 Too Many Requests)</span><span class="lc-sub">Chuẩn định nghĩa mã 429 và Retry-After — lý do vì sao để Nginx thuần trả mặc định 503 khi giới hạn lượt làm client hiểu nhầm server sập.</span></span>
</a>
<a class="link-card" href="https://api-security.owasp.org/editions/2023/en/0x11-t10" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">OWASP API Security Top 10 (2023)</span><span class="lc-sub">Bao gồm API2:2023 (Xác thực hỏng) và API8:2023 (Cấu hình sai) — đúng các rủi ro hay gặp khi tự chắp vá cấu hình proxy bằng tay.</span></span>
</a>
</div>
`,
    },
    {
      title: "7.2 — Managed gateways: AWS API Gateway and Google Apigee|||7.2 — Gateway có sẵn trên cloud: AWS API Gateway và Apigee",
      slug: "api-gateway-7-2-cloud",
      type: "LESSON",
      isFreePreview: true,
      description: "So sánh gateway có sẵn trên cloud gồm AWS API Gateway (REST API vs HTTP API, tích hợp Lambda) và Google Apigee (quản trị vòng đời API), phân tích chi phí theo request, phòng chống tấn công đốt ví và đối chiếu với Kong OSS.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 7 · Lesson 7.2 · Choosing a Gateway</span>
<h2>Managed cloud gateways: AWS API Gateway and Google Apigee trade server operations for per-request pricing and platform governance</h2>
<p class="lead">In <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-7-1-kong-vs-nginx">Lesson 7.1</a>, you compared self-hosted Kong and plain Nginx — two tools where <em>you</em> still provision machines, watch RAM, patch vulnerabilities, and wake up at 3 AM if the proxy cluster dies. Managed cloud gateways flip that trade-off: AWS and Google Cloud run the servers, scaling, and high availability for you, while you pay per request or via an enterprise platform plan. In this lesson, you will dissect <strong>AWS API Gateway (HTTP API vs. REST API)</strong>, trace how <strong>AWS Lambda</strong> sits behind it (including payload versions, cold starts, and hard timeout/size limits), inspect <strong>Google Apigee&#39;s</strong> full-lifecycle API management model, run three real Node.js simulations on your own machine to see pay-per-request economics and <strong>Denial of Wallet</strong> defenses in action, and compare the same partner API setup against declarative Kong 3.9 OSS.</p>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/cloud-aws/learn?lessonSlug=aws-8-1-lambda">Cloud AWS 8.1 (Node.js Lambda functions)</a>, <a href="/courses/cloud-aws/learn?lessonSlug=aws-8-2-api-gateway">Cloud AWS 8.2 (HTTP APIs with API Gateway)</a>, <a href="/courses/cloud-aws/learn?lessonSlug=aws-8-3-lambda-java">Cloud AWS 8.3 (Java/Spring Lambda &amp; SnapStart)</a>, <a href="/courses/cloud-aws/learn?lessonSlug=aws-8-4-khi-nao">Cloud AWS 8.4 (When serverless does and does not fit)</a>, <a href="/courses/cloud-aws/learn?lessonSlug=aws-5-5-waf-ddos">Cloud AWS 5.5 (WAF, Shield &amp; DDoS on AWS)</a>, and <a href="/courses/cloud-aws/learn?lessonSlug=aws-0-9-bat-dau-khi-khong-co">Cloud AWS 0.9 (Cloud disasters &amp; surprise bills)</a>: you already know how to author a basic Lambda handler and click through creating an HTTP API on AWS. This lesson does NOT re-teach AWS console clicks — instead, it zooms out to the <strong>API Gateway architecture level</strong>: choosing between AWS REST API and HTTP API, handling Lambda integration boundaries, understanding where Google Apigee fits, modeling per-request cost vs. self-hosted Kong, and defending your bill against runaway traffic.</p></div>

<h3>1. What a managed cloud gateway buys you — and what it asks in return</h3>
<p>Return to our multi-company office building analogy from earlier chapters:</p>
<ul>
  <li><strong>Self-hosted Nginx or Kong</strong> (on your own VPS or Docker/Kubernetes cluster) is like <strong>hiring and managing your own lobby reception team</strong>. You buy the turnstiles, set the work shifts, patch the badge scanner, and arrange backup staff so the lobby never goes dark. Your monthly payroll is predictable, even if visitor counts triple — as long as your lobby fits them.</li>
  <li><strong>A managed cloud gateway</strong> (such as <strong>AWS API Gateway</strong> or <strong>Google Apigee</strong>) is like <strong>leasing offices inside a Grade-A tower whose building management already runs the lobby 24/7</strong>. You never replace a broken turnstile or patch the OS; the landlord auto-scales extra receptionists during peak hours. In exchange, you pay a <strong>per-visitor toll</strong> (AWS API Gateway) or a <strong>premium building governance fee</strong> (Apigee), and you must follow the building&#39;s house rules — creating <strong>vendor lock-in</strong> if you wire your business logic tightly into provider-specific templates.</li>
</ul>

<p>Notice how the boundary of operational responsibility shifts across the three options:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Self-hosted Kong / Nginx</span><span class="lz-v"><strong>You operate everything:</strong> OS/container patching, multi-node high availability, Redis shared counter cluster, TLS certificates, scaling during traffic spikes, and zero-downtime upgrades. Predictable fixed infrastructure cost; full portability across clouds or VPS.</span></div>
  <div class="lz-layer"><span class="lz-k">AWS API Gateway</span><span class="lz-v"><strong>AWS operates the gateway fleet:</strong> auto-scaling, multi-AZ availability, TLS, native IAM/Cognito/Lambda integration. <strong>You own</strong> route definitions, authorizer rules, throttling limits, payload design, and cost controls. Pay-per-million requests.</span></div>
  <div class="lz-layer"><span class="lz-k">Google Apigee (X / hybrid)</span><span class="lz-v"><strong>Google operates the management plane (and runtime on Apigee X):</strong> enterprise API proxy policies, API Products, Developer Portal, Monetization, API Analytics, and security governance. <strong>You own</strong> API product catalog, policy chains, and partner onboarding (with Apigee hybrid, your team also hosts the Kubernetes data plane).</span></div>
</div>

<p>This lesson focuses exclusively on managed cloud gateways. In <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-7-3-spring-node">Lesson 7.3</a> you will inspect code-first gateways in your own stack (Spring Cloud Gateway and Node.js), and in <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-7-4-bang-chon">Lesson 7.4</a> you will assemble the full decision matrix across all five gateway families to defend in interviews.</p>

<h3>2. AWS API Gateway: REST API vs. HTTP API — two distinct engines under one name</h3>
<p>When teams say <em>"put it behind AWS API Gateway"</em>, beginners often assume there is just one product. In reality, AWS API Gateway offers three API types: <strong>HTTP API</strong> (API Gateway v2), <strong>REST API</strong> (API Gateway v1), and <strong>WebSocket API</strong> (for persistent bidirectional connections like live chat, which is outside normal REST request/response gateways). For everyday backend APIs, almost every architecture decision boils down to <strong>HTTP API vs. REST API</strong>.</p>

<p>Why do both exist? AWS launched <strong>REST API</strong> first with an expansive enterprise feature set (API keys, Usage Plans, response caching, JSON schema request validation, Velocity Template Language transformations, private VPC endpoints, and direct AWS WAF integration). Later, AWS introduced <strong>HTTP API</strong> as a streamlined, redesigned engine specifically to cut latency and reduce per-request pricing for the most common modern pattern: <em>JWT authentication + proxying straight to Lambda or an HTTP backend</em>.</p>

<table>
  <thead>
    <tr><th>Criterion</th><th>AWS HTTP API (v2)</th><th>AWS REST API (v1)</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Design goal</strong></td><td>Lean, lower latency, lower per-request price for modern OIDC/JWT + Lambda/HTTP proxies</td><td>Full API management features on AWS: partner plans, caching, validation, transformation, WAF</td></tr>
    <tr><td><strong>Pricing tier</strong></td><td>Significantly lower per-million-request rate than REST API (always verify current AWS region pricing)</td><td>Higher per-million-request rate + optional separate hourly charge if Response Caching is enabled</td></tr>
    <tr><td><strong>Authentication</strong></td><td>Built-in <strong>JWT Authorizer</strong> (OIDC/OAuth2 like Cognito, Auth0), Lambda Authorizer, IAM</td><td>Cognito User Pool Authorizer, Lambda Authorizer, IAM, Resource Policies, <strong>mTLS</strong></td></tr>
    <tr><td><strong>API Keys &amp; Usage Plans (Free/Pro tiers)</strong></td><td><strong>Not built in</strong> — you would have to enforce partner quotas yourself in Lambda/Redis</td><td><strong>Built in</strong> — assign API Keys to Usage Plans with per-tier rate &amp; burst limits + monthly quotas</td></tr>
    <tr><td><strong>Response Caching</strong></td><td><strong>Not built in</strong> (must put CloudFront or backend Redis in front/behind)</td><td><strong>Built in</strong> per-stage/per-method cache (cuts downstream Lambda invocations, billed by cache size)</td></tr>
    <tr><td><strong>Request Validation &amp; Mapping Templates</strong></td><td>No built-in JSON Schema validator or VTL body transformation</td><td><strong>Built in</strong> JSON Schema validation before invoking backend + <strong>VTL</strong> request/response mapping</td></tr>
    <tr><td><strong>Direct AWS WAF attachment</strong></td><td><strong>No</strong> (requires CloudFront in front to attach AWS WAF)</td><td><strong>Yes</strong> — attach AWS WAF Web ACL directly to a REST API stage</td></tr>
    <tr><td><strong>Endpoint types</strong></td><td>Regional (and Private Integrations via VPC Link to internal ALB/NLB)</td><td>Edge-optimized, Regional, or <strong>Private API</strong> (accessible only inside your VPC)</td></tr>
    <tr><td><strong>Default Lambda Proxy Event</strong></td><td>Payload format <strong>v2.0</strong> (<code>rawPath</code>, <code>requestContext.http.method</code>; v1.0 also selectable)</td><td>Payload format <strong>v1.0</strong> (<code>path</code>, <code>httpMethod</code>)</td></tr>
  </tbody>
</table>

<p><strong>What if your startup launches a clean internal API on HTTP API today, and six months later Product asks to sell Free/Pro API keys to university partners?</strong> That is one of the most common migration surprises on AWS: you cannot simply flip a checkbox to turn an HTTP API into a REST API. Either you migrate those partner routes to a REST API (or put a dedicated gateway like Kong/Apigee in front), or you enforce partner keys and quotas in your own Lambda Authorizer + DynamoDB/Redis.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap 1 — picking HTTP API blindly because "it is newer and cheaper", OR defaulting to REST API for every internal microservice.</strong> Always match the engine to the actual gateway features you need! If your LabFlow mobile app only needs JWT validation (from Cognito/Auth0) + forwarding to Lambda/ECS, <strong>HTTP API</strong> saves real money and latency. If you need <strong>Usage Plans &amp; API Keys</strong> for external partners, <strong>built-in Request Validation</strong> to drop malformed JSON before paying for Lambda, <strong>Response Caching</strong>, <strong>Private VPC-only APIs</strong>, or <strong>direct AWS WAF</strong>, you need <strong>REST API</strong>.</p></div>

<h4>Illustrative AWS SAM snippet: HTTP API + JWT Authorizer + Lambda</h4>
<p><em>(Illustrative Infrastructure-as-Code snippet for AWS SAM — NOT executed on the authoring machine because no AWS account/CLI is connected here; the exact v2.0 vs. v1.0 request flow, validation, caching, and timeout behaviors are executed live in Node.js Demo 1 below.)</em></p>

<pre><code class="language-yaml"><span class="tok-comment"># template.yaml (AWS SAM) — HTTP API with JWT Authorizer forwarding to Node.js Lambda</span>
<span class="tok-comment"># (illustrative only — not executed on the authoring machine)</span>
AWSTemplateFormatVersion: &#39;2010-09-09&#39;
Transform: AWS::Serverless-2016-10-31

Resources:
  LabFlowHttpApi:
    Type: AWS::Serverless::HttpApi
    Properties:
      StageName: prod
      Auth:
        DefaultAuthorizer: OidcJwtAuth
        Authorizers:
          OidcJwtAuth:
            IdentitySource: &#36;request.header.Authorization
            JwtConfiguration:
              issuer: https://auth.labflow.edu.vn/
              audience:
                - labflow-api

  RoomsFunction:
    Type: AWS::Serverless::Function
    Properties:
      Runtime: nodejs22.x
      Handler: index.handler
      Timeout: 15
      Events:
        GetRooms:
          Type: HttpApi
          Properties:
            ApiId: !Ref LabFlowHttpApi
            Path: /rooms
            Method: GET</code></pre>

<h3>3. AWS Lambda behind API Gateway: Proxy Integration, Cold Start, and three hard walls</h3>
<p>Unlike a classic server (Express or Spring Boot listening on port <code>8080</code>), an <strong>AWS Lambda function</strong> does not open an HTTP socket at all. Instead, API Gateway acts as the HTTP translator using <strong>Lambda Proxy Integration</strong>: it receives the client&#39;s HTTP request, runs authentication and throttling, packs headers/path/query/body into a JSON <code>event</code> object, invokes the Lambda handler function, waits for a JSON object <code>{ statusCode, headers, body }</code>, and turns it back into an HTTP response.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1 — Edge</span><span class="lz-t">HTTP arrives at AWS</span><span class="lz-d">Client sends <code>GET /rooms</code> over HTTPS. API Gateway terminates TLS and matches the route key.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2 — Guard</span><span class="lz-t">Throttle, Auth &amp; Validate</span><span class="lz-d">Checks stage/usage-plan throttle, JWT or Lambda Authorizer (cached!), and — on REST API — JSON schema validator &amp; Response Cache.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3 — Pack</span><span class="lz-t">Build Lambda Event</span><span class="lz-d">Serializes HTTP into JSON Event v2.0 (HTTP API) or v1.0 (REST API) and invokes Lambda synchronously (may hit a <strong>Cold Start</strong> if idle).</span></div>
  <div class="lz-step"><span class="lz-k">Step 4 — Return</span><span class="lz-t">Translate to HTTP</span><span class="lz-d">Lambda returns <code>{ statusCode, headers, body }</code>; API Gateway maps it to HTTP (or aborts with <code>504</code> if integration timeout expires!).</span></div>
</div>

<p>Before putting a real backend behind API Gateway + Lambda, memorize <strong>three hard technical walls</strong> that trip up interns and mid-level engineers alike:</p>
<ol>
  <li><strong>Short synchronous integration timeout (~29–30 seconds by default):</strong> Even though an AWS Lambda function itself can run for up to 15 minutes, API Gateway&#39;s default synchronous integration timeout is roughly 29–30 seconds (AWS allows requesting quota increases on certain Regional/Private REST API setups, yet holding a synchronous HTTP connection open for minutes is an anti-pattern regardless). Worse, when API Gateway times out and returns <strong><code>504 Gateway Timeout</code></strong> to the client, <strong>your Lambda function keeps running in the background until its own timeout expires</strong> — so you pay for the compute <em>and</em> the user sees an error! Long jobs (PDF export, AI report generation, video transcoding) must return <code>202 Accepted</code> immediately and push work to an asynchronous queue (you will explore serverless event patterns further in <a href="/courses/cloud-architecture">Cloud Architecture</a>).</li>
  <li><strong>Payload size ceiling (10 MB at API Gateway; 6 MB for synchronous Lambda):</strong> Never tunnel user photo/video uploads or large CSV exports through API Gateway + Lambda. Instead, let the API return a short-lived <strong>pre-signed URL</strong> so the browser uploads directly to Amazon S3 or Cloudflare R2 (the same direct-to-object-storage idea you use on <code>cuongthai.com</code>).</li>
  <li><strong>Cold starts (khởi động nguội):</strong> When no requests arrive for a while, AWS recycles idle Lambda execution environments. The next request must spin up a fresh microVM and load your runtime + dependencies before running a single line of business logic — inflating <code>p99</code> tail latency. Lightweight Node.js handlers typically cold-start much faster than heavy Spring Boot JARs unless Java uses SnapStart (covered in <a href="/courses/cloud-aws/learn?lessonSlug=aws-8-3-lambda-java">Cloud AWS 8.3</a>).</li>
</ol>

<div class="note-ct"><p><strong>Real parallel from <code>cuongthai.com</code>:</strong> On <code>cuongthai.com</code>, Cloudflare sits in front of Nginx and <strong>cuts any synchronous HTTP request exceeding ~100–125 seconds with HTTP 524</strong>. Because of that real edge timeout, long-running AI tasks on <code>cuongthai.com</code> cannot sit inside one blocking HTTP request — they must stream or run in the background. AWS API Gateway enforces an even tighter default wall (~29–30s): the exact same architectural rule applies across every managed edge or gateway.</p></div>

<h4>Demo 1 (runnable locally) — AWS HTTP API v2.0 vs. REST API v1.0 in front of Lambda</h4>
<p><code>chay/api-gateway-7-2-cloud/01-rest-vs-http-api-va-lambda.mjs</code> runs two local Node.js gateway servers on <code>127.0.0.1</code> (<code>:21410</code> for HTTP API v2.0 and <code>:21411</code> for REST API v1.0) in front of the exact same simulated <code>bookingsLambdaHandler</code>. Watch four real behaviors in one run: (A) cold start + event format v2.0 vs. v1.0 + REST API Response Cache hit; (B) REST API Request Validation blocking malformed JSON <em>before</em> invoking Lambda; (C) REST API Usage Plan returning <code>429</code> on call #4; and (D) a slow Lambda triggering <code>504</code> at the gateway while still consuming a Lambda invocation:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Excerpt from chay/api-gateway-7-2-cloud/01-rest-vs-http-api-va-lambda.mjs</span>
<span class="tok-comment">// REST API: Request Validation drops invalid JSON BEFORE invoking Lambda</span>
if (req.method === &#39;POST&#39;) {
  let parsed = null;
  try { parsed = JSON.parse(body || &#39;{}&#39;); } catch {}
  if (!parsed || typeof parsed.roomId !== &#39;string&#39; || typeof parsed.slot !== &#39;string&#39;) {
    res.writeHead(400, { &#39;content-type&#39;: &#39;application/json&#39;, &#39;x-gateway-type&#39;: &#39;aws-rest-api-v1&#39; });
    res.end(JSON.stringify({ message: &#39;Invalid request body (blocked at REST API validator — 0 Lambda calls)&#39; }));
    return;
  }
}

<span class="tok-comment">// Integration timeout wrapper: gateway aborts with 504 even while Lambda keeps running</span>
function invokeLambdaWithTimeout(event, timeoutMs) {
  return Promise.race([
    bookingsLambdaHandler(event),
    new Promise((_, reject) =&gt; setTimeout(() =&gt; reject(new Error(&#39;INTEGRATION_TIMEOUT&#39;)), timeoutMs)),
  ]);
}</code></pre>

<p>Run <code>node chay/api-gateway-7-2-cloud/01-rest-vs-http-api-va-lambda.mjs</code> — real output captured on the authoring machine (macOS arm64, Node v26.8.1):</p>

<div class="out">Demo 1: AWS HTTP API (v2.0) vs REST API (v1.0) in front of Lambda

=== Scenario A: First request hits Cold Start; payload v2.0 vs v1.0 ===
  [HTTP API] GET /rooms -&gt; HTTP 200 | payload=2.0 | coldStart=true | lambdaInvoke=#1
  [REST API] GET /rooms (1st) -&gt; HTTP 200 | payload=1.0 | cache=Miss from REST API cache | lambdaInvoke=#2
  [REST API] GET /rooms (2nd) -&gt; HTTP 200 | cache=Hit from REST API cache | lambdaInvoke=#2 (totalInvokes=2)

=== Scenario B: Invalid POST body — REST API blocks before invoking Lambda ===
  [REST API] POST invalid -&gt; HTTP 400 | lambdaInvokesAdded=0 | msg=Invalid request body (blocked at REST API validator — 0 Lambda calls)
  [HTTP API] POST invalid -&gt; HTTP 201 | lambdaInvokesAdded=1 (Lambda still ran with slot=undefined)

=== Scenario C: Usage Plan quota exceeded on REST API ===
  [REST API] key-free-01 req #3 -&gt; HTTP 200 | req #4 -&gt; HTTP 429 (Limit Exceeded for Usage Plan Free)

=== Scenario D: Slow Lambda exceeds API Gateway integration timeout ===
  [REST API] GET /reports?slow=1 -&gt; HTTP 504 (Endpoint request timed out) | lambdaStillInvoked=1</div>

<p>Read Scenario A, B, and D carefully: on the second <code>GET /rooms</code> call to REST API, <code>x-cache</code> returns <code>Hit from REST API cache</code> and <code>totalInvokes</code> stays at <code>2</code> — Lambda never woke up! On Scenario B, REST API&#39;s validator rejected the missing <code>slot</code> field with <code>lambdaInvokesAdded=0</code>, whereas HTTP API forwarded the bad JSON straight into Lambda (<code>lambdaInvokesAdded=1</code>). And in Scenario D, the client got <code>HTTP 504</code> while <code>lambdaStillInvoked=1</code> — proving why slow tasks must leave synchronous gateway paths.</p>

<h3>4. Google Apigee: full-lifecycle API Management for enterprises</h3>
<p>If AWS API Gateway is an automated tollbooth wired natively into the AWS highway, <strong>Google Apigee</strong> is an entire <strong>commercial API marketplace and governance center</strong>. Large banks, telecom carriers, logistics networks, and SaaS enterprises that expose hundreds of APIs to external business partners often discover that routing and JWT checks are only half the problem. They also need:</p>
<ul>
  <li><strong>API Products (packaging APIs into commercial tiers):</strong> Bundle specific routes/proxies into named products (for example, <code>labflow-free-product</code> allowing only <code>/v1/rooms</code> with a small quota, vs. <code>labflow-pro-product</code> adding <code>/v1/bookings/export</code> with higher throughput).</li>
  <li><strong>Self-service Developer Portal:</strong> A branded website where partner developers read OpenAPI docs, register their <strong>Developer App</strong>, request access to an API Product, and rotate credentials without emailing your backend team.</li>
  <li><strong>Monetization &amp; API Analytics:</strong> Track revenue, error rates, latency, and call volume broken down by partner, API Product, and developer app — and even bill partners based on API usage plans.</li>
  <li><strong>Rich Policy Pipeline inside API Proxies:</strong> Every Apigee <strong>API Proxy</strong> splits into a <strong>ProxyEndpoint</strong> (facing clients: <code>PreFlow &rarr; Conditional Flows &rarr; PostFlow</code>) and a <strong>TargetEndpoint</strong> (facing your backend). You snap declarative policies (XML/UI) onto those hooks: <code>VerifyAPIKey</code>, <code>VerifyJWT</code>, <code>OAuthV2</code>, <code>SpikeArrest</code>, <code>Quota</code>, <code>AssignMessage</code>, and <code>ResponseCache</code>.</li>
</ul>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Design &amp; OpenAPI Spec</div><div class="lz-nsub">Define the API contract first so backend teams and partner developers share one source of truth.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">API Proxy &amp; Policy Chain</div><div class="lz-nsub">ProxyEndpoint enforces <code>VerifyAPIKey</code> &rarr; <code>SpikeArrest</code> &rarr; <code>Quota</code> &rarr; <code>AssignMessage</code> before forwarding via TargetEndpoint.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">API Products &amp; Developer Portal</div><div class="lz-nsub">Bundle routes into Free/Pro products; external partners self-register Developer Apps to obtain keys.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Analytics &amp; Monetization</div><div class="lz-nsub">Roll up traffic, 4xx/5xx faults, latency, and billable consumption per partner and per product.</div></div></div>
</div>

<h4>Critical Apigee distinction: <code>SpikeArrest</code> vs. <code>Quota</code> (and Apigee X vs. hybrid)</h4>
<p>Two concepts show up constantly in enterprise projects and interviews about Apigee:</p>
<ul>
  <li><strong><code>SpikeArrest</code> is NOT <code>Quota</code>:</strong> <code>SpikeArrest</code> protects your backend infrastructure from sudden micro-bursts by smoothing traffic into tiny sub-intervals (for example, rejecting two requests arriving 5 ms apart even if the partner still has plenty of monthly allowance left). <code>Quota</code> enforces a <em>business contract</em> over a longer window (for example, 10,000 requests/day for a Pro partner). Production Apigee proxies place <strong><code>SpikeArrest</code> first, then <code>Quota</code></strong> — smoothing spikes before counting business entitlements.</li>
  <li><strong>Apigee X vs. Apigee hybrid:</strong> With <strong>Apigee X</strong>, Google Cloud manages both the control plane (UI, analytics, portal) and the runtime proxies processing live API traffic. With <strong>Apigee hybrid</strong>, Google runs the control plane in the cloud while <em>your organization runs the runtime data plane inside your own Kubernetes cluster</em> (on-premises or multi-cloud) — crucial for banks or healthcare systems whose regulations forbid customer payloads from passing through an external cloud runtime.</li>
</ul>

<h4>Illustrative Apigee policy snippet (XML)</h4>
<p><em>(Illustrative Apigee policy configuration — NOT executed on the authoring machine because Google Cloud Apigee is not installed here; the exact <code>VerifyAPIKey &rarr; SpikeArrest &rarr; Quota &rarr; AssignMessage &rarr; Analytics</code> flow runs live in Node.js Demo 2 below.)</em></p>

<pre><code class="language-text">&lt;!-- Apigee ProxyEndpoint policy examples (illustrative only — not run on authoring machine) --&gt;
&lt;VerifyAPIKey name="VA-CheckPartnerKey"&gt;
  &lt;APIKey ref="request.header.x-apikey"/&gt;
&lt;/VerifyAPIKey&gt;

&lt;SpikeArrest name="SA-SmoothTraffic"&gt;
  &lt;Rate&gt;30pm&lt;/Rate&gt;
  &lt;UseEffectiveCount&gt;true&lt;/UseEffectiveCount&gt;
&lt;/SpikeArrest&gt;</code></pre>

<h4>Demo 2 (runnable locally) — Apigee API Proxy pipeline with API Products, SpikeArrest, Quota &amp; Analytics</h4>
<p><code>chay/api-gateway-7-2-cloud/02-apigee-proxy-pipeline.mjs</code> simulates an Apigee proxy on <code>127.0.0.1:21413</code> fronting <code>labflow-bookings</code> (<code>:21412</code>). Two partner apps call the proxy: <code>student-club-app</code> (bound to <code>labflow-free-product</code>: only <code>/v1/rooms</code>, quota 3) and <code>campus-erp-app</code> (bound to <code>labflow-pro-product</code>: <code>/v1/rooms</code> + <code>/v1/bookings/export</code>, quota 10). Notice how each failure produces a distinct Apigee fault and rolls up into Analytics:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Excerpt from chay/api-gateway-7-2-cloud/02-apigee-proxy-pipeline.mjs</span>
<span class="tok-comment">// Policy 2: SpikeArrest smooths rapid bursts BEFORE Policy 3: Quota counts product allowance</span>
const now = performance.now();
const prev = lastHitByApp.get(app.appName) ?? -Infinity;
if (now - prev &lt; SPIKE_INTERVAL_MS) {
  return finish(429, { fault: &#39;SpikeArrestViolation&#39;, detail: &#39;Burst too fast for smoothing interval&#39; }, app.appName, app.product);
}
lastHitByApp.set(app.appName, now);

const used = (quotaUsedByApp.get(app.appName) ?? 0) + 1;
quotaUsedByApp.set(app.appName, used);
if (used &gt; product.quotaLimit) {
  return finish(429, { fault: &#39;QuotaViolation&#39;, detail: &#96;Exceeded &#36;{product.quotaLimit} calls for &#36;{app.product}&#96; }, app.appName, app.product);
}</code></pre>

<p>Run <code>node chay/api-gateway-7-2-cloud/02-apigee-proxy-pipeline.mjs</code> — real output:</p>

<div class="out">Demo 2: Google Apigee API Proxy pipeline (API Product, SpikeArrest, Quota, Analytics)

  1. Free app -&gt; /v1/rooms (allowed)
     -&gt; HTTP 200 | app=student-club-app | product=labflow-free-product | backendSawRawKey=false
  2. Free app -&gt; /v1/bookings/export (Pro-only)
     -&gt; HTTP 403 | fault=InvalidApiKeyForGivenResource
  3. Pro app -&gt; /v1/bookings/export (1st)
     -&gt; HTTP 200 | app=campus-erp-app | product=labflow-pro-product | backendSawRawKey=false
  4. Pro app -&gt; /v1/bookings/export (5ms later -&gt; Spike)
     -&gt; HTTP 429 | fault=SpikeArrestViolation
  5. Free app -&gt; /v1/rooms (quota 2/3)
     -&gt; HTTP 200 | app=student-club-app | product=labflow-free-product | backendSawRawKey=false
  6. Free app -&gt; /v1/rooms (quota 3/3)
     -&gt; HTTP 200 | app=student-club-app | product=labflow-free-product | backendSawRawKey=false
  7. Free app -&gt; /v1/rooms (quota 4/3 -&gt; Quota limit)
     -&gt; HTTP 429 | fault=QuotaViolation

=== Apigee Analytics rollup (by Developer App &amp; API Product) ===
  student-club-app (labflow-free-product): total=5, 200=3, 403=1, 429=1
  campus-erp-app (labflow-pro-product): total=2, 200=1, 403=0, 429=1</div>

<p>Look at Call #2, Call #4, and Call #7: the Free app had a valid key yet received <code>403 InvalidApiKeyForGivenResource</code> because its API Product did not include <code>/v1/bookings/export</code>; the Pro app still had 9 quota calls remaining yet hit <code>429 SpikeArrestViolation</code> when firing two calls 5 ms apart; and on every successful call, <code>AssignMessage</code> stripped the raw API key (<code>backendSawRawKey=false</code>) before forwarding to <code>TargetEndpoint</code>.</p>

<h3>5. Pay-per-request cost modeling, break-even math, and the Kong 3.9 OSS counterpart</h3>
<p>In technical interviews and real architecture reviews, choosing between a managed cloud gateway and self-hosted Kong always hits the spreadsheet. You must understand the <strong>pricing shape</strong> of all three worlds:</p>
<ul>
  <li><strong>AWS API Gateway (pay-per-request):</strong> You pay near zero when traffic is tiny or idle — unbeatable for student projects, prototypes, and bursty MVPs. As traffic climbs into tens or hundreds of millions of requests per month, per-request charges scale linearly (plus <strong>data transfer out</strong> to the Internet, optional REST API cache hours, and optional WAF fees). That is why high-volume teams on AWS sometimes put sustained steady traffic behind an <strong>Application Load Balancer (ALB)</strong> (<a href="/courses/cloud-aws/learn?lessonSlug=aws-5-1-alb">Cloud AWS 5.1</a>) or self-hosted Kong once they pass the break-even volume!</li>
  <li><strong>Google Apigee (enterprise platform model):</strong> Priced for organizations managing commercial API programs (either pay-as-you-go at enterprise scale or annual committed subscriptions). Its baseline cost is far higher than a single VPS or a small AWS HTTP API — which is why a solo developer or small capstone team would never pick Apigee, whereas a bank or telecom selling APIs to hundreds of external partners justifies it easily through built-in Developer Portal, Analytics, Compliance, and Monetization.</li>
  <li><strong>Self-hosted Kong OSS on a VPS / container cluster (fixed infrastructure + ops time):</strong> Infrastructure stays flat across moderate traffic jumps (a fixed monthly VPS/EC2 bill), <strong>but the hidden line item is engineer hours</strong>: setting up multi-node HA, managing Redis for shared rate limits, patching CVE updates, and carrying the pager. On a 2-person startup, saving $30/month on cloud bills by spending 20 engineering hours babysitting servers is a net loss!</li>
</ul>

<h4>Demo 3 (runnable locally) — Back-of-the-envelope break-even calculator + Denial of Wallet experiment</h4>
<p><code>chay/api-gateway-7-2-cloud/03-mo-phong-chi-phi-request.mjs</code> runs two parts: <strong>Part 3A</strong> computes a transparent <strong>back-of-the-envelope estimate using explicitly stated ILLUSTRATIVE unit rates</strong> (<code>$1.00/1M</code> for HTTP API, <code>$3.50/1M</code> for REST API, <code>$25/mo</code> fixed for a small self-hosted Kong VPS — <em>illustrative assumptions only; always substitute your target AWS region&#39;s official pricing page before budgeting!</em>). <strong>Part 3B</strong> sends 30 rapid requests from a buggy client loop on <code>127.0.0.1:21414</code> to compare an unprotected gateway (no throttle, no Authorizer cache) against a protected gateway (stage throttle burst = 5 + Authorizer token cache):</p>

<pre><code class="language-javascript"><span class="tok-comment">// Excerpt from chay/api-gateway-7-2-cloud/03-mo-phong-chi-phi-request.mjs</span>
<span class="tok-comment">// Protected path: Stage Throttling cuts burst FIRST, then Authorizer Cache avoids re-invoking Lambda Authorizer</span>
if (protectedAllowedCount &gt;= STAGE_THROTTLE_BURST) {
  stats.protected.blocked429++;
  res.writeHead(429, { &#39;content-type&#39;: &#39;application/json&#39;, &#39;retry-after&#39;: &#39;60&#39; });
  res.end(&#39;{"message":"Too Many Requests"}&#39;);
  return;
}
if (!authCache.has(token)) {
  stats.protected.authorizerCalls++;
  authCache.set(token, { allow: true });
}</code></pre>

<p>Run <code>node chay/api-gateway-7-2-cloud/03-mo-phong-chi-phi-request.mjs</code> — real output (single run on authoring machine macOS arm64, Node v26.8.1):</p>

<div class="out">Demo 3A: Back-of-the-envelope monthly gateway cost (ILLUSTRATIVE ASSUMPTIONS)
Assumptions: HTTP API=$1.00/1M req | REST API=$3.50/1M req | Self-hosted Kong VPS=$25.00/mo fixed

  Student capstone / MVP           |   0.1M req | HTTP API=$  0.10 | REST API=$  0.35 | VPS Kong=$ 25.00
  Growing SaaS (LabFlow)           |     5M req | HTTP API=$  5.00 | REST API=$ 17.50 | VPS Kong=$ 25.00
  High-traffic public API          |    50M req | HTTP API=$ 50.00 | REST API=$175.00 | VPS Kong=$ 25.00
  Bot scan / retry loop (+200M)    |   200M req | HTTP API=$200.00 | REST API=$700.00 | VPS Kong=$ 25.00

  Break-even vs $25.00 VPS (infra only, excluding ops time): HTTP API ~25.0M req/mo | REST API ~7.1M req/mo

Demo 3B: Runaway client loop (30 rapid requests) — Unprotected vs Throttled + Authorizer Cache
  [Unprotected] gatewayReqs=30 | authorizerLambdas=30 | backendLambdas=30 | blocked429=0
  [Protected  ] gatewayReqs=30 | authorizerLambdas=1 | backendLambdas=5 | blocked429=25</div>

<p>Look at those two numbers side by side: at <code>100K</code> requests/month (a typical student capstone or MVP), paying pennies on HTTP API crushes renting a $25 VPS — <em>until</em> traffic hits tens of millions of requests or a buggy mobile client / bot loop floods <code>200M</code> requests and spikes a REST API bill to <code>$700</code> (even before counting Lambda and data-transfer charges!). And in Demo 3B, combining stage throttling with Authorizer caching slashed downstream Lambda executions from <strong>60 total invocations (30 authorizer + 30 backend)</strong> down to just <strong>6 invocations (1 authorizer + 5 backend)</strong>!</p>

<h4>How you rebuild the same Free/Pro Usage Plan + Response Cache in self-hosted Kong 3.9 OSS</h4>
<p>If your team crosses the break-even point or wants zero cloud lock-in, here is the declarative <code>kong.yml</code> (<code>kong:3.9</code> OSS, DB-less mode) recreating partner API keys, per-plan rate limits, and in-memory response caching. <em>(This section was NOT executed on the authoring machine because Docker/Kong are not installed here; run it on your local Docker <code>kong:3.9</code> container. Notice that open-source <code>kong:3.9</code> gives you <code>key-auth</code>, <code>rate-limiting</code>, and <code>proxy-cache</code> with <code>strategy: memory</code> out of the box — while self-service Developer Portals, Monetization, and native AWS Lambda direct invocation without an HTTP adapter are NOT built into Kong 3.9 OSS.)</em></p>

<pre><code class="language-yaml"><span class="tok-comment"># kong.yml — Kong 3.9 OSS (DB-less) counterpart to AWS REST API Usage Plans + Response Cache</span>
<span class="tok-comment"># (not executed on authoring machine — run locally with Docker kong:3.9)</span>
_format_version: "3.0"
_transform: true

services:
  - name: labflow-rooms-service
    url: http://host.docker.internal:8080/v1/rooms
    routes:
      - name: rooms-partner-route
        paths: ["/api/rooms"]
        methods: ["GET"]
        strip_path: true
    plugins:
      - name: key-auth
        config:
          key_names: ["x-api-key"]
          hide_credentials: true
      - name: proxy-cache
        config:
          strategy: memory
          content_type: ["application/json"]
          cache_ttl: 60

consumers:
  - username: labflow-free-partner
    keyauth_credentials:
      - key: key-free-01
    plugins:
      - name: rate-limiting
        config:
          minute: 3
          policy: local          <span class="tok-comment"># switch to policy: redis for multi-node Kong</span>
          fault_tolerant: true
          hide_client_headers: false
  - username: labflow-pro-partner
    keyauth_credentials:
      - key: key-pro-01
    plugins:
      - name: rate-limiting
        config:
          minute: 20
          policy: local
          fault_tolerant: true
          hide_client_headers: false</code></pre>

<p>Test it against your local <code>kong:3.9</code> container (always place sample keys in shell variables first rather than hardcoding them inside the <code>curl</code> header):</p>

<pre><code class="language-bash"><span class="tok-comment"># Push declarative config into local DB-less Kong (127.0.0.1:8001)</span>
curl -sS -X POST http://127.0.0.1:8001/config -F config=@kong.yml

<span class="tok-comment"># Call /api/rooms 4 times as the Free partner (quota = 3/min)</span>
KEY_FREE=key-free-01
curl -i -H "x-api-key: $KEY_FREE" http://127.0.0.1:8000/api/rooms</code></pre>

<p><em>What you will observe on a live local <code>kong:3.9</code> container: request #1 returns <code>HTTP 200</code> with <code>X-Cache-Status: Miss</code> and <code>RateLimit-Remaining: 2</code>; requests #2 and #3 return <code>HTTP 200</code> with <code>X-Cache-Status: Hit</code> (your backend stays untouched!) and <code>RateLimit-Remaining: 1</code> then <code>0</code>; request #4 returns <code>HTTP 429 Too Many Requests</code> (RFC 6585) with <code>Retry-After</code> — all on a fixed container cost with zero per-request cloud surcharge.</em></p>

<h3>6. Attacker&#39;s view &amp; real incidents: Denial of Wallet and single-cloud mistakes</h3>
<p>When a self-hosted server gets flooded by a botnet or a buggy client retry loop, the worst outcome is usually CPU exhaustion and temporary <code>503</code> downtime — your VPS invoice stays fixed. On a <strong>pay-per-request cloud gateway + Lambda</strong>, the exact same flood becomes a <strong>Denial of Wallet (DoW)</strong> attack (directly linked to <strong>OWASP API4:2023 — Unrestricted Resource Consumption</strong>):</p>

<div class="callout danger"><p><strong>How a Denial of Wallet unfolds step by step:</strong> (1) An attacker — or an innocent bug in your own frontend/mobile app that retries failed requests in a tight <code>while</code> loop without exponential backoff — blasts millions of calls at a public API Gateway URL; (2) if you left <strong>Lambda Authorizer caching off</strong> and set no tight <strong>stage/route throttling</strong>, every single incoming call wakes both an Authorizer Lambda and a backend Lambda (or burns API Gateway request charges at scale); (3) because cloud autoscaling cheerfully keeps saying "yes" to every spike, your app never even crashes to warn you — until a terrifying monthly bill arrives! (You will dive deeper into edge DDoS defenses in <a href="/courses/ddos-protection">DDoS Protection</a>.)</p></div>

<p>Two real-world operational lessons reinforce how to stay safe with managed platforms:</p>
<ul>
  <li><strong>Real FinOps discipline from <code>cuongthai.com</code>:</strong> On <code>cuongthai.com</code>, every LLM API call is pay-per-use — just like serverless cloud gateways. Early on, one forgotten environment variable allowed a background generation job to run automatically every morning and quietly incur charges. Today, <code>cuongthai.com</code> enforces <strong>hard &amp; soft daily spending ceilings</strong> (soft cap stops background jobs; hard cap stops all calls), keeps automated background jobs <strong>OFF by default</strong>, and recognizes that <em>unit price per single call never predicts total bill inside a retry/tool loop</em>. Apply the exact same mindset on AWS/GCP: configure <strong>Billing Budget Alarms</strong>, tight <strong>stage throttling</strong>, <strong>Authorizer caching</strong>, and <strong>AWS WAF rate-based rules</strong> on day one — never "later".</li>
  <li><strong>Real outage — Meta / Facebook (04/10/2021):</strong> According to Meta&#39;s official engineering postmortem, a routine maintenance command accidentally severed backbone network connections, and a bug in the audit tool failed to block the faulty command — triggering DNS servers to withdraw BGP routes and taking the entire platform offline. The gateway takeaway is blunt: <strong>never trust manual console clicks on a managed cloud gateway either</strong>. Store every AWS API Gateway / Apigee route, throttle, and authorizer in Git via IaC (Terraform, SAM, OpenAPI), require peer review + automated validation in CI, and avoid burying core business rules inside proprietary VTL/XML templates that lock you to one provider.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap 2 — assuming "if my Lambda Authorizer returns 401/403, the request is free", OR locking core business logic inside VTL/Apigee XML policies.</strong> First, an uncached Lambda Authorizer still executes and bills Lambda invocations on repeated calls (as Demo 3B proved!), and API Gateway traffic that reaches the stage still consumes throttling capacity and can incur charges depending on where rejection occurs — put rate limits, WAF, and Authorizer caching in front. Second, using AWS VTL mapping templates or complex Apigee JavaScript/XML callouts to rewrite entire database payloads makes local testing painful and traps your team in heavy vendor lock-in if you ever migrate to Kong or another cloud.</p></div>

<h3>How companies actually do this</h3>
<ul>
  <li><strong>IaC in Git, zero manual console edits in production:</strong> Teams define AWS API Gateway routes/throttles/authorizers in Terraform, AWS SAM, or OpenAPI specs (and Apigee proxies/products via <code>apigeecli</code>/Terraform in Git) with mandatory PR review and staging smoke tests before promoting to production.</li>
  <li><strong>FinOps guardrails before launch:</strong> Billing budget alerts (50%/80%/100%), explicit stage &amp; route throttling limits, enabled Lambda Authorizer TTL caching, and AWS WAF rate-based rules go live <em>before</em> the public DNS record is published.</li>
  <li><strong>Keep the managed gateway thin:</strong> Use AWS API Gateway or Apigee for cross-cutting door controls (routing, auth, quotas, CORS, logging, caching) — keep business logic inside testable Node.js/Java services so migrating later remains feasible.</li>
  <li><strong>Async offload &amp; direct object uploads:</strong> Any operation slower than a few seconds returns <code>202 Accepted</code> + SQS/Pub/Sub background processing; any file upload uses S3/R2 pre-signed URLs instead of tunneling megabytes through the gateway.</li>
  <li><strong>Quarterly cost &amp; architecture review:</strong> Teams monitor request counts, <code>p95</code> latency, and <code>5xx</code>/<code>429</code> rates per route. When a high-traffic endpoint outgrows per-request API Gateway economics, they peel that heavy route onto an ALB + ECS/Kubernetes or a self-hosted Kong cluster while keeping low-traffic serverless endpoints on HTTP API.</li>
  <li><strong>Protect backend origins:</strong> Just like self-hosted Kong (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-8-2-tan-cong">Lesson 8.2</a>), never leave downstream ECS/EC2 services open to the public Internet bypassing API Gateway or Apigee — restrict them via Private VPC Links, security groups, or mTLS.</li>
</ul>

<h3>What interviewers will ask</h3>
<ol>
  <li><strong>[Intern / Fresher] AWS API Gateway has both REST API and HTTP API. How do you decide which one to use for a new backend?</strong><br>
    <em>Model answer:</em> I start with <strong>HTTP API</strong> when I just need low-latency, lower-cost proxying to Lambda or an HTTP/ALB backend with JWT (OIDC) or Lambda authentication. I choose <strong>REST API</strong> when the requirements specifically call for built-in <strong>Usage Plans &amp; API Keys</strong> (Free/Pro partner tiers), <strong>Response Caching</strong>, <strong>JSON Schema Request Validation</strong> before invoking Lambda, <strong>direct AWS WAF attachment</strong>, <strong>Private VPC APIs</strong>, or VTL transformations.<br>
    <em>Follow-up "why":</em> "What happens if you launch on HTTP API and later need to sell Free/Pro API keys to partners?" — Explain that HTTP API has no built-in Usage Plans, so you must either migrate partner routes to REST API/Kong or implement key &amp; quota tracking yourself in an Authorizer + Redis/DynamoDB.<br>
    <em>Common mistake:</em> Saying "HTTP API is just the newer replacement for REST API so never use REST API" — false; REST API still owns critical API management and WAF/private-endpoint features.</li>
  <li><strong>[1–2 years] A Node.js Lambda takes 45 seconds to generate a PDF report. Its Lambda timeout is set to 5 minutes, yet callers behind AWS API Gateway get HTTP 504 after ~30 seconds. Why, and how do you fix it?</strong><br>
    <em>Model answer:</em> API Gateway enforces a much shorter default synchronous integration timeout (~29–30s) than Lambda&#39;s 15-minute limit. When API Gateway gives up with <code>504</code>, Lambda even keeps running in the background wasting money. The clean fix is an <strong>asynchronous job pattern</strong>: <code>POST /reports</code> enqueues a job (e.g., SQS) and immediately returns <code>202 Accepted</code> with a <code>jobId</code>; a worker Lambda generates the PDF, saves it to S3, and the client polls <code>GET /reports/{jobId}</code> (or receives a webhook/WebSocket event) for a pre-signed download URL.<br>
    <em>Follow-up "why":</em> "What if a user needs to upload a 25 MB lab video?" — API Gateway caps payloads at 10 MB (and synchronous Lambda at 6 MB); return a pre-signed S3/R2 URL so the client uploads straight to object storage.<br>
    <em>Common mistake:</em> Trying to just raise timeouts everywhere without decoupling slow work from synchronous HTTP connections.</li>
  <li><strong>[1–2 years] How is Google Apigee different from AWS API Gateway or Kong OSS, and inside Apigee what is the difference between <code>SpikeArrest</code> and <code>Quota</code>?</strong><br>
    <em>Model answer:</em> AWS API Gateway excels at cloud-native serverless/AWS routing and Kong OSS excels at lightweight self-hosted proxying with plugins, whereas <strong>Apigee</strong> is a full-lifecycle enterprise API management platform bundling <strong>API Products</strong>, a self-service <strong>Developer Portal</strong>, <strong>Monetization</strong>, and partner-level <strong>API Analytics</strong>. Inside Apigee, <code>SpikeArrest</code> smooths sudden traffic bursts into tiny intervals to protect backend capacity from spikes, while <code>Quota</code> enforces a business call allowance over hours/days/months per API Product — production proxies apply <code>SpikeArrest</code> before <code>Quota</code>.<br>
    <em>Follow-up "why":</em> "A bank wants Apigee&#39;s portal and analytics, but compliance forbids customer transaction payloads from leaving its own data center. What do you propose?" — <strong>Apigee hybrid</strong>, where Google hosts the management plane while the runtime data plane runs inside the bank&#39;s own Kubernetes cluster.<br>
    <em>Common mistake:</em> Treating <code>SpikeArrest</code> and <code>Quota</code> as synonyms, or recommending Apigee for a tiny startup MVP with two internal endpoints.</li>
  <li><strong>[Senior 3+ years] A serverless AWS API Gateway + Lambda system just suffered a 10× weekend bill spike. How do you diagnose and defend against Denial of Wallet, and when would you migrate off API Gateway?</strong><br>
    <em>Model answer:</em> First inspect CloudWatch metrics/access logs to separate malicious scraping from an internal buggy retry storm, and check whether Lambda Authorizer invocations match total requests (a classic sign of missing Authorizer cache). Defend in layers: <strong>AWS WAF rate-based rules</strong> at the edge, tight <strong>stage/route throttling</strong>, <strong>Authorizer caching</strong>, <strong>REST API request validation / caching</strong> on hot read paths, and <strong>Billing Budget Alarms</strong>. I consider migrating sustained, high-volume routes off API Gateway to <strong>ALB + ECS/EKS</strong> or <strong>self-hosted Kong</strong> once steady monthly traffic crosses the total cost of ownership (TCO) break-even — factoring in <em>both</em> cloud request + egress fees <em>and</em> the engineering ops cost of running our own gateway cluster.<br>
    <em>Follow-up "why":</em> "Why isn&#39;t raw VPS price vs. per-million-request price enough to decide break-even?" — Because self-hosting adds hidden costs: multi-AZ redundancy, Redis cluster, patching, monitoring, and on-call engineering hours.<br>
    <em>Common mistake:</em> Looking only at API Gateway&#39;s per-million line item while ignoring Authorizer Lambda invocations, data transfer out, and ops engineering salaries.</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
  <ol>
    <li><strong>Run all three local demos and verify every behavior:</strong> On your machine (Node 22+), run <code>node chay/api-gateway-7-2-cloud/01-rest-vs-http-api-va-lambda.mjs</code>, <code>node chay/api-gateway-7-2-cloud/02-apigee-proxy-pipeline.mjs</code>, and <code>node chay/api-gateway-7-2-cloud/03-mo-phong-chi-phi-request.mjs</code>. Confirm every status code (<code>200</code>, <code>400</code>, <code>403</code>, <code>429</code>, <code>504</code>) matches the outputs in this lesson.</li>
    <li><strong>Modify Demo 1 (<code>01-rest-vs-http-api-va-lambda.mjs</code>):</strong> Add a cache TTL check (for example, <code>200 ms</code>) to <code>restResponseCache</code>, wait <code>250 ms</code> before a third <code>GET /rooms</code> call, and verify that <code>x-cache</code> switches back to <code>Miss from REST API cache</code> and <code>totalInvokes</code> increments by 1.</li>
    <li><strong>Modify Demo 2 (<code>02-apigee-proxy-pipeline.mjs</code>):</strong> Add a third API Product <code>labflow-enterprise-product</code> with <code>quotaLimit: 50</code> and path <code>/v1/analytics/summary</code>, bind a new key <code>apigee-key-ent</code>, and verify in the Analytics rollup that the new app logs <code>200</code> while <code>student-club-app</code> gets <code>403 InvalidApiKeyForGivenResource</code>.</li>
    <li><strong>Run your own break-even analysis on Demo 3 (<code>03-mo-phong-chi-phi-request.mjs</code>):</strong> Visit the official AWS API Gateway pricing page for your nearest region (such as Singapore <code>ap-southeast-1</code>), plug the real per-million rates and a realistic multi-node VPS/ops budget into <code>ASSUMED_RATES</code>, and re-run the script.</li>
    <li><strong>LabFlow architecture note (write 5–6 lines in your project README — hints only, you decide):</strong> For your <strong>LabFlow</strong> project, which routes (if any) would fit an AWS HTTP API + Lambda, which would require REST API or Kong, and what would you do for LabFlow&#39;s slow AI assistant endpoint and large equipment-photo uploads?</li>
  </ol>
  <p><strong>Done when:</strong> All three Node.js scripts exit cleanly with code <code>0</code>, your modified Demo 1 shows a cache expiry miss after 250 ms, Demo 2 prints the new <code>labflow-enterprise-product</code> row in Analytics, and you have written a clear 5–6 line gateway choice rationale for LabFlow covering timeout, payload size, and cost.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Managed Gateway</span><span class="v">An API gateway operated by a cloud provider (AWS, Google Cloud) that handles servers, scaling, and patching while you configure routes, auth, and quotas.</span></div>
  <div class="kv"><span class="k">HTTP API vs. REST API</span><span class="v">AWS API Gateway&#39;s two main HTTP engines: HTTP API (v2) is leaner and cheaper for JWT + Lambda/HTTP; REST API (v1) adds Usage Plans, caching, request validation, WAF, and Private APIs.</span></div>
  <div class="kv"><span class="k">Lambda Proxy Integration</span><span class="v">The bridge where API Gateway serializes an HTTP request into a JSON event (v1.0 or v2.0), invokes an AWS Lambda function, and translates its returned JSON back into HTTP.</span></div>
  <div class="kv"><span class="k">Cold Start</span><span class="v">Extra latency on the first request after a serverless function has been idle, while the cloud spins up a fresh runtime environment.</span></div>
  <div class="kv"><span class="k">API Product (Apigee)</span><span class="v">A business bundle grouping API proxies, allowed paths, and quota limits that partners subscribe to via a Developer Portal.</span></div>
  <div class="kv"><span class="k">SpikeArrest vs. Quota</span><span class="v">Apigee policies: SpikeArrest smooths short micro-bursts to protect backend stability; Quota enforces total business call limits over hours, days, or months.</span></div>
  <div class="kv"><span class="k">Denial of Wallet (DoW)</span><span class="v">An attack or runaway retry bug that exploits pay-per-request cloud pricing to drive up your monthly bill even if the system never crashes.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>Managed cloud gateways (<strong>AWS API Gateway</strong> and <strong>Google Apigee</strong>) remove server patching, HA clustering, and scaling chores — in exchange for per-request or platform pricing and careful vendor lock-in boundaries.</li>
  <li>Inside AWS API Gateway, pick <strong>HTTP API</strong> for lean JWT + Lambda/HTTP proxying at lower cost, and <strong>REST API</strong> when you need built-in Usage Plans/API keys, Response Caching, Request Validation, direct AWS WAF, or Private VPC endpoints.</li>
  <li>Putting <strong>AWS Lambda</strong> behind API Gateway requires respecting three hard limits: short default synchronous timeouts (~29–30s), payload caps (10 MB gateway / 6 MB synchronous Lambda), and cold starts — offload slow tasks to async queues and large uploads to pre-signed URLs.</li>
  <li><strong>Google Apigee</strong> targets enterprise full-lifecycle API management (API Products, Developer Portal, Monetization, Analytics, and <code>SpikeArrest</code> + <code>Quota</code> policy chains), with <strong>Apigee hybrid</strong> keeping runtime traffic inside your own Kubernetes cluster when compliance demands it.</li>
  <li>Pay-per-request pricing wins at low/bursty MVP traffic, but you must model break-even volume (including hidden ops hours) and defend against <strong>Denial of Wallet</strong> using throttling, Authorizer caching, WAF, and billing budget alarms.</li>
  <li>Self-hosted <strong>Kong 3.9 OSS</strong> recreates partner keys, per-plan quotas, and in-memory caching on fixed infrastructure cost — next, <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-7-3-spring-node">Lesson 7.3</a> examines code-first gateways in Spring Boot and Node.js.</li>
</ul>

<a class="link-card" href="https://docs.aws.amazon.com/apigateway/latest/developerguide/welcome.html" target="_blank" rel="noopener">
  <span class="lc-ico">☁️</span>
  <span class="lc-body"><span class="lc-title">AWS API Gateway Developer Guide</span><span class="lc-sub">Official reference comparing HTTP APIs, REST APIs, Lambda proxy integrations (v1.0/v2.0), Usage Plans, and quotas.</span></span>
</a>
<a class="link-card" href="https://docs.aws.amazon.com/apigateway/latest/developerguide/api-gateway-request-throttling.html" target="_blank" rel="noopener">
  <span class="lc-ico">🚦</span>
  <span class="lc-body"><span class="lc-title">AWS API Gateway — Request Throttling</span><span class="lc-sub">Explains account-level, stage-level, and Usage Plan token-bucket throttling to protect backend capacity and your cloud bill.</span></span>
</a>
<a class="link-card" href="https://docs.cloud.google.com/apigee/docs" target="_blank" rel="noopener">
  <span class="lc-ico">🏢</span>
  <span class="lc-body"><span class="lc-title">Google Cloud Apigee Documentation</span><span class="lc-sub">Official guide to Apigee X and Apigee hybrid: API Proxies, Policies (VerifyAPIKey, SpikeArrest, Quota), API Products, and Developer Portals.</span></span>
</a>
<a class="link-card" href="https://developer.konghq.com/gateway/db-less-mode/" target="_blank" rel="noopener">
  <span class="lc-ico">🦍</span>
  <span class="lc-body"><span class="lc-title">Kong Gateway — DB-less and Declarative Configuration</span><span class="lc-sub">How to run declarative kong.yml without PostgreSQL when choosing fixed-cost self-hosting over per-request cloud gateways.</span></span>
</a>
<a class="link-card" href="https://api-security.owasp.org/editions/2023/en/0x11-t10" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">OWASP API Security Top 10 (2023)</span><span class="lc-sub">Read API4:2023 (Unrestricted Resource Consumption) — the exact risk behind Denial of Wallet attacks on serverless APIs.</span></span>
</a>
<a class="link-card" href="https://engineering.fb.com/2021/10/05/networking-traffic/outage-details/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Meta Engineering — More details about the October 4 outage (2021)</span><span class="lc-sub">Official postmortem showing why automated config audits and IaC discipline matter even on large managed infrastructure.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 7 · Bài 7.2 · Chọn gateway nào</span>
<h2>Gateway có sẵn trên cloud: AWS API Gateway và Google Apigee đổi việc tự nuôi máy chủ lấy phí theo request và năng lực quản trị sẵn có</h2>
<p class="lead">Ở <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-7-1-kong-vs-nginx">Bài 7.1</a>, bạn đã so sánh Kong tự chạy và Nginx thuần — hai lựa chọn mà <em>bạn</em> vẫn phải tự thuê máy chủ, canh RAM, vá lỗ hổng bảo mật và thức dậy lúc 3 giờ sáng nếu cụm cổng vào gặp sự cố. <strong>Managed gateway (gateway có sẵn do hãng cloud vận hành)</strong> đảo ngược sự đánh đổi đó: AWS hay Google Cloud lo toàn bộ máy chủ, tự co giãn và sẵn sàng cao thay bạn, đổi lại bạn trả tiền theo lượt gọi hoặc theo gói nền tảng doanh nghiệp. Trong bài này, bạn sẽ bóc tách <strong>AWS API Gateway (HTTP API so với REST API)</strong>, theo dõi đường đi của <strong>AWS Lambda</strong> phía sau cổng (cùng ba giới hạn cứng về timeout, kích thước gói tin và khởi động nguội), khám phá mô hình quản trị vòng đời API của <strong>Google Apigee</strong>, chạy ba mô phỏng Node.js thật trên máy mình để thấy tận mắt điểm hoà vốn chi phí và cách chặn <strong>tấn công đốt ví (Denial of Wallet)</strong>, rồi đặt cạnh cấu hình tương đương trên Kong 3.9 OSS.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/cloud-aws/learn?lessonSlug=aws-8-1-lambda">Cloud AWS 8.1 (Hàm Lambda bằng Node.js)</a>, <a href="/courses/cloud-aws/learn?lessonSlug=aws-8-2-api-gateway">Cloud AWS 8.2 (API HTTP với API Gateway)</a>, <a href="/courses/cloud-aws/learn?lessonSlug=aws-8-3-lambda-java">Cloud AWS 8.3 (Lambda bằng Java/Spring và SnapStart)</a>, <a href="/courses/cloud-aws/learn?lessonSlug=aws-8-4-khi-nao">Cloud AWS 8.4 (Khi nào serverless hợp và không hợp)</a>, <a href="/courses/cloud-aws/learn?lessonSlug=aws-5-5-waf-ddos">Cloud AWS 5.5 (WAF, Shield và DDoS trên AWS)</a> và <a href="/courses/cloud-aws/learn?lessonSlug=aws-0-9-bat-dau-khi-khong-co">Cloud AWS 0.9 (Thảm hoạ cloud và hoá đơn bất ngờ)</a>: bạn đã biết cách viết một hàm Lambda cơ bản và tạo HTTP API trên AWS. Bài này KHÔNG giảng lại từng bước bấm giao diện AWS — mà đặt <strong>gateway có sẵn trên cloud lên bàn cân kiến trúc API Gateway</strong>: phân biệt sâu REST API với HTTP API, xử lý các giới hạn khi gắn Lambda phía sau, hiểu đúng vai trò của Google Apigee, tính bài toán chi phí theo request so với tự chạy Kong và dựng lá chắn bảo vệ hoá đơn.</p></div>

<h3>1. Gateway có sẵn trên cloud (Managed Gateway) mua lại thứ gì — và đổi bằng gì?</h3>
<p>Quay lại liên tưởng toà nhà văn phòng nhiều công ty quen thuộc từ các chương trước:</p>
<ul>
  <li><strong>Tự chạy Nginx hoặc Kong</strong> (trên VPS hay cụm Docker/Kubernetes riêng) giống như <strong>tự tuyển và nuôi đội lễ tân riêng</strong>. Bạn mua cửa xoay, xếp ca trực 24/7, tự sửa máy quét thẻ khi hỏng và tự bố trí người trực thay khi có người nghỉ đột xuất. Tiền lương tháng cố định và dễ đoán kể cả khi lượng khách tăng gấp ba — miễn là sảnh còn đủ chỗ chứa.</li>
  <li><strong>Gateway có sẵn trên cloud (managed gateway)</strong> như <strong>AWS API Gateway</strong> hay <strong>Google Apigee</strong> giống như <strong>thuê văn phòng trong toà nhà hạng A đã có sẵn ban quản lý vận hành sảnh 24/7</strong>. Bạn không bao giờ phải thay cửa xoay hỏng hay cập nhật phần mềm máy quét; giờ cao điểm ban quản lý tự điều thêm nhân viên lễ tân. Đổi lại, bạn trả <strong>phí qua cửa tính theo từng lượt khách</strong> (AWS API Gateway) hoặc <strong>phí dịch vụ quản trị cao cấp theo gói</strong> (Apigee), và phải tuân theo quy chuẩn riêng của toà nhà — dẫn tới rủi ro <strong>khoá chặt nhà cung cấp (vendor lock-in)</strong> nếu bạn nhét quá nhiều logic nghiệp vụ vào khuôn mẫu đặc thù của họ.</li>
</ul>

<p>Hãy nhìn ranh giới trách nhiệm vận hành dịch chuyển thế nào qua ba mô hình:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Kong / Nginx tự chạy</span><span class="lz-v"><strong>Bạn vận hành toàn bộ:</strong> vá hệ điều hành/container, dựng nhiều node dự phòng (HA), nuôi cụm Redis đếm lượt chung, chứng chỉ TLS, co giãn khi tăng tải và nâng cấp không rớt request. Chi phí máy chủ cố định, dễ mang sang bất kỳ cloud hay VPS nào.</span></div>
  <div class="lz-layer"><span class="lz-k">AWS API Gateway</span><span class="lz-v"><strong>AWS vận hành dàn cổng vào:</strong> tự co giãn, sẵn sàng đa vùng (multi-AZ), TLS, nối thẳng IAM/Cognito/Lambda. <strong>Bạn làm chủ</strong> luật route, authorizer (bộ xác thực), ngưỡng throttling (điều tiết lượt gọi), thiết kế gói tin và chốt chi phí. Trả tiền theo từng triệu request.</span></div>
  <div class="lz-layer"><span class="lz-k">Google Apigee (X / hybrid)</span><span class="lz-v"><strong>Google vận hành tầng quản trị (và tầng chạy thật trên Apigee X):</strong> chuỗi policy (chính sách) cho API Proxy, API Product (gói sản phẩm API), Developer Portal (cổng tự phục vụ cho lập trình viên đối tác), Monetization (thương mại hoá/tính cước) và Analytics (phân tích). <strong>Bạn làm chủ</strong> danh mục sản phẩm API, chuỗi policy và quy trình đón đối tác (với bản Apigee hybrid, đội bạn tự chạy tầng dữ liệu trên Kubernetes nội bộ).</span></div>
</div>

<p>Bài này tập trung trọn vẹn vào gateway có sẵn trên cloud. Sang <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-7-3-spring-node">Bài 7.3</a> bạn sẽ xét gateway viết ngay trong stack quen thuộc (Spring Cloud Gateway và Node.js), rồi <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-7-4-bang-chon">Bài 7.4</a> sẽ ghép cả năm họ gateway vào một bảng quyết định đủ sức bảo vệ trước hội đồng phỏng vấn.</p>

<h3>2. AWS API Gateway: REST API so với HTTP API — hai cỗ máy khác nhau dưới cùng một tên</h3>
<p>Khi đồng nghiệp nói <em>"đặt API này sau AWS API Gateway đi"</em>, người mới rất hay tưởng đó chỉ là một dịch vụ duy nhất. Thực tế AWS API Gateway có ba loại cổng: <strong>HTTP API</strong> (API Gateway thế hệ v2), <strong>REST API</strong> (thế hệ v1) và <strong>WebSocket API</strong> (dành cho kết nối hai chiều giữ liên tục như chat thời gian thực, tách biệt với cổng REST thông thường). Với các backend API hằng ngày, câu hỏi quan trọng nhất luôn là chọn <strong>HTTP API hay REST API</strong>.</p>

<p>Vì sao AWS duy trì cả hai? <strong>REST API</strong> ra đời trước với bộ công cụ quản trị dày dặn (API key, Usage Plan — gói cước hạn mức, response caching — bộ nhớ đệm phản hồi, kiểm tra cấu trúc JSON trước khi gọi backend, biến đổi dữ liệu bằng VTL, endpoint nội bộ trong VPC và gắn trực tiếp AWS WAF). Sau đó AWS xây <strong>HTTP API</strong> như một động cơ tinh gọn, thiết kế lại để giảm độ trễ và hạ mạnh đơn giá theo request cho nhu cầu phổ biến nhất hiện nay: <em>kiểm JWT rồi chuyển thẳng tới Lambda hoặc backend HTTP</em>.</p>

<table>
  <thead>
    <tr><th>Tiêu chí</th><th>AWS HTTP API (v2)</th><th>AWS REST API (v1)</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Mục tiêu thiết kế</strong></td><td>Gọn nhẹ, độ trễ thấp hơn, giá theo request rẻ hơn cho bài toán JWT + Lambda/HTTP</td><td>Quản trị API đầy đủ trên AWS: gói đối tác, cache, kiểm schema, biến đổi payload, WAF</td></tr>
    <tr><td><strong>Mức giá theo lượt</strong></td><td>Đơn giá trên mỗi triệu request thấp hơn rõ rệt so với REST API (luôn tra lại bảng giá vùng AWS hiện hành)</td><td>Đơn giá trên mỗi triệu request cao hơn + tính phí theo giờ riêng nếu bật Response Caching</td></tr>
    <tr><td><strong>Xác thực (Auth)</strong></td><td>Có sẵn <strong>JWT Authorizer</strong> (OIDC/OAuth2 như Cognito, Auth0), Lambda Authorizer, IAM</td><td>Cognito User Pool Authorizer, Lambda Authorizer, IAM, Resource Policy, <strong>mTLS</strong></td></tr>
    <tr><td><strong>API Key &amp; Usage Plan (gói Free/Pro)</strong></td><td><strong>Không có sẵn</strong> — bạn phải tự cài đặt kiểm khoá và đếm hạn mức trong Lambda/Redis</td><td><strong>Có sẵn</strong> — gắn API Key vào Usage Plan với hạn mức tốc độ, burst và tổng lượt theo tháng</td></tr>
    <tr><td><strong>Response Caching (cache tại cổng)</strong></td><td><strong>Không có sẵn</strong> (phải đặt thêm CloudFront phía trước hoặc Redis phía sau)</td><td><strong>Có sẵn</strong> theo từng stage/method (giảm số lần gọi Lambda, tính phí theo dung lượng cache)</td></tr>
    <tr><td><strong>Request Validation &amp; Mapping Template</strong></td><td>Không có bộ kiểm JSON Schema sẵn và không có mẫu biến đổi VTL</td><td><strong>Có sẵn</strong> kiểm JSON Schema trước khi gọi backend + mẫu biến đổi <strong>VTL</strong> (Velocity Template Language)</td></tr>
    <tr><td><strong>Gắn trực tiếp AWS WAF</strong></td><td><strong>Không</strong> (phải đặt CloudFront phía trước rồi mới gắn WAF)</td><td><strong>Có</strong> — gắn trực tiếp AWS WAF Web ACL ngay lên stage của REST API</td></tr>
    <tr><td><strong>Loại điểm cuối (Endpoint)</strong></td><td>Regional (và nối vào dịch vụ nội bộ qua VPC Link tới ALB/NLB)</td><td>Edge-optimized, Regional, hoặc <strong>Private API</strong> (chỉ gọi được bên trong VPC)</td></tr>
    <tr><td><strong>Định dạng Lambda Proxy Event mặc định</strong></td><td>Định dạng <strong>v2.0</strong> (<code>rawPath</code>, <code>requestContext.http.method</code>; vẫn chọn lại v1.0 được)</td><td>Định dạng <strong>v1.0</strong> (<code>path</code>, <code>httpMethod</code>)</td></tr>
  </tbody>
</table>

<p><strong>Nếu startup của bạn dựng API nội bộ gọn nhẹ trên HTTP API hôm nay, rồi sáu tháng sau đội sản phẩm muốn mở gói API Key Free/Pro bán cho các trường đại học đối tác thì sao?</strong> Đây là cú vấp chuyển đổi cực phổ biến trên AWS: bạn không có nút tích nào để "nâng cấp tại chỗ" từ HTTP API thành REST API. Đội bạn sẽ phải chuyển các tuyến đối tác sang REST API (hoặc đặt Kong/Apigee phía trước), hoặc tự viết bộ kiểm API key + đếm hạn mức bằng Lambda Authorizer kết hợp DynamoDB/Redis.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy 1 — chọn mù HTTP API vì nghe "mới hơn và rẻ hơn", HOẶC bật mặc định REST API cho mọi dịch vụ nội bộ.</strong> Hãy khớp đúng động cơ với yêu cầu thật! Nếu ứng dụng di động LabFlow chỉ cần kiểm JWT (từ Cognito/Auth0) rồi chuyển thẳng tới Lambda/ECS, <strong>HTTP API</strong> tiết kiệm cả tiền lẫn độ trễ. Ngược lại, ngay khi dự án cần <strong>Usage Plan &amp; API Key</strong> chia gói cho đối tác, cần <strong>Request Validation</strong> chặn JSON rác trước khi tốn tiền chạy Lambda, cần <strong>Response Cache</strong>, <strong>Private API trong VPC</strong> hoặc <strong>gắn thẳng AWS WAF</strong>, bạn phải chọn <strong>REST API</strong>.</p></div>

<h4>Mẫu khai báo AWS SAM minh hoạ: HTTP API + JWT Authorizer + Lambda</h4>
<p><em>(Đoạn Infrastructure-as-Code minh hoạ bằng AWS SAM — đoạn này không chạy trong bài vì máy soạn không nối tài khoản AWS; hành vi tương đương giữa payload v2.0 và v1.0, kiểm schema, cache và timeout đã chạy thật ở Demo 1 bằng Node.js bên dưới.)</em></p>

<pre><code class="language-yaml"><span class="tok-comment"># template.yaml (AWS SAM) — HTTP API gắn JWT Authorizer chuyển tới hàm Lambda Node.js</span>
<span class="tok-comment"># (chỉ minh hoạ — không chạy trên máy soạn)</span>
AWSTemplateFormatVersion: &#39;2010-09-09&#39;
Transform: AWS::Serverless-2016-10-31

Resources:
  LabFlowHttpApi:
    Type: AWS::Serverless::HttpApi
    Properties:
      StageName: prod
      Auth:
        DefaultAuthorizer: OidcJwtAuth
        Authorizers:
          OidcJwtAuth:
            IdentitySource: &#36;request.header.Authorization
            JwtConfiguration:
              issuer: https://auth.labflow.edu.vn/
              audience:
                - labflow-api

  RoomsFunction:
    Type: AWS::Serverless::Function
    Properties:
      Runtime: nodejs22.x
      Handler: index.handler
      Timeout: 15
      Events:
        GetRooms:
          Type: HttpApi
          Properties:
            ApiId: !Ref LabFlowHttpApi
            Path: /rooms
            Method: GET</code></pre>

<h3>3. AWS Lambda phía sau API Gateway: Proxy Integration, Cold Start và ba bức tường cứng</h3>
<p>Khác với một máy chủ quen thuộc như Express hay Spring Boot luôn mở cổng <code>8080</code> chờ sẵn, một <strong>hàm AWS Lambda (serverless function — hàm không máy chủ)</strong> hoàn toàn không mở cổng HTTP nào cả. Thay vào đó, API Gateway đóng vai người phiên dịch HTTP qua cơ chế <strong>Lambda Proxy Integration (tích hợp ủy nhiệm Lambda)</strong>: cổng nhận request HTTP từ khách, chạy kiểm tra xác thực và giới hạn lượt, đóng gói đường dẫn/header/query/body thành một đối tượng JSON gọi là <code>event</code>, kích hoạt hàm handler của Lambda, chờ hàm trả về JSON <code>{ statusCode, headers, body }</code> rồi dịch ngược lại thành phản hồi HTTP.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1 — Biên</span><span class="lz-t">HTTP gõ cửa AWS</span><span class="lz-d">Client gửi <code>GET /rooms</code> qua HTTPS. API Gateway giải mã TLS và khớp tuyến đường (route key).</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2 — Chốt chặn</span><span class="lz-t">Throttle, Auth &amp; Kiểm gói</span><span class="lz-d">Kiểm ngưỡng throttling, JWT hoặc Lambda Authorizer (có cache!), và — ở REST API — kiểm JSON Schema cùng Response Cache.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3 — Đóng gói</span><span class="lz-t">Tạo Lambda Event</span><span class="lz-d">Gói HTTP thành JSON Event v2.0 (HTTP API) hoặc v1.0 (REST API) rồi gọi đồng bộ Lambda (có thể dính <strong>Cold Start</strong> nếu hàm đang ngủ).</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4 — Dịch ngược</span><span class="lz-t">Trả phản hồi HTTP</span><span class="lz-d">Lambda trả <code>{ statusCode, headers, body }</code>; API Gateway dịch thành HTTP (hoặc cắt ngang trả <code>504</code> nếu hết hạn timeout!).</span></div>
</div>

<p>Trước khi đặt một backend thật phía sau API Gateway + Lambda, bạn cần thuộc lòng <strong>ba bức tường kỹ thuật cứng</strong> rất hay làm vấp thực tập sinh lẫn kỹ sư 1–2 năm kinh nghiệm:</p>
<ol>
  <li><strong>Trần thời gian chờ đồng bộ ngắn (integration timeout — mặc định ~29–30 giây):</strong> Dù bản thân một hàm Lambda có thể chạy tới 15 phút, trần chờ đồng bộ mặc định của API Gateway chỉ khoảng 29–30 giây (AWS cho phép xin nâng hạn mức ở một số cấu hình REST API Regional/Private, nhưng giữ kết nối HTTP treo hàng phút vốn đã là thiết kế sai). Nguy hiểm hơn: khi API Gateway hết kiên nhẫn và trả <strong><code>504 Gateway Timeout</code></strong> về cho khách, <strong>hàm Lambda phía sau vẫn tiếp tục chạy cho tới khi tự xong hoặc chạm timeout của chính nó</strong> — nghĩa là bạn vừa mất tiền chạy hàm, vừa để người dùng nhận lỗi! Mọi tác vụ chạy lâu (xuất báo cáo PDF, gọi AI phân tích dài, xử lý video) đều phải trả <code>202 Accepted</code> ngay và đẩy việc sang hàng đợi bất đồng bộ (bạn sẽ học kỹ hơn các mẫu kiến trúc serverless này ở <a href="/courses/cloud-architecture">Cloud Architecture</a>).</li>
  <li><strong>Trần kích thước gói tin (payload limit — 10 MB ở API Gateway; 6 MB khi gọi đồng bộ Lambda):</strong> Tuyệt đối không đẩy ảnh/video lớn hay tệp CSV nặng đi xuyên qua API Gateway + Lambda. Thay vào đó, API chỉ cấp một <strong>URL ký sẵn (pre-signed URL)</strong> có hạn ngắn để trình duyệt tải thẳng tệp lên Amazon S3 hoặc Cloudflare R2 (đúng nguyên lý lưu ảnh/video trực tiếp lên R2 của <code>cuongthai.com</code>).</li>
  <li><strong>Khởi động nguội (cold start):</strong> Khi một lúc không có ai gọi, AWS thu hồi môi trường chạy đang rảnh của Lambda. Lượt gọi kế tiếp phải dựng lại vi máy ảo mới và nạp runtime cùng thư viện trước khi chạy dòng code đầu tiên — làm vọt độ trễ đuôi <code>p99</code>. Hàm Node.js gọn nhẹ thường khởi động nguội nhanh hơn nhiều so với tệp JAR Spring Boot nặng nếu phía Java không bật SnapStart (đã giải thích chi tiết ở <a href="/courses/cloud-aws/learn?lessonSlug=aws-8-3-lambda-java">Cloud AWS 8.3</a>).</li>
</ol>

<div class="note-ct"><p><strong>Song song thực tế ngay trên <code>cuongthai.com</code>:</strong> Trên hệ thống <code>cuongthai.com</code>, Cloudflare đứng trước Nginx và <strong>cắt ngang mọi request HTTP đồng bộ chạy quá ~100–125 giây bằng lỗi 524</strong>. Chính vì giới hạn thật đó, các tác vụ AI chạy lâu trên <code>cuongthai.com</code> không được giữ một kết nối chờ tới cuối mà phải tách sang stream hoặc chạy nền. Với AWS API Gateway, bức tường mặc định còn gắt hơn (~29–30 giây): cùng một nguyên tắc kiến trúc phải áp dụng trên mọi cổng cloud.</p></div>

<h4>Demo 1 (chạy thật trên máy bạn) — So sánh AWS HTTP API v2.0 và REST API v1.0 trước hàm Lambda</h4>
<p>Tệp <code>chay/api-gateway-7-2-cloud/01-rest-vs-http-api-va-lambda.mjs</code> bật hai máy chủ gateway Node.js cục bộ trên <code>127.0.0.1</code> (<code>:21410</code> mô phỏng HTTP API v2.0 và <code>:21411</code> mô phỏng REST API v1.0) đứng trước cùng một hàm <code>bookingsLambdaHandler</code>. Chạy một lần thấy trọn bốn hành vi thật: (A) khởi động nguội + payload v2.0 vs v1.0 + trúng Response Cache trên REST API; (B) Request Validation của REST API chặn JSON thiếu trường <em>trước khi</em> gọi Lambda; (C) Usage Plan trên REST API trả <code>429</code> ở lượt 4; và (D) Lambda chạy chậm vượt timeout khiến cổng trả <code>504</code> dù Lambda vẫn bị gọi:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Trích từ chay/api-gateway-7-2-cloud/01-rest-vs-http-api-va-lambda.mjs</span>
<span class="tok-comment">// REST API: Request Validation chặn JSON sai cấu trúc TRƯỚC KHI đánh thức Lambda</span>
if (req.method === &#39;POST&#39;) {
  let parsed = null;
  try { parsed = JSON.parse(body || &#39;{}&#39;); } catch {}
  if (!parsed || typeof parsed.roomId !== &#39;string&#39; || typeof parsed.slot !== &#39;string&#39;) {
    res.writeHead(400, { &#39;content-type&#39;: &#39;application/json&#39;, &#39;x-gateway-type&#39;: &#39;aws-rest-api-v1&#39; });
    res.end(JSON.stringify({ message: &#39;Invalid request body (blocked at REST API validator — 0 Lambda calls)&#39; }));
    return;
  }
}

<span class="tok-comment">// Bọc trần integration timeout: cổng cắt trả 504 ngay cả khi Lambda phía sau vẫn chạy tiếp</span>
function invokeLambdaWithTimeout(event, timeoutMs) {
  return Promise.race([
    bookingsLambdaHandler(event),
    new Promise((_, reject) =&gt; setTimeout(() =&gt; reject(new Error(&#39;INTEGRATION_TIMEOUT&#39;)), timeoutMs)),
  ]);
}</code></pre>

<p>Chạy lệnh <code>node chay/api-gateway-7-2-cloud/01-rest-vs-http-api-va-lambda.mjs</code> — output chạy thật trên máy soạn (macOS arm64, Node v26.8.1):</p>

<div class="out">Demo 1: AWS HTTP API (v2.0) vs REST API (v1.0) in front of Lambda

=== Scenario A: First request hits Cold Start; payload v2.0 vs v1.0 ===
  [HTTP API] GET /rooms -&gt; HTTP 200 | payload=2.0 | coldStart=true | lambdaInvoke=#1
  [REST API] GET /rooms (1st) -&gt; HTTP 200 | payload=1.0 | cache=Miss from REST API cache | lambdaInvoke=#2
  [REST API] GET /rooms (2nd) -&gt; HTTP 200 | cache=Hit from REST API cache | lambdaInvoke=#2 (totalInvokes=2)

=== Scenario B: Invalid POST body — REST API blocks before invoking Lambda ===
  [REST API] POST invalid -&gt; HTTP 400 | lambdaInvokesAdded=0 | msg=Invalid request body (blocked at REST API validator — 0 Lambda calls)
  [HTTP API] POST invalid -&gt; HTTP 201 | lambdaInvokesAdded=1 (Lambda still ran with slot=undefined)

=== Scenario C: Usage Plan quota exceeded on REST API ===
  [REST API] key-free-01 req #3 -&gt; HTTP 200 | req #4 -&gt; HTTP 429 (Limit Exceeded for Usage Plan Free)

=== Scenario D: Slow Lambda exceeds API Gateway integration timeout ===
  [REST API] GET /reports?slow=1 -&gt; HTTP 504 (Endpoint request timed out) | lambdaStillInvoked=1</div>

<p>Hãy đọc kỹ Kịch bản A, B và D: ở lượt <code>GET /rooms</code> thứ hai vào REST API, header <code>x-cache</code> báo <code>Hit from REST API cache</code> và <code>totalInvokes</code> đứng nguyên ở <code>2</code> — hàm Lambda không hề phải thức dậy! Ở Kịch bản B, bộ kiểm tra của REST API gạt ngay JSON thiếu trường <code>slot</code> với <code>lambdaInvokesAdded=0</code>, trong khi HTTP API đẩy thẳng gói tin lỗi đó vào Lambda (<code>lambdaInvokesAdded=1</code>). Còn ở Kịch bản D, khách nhận <code>HTTP 504</code> trong khi <code>lambdaStillInvoked=1</code> — chứng minh tận mắt vì sao tác vụ lâu phải rời khỏi đường đồng bộ qua cổng.</p>

<h3>4. Google Apigee: khi "chia đường" là chưa đủ mà doanh nghiệp cần quản trị trọn vòng đời API</h3>
<p>Nếu AWS API Gateway giống trạm thu phí tự động gắn liền vào cao tốc AWS, thì <strong>Google Apigee</strong> giống cả một <strong>trung tâm thương mại chuyên kinh doanh và quản trị API</strong>. Những ngân hàng, nhà mạng viễn thông, hãng vận tải hay tập đoàn SaaS mở hàng trăm API cho đối tác bên ngoài sớm nhận ra: chia đường và kiểm JWT mới chỉ là một nửa câu chuyện. Họ còn cần:</p>
<ul>
  <li><strong>API Product (gói sản phẩm API):</strong> Gom một tập các tuyến đường cụ thể thành gói thương mại rõ ràng (ví dụ <code>labflow-free-product</code> chỉ cho đọc <code>/v1/rooms</code> với hạn mức nhỏ, còn <code>labflow-pro-product</code> mở thêm <code>/v1/bookings/export</code> với hạn mức lớn hơn).</li>
  <li><strong>Developer Portal (cổng lập trình viên tự phục vụ):</strong> Một trang web mang thương hiệu doanh nghiệp nơi kỹ sư đối tác tự đọc tài liệu OpenAPI, tự đăng ký <strong>Developer App (ứng dụng đối tác)</strong>, xin cấp quyền dùng một API Product và tự xoay vòng khoá mà không cần gửi email nhờ đội backend của bạn.</li>
  <li><strong>Monetization &amp; API Analytics (thương mại hoá &amp; phân tích API):</strong> Theo dõi doanh thu, tỉ lệ lỗi, độ trễ và lưu lượng chi tiết theo từng đối tác, từng API Product và từng ứng dụng — thậm chí tự xuất bảng cước theo mức sử dụng API.</li>
  <li><strong>Đường ống Policy (chính sách) trong API Proxy:</strong> Mỗi <strong>API Proxy</strong> trên Apigee tách thành <strong>ProxyEndpoint</strong> (mặt hướng ra khách hàng: <code>PreFlow &rarr; Conditional Flows &rarr; PostFlow</code>) và <strong>TargetEndpoint</strong> (mặt hướng vào backend). Bạn gắn các policy khai báo (XML hoặc giao diện) lên từng chặng đó: <code>VerifyAPIKey</code>, <code>VerifyJWT</code>, <code>OAuthV2</code>, <code>SpikeArrest</code>, <code>Quota</code>, <code>AssignMessage</code> và <code>ResponseCache</code>.</li>
</ul>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Thiết kế &amp; Đặc tả OpenAPI</div><div class="lz-nsub">Chốt hợp đồng API trước để đội backend và lập trình viên đối tác bám cùng một nguồn sự thật.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">API Proxy &amp; Chuỗi Policy</div><div class="lz-nsub">ProxyEndpoint chạy <code>VerifyAPIKey</code> &rarr; <code>SpikeArrest</code> &rarr; <code>Quota</code> &rarr; <code>AssignMessage</code> trước khi đẩy qua TargetEndpoint.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">API Product &amp; Developer Portal</div><div class="lz-nsub">Đóng gói tuyến đường thành gói Free/Pro; đối tác tự đăng ký Developer App để nhận khoá gọi API.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Analytics &amp; Monetization</div><div class="lz-nsub">Tổng hợp lưu lượng, mã lỗi 4xx/5xx, độ trễ và sản lượng tính cước theo từng đối tác và từng sản phẩm.</div></div></div>
</div>

<h4>Phân biệt sống còn trên Apigee: <code>SpikeArrest</code> so với <code>Quota</code> (và Apigee X vs hybrid)</h4>
<p>Hai điểm sau xuất hiện dày đặc trong dự án doanh nghiệp và câu hỏi phỏng vấn về Apigee:</p>
<ul>
  <li><strong><code>SpikeArrest</code> KHÔNG phải <code>Quota</code>:</strong> <code>SpikeArrest</code> (chặn đột biến) bảo vệ sức chịu tải của backend bằng cách làm mượt lưu lượng trong các lát cắt thời gian siêu ngắn (ví dụ chặn ngay hai lượt gọi dồn dập cách nhau 5 ms kể cả khi đối tác vẫn còn dư nhiều lượt trong tháng). Còn <code>Quota</code> (hạn mức hợp đồng) đếm tổng số lượt gọi kinh doanh theo cửa sổ dài (ví dụ 10.000 lượt/ngày cho gói Pro). Trên production, Apigee luôn đặt <strong><code>SpikeArrest</code> trước rồi mới tới <code>Quota</code></strong> — dập đột biến trước khi trừ hạn mức hợp đồng.</li>
  <li><strong>Apigee X so với Apigee hybrid:</strong> Với <strong>Apigee X</strong>, Google Cloud vận hành trọn cả tầng quản trị (UI, analytics, portal) lẫn tầng proxy chạy lưu lượng thật. Với <strong>Apigee hybrid</strong>, Google chỉ giữ tầng quản trị trên cloud còn <em>tầng chạy lưu lượng thật (data plane) nằm ngay trên cụm Kubernetes nội bộ của doanh nghiệp</em> — cực kỳ quan trọng với ngân hàng hay y tế nơi quy định pháp lý cấm dữ liệu giao dịch khách hàng đi qua máy chủ cloud bên ngoài.</li>
</ul>

<h4>Đoạn cấu hình Policy XML minh hoạ của Apigee</h4>
<p><em>(Đoạn cấu hình policy minh hoạ trên Apigee — đoạn này không chạy trong bài vì máy soạn không kết nối Google Cloud Apigee; hành vi tương đương của chuỗi <code>VerifyAPIKey &rarr; SpikeArrest &rarr; Quota &rarr; AssignMessage &rarr; Analytics</code> đã chạy thật ở Demo 2 bên dưới.)</em></p>

<pre><code class="language-text">&lt;!-- Ví dụ policy trong ProxyEndpoint của Apigee (chỉ minh hoạ — không chạy trên máy soạn) --&gt;
&lt;VerifyAPIKey name="VA-CheckPartnerKey"&gt;
  &lt;APIKey ref="request.header.x-apikey"/&gt;
&lt;/VerifyAPIKey&gt;

&lt;SpikeArrest name="SA-SmoothTraffic"&gt;
  &lt;Rate&gt;30pm&lt;/Rate&gt;
  &lt;UseEffectiveCount&gt;true&lt;/UseEffectiveCount&gt;
&lt;/SpikeArrest&gt;</code></pre>

<h4>Demo 2 (chạy thật trên máy bạn) — Đường ống Apigee API Proxy với API Product, SpikeArrest, Quota &amp; Analytics</h4>
<p>Tệp <code>chay/api-gateway-7-2-cloud/02-apigee-proxy-pipeline.mjs</code> mô phỏng một Apigee Proxy tại <code>127.0.0.1:21413</code> đứng trước <code>labflow-bookings</code> (<code>:21412</code>). Hai ứng dụng đối tác cùng gọi vào cổng: <code>student-club-app</code> (gắn với gói <code>labflow-free-product</code>: chỉ mở <code>/v1/rooms</code>, hạn mức 3 lượt) và <code>campus-erp-app</code> (gắn với gói <code>labflow-pro-product</code>: mở cả <code>/v1/rooms</code> lẫn <code>/v1/bookings/export</code>, hạn mức 10 lượt). Quan sát cách từng chốt policy trả mã lỗi riêng và tổng hợp vào bảng Analytics:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Trích từ chay/api-gateway-7-2-cloud/02-apigee-proxy-pipeline.mjs</span>
<span class="tok-comment">// Policy 2: SpikeArrest làm mượt đợt gọi dồn dập TRƯỚC KHI Policy 3: Quota đếm hạn mức gói</span>
const now = performance.now();
const prev = lastHitByApp.get(app.appName) ?? -Infinity;
if (now - prev &lt; SPIKE_INTERVAL_MS) {
  return finish(429, { fault: &#39;SpikeArrestViolation&#39;, detail: &#39;Burst too fast for smoothing interval&#39; }, app.appName, app.product);
}
lastHitByApp.set(app.appName, now);

const used = (quotaUsedByApp.get(app.appName) ?? 0) + 1;
quotaUsedByApp.set(app.appName, used);
if (used &gt; product.quotaLimit) {
  return finish(429, { fault: &#39;QuotaViolation&#39;, detail: &#96;Exceeded &#36;{product.quotaLimit} calls for &#36;{app.product}&#96; }, app.appName, app.product);
}</code></pre>

<p>Chạy lệnh <code>node chay/api-gateway-7-2-cloud/02-apigee-proxy-pipeline.mjs</code> — output chạy thật:</p>

<div class="out">Demo 2: Google Apigee API Proxy pipeline (API Product, SpikeArrest, Quota, Analytics)

  1. Free app -&gt; /v1/rooms (allowed)
     -&gt; HTTP 200 | app=student-club-app | product=labflow-free-product | backendSawRawKey=false
  2. Free app -&gt; /v1/bookings/export (Pro-only)
     -&gt; HTTP 403 | fault=InvalidApiKeyForGivenResource
  3. Pro app -&gt; /v1/bookings/export (1st)
     -&gt; HTTP 200 | app=campus-erp-app | product=labflow-pro-product | backendSawRawKey=false
  4. Pro app -&gt; /v1/bookings/export (5ms later -&gt; Spike)
     -&gt; HTTP 429 | fault=SpikeArrestViolation
  5. Free app -&gt; /v1/rooms (quota 2/3)
     -&gt; HTTP 200 | app=student-club-app | product=labflow-free-product | backendSawRawKey=false
  6. Free app -&gt; /v1/rooms (quota 3/3)
     -&gt; HTTP 200 | app=student-club-app | product=labflow-free-product | backendSawRawKey=false
  7. Free app -&gt; /v1/rooms (quota 4/3 -&gt; Quota limit)
     -&gt; HTTP 429 | fault=QuotaViolation

=== Apigee Analytics rollup (by Developer App &amp; API Product) ===
  student-club-app (labflow-free-product): total=5, 200=3, 403=1, 429=1
  campus-erp-app (labflow-pro-product): total=2, 200=1, 403=0, 429=1</div>

<p>Nhìn lượt #2, #4 và #7: ứng dụng gói Free có khoá hoàn toàn hợp lệ nhưng vẫn bị chặn <code>403 InvalidApiKeyForGivenResource</code> vì gói API Product của nó không bao gồm đường <code>/v1/bookings/export</code>; ứng dụng gói Pro còn tận 9 lượt hạn mức nhưng vẫn bị <code>429 SpikeArrestViolation</code> khi bắn hai request chỉ cách nhau 5 ms; và trên mọi lượt thành công, policy <code>AssignMessage</code> đã gỡ sạch khoá thô (<code>backendSawRawKey=false</code>) trước khi chuyển sang <code>TargetEndpoint</code>.</p>

<h3>5. Chi phí theo request, điểm hoà vốn và cách làm tương đương bằng Kong 3.9 OSS</h3>
<p>Trong buổi thiết kế kiến trúc ở công ty hay buổi phỏng vấn System Design, cuộc tranh luận giữa managed cloud gateway và tự chạy Kong luôn đi tới bảng tính tiền. Bạn phải nắm rõ <strong>hình dạng chi phí (pricing shape)</strong> của cả ba thế giới:</p>
<ul>
  <li><strong>AWS API Gateway (tính tiền theo request — pay-per-request):</strong> Khi lượng gọi nhỏ hoặc đêm khuya vắng khách, chi phí gần như bằng 0 — cực kỳ lợi cho đồ án sinh viên, sản phẩm thử nghiệm (MVP) và ứng dụng có tải thất thường. Nhưng khi lưu lượng vọt lên hàng chục đến hàng trăm triệu lượt mỗi tháng, hoá đơn tăng tuyến tính theo số triệu request (chưa kể phí <strong>truyền dữ liệu ra Internet — data transfer out</strong>, phí giờ cache nếu bật ở REST API và phí WAF). Vì thế nhiều đội chạy tải lớn ổn định trên AWS thường tách tuyến lưu lượng cao sang <strong>Application Load Balancer (ALB)</strong> (<a href="/courses/cloud-aws/learn?lessonSlug=aws-5-1-alb">Cloud AWS 5.1</a>) hoặc cụm Kong tự quản lý khi vượt qua điểm hoà vốn!</li>
  <li><strong>Google Apigee (mô hình nền tảng doanh nghiệp):</strong> Thiết kế cho tổ chức vận hành chương trình API thương mại (gói pay-as-you-go quy mô lớn hoặc hợp đồng cam kết theo năm). Mức chi phí nền cao hơn nhiều so với một VPS nhỏ hay AWS HTTP API — nên sinh viên làm đồ án nhóm hay startup 3 người sẽ không chọn Apigee, nhưng một ngân hàng hay hãng viễn thông bán API cho hàng trăm đối tác lại thu hồi chi phí dễ dàng nhờ có sẵn Developer Portal, Analytics, tuân thủ pháp lý và Monetization.</li>
  <li><strong>Tự chạy Kong OSS trên VPS / container (chi phí hạ tầng cố định + công trực vận hành):</strong> Tiền thuê máy chủ hàng tháng gần như đứng yên khi lưu lượng tăng thêm vài triệu lượt, <strong>nhưng khoản chi ẩn là giờ công kỹ sư (ops time)</strong>: dựng nhiều node dự phòng, nuôi Redis đếm lượt chung, vá lỗi bảo mật và trực cảnh báo. Với đội 2 người làm startup, tiết kiệm $30/tháng tiền cloud mà đốt 20 giờ lập trình viên ngồi chăm máy chủ là một phép tính lỗ nặng!</li>
</ul>

<h4>Demo 3 (chạy thật trên máy bạn) — Bảng tính điểm hoà vốn ước lượng + thực nghiệm Denial of Wallet</h4>
<p>Tệp <code>chay/api-gateway-7-2-cloud/03-mo-phong-chi-phi-request.mjs</code> gồm hai phần: <strong>Phần 3A</strong> chạy một <strong>phép tính ước lượng (back-of-the-envelope) với bộ đơn giá GIẢ ĐỊNH MINH HOẠ ghi rõ đầu ra</strong> (<code>$1.00/1 triệu</code> cho HTTP API, <code>$3.50/1 triệu</code> cho REST API, <code>$25/tháng</code> cố định cho một VPS tự chạy Kong — <em>đây chỉ là giả định minh hoạ để học công thức tìm điểm hoà vốn; khi dự toán thật bạn luôn thay bằng đơn giá chính thức theo vùng AWS mình chọn!</em>). <strong>Phần 3B</strong> chạy thật một máy chủ trên <code>127.0.0.1:21414</code>, bắn 30 lượt liên tiếp từ một client bị lỗi lặp để so sánh cổng không bảo vệ (không throttle, không cache Authorizer) với cổng có bảo vệ (stage throttle burst = 5 + cache token ở Authorizer):</p>

<pre><code class="language-javascript"><span class="tok-comment">// Trích từ chay/api-gateway-7-2-cloud/03-mo-phong-chi-phi-request.mjs</span>
<span class="tok-comment">// Nhánh có bảo vệ: Stage Throttling chặn đợt nổ TRƯỚC, rồi Authorizer Cache tránh gọi lại Lambda Authorizer</span>
if (protectedAllowedCount &gt;= STAGE_THROTTLE_BURST) {
  stats.protected.blocked429++;
  res.writeHead(429, { &#39;content-type&#39;: &#39;application/json&#39;, &#39;retry-after&#39;: &#39;60&#39; });
  res.end(&#39;{"message":"Too Many Requests"}&#39;);
  return;
}
if (!authCache.has(token)) {
  stats.protected.authorizerCalls++;
  authCache.set(token, { allow: true });
}</code></pre>

<p>Chạy lệnh <code>node chay/api-gateway-7-2-cloud/03-mo-phong-chi-phi-request.mjs</code> — output chạy thật (một lần chạy trên máy soạn macOS arm64, Node v26.8.1):</p>

<div class="out">Demo 3A: Back-of-the-envelope monthly gateway cost (ILLUSTRATIVE ASSUMPTIONS)
Assumptions: HTTP API=$1.00/1M req | REST API=$3.50/1M req | Self-hosted Kong VPS=$25.00/mo fixed

  Student capstone / MVP           |   0.1M req | HTTP API=$  0.10 | REST API=$  0.35 | VPS Kong=$ 25.00
  Growing SaaS (LabFlow)           |     5M req | HTTP API=$  5.00 | REST API=$ 17.50 | VPS Kong=$ 25.00
  High-traffic public API          |    50M req | HTTP API=$ 50.00 | REST API=$175.00 | VPS Kong=$ 25.00
  Bot scan / retry loop (+200M)    |   200M req | HTTP API=$200.00 | REST API=$700.00 | VPS Kong=$ 25.00

  Break-even vs $25.00 VPS (infra only, excluding ops time): HTTP API ~25.0M req/mo | REST API ~7.1M req/mo

Demo 3B: Runaway client loop (30 rapid requests) — Unprotected vs Throttled + Authorizer Cache
  [Unprotected] gatewayReqs=30 | authorizerLambdas=30 | backendLambdas=30 | blocked429=0
  [Protected  ] gatewayReqs=30 | authorizerLambdas=1 | backendLambdas=5 | blocked429=25</div>

<p>Nhìn hai bảng kết quả đặt cạnh nhau: ở mức <code>100 nghìn</code> lượt/tháng (đồ án sinh viên hay MVP mới mở), trả vài xu trên HTTP API ăn đứt việc thuê VPS $25 — <em>cho tới khi</em> hệ thống tăng lên hàng chục triệu lượt hoặc dính một vòng lặp lỗi/bot quét <code>200 triệu</code> lượt làm hoá đơn REST API vọt lên <code>$700</code> (chưa tính tiền chạy Lambda và băng thông ra!). Còn ở Demo 3B, chỉ nhờ kết hợp stage throttling với Authorizer cache, tổng lượt kích hoạt Lambda phía sau đã giảm từ <strong>60 lượt (30 authorizer + 30 backend)</strong> xuống chỉ còn <strong>6 lượt (1 authorizer + 5 backend)</strong>!</p>

<h4>Tái hiện đúng gói Free/Pro + Response Cache đó bằng Kong 3.9 OSS tự quản lý</h4>
<p>Khi đội bạn vượt qua điểm hoà vốn hoặc muốn thoát phụ thuộc một nhà cung cấp cloud, đây là tệp khai báo <code>kong.yml</code> (ảnh mã nguồn mở <code>kong:3.9</code>, chế độ DB-less) tái hiện khoá đối tác, hạn mức theo gói và cache trong RAM. <em>(Đoạn này chưa chạy trên máy soạn vì không có Docker/Kong — bạn hãy tự chạy trên container <code>kong:3.9</code> ở máy mình. Lưu ý: bản mã nguồn mở <code>kong:3.9</code> có sẵn <code>key-auth</code>, <code>rate-limiting</code> và <code>proxy-cache</code> với <code>strategy: memory</code> — còn Developer Portal tự phục vụ, Monetization như Apigee hay gọi trực tiếp hàm AWS Lambda không qua HTTP adapter thì KHÔNG có sẵn trong Kong 3.9 OSS.)</em></p>

<pre><code class="language-yaml"><span class="tok-comment"># kong.yml — bản Kong 3.9 OSS (DB-less) tương đương Usage Plan + Response Cache của AWS REST API</span>
<span class="tok-comment"># (chưa chạy trên máy soạn — tự chạy bằng Docker kong:3.9 trên máy bạn)</span>
_format_version: "3.0"
_transform: true

services:
  - name: labflow-rooms-service
    url: http://host.docker.internal:8080/v1/rooms
    routes:
      - name: rooms-partner-route
        paths: ["/api/rooms"]
        methods: ["GET"]
        strip_path: true
    plugins:
      - name: key-auth
        config:
          key_names: ["x-api-key"]
          hide_credentials: true
      - name: proxy-cache
        config:
          strategy: memory
          content_type: ["application/json"]
          cache_ttl: 60

consumers:
  - username: labflow-free-partner
    keyauth_credentials:
      - key: key-free-01
    plugins:
      - name: rate-limiting
        config:
          minute: 3
          policy: local          <span class="tok-comment"># đổi thành policy: redis khi chạy nhiều node Kong</span>
          fault_tolerant: true
          hide_client_headers: false
  - username: labflow-pro-partner
    keyauth_credentials:
      - key: key-pro-01
    plugins:
      - name: rate-limiting
        config:
          minute: 20
          policy: local
          fault_tolerant: true
          hide_client_headers: false</code></pre>

<p>Thử đẩy cấu hình và gọi vào container <code>kong:3.9</code> trên máy bạn (luôn đặt khoá mẫu vào biến shell trước thay vì viết thẳng khoá trong lệnh <code>curl</code>):</p>

<pre><code class="language-bash"><span class="tok-comment"># Nạp cấu hình khai báo vào Admin API cục bộ của Kong DB-less (127.0.0.1:8001)</span>
curl -sS -X POST http://127.0.0.1:8001/config -F config=@kong.yml

<span class="tok-comment"># Gọi 4 lần vào /api/rooms bằng khoá gói Free (hạn mức = 3 lượt/phút)</span>
KEY_FREE=key-free-01
curl -i -H "x-api-key: $KEY_FREE" http://127.0.0.1:8000/api/rooms</code></pre>

<p><em>Điều bạn SẼ thấy khi chạy thật trên container <code>kong:3.9</code>: lượt #1 trả <code>HTTP 200</code> kèm <code>X-Cache-Status: Miss</code> và <code>RateLimit-Remaining: 2</code>; lượt #2 và #3 trả <code>HTTP 200</code> kèm <code>X-Cache-Status: Hit</code> (backend phía sau không hề bị chạm!) và <code>RateLimit-Remaining: 1</code> rồi <code>0</code>; lượt #4 trả <code>HTTP 429 Too Many Requests</code> (RFC 6585) kèm <code>Retry-After</code> — tất cả trên một mức phí container cố định, không tính thêm tiền theo từng lượt gọi.</em></p>

<h3>6. Góc kẻ xấu &amp; sự cố thật: tấn công "đốt ví" (Denial of Wallet) và bẫy phụ thuộc một đám mây</h3>
<p>Khi máy chủ tự thuê bị bot quét hoặc bị app khách dính vòng lặp gọi điên cuồng, hậu quả tệ nhất thường là hết CPU và trả <code>503</code> tạm thời — hoá đơn VPS cuối tháng vẫn đứng yên. Nhưng trên <strong>cloud gateway tính tiền theo request + Lambda</strong>, đúng kịch bản ngập tải đó biến thành đòn <strong>tấn công đốt ví (Denial of Wallet — DoW)</strong>, gắn thẳng với hạng mục <strong>OWASP API4:2023 — Unrestricted Resource Consumption (Tiêu thụ tài nguyên không giới hạn)</strong>:</p>

<div class="callout danger"><p><strong>Một vụ Denial of Wallet diễn ra từng bước thế nào:</strong> (1) Kẻ tấn công — hoặc chính một lỗi code vô tình ở frontend/mobile của đội bạn lặp retry trong vòng <code>while</code> không có lùi dần (backoff) — xả hàng triệu request vào đường dẫn công khai của API Gateway; (2) nếu bạn tắt <strong>cache ở Lambda Authorizer</strong> và không đặt chặt <strong>stage/route throttling</strong>, mỗi request đều đánh thức cả Lambda Authorizer lẫn Lambda backend (hoặc đốt trực tiếp lượt tính tiền ở API Gateway); (3) vì cơ chế tự co giãn của cloud vui vẻ gật đầu phục vụ mọi đợt tăng tải, hệ thống thậm chí KHÔNG hề sập để báo động cho bạn — cho tới khi hoá đơn cuối tháng hiện ra con số giật mình! (Bạn sẽ học sâu hơn các lớp phòng thủ lưu lượng ở biên trong khoá <a href="/courses/ddos-protection">DDoS Protection</a>.)</p></div>

<p>Hai bài học vận hành có thật cho thấy cách giữ an toàn trên nền tảng cloud:</p>
<ul>
  <li><strong>Kỷ luật chốt chi phí thật từ <code>cuongthai.com</code>:</strong> Trên <code>cuongthai.com</code>, mọi lời gọi LLM đều trả tiền theo mức sử dụng — y hệt serverless API Gateway. Trước đó, chỉ một biến môi trường bị quên đặt là hệ thống mỗi sáng tự sinh bài nền và tự tính tiền. Hiện tại, <code>cuongthai.com</code> bắt buộc có <strong>trần chi tiêu ngày hai mức</strong> (mức mềm cắt toàn bộ việc chạy nền, mức cứng cắt tất cả), đặt mọi tác vụ tự chạy nền ở trạng thái <strong>mặc định TẮT</strong>, và rút ra quy tắc xương máu: <em>đơn giá lẻ một lượt không bao giờ suy ra được tổng hoá đơn khi có vòng lặp</em>. Hãy mang đúng kỷ luật FinOps đó lên AWS/GCP: cài <strong>cảnh báo ngân sách (Billing Budget Alarm)</strong>, đặt chặt <strong>stage throttling</strong>, bật <strong>Authorizer cache</strong> và gắn <strong>luật giới hạn tốc độ WAF</strong> ngay từ ngày đầu, đừng để "lúc nào rảnh rồi cài".</li>
  <li><strong>Sự cố thật — Meta / Facebook (04/10/2021):</strong> Theo bài phân tích kỹ thuật chính thức của chính Meta, một lệnh trong đợt bảo trì định kỳ đã cắt kết nối mạng xương sống, trong khi công cụ kiểm tra tự động bị lỗi nên không chặn lệnh đó — dẫn tới máy chủ DNS tự rút quảng bá BGP và cả hệ thống mất kết nối diện rộng. Bài học cho tầng gateway rất rõ: <strong>đừng bao giờ tin vào thao tác bấm tay trên giao diện web console của cloud gateway</strong>. Mọi route, ngưỡng throttle và authorizer của AWS API Gateway hay Apigee phải nằm trong Git dưới dạng IaC (Terraform, SAM, OpenAPI), có người review và bước kiểm tự động trong CI; đồng thời tránh nhồi logic nghiệp vụ cốt lõi vào mẫu VTL/XML đặc thù để không bị trói chặt vào một nhà cung cấp.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy 2 — tưởng rằng "Lambda Authorizer trả 401/403 thì không mất tiền", HOẶC nhét logic nghiệp vụ phức tạp vào mẫu VTL / policy XML của Apigee.</strong> Thứ nhất, một Lambda Authorizer không bật cache vẫn chạy và tính lượt gọi Lambda trên mỗi request lặp lại (như Demo 3B vừa chứng minh!), đồng thời lưu lượng lọt vào stage vẫn ăn hạn mức throttle và có thể phát sinh phí cổng tuỳ tầng bị chặn — hãy đặt throttling, WAF và Authorizer cache ở cửa. Thứ hai, viết hàng trăm dòng mẫu VTL của AWS hay script/XML phức tạp trong Apigee khiến việc chạy test cục bộ rất khổ và đẩy đội bạn vào cảnh khoá chặt nhà cung cấp (vendor lock-in) nếu sau này cần chuyển sang Kong hay cloud khác.</p></div>

<h3>Ở công ty làm thế nào</h3>
<ul>
  <li><strong>Cấu hình nằm trọn trong Git bằng IaC, cấm sửa tay trên production:</strong> Đội kỹ thuật khai báo toàn bộ AWS API Gateway bằng Terraform, AWS SAM, CDK hoặc tệp OpenAPI (và quản lý Apigee proxy/product qua <code>apigeecli</code>/Terraform trong Git), bắt buộc mở PR review và chạy kiểm thử trên <code>staging</code> trước khi đẩy lên <code>prod</code>.</li>
  <li><strong>Cài rào FinOps trước khi mở tên miền công khai:</strong> Cảnh báo ngân sách (50%/80%/100%), trần throttling theo từng stage/route, cache TTL cho Lambda Authorizer và luật giới hạn tốc độ trên WAF đều được bật <em>trước</em> ngày ra mắt.</li>
  <li><strong>Giữ tầng gateway "mỏng":</strong> Chỉ dùng AWS API Gateway hoặc Apigee cho các việc ở cửa (chia đường, xác thực, hạn mức, CORS, log, cache) — toàn bộ logic nghiệp vụ để trong service Node.js/Java dễ kiểm thử tự động để luôn giữ quyền rút chân nếu cần đổi nền tảng.</li>
  <li><strong>Tách việc nặng sang bất đồng bộ và tải tệp trực tiếp:</strong> Tác vụ nào chạy quá vài giây đều trả <code>202 Accepted</code> rồi đẩy vào hàng đợi (SQS/Pub/Sub); mọi tệp ảnh/video lớn đều đi qua URL ký sẵn lên S3/R2 thay vì chui qua gateway.</li>
  <li><strong>Rà soát hoá đơn và độ trễ hằng quý:</strong> Theo dõi lượng request, độ trễ <code>p95</code> và tỉ lệ <code>5xx</code>/<code>429</code> theo từng route. Khi một tuyến tải cao vượt xa điểm hoà vốn của mô hình trả theo request, đội thường tách riêng tuyến đó sang ALB + ECS/Kubernetes hoặc cụm Kong tự quản lý, còn các tuyến ít tải vẫn giữ trên HTTP API cho gọn.</li>
  <li><strong>Khoá kín cửa sau của backend:</strong> Giống như khi chạy Kong (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-8-2-tan-cong">Bài 8.2</a>), không bao giờ để service ECS/EC2 phía sau mở thẳng ra Internet để kẻ xấu đi vòng qua API Gateway hay Apigee — luôn khoá bằng Private VPC Link, security group hoặc mTLS.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>[Intern / Fresher] AWS API Gateway có cả REST API lẫn HTTP API — bạn chọn cái nào cho một backend mới?</strong><br>
    <em>Câu trả lời mẫu:</em> Em chọn <strong>HTTP API</strong> trước khi hệ thống chỉ cần chuyển tiếp gọn nhẹ, độ trễ và chi phí thấp tới Lambda hoặc backend HTTP/ALB kèm xác thực JWT (OIDC) hay Lambda Authorizer. Em chọn <strong>REST API</strong> khi đề bài yêu cầu rõ các tính năng quản trị có sẵn như <strong>Usage Plan &amp; API Key</strong> (chia gói Free/Pro cho đối tác), <strong>Response Caching</strong>, <strong>Request Validation</strong> chặn JSON sai trước khi gọi Lambda, <strong>gắn trực tiếp AWS WAF</strong>, <strong>Private API trong VPC</strong> hoặc biến đổi payload bằng VTL.<br>
    <em>Câu hỏi đào sâu "vì sao":</em> "Nếu ban đầu em chọn HTTP API rồi 6 tháng sau công ty muốn bán gói API key Free/Pro thì xử lý thế nào?" — Giải thích rằng HTTP API không có sẵn Usage Plan và không bật chuyển đổi tại chỗ sang REST API được, nên phải chuyển nhánh đối tác sang REST API/Kong hoặc tự quản lý khoá + đếm hạn mức trong Authorizer + DynamoDB/Redis.<br>
    <em>Lỗi trả lời hay gặp:</em> Nói "HTTP API là bản mới thay thế hoàn toàn REST API nên không ai dùng REST API nữa" — sai, REST API vẫn giữ nhiều tính năng quản trị và bảo mật biên quan trọng.</li>
  <li><strong>[1–2 năm] Một hàm Lambda Node.js xuất báo cáo PDF mất 45 giây. Timeout của Lambda đã đặt 5 phút, nhưng gọi qua AWS API Gateway cứ ~30 giây là báo 504. Vì sao, và bạn sửa kiến trúc thế nào?</strong><br>
    <em>Câu trả lời mẫu:</em> Vì bản thân AWS API Gateway áp trần timeout tích hợp đồng bộ mặc định ngắn hơn nhiều (~29–30 giây) so với trần 15 phút của Lambda. Khi cổng ngắt trả <code>504</code>, hàm Lambda phía sau thậm chí vẫn chạy tiếp gây tốn tiền mà người dùng vẫn thấy lỗi. Cách sửa chuẩn là chuyển sang <strong>mô hình xử lý bất đồng bộ (async)</strong>: <code>POST /reports</code> chỉ đẩy việc vào hàng đợi (như SQS) và trả ngay <code>202 Accepted</code> kèm <code>jobId</code>; worker Lambda chạy nền tạo PDF lưu lên S3, còn client hỏi lại <code>GET /reports/{jobId}</code> (hoặc nhận thông báo webhook/WebSocket) để lấy pre-signed URL tải về.<br>
    <em>Câu hỏi đào sâu "vì sao":</em> "Còn nếu người dùng muốn tải lên video phòng lab nặng 25 MB thì sao?" — API Gateway giới hạn payload tối đa 10 MB (và gọi đồng bộ Lambda là 6 MB); phải cấp pre-signed URL để client tải thẳng lên S3/R2.<br>
    <em>Lỗi trả lời hay gặp:</em> Chỉ tìm cách tăng timeout khắp nơi thay vì tách tác vụ chạy lâu khỏi kết nối HTTP đồng bộ.</li>
  <li><strong>[1–2 năm] Google Apigee khác AWS API Gateway và Kong OSS ở điểm lớn nhất nào? Trong Apigee, <code>SpikeArrest</code> khác <code>Quota</code> ra sao?</strong><br>
    <em>Câu trả lời mẫu:</em> AWS API Gateway mạnh về ghép gọn với hệ sinh thái serverless AWS, Kong OSS mạnh về tự vận hành nhẹ với hệ plugin mở, còn <strong>Google Apigee</strong> là nền tảng quản trị trọn vòng đời API cấp doanh nghiệp: đi kèm sẵn <strong>API Product</strong>, <strong>Developer Portal</strong> tự phục vụ cho đối tác, <strong>Monetization</strong> và <strong>API Analytics</strong> theo đối tác. Trong Apigee, <code>SpikeArrest</code> làm mượt các đợt đột biến trong lát thời gian ngắn để bảo vệ backend khỏi bị dội, còn <code>Quota</code> đếm tổng hạn mức kinh doanh theo gói trong chu kỳ giờ/ngày/tháng — cấu hình chuẩn luôn chạy <code>SpikeArrest</code> trước <code>Quota</code>.<br>
    <em>Câu hỏi đào sâu "vì sao":</em> "Một ngân hàng muốn dùng Developer Portal và Analytics của Apigee nhưng luật cấm dữ liệu giao dịch đi ra ngoài trung tâm dữ liệu nội bộ thì triển khai kiểu gì?" — Dùng <strong>Apigee hybrid</strong>: Google chạy tầng quản trị trên cloud, còn tầng proxy xử lý dữ liệu chạy ngay trên cụm Kubernetes nội bộ của ngân hàng.<br>
    <em>Lỗi trả lời hay gặp:</em> Đánh đồng <code>SpikeArrest</code> với <code>Quota</code>, hoặc đề xuất Apigee cho một đồ án hay startup nhỏ chỉ có vài endpoint nội bộ.</li>
  <li><strong>[Senior 3+ năm] Một hệ thống serverless chạy AWS API Gateway + Lambda bỗng tăng hoá đơn gấp 10 lần sau cuối tuần. Bạn điều tra và phòng chống Denial of Wallet thế nào? Khi nào nên rời API Gateway?</strong><br>
    <em>Câu trả lời mẫu:</em> Trước tiên đọc CloudWatch metrics/access log để phân biệt bot quét với lỗi vòng lặp retry từ chính app của mình, và đối chiếu số lần gọi Lambda Authorizer với tổng số request (nếu tỉ lệ gần 1:1 là dấu hiệu quên bật Authorizer cache). Dựng phòng thủ nhiều lớp: <strong>luật rate-based của AWS WAF</strong> ở biên, đặt chặt <strong>stage/route throttling</strong>, bật <strong>Authorizer cache</strong>, bật <strong>Request Validation / Response Cache</strong> cho tuyến nóng và cài <strong>Billing Budget Alarm</strong>. Tôi cân nhắc chuyển các tuyến tải cao ổn định sang <strong>ALB + ECS/EKS</strong> hoặc <strong>Kong tự chạy</strong> khi lưu lượng tháng vượt qua điểm hoà vốn tổng chi phí sở hữu (TCO) — tính đủ <em>cả</em> phí request + băng thông ra <em>lẫn</em> chi phí nhân sự vận hành cụm cổng tự nuôi.<br>
    <em>Câu hỏi đào sâu "vì sao":</em> "Vì sao không thể chỉ lấy giá thuê một VPS chia cho đơn giá 1 triệu request để kết luận điểm hoà vốn?" — Vì tự vận hành còn tốn chi phí ẩn: chạy tối thiểu 2+ node dự phòng, cụm Redis, giám sát, vá lỗi bảo mật và giờ công trực sự cố của kỹ sư.<br>
    <em>Lỗi trả lời hay gặp:</em> Chỉ nhìn mỗi đơn giá trên triệu request của API Gateway mà bỏ sót tiền gọi Lambda Authorizer, phí truyền dữ liệu ra Internet và lương giờ vận hành.</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
  <ol>
    <li><strong>Chạy đủ ba demo cục bộ và kiểm chứng mọi mã trạng thái:</strong> Trên máy bạn (Node 22+), chạy lần lượt <code>node chay/api-gateway-7-2-cloud/01-rest-vs-http-api-va-lambda.mjs</code>, <code>node chay/api-gateway-7-2-cloud/02-apigee-proxy-pipeline.mjs</code> và <code>node chay/api-gateway-7-2-cloud/03-mo-phong-chi-phi-request.mjs</code>. Đối chiếu đủ các mã <code>200</code>, <code>400</code>, <code>403</code>, <code>429</code>, <code>504</code> với output trong bài.</li>
    <li><strong>Mở rộng Demo 1 (<code>01-rest-vs-http-api-va-lambda.mjs</code>):</strong> Thêm hạn sống <code>200 ms</code> (TTL) cho <code>restResponseCache</code>, chờ <code>250 ms</code> trước khi gửi lượt <code>GET /rooms</code> thứ ba và kiểm tra thấy header <code>x-cache</code> quay lại <code>Miss from REST API cache</code> cùng <code>totalInvokes</code> tăng thêm 1.</li>
    <li><strong>Mở rộng Demo 2 (<code>02-apigee-proxy-pipeline.mjs</code>):</strong> Thêm một API Product thứ ba tên <code>labflow-enterprise-product</code> với <code>quotaLimit: 50</code> và đường dẫn <code>/v1/analytics/summary</code>, gắn khoá <code>apigee-key-ent</code>, rồi xác nhận bảng Analytics ghi nhận <code>200</code> cho ứng dụng mới còn <code>student-club-app</code> nhận <code>403 InvalidApiKeyForGivenResource</code>.</li>
    <li><strong>Tự tính điểm hoà vốn thật trên Demo 3 (<code>03-mo-phong-chi-phi-request.mjs</code>):</strong> Mở trang bảng giá chính thức của AWS API Gateway cho vùng gần bạn nhất (ví dụ Singapore <code>ap-southeast-1</code>), thay đơn giá thật và chi phí dự kiến cho cụm VPS + giờ vận hành vào <code>ASSUMED_RATES</code> rồi chạy lại script để tìm điểm hoà vốn cho dự án của bạn.</li>
    <li><strong>Ghi chú kiến trúc cho LabFlow (viết 5–6 dòng vào README dự án — gợi ý hướng nghĩ, bạn tự chốt):</strong> Với dự án <strong>LabFlow</strong>, tuyến nào (nếu có) hợp chạy trên AWS HTTP API + Lambda, tuyến nào cần REST API hoặc Kong, và bạn xử lý ra sao với tính năng trợ lý AI chạy chậm cùng chức năng tải lên ảnh thiết bị dung lượng lớn?</li>
  </ol>
  <p><strong>Đạt khi:</strong> Cả ba tệp Node.js chạy xong với mã thoát <code>0</code>, bản sửa Demo 1 in đúng dòng hết hạn cache sau 250 ms, bản sửa Demo 2 in dòng <code>labflow-enterprise-product</code> trong bảng Analytics, và bạn có đoạn ghi chú 5–6 dòng giải thích lựa chọn gateway cho LabFlow nêu rõ timeout, giới hạn payload và bài toán chi phí.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Managed Gateway (Gateway có sẵn trên cloud)</span><span class="v">Cổng API do nhà cung cấp cloud (AWS, Google Cloud) vận hành sẵn máy chủ, co giãn và vá lỗi; bạn chỉ cấu hình route, xác thực và hạn mức.</span></div>
  <div class="kv"><span class="k">HTTP API vs. REST API (Hai động cơ AWS API Gateway)</span><span class="v">HTTP API (v2) gọn nhẹ, rẻ hơn cho JWT + Lambda/HTTP; REST API (v1) có thêm Usage Plan, Response Cache, Request Validation, WAF trực tiếp và Private API.</span></div>
  <div class="kv"><span class="k">Lambda Proxy Integration (Tích hợp ủy nhiệm Lambda)</span><span class="v">Cơ chế API Gateway đóng gói request HTTP thành JSON event (v1.0 hoặc v2.0), gọi hàm Lambda rồi dịch JSON trả về thành HTTP response.</span></div>
  <div class="kv"><span class="k">Cold Start (Khởi động nguội)</span><span class="v">Độ trễ cộng thêm ở lượt gọi đầu sau khi hàm serverless ngủ, trong lúc cloud dựng môi trường chạy và nạp runtime mới.</span></div>
  <div class="kv"><span class="k">API Product (Gói sản phẩm API trên Apigee)</span><span class="v">Gói thương mại gom các API proxy, đường dẫn được phép và hạn mức lượt gọi để đối tác đăng ký qua Developer Portal.</span></div>
  <div class="kv"><span class="k">SpikeArrest vs. Quota (Chặn đột biến vs. Hạn mức gói)</span><span class="v">Hai policy của Apigee: SpikeArrest làm mượt đợt gọi dồn dập bảo vệ backend; Quota đếm tổng hạn mức kinh doanh theo giờ, ngày hoặc tháng.</span></div>
  <div class="kv"><span class="k">Denial of Wallet (Tấn công đốt ví)</span><span class="v">Đòn tấn công hoặc lỗi vòng lặp retry lợi dụng cơ chế tính tiền theo request của cloud để làm hoá đơn phình lớn dù hệ thống không sập.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Gateway có sẵn trên cloud (<strong>AWS API Gateway</strong> và <strong>Google Apigee</strong>) gỡ gánh nặng vá máy chủ, dựng HA và tự co giãn — đổi lại bạn trả phí theo request hoặc gói nền tảng và cần kiểm soát rủi ro khoá chặt nhà cung cấp.</li>
  <li>Trong AWS API Gateway, chọn <strong>HTTP API</strong> cho nhu cầu JWT + Lambda/HTTP gọn nhẹ giá thấp, và chọn <strong>REST API</strong> khi cần Usage Plan/API key, Response Cache, Request Validation, gắn thẳng AWS WAF hoặc Private API trong VPC.</li>
  <li>Đặt <strong>AWS Lambda</strong> phía sau API Gateway buộc phải tôn trọng ba giới hạn cứng: trần timeout đồng bộ ngắn (~29–30 giây), trần kích thước payload (10 MB ở cổng / 6 MB gọi đồng bộ Lambda) và khởi động nguội — tách tác vụ lâu sang hàng đợi bất đồng bộ và tải tệp lớn qua URL ký sẵn.</li>
  <li><strong>Google Apigee</strong> giải bài toán quản trị trọn vòng đời API cấp doanh nghiệp (API Product, Developer Portal, Monetization, Analytics, chuỗi policy <code>SpikeArrest</code> + <code>Quota</code>), với <strong>Apigee hybrid</strong> cho phép giữ lưu lượng chạy thật ngay trong cụm Kubernetes nội bộ.</li>
  <li>Mô hình trả theo request thắng đậm ở giai đoạn tải nhỏ/MVP, nhưng bạn luôn phải tính điểm hoà vốn tổng chi phí (gồm cả giờ công trực vận hành) và phòng chống <strong>Denial of Wallet</strong> bằng throttling, Authorizer cache, WAF và cảnh báo ngân sách.</li>
  <li><strong>Kong 3.9 OSS</strong> tự chạy tái hiện được API key, hạn mức theo gói và cache RAM trên mức phí hạ tầng cố định — tiếp theo, <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-7-3-spring-node">Bài 7.3</a> sẽ xét các gateway nằm ngay trong stack Spring Boot và Node.js.</li>
</ul>

<a class="link-card" href="https://docs.aws.amazon.com/apigateway/latest/developerguide/welcome.html" target="_blank" rel="noopener">
  <span class="lc-ico">☁️</span>
  <span class="lc-body"><span class="lc-title">AWS API Gateway Developer Guide</span><span class="lc-sub">Tài liệu chính thức so sánh HTTP API, REST API, định dạng Lambda Proxy Integration (v1.0/v2.0), Usage Plan và các hạn mức kỹ thuật.</span></span>
</a>
<a class="link-card" href="https://docs.aws.amazon.com/apigateway/latest/developerguide/api-gateway-request-throttling.html" target="_blank" rel="noopener">
  <span class="lc-ico">🚦</span>
  <span class="lc-body"><span class="lc-title">AWS API Gateway — Request Throttling</span><span class="lc-sub">Giải thích cơ chế token-bucket throttling theo tài khoản, stage và Usage Plan để bảo vệ backend lẫn hoá đơn cloud.</span></span>
</a>
<a class="link-card" href="https://docs.cloud.google.com/apigee/docs" target="_blank" rel="noopener">
  <span class="lc-ico">🏢</span>
  <span class="lc-body"><span class="lc-title">Google Cloud Apigee Documentation</span><span class="lc-sub">Tài liệu chính thức về Apigee X và Apigee hybrid: API Proxy, các Policy (VerifyAPIKey, SpikeArrest, Quota), API Product và Developer Portal.</span></span>
</a>
<a class="link-card" href="https://developer.konghq.com/gateway/db-less-mode/" target="_blank" rel="noopener">
  <span class="lc-ico">🦍</span>
  <span class="lc-body"><span class="lc-title">Kong Gateway — DB-less and Declarative Configuration</span><span class="lc-sub">Cách chạy Kong bằng tệp khai báo kong.yml không cần PostgreSQL khi chọn tự vận hành phí cố định thay vì cloud tính theo request.</span></span>
</a>
<a class="link-card" href="https://api-security.owasp.org/editions/2023/en/0x11-t10" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">OWASP API Security Top 10 (2023)</span><span class="lc-sub">Đọc mục API4:2023 (Unrestricted Resource Consumption) — đúng rủi ro gốc của các vụ tấn công đốt ví (Denial of Wallet) trên API serverless.</span></span>
</a>
<a class="link-card" href="https://engineering.fb.com/2021/10/05/networking-traffic/outage-details/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Meta Engineering — Chi tiết sự cố ngày 04/10/2021</span><span class="lc-sub">Bài phân tích chính thức từ Meta cho thấy vì sao kỷ luật IaC và chốt kiểm tự động cấu hình vẫn tối quan trọng ngay cả trên hạ tầng quản lý quy mô lớn.</span></span>
</a>
</div>
`,
    },
    {
      title: "7.3 — Gateways in your own stack: Spring Cloud Gateway and Node.js|||7.3 — Gateway trong chính stack của bạn: Spring Cloud Gateway và Node.js",
      slug: "api-gateway-7-3-spring-node",
      type: "LESSON",
      isFreePreview: true,
      description: "So sánh dựng API Gateway trong chính stack ứng dụng (Spring Cloud Gateway WebFlux/WebMVC cho đội Java, lý do express-gateway đã ngừng duy trì, và ranh giới tự viết gateway bằng Node.js) với Kong 3.9 OSS qua ba thực nghiệm chạy thật.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 7 · Lesson 7.3 · Choosing a Gateway</span>
<h2>Gateways in your own stack: Spring Cloud Gateway, why express-gateway died, and how far DIY Node.js should go</h2>
<p class="lead">In <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-7-1-kong-vs-nginx">Lesson 7.1</a> you compared self-hosted Kong and plain Nginx, and in <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-7-2-cloud">Lesson 7.2</a> you examined managed cloud gateways (AWS API Gateway and Google Apigee). There is a third family that almost every backend team considers sooner or later: <strong>building or running the API Gateway inside the exact language stack your team already writes every day</strong> — Java with <strong>Spring Cloud Gateway</strong>, or JavaScript/TypeScript with <strong>Node.js</strong>. In this lesson, you will learn when an all-Java team genuinely wins with Spring Cloud Gateway (both WebFlux and WebMVC starters), why <code>express-gateway</code> is no longer a valid production choice, where a hand-rolled Node.js gateway quietly breaks under real traffic (proved with three live local Node.js experiments), and the exact boundary between writing a thin domain router/BFF in your own stack versus deploying Kong 3.9 OSS at the front door.</p>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/spring-boot/learn?lessonSlug=sb-4-4-dispatcher-servlet">Spring Boot 4.4 (DispatcherServlet, filters &amp; interceptors)</a>, <a href="/courses/spring-boot/learn?lessonSlug=sb-9-1-security-filter-chain">Spring Boot 9.1 (Spring Security filter chain)</a>, <a href="/courses/spring-boot/learn?lessonSlug=sb-9-4-jwt-filter">Spring Boot 9.4 (Validating JWT on every request)</a>, <a href="/courses/nodejs/learn?lessonSlug=nodejs-2-4-chan-event-loop">Node.js 2.4 (Blocking the event loop, measured)</a>, <a href="/courses/nodejs/learn?lessonSlug=nodejs-3-3-stream">Node.js 3.3 (Streams with a 348 MB file)</a>, <a href="/courses/nodejs/learn?lessonSlug=nodejs-5-3-middleware">Node.js 5.3 (Express middleware pipeline)</a>, and <a href="/courses/nodejs/learn?lessonSlug=nodejs-12-4-nguyen-tu-rate-limit-lock">Node.js 12.4 (Atomic rate limiting with Redis)</a>: you already know how Spring filters, Node&#39;s event loop, streams, and Redis atomic counters work at the application level. This lesson does NOT re-teach those fundamentals — instead, it applies them to <strong>choosing, operating, and knowing the limits of an in-stack API Gateway</strong>.</p></div>

<h3>1. Infrastructure gateway vs. in-stack gateway: why teams get tempted to keep everything in one language</h3>
<p>Return to our multi-company office building analogy:</p>
<ul>
  <li><strong>An infrastructure gateway (Kong, Nginx, AWS API Gateway)</strong> is like hiring a <strong>specialized building security &amp; reception firm</strong>. They speak their own procedures (Lua/OpenResty, YAML/decK, or AWS SAM), they handle turnstiles and visitor logs at extreme speed, and they never touch your internal office paperwork.</li>
  <li><strong>An in-stack gateway (Spring Cloud Gateway or a Node.js gateway)</strong> is like pulling <strong>two engineers from your own company</strong> to run the lobby desk. The immediate perk is obvious: everyone speaks the same language, uses the same Git repo conventions, runs the same debugger, and shares the same auth libraries and DTOs. The hidden cost is equally real: your own engineers now own lobby security patches, turnstile reliability, and crowd control during traffic surges.</li>
</ul>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Infrastructure Gateway (Kong / Nginx)</span><span class="lz-v"><strong>C / OpenResty / LuaJIT runtime:</strong> very low per-request overhead, small memory footprint, purpose-built reverse proxy &amp; plugin engine. Team must learn declarative YAML / decK and operate a non-application runtime.</span></div>
  <div class="lz-layer"><span class="lz-k">Spring Cloud Gateway (Java / JVM)</span><span class="lz-v"><strong>Official Spring ecosystem gateway:</strong> routes &amp; filters written in YAML or Java; native Spring Security, Redis rate limiter, Resilience4j, Micrometer, and Eureka/Kubernetes discovery. Higher base JVM RAM and slower cold startup than Nginx/Kong.</span></div>
  <div class="lz-layer"><span class="lz-k">DIY Node.js Gateway / Thin BFF</span><span class="lz-v"><strong>Full code flexibility in TypeScript/JavaScript:</strong> trivial to build a 40-line prototype or domain-specific router (like task-to-model AI routing or a BFF). Hard to harden to full API Gateway grade without reinventing timeouts, streaming caps, header hygiene, and multi-node Redis counters.</span></div>
</div>

<h3>2. When the entire team is Java: Spring Cloud Gateway (WebFlux vs. WebMVC)</h3>
<p>Picture an enterprise project at an outsourcing company (for instance, a banking or insurance backend at an outsourcing company) where <strong>every single backend developer writes Java and Spring Boot</strong>, there is no dedicated platform team to maintain Lua plugins on Kong, and all 12 microservices already share Spring Security OAuth2 Resource Server, Spring Boot Actuator, Micrometer metrics, and Eureka or Kubernetes Service Discovery. Introducing Kong forces the team to learn a second stack just to add one custom business header or token-exchange rule.</p>

<p>That is the exact niche <strong>Spring Cloud Gateway</strong> was built to own. According to the official Spring Cloud Gateway documentation (version 5.1.1), Spring provides <strong>two distinct server starters</strong> so teams can match their concurrency model:</p>
<ul>
  <li><strong><code>spring-cloud-starter-gateway-server-webflux</code> (Reactive / Project Reactor + Netty):</strong> the classic non-blocking, event-loop-driven gateway engine. A handful of Netty event-loop threads can hold thousands of concurrent proxied HTTP connections with very little thread overhead — ideal when every filter is purely non-blocking (reactive Redis, reactive JWT verification, WebClient).</li>
  <li><strong><code>spring-cloud-starter-gateway-server-webmvc</code> (Servlet / Spring MVC + Tomcat or Jetty):</strong> the servlet-based engine built on Spring Framework&#39;s functional routing (<code>RouterFunctions</code>). It pairs naturally with <strong>Java 21 Virtual Threads</strong> and teams whose existing security/observability libraries are servlet-based — avoiding the steep debugging curve of reactive Mono/Flux stack traces.</li>
</ul>

<table>
  <thead>
    <tr><th>Dimension</th><th>Server WebFlux Starter</th><th>Server WebMVC Starter</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Starter artifact</strong></td><td><code>spring-cloud-starter-gateway-server-webflux</code></td><td><code>spring-cloud-starter-gateway-server-webmvc</code></td></tr>
    <tr><td><strong>Underlying server</strong></td><td>Netty (non-blocking reactive event loop)</td><td>Servlet container (Tomcat/Jetty; pairs well with Java 21 virtual threads)</td></tr>
    <tr><td><strong>Custom filter style</strong></td><td>Reactive (<code>Mono&lt;Void&gt;</code>, <code>ServerWebExchange</code>)</td><td>Imperative servlet (<code>HandlerFilterFunction</code>, <code>ServerRequest</code>)</td></tr>
    <tr><td><strong>Biggest footgun</strong></td><td>Calling any blocking I/O (JDBC, <code>RestTemplate</code>) stalls the Netty event loop for ALL routes</td><td>Without virtual threads, slow upstreams can exhaust classic OS thread pools</td></tr>
    <tr><td><strong>Best fit</strong></td><td>High-concurrency Java teams already fluent in Project Reactor / WebFlux</td><td>Standard Spring MVC teams on Java 21 who want readable stack traces and imperative code</td></tr>
  </tbody>
</table>

<h4>Inside Spring Cloud Gateway: Route = ID + URI + Predicates + Filters</h4>
<p>Every route in Spring Cloud Gateway follows a clean four-part contract: an <strong>ID</strong> (unique name), a destination <strong>URI</strong> (e.g., <code>http://rooms-service:4001</code> or <code>lb://BOOKINGS-SERVICE</code> via load-balanced discovery), one or more <strong>Predicates</strong> (boolean matchers on path, HTTP method, host, header, or time), and an ordered chain of <strong>Filters</strong> split into <strong><code>GlobalFilter</code></strong> (runs on every matched request, like auth/logging) and <strong><code>GatewayFilter</code></strong> (attached per route, like <code>StripPrefix</code> or <code>RequestRateLimiter</code>). Filters wrap the upstream call like an onion: <strong>Pre</strong> logic runs before proxying; <strong>Post</strong> logic runs on the way back.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1 — Match</span><span class="lz-t">Route Predicate Handler</span><span class="lz-d">Tests predicates (<code>Path</code>, <code>Method</code>, <code>Header</code>, <code>Host</code>). If none matches, returns <code>404</code> before touching any upstream.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2 — Pre</span><span class="lz-t">Global &amp; Route Pre-Filters</span><span class="lz-d">Runs in order: verify JWT, strip spoofed <code>X-User-*</code> headers, check Redis <code>RequestRateLimiter</code>, apply <code>StripPrefix=1</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3 — Proxy</span><span class="lz-t">Upstream HTTP Call</span><span class="lz-d">Forwards cleaned request to target microservice (with Resilience4j timeout / circuit breaker if configured).</span></div>
  <div class="lz-step"><span class="lz-k">Step 4 — Post</span><span class="lz-t">Post-Filters &amp; Metrics</span><span class="lz-d">Adds response headers (e.g. latency, security headers), records Micrometer timers, and returns HTTP response to client.</span></div>
</div>

<h4>Illustrative Spring Cloud Gateway config &amp; GlobalFilter</h4>
<p><em>(Illustrative Spring Cloud Gateway YAML and Java code — NOT executed on the authoring machine because Maven/Spring Cloud Gateway is not running here; the exact same Predicate + GlobalFilter + GatewayFilter onion pipeline is executed live in Node.js Demo 1 right below.)</em></p>

<pre><code class="language-yaml"><span class="tok-comment"># application.yml — Spring Cloud Gateway (illustrative, not executed on authoring machine)</span>
spring:
  cloud:
    gateway:
      server:
        webflux:
          routes:
            - id: labflow-rooms
              uri: http://rooms-service:4001
              predicates:
                - Path=/api/rooms/**
                - Method=GET
              filters:
                - StripPrefix=1
                - AddResponseHeader=X-Gateway-Stack, spring-cloud-gateway
            - id: labflow-bookings
              uri: http://bookings-service:8081
              predicates:
                - Path=/api/bookings/**
                - Method=GET,POST
              filters:
                - StripPrefix=1
                - name: RequestRateLimiter
                  args:
                    redis-rate-limiter.replenishRate: 2
                    redis-rate-limiter.burstCapacity: 2
                    key-resolver: "#{@userOrIpKeyResolver}"</code></pre>

<p><strong>Mandatory companion bean for <code>RequestRateLimiter</code>:</strong> By default, Spring Cloud Gateway resolves the rate-limit key with <code>PrincipalNameKeyResolver</code> and sets <code>denyEmptyKey=true</code>. If your route does not have an authenticated Spring Security <code>Principal</code> (or a custom <code>KeyResolver</code> bean), the key resolves to empty and every request to <code>/api/bookings/**</code> is immediately rejected with <strong><code>403 Forbidden</code></strong>. Always declare a <code>@Bean KeyResolver</code> (wired via <code>key-resolver: "#{@userOrIpKeyResolver}"</code>) — for example, keying on the verified <code>X-User-Id</code> header injected earlier by your <code>GlobalFilter</code>, falling back to the client IP:</p>

<pre><code class="language-java"><span class="tok-comment">// RateLimitConfig.java — Required KeyResolver bean for RequestRateLimiter</span>
<span class="tok-comment">// Without it (and without a Spring Security Principal), denyEmptyKey=true returns 403 Forbidden</span>
@Configuration
public class RateLimitConfig {
  @Bean
  public KeyResolver userOrIpKeyResolver() {
    return exchange -&gt; {
      String userId = exchange.getRequest().getHeaders().getFirst("X-User-Id");
      if (userId != null &amp;&amp; !userId.isBlank()) {
        return Mono.just(userId);
      }
      String ip = exchange.getRequest().getRemoteAddress() != null
          ? exchange.getRequest().getRemoteAddress().getAddress().getHostAddress()
          : "unknown";
      return Mono.just(ip);
    };
  }
}</code></pre>

<pre><code class="language-java"><span class="tok-comment">// AuthHeaderSanitizerFilter.java — GlobalFilter (Pre + beforeCommit) in Spring Cloud Gateway WebFlux</span>
<span class="tok-comment">// (illustrative only — not compiled/executed on the authoring machine)</span>
@Component
public class AuthHeaderSanitizerFilter implements GlobalFilter, Ordered {
  @Override
  public Mono&lt;Void&gt; filter(ServerWebExchange exchange, GatewayFilterChain chain) {
    <span class="tok-comment">// PRE phase (order = -10): strip any client-spoofed identity headers before injecting verified principal</span>
    ServerHttpRequest cleaned = exchange.getRequest().mutate()
        .headers(h -&gt; {
          h.remove("X-User-Id");
          h.remove("X-User-Role");
        })
        .header("X-User-Id", "student-khanh")
        .header("X-User-Role", "student")
        .build();

    long started = System.nanoTime();
    <span class="tok-comment">// Register beforeCommit BEFORE chain.filter(...): with getOrder() = -10, a .then(...) post-hook</span>
    <span class="tok-comment">// would run AFTER NettyWriteResponseFilter (order -1) commits the response, making headers read-only</span>
    <span class="tok-comment">// and throwing UnsupportedOperationException.</span>
    exchange.getResponse().beforeCommit(() -&gt; {
      long ms = (System.nanoTime() - started) / 1_000_000;
      exchange.getResponse().getHeaders().add("X-Gateway-Latency-Ms", String.valueOf(ms));
      return Mono.empty();
    });

    return chain.filter(exchange.mutate().request(cleaned).build());
  }

  @Override
  public int getOrder() { return -10; }
}</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Trap 1 — calling blocking JDBC, <code>RestTemplate</code>, or synchronous file/crypto work inside a Spring Cloud Gateway WebFlux filter.</strong> Netty intentionally runs a tiny event-loop thread pool (commonly sized near your CPU core count). If a developer queries PostgreSQL synchronously inside a WebFlux <code>GlobalFilter</code> to check a user&#39;s role and that query takes 200 ms, just 8 concurrent requests freeze <strong>every single route on the entire gateway</strong> — even static health checks! Prevention: on WebFlux, use strictly non-blocking reactive clients (<code>WebClient</code>, reactive Redis, cached JWKS) — or if your team relies on blocking servlet libraries, pick the <code>webmvc</code> starter with Java 21 virtual threads instead.</p></div>

<p><strong>What if your team mixes Java and Node.js, or runs on a tight 6 GB VPS?</strong> Notice the trade-off: Spring Cloud Gateway runs on the JVM, so even an idle gateway instance consumes significantly more base RAM than Nginx and starts slower than a native C/OpenResty process. And whenever a Spring Framework or Netty CVE drops, your Java team must rebuild, retest, and redeploy the gateway JAR — not just pull a patched proxy container.</p>

<h4>Demo 1 (runnable locally) — Seeing the Predicate + Pre/Post Filter chain live</h4>
<p><code>chay/api-gateway-7-3-spring-node/01-chuoi-filter-spring-cloud-gateway.mjs</code> runs two real local LabFlow upstreams (<code>rooms-service-node</code> on <code>:21421</code> and <code>bookings-service-spring</code> on <code>:21422</code>) behind a Spring-style filter-chain gateway on <code>:21420</code>. Every request runs through Predicate matching → <code>Pre:GlobalAuthFilter</code> (stripping spoofed <code>x-user-role</code>) → <code>Pre:RequestRateLimiter</code> → <code>Pre:StripPrefix</code> → Upstream → <code>Post:AddResponseHeader</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Excerpt from chay/api-gateway-7-3-spring-node/01-chuoi-filter-spring-cloud-gateway.mjs</span>
const route = routes.find((r) =&gt; r.predicates.every((p) =&gt; p(req)));
if (!route) {
  res.writeHead(404, { &#39;content-type&#39;: &#39;application/json&#39; });
  res.end(JSON.stringify({ error: &#39;No matching route predicate&#39; }));
  return;
}
<span class="tok-comment">// Pre:StripPrefix=1 turns /api/rooms/list into /rooms/list</span>
const segments = req.url.split(&#39;/&#39;).filter(Boolean);
const rewrittenPath = &#39;/&#39; + segments.slice(route.stripPrefix).join(&#39;/&#39;);</code></pre>

<p>Run it on your machine:</p>
<pre><code class="language-bash">node chay/api-gateway-7-3-spring-node/01-chuoi-filter-spring-cloud-gateway.mjs</code></pre>

<p>Real output measured on the authoring machine (macOS arm64, Node v26.8.1):</p>
<div class="out">=== Demo 1: Mo hinh Route = Predicate + GlobalFilter + GatewayFilter (Spring Cloud Gateway) ===
[1] GET /api/rooms/list -&gt; HTTP 200 | upstreamPath=/rooms/list | user=student-khanh (student)
    trace: MatchRoute(labflow-rooms) -&gt; Pre:GlobalAuthFilter -&gt; Pre:RequestRateLimiter -&gt; Pre:StripPrefix(/api/rooms/list-&gt;/rooms/list) -&gt; Post:AddResponseHeader
[2] POST /api/bookings/create (no token, spoofed admin) -&gt; HTTP 401 | Unauthorized: invalid or missing Bearer token
[3] POST /api/bookings/create (student token + spoofed admin) -&gt; HTTP 201 | upstreamSawRole=student | remaining=1
[4] DELETE /api/rooms/list (predicate mismatch) -&gt; HTTP 404 | No matching route predicate
[5] RateLimit /api/bookings/** -&gt; call#2 HTTP 201 (rem=0) | call#3 HTTP 429 (Retry-After=60s)
Upstream hit counts: rooms=1, bookings=2 (401/404/429 never touched upstreams)</div>

<p>Read the last line carefully: we fired 6 HTTP requests (including spoofing, wrong method, and rate-limit overflow), yet <code>rooms-service</code> only saw <code>1</code> call and <code>bookings-service</code> only saw <code>2</code>. Every rejected request (<code>401</code>, <code>404</code>, <code>429</code>) stopped at the gateway filter chain without wasting a single CPU cycle on your microservices.</p>

<h3>3. The Node.js ecosystem: why <code>express-gateway</code> died — and why you must NOT pick it</h3>
<p>If you are a Node.js/Express student searching Google for <em>"Node.js API Gateway"</em>, old tutorials and StackOverflow answers from years ago still recommend <strong><code>express-gateway</code></strong>. Before you install it into your capstone or internship project, check its official GitHub repository (<code>ExpressGateway/express-gateway</code>): the README carries an explicit banner stating <strong><code>"This Project is no longer maintained"</code></strong>.</p>

<p>Why did a popular Node.js gateway built on Express stall out while Nginx/Kong and Spring Cloud Gateway kept thriving? Three structural reasons explain it:</p>
<ol>
  <li><strong>Express was engineered as an application framework, not a high-throughput streaming proxy:</strong> Express shines for JSON controllers and middleware chains, not for zero-copy socket splicing, HTTP/2 multiplexing, or surviving hostile Internet edge traffic at tens of thousands of concurrent connections.</li>
  <li><strong>No full-time security &amp; maintenance team behind it:</strong> An API Gateway sits directly on the public Internet. Every HTTP parser quirk, request-smuggling CVE, or transitive npm vulnerability in the gateway must be patched promptly. Once maintainers stop shipping updates, every npm dependency tree freezes in time and accumulates unpatched security holes.</li>
  <li><strong>Teams split cleanly into two better camps:</strong> For pure edge routing, auth, rate limiting, and TLS, teams moved to dedicated infrastructure proxies (Nginx, Kong, Envoy, AWS API Gateway). For Node.js-specific aggregation and screen-shaped responses, teams moved to <strong>thin BFF services</strong> (using Express, NestJS, or Fastify with proxy plugins like <code>@fastify/http-proxy</code>) sitting <em>behind</em> Nginx or Kong — never asking an abandoned npm package to guard the front door.</li>
</ol>

<div class="pitfall co-tieu-de"><p><strong>Trap 2 — installing <code>express-gateway</code> because a 2019 blog post or AI snippet suggested it.</strong> Putting an explicitly unmaintained package at the public edge of your system violates basic security hygiene (<code>OWASP API8:2023 Security Misconfiguration</code>): when a vulnerability lands in its outdated Express or proxy dependencies, nobody is publishing a fix. Always check repository maintenance status and release cadence before adopting any security-critical middleware.</p></div>

<h3>4. How far should a DIY Node.js gateway go? The hidden iceberg beneath a 40-line proxy</h3>
<p>Every Node.js developer has the exact same thought at least once: <em>"Why bother with Kong or Spring Cloud Gateway? With <code>node:http</code> or <code>http-proxy-middleware</code>, I can write my own API Gateway in 40 lines of TypeScript this afternoon!"</em></p>

<p>For week one of a student prototype, that 40-line gateway looks magical. It forwards <code>/api/rooms</code> to port 4001, checks a JWT, and returns JSON. The trap is that <strong>forwarding the happy path is only the tip of the iceberg</strong>. The moment real users, slow upstreams, large uploads, or hostile scanners hit that gateway, four hidden production layers slam into you:</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Tip of the iceberg (Week 1 — 40 lines)</div><div class="lz-nsub">Path prefix routing + JWT check + <code>http.request()</code> forwarding. Works cleanly on <code>localhost</code> with polite test requests.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Event Loop blast radius</div><div class="lz-nsub">Node.js runs your JavaScript on a single event loop. One synchronous CPU step (crypto, heavy JSON parse, catastrophic regex) on ONE route freezes latency for EVERY other microservice behind your gateway.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Streaming, Backpressure &amp; Upstream Timeouts</div><div class="lz-nsub">Buffering full request bodies into RAM invites OOM crashes (<code>exit 137</code>). Missing upstream timeouts leaves sockets hanging forever when one backend stalls.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">HTTP Proxy Hygiene (Hop-by-Hop &amp; Header Spoofing)</div><div class="lz-nsub">Blindly spreading <code>...req.headers</code> leaks hop-by-hop headers (<code>connection</code>, <code>proxy-authorization</code>, <code>transfer-encoding</code>) and lets attackers forge <code>X-User-Role: superadmin</code> or <code>X-Forwarded-For</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Multi-node state, Hot-Reload &amp; Feature Creep</div><div class="lz-nsub">Once you run 2 replicas for high availability, in-memory rate-limit Maps fail by 2×. Adding Redis, circuit breakers, zero-downtime route reload, Prometheus metrics, and CVE patching means you are now maintaining a buggy homegrown Kong.</div></div></div>
</div>

<h4>Demo 2 (runnable locally) — Proving 3 lethal traps in a naive DIY Node.js gateway</h4>
<p><code>chay/api-gateway-7-3-spring-node/02-tu-viet-node-gateway-3-bay.mjs</code> puts a <strong>Naive 40-line DIY Gateway</strong> (<code>:21425</code>) side by side with a <strong>Hardened DIY Gateway</strong> (<code>:21426</code>) in front of the same mock upstream (<code>:21424</code>), and hits both with three real failure scenarios:</p>
<ul>
  <li><strong>Trap A (Event Loop blocking):</strong> Fires 2 calls to <code>/heavy-check</code> while 4 innocent <code>/health</code> requests run concurrently. Naive GW runs synchronous <code>crypto.pbkdf2Sync</code> on the event loop; Hardened GW uses async <code>crypto.pbkdf2</code> on the libuv threadpool.</li>
  <li><strong>Trap B (Missing timeout + unbounded body buffering):</strong> Calls <code>/hang</code> (upstream sleeps 2.5s) and uploads a 20 KB body against an 8 KB limit. Naive GW never times out and buffers all 20 KB into RAM; Hardened GW cuts <code>/hang</code> with <code>504</code> at 250 ms and aborts the stream mid-flight with <code>413 Payload Too Large</code>.</li>
  <li><strong>Trap C (Header spoofing &amp; hop-by-hop leak):</strong> Sends forged <code>x-user-role: superadmin</code> and <code>proxy-authorization</code>. Naive GW copies <code>...req.headers</code> straight to the upstream; Hardened GW strips all RFC hop-by-hop and <code>x-user-*</code> headers first.</li>
</ul>

<pre><code class="language-javascript"><span class="tok-comment">// Excerpt from chay/api-gateway-7-3-spring-node/02-tu-viet-node-gateway-3-bay.mjs</span>
<span class="tok-comment">// Hardened gateway: strip hop-by-hop &amp; spoofed headers, enforce timeout &amp; stream size cap</span>
const cleanHeaders = {};
for (const [k, v] of Object.entries(req.headers)) {
  const low = k.toLowerCase();
  if (HOP_BY_HOP.has(low) || low.startsWith(&#39;x-user-&#39;) || low === &#39;host&#39;) continue;
  cleanHeaders[k] = v;
}
cleanHeaders[&#39;x-user-role&#39;] = &#39;student&#39;; <span class="tok-comment">// only inject verified identity</span></code></pre>

<p>Run it on your machine:</p>
<pre><code class="language-bash">node chay/api-gateway-7-3-spring-node/02-tu-viet-node-gateway-3-bay.mjs</code></pre>

<p>Real output measured on the authoring machine (macOS arm64, Node v26.8.1 — one run; your machine&#39;s millisecond numbers will vary):</p>
<div class="out">=== Demo 2: 3 bay chet nguoi khi tu viet Node.js Gateway ===
[Trap A - Naive GW] /health latencies while /heavy-check runs: [40.8, 41.1, 41.3, 41.5] ms (max=41.5ms)
[Trap A - Hardened GW] /health latencies while /heavy-check runs: [3.6, 4.1, 4.1, 4.7] ms (max=4.7ms)
[Trap B1 - Naive GW] /hang -&gt; gateway NEVER timed out (client aborted at 400ms: TimeoutError)
[Trap B1 - Hardened GW] /hang -&gt; HTTP 504 in 253ms | Gateway Timeout (upstream &gt; 250ms)
[Trap B2 - Payload 20KB] Naive GW -&gt; HTTP 200 (buffered 20480B) | Hardened GW -&gt; HTTP 413 (Payload Too Large (&gt; 8192 bytes))
[Trap C - Naive GW] upstream received x-user-role=superadmin | proxy-authorization=Basic bGVha2VkLXNlY3JldA==
[Trap C - Hardened GW] upstream received x-user-role=student | proxy-authorization=null</div>

<p>Look closely at those measured numbers from one real run on the authoring machine: on the Naive GW, unrelated <code>/health</code> checks jumped to <strong>41.5 ms</strong> (~9× slower than Hardened GW&#39;s <strong>4.7 ms</strong>) simply because another route blocked the single event loop; <code>/hang</code> stalled until the client gave up; the 20 KB upload was buffered blindly into RAM; and the upstream trusted <code>x-user-role=superadmin</code> while receiving a leaked <code>proxy-authorization</code> secret! And remember: we only wrote ~100 lines to patch <em>three</em> traps — we have not even added TLS termination, active health checks, zero-downtime config reload, or distributed rate limiting yet.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap 3 — confusing "my DIY Node.js proxy works for 5 users in dev" with "it is ready to be our company&#39;s API Gateway".</strong> Every extra edge requirement (streaming upload cap, per-route timeout, hop-by-hop hygiene, circuit breaking, multi-node Redis rate limit, audit logs, security patching) turns your team from product engineers into full-time proxy maintainers. Know where to stop!</p></div>

<h3>5. Where DIY in your own stack ACTUALLY wins — and the Two-Layer Pattern</h3>
<p>Does that mean you should <em>never</em> write routing or gateway-like code in Node.js or Spring Boot? <strong>No!</strong> There are two specific places where custom code in your own stack beats Kong or Nginx hands down:</p>
<ol>
  <li><strong>Backend-for-Frontend (BFF) aggregation</strong> (covered deeply in <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-4-4-bff-gop">Lesson 4.4</a>): when a mobile screen needs to fan out to 4 microservices, reshape JSON, and degrade gracefully if one optional service times out.</li>
  <li><strong>Deeply domain-specific routing gateways</strong>: when routing decisions depend on <em>business rules inside the JSON body</em>, dynamic provider fallbacks, or custom cost accounting that no off-the-shelf Kong OSS plugin supports cleanly.</li>
</ol>

<div class="note-ct"><p><strong>Real example from <code>cuongthai.com</code>:</strong> On <code>cuongthai.com</code>, plain <strong>Nginx</strong> (not custom Node.js code) guards the public HTTP edge in front of Next.js and Express on a single 6 GB RAM VPS — avoiding both extra JVM/Kong RAM pressure and the risk of OOM (<code>exit 137</code>). Meanwhile, every AI call passes through a <strong>custom in-stack LLM gateway</strong> built in backend code: it maps <em>task → model</em> via environment variables (cheap model for background jobs, stronger model for interactive chat), falls back automatically across providers when one fails, trips a 10-minute circuit breaker on <code>401</code>/<code>403</code> auth errors with a 30-second probe, and enforces two-tier daily token/cost caps. Trying to cram that domain-specific AI failover and budget logic into Nginx config or Kong OSS plugins would be painful — writing it in the backend stack behind the edge proxy is the right tool for the job.</p></div>

<p>That gives you the industry-standard <strong>Two-Layer Pattern</strong>:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Layer 1 — Edge</span><span class="lz-t">Kong 3.9 OSS / Nginx / Cloud</span><span class="lz-d">Owns boring, universal perimeter work: TLS, route prefixing, API key / JWT verification, Redis rate limits, payload size caps, CORS, access logs.</span></div>
  <div class="lz-step"><span class="lz-k">Layer 2 — In-Stack</span><span class="lz-t">Thin Node.js / Spring BFF or Router</span><span class="lz-d">Owns domain-aware orchestration: screen fan-out (BFF), task-to-model AI routing, provider failover, or business-specific token budgets.</span></div>
  <div class="lz-step"><span class="lz-k">Layer 3 — Core</span><span class="lz-t">Microservices (Node / Spring)</span><span class="lz-d">Isolated internal services (<code>rooms-service</code>, <code>bookings-service</code>) unreachable directly from the Internet.</span></div>
</div>

<h4>Demo 3 (runnable locally) — Domain task router (where DIY shines) vs. 2-node Redis wall (where DIY breaks)</h4>
<p><code>chay/api-gateway-7-3-spring-node/03-gioi-han-tu-viet-va-bff-mong.mjs</code> demonstrates both sides of the boundary in a single script:</p>
<ul>
  <li><strong>Demo 3A (Where DIY Node.js shines):</strong> A thin task router (<code>:21427</code>) maps <code>task: "interactive-chat"</code> → <code>model-high-quality</code> and <code>task: "bg-summary"</code> → <code>model-fast-economy</code>. When <code>provider-primary</code> returns <code>401</code>, the router trips its circuit breaker and fails over seamlessly to <code>provider-backup</code> within the same request — and on Call 2 it skips <code>provider-primary</code> immediately without wasting a round trip.</li>
  <li><strong>Demo 3B (Where DIY breaks at 2 replicas):</strong> Spins up two identical DIY gateway nodes (<code>:21430</code> and <code>:21431</code>) enforcing a limit of <code>3 req/min</code>, plus a real local Redis server (<code>:21432</code> via <code>ioredis</code>). Sending 6 alternating requests proves that an in-memory <code>Map</code> lets <strong>all 6 requests slip through (2× bypass)</strong>, whereas shared Redis <code>INCR</code> enforces exactly 3 allowed + 3 blocked (<code>429</code>).</li>
</ul>

<p><em>Note for running Demo 3 on your own machine:</em> The authoring workspace starts a temporary Redis via <code>cong-cu/redis-tam.mjs</code>. Since your machine does not have <code>cong-cu/</code>, start Redis with <code>docker run --rm -p 127.0.0.1:21432:6379 redis:7-alpine</code>, remove all 3 temporary-Redis references in the script (the <code>import { batRedisTam } ...</code> line, <code>const redisTmp = await batRedisTam(REDIS_PORT);</code>, and <code>redisTmp.tat(),</code> inside the <code>finally</code> block — otherwise Node.js throws <code>ReferenceError: redisTmp is not defined</code> on shutdown), and run it directly with <code>ioredis</code>.</p>

<pre><code class="language-javascript"><span class="tok-comment">// Excerpt from chay/api-gateway-7-3-spring-node/03-gioi-han-tu-viet-va-bff-mong.mjs</span>
if (mode === &#39;local&#39;) {
  count = (localMap.get(clientKey) || 0) + 1;
  localMap.set(clientKey, count); <span class="tok-comment">// each Node.js replica counts in its own RAM!</span>
} else {
  const rKey = &#96;rl:diy:&#36;{clientKey}&#96;;
  count = await redisClient.incr(rKey);
  if (count === 1) await redisClient.expire(rKey, 60);
}</code></pre>

<p>Run it on the authoring machine (or with local Docker Redis on your machine):</p>
<pre><code class="language-bash">node chay/api-gateway-7-3-spring-node/03-gioi-han-tu-viet-va-bff-mong.mjs</code></pre>

<p>Real output measured on the authoring machine (macOS arm64, Node v26.8.1, Redis 8.2.2):</p>
<div class="out">=== Demo 3A: Cong mong dac thu nghiep vu (task -&gt; model + fallback + circuit breaker) ===
[Call 1] task=interactive-chat -&gt; model=model-high-quality | servedBy=provider-backup | trace=provider-primary:HTTP_401(tripped-breaker) -&gt; provider-backup:HTTP_200
[Call 2] task=bg-summary -&gt; model=model-fast-economy | servedBy=provider-backup | trace=provider-primary:SKIPPED(circuit-open) -&gt; provider-backup:HTTP_200
=== Demo 3B: Han muc 3 req/min tren 2 node DIY gateway (RAM cuc bo vs Redis chung) ===
[Mode local Map] 6 reqs across 2 nodes -&gt; 6/6 passed (limit 3 bypassed 2x!): gw-node-1:200(#1), gw-node-2:200(#1), gw-node-1:200(#2), gw-node-2:200(#2), gw-node-1:200(#3), gw-node-2:200(#3)
[Mode Redis INCR] 6 reqs across 2 nodes -&gt; 3/6 passed, 3/6 blocked 429: gw-node-1:200(#1), gw-node-2:200(#2), gw-node-1:200(#3), gw-node-2:429(#4), gw-node-1:429(#5), gw-node-2:429(#6)</div>

<h4>Doing the exact perimeter layer declaratively with Kong 3.9 OSS</h4>
<p>Compare all the defensive boilerplate you had to hand-code in Demo 1, Demo 2, and Demo 3B (path stripping, key auth, size limiting, header scrubbing, and Redis-backed rate limiting) against a single DB-less declarative <code>kong.yml</code> for <code>kong:3.9</code> OSS. Note that <code>developer.konghq.com</code> documents newer licensed versions (such as 3.17), so we stick strictly to open-source plugins verified for <code>kong:3.9</code>:</p>

<p><em>(The Kong YAML and <code>curl</code> commands below were NOT executed on the authoring machine because Docker and Kong are not installed here; the equivalent enforcement behaviors were executed live in Demos 1–3 above. Run this on your own machine with Docker Compose and <code>kong:3.9</code>.)</em></p>

<pre><code class="language-yaml"><span class="tok-comment"># kong.yml — DB-less Kong 3.9 OSS (_format_version: "3.0")</span>
<span class="tok-comment"># Covers Layer 1 perimeter (key-auth, header scrub, 8 KB size limit, Redis rate-limiting)</span>
_format_version: "3.0"
_transform: true

consumers:
  - username: labflow-web
    keyauth_credentials:
      - key: key-lab-01

services:
  - name: labflow-bookings
    url: http://bookings-service:8081
    connect_timeout: 1000
    read_timeout: 2500
    write_timeout: 2500
    routes:
      - name: bookings-route
        paths:
          - /api/bookings
        methods:
          - GET
          - POST
        strip_path: true
    plugins:
      - name: key-auth
        config:
          key_names:
            - x-api-key
          hide_credentials: true
      - name: request-transformer
        config:
          remove:
            headers:
              - x-user-role
              - proxy-authorization
      - name: request-size-limiting
        config:
          allowed_payload_size: 8
          size_unit: kilobytes
      - name: rate-limiting
        config:
          minute: 3
          policy: redis
          redis_host: redis
          redis_port: 6379
          fault_tolerant: true</code></pre>

<pre><code class="language-bash"><span class="tok-comment"># Run on your own machine once Kong 3.9 (port 8000) + Redis + bookings-service are up:</span>
LAB_KEY=key-lab-01

<span class="tok-comment"># 1) No key -&gt; Kong blocks at the edge with 401 Unauthorized (never reaches upstream)</span>
curl -i -X POST -H "content-type: application/json" -d &#39;{"room":"Lab-302"}&#39; http://127.0.0.1:8000/api/bookings/create

<span class="tok-comment"># 2) Valid key + spoofed header -&gt; Kong strips x-user-role &amp; proxy-authorization, forwards,</span>
<span class="tok-comment">#    and returns RateLimit-Limit / RateLimit-Remaining headers (calls 1..3 = 200/201, call 4 = 429 + Retry-After)</span>
for i in 1 2 3 4; do
  curl -s -o /dev/null -w "call #$i -&gt; HTTP %{http_code}&#92;n" &#92;
    -X POST &#92;
    -H "content-type: application/json" &#92;
    -H "x-api-key: &#36;LAB_KEY" &#92;
    -H "x-user-role: superadmin" &#92;
    -d &#39;{"room":"Lab-302"}&#39; &#92;
    http://127.0.0.1:8000/api/bookings/create
done</code></pre>

<p>When you run those commands against your local <code>kong:3.9</code> container, you will observe: call #1 without a key returns <code>401 Unauthorized</code>; calls #1–#3 with <code>$LAB_KEY</code> pass through with <code>RateLimit-Limit: 3</code> and <code>RateLimit-Remaining</code> counting down from <code>2</code> to <code>0</code> while <code>x-user-role</code> and <code>proxy-authorization</code> never reach the upstream; and call #4 returns <strong><code>429 Too Many Requests</code></strong> with a <code>Retry-After</code> header — synchronized across any number of Kong nodes via Redis without writing a single line of proxy boilerplate.</p>

<h3>6. Attacker&#39;s view, real incidents, and how to defend in-stack gateways</h3>
<div class="callout danger"><p><strong>Attacker&#39;s playbook against an in-stack gateway:</strong> Attackers love hand-rolled Node.js or misconfigured Spring Cloud Gateways because application stacks expose application-shaped attack surfaces right at the public edge:</p>
<ol>
  <li><strong>Event Loop / Thread Pool Starvation (<code>OWASP API4:2023</code>):</strong> Sending payloads that trigger a synchronous CPU path (like a slow regex, huge JSON body, or blocking JDBC call in WebFlux) stalls <em>every</em> route behind the gateway at once — proved in Demo 2 Trap A.</li>
  <li><strong>Header Spoofing &amp; Hop-by-Hop Abuse (<code>OWASP API2:2023</code> / <code>API8:2023</code>):</strong> Injecting <code>X-User-Role: admin</code>, <code>X-Forwarded-For</code>, or malicious <code>Connection: x-user-id</code> hop-by-hop directives to trick naive proxies into dropping or forwarding sensitive headers — proved in Demo 2 Trap C.</li>
  <li><strong>Exposed Management / Actuator Endpoints:</strong> In Spring Cloud Gateway, accidentally exposing <code>/actuator/gateway/routes</code> publicly (with write access enabled) lets an attacker inspect every internal service URL or even inject rogue routes for Server-Side Request Forgery (SSRF) — a risk you will explore in <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-8-2-tan-cong">Lesson 8.2</a> (and you already saw Actuator hygiene in <a href="/courses/spring-boot/learn?lessonSlug=sb-10-5-rate-limit-secret">Spring Boot 10.5</a>).</li>
  <li><strong>Unmaintained Dependency Exploitation:</strong> Running <code>express-gateway</code> on the public Internet leaves known HTTP/Express vulnerabilities unpatched indefinitely.</li>
</ol>
</div>

<p><strong>Real-world incident lesson — Meta / Facebook outage (October 4, 2021):</strong> According to Meta&#39;s official engineering postmortem, a single configuration command issued during routine maintenance unintentionally severed connections across Meta&#39;s backbone network, while a bug in their auditing tool failed to block the command — causing DNS servers to withdraw BGP routes and taking all services offline globally. The architectural lesson applies directly to in-stack gateways: whether your front door is configured in Spring <code>application.yml</code>, a Node.js router file, or Kong <code>kong.yml</code>, <strong>a single bad commit pushed to the gateway takes down every healthy microservice behind it</strong> (which we examine further in <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-8-1-diem-chet">Lesson 8.1</a>). That is why gateway changes demand automated integration tests, staging soak checks, and gradual canary rollout.</p>

<p><strong>What if your Java team starts with Spring Cloud Gateway today, and two years later the company adds Go and Python teams?</strong> Spring Cloud Gateway still proxies HTTP/gRPC traffic to Go and Python services just fine — upstreams do not have to be Java! The friction only appears when Go/Python teams want to author custom gateway plugins without touching Java, at which point teams either standardize on declarative routes or place Kong/Envoy in front.</p>

<h3>At a real company</h3>
<ul>
  <li><strong>Gateway code and YAML live in Git with mandatory code review:</strong> Whether it is Spring Cloud Gateway&#39;s <code>application.yml</code> + Java <code>GlobalFilter</code> or Kong&#39;s <code>kong.yml</code>, every route change goes through a Pull Request with automated contract tests (verifying spoofed headers are stripped, unauthorized calls get <code>401</code>, and timeouts fire cleanly).</li>
  <li><strong>Test on staging with load &amp; fault injection first:</strong> Before deploying a new gateway build, teams simulate a hanging upstream (like <code>/hang</code> in Demo 2) and verify that neither the Node.js event loop nor Netty&#39;s threads freeze.</li>
  <li><strong>Lock down Admin &amp; Actuator surfaces:</strong> Kong Admin API stays bound to <code>127.0.0.1</code> or an internal network; Spring Boot Actuator (<code>/actuator/gateway/**</code>) is NEVER exposed on the public ingress port (bind management endpoints to a separate internal port).</li>
  <li><strong>Revocable keys &amp; per-route observability:</strong> Every external partner gets a separate revocable credential, and dashboards track <code>p95</code>/<code>p99</code> latency plus <code>4xx</code>/<code>5xx</code> rates <em>per route</em> (not just one blended average) so one slow route cannot hide behind healthy ones.</li>
  <li><strong>Canary release with pre-written rollback criteria:</strong> Deploying a new Spring Cloud Gateway or BFF container starts at a small traffic slice (e.g., 5%), with explicit rollback triggers (e.g., 5xx spike or p99 jump) decided <em>before</em> the deploy starts.</li>
</ul>

<h3>What interviewers will ask</h3>
<ol>
  <li><strong>[Intern / Fresher] "Our team uses Express/Node.js — should we install <code>express-gateway</code> or write our own API Gateway from scratch?"</strong><br>
    <em>Model answer:</em> Never use <code>express-gateway</code> in production because its official repository explicitly states it is no longer maintained, meaning security vulnerabilities will not be patched. Writing a DIY Node.js proxy is fine for local dev or a thin BFF behind Nginx/Kong, but for a full public API Gateway you would end up reinventing timeouts, streaming size caps, hop-by-hop header hygiene, and Redis multi-node rate limiting — so use Nginx, Kong, or a managed cloud gateway at the edge.<br>
    <em>Follow-up "why":</em> "Why is copying <code>...req.headers</code> in a custom Node.js proxy dangerous?" → Because it forwards hop-by-hop headers (like <code>proxy-authorization</code> or <code>connection</code>) and lets attackers spoof trusted identity headers like <code>X-User-Role</code>.<br>
    <em>Common mistake:</em> Saying "Node.js is too slow to proxy HTTP" without distinguishing between Node&#39;s event-loop/maintenance risks versus raw I/O speed.</li>

  <li><strong>[1–2 years] "When would you choose Spring Cloud Gateway over Kong, and what is the difference between its WebFlux and WebMVC starters?"</strong><br>
    <em>Model answer:</em> Choose Spring Cloud Gateway when the backend organization is heavily Java/Spring-centric and wants tight integration with Spring Security, Resilience4j, Micrometer, and Eureka/Kubernetes without operating a separate Lua/OpenResty stack. The <code>webflux</code> starter runs on non-blocking Netty event loops (high concurrency, strict non-blocking rule), while the <code>webmvc</code> starter runs on a servlet container (easier debugging and pairs well with Java 21 virtual threads when libraries are imperative).<br>
    <em>Follow-up "why":</em> "What happens if a teammate calls a blocking JDBC repository inside a WebFlux <code>GlobalFilter</code>?" → It pins one of Netty&#39;s few event-loop threads, causing unrelated routes on the gateway to stall under modest concurrency.<br>
    <em>Common mistake:</em> Claiming Spring Cloud Gateway can only route to Java microservices (it proxies standard HTTP to any language!).</li>

  <li><strong>[2–3 years] "Where do you draw the architectural boundary between Kong/Nginx at the edge and a custom Node.js or Spring Boot service behind it?"</strong><br>
    <em>Model answer:</em> Put Kong/Nginx in Layer 1 for universal, high-speed edge policies (TLS, auth verification, Redis rate limits, payload caps, CORS, access logs). Put a thin Node.js or Spring Boot service in Layer 2 only for domain-aware orchestration — such as a mobile BFF aggregating 4 services or an AI router mapping business tasks to models with provider fallback and daily cost caps.<br>
    <em>Follow-up "why":</em> "Why not implement multi-service JSON aggregation directly inside Kong Lua plugins?" → Because business orchestration belongs in versioned, unit-tested application code, not tangled inside edge proxy scripts.<br>
    <em>Common mistake:</em> Cramming business database queries directly into the edge gateway, creating tight coupling and a single point of failure.</li>

  <li><strong>[3+ years / Senior] "A custom Node.js gateway works fine on 1 instance, then starts failing under load and leaking rate limits after scaling to 3 pods. Walk me through your audit."</strong><br>
    <em>Model answer:</em> First, check state sharing: in-memory rate-limit Maps split across 3 pods allow 3× traffic, so move counters to atomic Redis (<code>INCR</code>/Lua) or offload to Kong/Envoy. Second, profile event-loop lag (<code>--cpu-prof</code> or event-loop delay histogram) for synchronous CPU/JSON/regex blocking. Third, audit upstream timeouts, socket pooling/keep-alive, and streaming backpressure (replace full-body buffering with bounded streams returning <code>413</code>). Finally, decide honestly whether migrating edge concerns to Kong/Nginx + keeping Node.js strictly as a BFF lowers total maintenance cost.<br>
    <em>Follow-up "why":</em> "If Redis goes down during a traffic spike, should your gateway fail open or fail closed?" → Depends on route risk: fail open for public read catalogs to preserve availability, fail closed for expensive/sensitive endpoints like login or paid AI generation.<br>
    <em>Common mistake:</em> Immediately throwing more CPU/pods at the problem without checking event-loop blocking and per-pod memory state.</li>
</ol>

<p>Next up, in <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-7-4-bang-chon">Lesson 7.4</a>, you will bring Kong, plain Nginx, AWS API Gateway, Google Apigee, Spring Cloud Gateway, and DIY Node.js onto one complete decision matrix you can defend in any architecture review or interview. (You will also explore deeper architectural trade-offs in <a href="/courses/software-architecture">Software Architecture</a> and resilience patterns in <a href="/courses/distributed-systems">Distributed Systems</a>.)</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
  <li>Run <code>node chay/api-gateway-7-3-spring-node/01-chuoi-filter-spring-cloud-gateway.mjs</code>. Then edit <code>rateLimitPerWindow</code> for <code>labflow-bookings</code> from <code>2</code> to <code>1</code>, re-run, and confirm that call #2 now returns <code>429</code> and <code>bookings</code> upstream hit count drops from <code>2</code> to <code>1</code>.</li>
  <li>Run <code>node chay/api-gateway-7-3-spring-node/02-tu-viet-node-gateway-3-bay.mjs</code>. Open the script and edit three places: lower <code>MAX_BODY_BYTES</code> from <code>8 * 1024</code> to <code>1024</code> (1 KB), lower <code>UPSTREAM_TIMEOUT_MS</code> from <code>250</code> to <code>120</code>, and change <code>const bigPayload = &#39;x&#39;.repeat(20 * 1024);</code> to <code>&#39;x&#39;.repeat(2 * 1024);</code> so the script actually sends a 2 KB body instead of 20 KB (or send a separate 2 KB <code>POST</code> request). Re-run and verify that <code>/hang</code> now returns <code>HTTP 504</code> in ~120–135 ms and the 2 KB body triggers <code>HTTP 413</code> on Hardened GW while Naive GW logs <code>buffered 2048B</code>. <em>(Note: the script&#39;s static message strings still print <code>upstream &gt; 250ms</code>, <code>&gt; 8192 bytes</code>, and <code>Payload 20KB</code>, so check the actual status codes <code>504</code>/<code>413</code>, measured latency <code>~120–135 ms</code>, and <code>buffered 2048B</code>.)</em></li>
  <li>Open <code>chay/api-gateway-7-3-spring-node/03-gioi-han-tu-viet-va-bff-mong.mjs</code>. In Demo 3A, change <code>primaryState.failStatus</code> from <code>401</code> to <code>0</code> and run it (using local Docker Redis on port <code>21432</code> if running outside this workspace) to confirm both calls stay on <code>provider-primary</code> with zero failover.</li>
  <li><strong>LabFlow AI design check (hint only):</strong> Your LabFlow project mixes a Node.js service (rooms) and a Spring Boot service (bookings) plus an AI assistant feature. Write 4 sentences deciding: (a) what handles Layer 1 edge routing/auth/rate-limit, (b) whether you need Spring Cloud Gateway or Kong 3.9 OSS when your stack is mixed Node + Java, and (c) where the AI task-to-model routing logic should live.</li>
</ol>
<p><strong>Done when:</strong> All three scripts execute cleanly with your modified thresholds reflected in the output (<code>bookings=1</code> in Demo 1; <code>HTTP 504</code> around ~120–135 ms and <code>HTTP 413</code> with Naive GW <code>buffered 2048B</code> in Demo 2; <code>servedBy=provider-primary</code> in Demo 3A), and your 4-sentence LabFlow decision clearly separates Layer 1 perimeter duties from Layer 2 domain logic.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">In-stack Gateway</span><span class="v">An API Gateway written and run in the same programming language/framework as your backend services (e.g., Spring Cloud Gateway for Java, or Node.js).</span></div>
  <div class="kv"><span class="k">Predicate (Spring Cloud Gateway)</span><span class="v">A boolean matching rule on an incoming HTTP request (Path, Method, Host, Header) that decides which route handles it.</span></div>
  <div class="kv"><span class="k">GlobalFilter vs. GatewayFilter</span><span class="v">GlobalFilter runs on every routed request (auth, logging); GatewayFilter attaches to specific routes (StripPrefix, RequestRateLimiter).</span></div>
  <div class="kv"><span class="k">WebFlux vs. WebMVC Starter</span><span class="v">Spring Cloud Gateway&#39;s two server engines: non-blocking Netty (<code>webflux</code>) versus servlet container (<code>webmvc</code>, great with Java 21 virtual threads).</span></div>
  <div class="kv"><span class="k">Hop-by-Hop Headers</span><span class="v">HTTP headers valid only for one transport link (<code>Connection</code>, <code>Keep-Alive</code>, <code>Proxy-Authorization</code>, <code>Transfer-Encoding</code>) that proxies must strip before forwarding.</span></div>
  <div class="kv"><span class="k">Event Loop Blocking</span><span class="v">Running synchronous CPU-heavy work on Node.js&#39;s single main thread (or blocking I/O on Netty&#39;s event loop), freezing latency across every route on the gateway.</span></div>
  <div class="kv"><span class="k">Two-Layer Pattern</span><span class="v">Placing a dedicated infrastructure proxy (Kong/Nginx) at Layer 1 for perimeter rules and a thin in-stack BFF/domain router at Layer 2 for business orchestration.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li><strong>Spring Cloud Gateway</strong> is a strong, production-grade choice when your entire team is Java/Spring-first and wants native Spring Security, Redis rate limiting, Resilience4j, and Service Discovery — choose <code>webflux</code> only if every filter is strictly non-blocking, or <code>webmvc</code> (with Java 21 virtual threads) for imperative servlet stacks.</li>
  <li><strong>Never adopt <code>express-gateway</code></strong> in production: its official repository explicitly warns that the project is no longer maintained, creating unacceptable security debt at your public edge.</li>
  <li><strong>A 40-line DIY Node.js proxy hides a deep production iceberg:</strong> synchronous event-loop blocking (measured ~9× latency jump on <code>/health</code> in Demo 2), missing upstream timeouts, unbounded RAM buffering, hop-by-hop/header spoofing leaks, and broken in-memory rate limits across multiple replicas (2× bypass in Demo 3B).</li>
  <li><strong>In-stack custom code DOES shine</strong> at Layer 2 for <strong>BFF aggregation</strong> and <strong>domain-specific routing</strong> (like task-to-model AI routing with auth-error circuit breakers and cost caps on <code>cuongthai.com</code>).</li>
  <li><strong>Pair the right layers:</strong> let Kong 3.9 OSS or Nginx handle universal perimeter enforcement declaratively, and keep your Node.js or Spring Boot code focused on product logic and thin orchestration.</li>
</ul>

<a class="link-card" href="https://docs.spring.io/spring-cloud-gateway/reference/" target="_blank" rel="noopener">
  <span class="lc-ico">🍃</span>
  <span class="lc-body"><span class="lc-title">Spring Cloud Gateway Reference Documentation</span><span class="lc-sub">Official guide covering both WebFlux and WebMVC starters, Route Predicates, GlobalFilter/GatewayFilter, and Redis RequestRateLimiter.</span></span>
</a>
<a class="link-card" href="https://github.com/ExpressGateway/express-gateway" target="_blank" rel="noopener">
  <span class="lc-ico">⚠️</span>
  <span class="lc-body"><span class="lc-title">ExpressGateway/express-gateway on GitHub</span><span class="lc-sub">Verify the official "no longer maintained" notice directly before trusting outdated Node.js gateway tutorials.</span></span>
</a>
<a class="link-card" href="https://developer.konghq.com/gateway/db-less-mode/" target="_blank" rel="noopener">
  <span class="lc-ico">🦍</span>
  <span class="lc-body"><span class="lc-title">Kong Gateway DB-less &amp; Declarative Configuration</span><span class="lc-sub">Compare declarative perimeter plugins in Kong against writing proxy boilerplate by hand.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">🟢</span>
  <span class="lc-body"><span class="lc-title">Node.js Official API Documentation</span><span class="lc-sub">Reference for node:http streaming, request timeouts, AbortSignal, and keeping the event loop non-blocking.</span></span>
</a>
<a class="link-card" href="https://api-security.owasp.org/editions/2023/en/0x11-t10" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">OWASP API Security Top 10 (2023)</span><span class="lc-sub">Covers Unrestricted Resource Consumption (API4) and Security Misconfiguration (API8) relevant to custom gateways.</span></span>
</a>
<a class="link-card" href="https://engineering.fb.com/2021/10/05/networking-traffic/outage-details/" target="_blank" rel="noopener">
  <span class="lc-ico">🔥</span>
  <span class="lc-body"><span class="lc-title">Meta Engineering: More Details About the October 4 Outage</span><span class="lc-sub">Official postmortem illustrating how one bad edge/network config change with a broken guardrail takes down every service behind it.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 7 · Bài 7.3 · Chọn gateway nào</span>
<h2>Gateway trong chính stack của bạn: Spring Cloud Gateway, vì sao express-gateway đã ngừng, và tự viết bằng Node.js thì tới đâu</h2>
<p class="lead">Ở <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-7-1-kong-vs-nginx">Bài 7.1</a> bạn đã so Kong tự chạy với Nginx thuần, và ở <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-7-2-cloud">Bài 7.2</a> bạn đã mổ xẻ gateway có sẵn trên cloud (AWS API Gateway và Google Apigee). Còn một họ thứ ba mà hầu như đội backend nào cũng từng nghĩ tới: <strong>dựng API Gateway ngay trong chính ngôn ngữ mà đội đang viết hằng ngày</strong> — Java với <strong>Spring Cloud Gateway</strong>, hoặc JavaScript/TypeScript với <strong>Node.js</strong>. Trong bài này, bạn sẽ nắm rõ khi nào đội thuần Java thật sự thắng lớn với Spring Cloud Gateway (cả hai bản WebFlux và WebMVC), vì sao <code>express-gateway</code> không còn là lựa chọn cho production, tự viết gateway bằng Node.js sẽ gãy ở đâu dưới tải thật (chứng minh bằng ba thực nghiệm Node.js chạy thật ngay trên máy), và ranh giới rõ ràng giữa viết một cổng nghiệp vụ/BFF mỏng trong stack của mình so với đặt Kong 3.9 OSS ở cửa trước.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/spring-boot/learn?lessonSlug=sb-4-4-dispatcher-servlet">Spring Boot 4.4 (DispatcherServlet, filter và interceptor)</a>, <a href="/courses/spring-boot/learn?lessonSlug=sb-9-1-security-filter-chain">Spring Boot 9.1 (Chuỗi filter của Spring Security)</a>, <a href="/courses/spring-boot/learn?lessonSlug=sb-9-4-jwt-filter">Spring Boot 9.4 (Kiểm JWT trên mọi request)</a>, <a href="/courses/nodejs/learn?lessonSlug=nodejs-2-4-chan-event-loop">Node.js 2.4 (Chặn event loop: đo bằng số thật)</a>, <a href="/courses/nodejs/learn?lessonSlug=nodejs-3-3-stream">Node.js 3.3 (Stream với file 348 MB)</a>, <a href="/courses/nodejs/learn?lessonSlug=nodejs-5-3-middleware">Node.js 5.3 (Middleware Express)</a> và <a href="/courses/nodejs/learn?lessonSlug=nodejs-12-4-nguyen-tu-rate-limit-lock">Node.js 12.4 (Giới hạn tần suất nguyên tử bằng Redis)</a>: bạn đã biết chuỗi filter của Spring, event loop (vòng lặp sự kiện) của Node, stream và bộ đếm Redis hoạt động ra sao ở tầng ứng dụng. Bài này KHÔNG giảng lại các nền tảng đó — mà áp chúng thẳng vào <strong>việc chọn, vận hành và vạch ranh giới cho API Gateway viết trong chính stack của bạn</strong>.</p></div>

<h3>1. Gateway hạ tầng so với gateway trong chính stack: vì sao đội dev rất hay muốn gom về một ngôn ngữ</h3>
<p>Quay lại hình ảnh quen thuộc — toà nhà văn phòng nhiều công ty:</p>
<ul>
  <li><strong>Gateway hạ tầng (Infrastructure Gateway — như Kong, Nginx, AWS API Gateway)</strong> giống như thuê một <strong>đội lễ tân và bảo vệ chuyên nghiệp của toà nhà</strong>. Họ dùng quy trình riêng (OpenResty/Lua, tệp YAML/decK, hoặc AWS SAM), xử lý cửa xoay và sổ khách cực nhanh, và không đụng vào giấy tờ nghiệp vụ bên trong công ty bạn.</li>
  <li><strong>Gateway trong chính stack (In-stack Gateway — như Spring Cloud Gateway hoặc tự viết bằng Node.js)</strong> giống như cử <strong>hai kỹ sư ngay trong công ty bạn ra trực quầy lễ tân</strong>. Điểm sướng thấy ngay lập tức: cả đội nói cùng một ngôn ngữ, dùng chung quy tắc Git, bật chung trình gỡ lỗi (debugger), dùng lại chung thư viện xác thực và kiểm tra dữ liệu. Nhưng cái giá ẩn cũng thật không kém: chính kỹ sư làm tính năng của bạn giờ phải lo vá lỗ hổng quầy lễ tân, giữ cửa xoay không kẹt, và chống sập khi khách đổ tới đông.</li>
</ul>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Gateway hạ tầng (Kong / Nginx)</span><span class="lz-v"><strong>Nhân C / OpenResty / LuaJIT:</strong> độ trễ cộng thêm rất thấp, ít ngốn RAM, thiết kế chuyên biệt làm reverse proxy (proxy ngược) và chạy plugin. Đội phải học thêm YAML khai báo / decK và vận hành một thành phần ngoài ngôn ngữ ứng dụng.</span></div>
  <div class="lz-layer"><span class="lz-k">Spring Cloud Gateway (Java / JVM)</span><span class="lz-v"><strong>Gateway chính chủ hệ sinh thái Spring:</strong> cấu hình route và filter bằng YAML hoặc Java; ăn khớp sẵn Spring Security, bộ đếm Redis, Resilience4j, Micrometer và Service Discovery (Eureka/Kubernetes). Tốn RAM nền JVM hơn và khởi động chậm hơn Nginx/Kong.</span></div>
  <div class="lz-layer"><span class="lz-k">Tự viết bằng Node.js / BFF mỏng</span><span class="lz-v"><strong>Linh hoạt tối đa bằng TypeScript/JavaScript:</strong> dựng bản chạy thử 40 dòng hoặc bộ định tuyến đặc thù nghiệp vụ cực nhanh. Rất khó gia cố thành API Gateway hoàn chỉnh mà không tự viết lại timeout, giới hạn stream, lọc header và bộ đếm Redis đa node.</span></div>
</div>

<h3>2. Khi đội chỉ có Java: Spring Cloud Gateway (WebFlux so với WebMVC)</h3>
<p>Hãy tưởng tượng một dự án thật khi bạn đi thực tập hoặc vào làm ở công ty outsourcing (chẳng hạn dự án ngân hàng hay bảo hiểm): <strong>toàn bộ lập trình viên backend đều viết Java và Spring Boot</strong>, không có đội hạ tầng (Platform/DevOps) riêng để viết plugin Lua cho Kong, và cả 12 microservice đã dùng chung Spring Security OAuth2 Resource Server, Spring Boot Actuator, chỉ số Micrometer và Service Discovery (phát hiện dịch vụ tự động qua Eureka hoặc Kubernetes). Nếu ép đội đó cài Kong, mỗi lần muốn thêm một quy tắc đổi token hay gắn header nghiệp vụ, họ phải học thêm một ngôn ngữ và quy trình hoàn toàn khác.</p>

<p>Đó chính là mảnh đất mà <strong>Spring Cloud Gateway</strong> sinh ra để giải quyết. Theo tài liệu chính thức của Spring Cloud Gateway (bản 5.1.1), Spring cung cấp <strong>hai gói khởi động (starter) máy chủ tách biệt</strong> để đội chọn đúng mô hình xử lý đồng thời:</p>
<ul>
  <li><strong><code>spring-cloud-starter-gateway-server-webflux</code> (Reactive — lập trình phản ứng trên Netty):</strong> động cơ phi chặn (non-blocking) chạy theo vòng lặp sự kiện (event loop) của Netty. Chỉ cần vài luồng (thread) Netty là giữ được hàng nghìn kết nối HTTP đi qua cùng lúc với chi phí luồng rất nhỏ — cực hợp khi mọi bộ lọc (filter) đều phi chặn hoàn toàn (Reactive Redis, kiểm JWT phi chặn, <code>WebClient</code>).</li>
  <li><strong><code>spring-cloud-starter-gateway-server-webmvc</code> (Servlet — truyền thống trên Tomcat/Jetty):</strong> động cơ chạy trên nền Servlet quen thuộc bằng hàm định tuyến của Spring MVC (<code>RouterFunctions</code>). Nó kết hợp rất mượt với <strong>Virtual Threads (luồng ảo) của Java 21</strong> và các đội có sẵn thư viện bảo mật/quan sát theo kiểu Servlet — giúp đọc dấu vết lỗi (stack trace) dễ hơn nhiều so với chuỗi bất đồng bộ <code>Mono</code>/<code>Flux</code>.</li>
</ul>

<table>
  <thead>
    <tr><th>Tiêu chí</th><th>Gói Server WebFlux</th><th>Gói Server WebMVC</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Tên starter thật</strong></td><td><code>spring-cloud-starter-gateway-server-webflux</code></td><td><code>spring-cloud-starter-gateway-server-webmvc</code></td></tr>
    <tr><td><strong>Máy chủ bên dưới</strong></td><td>Netty (vòng lặp sự kiện phi chặn)</td><td>Servlet container (Tomcat/Jetty; hợp với Java 21 Virtual Threads)</td></tr>
    <tr><td><strong>Cách viết filter tuỳ biến</strong></td><td>Reactive (<code>Mono&lt;Void&gt;</code>, <code>ServerWebExchange</code>)</td><td>Tuần tự kiểu Servlet (<code>HandlerFilterFunction</code>, <code>ServerRequest</code>)</td></tr>
    <tr><td><strong>Cạm bẫy lớn nhất</strong></td><td>Gọi bất kỳ hàm chặn I/O nào (JDBC, <code>RestTemplate</code>) sẽ khoá cứng event loop Netty của CẢ cổng</td><td>Nếu không bật Virtual Threads, upstream chậm dễ làm cạn bể luồng hệ điều hành (OS thread pool)</td></tr>
    <tr><td><strong>Hợp nhất với ai</strong></td><td>Đội Java tải đồng thời cao, đã rành Project Reactor / WebFlux</td><td>Đội Spring MVC phổ thông chạy Java 21, ưu tiên mã dễ đọc và gỡ lỗi nhanh</td></tr>
  </tbody>
</table>

<h4>Bên trong Spring Cloud Gateway: Route = ID + URI + Predicate + Filter</h4>
<p>Mọi tuyến đường (route) trong Spring Cloud Gateway đều đi theo bốn mảnh ghép rất gọn: <strong>ID</strong> (tên định danh duy nhất), <strong>URI</strong> đích (như <code>http://rooms-service:4001</code> hoặc <code>lb://BOOKINGS-SERVICE</code> qua bộ cân bằng tải nội bộ), danh sách <strong>Predicate (điều kiện khớp)</strong> kiểm tra đường dẫn, method HTTP, host, header hoặc khung giờ, và chuỗi <strong>Filter (bộ lọc)</strong> chia làm hai loại: <strong><code>GlobalFilter</code></strong> (chạy cho mọi request khớp route, ví dụ kiểm vé và ghi log) và <strong><code>GatewayFilter</code></strong> (gắn riêng từng route, ví dụ <code>StripPrefix</code> cắt tiền tố hay <code>RequestRateLimiter</code> giới hạn lượt gọi). Chuỗi filter bọc quanh lệnh gọi upstream như củ hành nhiều lớp: pha <strong>Pre (tiền xử lý)</strong> chạy trước khi chuyển tiếp; pha <strong>Post (hậu xử lý)</strong> chạy trên đường trả kết quả về.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1 — Khớp</span><span class="lz-t">Route Predicate Handler</span><span class="lz-d">So khớp các điều kiện (<code>Path</code>, <code>Method</code>, <code>Header</code>, <code>Host</code>). Không khớp cái nào thì trả <code>404</code> ngay, không chạm service phía sau.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2 — Pre</span><span class="lz-t">GlobalFilter &amp; GatewayFilter (Pre)</span><span class="lz-d">Chạy theo thứ tự: kiểm JWT, xoá header giả <code>X-User-*</code>, kiểm <code>RequestRateLimiter</code> trên Redis, cắt tiền tố <code>StripPrefix=1</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3 — Chuyển tiếp</span><span class="lz-t">Gọi Upstream HTTP</span><span class="lz-d">Đẩy request đã làm sạch xuống microservice đích (kèm timeout / cầu dao Resilience4j nếu có bật).</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4 — Post</span><span class="lz-t">Post-Filter &amp; Chỉ số</span><span class="lz-d">Gắn thêm header trả về (độ trễ, bảo mật), ghi đồng hồ đo Micrometer rồi trả HTTP response cho client.</span></div>
</div>

<h4>Mẫu cấu hình Spring Cloud Gateway và GlobalFilter (minh hoạ)</h4>
<p><em>(Đoạn YAML và Java Spring Cloud Gateway này không chạy trên máy soạn — cần dự án Maven/Gradle chạy Spring Cloud Gateway thật; hành vi tương đương trọn vẹn của chuỗi Predicate + GlobalFilter + GatewayFilter đã được chạy thật ở Demo 1 ngay bên dưới.)</em></p>

<pre><code class="language-yaml"><span class="tok-comment"># application.yml — Spring Cloud Gateway (minh hoạ, chưa chạy trên máy soạn)</span>
spring:
  cloud:
    gateway:
      server:
        webflux:
          routes:
            - id: labflow-rooms
              uri: http://rooms-service:4001
              predicates:
                - Path=/api/rooms/**
                - Method=GET
              filters:
                - StripPrefix=1
                - AddResponseHeader=X-Gateway-Stack, spring-cloud-gateway
            - id: labflow-bookings
              uri: http://bookings-service:8081
              predicates:
                - Path=/api/bookings/**
                - Method=GET,POST
              filters:
                - StripPrefix=1
                - name: RequestRateLimiter
                  args:
                    redis-rate-limiter.replenishRate: 2
                    redis-rate-limiter.burstCapacity: 2
                    key-resolver: "#{@userOrIpKeyResolver}"</code></pre>

<p><strong>Bean <code>KeyResolver</code> bắt buộc đi kèm <code>RequestRateLimiter</code>:</strong> Mặc định, Spring Cloud Gateway lấy khoá giới hạn lượt gọi bằng <code>PrincipalNameKeyResolver</code> và bật sẵn <code>denyEmptyKey=true</code>. Nếu thiếu bean <code>KeyResolver</code> tuỳ biến (và request không có <code>Principal</code> từ Spring Security), khoá trả về sẽ rỗng khiến cổng từ chối thẳng tay mọi request vào <code>/api/bookings/**</code> bằng mã <strong><code>403 Forbidden</code></strong>. Vì vậy, luôn khai báo thêm một <code>@Bean KeyResolver</code> (nối vào YAML qua <code>key-resolver: "#{@userOrIpKeyResolver}"</code>) — ví dụ lấy khoá từ header <code>X-User-Id</code> đã được <code>GlobalFilter</code> xác minh ở pha Pre, hoặc rơi về địa chỉ IP của client:</p>

<pre><code class="language-java"><span class="tok-comment">// RateLimitConfig.java — Bean KeyResolver bắt buộc cho RequestRateLimiter</span>
<span class="tok-comment">// Nếu thiếu (và không có Spring Security Principal), mặc định denyEmptyKey=true sẽ trả 403 Forbidden</span>
@Configuration
public class RateLimitConfig {
  @Bean
  public KeyResolver userOrIpKeyResolver() {
    return exchange -&gt; {
      String userId = exchange.getRequest().getHeaders().getFirst("X-User-Id");
      if (userId != null &amp;&amp; !userId.isBlank()) {
        return Mono.just(userId);
      }
      String ip = exchange.getRequest().getRemoteAddress() != null
          ? exchange.getRequest().getRemoteAddress().getAddress().getHostAddress()
          : "unknown";
      return Mono.just(ip);
    };
  }
}</code></pre>

<pre><code class="language-java"><span class="tok-comment">// AuthHeaderSanitizerFilter.java — GlobalFilter (Pre + beforeCommit) trên Spring Cloud Gateway WebFlux</span>
<span class="tok-comment">// (chỉ để minh hoạ — không biên dịch/chạy trên máy soạn)</span>
@Component
public class AuthHeaderSanitizerFilter implements GlobalFilter, Ordered {
  @Override
  public Mono&lt;Void&gt; filter(ServerWebExchange exchange, GatewayFilterChain chain) {
    <span class="tok-comment">// Pha PRE (order = -10): xoá mọi header danh tính client gửi lén trước khi bơm thông tin đã xác minh</span>
    ServerHttpRequest cleaned = exchange.getRequest().mutate()
        .headers(h -&gt; {
          h.remove("X-User-Id");
          h.remove("X-User-Role");
        })
        .header("X-User-Id", "student-khanh")
        .header("X-User-Role", "student")
        .build();

    long started = System.nanoTime();
    <span class="tok-comment">// Đăng ký beforeCommit TRƯỚC chain.filter(...): vì getOrder() = -10, nếu dùng .then(...) ở pha Post</span>
    <span class="tok-comment">// thì đoạn mã sẽ chạy SAU NettyWriteResponseFilter (order -1) khi response đã commit ra mạng,</span>
    <span class="tok-comment">// khiến headers trở thành read-only và ném UnsupportedOperationException.</span>
    exchange.getResponse().beforeCommit(() -&gt; {
      long ms = (System.nanoTime() - started) / 1_000_000;
      exchange.getResponse().getHeaders().add("X-Gateway-Latency-Ms", String.valueOf(ms));
      return Mono.empty();
    });

    return chain.filter(exchange.mutate().request(cleaned).build());
  }

  @Override
  public int getOrder() { return -10; }
}</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Bẫy 1 — gọi JDBC chặn luồng, <code>RestTemplate</code> hay đọc tệp/mã hoá đồng bộ bên trong filter của Spring Cloud Gateway WebFlux.</strong> Netty cố tình chỉ tạo rất ít luồng vòng lặp sự kiện (thường xấp xỉ số nhân CPU). Nếu một lập trình viên gọi truy vấn PostgreSQL đồng bộ ngay trong <code>GlobalFilter</code> của WebFlux để kiểm tra quyền và câu SQL đó mất 200 ms, chỉ cần 8 request tới cùng lúc là <strong>đóng băng toàn bộ mọi route trên cổng</strong> — kể cả route kiểm tra sức khoẻ <code>/health</code>! Cách tránh: trên WebFlux, tuyệt đối chỉ dùng thư viện phi chặn (<code>WebClient</code>, Reactive Redis, cache JWKS trong RAM) — còn nếu đội quen viết mã tuần tự với thư viện Servlet, hãy chọn starter <code>webmvc</code> đi kèm Virtual Threads của Java 21.</p></div>

<p><strong>Nếu đội bạn vừa có Java vừa có Node.js, hoặc chỉ có một VPS 6 GB RAM thì sao?</strong> Đừng quên cái giá của JVM: ngay cả lúc vắng khách, một bản Spring Cloud Gateway vẫn ăn nhiều RAM nền hơn Nginx thuần và khởi động chậm hơn tiến trình C/OpenResty. Hơn nữa, mỗi khi Spring Framework hoặc Netty ra bản vá lỗ hổng bảo mật (CVE), chính đội Java phải build lại, chạy test lại và deploy lại tệp JAR cổng vào — thay vì chỉ kéo ảnh container proxy mới về.</p>

<h4>Demo 1 (chạy thử từng bước trên máy bạn) — Nhìn tận mắt chuỗi Predicate + Pre/Post Filter</h4>
<p>Tệp <code>chay/api-gateway-7-3-spring-node/01-chuoi-filter-spring-cloud-gateway.mjs</code> bật hai service giả LabFlow chạy thật trên máy cục bộ (<code>rooms-service-node</code> ở cổng <code>:21421</code> và <code>bookings-service-spring</code> ở cổng <code>:21422</code>) đứng sau một gateway mini kiểu chuỗi filter Spring ở cổng <code>:21420</code>. Mỗi request đi đúng thứ tự: khớp Predicate → <code>Pre:GlobalAuthFilter</code> (xoá <code>x-user-role</code> giả) → <code>Pre:RequestRateLimiter</code> → <code>Pre:StripPrefix</code> → gọi Upstream → <code>Post:AddResponseHeader</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Trích từ chay/api-gateway-7-3-spring-node/01-chuoi-filter-spring-cloud-gateway.mjs</span>
const route = routes.find((r) =&gt; r.predicates.every((p) =&gt; p(req)));
if (!route) {
  res.writeHead(404, { &#39;content-type&#39;: &#39;application/json&#39; });
  res.end(JSON.stringify({ error: &#39;No matching route predicate&#39; }));
  return;
}
<span class="tok-comment">// Pre:StripPrefix=1 biến /api/rooms/list thành /rooms/list</span>
const segments = req.url.split(&#39;/&#39;).filter(Boolean);
const rewrittenPath = &#39;/&#39; + segments.slice(route.stripPrefix).join(&#39;/&#39;);</code></pre>

<p>Gõ lệnh chạy trên máy bạn:</p>
<pre><code class="language-bash">node chay/api-gateway-7-3-spring-node/01-chuoi-filter-spring-cloud-gateway.mjs</code></pre>

<p>Output chạy thật trên máy soạn (macOS arm64, Node v26.8.1 — máy bạn sẽ cho cùng logic, chỉ khác chi tiết thời gian):</p>
<div class="out">=== Demo 1: Mo hinh Route = Predicate + GlobalFilter + GatewayFilter (Spring Cloud Gateway) ===
[1] GET /api/rooms/list -&gt; HTTP 200 | upstreamPath=/rooms/list | user=student-khanh (student)
    trace: MatchRoute(labflow-rooms) -&gt; Pre:GlobalAuthFilter -&gt; Pre:RequestRateLimiter -&gt; Pre:StripPrefix(/api/rooms/list-&gt;/rooms/list) -&gt; Post:AddResponseHeader
[2] POST /api/bookings/create (no token, spoofed admin) -&gt; HTTP 401 | Unauthorized: invalid or missing Bearer token
[3] POST /api/bookings/create (student token + spoofed admin) -&gt; HTTP 201 | upstreamSawRole=student | remaining=1
[4] DELETE /api/rooms/list (predicate mismatch) -&gt; HTTP 404 | No matching route predicate
[5] RateLimit /api/bookings/** -&gt; call#2 HTTP 201 (rem=0) | call#3 HTTP 429 (Retry-After=60s)
Upstream hit counts: rooms=1, bookings=2 (401/404/429 never touched upstreams)</div>

<p>Đọc kỹ dòng cuối cùng: ta bắn tổng cộng 6 request (có cả giả mạo quyền admin, sai method HTTP, và vượt hạn mức), nhưng <code>rooms-service</code> chỉ nhận đúng <code>1</code> lượt và <code>bookings-service</code> chỉ nhận đúng <code>2</code> lượt. Mọi request bị từ chối (<code>401</code>, <code>404</code>, <code>429</code>) đều bị chặn gọn ngay tại chuỗi filter của gateway mà không tốn một giọt CPU nào của microservice phía sau.</p>

<h3>3. Hệ sinh thái Node.js: vì sao <code>express-gateway</code> đã ngừng — và tuyệt đối đừng chọn nó</h3>
<p>Nếu bạn theo hướng Node.js/Express và gõ Google cụm từ <em>"Node.js API Gateway"</em>, rất nhiều bài blog cũ hoặc câu trả lời cũ vẫn gợi ý <strong><code>express-gateway</code></strong>. Trước khi cài gói đó vào đồ án nhóm hay dự án thực tập, hãy mở trang GitHub chính thức của nó (<code>ExpressGateway/express-gateway</code>): ngay đầu tệp README đã treo cảnh báo rõ ràng <strong><code>"This Project is no longer maintained"</code></strong> (dự án này không còn được duy trì nữa).</p>

<p>Vì sao một dự án gateway từng khá nổi trên Express lại hụt hơi, trong khi Nginx/Kong và Spring Cloud Gateway vẫn sống khoẻ? Có ba nguyên nhân cốt lõi:</p>
<ol>
  <li><strong>Express vốn là framework viết ứng dụng web, không phải bộ máy reverse proxy chuyên dụng:</strong> Express rất tiện cho controller trả JSON và middleware nghiệp vụ, nhưng không được tối ưu từ gốc cho việc luân chuyển luồng dữ liệu lớn (streaming), ghép kênh HTTP/2 hay đứng đầu sóng ngọn gió chịu tải tấn công trực tiếp từ Internet.</li>
  <li><strong>Thiếu đội ngũ toàn thời gian vá bảo mật:</strong> API Gateway là cánh cửa đầu tiên hứng mọi gói tin từ ngoài Internet. Mỗi khi có lỗ hổng phân tích gói HTTP (HTTP request smuggling) hay lỗ hổng từ thư viện npm con (transitive dependency), gateway phải có bản vá kịp thời. Một dự án ngừng bảo trì đồng nghĩa cả cây thư viện đóng băng và tích tụ lỗ hổng chưa vá.</li>
  <li><strong>Cộng đồng Node.js tách hẳn thành hai nhánh hợp lý hơn:</strong> Việc gác cổng thuần tuý (TLS, chia route, kiểm vé, giới hạn lượt gọi) được giao cho hạ tầng chuyên dụng như Nginx, Kong, Envoy hay AWS API Gateway. Còn phần cần viết bằng Node.js (như gộp dữ liệu cho từng màn hình) được tách thành <strong>dịch vụ BFF mỏng</strong> viết bằng Express, NestJS hoặc Fastify (kèm plugin proxy nhẹ như <code>@fastify/http-proxy</code>) đứng <em>sau</em> lớp Nginx/Kong — không ai bắt một gói npm đã ngừng bảo trì đứng gác cửa nữa.</li>
</ol>

<div class="pitfall co-tieu-de"><p><strong>Bẫy 2 — cài <code>express-gateway</code> vì thấy bài hướng dẫn cũ năm 2019 hoặc đoạn mã AI gợi ý.</strong> Đặt một thư viện đã tuyên bố ngừng bảo trì ngay cửa ngõ công khai của hệ thống là lỗi cấu hình bảo mật nghiêm trọng (<code>OWASP API8:2023 Security Misconfiguration</code>): khi lỗ hổng bảo mật xuất hiện trong các gói phụ thuộc cũ bên dưới, sẽ không còn ai phát hành bản vá. Luôn kiểm tra tình trạng duy trì và lịch phát hành gần nhất trước khi chọn bất kỳ thành phần bảo mật nào.</p></div>

<h3>4. Tự viết gateway bằng Node.js thì tới đâu? Tảng băng chìm dưới đoạn proxy 40 dòng</h3>
<p>Lập trình viên Node.js nào cũng từng có chung một suy nghĩ ít nhất một lần: <em>"Cần gì cài Kong hay Spring Cloud Gateway cho rườm rà? Dùng <code>node:http</code> hoặc <code>http-proxy-middleware</code>, mình tự viết cái API Gateway có 40 dòng TypeScript trong một buổi chiều là chạy!"</em></p>

<p>Tuần đầu tiên của đồ án sinh viên, đoạn gateway 40 dòng đó trông rất tuyệt: nhận <code>/api/rooms</code> thì chuyển sang cổng 4001, kiểm JWT, trả JSON ngon lành. Cái bẫy nằm ở chỗ <strong>chuyển tiếp luồng chạy êm (happy path) chỉ là phần nổi của tảng băng</strong>. Ngay khi người dùng thật, backend chậm, tệp tải lên lớn hoặc kẻ quét lỗi chạm vào cổng, bốn tầng chìm khó nhằn của production sẽ ập tới cùng lúc:</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Phần nổi (Tuần 1 — 40 dòng)</div><div class="lz-nsub">Khớp tiền tố đường dẫn + kiểm JWT + gọi <code>http.request()</code>. Chạy mượt trên <code>localhost</code> khi chỉ có mình bạn bấm thử.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Bán kính nổ của Event Loop (vòng lặp sự kiện)</div><div class="lz-nsub">Node.js chạy JavaScript trên MỘT event loop duy nhất. Một phép xử lý CPU đồng bộ (mã hoá, phân tích JSON khổng lồ, biểu thức chính quy chậm) ở MỘT route sẽ làm đóng băng độ trễ của MỌI microservice khác đứng sau cổng.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Stream, Áp lực ngược (Backpressure) và Timeout</div><div class="lz-nsub">Gom cả phần thân (body) request vào RAM rất dễ làm tràn bộ nhớ chết tiến trình (OOM <code>exit 137</code>). Quên đặt timeout gọi upstream khiến socket treo mãi mỗi khi một service phía sau đơ.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Vệ sinh header HTTP (Hop-by-Hop và Giả mạo header)</div><div class="lz-nsub">Chép nguyên <code>...req.headers</code> sẽ làm rò các header chỉ dành cho từng chặng kết nối (<code>connection</code>, <code>proxy-authorization</code>, <code>transfer-encoding</code>) và mở cửa cho kẻ xấu tự bơm <code>X-User-Role: superadmin</code> hay <code>X-Forwarded-For</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Chạy nhiều node, nạp lại không rớt và phình tính năng</div><div class="lz-nsub">Vừa nhân đôi lên 2 bản sao để chống chết đơn lẻ là bộ đếm <code>Map</code> trong RAM bị vượt gấp đôi. Lúc bạn tự viết thêm Redis, cầu dao, đổi route không rớt kết nối, chỉ số Prometheus và tự vá CVE — bạn đang tốn công xây lại một bản Kong kém ổn định hơn.</div></div></div>
</div>

<h4>Demo 2 (chạy thử từng bước trên máy bạn) — Chứng minh 3 cái bẫy chết người của Node.js Gateway tự viết</h4>
<p>Tệp <code>chay/api-gateway-7-3-spring-node/02-tu-viet-node-gateway-3-bay.mjs</code> đặt một <strong>Gateway tự viết ngây thơ 40 dòng</strong> (<code>:21425</code>) cạnh một <strong>Gateway đã gia cố</strong> (<code>:21426</code>) trước cùng một upstream giả (<code>:21424</code>), rồi đánh cả hai bằng ba kịch bản hỏng hóc thật:</p>
<ul>
  <li><strong>Bẫy A (Chặn Event Loop):</strong> Bắn 2 request vào <code>/heavy-check</code> cùng lúc với 4 request <code>/health</code> vô tội. Bản ngây thơ gọi hàm đồng bộ <code>crypto.pbkdf2Sync</code> ngay trên event loop; bản gia cố dùng <code>crypto.pbkdf2</code> bất đồng bộ chạy trên bể luồng nền (libuv threadpool).</li>
  <li><strong>Bẫy B (Thiếu timeout và gom toàn bộ body vào RAM):</strong> Gọi <code>/hang</code> (upstream ngủ 2,5 giây) và gửi body 20 KB vượt trần 8 KB. Bản ngây thơ treo luôn không trả timeout và nuốt trọn 20 KB vào RAM; bản gia cố cắt <code>/hang</code> trả <code>504</code> sau 250 ms và ngắt ngay luồng stream khi vừa vượt 8 KB bằng mã <code>413 Payload Too Large</code>.</li>
  <li><strong>Bẫy C (Giả mạo header và rò hop-by-hop header):</strong> Gửi lén <code>x-user-role: superadmin</code> và <code>proxy-authorization</code>. Bản ngây thơ chép nguyên <code>...req.headers</code> xuống upstream; bản gia cố lọc sạch mọi header hop-by-hop và <code>x-user-*</code> trước khi chuyển tiếp.</li>
</ul>

<pre><code class="language-javascript"><span class="tok-comment">// Trích từ chay/api-gateway-7-3-spring-node/02-tu-viet-node-gateway-3-bay.mjs</span>
<span class="tok-comment">// Bản gia cố: lọc hop-by-hop và header giả mạo, chỉ bơm danh tính đã xác minh</span>
const cleanHeaders = {};
for (const [k, v] of Object.entries(req.headers)) {
  const low = k.toLowerCase();
  if (HOP_BY_HOP.has(low) || low.startsWith(&#39;x-user-&#39;) || low === &#39;host&#39;) continue;
  cleanHeaders[k] = v;
}
cleanHeaders[&#39;x-user-role&#39;] = &#39;student&#39;; <span class="tok-comment">// chỉ gắn quyền gateway đã kiểm chứng</span></code></pre>

<p>Chạy thật trên máy bạn:</p>
<pre><code class="language-bash">node chay/api-gateway-7-3-spring-node/02-tu-viet-node-gateway-3-bay.mjs</code></pre>

<p>Output đo thật trên máy soạn (macOS arm64, Node v26.8.1 — một lần chạy; máy bạn sẽ ra con số mili-giây khác nhau nhưng cùng tỉ lệ chênh lệch):</p>
<div class="out">=== Demo 2: 3 bay chet nguoi khi tu viet Node.js Gateway ===
[Trap A - Naive GW] /health latencies while /heavy-check runs: [40.8, 41.1, 41.3, 41.5] ms (max=41.5ms)
[Trap A - Hardened GW] /health latencies while /heavy-check runs: [3.6, 4.1, 4.1, 4.7] ms (max=4.7ms)
[Trap B1 - Naive GW] /hang -&gt; gateway NEVER timed out (client aborted at 400ms: TimeoutError)
[Trap B1 - Hardened GW] /hang -&gt; HTTP 504 in 253ms | Gateway Timeout (upstream &gt; 250ms)
[Trap B2 - Payload 20KB] Naive GW -&gt; HTTP 200 (buffered 20480B) | Hardened GW -&gt; HTTP 413 (Payload Too Large (&gt; 8192 bytes))
[Trap C - Naive GW] upstream received x-user-role=superadmin | proxy-authorization=Basic bGVha2VkLXNlY3JldA==
[Trap C - Hardened GW] upstream received x-user-role=student | proxy-authorization=null</div>

<p>Nhìn kỹ những con số đo thật từ một lần chạy này: trên bản ngây thơ, route <code>/health</code> không hề dính dáng gì vẫn bị vọt lên <strong>41,5 ms</strong> (chậm gấp gần 9 lần so với mức <strong>4,7 ms</strong> của bản gia cố) chỉ vì một route khác chặn mất vòng lặp sự kiện; <code>/hang</code> treo chết cho tới khi client tự bỏ cuộc; gói 20 KB bị nuốt trọn vào RAM; còn upstream thì tin sái cổ <code>x-user-role=superadmin</code> và nhận luôn chuỗi bí mật <code>proxy-authorization</code> bị rò! Mà đó mới chỉ là viết thêm gần trăm dòng để vá <em>ba</em> cái bẫy — chưa hề có TLS, kiểm tra sức khoẻ chủ động, nạp lại cấu hình không rớt request hay giới hạn lượt gọi phân tán.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy 3 — nhầm giữa "proxy Node.js tự viết chạy ngon với 5 người lúc dev" và "đủ sức làm API Gateway production cho công ty".</strong> Mỗi yêu cầu biên mới thêm vào (cắt luồng upload quá cỡ, timeout từng chặng, vệ sinh hop-by-hop, cầu dao, bộ đếm Redis nhiều node, log kiểm toán, vá bảo mật) sẽ dần biến kỹ sư làm sản phẩm thành người đi duy trì một phần mềm proxy tự chế. Biết điểm dừng là kỹ năng quan trọng của kỹ sư backend.</p></div>

<h3>5. Tự viết trong stack của mình THẬT SỰ thắng ở đâu — và Mô hình Hai Tầng</h3>
<p>Nói vậy có phải là <em>không bao giờ</em> được tự viết lớp định tuyến hay cổng mỏng bằng Node.js hoặc Spring Boot? <strong>Không hề!</strong> Có hai tình huống rất cụ thể mà mã viết trong chính stack của bạn thắng đứt Kong hay Nginx:</p>
<ol>
  <li><strong>Gộp dữ liệu kiểu BFF (Backend-for-Frontend)</strong> (đã học kỹ ở <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-4-4-bff-gop">Bài 4.4</a>): khi một màn hình di động cần gọi song song 4 microservice, định hình lại JSON gọn cho điện thoại và tự xuống cấp nhẹ nhàng nếu một service phụ chậm.</li>
  <li><strong>Cổng định tuyến đặc thù nghiệp vụ (Domain-specific Router):</strong> khi quyết định chọn đích phụ thuộc sâu vào <em>luật nghiệp vụ bên trong thân JSON</em>, chuỗi dự phòng nhiều nhà cung cấp hoặc kế toán chi phí riêng mà plugin có sẵn của Kong OSS không giải quyết trọn vẹn.</li>
</ol>

<div class="note-ct"><p><strong>Tình huống thật ngay trên <code>cuongthai.com</code>:</strong> Trên <code>cuongthai.com</code>, lớp cửa ngoài hứng lưu lượng web là <strong>Nginx thuần</strong> (không tự viết proxy Node.js) chạy trước Next.js và Express trên một VPS 6 GB RAM — vừa nhẹ RAM tránh nguy cơ bị hệ điều hành giết do hết bộ nhớ (<code>exit 137</code>), vừa không phải ôm thêm hạ tầng thừa. Ngược lại, mọi lời gọi AI của hệ thống lại đi qua <strong>một cổng LLM tự viết ngay trong backend</strong>: cổng này giữ bảng ánh xạ <em>việc → model</em> đổi bằng biến môi trường (việc chạy nền dùng model rẻ, việc người dùng đọc trực tiếp dùng model tốt hơn), tự chuyển dự phòng sang cổng khác khi cổng 1 lỗi, bật cầu dao nghỉ 10 phút kèm dò lại mỗi 30 giây nếu gặp lỗi xác thực <code>401</code>/<code>403</code>, và chốt trần token/tiền hai mức theo ngày. Nhét toàn bộ luật nghiệp vụ và trần tiền đó vào cấu hình Nginx hay plugin Kong OSS sẽ rất gượng gạo — viết bằng chính stack backend sau lớp proxy biên mới là dùng đúng công cụ cho đúng việc.</p></div>

<p>Từ đó ta rút ra <strong>Mô hình Hai Tầng (Two-Layer Pattern)</strong> phổ biến nhất ngoài thực tế:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Tầng 1 — Cửa biên</span><span class="lz-t">Kong 3.9 OSS / Nginx / Cloud</span><span class="lz-d">Gánh mọi việc biên phổ quát, nhàm chán nhưng tối quan trọng: TLS, chia tiền tố route, kiểm API key/JWT, giới hạn lượt gọi qua Redis, trần kích thước body, CORS, access log.</span></div>
  <div class="lz-step"><span class="lz-k">Tầng 2 — Trong stack</span><span class="lz-t">BFF hoặc Cổng nghiệp vụ mỏng (Node / Spring)</span><span class="lz-d">Chỉ làm điều phối gắn sát nghiệp vụ: gộp dữ liệu màn hình (BFF), chia tuyến AI theo loại việc, dự phòng nhà cung cấp, hoặc chốt ngân sách riêng.</span></div>
  <div class="lz-step"><span class="lz-k">Tầng 3 — Lõi</span><span class="lz-t">Các Microservice (Node / Spring)</span><span class="lz-d">Các dịch vụ nội bộ (<code>rooms-service</code>, <code>bookings-service</code>) bị khoá mạng, không mở thẳng ra Internet.</span></div>
</div>

<h4>Demo 3 (chạy thử từng bước trên máy bạn) — Chỗ tự viết toả sáng (Demo 3A) so với chỗ vỡ khi mở 2 node (Demo 3B)</h4>
<p>Tệp <code>chay/api-gateway-7-3-spring-node/03-gioi-han-tu-viet-va-bff-mong.mjs</code> cho bạn nhìn thấy cả hai mặt của ranh giới trong cùng một lần chạy:</p>
<ul>
  <li><strong>Demo 3A (Chỗ Node.js tự viết toả sáng):</strong> Một cổng chia tuyến theo việc (<code>:21427</code>) ánh xạ <code>task: "interactive-chat"</code> → <code>model-high-quality</code> và <code>task: "bg-summary"</code> → <code>model-fast-economy</code>. Khi <code>provider-primary</code> trả <code>401</code>, cổng tự ngắt cầu dao nhà cung cấp đó và chuyển mượt sang <code>provider-backup</code> ngay trong cùng lượt gọi — tới lượt gọi thứ 2 nó bỏ qua <code>provider-primary</code> ngay lập tức mà không phí thời gian gọi thử.</li>
  <li><strong>Demo 3B (Chỗ tự viết gãy khi chạy 2 bản sao):</strong> Bật 2 node gateway tự viết giống hệt nhau (<code>:21430</code> và <code>:21431</code>) đặt hạn mức <code>3 req/phút</code>, kèm một máy chủ Redis thật cục bộ (<code>:21432</code> qua <code>ioredis</code>). Bắn luân phiên 6 request chứng minh: dùng <code>Map</code> trong RAM riêng khiến <strong>cả 6/6 request lọt qua (vượt hạn mức gấp đôi)</strong>, còn nối Redis chung (<code>INCR</code>) thì chặn chính xác 3 lọt + 3 dính <code>429</code>.</li>
</ul>

<p><em>Lưu ý để chạy Demo 3 trên máy bạn:</em> Máy soạn dùng tiện ích nội bộ <code>cong-cu/redis-tam.mjs</code> để bật Redis tạm rồi tự tắt. Trên máy cá nhân bạn không có thư mục <code>cong-cu/</code>, chỉ cần bật Redis bằng <code>docker run --rm -p 127.0.0.1:21432:6379 redis:7-alpine</code>, xoá đủ 3 chỗ liên quan trong kịch bản (dòng <code>import { batRedisTam } ...</code>, dòng <code>const redisTmp = await batRedisTam(REDIS_PORT);</code>, và <code>redisTmp.tat(),</code> trong khối <code>finally</code> — nếu quên xoá dòng cuối sẽ báo lỗi <code>ReferenceError: redisTmp is not defined</code> lúc kết thúc) rồi chạy bình thường với gói <code>ioredis</code>.</p>

<pre><code class="language-javascript"><span class="tok-comment">// Trích từ chay/api-gateway-7-3-spring-node/03-gioi-han-tu-viet-va-bff-mong.mjs</span>
if (mode === &#39;local&#39;) {
  count = (localMap.get(clientKey) || 0) + 1;
  localMap.set(clientKey, count); <span class="tok-comment">// mỗi bản sao Node.js đếm riêng trong RAM của nó!</span>
} else {
  const rKey = &#96;rl:diy:&#36;{clientKey}&#96;;
  count = await redisClient.incr(rKey);
  if (count === 1) await redisClient.expire(rKey, 60);
}</code></pre>

<p>Lệnh chạy trên máy soạn (hoặc trên máy bạn sau khi bật Redis bằng Docker):</p>
<pre><code class="language-bash">node chay/api-gateway-7-3-spring-node/03-gioi-han-tu-viet-va-bff-mong.mjs</code></pre>

<p>Output chạy thật trên máy soạn (macOS arm64, Node v26.8.1, Redis 8.2.2):</p>
<div class="out">=== Demo 3A: Cong mong dac thu nghiep vu (task -&gt; model + fallback + circuit breaker) ===
[Call 1] task=interactive-chat -&gt; model=model-high-quality | servedBy=provider-backup | trace=provider-primary:HTTP_401(tripped-breaker) -&gt; provider-backup:HTTP_200
[Call 2] task=bg-summary -&gt; model=model-fast-economy | servedBy=provider-backup | trace=provider-primary:SKIPPED(circuit-open) -&gt; provider-backup:HTTP_200
=== Demo 3B: Han muc 3 req/min tren 2 node DIY gateway (RAM cuc bo vs Redis chung) ===
[Mode local Map] 6 reqs across 2 nodes -&gt; 6/6 passed (limit 3 bypassed 2x!): gw-node-1:200(#1), gw-node-2:200(#1), gw-node-1:200(#2), gw-node-2:200(#2), gw-node-1:200(#3), gw-node-2:200(#3)
[Mode Redis INCR] 6 reqs across 2 nodes -&gt; 3/6 passed, 3/6 blocked 429: gw-node-1:200(#1), gw-node-2:200(#2), gw-node-1:200(#3), gw-node-2:429(#4), gw-node-1:429(#5), gw-node-2:429(#6)</div>

<h4>Làm đúng lớp Tầng 1 đó bằng Kong 3.9 OSS khai báo (DB-less)</h4>
<p>Hãy đặt toàn bộ mã phòng thủ mà bạn vừa phải tự viết tay ở Demo 1, Demo 2 và Demo 3B (cắt tiền tố, kiểm khoá, giới hạn kích thước body, xoá header giả/hop-by-hop, và giới hạn lượt gọi chung qua Redis) lên cạnh một tệp <code>kong.yml</code> DB-less duy nhất cho ảnh mã nguồn mở <code>kong:3.9</code>. Lưu ý rằng trang tài liệu <code>developer.konghq.com</code> hiện viết cho các bản có giấy phép mới hơn (như 3.17), nên bên dưới chỉ dùng đúng các plugin mã nguồn mở xác nhận có trên <code>kong:3.9</code>:</p>

<p><em>(Đoạn cấu hình <code>kong.yml</code> và lệnh <code>curl</code> bên dưới chưa chạy trên máy soạn vì không cài Docker/Kong ở đây; hành vi tương đương đã được chạy thật ở các Demo 1–3 phía trên. Hãy tự chạy trên máy bạn bằng Docker Compose với ảnh <code>kong:3.9</code>.)</em></p>

<pre><code class="language-yaml"><span class="tok-comment"># kong.yml — Kong 3.9 OSS chế độ DB-less (_format_version: "3.0")</span>
<span class="tok-comment"># Lo trọn Tầng 1 biên (key-auth, xoá header giả, giới hạn body 8 KB, rate-limiting dùng Redis)</span>
_format_version: "3.0"
_transform: true

consumers:
  - username: labflow-web
    keyauth_credentials:
      - key: key-lab-01

services:
  - name: labflow-bookings
    url: http://bookings-service:8081
    connect_timeout: 1000
    read_timeout: 2500
    write_timeout: 2500
    routes:
      - name: bookings-route
        paths:
          - /api/bookings
        methods:
          - GET
          - POST
        strip_path: true
    plugins:
      - name: key-auth
        config:
          key_names:
            - x-api-key
          hide_credentials: true
      - name: request-transformer
        config:
          remove:
            headers:
              - x-user-role
              - proxy-authorization
      - name: request-size-limiting
        config:
          allowed_payload_size: 8
          size_unit: kilobytes
      - name: rate-limiting
        config:
          minute: 3
          policy: redis
          redis_host: redis
          redis_port: 6379
          fault_tolerant: true</code></pre>

<pre><code class="language-bash"><span class="tok-comment"># Chạy trên máy bạn sau khi dựng Kong 3.9 (cổng 8000) + Redis + bookings-service:</span>
LAB_KEY=key-lab-01

<span class="tok-comment"># 1) Không có khoá -&gt; Kong chặn ngay tại cửa bằng 401 Unauthorized (không chạm upstream)</span>
curl -i -X POST -H "content-type: application/json" -d &#39;{"room":"Lab-302"}&#39; http://127.0.0.1:8000/api/bookings/create

<span class="tok-comment"># 2) Có khoá hợp lệ + header giả -&gt; Kong xoá x-user-role và proxy-authorization, chuyển tiếp,</span>
<span class="tok-comment">#    kèm header RateLimit-Limit / RateLimit-Remaining (lượt 1..3 trả 200/201, lượt 4 trả 429 + Retry-After)</span>
for i in 1 2 3 4; do
  curl -s -o /dev/null -w "call #$i -&gt; HTTP %{http_code}&#92;n" &#92;
    -X POST &#92;
    -H "content-type: application/json" &#92;
    -H "x-api-key: &#36;LAB_KEY" &#92;
    -H "x-user-role: superadmin" &#92;
    -d &#39;{"room":"Lab-302"}&#39; &#92;
    http://127.0.0.1:8000/api/bookings/create
done</code></pre>

<p>Khi chạy các lệnh trên với container <code>kong:3.9</code> tại máy mình, bạn sẽ thấy: lượt gọi không kèm khoá bị chặn ngay với <code>401 Unauthorized</code>; ba lượt đầu có <code>$LAB_KEY</code> đi qua êm ru kèm các header <code>RateLimit-Limit: 3</code> và <code>RateLimit-Remaining</code> giảm từ <code>2</code> về <code>0</code> trong khi hai header <code>x-user-role</code> và <code>proxy-authorization</code> bị xoá sạch trước khi tới upstream; tới lượt thứ 4 Kong trả <strong><code>429 Too Many Requests</code></strong> kèm <code>Retry-After</code> — đồng bộ chính xác trên bao nhiêu node Kong tuỳ thích nhờ Redis mà không phải tự viết một dòng mã proxy nào.</p>

<h3>6. Góc kẻ xấu, sự cố thật và cách phòng thủ cho gateway trong stack</h3>
<div class="callout danger"><p><strong>Kẻ xấu nhắm vào gì khi thấy hệ thống dùng gateway tự viết hoặc gateway viết trong stack ứng dụng?</strong> Các cổng loại này hay phơi bày đúng những điểm yếu của tầng ứng dụng ngay trước mặt Internet:</p>
<ol>
  <li><strong>Bỏ đói Event Loop / Bể luồng (<code>OWASP API4:2023</code>):</strong> Gửi gói tin kích hoạt nhánh xử lý CPU đồng bộ (như regex nặng, JSON phình to, hay gọi JDBC chặn luồng trong WebFlux) để làm đóng băng <em>toàn bộ</em> các route khác đi qua cổng — như ta vừa đo thấy ở Demo 2 Bẫy A.</li>
  <li><strong>Giả mạo header và lợi dụng Hop-by-Hop (<code>OWASP API2:2023</code> / <code>API8:2023</code>):</strong> Tự chèn <code>X-User-Role: admin</code>, <code>X-Forwarded-For</code> hoặc chỉ thị <code>Connection: x-user-id</code> để đánh lừa proxy viết sơ sài làm rơi hoặc tuồn header nhạy cảm xuống service phía sau — như Demo 2 Bẫy C.</li>
  <li><strong>Hở cổng quản trị / Actuator:</strong> Với Spring Cloud Gateway, nếu lỡ mở công khai đường dẫn <code>/actuator/gateway/routes</code> (nhất là có quyền ghi), kẻ tấn công có thể soi hết địa chỉ service nội bộ hoặc thậm chí tự thêm route để thực hiện tấn công SSRF (đọc thêm ở <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-8-2-tan-cong">Bài 8.2</a>; cách khoá Actuator bạn đã gặp ở <a href="/courses/spring-boot/learn?lessonSlug=sb-10-5-rate-limit-secret">Spring Boot 10.5</a>).</li>
  <li><strong>Khai thác thư viện ngừng bảo trì:</strong> Chạy <code>express-gateway</code> ngoài Internet là mở sẵn mục tiêu cho các lỗ hổng đã công bố trên cây phụ thuộc Express cũ không bao giờ được vá.</li>
</ol>
</div>

<p><strong>Bài học từ sự cố thật — Meta / Facebook (04/10/2021):</strong> Theo bài viết kỹ thuật chính thức của chính Meta, một lệnh thay đổi cấu hình trong đợt bảo trì định kỳ đã vô tình cắt kết nối mạng xương sống giữa các trung tâm dữ liệu, trong khi công cụ kiểm tra an toàn lại có lỗi nên không chặn lệnh đó — dẫn tới máy chủ DNS tự rút quảng bá BGP và đánh sập toàn hệ thống. Bài học áp thẳng vào cổng vào của chúng ta: dù cửa trước chạy bằng <code>application.yml</code> của Spring Cloud Gateway, tệp router Node.js hay <code>kong.yml</code>, <strong>một thay đổi sai ở cổng vào sẽ làm mất kết nối tới MỌI microservice khoẻ mạnh phía sau</strong> (xem sâu hơn ở <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-8-1-diem-chet">Bài 8.1</a>). Vì vậy mọi chỉnh sửa cổng vào bắt buộc phải qua test tự động, thử trên staging và phát hành từ từ theo canary.</p>

<p><strong>Nếu đội Java bắt đầu bằng Spring Cloud Gateway hôm nay, hai năm sau công ty mở thêm đội Go và Python thì sao?</strong> Spring Cloud Gateway vẫn chuyển tiếp HTTP/gRPC tới service Go và Python hoàn toàn bình thường — upstream không hề phải viết bằng Java! Khó chịu chỉ xuất hiện khi đội Go/Python muốn tự viết thêm filter tuỳ biến mà không muốn đụng mã Java; lúc đó công ty thường chuẩn hoá sang route khai báo đơn giản hoặc đặt Kong/Envoy ra làm tầng biên chung.</p>

<h3>Ở công ty làm thế nào</h3>
<ul>
  <li><strong>Cấu hình và mã gateway nằm trong Git, bắt buộc có người review:</strong> Dù là <code>application.yml</code> + <code>GlobalFilter</code> của Spring Cloud Gateway hay <code>kong.yml</code>, mọi thay đổi route phải qua Pull Request kèm bộ test tự động kiểm tra: header giả có bị xoá không, thiếu vé có trả <code>401</code> không, upstream treo có cắt đúng timeout không.</li>
  <li><strong>Thử tải và giả lập lỗi trên staging trước khi lên production:</strong> Trước khi phát hành bản cổng mới, đội chạy thử kịch bản upstream treo (như <code>/hang</code> ở Demo 2) để chắc chắn Event Loop của Node.js hoặc luồng Netty không bị nghẽn dây chuyền.</li>
  <li><strong>Khoá chặt Admin API và Spring Actuator:</strong> Admin API của Kong chỉ nghe <code>127.0.0.1</code> hoặc mạng nội bộ; cổng quản trị <code>/actuator/gateway/**</code> của Spring Cloud Gateway KHÔNG BAO GIỜ mở trên cổng công khai (tách sang cổng quản lý riêng chỉ mạng nội bộ truy cập được).</li>
  <li><strong>Mỗi khách hàng một khoá thu hồi được và theo dõi p95/5xx theo từng route:</strong> Không cấp chung một API key cho nhiều đối tác; dashboard đo riêng <code>p95</code>/<code>p99</code> và tỉ lệ lỗi <code>5xx</code> cho từng route để một route nghẽn không bị che lấp trong con số trung bình cả hệ thống.</li>
  <li><strong>Phát hành canary có tiêu chí quay lui viết sẵn:</strong> Khi đẩy bản Spring Cloud Gateway hoặc BFF mới, chỉ cho một phần nhỏ lưu lượng (ví dụ 5%) đi qua trước, và chốt sẵn ngưỡng quay lui (ví dụ tỉ lệ 5xx hoặc độ trễ p99 tăng vượt mức) từ trước khi bấm deploy.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>[Intern / Fresher] "Đội anh viết Node.js/Express — mình cài <code>express-gateway</code> hay tự viết API Gateway bằng Express luôn cho đồng bộ?"</strong><br>
    <em>Trả lời mẫu:</em> Tuyệt đối không dùng <code>express-gateway</code> cho production vì kho mã chính thức của nó đã thông báo ngừng duy trì, đồng nghĩa lỗ hổng bảo mật sẽ không còn được vá. Tự viết proxy bằng Node.js chỉ hợp lúc dev cục bộ hoặc làm lớp BFF mỏng đứng sau Nginx/Kong; còn làm cổng biên công khai thì ta sẽ phải tự xây lại toàn bộ timeout, giới hạn stream, lọc hop-by-hop header và bộ đếm Redis nhiều node — nên dùng Nginx, Kong hoặc cloud gateway ở tầng biên.<br>
    <em>Câu đào sâu "vì sao":</em> "Vì sao chép nguyên <code>...req.headers</code> trong proxy tự viết lại nguy hiểm?" → Vì nó tuồn luôn header hop-by-hop (như <code>proxy-authorization</code>, <code>connection</code>) và cho phép kẻ tấn công tự giả mạo header danh tính như <code>X-User-Role</code>.<br>
    <em>Lỗi hay gặp:</em> Đáp cảm tính "Node.js chậm lắm không làm proxy được" mà không chỉ ra được lý do thật nằm ở rủi ro chặn event loop và gánh nặng bảo trì hạ tầng biên.</li>

  <li><strong>[1–2 năm] "Khi nào chọn Spring Cloud Gateway thay cho Kong, và hai bản WebFlux với WebMVC của nó khác nhau ở đâu?"</strong><br>
    <em>Trả lời mẫu:</em> Chọn Spring Cloud Gateway khi đội backend thuần Java/Spring và muốn dùng liền hệ sinh thái Spring Security, Resilience4j, Micrometer, Service Discovery mà không phải vận hành thêm một nền tảng OpenResty/Lua. Gói <code>webflux</code> chạy trên vòng lặp sự kiện phi chặn của Netty (chịu tải đồng thời lớn nhưng cấm tuyệt đối mã chặn luồng), còn gói <code>webmvc</code> chạy trên Servlet container (dễ đọc stack trace hơn và hợp với Virtual Threads của Java 21 khi thư viện viết kiểu tuần tự).<br>
    <em>Câu đào sâu "vì sao":</em> "Chuyện gì xảy ra nếu đồng nghiệp gọi truy vấn JDBC đồng bộ trong một <code>GlobalFilter</code> của WebFlux?" → Nó khoá cứng một trong số ít luồng event loop của Netty, khiến cả những route khác không liên quan trên gateway cũng treo theo.<br>
    <em>Lỗi hay gặp:</em> Nghĩ rằng Spring Cloud Gateway chỉ định tuyến được tới microservice viết bằng Java (thực tế nó chuyển tiếp HTTP tới bất kỳ ngôn ngữ nào).</li>

  <li><strong>[2–3 năm] "Bạn vạch ranh giới kiến trúc giữa Kong/Nginx ở ngoài biên và một dịch vụ Node.js hoặc Spring Boot tự viết phía sau như thế nào?"</strong><br>
    <em>Trả lời mẫu:</em> Đặt Kong/Nginx ở Tầng 1 để làm mọi chính sách biên phổ quát, tốc độ cao (TLS, xác thực, rate limit qua Redis, trần payload, CORS, access log). Chỉ đặt Node.js hoặc Spring Boot tự viết ở Tầng 2 cho phần điều phối đặc thù nghiệp vụ — như BFF gộp dữ liệu từ 4 service cho màn hình di động, hoặc cổng AI chia model theo loại việc kèm dự phòng nhà cung cấp và chốt trần chi phí ngày.<br>
    <em>Câu đào sâu "vì sao":</em> "Tại sao không viết luôn logic gộp JSON từ nhiều service ngay trong plugin Lua của Kong?" → Vì điều phối nghiệp vụ cần nằm trong mã ứng dụng có kiểu dữ liệu, unit test và vòng đời deploy riêng của đội sản phẩm, không trộn vào lớp proxy biên.<br>
    <em>Lỗi hay gặp:</em> Kéo luôn truy vấn cơ sở dữ liệu nghiệp vụ lên thẳng gateway biên, tạo ra sự ràng buộc chặt và điểm chết đơn lẻ.</li>

  <li><strong>[3+ năm / Senior] "Một gateway Node.js tự viết chạy êm trên 1 máy, nhưng khi mở lên 3 pod thì vừa chậm thất thường vừa bị vượt hạn mức rate limit. Bạn kiểm toán theo trình tự nào?"</strong><br>
    <em>Trả lời mẫu:</em> Thứ nhất, kiểm tra nơi lưu bộ đếm: <code>Map</code> nằm trong RAM từng pod khiến 3 pod cho lọt gấp 3 lần hạn mức — phải chuyển sang Redis nguyên tử (<code>INCR</code>/Lua) hoặc giao việc này cho Kong/Envoy. Thứ hai, đo độ trễ event loop (dùng <code>--cpu-prof</code> hoặc histogram trễ event loop) để bắt các đoạn xử lý CPU/JSON/regex đồng bộ. Thứ ba, rà timeout gọi upstream, tái sử dụng kết nối keep-alive và đổi đọc toàn bộ body thành stream có trần trả <code>413</code>. Cuối cùng, đánh giá thẳng thắn chi phí bảo trì để tách lớp biên sang Kong/Nginx và giữ Node.js làm BFF thuần.<br>
    <em>Câu đào sâu "vì sao":</em> "Nếu Redis sập đúng lúc cao điểm, gateway nên hỏng mở (fail open) hay hỏng đóng (fail closed)?" → Tuỳ rủi ro từng route: route đọc danh mục công khai ưu tiên hỏng mở để giữ web sống, còn route nhạy cảm hoặc tốn tiền (đăng nhập, sinh AI trả phí) cân nhắc hỏng đóng hoặc hạ về giới hạn dự phòng tại chỗ.<br>
    <em>Lỗi hay gặp:</em> Vội tăng số lượng pod/CPU ngay mà chưa kiểm tra lỗi chặn event loop và trạng thái đếm bị chia mảnh trong RAM.</li>
</ol>

<p>Ở bài tiếp theo — <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-7-4-bang-chon">Bài 7.4</a> — bạn sẽ đặt đủ cả Kong, Nginx thuần, AWS API Gateway, Google Apigee, Spring Cloud Gateway và Node.js tự viết lên cùng một bảng quyết định để tự tin bảo vệ trong mọi buổi review kiến trúc hay phỏng vấn. (Bạn cũng sẽ học sâu hơn về tầm kiến trúc ở khoá <a href="/courses/software-architecture">Software Architecture</a> và các mẫu chống lỗi phân tán ở <a href="/courses/distributed-systems">Distributed Systems</a>.)</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
  <li>Chạy <code>node chay/api-gateway-7-3-spring-node/01-chuoi-filter-spring-cloud-gateway.mjs</code>. Sau đó mở tệp này, đổi <code>rateLimitPerWindow</code> của route <code>labflow-bookings</code> từ <code>2</code> xuống <code>1</code>, chạy lại và kiểm tra xem lượt gọi số 2 đã chuyển sang <code>429</code> và số lần chạm upstream <code>bookings</code> giảm từ <code>2</code> xuống <code>1</code> chưa.</li>
  <li>Chạy <code>node chay/api-gateway-7-3-spring-node/02-tu-viet-node-gateway-3-bay.mjs</code>. Sau đó mở tệp này và sửa đủ 3 chỗ: hạ <code>MAX_BODY_BYTES</code> từ <code>8 * 1024</code> xuống <code>1024</code> (1 KB), hạ <code>UPSTREAM_TIMEOUT_MS</code> từ <code>250</code> xuống <code>120</code>, và đổi <code>const bigPayload = &#39;x&#39;.repeat(20 * 1024);</code> thành <code>&#39;x&#39;.repeat(2 * 1024);</code> để kịch bản thực sự gửi payload 2 KB thay vì 20 KB (hoặc tự gửi riêng một request <code>POST</code> 2 KB). Chạy lại và xác nhận <code>/hang</code> giờ trả <code>HTTP 504</code> trong khoảng ~120–135 ms còn payload 2 KB bị Hardened GW chặn bằng <code>HTTP 413</code> trong khi Naive GW vẫn in <code>buffered 2048B</code>. <em>(Lưu ý: chuỗi thông báo trong kịch bản vẫn in cứng chữ <code>upstream &gt; 250ms</code>, <code>&gt; 8192 bytes</code> và <code>Payload 20KB</code>, nên bạn chỉ kiểm mã trạng thái thật <code>504</code>/<code>413</code>, thời gian thực <code>~120–135 ms</code> và con số <code>buffered 2048B</code>.)</em></li>
  <li>Mở <code>chay/api-gateway-7-3-spring-node/03-gioi-han-tu-viet-va-bff-mong.mjs</code>. Ở Demo 3A, đổi <code>primaryState.failStatus</code> từ <code>401</code> thành <code>0</code> rồi chạy lại (dùng Redis Docker cục bộ ở cổng <code>21432</code> nếu chạy trên máy cá nhân) để thấy cả hai lượt gọi đều đi thẳng qua <code>provider-primary</code> mà không kích hoạt cầu dao dự phòng.</li>
  <li><strong>Gợi ý áp dụng cho LabFlow AI (không viết hộ lời giải):</strong> Dự án LabFlow của bạn có cả service Node.js (phòng lab), service Spring Boot (đặt lịch) và tính năng trợ lý AI. Hãy tự viết 4 câu chốt quyết định kiến trúc: (a) thành phần nào gánh Tầng 1 (route, kiểm vé, rate limit), (b) khi đội trộn cả Node.js lẫn Java thì nên chọn Kong 3.9 OSS hay Spring Cloud Gateway và vì sao, và (c) phần định tuyến AI theo loại việc nên đặt ở tầng nào.</li>
</ol>
<p><strong>Đạt khi:</strong> Cả ba kịch bản chạy thành công không lỗi với ngưỡng bạn tự sửa phản ánh đúng trong output (<code>bookings=1</code> ở Demo 1; <code>HTTP 504</code> quanh ~120–135 ms và <code>HTTP 413</code> kèm Naive GW <code>buffered 2048B</code> ở Demo 2; <code>servedBy=provider-primary</code> ở Demo 3A), và đoạn 4 câu cho LabFlow tách rạch ròi giữa việc Tầng 1 biên với việc Tầng 2 nghiệp vụ.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">In-stack Gateway (Gateway trong chính stack)</span><span class="v">API Gateway viết và chạy bằng đúng ngôn ngữ/framework ứng dụng của đội (như Spring Cloud Gateway cho Java, hoặc tự viết bằng Node.js).</span></div>
  <div class="kv"><span class="k">Predicate (Điều kiện khớp route)</span><span class="v">Quy tắc đúng/sai kiểm tra request HTTP đầu vào (Path, Method, Host, Header) trong Spring Cloud Gateway để quyết định tuyến xử lý.</span></div>
  <div class="kv"><span class="k">GlobalFilter vs. GatewayFilter (Bộ lọc toàn cục vs. theo tuyến)</span><span class="v">GlobalFilter chạy trên mọi request đi qua cổng (xác thực, log); GatewayFilter chỉ gắn lên từng route cụ thể (StripPrefix, RequestRateLimiter).</span></div>
  <div class="kv"><span class="k">WebFlux vs. WebMVC Starter (Gói phản ứng vs. Servlet)</span><span class="v">Hai động cơ máy chủ của Spring Cloud Gateway: Netty phi chặn (<code>webflux</code>) so với Servlet container (<code>webmvc</code>, hợp với Virtual Threads Java 21).</span></div>
  <div class="kv"><span class="k">Hop-by-Hop Headers (Header từng chặng)</span><span class="v">Các header HTTP chỉ có nghĩa trên một chặng kết nối đơn (<code>Connection</code>, <code>Keep-Alive</code>, <code>Proxy-Authorization</code>, <code>Transfer-Encoding</code>), proxy bắt buộc phải gỡ trước khi chuyển tiếp.</span></div>
  <div class="kv"><span class="k">Event Loop Blocking (Chặn vòng lặp sự kiện)</span><span class="v">Chạy tác vụ CPU đồng bộ trên luồng chính duy nhất của Node.js (hoặc I/O chặn luồng trên Netty), làm đóng băng độ trễ của mọi route đi qua cổng.</span></div>
  <div class="kv"><span class="k">Two-Layer Pattern (Mô hình hai tầng)</span><span class="v">Đặt proxy hạ tầng chuyên dụng (Kong/Nginx) ở Tầng 1 cho luật biên, và đặt BFF/cổng nghiệp vụ mỏng bằng Node.js hoặc Spring Boot ở Tầng 2 cho điều phối nghiệp vụ.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li><strong>Spring Cloud Gateway</strong> là lựa chọn rất mạnh và đáng tin khi cả đội đều viết Java/Spring, muốn tích hợp mượt Spring Security, Redis rate limit, Resilience4j và Service Discovery — chỉ chọn <code>webflux</code> nếu mọi filter đều phi chặn tuyệt đối, hoặc chọn <code>webmvc</code> (cùng Java 21 Virtual Threads) cho hệ Servlet tuần tự.</li>
  <li><strong>Không bao giờ dùng <code>express-gateway</code></strong> cho production: kho mã chính thức đã cảnh báo ngừng duy trì, để lại rủi ro lỗ hổng không được vá ngay cửa ngõ công khai.</li>
  <li><strong>Đoạn proxy Node.js tự viết 40 dòng giấu cả một tảng băng chìm:</strong> chặn Event Loop (Demo 2 đo thấy <code>/health</code> chậm lên gần 9 lần), thiếu timeout gọi upstream, gom body làm tràn RAM, rò header hop-by-hop/giả mạo quyền, và hỏng bộ đếm khi nhân lên nhiều node (Demo 3B lọt gấp đôi).</li>
  <li><strong>Mã tự viết trong stack THẬT SỰ toả sáng</strong> ở Tầng 2 cho <strong>BFF gộp dữ liệu màn hình</strong> và <strong>cổng định tuyến đặc thù nghiệp vụ</strong> (như cổng AI phân model theo việc kèm cầu dao lỗi 401/403 và chốt trần chi phí trên <code>cuongthai.com</code>).</li>
  <li><strong>Kết hợp đúng tầng:</strong> giao việc biên phổ quát cho Kong 3.9 OSS hoặc Nginx bằng cấu hình khai báo, để kỹ sư Node.js/Spring Boot tập trung toàn lực vào nghiệp vụ sản phẩm và điều phối mỏng.</li>
</ul>

<a class="link-card" href="https://docs.spring.io/spring-cloud-gateway/reference/" target="_blank" rel="noopener">
  <span class="lc-ico">🍃</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Spring Cloud Gateway</span><span class="lc-sub">Hướng dẫn đầy đủ cả hai bản WebFlux và WebMVC, Route Predicate, GlobalFilter/GatewayFilter và RequestRateLimiter với Redis.</span></span>
</a>
<a class="link-card" href="https://github.com/ExpressGateway/express-gateway" target="_blank" rel="noopener">
  <span class="lc-ico">⚠️</span>
  <span class="lc-body"><span class="lc-title">Kho mã ExpressGateway/express-gateway trên GitHub</span><span class="lc-sub">Xem trực tiếp thông báo "This Project is no longer maintained" để tránh tin nhầm các bài hướng dẫn cũ.</span></span>
</a>
<a class="link-card" href="https://developer.konghq.com/gateway/db-less-mode/" target="_blank" rel="noopener">
  <span class="lc-ico">🦍</span>
  <span class="lc-body"><span class="lc-title">Kong Gateway chế độ DB-less và cấu hình khai báo</span><span class="lc-sub">Đối chiếu cách cấu hình plugin biên khai báo bằng YAML so với tự viết mã proxy bằng tay.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">🟢</span>
  <span class="lc-body"><span class="lc-title">Tài liệu API chính thức của Node.js</span><span class="lc-sub">Tra cứu chuẩn node:http streaming, đặt timeout, AbortSignal và nguyên tắc giữ Event Loop phi chặn.</span></span>
</a>
<a class="link-card" href="https://api-security.owasp.org/editions/2023/en/0x11-t10" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">OWASP API Security Top 10 (2023)</span><span class="lc-sub">Chi tiết các nhóm lỗ hổng cạn kiệt tài nguyên (API4) và cấu hình sai (API8) thường gặp ở gateway tự viết.</span></span>
</a>
<a class="link-card" href="https://engineering.fb.com/2021/10/05/networking-traffic/outage-details/" target="_blank" rel="noopener">
  <span class="lc-ico">🔥</span>
  <span class="lc-body"><span class="lc-title">Meta Engineering: Chi tiết sự cố ngày 04/10/2021</span><span class="lc-sub">Bài phân tích chính thức cho thấy một thay đổi cấu hình tầng mạng/biên bị lọt qua chốt kiểm có thể đánh sập toàn bộ hệ thống phía sau.</span></span>
</a>
</div>
`,
    },
    {
      title: "7.4 — A decision table you can defend in an interview|||7.4 — Bảng chọn bảo vệ được khi phỏng vấn",
      slug: "api-gateway-7-4-bang-chon",
      type: "LESSON",
      isFreePreview: true,
      description: "Khung chọn API Gateway theo 4 trục Quy mô, Đội ngũ, Chi phí thật (TCO) và Khoá chặt nhà cung cấp — kèm demo kiểm chứng hợp đồng di động, di cư không downtime, mẫu ADR và cách trả lời câu vặn phỏng vấn.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 7 · Lesson 7.4 · Choosing a Gateway</span>
<h2>A gateway decision table you can actually defend in an interview</h2>
<p class="lead">Across <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-7-1-kong-vs-nginx">Lesson 7.1 (Kong vs. plain Nginx)</a>, <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-7-2-cloud">Lesson 7.2 (AWS API Gateway and Google Apigee)</a>, and <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-7-3-spring-node">Lesson 7.3 (Spring Cloud Gateway and Node.js)</a>, you inspected every major gateway family under the hood. In a real architecture review or backend interview, however, listing features is never enough — interviewers push back with <em>&quot;Why not just Nginx?&quot;</em>, <em>&quot;What happens when traffic grows 50x?&quot;</em>, or <em>&quot;Aren&#39;t you locked into AWS?&quot;</em>. This lesson gives you a <strong>four-axis decision framework (Scale · Team · Total Cost · Vendor Lock-in)</strong>, a live scoring &amp; portability verification suite in Node.js, a zero-downtime migration proof, and a one-page Architecture Decision Record (ADR) template so you can defend any gateway choice calmly under pressure.</p>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/system-design/learn?lessonSlug=sysd-1-3-chi-phi">System Design 1.3 (Cost models: VPS, cloud, and managed services)</a>, <a href="/courses/system-design/learn?lessonSlug=sysd-2-1-mot-may">System Design 2.1 (Stage 1: everything on one VPS)</a>, <a href="/courses/cloud-aws/learn?lessonSlug=aws-0-2-cloud-vs-vps">AWS 0.2 (Cloud vs. your VPS)</a>, <a href="/courses/cloud-aws/learn?lessonSlug=aws-8-4-khi-nao">AWS 8.4 (When serverless does and does not fit)</a>, and <a href="/courses/interview-prep/learn?lessonSlug=pv-7-3-system-design">Interview Prep 7.3 (System design for juniors: 4-step framework)</a>: you already know the general cost trade-offs between a VPS and managed cloud, and the baseline interview structure. This lesson does NOT repeat those general models — it turns them into a <strong>gateway-specific decision table, TCO break-even model, portability test, and defense playbook</strong>.</p></div>

<h3>1. Why &quot;I pick Kong for everything&quot; fails an interview — and the four decision axes</h3>
<p>Return to our multi-company office building analogy. Choosing an API gateway is like choosing the <strong>front-desk operating model</strong> for your building:</p>
<ul>
  <li><strong>Plain Nginx</strong> is one sharp building guard who checks the directory and points visitors to the right floor. Perfect when there are only one or two offices inside; cheap, fast, and zero extra rent.</li>
  <li><strong>Kong 3.9 OSS (DB-less)</strong> is a dedicated professional reception desk with standardized badge scanners, turnstiles, and visitor logs (plugins). You own the rulebook (<code>kong.yml</code>) and can move it to another building, but you must staff and maintain the desk yourself.</li>
  <li><strong>AWS API Gateway</strong> is renting space in a Grade-A managed tower where reception is already staffed 24/7 and billed per visitor walking through the lobby. Zero staffing headache at small scale, higher per-visitor bills when crowds grow steady.</li>
  <li><strong>Google Apigee</strong> is a full commercial partner center: reception plus partner onboarding portal, contract billing, and executive analytics for hundreds of external business clients.</li>
  <li><strong>Spring Cloud Gateway</strong> is rotating two engineers from an all-Java company to run the lobby desk because they already speak the same internal language and share the same security handbook.</li>
</ul>

<p>Senior interviewers never ask <em>&quot;Which gateway is the best?&quot;</em> because that question has no answer. They ask <strong>&quot;Given THESE constraints, which gateway is the least wrong — and what change would make you switch?&quot;</strong> Always filter your decision from top to bottom through four axes instead of jumping straight to a product name:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Axis 1 — Scale &amp; Shape</span><span class="lz-v">Not just RPS: count how many services &amp; API consumers you have, whether traffic is steady or spiky, and whether requests are short REST calls or long-lived streams.</span></div>
  <div class="lz-layer"><span class="lz-k">Axis 2 — Team &amp; Ops</span><span class="lz-v">Do you have dedicated platform/DevOps engineers on call? Is the team 100% Java, polyglot (Node + Spring + Python), or one solo student/founder?</span></div>
  <div class="lz-layer"><span class="lz-k">Axis 3 — True Cost (TCO)</span><span class="lz-v"><strong>Total Cost of Ownership</strong> = infrastructure / per-request bill + enterprise license fees (if required) + monthly engineering hours spent patching, upgrading, and debugging.</span></div>
  <div class="lz-layer"><span class="lz-k">Axis 4 — Vendor Lock-in</span><span class="lz-v">How painful is leaving in 12–24 months? Lock-in is a spectrum driven by how much custom logic (VTL — AWS&#39;s data-transformation template language, Apigee XML, custom Lua) you bury inside the gateway layer.</span></div>
</div>

<h4>Master decision table: five gateway options on the same four axes</h4>
<p>Note that a hand-rolled Node.js proxy is intentionally excluded as a primary front-door gateway — as proved in <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-7-3-spring-node">Lesson 7.3</a>, <code>express-gateway</code> is no longer maintained and DIY Node.js belongs in the <strong>thin BFF / domain router layer behind an edge gateway</strong>, not replacing the edge.</p>

<table>
  <thead>
    <tr>
      <th>Option</th>
      <th>Axis 1: Scale &amp; Traffic Shape</th>
      <th>Axis 2: Best Team Profile</th>
      <th>Axis 3: True Cost (TCO) Shape</th>
      <th>Axis 4: Vendor Lock-in &amp; Exit Ease</th>
      <th>Clear &quot;Do NOT Pick&quot; Trigger</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Plain Nginx</strong></td>
      <td>Monolith or 1–3 internal services; static + reverse proxy; handles high steady RPS per dollar</td>
      <td>Solo dev or small team already fluent in <code>nginx.conf</code>; no complex per-partner API plans</td>
      <td>Lowest infra cost (shares existing VPS); ops cost spikes steeply if you hand-code JWT/quota/multi-node counters</td>
      <td><strong>Very low lock-in:</strong> open config, runs anywhere (VPS, VM, Docker, K8s)</td>
      <td>Need multi-plan API keys, distributed 429 + <code>Retry-After</code>, dynamic consumer management, or 10+ microservices</td>
    </tr>
    <tr>
      <td><strong>Kong 3.9 OSS (DB-less)</strong></td>
      <td>Multi-service backend (3–50+ services); steady high traffic; multi-plan APIs with Redis rate limiting</td>
      <td>Polyglot teams (Node.js + Spring Boot + Go) or teams with Docker/K8s/GitOps comfort</td>
      <td>Predictable step-function infra cost (2+ nodes + Redis); watch hidden ops hours &amp; Enterprise-only plugins</td>
      <td><strong>Low–medium lock-in:</strong> declarative <code>kong.yml</code> in Git; portable across any cloud or on-prem if you avoid heavy custom Lua</td>
      <td>Tiny 1-person monolith on 1 tight VPS, OR team has zero ops capacity and already runs serverless on AWS</td>
    </tr>
    <tr>
      <td><strong>AWS API Gateway (HTTP / REST)</strong></td>
      <td>Spiky or unpredictable traffic; AWS Lambda backends; low-to-medium steady volume before break-even</td>
      <td>Small team with <strong>no dedicated Ops</strong>, already all-in on AWS IAM/Lambda/SAM</td>
      <td>Near-zero ops hours; linear pay-per-request bill (+ egress) gets expensive at sustained high volume</td>
      <td><strong>Medium–high lock-in:</strong> easy to leave if kept to standard HTTP/JWT; painful if tied to VTL (AWS&#39;s data-transformation template language), Lambda Authorizers, and AWS-only features</td>
      <td>Non-AWS VPS/on-prem backend, long synchronous requests (&gt;29–30s default timeout), or huge steady volume with tight budget</td>
    </tr>
    <tr>
      <td><strong>Google Apigee</strong></td>
      <td>Large enterprise API ecosystems (dozens to hundreds of external B2B partners)</td>
      <td>Enterprise API governance team needing Developer Portal, API Products, Analytics, and Monetization</td>
      <td>High base platform cost, but saves months of engineering hours compared to building a custom partner portal &amp; billing engine</td>
      <td><strong>Medium–high lock-in:</strong> API Proxy XML policies and Apigee-specific product governance</td>
      <td>Internal-only microservices, student/startup projects, or tight budgets without external API monetization</td>
    </tr>
    <tr>
      <td><strong>Spring Cloud Gateway</strong></td>
      <td>Multi-service Java backends with medium-to-high traffic (WebFlux or WebMVC + Java 21 virtual threads)</td>
      <td><strong>100% Java / Spring Boot</strong> teams with no separate platform/Lua group, sharing Spring Security &amp; Micrometer</td>
      <td>No license fee; higher base JVM RAM than Nginx/Kong; team owns JVM/Spring CVE patching and deploys</td>
      <td><strong>Low–medium lock-in:</strong> open-source Spring code runs on any VM/K8s, but ties gateway lifecycle to JVM stack</td>
      <td>Polyglot teams (Node/Python/Go) or RAM-constrained single VPS setups</td>
    </tr>
  </tbody>
</table>

<h3>2. Axis 1 &amp; Axis 2 — Scale and Team: the real thresholds that flip your choice</h3>
<p>Beginners almost always misread &quot;scale&quot; as a single number like <em>&quot;10,000 requests per second&quot;</em>. In production, plain Nginx on modest hardware handles huge raw RPS easily, yet teams still migrate away from it — why? Because <strong>organizational scale and feature scale</strong> usually hit first:</p>
<ul>
  <li><strong>Service &amp; route churn:</strong> If you only proxy <code>/</code> to Next.js and <code>/api</code> to one Express backend, routes change once a quarter. When four squads ship 12 services and add new API keys or rate limits every week, hand-editing <code>nginx.conf</code> becomes a bottleneck and an outage risk.</li>
  <li><strong>Traffic shape (steady vs. spiky):</strong> A school portal or campus lab booking tool that sits idle at 2 AM and spikes for 15 minutes during class registration benefits from elastic pay-per-use infrastructure. A B2B telemetry API streaming steady traffic 24/7 favors fixed-capacity self-hosted nodes.</li>
  <li><strong>On-call &amp; language alignment:</strong> Adding Kong or Spring Cloud Gateway is not a one-afternoon Docker command — someone must wake up when a TLS certificate expires, a Redis counter node disconnects, or a security CVE lands. If nobody on your team owns infrastructure, paying a cloud provider to carry that pager is often the smartest engineering trade.</li>
</ul>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Stage 0</span><span class="lz-t">1 VPS · Monolith</span><span class="lz-d">1–2 apps, 1 dev, tight RAM (like <code>cuongthai.com</code>). <strong>Plain Nginx</strong> wins — zero extra gateway memory or moving parts.</span></div>
  <div class="lz-step"><span class="lz-k">Stage 1</span><span class="lz-t">Multi-Service / API Plans</span><span class="lz-d">3+ services (Node + Spring), Free/Pro quotas, JWT at edge. Pick <strong>Kong 3.9 OSS (DB-less)</strong> on Docker/K8s, or <strong>AWS HTTP/REST API</strong> if serverless with no Ops.</span></div>
  <div class="lz-step"><span class="lz-k">Stage 2</span><span class="lz-t">Single-Stack Enterprise</span><span class="lz-d">10–30 Java devs, zero Lua/platform staff, shared Spring Security &amp; Actuator rules. <strong>Spring Cloud Gateway</strong> keeps one language and CI pipeline.</span></div>
  <div class="lz-step"><span class="lz-k">Stage 3</span><span class="lz-t">External API Business</span><span class="lz-d">Hundreds of external B2B partners requiring self-service Developer Portal, API Products, and billing. <strong>Google Apigee</strong> (or enterprise API management) beats reinventing a portal.</span></div>
</div>

<div class="note-ct"><p><strong>Real case — why <code>cuongthai.com</code> deliberately stays on plain Nginx:</strong> <code>cuongthai.com</code> runs <code>Cloudflare (DNS + proxy) -&gt; nginx -&gt; Docker Compose</code> on a single 6 GB RAM VPS (Next.js frontend, Express + TypeScript backend, PostgreSQL, Redis; images/videos on Cloudflare R2). On that VPS, memory is precious — building Docker images directly on the VPS previously triggered out-of-memory kills (<code>exit 137</code>), so images are now built on a separate machine and pulled onto the VPS. There is one operator, one backend API, and no external B2B API plans. Installing Kong (especially with a database) or a JVM gateway on that 6 GB box would consume scarce RAM and add another failure surface for zero user benefit. Saying <em>&quot;I chose NOT to deploy Kong on my own site yet because plain Nginx already satisfies all four axes&quot;</em> is actually a strong senior-level answer in an interview.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Trap 1 — Resume-Driven Development (picking a heavy gateway just to put its name on your CV).</strong> A 4-student capstone team or an early startup deploys Kong + PostgreSQL + Prometheus + Grafana on a tiny server before shipping their first 10 endpoints. Half the sprint disappears debugging container networking and memory limits instead of building features. Prevention: revisit <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-0-9-bat-dau-khi-nao-can">Lesson 0.9</a> — start with the simplest edge that meets today&#39;s real constraints (plain Nginx or DB-less Kong 3.9 OSS in one file), and document the exact trigger that justifies upgrading later.</p></div>

<h3>3. Axis 3 — True Cost (TCO): visible cloud bills vs. the hidden price of &quot;free&quot; open source</h3>
<p>The single most common junior mistake on the Cost axis is comparing <strong><code>$0</code> software license</strong> against a <strong>monthly cloud invoice</strong>. Open-source software is free like a puppy, not free like air. Always compute <strong>TCO (Total Cost of Ownership)</strong> with three buckets:</p>
<ol>
  <li><strong>Direct infrastructure or usage bill:</strong> Virtual machines/containers + managed Redis + load balancer for self-hosted gateways (step-function cost); OR per-million-request fees + cache instances + data transfer/egress for cloud gateways (linear cost).</li>
  <li><strong>Hidden feature / license cliffs:</strong> As noted in the verified course notes for <code>kong:3.9</code> OSS (Apache-2.0), OSS includes <code>key-auth</code>, <code>jwt</code>, <code>oauth2</code>, <code>acl</code>, <code>cors</code>, <code>rate-limiting</code> (<code>local</code> or <code>redis</code>), <code>proxy-cache</code> (<code>memory</code>), <code>correlation-id</code>, <code>http-log</code>, <code>prometheus</code>, and <code>opentelemetry</code>. However, plugins such as <code>openid-connect</code>, <code>rate-limiting-advanced</code>, <code>proxy-cache-advanced</code>, <code>canary</code> (dedicated plugin), and <code>mtls-auth</code> belong to the commercial tier. Likewise, AWS HTTP API costs less per request than AWS REST API, but if you suddenly need Usage Plans, Response Caching, or direct AWS WAF attachment, you jump to the REST API tier (or add CloudFront/WAF). Discovering a license cliff six months in breaks budgets.</li>
  <li><strong>Engineering &amp; operations hours:</strong> Setting up HA (at least 2 gateway nodes so the gateway is not a single point of failure), configuring GitOps/<code>decK</code>, rotating secrets, testing upgrades, and patching CVEs. Even 8 hours/month of engineer time often exceeds a small startup&#39;s entire AWS HTTP API bill!</li>
</ol>

<p><strong>What if a buggy partner script or abusive client hammers your API overnight?</strong> Under pay-per-request cloud billing, a runaway retry loop directly inflates your invoice unless you configure stage throttling and billing alarms (the <strong>Denial of Wallet</strong> risk from <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-7-2-cloud">Lesson 7.2</a>). Under self-hosted fixed-capacity servers (Nginx/Kong), your server bill stays flat — instead, traffic floods consume CPU/RAM and cause latency spikes or <code>503</code>/<code>504</code> outages unless rate limiting and upstream timeouts protect the backend. Neither model eliminates risk; each converts an attack into a different failure mode (money vs. availability).</p>

<h3>4. Axis 4 — Vendor Lock-in and how to keep a clean Exit Strategy</h3>
<p>In interviews, saying <em>&quot;I avoid AWS API Gateway because of vendor lock-in&quot;</em> sounds rehearsed and shallow unless you can explain <strong>what actually creates lock-in</strong>. Vendor lock-in is not binary — it sits on a sliding scale determined by how deeply you couple business logic to proprietary gateway syntax:</p>
<ul>
  <li><strong>Shallow coupling (days to migrate):</strong> You use the gateway strictly for standard HTTP primitives — path/method routing, <code>strip_path</code>, standard JWT verification via JWKS (a public endpoint serving public keys to verify JWT signatures) or API key header lookup, RFC 6585 rate limiting (<code>429</code> + <code>Retry-After</code> + <code>RateLimit-*</code>), CORS, and structured JSON access logs. Every major gateway speaks this exact contract.</li>
  <li><strong>Moderate coupling (weeks to migrate):</strong> You rely on provider-specific consumer/plan databases, custom Authorizer caching semantics, or complex header/path rewrites across dozens of routes.</li>
  <li><strong>Deep lock-in (months to migrate, high risk of breaking clients):</strong> You embed business calculations, database lookups, or heavy JSON body transformations inside AWS REST API <strong>VTL (Velocity Template Language)</strong>, dense Apigee XML/JavaScript policies, or thousands of lines of custom Kong Lua plugins. Now you cannot replace the gateway without rewriting business logic and risking subtle regressions for every mobile and web client.</li>
</ul>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Freeze a Portable Edge Contract</div><div class="lz-nsub">Define routes, auth headers, <code>401</code>/<code>429</code> error format, and <code>X-Correlation-Id</code> using standard HTTP/OpenAPI — never leak gateway-specific quirks to mobile or web clients.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Keep Business Logic Out of the Gateway</div><div class="lz-nsub">Put domain aggregation, pricing rules, and AI task-to-model routing in your own service or thin BFF (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-4-4-bff-gop">Lesson 4.4</a>), not in VTL, XML policies, or custom Lua.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Store Config as Code in Git</div><div class="lz-nsub">Keep declarative config (<code>kong.yml</code> + <code>decK</code>, AWS SAM/Terraform, or versioned <code>nginx.conf</code>) in Git with PR review (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-1-3-khai-bao">Lesson 1.3</a>) so the edge is reproducible from scratch.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Migrate in Parallel (Strangler Fig)</div><div class="lz-nsub">Run old and new gateways side by side, test with an internal canary header at 0% public traffic, shift 5% -&gt; 20% -&gt; 100%, and keep instant rollback to 0% ready.</div></div></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Trap 2 — assuming &quot;open-source = zero lock-in&quot;.</strong> Teams frequently reject AWS API Gateway to avoid lock-in, install Kong OSS, and then write 2,000 lines of custom Lua plugins that query internal tables directly — plus click changes manually against the Admin API with no Git record. Two years later, they cannot even upgrade from Kong 3.x to a newer major release, let alone migrate away! That is <strong>self-inflicted lock-in</strong>. Prevention: keep plugins standard, keep config declarative in Git, and test your edge contract automatically.</p></div>

<h3>5. Step-by-step hands-on: three live Node.js demos proving the decision table &amp; exit strategy</h3>
<p>Every script below runs locally on Node.js 22+ with zero external packages (measured on the authoring machine: macOS arm64, Node v26.8.1 — timings and local behavior may vary slightly on your machine, though status codes and scoring math are deterministic). All demo ports stay inside the course range <code>21401–21409</code> and shut down cleanly in <code>finally</code>.</p>

<h4>Demo 1 (runnable locally) — Portability contract test: two independent gateways, one identical HTTP contract</h4>
<p>How do you <em>prove</em> your system is not locked into one gateway vendor? Write an automated contract test that hits two different gateway implementations in front of the exact same two real backend services (<code>rooms-service-node</code> on <code>:21402</code> and <code>bookings-service-spring</code> on <code>:21403</code>). In <code>chay/api-gateway-7-4-bang-chon/01-cung-hop-dong-hai-cong.mjs</code>, Gateway A (<code>kong-portable-sim</code> on <code>:21401</code>) and Gateway B (<code>aws-http-portable-sim</code> on <code>:21404</code>) both enforce the same neutral <code>PORTABLE_CONTRACT</code>: missing key -&gt; <code>401</code>, spoofed <code>x-user-role: superadmin</code> stripped to verified <code>student</code>, valid calls forwarded with <code>stripPrefix</code>, and 3rd call blocked with <code>429</code> + <code>Retry-After: 60</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Excerpt from chay/api-gateway-7-4-bang-chon/01-cung-hop-dong-hai-cong.mjs</span>
const PORTABLE_CONTRACT = {
  apiKeys: {
    'key-lab-free-01': { consumer: 'team-free', role: 'student', limitPerMin: 2 },
    'key-lab-pro-01': { consumer: 'team-pro', role: 'lecturer', limitPerMin: 10 },
  },
  routes: [
    { prefix: '/api/rooms', targetPort: PORT_ROOMS, stripPrefix: '/api', methods: ['GET'] },
    { prefix: '/api/bookings', targetPort: PORT_BOOKINGS, stripPrefix: '/api', methods: ['GET', 'POST'] },
  ],
};

<span class="tok-comment">// Run the exact same fetch suite against both gateways and diff every status/header/body</span>
const resKong = await runSuite('Gateway A (Self-hosted Kong-style)', 'http://127.0.0.1:21401');
const resAws = await runSuite('Gateway B (Managed Cloud-style)', 'http://127.0.0.1:21404');</code></pre>

<p>Run it locally: <code>node chay/api-gateway-7-4-bang-chon/01-cung-hop-dong-hai-cong.mjs</code></p>
<div class="out">=== Gateway A (Self-hosted Kong-style) (http://127.0.0.1:21401) ===
1. Missing API key -&gt; 401
  status=401 engine=kong-portable-sim rem=- retryAfter=- svc=- path=- role=- err=unauthorized_api_key
2. Valid key + spoofed x-user-role=superadmin -&gt; stripped
  status=200 engine=kong-portable-sim rem=1 retryAfter=- svc=rooms-service-node path=/rooms role=student err=-
3. Second call to bookings (within limit 2/min) -&gt; 200
  status=200 engine=kong-portable-sim rem=0 retryAfter=- svc=bookings-service-spring path=/bookings role=student err=-
4. Third call exceeds free limit -&gt; 429 + Retry-After
  status=429 engine=kong-portable-sim rem=0 retryAfter=60 svc=- path=- role=- err=rate_limit_exceeded

=== Gateway B (Managed Cloud-style) (http://127.0.0.1:21404) ===
1. Missing API key -&gt; 401
  status=401 engine=aws-http-portable-sim rem=- retryAfter=- svc=- path=- role=- err=unauthorized_api_key
2. Valid key + spoofed x-user-role=superadmin -&gt; stripped
  status=200 engine=aws-http-portable-sim rem=1 retryAfter=- svc=rooms-service-node path=/rooms role=student err=-
3. Second call to bookings (within limit 2/min) -&gt; 200
  status=200 engine=aws-http-portable-sim rem=0 retryAfter=- svc=bookings-service-spring path=/bookings role=student err=-
4. Third call exceeds free limit -&gt; 429 + Retry-After
  status=429 engine=aws-http-portable-sim rem=0 retryAfter=60 svc=- path=- role=- err=rate_limit_exceeded

=== PORTABILITY CONTRACT CHECK ===
cases_tested=4 behavioral_diffs=0 verdict=PORTABLE_MATCH</div>

<p>Look at the last line: <code>behavioral_diffs=0 verdict=PORTABLE_MATCH</code>. Ignoring the diagnostic header <code>x-gateway-engine</code>, every upstream service and every client saw <strong>identical</strong> status codes, stripped paths (<code>/rooms</code>, <code>/bookings</code>), sanitized roles (<code>student</code>, never the forged <code>superadmin</code>), and RFC 6585 rate-limit headers. That is what real anti-lock-in engineering looks like.</p>

<h4>Demo 2 (runnable locally) — Four-axis weighted scoring &amp; TCO sensitivity check across five real profiles</h4>
<p><code>chay/api-gateway-7-4-bang-chon/02-bo-cham-diem-bang-chon.mjs</code> models all five gateway candidates across five concrete profiles — from <code>cuongthai.com</code> (1 VPS, 1 dev) and LabFlow team project (4 students, Node + Spring) up to a 200-partner B2B API platform — plus two <strong>sensitivity checks</strong>: a volume-only sweep (<code>volumeSweepC</code>, keeping <code>hasOps: false</code>) and a 100x growth + hired Ops scenario (<code>scaledC</code>, 200M requests/month). <em>Important: the USD unit prices and ops hours in <code>ASSUMPTIONS</code> are back-of-the-envelope illustrative assumptions so you can learn the TCO method and plug in your own region&#39;s real pricing and team salary rates; they are not fixed vendor price sheets.</em></p>

<pre><code class="language-javascript"><span class="tok-comment">// Excerpt from chay/api-gateway-7-4-bang-chon/02-bo-cham-diem-bang-chon.mjs</span>
const ASSUMPTIONS = {
  engineerHourlyUsd: 25,       <span class="tok-comment">// illustrative internal engineer hourly rate</span>
  kongSmallInfraUsd: 25,       <span class="tok-comment">// illustrative small node / RAM bump</span>
  kongHaInfraUsd: 120,         <span class="tok-comment">// illustrative 2 gateway nodes + small Redis</span>
  jvmHaInfraUsd: 150,          <span class="tok-comment">// illustrative 2 JVM nodes + Redis</span>
  awsHttpPerMillionUsd: 1.0,   <span class="tok-comment">// illustrative HTTP API unit assumption</span>
  awsRestPerMillionUsd: 3.5,   <span class="tok-comment">// illustrative REST API unit assumption</span>
  apigeeBaseMonthlyUsd: 1500,  <span class="tok-comment">// illustrative enterprise portal tier</span>
  portalBuildOpsHours: 60,     <span class="tok-comment">// illustrative monthly hours to build/maintain custom portal</span>
};</code></pre>

<p>Run it locally: <code>node chay/api-gateway-7-4-bang-chon/02-bo-cham-diem-bang-chon.mjs</code></p>
<div class="out">=== 4-AXIS GATEWAY DECISION MATRIX (ILLUSTRATIVE TCO ASSUMPTIONS) ===
Assumptions: eng=$25/h, kongHA=$120/mo, awsHTTP=$1/1M, awsREST=$3.5/1M, portalOps=60h/mo

Scenario: A. cuongthai.com (1 VPS 6GB, 1 dev, Next.js + Express monolith)
  Plain Nginx             | score=5.00 | scale=5 team=5 cost=5 lockFree=5 | infra=$     0 ops=   1h TCO=$    25/mo
  Kong 3.9 OSS (DB-less)  | score=3.30 | scale=5 team=3 cost=2 lockFree=4 | infra=$    25 ops=   3h TCO=$   100/mo
  Spring Cloud Gateway    | score=2.20 | scale=4 team=1 cost=1 lockFree=4 | infra=$    40 ops=  10h TCO=$   290/mo
  AWS API Gateway         | score=2.00 | scale=2 team=2 cost=2 lockFree=2 | infra=$     1 ops=   5h TCO=$   126/mo
  Google Apigee           | score=1.65 | scale=2 team=2 cost=1 lockFree=2 | infra=$1501.5 ops=   2h TCO=$1551.5/mo
  =&gt; WINNER: Plain Nginx (5) | runner-up: Kong 3.9 OSS (DB-less) (3.3)

Scenario: B. LabFlow / MVP (4 devs Node+Spring, Docker, 3 svcs, API plans)
  Kong 3.9 OSS (DB-less)  | score=4.75 | scale=5 team=5 cost=5 lockFree=4 | infra=$    25 ops=   3h TCO=$   100/mo
  Plain Nginx             | score=3.00 | scale=2 team=2 cost=3 lockFree=5 | infra=$    25 ops=  12h TCO=$   325/mo
  Spring Cloud Gateway    | score=3.00 | scale=4 team=1 cost=3 lockFree=4 | infra=$    40 ops=  10h TCO=$   290/mo
  AWS API Gateway         | score=2.50 | scale=2 team=2 cost=4 lockFree=2 | infra=$     7 ops=   5h TCO=$   132/mo
  Google Apigee           | score=1.75 | scale=2 team=2 cost=1 lockFree=2 | infra=$  1503 ops=   2h TCO=$  1553/mo
  =&gt; WINNER: Kong 3.9 OSS (DB-less) (4.75) | runner-up: Plain Nginx (3)

Scenario: C. Serverless Startup on AWS (3 devs, no Ops, Lambda, 2M req/mo)
  AWS API Gateway         | score=4.70 | scale=5 team=5 cost=5 lockFree=2 | infra=$     2 ops= 1.5h TCO=$  39.5/mo
  Kong 3.9 OSS (DB-less)  | score=4.15 | scale=5 team=5 cost=2 lockFree=4 | infra=$    25 ops=   8h TCO=$   225/mo
  Spring Cloud Gateway    | score=2.20 | scale=4 team=1 cost=1 lockFree=4 | infra=$    40 ops=  10h TCO=$   290/mo
  Plain Nginx             | score=2.05 | scale=2 team=2 cost=1 lockFree=5 | infra=$    25 ops=  12h TCO=$   325/mo
  Google Apigee           | score=1.75 | scale=2 team=2 cost=1 lockFree=2 | infra=$  1503 ops=   2h TCO=$  1553/mo
  =&gt; WINNER: AWS API Gateway (4.7) | runner-up: Kong 3.9 OSS (DB-less) (4.15)

Scenario: D. Banking/Insurance Team (15 Java devs, no Lua/Ops team, K8s, 30M req/mo)
  Spring Cloud Gateway    | score=4.55 | scale=4 team=5 cost=5 lockFree=4 | infra=$   150 ops=   4h TCO=$   250/mo
  Kong 3.9 OSS (DB-less)  | score=3.90 | scale=5 team=3 cost=4 lockFree=4 | infra=$   120 ops=   8h TCO=$   320/mo
  Plain Nginx             | score=3.00 | scale=2 team=2 cost=4 lockFree=5 | infra=$   120 ops=  12h TCO=$   420/mo
  AWS API Gateway         | score=2.60 | scale=2 team=2 cost=5 lockFree=2 | infra=$   105 ops=   5h TCO=$   230/mo
  Google Apigee           | score=1.80 | scale=2 team=2 cost=1 lockFree=2 | infra=$  1545 ops=   2h TCO=$  1595/mo
  =&gt; WINNER: Spring Cloud Gateway (4.55) | runner-up: Kong 3.9 OSS (DB-less) (3.9)

Scenario: E. B2B API Platform (200 partners, monetization &amp; dev portal, 80M req/mo)
  Google Apigee           | score=4.30 | scale=5 team=5 cost=4 lockFree=2 | infra=$  1620 ops=   2h TCO=$  1670/mo
  Kong 3.9 OSS (DB-less)  | score=3.90 | scale=3 team=5 cost=4 lockFree=4 | infra=$   120 ops=  64h TCO=$  1720/mo
  Plain Nginx             | score=3.70 | scale=2 team=5 cost=4 lockFree=5 | infra=$   120 ops=  72h TCO=$  1920/mo
  AWS API Gateway         | score=2.75 | scale=2 team=2 cost=5 lockFree=2 | infra=$   280 ops=  40h TCO=$  1280/mo
  Spring Cloud Gateway    | score=2.55 | scale=2 team=1 cost=4 lockFree=4 | infra=$   150 ops=  70h TCO=$  1900/mo
  =&gt; WINNER: Google Apigee (4.3) | runner-up: Kong 3.9 OSS (DB-less) (3.9)

=== SENSITIVITY CHECK 1 (VOLUME-ONLY SWEEP, NO OPS YET) ===
Scenario: C-Volume: Same AWS team (no Ops yet, steady + Plans, 20M req/mo)
  AWS API Gateway         | score=4.70 | scale=5 team=5 cost=5 | infra=$    70 ops= 1.5h TCO=$ 107.5/mo
  Kong 3.9 OSS (DB-less)  | score=4.40 | scale=5 team=5 cost=3 | infra=$   120 ops=   8h TCO=$   320/mo
  Spring Cloud Gateway    | score=2.45 | scale=4 team=1 cost=2 | infra=$   150 ops=  10h TCO=$   400/mo
  =&gt; CURRENT WINNER AT 20M req/mo: AWS API Gateway (4.7) — raise monthlyReqMillions &gt; 40 to watch Kong overtake AWS.

=== SENSITIVITY CHECK 2 (100x GROWTH + HIRED 1 OPS) ===
Scenario: C-Scaled: Same Startup grows 100x (200M req/mo, hired 1 Ops, needs Plans)
  Kong 3.9 OSS (DB-less)  | score=4.90 | infra=$   120 ops=   4h TCO=$   220/mo
  Plain Nginx             | score=3.85 | infra=$   120 ops=  12h TCO=$   420/mo
  AWS API Gateway         | score=3.25 | infra=$   700 ops= 1.5h TCO=$ 737.5/mo
  =&gt; DECISION FLIP: AWS API Gateway -&gt; Kong 3.9 OSS (DB-less) once steady volume &amp; plan cost cross break-even (~53M req/mo TCO with 1 Ops).</div>

<p>Read every winner above — <strong>five realistic scenarios, five different winners!</strong> Plain Nginx wins Scenario A (<code>cuongthai.com</code>), Kong 3.9 OSS wins Scenario B (LabFlow polyglot MVP — note that Plain Nginx has the same low <code>$25</code> infra cost at 2M req/mo, yet still loses clearly due to <code>12h/mo</code> hand-rolled ops effort and poor Scale/Team fit for API plans), AWS API Gateway wins Scenario C (early AWS serverless team), Spring Cloud Gateway wins Scenario D (15-dev all-Java enterprise team without a Lua/Ops group), and Google Apigee wins Scenario E once you honestly count the 60 engineering hours/month required to build and maintain a 200-partner Developer Portal + billing flow. Even better: look at the two sensitivity checks — <strong>C-Volume</strong> isolates monthly traffic alone (AWS still leads at <code>20M req/mo</code>, and flips to Kong once steady volume crosses <code>40M req/mo</code>), while <strong>C-Scaled</strong> shows the full 100x flip once the startup hires 1 Ops engineer and crosses the <code>~53M req/mo</code> TCO break-even.</p>

<h4>Demo 3 (runnable locally) — Zero-downtime gateway migration (Strangler Fig + instant rollback)</h4>
<p>When an interviewer asks <em>&quot;Suppose you start on plain Nginx (or AWS API Gateway) and two years later you need to migrate to Kong — won&#39;t that take the site down?&quot;</em>, show them you know the <strong>parallel migration playbook</strong>. <code>chay/api-gateway-7-4-bang-chon/03-kiem-thu-di-cu-song-song.mjs</code> runs an Edge Switcher (<code>:21405</code>) in front of Old Gateway (<code>old-gw-nginx</code> on <code>:21406</code>) and New Gateway (<code>new-gw-kong</code> on <code>:21407</code>), both routing to two real upstreams (<code>rooms-service</code> on <code>:21408</code> and <code>bookings-service</code> on <code>:21409</code>). It walks through three live phases: (1) 0% public traffic + internal canary header check, (2) 20% live canary split, and (3) a simulated <code>502</code> misconfiguration on the new gateway followed by instant rollback to 0%:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Excerpt from chay/api-gateway-7-4-bang-chon/03-kiem-thu-di-cu-song-song.mjs</span>
const forceNew = req.headers['x-gw-canary'] === 'new';
const pickNew = forceNew || (canaryPercent &gt; 0 &amp;&amp; (seq % Math.round(100 / canaryPercent)) === 0);
const targetPort = pickNew ? PORT_GW_NEW : PORT_GW_OLD;</code></pre>

<p>Run it locally: <code>node chay/api-gateway-7-4-bang-chon/03-kiem-thu-di-cu-song-song.mjs</code></p>
<div class="out">=== PHASE 1: 0% PUBLIC TRAFFIC, INTERNAL CANARY HEADER VERIFICATION ===
old: status=200 gw=old-gw-nginx body={"service":"rooms-service","path":"/rooms","ok":true}
new: status=200 gw=new-gw-kong body={"service":"rooms-service","path":"/rooms","ok":true}
body_identical=true contract_header_match=true

=== PHASE 2: 20% CANARY MIGRATION (10 LIVE REQUESTS) ===
traffic_split: old=8 new=2 ok200=10 err5xx=0

=== PHASE 3: NEW GATEWAY 502 INCIDENT &amp; INSTANT ROLLBACK TO 0% ===
canary_probe_after_bad_config: status=502 gw=new-gw-kong
after_rollback_to_0pct: recovered_on_old_gw=5/5 status=200 zero_downtime=true</div>

<h4>Corresponding Kong 3.9 OSS declarative config (<code>kong.yml</code>) &amp; <code>curl</code> verification</h4>
<p><em>(This Kong section was NOT executed on the authoring machine because Docker and Kong are not installed here; the equivalent portable contract behavior was executed live in Node.js Demo 1 above. Use this <code>kong.yml</code> with the official <code>kong:3.9</code> Docker image in DB-less mode on your own machine.)</em></p>

<pre><code class="language-yaml"><span class="tok-comment"># kong.yml — Portable Edge Contract on Kong 3.9 OSS (DB-less, _format_version: "3.0")</span>
<span class="tok-comment"># Not executed on the authoring machine — run locally with Docker (KONG_DATABASE=off)</span>
_format_version: "3.0"
_transform: true

consumers:
  - username: team-free
    keyauth_credentials:
      - key: key-lab-free-01
  - username: team-pro
    keyauth_credentials:
      - key: key-lab-pro-01

services:
  - name: rooms-service
    url: http://rooms-service:4001
    routes:
      - name: rooms-route
        paths: ["/api/rooms"]
        methods: ["GET"]
        strip_path: true
  - name: bookings-service
    url: http://bookings-service:8081
    routes:
      - name: bookings-route
        paths: ["/api/bookings"]
        methods: ["GET", "POST"]
        strip_path: true

plugins:
  - name: key-auth
    config:
      key_names: ["x-api-key"]
      hide_credentials: true
  <span class="tok-comment"># Only strip x-user-role: key-auth runs first and already overwrites Kong&#39;s X-Consumer-* headers;</span>
  <span class="tok-comment"># removing x-consumer-id here would wipe the authenticated consumer ID that key-auth just attached.</span>
  - name: request-transformer
    config:
      remove:
        headers: ["x-user-role"]
  - name: rate-limiting
    consumer: team-free
    config:
      minute: 2
      policy: local
      fault_tolerant: true
  - name: correlation-id
    config:
      header_name: X-Correlation-Id
      echo_downstream: true</code></pre>

<p><strong>Prerequisite before running <code>curl</code>:</strong> <code>kong.yml</code> routes to <code>http://rooms-service:4001</code> and <code>http://bookings-service:8081</code>, so start both real upstream services on the same Docker network first — or temporarily change those two <code>url:</code> values to <code>http://host.docker.internal:21402</code> and <code>http://host.docker.internal:21403</code> with two local mock HTTP servers listening on your host (on Linux Docker, add <code>--add-host=host.docker.internal:host-gateway</code>). If you start only the <code>kong:3.9</code> container without reachable upstreams, calls 2 and 3 will return <code>502 Bad Gateway</code> (while calls 1 and 4 are still rejected at the Kong edge with <code>401</code> and <code>429</code>). Once <code>kong:3.9</code> and both upstreams are running (proxy on <code>8000</code>, Admin API bound strictly to <code>127.0.0.1:8001</code>), run the exact same contract checks from your terminal without putting raw keys directly in flags:</p>

<pre><code class="language-bash"><span class="tok-comment"># Not executed on authoring machine — run against your local Kong 3.9 Docker container</span>
LAB_KEY=key-lab-free-01
curl -i http://127.0.0.1:8000/api/rooms
curl -i -H "x-api-key: $LAB_KEY" -H "x-user-role: superadmin" http://127.0.0.1:8000/api/rooms
curl -i -X POST -H "x-api-key: $LAB_KEY" http://127.0.0.1:8000/api/bookings
curl -i -X POST -H "x-api-key: $LAB_KEY" http://127.0.0.1:8000/api/bookings</code></pre>

<p><strong>What you will observe on your local Kong 3.9 container (with both upstreams running):</strong> the first call without <code>x-api-key</code> returns <code>401 Unauthorized</code>; the second call strips the spoofed <code>x-user-role: superadmin</code> header while keeping Kong&#39;s authenticated <code>X-Consumer-ID</code> / <code>X-Consumer-Username</code> headers intact and returns <code>200 OK</code> with <code>RateLimit-Remaining: 1</code> and <code>X-Correlation-Id</code>; the third call returns <code>200 OK</code> with <code>RateLimit-Remaining: 0</code>; and the fourth call returns <code>429 Too Many Requests</code> with <code>Retry-After</code> (RFC 6585). For multi-node Kong deployments, switch <code>policy: local</code> to <code>policy: redis</code> as covered in <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-3-2-redis-cum">Lesson 3.2</a>. Remember also that <code>developer.konghq.com</code> documents newer licensed versions (such as 3.17, released 21/12/2026), so verify plugin availability against <code>kong:3.9</code> OSS before adding anything beyond this core list.</p>

<h3>6. The attacker&#39;s angle, real incidents, and how a wrong gateway choice creates outages</h3>
<div class="callout danger">
  <p><strong>How attackers exploit a mismatched gateway decision:</strong></p>
  <ul>
    <li><strong>Denial of Wallet (<code>OWASP API4:2023 Unrestricted Resource Consumption</code>):</strong> A small team picks a pay-per-request cloud gateway, forgets to configure strict throttling and billing alerts, and gets hit by an automated scraping loop — the site stays &quot;up&quot; while the credit card melts.</li>
    <li><strong>Unpatched &amp; misconfigured self-hosted gateways (<code>OWASP API8:2023 Security Misconfiguration</code>):</strong> A 3-person team with zero Ops bandwidth installs a heavy self-hosted gateway (or worse, an abandoned project like <code>express-gateway</code>), exposes the Admin API publicly, or leaves known proxy CVEs unpatched for months. We will dissect direct bypasses, exposed Admin APIs, and hardening step by step in <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-8-2-tan-cong">Lesson 8.2</a> and <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-8-3-bao-mat-admin">Lesson 8.3</a>.</li>
    <li><strong>Global config blast radius (Real incident — Meta / Facebook, 04/10/2021):</strong> According to Meta&#39;s official engineering postmortem, a routine maintenance command accidentally severed backbone network connectivity, a bug in their audit tool failed to block the command, and their DNS servers automatically withdrew BGP (the global network routing protocol that tells the Internet how to reach a server) advertisements — taking the platform offline globally. The lesson for gateway selection is sobering: <strong>no gateway brand saves you from unreviewed edge changes</strong>. Whether you choose Nginx, Kong, AWS API Gateway, or Spring Cloud Gateway, your config review, staging validation, and rollback speed matter as much as the software name.</li>
    <li><strong>Real production reminder from <code>cuongthai.com</code> (18/08/2026):</strong> Even on a lean single-VPS Nginx stack, building the backend with the wrong Dockerfile (Alpine/musl paired with a glibc Prisma engine — two incompatible system C libraries inside Docker images) passed build and push checks, then crashed the backend in a restart loop and caused roughly seven minutes of <code>502</code> errors at the front door. Adding a heavier gateway layer before your team has automated smoke-tests and rollback discipline only multiplies the places a release can break.</li>
  </ul>
</div>

<div class="pitfall co-tieu-de"><p><strong>Trap 3 — doing a &quot;Big Bang&quot; gateway swap overnight.</strong> Switching DNS directly from Nginx to Kong (or from AWS API Gateway to Spring Cloud Gateway) at 2 AM without running both in parallel causes silent header mismatches, broken CORS preflights, or dropped webhooks. Prevention: always keep both gateways alive behind a traffic switcher (DNS weights, Cloudflare/ALB rules, or an edge router like Demo 3), run your automated contract suite at 0% public traffic first, ramp slowly (5% -&gt; 20% -&gt; 100%), and verify that 0% rollback works before moving a single real user.</p></div>

<h3>How companies do this in practice</h3>
<p>Real engineering teams do not decide their API gateway in a heated Slack thread — they write a short, one-page <strong>ADR (Architecture Decision Record)</strong> and commit it right beside the code (you can study full ADR templates and lifecycle further in <a href="/courses/software-architecture/learn?lessonSlug=swarch-2-3-adr">Software Architecture 2.3</a> and <a href="/courses/software-architecture/learn?lessonSlug=swarch-4-5-chon-phong-cach">Software Architecture 4.5</a>):</p>

<pre><code class="language-text">ADR-007: Choose Kong 3.9 OSS (DB-less) for LabFlow Multi-Service API Gateway
Status: Accepted (Review trigger: &gt;100M req/mo OR &gt;50 external paid B2B partners)

1. Context:
   - 3 services (Node.js rooms, Spring Boot bookings, notifications) + web/mobile clients.
   - Need Free/Pro API keys, Redis rate limiting (429 + Retry-After), JWT verification at edge.
   - Team: 4 backend engineers (Node.js + Java), Docker Compose / K8s target, tight budget.

2. Decision:
   - Use Kong 3.9 OSS in DB-less mode (kong.yml in Git + decK diff/sync in CI).
   - Keep business logic and BFF aggregation in Node.js/Spring services, NOT in Lua plugins.

3. Alternatives Rejected:
   - Plain Nginx: hand-coding per-consumer quotas and multi-node Redis counters adds maintenance risk.
   - AWS API Gateway: team runs non-AWS VPS/Docker today; avoids per-request bill surprise &amp; VTL lock-in.
   - Spring Cloud Gateway: team is polyglot (Node.js primary), and JVM RAM overhead is unnecessary here.
   - Google Apigee: overkill without a 100+ external partner Developer Portal requirement.

4. Consequences &amp; Operational Guardrails:
   - Gateway config lives in Git with mandatory PR review and staging smoke-tests first.
   - Admin API locked to 127.0.0.1 / private VPC only; never exposed to the public Internet.
   - Every consumer gets a revocable key; track p95 latency and 5xx rate per route.
   - Exit plan: portable HTTP contract verified by automated tests + Strangler Fig rollback.</code></pre>

<p>Notice how every production habit ties together: Git-tracked config with peer review, staging verification before production, Admin API locked off the public Internet, revocable per-client keys, per-route <code>p95</code> and <code>5xx</code> dashboards, and explicit <strong>review triggers</strong> telling future engineers exactly when it is time to revisit the decision. As you grow into Kubernetes or large distributed architectures later, you will also connect this choice with Ingress / Gateway API in <a href="/courses/kubernetes">Kubernetes</a>, resilience patterns in <a href="/courses/distributed-systems">Distributed Systems</a>, and edge DDoS defense in <a href="/courses/ddos-protection">DDoS Protection</a> (or follow the <a href="/roadmap/backend">Backend</a> and <a href="/roadmap/system-design">System Design</a> roadmaps).</p>

<h3>What interviewers will ask</h3>
<p>Defend any gateway decision using the <strong>4-step interview formula</strong>: <em>(1) Clarify the 4 axes first -&gt; (2) State one clear choice -&gt; (3) Name the trade-offs honestly -&gt; (4) Give the exact threshold that would flip your choice.</em> (For full 5-minute system diagrams and large-scale rate limiter design, see <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-9-1-phong-van">Lesson 9.1</a>.)</p>

<ol>
  <li><strong>[Intern / Fresher] &quot;Why did you use plain Nginx on your personal project instead of Kong or AWS API Gateway?&quot;</strong>
    <ul>
      <li><em>Model answer:</em> &quot;My site runs a Next.js frontend and one Express backend on a single 6 GB RAM VPS operated by one person, with no external API plans. Plain Nginx already handles TLS termination, reverse proxy, and caching with minimal RAM. Adding Kong or a JVM gateway would consume scarce memory and add another component to patch without solving a real problem today. If I later split into 3+ polyglot services and sell API tiers, I would move to DB-less Kong 3.9 OSS.&quot;</li>
      <li><em>Likely follow-up (&quot;why / what if&quot;):</em> &quot;What specific feature would force you off plain Nginx first?&quot; (Answer: per-consumer API plans with distributed Redis rate limiting returning RFC 6585 <code>429</code> + <code>Retry-After</code>, or frequent multi-team route changes where hand-editing <code>nginx.conf</code> becomes error-prone.)</li>
      <li><em>Common mistake:</em> Apologizing with &quot;I didn&#39;t have time to install Kong&quot; instead of defending simplicity as a deliberate architectural decision.</li>
    </ul>
  </li>
  <li><strong>[Junior / 1–2 years] &quot;We are a 4-developer startup on AWS Lambda with no DevOps engineer. Should we deploy Kong OSS because it&#39;s free?&quot;</strong>
    <ul>
      <li><em>Model answer:</em> &quot;No — &#39;free license&#39; is not free TCO. With zero DevOps staff and Lambda backends, running HA Kong (2+ nodes, Redis, TLS/CVE patching, on-call) costs far more in engineering hours than AWS HTTP API&#39;s pay-per-request bill at early traffic. I would start with AWS API Gateway (HTTP API first unless Usage Plans or direct WAF require REST API), set strict throttling and billing alarms, avoid VTL business logic, and revisit Kong OSS only when steady monthly traffic crosses our TCO break-even point.&quot;</li>
      <li><em>Likely follow-up (&quot;why / what if&quot;):</em> &quot;Your AI report endpoint takes 90 seconds — does AWS API Gateway still fit?&quot; (Answer: No for synchronous calls, because default integration timeout is ~29–30s; switch to an async job + polling/WebSocket or stream pattern instead of holding an HTTP request open.)</li>
      <li><em>Common mistake:</em> Comparing only the <code>$0</code> OSS license against the cloud bill while ignoring engineering ops hours and HA requirements.</li>
    </ul>
  </li>
  <li><strong>[Mid / Senior 3+ years] &quot;Our company has 15 Java/Spring Boot developers and no platform team. Why not Kong?&quot;</strong>
    <ul>
      <li><em>Model answer:</em> &quot;Here the Team axis dominates. Kong is faster per MB of RAM, but it introduces a second stack (OpenResty/Lua/decK) that nobody on the Java team owns. Spring Cloud Gateway lets all 15 engineers reuse Spring Security, Micrometer, and one CI pipeline — picking the WebMVC starter with Java 21 virtual threads if existing filters are servlet-based, or WebFlux only if every filter is strictly non-blocking. The trade-off we accept is higher base JVM RAM and owning Spring CVE upgrades.&quot;</li>
      <li><em>Likely follow-up (&quot;why / what if&quot;):</em> &quot;What if the company acquires a Node.js and Python team next year?&quot; (Answer: Keep Spring Cloud Gateway strictly HTTP-agnostic — no Java-specific serialization leaked to clients — or place a lightweight edge proxy like Nginx/Kong in front if multi-language platform needs outgrow the Java team.)</li>
      <li><em>Common mistake:</em> Recommending Kong purely because &quot;Nginx/C is faster than JVM&quot; without checking whether the team can actually operate and debug it at 3 AM.</li>
    </ul>
  </li>
  <li><strong>[Senior / Tech Lead] &quot;Management fears AWS vendor lock-in and wants to ban managed gateways. How do you respond?&quot;</strong>
    <ul>
      <li><em>Model answer:</em> &quot;Lock-in is driven by proprietary logic inside the gateway, not by using a managed gateway itself. If we freeze a portable HTTP/OpenAPI edge contract — standard JWT/API key headers, RFC 6585 <code>429</code>, zero VTL business transformations, and IaC (Infrastructure as Code — declaring infrastructure in versioned code) in Git — we get managed reliability today while keeping an exit path open. When we do migrate, we verify the new gateway with automated contract tests at 0% public traffic and shift traffic gradually via Strangler Fig canary routing with instant 0% rollback.&quot;</li>
      <li><em>Likely follow-up (&quot;why / what if&quot;):</em> &quot;How do you verify that an engineer didn&#39;t accidentally introduce a lock-in feature six months later?&quot; (Answer: Enforce PR review rules blocking VTL/custom Lua business logic and run the automated portability contract test suite in CI.)</li>
      <li><em>Common mistake:</em> Treating vendor lock-in as all-or-nothing, or proposing a risky &quot;Big Bang&quot; weekend migration with no parallel verification.</li>
    </ul>
  </li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
  <ol>
    <li><strong>Verify the portable contract locally:</strong> Run <code>node chay/api-gateway-7-4-bang-chon/01-cung-hop-dong-hai-cong.mjs</code> and confirm both gateways pass with <code>behavioral_diffs=0 verdict=PORTABLE_MATCH</code>. Then intentionally break one gateway (for example, change <code>retry-after</code> in <code>startPortableGateway</code> for only <code>aws-http-portable-sim</code> from <code>'60'</code> to <code>'30'</code>) and re-run to watch the contract test catch <code>verdict=LOCKIN_DRIFT</code>. Revert your edit afterwards.</li>
    <li><strong>Run your own TCO sensitivity test:</strong> Open <code>chay/api-gateway-7-4-bang-chon/02-bo-cham-diem-bang-chon.mjs</code>, inspect <code>ASSUMPTIONS</code> and <code>SCENARIOS</code>, and test two changes: (a) increase <code>engineerHourlyUsd</code> from <code>25</code> to <code>60</code> and observe how much faster managed gateways win for small teams; (b) change <code>volumeSweepC.monthlyReqMillions</code> (starting at <code>20</code> where <code>AWS API Gateway</code> still wins, with <code>hasOps: false</code> held constant) until you find the exact score flip threshold (&gt;<code>40</code>M req/mo) where <code>Kong 3.9 OSS (DB-less)</code> overtakes <code>AWS API Gateway</code>, and compare that with the pure TCO break-even point (~<code>81</code>M req/mo without Ops, or ~<code>53</code>M req/mo in <code>scaledC</code> after hiring 1 Ops).</li>
    <li><strong>Trace the parallel migration &amp; rollback:</strong> Run <code>node chay/api-gateway-7-4-bang-chon/03-kiem-thu-di-cu-song-song.mjs</code>, inspect how <code>x-gw-canary: new</code> isolates verification before shifting <code>canaryPercent</code> to <code>20</code>, and confirm Phase 3 rolls back cleanly to <code>recovered_on_old_gw=5/5</code>.</li>
    <li><strong>Defend your own LabFlow gateway ADR (no full solution given — write it in your own words):</strong> Using the ADR template in the &quot;How companies do this in practice&quot; section, write a 1-page decision record for your <strong>LabFlow</strong> project (Node.js rooms + Spring Boot bookings + notifications). Requirement: state your exact numbers/constraints on all 4 axes (Scale, Team, TCO, Vendor Lock-in), name at least 2 rejected alternatives with specific reasons, and write 1 concrete trigger that would make you change gateway later. <em>Hint: you will put this exact decision to work in <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-7-5-lab">Lab 7.5</a>.</em></li>
  </ol>
  <p><strong>Done when:</strong> you have run all three scripts locally with clean exit code 0, observed both <code>PORTABLE_MATCH</code> and <code>LOCKIN_DRIFT</code> in Demo 1, identified your custom break-even volume in Demo 2, and written a 1-page LabFlow gateway ADR you can explain aloud in under 90 seconds.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">TCO (Total Cost of Ownership)</span><span class="v">The full monthly cost of a gateway: infrastructure/usage bills + commercial licenses + engineering hours spent operating and patching it.</span></div>
  <div class="kv"><span class="k">Vendor Lock-in</span><span class="v">The switching cost of leaving a provider, driven mainly by proprietary gateway logic (VTL, XML policies, custom Lua) rather than basic HTTP routing.</span></div>
  <div class="kv"><span class="k">Exit Strategy</span><span class="v">A pre-planned way to migrate off a gateway without breaking clients, combining a portable HTTP contract with parallel canary traffic shifting.</span></div>
  <div class="kv"><span class="k">Portable Edge Contract</span><span class="v">The standard HTTP surface (paths, JWT/API key headers, 401/429 + Retry-After, correlation ID) that behaves identically across different gateway engines.</span></div>
  <div class="kv"><span class="k">ADR (Architecture Decision Record)</span><span class="v">A short version-controlled document recording a technical choice, its constraints, rejected alternatives, trade-offs, and review triggers.</span></div>
  <div class="kv"><span class="k">Resume-Driven Development</span><span class="v">Anti-pattern of picking a complex tool (like multi-node Kong + DB for a tiny app) to decorate a CV rather than match real project constraints.</span></div>
  <div class="kv"><span class="k">Strangler Fig Migration</span><span class="v">Gradually replacing an old gateway by running the new one in parallel and shifting traffic incrementally (0% -&gt; 5% -&gt; 20% -&gt; 100%) with instant rollback.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>No API gateway is universally best; defend every choice across four axes: <strong>Scale &amp; traffic shape</strong>, <strong>Team &amp; ops ownership</strong>, <strong>True Cost (TCO)</strong>, and <strong>Vendor Lock-in</strong>.</li>
  <li>Plain Nginx wins tight single-VPS monoliths (like <code>cuongthai.com</code>); Kong 3.9 OSS (DB-less) wins polyglot multi-service backends with API plans; AWS API Gateway wins serverless AWS teams without Ops; Spring Cloud Gateway wins 100% Java teams; Google Apigee wins large external B2B API ecosystems needing a Developer Portal and monetization.</li>
  <li>Never compare a <code>$0</code> open-source license against a cloud invoice while ignoring engineering hours, HA nodes, and commercial plugin cliffs (such as <code>openid-connect</code> or <code>mtls-auth</code> on Kong).</li>
  <li>Prevent deep lock-in by keeping a <strong>portable HTTP edge contract</strong>, keeping business logic out of VTL/XML/custom Lua, and storing declarative config in Git.</li>
  <li>Prove your exit strategy with automated contract tests and <strong>parallel Strangler Fig migration</strong> (0% canary header -&gt; gradual split -&gt; instant 0% rollback), never a blind overnight Big Bang cutover.</li>
  <li>In interviews, follow the 4-step defense: clarify constraints -&gt; pick one tool -&gt; admit trade-offs -&gt; state the exact trigger that flips the decision. Next up: apply this table in <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-7-5-lab">Lab 7.5</a> and prepare for single-point-of-failure incidents in <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-8-1-diem-chet">Lesson 8.1</a>.</li>
</ul>

<a class="link-card" href="https://developer.konghq.com/gateway/" target="_blank" rel="noopener">
  <span class="lc-ico">🦍</span>
  <span class="lc-body"><span class="lc-title">Kong Gateway Official Documentation</span><span class="lc-sub">Verify OSS vs. licensed plugins, DB-less configuration, and architecture details before locking in your TCO table.</span></span>
</a>
<a class="link-card" href="https://docs.aws.amazon.com/apigateway/latest/developerguide/welcome.html" target="_blank" rel="noopener">
  <span class="lc-ico">☁️</span>
  <span class="lc-body"><span class="lc-title">AWS API Gateway Developer Guide</span><span class="lc-sub">Compare HTTP API vs. REST API capabilities, quotas, throttling, and integration limits directly from AWS.</span></span>
</a>
<a class="link-card" href="https://docs.cloud.google.com/apigee/docs" target="_blank" rel="noopener">
  <span class="lc-ico">🏢</span>
  <span class="lc-body"><span class="lc-title">Google Cloud Apigee Documentation</span><span class="lc-sub">Inspect enterprise API Product governance, Developer Portal, analytics, and Apigee X / hybrid deployment models.</span></span>
</a>
<a class="link-card" href="https://docs.spring.io/spring-cloud-gateway/reference/" target="_blank" rel="noopener">
  <span class="lc-ico">🍃</span>
  <span class="lc-body"><span class="lc-title">Spring Cloud Gateway Reference Documentation</span><span class="lc-sub">Official reference for WebFlux vs. WebMVC starters, predicates, filters, and Spring ecosystem integration.</span></span>
</a>
<a class="link-card" href="https://microservices.io/patterns/apigateway.html" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Microservices.io — API Gateway Pattern</span><span class="lc-sub">Concise architectural trade-offs, benefits, drawbacks, and when to split into BFFs vs. a shared gateway.</span></span>
</a>
<a class="link-card" href="https://engineering.fb.com/2021/10/05/networking-traffic/outage-details/" target="_blank" rel="noopener">
  <span class="lc-ico">🚨</span>
  <span class="lc-body"><span class="lc-title">Meta Engineering — Details of the October 4, 2021 Outage</span><span class="lc-sub">Official postmortem illustrating how an unblocked configuration change at the network edge can take down an entire platform.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 7 · Bài 7.4 · Chọn gateway nào</span>
<h2>Bảng chọn gateway bảo vệ được trước mọi câu vặn khi phỏng vấn</h2>
<p class="lead">Qua <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-7-1-kong-vs-nginx">Bài 7.1 (Kong so với Nginx thuần)</a>, <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-7-2-cloud">Bài 7.2 (AWS API Gateway và Google Apigee)</a> và <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-7-3-spring-node">Bài 7.3 (Spring Cloud Gateway và Node.js)</a>, bạn đã mổ xẻ từng họ cổng vào API. Nhưng bước vào buổi phỏng vấn backend hay buổi duyệt kiến trúc ở công ty, thuộc tính năng thôi là chưa đủ — người phỏng vấn sẽ vặn ngay: <em>&quot;Sao không dùng mỗi Nginx cho nhẹ?&quot;</em>, <em>&quot;Lưu lượng tăng 50 lần thì hoá đơn sao?&quot;</em>, hay <em>&quot;Dùng AWS rồi lỡ bị khoá chặt nhà cung cấp thì sao?&quot;</em>. Bài này trao cho bạn <strong>bộ khung 4 trục (Quy mô · Đội · Chi phí thật · Khoá chặt nhà cung cấp)</strong>, ba kịch bản Node.js chạy thật kiểm chứng tính di động, tính TCO và di cư không gián đoạn, cùng mẫu hồ sơ quyết định kiến trúc (ADR) một trang để bạn bình tĩnh bảo vệ lựa chọn của mình.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/system-design/learn?lessonSlug=sysd-1-3-chi-phi">System Design 1.3 (Mô hình chi phí: VPS, cloud và dịch vụ managed)</a>, <a href="/courses/system-design/learn?lessonSlug=sysd-2-1-mot-may">System Design 2.1 (Giai đoạn 1: mọi thứ trên một VPS)</a>, <a href="/courses/cloud-aws/learn?lessonSlug=aws-0-2-cloud-vs-vps">AWS 0.2 (Cloud so với VPS bạn đang chạy)</a>, <a href="/courses/cloud-aws/learn?lessonSlug=aws-8-4-khi-nao">AWS 8.4 (Khi nào serverless (không) hợp)</a> và <a href="/courses/interview-prep/learn?lessonSlug=pv-7-3-system-design">Phỏng vấn IT 7.3 (System design cho junior: khung bốn bước)</a>: bạn đã nắm bức tranh chi phí chung giữa VPS với cloud và khung trả lời phỏng vấn cơ bản. Bài này KHÔNG giảng lại phần đó — mà biến chúng thành <strong>bảng chọn chuyên biệt cho tầng API Gateway, mô hình tính điểm hoà vốn, bài kiểm chứng lối thoát và cách đối đáp câu vặn</strong>.</p></div>

<h3>1. Vì sao câu &quot;em chọn Kong cho mọi dự án&quot; dễ rớt phỏng vấn — và 4 trục quyết định</h3>
<p>Quay lại hình ảnh toà nhà văn phòng nhiều công ty quen thuộc. Chọn API Gateway giống hệt việc chọn <strong>mô hình vận hành quầy lễ tân cho toà nhà</strong>:</p>
<ul>
  <li><strong>Nginx thuần</strong> giống một bác bảo vệ cực nhanh nhạy đứng ở sảnh, nhìn bảng chỉ tầng rồi hướng dẫn khách vào đúng cửa. Khi trong nhà chỉ có một hai phòng, cách này gọn, nhanh và không tốn thêm tiền thuê quầy.</li>
  <li><strong>Kong 3.9 OSS (DB-less)</strong> giống một quầy lễ tân chuyên nghiệp lắp sẵn máy quét thẻ, cửa xoay đếm lượt và sổ ghi khách (các plugin chuẩn). Bạn nắm trọn cuốn sổ quy định (<code>kong.yml</code>), chuyển sang toà nhà khác mang đi được, nhưng chính bạn phải bố trí người trực và bảo trì quầy.</li>
  <li><strong>AWS API Gateway</strong> giống việc thuê văn phòng trong toà nhà hạng A có sẵn lễ tân trực 24/7, tính phí theo từng lượt khách đi qua cửa. Lúc ít khách không phải lo tuyển người trực; nhưng khi khách đông đều hằng ngày, phí theo lượt cộng dồn lên rất nhanh.</li>
  <li><strong>Google Apigee</strong> giống cả một trung tâm quản lý đối tác thương mại: ngoài quầy lễ tân còn có cổng tự đăng ký cho đối tác ngoài (Developer Portal), hợp đồng gói cước (API Product) và báo cáo doanh thu cho hàng trăm công ty khách hàng.</li>
  <li><strong>Spring Cloud Gateway</strong> giống việc một công ty 100% kỹ sư Java cử chính hai người trong đội ra trực quầy lễ tân — ưu điểm là nói chung một ngôn ngữ, dùng chung sổ quy định nội bộ (Spring Security, Micrometer), đổi lại chính kỹ sư của bạn phải gánh thêm việc vá lỗi và giữ quầy chạy ổn định.</li>
</ul>

<p>Phỏng vấn viên kinh nghiệm không bao giờ tìm câu trả lời <em>&quot;gateway nào xịn nhất&quot;</em> vì thứ đó không tồn tại. Họ hỏi: <strong>&quot;Với ĐÚNG các ràng buộc này, gateway nào ít sai nhất — và điều kiện nào sẽ khiến bạn đổi sang loại khác?&quot;</strong> Thay vì nhảy thẳng vào tên công cụ, hãy lọc quyết định từ trên xuống qua 4 tầng ràng buộc:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Trục 1 — Quy mô (Scale)</span><span class="lz-v">Không chỉ là số request/giây (RPS): hãy đếm số service, số nhóm khách (consumer), hình dáng lưu lượng (đều đặn hay giật cục) và kiểu kết nối (REST ngắn hay chạy lâu/stream).</span></div>
  <div class="lz-layer"><span class="lz-k">Trục 2 — Đội ngũ (Team)</span><span class="lz-v">Có đội vận hành / DevOps trực sự cố 24/7 không? Đội viết thuần 1 ngôn ngữ (100% Java), đa ngôn ngữ (Node.js + Spring Boot + Python), hay chỉ có 1 người tự làm?</span></div>
  <div class="lz-layer"><span class="lz-k">Trục 3 — Chi phí thật (TCO)</span><span class="lz-v"><strong>TCO (Total Cost of Ownership — Tổng chi phí sở hữu)</strong> = tiền máy chủ hoặc tiền theo lượt gọi + tiền bản quyền (nếu cần tính năng trả phí) + giờ công kỹ sư cài đặt, vá lỗ hổng và trực sự cố mỗi tháng.</span></div>
  <div class="lz-layer"><span class="lz-k">Trục 4 — Khoá chặt nhà cung cấp (Vendor Lock-in)</span><span class="lz-v">12–24 tháng nữa muốn đổi sang cổng khác có đau không? Độ khoá chặt phụ thuộc vào việc bạn nhét bao nhiêu logic đặc thù (VTL — ngôn ngữ khuôn mẫu chuyển đổi dữ liệu của AWS, XML Apigee, Lua tự viết) vào cổng.</span></div>
</div>

<h4>Bảng chọn tổng hợp: đặt 5 ứng viên gateway lên cùng 4 trục</h4>
<p>Lưu ý: tự viết cổng bằng Node.js cố tình không đứng làm ứng viên cổng biên chính trong bảng này — như đã chứng minh ở <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-7-3-spring-node">Bài 7.3</a>, <code>express-gateway</code> đã ngừng duy trì, còn mã Node.js tự viết phát huy sức mạnh nhất ở <strong>lớp BFF (Backend-for-Frontend — tầng gộp cho từng màn hình) hoặc cổng nghiệp vụ mỏng đứng sau cổng biên</strong>.</p>

<table>
  <thead>
    <tr>
      <th>Ứng viên</th>
      <th>Trục 1: Quy mô &amp; kiểu lưu lượng</th>
      <th>Trục 2: Đội ngũ phù hợp nhất</th>
      <th>Trục 3: Hình dạng chi phí thật (TCO)</th>
      <th>Trục 4: Khoá chặt nhà cung cấp &amp; lối thoát</th>
      <th>Dấu hiệu &quot;KHÔNG nên chọn&quot;</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Nginx thuần</strong></td>
      <td>Hệ thống nguyên khối (monolith) hoặc 1–3 service nội bộ; chịu RPS đều rất tốt trên phần cứng nhỏ</td>
      <td>1 người vận hành hoặc đội nhỏ đã quen <code>nginx.conf</code>; không bán API nhiều gói</td>
      <td>Tiền hạ tầng thấp nhất (chạy chung VPS có sẵn); nhưng giờ công vọt mạnh nếu tự chế kiểm JWT, hạn mức đa node</td>
      <td><strong>Rất thấp:</strong> cấu hình mở, chạy được ở mọi VPS, VM, Docker hay Kubernetes</td>
      <td>Cần gói API Free/Pro, đếm hạn mức tập trung Redis trả <code>429</code> + <code>Retry-After</code>, hoặc hơn chục microservice đổi route liên tục</td>
    </tr>
    <tr>
      <td><strong>Kong 3.9 OSS (DB-less)</strong></td>
      <td>Hệ nhiều service (3–50+ service); lưu lượng cao đều đặn; cần gói API + đếm hạn mức qua Redis</td>
      <td>Đội đa ngôn ngữ (Node.js + Spring Boot + Go) hoặc có kỹ năng Docker/K8s/GitOps</td>
      <td>Chi phí máy chủ tăng theo bậc (2+ node HA + Redis); cần tính thêm giờ công vận hành và ranh giới plugin bản trả phí</td>
      <td><strong>Thấp–trung bình:</strong> tệp khai báo <code>kong.yml</code> nằm trong Git; dễ mang đi bất kỳ cloud hay máy chủ riêng nào nếu không viết Lua nghiệp vụ</td>
      <td>Chỉ có 1 monolith trên 1 VPS ít RAM, HOẶC đội nhỏ không có người vận hành và đã dùng thuần serverless AWS</td>
    </tr>
    <tr>
      <td><strong>AWS API Gateway (HTTP / REST)</strong></td>
      <td>Lưu lượng giật cục khó đoán; chạy sau là AWS Lambda; sản lượng thấp–trung bình dưới điểm hoà vốn</td>
      <td>Đội nhỏ <strong>không có DevOps riêng</strong>, hạ tầng đã nằm gọn trong AWS IAM/Lambda/SAM</td>
      <td>Giờ công vận hành gần bằng 0; tiền tính tuyến tính theo triệu request (+ băng thông ra), đội giá khi lưu lượng cao đều</td>
      <td><strong>Trung bình–cao:</strong> dễ rút nếu chỉ dùng HTTP/JWT chuẩn; rất khó rút nếu nhét VTL (ngôn ngữ khuôn mẫu chuyển đổi dữ liệu của AWS), Authorizer đặc thù AWS</td>
      <td>Backend đặt ở VPS ngoài AWS, request đồng bộ chạy lâu (&gt;29–30 giây timeout mặc định), hoặc lưu lượng đều rất lớn mà ngân sách chặt</td>
    </tr>
    <tr>
      <td><strong>Google Apigee</strong></td>
      <td>Hệ sinh thái API doanh nghiệp lớn (hàng chục đến hàng trăm đối tác B2B bên ngoài)</td>
      <td>Doanh nghiệp cần quản trị vòng đời API: Developer Portal (cổng nhà phát triển), API Product, Analytics và thu phí</td>
      <td>Phí nền tảng ban đầu cao, nhưng rẻ hơn nhiều tháng lương kỹ sư nếu tự xây và nuôi cổng đối tác + hệ thống tính cước</td>
      <td><strong>Trung bình–cao:</strong> chính sách Proxy XML và quy trình quản trị gắn đặc thù nền tảng Apigee</td>
      <td>Chỉ dùng cho microservice nội bộ, đồ án sinh viên, startup nhỏ chưa có nhu cầu bán API B2B quy mô lớn</td>
    </tr>
    <tr>
      <td><strong>Spring Cloud Gateway</strong></td>
      <td>Hệ microservice Java lưu lượng vừa đến lớn (starter WebFlux hoặc WebMVC + Java 21 Virtual Threads)</td>
      <td>Đội <strong>100% Java / Spring Boot</strong>, không có nhóm platform/Lua riêng, dùng chung Spring Security &amp; Micrometer</td>
      <td>Không tốn phí bản quyền; tốn RAM nền JVM hơn Nginx/Kong; đội tự gánh lịch vá lỗ hổng JVM/Spring và triển khai lại JAR</td>
      <td><strong>Thấp–trung bình:</strong> mã nguồn mở Spring chạy trên mọi VM/K8s, nhưng gắn vòng đời cổng vào hệ JVM</td>
      <td>Đội đa ngôn ngữ (chính là Node/Python/Go) hoặc VPS ít RAM</td>
    </tr>
  </tbody>
</table>

<h3>2. Trục 1 &amp; Trục 2 — Quy mô (Scale) và Đội ngũ (Team): những ngưỡng thật khiến quyết định đổi chiều</h3>
<p>Người mới rất hay hiểu &quot;quy mô&quot; chỉ là một con số như <em>&quot;10.000 request mỗi giây&quot;</em>. Ngoài đời, Nginx thuần trên một máy vừa phải vẫn gánh được lượng RPS khổng lồ, nhưng nhiều đội vẫn rời bỏ nó — vì sao? Vì <strong>quy mô tổ chức và độ phức tạp tính năng</strong> thường chạm trần trước tốc độ mạng:</p>
<ul>
  <li><strong>Tốc độ thay đổi route và số lượng service:</strong> Nếu bạn chỉ chuyển <code>/</code> vào Next.js và <code>/api</code> vào một backend Express, cả quý mới sửa cấu hình một lần. Nhưng khi 4 nhóm cùng phát triển 12 service và tuần nào cũng thêm API key cho đối tác mới, sửa tay <code>nginx.conf</code> trở thành cổ chai và nguồn gây lỗi.</li>
  <li><strong>Hình dáng lưu lượng (đều đặn so với giật cục):</strong> Cổng đăng ký môn học hoặc đặt phòng lab ban đêm gần như vắng tanh, tới giờ mở lớp mới dồn lên trong 15 phút — mô hình trả theo lượt trên cloud rất lợi. Ngược lại, một API nhận dữ liệu IoT chảy đều 24/7 lại lợi thế khi chạy máy chủ cố định tự quản lý.</li>
  <li><strong>Ai là người trực khi 2 giờ sáng cổng gặp sự cố?</strong> Cài Kong hay Spring Cloud Gateway không chỉ là gõ một lệnh Docker trong buổi chiều — phải có người gia hạn chứng chỉ, xử lý lúc Redis ngắt kết nối và vá lỗ hổng bảo mật (CVE). Nếu cả đội chỉ có 3 lập trình viên sản phẩm, trả tiền cho nhà cung cấp cloud gánh phần trực hạ tầng thường là khoản đầu tư rất khôn ngoan.</li>
</ul>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Chặng 0</span><span class="lz-t">1 VPS · Monolith</span><span class="lz-d">1–2 ứng dụng, 1 người vận hành, RAM chặt (như <code>cuongthai.com</code>). <strong>Nginx thuần</strong> thắng gọn — không tốn thêm RAM và không thêm điểm hỏng.</span></div>
  <div class="lz-step"><span class="lz-k">Chặng 1</span><span class="lz-t">Nhiều service / Gói API</span><span class="lz-d">3+ service (Node + Spring), gói Free/Pro, kiểm JWT ở cửa. Chọn <strong>Kong 3.9 OSS (DB-less)</strong> trên Docker/K8s, hoặc <strong>AWS HTTP/REST API</strong> nếu chạy serverless và không có Ops.</span></div>
  <div class="lz-step"><span class="lz-k">Chặng 2</span><span class="lz-t">Doanh nghiệp thuần 1 stack</span><span class="lz-d">10–30 kỹ sư Java, không có nhóm Lua/platform riêng, dùng chung chuẩn Spring Security &amp; Actuator. <strong>Spring Cloud Gateway</strong> giữ trọn một ngôn ngữ và một dây chuyền CI.</span></div>
  <div class="lz-step"><span class="lz-k">Chặng 3</span><span class="lz-t">Kinh doanh API B2B</span><span class="lz-d">Hàng trăm đối tác ngoài cần Developer Portal tự đăng ký, gói sản phẩm API và tính cước. <strong>Google Apigee</strong> thắng việc tự viết và tự nuôi cổng đối tác.</span></div>
</div>

<div class="note-ct"><p><strong>Tình huống thật — vì sao <code>cuongthai.com</code> cố tình giữ Nginx thuần:</strong> <code>cuongthai.com</code> chạy <code>Cloudflare (DNS + proxy) -&gt; nginx -&gt; Docker Compose</code> trên đúng MỘT VPS 6 GB RAM (Next.js, Express + TypeScript, PostgreSQL, Redis; ảnh/video lưu trên Cloudflare R2). Trên VPS đó, từng trăm MB RAM đều quý — trước đây build ảnh Docker ngay trên VPS từng bị hệ điều hành giết vì hết RAM (<code>exit 137</code>), nên giờ phải build ở một máy build riêng rồi kéo ảnh về VPS. Cả hệ chỉ có 1 người vận hành, 1 backend chính và không bán gói API cho đối tác ngoài. Nếu nhét thêm Kong (nhất là bản có CSDL) hay cổng chạy JVM lên đúng VPS 6 GB đó, ta chỉ tự bớt RAM và tăng thêm chỗ hỏng mà người dùng không nhận thêm lợi ích nào. Khi phỏng vấn, nói <em>&quot;em cố tình CHƯA cài Kong lên web cá nhân vì Nginx thuần đã đáp ứng tốt cả 4 trục&quot;</em> lại là điểm cộng rất lớn về tư duy kỹ sư.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy 1 — Chọn công nghệ để làm đẹp CV (Resume-Driven Development).</strong> Nhóm 4 sinh viên làm đồ án nhóm hoặc một startup mới có vài chục người dùng lại dựng nguyên cụm Kong + PostgreSQL + Prometheus + Grafana trên một máy chủ nhỏ trước khi làm xong 10 endpoint đầu tiên. Kết quả là nửa thời gian dự án mất vào gỡ lỗi mạng container và tràn RAM. Cách tránh: nhớ lại <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-0-9-bat-dau-khi-nao-can">Bài 0.9</a> — luôn bắt đầu bằng cổng đơn giản nhất đáp ứng ràng buộc HIỆN TẠI (Nginx thuần hoặc Kong 3.9 OSS DB-less một tệp <code>kong.yml</code>), và ghi rõ ngưỡng cụ thể nào mới kích hoạt bước nâng cấp.</p></div>

<h3>3. Trục 3 — Chi phí thật (TCO): hoá đơn cloud lộ thiên so với &quot;giá ẩn&quot; của đồ miễn phí</h3>
<p>Lỗi kinh điển nhất của ứng viên junior ở trục Chi phí là lấy <strong><code>$0</code> tiền bản quyền phần mềm mã nguồn mở</strong> so thẳng với <strong>hoá đơn cloud hằng tháng</strong>. Phần mềm mã nguồn mở &quot;miễn phí&quot; giống như được tặng một chú chó con — không mất tiền mua, nhưng tháng nào cũng tốn tiền ăn và công chăm. Hãy luôn tính <strong>TCO (Total Cost of Ownership — Tổng chi phí sở hữu)</strong> bằng đủ 3 rổ:</p>
<ol>
  <li><strong>Tiền hạ tầng hoặc tiền theo lượt trực tiếp:</strong> Máy chủ/container + Redis dùng chung + bộ cân bằng tải cho cổng tự chạy (chi phí tăng theo bậc máy chủ); HOẶC phí theo mỗi triệu request + phí cache + phí truyền dữ liệu ra ngoài (egress) cho cổng cloud (chi phí tăng tuyến tính theo lưu lượng).</li>
  <li><strong>Bậc thang bản quyền ẩn (license cliff):</strong> Theo kiểm chứng của khoá học trên <code>kong:3.9</code> OSS (giấy phép Apache-2.0), bản mã nguồn mở có sẵn <code>key-auth</code>, <code>jwt</code>, <code>oauth2</code>, <code>acl</code>, <code>cors</code>, <code>rate-limiting</code> (<code>local</code> hoặc <code>redis</code>), <code>proxy-cache</code> (kho <code>memory</code>), <code>correlation-id</code>, <code>http-log</code>, <code>prometheus</code>, <code>opentelemetry</code>. Nhưng các plugin như <code>openid-connect</code>, <code>rate-limiting-advanced</code>, <code>proxy-cache-advanced</code>, <code>canary</code> (plugin riêng) và <code>mtls-auth</code> thuộc bản trả phí. Tương tự, trên AWS thì HTTP API rẻ hơn REST API, nhưng hễ cần Usage Plan, Response Caching hay gắn AWS WAF trực tiếp là phải chuyển sang REST API (hoặc lắp thêm CloudFront/WAF). Phát hiện &quot;bậc thang bản quyền&quot; sau 6 tháng chạy thật sẽ phá vỡ ngân sách.</li>
  <li><strong>Giờ công kỹ sư và chi phí trực vận hành:</strong> Dựng dự phòng cao HA (ít nhất 2 node gateway để cổng không thành điểm chết duy nhất), thiết lập GitOps/<code>decK</code>, xoay khoá bí mật, thử nghiệm nâng bản và vá lỗ hổng bảo mật. Chỉ cần 8 giờ công kỹ sư mỗi tháng là đã vượt xa toàn bộ hoá đơn AWS HTTP API của một startup giai đoạn đầu!</li>
</ol>

<p><strong>Nếu một đối tác vô tình viết vòng lặp retry lỗi hoặc kẻ xấu xả request suốt đêm thì sao?</strong> Với mô hình trả tiền theo request trên cloud, lưu lượng đột biến lập tức đốt tiền trực tiếp vào hoá đơn nếu quên đặt trần giới hạn và cảnh báo ngân sách (rủi ro <strong>Denial of Wallet — tấn công đốt ví</strong> ở <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-7-2-cloud">Bài 7.2</a>). Với máy chủ tự chạy giá cố định (Nginx/Kong), hoá đơn máy chủ đứng yên — đổi lại lưu lượng xấu ngốn cạn CPU/RAM làm nghẽn hoặc trả <code>503</code>/<code>504</code> nếu thiếu rate limiting và timeout. Không mô hình nào tự động miễn nhiễm; mỗi mô hình chỉ biến rủi ro thành một dạng thiệt hại khác nhau (tiền hay độ sẵn sàng).</p>

<h3>4. Trục 4 — Khoá chặt nhà cung cấp (Vendor Lock-in) và nghệ thuật giữ &quot;lối thoát&quot; (Exit Strategy)</h3>
<p>Khi phỏng vấn, câu nói <em>&quot;em không dùng AWS API Gateway vì sợ vendor lock-in&quot;</em> nghe rất thuộc bài nếu bạn không giải thích được <strong>chính xác thứ gì tạo ra sự khoá chặt</strong>. Khoá chặt nhà cung cấp không phải công tắc Bật/Tắt, mà là một thang trượt phụ thuộc vào mức độ logic đặc thù bạn nhét vào tầng gateway:</p>
<ul>
  <li><strong>Gắn kết nông (rời đi trong vài ngày):</strong> Bạn chỉ dùng gateway cho những phép chuẩn HTTP: chia đường theo path/method, <code>strip_path</code>, kiểm JWT chuẩn qua JWKS (endpoint công khai phát public key để kiểm JWT) hoặc kiểm API key ở header, giới hạn lượt chuẩn RFC 6585 (<code>429</code> + <code>Retry-After</code> + <code>RateLimit-*</code>), CORS và access log dạng JSON. Mọi gateway lớn đều nói chung thứ ngôn ngữ này.</li>
  <li><strong>Gắn kết vừa (rời đi mất vài tuần):</strong> Bạn phụ thuộc vào kho quản lý gói/consumer riêng của nền tảng, cơ chế cache Authorizer đặc thù, hoặc hàng chục quy tắc viết lại header/đường dẫn phức tạp.</li>
  <li><strong>Khoá chặt sâu (rời đi mất hàng tháng, rất dễ làm vỡ app khách):</strong> Bạn nhét công thức tính tiền, truy vấn CSDL hoặc biến đổi JSON nặng vào ngôn ngữ khuôn mẫu <strong>VTL (Velocity Template Language)</strong> của AWS REST API, rừng policy XML/JavaScript của Apigee, hay hàng nghìn dòng plugin Lua tự viết trong Kong. Lúc đó bạn không thể đổi gateway mà không viết lại cả phần nghiệp vụ.</li>
</ul>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Khoá một hợp đồng biên di động (Portable Edge Contract)</div><div class="lz-nsub">Định nghĩa đường dẫn, header xác thực, khung lỗi <code>401</code>/<code>429</code> và <code>X-Correlation-Id</code> theo chuẩn HTTP/OpenAPI — không để hành vi đặc thù của riêng một hãng rò rỉ ra app web/mobile.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Giữ logic nghiệp vụ NGOÀI gateway</div><div class="lz-nsub">Gộp dữ liệu cho màn hình, tính giá, hay chia việc tới model AI đặt ở service riêng hoặc BFF mỏng (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-4-4-bff-gop">Bài 4.4</a>), không nhét vào VTL, XML policy hay Lua.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Lưu toàn bộ cấu hình thành mã trong Git</div><div class="lz-nsub">Quản lý cấu hình khai báo (<code>kong.yml</code> + <code>decK</code>, AWS SAM/Terraform, hoặc <code>nginx.conf</code>) trong Git có review PR (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-1-3-khai-bao">Bài 1.3</a>) để dựng lại cổng bất cứ lúc nào.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Di cư song song kiểu Cây Đa (Strangler Fig)</div><div class="lz-nsub">Chạy cổng cũ và cổng mới song song, kiểm thử bằng header nội bộ ở mức 0% khách thật, chuyển dần 5% -&gt; 20% -&gt; 100% và luôn giữ nút quay lui 0% trong vài giây.</div></div></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy 2 — Tin rằng &quot;cứ dùng mã nguồn mở là miễn nhiễm khoá chặt&quot;.</strong> Rất nhiều đội né AWS API Gateway vì sợ bị khoá, quay sang cài Kong OSS rồi viết 2.000 dòng plugin Lua đụng thẳng bảng nội bộ, kèm thói quen bấm sửa trực tiếp qua Admin API mà không lưu vào Git. Hai năm sau, họ không thể đổi sang gateway khác mà thậm chí còn kẹt không nâng được phiên bản Kong! Đó là <strong>tự khoá chặt vào chính mình (self-inflicted lock-in)</strong>. Cách tránh: ưu tiên plugin chuẩn, khai báo cấu hình trong Git và giữ bộ kiểm hợp đồng tự động.</p></div>

<h3>5. Chạy thử từng bước: 3 demo Node.js chạy thật kiểm chứng bảng chọn &amp; lối thoát</h3>
<p>Cả ba chương trình dưới đây chạy thẳng bằng Node.js 22+ không cần cài thêm thư viện ngoài (kết quả mẫu đo trên máy soạn macOS arm64, Node v26.8.1 — máy bạn sẽ cho cùng mã trạng thái, header và điểm số vì logic hoàn toàn tất định). Mọi cổng demo nằm trong dải dành cho khoá này (<code>21401–21409</code>) và tự đóng sạch trong khối <code>finally</code>.</p>

<h4>Demo 1 (chạy thật trên máy) — Kiểm chứng hợp đồng di động: hai gateway độc lập, một hợp đồng HTTP giống hệt</h4>
<p>Làm sao <em>chứng minh</em> hệ thống không bị khoá vào một hãng gateway? Viết một bộ kiểm hợp đồng tự động bắn cùng loạt request thật bằng <code>fetch</code> vào HAI gateway khác nhau đứng trước ĐÚNG HAI service giả phía sau (<code>rooms-service-node</code> ở cổng <code>:21402</code> và <code>bookings-service-spring</code> ở cổng <code>:21403</code>). Trong <code>chay/api-gateway-7-4-bang-chon/01-cung-hop-dong-hai-cong.mjs</code>, Cổng A (<code>kong-portable-sim</code> ở <code>:21401</code>) và Cổng B (<code>aws-http-portable-sim</code> ở <code>:21404</code>) cùng thi hành một <code>PORTABLE_CONTRACT</code> trung lập: thiếu khoá -&gt; <code>401</code>, xoá header giả <code>x-user-role: superadmin</code> thay bằng <code>student</code> đã xác minh, cắt tiền tố <code>/api</code>, và chặn lượt thứ 3 bằng <code>429</code> + <code>Retry-After: 60</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Trích từ chay/api-gateway-7-4-bang-chon/01-cung-hop-dong-hai-cong.mjs</span>
const PORTABLE_CONTRACT = {
  apiKeys: {
    'key-lab-free-01': { consumer: 'team-free', role: 'student', limitPerMin: 2 },
    'key-lab-pro-01': { consumer: 'team-pro', role: 'lecturer', limitPerMin: 10 },
  },
  routes: [
    { prefix: '/api/rooms', targetPort: PORT_ROOMS, stripPrefix: '/api', methods: ['GET'] },
    { prefix: '/api/bookings', targetPort: PORT_BOOKINGS, stripPrefix: '/api', methods: ['GET', 'POST'] },
  ],
};

<span class="tok-comment">// Gửi đúng một bộ request thật tới cả hai cổng rồi đối chiếu status, header và body</span>
const resKong = await runSuite('Gateway A (Self-hosted Kong-style)', 'http://127.0.0.1:21401');
const resAws = await runSuite('Gateway B (Managed Cloud-style)', 'http://127.0.0.1:21404');</code></pre>

<p>Chạy thử: <code>node chay/api-gateway-7-4-bang-chon/01-cung-hop-dong-hai-cong.mjs</code></p>
<div class="out">=== Gateway A (Self-hosted Kong-style) (http://127.0.0.1:21401) ===
1. Missing API key -&gt; 401
  status=401 engine=kong-portable-sim rem=- retryAfter=- svc=- path=- role=- err=unauthorized_api_key
2. Valid key + spoofed x-user-role=superadmin -&gt; stripped
  status=200 engine=kong-portable-sim rem=1 retryAfter=- svc=rooms-service-node path=/rooms role=student err=-
3. Second call to bookings (within limit 2/min) -&gt; 200
  status=200 engine=kong-portable-sim rem=0 retryAfter=- svc=bookings-service-spring path=/bookings role=student err=-
4. Third call exceeds free limit -&gt; 429 + Retry-After
  status=429 engine=kong-portable-sim rem=0 retryAfter=60 svc=- path=- role=- err=rate_limit_exceeded

=== Gateway B (Managed Cloud-style) (http://127.0.0.1:21404) ===
1. Missing API key -&gt; 401
  status=401 engine=aws-http-portable-sim rem=- retryAfter=- svc=- path=- role=- err=unauthorized_api_key
2. Valid key + spoofed x-user-role=superadmin -&gt; stripped
  status=200 engine=aws-http-portable-sim rem=1 retryAfter=- svc=rooms-service-node path=/rooms role=student err=-
3. Second call to bookings (within limit 2/min) -&gt; 200
  status=200 engine=aws-http-portable-sim rem=0 retryAfter=- svc=bookings-service-spring path=/bookings role=student err=-
4. Third call exceeds free limit -&gt; 429 + Retry-After
  status=429 engine=aws-http-portable-sim rem=0 retryAfter=60 svc=- path=- role=- err=rate_limit_exceeded

=== PORTABILITY CONTRACT CHECK ===
cases_tested=4 behavioral_diffs=0 verdict=PORTABLE_MATCH</div>

<p>Nhìn dòng kết luận cuối: <code>behavioral_diffs=0 verdict=PORTABLE_MATCH</code>. Bỏ qua nhãn chẩn đoán <code>x-gateway-engine</code>, cả hai service phía sau lẫn phía client đều nhận được mã trạng thái, đường dẫn đã cắt (<code>/rooms</code>, <code>/bookings</code>), quyền đã làm sạch (<code>student</code>, không bị lọt <code>superadmin</code> giả) và bộ header giới hạn tần suất RFC 6585 <strong>giống nhau 100%</strong>. Đó mới là bằng chứng chống khoá chặt nhà cung cấp thuyết phục trong thực tế.</p>

<h4>Demo 2 (chạy thật trên máy) — Chấm điểm 4 trục &amp; thử độ nhạy TCO trên 5 hồ sơ thật</h4>
<p><code>chay/api-gateway-7-4-bang-chon/02-bo-cham-diem-bang-chon.mjs</code> chấm điểm cả 5 ứng viên gateway cho 5 tình huống quen thuộc — từ <code>cuongthai.com</code> (1 VPS, 1 người) và đồ án LabFlow (4 sinh viên Node + Spring) tới nền tảng B2B 200 đối tác — kèm hai <strong>phép thử độ nhạy (sensitivity check)</strong>: thử riêng theo lưu lượng (<code>volumeSweepC</code>, giữ nguyên <code>hasOps: false</code>) và kịch bản tăng 100 lần + tuyển Ops (<code>scaledC</code>, 200 triệu request/tháng). <em>Lưu ý quan trọng: các mức giá USD và số giờ vận hành trong <code>ASSUMPTIONS</code> là <strong>giả định ước lượng minh hoạ</strong> (back-of-the-envelope) để bạn nắm phương pháp tính TCO và tự thay bằng đơn giá vùng + mức lương thật của đội mình, KHÔNG phải bảng giá cố định hiện hành của hãng.</em></p>

<pre><code class="language-javascript"><span class="tok-comment">// Trích từ chay/api-gateway-7-4-bang-chon/02-bo-cham-diem-bang-chon.mjs</span>
const ASSUMPTIONS = {
  engineerHourlyUsd: 25,       <span class="tok-comment">// chi phí giờ công kỹ sư nội bộ (giả định minh hoạ)</span>
  kongSmallInfraUsd: 25,       <span class="tok-comment">// 1 node phụ / nâng RAM cho Kong nhỏ (minh hoạ)</span>
  kongHaInfraUsd: 120,         <span class="tok-comment">// 2 node gateway + Redis nhỏ cho HA (minh hoạ)</span>
  jvmHaInfraUsd: 150,          <span class="tok-comment">// 2 node JVM (Spring Cloud Gateway) + Redis (minh hoạ)</span>
  awsHttpPerMillionUsd: 1.0,   <span class="tok-comment">// giả định minh hoạ cho AWS HTTP API</span>
  awsRestPerMillionUsd: 3.5,   <span class="tok-comment">// giả định minh hoạ cho AWS REST API</span>
  apigeeBaseMonthlyUsd: 1500,  <span class="tok-comment">// giả định minh hoạ cho gói doanh nghiệp có Developer Portal</span>
  portalBuildOpsHours: 60,     <span class="tok-comment">// giờ công/tháng tự xây &amp; duy trì Developer Portal + billing</span>
};</code></pre>

<p>Chạy thử: <code>node chay/api-gateway-7-4-bang-chon/02-bo-cham-diem-bang-chon.mjs</code></p>
<div class="out">=== 4-AXIS GATEWAY DECISION MATRIX (ILLUSTRATIVE TCO ASSUMPTIONS) ===
Assumptions: eng=$25/h, kongHA=$120/mo, awsHTTP=$1/1M, awsREST=$3.5/1M, portalOps=60h/mo

Scenario: A. cuongthai.com (1 VPS 6GB, 1 dev, Next.js + Express monolith)
  Plain Nginx             | score=5.00 | scale=5 team=5 cost=5 lockFree=5 | infra=$     0 ops=   1h TCO=$    25/mo
  Kong 3.9 OSS (DB-less)  | score=3.30 | scale=5 team=3 cost=2 lockFree=4 | infra=$    25 ops=   3h TCO=$   100/mo
  Spring Cloud Gateway    | score=2.20 | scale=4 team=1 cost=1 lockFree=4 | infra=$    40 ops=  10h TCO=$   290/mo
  AWS API Gateway         | score=2.00 | scale=2 team=2 cost=2 lockFree=2 | infra=$     1 ops=   5h TCO=$   126/mo
  Google Apigee           | score=1.65 | scale=2 team=2 cost=1 lockFree=2 | infra=$1501.5 ops=   2h TCO=$1551.5/mo
  =&gt; WINNER: Plain Nginx (5) | runner-up: Kong 3.9 OSS (DB-less) (3.3)

Scenario: B. LabFlow / MVP (4 devs Node+Spring, Docker, 3 svcs, API plans)
  Kong 3.9 OSS (DB-less)  | score=4.75 | scale=5 team=5 cost=5 lockFree=4 | infra=$    25 ops=   3h TCO=$   100/mo
  Plain Nginx             | score=3.00 | scale=2 team=2 cost=3 lockFree=5 | infra=$    25 ops=  12h TCO=$   325/mo
  Spring Cloud Gateway    | score=3.00 | scale=4 team=1 cost=3 lockFree=4 | infra=$    40 ops=  10h TCO=$   290/mo
  AWS API Gateway         | score=2.50 | scale=2 team=2 cost=4 lockFree=2 | infra=$     7 ops=   5h TCO=$   132/mo
  Google Apigee           | score=1.75 | scale=2 team=2 cost=1 lockFree=2 | infra=$  1503 ops=   2h TCO=$  1553/mo
  =&gt; WINNER: Kong 3.9 OSS (DB-less) (4.75) | runner-up: Plain Nginx (3)

Scenario: C. Serverless Startup on AWS (3 devs, no Ops, Lambda, 2M req/mo)
  AWS API Gateway         | score=4.70 | scale=5 team=5 cost=5 lockFree=2 | infra=$     2 ops= 1.5h TCO=$  39.5/mo
  Kong 3.9 OSS (DB-less)  | score=4.15 | scale=5 team=5 cost=2 lockFree=4 | infra=$    25 ops=   8h TCO=$   225/mo
  Spring Cloud Gateway    | score=2.20 | scale=4 team=1 cost=1 lockFree=4 | infra=$    40 ops=  10h TCO=$   290/mo
  Plain Nginx             | score=2.05 | scale=2 team=2 cost=1 lockFree=5 | infra=$    25 ops=  12h TCO=$   325/mo
  Google Apigee           | score=1.75 | scale=2 team=2 cost=1 lockFree=2 | infra=$  1503 ops=   2h TCO=$  1553/mo
  =&gt; WINNER: AWS API Gateway (4.7) | runner-up: Kong 3.9 OSS (DB-less) (4.15)

Scenario: D. Banking/Insurance Team (15 Java devs, no Lua/Ops team, K8s, 30M req/mo)
  Spring Cloud Gateway    | score=4.55 | scale=4 team=5 cost=5 lockFree=4 | infra=$   150 ops=   4h TCO=$   250/mo
  Kong 3.9 OSS (DB-less)  | score=3.90 | scale=5 team=3 cost=4 lockFree=4 | infra=$   120 ops=   8h TCO=$   320/mo
  Plain Nginx             | score=3.00 | scale=2 team=2 cost=4 lockFree=5 | infra=$   120 ops=  12h TCO=$   420/mo
  AWS API Gateway         | score=2.60 | scale=2 team=2 cost=5 lockFree=2 | infra=$   105 ops=   5h TCO=$   230/mo
  Google Apigee           | score=1.80 | scale=2 team=2 cost=1 lockFree=2 | infra=$  1545 ops=   2h TCO=$  1595/mo
  =&gt; WINNER: Spring Cloud Gateway (4.55) | runner-up: Kong 3.9 OSS (DB-less) (3.9)

Scenario: E. B2B API Platform (200 partners, monetization &amp; dev portal, 80M req/mo)
  Google Apigee           | score=4.30 | scale=5 team=5 cost=4 lockFree=2 | infra=$  1620 ops=   2h TCO=$  1670/mo
  Kong 3.9 OSS (DB-less)  | score=3.90 | scale=3 team=5 cost=4 lockFree=4 | infra=$   120 ops=  64h TCO=$  1720/mo
  Plain Nginx             | score=3.70 | scale=2 team=5 cost=4 lockFree=5 | infra=$   120 ops=  72h TCO=$  1920/mo
  AWS API Gateway         | score=2.75 | scale=2 team=2 cost=5 lockFree=2 | infra=$   280 ops=  40h TCO=$  1280/mo
  Spring Cloud Gateway    | score=2.55 | scale=2 team=1 cost=4 lockFree=4 | infra=$   150 ops=  70h TCO=$  1900/mo
  =&gt; WINNER: Google Apigee (4.3) | runner-up: Kong 3.9 OSS (DB-less) (3.9)

=== SENSITIVITY CHECK 1 (VOLUME-ONLY SWEEP, NO OPS YET) ===
Scenario: C-Volume: Same AWS team (no Ops yet, steady + Plans, 20M req/mo)
  AWS API Gateway         | score=4.70 | scale=5 team=5 cost=5 | infra=$    70 ops= 1.5h TCO=$ 107.5/mo
  Kong 3.9 OSS (DB-less)  | score=4.40 | scale=5 team=5 cost=3 | infra=$   120 ops=   8h TCO=$   320/mo
  Spring Cloud Gateway    | score=2.45 | scale=4 team=1 cost=2 | infra=$   150 ops=  10h TCO=$   400/mo
  =&gt; CURRENT WINNER AT 20M req/mo: AWS API Gateway (4.7) — raise monthlyReqMillions &gt; 40 to watch Kong overtake AWS.

=== SENSITIVITY CHECK 2 (100x GROWTH + HIRED 1 OPS) ===
Scenario: C-Scaled: Same Startup grows 100x (200M req/mo, hired 1 Ops, needs Plans)
  Kong 3.9 OSS (DB-less)  | score=4.90 | infra=$   120 ops=   4h TCO=$   220/mo
  Plain Nginx             | score=3.85 | infra=$   120 ops=  12h TCO=$   420/mo
  AWS API Gateway         | score=3.25 | infra=$   700 ops= 1.5h TCO=$ 737.5/mo
  =&gt; DECISION FLIP: AWS API Gateway -&gt; Kong 3.9 OSS (DB-less) once steady volume &amp; plan cost cross break-even (~53M req/mo TCO with 1 Ops).</div>

<p>Nhìn danh sách người thắng ở trên — <strong>năm hoàn cảnh thật, năm nhà vô địch khác nhau!</strong> Nginx thuần thắng Tình huống A (<code>cuongthai.com</code>), Kong 3.9 OSS thắng Tình huống B (LabFlow đa ngôn ngữ trên Docker — lưu ý hạ tầng Nginx thuần ở mức 2 triệu req/tháng cũng chỉ <code>$25</code> như Kong, nhưng vẫn thua rõ vì tốn <code>12h/tháng</code> tự chế gói API và điểm Quy mô/Đội thấp), AWS API Gateway thắng Tình huống C (startup serverless trên AWS chưa có Ops), Spring Cloud Gateway thắng Tình huống D (đội 15 kỹ sư Java không có nhóm Lua/Ops), và Google Apigee thắng Tình huống E ngay khi ta tính sòng phẳng 60 giờ công/tháng để tự dựng và nuôi Developer Portal + thu phí cho 200 đối tác. Đáng chú ý nhất là hai phép thử độ nhạy: <strong>C-Volume</strong> tách riêng biến lưu lượng (AWS vẫn thắng ở <code>20 triệu req/tháng</code>, rồi lật sang Kong khi lưu lượng đều vượt <code>40 triệu req/tháng</code>), còn <strong>C-Scaled</strong> cho thấy cú lật toàn diện khi lưu lượng tăng 100 lần, đội tuyển thêm 1 Ops và vượt ngưỡng hoà vốn TCO <code>~53 triệu req/tháng</code>.</p>

<h4>Demo 3 (chạy thật trên máy) — Di cư không gián đoạn giữa hai gateway (Strangler Fig + quay lui tức thì)</h4>
<p>Khi phỏng vấn viên hỏi <em>&quot;Giả sử ban đầu bạn chọn Nginx thuần (hoặc AWS API Gateway), hai năm sau muốn đổi sang Kong thì có phải tắt hệ thống bảo trì không?&quot;</em>, hãy trình bày quy trình <strong>di cư song song</strong>. Tệp <code>chay/api-gateway-7-4-bang-chon/03-kiem-thu-di-cu-song-song.mjs</code> dựng một bộ chuyển mạch biên Edge Switcher (<code>:21405</code>) đứng trước Cổng Cũ (<code>old-gw-nginx</code> ở <code>:21406</code>) và Cổng Mới (<code>new-gw-kong</code> ở <code>:21407</code>), cả hai cùng gọi vào hai service thật (<code>rooms-service</code> ở <code>:21408</code> và <code>bookings-service</code> ở <code>:21409</code>). Kịch bản chạy đủ 3 pha: (1) 0% lưu lượng người dùng thật, kỹ sư kiểm thử cổng mới bằng header nội bộ <code>x-gw-canary: new</code>; (2) chia 20% lưu lượng thật sang cổng mới; (3) giả lập cổng mới cấu hình sai trả <code>502</code> rồi quay lui tức thì về 0%:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Trích từ chay/api-gateway-7-4-bang-chon/03-kiem-thu-di-cu-song-song.mjs</span>
const forceNew = req.headers['x-gw-canary'] === 'new';
const pickNew = forceNew || (canaryPercent &gt; 0 &amp;&amp; (seq % Math.round(100 / canaryPercent)) === 0);
const targetPort = pickNew ? PORT_GW_NEW : PORT_GW_OLD;</code></pre>

<p>Chạy thử: <code>node chay/api-gateway-7-4-bang-chon/03-kiem-thu-di-cu-song-song.mjs</code></p>
<div class="out">=== PHASE 1: 0% PUBLIC TRAFFIC, INTERNAL CANARY HEADER VERIFICATION ===
old: status=200 gw=old-gw-nginx body={"service":"rooms-service","path":"/rooms","ok":true}
new: status=200 gw=new-gw-kong body={"service":"rooms-service","path":"/rooms","ok":true}
body_identical=true contract_header_match=true

=== PHASE 2: 20% CANARY MIGRATION (10 LIVE REQUESTS) ===
traffic_split: old=8 new=2 ok200=10 err5xx=0

=== PHASE 3: NEW GATEWAY 502 INCIDENT &amp; INSTANT ROLLBACK TO 0% ===
canary_probe_after_bad_config: status=502 gw=new-gw-kong
after_rollback_to_0pct: recovered_on_old_gw=5/5 status=200 zero_downtime=true</div>

<h4>Phần Kong 3.9 OSS tương ứng (<code>kong.yml</code> DB-less &amp; lệnh <code>curl</code>)</h4>
<p><em>(Đoạn cấu hình Kong và lệnh <code>curl</code> dưới đây CHƯA chạy trên máy soạn vì máy soạn không cài Docker/Kong; hành vi hợp đồng di động tương đương đã chạy thật ở Demo 1 phía trên. Bạn dùng tệp <code>kong.yml</code> này với ảnh Docker chính thức <code>kong:3.9</code> chế độ DB-less trên máy mình.)</em></p>

<pre><code class="language-yaml"><span class="tok-comment"># kong.yml — Hợp đồng biên di động trên Kong 3.9 OSS (DB-less, _format_version: "3.0")</span>
<span class="tok-comment"># Chưa chạy trên máy soạn — chạy trên máy bạn bằng Docker (KONG_DATABASE=off)</span>
_format_version: "3.0"
_transform: true

consumers:
  - username: team-free
    keyauth_credentials:
      - key: key-lab-free-01
  - username: team-pro
    keyauth_credentials:
      - key: key-lab-pro-01

services:
  - name: rooms-service
    url: http://rooms-service:4001
    routes:
      - name: rooms-route
        paths: ["/api/rooms"]
        methods: ["GET"]
        strip_path: true
  - name: bookings-service
    url: http://bookings-service:8081
    routes:
      - name: bookings-route
        paths: ["/api/bookings"]
        methods: ["GET", "POST"]
        strip_path: true

plugins:
  - name: key-auth
    config:
      key_names: ["x-api-key"]
      hide_credentials: true
  <span class="tok-comment"># Chỉ xoá x-user-role: key-auth chạy trước đã tự ghi đè các header X-Consumer-* của Kong;</span>
  <span class="tok-comment"># nếu xoá thêm x-consumer-id ở đây sẽ làm mất luôn danh tính consumer mà key-auth vừa gắn.</span>
  - name: request-transformer
    config:
      remove:
        headers: ["x-user-role"]
  - name: rate-limiting
    consumer: team-free
    config:
      minute: 2
      policy: local
      fault_tolerant: true
  - name: correlation-id
    config:
      header_name: X-Correlation-Id
      echo_downstream: true</code></pre>

<p><strong>Điều kiện bắt buộc trước khi chạy <code>curl</code>:</strong> <code>kong.yml</code> đang trỏ tới <code>http://rooms-service:4001</code> và <code>http://bookings-service:8081</code>, nên bạn phải bật 2 upstream thật này trên cùng mạng Docker trước — hoặc tạm sửa hai dòng <code>url:</code> về <code>http://host.docker.internal:21402</code> và <code>http://host.docker.internal:21403</code> rồi mở 2 mock HTTP server cục bộ trên máy host ở hai cổng đó (trên Docker Linux cần thêm cờ <code>--add-host=host.docker.internal:host-gateway</code>). Nếu chỉ bật mỗi container <code>kong:3.9</code> mà chưa có 2 upstream, lệnh thứ 2 và thứ 3 sẽ trả <code>502 Bad Gateway</code> (còn lệnh 1 và 4 vẫn bị Kong chặn ngay ở biên với <code>401</code> và <code>429</code>). Khi container <code>kong:3.9</code> cùng 2 upstream đã sẵn sàng (cổng proxy <code>8000</code>, Admin API chỉ nghe nội bộ <code>127.0.0.1:8001</code>), chạy đúng 4 lệnh <code>curl</code> kiểm hợp đồng (luôn đặt khoá vào biến môi trường trước khi gọi):</p>

<pre><code class="language-bash"><span class="tok-comment"># Chưa chạy trên máy soạn — gõ lại khi container kong:3.9 đã bật trên máy bạn</span>
LAB_KEY=key-lab-free-01
curl -i http://127.0.0.1:8000/api/rooms
curl -i -H "x-api-key: $LAB_KEY" -H "x-user-role: superadmin" http://127.0.0.1:8000/api/rooms
curl -i -X POST -H "x-api-key: $LAB_KEY" http://127.0.0.1:8000/api/bookings
curl -i -X POST -H "x-api-key: $LAB_KEY" http://127.0.0.1:8000/api/bookings</code></pre>

<p><strong>Điều bạn SẼ thấy trên container Kong 3.9 ở máy mình (khi đã bật đủ 2 upstream):</strong> lệnh đầu thiếu <code>x-api-key</code> trả <code>401 Unauthorized</code>; lệnh thứ hai xoá sạch header giả <code>x-user-role: superadmin</code> mà vẫn giữ nguyên các header <code>X-Consumer-ID</code> / <code>X-Consumer-Username</code> đã xác thực từ <code>key-auth</code> rồi trả <code>200 OK</code> kèm <code>RateLimit-Remaining: 1</code> và <code>X-Correlation-Id</code>; lệnh thứ ba trả <code>200 OK</code> với <code>RateLimit-Remaining: 0</code>; và lệnh thứ tư bị chặn bằng <code>429 Too Many Requests</code> kèm header <code>Retry-After</code> (theo RFC 6585). Khi chạy nhiều node Kong, chỉ cần chuyển <code>policy: local</code> sang <code>policy: redis</code> như đã học ở <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-3-2-redis-cum">Bài 3.2</a>. Cũng lưu ý trang tài liệu <code>developer.konghq.com</code> hiện cập nhật theo các bản có giấy phép mới hơn (chẳng hạn 3.17 ra ngày 21/12/2026), nên luôn đối chiếu xem plugin có nằm trong bản <code>kong:3.9</code> OSS hay không trước khi đưa vào thiết kế.</p>

<h3>6. Góc kẻ xấu, sự cố thật và cái giá của việc &quot;chọn lệch kiến trúc&quot;</h3>
<div class="callout danger">
  <p><strong>Kẻ tấn công khai thác gì từ một quyết định chọn gateway sai?</strong></p>
  <ul>
    <li><strong>Tấn công đốt ví — Denial of Wallet (<code>OWASP API4:2023 Unrestricted Resource Consumption</code>):</strong> Một đội nhỏ chọn gateway cloud tính tiền theo lượt nhưng quên đặt trần hạn mức (throttling) và cảnh báo ngân sách. Kẻ xấu thả vòng lặp cào dữ liệu suốt đêm — web vẫn &quot;sống&quot;, còn thẻ tín dụng thì cháy sạch.</li>
    <li><strong>Cổng tự chạy bị bỏ quên bản vá và hở cấu hình (<code>OWASP API8:2023 Security Misconfiguration</code>):</strong> Đội 3 người không có Ops lại tự dựng một gateway nặng (hoặc tệ hơn, chọn dự án đã ngừng bảo trì như <code>express-gateway</code>), mở nhầm Admin API ra Internet hoặc để lỗ hổng bảo mật tồn tại nhiều tháng không ai vá. Ta sẽ mổ xẻ các đòn đánh trực tiếp (gọi vòng bỏ qua gateway, lộ Admin API, SSRF) và cách gia cố ở <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-8-2-tan-cong">Bài 8.2</a> và <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-8-3-bao-mat-admin">Bài 8.3</a>.</li>
    <li><strong>Cấu hình sai lan toàn hệ thống (Sự cố thật — Meta / Facebook ngày 04/10/2021):</strong> Theo bài viết kỹ thuật chính thức của Meta, một lệnh trong đợt bảo trì định kỳ đã cắt đứt kết nối mạng xương sống, công cụ kiểm tra tự động có lỗi nên không chặn được lệnh đó, khiến các máy chủ DNS tự rút quảng bá BGP (giao thức định tuyến mạng toàn cầu giúp Internet biết đường tới máy chủ) và làm sập toàn hệ thống. Bài học sống còn cho bảng chọn gateway: <strong>không có tên hãng gateway nào cứu được bạn khỏi một thay đổi cấu hình cẩu thả ở cổng biên</strong>. Dù chọn Nginx, Kong, AWS API Gateway hay Spring Cloud Gateway, quy trình review cấu hình, thử staging và tốc độ quay lui quan trọng ngang ngửa bản thân phần mềm.</li>
    <li><strong>Nhắc lại sự cố thật trên <code>cuongthai.com</code> (18/08/2026):</strong> Ngay cả với kiến trúc cực gọn chỉ dùng Nginx thuần trên 1 VPS, một lần dựng ảnh backend nhầm Dockerfile (nền Alpine/musl trong khi Prisma dùng bản glibc — hai thư viện C hệ thống không tương thích nhau trong ảnh Docker) vẫn vượt qua bước build và đẩy ảnh, rồi làm backend khởi động lại vô tận khiến API chết <code>502</code> khoảng bảy phút. Nếu chưa có chốt kiểm tự động (smoke-test) và thói quen quay lui chắc tay mà đã vội lắp thêm lớp gateway phức tạp, bạn chỉ tự nhân đôi số chỗ có thể gãy khi phát hành.</li>
  </ul>
</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy 3 — Đổi gateway kiểu &quot;Big Bang&quot; cắt toàn bộ DNS trong một đêm.</strong> Chuyển thẳng 100% lưu lượng từ Nginx sang Kong (hoặc từ AWS API Gateway sang Spring Cloud Gateway) lúc 2 giờ sáng mà không chạy song song rất dễ làm lệch header, vỡ CORS preflight hoặc rớt webhook đối tác. Cách tránh: luôn cho hai cổng chạy song song sau một bộ chia lưu lượng (trọng số DNS, Cloudflare/ALB hoặc router như Demo 3), chạy bộ kiểm hợp đồng ở mức 0% khách thật trước, nhích dần 5% -&gt; 20% -&gt; 100% và thử chắc chắn nút quay lui về 0% hoạt động trước khi đổi người dùng đầu tiên.</p></div>

<h3>Ở công ty làm thế nào</h3>
<p>Ở các đội kỹ thuật chuyên nghiệp, việc chọn API Gateway không chốt bằng tranh luận cảm tính trên nhóm chat — kỹ sư viết một <strong>ADR (Architecture Decision Record — Hồ sơ quyết định kiến trúc)</strong> gọn trong 1 trang và commit chung vào kho Git (bạn sẽ học sâu hơn về mẫu và vòng đời ADR ở <a href="/courses/software-architecture/learn?lessonSlug=swarch-2-3-adr">Software Architecture 2.3</a> và bảng chọn phong cách kiến trúc ở <a href="/courses/software-architecture/learn?lessonSlug=swarch-4-5-chon-phong-cach">Software Architecture 4.5</a>):</p>

<pre><code class="language-text">ADR-007: Chọn Kong 3.9 OSS (DB-less) làm API Gateway cho hệ thống LabFlow
Trạng thái: Đã duyệt (Ngưỡng xem xét lại: &gt;100 triệu req/tháng HOẶC &gt;50 đối tác B2B trả phí)

1. Bối cảnh:
   - 3 service (phòng lab Node.js, đặt lịch Spring Boot, thông báo) + web/mobile client.
   - Cần API key theo gói Free/Pro, rate limiting bằng Redis (429 + Retry-After), kiểm JWT ở cửa.
   - Đội: 4 lập trình viên (Node.js + Java), chạy Docker Compose / hướng tới K8s, ngân sách chặt.

2. Quyết định:
   - Dùng Kong 3.9 OSS chế độ DB-less (kong.yml lưu trong Git + decK diff/sync trong CI).
   - Giữ nghiệp vụ và gộp dữ liệu BFF ở service Node.js/Spring, KHÔNG viết plugin Lua nghiệp vụ.

3. Phương án bị loại:
   - Nginx thuần: tự viết hạn mức theo consumer và đếm tập trung Redis làm tăng rủi ro bảo trì.
   - AWS API Gateway: hiện không chạy trên AWS; tránh bất ngờ hoá đơn theo request &amp; khoá VTL.
   - Spring Cloud Gateway: đội viết đa ngôn ngữ (chính là Node.js), không cần gánh RAM nền JVM.
   - Google Apigee: quá dư thừa khi chưa có nhu cầu Developer Portal cho hàng trăm đối tác B2B.

4. Hệ quả &amp; hàng rào vận hành:
   - Mọi thay đổi cấu hình cổng đi qua Git PR có người review và chạy smoke-test trên staging trước.
   - Khoá Admin API chỉ nghe 127.0.0.1 / mạng nội bộ; tuyệt đối không mở ra Internet.
   - Mỗi consumer một khoá có hạn thu hồi được; theo dõi độ trễ p95 và tỉ lệ 5xx theo từng route.
   - Lối thoát: giữ hợp đồng HTTP di động kiểm tự động + di cư Strangler Fig có quay lui tức thì.</code></pre>

<p>Bạn thấy mọi thói quen thực chiến ăn khớp với nhau: cấu hình gateway nằm trong Git có người review, thử trên staging trước production, Admin API khoá chặt không mở ra Internet, mỗi khách một khoá có hạn thu hồi được, theo dõi chỉ số <code>p95</code> và tỉ lệ <code>5xx</code> theo từng route, và luôn ghi sẵn <strong>ngưỡng xem xét lại (review trigger)</strong> để kỹ sư đời sau biết lúc nào cần đổi quyết định. Khi mở rộng sang hạ tầng lớn hơn, quyết định này sẽ nối tiếp trực tiếp sang Ingress / Gateway API ở khoá <a href="/courses/kubernetes">Kubernetes</a>, mẫu chịu lỗi ở <a href="/courses/distributed-systems">Distributed Systems</a> và phòng thủ ở biên ở <a href="/courses/ddos-protection">DDoS Protection</a> (xem thêm lộ trình <a href="/roadmap/backend">Backend</a> và <a href="/roadmap/system-design">System Design</a>).</p>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p>Hãy dùng <strong>công thức bảo vệ 4 bước</strong> cho mọi câu hỏi chọn gateway: <em>(1) Hỏi rõ ràng buộc theo 4 trục -&gt; (2) Chốt một lựa chọn cụ thể -&gt; (3) Thừa nhận thẳng thắn phần đánh đổi (trade-off) -&gt; (4) Nêu ngưỡng rõ ràng khiến bạn đổi ý.</em> (Phần vẽ sơ đồ kiến trúc trong 5 phút và thiết kế rate limiter quy mô lớn sẽ học kỹ ở <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-9-1-phong-van">Bài 9.1</a>.)</p>

<ol>
  <li><strong>[Intern / Fresher] &quot;Tại sao dự án cá nhân của bạn chỉ dùng Nginx thuần mà không cài Kong hay AWS API Gateway?&quot;</strong>
    <ul>
      <li><em>Câu trả lời mẫu:</em> &quot;Trang web của em chỉ có frontend Next.js và một backend Express trên một VPS 6 GB RAM do một mình em vận hành, chưa bán API theo gói. Nginx thuần đã lo tốt TLS, reverse proxy và cache với lượng RAM rất nhỏ. Lắp thêm Kong hay cổng chạy JVM lúc này chỉ chiếm thêm RAM quý và tăng thêm một thành phần phải vá lỗi mà không giải quyết nỗi đau thật nào. Nếu sau này tách ra từ 3 service đa ngôn ngữ trở lên và có gói API Free/Pro, em sẽ chuyển sang Kong 3.9 OSS DB-less.&quot;</li>
      <li><em>Câu hỏi đào sâu (&quot;vì sao / nếu…&quot;):</em> &quot;Tính năng cụ thể nào sẽ buộc bạn rời bỏ Nginx thuần đầu tiên?&quot; (Đáp: giới hạn lượt theo từng gói khách hàng trên nhiều node bằng Redis trả chuẩn RFC 6585 <code>429</code> + <code>Retry-After</code>, hoặc nhiều đội cùng thêm/sửa route hằng tuần khiến sửa tay <code>nginx.conf</code> dễ gây sự cố.)</li>
      <li><em>Lỗi hay gặp:</em> Trả lời kiểu xin lỗi &quot;em chưa có thời gian cài Kong&quot; thay vì bảo vệ sự đơn giản như một quyết định kỹ thuật có chủ đích.</li>
    </ul>
  </li>
  <li><strong>[Junior / 1–2 năm] &quot;Startup 4 lập trình viên chạy trên AWS Lambda, chưa có DevOps. Có nên chọn Kong OSS vì nó miễn phí không?&quot;</strong>
    <ul>
      <li><em>Câu trả lời mẫu:</em> &quot;Không ạ — miễn phí bản quyền không đồng nghĩa miễn phí TCO. Khi đội không có Ops và backend là Lambda, tự dựng cụm Kong chạy HA (tối thiểu 2 node, Redis, vá CVE, trực sự cố) tốn nhiều giờ công kỹ sư hơn hẳn hoá đơn trả theo lượt của AWS HTTP API ở quy mô ban đầu. Em sẽ chọn AWS API Gateway (bắt đầu bằng HTTP API trừ khi bắt buộc cần Usage Plan hay WAF trực tiếp của REST API), đặt trần throttle và cảnh báo ngân sách, không viết nghiệp vụ vào VTL, và chỉ cân nhắc sang Kong OSS khi lưu lượng đều vượt điểm hoà vốn TCO.&quot;</li>
      <li><em>Câu hỏi đào sâu (&quot;vì sao / nếu…&quot;):</em> &quot;Nếu có endpoint chạy AI xuất báo cáo mất 90 giây thì AWS API Gateway có còn hợp không?&quot; (Đáp: Không hợp cho kiểu gọi đồng bộ vì timeout mặc định ngắn ~29–30 giây; phải chuyển sang luồng chạy nền bất đồng bộ + hỏi trạng thái / WebSocket hoặc đường stream riêng thay vì giữ một kết nối HTTP chờ.)</li>
      <li><em>Lỗi hay gặp:</em> Chỉ so <code>$0</code> tiền bản quyền với hoá đơn cloud mà quên cộng giờ công trực máy chủ và chi phí dựng HA.</li>
    </ul>
  </li>
  <li><strong>[Mid / Senior 3+ năm] &quot;Công ty có 15 kỹ sư Java/Spring Boot, không có nhóm platform riêng. Tại sao không dùng Kong?&quot;</strong>
    <ul>
      <li><em>Câu trả lời mẫu:</em> &quot;Ở bài toán này trục Đội ngũ là quyết định then chốt. Kong nhẹ RAM hơn, nhưng lại đẻ thêm một công nghệ thứ hai (OpenResty/Lua/decK) mà không ai trong đội Java sở hữu. Spring Cloud Gateway giúp cả 15 người tái sử dụng Spring Security, Micrometer và một dây chuyền CI quen thuộc — chọn starter WebMVC kèm Java 21 Virtual Threads nếu các filter hiện có dùng servlet đồng bộ, hoặc WebFlux nếu toàn bộ filter đều phi chặn (non-blocking). Đánh đổi ta chấp nhận là RAM nền JVM cao hơn và đội tự gánh lịch cập nhật bản vá Spring.&quot;</li>
      <li><em>Câu hỏi đào sâu (&quot;vì sao / nếu…&quot;):</em> &quot;Nếu năm sau công ty mở thêm đội Node.js và Python thì sao?&quot; (Đáp: Giữ hợp đồng biên của Spring Cloud Gateway hoàn toàn trung lập HTTP — không để đặc thù Java rò ra client — hoặc đặt một lớp cổng biên nhẹ như Nginx/Kong phía trước khi nhu cầu đa ngôn ngữ lớn hơn sức đội Java.)</li>
      <li><em>Lỗi hay gặp:</em> Chọn Kong chỉ vì câu cửa miệng &quot;C/Nginx nhanh hơn JVM&quot; mà không xem đội có tự sửa lỗi nổi lúc 3 giờ sáng không.</li>
    </ul>
  </li>
  <li><strong>[Senior / Tech Lead] &quot;Ban giám đốc sợ khoá chặt nhà cung cấp (vendor lock-in) nên muốn cấm dùng gateway managed trên cloud. Bạn trả lời thế nào?&quot;</strong>
    <ul>
      <li><em>Câu trả lời mẫu:</em> &quot;Mức độ khoá chặt đến từ việc nhét nghiệp vụ đặc thù vào cổng, không phải từ bản thân chữ &#39;managed&#39;. Nếu đội khoá chặt một hợp đồng biên chuẩn HTTP/OpenAPI — dùng header JWT/API key chuẩn, mã <code>429</code> RFC 6585, cấm viết nghiệp vụ trong VTL, quản lý cấu hình bằng IaC (Infrastructure as Code — khai báo hạ tầng thành mã) trong Git — ta vừa tận dụng được độ ổn định của cloud hôm nay vừa giữ lối thoát sạch. Tới lúc cần chuyển, ta chạy bộ kiểm hợp đồng tự động ở mức 0% khách thật rồi chuyển lưu lượng dần theo mẫu Strangler Fig có nút quay lui về 0% tức thì.&quot;</li>
      <li><em>Câu hỏi đào sâu (&quot;vì sao / nếu…&quot;):</em> &quot;Làm sao ngăn một kỹ sư sáu tháng sau vô tình thêm tính năng gây khoá chặt vào cổng?&quot; (Đáp: Đặt luật review PR chặn VTL/Lua nghiệp vụ và chạy bộ kiểm chứng hợp đồng di động tự động trong CI.)</li>
      <li><em>Lỗi hay gặp:</em> Nhìn vendor lock-in như trắng-đen tuyệt đối, hoặc đề xuất kiểu chuyển đổi &quot;Big Bang&quot; cắt toàn bộ hệ thống trong một đêm cuối tuần.</li>
    </ul>
  </li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
  <ol>
    <li><strong>Tự tay kiểm chứng hợp đồng di động:</strong> Chạy <code>node chay/api-gateway-7-4-bang-chon/01-cung-hop-dong-hai-cong.mjs</code> và xác nhận cả hai cổng trả về <code>behavioral_diffs=0 verdict=PORTABLE_MATCH</code>. Sau đó cố tình làm lệch một cổng (ví dụ đổi header <code>retry-after</code> chỉ riêng ở nhánh <code>aws-http-portable-sim</code> trong <code>startPortableGateway</code> từ <code>'60'</code> thành <code>'30'</code>) rồi chạy lại để tận mắt thấy bộ kiểm báo <code>verdict=LOCKIN_DRIFT</code>. Xong thì trả lại giá trị cũ.</li>
    <li><strong>Thử độ nhạy bảng TCO theo con số của chính bạn:</strong> Mở <code>chay/api-gateway-7-4-bang-chon/02-bo-cham-diem-bang-chon.mjs</code>, xem hai hằng <code>ASSUMPTIONS</code> và <code>SCENARIOS</code>, rồi thử 2 phép chỉnh: (a) tăng <code>engineerHourlyUsd</code> từ <code>25</code> lên <code>60</code> để thấy cổng managed thắng nhanh hơn ra sao với đội nhỏ; (b) điều chỉnh <code>volumeSweepC.monthlyReqMillions</code> (khởi điểm ở <code>20</code> nơi <code>AWS API Gateway</code> vẫn thắng, giữ nguyên <code>hasOps: false</code>) để tìm đúng ngưỡng lật điểm (&gt;<code>40</code> triệu req/tháng) mà <code>Kong 3.9 OSS (DB-less)</code> vượt lên trên <code>AWS API Gateway</code>, rồi so với ngưỡng hoà vốn thuần TCO (~<code>81</code> triệu req/tháng khi chưa có Ops, hoặc ~<code>53</code> triệu req/tháng ở <code>scaledC</code> sau khi tuyển 1 Ops).</li>
    <li><strong>Quan sát di cư song song và quay lui tức thì:</strong> Chạy <code>node chay/api-gateway-7-4-bang-chon/03-kiem-thu-di-cu-song-song.mjs</code>, đọc cách header <code>x-gw-canary: new</code> kiểm chứng an toàn trước khi nâng <code>canaryPercent</code> lên <code>20</code>, và xác nhận Pha 3 quay lui sạch về <code>recovered_on_old_gw=5/5</code>.</li>
    <li><strong>Viết ADR 1 trang bảo vệ lựa chọn gateway cho LabFlow (chỉ nêu yêu cầu, bạn tự viết lời giải của mình):</strong> Dựa theo mẫu ADR ở mục &quot;Ở công ty làm thế nào&quot;, viết bản ADR dài không quá 1 trang cho dự án <strong>LabFlow</strong> (service phòng lab Node.js + đặt lịch Spring Boot + thông báo). Yêu cầu bắt buộc: nêu rõ ràng buộc trên đủ 4 trục (Quy mô, Đội, Chi phí TCO, Khoá chặt nhà cung cấp), liệt kê ít nhất 2 phương án bị loại kèm lý do cụ thể, và chốt 1 ngưỡng đo được khiến bạn đổi gateway về sau. <em>Gợi ý: bạn sẽ mang chính quyết định này vào thực chiến ở <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-7-5-lab">Lab 7.5</a>.</em></li>
  </ol>
  <p><strong>Đạt khi:</strong> bạn chạy đủ 3 script trên máy với mã thoát 0, nhìn thấy cả hai kết quả <code>PORTABLE_MATCH</code> và <code>LOCKIN_DRIFT</code> ở Demo 1, tìm được ngưỡng điểm hoà vốn riêng ở Demo 2, và cầm trên tay bản ADR 1 trang cho LabFlow mà bạn tự tin trình bày thành tiếng trong dưới 90 giây.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">TCO — Total Cost of Ownership (Tổng chi phí sở hữu)</span><span class="v">Toàn bộ chi phí thật hằng tháng của một gateway: tiền máy chủ/lượt gọi + phí bản quyền + giờ công kỹ sư vận hành và vá lỗi.</span></div>
  <div class="kv"><span class="k">Vendor Lock-in (Khoá chặt nhà cung cấp)</span><span class="v">Chi phí và rủi ro khi rời bỏ một nhà cung cấp, chủ yếu sinh ra từ logic đặc thù nhét trong cổng (VTL, XML policy, Lua tự chế) hơn là từ bản thân thao tác chia route.</span></div>
  <div class="kv"><span class="k">Exit Strategy (Chiến lược lối thoát)</span><span class="v">Kế hoạch chuẩn bị sẵn để chuyển sang gateway khác mà không làm vỡ client, kết hợp hợp đồng HTTP chuẩn với di cư song song.</span></div>
  <div class="kv"><span class="k">Portable Edge Contract (Hợp đồng biên di động)</span><span class="v">Mặt giao tiếp HTTP chuẩn (route, header JWT/API key, 401/429 + Retry-After, correlation ID) vận hành giống hệt nhau trên nhiều cổng khác nhau.</span></div>
  <div class="kv"><span class="k">ADR — Architecture Decision Record (Hồ sơ quyết định kiến trúc)</span><span class="v">Tài liệu ngắn lưu trong Git ghi rõ bối cảnh, lựa chọn, phương án bị loại, đánh đổi chấp nhận và điều kiện xem xét lại.</span></div>
  <div class="kv"><span class="k">Resume-Driven Development (Chọn công nghệ làm đẹp CV)</span><span class="v">Thói quen xấu chọn hệ thống phức tạp quá mức cần thiết (như Kong đa node + CSDL cho web nhỏ) chỉ để ghi vào hồ sơ xin việc.</span></div>
  <div class="kv"><span class="k">Strangler Fig Migration (Di cư kiểu Cây Đa)</span><span class="v">Thay thế dần gateway cũ bằng cách chạy cổng mới song song, chuyển lưu lượng từng nấc (0% -&gt; 5% -&gt; 20% -&gt; 100%) và luôn sẵn sàng quay lui tức thì.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Không có API Gateway nào &quot;tốt nhất cho mọi dự án&quot;; hãy bảo vệ mọi quyết định trên đủ 4 trục: <strong>Quy mô &amp; kiểu lưu lượng</strong>, <strong>Đội ngũ &amp; năng lực vận hành</strong>, <strong>Chi phí thật (TCO)</strong> và <strong>Khoá chặt nhà cung cấp</strong>.</li>
  <li>Nginx thuần thắng hệ monolith 1 VPS (như <code>cuongthai.com</code>); Kong 3.9 OSS (DB-less) thắng hệ nhiều service đa ngôn ngữ cần gói API; AWS API Gateway thắng đội serverless AWS chưa có Ops; Spring Cloud Gateway thắng đội 100% Java; Google Apigee thắng hệ sinh thái B2B hàng trăm đối tác cần Developer Portal và thu phí.</li>
  <li>Đừng bao giờ lấy <code>$0</code> tiền bản quyền mã nguồn mở so trực tiếp với hoá đơn cloud mà bỏ quên giờ công vận hành, chi phí chạy HA và ranh giới plugin bản trả phí (như <code>openid-connect</code> hay <code>mtls-auth</code> trên Kong).</li>
  <li>Chống khoá chặt bằng cách giữ <strong>hợp đồng biên HTTP di động</strong>, đẩy nghiệp vụ ra khỏi VTL/XML/Lua và lưu toàn bộ cấu hình khai báo trong Git.</li>
  <li>Chứng minh lối thoát bằng bộ kiểm hợp đồng tự động và <strong>di cư song song Strangler Fig</strong> (0% bằng header nội bộ -&gt; chia tỉ lệ dần -&gt; quay lui 0% tức thì), tuyệt đối tránh cắt chuyển Big Bang trong một đêm.</li>
  <li>Khi phỏng vấn, áp dụng công thức 4 bước: hỏi lại ràng buộc -&gt; chốt lựa chọn -&gt; nói thẳng đánh đổi -&gt; nêu ngưỡng khiến bạn đổi ý. Bước tiếp theo: áp bảng chọn này vào <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-7-5-lab">Lab 7.5</a> và bước sang chương sự cố thật ở <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-8-1-diem-chet">Bài 8.1</a>.</li>
</ul>

<a class="link-card" href="https://developer.konghq.com/gateway/" target="_blank" rel="noopener">
  <span class="lc-ico">🦍</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Kong Gateway</span><span class="lc-sub">Tra cứu cấu hình DB-less và phân biệt plugin mã nguồn mở với bản trả phí trước khi chốt bảng TCO.</span></span>
</a>
<a class="link-card" href="https://docs.aws.amazon.com/apigateway/latest/developerguide/welcome.html" target="_blank" rel="noopener">
  <span class="lc-ico">☁️</span>
  <span class="lc-body"><span class="lc-title">AWS API Gateway Developer Guide</span><span class="lc-sub">Đối chiếu tính năng HTTP API so với REST API, hạn mức throttle và giới hạn tích hợp từ chính AWS.</span></span>
</a>
<a class="link-card" href="https://docs.cloud.google.com/apigee/docs" target="_blank" rel="noopener">
  <span class="lc-ico">🏢</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Google Cloud Apigee</span><span class="lc-sub">Xem cấu trúc quản trị API Product, Developer Portal, Analytics và mô hình Apigee X / hybrid.</span></span>
</a>
<a class="link-card" href="https://docs.spring.io/spring-cloud-gateway/reference/" target="_blank" rel="noopener">
  <span class="lc-ico">🍃</span>
  <span class="lc-body"><span class="lc-title">Spring Cloud Gateway Reference Documentation</span><span class="lc-sub">Tài liệu gốc về hai starter WebFlux và WebMVC, Predicate, Filter và tích hợp hệ sinh thái Spring.</span></span>
</a>
<a class="link-card" href="https://microservices.io/patterns/apigateway.html" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Microservices.io — Mẫu kiến trúc API Gateway</span><span class="lc-sub">Tóm tắt ngắn gọn lợi ích, đánh đổi và khi nào tách sang BFF so với dùng một gateway chung.</span></span>
</a>
<a class="link-card" href="https://engineering.fb.com/2021/10/05/networking-traffic/outage-details/" target="_blank" rel="noopener">
  <span class="lc-ico">🚨</span>
  <span class="lc-body"><span class="lc-title">Meta Engineering — Chi tiết sự cố ngày 04/10/2021</span><span class="lc-sub">Bài phân tích chính thức của Meta cho thấy một lệnh cấu hình sai không bị chặn có thể kéo sập toàn hệ thống ra sao.</span></span>
</a>
</div>
`,
    },
    {
      title: "7.5 — 🧪 Lab 7 & Milestone 7: Choosing a Gateway, Portable Contracts & Strangler Fig Migration|||7.5 — 🧪 Lab 7 & Mốc dự án 7: Chọn Gateway, Hợp đồng di động & Di cư Cây Đa",
      slug: "api-gateway-7-5-lab",
      type: "EXERCISE",
      isFreePreview: true,
      description: "Bài lab tổng hợp Chương 7: tự tay vá 9 lỗi thật trên cụm CampusPrint (bẫy kế thừa header & đếm đa node Kong vs Nginx; trần payload 413, timeout 504 & SpikeArrest chống Denial of Wallet; khoá /actuator, chống chặn event loop, cấm express-gateway & cầu dao 401/403 tầng BFF; chấm điểm 4 trục, tính TCO 3 rổ, kiểm chứng hợp đồng di động & di cư Cây Đa tự quay lui khi 502) đạt 10/10, kiểm định bằng curl thật, đối chiếu Kong 3.9 DB-less và hoàn thành Mốc dự án 7.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 7 · Lesson 7.5 · Lab 7 &amp; Milestone 7</span>
<h2>Choosing, proving, and migrating an API Gateway safely — fix 9 real Chapter 7 defects end to end</h2>
<p class="lead">Knowing what Kong, plain Nginx, AWS API Gateway, Google Apigee, and Spring Cloud Gateway do on paper is only half the job. In real engineering reviews and backend interviews, you have to <strong>prove</strong> your choice with numbers and running code: spot handcrafted <code>nginx.conf</code> header traps and local-RAM rate-limit bypasses, enforce cloud payload/timeout caps and SpikeArrest against Denial of Wallet, lock down in-stack gateways without blocking the event loop or picking unmaintained packages, compute honest 3-bucket TCO (Total Cost of Ownership), verify a Portable Edge Contract across two independent gateways, and migrate traffic via a Strangler Fig router that rolls back automatically on <code>502</code>. In this Chapter 7 capstone lab, you will patch all 9 real defects on the runnable Node.js <strong>CampusPrint</strong> gateway suite (<code>1/10 &rarr; 10/10</code>), audit every pillar with real <code>curl</code> calls, map the edge contract to Kong OSS <code>kong:3.9</code> DB-less, and complete <strong>Project Milestone 7</strong>.</p>

<div class="callout ok"><p>↪ Previously learned in <a href="/courses/nginx/learn?lessonSlug=nginx-3-1-proxy-pass">Nginx 3.1 (proxy_pass)</a>, <a href="/courses/nginx/learn?lessonSlug=nginx-7-1-limit-req">Nginx 7.1 (limit_req)</a>, <a href="/courses/nginx/learn?lessonSlug=nginx-8-2-if-la-quy-du">Nginx 8.2 (why if is dangerous)</a>, <a href="/courses/cloud-aws/learn?lessonSlug=aws-0-2-cloud-vs-vps">AWS 0.2 (Cloud vs VPS)</a>, <a href="/courses/cloud-aws/learn?lessonSlug=aws-8-2-api-gateway">AWS 8.2 (HTTP API)</a>, <a href="/courses/cloud-aws/learn?lessonSlug=aws-8-4-khi-nao">AWS 8.4 (When serverless fits)</a>, <a href="/courses/spring-boot/learn?lessonSlug=sb-9-1-security-filter-chain">Spring Boot 9.1 (SecurityFilterChain)</a>, <a href="/courses/nodejs/learn?lessonSlug=nodejs-2-4-chan-event-loop">Node.js 2.4 (Blocking the Event Loop)</a>, <a href="/courses/system-design/learn?lessonSlug=sysd-1-3-chi-phi">System Design 1.3 (Cost models)</a>, <a href="/courses/system-design/learn?lessonSlug=sysd-2-1-mot-may">System Design 2.1 (Single VPS stage)</a>, <a href="/courses/interview-prep/learn?lessonSlug=pv-7-3-system-design">IT Interview Prep 7.3 (System design 4-step framework)</a>, and <a href="/courses/software-architecture/learn?lessonSlug=swarch-2-3-adr">Software Architecture 2.3 (ADR)</a>: you already have the foundations of reverse proxies, cloud pricing, Spring filters, the Node.js event loop, and ADRs. This lab does NOT reteach those basics — it focuses squarely on verifying, choosing, and migrating API Gateways in practice.</p></div>

<p>This lab brings together all four lessons of Chapter 7 — <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-7-1-kong-vs-nginx">7.1 (Kong vs. plain Nginx)</a>, <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-7-2-cloud">7.2 (AWS API Gateway &amp; Google Apigee)</a>, <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-7-3-spring-node">7.3 (Spring Cloud Gateway &amp; Node.js)</a>, and <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-7-4-bang-chon">7.4 (A defensible decision table)</a> — into one runnable verification and migration workbench.</p>

<h3>Context &amp; real-world ticket (internship Ticket GW-705)</h3>
<p>Think of an office building transitioning its lobby reception desk while hundreds of visitors walk in every hour. You cannot tear down the old reception desk overnight (Big Bang) and pray the new desk handles every badge, turnstile, and floor map identically. A disciplined facilities manager checks four things before signing the lease: (1) does the new desk fix every blind spot of the old manual binder, (2) will sudden visitor surges burn through a pay-per-visitor contract, (3) if we assign internal engineers to staff the desk, will they accidentally freeze the lobby or expose the building blueprints, and (4) can we shift visitors 0% &rarr; 20% &rarr; 100% and snap back to the old desk in seconds if the new one breaks?</p>

<p>You are an internship backend intern on the <strong>CampusPrint</strong> team (a campus printing, PDF rendering, and document distribution platform with a Node.js printer catalog service, a Spring Boot print-job service, and an OCR document-summary service). Your Tech Lead assigns you <strong>Ticket GW-705</strong> ahead of Friday&#39;s Architecture Review: take the broken starter suite in <code>chay/api-gateway-7-5-lab/01-starter-ch7-choose-gateway.mjs</code> — which currently scores <code>1/10</code> because it carries 9 real Chapter 7 architecture and migration defects — and patch every single check to <code>10/10</code> before the team approves the production migration PR.</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Layer 1 · Migration Edge (:21410)</span><span class="lz-v">Strangler Fig router sitting in front of the old edge (<code>:21411</code>) and new edge (<code>:21412</code>): routes canary headers at 0%, shifts 20% traffic, and auto-rolls back to 0% on consecutive <code>502</code> faults (7.4).</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 2 · Candidate Gateways (:21411–:21414)</span><span class="lz-v">Two Kong/Nginx-style edge nodes (<code>:21411</code>, <code>:21412</code> — 7.1), a Cloud Managed Edge simulating AWS API Gateway + Apigee policies (<code>:21413</code> — 7.2), and an In-Stack Gateway simulating Spring Cloud Gateway / Node DIY (<code>:21414</code> — 7.3).</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 3 · Thin Business BFF (:21415)</span><span class="lz-v">Tier-2 Node.js OCR summary BFF sitting behind the edge: handles immediate failover and a 10-minute circuit breaker on provider <code>401/403</code> auth failures (7.3 Two-Tier pattern).</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 4 · Upstream Services (:21416–:21418)</span><span class="lz-v"><code>catalog-node</code> (<code>:21416</code>), <code>jobs-spring</code> (<code>:21417</code>), and primary/backup OCR providers (<code>:21418</code>) — all stay completely untouched while the gateway layer changes above them.</span></div>
</div>

<h3>📋 Lab requirements (10 checks covering all 4 Chapter 7 lessons)</h3>
<ol>
  <li><strong><code>C1</code> — Baseline health check (passes out of the box):</strong> <code>GET /api/v1/health</code> on <code>edgeA</code> returns <code>200</code>.</li>
  <li><strong><code>C2</code> (Lesson 7.1 — Kong shared plugins vs. handcrafted Nginx header &amp; route traps):</strong> return CORS header <code>access-control-allow-origin</code> on error responses too (<code>401</code>/<code>429</code>, fixing Nginx&#39;s missing <code>always</code> flag); strip client-forged <code>x-user-role</code> globally on <code>POST /api/v1/jobs</code> while injecting verified <code>x-verified-role</code>; and protect sibling route <code>GET /api/v1/jobs/export</code> with key authentication (<code>401</code> when missing).</li>
  <li><strong><code>C3</code> (Lesson 7.1 — Multi-node shared rate limiting + RFC 6585):</strong> replace per-node local RAM maps across <code>edgeA</code> and <code>edgeB</code> with one shared counter store (equivalent to Kong&#39;s <code>rate-limiting</code> with <code>policy: redis</code>) enforcing a limit of <code>2</code> requests for <code>key-print-free-01</code> across alternating nodes (<code>A &rarr; B &rarr; A &rarr; B</code> &rarr; <code>200, 200, 429, 429</code>) with standard <code>Retry-After</code> and <code>RateLimit-Limit</code> headers.</li>
  <li><strong><code>C4</code> (Lesson 7.2 — Cloud edge Lambda Proxy hard walls):</strong> on <code>awsGateway</code>, reject oversized PDF uploads (<code>&gt; 64 KB</code> lab ceiling representing the real <code>10 MB</code>/<code>6 MB</code> sync wall) at the edge with <code>413 Payload Too Large</code> so the backend sees <code>0</code> invocations; cut slow synchronous PDF renders with <code>504 Gateway Timeout</code> at <code>120 ms</code> (representing the ~29–30 s AWS sync cap) and attach <code>x-async-hint: use-presigned-url-or-queue</code>.</li>
  <li><strong><code>C5</code> (Lesson 7.2 — Apigee SpikeArrest + Authorizer cache vs. Denial of Wallet):</strong> protect <code>awsGateway</code> against burst billing attacks (OWASP API4:2023) by caching valid key lookups in an Authorizer cache (10 repeated burst calls trigger only <code>1</code> Authorizer lookup instead of <code>10</code>) and applying front-door <code>SpikeArrest</code> returning <code>429</code> with <code>x-policy-rejected: spike-arrest</code> after 3 burst requests.</li>
  <li><strong><code>C6</code> (Lesson 7.3 — In-stack gateway hardening: Spring Cloud Gateway / Node.js):</strong> lock down <code>GET /actuator/gateway/routes</code> on the public listener (<code>404</code> instead of leaking internal backend URIs — in real Spring Boot / Spring Cloud Gateway, never rely on a hand-coded <code>if</code> filter: instead omit <code>gateway</code> from <code>management.endpoints.web.exposure.include</code>, move Actuator onto an internal-only port via <code>management.server.port</code>, or deny <code>/actuator/**</code> in <code>SecurityFilterChain</code>); eliminate blocking synchronous spin on <code>/api/v1/heavy-auth</code> so a concurrent <code>GET /api/v1/health</code> stays fast (<code>&lt; 20 ms</code> instead of freezing for <code>36 ms</code>); strip hop-by-hop header <code>proxy-authorization</code> in a Pre-Filter (a <em>hop-by-hop header</em> — such as <code>connection</code>, <code>proxy-authorization</code>, <code>keep-alive</code>, or <code>transfer-encoding</code> — applies only to a single connection hop, i.e., client &harr; gateway, so the gateway must strip it instead of forwarding proxy credentials or transport framing downstream to upstream services) and emit <code>x-gateway-elapsed-ms</code> in a Post-Filter.</li>
  <li><strong><code>C7</code> (Lesson 7.3 — Ban unmaintained <code>express-gateway</code> + Two-Tier BFF circuit breaker):</strong> make <code>auditStackDependencies()</code> fail CI whenever <code>express-gateway</code> appears in dependencies; and upgrade <code>ocrBff</code> so when the primary OCR provider returns <code>401</code>, the BFF fails over immediately to the backup provider (<code>200</code>) and opens a circuit breaker so the second call skips primary completely (<code>primaryAfterCircuitOpen === 0</code>).</li>
  <li><strong><code>C8</code> (Lesson 7.4 — 4-axis decision matrix &amp; 3-bucket TCO with sensitivity flip):</strong> fix <code>chooseGateway(profile)</code> to select the right candidate across 5 real profiles (1-VPS solo monolith &rarr; <code>nginx-plain</code>, multi-language 5+ services &rarr; <code>kong-oss-dbless</code>, zero-ops AWS serverless &rarr; <code>aws-http-api</code>, 100% Java enterprise &rarr; <code>spring-cloud-gateway</code>, 300-partner B2B monetization &rarr; <code>google-apigee</code>); fix <code>calculateTcoMonthly()</code> to include infrastructure/requests, hidden license cliffs, and engineer ops hours so low traffic (<code>2M</code>/mo) favors AWS while high traffic (<code>200M</code>/mo) flips to Kong OSS.</li>
  <li><strong><code>C9</code> (Lesson 7.4 — Portable Edge Contract parity):</strong> align <code>edgeA</code> and <code>awsGateway</code> on one neutral <code>PORTABLE_CONTRACT</code> (<code>401</code> on missing key, strip <code>/api</code> prefix to <code>/v1/catalog/printers</code>, strip forged <code>x-user-role</code>, emit verified <code>x-verified-role</code> and <code>x-correlation-id</code>) so automated contract verification reports <code>driftCount=0</code>.</li>
  <li><strong><code>C10</code> (Lesson 7.4 — Strangler Fig migration with instant auto-rollback on <code>502</code>):</strong> upgrade <code>migrationRouter</code> from Big Bang to three safe stages: <code>0%</code> normal traffic to old edge while <code>x-migration-canary: 1</code> hits new edge; <code>20%</code> deterministic split (<code>4/20</code> requests to new edge); and automatic rollback to <code>0%</code> (<code>rolledBack=true</code>) after 2 consecutive <code>502</code> errors from the new gateway so subsequent user traffic returns clean <code>200</code> from the old edge.</li>
</ol>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Stage 1 · 7.1</span><span class="lz-t">Fix Edge Consistency</span><span class="lz-d">Eliminate handcrafted Nginx header drops, unprotected sibling routes, and local-RAM 2&times; rate-limit bypasses (<code>C2</code>, <code>C3</code>).</span></div>
  <div class="lz-step"><span class="lz-k">Stage 2 · 7.2</span><span class="lz-t">Shield Cloud Budgets</span><span class="lz-d">Enforce <code>413</code>/<code>504</code> sync walls plus Apigee SpikeArrest and Authorizer cache against Denial of Wallet (<code>C4</code>, <code>C5</code>).</span></div>
  <div class="lz-step"><span class="lz-k">Stage 3 · 7.3</span><span class="lz-t">Harden In-Stack &amp; BFF</span><span class="lz-d">Hide <code>/actuator</code>, unblock the event loop, ban <code>express-gateway</code>, and add a <code>401/403</code> circuit breaker in the Tier-2 BFF (<code>C6</code>, <code>C7</code>).</span></div>
  <div class="lz-step"><span class="lz-k">Stage 4 · 7.4</span><span class="lz-t">Prove &amp; Migrate Safely</span><span class="lz-d">Score 5 profiles with 3-bucket TCO, verify <code>driftCount=0</code> across two gateways, and roll out via Strangler Fig with auto-rollback (<code>C8</code>–<code>C10</code>).</span></div>
</div>

<h3>▶️ Runnable starter code — sample topic “CampusPrint — Campus Printing &amp; Document Delivery Gateway”</h3>
<p class="note-ct"><strong>About the sample topic, environment, and measurements:</strong> this lab deliberately uses <em>CampusPrint</em> — NOT LabFlow or any of the 4 suggested project variants — so you practise every Chapter 7 decision and migration move without copying your own project solution. Zero npm installs are required: everything runs with built-in Node.js modules (<code>node:http</code>, <code>node:crypto</code>, <code>node:url</code>) on Node 22+ (macOS, Linux, or Windows) inside port range <code>21410–21418</code> and closes cleanly in <code>finally</code>. All command outputs below were recorded on the authoring machine (macOS arm64, Node v26.8.1, single run) — millisecond latencies on your machine will vary slightly.</p>

<pre><code class="language-javascript">// chay/api-gateway-7-5-lab/01-starter-ch7-choose-gateway.mjs (core excerpt — full 678-line script in chay/api-gateway-7-5-lab/)
// LAB 7 STARTER (baseline 1/10): intentionally keeps 9 Chapter 7 defects (C2..C10)
function createStarterSuite(state) {
  function makeEdgeNode(nodeName) {
    const localCounts = new Map(); // DEFECT C3: per-node local RAM Map -&gt; 2x bypass across 2 nodes!
    return http.createServer(async (req, res) =&gt; {
      // DEFECT C2 (#3): sibling route /api/v1/jobs/export forgot key-auth completely!
      if (req.method === 'GET' &amp;&amp; u.pathname === '/api/v1/jobs/export') { /* proxies without auth */ }
      if (!consumer) {
        // DEFECT C2 (#1): missing access-control-allow-origin on 401 (like Nginx add_header without 'always')
        res.writeHead(401, { 'content-type': 'application/json' });
        return res.end(JSON.stringify({ error: 'UNAUTHORIZED' }));
      }
      // DEFECT C3: returns 503 without Retry-After or RateLimit-* headers
      if (count &gt; 2) { res.writeHead(503, ...); }
      // DEFECT C2 (#2): child route keeps forged x-user-role: superadmin!
    });
  }

  // DEFECT C4, C5, C9: no 64KB 413 cap, no 120ms 504 cap, no Authorizer cache / SpikeArrest, returns 403 &amp; keeps /api prefix
  const awsGateway = http.createServer(async (req, res) =&gt; { /* ... */ });

  // DEFECT C6: exposes /actuator/gateway/routes publicly, spins 35ms synchronously blocking /health, forwards proxy-authorization
  const stackGateway = http.createServer(async (req, res) =&gt; { /* ... */ });

  // DEFECT C7: ocrBff fails with 401 directly; auditStackDependencies() fails to reject express-gateway
  function auditStackDependencies(deps) { return { ok: true, blocked: [] }; }

  // DEFECT C8: Resume-Driven Development — picks kong-oss-dbless for every profile &amp; ignores ops hours / license cliff
  function chooseGateway(_profile) { return 'kong-oss-dbless'; }

  // DEFECT C10: Big-Bang migration router (weightNew=100, no canary header, no auto-rollback on 502)
  const migrationState = { mode: 'big-bang', weightNew: 100, rolledBack: false };
}</code></pre>

<p><strong>Real baseline output from the starter script</strong> (<code>node chay/api-gateway-7-5-lab/01-starter-ch7-choose-gateway.mjs</code>, exit code <code>1</code>):</p>
<div class="out">[PASS] C1 — healthStatus=200
[FAIL] C2 — corsOn401=false forgedRoleSeen=superadmin siblingExportStatus=200
[FAIL] C3 — statuses=200,200,200,200 retryAfter=false rateLimitHdr=false
[FAIL] C4 — bigStatus=200 backendHitOnBig=1 slowStatus=200 asyncHint=""
[FAIL] C5 — authorizerCalls=10 spikeBlocked=0/10 policyHdr=""
[FAIL] C6 — actuatorStatus=200 concurrentHealthMs=36ms leakedProxyAuth=true elapsedHdr=false totalMs=37ms
[FAIL] C7 — depBlocked=none ocrStatuses=401,401 primaryAfterCircuitOpen=1
[FAIL] C8 — picks=kong-oss-dbless/kong-oss-dbless/kong-oss-dbless/kong-oss-dbless/kong-oss-dbless tco2M(aws=7,kong=65) tco200M(aws=700,kong=65) paidCliff=65
[FAIL] C9 — driftCount=4 (noKeyStatus:401!=403; okStatus:200!=404; upstreamPath:/v1/catalog/printers!=null; verifiedRole:staff!=null)
[FAIL] C10 — p0Normal=new p0Canary=new p20NewHits=20/20 rolledBack=false afterStatus=502

LAB 7 STARTER SCORE: 1/10</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — Four silent architecture failures exposed immediately by the baseline <code>1/10</code> run.</strong> Look closely at <code>C2</code>/<code>C3</code>, <code>C5</code>, <code>C6</code>, and <code>C9</code>/<code>C10</code>: (1) <strong>The handcrafted config trap (<code>C2: forgedRoleSeen=superadmin siblingExportStatus=200</code>, <code>C3: 200,200,200,200</code>)</strong> — copying Nginx blocks across routes drops header sanitization and auth on sibling routes while per-node RAM counters double every attacker&#39;s quota; (2) <strong>Unshielded cloud billing (<code>C5: authorizerCalls=10 spikeBlocked=0/10</code>)</strong> — without an Authorizer cache and SpikeArrest, a burst script bills your custom Lambda Authorizer on every single request (OWASP API4:2023 Denial of Wallet); (3) <strong>In-stack blast radius (<code>C6: actuatorStatus=200 concurrentHealthMs=36ms</code>)</strong> — exposing Spring&#39;s <code>/actuator/gateway/routes</code> hands attackers your entire internal topology (OWASP API8:2023), while one blocking <code>35 ms</code> call freezes the shared event loop so unrelated <code>/health</code> probes spike to <code>36 ms</code>; and (4) <strong>Contract drift + Big-Bang cutover (<code>C9: driftCount=4</code>, <code>C10: afterStatus=502</code>)</strong> — flipping 100% of users onto a new gateway with a mismatched contract and no rollback turns a migration into an instant outage.</p></div>

<h3>💡 3-tier hints (try patching on your own first)</h3>
<p>Copy <code>chay/api-gateway-7-5-lab/01-starter-ch7-choose-gateway.mjs</code> to your working file and patch <code>C2</code> through <code>C10</code> yourself first. Only open Tier 1 when stuck, then Tier 2, then Tier 3.</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Tier 1 — Core architecture principles</div><div class="lz-nsub">Keep four boundaries strict: (1) auth, CORS, role header sanitization, and rate-limit counting belong in a <strong>single shared pipeline</strong> executed before every route handler; (2) cloud managed edges must enforce <strong>hard caps at the door</strong> (payload size <code>413</code>, sync timeout <code>504</code>, SpikeArrest + Authorizer cache) before touching paid compute; (3) in-stack gateways must stay <strong>strictly non-blocking</strong>, hide management endpoints like <code>/actuator/*</code>, and reject dead dependencies like <code>express-gateway</code>; (4) prove gateway portability through a neutral contract object before shifting any live traffic, then migrate incrementally with an automatic <code>502</code> rollback switch.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Tier 2 — Data structures &amp; exact guardrails</div><div class="lz-nsub">For <code>C2</code> &amp; <code>C3</code>, move <code>sharedRateCounts = new Map()</code> OUTSIDE <code>makeEdgeNode()</code> so <code>edgeA</code> and <code>edgeB</code> share one store, return <code>access-control-allow-origin</code> inside a shared <code>baseHeaders(cid, extra)</code> helper used on <code>200</code>/<code>401</code>/<code>429</code>, omit <code>x-user-role</code> when constructing forwarded headers, and check <code>VALID_KEYS</code> before matching <code>/api/v1/jobs/export</code>. For <code>C4</code> &amp; <code>C5</code>, pass <code>MAX_CLOUD_PAYLOAD_BYTES = 64 * 1024</code> to <code>readBody(req, maxBytes)</code> to return <code>413</code> cleanly, pass <code>timeoutMs: 120</code> to <code>rawHttpRequest</code> to return <code>504</code> + <code>x-async-hint: 'use-presigned-url-or-queue'</code>, check <code>x-burst-test === '1'</code> against a <code>3</code>-request burst threshold before Authorizer lookup, and cache valid keys in <code>authorizerCache</code>. For <code>C6</code> &amp; <code>C7</code>, simulate the lockdown in Node.js by returning <code>404</code> on <code>pathname.startsWith('/actuator')</code> (in real Spring Boot / Spring Cloud Gateway, configure <code>management.server.port</code> on an internal port, omit <code>gateway</code> from <code>management.endpoints.web.exposure.include</code>, or block <code>/actuator/**</code> in <code>SecurityFilterChain</code>), replace the <code>while</code> spin with <code>await new Promise((r) =&gt; setTimeout(r, 35))</code>, filter out RFC hop-by-hop headers (<code>connection</code>, <code>proxy-authorization</code>, <code>keep-alive</code>, <code>transfer-encoding</code> — single-hop client &harr; gateway headers that must never reach upstream), block <code>'express-gateway'</code> in <code>auditStackDependencies</code>, and store <code>primaryCircuitOpenUntil = now + 10 * 60 * 1000</code> on <code>401/403</code> in <code>ocrBff</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Tier 3 — Exact formulas for C8, C9 &amp; C10</div><div class="lz-nsub">For <code>C8</code>, branch <code>chooseGateway(profile)</code> by: <code>b2bPartners &gt;= 100</code> &rarr; <code>'google-apigee'</code>; <code>services &lt;= 2 &amp;&amp; vpsRamGb &gt; 0 &amp;&amp; vpsRamGb &lt;= 8 &amp;&amp; !teamOps &amp;&amp; b2bPartners === 0</code> &rarr; <code>'nginx-plain'</code>; <code>serverlessAws &amp;&amp; !teamOps</code> &rarr; <code>'aws-http-api'</code>; <code>stack === 'java-only' &amp;&amp; teamOps</code> &rarr; <code>'spring-cloud-gateway'</code>; else <code>'kong-oss-dbless'</code>. In <code>calculateTcoMonthly()</code>, add <code>opsHoursMonthly * TCO_ASSUMPTIONS.engineerHourlyRate</code> plus <code>needsPaidPlugin ? TCO_ASSUMPTIONS.kongEnterprisePluginAddon : 0</code> for Kong. For <code>C9</code>, define one shared <code>PORTABLE_CONTRACT</code> used by BOTH <code>edgeA</code> and <code>awsGateway</code> (<code>401</code> on unauth, strip <code>/api</code>, set <code>x-verified-role</code> and <code>x-correlation-id</code>, drop <code>x-user-role</code>). For <code>C10</code>, expose <code>setMigrationWeight(w)</code>, route <code>x-migration-canary === '1'</code> to <code>edgeB</code> unless <code>rolledBack</code>, split traffic deterministically with <code>((splitCounter++ * 20) % 100) &lt; weightNew</code>, and increment <code>consecutive502</code> on <code>status &gt;= 500</code> from <code>edgeB</code> — once it hits <code>2</code>, set <code>weightNew = 0; rolledBack = true</code>.</div></div></div>
</div>

<h3>📏 Grading rubric (10 points total, pass at 7/10)</h3>
<table>
  <thead>
    <tr><th>Check</th><th>Chapter 7 skill verified</th><th>Points</th><th>Pass condition</th></tr>
  </thead>
  <tbody>
    <tr><td><code>C1</code></td><td>Baseline gateway liveness</td><td>1</td><td><code>GET /api/v1/health</code> returns <code>200</code>.</td></tr>
    <tr><td><code>C2</code></td><td>Global edge policy vs. Nginx header/route traps (7.1)</td><td>1</td><td><code>401</code> includes CORS header; <code>POST /api/v1/jobs</code> strips forged <code>x-user-role</code> and passes <code>x-verified-role: staff</code>; sibling <code>/jobs/export</code> returns <code>401</code> without key.</td></tr>
    <tr><td><code>C3</code></td><td>Multi-node shared rate limit + RFC 6585 (7.1)</td><td>1</td><td>4 alternating calls across <code>edgeA</code>/<code>edgeB</code> return <code>200,200,429,429</code> with <code>Retry-After</code> and <code>RateLimit-Limit</code>.</td></tr>
    <tr><td><code>C4</code></td><td>Cloud edge payload <code>413</code> &amp; sync timeout <code>504</code> (7.2)</td><td>1</td><td>70 KB payload returns <code>413</code> with <code>backendHitOnBig=0</code>; slow render returns <code>504</code> with <code>x-async-hint</code> pointing to presigned URL / queue.</td></tr>
    <tr><td><code>C5</code></td><td>Apigee SpikeArrest + Authorizer cache vs. DoW (7.2)</td><td>1</td><td>10 burst requests hit Authorizer only <code>1</code> time and block <code>&gt;= 5</code> requests with <code>429</code> + <code>x-policy-rejected: spike-arrest</code>.</td></tr>
    <tr><td><code>C6</code></td><td>In-stack hardening: Actuator, non-blocking, hop-by-hop (7.3)</td><td>1</td><td><code>/actuator/gateway/routes</code> returns <code>404</code>; concurrent <code>/health</code> stays <code>&lt; 20 ms</code>; <code>proxy-authorization</code> stripped; <code>x-gateway-elapsed-ms</code> emitted.</td></tr>
    <tr><td><code>C7</code></td><td>Ban <code>express-gateway</code> + Tier-2 BFF circuit breaker (7.3)</td><td>1</td><td>CI audit blocks <code>express-gateway</code>; OCR BFF fails over on <code>401</code> to backup (<code>200</code>) and skips primary on call #2 (<code>primaryAfterCircuitOpen=0</code>).</td></tr>
    <tr><td><code>C8</code></td><td>4-axis decision table &amp; 3-bucket TCO sensitivity (7.4)</td><td>1</td><td>All 5 profiles select the right gateway; TCO includes ops hours &amp; license cliff, with AWS winning at <code>2M</code>/mo and Kong winning at <code>200M</code>/mo.</td></tr>
    <tr><td><code>C9</code></td><td>Portable Edge Contract parity (7.4)</td><td>1</td><td><code>edgeA</code> and <code>awsGateway</code> produce identical status, stripped path, role sanitization, and correlation ID (<code>driftCount=0</code>).</td></tr>
    <tr><td><code>C10</code></td><td>Strangler Fig migration &amp; auto-rollback on <code>502</code> (7.4)</td><td>1</td><td>At <code>0%</code> normal hits old &amp; canary hits new; at <code>20%</code> exactly <code>4/20</code> hit new; <code>502</code> fault flips <code>rolledBack=true</code> and restores clean <code>200</code> from old edge.</td></tr>
  </tbody>
</table>

<h3>🔍 Live verification with real <code>curl</code> calls (all 4 lessons)</h3>
<p>Architecture claims only hold when verified over the wire. The audit script starts the patched CampusPrint suite and fires real <code>curl</code> requests against every tier. Notice that keys are always assigned to shell variables first — never hardcode secrets directly inside header flags in runbooks or scripts.</p>

<pre><code class="language-bash"># Run the automated live curl audit against the patched CampusPrint suite:
node chay/api-gateway-7-5-lab/03-live-curl-audit.mjs

# Equivalent manual curl commands if you keep the suite listening locally:
KEY_FREE=key-print-free-01
KEY_PRO=key-print-pro-01
curl -i "http://127.0.0.1:21411/api/v1/catalog/printers"                                             # 401 + CORS + CID
curl -i -X POST "http://127.0.0.1:21411/api/v1/jobs" -H "x-api-key: $KEY_PRO" -H "x-user-role: superadmin" -H "content-type: application/json" -d '{"pages":8}'
curl -i -X POST "http://127.0.0.1:21413/api/v1/jobs/render-pdf?slow=1" -H "x-api-key: $KEY_PRO" -d '{"doc":"thesis.pdf"}'
curl -i "http://127.0.0.1:21414/actuator/gateway/routes"                                             # must return 404!
curl -i "http://127.0.0.1:21415/bff/v1/ocr-summary"                                                  # failover + circuit breaker
curl -i "http://127.0.0.1:21410/api/v1/health" -H "x-migration-canary: 1"                            # Strangler Fig canary at 0%</code></pre>

<p><strong>Real output from <code>03-live-curl-audit.mjs</code></strong> (measured on macOS arm64, Node v26.8.1, single run):</p>
<div class="out">=== 1. Kong-style Shared Policy vs. Handcrafted Nginx Traps (7.1) ===
Unauth 401 -&gt; HTTP/1.1 401 Unauthorized | cors=https://print.campus.local | cid=gw-7fa9483d-928
Forged role POST -&gt; HTTP/1.1 201 Created | body={"service":"jobs-spring","jobId":"PRT-101","upstreamPath":"/v1/jobs","forgedRoleSeen":null,"verifiedRole":"staff"}
Multi-node RL (A-&gt;B-&gt;A): #1=200(rem=1) #2=200(rem=0) #3=429(retry-after=60)

=== 2. Cloud Managed Edge: Timeout 504, Payload 413 &amp; SpikeArrest (7.2) ===
Slow sync PDF -&gt; HTTP/1.1 504 Gateway Timeout | hint=use-presigned-url-or-queue | body={"error":"GATEWAY_TIMEOUT","hint":"Switch heavy PDF rendering to async queue (202 Accepted)"}
Apigee SpikeArrest burst (5 reqs): 200 -&gt; 200 -&gt; 200 -&gt; 429(spike-arrest) -&gt; 429(spike-arrest) | authorizerCalls=1

=== 3. In-Stack Gateway Lockdown &amp; Two-Tier OCR Failover (7.3) ===
Public /actuator/gateway/routes -&gt; HTTP/1.1 404 Not Found | body={"error":"NOT_FOUND"}
OCR BFF Call #1 -&gt; HTTP/1.1 200 OK | route=backup circuit=open | primaryCalls=1
OCR BFF Call #2 -&gt; HTTP/1.1 200 OK | route=backup circuit=open | primaryCalls=1 (skipped!)

=== 4. Portable Edge Contract &amp; Strangler Fig Safe Rollback (7.4) ===
Contract Parity: edgeA(200) body={"service":"catalog-node","upstreamPath":"/v1/catalog/printers","verifiedRole":"staff","forgedRoleSeen":null,"printers":["HP-Laser-A1","Canon-Color-B2"]}
Contract Parity: awsGw(200) body={"service":"catalog-node","upstreamPath":"/v1/catalog/printers","verifiedRole":"staff","forgedRoleSeen":null,"printers":["HP-Laser-A1","Canon-Color-B2"]}
Strangler Fig: normal@0%=old | canary@0%=new | after-502-rollback -&gt; 200 routed=old rolledBack=true</div>

<p>Read those four sections like a Staff Engineer reviewing a migration PR: in Section 1, the unauthorized request still returns the CORS origin header and a fresh <code>x-correlation-id</code>, the forged <code>x-user-role: superadmin</code> reaches <code>jobs-spring</code> as <code>null</code> while <code>verifiedRole</code> is <code>staff</code>, and alternating calls across <code>edgeA</code> &rarr; <code>edgeB</code> &rarr; <code>edgeA</code> count down cleanly to <code>429</code> with <code>retry-after=60</code>. In Section 2, the slow render is cut at <code>504</code> with an async migration hint, and 5 burst requests trigger only <code>1</code> Authorizer call before <code>spike-arrest</code> rejects requests #4 and #5 at the door. In Section 3, <code>/actuator/gateway/routes</code> is locked down with <code>404</code>, and the OCR BFF opens its circuit breaker on Call #1 so Call #2 never wastes a round trip to the failing primary provider. In Section 4, <code>edgeA</code> and <code>awsGw</code> return byte-identical JSON bodies from <code>catalog-node</code>, and after injecting <code>502</code> faults into the new gateway, the Strangler Fig router flips <code>rolledBack=true</code> and serves clean <code>200</code> responses from the old gateway.</p>

<h3>✅ Reference solution (read only after finishing)</h3>
<p>Compare your fixes against the core patches in <code>chay/api-gateway-7-5-lab/02-reference-ch7-choose-gateway.mjs</code>. Notice how clean the code becomes once the Portable Edge Contract, shared counter store, non-blocking filter chain, 4-axis decision rules, and Strangler Fig rollback trigger are modeled explicitly.</p>

<pre><code class="language-javascript">// chay/api-gateway-7-5-lab/02-reference-ch7-choose-gateway.mjs (key fixes excerpt)
// 1) FIX C2, C3, C9: One neutral Portable Edge Contract + shared counter store across nodes
const PORTABLE_CONTRACT = {
  authHeader: 'x-api-key',
  stripPrefix: '/api',
  unauthStatus: 401,
  rateLimitStatus: 429,
  retryAfterSec: '60',
  trustedRoleHeader: 'x-verified-role',
  strippedClientHeaders: ['x-user-role'],
  correlationHeader: 'x-correlation-id',
};
const sharedRateCounts = new Map(); // shared across edgeA &amp; edgeB (Redis equivalent)

// 2) FIX C4 &amp; C5: SpikeArrest before Authorizer cache, 413 cap &amp; 504 sync timeout cap
if (req.headers['x-burst-test'] === '1' &amp;&amp; ++burstWindowCount &gt; 3) {
  res.writeHead(429, baseHeaders(cid, { 'retry-after': '1', 'x-policy-rejected': 'spike-arrest' }));
  return res.end(JSON.stringify({ error: 'SPIKE_ARREST_TRIGGERED' }));
}
// Authorizer cache lookup -&gt; only calls state.authorizerCalls++ on cache miss!

// 3) FIX C6 &amp; C7: Block /actuator/* (in real Spring Boot: move to internal management.server.port, omit gateway from exposure.include, or deny in SecurityFilterChain), async non-blocking I/O, strip hop-by-hop, ban express-gateway, 401/403 circuit breaker
if (u.pathname.startsWith('/actuator')) { res.writeHead(404, ...); return res.end(...); }
await new Promise((r) =&gt; setTimeout(r, 35)); // non-blocking: concurrent /health stays ~1ms!
const BANNED_PACKAGES = new Set(['express-gateway']);
if (p.status === 401 || p.status === 403) primaryCircuitOpenUntil = now + 10 * 60 * 1000;

// 4) FIX C8 &amp; C10: 4-axis decision table, 3-bucket TCO &amp; Strangler Fig auto-rollback on 2 consecutive 502s
function chooseGateway(profile) {
  if (profile.b2bPartners &gt;= 100) return 'google-apigee';
  if (profile.services &lt;= 2 &amp;&amp; profile.vpsRamGb &gt; 0 &amp;&amp; profile.vpsRamGb &lt;= 8 &amp;&amp; !profile.teamOps &amp;&amp; profile.b2bPartners === 0) return 'nginx-plain';
  if (profile.serverlessAws &amp;&amp; !profile.teamOps) return 'aws-http-api';
  if (profile.stack === 'java-only' &amp;&amp; profile.teamOps) return 'spring-cloud-gateway';
  return 'kong-oss-dbless';
}
if (useNew &amp;&amp; up.status &gt;= 500 &amp;&amp; ++migrationState.consecutive502 &gt;= 2) {
  migrationState.weightNew = 0;
  migrationState.rolledBack = true;
}</code></pre>

<p><strong>Real output from the reference solution</strong> (<code>node chay/api-gateway-7-5-lab/02-reference-ch7-choose-gateway.mjs</code>, exit code <code>0</code>):</p>
<div class="out">[PASS] C1 — healthStatus=200
[PASS] C2 — corsOn401=true forgedRoleSeen=null siblingExportStatus=401
[PASS] C3 — statuses=200,200,429,429 retryAfter=true rateLimitHdr=true
[PASS] C4 — bigStatus=413 backendHitOnBig=0 slowStatus=504 asyncHint="use-presigned-url-or-queue"
[PASS] C5 — authorizerCalls=1 spikeBlocked=7/10 policyHdr="spike-arrest"
[PASS] C6 — actuatorStatus=404 concurrentHealthMs=1ms leakedProxyAuth=false elapsedHdr=true totalMs=38ms
[PASS] C7 — depBlocked=express-gateway ocrStatuses=200,200 primaryAfterCircuitOpen=0
[PASS] C8 — picks=nginx-plain/kong-oss-dbless/aws-http-api/spring-cloud-gateway/google-apigee tco2M(aws=7,kong=365) tco200M(aws=700,kong=365) paidCliff=2865
[PASS] C9 — driftCount=0 (identical-portable-contract)
[PASS] C10 — p0Normal=old p0Canary=new p20NewHits=4/20 rolledBack=true afterStatus=200

LAB 7 REFERENCE SCORE: 10/10</div>

<p><strong>Equivalent Kong OSS <code>kong:3.9</code> DB-less configuration for the Portable Edge Contract</strong> <em>(not executed on the authoring machine — requires Docker, Kong 3.9, and Redis on your machine; equivalent gateway contract behavior was executed live in the three Node.js scripts above)</em>:</p>

<pre><code class="language-yaml"># kong.yml — Kong OSS kong:3.9 DB-less (_format_version: "3.0") enforcing CampusPrint's Portable Edge Contract
_format_version: "3.0"
_transform: true

services:
  - name: catalog-node-service
    url: http://catalog-node:21416/v1/catalog/printers
    routes:
      - name: catalog-printers-route
        paths: ["/api/v1/catalog/printers"]
        methods: ["GET"]
        strip_path: true # strips /api/v1/catalog/printers and forwards to /v1/catalog/printers (no /api prefix)

  - name: jobs-spring-service
    url: http://jobs-spring:21417/v1/jobs
    read_timeout: 15000
    routes:
      - name: jobs-create-and-export
        paths: ["/api/v1/jobs"]
        methods: ["GET", "POST"]
        strip_path: true # strips /api/v1/jobs so /api/v1/jobs -&gt; /v1/jobs and /api/v1/jobs/export -&gt; /v1/jobs/export

consumers:
  - username: student-kiosk-free
    keyauth_credentials:
      - key: "&lt;PASTE KEY_FREE_VALUE HERE&gt;" # inject via env/secret manager before deck sync — never commit real keys
    plugins:
      - name: rate-limiting
        config:
          minute: 2
          policy: redis
          redis_host: redis
          redis_port: 6379
          fault_tolerant: true
          hide_client_headers: false
  - username: dept-office-pro
    keyauth_credentials:
      - key: "&lt;PASTE KEY_PRO_VALUE HERE&gt;"

plugins:
  # Global policies eliminate Nginx-style sibling-route drift and missing-header inheritance bugs
  - name: key-auth
    config:
      key_names: ["x-api-key"]
      key_in_query: false
  - name: cors
    config:
      origins: ["https://print.campus.local"]
      methods: ["GET", "POST", "OPTIONS"]
      headers: ["x-api-key", "content-type"]
      credentials: false
  - name: request-transformer
    config:
      remove:
        headers: ["x-user-role", "proxy-authorization"]
  - name: request-size-limiting
    config:
      allowed_payload_size: 1
      size_unit: megabytes
  - name: correlation-id
    config:
      header_name: X-Correlation-ID
      generator: uuid#counter
      echo_downstream: true</code></pre>

<pre><code class="language-bash"># Commands to verify the equivalent Kong 3.9 OSS DB-less stack on your own Docker machine:
# (Not run on the authoring machine — requires Docker + Kong 3.9 + Redis)
KEY_FREE=key-print-free-01
KEY_PRO=key-print-pro-01

# 1) Missing key with matching Origin -&gt; expect HTTP 401 with Access-Control-Allow-Origin and X-Correlation-ID
curl -i "http://127.0.0.1:8000/api/v1/jobs/export" -H "Origin: https://print.campus.local"

# 2) Valid key with forged header -&gt; expect HTTP 201 and forged x-user-role stripped before reaching jobs-spring
curl -i -X POST "http://127.0.0.1:8000/api/v1/jobs" -H "x-api-key: $KEY_PRO" -H "x-user-role: superadmin" -H "content-type: application/json" -d '{"pages":8}'

# 3) Three calls with free key across 2 Kong nodes sharing Redis -&gt; expect 200, 200, then 429 with Retry-After &amp; RateLimit-*
for i in 1 2 3; do
  curl -i "http://127.0.0.1:8000/api/v1/catalog/printers" -H "x-api-key: $KEY_FREE"
done</code></pre>

<p><strong>What you will observe when running Kong 3.9 on your machine:</strong> command #1 returns <code>401 Unauthorized</code> while keeping <code>Access-Control-Allow-Origin</code> (because the request sends a matching <code>Origin: https://print.campus.local</code> header — when <code>origins</code> is an explicit allowlist rather than <code>*</code>, Kong&#39;s <code>cors</code> plugin only attaches that header if the request&#39;s <code>Origin</code> matches) and a newly generated <code>X-Correlation-ID</code> (protecting sibling routes automatically); command #2 strips the <code>/api</code> prefix via <code>strip_path: true</code> (forwarding <code>/v1/jobs</code> to <code>jobs-spring</code>) and strips both <code>x-user-role</code> and <code>proxy-authorization</code> globally via <code>request-transformer</code>; and command #3 forwards <code>/v1/catalog/printers</code> to <code>catalog-node</code> while counting across multiple Kong containers in Redis and returning <code>429 Too Many Requests</code> with <code>Retry-After</code> and <code>RateLimit-*</code> headers on request #3. Remember: check exact plugin field details for your local <code>kong:3.9</code> container against the <a href="https://developer.konghq.com/gateway/" target="_blank" rel="noopener">official Kong Gateway documentation</a>, because newer docs (such as version 3.17) also list paid plugins like <code>openid-connect</code>, <code>rate-limiting-advanced</code>, and <code>mtls-auth</code> that do not ship in the Apache-2.0 OSS image.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — Self-inflicted lock-in and Big-Bang gateway swaps.</strong> Teams often flee AWS API Gateway out of fear of vendor lock-in, install Kong OSS, and then write thousands of lines of custom Lua business logic or hand-edit routes through Admin API without Git — locking themselves even tighter than before. Worse, when they finally decide to switch gateways, they flip DNS 100% overnight (Big Bang). Just as Meta&#39;s official October 4, 2021 postmortem showed how an unblocked edge configuration change can knock out an entire network, and just as <code>cuongthai.com</code> suffered a 7-minute <code>502</code> outage on 18/08/2026 from an unverified Dockerfile mismatch, edge changes without a canary stage and instant rollback turn small mistakes into total downtime. Always keep business logic outside the gateway, prove <code>driftCount=0</code> with a contract suite, and migrate via Strangler Fig.</p></div>

<h3>🚀 Stretch challenges</h3>
<ul>
  <li><strong>Challenge A — Real Redis multi-node rate limit test:</strong> replace the in-memory <code>sharedRateCounts</code> Map in <code>02-reference-ch7-choose-gateway.mjs</code> with a real local Redis container (<code>docker run -p 127.0.0.1:6379:6379 redis:7</code>) and <code>ioredis</code> using atomic <code>INCR</code> + <code>EXPIRE</code>, then kill Redis mid-test to observe both <code>fault_tolerant: true</code> (fail-open) and <code>fault_tolerant: false</code> (fail-closed <code>500</code>) from <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-3-2-redis-cum">Lesson 3.2</a>.</li>
  <li><strong>Challenge B — Break-even curve script across 5 traffic tiers:</strong> extend <code>calculateTcoMonthly()</code> in <code>02-reference-ch7-choose-gateway.mjs</code> to print a monthly TCO table from <code>1M</code> to <code>500M</code> requests/month using real regional prices from AWS&#39;s official pricing page for your nearest region, and find the exact crossover million-request point between <code>aws-http-api</code>, <code>aws-rest-api</code>, and <code>kong-oss-dbless</code> (with and without <code>needsPaidPlugin=true</code>).</li>
  <li><strong>Challenge C — Dual-edge shadow traffic diffing:</strong> enhance <code>migrationRouter</code> so at <code>0%</code> weight it mirrors <code>GET</code> requests asynchronously to <code>edgeB</code> in the background, compares HTTP status + JSON body keys against <code>edgeA</code>, and logs any contract drift without ever exposing <code>edgeB</code> errors to real users.</li>
</ul>

<h3>🛠 Project Milestone 7 — Gateway ADR, Portable Edge Contract &amp; Strangler Fig Migration Plan for your ongoing project</h3>
<p>Build directly on top of your <code>milestone-6</code> tag from <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-6-4-lab">Lab 6</a>. Through Milestones 0–6 you built a full-featured gateway; in Milestone 7 you step back like a Senior Backend Engineer and <strong>defend your choice in writing and in code</strong>: produce a 1-page Architecture Decision Record (ADR) backed by 3-bucket TCO math, codify an automated Portable Edge Contract test suite that proves you are not locked in, block unmaintained dependencies in CI, and write a concrete Strangler Fig migration &amp; rollback runbook.</p>

<p class="note-ct"><strong>Guidance for the LabFlow Gateway (your LabFlow AI project):</strong> this section states ONLY requirements, architectural boundaries, and done criteria — NO pre-written solution. For your LabFlow Gateway (sitting in front of your Node.js lab-room service, Spring Boot booking service, IoT ingestion, and AI assistant), write <code>docs/adr-07-gateway-choice.md</code> (max 1 page) evaluating at least <strong>three</strong> concrete candidates (e.g., plain Nginx on 1 VPS, Kong 3.9 OSS DB-less, AWS API Gateway, or Spring Cloud Gateway) across all 4 axes: Scale, Team (solo/student team working with Node.js + Spring Boot), 3-bucket TCO (clearly stating your assumed VPS/cloud/ops numbers and checking the Kong OSS vs. paid plugin boundary), and Vendor Lock-in. Explicitly state why LabFlow&#39;s AI multi-model routing and <code>401/403</code> circuit breaker stay in a <strong>Tier-2 business service/BFF</strong> rather than custom Lua or VTL (Velocity Template Language — AWS REST API&#39;s request/response mapping template language) inside the edge gateway (mirroring the <code>cuongthai.com</code> pattern). Add an automated contract test script <code>scripts/portable-contract-test.mjs</code> asserting your exact HTTP edge contract (<code>401</code>, CORS on errors, forged role stripping, <code>429</code> + <code>Retry-After</code>, <code>X-Correlation-ID</code>), upgrade <code>scripts/policy-check.mjs</code> to reject <code>express-gateway</code> and exposed <code>/actuator/gateway</code> routes, and document a 3-stage Strangler Fig exit plan in <code>docs/runbook-ch7-migration.md</code>.</p>

<table>
  <thead>
    <tr><th>Project topic (chosen in Lesson 0.8)</th><th>What you build for Milestone 7</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Default — LabFlow Gateway</strong></td><td>1-page 4-axis ADR comparing Nginx, Kong 3.9 OSS DB-less, AWS API Gateway &amp; Spring Cloud Gateway with 3-bucket TCO and explicit flip trigger; keep AI routing/circuit breaker in Tier-2 BFF; runnable Portable Edge Contract test suite + CI check + Strangler Fig exit runbook.</td></tr>
    <tr><td><strong>Variant 1 — Tiered Weather / FX API</strong></td><td>ADR defending Kong 3.9 OSS vs. AWS REST API Usage Plans vs. Google Apigee for Free/Pro monetization; TCO break-even spreadsheet across <code>1M–200M</code> calls/month including Denial of Wallet SpikeArrest guardrails; portable contract test for <code>429</code> + <code>Retry-After</code>.</td></tr>
    <tr><td><strong>Variant 2 — Event Ticketing / Homestay Booking</strong></td><td>ADR comparing spiky flash-sale traffic on AWS API Gateway vs. fixed-capacity Kong OSS; document sync timeout cap (<code>504</code>) and async queue boundary for checkout/PDF tickets; Strangler Fig cutover plan with zero-downtime rollback on <code>502</code>.</td></tr>
    <tr><td><strong>Variant 3 — Learning Platform BFF (Web + Mobile)</strong></td><td>ADR proving the Two-Tier model: Kong/Nginx at Tier-1 for auth/CORS/rate limits and Node.js at Tier-2 for Web/Mobile BFF aggregation (banning <code>express-gateway</code> in CI); contract tests ensuring client apps never depend on gateway-specific headers.</td></tr>
    <tr><td><strong>Variant 4 — Mini E-Commerce Gateway</strong></td><td>ADR comparing Spring Cloud Gateway (if Java-heavy) vs. Kong 3.9 OSS DB-less (if polyglot Node + Java); verify <code>/actuator/*</code> lockdown and non-blocking filters; portable contract test across catalog, orders, and inventory routes.</td></tr>
    <tr><td><strong>Variant 5 — Self-chosen (team / personal project)</strong></td><td>Complete all four Milestone 7 deliverables (1-page 4-axis ADR with 3-bucket TCO + flip trigger, runnable Portable Edge Contract test, CI dependency/lockdown policy check, and Strangler Fig rollback runbook) and document adaptations in <code>README.md</code>.</td></tr>
  </tbody>
</table>

<p><strong>Suggested directory layout for Milestone 7 (continuing from Milestone 6):</strong></p>
<pre><code class="language-text">my-api-gateway-project/
├── docker-compose.yml                  # Existing Kong 3.9 OSS DB-less + Redis + services (from Milestones 1–6)
├── gateway/
│   ├── kong.yml                        # Portable Edge Contract implemented with OSS plugins only (no custom Lua logic)
│   └── nginx-fallback.conf             # Optional minimal reference config showing how the same routes map if switching
├── docs/
│   ├── adr-07-gateway-choice.md        # 1-page ADR: 4 axes, 3+ candidates, 3-bucket TCO math, explicit flip trigger
│   └── runbook-ch7-migration.md        # 3-stage Strangler Fig plan (0% canary -&gt; 20% -&gt; 100%) + instant 502 rollback
├── scripts/
│   ├── policy-check.mjs                # Upgraded: rejects express-gateway, custom Lua business hooks, exposed /actuator
│   ├── tco-sensitivity.mjs             # Reproducible 3-bucket TCO script testing 10x and 100x traffic growth
│   └── portable-contract-test.mjs      # Automated HTTP contract suite (401, CORS on errors, role strip, 429, CID)
└── NOTES.md                            # Add your 2 Chapter 7 summary sentences</code></pre>

<div class="callout ok">
  <p><strong>🎯 Milestone 7 — Done when:</strong></p>
  <ul>
    <li>Git contains commit/tag <code>milestone-7</code> with <code>docs/adr-07-gateway-choice.md</code> (max 1 page, covering Scale, Team, 3-bucket TCO, Vendor Lock-in, 2+ rejected options, and 1 measurable flip trigger), <code>docs/runbook-ch7-migration.md</code>, <code>scripts/tco-sensitivity.mjs</code>, <code>scripts/portable-contract-test.mjs</code>, and upgraded <code>scripts/policy-check.mjs</code>.</li>
    <li>Running <code>node scripts/portable-contract-test.mjs</code> passes <code>100%</code> against your gateway (verifying <code>401</code> + CORS on errors, forged role stripping, <code>429</code> + <code>Retry-After</code>, and <code>X-Correlation-ID</code>), and <code>scripts/policy-check.mjs</code> catches <code>express-gateway</code> and public <code>/actuator</code> routes.</li>
    <li>Running <code>node scripts/tco-sensitivity.mjs</code> prints your assumptions clearly and demonstrates the exact traffic or feature threshold where your gateway choice would change.</li>
    <li><code>NOTES.md</code> includes your two Chapter 7 sentences: <em>what problem a structured 4-axis decision table + Portable Edge Contract solves</em>, and <em>what breaks when a team picks a gateway by hype (or migrates via Big Bang) without checking TCO, OSS plugin boundaries, and rollback paths</em>.</li>
  </ul>
</div>

<h3>How companies do this in practice</h3>
<ul>
  <li><strong>Every gateway choice lives as a reviewed ADR in Git alongside <code>kong.yml</code>:</strong> teams never pick a gateway in Slack messages — an ADR records the 4-axis constraints, rejected options, TCO assumptions, and exact re-evaluation trigger so a new engineer joining a year later knows <em>why</em> the team chose Nginx, Kong OSS, AWS, or Spring Cloud Gateway.</li>
  <li><strong>Strict separation between Tier-1 edge and Tier-2 business logic:</strong> production teams forbid putting billing math, DB calls, or LLM failover loops into gateway Lua scripts, AWS VTL (Velocity Template Language mapping templates), or Apigee XML — keeping Tier-1 thin preserves both performance and the ability to swap gateways later.</li>
  <li><strong>CI policy gates &amp; contract tests run before every staging deploy:</strong> automated pipelines verify <code>deck file validate</code>, block deprecated packages (like <code>express-gateway</code>) or exposed management routes (<code>/actuator/*</code>, Admin API <code>:8001</code>), and run the Portable Edge Contract test suite on staging before any production traffic shifts.</li>
  <li><strong>Zero Big-Bang gateway migrations:</strong> real migrations always run old and new gateways side by side with canary-header verification at <code>0%</code>, gradual percentage ramps (<code>5% &rarr; 20% &rarr; 50% &rarr; 100%</code>), and pre-written rollback thresholds tied to route <code>p95</code> latency and <code>5xx</code> rate.</li>
</ul>

<h3>What interviewers will ask</h3>
<ol>
  <li><strong>[Intern / Fresher] &quot;You already have Nginx on your 6 GB VPS running Next.js and Express. Should you replace Nginx with Kong OSS right now to make the architecture more &#39;enterprise&#39;?&quot;</strong>
    <br /><em>Sample answer:</em> No. On a single 6 GB VPS with one developer and 1–2 apps (just like <code>cuongthai.com</code>), plain Nginx already satisfies all four axes: low RAM overhead, zero extra moving parts, and minimal ops burden. Adding Kong adds memory overhead, another container to patch, and another failure point without solving a real problem today. The trigger to switch would be growing to 3+ independent services, needing multi-node Redis rate limiting with RFC 6585 headers, or selling tiered API keys to external consumers.
    <br /><em>Follow-up &quot;why&quot;:</em> &quot;What specific bug tends to appear first when a team keeps stretching handcrafted <code>nginx.conf</code> to act like a full API Gateway?&quot;
    <br /><em>Common mistake:</em> Saying &quot;yes, Kong is always better than Nginx&quot; (Resume-Driven Development) without checking RAM limits, team size, or actual requirements.</li>
  <li><strong>[Fresher &rarr; 1–2 years] &quot;A 3-person serverless startup on AWS is launching a new API expecting 2 million requests/month with spiky traffic. Would you recommend AWS HTTP API or self-hosted Kong OSS on EC2?&quot;</strong>
    <br /><em>Sample answer:</em> AWS HTTP API wins clearly here. With no dedicated DevOps engineer, self-hosting a highly available 2-node Kong + Redis cluster costs far more in monthly engineer maintenance hours (patching, TLS renewal, failover drills) than a few dollars of pay-per-request AWS billing at 2M requests/month. To guard against Denial of Wallet, enable stage throttling, Authorizer caching, payload caps, and billing alarms. State the flip trigger upfront: revisit self-hosted Kong OSS if steady traffic crosses tens/hundreds of millions of requests per month where pay-per-request overtakes fixed infra + ops TCO, or if workloads move off AWS.
    <br /><em>Follow-up &quot;why&quot;:</em> &quot;What if two months later a customer asks for Usage Plans, Response Caching, and direct AWS WAF attachment — does HTTP API still cover it?&quot;
    <br /><em>Common mistake:</em> Comparing Kong&#39;s <code>$0</code> OSS license against AWS&#39;s monthly invoice while ignoring engineer operations hours and the AWS HTTP vs. REST API feature gap.</li>
  <li><strong>[1–2 years] &quot;Our team only writes Node.js. A teammate suggests using <code>express-gateway</code> or writing a 50-line Express proxy to act as our company&#39;s main API Gateway. How do you respond?&quot;</strong>
    <br /><em>Sample answer:</em> First, reject <code>express-gateway</code> immediately — its official repository explicitly states it is no longer maintained, creating an unpatched CVE risk (OWASP API8:2023). Second, explain why a 50-line DIY Node proxy looks easy on day one but hides an iceberg: a single blocking call stalls the event loop for unrelated routes like <code>/health</code>, missing stream caps/timeouts cause OOM or hung sockets, hop-by-hop headers leak downstream, and multi-node rate limiting needs atomic Redis logic. Recommend the Two-Tier model instead: use Kong 3.9 OSS or Nginx at Tier-1 for battle-tested edge concerns, and use Node.js where it shines — a thin Tier-2 BFF or domain-specific aggregator (like an AI/OCR router with failover and circuit breakers).
    <br /><em>Follow-up &quot;why&quot;:</em> &quot;How would your answer change if the entire company had 20 Java engineers running Spring Boot microservices and zero platform engineers?&quot;
    <br /><em>Common mistake:</em> Either saying &quot;never write any proxy code in Node.js&quot; (missing valid BFF use cases) or claiming &quot;Express middleware can easily replace Kong in production.&quot;</li>
  <li><strong>[3+ years] &quot;We currently run on AWS REST API with heavy usage and want to migrate to Kong 3.9 OSS DB-less to cut monthly spend without breaking mobile clients. Design the migration strategy.&quot;</strong>
    <br /><em>Sample answer:</em> Follow four steps: (1) freeze and codify a neutral Portable Edge Contract (status codes, path stripping, CORS on errors, auth headers, <code>429</code> + <code>Retry-After</code>, <code>X-Correlation-ID</code>) and refactor any AWS-specific VTL (Velocity Template Language) request/response mapping templates out into backend services or a thin BFF first; (2) build an automated contract test suite and verify <code>driftCount=0</code> against Kong 3.9 OSS DB-less (checking upfront that no required feature falls into Kong&#39;s paid-only plugins like <code>openid-connect</code> or <code>mtls-auth</code>); (3) run Kong in parallel behind a Strangler Fig edge router/DNS/LB layer — verify at <code>0%</code> using internal canary headers and shadow read traffic, then ramp <code>5% &rarr; 20% &rarr; 50% &rarr; 100%</code> while comparing route <code>p95</code> latency and <code>5xx</code> rates; (4) wire an automatic rollback to <code>0%</code> on elevated <code>502</code>/<code>5xx</code> and keep the old gateway warm until a full business cycle passes cleanly.
    <br /><em>Follow-up &quot;why&quot;:</em> &quot;Why must VTL transformations be moved out BEFORE shifting traffic rather than rewritten in Kong Lua?&quot;
    <br /><em>Common mistake:</em> Translating AWS VTL directly into custom Kong Lua (trading cloud lock-in for self-inflicted OSS lock-in) or proposing a weekend maintenance window Big-Bang DNS flip.</li>
</ol>

<p><strong>Next steps:</strong> lock in Chapter 7 with the 8 scenario questions in <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-7-6-quiz">Chapter 7 Quiz (7.6)</a>, then move into real production outages and security hardening in <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-8-1-diem-chet">Chapter 8 (Lesson 8.1 — The gateway as a single point of failure)</a> and <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-8-2-tan-cong">Lesson 8.2 — Attacks on and through the gateway</a> (for deeper Kubernetes Ingress/Gateway API and distributed-systems patterns, you will study those in <a href="/courses/kubernetes">Kubernetes</a> and <a href="/courses/distributed-systems">Distributed Systems</a>).</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Run the unpatched starter script: <code>node chay/api-gateway-7-5-lab/01-starter-ch7-choose-gateway.mjs</code>. Confirm exit code <code>1</code>, <code>LAB 7 STARTER SCORE: 1/10</code>, and inspect all 9 failures across <code>C2</code>–<code>C10</code> (<code>forgedRoleSeen=superadmin</code>, <code>200,200,200,200</code> rate-limit bypass, <code>authorizerCalls=10</code>, <code>actuatorStatus=200 concurrentHealthMs=36ms</code>, <code>depBlocked=none</code>, <code>driftCount=4</code>, and <code>afterStatus=502</code>).</li>
<li>Copy <code>01-starter-ch7-choose-gateway.mjs</code> to your own file and patch the four stages in order: (a) shared edge policy + multi-node rate counter (<code>C2–C3</code>), (b) cloud payload <code>413</code>, sync timeout <code>504</code>, SpikeArrest + Authorizer cache (<code>C4–C5</code>), (c) <code>/actuator</code> lockdown, non-blocking async I/O, hop-by-hop stripping, banning <code>express-gateway</code>, and <code>401/403</code> circuit breaker in <code>ocrBff</code> (<code>C6–C7</code>), and (d) 4-axis <code>chooseGateway</code>, 3-bucket <code>calculateTcoMonthly</code>, shared <code>PORTABLE_CONTRACT</code>, and Strangler Fig auto-rollback (<code>C8–C10</code>).</li>
<li>Run <code>node chay/api-gateway-7-5-lab/02-reference-ch7-choose-gateway.mjs</code> to verify <code>10/10</code> (exit code <code>0</code>), then run <code>node chay/api-gateway-7-5-lab/03-live-curl-audit.mjs</code> to inspect live <code>curl</code> outputs across all four Chapter 7 pillars.</li>
<li>Complete Milestone 7 in your ongoing course project repo (<code>docs/adr-07-gateway-choice.md</code>, <code>docs/runbook-ch7-migration.md</code>, <code>scripts/tco-sensitivity.mjs</code>, <code>scripts/portable-contract-test.mjs</code>, upgraded <code>scripts/policy-check.mjs</code>, updated <code>NOTES.md</code>) and tag <code>milestone-7</code>.</li>
</ol>
<p><strong>Done when:</strong> your patched starter prints <code>LAB 7 ... SCORE: 10/10</code> with zero <code>[FAIL]</code> lines and exit code <code>0</code>; <code>03-live-curl-audit.mjs</code> confirms <code>forgedRoleSeen:null</code>, multi-node <code>429</code> with <code>retry-after=60</code>, <code>504</code> with async hint, <code>authorizerCalls=1</code> with <code>spike-arrest</code>, <code>404</code> on <code>/actuator/gateway/routes</code>, OCR circuit-breaker skip, identical contract bodies across <code>edgeA</code> and <code>awsGw</code>, and <code>rolledBack=true</code> after <code>502</code>; and your project repo has tag <code>milestone-7</code>.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">4-axis decision table</span><span class="v">Structured gateway evaluation across Scale, Team, 3-bucket TCO, and Vendor Lock-in with explicit thresholds that flip the choice.</span></div>
  <div class="kv"><span class="k">3-bucket TCO (Total Cost of Ownership)</span><span class="v">True monthly cost combining direct infrastructure/request fees, hidden license cliffs (paid plugins/tiers), and engineer operations hours.</span></div>
  <div class="kv"><span class="k">Denial of Wallet (DoW)</span><span class="v">Resource-consumption attack (OWASP API4:2023) that exploits pay-per-request cloud APIs and uncached Authorizers to inflate billing.</span></div>
  <div class="kv"><span class="k">SpikeArrest vs. Quota</span><span class="v">Apigee distinction between smoothing short-term traffic bursts (SpikeArrest) and enforcing contractual plan limits over hours/months (Quota).</span></div>
  <div class="kv"><span class="k">Two-Tier Gateway pattern</span><span class="v">Placing a battle-tested edge proxy (Kong/Nginx) at Tier-1 for auth/rate limits and a thin stack-native BFF/router (Node.js/Spring) at Tier-2 for domain logic.</span></div>
  <div class="kv"><span class="k">Hop-by-hop header</span><span class="v">An HTTP header (e.g., <code>connection</code>, <code>proxy-authorization</code>, <code>keep-alive</code>, <code>transfer-encoding</code>) meaningful only for a single connection hop (client &harr; gateway) that a proxy must strip before forwarding to upstream services.</span></div>
  <div class="kv"><span class="k">Portable Edge Contract</span><span class="v">A vendor-neutral HTTP specification (status codes, path stripping, CORS on errors, sanitized role headers, correlation ID) verified across gateways.</span></div>
  <div class="kv"><span class="k">Strangler Fig migration</span><span class="v">Incremental gateway cutover running old and new edges in parallel (0% canary header &rarr; 20% &rarr; 100%) with automatic rollback on 5xx spikes.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>Handcrafted reverse-proxy configs accumulate silent security and consistency bugs (missing CORS on <code>401</code>/<code>429</code>, dropped header sanitization, unprotected sibling routes, and local-RAM multi-node rate-limit bypasses) that declarative plugin gateways like Kong 3.9 OSS solve systematically.</li>
  <li>Managed cloud gateways eliminate server ops but demand explicit edge guardrails: enforce payload caps (<code>413</code>), synchronous timeout boundaries (<code>504</code> + async pattern), Authorizer caching, and SpikeArrest so traffic bursts never turn into Denial of Wallet bills.</li>
  <li>In-stack gateways (Spring Cloud Gateway) fit single-stack Java teams only when management endpoints like <code>/actuator/*</code> stay internal and filter chains remain non-blocking; in Node.js, never pick unmaintained <code>express-gateway</code> — keep Node.js in Tier-2 BFFs and domain routers with circuit breakers.</li>
  <li>Defend every gateway choice with a 1-page 4-axis ADR and 3-bucket TCO math (including engineer ops hours and paid-plugin cliffs), plus one measurable trigger that would flip your decision.</li>
  <li>Prevent lock-in by keeping business logic outside the gateway, proving <code>driftCount=0</code> with an automated Portable Edge Contract test suite, and executing cutovers via a Strangler Fig router with instant <code>502</code> rollback instead of Big Bang.</li>
</ul>

<a class="link-card" href="https://developer.konghq.com/gateway/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Kong Gateway Official Documentation</span><span class="lc-sub">Reference for Kong Gateway architecture, DB-less declarative configuration, and checking OSS vs. paid plugin availability.</span></span>
</a>
<a class="link-card" href="https://docs.aws.amazon.com/apigateway/latest/developerguide/welcome.html" target="_blank" rel="noopener">
  <span class="lc-ico">☁️</span>
  <span class="lc-body"><span class="lc-title">AWS API Gateway Developer Guide</span><span class="lc-sub">Official comparison of HTTP APIs vs. REST APIs, Lambda Proxy integration limits, Usage Plans, and throttling controls.</span></span>
</a>
<a class="link-card" href="https://docs.cloud.google.com/apigee/docs" target="_blank" rel="noopener">
  <span class="lc-ico">🏢</span>
  <span class="lc-body"><span class="lc-title">Google Cloud Apigee Documentation</span><span class="lc-sub">Reference for API Products, Developer Portals, SpikeArrest vs. Quota policies, and enterprise API lifecycle management.</span></span>
</a>
<a class="link-card" href="https://docs.spring.io/spring-cloud-gateway/reference/" target="_blank" rel="noopener">
  <span class="lc-ico">🍃</span>
  <span class="lc-body"><span class="lc-title">Spring Cloud Gateway Reference Documentation</span><span class="lc-sub">Official guide to WebFlux vs. WebMVC starters, route predicates, GlobalFilters, and securing gateway actuator endpoints.</span></span>
</a>
<a class="link-card" href="https://api-security.owasp.org/editions/2023/en/0x11-t10" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">OWASP API Security Top 10 (2023)</span><span class="lc-sub">Read API2:2023 (Broken Authentication), API4:2023 (Unrestricted Resource Consumption / Denial of Wallet), and API8:2023 (Security Misconfiguration).</span></span>
</a>
<a class="link-card" href="https://engineering.fb.com/2021/10/05/networking-traffic/outage-details/" target="_blank" rel="noopener">
  <span class="lc-ico">🔥</span>
  <span class="lc-body"><span class="lc-title">Meta Engineering — Details of the October 4, 2021 Outage</span><span class="lc-sub">Official postmortem demonstrating why edge configuration changes need automated safety checks and safe rollback paths.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 7 · Bài 7.5 · Lab 7 &amp; Mốc dự án 7</span>
<h2>Chọn, chứng minh và di cư API Gateway an toàn — tự tay vá 9 lỗi thật của Chương 7</h2>
<p class="lead">Thuộc lòng Kong, Nginx thuần, AWS API Gateway, Google Apigee và Spring Cloud Gateway làm được gì trên giấy mới chỉ là một nửa công việc. Trong buổi duyệt kiến trúc thật ở công ty hay buổi phỏng vấn backend, bạn phải <strong>chứng minh</strong> lựa chọn của mình bằng số liệu và mã chạy được: bắt trúng bẫy kế thừa header và đếm RAM cục bộ của <code>nginx.conf</code> viết tay, chốt trần kích thước/timeout và chính sách SpikeArrest chống tấn công đốt ví (Denial of Wallet) trên cloud, gia cố cổng trong stack mà không làm đóng băng vòng lặp sự kiện (event loop) hay chọn nhầm gói đã ngừng bảo trì, tính tổng chi phí sở hữu TCO (Total Cost of Ownership) đủ 3 rổ, chứng minh Hợp đồng biên di động (Portable Edge Contract) khớp giữa hai gateway độc lập, và di cư lưu lượng theo kiểu Cây Đa (Strangler Fig) tự quay lui khi gặp <code>502</code>. Trong bài lab tổng hợp Chương 7 này, bạn sẽ tự vá sạch cả 9 lỗi thật trên cụm Node.js chạy thật <strong>CampusPrint</strong> (<code>1/10 &rarr; 10/10</code>), kiểm định từng trụ cột bằng lệnh <code>curl</code> thật, ánh xạ hợp đồng sang Kong OSS <code>kong:3.9</code> DB-less và hoàn thành <strong>Mốc dự án 7</strong>.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/nginx/learn?lessonSlug=nginx-3-1-proxy-pass">Nginx 3.1 (proxy_pass)</a>, <a href="/courses/nginx/learn?lessonSlug=nginx-7-1-limit-req">Nginx 7.1 (limit_req)</a>, <a href="/courses/nginx/learn?lessonSlug=nginx-8-2-if-la-quy-du">Nginx 8.2 (vì sao if nguy hiểm)</a>, <a href="/courses/cloud-aws/learn?lessonSlug=aws-0-2-cloud-vs-vps">AWS 0.2 (Cloud so với VPS)</a>, <a href="/courses/cloud-aws/learn?lessonSlug=aws-8-2-api-gateway">AWS 8.2 (HTTP API)</a>, <a href="/courses/cloud-aws/learn?lessonSlug=aws-8-4-khi-nao">AWS 8.4 (Khi nào serverless hợp)</a>, <a href="/courses/spring-boot/learn?lessonSlug=sb-9-1-security-filter-chain">Spring Boot 9.1 (SecurityFilterChain)</a>, <a href="/courses/nodejs/learn?lessonSlug=nodejs-2-4-chan-event-loop">Node.js 2.4 (Chặn Event Loop)</a>, <a href="/courses/system-design/learn?lessonSlug=sysd-1-3-chi-phi">System Design 1.3 (Mô hình chi phí)</a>, <a href="/courses/system-design/learn?lessonSlug=sysd-2-1-mot-may">System Design 2.1 (Giai đoạn 1 VPS)</a>, <a href="/courses/interview-prep/learn?lessonSlug=pv-7-3-system-design">Phỏng vấn IT 7.3 (Khung System Design 4 bước)</a> và <a href="/courses/software-architecture/learn?lessonSlug=swarch-2-3-adr">Software Architecture 2.3 (ADR)</a>: bạn đã có nền tảng về reverse proxy, mô hình giá cloud, chuỗi filter Spring, vòng lặp sự kiện Node.js và hồ sơ quyết định kiến trúc ADR. Bài lab này KHÔNG giảng lại phần nền đó — mà tập trung hoàn toàn vào kiểm chứng, chọn lựa và di cư API Gateway thực chiến.</p></div>

<p>Bài lab này ghép trọn cả bốn bài Chương 7 — <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-7-1-kong-vs-nginx">7.1 (Kong so với Nginx thuần)</a>, <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-7-2-cloud">7.2 (AWS API Gateway và Google Apigee)</a>, <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-7-3-spring-node">7.3 (Spring Cloud Gateway và Node.js)</a> và <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-7-4-bang-chon">7.4 (Bảng chọn bảo vệ được khi phỏng vấn)</a> — vào cùng một bàn kiểm chứng và di cư chạy thật.</p>

<h3>Bối cảnh &amp; nhiệm vụ thực tế (ticket thực tập GW-705)</h3>
<p>Hãy tưởng tượng một toà nhà văn phòng nhiều công ty đang đổi quầy lễ tân ở sảnh trong khi hàng trăm khách vẫn ra vào mỗi giờ. Bạn không thể đập quầy cũ trong một đêm (kiểu Big Bang — đổi một phát ăn ngay) rồi cầu mong quầy mới nhớ đủ mọi loại thẻ từ, cửa xoay đếm lượt và sơ đồ tầng. Một người quản lý toà nhà cẩn trọng sẽ kiểm đủ bốn việc trước khi ký hợp đồng: (1) quầy mới có vá hết các lỗ hổng sổ sách của quầy thủ công cũ không, (2) nếu chọn thuê dịch vụ tính tiền theo từng lượt khách đi qua cửa thì lúc khách đổ xô vào cùng lúc có bị đốt sạch ngân sách không, (3) nếu cử kỹ sư nội bộ ra trực quầy thì họ có vô tình làm tắc cả sảnh hay để lộ sơ đồ phòng ban ra ngoài không, và (4) ta có thể chuyển dần 0% &rarr; 20% &rarr; 100% khách sang quầy mới rồi rút về quầy cũ trong vài giây nếu quầy mới gặp sự cố không?</p>

<p>Bạn là thực tập sinh backend thực tập trong đội <strong>CampusPrint</strong> (hệ thống in ấn, xuất PDF và giao tài liệu khuôn viên trường với service danh mục máy in Node.js, service lệnh in Spring Boot và service tóm tắt tài liệu OCR). Trước buổi duyệt kiến trúc (Architecture Review) thứ Sáu, Tech Lead giao bạn <strong>ticket GW-705</strong>: mở bộ mã khởi đầu bị lỗi trong <code>chay/api-gateway-7-5-lab/01-starter-ch7-choose-gateway.mjs</code> — hiện chỉ đạt <code>1/10</code> vì mang 9 lỗi kiến trúc và di cư thật của Chương 7 — và tự tay vá sạch lên <code>10/10</code> trước khi đội duyệt PR triển khai production.</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Tầng 1 · Bộ điều phối di cư (:21410)</span><span class="lz-v">Bộ định tuyến Cây Đa (Strangler Fig router) đứng trước cổng cũ (<code>:21411</code>) và cổng mới (<code>:21412</code>): cho header canary đi qua ở mức 0%, chia 20% lưu lượng và tự quay lui về 0% khi cổng mới trả <code>502</code> liên tiếp (7.4).</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 2 · Các ứng viên Gateway (:21411–:21414)</span><span class="lz-v">Hai node cổng kiểu Kong/Nginx (<code>:21411</code>, <code>:21412</code> — 7.1), một cổng Cloud quản lý sẵn mô phỏng AWS API Gateway + chính sách Apigee (<code>:21413</code> — 7.2), và một cổng trong stack mô phỏng Spring Cloud Gateway / Node DIY (<code>:21414</code> — 7.3).</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 3 · BFF nghiệp vụ mỏng (:21415)</span><span class="lz-v">BFF tóm tắt OCR bằng Node.js nằm ở Tầng 2 sau cổng biên: xử lý chuyển dự phòng tức thì và cầu dao (circuit breaker) 10 phút khi nhà cung cấp trả lỗi xác thực <code>401/403</code> (Mô hình Hai Tầng — 7.3).</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 4 · Các service hạ nguồn (:21416–:21418)</span><span class="lz-v"><code>catalog-node</code> (<code>:21416</code>), <code>jobs-spring</code> (<code>:21417</code>) và hai nhà cung cấp OCR chính/phụ (<code>:21418</code>) — giữ nguyên không phải sửa một dòng mã nào dù tầng gateway phía trên thay đổi.</span></div>
</div>

<h3>📋 Yêu cầu bài lab (10 tiêu chí phủ trọn 4 bài Chương 7)</h3>
<ol>
  <li><strong><code>C1</code> — Mốc nền kiểm sống (đạt sẵn):</strong> <code>GET /api/v1/health</code> trên <code>edgeA</code> trả <code>200</code>.</li>
  <li><strong><code>C2</code> (Bài 7.1 — Chính sách chung kiểu Kong so với bẫy kế thừa header &amp; route của Nginx viết tay):</strong> trả kèm header CORS <code>access-control-allow-origin</code> trên cả phản hồi lỗi (<code>401</code>/<code>429</code>, sửa lỗi quên cờ <code>always</code> của Nginx); xoá toàn cục header giả <code>x-user-role</code> từ client trên <code>POST /api/v1/jobs</code> và gắn vai trò đã xác minh <code>x-verified-role</code>; đồng thời khoá xác thực cả tuyến anh em <code>GET /api/v1/jobs/export</code> (thiếu khoá phải trả <code>401</code>).</li>
  <li><strong><code>C3</code> (Bài 7.1 — Đếm hạn mức đa node dùng chung + chuẩn RFC 6585):</strong> thay bộ đếm <code>Map</code> RAM riêng lẻ trên <code>edgeA</code> và <code>edgeB</code> bằng một kho đếm dùng chung (tương đương plugin <code>rate-limiting</code> với <code>policy: redis</code> của Kong) khoá cứng trần <code>2</code> lượt cho <code>key-print-free-01</code> khi gọi xen kẽ hai node (<code>A &rarr; B &rarr; A &rarr; B</code> &rarr; <code>200, 200, 429, 429</code>) kèm đủ header chuẩn <code>Retry-After</code> và <code>RateLimit-Limit</code>.</li>
  <li><strong><code>C4</code> (Bài 7.2 — Hai bức tường cứng của AWS API Gateway / Lambda Proxy):</strong> trên <code>awsGateway</code>, chặn sớm tệp PDF quá khổ (<code>&gt; 64 KB</code> là trần mô phỏng trong lab đại diện trần <code>10 MB</code>/<code>6 MB</code> thật) ngay tại cổng bằng <code>413 Payload Too Large</code> để backend nhận đúng <code>0</code> lượt; cắt tác vụ xuất PDF đồng bộ chạy lâu bằng <code>504 Gateway Timeout</code> ở ngưỡng <code>120 ms</code> (đại diện trần đồng bộ ~29–30 giây của AWS) và trả kèm gợi ý <code>x-async-hint: use-presigned-url-or-queue</code>.</li>
  <li><strong><code>C5</code> (Bài 7.2 — Chính sách Apigee SpikeArrest + Authorizer Cache chống tấn công đốt ví):</strong> bảo vệ <code>awsGateway</code> trước đòn đốt tiền theo lượt gọi (OWASP API4:2023 Denial of Wallet) bằng cách lưu đệm kết quả xác thực trong Authorizer Cache (10 lượt gọi dồn dùng cùng khoá hợp lệ chỉ tốn đúng <code>1</code> lần gọi Authorizer thay vì <code>10</code>) và đặt <code>SpikeArrest</code> ngay cửa trước trả <code>429</code> kèm <code>x-policy-rejected: spike-arrest</code> sau 3 lượt dồn.</li>
  <li><strong><code>C6</code> (Bài 7.3 — Gia cố cổng trong stack: Spring Cloud Gateway / Node.js):</strong> khoá hoàn toàn <code>GET /actuator/gateway/routes</code> trên cổng công khai (trả <code>404</code> thay vì phơi danh sách URI backend nội bộ — trong Spring Boot / Spring Cloud Gateway thật, không khoá bằng lệnh <code>if</code> viết tay trong filter mà phải bỏ <code>gateway</code> khỏi <code>management.endpoints.web.exposure.include</code>, tách Actuator sang cổng nội bộ riêng qua <code>management.server.port</code>, hoặc chặn <code>/actuator/**</code> trong <code>SecurityFilterChain</code>); gỡ vòng lặp chặn đồng bộ trên <code>/api/v1/heavy-auth</code> để lượt <code>GET /api/v1/health</code> gọi song song vẫn nhanh (<code>&lt; 20 ms</code> thay vì bị kéo chậm lên <code>36 ms</code>); lọc sạch header hop-by-hop <code>proxy-authorization</code> ở Pre-Filter (<em>hop-by-hop header</em> — như <code>connection</code>, <code>proxy-authorization</code>, <code>keep-alive</code>, <code>transfer-encoding</code> — chỉ có hiệu lực cho một chặng kết nối đơn lẻ giữa client &harr; gateway, nên cổng bắt buộc phải bóc bỏ thay vì chuyển tiếp thông tin xác thực proxy hay khung truyền tải xuống upstream) và gắn <code>x-gateway-elapsed-ms</code> ở Post-Filter.</li>
  <li><strong><code>C7</code> (Bài 7.3 — Cấm gói <code>express-gateway</code> đã ngừng + Cầu dao Tầng 2 BFF):</strong> làm hàm <code>auditStackDependencies()</code> đánh rớt CI bất cứ khi nào thấy <code>express-gateway</code> trong danh sách phụ thuộc; nâng cấp <code>ocrBff</code> để khi nhà cung cấp OCR chính trả <code>401</code> thì lập tức chuyển dự phòng sang nhà cung cấp phụ (<code>200</code>) và mở cầu dao khiến lượt gọi thứ hai bỏ qua hoàn toàn nhà cung cấp chính (<code>primaryAfterCircuitOpen === 0</code>).</li>
  <li><strong><code>C8</code> (Bài 7.4 — Bảng chọn 4 trục &amp; Tính TCO 3 rổ có phép thử độ nhạy):</strong> sửa <code>chooseGateway(profile)</code> để phân loại đúng cả 5 hồ sơ thật (1 VPS tự vận hành &rarr; <code>nginx-plain</code>, hệ đa ngôn ngữ 5+ service &rarr; <code>kong-oss-dbless</code>, startup serverless không có Ops trên AWS &rarr; <code>aws-http-api</code>, doanh nghiệp 100% Java &rarr; <code>spring-cloud-gateway</code>, nền tảng B2B 300 đối tác cần cổng đối tác &rarr; <code>google-apigee</code>); sửa <code>calculateTcoMonthly()</code> cộng đủ 3 rổ (hạ tầng/request + bậc thang bản quyền plugin + giờ công vận hành) sao cho ở mức thấp (<code>2M</code> lượt/tháng) AWS thắng nhưng khi tăng 100&times; lên <code>200M</code> lượt/tháng thì quyết định lật sang Kong OSS.</li>
  <li><strong><code>C9</code> (Bài 7.4 — Kiểm chứng Hợp đồng biên di động / Portable Edge Contract):</strong> đưa <code>edgeA</code> và <code>awsGateway</code> về cùng một <code>PORTABLE_CONTRACT</code> trung lập (<code>401</code> khi thiếu khoá, cắt tiền tố <code>/api</code> còn <code>/v1/catalog/printers</code>, xoá <code>x-user-role</code> giả, gắn <code>x-verified-role</code> và <code>x-correlation-id</code>) để bộ kiểm tự động báo <code>driftCount=0</code>.</li>
  <li><strong><code>C10</code> (Bài 7.4 — Di cư Cây Đa Strangler Fig &amp; tự quay lui tức thì khi gặp <code>502</code>):</strong> nâng cấp <code>migrationRouter</code> khỏi kiểu chuyển cứng Big Bang sang 3 chặng an toàn: ở mức <code>0%</code> khách thường đi cổng cũ còn header <code>x-migration-canary: 1</code> đi cổng mới; ở mức <code>20%</code> chia tất định đúng <code>4/20</code> lượt sang cổng mới; và khi tiêm lỗi <code>502</code> liên tiếp 2 lần vào cổng mới thì tự động kéo trọng số về <code>0%</code> (<code>rolledBack=true</code>) giúp lượt gọi kế tiếp trả <code>200</code> sạch từ cổng cũ.</li>
</ol>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Chặng 1 · 7.1</span><span class="lz-t">Siết chính sách biên</span><span class="lz-d">Vá bẫy rớt CORS/header của Nginx viết tay, khoá route anh em và đồng bộ đếm hạn mức đa node (<code>C2</code>, <code>C3</code>).</span></div>
  <div class="lz-step"><span class="lz-k">Chặng 2 · 7.2</span><span class="lz-t">Giữ trần ngân sách cloud</span><span class="lz-d">Chốt tường <code>413</code>/<code>504</code> cùng Apigee SpikeArrest và Authorizer Cache chặn tấn công đốt ví (<code>C4</code>, <code>C5</code>).</span></div>
  <div class="lz-step"><span class="lz-k">Chặng 3 · 7.3</span><span class="lz-t">Gia cố In-Stack &amp; BFF</span><span class="lz-d">Khoá <code>/actuator</code>, giải phóng event loop, cấm <code>express-gateway</code> và gắn cầu dao <code>401/403</code> cho BFF (<code>C6</code>, <code>C7</code>).</span></div>
  <div class="lz-step"><span class="lz-k">Chặng 4 · 7.4</span><span class="lz-t">Chứng minh &amp; Di cư</span><span class="lz-d">Chấm 5 hồ sơ bằng TCO 3 rổ, chứng minh <code>driftCount=0</code> giữa 2 cổng và di cư Cây Đa tự quay lui (<code>C8</code>–<code>C10</code>).</span></div>
</div>

<h3>▶️ Mã khởi đầu chạy thật — đề tài mẫu “CampusPrint — Cổng In ấn &amp; Phân phối Tài liệu Khuôn viên”</h3>
<p class="note-ct"><strong>Lưu ý về đề tài mẫu, môi trường chạy và số đo:</strong> bài lab cố ý dùng đề tài <em>CampusPrint</em> — KHÔNG dùng Cổng vào LabFlow hay 4 biến thể dự án gợi ý — để bạn tự tay rèn trọn vẹn kỹ năng Chương 7 mà không sao chép lời giải cho đề tài riêng của mình. Không cần cài thêm gói npm nào: mọi thứ chạy thuần bằng mô-đun có sẵn của Node.js (<code>node:http</code>, <code>node:crypto</code>, <code>node:url</code>) trên Node 22+ (macOS, Linux hoặc Windows) trong dải cổng <code>21410–21418</code> và tự đóng sạch trong <code>finally</code>. Toàn bộ khối kết quả dưới đây đo thật trên máy soạn (macOS arm64, Node v26.8.1, một lần chạy) — độ trễ mili-giây trên máy bạn sẽ chênh nhẹ.</p>

<pre><code class="language-javascript">// chay/api-gateway-7-5-lab/01-starter-ch7-choose-gateway.mjs (trích phần lõi — bản đủ 678 dòng nằm trong chay/api-gateway-7-5-lab/)
// LAB 7 STARTER (mốc nền 1/10): cố ý giữ 9 lỗi Chương 7 (C2..C10)
function createStarterSuite(state) {
  function makeEdgeNode(nodeName) {
    const localCounts = new Map(); // LỖI C3: đếm RAM cục bộ mỗi node -&gt; vượt 2x trên 2 node!
    return http.createServer(async (req, res) =&gt; {
      // LỖI C2 (#3): route anh em /api/v1/jobs/export quên kiểm API key hoàn toàn!
      if (req.method === 'GET' &amp;&amp; u.pathname === '/api/v1/jobs/export') { /* chuyển thẳng không kiểm khoá */ }
      if (!consumer) {
        // LỖI C2 (#1): thiếu access-control-allow-origin trên 401 (giống Nginx add_header quên 'always')
        res.writeHead(401, { 'content-type': 'application/json' });
        return res.end(JSON.stringify({ error: 'UNAUTHORIZED' }));
      }
      // LỖI C3: trả 503 thiếu Retry-After và RateLimit-*
      if (count &gt; 2) { res.writeHead(503, ...); }
      // LỖI C2 (#2): route con giữ nguyên header giả x-user-role: superadmin!
    });
  }

  // LỖI C4, C5, C9: không chặn payload 64KB (413), không cắt timeout 120ms (504), thiếu Authorizer cache / SpikeArrest, trả 403 &amp; giữ tiền tố /api
  const awsGateway = http.createServer(async (req, res) =&gt; { /* ... */ });

  // LỖI C6: phơi công khai /actuator/gateway/routes, quay vòng 35ms chặn event loop làm chậm /health, chuyển tiếp proxy-authorization
  const stackGateway = http.createServer(async (req, res) =&gt; { /* ... */ });

  // LỖI C7: ocrBff trả thẳng 401; auditStackDependencies() không chặn gói express-gateway
  function auditStackDependencies(deps) { return { ok: true, blocked: [] }; }

  // LỖI C8: Resume-Driven Development — trả cứng kong-oss-dbless cho mọi hồ sơ &amp; bỏ quên giờ vận hành / bậc thang bản quyền
  function chooseGateway(_profile) { return 'kong-oss-dbless'; }

  // LỖI C10: bộ định tuyến Big Bang (weightNew=100, không có header canary, không tự quay lui khi 502)
  const migrationState = { mode: 'big-bang', weightNew: 100, rolledBack: false };
}</code></pre>

<p><strong>Output mốc nền chạy thật từ mã khởi đầu</strong> (<code>node chay/api-gateway-7-5-lab/01-starter-ch7-choose-gateway.mjs</code>, mã thoát <code>1</code>):</p>
<div class="out">[PASS] C1 — healthStatus=200
[FAIL] C2 — corsOn401=false forgedRoleSeen=superadmin siblingExportStatus=200
[FAIL] C3 — statuses=200,200,200,200 retryAfter=false rateLimitHdr=false
[FAIL] C4 — bigStatus=200 backendHitOnBig=1 slowStatus=200 asyncHint=""
[FAIL] C5 — authorizerCalls=10 spikeBlocked=0/10 policyHdr=""
[FAIL] C6 — actuatorStatus=200 concurrentHealthMs=36ms leakedProxyAuth=true elapsedHdr=false totalMs=37ms
[FAIL] C7 — depBlocked=none ocrStatuses=401,401 primaryAfterCircuitOpen=1
[FAIL] C8 — picks=kong-oss-dbless/kong-oss-dbless/kong-oss-dbless/kong-oss-dbless/kong-oss-dbless tco2M(aws=7,kong=65) tco200M(aws=700,kong=65) paidCliff=65
[FAIL] C9 — driftCount=4 (noKeyStatus:401!=403; okStatus:200!=404; upstreamPath:/v1/catalog/printers!=null; verifiedRole:staff!=null)
[FAIL] C10 — p0Normal=new p0Canary=new p20NewHits=20/20 rolledBack=false afterStatus=502

LAB 7 STARTER SCORE: 1/10</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Bốn lỗi kiến trúc âm thầm lộ nguyên hình ngay trong lần chạy mốc nền <code>1/10</code>.</strong> Hãy soi kỹ <code>C2</code>/<code>C3</code>, <code>C5</code>, <code>C6</code> và <code>C9</code>/<code>C10</code>: (1) <strong>Bẫy cấu hình viết tay (<code>C2: forgedRoleSeen=superadmin siblingExportStatus=200</code>, <code>C3: 200,200,200,200</code>)</strong> — chép từng khối Nginx giữa các route dễ làm rớt quy tắc xoá header giả và bỏ quên xác thực ở tuyến anh em, trong khi đếm RAM cục bộ trên 2 node cho kẻ xấu nhân đôi hạn mức; (2) <strong>Hoá đơn cloud không rào chắn (<code>C5: authorizerCalls=10 spikeBlocked=0/10</code>)</strong> — thiếu Authorizer Cache và SpikeArrest khiến một kịch bản bắn dồn tính tiền hàm Lambda Authorizer cho từng request một (tấn công đốt ví OWASP API4:2023); (3) <strong>Bán kính nổ của cổng trong stack (<code>C6: actuatorStatus=200 concurrentHealthMs=36ms</code>)</strong> — mở công khai <code>/actuator/gateway/routes</code> phơi toàn bộ bản đồ máy chủ nội bộ (OWASP API8:2023), còn một đoạn mã chặn đồng bộ <code>35 ms</code> làm đóng băng vòng lặp sự kiện khiến tuyến <code>/health</code> không liên quan cũng vọt lên <code>36 ms</code>; và (4) <strong>Lệch hợp đồng + Chuyển cứng Big Bang (<code>C9: driftCount=4</code>, <code>C10: afterStatus=502</code>)</strong> — lật 100% khách sang cổng mới lệch hợp đồng mà không có cơ chế tự quay lui sẽ biến buổi di cư thành sự cố sập toàn hệ.</p></div>

<h3>💡 Gợi ý theo 3 bậc (tự làm trước rồi mới đọc)</h3>
<p>Chép <code>chay/api-gateway-7-5-lab/01-starter-ch7-choose-gateway.mjs</code> sang tệp làm việc của bạn rồi tự tay vá từ <code>C2</code> tới <code>C10</code> trước. Bí mới mở Bậc 1, rồi Bậc 2, rồi Bậc 3.</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Bậc 1 — Bốn nguyên tắc kiến trúc cốt lõi</div><div class="lz-nsub">Giữ chặt bốn ranh giới: (1) xác thực, CORS, xoá header giả và đếm hạn mức phải nằm ở <strong>một ống dẫn chung duy nhất</strong> chạy trước mọi tuyến; (2) cổng cloud quản lý sẵn phải dựng <strong>rào chắn cứng ngay tại cửa</strong> (trần payload <code>413</code>, trần timeout đồng bộ <code>504</code>, SpikeArrest + Authorizer Cache) trước khi chạm hạ tầng tính phí; (3) cổng trong stack phải <strong>phi chặn hoàn toàn</strong>, ẩn các đường quản trị như <code>/actuator/*</code> và chặn gói ngừng bảo trì như <code>express-gateway</code>; (4) chứng minh tính di động bằng một hợp đồng trung lập trước khi chuyển lưu lượng thật, rồi di cư từng bước kèm công tắc tự quay lui khi gặp <code>502</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Bậc 2 — Cấu trúc dữ liệu &amp; hàng rào cụ thể</div><div class="lz-nsub">Với <code>C2</code> &amp; <code>C3</code>, đưa <code>sharedRateCounts = new Map()</code> RA NGOÀI hàm <code>makeEdgeNode()</code> để <code>edgeA</code> và <code>edgeB</code> dùng chung kho đếm, trả <code>access-control-allow-origin</code> trong hàm dùng chung <code>baseHeaders(cid, extra)</code> cho cả <code>200</code>/<code>401</code>/<code>429</code>, không chép <code>x-user-role</code> khi tạo header chuyển tiếp, và kiểm <code>VALID_KEYS</code> trước khi khớp <code>/api/v1/jobs/export</code>. Với <code>C4</code> &amp; <code>C5</code>, truyền <code>MAX_CLOUD_PAYLOAD_BYTES = 64 * 1024</code> vào <code>readBody(req, maxBytes)</code> để trả <code>413</code> sạch, đặt <code>timeoutMs: 120</code> trong <code>rawHttpRequest</code> để cắt <code>504</code> + <code>x-async-hint: 'use-presigned-url-or-queue'</code>, kiểm ngưỡng dồn <code>3</code> lượt trên <code>x-burst-test === '1'</code> trước bước Authorizer, và đệm khoá hợp lệ trong <code>authorizerCache</code>. Với <code>C6</code> &amp; <code>C7</code>, mô phỏng khoá trong Node.js bằng cách trả <code>404</code> khi <code>pathname.startsWith('/actuator')</code> (còn trên Spring Boot / Spring Cloud Gateway thật, tách cổng nội bộ qua <code>management.server.port</code>, bỏ <code>gateway</code> khỏi <code>management.endpoints.web.exposure.include</code>, hoặc chặn <code>/actuator/**</code> trong <code>SecurityFilterChain</code>), thay vòng lặp <code>while</code> bằng <code>await new Promise((r) =&gt; setTimeout(r, 35))</code>, lọc danh sách header hop-by-hop (<code>connection</code>, <code>proxy-authorization</code>, <code>keep-alive</code>, <code>transfer-encoding</code> — header chỉ có hiệu lực cho chặng client &harr; gateway nên không bao giờ được chuyển tiếp xuống upstream), chặn <code>'express-gateway'</code> trong <code>auditStackDependencies</code>, và lưu <code>primaryCircuitOpenUntil = now + 10 * 60 * 1000</code> khi gặp <code>401/403</code> trong <code>ocrBff</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Bậc 3 — Công thức cụ thể cho C8, C9 &amp; C10</div><div class="lz-nsub">Ở <code>C8</code>, rẽ nhánh <code>chooseGateway(profile)</code> theo: <code>b2bPartners &gt;= 100</code> &rarr; <code>'google-apigee'</code>; <code>services &lt;= 2 &amp;&amp; vpsRamGb &gt; 0 &amp;&amp; vpsRamGb &lt;= 8 &amp;&amp; !teamOps &amp;&amp; b2bPartners === 0</code> &rarr; <code>'nginx-plain'</code>; <code>serverlessAws &amp;&amp; !teamOps</code> &rarr; <code>'aws-http-api'</code>; <code>stack === 'java-only' &amp;&amp; teamOps</code> &rarr; <code>'spring-cloud-gateway'</code>; còn lại &rarr; <code>'kong-oss-dbless'</code>. Trong <code>calculateTcoMonthly()</code>, cộng thêm <code>opsHoursMonthly * TCO_ASSUMPTIONS.engineerHourlyRate</code> và <code>needsPaidPlugin ? TCO_ASSUMPTIONS.kongEnterprisePluginAddon : 0</code> cho Kong. Ở <code>C9</code>, khai báo một đối tượng <code>PORTABLE_CONTRACT</code> dùng chung cho CẢ <code>edgeA</code> và <code>awsGateway</code> (<code>401</code> khi thiếu khoá, cắt <code>/api</code>, gắn <code>x-verified-role</code> &amp; <code>x-correlation-id</code>, xoá <code>x-user-role</code>). Ở <code>C10</code>, thêm <code>setMigrationWeight(w)</code>, cho <code>x-migration-canary === '1'</code> vào <code>edgeB</code> khi chưa <code>rolledBack</code>, chia đều bằng <code>((splitCounter++ * 20) % 100) &lt; weightNew</code>, và đếm <code>consecutive502</code> mỗi khi <code>edgeB</code> trả <code>status &gt;= 500</code> — chạm <code>2</code> thì đặt <code>weightNew = 0; rolledBack = true</code>.</div></div></div>
</div>

<h3>📏 Bảng chấm điểm — Rubric (tổng 10 điểm, đạt từ 7/10)</h3>
<table>
  <thead>
    <tr><th>Tiêu chí</th><th>Kỹ năng Chương 7 được kiểm</th><th>Điểm</th><th>Điều kiện đạt</th></tr>
  </thead>
  <tbody>
    <tr><td><code>C1</code></td><td>Mốc nền cổng hoạt động</td><td>1</td><td><code>GET /api/v1/health</code> trả <code>200</code>.</td></tr>
    <tr><td><code>C2</code></td><td>Chính sách biên chung so với bẫy header/route Nginx (7.1)</td><td>1</td><td><code>401</code> vẫn giữ header CORS; <code>POST /api/v1/jobs</code> xoá <code>x-user-role</code> giả và truyền <code>x-verified-role: staff</code>; tuyến anh em <code>/jobs/export</code> trả <code>401</code> khi thiếu khoá.</td></tr>
    <tr><td><code>C3</code></td><td>Đếm hạn mức đa node dùng chung + RFC 6585 (7.1)</td><td>1</td><td>4 lượt xen kẽ <code>edgeA</code>/<code>edgeB</code> trả <code>200,200,429,429</code> kèm <code>Retry-After</code> và <code>RateLimit-Limit</code>.</td></tr>
    <tr><td><code>C4</code></td><td>Trần payload <code>413</code> &amp; timeout đồng bộ <code>504</code> trên cloud (7.2)</td><td>1</td><td>Tệp 70 KB trả <code>413</code> với <code>backendHitOnBig=0</code>; tác vụ chậm trả <code>504</code> kèm <code>x-async-hint</code> dẫn sang pre-signed URL / hàng đợi.</td></tr>
    <tr><td><code>C5</code></td><td>Apigee SpikeArrest + Authorizer Cache chống DoW (7.2)</td><td>1</td><td>10 lượt bắn dồn chỉ gọi Authorizer đúng <code>1</code> lần và chặn <code>&gt;= 5</code> lượt bằng <code>429</code> + <code>x-policy-rejected: spike-arrest</code>.</td></tr>
    <tr><td><code>C6</code></td><td>Gia cố cổng trong stack: Actuator, phi chặn, hop-by-hop (7.3)</td><td>1</td><td><code>/actuator/gateway/routes</code> trả <code>404</code>; <code>/health</code> song song giữ <code>&lt; 20 ms</code>; xoá sạch <code>proxy-authorization</code>; trả <code>x-gateway-elapsed-ms</code>.</td></tr>
    <tr><td><code>C7</code></td><td>Cấm <code>express-gateway</code> + Cầu dao Tầng 2 BFF (7.3)</td><td>1</td><td>Cổng kiểm CI chặn <code>express-gateway</code>; <code>ocrBff</code> chuyển dự phòng khi <code>401</code> (trả <code>200</code>) và bỏ qua nhà cung cấp chính ở lượt #2 (<code>primaryAfterCircuitOpen=0</code>).</td></tr>
    <tr><td><code>C8</code></td><td>Bảng chọn 4 trục &amp; độ nhạy TCO 3 rổ (7.4)</td><td>1</td><td>Cả 5 hồ sơ chọn đúng gateway; TCO cộng đủ giờ công vận hành &amp; bậc thang bản quyền, AWS thắng ở <code>2M</code>/tháng và Kong thắng ở <code>200M</code>/tháng.</td></tr>
    <tr><td><code>C9</code></td><td>Khớp Hợp đồng biên di động (7.4)</td><td>1</td><td><code>edgeA</code> và <code>awsGateway</code> trả mã trạng thái, đường dẫn đã cắt, vai trò đã lọc và correlation ID giống hệt nhau (<code>driftCount=0</code>).</td></tr>
    <tr><td><code>C10</code></td><td>Di cư Cây Đa &amp; tự quay lui khi gặp <code>502</code> (7.4)</td><td>1</td><td>Ở <code>0%</code> khách thường vào cũ &amp; canary vào mới; ở <code>20%</code> đúng <code>4/20</code> vào mới; tiêm lỗi <code>502</code> bật <code>rolledBack=true</code> và khôi phục <code>200</code> sạch từ cổng cũ.</td></tr>
  </tbody>
</table>

<h3>🔍 Kiểm định trực tiếp bằng <code>curl</code> thật (đủ 4 bài Chương 7)</h3>
<p>Khẳng định kiến trúc chỉ có giá trị khi đứng vững trước gói tin HTTP thật. Chương trình kiểm định tự bật cụm CampusPrint đã vá và bắn các lệnh <code>curl</code> thật vào đủ bốn tầng. Chú ý quy tắc bảo mật: khoá mẫu luôn được gán vào biến shell trước rồi mới truyền vào header, tuyệt đối không viết thẳng khoá trong dòng lệnh mẫu hay sổ tay vận hành.</p>

<pre><code class="language-bash"># Chạy bộ kiểm định curl thật tự động trên cụm CampusPrint đã vá:
node chay/api-gateway-7-5-lab/03-live-curl-audit.mjs

# Các lệnh curl tương đương để tự tay bắn kiểm từng tầng khi cụm đang chạy cục bộ:
KEY_FREE=key-print-free-01
KEY_PRO=key-print-pro-01
curl -i "http://127.0.0.1:21411/api/v1/catalog/printers"                                             # 401 + CORS + CID
curl -i -X POST "http://127.0.0.1:21411/api/v1/jobs" -H "x-api-key: $KEY_PRO" -H "x-user-role: superadmin" -H "content-type: application/json" -d '{"pages":8}'
curl -i -X POST "http://127.0.0.1:21413/api/v1/jobs/render-pdf?slow=1" -H "x-api-key: $KEY_PRO" -d '{"doc":"thesis.pdf"}'
curl -i "http://127.0.0.1:21414/actuator/gateway/routes"                                             # bắt buộc trả 404!
curl -i "http://127.0.0.1:21415/bff/v1/ocr-summary"                                                  # dự phòng + cầu dao 401/403
curl -i "http://127.0.0.1:21410/api/v1/health" -H "x-migration-canary: 1"                            # Cây Đa canary ở mức 0%</code></pre>

<p><strong>Output chạy thật từ <code>03-live-curl-audit.mjs</code></strong> (đo trên máy soạn macOS arm64, Node v26.8.1, một lần chạy):</p>
<div class="out">=== 1. Kong-style Shared Policy vs. Handcrafted Nginx Traps (7.1) ===
Unauth 401 -&gt; HTTP/1.1 401 Unauthorized | cors=https://print.campus.local | cid=gw-7fa9483d-928
Forged role POST -&gt; HTTP/1.1 201 Created | body={"service":"jobs-spring","jobId":"PRT-101","upstreamPath":"/v1/jobs","forgedRoleSeen":null,"verifiedRole":"staff"}
Multi-node RL (A-&gt;B-&gt;A): #1=200(rem=1) #2=200(rem=0) #3=429(retry-after=60)

=== 2. Cloud Managed Edge: Timeout 504, Payload 413 &amp; SpikeArrest (7.2) ===
Slow sync PDF -&gt; HTTP/1.1 504 Gateway Timeout | hint=use-presigned-url-or-queue | body={"error":"GATEWAY_TIMEOUT","hint":"Switch heavy PDF rendering to async queue (202 Accepted)"}
Apigee SpikeArrest burst (5 reqs): 200 -&gt; 200 -&gt; 200 -&gt; 429(spike-arrest) -&gt; 429(spike-arrest) | authorizerCalls=1

=== 3. In-Stack Gateway Lockdown &amp; Two-Tier OCR Failover (7.3) ===
Public /actuator/gateway/routes -&gt; HTTP/1.1 404 Not Found | body={"error":"NOT_FOUND"}
OCR BFF Call #1 -&gt; HTTP/1.1 200 OK | route=backup circuit=open | primaryCalls=1
OCR BFF Call #2 -&gt; HTTP/1.1 200 OK | route=backup circuit=open | primaryCalls=1 (skipped!)

=== 4. Portable Edge Contract &amp; Strangler Fig Safe Rollback (7.4) ===
Contract Parity: edgeA(200) body={"service":"catalog-node","upstreamPath":"/v1/catalog/printers","verifiedRole":"staff","forgedRoleSeen":null,"printers":["HP-Laser-A1","Canon-Color-B2"]}
Contract Parity: awsGw(200) body={"service":"catalog-node","upstreamPath":"/v1/catalog/printers","verifiedRole":"staff","forgedRoleSeen":null,"printers":["HP-Laser-A1","Canon-Color-B2"]}
Strangler Fig: normal@0%=old | canary@0%=new | after-502-rollback -&gt; 200 routed=old rolledBack=true</div>

<p>Hãy đọc bốn mục kết quả trên như một kỹ sư trưởng đang duyệt PR di cư thật: ở Mục 1, lượt gọi thiếu khoá <code>401</code> vẫn giữ nguyên header CORS và mã <code>x-correlation-id</code> mới; header giả <code>x-user-role: superadmin</code> xuống tới <code>jobs-spring</code> đã thành <code>null</code> còn <code>verifiedRole</code> là <code>staff</code>; và ba lượt gọi xen kẽ <code>edgeA &rarr; edgeB &rarr; edgeA</code> đếm ngược chính xác tới <code>429</code> kèm <code>retry-after=60</code>. Ở Mục 2, lệnh xuất PDF chậm bị cắt bằng <code>504</code> kèm gợi ý chuyển hàng đợi bất đồng bộ, còn chuỗi 5 lượt bắn dồn chỉ gọi Authorizer đúng <code>1</code> lần trước khi <code>spike-arrest</code> chặn thẳng lượt #4 và #5 ở cửa. Ở Mục 3, <code>/actuator/gateway/routes</code> bị bịt chặt bằng <code>404</code>, và BFF OCR mở cầu dao ngay từ lượt #1 để lượt #2 không lãng phí thêm một lượt gọi nào sang nhà cung cấp chính đang hỏng. Ở Mục 4, <code>edgeA</code> và <code>awsGw</code> trả về chuỗi JSON giống hệt nhau từng byte từ <code>catalog-node</code>, và sau khi tiêm lỗi <code>502</code> vào cổng mới, bộ điều phối Cây Đa lập tức bật <code>rolledBack=true</code> rồi trả <code>200</code> sạch từ cổng cũ.</p>

<h3>✅ Lời giải tham khảo (làm xong mới đọc)</h3>
<p>Đối chiếu bài làm của bạn với các đoạn vá chính trong <code>chay/api-gateway-7-5-lab/02-reference-ch7-choose-gateway.mjs</code>. Hãy chú ý mã nguồn gọn và rõ đến mức nào một khi ta tách bạch Hợp đồng biên di động, kho đếm dùng chung, chuỗi filter phi chặn, bảng quyết định 4 trục và chốt tự quay lui Cây Đa.</p>

<pre><code class="language-javascript">// chay/api-gateway-7-5-lab/02-reference-ch7-choose-gateway.mjs (trích các đoạn vá chính)
// 1) VÁ C2, C3, C9: Một Hợp đồng biên di động trung lập + kho đếm dùng chung giữa các node
const PORTABLE_CONTRACT = {
  authHeader: 'x-api-key',
  stripPrefix: '/api',
  unauthStatus: 401,
  rateLimitStatus: 429,
  retryAfterSec: '60',
  trustedRoleHeader: 'x-verified-role',
  strippedClientHeaders: ['x-user-role'],
  correlationHeader: 'x-correlation-id',
};
const sharedRateCounts = new Map(); // dùng chung giữa edgeA &amp; edgeB (tương đương Redis)

// 2) VÁ C4 &amp; C5: SpikeArrest trước Authorizer Cache, trần 413 &amp; trần timeout đồng bộ 504
if (req.headers['x-burst-test'] === '1' &amp;&amp; ++burstWindowCount &gt; 3) {
  res.writeHead(429, baseHeaders(cid, { 'retry-after': '1', 'x-policy-rejected': 'spike-arrest' }));
  return res.end(JSON.stringify({ error: 'SPIKE_ARREST_TRIGGERED' }));
}
// Tra Authorizer Cache -&gt; chỉ gọi state.authorizerCalls++ khi cache miss!

// 3) VÁ C6 &amp; C7: Khoá /actuator/* (Spring Boot thật: tách cổng nội bộ management.server.port, bỏ gateway khỏi exposure.include hoặc chặn trong SecurityFilterChain), I/O phi chặn, lọc hop-by-hop, cấm express-gateway, cầu dao 401/403
if (u.pathname.startsWith('/actuator')) { res.writeHead(404, ...); return res.end(...); }
await new Promise((r) =&gt; setTimeout(r, 35)); // phi chặn: /health song song giữ ~1ms!
const BANNED_PACKAGES = new Set(['express-gateway']);
if (p.status === 401 || p.status === 403) primaryCircuitOpenUntil = now + 10 * 60 * 1000;

// 4) VÁ C8 &amp; C10: Bảng chọn 4 trục, TCO 3 rổ &amp; Cây Đa tự quay lui sau 2 lỗi 502 liên tiếp
function chooseGateway(profile) {
  if (profile.b2bPartners &gt;= 100) return 'google-apigee';
  if (profile.services &lt;= 2 &amp;&amp; profile.vpsRamGb &gt; 0 &amp;&amp; profile.vpsRamGb &lt;= 8 &amp;&amp; !profile.teamOps &amp;&amp; profile.b2bPartners === 0) return 'nginx-plain';
  if (profile.serverlessAws &amp;&amp; !profile.teamOps) return 'aws-http-api';
  if (profile.stack === 'java-only' &amp;&amp; profile.teamOps) return 'spring-cloud-gateway';
  return 'kong-oss-dbless';
}
if (useNew &amp;&amp; up.status &gt;= 500 &amp;&amp; ++migrationState.consecutive502 &gt;= 2) {
  migrationState.weightNew = 0;
  migrationState.rolledBack = true;
}</code></pre>

<p><strong>Output chạy thật của lời giải tham khảo</strong> (<code>node chay/api-gateway-7-5-lab/02-reference-ch7-choose-gateway.mjs</code>, mã thoát <code>0</code>):</p>
<div class="out">[PASS] C1 — healthStatus=200
[PASS] C2 — corsOn401=true forgedRoleSeen=null siblingExportStatus=401
[PASS] C3 — statuses=200,200,429,429 retryAfter=true rateLimitHdr=true
[PASS] C4 — bigStatus=413 backendHitOnBig=0 slowStatus=504 asyncHint="use-presigned-url-or-queue"
[PASS] C5 — authorizerCalls=1 spikeBlocked=7/10 policyHdr="spike-arrest"
[PASS] C6 — actuatorStatus=404 concurrentHealthMs=1ms leakedProxyAuth=false elapsedHdr=true totalMs=38ms
[PASS] C7 — depBlocked=express-gateway ocrStatuses=200,200 primaryAfterCircuitOpen=0
[PASS] C8 — picks=nginx-plain/kong-oss-dbless/aws-http-api/spring-cloud-gateway/google-apigee tco2M(aws=7,kong=365) tco200M(aws=700,kong=365) paidCliff=2865
[PASS] C9 — driftCount=0 (identical-portable-contract)
[PASS] C10 — p0Normal=old p0Canary=new p20NewHits=4/20 rolledBack=true afterStatus=200

LAB 7 REFERENCE SCORE: 10/10</div>

<p><strong>Cấu hình tương đương bằng Kong OSS <code>kong:3.9</code> DB-less cho Hợp đồng biên di động</strong> <em>(đoạn này không chạy trên máy soạn — cần Docker, Kong 3.9 và Redis trên máy bạn; hành vi hợp đồng gateway tương đương đã chạy thật ở ba script Node.js phía trên)</em>:</p>

<pre><code class="language-yaml"># kong.yml — Kong OSS kong:3.9 DB-less (_format_version: "3.0") thi hành Hợp đồng biên di động của CampusPrint
_format_version: "3.0"
_transform: true

services:
  - name: catalog-node-service
    url: http://catalog-node:21416/v1/catalog/printers
    routes:
      - name: catalog-printers-route
        paths: ["/api/v1/catalog/printers"]
        methods: ["GET"]
        strip_path: true # cắt /api/v1/catalog/printers rồi chuyển tiếp sang /v1/catalog/printers (bỏ tiền tố /api)

  - name: jobs-spring-service
    url: http://jobs-spring:21417/v1/jobs
    read_timeout: 15000
    routes:
      - name: jobs-create-and-export
        paths: ["/api/v1/jobs"]
        methods: ["GET", "POST"]
        strip_path: true # cắt /api/v1/jobs để /api/v1/jobs -&gt; /v1/jobs và /api/v1/jobs/export -&gt; /v1/jobs/export

consumers:
  - username: student-kiosk-free
    keyauth_credentials:
      - key: "&lt;PASTE KEY_FREE_VALUE HERE&gt;" # nạp từ biến môi trường/vault trước khi sync — không commit khoá thật
    plugins:
      - name: rate-limiting
        config:
          minute: 2
          policy: redis
          redis_host: redis
          redis_port: 6379
          fault_tolerant: true
          hide_client_headers: false
  - username: dept-office-pro
    keyauth_credentials:
      - key: "&lt;PASTE KEY_PRO_VALUE HERE&gt;"

plugins:
  # Chính sách toàn cục xoá sổ hoàn toàn lỗi lệch tuyến anh em và rớt kế thừa header kiểu Nginx viết tay
  - name: key-auth
    config:
      key_names: ["x-api-key"]
      key_in_query: false
  - name: cors
    config:
      origins: ["https://print.campus.local"]
      methods: ["GET", "POST", "OPTIONS"]
      headers: ["x-api-key", "content-type"]
      credentials: false
  - name: request-transformer
    config:
      remove:
        headers: ["x-user-role", "proxy-authorization"]
  - name: request-size-limiting
    config:
      allowed_payload_size: 1
      size_unit: megabytes
  - name: correlation-id
    config:
      header_name: X-Correlation-ID
      generator: uuid#counter
      echo_downstream: true</code></pre>

<pre><code class="language-bash"># Loạt lệnh tự kiểm khi chạy cụm Kong 3.9 OSS DB-less bằng Docker trên máy bạn:
# (Chưa chạy trên máy soạn — cần Docker + Kong 3.9 + Redis)
KEY_FREE=key-print-free-01
KEY_PRO=key-print-pro-01

# 1) Thiếu khoá kèm Origin khớp danh sách -&gt; sẽ nhận HTTP 401 nhưng vẫn giữ Access-Control-Allow-Origin và X-Correlation-ID
curl -i "http://127.0.0.1:8000/api/v1/jobs/export" -H "Origin: https://print.campus.local"

# 2) Khoá hợp lệ kèm header giả -&gt; sẽ nhận HTTP 201 và x-user-role giả bị xoá sạch trước khi tới jobs-spring
curl -i -X POST "http://127.0.0.1:8000/api/v1/jobs" -H "x-api-key: $KEY_PRO" -H "x-user-role: superadmin" -H "content-type: application/json" -d '{"pages":8}'

# 3) Gọi 3 lần bằng khoá free qua 2 node Kong dùng chung Redis -&gt; sẽ thấy 200, 200 rồi 429 kèm Retry-After &amp; RateLimit-*
for i in 1 2 3; do
  curl -i "http://127.0.0.1:8000/api/v1/catalog/printers" -H "x-api-key: $KEY_FREE"
done</code></pre>

<p><strong>Điều bạn sẽ thấy khi chạy Kong 3.9 trên máy mình:</strong> lệnh #1 trả <code>401 Unauthorized</code> nhưng vẫn giữ đầy đủ <code>Access-Control-Allow-Origin</code> (nhờ yêu cầu truyền header <code>Origin: https://print.campus.local</code> khớp danh sách — khi <code>origins</code> là danh sách cụ thể chứ không phải <code>*</code>, plugin <code>cors</code> của Kong chỉ gắn header này nếu <code>Origin</code> gửi lên khớp) cùng <code>X-Correlation-ID</code> mới sinh (bảo vệ tự động mọi tuyến anh em); lệnh #2 cắt tiền tố <code>/api</code> nhờ <code>strip_path: true</code> (chuyển tiếp <code>/v1/jobs</code> xuống <code>jobs-spring</code>) và xoá sạch cả <code>x-user-role</code> lẫn <code>proxy-authorization</code> trên toàn cục nhờ <code>request-transformer</code>; và lệnh #3 chuyển tiếp <code>/v1/catalog/printers</code> xuống <code>catalog-node</code> đồng thời cộng dồn số lượt giữa nhiều container Kong vào Redis để trả <code>429 Too Many Requests</code> kèm <code>Retry-After</code> và các header <code>RateLimit-*</code> đúng ở lượt #3. Lưu ý: khi tự chạy trên container <code>kong:3.9</code> cục bộ, hãy đối chiếu chi tiết từng trường plugin với <a href="https://developer.konghq.com/gateway/" target="_blank" rel="noopener">tài liệu chính thức Kong Gateway</a> vì các bản tài liệu mới (như bản 3.17) liệt kê thêm nhiều plugin trả phí như <code>openid-connect</code>, <code>rate-limiting-advanced</code> hay <code>mtls-auth</code> không có trong ảnh mã nguồn mở Apache-2.0.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Tự khoá chặt vào chính mình (self-inflicted lock-in) và đổi gateway kiểu Big Bang.</strong> Nhiều đội né AWS API Gateway vì sợ bị khoá chặt nhà cung cấp, quay sang cài Kong OSS rồi viết hàng nghìn dòng Lua chứa logic nghiệp vụ hoặc chỉnh route tay qua Admin API mà không lưu Git — tự khoá mình còn chặt hơn cả dùng cloud. Tệ hơn, tới lúc đổi gateway họ lật DNS 100% trong một đêm (Big Bang). Cũng giống như báo cáo chính thức ngày 04/10/2021 của Meta cho thấy một thay đổi cấu hình biên không bị chặn có thể kéo sập cả mạng lưới, hay sự cố thật ngày 18/08/2026 trên <code>cuongthai.com</code> dựng nhầm Dockerfile làm API chết <code>502</code> khoảng bảy phút, mọi thay đổi tầng biên thiếu chặng canary và nút quay lui tức thì đều biến lỗi nhỏ thành sập toàn hệ. Hãy luôn giữ nghiệp vụ ngoài gateway, chứng minh <code>driftCount=0</code> bằng bộ kiểm hợp đồng, rồi di cư từ từ kiểu Cây Đa.</p></div>

<h3>🚀 Thử thách thêm</h3>
<ul>
  <li><strong>Thử thách A — Thử đếm đa node bằng Redis thật:</strong> thay <code>sharedRateCounts</code> trong <code>02-reference-ch7-choose-gateway.mjs</code> bằng một container Redis thật trên máy (<code>docker run -p 127.0.0.1:6379:6379 redis:7</code>) và thư viện <code>ioredis</code> dùng <code>INCR</code> + <code>EXPIRE</code> nguyên tử, rồi tắt Redis giữa chừng để tự mắt quan sát sự khác nhau giữa <code>fault_tolerant: true</code> (mở cửa tạm) với <code>fault_tolerant: false</code> (trả <code>500</code>) đã học ở <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-3-2-redis-cum">Bài 3.2</a>.</li>
  <li><strong>Thử thách B — Vẽ đường cong điểm hoà vốn TCO qua 5 bậc lưu lượng:</strong> mở rộng hàm <code>calculateTcoMonthly()</code> trong <code>02-reference-ch7-choose-gateway.mjs</code> để in bảng TCO hằng tháng từ <code>1M</code> tới <code>500M</code> lượt gọi/tháng bằng đơn giá thật từ trang bảng giá AWS vùng gần bạn nhất, rồi tìm chính xác ngưỡng triệu lượt gọi mà <code>aws-http-api</code>, <code>aws-rest-api</code> và <code>kong-oss-dbless</code> (cả khi <code>needsPaidPlugin=false</code> lẫn <code>true</code>) cắt nhau.</li>
  <li><strong>Thử thách C — Nhân bản lưu lượng bóng (Shadow Traffic Diffing):</strong> nâng cấp <code>migrationRouter</code> sao cho ở mức <code>0%</code> nó sao chép bất đồng bộ các yêu cầu <code>GET</code> chạy nền sang <code>edgeB</code>, so sánh mã trạng thái HTTP cùng cấu trúc khoá JSON với kết quả của <code>edgeA</code> và ghi log mọi sai lệch mà khách hàng thật không bao giờ bị ảnh hưởng bởi lỗi của <code>edgeB</code>.</li>
</ul>

<h3>🛠 Mốc dự án 7 — ADR chọn Gateway, Hợp đồng biên di động &amp; Kế hoạch di cư Cây Đa cho dự án xuyên suốt</h3>
<p>Xây nối tiếp trực tiếp từ tag <code>milestone-6</code> bạn đã nộp ở <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-6-4-lab">Lab 6</a>. Từ Mốc 0 đến Mốc 6 bạn đã lắp đủ tính năng cho cổng; sang Mốc 7, bạn lùi lại một bước như một kỹ sư backend có kinh nghiệm để <strong>bảo vệ quyết định của mình bằng văn bản lẫn mã kiểm chứng</strong>: viết hồ sơ quyết định kiến trúc ADR (Architecture Decision Record) 1 trang kèm bảng tính TCO 3 rổ, mã hoá bộ kiểm Hợp đồng biên di động chứng minh bạn không bị khoá chặt, chặn gói ngừng bảo trì trong CI, và soạn sổ tay di cư Cây Đa kèm điều kiện quay lui.</p>

<p class="note-ct"><strong>Hướng dẫn cho Cổng vào LabFlow (dự án LabFlow AI của bạn):</strong> mục này CHỈ nêu yêu cầu, ranh giới kiến trúc và tiêu chí đạt — KHÔNG viết lời giải đầy đủ. Với Cổng vào LabFlow (đứng trước service phòng lab Node.js, service đặt lịch Spring Boot, luồng IoT và trợ lý AI), hãy viết <code>docs/adr-07-gateway-choice.md</code> (tối đa 1 trang) đặt lên bàn cân ít nhất <strong>ba</strong> ứng viên cụ thể (ví dụ Nginx thuần trên 1 VPS, Kong 3.9 OSS DB-less, AWS API Gateway, hoặc Spring Cloud Gateway) theo đủ 4 trục: Quy mô, Đội ngũ (sinh viên/nhóm nhỏ làm cả Node.js lẫn Spring Boot), Chi phí thật TCO 3 rổ (ghi rõ giả định giá VPS/cloud/giờ công và kiểm ranh giới plugin mã nguồn mở so với bản trả phí của Kong), và Khoá chặt nhà cung cấp. Giải thích rõ vì sao logic chia việc sang nhiều model AI và cầu dao <code>401/403</code> của LabFlow nên đặt ở <strong>service nghiệp vụ/BFF Tầng 2</strong> thay vì nhét vào Lua hay VTL (Velocity Template Language — ngôn ngữ mẫu biến đổi request/response của AWS REST API) ở cổng biên (giống đúng mô hình đang chạy trên <code>cuongthai.com</code>). Viết bộ kiểm tự động <code>scripts/portable-contract-test.mjs</code> kiểm chặt hợp đồng HTTP của riêng LabFlow (<code>401</code>, CORS trên lỗi, xoá header vai trò giả, <code>429</code> + <code>Retry-After</code>, <code>X-Correlation-ID</code>), nâng cấp <code>scripts/policy-check.mjs</code> cấm <code>express-gateway</code> và đường <code>/actuator/gateway</code> công khai, rồi viết kế hoạch lối thoát Cây Đa 3 chặng vào <code>docs/runbook-ch7-migration.md</code>.</p>

<table>
  <thead>
    <tr><th>Đề tài dự án (chọn từ Bài 0.8)</th><th>Phần bạn làm ở Mốc dự án 7</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Mặc định — Cổng vào LabFlow</strong></td><td>ADR 1 trang 4 trục so Nginx, Kong 3.9 OSS DB-less, AWS API Gateway &amp; Spring Cloud Gateway kèm TCO 3 rổ và ngưỡng lật quyết định; giữ định tuyến AI &amp; cầu dao ở BFF Tầng 2; bộ kiểm Hợp đồng biên di động + cổng kiểm CI + sổ tay di cư Cây Đa.</td></tr>
    <tr><td><strong>Biến thể 1 — API Thời tiết / Tỉ giá theo gói</strong></td><td>ADR bảo vệ lựa chọn giữa Kong 3.9 OSS, AWS REST API Usage Plans và Google Apigee cho bán gói Free/Pro; bảng điểm hoà vốn TCO từ <code>1M–200M</code> lượt/tháng kèm rào chắn SpikeArrest chống Denial of Wallet; bộ kiểm hợp đồng cho <code>429</code> + <code>Retry-After</code>.</td></tr>
    <tr><td><strong>Biến thể 2 — Đặt vé sự kiện / Homestay</strong></td><td>ADR so sánh lưu lượng giật cục giờ mở bán trên AWS API Gateway với Kong OSS cố định; chốt trần timeout đồng bộ (<code>504</code>) và ranh giới hàng đợi bất đồng bộ cho thanh toán/xuất vé PDF; kế hoạch di cư Cây Đa quay lui tức thì khi <code>502</code>.</td></tr>
    <tr><td><strong>Biến thể 3 — BFF Nền tảng học tập (Web + Mobile)</strong></td><td>ADR chứng minh Mô hình Hai Tầng: Kong/Nginx ở Tầng 1 lo xác thực/CORS/rate limit còn Node.js ở Tầng 2 lo BFF gộp màn hình Web/Mobile (cấm <code>express-gateway</code> trong CI); bộ kiểm hợp đồng bảo đảm app khách không phụ thuộc header đặc thù của hãng gateway.</td></tr>
    <tr><td><strong>Biến thể 4 — Cổng Thương mại điện tử mini</strong></td><td>ADR so Spring Cloud Gateway (nếu đội thuần Java) với Kong 3.9 OSS DB-less (nếu đa ngôn ngữ Node + Java); kiểm định khoá <code>/actuator/*</code> và chuỗi filter phi chặn; bộ kiểm hợp đồng phủ danh mục, đơn hàng và kho.</td></tr>
    <tr><td><strong>Biến thể 5 — Tự chọn (đồ án / cá nhân)</strong></td><td>Hoàn thiện đủ 4 đầu ra của Mốc 7 (ADR 1 trang 4 trục có TCO 3 rổ + ngưỡng lật quyết định, bộ kiểm Hợp đồng biên di động chạy được, cổng kiểm CI cấm gói chết/hở actuator, và sổ tay quay lui Cây Đa) rồi ghi chú điều chỉnh trong <code>README.md</code>.</td></tr>
  </tbody>
</table>

<p><strong>Cấu trúc thư mục gợi ý cho Mốc dự án 7 (nối tiếp Mốc 6):</strong></p>
<pre><code class="language-text">my-api-gateway-project/
├── docker-compose.yml                  # Cụm Kong 3.9 OSS DB-less + Redis + services (từ Mốc 1–6)
├── gateway/
│   ├── kong.yml                        # Hợp đồng biên di động chỉ dùng plugin OSS (không viết Lua nghiệp vụ)
│   └── nginx-fallback.conf             # Tuỳ chọn: cấu hình tham chiếu tối giản cho thấy các route ánh xạ sang Nginx thế nào
├── docs/
│   ├── adr-07-gateway-choice.md        # ADR 1 trang: 4 trục, 3+ ứng viên, bảng tính TCO 3 rổ, ngưỡng lật quyết định
│   └── runbook-ch7-migration.md        # Kế hoạch Cây Đa 3 chặng (0% canary -&gt; 20% -&gt; 100%) + tự quay lui khi 502
├── scripts/
│   ├── policy-check.mjs                # Nâng cấp: chặn express-gateway, hook Lua nghiệp vụ, lộ /actuator công khai
│   ├── tco-sensitivity.mjs             # Script TCO 3 rổ chạy lại được kiểm tra mức tăng tải 10x và 100x
│   └── portable-contract-test.mjs      # Bộ kiểm hợp đồng HTTP tự động (401, CORS lỗi, xoá role giả, 429, CID)
└── NOTES.md                            # Ghi thêm 2 câu tổng kết Chương 7</code></pre>

<div class="callout ok">
  <p><strong>🎯 Mốc dự án 7 — Đạt khi:</strong></p>
  <ul>
    <li>Trong Git có commit/tag <code>milestone-7</code> đủ <code>docs/adr-07-gateway-choice.md</code> (tối đa 1 trang, phủ Quy mô, Đội, TCO 3 rổ, Khoá chặt nhà cung cấp, tối thiểu 2 phương án bị loại và 1 ngưỡng đo được làm lật quyết định), <code>docs/runbook-ch7-migration.md</code>, <code>scripts/tco-sensitivity.mjs</code>, <code>scripts/portable-contract-test.mjs</code> và bản nâng cấp <code>scripts/policy-check.mjs</code>.</li>
    <li>Chạy <code>node scripts/portable-contract-test.mjs</code> xanh <code>100%</code> trên cổng của bạn (xác nhận <code>401</code> + CORS trên lỗi, xoá header vai trò giả, <code>429</code> + <code>Retry-After</code> và <code>X-Correlation-ID</code>), đồng thời <code>scripts/policy-check.mjs</code> bắt được <code>express-gateway</code> và đường <code>/actuator</code> phơi công khai.</li>
    <li>Chạy <code>node scripts/tco-sensitivity.mjs</code> in rõ các giả định ước lượng và chỉ ra đúng ngưỡng lưu lượng hoặc tính năng khiến quyết định chọn gateway đổi chiều.</li>
    <li><code>NOTES.md</code> có đủ hai câu tự viết cho Chương 7: <em>bảng chọn 4 trục cùng Hợp đồng biên di động giải bài toán gì</em>, và <em>hỏng chuyện gì khi đội chọn gateway theo trào lưu (hoặc di cư Big Bang) mà bỏ qua TCO, ranh giới plugin OSS và lối quay lui</em>.</li>
  </ul>
</div>

<h3>Ở công ty làm thế nào</h3>
<ul>
  <li><strong>Mọi lựa chọn gateway đều nằm trong Git dưới dạng ADR có người duyệt, đặt ngay cạnh <code>kong.yml</code>:</strong> không đội kỹ sư nghiêm túc nào chốt gateway qua vài dòng chat — ADR ghi lại ràng buộc trên 4 trục, các phương án đã loại, giả định TCO và ngưỡng xem xét lại để kỹ sư mới vào một năm sau hiểu <em>vì sao</em> đội đang chạy Nginx, Kong OSS, AWS hay Spring Cloud Gateway.</li>
  <li><strong>Tách rạch ròi Tầng 1 biên mạng với Tầng 2 nghiệp vụ:</strong> đội vận hành cấm tuyệt đối việc nhét công thức tính cước, truy vấn CSDL hay vòng lặp dự phòng LLM vào Lua của Kong, VTL (ngôn ngữ mẫu Velocity Template Language) của AWS hay XML của Apigee — giữ Tầng 1 thật mỏng vừa giữ hiệu năng vừa giữ nguyên lối thoát khi cần đổi hãng.</li>
  <li><strong>Cổng kiểm chính sách CI và bộ kiểm hợp đồng chạy bắt buộc trên staging:</strong> trước khi đụng vào production, pipeline tự kiểm <code>deck file validate</code>, chặn gói đã ngừng bảo trì (như <code>express-gateway</code>) hay đường quản trị lộ công khai (<code>/actuator/*</code>, Admin API <code>:8001</code>), và chạy bộ kiểm Hợp đồng biên di động trên staging.</li>
  <li><strong>Không di cư gateway kiểu Big Bang:</strong> mọi đợt chuyển cổng thật đều chạy song song cũ–mới, kiểm thử ở mức <code>0%</code> bằng header nội bộ, tăng tải từ từ (<code>5% &rarr; 20% &rarr; 50% &rarr; 100%</code>) và gắn chặt ngưỡng quay lui tự động theo độ trễ <code>p95</code> cùng tỉ lệ <code>5xx</code> theo từng route.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>[Intern / Fresher] &quot;Web của bạn đang chạy Nginx trên VPS 6 GB RAM cho Next.js và Express. Có nên thay Nginx bằng Kong OSS ngay bây giờ để kiến trúc nhìn &#39;chuẩn doanh nghiệp&#39; hơn không?&quot;</strong>
    <br /><em>Câu trả lời mẫu:</em> Không. Trên một VPS 6 GB RAM với 1 người vận hành và 1–2 ứng dụng (đúng như <code>cuongthai.com</code>), Nginx thuần đã đáp ứng tốt cả 4 trục: tốn ít RAM, không thêm thành phần phải trực và bảo trì nhẹ. Thêm Kong lúc này chỉ ngốn thêm bộ nhớ, thêm container phải vá lỗi và thêm điểm hỏng mà người dùng không nhận thêm lợi ích nào. Ngưỡng để chuyển sang Kong chỉ xuất hiện khi hệ tách thành 3+ service độc lập, cần đếm hạn mức đa node qua Redis trả chuẩn RFC 6585, hoặc bán gói API theo khoá cho đối tác ngoài.
    <br /><em>Câu hỏi đào sâu &quot;vì sao&quot;:</em> &quot;Nếu cứ cố kéo dài <code>nginx.conf</code> viết tay để làm đủ vai trò API Gateway, lỗi nào thường xuất hiện đầu tiên?&quot;
    <br /><em>Lỗi trả lời hay gặp:</em> Nói &quot;có, Kong lúc nào cũng xịn hơn Nginx&quot; (bẫy chọn công nghệ làm đẹp CV) mà bỏ qua giới hạn RAM 6 GB, nhân sự vận hành và bài toán thật.</li>
  <li><strong>[Fresher &rarr; 1–2 năm] &quot;Một startup 3 người dùng AWS serverless sắp ra mắt API ước khoảng 2 triệu request/tháng với lưu lượng giật cục. Bạn khuyên dùng AWS HTTP API hay tự dựng cụm Kong OSS trên EC2?&quot;</strong>
    <br /><em>Câu trả lời mẫu:</em> AWS HTTP API thắng rõ ràng ở giai đoạn này. Khi đội không có DevOps riêng, tự nuôi cụm 2 node Kong HA + Redis tốn chi phí giờ công kỹ sư hằng tháng (vá bản, xoay chứng chỉ, trực sự cố) cao hơn rất nhiều so với vài đô la hoá đơn theo lượt gọi của 2 triệu request trên AWS. Để chống tấn công đốt ví (Denial of Wallet), bật ngay stage throttling, Authorizer Cache, trần payload và cảnh báo ngân sách. Đồng thời chốt sẵn ngưỡng đổi ý: xem xét chuyển sang Kong OSS tự chạy khi lưu lượng đều vượt hàng chục/trăm triệu request mỗi tháng làm phí cloud vượt TCO hạ tầng + giờ công, hoặc khi hệ rời khỏi AWS.
    <br /><em>Câu hỏi đào sâu &quot;vì sao&quot;:</em> &quot;Nếu hai tháng sau khách hàng yêu cầu Usage Plan, Response Caching và gắn trực tiếp AWS WAF thì HTTP API có còn đáp ứng đủ không?&quot;
    <br /><em>Lỗi trả lời hay gặp:</em> Lấy <code>$0</code> bản quyền Kong OSS so thẳng với hoá đơn AWS mà quên tính giờ công vận hành kỹ sư và quên phân biệt tính năng giữa HTTP API với REST API.</li>
  <li><strong>[1–2 năm] &quot;Đội em toàn viết Node.js. Có bạn đề xuất dùng <code>express-gateway</code> hoặc tự viết 50 dòng Express proxy làm API Gateway chính cho cả công ty. Bạn phản hồi sao?&quot;</strong>
    <br /><em>Câu trả lời mẫu:</em> Thứ nhất, bác bỏ ngay <code>express-gateway</code> vì kho mã chính thức đã thông báo ngừng duy trì — dùng nó tạo lỗ hổng không có bản vá (OWASP API8:2023). Thứ hai, giải thích tảng băng chìm dưới 50 dòng proxy tự viết: chỉ một lệnh đồng bộ nặng sẽ làm treo vòng lặp sự kiện kéo chậm mọi tuyến khác như <code>/health</code>, thiếu trần stream/timeout gây tràn RAM hoặc treo kết nối, header hop-by-hop bị rò xuống backend, và đếm hạn mức đa node phải tự viết logic nguyên tử với Redis. Đề xuất Mô hình Hai Tầng: dùng Kong 3.9 OSS hoặc Nginx ở Tầng 1 cho các việc biên tiêu chuẩn, còn Node.js đặt đúng sở trường ở Tầng 2 làm BFF mỏng hoặc cổng nghiệp vụ đặc thù (như bộ định tuyến AI/OCR có dự phòng và cầu dao).
    <br /><em>Câu hỏi đào sâu &quot;vì sao&quot;:</em> &quot;Câu trả lời của bạn có đổi không nếu cả công ty có 20 kỹ sư Java chạy toàn Spring Boot microservice và không có đội platform riêng?&quot;
    <br /><em>Lỗi trả lời hay gặp:</em> Hoặc cực đoan nói &quot;không bao giờ viết mã proxy trong Node.js&quot; (bỏ qua bài toán BFF rất hợp lý), hoặc chủ quan nghĩ &quot;middleware Express thay Kong trên production dễ ợt&quot;.</li>
  <li><strong>[3+ năm] &quot;Công ty đang chạy AWS REST API lưu lượng lớn và muốn chuyển sang Kong 3.9 OSS DB-less để giảm chi phí hằng tháng mà không làm vỡ app mobile. Hãy thiết kế lộ trình di cư.&quot;</strong>
    <br /><em>Câu trả lời mẫu:</em> Đi theo 4 bước chặt: (1) đóng băng và chuẩn hoá Hợp đồng biên di động (mã trạng thái, cắt tiền tố đường dẫn, CORS trên lỗi, header xác thực, <code>429</code> + <code>Retry-After</code>, <code>X-Correlation-ID</code>), đồng thời rút mọi mẫu biến đổi request/response VTL (Velocity Template Language) đặc thù AWS ra khỏi gateway về backend hoặc BFF mỏng trước; (2) viết bộ kiểm hợp đồng tự động xác nhận <code>driftCount=0</code> với Kong 3.9 OSS DB-less (kiểm trước xem có tính năng nào rơi vào danh sách plugin trả phí như <code>openid-connect</code> hay <code>mtls-auth</code> không); (3) dựng Kong chạy song song phía sau tầng định tuyến Cây Đa — kiểm định ở <code>0%</code> bằng header canary nội bộ và lưu lượng bóng cho tuyến đọc, rồi tăng dần <code>5% &rarr; 20% &rarr; 50% &rarr; 100%</code> trong khi so <code>p95</code> và tỉ lệ <code>5xx</code> theo từng route; (4) gắn chốt tự quay lui về <code>0%</code> khi <code>502</code>/<code>5xx</code> tăng và giữ cổng cũ ở trạng thái sẵn sàng cho tới khi chạy hết một chu kỳ kinh doanh trọn vẹn.
    <br /><em>Câu hỏi đào sâu &quot;vì sao&quot;:</em> &quot;Vì sao phải chuyển logic VTL ra khỏi gateway TRƯỚC khi dịch lưu lượng thay vì viết lại thành plugin Lua trên Kong?&quot;
    <br /><em>Lỗi trả lời hay gặp:</em> Dịch thẳng VTL sang Lua tự viết trên Kong (đổi khoá chặt vào AWS lấy tự khoá chặt vào Kong) hoặc đề xuất cắt mạng cuối tuần đổi DNS 100% kiểu Big Bang.</li>
</ol>

<p><strong>Bước tiếp theo:</strong> chốt chắc toàn bộ Chương 7 qua 8 câu tình huống ở <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-7-6-quiz">Kiểm tra Chương 7 (7.6)</a>, rồi bước vào các sự cố thật và gia cố bảo mật trong <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-8-1-diem-chet">Chương 8 (Bài 8.1 — Gateway là điểm chết duy nhất)</a> và <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-8-2-tan-cong">Bài 8.2 — Tấn công vào và xuyên qua gateway</a> (các chủ đề chuyên sâu về Ingress/Gateway API trên cụm container và cơ chế chịu lỗi phân tán sẽ học kỹ hơn ở khoá <a href="/courses/kubernetes">Kubernetes</a> và <a href="/courses/distributed-systems">Distributed Systems</a>).</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Chạy nguyên bản mã khởi đầu: <code>node chay/api-gateway-7-5-lab/01-starter-ch7-choose-gateway.mjs</code>. Xác nhận mã thoát <code>1</code>, điểm <code>LAB 7 STARTER SCORE: 1/10</code> và quan sát đủ cả 9 lỗi ở <code>C2</code>–<code>C10</code> (<code>forgedRoleSeen=superadmin</code>, vượt hạn mức <code>200,200,200,200</code>, <code>authorizerCalls=10</code>, <code>actuatorStatus=200 concurrentHealthMs=36ms</code>, <code>depBlocked=none</code>, <code>driftCount=4</code> và <code>afterStatus=502</code>).</li>
<li>Chép <code>01-starter-ch7-choose-gateway.mjs</code> sang tệp riêng của bạn rồi tự vá lần lượt 4 chặng: (a) chính sách biên chung + kho đếm đa node dùng chung (<code>C2–C3</code>), (b) trần payload <code>413</code>, timeout đồng bộ <code>504</code>, SpikeArrest + Authorizer Cache (<code>C4–C5</code>), (c) khoá <code>/actuator</code>, I/O phi chặn, xoá hop-by-hop, cấm <code>express-gateway</code> và cầu dao <code>401/403</code> trong <code>ocrBff</code> (<code>C6–C7</code>), và (d) <code>chooseGateway</code> 4 trục, <code>calculateTcoMonthly</code> 3 rổ, <code>PORTABLE_CONTRACT</code> dùng chung và Cây Đa tự quay lui khi <code>502</code> (<code>C8–C10</code>).</li>
<li>Chạy <code>node chay/api-gateway-7-5-lab/02-reference-ch7-choose-gateway.mjs</code> để xác nhận <code>10/10</code> (mã thoát <code>0</code>), sau đó chạy <code>node chay/api-gateway-7-5-lab/03-live-curl-audit.mjs</code> để soi kết quả <code>curl</code> thật qua đủ 4 trụ cột Chương 7.</li>
<li>Hoàn thành Mốc dự án 7 trong repo dự án xuyên suốt của bạn (<code>docs/adr-07-gateway-choice.md</code>, <code>docs/runbook-ch7-migration.md</code>, <code>scripts/tco-sensitivity.mjs</code>, <code>scripts/portable-contract-test.mjs</code>, bản nâng cấp <code>scripts/policy-check.mjs</code>, cập nhật <code>NOTES.md</code>) rồi gắn tag <code>milestone-7</code>.</li>
</ol>
<p><strong>Đạt khi:</strong> tệp starter bạn tự vá in <code>LAB 7 ... SCORE: 10/10</code> không còn dòng <code>[FAIL]</code> với mã thoát <code>0</code>; chạy <code>03-live-curl-audit.mjs</code> xác nhận <code>forgedRoleSeen:null</code>, đếm đa node trả <code>429</code> kèm <code>retry-after=60</code>, <code>504</code> kèm gợi ý bất đồng bộ, <code>authorizerCalls=1</code> cùng <code>spike-arrest</code>, <code>404</code> trên <code>/actuator/gateway/routes</code>, cầu dao OCR bỏ qua nhà cung cấp lỗi, thân JSON khớp hệt giữa <code>edgeA</code> và <code>awsGw</code>, và <code>rolledBack=true</code> sau lỗi <code>502</code>; đồng thời repo dự án đã có tag <code>milestone-7</code>.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">4-axis decision table (Bảng chọn 4 trục)</span><span class="v">Khung đánh giá gateway theo Quy mô, Đội ngũ, TCO 3 rổ và Khoá chặt nhà cung cấp kèm ngưỡng cụ thể làm đổi quyết định.</span></div>
  <div class="kv"><span class="k">3-bucket TCO (Tổng chi phí sở hữu 3 rổ)</span><span class="v">Chi phí thật hằng tháng cộng đủ tiền hạ tầng/request trực tiếp, bậc thang bản quyền ẩn (plugin/gói trả phí) và giờ công kỹ sư vận hành.</span></div>
  <div class="kv"><span class="k">Denial of Wallet (Tấn công đốt ví)</span><span class="v">Dạng tấn công tiêu thụ tài nguyên (OWASP API4:2023) lợi dụng API tính phí theo lượt và Authorizer không cache để thổi phồng hoá đơn cloud.</span></div>
  <div class="kv"><span class="k">SpikeArrest vs. Quota (Chặn bão tức thời so với Hạn mức gói)</span><span class="v">Cách Apigee tách riêng lớp làm mịn đợt tải đột biến trong vài giây (SpikeArrest) với lớp đếm hạn mức hợp đồng theo giờ/tháng (Quota).</span></div>
  <div class="kv"><span class="k">Two-Tier Gateway pattern (Mô hình Gateway Hai Tầng)</span><span class="v">Đặt cổng biên chuyên dụng (Kong/Nginx) ở Tầng 1 lo xác thực/rate limit và đặt BFF hoặc cổng nghiệp vụ mỏng (Node.js/Spring) ở Tầng 2 lo logic đặc thù.</span></div>
  <div class="kv"><span class="k">Hop-by-hop header (Header từng chặng kết nối)</span><span class="v">Header HTTP (như <code>connection</code>, <code>proxy-authorization</code>, <code>keep-alive</code>, <code>transfer-encoding</code>) chỉ có hiệu lực cho một chặng kết nối đơn lẻ (client &harr; gateway) nên proxy bắt buộc phải bóc bỏ trước khi chuyển tiếp xuống upstream.</span></div>
  <div class="kv"><span class="k">Portable Edge Contract (Hợp đồng biên di động)</span><span class="v">Bản đặc tả HTTP trung lập không gắn hãng (mã trạng thái, cắt tiền tố, CORS trên lỗi, lọc header vai trò, correlation ID) kiểm chứng chéo giữa hai gateway.</span></div>
  <div class="kv"><span class="k">Strangler Fig migration (Di cư kiểu Cây Đa)</span><span class="v">Chiến lược chuyển gateway từng bước chạy song song cũ–mới (0% header canary &rarr; 20% &rarr; 100%) kèm chốt tự quay lui khi 5xx tăng.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Cấu hình reverse proxy viết tay dễ tích tụ các lỗi bảo mật và đồng nhất âm thầm (rớt CORS trên <code>401</code>/<code>429</code>, rò header vai trò giả, quên xác thực ở tuyến anh em và vượt 2&times; hạn mức đa node) mà cổng plugin khai báo như Kong 3.9 OSS giải quyết có hệ thống.</li>
  <li>Gateway quản lý sẵn trên cloud xoá bỏ công vận hành máy chủ nhưng bắt buộc phải dựng hàng rào tại cửa: chốt trần payload (<code>413</code>), trần timeout đồng bộ (<code>504</code> + luồng bất đồng bộ), Authorizer Cache và SpikeArrest để đợt tải dồn không biến thành hoá đơn Denial of Wallet.</li>
  <li>Gateway trong stack (Spring Cloud Gateway) chỉ phù hợp đội thuần Java khi khoá kín <code>/actuator/*</code> nội bộ và giữ chuỗi filter phi chặn; với Node.js, tuyệt đối cấm gói <code>express-gateway</code> đã ngừng duy trì và đặt Node.js ở Tầng 2 BFF / cổng nghiệp vụ có cầu dao.</li>
  <li>Luôn bảo vệ lựa chọn gateway bằng ADR 1 trang theo 4 trục và bảng tính TCO 3 rổ (gồm cả giờ công kỹ sư lẫn bậc thang bản quyền), đi kèm một ngưỡng đo được khiến bạn đổi quyết định.</li>
  <li>Giữ lối thoát khỏi khoá chặt nhà cung cấp bằng cách không nhét logic nghiệp vụ vào gateway, chứng minh <code>driftCount=0</code> qua bộ kiểm Hợp đồng biên di động và di cư bằng Cây Đa có chốt tự quay lui khi <code>502</code> thay vì Big Bang.</li>
</ul>

<a class="link-card" href="https://developer.konghq.com/gateway/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Kong Gateway</span><span class="lc-sub">Tra cứu kiến trúc Kong Gateway, chế độ khai báo DB-less và kiểm ranh giới plugin mã nguồn mở so với bản trả phí.</span></span>
</a>
<a class="link-card" href="https://docs.aws.amazon.com/apigateway/latest/developerguide/welcome.html" target="_blank" rel="noopener">
  <span class="lc-ico">☁️</span>
  <span class="lc-body"><span class="lc-title">AWS API Gateway Developer Guide</span><span class="lc-sub">Tài liệu chính thức so sánh HTTP API với REST API, giới hạn Lambda Proxy, Usage Plans và cơ chế throttling.</span></span>
</a>
<a class="link-card" href="https://docs.cloud.google.com/apigee/docs" target="_blank" rel="noopener">
  <span class="lc-ico">🏢</span>
  <span class="lc-body"><span class="lc-title">Google Cloud Apigee Documentation</span><span class="lc-sub">Tham chiếu chính thức về API Product, Developer Portal, chính sách SpikeArrest so với Quota và quản trị vòng đời API.</span></span>
</a>
<a class="link-card" href="https://docs.spring.io/spring-cloud-gateway/reference/" target="_blank" rel="noopener">
  <span class="lc-ico">🍃</span>
  <span class="lc-body"><span class="lc-title">Spring Cloud Gateway Reference Documentation</span><span class="lc-sub">Hướng dẫn chính thức về hai starter WebFlux và WebMVC, Route Predicate, GlobalFilter và bảo vệ đường quản trị Actuator.</span></span>
</a>
<a class="link-card" href="https://api-security.owasp.org/editions/2023/en/0x11-t10" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">OWASP API Security Top 10 (2023)</span><span class="lc-sub">Đọc mục API2:2023 (Xác thực hỏng), API4:2023 (Tiêu thụ tài nguyên không giới hạn / Denial of Wallet) và API8:2023 (Cấu hình sai).</span></span>
</a>
<a class="link-card" href="https://engineering.fb.com/2021/10/05/networking-traffic/outage-details/" target="_blank" rel="noopener">
  <span class="lc-ico">🔥</span>
  <span class="lc-body"><span class="lc-title">Meta Engineering — Báo cáo sự cố 04/10/2021</span><span class="lc-sub">Bài kỹ thuật chính thức của Meta minh hoạ vì sao mọi thay đổi cấu hình biên cần cổng kiểm tự động và lối quay lui an toàn.</span></span>
</a>
</div>
`,
    },
    {
      title: "7.6 — Chapter 7 quiz|||7.6 — Kiểm tra Chương 7",
      slug: "api-gateway-7-6-quiz",
      type: "QUIZ",
      isFreePreview: true,
      description: "Tám câu tình huống tổng hợp Chương 7: kiến trúc Kong trên OpenResty/Nginx và cơ chế nạp DB-less so với Nginx thuần trên VPS nhỏ, bẫy kế thừa proxy_set_header/add_header và đếm cục bộ của nginx.conf viết tay, AWS REST API vs. HTTP API cùng bức tường payload/timeout của Lambda Proxy, Google Apigee SpikeArrest vs. Quota và phòng thủ Denial of Wallet, Spring Cloud Gateway WebFlux vs. WebMVC cùng lỗ hổng Actuator, lệnh cấm express-gateway và Mô hình Hai Tầng cho Node.js, bảng chọn 4 trục kèm TCO 3 rổ và phép thử độ nhạy, cùng chống tự khoá chặt và di cư Cây Đa.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 7 · Quiz</span>
<h2>Chapter 7 quiz: eight gateway-selection scenarios across Kong, Nginx, AWS API Gateway, Apigee, Spring Cloud Gateway, and Node.js</h2>
<p class="lead">Eight scenario-based questions covering every teaching lesson in Chapter 7, ordered from Kong on OpenResty/Nginx internals, DB-less reloads, and hand-rolled <code>nginx.conf</code> inheritance traps to AWS REST vs. HTTP API, Lambda Proxy hard walls, Google Apigee <code>SpikeArrest</code> vs. <code>Quota</code>, Denial of Wallet defense, Spring Cloud Gateway WebFlux vs. WebMVC and Actuator exposure, <code>express-gateway</code> end-of-life, the Node.js DIY iceberg and Two-Tier Pattern, four-axis TCO sensitivity checks, self-inflicted lock-in, and Strangler Fig migration. Time limit: 12 minutes — inspect every team profile, config snippet, cost driver, and failure mode carefully.</p>

<div class="callout ok"><p>Aim for <strong>7/8</strong> before moving to <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-8-1-diem-chet">Lesson 8.1 — The gateway as a single point of failure</a>. The three mistakes that derail real architecture reviews and backend System Design interviews: claiming &quot;open-source Kong OSS is always cheaper and lock-in-free&quot; (ignoring engineer HA/on-call hours, the Enterprise plugin cliff, and self-inflicted Lua/Admin-API lock-in); picking AWS HTTP API blindly for a B2B partner API that needs Usage Plans, Response Caching, or direct WAF (or forgetting that an uncached Lambda Authorizer still bills on every <code>401</code>); and deploying blocking JDBC calls in Spring Cloud Gateway WebFlux, an unmaintained <code>express-gateway</code>, or a 40-line DIY Node.js proxy on the public edge instead of the Two-Tier Pattern.</p></div>

<h3>Self-check before you start</h3>
<p>Check these six items honestly before starting the timer. If any line feels fuzzy, spend two minutes reviewing the linked lesson first:</p>
<ul>
  <li>I know that Kong runs on top of Nginx C + OpenResty + LuaJIT (not a separate C proxy from scratch), why a single 6 GB VPS monolith like <code>cuongthai.com</code> stays on plain Nginx, why <code>kong:3.9</code> DB-less swaps routing tables atomically via <code>POST /config</code> without spawning new worker generations like <code>nginx -s reload</code>, and why DB-less Admin API <code>:8001</code> is read-only for individual key edits (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-7-1-kong-vs-nginx">Lesson 7.1</a>).</li>
  <li>I can spot the three classic traps of a hand-rolled <code>nginx.conf</code> gateway — <code>proxy_set_header</code> inheritance reset letting forged <code>X-User-Role</code> headers reach backends, <code>add_header</code> without <code>always</code> dropping CORS on <code>401</code>/<code>429</code>, and per-node local RAM <code>limit_req_zone</code> overshooting 2&times; across two nodes while defaulting to <code>503</code> instead of RFC 6585 <code>429</code> + standard HTTP <code>Retry-After</code> and Kong <code>rate-limiting</code> <code>RateLimit-*</code> (<code>RateLimit-Limit</code>, <code>RateLimit-Remaining</code>, <code>RateLimit-Reset</code>) headers — and fix them cleanly with <code>kong:3.9</code> OSS plugins (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-7-1-kong-vs-nginx">Lesson 7.1</a>).</li>
  <li>I can separate AWS API Gateway <strong>REST API (v1)</strong> (Usage Plans + API Keys, built-in Response Caching, Request Validation, VTL, direct AWS WAF, Private API) from <strong>HTTP API (v2)</strong> (lower-cost JWT + Lambda/ECS routing), and work around the synchronous Lambda Proxy hard walls (10 MB / 6 MB payload cap via S3/R2 Pre-signed URLs; ~29–30 s integration timeout via <code>202 Accepted</code> async workers) (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-7-2-cloud">Lesson 7.2</a>).</li>
  <li>I know when Google Apigee wins (full B2B API lifecycle: API Products, Developer Portal, Monetization, Analytics), why <code>Quota</code> alone cannot stop a 5-second burst without <code>SpikeArrest</code>, and how to stop OWASP <code>API4:2023</code> Denial of Wallet attacks (stage throttling, Authorizer caching, WAF, and hard spend caps) (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-7-2-cloud">Lesson 7.2</a>).</li>
  <li>I can choose between Spring Cloud Gateway <code>spring-cloud-starter-gateway-server-webflux</code> (Netty — strictly non-blocking, never call JDBC/<code>RestTemplate</code> in a <code>GlobalFilter</code>) and <code>spring-cloud-starter-gateway-server-webmvc</code> (Servlet/Tomcat, compatible with Java 21 Virtual Threads), keep <code>/actuator/gateway/routes</code> off the public edge, reject the unmaintained <code>express-gateway</code>, and split edge infrastructure from custom Node.js BFF/domain routers using the Two-Tier Pattern (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-7-3-spring-node">Lesson 7.3</a>).</li>
  <li>I can defend a gateway pick across all four axes (Scale, Team, three-bucket TCO with a traffic sensitivity check, and Vendor Lock-in spectrum), avoid Resume-Driven Development and self-inflicted open-source lock-in, verify a Portable Edge Contract across old and new gateways, and migrate safely via Strangler Fig instead of a Big Bang DNS cutover (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-7-4-bang-chon">Lesson 7.4</a> &amp; <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-7-5-lab">Lab 7</a>).</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap — the two groups of questions learners miss most often in Chapter 7.</strong> First, binary thinking on cost and lock-in: learners either treat self-hosted <code>kong:3.9</code> OSS as &quot;free and lock-in-free&quot; (forgetting HA/Redis/engineer hours, the paid plugin boundary for <code>openid-connect</code>/<code>canary</code>/<code>mtls-auth</code>, and self-inflicted lock-in when teams write thousands of lines of custom Lua or edit routes live without Git) OR treat AWS HTTP API as &quot;always cheaper&quot; without checking whether B2B requirements (Usage Plans/WAF) force an upgrade to AWS REST API (<code>$3.50/1M</code>) at <code>200M req/month</code> or whether higher HTTP API volume (<code>~320M–400M+ req/month</code>) plus data-transfer/Authorizer charges flip the break-even curve. Second, mixing up where custom code belongs: blocking JDBC inside Spring Cloud Gateway WebFlux starves the entire gateway, unmaintained <code>express-gateway</code> is an OWASP <code>API8:2023</code> security hole, and a 40-line Node.js DIY proxy collapses under streaming uploads, timeouts, header scrubbing, and multi-node counting — custom code belongs in Tier-2 BFF/domain routers behind a hardened edge gateway.</p></div>

<h3>Chapter 7 map at a glance</h3>
<p>Review the five-step decision flow from comparing engines to migrating safely — the eight quiz questions follow this exact order:</p>
<div class="lz-flow">
  <div class="lz-step">
    <span class="lz-k">7.1 · Kong vs. Nginx</span>
    <span class="lz-t">OpenResty internals &amp; config traps</span>
    <span class="lz-d">Plain Nginx wins on a single-VPS monolith; Kong 3.9 OSS adds declarative plugins, atomic DB-less <code>POST /config</code> reloads, and Redis counting without <code>proxy_set_header</code>/<code>add_header</code> reset traps.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">7.2 · AWS &amp; Apigee</span>
    <span class="lz-t">Managed engines, hard walls &amp; wallets</span>
    <span class="lz-d">Match HTTP API vs. REST API honestly; bypass Lambda 10 MB/6 MB and ~29–30 s limits with Pre-signed URLs and async queues; pair Apigee <code>SpikeArrest</code> + <code>Quota</code> and guard against Denial of Wallet.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">7.3 · Spring &amp; Node.js</span>
    <span class="lz-t">In-stack gateways vs. the Two-Tier Pattern</span>
    <span class="lz-d">Pick WebFlux (strictly non-blocking) vs. WebMVC for all-Java teams and lock <code>/actuator</code>; ban unmaintained <code>express-gateway</code>; keep Node.js for Tier-2 BFF/domain logic behind a hardened edge gateway.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">7.4 · 4-Axis Table</span>
    <span class="lz-t">TCO 3 buckets &amp; Strangler Fig exit</span>
    <span class="lz-d">Score Scale, Team, 3-bucket TCO (+ 100&times; sensitivity check), and Lock-in spectrum; enforce a Portable Edge Contract in Git and migrate via Strangler Fig with instant rollback instead of Big Bang DNS swaps.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">7.5 · Lab 7 &amp; M7</span>
    <span class="lz-t">Audit, score, contract &amp; ADR</span>
    <span class="lz-d">Turn the criteria into runnable verification tests (zero contract drift, automated <code>502</code> rollback, CI ban on dead packages) and a one-page ADR you can defend in an interview.</span>
  </div>
</div>

<h3>Decision cheat-sheet: five gateway options and where each wins</h3>
<p>Keep these five clear boundaries sharp before starting the timer — several quiz traps swap one option into another&apos;s sweet spot:</p>
<div class="lz-map">
  <div class="lz-node">
    <span class="lz-badge">1</span>
    <div class="lz-nbody">
      <div class="lz-ntitle">Plain Nginx</div>
      <div class="lz-nsub">Best for 1 VPS / monolith or simple reverse proxy (<code>cuongthai.com</code>). Minimal RAM and lowest latency, but hand-rolling multi-node API rate limits, key lifecycle, and RFC 6585 <code>429</code> + HTTP <code>Retry-After</code> / <code>RateLimit-*</code> responses turns fragile fast.</div>
    </div>
  </div>
  <div class="lz-node">
    <span class="lz-badge">2</span>
    <div class="lz-nbody">
      <div class="lz-ntitle"><code>kong:3.9</code> OSS (DB-less + GitOps)</div>
      <div class="lz-nsub">Best for polyglot microservices (Node.js + Spring Boot + Python) with predictable infra cost and portable YAML in Git — watch the Enterprise plugin cliff (<code>openid-connect</code>, <code>canary</code>, <code>mtls-auth</code>) and budget for HA/Redis ops.</div>
    </div>
  </div>
  <div class="lz-node">
    <span class="lz-badge">3</span>
    <div class="lz-nbody">
      <div class="lz-ntitle">AWS API Gateway (HTTP API vs. REST API)</div>
      <div class="lz-nsub">Best for serverless AWS/Lambda teams with 0 Ops and spiky traffic — pick REST API for Usage Plans, Response Caching, or direct WAF, respect 10 MB/6 MB and ~29–30 s walls, and guard against Denial of Wallet.</div>
    </div>
  </div>
  <div class="lz-node">
    <span class="lz-badge">4</span>
    <div class="lz-nbody">
      <div class="lz-ntitle">Google Apigee (X / hybrid)</div>
      <div class="lz-nsub">Best for large enterprises managing hundreds of external B2B partners who need API Products, a Developer Portal, Monetization, Analytics, and paired <code>SpikeArrest</code> + <code>Quota</code> policies.</div>
    </div>
  </div>
  <div class="lz-node">
    <span class="lz-badge">5</span>
    <div class="lz-nbody">
      <div class="lz-ntitle">Spring Cloud Gateway &amp; Node.js Tier-2 BFF</div>
      <div class="lz-nsub">Spring Cloud Gateway fits 100% Java/Spring teams (WebFlux non-blocking or WebMVC + Virtual Threads, Actuator locked private). Never use <code>express-gateway</code>; place custom Node.js routers (BFF / LLM failover) in Tier 2 behind an edge gateway.</div>
    </div>
  </div>
</div>

<p>Once you score 7/8 or higher, move straight to <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-8-1-diem-chet">Lesson 8.1 — The gateway as a single point of failure</a> to harden availability, survive bad config pushes, and defend the gateway against real-world attacks.</p>

<a class="link-card" href="https://developer.konghq.com/gateway/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Kong Gateway — Official Documentation</span><span class="lc-sub">Reference for Kong Gateway architecture on Nginx/OpenResty, DB-less declarative YAML, and plugin availability across open-source and licensed editions.</span></span>
</a>
<a class="link-card" href="https://docs.aws.amazon.com/apigateway/latest/developerguide/welcome.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">AWS API Gateway — Developer Guide</span><span class="lc-sub">Official comparison of HTTP APIs vs. REST APIs, Lambda Proxy Integration limits, Usage Plans, caching, and request throttling.</span></span>
</a>
<a class="link-card" href="https://docs.cloud.google.com/apigee/docs" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Google Cloud Apigee — Documentation</span><span class="lc-sub">Official guide to Apigee X and hybrid, API Products, Developer Portals, Monetization, and SpikeArrest vs. Quota policies.</span></span>
</a>
<a class="link-card" href="https://docs.spring.io/spring-cloud-gateway/reference/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Spring Cloud Gateway — Reference Documentation</span><span class="lc-sub">Official guide to WebFlux and WebMVC starters, Route Predicates, GlobalFilters, GatewayFilters, and securing Gateway Actuator endpoints.</span></span>
</a>
<a class="link-card" href="https://api-security.owasp.org/editions/2023/en/0x11-t10" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">OWASP API Security Top 10 (2023)</span><span class="lc-sub">Security baseline behind API2 (Broken Authentication), API4 (Unrestricted Resource Consumption / Denial of Wallet), and API8 (Security Misconfiguration).</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 7 · Kiểm tra</span>
<h2>Kiểm tra Chương 7: tám tình huống chọn gateway giữa Kong, Nginx, AWS API Gateway, Apigee, Spring Cloud Gateway và Node.js</h2>
<p class="lead">Tám câu trắc nghiệm tình huống phủ trọn mọi bài dạy của Chương 7, đi đúng thứ tự từ kiến trúc Kong trên OpenResty/Nginx, cơ chế nạp lại DB-less và bẫy kế thừa khi tự viết <code>nginx.conf</code> tới AWS REST API vs. HTTP API, các bức tường cứng của Lambda Proxy, Google Apigee <code>SpikeArrest</code> vs. <code>Quota</code>, phòng thủ tấn công đốt ví (Denial of Wallet), Spring Cloud Gateway WebFlux vs. WebMVC và lỗi hở Actuator, <code>express-gateway</code> đã ngừng duy trì, tảng băng chìm của Node.js tự viết cùng Mô hình Hai Tầng (Two-Tier Pattern), bảng chọn 4 trục kèm phép thử độ nhạy TCO, tự khoá chặt (self-inflicted lock-in) và di cư Cây Đa (Strangler Fig). Thời gian làm bài 12 phút — hãy soi kỹ hồ sơ đội ngũ, cấu hình, nguồn phát sinh chi phí và cơ chế hỏng trước khi chọn.</p>

<div class="callout ok"><p>Mục tiêu đạt <strong>7/8</strong> trước khi bước sang <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-8-1-diem-chet">Bài 8.1 — Gateway là điểm chết duy nhất</a>. Ba sai lầm dễ làm trượt buổi duyệt kiến trúc thật và mất điểm phỏng vấn System Design nhất: khẳng định &quot;Kong OSS mã nguồn mở lúc nào cũng rẻ nhất và không bao giờ bị khoá chặt&quot; (quên giờ công kỹ sư trực HA/Redis, bậc thang plugin trả phí Enterprise và tự khoá chặt bằng hàng nghìn dòng Lua hay sửa tay Admin API); chọn mù AWS HTTP API cho API đối tác B2B cần Usage Plan, Response Caching hay WAF trực tiếp (hoặc tưởng Lambda Authorizer không bật cache trả <code>401</code> thì không tốn tiền); và gọi JDBC chặn luồng trong Spring Cloud Gateway WebFlux, cài <code>express-gateway</code> đã ngừng bảo trì hay đưa bản proxy Node.js tự viết 40 dòng ra biên công khai thay vì dùng Mô hình Hai Tầng.</p></div>

<h3>Tự kiểm trước khi làm</h3>
<p>Đọc nhanh sáu gạch đầu dòng dưới đây trước khi bấm giờ. Dòng nào bạn thấy còn lơ mơ thì mở lại bài tương ứng xem 2 phút rồi hãy làm:</p>
<ul>
  <li>Tôi hiểu Kong chạy ngay trên nhân Nginx C + OpenResty + LuaJIT (không phải viết proxy C mới từ đầu), giải thích được vì sao một VPS 6 GB monolith như <code>cuongthai.com</code> nên giữ Nginx thuần, vì sao <code>kong:3.9</code> DB-less tráo bảng route nguyên tử trong RAM qua <code>POST /config</code> mà không đẻ thế hệ worker mới như <code>nginx -s reload</code>, và vì sao Admin API <code>:8001</code> ở chế độ DB-less chỉ đọc không cho xoá lẻ từng khoá (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-7-1-kong-vs-nginx">Bài 7.1</a>).</li>
  <li>Tôi bắt đúng ba cái bẫy kinh điển của <code>nginx.conf</code> viết tay làm API gateway — luật đặt lại kế thừa (inheritance reset) của <code>proxy_set_header</code> làm lọt <code>X-User-Role</code> giả, <code>add_header</code> thiếu <code>always</code> làm rơi CORS trên <code>401</code>/<code>429</code>, và <code>limit_req_zone</code> đếm trên RAM cục bộ bị vượt 2&times; trên 2 node và mặc định trả <code>503</code> thay vì mã <code>429</code> (RFC 6585) + header HTTP <code>Retry-After</code> cùng bộ <code>RateLimit-*</code> (<code>RateLimit-Limit</code>, <code>RateLimit-Remaining</code>, <code>RateLimit-Reset</code>) của plugin <code>rate-limiting</code> trên Kong — và biết cách xử lý gọn bằng bộ plugin của <code>kong:3.9</code> OSS (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-7-1-kong-vs-nginx">Bài 7.1</a>).</li>
  <li>Tôi tách rạch ròi <strong>REST API (v1)</strong> của AWS API Gateway (Usage Plan + API Key, Response Caching tích hợp, Request Validation, VTL, gắn AWS WAF trực tiếp, Private API) với <strong>HTTP API (v2)</strong> (nhẹ, rẻ hơn cho JWT + Lambda/ECS), và biết vượt hai bức tường cứng của Lambda Proxy đồng bộ (trần payload 10 MB / 6 MB bằng Pre-signed URL lên S3/R2; trần timeout ~29–30 giây bằng luồng bất đồng bộ <code>202 Accepted</code> + hàng đợi/worker) (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-7-2-cloud">Bài 7.2</a>).</li>
  <li>Tôi biết khi nào Google Apigee thắng (quản trị trọn vòng đời API B2B: API Product, Developer Portal, Monetization, Analytics), vì sao chỉ dùng <code>Quota</code> không cản nổi cú xả bão trong 5 giây nếu thiếu <code>SpikeArrest</code>, và cách chặn tấn công đốt ví Denial of Wallet theo OWASP <code>API4:2023</code> (stage throttling, cache Authorizer, WAF và chốt trần chi phí cứng) (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-7-2-cloud">Bài 7.2</a>).</li>
  <li>Tôi phân biệt được hai starter của Spring Cloud Gateway là <code>spring-cloud-starter-gateway-server-webflux</code> (Netty phi chặn — tuyệt đối không gọi JDBC/<code>RestTemplate</code> trong <code>GlobalFilter</code>) và <code>spring-cloud-starter-gateway-server-webmvc</code> (Servlet/Tomcat, hợp Java 21 Virtual Threads), khoá chặt <code>/actuator/gateway/routes</code> khỏi cổng công khai, loại ngay <code>express-gateway</code> đã ngừng bảo trì, và tách rạch ròi tầng biên hạ tầng với tầng BFF/cổng nghiệp vụ Node.js theo Mô hình Hai Tầng (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-7-3-spring-node">Bài 7.3</a>).</li>
  <li>Tôi bảo vệ được quyết định chọn gateway trên đủ 4 trục (Quy mô — Scale, Đội ngũ — Team, Tổng chi phí sở hữu — TCO 3 rổ kèm phép thử độ nhạy lưu lượng, và phổ Khoá chặt nhà cung cấp — Vendor Lock-in), tránh bệnh chọn công nghệ để đẹp CV (Resume-Driven Development) và tự khoá chặt với mã nguồn mở, kiểm chứng Hợp đồng biên di động (Portable Edge Contract) giữa cổng cũ và mới, và di cư bằng Cây Đa (Strangler Fig) thay vì cắt DNS Big Bang (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-7-4-bang-chon">Bài 7.4</a> &amp; <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-7-5-lab">Lab 7</a>).</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — hai nhóm câu người học Chương 7 hay chọn nhầm nhất.</strong> Thứ nhất, tư duy trắng–đen về chi phí và khoá chặt: nhiều người coi <code>kong:3.9</code> OSS tự nuôi là &quot;miễn phí hoàn toàn và miễn nhiễm khoá chặt&quot; (quên giờ công kỹ sư trực HA/Redis, bậc thang bản quyền Enterprise cho <code>openid-connect</code>/<code>canary</code>/<code>mtls-auth</code>, và bẫy tự khoá chặt khi viết hàng nghìn dòng Lua nghiệp vụ hay sửa tay Admin API không qua Git) HOẶC coi AWS HTTP API là &quot;lúc nào cũng rẻ nhất&quot; mà không kiểm xem nhu cầu B2B (Usage Plan/WAF) có ép nâng cấp lên AWS REST API (<code>$3.50/1M</code>) ở mốc <code>200M req/tháng</code> hay lưu lượng HTTP API cao hơn (<code>~320M–400M+ req/tháng</code>) kèm phí data transfer/Authorizer có lật ngược điểm hoà vốn không. Thứ hai, đặt nhầm vị trí của mã tự viết: gọi JDBC chặn luồng trong Spring Cloud Gateway WebFlux làm treo cả cổng, cài <code>express-gateway</code> đã ngừng bảo trì là lỗ hổng OWASP <code>API8:2023</code>, và bản proxy Node.js tự viết 40 dòng sẽ gãy ngay trước upload lớn, timeout, lọc header và đếm đa node — mã tự viết phải nằm ở Tầng 2 (BFF/cổng nghiệp vụ) sau một cổng biên đã gia cố.</p></div>

<h3>Ôn nhanh mạch Chương 7</h3>
<p>Nhìn lại năm chặng từ mổ xẻ từng cỗ máy gateway tới di cư an toàn của Chương 7 — tám câu kiểm tra sẽ đi lần lượt theo đúng mạch này:</p>
<div class="lz-flow">
  <div class="lz-step">
    <span class="lz-k">7.1 · Kong vs. Nginx</span>
    <span class="lz-t">Nhân OpenResty &amp; bẫy tự viết config</span>
    <span class="lz-d">Nginx thuần thắng trên VPS monolith đơn giản; Kong 3.9 OSS bổ sung plugin khai báo, nạp nguyên tử DB-less <code>POST /config</code> và đếm Redis mà không dính bẫy đặt lại kế thừa <code>proxy_set_header</code>/<code>add_header</code>.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">7.2 · AWS &amp; Apigee</span>
    <span class="lz-t">Cổng cloud, bức tường cứng &amp; đốt ví</span>
    <span class="lz-d">Khớp đúng HTTP API vs. REST API; né trần Lambda 10 MB/6 MB và ~29–30 giây bằng Pre-signed URL và hàng đợi bất đồng bộ; đi cặp Apigee <code>SpikeArrest</code> + <code>Quota</code> và chặn tấn công đốt ví.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">7.3 · Spring &amp; Node.js</span>
    <span class="lz-t">Cổng trong stack vs. Mô hình Hai Tầng</span>
    <span class="lz-d">Chọn WebFlux (phi chặn tuyệt đối) vs. WebMVC cho đội thuần Java và khoá <code>/actuator</code>; cấm <code>express-gateway</code> đã ngừng; đặt Node.js ở Tầng 2 làm BFF/cổng nghiệp vụ sau cổng biên chuyên dụng.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">7.4 · Bảng chọn 4 trục</span>
    <span class="lz-t">TCO 3 rổ &amp; lối thoát Cây Đa</span>
    <span class="lz-d">Chấm Quy mô, Đội ngũ, TCO 3 rổ (+ phép thử độ nhạy 100&times;) và phổ Khoá chặt; chốt Hợp đồng biên di động trong Git và di cư theo Cây Đa có tự quay lui thay vì cắt DNS Big Bang.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">7.5 · Lab 7 &amp; Mốc 7</span>
    <span class="lz-t">Kiểm định, chấm điểm, hợp đồng &amp; ADR</span>
    <span class="lz-d">Biến mọi tiêu chí thành bài kiểm chạy thật (0 điểm lệch hợp đồng, tự quay lui khi <code>502</code>, CI cấm gói đã ngừng) và viết bản ADR 1 trang bảo vệ được trước hội đồng phỏng vấn.</span>
  </div>
</div>

<h3>Bảng nhớ nhanh 5 lựa chọn gateway và ranh giới của từng công cụ</h3>
<p>Chốt chắc năm vị trí đúng sở trường này trước khi bấm giờ — nhiều câu bẫy cố tình đặt sai công cụ vào sai hoàn cảnh:</p>
<div class="lz-map">
  <div class="lz-node">
    <span class="lz-badge">1</span>
    <div class="lz-nbody">
      <div class="lz-ntitle">Nginx thuần</div>
      <div class="lz-nsub">Thắng ở 1 VPS / monolith hoặc reverse proxy gọn nhẹ (<code>cuongthai.com</code>). Ít RAM nhất và độ trễ thấp nhất, nhưng tự chế đếm lượt đa node, vòng đời API key và phản hồi <code>429</code> (RFC 6585) kèm header HTTP <code>Retry-After</code> / <code>RateLimit-*</code> sẽ nhanh chóng trở nên mong manh.</div>
    </div>
  </div>
  <div class="lz-node">
    <span class="lz-badge">2</span>
    <div class="lz-nbody">
      <div class="lz-ntitle"><code>kong:3.9</code> OSS (DB-less + GitOps)</div>
      <div class="lz-nsub">Thắng ở hệ microservice đa ngôn ngữ (Node.js + Spring Boot + Python) cần chi phí hạ tầng dễ đoán và tệp YAML di động trong Git — lưu ý bậc thang plugin Enterprise (<code>openid-connect</code>, <code>canary</code>, <code>mtls-auth</code>) và tính đủ giờ công HA/Redis.</div>
    </div>
  </div>
  <div class="lz-node">
    <span class="lz-badge">3</span>
    <div class="lz-nbody">
      <div class="lz-ntitle">AWS API Gateway (HTTP API vs. REST API)</div>
      <div class="lz-nsub">Thắng ở đội serverless AWS/Lambda 0 Ops và lưu lượng giật cục — chọn REST API khi cần Usage Plan, Response Caching hay WAF trực tiếp, tôn trọng bức tường 10 MB/6 MB và ~29–30 giây, và khoá chặt chống đốt ví.</div>
    </div>
  </div>
  <div class="lz-node">
    <span class="lz-badge">4</span>
    <div class="lz-nbody">
      <div class="lz-ntitle">Google Apigee (X / hybrid)</div>
      <div class="lz-nsub">Thắng ở doanh nghiệp lớn quản trị hàng trăm đối tác B2B bên ngoài cần API Product, Developer Portal, Monetization, Analytics và bộ đôi chính sách <code>SpikeArrest</code> + <code>Quota</code>.</div>
    </div>
  </div>
  <div class="lz-node">
    <span class="lz-badge">5</span>
    <div class="lz-nbody">
      <div class="lz-ntitle">Spring Cloud Gateway &amp; BFF Node.js Tầng 2</div>
      <div class="lz-nsub">Spring Cloud Gateway hợp đội 100% Java/Spring (WebFlux phi chặn hoặc WebMVC + Virtual Threads, Actuator khoá nội bộ). Cấm dùng <code>express-gateway</code>; đặt cổng Node.js tự viết (BFF / dự phòng LLM) ở Tầng 2 phía sau cổng biên.</div>
    </div>
  </div>
</div>

<p>Làm xong và đạt từ 7/8 trở lên, bạn sẵn sàng bước thẳng sang <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-8-1-diem-chet">Bài 8.1 — Gateway là điểm chết duy nhất</a> để học cách dựng độ sẵn sàng cao, chống cấu hình sai lan toàn hệ và phòng thủ trước các mũi tấn công thực tế.</p>

<a class="link-card" href="https://developer.konghq.com/gateway/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Kong Gateway — Tài liệu chính thức</span><span class="lc-sub">Tài liệu tham chiếu về kiến trúc Kong trên Nginx/OpenResty, chế độ YAML khai báo DB-less và ranh giới plugin giữa bản mã nguồn mở và bản thương mại.</span></span>
</a>
<a class="link-card" href="https://docs.aws.amazon.com/apigateway/latest/developerguide/welcome.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">AWS API Gateway — Hướng dẫn nhà phát triển</span><span class="lc-sub">Bảng đối chiếu chính thức giữa HTTP API và REST API, giới hạn Lambda Proxy Integration, Usage Plan, cache phản hồi và cơ chế throttling.</span></span>
</a>
<a class="link-card" href="https://docs.cloud.google.com/apigee/docs" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Google Cloud Apigee — Tài liệu chính thức</span><span class="lc-sub">Hướng dẫn về Apigee X và hybrid, quản trị API Product, Developer Portal, Monetization và cặp chính sách SpikeArrest so với Quota.</span></span>
</a>
<a class="link-card" href="https://docs.spring.io/spring-cloud-gateway/reference/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Spring Cloud Gateway — Tài liệu tham chiếu</span><span class="lc-sub">Tài liệu chính thức về hai starter WebFlux và WebMVC, Route Predicate, GlobalFilter, GatewayFilter và bảo mật các endpoint Gateway Actuator.</span></span>
</a>
<a class="link-card" href="https://api-security.owasp.org/editions/2023/en/0x11-t10" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">OWASP API Security Top 10 (2023)</span><span class="lc-sub">Chuẩn bảo mật phía sau nhóm lỗi API2 (xác thực hỏng), API4 (tiêu thụ tài nguyên không kiểm soát / đốt ví) và API8 (cấu hình sai bảo mật).</span></span>
</a>
</div>
`,
      quiz: {
        "timeLimitSeconds": 720,
        "questions": [
          {
            "question": "Two engineers debate Kong vs. plain Nginx for two real workloads: (1) Workload A is a single 6 GB RAM VPS running 1 Next.js frontend and 1 Express backend (like cuongthai.com), where one engineer proposes installing Kong + PostgreSQL so the site looks 'enterprise-ready'; (2) Workload B runs 6 microservices with long-lived WebSocket/SSE streams behind kong:3.9 OSS in DB-less mode (KONG_DATABASE=off), and the team asks whether updating routes forces nginx -s reload (spawning extra worker generations in RAM) and whether Ops can revoke a single leaked API key via DELETE on Admin API port 8001. Which statement is accurate?|||Hai kỹ sư tranh luận giữa Kong và Nginx thuần cho hai hệ thống thật: (1) Hệ A là một VPS 6 GB RAM chạy 1 frontend Next.js và 1 backend Express (giống cuongthai.com), nơi một người đề xuất cài Kong + PostgreSQL cho 'chuẩn doanh nghiệp'; (2) Hệ B chạy 6 microservice kèm kết nối WebSocket/SSE giữ lâu sau kong:3.9 OSS chế độ DB-less (KONG_DATABASE=off), và đội hỏi liệu đổi route có bắt buộc chạy nginx -s reload (đẻ thêm thế hệ worker tốn RAM) không và Ops có thể gọi DELETE lên Admin API cổng 8001 để thu hồi lẻ một API key bị lộ không. Nhận định nào chính xác?",
            "options": [
              "Kong is rewritten from scratch in Go to replace Nginx completely, so Workload A saves RAM by swapping Nginx for Kong + PostgreSQL, and Workload B's DB-less Admin API :8001 accepts individual DELETE requests to revoke one leaked API key directly in memory|||Kong được viết lại hoàn toàn bằng Go để thay thế nhân Nginx, nên Hệ A tiết kiệm RAM hơn khi đổi Nginx sang Kong + PostgreSQL, và Admin API :8001 ở chế độ DB-less của Hệ B cho phép gọi DELETE lẻ để thu hồi trực tiếp một API key bị lộ trong bộ nhớ",
              "Kong runs on Nginx + OpenResty/LuaJIT, so Workload A should stay on plain Nginx; on Workload B, DB-less swaps routes atomically via POST /config without nginx -s reload worker stacking, and :8001 is read-only for single deletes (push updated kong.yml)|||Kong chạy trên Nginx + OpenResty/LuaJIT nên Hệ A giữ Nginx thuần; ở Hệ B, DB-less tráo route nguyên tử qua POST /config không đẻ chồng worker như nginx -s reload, và :8001 chỉ đọc với lệnh xoá lẻ (phải nạp lại kong.yml mới)",
              "Plain Nginx cannot proxy Next.js and Express together on one 6 GB VPS, so Workload A requires Kong DB-less; meanwhile, Workload B's kong:3.9 DB-less still runs nginx -s reload on every POST /config, dropping all active WebSocket/SSE streams immediately|||Nginx thuần không thể proxy cùng lúc Next.js và Express trên một VPS 6 GB nên Hệ A bắt buộc cài Kong DB-less; trong khi đó kong:3.9 DB-less của Hệ B vẫn gọi nginx -s reload sau mỗi lần POST /config làm ngắt ngay mọi luồng WebSocket/SSE đang mở",
              "Both Workload A and Workload B must run Kong in PostgreSQL mode because DB-less cannot load key-auth or rate-limiting plugins at all, and adding a dedicated PostgreSQL instance for Kong consumes negligible extra RAM on a 6 GB VPS|||Cả Hệ A lẫn Hệ B đều phải chạy Kong ở chế độ PostgreSQL vì chế độ DB-less không thể nạp được các plugin key-auth hay rate-limiting, và chạy thêm một cụm PostgreSQL riêng cho Kong chỉ tốn lượng RAM không đáng kể trên VPS 6 GB"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "B is right: (1) Under the hood, Kong IS Nginx C + OpenResty + LuaJIT (not a Go rewrite as in A). On a single 6 GB VPS monolith with one Express backend (like cuongthai.com, where plain Nginx handles Next.js + Express cleanly — making C wrong), adding Kong + PostgreSQL burns extra RAM and operational complexity for features the monolith does not need (and PostgreSQL definitely consumes RAM, making D wrong). (2) Unlike plain nginx -s reload — which forks a new generation of workers while old workers linger in RAM until long-lived WebSocket/SSE connections drain — Kong DB-less updates routes and consumers atomically in memory via POST /config (making C wrong). Crucially, in DB-less mode Admin API :8001 is read-only EXCEPT POST /config: you CANNOT send DELETE for a single API key (making A wrong); instead, remove the key in Git and push the full declarative kong.yml (e.g., via deck gateway sync or POST /config). Note also that DB-less supports key-auth and rate-limiting (policy: local or redis — only policy: cluster requires a DB, making D doubly wrong). A is the most tempting trap because many engineers assume DB-less still lets Admin API mutate individual consumers/keys in memory.|||B đúng: (1) Dưới nắp ca-pô, Kong CHÍNH LÀ nhân Nginx C + OpenResty + LuaJIT (không phải viết lại bằng Go như A). Trên một VPS 6 GB chạy monolith gồm 1 backend Express (giống cuongthai.com, nơi Nginx thuần proxy cả Next.js lẫn Express gọn nhẹ — khiến C sai), cài thêm Kong + PostgreSQL vừa tốn RAM vừa tăng gánh vận hành cho những tính năng chưa cần (và PostgreSQL chắc chắn tốn RAM, khiến D sai). (2) Khác với nginx -s reload phải đẻ thế hệ worker mới trong khi worker cũ còn kẹt lại RAM chờ kết nối WebSocket/SSE dài đóng hẳn, Kong DB-less tráo bảng định tuyến và consumer nguyên tử trong RAM qua POST /config (khiến C sai). Quan trọng hơn, ở chế độ DB-less thì Admin API :8001 chỉ đọc NGOẠI TRỪ POST /config: bạn KHÔNG gọi DELETE xoá lẻ một API key được (khiến A sai), mà phải gỡ khoá đó trong Git rồi đẩy nguyên tệp kong.yml khai báo (qua deck gateway sync hoặc POST /config). Ngoài ra DB-less vẫn chạy bình thường key-auth và rate-limiting (policy: local hoặc redis — chỉ policy: cluster mới cần CSDL, khiến D sai kép). A là bẫy dễ nhầm nhất vì nhiều người tưởng chế độ DB-less vẫn cho Admin API thêm/xoá lẻ từng consumer và API key trong RAM."
          },
          {
            "question": "A team builds a hand-rolled API gateway in nginx.conf for four LabFlow services instead of using kong:3.9 OSS. Three production bugs appear right away: (1) adding proxy_set_header X-Trace-Id $request_id; inside location /api/bookings silently wipes the outer server-block proxy_set_header X-User-Role \"\";, allowing an attacker to forge X-User-Role: superadmin straight into the backend; (2) adding add_header Access-Control-Allow-Origin ...; without always makes browsers show a confusing CORS error whenever the gateway rejects a request with 401 or 429; (3) running 2 Nginx nodes behind a load balancer with limit_req_zone (local memory) lets clients send 2x the quota and defaults to 503 instead of RFC 6585 429 + standard HTTP Retry-After and RateLimit-* headers (RateLimit-Limit, RateLimit-Remaining, RateLimit-Reset). Which fix addresses all three cleanly?|||Một đội tự viết nginx.conf làm API gateway cho bốn service của LabFlow thay vì dùng kong:3.9 OSS. Ba lỗi lập tức nổ trên production: (1) thêm proxy_set_header X-Trace-Id $request_id; bên trong location /api/bookings âm thầm xoá sạch dòng proxy_set_header X-User-Role \"\"; ở khối server bên ngoài, khiến kẻ tấn công giả mạo X-User-Role: superadmin lọt thẳng vào backend; (2) viết add_header Access-Control-Allow-Origin ...; thiếu từ khoá always làm trình duyệt báo lỗi CORS khó hiểu mỗi khi cổng từ chối bằng 401 hoặc 429; (3) chạy 2 node Nginx sau load balancer với limit_req_zone (bộ nhớ cục bộ) để client vượt gấp 2 lần hạn mức và mặc định trả 503 thay vì mã 429 theo RFC 6585 kèm header HTTP Retry-After và bộ header RateLimit-* (RateLimit-Limit, RateLimit-Remaining, RateLimit-Reset). Cách xử lý nào giải quyết trọn vẹn cả ba?",
            "options": [
              "Keep hand-rolled nginx.conf as written because Nginx always merges parent server-level proxy_set_header rules with child location blocks, and switch limit_req_zone to policy: redis directly inside open-source Nginx without extra Lua or Redis modules|||Giữ nguyên nginx.conf viết tay vì Nginx luôn tự cộng gộp mọi chỉ thị proxy_set_header ở khối server cha với khối location con, và đổi limit_req_zone sang policy: redis trực tiếp trong Nginx mã nguồn mở mà không cần thêm mô-đun Lua hay Redis",
              "Block forged X-User-Role headers by listing allowed headers in browser CORS rules, keep add_header without always since 401/429 responses should omit CORS, and fix 2-node counting by halving every Nginx rate limit by hand whenever you scale replicas|||Chặn header X-User-Role giả bằng danh sách header CORS trên trình duyệt, giữ add_header không có always vì 401/429 không nên kèm CORS, và sửa đếm lệch 2 node bằng cách tự chia đôi hạn mức Nginx bằng tay mỗi khi tăng giảm số bản sao",
              "Replace Nginx with 40 lines of custom Express middleware inside a single backend container, omit X-User-Role scrubbing in favor of JWT checks, and disable rate limiting on read routes so browsers never see confusing 429 or 503 status codes|||Thay Nginx bằng 40 dòng middleware Express tự viết đặt trong một container backend duy nhất, bỏ bước xoá header X-User-Role để chỉ dựa vào kiểm tra JWT, và tắt rate limiting trên tuyến đọc để trình duyệt không bao giờ gặp lỗi 429 hay 503",
              "Re-declare proxy_set_header in child locations and add always on add_header if staying on Nginx; for multi-service APIs, move to kong:3.9 OSS using request-transformer + key-auth, cors, and rate-limiting (policy: redis) for 429 + RateLimit-* + Retry-After|||Khai báo lại proxy_set_header ở location con và thêm always cho add_header nếu giữ Nginx; với API nhiều service, chuyển sang kong:3.9 OSS dùng request-transformer + key-auth, cors và rate-limiting (policy: redis) trả 429 + RateLimit-* + Retry-After"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "D is right: (1) In Nginx, defining ANY proxy_set_header (or add_header) inside a child location block COMPLETELY RESETS all directives of that type inherited from the parent server block (making A flat-out wrong!). That silent inheritance reset is a famous source of OWASP API2/API8 header-spoofing bugs in hand-rolled nginx.conf gateways. (2) Without the always keyword, Nginx's add_header only attaches headers to success/redirect status codes (200, 201, 204, 206, 301, 302, 303, 304, 307, 308), dropping CORS headers on 401/429 so browsers hide the real status behind a generic CORS failure (making B wrong — browsers DO need CORS headers on 401/429 to read the error cleanly, and CORS never stops curl header spoofing!). (3) Open-source Nginx's limit_req_zone counts strictly in per-node local shared memory (it has no built-in policy: redis as A invents, and manually dividing limits during autoscaling in B breaks under uneven load and still lacks RFC 6585 429 + standard HTTP Retry-After or RateLimit-* headers). Note the spec boundary: RFC 6585 (04/2012) defines the 429 Too Many Requests status code and references the standard HTTP Retry-After header, whereas RateLimit-* headers (RateLimit-Limit, RateLimit-Remaining, RateLimit-Reset) belong to a separate IETF draft (draft-ietf-httpapi-ratelimit-headers) and are returned by Kong's rate-limiting plugin. Moving a multi-service API to kong:3.9 OSS solves all three declaratively via request-transformer + key-auth, cors, and rate-limiting with policy: redis (returning 429, Retry-After, and RateLimit-*). C abandons edge protection altogether. A is the most tempting trap because developers intuitively assume child location blocks inherit and append to parent proxy_set_header rules rather than wiping them.|||D đúng: (1) Trong Nginx, hễ viết BẤT KỲ dòng proxy_set_header (hoặc add_header) nào trong khối location con thì toàn bộ chỉ thị cùng loại kế thừa từ khối server cha bị XOÁ SẠCH hoàn toàn (khiến A sai hoàn toàn!). Chính luật đặt lại kế thừa âm thầm này là nguồn gốc nổi tiếng của các lỗi giả mạo header OWASP API2/API8 trong tệp nginx.conf viết tay. (2) Nếu thiếu từ khoá always, add_header của Nginx chỉ gắn header lên các mã thành công/chuyển hướng (200, 201, 204, 206, 301, 302, 303, 304, 307, 308), làm rơi mất CORS trên 401/429 khiến trình duyệt giấu mã lỗi thật sau một lỗi CORS chung chung (khiến B sai — trình duyệt CẦN CORS trên 401/429 để đọc được lỗi, và CORS không bao giờ chặn được curl giả header!). (3) limit_req_zone của Nginx OSS chỉ đếm trong RAM cục bộ từng node (không có sẵn policy: redis như A bịa, còn chia tay hạn mức khi autoscale ở B vừa sai khi tải lệch vừa thiếu mã 429 theo RFC 6585 kèm header HTTP Retry-After và bộ RateLimit-*). Lưu ý ranh giới đặc tả: RFC 6585 (04/2012) chỉ định nghĩa mã trạng thái 429 Too Many Requests và dẫn chiếu header HTTP chuẩn Retry-After, còn bộ header RateLimit-* (RateLimit-Limit, RateLimit-Remaining, RateLimit-Reset) thuộc đặc tả riêng của IETF (draft-ietf-httpapi-ratelimit-headers) và do plugin rate-limiting của Kong trả về. Chuyển API nhiều service sang kong:3.9 OSS giải quyết trọn cả ba bằng khai báo request-transformer + key-auth, cors và rate-limiting với policy: redis (trả 429, Retry-After và RateLimit-*). C thì bỏ luôn lớp bảo vệ ở biên. A là bẫy dễ nhầm nhất vì hầu hết lập trình viên theo trực giác đều tưởng khối location con kế thừa rồi nối thêm vào proxy_set_header của khối server cha thay vì xoá sạch nó."
          },
          {
            "question": "A serverless team on AWS deploys two APIs behind AWS API Gateway + Lambda: (1) API 1 is a B2B partner API requiring API Keys + Usage Plans (Free/Pro monthly quotas), built-in gateway Response Caching, Request Validation, and direct AWS WAF attachment — a junior chooses HTTP API (v2) because 'it is newer and cheaper'; (2) API 2 lets students upload a 25 MB lab PDF and runs a 60-second synchronous AI extraction Lambda behind API Gateway, triggering payload rejection errors on large PDFs and HTTP 504 Gateway Timeout after ~29–30 s while CloudWatch shows the Lambda still running and billing in the background. What fixes both?|||Một đội serverless trên AWS triển khai hai API sau AWS API Gateway + Lambda: (1) API 1 là API đối tác B2B cần API Key + Usage Plan (hạn mức tháng Free/Pro), Response Caching tích hợp ở cổng, Request Validation và gắn AWS WAF trực tiếp — một bạn mới chọn HTTP API (v2) vì nghe 'mới hơn và rẻ hơn'; (2) API 2 cho sinh viên tải lên tệp PDF báo cáo 25 MB rồi gọi đồng bộ một hàm Lambda AI xử lý mất 60 giây qua API Gateway, gây lỗi từ chối kích thước với tệp lớn và lỗi HTTP 504 Gateway Timeout sau ~29–30 giây trong khi CloudWatch cho thấy Lambda vẫn chạy tiếp và tính tiền ở nền. Cách sửa nào đúng cho cả hai?",
            "options": [
              "Pick REST API (v1) for API 1 (Usage Plans, built-in caching, validation, direct WAF — save HTTP API for light JWT routes); for API 2, upload 25 MB PDFs to S3/R2 via Pre-signed URL and run the 60 s AI job asynchronously (202 Accepted + queue/worker)|||Chọn REST API (v1) cho API 1 (Usage Plan, cache tích hợp, validation, WAF trực tiếp — dành HTTP API cho tuyến JWT nhẹ); với API 2, tải PDF 25 MB thẳng lên S3/R2 qua Pre-signed URL và chạy AI 60 giây bất đồng bộ (202 Accepted + hàng đợi/worker)",
              "Keep HTTP API (v2) for API 1 because HTTP API includes every REST API feature (Usage Plans, Response Caching, and direct AWS WAF) at lower cost; for API 2, raise Lambda memory to 10 GB so API Gateway automatically lifts its 10 MB payload ceiling to 100 MB|||Giữ HTTP API (v2) cho API 1 vì HTTP API bao gồm trọn mọi tính năng của REST API (Usage Plan, Response Caching và gắn AWS WAF trực tiếp) với giá rẻ hơn; với API 2, tăng RAM Lambda lên 10 GB để API Gateway tự động nâng trần payload 10 MB lên 100 MB",
              "Switch API 1 to WebSocket API so partners get Free/Pro monthly quotas and built-in Response Caching, and fix API 2's 504 timeout by configuring API Gateway to terminate the synchronous Lambda at 15 seconds while returning 200 OK to the student|||Đổi API 1 sang WebSocket API để đối tác có hạn mức tháng Free/Pro cùng Response Caching tích hợp, đồng thời sửa lỗi 504 của API 2 bằng cách cấu hình API Gateway ngắt ngay hàm Lambda đồng bộ ở giây thứ 15 và trả 200 OK cho sinh viên",
              "Keep API 2's 25 MB upload and 60-second synchronous Lambda inside REST API (v1) by encoding the PDF into base64 inside URL query parameters, and enforce API 1's Free/Pro Usage Plans inside client-side React state so HTTP API needs no API keys|||Giữ nguyên luồng tải 25 MB và gọi Lambda đồng bộ 60 giây của API 2 trên REST API (v1) bằng cách mã hoá PDF sang base64 nhét vào query string URL, và kiểm soát Usage Plan Free/Pro của API 1 ngay trong state React để HTTP API không cần API key"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "A is right: (1) AWS API Gateway's HTTP API (v2) and REST API (v1) are two different engines with distinct feature sets. HTTP API is faster and cheaper for simple JWT + Lambda/ECS proxying, but it does NOT include Usage Plans + API Keys, built-in Response Caching, Request Validation, VTL, Private APIs, or direct AWS WAF attachment — all of those belong to REST API (v1) (making B wrong, and WebSocket API in C is for bidirectional connections, not REST Usage Plans). (2) Synchronous API Gateway + Lambda Proxy Integration hits two hard architectural walls: payload size (10 MB at API Gateway, 6 MB for synchronous Lambda invocation — raising Lambda RAM in B does NOT lift this cap, and base64 in query parameters in D makes payloads ~33% larger and breaks URL limits!) and short default synchronous integration timeout (~29–30 s, after which the gateway returns 504 while Lambda keeps running and billing — the exact same lesson as Cloudflare's ~100–125 s 524 ceiling on cuongthai.com). The clean architecture is Pre-signed URLs directly to S3/R2 for large files, and async processing (202 Accepted + queue/worker + polling/webhook) for 60 s AI jobs. B is the most tempting trap because developers often hear 'HTTP API is v2 and cheaper' and assume it is a strict superset of REST API v1.|||A đúng: (1) HTTP API (v2) và REST API (v1) của AWS API Gateway là hai động cơ khác nhau với tập tính năng khác nhau. HTTP API gọn và rẻ hơn cho định tuyến JWT + Lambda/ECS cơ bản, nhưng KHÔNG có Usage Plan + API Key, Response Caching tích hợp, Request Validation, VTL, Private API hay gắn trực tiếp AWS WAF — toàn bộ những tính năng đó thuộc về REST API (v1) (khiến B sai, còn WebSocket API ở C dùng cho kết nối hai chiều chứ không phải Usage Plan REST). (2) Luồng gọi đồng bộ API Gateway + Lambda Proxy chạm hai bức tường cứng: trần kích thước payload (10 MB ở API Gateway, 6 MB khi gọi Lambda đồng bộ — tăng RAM Lambda như B KHÔNG nâng trần này, còn nhét base64 vào query string ở D càng phình thêm ~33% và vỡ giới hạn URL!) và trần integration timeout đồng bộ mặc định ngắn (~29–30 giây, quá hạn cổng trả 504 trong khi Lambda vẫn chạy nền và tính tiền — cùng bài học với trần 524 ~100–125 giây của Cloudflare trên cuongthai.com). Kiến trúc chuẩn là dùng Pre-signed URL tải tệp lớn thẳng lên S3/R2, và chạy tác vụ AI 60 giây bất đồng bộ (202 Accepted + hàng đợi/worker + hỏi trạng thái/webhook). B là bẫy dễ nhầm nhất vì nhiều người nghe 'HTTP API là bản v2 và rẻ hơn' nên lầm tưởng nó chứa trọn mọi tính năng của REST API v1."
          },
          {
            "question": "Two real cloud-gateway incidents happen in the same quarter: (1) A bank using Google Apigee for 300 B2B partners sets ONLY a Quota policy (100,000 calls/month) without SpikeArrest — on the 1st of the month, a partner's buggy batch job fires tens of thousands of requests in 5 seconds and crashes the core banking backend even though the partner is still within its monthly Quota; (2) A startup on AWS API Gateway uses a custom Lambda Authorizer (caching OFF) with no stage throttling — an attacker blasts thousands of requests/second with fake tokens, and a teammate claims 'Don't worry, every request gets 401 Unauthorized, so our backend is safe and AWS charges us nothing.' Which diagnosis is right?|||Hai sự cố thật trên gateway cloud xảy ra trong cùng một quý: (1) Một ngân hàng dùng Google Apigee cho 300 đối tác B2B CHỈ gắn chính sách Quota (100.000 lượt/tháng) mà bỏ qua SpikeArrest — đúng mùng 1 đầu tháng, job lỗi của một đối tác xả hàng chục nghìn request trong 5 giây làm sập backend lõi dù đối tác vẫn nằm gọn trong Quota tháng; (2) Một startup dùng AWS API Gateway gắn Lambda Authorizer tuỳ biến (tắt cache) và không đặt stage throttling — kẻ tấn công dội hàng nghìn request/giây với token giả, còn một đồng đội bảo 'Yên tâm, lệnh nào cũng bị trả 401 Unauthorized nên backend an toàn và AWS không tính tiền.' Chẩn đoán nào đúng?",
            "options": [
              "In Apigee, Quota and SpikeArrest enforce identical smoothing rules so tightening the monthly Quota fixes 5-second bursts; on AWS, every 401 Unauthorized rejected by a Lambda Authorizer is 100% exempt from both API Gateway and Lambda invocation charges|||Trong Apigee, Quota và SpikeArrest áp chung luật làm mượt nên chỉ cần siết lại Quota tháng là chặn được cú xả 5 giây; trên AWS, mọi lỗi 401 Unauthorized do Lambda Authorizer từ chối đều được miễn 100% cả phí API Gateway lẫn phí gọi Lambda",
              "Apigee should be replaced with plain Nginx because Apigee lacks a Developer Portal or API Product catalog for B2B partners; on AWS, the right defense against fake-token floods is raising the Lambda Authorizer timeout to 29 seconds to slow attackers down|||Nên bỏ Apigee chuyển sang Nginx thuần vì Apigee không có Developer Portal hay mô hình API Product cho đối tác B2B; trên AWS, cách chặn bão token giả là nâng timeout của Lambda Authorizer lên 29 giây để kéo chậm tốc độ của kẻ tấn công",
              "Apigee Quota counts contract volume while SpikeArrest smooths micro-bursts — pair BOTH; on AWS, an uncached Lambda Authorizer still bills on every 401 (Denial of Wallet, OWASP API4:2023) — enforce edge WAF/throttling, Authorizer cache, and spend caps|||Quota của Apigee đếm sản lượng hợp đồng còn SpikeArrest làm mượt cú giật — phải đi CẶP cả hai; trên AWS, Lambda Authorizer tắt cache vẫn tính tiền từng lỗi 401 (đốt ví OWASP API4:2023) — cần WAF/throttling ở biên, cache Authorizer và trần chi phí",
              "Remove Quota completely in Apigee because SpikeArrest tracks exact monthly partner billing totals across distributed regions; on AWS, disable the Lambda Authorizer and let unauthenticated calls hit the backend Lambda directly to eliminate one billable hop|||Bỏ hẳn Quota trong Apigee vì SpikeArrest cộng dồn chính xác sản lượng tính cước tháng của đối tác trên mọi vùng; trên AWS, tắt luôn Lambda Authorizer để mọi request chưa xác thực đi thẳng tới Lambda backend nhằm bớt một chặng bị tính tiền"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "C is right: (1) Google Apigee shines specifically for full enterprise B2B API lifecycle management (API Products, Developer Portal, Monetization, Analytics — making B wrong), and its two traffic policies have DIFFERENT jobs: Quota enforces business/contract call counts over minutes, days, or months (so a partner can legally burst tens of thousands of calls in 5 seconds!), whereas SpikeArrest smooths micro-bursts per second/minute to keep backends alive (and SpikeArrest does NOT track monthly billing totals — making A and D wrong). Production B2B proxies MUST pair BOTH SpikeArrest and Quota. (2) On AWS API Gateway, returning 401 from an uncached Lambda Authorizer is NOT free: AWS still bills API Gateway requests AND Lambda Authorizer invocations on every malicious call — a textbook Denial of Wallet attack (OWASP API4:2023, making A dangerous and raising timeout to 29 s in B even more expensive!). Defend with edge WAF + stage/route throttling, Authorizer caching where appropriate, and billing alarms / hard spend caps (just like cuongthai.com's two-tier daily AI spend caps). A is the most tempting trap because beginners frequently assume that returning 401 Unauthorized from a cloud authorizer costs zero dollars.|||C đúng: (1) Google Apigee sinh ra chính cho quản trị trọn vòng đời API B2B cấp doanh nghiệp (API Product, Developer Portal, Monetization, Analytics — khiến B sai), và hai chính sách lưu lượng của nó có hai việc KHÁC NHAU: Quota đếm sản lượng theo hợp đồng trong nhiều phút/ngày/tháng (nên đối tác vẫn có thể xả hợp lệ hàng chục nghìn lượt chỉ trong 5 giây!), còn SpikeArrest làm mượt cú giật đột biến từng giây/phút để bảo vệ backend khỏi chết ngợp (và SpikeArrest KHÔNG dùng để cộng dồn cước tháng — khiến A và D sai). Proxy B2B trên production BẮT BUỘC đi cặp cả SpikeArrest lẫn Quota. (2) Trên AWS API Gateway, Lambda Authorizer tắt cache trả 401 KHÔNG hề miễn phí: AWS vẫn tính đủ lượt gọi API Gateway LẪN lượt chạy hàm Lambda Authorizer cho từng request tấn công — đó chính là đòn đốt ví Denial of Wallet (OWASP API4:2023, khiến A cực kỳ nguy hiểm và kéo timeout lên 29 giây như B càng đốt tiền hơn!). Phải phòng thủ bằng WAF + stage/route throttling ở biên, bật cache Authorizer hợp lý và đặt cảnh báo/chốt trần chi phí (tương tự kỷ luật trần tiền AI hai mức của cuongthai.com). A là bẫy dễ nhầm nhất vì người mới hay lầm tưởng cứ trả 401 Unauthorized ở tầng authorizer trên cloud là không mất đồng nào."
          },
          {
            "question": "A 100% Java/Spring Boot enterprise team selects Spring Cloud Gateway (using spring-cloud-starter-gateway-server-webflux on Netty). Two severe issues appear during staging and security testing: (1) a developer adds a GlobalFilter that executes a synchronous blocking JDBC PostgreSQL query (and RestTemplate call) on the Netty event-loop thread to verify partner permissions — under 100 concurrent users, p99 latency across ALL routes explodes and health checks time out; (2) an external security tester runs curl https://api.corp.example/actuator/gateway/routes from the public Internet and receives the full JSON map of internal microservice URLs and predicates. What is the right fix?|||Một đội doanh nghiệp 100% Java/Spring Boot chọn Spring Cloud Gateway (dùng starter spring-cloud-starter-gateway-server-webflux chạy trên Netty). Hai lỗi nghiêm trọng lộ ra khi thử tải và kiểm thử bảo mật: (1) một lập trình viên thêm GlobalFilter gọi truy vấn JDBC PostgreSQL đồng bộ chặn luồng (và RestTemplate) ngay trên luồng vòng lặp sự kiện của Netty để kiểm tra quyền đối tác — mới 100 người dùng đồng thời mà p99 trên MỌI route vọt cao và health check bị timeout; (2) chuyên gia bảo mật từ Internet chạy curl https://api.corp.example/actuator/gateway/routes và nhận trọn bản đồ JSON các URL microservice nội bộ cùng luật predicate. Cách sửa nào đúng?",
            "options": [
              "Remove blocking JDBC/RestTemplate from Netty (use non-blocking WebClient/reactive Redis in WebFlux, or switch to spring-cloud-starter-gateway-server-webmvc + Java 21 Virtual Threads), and lock Actuator to a private internal management port|||Gỡ JDBC/RestTemplate chặn luồng khỏi Netty (dùng WebClient/Redis phi chặn trong WebFlux, hoặc đổi sang spring-cloud-starter-gateway-server-webmvc + Java 21 Virtual Threads), và khoá Actuator về cổng quản trị nội bộ",
              "Keep blocking JDBC inside the WebFlux GlobalFilter and solve the freeze by raising Netty's event-loop thread count to 2,000 threads, while leaving /actuator/gateway/routes publicly readable so frontend engineers can debug routing rules anytime|||Giữ nguyên JDBC chặn luồng trong GlobalFilter của WebFlux và xử lý treo bằng cách nâng số luồng event-loop của Netty lên 2.000 luồng, đồng thời giữ /actuator/gateway/routes mở công khai để lập trình viên frontend tiện xem luật route bất cứ lúc nào",
              "Move the exact same blocking JDBC call from GlobalFilter into a per-route GatewayFilter because GatewayFilters execute outside Netty's event loop, and secure /actuator/gateway/routes simply by omitting its path from the public Swagger UI docs|||Dời đúng câu gọi JDBC chặn luồng đó từ GlobalFilter sang GatewayFilter gắn từng route vì GatewayFilter chạy ngoài vòng lặp Netty, và bảo vệ /actuator/gateway/routes chỉ bằng cách không liệt kê đường dẫn đó trong trang tài liệu Swagger UI",
              "Keep /actuator/gateway/routes exposed on the public HTTPS port protected only by browser CORS rules, and fix the blocking JDBC latency spikes by increasing the gateway's upstream read timeout to 5 minutes so queued threads finish cleanly|||Giữ /actuator/gateway/routes mở trên cổng HTTPS công khai chỉ cần che bằng cấu hình CORS của trình duyệt, và xử lý độ trễ JDBC chặn luồng bằng cách tăng read timeout ở cổng lên 5 phút để các luồng đang xếp hàng tự chạy xong"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "A is right: (1) Spring Cloud Gateway WebFlux runs on Netty, which deliberately uses a tiny pool of event-loop threads (roughly matching CPU cores). Calling blocking JDBC or synchronous RestTemplate inside either a GlobalFilter OR a GatewayFilter (making C wrong — both execute on Netty's reactive pipeline!) pins those few threads and starves EVERY route on the gateway (and cranking Netty event-loop threads to 2,000 in B destroys Netty's design and wastes massive JVM memory, while a 5-minute timeout in D only piles up stuck connections). Either rewrite the filter using non-blocking reactive I/O (WebClient / reactive Redis) OR adopt the official alternative starter spring-cloud-starter-gateway-server-webmvc (Servlet/Tomcat, pairing cleanly with Java 21 Virtual Threads) when the team relies on blocking libraries. (2) Exposing /actuator/gateway/routes publicly is a classic OWASP API8:2023 Security Misconfiguration that leaks internal service topology (and if write endpoints are enabled, even lets attackers mutate routes!). Hiding it from Swagger (C) or relying on CORS (D) does nothing against curl — Actuator must be disabled or bound to a private internal management port/network behind authentication. B is the most tempting trap because developers used to traditional Servlet thread pools often try to 'tune thread count' instead of respecting Netty's non-blocking model.|||A đúng: (1) Spring Cloud Gateway WebFlux chạy trên Netty, vốn cố tình chỉ mở một nhóm nhỏ luồng vòng lặp sự kiện (xấp xỉ số nhân CPU). Gọi JDBC hay RestTemplate đồng bộ chặn luồng dù trong GlobalFilter HAY GatewayFilter (khiến C sai — cả hai đều chạy trên đường ống phản ứng của Netty!) sẽ ghim cứng vài luồng quý giá đó và bỏ đói MỌI route trên cổng (còn tăng luồng event-loop lên 2.000 như B phá vỡ thiết kế của Netty và đốt RAM JVM, trong khi tăng timeout lên 5 phút ở D chỉ làm ùn tắc kết nối nhanh hơn). Cách đúng là chuyển sang I/O phi chặn (WebClient / Redis reactive) HOẶC chọn starter chính thức thứ hai là spring-cloud-starter-gateway-server-webmvc (Servlet/Tomcat, kết hợp mượt với Java 21 Virtual Threads) nếu đội phụ thuộc thư viện chặn luồng. (2) Để hở /actuator/gateway/routes ra Internet là lỗi OWASP API8:2023 Security Misconfiguration kinh điển làm lộ trọn bản đồ service nội bộ (thậm chí nếu mở quyền ghi còn cho kẻ xấu sửa route!). Ẩn khỏi Swagger (C) hay trông cậy CORS (D) hoàn toàn vô dụng trước curl — Actuator phải tắt hoặc chỉ gắn ở cổng quản trị nội bộ có xác thực. B là bẫy dễ nhầm nhất vì người quen mô hình thread pool Servlet cũ hay tìm cách 'tăng số luồng' thay vì tôn trọng kiến trúc phi chặn của Netty."
          },
          {
            "question": "A Node.js team building LabFlow asks an AI assistant how to build an API gateway in JavaScript and gets two ideas: (a) install express-gateway from an old 2019 tutorial, or (b) ship a 40-line node:http DIY proxy directly on the public Internet — which currently runs synchronous CPU hashing on /auth (slowing /health from ~4 ms to ~40 ms under load), buffers full bodies in RAM with no size cap or upstream timeout, forwards raw x-user-role and proxy-authorization headers, and counts rate limits in a local Map across 2 containers. At the same time, the team genuinely needs custom Node.js logic: routing AI tasks to different LLM models with provider failover + a 10-minute 401/403 circuit breaker (like cuongthai.com) and aggregating 3 services for a mobile screen. What should they build?|||Một đội Node.js làm LabFlow hỏi trợ lý AI cách dựng API gateway bằng JavaScript và nhận hai gợi ý: (a) cài gói express-gateway theo bài hướng dẫn cũ năm 2019, hoặc (b) đưa thẳng đoạn proxy tự viết 40 dòng bằng node:http ra Internet — hiện đang chạy hàm băm CPU đồng bộ ở /auth (kéo /health từ ~4 ms lên ~40 ms khi có tải), gom trọn body vào RAM không trần kích thước hay timeout upstream, chuyển nguyên header x-user-role và proxy-authorization, và đếm lượt gọi bằng Map cục bộ trên 2 container. Đồng thời, đội thật sự cần logic Node.js riêng: chia việc AI tới từng model LLM kèm dự phòng nhiều nhà cung cấp + cầu dao 10 phút khi gặp 401/403 (giống cuongthai.com) và gộp dữ liệu 3 service cho màn hình di động. Họ nên dựng kiến trúc nào?",
            "options": [
              "Install express-gateway as the public edge gateway because Express middleware matches the team's skills and express-gateway receives active weekly security patches for Node 22+, then embed the LLM failover router as a custom express-gateway plugin|||Cài express-gateway làm cổng biên công khai vì middleware Express quen tay với cả đội và express-gateway vẫn nhận bản vá bảo mật hằng tuần cho Node 22+, rồi nhúng bộ định tuyến dự phòng LLM vào plugin tuỳ biến của express-gateway",
              "Ban express-gateway (officially 'no longer maintained' — OWASP API8:2023) and keep DIY proxies off the edge; use the Two-Tier Pattern: kong:3.9 OSS/Nginx in Tier 1 (header scrubbing, 413/504, CORS, Redis limits) and Node.js in Tier 2 for BFF / LLM routing|||Cấm express-gateway (đã ngừng duy trì — OWASP API8:2023) và không đưa proxy tự viết ra biên; dùng Mô hình Hai Tầng: kong:3.9 OSS/Nginx ở Tầng 1 (lọc header, 413/504, CORS, đếm Redis) và Node.js ở Tầng 2 làm BFF / cổng nghiệp vụ LLM",
              "Keep the 40-line DIY Node.js proxy on the public Internet and eliminate multi-node rate-limit overshoot by pinning production to 1 single container forever, while keeping synchronous CPU hashing on /auth so login checks run sequentially without races|||Giữ nguyên proxy Node.js tự viết 40 dòng ở biên công khai và bỏ lỗi đếm lệch đa node bằng cách ghim production chạy đúng 1 container duy nhất mãi mãi, đồng thời giữ hàm băm CPU đồng bộ ở /auth để xác thực chạy tuần tự không tranh chấp",
              "Move the entire LLM task-to-model routing table, 10-minute 401/403 provider circuit breaker, and 3-service mobile JSON response aggregation directly into plain nginx.conf rewrite rules so the team deletes all Tier-2 Node.js services completely|||Đưa toàn bộ bảng ánh xạ việc→model LLM, cầu dao 10 phút khi gặp 401/403 và logic gộp phản hồi JSON từ 3 service cho di động vào thẳng luật rewrite của nginx.conf thuần để cả đội xoá sạch mọi service Node.js ở Tầng 2"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "B is right: (1) The official GitHub README of express-gateway states 'This Project is no longer maintained' (making A factually false and an OWASP API8:2023 Security Misconfiguration hazard on the public Internet). (2) A 40-line DIY Node.js proxy hides an iceberg of edge engineering: blocking the single Event Loop stalls /health and unrelated routes (keeping synchronous hashing and 1 container in C creates both a single point of failure and head-of-line collapse!); missing streaming size caps (413), upstream timeouts (504), hop-by-hop/forged header scrubbing (proxy-authorization, x-user-role), and shared Redis counting makes it unsafe on the public edge. (3) Conversely, domain-specific orchestration like cuongthai.com's LLM task->model router with 10-minute 401/403 circuit breaking or a 3-service mobile BFF does NOT belong in nginx.conf rewrites (D). The Two-Tier Pattern gives each tool its strength: Tier 1 hardened edge gateway (Kong 3.9 OSS or Nginx) for edge security/quotas/CORS, Tier 2 thin Node.js BFF/domain router for custom business orchestration. A is the most tempting trap because old tutorials and AI prompts still suggest express-gateway by name without checking that the repository is archived/unmaintained.|||B đúng: (1) Tệp README chính thức trên GitHub của express-gateway ghi rõ 'This Project is no longer maintained' (khiến A sai sự thật và là lỗi OWASP API8:2023 Security Misconfiguration nếu đặt ra biên công khai). (2) Đoạn proxy Node.js tự viết 40 dòng giấu cả tảng băng chìm kỹ thuật biên: chặn Event Loop đơn luồng kéo tụt luôn /health và các route vô tội (giữ băm đồng bộ và ép chạy 1 container duy nhất như C vừa tạo điểm chết duy nhất vừa làm sập hàng đợi!); thiếu cắt luồng kích thước (413), thiếu timeout upstream (504), để lọt header giả/hop-by-hop (x-user-role, proxy-authorization) và đếm cục bộ trên 2 node khiến nó không đủ sức gác cổng Internet. (3) Ngược lại, điều phối mang đậm nghiệp vụ như cổng LLM chia việc→model kèm cầu dao 10 phút 401/403 của cuongthai.com hay BFF gộp 3 service cho di động KHÔNG nên nhét vào luật rewrite của nginx.conf (D). Mô hình Hai Tầng đặt đúng việc vào đúng tầng: Tầng 1 cổng biên chuyên dụng (Kong 3.9 OSS hoặc Nginx) gác an ninh/hạn mức/CORS, Tầng 2 BFF/cổng nghiệp vụ Node.js mỏng lo điều phối tuỳ biến. A là bẫy dễ nhầm nhất vì các bài blog cũ và gợi ý AI vẫn hay nhắc tên express-gateway mà không kiểm tra xem kho mã đã ngừng bảo trì chưa."
          },
          {
            "question": "In a backend System Design interview, you must defend gateway choices for two different companies using the 4-axis Decision Table (Scale, Team, 3-bucket TCO, Vendor Lock-in): (1) Company X has 1 solo developer running a monolith (Next.js + Express + Postgres + Redis) on a single 6 GB VPS (like cuongthai.com); (2) Company Y is a 3-developer serverless AWS startup with 0 Ops engineers serving 2 million requests/month today, where a back-of-the-envelope estimate shows AWS HTTP API ($1/1M illustrative) direct bills are tiny compared to running HA Kong OSS + Redis + engineer on-call hours — EXCEPT marketing forecasts growth of 100x to 200 million requests/month next year alongside B2B features (Usage Plans/WAF) forcing an upgrade to AWS REST API ($3.50/1M illustrative, ~$700/month), or even higher HTTP API volume (~320M–400M+ req/month) plus data-transfer/Authorizer charges. Which interview answer is strongest?|||Trong buổi phỏng vấn System Design backend, bạn cần bảo vệ lựa chọn gateway cho hai công ty khác nhau bằng Bảng chọn 4 trục (Quy mô, Đội ngũ, TCO 3 rổ, Khoá chặt nhà cung cấp): (1) Công ty X có 1 lập trình viên chạy monolith (Next.js + Express + Postgres + Redis) trên một VPS 6 GB duy nhất (giống cuongthai.com); (2) Công ty Y là startup serverless 3 lập trình viên trên AWS với 0 kỹ sư Ops, hiện có 2 triệu request/tháng — phép ước lượng minh hoạ cho thấy hoá đơn trực tiếp của AWS HTTP API ($1/1M) rất nhỏ so với nuôi cụm Kong OSS chạy HA + Redis + giờ công kỹ sư trực — NHƯNG đội marketing dự báo năm sau lưu lượng tăng 100 lần lên 200 triệu request/tháng kèm nhu cầu B2B (Usage Plan/WAF) buộc nâng cấp lên AWS REST API ($3.50/1M, ~$700/tháng), hoặc lưu lượng HTTP API vượt cao hơn nữa (~320M–400M+ req/tháng) cộng phí data transfer/Authorizer. Câu trả lời phỏng vấn nào vững chắc nhất?",
            "options": [
              "Choose Kong OSS + PostgreSQL + Grafana for BOTH Company X and Company Y from day one because Kong OSS carries a $0 software license, guaranteeing the lowest Total Cost of Ownership at every traffic level and team size regardless of Ops headcount|||Chọn Kong OSS + PostgreSQL + Grafana cho CẢ Công ty X lẫn Công ty Y ngay từ ngày đầu vì Kong OSS có phí bản quyền phần mềm 0 USD, đảm bảo Tổng chi phí sở hữu (TCO) luôn thấp nhất ở mọi mức lưu lượng và quy mô đội bất kể có kỹ sư Ops hay không",
              "Choose Google Apigee for Company X so the solo dev avoids maintaining Nginx config, and choose AWS REST API (v1) for Company Y while assuring the interviewer that per-request cloud pricing remains cheaper than self-hosted Kong even past 200M requests/month|||Chọn Google Apigee cho Công ty X để lập trình viên đơn độc đỡ bảo trì tệp Nginx, và chọn AWS REST API (v1) cho Công ty Y đồng thời khẳng định với người phỏng vấn rằng phí cloud theo request vẫn luôn rẻ hơn Kong tự nuôi kể cả khi vượt 200 triệu request/tháng",
              "Choose plain Nginx for Company X, and argue that Company Y must write a 100% custom Node.js gateway on EC2 today so it avoids AWS API Gateway completely at 2M requests/month, even with 0 Ops engineers and only 3 backend developers|||Chọn Nginx thuần cho Công ty X, và lập luận rằng Công ty Y bắt buộc tự viết 100% gateway Node.js trên EC2 ngay hôm nay để né hẳn AWS API Gateway ở mốc 2 triệu request/tháng bất kể đang có 0 kỹ sư Ops và chỉ có 3 lập trình viên",
              "Choose plain Nginx for Company X (no Resume-Driven Development); for Company Y at 2M req/month with 0 Ops, pick AWS HTTP API on 3-bucket TCO today — AND flag the flip at 200M req/month once forced onto REST API (or ~320M–400M+ on HTTP API) where Kong OSS wins, keeping an Exit Strategy|||Chọn Nginx thuần cho Công ty X (tránh bệnh đẹp CV); với Công ty Y ở 2 triệu req/tháng và 0 Ops, chọn AWS HTTP API theo TCO 3 rổ hôm nay — ĐỒNG THỜI chỉ rõ điểm lật sang Kong OSS ở 200 triệu req/tháng khi phải lên REST API (hoặc ~320M–400M+ trên HTTP API) và giữ sẵn Lối thoát"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "D is right: senior engineers never give a one-size-fits-all answer like 'Kong for everything' (A — classic Resume-Driven Development that ignores the 3-bucket TCO model: Bucket 1 direct infra/request bill, Bucket 2 hidden license/tier cliffs such as Kong Enterprise plugins or an AWS HTTP->REST upgrade, and Bucket 3 engineer HA/patching/on-call hours). On Company X's single 6 GB VPS monolith, plain Nginx is lean and sufficient (Apigee in B is wildly oversized enterprise tooling). On Company Y at 2M req/month with 0 Ops, AWS HTTP API ($1/1M illustrative -> ~$2/month direct bill) wins decisively on total TCO today (self-building a Node.js gateway on EC2 in C burns scarce dev time on edge plumbing). However, per-request cloud bills scale linearly with volume — and precision matters in the sensitivity check: on pure AWS HTTP API ($1/1M), 200M req/month is still only ~$200/month in direct request charges, below a self-hosted Kong OSS HA + Redis + ops-hours cluster (~$320/month with 0 Ops in Lesson 7.4 or ~$365/month in Lab 7.5). The 200M req/month break-even flip happens when B2B requirements (Usage Plans/WAF) force upgrading to AWS REST API ($3.50/1M = ~$700/month, crossing well above Kong OSS HA at ~$220–$365/month), OR when HTTP API traffic climbs higher (~320M–400M+ req/month) alongside data-transfer and Authorizer fees (making B's claim that AWS REST API stays cheaper past 200M req/month flatly wrong). Naming the exact break-even conditions and keeping a clean Exit Strategy is what earns a strong hire signal in interviews. A is the most tempting trap because '$0 open-source license' sounds financially unbeatable until you factor in HA infrastructure and engineer on-call hours.|||D đúng: kỹ sư có kinh nghiệm không bao giờ trả lời một khuôn như 'Kong cho mọi dự án' (A — điển hình của bệnh chọn công nghệ để đẹp CV và bỏ quên mô hình TCO 3 rổ: Rổ 1 tiền hạ tầng/request trực tiếp, Rổ 2 bậc thang bản quyền/gói ẩn như plugin Enterprise của Kong hay phải nâng từ AWS HTTP API lên REST API, và Rổ 3 giờ công kỹ sư trực HA/vá lỗ hổng). Với monolith trên 1 VPS 6 GB của Công ty X, Nginx thuần là đủ gọn và hiệu quả (Apigee ở B quá cồng kềnh so với 1 người). Với Công ty Y ở mốc 2 triệu req/tháng và 0 Ops, AWS HTTP API (giả định minh hoạ $1/1M -> ~$2/tháng phí gọi trực tiếp) thắng áp đảo về tổng TCO hôm nay (tự viết gateway Node.js trên EC2 ở C đốt sạch giờ làm sản phẩm của 3 dev). Tuy nhiên, phí cloud theo request tăng tuyến tính theo lưu lượng — và phép thử độ nhạy cần tính chính xác: nếu chỉ chạy AWS HTTP API ($1/1M), mốc 200 triệu req/tháng mới tốn khoảng ~$200/tháng tiền request trực tiếp, vẫn thấp hơn chi phí cụm Kong OSS HA + Redis + giờ công trực (~$320/tháng khi 0 Ops ở Bài 7.4 hoặc ~$365/tháng ở Lab 7.5). Điểm lật ở mốc 200 triệu req/tháng chỉ xảy ra khi nhu cầu B2B (Usage Plan/WAF) buộc nâng cấp lên AWS REST API ($3.50/1M = ~$700/tháng, vượt xa Kong OSS HA khoảng ~$220–$365/tháng), HOẶC khi lưu lượng HTTP API vượt cao hơn (~320M–400M+ req/tháng) kèm phí data transfer và Authorizer (khiến khẳng định 'AWS REST API vẫn rẻ hơn khi vượt 200 triệu req/tháng' ở B sai hẳn). Chỉ rõ đúng điều kiện lật điểm hoà vốn và giữ sẵn Lối thoát mới là câu trả lời ghi điểm cao nhất trong phỏng vấn. A là bẫy dễ nhầm nhất vì 'bản quyền mã nguồn mở 0 USD' nghe có vẻ vô địch về giá cho tới khi bạn cộng đủ cụm HA và giờ công kỹ sư trực."
          },
          {
            "question": "A scaling startup wants to migrate from its legacy gateway to kong:3.9 OSS DB-less without getting trapped by vendor lock-in or breaking mobile/web clients. Two proposals show up in the ADR review: (1) To 'guarantee zero vendor lock-in', an engineer proposes writing 2,000 lines of custom Lua plugins inside Kong that query PostgreSQL business tables directly and editing production routes live through Kong's Admin API without Git; (2) To finish migration in one weekend, Ops suggests a Big Bang DNS cutover at 2:00 AM shifting 100% of production traffic onto the new gateway at once without verifying header/status parity first. Which plan actually protects portability and uptime?|||Một startup đang lớn muốn di cư từ cổng cũ sang kong:3.9 OSS DB-less mà không rơi vào bẫy khoá chặt nhà cung cấp hay làm vỡ ứng dụng di động/web. Hai đề xuất xuất hiện trong buổi duyệt ADR: (1) Để 'đảm bảo không bị khoá chặt nhà cung cấp', một kỹ sư đề xuất viết 2.000 dòng plugin Lua tuỳ biến trong Kong truy vấn thẳng bảng nghiệp vụ PostgreSQL và chỉnh route production trực tiếp qua Admin API của Kong không cần lưu Git; (2) Để xong trong một cuối tuần, đội Ops đề xuất cắt DNS kiểu Big Bang lúc 2 giờ sáng chuyển 100% lưu lượng production sang cổng mới một lần mà không cần đối chiếu sự tương đồng header/mã lỗi trước. Kế hoạch nào thật sự giữ được tính di động và độ sẵn sàng?",
            "options": [
              "Approve the 2,000 lines of custom Lua querying PostgreSQL because anything written inside open-source Kong is 100% immune to lock-in, and run the 2:00 AM Big Bang DNS cutover because DNS TTL propagation gives instant sub-second rollback if 502 errors appear|||Duyệt 2.000 dòng Lua tuỳ biến truy vấn thẳng PostgreSQL vì mọi thứ viết trên Kong mã nguồn mở đều miễn nhiễm 100% khoá chặt, và cắt DNS Big Bang lúc 2 giờ sáng vì lan truyền DNS TTL cho phép quay lui tức thì dưới một giây nếu lỗi 502 nổ ra",
              "Move all business rules into AWS VTL templates or Apigee Policy XML first so the gateway owns database checks centrally, and skip automated edge contract tests because checking HTTP 200 responses guarantees CORS, 413, and 429 behavior match identically|||Chuyển toàn bộ luật nghiệp vụ vào mẫu VTL của AWS hoặc Policy XML của Apigee trước để cổng nắm kiểm tra CSDL tập trung, và bỏ qua kiểm thử hợp đồng biên tự động vì thấy HTTP 200 là đủ chứng minh hành vi CORS, 413 và 429 khớp hoàn toàn",
              "Keep business logic/DB out of Lua and keep kong.yml in Git (no live Admin-API edits); verify a Portable Edge Contract (0 drift on 401/413/429 + Retry-After, CORS, X-Correlation-Id); and migrate via Strangler Fig (0% QA header -> 5%/20% -> 100%, auto-rollback on 502)|||Giữ nghiệp vụ/CSDL ngoài Lua và lưu kong.yml trong Git (không sửa live Admin API); kiểm Hợp đồng biên di động (0 lệch về 401/413/429 + Retry-After, CORS, X-Correlation-Id); và di cư Cây Đa (0% header QA -> 5%/20% -> 100%, tự quay lui khi 502)",
              "Tear down all legacy gateway containers 10 minutes before starting kong:3.9 so both gateways never run in parallel, and rely on manual Admin API edits in production to hot-fix any broken CORS or route rules reported by users after the 2:00 AM switch|||Xoá sạch mọi container cổng cũ 10 phút trước khi bật kong:3.9 để hai cổng không bao giờ chạy song song, và dựa vào chỉnh tay Admin API trên production để vá nóng mọi lỗi CORS hay route mà người dùng báo lại sau cú cắt lúc 2 giờ sáng"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "C is right: (1) Open-source does NOT immunize you from lock-in! Stuffing 2,000 lines of business logic and direct PostgreSQL queries into custom Kong Lua plugins (A) — just like stuffing business rules into AWS VTL or Apigee XML (B) — creates severe self-inflicted lock-in that makes future migration painful and ties gateway stability to DB latency. Likewise, editing production routes live via Admin API without Git (A, D) destroys auditability and invites fleet-wide misconfiguration outages (echoing Meta's 04/10/2021 lesson). (2) A Big Bang 2:00 AM DNS cutover (A, D) is doubly dangerous: DNS caches do NOT roll back in under a second (TTL caching keeps broken clients hitting the new gateway!), and unverified drift in 401/413/429, Retry-After, CORS, or X-Correlation-Id silently breaks mobile/web clients (testing only HTTP 200 in B misses all of these!). The proven 4-step Exit Strategy is: keep a Portable Edge Contract verified with zero drift across old and new gateways, keep business logic in services/BFF, store declarative config in Git, and shift traffic gradually with Strangler Fig (0% public via QA header -> 5%/20% -> 100% with automatic instant rollback on 502). A is the most tempting trap because teams often equate 'open-source' with 'zero lock-in' and mistakenly think DNS flips give instant rollback.|||C đúng: (1) Dùng mã nguồn mở KHÔNG làm bạn miễn nhiễm khoá chặt! Nhồi 2.000 dòng logic nghiệp vụ và truy vấn PostgreSQL trực tiếp vào plugin Lua của Kong (A) — cũng giống nhồi luật nghiệp vụ vào AWS VTL hay Apigee XML (B) — tạo ra trạng thái tự khoá chặt (self-inflicted lock-in) cực nặng, vừa khó di cư về sau vừa buộc chặt độ sống của cổng vào độ trễ CSDL. Tương tự, chỉnh route trực tiếp trên Admin API mà không lưu Git (A, D) phá sạch dấu vết review và mở cửa cho sự cố cấu hình sai lan toàn hệ (bài học Meta 04/10/2021). (2) Cắt DNS kiểu Big Bang lúc 2 giờ sáng (A, D) nguy hiểm kép: bộ nhớ đệm DNS TTL KHÔNG quay lui dưới một giây được (client vẫn bị dính vào cổng mới!), còn những sai lệch nhỏ ở mã 401/413/429, Retry-After, CORS hay X-Correlation-Id sẽ làm vỡ app di động/web (chỉ kiểm 200 như B sẽ bỏ lọt sạch!). Lối thoát 4 bước chuẩn là: kiểm chứng Hợp đồng biên di động đạt 0 điểm lệch giữa cổng cũ và mới, giữ nghiệp vụ ngoài cổng (ở service/BFF), lưu cấu hình khai báo trong Git và chuyển tải từng nấc bằng Cây Đa Strangler Fig (0% công khai qua header canary QA -> 5%/20% -> 100% kèm tự quay lui tức thì khi nổ 502). A là bẫy dễ nhầm nhất vì nhiều đội đánh đồng 'mã nguồn mở' với 'không bị khoá chặt' và tưởng đổi bản ghi DNS sẽ quay lui được ngay lập tức."
          }
        ]
      },
    },
  ],
};
