/**
 * api-gateway — Chapter 5 — Observability at the front door / Chương 5 — Quan sát hệ thống từ cổng vào
 * Soạn: Gemini Neon (agy gemini-4-neon-high) theo scratchpad agy-a-api-gateway/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật, URL GET 200, link bài có thật, chống trùng DA-CO.md)
 * · soát kiến thức Gemini Carbon (agy gemini-4-carbon-high). Ghép bằng ghep.mjs 2026-12-28T04:52. GIỮ slug + title chương (seeder neo bằng chúng).
 */
export default {
  title: "Chapter 5 — Observability at the front door|||Chương 5 — Quan sát hệ thống từ cổng vào",
  description: "Gateway thấy MỌI request — tận dụng chỗ đứng đó.",
  lessons: [
    {
      title: "5.1 — Access logs and centralized logging|||5.1 — Log truy cập và log tập trung",
      slug: "api-gateway-5-1-log",
      type: "LESSON",
      isFreePreview: true,
      description: "Ghi log truy cập có cấu trúc tại API Gateway bằng file-log và http-log trên Kong 3.9, đẩy tập trung về ELK hoặc Loki mà không làm chậm đường request, và che sạch token, API key cùng dữ liệu nhạy cảm ngay tại cửa.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 5 · Lesson 5.1 · Observability at the Front Door</span>
<h2>Access logs at the API Gateway: starting every investigation at the front door without leaking a single token</h2>
<p class="lead">Up through Chapter 4, you built a LabFlow gateway that routes requests, verifies API keys and JWTs, enforces Redis rate limits, caches responses, and sits in front of BFFs. Now Chapter 5 turns on the lights: because <strong>every single external request passes through the gateway</strong>, its structured access log is the first place engineers open when an incident hits. This lesson shows you how to split latency into <strong>gateway time vs. upstream time</strong>, choose between Kong&#39;s <strong><code>file-log</code></strong> (pull/tail) and <strong><code>http-log</code></strong> (async batched push) without blocking client traffic, ship logs cleanly to <strong>ELK or Grafana Loki</strong> without blowing up Loki cardinality, and <strong>strip or redact tokens, API keys, cookies, and query secrets</strong> before they ever leave the front door.</p>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/log-tu-a-den-z/learn?lessonSlug=log-10-2-nginx-access-error">Reading &amp; Mastering Logs 10.2 (Nginx access &amp; error logs)</a>, <a href="/courses/log-tu-a-den-z/learn?lessonSlug=log-13-3-cdn-proxy">Logs 13.3 (CDN &amp; reverse proxy logs, X-Forwarded-For, Ray ID)</a>, <a href="/courses/log-tu-a-den-z/learn?lessonSlug=log-15-1-vi-sao-tap-trung">Logs 15.1 (Why centralize logs)</a>, and <a href="/courses/log-tu-a-den-z/learn?lessonSlug=log-16-3-khong-log-bi-mat">Logs 16.3 (Never log secrets or PII)</a>: you already know how to parse Nginx&#39;s combined format, compare <code>rt</code> vs. <code>urt</code>, trust <code>X-Forwarded-For</code> safely from right to left, and why centralized log stores exist. This lesson does NOT repeat Nginx combined parsing or Cloudflare IP spoofing — instead, it focuses purely on the <strong>API Gateway layer</strong>: Kong&#39;s API-level context (<code>service</code>, <code>route</code>, <code>consumer</code>, 3-part latency), <code>file-log</code> vs. async batched <code>http-log</code>, wiring Kong into ELK/Loki safely, and scrubbing credentials &amp; preventing log injection right at the gateway.</p></div>

<h3>1. Why the gateway access log starts every investigation</h3>
<p>Return to our multi-company office building analogy. The API Gateway (Kong) is the <strong>lobby reception desk</strong>, and its access log is the <strong>lobby guestbook</strong>. Every visitor — whether they head to Floor 4 (<code>rooms-service</code> in Node.js), Floor 5 (<code>booking-service</code> in Spring Boot), or get turned away at the lobby because their badge expired — leaves one structured line in that guestbook.</p>
<p>Why is the gateway guestbook richer than a plain Nginx reverse-proxy log? Plain Nginx can already separate upstream wait time using <code>$request_time</code> (<code>rt</code>) and <code>$upstream_response_time</code> (<code>urt</code>), as you saw in Logs 10.2, alongside peer IP, URL path, and status. What an API Gateway adds on top is <em>API-contract awareness</em> and plugin-level visibility, so every JSON line automatically carries four critical pieces of context that save hours during a 2 AM outage:</p>
<ul>
  <li><strong>Which API entity matched (<code>service</code> and <code>route</code>):</strong> You immediately know traffic hit <code>bookings-route → booking-service</code> without writing brittle URL regexes across 15 services.</li>
  <li><strong>Who called it (<code>consumer</code> and plan):</strong> After <code>key-auth</code> (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-2-1-key-auth">Lesson 2.1</a>) or <code>jwt</code> (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-2-2-jwt">Lesson 2.2</a>) runs, the gateway knows whether the caller was <code>labflow-web</code> or <code>partner-pro</code> — while unauthenticated <code>401</code> calls leave <code>consumer</code> absent/<code>null</code> by default (Kong only attaches an <code>anonymous</code> consumer if you explicitly configure the <code>anonymous</code> option on <code>key-auth</code>/<code>jwt</code>). You can spot in seconds if one noisy partner is causing 80% of your <code>429</code> or <code>500</code> errors.</li>
  <li><strong>Three-way latency breakdown (<code>latencies.request</code>, <code>latencies.kong</code>, <code>latencies.proxy</code>):</strong> Instead of manually subtracting <code>rt - urt</code> in Nginx, Kong explicitly records total time (<code>request</code>), gateway plugin/routing overhead (<code>kong</code>), and upstream wait time (<code>proxy</code>). If <code>proxy</code> jumps to 183 ms while <code>kong</code> is 0 ms, blame <code>booking-service</code>; if <code>kong</code> jumps to 121 ms while <code>proxy</code> is 23 ms, your gateway itself is choking (for example, waiting on a slow Redis node in <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-3-2-redis-cum">Lesson 3.2</a>)!</li>
  <li><strong>Short-circuit visibility (<code>latencies.proxy: -1</code> and no upstream):</strong> When Kong rejects a request at the door (<code>401</code> bad key, <code>403</code> ACL blocked, <code>413</code> body too large, <code>429</code> rate limited) or serves a hit from <code>proxy-cache</code> (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-4-2-cache">Lesson 4.2</a>), the backend microservice <strong>never sees the request and logs nothing</strong>. In real Kong, short-circuited calls record <code>latencies.proxy = -1</code> and omit <code>upstream_status</code> — the clearest proof that Kong handled the request without touching an upstream.</li>
</ul>

<p><strong>Two Kong-specific identity fields to configure right away:</strong> First, where does <code>request_id</code> come from when you jump from gateway logs to backend logs? Kong automatically generates a unique per-request ID (<code>X-Kong-Request-Id</code>), and enabling the open-source <strong><code>correlation-id</code></strong> plugin propagates a shared correlation header down to every microservice and back to the client — you will wire that end-to-end with OpenTelemetry in <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-5-3-tracing">Lesson 5.3 (Distributed tracing)</a>. Second, if Kong sits behind a cloud Load Balancer, Nginx, or Cloudflare, Kong&#39;s <code>client_ip</code> field logs the <strong>load balancer&#39;s internal IP</strong> unless you set Kong&#39;s own <code>trusted_ips</code> (<code>KONG_TRUSTED_IPS</code>), <code>real_ip_header</code> (<code>KONG_REAL_IP_HEADER</code>, e.g. <code>X-Forwarded-For</code> or <code>CF-Connecting-IP</code>), and <code>real_ip_recursive=on</code> — complementing Nginx&#39;s <code>set_real_ip_from</code> from Logs 13.3 (never set <code>trusted_ips=0.0.0.0/0</code> blindly or attackers can spoof <code>client_ip</code>).</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Request Arrives</span><span class="lz-d">Client calls <code>GET /v1/bookings</code>. Gateway stamps <code>started_at</code>, resolves <code>client_ip</code> via <code>trusted_ips</code>, and assigns a unique <code>request_id</code> (<code>X-Kong-Request-Id</code> / <code>correlation-id</code>).</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Gateway Plugins</span><span class="lz-d">Auth (<code>key-auth</code>/<code>jwt</code>), ACL, and Redis rate limiting run. If short-circuited (<code>401</code>/<code>429</code>/cache hit), flow jumps straight to Step 4 with <code>latencies.proxy = -1</code> and no <code>upstream_status</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Proxy to Upstream</span><span class="lz-d">Gateway forwards to <code>booking-service</code> and measures <code>latencies.proxy</code> and <code>upstream_status</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Post-Response Log Phase</span><span class="lz-d"><strong>After</strong> the response finishes sending to the client, the logging plugin formats 1 redacted JSON line with <code>service</code>, <code>route</code>, <code>consumer</code>, and 3 latencies.</span></div>
  <div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">5-Second Triage</span><span class="lz-d">On-call engineer queries centralized logs: blocked at gateway (<code>proxy: -1</code>), slow gateway plugin, slow upstream, dead upstream (<code>502</code>), or upstream timeout (<code>504</code>)?</span></div>
</div>

<h4>Quick diagnostic matrix: reading gateway latencies and status codes</h4>
<table>
  <thead>
    <tr><th>Symptom in Gateway JSON Log</th><th>What It Means Immediately</th><th>Where to Look Next</th></tr>
  </thead>
  <tbody>
    <tr><td><code>status: 401</code> / <code>429</code> (or cache hit), <code>latencies.proxy: -1</code>, no <code>upstream_status</code></td><td>Kong short-circuited the call before touching any microservice. <em>(Note: some custom mini-gateways default <code>proxy</code> to <code>0</code>; in real Kong, <code>-1</code> and absent <code>upstream_status</code> are the primary signals.)</em></td><td>Check <code>consumer</code> (absent/<code>null</code> on default 401), API key expiry, or rate-limit quota — do NOT wake up the backend team.</td></tr>
    <tr><td><code>status: 200</code>, <code>latencies.proxy: 183 ms</code>, <code>latencies.kong: 0 ms</code></td><td>Gateway is healthy; the upstream microservice took the time.</td><td>Jump to <code>booking-service</code> logs / SQL queries using <code>request_id</code> (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-5-3-tracing">Lesson 5.3</a>).</td></tr>
    <tr><td><code>status: 200</code>, <code>latencies.kong: 121 ms</code>, <code>latencies.proxy: 23 ms</code></td><td>Gateway plugin overhead spiked (e.g., slow Redis in <code>rate-limiting</code> from <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-3-2-redis-cum">Lesson 3.2</a>, heavy <code>pre-function</code>/<code>post-function</code> Lua code, <code>jwt</code> or <code>request-transformer</code> under high load, or Kong worker CPU saturation; on paid Kong Enterprise, OIDC/OAuth introspection also shows up here).</td><td>Inspect Kong worker CPU, Redis latency, or heavy Lua plugins.</td></tr>
    <tr><td><code>status: 502</code>, <code>upstream_status: &quot;502&quot;</code> (Kong/Nginx; <code>null</code> in Node mini-gateway), <code>latencies.proxy: 2 ms</code></td><td>Upstream refused or dropped TCP connection instantly (service crashed or wrong port) — notice <code>proxy &gt;= 0</code> (tiny) proves Kong <em>did</em> try to reach the upstream.</td><td>Check container health/exit code (e.g., <code>docker ps</code> / OOM 137 / crash loop).</td></tr>
    <tr><td><code>status: 504</code>, <code>upstream_status: &quot;504&quot;</code>, <code>latencies.proxy: 60000 ms</code> (≈ read timeout)</td><td>Upstream accepted TCP connection but hung past Kong&#39;s read timeout without answering — clearly distinct from <code>502</code> (instant refusal).</td><td>Check slow SQL queries, thread-pool exhaustion, deadlocks, or hanging downstream calls inside the upstream service.</td></tr>
  </tbody>
</table>

<div class="note-ct"><strong>Real incident from <code>cuongthai.com</code> (18/08/2026):</strong> After a backend image was accidentally built with an Alpine/musl Dockerfile while Prisma&#39;s engine expected glibc, the container entered a crash loop and the API returned <strong><code>502</code> for about seven minutes</strong>. Reading the edge access log immediately distinguishes &quot;all routes returning <code>502</code> in a few milliseconds because the backend socket refused connections&quot; from &quot;one broken route returning <code>404</code>&quot; (as happened on 02/07/2026 when a stale build omitted <code>/api/v1/gifs</code>).</div>

<h3>2. Shipping logs out of Kong: <code>file-log</code> (pull) vs. <code>http-log</code> (push) — and never blocking the request path</h3>
<p>Open-source <strong><code>kong:3.9</code></strong> includes common built-in logging plugins such as <code>file-log</code>, <code>http-log</code>, <code>tcp-log</code>, <code>udp-log</code>, and <code>syslog</code> (in addition to other logging/metric plugins such as <code>loggly</code>, <code>statsd</code>, <code>datadog</code>, <code>opentelemetry</code>, and <code>prometheus</code>). This lesson uses only the two dominant choices in modern Docker and Kubernetes deployments — <strong><code>file-log</code></strong> and <strong><code>http-log</code></strong> — which represent two fundamentally different shipping architectures:</p>
<ul>
  <li><strong><code>file-log</code> (Pull / Tail model):</strong> Kong appends one JSON line per request to a file path — most commonly <code>/dev/stdout</code> inside Docker/Kubernetes, or <code>/var/log/kong/access.log</code> on a VM. A separate log shipper (<strong>Fluent Bit</strong>, <strong>Grafana Alloy</strong>, <strong>Filebeat</strong>, or <strong>Vector</strong>) tails stdout or the rotated file and forwards records to Elasticsearch/Loki. This gives <strong>looser coupling</strong> to your logging cluster because Kong opens no network connection to ELK/Loki itself. <em>Important caveat:</em> <code>file-log</code> still performs synchronous I/O in Kong&#39;s <code>log</code> phase, and Docker&#39;s default <code>json-file</code> driver runs in <code>mode: blocking</code> — if stdout consumption stalls, writes can block Kong workers! Always set Docker <code>mode: non-blocking</code> + <code>max-buffer-size</code>, and explicitly enable disk buffering on your shipper (e.g., Fluent Bit <code>storage.type filesystem</code>) if you want durable buffering instead of default RAM-only buffering.</li>
  <li><strong><code>http-log</code> (Push / Batched HTTP model):</strong> Kong pushes JSON logs directly over HTTP/HTTPS <code>POST</code> to a collector endpoint (Logstash HTTP input, Fluent Bit HTTP input, Vector, or a hosted log intake API). Crucially, Kong does <strong>NOT</strong> block the client response: it runs in the post-response <code>log</code> phase, places entries into a <strong>bounded in-memory queue</strong>, and flushes asynchronously on background timers. <strong>Watch the default:</strong> in Kong 3.x, <code>queue.max_batch_size</code> defaults to <strong><code>1</code></strong> (one HTTP POST per request!) — you MUST explicitly raise it (e.g., <code>50–100</code>) to actually get batching!</li>
</ul>

<p><strong>What if a developer gets lazy and writes synchronous HTTP logging in a custom Node.js gateway?</strong> Suppose you write <code>await fetch(collectorUrl, ...)</code> inside your request handler before calling <code>res.end()</code>. Everything looks fine on localhost when the collector replies in 5 ms. The moment your log collector slows to 350 ms during an index merge, <strong>every single API user waits 350 ms extra</strong> — and if the collector hangs, your entire API freezes! Demo 2 proves this live: synchronous logging spikes client latency from <strong>46 ms to 373 ms</strong>, while an async batched <code>http-log</code> queue keeps client latency flat at <strong>20–21 ms</strong> even when the log collector lags 350 ms or crashes completely with <code>503</code>!</p>

<h4>Comparing <code>file-log</code> vs. <code>http-log</code> in Kong 3.9 OSS</h4>
<table>
  <thead>
    <tr><th>Dimension</th><th><code>file-log</code> (typically <code>/dev/stdout</code> + shipper)</th><th><code>http-log</code> (async batched HTTP POST)</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Coupling to log backend</strong></td><td><strong>Looser coupling</strong> — Kong writes synchronously to stdout/file in the <code>log</code> phase and opens no network socket to ELK/Loki; set Docker <code>mode: non-blocking</code> so a stalled stdout consumer cannot block workers.</td><td><strong>Direct HTTP push</strong> — Kong holds an in-memory queue and retries HTTP POSTs asynchronously itself.</td></tr>
    <tr><td><strong>If ELK/Loki is down 10 min</strong></td><td>Filebeat/Fluent Bit buffer in <strong>RAM by default</strong>; once you explicitly enable disk buffering (e.g., Fluent Bit <code>storage.type filesystem</code>) and Docker rotation headroom, the shipper buffers on disk and replays after recovery with minimal impact on Kong RAM.</td><td>Kong retries failed batches up to <code>queue.max_retry_time</code>; once the in-memory queue hits <code>max_entries</code> or <code>max_bytes</code>, Kong <strong>drops oldest entries</strong> to protect gateway RAM from OOM!</td></tr>
    <tr><td><strong>Extra moving parts</strong></td><td>Requires a collector/agent on the host/cluster (Filebeat, Alloy, Fluent Bit) + Docker non-blocking/rotation config.</td><td>Zero local agent needed — ideal when pushing straight to a remote HTTP collector or quick staging setup.</td></tr>
    <tr><td><strong>Biggest operational risk</strong></td><td>Unrotated disk files fill the VPS disk (<code>no space left on device</code>), AND Docker&#39;s default <code>blocking</code> driver mode can stall Kong workers if stdout backs up.</td><td>Leaving <code>queue.max_batch_size</code> at default <code>1</code> floods the collector with 1 POST/req; oversized memory queues eat worker RAM under bursts.</td></tr>
    <tr><td><strong>Production recommendation</strong></td><td><strong>Default choice</strong> for Docker/Kubernetes (<code>/dev/stdout</code> + Docker <code>mode: non-blocking</code>, <code>max-buffer-size</code>, <code>max-size</code>/<code>max-file</code> + shipper with disk buffering enabled).</td><td>Great when pushing to a local collector (Vector/Fluent Bit) over loopback/LAN with explicit <code>max_batch_size</code>, <code>max_entries</code>, <code>max_bytes</code>, and <code>max_retry_time</code>.</td></tr>
  </tbody>
</table>

<h4>Key <code>http-log</code> <code>queue.*</code> parameters in Kong 3.x (verify exact defaults in <code>kong:3.9</code> docs)</h4>
<table>
  <thead>
    <tr><th>Parameter</th><th>Kong 3.x Default</th><th>What It Controls &amp; Full-Queue Behavior</th></tr>
  </thead>
  <tbody>
    <tr><td><code>queue.max_batch_size</code></td><td><code>1</code></td><td>Max log entries per HTTP POST. <strong>Default <code>1</code> sends one POST per request</strong> — raise to <code>50–100</code> in production to batch network calls.</td></tr>
    <tr><td><code>queue.max_coalescing_delay</code></td><td><code>1</code> (sec)</td><td>Max seconds Kong waits to fill a batch before flushing what it has.</td></tr>
    <tr><td><code>queue.max_entries</code></td><td><code>10000</code></td><td>Hard cap on queued log entries in memory. When exceeded, Kong <strong>evicts the oldest entries</strong> and logs a warning to the error log instead of OOM-crashing.</td></tr>
    <tr><td><code>queue.max_bytes</code></td><td><code>null</code> (unlimited)</td><td>Optional hard byte cap for the queue (e.g., <code>10485760</code> = 10 MB) to guard against unusually large log payloads; exceeding it also drops oldest entries.</td></tr>
    <tr><td><code>queue.max_retry_time</code></td><td><code>60</code> (sec)</td><td>How long Kong retries a failed batch (with exponential backoff) before discarding it. Brief collector blips recover; prolonged outages drop batches once expired.</td></tr>
  </tbody>
</table>
<p><em>(Note: always double-check exact parameter names and defaults against the official <a href="https://developer.konghq.com/gateway/" target="_blank" rel="noopener">Kong Gateway documentation</a> for <code>kong:3.9</code>, as this authoring machine does not run a live <code>kong:3.9.5</code> container.)</em></p>

<div class="pitfall co-tieu-de"><p><strong>Trap 1 — writing <code>file-log</code> to a disk file without rotation, OR letting log delivery block/OOM your gateway.</strong> On 18/08/2026, a deploy on <code>cuongthai.com</code>&#39;s real VPS failed mid-way with <code>no space left on device</code> when disk dropped to 1.8 GB while building Next.js. On a single VPS where your database shares the disk, pointing <code>file-log</code> to <code>/var/log/kong/access.log</code> inside a container without <code>logrotate</code> (and <code>reopen: true</code>) or without Docker&#39;s <code>max-size</code>/<code>max-file</code> limits (<a href="/courses/observability-monitoring/learn?lessonSlug=obs-2-2-xoay-vong">Observability 2.2 — Rotation or disk full</a>) means a weekend traffic spike can fill the disk and kill PostgreSQL right alongside Kong! Conversely, with <code>http-log</code>, NEVER allow an unbounded in-memory queue — always cap <code>max_entries</code> (and <code>max_bytes</code>) so a dead log server drops log lines instead of OOM-killing your gateway (exit <code>137</code>).</p></div>

<h3>3. Centralized logging architecture: pushing Kong logs to ELK vs. Grafana Loki</h3>
<p>Once you run 2 or 3 Kong nodes behind a load balancer plus 5 microservices, SSH-ing into individual containers to run <code>docker logs</code> stops working — and when a crashed container gets replaced, its local logs vanish. You already built Docker Compose labs for both stacks in <a href="/courses/log-tu-a-den-z/learn?lessonSlug=log-15-2-loki-grafana">Logs 15.2 (Grafana Loki + Alloy)</a> and <a href="/courses/log-tu-a-den-z/learn?lessonSlug=log-15-3-elk">Logs 15.3 (ELK: Elasticsearch + Kibana + Filebeat)</a>. Here is how an <strong>API Gateway</strong> plugs cleanly into that pipeline:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">1. API Gateway (Kong 3.9 OSS)</span><span class="lz-v">Emits 1 redacted JSON line per request via <code>file-log</code> (<code>/dev/stdout</code>) or batched <code>http-log</code>. Attaches <code>service</code>, <code>route</code>, <code>consumer</code>, <code>request_id</code> (from <code>X-Kong-Request-Id</code> / <code>correlation-id</code>), real <code>client_ip</code> (via <code>trusted_ips</code> + <code>real_ip_header</code>), and 3-way <code>latencies</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">2. Log Shipper / Collector</span><span class="lz-v"><strong>Fluent Bit</strong>, <strong>Grafana Alloy</strong>, <strong>Filebeat</strong>, or <strong>Vector</strong> tails container stdout, applies a <strong>second-layer secret redaction filter</strong>, extracts low-cardinality metadata, and buffers in RAM by default (or on disk once you enable disk buffering such as Fluent Bit <code>storage.type filesystem</code>).</span></div>
  <div class="lz-layer"><span class="lz-k">3. Central Log Storage</span><span class="lz-v"><strong>Elasticsearch / OpenSearch</strong> (indexes every JSON field for rich ad-hoc search) <strong>OR</strong> <strong>Grafana Loki</strong> (indexes ONLY low-cardinality labels, stores compressed JSON chunks cheaply in object storage like S3/R2).</span></div>
  <div class="lz-layer"><span class="lz-k">4. Query, Dashboards &amp; Alerts</span><span class="lz-v"><strong>Kibana (KQL)</strong> or <strong>Grafana (LogQL)</strong> correlates Kong access logs with Prometheus latency metrics (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-5-2-metrics">Lesson 5.2</a>) and distributed traces (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-5-3-tracing">Lesson 5.3</a>).</span></div>
</div>

<h4>ELK Stack vs. Grafana Loki for Kong Gateway logs</h4>
<table>
  <thead>
    <tr><th>Criteria</th><th>ELK / OpenSearch (Elasticsearch + Kibana)</th><th>Grafana Loki (+ Alloy / Fluent Bit + Grafana)</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>What gets indexed?</strong></td><td><strong>Every JSON field</strong> (inverted full-text index).</td><td><strong>Only stream labels</strong> (e.g., <code>app=&quot;kong&quot;</code>, <code>service=&quot;booking-service&quot;</code>); JSON body is scanned via <code>| json</code> at query time.</td></tr>
    <tr><td><strong>RAM &amp; storage footprint</strong></td><td>Heavier (JVM heap + large inverted indexes; painful on a 6 GB RAM VPS).</td><td>Much lighter; compressed chunks fit cleanly in object storage (like Cloudflare R2 / S3).</td></tr>
    <tr><td><strong>Query experience</strong></td><td>Instant ad-hoc aggregations on high-cardinality fields (e.g., top 50 <code>client_ip</code> or search one <code>request_id</code> across 30 days).</td><td>Fast when you narrow by time + labels first, then filter JSON with LogQL; lives inside the same Grafana UI as Prometheus metrics (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-5-2-metrics">Lesson 5.2</a>).</td></tr>
    <tr><td><strong>Best fit</strong></td><td>Mid-to-large companies with dedicated infra budget, heavy security/SIEM ad-hoc search across arbitrary fields.</td><td>Startups, solo VPS/small clusters (like <code>cuongthai.com</code> / LabFlow), and teams already standardized on Prometheus + Grafana.</td></tr>
  </tbody>
</table>

<h4>Back-of-the-envelope storage math (verify it yourself!)</h4>
<p>Always estimate log volume before turning on verbose gateway logging. Suppose LabFlow Gateway averages <strong>50 requests/second</strong> (<code>50 × 86,400 = 4,320,000 requests/day</code>):</p>
<ul>
  <li><strong>Assumption A — Verbose default Kong JSON</strong> (keeping all request/response headers, raw User-Agent, query strings): roughly <strong>1.5 KB/line</strong> → <code>4.32M × 1.5 KB ≈ 6.48 GB/day</code> uncompressed, or <strong>~194 GB for 30 days</strong> of raw text!</li>
  <li><strong>Assumption B — Trimmed &amp; redacted JSON</strong> (keeping only needed diagnostic fields: timestamp, <code>request_id</code>, <code>service</code>, <code>route</code>, <code>consumer</code>, method, sanitized path, status, 3 latencies, client IP): roughly <strong>450 bytes/line</strong> → <code>~1.94 GB/day</code> raw. Because structured JSON repeats field names on every line, gzip/zstd compression typically shrinks it by several times (often ~5×–8×), bringing daily compressed storage down to roughly <strong>250–400 MB/day</strong>. Try recalculating for <strong>500 req/s</strong> yourself — you will immediately see why trimming unneeded headers and skipping noisy <code>/health</code> probe logs saves real money!</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap 2 — the Loki High-Cardinality Label Explosion.</strong> When wiring Kong logs into Grafana Loki, beginners often think &quot;I want to search fast by <code>request_id</code>, <code>client_ip</code>, and <code>request.uri</code>, so I will make them Loki labels!&quot; <strong>NEVER do that.</strong> Every unique combination of Loki labels creates a separate index stream and chunk. Putting <code>request_id</code> (unique on every request!) or raw URLs (<code>/v1/bookings/90123</code>) into Loki labels creates millions of tiny streams and crashes Loki&#39;s ingester. Rule of thumb: keep Loki labels strictly <strong>low-cardinality</strong> (<code>env</code>, <code>app=&quot;kong&quot;</code>, <code>service</code>, <code>status_class</code>) and keep <code>request_id</code>, <code>consumer</code>, <code>client_ip</code>, and <code>uri</code> inside the JSON body to filter with LogQL <code>| json</code>.</p></div>

<pre><code class="language-text"><span class="tok-comment"># Grafana Loki (LogQL) — filter low-cardinality labels FIRST, then parse JSON body</span>
{app=&quot;kong&quot;, env=&quot;prod&quot;, service=&quot;booking-service&quot;}
  | json
  | response_status &gt;= 500 or latencies_proxy &gt; 200
  | line_format &quot;{{.request_id}} consumer={{.consumer}} status={{.response_status}} kong={{.latencies_kong}}ms proxy={{.latencies_proxy}}ms&quot;

<span class="tok-comment"># Kibana (KQL on ELK / OpenSearch) — query indexed JSON fields directly</span>
service.name: &quot;booking-service&quot; AND (response.status &gt;= 500 OR latencies.proxy &gt; 200) AND consumer.username: &quot;partner-pro&quot;</code></pre>

<h3>4. NEVER log tokens, API keys, or secrets — the #1 gateway logging vulnerability</h3>
<p>Think again about our lobby guestbook analogy. When a VIP visitor flashes their master office keycard or vault passcode at reception, the receptionist writes <em>&quot;14:02 — Ms. Lan (Pro Member) entered Floor 5&quot;</em> in the guestbook — they do <strong>NOT</strong> photocopy the keycard magnetic stripe and staple it to the public guestbook! Yet that is <em>exactly</em> what misconfigured API Gateways do every day.</p>
<p>Why is the API Gateway the most dangerous place in your entire architecture for secret leaks? Because <strong>100% of credentials flow through it</strong>: while Kong&#39;s <code>kong.log.serialize()</code> (used by <code>file-log</code> and <code>http-log</code>) automatically redacts <code>authorization</code> and <code>proxy-authorization</code> to <code>&quot;REDACTED&quot;</code>, it does <strong>NOT</strong> redact <code>apikey</code>, <code>x-api-key</code>, <code>cookie</code>, <code>set-cookie</code>, <code>request.querystring</code>, <code>request.uri</code>, or <code>request.url</code> (and custom or non-Kong gateways often serialize raw <code>request.headers</code> verbatim)! Look at the four silent leakage paths you must close:</p>
<ol>
  <li><strong>Sensitive HTTP headers:</strong> <code>apikey</code> / <code>x-api-key</code>, <code>Cookie</code> (session IDs), and <code>Set-Cookie</code> on responses are <strong>not</strong> redacted by Kong by default — and in custom gateways or custom log hooks, <code>Authorization</code> (Bearer JWTs, Basic Auth) and <code>Proxy-Authorization</code> can also leak (even though Kong&#39;s default serializer masks those two to <code>&quot;REDACTED&quot;</code>). Worse, HTTP header names are <strong>case-insensitive</strong> (<code>aUtHoRiZaTiOn</code> or <code>X-API-Key</code>) — a case-sensitive check like <code>key === &#39;Authorization&#39;</code> or <code>key === &#39;X-API-Key&#39;</code> leaks secrets wide open!</li>
  <li><strong>Query-string secrets (<code>?apikey=...</code>, <code>?access_token=...</code>, <code>?token=...</code>):</strong> Even if you strip every header, a legacy client or partner script sending <code>GET /v1/bookings?room=LAB-01&amp;apikey=secret</code> prints the raw key straight into <code>request.uri</code> AND <code>request.querystring</code> (and browser history, and proxy caches!). Rule: forbid secrets in query strings in your API contract, AND still scrub sensitive query parameter names in your logging pipeline as a safety net.</li>
  <li><strong>How do you debug &quot;which key caused 5,000 errors?&quot; without logging the key?</strong> Never log the raw secret. Instead, log Kong&#39;s resolved <code>consumer.username</code> / <code>consumer.id</code>, or — if a key failed auth before resolving a consumer — log a <strong>one-way truncated SHA-256 fingerprint</strong> (e.g., <code>sha256:158922ab65</code>, ideally HMAC with a log-only salt for short keys). Two requests with the same bad key share the exact same fingerprint so you can group them in Kibana/Loki, while nobody reading logs can reverse it back into a usable credential!</li>
  <li><strong>CRLF / Newline Log Injection (CWE-117):</strong> If a gateway writes plain-text logs and decodes or interpolates untrusted input (like a query parameter containing <code>%0A</code> = newline), an attacker can inject a fake second line such as <code>2026-12-28T01:00:00Z INFO consumer=admin status=200 action=EXPORT_ALL</code> to mislead forensic investigators or trigger false SIEM alerts. Writing strict <strong>structured JSON</strong> via <code>JSON.stringify</code> automatically escapes newlines (<code>&#92;n</code>) and quotes, guaranteeing one request is ALWAYS one JSON line!</li>
</ol>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Layer 1</span><span class="lz-t">API Contract</span><span class="lz-d">Require tokens in headers only (reject <code>?apikey=</code> / <code>?token=</code> in URLs whenever possible).</span></div>
  <div class="lz-step"><span class="lz-k">Layer 2</span><span class="lz-t">Gateway Redaction</span><span class="lz-d">Mask sensitive headers (case-insensitive) &amp; query params into <code>[REDACTED]</code> right inside Kong/gateway; emit <code>consumer</code> or <code>key_fingerprint</code> instead.</span></div>
  <div class="lz-step"><span class="lz-k">Layer 3</span><span class="lz-t">Shipper Safety Net</span><span class="lz-d">Fluent Bit / Alloy / Logstash runs regex &amp; field-drop rules BEFORE data hits Elasticsearch or Loki — catching any new header someone forgot.</span></div>
  <div class="lz-step"><span class="lz-k">Layer 4</span><span class="lz-t">RBAC &amp; Retention</span><span class="lz-d">Restrict Kibana/Grafana access by role, auto-expire access logs (e.g., 14–30 days), and run automated CI tests asserting zero secrets in sample logs.</span></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Trap 3 — assuming Kong&#39;s <code>file-log</code> or <code>http-log</code> hides <code>apikey</code>, cookies, or URL query secrets by default.</strong> Kong&#39;s serializer (<code>kong.log.serialize()</code>, used by <code>file-log</code> and <code>http-log</code>) redacts <code>authorization</code> and <code>proxy-authorization</code> to <code>&quot;REDACTED&quot;</code> by default; it does <strong>NOT</strong> redact <code>apikey</code>, <code>x-api-key</code>, <code>cookie</code>, <code>set-cookie</code>, <code>request.querystring</code>, <code>request.uri</code>, or <code>request.url</code>! That means even if you set <code>key_in_query: false</code> (so Kong returns <code>401</code>) and only scrub <code>request.querystring.*</code>, the logged <code>401</code> line STILL exposes <code>?apikey=...</code> inside <code>request.uri</code> and <code>request.url</code>. Always scrub those unredacted headers, <code>request.querystring.*</code>, AND <code>request.uri</code>/<code>request.url</code> at the gateway, verify on your actual <code>kong:3.9.5</code> container (since dotted nested keys and <code>return nil</code> in <code>custom_fields_by_lua</code> were not executed on this authoring machine), AND keep a second redaction pass in Fluent Bit / Grafana Alloy / Filebeat before indexing.</p></div>

<h3>5. Hands-on step-by-step: running all three gateway logging mechanisms in Node.js + Kong 3.9 OSS config</h3>
<p>Every demo below runs locally on <code>127.0.0.1</code> using built-in Node.js 22+ (<code>node:http</code>, <code>node:fs</code>, <code>node:crypto</code>, <code>fetch</code>, <code>AbortSignal.timeout</code>) inside the course&#39;s port range (<code>21401–21423</code>) with zero external packages. Every <code>.out</code> block is copied verbatim from running these scripts on the authoring machine (macOS arm64, Node 22+ — millisecond timings are from a single run and will vary on your machine).</p>

<h4>Demo 1 — Structured JSON <code>file-log</code> &amp; 3-way latency diagnosis (<code>request</code> vs. <code>kong</code> vs. <code>proxy</code>)</h4>
<p><code>chay/api-gateway-5-1-log/01-gateway-access-log-va-phan-tach-do-tre.mjs</code> starts two LabFlow mock services (<code>rooms-service :21401</code> at 20 ms and <code>booking-service :21402</code> at 180 ms) behind a mini-gateway (<code>:21403</code>) that writes one NDJSON line per request in the post-response <code>finally</code> phase:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Excerpt from chay/api-gateway-5-1-log/01-gateway-access-log-va-phan-tach-do-tre.mjs</span>
<span class="tok-comment">// Compute 3-way latency split after response completes and append 1 JSON line (Kong file-log style)</span>
const requestMs = Math.round(performance.now() - tStart);
const kongMs = proxyMs &gt;= 0 ? Math.max(0, requestMs - proxyMs) : requestMs;
const entry = {
  started_at: new Date().toISOString(),
  request_id: requestId,
  client_ip: req.socket.remoteAddress,
  service: route ? route.service : null,
  route: route ? route.name : null,
  consumer: consumer ? consumer.username : null,
  plan: consumer ? consumer.plan : null,
  request: { method: req.method, path: urlObj.pathname },
  response: { status },
  upstream_status: upstreamStatus,
  latencies: { request: requestMs, kong: kongMs, proxy: proxyMs },
  error: kongError,
};
fs.appendFileSync(LOG_FILE, JSON.stringify(entry) + &#39;&#92;n&#39;);</code></pre>

<p>Run <code>node chay/api-gateway-5-1-log/01-gateway-access-log-va-phan-tach-do-tre.mjs</code> — real output <em>(note: the 5 JSON lines under <code>DOC LAI TEP access-demo.ndjson</code> are a compact summary printed by the script after reading back the NDJSON file — renaming <code>upstream_status</code> → <code>up_status</code>, <code>latencies</code> → <code>latencies_ms</code>, omitting <code>service</code>/<code>request_id</code> for brevity, and adding <code>chan_doan</code> — not raw Kong log lines)</em>:</p>
<div class="out">=== GUI 5 REQUEST QUA GATEWAY MINI (ghi file-log NDJSON) ===
1. Binh thuong (/v1/rooms) -&gt; HTTP 200 (X-Request-Id: req-d0019bb3)
2. Upstream cham (/v1/bookings) -&gt; HTTP 200 (X-Request-Id: req-324cb6f7)
3. Plugin gateway cham (/v1/slow-plugin) -&gt; HTTP 200 (X-Request-Id: req-038f2381)
4. Thieu API key -&gt; Gateway chan 401 -&gt; HTTP 401 (X-Request-Id: req-b78225e2)
5. Upstream chet -&gt; Gateway tra 502 -&gt; HTTP 502 (X-Request-Id: req-b26c752e)

Backend hits that su: rooms-service=2, booking-service=1

=== DOC LAI TEP access-demo.ndjson (phan tach latencies.kong vs latencies.proxy) ===
{&quot;route&quot;:&quot;rooms-route&quot;,&quot;consumer&quot;:&quot;labflow-web&quot;,&quot;status&quot;:200,&quot;up_status&quot;:200,&quot;latencies_ms&quot;:{&quot;request&quot;:28,&quot;kong&quot;:1,&quot;proxy&quot;:27},&quot;chan_doan&quot;:&quot;BINH THUONG&quot;}
{&quot;route&quot;:&quot;bookings-route&quot;,&quot;consumer&quot;:&quot;partner-pro&quot;,&quot;status&quot;:200,&quot;up_status&quot;:200,&quot;latencies_ms&quot;:{&quot;request&quot;:183,&quot;kong&quot;:0,&quot;proxy&quot;:183},&quot;chan_doan&quot;:&quot;UPSTREAM CHAM (kiem tra booking-service)&quot;}
{&quot;route&quot;:&quot;rate-check-route&quot;,&quot;consumer&quot;:&quot;labflow-web&quot;,&quot;status&quot;:200,&quot;up_status&quot;:200,&quot;latencies_ms&quot;:{&quot;request&quot;:144,&quot;kong&quot;:121,&quot;proxy&quot;:23},&quot;chan_doan&quot;:&quot;GATEWAY CHAM (kiem tra plugin / Redis)&quot;}
{&quot;route&quot;:&quot;rooms-route&quot;,&quot;consumer&quot;:null,&quot;status&quot;:401,&quot;up_status&quot;:null,&quot;latencies_ms&quot;:{&quot;request&quot;:0,&quot;kong&quot;:0,&quot;proxy&quot;:-1},&quot;chan_doan&quot;:&quot;GATEWAY CHAN (chua cham service)&quot;}
{&quot;route&quot;:&quot;notify-route&quot;,&quot;consumer&quot;:&quot;partner-pro&quot;,&quot;status&quot;:502,&quot;up_status&quot;:null,&quot;latencies_ms&quot;:{&quot;request&quot;:2,&quot;kong&quot;:0,&quot;proxy&quot;:2},&quot;chan_doan&quot;:&quot;UPSTREAM CHET / TU CHOI KET NOI&quot;}</div>

<p>Read those five summary lines side by side — they show why engineers start every incident at the gateway log! Compare line 2 (<code>kong: 0 ms, proxy: 183 ms</code> → upstream <code>booking-service</code> is slow) with line 3 (<code>kong: 121 ms, proxy: 23 ms</code> → a gateway plugin/Redis check is slow). Look at line 4: <code>rooms-service</code> only received <code>2</code> hits total because the <code>401</code> request was stopped at the door, logging <code>consumer: null</code> (Kong&#39;s default unless you configure an <code>anonymous</code> consumer) and <code>proxy: -1</code> (matching real Kong&#39;s short-circuit convention). On line 5 (<code>502</code>), notice <code>proxy: 2 ms</code> (&gt;= 0) confirms an upstream attempt happened; in real Kong/Nginx, a refused connection typically sets <code>upstream_status: &quot;502&quot;</code>, whereas Node&#39;s <code>fetch()</code> throws before an HTTP status exists so our mini-gateway prints <code>up_status: null</code>.</p>

<h4>Demo 2 — Synchronous logging catastrophe vs. Async batched <code>http-log</code> with bounded queue</h4>
<p><code>chay/api-gateway-5-1-log/02-http-log-batch-va-co-lap-loi.mjs</code> runs a mock log collector (<code>:21412</code>) through three real-world health states (healthy 5 ms → degraded 350 ms → crashed <code>503</code>) while comparing a naive synchronous-logging gateway (<code>:21413</code>) against a Kong-style async batched <code>http-log</code> gateway (<code>:21414</code>) with <code>maxBatchSize: 3</code> and <code>maxQueueEntries: 5</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Excerpt from chay/api-gateway-5-1-log/02-http-log-batch-va-co-lap-loi.mjs</span>
<span class="tok-comment">// Bounded async queue: answer client FIRST, enqueue with drop-oldest cap to prevent OOM</span>
function enqueueLog(entry) {
  if (queue.length &gt;= maxQueueEntries) {
    queue.shift();
    stats.droppedLogs++;
  }
  queue.push(entry);
  stats.enqueued++;
  if (queue.length &gt;= maxBatchSize) {
    void flushBatch();
  }
}
<span class="tok-comment">// Inside HTTP handler:</span>
res.writeHead(up.status, { &#39;content-type&#39;: &#39;application/json&#39; });
res.end(body);
enqueueLog({ gw: &#39;async-http-log&#39;, path: req.url, status: up.status, ms: Math.round(performance.now() - t0) });</code></pre>

<p>Run <code>node chay/api-gateway-5-1-log/02-http-log-batch-va-co-lap-loi.mjs</code> — real output:</p>
<div class="out">=== PHA 1: LOG COLLECTOR KHOE (6 request dong thoi) ===
Sync gateway  -&gt; ok=6/6 | client avg=46ms max=49ms | POST toi collector=6 lan
Async http-log-&gt; ok=6/6 | client avg=21ms max=21ms | POST gom lo=2 lan (tong 6 log)

=== PHA 2: LOG COLLECTOR CHAM 350ms (6 request dong thoi) ===
Sync gateway  -&gt; ok=6/6 | client avg=373ms max=374ms (KHACH BI TREO THEO LOG!)
Async http-log-&gt; ok=6/6 | client avg=20ms max=20ms (KHACH VAN NHANH!)

=== PHA 3: LOG COLLECTOR SAP 503 + 12 REQUEST DON DAP (maxQueueEntries=5) ===
Async http-log-&gt; ok=12/12 | client avg=21ms max=22ms (API KHONG SAP!)
Hang doi http-log -&gt; failedBatches=+3 | droppedLogs=+4 | queueConLai=0 (khong tran RAM)</div>

<p>Look at Phase 2 and Phase 3: even in Phase 1 when the collector is healthy, batching cuts network POST calls by 3× (<code>6 → 2</code>). In Phase 2, when Loki/Elasticsearch slows to 350 ms, the synchronous gateway punishes every client (<strong>373 ms</strong>), whereas the async <code>http-log</code> gateway stays at <strong>20 ms</strong>. In Phase 3, when the log collector crashes completely with <code>503</code> under a 12-request burst, the API still delivers <strong>12/12 HTTP 200 in 21 ms</strong> without blowing up memory — <em>note carefully what happened to the logs:</em> <strong>all 12 log lines during the outage were lost</strong>! <code>droppedLogs=+4</code> counts only the 4 entries evicted because the queue hit <code>maxQueueEntries=5</code>, while the remaining 8 entries were spliced out in 3 failed batches (<code>failedBatches=+3</code>) and discarded because this simplified demo omits Kong&#39;s retry loop (<code>queue.max_retry_time</code>). Real Kong retries failed batches with backoff up to <code>max_retry_time</code> so brief blips recover, though a prolonged outage still loses logs once retries expire or the queue cap is hit.</p>

<h4>Demo 3 — Token/Cookie/Query Leakage &amp; CRLF Log Injection vs. Hardened Redaction + SHA-256 Fingerprint</h4>
<p><code>chay/api-gateway-5-1-log/03-che-token-va-chong-log-injection.mjs</code> fires requests carrying dummy JWTs, API keys in both headers and URL query strings, session cookies, mixed-case headers (<code>aUtHoRiZaTiOn</code>), and a decoded <code>%0A</code> newline payload through both a leaky plain-text gateway (<code>:21422</code>) and a hardened redacting JSON gateway (<code>:21423</code>):</p>

<pre><code class="language-javascript"><span class="tok-comment">// Excerpt from chay/api-gateway-5-1-log/03-che-token-va-chong-log-injection.mjs</span>
<span class="tok-comment">// Case-insensitive header redaction, query-param scrubbing, and one-way SHA-256 fingerprint</span>
function fingerprint(secret) {
  if (!secret) return null;
  const h = crypto.createHash(&#39;sha256&#39;).update(String(secret)).digest(&#39;hex&#39;).slice(0, 10);
  return &#39;sha256:&#39; + h;
}
function redactHeaders(headers) {
  const clean = {};
  for (const [k, v] of Object.entries(headers)) {
    if (v === undefined || v === null) continue;
    const lower = k.toLowerCase();
    clean[lower] = SENSITIVE_HEADERS.has(lower) ? &#39;[REDACTED]&#39; : v;
  }
  return clean;
}
function redactUrl(rawUrl) {
  const u = new URL(rawUrl, &#39;http://gateway.local&#39;);
  for (const key of [...u.searchParams.keys()]) {
    if (SENSITIVE_QUERY_KEYS.has(key.toLowerCase())) u.searchParams.set(key, &#39;[REDACTED]&#39;);
  }
  return u.pathname + (u.search ? u.search : &#39;&#39;);
}</code></pre>

<p>Run <code>node chay/api-gateway-5-1-log/03-che-token-va-chong-log-injection.mjs</code> — real output:</p>
<div class="out">=== 1) GATEWAY KHONG CHE (LEAKY) — LO SACH BI MAT ===
2026-12-28T01:00:00Z INFO method=GET url=/v1/bookings?room=LAB-AI-01&amp;apikey=demo-api-key-query-5432 auth=Bearer demoHeader.demoPayloadUser42.demoSig999 key=demo-api-key-alpha-9876 cookie=session_id=demo_sess_secret_777; theme=dark ua=LabFlowMobile/2.0
2026-12-28T01:00:00Z INFO method=GET url=/v1/rooms?building=Alpha&amp;token=demo-reset-tok-111 auth=Bearer demoHeader.demoPayloadUser42.demoSig999 key=- cookie=- ua=curl/8.7.1 | fake-break

=== 2) GATEWAY DA GIA CO (SAFE JSON + REDACT + FINGERPRINT) ===
{&quot;ts&quot;:&quot;2026-12-28T01:00:00Z&quot;,&quot;method&quot;:&quot;GET&quot;,&quot;uri&quot;:&quot;/v1/bookings?room=LAB-AI-01&amp;apikey=%5BREDACTED%5D&quot;,&quot;status&quot;:200,&quot;consumer&quot;:&quot;partner-pro&quot;,&quot;key_fingerprint&quot;:&quot;sha256:158922ab65&quot;,&quot;req_headers&quot;:{&quot;authorization&quot;:&quot;[REDACTED]&quot;,&quot;x-api-key&quot;:&quot;[REDACTED]&quot;,&quot;cookie&quot;:&quot;[REDACTED]&quot;,&quot;user-agent&quot;:&quot;LabFlowMobile/2.0&quot;},&quot;res_headers&quot;:{&quot;content-type&quot;:&quot;application/json&quot;,&quot;set-cookie&quot;:&quot;[REDACTED]&quot;}}
{&quot;ts&quot;:&quot;2026-12-28T01:00:00Z&quot;,&quot;method&quot;:&quot;GET&quot;,&quot;uri&quot;:&quot;/v1/rooms?building=Alpha&amp;token=%5BREDACTED%5D&quot;,&quot;status&quot;:200,&quot;consumer&quot;:&quot;jwt-student&quot;,&quot;key_fingerprint&quot;:null,&quot;req_headers&quot;:{&quot;authorization&quot;:&quot;[REDACTED]&quot;,&quot;user-agent&quot;:&quot;curl/8.7.1 | fake-break&quot;},&quot;res_headers&quot;:{&quot;content-type&quot;:&quot;application/json&quot;,&quot;set-cookie&quot;:&quot;[REDACTED]&quot;}}

=== 3) BO QUET TU DONG KIEM TRA RO RI BI MAT ===
Leaky log: phat hien 4/4 bi mat bi lo!
Safe log : phat hien 0/4 bi mat bi lo (AN TOAN!)

=== 4) LOG INJECTION (%0A giai ma thanh xuong dong) ===
Text thuan -&gt; so dong sinh ra: 2 dong (GIA MAO DUOC DONG LOG ADMIN!):
2026-12-28T01:00:00Z INFO path=/v1/rooms?note=ok
2026-12-28T01:00:00Z INFO consumer=admin status=200 action=EXPORT_ALL status=200
JSON.stringify -&gt; so dong sinh ra: 1 dong (AN TOAN, &#92;n bi thoat):
{&quot;ts&quot;:&quot;2026-12-28T01:00:00Z&quot;,&quot;path&quot;:&quot;/v1/rooms?note=ok&#92;n2026-12-28T01:00:00Z INFO consumer=admin status=200 action=EXPORT_ALL&quot;,&quot;status&quot;:200}</div>

<h4>How to configure the same thing in Kong 3.9 OSS (DB-less <code>kong.yml</code> + Docker rotation + <code>curl</code>)</h4>
<p><em>(Note: the authoring machine does not have Docker or Kong installed, so the Kong configuration and <code>curl</code> commands below were NOT executed here and carry no <code>.out</code> block; the equivalent runtime behavior was verified live in Demos 1–3 above. Always check the official Kong Gateway documentation if you run a newer version than <code>kong:3.9</code>.)</em></p>

<p>Below is a declarative DB-less <code>kong.yml</code> (<code>_format_version: &quot;3.0&quot;</code>) using ONLY open-source plugins verified for <code>kong:3.9</code>: <code>file-log</code> writing JSON to <code>/dev/stdout</code> (for Fluent Bit / Grafana Alloy / Filebeat to tail) AND an example of <code>http-log</code> pushing batched JSON to an internal collector, with <code>custom_fields_by_lua</code> scrubbing sensitive headers and query parameters before serialization:</p>

<pre><code class="language-yaml"><span class="tok-comment"># kong.yml (DB-less, _format_version: &quot;3.0&quot; cho kong:3.9 OSS)</span>
<span class="tok-comment"># Doan nay khong chay tren may soan (can Docker + kong:3.9)</span>
_format_version: &quot;3.0&quot;
_transform: true

consumers:
  - username: labflow-web
    keyauth_credentials:
      - key: demo-key-web
  - username: partner-pro
    keyauth_credentials:
      - key: demo-key-pro

services:
  - name: rooms-service
    url: http://rooms-service:21401
    routes:
      - name: rooms-route
        paths: [&quot;/v1/rooms&quot;]
        strip_path: false
    plugins:
      - name: key-auth
        config:
          key_names: [&quot;apikey&quot;, &quot;x-api-key&quot;]
          key_in_query: false  <span class="tok-comment"># Cam gui API key qua URL query string!</span>

  - name: booking-service
    url: http://booking-service:21402
    routes:
      - name: bookings-route
        paths: [&quot;/v1/bookings&quot;]
        strip_path: false
    plugins:
      - name: key-auth
        config:
          key_names: [&quot;apikey&quot;, &quot;x-api-key&quot;]
          key_in_query: false

<span class="tok-comment"># Global logging plugins (ap dung cho moi route di qua Kong)</span>
plugins:
  <span class="tok-comment"># Cach 1 (KHUYEN DUNG voi Docker/K8s): file-log ghi JSON ra /dev/stdout de Alloy/Filebeat/Fluent Bit keo</span>
  - name: file-log
    config:
      path: /dev/stdout
      reopen: false
      custom_fields_by_lua:
        <span class="tok-comment"># Ghi de / che header nhay cam, querystring, VA ca request.uri/request.url (ke ca khi 401!)</span>
        <span class="tok-comment"># Luu y: cu phap key long (dau cham) va return nil CHUA duoc chay kiem tren kong:3.9.5 that</span>
        request.headers.authorization: &quot;return kong.request.get_header(&#39;authorization&#39;) and &#39;[REDACTED]&#39; or nil&quot;        <span class="tok-comment"># fallback, Kong already redacts by default</span>
        request.headers.proxy-authorization: &quot;return kong.request.get_header(&#39;proxy-authorization&#39;) and &#39;[REDACTED]&#39; or nil&quot;  <span class="tok-comment"># fallback, Kong already redacts by default</span>
        request.headers.apikey: &quot;return kong.request.get_header(&#39;apikey&#39;) and &#39;[REDACTED]&#39; or nil&quot;
        request.headers.x-api-key: &quot;return kong.request.get_header(&#39;x-api-key&#39;) and &#39;[REDACTED]&#39; or nil&quot;
        request.headers.cookie: &quot;return kong.request.get_header(&#39;cookie&#39;) and &#39;[REDACTED]&#39; or nil&quot;
        response.headers.set-cookie: &quot;return kong.response.get_header(&#39;set-cookie&#39;) and &#39;[REDACTED]&#39; or nil&quot;
        request.querystring.apikey: &quot;return kong.request.get_query_arg(&#39;apikey&#39;) and &#39;[REDACTED]&#39; or nil&quot;
        request.querystring.token: &quot;return kong.request.get_query_arg(&#39;token&#39;) and &#39;[REDACTED]&#39; or nil&quot;
        request.querystring.access_token: &quot;return kong.request.get_query_arg(&#39;access_token&#39;) and &#39;[REDACTED]&#39; or nil&quot;
        request.uri: &quot;local u = kong.request.get_path_with_query() or &#39;&#39;; return (u:gsub(&#39;([?&amp;])([^=&amp;]+)=([^&amp;]*)&#39;, function(p,k) local l=k:lower(); if l==&#39;apikey&#39; or l==&#39;api_key&#39; or l==&#39;token&#39; or l==&#39;access_token&#39; then return p..k..&#39;=[REDACTED]&#39; end end))&quot;
        request.url: &quot;local u = kong.request.get_scheme()..&#39;://&#39;..kong.request.get_host()..(kong.request.get_path_with_query() or &#39;&#39;); return (u:gsub(&#39;([?&amp;])([^=&amp;]+)=([^&amp;]*)&#39;, function(p,k) local l=k:lower(); if l==&#39;apikey&#39; or l==&#39;api_key&#39; or l==&#39;token&#39; or l==&#39;access_token&#39; then return p..k..&#39;=[REDACTED]&#39; end end))&quot;

  <span class="tok-comment"># Cach 2 (Hoac dung http-log day bat dong bo theo lo sang Vector / Logstash / Fluent Bit HTTP input)</span>
  <span class="tok-comment"># - name: http-log</span>
  <span class="tok-comment">#   config:</span>
  <span class="tok-comment">#     http_endpoint: http://log-collector:8080/kong-logs</span>
  <span class="tok-comment">#     method: POST</span>
  <span class="tok-comment">#     content_type: application/json</span>
  <span class="tok-comment">#     timeout: 2000</span>
  <span class="tok-comment">#     keepalive: 60000</span>
  <span class="tok-comment">#     queue:</span>
  <span class="tok-comment">#       max_batch_size: 50         # Mac dinh Kong 3.x la 1 (1 req = 1 POST) -&gt; phai tang len!</span>
  <span class="tok-comment">#       max_coalescing_delay: 1    # Mac dinh 1 giay</span>
  <span class="tok-comment">#       max_entries: 10000         # Mac dinh 10000 dong; day thi bo dong cu nhat</span>
  <span class="tok-comment">#       max_bytes: 10485760        # Gioi han 10 MB RAM cho hang doi (mac dinh null)</span>
  <span class="tok-comment">#       max_retry_time: 60         # Thu lai lo loi toi da 60 giay (mac dinh 60)</span></code></pre>

<p><em>Important verification note:</em> The dotted nested-key syntax and <code>return nil</code> behavior in <code>custom_fields_by_lua</code> above have <strong>not been tested on a live <code>kong:3.9.5</code> container</strong> on this authoring machine. Always verify on your own container that <code>request.headers.*</code>, <code>request.querystring.*</code>, <code>request.uri</code>, and <code>request.url</code> are overwritten as expected (including on <code>401</code> requests), and keep a second redaction pass in your log shipper.</p>

<p>Pair that <code>kong.yml</code> with Docker non-blocking mode and log rotation in <code>docker-compose.yml</code> so container stdout neither stalls Kong workers nor fills your VPS disk (remember <code>cuongthai.com</code>&#39;s 18/08/2026 disk scare!):</p>

<pre><code class="language-yaml"><span class="tok-comment"># Trich docker-compose.yml cho kong:3.9 (khong chay tren may soan — can Docker)</span>
services:
  kong:
    image: kong:3.9
    environment:
      KONG_DATABASE: &quot;off&quot;
      KONG_DECLARATIVE_CONFIG: /etc/kong/kong.yml
      KONG_PROXY_ACCESS_LOG: /dev/null  <span class="tok-comment"># Tat access log text mac dinh de tranh ghi trung lap 2 lan</span>
      KONG_PROXY_ERROR_LOG: /dev/stderr
      KONG_ADMIN_LISTEN: 127.0.0.1:8001
      <span class="tok-comment"># Neu Kong dung sau LB/Cloudflare, bo chu thich de client_ip ghi dung IP khach:</span>
      <span class="tok-comment"># KONG_TRUSTED_IPS: &quot;10.0.0.0/8,172.16.0.0/12&quot;</span>
      <span class="tok-comment"># KONG_REAL_IP_HEADER: &quot;X-Forwarded-For&quot;</span>
      <span class="tok-comment"># KONG_REAL_IP_RECURSIVE: &quot;on&quot;</span>
    volumes:
      - ./kong.yml:/etc/kong/kong.yml:ro
    ports:
      - &quot;127.0.0.1:8000:8000&quot;
    logging:
      driver: json-file
      options:
        mode: non-blocking       <span class="tok-comment"># Tranh mac dinh blocking lam nghen worker Kong khi stdout cham</span>
        max-buffer-size: &quot;4m&quot;    <span class="tok-comment"># Bo dem vong 4 MB cho che do non-blocking</span>
        max-size: &quot;20m&quot;          <span class="tok-comment"># Moi tep log container toi da 20 MB</span>
        max-file: &quot;5&quot;            <span class="tok-comment"># Giu toi da 5 tep xoay vong (= tran 100 MB tren dia!)</span></code></pre>

<p>Test your local Kong container with <code>curl</code> (always store sample keys in shell variables first, never hardcode keys inline in headers or URLs):</p>

<pre><code class="language-bash"><span class="tok-comment"># Gan khoa va token mau vao bien shell truoc khi goi curl (khong chay tren may soan)</span>
KEY_PRO=demo-key-pro
JWT_DEMO=demoHeader.demoPayload.demoSig

<span class="tok-comment"># 1) Goi hop le qua Kong kem header nhay cam de kiem tra redaction</span>
curl -i &quot;http://127.0.0.1:8000/v1/bookings?room=LAB-AI-01&quot; -H &quot;x-api-key: $KEY_PRO&quot; -H &quot;Authorization: Bearer $JWT_DEMO&quot;

<span class="tok-comment"># 2) Thu gui API key qua query string (bi chan ngay nho key_in_query: false)</span>
curl -i &quot;http://127.0.0.1:8000/v1/rooms?apikey=$KEY_PRO&quot;

<span class="tok-comment"># 3) Tu kiem tra dong JSON tu container Kong (can xac minh thuc te tren may ban)</span>
docker logs --tail 5 kong</code></pre>

<p><strong>What to verify when you run this on your own machine (not executed here):</strong> Command 1 should return <code>HTTP 200</code>, and Command 2 should return <code>HTTP 401</code> because <code>key_in_query: false</code> rejects keys placed in URLs. Inspect <code>docker logs --tail 5 kong</code> carefully for <em>both</em> requests: check that <code>service.name</code>, <code>consumer.username</code>, and <code>latencies</code> appear, and explicitly verify that neither <code>$KEY_PRO</code> nor <code>$JWT_DEMO</code> leaks into <code>request.headers.*</code>, <code>request.querystring.*</code>, <code>request.uri</code>, or <code>request.url</code> (especially on the <code>401</code> line from Command 2!). If your <code>kong:3.9</code> patch handles nested <code>custom_fields_by_lua</code> keys differently, adjust the Lua hook or enforce field redaction in your shipper.</p>

<h3>6. Attacker&#39;s angle, real incidents, and defense-in-depth</h3>
<p>Centralized gateway logs are both a goldmine for defenders and a prime target for attackers:</p>
<ul>
  <li><strong>Credential harvesting from centralized log stores (OWASP API2:2023 &amp; API8:2023):</strong> On a real team, dozens of developers, QA engineers, and support staff have read access to Kibana or Grafana Loki to debug issues. If a gateway leaks <code>apikey</code> / <code>x-api-key</code>, <code>Cookie</code>, URL query tokens, or (via a custom logger/hook) <code>Authorization: Bearer &lt;JWT&gt;</code> into logs, <em>anyone</em> with read-only log viewer permission — or an attacker who compromises a single low-privilege log shipper or S3/R2 log archive — can replay live admin JWTs and API keys without ever touching PostgreSQL or your auth service! (To appreciate the blast radius of even one misused production key, recall <code>cuongthai.com</code>&#39;s 10/10/2026 incident where accidentally using a live R2 key in local dev/test left 98 junk files on the production bucket — that incident did not come from logs, yet hypothetically a production key leaked into a shared log dashboard opens the same door to every reader.)</li>
  <li><strong>Log forging &amp; blind-spot attacks (CWE-117 &amp; Log Flooding):</strong> As Demo 3 section 4 showed, plain-text logs let attackers inject newlines to fabricate fake audit entries. Attackers also flood invalid routes (<code>404</code>/<code>401</code> storms) hoping either to fill your VPS disk (triggering a <code>no space left on device</code> outage like <code>cuongthai.com</code>&#39;s 18/08/2026 incident) or to overflow <code>http-log</code>&#39;s bounded queue so legitimate attack traces get dropped!</li>
  <li><strong>Configuration blast radius at the edge (Meta 04/10/2021 lesson):</strong> According to <a href="https://engineering.fb.com/2021/10/05/networking-traffic/outage-details/" target="_blank" rel="noopener">Meta Engineering&#39;s official outage postmortem</a>, a single faulty change on centralized network infrastructure propagated across the entire backbone. At the API Gateway layer, pushing an untested Lua snippet in <code>custom_fields_by_lua</code> or pointing a synchronous logger at an unreachable endpoint can break or blind every route at once — always validate declarative config in staging first (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-1-3-khai-bao">Lesson 1.3</a>).</li>
</ul>

<div class="callout danger"><p><strong>The &quot;Double-Whammy&quot; incident when logging is poorly engineered:</strong> A partner script bugs out and fires 10,000 requests/minute with an expired key. Because the gateway logs every <code>401</code> synchronously to a slow log server (or writes unrotated verbose JSON files to the VPS root partition), the logging system either stalls valid user traffic or fills the disk to 100%, crashing PostgreSQL and Kong together. <strong>Rule:</strong> your logging pipeline must NEVER be able to take down your production API!</p></div>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Decouple logging from request latency</div><div class="lz-nsub">Write structured JSON in the post-response phase (<code>file-log</code> to <code>/dev/stdout</code> with Docker <code>mode: non-blocking</code> + shipper, or async batched <code>http-log</code> with bounded queue).</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Cap disk &amp; memory everywhere</div><div class="lz-nsub">Set Docker <code>max-size</code>/<code>max-file</code> (or <code>logrotate</code>) and cap <code>http-log</code> <code>max_entries</code> so log storms drop excess logs instead of killing Kong or PostgreSQL.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Redact at TWO layers + ban query tokens</div><div class="lz-nsub">Set <code>key_in_query: false</code>, mask sensitive headers/query params case-insensitively at Kong AND in your shipper, and log <code>consumer</code> or SHA-256 fingerprints instead.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Test logs in CI like production code</div><div class="lz-nsub">Run an automated secret-leak assertion (like Demo 3&#39;s scanner) and verify valid single-line JSON on staging before every deploy.</div></div></div>
</div>

<h3>How teams do this in production</h3>
<ul>
  <li><strong>Keep <code>kong.yml</code> and log-shipper redaction rules in Git with mandatory PR review:</strong> Any change to <code>file-log</code>, <code>http-log</code>, or Fluent Bit / Grafana Alloy pipelines goes through GitOps (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-1-3-khai-bao">Lesson 1.3</a>). Reviewers specifically check: are <code>apikey</code>, <code>x-api-key</code>, <code>Cookie</code>, <code>Set-Cookie</code>, <code>request.querystring</code>, and <code>request.uri</code>/<code>request.url</code> redacted (alongside Kong&#39;s built-in <code>Authorization</code>/<code>Proxy-Authorization</code> redaction)? Is <code>KONG_PROXY_ACCESS_LOG</code> set to <code>/dev/null</code> so Kong does not duplicate plain-text Nginx logs alongside JSON <code>file-log</code>?</li>
  <li><strong>Test logging resilience &amp; secret scrubbing on staging before production:</strong> Staging runs an automated test sending a dummy Bearer token, API key, and cookie through Kong, then queries staging Loki/Elasticsearch to prove <strong>0 raw credentials</strong> appear — and simulates a collector outage to verify client p95 latency does not budge.</li>
  <li><strong>Lock down Admin API and enforce RBAC on Kibana/Grafana:</strong> Kong&#39;s Admin API (<code>:8001</code>) never faces the Internet (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-8-3-bao-mat-admin">Lesson 8.3</a>). Even after redaction, centralized gateway logs contain IP addresses and usage patterns, so teams restrict log dashboards by role, issue per-client revocable keys, and set strict retention policies (e.g., 14–30 days hot, archived or deleted afterward).</li>
  <li><strong>Monitor the logging pipeline itself (p95, 5xx, AND dropped logs):</strong> Teams track per-route p95 and 5xx rates via Prometheus (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-5-2-metrics">Lesson 5.2</a>) AND set an alert on shipper dropped-log counters or disk usage &gt; 80% so you notice when logs go dark before an incident hits.</li>
  <li><strong>Roll out noisy schema or pipeline changes via canary with rollback criteria:</strong> Before enabling a new Lua redaction hook or switching shippers across all Kong nodes, teams enable it on a canary gateway node and verify CPU overhead, valid JSON parsing, and zero error-log spikes before rolling out fleet-wide.</li>
</ul>

<h3>What interviewers will ask</h3>
<ol>
  <li><strong>[Intern / Fresher] &quot;Why shouldn&#39;t an API Gateway log the full <code>Authorization</code> header or raw URL query string, and how do you debug user issues without them?&quot;</strong><br>
    <em>Sample answer:</em> Logging <code>Authorization</code>, <code>apikey</code>/<code>x-api-key</code>, <code>Cookie</code>, <code>Set-Cookie</code>, or <code>?token=</code> turns your centralized log platform (Kibana/Loki) into a treasure chest of live credentials — anyone with read-only log access or a compromised log archive can replay valid sessions. (Note that Kong&#39;s <code>kong.log.serialize()</code> redacts <code>authorization</code> and <code>proxy-authorization</code> to <code>&quot;REDACTED&quot;</code> by default, but it does <strong>not</strong> redact <code>apikey</code>, <code>x-api-key</code>, <code>cookie</code>, <code>set-cookie</code>, <code>request.querystring</code>, <code>request.uri</code>, or <code>request.url</code> — so you must still scrub all of those at the gateway and shipper!) To debug safely without secrets, log the authenticated <code>consumer.username</code> / <code>user_id</code> resolved by the gateway, a unique <code>request_id</code>, and (if needed for unauthenticated failures) a one-way truncated hash fingerprint of the key.<br>
    <em>Follow-up &quot;why&quot;:</em> &quot;Why isn&#39;t checking <code>header === &#39;Authorization&#39;</code> enough?&quot; — HTTP headers are case-insensitive (clients can send <code>authorization</code> or <code>X-API-Key</code>), and legacy clients sometimes sneak secrets into query parameters (<code>request.querystring</code>, <code>request.uri</code>, <code>request.url</code>) or response <code>Set-Cookie</code> headers, so redaction must be case-insensitive across request headers, response headers, and URLs/query parameters.<br>
    <em>Common mistake:</em> Saying &quot;we keep logs private inside the VPC so logging JWTs is fine&quot; or assuming Kong&#39;s built-in <code>Authorization</code> redaction also hides <code>apikey</code>, cookies, and query strings — internal log stores have far broader access and weaker controls than auth databases (violation of least privilege).</li>
  <li><strong>[1–2 yr Backend] &quot;A customer complains <code>GET /v1/bookings</code> is slow. How do you use Kong&#39;s access log to prove in 30 seconds whether Kong or the backend service is the bottleneck?&quot;</strong><br>
    <em>Sample answer:</em> Check the three latency fields on that route&#39;s JSON access log: <code>latencies.request</code> (total), <code>latencies.kong</code> (gateway plugin/routing overhead), and <code>latencies.proxy</code> (upstream wait). If <code>proxy ≈ request</code> and <code>kong</code> is tiny, the bottleneck is inside <code>booking-service</code> (or its DB); if <code>kong</code> is large while <code>proxy</code> is tiny, look at Kong OSS plugins such as <code>rate-limiting</code> waiting on Redis (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-3-2-redis-cum">Lesson 3.2</a>), heavy <code>pre-function</code>/<code>post-function</code> Lua scripts, <code>jwt</code>/<code>request-transformer</code> under heavy load, or Kong worker CPU saturation (and on paid Kong Enterprise, OAuth/OIDC introspection); if <code>request</code> is much larger than <code>kong + proxy</code>, the delay is slow client network transfer.<br>
    <em>Follow-up &quot;why&quot;:</em> &quot;What if the customer reports <code>429</code> or <code>401</code> and <code>booking-service</code> has zero logs?&quot; — That is normal when Kong short-circuits requests at the edge; real Kong&#39;s access log records <code>latencies.proxy: -1</code> and omits <code>upstream_status</code>, confirming no upstream was ever contacted (unlike a <code>502</code> refused connection with small <code>proxy &gt;= 0</code> or a <code>504</code> timeout with large <code>proxy</code>).<br>
    <em>Common mistake:</em> Looking only at average total response time and guessing &quot;the database is slow&quot; without separating gateway plugin latency from upstream latency.</li>
  <li><strong>[2–3 yr / Mid-Senior] &quot;Compare Kong&#39;s <code>file-log</code> (to stdout + shipper) versus <code>http-log</code>. What happens to API latency and RAM if Elasticsearch/Loki goes down for 15 minutes?&quot;</strong><br>
    <em>Sample answer:</em> With <code>file-log</code> to <code>/dev/stdout</code> plus a shipper (Fluent Bit/Alloy/Filebeat), Kong has looser coupling to ELK/Loki — Kong opens no network socket to the log store. However, <code>file-log</code> writes synchronously in the <code>log</code> phase and Docker&#39;s <code>json-file</code> driver defaults to <code>blocking</code> mode, so you should configure Docker <code>mode: non-blocking</code> + <code>max-buffer-size</code> to ensure a stalled stdout pipeline cannot block Kong workers, and explicitly enable shipper disk buffering (e.g., Fluent Bit <code>storage.type filesystem</code>, since Filebeat/Fluent Bit buffer in RAM by default) alongside Docker <code>max-size</code>/<code>max-file</code>. With <code>http-log</code>, Kong pushes batches asynchronously from a bounded in-memory queue (remember to raise <code>queue.max_batch_size</code> above its default <code>1</code>!) — API latency stays flat because flushing runs in background timers, <em>but</em> during a 15-minute outage batches expire past <code>max_retry_time</code> and the queue fills up, so Kong drops oldest entries to avoid OOM.<br>
    <em>Follow-up &quot;why&quot;:</em> &quot;Why shouldn&#39;t we simply set <code>http-log</code> queue size to unlimited so we never lose a single log?&quot; — An unbounded queue turns a logging outage into an API outage: Kong&#39;s memory grows until the OS OOM-kills the gateway container (exit 137). Availability of the production API always beats 100% access-log delivery.<br>
    <em>Common mistake:</em> Thinking <code>http-log</code> sends a blocking HTTP call per request, assuming Docker <code>json-file</code> is non-blocking by default, or forgetting log rotation and shipper disk buffering.</li>
  <li><strong>[3+ yr / System Design] &quot;You are designing centralized gateway logging for 500 req/s across 4 Kong nodes. Would you pick ELK or Grafana Loki, and what schema mistakes would crash it?&quot;</strong><br>
    <em>Sample answer:</em> First do the capacity math: 500 req/s is ~43.2M req/day (~19 GB/day raw if trimmed to 450 B/line, ~2.5–4 GB/day compressed). Choose <strong>Loki</strong> (with object storage like S3/R2) if cost efficiency and unified Grafana metrics+logs matter most; choose <strong>ELK/OpenSearch</strong> if security/product teams need instant full-text &amp; high-cardinality ad-hoc aggregations across all fields and have the RAM budget. The #1 schema mistake on Loki is putting high-cardinality fields (<code>request_id</code>, <code>client_ip</code>, raw <code>uri</code>) into stream labels instead of JSON body; on ELK, it is dynamic mapping explosion from arbitrary user-supplied JSON headers/query keys.<br>
    <em>Follow-up &quot;why&quot;:</em> &quot;How do you cut log costs by 50% without losing incident visibility?&quot; — Drop noisy <code>200 OK</code> health-check probes, strip verbose unneeded headers (<code>Accept</code>, <code>Sec-Ch-Ua</code>), keep 100% of <code>4xx/5xx</code> and slow requests while sampling routine <code>200 OK</code> static/read traffic if needed, and use metrics (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-5-2-metrics">Lesson 5.2</a>) for high-level counters.<br>
    <em>Common mistake:</em> Jumping straight to &quot;put everything in Elasticsearch&quot; with zero volume estimation, no redaction layer, and no mention of label cardinality or retention cost.</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
  <ol>
    <li><strong>Run all three local demos and inspect the real numbers:</strong> execute <code>node chay/api-gateway-5-1-log/01-gateway-access-log-va-phan-tach-do-tre.mjs</code>, <code>02-http-log-batch-va-co-lap-loi.mjs</code>, and <code>03-che-token-va-chong-log-injection.mjs</code>; compare <code>latencies.kong</code> vs. <code>latencies.proxy</code>, sync vs. async latency during collector slowdown, and leaky vs. redacted JSON logs.</li>
    <li><strong>Add a <code>429</code> rate-limit short-circuit case in Demo 1:</strong> open <code>chay/api-gateway-5-1-log/01-gateway-access-log-va-phan-tach-do-tre.mjs</code>, add a simple per-consumer counter (limit = 2 requests) before proxying so a 3rd call from <code>labflow-web</code> returns <code>HTTP 429</code> with <code>latencies.proxy: -1</code> and <code>upstream_status: null</code> (no upstream call), and confirm <code>rooms-service</code> hit count does NOT increase.</li>
    <li><strong>Experiment with queue backpressure in Demo 2:</strong> open <code>chay/api-gateway-5-1-log/02-http-log-batch-va-co-lap-loi.mjs</code>, keep <code>maxBatchSize: 3</code> and tighten <code>maxQueueEntries</code> from <code>5</code> down to <code>4</code> (so batches still flush when hitting size <code>3</code> rather than waiting for <code>flushIntervalMs</code>), re-run Phase 3, and observe how <code>droppedLogs</code> increases while client latency stays around ~20 ms and <code>ok=12/12</code>.</li>
    <li><strong>Harden a new custom header &amp; query param in Demo 3:</strong> open <code>chay/api-gateway-5-1-log/03-che-token-va-chong-log-injection.mjs</code>, add <code>x-session-token</code> to <code>SENSITIVE_HEADERS</code> and <code>refresh_token</code> to <code>SENSITIVE_QUERY_KEYS</code>, send a test request carrying both (using dummy values), and add those dummy values to <code>DEMO_SECRETS</code> so the automated leak scanner checks them.</li>
  </ol>
  <p><strong>Done when:</strong> Demo 1 logs a <code>429</code> line with <code>proxy: -1</code> and <code>up_status: null</code> (matching real Kong&#39;s short-circuit signal) without incrementing backend hits; Demo 2 Phase 3 still returns <code>12/12</code> HTTP 200 under <code>maxQueueEntries: 4</code> (with <code>maxBatchSize: 3</code>) with higher <code>droppedLogs</code>; and Demo 3&#39;s leak scanner reports <code>0/6</code> leaked secrets in the hardened log!</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Structured Access Log (NDJSON)</span><span class="v">One valid JSON object per request on a single line, making filtering, aggregation, and newline escaping automatic.</span></div>
  <div class="kv"><span class="k">Three-Way Latency Split (<code>request</code> / <code>kong</code> / <code>proxy</code>)</span><span class="v">Separates total request time into gateway plugin overhead (<code>kong</code>) and upstream wait time (<code>proxy</code>) for instant bottleneck triage.</span></div>
  <div class="kv"><span class="k"><code>file-log</code> (Pull / Tail Shipping)</span><span class="v">Kong OSS plugin writing JSON lines to <code>/dev/stdout</code> or a rotated file so an external shipper (Alloy/Fluent Bit/Filebeat) forwards them asynchronously.</span></div>
  <div class="kv"><span class="k"><code>http-log</code> (Async Batched Push)</span><span class="v">Kong OSS plugin that buffers log lines in a bounded memory queue and POSTs batches post-response without blocking clients.</span></div>
  <div class="kv"><span class="k">High-Cardinality Label Explosion</span><span class="v">Putting unique per-request values (<code>request_id</code>, <code>client_ip</code>, raw URLs) into Grafana Loki stream labels, creating millions of streams and crashing Loki.</span></div>
  <div class="kv"><span class="k">Redaction &amp; Key Fingerprinting</span><span class="v">Replacing sensitive headers/query params with <code>[REDACTED]</code> case-insensitively and logging only <code>consumer</code> or a truncated SHA-256 hash.</span></div>
  <div class="kv"><span class="k">CRLF Log Injection (CWE-117)</span><span class="v">Injecting newline characters into untrusted request inputs to forge fake entries in plain-text logs; defeated by strict JSON serialization.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li><strong>The gateway access log starts every investigation:</strong> Demo 1 proved how logging <code>service</code>, <code>route</code>, <code>consumer</code> (absent/<code>null</code> on default <code>401</code>), <code>upstream_status</code>, and 3-way <code>latencies</code> (<code>kong</code> vs. <code>proxy</code>) separates slow upstreams (<code>183 ms</code>), slow gateway plugins (<code>121 ms</code>), edge short-circuits (<code>401</code>, <code>proxy: -1</code>), dead upstreams (<code>502</code>, tiny <code>proxy</code>), and upstream timeouts (<code>504</code>, large <code>proxy</code>) in seconds.</li>
  <li><strong>Never log synchronously on the request path:</strong> Demo 2 proved synchronous logging jumps client latency from <strong>46 ms → 373 ms</strong> when the collector lags, while an async batched <code>http-log</code> queue keeps clients at <strong>20–21 ms</strong> and survives collector crashes cleanly by capping queue memory (remember to raise Kong&#39;s <code>queue.max_batch_size</code> above its default <code>1</code> and tune <code>max_entries</code>/<code>max_bytes</code>/<code>max_retry_time</code>).</li>
  <li><strong>Prefer <code>file-log</code> to <code>/dev/stdout</code> + shipper + Docker non-blocking &amp; rotation in production:</strong> It gives looser coupling to ELK/Loki than direct push; set Docker <code>mode: non-blocking</code>, <code>max-buffer-size</code>, and <code>max-size</code>/<code>max-file</code> (plus shipper disk buffering like Fluent Bit <code>storage.type filesystem</code>) so stdout stalls never block Kong workers and logs never fill the disk.</li>
  <li><strong>Match ELK vs. Loki to your budget and avoid Loki label explosion:</strong> Keep Loki labels low-cardinality (<code>app</code>, <code>env</code>, <code>service</code>) and keep <code>request_id</code>, <code>consumer</code>, and <code>uri</code> inside the JSON body; configure <code>trusted_ips</code> + <code>real_ip_header</code> behind LB/Cloudflare so <code>client_ip</code> is accurate, and trim unneeded headers to save gigabytes per day.</li>
  <li><strong>Scrub secrets at two layers and ban query-string keys:</strong> Kong&#39;s <code>kong.log.serialize()</code> redacts <code>authorization</code> and <code>proxy-authorization</code> by default, NOT <code>apikey</code>, <code>x-api-key</code>, <code>cookie</code>, <code>set-cookie</code>, <code>request.querystring</code>, <code>request.uri</code>, or <code>request.url</code>. Set <code>key_in_query: false</code>, redact those unredacted headers, query params, AND <code>request.uri</code>/<code>request.url</code> case-insensitively at both gateway and shipper (Demo 3: <code>4/4</code> leaks → <code>0/4</code> leaks), log <code>consumer</code> or SHA-256 fingerprints instead of raw tokens, and use strict JSON to neutralize CRLF log injection.</li>
  <li><strong>Next lesson:</strong> logs tell you <em>what happened on individual requests</em>; in <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-5-2-metrics">Lesson 5.2 (Metrics with Prometheus and Grafana)</a> you will turn gateway traffic into real-time p50/p95/p99 latency and error-rate dashboards!</li>
</ul>

<a class="link-card" href="https://developer.konghq.com/gateway/" target="_blank" rel="noopener">
  <span class="lc-ico">🦍</span>
  <span class="lc-body"><span class="lc-title">Kong Gateway Official Documentation</span><span class="lc-sub">Reference for Kong OSS logging plugins (file-log, http-log), custom_fields_by_lua redaction, and queue settings.</span></span>
</a>
<a class="link-card" href="https://developer.konghq.com/gateway/configuration/" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">Kong Gateway Configuration Reference</span><span class="lc-sub">Official guide to KONG_PROXY_ACCESS_LOG, KONG_PROXY_ERROR_LOG, DB-less settings, and environment variables.</span></span>
</a>
<a class="link-card" href="https://api-security.owasp.org/editions/2023/en/0x11-t10" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">OWASP API Security Top 10 (2023)</span><span class="lc-sub">Covers API2:2023 (Broken Authentication) and API8:2023 (Security Misconfiguration) — why leaking tokens into logs breaks auth boundaries.</span></span>
</a>
<a class="link-card" href="https://engineering.fb.com/2021/10/05/networking-traffic/outage-details/" target="_blank" rel="noopener">
  <span class="lc-ico">📡</span>
  <span class="lc-body"><span class="lc-title">Meta Engineering — Details of the October 4, 2021 Outage</span><span class="lc-sub">Official postmortem illustrating why faulty changes on centralized edge/network infrastructure must be isolated and tested before rollout.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 5 · Bài 5.1 · Quan sát hệ thống từ cổng vào</span>
<h2>Log truy cập ở API Gateway: mở đầu mọi cuộc điều tra từ cửa chính mà không làm lộ một token nào</h2>
<p class="lead">Hết Chương 4, cổng vào LabFlow của bạn đã biết chia đường, kiểm API key/JWT, giới hạn lượt gọi bằng Redis, cache response và đứng trước các BFF. Giờ Chương 5 bật đèn chiếu sáng lên cả hệ thống: vì <strong>mọi request từ ngoài vào đều phải đi qua gateway</strong>, log truy cập có cấu trúc (structured access log — nhật ký mỗi lượt gọi dạng JSON) chính là nơi đầu tiên kỹ sư mở ra mỗi khi có sự cố. Bài này dạy bạn tách độ trễ thành <strong>thời gian của gateway vs. thời gian của service phía sau</strong>, chọn giữa <strong><code>file-log</code></strong> (mô hình kéo) và <strong><code>http-log</code></strong> (đẩy bất đồng bộ theo lô) trên Kong mà không làm chậm khách hàng, đẩy log sạch về <strong>ELK hoặc Grafana Loki</strong> mà không làm nổ chỉ mục Loki, và <strong>che sạch token, API key, cookie cùng bí mật trên URL</strong> ngay tại cửa chính.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/log-tu-a-den-z/learn?lessonSlug=log-10-2-nginx-access-error">Log từ A đến Z 10.2 (Đọc access và error log của nginx)</a>, <a href="/courses/log-tu-a-den-z/learn?lessonSlug=log-13-3-cdn-proxy">Log 13.3 (Log CDN và reverse proxy, X-Forwarded-For, Ray ID)</a>, <a href="/courses/log-tu-a-den-z/learn?lessonSlug=log-15-1-vi-sao-tap-trung">Log 15.1 (Vì sao gom log tập trung)</a> và <a href="/courses/log-tu-a-den-z/learn?lessonSlug=log-16-3-khong-log-bi-mat">Log 16.3 (Không bao giờ ghi bí mật hay dữ liệu cá nhân)</a>: bạn đã biết đọc định dạng combined của nginx, so <code>rt</code> với <code>urt</code>, đọc <code>X-Forwarded-For</code> từ phải sang trái và lý do phải gom log về một kho. Bài này KHÔNG lặp lại cách cắt dòng combined hay giả mạo IP sau Cloudflare — mà đi sâu hẳn vào <strong>tầng API Gateway</strong>: ngữ cảnh cấp API của Kong (<code>service</code>, <code>route</code>, <code>consumer</code>, 3 khoảng độ trễ), <code>file-log</code> vs. <code>http-log</code> gom lô bất đồng bộ, cách nối Kong vào ELK/Loki an toàn, và kỹ thuật che token + chặn chèn log ngay tại cổng.</p></div>

<h3>1. Vì sao log truy cập của gateway mở đầu mọi cuộc điều tra?</h3>
<p>Quay lại liên tưởng toà nhà văn phòng nhiều công ty. API Gateway (Kong) là <strong>quầy lễ tân ở sảnh</strong>, còn log truy cập (access log) chính là <strong>cuốn sổ khách</strong> đặt trên quầy. Mọi vị khách — dù lên Tầng 4 (<code>rooms-service</code> viết bằng Node.js), lên Tầng 5 (<code>booking-service</code> viết bằng Spring Boot), hay bị chặn ngay ngoài sảnh vì thẻ hết hạn — đều để lại đúng một dòng có cấu trúc rõ ràng trong cuốn sổ đó.</p>
<p>Vì sao cuốn sổ của API Gateway giàu thông tin hơn access log của một reverse proxy Nginx thuần? Nginx thuần thực ra cũng tách được thời gian chờ upstream nhờ cặp biến <code>$request_time</code> (<code>rt</code>) và <code>$upstream_response_time</code> (<code>urt</code>) như bạn đã học ở Log 10.2, bên cạnh IP kết nối, đường dẫn URL và mã trạng thái. Cái API Gateway có thêm là <em>ngữ cảnh cấp API</em> và tách rõ phần việc theo plugin, nên mỗi dòng JSON tự động mang sẵn bốn thông tin vàng giúp bạn khoanh vùng sự cố trong 5 giây lúc 2 giờ sáng:</p>
<ul>
  <li><strong>Khớp đúng thực thể API (<code>service</code> và <code>route</code>):</strong> Nhìn vào là biết ngay request đi vào <code>bookings-route → booking-service</code> mà không cần viết biểu thức chính quy lọc URL rải rác ở 15 service.</li>
  <li><strong>Biết đích danh ai đang gọi (<code>consumer</code> — khách dùng API và gói dịch vụ):</strong> Sau khi <code>key-auth</code> (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-2-1-key-auth">Bài 2.1</a>) hoặc <code>jwt</code> (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-2-2-jwt">Bài 2.2</a>) chạy xong, gateway biết rõ khách là <code>labflow-web</code> hay <code>partner-pro</code> — còn với request chưa xác thực (<code>401</code>), mặc định trường <code>consumer</code> sẽ vắng/<code>null</code> (Kong chỉ gán một consumer <code>anonymous</code> nếu bạn chủ động cấu hình tuỳ chọn <code>anonymous</code> trên <code>key-auth</code>/<code>jwt</code>). Bạn thấy ngay nếu một đối tác bị lỗi vòng lặp đang gây ra phần lớn lỗi <code>429</code> hoặc <code>500</code>.</li>
  <li><strong>Tách độ trễ làm ba khúc (<code>latencies.request</code>, <code>latencies.kong</code>, <code>latencies.proxy</code>):</strong> Thay vì phải tự trừ tay <code>rt - urt</code> như ở Nginx, Kong tách sẵn tổng thời gian phục vụ (<code>request</code>) thành thời gian chạy plugin/định tuyến trong gateway (<code>kong</code>) và thời gian chờ microservice phía sau (<code>proxy</code>). Nếu <code>proxy</code> vọt lên 183 ms còn <code>kong</code> là 0 ms, kiểm tra ngay <code>booking-service</code>; ngược lại nếu <code>kong</code> vọt lên 121 ms còn <code>proxy</code> chỉ 23 ms, chính gateway đang nghẽn (ví dụ chờ Redis đếm rate limit ở <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-3-2-redis-cum">Bài 3.2</a>)!</li>
  <li><strong>Thấy cả những request bị chặn ngay ở cửa (<code>latencies.proxy: -1</code> và không có upstream):</strong> Khi Kong chặn sớm (short-circuit — ngắt mạch sớm) bằng <code>401</code> sai khoá, <code>403</code> sai nhóm ACL, <code>413</code> body quá lớn, <code>429</code> vượt hạn mức, hoặc trả ngay từ <code>proxy-cache</code> (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-4-2-cache">Bài 4.2</a>), microservice phía sau <strong>hoàn toàn không nhận được request và không có dòng log nào</strong>. Trên Kong thật, các request chặn sớm sẽ ghi <code>latencies.proxy = -1</code> và không có trường <code>upstream_status</code> — dấu hiệu rõ nhất cho thấy Kong đã xử lý tại cửa mà chưa chạm upstream.</li>
</ul>

<p><strong>Hai trường định danh riêng của Kong cần cấu hình ngay từ đầu:</strong> Thứ nhất, mã <code>request_id</code> dùng để nối log gateway sang log microservice lấy từ đâu? Kong tự sinh sẵn một mã duy nhất cho từng request (<code>X-Kong-Request-Id</code>), và bạn có thể bật plugin mã nguồn mở <strong><code>correlation-id</code></strong> để truyền thống nhất header mã nối này xuống mọi microservice lẫn trả về client — ta sẽ nối đầu-cuối cùng OpenTelemetry ở <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-5-3-tracing">Bài 5.3 (Lần vết request phân tán)</a>. Thứ hai, nếu Kong đứng sau Load Balancer, Nginx hay Cloudflare, trường <code>client_ip</code> của Kong sẽ ghi <strong>IP nội bộ của LB/proxy</strong> chứ không phải IP thật của khách nếu bạn chưa cấu hình cặp tham số riêng của Kong là <code>trusted_ips</code> (<code>KONG_TRUSTED_IPS</code>), <code>real_ip_header</code> (<code>KONG_REAL_IP_HEADER</code>, vd: <code>X-Forwarded-For</code> hoặc <code>CF-Connecting-IP</code>) và <code>real_ip_recursive=on</code> — đây là phần riêng của Kong nối tiếp lệnh <code>set_real_ip_from</code> bên Nginx ở Log 13.3 (tuyệt đối không đặt <code>trusted_ips=0.0.0.0/0</code> bừa bãi kẻo kẻ xấu giả mạo được <code>client_ip</code>).</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Request tới cửa</span><span class="lz-d">Client gọi <code>GET /v1/bookings</code>. Gateway bấm giờ <code>started_at</code>, lấy <code>client_ip</code> qua <code>trusted_ips</code> và gắn mã <code>request_id</code> duy nhất (<code>X-Kong-Request-Id</code> / <code>correlation-id</code>).</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Chạy plugin biên</span><span class="lz-d">Xác thực (<code>key-auth</code>/<code>jwt</code>), ACL và giới hạn lượt gọi chạy. Nếu bị chặn sớm (<code>401</code>/<code>429</code>/cache hit), nhảy thẳng sang Bước 4 với <code>latencies.proxy = -1</code> và không có <code>upstream_status</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Chuyển tiếp upstream</span><span class="lz-d">Gateway gọi <code>booking-service</code> và đo riêng <code>latencies.proxy</code> cùng mã <code>upstream_status</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Pha ghi log sau trả lời</span><span class="lz-d"><strong>Sau khi</strong> trả xong response cho khách, plugin log mới tạo 1 dòng JSON đã che bí mật gồm <code>service</code>, <code>route</code>, <code>consumer</code> và 3 khoảng độ trễ.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Khoanh vùng 5 giây</span><span class="lz-d">Người trực ca tra log tập trung: bị Kong chặn (<code>proxy: -1</code>), plugin Kong chậm, service chậm, service chết (<code>502</code>) hay service treo quá giờ (<code>504</code>)?</span></div>
</div>

<h4>Bảng chẩn đoán nhanh từ một dòng log JSON của gateway</h4>
<table>
  <thead>
    <tr><th>Dấu hiệu trên dòng log JSON</th><th>Kết luận ngay lập tức</th><th>Bước xử lý tiếp theo</th></tr>
  </thead>
  <tbody>
    <tr><td><code>status: 401</code> / <code>429</code> (hoặc cache hit), <code>latencies.proxy: -1</code>, không có <code>upstream_status</code></td><td>Kong chặn sớm ngay ở cửa, chưa hề chạm microservice phía sau. <em>(Lưu ý: một số gateway mini tự viết có thể quy ước mặc định <code>proxy: 0</code>; với Kong thật, <code>-1</code> và vắng <code>upstream_status</code> mới là dấu hiệu chính.)</em></td><td>Kiểm tra <code>consumer</code> (vắng/<code>null</code> với 401 mặc định), hạn API key hoặc hạn mức gói — KHÔNG cần đánh thức đội backend service.</td></tr>
    <tr><td><code>status: 200</code>, <code>latencies.proxy: 183 ms</code>, <code>latencies.kong: 0 ms</code></td><td>Gateway khoẻ mạnh; toàn bộ thời gian chờ nằm trong microservice phía sau.</td><td>Nhảy sang log <code>booking-service</code> / câu SQL theo <code>request_id</code> (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-5-3-tracing">Bài 5.3</a>).</td></tr>
    <tr><td><code>status: 200</code>, <code>latencies.kong: 121 ms</code>, <code>latencies.proxy: 23 ms</code></td><td>Chính tầng plugin của gateway đang chậm (vd: Redis của <code>rate-limiting</code> ở <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-3-2-redis-cum">Bài 3.2</a> chậm, mã Lua <code>pre-function</code>/<code>post-function</code> nặng, <code>jwt</code> hoặc <code>request-transformer</code> ở tải cao, hay CPU worker Kong quá tải; nếu dùng Kong Enterprise trả phí thì OIDC/OAuth introspection cũng hiện ở khúc này).</td><td>Kiểm tra CPU worker của Kong, độ trễ Redis hoặc các plugin Lua nặng.</td></tr>
    <tr><td><code>status: 502</code>, <code>upstream_status: &quot;502&quot;</code> (Kong/Nginx; <code>null</code> trên gateway mini Node), <code>latencies.proxy: 2 ms</code></td><td>Service phía sau từ chối hoặc đóng kết nối TCP tức thì (sập tiến trình hoặc sai cổng) — chú ý <code>proxy &gt;= 0</code> (rất nhỏ) chứng tỏ Kong <em>có</em> thử gọi upstream.</td><td>Kiểm tra trạng thái container (<code>docker ps</code>, mã thoát OOM <code>137</code> hoặc vòng lặp khởi động lại).</td></tr>
    <tr><td><code>status: 504</code>, <code>upstream_status: &quot;504&quot;</code>, <code>latencies.proxy: 60000 ms</code> (≈ read timeout)</td><td>Service phía sau nhận kết nối TCP nhưng treo quá ngưỡng timeout của Kong mà không trả lời — phân biệt rạch ròi với <code>502</code> (từ chối tức thì).</td><td>Kiểm tra truy vấn SQL chậm, cạn thread pool, deadlock hoặc lời gọi dịch vụ con bị treo bên trong upstream.</td></tr>
  </tbody>
</table>

<div class="note-ct"><strong>Liên hệ sự cố thật trên <code>cuongthai.com</code> (18/08/2026):</strong> Khi ảnh Docker backend bị dựng nhầm bằng Dockerfile nền Alpine/musl trong khi engine Prisma cần bản glibc, container backend khởi động lại vô tận khiến <strong>API trả lỗi <code>502</code> khoảng bảy phút</strong>. Mở log truy cập ở cổng vào ra, bạn phân biệt được ngay tình huống &quot;mọi route đều trả <code>502</code> trong vài mili-giây vì backend từ chối kết nối&quot; với tình huống &quot;chỉ đúng một route trả <code>404</code>&quot; (như sự cố ngày 02/07/2026 khi bản build cũ bị thiếu route <code>/api/v1/gifs</code>).</div>

<h3>2. Đẩy log ra khỏi Kong: <code>file-log</code> (kéo) vs. <code>http-log</code> (đẩy) — và nguyên tắc không bao giờ chặn luồng request</h3>
<p>Bản mã nguồn mở <strong><code>kong:3.9</code></strong> tích hợp sẵn các plugin ghi log quen thuộc như <code>file-log</code>, <code>http-log</code>, <code>tcp-log</code>, <code>udp-log</code> và <code>syslog</code> (ngoài ra còn có các plugin ghi log/metric khác như <code>loggly</code>, <code>statsd</code>, <code>datadog</code>, <code>opentelemetry</code> và <code>prometheus</code>). Bài này chỉ dùng hai plugin phổ biến nhất khi triển khai bằng Docker hoặc Kubernetes là <strong><code>file-log</code></strong> và <strong><code>http-log</code></strong> — đại diện cho hai kiến trúc vận chuyển log rất khác nhau:</p>
<ul>
  <li><strong><code>file-log</code> (Mô hình kéo — pull/tail):</strong> Kong ghi thêm mỗi request một dòng JSON vào một đường dẫn tệp — phổ biến nhất trong Docker/Kubernetes là ghi thẳng ra <code>/dev/stdout</code>, hoặc ra <code>/var/log/kong/access.log</code> trên máy ảo. Một trình thu log riêng (log shipper — như <strong>Fluent Bit</strong>, <strong>Grafana Alloy</strong>, <strong>Filebeat</strong> hoặc <strong>Vector</strong>) sẽ đọc đuôi (tail) dòng stdout hoặc tệp đã xoay vòng rồi đẩy về Elasticsearch/Loki. Cách này giúp Kong <strong>ít ràng buộc trực tiếp hơn</strong> với kho log vì Kong không tự mở kết nối mạng tới ELK/Loki. <em>Lưu ý thực tế rất quan trọng:</em> <code>file-log</code> vẫn ghi <strong>đồng bộ</strong> trong pha <code>log</code>, và driver <code>json-file</code> mặc định của Docker chạy ở chế độ <code>blocking</code> — nếu phía tiêu thụ log chậm, lệnh ghi stdout có thể làm nghẽn worker của Kong! Vì vậy cần đặt thêm <code>mode: non-blocking</code> và <code>max-buffer-size</code> trong Docker Compose, đồng thời chủ động bật bộ đệm đĩa cho shipper (vd: <code>storage.type filesystem</code> ở Fluent Bit) thay vì để mặc định đệm bằng RAM.</li>
  <li><strong><code>http-log</code> (Mô hình đẩy theo lô — async batched push):</strong> Kong tự đẩy log JSON qua HTTP/HTTPS <code>POST</code> thẳng tới một đầu nhận (Logstash HTTP input, Fluent Bit HTTP input, Vector hoặc API thu log). Điều tối quan trọng: Kong <strong>KHÔNG</strong> chặn luồng trả response cho khách! Plugin chạy ở pha <code>log</code>, nhét bản ghi vào một <strong>hàng đợi giới hạn trong RAM</strong> (bounded in-memory queue) rồi đẩy bất đồng bộ theo bộ hẹn giờ nền. <strong>Cẩn thận giá trị mặc định:</strong> trên Kong 3.x, <code>queue.max_batch_size</code> mặc định là <strong><code>1</code></strong> (tức mỗi request một POST!) — bạn BẮT BUỘC phải nâng lên (vd: <code>50–100</code>) nếu muốn gom lô thật sự!</li>
</ul>

<p><strong>Nếu một lập trình viên lười, viết lệnh gửi log đồng bộ trong gateway Node.js tự dựng thì sao?</strong> Giả sử bạn viết <code>await fetch(collectorUrl, ...)</code> ngay trong hàm xử lý request trước khi gọi <code>res.end()</code>. Chạy ở máy nhà thấy ngon ơ vì bộ thu log trả lời trong 5 ms. Nhưng vừa lên production, chỉ cần kho log bận gộp chỉ mục chậm 350 ms là <strong>mọi người dùng thật đều phải đứng chờ thêm 350 ms</strong> — thậm chí kho log chết thì cả API chết theo! Demo 2 phía dưới chứng minh tận mắt: gateway ghi đồng bộ bị đẩy độ trễ khách từ <strong>46 ms lên 373 ms</strong>, còn gateway kiểu <code>http-log</code> gom lô bất đồng bộ vẫn giữ độ trễ khách phẳng lỳ ở <strong>20–21 ms</strong> ngay cả khi máy chủ log chậm 350 ms hoặc sập hẳn trả <code>503</code>!</p>

<h4>So sánh <code>file-log</code> và <code>http-log</code> trên Kong 3.9 OSS</h4>
<table>
  <thead>
    <tr><th>Tiêu chí</th><th><code>file-log</code> (thường <code>/dev/stdout</code> + shipper)</th><th><code>http-log</code> (đẩy HTTP POST gom lô bất đồng bộ)</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Độ gắn kết với kho log</strong></td><td><strong>Ít ràng buộc hơn</strong> — Kong ghi đồng bộ ra stdout/tệp ở pha <code>log</code> và không tự mở socket tới ELK/Loki; bật <code>mode: non-blocking</code> của Docker để stdout chậm không làm nghẽn worker.</td><td><strong>Đẩy trực tiếp</strong> — Kong tự giữ hàng đợi trong RAM và tự thử lại HTTP POST bất đồng bộ.</td></tr>
    <tr><td><strong>Nếu ELK/Loki sập 10 phút</strong></td><td>Filebeat và Fluent Bit mặc định đệm bằng <strong>RAM</strong>; khi bạn chủ động bật bộ đệm đĩa cho shipper (vd: Fluent Bit <code>storage.type filesystem</code>) cùng giới hạn xoay vòng Docker hợp lý, shipper sẽ đệm trên đĩa và gửi bù khi kho log sống lại với ít tác động lên RAM Kong.</td><td>Kong thử lại lô lỗi tối đa tới <code>queue.max_retry_time</code>; khi hàng đợi RAM chạm <code>max_entries</code> hoặc <code>max_bytes</code>, Kong <strong>bỏ bớt dòng cũ nhất</strong> để cứu RAM không bị OOM!</td></tr>
    <tr><td><strong>Thành phần phụ đi kèm</strong></td><td>Cần cài thêm shipper/agent trên máy/cụm (Filebeat, Alloy, Fluent Bit) + cấu hình non-blocking &amp; xoay vòng log.</td><td>Không cần agent trên máy — tiện khi đẩy thẳng tới collector từ xa hoặc môi trường staging gọn nhẹ.</td></tr>
    <tr><td><strong>Rủi ro vận hành lớn nhất</strong></td><td>Ghi tệp đĩa không xoay vòng sẽ làm đầy đĩa VPS (<code>no space left on device</code>), VÀ chế độ <code>blocking</code> mặc định của Docker có thể làm nghẽn worker Kong khi stdout bị ứ.</td><td>Quên nâng <code>queue.max_batch_size</code> khỏi mặc định <code>1</code> làm bắn 1 POST/request; đặt trần hàng đợi quá to lúc tải đột biến dễ ngốn RAM worker.</td></tr>
    <tr><td><strong>Khuyến nghị production</strong></td><td><strong>Lựa chọn mặc định</strong> trên Docker/Kubernetes (<code>/dev/stdout</code> + Docker <code>mode: non-blocking</code>, <code>max-buffer-size</code>, <code>max-size</code>/<code>max-file</code> + shipper đã bật đệm đĩa).</td><td>Tốt khi đẩy sang collector chạy sát bên (Vector/Fluent Bit trên loopback/LAN) với <code>max_batch_size</code>, <code>max_entries</code>, <code>max_bytes</code> và <code>max_retry_time</code> rõ ràng.</td></tr>
  </tbody>
</table>

<h4>Các trường <code>queue.*</code> cốt lõi của <code>http-log</code> trên Kong 3.x (đối chiếu tài liệu <code>kong:3.9</code>)</h4>
<table>
  <thead>
    <tr><th>Tham số</th><th>Mặc định Kong 3.x</th><th>Vai trò &amp; hành vi khi hàng đợi đầy</th></tr>
  </thead>
  <tbody>
    <tr><td><code>queue.max_batch_size</code></td><td><code>1</code></td><td>Số dòng tối đa mỗi HTTP POST. <strong>Mặc định <code>1</code> là mỗi request một POST</strong> — nhớ nâng lên <code>50–100</code> trên production để gom lô.</td></tr>
    <tr><td><code>queue.max_coalescing_delay</code></td><td><code>1</code> (giây)</td><td>Thời gian tối đa chờ gom đủ lô trước khi tự đẩy phần đang có trong hàng đợi.</td></tr>
    <tr><td><code>queue.max_entries</code></td><td><code>10000</code></td><td>Trần cứng số dòng trong hàng đợi RAM. Khi vượt ngưỡng, Kong <strong>bỏ các dòng cũ nhất</strong> và ghi cảnh báo vào error log thay vì để tràn RAM OOM.</td></tr>
    <tr><td><code>queue.max_bytes</code></td><td><code>null</code> (không giới hạn)</td><td>Trần dung lượng byte tuỳ chọn cho hàng đợi (vd: <code>10485760</code> = 10 MB) để chặn các dòng log quá khổ; vượt ngưỡng cũng bỏ dòng cũ nhất.</td></tr>
    <tr><td><code>queue.max_retry_time</code></td><td><code>60</code> (giây)</td><td>Thời gian tối đa Kong thử lại một lô lỗi (kèm lùi dần) trước khi bỏ. Collector chớp lỗi vài giây sẽ kịp cứu; sập lâu quá hạn sẽ mất lô đó.</td></tr>
  </tbody>
</table>
<p><em>(Lưu ý: hãy luôn đối chiếu lại đúng tên trường và giá trị mặc định trên <a href="https://developer.konghq.com/gateway/" target="_blank" rel="noopener">tài liệu chính thức Kong Gateway</a> cho bản <code>kong:3.9</code> bạn đang chạy, vì máy soạn không chạy container <code>kong:3.9.5</code> thật.)</em></p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy 1 — ghi <code>file-log</code> ra tệp đĩa mà quên xoay vòng, HOẶC để việc gửi log làm treo / tràn RAM gateway.</strong> Ngày 18/08/2026, một lần deploy trên VPS thật của <code>cuongthai.com</code> từng chết giữa chừng vì <code>no space left on device</code> khi dung lượng đĩa tụt còn 1,8 GB lúc build Next.js. Trên một VPS dùng chung ổ đĩa với cơ sở dữ liệu, nếu bạn trỏ <code>file-log</code> vào <code>/var/log/kong/access.log</code> trong container mà không bật <code>logrotate</code> (kèm <code>reopen: true</code>) hoặc quên đặt <code>max-size</code>/<code>max-file</code> của Docker (<a href="/courses/observability-monitoring/learn?lessonSlug=obs-2-2-xoay-vong">Observability 2.2 — Xoay vòng, hoặc là đĩa đầy</a>), chỉ một đợt tăng lưu lượng cuối tuần là đầy sạch ổ đĩa và có thể kéo chết cả PostgreSQL lẫn Kong! Ngược lại với <code>http-log</code>, TUYỆT ĐỐI không để hàng đợi RAM không giới hạn — luôn chốt trần <code>max_entries</code> (và <code>max_bytes</code>) để khi kho log chết, hệ thống chấp nhận rơi bớt dòng log thay vì để hệ điều hành giết OOM (mã thoát <code>137</code>) cả cổng gateway.</p></div>

<h3>3. Kiến trúc log tập trung: đẩy log Kong sang ELK hay Grafana Loki?</h3>
<p>Khi bạn chạy 2–3 node Kong sau bộ cân bằng tải cùng 5 microservice, việc SSH vào từng máy gõ <code>docker logs</code> không còn khả thi — chưa kể container vừa sập và bị tạo lại là log cục bộ bay sạch. Bạn đã thực hành dựng Docker Compose cho cả hai hệ ở <a href="/courses/log-tu-a-den-z/learn?lessonSlug=log-15-2-loki-grafana">Log 15.2 (Grafana Loki + Alloy)</a> và <a href="/courses/log-tu-a-den-z/learn?lessonSlug=log-15-3-elk">Log 15.3 (ELK: Elasticsearch + Kibana + Filebeat)</a>. Dưới đây là sơ đồ nối riêng tầng <strong>API Gateway</strong> vào đường ống log tập trung:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">1. API Gateway (Kong 3.9 OSS)</span><span class="lz-v">Xuất 1 dòng JSON đã che bí mật cho mỗi request qua <code>file-log</code> (<code>/dev/stdout</code>) hoặc <code>http-log</code> gom lô. Gắn đủ <code>service</code>, <code>route</code>, <code>consumer</code>, <code>request_id</code> (từ <code>X-Kong-Request-Id</code> / <code>correlation-id</code>), <code>client_ip</code> thật (qua <code>trusted_ips</code> + <code>real_ip_header</code>) và 3 khoảng <code>latencies</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">2. Trình thu log (Log Shipper)</span><span class="lz-v"><strong>Fluent Bit</strong>, <strong>Grafana Alloy</strong>, <strong>Filebeat</strong> hoặc <strong>Vector</strong> đọc stdout container, chạy thêm <strong>lớp lọc che bí mật thứ hai</strong>, tách nhãn ít biến thiên và đệm bằng RAM mặc định (hoặc đệm ra đĩa khi bạn chủ động bật, vd: Fluent Bit <code>storage.type filesystem</code>).</span></div>
  <div class="lz-layer"><span class="lz-k">3. Kho lưu log tập trung</span><span class="lz-v"><strong>Elasticsearch / OpenSearch</strong> (đánh chỉ mục mọi trường JSON để tìm tự do cực nhanh) <strong>HOẶC</strong> <strong>Grafana Loki</strong> (chỉ đánh chỉ mục vài nhãn ít biến thiên, nén phần thân JSON đẩy lên kho đối tượng giá rẻ như S3/R2).</span></div>
  <div class="lz-layer"><span class="lz-k">4. Tra cứu, Dashboard &amp; Cảnh báo</span><span class="lz-v"><strong>Kibana (KQL)</strong> hoặc <strong>Grafana (LogQL)</strong> nối log truy cập Kong với chỉ số độ trễ Prometheus (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-5-2-metrics">Bài 5.2</a>) và lần vết phân tán (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-5-3-tracing">Bài 5.3</a>).</span></div>
</div>

<h4>So sánh ELK và Grafana Loki cho log của Kong Gateway</h4>
<table>
  <thead>
    <tr><th>Tiêu chí</th><th>ELK / OpenSearch (Elasticsearch + Kibana)</th><th>Grafana Loki (+ Alloy / Fluent Bit + Grafana)</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Đánh chỉ mục cái gì?</strong></td><td><strong>Mọi trường JSON</strong> (chỉ mục đảo toàn văn — full-text inverted index).</td><td><strong>Chỉ các nhãn luồng (stream labels)</strong> như <code>app=&quot;kong&quot;</code>, <code>service=&quot;booking-service&quot;</code>; phần thân JSON được quét bằng <code>| json</code> lúc truy vấn.</td></tr>
    <tr><td><strong>Tốn RAM &amp; đĩa</strong></td><td>Nặng hơn nhiều (JVM heap + chỉ mục phình to; rất chật chội trên một VPS 6 GB RAM).</td><td>Nhẹ hơn đáng kể; các khối nén gửi gọn lên kho đối tượng (Cloudflare R2 / S3).</td></tr>
    <tr><td><strong>Trải nghiệm truy vấn</strong></td><td>Thống kê tức thì trên trường nhiều giá trị (vd: top 50 <code>client_ip</code> hoặc tìm 1 <code>request_id</code> trong 30 ngày).</td><td>Nhanh khi khoanh thời gian + nhãn trước rồi lọc thân JSON bằng LogQL; nằm chung một giao diện Grafana với chỉ số Prometheus (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-5-2-metrics">Bài 5.2</a>).</td></tr>
    <tr><td><strong>Hợp với ai?</strong></td><td>Công ty vừa/lớn có ngân sách hạ tầng, đội bảo mật/SIEM cần tìm kiếm tự do trên đủ mọi trường.</td><td>Startup, dự án VPS gọn (như <code>cuongthai.com</code> / LabFlow) và đội đã chuẩn hoá bộ đôi Prometheus + Grafana.</td></tr>
  </tbody>
</table>

<h4>Ước lượng nhanh dung lượng log (bạn tự kiểm lại phép tính!)</h4>
<p>Trước khi bật log chi tiết trên production, hãy luôn ước lượng sơ bộ (back-of-the-envelope). Giả sử Cổng vào LabFlow đón trung bình <strong>50 request/giây</strong> (<code>50 × 86.400 = 4.320.000 request/ngày</code>):</p>
<ul>
  <li><strong>Giả định A — Log JSON mặc định đầy đủ của Kong</strong> (giữ nguyên toàn bộ header request/response, User-Agent dài, query string): khoảng <strong>1,5 KB/dòng</strong> → <code>4,32 triệu × 1,5 KB ≈ 6,48 GB/ngày</code> chưa nén, tức <strong>~194 GB cho 30 ngày</strong> văn bản thô!</li>
  <li><strong>Giả định B — Log JSON đã gọt gọn và che bí mật</strong> (chỉ giữ đúng trường phục vụ điều tra: mốc giờ, <code>request_id</code>, <code>service</code>, <code>route</code>, <code>consumer</code>, method, path đã lọc, status, 3 khoảng độ trễ, IP khách): khoảng <strong>450 byte/dòng</strong> → <code>~1,94 GB/ngày</code> thô. Vì log JSON lặp lại tên khoá giống hệt nhau trên mọi dòng, nén gzip/zstd thường thu gọn nhiều lần (hay đạt tầm ~5×–8×), kéo dung lượng lưu mỗi ngày xuống cỡ <strong>250–400 MB/ngày</strong>. Bạn thử nhân lên mức <strong>500 req/s</strong> xem sao — sẽ thấy ngay vì sao bỏ header thừa và không ghi log các lượt kiểm tra <code>/health</code> giúp tiết kiệm rất nhiều tiền đĩa và băng thông!</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy 2 — làm nổ chỉ mục Grafana Loki vì chọn nhãn nhiều giá trị (High-Cardinality Label Explosion).</strong> Khi đẩy log Kong sang Loki, người mới rất hay nghĩ: &quot;Tôi muốn tìm nhanh theo <code>request_id</code>, <code>client_ip</code> và <code>request.uri</code> nên đưa hết chúng làm nhãn (label) của Loki!&quot; <strong>TUYỆT ĐỐI KHÔNG.</strong> Mỗi tổ hợp nhãn khác nhau tạo ra một luồng (stream) và chỉ mục riêng trong Loki. Biến <code>request_id</code> (mỗi request một giá trị!) hay URL chứa ID (<code>/v1/bookings/90123</code>) thành nhãn sẽ sinh ra hàng triệu luồng li ti và đánh sập ingester của Loki. Quy tắc vàng: nhãn Loki chỉ chứa giá trị <strong>ít biến thiên (low-cardinality)</strong> như <code>env</code>, <code>app=&quot;kong&quot;</code>, <code>service</code>, <code>status_class</code>; còn <code>request_id</code>, <code>consumer</code>, <code>client_ip</code>, <code>uri</code> để nguyên trong thân JSON và lọc bằng LogQL <code>| json</code>.</p></div>

<pre><code class="language-text"><span class="tok-comment"># Grafana Loki (LogQL) — khoanh nhãn ít biến thiên TRƯỚC, rồi mới phân tích thân JSON</span>
{app=&quot;kong&quot;, env=&quot;prod&quot;, service=&quot;booking-service&quot;}
  | json
  | response_status &gt;= 500 or latencies_proxy &gt; 200
  | line_format &quot;{{.request_id}} consumer={{.consumer}} status={{.response_status}} kong={{.latencies_kong}}ms proxy={{.latencies_proxy}}ms&quot;

<span class="tok-comment"># Kibana (KQL trên ELK / OpenSearch) — truy vấn thẳng các trường JSON đã đánh chỉ mục</span>
service.name: &quot;booking-service&quot; AND (response.status &gt;= 500 OR latencies.proxy &gt; 200) AND consumer.username: &quot;partner-pro&quot;</code></pre>

<h3>4. Không bao giờ ghi token, API key hay bí mật vào log — lỗ hổng số 1 ở tầng gateway</h3>
<p>Quay lại hình ảnh cuốn sổ khách ở quầy lễ tân. Khi khách VIP quẹt thẻ từ hoặc đọc mã mở két ở sảnh, lễ tân chỉ ghi vào sổ: <em>&quot;14:02 — Chị Lan (Khách Pro) lên Tầng 5&quot;</em> — họ <strong>KHÔNG</strong> photocopy dải từ của chiếc thẻ rồi dán lên cuốn sổ công khai! Thế nhưng nhiều hệ thống cấu hình API Gateway sơ sài đang làm đúng việc nguy hiểm đó hằng ngày.</p>
<p>Vì sao API Gateway là nơi dễ làm rò rỉ bí mật (secret leakage) nguy hiểm nhất toàn hệ thống? Vì <strong>100% thẻ vé xác thực đều chảy qua nó</strong>: dù bộ tuần tự hoá <code>kong.log.serialize()</code> của Kong (dùng cho <code>file-log</code> và <code>http-log</code>) mặc định chỉ che <code>authorization</code> và <code>proxy-authorization</code> thành <code>&quot;REDACTED&quot;</code>, nó <strong>KHÔNG</strong> che <code>apikey</code>, <code>x-api-key</code>, <code>cookie</code>, <code>set-cookie</code>, <code>request.querystring</code>, <code>request.uri</code> và <code>request.url</code> (còn các gateway tự viết hoặc gateway khác thường in nguyên mảng <code>request.headers</code> ra JSON nếu bạn không tự lọc)! Có bốn khe hở âm thầm bạn bắt buộc phải bịt kín:</p>
<ol>
  <li><strong>Các header HTTP chứa vé xác thực:</strong> <code>apikey</code> / <code>x-api-key</code>, <code>Cookie</code> (mã phiên đăng nhập), và cả <code>Set-Cookie</code> ở chiều response đều <strong>không</strong> được Kong che mặc định — còn trên gateway tự viết hay hook log tuỳ biến, <code>Authorization</code> (Bearer JWT, Basic Auth) và <code>Proxy-Authorization</code> cũng dễ lọt (dù bộ serialize mặc định của Kong đã che sẵn hai header này thành <code>&quot;REDACTED&quot;</code>). Nguy hiểm hơn: tên header HTTP <strong>không phân biệt chữ hoa/thường</strong> (<code>aUtHoRiZaTiOn</code> hay <code>X-API-Key</code>) — nếu bạn kiểm tra kiểu phân biệt hoa/thường (<code>key === &#39;Authorization&#39;</code> hay <code>key === &#39;X-API-Key&#39;</code>), kẻ gửi khác kiểu chữ sẽ làm bí mật lọt thẳng ra log!</li>
  <li><strong>Bí mật nằm trong query string (<code>?apikey=...</code>, <code>?access_token=...</code>, <code>?token=...</code>):</strong> Kể cả khi bạn đã che sạch header, chỉ cần một script cũ hoặc đối tác gọi <code>GET /v1/bookings?room=LAB-01&amp;apikey=secret</code> là khoá thật nằm phơi nguyên trong <code>request.uri</code> LẪN <code>request.querystring</code> (và cả lịch sử trình duyệt, log proxy!). Luật sắt: cấm gửi bí mật qua URL trong hợp đồng API, ĐỒNG THỜI vẫn quét che các tham số nhạy cảm trong đường ống log làm lớp lưới an toàn.</li>
  <li><strong>Làm sao biết &quot;khoá nào đang bắn 5.000 lỗi&quot; nếu không ghi khoá thật ra log?</strong> Tuyệt đối không in khoá thô. Thay vào đó, hãy ghi <code>consumer.username</code> / <code>consumer.id</code> mà Kong đã nhận diện được; còn với request dùng khoá sai (chưa khớp consumer), hãy ghi <strong>dấu vân tay băm một chiều (truncated SHA-256 fingerprint)</strong> như <code>sha256:158922ab65</code> (tốt hơn nữa là HMAC với một muối riêng của tầng log cho khoá ngắn). Mọi lượt gọi dùng chung một khoá sai sẽ ra cùng một dấu vân tay để bạn gom nhóm trong Kibana/Loki, nhưng người đọc log không tài nào dịch ngược thành khoá thật được!</li>
  <li><strong>Tấn công chèn dòng log — CRLF Log Injection (CWE-117):</strong> Nếu gateway ghi log dạng văn bản thuần (plain text) và nối trực tiếp dữ liệu từ khách đã giải mã URL (ví dụ <code>%0A</code> là ký tự xuống dòng), kẻ xấu có thể chèn một dòng log giả như <code>2026-12-28T01:00:00Z INFO consumer=admin status=200 action=EXPORT_ALL</code> để đánh lạc hướng người điều tra hoặc kích hoạt cảnh báo giả. Ghi <strong>JSON có cấu trúc</strong> chuẩn qua <code>JSON.stringify</code> tự động thoát ký tự xuống dòng (<code>&#92;n</code>) và dấu ngoặc kép, bảo đảm một request LUÔN chỉ là đúng một dòng JSON!</li>
</ol>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Lớp 1</span><span class="lz-t">Hợp đồng API</span><span class="lz-d">Bắt buộc gửi token qua header (tắt nhận <code>?apikey=</code> / <code>?token=</code> trên URL bằng <code>key_in_query: false</code>).</span></div>
  <div class="lz-step"><span class="lz-k">Lớp 2</span><span class="lz-t">Che ngay tại Gateway</span><span class="lz-d">Thay các header nhạy cảm (không phân biệt hoa/thường) &amp; tham số query thành <code>[REDACTED]</code> ngay ở Kong; ghi <code>consumer</code> hoặc <code>key_fingerprint</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Lớp 3</span><span class="lz-t">Lưới lọc ở Shipper</span><span class="lz-d">Fluent Bit / Alloy / Logstash chạy luật regex &amp; lọc trường TRƯỚC khi đẩy vào Elasticsearch hay Loki — hứng nốt mọi header mới ai đó lỡ quên.</span></div>
  <div class="lz-step"><span class="lz-k">Lớp 4</span><span class="lz-t">Phân quyền &amp; Thời hạn</span><span class="lz-d">Phân quyền xem Kibana/Grafana theo vai trò, tự xoá log truy cập sau thời hạn (vd: 14–30 ngày), và chạy test CI kiểm 0 bí mật lọt log.</span></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy 3 — tưởng rằng bật <code>file-log</code> hay <code>http-log</code> của Kong là nó tự giấu sạch <code>apikey</code>, cookie hay bí mật trên URL.</strong> Bộ tuần tự hoá <code>kong.log.serialize()</code> của Kong (dùng cho <code>file-log</code> và <code>http-log</code>) mặc định chỉ che <code>authorization</code> và <code>proxy-authorization</code> thành <code>&quot;REDACTED&quot;</code>; nó <strong>KHÔNG</strong> che <code>apikey</code>, <code>x-api-key</code>, <code>cookie</code>, <code>set-cookie</code>, <code>request.querystring</code>, <code>request.uri</code> và <code>request.url</code>! Vì vậy kể cả khi bạn đặt <code>key_in_query: false</code> (để Kong trả <code>401</code>) và chỉ ghi đè <code>request.querystring.*</code>, dòng log <code>401</code> VẪN làm lọt <code>?apikey=...</code> qua <code>request.uri</code> và <code>request.url</code>. Hãy che đủ các header chưa được che sẵn, <code>request.querystring.*</code> LẪN <code>request.uri</code>/<code>request.url</code> ngay tại gateway, kiểm thử lại trên chính container <code>kong:3.9.5</code> của bạn (vì cú pháp key lồng dấu chấm và <code>return nil</code> trong <code>custom_fields_by_lua</code> chưa được chạy kiểm trên máy soạn), ĐỒNG THỜI giữ thêm một lớp lọc ở Fluent Bit / Grafana Alloy / Filebeat trước khi lưu chỉ mục.</p></div>

<h3>5. Chạy thử từng bước: chạy thật cả ba cơ chế bằng Node.js + cấu hình Kong 3.9 OSS</h3>
<p>Cả ba chương trình dưới đây chạy hoàn toàn cục bộ trên <code>127.0.0.1</code> bằng Node.js 22+ có sẵn (<code>node:http</code>, <code>node:fs</code>, <code>node:crypto</code>, <code>fetch</code>, <code>AbortSignal.timeout</code>) trong dải cổng dành cho khoá (<code>21401–21423</code>), không cài thêm gói ngoài. Mọi khối <code>.out</code> đều được chép nguyên văn từ lần chạy thật trên máy soạn (macOS arm64, Node 22+ — số mili-giây thuộc một lần chạy, máy bạn sẽ chênh lệch đôi chút).</p>

<h4>Demo 1 — <code>file-log</code> dạng JSON có cấu trúc &amp; chẩn đoán 3 khoảng độ trễ (<code>request</code> vs. <code>kong</code> vs. <code>proxy</code>)</h4>
<p>Tệp <code>chay/api-gateway-5-1-log/01-gateway-access-log-va-phan-tach-do-tre.mjs</code> dựng hai service giả của LabFlow (<code>rooms-service :21401</code> trễ 20 ms và <code>booking-service :21402</code> trễ 180 ms) sau một gateway mini (<code>:21403</code>) ghi mỗi request một dòng NDJSON ở pha <code>finally</code> sau khi trả lời khách:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Trích chay/api-gateway-5-1-log/01-gateway-access-log-va-phan-tach-do-tre.mjs</span>
<span class="tok-comment">// Tính 3 khoảng độ trễ sau khi trả response xong và ghi 1 dòng JSON (kiểu Kong file-log)</span>
const requestMs = Math.round(performance.now() - tStart);
const kongMs = proxyMs &gt;= 0 ? Math.max(0, requestMs - proxyMs) : requestMs;
const entry = {
  started_at: new Date().toISOString(),
  request_id: requestId,
  client_ip: req.socket.remoteAddress,
  service: route ? route.service : null,
  route: route ? route.name : null,
  consumer: consumer ? consumer.username : null,
  plan: consumer ? consumer.plan : null,
  request: { method: req.method, path: urlObj.pathname },
  response: { status },
  upstream_status: upstreamStatus,
  latencies: { request: requestMs, kong: kongMs, proxy: proxyMs },
  error: kongError,
};
fs.appendFileSync(LOG_FILE, JSON.stringify(entry) + &#39;&#92;n&#39;);</code></pre>

<p>Chạy <code>node chay/api-gateway-5-1-log/01-gateway-access-log-va-phan-tach-do-tre.mjs</code> — kết quả chạy thật <em>(lưu ý: 5 dòng JSON dưới tiêu đề <code>DOC LAI TEP access-demo.ndjson</code> là bản tóm tắt gọn do script đọc lại tệp NDJSON rồi in ra — đổi tên <code>upstream_status</code> → <code>up_status</code>, <code>latencies</code> → <code>latencies_ms</code>, ẩn bớt <code>service</code>/<code>request_id</code> cho gọn màn hình và ghép thêm nhãn <code>chan_doan</code> — chứ không phải dòng log thô của Kong)</em>:</p>
<div class="out">=== GUI 5 REQUEST QUA GATEWAY MINI (ghi file-log NDJSON) ===
1. Binh thuong (/v1/rooms) -&gt; HTTP 200 (X-Request-Id: req-d0019bb3)
2. Upstream cham (/v1/bookings) -&gt; HTTP 200 (X-Request-Id: req-324cb6f7)
3. Plugin gateway cham (/v1/slow-plugin) -&gt; HTTP 200 (X-Request-Id: req-038f2381)
4. Thieu API key -&gt; Gateway chan 401 -&gt; HTTP 401 (X-Request-Id: req-b78225e2)
5. Upstream chet -&gt; Gateway tra 502 -&gt; HTTP 502 (X-Request-Id: req-b26c752e)

Backend hits that su: rooms-service=2, booking-service=1

=== DOC LAI TEP access-demo.ndjson (phan tach latencies.kong vs latencies.proxy) ===
{&quot;route&quot;:&quot;rooms-route&quot;,&quot;consumer&quot;:&quot;labflow-web&quot;,&quot;status&quot;:200,&quot;up_status&quot;:200,&quot;latencies_ms&quot;:{&quot;request&quot;:28,&quot;kong&quot;:1,&quot;proxy&quot;:27},&quot;chan_doan&quot;:&quot;BINH THUONG&quot;}
{&quot;route&quot;:&quot;bookings-route&quot;,&quot;consumer&quot;:&quot;partner-pro&quot;,&quot;status&quot;:200,&quot;up_status&quot;:200,&quot;latencies_ms&quot;:{&quot;request&quot;:183,&quot;kong&quot;:0,&quot;proxy&quot;:183},&quot;chan_doan&quot;:&quot;UPSTREAM CHAM (kiem tra booking-service)&quot;}
{&quot;route&quot;:&quot;rate-check-route&quot;,&quot;consumer&quot;:&quot;labflow-web&quot;,&quot;status&quot;:200,&quot;up_status&quot;:200,&quot;latencies_ms&quot;:{&quot;request&quot;:144,&quot;kong&quot;:121,&quot;proxy&quot;:23},&quot;chan_doan&quot;:&quot;GATEWAY CHAM (kiem tra plugin / Redis)&quot;}
{&quot;route&quot;:&quot;rooms-route&quot;,&quot;consumer&quot;:null,&quot;status&quot;:401,&quot;up_status&quot;:null,&quot;latencies_ms&quot;:{&quot;request&quot;:0,&quot;kong&quot;:0,&quot;proxy&quot;:-1},&quot;chan_doan&quot;:&quot;GATEWAY CHAN (chua cham service)&quot;}
{&quot;route&quot;:&quot;notify-route&quot;,&quot;consumer&quot;:&quot;partner-pro&quot;,&quot;status&quot;:502,&quot;up_status&quot;:null,&quot;latencies_ms&quot;:{&quot;request&quot;:2,&quot;kong&quot;:0,&quot;proxy&quot;:2},&quot;chan_doan&quot;:&quot;UPSTREAM CHET / TU CHOI KET NOI&quot;}</div>

<p>Đặt năm dòng tóm tắt đó cạnh nhau, bạn thấy ngay sức mạnh của sổ khách ở cửa chính: so dòng 2 (<code>kong: 0 ms, proxy: 183 ms</code> → <code>booking-service</code> phía sau chậm) với dòng 3 (<code>kong: 121 ms, proxy: 23 ms</code> → chính plugin/Redis ở gateway đang chậm). Còn ở dòng 4, tổng lượt chạm thật vào <code>rooms-service</code> chỉ là <code>2</code> vì request thiếu API key đã bị chặn ngay ở cửa, ghi <code>consumer: null</code> (mặc định của Kong trừ khi bạn cấu hình consumer <code>anonymous</code>) và <code>proxy: -1</code> (đúng quy ước chặn sớm của Kong thật). Ở dòng 5 (<code>502</code>), <code>proxy: 2 ms</code> (&gt;= 0) xác nhận gateway đã có thử gọi upstream; lưu ý rằng trên Kong/Nginx thật, kết nối bị từ chối thường ghi <code>upstream_status: &quot;502&quot;</code>, còn <code>fetch()</code> của Node văng lỗi trước khi có mã HTTP nên gateway mini ghi <code>up_status: null</code>.</p>

<h4>Demo 2 — Thảm hoạ ghi log đồng bộ vs. <code>http-log</code> gom lô bất đồng bộ có hàng đợi giới hạn</h4>
<p>Tệp <code>chay/api-gateway-5-1-log/02-http-log-batch-va-co-lap-loi.mjs</code> đưa một máy chủ thu log giả (<code>:21412</code>) qua ba trạng thái thật (khoẻ 5 ms → nghẽn 350 ms → sập <code>503</code>) và đặt cạnh nhau một gateway ghi log đồng bộ (<code>:21413</code>) với một gateway kiểu Kong <code>http-log</code> bất đồng bộ (<code>:21414</code>) có <code>maxBatchSize: 3</code> và <code>maxQueueEntries: 5</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Trích chay/api-gateway-5-1-log/02-http-log-batch-va-co-lap-loi.mjs</span>
<span class="tok-comment">// Hàng đợi bất đồng bộ có trần: trả khách TRƯỚC, đầy hàng đợi thì bỏ mục cũ để chống tràn RAM (OOM)</span>
function enqueueLog(entry) {
  if (queue.length &gt;= maxQueueEntries) {
    queue.shift();
    stats.droppedLogs++;
  }
  queue.push(entry);
  stats.enqueued++;
  if (queue.length &gt;= maxBatchSize) {
    void flushBatch();
  }
}
<span class="tok-comment">// Trong hàm xử lý HTTP:</span>
res.writeHead(up.status, { &#39;content-type&#39;: &#39;application/json&#39; });
res.end(body);
enqueueLog({ gw: &#39;async-http-log&#39;, path: req.url, status: up.status, ms: Math.round(performance.now() - t0) });</code></pre>

<p>Chạy <code>node chay/api-gateway-5-1-log/02-http-log-batch-va-co-lap-loi.mjs</code> — kết quả chạy thật:</p>
<div class="out">=== PHA 1: LOG COLLECTOR KHOE (6 request dong thoi) ===
Sync gateway  -&gt; ok=6/6 | client avg=46ms max=49ms | POST toi collector=6 lan
Async http-log-&gt; ok=6/6 | client avg=21ms max=21ms | POST gom lo=2 lan (tong 6 log)

=== PHA 2: LOG COLLECTOR CHAM 350ms (6 request dong thoi) ===
Sync gateway  -&gt; ok=6/6 | client avg=373ms max=374ms (KHACH BI TREO THEO LOG!)
Async http-log-&gt; ok=6/6 | client avg=20ms max=20ms (KHACH VAN NHANH!)

=== PHA 3: LOG COLLECTOR SAP 503 + 12 REQUEST DON DAP (maxQueueEntries=5) ===
Async http-log-&gt; ok=12/12 | client avg=21ms max=22ms (API KHONG SAP!)
Hang doi http-log -&gt; failedBatches=+3 | droppedLogs=+4 | queueConLai=0 (khong tran RAM)</div>

<p>Nhìn kỹ Pha 2 và Pha 3: ngay cả ở Pha 1 lúc collector đang khoẻ, gom lô đã giảm số lần gọi mạng đi 3 lần (<code>6 → 2</code>). Sang Pha 2 khi Loki/Elasticsearch nghẽn 350 ms, gateway đồng bộ kéo mọi khách xuống vũng lầy (<strong>373 ms</strong>), còn <code>http-log</code> bất đồng bộ vẫn nhẹ tênh ở <strong>20 ms</strong>. Sang Pha 3 khi máy chủ log sập hẳn <code>503</code> giữa đợt dồn 12 request, API vẫn trả <strong>12/12 HTTP 200 trong 21 ms</strong> mà không làm tràn RAM — <em>nhưng chú ý chuyện gì xảy ra với log:</em> <strong>toàn bộ cả 12 dòng log trong lúc collector sập đều mất</strong>! Bộ đếm <code>droppedLogs=+4</code> chỉ đếm đúng 4 dòng bị đẩy khỏi hàng đợi do tràn trần <code>maxQueueEntries=5</code>, còn 8 dòng kia đã bị <code>splice</code> thành 3 lô (<code>failedBatches=+3</code>) rồi bỏ khi collector trả <code>503</code> vì bản demo giản lược này bỏ qua cơ chế thử lại (retry) của Kong. Trên Kong thật, <code>http-log</code> có thử lại các lô lỗi tối đa tới <code>queue.max_retry_time</code> để cứu những cú chớp lỗi ngắn, dù kho log sập kéo dài vẫn sẽ mất log khi hết thời hạn thử lại hoặc tràn hàng đợi.</p>

<h4>Demo 3 — Lộ token/cookie/query &amp; CRLF Log Injection vs. Che đa lớp + Dấu vân tay SHA-256</h4>
<p>Tệp <code>chay/api-gateway-5-1-log/03-che-token-va-chong-log-injection.mjs</code> bắn các request mang JWT mẫu, API key ở cả header lẫn URL query, cookie phiên, header viết hoa/thường lộn xộn (<code>aUtHoRiZaTiOn</code>) và chuỗi <code>%0A</code> xuống dòng qua cả gateway không che (<code>:21422</code>) lẫn gateway JSON đã gia cố (<code>:21423</code>):</p>

<pre><code class="language-javascript"><span class="tok-comment">// Trích chay/api-gateway-5-1-log/03-che-token-va-chong-log-injection.mjs</span>
<span class="tok-comment">// Che header không phân biệt hoa/thường, lọc tham số query và băm SHA-256 một chiều làm dấu vân tay</span>
function fingerprint(secret) {
  if (!secret) return null;
  const h = crypto.createHash(&#39;sha256&#39;).update(String(secret)).digest(&#39;hex&#39;).slice(0, 10);
  return &#39;sha256:&#39; + h;
}
function redactHeaders(headers) {
  const clean = {};
  for (const [k, v] of Object.entries(headers)) {
    if (v === undefined || v === null) continue;
    const lower = k.toLowerCase();
    clean[lower] = SENSITIVE_HEADERS.has(lower) ? &#39;[REDACTED]&#39; : v;
  }
  return clean;
}
function redactUrl(rawUrl) {
  const u = new URL(rawUrl, &#39;http://gateway.local&#39;);
  for (const key of [...u.searchParams.keys()]) {
    if (SENSITIVE_QUERY_KEYS.has(key.toLowerCase())) u.searchParams.set(key, &#39;[REDACTED]&#39;);
  }
  return u.pathname + (u.search ? u.search : &#39;&#39;);
}</code></pre>

<p>Chạy <code>node chay/api-gateway-5-1-log/03-che-token-va-chong-log-injection.mjs</code> — kết quả chạy thật:</p>
<div class="out">=== 1) GATEWAY KHONG CHE (LEAKY) — LO SACH BI MAT ===
2026-12-28T01:00:00Z INFO method=GET url=/v1/bookings?room=LAB-AI-01&amp;apikey=demo-api-key-query-5432 auth=Bearer demoHeader.demoPayloadUser42.demoSig999 key=demo-api-key-alpha-9876 cookie=session_id=demo_sess_secret_777; theme=dark ua=LabFlowMobile/2.0
2026-12-28T01:00:00Z INFO method=GET url=/v1/rooms?building=Alpha&amp;token=demo-reset-tok-111 auth=Bearer demoHeader.demoPayloadUser42.demoSig999 key=- cookie=- ua=curl/8.7.1 | fake-break

=== 2) GATEWAY DA GIA CO (SAFE JSON + REDACT + FINGERPRINT) ===
{&quot;ts&quot;:&quot;2026-12-28T01:00:00Z&quot;,&quot;method&quot;:&quot;GET&quot;,&quot;uri&quot;:&quot;/v1/bookings?room=LAB-AI-01&amp;apikey=%5BREDACTED%5D&quot;,&quot;status&quot;:200,&quot;consumer&quot;:&quot;partner-pro&quot;,&quot;key_fingerprint&quot;:&quot;sha256:158922ab65&quot;,&quot;req_headers&quot;:{&quot;authorization&quot;:&quot;[REDACTED]&quot;,&quot;x-api-key&quot;:&quot;[REDACTED]&quot;,&quot;cookie&quot;:&quot;[REDACTED]&quot;,&quot;user-agent&quot;:&quot;LabFlowMobile/2.0&quot;},&quot;res_headers&quot;:{&quot;content-type&quot;:&quot;application/json&quot;,&quot;set-cookie&quot;:&quot;[REDACTED]&quot;}}
{&quot;ts&quot;:&quot;2026-12-28T01:00:00Z&quot;,&quot;method&quot;:&quot;GET&quot;,&quot;uri&quot;:&quot;/v1/rooms?building=Alpha&amp;token=%5BREDACTED%5D&quot;,&quot;status&quot;:200,&quot;consumer&quot;:&quot;jwt-student&quot;,&quot;key_fingerprint&quot;:null,&quot;req_headers&quot;:{&quot;authorization&quot;:&quot;[REDACTED]&quot;,&quot;user-agent&quot;:&quot;curl/8.7.1 | fake-break&quot;},&quot;res_headers&quot;:{&quot;content-type&quot;:&quot;application/json&quot;,&quot;set-cookie&quot;:&quot;[REDACTED]&quot;}}

=== 3) BO QUET TU DONG KIEM TRA RO RI BI MAT ===
Leaky log: phat hien 4/4 bi mat bi lo!
Safe log : phat hien 0/4 bi mat bi lo (AN TOAN!)

=== 4) LOG INJECTION (%0A giai ma thanh xuong dong) ===
Text thuan -&gt; so dong sinh ra: 2 dong (GIA MAO DUOC DONG LOG ADMIN!):
2026-12-28T01:00:00Z INFO path=/v1/rooms?note=ok
2026-12-28T01:00:00Z INFO consumer=admin status=200 action=EXPORT_ALL status=200
JSON.stringify -&gt; so dong sinh ra: 1 dong (AN TOAN, &#92;n bi thoat):
{&quot;ts&quot;:&quot;2026-12-28T01:00:00Z&quot;,&quot;path&quot;:&quot;/v1/rooms?note=ok&#92;n2026-12-28T01:00:00Z INFO consumer=admin status=200 action=EXPORT_ALL&quot;,&quot;status&quot;:200}</div>

<h4>Cách làm tương ứng bằng Kong 3.9 OSS (<code>kong.yml</code> DB-less + xoay vòng Docker + <code>curl</code>)</h4>
<p><em>(Lưu ý: đoạn cấu hình Kong và lệnh <code>curl</code> dưới đây không chạy trong bài — máy soạn không cài Docker và Kong nên không kèm khối <code>.out</code>; hành vi tương đương đã chạy thật ở Demo 1–3 phía trên. Nếu bạn dùng bản Kong mới hơn <code>kong:3.9</code>, hãy đối chiếu lại tên trường trên trang tài liệu chính thức.)</em></p>

<p>Dưới đây là tệp <code>kong.yml</code> khai báo DB-less (<code>_format_version: &quot;3.0&quot;</code>) chỉ dùng các plugin mã nguồn mở có thật trên <code>kong:3.9</code>: bật <code>file-log</code> xuất JSON ra <code>/dev/stdout</code> (để Fluent Bit / Grafana Alloy / Filebeat kéo về) kèm mẫu <code>http-log</code> đẩy theo lô bất đồng bộ, và dùng <code>custom_fields_by_lua</code> che các header và tham số query nhạy cảm:</p>

<pre><code class="language-yaml"><span class="tok-comment"># kong.yml (DB-less, _format_version: &quot;3.0&quot; cho kong:3.9 OSS)</span>
<span class="tok-comment"># Đoạn này chưa chạy trên máy soạn (cần Docker + kong:3.9)</span>
_format_version: &quot;3.0&quot;
_transform: true

consumers:
  - username: labflow-web
    keyauth_credentials:
      - key: demo-key-web
  - username: partner-pro
    keyauth_credentials:
      - key: demo-key-pro

services:
  - name: rooms-service
    url: http://rooms-service:21401
    routes:
      - name: rooms-route
        paths: [&quot;/v1/rooms&quot;]
        strip_path: false
    plugins:
      - name: key-auth
        config:
          key_names: [&quot;apikey&quot;, &quot;x-api-key&quot;]
          key_in_query: false  <span class="tok-comment"># Cấm gửi API key qua URL query string!</span>

  - name: booking-service
    url: http://booking-service:21402
    routes:
      - name: bookings-route
        paths: [&quot;/v1/bookings&quot;]
        strip_path: false
    plugins:
      - name: key-auth
        config:
          key_names: [&quot;apikey&quot;, &quot;x-api-key&quot;]
          key_in_query: false

<span class="tok-comment"># Plugin log toàn cục (áp dụng cho mọi route đi qua Kong)</span>
plugins:
  <span class="tok-comment"># Cách 1 (KHUYÊN DÙNG với Docker/K8s): file-log ghi JSON ra /dev/stdout để Alloy/Filebeat/Fluent Bit kéo</span>
  - name: file-log
    config:
      path: /dev/stdout
      reopen: false
      custom_fields_by_lua:
        <span class="tok-comment"># Ghi đè / che header nhạy cảm, querystring, VÀ cả request.uri/request.url (kể cả khi 401!)</span>
        <span class="tok-comment"># Lưu ý: cú pháp key lồng (dấu chấm) và return nil CHƯA được chạy kiểm trên kong:3.9.5 thật</span>
        request.headers.authorization: &quot;return kong.request.get_header(&#39;authorization&#39;) and &#39;[REDACTED]&#39; or nil&quot;        <span class="tok-comment"># dự phòng, Kong đã che sẵn</span>
        request.headers.proxy-authorization: &quot;return kong.request.get_header(&#39;proxy-authorization&#39;) and &#39;[REDACTED]&#39; or nil&quot;  <span class="tok-comment"># dự phòng, Kong đã che sẵn</span>
        request.headers.apikey: &quot;return kong.request.get_header(&#39;apikey&#39;) and &#39;[REDACTED]&#39; or nil&quot;
        request.headers.x-api-key: &quot;return kong.request.get_header(&#39;x-api-key&#39;) and &#39;[REDACTED]&#39; or nil&quot;
        request.headers.cookie: &quot;return kong.request.get_header(&#39;cookie&#39;) and &#39;[REDACTED]&#39; or nil&quot;
        response.headers.set-cookie: &quot;return kong.response.get_header(&#39;set-cookie&#39;) and &#39;[REDACTED]&#39; or nil&quot;
        request.querystring.apikey: &quot;return kong.request.get_query_arg(&#39;apikey&#39;) and &#39;[REDACTED]&#39; or nil&quot;
        request.querystring.token: &quot;return kong.request.get_query_arg(&#39;token&#39;) and &#39;[REDACTED]&#39; or nil&quot;
        request.querystring.access_token: &quot;return kong.request.get_query_arg(&#39;access_token&#39;) and &#39;[REDACTED]&#39; or nil&quot;
        request.uri: &quot;local u = kong.request.get_path_with_query() or &#39;&#39;; return (u:gsub(&#39;([?&amp;])([^=&amp;]+)=([^&amp;]*)&#39;, function(p,k) local l=k:lower(); if l==&#39;apikey&#39; or l==&#39;api_key&#39; or l==&#39;token&#39; or l==&#39;access_token&#39; then return p..k..&#39;=[REDACTED]&#39; end end))&quot;
        request.url: &quot;local u = kong.request.get_scheme()..&#39;://&#39;..kong.request.get_host()..(kong.request.get_path_with_query() or &#39;&#39;); return (u:gsub(&#39;([?&amp;])([^=&amp;]+)=([^&amp;]*)&#39;, function(p,k) local l=k:lower(); if l==&#39;apikey&#39; or l==&#39;api_key&#39; or l==&#39;token&#39; or l==&#39;access_token&#39; then return p..k..&#39;=[REDACTED]&#39; end end))&quot;

  <span class="tok-comment"># Cách 2 (Hoặc dùng http-log đẩy bất đồng bộ theo lô sang Vector / Logstash / Fluent Bit HTTP input)</span>
  <span class="tok-comment"># - name: http-log</span>
  <span class="tok-comment">#   config:</span>
  <span class="tok-comment">#     http_endpoint: http://log-collector:8080/kong-logs</span>
  <span class="tok-comment">#     method: POST</span>
  <span class="tok-comment">#     content_type: application/json</span>
  <span class="tok-comment">#     timeout: 2000</span>
  <span class="tok-comment">#     keepalive: 60000</span>
  <span class="tok-comment">#     queue:</span>
  <span class="tok-comment">#       max_batch_size: 50         # Mặc định Kong 3.x là 1 (1 req = 1 POST) -&gt; phải tăng lên!</span>
  <span class="tok-comment">#       max_coalescing_delay: 1    # Mặc định 1 giây</span>
  <span class="tok-comment">#       max_entries: 10000         # Mặc định 10000 dòng; đầy thì bỏ dòng cũ nhất</span>
  <span class="tok-comment">#       max_bytes: 10485760        # Giới hạn 10 MB RAM cho hàng đợi (mặc định null)</span>
  <span class="tok-comment">#       max_retry_time: 60         # Thử lại lô lỗi tối đa 60 giây (mặc định 60)</span></code></pre>

<p><em>Lưu ý kiểm chứng quan trọng:</em> Cú pháp key lồng dấu chấm và cách dùng <code>return nil</code> trong <code>custom_fields_by_lua</code> phía trên <strong>chưa được chạy kiểm chứng trực tiếp trên container <code>kong:3.9.5</code> thật</strong> ở máy soạn. Khi chạy trên máy mình, hãy tự kiểm tra xem <code>request.headers.*</code>, <code>request.querystring.*</code>, <code>request.uri</code> và <code>request.url</code> có được ghi đè đúng ý (kể cả trên request <code>401</code>) không, và luôn giữ thêm lớp lọc thứ hai ở shipper.</p>

<p>Đi kèm tệp <code>kong.yml</code> là cấu hình chế độ <code>non-blocking</code> và xoay vòng log trong <code>docker-compose.yml</code> để stdout của container vừa không làm nghẽn worker Kong vừa không bao giờ làm đầy ổ đĩa VPS (nhớ sự cố tụt đĩa 1,8 GB ngày 18/08/2026 của <code>cuongthai.com</code>!):</p>

<pre><code class="language-yaml"><span class="tok-comment"># Trích docker-compose.yml cho kong:3.9 (chưa chạy trên máy soạn — cần Docker)</span>
services:
  kong:
    image: kong:3.9
    environment:
      KONG_DATABASE: &quot;off&quot;
      KONG_DECLARATIVE_CONFIG: /etc/kong/kong.yml
      KONG_PROXY_ACCESS_LOG: /dev/null  <span class="tok-comment"># Tắt access log text mặc định để không ghi trùng 2 lần</span>
      KONG_PROXY_ERROR_LOG: /dev/stderr
      KONG_ADMIN_LISTEN: 127.0.0.1:8001
      <span class="tok-comment"># Nếu Kong đứng sau LB/Cloudflare, bỏ chú thích để client_ip ghi đúng IP khách:</span>
      <span class="tok-comment"># KONG_TRUSTED_IPS: &quot;10.0.0.0/8,172.16.0.0/12&quot;</span>
      <span class="tok-comment"># KONG_REAL_IP_HEADER: &quot;X-Forwarded-For&quot;</span>
      <span class="tok-comment"># KONG_REAL_IP_RECURSIVE: &quot;on&quot;</span>
    volumes:
      - ./kong.yml:/etc/kong/kong.yml:ro
    ports:
      - &quot;127.0.0.1:8000:8000&quot;
    logging:
      driver: json-file
      options:
        mode: non-blocking       <span class="tok-comment"># Tránh mặc định blocking làm nghẽn worker Kong khi stdout chậm</span>
        max-buffer-size: &quot;4m&quot;    <span class="tok-comment"># Bộ đệm vòng 4 MB cho chế độ non-blocking</span>
        max-size: &quot;20m&quot;          <span class="tok-comment"># Mỗi tệp log container tối đa 20 MB</span>
        max-file: &quot;5&quot;            <span class="tok-comment"># Giữ tối đa 5 tệp xoay vòng (= trần cứng 100 MB trên đĩa!)</span></code></pre>

<p>Kiểm thử container Kong trên máy bạn bằng <code>curl</code> (luôn gán khoá/token mẫu vào biến shell trước, không viết thẳng khoá trong header hay URL):</p>

<pre><code class="language-bash"><span class="tok-comment"># Gán khoá và token mẫu vào biến shell trước khi gọi curl (chưa chạy trên máy soạn)</span>
KEY_PRO=demo-key-pro
JWT_DEMO=demoHeader.demoPayload.demoSig

<span class="tok-comment"># 1) Gọi hợp lệ qua Kong kèm header nhạy cảm để kiểm tra việc che bí mật</span>
curl -i &quot;http://127.0.0.1:8000/v1/bookings?room=LAB-AI-01&quot; -H &quot;x-api-key: $KEY_PRO&quot; -H &quot;Authorization: Bearer $JWT_DEMO&quot;

<span class="tok-comment"># 2) Thử gửi API key qua query string (bị chặn ngay nhờ key_in_query: false)</span>
curl -i &quot;http://127.0.0.1:8000/v1/rooms?apikey=$KEY_PRO&quot;

<span class="tok-comment"># 3) Tự kiểm tra dòng JSON từ container Kong (cần xác minh thực tế trên máy bạn)</span>
docker logs --tail 5 kong</code></pre>

<p><strong>Điều cần tự kiểm chứng khi chạy trên máy bạn (cấu hình chưa chạy ở máy soạn):</strong> Lệnh 1 sẽ trả <code>HTTP 200</code>, còn Lệnh 2 trả <code>HTTP 401</code> vì <code>key_in_query: false</code> chặn việc gửi khoá trên URL. Hãy soi kỹ đầu ra của <code>docker logs --tail 5 kong</code> cho <em>cả hai</em> request: kiểm tra <code>service.name</code>, <code>consumer.username</code>, <code>latencies</code> có đủ không, và xác minh rõ rằng giá trị của <code>$KEY_PRO</code> lẫn <code>$JWT_DEMO</code> không lọt vào <code>request.headers.*</code>, <code>request.querystring.*</code>, <code>request.uri</code> hay <code>request.url</code> (đặc biệt là dòng <code>401</code> của Lệnh 2!). Nếu bản <code>kong:3.9</code> bạn chạy xử lý key lồng trong <code>custom_fields_by_lua</code> khác kỳ vọng, hãy chỉnh lại đoạn Lua hoặc bật lọc trường ngay tại shipper.</p>

<h3>6. Góc kẻ xấu, sự cố thật và phòng thủ nhiều lớp</h3>
<p>Hệ thống log tập trung của gateway vừa là mỏ vàng cho đội vận hành, vừa là mục tiêu hấp dẫn của kẻ tấn công:</p>
<ul>
  <li><strong>Thu hoạch thẻ vé từ kho log tập trung (OWASP API2:2023 &amp; API8:2023):</strong> Ở công ty thật, hàng chục lập trình viên, QA và nhân viên hỗ trợ đều có quyền đọc Kibana hoặc Grafana Loki để gỡ lỗi. Nếu gateway làm lọt <code>apikey</code> / <code>x-api-key</code>, <code>Cookie</code>, token trên URL hay (qua bộ ghi/hook tuỳ biến) <code>Authorization: Bearer &lt;JWT&gt;</code> vào log, <em>bất kỳ ai</em> có quyền chỉ-đọc log — hoặc kẻ xấu chiếm được một máy thu log/kho lưu trữ S3/R2 ít được bảo vệ — đều lấy được phiên admin đang sống để dùng lại mà chẳng cần đụng tới PostgreSQL hay dịch vụ xác thực! (Để hình dung bán kính sát thương của chỉ một khoá production bị dùng sai, hãy nhớ sự cố thật ngày 10/10/2026 trên <code>cuongthai.com</code> khi dùng nhầm khoá R2 thật lúc chạy dev/test để lại 98 tệp rác trên bucket production — vụ đó không đến từ rò rỉ log, nhưng giả sử một khoá production lọt vào bảng log dùng chung thì bất kỳ ai đọc log đều có thể gây hậu quả tương tự hoặc nặng hơn.)</li>
  <li><strong>Giả mạo log &amp; làm mù giám sát (CWE-117 &amp; Log Flooding):</strong> Như Demo 3 mục 4 đã chạy thật, log văn bản thuần cho phép kẻ xấu nhét ký tự xuống dòng để vẽ thêm dòng kiểm toán giả. Kẻ tấn công còn bắn bão request lỗi (<code>404</code>/<code>401</code>) nhằm hai mục đích: hoặc làm đầy ổ đĩa VPS (gây chết máy kiểu <code>no space left on device</code> như sự cố 18/08/2026 của <code>cuongthai.com</code>), hoặc làm tràn hàng đợi <code>http-log</code> để dấu vết đòn tấn công thật bị rơi mất!</li>
  <li><strong>Bán kính cháy lan của cấu hình lỗi ở biên (Bài học sự cố Meta 04/10/2021):</strong> Theo <a href="https://engineering.fb.com/2021/10/05/networking-traffic/outage-details/" target="_blank" rel="noopener">bài kỹ thuật chính thức của Meta Engineering</a>, một thay đổi cấu hình lỗi ở hạ tầng mạng tập trung đã lan rộng và cắt kết nối toàn hệ thống. Ở tầng API Gateway, đẩy một đoạn Lua lỗi trong <code>custom_fields_by_lua</code> hoặc trỏ bộ ghi log đồng bộ vào máy chủ chết mà chưa thử qua staging có thể làm mù hoặc kéo chậm toàn bộ mọi route cùng lúc (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-1-3-khai-bao">Bài 1.3</a>).</li>
</ul>

<div class="callout danger"><p><strong>Kịch bản sự cố &quot;chết kép&quot; khi thiết kế log sai cách:</strong> Một đối tác viết nhầm vòng lặp bắn 10.000 request/phút bằng API key hết hạn. Vì gateway ghi từng lỗi <code>401</code> đồng bộ sang máy chủ log chậm (hoặc ghi log JSON dày đặc ra phân vùng gốc của VPS mà không xoay vòng), hệ thống log lập tức kéo treo lưu lượng của người dùng thật hoặc lấp đầy 100% ổ đĩa, đánh sập cả PostgreSQL lẫn Kong. <strong>Nguyên tắc sắt:</strong> đường ống ghi log KHÔNG BAO GIỜ được phép đánh sập API production!</p></div>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Tách rời ghi log khỏi độ trễ request</div><div class="lz-nsub">Ghi JSON có cấu trúc ở pha sau khi trả lời (<code>file-log</code> ra <code>/dev/stdout</code> kèm Docker <code>mode: non-blocking</code> + shipper, hoặc <code>http-log</code> gom lô bất đồng bộ có hàng đợi giới hạn).</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Chốt trần cả ổ đĩa lẫn RAM</div><div class="lz-nsub">Bật Docker <code>max-size</code>/<code>max-file</code> (hoặc <code>logrotate</code>) và chốt <code>max_entries</code> cho <code>http-log</code> để bão log chỉ rơi bớt dòng chứ không làm chết Kong hay PostgreSQL.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Che bí mật ở HAI lớp + cấm token trên URL</div><div class="lz-nsub">Đặt <code>key_in_query: false</code>, che header và query không phân biệt hoa/thường ngay tại Kong LẪN ở shipper, dùng <code>consumer</code> hoặc dấu vân tay SHA-256 thay cho khoá thô.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Kiểm thử log trong CI như mã nguồn thật</div><div class="lz-nsub">Chạy bộ quét tự động kiểm rò rỉ bí mật (giống Demo 3) và xác nhận mỗi dòng đều là JSON hợp lệ trên staging trước mỗi lần deploy.</div></div></div>
</div>

<h3>Ở công ty làm thế nào</h3>
<ul>
  <li><strong>Lưu <code>kong.yml</code> và luật che bí mật của shipper trong Git kèm review PR chặt:</strong> Mọi sửa đổi với <code>file-log</code>, <code>http-log</code> hay đường ống Fluent Bit / Grafana Alloy đều đi qua GitOps (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-1-3-khai-bao">Bài 1.3</a>). Người review kiểm tra rõ: đã che đủ <code>apikey</code>, <code>x-api-key</code>, <code>Cookie</code>, <code>Set-Cookie</code>, <code>request.querystring</code> và <code>request.uri</code>/<code>request.url</code> chưa (bên cạnh phần che sẵn <code>Authorization</code>/<code>Proxy-Authorization</code> của Kong)? Đã đặt <code>KONG_PROXY_ACCESS_LOG: /dev/null</code> để Kong không ghi thừa thêm bản access log văn bản trùng lặp chưa?</li>
  <li><strong>Thử nghiệm chống rò rỉ và chịu lỗi trên staging trước khi lên production:</strong> Pipeline staging bắn sẵn một request chứa Bearer token, API key và cookie giả qua Kong, rồi tự động truy vấn Loki/Elasticsearch staging để chắc chắn <strong>0 bí mật thô</strong> xuất hiện — đồng thời ngắt thử collector để kiểm chứng độ trễ p95 của khách không nhúc nhích.</li>
  <li><strong>Khoá Admin API khỏi Internet và phân quyền chặt trên Kibana/Grafana:</strong> Cổng Admin API (<code>:8001</code>) tuyệt đối không mở ra ngoài (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-8-3-bao-mat-admin">Bài 8.3</a>). Dù đã che token, access log vẫn chứa địa chỉ IP và hành vi gọi API của khách, nên công ty phân quyền xem dashboard theo vai trò, cấp khoá riêng có hạn thu hồi được cho từng client và đặt chính sách tự xoá log sau 14–30 ngày.</li>
  <li><strong>Giám sát chính đường ống log song song với p95 và 5xx từng route:</strong> Đội vận hành theo dõi p95 và tỉ lệ 5xx theo route qua Prometheus (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-5-2-metrics">Bài 5.2</a>), ĐỒNG THỜI đặt cảnh báo khi bộ đếm log bị rơi tăng vọt hoặc đĩa VPS vượt 80% để phát hiện &quot;mù log&quot; trước khi sự cố xảy ra.</li>
  <li><strong>Triển khai thay đổi cấu hình log theo canary có tiêu chí quay lui viết sẵn:</strong> Khi thêm hàm Lua che trường mới hoặc đổi shipper, đội bật thử trên một node gateway canary trước, đo CPU, kiểm lỗi parse JSON và error log rồi mới đẩy lên toàn cụm; nếu CPU tăng bất thường hay lỗi parse JSON xuất hiện là quay lui ngay.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>[Intern / Fresher] &quot;Vì sao API Gateway không được ghi nguyên header <code>Authorization</code> hay query string vào log? Không có chúng thì gỡ lỗi người dùng kiểu gì?&quot;</strong><br>
    <em>Trả lời mẫu:</em> Ghi <code>Authorization</code>, <code>apikey</code>/<code>x-api-key</code>, <code>Cookie</code>, <code>Set-Cookie</code> hay <code>?token=</code> sẽ biến kho log tập trung (Kibana/Loki) thành kho chứa vé đăng nhập còn hiệu lực — bất kỳ ai có quyền chỉ-đọc log hoặc kẻ xấu lấy được bản sao lưu log đều dùng lại ngay phiên admin. (Lưu ý rằng <code>kong.log.serialize()</code> của Kong mặc định che <code>authorization</code> và <code>proxy-authorization</code> thành <code>&quot;REDACTED&quot;</code>, nhưng <strong>không</strong> che <code>apikey</code>, <code>x-api-key</code>, <code>cookie</code>, <code>set-cookie</code>, <code>request.querystring</code>, <code>request.uri</code> và <code>request.url</code> — nên vẫn bắt buộc phải che hết các trường này ở gateway và shipper!) Để gỡ lỗi an toàn, ta ghi <code>consumer.username</code> / <code>user_id</code> mà gateway đã xác thực, mã <code>request_id</code> duy nhất, và (khi cần gom các lỗi sai khoá) ghi dấu vân tay băm một chiều (SHA-256 rút gọn) của khoá.<br>
    <em>Câu hỏi đào sâu &quot;vì sao&quot;:</em> &quot;Sao kiểm tra <code>header === &#39;Authorization&#39;</code> vẫn bị lọt?&quot; — Vì tên header HTTP không phân biệt hoa/thường (khách có thể gửi <code>authorization</code> hoặc <code>X-API-Key</code>), ngoài ra khách cũ còn có thể gửi bí mật qua query string (<code>request.querystring</code>, <code>request.uri</code>, <code>request.url</code>) hoặc nhận lại qua <code>Set-Cookie</code>, nên phải che không phân biệt hoa/thường ở cả header request, header response lẫn URL/query param.<br>
    <em>Lỗi hay gặp:</em> Trả lời &quot;log nằm trong mạng nội bộ công ty nên ghi JWT vào cũng không sao&quot; hoặc tưởng Kong che sẵn <code>Authorization</code> là tự giấu luôn <code>apikey</code>, cookie và query string — thực tế kho log có rất nhiều người xem và ít lớp bảo vệ hơn CSDL xác thực, vi phạm nguyên tắc đặc quyền tối thiểu.</li>
  <li><strong>[1–2 năm Backend] &quot;Khách hàng báo <code>GET /v1/bookings</code> bị chậm. Bạn dùng access log của Kong thế nào để chứng minh trong 30 giây là lỗi do Kong hay do backend service?&quot;</strong><br>
    <em>Trả lời mẫu:</em> Đọc ngay ba trường độ trễ trên dòng log JSON của route đó: <code>latencies.request</code> (tổng), <code>latencies.kong</code> (thời gian chạy plugin/định tuyến trong Kong) và <code>latencies.proxy</code> (thời gian chờ upstream). Nếu <code>proxy ≈ request</code> còn <code>kong</code> rất nhỏ thì nút thắt ở <code>booking-service</code> (hoặc CSDL của nó); nếu <code>kong</code> lớn còn <code>proxy</code> nhỏ thì kiểm tra plugin OSS trong Kong như <code>rate-limiting</code> chờ Redis (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-3-2-redis-cum">Bài 3.2</a>), mã Lua <code>pre-function</code>/<code>post-function</code> nặng, <code>jwt</code>/<code>request-transformer</code> ở tải cao, hoặc CPU worker Kong quá tải (trên Kong Enterprise bản trả phí thì OAuth/OIDC introspection cũng hiện ở đây); nếu <code>request</code> lớn hơn nhiều tổng <code>kong + proxy</code> thì nghẽn nằm ở đường truyền phía khách.<br>
    <em>Câu hỏi đào sâu &quot;vì sao&quot;:</em> &quot;Nếu khách bị <code>429</code> hoặc <code>401</code> mà log của <code>booking-service</code> trống trơn thì sao?&quot; — Bình thường vì Kong đã chặn sớm ngay ở cửa; log Kong thật sẽ ghi <code>latencies.proxy: -1</code> và không có <code>upstream_status</code>, chứng minh request chưa từng chạm upstream (khác hẳn <code>502</code> từ chối kết nối với <code>proxy &gt;= 0</code> nhỏ hay <code>504</code> timeout với <code>proxy</code> lớn).<br>
    <em>Lỗi hay gặp:</em> Chỉ nhìn tổng thời gian trung bình rồi đoán mò &quot;chắc database chậm&quot; mà không tách thời gian plugin gateway khỏi thời gian upstream.</li>
  <li><strong>[2–3 năm / Mid-Senior] &quot;So sánh <code>file-log</code> (ra stdout + shipper) với <code>http-log</code> trên Kong. Chuyện gì xảy ra với độ trễ API và RAM nếu Elasticsearch/Loki sập 15 phút?&quot;</strong><br>
    <em>Trả lời mẫu:</em> Với <code>file-log</code> ra <code>/dev/stdout</code> kèm shipper (Fluent Bit/Alloy/Filebeat), Kong ít ràng buộc trực tiếp hơn với ELK/Loki vì không tự mở kết nối mạng tới kho log. Tuy nhiên, <code>file-log</code> vẫn ghi đồng bộ ở pha <code>log</code> và driver <code>json-file</code> của Docker mặc định là <code>blocking</code>, nên cần đặt Docker <code>mode: non-blocking</code> + <code>max-buffer-size</code> để stdout bị ứ không làm nghẽn worker Kong, đồng thời chủ động bật bộ đệm đĩa cho shipper (vd: Fluent Bit <code>storage.type filesystem</code>, vì Filebeat/Fluent Bit mặc định đệm bằng RAM) kèm <code>max-size</code>/<code>max-file</code> của Docker. Với <code>http-log</code>, Kong đẩy theo lô bất đồng bộ từ hàng đợi RAM có giới hạn (nhớ nâng <code>queue.max_batch_size</code> khỏi mặc định <code>1</code>!) — độ trễ API vẫn phẳng vì việc đẩy chạy ở bộ hẹn giờ nền, <em>nhưng</em> khi kho log sập 15 phút, lô lỗi quá hạn <code>max_retry_time</code> và hàng đợi RAM đầy thì Kong buộc phải bỏ bớt dòng cũ nhất để không bị OOM.<br>
    <em>Câu hỏi đào sâu &quot;vì sao&quot;:</em> &quot;Sao không đặt hàng đợi <code>http-log</code> không giới hạn để khỏi mất dòng log nào?&quot; — Hàng đợi không giới hạn sẽ biến sự cố kho log thành sự cố sập API: RAM Kong phình tới khi hệ điều hành giết OOM (exit <code>137</code>). Giữ API production sống luôn ưu tiên cao hơn giữ đủ 100% dòng access log.<br>
    <em>Lỗi hay gặp:</em> Hiểu nhầm <code>http-log</code> chặn đồng bộ từng request, tưởng Docker <code>json-file</code> mặc định là non-blocking, hoặc quên cấu hình xoay vòng log và đệm đĩa ở shipper.</li>
  <li><strong>[3+ năm / System Design] &quot;Thiết kế hệ thống log tập trung cho 4 node Kong chịu 500 req/s. Bạn chọn ELK hay Grafana Loki, và những sai lầm schema nào có thể đánh sập nó?&quot;</strong><br>
    <em>Trả lời mẫu:</em> Tính dung lượng trước: 500 req/s là ~43,2 triệu req/ngày (~19 GB/ngày thô nếu gọt còn 450 B/dòng, cỡ ~2,5–4 GB/ngày sau nén). Chọn <strong>Loki</strong> (lưu lên kho đối tượng S3/R2) nếu tối ưu chi phí và muốn xem chung log + metric trên Grafana; chọn <strong>ELK/OpenSearch</strong> nếu đội bảo mật/sản phẩm cần tìm toàn văn và thống kê tự do tức thì trên trường nhiều giá trị và có đủ ngân sách RAM. Sai lầm chết người nhất ở Loki là đưa trường nhiều giá trị (<code>request_id</code>, <code>client_ip</code>, URL thô) làm nhãn luồng (stream label) thay vì để trong thân JSON; còn ở ELK là để nổ dynamic mapping do đánh chỉ mục hàng loạt tên header/query tuỳ ý từ người dùng.<br>
    <em>Câu hỏi đào sâu &quot;vì sao&quot;:</em> &quot;Làm sao giảm 50% chi phí log mà không mất khả năng điều tra sự cố?&quot; — Bỏ log các lượt dò <code>/health</code> <code>200 OK</code>, gọt bỏ header thừa (<code>Accept</code>, <code>Sec-Ch-Ua</code>), giữ 100% lỗi <code>4xx/5xx</code> và request chậm trong khi chỉ lấy mẫu các request đọc <code>200 OK</code> lặp lại nếu cần, và dùng metrics (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-5-2-metrics">Bài 5.2</a>) để đếm tổng quan.<br>
    <em>Lỗi hay gặp:</em> Trả lời ngay &quot;nhét hết vào Elasticsearch&quot; mà không tính dung lượng, không nói lớp che token và không nhắc bẫy nhãn nhiều giá trị hay chi phí lưu trữ.</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
  <ol>
    <li><strong>Chạy thật cả ba demo trên máy bạn và đọc kỹ số liệu:</strong> chạy lần lượt <code>node chay/api-gateway-5-1-log/01-gateway-access-log-va-phan-tach-do-tre.mjs</code>, <code>02-http-log-batch-va-co-lap-loi.mjs</code> và <code>03-che-token-va-chong-log-injection.mjs</code>; đối chiếu <code>latencies.kong</code> vs. <code>latencies.proxy</code>, độ trễ ghi đồng bộ vs. bất đồng bộ khi collector chậm, và log lộ vs. log đã che.</li>
    <li><strong>Thêm nhánh chặn sớm <code>429</code> ở Demo 1:</strong> mở <code>chay/api-gateway-5-1-log/01-gateway-access-log-va-phan-tach-do-tre.mjs</code>, thêm một bộ đếm đơn giản theo <code>consumer</code> (trần = 2 lượt) ngay trước bước proxy để lượt gọi thứ 3 của <code>labflow-web</code> trả <code>HTTP 429</code> với <code>latencies.proxy: -1</code> và <code>upstream_status: null</code> (không chạm upstream), rồi kiểm tra số lượt chạm thật vào <code>rooms-service</code> KHÔNG tăng thêm.</li>
    <li><strong>Thử nghiệm tràn hàng đợi ở Demo 2:</strong> mở <code>chay/api-gateway-5-1-log/02-http-log-batch-va-co-lap-loi.mjs</code>, giữ <code>maxBatchSize: 3</code> và hạ <code>maxQueueEntries</code> từ <code>5</code> xuống <code>4</code> (để lô vẫn được đẩy ngay khi chạm cỡ <code>3</code> thay vì chỉ chờ bộ hẹn giờ <code>flushIntervalMs</code>), chạy lại Pha 3 để thấy <code>droppedLogs</code> tăng lên trong khi độ trễ khách vẫn giữ ~20 ms và <code>ok=12/12</code>.</li>
    <li><strong>Gia cố thêm một header và tham số query mới ở Demo 3:</strong> mở <code>chay/api-gateway-5-1-log/03-che-token-va-chong-log-injection.mjs</code>, thêm <code>x-session-token</code> vào <code>SENSITIVE_HEADERS</code> và <code>refresh_token</code> vào <code>SENSITIVE_QUERY_KEYS</code>, gửi một request thử mang cả hai (dùng giá trị giả lập), và đưa hai chuỗi giả lập đó vào mảng <code>DEMO_SECRETS</code> để bộ quét tự động kiểm tra.</li>
  </ol>
  <p><strong>Đạt khi:</strong> Demo 1 ghi được dòng <code>429</code> có <code>proxy: -1</code> và <code>up_status: null</code> (đúng dấu hiệu chặn sớm của Kong thật) mà không làm tăng lượt gọi vào backend; Demo 2 Pha 3 vẫn trả <code>12/12</code> HTTP 200 ở mức <code>maxQueueEntries: 4</code> (giữ <code>maxBatchSize: 3</code>) kèm <code>droppedLogs</code> tăng lên; và bộ quét ở Demo 3 báo <code>0/6</code> bí mật bị lộ trong log đã gia cố!</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Structured Access Log / NDJSON (log truy cập có cấu trúc JSON từng dòng)</span><span class="v">Mỗi request ghi thành đúng một đối tượng JSON trên một dòng, giúp lọc, gom nhóm và tự động thoát ký tự xuống dòng.</span></div>
  <div class="kv"><span class="k">Three-Way Latency Split (tách độ trễ 3 khúc: <code>request</code> / <code>kong</code> / <code>proxy</code>)</span><span class="v">Tách tổng thời gian phục vụ thành phần xử lý của gateway (<code>kong</code>) và phần chờ service phía sau (<code>proxy</code>) để khoanh vùng ngay trong vài giây.</span></div>
  <div class="kv"><span class="k"><code>file-log</code> (ghi tệp / mô hình kéo)</span><span class="v">Plugin mã nguồn mở của Kong ghi log JSON ra <code>/dev/stdout</code> hoặc tệp xoay vòng để shipper (Alloy/Fluent Bit/Filebeat) kéo về kho tập trung.</span></div>
  <div class="kv"><span class="k"><code>http-log</code> (đẩy HTTP theo lô bất đồng bộ)</span><span class="v">Plugin mã nguồn mở của Kong gom bản ghi vào hàng đợi RAM có giới hạn rồi đẩy HTTP POST từng lô sau khi đã trả lời khách.</span></div>
  <div class="kv"><span class="k">High-Cardinality Label Explosion (bùng nổ nhãn nhiều giá trị)</span><span class="v">Đưa trường duy nhất theo từng request (<code>request_id</code>, <code>client_ip</code>, URL thô) vào nhãn Grafana Loki làm sinh hàng triệu luồng và sập Loki.</span></div>
  <div class="kv"><span class="k">Redaction &amp; Key Fingerprinting (che bí mật &amp; dấu vân tay khoá)</span><span class="v">Thay header/query nhạy cảm thành <code>[REDACTED]</code> không phân biệt hoa/thường và chỉ ghi <code>consumer</code> hoặc chuỗi băm SHA-256 rút gọn.</span></div>
  <div class="kv"><span class="k">CRLF Log Injection (chèn dòng log giả — CWE-117)</span><span class="v">Nhét ký tự xuống dòng vào đầu vào của request để vẽ thêm dòng giả trong log văn bản thuần; bị chặn đứng nhờ ghi JSON chuẩn.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li><strong>Log truy cập của gateway mở đầu mọi cuộc điều tra:</strong> Demo 1 chứng minh ghi đủ <code>service</code>, <code>route</code>, <code>consumer</code> (vắng/<code>null</code> với <code>401</code> mặc định), <code>upstream_status</code> và 3 khoảng độ trễ (<code>kong</code> vs. <code>proxy</code>) giúp tách bạch ngay service chậm (<code>183 ms</code>), plugin gateway chậm (<code>121 ms</code>), chặn sớm ở cửa (<code>401</code>, <code>proxy: -1</code>), service chết (<code>502</code>, <code>proxy</code> rất nhỏ) và upstream timeout (<code>504</code>, <code>proxy</code> lớn).</li>
  <li><strong>Tuyệt đối không ghi log đồng bộ trên đường request:</strong> Demo 2 cho thấy ghi log đồng bộ làm độ trễ khách nhảy từ <strong>46 ms → 373 ms</strong> khi collector chậm, còn hàng đợi <code>http-log</code> gom lô bất đồng bộ giữ khách ở <strong>20–21 ms</strong> và sống sót khi collector sập <code>503</code> nhờ chốt trần RAM (nhớ nâng <code>queue.max_batch_size</code> khỏi mặc định <code>1</code> và đặt <code>max_entries</code>/<code>max_bytes</code>/<code>max_retry_time</code>).</li>
  <li><strong>Ưu tiên <code>file-log</code> ra <code>/dev/stdout</code> + shipper + Docker non-blocking &amp; xoay vòng trên production:</strong> Ít ràng buộc trực tiếp với ELK/Loki hơn mô hình đẩy; luôn bật <code>mode: non-blocking</code>, <code>max-buffer-size</code> và <code>max-size</code>/<code>max-file</code> (kèm bật đệm đĩa trên shipper như Fluent Bit <code>storage.type filesystem</code>) để stdout bị ứ không làm nghẽn worker và không bao giờ đầy đĩa.</li>
  <li><strong>Chọn ELK hay Loki theo ngân sách và tránh bẫy nhãn Loki:</strong> Giữ nhãn Loki ít biến thiên (<code>app</code>, <code>env</code>, <code>service</code>) và để <code>request_id</code>, <code>consumer</code>, <code>uri</code> trong thân JSON; đặt <code>trusted_ips</code> + <code>real_ip_header</code> phía sau LB/Cloudflare để <code>client_ip</code> ghi đúng IP khách, và gọt bỏ header thừa để tiết kiệm hàng GB đĩa mỗi ngày.</li>
  <li><strong>Che bí mật đủ hai lớp và cấm token trên URL:</strong> <code>kong.log.serialize()</code> của Kong mặc định che <code>authorization</code> và <code>proxy-authorization</code>, KHÔNG che <code>apikey</code>, <code>x-api-key</code>, <code>cookie</code>, <code>set-cookie</code>, <code>request.querystring</code>, <code>request.uri</code> và <code>request.url</code>. Đặt <code>key_in_query: false</code>, che các header chưa được che sẵn, tham số query LẪN <code>request.uri</code>/<code>request.url</code> không phân biệt hoa/thường ở cả gateway lẫn shipper (Demo 3: <code>4/4</code> rò rỉ → <code>0/4</code>), dùng <code>consumer</code> hoặc dấu vân tay SHA-256 thay cho khoá thô, và ghi JSON chuẩn để triệt tiêu CRLF log injection.</li>
  <li><strong>Bài tiếp theo:</strong> log cho biết <em>chuyện gì xảy ra trên từng request lẻ</em>; sang <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-5-2-metrics">Bài 5.2 (Đo đạc bằng Prometheus và Grafana)</a> bạn sẽ biến lưu lượng qua gateway thành bảng đồ thị p50/p95/p99 và tỉ lệ lỗi theo thời gian thực!</li>
</ul>

<a class="link-card" href="https://developer.konghq.com/gateway/" target="_blank" rel="noopener">
  <span class="lc-ico">🦍</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Kong Gateway</span><span class="lc-sub">Tra cứu plugin log mã nguồn mở (file-log, http-log), cách che trường bằng custom_fields_by_lua và tham số hàng đợi queue.</span></span>
</a>
<a class="link-card" href="https://developer.konghq.com/gateway/configuration/" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">Tài liệu cấu hình Kong Gateway</span><span class="lc-sub">Hướng dẫn chính thức về KONG_PROXY_ACCESS_LOG, KONG_PROXY_ERROR_LOG, chế độ DB-less và biến môi trường.</span></span>
</a>
<a class="link-card" href="https://api-security.owasp.org/editions/2023/en/0x11-t10" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">OWASP API Security Top 10 (2023)</span><span class="lc-sub">Bao gồm API2:2023 (lỗi xác thực) và API8:2023 (cấu hình bảo mật sai) — lý do làm lộ token vào log phá vỡ hàng rào xác thực.</span></span>
</a>
<a class="link-card" href="https://engineering.fb.com/2021/10/05/networking-traffic/outage-details/" target="_blank" rel="noopener">
  <span class="lc-ico">📡</span>
  <span class="lc-body"><span class="lc-title">Meta Engineering — Chi tiết sự cố ngày 04/10/2021</span><span class="lc-sub">Bài phân tích chính thức cho thấy lý do thay đổi cấu hình lỗi ở hạ tầng mạng/biên tập trung phải được cô lập và kiểm thử trước khi đẩy rộng.</span></span>
</a>
</div>
`,
    },
    {
      title: "5.2 — Metrics with Prometheus and Grafana|||5.2 — Đo đạc bằng Prometheus và Grafana",
      slug: "api-gateway-5-2-metrics",
      type: "LESSON",
      isFreePreview: true,
      description: "Đo độ trễ p50/p95/p99 theo từng route, tách độ trễ Kong khỏi upstream, phân tách tỉ lệ lỗi 4xx/429/5xx, dựng dashboard Grafana theo mô hình RED và bảo vệ cổng /metrics khỏi bùng nổ nhãn trên Kong 3.9.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 5 · Lesson 5.2 · Observability at the Front Door</span>
<h2>Metrics at the API Gateway: tracking per-route p50/p95/p99 latency, error rates, and RED dashboards with Prometheus and Grafana</h2>
<p class="lead">In <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-5-1-log">Lesson 5.1</a>, you turned on the lobby guestbook — structured access logs that let you inspect <em>one individual request</em> after something goes wrong. But when LabFlow Gateway handles thousands of requests per minute, nobody can read logs fast enough to notice that <code>bookings-route</code> just slowed from 35 ms to 240 ms or that <code>notify-service</code> started returning <code>502</code> five seconds ago. This lesson puts a live <strong>Prometheus and Grafana dashboard</strong> right at the front door: you will measure <strong>per-route p50/p95/p99 latency</strong> (splitting gateway time from upstream time), separate <strong>real <code>5xx</code> outages from intentional <code>429</code> rate limits and client <code>4xx</code> errors</strong>, design a four-row <strong>RED dashboard</strong> you can read in 30 seconds, and defend <code>/metrics</code> against <strong>cardinality explosions</strong> and public reconnaissance.</p>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/observability-monitoring/learn?lessonSlug=obs-4-1-bon-loai-chi-so">Observability 4.1 (Four metric types)</a>, <a href="/courses/observability-monitoring/learn?lessonSlug=obs-4-2-trung-binh-noi-doi">Observability 4.2 (Why averages lie)</a>, <a href="/courses/observability-monitoring/learn?lessonSlug=obs-4-3-histogram">Observability 4.3 (Histograms &amp; percentiles)</a>, <a href="/courses/observability-monitoring/learn?lessonSlug=obs-4-4-luc-luong-nhan">Observability 4.4 (Label cardinality)</a>, and <a href="/courses/nodejs/learn?lessonSlug=nodejs-15-4-metrics-prometheus">Node.js 15.4 (Prometheus metrics &amp; high-cardinality labels)</a>: you already learned what Counter, Gauge, and Histogram are, why arithmetic mean hides slow tails, and how unbounded labels eat RAM. This lesson does NOT reteach Prometheus fundamentals from scratch — instead, it focuses purely on the <strong>API Gateway layer</strong>: Kong 3.9 OSS&#39;s <code>prometheus</code> plugin, three-way gateway latency histograms (<code>request</code> vs. <code>kong</code> vs. <code>upstream</code>), PromQL for multi-node gateways, separating <code>4xx</code>/<code>429</code>/<code>5xx</code> and error sources (<code>kong</code> vs. <code>service</code>), designing a Gateway RED dashboard in Grafana, and isolating Kong&#39;s Status API <code>/metrics</code>.</p></div>

<h3>1. Why measure metrics at the API Gateway — the live scoreboard above the reception desk</h3>
<p>Return to our multi-company office building analogy. The API Gateway (Kong) is the <strong>lobby reception desk</strong>. In Lesson 5.1, access logs were the <strong>lobby guestbook</strong>: rich detail for every single visitor, ideal for forensic investigation <em>after</em> you know where to look. <strong>Metrics</strong> are the <strong>live electronic counter and speedometer board hanging above the reception desk</strong>. With one three-second glance at that board, the building manager sees: <em>&quot;60 visitors/sec heading to Floor 4 (<code>rooms-service</code>) at 24 ms, 30 visitors/sec to Floor 5 (<code>booking-service</code>) with 15% failing with <code>500</code>, and 100% of Floor 6 (<code>notify-service</code>) visitors hitting a locked door (<code>502</code>)!&quot;</em></p>
<p>For a quick self-contained refresher, <strong>Prometheus</strong> works on a <strong>pull (scrape) model</strong>: your gateway updates lightweight numeric counters and histograms in memory as requests pass through (taking microseconds, never touching disk or waiting on a remote server), and Prometheus periodically sends an HTTP <code>GET /metrics</code> request (typically every 15 seconds) to pull the current numbers. Inside Kong, those numbers live in a <strong><code>lua_shared_dict</code></strong> — a fixed-size shared-memory dictionary inside Nginx/OpenResty (named <code>prometheus_metrics</code>, sized via <code>nginx_http_lua_shared_dict</code>) that all Kong worker processes read and write together. Prometheus pulls them from Kong&#39;s <strong>Status API</strong> — a dedicated <strong>read-only</strong> internal port enabled by <code>KONG_STATUS_LISTEN</code> (e.g., <code>:8100</code>) used solely to expose <code>/metrics</code> and health status, completely separate from the <strong>Admin API</strong> (<code>:8001</code>), which is the full management plane that can change routes, plugins, and keys. At the gateway layer, three metric types do almost all the heavy lifting: <strong>Counter</strong> (a number that only goes up, such as total HTTP requests), <strong>Gauge</strong> (a number that moves up and down, such as active connections or healthy upstream targets), and <strong>Histogram</strong> (cumulative counters grouped into latency buckets <code>le=&quot;...&quot;</code> so Prometheus can aggregate across all gateway nodes and <strong>estimate</strong> percentiles like p50, p95, and p99 — with maximum error bounded by the width of the bucket containing that percentile).</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Traffic Hits Proxy (:8000)</span><span class="lz-d">Clients call <code>/v1/rooms</code> and <code>/v1/bookings</code>. Kong&#39;s <code>prometheus</code> plugin updates in-memory shared dict counters &amp; histograms in microseconds.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Internal Scrape (:8100/metrics)</span><span class="lz-d">Every 15 seconds, Prometheus pulls plain-text metrics from Kong&#39;s <strong>internal Status API</strong> — NEVER from public proxy port <code>:8000</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">TSDB Storage</span><span class="lz-d">Prometheus stores compact numeric time series keyed by metric name + low-cardinality labels (<code>service</code>, <code>route</code>, <code>code</code>).</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">PromQL &amp; Grafana RED</span><span class="lz-d">Grafana evaluates <code>rate()</code> and <code>histogram_quantile()</code> to chart Rate, Errors, and p50/p95/p99 Duration per route.</span></div>
  <div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">Fast Triage &amp; Alerts</span><span class="lz-d">When <code>5xx</code> or p95 spikes on one route, alerts fire (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-5-4-canh-bao">Lesson 5.4</a>) and you jump to logs (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-5-1-log">Lesson 5.1</a>) or traces (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-5-3-tracing">Lesson 5.3</a>).</span></div>
</div>

<h4>Access Logs (Lesson 5.1) vs. Gateway Metrics (Lesson 5.2): complementary jobs</h4>
<table>
  <thead>
    <tr><th>Question During an Incident</th><th>Gateway Metrics (Prometheus + Grafana)</th><th>Gateway Access Logs (ELK / Loki)</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Primary superpower</strong></td><td>Real-time trends, percentages, and percentiles across <strong>millions of requests</strong> at tiny storage cost.</td><td>Exact forensic context of <strong>individual requests</strong> (<code>request_id</code>, <code>consumer</code>, client IP, sanitized path).</td></tr>
    <tr><td><strong>&quot;Did <code>bookings-route</code> p99 double after the 14:00 deploy?&quot;</strong></td><td><strong>Instant answer</strong> (1 chart, 1 PromQL query, sub-second).</td><td>Expensive to aggregate across millions of raw JSON lines.</td></tr>
    <tr><td><strong>&quot;Which exact student or API key hit <code>500</code> at 14:03:12?&quot;</strong></td><td>Cannot tell you (high-cardinality IDs do NOT belong in Prometheus labels!).</td><td><strong>Instant answer</strong> via <code>request_id</code> / <code>consumer</code> search.</td></tr>
    <tr><td><strong>Cost as traffic grows 10×</strong></td><td><strong>Flat!</strong> Counter increments cost the same RAM whether you get 10 RPS or 10,000 RPS.</td><td>Grows linearly with every request (GB/day of JSON).</td></tr>
  </tbody>
</table>

<div class="note-ct"><strong>Real incidents from <code>cuongthai.com</code>:</strong> On <strong>18/08/2026</strong>, a backend image accidentally built from an Alpine/musl Dockerfile while Prisma expected glibc entered a crash loop, leaving the API returning <strong><code>502</code> for about seven minutes</strong>. With edge/gateway metrics scraped every 15 seconds, a <code>5xx</code>-by-route panel shoots from <code>0%</code> to <code>100%</code> within the very first scrape window instead of waiting for someone to test by hand. Likewise, <strong>Cloudflare cuts requests exceeding ~100–125 seconds (error <code>524</code>)</strong>. Watch out for a subtle histogram limit here: Kong&#39;s <code>prometheus</code> plugin has <strong>no configuration option to customize buckets</strong> — its bucket array is fixed in plugin code (inspect the exact <code>le=</code> lines in <code>/metrics</code> on your <code>kong:3.9.5</code> container). Any request slower than Kong&#39;s highest finite bucket lands in <code>le=&quot;+Inf&quot;</code>, so <code>histogram_quantile()</code> clamps at that upper boundary and cannot display a 50 s or 100 s p95! To catch creeping slow endpoints days before users hit <code>524</code>, count the rate of requests exceeding your slow threshold or highest finite bucket instead: <code>rate(kong_request_latency_ms_count[5m]) - ignoring(le) rate(kong_request_latency_ms_bucket{le=&quot;&lt;highest_finite_bucket&gt;&quot;}[5m])</code> (add <code>ignoring(le)</code> because <code>_bucket</code> keeps the <code>le</code> label while <code>_count</code> does not — or wrap both sides in <code>sum by (route)(...)</code> across replicas).</div>

<h3>2. Per-route p50, p95, p99 latency — and splitting Kong latency from upstream latency</h3>
<p>Suppose 95 requests to <code>GET /v1/bookings</code> finish in 30 ms, and 5 requests hit an unindexed database join and stall for 900 ms. The arithmetic average (mean) is roughly <code>73 ms</code> — which looks deceptively comfortable in a weekly report, even though <strong>1 in every 20 users</strong> is staring at a nearly one-second freeze! That is why every serious API Gateway dashboard tracks <strong>percentiles (phân vị)</strong>:</p>
<ul>
  <li><strong>p50 (median — trung vị):</strong> Half of all requests are faster than this number and half are slower. It tells you what a <em>typical</em> request feels like.</li>
  <li><strong>p95 (95th percentile):</strong> 95% of requests finish faster than this threshold; the slowest 5% are worse. This is the most common latency <strong>SLO/SLA</strong> target for everyday REST endpoints — where an <strong>SLO</strong> (<em>Service Level Objective</em>) is your engineering team&#39;s internal target (e.g., p95 &lt; 200 ms) and an <strong>SLA</strong> (<em>Service Level Agreement</em>) is the formal contract with customers that carries penalties or credits if breached.</li>
  <li><strong>p99 (99th percentile):</strong> 99% of requests finish faster; the slowest 1% are worse. In real SaaS systems, that &quot;slowest 1%&quot; is often your <strong>most valuable power users</strong> (the labs or enterprise accounts with the largest booking history)!</li>
</ul>

<p><strong>Why global gateway latency hides broken routes:</strong> Imagine LabFlow Gateway serves <code>/v1/rooms</code> (fast cached catalog, 15 ms, 60% of traffic) and <code>/v1/bookings</code> (heavy Spring Boot + PostgreSQL transaction, 30% of traffic, with a slow tail at 240 ms). If you plot ONE single global latency line for the whole gateway, the fast majority of <code>/v1/rooms</code> requests dilutes the slow bookings! Demo 1 below proves this live: the global average reads a calm <strong><code>39.3 ms</code></strong> and global p50 is <strong><code>22.5 ms</code></strong>, while <code>bookings-route</code> alone has a p95 of <strong><code>200.0 ms</code></strong> and p99 of <strong><code>240.0 ms</code></strong>!</p>

<p><strong>What makes Kong&#39;s <code>prometheus</code> plugin uniquely powerful:</strong> When you enable <code>latency_metrics: true</code> in Kong 3.9 OSS, Kong does not just emit one opaque total timer. It exports <strong>three separate latency histograms in milliseconds</strong> — mirroring the three-way latency breakdown you saw in Lesson 5.1&#39;s access logs:</p>
<ol>
  <li><code>kong_request_latency_ms</code> — total round-trip time from first byte received by Kong to last byte sent back to the client.</li>
  <li><code>kong_kong_latency_ms</code> — time burned <em>inside Kong itself</em> (route matching, <code>key-auth</code>/<code>jwt</code> verification, Redis rate-limit round-trip in <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-3-2-redis-cum">Lesson 3.2</a>, Lua transforms).</li>
  <li><code>kong_upstream_latency_ms</code> — time Kong spent waiting for the upstream microservice (<code>rooms-service</code> or <code>booking-service</code>) to answer.</li>
</ol>

<p>When a route&#39;s p95 suddenly spikes at 2 AM, plotting <code>kong_kong_latency_ms</code> next to <code>kong_upstream_latency_ms</code> settles the &quot;is it the gateway or the backend?&quot; argument in five seconds flat:</p>

<pre><code class="language-text"><span class="tok-comment"># PromQL (Grafana panels) — Per-route p50 / p95 / p99 across ALL Kong nodes</span>
<span class="tok-comment"># Always sum() _bucket counters by (le, route) BEFORE calling histogram_quantile()!</span>

<span class="tok-comment"># 1) Per-route total request latency p50, p95, p99 (5-minute sliding rate window)</span>
histogram_quantile(0.50, sum by (le, route) (rate(kong_request_latency_ms_bucket[5m])))
histogram_quantile(0.95, sum by (le, route) (rate(kong_request_latency_ms_bucket[5m])))
histogram_quantile(0.99, sum by (le, route) (rate(kong_request_latency_ms_bucket[5m])))

<span class="tok-comment"># 2) Blame split on a specific route: Kong overhead p95 vs. Upstream microservice p95</span>
histogram_quantile(0.95, sum by (le, route) (rate(kong_kong_latency_ms_bucket{route=&quot;bookings-route&quot;}[5m])))
histogram_quantile(0.95, sum by (le, route) (rate(kong_upstream_latency_ms_bucket{route=&quot;bookings-route&quot;}[5m])))</code></pre>

<p><strong>How does <code>histogram_quantile</code> actually estimate a number like <code>200.0 ms</code>?</strong> Prometheus never stores every individual request duration (that would require gigabytes of RAM). Instead, Kong increments cumulative counters called <strong>buckets</strong> (<code>le=&quot;50&quot;</code>, <code>le=&quot;100&quot;</code>, <code>le=&quot;150&quot;</code>, <code>le=&quot;250&quot;</code>, <code>le=&quot;+Inf&quot;</code>). To estimate p95 for 30 requests (rank = <code>0.95 × 30 = 28.5</code>), Prometheus finds the first bucket whose count reaches <code>28.5</code> (say <code>le=&quot;250&quot;</code> with count <code>30</code>, right above <code>le=&quot;150&quot;</code> with count <code>27</code>) and performs <strong>linear interpolation</strong> inside that bucket: <code>150 + (250 - 150) × (28.5 - 27) / (30 - 27) = 200.0 ms</code>. Keep two rules in mind: (1) <code>histogram_quantile</code> is always an <strong>estimate</strong> whose maximum error equals the width of the bucket where the quantile lands, and any quantile landing in <code>+Inf</code> gets clamped at the highest finite bucket; (2) Kong&#39;s built-in <code>prometheus</code> plugin uses a <strong>fixed, hardcoded bucket array</strong> (there is no option in <code>kong.yml</code> to change buckets — check the exact <code>le=</code> lines in <code>/metrics</code> on your <code>kong:3.9.5</code> container, and use <code>rate(_count[5m]) - ignoring(le) rate(_bucket{le=&quot;&lt;highest_finite&gt;&quot;}[5m])</code> — or wrap both sides in <code>sum by (route)(...)</code> — to count slow requests beyond the last finite bound). Designing custom bucket spacing only applies when you instrument your own gateway (like our Node.js mini-gateway in Demo 1) or backend service.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap 1 — averaging precomputed percentiles across Kong nodes (<code>avg(p95)</code>) OR plotting only one global gateway p95.</strong> You can NEVER average percentiles! Suppose Kong Node A handled 900 fast requests (p95 = 20 ms) while Kong Node B handled 100 slow requests during a partial deploy (p95 = 400 ms). Taking <code>avg(p95)</code> gives <code>210 ms</code> — mathematically meaningless! In PromQL, ALWAYS aggregate the raw cumulative <code>_bucket</code> rates across all gateway replicas first (<code>sum by (le, route) (rate(..._bucket[5m]))</code>) and run <code>histogram_quantile()</code> ONCE at the outer layer. And ALWAYS group by <code>route</code> (or <code>service</code>) so high-volume fast routes like <code>/health</code> or cached <code>GET /v1/rooms</code> never mask a dying <code>POST /v1/bookings</code> endpoint.</p></div>

<h3>3. Gateway error rates: separating <code>4xx</code>, <code>429</code>, and <code>5xx</code> (client fault vs. system outage)</h3>
<p>Imagine setting up an alert on LabFlow Gateway that pages your phone whenever &quot;non-200 HTTP responses exceed 5%&quot;. At 3 AM, a misconfigured scraper bot hammers <code>/v1/rooms</code> without an API key (getting <code>401</code>) and another client hits its rate limit (getting <code>429</code>). Your gateway did its job <strong>perfectly</strong> — protecting PostgreSQL from overload — yet your &quot;non-200 error rate&quot; jumps to <strong>51.5%</strong> (measured live in Demo 2!) and wakes you up for nothing!</p>
<p>At the API Gateway layer, you must NEVER lump all non-200 codes into a single error rate. With <code>status_code_metrics: true</code>, Kong exports <strong><code>kong_http_requests_total</code></strong> — a cumulative Counter tracking every HTTP response handled by Kong, labeled by <code>service</code>, <code>route</code>, and HTTP status <code>code</code>. Break those status codes into four operationally distinct groups:</p>

<table>
  <thead>
    <tr><th>Status Group</th><th>Examples at Gateway</th><th>Who Is Usually at Fault?</th><th>Dashboard &amp; Alert Strategy</th></tr>
  </thead>
  <tbody>
    <tr><td><strong><code>2xx</code> / <code>3xx</code></strong></td><td><code>200</code>, <code>201</code>, <code>204</code>, <code>304</code> (<code>Not Modified</code> — client sent conditional headers such as <code>If-None-Match</code> or <code>If-Modified-Since</code> and upstream confirmed nothing changed)</td><td>Healthy traffic.</td><td>Plot as success throughput (RPS). Note: Kong&#39;s <code>proxy-cache</code> plugin (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-4-2-cache">Lesson 4.2</a>) returns <code>200</code> with header <code>X-Cache-Status: Hit</code> on cache hits (not <code>304</code>), so cache-hit ratio cannot be read from <code>kong_http_requests_total{code}</code> — measure it via access logs recording <code>X-Cache-Status</code> (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-5-1-log">Lesson 5.1</a>).</td></tr>
    <tr><td><strong><code>429</code> (Rate Limited)</strong></td><td><code>429 Too Many Requests</code> from <code>rate-limiting</code> plugin</td><td>Noisy client, scraper, or partner exceeding plan quota (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-3-3-quota-goi">Lesson 3.3</a>).</td><td><strong>Separate panel!</strong> Do NOT count as a 5xx outage; alert only if an unexpected surge hits paying Pro partners.</td></tr>
    <tr><td><strong>Other <code>4xx</code></strong></td><td><code>400</code>, <code>401</code>, <code>403</code>, <code>404</code>, <code>413</code></td><td>Usually bad client input or expired token — <em>unless</em> a bad deploy broke auth or dropped a route (like <code>cuongthai.com</code>&#39;s <code>02/07/2026</code> 404 incident!).</td><td>Track separately by status code; watch for sudden vertical spikes right after a release.</td></tr>
    <tr><td><strong><code>5xx</code> (System Failure)</strong></td><td><code>500</code> (service crash), <code>502</code> (upstream dead), <code>503</code> (overloaded), <code>504</code> (upstream timeout)</td><td><strong>Your system!</strong> Split further into <strong>upstream-originated</strong> (<code>booking-service</code> returned <code>500</code>) vs. <strong>gateway-originated</strong> (Kong returned <code>502</code>/<code>504</code> because upstream refused connections or timed out).</td><td><strong>Primary Availability SLO metric!</strong> Page on-call when <code>5xx</code> ratio exceeds threshold (e.g., &gt; 1% for 3–5 minutes).</td></tr>
  </tbody>
</table>

<p>Using <code>kong_http_requests_total</code> across those four groups, look at how clean the PromQL queries become:</p>

<pre><code class="language-text"><span class="tok-comment"># 1) True Availability Error Rate: 5xx percentage per route (handles zero-error routes cleanly)</span>
100 * (
  (sum by (route) (rate(kong_http_requests_total{code=~&quot;5..&quot;}[5m])) or on(route) 0 * sum by (route) (rate(kong_http_requests_total[5m])))
  /
  clamp_min(sum by (route) (rate(kong_http_requests_total[5m])), 1e-9)
)

<span class="tok-comment"># 2) Dedicated Rate-Limit Rejection Rate (429 req/s per route — separate from 5xx!)</span>
sum by (route) (rate(kong_http_requests_total{code=&quot;429&quot;}[5m]))

<span class="tok-comment"># 3) Client Error Watch (4xx excluding 429) — catches sudden 401/404 regressions after deploy</span>
sum by (route, code) (rate(kong_http_requests_total{code=~&quot;4..&quot;, code!=&quot;429&quot;}[5m]))

<span class="tok-comment"># 4) Upstream Target Health Gauge (0 = unhealthy/down, 1 = healthy)</span>
<span class="tok-comment"># Emits data ONLY when upstream_health_metrics: true AND services use Kong upstreams with healthchecks (not a direct url:)</span>
kong_upstream_target_health{state=&quot;healthy&quot;}</code></pre>

<ul>
  <li><strong>Why <code>or on(route) 0 * sum by (route) (...)</code> in Query #1?</strong> When a healthy route has zero <code>5xx</code> errors, <code>kong_http_requests_total{code=~&quot;5..&quot;}</code> returns no series at all (showing &quot;No Data&quot; in Grafana). Multiplying the route&#39;s total request rate by <code>0</code> synthesizes a <code>0</code> series with the same <code>route</code> label so Grafana draws a clean <code>0%</code> line.</li>
  <li><strong>Why <code>clamp_min(..., 1e-9)</code> in Query #1?</strong> If a route temporarily receives zero traffic in the 5-minute window, dividing by <code>0</code> produces <code>NaN</code>; clamping the denominator to <code>1e-9</code> prevents division-by-zero gaps. (And for Query #4, remember that <code>kong_upstream_target_health</code> only has values when you declare Kong <code>upstreams</code> with health checks as in <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-1-2-upstream-lb">Lesson 1.2</a> and our <code>kong.yml</code> in Section 5.)</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap 2 — High-Cardinality Explosion via <code>per_consumer: true</code> or raw URL paths.</strong> Prometheus creates a brand-new time series for every unique combination of label values, and Kong&#39;s <code>prometheus</code> plugin defaults to <code>per_consumer: false</code> for a vital reason! If you have 20,000 students or mobile users, multiplying <code>20,000 consumers × 8 routes × 16 latency buckets × 3 histograms</code> generates <strong>millions of time series</strong>, breaking the two sides in different ways: (1) <strong>On Kong&#39;s side</strong>, <code>lua_shared_dict prometheus_metrics</code> has a <strong>fixed size</strong> (typically a few MiB by default, sized via <code>nginx_http_lua_shared_dict</code>), so Kong does <em>not</em> OOM — instead, once the dict fills up, Kong logs memory errors and <strong>drops new series</strong>, leaving your dashboards missing metrics! (2) <strong>On Prometheus&#39;s side</strong> (and in custom Node/Spring gateways that store metric maps in unbounded heap, like Demo 3), RAM balloons continuously, scrapes slow down, or the OS kills the process with <strong>OOM (Out of Memory — <code>exit 137</code>, i.e., <code>128 + 9</code> from <code>SIGKILL</code>)</strong>. Even worse in custom gateways: labeling metrics by raw URL (<code>/v1/bookings/1001</code>, <code>/v1/bookings/1002</code>) or unmatched <code>404</code> paths lets any random bot scanning <code>/wp-login-1..100000</code> OOM-crash your gateway! Demo 3 measures this explosion live: just 230 requests jump from <strong>2 series (135 bytes)</strong> with route templates to <strong>230 series (115× more series), 14,711-byte payload (~109× larger)!</strong></p></div>

<h3>4. Designing a Grafana RED Dashboard for your API Gateway (readable in 30 seconds)</h3>
<p>A common beginner mistake in Grafana is dumping 40 flashy gauges onto one messy page where nobody can tell whether the system is healthy or on fire. Production SRE teams organize gateway dashboards around the <strong>RED method</strong> (<strong>R</strong>ate = requests/sec, <strong>E</strong>rrors = error ratio, <strong>D</strong>uration = latency percentiles), arranged strictly from high-level executive health at the top down to root-cause diagnostics at the bottom (<a href="/courses/observability-monitoring/learn?lessonSlug=obs-4-5-thu-thap-cai-gi">Observability 4.5 — Which metrics to collect</a>):</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Row 1 — Golden Strip (5-sec health check)</span><span class="lz-v">Big stat tiles: <strong>Total RPS</strong>, <strong>Global 5xx %</strong> (green &lt; 0.5%, red &gt; 1%), <strong>Global p95</strong>, <strong>Active Connections</strong> (<code>kong_nginx_connections_total</code>), and <strong>Unhealthy Upstream Targets</strong> (<code>kong_upstream_target_health</code> — requires Kong <code>upstreams</code> with health checks).</span></div>
  <div class="lz-layer"><span class="lz-k">Row 2 — Per-Route RED Breakdown</span><span class="lz-v">Four side-by-side time-series charts grouped by <code>route</code>: <strong>RPS by route</strong>, <strong>5xx % by route</strong>, <strong>429 &amp; 4xx spikes by route</strong>, and <strong>p50 / p95 / p99 latency by route</strong>. Immediately isolates <em>which</em> API endpoint is hurt.</span></div>
  <div class="lz-layer"><span class="lz-k">Row 3 — Blame Split (Gateway vs. Upstream)</span><span class="lz-v">Compares <strong><code>kong_kong_latency_ms</code> p95</strong> vs. <strong><code>kong_upstream_latency_ms</code> p95</strong> per route, plus ingress/egress bandwidth (<code>kong_bandwidth_bytes</code>) to spot huge unpaginated JSON responses.</span></div>
  <div class="lz-layer"><span class="lz-k">Row 4 — Kong Runtime &amp; Dependencies</span><span class="lz-v">Kong worker Lua VM memory (<code>kong_memory_workers_lua_vms_bytes</code>) and shared dict usage (<code>kong_memory_lua_shared_dict_bytes</code> — alerts you before <code>prometheus_metrics</code> fills up and drops series!). For Redis rate-limit clusters (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-3-2-redis-cum">Lesson 3.2</a>), note that Kong OSS&#39;s <code>prometheus</code> plugin does <em>not</em> export Redis metrics directly: deploy a separate <code>redis_exporter</code> for Prometheus, or watch <code>kong_kong_latency_ms</code> as an indirect indicator of Redis slowness.</span></div>
</div>

<h4>Back-of-the-envelope cardinality math (verify it yourself!)</h4>
<p>Before enabling any new label on your gateway metrics, multiply the cardinalities on a napkin:</p>
<ul>
  <li><strong>Healthy baseline (LabFlow Gateway, <code>per_consumer: false</code>):</strong> Assume <code>8 routes</code>, <code>6 common status codes</code>, <code>16 latency buckets</code> (a simple round example — check the exact count of fixed <code>le=</code> lines in Kong&#39;s <code>/metrics</code>), <code>3 latency histograms</code> (request/kong/upstream), and <code>2 Kong replicas</code>. Status counters ≈ <code>8 × 6 × 2 = 96</code> series. Latency histograms ≈ <code>8 × 16 × 3 × 2 = 768</code> series (plus <code>_sum</code>/<code>_count</code>). Total is roughly <strong>~960 active time series</strong> — tiny, fitting easily inside Kong&#39;s fixed shared dict and costing only a few megabytes of RAM in Prometheus!</li>
  <li><strong>Accidental explosion (<code>per_consumer: true</code> on a B2C app with 20,000 users):</strong> Multiply those same histograms by <code>20,000</code> consumers → <code>20,000 × 8 × 16 × 3 = 7,680,000</code> series per node! Note where the RAM blow-up actually happens: on <strong>Kong</strong>, its fixed-size <code>lua_shared_dict prometheus_metrics</code> hits its ceiling far earlier and starts dropping new series; on <strong>Prometheus</strong> (or a custom Node/Spring gateway holding unbounded maps in heap, like Demo 3), even a rough estimate of a few KB per active series balloons 7.68 million series into <strong>tens of gigabytes of RAM</strong> — crushing a 6 GB VPS like <code>cuongthai.com</code> in minutes! Try recalculating with your own SWP391/LabFlow numbers (for example, 15 routes and 3 plan tiers instead of individual users): using a bounded label like <code>plan=&quot;free|pro|enterprise&quot;</code> only multiplies series by <strong>3×</strong>, keeping both Kong and Prometheus completely safe!</li>
</ul>

<h3>5. Hands-on step-by-step: running a Prometheus-instrumented mini-gateway in Node.js + Kong 3.9 OSS config</h3>
<p>First, we run <strong>three real executable demos</strong> in Node.js 22+ on <code>127.0.0.1</code> (using the course&#39;s port range <code>21431–21441</code>, zero external packages). Every <code>.out</code> block below is copied verbatim from running these scripts on the authoring machine (macOS arm64, <strong>Node v26.8.1</strong> — millisecond timings are from a single run and will vary on your machine). Second, we show the exact equivalent <strong>Kong 3.9 OSS + Prometheus + Grafana</strong> declarative setup for you to run locally with Docker.</p>

<h4>Demo 1 — Real Prometheus <code>/metrics</code> exposition, per-route p50/p95/p99 interpolation, and Kong vs. Upstream split</h4>
<p><code>chay/api-gateway-5-2-metrics/01-gateway-prometheus-histogram-va-phan-vi.mjs</code> launches <code>rooms-service</code> (<code>:21431</code>, fast ~12 ms), <code>booking-service</code> (<code>:21432</code>, mostly ~32 ms with every 8th request hitting a ~240 ms slow DB tail), a mini-gateway proxy (<code>:21433</code>, plus a <code>slow-plugin-route</code> simulating 115 ms of slow gateway plugin overhead), and a separate internal status server (<code>:21434</code>) serving <code>/metrics</code> in real Prometheus text format:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Excerpt from chay/api-gateway-5-2-metrics/01-gateway-prometheus-histogram-va-phan-vi.mjs</span>
<span class="tok-comment">// Update cumulative buckets in RAM (microseconds) and compute Prometheus linear-interpolated quantile</span>
observeHistogram(name, labels, valueMs, buckets = LATENCY_BUCKETS) {
  <span class="tok-comment">// ... initialize bucket array if missing ...</span>
  for (const b of h.buckets) {
    if (valueMs &lt;= b.le) b.count += 1;
  }
  h.infCount += 1;
  h.sum += valueMs;
  h.count += 1;
}

function histogramQuantile(q, bucketCounts, totalCount) {
  if (totalCount === 0) return 0;
  const rank = q * totalCount;
  let prevBound = 0, prevCount = 0;
  for (const { le, count } of bucketCounts) {
    if (count &gt;= rank) {
      if (le === Infinity) return prevBound;
      const inBucket = count - prevCount;
      if (inBucket &lt;= 0) return le;
      return prevBound + (le - prevBound) * ((rank - prevCount) / inBucket);
    }
    prevBound = le;
    prevCount = count;
  }
  return prevBound;
}</code></pre>

<p>Run <code>node chay/api-gateway-5-2-metrics/01-gateway-prometheus-histogram-va-phan-vi.mjs</code> — real output:</p>
<div class="out">=== 1) BAN LUU LUONG THAT QUA GATEWAY MINI (100 request) ===
Da gui xong: rooms-route=60, bookings-route=30, slow-plugin-route=10 (tong 100 request HTTP 200)

=== 2) TRICH DOAN PROMETHEUS TEXT EXPOSITION TU :21434/metrics ===
# HELP kong_http_requests_total HTTP status codes per service/route in mini-gateway
# TYPE kong_http_requests_total counter
kong_http_requests_total{service=&quot;rooms-service&quot;,route=&quot;rooms-route&quot;,code=&quot;200&quot;} 60
kong_http_requests_total{service=&quot;booking-service&quot;,route=&quot;bookings-route&quot;,code=&quot;200&quot;} 30
kong_http_requests_total{service=&quot;rooms-service&quot;,route=&quot;slow-plugin-route&quot;,code=&quot;200&quot;} 10
# HELP kong_request_latency_ms Total time spent serving a request in ms
# TYPE kong_request_latency_ms histogram
kong_request_latency_ms_bucket{service=&quot;booking-service&quot;,route=&quot;bookings-route&quot;,le=&quot;5&quot;} 0
kong_request_latency_ms_bucket{service=&quot;booking-service&quot;,route=&quot;bookings-route&quot;,le=&quot;10&quot;} 0
kong_request_latency_ms_bucket{service=&quot;booking-service&quot;,route=&quot;bookings-route&quot;,le=&quot;25&quot;} 0
kong_request_latency_ms_bucket{service=&quot;booking-service&quot;,route=&quot;bookings-route&quot;,le=&quot;50&quot;} 27
kong_request_latency_ms_bucket{service=&quot;booking-service&quot;,route=&quot;bookings-route&quot;,le=&quot;100&quot;} 27
kong_request_latency_ms_bucket{service=&quot;booking-service&quot;,route=&quot;bookings-route&quot;,le=&quot;150&quot;} 27
kong_request_latency_ms_bucket{service=&quot;booking-service&quot;,route=&quot;bookings-route&quot;,le=&quot;250&quot;} 30
kong_request_latency_ms_bucket{service=&quot;booking-service&quot;,route=&quot;bookings-route&quot;,le=&quot;500&quot;} 30
kong_request_latency_ms_bucket{service=&quot;booking-service&quot;,route=&quot;bookings-route&quot;,le=&quot;1000&quot;} 30
kong_request_latency_ms_bucket{service=&quot;booking-service&quot;,route=&quot;bookings-route&quot;,le=&quot;+Inf&quot;} 30
kong_request_latency_ms_sum{service=&quot;booking-service&quot;,route=&quot;bookings-route&quot;} 1673.3

=== 3) SO SANH DO TRE TOAN CUC (CHE GIAU SU CO) VS TUNG ROUTE ===
TOAN GATEWAY (gop)   | n=100 | avg= 39.3ms | p50= 22.5ms | p95=140.0ms | p99=216.7ms
rooms-route          | n= 60 | avg= 15.6ms | p50= 17.5ms | p95= 24.3ms | p99= 24.9ms
bookings-route       | n= 30 | avg= 55.8ms | p50= 38.9ms | p95=200.0ms | p99=240.0ms
slow-plugin-route    | n= 10 | avg=132.1ms | p50=125.0ms | p95=147.5ms | p99=149.5ms

=== 4) TACH DO TRE KONG VS UPSTREAM (p95) DE KHOANH VUNG ===
rooms-route        | kong_p95=  4.8ms | upstream_p95= 24.3ms -&gt; KHOE MANH
bookings-route     | kong_p95=  4.8ms | upstream_p95=200.0ms -&gt; UPSTREAM CHAM (duoi cham booking-service)
slow-plugin-route  | kong_p95=147.5ms | upstream_p95= 24.3ms -&gt; GATEWAY CHAM (plugin / Redis)</div>

<p>Study Sections 3 and 4 of that output closely! First, notice how <code>bookings-route</code> has an innocent-looking average of <strong><code>55.8 ms</code></strong> and median p50 of <strong><code>38.9 ms</code></strong> — yet its p95 is <strong><code>200.0 ms</code></strong> and p99 is <strong><code>240.0 ms</code></strong>! Second, look at Section 4: <code>bookings-route</code> shows <code>kong_p95 = 4.8 ms</code> vs. <code>upstream_p95 = 200.0 ms</code> (immediately pointing to <code>booking-service</code>), whereas <code>slow-plugin-route</code> flips completely to <code>kong_p95 = 147.5 ms</code> vs. <code>upstream_p95 = 24.3 ms</code> (proving the bottleneck lives inside a gateway plugin or Redis call!).</p>

<h4>Demo 2 — Separating <code>4xx</code>, <code>429</code>, and <code>5xx</code> (and <code>source=&quot;kong&quot;</code> vs. <code>source=&quot;service&quot;</code>)</h4>
<p><code>chay/api-gateway-5-2-metrics/02-ti-le-loi-4xx-429-5xx-va-co-lap-su-co.mjs</code> fires mixed traffic across three routes: healthy <code>rooms-route</code> (hit by a noisy bot triggering <code>429</code> and bad keys triggering <code>401</code>), flaky <code>bookings-route</code> (returning internal upstream <code>500</code>), and dead <code>notify-route</code> (port <code>21437</code> stopped so the gateway returns <code>502</code>):</p>

<pre><code class="language-javascript"><span class="tok-comment">// Excerpt from chay/api-gateway-5-2-metrics/02-ti-le-loi-4xx-429-5xx-va-co-lap-su-co.mjs</span>
<span class="tok-comment">// Distinguish Kong-originated errors (401/429/502) from upstream service errors (200/500)</span>
try {
  const up = await fetch(&#96;http://&#36;{HOST}:&#36;{matched.port}&#36;{req.url}&#96;);
  const body = await up.text();
  incMetric(matched.service, matched.route, up.status, &#39;service&#39;);
  res.writeHead(up.status, { &#39;content-type&#39;: &#39;application/json&#39; });
  res.end(body);
} catch {
  incMetric(matched.service, matched.route, 502, &#39;kong&#39;);
  res.writeHead(502, { &#39;content-type&#39;: &#39;application/json&#39; });
  res.end(JSON.stringify({ message: &#39;Bad Gateway: upstream unreachable&#39; }));
}</code></pre>

<p>Run <code>node chay/api-gateway-5-2-metrics/02-ti-le-loi-4xx-429-5xx-va-co-lap-su-co.mjs</code> — real output:</p>
<div class="out">=== 1) DONG CHI SO kong_http_requests_total THEO ROUTE &amp; NGUON LOI ===
kong_http_requests_total{service=&quot;booking-service&quot;,route=&quot;bookings-route&quot;,code=&quot;200&quot;,source=&quot;service&quot;} 17
kong_http_requests_total{service=&quot;booking-service&quot;,route=&quot;bookings-route&quot;,code=&quot;500&quot;,source=&quot;service&quot;} 3
kong_http_requests_total{service=&quot;notify-service&quot;,route=&quot;notify-route&quot;,code=&quot;502&quot;,source=&quot;kong&quot;} 6
kong_http_requests_total{service=&quot;rooms-service&quot;,route=&quot;rooms-route&quot;,code=&quot;200&quot;,source=&quot;service&quot;} 16
kong_http_requests_total{service=&quot;rooms-service&quot;,route=&quot;rooms-route&quot;,code=&quot;401&quot;,source=&quot;kong&quot;} 5
kong_http_requests_total{service=&quot;rooms-service&quot;,route=&quot;rooms-route&quot;,code=&quot;429&quot;,source=&quot;kong&quot;} 12

=== 2) BANG PHAN TICH TI LE LOI: CACH TINH NGAY THO VS CACH TINH CHUAN SRE ===
rooms-route     | n=33 | gop_non200= 51.5% | 401/4xx= 15.2% | 429= 36.4% | 5xx_SLO=  0.0% -&gt; KHONG BAO DONG (chi chan bot 429 &amp; sai key 401)
bookings-route  | n=20 | gop_non200= 15.0% | 401/4xx=  0.0% | 429=  0.0% | 5xx_SLO= 15.0% -&gt; BAO DONG: Loi 500 ben trong booking-service!
notify-route    | n= 6 | gop_non200=100.0% | 401/4xx=  0.0% | 429=  0.0% | 5xx_SLO=100.0% -&gt; BAO DONG KHAN: Upstream chet (502 tu Kong)!</div>

<p>Look at <code>rooms-route</code>: a naive &quot;all non-200&quot; metric screams <strong><code>51.5%</code> errors</strong> when <code>rooms-service</code> is 100% healthy! Separating <code>429</code> (<code>36.4%</code>) and <code>401</code> (<code>15.2%</code>) leaves <code>5xx_SLO = 0.0%</code> (zero false pager alerts), while cleanly isolating the two real failures: <code>bookings-route</code> (<code>15.0%</code> internal <code>500</code> from <code>source=&quot;service&quot;</code>) and <code>notify-route</code> (<code>100.0%</code> <code>502</code> from <code>source=&quot;kong&quot;</code> because the upstream container is dead).</p>

<h4>Demo 3 — Measuring Cardinality Explosion live + Isolating <code>/metrics</code> off the public proxy port</h4>
<p><code>chay/api-gateway-5-2-metrics/03-bay-bung-no-nhan-cardinality-va-bao-ve-metrics.mjs</code> sends 200 requests to <code>/v1/bookings/1001..1200</code> across 50 consumers plus 30 bot-scan <code>404</code> URLs, comparing route-template labeling vs. <code>per_consumer</code> vs. raw URL paths, and verifies that <code>/metrics</code> returns <code>404</code> on public proxy port <code>:21440</code> while responding <code>200</code> on internal status port <code>:21441</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Excerpt from chay/api-gateway-5-2-metrics/03-bay-bung-no-nhan-cardinality-va-bao-ve-metrics.mjs</span>
<span class="tok-comment">// Record identical traffic under 3 labeling strategies to measure series count &amp; scrape size</span>
const isBookingDetail = /^&#92;/v1&#92;/bookings&#92;/&#92;d+$/.test(req.url);
const routeTemplate = isBookingDetail ? &#39;bookings-detail-route&#39; : &#39;unmatched-route&#39;;

inc(safeByRoute, &#96;kong_http_requests_total{route=&quot;&#36;{routeTemplate}&quot;,code=&quot;&#36;{code}&quot;}&#96;);
inc(perConsumer, &#96;kong_http_requests_total{route=&quot;&#36;{routeTemplate}&quot;,consumer=&quot;&#36;{consumer}&quot;,code=&quot;&#36;{code}&quot;}&#96;);
inc(rawUrlDanger, &#96;kong_http_requests_total{path=&quot;&#36;{req.url}&quot;,code=&quot;&#36;{code}&quot;}&#96;);</code></pre>

<p>Run <code>node chay/api-gateway-5-2-metrics/03-bay-bung-no-nhan-cardinality-va-bao-ve-metrics.mjs</code> — real output:</p>
<div class="out">=== 1) GUI 200 REQUEST (50 CONSUMER KHAC NHAU, 200 BOOKING ID + 30 URL 404 QUET BOT) ===

=== 2) SO SANH SO CHUOI THOI GIAN (TIME SERIES) &amp; KICH THUOC /metrics ===
1. Chuan (theo route template)           | series=   2 (x  1) | payload=   135 bytes (x  1)
2. Bat per_consumer (50 user + 30 bot)   | series=  80 (x 40) | payload=  6962 bytes (x 52)
3. Nguy hiem (nhan bang URL tho)         | series= 230 (x115) | payload= 14711 bytes (x109)

=== 3) KIEM TRA CO LAP CONG /metrics (CONG KHAI VS NOI BO) ===
Cong proxy cong khai (:21440/metrics) -&gt; HTTP 404 ({&quot;message&quot;:&quot;no Route matched with those values&quot;})
Cong status noi bo   (:21441/metrics) -&gt; HTTP 200
# TYPE kong_http_requests_total counter
kong_http_requests_total{route=&quot;bookings-detail-route&quot;,code=&quot;200&quot;} 200
kong_http_requests_total{route=&quot;unmatched-route&quot;,code=&quot;404&quot;} 30</div>

<p>Just 230 requests already multiply time series by <strong>40×</strong> (payload <strong>~52×</strong>) with <code>per_consumer</code> and <strong>115×</strong> (payload <strong>~109×</strong>) with raw URLs — and unlike the route-template counter (which stays permanently locked at <strong>2 series</strong> even after 10 million bookings!), raw URLs keep growing forever in Prometheus or a custom gateway&#39;s heap until RAM runs out!</p>

<h4>How to configure the exact same stack in Kong 3.9 OSS + Prometheus + Grafana (Docker Compose)</h4>
<p><em>(Note: the authoring machine does not have Docker, Kong, Prometheus, or Grafana installed, so the declarative configs and <code>curl</code> commands below were NOT executed here and carry no <code>.out</code> block; the equivalent runtime behavior was verified live in Demos 1–3 above. Always check the official Kong Gateway documentation if you run a newer version than <code>kong:3.9</code>.)</em></p>

<p><strong>1) Declarative DB-less <code>kong.yml</code> (<code>_format_version: &quot;3.0&quot;</code>) with <code>upstreams</code> + active health checks, <code>key-auth</code>, and the open-source <code>prometheus</code> plugin:</strong></p>
<pre><code class="language-yaml"><span class="tok-comment"># kong.yml (DB-less for kong:3.9 OSS — not executed on authoring machine; requires Docker)</span>
_format_version: &quot;3.0&quot;
_transform: true

consumers:
  - username: labflow-web
    keyauth_credentials:
      - key: demo-key-web

<span class="tok-comment"># Declare upstreams with active healthchecks so kong_upstream_target_health emits live values</span>
upstreams:
  - name: rooms-upstream
    healthchecks:
      active:
        type: http
        http_path: &quot;/&quot;
        healthy:
          interval: 5
          successes: 1
        unhealthy:
          interval: 5
          http_failures: 2
          timeouts: 2
    targets:
      - target: rooms-service:8080
        weight: 100

  - name: bookings-upstream
    healthchecks:
      active:
        type: http
        http_path: &quot;/&quot;
        healthy:
          interval: 5
          successes: 1
        unhealthy:
          interval: 5
          http_failures: 2
          timeouts: 2
    targets:
      - target: booking-service:8080
        weight: 100

services:
  - name: rooms-service
    protocol: http
    host: rooms-upstream           <span class="tok-comment"># Points to upstream above; real container port (:8080) comes from targets</span>
    port: 80
    routes:
      - name: rooms-route
        paths: [&quot;/v1/rooms&quot;]
        strip_path: false

  - name: booking-service
    protocol: http
    host: bookings-upstream
    port: 80
    routes:
      - name: bookings-route
        paths: [&quot;/v1/bookings&quot;]
        strip_path: false

plugins:
  <span class="tok-comment"># Validate x-api-key on proxy routes (:8000); does NOT block Status API (:8100/metrics)</span>
  - name: key-auth
    config:
      key_names: [&quot;x-api-key&quot;]

  <span class="tok-comment"># Enable open-source prometheus plugin globally (buckets are fixed in plugin code)</span>
  - name: prometheus
    config:
      per_consumer: false          <span class="tok-comment"># DEFAULT false — prevents cardinality explosion!</span>
      status_code_metrics: true    <span class="tok-comment"># Exports kong_http_requests_total by service/route/code</span>
      latency_metrics: true        <span class="tok-comment"># Exports 3 histograms: request, kong, upstream (in ms)</span>
      bandwidth_metrics: true      <span class="tok-comment"># Exports kong_bandwidth_bytes (ingress / egress)</span>
      upstream_health_metrics: true <span class="tok-comment"># Exports kong_upstream_target_health (0/1) for declared upstreams</span></code></pre>

<p><strong>2) <code>prometheus.yml</code> scraping Kong&#39;s dedicated internal Status API (<code>:8100/metrics</code>):</strong></p>
<pre><code class="language-yaml"><span class="tok-comment"># prometheus.yml (not executed on authoring machine — requires Docker + prom/prometheus)</span>
global:
  scrape_interval: 15s
  evaluation_interval: 15s

scrape_configs:
  - job_name: &quot;kong-gateway&quot;
    metrics_path: /metrics
    static_configs:
      - targets: [&quot;kong:8100&quot;]  <span class="tok-comment"># Scrape internal Status API on Docker network; NEVER publish :8100 publicly!</span></code></pre>

<p><strong>3) <code>docker-compose.yml</code> wiring two mock upstream echo containers (<code>rooms-service</code>, <code>booking-service</code>), <code>kong:3.9</code>, Prometheus, and Grafana on a private Docker network:</strong></p>
<pre><code class="language-yaml"><span class="tok-comment"># docker-compose.yml (not executed on authoring machine — requires Docker)</span>
services:
  rooms-service:
    image: mendhak/http-https-echo       <span class="tok-comment"># Listens on HTTP :8080 inside labflow-net; replies 200 JSON for any path</span>
    networks: [labflow-net]

  booking-service:
    image: mendhak/http-https-echo       <span class="tok-comment"># Listens on HTTP :8080 inside labflow-net; replies 200 JSON for any path</span>
    networks: [labflow-net]

  kong:
    image: kong:3.9
    depends_on: [rooms-service, booking-service]
    environment:
      KONG_DATABASE: &quot;off&quot;
      KONG_DECLARATIVE_CONFIG: /etc/kong/kong.yml
      KONG_ADMIN_LISTEN: 127.0.0.1:8001   <span class="tok-comment"># Lock Admin API to loopback only</span>
      KONG_STATUS_LISTEN: 0.0.0.0:8100    <span class="tok-comment"># Listen on internal Docker network; DO NOT publish port 8100 to host!</span>
    volumes:
      - ./kong.yml:/etc/kong/kong.yml:ro
    ports:
      - &quot;127.0.0.1:8000:8000&quot;             <span class="tok-comment"># Only the proxy port, localhost only on your dev machine</span>
    networks: [labflow-net]

  prometheus:
    image: prom/prometheus:latest
    volumes:
      - ./prometheus.yml:/etc/prometheus/prometheus.yml:ro
    ports:
      - &quot;127.0.0.1:9090:9090&quot;             <span class="tok-comment"># Localhost access only on dev machine</span>
    networks: [labflow-net]

  grafana:
    image: grafana/grafana:latest
    ports:
      - &quot;127.0.0.1:3000:3000&quot;             <span class="tok-comment"># Add data source http://prometheus:9090 in Grafana UI</span>
    networks: [labflow-net]

networks:
  labflow-net:
    driver: bridge</code></pre>

<p><strong>4) Generating traffic and verifying <code>/metrics</code> locally (always assign sample keys to shell variables first):</strong></p>
<pre><code class="language-bash"><span class="tok-comment"># Assign sample key to a shell variable before calling curl (not executed on authoring machine)</span>
KEY_WEB=demo-key-web

<span class="tok-comment"># 1) Send authenticated traffic through proxy port :8000 (try omitting -H to verify 401 from key-auth!)</span>
curl -s -o /dev/null -w &quot;%{http_code}&#92;n&quot; -H &quot;x-api-key: $KEY_WEB&quot; http://127.0.0.1:8000/v1/rooms
curl -s -o /dev/null -w &quot;%{http_code}&#92;n&quot; -H &quot;x-api-key: $KEY_WEB&quot; http://127.0.0.1:8000/v1/bookings

<span class="tok-comment"># 2) Confirm public proxy port :8000 does NOT expose /metrics (must return 404)</span>
curl -i http://127.0.0.1:8000/metrics

<span class="tok-comment"># 3) Inspect Prometheus text output from Status API inside the Kong container (:8100/metrics)</span>
docker compose exec kong curl -s http://127.0.0.1:8100/metrics | grep -E &quot;kong_(http_requests_total|request_latency_ms_bucket|kong_latency_ms_bucket|upstream_latency_ms_bucket|upstream_target_health)&quot; | head -n 30</code></pre>

<p><strong>What you WILL see on your machine:</strong> Because <code>rooms-service</code> and <code>booking-service</code> run <code>mendhak/http-https-echo</code> on port <code>8080</code> inside <code>labflow-net</code> and <code>key-auth</code> validates <code>x-api-key</code>, Command 1 prints <code>200</code> for both routes (and omitting <code>-H &quot;x-api-key: $KEY_WEB&quot;</code> returns <code>401</code>). Command 2 returns <strong><code>HTTP 404</code></strong> (<code>no Route matched with those values</code>), proving external callers cannot scrape your metrics. Command 3 prints Prometheus exposition lines matching Demo 1 — <code>kong_http_requests_total</code> counters per <code>service</code>/<code>route</code>/<code>code</code>, Kong&#39;s fixed <code>_bucket{le=&quot;...&quot;}</code> lines (inspect those exact <code>le=</code> bounds on your <code>kong:3.9</code> container!), and <code>kong_upstream_target_health</code> = <code>1</code> for <code>rooms-upstream</code> and <code>bookings-upstream</code> — which immediately appear in Prometheus (<code>http://127.0.0.1:9090</code>) and can be graphed in Grafana (<code>http://127.0.0.1:3000</code>, or by importing Kong&#39;s official Grafana dashboard and trimming it down to the 4 RED rows above).</p>

<h3>6. Attacker&#39;s perspective, real incidents, and hardening your telemetry</h3>
<p>Telemetry endpoints look harmless — &quot;it&#39;s just numbers, not user data!&quot; — until you see how attackers exploit misconfigured metrics:</p>
<ul>
  <li><strong>Reconnaissance through an exposed <code>/metrics</code> endpoint (OWASP API8:2023 Security Misconfiguration):</strong> If someone carelessly proxies <code>/metrics</code> on public port <code>:8000</code> or binds Kong&#39;s Status/Admin port to <code>0.0.0.0</code> on a cloud VPS without a firewall, anyone on the Internet can <code>curl</code> it and read your entire internal blueprint: every microservice name (<code>billing-internal</code>, <code>admin-export</code>), every route, exact peak traffic hours (ideal timing for a DDoS), upstream health status, and — if <code>per_consumer: true</code> was left on — a full list of active partner usernames!</li>
  <li><strong>Cardinality Bomb / Metrics DoS:</strong> When a custom gateway (Node.js/Spring) or poorly configured exporter puts raw URLs, query strings, or <code>User-Agent</code> headers into Prometheus labels, an attacker needs no exploit at all — just a script firing 100,000 requests to random <code>404</code> paths (<code>/scan-1</code>..<code>/scan-100000</code>). On a custom gateway or Prometheus, every request allocates new label series in memory until the OS OOM killer terminates the process (<code>exit 137</code>). On Kong itself, the fixed-size <code>lua_shared_dict prometheus_metrics</code> fills up and starts dropping new metrics instead of OOMing Kong, blinding your dashboards! And on a 6 GB RAM VPS hosting PostgreSQL and Redis alongside Prometheus or a custom gateway (like <code>cuongthai.com</code>), one runaway metrics process threatens the entire server!</li>
  <li><strong>Configuration blast radius &amp; out-of-band visibility (Meta 04/10/2021 lesson):</strong> According to <a href="https://engineering.fb.com/2021/10/05/networking-traffic/outage-details/" target="_blank" rel="noopener">Meta Engineering&#39;s official outage postmortem</a>, a central network configuration mistake cut connectivity across the backbone and withdrew BGP routes. The operational lesson for gateway metrics is twofold: first, validate every plugin/scrape config change on staging before rolling it out globally; second, never rely <em>only</em> on internal Prometheus charts sitting behind the exact same gateway — pair internal Kong metrics with an external synthetic uptime probe checking your public URL from outside!</li>
</ul>

<div class="callout danger"><p><strong>The &quot;Blind Kong + OOM Prometheus&quot; Double-Hit:</strong> You turn on <code>per_consumer: true</code> (or raw-path labels on a custom gateway) right before a campus registration spike. Halfway through the rush, two failures strike together: on <strong>Kong&#39;s side</strong>, its fixed-size <code>lua_shared_dict prometheus_metrics</code> fills up, logs memory errors, and silently drops new series so dashboards show missing numbers; on <strong>Prometheus&#39;s side</strong> (or a custom gateway&#39;s unbounded heap), ingesting millions of series bloats RAM until scrapes time out or the process dies with OOM (<code>exit 137</code>) — leaving Grafana blank right at the exact minute <code>booking-service</code> starts throwing <code>500</code>s! <strong>Iron rule:</strong> keep gateway metric labels strictly bounded (<code>service</code>, <code>route</code>, <code>code</code>, <code>source</code>) so your monitoring stays lightest and sharpest when traffic is heaviest.</p></div>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Isolate <code>/metrics</code> on an internal Status port</div><div class="lz-nsub">Expose <code>/metrics</code> only on <code>KONG_STATUS_LISTEN</code> (e.g., <code>:8100</code>) inside a private VPC/Docker network — never on public <code>:8000</code> and never via an internet-exposed Admin API <code>:8001</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Cap label cardinality ruthlessly</div><div class="lz-nsub">Keep <code>per_consumer: false</code>, label by matched route template (never raw URL or IP), and fold unmatched <code>404</code> scans into a single constant bucket.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Separate <code>5xx</code> SLOs from <code>429</code> &amp; <code>4xx</code></div><div class="lz-nsub">Track <code>429</code> rate limits on their own chart so blocking abusive bots never triggers false availability pages, and split <code>kong</code> vs. <code>upstream</code> latency p95.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Monitor the metrics pipeline itself</div><div class="lz-nsub">Watch <code>up{job=&quot;kong-gateway&quot;}</code>, scrape duration, and <code>kong_memory_lua_shared_dict_bytes</code> so you notice missing scrapes or a fixed-size shared dict filling up (about to drop series) before an outage.</div></div></div>
</div>

<h3>How companies do this in production</h3>
<ul>
  <li><strong>Version <code>kong.yml</code>, <code>prometheus.yml</code>, and Grafana dashboard JSON in Git with mandatory PR review:</strong> Dashboards and scrape configs are treated as code (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-1-3-khai-bao">Lesson 1.3</a>). Reviewers specifically check that <code>per_consumer</code> stays <code>false</code>, new routes use bounded templates, and PromQL queries aggregate <code>_bucket</code> rates with <code>sum by (le, route)</code> before calling <code>histogram_quantile()</code>.</li>
  <li><strong>Verify scrape performance and cardinality on staging before production:</strong> Before shipping a new route or plugin, staging runs a synthetic burst including unmatched <code>404</code> paths and verifies both total active time series count and scrape latency remain flat.</li>
  <li><strong>Lock down Admin API and internal telemetry ports:</strong> Kong&#39;s Admin API (<code>:8001</code>) never faces the Internet (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-8-3-bao-mat-admin">Lesson 8.3</a>); Status API (<code>:8100/metrics</code>), Prometheus (<code>:9090</code>), and Grafana (<code>:3000</code>) sit behind private networks / VPN / SSO RBAC. Each API client still receives its own revocable, time-bounded key or token — and teams analyze per-client usage via access logs (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-5-1-log">Lesson 5.1</a>) or bounded tier labels (<code>plan=&quot;free|pro&quot;</code>) rather than unbounded consumer IDs in Prometheus.</li>
  <li><strong>Watch per-route p95/p99 and 5xx ratios continuously — and tie them directly to canary rollbacks:</strong> During a canary release (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-6-2-canary">Lesson 6.2</a>), teams write explicit numeric rollback gates beforehand — for example, <em>&quot;if canary <code>5xx</code> ratio exceeds 1% or <code>upstream</code> p95 climbs more than 30% above baseline for 3 consecutive minutes, shift weight back to 0% immediately.&quot;</em></li>
</ul>

<h3>What interviewers will ask</h3>
<ol>
  <li><strong>[Intern / Fresher] &quot;Why do we measure p95 and p99 latency per route on an API Gateway instead of just looking at the gateway&#39;s average response time?&quot;</strong><br>
    <em>Model answer:</em> Average latency hides tail spikes — if 95% of requests take 20 ms and 5% take 500 ms, the average looks fine (~44 ms) while 1 in 20 users suffers half-second stalls. And a global metric across the whole gateway lets high-volume fast routes (like cached <code>GET /v1/rooms</code>) drown out slow critical routes (like <code>POST /v1/bookings</code>). Per-route p95/p99 exposes the exact endpoint hurting real users.<br>
    <em>Follow-up &quot;why&quot;:</em> &quot;Why not just monitor p100 (maximum latency)?&quot; — Because a single freak network packet retransmission or GC pause out of a million requests pegs p100 to 10 seconds every hour, creating useless noise; p95 and p99 capture systemic slow tails without overreacting to one outlier.<br>
    <em>Common mistake:</em> Saying &quot;p95 means the average of the slowest 5% of requests&quot; — wrong! p95 is the threshold value below which 95% of requests fall.</li>
  <li><strong>[1–2 Years Backend] &quot;Grafana shows <code>bookings-route</code> p95 jumped from 45 ms to 280 ms and total non-200 responses hit 35%. How do you triage this in 60 seconds using Kong&#39;s Prometheus metrics?&quot;</strong><br>
    <em>Model answer:</em> Two immediate checks. First, split the non-200 rate into <code>5xx</code>, <code>429</code>, and <code>4xx</code>: if that 35% is mostly <code>429</code>, Kong is actively rate-limiting a burst rather than suffering a backend outage; if it is <code>5xx</code>, check <code>502</code>/<code>504</code> (upstream unreachable/timed out) vs. <code>500</code> (bug inside <code>booking-service</code>). Second, compare <code>kong_kong_latency_ms</code> p95 against <code>kong_upstream_latency_ms</code> p95 for <code>bookings-route</code>: high <code>kong</code> points to a gateway plugin or Redis rate-limiter stall, while high <code>upstream</code> points straight to <code>booking-service</code> or PostgreSQL.<br>
    <em>Follow-up &quot;why&quot;:</em> &quot;Once Prometheus proves <code>upstream</code> p95 spiked to 280 ms, can Prometheus tell you which SQL query is slow?&quot; — No; metrics tell you <em>where and when</em>. You then pivot to structured logs (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-5-1-log">Lesson 5.1</a>) or distributed traces (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-5-3-tracing">Lesson 5.3</a>) to inspect the exact slow request span.<br>
    <em>Common mistake:</em> Treating <code>429</code> rate limits as server errors and restarting healthy backend pods during a bot spike.</li>
  <li><strong>[2–3 Years / Mid-Senior] &quot;We run 4 Kong replicas behind a load balancer. A teammate wrote <code>avg(histogram_quantile(0.95, rate(kong_request_latency_ms_bucket[5m])))</code> in Grafana. Why is that wrong, and what is the right PromQL?&quot;</strong><br>
    <em>Model answer:</em> Quantiles are non-linear and non-aggregatable: averaging four per-node p95 numbers produces a mathematically invalid value, especially when nodes carry uneven traffic or one node is degraded. The correct PromQL sums the cumulative bucket rates across all replicas first, preserving the <code>le</code> label, and applies <code>histogram_quantile</code> once: <code>histogram_quantile(0.95, sum by (le, route) (rate(kong_request_latency_ms_bucket[5m])))</code>.<br>
    <em>Follow-up &quot;why&quot;:</em> &quot;What happens if a custom gateway or backend exporter only defines histogram buckets up to <code>le=&quot;100&quot;</code> (100 ms) and upstream starts taking 600 ms — and how do you handle Kong&#39;s fixed buckets?&quot; — All slow requests beyond the last finite bucket land in <code>le=&quot;+Inf&quot;</code>, so Prometheus&#39;s <code>histogram_quantile</code> clamps the estimate at the highest finite bucket (<code>100 ms</code>), making a 600 ms outage look like 100 ms! In custom gateways/services, design buckets covering your SLO and timeout range; in Kong (where <code>prometheus</code> plugin buckets are hardcoded and not configurable in <code>kong.yml</code>), inspect the exact <code>le=</code> lines in <code>/metrics</code> on <code>kong:3.9.5</code> and count slow requests exceeding the last finite bucket with <code>rate(_count[5m]) - ignoring(le) rate(_bucket{le=&quot;&lt;highest_finite&gt;&quot;}[5m])</code> (using <code>ignoring(le)</code> because <code>_bucket</code> carries the <code>le</code> label while <code>_count</code> does not, or wrapping both sides in <code>sum by (route)(...)</code>).<br>
    <em>Common mistake:</em> Forgetting to include <code>le</code> inside <code>sum by (le, route)</code> — without <code>le</code>, Prometheus drops the bucket boundaries and <code>histogram_quantile</code> returns empty/error.</li>
  <li><strong>[3+ Years / System Design] &quot;Product wants a real-time Grafana chart of p99 latency for each of our 100,000 API consumers. Why is enabling <code>per_consumer: true</code> in Kong dangerous, and how would you solve this safely?&quot;</strong><br>
    <em>Model answer:</em> Multiplying 100,000 consumers by routes, status codes, and ~15–20 histogram buckets per latency metric creates tens of millions of time series, breaking both sides: on Kong, the fixed-size <code>lua_shared_dict prometheus_metrics</code> fills up immediately, logs errors, and drops new series (so dashboards lose data); on Prometheus, indexing millions of active series balloons RAM, slows scrapes, and causes OOM crashes. Safe alternatives: (1) keep Prometheus labels strictly low-cardinality (<code>service</code>, <code>route</code>, plus a bounded <code>plan=&quot;free|pro|enterprise&quot;</code> tier — only 3 values!); (2) compute per-consumer p99 on demand from structured access logs (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-5-1-log">Lesson 5.1</a>) or an analytical store (ClickHouse / BigQuery / OpenSearch) built for high-cardinality grouping; or (3) only tag a tiny allowlist of top-tier VIP enterprise accounts (&lt; 20 tenants) with a dedicated route/label.<br>
    <em>Follow-up &quot;why&quot;:</em> &quot;Why can ClickHouse or Elasticsearch handle 100,000 consumer IDs when Prometheus chokes?&quot; — Prometheus indexes every active label combination into RAM-resident inverted series tables optimized for continuous 15-second numeric polling, whereas columnar analytics engines scan/compress high-cardinality columns on disk at query time.<br>
    <em>Common mistake:</em> Suggesting &quot;just buy a bigger Prometheus server with 256 GB RAM&quot; without fixing unbounded label cardinality — Kong&#39;s fixed-size <code>lua_shared_dict</code> will still overflow and drop metrics, and every scrape payload stays bloated and slow!</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
  <ol>
    <li><strong>Run all three demos locally and inspect every number:</strong> execute <code>node chay/api-gateway-5-2-metrics/01-gateway-prometheus-histogram-va-phan-vi.mjs</code>, <code>02-ti-le-loi-4xx-429-5xx-va-co-lap-su-co.mjs</code>, and <code>03-bay-bung-no-nhan-cardinality-va-bao-ve-metrics.mjs</code>. Compare global vs. per-route p95/p99, naive non-200 vs. true <code>5xx</code> SLO error rate, and the 115× series jump (~109× payload) from raw URLs.</li>
    <li><strong>See bucket-boundary accuracy firsthand in our Node.js mini-gateway (Demo 1):</strong> open <code>chay/api-gateway-5-2-metrics/01-gateway-prometheus-histogram-va-phan-vi.mjs</code> and temporarily remove buckets <code>100</code>, <code>150</code>, and <code>250</code> from <code>LATENCY_BUCKETS</code> (leaving a big jump from <code>50</code> straight to <code>500</code>). Re-run the script and observe how linear interpolation inside that overly wide bucket distorts <code>bookings-route</code> p95/p99 (remember: customizing buckets is a Node.js mini-gateway / custom-service exercise — Kong&#39;s built-in <code>prometheus</code> plugin uses fixed hardcoded buckets, so on Kong you inspect the <code>le=</code> lines in <code>/metrics</code> instead). Restore the original buckets afterward.</li>
    <li><strong>Simulate an upstream <code>504 Gateway Timeout</code> in Demo 2:</strong> open <code>chay/api-gateway-5-2-metrics/02-ti-le-loi-4xx-429-5xx-va-co-lap-su-co.mjs</code>, add a fourth route <code>/v1/reports</code> whose upstream sleeps 400 ms while the gateway fetches with <code>AbortSignal.timeout(150)</code>, catching timeouts to increment <code>code=&quot;504&quot;, source=&quot;kong&quot;</code>. Verify that <code>reports-route</code> shows <code>5xx_SLO = 100.0%</code> attributed to <code>source=&quot;kong&quot;</code>.</li>
    <li><strong>Add a safe bounded <code>plan</code> label in Demo 3:</strong> open <code>chay/api-gateway-5-2-metrics/03-bay-bung-no-nhan-cardinality-va-bao-ve-metrics.mjs</code>, map the 50 students into just 2 plans (<code>plan=&quot;free&quot;</code> for odd IDs, <code>plan=&quot;pro&quot;</code> for even IDs), and record a fourth map <code>safeByPlan</code> keyed by <code>{route, plan, code}</code>. Confirm that after 200 booking requests from 50 users, <code>safeByPlan</code> stays strictly bounded at <strong>2 series</strong> for <code>bookings-detail-route</code> (instead of 50!).</li>
  </ol>
  <p><strong>Done when:</strong> you observe the bucket-distortion jump in Demo 1, Demo 2 records <code>code=&quot;504&quot;, source=&quot;kong&quot;</code> separately from <code>500</code> and <code>429</code>, and Demo 3 proves a bounded <code>plan</code> label keeps active series constant regardless of how many distinct users call the gateway!</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Prometheus Pull / Scrape Model</span><span class="v">Prometheus periodically fetches plain-text numeric metrics from the gateway&#39;s internal <code>/metrics</code> endpoint (e.g., every 15s) instead of the gateway making blocking pushes per request.</span></div>
  <div class="kv"><span class="k">Histogram &amp; Cumulative Buckets (<code>le</code>)</span><span class="v">A metric that counts how many requests finished at or below fixed latency thresholds (<code>le=&quot;50&quot;</code>, <code>le=&quot;100&quot;</code>, <code>+Inf</code>) so bucket counts can be aggregated across gateway nodes to <strong>estimate</strong> quantiles (with maximum error bounded by the width of the bucket containing the quantile).</span></div>
  <div class="kv"><span class="k">p50 / p95 / p99 Latency</span><span class="v">The latency thresholds below which 50%, 95%, and 99% of requests complete — exposing slow tails hidden by arithmetic averages.</span></div>
  <div class="kv"><span class="k">Three-Way Gateway Latency Split</span><span class="v">Kong&#39;s <code>prometheus</code> plugin exports <code>kong_request_latency_ms</code>, <code>kong_kong_latency_ms</code>, and <code>kong_upstream_latency_ms</code> to instantly separate gateway overhead from slow microservices.</span></div>
  <div class="kv"><span class="k">RED Method (Rate, Errors, Duration)</span><span class="v">The standard three-signal framework for request-driven services and API Gateways: throughput (RPS), error ratio (5xx vs. 429/4xx), and latency percentiles per route.</span></div>
  <div class="kv"><span class="k">Label Cardinality Explosion</span><span class="v">Uncontrolled time-series growth caused by unbounded label values (raw URLs, request IDs, or tens of thousands of consumers via <code>per_consumer: true</code>): Kong&#39;s fixed-size <code>lua_shared_dict</code> fills up and drops new series (missing metrics), while Prometheus or custom gateways bloat RAM until scrapes stall or OOM-crash (<code>exit 137</code>).</span></div>
  <div class="kv"><span class="k">Kong Status API (<code>KONG_STATUS_LISTEN</code>)</span><span class="v">A dedicated internal read-only listener (e.g., <code>:8100</code>) used to serve <code>/metrics</code> safely inside a private network without exposing the public proxy <code>:8000</code> or Admin API <code>:8001</code>.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li><strong>Metrics give you real-time visibility that logs cannot:</strong> While Lesson 5.1&#39;s access logs inspect individual requests, Prometheus counters and histograms stay flat in memory and expose per-route trends across millions of calls.</li>
  <li><strong>Always track p50/p95/p99 per route and split Kong vs. upstream:</strong> Demo 1 showed how a calm global average (<code>39.3 ms</code>) hides a <code>200–240 ms</code> tail on <code>bookings-route</code>, and how comparing <code>kong_p95</code> vs. <code>upstream_p95</code> separates a slow microservice (<code>4.8 ms</code> vs. <code>200.0 ms</code>) from a slow gateway plugin (<code>147.5 ms</code> vs. <code>24.3 ms</code>).</li>
  <li><strong>Aggregate histogram buckets BEFORE computing quantiles:</strong> Always run <code>sum by (le, route) (rate(..._bucket[5m]))</code> across all Kong replicas before calling <code>histogram_quantile()</code> — never average precomputed p95s!</li>
  <li><strong>Never mix <code>429</code> and <code>4xx</code> into your <code>5xx</code> availability error rate:</strong> Demo 2 proved a bot hitting rate limits can push naive non-200 rates to <code>51.5%</code> while true <code>5xx</code> SLO errors stay at <code>0.0%</code>; split <code>source=&quot;service&quot;</code> (<code>500</code>) from <code>source=&quot;kong&quot;</code> (<code>502</code>/<code>504</code>).</li>
  <li><strong>Guard cardinality and lock down <code>/metrics</code>:</strong> Demo 3 proved raw URLs explode series 115× (and payload ~109×) on just 230 calls; keep <code>per_consumer: false</code>, label by route templates (or small bounded plans), and serve <code>/metrics</code> strictly on Kong&#39;s internal Status API (<code>:8100</code>).</li>
  <li><strong>Next up:</strong> Metrics tell you <em>which route</em> slowed down, and logs tell you <em>which request</em> failed — in <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-5-3-tracing">Lesson 5.3 (Distributed tracing from the gateway)</a> you will follow a single request end-to-end across Kong and every downstream microservice, then turn these exact PromQL queries into actionable alerts in <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-5-4-canh-bao">Lesson 5.4</a> (and you will study Kubernetes-scale Prometheus/Grafana later in <a href="/courses/kubernetes/learn?lessonSlug=k8s-9-2-log-metrics">Kubernetes 9.2</a>).</li>
</ul>

<a class="link-card" href="https://developer.konghq.com/gateway/" target="_blank" rel="noopener">
  <span class="lc-ico">🦍</span>
  <span class="lc-body"><span class="lc-title">Kong Gateway Official Documentation</span><span class="lc-sub">Reference for the open-source prometheus plugin, metric names, latency histograms, and DB-less configuration.</span></span>
</a>
<a class="link-card" href="https://developer.konghq.com/gateway/configuration/" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">Kong Gateway Configuration Reference</span><span class="lc-sub">Official guide for KONG_STATUS_LISTEN, KONG_ADMIN_LISTEN, and environment variable conventions in Kong 3.x.</span></span>
</a>
<a class="link-card" href="https://api-security.owasp.org/editions/2023/en/0x11-t10" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">OWASP API Security Top 10 (2023)</span><span class="lc-sub">Covers API8:2023 (Security Misconfiguration) — why exposing internal telemetry or admin endpoints leads to reconnaissance and abuse.</span></span>
</a>
<a class="link-card" href="https://engineering.fb.com/2021/10/05/networking-traffic/outage-details/" target="_blank" rel="noopener">
  <span class="lc-ico">📡</span>
  <span class="lc-body"><span class="lc-title">Meta Engineering — October 4, 2021 Outage Details</span><span class="lc-sub">Official postmortem illustrating configuration blast radius at the network edge and the need for safe rollouts and out-of-band visibility.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 5 · Bài 5.2 · Quan sát hệ thống từ cổng vào</span>
<h2>Đo đạc ở tầng API Gateway: theo dõi độ trễ p50/p95/p99 theo route, tỉ lệ lỗi và dashboard RED bằng Prometheus và Grafana</h2>
<p class="lead">Ở <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-5-1-log">Bài 5.1</a>, bạn đã mở cuốn sổ khách ở quầy lễ tân — log truy cập có cấu trúc giúp soi kỹ <em>từng request lẻ</em> sau khi xảy ra chuyện. Nhưng khi Cổng vào LabFlow đón hàng nghìn request mỗi phút, không ai đọc log kịp để nhận ra <code>bookings-route</code> vừa chậm từ 35 ms vọt lên 240 ms hay <code>notify-service</code> bắt đầu trả <code>502</code> cách đây 5 giây. Bài này đặt ngay một <strong>bảng đồng hồ Prometheus và Grafana</strong> trực tiếp ở cổng vào: bạn sẽ đo <strong>độ trễ phân vị p50/p95/p99 theo từng route</strong> (tách bạch thời gian của Kong khỏi thời gian của service phía sau), phân tách <strong>lỗi hệ thống <code>5xx</code> khỏi lỗi giới hạn <code>429</code> và lỗi khách <code>4xx</code></strong>, thiết kế <strong>dashboard RED (Lưu lượng – Lỗi – Độ trễ)</strong> bốn tầng đọc trong 30 giây, và bảo vệ cổng <code>/metrics</code> khỏi <strong>bùng nổ nhãn</strong> cũng như dò quét từ bên ngoài.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/observability-monitoring/learn?lessonSlug=obs-4-1-bon-loai-chi-so">Observability 4.1 (Bốn loại chỉ số)</a>, <a href="/courses/observability-monitoring/learn?lessonSlug=obs-4-2-trung-binh-noi-doi">Observability 4.2 (Trung bình là một lời nói dối)</a>, <a href="/courses/observability-monitoring/learn?lessonSlug=obs-4-3-histogram">Observability 4.3 (Histogram và phân vị)</a>, <a href="/courses/observability-monitoring/learn?lessonSlug=obs-4-4-luc-luong-nhan">Observability 4.4 (Lực lượng nhãn)</a> và <a href="/courses/nodejs/learn?lessonSlug=nodejs-15-4-metrics-prometheus">Node.js 15.4 (Metric Prometheus và bẫy nhãn ngốn RAM)</a>: bạn đã biết bốn loại chỉ số (Counter, Gauge, Histogram, Summary), vì sao số trung bình che giấu nhóm request chậm và nhãn không kiểm soát ăn sạch RAM ra sao. Bài này KHÔNG giảng lại Prometheus từ gốc — mà đi sâu trọn vẹn vào <strong>tầng API Gateway</strong>: plugin mã nguồn mở <code>prometheus</code> của Kong 3.9, ba histogram độ trễ tách rời (<code>request</code> / <code>kong</code> / <code>upstream</code>), PromQL chuẩn cho cụm nhiều node gateway, tách <code>4xx</code>/<code>429</code>/<code>5xx</code> và nguồn lỗi (<code>kong</code> vs. <code>service</code>), dựng dashboard RED trên Grafana và cô lập cổng Status API <code>/metrics</code>.</p></div>

<h3>1. Vì sao phải đo chỉ số (metrics) ở tầng API Gateway — bảng đồng hồ treo ngay trên quầy lễ tân</h3>
<p>Quay lại hình ảnh quen thuộc của toà nhà văn phòng nhiều công ty: API Gateway (Kong) là <strong>quầy lễ tân ở sảnh</strong>. Ở Bài 5.1, log truy cập giống như <strong>cuốn sổ ghi danh từng vị khách</strong> — rất chi tiết để tra cứu <em>một người cụ thể</em> khi có sự cố. Còn <strong>metrics (chỉ số đo đạc)</strong> chính là <strong>bảng điện tử đếm lượt người và đồng hồ đo thời gian chờ treo ngay trên quầy lễ tân</strong>. Chỉ cần liếc ba giây, quản lý toà nhà thấy ngay: <em>&quot;60 khách/giây lên tầng 4 (<code>rooms-service</code>) mất 24 ms, 30 khách/giây lên tầng 5 (<code>booking-service</code>) đang gặp 15% lỗi <code>500</code>, còn 100% khách lên tầng 6 (<code>notify-service</code>) đang đụng cửa khoá (<code>502</code>)!&quot;</em></p>
<p>Nhắc gọn để bài tự đủ: <strong>Prometheus</strong> (hệ thống lưu trữ chuỗi thời gian — time-series database) hoạt động theo <strong>mô hình kéo (pull / scrape)</strong>. Mỗi khi có request đi qua, gateway chỉ cộng thêm vào vài biến đếm và xô số trong RAM (tốn cỡ micro-giây, không ghi đĩa, không chờ mạng); định kỳ mỗi 15 giây, máy chủ Prometheus gửi lệnh HTTP <code>GET /metrics</code> để kéo toàn bộ con số đó về lưu. Trong Kong, các biến đếm này nằm trong <strong><code>lua_shared_dict</code></strong> — vùng từ điển bộ nhớ dùng chung có dung lượng cố định bên trong Nginx/OpenResty (với plugin Prometheus tên là <code>prometheus_metrics</code>, chỉnh cỡ bằng <code>nginx_http_lua_shared_dict</code>) để mọi tiến trình worker của Kong cùng đọc/ghi. Prometheus kéo chúng qua <strong>Status API</strong> — cổng chỉ-đọc nội bộ riêng của Kong bật bằng <code>KONG_STATUS_LISTEN</code> (vd <code>:8100</code>), chỉ dùng để lộ <code>/metrics</code> và sức khoẻ hệ thống; khác hẳn <strong>Admin API</strong> (<code>:8001</code>) là cổng quản trị đọc/ghi có quyền sửa route, plugin và khoá. Ở tầng gateway, ba loại chỉ số gánh gần như toàn bộ công việc: <strong>Counter (bộ đếm chỉ tăng)</strong> như tổng số request HTTP, <strong>Gauge (đồng hồ lên xuống)</strong> như số kết nối đang mở hay số máy upstream còn khoẻ, và <strong>Histogram (biểu đồ phân bố theo xô <code>le</code>)</strong> giúp cộng gộp qua nhiều node gateway và <strong>ước lượng</strong> độ trễ phân vị p50/p95/p99 (sai số tối đa bằng độ rộng của xô chứa phân vị đó).</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Lưu lượng qua Proxy (:8000)</span><span class="lz-d">Khách gọi <code>/v1/rooms</code>, <code>/v1/bookings</code>. Plugin <code>prometheus</code> của Kong cập nhật bộ đếm và histogram trong RAM dùng chung trong vài micro-giây.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Kéo nội bộ (:8100/metrics)</span><span class="lz-d">Mỗi 15 giây, Prometheus kéo dữ liệu dạng chữ từ <strong>cổng Status API nội bộ</strong> của Kong — TUYỆT ĐỐI KHÔNG mở trên cổng proxy công khai <code>:8000</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Lưu trữ chuỗi thời gian (TSDB)</span><span class="lz-d">Prometheus lưu các chuỗi số rất gọn theo tên chỉ số + nhãn ít biến thiên (<code>service</code>, <code>route</code>, <code>code</code>).</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">PromQL &amp; Grafana RED</span><span class="lz-d">Grafana chạy câu truy vấn <code>rate()</code> và <code>histogram_quantile()</code> để vẽ đồ thị Lưu lượng, Lỗi và Độ trễ p50/p95/p99 theo từng route.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Khoanh vùng &amp; Cảnh báo</span><span class="lz-d">Khi <code>5xx</code> hoặc p95 vọt lên ở một route, cảnh báo nổ (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-5-4-canh-bao">Bài 5.4</a>) rồi bạn mới mở log (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-5-1-log">Bài 5.1</a>) hoặc trace (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-5-3-tracing">Bài 5.3</a>).</span></div>
</div>

<h4>Log truy cập (Bài 5.1) so với Chỉ số Gateway (Bài 5.2): mỗi thứ gánh một việc</h4>
<table>
  <thead>
    <tr><th>Câu hỏi lúc trực sự cố</th><th>Chỉ số Gateway (Prometheus + Grafana)</th><th>Log truy cập Gateway (ELK / Loki)</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Sức mạnh cốt lõi</strong></td><td>Xu hướng thời gian thực, tỉ lệ phần trăm và phân vị trên <strong>hàng triệu request</strong> với dung lượng rất nhỏ.</td><td>Ngữ cảnh điều tra chi tiết của <strong>từng request lẻ</strong> (<code>request_id</code>, <code>consumer</code>, IP khách, đường dẫn đã che).</td></tr>
    <tr><td><strong>&quot;Sau đợt deploy 14:00, p99 của <code>bookings-route</code> có tăng gấp đôi không?&quot;</strong></td><td><strong>Trả lời ngay lập tức</strong> (1 biểu đồ, 1 câu PromQL, dưới 1 giây).</td><td>Tốn tài nguyên để quét và gom lại hàng triệu dòng JSON.</td></tr>
    <tr><td><strong>&quot;Chính xác sinh viên hay API key nào bị <code>500</code> lúc 14:03:12?&quot;</strong></td><td>Không trả lời được (tuyệt đối không nhét ID từng người vào nhãn Prometheus!).</td><td><strong>Trả lời ngay</strong> bằng tìm theo <code>request_id</code> / <code>consumer</code>.</td></tr>
    <tr><td><strong>Chi phí khi lưu lượng tăng 10 lần</strong></td><td><strong>Đi ngang!</strong> Cộng một biến đếm tốn RAM như nhau dù 10 req/s hay 10.000 req/s.</td><td>Tăng tuyến tính theo từng request (hàng GB JSON mỗi ngày).</td></tr>
  </tbody>
</table>

<div class="note-ct"><strong>Liên hệ sự cố thật trên <code>cuongthai.com</code>:</strong> Ngày <strong>18/08/2026</strong>, ảnh backend bị dựng nhầm Dockerfile Alpine/musl trong khi engine Prisma cần glibc khiến container khởi động lại vô tận và <strong>API trả <code>502</code> khoảng bảy phút</strong>. Khi có chỉ số ở cổng được Prometheus kéo mỗi 15 giây, biểu đồ <code>5xx</code> theo route dựng đứng từ <code>0%</code> lên <code>100%</code> ngay chu kỳ kéo đầu tiên thay vì chờ người vào bấm thử mới biết. Tương tự, <strong>Cloudflare cắt các request chạy quá ~100–125 giây (lỗi <code>524</code>)</strong>. Nhưng hãy chú ý một giới hạn quan trọng của histogram: plugin <code>prometheus</code> của Kong <strong>không có tuỳ chọn cấu hình xô</strong> — các xô là mảng cố định trong mã plugin (hãy tự xem các dòng <code>le=</code> thật trong <code>/metrics</code> của container <code>kong:3.9.5</code>). Mọi request chậm vượt mốc xô hữu hạn cuối đều rơi vào <code>le=&quot;+Inf&quot;</code>, khiến <code>histogram_quantile()</code> bị chặn trần tại mốc đó chứ không hiện nổi 50 giây hay 100 giây! Để phát hiện sớm endpoint đang chậm dần nhiều ngày trước khi khách dính <code>524</code>, hãy đếm tốc độ request vượt ngưỡng chậm hoặc vượt xô hữu hạn cuối: <code>rate(kong_request_latency_ms_count[5m]) - ignoring(le) rate(kong_request_latency_ms_bucket{le=&quot;&lt;xô hữu hạn cuối&gt;&quot;}[5m])</code> (bắt buộc có <code>ignoring(le)</code> vì chuỗi <code>_bucket</code> luôn mang nhãn <code>le</code> còn <code>_count</code> thì không — hoặc bọc <code>sum by (route)(...)</code> cho cả hai vế khi gộp nhiều node).</div>

<h3>2. Độ trễ p50, p95, p99 theo route — và cách tách độ trễ Kong khỏi độ trễ upstream</h3>
<p>Giả sử 95 request gọi <code>GET /v1/bookings</code> xong trong 30 ms, còn 5 request dính truy vấn CSDL thiếu index bị treo tới 900 ms. Số trung bình cộng (mean) ra khoảng <code>73 ms</code> — nhìn báo cáo cuối tuần tưởng &quot;khá nhanh&quot;, trong khi cứ <strong>20 người dùng thì có 1 người</strong> phải chờ gần trọn một giây! Vì vậy mọi dashboard API Gateway nghiêm túc đều đo theo <strong>phân vị (percentile)</strong>:</p>
<ul>
  <li><strong>p50 (trung vị — median):</strong> 50% số request nhanh hơn mức này và 50% chậm hơn. Nó phản ánh trải nghiệm của một lượt gọi <em>thông thường</em>.</li>
  <li><strong>p95 (phân vị thứ 95):</strong> 95% request nhanh hơn mốc này; 5% chậm nhất vượt quá nó. Đây là mốc mục tiêu hiệu năng <strong>SLO/SLA</strong> phổ biến nhất cho REST API thường ngày — trong đó <strong>SLO</strong> (<em>Service Level Objective</em>) là mục tiêu chất lượng nội bộ của đội kỹ thuật (vd p95 &lt; 200 ms), còn <strong>SLA</strong> (<em>Service Level Agreement</em>) là cam kết hợp đồng với khách hàng kèm điều khoản đền bù nếu vi phạm.</li>
  <li><strong>p99 (phân vị thứ 99):</strong> 99% request nhanh hơn; 1% chậm nhất nằm trên mốc này. Ngoài đời thật, nhóm &quot;1% chậm nhất&quot; lại hay rơi đúng vào <strong>khách hàng lớn và trả tiền nhiều nhất</strong> (phòng lab hoặc doanh nghiệp có nhiều dữ liệu lịch sử nhất)!</li>
</ul>

<p><strong>Vì sao đo độ trễ gộp toàn gateway sẽ che giấu sự cố?</strong> Giả sử Cổng vào LabFlow phục vụ <code>/v1/rooms</code> (danh sách phòng có cache, chạy 15 ms, chiếm 60% lưu lượng) và <code>/v1/bookings</code> (giao dịch đặt phòng Spring Boot + PostgreSQL, chiếm 30% lưu lượng, có nhóm đuôi chậm 240 ms). Nếu bạn chỉ vẽ MỘT đường p95 chung cho cả gateway, lượng request nhanh áp đảo của <code>/v1/rooms</code> sẽ pha loãng nhóm đặt phòng bị chậm! Demo 1 bên dưới đo thật và cho thấy rõ: trung bình toàn gateway chỉ <strong><code>39,3 ms</code></strong>, p50 toàn gateway chỉ <strong><code>22,5 ms</code></strong>, trong khi riêng <code>bookings-route</code> đã chạm p95 <strong><code>200,0 ms</code></strong> và p99 <strong><code>240,0 ms</code></strong>!</p>

<p><strong>Điểm ăn tiền của plugin <code>prometheus</code> trên Kong 3.9 OSS:</strong> Khi bật <code>latency_metrics: true</code>, Kong không chỉ đưa ra một đồng hồ tổng mù mờ mà xuất <strong>ba histogram độ trễ tách rời (đơn vị mili-giây)</strong> — khớp đúng với cách tách 3 khúc bạn đã thấy ở log Bài 5.1:</p>
<ol>
  <li><code>kong_request_latency_ms</code> — tổng thời gian từ byte đầu tiên Kong nhận tới byte cuối cùng gửi về cho khách.</li>
  <li><code>kong_kong_latency_ms</code> — thời gian tiêu tốn <em>ngay bên trong Kong</em> (khớp route, kiểm <code>key-auth</code>/<code>jwt</code>, vòng gọi Redis đếm hạn mức ở <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-3-2-redis-cum">Bài 3.2</a>, biến đổi Lua).</li>
  <li><code>kong_upstream_latency_ms</code> — thời gian Kong đứng chờ microservice phía sau (<code>rooms-service</code>, <code>booking-service</code>) trả lời.</li>
</ol>

<p>Lúc 2 giờ sáng một route bất ngờ vọt p95, đặt đồ thị <code>kong_kong_latency_ms</code> cạnh <code>kong_upstream_latency_ms</code> sẽ dập tắt ngay cuộc cãi vã &quot;tại gateway hay tại backend&quot; trong 5 giây:</p>

<pre><code class="language-text"><span class="tok-comment"># PromQL (biểu đồ Grafana) — Tính p50 / p95 / p99 theo từng route trên TOÀN BỘ cụm Kong</span>
<span class="tok-comment"># Luôn cộng gộp _bucket theo (le, route) TRƯỚC KHI gọi histogram_quantile()!</span>

<span class="tok-comment"># 1) Tổng độ trễ p50, p95, p99 theo từng route (cửa sổ tốc độ trượt 5 phút)</span>
histogram_quantile(0.50, sum by (le, route) (rate(kong_request_latency_ms_bucket[5m])))
histogram_quantile(0.95, sum by (le, route) (rate(kong_request_latency_ms_bucket[5m])))
histogram_quantile(0.99, sum by (le, route) (rate(kong_request_latency_ms_bucket[5m])))

<span class="tok-comment"># 2) Tách lỗi trên một route cụ thể: độ trễ nội bộ Kong p95 so với độ trễ Upstream p95</span>
histogram_quantile(0.95, sum by (le, route) (rate(kong_kong_latency_ms_bucket{route=&quot;bookings-route&quot;}[5m])))
histogram_quantile(0.95, sum by (le, route) (rate(kong_upstream_latency_ms_bucket{route=&quot;bookings-route&quot;}[5m])))</code></pre>

<p><strong><code>histogram_quantile</code> ước lượng ra con số <code>200,0 ms</code> bằng cách nào?</strong> Prometheus không lưu thời gian của từng request lẻ (làm thế sẽ tốn hàng gigabyte RAM). Thay vào đó, Kong đếm cộng dồn vào các <strong>xô (buckets)</strong> như <code>le=&quot;50&quot;</code>, <code>le=&quot;100&quot;</code>, <code>le=&quot;150&quot;</code>, <code>le=&quot;250&quot;</code>, <code>le=&quot;+Inf&quot;</code> (nghĩa là &quot;nhỏ hơn hoặc bằng…&quot;). Để ước lượng p95 của 30 request (vị trí thứ <code>0,95 × 30 = 28,5</code>), Prometheus tìm xô đầu tiên đạt mức <code>28,5</code> (ví dụ <code>le=&quot;250&quot;</code> có <code>30</code> lượt, ngay trên <code>le=&quot;150&quot;</code> có <code>27</code> lượt) rồi <strong>nội suy tuyến tính (linear interpolation)</strong> trong xô đó: <code>150 + (250 - 150) × (28,5 - 27) / (30 - 27) = 200,0 ms</code>. Hãy nhớ hai quy tắc: (1) <code>histogram_quantile</code> luôn là <strong>ước lượng</strong> có sai số tối đa bằng độ rộng của xô chứa phân vị đó, và nếu phân vị rơi vào <code>+Inf</code> thì bị chặn trần tại mốc xô hữu hạn lớn nhất; (2) plugin <code>prometheus</code> của Kong <strong>không có tuỳ chọn cấu hình xô</strong> — mảng xô cố định trong mã plugin, nên hãy tự xem các mốc <code>le=</code> thật trong <code>/metrics</code> của <code>kong:3.9.5</code> (và dùng <code>rate(_count[5m]) - ignoring(le) rate(_bucket{le=&quot;&lt;xô hữu hạn cuối&gt;&quot;}[5m])</code> — hoặc bọc <code>sum by (route)(...)</code> cho cả hai vế — để bắt request chậm vượt mốc cuối). Việc tự chọn khoảng xô chỉ áp dụng khi bạn tự đo trong gateway tự viết (như mini-gateway Node ở Demo 1) hoặc trong mã backend.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy 1 — lấy trung bình các phân vị của từng node Kong (<code>avg(p95)</code>) HOẶC chỉ vẽ một đường p95 gộp cả gateway.</strong> Bạn KHÔNG BAO GIỜ được lấy trung bình của các phân vị! Giả sử node Kong A đón 900 request nhanh (p95 = 20 ms) còn node Kong B đón 100 request chậm (p95 = 400 ms). Nếu viết <code>avg(p95)</code> bạn ra <code>210 ms</code> — con số hoàn toàn sai về toán học! Trong PromQL, LUÔN cộng gộp tốc độ của các xô <code>_bucket</code> qua mọi node trước bằng <code>sum by (le, route) (rate(..._bucket[5m]))</code> rồi mới gọi <code>histogram_quantile()</code> MỘT lần ở ngoài cùng. Đồng thời LUÔN tách theo <code>route</code> (hoặc <code>service</code>) để các route nhẹ nhiều lưu lượng như <code>/health</code> hay <code>GET /v1/rooms</code> không che lấp một route đặt phòng đang hấp hối.</p></div>

<h3>3. Tỉ lệ lỗi (Error Rate) ở tầng gateway: tách bạch <code>4xx</code>, <code>429</code> và <code>5xx</code> (lỗi khách hay lỗi hệ thống?)</h3>
<p>Thử đặt tình huống &quot;nếu… thì sao&quot;: bạn đặt cảnh báo gọi điện thoại trực ca mỗi khi &quot;tỉ lệ mã khác 200 vượt quá 5%&quot;. Lúc 3 giờ sáng, một con bot quét gọi liên tục vào <code>/v1/rooms</code> bằng API key sai (dính <code>401</code>) và một client viết vòng lặp lỗi bị vượt hạn mức (dính <code>429</code>). Gateway của bạn đang làm <strong>rất tốt nhiệm vụ bảo vệ</strong> — chặn sạch trước khi chạm tới PostgreSQL — thế nhưng chỉ số &quot;gộp mọi mã khác 200&quot; nhảy lên tới <strong>51,5%</strong> (đo thật ở Demo 2!) và dựng bạn dậy giữa đêm vì báo động giả!</p>
<p>Ở tầng API Gateway, tuyệt đối không gom chung mọi mã khác 200 vào một tỉ lệ lỗi duy nhất. Khi bật <code>status_code_metrics: true</code>, Kong xuất chỉ số <strong><code>kong_http_requests_total</code></strong> — bộ đếm cộng dồn (Counter) ghi lại mọi phản hồi HTTP đi qua Kong, gắn nhãn theo <code>service</code>, <code>route</code> và mã trạng thái <code>code</code>. Hãy tách các mã trạng thái đó thành 4 nhóm vận hành rạch ròi:</p>

<table>
  <thead>
    <tr><th>Nhóm mã HTTP</th><th>Ví dụ ở Gateway</th><th>Thường do ai sai?</th><th>Cách đặt trên Dashboard &amp; Cảnh báo</th></tr>
  </thead>
  <tbody>
    <tr><td><strong><code>2xx</code> / <code>3xx</code></strong></td><td><code>200</code>, <code>201</code>, <code>204</code>, <code>304</code> (<code>Not Modified</code> — client gửi yêu cầu có điều kiện như <code>If-None-Match</code> / <code>If-Modified-Since</code> và upstream báo dữ liệu chưa đổi)</td><td>Lưu lượng bình thường, khoẻ mạnh.</td><td>Vẽ làm lưu lượng thành công (RPS). Lưu ý: plugin <code>proxy-cache</code> của Kong (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-4-2-cache">Bài 4.2</a>) khi trúng cache trả mã <code>200</code> kèm header <code>X-Cache-Status: Hit</code> chứ không trả <code>304</code>, nên không lấy được tỉ lệ trúng cache từ <code>kong_http_requests_total{code}</code> — muốn đo hãy ghi header <code>X-Cache-Status</code> vào access log (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-5-1-log">Bài 5.1</a>).</td></tr>
    <tr><td><strong><code>429</code> (Giới hạn lượt)</strong></td><td><code>429 Too Many Requests</code> từ plugin <code>rate-limiting</code></td><td>Khách gọi quá tay, bot quét, hoặc đối tác chạm trần gói (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-3-3-quota-goi">Bài 3.3</a>).</td><td><strong>Tách ô biểu đồ riêng!</strong> KHÔNG tính vào lỗi 5xx; chỉ theo dõi khi đối tác trả tiền Pro bất ngờ dính nhiều 429.</td></tr>
    <tr><td><strong><code>4xx</code> còn lại</strong></td><td><code>400</code>, <code>401</code>, <code>403</code>, <code>404</code>, <code>413</code></td><td>Đa số do phía khách gửi sai dữ liệu hay hết hạn token — <em>trừ khi</em> một đợt deploy làm gãy xác thực hoặc mất route (như sự cố <code>404</code> ngày <code>02/07/2026</code> của <code>cuongthai.com</code>!).</td><td>Theo dõi riêng theo từng mã; chú ý các cột dựng đứng ngay sau khi vừa deploy bản mới.</td></tr>
    <tr><td><strong><code>5xx</code> (Lỗi hệ thống)</strong></td><td><code>500</code> (service lỗi), <code>502</code> (upstream chết), <code>503</code> (quá tải), <code>504</code> (upstream treo hết giờ)</td><td><strong>Lỗi hệ thống của mình!</strong> Tách tiếp thành <strong>từ upstream</strong> (<code>booking-service</code> tự trả <code>500</code>) so với <strong>từ gateway</strong> (Kong tự trả <code>502</code>/<code>504</code> vì service chết hoặc treo).</td><td><strong>Chỉ số SLO độ sẵn sàng chính!</strong> Bắn cảnh báo trực ca khi tỉ lệ <code>5xx</code> vượt ngưỡng (vd &gt; 1% liên tục 3–5 phút).</td></tr>
  </tbody>
</table>

<p>Dùng <code>kong_http_requests_total</code> cho bốn nhóm trên, xem các câu truy vấn PromQL gọn gàng ra sao:</p>

<pre><code class="language-text"><span class="tok-comment"># 1) Tỉ lệ lỗi độ sẵn sàng thực sự: phần trăm 5xx theo từng route (không bị mất đường khi 5xx = 0)</span>
100 * (
  (sum by (route) (rate(kong_http_requests_total{code=~&quot;5..&quot;}[5m])) or on(route) 0 * sum by (route) (rate(kong_http_requests_total[5m])))
  /
  clamp_min(sum by (route) (rate(kong_http_requests_total[5m])), 1e-9)
)

<span class="tok-comment"># 2) Tốc độ bị chặn giới hạn lượt gọi (429 req/s theo route — tách khỏi 5xx!)</span>
sum by (route) (rate(kong_http_requests_total{code=&quot;429&quot;}[5m]))

<span class="tok-comment"># 3) Theo dõi lỗi phía khách (4xx trừ 429) — bắt nhanh lỗi 401/404 tăng đột biến sau deploy</span>
sum by (route, code) (rate(kong_http_requests_total{code=~&quot;4..&quot;, code!=&quot;429&quot;}[5m]))

<span class="tok-comment"># 4) Đồng hồ sức khoẻ máy upstream (0 = chết/đã bị loại, 1 = khoẻ)</span>
<span class="tok-comment"># CHỈ có số khi bật upstream_health_metrics: true VÀ đã khai upstream có healthcheck (không có số nếu chỉ dùng url: trực tiếp)</span>
kong_upstream_target_health{state=&quot;healthy&quot;}</code></pre>

<ul>
  <li><strong>Giải thích <code>or on(route) 0 * sum by (route) (...)</code> ở câu #1:</strong> Khi một route khoẻ mạnh không có lỗi <code>5xx</code> nào, vế tử số không trả về chuỗi nào cả (Grafana sẽ hiện &quot;No Data&quot;). Phép nhân <code>0 * ...</code> tạo ra chuỗi giá trị <code>0</code> khớp đúng nhãn <code>route</code> để Grafana vẽ được đường <code>0%</code> liền mạch.</li>
  <li><strong>Giải thích <code>clamp_min(..., 1e-9)</code> ở câu #1:</strong> Chống lỗi chia cho 0 (<code>NaN</code>) khi một route tạm thời không có lưu lượng trong cửa sổ 5 phút bằng cách nâng mẫu số tối thiểu lên <code>1e-9</code>. (Và với câu #4, nhớ rằng <code>kong_upstream_target_health</code> chỉ có số liệu khi service trỏ qua <code>upstream</code> đã khai health check như ở <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-1-2-upstream-lb">Bài 1.2</a> và tệp <code>kong.yml</code> ở Mục 5.)</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy 2 — Bùng nổ lực lượng nhãn (High-Cardinality Explosion) do bật <code>per_consumer: true</code> hoặc gắn nhãn bằng URL thô.</strong> Prometheus tạo một chuỗi thời gian mới cho MỖI tổ hợp giá trị nhãn khác nhau, và plugin <code>prometheus</code> của Kong mặc định để <code>per_consumer: false</code> là có lý do sống còn! Nếu LabFlow hay ứng dụng di động có 20.000 người dùng, phép nhân <code>20.000 consumer × 8 route × 16 xô × 3 histogram</code> sinh ra <strong>hàng triệu chuỗi thời gian</strong>, làm hỏng hai phía theo hai cách khác nhau: (1) <strong>Phía Kong</strong>, <code>lua_shared_dict prometheus_metrics</code> có <strong>dung lượng cố định</strong> (mặc định chỉ cỡ vài MiB, đặt bằng <code>nginx_http_lua_shared_dict</code>), nên Kong <em>không</em> bị OOM — thay vào đó, khi đầy dict, Kong ghi lỗi hết bộ nhớ và <strong>bỏ không ghi chuỗi mới</strong>, khiến dashboard thiếu hoặc mất số liệu! (2) <strong>Phía Prometheus</strong> (và các gateway tự viết bằng Node/Spring lưu map không chặn trần trên heap như Demo 3), RAM phình liên tục, scrape chậm hoặc bị hệ điều hành giết vì <strong>OOM (Out of Memory — hết RAM, mã thoát <code>exit 137</code> = <code>128 + 9</code> từ tín hiệu <code>SIGKILL</code>)</strong>. Càng nguy hiểm hơn khi tự viết gateway mà gắn nhãn bằng URL thô (<code>/v1/bookings/1001</code>, <code>/v1/bookings/1002</code>) hay đường dẫn <code>404</code> chưa khớp: chỉ cần một con bot quét <code>/wp-login-1..100000</code> là đánh sập OOM cả gateway! Demo 3 đo thật ngay bên dưới: mới 230 request mà nhãn URL thô đã phình từ <strong>2 chuỗi (135 byte)</strong> lên <strong>230 chuỗi (gấp 115 lần), payload 14.711 byte (gấp ~109 lần)</strong>!</p></div>

<h3>4. Thiết kế Dashboard Grafana cho API Gateway theo mô hình RED (đọc hiểu trong 30 giây)</h3>
<p>Lỗi kinh điển của người mới dựng Grafana là nhồi 40 đồng hồ đủ màu lên một màn hình lộn xộn khiến lúc sự cố thật chẳng ai biết nhìn vào đâu trước. Các đội vận hành chuyên nghiệp xếp dashboard API Gateway theo <strong>mô hình RED</strong> (<strong>R</strong>ate = lưu lượng req/s, <strong>E</strong>rrors = tỉ lệ lỗi, <strong>D</strong>uration = độ trễ phân vị), bố cục từ trên xuống dưới theo đúng trình tự đọc trong 30 giây (<a href="/courses/observability-monitoring/learn?lessonSlug=obs-4-5-thu-thap-cai-gi">Observability 4.5 — Thật ra thì nên thu thập chỉ số nào</a>):</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Hàng 1 — Dải sức khoẻ tổng (liếc 5 giây)</span><span class="lz-v">Các ô số lớn: <strong>Tổng RPS</strong>, <strong>Tỉ lệ 5xx toàn cổng</strong> (xanh &lt; 0,5%, đỏ &gt; 1%), <strong>p95 toàn cổng</strong>, <strong>Kết nối đang mở</strong> (<code>kong_nginx_connections_total</code>) và <strong>Số máy upstream khoẻ/chết</strong> (<code>kong_upstream_target_health</code> — cần khai <code>upstreams</code> kèm health check).</span></div>
  <div class="lz-layer"><span class="lz-k">Hàng 2 — Chi tiết RED theo từng Route</span><span class="lz-v">Bốn đồ thị đường xếp ngang nhóm theo <code>route</code>: <strong>RPS theo route</strong>, <strong>% 5xx theo route</strong>, <strong>429 &amp; 4xx theo route</strong> và <strong>độ trễ p50 / p95 / p99 theo route</strong>. Chỉ thẳng mặt <em>route nào</em> đang gặp nạn.</span></div>
  <div class="lz-layer"><span class="lz-k">Hàng 3 — Tách lỗi (Gateway vs. Upstream)</span><span class="lz-v">Đặt song song <strong><code>kong_kong_latency_ms</code> p95</strong> và <strong><code>kong_upstream_latency_ms</code> p95</strong> theo từng route, kèm băng thông vào/ra (<code>kong_bandwidth_bytes</code>) để bắt nhanh các API trả JSON khổng lồ quên phân trang.</span></div>
  <div class="lz-layer"><span class="lz-k">Hàng 4 — Sức khoẻ chính Kong &amp; hạ tầng phụ thuộc</span><span class="lz-v">RAM máy ảo Lua (<code>kong_memory_workers_lua_vms_bytes</code>) và mức dùng từ điển dùng chung (<code>kong_memory_lua_shared_dict_bytes</code> — cảnh báo sớm trước khi <code>prometheus_metrics</code> đầy và làm rớt chuỗi!). Với cụm Redis cho rate limit (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-3-2-redis-cum">Bài 3.2</a>), plugin <code>prometheus</code> bản OSS của Kong <em>không</em> xuất trực tiếp chỉ số Redis: cần chạy thêm <code>redis_exporter</code> riêng cho Prometheus kéo, hoặc xem <code>kong_kong_latency_ms</code> như dấu hiệu gián tiếp khi Redis chậm.</span></div>
</div>

<h4>Phép tính ước lượng lực lượng nhãn &amp; RAM (tự tính lại cho dự án của bạn!)</h4>
<p>Trước khi thêm bất kỳ nhãn nào vào chỉ số gateway, hãy nhân nhẩm trên giấy nháp:</p>
<ul>
  <li><strong>Cấu hình lành mạnh (Cổng vào LabFlow, <code>per_consumer: false</code>):</strong> Giả sử có <code>8 route</code>, <code>6 mã trạng thái thường gặp</code>, <code>16 xô độ trễ</code> (con số tròn minh hoạ — hãy tự đếm số dòng <code>le=</code> cố định trong <code>/metrics</code> của Kong), <code>3 histogram độ trễ</code> (request/kong/upstream) và <code>2 node Kong</code>. Bộ đếm mã lỗi ≈ <code>8 × 6 × 2 = 96</code> chuỗi; histogram độ trễ ≈ <code>8 × 16 × 3 × 2 = 768</code> chuỗi (cộng thêm <code>_sum</code>/<code>_count</code>). Tổng chỉ cỡ <strong>~960 chuỗi thời gian hoạt động</strong> — rất nhẹ, nằm gọn trong từ điển dùng chung cố định của Kong và chỉ tốn vài megabyte RAM ở Prometheus!</li>
  <li><strong>Thảm hoạ khi bật nhầm <code>per_consumer: true</code> trên app B2C 20.000 người dùng:</strong> Nhân chính các histogram đó với <code>20.000</code> consumer → <code>20.000 × 8 × 16 × 3 = 7.680.000</code> chuỗi trên mỗi node! Lưu ý chỗ thật sự phình RAM: trên <strong>Kong</strong>, từ điển <code>lua_shared_dict prometheus_metrics</code> có kích thước cố định nên sẽ đầy trước rất sớm rồi bỏ không ghi chuỗi mới; còn phép nhân 7,68 triệu chuỗi → <strong>hàng chục gigabyte RAM</strong> (ước lượng thô mỗi chuỗi hoạt động vài KB) là thứ đánh sập <strong>Prometheus</strong> (hoặc gateway tự viết giữ Map không chặn trần trên heap như Demo 3) — đủ làm chết OOM một VPS 6 GB RAM như <code>cuongthai.com</code> chỉ trong vài phút! Hãy tự thay số đồ án SWP391/LabFlow của bạn vào phép tính (ví dụ 15 route và 3 gói cước <code>plan=&quot;free|pro|enterprise&quot;</code> thay vì ID từng người): nhãn gói bị chặn trần chỉ nhân số chuỗi lên đúng <strong>3 lần</strong>, an toàn cho cả Kong lẫn Prometheus!</li>
</ul>

<h3>5. Chạy thử từng bước: tự dựng bộ đo Prometheus trên gateway mini Node.js + cấu hình Kong 3.9 OSS &amp; Docker Compose</h3>
<p>Chúng ta đi hai lớp rõ ràng. <strong>Lớp 1</strong> là ba kịch bản chạy thật trên <code>127.0.0.1</code> bằng Node.js 22+ thuần (dải cổng của khoá <code>21431–21441</code>, không cần cài thêm gói npm). Mọi khối <code>.out</code> bên dưới đều chép nguyên văn từ kết quả chạy thật trên máy soạn (macOS arm64, <strong>Node v26.8.1</strong> — số mili-giây là của một lần chạy và sẽ khác trên máy bạn). <strong>Lớp 2</strong> là trọn bộ cấu hình <strong>Kong 3.9 OSS + Prometheus + Grafana</strong> bằng Docker Compose để bạn tự chạy trên máy cá nhân.</p>

<h4>Demo 1 — Xuất chuẩn <code>/metrics</code> của Prometheus, nội suy p50/p95/p99 theo route và tách độ trễ Kong vs. Upstream</h4>
<p>Tệp <code>chay/api-gateway-5-2-metrics/01-gateway-prometheus-histogram-va-phan-vi.mjs</code> bật <code>rooms-service</code> (<code>:21431</code>, nhanh ~12 ms), <code>booking-service</code> (<code>:21432</code>, đa số ~32 ms nhưng cứ 8 lượt có 1 lượt truy vấn CSDL chậm ~240 ms), gateway mini (<code>:21433</code>, thêm <code>slow-plugin-route</code> giả lập plugin gateway chậm 115 ms), và một cổng Status nội bộ riêng (<code>:21434</code>) trả <code>/metrics</code> đúng định dạng văn bản Prometheus:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Trích chay/api-gateway-5-2-metrics/01-gateway-prometheus-histogram-va-phan-vi.mjs</span>
<span class="tok-comment">// Cập nhật các xô cộng dồn trong RAM (micro-giây) và nội suy tuyến tính giống PromQL histogram_quantile</span>
observeHistogram(name, labels, valueMs, buckets = LATENCY_BUCKETS) {
  <span class="tok-comment">// ... khởi tạo mảng xô nếu chưa có ...</span>
  for (const b of h.buckets) {
    if (valueMs &lt;= b.le) b.count += 1;
  }
  h.infCount += 1;
  h.sum += valueMs;
  h.count += 1;
}

function histogramQuantile(q, bucketCounts, totalCount) {
  if (totalCount === 0) return 0;
  const rank = q * totalCount;
  let prevBound = 0, prevCount = 0;
  for (const { le, count } of bucketCounts) {
    if (count &gt;= rank) {
      if (le === Infinity) return prevBound;
      const inBucket = count - prevCount;
      if (inBucket &lt;= 0) return le;
      return prevBound + (le - prevBound) * ((rank - prevCount) / inBucket);
    }
    prevBound = le;
    prevCount = count;
  }
  return prevBound;
}</code></pre>

<p>Chạy <code>node chay/api-gateway-5-2-metrics/01-gateway-prometheus-histogram-va-phan-vi.mjs</code> — kết quả thật:</p>
<div class="out">=== 1) BAN LUU LUONG THAT QUA GATEWAY MINI (100 request) ===
Da gui xong: rooms-route=60, bookings-route=30, slow-plugin-route=10 (tong 100 request HTTP 200)

=== 2) TRICH DOAN PROMETHEUS TEXT EXPOSITION TU :21434/metrics ===
# HELP kong_http_requests_total HTTP status codes per service/route in mini-gateway
# TYPE kong_http_requests_total counter
kong_http_requests_total{service=&quot;rooms-service&quot;,route=&quot;rooms-route&quot;,code=&quot;200&quot;} 60
kong_http_requests_total{service=&quot;booking-service&quot;,route=&quot;bookings-route&quot;,code=&quot;200&quot;} 30
kong_http_requests_total{service=&quot;rooms-service&quot;,route=&quot;slow-plugin-route&quot;,code=&quot;200&quot;} 10
# HELP kong_request_latency_ms Total time spent serving a request in ms
# TYPE kong_request_latency_ms histogram
kong_request_latency_ms_bucket{service=&quot;booking-service&quot;,route=&quot;bookings-route&quot;,le=&quot;5&quot;} 0
kong_request_latency_ms_bucket{service=&quot;booking-service&quot;,route=&quot;bookings-route&quot;,le=&quot;10&quot;} 0
kong_request_latency_ms_bucket{service=&quot;booking-service&quot;,route=&quot;bookings-route&quot;,le=&quot;25&quot;} 0
kong_request_latency_ms_bucket{service=&quot;booking-service&quot;,route=&quot;bookings-route&quot;,le=&quot;50&quot;} 27
kong_request_latency_ms_bucket{service=&quot;booking-service&quot;,route=&quot;bookings-route&quot;,le=&quot;100&quot;} 27
kong_request_latency_ms_bucket{service=&quot;booking-service&quot;,route=&quot;bookings-route&quot;,le=&quot;150&quot;} 27
kong_request_latency_ms_bucket{service=&quot;booking-service&quot;,route=&quot;bookings-route&quot;,le=&quot;250&quot;} 30
kong_request_latency_ms_bucket{service=&quot;booking-service&quot;,route=&quot;bookings-route&quot;,le=&quot;500&quot;} 30
kong_request_latency_ms_bucket{service=&quot;booking-service&quot;,route=&quot;bookings-route&quot;,le=&quot;1000&quot;} 30
kong_request_latency_ms_bucket{service=&quot;booking-service&quot;,route=&quot;bookings-route&quot;,le=&quot;+Inf&quot;} 30
kong_request_latency_ms_sum{service=&quot;booking-service&quot;,route=&quot;bookings-route&quot;} 1673.3

=== 3) SO SANH DO TRE TOAN CUC (CHE GIAU SU CO) VS TUNG ROUTE ===
TOAN GATEWAY (gop)   | n=100 | avg= 39.3ms | p50= 22.5ms | p95=140.0ms | p99=216.7ms
rooms-route          | n= 60 | avg= 15.6ms | p50= 17.5ms | p95= 24.3ms | p99= 24.9ms
bookings-route       | n= 30 | avg= 55.8ms | p50= 38.9ms | p95=200.0ms | p99=240.0ms
slow-plugin-route    | n= 10 | avg=132.1ms | p50=125.0ms | p95=147.5ms | p99=149.5ms

=== 4) TACH DO TRE KONG VS UPSTREAM (p95) DE KHOANH VUNG ===
rooms-route        | kong_p95=  4.8ms | upstream_p95= 24.3ms -&gt; KHOE MANH
bookings-route     | kong_p95=  4.8ms | upstream_p95=200.0ms -&gt; UPSTREAM CHAM (duoi cham booking-service)
slow-plugin-route  | kong_p95=147.5ms | upstream_p95= 24.3ms -&gt; GATEWAY CHAM (plugin / Redis)</div>

<p>Hãy soi kỹ Mục 3 và Mục 4 của output thật đó! Thứ nhất, <code>bookings-route</code> có trung bình rất êm (<strong><code>55,8 ms</code></strong>) và trung vị p50 chỉ <strong><code>38,9 ms</code></strong> — nhưng p95 vọt lên <strong><code>200,0 ms</code></strong> và p99 chạm <strong><code>240,0 ms</code></strong>! Thứ hai, nhìn Mục 4: trên <code>bookings-route</code> ta thấy <code>kong_p95 = 4,8 ms</code> so với <code>upstream_p95 = 200,0 ms</code> (chỉ thẳng vào <code>booking-service</code>), còn trên <code>slow-plugin-route</code> kết quả đảo ngược hoàn toàn thành <code>kong_p95 = 147,5 ms</code> so với <code>upstream_p95 = 24,3 ms</code> (chứng minh nghẽn nằm trong plugin của gateway hoặc Redis!).</p>

<h4>Demo 2 — Tách tỉ lệ lỗi <code>4xx</code>, <code>429</code> và <code>5xx</code> (kèm phân biệt <code>source=&quot;kong&quot;</code> vs. <code>source=&quot;service&quot;</code>)</h4>
<p>Tệp <code>chay/api-gateway-5-2-metrics/02-ti-le-loi-4xx-429-5xx-va-co-lap-su-co.mjs</code> bắn lưu lượng hỗn hợp qua ba route: <code>rooms-route</code> khoẻ mạnh (nhưng bị bot spam vượt hạn mức gây <code>429</code> và sai key gây <code>401</code>), <code>bookings-route</code> gặp lỗi nội bộ <code>500</code> từ service, và <code>notify-route</code> trỏ vào cổng <code>21437</code> đang tắt nên gateway trả <code>502</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Trích chay/api-gateway-5-2-metrics/02-ti-le-loi-4xx-429-5xx-va-co-lap-su-co.mjs</span>
<span class="tok-comment">// Phân biệt lỗi do Kong tự phát sinh (401/429/502) với lỗi do service phía sau trả về (200/500)</span>
try {
  const up = await fetch(&#96;http://&#36;{HOST}:&#36;{matched.port}&#36;{req.url}&#96;);
  const body = await up.text();
  incMetric(matched.service, matched.route, up.status, &#39;service&#39;);
  res.writeHead(up.status, { &#39;content-type&#39;: &#39;application/json&#39; });
  res.end(body);
} catch {
  incMetric(matched.service, matched.route, 502, &#39;kong&#39;);
  res.writeHead(502, { &#39;content-type&#39;: &#39;application/json&#39; });
  res.end(JSON.stringify({ message: &#39;Bad Gateway: upstream unreachable&#39; }));
}</code></pre>

<p>Chạy <code>node chay/api-gateway-5-2-metrics/02-ti-le-loi-4xx-429-5xx-va-co-lap-su-co.mjs</code> — kết quả thật:</p>
<div class="out">=== 1) DONG CHI SO kong_http_requests_total THEO ROUTE &amp; NGUON LOI ===
kong_http_requests_total{service=&quot;booking-service&quot;,route=&quot;bookings-route&quot;,code=&quot;200&quot;,source=&quot;service&quot;} 17
kong_http_requests_total{service=&quot;booking-service&quot;,route=&quot;bookings-route&quot;,code=&quot;500&quot;,source=&quot;service&quot;} 3
kong_http_requests_total{service=&quot;notify-service&quot;,route=&quot;notify-route&quot;,code=&quot;502&quot;,source=&quot;kong&quot;} 6
kong_http_requests_total{service=&quot;rooms-service&quot;,route=&quot;rooms-route&quot;,code=&quot;200&quot;,source=&quot;service&quot;} 16
kong_http_requests_total{service=&quot;rooms-service&quot;,route=&quot;rooms-route&quot;,code=&quot;401&quot;,source=&quot;kong&quot;} 5
kong_http_requests_total{service=&quot;rooms-service&quot;,route=&quot;rooms-route&quot;,code=&quot;429&quot;,source=&quot;kong&quot;} 12

=== 2) BANG PHAN TICH TI LE LOI: CACH TINH NGAY THO VS CACH TINH CHUAN SRE ===
rooms-route     | n=33 | gop_non200= 51.5% | 401/4xx= 15.2% | 429= 36.4% | 5xx_SLO=  0.0% -&gt; KHONG BAO DONG (chi chan bot 429 &amp; sai key 401)
bookings-route  | n=20 | gop_non200= 15.0% | 401/4xx=  0.0% | 429=  0.0% | 5xx_SLO= 15.0% -&gt; BAO DONG: Loi 500 ben trong booking-service!
notify-route    | n= 6 | gop_non200=100.0% | 401/4xx=  0.0% | 429=  0.0% | 5xx_SLO=100.0% -&gt; BAO DONG KHAN: Upstream chet (502 tu Kong)!</div>

<p>Nhìn dòng <code>rooms-route</code>: cách tính ngây thơ &quot;gộp mọi mã khác 200&quot; báo động đỏ tới <strong><code>51,5%</code> lỗi</strong> trong khi <code>rooms-service</code> khoẻ 100%! Khi tách riêng <code>429</code> (<code>36,4%</code>) và <code>401</code> (<code>15,2%</code>), tỉ lệ <code>5xx_SLO</code> về đúng <code>0,0%</code> (không báo động giả), đồng thời chỉ đích danh hai sự cố thật: <code>bookings-route</code> (<code>15,0%</code> lỗi <code>500</code> từ <code>source=&quot;service&quot;</code>) và <code>notify-route</code> (<code>100,0%</code> lỗi <code>502</code> từ <code>source=&quot;kong&quot;</code> do container upstream đã chết).</p>

<h4>Demo 3 — Đo trực tiếp bùng nổ nhãn (Cardinality Explosion) và cô lập cổng <code>/metrics</code></h4>
<p>Tệp <code>chay/api-gateway-5-2-metrics/03-bay-bung-no-nhan-cardinality-va-bao-ve-metrics.mjs</code> gửi 200 request vào <code>/v1/bookings/1001..1200</code> từ 50 consumer khác nhau cộng thêm 30 URL <code>404</code> do bot quét, đo số chuỗi thời gian sinh ra ở 3 cách gắn nhãn, rồi kiểm tra <code>/metrics</code> bị chặn <code>404</code> trên cổng proxy công khai <code>:21440</code> và chỉ mở trên cổng Status nội bộ <code>:21441</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Trích chay/api-gateway-5-2-metrics/03-bay-bung-no-nhan-cardinality-va-bao-ve-metrics.mjs</span>
<span class="tok-comment">// Ghi cùng một luồng request vào 3 cách gắn nhãn để đo số chuỗi thời gian và dung lượng payload /metrics</span>
const isBookingDetail = /^&#92;/v1&#92;/bookings&#92;/&#92;d+$/.test(req.url);
const routeTemplate = isBookingDetail ? &#39;bookings-detail-route&#39; : &#39;unmatched-route&#39;;

inc(safeByRoute, &#96;kong_http_requests_total{route=&quot;&#36;{routeTemplate}&quot;,code=&quot;&#36;{code}&quot;}&#96;);
inc(perConsumer, &#96;kong_http_requests_total{route=&quot;&#36;{routeTemplate}&quot;,consumer=&quot;&#36;{consumer}&quot;,code=&quot;&#36;{code}&quot;}&#96;);
inc(rawUrlDanger, &#96;kong_http_requests_total{path=&quot;&#36;{req.url}&quot;,code=&quot;&#36;{code}&quot;}&#96;);</code></pre>

<p>Chạy <code>node chay/api-gateway-5-2-metrics/03-bay-bung-no-nhan-cardinality-va-bao-ve-metrics.mjs</code> — kết quả thật:</p>
<div class="out">=== 1) GUI 200 REQUEST (50 CONSUMER KHAC NHAU, 200 BOOKING ID + 30 URL 404 QUET BOT) ===

=== 2) SO SANH SO CHUOI THOI GIAN (TIME SERIES) &amp; KICH THUOC /metrics ===
1. Chuan (theo route template)           | series=   2 (x  1) | payload=   135 bytes (x  1)
2. Bat per_consumer (50 user + 30 bot)   | series=  80 (x 40) | payload=  6962 bytes (x 52)
3. Nguy hiem (nhan bang URL tho)         | series= 230 (x115) | payload= 14711 bytes (x109)

=== 3) KIEM TRA CO LAP CONG /metrics (CONG KHAI VS NOI BO) ===
Cong proxy cong khai (:21440/metrics) -&gt; HTTP 404 ({&quot;message&quot;:&quot;no Route matched with those values&quot;})
Cong status noi bo   (:21441/metrics) -&gt; HTTP 200
# TYPE kong_http_requests_total counter
kong_http_requests_total{route=&quot;bookings-detail-route&quot;,code=&quot;200&quot;} 200
kong_http_requests_total{route=&quot;unmatched-route&quot;,code=&quot;404&quot;} 30</div>

<p>Mới chỉ 230 request mà số chuỗi thời gian đã phình <strong>gấp 40 lần</strong> (payload <strong>gấp ~52 lần</strong>) với <code>per_consumer</code> và <strong>gấp 115 lần</strong> (payload <strong>gấp ~109 lần</strong>) với URL thô — và khác với cách gắn theo mẫu route (luôn đứng im ở đúng <strong>2 chuỗi</strong> kể cả sau 10 triệu lượt đặt phòng!), nhãn URL thô sẽ phình vô hạn trong Prometheus hoặc heap của gateway tự viết tới khi cạn sạch RAM!</p>

<h4>Cách cấu hình tương đương bằng Kong 3.9 OSS + Prometheus + Grafana (Docker Compose)</h4>
<p><em>(Lưu ý: máy soạn không cài Docker, Kong, Prometheus hay Grafana nên các tệp cấu hình và lệnh <code>curl</code> dưới đây chưa chạy trên máy soạn và không kèm khối <code>.out</code>; hành vi tương đương đã chạy kiểm chứng ở Demo 1–3 phía trên. Tài liệu mới trên <code>developer.konghq.com</code> viết cho các bản có giấy phép mới hơn nên nếu bạn dùng khác <code>kong:3.9</code> hãy đối chiếu lại trang tài liệu chính thức.)</em></p>

<p><strong>1) Tệp khai báo DB-less <code>kong.yml</code> (<code>_format_version: &quot;3.0&quot;</code>) có <code>upstreams</code> kèm active health check, bật <code>key-auth</code> và plugin mã nguồn mở <code>prometheus</code>:</strong></p>
<pre><code class="language-yaml"><span class="tok-comment"># kong.yml (DB-less cho kong:3.9 OSS — chưa chạy trên máy soạn, cần Docker)</span>
_format_version: &quot;3.0&quot;
_transform: true

consumers:
  - username: labflow-web
    keyauth_credentials:
      - key: demo-key-web

<span class="tok-comment"># Khai báo upstreams kèm active healthcheck để kong_upstream_target_health xuất được số liệu thật</span>
upstreams:
  - name: rooms-upstream
    healthchecks:
      active:
        type: http
        http_path: &quot;/&quot;
        healthy:
          interval: 5
          successes: 1
        unhealthy:
          interval: 5
          http_failures: 2
          timeouts: 2
    targets:
      - target: rooms-service:8080
        weight: 100

  - name: bookings-upstream
    healthchecks:
      active:
        type: http
        http_path: &quot;/&quot;
        healthy:
          interval: 5
          successes: 1
        unhealthy:
          interval: 5
          http_failures: 2
          timeouts: 2
    targets:
      - target: booking-service:8080
        weight: 100

services:
  - name: rooms-service
    protocol: http
    host: rooms-upstream           <span class="tok-comment"># Trỏ tới upstream phía trên; cổng thật (:8080) lấy từ targets</span>
    port: 80
    routes:
      - name: rooms-route
        paths: [&quot;/v1/rooms&quot;]
        strip_path: false

  - name: booking-service
    protocol: http
    host: bookings-upstream
    port: 80
    routes:
      - name: bookings-route
        paths: [&quot;/v1/bookings&quot;]
        strip_path: false

plugins:
  <span class="tok-comment"># Kiểm tra x-api-key trên cổng proxy (:8000); KHÔNG ảnh hưởng cổng Status API (:8100/metrics)</span>
  - name: key-auth
    config:
      key_names: [&quot;x-api-key&quot;]

  <span class="tok-comment"># Bật plugin prometheus (mã nguồn mở trong kong:3.9) ở mức toàn cục (mảng xô cố định trong mã plugin)</span>
  - name: prometheus
    config:
      per_consumer: false          <span class="tok-comment"># MẶC ĐỊNH false — tránh bùng nổ nhãn (cardinality explosion)!</span>
      status_code_metrics: true    <span class="tok-comment"># Xuất kong_http_requests_total theo service/route/code</span>
      latency_metrics: true        <span class="tok-comment"># Xuất 3 histogram: request, kong, upstream (đơn vị ms)</span>
      bandwidth_metrics: true      <span class="tok-comment"># Xuất kong_bandwidth_bytes (vào / ra)</span>
      upstream_health_metrics: true <span class="tok-comment"># Xuất kong_upstream_target_health (0/1) cho các upstream đã khai</span></code></pre>

<p><strong>2) Tệp <code>prometheus.yml</code> kéo chỉ số từ cổng Status API nội bộ của Kong (<code>:8100/metrics</code>):</strong></p>
<pre><code class="language-yaml"><span class="tok-comment"># prometheus.yml (chưa chạy trên máy soạn — cần Docker + prom/prometheus)</span>
global:
  scrape_interval: 15s
  evaluation_interval: 15s

scrape_configs:
  - job_name: &quot;kong-gateway&quot;
    metrics_path: /metrics
    static_configs:
      - targets: [&quot;kong:8100&quot;]  <span class="tok-comment"># Gọi Status API nội bộ trong mạng Docker, KHÔNG mở :8100 ra Internet!</span></code></pre>

<p><strong>3) Tệp <code>docker-compose.yml</code> nối hai container echo giả lập upstream (<code>rooms-service</code>, <code>booking-service</code>), <code>kong:3.9</code>, Prometheus và Grafana an toàn trong mạng Docker riêng:</strong></p>
<pre><code class="language-yaml"><span class="tok-comment"># docker-compose.yml (chưa chạy trên máy soạn — cần Docker)</span>
services:
  rooms-service:
    image: mendhak/http-https-echo       <span class="tok-comment"># Nghe HTTP :8080 trong labflow-net; trả 200 JSON cho mọi đường dẫn</span>
    networks: [labflow-net]

  booking-service:
    image: mendhak/http-https-echo       <span class="tok-comment"># Nghe HTTP :8080 trong labflow-net; trả 200 JSON cho mọi đường dẫn</span>
    networks: [labflow-net]

  kong:
    image: kong:3.9
    depends_on: [rooms-service, booking-service]
    environment:
      KONG_DATABASE: &quot;off&quot;
      KONG_DECLARATIVE_CONFIG: /etc/kong/kong.yml
      KONG_ADMIN_LISTEN: 127.0.0.1:8001   <span class="tok-comment"># Khoá Admin API chỉ nghe loopback</span>
      KONG_STATUS_LISTEN: 0.0.0.0:8100    <span class="tok-comment"># Chỉ nghe trong mạng Docker nội bộ; KHÔNG publish cổng 8100 ra ngoài!</span>
    volumes:
      - ./kong.yml:/etc/kong/kong.yml:ro
    ports:
      - &quot;127.0.0.1:8000:8000&quot;             <span class="tok-comment"># Chỉ mở cổng proxy, và chỉ cho chính máy bạn</span>
    networks: [labflow-net]

  prometheus:
    image: prom/prometheus:latest
    volumes:
      - ./prometheus.yml:/etc/prometheus/prometheus.yml:ro
    ports:
      - &quot;127.0.0.1:9090:9090&quot;             <span class="tok-comment"># Chỉ cho truy cập từ localhost trên máy dev</span>
    networks: [labflow-net]

  grafana:
    image: grafana/grafana:latest
    ports:
      - &quot;127.0.0.1:3000:3000&quot;             <span class="tok-comment"># Thêm nguồn dữ liệu http://prometheus:9090 trong Grafana UI</span>
    networks: [labflow-net]

networks:
  labflow-net:
    driver: bridge</code></pre>

<p><strong>4) Tạo lưu lượng và kiểm tra <code>/metrics</code> trên máy bạn (luôn gán khoá mẫu vào biến shell trước):</strong></p>
<pre><code class="language-bash"><span class="tok-comment"># Gán khoá mẫu vào biến shell trước khi gọi curl (chưa chạy trên máy soạn)</span>
KEY_WEB=demo-key-web

<span class="tok-comment"># 1) Tạo lưu lượng có xác thực qua cổng proxy :8000 (thử bỏ -H để kiểm chứng 401 từ key-auth!)</span>
curl -s -o /dev/null -w &quot;%{http_code}&#92;n&quot; -H &quot;x-api-key: $KEY_WEB&quot; http://127.0.0.1:8000/v1/rooms
curl -s -o /dev/null -w &quot;%{http_code}&#92;n&quot; -H &quot;x-api-key: $KEY_WEB&quot; http://127.0.0.1:8000/v1/bookings

<span class="tok-comment"># 2) Xác nhận cổng proxy công khai :8000 KHÔNG lộ /metrics (phải trả 404)</span>
curl -i http://127.0.0.1:8000/metrics

<span class="tok-comment"># 3) Xem định dạng Prometheus từ Status API bên trong container Kong (:8100/metrics)</span>
docker compose exec kong curl -s http://127.0.0.1:8100/metrics | grep -E &quot;kong_(http_requests_total|request_latency_ms_bucket|kong_latency_ms_bucket|upstream_latency_ms_bucket|upstream_target_health)&quot; | head -n 30</code></pre>

<p><strong>Điều bạn SẼ thấy trên máy mình:</strong> Vì <code>rooms-service</code> và <code>booking-service</code> chạy <code>mendhak/http-https-echo</code> trên cổng <code>8080</code> trong mạng <code>labflow-net</code> và plugin <code>key-auth</code> kiểm tra <code>x-api-key</code>, Lệnh 1 in mã <code>200</code> cho cả hai route (còn nếu bỏ <code>-H &quot;x-api-key: $KEY_WEB&quot;</code> sẽ nhận <code>401</code>). Lệnh 2 trả về <strong><code>HTTP 404</code></strong> (<code>no Route matched with those values</code>), chứng minh khách ngoài Internet không thể kéo trộm chỉ số của bạn. Lệnh 3 in ra các dòng Prometheus tương đương Demo 1 — bộ đếm <code>kong_http_requests_total</code> theo <code>service</code>/<code>route</code>/<code>code</code>, các dòng xô cố định <code>_bucket{le=&quot;...&quot;}</code> của Kong (hãy nhìn kỹ các mốc <code>le=</code> thật trên container <code>kong:3.9</code> của bạn!), cùng <code>kong_upstream_target_health</code> = <code>1</code> cho <code>rooms-upstream</code> và <code>bookings-upstream</code> — dữ liệu sẽ lên ngay Prometheus (<code>http://127.0.0.1:9090</code>) để bạn dựng đồ thị RED trên Grafana (<code>http://127.0.0.1:3000</code>).</p>

<h3>6. Góc kẻ xấu, sự cố thật và bảo vệ hệ thống đo đạc</h3>
<p>Nhiều lập trình viên tưởng <code>/metrics</code> vô hại — &quot;chỉ là mấy con số đếm, có mật khẩu đâu!&quot; — cho tới khi thấy cách kẻ xấu khai thác:</p>
<ul>
  <li><strong>Dò la bản đồ nội bộ qua cổng <code>/metrics</code> bị hở (OWASP API8:2023 — Cấu hình bảo mật sai):</strong> Nếu ai đó lỡ tạo route đẩy <code>/metrics</code> ra cổng công khai <code>:8000</code> hoặc mở cổng Status/Admin ra <code>0.0.0.0</code> trên VPS mà không có tường lửa, bất kỳ ai ngoài Internet chỉ cần <code>curl</code> một phát là đọc trọn bản vẽ hệ thống: tên mọi microservice nội bộ (<code>billing-internal</code>, <code>admin-export</code>), tên mọi route, khung giờ cao điểm (chọn đúng giờ để đánh DDoS), trạng thái máy nào đang yếu, và — nếu lỡ bật <code>per_consumer: true</code> — cả danh sách tên đối tác đang hoạt động!</li>
  <li><strong>Bom lực lượng nhãn (Cardinality Bomb / Metrics DoS):</strong> Khi một gateway tự viết (Node.js/Spring) hay bộ xuất chỉ số cấu hình ẩu gắn URL thô, query string hoặc <code>User-Agent</code> vào nhãn Prometheus, kẻ tấn công chẳng cần lỗ hổng phức tạp — chỉ cần chạy script bắn 100.000 request vào các đường dẫn <code>404</code> ngẫu nhiên (<code>/scan-1</code>..<code>/scan-100000</code>). Trên gateway tự viết hoặc Prometheus, mỗi lượt gọi đẻ thêm chuỗi nhãn mới trong RAM cho tới khi hệ điều hành giết OOM (<code>exit 137</code>). Trên chính Kong, vùng <code>lua_shared_dict prometheus_metrics</code> dung lượng cố định sẽ đầy và bỏ không ghi chuỗi mới thay vì làm Kong OOM, khiến dashboard mất số! Và trên một VPS 6 GB RAM chạy chung cả PostgreSQL lẫn Redis cùng Prometheus hoặc gateway tự viết như <code>cuongthai.com</code>, một tiến trình đo đạc phình RAM sẽ kéo chết cả máy chủ!</li>
  <li><strong>Bán kính cháy lan cấu hình &amp; giám sát ngoài băng (bài học từ sự cố Meta 04/10/2021):</strong> Theo <a href="https://engineering.fb.com/2021/10/05/networking-traffic/outage-details/" target="_blank" rel="noopener">bài phân tích chính thức của Meta Engineering</a>, một thay đổi cấu hình lỗi ở mạng xương sống đã cắt đứt kết nối toàn cục và rút quảng bá BGP. Bài học cho hệ thống đo đạc ở gateway có hai vế: luôn kiểm thử mọi sửa đổi cấu hình plugin/scrape trên staging trước khi đẩy rộng; và đừng bao giờ phụ thuộc <em>duy nhất</em> vào Prometheus nằm sau chính cổng gateway đó — hãy đặt thêm bộ thăm dò từ bên ngoài gọi vào URL công khai!</li>
</ul>

<div class="callout danger"><p><strong>Kịch bản &quot;Kong mù số + Prometheus chết OOM&quot;:</strong> Bạn bật <code>per_consumer: true</code> (hoặc gắn nhãn URL thô ở gateway tự viết) ngay trước đợt sinh viên FPTU đăng ký tín chỉ/phòng lab đông nghịt. Giữa cao điểm, hai chỗ hỏng xảy ra song song: <strong>phía Kong</strong>, vùng từ điển dung lượng cố định <code>lua_shared_dict prometheus_metrics</code> đầy tràn, ghi lỗi và rớt các chuỗi mới nên dashboard thiếu số; <strong>phía Prometheus</strong> (hoặc heap không chặn trần của gateway tự viết), nuốt hàng triệu chuỗi khiến RAM phình mạnh, scrape bị hết giờ hoặc chết OOM (<code>exit 137</code>) — kết quả là Grafana mù tịt ngay đúng phút <code>booking-service</code> bắt đầu văng <code>500</code> hàng loạt! <strong>Nguyên tắc sắt:</strong> nhãn của chỉ số gateway phải luôn bị chặn trần (<code>service</code>, <code>route</code>, <code>code</code>, <code>source</code>) để hệ thống đo đạc nhẹ nhất và sáng mắt nhất đúng lúc lưu lượng căng nhất.</p></div>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Cô lập <code>/metrics</code> trên cổng Status nội bộ</div><div class="lz-nsub">Chỉ phục vụ <code>/metrics</code> qua <code>KONG_STATUS_LISTEN</code> (vd <code>:8100</code>) trong mạng VPC/Docker nội bộ — tuyệt đối không mở trên <code>:8000</code> hay qua Admin API <code>:8001</code> ra Internet.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Chặn trần lực lượng nhãn thật gắt</div><div class="lz-nsub">Giữ <code>per_consumer: false</code>, gắn nhãn theo mẫu route đã khớp (không dùng URL thô hay IP), và gom mọi lượt quét <code>404</code> lạ vào một nhóm cố định duy nhất.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Tách <code>5xx</code> SLO khỏi <code>429</code> và <code>4xx</code></div><div class="lz-nsub">Đặt <code>429</code> trên biểu đồ riêng để việc chặn bot không tạo báo động giả, và luôn tách độ trễ p95 của <code>kong</code> khỏi <code>upstream</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Giám sát chính đường ống đo đạc</div><div class="lz-nsub">Theo dõi <code>up{job=&quot;kong-gateway&quot;}</code>, thời gian kéo scrape và <code>kong_memory_lua_shared_dict_bytes</code> để phát hiện sớm mất kết nối kéo hoặc từ điển dùng chung cố định sắp đầy (rớt chuỗi mới) trước khi sự cố xảy ra.</div></div></div>
</div>

<h3>Ở công ty làm thế nào</h3>
<ul>
  <li><strong>Lưu <code>kong.yml</code>, <code>prometheus.yml</code> và tệp JSON dashboard Grafana trong Git kèm review PR chặt:</strong> Dashboard và cấu hình thu thập chỉ số được quản lý như mã nguồn (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-1-3-khai-bao">Bài 1.3</a>). Người review kiểm kỹ: <code>per_consumer</code> có đang là <code>false</code> không, route mới có bị rơi vào URL thô không, và câu PromQL đã cộng gộp <code>sum by (le, route)</code> trước khi gọi <code>histogram_quantile()</code> chưa.</li>
  <li><strong>Kiểm tải và đo lực lượng nhãn trên staging trước khi lên production:</strong> Trước khi phát hành route hay plugin mới, đội bắn thử cả luồng bình thường lẫn luồng <code>404</code> ngẫu nhiên lên staging để chắc chắn tổng số chuỗi thời gian và thời gian scrape không tăng bất thường.</li>
  <li><strong>Khoá chặt Admin API và mọi cổng đo đạc khỏi Internet:</strong> Admin API của Kong (<code>:8001</code>) không bao giờ mở ra ngoài (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-8-3-bao-mat-admin">Bài 8.3</a>); Status API (<code>:8100/metrics</code>), Prometheus (<code>:9090</code>) và Grafana (<code>:3000</code>) nằm sau mạng nội bộ / VPN / phân quyền SSO. Mỗi client vẫn dùng khoá riêng có hạn thu hồi được — còn phân tích theo từng khách thì tra từ access log (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-5-1-log">Bài 5.1</a>) hoặc gắn nhãn gói cước bị chặn trần (<code>plan=&quot;free|pro&quot;</code>) chứ không đưa ID khách vào Prometheus.</li>
  <li><strong>Theo dõi p95/p99 và tỉ lệ 5xx từng route liên tục — và gắn thẳng vào tiêu chí quay lui canary:</strong> Khi triển khai canary (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-6-2-canary">Bài 6.2</a>), đội viết sẵn tiêu chí quay lui bằng con số cụ thể — ví dụ: <em>&quot;nếu tỉ lệ <code>5xx</code> nhánh canary vượt 1% hoặc <code>upstream</code> p95 tăng quá 30% so với bản cũ trong 3 phút liên tiếp thì lập tức hạ trọng số về 0%.&quot;</em></li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>[Intern / Fresher] &quot;Vì sao ở API Gateway phải đo độ trễ p95, p99 theo từng route thay vì chỉ xem thời gian phản hồi trung bình của cả gateway?&quot;</strong><br>
    <em>Trả lời mẫu:</em> Số trung bình che giấu nhóm đuôi chậm — nếu 95% request mất 20 ms và 5% mất 500 ms thì trung bình trông vẫn êm (~44 ms) nhưng cứ 20 người lại có 1 người đứng chờ nửa giây. Ngoài ra, gộp chung cả gateway sẽ khiến các route nhẹ gọi nhiều (như <code>GET /v1/rooms</code> có cache) làm loãng và che mất một route quan trọng đang chậm (như <code>POST /v1/bookings</code>). Đo p95/p99 theo từng route chỉ thẳng điểm nghẽn người dùng đang chịu.<br>
    <em>Câu hỏi đào sâu &quot;vì sao&quot;:</em> &quot;Sao không theo dõi luôn p100 (độ trễ lớn nhất)?&quot; — Vì chỉ một gói mạng bị truyền lại bất thường hay một lần GC lẻ trong cả triệu request cũng đẩy p100 lên 10 giây, gây nhiễu vô ích; p95 và p99 phản ánh đúng xu hướng đuôi chậm có hệ thống mà không bị một ngoại lệ duy nhất đánh lừa.<br>
    <em>Lỗi hay gặp:</em> Nói nhầm &quot;p95 là trung bình của 5% request chậm nhất&quot; — sai! p95 là mốc ngưỡng mà 95% request hoàn thành nhanh hơn mức đó.</li>
  <li><strong>[1–2 năm Backend] &quot;Grafana báo p95 của <code>bookings-route</code> vọt từ 45 ms lên 280 ms và tổng phản hồi khác 200 lên 35%. Bạn khoanh vùng trong 60 giây bằng chỉ số Prometheus của Kong thế nào?&quot;</strong><br>
    <em>Trả lời mẫu:</em> Hai bước kiểm ngay lập tức. Bước 1: tách nhóm khác 200 thành <code>5xx</code>, <code>429</code> và <code>4xx</code> — nếu 35% đó chủ yếu là <code>429</code> thì Kong đang chặn bão gọi vượt hạn mức chứ hệ thống không sập; nếu là <code>5xx</code> thì xem <code>502</code>/<code>504</code> (upstream chết/treo) hay <code>500</code> (lỗi bên trong <code>booking-service</code>). Bước 2: so <code>kong_kong_latency_ms</code> p95 với <code>kong_upstream_latency_ms</code> p95 trên <code>bookings-route</code> — <code>kong</code> cao thì kiểm tra plugin/Redis, còn <code>upstream</code> cao thì chỉ thẳng vào <code>booking-service</code> hoặc PostgreSQL.<br>
    <em>Câu hỏi đào sâu &quot;vì sao&quot;:</em> &quot;Khi Prometheus đã chứng minh <code>upstream</code> p95 vọt 280 ms, Prometheus có chỉ ra được câu SQL nào chậm không?&quot; — Không; chỉ số cho biết <em>ở đâu và lúc nào</em>. Sau đó ta chuyển sang log truy cập (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-5-1-log">Bài 5.1</a>) hoặc trace phân tán (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-5-3-tracing">Bài 5.3</a>) để soi đúng span chậm.<br>
    <em>Lỗi hay gặp:</em> Coi lỗi <code>429</code> là lỗi hệ thống rồi đi khởi động lại container backend vốn đang khoẻ mạnh khi bị bot tấn công.</li>
  <li><strong>[2–3 năm / Mid-Senior] &quot;Hệ thống chạy 4 node Kong sau load balancer. Đồng nghiệp viết <code>avg(histogram_quantile(0.95, rate(kong_request_latency_ms_bucket[5m])))</code> trên Grafana. Câu đó sai ở đâu và sửa lại thế nào?&quot;</strong><br>
    <em>Trả lời mẫu:</em> Phân vị không có tính tuyến tính nên không được phép lấy trung bình — trung bình 4 số p95 của 4 node cho ra con số vô nghĩa về toán học, đặc biệt khi lưu lượng chia không đều hoặc một node đang chậm. Cách viết đúng là cộng gộp tốc độ các xô <code>_bucket</code> qua mọi node trước (giữ lại nhãn <code>le</code>), rồi mới gọi <code>histogram_quantile</code> đúng một lần ở ngoài: <code>histogram_quantile(0.95, sum by (le, route) (rate(kong_request_latency_ms_bucket[5m])))</code>.<br>
    <em>Câu hỏi đào sâu &quot;vì sao&quot;:</em> &quot;Điều gì xảy ra nếu một gateway tự viết hay bộ xuất chỉ số chỉ đặt xô tới <code>le=&quot;100&quot;</code> (100 ms) mà upstream chậm tới 600 ms — và với xô cố định của Kong thì xử lý thế nào?&quot; — Mọi request chậm vượt xô hữu hạn cuối rơi hết vào <code>le=&quot;+Inf&quot;</code>, khiến <code>histogram_quantile</code> bị chặn trần ở đúng mốc hữu hạn lớn nhất (<code>100 ms</code>), biến sự cố 600 ms thành con số giả 100 ms! Ở gateway/service tự đo, hãy đặt xô phủ cả mốc SLO lẫn mốc timeout; còn trên Kong (nơi plugin <code>prometheus</code> dùng mảng xô cố định không chỉnh được trong <code>kong.yml</code>), hãy xem các mốc <code>le=</code> thật trong <code>/metrics</code> của <code>kong:3.9.5</code> và đếm tốc độ request vượt mốc cuối bằng <code>rate(_count[5m]) - ignoring(le) rate(_bucket{le=&quot;&lt;xô hữu hạn cuối&gt;&quot;}[5m])</code> (phải có <code>ignoring(le)</code> vì <code>_bucket</code> giữ nhãn <code>le</code> còn <code>_count</code> thì không, hoặc bọc <code>sum by (route)(...)</code> cho cả hai vế).<br>
    <em>Lỗi hay gặp:</em> Quên giữ nhãn <code>le</code> trong <code>sum by (le, route)</code> khiến Prometheus xoá mất ranh giới xô và <code>histogram_quantile</code> không tính được.</li>
  <li><strong>[3+ năm / System Design] &quot;Bên sản phẩm đòi một biểu đồ Grafana thời gian thực hiển thị độ trễ p99 cho từng người trong 100.000 API consumer. Vì sao bật <code>per_consumer: true</code> trên Kong rất nguy hiểm, và bạn thiết kế giải pháp thay thế an toàn thế nào?&quot;</strong><br>
    <em>Trả lời mẫu:</em> Nhân 100.000 consumer với số route, mã lỗi và ~15–20 xô cho mỗi histogram tạo ra hàng chục triệu chuỗi thời gian, đánh hỏng cả hai phía: phía Kong, vùng <code>lua_shared_dict prometheus_metrics</code> dung lượng cố định sẽ đầy ngay, ghi lỗi và rớt chuỗi mới (khiến dashboard mất/thiếu số liệu); phía Prometheus, lập chỉ mục hàng chục triệu chuỗi làm RAM phình nổ, scrape chậm hoặc chết OOM. Cách làm an toàn: (1) giữ nhãn Prometheus luôn ít biến thiên (<code>service</code>, <code>route</code>, thêm tối đa nhãn gói <code>plan=&quot;free|pro|enterprise&quot;</code> chỉ 3 giá trị); (2) tính p99 theo từng khách khi cần truy vấn từ log truy cập có cấu trúc (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-5-1-log">Bài 5.1</a>) hoặc kho phân tích cột (ClickHouse / BigQuery / OpenSearch) sinh ra cho bài toán nhiều giá trị nhãn; hoặc (3) chỉ gắn route/nhãn riêng cho một danh sách rất nhỏ khách hàng VIP doanh nghiệp (&lt; 20 khách).<br>
    <em>Câu hỏi đào sâu &quot;vì sao&quot;:</em> &quot;Vì sao ClickHouse hay Elasticsearch xử lý được 100.000 mã khách còn Prometheus thì nghẹt?&quot; — Prometheus đánh chỉ mục mọi tổ hợp nhãn đang sống thành bảng chuỗi nằm trên RAM để kéo số liên tục mỗi 15 giây, còn hệ phân tích cột nén và quét cột nhiều giá trị trên đĩa theo từng câu truy vấn.<br>
    <em>Lỗi hay gặp:</em> Đề xuất &quot;cứ nâng máy chủ Prometheus lên 256 GB RAM&quot; mà quên rằng vùng <code>lua_shared_dict</code> cố định trên Kong vẫn đầy tràn làm rớt chuỗi và mỗi lượt scrape vẫn phình to chậm chạp!</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
  <ol>
    <li><strong>Chạy thật cả ba demo trên máy bạn và đọc kỹ số liệu:</strong> chạy lần lượt <code>node chay/api-gateway-5-2-metrics/01-gateway-prometheus-histogram-va-phan-vi.mjs</code>, <code>02-ti-le-loi-4xx-429-5xx-va-co-lap-su-co.mjs</code> và <code>03-bay-bung-no-nhan-cardinality-va-bao-ve-metrics.mjs</code>. Đối chiếu p95/p99 toàn gateway vs. từng route, tỉ lệ gộp non-200 vs. <code>5xx_SLO</code> chuẩn, và mức tăng 115 lần số chuỗi (payload ~109 lần) của nhãn URL thô.</li>
    <li><strong>Tận mắt thấy độ lệch do chọn xô quá thưa trên mini-gateway Node (Demo 1):</strong> mở <code>chay/api-gateway-5-2-metrics/01-gateway-prometheus-histogram-va-phan-vi.mjs</code>, thử bỏ tạm các mốc <code>100</code>, <code>150</code> và <code>250</code> khỏi mảng <code>LATENCY_BUCKETS</code> (để xô nhảy thẳng từ <code>50</code> lên <code>500</code>). Chạy lại và quan sát p95/p99 của <code>bookings-route</code> bị nội suy lệch đi bao nhiêu (nhớ rằng tự chỉnh xô là bài tập cho mini-gateway Node / service tự đo — còn plugin <code>prometheus</code> của Kong dùng mảng xô cố định không cấu hình được trong <code>kong.yml</code>, nên trên Kong bạn chỉ xem các mốc <code>le=</code> thật trong <code>/metrics</code>). Sau đó khôi phục lại mảng xô ban đầu.</li>
    <li><strong>Mô phỏng lỗi <code>504 Gateway Timeout</code> ở Demo 2:</strong> mở <code>chay/api-gateway-5-2-metrics/02-ti-le-loi-4xx-429-5xx-va-co-lap-su-co.mjs</code>, thêm route thứ tư <code>/v1/reports</code> trỏ vào một upstream giả lập ngủ 400 ms trong khi gateway gọi bằng <code>AbortSignal.timeout(150)</code>, bắt lỗi timeout để tăng bộ đếm <code>code=&quot;504&quot;, source=&quot;kong&quot;</code>. Kiểm tra xem <code>reports-route</code> có hiện <code>5xx_SLO = 100.0%</code> thuộc nguồn <code>kong</code> hay không.</li>
    <li><strong>Thêm nhãn gói <code>plan</code> bị chặn trần an toàn ở Demo 3:</strong> mở <code>chay/api-gateway-5-2-metrics/03-bay-bung-no-nhan-cardinality-va-bao-ve-metrics.mjs</code>, ánh xạ 50 sinh viên vào đúng 2 gói (<code>plan=&quot;free&quot;</code> cho ID lẻ, <code>plan=&quot;pro&quot;</code> cho ID chẵn), và ghi vào một <code>Map</code> thứ tư <code>safeByPlan</code> theo khoá <code>{route, plan, code}</code>. Kiểm chứng rằng dù 50 người gửi 200 lượt đặt phòng, <code>safeByPlan</code> cho <code>bookings-detail-route</code> vẫn chỉ đúng <strong>2 chuỗi</strong> (thay vì 50 chuỗi!).</li>
  </ol>
  <p><strong>Đạt khi:</strong> bạn thấy rõ độ lệch nội suy khi xoá xô ở Demo 1, Demo 2 ghi nhận được <code>code=&quot;504&quot;, source=&quot;kong&quot;</code> tách biệt khỏi <code>500</code> và <code>429</code>, và Demo 3 chứng minh nhãn gói bị chặn trần giữ nguyên số chuỗi thời gian bất kể có bao nhiêu người dùng mới gọi tới gateway!</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Prometheus Pull / Scrape Model (mô hình kéo chỉ số)</span><span class="v">Prometheus định kỳ gọi HTTP <code>GET /metrics</code> nội bộ (vd mỗi 15 giây) để lấy các con số từ RAM gateway, không làm chậm đường request.</span></div>
  <div class="kv"><span class="k">Histogram &amp; Cumulative Buckets <code>le</code> (biểu đồ phân bố &amp; xô cộng dồn)</span><span class="v">Đếm số request hoàn thành nhỏ hơn hoặc bằng từng mốc thời gian (<code>le=&quot;50&quot;</code>, <code>le=&quot;100&quot;</code>, <code>+Inf</code>) để cộng gộp qua nhiều node gateway và <strong>ước lượng</strong> phân vị (sai số tối đa bằng độ rộng của xô chứa phân vị đó).</span></div>
  <div class="kv"><span class="k">p50 / p95 / p99 Latency (độ trễ phân vị thứ 50 / 95 / 99)</span><span class="v">Mốc thời gian mà 50%, 95% và 99% request hoàn thành nhanh hơn — lột trần nhóm đuôi chậm mà số trung bình che giấu.</span></div>
  <div class="kv"><span class="k">Three-Way Gateway Latency Split (tách độ trễ 3 khúc ở gateway)</span><span class="v">Plugin <code>prometheus</code> của Kong xuất riêng <code>kong_request_latency_ms</code>, <code>kong_kong_latency_ms</code> và <code>kong_upstream_latency_ms</code> để phân định lỗi do Kong hay do service.</span></div>
  <div class="kv"><span class="k">RED Method (mô hình Lưu lượng – Lỗi – Độ trễ)</span><span class="v">Ba nhóm chỉ số chuẩn mực cho API Gateway: Rate (req/s), Errors (tỉ lệ 5xx tách khỏi 429/4xx) và Duration (p50/p95/p99 theo từng route).</span></div>
  <div class="kv"><span class="k">Label Cardinality Explosion (bùng nổ lực lượng nhãn)</span><span class="v">Số chuỗi thời gian phình mất kiểm soát do gắn nhãn không chặn trần (URL thô, request ID, hay bật <code>per_consumer: true</code> với hàng vạn người dùng): phía Kong làm đầy <code>lua_shared_dict</code> cố định và rớt chuỗi mới (mất số liệu), phía Prometheus hoặc gateway tự viết làm phình RAM, scrape chậm hoặc chết OOM (<code>exit 137</code>).</span></div>
  <div class="kv"><span class="k">Kong Status API (<code>KONG_STATUS_LISTEN</code> — cổng trạng thái nội bộ)</span><span class="v">Cổng chỉ đọc nội bộ riêng (vd <code>:8100</code>) dùng để xuất <code>/metrics</code> trong mạng riêng mà không hở qua cổng proxy <code>:8000</code> hay Admin API <code>:8001</code>.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li><strong>Chỉ số cho bạn nhịp tim thời gian thực mà log không theo kịp:</strong> Nếu log truy cập Bài 5.1 soi từng request lẻ, thì bộ đếm và histogram Prometheus tốn RAM cố định và phơi bày ngay xu hướng theo từng route trên hàng triệu lượt gọi.</li>
  <li><strong>Luôn đo p50/p95/p99 theo từng route và tách Kong khỏi upstream:</strong> Demo 1 chứng minh trung bình toàn gateway rất êm (<code>39,3 ms</code>) vẫn che giấu đuôi chậm <code>200–240 ms</code> trên <code>bookings-route</code>, và so <code>kong_p95</code> với <code>upstream_p95</code> phân định ngay service chậm (<code>4,8 ms</code> vs. <code>200,0 ms</code>) với plugin gateway chậm (<code>147,5 ms</code> vs. <code>24,3 ms</code>).</li>
  <li><strong>Cộng gộp xô <code>_bucket</code> TRƯỚC khi tính phân vị:</strong> Luôn viết <code>sum by (le, route) (rate(..._bucket[5m]))</code> qua mọi node Kong rồi mới gọi <code>histogram_quantile()</code> — tuyệt đối không lấy trung bình các số p95!</li>
  <li><strong>Không bao giờ trộn <code>429</code> và <code>4xx</code> vào tỉ lệ lỗi độ sẵn sàng <code>5xx</code>:</strong> Demo 2 cho thấy bot chạm giới hạn lượt đẩy tỉ lệ non-200 ngây thơ lên <code>51,5%</code> trong khi <code>5xx_SLO</code> thật bằng <code>0,0%</code>; hãy tách <code>source=&quot;service&quot;</code> (<code>500</code>) khỏi <code>source=&quot;kong&quot;</code> (<code>502</code>/<code>504</code>).</li>
  <li><strong>Chặn trần lực lượng nhãn và cô lập <code>/metrics</code>:</strong> Demo 3 chứng minh nhãn URL thô làm chuỗi thời gian phình gấp 115 lần (payload gấp ~109 lần) chỉ sau 230 lượt gọi; hãy giữ <code>per_consumer: false</code>, gắn nhãn theo mẫu route (hoặc gói cước ít giá trị), và chỉ mở <code>/metrics</code> trên cổng Status API nội bộ (<code>:8100</code>).</li>
  <li><strong>Bài tiếp theo:</strong> Chỉ số cho biết <em>route nào</em> chậm, log cho biết <em>request nào</em> lỗi — sang <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-5-3-tracing">Bài 5.3 (Lần vết request phân tán từ gateway)</a> bạn sẽ theo dấu trọn vẹn một request xuyên qua Kong và mọi microservice phía sau, rồi biến chính các câu PromQL bài này thành cảnh báo trực ca ở <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-5-4-canh-bao">Bài 5.4</a> (còn cách triển khai Prometheus/Grafana ở quy mô cụm Kubernetes sẽ học kỹ ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-9-2-log-metrics">Kubernetes 9.2</a>).</li>
</ul>

<a class="link-card" href="https://developer.konghq.com/gateway/" target="_blank" rel="noopener">
  <span class="lc-ico">🦍</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Kong Gateway</span><span class="lc-sub">Tra cứu plugin mã nguồn mở prometheus, tên các chỉ số, histogram độ trễ và cấu hình DB-less.</span></span>
</a>
<a class="link-card" href="https://developer.konghq.com/gateway/configuration/" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">Tài liệu cấu hình Kong Gateway</span><span class="lc-sub">Hướng dẫn chính thức về KONG_STATUS_LISTEN, KONG_ADMIN_LISTEN và quy tắc biến môi trường của Kong 3.x.</span></span>
</a>
<a class="link-card" href="https://api-security.owasp.org/editions/2023/en/0x11-t10" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">OWASP API Security Top 10 (2023)</span><span class="lc-sub">Bao gồm API8:2023 (Cấu hình bảo mật sai) — lý do để hở cổng chỉ số hay cổng quản trị nội bộ giúp kẻ xấu dò la toàn bộ hệ thống.</span></span>
</a>
<a class="link-card" href="https://engineering.fb.com/2021/10/05/networking-traffic/outage-details/" target="_blank" rel="noopener">
  <span class="lc-ico">📡</span>
  <span class="lc-body"><span class="lc-title">Meta Engineering — Chi tiết sự cố ngày 04/10/2021</span><span class="lc-sub">Bài phân tích chính thức minh hoạ bán kính cháy lan của cấu hình lỗi ở biên mạng và giá trị của kiểm thử staging cùng giám sát ngoài băng.</span></span>
</a>
</div>
`,
    },
    {
      title: "5.3 — Distributed tracing from the gateway|||5.3 — Lần vết request phân tán từ gateway",
      slug: "api-gateway-5-3-tracing",
      type: "LESSON",
      isFreePreview: true,
      description: "Mở đầu trace phân tán ngay tại API Gateway với Correlation ID và OpenTelemetry (OTLP), phân biệt biên công khai với chặng nội bộ, lấy mẫu tại biên (head sampling) và phòng chống tấn công ép lấy mẫu trên Kong 3.9.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 5 · Lesson 5.3 · Observability at the Front Door</span>
<h2>Distributed tracing from the API Gateway: Correlation IDs, OpenTelemetry root spans, edge sampling, and trust boundaries</h2>
<p class="lead">In <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-5-1-log">Lesson 5.1</a>, you turned on the lobby guestbook (structured access logs), and in <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-5-2-metrics">Lesson 5.2</a>, you hung a live Prometheus scoreboard above the desk. Now imagine your Grafana dashboard warns you that <code>bookings-route</code> upstream p95 just jumped to 210 ms — yet <code>booking-service</code> (Spring Boot) calls <code>rooms-service</code> (Node.js) and <code>notify-service</code> (SMTP) behind the scenes. Metrics tell you <em>something behind the gateway is slow</em>, and access logs only see the first hop. This lesson completes the observability triangle at the front door: you will make the gateway stamp a <strong>Correlation ID</strong> and open the <strong>Root Span</strong> of every distributed trace with <strong>OpenTelemetry (OTLP)</strong>, inspect a real multi-service waterfall, enforce <strong>public vs. internal trust boundaries</strong>, run <strong>head-based sampling</strong> at the edge, and block <strong>forced-sampling DoS floods</strong>.</p>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/observability-monitoring/learn?lessonSlug=obs-3-3-qua-ranh-gioi">Observability 3.3 (Crossing boundaries: proxy, DB, queue, worker)</a>, <a href="/courses/observability-monitoring/learn?lessonSlug=obs-3-4-trace-context">Observability 3.4 (W3C Trace Context: traceparent &amp; tracestate)</a>, <a href="/courses/observability-monitoring/learn?lessonSlug=obs-6-1-span-la-gi">Observability 6.1 (What a span is)</a>, <a href="/courses/observability-monitoring/learn?lessonSlug=obs-6-3-lay-mau">Observability 6.3 (Sampling math)</a>, <a href="/courses/observability-monitoring/learn?lessonSlug=obs-6-4-doc-bieu-do-thac">Observability 6.4 (Reading waterfall charts)</a>, and <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-6-4-tuong-quan">Debugging 6.4 (Tracing across services with Correlation ID)</a>: you already know the four-field W3C <code>traceparent</code> format, how spans form parent-child trees, and how context crosses SQL comments and job queues. This lesson does NOT reteach those fundamentals — instead, it focuses purely on the <strong>API Gateway&#39;s job at the front door</strong>: when the gateway should <strong>generate vs. forward</strong> Correlation IDs and <code>traceparent</code>, how Kong 3.9 OSS opens the <strong>Root Span</strong> with the <code>correlation-id</code> and <code>opentelemetry</code> plugins, how edge head-based sampling coordinates all downstream microservices, and how to defend your tracing pipeline against untrusted Internet headers and Collector outages.</p></div>

<h3>1. From Logs &amp; Metrics to Distributed Tracing: why the Gateway must open the trace</h3>
<p>Return to our multi-company office building analogy. The API Gateway (Kong) is the <strong>lobby reception desk</strong>. Access logs (Lesson 5.1) are the <strong>guestbook</strong>; Prometheus metrics (Lesson 5.2) are the <strong>electronic counter and speedometer board</strong>. <strong>Distributed tracing</strong> is the <strong>numbered folder and multi-stop stopwatch card</strong> that the receptionist clips onto a visitor&#39;s paperwork the second they walk through the front door.</p>
<p>Watch what happens during one booking request in <strong>LabFlow</strong>: a student clicks &quot;Book Lab A201&quot; (<code>POST /v1/bookings</code>). The receptionist (Kong) stamps a tracking ticket (<strong>Correlation ID</strong>) and opens the top timer (<strong>Root Span</strong> — the starting time-interval record for the whole request). The request goes up to Floor 5 (<code>booking-service</code>, Spring Boot), which walks over to Floor 4 (<code>rooms-service</code>, Node.js) to verify room availability, then knocks on Floor 6 (<code>notify-service</code>) to dispatch a confirmation email. Every floor punches its own start time, end time, and parent ticket ID onto the same card (<strong>Child Spans</strong>). When the student complains &quot;booking took over 200 ms!&quot;, you pull up one <strong>waterfall chart (biểu đồ thác)</strong> and see the entire truth in two seconds: reception took 6.8 ms, <code>booking-service</code> local work took ~20 ms, <code>rooms-service</code> took 25.6 ms, and <code>notify-service</code> stalled for 146.2 ms!</p>
<p>Why must the <strong>gateway</strong> — not the first microservice — open the trace? Because if a request stalls inside Kong&#39;s <code>key-auth</code> lookup, Redis rate limiter (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-3-2-redis-cum">Lesson 3.2</a>), upstream TCP connect, or times out with <code>504</code> before reaching Spring Boot, a trace that starts inside Spring Boot is completely blind to everything that happened at the door!</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Front Door (Gateway Root Span)</span><span class="lz-d">Client sends <code>POST /v1/bookings</code>. Gateway stamps <code>X-Correlation-ID</code>, creates the <strong>Root Span</strong> (<code>trace-id</code> + <code>root-span-id</code>), and decides whether to sample (<code>01</code> or <code>00</code>).</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Gateway Proxy Child Span</span><span class="lz-d">After auth &amp; rate-limit plugins finish, Gateway opens a proxy span and injects <code>traceparent</code> + <code>X-Correlation-ID</code> into the upstream HTTP request.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Hop 1: <code>booking-service</code></span><span class="lz-d">Spring Boot reads <code>traceparent</code>, records its child span, and forwards the <strong>same <code>trace-id</code></strong> with its own new <code>span-id</code> as parent when calling downstream services.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Hops 2 &amp; 3: Rooms &amp; Notify</span><span class="lz-d"><code>rooms-service</code> (Node.js) and <code>notify-service</code> each attach child spans under <code>booking-service</code>. If any hop uses a queue, it passes context via job payload (<a href="/courses/background-jobs/learn?lessonSlug=job-9-2-trace">Queues 9.2</a>).</span></div>
  <div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">Async OTLP Export &amp; Waterfall</span><span class="lz-d">Gateway and services ship spans asynchronously in batches to an <strong>OpenTelemetry Collector</strong>, which stores them in Jaeger or Grafana Tempo for visual inspection.</span></div>
</div>

<h4>Completing the Observability Triangle at the API Gateway</h4>
<table>
  <thead>
    <tr><th>Pillar at Gateway</th><th>Lesson</th><th>Question It Answers Best</th><th>How It Links to the Other Two</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Access Logs</strong></td><td><a href="/courses/api-gateway/learn?lessonSlug=api-gateway-5-1-log">Lesson 5.1</a></td><td>&quot;What exact headers, status code, consumer, and error message happened on <em>this</em> request?&quot;</td><td>Embed <code>correlation_id</code> and <code>trace_id</code> as JSON fields in every gateway &amp; service log line.</td></tr>
    <tr><td><strong>Metrics (Prometheus)</strong></td><td><a href="/courses/api-gateway/learn?lessonSlug=api-gateway-5-2-metrics">Lesson 5.2</a></td><td>&quot;Which route&#39;s p95 latency or 5xx error ratio spiked across all traffic right now?&quot;</td><td>Kong&#39;s open-source <code>prometheus</code> plugin exports standard Prometheus text (no native OpenMetrics Exemplars). Engineers jump from a Grafana spike to Jaeger/Tempo by filtering on matching <code>route</code>/<code>service</code> labels + the spike timestamp window — or by generating Exemplars in the OpenTelemetry Collector (<code>spanmetrics</code>) / an OpenMetrics-capable backend.</td></tr>
    <tr><td><strong>Distributed Tracing</strong></td><td><strong>This lesson (5.3)</strong></td><td>&quot;Across Kong + 3 microservices + DB, <em>which exact hop</em> caused this 212 ms request to stall?&quot;</td><td>Span attributes carry <code>correlation_id</code>, <code>http.route</code>, and <code>http.status_code</code> to jump straight back to Loki/ELK logs.</td></tr>
  </tbody>
</table>

<div class="note-ct"><strong>Real situations from <code>cuongthai.com</code>:</strong> On <code>cuongthai.com</code>, every AI feature flows through a single LLM gateway with a multi-hop fallback chain (<strong>gateway 1 → gateway 2 → gateway 3</strong> inside the same turn), and <strong>Cloudflare cuts requests exceeding ~100–125 seconds (error <code>524</code>)</strong>. Without edge-initiated tracing, a <code>524</code> timeout or an <code>Upstream stream ended without a terminal response event</code> error leaves you guessing which provider stalled — remember how that stream error on <code>cuongthai.com</code> was nearly blamed on a &quot;broken model&quot; before noticing a concurrent benchmark load was running! With a gateway Root Span and one child span per fallback attempt, you see immediately how many seconds each upstream provider burned before failing over. Likewise, returning a clean <code>X-Correlation-ID</code> on every response (including the <strong>18/08/2026</strong> <code>502</code> outage) lets anyone paste one short ID from their browser straight into log search.</div>

<h3>2. Correlation ID at the Gateway: generate, forward, echo back — and never blindly trust the edge</h3>
<p>Before diving into full OpenTelemetry spans, every API Gateway starts with something simpler and universally useful: a <strong>Correlation ID</strong> (an HTTP header like <code>X-Correlation-ID</code> or <code>X-Request-ID</code> that ties together every log line written for one logical user request across all services). Wait — if we already have W3C <code>traceparent</code> (32-character hex <code>trace-id</code>), why do production gateways still run a Correlation ID plugin too? Three practical reasons:</p>
<ol>
  <li><strong>100% coverage even when traces are sampled down:</strong> You might sample only 5% of traces into Jaeger/Tempo to save money, but you still want <strong>100% of error logs</strong> across Kong, Spring Boot, and Node.js tied together by one ID.</li>
  <li><strong>Human-friendly support tickets (<code>echo_downstream: true</code>):</strong> When Kong echoes <code>X-Correlation-ID</code> back in the HTTP response header, your frontend error banner can display <em>&quot;Booking failed (Ref: gw-60969681-f21)&quot;</em>. The user screenshots that short ID, you paste it into Loki/Kibana, and every log from Kong and Spring Boot pops up instantly!</li>
  <li><strong>Legacy services without OTel SDKs:</strong> Even a tiny helper script or third-party webhook consumer that does not speak OpenTelemetry can still read and log one plain string header.</li>
</ol>

<h4>The Trust Boundary Rule: generate vs. forward at Public Edge vs. Internal Gateway</h4>
<p>This is the single most important gateway-specific decision — and the one juniors get wrong most often. <strong>&quot;What if a client sends its own <code>X-Correlation-ID</code> or <code>traceparent</code> header?&quot;</strong> The answer depends entirely on <em>where the gateway sits</em>:</p>

<table>
  <thead>
    <tr><th>Where the Gateway Sits</th><th>Incoming <code>X-Correlation-ID</code></th><th>Incoming W3C <code>traceparent</code></th><th>Why?</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Public Edge Gateway</strong> (directly facing browsers, mobile apps, or public API partners)</td><td><strong>Generate a fresh ID (overwrite)</strong> — or strictly validate format/length (<code>^[a-zA-Z0-9._-]{8,64}$</code>) and never trust it as unique. Best practice: mint a clean gateway ID and, if needed for partner debugging, store the client&#39;s value in a separate untrusted field like <code>client_ref_id</code>.</td><td><strong>Ignore or drop external <code>traceparent</code></strong> (especially the <code>01</code> sampled flag!) and start a fresh Root Span using the gateway&#39;s own sampling rate.</td><td>External callers are untrusted. They can forge colliding IDs, inject huge strings/control characters, or force <code>01</code> sampling on every request to DDoS your telemetry stack.</td></tr>
    <tr><td><strong>Behind a Trusted CDN / Proxy</strong> (e.g., Cloudflare → Nginx → Kong, or Service-to-Service internal gateway)</td><td><strong>Forward the validated trusted ID</strong> (such as <code>CF-Ray</code> or the edge proxy&#39;s minted ID) — only if the upstream network hop is locked down so external users cannot bypass the edge!</td><td><strong>Continue the existing trace</strong> (keep the same <code>trace-id</code>, set gateway&#39;s <code>parent-span-id</code> to the incoming span, and honor the edge&#39;s sampling bit).</td><td>Preserves end-to-end visibility from the outer CDN/edge all the way into internal microservices without creating duplicate disconnected traces.</td></tr>
  </tbody>
</table>

<p>In Kong 3.9 OSS, the built-in open-source <strong><code>correlation-id</code></strong> plugin supports three ID generators: <code>uuid</code> (standard UUIDv4 per request), <code>uuid#counter</code> (one worker UUID plus an incrementing counter — very fast with low CPU overhead, default in Kong), and <code>tracker</code> (includes client IP/port/PID/timestamp — avoid echoing <code>tracker</code> to public clients because it leaks internal worker PIDs and network details!). Setting <code>echo_downstream: true</code> sends the header back in the HTTP response to the caller.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap 1 — blindly trusting incoming <code>X-Correlation-ID</code> or <code>traceparent</code> on an Internet-facing gateway (and trying to strip <code>X-Correlation-ID</code> with <code>request-transformer</code>).</strong> By default, Kong&#39;s <code>correlation-id</code> plugin preserves an incoming <code>X-Correlation-ID</code> if the client already sent one. On a public gateway, that hands attackers two weapons for free: (1) sending the <em>same</em> static header <code>X-Correlation-ID: shared-123</code> across 50,000 requests mixes everyone&#39;s logs into one unreadable soup (or sending a 32 KB string bloats every log line and span); and (2) sending <code>traceparent: 00-...-01</code> forces 100% trace recording across Kong and every downstream microservice! <strong>Crucial Kong OSS execution-order detail:</strong> the <code>correlation-id</code> plugin executes very early at static priority <code>100001</code>, whereas <code>request-transformer</code> executes much later at priority <code>801</code>. If you try to delete a spoofed <code>X-Correlation-ID</code> with <code>request-transformer</code>, it runs <em>after</em> <code>correlation-id</code> has already accepted and echoed the client&#39;s header — doing nothing! To overwrite a forged <code>X-Correlation-ID</code> at a public Kong OSS edge, strip it either at an outer edge proxy in front of Kong (Nginx / Cloudflare) or inside Kong&#39;s open-source <code>pre-function</code> plugin (priority <code>1000000</code>, which runs before <code>correlation-id</code>) via <code>kong.service.request.clear_header(&quot;X-Correlation-ID&quot;)</code> — and for <code>traceparent</code>, set <code>propagation.extract: []</code> on the <code>opentelemetry</code> plugin.</p></div>

<h3>3. OpenTelemetry at the Gateway: Root Span, context propagation, OTLP export, and sampling</h3>
<p>For a quick self-contained definition: <strong>OpenTelemetry (OTel)</strong> is the vendor-neutral open standard (CNCF project) for collecting traces, metrics, and logs. Before OTel, teams had to choose between incompatible proprietary agents (Jaeger SDK vs. Zipkin SDK vs. Datadog vs. AWS X-Ray — see <a href="/courses/cloud-aws/learn?lessonSlug=aws-10-4-tracing">AWS 10.4</a>). With OpenTelemetry, Kong and your Node.js / Spring Boot services all export spans using one open protocol — <strong>OTLP (OpenTelemetry Protocol over HTTP or gRPC)</strong> — to a middleman called the <strong>OpenTelemetry Collector</strong>. Tomorrow, if your company switches its trace storage from Jaeger to Grafana Tempo or Honeycomb, you only change one line in the Collector config — zero changes to Kong or your backend code!</p>
<p><em>(Note on Kong 3.9 OSS plugins: Kong&#39;s open-source build includes both the modern <strong><code>opentelemetry</code></strong> plugin and the older <strong><code>zipkin</code></strong> plugin. Prefer <code>opentelemetry</code> for all new projects because it speaks native OTLP and W3C Trace Context by default, and only use <code>zipkin</code> when integrating with legacy Zipkin B3-only systems.)</em></p>

<h4>What happens when ONE microservice in the middle drops <code>traceparent</code>?</h4>
<p><strong>&quot;What if Kong starts the trace correctly, <code>booking-service</code> reads it, but a teammate forgets to attach <code>traceparent</code> when calling <code>notify-service</code>?&quot;</strong> The result is a <strong>broken (orphan) trace</strong>: <code>notify-service</code> sees no incoming header, assumes it is the first hop, and invents a brand-new <code>trace-id</code>! In Jaeger or Grafana Tempo, you see <code>booking-service</code> hanging for 146 ms with a blank mysterious gap underneath, while <code>notify-service</code> sits alone in a completely separate trace tree you cannot connect! Demo 2 reproduces this exact bug live (<code>C-BROKEN-TRACE</code>: 2 distinct <code>trace_id</code>s for a single request).</p>
<p>In real Node.js and Spring Boot projects, you avoid manual header plumbing by using official OpenTelemetry auto-instrumentation (for example, <code>@opentelemetry/auto-instrumentations-node</code> in Express or Micrometer Tracing / OpenTelemetry Java Agent in Spring Boot) — or a single centralized HTTP client wrapper so no developer can forget to forward <code>traceparent</code> and <code>X-Correlation-ID</code>.</p>

<h4>Head-Based Sampling at the Gateway vs. Tail-Based Sampling at the Collector</h4>
<p>Recording 100% of traces on a busy gateway is almost never viable — it generates massive network traffic and storage bills. You have two complementary sampling strategies:</p>
<ul>
  <li><strong>Head-Based Sampling (at the Gateway — &quot;decide at the door&quot;):</strong> Kong flips a weighted coin on arrival (for example, <code>KONG_TRACING_SAMPLING_RATE=0.05</code> = 5%). If heads, it sets the W3C flag to <code>01</code>; if tails, <code>00</code>. Because every downstream service respects that single flag in <code>traceparent</code>, you get <strong>complete, unbroken trees for 5% of traffic</strong> and near-zero telemetry cost for the other 95%! The downside: at 5% random sampling, you might miss a rare <code>500</code> error that happened on one of the unsampled 95% requests.</li>
  <li><strong>Tail-Based Sampling (at the OpenTelemetry Collector — &quot;decide after seeing the outcome&quot;):</strong> Kong and services send spans to the Collector, which buffers each trace in memory for a few seconds until it finishes, then applies smart rules: <em>&quot;Keep 100% of traces containing a <code>5xx</code> error or taking longer than 500 ms, and keep only 2% of fast <code>200 OK</code> traces!&quot;</em> The trade-off: tail sampling requires significantly more RAM in the Collector (guarded by a <code>memory_limiter</code> processor — a RAM safety valve that sheds incoming spans when memory nears its ceiling instead of letting the Collector crash with OOM) and <strong>load-balanced routing by <code>trace-id</code></strong> when you run multiple Collectors. <em>Why must multiple Collectors route by <code>trace-id</code>?</em> Because a tail-sampling decision is only accurate when <strong>every</strong> span sharing the same <code>trace-id</code> lands on the <strong>exact same Collector machine</strong> — just like a restaurant cashier needs all itemized slips for Table 7 piled on one register before closing the bill; if Kong&#39;s span hits Collector A while <code>notify-service</code>&#39;s <code>500</code> error span hits Collector B, Collector A sees no error and drops its half!</li>
</ul>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Layer 1 — API Gateway (Kong 3.9)</span><span class="lz-v">Enforces trust boundary, mints/validates <code>X-Correlation-ID</code>, opens <strong>Root Span</strong>, runs <strong>Head Sampling</strong> (<code>01</code>/<code>00</code>), injects <code>traceparent</code>, exports OTLP spans asynchronously via bounded RAM queue.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 2 — Microservices (Spring / Node)</span><span class="lz-v">Extract <code>traceparent</code>, create child spans for HTTP/DB/outbound calls, honor the edge sampling flag, and write <code>trace_id</code> + <code>correlation_id</code> into structured JSON logs.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 3 — OpenTelemetry Collector</span><span class="lz-v">Receives OTLP batches (<code>:4318</code> HTTP / <code>:4317</code> gRPC), scrubs any accidental PII/secret attributes, optionally applies <strong>Tail Sampling</strong> (keep all 5xx &amp; slow traces), and forwards to storage.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 4 — Trace Store &amp; UI (Tempo / Jaeger)</span><span class="lz-v">Renders the end-to-end <strong>waterfall chart</strong>, correlated with Grafana RED metrics (Lesson 5.2) via <code>route</code>/<code>service</code> labels + timestamp (or Collector-generated <code>spanmetrics</code> Exemplars) and with Loki/ELK access logs (Lesson 5.1) via <code>trace_id</code>.</span></div>
</div>

<h4>Back-of-the-envelope trace volume math (verify with your own numbers!)</h4>
<p>Why does sampling matter so much on a small VPS (like <code>cuongthai.com</code>&#39;s 6 GB RAM server) or even at company scale? Let&#39;s calculate with explicit assumptions:</p>
<ul>
  <li><strong>Assumptions:</strong> Suppose LabFlow Gateway averages <code>50 req/s</code> (<code>4,320,000 requests/day</code>). Each request generates <code>5 spans</code> across the system (Gateway root + Gateway proxy + <code>booking-service</code> + <code>rooms-service</code> + <code>notify-service</code>), and each serialized span takes roughly <code>600 bytes</code> uncompressed before storage indexing.</li>
  <li><strong>At 100% sampling (<code>1.0</code>):</strong> <code>4,320,000 × 5 × 600 bytes ≈ 12.96 GB/day</code> of raw span data — nearly <strong>~389 GB/month</strong>! Even after compression, shipping and indexing 21.6 million spans every day will quickly saturate a small VPS disk (remember <code>cuongthai.com</code>&#39;s <code>18/08/2026</code> <code>no space left on device</code> incident!).</li>
  <li><strong>At 5% head sampling (<code>0.05</code>):</strong> Volume drops 20× to roughly <code>648 MB/day</code> (<strong>~19.4 GB/month</strong> uncompressed, and far less compressed on disk) — completely comfortable while still capturing <strong>216,000 full request waterfalls every day</strong>! Try recalculating for your own SWP391 project (e.g., <code>10 req/s</code>, <code>4 spans/req</code>, <code>10%</code> sampling) to pick a safe retention budget before deploying.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap 2 — exporting spans synchronously on the request path OR leaving <code>sampling_rate = 1.0</code> on production.</strong> Telemetry must NEVER hurt the users you are trying to protect! If a custom gateway <code>await</code>s the HTTP POST to the OpenTelemetry Collector before returning the response to the browser, a 120 ms Collector hiccup adds 120 ms to <em>every single user request</em> — and if the Collector crashes, your entire API crashes with it! Always export spans <strong>asynchronously in batches</strong> through a <strong>bounded in-memory queue</strong> that silently drops excess spans when full (verified live in Demo 3 Phase 2: Collector returns <code>503</code> with 120 ms lag, yet 30/30 user requests return <code>200 OK</code> in ~10 ms!). And only use <code>sampling_rate = 1.0</code> in local dev or staging — dial it down (e.g., <code>0.01–0.10</code>) on high-traffic production.</p></div>

<h3>4. Hands-on step-by-step: running a tracing mini-gateway in Node.js + Kong 3.9 OSS OpenTelemetry config</h3>
<p>First, we run <strong>three executable demos</strong> in Node.js 22+ on <code>127.0.0.1</code> (using the course&#39;s port range <code>21421–21444</code>, zero external packages). Every <code>.out</code> block below is copied verbatim from a single run on the authoring machine (macOS arm64, <strong>Node v26.8.1</strong> — random IDs and millisecond timings will differ on your machine). Second, we show the exact equivalent <strong>Kong 3.9 OSS + OpenTelemetry Collector + Jaeger</strong> declarative setup for you to run locally with Docker.</p>

<h4>Demo 1 — Gateway opens the Root Span, propagates <code>traceparent</code> + <code>X-Correlation-ID</code>, and renders a 5-span waterfall</h4>
<p><code>chay/api-gateway-5-3-tracing/01-gateway-mo-dau-trace-va-bieu-do-thac.mjs</code> launches a mock OTLP Collector (<code>:21421</code>), <code>rooms-service</code> (<code>:21422</code>, ~25 ms), <code>notify-service</code> (<code>:21423</code>, intentionally slow ~145 ms SMTP), <code>booking-service</code> (<code>:21424</code>, calling both downstream services), and our mini-gateway (<code>:21425</code>, opening the Root Span and echoing <code>X-Correlation-ID</code> back to the client):</p>

<pre><code class="language-javascript"><span class="tok-comment">// Excerpt from chay/api-gateway-5-3-tracing/01-gateway-mo-dau-trace-va-bieu-do-thac.mjs</span>
<span class="tok-comment">// Gateway mints Correlation ID + Root Span, propagates traceparent, echoes X-Correlation-ID back</span>
const corrId = &#96;gw-&#36;{crypto.randomUUID().slice(0, 12)}&#96;;
const traceId = randHex(16);
const rootSpanId = randHex(8);
const proxySpanId = randHex(8);

await sleep(6); <span class="tok-comment">// simulate key-auth + rate-limit overhead</span>

const upRes = await fetch(&#96;http://&#36;{HOST}:&#36;{PORT_BOOKING}&#36;{req.url}&#96;, {
  method: req.method,
  headers: {
    &#39;x-correlation-id&#39;: corrId,
    &#39;traceparent&#39;: formatTraceparent(traceId, proxySpanId, true),
  },
});
res.writeHead(upRes.status, {
  &#39;content-type&#39;: &#39;application/json&#39;,
  &#39;x-correlation-id&#39;: corrId, <span class="tok-comment">// echo_downstream: true</span>
});
res.end(await upRes.text());</code></pre>

<p>Run <code>node chay/api-gateway-5-3-tracing/01-gateway-mo-dau-trace-va-bieu-do-thac.mjs</code> — real output:</p>
<div class="out">=== 1) CLIENT GOI POST /v1/bookings QUA GATEWAY MINI ===
HTTP Status          : 201
Header X-Correlation : gw-60969681-f21 (echo_downstream=true)
Response Body        : {&quot;bookingId&quot;:&quot;BK-2026-091&quot;,&quot;room&quot;:&quot;LAB-A201&quot;,&quot;notified&quot;:true}

=== 2) CAY TRACE THU DUOC TAI OTLP COLLECTOR (CUNG 1 TRACE_ID) ===
Trace ID       : 93e330f25cab8b78c254bc6825341f5e
Correlation ID : gw-60969681-f21
Tong so span   : 5 | Tong thoi gian: 212.6 ms

Service                  | Span ID  | Parent   | Start  | Dur     | Waterfall
-------------------------+----------+----------+--------+---------+------------------------------------
api-gateway (Kong mini)  | 59c20e93 | (ROOT)   |   0.0m |  212.6m | ####################################
api-gateway (Kong mini)  | c30fb22b | 59c20e93 |   6.7m |  205.8m | .###################################
booking-service (Spring) | 1210cf54 | c30fb22b |   8.1m |  203.1m | .##################################.
rooms-service (Node.js)  | dc05edfb | 1210cf54 |  28.4m |   25.6m | ....####............................
notify-service (SMTP)    | 1d8191b1 | 1210cf54 |  63.5m |  146.2m | ..........#########################.

=== 3) CHAN DOAN NHANH TU BIEU DO THAC ===
- Do tre rieng cua Gateway (auth/rate-limit/overhead): 6.8 ms
- Thu pham chinh: notify-service (SMTP) chiem 146.2 ms (~69% tong thoi gian request)</div>

<p>Read that parent chain with your own eyes! <code>59c20e93</code> (Gateway Root) → <code>c30fb22b</code> (Gateway Proxy, started at <code>6.7 ms</code> — proving Gateway plugins cost only <code>6.8 ms</code>) → <code>1210cf54</code> (<code>booking-service</code>) → two child spans both pointing to parent <code>1210cf54</code>: <code>rooms-service</code> (<code>25.6 ms</code>) and <code>notify-service</code> (<code>146.2 ms</code> — ~69% of total time!). You immediately know why <code>POST /v1/bookings</code> took <code>212.6 ms</code> — and even better, you spot an instant architectural optimization: <code>booking-service</code> waited synchronously for slow SMTP email instead of pushing notification to a background queue!</p>

<h4>Demo 2 — Public Edge vs. Internal Trust Boundary, and seeing a Broken (Orphan) Trace live</h4>
<p><code>chay/api-gateway-5-3-tracing/02-ranh-gioi-tin-cay-va-trace-bi-gay.mjs</code> compares three real scenarios: (A) an attacker sending a forged <code>X-Correlation-ID</code> plus forced <code>traceparent ...-01</code> to a public gateway; (B) a trusted internal proxy sending a valid trace to an internal gateway; and (C) a buggy <code>booking-service</code> route that forgets to forward <code>traceparent</code> to <code>notify-service</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Excerpt from chay/api-gateway-5-3-tracing/02-ranh-gioi-tin-cay-va-trace-bi-gay.mjs</span>
<span class="tok-comment">// Enforce trust boundary: public gateway ignores untrusted incoming traceparent &amp; forged correlation ID</span>
if (trustIncomingTrace &amp;&amp; incomingTp) {
  traceId = incomingTp.traceId;
  parentSpanId = incomingTp.parentSpanId;
  sampled = incomingTp.sampled;
  traceAction = &#39;NOI_TIEP_TRACE_NOI_BO&#39;;
} else {
  traceId = randHex(16);
  parentSpanId = &#39;0000000000000000&#39;;
  sampled = edgeSampleDecision; <span class="tok-comment">// gateway owns the sampling decision!</span>
  traceAction = incomingTp ? &#39;BO_QUA_TRACEPARENT_TU_INTERNET&#39; : &#39;MO_TRACE_MOI&#39;;
}</code></pre>

<p>Run <code>node chay/api-gateway-5-3-tracing/02-ranh-gioi-tin-cay-va-trace-bi-gay.mjs</code> — real output:</p>
<div class="out">=== A-PUBLIC-EDGE (so trace_id khac nhau: 1) ===
public-gateway    | trace=f6464dc19fe3.. | parent=00000000 | sampled=00 | corr=gw-9712ad16-21a   | GHI_DE_HEADER_KHONG_TIN_CAY | BO_QUA_TRACEPARENT_TU_INTERNET
booking-service   | trace=f6464dc19fe3.. | parent=5686582d | sampled=00 | corr=gw-9712ad16-21a   | Nhan tu gateway
notify-service    | trace=f6464dc19fe3.. | parent=f3a0e4b9 | sampled=00 | corr=gw-9712ad16-21a   | Noi dung cha

=== B-INTERNAL-TRUSTED (so trace_id khac nhau: 1) ===
internal-gateway  | trace=bbbbbbbbbbbb.. | parent=22222222 | sampled=01 | corr=cf-ray-89a12bc04  | KE_THUA_HOP_LE | NOI_TIEP_TRACE_NOI_BO
booking-service   | trace=bbbbbbbbbbbb.. | parent=3126bd3b | sampled=01 | corr=cf-ray-89a12bc04  | Nhan tu gateway
notify-service    | trace=bbbbbbbbbbbb.. | parent=b4977d97 | sampled=01 | corr=cf-ray-89a12bc04  | Noi dung cha

=== C-BROKEN-TRACE (so trace_id khac nhau: 2) ===
internal-gateway  | trace=cccccccccccc.. | parent=33333333 | sampled=01 | corr=cf-ray-77f99de10  | KE_THUA_HOP_LE | NOI_TIEP_TRACE_NOI_BO
booking-service   | trace=cccccccccccc.. | parent=2ca384e8 | sampled=01 | corr=cf-ray-77f99de10  | Nhan tu gateway
notify-service    | trace=036f00fab5f1.. | parent=00000000 | sampled=01 | corr=(MAT)             | ORPHAN! Tu sinh trace_id moi vi khong nhan duoc traceparent</div>

<p>Look at all three blocks side by side: in <strong>A</strong>, the public gateway completely neutralized both <code>FAKE-ID-999;DROP-LOG</code> and the attacker&#39;s <code>aaaaaaaa...</code> trace with flag <code>01</code> — minting a clean <code>gw-9712ad16-21a</code> and propagating its own <code>sampled=00</code> decision across all hops. In <strong>B</strong>, the internal trusted gateway preserved <code>bbbbbbbb...</code> and linked its parent to <code>22222222</code> seamlessly. And in <strong>C</strong>, because <code>booking-service</code> dropped headers on <code>/buggy</code>, <code>notify-service</code> lost <code>corr=(MAT)</code> and spawned an orphan trace <code>036f00fab5f1..</code> (2 disconnected traces instead of 1!).</p>

<h4>Demo 3 — Head-Based Sampling Defense against Forced-Sampling Floods + Collector Outage Isolation</h4>
<p><code>chay/api-gateway-5-3-tracing/03-lay-mau-tai-bien-va-co-lap-collector.mjs</code> runs 100 requests (50 normal + 50 attacker requests injecting <code>traceparent ...-01</code>) with a 10% target sampling rate, then takes the OTLP Collector offline (<code>503</code> + 120 ms stall) while firing a burst of 30 requests through a bounded 10-span async queue:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Excerpt from chay/api-gateway-5-3-tracing/03-lay-mau-tai-bien-va-co-lap-collector.mjs</span>
<span class="tok-comment">// Bounded RAM queue + non-blocking batch export guarantees Collector crashes never block users</span>
function enqueueSpan(span) {
  if (exporterQueue.length &gt;= maxQueue) {
    droppedSpans += 1; <span class="tok-comment">// shed telemetry load instead of OOM-ing the gateway</span>
    return;
  }
  exporterQueue.push(span);
}

const sampled = trustExternalSampleFlag &amp;&amp; externalForced
  ? true
  : (reqCounter % 10 === 0); <span class="tok-comment">// 10% head-based sampling decided once at the gateway</span></code></pre>

<p>Run <code>node chay/api-gateway-5-3-tracing/03-lay-mau-tai-bien-va-co-lap-collector.mjs</code> — real output:</p>
<div class="out">=== PHA 1A: GATEWAY TIN MU QUANG traceparent -01 TU INTERNET (100 req, 50 req tan cong) ===
Muc tieu lay mau: 10% (10 req) | Thuc te bi ep ghi: 55 req (55%)
So span upstream bi keo ghi theo: 55 | Tong span day sang Collector: 110

=== PHA 1B: GATEWAY BAO VE BIEN (BO QUA CO -01 TU INTERNET, GIU HEAD SAMPLING 10%) ===
Muc tieu lay mau: 10% (10 req) | Thuc te ghi: 10 req (10%)
So span upstream dong bo theo co bien: 10 | Tong span day sang Collector: 20

=== PHA 2: OTLP COLLECTOR SAP (503 + TRE 120ms) — KIEM TRA CO LAP LOI ===
Request khach thanh cong HTTP 200 : 30/30 (0 loi!)
Do tre khach (khong bi treo theo) : avg=10.1 ms | p95=10.5 ms
Hang doi RAM (tran 10 span)       : drop=50 span | loi gui OTLP=2 lo</div>

<p>Those numbers tell the entire operational story: when the public gateway blindly trusts external <code>-01</code> flags (Phase 1A), just 50 attacker requests multiply telemetry volume <strong>5.5×</strong> (110 spans instead of 20) — and in a real flood of 100% attacker traffic, telemetry multiplies 10×–100×! Enabling edge protection (Phase 1B) locks sampling right back to <strong>10% (20 spans)</strong> with gateway and upstream perfectly synchronized. And in Phase 2, even when the OTLP Collector stalls for 120 ms and fails with <code>503</code>, <strong>30/30 user requests return HTTP 200 in 10.1 ms avg (10.5 ms p95)</strong> while the bounded RAM queue cleanly drops <code>50</code> excess spans instead of leaking memory or stalling users!</p>

<h4>How to configure the exact same stack in Kong 3.9 OSS + OpenTelemetry Collector + Jaeger (Docker Compose)</h4>
<p><em>(Note: the authoring machine does not have Docker, Kong, OpenTelemetry Collector, or Jaeger installed, so the declarative configs and <code>curl</code> commands below were NOT executed here and carry no <code>.out</code> block; the equivalent runtime behavior was verified live in Demos 1–3 above. Always verify exact plugin field defaults against official docs for your exact Kong version.)</em></p>

<p><strong>1) Declarative DB-less <code>kong.yml</code> (<code>_format_version: &quot;3.0&quot;</code>) enforcing the public trust boundary with open-source plugins (<code>pre-function</code> + <code>correlation-id</code> + <code>key-auth</code> + <code>opentelemetry</code>):</strong></p>
<pre><code class="language-yaml"><span class="tok-comment"># kong.yml (DB-less for kong:3.9 OSS — not executed on authoring host; requires Docker)</span>
_format_version: &quot;3.0&quot;
_transform: true

consumers:
  - username: labflow-web
    keyauth_credentials:
      - key: demo-key-web

services:
  - name: booking-service
    url: http://booking-service:21424
    routes:
      - name: bookings-route
        paths: [&quot;/v1/bookings&quot;]
        strip_path: false

plugins:
  <span class="tok-comment"># 1) Strip forged client X-Correlation-ID BEFORE correlation-id runs</span>
  <span class="tok-comment">#    (pre-function priority 1000000 &gt; correlation-id 100001; request-transformer 801 runs too late!)</span>
  - name: pre-function
    config:
      access:
        - &#39;kong.service.request.clear_header(&quot;X-Correlation-ID&quot;)&#39;

  <span class="tok-comment"># 2) Mint a fresh Correlation ID for 100% of requests and echo it back (echo_downstream: true)</span>
  - name: correlation-id
    config:
      header_name: X-Correlation-ID
      generator: uuid#counter
      echo_downstream: true

  <span class="tok-comment"># 3) Authenticate API keys (matches consumers above + curl -H &quot;x-api-key: $KEY_WEB&quot;)</span>
  - name: key-auth
    config:
      key_names: [apikey, x-api-key]
      key_in_query: false
      hide_credentials: true

  <span class="tok-comment"># 4) Export OpenTelemetry spans (OTLP/HTTP) asynchronously to internal OTel Collector</span>
  <span class="tok-comment">#    Uses traces_endpoint (Kong 3.8+/3.9+) and propagation.extract: [] so public clients cannot force -01</span>
  - name: opentelemetry
    config:
      traces_endpoint: http://otel-collector:4318/v1/traces
      propagation:
        default_format: w3c
        extract: []
        inject: [w3c]
      resource_attributes:
        service.name: labflow-kong-gateway
        deployment.environment: dev
      queue:
        max_batch_size: 200
        max_coalescing_delay: 1
        max_entries: 10000</code></pre>

<p><strong>2) Minimal <code>otel-collector.yml</code> receiving OTLP from Kong &amp; microservices (with a <code>memory_limiter</code> safety valve) and forwarding to Jaeger:</strong></p>
<pre><code class="language-yaml"><span class="tok-comment"># otel-collector.yml (not executed on authoring host — requires Docker)</span>
receivers:
  otlp:
    protocols:
      http:
        endpoint: 0.0.0.0:4318   <span class="tok-comment"># Kong opentelemetry plugin pushes spans here</span>
      grpc:
        endpoint: 0.0.0.0:4317   <span class="tok-comment"># Spring Boot / Node.js SDKs can use gRPC or HTTP</span>

processors:
  memory_limiter:                <span class="tok-comment"># RAM safety valve: shed spans before OOM-killing Collector</span>
    check_interval: 1s
    limit_mib: 512
  batch:                         <span class="tok-comment"># Group spans into batches to cut network/disk I/O</span>
    timeout: 2s
    send_batch_size: 512

exporters:
  otlp/jaeger:
    endpoint: jaeger:4317
    tls:
      insecure: true             <span class="tok-comment"># Internal Docker network only; enable TLS in production!</span>

service:
  pipelines:
    traces:
      receivers: [otlp]
      processors: [memory_limiter, batch]
      exporters: [otlp/jaeger]</code></pre>

<p><strong>3) <code>docker-compose.yml</code> wiring <code>kong:3.9</code> (with tracing instrumentation &amp; head sampling env vars), a runnable <code>booking-service</code> upstream, OTel Collector, and Jaeger:</strong></p>
<pre><code class="language-yaml"><span class="tok-comment"># docker-compose.yml (not executed on authoring host — requires Docker)</span>
services:
  booking-service:
    image: node:22-alpine
    command:
      - node
      - -e
      - &gt;-
        require(&#39;http&#39;).createServer((req, res) =&gt; {
          res.writeHead(201, {&#39;content-type&#39;: &#39;application/json&#39;});
          res.end(JSON.stringify({
            bookingId: &#39;BK-2026-091&#39;,
            receivedTraceparent: req.headers[&#39;traceparent&#39;] || null,
            receivedCorrelationId: req.headers[&#39;x-correlation-id&#39;] || null
          }));
        }).listen(21424, &#39;0.0.0.0&#39;);
    networks: [labflow-net]

  kong:
    image: kong:3.9
    depends_on: [booking-service, otel-collector]
    environment:
      KONG_DATABASE: &quot;off&quot;
      KONG_DECLARATIVE_CONFIG: /etc/kong/kong.yml
      KONG_ADMIN_LISTEN: 127.0.0.1:8001       <span class="tok-comment"># Lock Admin API to loopback only</span>
      KONG_TRACING_INSTRUMENTATIONS: all      <span class="tok-comment"># Enable Root Span + proxy/plugin spans inside Kong</span>
      KONG_TRACING_SAMPLING_RATE: &quot;0.1&quot;       <span class="tok-comment"># 10% head-based sampling (set 1.0 only for local debug)</span>
    volumes:
      - ./kong.yml:/etc/kong/kong.yml:ro
    ports:
      - &quot;127.0.0.1:8000:8000&quot;                 <span class="tok-comment"># Only the proxy port, localhost only on your dev machine</span>
    networks: [labflow-net]

  otel-collector:
    image: otel/opentelemetry-collector:latest
    command: [&quot;--config=/etc/otel-collector.yml&quot;]
    volumes:
      - ./otel-collector.yml:/etc/otel-collector.yml:ro
    networks: [labflow-net]                   <span class="tok-comment"># NEVER publish ports 4317/4318 to the Internet!</span>

  jaeger:
    image: jaegertracing/all-in-one:latest
    environment:
      COLLECTOR_OTLP_ENABLED: &quot;true&quot;
    ports:
      - &quot;127.0.0.1:16686:16686&quot;               <span class="tok-comment"># Jaeger UI bound to localhost on dev machine</span>
    networks: [labflow-net]

networks:
  labflow-net:
    driver: bridge</code></pre>

<p><strong>4) Sending requests and checking headers &amp; traces locally (assign sample keys to shell variables first):</strong></p>
<pre><code class="language-bash"><span class="tok-comment"># Assign sample key to a shell variable before calling curl (not executed on authoring host)</span>
KEY_WEB=demo-key-web

<span class="tok-comment"># 1) Call through Kong proxy; verify 201 from booking-service, echoed X-Correlation-ID, and fresh traceparent</span>
curl -i -X POST -H &quot;x-api-key: $KEY_WEB&quot; http://127.0.0.1:8000/v1/bookings

<span class="tok-comment"># 2) Send 20 requests to see 10% head sampling at work in Jaeger UI</span>
for i in $(seq 1 20); do
  curl -s -o /dev/null -X POST -H &quot;x-api-key: $KEY_WEB&quot; http://127.0.0.1:8000/v1/bookings
done</code></pre>

<p><strong>What you WILL see on your machine:</strong> Because <code>docker-compose.yml</code> runs the <code>booking-service</code> container on <code>labflow-net:21424</code> and <code>kong.yml</code> enables <code>key-auth</code>, Command 1 authenticates <code>$KEY_WEB</code> (omitting the header returns <code>401</code>) and prints <code>HTTP/1.1 201 Created</code> with response header <code>X-Correlation-ID: &lt;uuid&gt;#1</code> plus JSON showing the freshly minted <code>receivedTraceparent</code> and <code>receivedCorrelationId</code> received by <code>booking-service</code>. Even if you pass a spoofed <code>-H &quot;X-Correlation-ID: FAKE&quot;</code> or <code>-H &quot;traceparent: 00-aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa-1111111111111111-01&quot;</code>, <code>pre-function</code> (priority <code>1000000</code>) clears the forged correlation header before <code>correlation-id</code> (<code>100001</code>) runs, and <code>propagation.extract: []</code> makes Kong ignore the untrusted external <code>traceparent</code> while still injecting a fresh W3C header (<code>inject: [w3c]</code>) downstream! Opening <code>http://127.0.0.1:16686</code> (Jaeger UI) and selecting service <code>labflow-kong-gateway</code> displays the sampled waterfall traces (roughly 10% of requests when <code>KONG_TRACING_SAMPLING_RATE=&quot;0.1&quot;</code>) starting at Kong&#39;s Root Span, with child spans for Kong&#39;s proxy hop beneath it. <em>(For an internal trusted gateway behind a locked-down edge proxy, switch <code>extract: []</code> to <code>extract: [w3c]</code> and omit the <code>pre-function</code> clearing step so trusted internal context flows straight through.)</em></p>

<h3>5. Attacker&#39;s perspective, real incidents, and protecting your tracing pipeline</h3>
<p>Tracing headers look like harmless debugging metadata, which is exactly why attackers love abusing them when gateways leave them unguarded:</p>
<ul>
  <li><strong>Forced-Sampling Flood (Sampling DoS):</strong> Your production gateway runs at <code>sampling_rate = 0.01</code> (1%) to keep OpenTelemetry Collector and Tempo/Jaeger within a tight budget. An attacker sends normal-looking GET requests carrying <code>traceparent: 00-&lt;random&gt;-&lt;random&gt;-01</code>. If your public edge blindly honors the <code>01</code> flag, telemetry volume spikes up to <strong>100×</strong> (Demo 3 Phase 1A demonstrated a 5.5× jump from just 50% attack traffic!), flooding the Collector, spiking CPU across every microservice, and rapidly filling storage disks — the exact disk-exhaustion hazard seen during <code>cuongthai.com</code>&#39;s <strong>18/08/2026</strong> <code>no space left on device</code> incident.</li>
  <li><strong>Correlation ID Spoofing &amp; Log Mixing:</strong> An attacker sends a static <code>X-Correlation-ID</code> across thousands of abuse requests (or injects absurdly long strings / control characters) to pollute log aggregation and confuse incident responders trying to trace one victim&#39;s session.</li>
  <li><strong>Secrets &amp; PII Leaking into Span Attributes (OWASP API8:2023 — Security Misconfiguration):</strong> Enabling &quot;record all HTTP headers&quot; or &quot;record request body&quot; on gateway spans silently copies <code>Authorization: Bearer …</code>, <code>x-api-key</code>, <code>Cookie</code>, or user personal data into Jaeger/Tempo — where dozens of developers and interns have read access! Never capture raw auth headers or raw bodies in trace spans; record only safe metadata (<code>http.route</code>, <code>http.status_code</code>, <code>consumer</code> username, <code>correlation_id</code>).</li>
  <li><strong>Edge Configuration Blast Radius (Meta 04/10/2021 lesson):</strong> According to <a href="https://engineering.fb.com/2021/10/05/networking-traffic/outage-details/" target="_blank" rel="noopener">Meta Engineering&#39;s official outage postmortem</a>, a central network-layer configuration command propagated globally because safety checks failed to catch it. Applying that lesson to gateway tracing: never flip <code>KONG_TRACING_SAMPLING_RATE</code> to <code>1.0</code> globally on production during an incident without testing telemetry capacity on staging first — a sudden 20×–100× spike in spans can knock over your shared telemetry cluster right when you need visibility most!</li>
</ul>

<div class="callout danger"><p><strong>The &quot;Exposed OTLP Port&quot; trap:</strong> Never publish your OpenTelemetry Collector&#39;s <code>4317</code>/<code>4318</code> ports or Jaeger/Tempo UI (<code>16686</code>) to the public Internet! Anyone scanning port <code>4318</code> can flood fake spans into your storage until your disk fills up, and anyone reaching Jaeger UI can read every internal microservice name, SQL table query, and error stack trace across your entire company.</p></div>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Enforce the trust boundary at the public door</div><div class="lz-nsub">Strip or overwrite untrusted external <code>traceparent</code>, <code>tracestate</code>, and <code>X-Correlation-ID</code> headers on Internet-facing gateways; preserve them only on verified private/internal hops.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Keep OTLP export strictly async &amp; bounded</div><div class="lz-nsub">Batch spans in RAM with a hard queue ceiling (<code>max_entries</code>) so a dead Collector drops spans rather than slowing or OOM-crashing Kong.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Scrub secrets &amp; PII at both Gateway and Collector</div><div class="lz-nsub">Allowlist safe span attributes (route template, status, consumer name) and drop <code>Authorization</code>, <code>x-api-key</code>, <code>Cookie</code>, and raw payloads before spans leave the Collector.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Lock down Collector &amp; Trace UI networks</div><div class="lz-nsub">Keep OTLP ports (<code>4317</code>/<code>4318</code>) on private Docker/VPC networks only, and put Jaeger/Grafana Tempo behind VPN + SSO RBAC.</div></div></div>
</div>

<h3>How companies do this in production</h3>
<ul>
  <li><strong>Keep <code>kong.yml</code> and <code>otel-collector.yml</code> in Git with mandatory PR review:</strong> Just like routes (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-1-3-khai-bao">Lesson 1.3</a>), sampling rates, exporter queue limits, and attribute-scrubbing rules live in Git. Reviewers immediately flag any PR that sets <code>KONG_TRACING_SAMPLING_RATE=1.0</code> in production or logs raw HTTP headers into spans.</li>
  <li><strong>Verify end-to-end waterfalls on staging before releasing a new microservice:</strong> Staging runs 100% sampling on smoke tests and asserts that every hop from Kong → Spring Boot → Node.js → DB appears under <strong>one single <code>trace_id</code></strong> (catching missing <code>traceparent</code> propagation before users ever hit production!).</li>
  <li><strong>Lock down Admin API, issue revocable per-client keys, and isolate telemetry:</strong> Kong&#39;s Admin API (<code>:8001</code>) never faces the Internet (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-8-3-bao-mat-admin">Lesson 8.3</a>). Every client receives an individual revocable key/token (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-2-1-key-auth">Lesson 2.1</a>), and only the safe <code>consumer</code> username (never the secret key!) is tagged on spans and access logs.</li>
  <li><strong>Connect per-route p95/5xx metrics, logs, and traces for fast triage and canary rollbacks:</strong> Teams embed <code>trace_id</code> inside every JSON access log (Lesson 5.1) and pair it with per-route latency/error metrics (Lesson 5.2). Because Kong&#39;s open-source <code>prometheus</code> plugin exports standard Prometheus text without native OpenMetrics Exemplars, jumping from a Grafana spike to a trace on Kong OSS works by filtering Jaeger/Tempo on matching <code>route</code>/<code>service</code> labels and the spike time window — or by having the OpenTelemetry Collector derive Exemplar-backed metrics (via its <code>spanmetrics</code> connector) into an OpenMetrics-capable backend. During a canary release (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-6-2-canary">Lesson 6.2</a>), when a written rollback gate trips (e.g., canary <code>5xx</code> or p95 breaches threshold), engineers jump straight from the Grafana spike into the exact canary waterfall trace to see which downstream call broke!</li>
</ul>

<h3>What interviewers will ask</h3>
<ol>
  <li><strong>[Intern / Fresher] &quot;We already put an <code>X-Correlation-ID</code> header on every request at the gateway. Why do we still need OpenTelemetry distributed tracing?&quot;</strong><br>
    <em>Model answer:</em> A Correlation ID ties flat log lines together (&quot;these 12 log entries came from the same request&quot;), which is great for reading error messages at 100% coverage. Distributed tracing goes further by encoding the <strong>parent-child call tree and exact timing waterfall</strong> (via <code>trace-id</code> + <code>parent-span-id</code> + start/end timestamps), so you immediately see <em>which</em> hop ran in parallel vs. sequentially and which microservice caused 70% of the latency.<br>
    <em>Follow-up &quot;why&quot;:</em> &quot;Why not drop Correlation ID once you have OpenTelemetry?&quot; — Because traces are usually sampled (e.g., 5% kept), whereas <code>X-Correlation-ID</code> is echoed on 100% of responses (<code>echo_downstream: true</code>) so any customer error report can still be looked up in logs even if that request was not traced.<br>
    <em>Common mistake:</em> Thinking <code>X-Correlation-ID</code> and <code>traceparent</code> are mutually exclusive and deleting one of them.</li>
  <li><strong>[1–2 Years Backend] &quot;In Jaeger, a <code>POST /v1/bookings</code> trace shows <code>booking-service</code> taking 200 ms, yet the downstream <code>notify-service</code> call does not appear under it — instead, <code>notify-service</code> shows up as separate root traces. What went wrong and how do you fix it?&quot;</strong><br>
    <em>Model answer:</em> That is a classic <strong>broken (orphan) trace</strong> caused by missing context propagation: <code>booking-service</code> received <code>traceparent</code> from Kong, but failed to inject <code>traceparent</code> into its outbound HTTP request to <code>notify-service</code>. Without an incoming header, <code>notify-service</code> opened a brand-new <code>trace_id</code>. Fix it by enabling OpenTelemetry HTTP client auto-instrumentation (or injecting <code>traceparent</code> inside a single shared outbound HTTP client wrapper) and adding a staging test that asserts 1 unique <code>trace_id</code> across all hops.<br>
    <em>Follow-up &quot;why&quot;:</em> &quot;What if <code>booking-service</code> communicates with <code>notify-service</code> via RabbitMQ or Redis Queue instead of HTTP?&quot; — Queues have no live async call stack, so the producer must serialize <code>traceparent</code> into the message headers/payload and the worker must extract it to link a child span or span link (<a href="/courses/observability-monitoring/learn?lessonSlug=obs-3-3-qua-ranh-gioi">Observability 3.3</a>).<br>
    <em>Common mistake:</em> Blaming Kong&#39;s <code>opentelemetry</code> plugin when the first hop (<code>booking-service</code>) already received the trace correctly!</li>
  <li><strong>[2–3 Years / Mid-Senior] &quot;Compare Head-Based Sampling at the API Gateway with Tail-Based Sampling at the OpenTelemetry Collector. Why shouldn&#39;t each microservice pick its own random 10% sample rate?&quot;</strong><br>
    <em>Model answer:</em> If three microservices each sample 10% independently, the probability that all three record the same request drops to <code>0.1 × 0.1 × 0.1 = 0.1%</code> — producing useless Swiss-cheese traces! <strong>Head-based sampling</strong> makes ONE decision at the gateway and carries it in the W3C flag (<code>01</code>/<code>00</code>), so all downstream hops record complete trees cheaply, though rare errors in the unsampled 90% are missed. <strong>Tail-based sampling</strong> buffers traces in the Collector until completion so you keep 100% of <code>5xx</code> and slow traces while dropping routine fast <code>200</code>s — at the cost of higher Collector RAM and trace-ID-aware load balancing across Collectors (because all spans of one <code>trace-id</code> must land on the <em>same</em> Collector machine before it can judge whether the complete request erred or ran slowly).<br>
    <em>Follow-up &quot;why&quot;:</em> &quot;Can you combine both?&quot; — Yes: at very high RPS, do coarse head sampling at the edge (e.g., keep 25%) and tail sampling at the Collector (keep 100% of errors/slow traces from that pool, plus 5% of normal ones) to balance cost and visibility.<br>
    <em>Common mistake:</em> Claiming &quot;Tail sampling runs inside Kong&quot; — Kong cannot run tail sampling for multi-hop downstream spans because Kong does not collect spans from internal service-to-service hops; tail sampling belongs in the OTel Collector.</li>
  <li><strong>[3+ Years / System Design] &quot;Your public Kong cluster handles 15,000 req/s with 1% tracing enabled. Suddenly, OTel Collector CPU hits 100% and Jaeger disk fills up, even though traffic didn&#39;t grow. What happened, and how do you harden the gateway?&quot;</strong><br>
    <em>Model answer:</em> Most likely a <strong>Forced-Sampling Flood</strong> (or misconfigured client SDK) sending <code>traceparent: 00-...-01</code> on public requests, overriding the gateway&#39;s 1% head-sampling rate and multiplying span volume up to 100×! Hardening requires four layers: (1) ignore untrusted external <code>traceparent</code> headers at the public edge (e.g., <code>propagation.extract: []</code> in Kong&#39;s <code>opentelemetry</code> plugin) so the gateway owns the sampling decision; (2) enforce bounded async batch queues (<code>max_entries</code>) in Kong so Collector backpressure drops spans rather than stalling client latency; (3) enable the <code>memory_limiter</code> processor inside the OTel Collector (a RAM safety valve that sheds incoming spans once memory approaches its ceiling instead of letting the Collector crash with OOM); and (4) keep Collector OTLP ports strictly off the public Internet.<br>
    <em>Follow-up &quot;why&quot;:</em> &quot;What if a trusted mobile app genuinely wants to trace a single slow user session from the phone?&quot; — Instead of trusting arbitrary public <code>traceparent -01</code> headers, gate client-initiated debug tracing behind an authenticated internal feature flag / signed debug token for specific QA accounts, strictly rate-limited.<br>
    <em>Common mistake:</em> Saying &quot;just scale Jaeger to 10× more disks&quot; without closing the untrusted public header hole!</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
  <ol>
    <li><strong>Run all three demos locally and inspect every trace ID:</strong> execute <code>node chay/api-gateway-5-3-tracing/01-gateway-mo-dau-trace-va-bieu-do-thac.mjs</code>, <code>02-ranh-gioi-tin-cay-va-trace-bi-gay.mjs</code>, and <code>03-lay-mau-tai-bien-va-co-lap-collector.mjs</code>. Verify that Demo 1 links all 5 spans under one <code>trace_id</code>, Demo 2 shows 1 trace for Scenarios A &amp; B vs. 2 disconnected traces for Scenario C, and Demo 3 proves Phase 1B blocks the 5.5× forced-sampling flood.</li>
    <li><strong>Optimize the bottleneck you spotted in Demo 1&#39;s waterfall:</strong> open <code>chay/api-gateway-5-3-tracing/01-gateway-mo-dau-trace-va-bieu-do-thac.mjs</code>. Inside <code>bookingServer</code>, instead of awaiting <code>rooms-service</code> and <code>notify-service</code> sequentially, run both <code>fetch(...)</code> calls in parallel with <code>Promise.all([...])</code> (keeping the exact same <code>forwardHeaders</code>). Re-run and compare the waterfall bars and total request duration!</li>
    <li><strong>Fix the broken trace in Demo 2:</strong> open <code>chay/api-gateway-5-3-tracing/02-ranh-gioi-tin-cay-va-trace-bi-gay.mjs</code>, locate the <code>isBuggy</code> branch inside <code>bookingServer</code>, and forward <code>x-correlation-id</code> and <code>traceparent</code> properly. Re-run and verify that <code>C-BROKEN-TRACE</code> drops from <code>so trace_id khac nhau: 2</code> down to <code>1</code> with zero orphan spans!</li>
    <li><strong>Test strict Correlation ID sanitization in Demo 2:</strong> send an extra test request to <code>PORT_INTERNAL_GW</code> with an oversized 120-character <code>x-correlation-id</code> (violating <code>SAFE_CORR_RE</code>). Confirm that even on the internal gateway, an invalid format is rejected and replaced with a fresh <code>gw-...</code> ID instead of polluting downstream logs.</li>
  </ol>
  <p><strong>Done when:</strong> Demo 1&#39;s parallel waterfall shows overlapping <code>rooms-service</code> and <code>notify-service</code> bars with lower total duration, Demo 2&#39;s fixed <code>C-BROKEN-TRACE</code> merges cleanly into 1 single <code>trace_id</code>, and Demo 3 confirms <code>30/30</code> HTTP 200 responses despite the Collector returning <code>503</code>.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Correlation ID (<code>X-Correlation-ID</code>)</span><span class="v">A request-scoped identifier minted or validated at the gateway, forwarded to all services for log correlation, and echoed back to the client (<code>echo_downstream</code>) for support tickets.</span></div>
  <div class="kv"><span class="k">Root Span</span><span class="v">The top-most span in a distributed trace tree, opened at the API Gateway so gateway auth/rate-limit/proxy overhead is measured alongside downstream microservices.</span></div>
  <div class="kv"><span class="k">Context Propagation (<code>traceparent</code>)</span><span class="v">Passing W3C <code>trace-id</code>, current <code>span-id</code> (as parent), and the sampling bit across every HTTP/queue hop so all spans attach to one tree instead of breaking into orphans.</span></div>
  <div class="kv"><span class="k">OpenTelemetry &amp; OTLP</span><span class="v">The vendor-neutral open standard and protocol (HTTP/gRPC) used by Kong&#39;s <code>opentelemetry</code> plugin and service SDKs to ship traces to an OpenTelemetry Collector.</span></div>
  <div class="kv"><span class="k">Head-Based vs. Tail-Based Sampling</span><span class="v">Head sampling decides at the gateway door (cheap, carried in W3C flag); tail sampling buffers complete traces in the Collector to keep 100% of errors and slow requests.</span></div>
  <div class="kv"><span class="k">Trust Boundary (Public vs. Internal Edge)</span><span class="v">The security line where an Internet-facing gateway strips/overwrites untrusted client trace headers to prevent correlation spoofing and forced-sampling (<code>-01</code>) DoS floods.</span></div>
  <div class="kv"><span class="k">Orphan / Broken Trace</span><span class="v">A split trace caused when an intermediate service forgets to forward <code>traceparent</code>, forcing the downstream hop to start an unrelated new <code>trace_id</code>.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li><strong>The Gateway must open the trace:</strong> Metrics (Lesson 5.2) flag which route slowed down, and logs (Lesson 5.1) capture one hop — only a gateway-initiated Root Span reveals both Kong plugin overhead (<code>6.8 ms</code>) and every downstream hop in one waterfall (Demo 1 exposed <code>notify-service</code> burning <code>146.2 ms</code> / ~69% of total time).</li>
  <li><strong>Keep BOTH Correlation ID and OpenTelemetry tracing:</strong> <code>correlation-id</code> with <code>echo_downstream: true</code> gives 100% request-to-log linking even when traces are sampled down, while Kong&#39;s open-source <code>opentelemetry</code> plugin exports full OTLP span trees to an OTel Collector → Jaeger/Tempo.</li>
  <li><strong>Enforce the trust boundary at the public door:</strong> Never blindly trust client-supplied <code>X-Correlation-ID</code> or <code>traceparent</code> from the Internet; overwrite/sanitize at the public edge and preserve context only across trusted internal hops (Demo 2).</li>
  <li><strong>Context propagation breaks if even ONE hop forgets <code>traceparent</code>:</strong> One missing header creates orphan traces with separate <code>trace_id</code>s; enforce propagation via OTel auto-instrumentation or a shared HTTP client wrapper, verified in staging.</li>
  <li><strong>Control telemetry cost and isolate Collector failures:</strong> Use head-based sampling at the gateway (<code>KONG_TRACING_SAMPLING_RATE</code>), ignore untrusted external <code>-01</code> flags (Demo 3 stopped a 5.5× flood), and always export spans asynchronously through a bounded RAM queue so a dead Collector never blocks users (<code>30/30</code> HTTP 200 in ~10 ms).</li>
  <li><strong>Next up:</strong> Now that you have all three pillars at the front door — logs (5.1), metrics (5.2), and traces (5.3) — in <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-5-4-canh-bao">Lesson 5.4 (Alerting and debugging production traffic)</a> you will combine them into live alert rules and a five-minute production debugging playbook!</li>
</ul>

<a class="link-card" href="https://developer.konghq.com/gateway/" target="_blank" rel="noopener">
  <span class="lc-ico">🦍</span>
  <span class="lc-body"><span class="lc-title">Kong Gateway Official Documentation</span><span class="lc-sub">Reference for Kong&#39;s open-source correlation-id and opentelemetry plugins, tracing instrumentations, and DB-less setup.</span></span>
</a>
<a class="link-card" href="https://developer.konghq.com/gateway/configuration/" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">Kong Gateway Configuration Reference</span><span class="lc-sub">Official reference for KONG_TRACING_INSTRUMENTATIONS, KONG_TRACING_SAMPLING_RATE, and KONG_ADMIN_LISTEN environment variables.</span></span>
</a>
<a class="link-card" href="https://api-security.owasp.org/editions/2023/en/0x11-t10" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">OWASP API Security Top 10 (2023)</span><span class="lc-sub">Covers API8:2023 (Security Misconfiguration) — protecting against misconfigured telemetry pipelines that accidentally copy auth headers or PII into spans and logs.</span></span>
</a>
<a class="link-card" href="https://engineering.fb.com/2021/10/05/networking-traffic/outage-details/" target="_blank" rel="noopener">
  <span class="lc-ico">📡</span>
  <span class="lc-body"><span class="lc-title">Meta Engineering — October 4, 2021 Outage Details</span><span class="lc-sub">Official postmortem demonstrating configuration blast radius at the network edge and why global config changes need staging guards.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 5 · Bài 5.3 · Quan sát hệ thống từ cổng vào</span>
<h2>Lần vết request phân tán từ API Gateway: Correlation ID, mở đầu Root Span bằng OpenTelemetry, lấy mẫu tại biên và ranh giới tin cậy</h2>
<p class="lead">Ở <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-5-1-log">Bài 5.1</a>, bạn đã mở cuốn sổ khách ở quầy lễ tân (log truy cập có cấu trúc), còn ở <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-5-2-metrics">Bài 5.2</a>, bạn đã treo bảng đồng hồ Prometheus ngay trên quầy. Bây giờ thử tưởng tượng Grafana báo <code>upstream_p95</code> của <code>bookings-route</code> vừa nhảy lên 210 ms — nhưng phía sau cổng vào, <code>booking-service</code> (Spring Boot) lại gọi tiếp sang <code>rooms-service</code> (Node.js) và <code>notify-service</code> (gửi email SMTP). Chỉ số metrics chỉ báo <em>&quot;phía sau gateway đang chậm&quot;</em>, còn access log của Kong chỉ nhìn thấy mỗi chặng đầu tiên. Bài này ghép mảnh ghép thứ ba hoàn thiện tam giác quan sát ở cửa vào: bạn sẽ cho gateway đóng dấu <strong>Correlation ID (mã tương quan)</strong> và mở <strong>Root Span (nhịp gốc)</strong> của mỗi cây lần vết bằng <strong>OpenTelemetry (OTLP)</strong>, đọc biểu đồ thác thật qua nhiều service, siết <strong>ranh giới tin cậy giữa biên công khai và chặng nội bộ</strong>, chạy <strong>lấy mẫu tại biên (head-based sampling)</strong> và chặn tấn công <strong>ép lấy mẫu (forced-sampling flood)</strong>.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/observability-monitoring/learn?lessonSlug=obs-3-3-qua-ranh-gioi">Observability 3.3 (Đi qua ranh giới: proxy, CSDL, hàng đợi, worker)</a>, <a href="/courses/observability-monitoring/learn?lessonSlug=obs-3-4-trace-context">Observability 3.4 (W3C Trace Context: traceparent &amp; tracestate)</a>, <a href="/courses/observability-monitoring/learn?lessonSlug=obs-6-1-span-la-gi">Observability 6.1 (Một span là một khoảng thời gian có cha)</a>, <a href="/courses/observability-monitoring/learn?lessonSlug=obs-6-3-lay-mau">Observability 6.3 (Lấy mẫu)</a>, <a href="/courses/observability-monitoring/learn?lessonSlug=obs-6-4-doc-bieu-do-thac">Observability 6.4 (Đọc biểu đồ thác)</a> và <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-6-4-tuong-quan">Debug 6.4 (Lần theo request qua nhiều dịch vụ bằng Correlation ID)</a>: bạn đã nắm định dạng 4 trường của header <code>traceparent</code>, cách các span xếp thành cây cha–con, cũng như cách mang ID qua chú thích SQL hay payload hàng đợi. Bài này KHÔNG giảng lại những nền tảng đó — mà tập trung trọn vẹn vào <strong>vai trò riêng của tầng API Gateway</strong>: khi nào gateway phải <strong>tự sinh mới hay chuyển tiếp</strong> Correlation ID và <code>traceparent</code>, cách Kong 3.9 OSS mở đầu <strong>Root Span</strong> bằng plugin <code>correlation-id</code> và <code>opentelemetry</code>, cách lấy mẫu tại biên điều phối mọi service hạ nguồn và cách bảo vệ đường ống trace trước header giả từ Internet lẫn sự cố sập Collector.</p></div>

<h3>1. Từ Log và Metrics sang Distributed Tracing: vì sao Gateway phải là người mở đầu trace</h3>
<p>Quay lại hình ảnh toà nhà văn phòng nhiều công ty: API Gateway (Kong) là <strong>quầy lễ tân ở sảnh chính</strong>. Log truy cập (Bài 5.1) là <strong>cuốn sổ ghi danh</strong>; chỉ số Prometheus (Bài 5.2) là <strong>bảng điện tử đếm lượt và đo tốc độ</strong>. Còn <strong>Distributed Tracing (lần vết phân tán)</strong> chính là <strong>tờ phiếu hồ sơ có mã số kèm thẻ bấm giờ theo từng chặng</strong> mà nhân viên lễ tân kẹp ngay vào hồ sơ của vị khách lúc vừa bước qua cửa chính.</p>
<p>Hãy nhìn một lượt đặt phòng thật trong dự án <strong>LabFlow</strong>: sinh viên bấm &quot;Đặt phòng LAB-A201&quot; (<code>POST /v1/bookings</code>). Lễ tân (Kong) đóng dấu số phiếu (<strong>Correlation ID — mã tương quan</strong>) và bấm nút bắt đầu đồng hồ tổng (<strong>Root Span — nhịp gốc</strong>, bản ghi khoảng thời gian bao trùm cả request). Yêu cầu lên tầng 5 (<code>booking-service</code> viết bằng Spring Boot), tầng 5 gọi sang tầng 4 (<code>rooms-service</code> viết bằng Node.js) kiểm tra phòng trống, rồi nhắn tầng 6 (<code>notify-service</code>) gửi email xác nhận. Mỗi phòng ban bấm thêm giờ vào, giờ ra và ghi rõ &quot;tầng nào gọi mình&quot; lên đúng tờ phiếu đó (<strong>Child Spans — nhịp con</strong>). Khi sinh viên phàn nàn &quot;bấm đặt phòng chờ hơn 200 ms!&quot;, bạn mở đúng một <strong>biểu đồ thác (waterfall chart)</strong> và thấy trắng đen trong hai giây: lễ tân tốn 6,8 ms, tầng 5 tự xử lý ~20 ms, tầng 4 tốn 25,6 ms, còn tầng 6 treo hết 146,2 ms!</p>
<p>Vì sao <strong>gateway</strong> — chứ không phải microservice đầu tiên — phải là người mở đầu trace? Bởi nếu request bị nghẽn ngay trong plugin <code>key-auth</code> của Kong, chờ Redis đếm hạn mức (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-3-2-redis-cum">Bài 3.2</a>), kẹt mở kết nối TCP tới upstream, hay dính lỗi <code>504</code> trước khi kịp chạm tới Spring Boot, thì một trace bắt đầu từ bên trong Spring Boot sẽ hoàn toàn mù tịt về mọi thứ xảy ra ở cửa!</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Cửa vào (Gateway Root Span)</span><span class="lz-d">Khách gửi <code>POST /v1/bookings</code>. Gateway đóng dấu <code>X-Correlation-ID</code>, mở <strong>Root Span</strong> (<code>trace-id</code> + <code>root-span-id</code>) và quyết định lấy mẫu (<code>01</code> hay <code>00</code>).</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Span chuyển tiếp của Gateway</span><span class="lz-d">Sau khi plugin xác thực và rate-limit chạy xong, Gateway mở proxy span và gắn <code>traceparent</code> + <code>X-Correlation-ID</code> vào request gửi xuống upstream.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Chặng 1: <code>booking-service</code></span><span class="lz-d">Spring Boot đọc <code>traceparent</code>, ghi nhận span con của mình, rồi truyền tiếp <strong>cùng <code>trace-id</code></strong> với <code>span-id</code> mới của nó làm cha khi gọi service khác.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Chặng 2 &amp; 3: Rooms &amp; Notify</span><span class="lz-d"><code>rooms-service</code> (Node.js) và <code>notify-service</code> lần lượt gắn span con dưới <code>booking-service</code>. Nếu đi qua hàng đợi, ngữ cảnh đi kèm payload job (<a href="/courses/background-jobs/learn?lessonSlug=job-9-2-trace">Hàng đợi 9.2</a>).</span></div>
  <div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Xuất OTLP bất đồng bộ &amp; Thác</span><span class="lz-d">Gateway và các service đẩy span bất đồng bộ theo lô sang <strong>OpenTelemetry Collector</strong>, rồi lưu vào Jaeger hoặc Grafana Tempo để soi biểu đồ thác.</span></div>
</div>

<h4>Hoàn thiện Tam giác Quan sát ngay tại API Gateway</h4>
<table>
  <thead>
    <tr><th>Trụ cột ở Gateway</th><th>Bài học</th><th>Câu hỏi nó trả lời giỏi nhất</th><th>Cách nối với hai trụ cột còn lại</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Log truy cập (Access Logs)</strong></td><td><a href="/courses/api-gateway/learn?lessonSlug=api-gateway-5-1-log">Bài 5.1</a></td><td>&quot;Đúng lượt gọi <em>này</em> có header, mã HTTP, consumer và dòng lỗi chi tiết gì?&quot;</td><td>Ghi kèm trường JSON <code>correlation_id</code> và <code>trace_id</code> vào mọi dòng log của gateway và service.</td></tr>
    <tr><td><strong>Chỉ số (Prometheus Metrics)</strong></td><td><a href="/courses/api-gateway/learn?lessonSlug=api-gateway-5-2-metrics">Bài 5.2</a></td><td>&quot;Route nào đang vọt p95 hay tăng tỉ lệ 5xx trên toàn lưu lượng ngay lúc này?&quot;</td><td>Plugin <code>prometheus</code> mã nguồn mở của Kong xuất định dạng văn bản Prometheus chuẩn (không tự gắn OpenMetrics Exemplars). Thực tế trên Kong OSS, kỹ sư nhảy từ đỉnh Grafana sang Jaeger/Tempo bằng cách lọc theo nhãn <code>route</code>/<code>service</code> + đúng khung thời gian sự cố — hoặc sinh metrics có Exemplars ở tầng OpenTelemetry Collector (<code>spanmetrics</code>) / backend hỗ trợ OpenMetrics.</td></tr>
    <tr><td><strong>Lần vết (Distributed Tracing)</strong></td><td><strong>Bài này (5.3)</strong></td><td>&quot;Qua Kong + 3 microservice + CSDL, <em>đích danh chặng nào</em> làm request 212 ms này chậm?&quot;</td><td>Thuộc tính (attributes) của span mang <code>correlation_id</code>, <code>http.route</code> và <code>http.status_code</code> để nhảy ngược về log Loki/ELK.</td></tr>
  </tbody>
</table>

<div class="note-ct"><strong>Liên hệ tình huống thật trên <code>cuongthai.com</code>:</strong> Trên <code>cuongthai.com</code>, mọi tính năng AI đều đi qua một cổng LLM có chuỗi dự phòng nhiều chặng (<strong>cổng 1 → cổng 2 → cổng 3</strong> ngay trong cùng một lượt gọi), và <strong>Cloudflare cắt các request chạy quá ~100–125 giây (lỗi <code>524</code>)</strong>. Nếu không mở trace từ biên, mỗi lần dính lỗi <code>524</code> hay lỗi <code>Upstream stream ended without a terminal response event</code> bạn rất dễ đoán mò — nhớ lại trên <code>cuongthai.com</code> lỗi stream đó từng suýt bị đổ oan cho &quot;model hỏng&quot; trước khi phát hiện có phép đo tải khác chạy chồng! Khi có Root Span ở cổng và mỗi lượt gọi dự phòng là một child span, bạn nhìn thấy ngay cổng LLM nào treo bao nhiêu giây trước khi tự chuyển cổng. Tương tự, việc trả <code>X-Correlation-ID</code> về trình duyệt ở mọi phản hồi (kể cả lúc sự cố <code>502</code> ngày <strong>18/08/2026</strong>) giúp chỉ cần chép một mã ngắn là lôi ngay ra đúng dòng log phía sau.</div>

<h3>2. Correlation ID ở tầng Gateway: sinh mới, chuyển tiếp, trả về client — và đừng tin mù quáng ở rìa công khai</h3>
<p>Trước khi nói tới toàn bộ cây span OpenTelemetry, mọi API Gateway đều bắt đầu bằng một thứ đơn giản hơn nhưng hữu ích trên 100% lưu lượng: <strong>Correlation ID (mã tương quan)</strong> — một header HTTP như <code>X-Correlation-ID</code> hay <code>X-Request-ID</code> dùng để buộc chung mọi dòng log sinh ra cho cùng một lượt gọi của người dùng xuyên qua mọi service. Khoan đã — nếu đã có W3C <code>traceparent</code> (chứa <code>trace-id</code> 32 ký tự hex), sao ngoài đời thật các công ty vẫn bật thêm plugin Correlation ID ở gateway? Ba lý do rất thực tế:</p>
<ol>
  <li><strong>Phủ 100% ngay cả khi trace bị lấy mẫu giảm xuống:</strong> Để tiết kiệm chi phí lưu trữ, bạn có thể chỉ lưu 5% số trace vào Jaeger/Tempo, nhưng bạn vẫn cần <strong>100% dòng log lỗi</strong> ở Kong, Spring Boot và Node.js khớp được với nhau bằng cùng một mã.</li>
  <li><strong>Thân thiện với hỗ trợ khách hàng (<code>echo_downstream: true</code>):</strong> Khi Kong gửi ngược <code>X-Correlation-ID</code> trong header phản hồi, màn hình lỗi trên frontend có thể hiện <em>&quot;Đặt phòng thất bại (Mã hỗ trợ: gw-60969681-f21)&quot;</em>. Người dùng chụp màn hình gửi mã ngắn đó, bạn dán vào Loki/Kibana là mọi dòng log từ Kong tới Spring Boot hiện ra tức thì!</li>
  <li><strong>Dịch vụ cũ chưa gắn SDK OpenTelemetry:</strong> Ngay cả một script nhỏ hay đối tác nhận webhook không hỗ trợ OpenTelemetry vẫn dễ dàng đọc và in ra một chuỗi header thuần.</li>
</ol>

<h4>Quy tắc Ranh giới Tin cậy (Trust Boundary): sinh mới hay chuyển tiếp ở biên công khai so với chặng nội bộ</h4>
<p>Đây là quyết định quan trọng nhất ở tầng gateway — và là chỗ sinh viên hay lập trình viên mới rất dễ làm sai. <strong>&quot;Nếu client bên ngoài tự gửi sẵn header <code>X-Correlation-ID</code> hoặc <code>traceparent</code> thì gateway nên giữ lại hay vứt đi?&quot;</strong> Câu trả lời phụ thuộc hoàn toàn vào <em>vị trí đứng của gateway</em>:</p>

<table>
  <thead>
    <tr><th>Vị trí đứng của Gateway</th><th>Header <code>X-Correlation-ID</code> đi vào</th><th>Header W3C <code>traceparent</code> đi vào</th><th>Vì sao?</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Biên công khai (Public Edge Gateway)</strong> — đón trực tiếp trình duyệt, app di động hoặc đối tác ngoài Internet</td><td><strong>Tự sinh mã mới (ghi đè)</strong> — hoặc kiểm tra chặt định dạng/độ dài (<code>^[a-zA-Z0-9._-]{8,64}$</code>) và không bao giờ tin nó là duy nhất. Cách an toàn nhất: gateway tự đúc mã sạch; nếu cần đối chiếu với đối tác thì lưu giá trị khách gửi vào một trường riêng không tin cậy như <code>client_ref_id</code>.</td><td><strong>Bỏ qua hoặc xoá <code>traceparent</code> từ ngoài</strong> (đặc biệt là cờ lấy mẫu <code>01</code>!) rồi tự mở Root Span mới theo tỉ lệ lấy mẫu của chính gateway.</td><td>Người gọi ngoài Internet không đáng tin. Họ có thể cố tình gửi mã trùng nhau, bơm chuỗi dài hàng chục KB/ký tự điều khiển, hoặc ép cờ <code>01</code> để đánh sập hệ thống trace.</td></tr>
    <tr><td><strong>Đứng sau CDN / Proxy tin cậy</strong> (vd Cloudflare → Nginx → Kong, hoặc gateway nội bộ giữa các dịch vụ)</td><td><strong>Chuyển tiếp mã đã kiểm định</strong> (như <code>CF-Ray</code> hay mã do proxy rìa đúc ra) — với điều kiện mạng đã khoá cứng để kẻ ngoài không thể đi vòng bỏ qua proxy rìa!</td><td><strong>Nối tiếp trace sẵn có</strong> (giữ nguyên <code>trace-id</code>, đặt <code>parent-span-id</code> của gateway trỏ về span trước, và tôn trọng bit lấy mẫu của rìa).</td><td>Giữ liền mạch một cây trace duy nhất từ CDN/rìa ngoài vào tận microservice bên trong mà không bị tách thành hai trace rời.</td></tr>
  </tbody>
</table>

<p>Trên Kong 3.9 OSS, plugin mã nguồn mở <strong><code>correlation-id</code></strong> hỗ trợ ba kiểu sinh mã (<code>generator</code>): <code>uuid</code> (UUIDv4 mới mỗi request), <code>uuid#counter</code> (một UUID theo worker cộng bộ đếm tăng dần — rất nhẹ CPU, là mặc định của Kong), và <code>tracker</code> (nhúng IP/cổng/PID tiến trình/thời gian — tránh bật <code>echo_downstream</code> với <code>tracker</code> ra ngoài công khai kẻo lộ PID và thông tin mạng nội bộ!). Đặt <code>echo_downstream: true</code> sẽ trả lại header đó cho người gọi trong HTTP response.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy 1 — tin mù quáng header <code>X-Correlation-ID</code> hoặc <code>traceparent</code> do client gửi vào cổng công khai (và tưởng dùng <code>request-transformer</code> sẽ xoá được <code>X-Correlation-ID</code> giả).</strong> Mặc định, plugin <code>correlation-id</code> trên Kong giữ nguyên <code>X-Correlation-ID</code> nếu client đã gửi sẵn. Trên một gateway mở ra Internet, hành vi đó trao không cho kẻ xấu hai vũ khí: (1) gửi <em>cùng một</em> chuỗi tĩnh <code>X-Correlation-ID: shared-123</code> cho 50.000 request làm log của mọi người trộn lẫn thành một mớ hỗn độn (hoặc nhét chuỗi dài 32 KB làm phình mọi dòng log và span); và (2) gửi <code>traceparent: 00-...-01</code> để ép Kong và toàn bộ microservice phía sau phải ghi 100% trace! <strong>Chi tiết kỹ thuật rất quan trọng trên Kong OSS:</strong> plugin <code>correlation-id</code> chạy ở độ ưu tiên (priority) rất sớm là <code>100001</code>, trong khi <code>request-transformer</code> chạy muộn hơn nhiều ở priority <code>801</code>. Vì vậy, nếu bạn cấu hình <code>request-transformer</code> để xoá <code>X-Correlation-ID</code> giả thì nó chạy <em>sau</em> khi <code>correlation-id</code> đã kịp chấp nhận và giữ lại mã giả của client — hoàn toàn vô tác dụng! Để ghi đè <code>X-Correlation-ID</code> giả ở cổng công khai Kong OSS, bạn phải xoá header đó ngay ở proxy rìa phía trước Kong (Nginx / Cloudflare) hoặc trong plugin mã nguồn mở <code>pre-function</code> (priority <code>1000000</code>, chạy trước <code>correlation-id</code>) bằng lệnh <code>kong.service.request.clear_header(&quot;X-Correlation-ID&quot;)</code> — còn với <code>traceparent</code> thì đặt <code>propagation.extract: []</code> trong plugin <code>opentelemetry</code>.</p></div>

<h3>3. OpenTelemetry ở tầng Gateway: Root Span, lan truyền ngữ cảnh, xuất OTLP và lấy mẫu tại biên</h3>
<p>Nhắc gọn để bài tự đủ: <strong>OpenTelemetry (OTel)</strong> là bộ chuẩn mở trung lập với nhà cung cấp (dự án của CNCF) cho cả traces, metrics và logs. Trước thời OTel, mỗi hãng có một định dạng và SDK riêng (Jaeger SDK khác Zipkin SDK, khác Datadog hay AWS X-Ray — xem thêm <a href="/courses/cloud-aws/learn?lessonSlug=aws-10-4-tracing">AWS 10.4</a>). Nhờ OpenTelemetry, cả Kong lẫn các service Node.js / Spring Boot đều đẩy span theo một giao thức mở duy nhất là <strong>OTLP (OpenTelemetry Protocol qua HTTP hoặc gRPC)</strong> tới trạm trung chuyển gọi là <strong>OpenTelemetry Collector</strong>. Ngày mai công ty muốn đổi kho lưu trace từ Jaeger sang Grafana Tempo hay một dịch vụ khác, bạn chỉ sửa đúng một đoạn trong cấu hình Collector — không đụng một dòng nào ở Kong hay mã nguồn backend!</p>
<p><em>(Ghi chú về plugin trên Kong 3.9 OSS: bản mã nguồn mở có cả plugin hiện đại <strong><code>opentelemetry</code></strong> lẫn plugin cũ <strong><code>zipkin</code></strong>. Với dự án mới, luôn ưu tiên <code>opentelemetry</code> vì nó nói chuẩn OTLP và W3C Trace Context mặc định; chỉ dùng <code>zipkin</code> khi phải nối vào hệ thống cũ chỉ hiểu header Zipkin B3.)</em></p>

<h4>Chuyện gì xảy ra nếu MỘT microservice ở giữa quên chuyển tiếp <code>traceparent</code>?</h4>
<p><strong>&quot;Nếu Kong mở đầu trace đúng chuẩn, <code>booking-service</code> nhận đúng, nhưng một bạn trong nhóm SWP391 quên gắn <code>traceparent</code> khi gọi sang <code>notify-service</code> thì sao?&quot;</strong> Hậu quả là một <strong>trace bị gãy / mồ côi (broken / orphan trace)</strong>: <code>notify-service</code> không thấy header nào đi tới nên tưởng mình là điểm khởi đầu và tự đúc một <code>trace-id</code> hoàn toàn mới! Mở Jaeger hay Grafana Tempo lên, bạn thấy <code>booking-service</code> treo mất 146 ms mà bên dưới trống hoác chẳng có span con nào, trong khi <code>notify-service</code> lại nằm trơ trọi ở một cây trace khác chẳng liên quan gì! Demo 2 chạy thật ngay bên dưới tái hiện đúng lỗi này (<code>C-BROKEN-TRACE</code>: 2 <code>trace_id</code> rời rạc cho cùng một request).</p>
<p>Trong dự án Node.js và Spring Boot thực tế, bạn tránh lỗi quên truyền tay bằng cách bật bộ tự đo đạc chính thức của OpenTelemetry (như <code>@opentelemetry/auto-instrumentations-node</code> ở Express hoặc Micrometer Tracing / OpenTelemetry Java Agent ở Spring Boot) — hoặc gom mọi lời gọi HTTP ra ngoài qua MỘT hàm bọc (HTTP client wrapper) duy nhất để không ai quên chuyển tiếp <code>traceparent</code> và <code>X-Correlation-ID</code>.</p>

<h4>Lấy mẫu tại biên (Head-Based Sampling) so với Lấy mẫu cuối (Tail-Based Sampling)</h4>
<p>Ghi lại 100% trace trên một gateway có lưu lượng cao gần như không bao giờ khả thi vì băng thông và ổ đĩa sẽ phình rất nhanh. Thực tế có hai chiến lược bổ trợ nhau:</p>
<ul>
  <li><strong>Lấy mẫu tại đầu / tại biên (Head-Based Sampling — &quot;quyết ngay ở cửa&quot;):</strong> Kong tung đồng xu có trọng số lúc request vừa vào (ví dụ <code>KONG_TRACING_SAMPLING_RATE=0.05</code> = 5%). Nếu trúng, nó bật bit cờ W3C thành <code>01</code>; nếu trượt, đặt <code>00</code>. Nhờ mọi service hạ nguồn đều nghe theo đúng một bit cờ này trong <code>traceparent</code>, bạn thu được <strong>cây trace trọn vẹn không thủng lỗ cho đúng 5% lưu lượng</strong> với chi phí gần như bằng 0 cho 95% còn lại! Nhược điểm: với 5% ngẫu nhiên, bạn có thể bỏ sót một lỗi <code>500</code> hiếm rơi đúng vào nhóm 95% không lấy mẫu.</li>
  <li><strong>Lấy mẫu ở cuối (Tail-Based Sampling — &quot;đợi xong rồi mới chọn giữ&quot;):</strong> Kong và các service gửi span về OpenTelemetry Collector; Collector giữ tạm từng trace trong RAM vài giây cho tới khi request kết thúc rồi áp luật thông minh: <em>&quot;Giữ 100% trace có lỗi <code>5xx</code> hoặc chạy lâu hơn 500 ms, còn với request <code>200 OK</code> bình thường thì chỉ giữ 2%!&quot;</em> Đánh đổi: tail sampling tốn RAM Collector nhiều hơn đáng kể (cần bật bộ xử lý <code>memory_limiter</code> — đóng vai trò chốt chặn RAM giúp Collector chủ động xả bớt span khi bộ nhớ chạm trần thay vì sập chết OOM) và khi chạy nhiều máy Collector thì bắt buộc phải <strong>định tuyến theo <code>trace-id</code></strong>. <em>Vì sao nhiều Collector phải định tuyến theo <code>trace-id</code>?</em> Bởi quyết định giữ hay bỏ ở Tail Sampling chỉ chính xác khi <strong>toàn bộ</strong> các span mang cùng một <code>trace-id</code> được gom về chung một máy Collector (giống thu ngân phải gom đủ tất cả phiếu gọi món của Bàn 7 về cùng một quầy rồi mới chốt sổ được; nếu span của Kong rơi sang Collector A còn span báo lỗi <code>500</code> của <code>notify-service</code> lại rơi sang Collector B, thì Collector A tưởng request bình thường và xoá nhầm nửa trace của mình!).</li>
</ul>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Tầng 1 — API Gateway (Kong 3.9)</span><span class="lz-v">Giữ ranh giới tin cậy, đúc/kiểm <code>X-Correlation-ID</code>, mở <strong>Root Span</strong>, chạy <strong>Head Sampling</strong> (<code>01</code>/<code>00</code>), bơm <code>traceparent</code>, xuất span OTLP bất đồng bộ qua hàng đợi RAM có trần.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 2 — Microservices (Spring / Node)</span><span class="lz-v">Đọc <code>traceparent</code>, tạo child span cho HTTP/CSDL/lời gọi ngoài, tuân thủ cờ lấy mẫu của biên, và ghi <code>trace_id</code> + <code>correlation_id</code> vào dòng log JSON.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 3 — OpenTelemetry Collector</span><span class="lz-v">Nhận lô OTLP (<code>:4318</code> HTTP / <code>:4317</code> gRPC), lọc sạch thuộc tính chứa PII/bí mật lỡ lọt, tuỳ chọn chạy <strong>Tail Sampling</strong> (giữ hết 5xx và trace chậm), rồi đẩy ra kho lưu.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 4 — Kho Trace &amp; UI (Tempo / Jaeger)</span><span class="lz-v">Vẽ <strong>biểu đồ thác</strong> đầu-cuối, đối chiếu với dashboard Grafana RED (Bài 5.2) theo nhãn <code>route</code>/<code>service</code> + mốc thời gian (hoặc Exemplars do Collector sinh qua <code>spanmetrics</code>) và nối log truy cập Loki/ELK (Bài 5.1) qua <code>trace_id</code>.</span></div>
</div>

<h4>Phép tính nhẩm dung lượng trace (bạn tự kiểm lại theo dự án của mình!)</h4>
<p>Vì sao lấy mẫu lại sống còn trên một VPS nhỏ (như máy chủ 6 GB RAM của <code>cuongthai.com</code>) hay ở quy mô công ty? Thử tính với giả định rõ ràng:</p>
<ul>
  <li><strong>Giả định:</strong> Cổng vào LabFlow đón trung bình <code>50 req/giây</code> (<code>4.320.000 request/ngày</code>). Mỗi request tạo <code>5 span</code> trên toàn hệ thống (Gateway root + Gateway proxy + <code>booking-service</code> + <code>rooms-service</code> + <code>notify-service</code>), mỗi span sau khi tuần tự hoá nặng khoảng <code>600 byte</code> chưa nén và chưa tính chỉ mục lưu trữ.</li>
  <li><strong>Khi lấy mẫu 100% (<code>1.0</code>):</strong> <code>4.320.000 × 5 × 600 byte ≈ 12,96 GB/ngày</code> dữ liệu span thô — xấp xỉ <strong>~389 GB/tháng</strong>! Dù có nén xuống, việc đẩy và đánh chỉ mục 21,6 triệu span mỗi ngày sẽ sớm làm đầy cứng ổ đĩa VPS nhỏ (nhớ sự cố <code>no space left on device</code> ngày <code>18/08/2026</code> trên <code>cuongthai.com</code>!).</li>
  <li><strong>Khi lấy mẫu tại biên 5% (<code>0.05</code>):</strong> Dung lượng tụt 20 lần còn khoảng <code>648 MB/ngày</code> (<strong>~19,4 GB/tháng</strong> thô, nén xong còn nhỏ hơn nữa) — chạy rất nhẹ nhàng mà mỗi ngày bạn vẫn có tới <strong>216.000 cây biểu đồ thác đầy đủ</strong> để phân tích! Thử thay bằng số của đồ án SWP391 (ví dụ <code>10 req/s</code>, <code>4 span/req</code>, lấy mẫu <code>10%</code>) để tự tính hạn mức đĩa trước khi deploy.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy 2 — xuất span đồng bộ ngay trên luồng trả lời khách HOẶC quên để <code>sampling_rate = 1.0</code> trên production.</strong> Hệ thống quan sát TUYỆT ĐỐI KHÔNG ĐƯỢC làm chậm chính người dùng bạn đang bảo vệ! Nếu một gateway tự viết gọi <code>await</code> lệnh HTTP POST sang OpenTelemetry Collector trước khi trả response về trình duyệt, chỉ cần Collector khựng 120 ms là <em>mọi người dùng</em> đều bị cộng thêm 120 ms — và nếu Collector chết thì cả API chết theo! Luôn xuất span <strong>bất đồng bộ theo lô (async batch)</strong> qua một <strong>hàng đợi RAM có trần cứng</strong>, đầy thì âm thầm bỏ bớt span (Demo 3 Pha 2 chứng minh thật: Collector trả <code>503</code> kèm trễ 120 ms mà 30/30 request khách vẫn trả <code>200 OK</code> trong ~10 ms!). Đồng thời chỉ bật <code>sampling_rate = 1.0</code> ở máy dev hoặc staging — lên production đông khách phải hạ về mức hợp lý (vd <code>0.01–0.10</code>).</p></div>

<h3>4. Chạy thử từng bước: lần vết phân tán bằng gateway mini Node.js + cấu hình Kong 3.9 OSS</h3>
<p>Trước tiên, ta chạy <strong>ba chương trình demo thật</strong> bằng Node.js 22+ trên <code>127.0.0.1</code> (dùng dải cổng <code>21421–21444</code> của khoá, không cần cài gói ngoài). Mọi khối <code>.out</code> dưới đây đều được chép nguyên văn từ một lần chạy thật trên máy soạn (macOS arm64, <strong>Node v26.8.1</strong> — ID ngẫu nhiên và số mili-giây sẽ hơi khác trên máy bạn). Tiếp theo là bộ cấu hình <strong>Kong 3.9 OSS + OpenTelemetry Collector + Jaeger</strong> tương đương để bạn tự chạy bằng Docker trên máy mình.</p>

<h4>Demo 1 — Gateway mở đầu Root Span, truyền <code>traceparent</code> + <code>X-Correlation-ID</code> và vẽ biểu đồ thác 5 span</h4>
<p><code>chay/api-gateway-5-3-tracing/01-gateway-mo-dau-trace-va-bieu-do-thac.mjs</code> bật sẵn OTLP Collector giả lập (<code>:21421</code>), <code>rooms-service</code> (<code>:21422</code>, nhanh ~25 ms), <code>notify-service</code> (<code>:21423</code>, cố ý chậm ~145 ms do SMTP), <code>booking-service</code> (<code>:21424</code>, gọi cả hai service kia) và gateway mini (<code>:21425</code>, mở Root Span và trả <code>X-Correlation-ID</code> về client):</p>

<pre><code class="language-javascript"><span class="tok-comment">// Trích từ chay/api-gateway-5-3-tracing/01-gateway-mo-dau-trace-va-bieu-do-thac.mjs</span>
<span class="tok-comment">// Gateway đúc Correlation ID + Root Span, chuyển tiếp traceparent, trả X-Correlation-ID về khách</span>
const corrId = &#96;gw-&#36;{crypto.randomUUID().slice(0, 12)}&#96;;
const traceId = randHex(16);
const rootSpanId = randHex(8);
const proxySpanId = randHex(8);

await sleep(6); <span class="tok-comment">// mô phỏng thời gian chạy plugin key-auth + rate-limit</span>

const upRes = await fetch(&#96;http://&#36;{HOST}:&#36;{PORT_BOOKING}&#36;{req.url}&#96;, {
  method: req.method,
  headers: {
    &#39;x-correlation-id&#39;: corrId,
    &#39;traceparent&#39;: formatTraceparent(traceId, proxySpanId, true),
  },
});
res.writeHead(upRes.status, {
  &#39;content-type&#39;: &#39;application/json&#39;,
  &#39;x-correlation-id&#39;: corrId, <span class="tok-comment">// echo_downstream: true</span>
});
res.end(await upRes.text());</code></pre>

<p>Chạy <code>node chay/api-gateway-5-3-tracing/01-gateway-mo-dau-trace-va-bieu-do-thac.mjs</code> — kết quả chạy thật:</p>
<div class="out">=== 1) CLIENT GOI POST /v1/bookings QUA GATEWAY MINI ===
HTTP Status          : 201
Header X-Correlation : gw-60969681-f21 (echo_downstream=true)
Response Body        : {&quot;bookingId&quot;:&quot;BK-2026-091&quot;,&quot;room&quot;:&quot;LAB-A201&quot;,&quot;notified&quot;:true}

=== 2) CAY TRACE THU DUOC TAI OTLP COLLECTOR (CUNG 1 TRACE_ID) ===
Trace ID       : 93e330f25cab8b78c254bc6825341f5e
Correlation ID : gw-60969681-f21
Tong so span   : 5 | Tong thoi gian: 212.6 ms

Service                  | Span ID  | Parent   | Start  | Dur     | Waterfall
-------------------------+----------+----------+--------+---------+------------------------------------
api-gateway (Kong mini)  | 59c20e93 | (ROOT)   |   0.0m |  212.6m | ####################################
api-gateway (Kong mini)  | c30fb22b | 59c20e93 |   6.7m |  205.8m | .###################################
booking-service (Spring) | 1210cf54 | c30fb22b |   8.1m |  203.1m | .##################################.
rooms-service (Node.js)  | dc05edfb | 1210cf54 |  28.4m |   25.6m | ....####............................
notify-service (SMTP)    | 1d8191b1 | 1210cf54 |  63.5m |  146.2m | ..........#########################.

=== 3) CHAN DOAN NHANH TU BIEU DO THAC ===
- Do tre rieng cua Gateway (auth/rate-limit/overhead): 6.8 ms
- Thu pham chinh: notify-service (SMTP) chiem 146.2 ms (~69% tong thoi gian request)</div>

<p>Hãy đọc kỹ chuỗi cha–con ngay trên kết quả đó! <code>59c20e93</code> (Root Span của Gateway) → <code>c30fb22b</code> (Proxy Span bắt đầu ở mốc <code>6,7 ms</code> — chứng minh các plugin trên Gateway chỉ tốn đúng <code>6,8 ms</code>) → <code>1210cf54</code> (<code>booking-service</code>) → hai span con cùng trỏ cha về <code>1210cf54</code> là <code>rooms-service</code> (<code>25,6 ms</code>) và <code>notify-service</code> (<code>146,2 ms</code> — chiếm ~69% tổng thời gian!). Bạn khoanh vùng được ngay thủ phạm khiến <code>POST /v1/bookings</code> mất <code>212,6 ms</code> — và còn nhìn ra luôn cách tối ưu kiến trúc: <code>booking-service</code> đang đứng chờ đồng bộ việc gửi email SMTP thay vì đẩy sang hàng đợi nền!</p>

<h4>Demo 2 — Ranh giới tin cậy (Biên công khai vs. Nội bộ) và nhìn tận mắt một Trace bị gãy (Orphan Trace)</h4>
<p><code>chay/api-gateway-5-3-tracing/02-ranh-gioi-tin-cay-va-trace-bi-gay.mjs</code> đối chiếu ba tình huống thật: (A) kẻ tấn công bơm <code>X-Correlation-ID</code> giả kèm <code>traceparent ...-01</code> vào cổng công khai; (B) proxy tin cậy nội bộ gửi trace hợp lệ vào cổng nội bộ; và (C) đường <code>/buggy</code> nơi <code>booking-service</code> quên chuyển tiếp <code>traceparent</code> sang <code>notify-service</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Trích từ chay/api-gateway-5-3-tracing/02-ranh-gioi-tin-cay-va-trace-bi-gay.mjs</span>
<span class="tok-comment">// Siết ranh giới tin cậy: cổng công khai bỏ qua traceparent và Correlation ID giả từ Internet</span>
if (trustIncomingTrace &amp;&amp; incomingTp) {
  traceId = incomingTp.traceId;
  parentSpanId = incomingTp.parentSpanId;
  sampled = incomingTp.sampled;
  traceAction = &#39;NOI_TIEP_TRACE_NOI_BO&#39;;
} else {
  traceId = randHex(16);
  parentSpanId = &#39;0000000000000000&#39;;
  sampled = edgeSampleDecision; <span class="tok-comment">// gateway tự nắm quyền quyết định lấy mẫu!</span>
  traceAction = incomingTp ? &#39;BO_QUA_TRACEPARENT_TU_INTERNET&#39; : &#39;MO_TRACE_MOI&#39;;
}</code></pre>

<p>Chạy <code>node chay/api-gateway-5-3-tracing/02-ranh-gioi-tin-cay-va-trace-bi-gay.mjs</code> — kết quả chạy thật:</p>
<div class="out">=== A-PUBLIC-EDGE (so trace_id khac nhau: 1) ===
public-gateway    | trace=f6464dc19fe3.. | parent=00000000 | sampled=00 | corr=gw-9712ad16-21a   | GHI_DE_HEADER_KHONG_TIN_CAY | BO_QUA_TRACEPARENT_TU_INTERNET
booking-service   | trace=f6464dc19fe3.. | parent=5686582d | sampled=00 | corr=gw-9712ad16-21a   | Nhan tu gateway
notify-service    | trace=f6464dc19fe3.. | parent=f3a0e4b9 | sampled=00 | corr=gw-9712ad16-21a   | Noi dung cha

=== B-INTERNAL-TRUSTED (so trace_id khac nhau: 1) ===
internal-gateway  | trace=bbbbbbbbbbbb.. | parent=22222222 | sampled=01 | corr=cf-ray-89a12bc04  | KE_THUA_HOP_LE | NOI_TIEP_TRACE_NOI_BO
booking-service   | trace=bbbbbbbbbbbb.. | parent=3126bd3b | sampled=01 | corr=cf-ray-89a12bc04  | Nhan tu gateway
notify-service    | trace=bbbbbbbbbbbb.. | parent=b4977d97 | sampled=01 | corr=cf-ray-89a12bc04  | Noi dung cha

=== C-BROKEN-TRACE (so trace_id khac nhau: 2) ===
internal-gateway  | trace=cccccccccccc.. | parent=33333333 | sampled=01 | corr=cf-ray-77f99de10  | KE_THUA_HOP_LE | NOI_TIEP_TRACE_NOI_BO
booking-service   | trace=cccccccccccc.. | parent=2ca384e8 | sampled=01 | corr=cf-ray-77f99de10  | Nhan tu gateway
notify-service    | trace=036f00fab5f1.. | parent=00000000 | sampled=01 | corr=(MAT)             | ORPHAN! Tu sinh trace_id moi vi khong nhan duoc traceparent</div>

<p>So sánh cả ba khối kết quả: ở <strong>A</strong>, cổng công khai đã vô hiệu hoá sạch cả <code>FAKE-ID-999;DROP-LOG</code> lẫn trace giả <code>aaaaaaaa...</code> mang cờ <code>01</code> — tự đúc mã sạch <code>gw-9712ad16-21a</code> và đồng bộ quyết định <code>sampled=00</code> xuống mọi chặng. Ở <strong>B</strong>, cổng nội bộ tin cậy giữ nguyên <code>bbbbbbbb...</code> và nối cha vào <code>22222222</code> cực kỳ mượt. Còn ở <strong>C</strong>, chỉ vì <code>booking-service</code> quên truyền header trên <code>/buggy</code>, <code>notify-service</code> mất luôn <code>corr=(MAT)</code> và đẻ ra một trace mồ côi <code>036f00fab5f1..</code> (2 trace rời rạc thay vì 1!).</p>

<h4>Demo 3 — Lấy mẫu tại biên chống tấn công ép cờ <code>-01</code> + Cô lập lỗi khi OTLP Collector sập</h4>
<p><code>chay/api-gateway-5-3-tracing/03-lay-mau-tai-bien-va-co-lap-collector.mjs</code> bắn 100 request (50 request thường + 50 request tấn công nhét <code>traceparent ...-01</code>) với mục tiêu lấy mẫu 10%, rồi đánh sập OTLP Collector (trả <code>503</code> + treo 120 ms) trong lúc bắn dồn 30 request qua hàng đợi bất đồng bộ giới hạn 10 span:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Trích từ chay/api-gateway-5-3-tracing/03-lay-mau-tai-bien-va-co-lap-collector.mjs</span>
<span class="tok-comment">// Hàng đợi RAM có trần + xuất theo lô bất đồng bộ đảm bảo Collector chết không chặn người dùng</span>
function enqueueSpan(span) {
  if (exporterQueue.length &gt;= maxQueue) {
    droppedSpans += 1; <span class="tok-comment">// xả tải telemetry thay vì làm gateway hết RAM (OOM)</span>
    return;
  }
  exporterQueue.push(span);
}

const sampled = trustExternalSampleFlag &amp;&amp; externalForced
  ? true
  : (reqCounter % 10 === 0); <span class="tok-comment">// head-based sampling 10% quyết định một lần tại gateway</span></code></pre>

<p>Chạy <code>node chay/api-gateway-5-3-tracing/03-lay-mau-tai-bien-va-co-lap-collector.mjs</code> — kết quả chạy thật:</p>
<div class="out">=== PHA 1A: GATEWAY TIN MU QUANG traceparent -01 TU INTERNET (100 req, 50 req tan cong) ===
Muc tieu lay mau: 10% (10 req) | Thuc te bi ep ghi: 55 req (55%)
So span upstream bi keo ghi theo: 55 | Tong span day sang Collector: 110

=== PHA 1B: GATEWAY BAO VE BIEN (BO QUA CO -01 TU INTERNET, GIU HEAD SAMPLING 10%) ===
Muc tieu lay mau: 10% (10 req) | Thuc te ghi: 10 req (10%)
So span upstream dong bo theo co bien: 10 | Tong span day sang Collector: 20

=== PHA 2: OTLP COLLECTOR SAP (503 + TRE 120ms) — KIEM TRA CO LAP LOI ===
Request khach thanh cong HTTP 200 : 30/30 (0 loi!)
Do tre khach (khong bi treo theo) : avg=10.1 ms | p95=10.5 ms
Hang doi RAM (tran 10 span)       : drop=50 span | loi gui OTLP=2 lo</div>

<p>Nhìn những con số thật đó là thấy rõ bản chất: khi cổng công khai tin mù quáng cờ <code>-01</code> từ ngoài (Pha 1A), mới 50 request tấn công đã đẩy lượng span phình lên <strong>gấp 5,5 lần</strong> (110 span thay vì 20) — nếu 100% lưu lượng là bot tấn công với mức lấy mẫu 1%, lưu lượng trace sẽ nổ gấp 100 lần! Khi bật bảo vệ biên (Pha 1B), hệ thống giữ chặt <strong>đúng 10% (20 span)</strong> và cả gateway lẫn upstream đồng bộ hoàn toàn. Sang Pha 2, ngay cả lúc OTLP Collector treo 120 ms và ném <code>503</code>, <strong>30/30 request của khách vẫn trả HTTP 200 trong trung bình 10,1 ms (p95 = 10,5 ms)</strong> trong khi hàng đợi RAM chủ động bỏ <code>50</code> span dư để bảo vệ bộ nhớ!</p>

<h4>Cách cấu hình tương đương trên Kong 3.9 OSS + OpenTelemetry Collector + Jaeger (Docker Compose)</h4>
<p><em>(Lưu ý rõ hai lớp: máy soạn không cài Docker, Kong, OpenTelemetry Collector hay Jaeger nên các tệp cấu hình khai báo và lệnh <code>curl</code> bên dưới CHƯA chạy trên máy soạn và KHÔNG kèm khối <code>.out</code>; hành vi tương đương đã được kiểm chứng chạy thật ở Demo 1–3 phía trên. Hãy đối chiếu thêm trang tài liệu chính thức nếu bạn dùng bản Kong mới hơn <code>kong:3.9</code>.)</em></p>

<p><strong>1) Tệp khai báo DB-less <code>kong.yml</code> (<code>_format_version: &quot;3.0&quot;</code>) siết ranh giới tin cậy ở cổng công khai với các plugin mã nguồn mở (<code>pre-function</code> + <code>correlation-id</code> + <code>key-auth</code> + <code>opentelemetry</code>):</strong></p>
<pre><code class="language-yaml"><span class="tok-comment"># kong.yml (DB-less cho kong:3.9 OSS — chua chay tren may soan, can Docker)</span>
_format_version: &quot;3.0&quot;
_transform: true

consumers:
  - username: labflow-web
    keyauth_credentials:
      - key: demo-key-web

services:
  - name: booking-service
    url: http://booking-service:21424
    routes:
      - name: bookings-route
        paths: [&quot;/v1/bookings&quot;]
        strip_path: false

plugins:
  <span class="tok-comment"># 1) Xoa X-Correlation-ID gia tu client TRUOC khi correlation-id chay</span>
  <span class="tok-comment">#    (pre-function priority 1000000 &gt; correlation-id 100001; request-transformer 801 chay qua muon!)</span>
  - name: pre-function
    config:
      access:
        - &#39;kong.service.request.clear_header(&quot;X-Correlation-ID&quot;)&#39;

  <span class="tok-comment"># 2) Gan Correlation ID moi cho 100% request va tra ve client (echo_downstream: true)</span>
  - name: correlation-id
    config:
      header_name: X-Correlation-ID
      generator: uuid#counter
      echo_downstream: true

  <span class="tok-comment"># 3) Xac thuc API key (khop voi consumers ben tren + lenh curl -H &quot;x-api-key: $KEY_WEB&quot;)</span>
  - name: key-auth
    config:
      key_names: [apikey, x-api-key]
      key_in_query: false
      hide_credentials: true

  <span class="tok-comment"># 4) Xuat span OpenTelemetry (OTLP/HTTP) bat dong bo sang OTel Collector noi bo</span>
  <span class="tok-comment">#    Dung traces_endpoint (Kong 3.8+/3.9+) va propagation.extract: [] de bo qua traceparent tu Internet</span>
  - name: opentelemetry
    config:
      traces_endpoint: http://otel-collector:4318/v1/traces
      propagation:
        default_format: w3c
        extract: []
        inject: [w3c]
      resource_attributes:
        service.name: labflow-kong-gateway
        deployment.environment: dev
      queue:
        max_batch_size: 200
        max_coalescing_delay: 1
        max_entries: 10000</code></pre>

<p><strong>2) Tệp <code>otel-collector.yml</code> tối gọn nhận OTLP từ Kong &amp; microservice (có chốt chặn RAM <code>memory_limiter</code>) rồi chuyển tiếp sang Jaeger:</strong></p>
<pre><code class="language-yaml"><span class="tok-comment"># otel-collector.yml (chua chay tren may soan — can Docker)</span>
receivers:
  otlp:
    protocols:
      http:
        endpoint: 0.0.0.0:4318   <span class="tok-comment"># Plugin opentelemetry cua Kong day span vao day</span>
      grpc:
        endpoint: 0.0.0.0:4317   <span class="tok-comment"># SDK Spring Boot / Node.js co the dung gRPC hoac HTTP</span>

processors:
  memory_limiter:                <span class="tok-comment"># Chot chan RAM: xa bot span khi cham tran thay vi sap OOM</span>
    check_interval: 1s
    limit_mib: 512
  batch:                         <span class="tok-comment"># Gom lo truoc khi ghi de giam ap luc I/O</span>
    timeout: 2s
    send_batch_size: 512

exporters:
  otlp/jaeger:
    endpoint: jaeger:4317
    tls:
      insecure: true             <span class="tok-comment"># Chi dung trong mang Docker noi bo; production bat TLS!</span>

service:
  pipelines:
    traces:
      receivers: [otlp]
      processors: [memory_limiter, batch]
      exporters: [otlp/jaeger]</code></pre>

<p><strong>3) Tệp <code>docker-compose.yml</code> nối <code>kong:3.9</code> (bật biến môi trường tracing + head sampling), container <code>booking-service</code> chạy thật, OTel Collector và Jaeger:</strong></p>
<pre><code class="language-yaml"><span class="tok-comment"># docker-compose.yml (chua chay tren may soan — can Docker)</span>
services:
  booking-service:
    image: node:22-alpine
    command:
      - node
      - -e
      - &gt;-
        require(&#39;http&#39;).createServer((req, res) =&gt; {
          res.writeHead(201, {&#39;content-type&#39;: &#39;application/json&#39;});
          res.end(JSON.stringify({
            bookingId: &#39;BK-2026-091&#39;,
            receivedTraceparent: req.headers[&#39;traceparent&#39;] || null,
            receivedCorrelationId: req.headers[&#39;x-correlation-id&#39;] || null
          }));
        }).listen(21424, &#39;0.0.0.0&#39;);
    networks: [labflow-net]

  kong:
    image: kong:3.9
    depends_on: [booking-service, otel-collector]
    environment:
      KONG_DATABASE: &quot;off&quot;
      KONG_DECLARATIVE_CONFIG: /etc/kong/kong.yml
      KONG_ADMIN_LISTEN: 127.0.0.1:8001       <span class="tok-comment"># Khoa Admin API chi nghe loopback</span>
      KONG_TRACING_INSTRUMENTATIONS: all      <span class="tok-comment"># Bat tao Root Span + proxy/plugin spans trong Kong</span>
      KONG_TRACING_SAMPLING_RATE: &quot;0.1&quot;       <span class="tok-comment"># Head-based sampling 10% (dat 1.0 chi khi debug cuc bo)</span>
    volumes:
      - ./kong.yml:/etc/kong/kong.yml:ro
    ports:
      - &quot;127.0.0.1:8000:8000&quot;                 <span class="tok-comment"># Chi mo cong proxy, va chi cho chinh may ban</span>
    networks: [labflow-net]

  otel-collector:
    image: otel/opentelemetry-collector:latest
    command: [&quot;--config=/etc/otel-collector.yml&quot;]
    volumes:
      - ./otel-collector.yml:/etc/otel-collector.yml:ro
    networks: [labflow-net]                   <span class="tok-comment"># KHONG publish cong 4317/4318 ra Internet!</span>

  jaeger:
    image: jaegertracing/all-in-one:latest
    environment:
      COLLECTOR_OTLP_ENABLED: &quot;true&quot;
    ports:
      - &quot;127.0.0.1:16686:16686&quot;               <span class="tok-comment"># Jaeger UI chi mo cho localhost tren may dev</span>
    networks: [labflow-net]

networks:
  labflow-net:
    driver: bridge</code></pre>

<p><strong>4) Gửi request kiểm tra header và xem trace trên máy bạn (luôn gán khoá mẫu vào biến shell trước):</strong></p>
<pre><code class="language-bash"><span class="tok-comment"># Gan khoa mau vao bien shell truoc khi goi curl (chua chay tren may soan)</span>
KEY_WEB=demo-key-web

<span class="tok-comment"># 1) Goi qua Kong proxy; kiem tra 201 tu booking-service, X-Correlation-ID tra ve va traceparent moi</span>
curl -i -X POST -H &quot;x-api-key: $KEY_WEB&quot; http://127.0.0.1:8000/v1/bookings

<span class="tok-comment"># 2) Gui 20 request de thay head sampling 10% hoat dong trong Jaeger UI</span>
for i in $(seq 1 20); do
  curl -s -o /dev/null -X POST -H &quot;x-api-key: $KEY_WEB&quot; http://127.0.0.1:8000/v1/bookings
done</code></pre>

<p><strong>Bạn SẼ thấy gì trên máy mình:</strong> Nhờ <code>docker-compose.yml</code> chạy sẵn container <code>booking-service</code> trên <code>labflow-net:21424</code> và <code>kong.yml</code> bật sẵn <code>key-auth</code>, Lệnh 1 xác thực khoá <code>$KEY_WEB</code> (bỏ header này sẽ nhận <code>401</code>) rồi in ra <code>HTTP/1.1 201 Created</code> kèm header phản hồi <code>X-Correlation-ID: &lt;uuid&gt;#1</code> và phần thân JSON hiển thị đúng <code>receivedTraceparent</code> cùng <code>receivedCorrelationId</code> mới mà <code>booking-service</code> nhận được. Kể cả khi bạn cố tình gửi kèm <code>-H &quot;X-Correlation-ID: FAKE&quot;</code> hoặc <code>-H &quot;traceparent: 00-aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa-1111111111111111-01&quot;</code>, <code>pre-function</code> (priority <code>1000000</code>) sẽ xoá header tương quan giả trước khi <code>correlation-id</code> (<code>100001</code>) chạy, còn <code>propagation.extract: []</code> khiến Kong phớt lờ <code>traceparent</code> ngoài Internet trong khi vẫn chèn header W3C mới (<code>inject: [w3c]</code>) xuống upstream! Mở <code>http://127.0.0.1:16686</code> (Jaeger UI) và chọn dịch vụ <code>labflow-kong-gateway</code>, bạn sẽ thấy các cây biểu đồ thác được lấy mẫu (xấp xỉ 10% số request khi đặt <code>KONG_TRACING_SAMPLING_RATE=&quot;0.1&quot;</code>) mở đầu bằng Root Span của Kong cùng span proxy phía dưới. <em>(Khi triển khai cổng nội bộ tin cậy đứng sau proxy rìa đã khoá mạng, hãy đổi <code>extract: []</code> thành <code>extract: [w3c]</code> và bỏ bước xoá ở <code>pre-function</code> để ngữ cảnh hợp lệ được nối tiếp xuyên suốt.)</em></p>

<h3>5. Góc kẻ xấu, sự cố thật và bảo vệ hệ thống lần vết</h3>
<p>Các header phục vụ tracing trông tưởng chừng chỉ là siêu dữ liệu debug vô hại — và chính sự chủ quan đó khiến kẻ tấn công khai thác rất dễ dàng:</p>
<ul>
  <li><strong>Tấn công ép lấy mẫu (Forced-Sampling Flood / Sampling DoS):</strong> Production của bạn đặt <code>sampling_rate = 0.01</code> (1%) để giữ chi phí OpenTelemetry Collector và Tempo/Jaeger trong tầm kiểm soát. Kẻ tấn công bắn các request GET bình thường nhưng gắn thêm <code>traceparent: 00-&lt;ngẫu-nhiên&gt;-&lt;ngẫu-nhiên&gt;-01</code>. Nếu cổng công khai tin mù quáng bit <code>01</code>, lượng span sẽ phình lên tới <strong>gấp 100 lần</strong> (Demo 3 Pha 1A đã đo thật mức phình gấp 5,5 lần chỉ với 50% lưu lượng tấn công!), làm nghẽn Collector, tăng CPU khắp các microservice và nhanh chóng lấp đầy ổ đĩa lưu trữ — đúng hiểm hoạ đầy đĩa như sự cố <code>no space left on device</code> ngày <strong>18/08/2026</strong> trên <code>cuongthai.com</code>.</li>
  <li><strong>Giả mạo Correlation ID &amp; Trộn lẫn nhật ký (Log Forging / Mixing):</strong> Kẻ xấu gửi cùng một <code>X-Correlation-ID</code> cố định cho hàng chục nghìn request tấn công (hoặc bơm chuỗi siêu dài / ký tự điều khiển) để làm nhiễu bộ tìm kiếm log, khiến đội trực sự cố khó bóc tách đúng phiên lỗi của nạn nhân.</li>
  <li><strong>Rò rỉ bí mật và dữ liệu cá nhân (PII) vào Span Attributes (OWASP API8:2023 — Security Misconfiguration):</strong> Bật tuỳ chọn &quot;ghi toàn bộ HTTP header&quot; hoặc &quot;ghi body request&quot; vào span sẽ âm thầm chép nguyên <code>Authorization: Bearer …</code>, <code>x-api-key</code>, <code>Cookie</code> hoặc thông tin cá nhân vào Jaeger/Tempo — nơi hàng chục lập trình viên và thực tập sinh có quyền xem! Tuyệt đối không lưu header xác thực hay payload thô vào span; chỉ gắn siêu dữ liệu an toàn (<code>http.route</code>, <code>http.status_code</code>, tên <code>consumer</code>, <code>correlation_id</code>).</li>
  <li><strong>Bán kính cháy lan cấu hình ở tầng biên (bài học Meta 04/10/2021):</strong> Theo <a href="https://engineering.fb.com/2021/10/05/networking-traffic/outage-details/" target="_blank" rel="noopener">bài phân tích sự cố chính thức của Meta Engineering</a>, một lệnh cấu hình tầng mạng xương sống đã lan ra toàn hệ vì chốt kiểm tự động không chặn được. Áp vào hệ thống lần vết ở gateway: đừng bao giờ vặn <code>KONG_TRACING_SAMPLING_RATE</code> lên <code>1.0</code> toàn cục trên production ngay giữa lúc có sự cố mà chưa kiểm tra tải trên staging — một cú nhân 20–100 lần lượng span bất ngờ có thể đánh gục chính cụm telemetry dùng chung ngay lúc bạn cần nó nhất!</li>
</ul>

<div class="callout danger"><p><strong>Cái bẫy &quot;Hở cổng OTLP ra Internet&quot;:</strong> Tuyệt đối KHÔNG publish cổng <code>4317</code>/<code>4318</code> của OpenTelemetry Collector hay giao diện Jaeger/Tempo (<code>16686</code>) ra địa chỉ công khai! Bất kỳ ai quét trúng cổng <code>4318</code> đều có thể bơm span rác cho tới khi đầy đĩa máy chủ, còn ai vào được Jaeger UI sẽ đọc sạch tên mọi microservice nội bộ, câu truy vấn SQL và stack trace lỗi của cả công ty.</p></div>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Siết ranh giới tin cậy ngay cửa công khai</div><div class="lz-nsub">Xoá hoặc ghi đè <code>traceparent</code>, <code>tracestate</code> và <code>X-Correlation-ID</code> không tin cậy từ Internet; chỉ giữ nguyên khi đến từ chặng nội bộ đã khoá mạng.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Xuất OTLP luôn bất đồng bộ và có trần RAM</div><div class="lz-nsub">Gom lô span trong RAM với giới hạn hàng đợi cứng (<code>max_entries</code>) để khi Collector chết, gateway bỏ bớt span thay vì treo hay sập OOM.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Lọc sạch bí mật và PII ở cả Gateway lẫn Collector</div><div class="lz-nsub">Chỉ cho phép thuộc tính an toàn (route mẫu, mã HTTP, tên consumer) và loại bỏ <code>Authorization</code>, <code>x-api-key</code>, <code>Cookie</code> hay body thô trước khi lưu trace.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Khoá mạng Collector và giao diện xem Trace</div><div class="lz-nsub">Đặt cổng OTLP (<code>4317</code>/<code>4318</code>) thuần trong mạng Docker/VPC riêng, và bọc Jaeger/Grafana Tempo sau VPN + phân quyền SSO RBAC.</div></div></div>
</div>

<h3>Ở công ty làm thế nào</h3>
<ul>
  <li><strong>Đưa <code>kong.yml</code> và <code>otel-collector.yml</code> vào Git và review PR bắt buộc:</strong> Giống như cấu hình route (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-1-3-khai-bao">Bài 1.3</a>), tỉ lệ lấy mẫu, giới hạn hàng đợi exporter và luật lọc thuộc tính đều nằm trong Git. Người review sẽ chặn ngay những PR vô tình đặt <code>KONG_TRACING_SAMPLING_RATE=1.0</code> trên production hoặc ghi header thô vào span.</li>
  <li><strong>Kiểm tra biểu đồ thác đầu–cuối trên staging trước khi phát hành service mới:</strong> Môi trường staging bật lấy mẫu 100% cho smoke test và kiểm tự động rằng mọi chặng Kong → Spring Boot → Node.js → CSDL đều nằm chung dưới <strong>đúng một <code>trace_id</code></strong> (bắt lỗi quên truyền <code>traceparent</code> trước khi khách thật gặp!).</li>
  <li><strong>Khoá Admin API, cấp khoá riêng có hạn cho từng client và cô lập telemetry:</strong> Admin API của Kong (<code>:8001</code>) không bao giờ mở ra Internet (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-8-3-bao-mat-admin">Bài 8.3</a>). Mỗi client có API key/token riêng thu hồi được (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-2-1-key-auth">Bài 2.1</a>), và chỉ tên <code>consumer</code> an toàn (tuyệt đối không phải chuỗi khoá bí mật!) mới được gắn lên span và access log.</li>
  <li><strong>Nối chặt metrics p95/5xx theo route với log và trace khi trực sự cố và canary:</strong> Đội ngũ nhúng <code>trace_id</code> vào từng dòng log JSON (Bài 5.1) và kết hợp với chỉ số độ trễ/lỗi theo route (Bài 5.2). Vì plugin <code>prometheus</code> mã nguồn mở của Kong xuất văn bản Prometheus chuẩn chứ không tự gắn OpenMetrics Exemplars, trên Kong OSS kỹ sư nhảy từ đỉnh đồ thị Grafana sang trace bằng cách lọc Jaeger/Tempo theo đúng nhãn <code>route</code>/<code>service</code> cùng khung thời gian sự cố — hoặc sinh metrics có Exemplars ở tầng OpenTelemetry Collector (qua connector <code>spanmetrics</code>) đẩy vào backend hỗ trợ OpenMetrics. Khi phát hành canary (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-6-2-canary">Bài 6.2</a>) và tiêu chí quay lui viết sẵn bị chạm (vd tỉ lệ <code>5xx</code> hoặc p95 của nhánh canary vượt ngưỡng), kỹ sư nhảy ngay từ đỉnh Grafana sang đúng biểu đồ thác canary để chỉ mặt chặng lỗi!</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>[Intern / Fresher] &quot;Gateway đã gắn header <code>X-Correlation-ID</code> cho mọi request rồi. Vậy tại sao vẫn cần thêm OpenTelemetry distributed tracing?&quot;</strong><br>
    <em>Trả lời mẫu:</em> Correlation ID gom các dòng log phẳng lại với nhau (&quot;12 dòng log này thuộc cùng một request&quot;), cực kỳ tốt để tra cứu lỗi với độ phủ 100%. Distributed tracing đi sâu hơn một bậc: nó mã hoá cả <strong>cây gọi cha–con và dòng thời gian từng chặng (waterfall)</strong> nhờ <code>trace-id</code> + <code>parent-span-id</code> + mốc bắt đầu/kết thúc, cho thấy ngay chặng nào chạy tuần tự, chặng nào song song và microservice nào đốt hết 70% tổng độ trễ.<br>
    <em>Câu hỏi đào sâu &quot;vì sao&quot;:</em> &quot;Thế có OpenTelemetry rồi thì bỏ luôn Correlation ID được không?&quot; — Không nên, vì trace thường chỉ lấy mẫu một phần (vd 5%), trong khi <code>X-Correlation-ID</code> được trả về trên 100% phản hồi (<code>echo_downstream: true</code>) để bất kỳ báo lỗi nào từ khách hàng cũng tra được ngay trong log kể cả khi lượt gọi đó không nằm trong 5% được lấy mẫu.<br>
    <em>Lỗi hay gặp:</em> Tưởng <code>X-Correlation-ID</code> và <code>traceparent</code> thay thế nhau nên tắt bớt một cái.</li>
  <li><strong>[1–2 năm Backend] &quot;Trên Jaeger, trace của <code>POST /v1/bookings</code> cho thấy <code>booking-service</code> tốn 200 ms, nhưng không hề thấy span con của <code>notify-service</code> bên dưới — thay vào đó <code>notify-service</code> hiện thành các trace gốc riêng lẻ. Chuyện gì xảy ra và sửa thế nào?&quot;</strong><br>
    <em>Trả lời mẫu:</em> Đây là lỗi kinh điển <strong>trace bị gãy / mồ côi (orphan trace)</strong> do đứt lan truyền ngữ cảnh: <code>booking-service</code> đã nhận được <code>traceparent</code> từ Kong nhưng quên gắn <code>traceparent</code> vào lời gọi HTTP đi tới <code>notify-service</code>. Không thấy header vào, <code>notify-service</code> tự mở một <code>trace_id</code> mới. Cách sửa: bật tự đo đạc HTTP client của OpenTelemetry (hoặc bọc injection <code>traceparent</code> vào một hàm gọi HTTP dùng chung duy nhất) và thêm bài kiểm trên staging khẳng định toàn bộ chặng có đúng 1 <code>trace_id</code>.<br>
    <em>Câu hỏi đào sâu &quot;vì sao&quot;:</em> &quot;Nếu <code>booking-service</code> gọi <code>notify-service</code> qua hàng đợi RabbitMQ hay Redis Queue chứ không qua HTTP thì sao?&quot; — Hàng đợi không có luồng gọi trực tiếp nên producer phải gói <code>traceparent</code> vào header/payload của thông điệp, rồi worker giải nén ra để nối span con hoặc span link (<a href="/courses/observability-monitoring/learn?lessonSlug=obs-3-3-qua-ranh-gioi">Observability 3.3</a>).<br>
    <em>Lỗi hay gặp:</em> Đổ lỗi cho plugin <code>opentelemetry</code> của Kong trong khi chặng đầu tiên (<code>booking-service</code>) đã nối đúng vào trace của Kong rồi!</li>
  <li><strong>[2–3 năm / Mid-Senior] &quot;So sánh Head-Based Sampling ở API Gateway với Tail-Based Sampling ở OpenTelemetry Collector. Vì sao không để từng microservice tự lấy mẫu ngẫu nhiên 10% độc lập?&quot;</strong><br>
    <em>Trả lời mẫu:</em> Nếu ba microservice tự tung đồng xu 10% độc lập, xác suất cả ba cùng ghi một request tụt xuống còn <code>0,1 × 0,1 × 0,1 = 0,1%</code> — sinh ra toàn trace thủng lỗ chỗ vô dụng! <strong>Head-based sampling</strong> quyết định MỘT lần ở gateway rồi truyền bit cờ W3C (<code>01</code>/<code>00</code>), giúp mọi service hạ nguồn ghi cây đầy đủ với chi phí rẻ, nhưng có nguy cơ sót lỗi <code>500</code> hiếm trong 90% không lấy mẫu. <strong>Tail-based sampling</strong> giữ tạm trace ở Collector cho tới khi xong xuôi để giữ 100% trace lỗi <code>5xx</code> và trace chậm, chỉ cắt giảm <code>200 OK</code> nhanh — đánh đổi là tốn nhiều RAM ở Collector và phải định tuyến theo <code>trace-id</code> nếu chạy nhiều Collector (vì mọi span cùng một <code>trace-id</code> phải gom về <em>đúng một</em> máy Collector thì nó mới thấy trọn vẹn request có lỗi hay chậm hay không).<br>
    <em>Câu hỏi đào sâu &quot;vì sao&quot;:</em> &quot;Kết hợp cả hai được không?&quot; — Được: ở tải rất lớn, ta lấy mẫu thô tại biên (vd giữ 25%) rồi tail sampling tại Collector (giữ 100% lỗi/chậm trong nhóm đó + 5% request thường) để cân bằng giữa chi phí và độ phủ lỗi.<br>
    <em>Lỗi hay gặp:</em> Trả lời &quot;cấu hình Tail Sampling ngay bên trong Kong&quot; — Kong không thấy các chặng gọi nội bộ phía sau nên không thể chạy tail sampling cho cả cây; tail sampling phải nằm ở OTel Collector.</li>
  <li><strong>[3+ năm / System Design] &quot;Cụm Kong công khai chạy 15.000 req/s với mức lấy mẫu 1%. Bỗng nhiên CPU OpenTelemetry Collector lên 100% và đĩa Jaeger đầy cứng dù lưu lượng người dùng không tăng. Chuyện gì xảy ra và bạn gia cố gateway ra sao?&quot;</strong><br>
    <em>Trả lời mẫu:</em> Khả năng cao là <strong>tấn công ép lấy mẫu (Forced-Sampling Flood)</strong> — hoặc một SDK client lỗi — đang bơm header <code>traceparent: 00-...-01</code> từ ngoài Internet, qua mặt mức lấy mẫu 1% của gateway và nhân lượng span lên tới 100 lần! Gia cố 4 lớp: (1) bỏ qua <code>traceparent</code> chưa tin cậy ngay tại biên công khai (vd đặt <code>propagation.extract: []</code> trong plugin <code>opentelemetry</code> của Kong) để gateway tự nắm quyền lấy mẫu; (2) giới hạn hàng đợi xuất OTLP bất đồng bộ (<code>max_entries</code>) trên Kong để Collector nghẽn chỉ làm rớt span chứ không làm chậm request khách; (3) bật bộ xử lý <code>memory_limiter</code> trên OTel Collector (chốt chặn RAM giúp Collector chủ động xả bớt span khi bộ nhớ chạm trần thay vì sập OOM); và (4) khoá cứng cổng OTLP không mở ra Internet.<br>
    <em>Câu hỏi đào sâu &quot;vì sao&quot;:</em> &quot;Nếu app di động của công ty thực sự muốn trace riêng một phiên bị chậm của nhân viên QA thì làm thế nào?&quot; — Thay vì mở cửa tin mọi <code>traceparent -01</code> công khai, ta chỉ cho phép bật cờ debug tracing khi đi kèm token/quyền QA đã xác thực và có giới hạn tốc độ riêng.<br>
    <em>Lỗi hay gặp:</em> Chỉ đề xuất &quot;mua thêm ổ cứng gấp 10 lần cho Jaeger&quot; mà không bịt lỗ hổng tin header ngoài Internet!</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
  <ol>
    <li><strong>Chạy cả ba demo trên máy và đối chiếu từng <code>trace_id</code>:</strong> chạy lần lượt <code>node chay/api-gateway-5-3-tracing/01-gateway-mo-dau-trace-va-bieu-do-thac.mjs</code>, <code>02-ranh-gioi-tin-cay-va-trace-bi-gay.mjs</code> và <code>03-lay-mau-tai-bien-va-co-lap-collector.mjs</code>. Xác nhận Demo 1 gom đủ 5 span chung 1 <code>trace_id</code>, Demo 2 ra 1 trace ở tình huống A &amp; B nhưng tách thành 2 trace ở tình huống C, và Demo 3 Pha 1B chặn đứng cú phình 5,5 lần từ cờ <code>-01</code>.</li>
    <li><strong>Tối ưu ngay nút thắt bạn phát hiện trong biểu đồ thác Demo 1:</strong> mở <code>chay/api-gateway-5-3-tracing/01-gateway-mo-dau-trace-va-bieu-do-thac.mjs</code>. Trong <code>bookingServer</code>, thay vì gọi <code>rooms-service</code> xong mới gọi <code>notify-service</code> tuần tự, hãy chạy song song hai lệnh <code>fetch(...)</code> bằng <code>Promise.all([...])</code> (giữ nguyên <code>forwardHeaders</code>). Chạy lại và so sánh thanh biểu đồ thác cùng tổng thời gian request!</li>
    <li><strong>Vá lỗi gãy trace trong Demo 2:</strong> mở <code>chay/api-gateway-5-3-tracing/02-ranh-gioi-tin-cay-va-trace-bi-gay.mjs</code>, tìm nhánh <code>isBuggy</code> trong <code>bookingServer</code> rồi truyền tiếp đầy đủ <code>x-correlation-id</code> và <code>traceparent</code>. Chạy lại và kiểm tra <code>C-BROKEN-TRACE</code> tụt từ <code>so trace_id khac nhau: 2</code> về đúng <code>1</code> và không còn span mồ côi!</li>
    <li><strong>Thử kiểm soát định dạng Correlation ID trong Demo 2:</strong> gửi thêm một request tới <code>PORT_INTERNAL_GW</code> kèm <code>x-correlation-id</code> dài 120 ký tự (vi phạm biểu thức <code>SAFE_CORR_RE</code>). Xác nhận ngay cả ở cổng nội bộ, chuỗi sai chuẩn cũng bị từ chối và thay bằng mã <code>gw-...</code> sạch thay vì làm bẩn log phía sau.</li>
  </ol>
  <p><strong>Đạt khi:</strong> biểu đồ thác Demo 1 sau khi chạy song song cho thấy hai thanh <code>rooms-service</code> và <code>notify-service</code> chồng thời gian nhau với tổng độ trễ giảm rõ rệt, <code>C-BROKEN-TRACE</code> ở Demo 2 gộp trọn vào 1 <code>trace_id</code> duy nhất, và Demo 3 giữ vững <code>30/30</code> HTTP 200 khi Collector trả <code>503</code>.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Correlation ID (mã tương quan — <code>X-Correlation-ID</code>)</span><span class="v">Mã định danh từng request do gateway đúc hoặc kiểm định, truyền xuống mọi service để ghép log và trả về client (<code>echo_downstream</code>) khi hỗ trợ sự cố.</span></div>
  <div class="kv"><span class="k">Root Span (nhịp gốc)</span><span class="v">Span ngoài cùng trên đỉnh cây trace phân tán, được mở ngay tại API Gateway để đo trọn cả thời gian plugin Kong lẫn các microservice phía sau.</span></div>
  <div class="kv"><span class="k">Context Propagation (lan truyền ngữ cảnh — <code>traceparent</code>)</span><span class="v">Truyền W3C <code>trace-id</code>, <code>span-id</code> hiện tại (làm cha) và bit lấy mẫu qua từng chặng HTTP/hàng đợi để mọi span nối chung một cây thay vì gãy thành trace mồ côi.</span></div>
  <div class="kv"><span class="k">OpenTelemetry &amp; OTLP (chuẩn &amp; giao thức quan sát mở)</span><span class="v">Chuẩn mở trung lập nhà cung cấp (HTTP/gRPC) giúp plugin <code>opentelemetry</code> của Kong và các SDK backend đẩy span về OpenTelemetry Collector.</span></div>
  <div class="kv"><span class="k">Head-Based vs. Tail-Based Sampling (lấy mẫu tại biên vs. cuối)</span><span class="v">Head sampling quyết định ngay ở cửa gateway (nhẹ, truyền qua cờ W3C); tail sampling giữ tạm trace ở Collector để lọc giữ 100% lỗi và trace chậm.</span></div>
  <div class="kv"><span class="k">Trust Boundary (ranh giới tin cậy công khai vs. nội bộ)</span><span class="v">Đường ranh bảo mật nơi cổng mở ra Internet phải xoá/ghi đè header trace từ khách để chặn giả mạo mã tương quan và tấn công ép lấy mẫu <code>-01</code>.</span></div>
  <div class="kv"><span class="k">Orphan / Broken Trace (trace bị gãy / mồ côi)</span><span class="v">Tình trạng một cây trace bị chặt đôi khi một service ở giữa quên chuyển tiếp <code>traceparent</code>, buộc service sau tự mở <code>trace_id</code> mới không liên kết được.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li><strong>Gateway phải là nơi mở đầu trace:</strong> Metrics (Bài 5.2) chỉ ra route chậm, log (Bài 5.1) soi từng chặng — chỉ có Root Span mở từ gateway mới tách bạch thời gian plugin Kong (<code>6,8 ms</code>) và chỉ đích danh nút thắt ở chặng sau trên một biểu đồ thác (Demo 1 bắt ngay <code>notify-service</code> ngốn <code>146,2 ms</code> / ~69% tổng thời gian).</li>
  <li><strong>Giữ CẢ Correlation ID lẫn OpenTelemetry tracing:</strong> <code>correlation-id</code> với <code>echo_downstream: true</code> giữ khả năng ghép 100% log khi trace bị lấy mẫu, còn plugin mã nguồn mở <code>opentelemetry</code> của Kong xuất trọn cây span OTLP về OTel Collector → Jaeger/Tempo.</li>
  <li><strong>Siết chặt ranh giới tin cậy ở cửa công khai:</strong> Tuyệt đối không tin mù quáng <code>X-Correlation-ID</code> hay <code>traceparent</code> từ ngoài Internet; luôn ghi đè/làm sạch ở biên công khai và chỉ nối tiếp ngữ cảnh trên chặng nội bộ tin cậy (Demo 2).</li>
  <li><strong>Chỉ cần MỘT chặng quên <code>traceparent</code> là trace bị gãy đôi:</strong> Một header bị rơi sẽ sinh ra trace mồ côi mang <code>trace_id</code> khác; hãy dùng tự đo đạc OpenTelemetry hoặc hàm bọc HTTP client tập trung và kiểm thử trên staging.</li>
  <li><strong>Kiểm soát chi phí và cô lập lỗi Collector:</strong> Chạy head-based sampling ở gateway (<code>KONG_TRACING_SAMPLING_RATE</code>), phớt lờ cờ <code>-01</code> từ ngoài Internet (Demo 3 chặn cú phình 5,5 lần), và luôn xuất span bất đồng bộ qua hàng đợi RAM có trần để Collector sập không bao giờ làm chậm khách (<code>30/30</code> HTTP 200 trong ~10 ms).</li>
  <li><strong>Bước tiếp theo:</strong> Sau khi đã có đủ ba trụ cột ở cổng vào — log (5.1), metrics (5.2) và tracing (5.3) — ở <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-5-4-canh-bao">Bài 5.4 (Cảnh báo và gỡ lỗi lưu lượng thật)</a> bạn sẽ kết hợp cả ba thành quy tắc cảnh báo và quy trình khoanh vùng sự cố production trong năm phút!</li>
</ul>

<a class="link-card" href="https://developer.konghq.com/gateway/" target="_blank" rel="noopener">
  <span class="lc-ico">🦍</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Kong Gateway</span><span class="lc-sub">Tra cứu cấu hình plugin mã nguồn mở correlation-id và opentelemetry, các mức tracing instrumentation và chế độ DB-less.</span></span>
</a>
<a class="link-card" href="https://developer.konghq.com/gateway/configuration/" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">Kong Gateway Configuration Reference</span><span class="lc-sub">Tài liệu tham số môi trường chính thức cho KONG_TRACING_INSTRUMENTATIONS, KONG_TRACING_SAMPLING_RATE và KONG_ADMIN_LISTEN trên Kong 3.x.</span></span>
</a>
<a class="link-card" href="https://api-security.owasp.org/editions/2023/en/0x11-t10" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">OWASP API Security Top 10 (2023)</span><span class="lc-sub">Mục API8:2023 (Security Misconfiguration) — phòng ngừa cấu hình sai hệ thống quan sát khiến header xác thực hoặc PII lọt vào span và log.</span></span>
</a>
<a class="link-card" href="https://engineering.fb.com/2021/10/05/networking-traffic/outage-details/" target="_blank" rel="noopener">
  <span class="lc-ico">📡</span>
  <span class="lc-body"><span class="lc-title">Meta Engineering — Phân tích sự cố 04/10/2021</span><span class="lc-sub">Bài viết chính thức minh hoạ bán kính cháy lan khi đẩy cấu hình biên toàn cục mà thiếu chốt kiểm trên staging.</span></span>
</a>
</div>
`,
    },
    {
      title: "5.4 — Alerting and debugging production traffic|||5.4 — Cảnh báo và gỡ lỗi lưu lượng thật",
      slug: "api-gateway-5-4-canh-bao",
      type: "LESSON",
      isFreePreview: true,
      description: "Thiết kế luật cảnh báo 5xx chống báo động giả, giải phẫu upstream timeout (504, 499, zombie request và bẫy retry), và quy trình 4 bước đọc log Kong để khoanh vùng sự cố production trong 5 phút.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 5 · Lesson 5.4 · Observability at the Front Door</span>
<h2>Alerting and debugging production traffic at the API Gateway: 5xx spikes, upstream timeouts, and 5-minute log triage</h2>
<p class="lead">Across <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-5-1-log">Lesson 5.1</a> (access logs), <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-5-2-metrics">Lesson 5.2</a> (Prometheus metrics), and <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-5-3-tracing">Lesson 5.3</a> (OpenTelemetry tracing), you wired up every sensor at the front door of LabFlow. Now it is 02:15 AM and your phone buzzes. Does that alert mean real students cannot book labs right now, or did a single stray bot trigger a noisy threshold? When <code>5xx</code> errors spike or upstreams hang past timeout, you do not have an hour to guess. This lesson turns your gateway telemetry into a disciplined <strong>alerting strategy</strong> and a repeatable <strong>4-step production triage playbook</strong>: writing low-noise gateway <code>5xx</code> rules, dissecting <code>502</code>/<code>504</code>/<code>499</code>/<code>524</code> timeouts and zombie writes, and pinpointing the exact failing route, upstream node, or gateway plugin from JSON logs in under five minutes.</p>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/observability-monitoring/learn?lessonSlug=obs-9-1-loi-hua-danh-thuc">Observability 9.1 (An alert is a promise to wake someone up)</a>, <a href="/courses/observability-monitoring/learn?lessonSlug=obs-9-2-nguong-suy-ra">9.2 (Derived thresholds)</a>, <a href="/courses/observability-monitoring/learn?lessonSlug=obs-9-3-slo-va-toc-do-dot">9.3 (SLO &amp; burn rate)</a>, <a href="/courses/observability-monitoring/learn?lessonSlug=obs-9-4-met-moi-va-truc-ca">9.4 (Alert fatigue)</a>, <a href="/courses/observability-monitoring/learn?lessonSlug=obs-11-1-nam-phut-dau">11.1 (The first five minutes)</a>, <a href="/courses/log-tu-a-den-z/learn?lessonSlug=log-10-1-ma-trang-thai">Logs 10.1 (HTTP status codes)</a>, <a href="/courses/log-tu-a-den-z/learn?lessonSlug=log-10-2-nginx-access-error">10.2 (Nginx access &amp; error logs)</a>, <a href="/courses/log-tu-a-den-z/learn?lessonSlug=log-15-5-canh-bao">15.5 (Log alerting)</a>, <a href="/courses/nginx/learn?lessonSlug=nginx-3-4-timeout">Nginx 3.4 (Timeouts)</a>, and <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-6-1-phan-tang">Debugging 6.1</a> / <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-10-1-nguyen-tac">10.1</a> / <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-10-4-tu-canh-bao">10.4</a>: you already know general SLO burn-rate math, why you never stop production before reading evidence, and how Nginx combined logs work. This lesson does NOT repeat those fundamentals — it focuses strictly on <strong>production alerting and traffic debugging specific to the API Gateway layer</strong>: separating gateway-generated <code>5xx</code> from upstream <code>5xx</code>, preventing low-traffic false pages and <code>429</code>/<code>404</code> alert storms, untangling multi-hop timeout chains and non-idempotent retry disasters, and running a Kong-specific 4-step log triage workflow.</p></div>

<h3>1. Alerting on 5xx spikes at the Gateway: wake up for real fires, silence false alarms</h3>
<p>Picture our multi-company office building again. The API Gateway (Kong) is the <strong>lobby reception desk</strong>, and your alerting pipeline (Prometheus + Alertmanager) is the <strong>building fire-alarm panel</strong> wired to the on-call engineer&#39;s phone. If the alarm screams every time a pedestrian walks past the front door smoking a cigarette outside (a client sending a bad request <code>400</code>, scanning <code>/.env</code> for <code>404</code>, or getting rate-limited with <code>429</code>), the night guard will unplug the bell within a week. Then, when Floor 5 actually catches fire, nobody hears a thing.</p>
<p>At the API Gateway layer, a great alert does two jobs simultaneously: it fires <strong>only when users are genuinely hurt</strong>, and its title immediately narrows down <strong>where the fire is</strong> before you even open your laptop. That means splitting your gateway alerts cleanly along four axes:</p>
<ol>
  <li><strong>Separate <code>5xx</code> from <code>4xx</code> and <code>429</code>:</strong> In <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-5-2-metrics">Lesson 5.2</a>, you saw why a bot slamming a free API key can push non-200 responses past 45% while the backend is 100% healthy. Rate-limiting (<code>429</code>) means your gateway <em>succeeded</em> at protecting the system — send it to a Slack warning channel or security dashboard, never a 2 AM pager!</li>
  <li><strong>Split <code>5xx</code> by source (<code>kong</code> vs. <code>service</code>):</strong> A <code>500</code> from <code>booking-service</code> (Spring Boot throwing a database schema error) needs the backend team and DB logs. A <code>502</code> or <code>504</code> generated by Kong itself (<code>source="kong"</code>) means the upstream container crashed, refused TCP connections, or timed out — that needs container health, deploy rollback, or network inspection first!</li>
  <li><strong>Enforce a minimum traffic floor + <code>for:</code> duration:</strong> At 02:00 AM, LabFlow might only receive 5 requests in 5 minutes. If 1 single request hits a brief network blip and returns <code>500</code>, the percentage jumps to <code>20%</code>! A naive rule <code>5xx_ratio &gt; 5%</code> wakes you up for one transient hiccup. Adding a traffic floor (for example, at least <code>20 requests</code> or a minimum request rate over the window) plus <code>for: 2m</code> filters out single-request noise while still catching real outages instantly.</li>
  <li><strong>Alert per <code>route</code>, not just gateway-wide:</strong> If <code>GET /v1/rooms</code> handles 95% of traffic and stays green while <code>POST /v1/bookings</code> (5% of traffic) fails 100% with <code>500</code>, a global gateway 5xx ratio barely crosses 5% — masking a total checkout outage! Computing error ratios <code>by (route, service)</code> exposes broken critical routes immediately.</li>
</ol>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Signal 1</span><span class="lz-t">Gateway Counters &amp; Histograms</span><span class="lz-d">Kong exports <code>kong_http_requests_total</code>, <code>kong_upstream_target_health</code>, and 3 latency histograms every scrape interval.</span></div>
  <div class="lz-step"><span class="lz-k">Signal 2</span><span class="lz-t">PromQL Evaluation + Floor</span><span class="lz-d">Prometheus checks per-route <code>5xx</code> ratio <em>AND</em> minimum request floor over 5m, split by <code>source="service"</code> vs. <code>source="kong"</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Signal 3</span><span class="lz-t">Duration Guard (<code>for: 2m</code>)</span><span class="lz-d">Alert stays <code>PENDING</code> briefly so a 10-second rolling container restart does not wake anyone; sustained failure becomes <code>FIRING</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Signal 4</span><span class="lz-t">Alertmanager Routing</span><span class="lz-d"><code>CRITICAL</code> (real 5xx / target down) pages on-call with a direct Runbook link; <code>WARNING</code> (429 spike / slow p95) goes to Slack.</span></div>
  <div class="lz-step"><span class="lz-k">Signal 5</span><span class="lz-t">5-Minute Triage</span><span class="lz-d">On-call jumps straight to the affected route&#39;s dashboard and JSON logs using the alert labels (<code>route</code>, <code>service</code>, <code>source</code>).</span></div>
</div>

<h4>The four alerts every production API Gateway needs first</h4>
<table>
  <thead>
    <tr><th>Alert Name</th><th>What It Watches at Gateway</th><th>Severity &amp; Channel</th><th>First Suspect When It Fires</th></tr>
  </thead>
  <tbody>
    <tr><td><strong><code>GatewayUpstreamApp5xx</code></strong></td><td>Per-route <code>5xx</code> ratio &gt; 5% with <code>source="service"</code> (plus traffic floor, <code>for: 2m</code>)</td><td><strong>CRITICAL</strong> (Page)</td><td>Application bug, broken DB migration, or failing third-party dependency inside that service.</td></tr>
    <tr><td><strong><code>GatewayEdge5xx</code></strong></td><td>Per-route <code>502</code>/<code>503</code>/<code>504</code> ratio &gt; 2% with <code>source="kong"</code> (plus traffic floor, <code>for: 2m</code>)</td><td><strong>CRITICAL</strong> (Page)</td><td>Upstream container crash-looping, port mismatch, upstream timeout, or network partition between gateway and service.</td></tr>
    <tr><td><strong><code>GatewayUpstreamTargetDown</code></strong></td><td><code>kong_upstream_target_health{state=~"unhealthy|dns_error"} == 1</code> for an active upstream target (<code>for: 1m</code>). Kong emits 4 enum series per target (<code>healthy</code>, <code>unhealthy</code>, <code>dns_error</code>, <code>healthchecks_off</code>) with <code>1</code> on the active state and <code>0</code> on the other 3 — never omit <code>state</code> or alert on <code>state="healthy" == 0</code>.</td><td><strong>CRITICAL</strong> if last healthy target; <strong>WARNING</strong> if redundant replica</td><td>One replica crashed or failed health checks (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-1-2-upstream-lb">Lesson 1.2</a>) — inspect that node before remaining replicas overload.</td></tr>
    <tr><td><strong><code>GatewayKongInternalLatencyHigh</code></strong></td><td>p95 of <code>kong_kong_latency_ms</code> &gt; 50 ms (<code>for: 5m</code>)</td><td><strong>WARNING</strong> (Slack / Escalate)</td><td>Gateway itself is choking: slow Redis rate-limit lookups (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-3-2-redis-cum">Lesson 3.2</a>), heavy custom Lua plugin, or CPU starvation on the gateway host.</td></tr>
  </tbody>
</table>

<p><strong>What if traffic drops to zero?</strong> Imagine a misconfigured DNS record or broken TLS certificate stops requests from ever reaching Kong. Every <code>5xx</code> ratio alert reads <code>0%</code> (or <code>NaN</code>) — completely silent while your entire product is unreachable! That is why production teams pair gateway <code>5xx</code> alerts with an external <strong>synthetic probe (blackbox check)</strong> from outside the network pinging a lightweight health endpoint every 30–60 seconds, plus a sharp traffic-drop alert during daytime hours.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap 1 — paging on <code>non-200 &gt; 5%</code> or on <code>5xx &gt; 5%</code> without a traffic floor.</strong> Both mistakes are tested live in Demo 1 below. Mixing <code>404</code> scanner probes and <code>429</code> rate-limit blocks into your error alert turns routine Internet background noise into fake pages (in Demo 1 Phase B, non-200 hits <code>45.0%</code> while actual <code>5xx</code> is <code>0.0%</code>!). Meanwhile, alerting on raw <code>5xx</code> percentage without a minimum request count wakes you up at 02:00 AM over a single transient error out of 5 requests (<code>20.0%</code> in Demo 1 Phase A). Always filter strictly to <code>5xx</code>, require a minimum traffic floor (or absolute error count), and add a <code>for:</code> stabilization window.</p></div>

<h3>2. Anatomy of Upstream Timeouts: 504, 499, 524, zombie requests, and retry storms</h3>
<p>When a backend crashes immediately (process dead, port closed), the gateway gets <code>Connection refused</code> in under 1 ms and returns <strong><code>502 Bad Gateway</code></strong>. That is painful, but at least it fails <em>fast</em>. Far sneakier — and far more dangerous to an entire API Gateway — is an <strong>upstream timeout (<code>504 Gateway Timeout</code>)</strong>, where the upstream accepts the TCP connection and then goes silent while holding a database lock, waiting on a slow LLM API, or running an unindexed SQL query.</p>
<p>Remember the <strong>three separate timeouts</strong> Kong configures on every Service (extending <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-4-3-cors-nen">Lesson 4.3</a>): <code>connect_timeout</code> (how long Kong waits to open TCP to the upstream), <code>write_timeout</code> (time between two successive write operations to upstream), and <code>read_timeout</code> (how long Kong waits between two successive read operations for upstream response bytes — Kong&#39;s default is <code>60000 ms</code> = 60 seconds, which is dangerously long for most user-facing APIs!).</p>

<h4>Why timeout values must shrink strictly from outer edge to inner service</h4>
<p>Every hop in a modern web request has its own stopwatch. Look at the exact stack when a request travels from a user&#39;s browser to LabFlow or <code>cuongthai.com</code>:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Hop 1 — Client / Browser / CDN</span><span class="lz-v">Outer ceiling. Example: <strong>Cloudflare</strong> cuts waiting requests at roughly <strong>100–125 seconds</strong> with error <code>524</code>; mobile apps often abort after <code>10–15 s</code> (causing gateway log <code>499</code>).</span></div>
  <div class="lz-layer"><span class="lz-k">Hop 2 — API Gateway (Kong)</span><span class="lz-v"><strong>Must be shorter than Hop 1</strong> (e.g., <code>connect_timeout: 2000 ms</code>, <code>read_timeout: 5000–15000 ms</code> per route). Cuts stalled upstreams cleanly with <code>504</code> before worker connections pile up.</span></div>
  <div class="lz-layer"><span class="lz-k">Hop 3 — Microservice (Node / Spring)</span><span class="lz-v"><strong>Must be shorter than Hop 2</strong> (e.g., internal HTTP/DB query timeout <code>3000–10000 ms</code>) so the app fails cleanly, cancels its DB query, and returns a structured <code>503</code> instead of becoming a zombie.</span></div>
  <div class="lz-layer"><span class="lz-k">Hop 4 — Database / External API</span><span class="lz-v">PostgreSQL <code>statement_timeout</code> or outbound HTTP timeout — the innermost safety pin ensuring no single query hogs a connection pool slot forever.</span></div>
</div>

<p><strong>What if the timeout chain is inverted?</strong> Suppose you leave Kong&#39;s <code>read_timeout</code> at <code>150,000 ms</code> (150 s) behind Cloudflare. At ~100–125 seconds, Cloudflare gives up and returns <strong><code>524</code></strong> to the user, Kong logs <strong><code>499 Client Closed Request</code></strong> (because Cloudflare dropped the socket!), your <code>5xx</code> alert at Kong stays at <strong>0%</strong>, and your backend keeps burning CPU for another 30 seconds on an abandoned request! Similarly, if the frontend browser aborts at <code>3 s</code> while Kong waits <code>60 s</code>, users stare at a failed screen while your gateway dashboard looks suspiciously green — unless you also monitor spikes in <strong><code>499</code></strong>!</p>

<h4>The silent danger of <code>504</code>: "Zombie Requests" and duplicate writes</h4>
<p>Here is a misconception that catches almost every junior backend engineer: <strong>when Kong times out at <code>read_timeout</code> and sends <code>504 Gateway Timeout</code> to the client, Kong only closes the HTTP socket — it does NOT magically stop your Spring Boot thread or PostgreSQL transaction!</strong> Unless your backend explicitly listens for request cancellation (<code>AbortSignal</code> / socket close) or enforces a DB <code>statement_timeout</code>, the service finishes the work 200 ms later and commits the row anyway. The student sees <em>"504 Gateway Timeout — Booking failed!"</em>, clicks "Book again", and ends up with <strong>two bookings or two charges</strong>!</p>

<div class="pitfall co-tieu-de"><p><strong>Trap 2 — enabling non-idempotent retries on timeout (or relying on <code>PUT</code> / client retries) without an <code>Idempotency-Key</code>.</strong> Know how Kong really behaves under the hood: although a Kong Service defaults to <code>retries: 5</code>, Kong delegates retry decisions to Nginx&#39;s <code>proxy_next_upstream</code> directive, which by default does <strong>NOT</strong> retry non-idempotent methods (<code>POST</code>, <code>PATCH</code>, <code>LOCK</code>) after sending a request to an upstream. Duplicate bookings on timeout actually happen in three real scenarios: (1) an operator adds the <code>non_idempotent</code> flag to <code>KONG_NGINX_PROXY_PROXY_NEXT_UPSTREAM</code>, forcing Kong to auto-retry timed-out <code>POST</code> requests; (2) a write route mistakenly uses <code>PUT</code> (which Nginx treats as idempotent and <em>does</em> retry automatically when <code>retries &gt; 0</code>) without truly idempotent server logic; or (3) the client SDK / impatient user retries after receiving <code>504</code> while the first attempt commits as a zombie write. Demo 2 Case 4 proves what strikes once automatic retries fire on a non-idempotent write: latency multiplies by <code>(1 + retries)</code> (<code>280 ms × 3 attempts = 846 ms</code> — a retry storm onto a struggling backend) and every timed-out attempt still commits as a zombie write, creating <strong>3 duplicate DB rows (<code>BK-DUP-4</code>, <code>BK-DUP-5</code>, <code>BK-DUP-6</code>)</strong> while the client still gets <code>504</code>! Defense in depth: never enable <code>non_idempotent</code> globally, set <code>retries: 0</code> on write services as an explicit guardrail (protecting against future <code>PUT</code> routes or global flag mistakes), and always require an <strong><code>Idempotency-Key</code></strong> so even client retries after <code>504</code> cannot duplicate data. Keep automatic gateway retries strictly for safe, read-only <code>GET</code> routes (paired with circuit breakers in <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-6-3-circuit-breaker">Lesson 6.3</a>).</p></div>

<h4>Quick diagnostic table: 6 production error signatures at the API Gateway</h4>
<table>
  <thead>
    <tr><th>Status</th><th><code>upstream_status</code></th><th>Timing Signature</th><th>What Actually Happened</th><th>Immediate Next Check</th></tr>
  </thead>
  <tbody>
    <tr><td><strong><code>500</code></strong></td><td><code>500</code></td><td><code>proxy_ms</code> normal or fast</td><td>Upstream app received the request and threw an unhandled exception.</td><td>Search upstream app logs by <code>correlation_id</code>; check recent deploy or DB schema drift.</td></tr>
    <tr><td><strong><code>502</code></strong></td><td><code>null</code></td><td><code>proxy_ms</code> very short (&lt;5 ms) or mid-request drop</td><td>Kong could not connect (<code>Connection refused</code>), upstream died mid-response (<code>premature close</code>), or all targets marked unhealthy.</td><td>Check upstream container state (<code>docker ps</code> / restart count / OOM exit 137) and target port.</td></tr>
    <tr><td><strong><code>503</code></strong></td><td><code>503</code> or <code>null</code></td><td>Fast</td><td>Upstream explicitly shed load / maintenance mode, or gateway circuit/health check has zero live targets.</td><td>Check <code>kong_upstream_target_health</code> and upstream queue/pool saturation.</td></tr>
    <tr><td><strong><code>504</code></strong></td><td><code>null</code></td><td><code>proxy_ms</code> ≈ exact configured <code>read_timeout</code> (round number!)</td><td>Upstream accepted TCP but did not send response headers/body before Kong&#39;s <code>read_timeout</code>.</td><td>Check DB locks/slow queries, thread pool exhaustion, or hanging external API calls; check for zombie writes!</td></tr>
    <tr><td><strong><code>499</code></strong></td><td><code>null</code> or <code>200/201</code></td><td><code>request_ms</code> ≈ client&#39;s timeout</td><td>Client (browser, mobile app, or CDN) closed the connection before Kong finished replying.</td><td>Compare client timeout vs. route p95 latency; remember <code>499</code> hides real slowness from <code>5xx</code> alerts.</td></tr>
    <tr><td><strong><code>524</code></strong> (CDN)</td><td>n/a at CDN; Kong logs <code>499</code></td><td>~100–125 seconds on Cloudflare</td><td>CDN edge timed out waiting for origin gateway/nginx to respond.</td><td>Move long-running work (AI/export) to async job or streaming; lower gateway <code>read_timeout</code> below CDN ceiling.</td></tr>
  </tbody>
</table>

<div class="note-ct"><strong>Real incidents from <code>cuongthai.com</code>:</strong> Almost every row in the table above has happened in real life on <code>cuongthai.com</code>! On <strong>18/08/2026</strong>, a backend Docker image was built with the wrong Dockerfile (Alpine/musl base with a glibc Prisma engine): the build passed, the push passed, the container swap passed, and then the backend entered an infinite crash-restart loop — causing the entry proxy to serve <strong><code>502 Bad Gateway</code> for roughly seven minutes</strong>. Earlier, on <strong>03/07/2026</strong>, two auto-deploy workflows raced on <code>main</code> and left the database schema behind the new backend image — causing the feed to throw <strong><code>500</code></strong> errors. And for long-running AI tasks, <strong>Cloudflare cuts requests exceeding ~100–125 seconds with error <code>524</code></strong>, which is why AI replies must stream or run asynchronously instead of holding one blocking HTTP request. Finally, an <code>Upstream stream ended without a terminal response event</code> error was once nearly misdiagnosed as a "broken AI model" — until checking what else was running revealed a concurrent benchmark load saturating the gateway!</div>

<h3>3. Reading gateway logs to isolate a production incident in 5 minutes (4-step Triage Playbook)</h3>
<p>When an alert fires at 2 AM, the worst habit is randomly SSH-ing into containers or guessing "maybe restart Postgres?". Because the API Gateway sees <em>every</em> request and writes structured JSON fields (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-5-1-log">Lesson 5.1</a>), you can slice the problem in half four times in a row — narrowing from "the site is broken" to the exact failing container and error message in under five minutes:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1 (Min 0–1)</span><span class="lz-t">Blast Radius: Route × Status</span><span class="lz-d">Group gateway logs by <code>route</code> and <code>status</code>. Is <em>every</em> route failing (gateway/DNS/DB-wide outage) or only <code>bookings-route</code>?</span></div>
  <div class="lz-step"><span class="lz-k">Step 2 (Min 1–2)</span><span class="lz-t">Blame Split: Kong vs. Proxy</span><span class="lz-d">Compare <code>latencies.kong</code> vs. <code>latencies.proxy</code> and inspect <code>upstream_status</code>. High <code>kong</code> ms = plugin/Redis; high <code>proxy</code> ms or round timeout = upstream.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3 (Min 2–3)</span><span class="lz-t">Target Isolation: 1 Node vs. All</span><span class="lz-d">Group <code>5xx</code> by <code>upstream_addr</code> (<code>tries</code> in Kong JSON log). If <code>booking-1</code> is 0% errors and <code>booking-2</code> is 100%, only one replica is broken!</span></div>
  <div class="lz-step"><span class="lz-k">Step 4 (Min 3–5)</span><span class="lz-t">Correlation Pivot to App Logs</span><span class="lz-d">Copy one failing <code>correlation_id</code> (or <code>trace_id</code>) from Kong log, search that exact ID in the suspect container&#39;s log, and check if a deploy just happened.</span></div>
</div>

<p>Notice how Step 3 saves you from unnecessary panic: if <code>booking-1</code> (running old stable v1.4) has 0% errors while <code>booking-2</code> (just deployed v1.5 or canary) has 100% <code>500</code>/<code>502</code> errors, you immediately know the database is fine and the fault lives inside <code>booking-2</code>! You drain or remove <code>booking-2</code> from the upstream (or roll back the canary, covered in <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-6-2-canary">Lesson 6.2</a>) to restore 100% service health <em>before</em> spending an hour debugging the Dockerfile.</p>
<p><strong>Crucial Kong recovery gotcha after fixing <code>booking-2</code>:</strong> If Kong evicted <code>booking-2</code> via a <strong>passive health check</strong> (live request failures), passive checks can <em>only</em> mark a target <code>unhealthy</code> — they will <strong>never</strong> automatically mark it <code>healthy</code> again once you fix and restart the container, because Kong sends zero live traffic to an unhealthy target! To bring <code>booking-2</code> back into rotation automatically, pair <code>healthchecks.passive</code> with <strong><code>healthchecks.active</code></strong> on <code>booking-upstream</code> (so Kong periodically probes <code>/actuator/health</code> and promotes the target back to <code>healthy</code> after consecutive successes). If you run passive-only, you must manually call the Admin API <code>POST /upstreams/booking-upstream/targets/&lt;target&gt;/healthy</code> (in DB mode / per node) or reload your DB-less declarative config to reset target health state.</p>

<p><strong>What if Step 2 shows <code>latencies.kong</code> is 140 ms while <code>latencies.proxy</code> is only 16 ms?</strong> That exact pattern appears in Demo 3 below on <code>rooms-route</code>! Students complain that loading rooms is slow, yet the Node.js <code>rooms-service</code> team insists their endpoint takes 12 ms. They are right — the extra ~140 ms was burned <em>inside the gateway itself</em> (for example, a struggling Redis cluster used by <code>rate-limiting</code>, a slow remote JWT/OIDC introspection call, or an overloaded gateway CPU). Without splitting <code>kong</code> vs. <code>proxy</code> latency in logs and metrics, two teams argue for hours while blaming the wrong tier.</p>

<h3>4. Hands-on step-by-step: running 3 alerting &amp; debugging demos in Node.js + Kong 3.9 OSS config</h3>
<p>As throughout this course, we separate two layers clearly: first, <strong>three real executable Node.js demos</strong> running locally on <code>127.0.0.1</code> (ports <code>21401–21409</code>, zero external packages) whose output blocks below were captured verbatim from a single run on the authoring machine (macOS arm64, <strong>Node v26.8.1</strong> — millisecond timings will vary slightly on your machine); second, the exact equivalent <strong>Kong 3.9 OSS</strong> <code>kong.yml</code>, Prometheus <code>alert-rules.yml</code>, LogQL/<code>jq</code> queries, and <code>curl</code> commands for your own Docker environment.</p>

<h4>Demo 1 — Comparing naive vs. production gateway 5xx alert rules across 3 traffic phases</h4>
<p><code>chay/api-gateway-5-4-canh-bao/01-canh-bao-5xx-loc-nhieu-va-tach-nguon.mjs</code> runs a mini-gateway (<code>:21401</code>) in front of <code>rooms-service</code> (<code>:21402</code>) and <code>booking-service</code> (<code>:21403</code>), and evaluates three alert rule sets across Phase A (02:00 AM low traffic), Phase B (peak hour with bot <code>429</code> and scanner <code>404</code>), and Phase C (a real dual outage where bookings return <code>500</code> and rooms crashes causing gateway <code>502</code>):</p>

<pre><code class="language-javascript"><span class="tok-comment">// Excerpt from chay/api-gateway-5-4-canh-bao/01-canh-bao-5xx-loc-nhieu-va-tach-nguon.mjs</span>
<span class="tok-comment">// Production Gateway Rules: per route, require min traffic floor (&gt;= 20 req), split source=service vs source=kong</span>
for (const [route, r] of perRoute.entries()) {
  if (route === &#39;unmatched&#39;) continue;
  const svcRatio = r.total ? (r.s5xxService / r.total) * 100 : 0;
  const kongRatio = r.total ? (r.s5xxKong / r.total) * 100 : 0;

  if (r.total &gt;= 20 &amp;&amp; svcRatio &gt; 5) {
    smartAlerts.push(
      &#96;CRITICAL GatewayUpstreamApp5xx route=&#36;{route} source=service ratio=&#36;{svcRatio.toFixed(1)}% (&#36;{r.s5xxService}/&#36;{r.total}) -&gt; Check app/DB logs&#96;
    );
  }
  if (r.total &gt;= 20 &amp;&amp; kongRatio &gt; 5) {
    smartAlerts.push(
      &#96;CRITICAL GatewayEdge5xx route=&#36;{route} source=kong ratio=&#36;{kongRatio.toFixed(1)}% (&#36;{r.s5xxKong}/&#36;{r.total}) -&gt; Check upstream container/network&#96;
    );
  }
}</code></pre>

<p>Run <code>node chay/api-gateway-5-4-canh-bao/01-canh-bao-5xx-loc-nhieu-va-tach-nguon.mjs</code> — real output:</p>

<div class="out">Demo 1: Gateway 5xx alerting — noise filtering &amp; blame split (Node.js mini-gateway)

=== Phase A: 02:00 AM low traffic (5 reqs, 1 transient 500 = 20%) ===
Total requests: 5 | non-200: 1 (20.0%) | 5xx: 1 (20.0%)
  route=bookings-route total=  5 4xx= 0 429= 0 5xx(service)= 1 5xx(kong)= 0
  [Naive Rule A: non-200 &gt; 5%]          -&gt; FIRING (WAKE UP!)
  [Naive Rule B: 5xx &gt; 5%, no min_req]  -&gt; FIRING (WAKE UP!)
  [Production Gateway Rules]            -&gt; OK (suppressed low-traffic noise -&gt; ticket/log only, do not page)

=== Phase B: Peak hour + bot 429 + scanner 404 (100 reqs, 0 actual 5xx) ===
Total requests: 100 | non-200: 45 (45.0%) | 5xx: 0 (0.0%)
  route=rooms-route    total= 70 4xx= 0 429=35 5xx(service)= 0 5xx(kong)= 0
  route=bookings-route total= 20 4xx= 0 429= 0 5xx(service)= 0 5xx(kong)= 0
  route=unmatched      total= 10 4xx=10 429= 0 5xx(service)= 0 5xx(kong)= 0
  [Naive Rule A: non-200 &gt; 5%]          -&gt; FIRING (WAKE UP!)
  [Naive Rule B: 5xx &gt; 5%, no min_req]  -&gt; OK
  [Production Gateway Rules]            -&gt; OK

=== Phase C: Real outage — bookings 500 (service) + rooms down 502 (kong) ===
Total requests: 50 | non-200: 50 (100.0%) | 5xx: 50 (100.0%)
  route=bookings-route total= 25 4xx= 0 429= 0 5xx(service)=25 5xx(kong)= 0
  route=rooms-route    total= 25 4xx= 0 429= 0 5xx(service)= 0 5xx(kong)=25
  [Naive Rule A: non-200 &gt; 5%]          -&gt; FIRING (WAKE UP!)
  [Naive Rule B: 5xx &gt; 5%, no min_req]  -&gt; FIRING (WAKE UP!)
  [Production Gateway Rules]            -&gt; CRITICAL GatewayUpstreamApp5xx route=bookings-route source=service ratio=100.0% (25/25) -&gt; Check app/DB logs
  [Production Gateway Rules]            -&gt; CRITICAL GatewayEdge5xx route=rooms-route source=kong ratio=100.0% (25/25) -&gt; Check upstream container/network</div>

<p>Read Phase A, B, and C side by side. Naive Rule A paged you falsely <strong>twice</strong> (once at 2 AM, once during a harmless bot burst). Naive Rule B still woke you up at 2 AM over 1 single error. The Production Gateway Rules stayed completely silent during noise and fired <strong>two surgical alerts</strong> in Phase C — telling you on the lock screen which route has an app/DB error (<code>source=service</code>) and which route lost its container (<code>source=kong</code>).</p>

<h4>Demo 2 — Dissecting upstream timeouts: <code>504</code>, <code>499</code>, zombie commits, and the <code>POST</code> retry trap</h4>
<p><code>chay/api-gateway-5-4-canh-bao/02-upstream-timeout-499-504-va-zombie.mjs</code> sets <code>GATEWAY_READ_TIMEOUT_MS = 280</code> on port <code>21404</code> in front of <code>booking-service</code> (<code>:21405</code>) and runs four consecutive booking requests:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Excerpt from chay/api-gateway-5-4-canh-bao/02-upstream-timeout-499-504-va-zombie.mjs</span>
<span class="tok-comment">// Gateway proxies with read_timeout; if aborted by timeout, returns 504 with upstream_status: null</span>
const upRes = await fetch(&#96;http://&#36;{HOST}:&#36;{PORT_BOOKING}&#36;{path}&#96;, {
  method,
  headers: { &#39;x-correlation-id&#39;: corrId },
  signal: AbortSignal.timeout(GATEWAY_READ_TIMEOUT_MS),
});
<span class="tok-comment">// In catch(err): TimeoutError -&gt; status 504, reason: &#39;upstream_read_timeout&#39;</span>
<span class="tok-comment">// Meanwhile, booking-service does not cancel its slow work and still commits a DB row!</span></code></pre>

<p>Run <code>node chay/api-gateway-5-4-canh-bao/02-upstream-timeout-499-504-va-zombie.mjs</code> — real output:</p>

<div class="out">Demo 2: Upstream Timeout anatomy (gateway read_timeout = 280 ms)

--- Case 1: Normal fast booking (upstream 25 ms &lt; 280 ms) ---
  [gateway-log] {"corr_id":"req-case-1","method":"POST","status":201,"upstream_status":201,"attempts":1,"latencies":{"request_ms":35,"kong_ms":1,"proxy_ms":35},"reason":null}
  [client] HTTP 201 | body={"bookingId":"BK-OK-1","status":"CREATED"}

--- Case 2: Upstream slow (450 ms &gt; 280 ms) -&gt; Gateway 504 + Zombie write ---
  [gateway-log] {"corr_id":"req-case-2","method":"POST","status":504,"upstream_status":null,"attempts":1,"latencies":{"request_ms":282,"kong_ms":1,"proxy_ms":282},"reason":"upstream_read_timeout"}
  [client] HTTP 504 | body={"error":"Gateway Timeout"}
  [booking-service] ZOMBIE COMMIT! Client/gateway already gone, still wrote BK-ZOMBIE-2 (corr=req-case-2)

--- Case 3: Client impatient (client aborts at 110 ms &lt; gateway 280 ms) -&gt; 499 ---
  [client] Aborted locally: TimeoutError
  [gateway-log] {"corr_id":"req-case-3","method":"POST","status":499,"upstream_status":201,"attempts":1,"latencies":{"request_ms":223,"kong_ms":1,"proxy_ms":223},"reason":"client_closed_request"}

--- Case 4: Retry trap (retries=2 on non-idempotent POST, upstream 420 ms) ---
  [booking-service] ZOMBIE COMMIT! Client/gateway already gone, still wrote BK-DUP-4 (corr=req-case-4)
  [booking-service] ZOMBIE COMMIT! Client/gateway already gone, still wrote BK-DUP-5 (corr=req-case-4)
  [gateway-log] {"corr_id":"req-case-4","method":"POST","status":504,"upstream_status":null,"attempts":3,"latencies":{"request_ms":846,"kong_ms":1,"proxy_ms":846},"reason":"upstream_read_timeout"}
  [client] HTTP 504 | body={"error":"Gateway Timeout"}
  [booking-service] ZOMBIE COMMIT! Client/gateway already gone, still wrote BK-DUP-6 (corr=req-case-4)

=== Summary of DB records actually created in booking-service ===
Total DB rows written: 6
  -&gt; BK-OK-1 (corr=req-case-1, upstream_took=25ms)
  -&gt; BK-ZOMBIE-2 (corr=req-case-2, upstream_took=450ms)
  -&gt; BK-ABORT-3 (corr=req-case-3, upstream_took=220ms)
  -&gt; BK-DUP-4 (corr=req-case-4, upstream_took=420ms)
  -&gt; BK-DUP-5 (corr=req-case-4, upstream_took=420ms)
  -&gt; BK-DUP-6 (corr=req-case-4, upstream_took=420ms)</div>

<p>Stare at the final summary: <strong>only 1 out of 4 clients received a <code>201 Created</code></strong>, yet <strong>6 booking rows were written to the database</strong>! Look at Case 2 (<code>proxy_ms: 282</code> — right on the <code>280 ms</code> timeout cliff — leaving <code>BK-ZOMBIE-2</code> behind), Case 3 (client gave up at <code>110 ms</code> → gateway logged <code>499</code>, yet <code>BK-ABORT-3</code> still committed), and Case 4 (simulating retries active on a non-idempotent write — such as <code>non_idempotent</code> enabled in <code>KONG_NGINX_PROXY_PROXY_NEXT_UPSTREAM</code>, a misdesigned <code>PUT</code>, or a retrying client — producing <code>attempts: 3</code>, <code>request_ms: 846</code>, <code>504</code> to the client, and <strong>3 duplicate rows</strong> <code>BK-DUP-4/5/6</code> in the DB!). That is why tight timeouts, <code>retries: 0</code> as a defense-in-depth guardrail on write services, and <code>Idempotency-Key</code> belong together in production.</p>

<h4>Demo 3 — Running the 4-step log triage playbook on a mixed production incident</h4>
<p><code>chay/api-gateway-5-4-canh-bao/03-doc-log-khoanh-vung-su-co-production.mjs</code> simulates a realistic partial outage on LabFlow Gateway (<code>:21406</code>): <code>booking-1</code> (<code>:21407</code>, healthy v1.4) and <code>booking-2</code> (<code>:21408</code>, broken v1.5 deploy that alternates between crashing its socket and throwing a schema-drift <code>500</code>), alongside <code>rooms-service</code> (<code>:21409</code>, healthy 12 ms) experiencing a 4-request slow-plugin spike inside Kong:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Excerpt from chay/api-gateway-5-4-canh-bao/03-doc-log-khoanh-vung-su-co-production.mjs</span>
<span class="tok-comment">// Step 3 &amp; Step 4 of triage: isolate failing upstream_addr, then pivot by correlation_id to app logs</span>
for (const [name, t] of byTarget.entries()) {
  const pct = ((t.err5xx / t.total) * 100).toFixed(1);
  console.log(&#96;  target=&#36;{name.padEnd(10)} (&#36;{t.addr}) total=&#36;{String(t.total).padStart(2)} 5xx=&#36;{String(t.err5xx).padStart(2)} (&#36;{pct.padStart(5)}%) [500=&#36;{t.s500}, 502=&#36;{t.s502}]&#96;);
}
const sample502 = gwLogs.find((l) =&gt; l.status === 502);
const matchedApp = appLogs.find((a) =&gt; a.corr_id === sample502.correlation_id);</code></pre>

<p>Run <code>node chay/api-gateway-5-4-canh-bao/03-doc-log-khoanh-vung-su-co-production.mjs</code> — real output:</p>

<div class="out">Demo 3: 4-step log triage on production incident traffic (Node.js mini-gateway)

[Step 1] Blast Radius — Requests grouped by route &amp; HTTP status:
  route=bookings-route  status=200 count=10
  route=bookings-route  status=500 count=5
  route=bookings-route  status=502 count=5
  route=rooms-route     status=200 count=12

[Step 2] Blame Split — p95 latency (kong_ms vs proxy_ms):
  route=bookings-route  kong_p95=  5ms proxy_p95= 26ms req_p95= 31ms
  route=rooms-route     kong_p95=142ms proxy_p95= 16ms req_p95=159ms

[Step 3] Target Isolation — 5xx error rate by upstream target:
  target=booking-1  (127.0.0.1:21407) total=10 5xx= 0 (  0.0%) [500=0, 502=0]
  target=booking-2  (127.0.0.1:21408) total=10 5xx=10 (100.0%) [500=5, 502=5]
  target=rooms-1    (127.0.0.1:21409) total=12 5xx= 0 (  0.0%) [500=0, 502=0]

[Step 4] Correlation Pivot — Trace 2 failing requests from Gateway log to Upstream log:
  GATEWAY: {"correlation_id":"gw-inc-002","route":"bookings-route","status":502,"upstream_status":null,"upstream_addr":"127.0.0.1:21408","target_name":"booking-2","latencies":{"request_ms":31,"kong_ms":5,"proxy_ms":25},"error_reason":"upstream_premature_close"}
  APP    : {"service":"booking-2","corr_id":"gw-inc-002","level":"FATAL","msg":"PrismaClientInitializationError: libssl/musl mismatch -&gt; worker crash"}
  GATEWAY: {"correlation_id":"gw-inc-004","route":"bookings-route","status":500,"upstream_status":500,"upstream_addr":"127.0.0.1:21408","target_name":"booking-2","latencies":{"request_ms":28,"kong_ms":4,"proxy_ms":23},"error_reason":"upstream_5xx"}
  APP    : {"service":"booking-2","corr_id":"gw-inc-004","level":"ERROR","msg":"column bookings.slot_version does not exist (schema drift)"}</div>

<p>Look how crystal-clear all four steps are: Step 1 proves only <code>bookings-route</code> has <code>5xx</code> (50% failure rate). Step 2 simultaneously catches a second hidden issue: <code>rooms-route</code> had <code>kong_p95 = 142 ms</code> while <code>proxy_p95 = 16 ms</code> — proving the slowdown was inside the gateway, not <code>rooms-service</code>! Step 3 immediately isolates the killer: <code>booking-1</code> is <code>0.0%</code> errors while <code>booking-2</code> is <code>100.0%</code> errors. And Step 4 pivots via <code>gw-inc-002</code> and <code>gw-inc-004</code> straight to the exact root causes inside <code>booking-2</code> (<code>libssl/musl mismatch</code> and <code>schema drift</code>)!</p>

<h4>Applying this in Kong 3.9 OSS + Prometheus Alertmanager + LogQL / <code>jq</code></h4>
<p><em>(Note: the Kong 3.9 OSS declarative config, Prometheus alert rules, and shell commands below were NOT executed on the authoring machine because Docker, Kong, and Prometheus are not installed here; the equivalent runtime behavior was verified live in Demos 1–3 above. Always verify exact label names against your local <code>kong:3.9</code> <code>/metrics</code> output.)</em></p>

<p><strong>1. Kong 3.9 OSS <code>kong.yml</code> (DB-less) — explicit per-service timeouts, <code>retries: 0</code> for write services, JSON access logs, Correlation ID, and Prometheus metrics:</strong></p>

<pre><code class="language-yaml">_format_version: "3.0"

upstreams:
  - name: booking-upstream
    targets:
      - target: booking-1:8080
        weight: 100
      - target: booking-2:8080
        weight: 100
    healthchecks:
      # Active health check probes /actuator/health so a fixed/restarted target auto-recovers to healthy
      active:
        type: http
        http_path: /actuator/health
        timeout: 2
        healthy:
          interval: 10
          successes: 2
          http_statuses: [200]
        unhealthy:
          interval: 5
          http_failures: 3
          timeouts: 3
          http_statuses: [500, 502, 503, 504]
      # Passive health check evicts a failing target immediately on live traffic, but NEVER auto-recovers alone
      passive:
        unhealthy:
          http_failures: 3
          timeouts: 3
          http_statuses: [500, 502, 503, 504]

services:
  - name: booking-service
    host: booking-upstream
    protocol: http
    connect_timeout: 2000   # fail fast if TCP connect stalls (2s)
    read_timeout: 5000      # cut slow upstream cleanly well below CDN ceiling (5s)
    write_timeout: 5000
    retries: 0              # defense-in-depth guardrail: block gateway retries on write service (even if non_idempotent or PUT is used)
    routes:
      - name: bookings-route
        paths: ["/v1/bookings"]
        strip_path: false

  - name: rooms-service
    url: http://rooms-1:3001
    connect_timeout: 1500
    read_timeout: 3000
    write_timeout: 3000
    retries: 1              # safe only when routes on this service are strictly read-only GET
    routes:
      - name: rooms-route
        paths: ["/v1/rooms"]
        methods: ["GET"]
        strip_path: false

plugins:
  - name: correlation-id
    config:
      header_name: X-Correlation-ID
      generator: uuid#counter
      echo_downstream: true
  - name: file-log
    config:
      path: /dev/stdout
  - name: prometheus
    config:
      status_code_metrics: true
      latency_metrics: true
      upstream_health_metrics: true
      per_consumer: false</code></pre>

<p><em>Recovery note on <code>booking-upstream</code>:</em> Passive health checks alone can only mark a broken target <code>unhealthy</code>; they never restore it to <code>healthy</code> after you restart the container. Keep <code>healthchecks.active</code> enabled (as shown above) for automatic recovery, or manually mark the target healthy via Admin API <code>POST /upstreams/booking-upstream/targets/&lt;target&gt;/healthy</code> (or reload the DB-less config).</p>

<p><strong>2. Prometheus <code>alert-rules.yml</code> — 4 low-noise gateway alerts (separate service 5xx vs. Kong 5xx, traffic floor, target down, internal latency):</strong></p>

<pre><code class="language-yaml">groups:
  - name: api-gateway-slo-alerts
    rules:
      # 1. Upstream app 5xx spike per route (with traffic floor &gt;= 0.2 req/s over 5m)
      - alert: GatewayUpstreamApp5xxHigh
        expr: |
          (
            sum by (route, service) (rate(kong_http_requests_total{code=~"5..", source="service"}[5m]))
            /
            sum by (route, service) (rate(kong_http_requests_total[5m]))
          ) &gt; 0.05
          and
          sum by (route, service) (rate(kong_http_requests_total[5m])) &gt; 0.2
        for: 2m
        labels:
          severity: critical
          layer: upstream-app
        annotations:
          summary: "Route {{ &#36;labels.route }} upstream 5xx &gt; 5%"
          runbook: "Check upstream app/DB logs using X-Correlation-ID from Kong access log."

      # 2. Gateway-generated 502/503/504 spike (upstream down, refused, or timed out)
      - alert: GatewayEdge5xxHigh
        expr: |
          (
            sum by (route, service) (rate(kong_http_requests_total{code=~"502|503|504", source="kong"}[5m]))
            /
            sum by (route, service) (rate(kong_http_requests_total[5m]))
          ) &gt; 0.02
          and
          sum by (route, service) (rate(kong_http_requests_total[5m])) &gt; 0.2
        for: 2m
        labels:
          severity: critical
          layer: gateway-edge
        annotations:
          summary: "Route {{ &#36;labels.route }} Kong edge 502/503/504 &gt; 2%"
          runbook: "Check upstream container health, port bindings, and read_timeout hits."

      # 3. Upstream target unhealthy or DNS error
      # kong_upstream_target_health emits 4 enum series (healthy, unhealthy, dns_error, healthchecks_off) with 1=active, 0=inactive.
      # Never alert on {state="healthy"} == 0 (it false-fires whenever healthchecks_off=1 on an upstream without health checks).
      - alert: GatewayUpstreamTargetDown
        expr: kong_upstream_target_health{state=~"unhealthy|dns_error"} == 1
        for: 1m
        labels:
          severity: warning
        annotations:
          summary: "Target {{ &#36;labels.target }} in {{ &#36;labels.upstream }} is {{ &#36;labels.state }}"

      # 4. Kong internal overhead high (plugin/Redis/CPU bottleneck inside gateway)
      - alert: GatewayKongInternalLatencyHigh
        expr: |
          histogram_quantile(
            0.95,
            sum by (le, route) (rate(kong_kong_latency_ms_bucket[5m]))
          ) &gt; 50
        for: 5m
        labels:
          severity: warning
        annotations:
          summary: "Kong internal p95 latency &gt; 50 ms on {{ &#36;labels.route }}"</code></pre>

<p><strong>3. Five-minute on-call terminal commands (<code>curl</code> + <code>jq</code> + LogQL) — check whether the fault is at Kong or directly on the upstream:</strong></p>

<pre><code class="language-bash"><span class="tok-comment"># Step A: Compare calling through Kong vs. hitting the internal upstream health endpoint directly</span>
<span class="tok-comment"># (Always put sample API keys in a shell variable rather than hardcoding in the curl line)</span>
KEY_PRO=key-pro-01
curl -i -H "x-api-key: $KEY_PRO" http://127.0.0.1:8000/v1/bookings
<span class="tok-comment"># Expected when booking-2 is broken: HTTP/1.1 502 Bad Gateway or 500 + X-Correlation-ID header</span>

<span class="tok-comment"># From inside the private Docker/VPS network only (never exposed to the Internet):</span>
curl -i http://127.0.0.1:8080/actuator/health

<span class="tok-comment"># Step B: Quick 4-step triage on Kong stdout JSON logs with jq</span>
<span class="tok-comment"># Use -Rr + fromjson? so non-JSON Nginx stderr/startup lines are safely skipped instead of crashing jq.</span>
<span class="tok-comment"># Tip: set KONG_PROXY_ACCESS_LOG=off when routing file-log to /dev/stdout to avoid duplicate plain-text access logs.</span>
docker logs --since 10m labflow-kong 2&gt;&amp;1 | jq -Rr &#39;fromjson? | select(.response.status? &gt;= 500) | [.route.name, .response.status, .upstream_status, (.tries[-1].ip // "none"), .latencies.kong, .latencies.proxy, .request.headers["x-correlation-id"]] | @tsv&#39; | head -n 20

<span class="tok-comment"># Step C: Equivalent Grafana Loki LogQL query — explicitly extract JSON fields into labels before sum by</span>
<span class="tok-comment"># (Plain "| json" flattens .route.name to route_name and does not create status or upstream_ip labels)</span>
<span class="tok-comment"># sum by (route, status, upstream_ip) (count_over_time({app="kong"} | json route="route.name", status="response.status", upstream_ip="tries[0].ip" | status &gt;= 500 [5m]))</span></code></pre>

<p><em>When you run these commands against a live <code>kong:3.9</code> container, you will see Kong return <code>502</code>/<code>504</code> alongside an echoed <code>X-Correlation-ID</code> header. The <code>jq -Rr &#39;fromjson? | ...&#39;</code> filter safely ignores plain-text Nginx/Kong lines (pair with <code>KONG_PROXY_ACCESS_LOG=off</code> when sending <code>file-log</code> to <code>/dev/stdout</code>) and prints a clean tab-separated table showing the exact failing route, <code>upstream_status</code>, failing target IP from <code>tries[-1]</code>, <code>kong</code> vs. <code>proxy</code> ms, and the correlation ID ready to paste into your backend logs. In Loki, explicitly mapping <code>route="route.name"</code>, <code>status="response.status"</code>, and <code>upstream_ip="tries[0].ip"</code> inside <code>| json</code> ensures <code>sum by</code> aggregates real label values instead of empty buckets.</em></p>

<h3>5. Attacker perspective, real incidents, and defending your alerting pipeline</h3>
<p>Monitoring and alerting are not only for accidental bugs — attackers actively exploit poorly configured timeouts and noisy alert channels:</p>
<div class="callout danger">
  <p><strong>Two real-world attack vectors targeting gateway timeouts and alerts:</strong></p>
  <ul>
    <li><strong>Slow-Upstream Connection Pool Exhaustion (OWASP API4:2023 — Unrestricted Resource Consumption):</strong> If a single heavy endpoint (such as <code>GET /v1/reports/export</code>) keeps Kong&#39;s default <code>read_timeout: 60000 ms</code> without rate limiting or concurrency caps, an attacker sends hundreds of slow requests to that one route. Every worker connection in Kong (or thread in Spring Boot) stays pinned for 60 seconds waiting on the slow response — starving <em>unrelated</em> fast routes like <code>/v1/rooms</code> until the whole gateway starts returning <code>503</code>/<code>504</code>!</li>
    <li><strong>Alert-Fatigue Smoke Screening:</strong> Attackers know that sloppy teams wire raw <code>404</code>, <code>401</code>, or ungrouped <code>5xx</code> alerts straight to Slack/PagerDuty. By spraying thousands of malformed probes to trigger an alert storm, they bury real security or exploitation alerts under hundreds of noisy notifications so engineers mute the channel!</li>
  </ul>
</div>

<p><strong>Lessons from real incidents:</strong> Remember the <strong>Meta/Facebook outage on 04/10/2021</strong> (official postmortem on <code>engineering.fb.com</code>): a routine maintenance command cut backbone network connections and DNS withdrew BGP routes, which also locked engineers out of many internal tools that depended on the very same network. The exact same architectural trap happens with API Gateway alerting: if your Alertmanager webhook or Grafana dashboard sits <em>behind the same Kong gateway or same single VPS</em> that just died, you will never receive the alert! Run an <strong>out-of-band external synthetic check</strong> (an independent uptime probe outside your VPS) to watch the front door from the outside, and keep Alertmanager notifications routed independently of your application gateway.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap 3 — hosting your only uptime monitor behind the gateway it watches, and ignoring <code>kong_kong_latency_ms</code>.</strong> If your single VPS dies or a bad gateway config breaks routing across all services (more in <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-8-1-diem-chet">Lesson 8.1</a>), internal Prometheus alerts may fail to send — leaving users to report the outage on Facebook/Discord before you know! Pair internal Prometheus alerts with an external health probe that tests a real public route from outside, and always alert on <code>kong_kong_latency_ms</code> separately from <code>kong_upstream_latency_ms</code> so a slow Redis or Lua plugin never masquerades as a slow backend.</p></div>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Tight Per-Route Timeouts &amp; Zero Write Retries</div><div class="lz-nsub">Override Kong&#39;s 60 s default <code>read_timeout</code> down to route-appropriate values (2–10 s), strictly shorter than CDN limits, keep <code>non_idempotent</code> off, and pair <code>retries: 0</code> on write services with <code>Idempotency-Key</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Low-Noise, Source-Split Alert Rules</div><div class="lz-nsub">Alert per route on <code>5xx</code> with a traffic floor and <code>for: 2m</code>, split <code>source="kong"</code> vs. <code>source="service"</code>, and route <code>429</code>/<code>404</code> spikes to non-paging channels.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Out-of-Band External Synthetic Probe</div><div class="lz-nsub">Ping a public lightweight route from outside your VPS/gateway every minute so a dead gateway or broken DNS still wakes you up when internal metrics go silent.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Every Alert Links to a 5-Minute Runbook</div><div class="lz-nsub">Include exact LogQL/<code>jq</code> commands, rollback criteria, and health-check steps right in the alert annotation so even a sleepy intern can isolate the fault safely.</div></div></div>
</div>

<h3>How teams do this in production</h3>
<ul>
  <li><strong>Alert rules live in Git beside <code>kong.yml</code>:</strong> Just like gateway declarative config (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-1-3-khai-bao">Lesson 1.3</a>), Prometheus <code>alert-rules.yml</code> and Grafana dashboards are versioned in Git, reviewed in pull requests, and syntax-checked in CI (<code>promtool check rules</code>) before reaching staging and production.</li>
  <li><strong>No runbook, no pager:</strong> Mature SRE teams enforce a strict rule: an alert is not allowed to page a human unless its annotation links to a concise runbook explaining (a) what user impact it represents, (b) the 3–4 read-only commands to verify the blast radius, and (c) the safe mitigation (drain target, roll back deploy, or disable feature flag). You will study full on-call incident workflows further in <a href="/courses/incident-response">Incident Response &amp; SRE On-call</a> (coming soon).</li>
  <li><strong>Keep Admin API, Prometheus, and Alertmanager off the public Internet:</strong> Lock Kong Admin API (<code>127.0.0.1:8001</code>), Status API, Prometheus, and Alertmanager inside private VPC/VPN networks (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-8-3-bao-mat-admin">Lesson 8.3</a>) so nobody can silence alerts or read internal topology.</li>
  <li><strong>Automated canary rollback gates:</strong> During canary rollouts (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-6-2-canary">Lesson 6.2</a>), teams write explicit numeric rollback criteria ahead of time — for example, <em>"if canary route 5xx exceeds 1% or p95 upstream latency jumps 2× over baseline for 2 minutes, shift weight back to 0% immediately"</em> — and never debug a broken deploy on live traffic before mitigating.</li>
  <li><strong>Weekly alert hygiene review:</strong> Every week, the team counts how many alerts fired and how many were false alarms. Any noisy rule gets tuned (adjust floor/duration) or downgraded to a ticket so on-call engineers keep trusting the pager.</li>
</ul>

<h3>What interviewers will ask</h3>
<ol>
  <li><strong>[Intern / Fresher] "Your gateway dashboard suddenly shows a spike in <code>502</code> and <code>504</code> errors. What is the difference between them, and what do you check first?"</strong>
    <p><em>Model answer:</em> <code>502 Bad Gateway</code> means the gateway failed to get a valid response from the upstream — typically the upstream container crashed (<code>Connection refused</code>), died mid-request (<code>premature close</code>), or no healthy target exists. <code>504 Gateway Timeout</code> means the upstream accepted the connection but failed to reply within the gateway&#39;s <code>read_timeout</code> (DB lock, slow query, hung external API). First, I check whether the spike affects one route or all routes, inspect <code>upstream_addr</code> to see if one replica or the whole service is failing, and look at recent deploys plus container health/restart counts.</p>
    <p><em>Follow-up "why" question:</em> "Why might a <code>504</code> still create a record in the database?"</p>
    <p><em>Common mistake:</em> Saying "502 and 504 both mean the server is down" or guessing "increase the timeout to 120 seconds" without diagnosing why the upstream slowed down.</p>
  </li>
  <li><strong>[1–2 years] "At 3 AM, your alert <code>5xx_rate &gt; 5%</code> wakes you up because 1 out of 4 requests failed. Meanwhile at noon, a bot triggers 40% <code>429</code> responses and wakes you up again. How do you fix your gateway alerting rules?"</strong>
    <p><em>Model answer:</em> First, exclude <code>4xx</code> and <code>429</code> from availability paging alerts — <code>429</code> means rate limiting worked as intended (track it in a warning/security alert instead). Second, add a minimum traffic floor (minimum request rate or absolute 5xx count over the window) plus a <code>for:</code> duration (e.g., 2 minutes) so single low-traffic blips never page. Third, split alerts per route and by <code>source</code> (<code>kong</code> vs. <code>service</code>) so the alert immediately tells on-call where to look.</p>
    <p><em>Follow-up "why" question:</em> "If you add a minimum traffic floor, how do you catch a total outage where traffic drops to zero?"</p>
    <p><em>Common mistake:</em> Simply raising the percentage threshold from 5% to 20% — which hides real daytime outages while still firing on 1 out of 4 requests (25%) at 3 AM!</p>
  </li>
  <li><strong>[2–3 years] "Users report that <code>POST /v1/bookings</code> timed out with <code>504</code>, yet some users ended up with three duplicate bookings. How could an API Gateway and retry configuration cause this, and how do you prevent it?"</strong>
    <p><em>Model answer:</em> Closing the socket on <code>read_timeout</code> does not cancel work already running inside the upstream service, creating a zombie commit. Important nuance: Kong uses Nginx&#39;s <code>proxy_next_upstream</code> and by default does <strong>not</strong> retry <code>POST</code>/<code>PATCH</code> even when <code>retries: 5</code>. So duplicate bookings on <code>504</code> stem from one of three causes: an operator added <code>non_idempotent</code> to <code>KONG_NGINX_PROXY_PROXY_NEXT_UPSTREAM</code> (causing Kong to auto-retry timed-out <code>POST</code>s), a write route used <code>PUT</code> (which Nginx <em>does</em> retry by default) without true server-side idempotency, or the client SDK / user retried after each <code>504</code> while every timed-out attempt committed as a zombie write. Prevention requires defense in depth: keep <code>non_idempotent</code> disabled, set <code>retries: 0</code> as an explicit safety guardrail on write services, align timeouts strictly downward (CDN &gt; Gateway &gt; App &gt; DB <code>statement_timeout</code>), and enforce an <strong><code>Idempotency-Key</code></strong> on booking/payment endpoints.</p>
    <p><em>Follow-up "why" question:</em> "What happens if the client&#39;s timeout is shorter than the gateway&#39;s <code>read_timeout</code>?"</p>
    <p><em>Common mistake:</em> Blaming only a frontend double-click — or claiming Kong retries <code>POST</code> out of the box without knowing how Nginx&#39;s <code>proxy_next_upstream</code> and <code>non_idempotent</code> actually work.</p>
  </li>
  <li><strong>[Senior 3+ years] "Walk me through your first 5 minutes when an alert fires for high latency and 5xx on a multi-service API Gateway behind a CDN."</strong>
    <p><em>Model answer:</em> I follow a strict read-only triage funnel before touching production: (1) check blast radius (all routes vs. one route, all gateway nodes vs. one node, plus check if a deploy just happened); (2) split blame using gateway latency breakdown (<code>kong_latency</code> vs. <code>upstream_latency</code>) and <code>upstream_status</code> (null/502/504 vs. 500) plus <code>499</code>/CDN <code>524</code> counts; (3) isolate targets via <code>upstream_addr</code> and <code>kong_upstream_target_health</code> to see if one bad replica can be drained immediately; (4) pivot via one failing <code>correlation_id</code>/<code>trace_id</code> into upstream logs/traces to confirm root cause. If a recent deploy or single target is clearly the culprit, mitigate first (drain target / roll back canary) and investigate deep root cause afterward.</p>
    <p><em>Follow-up "why" question:</em> "How do you ensure your alerting system itself still works if the gateway or its VPC network fails completely?"</p>
    <p><em>Common mistake:</em> Jumping straight into restarting the database or reading random application logs before checking blast radius and separating gateway vs. upstream latency.</p>
  </li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
  <p>Put on your on-call hat and run all three scripts in <code>chay/api-gateway-5-4-canh-bao/</code> on your own machine (Node 22+), then modify them to test two real failure scenarios:</p>
  <ol>
    <li>Run <code>node chay/api-gateway-5-4-canh-bao/01-canh-bao-5xx-loc-nhieu-va-tach-nguon.mjs</code>. Verify that Phase A suppresses the 2 AM 1/5 error, Phase B stays <code>OK</code> despite 45% non-200, and Phase C fires both <code>GatewayUpstreamApp5xx</code> (<code>source=service</code>) and <code>GatewayEdge5xx</code> (<code>source=kong</code>).</li>
    <li>Open <code>02-upstream-timeout-499-504-va-zombie.mjs</code>, run it once to observe all 6 DB rows created (including <code>BK-DUP-4/5/6</code>). Then change Case 4&#39;s header <code>&#39;x-gw-retries&#39;: &#39;2&#39;</code> to <code>&#39;0&#39;</code> AND lower <code>delay=420</code> to <code>delay=150</code> (simulating fixing the slow query + disabling write retries). Re-run and verify total DB rows drop from <code>6</code> to <code>4</code> and Case 4 returns <code>HTTP 201</code> in ~155 ms.</li>
    <li>Run <code>node chay/api-gateway-5-4-canh-bao/03-doc-log-khoanh-vung-su-co-production.mjs</code> and read Steps 1–4. Then edit <code>booking2</code> so it delays <code>500 ms</code> (exceeding the gateway&#39;s <code>400 ms</code> timeout) instead of returning <code>500</code>, re-run, and confirm Step 1 now shows <code>status=504</code> and Step 4 logs <code>error_reason: "upstream_read_timeout"</code> with <code>proxy_ms</code> near <code>400</code>.</li>
    <li>Write a 4-line mini runbook for your <strong>LabFlow</strong> project (or your chosen capstone API) listing: (a) your chosen <code>read_timeout</code> for <code>POST /v1/bookings</code> vs. <code>GET /v1/rooms</code>, (b) why <code>retries</code> is <code>0</code> on bookings, and (c) the exact <code>jq</code> filter you would run first during a 502 spike.</li>
  </ol>
  <p><strong>Done when:</strong> All 3 scripts run cleanly with exit code 0 on your machine, your modified Demo 2 proves Case 4 stops generating duplicate rows (<code>attempts: 1</code>, <code>HTTP 201</code>), your modified Demo 3 captures <code>status=504</code> with <code>upstream_read_timeout</code> on <code>booking-2</code> only, and your 4-line LabFlow runbook is saved in your course notes (ready for <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-5-5-lab">Lab 5</a>).</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Alert Fatigue</span><span class="v">The exhaustion and desensitization that happens when noisy false-positive alerts page on-call engineers repeatedly, causing real outages to be missed.</span></div>
  <div class="kv"><span class="k">Traffic Floor</span><span class="v">A minimum request-rate or request-count condition in an alert rule that prevents 1 transient error at low traffic (e.g., 1/5 = 20%) from triggering a critical page.</span></div>
  <div class="kv"><span class="k">Upstream Timeout (504)</span><span class="v">An HTTP 504 error generated by the gateway when an upstream accepts TCP but fails to send response data within <code>read_timeout</code>.</span></div>
  <div class="kv"><span class="k">Client Closed Request (499)</span><span class="v">A non-standard Nginx/Kong log status meaning the client (browser, mobile app, or CDN) closed the connection before the gateway finished replying.</span></div>
  <div class="kv"><span class="k">Zombie Request</span><span class="v">An upstream operation that keeps executing and commits data even after the gateway or client already timed out and disconnected.</span></div>
  <div class="kv"><span class="k">Blast Radius</span><span class="v">The scope of an outage — whether errors affect all routes and gateway nodes or only one specific route or single upstream target.</span></div>
  <div class="kv"><span class="k">Out-of-Band Monitoring</span><span class="v">Independent external probes and alerting channels hosted outside the gateway/VPS they monitor, so an outage cannot silence its own alarm.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>Page on-call only for real user-facing <code>5xx</code> errors per route with a traffic floor and <code>for:</code> window; never mix <code>404</code> scans or <code>429</code> rate limits into critical availability pages.</li>
  <li>Split gateway <code>5xx</code> alerts into <code>source="service"</code> (<code>500</code> app/DB bugs) and <code>source="kong"</code> (<code>502</code>/<code>503</code>/<code>504</code> container/network/timeout faults) so on-call opens the right runbook in seconds.</li>
  <li>Timeout limits must shrink strictly from outer edge to inner tier (CDN &gt; Gateway &gt; Microservice &gt; DB) — otherwise outer layers cut with <code>524</code>/<code>499</code> while Kong&#39;s <code>5xx</code> stays falsely at zero.</li>
  <li>A gateway <code>504</code> only closes the socket and does not stop zombie writes; while Kong does not retry <code>POST</code> by default unless <code>non_idempotent</code> is added to <code>KONG_NGINX_PROXY_PROXY_NEXT_UPSTREAM</code>, duplicate rows still happen if <code>non_idempotent</code> is enabled, a non-idempotent <code>PUT</code> route is used, or clients retry after <code>504</code> — so always pair <code>retries: 0</code> as a defense-in-depth guardrail on write services with an <code>Idempotency-Key</code>.</li>
  <li>Isolate any production outage in 5 minutes with the 4-step gateway log funnel: (1) Blast radius by <code>route × status</code>, (2) Blame split <code>kong_ms</code> vs. <code>proxy_ms</code>, (3) Target isolation by <code>upstream_addr</code>, and (4) Correlation pivot to app logs.</li>
  <li>Protect your telemetry against slow-upstream pool exhaustion and blind spots by capping per-route timeouts and pairing internal Prometheus rules with an external out-of-band synthetic probe.</li>
</ul>

<a class="link-card" href="https://developer.konghq.com/gateway/" target="_blank" rel="noopener">
  <span class="lc-ico">🦍</span>
  <span class="lc-body"><span class="lc-title">Kong Gateway Documentation</span><span class="lc-sub">Official reference for Service timeout settings (connect/read/write_timeout, retries), active/passive health checks, and observability plugins.</span></span>
</a>
<a class="link-card" href="https://developer.konghq.com/gateway/configuration/" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">Kong Gateway Configuration Reference</span><span class="lc-sub">Verify declarative config parameters, log paths, status listen endpoints, and environment variables for Kong 3.x.</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/HTTP" target="_blank" rel="noopener">
  <span class="lc-ico">🌐</span>
  <span class="lc-body"><span class="lc-title">MDN Web Docs — HTTP Reference</span><span class="lc-sub">Authoritative definitions of 500, 502, 503, 504, and 429 status codes and HTTP connection semantics.</span></span>
</a>
<a class="link-card" href="https://api-security.owasp.org/editions/2023/en/0x11-t10" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">OWASP API Security Top 10 (2023)</span><span class="lc-sub">Covers API4:2023 Unrestricted Resource Consumption (slow-upstream &amp; timeout abuse) and API8:2023 Security Misconfiguration.</span></span>
</a>
<a class="link-card" href="https://engineering.fb.com/2021/10/05/networking-traffic/outage-details/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Meta Engineering — More Details About the October 4, 2021 Outage</span><span class="lc-sub">Official postmortem showing why edge/network configuration failures can cut off internal tools and why out-of-band monitoring matters.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 5 · Bài 5.4 · Quan sát hệ thống từ cổng vào</span>
<h2>Cảnh báo và gỡ lỗi lưu lượng thật ở API Gateway: 5xx tăng, upstream timeout và khoanh vùng sự cố trong 5 phút</h2>
<p class="lead">Qua <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-5-1-log">Bài 5.1</a> (access log), <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-5-2-metrics">Bài 5.2</a> (chỉ số Prometheus) và <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-5-3-tracing">Bài 5.3</a> (lần vết phân tán OpenTelemetry), bạn đã lắp đủ mọi cảm biến ở cửa ra vào của LabFlow. Giờ là 2 giờ 15 sáng và điện thoại bạn rung lên. Liệu chuông đó báo sinh viên thật sự không đặt được phòng lab, hay chỉ là một con bot quét đường dẫn làm chạm ngưỡng báo động giả? Khi lỗi <code>5xx</code> tăng vọt hoặc service phía sau treo quá giờ chờ (upstream timeout), bạn không có cả tiếng đồng hồ để đoán mò. Bài này biến đống dữ liệu quan sát ở cổng vào thành một <strong>chiến lược cảnh báo (alerting)</strong> ít nhiễu và một <strong>quy trình gỡ lỗi (triage) 4 bước trong 5 phút</strong>: viết luật cảnh báo <code>5xx</code> đúng tầng gateway, giải phẫu <code>502</code>/<code>504</code>/<code>499</code>/<code>524</code> cùng hiện tượng "request xác sống" (zombie request) và bẫy retry, rồi đọc JSON log của Kong để chỉ thẳng mặt route, container hay plugin đang hỏng.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/observability-monitoring/learn?lessonSlug=obs-9-1-loi-hua-danh-thuc">Observability 9.1 (Một cảnh báo là lời hứa sẽ đánh thức ai đó)</a>, <a href="/courses/observability-monitoring/learn?lessonSlug=obs-9-2-nguong-suy-ra">9.2 (Ngưỡng suy ra được)</a>, <a href="/courses/observability-monitoring/learn?lessonSlug=obs-9-3-slo-va-toc-do-dot">9.3 (SLO và tốc độ đốt)</a>, <a href="/courses/observability-monitoring/learn?lessonSlug=obs-9-4-met-moi-va-truc-ca">9.4 (Mệt mỏi vì cảnh báo)</a>, <a href="/courses/observability-monitoring/learn?lessonSlug=obs-11-1-nam-phut-dau">11.1 (Năm phút đầu tiên)</a>, <a href="/courses/log-tu-a-den-z/learn?lessonSlug=log-10-1-ma-trang-thai">Log từ A–Z 10.1 (Mã trạng thái HTTP)</a>, <a href="/courses/log-tu-a-den-z/learn?lessonSlug=log-10-2-nginx-access-error">10.2 (Đọc access và error log nginx)</a>, <a href="/courses/log-tu-a-den-z/learn?lessonSlug=log-15-5-canh-bao">15.5 (Cảnh báo từ log)</a>, <a href="/courses/nginx/learn?lessonSlug=nginx-3-4-timeout">Nginx 3.4 (Timeout)</a> và <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-6-1-phan-tang">Gỡ lỗi có phương pháp 6.1</a> / <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-10-1-nguyen-tac">10.1</a> / <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-10-4-tu-canh-bao">10.4</a>: bạn đã nắm công thức tốc độ đốt ngân sách lỗi (burn rate), luật vàng "đọc bằng chứng trước, không tắt production bừa" và cấu trúc log combined của nginx. Bài này KHÔNG giảng lại phần nền đó — mà đi thẳng vào <strong>cảnh báo và gỡ lỗi đặc thù của tầng API Gateway</strong>: tách <code>5xx</code> do cổng sinh ra khỏi <code>5xx</code> từ ứng dụng phía sau, chặn bão báo động giả lúc vắng khách và lúc bị <code>429</code>/<code>404</code>, gỡ rối chuỗi timeout nhiều chặng cùng thảm hoạ retry trên <code>POST</code>, và thực chiến quy trình 4 bước đọc log Kong khoanh vùng sự cố.</p></div>

<h3>1. Cảnh báo khi 5xx tăng ở tầng Gateway: đánh thức vì cháy thật, tắt tiếng chuông giả</h3>
<p>Quay lại liên tưởng quen thuộc về toà nhà văn phòng nhiều công ty. API Gateway (Kong) là <strong>quầy lễ tân ở sảnh</strong>, còn hệ thống cảnh báo (Prometheus + Alertmanager) là <strong>tủ chuông báo cháy nối thẳng tới điện thoại bảo vệ trực đêm</strong>. Nếu tủ chuông cứ hú inh ỏi mỗi lần có người đi ngang ngoài sân hút thuốc (khách gọi sai định dạng <code>400</code>, bot quét <code>/.env</code> ăn <code>404</code>, hoặc bị cửa xoay chặn bằng <code>429</code>), chỉ sau một tuần bảo vệ sẽ rút phích điện tủ chuông. Tới đêm tầng 5 cháy thật, chẳng ai hay biết gì.</p>
<p>Ở tầng API Gateway, một luật cảnh báo (alert rule — điều kiện tự động kiểm tra chỉ số để gửi thông báo) tốt phải làm tròn hai việc cùng lúc: <strong>chỉ hú còi khi người dùng thật đang chịu lỗi</strong>, và ngay trong tiêu đề tin nhắn đã <strong>chỉ rõ cháy ở đâu</strong> trước khi bạn kịp mở máy tính. Muốn làm được thế, hãy tách luật cảnh báo theo bốn nguyên tắc:</p>
<ol>
  <li><strong>Tách rạch ròi <code>5xx</code> khỏi <code>4xx</code> và <code>429</code>:</strong> Ở <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-5-2-metrics">Bài 5.2</a>, bạn đã thấy một con bot gói miễn phí xả request có thể đẩy tỉ lệ mã khác <code>200</code> lên hơn 45% trong khi backend vẫn khoẻ re. Mã <code>429</code> (Too Many Requests — quá giới hạn lượt gọi) nghĩa là gateway đã <em>làm đúng nhiệm vụ bảo vệ hệ thống</em> — chỉ nên đẩy cảnh báo mức nhẹ sang kênh Slack hoặc bảng theo dõi bảo mật, tuyệt đối không đánh thức người trực ca lúc 2 giờ sáng!</li>
  <li><strong>Tách <code>5xx</code> theo nguồn phát sinh (<code>kong</code> vs. <code>service</code>):</strong> Lỗi <code>500</code> trả từ <code>booking-service</code> (Spring Boot văng lỗi sai schema cơ sở dữ liệu) cần đội backend mở log ứng dụng và DB. Ngược lại, mã <code>502</code> hay <code>504</code> do chính Kong sinh ra (<code>source="kong"</code>) nghĩa là container phía sau chết hẳn, từ chối kết nối TCP hoặc treo quá giờ chờ — người trực ca phải kiểm tra trạng thái container, quay lui bản deploy hoặc kiểm tra mạng nội bộ trước!</li>
  <li><strong>Bắt buộc có sàn lưu lượng tối thiểu (traffic floor) + thời gian giữ (<code>for:</code>):</strong> Lúc 2 giờ sáng, LabFlow có khi chỉ nhận 5 request trong 5 phút. Chỉ cần 1 request gặp nhiễu mạng thoáng qua trả <code>500</code>, tỉ lệ lỗi vọt ngay lên <code>20%</code>! Luật ngây thơ <code>5xx_ratio &gt; 5%</code> sẽ dựng đầu bạn dậy vì một lỗi lẻ tẻ. Thêm điều kiện sàn lưu lượng tối thiểu (ví dụ ít nhất <code>20 request</code> trong cửa sổ đo hoặc tốc độ tối thiểu tính theo req/s) cộng <code>for: 2m</code> (phải duy trì lỗi đủ 2 phút) sẽ lọc sạch nhiễu vặt mà vẫn bắt dính sự cố thật.</li>
  <li><strong>Cảnh báo theo từng <code>route</code>, đừng chỉ tính gộp cả gateway:</strong> Giả sử <code>GET /v1/rooms</code> chiếm 95% lưu lượng và chạy xanh mướt, còn <code>POST /v1/bookings</code> (chiếm 5% lưu lượng) chết sạch 100% trả <code>500</code>. Tỉ lệ <code>5xx</code> gộp toàn gateway khi đó chỉ mấp mé 5% — che mất hoàn toàn sự cố sập tính năng đặt phòng! Nhóm biểu thức theo <code>by (route, service)</code> sẽ tố giác ngay route quan trọng nào đang hỏng.</li>
</ol>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Chỉ số từ cổng Kong</span><span class="lz-d">Kong xuất bộ đếm <code>kong_http_requests_total</code>, sức khoẻ target <code>kong_upstream_target_health</code> và 3 histogram độ trễ sau mỗi nhịp thu gom.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Đánh giá PromQL + sàn lưu lượng</span><span class="lz-d">Prometheus tính tỉ lệ <code>5xx</code> từng route <em>KÈM</em> sàn lưu lượng tối thiểu trong 5 phút, tách rõ <code>source="service"</code> và <code>source="kong"</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Bộ giữ ổn định (<code>for: 2m</code>)</span><span class="lz-d">Cảnh báo ở trạng thái chờ (<code>PENDING</code>) trong 2 phút để cú khởi động lại container chớp nhoáng 10 giây không đánh thức ai; kéo dài mới chuyển sang <code>FIRING</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Định tuyến Alertmanager</span><span class="lz-d">Mức <code>CRITICAL</code> (5xx thật / mất toàn bộ target) gọi điện/nhắn khẩn kèm link Runbook (sổ tay xử lý); mức <code>WARNING</code> (tăng 429 / chậm p95) gửi Slack.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Khoanh vùng trong 5 phút</span><span class="lz-d">Người trực ca cầm đúng nhãn trên tin báo (<code>route</code>, <code>service</code>, <code>source</code>) nhảy thẳng vào dashboard và JSON log của route đó.</span></div>
</div>

<h4>Bốn luật cảnh báo đầu tiên mọi API Gateway trên production đều nên có</h4>
<table>
  <thead>
    <tr><th>Tên cảnh báo</th><th>Theo dõi điều gì tại Gateway</th><th>Mức độ &amp; Kênh báo</th><th>Nghi phạm số 1 khi chuông kêu</th></tr>
  </thead>
  <tbody>
    <tr><td><strong><code>GatewayUpstreamApp5xx</code></strong></td><td>Tỉ lệ <code>5xx</code> từng route &gt; 5% với <code>source="service"</code> (có sàn lưu lượng, <code>for: 2m</code>)</td><td><strong>CRITICAL</strong> (Đánh thức trực ca)</td><td>Lỗi code ứng dụng, lệch schema DB sau khi deploy, hoặc dịch vụ bên thứ ba mà app gọi bị lỗi.</td></tr>
    <tr><td><strong><code>GatewayEdge5xx</code></strong></td><td>Tỉ lệ <code>502</code>/<code>503</code>/<code>504</code> từng route &gt; 2% với <code>source="kong"</code> (có sàn lưu lượng, <code>for: 2m</code>)</td><td><strong>CRITICAL</strong> (Đánh thức trực ca)</td><td>Container phía sau chết/khởi động lại liên tục, sai cổng, upstream timeout, hoặc đứt mạng giữa cổng và service.</td></tr>
    <tr><td><strong><code>GatewayUpstreamTargetDown</code></strong></td><td><code>kong_upstream_target_health{state=~"unhealthy|dns_error"} == 1</code> với một target đang chạy (<code>for: 1m</code>). Kong xuất 4 chuỗi trạng thái (<code>healthy</code>, <code>unhealthy</code>, <code>dns_error</code>, <code>healthchecks_off</code>) mang giá trị <code>1</code> ở trạng thái hiện tại và <code>0</code> ở 3 trạng thái còn lại — không bỏ lọc <code>state</code> hay đặt <code>state="healthy" == 0</code>.</td><td><strong>CRITICAL</strong> nếu là bản sao cuối cùng; <strong>WARNING</strong> nếu còn bản sao dự phòng</td><td>Một bản sao vừa sập hoặc rớt kiểm tra sức khoẻ (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-1-2-upstream-lb">Bài 1.2</a>) — kiểm tra ngay trước khi các bản sao còn lại quá tải theo.</td></tr>
    <tr><td><strong><code>GatewayKongInternalLatencyHigh</code></strong></td><td>Độ trễ p95 của <code>kong_kong_latency_ms</code> &gt; 50 ms (<code>for: 5m</code>)</td><td><strong>WARNING</strong> (Slack / Leo thang)</td><td>Chính gateway đang nghẽn: Redis rate-limit chậm (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-3-2-redis-cum">Bài 3.2</a>), plugin Lua nặng, hoặc máy chủ gateway cạn CPU.</td></tr>
  </tbody>
</table>

<p><strong>Nếu lưu lượng tụt về 0 thì sao?</strong> Hãy tưởng tượng một bản ghi DNS cấu hình nhầm hoặc chứng chỉ TLS hết hạn làm request không tới nổi cửa Kong. Lúc đó mọi luật tính phần trăm <code>5xx</code> đều báo <code>0%</code> (hoặc <code>NaN</code> — không có mẫu số) — cả hệ thống im phăng phắc trong khi web đã sập hoàn toàn với người dùng! Vì vậy, ở công ty người ta luôn ghép cảnh báo <code>5xx</code> bên trong với một <strong>đầu dò giả lập từ bên ngoài (external synthetic probe)</strong> đứng ngoài mạng VPS, cứ 30–60 giây gọi thử một endpoint công khai nhẹ, kèm thêm cảnh báo tụt lưu lượng bất thường vào ban ngày.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy 1 — đánh thức trực ca bằng <code>non-200 &gt; 5%</code> hoặc <code>5xx &gt; 5%</code> mà không có sàn lưu lượng.</strong> Cả hai cái bẫy này đều được chạy chứng minh tận mắt ở Demo 1 bên dưới. Gộp lỗi quét <code>404</code> và chặn <code>429</code> vào chung tỉ lệ lỗi biến tạp âm hằng ngày của Internet thành báo động đỏ giả (ở Demo 1 Pha B, <code>non-200</code> vọt lên <code>45,0%</code> trong khi <code>5xx</code> thật là <code>0,0%</code>!). Còn đặt luật <code>5xx &gt; 5%</code> trần không có sàn lưu lượng tối thiểu sẽ dựng bạn dậy lúc 2 giờ sáng chỉ vì 1 lỗi thoáng qua trên tổng 5 request (<code>20,0%</code> ở Demo 1 Pha A). Luôn lọc đúng mã <code>5xx</code>, gắn sàn lưu lượng (hoặc số lỗi tuyệt đối tối thiểu) và đặt khoảng giữ <code>for:</code>.</p></div>

<h3>2. Giải phẫu Upstream Timeout: 504, 499, 524, "request xác sống" và bão retry</h3>
<p>Khi một backend chết hẳn (tiến trình tắt, cổng đóng), gateway nhận <code>Connection refused</code> trong chưa tới 1 ms và trả ngay <strong><code>502 Bad Gateway</code></strong>. Đau thật, nhưng ít ra nó hỏng <em>nhanh</em>. Kẻ âm thầm và nguy hiểm hơn nhiều với toàn bộ API Gateway là <strong>upstream timeout (hết giờ chờ dịch vụ phía sau — mã <code>504 Gateway Timeout</code>)</strong>: service phía sau vẫn mở cửa đón kết nối TCP, rồi im thin thít vì đang kẹt khoá cơ sở dữ liệu, chờ một cổng LLM chậm, hoặc chạy câu SQL thiếu index.</p>
<p>Nhắc lại <strong>ba đồng hồ timeout riêng biệt</strong> mà Kong cấu hình trên mỗi Service (nối tiếp <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-4-3-cors-nen">Bài 4.3</a>): <code>connect_timeout</code> (chờ bắt tay TCP tới upstream), <code>write_timeout</code> (thời gian tối đa giữa hai lượt gửi dữ liệu xuống upstream), và <code>read_timeout</code> (thời gian tối đa chờ giữa hai lượt đọc phản hồi từ upstream — mặc định của Kong là <code>60000 ms</code> = 60 giây, quá dài và cực kỳ rủi ro cho các API phục vụ người dùng trực tiếp!).</p>

<h4>Vì sao ngưỡng timeout phải giảm dần từ ngoài vào trong?</h4>
<p>Mỗi chặng trên đường đi của request đều cầm một chiếc đồng hồ bấm giờ riêng. Nhìn chồng 4 tầng khi sinh viên bấm nút trên LabFlow hoặc người dùng vào <code>cuongthai.com</code>:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Tầng 1 — Trình duyệt / App / CDN</span><span class="lz-v">Trần ngoài cùng. Ví dụ: <strong>Cloudflare</strong> cắt request chờ quá khoảng <strong>100–125 giây</strong> bằng lỗi <code>524</code>; app di động thường tự bỏ cuộc sau <code>10–15 giây</code> (khiến gateway ghi mã <code>499</code>).</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 2 — API Gateway (Kong)</span><span class="lz-v"><strong>Phải ngắn hơn Tầng 1</strong> (vd <code>connect_timeout: 2000 ms</code>, <code>read_timeout: 5000–15000 ms</code> tuỳ route). Cắt dứt khoát upstream bị treo bằng <code>504</code> trước khi kẹt kín toàn bộ kết nối worker.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 3 — Microservice (Node / Spring)</span><span class="lz-v"><strong>Phải ngắn hơn Tầng 2</strong> (vd timeout gọi nội bộ/DB <code>3000–10000 ms</code>) để ứng dụng chủ động huỷ truy vấn DB và trả lỗi <code>503</code> có cấu trúc, không biến thành "xác sống".</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 4 — Cơ sở dữ liệu / API ngoài</span><span class="lz-v"><code>statement_timeout</code> của PostgreSQL hoặc timeout gọi API bên thứ ba — chốt an toàn trong cùng để không một truy vấn lỗi nào giữ khư khư kết nối trong pool mãi mãi.</span></div>
</div>

<p><strong>Nếu thứ tự timeout bị đảo ngược thì sao?</strong> Giả sử bạn để <code>read_timeout</code> của Kong là <code>150.000 ms</code> (150 giây) phía sau Cloudflare. Tới giây thứ ~100–125, Cloudflare hết kiên nhẫn và trả <strong><code>524</code></strong> cho người dùng, Kong thấy Cloudflare ngắt kết nối nên ghi log <strong><code>499 Client Closed Request</code></strong> (khách tự đóng kết nối), cảnh báo <code>5xx</code> tại Kong vẫn hiện <strong>0%</strong> xanh rờn, còn backend thì vẫn đốt CPU thêm 30 giây cho một vị khách đã bỏ đi! Tương tự, nếu trình duyệt tự cắt ở <code>3 giây</code> trong khi Kong chờ tận <code>60 giây</code>, người dùng thấy lỗi liên tục mà biểu đồ <code>5xx</code> của bạn vẫn phẳng lì — trừ khi bạn theo dõi thêm đột biến mã <strong><code>499</code></strong>!</p>

<h4>Hiểm hoạ âm thầm của <code>504</code>: "Request xác sống" (Zombie Request) và ghi trùng dữ liệu</h4>
<p>Đây là hiểu nhầm gần như mọi sinh viên và lập trình viên mới ra trường đều dính: <strong>khi Kong hết <code>read_timeout</code> và trả <code>504 Gateway Timeout</code> cho khách, Kong chỉ đóng kết nối HTTP — nó KHÔNG tự động dừng luồng Spring Boot hay giao dịch PostgreSQL đang chạy dở!</strong> Trừ phi backend chủ động lắng nghe tín hiệu huỷ (<code>AbortSignal</code> / đóng socket) hoặc có <code>statement_timeout</code> trong DB, service vẫn miệt mài chạy nốt 200 ms còn lại rồi ghi đơn vào cơ sở dữ liệu như bình thường. Sinh viên thấy màn hình báo <em>"504 Gateway Timeout — Đặt phòng thất bại!"</em>, bấm nút đặt lại lần nữa, thế là thành <strong>hai đơn đặt phòng hoặc trừ tiền hai lần</strong>!</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy 2 — bật thử lại cho thao tác không bất biến khi timeout (hoặc dùng nhầm <code>PUT</code> / client tự retry sau <code>504</code>) mà thiếu <code>Idempotency-Key</code>.</strong> Cần nắm đúng cơ chế thật bên trong Kong: dù thuộc tính <code>retries</code> trên Service mặc định là <code>5</code>, Kong uỷ quyền việc thử lại cho chỉ thị <code>proxy_next_upstream</code> của Nginx nên mặc định <strong>KHÔNG</strong> tự retry các method không bất biến (<code>POST</code>, <code>PATCH</code>, <code>LOCK</code>) sau khi đã gửi request xuống upstream. Đơn đặt phòng trùng khi gặp timeout thật ra đến từ ba nguyên nhân thực tế: (1) người vận hành tự thêm cờ <code>non_idempotent</code> vào <code>KONG_NGINX_PROXY_PROXY_NEXT_UPSTREAM</code> khiến Kong tự retry các <code>POST</code> bị timeout; (2) endpoint ghi lại dùng nhầm <code>PUT</code> (Nginx coi <code>PUT</code> là bất biến nên <em>có</em> tự retry mặc định khi <code>retries &gt; 0</code>) nhưng code backend chưa thật sự bất biến; hoặc (3) SDK/client hay người dùng bấm thử lại sau khi nhận <code>504</code> trong lúc lượt đầu vẫn âm thầm ghi xuống DB như "xác sống". Demo 2 Tình huống 4 mô phỏng đúng điều xảy ra một khi tự thử lại được kích hoạt trên thao tác ghi không bất biến: thời gian chờ nhân lên theo <code>(1 + retries)</code> (<code>280 ms × 3 lượt = 846 ms</code> — tạo bão retry dội thêm tải gấp 3 lần vào backend đang hấp hối) và mỗi lượt bị timeout đều âm thầm ghi xuống DB, đẻ ra <strong>3 bản ghi trùng (<code>BK-DUP-4</code>, <code>BK-DUP-5</code>, <code>BK-DUP-6</code>)</strong> trong khi client vẫn nhận về <code>504</code>! Phòng thủ nhiều lớp: tuyệt đối không bật <code>non_idempotent</code> toàn cục, đặt <code>retries: 0</code> trên các service ghi như một <strong>chốt chặn phòng thủ</strong> (bảo vệ ngay cả khi sau này có ai thêm route <code>PUT</code> hay lỡ bật cờ toàn cục), và luôn đi kèm <strong><code>Idempotency-Key</code></strong> (khoá chống lặp) để chặn luôn cả trường hợp client/người dùng retry sau <code>504</code>. Chỉ giữ tự thử lại ở gateway cho các route đọc <code>GET</code> an toàn (kết hợp thêm circuit breaker ở <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-6-3-circuit-breaker">Bài 6.3</a>).</p></div>

<h4>Bảng chẩn đoán nhanh: 6 chữ ký lỗi production ở cửa API Gateway</h4>
<table>
  <thead>
    <tr><th>Mã HTTP</th><th><code>upstream_status</code></th><th>Dấu hiệu thời gian</th><th>Chuyện gì thật sự đã xảy ra</th><th>Việc cần kiểm ngay tiếp theo</th></tr>
  </thead>
  <tbody>
    <tr><td><strong><code>500</code></strong></td><td><code>500</code></td><td><code>proxy_ms</code> bình thường hoặc nhanh</td><td>Ứng dụng phía sau đã nhận request và văng ngoại lệ chưa xử lý.</td><td>Tìm log ứng dụng bằng <code>correlation_id</code>; kiểm tra bản deploy mới hoặc lệch schema DB.</td></tr>
    <tr><td><strong><code>502</code></strong></td><td><code>null</code></td><td><code>proxy_ms</code> rất ngắn (&lt;5 ms) hoặc đứt ngang giữa chừng</td><td>Kong không kết nối được (<code>Connection refused</code>), upstream sập giữa lúc trả lời (<code>premature close</code>), hoặc không còn target khoẻ nào.</td><td>Kiểm trạng thái container upstream (<code>docker ps</code> / số lần restart / hết RAM exit 137) và cổng lắng nghe.</td></tr>
    <tr><td><strong><code>503</code></strong></td><td><code>503</code> hoặc <code>null</code></td><td>Nhanh</td><td>Upstream chủ động từ chối tải / đang bảo trì, hoặc gateway đánh dấu 0 target khoẻ.</td><td>Kiểm <code>kong_upstream_target_health</code> và tình trạng tràn hàng đợi/connection pool ở upstream.</td></tr>
    <tr><td><strong><code>504</code></strong></td><td><code>null</code></td><td><code>proxy_ms</code> ≈ đúng con số tròn <code>read_timeout</code> đã cấu hình!</td><td>Upstream đã nhận TCP nhưng không trả header/body kịp trước mốc <code>read_timeout</code> của Kong.</td><td>Kiểm khoá DB/câu SQL chậm, cạn thread pool, hoặc API ngoài bị treo; nhớ kiểm cả nguy cơ ghi trùng zombie!</td></tr>
    <tr><td><strong><code>499</code></strong></td><td><code>null</code> hoặc <code>200/201</code></td><td><code>request_ms</code> ≈ ngưỡng timeout của client</td><td>Khách (trình duyệt, app di động hoặc CDN) tự đóng kết nối trước khi Kong kịp trả lời.</td><td>So timeout của client với độ trễ p95 của route; nhớ rằng <code>499</code> giấu lỗi chậm khỏi cảnh báo <code>5xx</code>.</td></tr>
    <tr><td><strong><code>524</code></strong> (CDN)</td><td>Ở CDN; Kong ghi <code>499</code></td><td>~100–125 giây trên Cloudflare</td><td>Biên CDN hết giờ chờ phản hồi từ cổng/nginx máy gốc.</td><td>Chuyển việc chạy lâu (AI/xuất tệp) sang stream hoặc chạy nền; hạ <code>read_timeout</code> của gateway thấp hơn trần CDN.</td></tr>
  </tbody>
</table>

<div class="note-ct"><strong>Sự cố thật trên chính <code>cuongthai.com</code>:</strong> Gần như mọi dòng trong bảng trên đều từng xảy ra ngoài đời thật trên <code>cuongthai.com</code>! Ngày <strong>18/08/2026</strong>, một ảnh Docker backend bị build nhầm Dockerfile (nền Alpine/musl trong khi engine Prisma dùng glibc): build xanh, đẩy ảnh xanh, tráo container xanh, rồi backend rơi vào vòng lặp khởi động lại vô tận — khiến cổng vào trả <strong><code>502 Bad Gateway</code> khoảng bảy phút</strong>. Trước đó, ngày <strong>03/07/2026</strong>, hai quy trình deploy tự động khi push lên <code>main</code> đua nhau làm schema CSDL đi sau ảnh mới — khiến feed trả <strong><code>500</code></strong>. Với các tác vụ AI chạy lâu, <strong>Cloudflare cắt request quá ~100–125 giây bằng lỗi <code>524</code></strong>, nên phần AI phải đi đường stream hoặc chạy nền thay vì giữ một request chờ. Và từng có một lỗi <code>Upstream stream ended without a terminal response event</code> suýt bị ghi thành "model hỏng" — mãi tới khi kiểm lại mới phát hiện nguyên nhân là TẢI (một phép đo khác đang chạy chồng); bài học nhớ đời là luôn kiểm cái gì đang chạy chồng trước khi đổ tội cho dịch vụ phía sau!</div>

<h3>3. Đọc log gateway để khoanh vùng sự cố production trong 5 phút (Quy trình Triage 4 bước)</h3>
<p>Khi chuông cảnh báo kêu lúc 2 giờ sáng, thói quen tệ nhất là SSH bừa vào container hoặc đoán mò "hay là khởi động lại Postgres thử xem?". Vì API Gateway nhìn thấy <em>mọi</em> request và ghi ra dòng JSON có cấu trúc (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-5-1-log">Bài 5.1</a>), bạn có thể chia đôi không gian nghi ngờ bốn lần liên tiếp — thu hẹp từ "web bị lỗi rồi!" xuống đúng 1 container hỏng và 1 dòng thông báo lỗi gốc trong chưa đầy 5 phút:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1 (Phút 0–1)</span><span class="lz-t">Phạm vi cháy lan (Blast Radius): Route × Mã lỗi</span><span class="lz-d">Nhóm log gateway theo <code>route</code> và <code>status</code>. <em>Mọi</em> route đều 5xx (hỏng cổng/DNS/DB chung) hay chỉ mình <code>bookings-route</code>?</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2 (Phút 1–2)</span><span class="lz-t">Tách lỗi Cổng hay Upstream (Blame Split)</span><span class="lz-d">So <code>latencies.kong</code> với <code>latencies.proxy</code> và xem <code>upstream_status</code>. <code>kong</code> cao = plugin/Redis nghẽn; <code>proxy</code> cao hoặc tròn mốc timeout = upstream.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3 (Phút 2–3)</span><span class="lz-t">Cô lập máy hỏng (Target Isolation)</span><span class="lz-d">Nhóm <code>5xx</code> theo <code>upstream_addr</code> (mảng <code>tries</code> trong log JSON Kong). Nếu <code>booking-1</code> 0% lỗi còn <code>booking-2</code> 100% lỗi ⇒ chỉ 1 container hỏng!</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4 (Phút 3–5)</span><span class="lz-t">Lần theo <code>correlation_id</code> xuống log App</span><span class="lz-d">Chép đúng 1 mã <code>correlation_id</code> (hoặc <code>trace_id</code>) bị lỗi từ log Kong, tìm thẳng trong log container nghi phạm và đối chiếu xem vừa có lượt deploy nào không.</span></div>
</div>

<p>Để ý Bước 3 cứu bạn khỏi sự hoảng loạn thế nào: nếu <code>booking-1</code> (đang chạy bản v1.4 ổn định) báo 0% lỗi còn <code>booking-2</code> (bản v1.5 vừa deploy hoặc bản canary) báo 100% <code>500</code>/<code>502</code>, bạn lập tức kết luận cơ sở dữ liệu vẫn ổn và lỗi nằm trọn trong <code>booking-2</code>! Bạn lập tức rút <code>booking-2</code> khỏi upstream (hoặc quay lui canary, học kỹ ở <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-6-2-canary">Bài 6.2</a>) để khôi phục 100% dịch vụ cho người dùng <em>trước</em> khi bình tĩnh ngồi soi Dockerfile sau.</p>
<p><strong>Lưu ý sống còn về cơ chế phục hồi trong Kong sau khi sửa xong <code>booking-2</code>:</strong> Nếu Kong loại <code>booking-2</code> bằng <strong>passive health check</strong> (kiểm tra thụ động theo lỗi của request thật), passive check <em>chỉ</em> đánh dấu target sang <code>unhealthy</code> chứ <strong>KHÔNG bao giờ</strong> tự đánh dấu <code>healthy</code> lại sau khi container đã sửa và restart xong — vì Kong đã ngừng gửi traffic thật sang nó nên passive check sẽ không bao giờ nhìn thấy phản hồi <code>200 OK</code> nào nữa! Muốn target tự quay lại vòng quay sau sự cố, bạn phải bật kèm <strong><code>healthchecks.active</code></strong> trên <code>booking-upstream</code> (để Kong định kỳ gọi dò <code>/actuator/health</code> và tự mở lại khi đạt đủ số lượt thành công). Nếu chỉ chạy passive-only, bạn buộc phải gọi Admin API <code>POST /upstreams/booking-upstream/targets/&lt;target&gt;/healthy</code> (ở chế độ DB / từng node) hoặc nạp lại cấu hình DB-less (reload config) để đặt lại trạng thái sức khoẻ.</p>

<p><strong>Nếu Bước 2 cho thấy <code>latencies.kong</code> tận 140 ms còn <code>latencies.proxy</code> chỉ 16 ms thì sao?</strong> Đúng kịch bản này sẽ xuất hiện trong Demo 3 bên dưới ở <code>rooms-route</code>! Sinh viên than mở danh sách phòng chậm, nhưng đội <code>rooms-service</code> (Node.js) khẳng định API của họ chỉ mất 12 ms. Họ nói đúng — gần 140 ms thừa ra đã bị đốt <em>ngay bên trong gateway</em> (ví dụ cụm Redis của plugin <code>rate-limiting</code> bị chậm, lời gọi kiểm tra token OIDC ở xa bị trễ, hoặc máy chủ gateway thiếu CPU). Nếu không tách sẵn <code>kong</code> và <code>proxy</code> trong log/metrics, hai đội sẽ cãi nhau cả buổi mà vẫn tìm nhầm tầng.</p>

<h3>4. Chạy thử từng bước: 3 demo cảnh báo &amp; gỡ lỗi chạy thật bằng Node.js + cấu hình Kong 3.9 OSS</h3>
<p>Giống suốt khoá học, ta tách bạch hai lớp: trước hết là <strong>ba demo Node.js chạy thật</strong> trên <code>127.0.0.1</code> (dải cổng <code>21401–21409</code>, không cần cài gói ngoài) với mọi khối kết quả <code>.out</code> chép nguyên văn từ một lần chạy trên máy soạn (macOS arm64, <strong>Node v26.8.1</strong> — số mili-giây trên máy bạn sẽ khác nhẹ); tiếp đó là trọn bộ cấu hình <strong>Kong 3.9 OSS</strong> (<code>kong.yml</code>), luật cảnh báo <code>alert-rules.yml</code> của Prometheus, câu truy vấn <code>jq</code>/LogQL và lệnh <code>curl</code> để bạn chạy trên Docker ở máy mình.</p>

<h4>Demo 1 — So sánh luật cảnh báo ngây thơ với luật chuẩn API Gateway qua 3 pha lưu lượng thật</h4>
<p>Tệp <code>chay/api-gateway-5-4-canh-bao/01-canh-bao-5xx-loc-nhieu-va-tach-nguon.mjs</code> dựng gateway mini (<code>:21401</code>) đứng trước <code>rooms-service</code> (<code>:21402</code>) và <code>booking-service</code> (<code>:21403</code>), rồi chạy bộ chấm cảnh báo qua Pha A (2 giờ sáng ít khách), Pha B (giờ cao điểm có bot ăn <code>429</code> + máy quét <code>404</code>) và Pha C (sự cố kép thật: bookings lỗi DB <code>500</code>, còn rooms sập hẳn cổng làm gateway trả <code>502</code>):</p>

<pre><code class="language-javascript"><span class="tok-comment">// Trích chay/api-gateway-5-4-canh-bao/01-canh-bao-5xx-loc-nhieu-va-tach-nguon.mjs</span>
<span class="tok-comment">// Luật chuẩn Gateway: theo từng route, đòi sàn lưu lượng (&gt;= 20 req), tách source=service vs source=kong</span>
for (const [route, r] of perRoute.entries()) {
  if (route === &#39;unmatched&#39;) continue;
  const svcRatio = r.total ? (r.s5xxService / r.total) * 100 : 0;
  const kongRatio = r.total ? (r.s5xxKong / r.total) * 100 : 0;

  if (r.total &gt;= 20 &amp;&amp; svcRatio &gt; 5) {
    smartAlerts.push(
      &#96;CRITICAL GatewayUpstreamApp5xx route=&#36;{route} source=service ratio=&#36;{svcRatio.toFixed(1)}% (&#36;{r.s5xxService}/&#36;{r.total}) -&gt; Check app/DB logs&#96;
    );
  }
  if (r.total &gt;= 20 &amp;&amp; kongRatio &gt; 5) {
    smartAlerts.push(
      &#96;CRITICAL GatewayEdge5xx route=&#36;{route} source=kong ratio=&#36;{kongRatio.toFixed(1)}% (&#36;{r.s5xxKong}/&#36;{r.total}) -&gt; Check upstream container/network&#96;
    );
  }
}</code></pre>

<p>Chạy <code>node chay/api-gateway-5-4-canh-bao/01-canh-bao-5xx-loc-nhieu-va-tach-nguon.mjs</code> — kết quả chạy thật:</p>

<div class="out">Demo 1: Gateway 5xx alerting — noise filtering &amp; blame split (Node.js mini-gateway)

=== Phase A: 02:00 AM low traffic (5 reqs, 1 transient 500 = 20%) ===
Total requests: 5 | non-200: 1 (20.0%) | 5xx: 1 (20.0%)
  route=bookings-route total=  5 4xx= 0 429= 0 5xx(service)= 1 5xx(kong)= 0
  [Naive Rule A: non-200 &gt; 5%]          -&gt; FIRING (WAKE UP!)
  [Naive Rule B: 5xx &gt; 5%, no min_req]  -&gt; FIRING (WAKE UP!)
  [Production Gateway Rules]            -&gt; OK (suppressed low-traffic noise -&gt; ticket/log only, do not page)

=== Phase B: Peak hour + bot 429 + scanner 404 (100 reqs, 0 actual 5xx) ===
Total requests: 100 | non-200: 45 (45.0%) | 5xx: 0 (0.0%)
  route=rooms-route    total= 70 4xx= 0 429=35 5xx(service)= 0 5xx(kong)= 0
  route=bookings-route total= 20 4xx= 0 429= 0 5xx(service)= 0 5xx(kong)= 0
  route=unmatched      total= 10 4xx=10 429= 0 5xx(service)= 0 5xx(kong)= 0
  [Naive Rule A: non-200 &gt; 5%]          -&gt; FIRING (WAKE UP!)
  [Naive Rule B: 5xx &gt; 5%, no min_req]  -&gt; OK
  [Production Gateway Rules]            -&gt; OK

=== Phase C: Real outage — bookings 500 (service) + rooms down 502 (kong) ===
Total requests: 50 | non-200: 50 (100.0%) | 5xx: 50 (100.0%)
  route=bookings-route total= 25 4xx= 0 429= 0 5xx(service)=25 5xx(kong)= 0
  route=rooms-route    total= 25 4xx= 0 429= 0 5xx(service)= 0 5xx(kong)=25
  [Naive Rule A: non-200 &gt; 5%]          -&gt; FIRING (WAKE UP!)
  [Naive Rule B: 5xx &gt; 5%, no min_req]  -&gt; FIRING (WAKE UP!)
  [Production Gateway Rules]            -&gt; CRITICAL GatewayUpstreamApp5xx route=bookings-route source=service ratio=100.0% (25/25) -&gt; Check app/DB logs
  [Production Gateway Rules]            -&gt; CRITICAL GatewayEdge5xx route=rooms-route source=kong ratio=100.0% (25/25) -&gt; Check upstream container/network</div>

<p>Đặt ba pha cạnh nhau mà xem: Luật ngây thơ A dựng bạn dậy oan <strong>hai lần</strong> (một lần lúc 2 giờ sáng, một lần khi bot spam bị chặn <code>429</code>). Luật ngây thơ B vẫn đánh thức bạn lúc 2 giờ sáng chỉ vì 1 request lỗi. Trong khi đó, Luật chuẩn Gateway im lặng trọn vẹn trước nhiễu và nổ ngay <strong>hai cảnh báo sắc như dao</strong> ở Pha C — chỉ thẳng ngay trên màn hình khoá điện thoại route nào lỗi app/DB (<code>source=service</code>) và route nào mất container phía sau (<code>source=kong</code>).</p>

<h4>Demo 2 — Giải phẫu Upstream Timeout: <code>504</code>, <code>499</code>, ghi dữ liệu "xác sống" và bẫy retry trên <code>POST</code></h4>
<p>Tệp <code>chay/api-gateway-5-4-canh-bao/02-upstream-timeout-499-504-va-zombie.mjs</code> đặt <code>GATEWAY_READ_TIMEOUT_MS = 280</code> trên cổng <code>21404</code> trước <code>booking-service</code> (<code>:21405</code>) và bắn liên tiếp 4 tình huống đặt phòng:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Trích chay/api-gateway-5-4-canh-bao/02-upstream-timeout-499-504-va-zombie.mjs</span>
<span class="tok-comment">// Gateway chuyển tiếp kèm read_timeout; quá giờ sẽ trả 504 với upstream_status: null</span>
const upRes = await fetch(&#96;http://&#36;{HOST}:&#36;{PORT_BOOKING}&#36;{path}&#96;, {
  method,
  headers: { &#39;x-correlation-id&#39;: corrId },
  signal: AbortSignal.timeout(GATEWAY_READ_TIMEOUT_MS),
});
<span class="tok-comment">// Trong catch(err): TimeoutError -&gt; mã 504, reason: &#39;upstream_read_timeout&#39;</span>
<span class="tok-comment">// Nhưng booking-service không huỷ việc đang làm dở nên vẫn ghi dòng vào DB!</span></code></pre>

<p>Chạy <code>node chay/api-gateway-5-4-canh-bao/02-upstream-timeout-499-504-va-zombie.mjs</code> — kết quả chạy thật:</p>

<div class="out">Demo 2: Upstream Timeout anatomy (gateway read_timeout = 280 ms)

--- Case 1: Normal fast booking (upstream 25 ms &lt; 280 ms) ---
  [gateway-log] {"corr_id":"req-case-1","method":"POST","status":201,"upstream_status":201,"attempts":1,"latencies":{"request_ms":35,"kong_ms":1,"proxy_ms":35},"reason":null}
  [client] HTTP 201 | body={"bookingId":"BK-OK-1","status":"CREATED"}

--- Case 2: Upstream slow (450 ms &gt; 280 ms) -&gt; Gateway 504 + Zombie write ---
  [gateway-log] {"corr_id":"req-case-2","method":"POST","status":504,"upstream_status":null,"attempts":1,"latencies":{"request_ms":282,"kong_ms":1,"proxy_ms":282},"reason":"upstream_read_timeout"}
  [client] HTTP 504 | body={"error":"Gateway Timeout"}
  [booking-service] ZOMBIE COMMIT! Client/gateway already gone, still wrote BK-ZOMBIE-2 (corr=req-case-2)

--- Case 3: Client impatient (client aborts at 110 ms &lt; gateway 280 ms) -&gt; 499 ---
  [client] Aborted locally: TimeoutError
  [gateway-log] {"corr_id":"req-case-3","method":"POST","status":499,"upstream_status":201,"attempts":1,"latencies":{"request_ms":223,"kong_ms":1,"proxy_ms":223},"reason":"client_closed_request"}

--- Case 4: Retry trap (retries=2 on non-idempotent POST, upstream 420 ms) ---
  [booking-service] ZOMBIE COMMIT! Client/gateway already gone, still wrote BK-DUP-4 (corr=req-case-4)
  [booking-service] ZOMBIE COMMIT! Client/gateway already gone, still wrote BK-DUP-5 (corr=req-case-4)
  [gateway-log] {"corr_id":"req-case-4","method":"POST","status":504,"upstream_status":null,"attempts":3,"latencies":{"request_ms":846,"kong_ms":1,"proxy_ms":846},"reason":"upstream_read_timeout"}
  [client] HTTP 504 | body={"error":"Gateway Timeout"}
  [booking-service] ZOMBIE COMMIT! Client/gateway already gone, still wrote BK-DUP-6 (corr=req-case-4)

=== Summary of DB records actually created in booking-service ===
Total DB rows written: 6
  -&gt; BK-OK-1 (corr=req-case-1, upstream_took=25ms)
  -&gt; BK-ZOMBIE-2 (corr=req-case-2, upstream_took=450ms)
  -&gt; BK-ABORT-3 (corr=req-case-3, upstream_took=220ms)
  -&gt; BK-DUP-4 (corr=req-case-4, upstream_took=420ms)
  -&gt; BK-DUP-5 (corr=req-case-4, upstream_took=420ms)
  -&gt; BK-DUP-6 (corr=req-case-4, upstream_took=420ms)</div>

<p>Nhìn chằm chằm vào phần tổng kết cuối cùng: <strong>chỉ 1 trong 4 vị khách nhận được mã <code>201 Created</code></strong>, vậy mà <strong>6 đơn đặt phòng đã bị ghi vào cơ sở dữ liệu</strong>! Xem kỹ từng dấu vết: Case 2 cắt đúng ngưỡng timeout (<code>proxy_ms: 282</code> so với <code>280 ms</code>) rồi vẫn đẻ ra đơn xác sống <code>BK-ZOMBIE-2</code>; Case 3 khách tự bỏ đi ở <code>110 ms</code> nên gateway ghi <code>499</code> nhưng <code>BK-ABORT-3</code> vẫn lọt vào kho; và Case 4 (mô phỏng khi retry được kích hoạt trên thao tác ghi không bất biến — chẳng hạn bật <code>non_idempotent</code> trong <code>KONG_NGINX_PROXY_PROXY_NEXT_UPSTREAM</code>, dùng nhầm <code>PUT</code> hay client tự retry) là đỉnh điểm thảm hoạ: <code>attempts: 3</code>, khách chờ <code>846 ms</code> ăn <code>504</code>, còn trong DB sinh ra <strong>3 bản ghi đặt phòng trùng</strong> <code>BK-DUP-4/5/6</code>! Đó là lý do chỉnh timeout chặt, đặt <code>retries: 0</code> làm chốt chặn phòng thủ cho service ghi và bắt buộc dùng <code>Idempotency-Key</code> phải luôn đi thành một bộ ba trên production.</p>

<h4>Demo 3 — Chạy quy trình 4 bước đọc log để khoanh vùng sự cố production hỗn hợp</h4>
<p>Tệp <code>chay/api-gateway-5-4-canh-bao/03-doc-log-khoanh-vung-su-co-production.mjs</code> mô phỏng một sự cố bán phần rất hay gặp trên LabFlow Gateway (<code>:21406</code>): <code>booking-1</code> (<code>:21407</code>, bản v1.4 khoẻ) và <code>booking-2</code> (<code>:21408</code>, bản v1.5 mới deploy luân phiên đứt socket ngang và văng lỗi lệch schema <code>500</code>), cùng <code>rooms-service</code> (<code>:21409</code>, khoẻ 12 ms) bị 4 request dính chậm plugin ngay trong nội bộ gateway:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Trích chay/api-gateway-5-4-canh-bao/03-doc-log-khoanh-vung-su-co-production.mjs</span>
<span class="tok-comment">// Bước 3 &amp; Bước 4 khoanh vùng: cô lập đúng upstream_addr hỏng, rồi bám correlation_id xuống log app</span>
for (const [name, t] of byTarget.entries()) {
  const pct = ((t.err5xx / t.total) * 100).toFixed(1);
  console.log(&#96;  target=&#36;{name.padEnd(10)} (&#36;{t.addr}) total=&#36;{String(t.total).padStart(2)} 5xx=&#36;{String(t.err5xx).padStart(2)} (&#36;{pct.padStart(5)}%) [500=&#36;{t.s500}, 502=&#36;{t.s502}]&#96;);
}
const sample502 = gwLogs.find((l) =&gt; l.status === 502);
const matchedApp = appLogs.find((a) =&gt; a.corr_id === sample502.correlation_id);</code></pre>

<p>Chạy <code>node chay/api-gateway-5-4-canh-bao/03-doc-log-khoanh-vung-su-co-production.mjs</code> — kết quả chạy thật:</p>

<div class="out">Demo 3: 4-step log triage on production incident traffic (Node.js mini-gateway)

[Step 1] Blast Radius — Requests grouped by route &amp; HTTP status:
  route=bookings-route  status=200 count=10
  route=bookings-route  status=500 count=5
  route=bookings-route  status=502 count=5
  route=rooms-route     status=200 count=12

[Step 2] Blame Split — p95 latency (kong_ms vs proxy_ms):
  route=bookings-route  kong_p95=  5ms proxy_p95= 26ms req_p95= 31ms
  route=rooms-route     kong_p95=142ms proxy_p95= 16ms req_p95=159ms

[Step 3] Target Isolation — 5xx error rate by upstream target:
  target=booking-1  (127.0.0.1:21407) total=10 5xx= 0 (  0.0%) [500=0, 502=0]
  target=booking-2  (127.0.0.1:21408) total=10 5xx=10 (100.0%) [500=5, 502=5]
  target=rooms-1    (127.0.0.1:21409) total=12 5xx= 0 (  0.0%) [500=0, 502=0]

[Step 4] Correlation Pivot — Trace 2 failing requests from Gateway log to Upstream log:
  GATEWAY: {"correlation_id":"gw-inc-002","route":"bookings-route","status":502,"upstream_status":null,"upstream_addr":"127.0.0.1:21408","target_name":"booking-2","latencies":{"request_ms":31,"kong_ms":5,"proxy_ms":25},"error_reason":"upstream_premature_close"}
  APP    : {"service":"booking-2","corr_id":"gw-inc-002","level":"FATAL","msg":"PrismaClientInitializationError: libssl/musl mismatch -&gt; worker crash"}
  GATEWAY: {"correlation_id":"gw-inc-004","route":"bookings-route","status":500,"upstream_status":500,"upstream_addr":"127.0.0.1:21408","target_name":"booking-2","latencies":{"request_ms":28,"kong_ms":4,"proxy_ms":23},"error_reason":"upstream_5xx"}
  APP    : {"service":"booking-2","corr_id":"gw-inc-004","level":"ERROR","msg":"column bookings.slot_version does not exist (schema drift)"}</div>

<p>Cả bốn bước sáng như ban ngày: Bước 1 chốt chỉ riêng <code>bookings-route</code> bị <code>5xx</code> (tỉ lệ hỏng 50%). Bước 2 bắt luôn một lỗi ẩn thứ hai: <code>rooms-route</code> có <code>kong_p95 = 142 ms</code> trong khi <code>proxy_p95 = 16 ms</code> — chứng minh độ trễ nằm bên trong cổng, không phải lỗi <code>rooms-service</code>! Bước 3 chỉ thẳng thủ phạm: <code>booking-1</code> lỗi <code>0,0%</code> còn <code>booking-2</code> chết <code>100,0%</code>. Và Bước 4 bám theo <code>gw-inc-002</code> với <code>gw-inc-004</code> xuống trúng phóc hai thông báo gốc trong <code>booking-2</code> (<code>libssl/musl mismatch</code> và <code>schema drift</code>)!</p>

<h4>Cách làm tương ứng bằng Kong 3.9 OSS + Prometheus Alertmanager + LogQL / <code>jq</code></h4>
<p><em>(Đoạn cấu hình Kong 3.9 OSS, luật Prometheus và lệnh shell dưới đây KHÔNG chạy trên máy soạn vì máy soạn không cài Docker, Kong hay Prometheus; hành vi tương đương đã chạy thật ở Demo 1–3 phía trên. Khi tự chạy bằng Docker trên máy bạn, nhớ đối chiếu tên nhãn thực tế trên <code>/metrics</code> của container <code>kong:3.9</code>.)</em></p>

<p><strong>1. Tệp <code>kong.yml</code> (DB-less) của Kong 3.9 OSS — đặt rõ timeout từng service, <code>retries: 0</code> cho service ghi, bật JSON log, Correlation ID và Prometheus:</strong></p>

<pre><code class="language-yaml">_format_version: "3.0"

upstreams:
  - name: booking-upstream
    targets:
      - target: booking-1:8080
        weight: 100
      - target: booking-2:8080
        weight: 100
    healthchecks:
      # Active health check gọi dò /actuator/health để target sau khi sửa/restart tự hồi phục về healthy
      active:
        type: http
        http_path: /actuator/health
        timeout: 2
        healthy:
          interval: 10
          successes: 2
          http_statuses: [200]
        unhealthy:
          interval: 5
          http_failures: 3
          timeouts: 3
          http_statuses: [500, 502, 503, 504]
      # Passive health check loại nhanh target hỏng theo traffic thật, nhưng đứng một mình sẽ KHÔNG tự hồi phục
      passive:
        unhealthy:
          http_failures: 3
          timeouts: 3
          http_statuses: [500, 502, 503, 504]

services:
  - name: booking-service
    host: booking-upstream
    protocol: http
    connect_timeout: 2000   # cắt sớm nếu bắt tay TCP bị treo (2 giây)
    read_timeout: 5000      # cắt upstream chậm thấp hơn nhiều so với trần CDN (5 giây)
    write_timeout: 5000
    retries: 0              # chốt chặn phòng thủ: tắt retry ở gateway cho service ghi (kể cả khi bật non_idempotent hay dùng PUT)
    routes:
      - name: bookings-route
        paths: ["/v1/bookings"]
        strip_path: false

  - name: rooms-service
    url: http://rooms-1:3001
    connect_timeout: 1500
    read_timeout: 3000
    write_timeout: 3000
    retries: 1              # chỉ an toàn khi các route của service này thuần đọc GET
    routes:
      - name: rooms-route
        paths: ["/v1/rooms"]
        methods: ["GET"]
        strip_path: false

plugins:
  - name: correlation-id
    config:
      header_name: X-Correlation-ID
      generator: uuid#counter
      echo_downstream: true
  - name: file-log
    config:
      path: /dev/stdout
  - name: prometheus
    config:
      status_code_metrics: true
      latency_metrics: true
      upstream_health_metrics: true
      per_consumer: false</code></pre>

<p><em>Lưu ý cơ chế phục hồi trên <code>booking-upstream</code>:</em> Nếu chỉ bật <code>healthchecks.passive</code> mà không có <code>healthchecks.active</code>, Kong chỉ đánh dấu target hỏng sang <code>unhealthy</code> chứ không bao giờ tự mở lại sau khi container được sửa/restart. Hãy bật kèm <code>healthchecks.active</code> (như cấu hình trên) để tự hồi phục, hoặc chủ động gọi Admin API <code>POST /upstreams/booking-upstream/targets/&lt;target&gt;/healthy</code> (hoặc reload cấu hình DB-less).</p>

<p><strong>2. Tệp <code>alert-rules.yml</code> của Prometheus — 4 luật cảnh báo ít nhiễu cho API Gateway (tách 5xx app vs. 5xx Kong, có sàn lưu lượng, báo target chết, báo độ trễ nội bộ Kong):</strong></p>

<pre><code class="language-yaml">groups:
  - name: api-gateway-slo-alerts
    rules:
      # 1. Tỉ lệ 5xx từ ứng dụng phía sau tăng theo route (kèm sàn lưu lượng &gt;= 0.2 req/s trong 5 phút)
      - alert: GatewayUpstreamApp5xxHigh
        expr: |
          (
            sum by (route, service) (rate(kong_http_requests_total{code=~"5..", source="service"}[5m]))
            /
            sum by (route, service) (rate(kong_http_requests_total[5m]))
          ) &gt; 0.05
          and
          sum by (route, service) (rate(kong_http_requests_total[5m])) &gt; 0.2
        for: 2m
        labels:
          severity: critical
          layer: upstream-app
        annotations:
          summary: "Route {{ &#36;labels.route }} upstream 5xx &gt; 5%"
          runbook: "Check upstream app/DB logs using X-Correlation-ID from Kong access log."

      # 2. Lỗi 502/503/504 do chính Kong sinh ra (upstream chết, từ chối kết nối hoặc timeout)
      - alert: GatewayEdge5xxHigh
        expr: |
          (
            sum by (route, service) (rate(kong_http_requests_total{code=~"502|503|504", source="kong"}[5m]))
            /
            sum by (route, service) (rate(kong_http_requests_total[5m]))
          ) &gt; 0.02
          and
          sum by (route, service) (rate(kong_http_requests_total[5m])) &gt; 0.2
        for: 2m
        labels:
          severity: critical
          layer: gateway-edge
        annotations:
          summary: "Route {{ &#36;labels.route }} Kong edge 502/503/504 &gt; 2%"
          runbook: "Check upstream container health, port bindings, and read_timeout hits."

      # 3. Một target trong upstream rơi vào trạng thái unhealthy hoặc lỗi DNS
      # Chỉ số kong_upstream_target_health xuất 4 chuỗi (healthy, unhealthy, dns_error, healthchecks_off) với 1=đang ở trạng thái đó, 0=không.
      # Không viết {state="healthy"} == 0 vì sẽ báo giả với mọi upstream chưa bật health check (healthchecks_off=1, healthy=0).
      - alert: GatewayUpstreamTargetDown
        expr: kong_upstream_target_health{state=~"unhealthy|dns_error"} == 1
        for: 1m
        labels:
          severity: warning
        annotations:
          summary: "Target {{ &#36;labels.target }} in {{ &#36;labels.upstream }} is {{ &#36;labels.state }}"

      # 4. Độ trễ nội bộ Kong tăng cao (nghẽn plugin/Redis/CPU ngay tại cổng)
      - alert: GatewayKongInternalLatencyHigh
        expr: |
          histogram_quantile(
            0.95,
            sum by (le, route) (rate(kong_kong_latency_ms_bucket[5m]))
          ) &gt; 50
        for: 5m
        labels:
          severity: warning
        annotations:
          summary: "Kong internal p95 latency &gt; 50 ms on {{ &#36;labels.route }}"</code></pre>

<p><strong>3. Bộ lệnh trực ca 5 phút (<code>curl</code> + <code>jq</code> + LogQL) — phân biệt ngay lỗi ở Kong hay ở chính upstream:</strong></p>

<pre><code class="language-bash"><span class="tok-comment"># Bước A: So sánh gọi qua Kong với gọi thẳng endpoint health của upstream từ mạng nội bộ</span>
<span class="tok-comment"># (Luôn đặt API key mẫu vào biến shell thay vì gõ thẳng vào dòng curl)</span>
KEY_PRO=key-pro-01
curl -i -H "x-api-key: $KEY_PRO" http://127.0.0.1:8000/v1/bookings
<span class="tok-comment"># Khi booking-2 lỗi, bạn sẽ thấy: HTTP/1.1 502 Bad Gateway hoặc 500 kèm header X-Correlation-ID</span>

<span class="tok-comment"># Chỉ chạy từ trong mạng Docker/VPS nội bộ (tuyệt đối không mở cổng này ra Internet):</span>
curl -i http://127.0.0.1:8080/actuator/health

<span class="tok-comment"># Bước B: Khoanh vùng 4 bước trực tiếp trên JSON stdout log của Kong bằng jq</span>
<span class="tok-comment"># Dùng -Rr + fromjson? để bỏ qua an toàn các dòng chữ thường (stderr/startup của Nginx/Kong) thay vì làm jq văng lỗi parse.</span>
<span class="tok-comment"># Mẹo: đặt KONG_PROXY_ACCESS_LOG=off khi cấu hình file-log ra /dev/stdout để tránh in trùng access log chữ thường mặc định.</span>
docker logs --since 10m labflow-kong 2&gt;&amp;1 | jq -Rr &#39;fromjson? | select(.response.status? &gt;= 500) | [.route.name, .response.status, .upstream_status, (.tries[-1].ip // "none"), .latencies.kong, .latencies.proxy, .request.headers["x-correlation-id"]] | @tsv&#39; | head -n 20

<span class="tok-comment"># Bước C: Câu truy vấn LogQL tương đương trên Grafana Loki — trích nhãn JSON tường minh trước khi sum by</span>
<span class="tok-comment"># (Chỉ viết "| json" sẽ làm phẳng .route.name thành route_name và không tự sinh nhãn status hay upstream_ip)</span>
<span class="tok-comment"># sum by (route, status, upstream_ip) (count_over_time({app="kong"} | json route="route.name", status="response.status", upstream_ip="tries[0].ip" | status &gt;= 500 [5m]))</span></code></pre>

<p><em>Khi bạn tự chạy các lệnh này với container <code>kong:3.9</code> đang sống trên máy, Kong sẽ trả về <code>502</code>/<code>504</code> kèm header <code>X-Correlation-ID</code>. Bộ lọc <code>jq -Rr &#39;fromjson? | ...&#39;</code> bỏ qua an toàn các dòng chữ thường của Nginx/Kong (nhớ tắt <code>KONG_PROXY_ACCESS_LOG=off</code> khi xuất <code>file-log</code> ra <code>/dev/stdout</code> để tránh trùng dòng access log) rồi in ra bảng gọn theo cột gồm tên route, mã lỗi, <code>upstream_status</code>, địa chỉ IP target cuối trong mảng <code>tries</code>, độ trễ <code>kong</code> vs. <code>proxy</code> và mã tương quan để dán thẳng vào ô tìm log backend. Ở Loki, việc ánh xạ tường minh <code>route="route.name"</code>, <code>status="response.status"</code> và <code>upstream_ip="tries[0].ip"</code> ngay trong <code>| json</code> giúp <code>sum by</code> gom đúng nhãn thay vì ra nhóm rỗng.</em></p>

<h3>5. Góc kẻ xấu, sự cố thật và bảo vệ hệ thống cảnh báo</h3>
<p>Cảnh báo và timeout không chỉ để chống lỗi vô tình — kẻ tấn công còn chủ động nhắm vào cấu hình timeout lỏng và kênh báo động ồn ào:</p>
<div class="callout danger">
  <p><strong>Hai đòn tấn công thực tế nhắm vào timeout và hệ thống cảnh báo của Gateway:</strong></p>
  <ul>
    <li><strong>Cạn kiệt hồ kết nối qua endpoint chậm (OWASP API4:2023 — Unrestricted Resource Consumption / Tiêu thụ tài nguyên không giới hạn):</strong> Nếu một endpoint nặng (như <code>GET /v1/reports/export</code>) giữ nguyên <code>read_timeout: 60000 ms</code> mặc định của Kong mà không có rate limit hay giới hạn đồng thời, kẻ xấu chỉ cần mở vài trăm kết nối chậm vào đúng route đó. Mọi kết nối worker của Kong (hoặc luồng Spring Boot) bị ghim chặt suốt 60 giây chờ phản hồi — làm các route nhanh chẳng liên quan gì như <code>/v1/rooms</code> cũng chết đói và văng <code>503</code>/<code>504</code> theo!</li>
    <li><strong>Tung hoả mù bằng bão cảnh báo (Alert-Fatigue Smoke Screening):</strong> Kẻ tấn công biết nhiều đội viết luật cảnh báo thô đẩy thẳng <code>404</code>, <code>401</code> hay <code>5xx</code> không gom nhóm vào Slack/PagerDuty. Chúng cố tình xả hàng nghìn request rác để làm nổ bão tin nhắn, chôn vùi cảnh báo khai thác thật giữa hàng trăm thông báo giả khiến kỹ sư bực mình tắt tiếng kênh trực ca!</li>
  </ul>
</div>

<p><strong>Bài học từ sự cố thật:</strong> Nhớ lại sự cố <strong>Meta/Facebook ngày 04/10/2021</strong> (bài phân tích chính thức trên <code>engineering.fb.com</code>): một lệnh bảo trì cắt kết nối mạng xương sống làm DNS tự rút quảng bá BGP, kéo theo chính các công cụ nội bộ mà kỹ sư cần dùng để sửa lỗi cũng mất đường vào. Cái bẫy kiến trúc y hệt xảy ra với cảnh báo API Gateway: nếu Alertmanager webhook hay Grafana đặt <em>phía sau đúng chiếc Kong hoặc đúng một con VPS duy nhất</em> vừa sập, bạn sẽ không bao giờ nhận được tin báo! Hãy luôn dựng thêm một <strong>đầu dò giả lập ngoài băng (out-of-band synthetic probe)</strong> đứng bên ngoài VPS gọi kiểm tra cổng công khai định kỳ, và tách kênh gửi thông báo độc lập khỏi gateway ứng dụng.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy 3 — đặt hệ thống theo dõi duy nhất ngay sau chiếc gateway nó đang canh, và quên đo <code>kong_kong_latency_ms</code>.</strong> Nếu con VPS duy nhất của bạn chết hẳn hoặc một cấu hình sai làm đứt đường toàn bộ cổng (xem thêm <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-8-1-diem-chet">Bài 8.1</a>), Prometheus nằm bên trong có thể không gửi nổi cảnh báo ra ngoài — tới lúc người dùng nhắn Facebook/Discord báo web sập bạn mới hay! Luôn kết hợp Prometheus nội bộ với một công cụ kiểm tra sức khoẻ từ bên ngoài, và luôn cảnh báo <code>kong_kong_latency_ms</code> tách biệt khỏi <code>kong_upstream_latency_ms</code> để một cụm Redis hay plugin Lua chậm không bao giờ đội lốt thành "backend chậm".</p></div>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Siết timeout từng route &amp; tắt retry ghi</div><div class="lz-nsub">Ghi đè mặc định 60 giây <code>read_timeout</code> của Kong xuống đúng nhu cầu từng route (2–10 giây), ngắn hơn trần CDN, giữ tắt <code>non_idempotent</code>, và ghép <code>retries: 0</code> trên service ghi cùng <code>Idempotency-Key</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Luật cảnh báo ít nhiễu, tách rõ nguồn</div><div class="lz-nsub">Báo khẩn theo từng route khi <code>5xx</code> vượt ngưỡng kèm sàn lưu lượng và <code>for: 2m</code>, tách <code>source="kong"</code> với <code>source="service"</code>, đẩy <code>429</code>/<code>404</code> sang kênh nhẹ.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Đầu dò ngoài băng (Out-of-Band Probe)</div><div class="lz-nsub">Định kỳ mỗi phút gọi thử một route công khai từ bên ngoài VPS/gateway để dù cổng chết hẳn hay DNS lỗi, chuông vẫn kêu.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Mỗi cảnh báo gắn một Runbook 5 phút</div><div class="lz-nsub">Gắn sẵn câu lệnh LogQL/<code>jq</code>, bước kiểm tra sức khoẻ và tiêu chí quay lui ngay trong nội dung cảnh báo để kể cả thực tập sinh trực đêm cũng khoanh vùng an toàn.</div></div></div>
</div>

<h3>Ở công ty làm thế nào</h3>
<ul>
  <li><strong>Luật cảnh báo nằm trong Git ngay cạnh <code>kong.yml</code>:</strong> Y hệt cấu hình khai báo gateway (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-1-3-khai-bao">Bài 1.3</a>), tệp <code>alert-rules.yml</code> của Prometheus và dashboard Grafana được quản lý trong Git, có người review trên Pull Request và chạy kiểm cú pháp tự động trên CI (<code>promtool check rules</code>) trước khi đẩy lên staging và production.</li>
  <li><strong>Không có Runbook thì không được gắn chuông đánh thức:</strong> Các đội SRE trưởng thành giữ luật sắt: không cảnh báo nào được phép gọi điện đánh thức kỹ sư nếu thiếu đường dẫn tới sổ tay xử lý (runbook) nêu rõ (a) người dùng đang bị ảnh hưởng gì, (b) 3–4 lệnh chỉ đọc để kiểm phạm vi cháy lan, và (c) thao tác giảm nhẹ an toàn (rút target, quay lui bản deploy, hoặc tắt cờ tính năng). Bạn sẽ học kỹ quy trình trực ca và ứng cứu sự cố ở khoá <a href="/courses/incident-response">Incident Response &amp; SRE On-call</a> (sẽ học kỹ khi khoá mở đầy đủ).</li>
  <li><strong>Khoá kín Admin API, Prometheus và Alertmanager khỏi Internet:</strong> Giữ Admin API của Kong (<code>127.0.0.1:8001</code>), Status API, Prometheus và Alertmanager trong mạng riêng VPC/VPN (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-8-3-bao-mat-admin">Bài 8.3</a>) để không ai ngoài Internet có thể tắt cảnh báo (silence) hay soi sơ đồ nội bộ.</li>
  <li><strong>Tiêu chí quay lui canary viết sẵn bằng số:</strong> Khi phát hành canary (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-6-2-canary">Bài 6.2</a>), đội thống nhất trước điều kiện quay lui rõ ràng — ví dụ <em>"nếu tỉ lệ 5xx của nhánh canary vượt 1% hoặc p95 upstream tăng gấp đôi nền trong 2 phút, lập tức chuyển trọng số về 0%"</em> — luôn cứu người dùng trước rồi mới đào sâu sửa lỗi sau.</li>
  <li><strong>Rà soát vệ sinh cảnh báo hằng tuần:</strong> Mỗi tuần đội đếm lại số lượt chuông reo và số lần báo giả. Luật nào ồn lập tức được chỉnh lại sàn lưu lượng/thời gian giữ hoặc hạ cấp xuống tạo ticket để kỹ sư trực ca luôn tin tưởng mỗi tiếng chuông.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>[Intern / Fresher] "Dashboard API Gateway bỗng tăng vọt lỗi <code>502</code> và <code>504</code>. Hai mã này khác nhau ở đâu, và em kiểm tra gì đầu tiên?"</strong>
    <p><em>Câu trả lời mẫu:</em> <code>502 Bad Gateway</code> nghĩa là gateway không nhận được phản hồi hợp lệ từ upstream — thường do container phía sau chết (<code>Connection refused</code>), sập ngang giữa chừng (<code>premature close</code>), hoặc không còn target khoẻ. <code>504 Gateway Timeout</code> nghĩa là upstream đã nhận kết nối TCP nhưng xử lý quá <code>read_timeout</code> của gateway (kẹt khoá DB, SQL chậm, API ngoài treo). Đầu tiên em kiểm xem lỗi xảy ra trên một route hay toàn bộ gateway, nhìn <code>upstream_addr</code> để biết 1 bản sao hay cả cụm hỏng, và đối chiếu bản deploy gần nhất cùng trạng thái restart của container.</p>
    <p><em>Câu hỏi đào sâu "vì sao":</em> "Vì sao một request bị trả <code>504</code> vẫn có thể ghi thành công dữ liệu vào cơ sở dữ liệu?"</p>
    <p><em>Lỗi trả lời hay gặp:</em> Đánh đồng "502 và 504 đều là server sập" hoặc trả lời vội "tăng timeout lên 120 giây" mà chưa tìm nguyên nhân vì sao upstream chậm.</p>
  </li>
  <li><strong>[1–2 năm] "Lúc 3 giờ sáng, luật <code>5xx_rate &gt; 5%</code> dựng bạn dậy vì 1 trong 4 request bị lỗi. Tới trưa, một con bot ăn 40% mã <code>429</code> lại đánh thức bạn lần nữa. Bạn sửa luật cảnh báo gateway thế nào?"</strong>
    <p><em>Câu trả lời mẫu:</em> Thứ nhất, tách hẳn <code>4xx</code> và <code>429</code> khỏi cảnh báo khẩn về tính sẵn sàng — <code>429</code> chứng tỏ bộ giới hạn lượt gọi đang hoạt động đúng (chỉ theo dõi ở kênh cảnh báo nhẹ/bảo mật). Thứ hai, thêm sàn lưu lượng tối thiểu (request/s hoặc tổng số lỗi tối thiểu trong cửa sổ đo) cùng khoảng giữ <code>for: 2m</code> để lỗi lẻ tẻ lúc vắng khách không đánh thức trực ca. Thứ ba, tách cảnh báo theo từng <code>route</code> và theo <code>source</code> (<code>kong</code> vs. <code>service</code>) để người trực biết ngay nên mở runbook nào.</p>
    <p><em>Câu hỏi đào sâu "vì sao":</em> "Nếu thêm sàn lưu lượng tối thiểu, làm sao bạn phát hiện hệ thống sập hoàn toàn khi lưu lượng tụt về 0?"</p>
    <p><em>Lỗi trả lời hay gặp:</em> Chỉ tăng ngưỡng phần trăm từ 5% lên 20% — làm che mất sự cố thật vào ban ngày trong khi 1/4 request lỗi (25%) lúc 3 giờ sáng vẫn báo giả như cũ!</p>
  </li>
  <li><strong>[2–3 năm] "Người dùng báo <code>POST /v1/bookings</code> bị <code>504</code>, nhưng một số người lại xuất hiện tận 3 đơn đặt phòng trùng. API Gateway và cấu hình retry có thể gây ra chuyện này thế nào, và phòng bằng cách nào?"</strong>
    <p><em>Câu trả lời mẫu:</em> Khi Kong cắt <code>read_timeout</code> trả <code>504</code>, nó chỉ đóng socket chứ không dừng giao dịch đang chạy bên trong upstream, tạo ra "zombie commit". Điểm kỹ thuật quan trọng: Kong dùng <code>proxy_next_upstream</code> của Nginx nên mặc định <strong>không</strong> tự retry <code>POST</code>/<code>PATCH</code> ngay cả khi <code>retries: 5</code>. Do đó đơn trùng khi gặp <code>504</code> xảy ra do một trong ba nguyên nhân: người vận hành tự thêm cờ <code>non_idempotent</code> vào <code>KONG_NGINX_PROXY_PROXY_NEXT_UPSTREAM</code> (làm Kong tự retry <code>POST</code> bị timeout), route ghi dùng nhầm <code>PUT</code> (Nginx <em>có</em> tự retry mặc định) nhưng backend chưa thật sự bất biến, hoặc SDK/client bấm thử lại sau <code>504</code> trong lúc mỗi lượt cũ vẫn âm thầm ghi xuống DB. Cách phòng thủ nhiều lớp: giữ tắt <code>non_idempotent</code>, đặt <code>retries: 0</code> làm chốt chặn phòng thủ cho service ghi ở gateway, xếp chuỗi timeout giảm dần từ ngoài vào trong (CDN &gt; Gateway &gt; App &gt; <code>statement_timeout</code> DB), và bắt buộc dùng <strong><code>Idempotency-Key</code></strong> cho API đặt phòng/thanh toán.</p>
    <p><em>Câu hỏi đào sâu "vì sao":</em> "Chuyện gì xảy ra nếu timeout của client ngắn hơn <code>read_timeout</code> của gateway?"</p>
    <p><em>Lỗi trả lời hay gặp:</em> Chỉ đổ lỗi cho frontend bấm đúp nút — hoặc khẳng định Kong tự retry <code>POST</code> mặc định mà không nắm rõ cơ chế <code>proxy_next_upstream</code> và cờ <code>non_idempotent</code> của Nginx.</p>
  </li>
  <li><strong>[Senior 3+ năm] "Hãy kể quy trình 5 phút đầu tiên của bạn khi có cảnh báo độ trễ và 5xx tăng trên một API Gateway đứng sau CDN với nhiều microservice."</strong>
    <p><em>Câu trả lời mẫu:</em> Tôi bám chặt phễu khoanh vùng chỉ đọc trước khi đụng vào production: (1) đo phạm vi cháy lan (toàn bộ route hay 1 route, toàn bộ node gateway hay 1 node, vừa có deploy nào không); (2) tách lỗi bằng bộ 3 độ trễ của gateway (<code>kong_latency</code> vs. <code>upstream_latency</code>), trường <code>upstream_status</code> (null/502/504 vs. 500) và kiểm thêm tỉ lệ <code>499</code>/CDN <code>524</code>; (3) cô lập target qua <code>upstream_addr</code> và <code>kong_upstream_target_health</code> xem có thể rút ngay 1 bản sao lỗi không; (4) lấy 1 <code>correlation_id</code>/<code>trace_id</code> lỗi lần thẳng sang log/trace của service nghi phạm để chốt nguyên nhân gốc. Nếu rõ ràng do 1 target hỏng hoặc bản deploy mới, ưu tiên giảm nhẹ trước (rút target / quay lui canary) rồi mới phân tích sâu sau.</p>
    <p><em>Câu hỏi đào sâu "vì sao":</em> "Làm sao đảm bảo hệ thống cảnh báo vẫn kêu được nếu chính chiếc gateway hoặc mạng VPC chứa nó sập hoàn toàn?"</p>
    <p><em>Lỗi trả lời hay gặp:</em> Lao ngay vào khởi động lại cơ sở dữ liệu hoặc mở đại log một ứng dụng ngẫu nhiên trước khi kiểm phạm vi cháy lan và tách độ trễ cổng với độ trễ upstream.</p>
  </li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
  <p>Đóng vai kỹ sư trực ca và tự tay chạy cả ba script trong <code>chay/api-gateway-5-4-canh-bao/</code> trên máy bạn (Node 22+), rồi chỉnh thử hai tình huống sự cố thực tế:</p>
  <ol>
    <li>Chạy <code>node chay/api-gateway-5-4-canh-bao/01-canh-bao-5xx-loc-nhieu-va-tach-nguon.mjs</code>. Đối chiếu output để thấy Pha A chặn báo giả 1/5 lúc 2 giờ sáng, Pha B vẫn <code>OK</code> dù 45% mã khác 200, và Pha C bắn đúng cả <code>GatewayUpstreamApp5xx</code> (<code>source=service</code>) lẫn <code>GatewayEdge5xx</code> (<code>source=kong</code>).</li>
    <li>Mở <code>02-upstream-timeout-499-504-va-zombie.mjs</code>, chạy lần đầu để tận mắt thấy 6 dòng DB bị ghi (gồm 3 dòng trùng <code>BK-DUP-4/5/6</code>). Sau đó sửa Case 4: đổi header <code>&#39;x-gw-retries&#39;: &#39;2&#39;</code> thành <code>&#39;0&#39;</code> VÀ hạ <code>delay=420</code> xuống <code>delay=150</code> (mô phỏng tối ưu truy vấn chậm + tắt retry khi ghi). Chạy lại và xác nhận tổng dòng DB giảm từ <code>6</code> xuống <code>4</code> và Case 4 trả <code>HTTP 201</code> trong ~155 ms.</li>
    <li>Chạy <code>node chay/api-gateway-5-4-canh-bao/03-doc-log-khoanh-vung-su-co-production.mjs</code> rồi đọc đủ 4 bước. Tiếp đó sửa <code>booking2</code> cho trễ <code>500 ms</code> (vượt ngưỡng timeout <code>400 ms</code> của gateway) thay vì trả <code>500</code>, chạy lại và xác nhận Bước 1 xuất hiện <code>status=504</code> còn Bước 4 ghi <code>error_reason: "upstream_read_timeout"</code> với <code>proxy_ms</code> sát mốc <code>400</code>.</li>
    <li>Viết một bản Runbook mini 4 dòng cho dự án <strong>LabFlow</strong> (hoặc đề tài cuối khoá bạn chọn) ghi rõ: (a) ngưỡng <code>read_timeout</code> chọn cho <code>POST /v1/bookings</code> vs. <code>GET /v1/rooms</code>, (b) vì sao đặt <code>retries: 0</code> cho bookings, và (c) câu lệnh <code>jq</code> đầu tiên bạn sẽ chạy khi 502 tăng vọt.</li>
  </ol>
  <p><strong>Đạt khi:</strong> Cả 3 script chạy sạch với mã thoát 0 trên máy bạn, bản sửa Demo 2 chứng minh Case 4 hết tạo bản ghi trùng (<code>attempts: 1</code>, <code>HTTP 201</code>), bản sửa Demo 3 bắt được <code>status=504</code> kèm <code>upstream_read_timeout</code> trên đúng riêng <code>booking-2</code>, và bản Runbook mini 4 dòng của LabFlow đã lưu sẵn trong ghi chú để dùng ngay ở <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-5-5-lab">Lab 5</a>.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Alert Fatigue (Mệt mỏi vì cảnh báo)</span><span class="v">Tình trạng kiệt sức và chai lì khi chuông báo giả kêu liên tục, khiến kỹ sư bỏ qua hoặc tắt tiếng cả những cảnh báo sự cố thật.</span></div>
  <div class="kv"><span class="k">Traffic Floor (Sàn lưu lượng)</span><span class="v">Ngưỡng số request hoặc tốc độ tối thiểu trong luật cảnh báo để tránh 1 lỗi lẻ lúc vắng khách (vd 1/5 = 20%) kích hoạt báo động khẩn.</span></div>
  <div class="kv"><span class="k">Upstream Timeout — 504 (Hết giờ chờ dịch vụ sau)</span><span class="v">Mã lỗi HTTP 504 do gateway sinh ra khi upstream đã nhận TCP nhưng không kịp trả dữ liệu trong mốc <code>read_timeout</code>.</span></div>
  <div class="kv"><span class="k">Client Closed Request — 499 (Khách tự ngắt kết nối)</span><span class="v">Mã log đặc thù của Nginx/Kong báo trình duyệt, app hoặc CDN đã tự đóng kết nối trước khi gateway kịp gửi xong phản hồi.</span></div>
  <div class="kv"><span class="k">Zombie Request (Request xác sống)</span><span class="v">Tác vụ ở service phía sau vẫn tiếp tục chạy và ghi dữ liệu xuống DB dù gateway hoặc người dùng đã hết giờ chờ và ngắt kết nối.</span></div>
  <div class="kv"><span class="k">Blast Radius (Phạm vi cháy lan)</span><span class="v">Độ rộng ảnh hưởng của sự cố: hỏng toàn bộ các route và node gateway hay chỉ khu trú ở một route hoặc một target duy nhất.</span></div>
  <div class="kv"><span class="k">Out-of-Band Monitoring (Giám sát ngoài băng)</span><span class="v">Đầu dò và kênh báo động đặt độc lập bên ngoài gateway/VPS mà nó theo dõi, giúp sự cố sập mạng không làm câm luôn tiếng chuông của chính nó.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Chỉ đánh thức người trực ca vì lỗi <code>5xx</code> thật theo từng route kèm sàn lưu lượng tối thiểu và khoảng giữ <code>for:</code>; tuyệt đối không trộn <code>404</code> hay <code>429</code> vào cảnh báo khẩn về tính sẵn sàng.</li>
  <li>Tách cảnh báo <code>5xx</code> ở cổng thành <code>source="service"</code> (<code>500</code> lỗi app/DB) và <code>source="kong"</code> (<code>502</code>/<code>503</code>/<code>504</code> chết container/đứt mạng/timeout) để mở đúng runbook trong vài giây.</li>
  <li>Ngưỡng timeout phải giảm dần nghiêm ngặt từ ngoài vào trong (CDN &gt; Gateway &gt; Microservice &gt; DB) — nếu đảo ngược, tầng ngoài sẽ cắt bằng <code>524</code>/<code>499</code> trong khi biểu đồ <code>5xx</code> của Kong vẫn giả vờ xanh.</li>
  <li>Một lỗi <code>504</code> ở gateway chỉ đóng socket chứ không dừng giao dịch đang chạy ở upstream (zombie request); tuy Kong mặc định không retry <code>POST</code> nếu chưa thêm <code>non_idempotent</code> vào <code>KONG_NGINX_PROXY_PROXY_NEXT_UPSTREAM</code>, đơn trùng vẫn xảy ra khi bật <code>non_idempotent</code>, dùng nhầm <code>PUT</code> hoặc client retry sau <code>504</code> — vì vậy luôn kết hợp <code>retries: 0</code> (chốt chặn phòng thủ cho service ghi) cùng <code>Idempotency-Key</code>.</li>
  <li>Khoanh vùng mọi sự cố production trong 5 phút bằng phễu 4 bước trên log gateway: (1) Phạm vi <code>route × status</code>, (2) Tách <code>kong_ms</code> vs. <code>proxy_ms</code>, (3) Cô lập theo <code>upstream_addr</code>, và (4) Bám <code>correlation_id</code> sang log ứng dụng.</li>
  <li>Chống cạn kết nối qua endpoint chậm bằng cách siết <code>read_timeout</code> từng route, và luôn ghép Prometheus nội bộ với đầu dò ngoài băng để không bao giờ bị mù khi chính gateway sập.</li>
</ul>

<a class="link-card" href="https://developer.konghq.com/gateway/" target="_blank" rel="noopener">
  <span class="lc-ico">🦍</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Kong Gateway</span><span class="lc-sub">Tra cứu cấu hình timeout trên Service (connect/read/write_timeout, retries), active/passive health check và các plugin quan sát.</span></span>
</a>
<a class="link-card" href="https://developer.konghq.com/gateway/configuration/" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">Kong Gateway Configuration Reference</span><span class="lc-sub">Đối chiếu tham số tệp khai báo, đường dẫn log, cổng Status API và biến môi trường trên Kong 3.x.</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/HTTP" target="_blank" rel="noopener">
  <span class="lc-ico">🌐</span>
  <span class="lc-body"><span class="lc-title">MDN Web Docs — Tài liệu chuẩn HTTP</span><span class="lc-sub">Định nghĩa chuẩn mực cho các mã lỗi 500, 502, 503, 504, 429 và cơ chế kết nối HTTP.</span></span>
</a>
<a class="link-card" href="https://api-security.owasp.org/editions/2023/en/0x11-t10" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">OWASP API Security Top 10 (2023)</span><span class="lc-sub">Tài liệu chuẩn về API4:2023 Unrestricted Resource Consumption (lợi dụng timeout/endpoint chậm) và API8:2023 Security Misconfiguration.</span></span>
</a>
<a class="link-card" href="https://engineering.fb.com/2021/10/05/networking-traffic/outage-details/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Meta Engineering — Chi tiết sự cố ngày 04/10/2021</span><span class="lc-sub">Bài phân tích chính thức minh hoạ vì sao lỗi cấu hình biên/mạng có thể cắt luôn công cụ nội bộ và tầm quan trọng của giám sát ngoài băng.</span></span>
</a>
</div>
`,
    },
    {
      title: "5.5 — 🧪 Lab 5 & Milestone 5: Logs, Prometheus metrics, OpenTelemetry tracing & alerting|||5.5 — 🧪 Lab 5 & Mốc dự án 5: Log, chỉ số Prometheus, lần vết OTel & cảnh báo",
      slug: "api-gateway-5-5-lab",
      type: "EXERCISE",
      isFreePreview: true,
      description: "Bài lab tổng hợp Chương 5: tự tay vá 9 lỗi quan sát thật trên cổng ShuttleFlow (log JSON tách 3 khúc độ trễ, đẩy bất đồng bộ, che bí mật & chống CRLF; khoá /metrics nội bộ, 3 histogram RED & chặn nổ lực lượng nhãn; Root Span tại biên, echo Correlation ID, nối liền trace 3 span & lấy mẫu chống ngập; cảnh báo 5xx có sàn lưu lượng, timeout 504 retries: 0 & phễu khoanh vùng 4 bước) đạt 10/10, kiểm định bằng curl thật, đối chiếu Kong 3.9 DB-less và hoàn thành Mốc dự án 5.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 5 · Lesson 5.5 · Lab 5 &amp; Milestone 5</span>
<h2>Make your API Gateway observable end-to-end — fixing 9 real Chapter 5 logging, metrics, tracing, and alerting defects</h2>
<p class="lead">Access logs, Prometheus metrics, OpenTelemetry traces, and <code>5xx</code> alerts sound routine in architecture reviews — until a slow log collector drags every API call past 270 ms, raw Bearer tokens and CRLF line breaks leak into central logs, a bot scan explodes Prometheus cardinality and exposes <code>/metrics</code> on the public port, a forged <code>traceparent</code> flag forces 100% trace sampling while a broken hop splits traces in half, or a naive alert wakes you at 2 AM for a single error while a retried <code>POST</code> silently triples database writes. In this Chapter 5 lab, you diagnose and patch all 9 observability defects on a live Node.js gateway, verify every signal with real <code>curl</code> probes, map the entire stack to Kong OSS <code>kong:3.9</code> DB-less + Prometheus + Alertmanager + OTel Collector, and ship Milestone 5.</p>

<div class="callout ok"><p>↪ Already covered in foundation courses: HTTP status codes and Nginx access/error logs (<a href="/courses/log-tu-a-den-z/learn?lessonSlug=log-10-1-ma-trang-thai">Logs 10.1</a>, <a href="/courses/log-tu-a-den-z/learn?lessonSlug=log-10-2-nginx-access-error">Logs 10.2</a>, <a href="/courses/log-tu-a-den-z/learn?lessonSlug=log-13-3-cdn-proxy">Logs 13.3</a>), centralized Loki/ELK stacks, log alerting, log rotation, and secret hygiene (<a href="/courses/log-tu-a-den-z/learn?lessonSlug=log-15-1-vi-sao-tap-trung">Logs 15.1</a>, <a href="/courses/log-tu-a-den-z/learn?lessonSlug=log-15-2-loki-grafana">Logs 15.2</a>, <a href="/courses/log-tu-a-den-z/learn?lessonSlug=log-15-3-elk">Logs 15.3</a>, <a href="/courses/log-tu-a-den-z/learn?lessonSlug=log-15-5-canh-bao">Logs 15.5</a>, <a href="/courses/log-tu-a-den-z/learn?lessonSlug=log-16-3-khong-log-bi-mat">Logs 16.3</a>, <a href="/courses/observability-monitoring/learn?lessonSlug=obs-2-2-xoay-vong">Observability 2.2</a>), Prometheus metric types, histograms, and cardinality limits (<a href="/courses/observability-monitoring/learn?lessonSlug=obs-4-1-bon-loai-chi-so">Observability 4.1</a>, <a href="/courses/observability-monitoring/learn?lessonSlug=obs-4-2-trung-binh-noi-doi">4.2</a>, <a href="/courses/observability-monitoring/learn?lessonSlug=obs-4-3-histogram">4.3</a>, <a href="/courses/observability-monitoring/learn?lessonSlug=obs-4-4-luc-luong-nhan">4.4</a>, <a href="/courses/observability-monitoring/learn?lessonSlug=obs-4-5-thu-thap-cai-gi">4.5</a>, <a href="/courses/nodejs/learn?lessonSlug=nodejs-15-4-metrics-prometheus">Node.js 15.4</a>), W3C Trace Context, spans, sampling, and waterfalls (<a href="/courses/observability-monitoring/learn?lessonSlug=obs-3-3-qua-ranh-gioi">Observability 3.3</a>, <a href="/courses/observability-monitoring/learn?lessonSlug=obs-3-4-trace-context">3.4</a>, <a href="/courses/observability-monitoring/learn?lessonSlug=obs-6-1-span-la-gi">6.1</a>, <a href="/courses/observability-monitoring/learn?lessonSlug=obs-6-3-lay-mau">6.3</a>, <a href="/courses/observability-monitoring/learn?lessonSlug=obs-6-4-doc-bieu-do-thac">6.4</a>), Nginx timeouts (<a href="/courses/nginx/learn?lessonSlug=nginx-3-4-timeout">Nginx 3.4</a>), and general alerting &amp; debugging discipline (<a href="/courses/observability-monitoring/learn?lessonSlug=obs-9-1-loi-hua-danh-thuc">Observability 9.1</a>, <a href="/courses/observability-monitoring/learn?lessonSlug=obs-9-2-nguong-suy-ra">9.2</a>, <a href="/courses/observability-monitoring/learn?lessonSlug=obs-9-4-met-moi-va-truc-ca">9.4</a>, <a href="/courses/observability-monitoring/learn?lessonSlug=obs-11-1-nam-phut-dau">11.1</a>, <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-6-1-phan-tang">Debugging 6.1</a>, <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-6-4-tuong-quan">6.4</a>, <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-10-1-nguyen-tac">10.1</a>, <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-10-4-tu-canh-bao">10.4</a>).</p></div>
<p><em>Looking ahead:</em> you will explore Kubernetes-native observability and full SRE on-call workflows later in <a href="/courses/kubernetes/learn?lessonSlug=k8s-9-2-log-metrics">Kubernetes 9.2</a> and <a href="/courses/incident-response">Incident Response</a>.</p>

<p><strong>Synthesizing all four Chapter 5 lessons:</strong> this lab connects every pillar of front-door observability into one working gateway — structured JSON access logs splitting <code>latencies.request</code>, <code>latencies.kong</code>, and <code>latencies.proxy</code> with <code>upstream_status: null</code> on early rejections, asynchronous batched <code>http-log</code> export with a bounded RAM queue, and case-insensitive secret redaction + SHA-256 fingerprints + JSON CRLF escaping (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-5-1-log">Lesson 5.1</a>); Prometheus RED metrics separating <code>kong_request_latency_ms</code>, <code>kong_kong_latency_ms</code>, and <code>kong_upstream_latency_ms</code> histograms per route template, splitting gateway vs. upstream errors via the <code>source</code> label (simplified as <code>source="kong"</code> vs. <code>source="service"</code> in our Node.js lab; real Kong 3.9 emits <code>source="exit"</code>, <code>source="error"</code>, and <code>source="service"</code>), locking <code>/metrics</code> onto an internal status port, and capping label cardinality against bot scans (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-5-2-metrics">Lesson 5.2</a>); opening the Root Span at the Public Edge (rejecting forged client <code>traceparent</code> and <code>X-Correlation-ID</code>), echoing <code>X-Correlation-ID</code> back to clients, propagating W3C <code>traceparent</code> seamlessly through <code>parcel-spring &rarr; notify-node</code>, and enforcing deterministic edge sampling + async OTel span queues (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-5-3-tracing">Lesson 5.3</a>); plus noise-free <code>5xx</code> alerting with a minimum traffic floor, <code>retries: 0</code> on non-idempotent <code>POST</code> writes returning clean <code>504</code>, and a 4-step Triage funnel isolating one sick replica in seconds (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-5-4-canh-bao">Lesson 5.4</a>).</p>

<h3>Context &amp; real-world ticket (OJT ticket GW-505)</h3>
<p>Picture your sixth week of OJT on a backend platform team. The campus operations group just launched <strong>ShuttleFlow — Campus Shuttle &amp; Parcel Delivery Gateway</strong>, one front door sitting in front of three backend components: two load-balanced Node.js replicas (<strong><code>shuttle-a</code></strong> on <code>:21422</code> and <strong><code>shuttle-b</code></strong> on <code>:21423</code>) serving shuttle schedules and detail lookups, a Spring Boot service (<strong><code>parcel-spring</code></strong> on <code>:21424</code>) handling parcel dispatches and slow database writes, and a Node.js notification service (<strong><code>notify-node</code></strong> on <code>:21425</code>) called by <code>parcel-spring</code>. Alongside them sit two telemetry receivers: a central <strong><code>log-collector</code></strong> (<code>:21426</code>) and an <strong><code>otel-collector</code></strong> (<code>:21427</code>).</p>
<p>Think of observability at the gateway like the security desk of a busy campus bus and parcel hub. The receptionist writes every visitor into a clean structured register (never copying passwords or room keys into the notebook, and never making passengers stand in line just because the central archive room down the hall is slow). Above the desk hangs a live counter board split into three stopwatches — total visit time, time spent at reception, and time spent inside each office — kept behind the staff partition where random passersby on the street cannot read it. Every parcel gets a fresh, unforgeable tracking ticket stamped at the front door (never trusting a sticker scribbled by a stranger outside), with a matching stub handed back to the student and passed intact from the parcel office to the SMS desk. And the fire alarm on the wall only rings the night guard when a real fire breaks out across real traffic — not when two students knock at 2 AM or when the turnstile politely turns away a spammer with <code>429</code>.</p>
<p>Right now the draft gateway fails 9 out of 10 observability checks: it prints plain-text access logs containing raw <code>Authorization</code> Bearer tokens, raw <code>x-api-key</code> values, query-string <code>?apikey=</code> secrets, and unescaped <code>&#92;r&#92;n</code> CRLF injections; it sends every log and OTel span synchronously inside the client request (dragging latency past <code>270 ms</code> whenever a collector slows down or returns <code>503</code>); it exposes <code>/metrics</code> directly on the public proxy port <code>21420</code> while exploding label cardinality to <code>53</code> series under bot probes; it trusts forged <code>traceparent</code> and <code>X-Correlation-ID</code> headers from the Internet, forgets to echo <code>X-Correlation-ID</code> back to clients, lets <code>parcel-spring</code> drop <code>traceparent</code> before calling <code>notify-node</code> (splitting every trace in two!), and accepts attacker-forced <code>-01</code> sampling flags (<code>20/20</code> sampled); its alert rule wakes on-call for <code>1/2</code> errors at 2 AM and <code>429</code> rate-limit storms while retrying a timed-out <code>POST</code> write 3 times (tripling database writes and returning <code>502</code>); and when <code>shuttle-b</code> starts failing with <code>DB_POOL_EXHAUSTED_ON_REPLICA_B</code>, the gateway's triage tool returns <code>unknown</code> for route, blame, and faulty target. Your team lead assigns ticket <strong>GW-505</strong>: <em>"Fix all 9 Chapter 5 observability defects until the suite scores 10/10, prove every signal with live <code>curl</code> probes, and hand over a production-ready Kong OSS <code>kong:3.9</code> DB-less + Prometheus + Alertmanager + OTel Collector configuration."</em></p>

<div class="note-ct"><strong>Real production incidents behind these 9 checks:</strong> on <code>cuongthai.com</code> (Cloudflare &rarr; Nginx &rarr; Docker Compose on a single 6 GB RAM VPS), multiple real incidents show why Chapter 5 matters: on <code>18/08/2026</code> a wrong Alpine/musl Dockerfile paired with a glibc Prisma engine left the API returning <code>502</code> for roughly seven minutes — and on the same day a deploy failed with <code>no space left on device</code> (VPS disk dropped to 1.8 GB, proving why unbounded logs or telemetry buffers are lethal on a small VPS); on <code>03/07/2026</code> racing deploys triggered <code>500</code> errors; on <code>02/07/2026</code> an old build missing <code>/api/v1/gifs</code> returned <code>404</code>; Cloudflare cuts requests past ~100–125 seconds with HTTP <code>524</code>; and an LLM gateway error (<code>Upstream stream ended without a terminal response event</code>) was nearly misblamed on the AI model until checking concurrent load revealed an overlapping benchmark. At global scale, the <strong>Meta/Facebook outage on October 4, 2021</strong> (per Meta Engineering's official postmortem — a backbone maintenance command cut connectivity, the audit tool had a bug and failed to block it, and DNS withdrew BGP routes) reinforced a timeless observability rule: your monitoring, alerting, and status plane must stay isolated and reachable out-of-band so a gateway failure never blinds the team trying to fix it.</div>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Plane 1 · Public Proxy Edge (<code>:21420</code>)</span><span class="lz-v">Receives client HTTP traffic, blocks <code>/metrics</code> with <code>404</code>, mints fresh <code>X-Correlation-ID</code> + Root Span <code>traceparent</code> (ignoring forged client headers and <code>-01</code> flood flags), echoes <code>X-Correlation-ID</code> back to clients, and enforces <code>retries: 0</code> + <code>504</code> on slow writes.</span></div>
  <div class="lz-layer"><span class="lz-k">Plane 2 · Internal Status &amp; Async Telemetry (<code>:21421</code>)</span><span class="lz-v">Exposes Prometheus <code>/metrics</code> strictly on internal loopback (<code>127.0.0.1:21421</code>) with route templates, <code>source</code> split, and 3 latency histograms; flushes redacted JSON logs and sampled OTel spans asynchronously via bounded RAM queues to <code>log-collector</code> (<code>:21426</code>) and <code>otel-collector</code> (<code>:21427</code>).</span></div>
  <div class="lz-layer"><span class="lz-k">Plane 3 · Downstream Services (<code>:21422–:21425</code>)</span><span class="lz-v">Load-balanced <code>shuttle-a</code> (<code>:21422</code>) and <code>shuttle-b</code> (<code>:21423</code>) plus <code>parcel-spring</code> (<code>:21424</code>) &rarr; <code>notify-node</code> (<code>:21425</code>) propagating both W3C <code>traceparent</code> (chaining child <code>parentSpanId</code>) and <code>X-Correlation-ID</code> into every service log.</span></div>
  <div class="lz-layer"><span class="lz-k">Plane 4 · Alerting &amp; 4-Step Triage Engine</span><span class="lz-v">Evaluates <code>5xx</code> alerts with a minimum traffic floor (&ge; 20 req) while excluding <code>429</code>/<code>404</code> noise, and runs the 4-step JSON triage funnel (Blast Radius &rarr; Blame Split &rarr; Target Isolation &rarr; Correlation Pivot) to pinpoint <code>shuttle-b</code>'s exact app error log.</span></div>
</div>

<h3>📋 Lab requirements (10 checks covering all 4 Chapter 5 lessons)</h3>
<ol>
  <li><strong>Predict before running (baseline <code>T1</code>):</strong> read <code>chay/api-gateway-5-5-lab/01-starter-ch5-observability.mjs</code>, predict which checks pass or fail, then run it to confirm baseline score <code>1/10</code> (only <code>GET /api/v1/health</code> passes).</li>
  <li><strong>Structured JSON access logs &amp; 3-part latency split (<code>T2</code> — Lesson 5.1):</strong> emit one valid JSON object per request containing <code>route</code>, <code>consumer</code>, <code>status</code>, <code>upstream_status</code>, <code>source</code>, and <code>latencies: { request, kong, proxy }</code>; early gateway rejections (<code>401</code>) must record <code>upstream_status: null</code> and <code>latencies.proxy: 0</code>, while proxied calls record <code>upstream_status: 200</code> and <code>latencies.proxy &gt; 0</code>.</li>
  <li><strong>Non-blocking asynchronous <code>http-log</code> queue (<code>T3</code> — Lesson 5.1):</strong> decouple log delivery from the client request path using an in-memory bounded queue (<code>MAX_LOG_QUEUE = 10</code>) flushed periodically in batches; when <code>log-collector</code> stalls for <code>260 ms</code> or returns <code>503</code>, client latency must stay under <code>80 ms</code> (and dropped batches increment <code>kong_log_queue_dropped_total</code>).</li>
  <li><strong>Secret redaction &amp; CRLF Log Injection defense (<code>T4</code> — Lesson 5.1):</strong> redact sensitive headers case-insensitively (<code>authorization</code>, <code>x-api-key</code>, <code>cookie</code>, <code>set-cookie</code>) and sensitive query params (<code>apikey</code>, <code>api_key</code>, <code>token</code>, <code>access_token</code>) to <code>[REDACTED]</code>, log only an 8-hex SHA-256 key fingerprint (<code>key_sha256_prefix</code>), and ensure JSON serialization prevents raw <code>&#92;r</code>/<code>&#92;n</code> CRLF line injection.</li>
  <li><strong>Split Prometheus histograms &amp; <code>source</code> error separation (<code>T5</code> — Lesson 5.2):</strong> expose <code>kong_request_latency_ms_bucket</code>, <code>kong_kong_latency_ms_bucket</code>, and <code>kong_upstream_latency_ms_bucket</code> keyed by route template, plus <code>kong_http_requests_total</code> carrying <code>route</code>, <code>code</code>, <code>source</code> (<code>"kong"</code> vs. <code>"service"</code> is a simplified label in this Node.js simulator — Kong 3.9's real <code>prometheus</code> plugin via <code>kong.response.get_source()</code> emits <code>source="exit"</code>, <code>source="error"</code>, and <code>source="service"</code>, so in real Kong PromQL filter gateway-originated responses with <code>source=~"exit|error"</code> or <code>source!="service"</code>), and bounded <code>plan</code>.</li>
  <li><strong>Lock down <code>/metrics</code> &amp; cap label cardinality (<code>T6</code> — Lesson 5.2):</strong> return <code>404</code> for <code>GET /metrics</code> on the public proxy port (<code>:21420</code>) and serve <code>/metrics</code> ONLY on the internal status port (<code>127.0.0.1:21421</code>); normalize dynamic paths (<code>/api/v1/shuttles/item-1..25 &rarr; shuttle-detail</code>, <code>/wp-admin/probe-1..25 &rarr; unmatched</code>) and never put raw consumer IDs into Prometheus labels so total series stay <code>&lt;= 15</code>.</li>
  <li><strong>Public-edge Root Span, echoed Correlation ID &amp; unbroken 3-span trace (<code>T7</code> — Lesson 5.3):</strong> ignore untrusted client <code>traceparent</code> and <code>X-Correlation-ID</code> at the Public Edge, generate a fresh <code>gw-...</code> Correlation ID (echoed back in the response header) and fresh Root Span <code>traceId</code>, and fix <code>parcel-spring</code> to forward <code>traceparent</code> (updating <code>parent-id</code> to its own <code>spanId</code>) + <code>X-Correlation-ID</code> to <code>notify-node</code> so all 3 spans form <code>1</code> unbroken trace.</li>
  <li><strong>Edge sampling against Forced-Sampling Flood &amp; async OTel export (<code>T8</code> — Lesson 5.3):</strong> ignore attacker-injected <code>-01</code> flags in incoming <code>traceparent</code> headers by enforcing deterministic 20% edge head-sampling (<code>&lt;= 6/20</code> spans recorded from 20 forced probes), and export spans asynchronously through a bounded RAM queue so an OTel Collector <code>503</code>/<code>200 ms</code> stall keeps client latency under <code>80 ms</code>.</li>
  <li><strong>Noise-free <code>5xx</code> alerting &amp; safe <code>POST</code> timeout with <code>retries: 0</code> (<code>T9</code> — Lesson 5.4):</strong> update <code>evaluateAlert</code> to require <code>total &gt;= 20</code> and measure <code>code5xx / total &gt; 0.05</code> (silencing 2 AM <code>1/2</code> blips and <code>429</code> storms while firing on real <code>8/50</code> <code>5xx</code> outages), and enforce <code>retries: 0</code> on <code>POST /api/v1/parcels/slow-write</code> returning <code>504 Gateway Timeout</code> with <code>writeExecs === 1</code>.</li>
  <li><strong>4-step Production Triage funnel isolating a sick replica (<code>T10</code> — Lesson 5.4):</strong> implement <code>runTriage4Steps()</code> over JSON access logs to identify (1) affected route <code>shuttle-list</code>, (2) blame <code>upstream</code> (comparing <code>latencies.proxy</code> vs. <code>latencies.kong</code>), (3) faulty target <code>127.0.0.1:21423</code> (<code>shuttle-b</code>), and (4) a sample <code>correlation_id</code> that pivots straight to <code>shuttle-b</code>'s application log <code>DB_POOL_EXHAUSTED_ON_REPLICA_B</code>.</li>
</ol>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Signal 1 · 5.1</span><span class="lz-t">Structured &amp; Redacted Logs</span><span class="lz-d">JSON log per request with 3-part latency, <code>upstream_status</code>, case-insensitive redaction, SHA-256 prefix, and async bounded batch queue.</span></div>
  <div class="lz-step"><span class="lz-k">Signal 2 · 5.2</span><span class="lz-t">Locked RED Metrics</span><span class="lz-d">Prometheus <code>/metrics</code> on internal port only; 3 latency histograms + <code>source</code> split + bounded labels (<code>route</code>, <code>code</code>, <code>plan</code>).</span></div>
  <div class="lz-step"><span class="lz-k">Signal 3 · 5.3</span><span class="lz-t">Edge Root Span &amp; CID</span><span class="lz-d">Mint fresh <code>traceId</code> &amp; <code>X-Correlation-ID</code> at Public Edge, echo CID, chain <code>gw &rarr; spring &rarr; notify</code>, and cap sampling at the edge.</span></div>
  <div class="lz-step"><span class="lz-k">Signal 4 · 5.4</span><span class="lz-t">Smart Alerts &amp; 4-Step Triage</span><span class="lz-d">Alert only on real <code>5xx</code> above traffic floor, cut slow writes with <code>504</code> + <code>retries: 0</code>, and isolate the bad replica in 4 steps.</span></div>
</div>

<h3>▶️ Runnable starter code — sample topic “ShuttleFlow — Campus Shuttle &amp; Parcel Delivery Gateway”</h3>
<p class="note-ct"><strong>Note on sample topic, prerequisites &amp; measurement environment:</strong> the starter and reference scripts deliberately use <em>ShuttleFlow (Campus Shuttle &amp; Parcel Delivery Gateway)</em> — NOT LabFlow Gateway and NOT the four suggested course variants — so you practice every Chapter 5 observability skill without copying a pre-made solution for your own project. Zero third-party npm packages are needed: everything uses built-in Node.js modules (<code>node:http</code>, <code>node:crypto</code>) on Node 22+ (macOS, Linux, or Windows). All outputs below were captured from a real single local run on the authoring machine (macOS arm64, Node v26.8.1; timings in milliseconds on your machine will vary slightly).</p>

<pre><code class="language-javascript">// chay/api-gateway-5-5-lab/01-starter-ch5-observability.mjs (core excerpt — full 514-line file in chay/api-gateway-5-5-lab/)
// LAB 5 STARTER (baseline 1/10): intentionally keeps 9 Chapter 5 observability defects (T2..T10)
import http from 'node:http';
import crypto from 'node:crypto';

function createStarterGateway() {
  const rawAccessLines = [];
  const metricSeries = new Map(); // BUG T6: raw URL + consumer_id -&gt; High-Cardinality explosion

  async function sendLogSync(line) {
    // BUG T3: sends log synchronously inside client request -&gt; slow collector stalls every user!
    rawAccessLines.push(line);
    try { await rawRequest({ port: PORTS.logCollector, method: 'POST', path: '/ingest', body: line, timeoutMs: 500 }); } catch {}
  }

  const publicServer = http.createServer(async (req, res) =&gt; {
    const t0 = Date.now();
    const u = new URL(req.url, 'http://127.0.0.1');

    // BUG T6: exposes /metrics directly on the public proxy port :21420!
    if (req.method === 'GET' &amp;&amp; u.pathname === '/metrics') {
      // ... dumps raw URL + consumer series publicly
    }

    // BUG T7 + T8: blindly trusts forged traceparent, X-Correlation-ID, and attacker -01 sampling flag!
    const cid = req.headers['x-correlation-id'] || &#96;cid-&#36;{crypto.randomUUID().slice(0, 8)}&#96;;
    const incomingTp = req.headers['traceparent'];
    const sampled = incomingTp ? incomingTp.endsWith('-01') : true;

    const finishBad = async (status, payload) =&gt; {
      const totalMs = Date.now() - t0;
      recordBadMetric(u.pathname, consumerId, status, totalMs);
      // BUG T2 + T4: plain-text log leaks raw Authorization, x-api-key, ?apikey=, AND decoded CRLF!
      const rawNote = u.searchParams.get('note') || '';
      const rawLine = &#96;REQ &#36;{req.method} &#36;{req.url} status=&#36;{status} totalMs=&#36;{totalMs} auth=&#36;{req.headers['authorization'] || ''} key=&#36;{apiKey} note=&#36;{rawNote}&#96;;
      await sendLogSync(rawLine);
      if (sampled) await sendSpanSync({ service: 'gw-edge', /* ... synchronous OTel export */ });
      res.writeHead(status, { 'content-type': 'application/json' }); // BUG T7: never echoes X-Correlation-ID
      res.end(JSON.stringify(payload));
    };

    // BUG T9: retries non-idempotent POST 3 times on 150ms timeout -&gt; triples writes &amp; returns 502!
    if (req.method === 'POST' &amp;&amp; u.pathname === '/api/v1/parcels/slow-write') {
      for (let attempt = 1; attempt &lt;= 3; attempt++) { /* ... */ }
    }
  });

  // BUG T9: naive alert rule has no traffic floor and counts 429 rate-limits as outages!
  function evaluateAlert(windowStats) {
    return windowStats.total &gt; 0 &amp;&amp; (windowStats.code5xx + windowStats.code429) / windowStats.total &gt; 0.05;
  }
  // ... BUG T7 inside parcelSpring: drops traceparent when calling notify-node!
  // ... BUG T10: runTriage4Steps() returns 'unknown' because logs lack JSON, latencies, and upstream_addr
}</code></pre>

<p><strong>Real baseline output when running the starter script</strong> (<code>node chay/api-gateway-5-5-lab/01-starter-ch5-observability.mjs</code>, exit code <code>1</code>):</p>
<div class="out">[PASS] T1 — healthStatus=200
[FAIL] T2 — format=plain-text upstreamStatus=missing latencySplit=false
[FAIL] T3 — clientLatencyWhenCollectorSlow=280ms (limit&lt;80ms)
[FAIL] T4 — leakedSecret=true crlfInjected=true
[FAIL] T5 — hasSplitHistograms=false hasSourceLabel=false
[FAIL] T6 — publicMetricsStatus=200 seriesCount=53 (limit&lt;=15)
[FAIL] T7 — trustedForged=true echoedCid="" traceFragments=2 notifyHasParent=false
[FAIL] T8 — sampledFrom20Forced=20/20 otelDownClientMs=217ms
[FAIL] T9 — alert2am=true alert429=true slowStatus=502 writeExecs=3
[FAIL] T10 — route=unknown blame=unknown faultyTarget=unknown sampleCid=""

LAB 5 STARTER SCORE: 1/10</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — Four silent observability disasters exposed in that starter output.</strong> Look closely at <code>T3</code>, <code>T4</code>, <code>T6</code>, and <code>T8</code>: (1) <strong>Observability taking down production (<code>T3 = 280ms</code>, <code>T8 = 217ms</code>)</strong> — awaiting log or OTel HTTP calls inside the request handler turns a sluggish monitoring collector into a production outage for every customer; (2) <strong>Compliance &amp; log-forgery breach (<code>T4: leakedSecret=true crlfInjected=true</code>)</strong> — anyone with read-only Kibana/Grafana access can harvest live JWTs and API keys (OWASP API2/API8:2023), while an attacker injecting <code>%0d%0aFAKE_ADMIN_LOGIN</code> plants fake lines in plain-text logs; (3) <strong>Public <code>/metrics</code> + Cardinality Bomb (<code>T6: publicMetricsStatus=200 seriesCount=53</code>)</strong> — leaking internal route inventory to the Internet while 25 random <code>/wp-admin/probe-*</code> hits create 25 brand-new Prometheus time series (at scale this triggers OOM exit 137 on a small VPS); and (4) <strong>Forced-Sampling Flood + Broken Traces (<code>T7</code> &amp; <code>T8: 20/20</code>)</strong> — blindly trusting <code>traceparent: ...-01</code> lets attackers multiply your tracing bill 20&times;, while one missing header in <code>parcel-spring</code> breaks the trace right where debugging matters most.</p></div>

<h3>💡 Hints in 3 progressive tiers (try first before reading)</h3>
<p>Copy <code>chay/api-gateway-5-5-lab/01-starter-ch5-observability.mjs</code> to your working file and patch <code>T2</code> through <code>T10</code> yourself first. Only read Tier 1 if stuck, then Tier 2, then Tier 3.</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Tier 1 — Architectural decoupling &amp; trust boundaries</div><div class="lz-nsub">Apply four golden rules: (1) telemetry (logs &amp; spans) must NEVER block the client HTTP response — push to small bounded in-memory queues and flush on a timer; (2) never expose <code>/metrics</code> on the public proxy port — bind it exclusively to the internal status server (<code>:21421</code>); (3) at a Public Edge gateway, treat incoming <code>traceparent</code> and <code>X-Correlation-ID</code> as untrusted user input and always mint fresh IDs; (4) separate <code>5xx</code> alerts from <code>429</code>/<code>404</code> noise and enforce a minimum traffic floor.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Tier 2 — Exact data fields, sanitization &amp; Prometheus schema</div><div class="lz-nsub">For <code>T2</code> &amp; <code>T4</code>, emit <code>JSON.stringify(entry)</code> with <code>latencies: { request: totalMs, kong: totalMs - proxyMs, proxy: proxyMs }</code>, <code>upstream_status</code> (<code>null</code> on early <code>401</code>/<code>429</code>/<code>404</code>), <code>upstream_addr</code>, case-insensitive header redaction (<code>authorization</code>, <code>x-api-key</code>, <code>cookie</code>, <code>set-cookie</code>), query param redaction (<code>apikey</code>, <code>token</code>), and <code>crypto.createHash('sha256').update(apiKey).digest('hex').slice(0, 8)</code>. For <code>T5</code> &amp; <code>T6</code>, map dynamic URLs via <code>resolveRoute()</code> into fixed names (<code>shuttle-list</code>, <code>shuttle-detail</code>, <code>unmatched</code>), use <code>plan</code> (<code>free</code>/<code>pro</code>/<code>anon</code>) instead of consumer ID, and emit 3 histograms (<code>kong_request_latency_ms</code>, <code>kong_kong_latency_ms</code>, <code>kong_upstream_latency_ms</code>) plus <code>kong_http_requests_total{route,code,source,plan}</code>. <strong>Harness note:</strong> <code>main()</code> in <code>01-starter</code> inspects <code>gw.jsonAccessLogs ?? gw.rawAccessLines</code> for <code>T2</code>/<code>T4</code> and <code>(gw.reqCounters ?? gw.metricSeries).size</code> for <code>T6</code> — so either keep pushing into <code>rawAccessLines</code>/<code>metricSeries</code>, return <code>jsonAccessLogs</code>/<code>reqCounters</code> from <code>createStarterGateway()</code>, or update the references in <code>main()</code> to match your chosen names.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Tier 3 — Exact fixes for T7, T8, T9 &amp; T10</div><div class="lz-nsub">In <code>T7</code>, echo <code>'x-correlation-id': cid</code> in <code>res.writeHead(...)</code>, and inside <code>parcelSpring</code> forward <code>'x-correlation-id': cid</code> and <code>traceparent: &#96;00-&#36;{traceId}-&#36;{spanId}-&#36;{sampledFlag}&#96;</code> to <code>notifyNode</code> (note: <code>parent-id</code> becomes <code>parcel-spring</code>'s own <code>spanId</code>!). In <code>T8</code>, compute <code>const sampled = forceDispatchTrace || (seq % 5 === 0)</code> ignoring incoming <code>-01</code>, and push spans to a bounded <code>spanQueue</code> flushed asynchronously. <strong>Important for async queues in <code>main()</code>:</strong> because <code>T7</code> and <code>T8</code> inspect <code>state.collectedSpans</code> right after the HTTP requests finish, export <code>flushQueues</code> (and <code>stop</code> to clear your flush interval) from <code>createStarterGateway()</code> — <code>01-starter</code>'s <code>main()</code> calls <code>if (gw.flushQueues) { await gw.flushQueues(); await sleep(60); }</code> before clearing <code>state.collectedSpans</code> and after each test batch in <code>T7</code>/<code>T8</code> (if you wrote your own harness, call <code>await flushQueues()</code> before reading <code>state.collectedSpans</code> so leftover <code>T6</code> spans don't pollute <code>T7</code> and new spans arrive in time). In <code>T9</code>, check <code>if (windowStats.total &lt; 20) return false; return windowStats.code5xx / windowStats.total &gt; 0.05;</code>, remove the retry loop from <code>POST /api/v1/parcels/slow-write</code>, and map <code>err.code === 'ETIMEDOUT'</code> to <code>504</code>. In <code>T10</code>, filter JSON logs for <code>status &gt;= 500</code>, compare average <code>latencies.proxy</code> vs. <code>latencies.kong</code>, group counts by <code>upstream_addr</code> to pick the top failing target, and return its <code>correlation_id</code>.</div></div></div>
</div>

<h3>📏 Grading rubric (10 points total, pass at 7/10)</h3>
<table>
  <thead>
    <tr><th>Check</th><th>Chapter 5 skill verified</th><th>Points</th><th>Pass condition</th></tr>
  </thead>
  <tbody>
    <tr><td><code>T1</code></td><td>Baseline gateway health check</td><td>1</td><td><code>GET /api/v1/health</code> returns <code>200</code>.</td></tr>
    <tr><td><code>T2</code></td><td>Structured JSON access log &amp; 3-part latency (5.1)</td><td>1</td><td>Logs parse as JSON; early <code>401</code> records <code>upstream_status: null</code> and <code>proxy: 0</code>; proxied <code>200</code> records <code>upstream_status: 200</code>, <code>proxy &gt; 0</code>, <code>route</code>, and <code>consumer</code>.</td></tr>
    <tr><td><code>T3</code></td><td>Async batched <code>http-log</code> isolation (5.1)</td><td>1</td><td>When <code>log-collector</code> delays <code>260 ms</code>, client request finishes in <code>&lt; 80 ms</code>.</td></tr>
    <tr><td><code>T4</code></td><td>Secret redaction, SHA-256 fingerprint &amp; CRLF defense (5.1)</td><td>1</td><td>Zero raw JWT or API key in log, zero raw <code>&#92;r</code>/<code>&#92;n</code> injection, valid 8-hex <code>key_sha256_prefix</code> present.</td></tr>
    <tr><td><code>T5</code></td><td>Split Prometheus histograms &amp; <code>source</code> label (5.2)</td><td>1</td><td>Internal <code>:21421/metrics</code> returns <code>200</code> with <code>kong_upstream_latency_ms_bucket</code>, <code>kong_kong_latency_ms_bucket</code>, <code>source="kong"</code>, and <code>source="service"</code>.</td></tr>
    <tr><td><code>T6</code></td><td><code>/metrics</code> lockdown &amp; cardinality cap (5.2)</td><td>1</td><td>Public <code>:21420/metrics</code> returns <code>404</code>; after 50 dynamic/bot probes, total request series stay <code>&lt;= 15</code>.</td></tr>
    <tr><td><code>T7</code></td><td>Public-edge Root Span, echoed CID &amp; unbroken 3-span trace (5.3)</td><td>1</td><td>Forged <code>traceparent</code>/<code>X-Correlation-ID</code> rejected, fresh <code>gw-...</code> echoed to client, and <code>gw-edge &rarr; parcel-spring &rarr; notify-node</code> share <code>1</code> trace with <code>3</code> linked spans.</td></tr>
    <tr><td><code>T8</code></td><td>Edge head-sampling &amp; async OTel queue isolation (5.3)</td><td>1</td><td>Out of 20 forced <code>-01</code> requests, <code>&lt;= 6</code> sampled; when <code>otel-collector</code> stalls <code>503</code>/<code>200 ms</code>, client finishes in <code>&lt; 80 ms</code>.</td></tr>
    <tr><td><code>T9</code></td><td>Noise-free <code>5xx</code> alerting &amp; safe <code>POST</code> timeout (5.4)</td><td>1</td><td><code>alert2am=false</code>, <code>alert429=false</code>, real <code>8/50</code> fire <code>true</code>; slow <code>POST</code> returns <code>504</code> with <code>writeExecs === 1</code>.</td></tr>
    <tr><td><code>T10</code></td><td>4-step Production Triage funnel (5.4)</td><td>1</td><td>Pinpoints <code>route=shuttle-list</code>, <code>blame=upstream</code>, <code>faultyTarget=127.0.0.1:21423</code>, and pivots via <code>correlation_id</code> to <code>DB_POOL_EXHAUSTED_ON_REPLICA_B</code>.</td></tr>
  </tbody>
</table>

<h3>🔍 Live verification with real <code>curl</code> probes (all 4 pillars)</h3>
<p>In production you never rely on memory — you probe the live ports with <code>curl</code>, confirm that <code>/metrics</code> is unreachable from the outside, inspect the echoed <code>X-Correlation-ID</code>, trace the 3-span waterfall, and run the 4-step triage funnel. Notice how every manual <code>curl</code> command puts sample keys into shell variables first rather than hardcoding them directly inside headers.</p>

<pre><code class="language-bash"># Run the automated live curl audit against the patched ShuttleFlow gateway:
node chay/api-gateway-5-5-lab/03-live-curl-audit.mjs

# Equivalent manual curl probes against a running gateway on :21420 (public) &amp; :21421 (status):
KEY_FREE=key-free-01
KEY_PRO=key-pro-01
curl -i "http://127.0.0.1:21420/api/v1/shuttles"
curl -i "http://127.0.0.1:21420/api/v1/shuttles" -H "x-api-key: $KEY_FREE"
curl -i "http://127.0.0.1:21420/metrics"        # must return 404 on public port!
curl -s "http://127.0.0.1:21421/metrics" | grep -E "kong_http_requests_total|kong_upstream_latency_ms_count"
curl -i -X POST "http://127.0.0.1:21420/api/v1/parcels/dispatch" -H "x-api-key: $KEY_PRO" -H "content-type: application/json" -H "traceparent: 00-aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa-1111111111111111-01" -d '{"parcelId":"P-202"}'</code></pre>

<p><strong>Real output captured from <code>03-live-curl-audit.mjs</code></strong> (macOS arm64, Node v26.8.1, single local run):</p>
<div class="out">=== 1. JSON Access Log, 3-Part Latency &amp; Redaction (5.1) ===
Early 401 -&gt; HTTP/1.1 401 Unauthorized | x-correlation-id: gw-20c04ce7-623
Log 401: route=shuttle-list status=401 upstream_status=null source=kong latencies={"request":1,"kong":1,"proxy":0}
Auth 200  -&gt; HTTP/1.1 200 OK | x-correlation-id: gw-6796c715-862
Sanitized log: uri="/api/v1/shuttles?apikey=%5BREDACTED%5D&amp;note=ok%0D%0AFAKE_ADMIN_LOGIN" auth="[REDACTED]" key="[REDACTED]" sha256="0267b468" latencies={"request":16,"kong":0,"proxy":16}

=== 2. Prometheus /metrics Lockdown &amp; Split Histograms (5.2) ===
Public :21420/metrics -&gt; HTTP/1.1 404 Not Found | body={"error":"NOT_FOUND"}
Internal :21421/metrics (excerpt):
  kong_http_requests_total{route="shuttle-list",code="401",source="kong",plan="anon"} 1
  kong_http_requests_total{route="shuttle-list",code="200",source="service",plan="free"} 1
  kong_http_requests_total{route="shuttle-list",code="429",source="kong",plan="anon"} 1
  kong_http_requests_total{route="shuttle-detail",code="200",source="service",plan="pro"} 5
  kong_kong_latency_ms_count{route="shuttle-list"} 3
  kong_kong_latency_ms_count{route="shuttle-detail"} 5
  kong_upstream_latency_ms_count{route="shuttle-list"} 1
  kong_upstream_latency_ms_count{route="shuttle-detail"} 5
  kong_log_queue_dropped_total 0

=== 3. Gateway Root Span &amp; 3-Span Trace Waterfall (5.3) ===
Dispatch -&gt; HTTP/1.1 200 OK | x-correlation-id: gw-95c384ee-e7c | body={"dispatched":true,"traceId":"098c3c937444af40ac9ff0a9c1d503c7"}
  span service=gw-edge       trace=098c3c937444.. span=10c6a9de51661d00 parent=ROOT             dur=55ms
  span service=parcel-spring trace=098c3c937444.. span=181207fa4f326889 parent=10c6a9de51661d00 dur=54ms
  span service=notify-node   trace=098c3c937444.. span=44b8c21ed65cab63 parent=181207fa4f326889 dur=23ms

=== 4. Timeout 504 (retries: 0) &amp; 4-Step Triage Funnel (5.4) ===
Slow POST -&gt; HTTP/1.1 504 Gateway Timeout | x-correlation-id: gw-1cc4cfec-264 | body={"error":"GATEWAY_TIMEOUT","correlation_id":"gw-1cc4cfec-264"} | backendWriteExecs=1
Triage Step 1 (Blast Radius)   : route=shuttle-list (5xx=3/6)
Triage Step 2 (Blame Split)    : avgKong=0ms vs avgProxy=131ms -&gt; blame=upstream
Triage Step 3 (Target Isolate) : faultyTarget=127.0.0.1:21423
Triage Step 4 (Corr Pivot)     : cid=gw-72fd4e94-f30 -&gt; appLog=shuttle-b [ERROR] DB_POOL_EXHAUSTED_ON_REPLICA_B</div>

<p>Read those four sections like an on-call engineer: in Section 1, the early <code>401</code> proves <code>upstream_status=null</code> and <code>proxy=0</code> (the backend was never touched), while the authenticated request scrubs both headers and query string and prints only <code>sha256="0267b468"</code>. In Section 2, public <code>:21420/metrics</code> is sealed with <code>404</code>, while internal <code>:21421/metrics</code> collapses 5 dynamic URLs (<code>item-1..item-5</code>) into ONE label <code>route="shuttle-detail"</code>. In Section 3, look at the parent-child chain: <code>gw-edge</code> (<code>span=10c6a9de51661d00</code>, <code>parent=ROOT</code>, <code>55ms</code>) &rarr; <code>parcel-spring</code> (<code>span=181207fa4f326889</code>, <code>parent=10c6a9de51661d00</code>, <code>54ms</code>) &rarr; <code>notify-node</code> (<code>span=44b8c21ed65cab63</code>, <code>parent=181207fa4f326889</code>, <code>23ms</code>), all sharing <code>traceId=098c3c937444...</code> (never the forged <code>aaaa...</code>). And in Section 4, <code>Slow POST</code> fails fast with <code>504</code> and <code>backendWriteExecs=1</code>, while the 4-step triage funnel zooms straight from <code>route=shuttle-list</code> to <code>shuttle-b</code>'s exact database pool error.</p>

<h3>✅ Reference solution (read only after finishing your attempt)</h3>
<p>Compare your fixes against the key patched functions in <code>chay/api-gateway-5-5-lab/02-reference-ch5-observability.mjs</code>. Notice how little code it takes when telemetry queues, route templates, trust boundaries, and alert thresholds are designed intentionally from the start.</p>

<pre><code class="language-javascript">// chay/api-gateway-5-5-lab/02-reference-ch5-observability.mjs (key patched sections)
// 1) FIX T4: case-insensitive header &amp; query redaction + 8-hex SHA-256 fingerprint
const SENSITIVE_HEADERS = new Set(['authorization', 'x-api-key', 'cookie', 'set-cookie']);
const SENSITIVE_PARAMS = new Set(['apikey', 'api_key', 'token', 'access_token']);
function sanitizeHeaders(headers) {
  const clean = {};
  for (const [k, v] of Object.entries(headers)) {
    const lower = k.toLowerCase();
    clean[lower] = SENSITIVE_HEADERS.has(lower) ? '[REDACTED]' : String(v);
  }
  return clean;
}

// 2) FIX T3 + T8: bounded async RAM queues so slow/503 collectors never stall clients
function enqueueLog(entry) {
  jsonAccessLogs.push(JSON.stringify(entry)); // JSON.stringify escapes any &#92;r/&#92;n automatically
  if (logQueue.length &gt;= MAX_LOG_QUEUE) { logQueue.shift(); droppedLogs++; }
  logQueue.push(entry);
}

// 3) FIX T6 + T7 + T8: seal /metrics on public port, mint fresh Root Span &amp; CID at Public Edge
if (u.pathname === '/metrics') {
  res.writeHead(404, { 'content-type': 'application/json' });
  return res.end(JSON.stringify({ error: 'NOT_FOUND' }));
}
const cid = &#96;gw-&#36;{crypto.randomUUID().slice(0, 12)}&#96;;
const traceId = crypto.randomBytes(16).toString('hex');
const gwSpanId = crypto.randomBytes(8).toString('hex');
const sampled = forceDispatchTrace || (seq % 5 === 0); // ignores forged -01 flag!
const tpOut = &#96;00-&#36;{traceId}-&#36;{gwSpanId}-&#36;{sampled ? '01' : '00'}&#96;;

// 4) FIX T7 (downstream propagation inside parcel-spring): update parent-id to own spanId
// headers: { 'x-correlation-id': cid, traceparent: &#96;00-&#36;{traceId}-&#36;{spanId}-&#36;{sampledFlag}&#96; }

// 5) FIX T9 + T10: traffic-floor 5xx alert + retries: 0 -&gt; 504 + 4-step JSON Triage funnel
function evaluateAlert(windowStats) {
  if (windowStats.total &lt; 20) return false;
  return (windowStats.code5xx / windowStats.total) &gt; 0.05;
}
// Triage: filter status &gt;= 500 -&gt; compare avg(latencies.proxy) vs avg(latencies.kong)
// -&gt; group by upstream_addr -&gt; take sample correlation_id to match shuttle-b app logs</code></pre>

<p><strong>Real output of the reference solution</strong> (<code>node chay/api-gateway-5-5-lab/02-reference-ch5-observability.mjs</code>, exit code <code>0</code>):</p>
<div class="out">[PASS] T1 — healthStatus=200
[PASS] T2 — format=json blockedUp=null blockedProxyMs=0 okProxyMs=15
[PASS] T3 — clientLatencyWhenCollectorSlow=16ms (limit&lt;80ms)
[PASS] T4 — leakedSecret=false crlfInjected=false sha256Prefix=0267b468
[PASS] T5 — statusMetrics=200 hasSplitHistograms=true hasSourceLabel=true
[PASS] T6 — publicMetricsStatus=404 seriesCount=6 (limit&lt;=15)
[PASS] T7 — trustedForged=false echoedCid="gw-275ced13-dac" traceFragments=1 spans=3 notifyHasParent=true
[PASS] T8 — sampledFrom20Forced=4/20 otelDownClientMs=14ms
[PASS] T9 — alert2am=false alert429=false slowStatus=504 writeExecs=1
[PASS] T10 — route=shuttle-list blame=upstream faultyTarget=127.0.0.1:21423 appErr="DB_POOL_EXHAUSTED_ON_REPLICA_B"

LAB 5 REFERENCE SCORE: 10/10</div>

<p><strong>Equivalent Kong OSS <code>kong:3.9</code> DB-less + Prometheus + Alertmanager + OTel Collector setup</strong> <em>(not executed on this authoring machine — requires Docker, Kong 3.9, Prometheus, Alertmanager, and an OTel Collector; all equivalent observability behaviors were executed live in the Node.js scripts above)</em>:</p>

<pre><code class="language-yaml"># kong.yml — Kong OSS kong:3.9 DB-less (_format_version: "3.0") combining Chapter 5 OSS plugins
_format_version: "3.0"
_transform: true

upstreams:
  - name: shuttle-upstream
    targets:
      - target: shuttle-a:3001
        weight: 100
      - target: shuttle-b:3002
        weight: 100
    healthchecks:
      passive:
        unhealthy:
          http_statuses: [500, 502, 503, 504]
          http_failures: 3
          timeouts: 3

services:
  - name: shuttle-read-service
    host: shuttle-upstream
    connect_timeout: 2000
    read_timeout: 5000
    write_timeout: 5000
    retries: 1 # idempotent GET reads only
    routes:
      - name: shuttle-list
        paths: ["/api/v1/shuttles"]
        methods: ["GET"]
        strip_path: false

  - name: parcel-write-service
    url: http://parcel-spring:8080
    connect_timeout: 2000
    read_timeout: 8000
    write_timeout: 8000
    retries: 0 # CRITICAL: never auto-retry non-idempotent POST writes!
    routes:
      - name: parcel-dispatch
        paths: ["/api/v1/parcels"]
        methods: ["POST"]
        strip_path: false

plugins:
  # 5.1: structured JSON access log to stdout (Docker log rotation + Fluent Bit/Alloy shipper)
  - name: file-log
    config:
      path: /dev/stdout

  # 5.1: optional async batched push (bounded RAM queue so collector stalls never block clients)
  - name: http-log
    config:
      http_endpoint: http://log-collector:8088/ingest
      method: POST
      timeout: 1000
      queue:
        max_batch_size: 50
        max_coalescing_delay: 2
        max_entries: 1000

  # 5.2: Prometheus RED metrics (keep per_consumer: false to avoid cardinality explosion!)
  - name: prometheus
    config:
      per_consumer: false
      status_code_metrics: true
      latency_metrics: true
      bandwidth_metrics: true
      upstream_health_metrics: true

  # 5.3: strip forged client X-Correlation-ID BEFORE correlation-id runs
  # (pre-function priority 1000000 &gt; correlation-id 100001; request-transformer 801 runs too late!)
  - name: pre-function
    config:
      access:
        - 'kong.service.request.clear_header("X-Correlation-ID")'

  # 5.3: Correlation ID echoed to client for fast support &amp; log pivot
  - name: correlation-id
    config:
      header_name: X-Correlation-ID
      generator: uuid#counter
      echo_downstream: true

  # 5.3: OpenTelemetry OTLP export (traces_endpoint in Kong 3.8+/3.9+; propagation.extract: [] rejects forged traceparent/-01)
  - name: opentelemetry
    config:
      traces_endpoint: http://otel-collector:4318/v1/traces
      propagation:
        default_format: w3c
        extract: []
        inject: [w3c]
      resource_attributes:
        service.name: shuttleflow-kong-edge
      queue:
        max_batch_size: 100
        max_coalescing_delay: 2
        max_entries: 2000</code></pre>

<pre><code class="language-yaml"># docker-compose.yml (excerpt) + alert-rules.yml — Kong 3.9 Status API isolated + Docker log rotation + 5xx alert
# ---- docker-compose.yml ----
services:
  kong:
    image: kong:3.9
    environment:
      KONG_DATABASE: "off"
      KONG_DECLARATIVE_CONFIG: /kong/kong.yml
      KONG_PROXY_LISTEN: "0.0.0.0:8000"
      KONG_ADMIN_LISTEN: "127.0.0.1:8001"     # NEVER bind Admin API to 0.0.0.0!
      KONG_STATUS_LISTEN: "0.0.0.0:8100"      # internal Docker network only (NOT published to host Internet)
      KONG_TRACING_INSTRUMENTATIONS: "all"
      KONG_TRACING_SAMPLING_RATE: "0.05"      # 5% head sampling at edge (avoid 1.0 in production)
    ports:
      - "127.0.0.1:8000:8000"
    logging:
      driver: json-file
      options:
        max-size: "20m"                       # prevent VPS disk-full (no space left on device)
        max-file: "5"

# ---- alert-rules.yml (Prometheus / Alertmanager) ----
groups:
  - name: gateway-ch5-alerts
    rules:
      - alert: GatewayRouteHigh5xxRate
        expr: |
          (
            sum by (route) (rate(kong_http_requests_total{code=~"5.."}[5m]))
            /
            sum by (route) (rate(kong_http_requests_total[5m]))
          ) &gt; 0.05
          and
          sum by (route) (rate(kong_http_requests_total[5m])) &gt; 0.2 # &gt;= 0.2 req/s, equivalent to at least 60 requests in the 5-minute window (same traffic-floor idea as total &gt;= 20 in T9)
        for: 2m
        labels:
          severity: page
        annotations:
          summary: "High 5xx rate on route {{ $labels.route }} (excludes 429/404, traffic floor active)"</code></pre>

<pre><code class="language-bash"># Verification commands once you start docker compose up -d on your own machine:
KEY_FREE=key-free-01
# 1) Public proxy request -&gt; look for echoed X-Correlation-ID header
curl -i "http://127.0.0.1:8000/api/v1/shuttles" -H "x-api-key: $KEY_FREE"
# 2) Confirm /metrics is NOT exposed on public proxy :8000 (must be 404)
curl -i "http://127.0.0.1:8000/metrics"
# 3) Scrape Prometheus metrics inside Docker network on Status API :8100
docker compose exec kong curl -s "http://127.0.0.1:8100/metrics" | grep -E "kong_http_requests_total|kong_upstream_latency_ms_bucket"
# 4) Quick 4-step JSON log triage with jq on Kong stdout logs (--no-log-prefix drops "kong-1  | ")
docker compose logs --no-log-prefix --tail=200 kong | grep '^{' | jq -c 'select(.response.status &gt;= 500) | {route: .route.name, status: .response.status, kong_ms: .latencies.kong, proxy_ms: .latencies.proxy, target: (.tries[-1].ip // "none")}'</code></pre>

<p><strong>What you will observe on your own machine with Kong 3.9:</strong> command #1 returns <code>200 OK</code> with a freshly generated <code>X-Correlation-ID</code> response header; command #2 returns <code>404 Not Found</code> proving Prometheus metrics are never exposed on the public port; command #3 prints <code>kong_http_requests_total</code> and the three split latency histograms from internal port <code>8100</code> without exploding cardinality per consumer; and command #4 filters structured JSON logs to isolate any failing route, Kong-vs-proxy latency split, and faulty upstream target IP in seconds. (Because Kong 3.9.5 was not executed on this authoring machine, verify exact field names in your local <code>/metrics</code> and <code>file-log</code> JSON output against <a href="https://developer.konghq.com/gateway/" target="_blank" rel="noopener">Kong Gateway documentation</a>, and keep a second-layer secret redaction filter in Fluent Bit or Grafana Alloy!)</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — Putting Prometheus, Grafana, Loki, or Jaeger behind the exact API Gateway they monitor.</strong> Never route your own monitoring stack through the same public Kong instance it is watching! When Kong itself hits a config error, high CPU, or network outage (just like how Meta's internal tooling lost access during the October 4, 2021 outage), your dashboards, logs, and alerts vanish at the exact minute you need them most. Keep your observability plane on a separate internal network or out-of-band endpoint, bind Kong's Admin API (<code>:8001</code>) and Status API (<code>:8100</code>) to internal interfaces only, and run at least one external uptime probe from outside your VPS.</p></div>

<h3>🚀 Stretch challenges</h3>
<ul>
  <li><strong>Stretch A — Real p95 PromQL Histogram Quantile Check:</strong> add a helper function to <code>02-reference-ch5-observability.mjs</code> that computes the linear-interpolated <code>p95</code> from <code>kong_upstream_latency_ms_bucket</code> (just like Prometheus <code>histogram_quantile(0.95, ...)</code>) for <code>shuttle-list</code> before and during the <code>shuttle-b</code> fault, proving p95 jumps from <code>&lt; 25 ms</code> to <code>&gt; 100 ms</code> while <code>kong_kong_latency_ms</code> p95 stays <code>&lt; 5 ms</code>.</li>
  <li><strong>Stretch B — Automated CI Observability Policy Gate:</strong> extend <code>scripts/policy-check.mjs</code> from Milestone 4 to fail any Pull Request whose <code>kong.yml</code> sets <code>per_consumer: true</code> on <code>prometheus</code>, sets <code>KONG_TRACING_SAMPLING_RATE: "1.0"</code> in production, exposes <code>KONG_ADMIN_LISTEN</code> or <code>KONG_STATUS_LISTEN</code> to public host ports, enables <code>key_in_query: true</code> on <code>key-auth</code>, or omits Docker log rotation (<code>max-size</code>/<code>max-file</code>).</li>
  <li><strong>Stretch C — Dead-Traffic ("Zero Traffic") Alert Simulation:</strong> extend <code>evaluateAlert</code> in <code>02-reference-ch5-observability.mjs</code> to detect a silent outage where total traffic drops from <code>&gt; 50 req/min</code> to <code>0 req/min</code> for two consecutive windows — catching the case where DNS or a load balancer fails before requests even reach Kong (so <code>5xx</code> rate reads <code>0%</code>!).</li>
</ul>

<h3>🛠 Course Project Milestone 5 — Full observability, alerting &amp; runbook for your ongoing project</h3>
<p>Build directly on tag <code>milestone-4</code> from <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-4-5-lab">Lab 4</a>. In Milestone 4 you made your gateway fast and resilient with transforms, caching, CORS, compression, timeouts, and BFF; in Milestone 5 you give yourself full X-ray vision at the front door — structured redacted logs, RED metrics dashboard, end-to-end distributed traces, noise-free alerts, and a 5-minute triage runbook.</p>

<p class="note-ct"><strong>Guidance for LabFlow Gateway (your LabFlow AI project):</strong> this section lists requirements, architecture boundaries, and acceptance criteria ONLY — NOT a copy-paste solution. For LabFlow Gateway, enable structured JSON logging (<code>file-log</code> to <code>/dev/stdout</code> with Docker <code>max-size</code>/<code>max-file</code> rotation so your VPS never hits <code>no space left on device</code>, plus a redaction rule in your shipper — Fluent Bit or Grafana Alloy — scrubbing <code>Authorization</code>, <code>x-api-key</code>, <code>Cookie</code>, and any LLM/R2 secrets before shipping to Loki); enable the OSS <code>prometheus</code> plugin with <code>per_consumer: false</code> and bind <code>KONG_STATUS_LISTEN</code> strictly to your internal Docker network (never publish <code>:8100</code> or Admin <code>:8001</code> publicly); build a 4-row Grafana RED dashboard separating <code>kong_kong_latency_ms</code> vs. <code>kong_upstream_latency_ms</code> for LabFlow's room, booking, IoT, and AI routes; enable <code>pre-function</code> (stripping forged client <code>X-Correlation-ID</code>) + <code>correlation-id</code> (<code>echo_downstream: true</code>) and <code>opentelemetry</code> (<code>traces_endpoint</code>, <code>propagation.extract: []</code>, <code>KONG_TRACING_SAMPLING_RATE: "0.05"</code>) so a single LabFlow booking request traces cleanly from Kong &rarr; Spring Boot booking service &rarr; Node.js room/notification service; commit at least 3 Prometheus alert rules in Git (<code>GatewayRouteHigh5xxRate</code> with traffic floor excluding <code>429</code>/<code>404</code>, <code>GatewayUpstreamTimeoutSpike</code>, and <code>GatewayKongLatencyHigh</code>); and write a concrete 4-step triage runbook in <code>docs/runbook-ch5-observability.md</code>.</p>

<table>
  <thead>
    <tr><th>Project topic (chosen in Lesson 0.8)</th><th>What you build in Milestone 5</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Default — LabFlow Gateway</strong></td><td>JSON stdout logs + shipper redaction (zero JWT/API key leaks) + Docker rotation; locked internal Prometheus <code>/metrics</code> + 4-row RED dashboard; <code>X-Correlation-ID</code> + OTel trace across Kong &rarr; Spring Boot &rarr; Node.js; 3 noise-free alert rules + 4-step triage runbook.</td></tr>
    <tr><td><strong>Variant 1 — Tiered Weather / FX API</strong></td><td>JSON access logs masking <code>x-api-key</code> and blocking <code>?apikey=</code> in query strings; Prometheus metrics tracking <code>429</code> vs. <code>5xx</code> separately by <code>plan</code> (<code>free</code>/<code>pro</code>, never raw consumer ID); latency split catching slow upstream FX providers; alert on upstream <code>504</code> spikes.</td></tr>
    <tr><td><strong>Variant 2 — Event Ticketing / Homestay</strong></td><td>Async log shipping + strict PII/payment token redaction; RED dashboard tracking checkout route p95/p99 and confirming <code>retries: 0</code> on seat reservation <code>POST</code>; OTel trace spanning Kong &rarr; reservation service &rarr; payment webhook; triage playbook isolating a single overloaded booking replica.</td></tr>
    <tr><td><strong>Variant 3 — Learning Platform BFF (Web + Mobile)</strong></td><td>Separate RED panels for <code>web-bff</code> vs. <code>mobile-bff</code> routes; trace waterfall proving Kong &rarr; BFF &rarr; 3 downstream services share 1 <code>traceId</code> (zero orphan spans); alert distinguishing BFF partial degradation vs. true critical <code>5xx</code> outages.</td></tr>
    <tr><td><strong>Variant 4 — Mini E-Commerce Gateway</strong></td><td>Redacted JSON logs + SHA-256 key fingerprints; Prometheus cardinality cap against product-ID URL scans (<code>/products/:id</code> template); end-to-end trace across Kong &rarr; order service &rarr; inventory &rarr; notification; alert rule with traffic floor for night-time low-volume hours.</td></tr>
    <tr><td><strong>Variant 5 — Self-chosen (SWP391 / personal)</strong></td><td>Apply all four Chapter 5 pillars (redacted async JSON logs + rotation, internal Prometheus RED metrics + cardinality cap, Public-Edge Root Span + echoed <code>X-Correlation-ID</code> + intact propagation, and Git-versioned alert rules + 4-step triage runbook) and note adaptations in <code>README.md</code>.</td></tr>
  </tbody>
</table>

<p><strong>Suggested Milestone 5 repository layout (building on Milestone 4):</strong></p>
<pre><code class="language-text">my-api-gateway-project/
├── docker-compose.yml                  # kong:3.9 (KONG_STATUS_LISTEN internal, log rotation, OTel env) + prometheus + grafana + loki + otel-collector
├── gateway/
│   └── kong.yml                        # Adds file-log/http-log, prometheus (per_consumer: false), pre-function + correlation-id, opentelemetry (propagation.extract: [])
├── observability/
│   ├── prometheus.yml                  # Scrapes kong:8100/metrics every 15s
│   ├── alert-rules.yml                 # 3+ noise-free alert rules (5xx w/ traffic floor, upstream 504, kong latency, zero-traffic)
│   ├── otel-collector.yml              # OTLP HTTP/gRPC receiver -&gt; Jaeger/Tempo exporter
│   └── grafana-gateway-red.json        # Exported 4-row RED dashboard (Golden Strip, Per-Route RED, Blame Split, Runtime)
├── docs/
│   ├── adr-04-transform-cache-bff.md   # From Milestone 4
│   └── runbook-ch5-observability.md    # 4-step Triage funnel (Blast Radius -&gt; Blame Split -&gt; Target Isolation -&gt; Correlation Pivot)
├── scripts/
│   ├── policy-check.mjs                # Upgraded: rejects per_consumer:true, sampling=1.0, public /metrics, missing log rotation
│   └── ch5-obs-audit.sh                # Automated curl checks: redacted logs, :8000/metrics 404, :8100/metrics 200, echoed CID, 1 trace
└── NOTES.md                            # Add your 2-sentence Chapter 5 summary</code></pre>

<div class="callout ok">
  <p><strong>🎯 Milestone 5 — Done when:</strong></p>
  <ul>
    <li>Git contains commit/tag <code>milestone-5</code> with updated <code>docker-compose.yml</code>, <code>gateway/kong.yml</code> passing <code>deck file validate</code>, <code>observability/prometheus.yml</code>, <code>observability/alert-rules.yml</code>, <code>observability/otel-collector.yml</code>, exported Grafana dashboard JSON, <code>docs/runbook-ch5-observability.md</code>, upgraded <code>scripts/policy-check.mjs</code>, and <code>scripts/ch5-obs-audit.sh</code>.</li>
    <li>Running <code>scripts/ch5-obs-audit.sh</code> proves zero raw tokens/API keys appear in logs, <code>:8000/metrics</code> returns <code>404</code> while internal <code>:8100/metrics</code> serves split latency histograms and <code>source</code> labels with bounded cardinality, and every response echoes <code>X-Correlation-ID</code>.</li>
    <li>Triggering a multi-service call produces ONE unbroken trace waterfall from Kong through your backend services, and deliberately crashing or slowing one upstream replica lets you isolate the exact replica and application error log in under 2 minutes using your 4-step runbook.</li>
    <li><code>NOTES.md</code> includes your two own sentences for Chapter 5: <em>what problems gateway logs, RED metrics, edge tracing, and smart alerts solve</em>, and <em>what breaks when a single setting (sync logging, <code>per_consumer: true</code>, trusting client <code>traceparent</code>, or missing traffic floor) is misconfigured</em>.</li>
  </ul>
</div>

<h3>How companies run this in production</h3>
<ul>
  <li><strong>Observability configs live in Git right beside <code>kong.yml</code>:</strong> Prometheus scrape configs, <code>alert-rules.yml</code>, Grafana dashboards (as JSON), and redaction filters go through Pull Request review and staging verification — teams test alert expressions with <code>promtool test rules</code> before deploying so noisy alerts never reach PagerDuty or Slack.</li>
  <li><strong>Two-layer secret redaction &amp; strict access separation:</strong> gateways avoid logging secrets (<code>key_in_query: false</code>, no raw headers) AND log shippers (Fluent Bit / Grafana Alloy) apply regex redaction as a second net; Admin API (<code>:8001</code>) and Status API (<code>:8100</code>) never bind to public interfaces.</li>
  <li><strong>Every paging alert links to a living runbook:</strong> no alert is allowed to page an on-call engineer unless it names the exact symptom, carries a minimum traffic floor + <code>for:</code> duration, and links to a 4-step triage runbook with copy-pasteable LogQL/PromQL queries.</li>
  <li><strong>Observability gates canary rollouts:</strong> before promoting a release from 5% to 50% traffic (covered next in Chapter 6), automated gates check per-route <code>p95</code> latency (both <code>kong</code> and <code>upstream</code>) and <code>5xx</code> rate from Kong's Prometheus metrics — automatically rolling back if any guardrail trips.</li>
</ul>

<h3>What interviewers will ask</h3>
<ol>
  <li><strong>[Intern / Fresher] "A user reports getting HTTP <code>500</code> on checkout 10 minutes ago. Starting from the API Gateway, how do you narrow down the root cause in 5 minutes?"</strong>
    <br /><em>Sample answer:</em> Follow a 4-step read-only triage funnel on the gateway's JSON access logs and metrics: (1) check blast radius by grouping <code>5xx</code> counts by <code>route</code> to see if one route or the whole gateway is affected; (2) split blame by comparing <code>latencies.kong</code> vs. <code>latencies.proxy</code> and checking <code>upstream_status</code> (if <code>upstream_status</code> is <code>null</code> or <code>latencies.kong</code> spiked, Kong/plugins failed; if <code>upstream_status</code> is <code>500</code> and <code>proxy</code> spiked, the backend failed); (3) group failing requests by <code>upstream_addr</code> to see if only one sick replica (e.g. <code>shuttle-b</code>) is failing; (4) grab one failing <code>X-Correlation-ID</code> (or <code>trace_id</code>) and search that exact ID in the failing service's logs and trace waterfall.
    <br /><em>Follow-up "why":</em> "Why do you check gateway logs BEFORE SSHing into random backend containers?"
    <br /><em>Common mistake:</em> Jumping straight to restarting containers or grepping one random backend pod without proving first whether requests even reached that pod or which replica threw the error.</li>
  <li><strong>[Fresher &rarr; 1–2 years] "After we enabled Kong's <code>prometheus</code> plugin with <code>per_consumer: true</code> and custom URL labels, our Prometheus server ran out of memory (OOM) overnight. Why?"</strong>
    <br /><em>Sample answer:</em> High-Cardinality Label Explosion. Every unique combination of label values creates a separate time series in Prometheus RAM and in Kong's <code>lua_shared_dict</code>. Putting unbounded values — like thousands of consumer IDs, raw dynamic URLs (<code>/shuttles/item-123</code>), or random bot <code>404</code> paths (<code>/wp-admin/probe-99</code>) — into metric labels multiplies series counts by orders of magnitude. Fix by setting <code>per_consumer: false</code>, labeling only by bounded route templates (and mapping unmatched 404s to one <code>unmatched</code> bucket), and using a bounded tier label like <code>plan</code> (<code>free</code>/<code>pro</code>) while saving per-consumer detail for structured logs.
    <br /><em>Follow-up "why":</em> "Why should <code>/metrics</code> also be blocked on the public proxy port?"
    <br /><em>Common mistake:</em> Assuming Prometheus metrics are harmless counters, forgetting that public <code>/metrics</code> leaks every internal route name, traffic volume, and backend health state (OWASP API8:2023) and lets attackers scrape or DoS the gateway.</li>
  <li><strong>[1–2 years] "Our Jaeger traces break right after the Spring Boot service — Kong and Spring share one trace, but the Node.js notification service starts a brand-new trace. And during a traffic spike, our tracing storage bill jumped 20&times;. What are the two bugs?"</strong>
    <br /><em>Sample answer:</em> Bug 1 (Broken Trace / Orphan Spans): the Spring Boot service forgot to inject/propagate the W3C <code>traceparent</code> header (with its own <code>spanId</code> as the new <code>parent-id</code>) on its outbound HTTP call to Node.js, so Node.js saw no parent context and generated a new random <code>traceId</code>. Bug 2 (Forced-Sampling Flood): the Public Edge gateway trusted incoming <code>traceparent</code> headers from the Internet, allowing external clients or bots sending flag <code>-01</code> to force 100% trace recording instead of enforcing the gateway's own head-based sampling rate (e.g. 5%). Always regenerate/override untrusted trace headers at the Public Edge.
    <br /><em>Follow-up "why":</em> "If we only sample 5% of traces, how do we still investigate a single complaining customer whose request wasn't traced?"
    <br /><em>Common mistake:</em> Turning tracing sampling up to 100% in production (crashing storage/bandwidth), instead of keeping <code>X-Correlation-ID</code> on 100% of structured access &amp; app logs and using 5% traces (or tail-based sampling at the OTel Collector for errors/slow requests).</li>
  <li><strong>[3+ years] "Design an observability and alerting strategy for a multi-node API Gateway handling 500 req/s so on-call engineers don't burn out from false pages AND the monitoring itself can never cause a production outage."</strong>
    <br /><em>Sample answer:</em> Isolate the telemetry path first: export logs and OTel spans asynchronously via bounded RAM queues (drop telemetry under backpressure rather than blocking the request event loop; enforce disk rotation if logging to stdout) and deploy Prometheus/Alertmanager/Loki/Grafana out-of-band so they never route through the gateway they monitor. Measure RED metrics per route with split <code>kong</code> vs. <code>upstream</code> histograms and capped label cardinality, plus track telemetry health counters (<code>dropped_logs</code>, <code>dropped_spans</code>). Page ONLY on user-impacting symptoms — sustained <code>5xx</code> error rate (splitting gateway errors via <code>source=~"exit|error"</code> — or <code>source!="service"</code> — from <code>source="service"</code> on real Kong 3.9, simplified as <code>source="kong"</code> vs. <code>source="service"</code> in our Node.js lab, while excluding <code>429</code>/<code>404</code>) guarded by a minimum traffic floor and <code>for: 2m</code>, plus an external zero-traffic probe — and route <code>429</code> surges or single-replica warnings to non-paging Slack tickets.
    <br /><em>Follow-up "why":</em> "When a slow <code>POST</code> hits Kong's <code>read_timeout</code>, why might the backend database still commit the write — and how does <code>retries &gt; 0</code> make that catastrophic?"
    <br /><em>Common mistake:</em> Assuming closing the client/proxy socket automatically rolls back an in-flight backend transaction (causing zombie writes), and leaving Kong's default <code>retries: 5</code> active on non-idempotent <code>POST</code> routes.</li>
</ol>

<p><strong>Next step:</strong> lock in your Chapter 5 mastery with 8 scenario questions in the <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-5-6-quiz">Chapter 5 Quiz (5.6)</a>, then move to safe API evolution and rollouts in <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-6-1-versioning">Chapter 6 (Lesson 6.1 — Versioning)</a> and <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-6-2-canary">Lesson 6.2 — Canary releases</a> (we will also dive deeper into locking down Admin/Status APIs in <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-8-3-bao-mat-admin">Lesson 8.3</a>).</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Run the unmodified starter script: <code>node chay/api-gateway-5-5-lab/01-starter-ch5-observability.mjs</code>. Confirm exit code <code>1</code>, <code>LAB 5 STARTER SCORE: 1/10</code>, and inspect every failure across <code>T2</code>–<code>T10</code> (<code>280ms</code> sync log stall, <code>leakedSecret=true crlfInjected=true</code>, <code>publicMetricsStatus=200 seriesCount=53</code>, <code>trustedForged=true traceFragments=2</code>, <code>sampledFrom20Forced=20/20</code>, <code>alert2am=true writeExecs=3</code>, and <code>route=unknown</code>).</li>
<li>Copy <code>01-starter-ch5-observability.mjs</code> to your own working file and patch the 9 bugs step by step: (a) JSON access logs + 3-part latency + async bounded queue + secret/CRLF sanitization (<code>T2–T4</code>), (b) split Prometheus histograms + <code>source</code> label + seal public <code>/metrics</code> + route-template cardinality cap (<code>T5–T6</code>), (c) Public-Edge fresh Root Span/CID + echo CID + fix <code>parcel-spring &rarr; notify-node</code> propagation + 20% edge sampling + async OTel queue (<code>T7–T8</code>), and (d) traffic-floor <code>5xx</code> alert + <code>retries: 0</code> <code>504</code> + 4-step triage funnel (<code>T9–T10</code>). When switching to an async <code>spanQueue</code> (or renaming <code>rawAccessLines</code>/<code>metricSeries</code> to <code>jsonAccessLogs</code>/<code>reqCounters</code>), make sure <code>createStarterGateway()</code> returns <code>flushQueues</code> (and <code>stop</code>, plus any renamed collections) so <code>main()</code> flushes queued spans cleanly before evaluating <code>T7</code>/<code>T8</code>. Re-run after each pillar.</li>
<li>Run <code>node chay/api-gateway-5-5-lab/02-reference-ch5-observability.mjs</code> to verify <code>10/10</code> (exit code <code>0</code>), then run <code>node chay/api-gateway-5-5-lab/03-live-curl-audit.mjs</code> to inspect live <code>curl</code> wire responses, redacted JSON logs, <code>404</code> on public <code>/metrics</code> vs. Prometheus histograms on internal <code>:21421</code>, the unbroken 3-span waterfall, <code>504</code> with <code>backendWriteExecs=1</code>, and the 4-step triage output pointing to <code>shuttle-b</code>.</li>
<li>Apply Milestone 5 to your ongoing course project repo, run <code>deck file validate</code> and <code>scripts/ch5-obs-audit.sh</code>, update <code>NOTES.md</code>, and tag <code>milestone-5</code>.</li>
</ol>
<p><strong>Done when:</strong> your patched starter script prints <code>10/10</code> with zero <code>[FAIL]</code> lines and exit code <code>0</code>; <code>03-live-curl-audit.mjs</code> confirms redacted JSON logs with <code>sha256</code> prefix, <code>404</code> on <code>:21420/metrics</code> and split histograms on <code>:21421/metrics</code>, one unbroken 3-span trace sharing one <code>traceId</code>, <code>504</code> with <code>backendWriteExecs=1</code>, and 4-step triage isolating <code>127.0.0.1:21423</code> (<code>DB_POOL_EXHAUSTED_ON_REPLICA_B</code>); and your project repo has tag <code>milestone-5</code>.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">3-part gateway latency split</span><span class="v">Separating total <code>request</code> time into <code>kong</code> (gateway/plugin overhead) and <code>proxy</code> (upstream time) so you can assign blame in seconds.</span></div>
  <div class="kv"><span class="k">Bounded async telemetry queue</span><span class="v">Decoupling log/span HTTP shipping from client requests using a capped RAM queue that drops telemetry under backpressure instead of slowing or OOM-crashing the gateway.</span></div>
  <div class="kv"><span class="k">Case-insensitive redaction &amp; CRLF defense</span><span class="v">Masking <code>Authorization</code>, <code>X-Api-Key</code>, <code>Cookie</code>, and query secrets regardless of letter casing while using JSON serialization to block forged newline log entries.</span></div>
  <div class="kv"><span class="k">High-Cardinality Label Explosion</span><span class="v">Unbounded label values (raw URLs, consumer IDs, bot 404 paths) multiplying Prometheus time series until Kong or Prometheus hits OOM.</span></div>
  <div class="kv"><span class="k">Public-Edge Root Span</span><span class="v">Minting a fresh W3C <code>traceparent</code> and <code>X-Correlation-ID</code> at the Internet-facing gateway instead of trusting forged client headers or <code>-01</code> flags.</span></div>
  <div class="kv"><span class="k">Orphan trace (Broken propagation)</span><span class="v">A trace split into disconnected fragments when an intermediate service forgets to forward <code>traceparent</code> on outbound calls.</span></div>
  <div class="kv"><span class="k">Traffic-floor 5xx alert</span><span class="v">A paging rule requiring both elevated <code>5xx</code> ratio (excluding <code>429</code>/<code>404</code>) and minimum request volume so 2 AM single-error blips never wake on-call.</span></div>
  <div class="kv"><span class="k">4-step Triage funnel</span><span class="v">Investigating gateway incidents read-only in strict order: Blast Radius (<code>route</code>) &rarr; Blame Split (<code>kong</code> vs. <code>proxy</code>) &rarr; Target Isolation (<code>upstream_addr</code>) &rarr; Correlation Pivot (<code>X-Correlation-ID</code>).</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>Emit structured JSON access logs with 3-part latency (<code>request</code>/<code>kong</code>/<code>proxy</code>) and <code>upstream_status</code>, redact secrets case-insensitively across headers and query params, and ship logs asynchronously via a bounded queue (or rotated stdout + shipper) so telemetry never slows clients.</li>
  <li>Serve Prometheus <code>/metrics</code> strictly on an internal status port (never the public proxy port), split latency histograms and the <code>source</code> label (simplified as <code>source="kong"</code> vs. <code>source="service"</code> in our Node.js simulator; on real Kong 3.9 filter gateway responses via <code>source=~"exit|error"</code> or <code>source!="service"</code>), and cap label cardinality by keeping <code>per_consumer: false</code> and normalizing dynamic URLs to route templates.</li>
  <li>Treat Public Edge trace headers as untrusted: mint fresh Root Span <code>traceId</code> and <code>X-Correlation-ID</code> (echoed to clients), enforce edge head-sampling against <code>-01</code> floods, propagate <code>traceparent</code> intact across every microservice hop, and buffer OTel spans asynchronously.</li>
  <li>Write paging alerts strictly on real <code>5xx</code> rates above a minimum traffic floor (separating <code>429</code>/<code>404</code>), keep <code>retries: 0</code> on non-idempotent <code>POST</code> writes to avoid zombie duplicates, and isolate sick replicas in minutes using the 4-step JSON Triage funnel.</li>
  <li>Keep your monitoring stack out-of-band from the gateway it monitors, verify every rule with automated <code>curl</code> checks in CI, and lock your Chapter 5 observability stack into tag <code>milestone-5</code>.</li>
</ul>

<a class="link-card" href="https://developer.konghq.com/gateway/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Kong Gateway Documentation (Official)</span><span class="lc-sub">Reference for OSS observability plugins (file-log, http-log, prometheus, correlation-id, opentelemetry) and Status API setup.</span></span>
</a>
<a class="link-card" href="https://developer.konghq.com/gateway/configuration/" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">Kong Gateway — Configuration Reference</span><span class="lc-sub">Official environment variables for KONG_STATUS_LISTEN, KONG_ADMIN_LISTEN, KONG_TRACING_INSTRUMENTATIONS, and KONG_TRACING_SAMPLING_RATE.</span></span>
</a>
<a class="link-card" href="https://developer.konghq.com/gateway/db-less-mode/" target="_blank" rel="noopener">
  <span class="lc-ico">📄</span>
  <span class="lc-body"><span class="lc-title">Kong Gateway — DB-less &amp; Declarative Config</span><span class="lc-sub">How _format_version: "3.0" declarative files manage services, upstreams, passive health checks, and observability plugins in Git.</span></span>
</a>
<a class="link-card" href="https://api-security.owasp.org/editions/2023/en/0x11-t10" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">OWASP API Security Top 10 (2023)</span><span class="lc-sub">Covers API2:2023 (leaked credentials), API4:2023 (resource exhaustion / slow endpoints), and API8:2023 (exposed /metrics &amp; misconfiguration).</span></span>
</a>
<a class="link-card" href="https://engineering.fb.com/2021/10/05/networking-traffic/outage-details/" target="_blank" rel="noopener">
  <span class="lc-ico">🔥</span>
  <span class="lc-body"><span class="lc-title">Meta Engineering — October 4, 2021 Outage Postmortem</span><span class="lc-sub">Official technical write-up illustrating edge configuration blast radius and why monitoring/control tools must stay out-of-band.</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/HTTP" target="_blank" rel="noopener">
  <span class="lc-ico">🌐</span>
  <span class="lc-body"><span class="lc-title">MDN Web Docs — HTTP Standards</span><span class="lc-sub">Authoritative reference on HTTP status codes (401, 429, 500, 502, 503, 504) and headers used across gateway logs and metrics.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 5 · Bài 5.5 · Lab 5 &amp; Mốc dự án 5</span>
<h2>Quan sát trọn vẹn API Gateway từ cổng vào — tự tay vá 9 lỗi thật về log, chỉ số, lần vết và cảnh báo của Chương 5</h2>
<p class="lead">Log truy cập (access log), chỉ số Prometheus (metrics), lần vết phân tán OpenTelemetry (distributed tracing) và cảnh báo <code>5xx</code> nghe có vẻ chỉ là phần phụ khi vẽ kiến trúc — cho tới khi máy gom log chạy chậm kéo mọi yêu cầu của khách lên hơn 270 ms, token <code>Bearer</code> gốc cùng ký tự xuống dòng giả CRLF lọt thẳng vào kho log chung, bot quét URL làm nổ số lượng chuỗi dữ liệu Prometheus trong khi phơi trần <code>/metrics</code> ra cổng công khai, một header <code>traceparent</code> giả ép lấy mẫu 100% còn một service quên chuyển tiếp làm gãy đôi trace, hay luật cảnh báo ngây thơ réo chuông lúc 2 giờ sáng chỉ vì 1 lỗi lẻ trong lúc lệnh ghi <code>POST</code> bị thử lại tạo trùng ba bản ghi trong cơ sở dữ liệu. Trong bài lab tổng hợp Chương 5 này, bạn sẽ tự chẩn đoán và vá sạch cả 9 lỗi quan sát trên gateway Node.js chạy thật, kiểm định tận mắt bằng lệnh <code>curl</code> thật, ánh xạ trọn bộ sang Kong OSS <code>kong:3.9</code> DB-less + Prometheus + Alertmanager + OTel Collector, rồi hoàn thành Mốc dự án 5.</p>

<div class="callout ok"><p>↪ Đã học ở các khoá nền: mã trạng thái HTTP và đọc access/error log Nginx, CDN (<a href="/courses/log-tu-a-den-z/learn?lessonSlug=log-10-1-ma-trang-thai">Log 10.1</a>, <a href="/courses/log-tu-a-den-z/learn?lessonSlug=log-10-2-nginx-access-error">Log 10.2</a>, <a href="/courses/log-tu-a-den-z/learn?lessonSlug=log-13-3-cdn-proxy">Log 13.3</a>), gom log tập trung bằng Loki/ELK, cảnh báo từ log, xoay vòng log và không log bí mật (<a href="/courses/log-tu-a-den-z/learn?lessonSlug=log-15-1-vi-sao-tap-trung">Log 15.1</a>, <a href="/courses/log-tu-a-den-z/learn?lessonSlug=log-15-2-loki-grafana">Log 15.2</a>, <a href="/courses/log-tu-a-den-z/learn?lessonSlug=log-15-3-elk">Log 15.3</a>, <a href="/courses/log-tu-a-den-z/learn?lessonSlug=log-15-5-canh-bao">Log 15.5</a>, <a href="/courses/log-tu-a-den-z/learn?lessonSlug=log-16-3-khong-log-bi-mat">Log 16.3</a>, <a href="/courses/observability-monitoring/learn?lessonSlug=obs-2-2-xoay-vong">Observability 2.2</a>), bốn loại chỉ số, histogram và lực lượng nhãn Prometheus (<a href="/courses/observability-monitoring/learn?lessonSlug=obs-4-1-bon-loai-chi-so">Observability 4.1</a>, <a href="/courses/observability-monitoring/learn?lessonSlug=obs-4-2-trung-binh-noi-doi">4.2</a>, <a href="/courses/observability-monitoring/learn?lessonSlug=obs-4-3-histogram">4.3</a>, <a href="/courses/observability-monitoring/learn?lessonSlug=obs-4-4-luc-luong-nhan">4.4</a>, <a href="/courses/observability-monitoring/learn?lessonSlug=obs-4-5-thu-thap-cai-gi">4.5</a>, <a href="/courses/nodejs/learn?lessonSlug=nodejs-15-4-metrics-prometheus">Node.js 15.4</a>), chuẩn W3C Trace Context, span, lấy mẫu và đọc biểu đồ thác (<a href="/courses/observability-monitoring/learn?lessonSlug=obs-3-3-qua-ranh-gioi">Observability 3.3</a>, <a href="/courses/observability-monitoring/learn?lessonSlug=obs-3-4-trace-context">3.4</a>, <a href="/courses/observability-monitoring/learn?lessonSlug=obs-6-1-span-la-gi">6.1</a>, <a href="/courses/observability-monitoring/learn?lessonSlug=obs-6-3-lay-mau">6.3</a>, <a href="/courses/observability-monitoring/learn?lessonSlug=obs-6-4-doc-bieu-do-thac">6.4</a>), timeout trong Nginx (<a href="/courses/nginx/learn?lessonSlug=nginx-3-4-timeout">Nginx 3.4</a>), cùng kỷ luật cảnh báo và gỡ lỗi đọc-trước (<a href="/courses/observability-monitoring/learn?lessonSlug=obs-9-1-loi-hua-danh-thuc">Observability 9.1</a>, <a href="/courses/observability-monitoring/learn?lessonSlug=obs-9-2-nguong-suy-ra">9.2</a>, <a href="/courses/observability-monitoring/learn?lessonSlug=obs-9-4-met-moi-va-truc-ca">9.4</a>, <a href="/courses/observability-monitoring/learn?lessonSlug=obs-11-1-nam-phut-dau">11.1</a>, <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-6-1-phan-tang">Gỡ lỗi 6.1</a>, <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-6-4-tuong-quan">6.4</a>, <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-10-1-nguyen-tac">10.1</a>, <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-10-4-tu-canh-bao">10.4</a>).</p></div>
<p><em>Định hướng học tiếp:</em> bạn sẽ học kỹ hơn về quan sát trên cụm Kubernetes và quy trình trực ca SRE ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-9-2-log-metrics">Kubernetes 9.2</a> và <a href="/courses/incident-response">Incident Response</a>.</p>

<p><strong>Tổng hợp trọn bốn bài dạy Chương 5 của khoá này:</strong> bài lab lắp ghép cả bốn trụ cột quan sát từ cổng vào thành một hệ thống chạy thật — xuất log truy cập JSON tách 3 khúc độ trễ <code>latencies.request</code> / <code>latencies.kong</code> / <code>latencies.proxy</code> kèm <code>upstream_status: null</code> khi cổng chặn sớm, đẩy <code>http-log</code> bất đồng bộ theo lô qua hàng đợi RAM có trần, đồng thời che bí mật không phân biệt hoa/thường + băm dấu vân tay SHA-256 + chặn chèn dòng CRLF (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-5-1-log">Bài 5.1</a>); xuất chỉ số Prometheus theo mô hình RED (Rate — tốc độ, Errors — lỗi, Duration — độ trễ) tách 3 histogram <code>kong_request_latency_ms</code>, <code>kong_kong_latency_ms</code>, <code>kong_upstream_latency_ms</code> theo mẫu route, phân rõ nguồn lỗi gateway với upstream qua nhãn <code>source</code> (đơn giản hoá thành <code>source="kong"</code> so với <code>source="service"</code> trong bài lab Node.js; Kong 3.9 thật phát ra <code>source="exit"</code>, <code>source="error"</code> và <code>source="service"</code>), khoá <code>/metrics</code> vào cổng trạng thái nội bộ và chặn bùng nổ lực lượng nhãn (High-Cardinality Label Explosion) trước bot quét (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-5-2-metrics">Bài 5.2</a>); mở nhịp gốc (Root Span) tại rìa công khai (không tin <code>traceparent</code> và <code>X-Correlation-ID</code> giả từ Internet), trả ngược <code>X-Correlation-ID</code> về cho khách (echo), nối liền chuỗi lan truyền W3C <code>traceparent</code> qua <code>parcel-spring &rarr; notify-node</code>, kèm lấy mẫu tại biên chống ngập và hàng đợi OTel bất đồng bộ (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-5-3-tracing">Bài 5.3</a>); cùng luật cảnh báo <code>5xx</code> chống báo động giả có sàn lưu lượng tối thiểu, chốt <code>retries: 0</code> cho lệnh ghi <code>POST</code> trả <code>504</code> sạch sẽ, và phễu khoanh vùng 4 bước (Triage) chỉ đích danh đúng một bản sao (replica) đang hỏng trong vài giây (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-5-4-canh-bao">Bài 5.4</a>).</p>

<h3>Bối cảnh &amp; nhiệm vụ thực tế (ticket OJT GW-505)</h3>
<p>Hãy đặt mình vào tuần thứ sáu thực tập (OJT) ở đội nền tảng backend. Ban quản lý khuôn viên đại học vừa đưa vào chạy <strong>ShuttleFlow — Cổng Vận tải Xe buýt &amp; Giao nhận Nội khu (Campus Shuttle &amp; Parcel Delivery Gateway)</strong>, một cổng vào duy nhất đứng trước ba nhóm dịch vụ: hai bản sao Node.js chạy cân bằng tải (<strong><code>shuttle-a</code></strong> ở cổng <code>:21422</code> và <strong><code>shuttle-b</code></strong> ở cổng <code>:21423</code>) phục vụ lịch xe buýt và tra chi tiết từng chuyến, một service Spring Boot (<strong><code>parcel-spring</code></strong> ở cổng <code>:21424</code>) xử lý điều phối bưu kiện và lệnh ghi CSDL chạy chậm, cùng một service Node.js gửi thông báo (<strong><code>notify-node</code></strong> ở cổng <code>:21425</code>) được <code>parcel-spring</code> gọi sang. Bên cạnh đó là hai máy thu dữ liệu quan sát: <strong><code>log-collector</code></strong> (<code>:21426</code>) gom log tập trung và <strong><code>otel-collector</code></strong> (<code>:21427</code>) gom các đoạn lần vết (span).</p>
<p>Hãy liên tưởng hệ thống quan sát ở tầng gateway giống bàn lễ tân và phòng bảo vệ của một bến xe buýt kiêm trạm giao nhận trong trường. Lễ tân ghi mỗi lượt khách vào cuốn sổ nhật ký gọn gàng theo cột chuẩn (tuyệt đối không chép mật khẩu hay mã thẻ vào sổ, và không bắt cả hàng sinh viên đứng chờ ngoài cổng chỉ vì kho lưu trữ hồ sơ cuối hành lang đang kẹt thang máy). Phía sau quầy nhân viên treo bảng đồng hồ điện tử tách rõ ba đồng hồ bấm giờ — tổng thời gian ở trạm, thời gian làm thủ tục tại quầy và thời gian chờ trong phòng nghiệp vụ — đặt sau vách ngăn nội bộ để người lạ ngoài phố không đọc trộm được sơ đồ phòng ban. Mỗi kiện hàng đi qua cửa đều được đóng một mã vận đơn mới toanh do chính quầy sinh ra (không bao giờ tin tờ giấy số tự viết từ ngoài đường mang vào), xé một liên đưa lại cho sinh viên và dán nguyên mã đó từ phòng bưu kiện sang phòng nhắn tin SMS. Còn tủ chuông báo cháy trên tường chỉ gọi điện đánh thức bảo vệ ca đêm khi có cháy thật trên lưu lượng thật — không bao giờ réo ầm ĩ lúc 2 giờ sáng chỉ vì 1 trong 2 lượt gõ cửa bị lỗi hay khi cửa xoay lịch sự chặn người spam bằng mã <code>429</code>.</p>
<p>Hiện bản gateway nháp rớt tới 9/10 tiêu chí quan sát tự động: nó ghi log dạng văn bản thô để lộ nguyên token <code>Authorization</code> Bearer, <code>x-api-key</code>, tham số <code>?apikey=</code> trên URL cùng chuỗi xuống dòng giả <code>&#92;r&#92;n</code> (CRLF Log Injection — tấn công chèn dòng log giả); gửi từng dòng log và từng span OTel một cách đồng bộ ngay trong luồng xử lý của khách (kéo độ trễ vọt quá <code>270 ms</code> hễ máy thu chậm hoặc trả <code>503</code>); phơi thẳng đường dẫn <code>/metrics</code> trên cổng công khai <code>21420</code> trong khi để bot quét làm nổ lên <code>53</code> chuỗi dữ liệu (series) Prometheus; tin mù quáng header <code>traceparent</code> và <code>X-Correlation-ID</code> giả từ Internet, quên trả <code>X-Correlation-ID</code> về cho khách, để <code>parcel-spring</code> đánh rơi <code>traceparent</code> khi gọi sang <code>notify-node</code> (làm mọi trace đứt làm hai mảnh!), và nghe theo cờ ép lấy mẫu <code>-01</code> từ kẻ tấn công (lấy mẫu <code>20/20</code>); luật cảnh báo thì báo động giả cả lúc 2 giờ sáng (<code>1/2</code> lỗi) lẫn khi có bão <code>429</code>, còn lệnh ghi <code>POST</code> chậm bị thử lại 3 lượt tạo trùng 3 bản ghi và trả <code>502</code>; cuối cùng, khi bản sao <code>shuttle-b</code> phát lỗi <code>DB_POOL_EXHAUSTED_ON_REPLICA_B</code>, công cụ khoanh vùng trả toàn <code>unknown</code>. Trưởng nhóm giao cho bạn ticket <strong>GW-505</strong>: <em>"Vá đủ cả 9 lỗi quan sát của Chương 5 để bộ chấm đạt 10/10, kiểm chứng tận mắt bằng lệnh <code>curl</code> thật, rồi bàn giao bản cấu hình Kong OSS <code>kong:3.9</code> DB-less + Prometheus + Alertmanager + OTel Collector sẵn sàng đưa vào dự án."</em></p>

<div class="note-ct"><strong>Các sự cố production thật đứng sau 9 bài kiểm này:</strong> trên chính <code>cuongthai.com</code> (Cloudflare &rarr; Nginx &rarr; Docker Compose trên một VPS 6 GB RAM), nhiều sự cố thật đã chứng minh vì sao Chương 5 là "đôi mắt" sống còn: ngày <code>18/08/2026</code> dựng nhầm Dockerfile nền Alpine/musl cho engine Prisma bản glibc khiến API trả <code>502</code> khoảng bảy phút — và cùng ngày đó một lần deploy chết giữa chừng vì <code>no space left on device</code> (đĩa VPS tụt còn 1,8 GB, cho thấy log không xoay vòng hay bộ đệm phình vô hạn nguy hiểm thế nào trên VPS nhỏ); ngày <code>03/07/2026</code> hai quy trình deploy đua nhau gây lỗi <code>500</code>; ngày <code>02/07/2026</code> bản build cũ thiếu route <code>/api/v1/gifs</code> trả <code>404</code>; Cloudflare cắt ngang mọi request chạy quá ~100–125 giây bằng lỗi <code>524</code>; và lỗi <code>Upstream stream ended without a terminal response event</code> trên cổng LLM từng suýt bị đổ oan cho "model hỏng" nếu không kiểm tra tải chạy chồng. Ở quy mô toàn cầu, <strong>sự cố Meta/Facebook ngày 04/10/2021</strong> (theo bài kỹ thuật chính thức của Meta: một lệnh bảo trì cắt mạng xương sống, công cụ kiểm có lỗi không chặn được, DNS tự rút quảng bá BGP) để lại bài học kinh điển: hệ thống giám sát và cảnh báo phải nằm tách biệt ngoài băng (out-of-band) để khi cổng chính sập, đội kỹ thuật không bị mù theo.</div>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Tầng 1 · Cổng Proxy Công khai (<code>:21420</code>)</span><span class="lz-v">Đón lưu lượng HTTP từ khách, chặn <code>/metrics</code> bằng <code>404</code>, sinh mới <code>X-Correlation-ID</code> + Root Span <code>traceparent</code> (bỏ qua header giả và cờ ép <code>-01</code> từ Internet), trả ngược <code>X-Correlation-ID</code> cho khách và chốt <code>retries: 0</code> + <code>504</code> với lệnh ghi chậm.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 2 · Cổng Trạng thái Nội bộ &amp; Telemetry Bất đồng bộ (<code>:21421</code>)</span><span class="lz-v">Chỉ mở Prometheus <code>/metrics</code> trên địa chỉ nội bộ (<code>127.0.0.1:21421</code>) với nhãn mẫu route, tách <code>source</code> và 3 histogram độ trễ; đẩy log JSON đã che bí mật và span OTel đã lấy mẫu theo lô bất đồng bộ qua hàng đợi RAM có trần sang <code>log-collector</code> (<code>:21426</code>) và <code>otel-collector</code> (<code>:21427</code>).</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 3 · Dịch vụ Hạ nguồn (<code>:21422–:21425</code>)</span><span class="lz-v">Hai bản sao <code>shuttle-a</code> (<code>:21422</code>) và <code>shuttle-b</code> (<code>:21423</code>) chạy cân bằng tải, cùng chuỗi <code>parcel-spring</code> (<code>:21424</code>) &rarr; <code>notify-node</code> (<code>:21425</code>) truyền nối tiếp đầy đủ W3C <code>traceparent</code> (đổi <code>parent-id</code> thành <code>spanId</code> của mình) và <code>X-Correlation-ID</code> vào log ứng dụng.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 4 · Cảnh báo Thông minh &amp; Phễu Khoanh vùng 4 bước</span><span class="lz-v">Đánh giá cảnh báo <code>5xx</code> có sàn lưu lượng tối thiểu (&ge; 20 lượt) loại bỏ nhiễu <code>429</code>/<code>404</code>, và chạy phễu khoanh vùng 4 bước trên log JSON (Bán kính ảnh hưởng &rarr; Tách lỗi cổng/hạ nguồn &rarr; Cô lập bản sao &rarr; Nhảy sang log ứng dụng) để chỉ trúng lỗi của <code>shuttle-b</code>.</span></div>
</div>

<h3>📋 Yêu cầu bài lab (10 tiêu chí phủ trọn 4 bài Chương 5)</h3>
<ol>
  <li><strong>Đoán trước khi chạy (mốc nền <code>T1</code>):</strong> đọc tệp <code>chay/api-gateway-5-5-lab/01-starter-ch5-observability.mjs</code>, ghi ra giấy tiêu chí nào sẽ đậu hay rớt, rồi chạy thật để xác nhận mốc nền <code>1/10</code> (chỉ <code>GET /api/v1/health</code> đậu).</li>
  <li><strong>Log truy cập JSON &amp; tách 3 khúc độ trễ (<code>T2</code> — Bài 5.1):</strong> mỗi request xuất một dòng JSON hợp lệ chứa <code>route</code>, <code>consumer</code>, <code>status</code>, <code>upstream_status</code>, <code>source</code> và <code>latencies: { request, kong, proxy }</code>; lượt bị chặn sớm ở cổng (<code>401</code>) phải ghi <code>upstream_status: null</code> và <code>latencies.proxy: 0</code>, còn lượt đi qua backend ghi <code>upstream_status: 200</code> và <code>latencies.proxy &gt; 0</code>.</li>
  <li><strong>Đẩy <code>http-log</code> bất đồng bộ không chặn luồng khách (<code>T3</code> — Bài 5.1):</strong> tách việc gửi log khỏi luồng HTTP bằng hàng đợi RAM có trần (<code>MAX_LOG_QUEUE = 10</code>) đẩy theo lô định kỳ; khi <code>log-collector</code> bị chậm <code>260 ms</code> hoặc trả <code>503</code>, độ trễ phía khách vẫn phải <code>&lt; 80 ms</code> (nếu tràn hàng đợi thì tăng bộ đếm <code>kong_log_queue_dropped_total</code> thay vì ngốn RAM).</li>
  <li><strong>Che bí mật &amp; chặn chèn dòng log CRLF (<code>T4</code> — Bài 5.1):</strong> thay thành <code>[REDACTED]</code> mọi header nhạy cảm không phân biệt hoa/thường (<code>authorization</code>, <code>x-api-key</code>, <code>cookie</code>, <code>set-cookie</code>) và tham số query (<code>apikey</code>, <code>api_key</code>, <code>token</code>, <code>access_token</code>), chỉ lưu 8 ký tự hex đầu của mã băm SHA-256 khoá (<code>key_sha256_prefix</code>), và dùng <code>JSON.stringify</code> để chặn ký tự <code>&#92;r</code>/<code>&#92;n</code> tạo dòng log giả.</li>
  <li><strong>Histogram Prometheus tách khúc &amp; phân biệt nguồn lỗi <code>source</code> (<code>T5</code> — Bài 5.2):</strong> xuất đủ 3 histogram <code>kong_request_latency_ms_bucket</code>, <code>kong_kong_latency_ms_bucket</code>, <code>kong_upstream_latency_ms_bucket</code> theo mẫu route, cùng bộ đếm <code>kong_http_requests_total</code> có đủ nhãn <code>route</code>, <code>code</code>, <code>source</code> (lưu ý <code>"kong"</code> so với <code>"service"</code> chỉ là nhãn đơn giản hoá trong bộ mô phỏng Node.js này — plugin <code>prometheus</code> thật của Kong 3.9 qua <code>kong.response.get_source()</code> phát ra <code>source="exit"</code>, <code>source="error"</code> và <code>source="service"</code>, nên trên Kong thật bạn cần lọc phản hồi do cổng tạo bằng <code>source=~"exit|error"</code> hoặc <code>source!="service"</code>) và gói <code>plan</code> bị chặn trần.</li>
  <li><strong>Khoá <code>/metrics</code> khỏi cổng công khai &amp; chặn bùng nổ lực lượng nhãn (<code>T6</code> — Bài 5.2):</strong> trả <code>404</code> với <code>GET /metrics</code> trên cổng công khai (<code>:21420</code>) và CHỈ phục vụ <code>/metrics</code> trên cổng trạng thái nội bộ (<code>127.0.0.1:21421</code>); gom đường dẫn động (<code>/api/v1/shuttles/item-1..25 &rarr; shuttle-detail</code>, <code>/wp-admin/probe-1..25 &rarr; unmatched</code>) và không đưa consumer ID thô vào nhãn để tổng số chuỗi dữ liệu luôn <code>&lt;= 15</code>.</li>
  <li><strong>Mở Root Span tại rìa công khai, echo Correlation ID &amp; nối liền trace 3 span (<code>T7</code> — Bài 5.3):</strong> bỏ qua <code>traceparent</code> và <code>X-Correlation-ID</code> giả từ Internet tại rìa công khai, sinh mới mã <code>gw-...</code> (trả ngược về cho khách trong header phản hồi) cùng <code>traceId</code> mới, rồi sửa <code>parcel-spring</code> truyền tiếp <code>traceparent</code> (cập nhật <code>parent-id</code> thành <code>spanId</code> của chính nó) + <code>X-Correlation-ID</code> sang <code>notify-node</code> để cả 3 span dính liền thành đúng <code>1</code> trace.</li>
  <li><strong>Lấy mẫu tại biên chống ngập <code>-01</code> &amp; xuất OTel bất đồng bộ (<code>T8</code> — Bài 5.3):</strong> phớt lờ cờ ép lấy mẫu <code>-01</code> trong <code>traceparent</code> từ ngoài gửi vào bằng cách áp tỉ lệ lấy mẫu biên 20% ổn định (chỉ <code>&lt;= 6/20</code> span được ghi trên 20 lượt tấn công ép cờ), và đưa span vào hàng đợi RAM bất đồng bộ để khi <code>otel-collector</code> chết <code>503</code>/chậm <code>200 ms</code> thì khách vẫn nhận phản hồi trong <code>&lt; 80 ms</code>.</li>
  <li><strong>Luật cảnh báo <code>5xx</code> chống báo giả &amp; timeout <code>POST</code> an toàn với <code>retries: 0</code> (<code>T9</code> — Bài 5.4):</strong> sửa <code>evaluateAlert</code> buộc có sàn lưu lượng <code>total &gt;= 20</code> và chỉ tính <code>code5xx / total &gt; 0.05</code> (tắt chuông giả <code>1/2</code> lúc 2 giờ sáng và bão <code>429</code>, nhưng vẫn réo khi cháy thật <code>8/50</code> <code>5xx</code>), đồng thời chốt <code>retries: 0</code> cho <code>POST /api/v1/parcels/slow-write</code> để trả ngay <code>504 Gateway Timeout</code> với đúng <code>writeExecs === 1</code>.</li>
  <li><strong>Phễu khoanh vùng 4 bước (Triage) tìm đúng bản sao lỗi (<code>T10</code> — Bài 5.4):</strong> hoàn thiện <code>runTriage4Steps()</code> đọc log JSON để tìm ra (1) route bị ảnh hưởng <code>shuttle-list</code>, (2) nguồn lỗi <code>upstream</code> (so <code>latencies.proxy</code> với <code>latencies.kong</code>), (3) bản sao hỏng <code>127.0.0.1:21423</code> (<code>shuttle-b</code>), và (4) <code>correlation_id</code> mẫu nối thẳng tới dòng log ứng dụng <code>DB_POOL_EXHAUSTED_ON_REPLICA_B</code> của <code>shuttle-b</code>.</li>
</ol>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Tín hiệu 1 · 5.1</span><span class="lz-t">Log JSON Sạch &amp; Bất đồng bộ</span><span class="lz-d">Mỗi request 1 dòng JSON tách 3 khúc độ trễ, ghi <code>upstream_status</code>, che bí mật hoa/thường + SHA-256 và đẩy lô qua hàng đợi RAM có trần.</span></div>
  <div class="lz-step"><span class="lz-k">Tín hiệu 2 · 5.2</span><span class="lz-t">Chỉ số RED Đã khoá Cổng</span><span class="lz-d">Prometheus <code>/metrics</code> chỉ mở ở cổng nội bộ; tách 3 histogram + nhãn <code>source</code> + chặn trần lực lượng nhãn (<code>route</code>, <code>code</code>, <code>plan</code>).</span></div>
  <div class="lz-step"><span class="lz-k">Tín hiệu 3 · 5.3</span><span class="lz-t">Root Span Rìa &amp; Echo CID</span><span class="lz-d">Sinh mới <code>traceId</code> và <code>X-Correlation-ID</code> ở biên công khai, trả ngược CID cho khách, nối liền <code>gw &rarr; spring &rarr; notify</code> và khoá tỉ lệ lấy mẫu biên.</span></div>
  <div class="lz-step"><span class="lz-k">Tín hiệu 4 · 5.4</span><span class="lz-t">Cảnh báo Sạch &amp; Triage 4 bước</span><span class="lz-d">Chỉ đánh thức vì <code>5xx</code> thật trên sàn lưu lượng, cắt lệnh ghi chậm bằng <code>504</code> + <code>retries: 0</code>, và khoanh đúng bản sao hỏng trong 4 bước.</span></div>
</div>

<h3>▶️ Mã khởi đầu chạy thật — đề tài mẫu “ShuttleFlow — Cổng Vận tải Xe buýt &amp; Giao nhận Nội khu”</h3>
<p class="note-ct"><strong>Lưu ý về đề tài mẫu, môi trường chạy và số đo:</strong> bộ mã khởi đầu và lời giải cố ý dùng đề tài <em>ShuttleFlow (Cổng Vận tải Xe buýt &amp; Giao nhận Nội khu)</em> — KHÔNG dùng Cổng vào LabFlow hay 4 biến thể dự án gợi ý — để bạn luyện trọn bộ kỹ năng Chương 5 mà không chép lời giải cho đề tài của chính mình. Không cần cài thêm bất kỳ gói npm nào: mọi thứ chạy thuần bằng mô-đun có sẵn của Node.js (<code>node:http</code>, <code>node:crypto</code>) trên Node 22+ (macOS, Linux hoặc Windows). Mọi khối kết quả dưới đây đều đo trên máy soạn (macOS arm64, Node v26.8.1, một lần chạy) — thời gian tính bằng mili-giây trên máy bạn sẽ chênh nhẹ.</p>

<pre><code class="language-javascript">// chay/api-gateway-5-5-lab/01-starter-ch5-observability.mjs (trích phần lõi — bản đủ 514 dòng nằm trong chay/api-gateway-5-5-lab/)
// LAB 5 STARTER (mốc nền 1/10): cố ý giữ 9 lỗi quan sát Chương 5 (T2..T10)
import http from 'node:http';
import crypto from 'node:crypto';

function createStarterGateway() {
  const rawAccessLines = [];
  const metricSeries = new Map(); // LỖI T6: dùng raw URL + consumer_id -&gt; bùng nổ lực lượng nhãn

  async function sendLogSync(line) {
    // LỖI T3: gửi log đồng bộ ngay trong luồng request -&gt; máy gom log chậm là mọi khách chờ theo!
    rawAccessLines.push(line);
    try { await rawRequest({ port: PORTS.logCollector, method: 'POST', path: '/ingest', body: line, timeoutMs: 500 }); } catch {}
  }

  const publicServer = http.createServer(async (req, res) =&gt; {
    const t0 = Date.now();
    const u = new URL(req.url, 'http://127.0.0.1');

    // LỖI T6: phơi /metrics thẳng ra cổng proxy công khai :21420!
    if (req.method === 'GET' &amp;&amp; u.pathname === '/metrics') {
      // ... in công khai toàn bộ series URL thô + consumer
    }

    // LỖI T7 + T8: tin mù quáng traceparent, X-Correlation-ID và cờ ép lấy mẫu -01 từ Internet!
    const cid = req.headers['x-correlation-id'] || &#96;cid-&#36;{crypto.randomUUID().slice(0, 8)}&#96;;
    const incomingTp = req.headers['traceparent'];
    const sampled = incomingTp ? incomingTp.endsWith('-01') : true;

    const finishBad = async (status, payload) =&gt; {
      const totalMs = Date.now() - t0;
      recordBadMetric(u.pathname, consumerId, status, totalMs);
      // LỖI T2 + T4: log chữ thô lộ nguyên Authorization, x-api-key, ?apikey= VÀ ký tự CRLF đã giải mã!
      const rawNote = u.searchParams.get('note') || '';
      const rawLine = &#96;REQ &#36;{req.method} &#36;{req.url} status=&#36;{status} totalMs=&#36;{totalMs} auth=&#36;{req.headers['authorization'] || ''} key=&#36;{apiKey} note=&#36;{rawNote}&#96;;
      await sendLogSync(rawLine);
      if (sampled) await sendSpanSync({ service: 'gw-edge', /* ... xuất OTel đồng bộ */ });
      res.writeHead(status, { 'content-type': 'application/json' }); // LỖI T7: không echo X-Correlation-ID
      res.end(JSON.stringify(payload));
    };

    // LỖI T9: tự retry lệnh ghi POST 3 lần khi vượt 150ms -&gt; tạo trùng 3 bản ghi &amp; trả 502!
    if (req.method === 'POST' &amp;&amp; u.pathname === '/api/v1/parcels/slow-write') {
      for (let attempt = 1; attempt &lt;= 3; attempt++) { /* ... */ }
    }
  });

  // LỖI T9: luật cảnh báo ngây thơ không có sàn lưu lượng và gộp cả 429 vào lỗi!
  function evaluateAlert(windowStats) {
    return windowStats.total &gt; 0 &amp;&amp; (windowStats.code5xx + windowStats.code429) / windowStats.total &gt; 0.05;
  }
  // ... LỖI T7 trong parcelSpring: quên truyền traceparent khi gọi sang notify-node!
  // ... LỖI T10: runTriage4Steps() trả 'unknown' vì log thiếu JSON, latencies và upstream_addr
}</code></pre>

<p><strong>Output mốc nền chạy thật từ mã khởi đầu</strong> (<code>node chay/api-gateway-5-5-lab/01-starter-ch5-observability.mjs</code>, mã thoát <code>1</code>):</p>
<div class="out">[PASS] T1 — healthStatus=200
[FAIL] T2 — format=plain-text upstreamStatus=missing latencySplit=false
[FAIL] T3 — clientLatencyWhenCollectorSlow=280ms (limit&lt;80ms)
[FAIL] T4 — leakedSecret=true crlfInjected=true
[FAIL] T5 — hasSplitHistograms=false hasSourceLabel=false
[FAIL] T6 — publicMetricsStatus=200 seriesCount=53 (limit&lt;=15)
[FAIL] T7 — trustedForged=true echoedCid="" traceFragments=2 notifyHasParent=false
[FAIL] T8 — sampledFrom20Forced=20/20 otelDownClientMs=217ms
[FAIL] T9 — alert2am=true alert429=true slowStatus=502 writeExecs=3
[FAIL] T10 — route=unknown blame=unknown faultyTarget=unknown sampleCid=""

LAB 5 STARTER SCORE: 1/10</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Bốn thảm hoạ quan sát âm thầm lộ rõ ngay trong output mốc nền.</strong> Hãy soi kỹ <code>T3</code>, <code>T4</code>, <code>T6</code> và <code>T8</code>: (1) <strong>Hệ thống theo dõi tự đánh sập production (<code>T3 = 280ms</code>, <code>T8 = 217ms</code>)</strong> — chờ phản hồi HTTP của máy gom log hay OTel ngay trong luồng xử lý request biến một sự cố nhỏ ở kho log thành lỗi chậm toàn hệ thống với khách hàng; (2) <strong>Lộ khoá &amp; giả mạo nhật ký (<code>T4: leakedSecret=true crlfInjected=true</code>)</strong> — bất kỳ ai có quyền chỉ-đọc trên Kibana/Grafana đều nhặt được JWT và API key thật (OWASP API2/API8:2023), còn kẻ xấu gửi <code>%0d%0aFAKE_ADMIN_LOGIN</code> chèn thẳng một dòng log giả vào nhật ký chữ thô; (3) <strong>Hở <code>/metrics</code> + Bom lực lượng nhãn (<code>T6: publicMetricsStatus=200 seriesCount=53</code>)</strong> — vừa lộ danh sách route nội bộ ra Internet, vừa để 25 đường quét <code>/wp-admin/probe-*</code> đẻ ra 25 chuỗi Prometheus mới (ở lưu lượng thật dễ gây hết RAM exit 137 trên VPS nhỏ); và (4) <strong>Ngập lụt lấy mẫu ép buộc + Đứt gãy trace (<code>T7</code> &amp; <code>T8: 20/20</code>)</strong> — tin vào <code>traceparent: ...-01</code> từ ngoài cho phép kẻ xấu nhân chi phí lưu trace lên 20 lần, trong khi một header bị quên ở <code>parcel-spring</code> cắt đứt trace ngay ở đoạn cần gỡ lỗi nhất.</p></div>

<h3>💡 Gợi ý theo 3 bậc (tự làm trước rồi mới đọc)</h3>
<p>Chép <code>chay/api-gateway-5-5-lab/01-starter-ch5-observability.mjs</code> sang tệp làm việc của bạn rồi tự tay vá từ <code>T2</code> tới <code>T10</code> trước. Bí mới mở Bậc 1, rồi Bậc 2, rồi Bậc 3.</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Bậc 1 — Tách luồng &amp; ranh giới tin cậy</div><div class="lz-nsub">Giữ bốn nguyên tắc vàng: (1) xuất log và span TUYỆT ĐỐI không được chặn phản hồi HTTP cho khách — đẩy vào hàng đợi RAM nhỏ có trần rồi xả định kỳ; (2) không bao giờ mở <code>/metrics</code> trên cổng công khai — chỉ nghe trên cổng trạng thái nội bộ (<code>:21421</code>); (3) tại cổng rìa công khai (Public Edge), xem mọi <code>traceparent</code> và <code>X-Correlation-ID</code> từ Internet là đầu vào không đáng tin và luôn sinh mới; (4) tách hẳn cảnh báo <code>5xx</code> khỏi <code>429</code>/<code>404</code> và đặt sàn lưu lượng tối thiểu.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Bậc 2 — Cấu trúc dữ liệu, che bí mật &amp; lược đồ Prometheus</div><div class="lz-nsub">Cho <code>T2</code> &amp; <code>T4</code>, xuất <code>JSON.stringify(entry)</code> đủ <code>latencies: { request: totalMs, kong: totalMs - proxyMs, proxy: proxyMs }</code>, <code>upstream_status</code> (<code>null</code> khi chặn sớm <code>401</code>/<code>429</code>/<code>404</code>), <code>upstream_addr</code>, che header không phân biệt hoa/thường (<code>authorization</code>, <code>x-api-key</code>, <code>cookie</code>, <code>set-cookie</code>), che query (<code>apikey</code>, <code>token</code>) và băm <code>crypto.createHash('sha256').update(apiKey).digest('hex').slice(0, 8)</code>. Cho <code>T5</code> &amp; <code>T6</code>, ánh xạ URL động qua <code>resolveRoute()</code> về tên cố định (<code>shuttle-list</code>, <code>shuttle-detail</code>, <code>unmatched</code>), dùng <code>plan</code> (<code>free</code>/<code>pro</code>/<code>anon</code>) thay consumer ID và xuất đủ 3 histogram (<code>kong_request_latency_ms</code>, <code>kong_kong_latency_ms</code>, <code>kong_upstream_latency_ms</code>) kèm <code>kong_http_requests_total{route,code,source,plan}</code>. <strong>Lưu ý nối với bộ chấm <code>main()</code>:</strong> trong <code>01-starter</code>, <code>main()</code> đọc <code>gw.jsonAccessLogs ?? gw.rawAccessLines</code> cho <code>T2</code>/<code>T4</code> và <code>(gw.reqCounters ?? gw.metricSeries).size</code> cho <code>T6</code> — nên bạn có thể giữ nguyên <code>rawAccessLines</code>/<code>metricSeries</code>, trả về <code>jsonAccessLogs</code>/<code>reqCounters</code> từ <code>createStarterGateway()</code>, hoặc cập nhật trực tiếp các tham chiếu tương ứng trong <code>main()</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Bậc 3 — Chốt kỹ thuật cụ thể cho T7, T8, T9 &amp; T10</div><div class="lz-nsub">Ở <code>T7</code>, trả thêm <code>'x-correlation-id': cid</code> trong <code>res.writeHead(...)</code>, và trong <code>parcelSpring</code> nhớ truyền <code>'x-correlation-id': cid</code> kèm <code>traceparent: &#96;00-&#36;{traceId}-&#36;{spanId}-&#36;{sampledFlag}&#96;</code> sang <code>notifyNode</code> (chú ý <code>parent-id</code> phải đổi thành <code>spanId</code> của chính <code>parcel-spring</code>!). Ở <code>T8</code>, tính <code>const sampled = forceDispatchTrace || (seq % 5 === 0)</code> phớt lờ cờ <code>-01</code> từ ngoài và đẩy span vào <code>spanQueue</code> có trần xả bất đồng bộ. <strong>Lưu ý quan trọng khi dùng hàng đợi bất đồng bộ với <code>main()</code>:</strong> vì <code>T7</code> và <code>T8</code> kiểm <code>state.collectedSpans</code> ngay sau khi gửi HTTP request, hãy trả thêm hàm <code>flushQueues</code> (và <code>stop</code> để dọn bộ đếm thời gian xả) từ <code>createStarterGateway()</code> — <code>main()</code> của <code>01-starter</code> đã gắn sẵn <code>if (gw.flushQueues) { await gw.flushQueues(); await sleep(60); }</code> trước khi xoá <code>state.collectedSpans</code> và sau mỗi loạt request ở <code>T7</code>/<code>T8</code> (còn nếu tự viết bộ chấm riêng, nhớ gọi <code>await flushQueues()</code> trước khi đọc <code>state.collectedSpans</code> để span tồn từ <code>T6</code> không lẫn vào <code>T7</code> và span mới kịp tới nơi). Ở <code>T9</code>, kiểm <code>if (windowStats.total &lt; 20) return false; return windowStats.code5xx / windowStats.total &gt; 0.05;</code>, gỡ vòng lặp retry khỏi <code>POST /api/v1/parcels/slow-write</code> và đổi <code>err.code === 'ETIMEDOUT'</code> sang <code>504</code>. Ở <code>T10</code>, lọc log JSON có <code>status &gt;= 500</code>, so trung bình <code>latencies.proxy</code> với <code>latencies.kong</code>, gom số đếm theo <code>upstream_addr</code> để lấy bản sao hỏng nhiều nhất rồi trả về <code>correlation_id</code> mẫu.</div></div></div>
</div>

<h3>📏 Bảng chấm điểm — Rubric (tổng 10 điểm, đạt từ 7/10)</h3>
<table>
  <thead>
    <tr><th>Tiêu chí</th><th>Kỹ năng Chương 5 được kiểm</th><th>Điểm</th><th>Điều kiện đạt</th></tr>
  </thead>
  <tbody>
    <tr><td><code>T1</code></td><td>Mốc nền cổng hoạt động</td><td>1</td><td><code>GET /api/v1/health</code> trả <code>200</code>.</td></tr>
    <tr><td><code>T2</code></td><td>Log JSON &amp; tách 3 khúc độ trễ (5.1)</td><td>1</td><td>Mọi dòng parse được JSON; <code>401</code> chặn sớm ghi <code>upstream_status: null</code>, <code>proxy: 0</code>; <code>200</code> qua backend ghi <code>upstream_status: 200</code>, <code>proxy &gt; 0</code>, đủ <code>route</code> và <code>consumer</code>.</td></tr>
    <tr><td><code>T3</code></td><td>Cô lập lỗi máy gom log bất đồng bộ (5.1)</td><td>1</td><td>Khi <code>log-collector</code> chậm <code>260 ms</code>, request của khách vẫn xong trong <code>&lt; 80 ms</code>.</td></tr>
    <tr><td><code>T4</code></td><td>Che bí mật, dấu vân tay SHA-256 &amp; chống CRLF (5.1)</td><td>1</td><td>Không còn JWT hay API key thô trong log, không còn ký tự xuống dòng giả <code>&#92;r</code>/<code>&#92;n</code>, có 8 ký tự hex <code>key_sha256_prefix</code>.</td></tr>
    <tr><td><code>T5</code></td><td>3 histogram Prometheus &amp; nhãn <code>source</code> (5.2)</td><td>1</td><td>Cổng nội bộ <code>:21421/metrics</code> trả <code>200</code> đủ <code>kong_upstream_latency_ms_bucket</code>, <code>kong_kong_latency_ms_bucket</code>, <code>source="kong"</code> và <code>source="service"</code>.</td></tr>
    <tr><td><code>T6</code></td><td>Khoá <code>/metrics</code> công khai &amp; trần lực lượng nhãn (5.2)</td><td>1</td><td>Cổng công khai <code>:21420/metrics</code> trả <code>404</code>; sau 50 lượt quét đường dẫn động và bot, tổng số series giữ <code>&lt;= 15</code>.</td></tr>
    <tr><td><code>T7</code></td><td>Root Span ở rìa, echo CID &amp; trace 3 span liền mạch (5.3)</td><td>1</td><td>Từ chối <code>traceparent</code>/<code>X-Correlation-ID</code> giả, trả ngược <code>gw-...</code> về khách, và <code>gw-edge &rarr; parcel-spring &rarr; notify-node</code> nối chung <code>1</code> trace với <code>3</code> span có cha-con.</td></tr>
    <tr><td><code>T8</code></td><td>Lấy mẫu biên chống ngập <code>-01</code> &amp; OTel bất đồng bộ (5.3)</td><td>1</td><td>Trong 20 lượt ép cờ <code>-01</code> chỉ ghi <code>&lt;= 6</code> span; khi <code>otel-collector</code> trả <code>503</code>/chậm <code>200 ms</code>, khách xong trong <code>&lt; 80 ms</code>.</td></tr>
    <tr><td><code>T9</code></td><td>Cảnh báo <code>5xx</code> sạch &amp; <code>POST</code> quá giờ <code>retries: 0</code> (5.4)</td><td>1</td><td><code>alert2am=false</code>, <code>alert429=false</code>, cháy thật <code>8/50</code> trả <code>true</code>; <code>POST</code> chậm trả <code>504</code> với <code>writeExecs === 1</code>.</td></tr>
    <tr><td><code>T10</code></td><td>Phễu khoanh vùng 4 bước (5.4)</td><td>1</td><td>Chỉ đúng <code>route=shuttle-list</code>, <code>blame=upstream</code>, <code>faultyTarget=127.0.0.1:21423</code> và đối chiếu <code>correlation_id</code> ra lỗi <code>DB_POOL_EXHAUSTED_ON_REPLICA_B</code>.</td></tr>
  </tbody>
</table>

<h3>🔍 Kiểm định trực tiếp bằng <code>curl</code> thật (đủ 4 trụ cột)</h3>
<p>Đi làm không ai chỉ tin lời nói miệng — ta gọi thẳng bằng <code>curl</code> vào từng cổng để kiểm chứng <code>/metrics</code> đã bị khoá ngoài mặt tiền, đọc header <code>X-Correlation-ID</code> trả về, soi biểu đồ thác 3 span và chạy phễu khoanh vùng 4 bước. Chú ý mọi lệnh <code>curl</code> mẫu đều đặt khoá vào biến shell trước, không bao giờ gõ cứng khoá ngay trong dòng header.</p>

<pre><code class="language-bash"># Chạy bộ kiểm định curl thật tự động trên cổng ShuttleFlow đã vá:
node chay/api-gateway-5-5-lab/03-live-curl-audit.mjs

# Các lệnh curl tương đương để tự tay bắn vào cổng đang chạy ở :21420 (công khai) &amp; :21421 (trạng thái nội bộ):
KEY_FREE=key-free-01
KEY_PRO=key-pro-01
curl -i "http://127.0.0.1:21420/api/v1/shuttles"
curl -i "http://127.0.0.1:21420/api/v1/shuttles" -H "x-api-key: $KEY_FREE"
curl -i "http://127.0.0.1:21420/metrics"        # bắt buộc trả 404 trên cổng công khai!
curl -s "http://127.0.0.1:21421/metrics" | grep -E "kong_http_requests_total|kong_upstream_latency_ms_count"
curl -i -X POST "http://127.0.0.1:21420/api/v1/parcels/dispatch" -H "x-api-key: $KEY_PRO" -H "content-type: application/json" -H "traceparent: 00-aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa-1111111111111111-01" -d '{"parcelId":"P-202"}'</code></pre>

<p><strong>Output chạy thật từ <code>03-live-curl-audit.mjs</code></strong> (đo trên máy soạn macOS arm64, Node v26.8.1, một lần chạy):</p>
<div class="out">=== 1. JSON Access Log, 3-Part Latency &amp; Redaction (5.1) ===
Early 401 -&gt; HTTP/1.1 401 Unauthorized | x-correlation-id: gw-20c04ce7-623
Log 401: route=shuttle-list status=401 upstream_status=null source=kong latencies={"request":1,"kong":1,"proxy":0}
Auth 200  -&gt; HTTP/1.1 200 OK | x-correlation-id: gw-6796c715-862
Sanitized log: uri="/api/v1/shuttles?apikey=%5BREDACTED%5D&amp;note=ok%0D%0AFAKE_ADMIN_LOGIN" auth="[REDACTED]" key="[REDACTED]" sha256="0267b468" latencies={"request":16,"kong":0,"proxy":16}

=== 2. Prometheus /metrics Lockdown &amp; Split Histograms (5.2) ===
Public :21420/metrics -&gt; HTTP/1.1 404 Not Found | body={"error":"NOT_FOUND"}
Internal :21421/metrics (excerpt):
  kong_http_requests_total{route="shuttle-list",code="401",source="kong",plan="anon"} 1
  kong_http_requests_total{route="shuttle-list",code="200",source="service",plan="free"} 1
  kong_http_requests_total{route="shuttle-list",code="429",source="kong",plan="anon"} 1
  kong_http_requests_total{route="shuttle-detail",code="200",source="service",plan="pro"} 5
  kong_kong_latency_ms_count{route="shuttle-list"} 3
  kong_kong_latency_ms_count{route="shuttle-detail"} 5
  kong_upstream_latency_ms_count{route="shuttle-list"} 1
  kong_upstream_latency_ms_count{route="shuttle-detail"} 5
  kong_log_queue_dropped_total 0

=== 3. Gateway Root Span &amp; 3-Span Trace Waterfall (5.3) ===
Dispatch -&gt; HTTP/1.1 200 OK | x-correlation-id: gw-95c384ee-e7c | body={"dispatched":true,"traceId":"098c3c937444af40ac9ff0a9c1d503c7"}
  span service=gw-edge       trace=098c3c937444.. span=10c6a9de51661d00 parent=ROOT             dur=55ms
  span service=parcel-spring trace=098c3c937444.. span=181207fa4f326889 parent=10c6a9de51661d00 dur=54ms
  span service=notify-node   trace=098c3c937444.. span=44b8c21ed65cab63 parent=181207fa4f326889 dur=23ms

=== 4. Timeout 504 (retries: 0) &amp; 4-Step Triage Funnel (5.4) ===
Slow POST -&gt; HTTP/1.1 504 Gateway Timeout | x-correlation-id: gw-1cc4cfec-264 | body={"error":"GATEWAY_TIMEOUT","correlation_id":"gw-1cc4cfec-264"} | backendWriteExecs=1
Triage Step 1 (Blast Radius)   : route=shuttle-list (5xx=3/6)
Triage Step 2 (Blame Split)    : avgKong=0ms vs avgProxy=131ms -&gt; blame=upstream
Triage Step 3 (Target Isolate) : faultyTarget=127.0.0.1:21423
Triage Step 4 (Corr Pivot)     : cid=gw-72fd4e94-f30 -&gt; appLog=shuttle-b [ERROR] DB_POOL_EXHAUSTED_ON_REPLICA_B</div>

<p>Hãy đọc bốn mục kết quả trên như một kỹ sư trực ca thật: ở Mục 1, lượt <code>401</code> chặn sớm ghi rõ <code>upstream_status=null</code> và <code>proxy=0</code> (chưa hề chạm backend), còn lượt hợp lệ che sạch cả header lẫn query và chỉ in <code>sha256="0267b468"</code>. Ở Mục 2, cổng công khai <code>:21420/metrics</code> bị bịt chặt bằng <code>404</code>, còn cổng nội bộ <code>:21421/metrics</code> gom 5 đường dẫn động (<code>item-1..item-5</code>) gọn vào ĐÚNG MỘT nhãn <code>route="shuttle-detail"</code>. Ở Mục 3, nhìn mắt xích cha-con khít nhau: <code>gw-edge</code> (<code>span=10c6a9de51661d00</code>, <code>parent=ROOT</code>, <code>55ms</code>) &rarr; <code>parcel-spring</code> (<code>span=181207fa4f326889</code>, <code>parent=10c6a9de51661d00</code>, <code>54ms</code>) &rarr; <code>notify-node</code> (<code>span=44b8c21ed65cab63</code>, <code>parent=181207fa4f326889</code>, <code>23ms</code>), cùng chung <code>traceId=098c3c937444...</code> (tuyệt đối không tin chuỗi <code>aaaa...</code> giả). Còn ở Mục 4, <code>Slow POST</code> cắt gọn bằng <code>504</code> với <code>backendWriteExecs=1</code>, và phễu 4 bước đi thẳng từ <code>route=shuttle-list</code> xuống đúng dòng lỗi hết kết nối CSDL của bản sao <code>shuttle-b</code>.</p>

<h3>✅ Lời giải tham khảo (làm xong mới đọc)</h3>
<p>Đối chiếu bài làm của bạn với các đoạn vá chính trong <code>chay/api-gateway-5-5-lab/02-reference-ch5-observability.mjs</code>. Chú ý mã thực sự rất gọn một khi ta thiết kế rõ hàng đợi bất đồng bộ, mẫu tên route, ranh giới tin cậy ở biên và ngưỡng cảnh báo ngay từ đầu.</p>

<pre><code class="language-javascript">// chay/api-gateway-5-5-lab/02-reference-ch5-observability.mjs (các đoạn vá chính)
// 1) VÁ T4: che bí mật không phân biệt hoa/thường trên header &amp; query + 8 ký tự hex SHA-256
const SENSITIVE_HEADERS = new Set(['authorization', 'x-api-key', 'cookie', 'set-cookie']);
const SENSITIVE_PARAMS = new Set(['apikey', 'api_key', 'token', 'access_token']);
function sanitizeHeaders(headers) {
  const clean = {};
  for (const [k, v] of Object.entries(headers)) {
    const lower = k.toLowerCase();
    clean[lower] = SENSITIVE_HEADERS.has(lower) ? '[REDACTED]' : String(v);
  }
  return clean;
}

// 2) VÁ T3 + T8: hàng đợi RAM có trần đẩy bất đồng bộ để collector chậm/503 không làm chậm khách
function enqueueLog(entry) {
  jsonAccessLogs.push(JSON.stringify(entry)); // JSON.stringify tự thoát mọi ký tự &#92;r/&#92;n
  if (logQueue.length &gt;= MAX_LOG_QUEUE) { logQueue.shift(); droppedLogs++; }
  logQueue.push(entry);
}

// 3) VÁ T6 + T7 + T8: khoá /metrics trên cổng công khai, sinh mới Root Span &amp; CID tại Public Edge
if (u.pathname === '/metrics') {
  res.writeHead(404, { 'content-type': 'application/json' });
  return res.end(JSON.stringify({ error: 'NOT_FOUND' }));
}
const cid = &#96;gw-&#36;{crypto.randomUUID().slice(0, 12)}&#96;;
const traceId = crypto.randomBytes(16).toString('hex');
const gwSpanId = crypto.randomBytes(8).toString('hex');
const sampled = forceDispatchTrace || (seq % 5 === 0); // phớt lờ cờ ép -01 từ ngoài!
const tpOut = &#96;00-&#36;{traceId}-&#36;{gwSpanId}-&#36;{sampled ? '01' : '00'}&#96;;

// 4) VÁ T7 (lan truyền trong parcel-spring): đổi parent-id thành spanId của chính parcel-spring
// headers: { 'x-correlation-id': cid, traceparent: &#96;00-&#36;{traceId}-&#36;{spanId}-&#36;{sampledFlag}&#96; }

// 5) VÁ T9 + T10: cảnh báo 5xx có sàn lưu lượng + retries: 0 -&gt; 504 + Phễu Triage 4 bước
function evaluateAlert(windowStats) {
  if (windowStats.total &lt; 20) return false;
  return (windowStats.code5xx / windowStats.total) &gt; 0.05;
}
// Triage: lọc status &gt;= 500 -&gt; so avg(latencies.proxy) với avg(latencies.kong)
// -&gt; gom theo upstream_addr -&gt; lấy correlation_id mẫu để tra dòng lỗi của shuttle-b</code></pre>

<p><strong>Output chạy thật của lời giải tham khảo</strong> (<code>node chay/api-gateway-5-5-lab/02-reference-ch5-observability.mjs</code>, mã thoát <code>0</code>):</p>
<div class="out">[PASS] T1 — healthStatus=200
[PASS] T2 — format=json blockedUp=null blockedProxyMs=0 okProxyMs=15
[PASS] T3 — clientLatencyWhenCollectorSlow=16ms (limit&lt;80ms)
[PASS] T4 — leakedSecret=false crlfInjected=false sha256Prefix=0267b468
[PASS] T5 — statusMetrics=200 hasSplitHistograms=true hasSourceLabel=true
[PASS] T6 — publicMetricsStatus=404 seriesCount=6 (limit&lt;=15)
[PASS] T7 — trustedForged=false echoedCid="gw-275ced13-dac" traceFragments=1 spans=3 notifyHasParent=true
[PASS] T8 — sampledFrom20Forced=4/20 otelDownClientMs=14ms
[PASS] T9 — alert2am=false alert429=false slowStatus=504 writeExecs=1
[PASS] T10 — route=shuttle-list blame=upstream faultyTarget=127.0.0.1:21423 appErr="DB_POOL_EXHAUSTED_ON_REPLICA_B"

LAB 5 REFERENCE SCORE: 10/10</div>

<p><strong>Cấu hình tương đương bằng Kong OSS <code>kong:3.9</code> DB-less + Prometheus + Alertmanager + OTel Collector</strong> <em>(đoạn này không chạy trên máy soạn — cần Docker, Kong 3.9, Prometheus, Alertmanager và OTel Collector trên máy bạn; hành vi quan sát tương đương đã chạy thật ở ba script Node.js phía trên)</em>:</p>

<pre><code class="language-yaml"># kong.yml — Kong OSS kong:3.9 DB-less (_format_version: "3.0") lắp đủ các plugin mã nguồn mở Chương 5
_format_version: "3.0"
_transform: true

upstreams:
  - name: shuttle-upstream
    targets:
      - target: shuttle-a:3001
        weight: 100
      - target: shuttle-b:3002
        weight: 100
    healthchecks:
      passive:
        unhealthy:
          http_statuses: [500, 502, 503, 504]
          http_failures: 3
          timeouts: 3

services:
  - name: shuttle-read-service
    host: shuttle-upstream
    connect_timeout: 2000
    read_timeout: 5000
    write_timeout: 5000
    retries: 1 # chỉ cho phép retry trên tuyến đọc GET đẳng lũy
    routes:
      - name: shuttle-list
        paths: ["/api/v1/shuttles"]
        methods: ["GET"]
        strip_path: false

  - name: parcel-write-service
    url: http://parcel-spring:8080
    connect_timeout: 2000
    read_timeout: 8000
    write_timeout: 8000
    retries: 0 # BẮT BUỘC: tuyệt đối không tự retry lệnh ghi POST không đẳng lũy!
    routes:
      - name: parcel-dispatch
        paths: ["/api/v1/parcels"]
        methods: ["POST"]
        strip_path: false

plugins:
  # 5.1: log truy cập JSON ra stdout (xoay vòng bằng Docker + gom bằng Fluent Bit/Alloy)
  - name: file-log
    config:
      path: /dev/stdout

  # 5.1: tuỳ chọn đẩy bất đồng bộ theo lô (hàng đợi RAM có trần để collector chậm không kẹt khách)
  - name: http-log
    config:
      http_endpoint: http://log-collector:8088/ingest
      method: POST
      timeout: 1000
      queue:
        max_batch_size: 50
        max_coalescing_delay: 2
        max_entries: 1000

  # 5.2: chỉ số Prometheus RED (giữ per_consumer: false tránh nổ lực lượng nhãn!)
  - name: prometheus
    config:
      per_consumer: false
      status_code_metrics: true
      latency_metrics: true
      bandwidth_metrics: true
      upstream_health_metrics: true

  # 5.3: xoá X-Correlation-ID giả từ client TRƯỚC KHI correlation-id chạy
  # (pre-function ưu tiên 1000000 &gt; correlation-id 100001; request-transformer 801 chạy quá muộn!)
  - name: pre-function
    config:
      access:
        - 'kong.service.request.clear_header("X-Correlation-ID")'

  # 5.3: Correlation ID trả ngược về cho client để tra nhanh khi khách báo lỗi
  - name: correlation-id
    config:
      header_name: X-Correlation-ID
      generator: uuid#counter
      echo_downstream: true

  # 5.3: đẩy span OpenTelemetry qua OTLP (Kong 3.8+/3.9+ dùng traces_endpoint; propagation.extract: [] chặn traceparent/-01 giả)
  - name: opentelemetry
    config:
      traces_endpoint: http://otel-collector:4318/v1/traces
      propagation:
        default_format: w3c
        extract: []
        inject: [w3c]
      resource_attributes:
        service.name: shuttleflow-kong-edge
      queue:
        max_batch_size: 100
        max_coalescing_delay: 2
        max_entries: 2000</code></pre>

<pre><code class="language-yaml"># docker-compose.yml (trích) + alert-rules.yml — Tách Status API của Kong 3.9 + xoay vòng log Docker + cảnh báo 5xx
# ---- docker-compose.yml ----
services:
  kong:
    image: kong:3.9
    environment:
      KONG_DATABASE: "off"
      KONG_DECLARATIVE_CONFIG: /kong/kong.yml
      KONG_PROXY_LISTEN: "0.0.0.0:8000"
      KONG_ADMIN_LISTEN: "127.0.0.1:8001"     # TUYỆT ĐỐI không mở Admin API ra 0.0.0.0!
      KONG_STATUS_LISTEN: "0.0.0.0:8100"      # chỉ trong mạng Docker nội bộ (KHÔNG publish ra Internet)
      KONG_TRACING_INSTRUMENTATIONS: "all"
      KONG_TRACING_SAMPLING_RATE: "0.05"      # lấy mẫu 5% tại biên (tránh để 1.0 trên production)
    ports:
      - "127.0.0.1:8000:8000"
    logging:
      driver: json-file
      options:
        max-size: "20m"                       # chặn sự cố đầy đĩa VPS (no space left on device)
        max-file: "5"

# ---- alert-rules.yml (Prometheus / Alertmanager) ----
groups:
  - name: gateway-ch5-alerts
    rules:
      - alert: GatewayRouteHigh5xxRate
        expr: |
          (
            sum by (route) (rate(kong_http_requests_total{code=~"5.."}[5m]))
            /
            sum by (route) (rate(kong_http_requests_total[5m]))
          ) &gt; 0.05
          and
          sum by (route) (rate(kong_http_requests_total[5m])) &gt; 0.2 # &gt;= 0.2 req/s, tương đương tối thiểu 60 request trong cửa sổ 5 phút (cùng nguyên tắc sàn lưu lượng như total &gt;= 20 ở T9)
        for: 2m
        labels:
          severity: page
        annotations:
          summary: "High 5xx rate on route {{ $labels.route }} (excludes 429/404, traffic floor active)"</code></pre>

<pre><code class="language-bash"># Lệnh tự kiểm sau khi bạn chạy docker compose up -d trên máy mình:
KEY_FREE=key-free-01
# 1) Gọi qua cổng công khai -&gt; thấy header X-Correlation-ID mới được trả ngược về
curl -i "http://127.0.0.1:8000/api/v1/shuttles" -H "x-api-key: $KEY_FREE"
# 2) Xác nhận /metrics KHÔNG mở trên cổng công khai :8000 (phải trả 404)
curl -i "http://127.0.0.1:8000/metrics"
# 3) Kéo chỉ số Prometheus từ cổng Status API nội bộ :8100 trong mạng Docker
docker compose exec kong curl -s "http://127.0.0.1:8100/metrics" | grep -E "kong_http_requests_total|kong_upstream_latency_ms_bucket"
# 4) Chạy nhanh phễu khoanh vùng 4 bước bằng jq trên log JSON stdout của Kong (--no-log-prefix bỏ tiền tố "kong-1  | ")
docker compose logs --no-log-prefix --tail=200 kong | grep '^{' | jq -c 'select(.response.status &gt;= 500) | {route: .route.name, status: .response.status, kong_ms: .latencies.kong, proxy_ms: .latencies.proxy, target: (.tries[-1].ip // "none")}'</code></pre>

<p><strong>Điều bạn sẽ thấy khi chạy Kong 3.9 trên máy mình:</strong> lệnh #1 trả <code>200 OK</code> kèm header <code>X-Correlation-ID</code> mới sinh; lệnh #2 trả <code>404 Not Found</code> khẳng định chỉ số Prometheus không lộ ra cổng công khai; lệnh #3 in ra bộ đếm <code>kong_http_requests_total</code> cùng ba histogram độ trễ tách khúc từ cổng nội bộ <code>8100</code> mà không bùng nổ nhãn theo từng consumer; và lệnh #4 lọc ngay trong vài giây tuyến nào đang lỗi <code>5xx</code>, độ trễ nằm ở <code>kong</code> hay <code>proxy</code> cùng địa chỉ bản sao upstream đang hỏng. (Vì Kong 3.9.5 chưa chạy trực tiếp trên máy soạn, bạn hãy đối chiếu chính xác tên trường xuất thực tế của <code>/metrics</code> và <code>file-log</code> trên container của mình với <a href="https://developer.konghq.com/gateway/" target="_blank" rel="noopener">tài liệu chính thức Kong Gateway</a>, đồng thời luôn gắn thêm một lớp lọc che bí mật thứ hai ở Fluent Bit hoặc Grafana Alloy!)</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Đặt Prometheus, Grafana, Loki hay Jaeger đi qua đúng API Gateway mà chúng đang canh giữ.</strong> Tuyệt đối không định tuyến công cụ giám sát của chính bạn qua cùng cụm Kong công khai mà nó theo dõi! Khi chính Kong dính lỗi cấu hình, nghẽn CPU hay đứt mạng (giống cách công cụ nội bộ của Meta mất đường truy cập trong sự cố ngày 04/10/2021), toàn bộ bảng điều khiển, log và chuông cảnh báo của bạn cũng biến mất đúng phút bạn cần chúng nhất. Hãy giữ tầng quan sát trên mạng nội bộ tách biệt hoặc đường truy cập ngoài băng (out-of-band), khoá Admin API (<code>:8001</code>) cùng Status API (<code>:8100</code>) chỉ nghe nội bộ, và đặt ít nhất một đầu dò kiểm sống (uptime probe) từ ngoài VPS.</p></div>

<h3>🚀 Thử thách thêm</h3>
<ul>
  <li><strong>Thử thách A — Tự tính phân vị p95 từ Histogram kiểu PromQL:</strong> thêm một hàm vào <code>02-reference-ch5-observability.mjs</code> tính nội suy tuyến tính <code>p95</code> từ các xô <code>kong_upstream_latency_ms_bucket</code> (y hệt công thức <code>histogram_quantile(0.95, ...)</code> của Prometheus) cho tuyến <code>shuttle-list</code> trước và trong lúc <code>shuttle-b</code> lỗi, chứng minh p95 vọt từ <code>&lt; 25 ms</code> lên <code>&gt; 100 ms</code> trong khi p95 của <code>kong_kong_latency_ms</code> vẫn giữ dưới <code>5 ms</code>.</li>
  <li><strong>Thử thách B — Nâng cấp cổng kiểm chính sách CI cho Chương 5:</strong> mở rộng <code>scripts/policy-check.mjs</code> từ Mốc dự án 4 để CI đánh rớt mọi Pull Request có <code>kong.yml</code> bật <code>per_consumer: true</code> trên <code>prometheus</code>, đặt <code>KONG_TRACING_SAMPLING_RATE: "1.0"</code> trên production, publish <code>KONG_ADMIN_LISTEN</code> hay <code>KONG_STATUS_LISTEN</code> ra cổng công khai, bật <code>key_in_query: true</code> trên <code>key-auth</code>, hoặc quên xoay vòng log Docker (<code>max-size</code>/<code>max-file</code>).</li>
  <li><strong>Thử thách C — Mô phỏng cảnh báo "Mất lưu lượng im lặng" (Zero-Traffic Alert):</strong> mở rộng <code>evaluateAlert</code> trong <code>02-reference-ch5-observability.mjs</code> để phát hiện sự cố im lặng khi tổng lưu lượng tụt từ <code>&gt; 50 lượt/phút</code> xuống <code>0 lượt/phút</code> qua hai cửa sổ liên tiếp — bắt trúng trường hợp DNS hay bộ cân bằng tải sập trước khi request kịp chạm tới Kong (khiến tỉ lệ <code>5xx</code> trông như <code>0%</code>!).</li>
</ul>

<h3>🛠 Mốc dự án 5 — Bộ quan sát đầy đủ, cảnh báo sạch và sổ tay khoanh vùng cho dự án xuyên suốt</h3>
<p>Xây nối tiếp trực tiếp từ tag <code>milestone-4</code> bạn đã nộp ở <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-4-5-lab">Lab 4</a>. Ở Mốc 4 bạn đã làm cổng nhanh, gọn và chịu suy giảm tốt hơn; sang Mốc 5, bạn gắn cho cổng đôi mắt "chụp X-quang" hoàn chỉnh — log JSON đã che bí mật, dashboard chỉ số RED, lần vết xuyên dịch vụ, cảnh báo không báo giả và sổ tay khoanh vùng sự cố trong 5 phút.</p>

<p class="note-ct"><strong>Hướng dẫn cho Cổng vào LabFlow (dự án LabFlow AI của bạn):</strong> mục này CHỈ nêu yêu cầu, ranh giới kiến trúc và tiêu chí đạt — KHÔNG viết lời giải sẵn. Với Cổng vào LabFlow, hãy bật log truy cập JSON có cấu trúc (<code>file-log</code> ra <code>/dev/stdout</code> kèm xoay vòng Docker <code>max-size</code>/<code>max-file</code> để VPS không bao giờ dính <code>no space left on device</code>, cộng luật lọc ở tầng shipper — Fluent Bit hoặc Grafana Alloy — che sạch <code>Authorization</code>, <code>x-api-key</code>, <code>Cookie</code> và mọi bí mật LLM/R2 trước khi đẩy vào Loki); bật plugin mã nguồn mở <code>prometheus</code> với <code>per_consumer: false</code> và chỉ nghe <code>KONG_STATUS_LISTEN</code> trong mạng Docker nội bộ (tuyệt đối không mở <code>:8100</code> hay Admin <code>:8001</code> ra Internet); dựng bảng điều khiển Grafana RED 4 hàng tách bạch <code>kong_kong_latency_ms</code> với <code>kong_upstream_latency_ms</code> cho các tuyến phòng lab, đặt lịch, IoT và AI; bật <code>pre-function</code> (xoá <code>X-Correlation-ID</code> giả từ client) + <code>correlation-id</code> (<code>echo_downstream: true</code>) cùng <code>opentelemetry</code> (<code>traces_endpoint</code>, <code>propagation.extract: []</code>, <code>KONG_TRACING_SAMPLING_RATE: "0.05"</code>) để một lượt đặt phòng LabFlow lần vết liền mạch từ Kong &rarr; service đặt lịch Spring Boot &rarr; service phòng/thông báo Node.js; lưu tối thiểu 3 luật cảnh báo Prometheus vào Git (<code>GatewayRouteHigh5xxRate</code> có sàn lưu lượng loại trừ <code>429</code>/<code>404</code>, <code>GatewayUpstreamTimeoutSpike</code> và <code>GatewayKongLatencyHigh</code>); và viết sổ tay khoanh vùng 4 bước cụ thể trong <code>docs/runbook-ch5-observability.md</code>.</p>

<table>
  <thead>
    <tr><th>Đề tài dự án (chọn từ Bài 0.8)</th><th>Phần bạn xây ở Mốc dự án 5</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Mặc định — Cổng vào LabFlow</strong></td><td>Log JSON stdout + lớp che bí mật ở shipper (không rò JWT/API key) + xoay vòng Docker; khoá <code>/metrics</code> nội bộ + dashboard RED 4 hàng; <code>X-Correlation-ID</code> + trace OTel nối Kong &rarr; Spring Boot &rarr; Node.js; 3 luật cảnh báo sạch + sổ tay khoanh vùng 4 bước.</td></tr>
    <tr><td><strong>Biến thể 1 — API Thời tiết / Tỉ giá theo gói</strong></td><td>Log JSON che <code>x-api-key</code> và chặn <code>?apikey=</code> trên URL; chỉ số Prometheus tách riêng <code>429</code> với <code>5xx</code> theo gói <code>plan</code> (<code>free</code>/<code>pro</code>, không dùng consumer ID thô); tách độ trễ bắt nhà cung cấp tỉ giá chậm; cảnh báo khi <code>504</code> tăng đột biến.</td></tr>
    <tr><td><strong>Biến thể 2 — Đặt vé sự kiện / Homestay</strong></td><td>Đẩy log bất đồng bộ + che sạch PII và token thanh toán; dashboard RED theo dõi p95/p99 tuyến thanh toán và xác nhận <code>retries: 0</code> cho <code>POST</code> giữ ghế; trace OTel nối Kong &rarr; đặt vé &rarr; webhook thanh toán; sổ tay cô lập đúng một bản sao giữ ghế bị nghẽn.</td></tr>
    <tr><td><strong>Biến thể 3 — BFF Nền tảng học tập (Web + Mobile)</strong></td><td>Tách khung RED riêng cho <code>web-bff</code> với <code>mobile-bff</code>; biểu đồ thác chứng minh Kong &rarr; BFF &rarr; 3 service hạ nguồn dùng chung 1 <code>traceId</code> (không span mồ côi); cảnh báo phân biệt BFF suy giảm một phần với lỗi <code>5xx</code> chí mạng.</td></tr>
    <tr><td><strong>Biến thể 4 — Cổng Thương mại điện tử mini</strong></td><td>Log JSON đã che bí mật + dấu vân tay SHA-256; chặn bùng nổ nhãn Prometheus trước bot quét mã sản phẩm (mẫu <code>/products/:id</code>); lần vết xuyên suốt Kong &rarr; đơn hàng &rarr; kho &rarr; thông báo; luật cảnh báo có sàn lưu lượng chống báo giả ban đêm.</td></tr>
    <tr><td><strong>Biến thể 5 — Tự chọn (SWP391 / cá nhân)</strong></td><td>Áp đủ cả bốn trụ cột Chương 5 (log JSON sạch bất đồng bộ + xoay vòng, Prometheus RED nội bộ + trần lực lượng nhãn, Root Span ở biên công khai + echo <code>X-Correlation-ID</code> + lan truyền liền mạch, và luật cảnh báo trong Git + sổ tay Triage 4 bước) rồi ghi chú điều chỉnh trong <code>README.md</code>.</td></tr>
  </tbody>
</table>

<p><strong>Cấu trúc thư mục gợi ý cho Mốc dự án 5 (nối tiếp Mốc 4):</strong></p>
<pre><code class="language-text">my-api-gateway-project/
├── docker-compose.yml                  # kong:3.9 (KONG_STATUS_LISTEN nội bộ, xoay vòng log, biến OTel) + prometheus + grafana + loki + otel-collector
├── gateway/
│   └── kong.yml                        # Bổ sung file-log/http-log, prometheus (per_consumer: false), pre-function + correlation-id, opentelemetry (propagation.extract: [])
├── observability/
│   ├── prometheus.yml                  # Kéo kong:8100/metrics mỗi 15 giây
│   ├── alert-rules.yml                 # 3+ luật cảnh báo sạch (5xx có sàn lưu lượng, upstream 504, kong latency, mất lưu lượng)
│   ├── otel-collector.yml              # Nhận OTLP HTTP/gRPC -&gt; đẩy sang Jaeger/Tempo
│   └── grafana-gateway-red.json        # Bản xuất JSON dashboard RED 4 hàng (Tổng quan, RED theo route, Tách lỗi, Tài nguyên)
├── docs/
│   ├── adr-04-transform-cache-bff.md   # Từ Mốc dự án 4
│   └── runbook-ch5-observability.md    # Phễu Triage 4 bước (Bán kính -&gt; Tách lỗi -&gt; Cô lập bản sao -&gt; Nhảy Correlation ID)
├── scripts/
│   ├── policy-check.mjs                # Nâng cấp: chặn per_consumer:true, sampling=1.0, hở /metrics, thiếu xoay vòng log
│   └── ch5-obs-audit.sh                # Kiểm curl tự động: log sạch bí mật, :8000/metrics 404, :8100/metrics 200, echo CID, 1 trace
└── NOTES.md                            # Ghi thêm 2 câu tổng kết Chương 5</code></pre>

<div class="callout ok">
  <p><strong>🎯 Mốc dự án 5 — Đạt khi:</strong></p>
  <ul>
    <li>Trong Git có commit/tag <code>milestone-5</code> đủ <code>docker-compose.yml</code> đã cập nhật, <code>gateway/kong.yml</code> vượt qua <code>deck file validate</code>, <code>observability/prometheus.yml</code>, <code>observability/alert-rules.yml</code>, <code>observability/otel-collector.yml</code>, tệp xuất dashboard Grafana JSON, <code>docs/runbook-ch5-observability.md</code>, bản nâng cấp <code>scripts/policy-check.mjs</code> và <code>scripts/ch5-obs-audit.sh</code>.</li>
    <li>Chạy <code>scripts/ch5-obs-audit.sh</code> chứng minh không có token/API key thô trong log, <code>:8000/metrics</code> trả <code>404</code> còn cổng nội bộ <code>:8100/metrics</code> có đủ histogram tách khúc và nhãn <code>source</code> với lực lượng nhãn bị chặn trần, và mọi phản hồi đều trả ngược <code>X-Correlation-ID</code>.</li>
    <li>Bắn một lượt gọi xuyên nhiều service tạo ra ĐÚNG MỘT biểu đồ thác liền mạch từ Kong xuống các service phía sau, và khi cố tình làm hỏng hoặc làm chậm một bản sao upstream thì bạn khoanh trúng đúng bản sao và dòng log lỗi ứng dụng trong dưới 2 phút bằng sổ tay 4 bước.</li>
    <li><code>NOTES.md</code> có đủ hai câu tự viết cho Chương 5: <em>log gateway, chỉ số RED, lần vết từ biên và cảnh báo sạch giải bài toán gì</em>, và <em>cấu hình sai một tham số (ghi log đồng bộ, <code>per_consumer: true</code>, tin <code>traceparent</code> từ khách hay thiếu sàn lưu lượng) thì hỏng điều gì</em>.</li>
  </ul>
</div>

<h3>Ở công ty làm thế nào</h3>
<ul>
  <li><strong>Cấu hình quan sát nằm trong Git ngay cạnh <code>kong.yml</code>:</strong> tệp scrape Prometheus, <code>alert-rules.yml</code>, bản xuất JSON dashboard Grafana và bộ lọc che bí mật đều đi qua Pull Request có người duyệt và chạy thử trên staging — nhiều đội kiểm thử tự động biểu thức cảnh báo bằng <code>promtool test rules</code> trước khi đẩy để cảnh báo nhiễu không bao giờ lọt sang PagerDuty hay Slack.</li>
  <li><strong>Che bí mật hai lớp và khoá chặt đường quản trị:</strong> gateway vừa hạn chế ghi bí mật (<code>key_in_query: false</code>, không ghi header thô), vừa có lớp lọc biểu thức chính quy thứ hai ở shipper (Fluent Bit / Grafana Alloy); cổng Admin API (<code>:8001</code>) và Status API (<code>:8100</code>) tuyệt đối không mở ra Internet.</li>
  <li><strong>Mọi cảnh báo gọi trực ca đều phải đính kèm sổ tay xử lý (runbook):</strong> không luật nào được phép đánh thức người trực nếu thiếu sàn lưu lượng tối thiểu, thiếu thời gian giữ trạng thái <code>for:</code>, hoặc thiếu đường dẫn tới sổ tay khoanh vùng 4 bước có sẵn câu truy vấn LogQL/PromQL.</li>
  <li><strong>Số liệu quan sát làm cổng gác cho phát hành canary:</strong> trước khi tăng lưu lượng bản mới từ 5% lên 50% (học tiếp ở Chương 6), hệ thống tự kiểm độ trễ <code>p95</code> theo từng route (cả <code>kong</code> lẫn <code>upstream</code>) và tỉ lệ <code>5xx</code> từ Prometheus của Kong — hễ vượt ngưỡng là tự động quay lui.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>[Intern / Fresher] "Khách báo 10 phút trước bấm thanh toán bị lỗi HTTP <code>500</code>. Bắt đầu từ API Gateway, bạn khoanh vùng nguyên nhân gốc trong 5 phút như thế nào?"</strong>
    <br /><em>Câu trả lời mẫu:</em> Đi theo phễu khoanh vùng 4 bước chỉ-đọc trên log JSON và chỉ số của gateway: (1) xác định bán kính ảnh hưởng bằng cách gom số lỗi <code>5xx</code> theo <code>route</code> xem chỉ một tuyến hay toàn cổng bị lỗi; (2) tách lỗi cổng hay hạ nguồn bằng cách so <code>latencies.kong</code> với <code>latencies.proxy</code> và xem <code>upstream_status</code> (nếu <code>upstream_status</code> là <code>null</code> hoặc <code>latencies.kong</code> vọt cao thì lỗi ở Kong/plugin; nếu <code>upstream_status</code> là <code>500</code> và <code>proxy</code> cao thì lỗi ở backend); (3) gom lỗi theo <code>upstream_addr</code> để kiểm xem chỉ một bản sao bệnh (như <code>shuttle-b</code>) hay cả cụm; (4) lấy một mã <code>X-Correlation-ID</code> (hoặc <code>trace_id</code>) lỗi rồi tra đúng mã đó trong log ứng dụng và biểu đồ thác của bản sao đang hỏng.
    <br /><em>Câu hỏi đào sâu "vì sao":</em> "Vì sao phải đọc log gateway TRƯỚC khi SSH vào một container backend ngẫu nhiên?"
    <br /><em>Lỗi trả lời hay gặp:</em> Lao thẳng vào khởi động lại container hoặc grep đại một pod backend mà chưa chứng minh request có thực sự đi vào pod đó hay bản sao nào mới là thủ phạm.</li>
  <li><strong>[Fresher &rarr; 1–2 năm] "Vừa bật plugin <code>prometheus</code> của Kong kèm <code>per_consumer: true</code> và gắn nhãn URL tuỳ biến thì máy chủ Prometheus bị hết RAM (OOM) ngay trong đêm. Vì sao?"</strong>
    <br /><em>Câu trả lời mẫu:</em> Do bùng nổ lực lượng nhãn (High-Cardinality Label Explosion). Mỗi tổ hợp giá trị nhãn khác nhau đẻ ra một chuỗi thời gian (time series) riêng trong RAM của Prometheus và bộ nhớ chia sẻ <code>lua_shared_dict</code> của Kong. Đưa giá trị không bị chặn trần — như hàng nghìn mã consumer, đường dẫn động chứa ID (<code>/shuttles/item-123</code>), hay hàng loạt đường quét <code>404</code> từ bot (<code>/wp-admin/probe-99</code>) — vào nhãn sẽ nhân số series lên hàng trăm lần. Cách sửa là giữ <code>per_consumer: false</code>, chỉ gắn nhãn theo mẫu route cố định (gom mọi 404 lạ vào một nhóm <code>unmatched</code>), dùng nhãn gói <code>plan</code> có ít giá trị (<code>free</code>/<code>pro</code>) và để chi tiết từng consumer nằm trong log JSON.
    <br /><em>Câu hỏi đào sâu "vì sao":</em> "Vì sao ngoài chuyện lực lượng nhãn, ta còn bắt buộc phải chặn <code>/metrics</code> trên cổng proxy công khai?"
    <br /><em>Lỗi trả lời hay gặp:</em> Tưởng chỉ số Prometheus chỉ là vài con số đếm vô hại, quên mất việc phơi <code>/metrics</code> làm lộ toàn bộ danh sách route nội bộ, lưu lượng thật và tình trạng máy chủ hạ nguồn (OWASP API8:2023), đồng thời mở cửa cho kẻ xấu cào liên tục gây tốn CPU.</li>
  <li><strong>[1–2 năm] "Biểu đồ thác trên Jaeger bị đứt ngay sau service Spring Boot — Kong với Spring chung một trace, nhưng service gửi thông báo Node.js lại nhảy sang trace mới hoàn toàn. Thêm nữa lúc có đợt lưu lượng cao, hoá đơn lưu trace tăng vọt 20 lần. Hai lỗi ở đâu?"</strong>
    <br /><em>Câu trả lời mẫu:</em> Lỗi 1 (Trace bị gãy / Span mồ côi): service Spring Boot quên truyền tiếp header W3C <code>traceparent</code> (với <code>parent-id</code> được cập nhật thành <code>spanId</code> của chính Spring Boot) trong lời gọi HTTP sang Node.js, nên Node.js không thấy ngữ cảnh cha và tự sinh <code>traceId</code> mới. Lỗi 2 (Ngập lụt lấy mẫu ép buộc — Forced-Sampling Flood): cổng rìa công khai tin vào header <code>traceparent</code> từ Internet, để khách bên ngoài hoặc bot gửi cờ <code>-01</code> ép ghi 100% trace thay vì tuân theo tỉ lệ lấy mẫu biên (ví dụ 5%). Tại rìa công khai luôn phải sinh mới hoặc ghi đè header trace không đáng tin.
    <br /><em>Câu hỏi đào sâu "vì sao":</em> "Nếu trên production chỉ lấy mẫu 5% trace, làm sao ta vẫn điều tra được ca khiếu nại của một khách hàng cụ thể rơi vào 95% không có trace?"
    <br /><em>Lỗi trả lời hay gặp:</em> Tăng tỉ lệ lấy mẫu lên 100% trên production (làm sập kho lưu trữ và băng thông), thay vì giữ <code>X-Correlation-ID</code> phủ 100% trên mọi dòng log truy cập lẫn log ứng dụng kết hợp lấy mẫu biên 5% (hoặc lấy mẫu đuôi — tail-based sampling ở OTel Collector để giữ 100% các ca lỗi/chậm).</li>
  <li><strong>[3+ năm] "Hãy thiết kế chiến lược quan sát và cảnh báo cho cụm API Gateway nhiều node chịu tải 500 req/s sao cho kỹ sư trực ca không kiệt sức vì báo động giả VÀ bản thân hệ thống quan sát không bao giờ kéo sập production."</strong>
    <br /><em>Câu trả lời mẫu:</em> Trước hết cô lập hoàn toàn đường dữ liệu quan sát: đẩy log và span OTel bất đồng bộ qua hàng đợi RAM có trần (chấp nhận rớt log/span khi kho lưu bị nghẽn thay vì làm treo vòng lặp sự kiện; bật xoay vòng đĩa nếu ghi ra stdout) và triển khai Prometheus/Alertmanager/Loki/Grafana ngoài băng (out-of-band) không đi qua đúng gateway chúng canh giữ. Đo bộ chỉ số RED theo từng route với histogram tách <code>kong</code>/<code>upstream</code>, chặn trần lực lượng nhãn và theo dõi luôn bộ đếm sức khoẻ telemetry (<code>dropped_logs</code>, <code>dropped_spans</code>). Chỉ đánh thức người trực khi có triệu chứng ảnh hưởng khách hàng — tỉ lệ <code>5xx</code> tăng kéo dài (trên Kong 3.9 thật tách lỗi cổng bằng <code>source=~"exit|error"</code> — hoặc <code>source!="service"</code> — khỏi <code>source="service"</code>, còn <code>source="kong"</code> chỉ là nhãn đơn giản hoá trong bộ mô phỏng Node.js; đồng thời loại bỏ <code>429</code>/<code>404</code>) kèm sàn lưu lượng tối thiểu và <code>for: 2m</code>, cộng đầu dò mất lưu lượng từ ngoài — còn bão <code>429</code> hay cảnh báo một bản sao yếu chỉ đẩy sang kênh Slack theo dõi.
    <br /><em>Câu hỏi đào sâu "vì sao":</em> "Khi một lệnh <code>POST</code> chậm vượt <code>read_timeout</code> của Kong, vì sao CSDL phía sau vẫn có thể ghi xong giao dịch — và đặt <code>retries &gt; 0</code> làm sự cố tệ thêm ra sao?"
    <br /><em>Lỗi trả lời hay gặp:</em> Tưởng gateway đóng kết nối TCP là giao dịch phía backend tự động huỷ (sinh ra "request xác sống" — zombie write), và quên tắt mặc định <code>retries: 5</code> của Kong trên các tuyến <code>POST</code> không đẳng lũy.</li>
</ol>

<p><strong>Bước tiếp theo:</strong> củng cố phản xạ Chương 5 qua 8 câu tình huống ở <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-5-6-quiz">Kiểm tra Chương 5 (5.6)</a>, rồi bước sang nâng cấp API không làm vỡ client và phát hành an toàn trong <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-6-1-versioning">Chương 6 (Bài 6.1 — Versioning)</a> và <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-6-2-canary">Bài 6.2 — Phát hành canary</a> (ta cũng sẽ đi sâu hơn vào khoá chặt Admin/Status API ở <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-8-3-bao-mat-admin">Bài 8.3</a>).</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Chạy nguyên bản mã khởi đầu: <code>node chay/api-gateway-5-5-lab/01-starter-ch5-observability.mjs</code>. Xác nhận mã thoát <code>1</code>, điểm <code>LAB 5 STARTER SCORE: 1/10</code> và quan sát rõ cả 9 lỗi trong <code>T2</code>–<code>T10</code> (chậm <code>280ms</code> do ghi log đồng bộ, <code>leakedSecret=true crlfInjected=true</code>, <code>publicMetricsStatus=200 seriesCount=53</code>, <code>trustedForged=true traceFragments=2</code>, <code>sampledFrom20Forced=20/20</code>, <code>alert2am=true writeExecs=3</code> và <code>route=unknown</code>).</li>
<li>Chép <code>01-starter-ch5-observability.mjs</code> sang tệp làm việc của bạn rồi vá dần theo từng trụ cột: (a) log JSON + tách 3 khúc độ trễ + hàng đợi bất đồng bộ có trần + che bí mật/CRLF (<code>T2–T4</code>), (b) 3 histogram Prometheus + nhãn <code>source</code> + khoá <code>/metrics</code> công khai + chặn lực lượng nhãn theo mẫu route (<code>T5–T6</code>), (c) sinh mới Root Span/CID ở rìa công khai + echo CID + sửa lan truyền <code>parcel-spring &rarr; notify-node</code> + lấy mẫu biên 20% + hàng đợi OTel bất đồng bộ (<code>T7–T8</code>), và (d) cảnh báo <code>5xx</code> có sàn lưu lượng + <code>retries: 0</code> trả <code>504</code> + phễu khoanh vùng 4 bước (<code>T9–T10</code>). Khi chuyển sang hàng đợi <code>spanQueue</code> bất đồng bộ (hoặc đổi tên <code>rawAccessLines</code>/<code>metricSeries</code> thành <code>jsonAccessLogs</code>/<code>reqCounters</code>), nhớ trả thêm <code>flushQueues</code> (và <code>stop</code>, cùng tên mảng/Map mới nếu đổi) từ <code>createStarterGateway()</code> để bộ chấm <code>main()</code> xả sạch span trước khi kiểm <code>T7</code>/<code>T8</code>. Chạy lại sau mỗi trụ cột.</li>
<li>Chạy <code>node chay/api-gateway-5-5-lab/02-reference-ch5-observability.mjs</code> để xác nhận <code>10/10</code> (mã thoát <code>0</code>), rồi chạy <code>node chay/api-gateway-5-5-lab/03-live-curl-audit.mjs</code> để xem tận mắt kết quả <code>curl</code> thật: dòng log JSON đã che bí mật, <code>404</code> trên cổng <code>:21420/metrics</code> so với histogram trên cổng nội bộ <code>:21421</code>, biểu đồ thác 3 span liền mạch, <code>504</code> với <code>backendWriteExecs=1</code> và phễu khoanh vùng chỉ thẳng bản sao <code>shuttle-b</code>.</li>
<li>Áp Mốc dự án 5 vào repo dự án xuyên suốt của bạn, chạy <code>deck file validate</code> cùng <code>scripts/ch5-obs-audit.sh</code>, cập nhật <code>NOTES.md</code> rồi gắn tag <code>milestone-5</code>.</li>
</ol>
<p><strong>Đạt khi:</strong> tệp starter bạn tự vá in đủ <code>10/10</code> không còn dòng <code>[FAIL]</code> với mã thoát <code>0</code>; chạy <code>03-live-curl-audit.mjs</code> xác nhận log JSON che sạch bí mật kèm dấu vân tay <code>sha256</code>, <code>:21420/metrics</code> trả <code>404</code> còn <code>:21421/metrics</code> xuất đủ histogram tách khúc, 3 span nối chung một <code>traceId</code>, <code>504</code> với <code>backendWriteExecs=1</code> và phễu 4 bước chỉ đúng <code>127.0.0.1:21423</code> (<code>DB_POOL_EXHAUSTED_ON_REPLICA_B</code>); đồng thời repo dự án đã có tag <code>milestone-5</code>.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">3-part gateway latency split (Tách 3 khúc độ trễ)</span><span class="v">Tách tổng thời gian <code>request</code> thành <code>kong</code> (xử lý ở cổng/plugin) và <code>proxy</code> (thời gian chờ upstream) để khoanh vùng nguồn lỗi trong vài giây.</span></div>
  <div class="kv"><span class="k">Bounded async telemetry queue (Hàng đợi telemetry bất đồng bộ có trần)</span><span class="v">Tách việc gửi log/span khỏi luồng HTTP của khách bằng hàng đợi RAM giới hạn kích thước — chấp nhận rớt telemetry khi nghẽn thay vì kéo chậm hay làm tràn RAM gateway.</span></div>
  <div class="kv"><span class="k">Case-insensitive redaction &amp; CRLF defense (Che bí mật &amp; chặn chèn dòng log)</span><span class="v">Thay <code>Authorization</code>, <code>X-Api-Key</code>, <code>Cookie</code> và tham số query nhạy cảm thành <code>[REDACTED]</code> bất kể chữ hoa/thường, kết hợp xuất JSON để vô hiệu hoá ký tự xuống dòng giả.</span></div>
  <div class="kv"><span class="k">High-Cardinality Label Explosion (Bùng nổ lực lượng nhãn)</span><span class="v">Lỗi đưa giá trị không giới hạn (URL động, consumer ID, đường quét 404 của bot) vào nhãn Prometheus làm nhân số chuỗi thời gian tới mức hết RAM.</span></div>
  <div class="kv"><span class="k">Public-Edge Root Span (Nhịp gốc tại rìa công khai)</span><span class="v">Sinh mới W3C <code>traceparent</code> và <code>X-Correlation-ID</code> tại cổng giáp Internet thay vì tin header giả hoặc cờ ép lấy mẫu <code>-01</code> từ ngoài gửi vào.</span></div>
  <div class="kv"><span class="k">Orphan trace (Trace bị gãy / Span mồ côi)</span><span class="v">Hiện tượng một đường lần vết bị cắt làm nhiều mảnh rời rạc khi một service ở giữa quên truyền tiếp header <code>traceparent</code> sang service kế tiếp.</span></div>
  <div class="kv"><span class="k">Traffic-floor 5xx alert (Cảnh báo 5xx có sàn lưu lượng)</span><span class="v">Luật gọi trực ca yêu cầu đồng thời tỉ lệ <code>5xx</code> vượt ngưỡng (đã loại <code>429</code>/<code>404</code>) và đủ lưu lượng tối thiểu để lỗi lẻ lúc 2 giờ sáng không gây báo động giả.</span></div>
  <div class="kv"><span class="k">4-step Triage funnel (Phễu khoanh vùng 4 bước)</span><span class="v">Quy trình điều tra chỉ-đọc theo thứ tự chặt: Bán kính ảnh hưởng (<code>route</code>) &rarr; Tách lỗi (<code>kong</code> vs. <code>proxy</code>) &rarr; Cô lập bản sao (<code>upstream_addr</code>) &rarr; Nhảy sang log ứng dụng (<code>X-Correlation-ID</code>).</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Xuất log truy cập dạng JSON tách 3 khúc độ trễ (<code>request</code>/<code>kong</code>/<code>proxy</code>) kèm <code>upstream_status</code>, che bí mật không phân biệt hoa/thường trên cả header lẫn query string, và đẩy log bất đồng bộ qua hàng đợi có trần (hoặc stdout có xoay vòng + shipper) để telemetry không bao giờ làm chậm khách.</li>
  <li>Chỉ phục vụ Prometheus <code>/metrics</code> trên cổng trạng thái nội bộ (khoá hoàn toàn khỏi cổng công khai), tách 3 histogram độ trễ cùng nhãn <code>source</code> (trong bộ mô phỏng Node.js đơn giản hoá là <code>source="kong"</code> so với <code>source="service"</code>; còn trên Kong 3.9 thật lọc phản hồi do cổng tạo bằng <code>source=~"exit|error"</code> hoặc <code>source!="service"</code>), và chặn bùng nổ lực lượng nhãn bằng cách giữ <code>per_consumer: false</code> cùng tên mẫu route cố định.</li>
  <li>Xem mọi header lần vết từ Internet là không đáng tin: luôn sinh mới Root Span <code>traceId</code> và <code>X-Correlation-ID</code> (trả ngược về cho khách) tại rìa công khai, khoá tỉ lệ lấy mẫu biên chống ngập <code>-01</code>, truyền nối tiếp <code>traceparent</code> qua mọi service hạ nguồn và đệm span OTel bất đồng bộ.</li>
  <li>Chỉ viết luật cảnh báo gọi trực ca cho <code>5xx</code> thật có sàn lưu lượng tối thiểu (loại trừ <code>429</code>/<code>404</code>), chốt <code>retries: 0</code> cho lệnh ghi <code>POST</code> không đẳng lũy tránh trùng bản ghi, và khoanh vùng đúng bản sao hỏng trong vài phút bằng phễu Triage 4 bước.</li>
  <li>Giữ hệ thống giám sát tách biệt ngoài băng với gateway nó canh giữ, tự động kiểm định mọi quy tắc Chương 5 bằng <code>curl</code> trong CI, và khoá tiến độ dự án xuyên suốt tại tag <code>milestone-5</code>.</li>
</ul>

<a class="link-card" href="https://developer.konghq.com/gateway/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Kong Gateway</span><span class="lc-sub">Tra cứu chi tiết các plugin quan sát mã nguồn mở (file-log, http-log, prometheus, correlation-id, opentelemetry) và cấu hình Status API.</span></span>
</a>
<a class="link-card" href="https://developer.konghq.com/gateway/configuration/" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">Kong Gateway — Tham chiếu cấu hình</span><span class="lc-sub">Tài liệu chính thức cho các biến môi trường KONG_STATUS_LISTEN, KONG_ADMIN_LISTEN, KONG_TRACING_INSTRUMENTATIONS và KONG_TRACING_SAMPLING_RATE.</span></span>
</a>
<a class="link-card" href="https://developer.konghq.com/gateway/db-less-mode/" target="_blank" rel="noopener">
  <span class="lc-ico">📄</span>
  <span class="lc-body"><span class="lc-title">Kong Gateway — Chế độ DB-less &amp; Cấu hình khai báo</span><span class="lc-sub">Cách tệp khai báo _format_version: "3.0" quản lý service, upstream, passive health check và plugin quan sát trong Git.</span></span>
</a>
<a class="link-card" href="https://api-security.owasp.org/editions/2023/en/0x11-t10" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">OWASP API Security Top 10 (2023)</span><span class="lc-sub">Đọc mục API2:2023 (Lộ thông tin xác thực), API4:2023 (Cạn kiệt tài nguyên qua endpoint chậm) và API8:2023 (Cấu hình sai / hở /metrics).</span></span>
</a>
<a class="link-card" href="https://engineering.fb.com/2021/10/05/networking-traffic/outage-details/" target="_blank" rel="noopener">
  <span class="lc-ico">🔥</span>
  <span class="lc-body"><span class="lc-title">Meta Engineering — Báo cáo sự cố 04/10/2021</span><span class="lc-sub">Bài kỹ thuật chính thức của Meta về bán kính cháy lan cấu hình biên và lý do công cụ giám sát phải tách biệt ngoài băng.</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/HTTP" target="_blank" rel="noopener">
  <span class="lc-ico">🌐</span>
  <span class="lc-body"><span class="lc-title">MDN Web Docs — Chuẩn giao thức HTTP</span><span class="lc-sub">Tài liệu chuẩn về các mã trạng thái HTTP (401, 429, 500, 502, 503, 504) và header dùng trong log và chỉ số của API Gateway.</span></span>
</a>
</div>
`,
    },
    {
      title: "5.6 — Chapter 5 quiz|||5.6 — Kiểm tra Chương 5",
      slug: "api-gateway-5-6-quiz",
      type: "QUIZ",
      isFreePreview: true,
      description: "Tám câu tình huống tổng hợp Chương 5: đọc JSON access log và đẩy log bất đồng bộ, che bí mật trong log và tránh nổ nhãn Loki, phân vị p50/p95/p99 Prometheus theo route, tách tỉ lệ lỗi 429/4xx khỏi 5xx và khoá /metrics, Root Span OpenTelemetry cùng Correlation ID, ranh giới tin cậy chống ép lấy mẫu, cảnh báo 5xx kèm phễu timeout/zombie POST và quy trình khoanh vùng sự cố 4 bước trong 5 phút.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 5 · Quiz</span>
<h2>Chapter 5 quiz: eight access logging, Prometheus metrics, OpenTelemetry tracing, alerting, and triage scenarios</h2>
<p class="lead">Eight scenario-based questions covering every lesson in Chapter 5, ordered from JSON access logs, non-blocking log shipping, and secret redaction to Prometheus p50/p95/p99 latency histograms, error-rate separation, cardinality limits, OpenTelemetry Root Spans, trust boundaries, 5xx alerting, upstream timeout funnels, and 5-minute production triage. Time limit: 12 minutes — inspect every status code, latency split, PromQL expression, trace header, and timeout budget carefully.</p>

<div class="callout ok"><p>Aim for <strong>7/8</strong> before moving to <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-6-1-versioning">Lesson 6.1 — API versioning at the gateway</a>. The three mistakes that cause real on-call blind spots and cost points in backend interviews: turning on Kong <code>file-log</code>/<code>http-log</code> without redacting <code>x-api-key</code>/<code>Cookie</code>/<code>?apikey=</code> or capping disk/RAM queues, averaging quantiles (<code>avg(p95)</code>) or mixing <code>404</code>/<code>429</code> noise into <code>5xx</code> availability alerts without a traffic floor, and trusting incoming <code>traceparent</code>/<code>X-Correlation-ID</code> headers from the public Internet or allowing automatic retries on write routes (e.g., enabling <code>non_idempotent</code> in <code>KONG_NGINX_PROXY_PROXY_NEXT_UPSTREAM</code>, using <code>PUT</code>, or letting clients retry after <code>504</code>) with <code>retries &gt; 0</code> and no <code>Idempotency-Key</code> when an upstream times out.</p></div>

<h3>Self-check before you start</h3>
<p>Check these six items honestly before starting the timer. If any line feels fuzzy, spend two minutes reviewing the linked lesson first:</p>
<ul>
  <li>I can read a Kong JSON access log to separate gateway rejections (<code>401</code>/<code>429</code> with <code>latencies.proxy: -1</code> and no <code>upstream_status</code> field) from upstream failures (<code>502</code>/<code>504</code> with <code>upstream_status: &quot;502&quot;</code>/<code>&quot;504&quot;</code> and <code>latencies.proxy &gt;= 0</code>) and split <code>latencies.kong</code> vs. <code>latencies.proxy</code>, and I know why production favors <code>file-log</code> to <code>/dev/stdout</code> + Docker log rotation (<code>max-size</code>/<code>max-file</code>) + a shipper — or async batched <code>http-log</code> with a capped RAM queue (<code>max_entries</code>) — over synchronous logging (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-5-1-log">Lesson 5.1</a>).</li>
  <li>I can prevent credential leaks in gateway logs (<code>key_in_query: false</code>, knowing <code>kong.log.serialize()</code> only redacts <code>authorization</code>/<code>proxy-authorization</code> by default while leaving <code>apikey</code>/<code>x-api-key</code>/<code>cookie</code>/<code>set-cookie</code> and <code>request.querystring</code>/<code>uri</code>/<code>url</code> exposed, applying case-insensitive redaction at both gateway and shipper, and logging <code>consumer</code> or a one-way SHA-256 fingerprint instead of raw keys), stop CRLF Log Injection (CWE-117) with valid JSON output, and keep Grafana Loki labels low-cardinality (<code>env</code>, <code>app</code>, <code>service</code>, <code>status_class</code> — never <code>request_id</code> or raw URIs) (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-5-1-log">Lesson 5.1</a>).</li>
  <li>I know why global average latency hides slow tails and why <code>avg(p95)</code> across Kong nodes is mathematically invalid — always aggregate buckets first with <code>sum by (le, route) (rate(..._bucket[5m]))</code> before calling <code>histogram_quantile()</code> once — and how comparing <code>kong_kong_latency_ms</code> against <code>kong_upstream_latency_ms</code> isolates a slow gateway plugin/Redis call from a slow backend (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-5-2-metrics">Lesson 5.2</a>).</li>
  <li>I can separate <code>5xx</code> system errors (splitting <code>source=&quot;service&quot;</code> <code>500</code> from <code>source=&quot;error&quot;</code> <code>502</code>/<code>504</code>, while <code>401</code>/<code>429</code> gateway rejections emit <code>source=&quot;exit&quot;</code>) from <code>429</code> rate limits and <code>4xx</code> client noise, avoid High-Cardinality explosions (filling Kong&#39;s fixed-size <code>lua_shared_dict</code> and OOM-killing Prometheus TSDB) by keeping <code>per_consumer: false</code> and labeling by bounded route templates (never raw 404 URLs), and isolate <code>/metrics</code> onto the internal Status API port (<code>:8100</code>) instead of public port <code>8000</code> (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-5-2-metrics">Lesson 5.2</a>).</li>
  <li>I can explain why the API Gateway must open the OpenTelemetry Root Span while still keeping <code>correlation-id</code> (<code>echo_downstream: true</code>) for 100% log linking under sampling, recognize an orphan/broken trace when one service drops W3C <code>traceparent</code>, enforce a strict public-edge trust boundary (stripping/overwriting untrusted incoming <code>X-Correlation-ID</code> and <code>traceparent</code> to block Forced-Sampling Floods via flag <code>-01</code>), and isolate Collector outages with async bounded-queue OTLP export (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-5-3-tracing">Lesson 5.3</a>).</li>
  <li>I can write noise-free per-route <code>5xx</code> alerts with a minimum traffic floor, <code>for:</code> duration, and external out-of-band probes, maintain a strictly shrinking timeout funnel (<code>CDN &gt; Gateway &gt; Microservice &gt; DB</code>) to prevent silent <code>524</code>/<code>499</code> cuts and zombie duplicate writes (never enabling <code>non_idempotent</code> retries on writes, setting <code>retries: 0</code> as a guardrail alongside <code>Idempotency-Key</code>), and run the 4-step production triage funnel (<code>route × status</code> → <code>latencies.kong</code> vs. <code>latencies.proxy</code> → <code>tries[].ip</code> → <code>request.headers[&quot;x-correlation-id&quot;]</code>) in five minutes (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-5-4-canh-bao">Lesson 5.4</a> &amp; <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-5-5-lab">Lab 5</a>).</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap — the two groups of questions learners miss most often in Chapter 5.</strong> First, assuming observability plugins on <code>kong:3.9</code> OSS are safe and harmless with their defaults: learners often forget that default <code>file-log</code>/<code>http-log</code> only redacts <code>authorization</code> and <code>proxy-authorization</code> while still serializing <code>apikey</code>/<code>x-api-key</code>, <code>cookie</code>/<code>set-cookie</code>, and <code>request.querystring</code>/<code>uri</code>/<code>url</code> (leaking live API keys and session cookies), assume enabling <code>per_consumer: true</code> or adding <code>request_id</code> as a Loki/Prometheus label is free (it fills Kong&#39;s fixed-size <code>lua_shared_dict</code> and drops new metrics while triggering High-Cardinality Prometheus RAM / Loki ingester explosions), or allow external clients to pass <code>traceparent: ...-01</code> straight through the public gateway (causing a Forced-Sampling Flood). Second, misreading gateway failure signals: averaging p95 across nodes (<code>avg(p95)</code>), waking on-call on <code>non-200 &gt; 5%</code> or low-traffic <code>5xx</code> blips without a traffic floor, relying solely on Prometheus sitting behind the very gateway it monitors, or forgetting that a gateway <code>504</code> only closes the socket while leaving a zombie <code>POST</code> write running on the upstream.</p></div>

<h3>Chapter 5 map at a glance</h3>
<p>Review the five-step observability pipeline from front-door logs to 5-minute production triage — the eight quiz questions follow this exact order:</p>
<div class="lz-flow">
  <div class="lz-step">
    <span class="lz-k">5.1 · Access Logs</span>
    <span class="lz-t">Split latencies, ship async, scrub secrets</span>
    <span class="lz-d">Log <code>service</code>, <code>route</code>, <code>consumer</code>, <code>upstream_status</code>, and <code>kong</code> vs. <code>proxy</code> latency; use <code>/dev/stdout</code> + rotation or bounded async <code>http-log</code>; redact secrets in two layers and keep Loki labels low-cardinality.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">5.2 · Prometheus &amp; Grafana</span>
    <span class="lz-t">Sum buckets first, bound labels</span>
    <span class="lz-d">Compute per-route p50/p95/p99 via <code>histogram_quantile(..., sum by (le, route) (rate(..._bucket[5m])))</code>, separate <code>5xx</code> (<code>source=&quot;service&quot;</code> vs. <code>source=&quot;error&quot;</code>) from <code>429</code>/<code>4xx</code>, keep <code>per_consumer: false</code>, and lock <code>/metrics</code> on internal <code>:8100</code>.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">5.3 · Distributed Tracing</span>
    <span class="lz-t">Open Root Span, guard the edge</span>
    <span class="lz-d">Open the OTel Root Span at Kong alongside <code>correlation-id</code> (<code>echo_downstream: true</code>), strip untrusted public <code>traceparent</code>/<code>X-Correlation-ID</code>, propagate context on every hop, and export OTLP asynchronously.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">5.4 · Alerting &amp; Triage</span>
    <span class="lz-t">Page on real 5xx, funnel timeouts</span>
    <span class="lz-d">Gate <code>5xx</code> alerts with a traffic floor, <code>for:</code>, and external probes; shrink timeouts inward (<code>CDN &gt; GW &gt; Service &gt; DB</code>) with <code>retries: 0</code> as a guardrail + <code>Idempotency-Key</code> on write routes; isolate faults in 4 log steps.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">5.5 · Lab 5 &amp; M5</span>
    <span class="lz-t">Wire all three pillars together</span>
    <span class="lz-d">Combine redacted JSON logs, RED metrics, Root Span tracing, and actionable alert rules on your gateway project so any injected slow hop or broken replica is pinned down within minutes.</span>
  </div>
</div>

<p>Once you score 7/8 or higher, move on to <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-6-1-versioning">Lesson 6.1 — API versioning at the gateway</a> to evolve APIs cleanly and roll out changes without breaking existing clients.</p>

<a class="link-card" href="https://developer.konghq.com/gateway/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Kong Gateway — Official Documentation</span><span class="lc-sub">Reference for Kong OSS observability plugins (file-log, http-log, prometheus, correlation-id, opentelemetry), Status API configuration, and service timeout/retry settings.</span></span>
</a>
<a class="link-card" href="https://api-security.owasp.org/editions/2023/en/0x11-t10" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">OWASP API Security Top 10 (2023)</span><span class="lc-sub">Security guidance behind API2/API3/API4/API8 risks at the gateway: credential leaks in logs, exposed internal telemetry endpoints, and slow-endpoint resource exhaustion.</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/HTTP" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">MDN Web Docs — HTTP Status Codes &amp; Semantics</span><span class="lc-sub">Clear reference for distinguishing 401/404/429 client and rate-limit responses from 500/502/503/504 server and gateway failures during incident triage.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 5 · Kiểm tra</span>
<h2>Kiểm tra Chương 5: tám tình huống log truy cập, chỉ số Prometheus, lần vết OpenTelemetry, cảnh báo và khoanh vùng sự cố</h2>
<p class="lead">Tám câu trắc nghiệm tình huống phủ trọn mọi bài dạy trong Chương 5, đi đúng thứ tự từ log truy cập JSON (access log), đẩy log bất đồng bộ và che bí mật tới biểu đồ phân vị độ trễ p50/p95/p99 trên Prometheus, tách tỉ lệ lỗi, chặn trần lực lượng nhãn (cardinality), mở đầu Root Span (nhịp gốc) bằng OpenTelemetry, ranh giới tin cậy (trust boundary), cảnh báo 5xx, phễu timeout (ngưỡng chờ) và quy trình khoanh vùng sự cố trong 5 phút (triage). Thời gian làm bài 12 phút — hãy đọc kỹ từng mã trạng thái, từng khúc độ trễ, câu PromQL, header lần vết và đồng hồ timeout trước khi chọn.</p>

<div class="callout ok"><p>Mục tiêu đạt <strong>7/8</strong> trước khi bước sang <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-6-1-versioning">Bài 6.1 — Versioning API ở gateway</a>. Ba sai lầm dễ tạo điểm mù trực ca ngoài đời thật và mất điểm phỏng vấn backend nhất: bật <code>file-log</code>/<code>http-log</code> của Kong mà quên che <code>x-api-key</code>/<code>Cookie</code>/<code>?apikey=</code> hoặc quên xoay vòng đĩa và chốt trần hàng đợi RAM; lấy trung bình các phân vị (<code>avg(p95)</code>) hay trộn tạp âm <code>404</code>/<code>429</code> vào cảnh báo độ sẵn sàng <code>5xx</code> thiếu sàn lưu lượng; và tin mù quáng header <code>traceparent</code>/<code>X-Correlation-ID</code> gửi từ Internet hoặc để xảy ra retry tự động trên thao tác ghi khi upstream hết giờ chờ (chẳng hạn bật <code>non_idempotent</code> trong <code>KONG_NGINX_PROXY_PROXY_NEXT_UPSTREAM</code>, dùng nhầm <code>PUT</code> hoặc để client tự retry sau <code>504</code>) khi vẫn giữ <code>retries &gt; 0</code> mà thiếu <code>Idempotency-Key</code>.</p></div>

<h3>Tự kiểm trước khi làm</h3>
<p>Đọc nhanh sáu gạch đầu dòng dưới đây trước khi bấm giờ. Dòng nào bạn thấy còn lơ mơ thì mở lại bài tương ứng xem 2 phút rồi hãy làm:</p>
<ul>
  <li>Tôi đọc được bản ghi JSON access log của Kong để tách chặn ở cửa (<code>401</code>/<code>429</code> có <code>latencies.proxy: -1</code> và không có trường <code>upstream_status</code>) khỏi lỗi phía sau (<code>502</code>/<code>504</code> có <code>upstream_status: &quot;502&quot;</code>/<code>&quot;504&quot;</code> và <code>latencies.proxy &gt;= 0</code>), đọc đúng hai khúc <code>latencies.kong</code> vs. <code>latencies.proxy</code>, và giải thích được vì sao trên production ưu tiên <code>file-log</code> ra <code>/dev/stdout</code> + xoay vòng log Docker (<code>max-size</code>/<code>max-file</code>) + shipper (trình gom log) — hoặc <code>http-log</code> gom lô bất đồng bộ có trần RAM <code>max_entries</code> — thay vì ghi log đồng bộ (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-5-1-log">Bài 5.1</a>).</li>
  <li>Tôi chặn được rò rỉ thông tin xác thực vào log gateway (đặt <code>key_in_query: false</code>, nắm rõ <code>kong.log.serialize()</code> mặc định chỉ che <code>authorization</code>/<code>proxy-authorization</code> chứ vẫn để lộ <code>apikey</code>/<code>x-api-key</code>/<code>cookie</code>/<code>set-cookie</code> cùng <code>request.querystring</code>/<code>uri</code>/<code>url</code>, che không phân biệt hoa/thường ở đủ hai lớp gateway và shipper, ghi <code>consumer</code> hoặc dấu vân tay SHA-256 một chiều thay cho khoá thô), triệt tiêu tấn công chèn dòng log CRLF Log Injection (CWE-117) bằng JSON chuẩn, và giữ nhãn Grafana Loki ít biến thiên (<code>env</code>, <code>app</code>, <code>service</code>, <code>status_class</code> — tuyệt đối không đưa <code>request_id</code> hay URL thô làm nhãn) (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-5-1-log">Bài 5.1</a>).</li>
  <li>Tôi hiểu vì sao độ trễ trung bình toàn gateway che lấp đuôi chậm và vì sao <code>avg(p95)</code> qua nhiều node Kong là sai toán học — luôn cộng gộp xô <code>_bucket</code> trước bằng <code>sum by (le, route) (rate(..._bucket[5m]))</code> rồi mới gọi <code>histogram_quantile()</code> một lần — đồng thời so <code>kong_kong_latency_ms</code> với <code>kong_upstream_latency_ms</code> để phân định lỗi tại plugin/Redis của cổng với lỗi tại backend (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-5-2-metrics">Bài 5.2</a>).</li>
  <li>Tôi tách rạch ròi lỗi hệ thống <code>5xx</code> (phân tiếp <code>source=&quot;service&quot;</code> cho <code>500</code> và <code>source=&quot;error&quot;</code> cho <code>502</code>/<code>504</code>, còn <code>401</code>/<code>429</code> chặn ở cửa mang <code>source=&quot;exit&quot;</code>) khỏi <code>429</code> giới hạn lượt và tạp âm <code>4xx</code>, tránh bùng nổ lực lượng nhãn (làm đầy <code>lua_shared_dict</code> cố định ở Kong và gây OOM trên Prometheus TSDB) bằng cách giữ <code>per_consumer: false</code> và chỉ gắn nhãn theo mẫu route cố định (không gắn URL 404 thô), và cô lập đường <code>/metrics</code> về cổng Status API nội bộ (<code>:8100</code>) thay vì mở trên cổng công khai <code>8000</code> (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-5-2-metrics">Bài 5.2</a>).</li>
  <li>Tôi giải thích được vì sao API Gateway phải mở đầu Root Span của OpenTelemetry nhưng vẫn giữ song song <code>correlation-id</code> (<code>echo_downstream: true</code>) để nối 100% log khi trace bị lấy mẫu, nhận ra trace bị gãy/mồ côi (orphan trace) khi một service quên truyền tiếp W3C <code>traceparent</code>, siết ranh giới tin cậy ở cửa công khai (xoá/ghi đè <code>X-Correlation-ID</code> và <code>traceparent</code> từ ngoài Internet để chặn đòn ép lấy mẫu Forced-Sampling Flood qua cờ <code>-01</code>), và cô lập lỗi OTel Collector bằng hàng đợi xuất OTLP bất đồng bộ có trần RAM (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-5-3-tracing">Bài 5.3</a>).</li>
  <li>Tôi viết được luật cảnh báo <code>5xx</code> theo từng route không báo giả nhờ sàn lưu lượng tối thiểu, khoảng giữ <code>for:</code> và đầu dò ngoài băng (out-of-band probe), giữ phễu timeout giảm dần nghiêm ngặt từ ngoài vào trong (<code>CDN &gt; Gateway &gt; Microservice &gt; DB</code>) để tránh cắt âm thầm <code>524</code>/<code>499</code> và tránh bản ghi trùng dạng xác sống (không bật <code>non_idempotent</code> trên tuyến ghi, đặt <code>retries: 0</code> làm chốt chặn phòng thủ đi kèm <code>Idempotency-Key</code>), đồng thời chạy trơn tru phễu khoanh vùng 4 bước (<code>route × status</code> → <code>latencies.kong</code> vs. <code>latencies.proxy</code> → <code>tries[].ip</code> → <code>request.headers[&quot;x-correlation-id&quot;]</code>) trong 5 phút (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-5-4-canh-bao">Bài 5.4</a> &amp; <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-5-5-lab">Lab 5</a>).</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — hai nhóm câu người học Chương 5 hay chọn nhầm nhất.</strong> Thứ nhất, tưởng rằng các plugin quan sát của <code>kong:3.9</code> OSS bật mặc định là đã an toàn và vô hại: nhiều người quên rằng <code>file-log</code>/<code>http-log</code> mặc định chỉ che <code>authorization</code> và <code>proxy-authorization</code> nhưng vẫn tuần tự hoá <code>apikey</code>/<code>x-api-key</code>, <code>cookie</code>/<code>set-cookie</code> cùng <code>request.querystring</code>/<code>uri</code>/<code>url</code> (làm chảy API key và session cookie đang sống vào kho log), tưởng bật <code>per_consumer: true</code> hoặc đưa <code>request_id</code> thành nhãn Loki/Prometheus là không tốn gì (làm đầy <code>lua_shared_dict</code> cố định khiến Kong rớt chỉ số đồng thời gây nổ RAM Prometheus / ingester Loki do bùng nổ lực lượng nhãn — High-Cardinality), hoặc để mặc client ngoài Internet gửi thẳng <code>traceparent: ...-01</code> qua cổng công khai (mở đường cho đòn ép lấy mẫu — Forced-Sampling Flood). Thứ hai, đọc nhầm tín hiệu sự cố ở cổng: lấy <code>avg(p95)</code> giữa các node, đánh thức trực ca bằng <code>non-200 &gt; 5%</code> hay <code>5xx</code> lúc ít lưu lượng mà thiếu sàn tối thiểu, đặt công cụ giám sát duy nhất sau đúng chiếc gateway nó canh, hoặc quên rằng mã <code>504</code> ở gateway chỉ đóng socket chứ không dừng giao dịch <code>POST</code> xác sống đang ghi xuống CSDL.</p></div>

<h3>Ôn nhanh mạch Chương 5</h3>
<p>Nhìn lại năm chặng xây hệ thống quan sát từ cửa chính tới khoanh vùng sự cố trong 5 phút của Chương 5 — tám câu kiểm tra sẽ đi lần lượt theo đúng mạch này:</p>
<div class="lz-flow">
  <div class="lz-step">
    <span class="lz-k">5.1 · Log truy cập</span>
    <span class="lz-t">Tách độ trễ, đẩy bất đồng bộ, che bí mật</span>
    <span class="lz-d">Ghi đủ <code>service</code>, <code>route</code>, <code>consumer</code>, <code>upstream_status</code> và <code>kong</code> vs. <code>proxy</code>; dùng <code>/dev/stdout</code> + xoay vòng hoặc <code>http-log</code> bất đồng bộ có trần RAM; che bí mật hai lớp và giữ nhãn Loki ít biến thiên.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">5.2 · Prometheus &amp; Grafana</span>
    <span class="lz-t">Gộp xô trước, chặn trần nhãn</span>
    <span class="lz-d">Tính p50/p95/p99 theo route bằng <code>histogram_quantile(..., sum by (le, route) (rate(..._bucket[5m])))</code>, tách <code>5xx</code> (<code>source=&quot;service&quot;</code> vs. <code>source=&quot;error&quot;</code>) khỏi <code>429</code>/<code>4xx</code>, giữ <code>per_consumer: false</code> và khoá <code>/metrics</code> ở cổng nội bộ <code>:8100</code>.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">5.3 · Lần vết phân tán</span>
    <span class="lz-t">Mở Root Span, giữ chặt rìa công khai</span>
    <span class="lz-d">Mở Root Span OpenTelemetry từ Kong song song <code>correlation-id</code> (<code>echo_downstream: true</code>), xoá/ghi đè <code>traceparent</code> và <code>X-Correlation-ID</code> từ Internet, truyền ngữ cảnh đủ mọi chặng và xuất OTLP bất đồng bộ.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">5.4 · Cảnh báo &amp; Gỡ lỗi</span>
    <span class="lz-t">Báo cháy 5xx thật, siết phễu timeout</span>
    <span class="lz-d">Gắn sàn lưu lượng, <code>for:</code> và đầu dò ngoài băng cho cảnh báo <code>5xx</code>; xếp phễu timeout giảm dần (<code>CDN &gt; GW &gt; Service &gt; DB</code>) kèm <code>retries: 0</code> làm chốt chặn phòng thủ + <code>Idempotency-Key</code> trên tuyến ghi; cô lập sự cố bằng phễu log 4 bước.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">5.5 · Lab 5 &amp; Mốc 5</span>
    <span class="lz-t">Ghép trọn ba trụ cột quan sát</span>
    <span class="lz-d">Nối log JSON đã che bí mật, bộ đo RED (Rate – tốc độ, Errors – lỗi, Duration – độ trễ), lần vết từ Root Span và luật cảnh báo gọn sạch trên dự án gateway của bạn để khoanh vùng mọi chặng chậm hay replica (bản sao) hỏng trong vài phút.</span>
  </div>
</div>

<p>Làm xong và đạt từ 7/8 trở lên, bạn sẵn sàng bước thẳng sang <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-6-1-versioning">Bài 6.1 — Versioning API ở gateway</a> để nâng cấp API có trật tự và phát hành an toàn mà không làm vỡ client đang chạy.</p>

<a class="link-card" href="https://developer.konghq.com/gateway/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Kong Gateway — Tài liệu chính thức</span><span class="lc-sub">Tài liệu tham chiếu cho các plugin quan sát mã nguồn mở của Kong (file-log, http-log, prometheus, correlation-id, opentelemetry), cấu hình Status API và timeout/retries trên service.</span></span>
</a>
<a class="link-card" href="https://api-security.owasp.org/editions/2023/en/0x11-t10" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">OWASP API Security Top 10 (2023)</span><span class="lc-sub">Cơ sở bảo mật đằng sau các rủi ro API2/API3/API4/API8 tại tầng gateway: rò token vào log, lộ cổng đo đạc nội bộ và đòn làm cạn kết nối qua endpoint chậm.</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/HTTP" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">MDN Web Docs — Mã trạng thái và ngữ nghĩa HTTP</span><span class="lc-sub">Tài liệu chuẩn để phân biệt nhóm mã từ phía khách/giới hạn lượt (401/404/429) với nhóm lỗi hệ thống và gateway (500/502/503/504) khi khoanh vùng sự cố.</span></span>
</a>
</div>
`,
      quiz: {
        "timeLimitSeconds": 720,
        "questions": [
          {
            "question": "During an incident on LabFlow's kong:3.9 OSS gateway, you inspect two JSON access log lines: Line 1 shows status: 401, no upstream_status field, latencies: { request: 125, kong: 125, proxy: -1 }; Line 2 shows status: 502, upstream_status: \"502\", latencies: { request: 5, kong: 3, proxy: 2 }. Meanwhile, when the log collector slows down, synchronous logging spikes user latency from ~46 ms to ~373 ms, and writing file-log to a container file without rotation risks filling the VPS disk. What is the right diagnosis and production log-shipping setup?|||Trong một sự cố trên gateway kong:3.9 OSS của LabFlow, bạn đọc hai dòng JSON access log: Dòng 1 ghi status: 401, không có trường upstream_status, latencies: { request: 125, kong: 125, proxy: -1 }; Dòng 2 ghi status: 502, upstream_status: \"502\", latencies: { request: 5, kong: 3, proxy: 2 }. Đồng thời, khi kho log chậm đi, cách ghi log đồng bộ đẩy độ trễ khách từ ~46 ms lên ~373 ms, còn ghi file-log ra tệp đĩa không xoay vòng có nguy cơ làm đầy ổ đĩa VPS. Chẩn đoán và kiến trúc đẩy log production nào đúng?",
            "options": [
              "Line 1 proves the backend rejected the token after 125 ms while Line 2 means Kong's auth plugin crashed; keep synchronous HTTP POST to Elasticsearch with an unbounded retry queue so zero access log lines are ever dropped during spikes|||Dòng 1 chứng tỏ backend từ chối token sau 125 ms còn Dòng 2 là do plugin xác thực của Kong sập; hãy giữ ghi HTTP POST đồng bộ sang Elasticsearch kèm hàng đợi thử lại không giới hạn để không bao giờ mất dòng log nào lúc cao điểm",
              "Line 1 failed at the gateway (proxy: -1, no upstream_status; slow plugin/Redis taking 125 ms) while Line 2 means upstream failed to respond (upstream_status: \"502\", proxy: 2 ms); ship via file-log to /dev/stdout + Docker rotation + shipper, or async batched http-log with capped max_entries|||Dòng 1 bị chặn ở gateway (proxy: -1, không có upstream_status; plugin/Redis nội bộ mất 125 ms) còn Dòng 2 là upstream không kết nối/phản hồi được (upstream_status: \"502\", proxy: 2 ms); đẩy log bằng file-log ra /dev/stdout + xoay vòng Docker + shipper, hoặc http-log gom lô bất đồng bộ có trần max_entries",
              "Because Line 1 has proxy: -1 and Line 2 has tiny proxy: 2 ms, neither request left Kong due to a bad route regex; write file-log straight to /var/log/kong/access.log inside the container without Docker rotation so full history stays on the PostgreSQL disk|||Vì Dòng 1 có proxy: -1 và Dòng 2 chỉ có proxy: 2 ms nên cả hai chưa từng rời khỏi Kong vì sai regex route; hãy trỏ file-log thẳng vào /var/log/kong/access.log trong container mà không xoay vòng Docker để giữ đủ lịch sử trên đĩa PostgreSQL",
              "Line 1 is a normal cache hit from proxy-cache while Line 2 is a client disconnect; fix the 373 ms latency spike by raising http-log's RAM queue limit to unlimited so Kong buffers every entry in memory whenever the collector returns 503|||Dòng 1 là lượt trúng cache bình thường của proxy-cache còn Dòng 2 là client tự ngắt kết nối; sửa độ trễ 373 ms bằng cách bỏ trần hàng đợi RAM của http-log để Kong giữ toàn bộ bản ghi trong bộ nhớ mỗi khi collector trả 503"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "B is right: in Kong's kong.log.serialize(), Line 1 has status: 401, latencies.proxy: -1, and omits upstream_status — the clearest proof the request was short-circuited at the gateway without touching any upstream, while latencies.kong: 125 ms points directly to a slow gateway plugin or auth/Redis lookup (making A and D wrong). Line 2 has status: 502 with upstream_status: \"502\" and latencies.proxy: 2 ms (>= 0) — Kong did attempt to reach the upstream and failed immediately (e.g., dead container, like cuongthai.com's 18/08/2026 502 outage, making C wrong). For log shipping, NEVER log synchronously on the request path (A) or use an unbounded RAM queue (D, which triggers OOM exit 137 when the collector dies) or unrotated disk files (C, risking 'no space left on device' like cuongthai.com on 18/08/2026). Production prefers file-log to /dev/stdout + Docker max-size/max-file rotation + a shipper (Fluent Bit/Alloy/Filebeat), or async batched http-log with a hard max_entries cap. D is the most tempting trap because async buffering is right, yet removing the RAM cap turns a collector outage into a gateway OOM crash.|||B đúng: trong kong.log.serialize() của Kong, Dòng 1 có status: 401, latencies.proxy: -1 và không xuất trường upstream_status — bằng chứng rõ nhất rằng request bị chặn ngay tại cửa mà chưa chạm upstream, còn latencies.kong: 125 ms chỉ thẳng nút thắt nằm ở plugin gateway hoặc bước tra cứu Redis chậm (khiến A và D sai). Dòng 2 có status: 502 kèm upstream_status: \"502\" và latencies.proxy: 2 ms (>= 0) — Kong đã chạm tới upstream nhưng bị từ chối/chết ngay (như sự cố 502 ngày 18/08/2026 trên cuongthai.com, khiến C sai). Ở khâu đẩy log, TUYỆT ĐỐI không ghi đồng bộ trên đường request (A), không mở hàng đợi RAM không trần (D dễ gây OOM mã thoát 137 khi kho log sập) và không ghi tệp đĩa thiếu xoay vòng (C dễ đầy đĩa 'no space left on device' như cuongthai.com ngày 18/08/2026). Production ưu tiên file-log ra /dev/stdout + xoay vòng Docker max-size/max-file + shipper (Fluent Bit/Alloy/Filebeat), hoặc http-log gom lô bất đồng bộ có trần cứng max_entries. D là bẫy dễ nhầm nhất vì gom lô bất đồng bộ là đúng hướng, nhưng bỏ trần RAM sẽ biến sự cố kho log thành sập OOM cả gateway."
          },
          {
            "question": "You enable kong:3.9 OSS file-log and ship gateway logs to Grafana Loki. Two problems appear right away: (1) security finds live API keys from X-Api-Key and session cookies from Cookie, plus ?apikey=... inside request.querystring, request.uri, and request.url sitting in Loki, along with forged newline characters (%0d%0a) from a client header trying CRLF Log Injection; (2) Loki's ingester crashes after a developer promotes request_id, client_ip, and request.uri into Loki labels to speed up searches. What fixes all of these?|||Bạn bật plugin file-log của kong:3.9 OSS rồi đẩy log gateway sang Grafana Loki. Hai vấn đề lập tức nổ ra: (1) đội bảo mật phát hiện API key đang sống trong header X-Api-Key và session cookie trong header Cookie, cùng tham số ?apikey=... nằm nguyên trong request.querystring, request.uri và request.url trên Loki, kèm ký tự xuống dòng giả (%0d%0a) từ header client nhằm chèn dòng log CRLF Log Injection; (2) ingester của Loki sập sau khi một lập trình viên đưa request_id, client_ip và request.uri lên làm nhãn (label) của Loki để tìm cho nhanh. Bộ cách sửa nào giải quyết trọn vẹn?",
            "options": [
              "Rely on Kong's file-log default redaction because kong.log.serialize() automatically hides all credentials including X-Api-Key, Cookie, and ?apikey=, keep request_id and request.uri as Loki labels so queries stay indexed, and switch JSON logs to plain-text combined format|||Tin vào cơ chế che mặc định của file-log vì kong.log.serialize() tự giấu mọi thông tin xác thực gồm cả X-Api-Key, Cookie và ?apikey=, giữ request_id và request.uri làm nhãn Loki để truy vấn có chỉ mục, và đổi log từ định dạng JSON sang văn bản combined thuần cho gọn",
              "Keep key_in_query: true so developers can debug keys in URLs quickly, only redact exact case-sensitive 'X-Api-Key' at the shipper while leaving Cookie and request.uri/url untouched, and move client_ip plus request_id into Loki labels while dropping the service label to save RAM|||Giữ key_in_query: true để lập trình viên dễ kiểm tra khoá trên URL, chỉ che đúng chuỗi phân biệt hoa/thường 'X-Api-Key' ở tầng shipper mà bỏ qua Cookie và request.uri/url, và đưa client_ip cùng request_id lên làm nhãn Loki đồng thời bỏ nhãn service để tiết kiệm RAM",
              "Reject all requests carrying X-Api-Key or Cookie headers at the gateway, encode every JSON log line with reversible Base64 before pushing to Loki, and keep request.uri as an indexed Loki label so Grafana groups 404 paths automatically|||Từ chối mọi request mang header X-Api-Key hoặc Cookie ngay ở gateway, mã hoá Base64 đảo ngược được cho từng dòng log JSON trước khi gửi sang Loki, và giữ request.uri làm nhãn Loki có chỉ mục để Grafana tự gom đường dẫn 404",
              "Set key_in_query: false, mask apikey/x-api-key/cookie/set-cookie and querystring/uri/url case-insensitively at gateway + shipper (log consumer or SHA-256 hash), emit valid JSON against CRLF injection, and keep Loki labels low-cardinality (env, app, service) filtering request_id via LogQL | json|||Đặt key_in_query: false, che apikey/x-api-key/cookie/set-cookie và querystring/uri/url không phân biệt hoa/thường ở gateway + shipper (ghi consumer hoặc dấu vân tay SHA-256), xuất JSON chuẩn chặn CRLF, và giữ nhãn Loki ít biến thiên (env, app, service) lọc request_id bằng LogQL | json"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "D is right: Kong's kong.log.serialize() normalizes header names to lowercase and only redacts authorization and proxy-authorization to \"REDACTED\" by default — it does NOT redact apikey, x-api-key, cookie, set-cookie, request.querystring, request.uri, or request.url (making A wrong: live API keys and session cookies still leak into Loki unless explicitly scrubbed). Always ban secrets in URLs (key_in_query: false, making B wrong), mask sensitive headers plus querystring/uri/url case-insensitively in TWO layers (gateway + shipper), and log the consumer name or a short one-way SHA-256 fingerprint when you need to correlate keys without storing secrets. Structured JSON automatically escapes CR/LF bytes (preventing CWE-117 CRLF Log Injection, unlike plain text in A). Finally, promoting high-cardinality fields like request_id, client_ip, or request.uri into Loki labels (as in A, B, C) creates millions of tiny streams and crashes Loki's ingester (High-Cardinality Label Explosion) — keep labels low-cardinality (env, app, service, status_class) and filter request_id/uri inside the JSON payload with LogQL | json. A is the most tempting trap because beginners see Kong redacting authorization by default and mistakenly assume X-Api-Key, Cookie, and ?apikey= are hidden automatically too, while also assuming indexing request_id as a Loki label speeds up searches.|||D đúng: bộ tuần tự hoá kong.log.serialize() của Kong chuẩn hoá chữ thường tên header và mặc định CHỈ che authorization cùng proxy-authorization thành \"REDACTED\" — nó KHÔNG che apikey, x-api-key, cookie, set-cookie, request.querystring, request.uri hay request.url (khiến A sai: API key và session cookie sống vẫn chảy thẳng vào Loki nếu không chủ động che). Luôn cấm khoá trên URL (key_in_query: false, khiến B sai), che không phân biệt hoa thường các header nhạy cảm cùng querystring/uri/url ở ĐỦ HAI LỚP (gateway + shipper), và ghi tên consumer hoặc dấu vân tay SHA-256 một chiều ngắn nếu cần đối chiếu khoá mà không lưu bí mật. Xuất JSON chuẩn tự thoát ký tự xuống dòng CR/LF (triệt tiêu CWE-117 CRLF Log Injection, trái ngược văn bản thuần ở A). Cuối cùng, đưa trường biến thiên lớn như request_id, client_ip hay request.uri lên làm nhãn Loki (như A, B, C) tạo hàng triệu luồng li ti làm sập ingester của Loki (High-Cardinality Label Explosion) — chỉ giữ nhãn ít biến thiên (env, app, service, status_class) và lọc request_id/uri trong thân JSON bằng LogQL | json. A là bẫy dễ nhầm nhất vì người mới thấy Kong tự che sẵn authorization nên tưởng nhầm X-Api-Key, Cookie và ?apikey= cũng được giấu mặc định, đồng thời tưởng đưa request_id làm nhãn Loki sẽ giúp tìm nhanh hơn."
          },
          {
            "question": "You run 3 kong:3.9 OSS nodes with the prometheus plugin. Global average latency looks fine (~39 ms), and an engineer writes avg(histogram_quantile(0.95, rate(kong_request_latency_ms_bucket[5m]))) across the 3 nodes, which still looks acceptable — yet users report POST /v1/bookings stalls at >200 ms. When you inspect bookings-route alone, kong_kong_latency_ms p95 is ~148 ms while kong_upstream_latency_ms p95 is ~24 ms. What is wrong with the PromQL query and where is the bottleneck?|||Bạn chạy 3 node kong:3.9 OSS bật plugin prometheus. Độ trễ trung bình toàn cổng trông rất êm (~39 ms), và một kỹ sư viết avg(histogram_quantile(0.95, rate(kong_request_latency_ms_bucket[5m]))) qua 3 node vẫn thấy ổn — nhưng người dùng báo POST /v1/bookings chậm hơn 200 ms. Khi soi riêng bookings-route, p95 của kong_kong_latency_ms là ~148 ms còn p95 của kong_upstream_latency_ms chỉ ~24 ms. Câu PromQL sai ở đâu và nút thắt thật sự nằm tại đâu?",
            "options": [
              "Never average quantiles or merge all routes: sum buckets across nodes first via sum by (le, route) (rate(..._bucket[5m])) then call histogram_quantile(0.95, ...) once; kong_kong_latency_ms (~148 ms) >> upstream (~24 ms) pins the slowdown inside Kong (plugin/Redis)|||Không lấy trung bình phân vị hay gộp mọi route: phải cộng xô trước bằng sum by (le, route) (rate(..._bucket[5m])) rồi gọi histogram_quantile(0.95, ...) một lần; kong_kong_latency_ms (~148 ms) vượt xa upstream (~24 ms) cho thấy nút thắt nằm trong Kong (plugin/Redis)",
              "avg(histogram_quantile(...)) is mathematically accurate across equal-spec Kong nodes, so the only PromQL bug is using a [5m] window instead of [1m]; meanwhile kong_kong_latency_ms (~148 ms) proves PostgreSQL inside booking-service is locking rows during writes|||avg(histogram_quantile(...)) chính xác về toán học trên các node Kong cùng cấu hình, nên lỗi PromQL duy nhất là dùng cửa sổ [5m] thay vì [1m]; đồng thời kong_kong_latency_ms (~148 ms) chứng tỏ PostgreSQL trong booking-service đang khoá dòng lúc ghi",
              "Replace histogram_quantile with rate(kong_request_latency_ms_sum[5m]) / rate(kong_request_latency_ms_count[5m]) across the entire gateway to compute true p95 latency, and immediately scale out booking-service replicas because upstream 24 ms is the real bottleneck|||Thay histogram_quantile bằng rate(kong_request_latency_ms_sum[5m]) / rate(kong_request_latency_ms_count[5m]) cho toàn gateway để ra p95 chuẩn, và mở rộng ngay số bản sao booking-service vì độ trễ upstream 24 ms mới là nút thắt thật sự",
              "Drop the le label inside sum by (route) (rate(kong_request_latency_ms_bucket[5m])) so Prometheus computes exact p95 without linear interpolation, and remember kong_kong_latency_ms includes full upstream time so both Kong and the backend are slow|||Bỏ nhãn le trong sum by (route) (rate(kong_request_latency_ms_bucket[5m])) để Prometheus tính p95 chính xác không cần nội suy tuyến tính, và nhớ kong_kong_latency_ms đã tính gộp trọn thời gian upstream nên cả Kong lẫn backend đều đang chậm"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "A is right: (1) averaging quantiles across nodes (avg(p95)) is mathematically invalid (if Node A serves 900 fast requests at p95=20 ms and Node B serves 100 slow requests at p95=400 ms, avg gives 210 ms — completely wrong, making B wrong), and pooling all routes lets high-traffic fast endpoints like /health or GET /v1/rooms hide a dying booking route (and _sum/_count in C only yields the mean, not p95). You MUST sum the bucket rates across all nodes while keeping both le and route — sum by (le, route) (rate(..._bucket[5m])) — then call histogram_quantile(0.95, ...) once (dropping le as in D breaks histogram_quantile completely). (2) Kong splits latency into three histograms: kong_request_latency_ms (total), kong_kong_latency_ms (Kong internal plugin/proxy overhead only, NOT upstream — making D wrong), and kong_upstream_latency_ms (backend time). Seeing Kong ~148 ms vs. upstream ~24 ms immediately points to a slow plugin or Redis call at the gateway, not PostgreSQL in the backend. D is the most tempting trap because developers often forget to preserve the le label in sum by (...) or confuse kong_request_latency_ms with kong_kong_latency_ms.|||A đúng: (1) lấy trung bình phân vị qua các node (avg(p95)) sai hoàn toàn về toán học (Node A đón 900 request nhanh p95=20 ms, Node B đón 100 request chậm p95=400 ms mà lấy avg ra 210 ms — khiến B sai), và gộp chung mọi route khiến các route nhẹ đông khách như /health hay GET /v1/rooms che khuất một route đặt phòng đang hấp hối (còn _sum/_count ở C chỉ ra trung bình chứ không phải p95). Bắt buộc phải cộng gộp xô _bucket qua mọi node và giữ đủ cả hai nhãn le và route — sum by (le, route) (rate(..._bucket[5m])) — rồi mới gọi histogram_quantile(0.95, ...) một lần (bỏ nhãn le như D sẽ làm hỏng hàm histogram_quantile). (2) Kong tách 3 histogram riêng: kong_request_latency_ms (tổng), kong_kong_latency_ms (chỉ thời gian nội bộ plugin/xử lý của Kong, KHÔNG tính upstream — khiến D sai) và kong_upstream_latency_ms (thời gian backend). Thấy Kong ~148 ms còn upstream chỉ ~24 ms chỉ đích danh nút thắt là plugin hoặc lệnh Redis ở gateway, không phải PostgreSQL phía sau. D là bẫy dễ nhầm nhất vì lập trình viên hay quên giữ nhãn le trong sum by (...) hoặc nhầm kong_kong_latency_ms với tổng kong_request_latency_ms."
          },
          {
            "question": "A kong:3.9 OSS gateway exposes Prometheus /metrics on public proxy port 8000 with per_consumer: true for 20,000 mobile users, and a custom metric labels raw request URLs. During a bot scan (/wp-login-1..10000) and a 429 rate-limit burst: (1) the dashboard reports >50% \"error rate\" even though backend 5xx is 0%; (2) Kong's fixed-size lua_shared_dict (prometheus_metrics) fills up and drops new series while Prometheus TSDB RAM climbs toward OOM (exit 137); (3) attackers scrape /metrics and enumerate every internal route and service name. Which fix resolves all three?|||Một gateway kong:3.9 OSS mở đường /metrics của Prometheus ngay trên cổng proxy công khai 8000 với per_consumer: true cho 20.000 người dùng mobile, kèm một chỉ số tự viết gắn nhãn bằng URL thô. Khi có bot quét (/wp-login-1..10000) và đợt chặn 429: (1) dashboard báo \"tỉ lệ lỗi\" vượt 50% dù 5xx của hệ thống bằng 0%; (2) từ điển bộ nhớ cố định lua_shared_dict (prometheus_metrics) của Kong bị đầy làm rớt chuỗi mới trong khi RAM của Prometheus TSDB phình sát ngưỡng OOM (mã thoát 137); (3) kẻ tấn công cào /metrics và liệt kê sạch mọi tên route và service nội bộ. Cách sửa nào giải quyết trọn cả ba?",
            "options": [
              "Keep non-200 as the single SLO error metric so rate-limit bursts page on-call immediately, double Kong's lua_shared_dict size and Prometheus RAM to absorb 20,000 consumers × raw 404 URLs, and hide /metrics by renaming the public path to /metrics-secret on port 8000|||Giữ non-200 làm thước đo lỗi SLO duy nhất để đợt 429 gọi trực ca ngay, tăng gấp đôi dung lượng lua_shared_dict của Kong và RAM Prometheus để chứa đủ 20.000 consumer × URL 404 thô, và giấu /metrics bằng cách đổi đường dẫn công khai sang /metrics-secret trên cổng 8000",
              "Exclude 502 and 504 from the 5xx SLO because they originate at Kong rather than backend code, keep per_consumer: true so every mobile user gets a dedicated latency histogram, and protect public /metrics on port 8000 using a strict CORS allowlist|||Loại bỏ 502 và 504 khỏi SLO 5xx vì chúng phát sinh ở Kong chứ không phải mã backend, giữ per_consumer: true để mỗi người dùng mobile có riêng một histogram độ trễ, và bảo vệ đường /metrics công khai trên cổng 8000 bằng danh sách CORS",
              "Split 5xx SLO errors (source=\"service\" 500 vs. source=\"error\" 502/504) from 429 and 4xx noise; set per_consumer: false and label by bounded route templates only (no raw 404 URLs); and isolate /metrics onto internal Status API port :8100|||Tách lỗi SLO 5xx (source=\"service\" 500 vs. source=\"error\" 502/504) khỏi 429 và tạp âm 4xx; đặt per_consumer: false và chỉ gắn nhãn theo mẫu route cố định (không URL 404 thô); và cô lập /metrics về cổng Status API nội bộ :8100",
              "Turn off the prometheus plugin completely and compute real-time p95 latency and per-route error graphs by running shell grep over raw access log files every 15 seconds, eliminating both cardinality explosions and exposed metrics ports|||Tắt hẳn plugin prometheus và vẽ biểu đồ p95 lẫn tỉ lệ lỗi theo route theo thời gian thực bằng cách chạy lệnh grep trên tệp access log thô mỗi 15 giây, vừa loại bỏ bùng nổ lực lượng nhãn vừa không mở bất kỳ cổng metrics nào"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "C is right: (1) mixing 429 (gateway doing its job blocking abuse) and 404 scans into a single non-200 error rate (A) turns everyday Internet noise into false 50% outages — measure 5xx separately and split source=\"service\" (500 app/DB bugs) from source=\"error\" (502/504 dead container or timeout; Kong's kong.response.get_source() emits only \"service\", \"exit\" for 401/429 short-circuits, and \"error\" for 502/504 gateway errors — NEVER ignore 502/504 as in B because users still see a broken API!). (2) High-cardinality labels (per_consumer: true across 20,000 users × routes × 26 finite latency buckets (+ +Inf = 27) × 3 histograms, or raw unmatched 404 URLs from a bot scan) multiply time series into millions: on Kong, the fixed-size lua_shared_dict (prometheus_metrics) fills up and drops new series rather than OOM-killing Kong, whereas Prometheus TSDB (or an uncapped custom gateway heap) grows RAM until OOM-kill (exit 137) — doubling limits in A only delays both failures; keep per_consumer: false (use bounded plan/tier labels if needed) and label strictly by matched route templates. (3) Never expose /metrics on public port 8000 (OWASP API8:2023; security-by-obscurity paths in A and browser-only CORS in B do not stop curl scrapers) — isolate /metrics on the private Status API port (:8100). A is the most tempting trap because raising memory limits and renaming /metrics sounds quick until a 100k-path bot scan blows straight through the bigger buffer.|||C đúng: (1) trộn 429 (gateway đang làm đúng việc chặn lạm dụng) và bot quét 404 vào chung tỉ lệ lỗi non-200 (A) biến tạp âm hằng ngày của Internet thành báo động đỏ giả >50% — phải đo riêng 5xx và tách source=\"service\" (500 lỗi app/DB) khỏi source=\"error\" (502/504 chết container hoặc timeout; hàm kong.response.get_source() của Kong chỉ phát 3 giá trị \"service\", \"exit\" cho 401/429 chặn sớm và \"error\" cho lỗi cổng 502/504 — TUYỆT ĐỐI không bỏ qua 502/504 như B vì người dùng vẫn thấy hệ thống sập!). (2) Nhãn nhiều biến thể (per_consumer: true với 20.000 người dùng × route × 26 xô độ trễ hữu hạn (+ +Inf = 27) × 3 histogram, hay URL 404 thô do bot quét) nhân chuỗi thời gian lên hàng triệu: phía Kong, từ điển kích thước cố định lua_shared_dict (prometheus_metrics) sẽ đầy và làm rớt chuỗi mới chứ không OOM-kill Kong, còn phía Prometheus TSDB (hoặc gateway tự viết không chặn trần heap) mới bị phình RAM tới chết OOM (mã thoát 137) — tăng gấp đôi giới hạn bộ nhớ như A chỉ trì hoãn sự cố; luôn giữ per_consumer: false (hoặc dùng nhãn gói plan ít giá trị) và chỉ gắn nhãn theo mẫu route đã khớp. (3) Không bao giờ mở /metrics trên cổng công khai 8000 (OWASP API8:2023; đổi tên đường dẫn ở A hay bật CORS ở B đều không chặn được curl cào dữ liệu) — chỉ mở /metrics trên cổng Status API nội bộ (:8100). A là bẫy dễ nhầm nhất vì tăng giới hạn bộ nhớ và đổi tên đường dẫn nghe có vẻ nhanh gọn nhưng sẽ vỡ ngay trước đợt quét 100.000 đường dẫn giả."
          },
          {
            "question": "LabFlow's POST /v1/bookings travels through kong:3.9 OSS -> booking-service (Spring Boot) -> rooms-service (Node.js) + notify-service. A teammate asks two questions: (1) once we enable the opentelemetry plugin, can we delete correlation-id and let booking-service start the Root Span instead of Kong? (2) On staging, Kong and booking-service share trace_id = aaa1, but notify-service shows up as a separate trace with trace_id = bbb2 and parent_id = null. What is the right answer to both?|||Tuyến POST /v1/bookings của LabFlow đi qua kong:3.9 OSS -> booking-service (Spring Boot) -> rooms-service (Node.js) + notify-service. Một đồng đội hỏi hai câu: (1) đã bật plugin opentelemetry rồi thì có bỏ luôn correlation-id và để booking-service mở đầu Root Span thay cho Kong được không? (2) Trên staging, Kong và booking-service cùng mang trace_id = aaa1, nhưng notify-service lại hiện thành một trace tách rời có trace_id = bbb2 và parent_id = null. Câu trả lời đúng cho cả hai là gì?",
            "options": [
              "Delete correlation-id because OpenTelemetry traces 100% of production traffic by default, let booking-service open the Root Span to save Kong CPU, and reconnect notify-service's trace_id = bbb2 by raising KONG_TRACING_SAMPLING_RATE to 1.0|||Xoá correlation-id vì OpenTelemetry mặc định lưu 100% lưu lượng production rồi, để booking-service mở Root Span cho Kong đỡ tốn CPU, và nối lại trace_id = bbb2 của notify-service bằng cách nâng KONG_TRACING_SAMPLING_RATE lên 1.0",
              "Let Kong open the Root Span (showing gateway plugin/auth time) AND keep correlation-id (echo_downstream: true) to link 100% of logs under sampling; trace_id = bbb2 with parent_id = null is an orphan trace because booking-service dropped W3C traceparent|||Để Kong mở Root Span (thấy rõ thời gian plugin/xác thực) VÀ giữ song song correlation-id (echo_downstream: true) nối 100% log khi lấy mẫu; trace_id = bbb2 với parent_id = null là trace mồ côi do booking-service làm rơi header W3C traceparent",
              "Keep correlation-id only for client error pages while letting booking-service own the Root Span; notify-service getting a fresh trace_id = bbb2 is expected W3C Trace Context behavior because every microservice creates a new trace_id per hop|||Giữ correlation-id chỉ để hiện trên trang lỗi cho khách còn để booking-service mở Root Span; việc notify-service sinh trace_id = bbb2 mới là hành vi chuẩn của W3C Trace Context vì mỗi microservice phải tạo trace_id mới ở mỗi chặng",
              "Replace both correlation-id and opentelemetry with Kong's file-log plugin because JSON access logs already construct a full multi-service waterfall across booking-service, rooms-service, and notify-service without forwarding traceparent|||Thay cả correlation-id lẫn opentelemetry bằng plugin file-log của Kong vì access log JSON đã tự dựng được trọn biểu đồ thác xuyên qua booking-service, rooms-service và notify-service mà không cần chuyển tiếp header traceparent"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "B is right: (1) the API Gateway sits at the front door — if booking-service opens the Root Span instead of Kong (A, C), all gateway routing, JWT/key-auth, and rate-limit latency vanishes from the waterfall chart. And because production tracing uses sampling (e.g., 1%–10%, NOT 100% as A claims), 90%–99% of requests have no stored trace — keeping correlation-id with echo_downstream: true guarantees 100% of logs across Kong and services stay searchable by one ID that support can also ask users for. (2) In W3C Trace Context, every hop inside one request MUST share the SAME trace_id and only generate a new span_id with the caller's span as parent_id (making C wrong). Seeing trace_id = bbb2 and parent_id = null means booking-service dropped the traceparent header when calling notify-service, creating a broken/orphan trace (raising sampling in A will not reconnect a missing header, and access logs alone in D cannot see downstream hops). Fix propagation via OTel auto-instrumentation or a shared HTTP client wrapper. C is the most tempting trap because learners sometimes mix up span_id (changes every hop) with trace_id (must stay constant across the entire request tree).|||B đúng: (1) API Gateway đứng ngay cửa chính — nếu để booking-service mở Root Span thay cho Kong (A, C), toàn bộ thời gian khớp route, kiểm JWT/key-auth và rate limit ở cổng sẽ biến mất khỏi biểu đồ thác. Hơn nữa, tracing trên production phải lấy mẫu (vd 1%–10%, KHÔNG phải 100% như A nói), nên 90%–99% request sẽ không có trace lưu lại — giữ song song correlation-id với echo_downstream: true đảm bảo 100% dòng log xuyên suốt Kong và các service vẫn ghép được theo một mã chung mà khách hàng có thể đọc cho đội hỗ trợ. (2) Theo chuẩn W3C Trace Context, mọi chặng trong cùng một request BẮT BUỘC giữ NGUYÊN trace_id và chỉ sinh span_id mới gắn parent_id của chặng gọi (khiến C sai). Thấy trace_id = bbb2 và parent_id = null chứng tỏ booking-service đã làm rơi header traceparent khi gọi notify-service, tạo trace gãy/mồ côi (tăng tỉ lệ lấy mẫu ở A không nối lại được header bị rơi, còn file-log ở D không nhìn thấy chặng nội bộ). Sửa bằng tự đo đạc OpenTelemetry hoặc hàm bọc HTTP client dùng chung. C là bẫy dễ nhầm nhất vì người mới hay lẫn giữa span_id (đổi ở mỗi chặng) với trace_id (giữ nguyên cả cây request)."
          },
          {
            "question": "You deploy kong:3.9 OSS at the public edge with correlation-id and opentelemetry (KONG_TRACING_SAMPLING_RATE=0.05). Two issues show up in a security and chaos test: (1) an attacker sends 10,000 requests with X-Correlation-ID: shared-123 and traceparent: 00-...-01 (sampled flag 01), tangling logs together and multiplying stored spans by >5x; (2) when the OpenTelemetry Collector slows by 120 ms or returns 503, a custom gateway that awaits OTLP export before replying adds 120 ms to every user response and risks failing requests. How do you fix both?|||Bạn triển khai kong:3.9 OSS ở rìa công khai với plugin correlation-id và opentelemetry (KONG_TRACING_SAMPLING_RATE=0.05). Trong bài kiểm tra bảo mật và chịu lỗi, hai sự cố lộ ra: (1) kẻ tấn công gửi 10.000 request mang sẵn X-Correlation-ID: shared-123 và traceparent: 00-...-01 (cờ lấy mẫu 01), làm log trộn lẫn thành một mớ và lượng span lưu trữ phình hơn 5 lần; (2) khi OpenTelemetry Collector chậm 120 ms hoặc trả 503, một gateway tự viết gọi await xuất OTLP trước khi trả lời đã cộng thẳng 120 ms vào mọi phản hồi của khách và có nguy cơ làm hỏng request. Sửa cả hai thế nào?",
            "options": [
              "Strip or overwrite untrusted incoming X-Correlation-ID and traceparent at the public edge (inherit context only on private internal hops), and export spans asynchronously in batches via a bounded RAM queue that drops excess spans during Collector outages|||Xoá hoặc ghi đè X-Correlation-ID và traceparent chưa tin cậy ở biên công khai (chỉ kế thừa ngữ cảnh trên chặng nội bộ khoá mạng), và xuất span bất đồng bộ theo lô qua hàng đợi RAM có trần, tự bỏ bớt span khi Collector gặp sự cố",
              "Trust incoming traceparent flags from the Internet so browsers can trigger 100% tracing on demand, keep synchronous await OTLP export so zero spans are ever lost, and expose OTel Collector port 4318 plus Jaeger UI 16686 publicly for fast debugging|||Tin cờ traceparent gửi từ Internet để trình duyệt tự bật lấy mẫu 100% khi cần, giữ await xuất OTLP đồng bộ để không rơi span nào, và mở cổng OTel Collector 4318 cùng giao diện Jaeger 16686 ra công khai để gỡ lỗi cho nhanh",
              "Lower KONG_TRACING_SAMPLING_RATE to 0.001 while preserving client-supplied traceparent headers (since a lower local rate overrides the client's -01 flag), and fix Collector 503s by retrying OTLP export synchronously 5 times before replying to the user|||Hạ KONG_TRACING_SAMPLING_RATE xuống 0.001 nhưng giữ nguyên header traceparent do client gửi (vì tỉ lệ thấp tự ghi đè cờ -01 của client), và sửa lỗi Collector 503 bằng cách thử lại xuất OTLP đồng bộ 5 lần trước khi trả lời khách",
              "Disable head-based sampling completely (set KONG_TRACING_SAMPLING_RATE=1.0 on production) so attackers cannot trigger a relative jump in span storage, and buffer all queued spans directly onto the PostgreSQL disk whenever the Collector is unreachable|||Tắt hẳn lấy mẫu đầu vào (đặt KONG_TRACING_SAMPLING_RATE=1.0 trên production) để kẻ tấn công không tạo được mức nhảy vọt dung lượng span, và ghi tạm toàn bộ hàng đợi span xuống đĩa chứa PostgreSQL mỗi khi không nối được Collector"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "A is right: (1) on a public-facing API Gateway, client-supplied X-Correlation-ID and traceparent headers are UNTRUSTED input — preserving them lets an attacker collide logs with a static ID (shared-123) or inject the W3C sampled flag (-01) to trigger a Forced-Sampling Flood across every downstream service (note parent-based sampling honors an accepted -01 flag even when your local sampling_rate is 0.001, making C wrong!). Strip or overwrite untrusted trace/correlation headers at the public edge and only propagate incoming context on private internal hops. (2) Observability must NEVER slow down or crash user traffic (making synchronous await in B and 5x synchronous retries in C dangerous, and never expose OTLP 4317/4318 or Jaeger 16686 to the Internet — OWASP API8:2023, nor leave 100% sampling on production as in D). Export spans asynchronously in batches via a bounded RAM queue that drops excess spans gracefully during Collector outages. C is the most tempting trap because learners often assume lowering KONG_TRACING_SAMPLING_RATE alone overrides an incoming traceparent -01 flag without stripping untrusted headers at the edge.|||A đúng: (1) ở API Gateway mở ra Internet, mọi header X-Correlation-ID và traceparent do client gửi đều là dữ liệu KHÔNG TIN CẬY — giữ nguyên chúng giúp kẻ xấu làm rối log bằng một mã tĩnh (shared-123) hoặc gắn cờ lấy mẫu W3C (-01) để đánh đòn Forced-Sampling Flood xuyên toàn bộ microservice phía sau (chú ý cơ chế kế thừa từ cha vẫn lấy mẫu theo cờ -01 đã chấp nhận dù đặt sampling_rate = 0.001, khiến C sai!). Phải xoá/ghi đè các header lần vết ở biên công khai và chỉ nối tiếp ngữ cảnh ở các chặng nội bộ đã khoá mạng. (2) Hệ thống quan sát TUYỆT ĐỐI không được làm chậm hay kéo sập người dùng (khiến await đồng bộ ở B và retry đồng bộ 5 lần ở C rất nguy hiểm; đồng thời không mở cổng OTLP 4317/4318 hay Jaeger 16686 ra Internet theo OWASP API8:2023 và không để lấy mẫu 100% trên production như D). Hãy xuất span bất đồng bộ theo lô qua hàng đợi RAM có trần, chấp nhận rơi bớt span khi Collector sập. C là bẫy dễ nhầm nhất vì nhiều người tưởng chỉ cần hạ KONG_TRACING_SAMPLING_RATE là tự chặn được cờ -01 mà không cần cắt header chưa tin cậy ở biên."
          },
          {
            "question": "Two production pain points hit a single-VPS system behind Cloudflare (~100–125 s 524 limit): (1) a PromQL alert rate(kong_http_requests_total{code=~\"5..\"}[5m]) / rate(kong_http_requests_total[5m]) > 0.05 wakes the on-call engineer at 2:00 AM over 1 transient error out of 5 requests (20%), while another night the whole VPS/gateway dies and Prometheus (sitting behind that same gateway/VPS) sends zero alerts; (2) on POST /v1/bookings, after lowering Kong's read_timeout to 3 s while non_idempotent is enabled in KONG_NGINX_PROXY_PROXY_NEXT_UPSTREAM with retries > 0 (or via a PUT/client retry after 504) and no Idempotency-Key, a slow upstream creates 3 duplicate bookings in PostgreSQL even though the client receives HTTP 504. What fixes both cleanly?|||Hai nỗi đau production đập vào hệ thống chạy trên một VPS đứng sau Cloudflare (cắt 524 sau ~100–125 giây): (1) luật cảnh báo PromQL rate(kong_http_requests_total{code=~\"5..\"}[5m]) / rate(kong_http_requests_total[5m]) > 0.05 dựng người trực ca dậy lúc 2 giờ sáng chỉ vì 1 lỗi thoáng qua trên 5 request (20%), trong khi một đêm khác cả VPS/gateway chết hẳn mà Prometheus (nằm sau chính gateway/VPS đó) không gửi nổi một cảnh báo nào; (2) trên POST /v1/bookings, sau khi hạ read_timeout của Kong xuống 3 giây trong lúc hệ thống có bật non_idempotent trong KONG_NGINX_PROXY_PROXY_NEXT_UPSTREAM kèm retries > 0 (hoặc dùng nhầm PUT / client tự retry sau 504) mà thiếu Idempotency-Key, một upstream chậm đã tạo ra 3 bản ghi đặt phòng trùng trong PostgreSQL dù client nhận về 504. Cách sửa chuẩn cho cả hai là gì?",
            "options": [
              "Lower the 5xx alert threshold from 5% to 0.1% with for: 0s so alerts fire faster, keep Prometheus solely on the same VPS to simplify networking, and raise Kong's read_timeout to 180 s (above Cloudflare's 125 s) so POST bookings never time out at Kong|||Hạ ngưỡng cảnh báo 5xx từ 5% xuống 0,1% kèm for: 0s để báo nhanh hơn, giữ Prometheus duy nhất trên cùng VPS cho gọn mạng, và tăng read_timeout của Kong lên 180 giây (lớn hơn ngưỡng 125 giây của Cloudflare) để POST không hết giờ ở Kong",
              "Switch the alert to non-200 > 10% without a traffic floor so 2:00 AM single-error blips are diluted by 404 bot scans, and keep non_idempotent retries active with retries: 5 on POST /v1/bookings because Kong automatically rolls back the PostgreSQL transaction on every 504 timeout|||Đổi cảnh báo sang non-200 > 10% không cần sàn lưu lượng để 1 lỗi lúc 2 giờ sáng bị pha loãng bởi bot quét 404, và giữ bật retry non_idempotent với retries: 5 trên POST /v1/bookings vì Kong tự động rollback giao dịch PostgreSQL mỗi khi gặp lỗi timeout 504",
              "Remove read_timeout completely (set to 0 ms) on POST /v1/bookings so slow queries never turn into zombie writes, keep only internal Prometheus running on the VPS, and silence all 5xx pages between midnight and 6:00 AM to protect on-call sleep|||Tắt hẳn read_timeout (đặt 0 ms) trên POST /v1/bookings để truy vấn chậm không thành ghi xác sống, chỉ giữ Prometheus nội bộ trên VPS, và tắt toàn bộ cảnh báo 5xx từ 0 giờ đến 6 giờ sáng để bảo vệ giấc ngủ người trực ca",
              "Add a traffic/error floor + for: window to per-route 5xx alerts plus an external out-of-band probe; keep timeouts shrinking inward (CDN > GW > Service > DB), never enable non_idempotent retries on writes, and pair retries: 0 as a defensive guardrail with Idempotency-Key since 504 only closes the socket, not the DB write|||Gắn sàn lưu lượng/số lỗi + khoảng for: cho cảnh báo 5xx theo route kèm đầu dò ngoài băng; giữ phễu timeout giảm dần vào trong (CDN > GW > Service > DB), không bật retry non_idempotent trên tuyến ghi và đặt retries: 0 làm chốt chặn phòng thủ đi kèm Idempotency-Key vì 504 chỉ đóng socket, không dừng lệnh ghi DB"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "D is right: (1) a raw percentage alert without a traffic floor fires at 20% from 1 error out of 5 low-traffic 2:00 AM requests (lowering the threshold in A makes alert fatigue worse; mixing 404 in B creates false pages; muting overnight in C misses real outages). Always attach a minimum traffic/error floor + a sustained for: window, AND combine internal Prometheus with an external out-of-band uptime probe so you are never blind when the gateway or VPS itself dies (echoing the out-of-band lesson from Meta's 04/10/2021 outage). (2) Setting Kong's read_timeout above Cloudflare's ~100–125 s (A) inverts the timeout funnel so Cloudflare cuts with 524 while Kong logs 499 and 5xx looks green; and disabling timeouts (C) invites connection exhaustion. Crucially, a gateway 504 ONLY closes the TCP socket — it does NOT roll back the running upstream DB transaction (making B wrong: the zombie request finishes writing!). Note how Kong actually retries under the hood: Kong delegates retries to Nginx's proxy_next_upstream, which by default does NOT retry non-idempotent POST after sending the request to an upstream — duplicate rows on timeout strike when non_idempotent is enabled in KONG_NGINX_PROXY_PROXY_NEXT_UPSTREAM with retries > 0, when a write mistakenly uses PUT (retried by default), or when the client retries after 504. Always shrink timeouts inward (CDN > Gateway > Service > DB), never enable non_idempotent on writes, set retries: 0 as a defensive guardrail on write services, and enforce Idempotency-Key. B is the most tempting trap because many developers mistakenly believe a gateway 504 cancels or rolls back the backend transaction.|||D đúng: (1) luật tỉ lệ phần trăm trần không có sàn lưu lượng sẽ nhảy 20% chỉ vì 1 lỗi trên 5 request lúc 2 giờ sáng (hạ ngưỡng ở A càng tăng báo giả; trộn 404 ở B gây nhiễu; tắt cảnh báo ban đêm ở C làm lọt sự cố thật). Luôn gắn sàn lưu lượng/số lỗi tối thiểu + khoảng giữ for:, ĐỒNG THỜI ghép Prometheus nội bộ với đầu dò kiểm tra từ bên ngoài (out-of-band) để không bao giờ bị mù khi chính gateway hay VPS chết (nhắc lại bài học giám sát ngoài băng từ sự cố Meta 04/10/2021). (2) Đặt read_timeout của Kong lớn hơn ~100–125 giây của Cloudflare (A) làm đảo ngược phễu timeout khiến Cloudflare cắt 524 còn Kong ghi 499 trong khi biểu đồ 5xx vẫn xanh; còn tắt hẳn timeout (C) mở đường cho cạn kết nối. Quan trọng nhất: mã 504 ở gateway CHỈ đóng socket TCP, hoàn toàn KHÔNG rollback giao dịch CSDL đang chạy ở upstream (khiến B sai: request xác sống vẫn ghi xong!). Cần hiểu đúng cơ chế retry của Kong: Kong dùng proxy_next_upstream của Nginx nên mặc định KHÔNG tự retry phương thức không bất biến POST sau khi đã gửi request sang upstream — trùng bản ghi khi timeout xảy ra khi bật non_idempotent trong KONG_NGINX_PROXY_PROXY_NEXT_UPSTREAM kèm retries > 0, dùng nhầm PUT (Nginx tự retry mặc định), hoặc khi client tự retry sau 504. Luôn giữ phễu timeout giảm dần (CDN > Gateway > Service > DB), không bật non_idempotent trên tuyến ghi, đặt retries: 0 làm chốt chặn phòng thủ trên service ghi và bắt buộc đi kèm Idempotency-Key. B là bẫy dễ nhầm nhất vì nhiều lập trình viên hay tưởng lầm lỗi 504 ở gateway sẽ tự huỷ hoặc rollback giao dịch ở backend."
          },
          {
            "question": "At 10:15 AM, a per-route 5xx alert fires on LabFlow's gateway. Running the 4-step triage funnel on Kong's JSON access logs, you see: (1) GET /v1/rooms is 100% 200 OK while POST /v1/bookings shows 33% 502/504; (2) latencies.kong stays 2–4 ms on all failing requests while latencies.proxy hits 3000 ms (504) or fails fast (502); (3) grouping by tries (tries[].ip and tries[].port) shows 100% of failures hit replica 10.0.1.14:3001 while 10.0.1.12:3001 and 10.0.1.13:3001 return 200 OK in ~18 ms; (4) you copy request.headers[\"x-correlation-id\"]: \"req-9f2c...\" from a failed line. What is your exact diagnosis and fastest next action?|||Lúc 10:15 sáng, cảnh báo 5xx theo route kêu trên gateway của LabFlow. Chạy phễu khoanh vùng 4 bước trên JSON access log của Kong, bạn thấy: (1) GET /v1/rooms đạt 100% 200 OK trong khi POST /v1/bookings bị 33% lỗi 502/504; (2) latencies.kong luôn chỉ 2–4 ms trên mọi request lỗi còn latencies.proxy chạm 3000 ms (504) hoặc đứt ngay (502); (3) gom theo mảng tries (tries[].ip và tries[].port) thấy 100% ca lỗi rơi đúng vào bản sao 10.0.1.14:3001 trong khi 10.0.1.12:3001 và 10.0.1.13:3001 vẫn trả 200 OK trong ~18 ms; (4) bạn chép mã request.headers[\"x-correlation-id\"]: \"req-9f2c...\" từ một dòng lỗi. Chẩn đoán chính xác và bước hành động nhanh nhất tiếp theo là gì?",
            "options": [
              "Kong's Redis rate-limiting plugin is congested across the cluster, causing 33% of bookings to drop; restart every Kong gateway container immediately and flush Redis before checking any backend application logs|||Plugin rate-limiting nối Redis của Kong đang nghẽn toàn cụm làm 33% đơn đặt phòng lỗi; hãy khởi động lại toàn bộ container Kong gateway ngay và xoá sạch Redis trước khi đọc bất kỳ log ứng dụng phía sau nào",
              "The shared PostgreSQL database has crashed for every booking replica; trigger a primary database failover immediately without checking 10.0.1.14:3001 because 33% 502/504 on a write route proves a database-wide outage|||Cơ sở dữ liệu PostgreSQL dùng chung đã sập với mọi bản sao đặt phòng; hãy chuyển đổi dự phòng (failover) ngay CSDL chính mà không cần xem 10.0.1.14:3001 vì 33% lỗi 502/504 trên tuyến ghi chứng tỏ sự cố toàn CSDL",
              "Kong is healthy (latencies.kong 2–4 ms) and only replica 10.0.1.14:3001 is failing while .12 and .13 are fine; drain/eject 10.0.1.14:3001 and inspect its app logs straight via X-Correlation-ID \"req-9f2c...\"|||Kong hoàn toàn khoẻ (latencies.kong 2–4 ms) và chỉ duy nhất bản sao 10.0.1.14:3001 hỏng trong khi .12 và .13 chạy tốt; rút/loại 10.0.1.14:3001 khỏi vòng tải và bám X-Correlation-ID \"req-9f2c...\" đọc thẳng log máy đó",
              "The 33% error rate is just normal 429 rate limiting misclassified as 502/504 by Kong's proxy layer; raise the route's rate limit and increase read_timeout from 3000 ms to 60000 ms across all three replicas|||Tỉ lệ lỗi 33% chỉ là giới hạn lượt 429 bình thường bị lớp proxy của Kong gắn nhầm thành 502/504; hãy nới giới hạn lượt của route và nâng read_timeout từ 3000 ms lên 60000 ms cho cả ba bản sao đặt phòng"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "C is right: the 4-step triage funnel narrows the problem cleanly in minutes: (1) blast radius is strictly POST /v1/bookings (GET /v1/rooms is unaffected); (2) latencies.kong is 2–4 ms, ruling out Kong/Redis plugin congestion (making A wrong — restarting Kong would cause unnecessary downtime for healthy traffic!); (3) Kong's tries array (tries[].ip and tries[].port in kong.log.serialize()) proves 100% of errors come from 10.0.1.14:3001 while 10.0.1.12 and 10.0.1.13 succeed in ~18 ms — ruling out a global PostgreSQL outage (making B wrong, and 502/504 is never misclassified 429 as in D). The fastest recovery is draining/removing 10.0.1.14:3001 so healthy replicas handle 100% of traffic while you trace the exact stack trace on 10.0.1.14:3001 via request.headers[\"x-correlation-id\"] (\"req-9f2c...\", also echoed in response.headers[\"x-correlation-id\"] unless extracted via custom_fields_by_lua). B is the most tempting trap because seeing 504 timeouts on a write route often tempts engineers to jump straight to blaming PostgreSQL without checking Step 3 (tries[].ip) first.|||C đúng: phễu khoanh vùng 4 bước cắt gọn phạm vi chỉ trong vài phút: (1) bán kính ảnh hưởng gói gọn ở POST /v1/bookings (GET /v1/rooms không bị gì); (2) latencies.kong chỉ 2–4 ms, loại trừ ngay khả năng nghẽn Kong hay plugin Redis (khiến A sai — khởi động lại Kong lúc này chỉ tự gây gián đoạn cho phần lưu lượng đang khoẻ!); (3) gom theo mảng tries (tries[].ip và tries[].port trong kong.log.serialize()) chứng minh 100% lỗi rơi vào 10.0.1.14:3001 trong khi 10.0.1.12 và 10.0.1.13 vẫn chạy ~18 ms — loại trừ ngay giả thuyết sập toàn bộ PostgreSQL (khiến B sai, còn 502/504 không bao giờ là 429 gắn nhầm như D). Cách cứu nhanh nhất là rút/loại 10.0.1.14:3001 khỏi vòng cân bằng tải để hai bản sao khoẻ gánh 100% lưu lượng, rồi bám mã request.headers[\"x-correlation-id\"] (\"req-9f2c...\", cũng có trong response.headers[\"x-correlation-id\"] trừ khi trích riêng bằng custom_fields_by_lua) đọc thẳng stack trace trên đúng 10.0.1.14:3001. B là bẫy dễ nhầm nhất vì khi thấy 504 trên tuyến ghi dữ liệu, người trực ca rất hay nhảy ngay sang đổ lỗi cho PostgreSQL mà quên kiểm Bước 3 (tries[].ip)."
          }
        ]
      },
    },
  ],
};
