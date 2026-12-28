/**
 * api-gateway — Chapter 9 — Interviews and capstone / Chương 9 — Phỏng vấn và dự án cuối
 * Soạn: Gemini Neon (agy gemini-4-neon-high) theo scratchpad agy-a-api-gateway/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật, URL GET 200, link bài có thật, chống trùng DA-CO.md)
 * · soát kiến thức Gemini Carbon (agy gemini-4-carbon-high). Ghép bằng ghep.mjs 2026-12-28T04:53. GIỮ slug + title chương (seeder neo bằng chúng).
 */
export default {
  title: "Chapter 9 — Interviews and capstone|||Chương 9 — Phỏng vấn và dự án cuối",
  description: "Trả lời câu hỏi gateway trong System Design và dựng một cổng hoàn chỉnh.",
  lessons: [
    {
      title: "9.1 — API gateway questions in system design interviews|||9.1 — Câu hỏi về API Gateway trong phỏng vấn System Design",
      slug: "api-gateway-9-1-phong-van",
      type: "LESSON",
      isFreePreview: true,
      description: "Cách trả lời các câu hỏi về API Gateway trong phỏng vấn System Design: thiết kế rate limiter phân tán, phân biệt API Gateway với Service Mesh, và kỹ thuật vẽ sơ đồ kiến trúc rõ ràng trong 5 phút đầu kèm demo Node.js + Redis chạy thật.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 9 · Lesson 9.1 · System Design Interviews</span>
<h2>How to answer API gateway questions in a System Design interview without freezing at the whiteboard</h2>
<p class="lead">Across Chapters 0 through 8, you built routing, JWT verification, Redis rate limiting, caching, observability, canary releases, gateway selection, and production hardening. Now comes the moment that decides whether you pass a backend or internship interview: sitting in front of a blank whiteboard (or Excalidraw) with 45 minutes on the clock and hearing <em>&quot;Design an API rate limiter&quot;</em>, <em>&quot;Why not replace your API gateway with a service mesh?&quot;</em>, or <em>&quot;Draw the architecture for your booking platform in five minutes.&quot;</em> This lesson turns everything you learned in this course into a repeatable interview playbook — backed by live Node.js + Redis experiments you can run on your laptop before interview day.</p>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/interview-prep/learn?lessonSlug=pv-7-3-system-design">Interview Prep 7.3 (System design for juniors: expectations and 4-step framework)</a>, <a href="/courses/system-design/learn?lessonSlug=sysd-1-1-uoc-luong">System Design 1.1 (Quick estimation from real measurements)</a>, <a href="/courses/system-design/learn?lessonSlug=sysd-2-3-stateless-lb">System Design 2.3 (Stateless app servers behind a load balancer)</a>, <a href="/courses/redis/learn?lessonSlug=rd-3-5-gioi-han-tan-suat">Redis 3.5 (Rate limiting in four ways)</a>, and <a href="/courses/api-design/learn?lessonSlug=api-5-3-rate-limit">API Design 5.3 (Rate limits, token bucket, and proxy traps)</a>: you already know the general 4-step interview rhythm, basic sizing math, and single-service rate limit mechanics. This lesson does <strong>not</strong> repeat those basics — it focuses specifically on <strong>how to defend an API gateway under System Design deep-dive questions, separate Gateway from Service Mesh cleanly, and draw a production-grade diagram in the first five minutes</strong>.</p></div>

<h3>1. What interviewers actually grade when they ask about an API gateway</h3>
<p>Picture an office tower hiring an architect to design the main entrance lobby. If a candidate walks in and shouts <em>&quot;I will buy the most expensive turnstile brand on the market!&quot;</em> without asking how many visitors arrive at 9 AM, how deliveries enter the back door, or what happens if the badge reader loses power, nobody will hire them. System Design interviewers think the exact same way about API gateways.</p>
<p>Mentioning brand names like Kong, AWS API Gateway, or Istio earns almost zero points on its own. Instead, interviewers score you on four concrete engineering habits:</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Clarify scope before drawing</div><div class="lz-nsub">Ask whether traffic is external partners, web/mobile users, or internal services; ask peak QPS, latency budget, and whether you even need an API gateway yet.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Keep layer boundaries sharp</div><div class="lz-nsub">Separate Edge CDN/WAF, L4 Load Balancer, API Gateway (North–South), Service Mesh (East–West), and application logic — never turn the gateway into a &quot;magic box&quot;.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Quantify &amp; state trade-offs out loud</div><div class="lz-nsub">Explain <em>why</em> Token Bucket beats Fixed Window for burst smoothing, <em>why</em> Redis Lua beats naive GET+SET, and what accuracy you trade for latency across regions.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Design for failure on day one</div><div class="lz-nsub">Always answer what breaks when a gateway node dies, Redis stalls, an upstream hangs, or a bad route config is pushed fleet-wide.</div></div></div>
</div>

<p>Notice how this mirrors the real world. On a student capstone like <strong>LabFlow</strong> (a Node.js room service, a Spring Boot booking service, and a notification service) or a solo production site like <code>cuongthai.com</code>, your credibility jumps the moment you say <em>&quot;At one VPS and one Express backend, I deliberately kept plain Nginx; once we split into multiple services with Free/Pro partner quotas, I introduce a multi-node API gateway.&quot;</em> You already practiced defending that gateway choice table in <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-7-4-bang-chon">Lesson 7.4</a>; now let us master the three toughest System Design interview prompts.</p>

<h3>2. Classic Prompt 1 — Design a Distributed Rate Limiter at the API Gateway</h3>
<p><em>&quot;Design a rate limiter for our public API.&quot;</em> This is one of the most frequent backend System Design questions (covered conceptually in Alex Xu&#39;s <em>System Design Interview</em> and deepened in <a href="/courses/system-design/learn?lessonSlug=sysd-5-1-thuat-toan">System Design Chapter 5</a>). When it appears in an API gateway interview, do not jump straight into drawing a Redis box. Follow five crisp steps in order.</p>

<h4>Step A — Five clarifying questions (2 minutes)</h4>
<ul>
  <li><strong>What is the rate-limit key?</strong> Per API key / consumer (B2B partners), per authenticated <code>userId</code>, per IP (anonymous login/signup), or per route (strict limit on <code>POST /api/ai/ask</code>, looser limit on <code>GET /api/rooms</code>)?</li>
  <li><strong>What is the scale and traffic shape?</strong> Peak requests per second (QPS), number of active keys in a time window, and whether traffic is smooth or spiky (e.g., campus lab registration opening at 8:00 AM).</li>
  <li><strong>Exactness vs. latency budget:</strong> Must the quota be strictly enforced to the single request (billing / AI token spend), or is a small overshoot acceptable in exchange for sub-millisecond overhead?</li>
  <li><strong>Failure policy when the counter store fails:</strong> Should the gateway fail-open (let requests through), fail-closed (reject with <code>503</code>/<code>500</code>), or degrade to a per-node local fallback?</li>
  <li><strong>Single region or multi-region?</strong> A single region lets all gateway nodes hit one nearby Redis cluster (&lt;1–2 ms). Multiple regions force a cross-continent synchronization trade-off.</li>
</ul>

<h4>Step B — Quick back-of-the-envelope sizing (2 minutes)</h4>
<p>Never invent mysterious percentages. State your assumptions out loud and multiply simple numbers so the interviewer can follow and adjust them. Suppose the interviewer gives you: <strong>50,000 peak QPS</strong>, <strong>2,000,000 active API keys</strong> inside the active TTL window, and an approximate Redis hash footprint of <strong>~180 bytes per key</strong> (key string + <code>tokens</code> + <code>ts</code> fields + Redis hash overhead):</p>
<ul>
  <li><strong>Redis memory:</strong> <code>2,000,000 &times; 180 bytes &approx; 360,000,000 bytes &approx; 343.3 MB</code>. Multiply by a <code>2&times;</code> safety factor for allocator fragmentation and replication buffers &rarr; <strong>~686.6 MB</strong>. That fits comfortably in memory on a single Redis shard (with a Primary + Replica for high availability).</li>
  <li><strong>Gateway node count:</strong> Assuming a conservative target of <code>10,000 safe QPS per gateway node</code> (leaving CPU headroom for TLS, JWT parsing, and traffic spikes), you need <code>50,000 / 10,000 = 5</code> active nodes plus <code>1</code> standby node (<code>N + 1</code>) = <strong>6 stateless gateway nodes per region</strong> behind a Layer 4 Load Balancer.</li>
  <li><strong>Throughput &amp; hot-key check:</strong> <code>50,000</code> atomic Lua <code>EVAL</code> ops/sec is within reach of one modern Redis shard if commands are short, <em>provided</em> traffic is spread across keys — if one giant partner or a coordinated attack sends <code>30%</code> of traffic to 10 keys, you must think about sharding or hot-key mitigation. You will run and verify this exact calculator in Demo 3 below.</li>
</ul>

<h4>Step C — Where should the rate limiter live?</h4>
<p>Interviewers love asking <em>&quot;Why put it in the API gateway instead of inside Express/Spring Boot or at the CDN?&quot;</em> Answer with a four-layer comparison (you can also read the broader placement analysis in <a href="/courses/system-design/learn?lessonSlug=sysd-5-4-dat-dau">System Design 5.4</a>):</p>

<table>
  <thead>
    <tr>
      <th>Layer</th>
      <th>What it protects well</th>
      <th>Weakness if used alone</th>
      <th>Interview verdict</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Client side</strong></td>
      <td>Polite backoff and smoothing from honest SDKs</td>
      <td>Completely untrusted — any attacker ignores client code with <code>curl</code></td>
      <td>Never a security boundary; helper only</td>
    </tr>
    <tr>
      <td><strong>Edge CDN / WAF</strong></td>
      <td>Volumetric floods and IP/ASN bursts before traffic hits your VPC</td>
      <td>Limited visibility into your internal user tiers, business plans, or JWT claims</td>
      <td>First shield for DDoS (covered further in <a href="/courses/ddos-protection">DDoS Protection</a>)</td>
    </tr>
    <tr>
      <td><strong>API Gateway (Recommended core)</strong></td>
      <td>Unified enforcement per API key, JWT consumer, and route across polyglot services (Node.js + Spring Boot) with standard RFC 6585 headers</td>
      <td>Needs a shared counter store (Redis) when running &ge; 2 gateway nodes</td>
      <td><strong>Primary answer</strong> for multi-service APIs and Free/Pro plans</td>
    </tr>
    <tr>
      <td><strong>Application service</strong></td>
      <td>Domain-specific quotas (e.g., max 3 active room bookings per student per week)</td>
      <td>Duplicated middleware across languages; flood traffic already reached app threads/DB pool</td>
      <td>Keep for business rules; do not duplicate edge throttling</td>
    </tr>
  </tbody>
</table>

<h4>Step D — Data flow, algorithm choice, and atomic Redis Lua</h4>
<p>Recall from <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-3-1-thuat-toan">Lesson 3.1</a> and <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-3-2-redis-cum">Lesson 3.2</a> why <strong>Token Bucket</strong> (or Sliding Window Counter) executed inside a <strong>single Redis Lua script</strong> is the gold-standard interview answer: Token Bucket allows short natural bursts up to bucket capacity while bounding the sustained average rate, stores only two fields per key (<code>tokens</code> and last timestamp <code>ts</code>), and avoids Fixed Window&#39;s boundary spike (where a client fires 2&times; the limit right across <code>00:59</code> and <code>01:00</code>).</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1. Edge LB</span><span class="lz-t">Spread across &ge;2 GW nodes</span><span class="lz-d">Client request enters through L4 Load Balancer into any stateless API gateway node.</span></div>
  <div class="lz-step"><span class="lz-k">2. Identify</span><span class="lz-t">Extract key &amp; rule</span><span class="lz-d">Gateway validates API key or JWT, strips spoofed client headers, and loads the plan rule from local cached config.</span></div>
  <div class="lz-step"><span class="lz-k">3. Atomic EVAL</span><span class="lz-t">1 RTT to Redis Lua</span><span class="lz-d">Lua script reads <code>redis.call(&#39;TIME&#39;)</code>, refills tokens, checks <code>&ge; 1</code>, decrements, sets TTL — zero race condition across nodes.</span></div>
  <div class="lz-step"><span class="lz-k">4. Decide</span><span class="lz-t">Forward or 429</span><span class="lz-d">Allowed &rarr; forward to upstream with <code>RateLimit-*</code> headers. Denied &rarr; return HTTP <code>429 Too Many Requests</code> + <code>Retry-After</code> (RFC 6585).</span></div>
</div>

<h4>Step E — The four deep-dive follow-ups you MUST anticipate</h4>
<ol>
  <li><strong>Race condition between two gateway nodes:</strong> If node 1 and node 2 both run <code>GET</code> (see 4/5 used), wait a few milliseconds, and both run <code>SET 5</code>, two requests sneak through on the last slot. Putting read + refill + decrement inside one Redis Lua script (or <code>INCR</code> + atomic expire for fixed window) makes Redis execute it serially on its single command thread — zero lost updates. Using <code>redis.call(&#39;TIME&#39;)</code> inside Lua also eliminates clock skew between gateway nodes. (See <a href="/courses/system-design/learn?lessonSlug=sysd-5-2-redis-lua">System Design 5.2</a> for deeper Lua patterns.)</li>
  <li><strong>Redis failure or slow brownout:</strong> Never say <em>&quot;just fail open&quot;</em> for every endpoint. Split routes by risk: read-only catalog (<code>GET /api/rooms</code>) &rarr; <strong>fail-open</strong> (stay available); paid LLM/SMS endpoint (<code>POST /api/ai/ask</code>) &rarr; <strong>fail-closed</strong> (protect budget); critical write route (<code>POST /api/bookings</code>) &rarr; <strong>local-fallback</strong> (<code>ceil(limit / N)</code> in gateway RAM). Always set a short Redis timeout (e.g., 50–100 ms), disable offline command queueing, and trip a short circuit breaker so a hanging Redis never stalls gateway workers.</li>
  <li><strong>Hot key flooding one Redis shard:</strong> If a single API key generates massive QPS, sharding Redis by key hash still lands all of that key&#39;s traffic on one shard. Mitigation: batch small token leases locally on each gateway node (e.g., fetch 20 tokens at once from Redis) or sync asynchronously at a short interval, trading minor overshoot for a dramatic drop in Redis calls.</li>
  <li><strong>Multi-region deployment (Singapore + US):</strong> Calling a Redis primary across the ocean adds 150–250 ms to every request — unacceptable on the hot path. Standard solutions: (a) <strong>sticky geo-routing</strong> (pin each customer/tenant to a home region&#39;s Redis), (b) <strong>regional quota splitting</strong> (split 1,000 req/min into 600 SG + 400 US), or (c) <strong>local Redis + asynchronous replication/gossip</strong> (accepting small temporary overshoot for low latency; covered further in <a href="/courses/system-design/learn?lessonSlug=sysd-5-3-phan-tan">System Design 5.3</a> and the upcoming <a href="/courses/distributed-systems">Distributed Systems</a> course).</li>
</ol>

<div class="note-ct"><p><strong>Real production detail from <code>cuongthai.com</code>:</strong> On <code>cuongthai.com</code>, anti-spam protection for AI questions enforces limits per minute, per day, and per day by IP — and critically, it counts <strong>user questions (outer requests)</strong>, not internal LLM tool-call loop iterations, alongside a default daily token cap even when an environment variable is forgotten. In an interview, distinguishing <em>what unit you count</em> (HTTP requests vs. expensive downstream units like AI tokens or questions) immediately signals real operational experience.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Trap 1 — Naming an algorithm and stopping there.</strong> Many candidates say <em>&quot;I will use Token Bucket with Redis&quot;</em> and think they finished. In reality, that is only 30% of the score. If you forget atomic Lua execution (allowing race conditions across nodes), ignore Redis timeouts/brownouts (hanging every API request when Redis stalls), or forget standard RFC 6585 headers (<code>429</code> + <code>Retry-After</code>), clients will hammer your gateway in blind retry loops and turn a minor spike into a full outage.</p></div>

<h3>3. Classic Prompt 2 — API Gateway vs. Service Mesh: never confuse North–South with East–West</h3>
<p><em>&quot;We already use Istio (or Linkerd) as a service mesh. Why do we still need an API gateway like Kong? Can&#39;t one replace the other?&quot;</em></p>
<p>You met both layers briefly in <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-0-1-so-sanh">Lesson 0.1</a>. In a System Design interview, this question tests whether you truly understand <strong>traffic direction</strong> and <strong>organizational boundaries</strong>. Anchor your answer with our office building analogy right away:</p>
<ul>
  <li><strong>API Gateway = The Main Lobby Reception Desk (North–South traffic):</strong> Handles visitors coming <em>from the street outside</em> into the building. It checks visitor IDs or partner passes (API keys, JWT, OAuth2), enforces visitor-tier turnstiles (Free/Pro quotas, RFC 6585 <code>429</code>), terminates public TLS, handles CORS for browsers, exposes clean public versioned URLs (<code>/v1/bookings</code>), and hides internal floor layouts.</li>
  <li><strong>Service Mesh = Internal Badge Readers &amp; Encrypted Intercoms between Departments (East–West traffic):</strong> Handles employees inside the building talking <em>to each other</em> (<code>booking-service</code> calling <code>notification-service</code> or <code>inventory-service</code>). Lightweight proxies (sidecars like Envoy / <code>linkerd2-proxy</code>, or node-level ambient proxies) automatically enforce mutual TLS (mTLS) with cryptographic workload identities (such as SPIFFE), retries with timeouts, circuit breaking, internal traffic shifting, and uniform service-to-service tracing — without changing application code in Node.js, Java, or Go.</li>
</ul>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">1. Edge CDN / WAF</span><span class="lz-v">Public Internet edge: DNS, TLS termination, DDoS filtering, static asset caching (e.g., Cloudflare on <code>cuongthai.com</code>).</span></div>
  <div class="lz-layer"><span class="lz-k">2. L4 Load Balancer</span><span class="lz-v">Spreads raw TCP/TLS connections across multiple healthy API Gateway nodes so the gateway itself is never a single point of failure.</span></div>
  <div class="lz-layer"><span class="lz-k">3. API Gateway (North–South)</span><span class="lz-v">External API boundary: API keys/consumers, JWT/OAuth2, Free/Pro quotas, response caching, CORS, API versioning, BFF routing, public access logs.</span></div>
  <div class="lz-layer"><span class="lz-k">4. Service Mesh (East–West)</span><span class="lz-v">Internal service-to-service plane: automatic mTLS identity, service discovery, uniform retries/timeouts, fine-grained internal canary, East–West telemetry.</span></div>
  <div class="lz-layer"><span class="lz-k">5. Services &amp; Data Stores</span><span class="lz-v">Domain microservices (Node.js, Spring Boot) inside a private network + their own databases/queues — unreachable directly from the Internet.</span></div>
</div>

<h4>Seven-axis interview comparison table</h4>
<table>
  <thead>
    <tr>
      <th>Criterion</th>
      <th>API Gateway (e.g., Kong 3.9 OSS, AWS API GW)</th>
      <th>Service Mesh (e.g., Istio, Linkerd)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Traffic direction</strong></td>
      <td><strong>North–South</strong> (external clients &harr; internal services)</td>
      <td><strong>East–West</strong> (internal service A &harr; internal service B)</td>
    </tr>
    <tr>
      <td><strong>Identity model</strong></td>
      <td>External users, mobile apps, B2B API consumers (API key, JWT, OAuth2)</td>
      <td>Internal workloads / service accounts via mTLS certificates (e.g., SPIFFE IDs)</td>
    </tr>
    <tr>
      <td><strong>API product awareness</strong></td>
      <td>High — understands API plans, quotas, consumer billing, version deprecation, external CORS/cache</td>
      <td>Low — focused on resilient networking, security policies, and telemetry between workloads</td>
    </tr>
    <tr>
      <td><strong>Deployment shape</strong></td>
      <td>Centralized cluster of &ge; 2 edge gateway nodes</td>
      <td>Distributed data plane (sidecar next to each pod or node-level ambient proxy) + central control plane</td>
    </tr>
    <tr>
      <td><strong>Operational cost</strong></td>
      <td>Low–moderate (one edge tier + Redis if clustered rate limiting)</td>
      <td>High — certificate rotation, control-plane upgrades, proxy memory/CPU tax on every workload</td>
    </tr>
    <tr>
      <td><strong>When needed alone</strong></td>
      <td>3–15 microservices (like LabFlow expanding) with external Web/Mobile/Partner APIs</td>
      <td>Rarely alone without an edge ingress/gateway; mainly internal compute grids with no public API</td>
    </tr>
    <tr>
      <td><strong>When used together</strong></td>
      <td colspan="2">Medium-to-large polyglot microservice fleets (dozens of services) needing external API management at the front door <strong>and</strong> zero-trust mTLS + uniform retries internally</td>
    </tr>
  </tbody>
</table>

<h4>How to answer the three trick follow-up questions</h4>
<ol>
  <li><strong>&quot;Istio also has an Ingress Gateway and rate-limit filters — can I delete Kong?&quot;</strong> Answer: <em>&quot;For pure L7 routing and basic mTLS termination at the cluster edge, a mesh ingress or Kubernetes Gateway API can work. However, if we run a public API product with self-service API keys, Free/Pro consumer quotas, response caching, OAuth2/JWT consumer mapping, and per-partner analytics, a dedicated API gateway solves those natively without writing custom Envoy filters in C++/Wasm.&quot;</em></li>
  <li><strong>&quot;Where do Kubernetes Ingress and Gateway API fit?&quot;</strong> Answer: <em>&quot;Ingress / Gateway API is the Kubernetes-native specification for bringing North–South traffic into a cluster (covered in the upcoming <a href="/courses/kubernetes">Kubernetes</a> course). You can back it with an API gateway controller (such as Kong Ingress Controller) so Kubernetes routes and gateway plugins live in the same GitOps workflow.&quot;</em></li>
  <li><strong>&quot;If we don&#39;t have a service mesh yet, should Service A call Service B back through the public API Gateway?&quot;</strong> Answer: <em>&quot;No — that is the <strong>hairpinning</strong> anti-pattern. Sending internal traffic back out to the edge gateway adds extra network hops (<code>3 &rarr; 4</code>), doubles both Gateway passes and customer rate-limit quota deductions (<code>1 &rarr; 2</code>), and wastes external gateway CPU (you will see this exact bug happen in Demo 2). Without a mesh, Service A should call Service B directly over the private internal network with timeouts and internal auth/mTLS.&quot;</em></li>
</ol>

<div class="pitfall co-tieu-de"><p><strong>Trap 2 — Over-engineering a Service Mesh for 3 services, or hairpinning East–West calls through the API Gateway.</strong> In junior/mid interviews, drawing Istio for a 3-service booking app immediately invites the question <em>&quot;How much RAM and on-call effort does that add for 4 developers?&quot;</em> Say clearly: <em>&quot;For 3 services (Rooms, Bookings, Notifications), I use an API Gateway at the edge and direct private-network calls internally. I only introduce a Service Mesh when service count, polyglot languages, and zero-trust compliance requirements justify its operational cost.&quot;</em></p></div>

<h3>4. How to draw an API Gateway architecture diagram in the first 5 minutes</h3>
<p>The biggest reason candidates run out of time in a 45-minute System Design round is drawing backwards: spending 12 minutes sketching Kafka topics, Kubernetes namespaces, and database shards before showing how a single HTTP request enters the system. Instead, use a strict <strong>5-minute skeleton protocol</strong> that builds from left to right along the request path:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Min 0–1</span><span class="lz-t">Anchor 2 numbers</span><span class="lz-d">Write peak QPS, client types (Web/Mobile/Partner), and top constraint (e.g., Free/Pro quotas or p95 &lt; 200 ms) in the top corner.</span></div>
  <div class="lz-step"><span class="lz-k">Min 1–2</span><span class="lz-t">Draw North–South spine</span><span class="lz-d">Clients &rarr; CDN/WAF &rarr; L4 LB &rarr; <strong>API Gateway Cluster (&ge;2 nodes)</strong> &rarr; 2–3 Services in a dashed <em>Private Network</em> box &rarr; Databases.</span></div>
  <div class="lz-step"><span class="lz-k">Min 2–3</span><span class="lz-t">Attach 3 satellites</span><span class="lz-d">Connect Gateway to: (1) IdP/JWKS cache for auth, (2) Redis (Primary+Replica) for rate limit &amp; cache, (3) Telemetry sink (Logs/Metrics/Traces).</span></div>
  <div class="lz-step"><span class="lz-k">Min 3–4</span><span class="lz-t">Separate Control Plane</span><span class="lz-d">Draw a small box on top: <code>Git &rarr; CI/CD &rarr; Admin/Config</code> (isolated from Internet), proving you know DB-less GitOps and Admin API security.</span></div>
  <div class="lz-step"><span class="lz-k">Min 4–5</span><span class="lz-t">Walk 1 request &amp; invite deep dive</span><span class="lz-d">Trace <code>POST /v1/bookings</code> end to end, mark 3 failure points (GW node down, Redis stall, slow upstream), and ask: <em>&quot;Which part should we zoom into?&quot;</em></span></div>
</div>

<h4>Reference 5-minute whiteboard skeleton (LabFlow multi-service platform)</h4>
<p>Here is the exact clean layout you can reproduce on paper or Excalidraw in under five minutes. Notice what is <em>intentionally</em> visible (HA gateway nodes, private network boundary, isolated GitOps control plane, fail-mode note on Redis) and what is <em>intentionally</em> left out until needed (no premature Service Mesh for 3 services):</p>

<pre><code class="language-text">                      [Git Repo: kong.yml] --&gt; [CI Validate + Staging]
                                                        | (Isolated Admin / Config push)
                                                        v
[Web / Mobile / Partner]                +---------------------------------------+
          |                             |   API Gateway Cluster (N+1 &gt;= 2)      |
          v                             |   - Auth (API key / JWT via JWKS)     |
   [Edge CDN / WAF] --&gt; [L4 Edge LB] --&gt;|   - Rate Limit (Redis Lua + 429)      |--&gt; [Logs / Prometheus / OTel]
                                        |   - Routing, CORS, Correlation-ID     |
                                        +----+------------------------+---------+
                                             |                        |
                              (1 RTT, 100ms  |                        | North-South only
                               timeout)      v                        v (Private VPC / internal net)
                                   [Redis Primary+Replica]    +-------------------------------------+
                                   (fail-open: /rooms         |  [Room Svc (Node.js)]  --&gt; [PG]     |
                                    fail-closed: /ai          |  [Booking Svc (Spring)]--&gt; [PG]     |
                                    local-fb: /bookings)      |       | (Direct East-West / Queue)  |
                                                              |       v                             |
                                                              |  [Notify Svc]                       |
                                                              +-------------------------------------+</code></pre>

<p><strong>What if Web and Mobile need completely different JSON payloads?</strong> Do not bloat the edge API Gateway with custom aggregation logic. Add a thin <strong>BFF (Backend-for-Frontend)</strong> box right behind the API Gateway (one for Mobile, one for Web — as studied in <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-4-4-bff-gop">Lesson 4.4</a>), keeping the edge gateway focused on cross-cutting policies.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap 3 — The &quot;Magic Box&quot; API Gateway &amp; the Single-Node Sketch.</strong> Two tiny drawing mistakes lose huge trust in interviews: (1) drawing a single unlabeled box for the API Gateway (the interviewer immediately asks <em>&quot;So if that one machine reboots, the entire company goes down?&quot;</em> — always draw overlapping boxes or label <code>&ge; 2 nodes behind L4 LB</code>), and (2) pushing business logic like payment calculation, complex SQL joins, or 2-minute AI jobs inside the gateway. Remember: <em>smart endpoints, dumb pipes</em> — keep business workflows inside services, and move long-running jobs to async queues or streaming.</p></div>

<h3>5. Step-by-step runnable proofs: 3 live Node.js + Redis demos for interview defense</h3>
<p>Theory fades under interview pressure; seeing real HTTP status codes, race conditions, and failure modes sticks permanently. All three scripts below live in <code>chay/api-gateway-9-1-phong-van/</code>, run strictly on <code>127.0.0.1</code> within the course port range (<code>21410–21418</code>), and shut down cleanly inside <code>finally</code>. Measurements below were executed on the authoring machine (<code>macOS arm64, Node v26.8.1, Redis 8.2.2</code> — a single run; timing and concurrency ordering on your laptop may vary slightly).</p>

<h4>Demo 1 — Proving the race condition, atomic Redis Lua Token Bucket, and 3 Redis-down fail modes</h4>
<p>This script spins up a real temporary <code>redis-server</code> on port <code>21410</code>, two stateless API Gateway nodes (<code>gw-1 :21411</code>, <code>gw-2 :21412</code>), and an upstream service (<code>:21413</code>). It executes three phases you will talk through in every Rate Limiter interview: (A) naive <code>GET</code> + <code>SET</code> leaking requests under concurrency, (B) atomic Redis Lua Token Bucket using <code>redis.call(&#39;TIME&#39;)</code> returning exact <code>5/12</code> + RFC 6585 headers, and (C) killing Redis live to verify <code>fail-open</code>, <code>fail-closed</code>, and <code>local-fallback</code> side by side.</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/api-gateway-9-1-phong-van/01-rate-limiter-race-va-redis-lua.mjs (core excerpt)</span>
import http from &#39;node:http&#39;;
import Redis from &#39;ioredis&#39;;
import { batRedisTam } from &#39;../../cong-cu/redis-tam.mjs&#39;;

const TOKEN_BUCKET_LUA = &#96;
local key = KEYS[1]
local capacity = tonumber(ARGV[1])
local refill_per_sec = tonumber(ARGV[2])
local ttl_sec = tonumber(ARGV[3])

local now_t = redis.call(&#39;TIME&#39;)
local now_ms = tonumber(now_t[1]) * 1000 + math.floor(tonumber(now_t[2]) / 1000)

local data = redis.call(&#39;HMGET&#39;, key, &#39;tokens&#39;, &#39;ts&#39;)
local tokens = tonumber(data[1])
local last_ts = tonumber(data[2])

if tokens == nil then
  tokens = capacity
  last_ts = now_ms
else
  local elapsed_sec = math.max(0, (now_ms - last_ts) / 1000.0)
  tokens = math.min(capacity, tokens + elapsed_sec * refill_per_sec)
  last_ts = now_ms
end

local allowed = 0
local retry_after = 0
if tokens &gt;= 1 then
  tokens = tokens - 1
  allowed = 1
else
  retry_after = math.ceil((1 - tokens) / refill_per_sec)
end

redis.call(&#39;HSET&#39;, key, &#39;tokens&#39;, tostring(tokens), &#39;ts&#39;, tostring(last_ts))
redis.call(&#39;EXPIRE&#39;, key, ttl_sec)
return { allowed, math.floor(tokens), retry_after }
&#96;;

<span class="tok-comment">// When Redis throws (stopped/unreachable), each route obeys its own risk policy:</span>
<span class="tok-comment">//   /api/rooms    -&gt; fail-open (200)</span>
<span class="tok-comment">//   /api/ai/ask   -&gt; fail-closed (503, 0 upstream hits)</span>
<span class="tok-comment">//   /api/bookings -&gt; local-fallback ceil(capacity / 2) = 3 per node</span></code></pre>

<div class="callout warn"><p><strong>Note for running on your own machine (with Docker Redis):</strong> Outside the course repository you do not have the local helper <code>cong-cu/redis-tam.mjs</code>, so running the script unmodified throws <code>ERR_MODULE_NOT_FOUND</code>. In addition, the script runs straight through from Phase A to Phase C in milliseconds without pausing for you to type commands. To run it against Docker Redis:</p>
<ol>
  <li><strong>Remove the repo helper import and calls:</strong> delete <code>import { batRedisTam } from &#39;../../cong-cu/redis-tam.mjs&#39;;</code>, delete <code>redisProc = await batRedisTam(REDIS_PORT);</code>, and remove both <code>await redisProc.tat();</code> calls (before Phase C and inside <code>finally</code>).</li>
  <li><strong>Point to port <code>6379</code>:</strong> change <code>REDIS_PORT</code> to <code>6379</code> (so <code>new Redis({ host: &#39;127.0.0.1&#39;, port: 6379, ... })</code> connects to the Docker container).</li>
  <li><strong>Stop Redis before Phase C (pick one):</strong>
    <ul>
      <li><em>Automatic (recommended):</em> import <code>execSync</code> from <code>&#39;node:child_process&#39;</code> and replace <code>await redisProc.tat();</code> at the start of Phase C with <code>execSync(&#39;docker stop rl-redis&#39;);</code>.</li>
      <li><em>Manual pause:</em> add a <code>node:readline/promises</code> prompt right before Phase C (e.g., <code>await rl.question(&#39;Run docker stop rl-redis in another terminal, then press Enter...&#39;)</code>) and remove or extend the 15-second <code>guardTimer</code> so the script does not exit while waiting.</li>
    </ul>
  </li>
</ol></div>
<pre><code class="language-bash"><span class="tok-comment"># 1) Start local Redis on your laptop (macOS / Linux / Windows with Docker)</span>
docker run -d --rm --name rl-redis -p 127.0.0.1:6379:6379 redis:7-alpine

<span class="tok-comment"># 2) After applying the 3 edits above (or directly inside the course workspace with cong-cu/redis-tam.mjs)</span>
node chay/api-gateway-9-1-phong-van/01-rate-limiter-race-va-redis-lua.mjs</code></pre>

<div class="out">=== PHA A: Naive GET+SET (12 request song song qua 2 node GW, limit=5) ===
Ket qua Naive: 200=12, 429=0 (bi lot 7 request do race condition)

=== PHA B: Redis Lua Token Bucket nguyen tu (12 request song song, limit=5) ===
Ket qua Redis Lua: 200=5, 429=7 (chuan xac 5/12, 0 overshoot)
Mau header 429: node=gw-2 RateLimit-Limit=5 RateLimit-Remaining=0 Retry-After=10s

=== PHA C: Tat Redis dot ngot -&gt; kiem 3 chinh sach theo tung route ===
1) GET /api/rooms (fail-open)    -&gt; status=200 mode=fail-open
2) GET /api/ai/ask (fail-closed) -&gt; status=503 mode=fail-closed aiUpstreamHits=0
3) 4 request /api/bookings vao gw-1 (local-fallback ceil(5/2)=3) -&gt; 200(local-fallback), 200(local-fallback), 200(local-fallback), 429(local-fallback)</div>

<p>Look at Phase A vs. Phase B: with <code>limit = 5</code>, naive <code>GET</code> + <code>SET</code> let <strong>all 12 concurrent requests slip through (7 leaked)</strong> because both gateway nodes read stale counters before writing back. Switching to a single atomic Lua <code>EVAL</code> locked it down to <strong>exactly 5 allowed and 7 rejected with HTTP 429 + <code>Retry-After: 10</code></strong>. Then, the moment Redis died in Phase C, <code>/api/rooms</code> stayed online, <code>/api/ai/ask</code> protected the wallet with <code>aiUpstreamHits=0</code>, and <code>/api/bookings</code> degraded safely to 3 local slots per node (<code>200, 200, 200, 429</code>).</p>

<h4>Demo 2 — Proving North–South (API Gateway) vs. East–West (Service Mesh Sidecar) and the Hairpinning bug</h4>
<p>This script runs four local HTTP servers: <code>booking-service (:21415)</code>, <code>notification-service (:21416</code>, intentionally failing with <code>503</code> on attempt #1), <code>api-gateway (:21417</code>, North–South), and <code>mesh-sidecar (:21418</code>, East–West). Note that this demo simulates internal workload identity using an internal header <code>x-mesh-spiffe-sim</code>; a real service mesh extracts cryptographic identity from mTLS certificates during the TLS handshake.</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/api-gateway-9-1-phong-van/02-gateway-vs-mesh-duong-di.mjs (core excerpt)</span>
<span class="tok-comment">// 1. Mesh Sidecar (East-West): checks internal identity + retries transient 503 once</span>
const ALLOWED_MESH_CALLERS = new Set([&#39;spiffe://labflow.internal/ns/prod/sa/booking-svc&#39;]);
<span class="tok-comment">// 2. API Gateway (North-South): checks external x-api-key, counts client quota, blocks /internal/*</span>
<span class="tok-comment">// 3. Flow 3 (?hairpin=1): booking-service wrongly loops back through API Gateway</span>
<span class="tok-comment">//    -&gt; adds an extra network hop (3 -&gt; 4) and doubles Gateway passes &amp; quota deductions (1 -&gt; 2)!</span></code></pre>

<div class="out">=== LUONG 1: Chuan Bac-Nam (Gateway) + Dong-Tay (Sidecar) ===
HTTP 200 | corrId=req-1 | gwQuotaRemaining=4/5
pathType=north-south-then-east-west | hops=3 (Client-&gt;GW-&gt;Booking-&gt;Notify) | gwPasses=1 | meshRetries=1 (lan 1 bi 503 -&gt; tu retry thanh cong) | caller=spiffe://labflow.internal/ns/prod/sa/booking-svc

=== LUONG 2: Kiem tra ranh gioi vai tro ===
A) API key ngoai goi thang Sidecar -&gt; HTTP 403 MESH_IDENTITY_REQUIRED
B) Khach goi /internal/notify qua Gateway -&gt; HTTP 404 ROUTE_NOT_EXPOSED_AT_GATEWAY

=== LUONG 3: Bay Hairpinning (Booking vong nguoc ra API Gateway) ===
HTTP 200 | pathType=anti-pattern-hairpinning | hops=4 (tang 3 -&gt; 4 hop) | gwPasses=2 (gap doi) | quotaTru=2 luot (gap doi) cho 1 request khach!</div>

<p>Every single line of that output translates directly into interview gold: in Flow 1, the client received a clean <code>200</code> even though <code>notification-service</code> threw <code>503</code> once, because the East–West sidecar transparently retried it; in Flow 2, neither layer leaked into the other&#39;s job (<code>403</code> and <code>404</code>); in Flow 3, counting from the same client baseline (<code>Client &rarr; GW &rarr; Booking &rarr; Notify</code> vs. <code>Client &rarr; GW &rarr; Booking &rarr; GW &rarr; Notify</code>), hairpinning added an extra network hop (<code>3 &rarr; 4</code>) and doubled both API Gateway passes and customer quota deductions (<code>1 &rarr; 2</code>, <code>quotaTru=2</code> for one external call).</p>

<h4>Demo 3 — Back-of-the-Envelope capacity calculator &amp; 5-minute diagram auditor</h4>
<p>Before an interview, practice plugging different traffic assumptions into this standalone Node.js script (zero ports, pure computation) and check your own whiteboard sketches against the 7 most common interview traps:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/api-gateway-9-1-phong-van/03-uoc-luong-va-so-do-5-phut.mjs (core excerpt)</span>
const ASSUMPTIONS = {
  peakQps: 50_000,               <span class="tok-comment">// Peak gateway QPS</span>
  activeKeysInWindow: 2_000_000, <span class="tok-comment">// Active API keys inside TTL</span>
  bytesPerRedisHashKey: 180,     <span class="tok-comment">// Estimated Redis hash footprint per key</span>
  safeQpsPerGatewayNode: 10_000, <span class="tok-comment">// Safe per-node QPS with headroom</span>
  hotKeySharePct: 30,            <span class="tok-comment">// 30% of peak traffic hits top 10 keys</span>
  topHotKeys: 10,
  safeOpsPerRedisShard: 80_000,
  regions: 2,
};</code></pre>

<div class="out">=== 1. PHEP TINH UOC LUONG NHANH (BACK-OF-THE-ENVELOPE) ===
Gia dinh: peakQps=50000, activeKeys=2000000, bytes/key=180, hotShare=30%
- RAM Redis (raw)             : ~343.3 MB (x2 he so an toan -&gt; ~686.6 MB)
- So node Gateway / vung      : 5 node tai + 1 du phong (N+1) = 6 node
- So shard Redis toi thieu    : 1 shard (can Primary + Replica cho HA)
- Tai Hot Key (top 10 key)    : 15000 QPS (~1500 QPS/key) | canh bao hot-shard=false
- Da vung (2 region)          : khong goi Redis xuyen luc dia moi request -&gt; dung chia quota theo vung hoac dong bo bat dong bo.

=== 2. KIEM TOAN 2 SO DO PHONG VAN 5 PHUT ===

--- Kiem toan so do: So do Ung vien A (hay gap - nhieu bay) ---
Diem ky thuat: 0/10 | So loi phat hien: 7
  [!] SPOF: Chi ve 1 node API Gateway -&gt; thieu du phong HA (toi thieu &gt;= 2 node sau LB).
  [!] BYPASS: Service phia sau chua nam trong mang private -&gt; ke xau goi thang bo qua gateway.
  [!] ADMIN_EXPOSED: Chua tach Admin API / Control Plane khoi luu luong Internet.
  [!] NO_FAIL_MODE: Ve Redis nhung chua chot fail-open/fail-closed/local-fallback khi Redis sap.
  [!] HAIRPINNING: Service goi nhau vong nguoc ra API Gateway -&gt; tang them hop mang (3 -&gt; 4) &amp; gap doi luot qua GW / tru nham quota (1 -&gt; 2).
  [!] OVER_ENGINEERED: Moi co 3 service ma da ve Service Mesh -&gt; lang phi chi phi van hanh.
  [!] SMART_PIPES: Nhet nghiep vu (tinh tien/join DB) vao API Gateway -&gt; thanh nut co chai kho test.

--- Kiem toan so do: So do Ung vien B (LabFlow 3 service - sach va bao ve duoc) ---
Diem ky thuat: 10/10 | So loi phat hien: 0
DAT CHUAN: Ro ranh gioi Bac-Nam, HA, tach Control Plane va co phuong an khi hong.</div>

<h4>Matching Kong 3.9 OSS DB-less configuration (<code>kong.yml</code> + <code>curl</code>)</h4>
<p><em>(This Kong configuration and <code>curl</code> snippet was not executed on the authoring machine because Docker and Kong are not installed here; the equivalent behavior was verified live in Demo 1 and Demo 2 above. Run it on your laptop with Docker and <code>kong:3.9</code>.)</em></p>
<p>Notice how this declarative <code>kong.yml</code> (<code>_format_version: &quot;3.0&quot;</code>) encodes the same routing and failure-policy architecture from your 5-minute whiteboard: two routes with <strong>different Redis failure modes</strong> (<code>fault_tolerant: true</code> for read-only rooms vs. <code>fault_tolerant: false</code> for paid AI requests), consumer API keys, and a gateway-generated <code>correlation-id</code> header. Remember that on <code>kong:3.9</code> OSS, <code>policy: redis</code> and <code>fault_tolerant</code> belong to the open-source <code>rate-limiting</code> plugin (verify exact nested vs. flat Redis field names against your Kong version docs).</p>

<pre><code class="language-yaml"><span class="tok-comment"># kong.yml (Kong 3.9 OSS DB-less: KONG_DATABASE=off, KONG_DECLARATIVE_CONFIG=/kong/kong.yml)</span>
_format_version: &quot;3.0&quot;

consumers:
  - username: partner-pro
    keyauth_credentials:
      - key: lab-pro-demo-01

services:
  - name: rooms-service
    url: http://host.docker.internal:21413
    routes:
      - name: rooms-read
        paths: [&quot;/api/rooms&quot;]
        strip_path: false
        plugins:
          - name: key-auth
          - name: rate-limiting
            config:
              minute: 5
              policy: redis
              redis_host: redis
              redis_port: 6379
              redis_timeout: 100
              fault_tolerant: true   <span class="tok-comment"># fail-open for read-only catalog</span>

  - name: ai-service
    url: http://host.docker.internal:21413
    routes:
      - name: ai-ask
        paths: [&quot;/api/ai/ask&quot;]
        strip_path: false
        plugins:
          - name: key-auth
          - name: rate-limiting
            config:
              minute: 5
              policy: redis
              redis_host: redis
              redis_port: 6379
              redis_timeout: 100
              fault_tolerant: false  <span class="tok-comment"># fail-closed (HTTP 500 on Kong OSS) when Redis dies</span>

plugins:
  - name: correlation-id
    config:
      header_name: X-Correlation-Id
      generator: uuid
      echo_downstream: true</code></pre>

<div class="callout warn"><p><strong>Algorithm caveat (important for interviews):</strong> While Step 2D and Demo 1 implemented <strong>Token Bucket</strong> in custom Redis Lua to avoid Fixed Window&#39;s <code>2&times;</code> minute-boundary spike, Kong 3.9 OSS&#39;s built-in <code>rate-limiting</code> plugin (<code>minute: 5</code>, <code>second</code>, <code>hour</code>) actually counts using a <strong>Fixed Window</strong>. Out-of-the-box Sliding Window belongs to the commercial <code>rate-limiting-advanced</code> plugin. If you need to stay on Kong OSS and soften boundary bursts, combine a tighter <code>second</code> limit with <code>minute</code>, or write a custom Lua plugin running the atomic script from Demo 1. Never claim in an interview that Kong OSS&#39;s <code>rate-limiting</code> plugin uses Token Bucket.</p></div>

<p><strong>Prerequisite before running <code>curl</code>:</strong> Notice that <code>kong.yml</code> forwards to <code>http://host.docker.internal:21413</code>, whereas Demo 1 automatically shuts down port <code>21413</code> inside its <code>finally</code> block. If you run <code>curl</code> without first starting both a backend listening on port <code>21413</code> and the <code>redis</code> + <code>kong:3.9</code> containers, you will get <em>connection refused</em> or HTTP <code>502 Bad Gateway</code>. Save the file above as <code>kong.yml</code> in your current folder, then bring up the minimal stack first:</p>

<pre><code class="language-bash"><span class="tok-comment"># Terminal 1: Start a minimal HTTP upstream listening on 0.0.0.0:21413</span>
node -e &quot;require(&#39;node:http&#39;).createServer((q,s)=&gt;{s.writeHead(200,{&#39;content-type&#39;:&#39;application/json&#39;});s.end(JSON.stringify({ok:true,path:q.url}))}).listen(21413,&#39;0.0.0.0&#39;,()=&gt;console.log(&#39;Upstream listening on :21413&#39;))&quot;

<span class="tok-comment"># Terminal 2 (from the folder containing kong.yml): create Docker network + start Redis + Kong 3.9 OSS DB-less</span>
docker network create gw-net
docker run -d --rm --name redis --network gw-net redis:7-alpine
docker run -d --rm --name kong --network gw-net --add-host=host.docker.internal:host-gateway -v &quot;$PWD/kong.yml:/kong/kong.yml:ro&quot; -e KONG_DATABASE=off -e KONG_DECLARATIVE_CONFIG=/kong/kong.yml -e KONG_PROXY_LISTEN=0.0.0.0:8000 -e KONG_ADMIN_LISTEN=127.0.0.1:8001 -p 127.0.0.1:8000:8000 kong:3.9</code></pre>

<pre><code class="language-bash"><span class="tok-comment"># Terminal 2 (continued): store the demo key in a shell variable instead of writing it directly inside the header</span>
KEY_PRO=lab-pro-demo-01

<span class="tok-comment"># 1) Fire 6 requests to /api/rooms via Kong proxy (:8000)</span>
for i in 1 2 3 4 5 6; do
  curl -i -s -H &quot;apikey: $KEY_PRO&quot; http://127.0.0.1:8000/api/rooms | head -n 12
done

<span class="tok-comment"># 2) Stop the Redis container and compare both routes</span>
docker stop redis
curl -i -s -H &quot;apikey: $KEY_PRO&quot; http://127.0.0.1:8000/api/rooms | head -n 8
curl -i -s -H &quot;apikey: $KEY_PRO&quot; http://127.0.0.1:8000/api/ai/ask | head -n 8

<span class="tok-comment"># 3) Clean up Kong &amp; network when done (redis was auto-removed by --rm in step 2; press Ctrl+C in Terminal 1 to stop the upstream)</span>
docker rm -f kong &amp;&amp; docker network rm gw-net</code></pre>

<p><strong>What you will observe when you run this with Docker on your machine:</strong> Requests 1 through 5 return HTTP <code>200 OK</code> with <code>RateLimit-Limit: 5</code>, <code>RateLimit-Remaining</code> counting down from <code>4</code> to <code>0</code>, <code>RateLimit-Reset</code>, and an <code>X-Correlation-Id</code> UUID. Request 6 returns HTTP <code>429 Too Many Requests</code> with <code>Retry-After</code>. After stopping Redis, <code>/api/rooms</code> still returns <code>200 OK</code> (fail-open because <code>fault_tolerant: true</code>), while <code>/api/ai/ask</code> rejects with HTTP <code>500</code> (Kong OSS&#39;s fail-closed behavior when <code>fault_tolerant: false</code>) so zero requests reach the paid AI backend.</p>

<h3>6. Attacker mindset, real incidents, and operational stories that impress interviewers</h3>
<p>Around minute 30 of a System Design interview, strong interviewers flip from <em>&quot;Does it work?&quot;</em> to <em>&quot;How does an attacker or a bad deploy break your diagram?&quot;</em> Having real incidents and concrete attacker angles ready sets you apart from candidates who only memorized textbook diagrams:</p>

<div class="callout danger"><p><strong>Real incident — Meta / Facebook global outage (October 4, 2021):</strong> According to Meta&#39;s official engineering postmortem (<code>engineering.fb.com</code>), a routine maintenance command disconnected backbone network links between data centers; an audit tool had a bug and failed to block the bad command; and DNS servers automatically withdrew BGP route advertisements, knocking services — and even internal recovery tools — offline. <strong>Interview takeaway for your gateway diagram:</strong> When the interviewer asks <em>&quot;How do you push a new rate-limit or route rule safely across 6 gateway nodes?&quot;</em>, explain that <strong>Control Plane changes are the #1 fleet-wide blast radius</strong> (as you saw in <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-8-1-diem-chet">Lesson 8.1</a>): store config in Git, run automated validation + staging tests, roll out to a canary/Ring-0 node first, and keep Admin/recovery access out-of-band so a broken gateway rule cannot lock you out of rolling back.</p></div>

<div class="note-ct"><p><strong>Two real incidents from <code>cuongthai.com</code> you can reference in interviews:</strong><br>
1) <strong>August 18, 2026 (502 for ~7 minutes):</strong> A backend Docker image was built with the wrong Dockerfile (Alpine/musl base with a glibc Prisma engine). Build and push were green, container swap succeeded, and the backend entered a crash loop while the edge proxy returned <code>502</code> for ~7 minutes. <em>Diagram lesson:</em> Always mention readiness probes + automated smoke tests before shifting traffic at the gateway.<br>
2) <strong>Cloudflare ~100–125s timeout (HTTP <code>524</code>):</strong> Long-running AI work cannot sit synchronously behind an edge proxy/gateway because the edge cuts the connection. <em>Diagram lesson:</em> Whenever an interview prompt includes slow report generation or AI processing, immediately move that route off synchronous request/response onto streaming or an asynchronous job queue + status polling.</p></div>

<ul>
  <li><strong>Attacker angle 1 — Bypassing the rate limiter via IP rotation or hot-key flooding:</strong> An attacker rotates residential proxies or spoofs <code>X-Forwarded-For</code> to evade naive IP-based rate limits, or fires bursts against one shared key to saturate a single Redis shard. <em>Defense to state in the interview:</em> Never trust raw <code>X-Forwarded-For</code> from untrusted clients; rate-limit authenticated endpoints by verified API key/<code>userId</code>; place Edge WAF/CDN in front for volumetric IP floods; and add per-node local fallback + short Redis timeouts so Redis overload cannot cascade into gateway worker exhaustion.</li>
  <li><strong>Attacker angle 2 — Skipping the front door or hijacking the control room:</strong> On a whiteboard, candidates often forget to enclose backend services inside a private network or forget to lock down Kong&#39;s Admin API (port <code>8001</code>, bound to <code>127.0.0.1</code> by default). As you proved in <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-8-2-tan-cong">Lesson 8.2</a> and hardened in <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-8-3-bao-mat-admin">Lesson 8.3</a>, drawing the dashed <strong>Private Network</strong> border and isolating Admin API from public traffic takes five seconds and shows mature security instinct.</li>
</ul>

<h3>How teams do this at work</h3>
<p>In real engineering teams, a System Design whiteboard is only the rehearsal for a formal <strong>Design Review / RFC</strong>. Here is what senior backend and platform engineers actually require before approving an API gateway architecture:</p>
<ul>
  <li><strong>Configuration lives in Git with pull-request review:</strong> Every route, plugin, and rate-limit quota is declarative (e.g., <code>kong.yml</code> managed via <code>decK</code> or Terraform), validated in CI, and tested on staging before touching production.</li>
  <li><strong>Admin API is never exposed to the public Internet:</strong> Control plane ports stay bound to loopback or an internal management VPN/bastion with strict RBAC and audit logs.</li>
  <li><strong>Per-client, revocable credentials:</strong> Every external partner or internal app gets its own API key or OAuth client with an expiration/rotation plan so revoking one leaked key never breaks other clients.</li>
  <li><strong>Per-route observability SLOs:</strong> Dashboards track latency (<code>p50</code>/<code>p95</code>/<code>p99</code>), <code>429</code> throttling rates, and <code>5xx</code> errors broken down by route and upstream — paired with automated alerts when <code>5xx</code> or Redis timeout errors spike.</li>
  <li><strong>Pre-written canary and rollback criteria:</strong> Before shifting even 5% of traffic to a new service version (see <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-6-2-canary">Lesson 6.2</a>), the team writes down the exact abort thresholds (e.g., <code>5xx &gt; 1%</code> or <code>p95</code> doubles) and tests the rollback command ahead of time.</li>
</ul>

<h3>What interviewers will ask</h3>
<p>Practice answering these four real interview questions out loud, progressing from Internship/Fresher up to Senior level:</p>

<ol>
  <li><strong>[Intern / Fresher] &quot;In your LabFlow project with 2–3 services, why did you add an API gateway instead of just exposing each service port or using plain Nginx?&quot;</strong>
    <ul>
      <li><em>Strong short answer:</em> &quot;With one monolith on one VPS (like my own site <code>cuongthai.com</code>), plain Nginx is better — less RAM, fewer moving parts. Once LabFlow splits into a Node.js room service and a Spring Boot booking service with shared JWT verification, per-partner API keys, and Redis-backed rate limits, an API gateway gives clients one stable entry URL and enforces auth, quotas, CORS, and correlation IDs in one place without duplicating code across Node and Java.&quot;</li>
      <li><em>Likely &quot;why?&quot; follow-up:</em> &quot;What happens if a client discovers the booking service&#39;s internal IP and bypasses your gateway?&quot; &rarr; Mention private VPC/Docker internal network + zero-trust internal token/mTLS verification at the service.</li>
      <li><em>Common mistake:</em> Saying &quot;Because microservices always require an API gateway&quot; without mentioning team size, cross-language duplication, or operational overhead.</li>
    </ul>
  </li>
  <li><strong>[1–2 years] &quot;Design a distributed rate limiter for 100,000 QPS across 5 gateway nodes. What happens if Redis suddenly takes 3 seconds per command?&quot;</strong>
    <ul>
      <li><em>Strong short answer:</em> &quot;I run a Token Bucket Lua script on Redis using <code>redis.call(&#39;TIME&#39;)</code> so reads and decrements are atomic with zero clock skew, returning RFC 6585 <code>429</code> + <code>Retry-After</code>. A 3-second Redis stall is far more dangerous than a clean crash because gateway worker connections pile up and starve the whole site. I set a strict 50–100 ms Redis timeout, disable offline queueing, trip a short circuit breaker, and fall back per route: fail-open on cheap reads, fail-closed on paid AI/SMS routes, and <code>ceil(limit/N)</code> local RAM counters on writes.&quot;</li>
      <li><em>Likely &quot;why?&quot; follow-up:</em> &quot;Why not just divide the limit by 5 in each gateway node&#39;s RAM permanently and drop Redis?&quot; &rarr; Load balancers rarely distribute one user&#39;s traffic perfectly evenly across 5 nodes (sticky connections/HTTP keep-alive), causing premature <code>429</code>s on one node while other nodes sit idle, and scaling from 5 to 10 nodes shifts everyone&#39;s effective quota.</li>
      <li><em>Common mistake:</em> Only discussing Redis crashing completely, forgetting the slow-brownout scenario that hangs worker pools.</li>
    </ul>
  </li>
  <li><strong>[2–3 years] &quot;We already run Istio Service Mesh in Kubernetes. Should we remove Kong API Gateway to simplify our stack?&quot;</strong>
    <ul>
      <li><em>Strong short answer:</em> &quot;They solve different traffic planes: Kong owns North–South external API concerns (consumer API keys, Free/Pro rate-limit plans, response caching, external JWT/OAuth mapping, API versioning), while Istio owns East–West service-to-service reliability and security (automatic mTLS via SPIFFE, internal retries, uniform telemetry). If we only have simple internal web routing, a mesh ingress might suffice; if we serve external API consumers with plans and governance, keeping a dedicated API gateway at the edge avoids rebuilding API-product features inside custom Envoy filters.&quot;</li>
      <li><em>Likely &quot;why?&quot; follow-up:</em> &quot;What if we do NOT have a mesh yet — can Service A call Service B through Kong?&quot; &rarr; Explain the hairpinning anti-pattern (extra network hops <code>3 &rarr; 4</code>, doubled Gateway passes and accidental double quota deduction <code>1 &rarr; 2</code>, edge bottleneck).</li>
      <li><em>Common mistake:</em> Claiming &quot;Service Mesh is just a newer version of API Gateway&quot; or saying &quot;Service Mesh cannot do routing or CORS&quot; (Istio VirtualService supports routing and CORS; the real distinction is North–South API product management vs. East–West workload networking).</li>
    </ul>
  </li>
  <li><strong>[3+ years / Senior] &quot;Your API serves users in both Singapore and the US with one shared quota of 1,000 req/min per partner. How do you enforce it without adding 180 ms of cross-ocean latency?&quot;</strong>
    <ul>
      <li><em>Strong short answer:</em> &quot;Never make a synchronous cross-region Redis call on the hot path. I choose based on strictness vs. accuracy: if partners are mostly regional, geo-pin each partner to a home region&#39;s Redis. If a single partner truly hits both regions simultaneously, use local Redis per region with either (a) pre-allocated regional budgets (e.g., 600 SG / 400 US, rebalanced periodically) or (b) asynchronous counter synchronization every few hundred milliseconds — explicitly telling stakeholders we trade small bounded burst overshoot for low p95 latency.&quot;</li>
      <li><em>Likely &quot;why?&quot; follow-up:</em> &quot;What if the inter-region sync link partitions for 10 minutes?&quot; &rarr; Each region caps at its safe local ceiling (bounded blast radius) and alerts on-call rather than blocking global traffic or allowing unbounded spend.</li>
      <li><em>Common mistake:</em> Proposing global strong-consistency locking (Paxos/Raft) across continents on every HTTP request, destroying API latency and availability.</li>
    </ul>
  </li>
</ol>

<p>Next up, you will turn this exact whiteboard architecture into a real working deployment in <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-9-2-capstone">Lesson 9.2 (Capstone — A production-grade gateway for the booking app)</a> and test your whole-course mastery in <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-9-3-quiz">Lesson 9.3 (Final quiz)</a>. You can also continue along the <a href="/roadmap/backend">Backend</a> and <a href="/roadmap/system-design">System Design</a> roadmaps, and look ahead to upcoming courses on <a href="/courses/kubernetes">Kubernetes</a>, <a href="/courses/distributed-systems">Distributed Systems</a>, and <a href="/courses/phong-van-big-tech">Big Tech &amp; Regional Tech Interviews</a>.</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
  <li><strong>Run the race-condition &amp; Redis-outage proof:</strong> Run <code>node chay/api-gateway-9-1-phong-van/01-rate-limiter-race-va-redis-lua.mjs</code> (or adapt it to your local Docker Redis on port <code>6379</code> using the 3 steps in Demo 1 above). Verify that Phase A leaks requests while Phase B enforces exactly <code>5/12</code>, and inspect the <code>429</code> headers and Phase C fail modes.</li>
  <li><strong>Verify Gateway vs. Mesh boundaries and hairpinning:</strong> Run <code>node chay/api-gateway-9-1-phong-van/02-gateway-vs-mesh-duong-di.mjs</code>. Note how Flow 1 silently recovers from a <code>503</code> via the sidecar, Flow 2 rejects cross-layer calls (<code>403</code> and <code>404</code>), and Flow 3 exposes the hairpinning double-quota bug.</li>
  <li><strong>Re-size for a harder interview scenario:</strong> Open <code>chay/api-gateway-9-1-phong-van/03-uoc-luong-va-so-do-5-phut.mjs</code>, temporarily change <code>peakQps</code> to <code>200_000</code> and <code>hotKeySharePct</code> to <code>40</code>, and re-run it. Observe why <code>hotKeyWarning</code> flips to <code>true</code> and explain out loud in two sentences how you would mitigate that hot shard. (Revert your edit afterward if you want to keep the original output.)</li>
  <li><strong>5-minute timed whiteboard drill:</strong> Set a real 5-minute timer. On paper or Excalidraw, draw the full architecture for <strong>LabFlow</strong> (Web + Mobile + Partner API &rarr; Edge &rarr; Gateway Cluster &rarr; Room Node.js + Booking Spring Boot + Notification), then score your own sketch against all 7 checks in <code>auditFiveMinuteDiagram</code> inside <code>03-uoc-luong-va-so-do-5-phut.mjs</code>.</li>
</ol>
<p><strong>Done when:</strong> All three scripts exit with code <code>0</code> producing expected outputs (exact <code>5/12</code> in Lua mode, <code>quotaTru=2</code> in hairpinning mode, and <code>10/10</code> for the clean LabFlow diagram), AND you can draw and verbally walk through your 5-minute LabFlow gateway diagram without missing HA, private backend networking, isolated Admin API, or Redis failure modes.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">North–South Traffic</span><span class="v">Requests entering from external clients (browsers, mobile apps, partners) across the edge into your backend — owned by the API Gateway.</span></div>
  <div class="kv"><span class="k">East–West Traffic</span><span class="v">Internal service-to-service communication inside your private cluster — handled directly over private networking or by a Service Mesh.</span></div>
  <div class="kv"><span class="k">Back-of-the-Envelope Estimation</span><span class="v">Quick order-of-magnitude math (RAM, QPS, node count, shards) from explicit assumptions to justify architecture choices in an interview.</span></div>
  <div class="kv"><span class="k">Atomic Lua Script</span><span class="v">A short Lua program executed via Redis <code>EVAL</code> as one indivisible step, eliminating read-modify-write race conditions across gateway nodes.</span></div>
  <div class="kv"><span class="k">Fail-Open / Fail-Closed / Local Fallback</span><span class="v">Three policies when a shared rate-limit store fails: allow traffic, reject traffic to protect cost/safety, or degrade to per-node RAM counters.</span></div>
  <div class="kv"><span class="k">Hairpinning</span><span class="v">An anti-pattern where internal Service A routes calls to Service B back out through the public API Gateway, adding extra network hops (<code>3 &rarr; 4</code>) and doubling Gateway passes and external quota deductions (<code>1 &rarr; 2</code>).</span></div>
  <div class="kv"><span class="k">Control Plane vs. Data Plane</span><span class="v">Separating where configuration is authored/pushed (GitOps, Admin API) from the live proxy nodes serving customer HTTP requests.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>Interviewers do not grade brand names; they grade clear scope questions, sharp layer boundaries, explicit trade-offs, and realistic failure handling.</li>
  <li>For a distributed Rate Limiter at the API Gateway, combine <strong>Token Bucket + atomic Redis Lua (using <code>redis.call(&#39;TIME&#39;)</code>) + RFC 6585 headers (<code>429</code>, <code>Retry-After</code>)</strong>, and always specify per-route behavior when Redis stalls or dies.</li>
  <li>Keep <strong>API Gateway (North–South external API product)</strong> strictly separate from <strong>Service Mesh (East–West internal mTLS, retries, telemetry)</strong>; avoid adding a mesh for 3 services and never hairpin internal traffic back through the edge gateway.</li>
  <li>Use the <strong>5-minute skeleton protocol</strong>: anchor 2 numbers, draw the North–South spine with <code>&ge; 2</code> gateway nodes and a private backend box, attach 3 satellites (Auth, Redis, Telemetry), isolate the Control Plane, then trace one request and invite the interviewer to zoom in.</li>
  <li>Always size out loud with explicit assumptions — for 50,000 QPS and 2,000,000 active keys, Redis RAM (~343 MB raw, ~687 MB with 2&times; headroom) is rarely the bottleneck; hot keys, cross-region latency, and slow brownouts are.</li>
  <li>Real operational lessons — Meta&#39;s 2021 control-plane outage and <code>cuongthai.com</code>&#39;s <code>502</code> crash-loop and Cloudflare <code>524</code> timeouts — anchor your answers in reality instead of textbook theory.</li>
</ul>

<a class="link-card" href="https://developer.konghq.com/gateway/" target="_blank" rel="noopener">
  <span class="lc-ico">🦍</span>
  <span class="lc-body"><span class="lc-title">Kong Gateway Official Documentation</span><span class="lc-sub">Reference architecture for Kong Gateway, DB-less declarative mode, and deployment topologies (note: newer docs cover versions beyond open-source kong:3.9).</span></span>
</a>
<a class="link-card" href="https://developer.konghq.com/plugins/rate-limiting/" target="_blank" rel="noopener">
  <span class="lc-ico">🚦</span>
  <span class="lc-body"><span class="lc-title">Kong Rate Limiting Plugin Documentation</span><span class="lc-sub">Exact configuration fields for local/cluster/redis policies, fault_tolerant behavior, and standard RateLimit response headers.</span></span>
</a>
<a class="link-card" href="https://microservices.io/patterns/apigateway.html" target="_blank" rel="noopener">
  <span class="lc-ico">🏛️</span>
  <span class="lc-body"><span class="lc-title">Microservices.io — API Gateway Pattern</span><span class="lc-sub">Chris Richardson&#39;s concise breakdown of API Gateway responsibilities, BFF trade-offs, and failure modes often cited in System Design rounds.</span></span>
</a>
<a class="link-card" href="https://stripe.com/blog/rate-limiters" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Stripe Engineering — Scaling your API with rate limiters</span><span class="lc-sub">Production engineering essay explaining request limiters, concurrency limiters, load shedding, and safe fail-open/fail-closed rollout practices.</span></span>
</a>
<a class="link-card" href="https://datatracker.ietf.org/doc/html/rfc6585" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">IETF RFC 6585 — Additional HTTP Status Codes</span><span class="lc-sub">The official specification defining HTTP 429 Too Many Requests and the Retry-After contract expected in System Design interviews.</span></span>
</a>
<a class="link-card" href="https://engineering.fb.com/2021/10/05/networking-traffic/outage-details/" target="_blank" rel="noopener">
  <span class="lc-ico">🔥</span>
  <span class="lc-body"><span class="lc-title">Meta Engineering — More details about the October 4 outage (2021)</span><span class="lc-sub">Official postmortem showing how a control-plane maintenance command and a buggy safety check cascaded into a global outage.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 9 · Bài 9.1 · Phỏng vấn System Design</span>
<h2>Cách trả lời câu hỏi về API Gateway trong phỏng vấn System Design mà không đứng hình trước bảng trắng</h2>
<p class="lead">Suốt từ Chương 0 tới Chương 8, bạn đã nắm cách chia đường (routing), kiểm JWT ở cửa, giới hạn lượt gọi (rate limiting) bằng Redis, cache, đo đạc, phát hành canary, chọn loại gateway và gia cố bảo mật. Giờ là lúc bước vào bài kiểm tra quyết định cho kỳ thực tập hay vị trí backend: 45 phút trước một chiếc bảng trắng (hoặc Excalidraw) và người phỏng vấn hỏi <em>&quot;Hãy thiết kế bộ giới hạn lượt gọi (rate limiter) cho API&quot;</em>, <em>&quot;Có Service Mesh rồi thì bỏ API Gateway được không?&quot;</em>, hay <em>&quot;Vẽ giúp anh sơ đồ hệ thống đặt phòng của em trong 5 phút đầu.&quot;</em> Bài này biến toàn bộ kiến thức cả khoá thành kịch bản trả lời mạch lạc, có phép tính kiểm chứng và 3 demo Node.js + Redis chạy thật ngay trên máy bạn.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/interview-prep/learn?lessonSlug=pv-7-3-system-design">Chuẩn bị Phỏng vấn 7.3 (System design cho junior: kỳ vọng thật và khung 4 bước)</a>, <a href="/courses/system-design/learn?lessonSlug=sysd-1-1-uoc-luong">System Design 1.1 (Ước lượng nhanh bằng số đo thật)</a>, <a href="/courses/system-design/learn?lessonSlug=sysd-2-3-stateless-lb">System Design 2.3 (App server không trạng thái sau load balancer)</a>, <a href="/courses/redis/learn?lessonSlug=rd-3-5-gioi-han-tan-suat">Redis 3.5 (Giới hạn tần suất, bốn cách)</a> và <a href="/courses/api-design/learn?lessonSlug=api-5-3-rate-limit">API Design 5.3 (Giới hạn tần suất, xô token và bẫy proxy)</a>: bạn đã biết khung 4 bước chung của vòng thiết kế hệ thống, phép ước lượng cơ bản và cơ chế đếm tần suất trên một service. Bài này <strong>không</strong> giảng lại phần nền đó — mà tập trung thẳng vào <strong>cách bảo vệ thiết kế API Gateway khi bị hỏi xoáy, tách rạch ròi Gateway với Service Mesh, và kỹ thuật vẽ sơ đồ chuẩn production trong 5 phút đầu</strong>.</p></div>

<h3>1. Người phỏng vấn thật sự chấm gì khi hỏi về API Gateway?</h3>
<p>Hãy hình dung chủ một toà nhà văn phòng nhiều công ty đang tuyển kiến trúc sư thiết kế quầy lễ tân ở sảnh chính. Nếu một ứng viên bước vào và tuyên bố <em>&quot;Em sẽ mua loại cửa xoay đắt nhất thị trường!&quot;</em> mà không hề hỏi mỗi sáng 9 giờ có bao nhiêu khách tới, cửa sau giao hàng đi lối nào, hay mất điện đầu đọc thẻ thì khách ra vào ra sao — chắc chắn không ai thuê. Người phỏng vấn System Design (thiết kế hệ thống) chấm điểm câu hỏi API Gateway theo đúng cách đó.</p>
<p>Kể vanh vách tên Kong, AWS API Gateway hay Istio gần như không mang lại điểm cộng nếu bạn không giải thích được <em>vì sao</em>. Bốn tiêu chí thực sự quyết định đỗ hay trượt nằm gọn trong sơ đồ dưới đây:</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Hỏi rõ phạm vi trước khi cầm bút vẽ</div><div class="lz-nsub">Hỏi ngay đối tượng gọi là khách ngoài (Web/Mobile/đối tác) hay nội bộ, lưu lượng đỉnh (QPS — số request mỗi giây), ngưỡng độ trễ, và liệu hệ thống đã <em>thật sự cần</em> API Gateway chưa.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Giữ ranh giới từng tầng sắc nét</div><div class="lz-nsub">Tách rõ biên CDN/WAF (tường lửa ứng dụng web), bộ cân bằng tải tầng 4 (L4 Load Balancer), API Gateway (lưu lượng Bắc–Nam), Service Mesh (lưu lượng Đông–Tây) và nghiệp vụ trong service — tuyệt đối không biến gateway thành &quot;hộp ma thuật&quot;.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Nói to phép tính và sự đánh đổi (trade-off)</div><div class="lz-nsub">Giải thích <em>vì sao</em> Xô token (Token Bucket) mượt hơn Cửa sổ cố định (Fixed Window), <em>vì sao</em> Redis Lua nguyên tử thắng <code>GET+SET</code> rời, và phải đánh đổi độ chính xác lấy độ trễ thế nào khi chạy đa vùng.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Luôn thiết kế cho tình huống hỏng hóc</div><div class="lz-nsub">Chủ động nêu điều gì xảy ra khi 1 node gateway chết, Redis treo chậm, service phía sau đơ, hoặc đẩy nhầm tệp cấu hình lỗi lên toàn cụm.</div></div></div>
</div>

<p>Điểm ăn tiền nhất của một sinh viên năm 3–4 sắp đi thực tập (như khi bạn trình bày đồ án <strong>LabFlow</strong> gồm service phòng lab Node.js, service đặt lịch Spring Boot, service thông báo — hoặc trang thật <code>cuongthai.com</code>) là sự tỉnh táo: <em>&quot;Khi mới có 1 VPS và 1 backend Express như <code>cuongthai.com</code>, em cố tình giữ Nginx thuần để tiết kiệm RAM; chỉ khi tách nhiều service khác ngôn ngữ và có gói Free/Pro cho đối tác em mới đặt cụm API Gateway phía trước.&quot;</em> Bạn đã luyện bảng chọn gateway ở <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-7-4-bang-chon">Bài 7.4</a>; bây giờ hãy chinh phục ba đề System Design kinh điển nhất.</p>

<h3>2. Đề kinh điển 1 — Thiết kế Distributed Rate Limiter (bộ giới hạn lượt gọi phân tán) ở tầng API Gateway</h3>
<p><em>&quot;Hãy thiết kế hệ thống giới hạn lượt gọi (rate limiter) cho API công khai của công ty.&quot;</em> Đây là một trong những câu hỏi System Design kinh điển nhất cho backend (có hẳn một chương nổi tiếng trong sách <em>System Design Interview</em> của Alex Xu, và bạn có thể đọc thêm góc nhìn tổng quát ở <a href="/courses/system-design/learn?lessonSlug=sysd-5-1-thuat-toan">System Design Chương 5</a>). Khi gặp đề này, đừng vội vẽ ngay một cục Redis. Hãy đi đúng 5 bước sau.</p>

<h4>Bước A — 5 câu hỏi chốt yêu cầu (2 phút đầu)</h4>
<ul>
  <li><strong>Giới hạn theo khoá nào?</strong> Theo API key / gói khách hàng (đối tác B2B), theo <code>userId</code> đã đăng nhập, theo địa chỉ IP (route đăng nhập/đăng ký công khai), hay theo từng đường dẫn (siết chặt <code>POST /api/ai/ask</code>, nới rộng <code>GET /api/rooms</code>)?</li>
  <li><strong>Quy mô và hình dáng lưu lượng?</strong> Lưu lượng đỉnh bao nhiêu QPS (request/giây), bao nhiêu khoá hoạt động trong cùng cửa sổ thời gian, lưu lượng đều hay giật cục (ví dụ sinh viên ùa vào đăng ký phòng lab lúc 8 giờ sáng)?</li>
  <li><strong>Độ chính xác so với độ trễ?</strong> Cần đếm chuẩn từng request (trừ tiền / giới hạn AI) hay cho phép lọt nhẹ vài phần trăm đổi lấy độ trễ dưới 1 mili-giây?</li>
  <li><strong>Chính sách khi kho đếm (Redis) gặp sự cố?</strong> Mở cửa cho đi qua (<em>fail-open</em>), đóng cửa trả lỗi <code>503</code>/<code>500</code> (<em>fail-closed</em>), hay lùi về bộ đếm cục bộ trong RAM của từng node gateway (<em>local fallback</em>)?</li>
  <li><strong>Chạy 1 vùng địa lý hay nhiều vùng (multi-region)?</strong> Chạy 1 vùng thì mọi node gateway gọi chung 1 cụm Redis gần đó (&lt;1–2 ms); chạy nhiều châu lục thì bắt buộc phải xử lý bài toán đồng bộ.</li>
</ul>

<h4>Bước B — Phép tính ước lượng nhanh (Back-of-the-Envelope, 2 phút)</h4>
<p>Đừng bao giờ đoán mò con số. Hãy nêu rõ giả định rồi nhân chia thật gọn để người phỏng vấn kiểm chứng và điều chỉnh cùng bạn. Giả sử đề bài đặt ra: <strong>50.000 QPS đỉnh</strong>, <strong>2.000.000 API key hoạt động</strong> trong cửa sổ TTL (thời gian sống của khoá), và mỗi khoá Redis dạng Hash chiếm ước lượng <strong>~180 byte</strong> (tên khoá + trường <code>tokens</code> + dấu thời gian <code>ts</code> + chi phí cấu trúc Hash của Redis):</p>
<ul>
  <li><strong>Bộ nhớ RAM của Redis:</strong> <code>2.000.000 &times; 180 byte &approx; 360.000.000 byte &approx; 343,3 MB</code>. Nhân hệ số an toàn <code>2&times;</code> cho phân mảnh bộ nhớ và bộ đệm nhân bản &rarr; <strong>~686,6 MB</strong>. Con số này nằm gọn trong RAM của 1 shard (phân mảnh) Redis (nhớ luôn có Primary + Replica để dự phòng chết máy).</li>
  <li><strong>Số node API Gateway:</strong> Giả định mục tiêu an toàn <code>10.000 QPS / node gateway</code> (chừa dư CPU cho giải mã TLS, kiểm JWT và lúc tải tăng đột ngột), ta cần <code>50.000 / 10.000 = 5</code> node gánh tải cộng <code>1</code> node dự phòng (<code>N + 1</code>) = <strong>6 node gateway không trạng thái (stateless) mỗi vùng</strong> đứng sau một L4 Load Balancer.</li>
  <li><strong>Kiểm tra thông lượng &amp; khoá nóng (hot key):</strong> <code>50.000</code> lệnh Lua <code>EVAL</code> ngắn mỗi giây nằm trong tầm xử lý của 1 shard Redis hiện đại <em>nếu</em> tải rải đều; nhưng nếu 1 đối tác lớn hoặc một đợt spam dồn <code>30%</code> tải vào 10 khoá nóng, ta phải có phương án chống nghẽn shard. Bạn sẽ tự chạy bộ tính kiểm chứng này ở Demo 3 ngay bên dưới.</li>
</ul>

<h4>Bước C — Đặt Rate Limiter ở tầng nào?</h4>
<p>Người phỏng vấn gần như chắc chắn sẽ hỏi: <em>&quot;Tại sao đặt ở API Gateway mà không viết luôn middleware trong Express/Spring Boot, hay chặn hết ở CDN?&quot;</em> Hãy trả lời bằng bảng 4 tầng gọn gàng (xem thêm phân tích đặt tầng ở <a href="/courses/system-design/learn?lessonSlug=sysd-5-4-dat-dau">System Design 5.4</a>):</p>

<table>
  <thead>
    <tr>
      <th>Tầng đặt</th>
      <th>Điểm mạnh</th>
      <th>Điểm yếu nếu dùng một mình</th>
      <th>Chốt khi phỏng vấn</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Phía Client</strong></td>
      <td>Giúp SDK tử tế tự lùi dần (backoff) và làm mượt lưu lượng</td>
      <td>Không thể tin được — kẻ xấu gọi thẳng bằng <code>curl</code> là bỏ qua hết</td>
      <td>Không bao giờ là chốt bảo vệ; chỉ hỗ trợ</td>
    </tr>
    <tr>
      <td><strong>Biên CDN / WAF</strong></td>
      <td>Chặn lũ lưu lượng lớn theo IP/quốc gia trước khi chạm mạng nội bộ (VPC)</td>
      <td>Không hiểu rõ gói Free/Pro, claim trong JWT hay quy tắc riêng từng API</td>
      <td>Lá chắn vòng ngoài chống DDoS (sẽ học kỹ ở <a href="/courses/ddos-protection">DDoS Protection</a>)</td>
    </tr>
    <tr>
      <td><strong>API Gateway (Tâm điểm khuyến nghị)</strong></td>
      <td>Áp đồng nhất theo API key, JWT consumer và route cho cả Node.js lẫn Spring Boot, trả chuẩn header RFC 6585</td>
      <td>Cần kho đếm dùng chung (Redis) khi chạy từ 2 node gateway trở lên</td>
      <td><strong>Lựa chọn chính</strong> cho hệ nhiều service và bán API theo gói</td>
    </tr>
    <tr>
      <td><strong>Bên trong Service ứng dụng</strong></td>
      <td>Làm luật nghiệp vụ phức tạp (vd: mỗi sinh viên tối đa 3 lịch đặt phòng/tuần)</td>
      <td>Lặp lại code ở nhiều ngôn ngữ; lưu lượng rác đã tràn vào luồng app và pool CSDL</td>
      <td>Giữ lại cho luật nghiệp vụ; không lặp lại phần chặn cửa</td>
    </tr>
  </tbody>
</table>

<h4>Bước D — Luồng xử lý, chọn thuật toán và Redis Lua nguyên tử</h4>
<p>Như đã học sâu ở <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-3-1-thuat-toan">Bài 3.1</a> và <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-3-2-redis-cum">Bài 3.2</a>, câu trả lời ghi điểm cao nhất là <strong>Token Bucket (Xô token)</strong> — hoặc Sliding Window Counter (Bộ đếm cửa sổ trượt) — chạy trong <strong>một kịch bản Redis Lua nguyên tử (atomic)</strong>: Xô token vừa cho phép người dùng gọi dồn tự nhiên trong ngắn hạn (tối đa bằng sức chứa xô), vừa giữ tốc độ trung bình ổn định, chỉ tốn 2 trường mỗi khoá (<code>tokens</code> và <code>ts</code>), và tránh được cú đột biến gấp đôi ở ranh giới phút của Cửa sổ cố định (Fixed Window).</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1. Edge LB</span><span class="lz-t">Chia tải &ge;2 node GW</span><span class="lz-d">Request đi qua bộ cân bằng tải tầng 4 (L4 Load Balancer) vào một node API Gateway không trạng thái bất kỳ.</span></div>
  <div class="lz-step"><span class="lz-k">2. Định danh</span><span class="lz-t">Rút khoá &amp; lấy luật</span><span class="lz-d">Gateway kiểm API key hoặc JWT, xoá header giả từ client, tra hạn mức gói ngay trong bộ nhớ cấu hình cục bộ.</span></div>
  <div class="lz-step"><span class="lz-k">3. Lua EVAL</span><span class="lz-t">1 vòng mạng tới Redis</span><span class="lz-d">Kịch bản Lua gọi <code>redis.call(&#39;TIME&#39;)</code>, bơm thêm token theo thời gian trôi qua, kiểm <code>&ge; 1</code>, trừ 1 và đặt TTL — không thể xảy ra tranh chấp giữa các node.</span></div>
  <div class="lz-step"><span class="lz-k">4. Phán quyết</span><span class="lz-t">Chuyển tiếp hay 429</span><span class="lz-d">Hợp lệ &rarr; đẩy xuống service kèm header <code>RateLimit-*</code>. Quá hạn &rarr; trả HTTP <code>429 Too Many Requests</code> + <code>Retry-After</code> (RFC 6585).</span></div>
</div>

<h4>Bước E — 4 câu hỏi đào sâu chắc chắn sẽ bị hỏi</h4>
<ol>
  <li><strong>Tranh chấp đồng thời (race condition) giữa 2 node gateway:</strong> Nếu node 1 và node 2 cùng chạy <code>GET</code> (đều thấy mới dùng 4/5 lượt), rồi cả hai cùng chạy <code>SET 5</code>, 2 request sẽ lọt qua cùng lúc trên 1 suất cuối. Gom đọc + bơm token + trừ + đặt hạn vào một kịch bản Redis Lua khiến Redis chạy tuần tự từng lệnh trên luồng xử lý đơn của nó — triệt tiêu hoàn toàn race condition. Dùng <code>redis.call(&#39;TIME&#39;)</code> bên trong Lua cũng loại bỏ lỗi lệch đồng hồ (<em>clock skew</em>) giữa các máy gateway. (Xem thêm kỹ thuật Lua ở <a href="/courses/system-design/learn?lessonSlug=sysd-5-2-redis-lua">System Design 5.2</a>.)</li>
  <li><strong>Redis chết hẳn hoặc tệ hơn — treo chậm (brownout):</strong> Tuyệt đối không trả lời <em>&quot;cứ fail-open hết&quot;</em>. Hãy phân loại theo mức độ rủi ro từng route: route đọc danh mục (<code>GET /api/rooms</code>) &rarr; <strong>fail-open</strong> (ưu tiên dịch vụ sống); route AI/SMS tốn tiền (<code>POST /api/ai/ask</code>) &rarr; <strong>fail-closed</strong> (bảo vệ ví tiền); route ghi quan trọng (<code>POST /api/bookings</code>) &rarr; <strong>local-fallback</strong> (tạm chia <code>ceil(limit / N)</code> trong RAM mỗi node). Luôn đặt timeout Redis thật ngắn (50–100 ms), tắt hàng đợi chờ offline (<code>enableOfflineQueue: false</code>) và bật cầu dao ngắt mạch ngắn để Redis treo không làm nghẽn toàn bộ kết nối gateway.</li>
  <li><strong>Khoá nóng (hot key) dồn tải vào 1 shard Redis:</strong> Dù bạn chia nhiều shard Redis theo hàm băm khoá, 1 API key cực lớn vẫn dồn hết về đúng 1 shard. Cách xử lý: cho từng node gateway mượn theo lô nhỏ (ví dụ xin trước 20 token/lần từ Redis) hoặc gom đếm cục bộ rồi đồng bộ bất đồng bộ theo chu kỳ ngắn — chấp nhận sai lệch nhỏ có kiểm soát để giảm mạnh số lệnh đánh vào Redis.</li>
  <li><strong>Triển khai đa vùng địa lý (Singapore và Mỹ):</strong> Bắt node gateway ở Singapore gọi sang Redis ở Mỹ cho mỗi request sẽ cộng thêm 150–250 ms độ trễ — phá hỏng trải nghiệm. Ba hướng chuẩn: (a) <strong>định tuyến dính vùng (sticky geo-routing)</strong> gắn mỗi khách hàng vào một vùng chính, (b) <strong>chia hạn mức theo vùng</strong> (1.000 lượt/phút tách thành 600 SG + 400 US), hoặc (c) <strong>Redis cục bộ mỗi vùng + đồng bộ bất đồng bộ</strong> (đổi sai lệch nhẹ lấy độ trễ thấp; đọc thêm <a href="/courses/system-design/learn?lessonSlug=sysd-5-3-phan-tan">System Design 5.3</a> và khoá sắp ra mắt <a href="/courses/distributed-systems">Distributed Systems</a>).</li>
</ol>

<div class="note-ct"><p><strong>Chi tiết vận hành thật từ <code>cuongthai.com</code>:</strong> Để chống spam tính năng hỏi AI, <code>cuongthai.com</code> đặt giới hạn số câu/phút, số câu/ngày và số câu/ngày theo IP — điểm rất đáng chú ý là hệ thống <strong>đếm theo CÂU HỎI (request ngoài của người dùng)</strong> chứ không đếm từng vòng lặp gọi công cụ (tool call) bên trong, đồng thời có trần token mặc định kể cả khi quên đặt biến môi trường. Khi phỏng vấn, chỉ ra đúng <em>đơn vị cần đếm</em> (request HTTP vs. câu hỏi AI / token) sẽ giúp câu trả lời của bạn nghe rất thật việc.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy 1 — Đọc đúng tên thuật toán rồi tưởng là xong.</strong> Rất nhiều ứng viên trả lời <em>&quot;Em dùng Token Bucket lưu trong Redis&quot;</em> rồi dừng lại. Thực tế phần đó mới chiếm khoảng 30% số điểm. Nếu bạn quên tính nguyên tử bằng Lua (để hở race condition), quên timeout ngắn khi Redis treo chậm (làm tắc toàn bộ gateway), hoặc quên trả chuẩn RFC 6585 (<code>429</code> kèm <code>Retry-After</code>), client sẽ tự thử lại dồn dập và biến một cơn tăng tải nhỏ thành sự cố sập toàn hệ thống.</p></div>

<h3>3. Đề kinh điển 2 — API Gateway vs. Service Mesh: trả lời sao cho không lẫn Bắc–Nam và Đông–Tây?</h3>
<p><em>&quot;Công ty đang chạy Istio (hoặc Linkerd) làm Service Mesh rồi. Tại sao vẫn cần API Gateway như Kong? Dùng một cái thay cái kia được không?&quot;</em></p>
<p>Bạn đã làm quen hai tầng này ở <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-0-1-so-sanh">Bài 0.1</a>. Trong phỏng vấn System Design, câu hỏi này kiểm tra xem bạn có thật sự phân biệt được <strong>hướng lưu lượng</strong> và <strong>ranh giới trách nhiệm</strong> hay không. Hãy mở lời ngay bằng liên tưởng toà nhà văn phòng:</p>
<ul>
  <li><strong>API Gateway = Quầy lễ tân ở sảnh chính (Lưu lượng Bắc–Nam — North–South):</strong> Đón khách <em>từ ngoài phố bước vào</em> toà nhà. Nó kiểm tra thẻ khách/thẻ đối tác (API key, JWT, OAuth2), quay cửa xoay giới hạn theo gói Free/Pro (trả <code>429</code>), kết thúc mã hoá TLS công khai, xử lý CORS cho trình duyệt, cung cấp đường dẫn phiên bản sạch (<code>/v1/bookings</code>) và giấu cấu trúc các phòng bên trong.</li>
  <li><strong>Service Mesh (lưới dịch vụ) = Hệ thống thẻ từ &amp; điện thoại nội bộ mã hoá giữa các phòng ban (Lưu lượng Đông–Tây — East–West):</strong> Lo việc nhân viên <em>bên trong toà nhà gọi cho nhau</em> (<code>booking-service</code> gọi <code>notification-service</code> hay <code>inventory-service</code>). Các proxy nhỏ gọn (sidecar như Envoy / <code>linkerd2-proxy</code>, hoặc proxy cấp node ở chế độ ambient) tự động bật mTLS (TLS xác thực hai chiều) theo danh tính dịch vụ (như SPIFFE), tự thử lại (retry) kèm timeout, ngắt mạch (circuit breaker), chia tải nội bộ và ghi dấu vết (trace) đồng nhất — mà lập trình viên Node.js, Java hay Go không phải viết lặp lại trong code.</li>
</ul>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">1. Biên CDN / WAF</span><span class="lz-v">Cửa ngõ ngoài Internet: DNS, chấm dứt TLS, lọc DDoS, cache tài nguyên tĩnh (ví dụ Cloudflare trước <code>cuongthai.com</code>).</span></div>
  <div class="lz-layer"><span class="lz-k">2. L4 Load Balancer</span><span class="lz-v">Chia kết nối TCP/TLS đều sang nhiều node API Gateway đang khoẻ để bản thân gateway không trở thành điểm chết duy nhất (SPOF).</span></div>
  <div class="lz-layer"><span class="lz-k">3. API Gateway (Bắc–Nam)</span><span class="lz-v">Ranh giới API công khai: API key/consumer, kiểm JWT/OAuth2, hạn mức Free/Pro, cache response, CORS, versioning API, dẫn tới BFF, access log ngoài cửa.</span></div>
  <div class="lz-layer"><span class="lz-k">4. Service Mesh (Đông–Tây)</span><span class="lz-v">Tầng giao tiếp nội bộ: tự động mTLS giữa các service, khám phá dịch vụ, retry/timeout đồng nhất, canary nội bộ, quan sát lưu lượng Đông–Tây.</span></div>
  <div class="lz-layer"><span class="lz-k">5. Services &amp; Kho dữ liệu</span><span class="lz-v">Các microservice nghiệp vụ (Node.js, Spring Boot) nằm trong mạng riêng (private network) + CSDL/hàng đợi riêng — không thể gọi thẳng từ Internet.</span></div>
</div>

<h4>Bảng so sánh 7 chiều mang thẳng vào phòng phỏng vấn</h4>
<table>
  <thead>
    <tr>
      <th>Tiêu chí</th>
      <th>API Gateway (vd: Kong 3.9 OSS, AWS API GW)</th>
      <th>Service Mesh (vd: Istio, Linkerd)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Hướng lưu lượng</strong></td>
      <td><strong>Bắc–Nam (North–South)</strong> (khách ngoài &harr; hệ thống bên trong)</td>
      <td><strong>Đông–Tây (East–West)</strong> (service A nội bộ &harr; service B nội bộ)</td>
    </tr>
    <tr>
      <td><strong>Đối tượng định danh</strong></td>
      <td>Người dùng cuối, ứng dụng di động, đối tác API (API key, JWT, OAuth2)</td>
      <td>Tiến trình/service nội bộ qua chứng chỉ mTLS (vd: định danh SPIFFE)</td>
    </tr>
    <tr>
      <td><strong>Hiểu sản phẩm API?</strong></td>
      <td>Rất cao — quản lý consumer, gói hạn mức, thông báo bỏ phiên bản cũ, CORS/cache</td>
      <td>Thấp — tập trung vào truyền tải bền bỉ, mã hoá và quan sát giữa các workload</td>
    </tr>
    <tr>
      <td><strong>Hình dáng triển khai</strong></td>
      <td>Cụm tập trung ở cửa (&ge; 2 node gateway)</td>
      <td>Phân tán cạnh từng dịch vụ (sidecar hoặc ambient proxy cấp node) + Control Plane trung tâm</td>
    </tr>
    <tr>
      <td><strong>Chi phí vận hành</strong></td>
      <td>Thấp–vừa (1 tầng cổng + Redis nếu đếm cụm)</td>
      <td>Cao — xoay vòng chứng chỉ, nâng cấp Control Plane, tốn thêm RAM/CPU proxy cho mọi pod</td>
    </tr>
    <tr>
      <td><strong>Khi nào dùng 1 cái?</strong></td>
      <td>Hệ 3–15 service (như LabFlow mở rộng) có Web/Mobile/đối tác gọi từ ngoài</td>
      <td>Hiếm khi đứng một mình nếu có khách ngoài; chủ yếu cho cụm tính toán nội bộ</td>
    </tr>
    <tr>
      <td><strong>Khi nào dùng cả hai?</strong></td>
      <td colspan="2">Hệ thống vừa–lớn (hàng chục service nhiều ngôn ngữ) vừa cần quản trị API công khai ở cửa <strong>vừa</strong> cần bảo mật mTLS không tin mặc định (zero trust) + retry đồng nhất bên trong</td>
    </tr>
  </tbody>
</table>

<h4>Cách xử lý 3 câu hỏi &quot;gài bẫy&quot; của người phỏng vấn</h4>
<ol>
  <li><strong>&quot;Istio cũng có Ingress Gateway và bộ lọc rate-limit, bỏ Kong luôn được không?&quot;</strong> Trả lời: <em>&quot;Nếu chỉ cần chia đường L7 cơ bản và chấm dứt TLS vào cụm, cổng vào của mesh hoặc Kubernetes Gateway API có thể đáp ứng. Nhưng nếu ta cung cấp API có quản lý consumer, cấp/thu hồi API key theo gói Free/Pro, cache response, ánh xạ OAuth2/JWT và đo theo đối tác, một API Gateway chuyên dụng giải quyết sẵn bằng plugin thay vì phải tự viết bộ lọc Envoy bằng C++/Wasm.&quot;</em></li>
  <li><strong>&quot;Vậy Kubernetes Ingress và Gateway API đứng ở đâu?&quot;</strong> Trả lời: <em>&quot;Ingress và Gateway API là chuẩn khai báo của Kubernetes để đưa lưu lượng Bắc–Nam vào cụm (sẽ học kỹ ở khoá <a href="/courses/kubernetes">Kubernetes</a>). Ta có thể dùng bộ điều khiển của chính API Gateway (như Kong Ingress Controller) để quản lý cả đường dẫn K8s lẫn plugin gateway trong cùng một kho Git.&quot;</em></li>
  <li><strong>&quot;Chưa có Service Mesh thì cho Service A gọi Service B vòng ngược ra API Gateway cho tiện có được không?&quot;</strong> Trả lời: <em>&quot;Không — đó là phản mẫu <strong>Hairpinning (vòng kẹp tóc)</strong>. Đẩy lưu lượng nội bộ chạy ngược ra cổng biên làm tăng thêm bước nhảy mạng (<code>3 &rarr; 4</code> hop), gấp đôi số lượt đi qua Gateway lẫn số lượt trừ hạn mức API key của khách hàng (<code>1 &rarr; 2</code>) và đốt CPU cổng ngoài (bạn sẽ tận mắt thấy lỗi này trong Demo 2). Khi chưa có mesh, Service A gọi thẳng Service B trong mạng riêng nội bộ kèm timeout và xác thực nội bộ/mTLS.&quot;</em></li>
</ol>

<div class="pitfall co-tieu-de"><p><strong>Bẫy 2 — Vẽ Service Mesh cho hệ thống 3 service, hoặc cho service gọi nhau vòng ngược ra API Gateway.</strong> Trong phỏng vấn intern/junior/mid, vẽ Istio cho app đặt phòng 3 service sẽ bị hỏi xoáy ngay: <em>&quot;Đội 4 người lấy đâu ra thời gian trực vận hành Istio và trả tiền RAM cho sidecar?&quot;</em> Hãy nói rõ ràng: <em>&quot;Với 3 service (Phòng, Đặt lịch, Thông báo), em đặt API Gateway ở biên và gọi nội bộ trực tiếp trong mạng riêng; chỉ thêm Service Mesh khi số service, số ngôn ngữ và yêu cầu mTLS tự động đủ lớn để xứng đáng chi phí vận hành.&quot;</em></p></div>

<h3>4. Kỹ thuật vẽ sơ đồ kiến trúc có API Gateway trong đúng 5 phút đầu</h3>
<p>Lý do phổ biến nhất khiến ứng viên hết giờ trong vòng 45 phút là vẽ ngược: mất 12 phút vẽ Kafka, namespace Kubernetes, phân mảnh CSDL trong khi chưa cho thấy một request HTTP đi vào hệ thống bằng đường nào. Hãy dùng đúng <strong>quy trình bộ xương 5 phút</strong> vẽ từ trái sang phải theo đường đi của request thật:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Phút 0–1</span><span class="lz-t">Chốt 2 con số xương sống</span><span class="lz-d">Ghi góc trên bảng: QPS đỉnh, loại client (Web/Mobile/Đối tác) và ràng buộc lớn nhất (vd: gói Free/Pro hoặc p95 &lt; 200 ms).</span></div>
  <div class="lz-step"><span class="lz-k">Phút 1–2</span><span class="lz-t">Vẽ trục Bắc–Nam tối giản</span><span class="lz-d">Client &rarr; CDN/WAF &rarr; L4 LB &rarr; <strong>Cụm API Gateway (&ge;2 node)</strong> &rarr; 2–3 Service nằm trong khung nét đứt <em>Mạng riêng (Private Network)</em> &rarr; CSDL.</span></div>
  <div class="lz-step"><span class="lz-k">Phút 2–3</span><span class="lz-t">Gắn đúng 3 vệ tinh</span><span class="lz-d">Nối Gateway với: (1) IdP/JWKS cache để kiểm vé, (2) Redis (Primary+Replica) cho rate limit &amp; cache, (3) Đích Log/Metrics/Trace.</span></div>
  <div class="lz-step"><span class="lz-k">Phút 3–4</span><span class="lz-t">Tách Mặt phẳng điều khiển</span><span class="lz-d">Vẽ hộp nhỏ bên trên: <code>Git &rarr; CI/CD &rarr; Admin/Config</code> (tách khỏi Internet), cho thấy bạn hiểu DB-less GitOps và khoá Admin API.</span></div>
  <div class="lz-step"><span class="lz-k">Phút 4–5</span><span class="lz-t">Đi thử 1 request &amp; mời đào sâu</span><span class="lz-d">Đọc đường đi <code>POST /v1/bookings</code> từ đầu tới cuối, chỉ 3 điểm có thể hỏng (chết node GW, Redis treo, upstream chậm) rồi hỏi: <em>&quot;Anh muốn em đào sâu phần nào trước?&quot;</em></span></div>
</div>

<h4>Sơ đồ xương sống mẫu 5 phút (áp cho hệ thống đặt phòng LabFlow)</h4>
<p>Đây là bố cục sạch mà bạn có thể vẽ lại trọn vẹn trên giấy hoặc Excalidraw dưới 5 phút. Hãy để ý những chi tiết <em>cố tình</em> vẽ rõ (cụm gateway &ge;2 node, đường biên mạng riêng, kênh GitOps/Admin tách biệt, ghi chú fail-mode trên Redis) và thứ <em>cố tình</em> chưa vẽ (chưa vẽ Service Mesh vì mới có 3 service):</p>

<pre><code class="language-text">                      [Git Repo: kong.yml] --&gt; [CI Validate + Staging]
                                                        | (Kênh Admin / Config nội bộ)
                                                        v
[Web / Mobile / Partner]                +---------------------------------------+
          |                             |   Cụm API Gateway (N+1 &gt;= 2 node)     |
          v                             |   - Auth (API key / JWT qua JWKS)     |
   [Edge CDN / WAF] --&gt; [L4 Edge LB] --&gt;|   - Rate Limit (Redis Lua + 429)      |--&gt; [Log / Prometheus / OTel]
                                        |   - Routing, CORS, Correlation-ID     |
                                        +----+------------------------+---------+
                                             |                        |
                              (1 RTT, timeout|                        | Chỉ Bắc–Nam
                               100ms)        v                        v (Mạng riêng Private VPC)
                                   [Redis Primary+Replica]    +-------------------------------------+
                                   (fail-open: /rooms         |  [Room Svc (Node.js)]  --&gt; [PG]     |
                                    fail-closed: /ai          |  [Booking Svc (Spring)]--&gt; [PG]     |
                                    local-fb: /bookings)      |       | (Đông–Tây trực tiếp/Queue)  |
                                                              |       v                             |
                                                              |  [Notify Svc]                       |
                                                              +-------------------------------------+</code></pre>

<p><strong>Nếu Web và Mobile cần dữ liệu JSON quá khác nhau thì sao?</strong> Đừng nhồi logic gộp dữ liệu vào API Gateway ở biên. Hãy thêm một lớp <strong>BFF (Backend-for-Frontend — backend riêng cho từng giao diện)</strong> mỏng ngay sau API Gateway (1 cho Mobile, 1 cho Web — xem lại <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-4-4-bff-gop">Bài 4.4</a>), giữ cho gateway ở biên thật gọn và sạch.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy 3 — &quot;Hộp ma thuật API Gateway&quot; và lỗi vẽ 1 node duy nhất.</strong> Hai lỗi nhỏ trên bảng trắng làm mất điểm rất nhanh: (1) chỉ vẽ một hình chữ nhật đơn cho API Gateway (người phỏng vấn sẽ hỏi ngay <em>&quot;Máy đó khởi động lại thì cả hệ thống sập à?&quot;</em> — luôn vẽ chồng ô hoặc ghi rõ <code>&ge; 2 node sau L4 LB</code>), và (2) nhét nghiệp vụ như tính tiền, join nhiều bảng CSDL hay tác vụ AI chạy 2 phút vào trong gateway. Hãy nhớ nguyên tắc: <em>đầu cuối thông minh, đường ống gọn nhẹ (smart endpoints, dumb pipes)</em> — nghiệp vụ nằm ở service, việc chạy lâu chuyển sang hàng đợi hoặc stream.</p></div>

<h3>5. Chạy thử từng bước: 3 demo Node.js + Redis thật kiểm chứng các câu hỏi phỏng vấn</h3>
<p>Học thuộc lý thuyết rất dễ quên khi ngồi đối diện người phỏng vấn; tận mắt thấy mã <code>429</code>, lỗi tranh chấp đồng thời và bẫy hairpinning sẽ giúp bạn nhớ cực lâu. Cả ba chương trình nằm trong <code>chay/api-gateway-9-1-phong-van/</code>, chỉ mở cổng trên <code>127.0.0.1</code> trong dải cổng khoá học (<code>21410–21418</code>), và tự tắt sạch trong <code>finally</code>. Kết quả dưới đây đo trên máy soạn (<code>macOS arm64, Node v26.8.1, Redis 8.2.2</code> — một lần chạy; máy bạn sẽ khác nhẹ về thứ tự đồng thời).</p>

<h4>Demo 1 — Chứng minh race condition, Redis Lua Token Bucket nguyên tử và 3 chế độ khi Redis sập</h4>
<p>Chương trình bật một <code>redis-server</code> tạm trên cổng <code>21410</code>, hai node API Gateway (<code>gw-1 :21411</code>, <code>gw-2 :21412</code>) và một service phía sau (<code>:21413</code>). Nó chạy trọn 3 pha của câu hỏi Rate Limiter: (A) <code>GET</code> + <code>SET</code> rời làm lọt request khi bắn song song, (B) Redis Lua Token Bucket nguyên tử dùng <code>redis.call(&#39;TIME&#39;)</code> siết chuẩn <code>5/12</code> kèm header RFC 6585, và (C) tắt Redis đột ngột để thấy đồng thời <code>fail-open</code>, <code>fail-closed</code> và <code>local-fallback</code>.</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/api-gateway-9-1-phong-van/01-rate-limiter-race-va-redis-lua.mjs (trích phần lõi)</span>
import http from &#39;node:http&#39;;
import Redis from &#39;ioredis&#39;;
import { batRedisTam } from &#39;../../cong-cu/redis-tam.mjs&#39;;

const TOKEN_BUCKET_LUA = &#96;
local key = KEYS[1]
local capacity = tonumber(ARGV[1])
local refill_per_sec = tonumber(ARGV[2])
local ttl_sec = tonumber(ARGV[3])

local now_t = redis.call(&#39;TIME&#39;)
local now_ms = tonumber(now_t[1]) * 1000 + math.floor(tonumber(now_t[2]) / 1000)

local data = redis.call(&#39;HMGET&#39;, key, &#39;tokens&#39;, &#39;ts&#39;)
local tokens = tonumber(data[1])
local last_ts = tonumber(data[2])

if tokens == nil then
  tokens = capacity
  last_ts = now_ms
else
  local elapsed_sec = math.max(0, (now_ms - last_ts) / 1000.0)
  tokens = math.min(capacity, tokens + elapsed_sec * refill_per_sec)
  last_ts = now_ms
end

local allowed = 0
local retry_after = 0
if tokens &gt;= 1 then
  tokens = tokens - 1
  allowed = 1
else
  retry_after = math.ceil((1 - tokens) / refill_per_sec)
end

redis.call(&#39;HSET&#39;, key, &#39;tokens&#39;, tostring(tokens), &#39;ts&#39;, tostring(last_ts))
redis.call(&#39;EXPIRE&#39;, key, ttl_sec)
return { allowed, math.floor(tokens), retry_after }
&#96;;

<span class="tok-comment">// Khi Redis báo lỗi (tắt/mất kết nối), từng route chạy đúng chính sách rủi ro:</span>
<span class="tok-comment">//   /api/rooms    -&gt; fail-open (200)</span>
<span class="tok-comment">//   /api/ai/ask   -&gt; fail-closed (503, 0 request chạm upstream)</span>
<span class="tok-comment">//   /api/bookings -&gt; local-fallback ceil(capacity / 2) = 3 mỗi node</span></code></pre>

<div class="callout warn"><p><strong>Lưu ý khi chạy trên máy cá nhân của bạn (với Redis Docker):</strong> Ngoài kho bài học, máy bạn không có sẵn tệp trợ giúp <code>cong-cu/redis-tam.mjs</code> nên chạy nguyên tệp sẽ báo lỗi <code>ERR_MODULE_NOT_FOUND</code>. Ngoài ra, chương trình chạy liền một mạch từ Pha A sang Pha C trong vài mili-giây không dừng lại để bạn kịp gõ lệnh tay. Khi chạy với Docker Redis, hãy chỉnh đủ 3 bước sau:</p>
<ol>
  <li><strong>Bỏ import và các lời gọi trợ giúp của kho học:</strong> xoá dòng <code>import { batRedisTam } from &#39;../../cong-cu/redis-tam.mjs&#39;;</code>, xoá dòng <code>redisProc = await batRedisTam(REDIS_PORT);</code>, và bỏ cả hai lời gọi <code>await redisProc.tat();</code> (đầu Pha C và trong <code>finally</code>).</li>
  <li><strong>Đổi sang cổng <code>6379</code>:</strong> sửa <code>REDIS_PORT</code> thành <code>6379</code> (để <code>new Redis({ host: &#39;127.0.0.1&#39;, port: 6379, ... })</code> nối tới container Docker).</li>
  <li><strong>Dừng Redis đúng lúc trước Pha C (chọn một cách):</strong>
    <ul>
      <li><em>Tự động (khuyến nghị):</em> import <code>execSync</code> từ <code>&#39;node:child_process&#39;</code> rồi thay dòng <code>await redisProc.tat();</code> ngay đầu Pha C bằng <code>execSync(&#39;docker stop rl-redis&#39;);</code>.</li>
      <li><em>Dừng chờ nhấn Enter:</em> thêm bước hỏi từ <code>node:readline/promises</code> ngay trước Pha C (vd: <code>await rl.question(&#39;Chay docker stop rl-redis o terminal khac roi nhan Enter...&#39;)</code>), đồng thời nâng hoặc bỏ <code>guardTimer</code> 15 giây để script không tự thoát lúc đang chờ bạn gõ.</li>
    </ul>
  </li>
</ol></div>
<pre><code class="language-bash"><span class="tok-comment"># 1) Bật Redis cục bộ trên máy bạn (macOS / Linux / Windows có Docker)</span>
docker run -d --rm --name rl-redis -p 127.0.0.1:6379:6379 redis:7-alpine

<span class="tok-comment"># 2) Sau khi chỉnh 3 bước trên (hoặc chạy thẳng trong thư mục khoá học có cong-cu/redis-tam.mjs)</span>
node chay/api-gateway-9-1-phong-van/01-rate-limiter-race-va-redis-lua.mjs</code></pre>

<div class="out">=== PHA A: Naive GET+SET (12 request song song qua 2 node GW, limit=5) ===
Ket qua Naive: 200=12, 429=0 (bi lot 7 request do race condition)

=== PHA B: Redis Lua Token Bucket nguyen tu (12 request song song, limit=5) ===
Ket qua Redis Lua: 200=5, 429=7 (chuan xac 5/12, 0 overshoot)
Mau header 429: node=gw-2 RateLimit-Limit=5 RateLimit-Remaining=0 Retry-After=10s

=== PHA C: Tat Redis dot ngot -&gt; kiem 3 chinh sach theo tung route ===
1) GET /api/rooms (fail-open)    -&gt; status=200 mode=fail-open
2) GET /api/ai/ask (fail-closed) -&gt; status=503 mode=fail-closed aiUpstreamHits=0
3) 4 request /api/bookings vao gw-1 (local-fallback ceil(5/2)=3) -&gt; 200(local-fallback), 200(local-fallback), 200(local-fallback), 429(local-fallback)</div>

<p>So Pha A và Pha B: với hạn mức <code>limit = 5</code>, cách <code>GET</code> + <code>SET</code> rời để lọt <strong>cả 12/12 request (lọt 7 lượt)</strong> vì hai node gateway cùng đọc số cũ trước khi kịp ghi đè. Chuyển sang một lệnh Lua <code>EVAL</code> nguyên tử thì siết chặt đúng <strong>5 lượt <code>200</code> và 7 lượt <code>429</code> kèm <code>Retry-After: 10</code></strong>. Tới Pha C khi Redis tắt đột ngột: <code>/api/rooms</code> vẫn phục vụ bình thường, <code>/api/ai/ask</code> bảo vệ ví tiền với <code>aiUpstreamHits=0</code>, còn <code>/api/bookings</code> tự lùi về 3 suất cục bộ mỗi node (<code>200, 200, 200, 429</code>).</p>

<h4>Demo 2 — Chứng minh Bắc–Nam (API Gateway) vs. Đông–Tây (Service Mesh Sidecar) và lỗi Hairpinning</h4>
<p>Chương trình dựng 4 server HTTP nội bộ: <code>booking-service (:21415)</code>, <code>notification-service (:21416</code>, cố tình trả <code>503</code> ở lần gọi đầu), <code>api-gateway (:21417</code>, Bắc–Nam) và <code>mesh-sidecar (:21418</code>, Đông–Tây). Lưu ý demo mô phỏng danh tính nội bộ bằng header <code>x-mesh-spiffe-sim</code>; còn Service Mesh thật lấy danh tính mật mã trực tiếp từ chứng chỉ mTLS trong bước bắt tay TLS.</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/api-gateway-9-1-phong-van/02-gateway-vs-mesh-duong-di.mjs (trích phần lõi)</span>
<span class="tok-comment">// 1. Mesh Sidecar (Đông–Tây): kiểm danh tính nội bộ + tự động retry 503 một lần</span>
const ALLOWED_MESH_CALLERS = new Set([&#39;spiffe://labflow.internal/ns/prod/sa/booking-svc&#39;]);
<span class="tok-comment">// 2. API Gateway (Bắc–Nam): kiểm x-api-key ngoài, trừ quota khách, chặn /internal/*</span>
<span class="tok-comment">// 3. Luồng 3 (?hairpin=1): booking-service gọi vòng ngược ra API Gateway</span>
<span class="tok-comment">//    -&gt; tăng thêm hop mạng (3 -&gt; 4) và gấp đôi lượt qua Gateway / trừ quota (1 -&gt; 2)!</span></code></pre>

<div class="out">=== LUONG 1: Chuan Bac-Nam (Gateway) + Dong-Tay (Sidecar) ===
HTTP 200 | corrId=req-1 | gwQuotaRemaining=4/5
pathType=north-south-then-east-west | hops=3 (Client-&gt;GW-&gt;Booking-&gt;Notify) | gwPasses=1 | meshRetries=1 (lan 1 bi 503 -&gt; tu retry thanh cong) | caller=spiffe://labflow.internal/ns/prod/sa/booking-svc

=== LUONG 2: Kiem tra ranh gioi vai tro ===
A) API key ngoai goi thang Sidecar -&gt; HTTP 403 MESH_IDENTITY_REQUIRED
B) Khach goi /internal/notify qua Gateway -&gt; HTTP 404 ROUTE_NOT_EXPOSED_AT_GATEWAY

=== LUONG 3: Bay Hairpinning (Booking vong nguoc ra API Gateway) ===
HTTP 200 | pathType=anti-pattern-hairpinning | hops=4 (tang 3 -&gt; 4 hop) | gwPasses=2 (gap doi) | quotaTru=2 luot (gap doi) cho 1 request khach!</div>

<p>Từng dòng output trên chính là bằng chứng sống cho phòng phỏng vấn: ở Luồng 1, khách nhận <code>200</code> mượt mà dù <code>notification-service</code> vừa vấp <code>503</code> một lần vì Sidecar Đông–Tây tự thử lại; ở Luồng 2, hai tầng chặn sạch gọi sai vai trò (<code>403</code> và <code>404</code>); ở Luồng 3, tính cùng mốc từ phía khách (<code>Client &rarr; GW &rarr; Booking &rarr; Notify</code> so với <code>Client &rarr; GW &rarr; Booking &rarr; GW &rarr; Notify</code>), bẫy hairpinning làm tăng thêm bước nhảy mạng (<code>3 &rarr; 4</code>) và gấp đôi số lượt đi qua API Gateway lẫn số lượt trừ quota (<code>1 &rarr; 2</code>, <code>quotaTru=2</code> cho duy nhất 1 request của khách).</p>

<h4>Demo 3 — Bộ tính ước lượng nhanh (Back-of-the-Envelope) và máy kiểm toán sơ đồ 5 phút</h4>
<p>Trước ngày phỏng vấn, bạn có thể đổi các con số đầu vào trong chương trình thuần Node.js này (không mở cổng, không cần cài thêm gì) để tập phản xạ tính tài nguyên và tự chấm sơ đồ của mình theo 7 lỗi hay gặp nhất:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/api-gateway-9-1-phong-van/03-uoc-luong-va-so-do-5-phut.mjs (trích phần lõi)</span>
const ASSUMPTIONS = {
  peakQps: 50_000,               <span class="tok-comment">// Lưu lượng đỉnh toàn cổng (QPS)</span>
  activeKeysInWindow: 2_000_000, <span class="tok-comment">// Số API key hoạt động trong cửa sổ TTL</span>
  bytesPerRedisHashKey: 180,     <span class="tok-comment">// Ước lượng RAM mỗi khoá Hash Redis</span>
  safeQpsPerGatewayNode: 10_000, <span class="tok-comment">// Mức QPS an toàn mỗi node gateway</span>
  hotKeySharePct: 30,            <span class="tok-comment">// 30% lưu lượng đỉnh dồn vào 10 hot key</span>
  topHotKeys: 10,
  safeOpsPerRedisShard: 80_000,
  regions: 2,
};</code></pre>

<div class="out">=== 1. PHEP TINH UOC LUONG NHANH (BACK-OF-THE-ENVELOPE) ===
Gia dinh: peakQps=50000, activeKeys=2000000, bytes/key=180, hotShare=30%
- RAM Redis (raw)             : ~343.3 MB (x2 he so an toan -&gt; ~686.6 MB)
- So node Gateway / vung      : 5 node tai + 1 du phong (N+1) = 6 node
- So shard Redis toi thieu    : 1 shard (can Primary + Replica cho HA)
- Tai Hot Key (top 10 key)    : 15000 QPS (~1500 QPS/key) | canh bao hot-shard=false
- Da vung (2 region)          : khong goi Redis xuyen luc dia moi request -&gt; dung chia quota theo vung hoac dong bo bat dong bo.

=== 2. KIEM TOAN 2 SO DO PHONG VAN 5 PHUT ===

--- Kiem toan so do: So do Ung vien A (hay gap - nhieu bay) ---
Diem ky thuat: 0/10 | So loi phat hien: 7
  [!] SPOF: Chi ve 1 node API Gateway -&gt; thieu du phong HA (toi thieu &gt;= 2 node sau LB).
  [!] BYPASS: Service phia sau chua nam trong mang private -&gt; ke xau goi thang bo qua gateway.
  [!] ADMIN_EXPOSED: Chua tach Admin API / Control Plane khoi luu luong Internet.
  [!] NO_FAIL_MODE: Ve Redis nhung chua chot fail-open/fail-closed/local-fallback khi Redis sap.
  [!] HAIRPINNING: Service goi nhau vong nguoc ra API Gateway -&gt; tang them hop mang (3 -&gt; 4) &amp; gap doi luot qua GW / tru nham quota (1 -&gt; 2).
  [!] OVER_ENGINEERED: Moi co 3 service ma da ve Service Mesh -&gt; lang phi chi phi van hanh.
  [!] SMART_PIPES: Nhet nghiep vu (tinh tien/join DB) vao API Gateway -&gt; thanh nut co chai kho test.

--- Kiem toan so do: So do Ung vien B (LabFlow 3 service - sach va bao ve duoc) ---
Diem ky thuat: 10/10 | So loi phat hien: 0
DAT CHUAN: Ro ranh gioi Bac-Nam, HA, tach Control Plane va co phuong an khi hong.</div>

<h4>Cấu hình Kong 3.9 OSS DB-less tương ứng (<code>kong.yml</code> + lệnh <code>curl</code>)</h4>
<p><em>(Đoạn cấu hình Kong và lệnh <code>curl</code> này chưa chạy trên máy soạn vì máy soạn không cài Docker và Kong; hành vi tương đương đã chạy thật ở Demo 1 và Demo 2 phía trên. Bạn tự chạy bằng Docker với ảnh <code>kong:3.9</code> trên máy mình.)</em></p>
<p>Tệp khai báo <code>kong.yml</code> (<code>_format_version: &quot;3.0&quot;</code>) dưới đây thể hiện đúng kiến trúc định tuyến và chính sách xử lý sự cố từ sơ đồ 5 phút bạn vừa vẽ: hai route có <strong>hai chế độ khi Redis sập khác nhau</strong> (<code>fault_tolerant: true</code> cho route đọc danh mục phòng so với <code>fault_tolerant: false</code> cho route AI tốn tiền), kèm <code>key-auth</code> và <code>correlation-id</code>. Lưu ý trên bản mã nguồn mở <code>kong:3.9</code>, <code>policy: redis</code> và <code>fault_tolerant</code> có sẵn trong plugin <code>rate-limiting</code> (bạn đối chiếu tên trường Redis phẳng/lồng theo đúng phiên bản Kong bạn cài trong tài liệu chính thức).</p>

<pre><code class="language-yaml"><span class="tok-comment"># kong.yml (Kong 3.9 OSS DB-less: KONG_DATABASE=off, KONG_DECLARATIVE_CONFIG=/kong/kong.yml)</span>
_format_version: &quot;3.0&quot;

consumers:
  - username: partner-pro
    keyauth_credentials:
      - key: lab-pro-demo-01

services:
  - name: rooms-service
    url: http://host.docker.internal:21413
    routes:
      - name: rooms-read
        paths: [&quot;/api/rooms&quot;]
        strip_path: false
        plugins:
          - name: key-auth
          - name: rate-limiting
            config:
              minute: 5
              policy: redis
              redis_host: redis
              redis_port: 6379
              redis_timeout: 100
              fault_tolerant: true   <span class="tok-comment"># mở cửa (fail-open) cho route đọc danh mục</span>

  - name: ai-service
    url: http://host.docker.internal:21413
    routes:
      - name: ai-ask
        paths: [&quot;/api/ai/ask&quot;]
        strip_path: false
        plugins:
          - name: key-auth
          - name: rate-limiting
            config:
              minute: 5
              policy: redis
              redis_host: redis
              redis_port: 6379
              redis_timeout: 100
              fault_tolerant: false  <span class="tok-comment"># đóng cửa (trả HTTP 500 trên Kong OSS) khi Redis sập</span>

plugins:
  - name: correlation-id
    config:
      header_name: X-Correlation-Id
      generator: uuid
      echo_downstream: true</code></pre>

<div class="callout warn"><p><strong>Lưu ý quan trọng về thuật toán (tránh hiểu nhầm khi đi phỏng vấn):</strong> Dù mục 2D và Demo 1 cài đặt <strong>Token Bucket</strong> bằng Redis Lua để tránh cú đột biến <code>2&times;</code> ở ranh giới phút, plugin <code>rate-limiting</code> tích hợp sẵn của bản mã nguồn mở Kong 3.9 OSS (<code>minute: 5</code>, <code>second</code>, <code>hour</code>) thực chất đếm theo <strong>Cửa sổ cố định (Fixed Window)</strong>. Cơ chế Cửa sổ trượt (Sliding Window) có sẵn thuộc plugin trả phí <code>rate-limiting-advanced</code>. Nếu dùng Kong OSS mà muốn giảm đột biến ranh giới, bạn kết hợp thêm trần <code>second</code> song song với <code>minute</code>, hoặc viết plugin Lua riêng chạy đúng kịch bản nguyên tử ở Demo 1. Tuyệt đối đừng khẳng định với người phỏng vấn rằng plugin <code>rate-limiting</code> của Kong OSS chạy Token Bucket.</p></div>

<p><strong>Cần bật trước khi chạy <code>curl</code>:</strong> Để ý <code>kong.yml</code> trỏ upstream về <code>http://host.docker.internal:21413</code>, trong khi Demo 1 tự đóng cổng <code>21413</code> trong khối <code>finally</code> sau khi chạy xong. Nếu gõ <code>curl</code> ngay mà chưa bật server giả lập cổng <code>21413</code> và hai container <code>redis</code> + <code>kong:3.9</code>, bạn sẽ gặp lỗi không kết nối được hoặc HTTP <code>502 Bad Gateway</code>. Hãy lưu nội dung trên thành tệp <code>kong.yml</code> trong thư mục hiện tại rồi khởi chạy tối thiểu theo 2 terminal dưới đây:</p>

<pre><code class="language-bash"><span class="tok-comment"># Terminal 1: Bật server HTTP upstream tối giản lắng nghe trên 0.0.0.0:21413</span>
node -e &quot;require(&#39;node:http&#39;).createServer((q,s)=&gt;{s.writeHead(200,{&#39;content-type&#39;:&#39;application/json&#39;});s.end(JSON.stringify({ok:true,path:q.url}))}).listen(21413,&#39;0.0.0.0&#39;,()=&gt;console.log(&#39;Upstream dang nghe o :21413&#39;))&quot;

<span class="tok-comment"># Terminal 2 (tại thư mục chứa kong.yml): tạo mạng Docker + bật Redis + bật Kong 3.9 OSS DB-less</span>
docker network create gw-net
docker run -d --rm --name redis --network gw-net redis:7-alpine
docker run -d --rm --name kong --network gw-net --add-host=host.docker.internal:host-gateway -v &quot;$PWD/kong.yml:/kong/kong.yml:ro&quot; -e KONG_DATABASE=off -e KONG_DECLARATIVE_CONFIG=/kong/kong.yml -e KONG_PROXY_LISTEN=0.0.0.0:8000 -e KONG_ADMIN_LISTEN=127.0.0.1:8001 -p 127.0.0.1:8000:8000 kong:3.9</code></pre>

<pre><code class="language-bash"><span class="tok-comment"># Terminal 2 (tiếp): đặt khoá mẫu vào biến shell thay vì viết thẳng vào header</span>
KEY_PRO=lab-pro-demo-01

<span class="tok-comment"># 1) Gửi 6 request tới /api/rooms qua cổng proxy của Kong (:8000)</span>
for i in 1 2 3 4 5 6; do
  curl -i -s -H &quot;apikey: $KEY_PRO&quot; http://127.0.0.1:8000/api/rooms | head -n 12
done

<span class="tok-comment"># 2) Tắt container Redis rồi so sánh hai route</span>
docker stop redis
curl -i -s -H &quot;apikey: $KEY_PRO&quot; http://127.0.0.1:8000/api/rooms | head -n 8
curl -i -s -H &quot;apikey: $KEY_PRO&quot; http://127.0.0.1:8000/api/ai/ask | head -n 8

<span class="tok-comment"># 3) Dọn Kong &amp; mạng khi thử xong (redis đã tự xoá nhờ --rm ở bước 2; bấm Ctrl+C ở Terminal 1 để tắt upstream)</span>
docker rm -f kong &amp;&amp; docker network rm gw-net</code></pre>

<p><strong>Điều bạn sẽ thấy khi tự chạy bằng Docker trên máy mình:</strong> 5 request đầu trả HTTP <code>200 OK</code> kèm <code>RateLimit-Limit: 5</code>, <code>RateLimit-Remaining</code> đếm lùi từ <code>4</code> về <code>0</code>, <code>RateLimit-Reset</code> và một mã UUID trong <code>X-Correlation-Id</code>. Request thứ 6 trả HTTP <code>429 Too Many Requests</code> kèm <code>Retry-After</code>. Sau khi tắt Redis, <code>/api/rooms</code> vẫn trả <code>200 OK</code> (fail-open vì <code>fault_tolerant: true</code>), trong khi <code>/api/ai/ask</code> chặn ngay bằng HTTP <code>500</code> (hành vi fail-closed mặc định của Kong OSS khi <code>fault_tolerant: false</code>) để không một request nào lọt xuống dịch vụ AI tốn tiền.</p>

<h3>6. Góc kẻ xấu, sự cố thật và những câu chuyện thực chiến giúp bạn ghi điểm</h3>
<p>Tới khoảng phút thứ 30 của buổi phỏng vấn System Design, người phỏng vấn giỏi sẽ chuyển từ câu hỏi <em>&quot;Hệ thống chạy được không?&quot;</em> sang <em>&quot;Kẻ xấu hoặc một lần đẩy cấu hình lỗi sẽ đánh sập sơ đồ của em thế nào?&quot;</em> Đưa ra đúng sự cố thật và phương án phòng thủ sẽ tách bạn hoàn toàn khỏi nhóm học thuộc lòng:</p>

<div class="callout danger"><p><strong>Sự cố thật — Meta / Facebook mất kết nối toàn cầu (04/10/2021):</strong> Theo bài viết kỹ thuật chính thức của Meta (<code>engineering.fb.com</code>), một lệnh trong đợt bảo trì định kỳ đã cắt kết nối mạng xương sống giữa các trung tâm dữ liệu; công cụ kiểm duyệt gặp lỗi nên không chặn lại; máy chủ DNS sau đó tự rút quảng bá BGP khiến dịch vụ — và cả công cụ khôi phục nội bộ — mất liên lạc. <strong>Bài học mang vào phỏng vấn gateway:</strong> Khi bị hỏi <em>&quot;Làm sao đẩy luật rate limit hay route mới lên 6 node gateway cho an toàn?&quot;</em>, hãy nhấn mạnh rằng <strong>thay đổi ở Mặt phẳng điều khiển (Control Plane) có bán kính phá huỷ lớn nhất</strong> (như đã thấy ở <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-8-1-diem-chet">Bài 8.1</a>): lưu cấu hình trong Git, kiểm tự động + chạy trên staging, đẩy trước lên 1 node vòng 0 (Ring 0 / canary), và giữ kênh quản trị/quay lui tách biệt (out-of-band) để cấu hình lỗi không tự khoá luôn đường sửa.</p></div>

<div class="note-ct"><p><strong>Hai sự cố thật từ <code>cuongthai.com</code> bạn có thể trích làm dẫn chứng khi phỏng vấn:</strong><br>
1) <strong>Ngày 18/08/2026 (API chết <code>502</code> khoảng 7 phút):</strong> Ảnh Docker backend bị build nhầm Dockerfile (nền Alpine/musl nhưng engine Prisma bản glibc). Build xanh, đẩy xanh, tráo container xanh nhưng backend khởi động lại vô tận khiến cổng vào trả <code>502</code> suốt khoảng 7 phút. <em>Bài học vẽ sơ đồ:</em> Luôn nói rõ cổng kiểm sức khoẻ sẵn sàng (readiness health check) + kiểm thử khói (smoke test) trước khi tráo lưu lượng.<br>
2) <strong>Cloudflare cắt request quá ~100–125 giây (lỗi <code>524</code>):</strong> Các tác vụ AI chạy lâu không thể giữ kết nối HTTP đồng bộ qua proxy/gateway vì lớp biên sẽ cắt ngang. <em>Bài học vẽ sơ đồ:</em> Hễ đề phỏng vấn có tạo báo cáo nặng hay xử lý AI chậm, hãy chuyển ngay route đó sang trả luồng (stream) hoặc hàng đợi chạy nền + API hỏi trạng thái.</p></div>

<ul>
  <li><strong>Góc kẻ xấu 1 — Lách rate limiter bằng xoay IP hoặc đánh tắc khoá nóng (hot key):</strong> Kẻ tấn công dùng mạng proxy xoay IP liên tục hoặc giả mạo header <code>X-Forwarded-For</code> để qua mặt bộ giới hạn theo IP, hoặc dồn request vào một khoá chung làm nghẽn một shard Redis. <em>Cách phòng nêu khi phỏng vấn:</em> Không tin header <code>X-Forwarded-For</code> từ client không đáng tin; siết endpoint đã đăng nhập theo API key/<code>userId</code> đã xác thực; giữ lớp Edge WAF/CDN ở ngoài chặn lũ IP; và đặt timeout Redis ngắn + local fallback để nghẽn Redis không kéo sập toàn bộ worker của gateway.</li>
  <li><strong>Góc kẻ xấu 2 — Đi cửa sau bỏ qua gateway hoặc chiếm phòng điều khiển Admin API:</strong> Trên bảng trắng, ứng viên hay quên vẽ khung mạng riêng cho các service phía sau hoặc quên khoá Admin API của Kong (cổng <code>8001</code>, mặc định chỉ nghe <code>127.0.0.1</code>). Như bạn đã chứng minh ở <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-8-2-tan-cong">Bài 8.2</a> và gia cố ở <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-8-3-bao-mat-admin">Bài 8.3</a>, chỉ cần mất 5 giây vẽ khung nét đứt <strong>Mạng riêng (Private Network)</strong> và tách Admin API khỏi Internet là bạn đã ghi điểm mạnh về tư duy bảo mật.</li>
</ul>

<h3>Ở công ty làm thế nào</h3>
<p>Ở công ty thật, chiếc bảng trắng phỏng vấn chỉ là bản nháp cho buổi <strong>Design Review (duyệt thiết kế)</strong> hay tài liệu RFC. Trước khi một kiến trúc API Gateway được duyệt lên production, đội backend và platform luôn đòi đủ 5 kỷ luật sau:</p>
<ul>
  <li><strong>Cấu hình gateway nằm trong Git và có người review:</strong> Mọi route, plugin và hạn mức đều khai báo dạng mã (ví dụ <code>kong.yml</code> quản lý qua <code>decK</code> hoặc Terraform), chạy kiểm tự động trong CI và thử trên môi trường staging trước khi chạm production.</li>
  <li><strong>Admin API tuyệt đối không mở ra Internet:</strong> Cổng quản trị chỉ nghe trên loopback nội bộ hoặc mạng VPN quản trị có phân quyền chặt (RBAC) và nhật ký kiểm toán (audit log).</li>
  <li><strong>Mỗi client một khoá riêng có hạn và thu hồi được:</strong> Từng đối tác hoặc ứng dụng nội bộ dùng API key / OAuth client riêng, có lịch xoay khoá để khi lộ 1 khoá chỉ cần thu hồi đúng khoá đó mà không ảnh hưởng người khác.</li>
  <li><strong>Theo dõi chỉ số <code>p95</code> và tỉ lệ <code>5xx</code> theo từng route:</strong> Dashboard đo độ trễ <code>p50</code>/<code>p95</code>/<code>p99</code>, số lượt <code>429</code> và tỉ lệ lỗi <code>5xx</code> tách riêng cho từng route và upstream — gắn cảnh báo tự động khi <code>5xx</code> hoặc lỗi timeout Redis tăng vọt.</li>
  <li><strong>Tiêu chí canary và quay lui (rollback) viết sẵn trước giờ phát hành:</strong> Trước khi chia thử 5% lưu lượng sang phiên bản mới (xem <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-6-2-canary">Bài 6.2</a>), đội ghi rõ ngưỡng tự dừng (vd: <code>5xx &gt; 1%</code> hoặc <code>p95</code> tăng gấp đôi) và diễn tập trước lệnh quay lui.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p>Hãy tập trả lời thành tiếng 4 câu hỏi thật này, đi từ cấp độ thực tập/fresher tới cấp độ kỹ sư 3+ năm:</p>

<ol>
  <li><strong>[Intern / Fresher] &quot;Trong dự án LabFlow có 2–3 service của em, vì sao em lại đặt API Gateway thay vì mở cổng từng service hay dùng Nginx thuần?&quot;</strong>
    <ul>
      <li><em>Câu trả lời mẫu ngắn:</em> &quot;Nếu chỉ là một monolith trên một VPS như trang <code>cuongthai.com</code> của em, Nginx thuần là lựa chọn tốt hơn vì nhẹ RAM và ít thành phần hỏng. Khi LabFlow tách thành service phòng lab bằng Node.js và service đặt lịch bằng Spring Boot, lại cần kiểm JWT tập trung, cấp API key theo gói và giới hạn lượt gọi chung qua Redis, API Gateway cho client một địa chỉ vào duy nhất và gom toàn bộ xác thực, quota, CORS, correlation ID về một chỗ thay vì viết lặp ở cả Node lẫn Java.&quot;</li>
      <li><em>Câu hỏi đào sâu &quot;vì sao?&quot; tiếp theo:</em> &quot;Nếu kẻ xấu dò ra IP nội bộ của booking service và gọi thẳng bỏ qua gateway thì sao?&quot; &rarr; Nêu hai lớp: nhốt service vào mạng riêng (VPC / Docker internal network) + service vẫn kiểm tra danh tính nội bộ / mTLS từ gateway.</li>
      <li><em>Lỗi hay gặp:</em> Trả lời kiểu &quot;Vì microservices lúc nào cũng phải có API Gateway&quot; mà không nhắc cỡ đội, sự lặp code khác ngôn ngữ hay chi phí vận hành.</li>
    </ul>
  </li>
  <li><strong>[1–2 năm] &quot;Thiết kế rate limiter cho 100.000 QPS qua 5 node API Gateway. Nếu Redis bỗng nhiên chậm 3 giây mỗi lệnh thì chuyện gì xảy ra?&quot;</strong>
    <ul>
      <li><em>Câu trả lời mẫu ngắn:</em> &quot;Em dùng Xô token (Token Bucket) viết bằng Redis Lua gọi <code>redis.call(&#39;TIME&#39;)</code> để đọc–trừ nguyên tử và không lệch đồng hồ giữa các node, trả mã <code>429</code> + <code>Retry-After</code> theo RFC 6585. Redis chậm 3 giây nguy hiểm hơn nhiều so với chết hẳn vì các kết nối chờ sẽ dồn ứ và làm nghẽn toàn bộ gateway. Em siết timeout Redis xuống 50–100 ms, tắt hàng đợi offline, bật cầu dao ngắt mạch ngắn, rồi tách hành vi theo route: fail-open cho route đọc nhẹ, fail-closed cho route AI/SMS tốn tiền, và local-fallback <code>ceil(limit/N)</code> trong RAM cho route ghi.&quot;</li>
      <li><em>Câu hỏi đào sâu &quot;vì sao?&quot; tiếp theo:</em> &quot;Sao không chia hạn mức cho 5 rồi đếm trong RAM từng node luôn cho đỡ tốn Redis?&quot; &rarr; Bộ cân bằng tải hiếm khi chia đều tuyệt đối lưu lượng của 1 khách sang cả 5 node (do kết nối giữ sống HTTP keep-alive), dẫn tới khách bị chặn <code>429</code> sớm trên 1 node trong khi 4 node kia còn dư, và mỗi lần tự giãn từ 5 lên 10 node hạn mức lại nhảy loạn.</li>
      <li><em>Lỗi hay gặp:</em> Chỉ nghĩ tới kịch bản Redis tắt hẳn mà quên kịch bản &quot;treo chậm (brownout)&quot; làm tắc sạch worker của gateway.</li>
    </ul>
  </li>
  <li><strong>[2–3 năm] &quot;Công ty đã cài Istio Service Mesh trên Kubernetes rồi, có nên bỏ Kong API Gateway đi cho gọn hệ thống không?&quot;</strong>
    <ul>
      <li><em>Câu trả lời mẫu ngắn:</em> &quot;Hai công cụ phụ trách hai mặt phẳng lưu lượng khác nhau: Kong lo lưu lượng Bắc–Nam cho sản phẩm API công khai (quản lý consumer/API key, gói Free/Pro, cache response, ánh xạ JWT/OAuth2, quản lý phiên bản API), còn Istio lo lưu lượng Đông–Tây giữa các service bên trong (tự động mTLS theo SPIFFE, retry nội bộ, trace đồng nhất). Nếu chỉ định tuyến web nội bộ đơn giản thì cổng vào của mesh có thể đủ; nhưng nếu có khách hàng API ngoài với hạn mức theo gói, giữ API Gateway ở cửa tránh việc phải tự lập trình lại tính năng sản phẩm API bằng bộ lọc Envoy.&quot;</li>
      <li><em>Câu hỏi đào sâu &quot;vì sao?&quot; tiếp theo:</em> &quot;Chưa cài mesh thì cho Service A gọi Service B đi vòng qua Kong được không?&quot; &rarr; Chỉ ra ngay phản mẫu hairpinning (tăng thêm bước nhảy mạng <code>3 &rarr; 4</code>, gấp đôi số lượt qua Gateway và trừ nhầm 2 lượt quota của khách, nghẽn cổng biên).</li>
      <li><em>Lỗi hay gặp:</em> Nói &quot;Service Mesh là phiên bản mới thay thế API Gateway&quot; hoặc khẳng định sai rằng &quot;Service Mesh không làm được routing hay CORS&quot; (Istio VirtualService vẫn có routing và CORS; ranh giới thật là quản trị sản phẩm API Bắc–Nam vs. mạng nội bộ Đông–Tây).</li>
    </ul>
  </li>
  <li><strong>[3+ năm / Senior] &quot;Hệ thống chạy song song ở Singapore và Mỹ, mỗi đối tác dùng chung hạn mức 1.000 request/phút. Bạn đồng bộ thế nào để không cộng thêm 180 ms độ trễ xuyên đại dương?&quot;</strong>
    <ul>
      <li><em>Câu trả lời mẫu ngắn:</em> &quot;Tuyệt đối không gọi Redis xuyên châu lục đồng bộ trên đường nóng (hot path) của request. Em chọn theo mức chặt của nghiệp vụ: nếu đối tác hoạt động chủ yếu ở một khu vực, ghim vùng (geo-pin) đối tác vào cụm Redis vùng nhà của họ. Nếu một đối tác thật sự bắn đều cả hai châu lục cùng lúc, đặt Redis cục bộ ở từng vùng rồi chọn giữa (a) chia sẵn ngân sách vùng (vd: 600 SG / 400 US và tự cân chỉnh định kỳ) hoặc (b) đồng bộ bộ đếm bất đồng bộ vài trăm mili-giây một lần — và nói rõ sự đánh đổi là chấp nhận lọt nhẹ có giới hạn để giữ độ trễ p95 thấp.&quot;</li>
      <li><em>Câu hỏi đào sâu &quot;vì sao?&quot; tiếp theo:</em> &quot;Nếu đường truyền đồng bộ giữa Singapore và Mỹ đứt mất 10 phút thì sao?&quot; &rarr; Mỗi vùng tự giữ trần cục bộ an toàn (khoanh vùng bán kính ảnh hưởng) và bắn cảnh báo cho người trực, thay vì làm sập toàn cầu hoặc thả trôi không giới hạn.</li>
      <li><em>Lỗi hay gặp:</em> Đề xuất khoá đồng thuận mạnh xuyên châu lục (Paxos/Raft) cho từng request HTTP, làm đội độ trễ và mất tính sẵn sàng của toàn API.</li>
    </ul>
  </li>
</ol>

<p>Bước tiếp theo, bạn sẽ biến chính sơ đồ 5 phút này thành một hệ thống chạy thật ở <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-9-2-capstone">Bài 9.2 (Dự án cuối — Gateway chuẩn production cho ứng dụng đặt lịch)</a> và tổng kiểm tra cả khoá ở <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-9-3-quiz">Bài 9.3 (Bài kiểm tra cuối khoá)</a>. Bạn cũng có thể đi tiếp theo lộ trình <a href="/roadmap/backend">Backend</a> và <a href="/roadmap/system-design">System Design</a>, và đón học các khoá sắp hoàn thiện như <a href="/courses/kubernetes">Kubernetes</a>, <a href="/courses/distributed-systems">Distributed Systems</a> và <a href="/courses/phong-van-big-tech">Phỏng vấn Big Tech &amp; Regional Tech</a>.</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
  <li><strong>Chạy lại thí nghiệm race condition &amp; tắt Redis:</strong> Chạy <code>node chay/api-gateway-9-1-phong-van/01-rate-limiter-race-va-redis-lua.mjs</code> (hoặc chỉnh theo đúng 3 bước dùng Redis Docker cổng <code>6379</code> nêu ở Demo 1 phía trên). Quan sát Pha A bị lọt request so với Pha B siết đúng <code>5/12</code>, đọc kỹ header <code>429</code> và 3 chế độ ở Pha C.</li>
  <li><strong>Kiểm chứng ranh giới Gateway vs. Mesh và lỗi Hairpinning:</strong> Chạy <code>node chay/api-gateway-9-1-phong-van/02-gateway-vs-mesh-duong-di.mjs</code>. Đối chiếu Luồng 1 (Sidecar tự cứu lỗi <code>503</code>), Luồng 2 (chặn gọi sai tầng bằng <code>403</code> và <code>404</code>) và Luồng 3 (hairpinning làm 1 request bị trừ 2 lượt quota).</li>
  <li><strong>Thử độ nhạy phép tính ước lượng:</strong> Mở <code>chay/api-gateway-9-1-phong-van/03-uoc-luong-va-so-do-5-phut.mjs</code>, tạm đổi <code>peakQps</code> lên <code>200_000</code> và <code>hotKeySharePct</code> lên <code>40</code> rồi chạy lại. Quan sát vì sao <code>hotKeyWarning</code> bật sang <code>true</code> và tập giải thích thành tiếng trong 2 câu cách xử lý shard nóng đó. (Sau khi thử xong có thể trả lại giá trị ban đầu.)</li>
  <li><strong>Bấm giờ 5 phút tự vẽ sơ đồ phỏng vấn:</strong> Bấm đúng đồng hồ 5 phút trên điện thoại. Vẽ lên giấy hoặc Excalidraw sơ đồ <strong>LabFlow</strong> (Web + Mobile + Partner API &rarr; Biên &rarr; Cụm Gateway &rarr; Room Node.js + Booking Spring Boot + Notification), rồi tự chấm bản vẽ của bạn theo đủ 7 chốt kiểm trong hàm <code>auditFiveMinuteDiagram</code> của tệp <code>03-uoc-luong-va-so-do-5-phut.mjs</code>.</li>
</ol>
<p><strong>Đạt khi:</strong> Cả 3 script chạy thoát mã <code>0</code> ra đúng hành vi mong đợi (Lua siết chuẩn <code>5/12</code>, hairpinning hiện <code>quotaTru=2</code>, sơ đồ LabFlow sạch đạt <code>10/10</code>), VÀ bạn tự vẽ + thuyết trình trôi chảy sơ đồ 5 phút của LabFlow mà không sót dự phòng &ge;2 node gateway, mạng riêng phía sau, tách Admin API và chính sách khi Redis sập.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">North–South Traffic (Lưu lượng Bắc–Nam)</span><span class="v">Lưu lượng đi từ khách ngoài (trình duyệt, mobile, đối tác) xuyên qua biên vào hệ thống — thuộc trách nhiệm của API Gateway.</span></div>
  <div class="kv"><span class="k">East–West Traffic (Lưu lượng Đông–Tây)</span><span class="v">Lưu lượng giao tiếp nội bộ giữa các service với nhau bên trong cụm — đi qua mạng riêng trực tiếp hoặc Service Mesh.</span></div>
  <div class="kv"><span class="k">Back-of-the-Envelope Estimation (Ước lượng nhanh)</span><span class="v">Phép nhân chia cấp độ độ lớn (RAM, QPS, số node, số shard) từ giả định rõ ràng để bảo vệ thiết kế trong phỏng vấn.</span></div>
  <div class="kv"><span class="k">Atomic Lua Script (Kịch bản Lua nguyên tử)</span><span class="v">Đoạn mã Lua chạy qua lệnh <code>EVAL</code> của Redis thành một bước không thể tách rời, triệt tiêu race condition giữa nhiều node gateway.</span></div>
  <div class="kv"><span class="k">Fail-Open / Fail-Closed / Local Fallback (Mở cửa / Đóng cửa / Lùi cục bộ)</span><span class="v">Ba cách phản ứng khi kho đếm Redis gặp sự cố: cho qua để giữ dịch vụ sống, chặn lại để bảo vệ tiền/an toàn, hoặc đếm tạm trong RAM từng node.</span></div>
  <div class="kv"><span class="k">Hairpinning (Vòng kẹp tóc)</span><span class="v">Lỗi kiến trúc khi Service A gọi Service B lại chạy vòng ngược ra API Gateway công khai, làm tăng thêm bước nhảy mạng (<code>3 &rarr; 4</code>) và gấp đôi số lượt đi qua Gateway lẫn số lượt trừ quota khách (<code>1 &rarr; 2</code>).</span></div>
  <div class="kv"><span class="k">Control Plane vs. Data Plane (Mặt phẳng điều khiển &amp; Mặt phẳng dữ liệu)</span><span class="v">Tách nơi soạn/đẩy cấu hình (GitOps, Admin API) khỏi các node proxy đang trực tiếp phục vụ lưu lượng HTTP của người dùng.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Người phỏng vấn không chấm việc thuộc tên sản phẩm; họ chấm 4 kỹ năng: hỏi rõ phạm vi, giữ ranh giới tầng sạch, nêu rõ phép tính + đánh đổi, và có phương án sống sót khi hỏng hóc.</li>
  <li>Với đề thiết kế <strong>Rate Limiter phân tán ở API Gateway</strong>, bộ khung chuẩn là <strong>Token Bucket + Redis Lua nguyên tử (dùng <code>redis.call(&#39;TIME&#39;)</code>) + header RFC 6585 (<code>429</code>, <code>Retry-After</code>)</strong>, luôn tách chính sách fail-open / fail-closed / local-fallback theo rủi ro từng route.</li>
  <li>Phân biệt dứt khoát <strong>API Gateway (sản phẩm API Bắc–Nam)</strong> với <strong>Service Mesh (mTLS, retry, telemetry Đông–Tây)</strong>; không vẽ Service Mesh cho hệ 3 service và không để lưu lượng nội bộ chạy vòng ngược (hairpinning) qua gateway.</li>
  <li>Áp đúng <strong>quy trình vẽ sơ đồ 5 phút</strong>: chốt 2 con số, vẽ trục Bắc–Nam với <code>&ge; 2</code> node gateway và khung mạng riêng, gắn 3 vệ tinh (Auth, Redis, Telemetry), tách Control Plane, rồi đi thử 1 request và chủ động mời người phỏng vấn chọn điểm đào sâu.</li>
  <li>Ước lượng nhanh bằng giả định rõ ràng: với 50.000 QPS và 2.000.000 key, RAM Redis (~343 MB thô, ~687 MB nhân đôi an toàn) hiếm khi là nút thắt; nút thắt thật thường nằm ở khoá nóng (hot key), độ trễ đa vùng và sự cố Redis treo chậm.</li>
  <li>Gắn lập luận với sự cố thật — vụ Meta 04/10/2021 và các bài học thật từ <code>cuongthai.com</code> (lỗi <code>502</code> 7 phút, Cloudflare cắt <code>524</code>) — để biến bài trả lời System Design từ lý thuyết sách vở thành tư duy kỹ sư thực chiến.</li>
</ul>

<a class="link-card" href="https://developer.konghq.com/gateway/" target="_blank" rel="noopener">
  <span class="lc-ico">🦍</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Kong Gateway</span><span class="lc-sub">Kiến trúc tổng quan của Kong Gateway, chế độ DB-less khai báo bằng tệp và các mô hình triển khai (lưu ý tài liệu mới có tính năng vượt bản mã nguồn mở kong:3.9).</span></span>
</a>
<a class="link-card" href="https://developer.konghq.com/plugins/rate-limiting/" target="_blank" rel="noopener">
  <span class="lc-ico">🚦</span>
  <span class="lc-body"><span class="lc-title">Tài liệu Plugin Rate Limiting của Kong</span><span class="lc-sub">Chi tiết tham số policy local/cluster/redis, hành vi fault_tolerant và các header chuẩn RateLimit trả về client.</span></span>
</a>
<a class="link-card" href="https://microservices.io/patterns/apigateway.html" target="_blank" rel="noopener">
  <span class="lc-ico">🏛️</span>
  <span class="lc-body"><span class="lc-title">Microservices.io — Mẫu kiến trúc API Gateway</span><span class="lc-sub">Tổng hợp ngắn gọn của Chris Richardson về vai trò API Gateway, đánh đổi của BFF và các điểm lỗi hay được hỏi trong System Design.</span></span>
</a>
<a class="link-card" href="https://stripe.com/blog/rate-limiters" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Stripe Engineering — Mở rộng API với bộ giới hạn lượt gọi</span><span class="lc-sub">Bài viết kỹ thuật thực tế của Stripe về request limiter, concurrency limiter, xả tải và cách triển khai fail-open/fail-closed an toàn.</span></span>
</a>
<a class="link-card" href="https://datatracker.ietf.org/doc/html/rfc6585" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">IETF RFC 6585 — Mã trạng thái HTTP bổ sung</span><span class="lc-sub">Chuẩn chính thức định nghĩa mã HTTP 429 Too Many Requests và hợp đồng header Retry-After cần nêu đúng khi phỏng vấn.</span></span>
</a>
<a class="link-card" href="https://engineering.fb.com/2021/10/05/networking-traffic/outage-details/" target="_blank" rel="noopener">
  <span class="lc-ico">🔥</span>
  <span class="lc-body"><span class="lc-title">Meta Engineering — Chi tiết sự cố ngày 04/10/2021</span><span class="lc-sub">Báo cáo hậu kiểm chính thức cho thấy một lệnh bảo trì mạng xương sống và lỗi công cụ kiểm duyệt có thể kéo sập toàn hệ thống ra sao.</span></span>
</a>
</div>
`,
    },
    {
      title: "9.2 — Capstone — A production-grade gateway for the booking app|||9.2 — Dự án cuối — Gateway chuẩn production cho ứng dụng đặt lịch",
      slug: "api-gateway-9-2-capstone",
      type: "LESSON",
      isFreePreview: true,
      description: "Ghép trọn 6 trụ cột Kong 3.9 OSS DB-less, kiểm JWT RS256, rate limit Redis, response cache chọn lọc, dashboard Prometheus/Grafana và phát hành canary kèm bộ nghiệm thu 10 cổng kiểm Đạt khi.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 9 · Lesson 9.2 · Capstone Project</span>
<h2>Capstone — A production-grade API gateway for the booking app</h2>
<p class="lead">Throughout Chapters 0 to 8, you learned each gateway piece one by one: routing, JWT verification, Redis-backed rate limiting, response caching, Prometheus metrics, canary traffic splitting, and Admin API hardening. In real production, those pieces never live in separate sandboxes — they collide on the exact same HTTP request. In this capstone, you assemble all six pillars into one production-grade gateway for a multi-service booking app (Node.js room catalog + Spring Boot booking engine v1/v2), run a 10-gate automated acceptance suite against a live Node.js + Redis 8.2.2 cluster, and package the matching declarative <code>kong:3.9</code> Docker stack ready for your portfolio or internship interview.</p>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/api-design/learn?lessonSlug=api-12-7-trien-khai">API Design 12.7 (Deployment checklist: config, readiness, graceful shutdown, smoke tests)</a>, <a href="/courses/authentication/learn?lessonSlug=auth-4-7-lab-kiem-jwt">Authentication Lab 4 (JWT verifier for LabFlow ID)</a>, <a href="/courses/redis/learn?lessonSlug=rd-3-5-gioi-han-tan-suat">Redis 3.5 (Rate limiting in four ways)</a>, <a href="/courses/api-design/learn?lessonSlug=api-9-1-cache">API Design 9.1 (HTTP caching: Cache-Control, ETag, 304)</a>, and <a href="/courses/observability-monitoring/learn?lessonSlug=obs-lab-8">Observability Lab 8 (Health probes and smoke tests)</a>: you already know single-service JWT math, basic Redis counters, HTTP cache headers, and app-level readiness probes. This capstone does <strong>not</strong> repeat those fundamentals — it focuses strictly on <strong>integrating all six gateway pillars without plugin conflicts, verifying negative security cases, running failure drills, and proving production readiness</strong>.</p></div>

<h3>1. Architecture blueprint: opening the front lobby of the booking app for real traffic</h3>
<p>Think of launching a multi-company office tower on opening day. Having a badge scanner in one warehouse, a turnstile in another, and a lobby noticeboard in a third does not mean the building is ready for visitors. Production readiness means wiring every station at the main lobby in the right order: two receptionists working in parallel behind the front doors (so one sick day does not lock the tower), one shared visitor counter book (Redis) so guests cannot cheat by switching lines, a public noticeboard (cache) that never accidentally displays private HR files, a digital wallboard tracking wait times per floor (Prometheus + Grafana), and a controlled shift handover (canary) that reverts in under a second if a new floor starts dropping visitors.</p>
<p>Our capstone booking application mirrors the multi-service architecture you carried through this course (from <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-0-8-bat-dau-tai-day">Lesson 0.8</a> to <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-8-3-bao-mat-admin">Lesson 8.3</a>): a public <strong>Rooms Service</strong> (Node.js) serving the campus lab catalog, a <strong>Booking Service</strong> (Spring Boot) running stable <code>v1</code> alongside canary <code>v2</code> for authenticated room reservations, and a private <strong>Notification Service</strong> behind the private network. Every external client — web app, mobile app, or partner script — enters through one hardened gateway layer.</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">1. Edge LB / TLS</span><span class="lz-v">Spreads public HTTP/HTTPS traffic across two stateless gateway nodes (<code>kong-1</code>, <code>kong-2</code>) so no single gateway container is a Single Point of Failure.</span></div>
  <div class="lz-layer"><span class="lz-k">2. Hardened Gateway</span><span class="lz-v"><code>kong:3.9.5</code> DB-less (<code>_format_version: "3.0"</code>), read-only container filesystem, Admin API locked to <code>127.0.0.1:8001</code>, Status API <code>:8100</code> private-only.</span></div>
  <div class="lz-layer"><span class="lz-k">3. Security &amp; Identity</span><span class="lz-v">RS256 JWT validation at the edge (<code>claims_to_verify: [exp]</code>, query token disabled), stripping spoofed <code>X-User-*</code> headers, forwarding verified identity + internal edge secret.</span></div>
  <div class="lz-layer"><span class="lz-k">4. Protection &amp; Speed</span><span class="lz-v">Centralized Redis rate limiting per consumer with route-specific failure policy (fail-open for catalog reads, fail-closed for writes) + memory response cache strictly for public <code>GET /rooms</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">5. Release &amp; Telemetry</span><span class="lz-v">Weighted upstream targets (<code>90:10</code> canary on OSS), active/passive health checks, clean JSON access logs (zero raw JWTs), Correlation-ID, and Prometheus <code>/metrics</code> feeding a Grafana RED dashboard.</span></div>
  <div class="lz-layer"><span class="lz-k">6. Private Backends</span><span class="lz-v"><code>rooms-service</code> (Node.js) and <code>booking-v1</code>/<code>booking-v2</code> (Spring Boot) live on an isolated internal network with zero host <code>ports:</code> exposed and enforce object-level BOLA checks (<code>403</code>).</span></div>
</div>

<table>
  <thead>
    <tr>
      <th>Pillar</th>
      <th>Role in the Booking App</th>
      <th>Kong 3.9 OSS Implementation</th>
      <th>Course Reference</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>1. Kong DB-less &amp; Hardening</strong></td>
      <td>Git-reviewed config, 2 gateway nodes, no public Admin API or backend bypass</td>
      <td><code>KONG_DATABASE=off</code>, <code>kong.yml</code> v3.0, <code>127.0.0.1:8001</code>, private Docker network</td>
      <td><a href="/courses/api-gateway/learn?lessonSlug=api-gateway-1-3-khai-bao">1.3</a>, <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-8-1-diem-chet">8.1</a>, <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-8-3-bao-mat-admin">8.3</a></td>
    </tr>
    <tr>
      <td><strong>2. Edge JWT Auth</strong></td>
      <td>Verify RS256 signature &amp; expiry once; block invalid traffic before backends</td>
      <td><code>jwt</code> plugin + <code>request-transformer</code> stripping spoofed client headers</td>
      <td><a href="/courses/api-gateway/learn?lessonSlug=api-gateway-2-2-jwt">2.2</a>, <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-2-4-acl-mtls">2.4</a></td>
    </tr>
    <tr>
      <td><strong>3. Redis Rate Limit</strong></td>
      <td>Enforce shared quota across 2 gateway nodes (per <code>sub</code> via Lua or per Kong consumer/<code>iss</code>); return RFC 6585 <code>429</code></td>
      <td><code>rate-limiting</code> with <code>policy: redis</code>, <code>fault_tolerant</code> tuned per route</td>
      <td><a href="/courses/api-gateway/learn?lessonSlug=api-gateway-3-2-redis-cum">3.2</a>, <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-3-3-quota-goi">3.3</a></td>
    </tr>
    <tr>
      <td><strong>4. Selective Cache</strong></td>
      <td>Absorb repeated room catalog lookups without ever caching personal bookings</td>
      <td><code>proxy-cache</code> (<code>strategy: memory</code>, <code>cache_control: true</code>) ONLY on <code>GET /rooms</code></td>
      <td><a href="/courses/api-gateway/learn?lessonSlug=api-gateway-4-2-cache">4.2</a></td>
    </tr>
    <tr>
      <td><strong>5. RED Dashboard</strong></td>
      <td>Track RPS, p50/p95/p99, separate <code>429</code> from <code>5xx</code>, and split <code>v1</code> vs <code>v2</code></td>
      <td><code>prometheus</code> + <code>correlation-id</code> + <code>file-log</code> scraped by Prometheus &rarr; Grafana</td>
      <td><a href="/courses/api-gateway/learn?lessonSlug=api-gateway-5-1-log">5.1</a>, <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-5-2-metrics">5.2</a></td>
    </tr>
    <tr>
      <td><strong>6. Canary &amp; Rollback</strong></td>
      <td>Shift 10% booking writes to <code>v2</code>; auto-revert to <code>100/0</code> if <code>v2</code> 5xx spikes</td>
      <td><code>upstreams</code> targets with <code>weight: 90</code> / <code>weight: 10</code> (OSS; <code>canary</code> plugin is paid)</td>
      <td><a href="/courses/api-gateway/learn?lessonSlug=api-gateway-6-2-canary">6.2</a></td>
    </tr>
  </tbody>
</table>

<div class="note-ct"><p><strong>Why this exact checklist exists — lessons from <code>cuongthai.com</code>:</strong> On <code>cuongthai.com</code> (running <code>Cloudflare &rarr; nginx &rarr; Docker Compose</code> on a single 6 GB RAM VPS), real production incidents taught the exact habits built into this capstone: on <strong>02/07/2026</strong>, an incomplete build went live missing <code>/api/v1/gifs</code> and returned <code>404</code>, which led directly to adding a post-deploy smoke test; on <strong>18/08/2026</strong>, building with the wrong Dockerfile (Alpine/musl against a glibc Prisma engine) passed build and swap checks yet left the API returning <code>502</code> for about seven minutes; and Cloudflare cuts any request hanging past roughly 100–125 seconds with error <code>524</code>. A green Docker build never proves a gateway is production-ready — only an end-to-end acceptance suite with negative tests and failure drills does.</p></div>

<h3>2. Putting all six pillars on one request path — and the execution order you must never break</h3>
<p>Most production gateway outages happen not because a single plugin is broken, but because <strong>two plugins interact badly</strong>. What happens if response caching runs on a route that carries personal JWT data? One student&#39;s private reservation list gets served to the next student. What happens if rate limiting runs on a single failure mode everywhere? Either a Redis restart blocks every user from viewing the public room catalog (if everything is fail-closed), or it leaves expensive booking writes unprotected during an attack (if everything is fail-open).</p>
<p>Follow this strict seven-station pipeline from left to right. Every station has one clear job and one explicit failure behavior:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1. Correlation</span><span class="lz-t">Tag &amp; sanitize</span><span class="lz-d">Attach <code>X-Correlation-ID</code> and immediately strip any client-supplied <code>X-User-Id</code> / <code>X-User-Role</code> / <code>X-Gateway-Secret</code> headers.</span></div>
  <div class="lz-step"><span class="lz-k">2. Route Match</span><span class="lz-t">Classify traffic</span><span class="lz-d">Separate public read catalog (<code>GET /api/v1/rooms</code>), protected bookings (<code>/api/v1/bookings*</code>), and block internal paths (<code>/metrics</code> &rarr; <code>404</code>).</span></div>
  <div class="lz-step"><span class="lz-k">3. Edge AuthN</span><span class="lz-t">Verify RS256 JWT</span><span class="lz-d">Check signature, <code>exp</code>, <code>iss</code>, <code>aud</code>. Reject bad tokens with <code>401</code> before touching Redis quota or backend threads.</span></div>
  <div class="lz-step"><span class="lz-k">4. Rate Limit</span><span class="lz-t">Atomic Redis Lua</span><span class="lz-d">Count across all gateway nodes on Redis clock. Exceeded &rarr; <code>429</code> + <code>Retry-After</code>. Redis down &rarr; fail-open on <code>/rooms</code>, fail-closed on <code>/bookings</code>.</span></div>
  <div class="lz-step"><span class="lz-k">5. Cache / Canary</span><span class="lz-t">Serve fast or split</span><span class="lz-d"><code>GET /rooms</code> checks gateway RAM cache (<code>HIT</code>/<code>MISS</code>). <code>/bookings</code> always sets <code>BYPASS</code> and routes via weighted targets (<code>90:10</code>).</span></div>
  <div class="lz-step"><span class="lz-k">6. Backend BOLA</span><span class="lz-t">Enforce ownership</span><span class="lz-d">Backend verifies <code>X-Gateway-Secret</code> (blocks direct bypass with <code>403</code>) and checks record ownership (blocks BOLA with <code>403</code>).</span></div>
  <div class="lz-step"><span class="lz-k">7. Telemetry</span><span class="lz-t">Log clean &amp; count</span><span class="lz-d">Emit structured access log with <code>Authorization</code> redacted, update Prometheus counters &amp; latency histograms split by <code>route</code> and <code>version</code>.</span></div>
</div>

<h4>Route-by-route production policy matrix for the booking app</h4>
<table>
  <thead>
    <tr>
      <th>Endpoint / Port</th>
      <th>AuthN / AuthZ</th>
      <th>Redis Rate Limit &amp; Fail Policy</th>
      <th>Response Cache</th>
      <th>Release &amp; Exposure</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>GET /api/v1/rooms</code></td>
      <td>Public read</td>
      <td>Per IP (loose), <code>fault_tolerant: true</code> (fail-open)</td>
      <td><strong>ON</strong> (<code>memory</code>, 30s TTL, <code>Vary: Accept-Language</code>)</td>
      <td>Public proxy <code>:8000</code>, stable <code>rooms-service</code></td>
    </tr>
    <tr>
      <td><code>GET /api/v1/bookings/me</code></td>
      <td>RS256 JWT at edge</td>
      <td>Per <code>sub</code> (your Lua script in Part 1) / per Kong consumer (<code>iss</code>) on OSS, <code>fault_tolerant: false</code> (fail-closed)</td>
      <td><strong>OFF</strong> (<code>BYPASS</code>, <code>private, no-store</code>)</td>
      <td>Public proxy <code>:8000</code>, <code>booking-upstream</code></td>
    </tr>
    <tr>
      <td><code>GET /api/v1/bookings/:id</code></td>
      <td>RS256 JWT + backend BOLA check (<code>403</code>)</td>
      <td>Per <code>sub</code> (your Lua script in Part 1) / per Kong consumer (<code>iss</code>) on OSS, <code>fault_tolerant: false</code></td>
      <td><strong>OFF</strong> (never cache private object)</td>
      <td>Public proxy <code>:8000</code>, strip spoofed <code>X-User-*</code></td>
    </tr>
    <tr>
      <td><code>POST /api/v1/bookings</code></td>
      <td>RS256 JWT at edge</td>
      <td>Strict per <code>sub</code> or consumer (needs Lua/<code>post-function</code> for shared-IdP <code>sub</code>), <code>fault_tolerant: false</code></td>
      <td><strong>OFF</strong> (mutating write)</td>
      <td>Canary <code>90:10</code> (<code>v1</code>/<code>v2</code>) + rollback gate</td>
    </tr>
    <tr>
      <td><code>/status/ready</code> &amp; <code>/metrics</code></td>
      <td>Internal scrape only</td>
      <td>Exempt (internal network)</td>
      <td>OFF</td>
      <td>Status port <code>:8100</code> private-only (<code>404</code> on <code>:8000</code>)</td>
    </tr>
    <tr>
      <td>Admin API (<code>/config</code>)</td>
      <td>Loopback / SSH / CI token</td>
      <td>Internal ops only</td>
      <td>OFF</td>
      <td><code>127.0.0.1:8001</code> only — NEVER on Internet</td>
    </tr>
  </tbody>
</table>

<div class="pitfall co-tieu-de"><p><strong>Trap 1 — Enabling <code>proxy-cache</code> globally or using one <code>fault_tolerant</code> setting for every route.</strong> Applying <code>proxy-cache</code> at the global level instead of per-route silently risks caching user-specific responses if an upstream forgets <code>Cache-Control: private, no-store</code>. Likewise, leaving <code>fault_tolerant: true</code> on a critical write or paid AI endpoint lets floods punch straight through if Redis restarts; setting <code>fault_tolerant: false</code> on public catalog reads unnecessarily takes down your landing page when Redis blinks. Always configure cache and failure modes <em>per route</em>.</p></div>

<h3>3. Hands-on, Layer 1: write the capstone gateway in Node.js and check it with real Redis</h3>
<p>Before Docker Compose, build the same six pillars in plain Node.js. You write three small scripts in a <code>capstone/</code> folder. This lesson gives you requirements, hints and reference output, not finished code, because this gateway is the front door of your own project.</p>
<p>The dark blocks are the <strong>reference result</strong> of an earlier real run (macOS arm64, Node v26.8.1, Redis 8.2.2). Your milliseconds will differ. Status codes, hit counts and cache states should match.</p>
<p>Start Redis with <code>docker run --rm -p 127.0.0.1:6379:6379 redis:7-alpine</code> and install <code>npm i ioredis</code> once. Part 2 needs only Node.js. Part 3 stops and starts Redis; use <code>docker stop</code> and <code>docker start</code> for that.</p>

<h4>Part 1 — Two gateway nodes, one Redis, RS256 JWT and a cache per node</h4>
<ul>
  <li>A missing or expired token gives <code>401</code>, and the booking backend is not called (<code>bookingHits=0</code>).</li>
  <li>A forged <code>X-User-Role: admin</code> never reaches the backend. Reading a booking of another student gives <code>403</code>.</li>
  <li>Both nodes share one quota of 5 calls per 60 seconds. Calls 6 to 8 get <code>429</code> with <code>Retry-After</code>.</li>
  <li><code>GET /rooms</code> goes <code>MISS, MISS, HIT, HIT</code> because each node has its own memory. <code>GET /bookings/me</code> is always <code>BYPASS</code>.</li>
</ul>
<details><summary><strong>Hint 1 of 3 — how to think</strong></summary>
<ul>
  <li>Draw one request to <code>POST /bookings</code>. At which station should it stop if the token is bad? Why must that happen before the quota?</li>
  <li>Two nodes count at the same time. What goes wrong if each node reads, adds one and writes back?</li>
  <li>Is it safer to delete bad headers from the request, or to start with an empty list and add only what you trust?</li>
</ul>
</details>

<details><summary><strong>Hint 2 of 3 — APIs and lessons to reread</strong></summary>
<p>Use <code>redis.eval</code> with <code>TIME</code>, <code>INCR</code> and <code>EXPIRE</code>; <code>crypto.verify</code> or <code>crypto.createVerify</code>; a <code>Map</code> with an expiry time. Reread <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-2-2-jwt">Lesson 2.2</a> for JWT, <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-3-2-redis-cum">Lesson 3.2</a> for the shared counter and <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-4-2-cache">Lesson 4.2</a> for the cache.</p>
</details>

<details><summary><strong>Hint 3 of 3 — code frame with TODOs</strong></summary>
<p>The frame starts, but the marked parts are empty.</p>
<pre><code class="language-javascript"><span class="tok-comment">// capstone/01-capstone-gateway-full-pipeline.mjs — frame</span>
import http from 'node:http';
import crypto from 'node:crypto';
import Redis from 'ioredis';

const INTERNAL_SECRET = process.env.GATEWAY_EDGE_SECRET;
const redis = new Redis({ port: Number(process.env.REDIS_PORT ?? 6379), enableOfflineQueue: false });

<span class="tok-comment">// TODO 1: count in Redis with one atomic script. Return { allowed, remaining, resetIn }.</span>
<span class="tok-comment">//   Whose clock do you use, so that two nodes agree on the window?</span>
<span class="tok-comment">//   When does the key expire, and what happens if the process stops between INCR and EXPIRE?</span>
async function takeToken(sub, limit, windowSec) {
  throw new Error('TODO 1: takeToken');
}

<span class="tok-comment">// TODO 2: check the RS256 signature first, then exp, iss and aud. Never trust the alg field of the token.</span>
function verifyJwt(authorization) {
  throw new Error('TODO 2: verifyJwt');
}

<span class="tok-comment">// TODO 3: build the headers for the backend from an empty object.</span>
<span class="tok-comment">//   Which headers may a client never set? Which one proves that the call came through the gateway?</span>
function cleanHeaders(req, corrId, nodeName, user) {
  throw new Error('TODO 3: cleanHeaders');
}

function createGatewayNode(nodeName, roomsCache) {
  return http.createServer(async (req, res) =&gt; {
    <span class="tok-comment">// TODO 4: /metrics from outside: 404</span>
    <span class="tok-comment">// TODO 5: GET /api/v1/rooms: look in roomsCache (30 s), only store a public 200, set X-Cache-Status</span>
    <span class="tok-comment">// TODO 6: /api/v1/bookings: token, then quota (5 per 60 s), then the backend. Never cache</span>
    <span class="tok-comment">// TODO 7: Redis is down: which route stays open and which one closes?</span>
    res.writeHead(501).end('TODO 4-7 ' + nodeName);
  });
}

createGatewayNode('gw-1', new Map()).listen(21411, '127.0.0.1');
createGatewayNode('gw-2', new Map()).listen(21412, '127.0.0.1');
<span class="tok-comment">// TODO 8: a round-robin load balancer on 21410, two small backends that count their hits, then the calls of the three phases</span></code></pre>
</details>

<pre><code class="language-bash">node capstone/01-capstone-gateway-full-pipeline.mjs</code></pre>

<p><strong>Reference result:</strong></p>
<div class="out">=== DEMO 1: CAPSTONE FULL PIPELINE (v26.8.1, Redis port 21419) ===

--- Pha 1: JWT RS256 + chong gia mao X-User-Role + BOLA 403 ---
1) Khong JWT           -&gt; HTTP 401 | body={"error":"MISSING_JWT"} | bookingHits=0
2) JWT het han         -&gt; HTTP 401 | body={"error":"INVALID_JWT","reason":"EXPIRED"} | bookingHits=0
3) Gia mao admin (BOLA)-&gt; HTTP 403 | body={"error":"FORBIDDEN_BOLA","owner":"sv-linh","caller":"sv-khanh","callerRole":"student"}
4) Dung chu don bk-101 -&gt; HTTP 200 | gw=gw-2 | rem=3

--- Pha 2: Redis Rate Limit nguyen tu tren 2 node GW (han muc 5 req/60s cho sv-khanh) ---
   req#3 qua gw-1 -&gt; HTTP 201 | rem=2 | retry-after=-
   req#4 qua gw-2 -&gt; HTTP 201 | rem=1 | retry-after=-
   req#5 qua gw-1 -&gt; HTTP 201 | rem=0 | retry-after=-
   req#6 qua gw-2 -&gt; HTTP 429 | rem=0 | retry-after=37
   req#7 qua gw-1 -&gt; HTTP 429 | rem=0 | retry-after=37
   req#8 qua gw-2 -&gt; HTTP 429 | rem=0 | retry-after=37

--- Pha 3: Response Cache chon loc (/rooms HIT vs /bookings/me BYPASS) ---
   GET /rooms #1 (gw-1) -&gt; HTTP 200 | cache=MISS | latency=27.03ms | roomsHits=1
   GET /rooms #2 (gw-2) -&gt; HTTP 200 | cache=MISS | latency=25.90ms | roomsHits=2
   GET /rooms #3 (gw-1) -&gt; HTTP 200 | cache=HIT | latency=0.07ms | roomsHits=2
   GET /rooms #4 (gw-2) -&gt; HTTP 200 | cache=HIT | latency=0.05ms | roomsHits=2
   GET /bookings/me (sv-linh) -&gt; HTTP 200 | cache=BYPASS | owner=sv-linh | ids=bk-202</div>

<p>How to read it:</p>
<ul>
  <li><strong>Phase 1:</strong> Missing and expired JWTs both stopped at the gateway with <code>401</code> and <code>bookingHits=0</code> — the Spring Boot booking backend never spent a single thread on them. When <code>sv-khanh</code> sent a valid student JWT alongside forged headers <code>x-user-role: admin</code> and <code>x-user-id: sv-linh</code> to peek at <code>bk-202</code>, the gateway wiped both forged headers and stamped the true claim (<code>callerRole:"student"</code>), letting the backend block the BOLA attack with <code>403 FORBIDDEN_BOLA</code>.</li>
  <li><strong>Phase 2:</strong> Traffic alternated cleanly across <code>gw-1</code> and <code>gw-2</code>, yet the shared Redis Lua counter decremented monotonically (<code>3 &rarr; 2 &rarr; 1 &rarr; 0</code>) and blocked requests #6, #7, #8 across both nodes with RFC 6585 <code>429</code> and <code>retry-after=37</code>.</li>
  <li><strong>Phase 3:</strong> Watch the classic multi-node OSS cache signature! Request #1 hit <code>gw-1</code> (<code>MISS</code>, <code>27.03ms</code>, <code>roomsHits=1</code>). Request #2 hit <code>gw-2</code> — also <code>MISS</code> (<code>25.90ms</code>, <code>roomsHits=2</code>) because <code>gw-2</code> warms its own local RAM dictionary (just like Kong 3.9 OSS <code>strategy: memory</code>). Once both nodes warmed up, #3 and #4 returned <code>HIT</code> in <strong>0.07ms and 0.05ms</strong> with zero extra backend hits. Meanwhile, <code>GET /bookings/me</code> stayed <code>BYPASS</code> and served <code>sv-linh</code> only her own booking <code>bk-202</code>.</li>
</ul>

<h4>Part 2 — Canary 90/10, metrics and an automatic rollback gate</h4>
<ul>
  <li>40 calls split into exactly 36 and 4.</li>
  <li>When half of the <code>v2</code> calls fail, the gate says <code>ROLLBACK_NOW</code>, although the whole route shows only <code>5.0%</code>.</li>
  <li>The rollback changes only the weights to 100 and 0. The next 20 calls have no error.</li>
  <li>With fewer than 4 samples the gate waits.</li>
</ul>
<details><summary><strong>Hint 1 of 3 — how to think</strong></summary>
<ul>
  <li>Compare the total error rate with the rate of <code>v2</code>. Which number would wake you up?</li>
  <li>What should the gate do in the first seconds, when it has seen two calls only?</li>
</ul>
</details>

<details><summary><strong>Hint 2 of 3 — APIs and lessons to reread</strong></summary>
<p>Sort the latencies for a percentile and label each counter with <code>route</code>, <code>version</code> and <code>code</code>. Reread <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-5-2-metrics">Lesson 5.2</a> for metrics and <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-6-2-canary">Lesson 6.2</a> for canary and rollback.</p>
</details>

<details><summary><strong>Hint 3 of 3 — code frame with TODOs</strong></summary>
<p>The frame starts, but the marked parts are empty.</p>
<pre><code class="language-javascript"><span class="tok-comment">// capstone/02-capstone-canary-dashboard-va-rollback.mjs — frame</span>
const weights = { v1: 90, v2: 10 };
const stats = {
  v1: { total: 0, s2xx: 0, s5xx: 0, latencies: [] },
  v2: { total: 0, s2xx: 0, s5xx: 0, latencies: [] },
};

<span class="tok-comment">// TODO 1: smooth weighted round-robin. 40 calls must give exactly 36 and 4, not 4 in a row at the end</span>
function pickVersion() {
  throw new Error('TODO 1: pickVersion');
}

<span class="tok-comment">// TODO 2: return { decision, reason }. Decisions: WAIT_MORE_SAMPLES, ROLLBACK_NOW, PROMOTE_OK</span>
<span class="tok-comment">//   Which version do you look at? How many samples are enough? What are your limits for 5xx and for p95?</span>
function evaluateCanaryGate() {
  throw new Error('TODO 2: evaluateCanaryGate');
}

<span class="tok-comment">// TODO 3: roll back by changing the weights only. No new image, no restart</span>
<span class="tok-comment">// TODO 4: print one table per stage and expose /metrics with the labels route, version and code on 21445</span>
console.log(pickVersion(), evaluateCanaryGate(), weights, stats);</code></pre>
</details>

<pre><code class="language-bash">node capstone/02-capstone-canary-dashboard-va-rollback.mjs</code></pre>

<p><strong>Reference result:</strong></p>
<div class="out">=== DEMO 2: CANARY 90/10 + PROMETHEUS DASHBOARD + ROLLBACK GATE (v26.8.1) ===

--- Chang 1: Canary lanh manh (weight v1=90, v2=10) ---
version | reqs | 2xx | 5xx |  5xx% | p50(ms) | p95(ms)
v1      |   36 |  36 |   0 |   0.0% |     9.4 |    10.5
v2      |    4 |   4 |   0 |   0.0% |    13.5 |    14.3
TONG ROUTE: 40 reqs | 5xx=0 (0.0%)
Cua kiem Canary: PROMOTE_OK (v2 5xx=0.0%, p95=14.3ms)

--- Chang 2: booking-v2 bat dau loi 50% (500) (weight v1=90, v2=10) ---
version | reqs | 2xx | 5xx |  5xx% | p50(ms) | p95(ms)
v1      |   36 |  36 |   0 |   0.0% |     9.2 |     9.7
v2      |    4 |   2 |   2 |  50.0% |    13.4 |    13.6
TONG ROUTE: 40 reqs | 5xx=2 (5.0%)
Cua kiem Canary: ROLLBACK_NOW (v2 5xx=50.0% &gt; 2.0%)

--- Trich doan /metrics tren Status API noi bo (:21445) ---
gw_http_requests_total{route="bookings_create",version="v1",code="201"} 36
gw_http_requests_total{route="bookings_create",version="v1",code="500"} 0
gw_http_requests_total{route="bookings_create",version="v2",code="201"} 2
gw_http_requests_total{route="bookings_create",version="v2",code="500"} 2

&gt;&gt;&gt; DA QUAY LUI TUC THI: weight v1=100, v2=0 trong 0.002ms &lt;&lt;&lt;

--- Chang 3: Sau khi quay lui 100/0 (weight v1=100, v2=0) ---
version | reqs | 2xx | 5xx |  5xx% | p50(ms) | p95(ms)
v1      |   20 |  20 |   0 |   0.0% |     9.5 |    10.3
v2      |    0 |   0 |   0 |   0.0% |     0.0 |     0.0
TONG ROUTE: 20 reqs | 5xx=0 (0.0%)</div>

<p>Look at Stage 2 — that single table explains why senior engineers insist on splitting metrics by version. Across the whole route, <code>5xx</code> is only <code>2/40 = 5.0%</code>; if your canary only took 1% traffic, a 50% broken <code>v2</code> would look like a tiny <code>0.5%</code> blip on an aggregated chart! Because our dashboard and Prometheus counter label <code>version="v2"</code> separately, the rollback gate catches <strong><code>v2 5xx = 50.0% &gt; 2.0%</code></strong> immediately, flips weights back to <code>100:0</code> at the gateway in <code>0.002ms</code> without rebuilding a single Docker image, and Stage 3 returns straight to <code>0.0%</code> errors.</p>

<h4>Part 3 — An acceptance suite with ten gates</h4>
<p>This script is your gate after every deploy. It must test what should <em>fail</em>, not only what works. The reference output lists the ten gates. Gate 8 stops Redis on purpose: <code>/rooms</code> stays open with <code>200</code>, <code>/bookings</code> closes with <code>500</code>, and both recover.</p>
<details><summary><strong>Hint 1 of 3 — how to think</strong></summary>
<ul>
  <li>For each gate, write down the wrong result an attacker hopes for.</li>
  <li>Which gates need something switched off or broken first? Put it back at the end, even when a check fails.</li>
</ul>
</details>

<details><summary><strong>Hint 2 of 3 — APIs and lessons to reread</strong></summary>
<p>Use <code>fetch</code>, <code>try ... finally</code> and an exit code. To test the direct call to a backend, run that check from a container in the private network. Reread <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-8-1-diem-chet">Lesson 8.1</a> for failure drills and <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-8-3-bao-mat-admin">Lesson 8.3</a> for the Admin API.</p>
</details>

<details><summary><strong>Hint 3 of 3 — code frame with TODOs</strong></summary>
<p>Gate 1 is written as an example of the style.</p>
<pre><code class="language-javascript"><span class="tok-comment">// capstone/03-capstone-acceptance-suite.mjs — frame</span>
const BASE = process.env.BASE_URL ?? 'http://127.0.0.1:8000';

<span class="tok-comment">// Every gate returns { ok, detail }. Write the failing case first, then the good one.</span>
const gates = [
  ['#01 /metrics is private', async () =&gt; {
    const r = await fetch(BASE + '/metrics');
    return { ok: r.status === 404, detail: 'public /metrics=' + r.status };
  }],
  <span class="tok-comment">// TODO: gates #02 to #10 from the list below</span>
];

let passed = 0;
for (const [name, run] of gates) {
  const { ok, detail } = await run();
  if (ok) passed++;
  console.log('[' + (ok ? 'PASS' : 'FAIL') + '] ' + name + ' -&gt; ' + detail);
}
console.log(passed + '/10 PASS');
process.exit(passed === 10 ? 0 : 1);</code></pre>
</details>

<pre><code class="language-bash">node capstone/03-capstone-acceptance-suite.mjs</code></pre>

<p><strong>Reference result:</strong></p>
<div class="out">=== DEMO 3: CAPSTONE ACCEPTANCE SUITE (10 CONG KIEM "DAT KHI") (v26.8.1) ===

[PASS] #01 Tach Status API noi bo khoi cong public -&gt; status/ready=200, public /metrics=404
[PASS] #02 Chan thieu JWT &amp; JWT het han tai cong -&gt; noJwt=401, expired=401
[PASS] #03 Got header gia X-User-Role &amp; chan BOLA -&gt; status=403 ({"error":"BOLA_BLOCKED","uid":"sv-khanh","role":"student"})
[PASS] #04 Chan goi thang backend bo qua gateway -&gt; directBackend=403
[PASS] #05 Log sach (0 lo JWT) &amp; gan Correlation-ID -&gt; logs=4, leakedToken=false, corrId=cid-0523c4
[PASS] #06 Rate limit Redis tra 429 + Retry-After -&gt; codes=[200,200,429], retry-after=60
[PASS] #07 Cache chon loc (/rooms HIT, /bookings BYPASS) -&gt; rooms=MISS-&gt;HIT (hits=1), me=BYPASS
[PASS] #08 Dien tap tat Redis (fail-open vs fail-closed + hoi phuc) -&gt; roomsWhenDown=200(fail-open), bookingsWhenDown=500(fail-closed), afterRecover=200
[PASS] #09 Quay lui Canary 10-&gt;0 qua Admin API -&gt; beforeRollback=500, rollback=200, afterRollback=200
[PASS] #10 Admin API chan IP cong cong &amp; thieu token -&gt; publicIp=403, noToken=401

TONG KET NGHIEM THU: 10/10 PASS — CAPSTONE READY FOR PRODUCTION</div>

<h4>Common mistakes</h4>
<ul>
  <li>Checking the quota before the token. Anyone can then use up the quota of another student.</li>
  <li>Copying all client headers and deleting a few. One forgotten header is enough.</li>
  <li>Using one cache or one failure mode for all routes. Private data leaks, or a small Redis problem closes the public page.</li>
  <li>Judging the canary by the total error rate. A broken <code>v2</code> hides behind the healthy <code>v1</code>.</li>
  <li>Testing only with a valid token. Most of these faults still answer <code>200</code>.</li>
</ul>

<h3>4. Layer 2: build the Kong 3.9 OSS stack with Docker Compose on your machine</h3>
<p><em>(You write the four files yourself. The frames below show the shape and the open questions. The commands were not run while writing this lesson, because Docker and Kong are not on that machine; the same behavior ran in Node.js in section 3.)</em></p>
<p>Note on versions: this course targets the Apache-2.0 open-source image <strong><code>kong:3.9</code></strong> (latest observed tag <code>3.9.5</code>). The current <code>developer.konghq.com</code> portal covers commercial Kong Gateway releases (up to 3.17) and paid plugins (<code>openid-connect</code>, <code>rate-limiting-advanced</code>, <code>proxy-cache-advanced</code>, <code>canary</code>). Your stack should use <strong>100% open-source plugins</strong> available in <code>kong:3.9</code>.</p>

<h4>4.1. <code>docker-compose.yml</code> &amp; <code>nginx-lb.conf</code> — Two hardened Kong nodes + Edge LB + Redis + Prometheus + Grafana</h4>
<ul>
  <li>Two Kong nodes run from the same config, with a read-only file system.</li>
  <li>Only <code>edge-lb</code> accepts traffic from outside. The backends have no <code>ports:</code> line at all.</li>
  <li>The Admin API answers only inside its own container. <code>curl http://127.0.0.1:8001</code> from your machine must fail.</li>
  <li>Prometheus and Grafana open only on <code>127.0.0.1</code>. They need one normal network next to <code>ops-net</code>, because <code>ports:</code> does not work on a container that is only on an internal network.</li>
</ul>
<details><summary><strong>Hint — docker-compose.yml frame with TODOs</strong></summary>
<pre><code class="language-yaml"><span class="tok-comment"># docker-compose.yml — frame</span>
services:
  edge-lb:
    image: nginx:1.27-alpine
    ports:
      - "127.0.0.1:8000:8000" <span class="tok-comment"># the only public door; on a server decide the address yourself</span>
    volumes:
      - ./nginx-lb.conf:/etc/nginx/conf.d/default.conf:ro
    networks: [] <span class="tok-comment"># TODO 1</span>

  kong-1: &amp;kong-base
    image: kong:3.9.5
    read_only: true
    tmpfs:
      - /tmp
    environment:
      <span class="tok-comment"># Do not mount tmpfs over /usr/local/kong: it hides libraries of the image</span>
      KONG_PREFIX: /tmp/kong
      KONG_DATABASE: null <span class="tok-comment"># TODO 2: DB-less</span>
      KONG_DECLARATIVE_CONFIG: /etc/kong/kong.yml
      KONG_PROXY_LISTEN: "0.0.0.0:8000"
      KONG_ADMIN_LISTEN: null <span class="tok-comment"># TODO 3: who may reach the Admin API?</span>
      KONG_STATUS_LISTEN: null <span class="tok-comment"># TODO 4: where do /status/ready and /metrics live?</span>
      KONG_TRUSTED_IPS: null <span class="tok-comment"># TODO 5: without this every user shares one per-IP quota. Why?</span>
      KONG_REAL_IP_HEADER: null <span class="tok-comment"># TODO 5</span>
    volumes:
      - ./kong.yml:/etc/kong/kong.yml:ro
    networks: [] <span class="tok-comment"># TODO 1</span>

  kong-2:
    &lt;&lt;: *kong-base

  redis:
    image: redis:7-alpine
    <span class="tok-comment"># TODO 6: memory limit and what to drop when it is full</span>
    networks: [] <span class="tok-comment"># TODO 1</span>

  <span class="tok-comment"># TODO 7: rooms-service (3001), booking-v1 (8081), booking-v2 (8082). Which key must NOT appear here?</span>
  <span class="tok-comment"># TODO 8: prometheus and grafana, reachable from your own machine only</span>

networks:
  edge-net:
  backend-private: <span class="tok-comment"># TODO 9: which setting cuts this network off from the Internet?</span>
  ops-net: <span class="tok-comment"># TODO 9</span></code></pre>
</details>

<p>Write <code>nginx-lb.conf</code> next to <code>docker-compose.yml</code> so <code>edge-lb</code> spreads traffic across both Kong nodes:</p>
<ul>
  <li>Calls go to both nodes in turn.</li>
  <li>Kong sees the address of the real client, not the address of the load balancer.</li>
</ul>
<details><summary><strong>Hint — nginx-lb.conf frame with TODOs</strong></summary>
<pre><code class="language-nginx"><span class="tok-comment"># nginx-lb.conf — frame</span>
upstream kong_cluster {
    <span class="tok-comment"># TODO 1: both gateway nodes</span>
}

server {
    listen 8000;

    location / {
        <span class="tok-comment"># TODO 2: pass the request to the group above</span>
        <span class="tok-comment"># TODO 3: tell Kong the real client address and the scheme</span>
    }
}</code></pre>
</details>
<p><strong>Before running <code>docker compose up</code>:</strong> make sure <code>./nginx-lb.conf</code> exists as a file in the same folder as <code>docker-compose.yml</code> (otherwise Docker auto-creates an empty directory named <code>./nginx-lb.conf</code> and <code>edge-lb</code> exits immediately), and prepare the source code + <code>Dockerfile</code> (or lightweight HTTP mocks) under <code>./services/rooms-node</code> (listening on <code>:3001</code>) and <code>./services/booking-spring</code> (listening on <code>SERVER_PORT</code> <code>8081</code>/<code>8082</code> and exposing <code>GET /actuator/health</code> returning <code>200</code> so Kong active health checks mark both targets healthy).</p>

<h4>4.2. <code>kong.yml</code> — Declarative DB-less config (<code>_format_version: "3.0"</code>)</h4>
<p>Three security points decide whether this file is good: tokens never appear in a URL or a log, headers sent by the client are never trusted, and private answers are never cached.</p>

<ul>
  <li><code>deck file validate kong.yml</code> is green.</li>
  <li><code>/rooms</code>: 120 calls per minute per IP, stays open when Redis is down, cached for 30 seconds.</li>
  <li><code>/bookings</code>: valid JWT, 30 calls per minute per consumer, closes when Redis is down, never cached.</li>
  <li>The split is 90 to 10, and one changed number is enough to roll back.</li>
</ul>
<details><summary><strong>Hint — kong.yml frame with TODOs</strong></summary>
<pre><code class="language-yaml"><span class="tok-comment"># kong.yml — frame</span>
_format_version: "3.0"
_transform: true

upstreams:
  - name: booking-upstream
    algorithm: round-robin
    healthchecks: null <span class="tok-comment"># TODO 1: active check on /actuator/health, and passive check on 5xx</span>
    targets:
      - target: booking-v1:8081
        weight: null <span class="tok-comment"># TODO 2: 10% of the traffic goes to v2</span>
      - target: booking-v2:8082
        weight: null <span class="tok-comment"># TODO 2: and which value is the rollback?</span>

services:
  - name: rooms-service
    url: http://rooms-service:3001
    routes:
      - name: rooms-list-route
        paths: ["/api/v1/rooms"]
        methods: ["GET"]
        strip_path: false
    plugins:
      - name: request-transformer
        config: null <span class="tok-comment"># TODO 3: which headers do you remove, and which one do you add?</span>
      - name: rate-limiting
        config: null <span class="tok-comment"># TODO 4: shared counter, short Redis timeout. Open or closed when Redis is down?</span>
      - name: proxy-cache
        config: null <span class="tok-comment"># TODO 5: memory, 30 s, only GET with 200. Which header changes the answer?</span>

  - name: booking-service
    host: booking-upstream
    routes:
      - name: bookings-protected-route
        paths: ["/api/v1/bookings"]
        methods: ["GET", "POST", "DELETE"]
        strip_path: false
    plugins:
      - name: jwt
        config: null <span class="tok-comment"># TODO 6: check exp, and never accept a token from the URL</span>
      <span class="tok-comment"># TODO 7: clean headers and rate limiting again. What is different from the public route?</span>
      <span class="tok-comment"># TODO 8: which plugin must never appear in this block?</span>

consumers: [] <span class="tok-comment"># TODO 9: one consumer per issuer, with an RS256 public key</span>

plugins: [] <span class="tok-comment"># TODO 10: correlation-id, prometheus, and a log without the Authorization header</span></code></pre>
</details>

<p><strong>Important Kong 3.9 OSS limit — <code>jwt</code> + <code>limit_by: consumer</code> vs. per-<code>sub</code> quotas:</strong> Kong OSS&#39;s <code>jwt</code> plugin maps each token to a consumer by matching the JWT <code>iss</code> claim (default <code>key_claim_name: iss</code>) against <code>consumers[].jwt_secrets[].key</code>. If you register one consumer with a shared IdP issuer (such as <code>key: "labflow-id-rs256-key-2026"</code>), <strong>every student sharing that <code>iss</code> is pooled into that single consumer&#39;s 30 req/min quota</strong> (while any token with a different unregistered <code>iss</code> receives <code>401</code>) — it does <em>not</em> automatically rate-limit per <code>sub</code>. On Kong 3.9 OSS you have two clean options: (1) assign each consumer its own unique <code>iss</code>/<code>key</code> (suitable for B2B apps/partners, or small fixed sets like <code>labflow-id-sv-khanh-2026</code>), or (2) when all students share a single IdP <code>iss</code>, use <code>jwt</code> for RS256 + <code>exp</code> verification and enforce true per-<code>sub</code> rate limiting in Redis via a small <code>post-function</code> / custom Lua script (as you did in Part 1), or use commercial <code>openid-connect</code> + <code>rate-limiting-advanced</code>.</p>
<p><strong>Note on Redis fields and claim forwarding in Kong 3.x:</strong> <code>kong:3.9</code> OSS still accepts the flat fields <code>redis_host</code>, <code>redis_port</code>, <code>redis_timeout</code> but they are deprecated shorthand; the nested form <code>config.redis.host</code>, <code>.port</code>, <code>.timeout</code> used in <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-3-5-lab">Lab 3</a> is the current spelling. Always verify against the exact Kong image tag you deploy, and remember that on Kong 3.9 OSS the <code>jwt</code> plugin sets <code>X-Consumer-Username</code> — if you want to forward custom JWT claims such as <code>sub</code> and <code>role</code> into <code>X-User-Id</code>/<code>X-User-Role</code> (Pattern B from <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-2-2-jwt">Lesson 2.2</a>), pair it with a small <code>post-function</code> script or let the Spring Boot service decode the verified JWT claims directly.</p>

<h4>4.3. <code>prometheus.yml</code> + 4 Grafana RED queries + verification commands</h4>
<ul>
  <li>Both nodes show as <code>UP</code> at <code>http://127.0.0.1:9090/targets</code>.</li>
</ul>
<details><summary><strong>Hint — prometheus.yml frame with TODO</strong></summary>
<pre><code class="language-yaml"><span class="tok-comment"># prometheus.yml — frame</span>
global:
  scrape_interval: 15s
scrape_configs:
  - job_name: kong-gateway
    static_configs:
      - targets: [] <span class="tok-comment"># TODO: the Status API of BOTH nodes. One node shows only half of the traffic</span></code></pre>
</details>

<pre><code class="language-text"># Four core PromQL queries for your Grafana RED Dashboard (Kong 3.9 OSS):
# 1) Requests per second (RPS) by route
sum by (route) (rate(kong_http_requests_total[1m]))

# 2) True system 5xx error ratio per route (excludes 429 rate-limit hits!)
100 * sum by (route) (rate(kong_http_requests_total{code=~"5.."}[5m]))
  / clamp_min(sum by (route) (rate(kong_http_requests_total[5m])), 0.001)

# 3) p95 upstream latency vs total request latency per route
histogram_quantile(0.95, sum by (le, route) (rate(kong_upstream_latency_ms_bucket[5m])))

# 4) Rate-limit rejections (429) per route — separate panel from 5xx SLO
sum by (route) (rate(kong_http_requests_total{code="429"}[1m]))</code></pre>
<p><strong>Tip on splitting <code>v1</code> vs <code>v2</code> in Kong 3.9 OSS:</strong> Kong&#39;s OSS <code>prometheus</code> plugin labels metrics by <code>service</code> and <code>route</code> (not by individual upstream target IP) to avoid label cardinality explosions. When running weighted canary on OSS, pair Kong&#39;s route-level RED panels with per-version <code>http_server_requests_seconds</code> metrics scraped from <code>booking-v1</code> and <code>booking-v2</code> themselves (or separate canary service entries) so your rollback gate isolates <code>v2</code> cleanly — as in Part 2.</p>

<p>When you bring up the Compose stack on your own machine, validate the config with <code>deck file validate kong.yml</code> first, then run these shell commands (always put sample credentials into shell variables instead of pasting them straight into headers):</p>

<pre><code class="language-bash"><span class="tok-comment"># 1) Validate declarative config before reload</span>
deck file validate kong.yml

<span class="tok-comment"># 2) Public catalog cache check (expect MISS on first hit per node, then HIT)</span>
curl -i http://127.0.0.1:8000/api/v1/rooms

<span class="tok-comment"># 3) Protected booking route without JWT (expect 401 Unauthorized)</span>
curl -i http://127.0.0.1:8000/api/v1/bookings/me

<span class="tok-comment"># 4) Protected route with valid RS256 JWT (store token in a shell variable first)</span>
JWT_STUDENT="eyJhbGciOiJSUzI1NiJ9.replace-with-your-local-test-jwt.sig"
curl -i -H "Authorization: Bearer $JWT_STUDENT" -H "X-User-Role: admin" http://127.0.0.1:8000/api/v1/bookings/me

<span class="tok-comment"># 5) Emergency canary rollback in DB-less mode (after changing weight: 10 -&gt; 0 in kong.yml)</span>
<span class="tok-comment"># Push updated kong.yml to loopback Admin API (127.0.0.1:8001/config) on BOTH kong-1 AND kong-2</span>
<span class="tok-comment"># (avoids stale-inode issues from single-file bind mounts and ensures kong-2 also drops v2 traffic)</span>
docker compose exec -T kong-1 curl -sS -X POST http://127.0.0.1:8001/config -F config=@- &lt; kong.yml
docker compose exec -T kong-2 curl -sS -X POST http://127.0.0.1:8001/config -F config=@- &lt; kong.yml
<span class="tok-comment"># Alternative (only if you mount a directory ./kong:/etc/kong:ro instead of a single file):</span>
<span class="tok-comment"># docker compose exec kong-1 kong reload &amp;&amp; docker compose exec kong-2 kong reload</span></code></pre>

<p><strong>What you should observe on your machine:</strong> Request #2 returns <code>HTTP/1.1 200 OK</code> with <code>X-Cache-Status: Miss</code> on the first call to each node and <code>X-Cache-Status: Hit</code> on subsequent calls within 30 seconds; Request #3 returns <code>HTTP/1.1 401 Unauthorized</code>; Request #4 succeeds with <code>200 OK</code>, carries <code>RateLimit-Remaining</code> and <code>X-Correlation-ID</code> headers, strips the forged <code>X-User-Role: admin</code>, and flips to <code>429 Too Many Requests</code> + <code>Retry-After</code> once you cross 30 requests in a minute; Step #5 updates <strong>both</strong> <code>kong-1</code> and <code>kong-2</code> via their loopback Admin API (<code>127.0.0.1:8001/config</code>) — reloading only <code>kong-1</code> would leave <code>kong-2</code> still routing 10% of its share to the broken <code>booking-v2</code>, and <code>kong reload</code> only signals Nginx internally (where single-file bind mounts can still point to the old inode after an editor saves); Prometheus at <code>http://127.0.0.1:9090</code> scrapes both <code>kong-1:8100</code> and <code>kong-2:8100</code> while <code>http://127.0.0.1:8000/metrics</code> stays blocked.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap 2 — Publishing <code>ports: ["8001:8001"]</code> or backend <code>ports: ["8081:8081"]</code> in Docker Compose.</strong> On Linux VPS hosts, Docker inserts <code>iptables</code> rules that bypass UFW firewall rules for any port published on <code>0.0.0.0</code>. One stray <code>8001:8001</code> line exposes Kong&#39;s Admin API to the entire Internet (OWASP API8:2023), and one stray <code>8081:8081</code> lets attackers bypass JWT, rate limiting, and header stripping completely by calling the Spring Boot container directly. Keep backends on <code>internal: true</code> networks with zero <code>ports:</code>, and bind local dev tools like Prometheus/Grafana to <code>127.0.0.1</code> only.</p></div>

<h3>5. Attacker view, real incidents, and the 100-point "Done when" rubric</h3>

<div class="callout danger">
  <p><strong>Attacker perspective — three ways attackers break an almost-complete capstone gateway:</strong></p>
  <ol>
    <li><strong>The backdoor bypass (OWASP API5 / API8:2023):</strong> Your Kong config is spotless, yet <code>booking-v1</code> still listens on a public port or accepts requests without verifying <code>X-Gateway-Secret</code> / mTLS. The attacker sends <code>X-User-Role: admin</code> straight to port <code>8081</code> and deletes every lab reservation in seconds. <em>Defense:</em> private <code>internal: true</code> network + backend verification of gateway identity (mTLS or rotated edge secret).</li>
    <li><strong>Config blast radius &amp; silent defaults (Meta outage lesson, 04/10/2021):</strong> According to Meta&#39;s official engineering postmortem (05/10/2021), a routine maintenance command cut backbone network links and a bug in their audit tool failed to stop the change, causing DNS servers to withdraw BGP routes worldwide. On an API gateway, pushing an unvalidated <code>kong.yml</code> (e.g., an empty <code>claims_to_verify</code>, a broken upstream hostname, or an accidental global <code>proxy-cache</code>) propagates across every route at once. <em>Defense:</em> Git PR review + <code>deck file validate</code> + staging smoke suite before touching production.</li>
    <li><strong>Redis exhaustion / cache-busting storm (OWASP API4:2023):</strong> An attacker spams random query strings (<code>?cb=1..9999</code>) to defeat <code>proxy-cache</code> or floods unauthenticated routes to overload Redis. <em>Defense:</em> on Kong, restrict <code>proxy-cache</code> with an explicit allowlist on <code>vary_query_params</code>, and on Kong&#39;s <code>rate-limiting</code> plugin set a short <code>redis_timeout</code> (<code>100</code> ms) together with route-tiered <code>fault_tolerant</code> (fail-open on public reads, fail-closed on protected writes); in Node.js application code or custom gateway scripts using <code>ioredis</code> (as in Parts 1 and 3), configure client-side <code>enableOfflineQueue: false</code> so failed commands fail fast instead of queueing in RAM — plus an upstream CDN/WAF for volumetric floods (covered further in the upcoming <a href="/courses/ddos-protection">DDoS Protection</a> course).</li>
  </ol>
</div>

<div class="pitfall co-tieu-de"><p><strong>Trap 3 — Calling the capstone "done" after only happy-path curl tests.</strong> Testing only <code>200 OK</code> with a valid JWT hides 80% of production bugs: a forgotten <code>claims_to_verify: [exp]</code> still returns 200 on valid tokens; an exposed <code>/metrics</code> port still returns 200 on valid tokens; a missing header strip still returns 200 on valid tokens. Your acceptance script MUST assert failure codes (<code>401</code>, <code>403</code>, <code>429</code>, <code>404</code> on <code>/metrics</code>) AND perform at least one live fault drill (stopping Redis + rolling back a broken canary).</p></div>

<h4>100-point Capstone Production Acceptance Rubric ("Done when")</h4>
<table>
  <thead>
    <tr>
      <th>Area</th>
      <th>Points</th>
      <th>Verifiable "Done when" Evidence</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>1. Multi-node Kong DB-less &amp; Hardening</strong></td>
      <td>20</td>
      <td><code>deck file validate</code> passes; &ge;2 Kong nodes run <code>read_only: true</code>; Admin API unreachable from outside; backends have zero public ports and return <code>403</code> on direct calls.</td>
    </tr>
    <tr>
      <td><strong>2. Edge JWT &amp; Identity Integrity</strong></td>
      <td>20</td>
      <td>Missing/expired/wrong-sig JWT returns <code>401</code> with <code>0</code> upstream hits; forged <code>X-User-Role: admin</code> is stripped and BOLA request returns <code>403</code>; zero raw JWT strings appear in access logs.</td>
    </tr>
    <tr>
      <td><strong>3. Clustered Redis Rate Limiting</strong></td>
      <td>15</td>
      <td>Traffic spread across 2 gateway nodes enforces exact shared quota, returns RFC 6585 <code>429</code> + <code>Retry-After</code>; live Redis stop proves <code>/rooms</code> fail-open (<code>200</code>) and <code>/bookings</code> fail-closed (<code>500</code>) + auto-recovery.</td>
    </tr>
    <tr>
      <td><strong>4. Selective Response Caching</strong></td>
      <td>15</td>
      <td><code>GET /api/v1/rooms</code> returns <code>MISS &rarr; HIT</code> with measurable latency drop; <code>GET /api/v1/bookings/me</code> always returns <code>BYPASS</code> and never leaks between two concurrent users.</td>
    </tr>
    <tr>
      <td><strong>5. Observability &amp; RED Dashboard</strong></td>
      <td>15</td>
      <td><code>X-Correlation-ID</code> echoes from gateway to backend logs; Prometheus scrapes internal <code>:8100/metrics</code>; Grafana shows RPS, p50/p95/p99, separate <code>429</code> vs <code>5xx</code>, and <code>v1</code> vs <code>v2</code> splits.</td>
    </tr>
    <tr>
      <td><strong>6. Canary Release &amp; Rollback Drill</strong></td>
      <td>15</td>
      <td><code>90:10</code> split sends ~10% traffic to <code>booking-v2</code>; injecting <code>500</code> errors into <code>v2</code> triggers rollback to <code>100:0</code> in seconds and restores route <code>5xx</code> to <code>0%</code>.</td>
    </tr>
  </tbody>
</table>

<h4>Adapting this capstone to LabFlow AI or your self-chosen project (requirements &amp; hints only)</h4>
<p>If you are applying this capstone to <strong>LabFlow AI</strong> (your Node.js room service + Spring Boot booking service + IoT telemetry + AI assistant) or one of the course variants from <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-0-8-bat-dau-tai-day">Lesson 0.8</a>, we intentionally do <strong>not</strong> hand you a copy-paste solution — follow these five design prompts to build your own defensible submission:</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Split AI &amp; IoT routes by cost and timeout</div><div class="lz-nsub">Hint: do not share the same read timeout or quota between fast lab lookups (<code>GET /labs</code>) and streaming LLM routes (<code>POST /ai/ask</code>); remember Cloudflare&#39;s ~100–125s <code>524</code> cutoff on <code>cuongthai.com</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Choose fail-closed for paid LLM endpoints</div><div class="lz-nsub">Hint: if Redis goes down, catalog reads can fail-open, whereas AI endpoints that burn per-token budget should fail-closed (or fall back to a tight local cap) so an outage never causes a surprise bill.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Isolate Free vs. Pro / Student vs. Lecturer tiers</div><div class="lz-nsub">Hint: map JWT claims or API-key consumers to separate quota tiers and verify your cache keys never mix responses across privilege levels.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Write your own 10-gate acceptance script</div><div class="lz-nsub">Hint: use the suite you wrote in Part 3 to hit your actual endpoints and commit a passing run log + Grafana screenshot into <code>docs/capstone-report.md</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Document trade-offs and rollback runbook</div><div class="lz-nsub">Hint: add a 1-page <code>RUNBOOK.md</code> explaining what breaks if Kong, Redis, or <code>booking-v2</code> fails — this single document turns your capstone repo into a standout internship interview talking point.</div></div></div>
</div>

<h3>How teams run this in production</h3>
<ul>
  <li><strong>Everything in Git with mandatory peer review:</strong> Production teams never click around a live Kong Manager GUI. Every route, upstream weight, and plugin lives in <code>kong.yml</code> inside Git, validated by CI (<code>deck file validate</code> + secret scanner) and reviewed by another engineer before merge.</li>
  <li><strong>Staging mirror + automated acceptance gate before production:</strong> Changes deploy to staging first, where an automated suite like the one in Part 3 verifies positive paths, negative auth/BOLA checks, and latency budgets before production rollout starts.</li>
  <li><strong>Zero Internet exposure for Admin &amp; Status APIs:</strong> Admin API (<code>8001</code>) is disabled (DB-less GitOps) or reachable only via loopback/SSH bastion/internal mTLS; Prometheus scrapes <code>:8100/metrics</code> strictly inside a private network.</li>
  <li><strong>Scoped, rotatable credentials per consumer:</strong> Every client (web, mobile, partner) gets its own consumer identity with short-lived JWTs or rotatable API keys and overlapping key windows during rotation so revoking one leaked key never breaks other clients.</li>
  <li><strong>Route- and version-level dashboards:</strong> On-call engineers alert on <code>5xx</code> burn rate and <code>p95</code> latency <em>per route and per version</em>, keeping <code>429</code> rate-limit spikes on a separate abuse panel so noisy clients do not wake up engineers with false system-down pages.</li>
  <li><strong>Pre-written canary rollback criteria:</strong> Before shifting even 5% traffic to <code>v2</code>, the release ticket states exact abort thresholds (e.g., <code>v2 5xx &gt; 2%</code> or <code>p95 &gt; 2&times; baseline</code> over 5 minutes) and the exact one-line rollback command.</li>
</ul>

<h3>What interviewers will ask</h3>
<ol>
  <li><strong>[Intern / Fresher] "Walk me through what happens to a <code>POST /api/v1/bookings</code> request from the browser to your Spring Boot service through your capstone gateway."</strong><br>
  <em>Model answer:</em> The request hits our Edge LB, lands on one of two stateless Kong nodes, gets a Correlation-ID, has any forged <code>X-User-*</code> headers stripped, passes RS256 JWT signature and <code>exp</code> verification (<code>401</code> if bad), checks the shared Redis rate limit (<code>429</code> + <code>Retry-After</code> if over quota, fail-closed if Redis is down), bypasses cache, routes via 90/10 canary weights to <code>booking-v1</code> or <code>v2</code> over a private network with an internal edge secret, and records sanitized logs + Prometheus metrics.<br>
  <em>Follow-up "why":</em> Why check JWT <em>before</em> rate limiting per consumer?<br>
  <em>Common mistake:</em> Putting response cache on <code>POST</code> or forgetting to mention stripping spoofed headers before trusting <code>X-User-Id</code>.</li>

  <li><strong>[1–2 years] "In your capstone, you run two Kong 3.9 OSS nodes with Redis rate limiting and <code>proxy-cache</code>. Why did your second <code>GET /rooms</code> request still show <code>MISS</code>, and how do you handle cache invalidation?"</strong><br>
  <em>Model answer:</em> Kong 3.9 OSS <code>proxy-cache</code> only supports <code>strategy: memory</code> (per-node RAM), so <code>gw-1</code> and <code>gw-2</code> each warm their own cache independently — unlike <code>rate-limiting</code> which uses shared <code>policy: redis</code>. For a slowly changing room catalog, short TTL (30–60s) with <code>Cache-Control</code> keeps staleness bounded across nodes; if strict instant invalidation across nodes is required, we either cache in shared Redis at the service/BFF layer or upgrade to a shared-store gateway cache.<br>
  <em>Follow-up "why":</em> Why not just force <code>proxy-cache</code> onto <code>GET /bookings/me</code> with <code>Vary: Authorization</code>?<br>
  <em>Common mistake:</em> Assuming Kong OSS <code>proxy-cache</code> uses Redis out of the box, or trying to cache private per-user routes at the shared gateway layer.</li>

  <li><strong>[1–2 years] "Your canary <code>booking-v2</code> gets 10% of traffic and starts throwing 50% HTTP 500 errors. Why might a team miss this for 20 minutes, and how does your capstone stop it?"</strong><br>
  <em>Model answer:</em> An aggregated route chart shows only <code>5%</code> overall 5xx (or <code>0.5%</code> at 1% canary), which looks like normal background noise. Our capstone labels metrics by target/version, evaluates <code>v2</code> error rate and <code>p95</code> independently against pre-defined thresholds (with a minimum sample size), and rolls back at the gateway in under a second by setting <code>v2</code> target weight to <code>0</code> without rebuilding containers — while keeping DB schema changes backward-compatible (Expand-and-Contract).<br>
  <em>Follow-up "why":</em> What happens to in-flight requests on <code>v2</code> the millisecond you flip weight to <code>0</code>?<br>
  <em>Common mistake:</em> Relying only on overall 5xx alerts, or forgetting that a destructive DB migration can break <code>v1</code> after rollback.</li>

  <li><strong>[3+ years] "Your capstone runs on Docker Compose today. What breaks first when traffic grows 20&times;, and how do you evolve it without rewriting your services?"</strong><br>
  <em>Model answer:</em> First, a single Redis instance becomes both a SPOF and a latency/hot-key bottleneck &rarr; move to Redis Primary+Replica with Sentinel/Cluster, short timeouts, and local lease/fallback policies. Second, manual Docker Compose reloads do not scale across dozens of nodes &rarr; move declarative config into Kubernetes + Kong Ingress / Gateway API (covered next in <a href="/courses/kubernetes">Kubernetes</a>) or Hybrid Mode control-plane/data-plane separation. Third, once internal service-to-service calls grow complex, add East–West resilience and automatic mTLS via a service mesh while keeping the API gateway strictly for North–South API management (see <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-9-1-phong-van">Lesson 9.1</a>).<br>
  <em>Follow-up "why":</em> When would you replace self-hosted Kong with AWS API Gateway or plain Nginx?<br>
  <em>Common mistake:</em> Jumping straight to "put everything on Istio and Kafka" without identifying the actual bottleneck (Redis SPOF, single VPS blast radius, manual reload).</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
  <ol>
  <li><strong>Write Part 1 and compare:</strong> run <code>node capstone/01-capstone-gateway-full-pipeline.mjs</code> with your Redis port. Calls 6 to 8 must return <code>429</code> on both nodes, and <code>GET /rooms</code> must show two <code>MISS</code>es and then two <code>HIT</code>s.</li>
  <li><strong>Write the canary gate of Part 2:</strong> run <code>node capstone/02-capstone-canary-dashboard-va-rollback.mjs</code>. Compare the error rate of the whole route (<code>5.0%</code>) with the rate of <code>v2</code> (<code>50.0%</code>). Then lower your p95 limit to 10 ms and check that a slow <code>v2</code> also triggers a rollback.</li>
  <li><strong>Break one gate on purpose:</strong> when your suite of Part 3 prints <code>10/10 PASS</code>, let the gateway accept <code>X-User-Role</code> from the client for a moment, or switch off the <code>X-Gateway-Secret</code> check in a backend. Gate <code>#03</code> or <code>#04</code> must turn red. Then put it back.</li>
  <li><strong>Build the Kong stack of section 4:</strong> fill the four frames (<code>docker-compose.yml</code>, <code>nginx-lb.conf</code>, <code>kong.yml</code>, <code>prometheus.yml</code>) for your project, add the services or small HTTP mocks, check with <code>deck file validate kong.yml</code>, run the commands of 4.3, and wrap up the course with the final exam in <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-9-3-quiz">Lesson 9.3 — Final Quiz</a>. You can also explore next steps on the <a href="/roadmap/backend">Backend Roadmap</a> and <a href="/roadmap/system-design">System Design Roadmap</a> (and upcoming courses like <a href="/courses/distributed-systems">Distributed Systems</a> and <a href="/courses/software-architecture">Software Architecture</a>).</li>
</ol>
  <p><strong>Done when:</strong> All three scripts exit cleanly with <code>0</code> errors, your Part 3 suite prints <code>10/10 PASS</code>, your intentional regression test in Step 3 fails the exact expected gate (<code>#03</code> or <code>#04</code>) before turning green again, and your <code>RUNBOOK.md</code> documents fail-open/fail-closed choices plus rollback steps for your chosen topic.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Declarative DB-less Mode</span><span class="v">Running Kong with <code>KONG_DATABASE=off</code> and a Git-versioned <code>kong.yml</code> (<code>_format_version: "3.0"</code>) loaded into memory so every node shares identical config.</span></div>
  <div class="kv"><span class="k">Acceptance Gate (Smoke Suite)</span><span class="v">An automated pre-/post-deploy test suite checking happy paths, negative security cases (<code>401</code>/<code>403</code>/<code>429</code>), and fault drills before declaring a release live.</span></div>
  <div class="kv"><span class="k">BOLA (Broken Object Level AuthZ)</span><span class="v">OWASP API1:2023 vulnerability where an authenticated user accesses another user&#39;s record (<code>/bookings/bk-202</code>); blocked at the backend using verified gateway identity.</span></div>
  <div class="kv"><span class="k">Fail-Open vs. Fail-Closed</span><span class="v">What rate limiting does when Redis fails: <code>fault_tolerant: true</code> lets traffic pass (availability first) while <code>false</code> returns HTTP <code>500</code> (budget/safety first).</span></div>
  <div class="kv"><span class="k">Per-Node Memory Cache</span><span class="v">Kong 3.9 OSS <code>proxy-cache</code> (<code>strategy: memory</code>) stores cached responses inside each node&#39;s RAM independently; shared Redis gateway caching requires a commercial plugin.</span></div>
  <div class="kv"><span class="k">RED Dashboard</span><span class="v">Rate (RPS), Errors (<code>5xx</code> separated from <code>429</code>), and Duration (p50/p95/p99) measured per route and per target version.</span></div>
  <div class="kv"><span class="k">Weighted Canary (OSS)</span><span class="v">Splitting traffic (e.g., <code>90:10</code>) via target <code>weight</code> inside a Kong upstream, rolling back instantly by setting the canary weight to <code>0</code>.</span></div>
  <div class="kv"><span class="k">Blast Radius</span><span class="v">The maximum slice of users or routes impacted when one bad config, canary build, or Redis failure occurs.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>A production-grade API gateway is not six separate plugins — it is one coordinated pipeline where header sanitization, RS256 JWT validation, shared Redis rate limiting, selective caching, telemetry, and weighted canary releases reinforce each other without leaking data or blocking healthy traffic.</li>
  <li>Always configure <code>proxy-cache</code> and <code>fault_tolerant</code> <strong>per route</strong>: cache public reads (<code>GET /rooms</code>) with fail-open availability, and keep personal/mutating endpoints (<code>/bookings*</code>) on <code>BYPASS</code> with fail-closed protection.</li>
  <li>On <code>kong:3.9</code> OSS, combine <code>policy: redis</code> for clustered rate limiting with <code>strategy: memory</code> for read-heavy catalog caching, and implement canary releases via upstream target <code>weight</code> (<code>90:10 &rarr; 100:0</code> rollback in milliseconds).</li>
  <li>Never judge a canary release from an aggregated route error chart alone: label Prometheus metrics by route and version so a <code>50%</code> broken <code>v2</code> at 10% weight triggers an automatic rollback immediately.</li>
  <li>Lock down the network boundary: zero public host ports for backend containers, Admin API restricted to <code>127.0.0.1:8001</code>, Status API <code>:8100</code> private-only, and zero raw <code>Authorization</code> tokens in access logs.</li>
  <li>Prove readiness with an automated acceptance suite that tests <code>401</code>/<code>403</code>/<code>429</code>, direct bypass denial, Redis outage recovery, and canary rollback — never rely on a green build alone.</li>
</ul>

<a class="link-card" href="https://developer.konghq.com/gateway/" target="_blank" rel="noopener">
  <span class="lc-ico">🦍</span>
  <span class="lc-body"><span class="lc-title">Kong Gateway Official Documentation</span><span class="lc-sub">Reference for services, routes, upstreams, health checks, and plugin execution order (note OSS kong:3.9 vs. newer commercial releases).</span></span>
</a>
<a class="link-card" href="https://developer.konghq.com/gateway/db-less-mode/" target="_blank" rel="noopener">
  <span class="lc-ico">📄</span>
  <span class="lc-body"><span class="lc-title">Kong DB-less and Declarative Configuration</span><span class="lc-sub">How KONG_DATABASE=off, _format_version: "3.0", and GitOps reloads work in production.</span></span>
</a>
<a class="link-card" href="https://developer.konghq.com/plugins/rate-limiting/" target="_blank" rel="noopener">
  <span class="lc-ico">🚦</span>
  <span class="lc-body"><span class="lc-title">Kong Rate Limiting Plugin Reference</span><span class="lc-sub">Exact behavior of policy: redis, fault_tolerant, limit_by, and standard RateLimit response headers.</span></span>
</a>
<a class="link-card" href="https://developer.konghq.com/deck/" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">decK — Declarative Configuration CLI for Kong</span><span class="lc-sub">Validate, diff, and sync kong.yml safely inside CI/CD pipelines before touching production.</span></span>
</a>
<a class="link-card" href="https://api-security.owasp.org/editions/2023/en/0x11-t10" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">OWASP API Security Top 10 (2023)</span><span class="lc-sub">Covers BOLA (API1), Broken Auth (API2), Unrestricted Resource Consumption (API4), and Security Misconfiguration (API8).</span></span>
</a>
<a class="link-card" href="https://datatracker.ietf.org/doc/html/rfc6585" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">RFC 6585 — HTTP 429 Too Many Requests</span><span class="lc-sub">The official HTTP specification for rate-limit status codes and the Retry-After header.</span></span>
</a>
<a class="link-card" href="https://engineering.fb.com/2021/10/05/networking-traffic/outage-details/" target="_blank" rel="noopener">
  <span class="lc-ico">🔥</span>
  <span class="lc-body"><span class="lc-title">Meta Engineering — More Details About the Oct 4, 2021 Outage</span><span class="lc-sub">Official postmortem showing how one unchecked configuration change and a faulty audit tool cascaded globally.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 9 · Bài 9.2 · Dự án cuối khoá</span>
<h2>Dự án cuối — Gateway chuẩn production cho ứng dụng đặt lịch</h2>
<p class="lead">Suốt từ Chương 0 đến Chương 8, bạn đã học từng mảnh ghép của API Gateway (cổng vào API) một cách riêng lẻ: chia đường, kiểm JWT (vé xác thực có chữ ký số), giới hạn lượt gọi bằng Redis, cache phản hồi, đo chỉ số Prometheus, phát hành canary (thử nhỏ giọt) và khoá chặt Admin API (cổng quản trị). Ngoài đời thật, sáu mảnh ghép này không bao giờ đứng tách rời — chúng cùng chạy trên ĐÚNG MỘT HTTP request. Ở bài dự án cuối (capstone) này, bạn ghép trọn cả sáu trụ cột vào một cổng vào chuẩn production (môi trường vận hành thật) cho ứng dụng đặt lịch nhiều service (Node.js danh mục phòng + Spring Boot đặt lịch bản v1/v2), chạy bộ nghiệm thu tự động 10 cổng kiểm trên cụm Node.js + Redis 8.2.2 thật, và đóng gói trọn bộ cấu hình khai báo <code>kong:3.9</code> bằng Docker Compose để đưa thẳng vào đồ án hoặc buổi phỏng vấn thực tập.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/api-design/learn?lessonSlug=api-12-7-trien-khai">API Design 12.7 (Checklist triển khai: cấu hình, readiness, tắt êm, log, smoke test)</a>, <a href="/courses/authentication/learn?lessonSlug=auth-4-7-lab-kiem-jwt">Authentication Lab 4 (Bộ xác minh JWT của LabFlow ID)</a>, <a href="/courses/redis/learn?lessonSlug=rd-3-5-gioi-han-tan-suat">Redis 3.5 (Giới hạn tần suất, bốn cách)</a>, <a href="/courses/api-design/learn?lessonSlug=api-9-1-cache">API Design 9.1 (Cache HTTP cho API: Cache-Control, ETag và 304)</a> và <a href="/courses/observability-monitoring/learn?lessonSlug=obs-lab-8">Observability Lab 8 (Kiểm sức khoẻ LabFlow: 4 probe, smoke test)</a>: bạn đã nắm rõ toán kiểm JWT ở từng ứng dụng, bộ đếm Redis cơ bản, header cache HTTP và probe sức khoẻ. Bài dự án cuối này <strong>không</strong> giảng lại phần nền đó — mà tập trung trọn vẹn vào việc <strong>ghép đủ 6 trụ cột trên tầng gateway sao cho không đá nhau, viết kiểm thử phủ định bảo mật, diễn tập sự cố thật và chứng minh tiêu chí "Đạt khi"</strong>.</p></div>

<h3>1. Toàn cảnh kiến trúc Capstone: mở cửa sảnh lễ tân ứng dụng đặt lịch đón khách thật</h3>
<p>Hãy hình dung ngày khai trương một toà nhà văn phòng có nhiều công ty bên trong. Có máy quét thẻ để ở kho tầng hầm, cửa xoay đếm người để ở góc trái và bảng thông báo để ở góc phải KHÔNG có nghĩa là toà nhà đã sẵn sàng đón khách. Chuẩn production nghĩa là bạn nối toàn bộ các trạm ở sảnh lễ tân theo đúng thứ tự: hai nhân viên lễ tân đứng trực song song sau cửa chính (một người nghỉ không làm khoá cả toà nhà), dùng chung một cuốn sổ đếm khách (Redis) để khách không thể đổi quầy nhằm lách hạn mức, dán tờ thông báo công khai ở quầy (cache) nhưng TUYỆT ĐỐI không dán nhầm hồ sơ cá nhân lên đó, treo bảng đồng hồ điện tử đo thời gian chờ theo từng tầng (Prometheus + Grafana), và khi đổi ca sang nhân viên mới (canary) phải có nút gọi nhân viên cũ quay lại trong chưa tới một giây nếu có lỗi.</p>
<p>Ứng dụng đặt lịch trong bài capstone này nối tiếp mạch dự án xuyên suốt của cả khoá (từ <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-0-8-bat-dau-tai-day">Bài 0.8</a> tới <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-8-3-bao-mat-admin">Bài 8.3</a>): gồm <strong>Rooms Service</strong> (Node.js) trả danh mục phòng lab công khai, <strong>Booking Service</strong> (Spring Boot) chạy bản ổn định <code>v1</code> song song bản thử nghiệm canary <code>v2</code> cho các thao tác đặt lịch cần đăng nhập, và <strong>Notification Service</strong> chạy nội bộ phía sau mạng riêng. Mọi client bên ngoài — web, app điện thoại hay đối tác — chỉ đi qua duy nhất một tầng gateway đã gia cố.</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">1. Edge LB / TLS</span><span class="lz-v">Bộ cân bằng tải biên (Load Balancer) chia lưu lượng HTTP/HTTPS đều cho 2 node gateway không trạng thái (<code>kong-1</code>, <code>kong-2</code>) để cổng không thành điểm chết duy nhất (Single Point of Failure).</span></div>
  <div class="lz-layer"><span class="lz-k">2. Gateway gia cố</span><span class="lz-v"><code>kong:3.9.5</code> chạy chế độ DB-less không cơ sở dữ liệu (<code>_format_version: "3.0"</code>), hệ tệp chỉ đọc (<code>read_only: true</code>), Admin API khoá chặt <code>127.0.0.1:8001</code>, Status API <code>:8100</code> chỉ mở nội bộ.</span></div>
  <div class="lz-layer"><span class="lz-k">3. Bảo mật &amp; Danh tính</span><span class="lz-v">Kiểm chữ ký RS256 và hạn dùng JWT tại cổng (<code>claims_to_verify: [exp]</code>, tắt truyền token qua URL), gột sạch header <code>X-User-*</code> giả mạo từ khách rồi mới truyền danh tính thật cùng mã bí mật nội bộ xuống service.</span></div>
  <div class="lz-layer"><span class="lz-k">4. Bảo vệ &amp; Tăng tốc</span><span class="lz-v">Giới hạn lượt gọi (rate limiting) tập trung bằng Redis theo từng người dùng, tách chế độ chịu lỗi theo tuyến (mở cửa khi đọc danh mục, đóng cửa khi ghi đặt lịch) + cache trong RAM CHỈ bật cho <code>GET /rooms</code> công khai.</span></div>
  <div class="lz-layer"><span class="lz-k">5. Phát hành &amp; Quan sát</span><span class="lz-v">Chia lưu lượng canary theo trọng số <code>90:10</code> trên bản mã nguồn mở (OSS), kiểm tra sức khoẻ chủ động/thụ động (active/passive health check), log JSON sạch (0 lộ JWT), Correlation-ID (mã gắn liền dấu vết) và Prometheus <code>/metrics</code> nuôi Grafana RED Dashboard.</span></div>
  <div class="lz-layer"><span class="lz-k">6. Backend mạng riêng</span><span class="lz-v"><code>rooms-service</code> (Node.js) và <code>booking-v1</code>/<code>booking-v2</code> (Spring Boot) nằm trong mạng nội bộ không mở bất kỳ cổng <code>ports:</code> nào ra máy chủ, tự kiểm tra quyền sở hữu đối tượng BOLA (trả <code>403</code>).</span></div>
</div>

<table>
  <thead>
    <tr>
      <th>Trụ cột</th>
      <th>Vai trò trong ứng dụng đặt lịch</th>
      <th>Cách làm bằng Kong 3.9 OSS</th>
      <th>Ôn lại ở bài</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>1. Kong DB-less &amp; Gia cố</strong></td>
      <td>Cấu hình nằm trong Git có người review, 2 node gateway, không hở Admin API hay gọi vòng backend</td>
      <td><code>KONG_DATABASE=off</code>, <code>kong.yml</code> v3.0, <code>127.0.0.1:8001</code>, mạng Docker <code>internal: true</code></td>
      <td><a href="/courses/api-gateway/learn?lessonSlug=api-gateway-1-3-khai-bao">1.3</a>, <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-8-1-diem-chet">8.1</a>, <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-8-3-bao-mat-admin">8.3</a></td>
    </tr>
    <tr>
      <td><strong>2. Kiểm JWT tại cổng</strong></td>
      <td>Kiểm chữ ký RS256 và hạn dùng một lần; chặn vé hỏng trước khi chạm tới service</td>
      <td>Plugin <code>jwt</code> + <code>request-transformer</code> xoá sạch header giả từ khách</td>
      <td><a href="/courses/api-gateway/learn?lessonSlug=api-gateway-2-2-jwt">2.2</a>, <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-2-4-acl-mtls">2.4</a></td>
    </tr>
    <tr>
      <td><strong>3. Rate Limit Redis</strong></td>
      <td>Đếm chung hạn mức trên cả 2 node gateway (theo <code>sub</code> qua Lua hoặc theo consumer/<code>iss</code> trên Kong OSS); trả chuẩn RFC 6585 <code>429</code></td>
      <td><code>rate-limiting</code> với <code>policy: redis</code>, chỉnh <code>fault_tolerant</code> riêng từng tuyến</td>
      <td><a href="/courses/api-gateway/learn?lessonSlug=api-gateway-3-2-redis-cum">3.2</a>, <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-3-3-quota-goi">3.3</a></td>
    </tr>
    <tr>
      <td><strong>4. Cache chọn lọc</strong></td>
      <td>Đỡ tải đọc danh mục phòng lặp lại nhưng TUYỆT ĐỐI không cache lịch đặt cá nhân</td>
      <td><code>proxy-cache</code> (<code>strategy: memory</code>, <code>cache_control: true</code>) CHỈ gắn trên <code>GET /rooms</code></td>
      <td><a href="/courses/api-gateway/learn?lessonSlug=api-gateway-4-2-cache">4.2</a></td>
    </tr>
    <tr>
      <td><strong>5. RED Dashboard</strong></td>
      <td>Theo dõi lưu lượng (RPS), độ trễ p50/p95/p99, tách <code>429</code> khỏi <code>5xx</code> và tách <code>v1</code> với <code>v2</code></td>
      <td><code>prometheus</code> + <code>correlation-id</code> + <code>file-log</code> cho Prometheus cào sang Grafana</td>
      <td><a href="/courses/api-gateway/learn?lessonSlug=api-gateway-5-1-log">5.1</a>, <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-5-2-metrics">5.2</a></td>
    </tr>
    <tr>
      <td><strong>6. Canary &amp; Quay lui</strong></td>
      <td>Chuyển 10% lượt đặt lịch sang <code>v2</code>; tự quay về <code>100/0</code> nếu tỉ lệ <code>5xx</code> của <code>v2</code> vọt ngưỡng</td>
      <td>Trọng số <code>weight: 90</code> / <code>weight: 10</code> trong <code>upstreams</code> (bản OSS; plugin <code>canary</code> là trả phí)</td>
      <td><a href="/courses/api-gateway/learn?lessonSlug=api-gateway-6-2-canary">6.2</a></td>
    </tr>
  </tbody>
</table>

<div class="note-ct"><p><strong>Vì sao danh sách kiểm này sống còn — bài học từ <code>cuongthai.com</code>:</strong> Trên <code>cuongthai.com</code> (chạy <code>Cloudflare &rarr; nginx &rarr; Docker Compose</code> trên một VPS 6 GB RAM), các sự cố thật đã đúc kết đúng những chốt chặn có trong bài capstone này: ngày <strong>02/07/2026</strong>, một bản build dựng dở lên production bị thiếu route <code>/api/v1/gifs</code> gây lỗi <code>404</code>, từ đó hệ thống mới thêm bước smoke-test (kiểm thử khói) ngay sau deploy; ngày <strong>18/08/2026</strong>, dựng nhầm Dockerfile (nền Alpine/musl cho engine Prisma bản glibc) vẫn build xanh và tráo container xanh nhưng làm API chết <code>502</code> khoảng bảy phút; còn Cloudflare sẽ cắt mọi request chờ quá khoảng 100–125 giây bằng lỗi <code>524</code>. Một lượt build Docker báo xanh không bao giờ chứng minh cổng vào đã sẵn sàng production — chỉ có bộ kiểm nghiệm thu đầu-cuối (kèm kiểm thử phủ định và diễn tập sự cố) mới làm được điều đó.</p></div>

<h3>2. Ghép 6 trụ cột trên cùng một đường đi request — và thứ tự không được đảo ngược</h3>
<p>Phần lớn sự cố gateway ngoài thực tế không đến từ việc một plugin bị hỏng, mà đến từ việc <strong>hai plugin đứng cạnh nhau bị xung đột</strong>. Nếu bạn bật response cache (bộ đệm phản hồi) lên tuyến có dữ liệu cá nhân thì sao? Lịch đặt phòng của sinh viên A sẽ rơi sang màn hình của sinh viên B. Nếu bạn đặt cùng một chế độ chịu lỗi Redis cho mọi tuyến thì sao? Đặt tất cả là đóng cửa (fail-closed) thì mỗi lần Redis khởi động lại, ngay cả trang xem danh mục phòng cũng sập theo; còn đặt tất cả là mở cửa (fail-open) thì khi kẻ xấu làm sập Redis, tuyến đặt lịch nặng tải bị bỏ trống không còn hàng rào bảo vệ.</p>
<p>Hãy giữ chặt dây chuyền 7 trạm dưới đây từ trái sang phải. Mỗi trạm chỉ làm đúng một việc và có hành xử rõ ràng khi gặp lỗi:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1. Gắn thẻ &amp; Gột</span><span class="lz-t">Correlation + Xoá giả</span><span class="lz-d">Gắn <code>X-Correlation-ID</code> và lập tức xoá mọi header <code>X-User-Id</code> / <code>X-User-Role</code> / <code>X-Gateway-Secret</code> do khách cố tình gửi kèm.</span></div>
  <div class="lz-step"><span class="lz-k">2. Khớp tuyến</span><span class="lz-t">Phân loại đường đi</span><span class="lz-d">Tách bạch tuyến đọc công khai (<code>GET /api/v1/rooms</code>), tuyến đặt lịch cần vé (<code>/api/v1/bookings*</code>), và chặn đường nội bộ (<code>/metrics</code> &rarr; <code>404</code>).</span></div>
  <div class="lz-step"><span class="lz-k">3. Kiểm vé</span><span class="lz-t">Xác minh JWT RS256</span><span class="lz-d">Kiểm chữ ký, hạn <code>exp</code>, <code>iss</code>, <code>aud</code>. Vé hỏng trả ngay <code>401</code> trước khi tốn lượt đếm Redis hay chạm luồng của service phía sau.</span></div>
  <div class="lz-step"><span class="lz-k">4. Đếm lượt</span><span class="lz-t">Redis Lua nguyên tử</span><span class="lz-d">Đếm chung trên mọi node gateway theo đồng hồ Redis. Vượt trần &rarr; <code>429</code> + <code>Retry-After</code>. Redis sập &rarr; fail-open ở <code>/rooms</code>, fail-closed ở <code>/bookings</code>.</span></div>
  <div class="lz-step"><span class="lz-k">5. Cache / Canary</span><span class="lz-t">Trả nhanh hoặc chia tải</span><span class="lz-d"><code>GET /rooms</code> kiểm RAM cache từng node (<code>HIT</code>/<code>MISS</code>). <code>/bookings</code> luôn ép <code>BYPASS</code> và chia tải theo trọng số (<code>90:10</code>).</span></div>
  <div class="lz-step"><span class="lz-k">6. BOLA Backend</span><span class="lz-t">Kiểm quyền sở hữu</span><span class="lz-d">Service phía sau kiểm <code>X-Gateway-Secret</code> (chặn gọi vòng bằng <code>403</code>) và đối chiếu chủ đơn đặt lịch (chặn BOLA bằng <code>403</code>).</span></div>
  <div class="lz-step"><span class="lz-k">7. Quan sát</span><span class="lz-t">Log sạch &amp; Đếm chỉ số</span><span class="lz-d">Ghi access log có cấu trúc nhưng ẩn hoàn toàn chuỗi <code>Authorization</code>, cập nhật bộ đếm Prometheus và histogram độ trễ tách theo <code>route</code> và <code>version</code>.</span></div>
</div>

<h4>Bảng chính sách chuẩn production theo từng tuyến API đặt lịch</h4>
<table>
  <thead>
    <tr>
      <th>Tuyến API / Cổng</th>
      <th>Xác thực &amp; Phân quyền</th>
      <th>Rate Limit Redis &amp; Khi Redis sập</th>
      <th>Cache phản hồi</th>
      <th>Phát hành &amp; Phơi nhiễm mạng</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>GET /api/v1/rooms</code></td>
      <td>Đọc công khai</td>
      <td>Theo IP (nới lỏng), <code>fault_tolerant: true</code> (mở cửa)</td>
      <td><strong>BẬT</strong> (<code>memory</code>, TTL 30 giây, <code>Vary: Accept-Language</code>)</td>
      <td>Cổng proxy <code>:8000</code>, trỏ <code>rooms-service</code></td>
    </tr>
    <tr>
      <td><code>GET /api/v1/bookings/me</code></td>
      <td>JWT RS256 tại cổng</td>
      <td>Theo <code>sub</code> (script Lua bạn viết ở Phần 1) / theo consumer Kong (<code>iss</code>) trên OSS, <code>fault_tolerant: false</code> (đóng cửa)</td>
      <td><strong>TẮT</strong> (<code>BYPASS</code>, <code>private, no-store</code>)</td>
      <td>Cổng proxy <code>:8000</code>, <code>booking-upstream</code></td>
    </tr>
    <tr>
      <td><code>GET /api/v1/bookings/:id</code></td>
      <td>JWT RS256 + kiểm BOLA ở backend (<code>403</code>)</td>
      <td>Theo <code>sub</code> (script Lua bạn viết ở Phần 1) / theo consumer Kong (<code>iss</code>) trên OSS, <code>fault_tolerant: false</code></td>
      <td><strong>TẮT</strong> (không bao giờ cache dữ liệu riêng tư)</td>
      <td>Cổng proxy <code>:8000</code>, gột sạch <code>X-User-*</code> giả</td>
    </tr>
    <tr>
      <td><code>POST /api/v1/bookings</code></td>
      <td>JWT RS256 tại cổng</td>
      <td>Siết chặt theo <code>sub</code> hoặc consumer (cần Lua/<code>post-function</code> nếu dùng chung IdP <code>iss</code>), <code>fault_tolerant: false</code></td>
      <td><strong>TẮT</strong> (thao tác ghi làm đổi dữ liệu)</td>
      <td>Canary <code>90:10</code> (<code>v1</code>/<code>v2</code>) + cửa kiểm quay lui</td>
    </tr>
    <tr>
      <td><code>/status/ready</code> &amp; <code>/metrics</code></td>
      <td>Chỉ Prometheus nội bộ cào</td>
      <td>Miễn trừ (mạng nội bộ)</td>
      <td>TẮT</td>
      <td>Cổng Status <code>:8100</code> nội bộ (trả <code>404</code> trên <code>:8000</code>)</td>
    </tr>
    <tr>
      <td>Admin API (<code>/config</code>)</td>
      <td>Chỉ Loopback / SSH / token CI</td>
      <td>Chỉ vận hành nội bộ</td>
      <td>TẮT</td>
      <td>Chỉ <code>127.0.0.1:8001</code> — CẤM mở ra Internet</td>
    </tr>
  </tbody>
</table>

<div class="pitfall co-tieu-de"><p><strong>Bẫy 1 — Bật <code>proxy-cache</code> ở cấp toàn cục (global) hoặc dùng chung một cấu hình <code>fault_tolerant</code> cho mọi tuyến.</strong> Gắn <code>proxy-cache</code> ở cấp toàn cục thay vì gắn riêng cho từng route khiến chỉ cần một backend quên trả <code>Cache-Control: private, no-store</code> là dữ liệu cá nhân bị lưu vào bộ đệm chung ngay lập tức. Tương tự, để <code>fault_tolerant: true</code> cho tuyến đặt lịch hoặc gọi AI trả phí sẽ mở toang cửa khi Redis gặp trục trặc; ngược lại để <code>fault_tolerant: false</code> cho tuyến xem phòng công khai sẽ kéo sập trang chủ một cách oan uổng mỗi lần Redis khởi động lại. Luôn cấu hình cache và chính sách chịu lỗi <em>riêng theo từng route</em>.</p></div>

<h3>3. Thực hành lớp 1: tự viết gateway Capstone bằng Node.js và kiểm với Redis thật</h3>
<p>Trước khi tới Docker Compose, hãy dựng đúng sáu trụ cột đó bằng Node.js thuần. Bạn viết ba tệp nhỏ trong thư mục <code>capstone/</code>. Bài này đưa yêu cầu, gợi ý và kết quả tham khảo, không đưa mã hoàn chỉnh, vì gateway này là cửa trước của chính dự án bạn.</p>
<p>Các khối nền tối là <strong>kết quả tham khảo</strong> từ một lần chạy thật trước đó (macOS arm64, Node v26.8.1, Redis 8.2.2). Số mili-giây của bạn sẽ khác. Mã trạng thái, số lượt chạm backend và trạng thái cache thì phải giống.</p>
<p>Bật Redis bằng <code>docker run --rm -p 127.0.0.1:6379:6379 redis:7-alpine</code> và cài một lần <code>npm i ioredis</code>. Phần 2 chỉ cần Node.js. Phần 3 có tắt và bật lại Redis; dùng <code>docker stop</code> và <code>docker start</code> cho việc đó.</p>

<h4>Phần 1 — Hai node gateway, một Redis, JWT RS256 và cache riêng từng node</h4>
<ul>
  <li>Thiếu token hoặc token hết hạn trả <code>401</code>, và backend đặt lịch không bị gọi (<code>bookingHits=0</code>).</li>
  <li>Header giả <code>X-User-Role: admin</code> không bao giờ tới được backend. Đọc đơn của sinh viên khác trả <code>403</code>.</li>
  <li>Hai node dùng chung một hạn mức 5 lượt mỗi 60 giây. Lượt 6 tới 8 nhận <code>429</code> kèm <code>Retry-After</code>.</li>
  <li><code>GET /rooms</code> đi theo thứ tự <code>MISS, MISS, HIT, HIT</code> vì mỗi node có bộ nhớ riêng. <code>GET /bookings/me</code> luôn là <code>BYPASS</code>.</li>
</ul>
<details><summary><strong>Gợi ý nấc 1/3 — hướng nghĩ</strong></summary>
<ul>
  <li>Vẽ đường đi của một request <code>POST /bookings</code>. Token hỏng thì nó phải dừng ở trạm nào? Vì sao phải dừng trước bước đếm hạn mức?</li>
  <li>Hai node cùng đếm một lúc. Nếu mỗi node đọc số, cộng một rồi ghi lại thì hỏng ở đâu?</li>
  <li>Xoá các header xấu khỏi request, hay bắt đầu từ danh sách rỗng rồi chỉ thêm thứ bạn tin: cách nào an toàn hơn?</li>
</ul>
</details>

<details><summary><strong>Gợi ý nấc 2/3 — API cần dùng và bài cần ôn</strong></summary>
<p>Dùng <code>redis.eval</code> với <code>TIME</code>, <code>INCR</code> và <code>EXPIRE</code>; <code>crypto.verify</code> hoặc <code>crypto.createVerify</code>; một <code>Map</code> có thời điểm hết hạn. Ôn <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-2-2-jwt">Bài 2.2</a> về JWT, <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-3-2-redis-cum">Bài 3.2</a> về bộ đếm dùng chung và <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-4-2-cache">Bài 4.2</a> về cache.</p>
</details>

<details><summary><strong>Gợi ý nấc 3/3 — khung mã có TODO</strong></summary>
<p>Khung chạy lên được, nhưng các phần đánh dấu còn trống.</p>
<pre><code class="language-javascript"><span class="tok-comment">// capstone/01-capstone-gateway-full-pipeline.mjs — khung</span>
import http from 'node:http';
import crypto from 'node:crypto';
import Redis from 'ioredis';

const INTERNAL_SECRET = process.env.GATEWAY_EDGE_SECRET;
const redis = new Redis({ port: Number(process.env.REDIS_PORT ?? 6379), enableOfflineQueue: false });

<span class="tok-comment">// TODO 1: đếm trong Redis bằng một script nguyên tử. Trả { allowed, remaining, resetIn }.</span>
<span class="tok-comment">//   Dùng đồng hồ của ai để hai node cùng thống nhất một cửa sổ?</span>
<span class="tok-comment">//   Key hết hạn khi nào, và chuyện gì xảy ra nếu tiến trình dừng giữa INCR và EXPIRE?</span>
async function takeToken(sub, limit, windowSec) {
  throw new Error('TODO 1: takeToken');
}

<span class="tok-comment">// TODO 2: kiểm chữ ký RS256 trước, rồi exp, iss và aud. Không bao giờ tin trường alg của token.</span>
function verifyJwt(authorization) {
  throw new Error('TODO 2: verifyJwt');
}

<span class="tok-comment">// TODO 3: dựng header gửi cho backend từ một object rỗng.</span>
<span class="tok-comment">//   Header nào khách không bao giờ được tự đặt? Header nào chứng minh lời gọi đi qua gateway?</span>
function cleanHeaders(req, corrId, nodeName, user) {
  throw new Error('TODO 3: cleanHeaders');
}

function createGatewayNode(nodeName, roomsCache) {
  return http.createServer(async (req, res) =&gt; {
    <span class="tok-comment">// TODO 4: /metrics từ bên ngoài: 404</span>
    <span class="tok-comment">// TODO 5: GET /api/v1/rooms: tìm trong roomsCache (30 giây), chỉ lưu phản hồi 200 công khai, đặt X-Cache-Status</span>
    <span class="tok-comment">// TODO 6: /api/v1/bookings: kiểm token, rồi hạn mức (5 lượt mỗi 60 giây), rồi mới tới backend. Không cache</span>
    <span class="tok-comment">// TODO 7: Redis tắt: tuyến nào vẫn mở, tuyến nào đóng?</span>
    res.writeHead(501).end('TODO 4-7 ' + nodeName);
  });
}

createGatewayNode('gw-1', new Map()).listen(21411, '127.0.0.1');
createGatewayNode('gw-2', new Map()).listen(21412, '127.0.0.1');
<span class="tok-comment">// TODO 8: bộ cân bằng tải vòng tròn ở 21410, hai backend nhỏ có đếm lượt gọi, rồi các lời gọi của ba pha</span></code></pre>
</details>

<pre><code class="language-bash">node capstone/01-capstone-gateway-full-pipeline.mjs</code></pre>

<p><strong>Kết quả tham khảo:</strong></p>
<div class="out">=== DEMO 1: CAPSTONE FULL PIPELINE (v26.8.1, Redis port 21419) ===

--- Pha 1: JWT RS256 + chong gia mao X-User-Role + BOLA 403 ---
1) Khong JWT           -&gt; HTTP 401 | body={"error":"MISSING_JWT"} | bookingHits=0
2) JWT het han         -&gt; HTTP 401 | body={"error":"INVALID_JWT","reason":"EXPIRED"} | bookingHits=0
3) Gia mao admin (BOLA)-&gt; HTTP 403 | body={"error":"FORBIDDEN_BOLA","owner":"sv-linh","caller":"sv-khanh","callerRole":"student"}
4) Dung chu don bk-101 -&gt; HTTP 200 | gw=gw-2 | rem=3

--- Pha 2: Redis Rate Limit nguyen tu tren 2 node GW (han muc 5 req/60s cho sv-khanh) ---
   req#3 qua gw-1 -&gt; HTTP 201 | rem=2 | retry-after=-
   req#4 qua gw-2 -&gt; HTTP 201 | rem=1 | retry-after=-
   req#5 qua gw-1 -&gt; HTTP 201 | rem=0 | retry-after=-
   req#6 qua gw-2 -&gt; HTTP 429 | rem=0 | retry-after=37
   req#7 qua gw-1 -&gt; HTTP 429 | rem=0 | retry-after=37
   req#8 qua gw-2 -&gt; HTTP 429 | rem=0 | retry-after=37

--- Pha 3: Response Cache chon loc (/rooms HIT vs /bookings/me BYPASS) ---
   GET /rooms #1 (gw-1) -&gt; HTTP 200 | cache=MISS | latency=27.03ms | roomsHits=1
   GET /rooms #2 (gw-2) -&gt; HTTP 200 | cache=MISS | latency=25.90ms | roomsHits=2
   GET /rooms #3 (gw-1) -&gt; HTTP 200 | cache=HIT | latency=0.07ms | roomsHits=2
   GET /rooms #4 (gw-2) -&gt; HTTP 200 | cache=HIT | latency=0.05ms | roomsHits=2
   GET /bookings/me (sv-linh) -&gt; HTTP 200 | cache=BYPASS | owner=sv-linh | ids=bk-202</div>

<p>Cách đọc:</p>
<ul>
  <li><strong>Pha 1:</strong> Cả request thiếu JWT lẫn JWT đã hết hạn đều dừng ngay tại cửa với mã <code>401</code> và <code>bookingHits=0</code> — service đặt lịch Spring Boot phía sau không tốn một mili-giây CPU nào. Khi <code>sv-khanh</code> dùng JWT hợp lệ của mình nhưng cố tình chèn header giả <code>x-user-role: admin</code> và <code>x-user-id: sv-linh</code> để xem trộm đơn <code>bk-202</code>, gateway đã xoá sạch header giả và ghi đè vai trò thật (<code>callerRole:"student"</code>), giúp backend chặn gọn đòn tấn công BOLA (truy cập trái phép tài nguyên người khác) bằng mã <code>403 FORBIDDEN_BOLA</code>.</li>
  <li><strong>Pha 2:</strong> Request đi luân phiên qua <code>gw-1</code> và <code>gw-2</code>, nhưng bộ đếm Redis Lua dùng chung vẫn trừ đều đặn (<code>3 &rarr; 2 &rarr; 1 &rarr; 0</code>) và chặn đồng bộ các lượt #6, #7, #8 trên cả hai node bằng mã <code>429</code> chuẩn RFC 6585 kèm <code>retry-after=37</code>.</li>
  <li><strong>Pha 3:</strong> Nhìn dấu vết cực kỳ đặc trưng của cache trên nhiều node Kong OSS! Lượt #1 rơi vào <code>gw-1</code> báo <code>MISS</code> (<code>27.03ms</code>, <code>roomsHits=1</code>). Lượt #2 rơi vào <code>gw-2</code> vẫn báo <code>MISS</code> (<code>25.90ms</code>, <code>roomsHits=2</code>) vì <code>gw-2</code> phải tự làm ấm vùng RAM riêng của nó (y hệt <code>strategy: memory</code> của Kong 3.9 OSS). Từ lượt #3 và #4 trở đi, cả hai node đều trả <code>HIT</code> chỉ trong <strong>0.07ms và 0.05ms</strong> mà không chạm thêm lần nào vào backend. Trong khi đó, tuyến riêng tư <code>GET /bookings/me</code> luôn giữ <code>BYPASS</code> và trả đúng đơn <code>bk-202</code> của riêng <code>sv-linh</code>.</li>
</ul>

<h4>Phần 2 — Canary 90/10, chỉ số đo và cửa kiểm tự động quay lui</h4>
<ul>
  <li>40 lượt gọi chia đúng 36 và 4.</li>
  <li>Khi một nửa số lượt của <code>v2</code> bị lỗi, cửa kiểm báo <code>ROLLBACK_NOW</code>, dù cả tuyến chỉ hiện <code>5.0%</code>.</li>
  <li>Quay lui chỉ đổi trọng số về 100 và 0. 20 lượt tiếp theo không còn lỗi.</li>
  <li>Dưới 4 mẫu thì cửa kiểm chờ thêm.</li>
</ul>
<details><summary><strong>Gợi ý nấc 1/3 — hướng nghĩ</strong></summary>
<ul>
  <li>So tỉ lệ lỗi cả tuyến với tỉ lệ lỗi riêng của <code>v2</code>. Con số nào mới đáng đánh thức bạn dậy?</li>
  <li>Mấy giây đầu mới có hai lượt gọi thì cửa kiểm nên làm gì?</li>
</ul>
</details>

<details><summary><strong>Gợi ý nấc 2/3 — API cần dùng và bài cần ôn</strong></summary>
<p>Sắp xếp danh sách độ trễ để lấy phân vị, và gắn nhãn <code>route</code>, <code>version</code>, <code>code</code> cho từng bộ đếm. Ôn <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-5-2-metrics">Bài 5.2</a> về chỉ số đo và <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-6-2-canary">Bài 6.2</a> về canary, quay lui.</p>
</details>

<details><summary><strong>Gợi ý nấc 3/3 — khung mã có TODO</strong></summary>
<p>Khung chạy lên được, nhưng các phần đánh dấu còn trống.</p>
<pre><code class="language-javascript"><span class="tok-comment">// capstone/02-capstone-canary-dashboard-va-rollback.mjs — khung</span>
const weights = { v1: 90, v2: 10 };
const stats = {
  v1: { total: 0, s2xx: 0, s5xx: 0, latencies: [] },
  v2: { total: 0, s2xx: 0, s5xx: 0, latencies: [] },
};

<span class="tok-comment">// TODO 1: smooth weighted round-robin. 40 lượt phải ra đúng 36 và 4, không dồn 4 lượt vào cuối</span>
function pickVersion() {
  throw new Error('TODO 1: pickVersion');
}

<span class="tok-comment">// TODO 2: trả { decision, reason }. Quyết định gồm: WAIT_MORE_SAMPLES, ROLLBACK_NOW, PROMOTE_OK</span>
<span class="tok-comment">//   Nhìn vào phiên bản nào? Bao nhiêu mẫu thì đủ? Giới hạn 5xx và p95 của bạn là bao nhiêu?</span>
function evaluateCanaryGate() {
  throw new Error('TODO 2: evaluateCanaryGate');
}

<span class="tok-comment">// TODO 3: quay lui chỉ bằng cách đổi trọng số. Không build ảnh mới, không khởi động lại</span>
<span class="tok-comment">// TODO 4: in một bảng cho mỗi chặng và mở /metrics với nhãn route, version, code ở cổng 21445</span>
console.log(pickVersion(), evaluateCanaryGate(), weights, stats);</code></pre>
</details>

<pre><code class="language-bash">node capstone/02-capstone-canary-dashboard-va-rollback.mjs</code></pre>

<p><strong>Kết quả tham khảo:</strong></p>
<div class="out">=== DEMO 2: CANARY 90/10 + PROMETHEUS DASHBOARD + ROLLBACK GATE (v26.8.1) ===

--- Chang 1: Canary lanh manh (weight v1=90, v2=10) ---
version | reqs | 2xx | 5xx |  5xx% | p50(ms) | p95(ms)
v1      |   36 |  36 |   0 |   0.0% |     9.4 |    10.5
v2      |    4 |   4 |   0 |   0.0% |    13.5 |    14.3
TONG ROUTE: 40 reqs | 5xx=0 (0.0%)
Cua kiem Canary: PROMOTE_OK (v2 5xx=0.0%, p95=14.3ms)

--- Chang 2: booking-v2 bat dau loi 50% (500) (weight v1=90, v2=10) ---
version | reqs | 2xx | 5xx |  5xx% | p50(ms) | p95(ms)
v1      |   36 |  36 |   0 |   0.0% |     9.2 |     9.7
v2      |    4 |   2 |   2 |  50.0% |    13.4 |    13.6
TONG ROUTE: 40 reqs | 5xx=2 (5.0%)
Cua kiem Canary: ROLLBACK_NOW (v2 5xx=50.0% &gt; 2.0%)

--- Trich doan /metrics tren Status API noi bo (:21445) ---
gw_http_requests_total{route="bookings_create",version="v1",code="201"} 36
gw_http_requests_total{route="bookings_create",version="v1",code="500"} 0
gw_http_requests_total{route="bookings_create",version="v2",code="201"} 2
gw_http_requests_total{route="bookings_create",version="v2",code="500"} 2

&gt;&gt;&gt; DA QUAY LUI TUC THI: weight v1=100, v2=0 trong 0.002ms &lt;&lt;&lt;

--- Chang 3: Sau khi quay lui 100/0 (weight v1=100, v2=0) ---
version | reqs | 2xx | 5xx |  5xx% | p50(ms) | p95(ms)
v1      |   20 |  20 |   0 |   0.0% |     9.5 |    10.3
v2      |    0 |   0 |   0 |   0.0% |     0.0 |     0.0
TONG ROUTE: 20 reqs | 5xx=0 (0.0%)</div>

<p>Nhìn kỹ bảng Chặng 2 — đó chính là lý do các kỹ sư có kinh nghiệm luôn tách chỉ số theo phiên bản. Tính gộp cả tuyến, tỉ lệ <code>5xx</code> chỉ là <code>2/40 = 5.0%</code>; nếu bạn chỉ chia canary 1% lưu lượng, một bản <code>v2</code> hỏng tới 50% cũng chỉ hiện ra như một vệt nhỏ <code>0.5%</code> trên biểu đồ tổng và dễ bị bỏ qua! Nhờ bảng điều khiển và bộ đếm Prometheus gắn nhãn riêng <code>version="v2"</code>, cửa kiểm bắt ngay <strong><code>v2 5xx = 50.0% &gt; 2.0%</code></strong>, lật trọng số về <code>100:0</code> tại gateway chỉ trong <code>0.002ms</code> mà không phải build lại ảnh Docker, và Chặng 3 lập tức trở về <code>0.0%</code> lỗi.</p>

<h4>Phần 3 — Bộ nghiệm thu mười cổng kiểm</h4>
<p>Tệp này là cửa gác sau mỗi lần deploy. Nó phải kiểm cả những thứ <em>phải bị chặn</em>, không chỉ những thứ chạy được. Kết quả tham khảo liệt kê đủ mười cổng. Cổng 8 cố ý tắt Redis: <code>/rooms</code> vẫn mở với <code>200</code>, <code>/bookings</code> đóng với <code>500</code>, và cả hai tự hồi phục.</p>
<details><summary><strong>Gợi ý nấc 1/3 — hướng nghĩ</strong></summary>
<ul>
  <li>Với mỗi cổng, viết ra kết quả sai mà kẻ xấu mong muốn.</li>
  <li>Cổng nào cần tắt hoặc làm hỏng thứ gì đó trước? Nhớ trả lại như cũ ở cuối, kể cả khi phép kiểm thất bại.</li>
</ul>
</details>

<details><summary><strong>Gợi ý nấc 2/3 — API cần dùng và bài cần ôn</strong></summary>
<p>Dùng <code>fetch</code>, <code>try ... finally</code> và mã thoát. Muốn thử gọi thẳng backend, hãy chạy phép kiểm đó từ một container nằm trong mạng riêng. Ôn <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-8-1-diem-chet">Bài 8.1</a> về diễn tập sự cố và <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-8-3-bao-mat-admin">Bài 8.3</a> về Admin API.</p>
</details>

<details><summary><strong>Gợi ý nấc 3/3 — khung mã có TODO</strong></summary>
<p>Cổng 1 đã viết sẵn làm mẫu về cách viết.</p>
<pre><code class="language-javascript"><span class="tok-comment">// capstone/03-capstone-acceptance-suite.mjs — khung</span>
const BASE = process.env.BASE_URL ?? 'http://127.0.0.1:8000';

<span class="tok-comment">// Mỗi cổng kiểm trả { ok, detail }. Viết trường hợp bị chặn trước, trường hợp đẹp sau.</span>
const gates = [
  ['#01 /metrics is private', async () =&gt; {
    const r = await fetch(BASE + '/metrics');
    return { ok: r.status === 404, detail: 'public /metrics=' + r.status };
  }],
  <span class="tok-comment">// TODO: các cổng #02 tới #10 theo danh sách bên dưới</span>
];

let passed = 0;
for (const [name, run] of gates) {
  const { ok, detail } = await run();
  if (ok) passed++;
  console.log('[' + (ok ? 'PASS' : 'FAIL') + '] ' + name + ' -&gt; ' + detail);
}
console.log(passed + '/10 PASS');
process.exit(passed === 10 ? 0 : 1);</code></pre>
</details>

<pre><code class="language-bash">node capstone/03-capstone-acceptance-suite.mjs</code></pre>

<p><strong>Kết quả tham khảo:</strong></p>
<div class="out">=== DEMO 3: CAPSTONE ACCEPTANCE SUITE (10 CONG KIEM "DAT KHI") (v26.8.1) ===

[PASS] #01 Tach Status API noi bo khoi cong public -&gt; status/ready=200, public /metrics=404
[PASS] #02 Chan thieu JWT &amp; JWT het han tai cong -&gt; noJwt=401, expired=401
[PASS] #03 Got header gia X-User-Role &amp; chan BOLA -&gt; status=403 ({"error":"BOLA_BLOCKED","uid":"sv-khanh","role":"student"})
[PASS] #04 Chan goi thang backend bo qua gateway -&gt; directBackend=403
[PASS] #05 Log sach (0 lo JWT) &amp; gan Correlation-ID -&gt; logs=4, leakedToken=false, corrId=cid-0523c4
[PASS] #06 Rate limit Redis tra 429 + Retry-After -&gt; codes=[200,200,429], retry-after=60
[PASS] #07 Cache chon loc (/rooms HIT, /bookings BYPASS) -&gt; rooms=MISS-&gt;HIT (hits=1), me=BYPASS
[PASS] #08 Dien tap tat Redis (fail-open vs fail-closed + hoi phuc) -&gt; roomsWhenDown=200(fail-open), bookingsWhenDown=500(fail-closed), afterRecover=200
[PASS] #09 Quay lui Canary 10-&gt;0 qua Admin API -&gt; beforeRollback=500, rollback=200, afterRollback=200
[PASS] #10 Admin API chan IP cong cong &amp; thieu token -&gt; publicIp=403, noToken=401

TONG KET NGHIEM THU: 10/10 PASS — CAPSTONE READY FOR PRODUCTION</div>

<h4>Lỗi hay gặp</h4>
<ul>
  <li>Đếm hạn mức trước khi kiểm token. Ai cũng có thể dùng hết hạn mức của sinh viên khác.</li>
  <li>Chép mọi header của khách rồi xoá vài cái. Chỉ cần quên một header là đủ hỏng.</li>
  <li>Dùng chung một cache hoặc một kiểu chịu lỗi cho mọi tuyến. Dữ liệu riêng bị lộ, hoặc Redis trục trặc nhẹ là đóng luôn trang công khai.</li>
  <li>Chấm canary bằng tỉ lệ lỗi cả tuyến. Bản <code>v2</code> hỏng nấp sau <code>v1</code> đang khoẻ.</li>
  <li>Chỉ thử với token hợp lệ. Phần lớn các lỗi này vẫn trả <code>200</code>.</li>
</ul>

<h3>4. Lớp 2: tự dựng cụm Kong 3.9 OSS bằng Docker Compose trên máy bạn</h3>
<p><em>(Bạn tự viết bốn tệp. Các khung bên dưới chỉ cho thấy hình dạng và những câu hỏi còn mở. Các lệnh không chạy khi soạn bài vì máy soạn không có Docker và Kong; hành vi tương đương đã chạy bằng Node.js ở mục 3.)</em></p>
<p>Lưu ý về phiên bản: khoá học bám theo ảnh Docker mã nguồn mở giấy phép Apache-2.0 là <strong><code>kong:3.9</code></strong> (tag mới nhất kiểm được là <code>3.9.5</code>). Trang tài liệu <code>developer.konghq.com</code> hiện viết cho các bản Kong Gateway thương mại mới hơn (tới 3.17) và nhiều plugin trả phí (<code>openid-connect</code>, <code>rate-limiting-advanced</code>, <code>proxy-cache-advanced</code>, <code>canary</code>). Cụm của bạn nên dùng <strong>100% plugin mã nguồn mở</strong> có sẵn trong <code>kong:3.9</code>.</p>

<h4>4.1. <code>docker-compose.yml</code> &amp; <code>nginx-lb.conf</code> — 2 node Kong gia cố + Edge LB + Redis + Prometheus + Grafana</h4>
<ul>
  <li>Hai node Kong chạy từ cùng một cấu hình, hệ tệp chỉ đọc.</li>
  <li>Chỉ <code>edge-lb</code> nhận lưu lượng từ ngoài. Các backend không có dòng <code>ports:</code> nào.</li>
  <li>Admin API chỉ trả lời bên trong container của nó. Gọi <code>curl http://127.0.0.1:8001</code> từ máy bạn phải thất bại.</li>
  <li>Prometheus và Grafana chỉ mở ở <code>127.0.0.1</code>. Chúng cần thêm một mạng thường bên cạnh <code>ops-net</code>, vì <code>ports:</code> không hoạt động với container chỉ nằm trong mạng nội bộ.</li>
</ul>
<details><summary><strong>Gợi ý — khung docker-compose.yml có TODO</strong></summary>
<pre><code class="language-yaml"><span class="tok-comment"># docker-compose.yml — khung</span>
services:
  edge-lb:
    image: nginx:1.27-alpine
    ports:
      - "127.0.0.1:8000:8000" <span class="tok-comment"># cửa công khai duy nhất; trên máy chủ thì tự quyết địa chỉ</span>
    volumes:
      - ./nginx-lb.conf:/etc/nginx/conf.d/default.conf:ro
    networks: [] <span class="tok-comment"># TODO 1</span>

  kong-1: &amp;kong-base
    image: kong:3.9.5
    read_only: true
    tmpfs:
      - /tmp
    environment:
      <span class="tok-comment"># Đừng mount tmpfs đè lên /usr/local/kong: nó che mất thư viện trong ảnh</span>
      KONG_PREFIX: /tmp/kong
      KONG_DATABASE: null <span class="tok-comment"># TODO 2: chạy không database</span>
      KONG_DECLARATIVE_CONFIG: /etc/kong/kong.yml
      KONG_PROXY_LISTEN: "0.0.0.0:8000"
      KONG_ADMIN_LISTEN: null <span class="tok-comment"># TODO 3: ai được chạm vào Admin API?</span>
      KONG_STATUS_LISTEN: null <span class="tok-comment"># TODO 4: /status/ready và /metrics nằm ở đâu?</span>
      KONG_TRUSTED_IPS: null <span class="tok-comment"># TODO 5: thiếu dòng này thì mọi người dùng chung một hạn mức theo IP. Vì sao?</span>
      KONG_REAL_IP_HEADER: null <span class="tok-comment"># TODO 5</span>
    volumes:
      - ./kong.yml:/etc/kong/kong.yml:ro
    networks: [] <span class="tok-comment"># TODO 1</span>

  kong-2:
    &lt;&lt;: *kong-base

  redis:
    image: redis:7-alpine
    <span class="tok-comment"># TODO 6: giới hạn bộ nhớ và bỏ gì khi đầy</span>
    networks: [] <span class="tok-comment"># TODO 1</span>

  <span class="tok-comment"># TODO 7: rooms-service (3001), booking-v1 (8081), booking-v2 (8082). Khoá nào KHÔNG được xuất hiện ở đây?</span>
  <span class="tok-comment"># TODO 8: prometheus và grafana, chỉ mở cho chính máy bạn</span>

networks:
  edge-net:
  backend-private: <span class="tok-comment"># TODO 9: khoá nào cắt mạng này khỏi Internet?</span>
  ops-net: <span class="tok-comment"># TODO 9</span></code></pre>
</details>

<p>Viết tệp <code>nginx-lb.conf</code> đặt cạnh <code>docker-compose.yml</code> để <code>edge-lb</code> chia tải sang cả hai node Kong:</p>
<ul>
  <li>Lời gọi được chia luân phiên cho cả hai node.</li>
  <li>Kong thấy địa chỉ của khách thật, không phải địa chỉ của bộ cân bằng tải.</li>
</ul>
<details><summary><strong>Gợi ý — khung nginx-lb.conf có TODO</strong></summary>
<pre><code class="language-nginx"><span class="tok-comment"># nginx-lb.conf — khung</span>
upstream kong_cluster {
    <span class="tok-comment"># TODO 1: cả hai node gateway</span>
}

server {
    listen 8000;

    location / {
        <span class="tok-comment"># TODO 2: chuyển request cho nhóm ở trên</span>
        <span class="tok-comment"># TODO 3: báo cho Kong địa chỉ thật của khách và giao thức</span>
    }
}</code></pre>
</details>
<p><strong>Trước khi chạy <code>docker compose up</code>:</strong> nhớ tạo sẵn tệp <code>./nginx-lb.conf</code> cùng thư mục với <code>docker-compose.yml</code> (nếu thiếu, Docker sẽ tự tạo một thư mục rỗng <code>./nginx-lb.conf</code> khiến <code>edge-lb</code> lỗi ngay lúc khởi động), đồng thời chuẩn bị sẵn mã nguồn + <code>Dockerfile</code> (hoặc dịch vụ giả lập HTTP gọn nhẹ) trong <code>./services/rooms-node</code> (lắng nghe cổng <code>:3001</code>) và <code>./services/booking-spring</code> (lắng nghe theo <code>SERVER_PORT</code> <code>8081</code>/<code>8082</code> và mở <code>GET /actuator/health</code> trả <code>200</code> để health check chủ động của Kong đánh dấu cả hai target khoẻ mạnh).</p>

<h4>4.2. <code>kong.yml</code> — Tệp cấu hình khai báo DB-less (<code>_format_version: "3.0"</code>)</h4>
<p>Ba điểm bảo mật quyết định tệp này tốt hay không: token không bao giờ nằm trong URL hay log, không bao giờ tin header do khách gửi, và không bao giờ cache câu trả lời riêng tư.</p>

<ul>
  <li><code>deck file validate kong.yml</code> xanh.</li>
  <li><code>/rooms</code>: 120 lượt mỗi phút theo IP, Redis tắt vẫn mở, cache 30 giây.</li>
  <li><code>/bookings</code>: phải có JWT hợp lệ, 30 lượt mỗi phút theo consumer, Redis tắt thì đóng, không bao giờ cache.</li>
  <li>Tỉ lệ chia là 90 và 10, và chỉ cần đổi một con số là quay lui được.</li>
</ul>
<details><summary><strong>Gợi ý — khung kong.yml có TODO</strong></summary>
<pre><code class="language-yaml"><span class="tok-comment"># kong.yml — khung</span>
_format_version: "3.0"
_transform: true

upstreams:
  - name: booking-upstream
    algorithm: round-robin
    healthchecks: null <span class="tok-comment"># TODO 1: kiểm chủ động ở /actuator/health, và kiểm thụ động theo 5xx</span>
    targets:
      - target: booking-v1:8081
        weight: null <span class="tok-comment"># TODO 2: 10% lưu lượng đi sang v2</span>
      - target: booking-v2:8082
        weight: null <span class="tok-comment"># TODO 2: và giá trị nào là quay lui?</span>

services:
  - name: rooms-service
    url: http://rooms-service:3001
    routes:
      - name: rooms-list-route
        paths: ["/api/v1/rooms"]
        methods: ["GET"]
        strip_path: false
    plugins:
      - name: request-transformer
        config: null <span class="tok-comment"># TODO 3: gỡ header nào, thêm header nào?</span>
      - name: rate-limiting
        config: null <span class="tok-comment"># TODO 4: bộ đếm dùng chung, timeout Redis ngắn. Redis tắt thì mở hay đóng?</span>
      - name: proxy-cache
        config: null <span class="tok-comment"># TODO 5: memory, 30 giây, chỉ GET với 200. Header nào làm đổi câu trả lời?</span>

  - name: booking-service
    host: booking-upstream
    routes:
      - name: bookings-protected-route
        paths: ["/api/v1/bookings"]
        methods: ["GET", "POST", "DELETE"]
        strip_path: false
    plugins:
      - name: jwt
        config: null <span class="tok-comment"># TODO 6: kiểm exp, và không bao giờ nhận token từ URL</span>
      <span class="tok-comment"># TODO 7: làm sạch header và rate limiting lần nữa. Khác tuyến công khai ở đâu?</span>
      <span class="tok-comment"># TODO 8: plugin nào không bao giờ được xuất hiện ở khối này?</span>

consumers: [] <span class="tok-comment"># TODO 9: mỗi issuer một consumer, kèm khoá công khai RS256</span>

plugins: [] <span class="tok-comment"># TODO 10: correlation-id, prometheus, và log không chứa header Authorization</span></code></pre>
</details>

<p><strong>Giới hạn quan trọng của Kong 3.9 OSS — <code>jwt</code> + <code>limit_by: consumer</code> so với hạn mức theo từng <code>sub</code>:</strong> Plugin <code>jwt</code> trên Kong OSS ánh xạ token vào consumer bằng cách đối chiếu claim <code>iss</code> của JWT (mặc định <code>key_claim_name: iss</code>) với trường <code>consumers[].jwt_secrets[].key</code>. Nếu bạn khai báo một consumer dùng chung <code>iss</code> của IdP (ví dụ <code>key: "labflow-id-rs256-key-2026"</code>), <strong>mọi sinh viên mang cùng <code>iss</code> đó sẽ bị gộp vào chung một hạn mức 30 lượt/phút của đúng một consumer đó</strong> (còn token mang <code>iss</code> khác chưa đăng ký sẽ nhận <code>401</code>) — Kong OSS <em>không</em> tự tách hạn mức theo claim <code>sub</code>. Khi chạy Kong 3.9 OSS, bạn có hai hướng xử lý rõ ràng: (1) cấp cho mỗi consumer một <code>iss</code>/<code>key</code> riêng biệt (phù hợp cho từng ứng dụng/đối tác B2B, hoặc tập nhỏ như <code>labflow-id-sv-khanh-2026</code>), hoặc (2) nếu toàn bộ sinh viên dùng chung một IdP <code>iss</code>, dùng <code>jwt</code> để xác minh chữ ký RS256 + hạn <code>exp</code> rồi tự đếm hạn mức theo claim <code>sub</code> trên Redis bằng <code>post-function</code>/Lua tuỳ chỉnh (như bạn đã làm ở Phần 1) — hoặc dùng bản thương mại <code>openid-connect</code> + <code>rate-limiting-advanced</code>.</p>
<p><strong>Lưu ý về tên trường Redis và truyền claim trên Kong 3.x:</strong> Bản <code>kong:3.9</code> OSS vẫn nhận các trường phẳng <code>redis_host</code>, <code>redis_port</code>, <code>redis_timeout</code>, nhưng đó là cách viết tắt đã bị đánh dấu lỗi thời; dạng lồng <code>config.redis.host</code>, <code>.port</code>, <code>.timeout</code> dùng ở <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-3-5-lab">Lab 3</a> mới là cách viết hiện hành. Bạn luôn đối chiếu đúng phiên bản ảnh Docker đang chạy. Ngoài ra, trên Kong 3.9 OSS, plugin <code>jwt</code> kiểm xong sẽ gắn <code>X-Consumer-Username</code> — nếu muốn rút thêm các trường tuỳ chỉnh trong JWT như <code>sub</code> và <code>role</code> thành <code>X-User-Id</code>/<code>X-User-Role</code> (Mẫu B ở <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-2-2-jwt">Bài 2.2</a>), bạn ghép thêm một đoạn nhỏ trong <code>post-function</code> hoặc cho service Spring Boot đọc claim từ token đã được cổng xác minh.</p>

<h4>4.3. <code>prometheus.yml</code> + 4 truy vấn Grafana RED + lệnh kiểm chứng</h4>
<ul>
  <li>Cả hai node hiện <code>UP</code> ở <code>http://127.0.0.1:9090/targets</code>.</li>
</ul>
<details><summary><strong>Gợi ý — khung prometheus.yml có TODO</strong></summary>
<pre><code class="language-yaml"><span class="tok-comment"># prometheus.yml — khung</span>
global:
  scrape_interval: 15s
scrape_configs:
  - job_name: kong-gateway
    static_configs:
      - targets: [] <span class="tok-comment"># TODO: Status API của CẢ HAI node. Một node chỉ cho thấy một nửa lưu lượng</span></code></pre>
</details>

<pre><code class="language-text"># Bốn truy vấn PromQL cốt lõi cho Grafana RED Dashboard (Kong 3.9 OSS):
# 1) Lưu lượng request mỗi giây (RPS) theo từng route
sum by (route) (rate(kong_http_requests_total[1m]))

# 2) Tỉ lệ lỗi hệ thống 5xx thật theo route (loại trừ 429 giới hạn lượt gọi!)
100 * sum by (route) (rate(kong_http_requests_total{code=~"5.."}[5m]))
  / clamp_min(sum by (route) (rate(kong_http_requests_total[5m])), 0.001)

# 3) Độ trễ phân vị p95 của upstream theo route
histogram_quantile(0.95, sum by (le, route) (rate(kong_upstream_latency_ms_bucket[5m])))

# 4) Số lượt bị chặn giới hạn (429) theo route — vẽ ở biểu đồ riêng khỏi 5xx SLO
sum by (route) (rate(kong_http_requests_total{code="429"}[1m]))</code></pre>
<p><strong>Mẹo tách biểu đồ <code>v1</code> và <code>v2</code> trên Kong 3.9 OSS:</strong> Plugin <code>prometheus</code> bản OSS gắn nhãn chỉ số theo <code>service</code> và <code>route</code> (không mặc định tách theo từng IP target để tránh bùng nổ lực lượng nhãn). Khi chạy canary bằng trọng số trên OSS, bạn ghép các biểu đồ RED cấp route của Kong với chỉ số theo phiên bản (ví dụ <code>http_server_requests_seconds</code>) cào trực tiếp từ <code>booking-v1</code> và <code>booking-v2</code> (hoặc tách service tạm) để cửa kiểm cô lập chính xác tỉ lệ lỗi của <code>v2</code> — đúng như ở Phần 2.</p>

<p>Khi tự dựng cụm Compose này trên máy cá nhân, bạn luôn kiểm cú pháp trước bằng <code>deck file validate kong.yml</code> rồi chạy loạt lệnh kiểm chứng sau (luôn gán token vào biến shell thay vì dán trực tiếp vào header):</p>

<pre><code class="language-bash"><span class="tok-comment"># 1) Kiểm tra cú pháp tệp khai báo trước khi nạp</span>
deck file validate kong.yml

<span class="tok-comment"># 2) Kiểm cache tuyến công khai (lượt đầu mỗi node là Miss, lượt sau là Hit)</span>
curl -i http://127.0.0.1:8000/api/v1/rooms

<span class="tok-comment"># 3) Kiểm tuyến đặt lịch khi không có JWT (phải trả 401 Unauthorized)</span>
curl -i http://127.0.0.1:8000/api/v1/bookings/me

<span class="tok-comment"># 4) Kiểm tuyến đặt lịch kèm JWT RS256 hợp lệ (đặt biến trước lệnh curl)</span>
JWT_STUDENT="eyJhbGciOiJSUzI1NiJ9.replace-with-your-local-test-jwt.sig"
curl -i -H "Authorization: Bearer $JWT_STUDENT" -H "X-User-Role: admin" http://127.0.0.1:8000/api/v1/bookings/me

<span class="tok-comment"># 5) Quay lui canary khẩn cấp ở chế độ DB-less (sau khi sửa weight: 10 -&gt; 0 trong kong.yml)</span>
<span class="tok-comment"># Đẩy trực tiếp kong.yml mới vào Admin API loopback (127.0.0.1:8001/config) trên CẢ kong-1 LẪN kong-2</span>
<span class="tok-comment"># (tránh đọc nhầm inode cũ khi mount đơn tệp và đảm bảo kong-2 cũng cắt ngay lưu lượng sang v2)</span>
docker compose exec -T kong-1 curl -sS -X POST http://127.0.0.1:8001/config -F config=@- &lt; kong.yml
docker compose exec -T kong-2 curl -sS -X POST http://127.0.0.1:8001/config -F config=@- &lt; kong.yml
<span class="tok-comment"># Cách thay thế (chỉ dùng khi mount cả thư mục ./kong:/etc/kong:ro thay vì mount đơn tệp):</span>
<span class="tok-comment"># docker compose exec kong-1 kong reload &amp;&amp; docker compose exec kong-2 kong reload</span></code></pre>

<p><strong>Điều bạn sẽ kiểm tra thấy trên máy mình:</strong> Lệnh #2 trả <code>HTTP/1.1 200 OK</code> kèm <code>X-Cache-Status: Miss</code> ở lần đầu chạm mỗi node rồi đổi sang <code>X-Cache-Status: Hit</code> trong 30 giây tiếp theo; lệnh #3 trả <code>HTTP/1.1 401 Unauthorized</code>; lệnh #4 trả <code>200 OK</code> kèm header <code>RateLimit-Remaining</code> và <code>X-Correlation-ID</code>, gột sạch header giả <code>X-User-Role: admin</code>, và chuyển sang <code>429 Too Many Requests</code> + <code>Retry-After</code> khi bạn gọi vượt 30 lượt/phút; bước #5 đẩy cấu hình mới vào Admin API loopback (<code>127.0.0.1:8001/config</code>) trên <strong>cả</strong> <code>kong-1</code> lẫn <code>kong-2</code> — nếu chỉ reload mỗi <code>kong-1</code> thì <code>kong-2</code> vẫn giữ <code>weight: 10</code> và tiếp tục đẩy lưu lượng sang <code>booking-v2</code> đang lỗi, hơn nữa <code>kong reload</code> chỉ gửi tín hiệu tới Nginx nội bộ (và dễ đọc nhầm inode cũ nếu trình soạn thảo ghi đè tệp <code>./kong.yml</code> đang mount đơn tệp); Prometheus ở <code>http://127.0.0.1:9090</code> cào xanh cả <code>kong-1:8100</code> lẫn <code>kong-2:8100</code> trong khi <code>http://127.0.0.1:8000/metrics</code> vẫn bị chặn.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy 2 — Để lọt dòng <code>ports: ["8001:8001"]</code> hoặc <code>ports: ["8081:8081"]</code> trong Docker Compose.</strong> Trên máy chủ Linux VPS, Docker tự chèn luật <code>iptables</code> đi vượt qua tường lửa UFW cho mọi cổng mở trên <code>0.0.0.0</code>. Chỉ một dòng <code>8001:8001</code> lọt vào file là Admin API của Kong bị phơi trần ra toàn Internet (OWASP API8:2023), còn một dòng <code>8081:8081</code> cho phép kẻ tấn công gọi thẳng vào container Spring Boot, bỏ qua toàn bộ lớp kiểm JWT, rate limiting và gột header. Hãy giam toàn bộ backend trong mạng <code>internal: true</code> không có <code>ports:</code>, và chỉ ràng buộc các cổng công cụ vận hành như Prometheus/Grafana vào <code>127.0.0.1</code>.</p></div>

<h3>5. Góc kẻ xấu, sự cố thật và bảng tiêu chí nghiệm thu "Đạt khi" 100 điểm</h3>

<div class="callout danger">
  <p><strong>Góc kẻ xấu — ba đòn đánh thường hạ gục một dự án gateway tưởng như đã xong:</strong></p>
  <ol>
    <li><strong>Đi cửa sau bỏ qua lễ tân (OWASP API5 / API8:2023):</strong> Cấu hình Kong viết cực đẹp, nhưng container <code>booking-v1</code> vẫn mở cổng công khai hoặc quên kiểm <code>X-Gateway-Secret</code> / mTLS (TLS xác thực hai chiều). Kẻ xấu gửi thẳng <code>X-User-Role: admin</code> vào cổng <code>8081</code> và xoá sạch lịch đặt phòng của cả trường trong vài giây. <em>Cách phòng:</em> mạng riêng <code>internal: true</code> + backend bắt buộc xác minh danh tính gateway (mTLS hoặc bí mật nội bộ có xoay vòng).</li>
    <li><strong>Bán kính cháy lan cấu hình &amp; mặc định hở (bài học sự cố Meta ngày 04/10/2021):</strong> Theo báo cáo kỹ thuật chính thức của Meta (05/10/2021), một lệnh bảo trì định kỳ đã cắt kết nối mạng xương sống và công cụ kiểm duyệt có lỗi nên không chặn được, khiến máy chủ DNS tự rút quảng bá BGP trên toàn cầu. Trên API Gateway, đẩy một tệp <code>kong.yml</code> chưa kiểm thử (ví dụ quên <code>claims_to_verify</code>, sai tên host upstream, hoặc bật nhầm <code>proxy-cache</code> toàn cục) sẽ làm hỏng đồng loạt mọi tuyến API. <em>Cách phòng:</em> review PR trong Git + chạy <code>deck file validate</code> + chạy bộ nghiệm thu trên staging trước khi chạm production.</li>
    <li><strong>Làm cạn Redis / bão phá cache (OWASP API4:2023):</strong> Kẻ xấu bắn hàng nghìn tham số truy vấn ngẫu nhiên (<code>?cb=1..9999</code>) để phá <code>proxy-cache</code> hoặc xả rác vào tuyến công khai nhằm làm nghẽn Redis. <em>Cách phòng:</em> ở phía Kong, chỉ cho phép danh sách tham số cố định trong <code>vary_query_params</code> của <code>proxy-cache</code>, đồng thời cấu hình <code>redis_timeout</code> ngắn (<code>100</code> ms) và <code>fault_tolerant</code> phân tầng theo tuyến (fail-open cho tuyến đọc công khai, fail-closed cho tuyến ghi bảo vệ) trên plugin <code>rate-limiting</code>; còn ở phía ứng dụng hoặc script Node.js dùng thư viện <code>ioredis</code> (như Phần 1 và Phần 3), đặt tuỳ chọn phía client <code>enableOfflineQueue: false</code> để lệnh lỗi thoát nhanh thay vì dồn ứ trong RAM khi mất Redis — kết hợp CDN/WAF ở biên cho các đợt tấn công lưu lượng lớn (sẽ học kỹ ở khoá <a href="/courses/ddos-protection">DDoS Protection</a>).</li>
  </ol>
</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy 3 — Nghiệm thu chỉ thử đường đi đẹp (happy path) rồi kết luận đã xong.</strong> Chỉ bắn lệnh <code>curl</code> với JWT đúng và thấy <code>200 OK</code> sẽ che giấu phần lớn lỗi chết người: quên <code>claims_to_verify: [exp]</code> thì token hợp lệ vẫn trả 200; hở <code>/metrics</code> thì token hợp lệ vẫn trả 200; quên xoá header giả <code>X-User-Role</code> thì token hợp lệ vẫn trả 200. Bộ nghiệm thu BẮT BUỘC phải khẳng định các mã chặn (<code>401</code>, <code>403</code>, <code>429</code>, <code>404</code> trên <code>/metrics</code>) VÀ có ít nhất một màn diễn tập sự cố thật (tắt Redis + quay lui canary hỏng).</p></div>

<h4>Bảng chấm nghiệm thu Capstone chuẩn production — 100 điểm ("Đạt khi")</h4>
<table>
  <thead>
    <tr>
      <th>Hạng mục</th>
      <th>Điểm</th>
      <th>Bằng chứng "Đạt khi" kiểm được bằng lệnh</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>1. Kong DB-less đa node &amp; Gia cố</strong></td>
      <td>20</td>
      <td><code>deck file validate</code> xanh; chạy &ge;2 node Kong với <code>read_only: true</code>; Admin API không gọi được từ bên ngoài; backend không mở cổng ra host và trả <code>403</code> khi bị gọi thẳng.</td>
    </tr>
    <tr>
      <td><strong>2. Kiểm JWT tại cổng &amp; Danh tính sạch</strong></td>
      <td>20</td>
      <td>Thiếu JWT / hết hạn / sai chữ ký trả <code>401</code> với <code>0</code> lượt chạm upstream; giả mạo <code>X-User-Role: admin</code> bị gột sạch và BOLA trả <code>403</code>; access log không chứa chuỗi JWT thô.</td>
    </tr>
    <tr>
      <td><strong>3. Rate Limit tập trung bằng Redis</strong></td>
      <td>15</td>
      <td>Lưu lượng qua cả 2 node gateway siết đúng hạn mức chung, trả chuẩn RFC 6585 <code>429</code> + <code>Retry-After</code>; tắt Redis thật chứng minh <code>/rooms</code> mở cửa (<code>200</code>), <code>/bookings</code> đóng cửa (<code>500</code>) và tự hồi phục khi Redis lên lại.</td>
    </tr>
    <tr>
      <td><strong>4. Response Cache chọn lọc</strong></td>
      <td>15</td>
      <td><code>GET /api/v1/rooms</code> đi từ <code>MISS &rarr; HIT</code> với độ trễ giảm rõ rệt; <code>GET /api/v1/bookings/me</code> luôn trả <code>BYPASS</code> và không bao giờ rò dữ liệu giữa hai sinh viên gọi sát nhau.</td>
    </tr>
    <tr>
      <td><strong>5. Quan sát &amp; RED Dashboard</strong></td>
      <td>15</td>
      <td><code>X-Correlation-ID</code> xuyên suốt từ gateway tới log backend; Prometheus cào xanh <code>:8100/metrics</code> nội bộ; Grafana hiện đủ RPS, p50/p95/p99, tách <code>429</code> khỏi <code>5xx</code> và tách <code>v1</code> với <code>v2</code>.</td>
    </tr>
    <tr>
      <td><strong>6. Phát hành Canary &amp; Diễn tập quay lui</strong></td>
      <td>15</td>
      <td>Tỉ lệ <code>90:10</code> đưa ~10% lượt sang <code>booking-v2</code>; tiêm lỗi <code>500</code> vào <code>v2</code> kích hoạt quay lui về <code>100:0</code> trong vài giây và đưa tỉ lệ <code>5xx</code> toàn tuyến về <code>0%</code>.</td>
    </tr>
  </tbody>
</table>

<h4>Áp dụng vào dự án LabFlow AI hoặc đề tài tự chọn của bạn (chỉ nêu yêu cầu và gợi ý)</h4>
<p>Khi mang kiến trúc này vào <strong>LabFlow AI</strong> (service phòng lab Node.js + service đặt lịch Spring Boot + thu dữ liệu IoT + trợ lý AI) hoặc một trong các biến thể đề tài bạn đã chọn từ <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-0-8-bat-dau-tai-day">Bài 0.8</a>, bài học cố ý <strong>không</strong> viết sẵn lời giải trọn gói — bạn tự thiết kế và bảo vệ phương án của mình dựa trên 5 gợi ý sau:</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Tách tuyến AI &amp; IoT theo chi phí và timeout</div><div class="lz-nsub">Gợi ý: đừng dùng chung read timeout (thời gian chờ đọc) và hạn mức cho tuyến tra cứu phòng nhanh (<code>GET /labs</code>) với tuyến trợ lý AI chạy lâu (<code>POST /ai/ask</code>); nhớ mốc Cloudflare cắt request quá ~100–125 giây (<code>524</code>) trên <code>cuongthai.com</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Chọn đóng cửa (fail-closed) cho tuyến AI tốn tiền</div><div class="lz-nsub">Gợi ý: khi Redis sập, tuyến xem danh mục có thể mở cửa (fail-open), nhưng tuyến gọi LLM tốn tiền theo token nên đóng cửa (hoặc hạ về hạn mức cục bộ rất chặt) để một sự cố Redis không biến thành hoá đơn ngoài kiểm soát.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Phân hạng gói Free / Pro hoặc Sinh viên / Giảng viên</div><div class="lz-nsub">Gợi ý: ánh xạ claim JWT hoặc API key consumer sang các mức hạn mức khác nhau và tự kiểm tra khoá cache không trộn phản hồi giữa hai cấp quyền.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Tự viết bộ nghiệm thu 10 cổng kiểm cho repo của bạn</div><div class="lz-nsub">Gợi ý: dùng bộ kiểm bạn viết ở Phần 3 để bắn vào đúng các tuyến API của dự án bạn, lưu lại log chạy đạt 10/10 kèm ảnh chụp Grafana vào <code>docs/capstone-report.md</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Viết sẵn sổ tay ứng cứu (RUNBOOK.md) 1 trang</div><div class="lz-nsub">Gợi ý: ghi rõ hệ thống bị ảnh hưởng gì khi Kong, Redis hay <code>booking-v2</code> gặp sự cố và đúng lệnh quay lui — chỉ một tệp này cũng đủ giúp repo đồ án của bạn ghi điểm mạnh khi đi phỏng vấn thực tập.</div></div></div>
</div>

<h3>Ở công ty làm thế nào</h3>
<ul>
  <li><strong>Mọi cấu hình gateway nằm trong Git và có người review:</strong> Đội vận hành không bao giờ bấm tay trực tiếp trên giao diện Kong Manager ở production. Mọi route, trọng số upstream và plugin đều nằm trong <code>kong.yml</code> trên Git, qua CI kiểm bằng <code>deck file validate</code> + quét bí mật lọt và bắt buộc có đồng nghiệp duyệt Pull Request trước khi gộp.</li>
  <li><strong>Chạy thử trên staging kèm bộ nghiệm thu tự động trước khi chạm production:</strong> Mọi thay đổi được đẩy lên môi trường staging trước; bộ kiểm tự động như ở Phần 3 phải xanh cả happy path lẫn các ca chặn bảo mật <code>401</code>/<code>403</code>/<code>429</code> mới được phép triển khai sang production.</li>
  <li><strong>Admin API và Status API tuyệt đối không mở ra Internet:</strong> Cổng quản trị (<code>8001</code>) tắt hẳn (khi chạy DB-less GitOps) hoặc chỉ cho gọi qua loopback / đường hầm SSH / proxy nội bộ mTLS; cổng Status (<code>8100</code>) chỉ cho Prometheus cào trong mạng nội bộ.</li>
  <li><strong>Mỗi client một danh tính có hạn và thu hồi được:</strong> Ứng dụng web, app điện thoại và từng đối tác có consumer riêng kèm JWT ngắn hạn hoặc API key xoay vòng gối đầu, đảm bảo thu hồi một khoá bị lộ không làm gián đoạn các client khác.</li>
  <li><strong>Theo dõi p95 và tỉ lệ 5xx theo từng route và từng phiên bản:</strong> Hệ thống cảnh báo chỉ đánh thức người trực khi <code>5xx</code> hoặc độ trễ <code>p95</code> vượt ngưỡng trên từng tuyến; các đợt tăng mã <code>429</code> được đặt ở biểu đồ giám sát lạm dụng riêng để không báo động giả "sập hệ thống".</li>
  <li><strong>Tiêu chí quay lui Canary viết sẵn trước giờ phát hành:</strong> Trước khi chia dù chỉ 5% lưu lượng sang bản mới, phiếu phát hành phải chốt sẵn con số quay lui (ví dụ <code>v2 5xx &gt; 2%</code> hoặc <code>p95 &gt; 2&times;</code> nền cũ trong 5 phút) cùng đúng một lệnh hoàn nguyên trọng số về <code>0</code>.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>[Intern / Fresher] "Hãy mô tả trọn vẹn đường đi của một request <code>POST /api/v1/bookings</code> từ trình duyệt tới service Spring Boot qua gateway capstone của bạn."</strong><br>
  <em>Câu trả lời mẫu:</em> Request đi qua Edge LB vào một trong hai node Kong không trạng thái, được gắn Correlation-ID, gột sạch mọi header <code>X-User-*</code> giả mạo, kiểm chữ ký RS256 và hạn <code>exp</code> của JWT (sai trả <code>401</code> ngay), đếm hạn mức tập trung trên Redis (vượt trần trả <code>429</code> + <code>Retry-After</code>, đóng cửa nếu Redis sập), bỏ qua cache, chia theo trọng số canary 90/10 sang <code>booking-v1</code> hoặc <code>v2</code> qua mạng riêng kèm mã bí mật nội bộ, rồi ghi log đã ẩn token và cập nhật chỉ số Prometheus.<br>
  <em>Câu hỏi đào sâu "vì sao":</em> Vì sao phải kiểm JWT <em>trước</em> khi đếm rate limit theo consumer?<br>
  <em>Lỗi trả lời hay gặp:</em> Nói bật cache cho cả lệnh <code>POST</code> hoặc quên bước xoá header giả từ client trước khi backend tin <code>X-User-Id</code>.</li>

  <li><strong>[1–2 năm] "Trong capstone bạn chạy 2 node Kong 3.9 OSS có rate limit Redis và <code>proxy-cache</code>. Vì sao lượt <code>GET /rooms</code> thứ hai vẫn bị <code>MISS</code>, và bạn xử lý xoá cache khi danh mục phòng đổi ra sao?"</strong><br>
  <em>Câu trả lời mẫu:</em> Plugin <code>proxy-cache</code> trên Kong 3.9 OSS chỉ hỗ trợ <code>strategy: memory</code> (nằm riêng trong RAM từng node), nên <code>gw-1</code> và <code>gw-2</code> tự làm ấm cache độc lập — khác với <code>rate-limiting</code> dùng kho chung <code>policy: redis</code>. Với danh mục phòng ít đổi, TTL ngắn 30–60 giây kèm <code>Cache-Control</code> đủ giữ độ lệch trong mức chấp nhận; nếu nghiệp vụ bắt buộc xoá cache tức thì đồng loạt trên mọi node thì đặt cache Redis chung ở tầng service/BFF hoặc dùng giải pháp kho cache dùng chung ở bản thương mại.<br>
  <em>Câu hỏi đào sâu "vì sao":</em> Tại sao không bật luôn <code>proxy-cache</code> cho <code>GET /bookings/me</code> kèm <code>Vary: Authorization</code>?<br>
  <em>Lỗi trả lời hay gặp:</em> Tưởng nhầm <code>proxy-cache</code> bản OSS có sẵn Redis, hoặc cố nhét dữ liệu riêng tư theo từng người dùng vào bộ đệm dùng chung của gateway.</li>

  <li><strong>[1–2 năm] "Bản canary <code>booking-v2</code> nhận 10% lưu lượng và bắt đầu dính 50% lỗi HTTP 500. Vì sao nhiều đội bị bỏ sót suốt 20 phút, và capstone của bạn chặn việc đó thế nào?"</strong><br>
  <em>Câu trả lời mẫu:</em> Nếu chỉ xem biểu đồ tổng cả route, tỉ lệ lỗi chỉ là <code>5%</code> (thậm chí chỉ <code>0.5%</code> khi canary 1%), rất dễ bị nhầm với nhiễu thông thường. Thiết kế capstone gắn nhãn chỉ số riêng theo phiên bản <code>v1</code>/<code>v2</code>, đánh giá tỉ lệ <code>5xx</code> và <code>p95</code> riêng của <code>v2</code> kèm sàn mẫu tối thiểu, rồi quay lui ngay tại gateway bằng cách lật trọng số <code>v2</code> về <code>0</code> trong chưa đầy một giây mà không cần build lại ảnh — song song giữ schema CSDL tương thích ngược theo mẫu Expand-and-Contract.<br>
  <em>Câu hỏi đào sâu "vì sao":</em> Chuyện gì xảy ra với các request đang chạy dở trên <code>v2</code> ngay khoảnh khắc bạn lật trọng số về <code>0</code>?<br>
  <em>Lỗi trả lời hay gặp:</em> Chỉ đặt cảnh báo theo tỉ lệ <code>5xx</code> tổng toàn hệ thống, hoặc quên rằng migration xoá cột ở <code>v2</code> có thể làm gãy ngược <code>v1</code> sau khi quay lui.</li>

  <li><strong>[3+ năm] "Capstone của bạn hiện chạy trên Docker Compose. Khi lưu lượng tăng gấp 20 lần, điểm nào sẽ gãy trước tiên và bạn nâng cấp kiến trúc thế nào mà không phải viết lại các service phía sau?"</strong><br>
  <em>Câu trả lời mẫu:</em> Thứ nhất, một node Redis đơn lẻ sẽ trở thành điểm chết duy nhất và điểm nghẽn khoá nóng (hot key) &rarr; nâng lên Redis Primary + Replica kèm Sentinel/Cluster, siết timeout ngắn và có chính sách local-fallback. Thứ hai, reload Docker Compose thủ công không mở rộng được cho hàng chục node gateway &rarr; chuyển tệp khai báo sang Kubernetes + Kong Ingress / Gateway API (sẽ học kỹ ở khoá <a href="/courses/kubernetes">Kubernetes</a>) hoặc tách Control Plane / Data Plane theo Hybrid Mode. Thứ ba, khi gọi nội bộ giữa hàng chục service phức tạp hơn, bổ sung Service Mesh lo mTLS và retry Đông–Tây, còn API Gateway vẫn giữ gọn vai trò quản lý API Bắc–Nam (xem lại <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-9-1-phong-van">Bài 9.1</a>).<br>
  <em>Câu hỏi đào sâu "vì sao":</em> Đến ngưỡng nào thì bạn bỏ Kong tự vận hành để chuyển sang AWS API Gateway hoặc quay về Nginx thuần?<br>
  <em>Lỗi trả lời hay gặp:</em> Nhảy ngay sang "đập hết lên Istio và Kafka" mà không chỉ ra đúng điểm nghẽn đầu tiên (Redis SPOF, bán kính cháy lan của một VPS, quy trình reload thủ công).</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
  <ol>
  <li><strong>Viết Phần 1 rồi so kết quả:</strong> chạy <code>node capstone/01-capstone-gateway-full-pipeline.mjs</code> với cổng Redis của bạn. Lượt 6 tới 8 phải trả <code>429</code> ở cả hai node, còn <code>GET /rooms</code> phải có hai lượt <code>MISS</code> rồi hai lượt <code>HIT</code>.</li>
  <li><strong>Viết cửa kiểm canary ở Phần 2:</strong> chạy <code>node capstone/02-capstone-canary-dashboard-va-rollback.mjs</code>. So tỉ lệ lỗi cả tuyến (<code>5.0%</code>) với tỉ lệ lỗi riêng của <code>v2</code> (<code>50.0%</code>). Sau đó hạ giới hạn p95 của bạn xuống 10 ms và kiểm rằng <code>v2</code> chậm cũng làm cửa kiểm quay lui.</li>
  <li><strong>Cố ý làm hỏng một cổng:</strong> khi bộ kiểm ở Phần 3 in <code>10/10 PASS</code>, tạm cho gateway nhận <code>X-User-Role</code> từ khách, hoặc tắt bước kiểm <code>X-Gateway-Secret</code> ở một backend. Cổng <code>#03</code> hoặc <code>#04</code> phải chuyển đỏ. Rồi trả lại như cũ.</li>
  <li><strong>Dựng cụm Kong ở mục 4:</strong> điền bốn khung (<code>docker-compose.yml</code>, <code>nginx-lb.conf</code>, <code>kong.yml</code>, <code>prometheus.yml</code>) cho dự án của bạn, thêm các service hoặc dịch vụ HTTP giả lập nhỏ, kiểm bằng <code>deck file validate kong.yml</code>, chạy các lệnh ở 4.3, rồi chốt khoá bằng <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-9-3-quiz">Bài 9.3 — Bài kiểm tra cuối khoá</a>. Sau khoá này, bạn có thể đi tiếp theo <a href="/roadmap/backend">Lộ trình Backend</a> và <a href="/roadmap/system-design">Lộ trình System Design</a> (cùng các khoá tiếp theo như <a href="/courses/distributed-systems">Distributed Systems</a> và <a href="/courses/software-architecture">Software Architecture</a>).</li>
</ol>
  <p><strong>Đạt khi:</strong> Cả ba kịch bản chạy thoát sạch với mã lỗi <code>0</code>, bộ kiểm Phần 3 của bạn in <code>10/10 PASS</code>, phép thử cố tình phá ở Bước 3 làm đỏ đúng cổng <code>#03</code> hoặc <code>#04</code> trước khi xanh lại, và tệp <code>RUNBOOK.md</code> của bạn ghi rõ lựa chọn fail-open/fail-closed cùng quy trình quay lui cho đề tài đã chọn.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Declarative DB-less Mode (Chế độ khai báo không CSDL)</span><span class="v">Chạy Kong với <code>KONG_DATABASE=off</code> và nạp tệp <code>kong.yml</code> (<code>_format_version: "3.0"</code>) lưu trong Git thẳng vào RAM để mọi node đồng nhất cấu hình.</span></div>
  <div class="kv"><span class="k">Acceptance Gate (Cổng nghiệm thu tự động)</span><span class="v">Bộ kiểm thử trước/sau deploy xác minh cả đường đi đúng, ca chặn bảo mật (<code>401</code>/<code>403</code>/<code>429</code>) và diễn tập sự cố trước khi mở lưu lượng thật.</span></div>
  <div class="kv"><span class="k">BOLA (Lỗi phân quyền mức đối tượng)</span><span class="v">Lỗ hổng OWASP API1:2023 khi người đã đăng nhập vẫn xem/sửa được bản ghi của người khác (<code>/bookings/bk-202</code>); chặn tại backend bằng danh tính đã được gateway xác minh.</span></div>
  <div class="kv"><span class="k">Fail-Open vs. Fail-Closed (Mở cửa vs. Đóng cửa)</span><span class="v">Hành xử khi Redis đếm lượt bị sập: <code>fault_tolerant: true</code> cho request đi qua (ưu tiên sẵn sàng) còn <code>false</code> trả HTTP <code>500</code> (ưu tiên an toàn/ngân sách).</span></div>
  <div class="kv"><span class="k">Per-Node Memory Cache (Cache RAM riêng từng node)</span><span class="v">Plugin <code>proxy-cache</code> trên Kong 3.9 OSS (<code>strategy: memory</code>) lưu phản hồi riêng trong RAM từng node; muốn dùng Redis chung cho cache gateway cần bản thương mại.</span></div>
  <div class="kv"><span class="k">RED Dashboard (Bảng đo Tốc độ – Lỗi – Độ trễ)</span><span class="v">Theo dõi Rate (RPS), Errors (<code>5xx</code> tách hẳn khỏi <code>429</code>) và Duration (p50/p95/p99) chia riêng theo từng route và từng phiên bản.</span></div>
  <div class="kv"><span class="k">Weighted Canary OSS (Canary theo trọng số)</span><span class="v">Chia lưu lượng (ví dụ <code>90:10</code>) bằng trường <code>weight</code> của target trong upstream Kong và quay lui tức thì bằng cách đặt trọng số về <code>0</code>.</span></div>
  <div class="kv"><span class="k">Blast Radius (Bán kính cháy lan)</span><span class="v">Phạm vi người dùng hoặc tuyến API tối đa bị kéo sập khi một cấu hình sai, một bản canary lỗi hay một sự cố Redis xảy ra.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Một API Gateway chuẩn production không phải sáu plugin rời rạc, mà là một dây chuyền thống nhất: gột sạch header giả, kiểm JWT RS256, đếm Redis tập trung, cache chọn lọc, ghi chỉ số/log sạch và chia canary theo trọng số sao cho mọi mắt xích hỗ trợ nhau mà không đá nhau.</li>
  <li>Luôn đặt cấu hình <code>proxy-cache</code> và <code>fault_tolerant</code> <strong>riêng theo từng route</strong>: cache tuyến đọc công khai (<code>GET /rooms</code>) kèm chế độ mở cửa, còn tuyến cá nhân/ghi dữ liệu (<code>/bookings*</code>) luôn <code>BYPASS</code> và đóng cửa khi mất kho đếm.</li>
  <li>Trên <code>kong:3.9</code> OSS, kết hợp <code>policy: redis</code> để đếm rate limit đồng bộ trên nhiều node với <code>strategy: memory</code> cho cache đọc nhẹ, và làm canary bằng trọng số <code>weight</code> trên upstream (<code>90:10 &rarr; 100:0</code> quay lui trong tích tắc).</li>
  <li>Không bao giờ đánh giá canary chỉ bằng biểu đồ <code>5xx</code> tổng toàn tuyến: phải gắn nhãn Prometheus theo route và phiên bản để bản <code>v2</code> hỏng <code>50%</code> ở mức 10% lưu lượng bị phát hiện và quay lui ngay lập tức.</li>
  <li>Khoá chặt ranh giới mạng: không mở cổng <code>ports:</code> ra host cho backend, giam Admin API ở <code>127.0.0.1:8001</code>, giữ Status API <code>:8100</code> trong mạng nội bộ, và không bao giờ ghi chuỗi <code>Authorization</code> thô vào access log.</li>
  <li>Chứng minh năng lực sẵn sàng production bằng bộ nghiệm thu tự động kiểm đủ <code>401</code>/<code>403</code>/<code>429</code>, chặn gọi vòng, diễn tập tắt Redis và quay lui canary — tuyệt đối không tin mỗi dấu tích build xanh.</li>
</ul>

<a class="link-card" href="https://developer.konghq.com/gateway/" target="_blank" rel="noopener">
  <span class="lc-ico">🦍</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Kong Gateway</span><span class="lc-sub">Tra cứu service, route, upstream, health check và thứ tự chạy plugin (lưu ý ranh giới bản mã nguồn mở kong:3.9 với bản thương mại mới hơn).</span></span>
</a>
<a class="link-card" href="https://developer.konghq.com/gateway/db-less-mode/" target="_blank" rel="noopener">
  <span class="lc-ico">📄</span>
  <span class="lc-body"><span class="lc-title">Kong DB-less và Cấu hình khai báo</span><span class="lc-sub">Cách vận hành KONG_DATABASE=off, _format_version: "3.0" và nạp lại cấu hình theo quy trình GitOps.</span></span>
</a>
<a class="link-card" href="https://developer.konghq.com/plugins/rate-limiting/" target="_blank" rel="noopener">
  <span class="lc-ico">🚦</span>
  <span class="lc-body"><span class="lc-title">Tài liệu plugin Rate Limiting của Kong</span><span class="lc-sub">Chi tiết hành vi policy: redis, fault_tolerant, limit_by và các header RateLimit trả về cho client.</span></span>
</a>
<a class="link-card" href="https://developer.konghq.com/deck/" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">decK — Công cụ CLI cấu hình khai báo cho Kong</span><span class="lc-sub">Kiểm cú pháp (validate), so sánh chênh lệch (diff) và đồng bộ kong.yml an toàn trong đường ống CI/CD.</span></span>
</a>
<a class="link-card" href="https://api-security.owasp.org/editions/2023/en/0x11-t10" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">OWASP API Security Top 10 (2023)</span><span class="lc-sub">Danh mục rủi ro trọng yếu cho API gồm BOLA (API1), Broken Auth (API2), Unrestricted Resource Consumption (API4) và Security Misconfiguration (API8).</span></span>
</a>
<a class="link-card" href="https://datatracker.ietf.org/doc/html/rfc6585" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">RFC 6585 — Mã HTTP 429 Too Many Requests</span><span class="lc-sub">Chuẩn HTTP chính thức định nghĩa mã từ chối vượt hạn mức và header Retry-After.</span></span>
</a>
<a class="link-card" href="https://engineering.fb.com/2021/10/05/networking-traffic/outage-details/" target="_blank" rel="noopener">
  <span class="lc-ico">🔥</span>
  <span class="lc-body"><span class="lc-title">Meta Engineering — Chi tiết sự cố ngày 04/10/2021</span><span class="lc-sub">Bài phân tích chính thức cho thấy một thay đổi cấu hình không bị công cụ kiểm chặn có thể lan rộng toàn hệ thống thế nào.</span></span>
</a>
</div>
`,
    },
    {
      title: "9.3 — Final quiz|||9.3 — Bài kiểm tra cuối khoá",
      slug: "api-gateway-9-3-quiz",
      type: "QUIZ",
      isFreePreview: true,
      description: "Tám câu tình huống tổng hợp toàn khoá API Gateway với Kong (Chương 0–9): ranh giới Gateway vs Nginx/Service Mesh, định tuyến và xác thực JWT chống bỏ qua cổng, giới hạn lượt gọi phân tán bằng Redis, cache chọn lọc và CORS/timeout, quan sát RED và truy vết sạch bí mật, phát hành canary OSS và xuống cấp nhẹ nhàng, gia cố production theo ranh giới OSS vs Enterprise, cùng khung vẽ sơ đồ phỏng vấn System Design trong 5 phút.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 9 · Final Quiz</span>
<h2>Final quiz: eight cross-chapter production, security, and system design scenarios across the entire API Gateway course</h2>
<p class="lead">Eight comprehensive scenario-based questions synthesizing every chapter of this course (Chapters 0–9), ordered from architectural boundaries (when a monolith does not need a gateway, North–South API Gateway vs. East–West Service Mesh, hairpinning, and tool selection) through routing, JWT verification, and zero-trust backend isolation; multi-node Redis rate limiting (Kong <code>policy: redis</code> vs. custom atomic Redis Lua scripts) and split fail-open/fail-closed policies; selective response caching, CORS centralization, and timeout/retry-storm defense; production observability (RED metrics, separating <code>429</code> from <code>5xx</code>, internal Status API <code>:8100</code>, redacted logs, and edge tracing); OSS weight-based canary releases and graceful degradation; production hardening on <code>kong:3.9</code> OSS (Ring 0 rollout, Out-of-Band Admin API, Vault/RBAC OSS vs. Enterprise boundaries, and digest-pinned patching); and the 5-minute System Design whiteboard blueprint plus Capstone acceptance gates. Time limit: 12 minutes — read every multi-layer failure chain carefully.</p>

<div class="callout ok"><p>Aim for <strong>7/8</strong> to lock in course mastery after <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-9-1-phong-van">Lesson 9.1</a> and <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-9-2-capstone">Lesson 9.2 (Capstone)</a>. Three course-wide misconceptions separate a tutorial setup from a production gateway: (1) treating gateway features as isolated toggles instead of interacting layers (e.g., forgetting that <code>jwt</code> with empty config ignores <code>exp</code>, or caching authenticated routes leaks another user&#39;s data); (2) mixing <code>kong:3.9</code> OSS boundaries with Kong Enterprise features (<code>canary</code>, <code>rate-limiting-advanced</code>, <code>proxy-cache-advanced</code>, <code>KONG_ENFORCE_RBAC=on</code>, remote <code>{vault://hcv/...}</code>); and (3) trusting single-layer checks (YAML syntax validation, UFW over Docker <code>ports:</code>, or aggregate canary 5xx averages) instead of verifiable defense-in-depth and live acceptance gates.</p></div>

<h3>Self-check before you start</h3>
<p>Check these six course-wide competencies honestly before starting the timer. If any line feels fuzzy, spend two minutes reviewing the linked lessons first:</p>
<ul>
  <li>I can decide when a system does <strong>not</strong> need an API Gateway (a single-VPS monolith like <code>cuongthai.com</code> already fronted by Nginx) vs. when it does, separate North–South API Gateways from East–West Service Meshes (and explain why hairpinning breaks latency and quotas), and defend tool choices (Kong, Nginx, AWS API Gateway, Apigee, Spring Cloud Gateway — never unmaintained <code>express-gateway</code>) (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-0-1-so-sanh">Lesson 0.1</a> &amp; <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-7-4-bang-chon">Lesson 7.4</a>).</li>
  <li>I can trace a request through Kong <code>service</code>, <code>route</code> (<code>strip_path</code>, priority), and <code>upstream</code>, enforce <code>jwt</code> with explicit <code>claims_to_verify: [&quot;exp&quot;]</code>, strip untrusted <code>X-User-*</code> headers on every route (including public ones), block path traversal (<code>..</code>, <code>%2e</code>), remove Docker backend <code>ports:</code> onto <code>internal: true</code> networks (because Docker DNAT bypasses UFW), and keep final BOLA/role authorization inside each backend (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-1-1-service-route">Lesson 1.1</a>, <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-2-2-jwt">Lesson 2.2</a> &amp; <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-8-2-tan-cong">Lesson 8.2</a>).</li>
  <li>I can design distributed rate limiting across stateless <code>kong:3.9</code> OSS DB-less nodes using <code>policy: redis</code> (knowing <code>policy: local</code> multiplies quotas by N nodes, <code>policy: cluster</code> requires a DB, and Kong OSS&#39;s built-in <code>policy: redis</code> increments asynchronously via <code>ngx.timer.at</code> rather than hot-path Lua), contrast it with atomic Redis Lua (<code>INCR</code>+<code>PEXPIRE</code>) in custom middleware/plugins to prevent race conditions alongside RFC 6585 <code>429</code> / <code>Retry-After</code>, and choose <code>fault_tolerant: true</code> (fail-open) vs. <code>false</code> (fail-closed returning <code>500</code>) by route sensitivity with tight <code>redis_timeout</code> (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-3-2-redis-cum">Lesson 3.2</a> &amp; <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-9-1-phong-van">Lesson 9.1</a>).</li>
  <li>I can apply <code>proxy-cache</code> selectively to public <code>GET</code> routes (never personalized routes like <code>/bookings/me</code>), explain why <code>kong:3.9</code> OSS <code>strategy: memory</code> warms RAM independently on each gateway node, configure CORS in one place so backends never send duplicate headers, prevent multiplicative client × gateway retry storms, and keep long tasks off synchronous HTTP paths behind Cloudflare&#39;s ~100–125 s <code>524</code> cutoff (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-4-2-cache">Lesson 4.2</a> &amp; <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-9-2-capstone">Lesson 9.2</a>).</li>
  <li>I can build front-door observability (RED metrics per route and per canary version <code>v1</code>/<code>v2</code>, separating <code>429</code> from <code>5xx</code>, moving Prometheus <code>/metrics</code> off public <code>:8000</code> onto internal Status API <code>:8100</code> without high-cardinality <code>per_consumer: true</code> bombs, redacting <code>Authorization</code>/<code>x-api-key</code> in logs, and edge-sanitized correlation IDs / W3C <code>traceparent</code>) and ship OSS weight-based canary releases with automated <code>100/0</code> rollback plus graceful degradation (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-5-2-metrics">Lesson 5.2</a> &amp; <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-6-2-canary">Lesson 6.2</a>).</li>
  <li>I can harden <code>kong:3.9</code> OSS for production (2+ stateless nodes across independent failure domains, <code>/status/ready</code> graceful draining, Ring 0 Progressive Rollout + live smoke tests, Out-of-Band Admin API learned from Meta 04/10/2021, <code>{vault://env/...}</code> + GitOps RBAC + <code>dev/staging/prod</code> isolation, immutable <code>@sha256:...</code> digest patching) and sketch the full 5-minute System Design interview diagram backed by concrete acceptance criteria (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-8-1-diem-chet">Lesson 8.1</a>, <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-8-3-bao-mat-admin">Lesson 8.3</a> &amp; <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-9-1-phong-van">Lesson 9.1</a>).</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap — the two cross-chapter blind spots learners miss most often in the Final Quiz.</strong> First, <em>solving one chapter while breaking another</em>: fixing latency by enabling global <code>proxy-cache</code> leaks private <code>/bookings/me</code> responses across users; hardening auth at the gateway while leaving <code>ports: &quot;8081:8081&quot;</code> on the backend lets attackers skip Kong entirely; or enabling <code>per_consumer: true</code> metrics on public <code>:8000</code> turns observability into both a memory DoS and an info leak. Second, <em>assuming OSS equals Enterprise or syntax equals safety</em>: copying <code>canary</code>, <code>rate-limiting-advanced</code>, <code>proxy-cache-advanced</code>, <code>KONG_ENFORCE_RBAC=on</code>, or <code>{vault://hcv/...}</code> onto Apache-2.0 <code>kong:3.9</code> OSS fails at runtime, just as relying on <code>deck file validate</code>, <code>GET /health -&gt; 200</code>, or combined <code>v1+v2</code> 5xx averages lets broken configs and bad canaries slip straight into production.</p></div>

<h3>Full course map at a glance (Chapters 0–9)</h3>
<p>Trace the complete five-stage journey of the course — the eight final quiz questions walk straight across this end-to-end arc:</p>
<div class="lz-flow">
  <div class="lz-step">
    <span class="lz-k">Ch 0–1 · Foundation</span>
    <span class="lz-t">Boundaries &amp; Routing</span>
    <span class="lz-d">Know when NOT to add a gateway, separate North–South from East–West, and route declaratively in Git with <code>service</code>, <code>route</code> (<code>strip_path</code>), <code>upstream</code>, and health checks.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Ch 2–3 · Guardrails</span>
    <span class="lz-t">Auth &amp; Rate Limiting</span>
    <span class="lz-d">Verify API keys and JWT (<code>claims_to_verify: [&quot;exp&quot;]</code>) once at the door, strip forged headers, isolate private backends, and enforce centralized Redis quotas (Kong <code>policy: redis</code> or custom atomic Lua, returning <code>429</code> + <code>Retry-After</code>) with split fail-open/closed policies.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Ch 4–5 · Speed &amp; Sight</span>
    <span class="lz-t">Cache, CORS &amp; Telemetry</span>
    <span class="lz-d">Cache only public reads (OSS per-node <code>memory</code>), centralize CORS, cap timeouts/retries, redact logs, isolate <code>/metrics</code> on Status API <code>:8100</code>, separate <code>429</code> from <code>5xx</code>, and start traces at the edge.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Ch 6–7 · Releases &amp; Choice</span>
    <span class="lz-t">Canary, Resilience &amp; Fit</span>
    <span class="lz-d">Version APIs with deprecation schedules, run OSS weight-based canary split by <code>v1</code>/<code>v2</code> metrics, degrade non-critical dependencies gracefully, and defend Kong vs. Nginx/Cloud/Spring choices.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Ch 8–9 · Production &amp; Mastery</span>
    <span class="lz-t">Hardening, Interviews &amp; Capstone</span>
    <span class="lz-d">Eliminate SPOFs with multi-AZ nodes, Ring 0 smoke tests, Out-of-Band Admin API, <code>{vault://env/...}</code> + GitOps RBAC, digest-pinned upgrades, 5-minute whiteboard blueprints, and verifiable acceptance suites.</span>
  </div>
</div>

<h3>Six-pillar production gateway checklist</h3>
<p>Keep these six end-to-end pillars sharp before starting the timer — every capstone review and backend interview tests how they fit together:</p>
<div class="lz-map">
  <div class="lz-node">
    <span class="lz-badge">1</span>
    <div class="lz-nbody">
      <div class="lz-ntitle">Right-Sized Architecture &amp; Clean Routing</div>
      <div class="lz-nsub">Keep plain Nginx for simple monoliths; use API Gateway for North–South and Service Mesh for East–West (zero hairpinning); align <code>strip_path</code> and manage declarative <code>kong.yml</code> in Git.</div>
    </div>
  </div>
  <div class="lz-node">
    <span class="lz-badge">2</span>
    <div class="lz-nbody">
      <div class="lz-ntitle">Zero-Trust Auth &amp; No Back Doors</div>
      <div class="lz-nsub">Verify JWT signature + <code>exp</code> at the edge, strip client <code>X-User-*</code> on every route, reject <code>..</code>/<code>%2e</code> traversal, remove Docker backend <code>ports:</code> onto <code>internal: true</code> networks, and keep backend BOLA checks.</div>
    </div>
  </div>
  <div class="lz-node">
    <span class="lz-badge">3</span>
    <div class="lz-nbody">
      <div class="lz-ntitle">Distributed Quotas &amp; Failure Policy</div>
      <div class="lz-nsub">Share counters across stateless DB-less nodes via Kong <code>policy: redis</code> (short <code>redis_timeout</code>) or atomic Redis Lua in custom middleware, return RFC 6585 <code>429</code> + <code>Retry-After</code>, and split <code>fault_tolerant</code> (fail-open reads vs. fail-closed writes).</div>
    </div>
  </div>
  <div class="lz-node">
    <span class="lz-badge">4</span>
    <div class="lz-nbody">
      <div class="lz-ntitle">Safe Caching, Single-Place CORS &amp; Bounded Latency</div>
      <div class="lz-nsub">Attach OSS <code>proxy-cache</code> (<code>memory</code>) strictly to public <code>GET</code> routes, emit CORS from one layer only, prevent multiplicative retry storms, and move long jobs off synchronous HTTP paths.</div>
    </div>
  </div>
  <div class="lz-node">
    <span class="lz-badge">5</span>
    <div class="lz-nbody">
      <div class="lz-ntitle">Clean Observability &amp; Safe Canary Rollouts</div>
      <div class="lz-nsub">Serve Prometheus <code>/metrics</code> on internal <code>:8100</code>, redact tokens in logs, propagate edge correlation IDs, separate <code>429</code> from <code>5xx</code>, watch <code>v1</code> vs. <code>v2</code> RED metrics for OSS weight canary, and degrade optional services gracefully.</div>
    </div>
  </div>
  <div class="lz-node">
    <span class="lz-badge">6</span>
    <div class="lz-nbody">
      <div class="lz-ntitle">Hardened Control Plane &amp; Verifiable Acceptance</div>
      <div class="lz-nsub">2+ multi-AZ nodes with <code>/status/ready</code> draining, Ring 0 + positive/negative smoke tests, Out-of-Band Admin API, <code>{vault://env/...}</code> + GitOps RBAC on OSS, immutable <code>@sha256:...</code> digests, and chaos/rollback drills.</div>
    </div>
  </div>
</div>

<p><strong>What&#39;s next after scoring 7/8+?</strong> You have completed the entire API Gateway with Kong course! To push your backend and architecture skills to the next level, continue with <a href="/courses/system-design">System Design in Practice</a> (already available) and explore upcoming deep-dive tracks in <a href="/courses/kubernetes">Kubernetes</a> (Ingress &amp; Gateway API), <a href="/courses/distributed-systems">Distributed Systems</a>, <a href="/courses/ddos-protection">DDoS Protection &amp; Traffic Defense</a>, and <a href="/courses/software-architecture">Software Architecture</a> — or track your full career path on the <a href="/roadmap/backend">Backend Roadmap</a> and <a href="/roadmap/system-design">System Design Roadmap</a>.</p>

<a class="link-card" href="https://developer.konghq.com/gateway/" target="_blank" rel="noopener">
  <span class="lc-ico">🦍</span>
  <span class="lc-body"><span class="lc-title">Kong Gateway — Official Documentation</span><span class="lc-sub">Primary reference for Kong Gateway architecture, services, routes, upstreams, and plugins (cross-check Enterprise markers against Apache-2.0 kong:3.9 OSS).</span></span>
</a>
<a class="link-card" href="https://developer.konghq.com/gateway/db-less-mode/" target="_blank" rel="noopener">
  <span class="lc-ico">📄</span>
  <span class="lc-body"><span class="lc-title">Kong Gateway — DB-less Mode &amp; Declarative Config</span><span class="lc-sub">Official guide to stateless in-memory Data Planes, _format_version 3.0 declarative YAML, and why DB-less Admin API still exposes GET/POST /config if unlocked.</span></span>
</a>
<a class="link-card" href="https://developer.konghq.com/plugins/rate-limiting/" target="_blank" rel="noopener">
  <span class="lc-ico">🚦</span>
  <span class="lc-body"><span class="lc-title">Kong Rate Limiting Plugin — Reference</span><span class="lc-sub">Official reference for local, cluster, and redis policies, fault_tolerant fail-open/fail-closed behavior, and RateLimit / Retry-After response headers.</span></span>
</a>
<a class="link-card" href="https://microservices.io/patterns/apigateway.html" target="_blank" rel="noopener">
  <span class="lc-ico">🏛️</span>
  <span class="lc-body"><span class="lc-title">Microservices.io — API Gateway &amp; BFF Pattern</span><span class="lc-sub">Chris Richardson&#39;s canonical pattern reference on API Gateway responsibilities, trade-offs, Backend-for-Frontend, and avoiding single-point-of-failure pitfalls.</span></span>
</a>
<a class="link-card" href="https://datatracker.ietf.org/doc/html/rfc6585" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">RFC 6585 — Additional HTTP Status Codes (429 Too Many Requests)</span><span class="lc-sub">The official IETF specification (04/2012) defining HTTP 429 and how rate-limited APIs communicate backoff via Retry-After.</span></span>
</a>
<a class="link-card" href="https://api-security.owasp.org/editions/2023/en/0x11-t10" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">OWASP API Security Top 10 (2023)</span><span class="lc-sub">Official reference covering BOLA (API1), Broken Auth (API2), Resource Consumption (API4), BFLA (API5), SSRF (API7), and Security Misconfiguration (API8).</span></span>
</a>
<a class="link-card" href="https://engineering.fb.com/2021/10/05/networking-traffic/outage-details/" target="_blank" rel="noopener">
  <span class="lc-ico">📰</span>
  <span class="lc-body"><span class="lc-title">Meta Engineering — More details about the October 4 outage</span><span class="lc-sub">Official postmortem anchoring the course lessons on correlated maintenance changes, auditing-tool failures, and Out-of-Band recovery channels.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 9 · Bài kiểm tra cuối khoá</span>
<h2>Bài kiểm tra cuối khoá: tám tình huống tổng hợp kiến trúc, vận hành, bảo mật và phỏng vấn toàn khoá API Gateway</h2>
<p class="lead">Tám câu trắc nghiệm tình huống tổng hợp trọn vẹn toàn bộ khoá học (Chương 0–9), đi liền mạch từ ranh giới kiến trúc (khi nào monolith không cần gateway, API Gateway hướng Bắc–Nam so với Service Mesh hướng Đông–Tây, phản mẫu hairpinning và chọn công cụ) qua định tuyến, xác thực JWT và cô lập backend theo không tin mặc định; giới hạn lượt gọi phân tán trên nhiều node qua Redis (<code>policy: redis</code> của Kong so với script Redis Lua nguyên tử tự viết) và tách chính sách fail-open/fail-closed; cache phản hồi chọn lọc, gom CORS về một chỗ và chặn bão retry cùng giới hạn timeout; quan sát ở cổng vào (chỉ số RED, tách <code>429</code> khỏi <code>5xx</code>, Status API <code>:8100</code> nội bộ, che bí mật trong log và mở đầu truy vết tại biên); phát hành canary bằng trọng số trên Kong OSS và xuống cấp nhẹ nhàng; gia cố production trên <code>kong:3.9</code> OSS (triển khai Vòng 0, Admin API ngoài băng, ranh giới Vault/RBAC OSS so với Enterprise và vá lỗi ghim digest); và khép lại bằng khung vẽ sơ đồ phỏng vấn System Design trong 5 phút cùng bộ cổng nghiệm thu Capstone. Thời gian làm bài 12 phút — hãy đọc kỹ từng chuỗi lỗi đa tầng trước khi chốt đáp án.</p>

<div class="callout ok"><p>Mục tiêu đạt <strong>7/8</strong> để xác nhận bạn đã nắm trọn khoá học sau <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-9-1-phong-van">Bài 9.1</a> và <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-9-2-capstone">Bài 9.2 (Dự án cuối)</a>. Ba ngộ nhận xuyên suốt khoá học phân biệt một cổng dựng để thử với một cổng chạy được trên production: (1) xem từng tính năng gateway như công tắc rời rạc mà quên chúng tương tác lẫn nhau (ví dụ gắn <code>jwt</code> cấu hình rỗng khiến token hết hạn vẫn lọt, hoặc bật cache trên tuyến có đăng nhập làm rò dữ liệu giữa hai người dùng); (2) trộn lẫn ranh giới bản mã nguồn mở <code>kong:3.9</code> OSS với tính năng trả phí Enterprise (<code>canary</code>, <code>rate-limiting-advanced</code>, <code>proxy-cache-advanced</code>, <code>KONG_ENFORCE_RBAC=on</code>, <code>{vault://hcv/...}</code> từ xa); và (3) tin vào một lớp kiểm đơn lẻ (kiểm cú pháp YAML, UFW trên Docker <code>ports:</code> hay trung bình 5xx gộp của canary) thay vì phòng thủ nhiều lớp và các cổng nghiệm thu đo được.</p></div>

<h3>Tự kiểm trước khi làm</h3>
<p>Tự rà sáu năng lực tổng hợp cả khoá dưới đây trước khi bấm giờ. Dòng nào bạn thấy còn lấn cấn, hãy mở lại đúng bài gắn link đọc nhanh 2 phút rồi hãy làm bài:</p>
<ul>
  <li>Tôi phân biệt được khi nào hệ thống <strong>không</strong> cần API Gateway (một monolith trên 1 VPS như <code>cuongthai.com</code> đã có Nginx đứng cửa) so với khi nào cần, tách rạch ròi API Gateway hướng Bắc–Nam với Service Mesh hướng Đông–Tây (và giải thích vì sao hairpinning làm nhân đôi bước nhảy và trừ nhầm quota), đồng thời bảo vệ được bảng chọn công cụ (Kong, Nginx, AWS API Gateway, Apigee, Spring Cloud Gateway — không chọn <code>express-gateway</code> đã ngừng bảo trì) (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-0-1-so-sanh">Bài 0.1</a> &amp; <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-7-4-bang-chon">Bài 7.4</a>).</li>
  <li>Tôi lần được đường đi một request qua <code>service</code>, <code>route</code> (<code>strip_path</code>, thứ tự ưu tiên) và <code>upstream</code> trên Kong, bật <code>jwt</code> có khai báo rõ <code>claims_to_verify: [&quot;exp&quot;]</code>, xoá sạch header <code>X-User-*</code> chưa tin cậy trên mọi route (kể cả route công khai), chặn vượt cấp đường dẫn (<code>..</code>, <code>%2e</code>), bỏ <code>ports:</code> của backend đưa vào mạng Docker <code>internal: true</code> (vì iptables DNAT của Docker đi vòng qua UFW), và giữ kiểm quyền BOLA/vai trò chốt cuối trong từng backend (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-1-1-service-route">Bài 1.1</a>, <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-2-2-jwt">Bài 2.2</a> &amp; <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-8-2-tan-cong">Bài 8.2</a>).</li>
  <li>Tôi thiết kế được bộ giới hạn lượt gọi phân tán trên nhiều node <code>kong:3.9</code> OSS DB-less bằng <code>policy: redis</code> (hiểu rõ <code>policy: local</code> làm hạn mức phình gấp N lần, <code>policy: cluster</code> cần CSDL nên không chạy ở DB-less, và <code>policy: redis</code> sẵn có trên Kong OSS tăng bộ đếm bất đồng bộ qua <code>ngx.timer.at</code> chứ không chạy Lua trên đường nóng), phân biệt được với script Redis Lua nguyên tử (<code>INCR</code>+<code>PEXPIRE</code>) ở middleware/plugin tự viết để chống race condition cùng mã chuẩn RFC 6585 <code>429</code> / <code>Retry-After</code>, và tách <code>fault_tolerant: true</code> (fail-open — mở cửa) với <code>false</code> (fail-closed — trả <code>500</code>) theo mức độ nhạy cảm của route kèm <code>redis_timeout</code> ngắn (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-3-2-redis-cum">Bài 3.2</a> &amp; <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-9-1-phong-van">Bài 9.1</a>).</li>
  <li>Tôi gắn <code>proxy-cache</code> chọn lọc chỉ cho tuyến <code>GET</code> công khai (tuyệt đối không cache tuyến cá nhân như <code>/bookings/me</code>), hiểu vì sao <code>strategy: memory</code> trên <code>kong:3.9</code> OSS làm mỗi node ấm RAM riêng, gom CORS về đúng một tầng để backend không phát trùng header, chặn bão retry nhân chéo giữa client và gateway, và tách tác vụ chạy lâu khỏi request HTTP đồng bộ phía sau ngưỡng cắt ~100–125 giây <code>524</code> của Cloudflare (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-4-2-cache">Bài 4.2</a> &amp; <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-9-2-capstone">Bài 9.2</a>).</li>
  <li>Tôi dựng được hệ thống quan sát từ cổng vào (chỉ số RED theo route và theo từng bản canary <code>v1</code>/<code>v2</code>, tách <code>429</code> khỏi <code>5xx</code>, dời Prometheus <code>/metrics</code> khỏi cổng công khai <code>:8000</code> sang Status API nội bộ <code>:8100</code> và tránh bom lực lượng nhãn <code>per_consumer: true</code>, che <code>Authorization</code>/<code>x-api-key</code> trong log, sinh/làm sạch correlation ID và W3C <code>traceparent</code> ngay tại biên), đồng thời triển khai canary bằng trọng số trên OSS có cửa quay lui <code>100/0</code> tự động và xuống cấp nhẹ nhàng (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-5-2-metrics">Bài 5.2</a> &amp; <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-6-2-canary">Bài 6.2</a>).</li>
  <li>Tôi gia cố được <code>kong:3.9</code> OSS lên production (2+ node không trạng thái trên miền lỗi độc lập, rút tải êm <code>/status/ready</code>, triển khai Vòng 0 + smoke test sống, Admin API ngoài băng theo bài học Meta 04/10/2021, <code>{vault://env/...}</code> + GitOps RBAC + tách cứng <code>dev/staging/prod</code>, vá lỗi ghim digest bất biến <code>@sha256:...</code>) và vẽ trọn sơ đồ phỏng vấn System Design trong 5 phút kèm tiêu chí nghiệm thu kiểm được (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-8-1-diem-chet">Bài 8.1</a>, <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-8-3-bao-mat-admin">Bài 8.3</a> &amp; <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-9-1-phong-van">Bài 9.1</a>).</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — hai điểm mù liên chương người học hay chọn nhầm nhất ở Bài kiểm tra cuối khoá.</strong> Thứ nhất, <em>chữa một chương nhưng làm hỏng chương khác</em>: tối ưu tốc độ bằng cách bật <code>proxy-cache</code> toàn cục lại làm rò phản hồi <code>/bookings/me</code> giữa hai người dùng; siết xác thực ở cổng nhưng để sót <code>ports: &quot;8081:8081&quot;</code> trên backend khiến kẻ xấu đi vòng qua Kong gọn gàng; hoặc bật chỉ số <code>per_consumer: true</code> trên cổng công khai <code>:8000</code> biến công cụ quan sát thành vừa tràn RAM vừa lộ kiến trúc nội bộ. Thứ hai, <em>tưởng bản OSS giống hệt Enterprise hoặc tưởng kiểm cú pháp là đủ an toàn</em>: chép <code>canary</code>, <code>rate-limiting-advanced</code>, <code>proxy-cache-advanced</code>, <code>KONG_ENFORCE_RBAC=on</code> hay <code>{vault://hcv/...}</code> vào ảnh Apache-2.0 <code>kong:3.9</code> OSS sẽ lỗi hoặc không có tác dụng, cũng như chỉ dựa vào <code>deck file validate</code>, <code>GET /health -&gt; 200</code> hay trung bình 5xx gộp <code>v1+v2</code> sẽ để cấu hình hỏng và bản canary lỗi lọt thẳng lên production.</p></div>

<h3>Ôn nhanh mạch cả khoá (Chương 0–9)</h3>
<p>Nhìn lại trọn năm chặng từ số 0 tới production của cả khoá — tám câu kiểm tra cuối khoá sẽ đi dọc theo đúng trục này:</p>
<div class="lz-flow">
  <div class="lz-step">
    <span class="lz-k">Ch 0–1 · Nền móng</span>
    <span class="lz-t">Ranh giới &amp; Chia đường</span>
    <span class="lz-d">Biết khi nào KHÔNG cần gateway, tách Bắc–Nam khỏi Đông–Tây, và định tuyến khai báo trong Git với <code>service</code>, <code>route</code> (<code>strip_path</code>), <code>upstream</code> cùng kiểm tra sức khoẻ.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Ch 2–3 · Hàng rào</span>
    <span class="lz-t">Kiểm vé &amp; Hạn mức</span>
    <span class="lz-d">Kiểm API key và JWT (<code>claims_to_verify: [&quot;exp&quot;]</code>) một lần ở cửa, gột header giả, cô lập backend nội bộ, và đếm lượt tập trung qua Redis (<code>policy: redis</code> của Kong hoặc Lua nguyên tử tự viết, trả <code>429</code> + <code>Retry-After</code>) có tách fail-open/closed.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Ch 4–5 · Nhanh &amp; Thấy</span>
    <span class="lz-t">Cache, CORS &amp; Quan sát</span>
    <span class="lz-d">Chỉ cache tuyến đọc công khai (<code>memory</code> từng node trên OSS), gom CORS một chỗ, chặn bão retry/timeout, che log nhạy cảm, dời <code>/metrics</code> sang Status API <code>:8100</code>, tách <code>429</code> khỏi <code>5xx</code> và mở đầu trace tại biên.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Ch 6–7 · Phát hành &amp; Chọn</span>
    <span class="lz-t">Canary, Chịu lỗi &amp; So sánh</span>
    <span class="lz-d">Đánh phiên bản có lộ trình ngừng hỗ trợ, làm canary bằng trọng số OSS tách chỉ số <code>v1</code>/<code>v2</code>, xuống cấp nhẹ nhàng cho service phụ, và bảo vệ bảng chọn Kong vs Nginx/Cloud/Spring.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Ch 8–9 · Production &amp; Về đích</span>
    <span class="lz-t">Gia cố, Phỏng vấn &amp; Capstone</span>
    <span class="lz-d">Xoá SPOF bằng đa AZ, Vòng 0 + smoke test, Admin API ngoài băng, <code>{vault://env/...}</code> + GitOps RBAC, vá ghim digest, vẽ sơ đồ phỏng vấn 5 phút và nghiệm thu trọn bộ.</span>
  </div>
</div>

<h3>Bảng nhớ nhanh 6 trụ cột trước khi bấm giờ</h3>
<p>Ghim chắc sáu trụ cột tổng hợp này trong đầu — mọi buổi duyệt kiến trúc dự án cuối khoá lẫn phỏng vấn backend đều xoay quanh cách chúng ăn khớp với nhau:</p>
<div class="lz-map">
  <div class="lz-node">
    <span class="lz-badge">1</span>
    <div class="lz-nbody">
      <div class="lz-ntitle">Chọn đúng cỡ kiến trúc &amp; Định tuyến sạch</div>
      <div class="lz-nsub">Giữ Nginx thuần cho monolith gọn; tách API Gateway (Bắc–Nam) và Service Mesh (Đông–Tây, không hairpinning); chỉnh đúng <code>strip_path</code> và quản lý <code>kong.yml</code> khai báo trong Git.</div>
    </div>
  </div>
  <div class="lz-node">
    <span class="lz-badge">2</span>
    <div class="lz-nbody">
      <div class="lz-ntitle">Xác thực không tin mặc định &amp; Bịt cửa sau</div>
      <div class="lz-nsub">Kiểm chữ ký + <code>exp</code> của JWT ở cửa, xoá <code>X-User-*</code> từ client ở mọi route, chặn <code>..</code>/<code>%2e</code>, bỏ <code>ports:</code> backend vào mạng <code>internal: true</code>, và giữ lớp kiểm quyền BOLA tại backend.</div>
    </div>
  </div>
  <div class="lz-node">
    <span class="lz-badge">3</span>
    <div class="lz-nbody">
      <div class="lz-ntitle">Hạn mức phân tán &amp; Chính sách khi Redis hỏng</div>
      <div class="lz-nsub">Đếm chung trên cụm DB-less bằng <code>policy: redis</code> của Kong (<code>redis_timeout</code> ngắn) hoặc script Redis Lua nguyên tử ở middleware tự viết, trả RFC 6585 <code>429</code> + <code>Retry-After</code>, và tách <code>fault_tolerant</code> (mở cho tuyến đọc, đóng trả <code>500</code> cho tuyến ghi nhạy cảm).</div>
    </div>
  </div>
  <div class="lz-node">
    <span class="lz-badge">4</span>
    <div class="lz-nbody">
      <div class="lz-ntitle">Cache an toàn, CORS một chỗ &amp; Chặn treo</div>
      <div class="lz-nsub">Chỉ bật <code>proxy-cache</code> (<code>memory</code> OSS) cho tuyến <code>GET</code> công khai, đặt CORS duy nhất ở gateway, tránh bão retry nhân chéo, và đẩy việc chạy lâu khỏi đường HTTP đồng bộ.</div>
    </div>
  </div>
  <div class="lz-node">
    <span class="lz-badge">5</span>
    <div class="lz-nbody">
      <div class="lz-ntitle">Quan sát sạch bí mật &amp; Canary quay lui tức thì</div>
      <div class="lz-nsub">Mở <code>/metrics</code> ở <code>:8100</code> nội bộ, che token trong log, truyền correlation ID từ biên, tách <code>429</code> khỏi <code>5xx</code>, soi RED riêng <code>v1</code>/<code>v2</code> khi chạy canary trọng số OSS, và có phương án dự phòng cho service phụ.</div>
    </div>
  </div>
  <div class="lz-node">
    <span class="lz-badge">6</span>
    <div class="lz-nbody">
      <div class="lz-ntitle">Khoá Mặt phẳng điều khiển &amp; Cổng nghiệm thu</div>
      <div class="lz-nsub">Từ 2 node đa AZ rút tải qua <code>/status/ready</code>, Vòng 0 + smoke test dương/âm tính, Admin API ngoài băng, <code>{vault://env/...}</code> + GitOps RBAC trên OSS, ghim digest <code>@sha256:...</code>, và diễn tập hỏng Redis/quay lui canary.</div>
    </div>
  </div>
</div>

<p><strong>Chặng tiếp theo sau khi đạt từ 7/8 trở lên?</strong> Chúc mừng bạn đã hoàn thành trọn vẹn khoá API Gateway với Kong! Để đẩy năng lực backend và thiết kế hệ thống đi xa hơn nữa, bạn có thể học tiếp <a href="/courses/system-design">System Design in Practice</a> (đã xuất bản) và các khoá chuyên sâu kế tiếp sẽ học kỹ ở <a href="/courses/kubernetes">Kubernetes</a> (Ingress &amp; Gateway API), <a href="/courses/distributed-systems">Distributed Systems</a>, <a href="/courses/ddos-protection">DDoS Protection &amp; Traffic Defense</a> và <a href="/courses/software-architecture">Software Architecture</a> — hoặc xem bản đồ toàn tuyến tại <a href="/roadmap/backend">Lộ trình Backend</a> và <a href="/roadmap/system-design">Lộ trình System Design</a>.</p>

<a class="link-card" href="https://developer.konghq.com/gateway/" target="_blank" rel="noopener">
  <span class="lc-ico">🦍</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Kong Gateway</span><span class="lc-sub">Tài liệu gốc về kiến trúc Kong Gateway, service, route, upstream và plugin (luôn đối chiếu nhãn Enterprise với ảnh Apache-2.0 kong:3.9 OSS).</span></span>
</a>
<a class="link-card" href="https://developer.konghq.com/gateway/db-less-mode/" target="_blank" rel="noopener">
  <span class="lc-ico">📄</span>
  <span class="lc-body"><span class="lc-title">Kong Gateway — Chế độ DB-less và cấu hình khai báo</span><span class="lc-sub">Hướng dẫn chính thức chạy Data Plane không trạng thái trên RAM, định dạng YAML _format_version 3.0, và lý do Admin API DB-less vẫn mở GET/POST /config nếu không khoá.</span></span>
</a>
<a class="link-card" href="https://developer.konghq.com/plugins/rate-limiting/" target="_blank" rel="noopener">
  <span class="lc-ico">🚦</span>
  <span class="lc-body"><span class="lc-title">Tài liệu plugin Rate Limiting của Kong</span><span class="lc-sub">Tham chiếu chính thức cho ba chế độ local, cluster, redis, cờ fault_tolerant (fail-open/fail-closed) và các header RateLimit / Retry-After.</span></span>
</a>
<a class="link-card" href="https://microservices.io/patterns/apigateway.html" target="_blank" rel="noopener">
  <span class="lc-ico">🏛️</span>
  <span class="lc-body"><span class="lc-title">Microservices.io — Mẫu kiến trúc API Gateway &amp; BFF</span><span class="lc-sub">Tài liệu mẫu kiến trúc kinh điển của Chris Richardson về vai trò, đánh đổi của API Gateway, Backend-for-Frontend và cách tránh điểm chết duy nhất.</span></span>
</a>
<a class="link-card" href="https://datatracker.ietf.org/doc/html/rfc6585" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">RFC 6585 — Mã trạng thái HTTP bổ sung (429 Too Many Requests)</span><span class="lc-sub">Đặc tả chính thức của IETF (04/2012) định nghĩa mã 429 và cách API thông báo thời gian chờ thử lại bằng header Retry-After.</span></span>
</a>
<a class="link-card" href="https://api-security.owasp.org/editions/2023/en/0x11-t10" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">OWASP API Security Top 10 (2023)</span><span class="lc-sub">Bảng chuẩn phân loại chính thức cho BOLA (API1), lỗi xác thực (API2), cạn kiệt tài nguyên (API4), BFLA (API5), SSRF (API7) và sai cấu hình bảo mật (API8).</span></span>
</a>
<a class="link-card" href="https://engineering.fb.com/2021/10/05/networking-traffic/outage-details/" target="_blank" rel="noopener">
  <span class="lc-ico">📰</span>
  <span class="lc-body"><span class="lc-title">Meta Engineering — Chi tiết sự cố ngày 04/10/2021</span><span class="lc-sub">Bản phân tích chính thức làm gốc cho bài học về thay đổi lan toàn hệ, lỗi công cụ kiểm duyệt và kênh khôi phục ngoài băng (Out-of-Band).</span></span>
</a>
</div>
`,
      quiz: {
        "timeLimitSeconds": 720,
        "questions": [
          {
            "question": "In an architecture review, you evaluate two systems: (A) a solo site like cuongthai.com running on one 6 GB RAM VPS (Cloudflare -> Nginx -> 1 Next.js app + 1 Express monolith + PostgreSQL + Redis, zero partner API tiers); and (B) a 14-microservice platform (Node.js + Spring Boot) already using Istio (Service Mesh with mTLS sidecars) that is launching a public partner API with Free/Pro quotas and API-key/JWT onboarding. A teammate proposes installing Kong on (A) immediately and removing the API Gateway on (B) — or hairpinning internal service-to-service calls back out through the public gateway. Which architectural decision is sound?|||Trong một buổi duyệt kiến trúc, bạn đánh giá hai hệ thống: (A) một web cá nhân như cuongthai.com chạy trên 1 VPS 6 GB RAM (Cloudflare -> Nginx -> 1 ứng dụng Next.js + 1 monolith Express + PostgreSQL + Redis, không bán API theo gói); và (B) một nền tảng 14 microservice (Node.js + Spring Boot) đã chạy Istio (Service Mesh với sidecar mTLS) đang mở API công khai cho đối tác có gói Free/Pro kèm API key/JWT. Một đồng đội đề xuất cài ngay Kong cho (A) và bỏ hẳn API Gateway ở (B) — hoặc cho mọi lời gọi nội bộ giữa các service đi vòng ngược ra cổng gateway công khai (hairpinning). Quyết định kiến trúc nào đúng đắn?",
            "options": [
              "Install Kong on (A) right away so the single-VPS monolith looks enterprise-ready, and on (B) drop Istio and hairpin all internal service-to-service traffic back through the external Kong gateway so every internal hop consumes partner quotas|||Cài ngay Kong cho (A) để monolith trên một VPS trông chuẩn doanh nghiệp, còn ở (B) thì gỡ Istio và cho toàn bộ lưu lượng gọi nhau giữa các service đi vòng ngược qua cổng Kong công khai để mỗi bước nhảy nội bộ đều bị trừ vào hạn mức gói đối tác",
              "Keep plain Nginx on (A) to avoid unnecessary RAM and operational overhead on a single-VPS monolith, and on (B) keep BOTH an API Gateway at the North–South edge (keys/JWT, Free/Pro quotas, public routing) AND Istio for East–West internal traffic without hairpinning|||Giữ Nginx thuần cho (A) để tránh gánh thêm RAM và độ phức tạp vận hành thừa trên monolith một VPS, còn ở (B) dùng CẢ API Gateway ở biên Bắc–Nam (API key/JWT, hạn mức Free/Pro, định tuyến công khai) LẪN Istio cho lưu lượng nội bộ Đông–Tây và cấm hairpinning",
              "Keep plain Nginx on (A), and on (B) remove the API Gateway completely because Istio's East–West sidecar mesh natively replaces partner API keys, Free/Pro consumer plans, and external API onboarding out of the box|||Giữ Nginx thuần cho (A), còn ở (B) bỏ hoàn toàn API Gateway vì mạng lưới sidecar hướng Đông–Tây của Istio đã thay thế sẵn API key cho đối tác, hạn mức gói Free/Pro và quản lý người dùng API bên ngoài",
              "Replace Nginx on (A) with express-gateway in Node.js since it is lightweight and actively maintained for production, and on (B) expose all 14 microservices directly behind one L4 Load Balancer with neither a gateway nor a mesh|||Thay Nginx ở (A) bằng express-gateway viết bằng Node.js vì nó nhẹ và vẫn đang được duy trì tích cực cho production, còn ở (B) mở thẳng cả 14 microservice ra sau một L4 Load Balancer duy nhất mà không cần gateway lẫn service mesh"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "B is right: (1) System A is a single-VPS monolith with Nginx already doing reverse proxying and no multi-service routing or tiered partner APIs — adding Kong adds RAM pressure on a 6 GB VPS, an extra network hop, and another component to upgrade with zero product payoff (making A wrong, and express-gateway in D is officially unmaintained per its README!). (2) System B needs BOTH layers because they solve orthogonal directions: the API Gateway guards North–South traffic (external clients/partners entering the building: API keys, JWT checks, Free/Pro quotas, public routes, CORS), while Istio guards East–West traffic (internal service-to-service mTLS, telemetry, retries inside the cluster — it does NOT replace consumer plans and external API product controls, making C wrong). Hairpinning East–West calls back out through the public gateway (A) doubles network hops, burns external quotas, and turns the edge into an internal bottleneck. C is the most tempting trap because engineers who adopt Istio often assume a Service Mesh makes an API Gateway redundant.|||B đúng: (1) Hệ thống A là monolith trên một VPS 6 GB RAM đã có Nginx làm reverse proxy, không chia nhiều service hay bán API theo gói — nhét thêm Kong chỉ tốn RAM, thêm một bước nhảy mạng và thêm gánh nặng nâng cấp mà chẳng giải bài toán nào (khiến A sai, còn express-gateway ở D đã chính thức ghi ngừng bảo trì trong README!). (2) Hệ thống B cần CẢ HAI lớp vì chúng giải hai hướng lưu lượng khác nhau: API Gateway gác cửa Bắc–Nam (client/đối tác từ ngoài đi vào toà nhà: API key, kiểm JWT, hạn mức Free/Pro, định tuyến công khai, CORS), còn Istio lo hướng Đông–Tây (mTLS, truy vết, retry nội bộ giữa các service — nó KHÔNG thay thế quản lý consumer và hạn mức sản phẩm API bên ngoài, khiến C sai). Cho lời gọi nội bộ đi vòng ngược qua cổng công khai (hairpinning như A) vừa nhân đôi hop mạng, vừa trừ nhầm quota đối tác, vừa biến cổng biên thành cổ chai nội bộ. C là bẫy dễ nhầm nhất vì nhiều đội khi dựng Istio hay tưởng Service Mesh thay luôn được API Gateway."
          },
          {
            "question": "On LabFlow's kong:3.9 OSS (DB-less, _format_version: \"3.0\") in front of rooms-svc (Node.js) and bookings-svc (Spring Boot expecting /api/v1/bookings), an audit uncovers three defects: (1) route /api/v1/bookings uses strip_path: true so Spring Boot receives / and returns 404; (2) route /api/v1/bookings attaches - name: jwt with an empty config: {} block (so expired JWTs still pass) and a caller sneaks X-User-Role: admin on public /api/v1/rooms and via /api/v1/rooms/../bookings; (3) docker-compose.yml still leaves ports: [\"8081:8081\"] on bookings-svc on a VPS protected by UFW, letting attackers call port 8081 directly. Which combined fix closes ALL three defects?|||Trên cụm kong:3.9 OSS (DB-less, _format_version: \"3.0\") của LabFlow đứng trước rooms-svc (Node.js) và bookings-svc (Spring Boot đang nhận /api/v1/bookings), kiểm toán phát hiện ba lỗi: (1) route /api/v1/bookings để strip_path: true nên Spring Boot nhận về / và trả 404; (2) route /api/v1/bookings gắn - name: jwt với khối config: {} rỗng (khiến JWT hết hạn vẫn lọt) và kẻ xấu chèn header giả X-User-Role: admin lên tuyến công khai /api/v1/rooms lẫn đường dẫn /api/v1/rooms/../bookings; (3) docker-compose.yml còn sót ports: [\"8081:8081\"] trên bookings-svc ở VPS có bật UFW, cho phép kẻ xấu gọi thẳng cổng 8081. Tổ hợp sửa lỗi nào bịt kín CẢ BA?",
            "options": [
              "Keep strip_path: true and change Spring Boot to handle /, rely on Kong's empty jwt config (which checks exp automatically), strip X-User-Role only on /api/v1/bookings, and leave ports: [\"8081:8081\"] because UFW already blocks external traffic to 8081|||Giữ nguyên strip_path: true rồi đổi Spring Boot sang nhận /, tin vào khối jwt config rỗng của Kong (vì nó tự kiểm tra hạn exp), chỉ xoá X-User-Role trên tuyến /api/v1/bookings, và để nguyên ports: [\"8081:8081\"] vì UFW đã chặn sẵn kết nối ngoài tới cổng 8081",
              "Replace jwt with a standalone acl plugin (no auth plugin needed), keep strip_path: true alongside preserve_host: true so Spring Boot recovers the full path, and detect anyone bypassing Kong directly on port 8081 using alerts on Kong's access log|||Thay plugin jwt bằng một plugin acl đứng riêng (không cần plugin xác thực), giữ strip_path: true kèm preserve_host: true để Spring Boot tự khôi phục đường dẫn gốc, và phát hiện kẻ đi vòng gọi thẳng cổng 8081 bằng cảnh báo trên access log của Kong",
              "Set strip_path: false and add claims_to_verify: [\"exp\"], remove all ownership/role checks from Spring Boot so authorization lives in one place, and remap ports: [\"8081:8081\"] to ports: [\"38081:8081\"] so external scanners cannot locate bookings-svc|||Đặt strip_path: false và thêm claims_to_verify: [\"exp\"], xoá hết kiểm tra quyền sở hữu/vai trò trong Spring Boot để dồn phân quyền về một chỗ, và đổi ports: [\"8081:8081\"] sang ports: [\"38081:8081\"] để máy quét ngoài không dò ra bookings-svc",
              "Set strip_path: false (or align service path), add claims_to_verify: [\"exp\"] on jwt, strip untrusted X-User-* on EVERY route while blocking .. / %2e traversal and keeping BOLA checks inside bookings-svc, and drop backend ports: onto an internal: true network (Docker DNAT bypasses UFW)|||Đặt strip_path: false (hoặc khớp path trên service), thêm claims_to_verify: [\"exp\"] cho jwt, xoá sạch X-User-* chưa tin cậy ở MỌI route kèm chặn .. / %2e và giữ kiểm quyền BOLA trong bookings-svc, đồng thời xoá ports: backend đưa vào mạng internal: true (Docker DNAT đi vòng UFW)"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "D is right: (1) With strip_path: true on /api/v1/bookings, Kong strips the matched prefix and sends / to Spring Boot (preserve_host in B only preserves the Host header, NOT the stripped URL path!), so set strip_path: false or align the service path. (2) Kong's jwt plugin does NOT reject expired tokens unless claims_to_verify: [\"exp\"] is configured (making A wrong; and acl in B cannot work without an authentication plugin identifying a consumer). Stripping X-User-* ONLY on /api/v1/bookings (A) fails when a public route or path-normalization mismatch (/api/v1/rooms/../bookings) forwards headers — strip client X-User-* on EVERY route, reject .. and %2e before route matching, and keep object-level ownership (BOLA) checks inside Spring Boot (removing backend checks in C breaks defense-in-depth). (3) Docker inserts iptables DNAT rules ahead of UFW's INPUT chain, so ports: [\"8081:8081\"] (or 38081 in C) exposes bookings-svc directly to the Internet and produces 0 lines in Kong's access log (making A and B fail). Remove backend ports:, put services on a Docker internal: true network, and pair with mTLS/internal auth. A is the most tempting trap because developers routinely assume empty jwt config validates exp and that UFW shields Docker Compose ports.|||D đúng: (1) Khi strip_path: true trên /api/v1/bookings, Kong cắt mất tiền tố vừa khớp và đẩy / xuống Spring Boot (preserve_host ở B chỉ giữ header Host chứ KHÔNG khôi phục path bị cắt!), nên phải đặt strip_path: false hoặc chỉnh khớp path của service. (2) Plugin jwt của Kong KHÔNG tự chặn token hết hạn nếu bạn không khai báo claims_to_verify: [\"exp\"] (khiến A sai; còn acl ở B vô dụng nếu thiếu plugin xác thực để định danh consumer). Chỉ xoá X-User-* trên /api/v1/bookings (A) sẽ hở ngay ở route công khai hoặc khi bị lách chuẩn hoá đường dẫn (/api/v1/rooms/../bookings) — phải xoá X-User-* từ client ở MỌI route, chặn .. và %2e trước khi khớp route, và giữ kiểm quyền sở hữu đối tượng (BOLA) ngay trong Spring Boot (bỏ kiểm quyền ở backend như C phá vỡ phòng thủ nhiều lớp). (3) Docker chèn luật iptables DNAT đứng trước chuỗi INPUT của UFW nên ports: [\"8081:8081\"] (hay 38081 ở C) phơi thẳng bookings-svc ra Internet và tạo đúng 0 dòng trong access log của Kong (khiến A và B thất bại). Hãy xoá hẳn ports: trên backend, đưa vào mạng Docker internal: true và kết hợp mTLS/chứng thực nội bộ. A là bẫy dễ nhầm nhất vì nhiều bạn mặc định tin cấu hình jwt rỗng tự kiểm exp và tin UFW chặn được cổng Docker Compose."
          },
          {
            "question": "LabFlow scales to 2 stateless kong:3.9 OSS (DB-less, KONG_DATABASE=off) nodes behind a Load Balancer with a 5 req/min limit for Free consumers across public GET /api/v1/rooms and write-critical POST /api/v1/bookings. Under policy: local, a Free user sends ~10 req/min before seeing 429. An engineer asks whether to switch to policy: cluster, write a custom Redis GET -> check -> INCR middleware, or use policy: redis — and how fault_tolerant behaves if Redis goes down for 2 minutes. Which design is accurate?|||LabFlow mở rộng lên 2 node kong:3.9 OSS không trạng thái (DB-less, KONG_DATABASE=off) sau một bộ cân bằng tải, áp hạn mức 5 req/phút cho gói Free trên cả tuyến đọc công khai GET /api/v1/rooms lẫn tuyến ghi nhạy cảm POST /api/v1/bookings. Khi dùng policy: local, khách gói Free gọi tới ~10 req/phút mới dính 429. Một kỹ sư hỏi nên đổi sang policy: cluster, tự viết middleware Redis kiểu GET -> kiểm tra -> INCR, hay dùng policy: redis — và cờ fault_tolerant hành xử ra sao nếu Redis sập 2 phút. Thiết kế nào chính xác?",
            "options": [
              "Use Kong policy: redis (or an atomic Redis Lua script in custom middleware, avoiding racy GET -> check -> INCR) with a short redis_timeout, RFC 6585 429 + Retry-After, and split fault_tolerant (true on /rooms, false -> 500 on /bookings)|||Dùng policy: redis của Kong (hoặc script Redis Lua nguyên tử nếu tự viết middleware, tránh chuỗi GET -> kiểm tra -> INCR dễ race) với redis_timeout ngắn, trả RFC 6585 429 + Retry-After, và tách fault_tolerant (true cho /rooms, false -> 500 cho /bookings)",
              "Switch DB-less Kong to policy: cluster so both nodes synchronize counters in RAM with no Redis required, pair it with GET -> check -> INCR for atomic concurrency control, and return HTTP 503 with no Retry-After header whenever a Free consumer exceeds 5 req/min|||Đổi Kong DB-less sang policy: cluster để hai node tự đồng bộ bộ đếm trên RAM không cần Redis, ghép với chuỗi GET -> kiểm tra -> INCR để tránh tranh chấp đồng thời, và trả HTTP 503 không kèm header Retry-After mỗi khi gói Free vượt 5 req/phút",
              "Keep policy: local and halve every tier's quota manually to 2.5 req/min per node, trust a client-sent X-Plan: pro header to lift limits dynamically, and set fault_tolerant: true globally so a Redis outage automatically rejects every write with 429|||Giữ policy: local rồi tự chia đôi hạn mức từng gói xuống 2,5 req/phút mỗi node, tin header X-Plan: pro do client gửi lên để nới hạn mức động, và đặt fault_tolerant: true toàn cục để khi Redis sập thì mọi lệnh ghi tự động bị chặn bằng mã 429",
              "Enable the rate-limiting-advanced plugin directly on Apache-2.0 kong:3.9 OSS with a 15-second redis_timeout so workers wait patiently when Redis hangs, and set fault_tolerant: false globally so even public room browsing returns 500 whenever Redis restarts|||Bật trực tiếp plugin rate-limiting-advanced trên ảnh Apache-2.0 kong:3.9 OSS với redis_timeout 15 giây để worker kiên nhẫn chờ khi Redis treo, và đặt fault_tolerant: false toàn cục để ngay cả tuyến xem danh sách phòng công khai cũng trả 500 mỗi khi Redis khởi động lại"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "A is right: (1) With 2 stateless nodes, policy: local gives each node its own RAM counter, so a Free user gets up to 2x the limit (and manual halving in C breaks under uneven LB distribution or autoscaling — plus trusting a client header X-Plan: pro lets any Free user forge Pro!). (2) Kong's policy: cluster requires a Kong database (Postgres), so it CANNOT be used in DB-less mode (making B wrong). (3) A separate GET -> check -> INCR sequence in custom middleware has a classic race condition under parallel bursts, requiring an atomic Redis Lua script (INCR + PEXPIRE) to guarantee zero overshoot; note that kong:3.9 OSS's built-in rate-limiting plugin with policy: redis centralizes counters in Redis by reading in the access phase and incrementing asynchronously via ngx.timer.at (INCRBY/EXPIRE pipeline) rather than running a hot-path atomic Lua script (so slight burst overshoot can still occur under high concurrency, as covered in Lesson 3.2). Normal throttling returns RFC 6585 HTTP 429 Too Many Requests with Retry-After (not 503 without Retry-After as in B). (4) For Redis outages on Kong's rate-limiting plugin: fault_tolerant: true (the default) fails OPEN — traffic passes without rate limiting (it does NOT block writes with 429 as C claims!), while fault_tolerant: false fails CLOSED — returning HTTP 500. Splitting by route (fail-open for public /rooms, fail-closed for protected/costly /bookings) with a tight redis_timeout avoids both hanging workers (15 s in D exhausts worker pools!) and unnecessary full-site outages (also note rate-limiting-advanced in D is a paid Enterprise plugin, not in Apache-2.0 kong:3.9 OSS). D is the most tempting trap because learners often forget rate-limiting-advanced is Enterprise-only and underestimate how a 15-second Redis timeout turns a Redis freeze into a gateway worker-pool deadlock.|||A đúng: (1) Khi chạy 2 node không trạng thái, policy: local đếm riêng trên RAM từng node nên khách Free gọi được gấp đôi hạn mức (còn chia đôi tay ở C sẽ gãy khi LB chia lệch tải hoặc khi tự mở rộng thêm node — thêm nữa tin header X-Plan: pro từ client cho phép mọi tài khoản Free tự nâng lên Pro!). (2) policy: cluster của Kong bắt buộc có CSDL (Postgres), KHÔNG dùng được ở chế độ DB-less (khiến B sai). (3) Chuỗi tách rời GET -> kiểm tra -> INCR khi tự viết middleware dính lỗi tranh chấp đồng thời (race condition) lúc request ập tới cùng lúc, nên cần script Redis Lua nguyên tử (INCR + PEXPIRE) để giữ chuẩn 0 vượt ngưỡng; lưu ý plugin rate-limiting tích hợp sẵn trên kong:3.9 OSS với policy: redis gom bộ đếm tập trung về Redis theo kiểu đọc ở pha access rồi tăng bất đồng bộ qua ngx.timer.at (pipeline INCRBY/EXPIRE), KHÔNG chạy script Lua nguyên tử trên đường dẫn nóng (nên vẫn có thể vượt nhẹ dưới tải đồng thời cao như đã nêu ở Bài 3.2). Khi vượt hạn mức chuẩn RFC 6585 phải trả HTTP 429 Too Many Requests kèm Retry-After (chứ không phải 503 thiếu Retry-After như B). (4) Khi Redis sập trên plugin rate-limiting của Kong: fault_tolerant: true (mặc định) là mở cửa (fail-open — request đi qua mà mất giới hạn, KHÔNG hề trả 429 chặn ghi như C nói!), còn fault_tolerant: false là đóng cửa (fail-closed — trả HTTP 500). Tách chính sách theo tuyến (mở cho /rooms công khai, đóng cho /bookings nhạy cảm) kèm redis_timeout ngắn giúp vừa không treo hết worker (15 giây ở D sẽ làm cạn bể worker!) vừa không đánh sập cả trang xem phòng khi Redis khởi động lại (đồng thời lưu ý rate-limiting-advanced ở D thuộc bản trả phí Enterprise, không có trong Apache-2.0 kong:3.9 OSS). D là bẫy dễ nhầm nhất vì người học hay quên rate-limiting-advanced là bản trả phí và đánh giá thấp cảnh treo worker khi đặt redis_timeout quá dài."
          },
          {
            "question": "On LabFlow's 2-node kong:3.9 OSS gateway sitting behind Cloudflare (which cuts requests after ~100–125 s with HTTP 524, as experienced on cuongthai.com), four problems appear in one sprint: (1) turning on proxy-cache globally makes Student B calling GET /api/v1/bookings/me receive Student A's private booking JSON; (2) on public GET /api/v1/rooms, the first call hits gw-1 (MISS) and the second hits gw-2 (also MISS) before both start returning HIT; (3) Chrome rejects API calls because BOTH Kong and Express emit Access-Control-Allow-Origin; (4) an AI report endpoint takes 140 s synchronously while both the client SDK and Kong retry timeouts 3 times each. Which resolution fixes all four?|||Trên cụm 2 node kong:3.9 OSS của LabFlow đứng sau Cloudflare (cắt request sau ~100–125 giây bằng lỗi HTTP 524, đúng trải nghiệm trên cuongthai.com), bốn trục trặc xuất hiện trong cùng một sprint: (1) bật proxy-cache toàn cục khiến Sinh viên B gọi GET /api/v1/bookings/me nhận nhầm JSON đặt lịch riêng của Sinh viên A; (2) trên tuyến công khai GET /api/v1/rooms, lượt gọi đầu vào gw-1 (MISS) và lượt hai vào gw-2 (cũng MISS) rồi sau đó cả hai mới trả HIT; (3) Chrome chặn request vì CẢ Kong lẫn Express đều phát header Access-Control-Allow-Origin; (4) một endpoint báo cáo AI chạy đồng bộ 140 giây trong khi cả SDK phía client lẫn Kong đều tự retry 3 lần khi timeout. Phương án nào xử lý đúng cả bốn?",
            "options": [
              "Switch proxy-cache to strategy: redis inside Apache-2.0 kong:3.9 OSS so /bookings/me is cached safely across both nodes, keep CORS enabled on both Kong and Express for defense in depth, and raise Kong's upstream read timeout to 300 s so Cloudflare stops returning 524|||Đổi proxy-cache sang strategy: redis ngay trong Apache-2.0 kong:3.9 OSS để cache /bookings/me dùng chung an toàn giữa hai node, giữ CORS bật ở cả Kong lẫn Express để phòng thủ nhiều lớp, và tăng upstream read timeout của Kong lên 300 giây để Cloudflare không còn trả 524",
              "Disable proxy-cache completely because a MISS on gw-2 after gw-1 proves Kong's memory cache is broken, set Access-Control-Allow-Origin: * alongside Access-Control-Allow-Credentials: true on Express, and bump client and gateway retries to 5 attempts each so slow AI requests succeed|||Tắt hẳn proxy-cache vì việc gw-2 bị MISS sau gw-1 chứng tỏ bộ đệm RAM của Kong bị hỏng, đặt Access-Control-Allow-Origin: * đi kèm Access-Control-Allow-Credentials: true trên Express, và tăng số lần retry ở cả client lẫn gateway lên 5 lần để request AI chậm chạy lọt",
              "Scope proxy-cache to public GET /rooms only (never /bookings/me), treat separate gw-1/gw-2 MISSes as normal OSS memory warmup (Redis cache is Enterprise), put CORS only in Kong, and move the 140 s AI job to async/streaming without stacked retries|||Chỉ gắn proxy-cache cho GET /rooms công khai (không cache /bookings/me), xem việc gw-1/gw-2 MISS riêng là ấm RAM bình thường của bản OSS (cache Redis thuộc Enterprise), đặt CORS chỉ ở Kong, và chuyển việc AI 140 giây sang chạy nền/stream bỏ bão retry",
              "Add Cache-Control: public, max-age=300 to GET /api/v1/bookings/me so mobile screens stay fast, move CORS headers out of Kong into every Express and Spring Boot controller, and route everything through POST /graphql so Kong's default GET-only proxy-cache handles caching automatically|||Thêm Cache-Control: public, max-age=300 cho GET /api/v1/bookings/me để màn hình điện thoại tải nhanh, chuyển header CORS khỏi Kong vào từng controller Express và Spring Boot, và dồn mọi yêu cầu qua POST /graphql để plugin proxy-cache mặc định chỉ cache GET của Kong tự lo"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "C is right: (1) Caching personalized authenticated routes like /bookings/me without strict user isolation (or marking them public as in D) causes catastrophic cross-user data leaks — attach proxy-cache ONLY to shared public GET routes like /rooms, and mark private endpoints Cache-Control: private, no-store. (2) On Apache-2.0 kong:3.9 OSS, proxy-cache only supports strategy: memory (in-node RAM; proxy-cache-advanced with Redis is Enterprise, making A false), so gw-1 and gw-2 each record one warmup MISS before serving sub-millisecond HITs — that is expected behavior, NOT corruption (making B false). (3) Browsers reject duplicate Access-Control-Allow-Origin headers (so keeping CORS in both Kong and Express in A fails, and wildcard * + Credentials: true in B is forbidden by the Fetch/CORS spec!): centralize CORS once at the gateway and remove it from backends. (4) Raising Kong's timeout to 300 s (A) cannot override Cloudflare's ~100–125 s 524 limit, and multiplying client retries x gateway retries (B turns 5 x 5 into up to 25+ attempts!) triggers a retry storm — move 140 s AI jobs to async queues/polling or streaming (exactly as cuongthai.com does) and bound retries tightly. A is the most tempting trap because learners often assume proxy-cache OSS supports strategy: redis and think raising Kong's timeout prevents Cloudflare 524.|||C đúng: (1) Bật cache trên tuyến cá nhân có đăng nhập như /bookings/me (hoặc gắn nhãn public như D) gây rò dữ liệu chéo giữa các tài khoản — chỉ gắn proxy-cache cho tuyến GET công khai dùng chung như /rooms, còn tuyến riêng tư phải đánh dấu Cache-Control: private, no-store. (2) Trên bản Apache-2.0 kong:3.9 OSS, proxy-cache chỉ có kho strategy: memory nằm trong RAM từng node (proxy-cache-advanced hỗ trợ Redis là bản trả phí Enterprise, khiến A sai), nên gw-1 và gw-2 mỗi node bị MISS đúng một lượt đầu để ấm cache rồi mới HIT dưới 1 ms — đó là hành vi bình thường chứ không phải hỏng cache (khiến B sai). (3) Trình duyệt chặn ngay nếu thấy hai header Access-Control-Allow-Origin trùng nhau (giữ CORS ở cả Kong và Express như A chắc chắn lỗi, còn đặt dấu * đi kèm Credentials: true ở B vi phạm đặc tả CORS!): hãy cấu hình CORS tập trung ở đúng một nơi là gateway và gỡ ở backend. (4) Nâng timeout của Kong lên 300 giây (A) không vượt qua được ngưỡng cắt ~100–125 giây 524 của Cloudflare, còn nhân chéo retry ở client và gateway (B biến 5 x 5 thành hàng chục lượt gọi!) gây bão retry — phải chuyển việc AI 140 giây sang chạy nền/hỏi lại hoặc stream (đúng cách làm thực tế trên cuongthai.com) và siết chặt retry. A là bẫy dễ nhầm nhất vì nhiều bạn tưởng proxy-cache OSS có sẵn strategy: redis và nghĩ tăng timeout ở Kong sẽ hết lỗi 524 của Cloudflare."
          },
          {
            "question": "At 10:15 AM on production, LabFlow's on-call pager fires during a traffic spike, and an incident review uncovers four observability flaws on kong:3.9 OSS: (1) the error-rate alert combines HTTP 429 with 5xx, waking engineers whenever a bot gets rate-limited; (2) Prometheus /metrics is exposed on public proxy port :8000 with per_consumer: true across 20,000 mobile users, leaking internal service names and spiking Prometheus RAM; (3) JSON access logs record full Authorization: Bearer ... and x-api-key headers; (4) backend errors inside rooms-svc cannot be linked to Kong logs, and Kong blindly trusts client-supplied traceparent / X-Request-Id headers. Which observability fix addresses all four?|||Lúc 10:15 sáng trên production, chuông trực sự cố của LabFlow reo inh ỏi giữa lúc tải tăng, và cuộc rà soát phát hiện bốn lỗ hổng quan sát trên kong:3.9 OSS: (1) cảnh báo tỉ lệ lỗi cộng gộp HTTP 429 chung với 5xx, dựng kỹ sư dậy mỗi khi một bot bị chặn rate limit; (2) đường dẫn /metrics của Prometheus đang mở ngay trên cổng proxy công khai :8000 kèm per_consumer: true cho 20.000 người dùng di động, vừa lộ tên service nội bộ vừa làm RAM Prometheus phình to; (3) access log JSON ghi nguyên chuỗi Authorization: Bearer ... và x-api-key; (4) lỗi ở tầng sâu rooms-svc không nối được với log Kong, đồng thời Kong tin mù header traceparent / X-Request-Id do client gửi lên. Bộ chỉnh sửa quan sát nào xử lý trọn cả bốn?",
            "options": [
              "Separate 429 from 5xx alerts (watch per-route p95/p99), move /metrics off public :8000 onto internal Status API :8100 without high-cardinality per_consumer, redact Authorization/x-api-key in logs, and sanitize correlation ID & traceparent at the edge|||Tách cảnh báo 429 khỏi 5xx (theo dõi p95/p99 từng route), dời /metrics khỏi :8000 sang Status API nội bộ :8100 và tắt per_consumer gây nổ nhãn, che Authorization/x-api-key trong log, và làm sạch correlation ID cùng traceparent tại biên",
              "Keep 429 merged with 5xx because both represent non-200 responses, leave /metrics on public :8000 under a hard-to-guess URL path, keep raw Authorization headers in Loki logs so engineers know which account failed, and monitor only global average latency across all routes|||Giữ nguyên gộp 429 chung với 5xx vì cả hai đều là phản hồi khác 200, để /metrics trên cổng công khai :8000 dưới một đường dẫn khó đoán, giữ nguyên header Authorization trong log Loki để kỹ sư biết tài khoản nào lỗi, và chỉ theo dõi độ trễ trung bình toàn cục của mọi route",
              "Keep per_consumer: true for all 20,000 mobile accounts on public :8000 so Grafana shows per-user charts, trust client-supplied traceparent and X-Request-Id headers at the public edge so mobile apps inject spans into internal traces, and disable access logs entirely to avoid credential leaks|||Giữ per_consumer: true cho đủ 20.000 tài khoản di động trên cổng công khai :8000 để Grafana vẽ biểu đồ từng người, tin header traceparent và X-Request-Id từ client ngoài biên để app di động tự chèn span vào trace nội bộ, và tắt sạch access log để khỏi rò khoá",
              "Turn off Kong's Status API :8100 and prometheus plugin to save memory, let public Grafana Cloud scrape Kong's Admin API :8001 directly over the Internet, and correlate Kong errors with Spring Boot and Node.js failures manually by comparing wall-clock timestamps|||Tắt Status API :8100 cùng plugin prometheus của Kong cho đỡ tốn RAM, cho Grafana Cloud từ Internet cào thẳng vào Admin API :8001 của Kong, và đối chiếu lỗi giữa Kong với Spring Boot cùng Node.js bằng tay theo dấu thời gian đồng hồ"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "A is right: (1) HTTP 429 means your rate limiter is WORKING and protecting the system — mixing 429 with 5xx (B) causes false-alarm pager fatigue and masks real upstream failures! Also watch per-route p95/p99 latency (global average in B hides a 2-second tail on POST /bookings behind thousands of fast 5 ms GET /rooms hits). (2) Exposing /metrics on public :8000 (B, C) leaks route/service topology (and scraping Admin API :8001 over the Internet in D is catastrophic!): serve /metrics strictly on Kong's read-only internal Status API (:8100 on an ops/internal network), and disable per_consumer: true when consumers number in the tens of thousands because high-cardinality time series explode Prometheus memory (C). (3) Never log raw Authorization or x-api-key credentials (B turns Loki/ELK into a credential store!), and never turn off access logs completely (C blinds incident triage): redact sensitive headers instead. (4) At the public edge, do not blindly trust spoofed client traceparent/X-Request-Id headers (C lets attackers pollute trace graphs or forge audit trails): let the gateway generate/sanitize the correlation ID and trace context and propagate it to Spring Boot and Node.js (manual timestamp matching in D collapses under concurrent traffic). B is the most tempting trap because junior teams routinely lump all non-200 codes together and leave raw headers in logs 'for easier debugging'.|||A đúng: (1) Mã HTTP 429 nghĩa là bộ giới hạn lượt gọi đang HOẠT ĐỘNG ĐÚNG để bảo vệ hệ thống — trộn 429 vào cảnh báo 5xx (B) vừa gây báo động giả đánh thức người trực vừa làm mờ sự cố hỏng backend thật! Đồng thời phải soi độ trễ p95/p99 theo từng route (trung bình toàn cục ở B sẽ giấu biệt đuôi 2 giây của POST /bookings sau hàng nghìn lượt GET /rooms 5 ms). (2) Mở /metrics trên cổng công khai :8000 (B, C) làm lộ sơ đồ service/route nội bộ (còn mở Admin API :8001 ra Internet cho Grafana cào ở D thì càng thảm hoạ!): phải phục vụ /metrics duy nhất qua Status API chỉ đọc nội bộ (:8100 trên mạng vận hành), và tắt per_consumer: true khi có hàng chục nghìn người dùng để tránh nổ lực lượng nhãn làm tràn RAM Prometheus (C). (3) Tuyệt đối không ghi nguyên Authorization hay x-api-key vào log (B biến kho Loki/ELK thành kho chứa khoá sống!), cũng không tắt hẳn access log (C làm mù hoàn toàn lúc điều tra sự cố): hãy che ([REDACTED]) các header nhạy cảm. (4) Ngay ở biên công khai, không tin mù header traceparent/X-Request-Id từ client (C cho kẻ xấu bơm rác vào cây trace): hãy để gateway sinh/làm sạch correlation ID và ngữ cảnh trace rồi truyền xuyên xuống Spring Boot và Node.js (so dấu giờ bằng tay như D vô vọng khi có nhiều request chạy song song). B là bẫy dễ nhầm nhất vì nhiều đội mới hay gom chung mọi mã khác 200 vào một cảnh báo và để nguyên header trong log cho 'dễ debug'."
          },
          {
            "question": "You roll out booking-service v2 behind kong:3.9 OSS alongside v1. Three snags hit the team: (1) adding - name: canary in kong.yml fails on Apache-2.0 kong:3.9 OSS; (2) after shifting 10% of traffic to v2, v2 has a bug returning HTTP 500 on 50% of its calls, yet the team's single aggregate route 5xx chart shows only 5% overall and misses the broken canary; (3) meanwhile, non-critical ai-recommend-svc slows to 900 ms (gray failure) and blocks booking threads, while a passive-only health check never detects when an ejected replica recovers. Which release and resilience plan solves all three?|||Bạn triển khai booking-service v2 sau kong:3.9 OSS song song với v1. Ba trục trặc ập tới: (1) thêm - name: canary vào kong.yml bị lỗi trên bản Apache-2.0 kong:3.9 OSS; (2) sau khi chuyển 10% lưu lượng sang v2, v2 gặp lỗi trả HTTP 500 trên tới 50% số lượt gọi của riêng nó, nhưng biểu đồ 5xx gộp chung cả route chỉ hiện 5% nên cả đội bỏ lọt bản canary hỏng; (3) đồng thời, service phụ không thiết yếu ai-recommend-svc chậm hẳn xuống 900 ms (hỏng xám) làm nghẽn luồng đặt lịch, còn kiểm tra sức khoẻ chỉ dùng kiểu bị động không tự phát hiện lúc một bản sao đã hồi phục. Kế hoạch phát hành và chịu lỗi nào giải quyết trọn cả ba?",
            "options": [
              "Activate the paid canary plugin on Apache-2.0 kong:3.9 OSS via KONG_PLUGINS=bundled,canary, watch only the combined route 5xx metric to avoid noisy dashboards, and retry ai-recommend-svc 5 times before returning 500 for the whole booking|||Kích hoạt plugin trả phí canary ngay trên Apache-2.0 kong:3.9 OSS bằng KONG_PLUGINS=bundled,canary, chỉ theo dõi chỉ số 5xx gộp chung cả route để bảng điều khiển gọn nhẹ, và thử lại ai-recommend-svc 5 lần trước khi trả 500 cho cả lượt đặt lịch",
              "Cut 100% of users from v1 to v2 immediately so any error stands out on the aggregate chart, rely on Kong's passive health check to fabricate fallback JSON for ai-recommend-svc, and skip active probes because passive checks automatically poll ejected targets every 5 seconds|||Chuyển thẳng 100% người dùng từ v1 sang v2 ngay lập tức để lỗi hiện rõ trên biểu đồ gộp, dựa vào passive health check của Kong để tự chế JSON dự phòng cho ai-recommend-svc, và bỏ kiểm tra chủ động vì passive check tự gửi gói dò tới target đã loại mỗi 5 giây",
              "Split canary via OSS target weights (90/10 after header QA), watch RED metrics split by v1 vs. v2 with auto-rollback to 100/0, pair passive with active health checks, and add a tight timeout + empty fallback for ai-recommend-svc|||Chia canary bằng trọng số target OSS (90/10 sau khi QA theo header), tách chỉ số RED theo v1 vs v2 kèm quay lui tự động 100/0, ghép passive với active health check, và đặt timeout ngắn + trả gợi ý rỗng cho ai-recommend-svc",
              "Start canary at 50/50 weights while retiring /v1 immediately without Deprecation/Sunset notice, and configure Kong's passive health check to mark targets unhealthy on HTTP 400 and 404 responses so bad client inputs eject healthy replicas from rotation|||Mở canary ngay ở tỉ lệ 50/50 đồng thời tắt thẳng /v1 mà không có lịch ngừng hỗ trợ (Deprecation/Sunset), và cấu hình passive health check của Kong đánh dấu target hỏng cả trên mã HTTP 400 và 404 để request sai từ client loại các bản sao khoẻ khỏi vòng quay"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "C is right: (1) Kong's canary plugin belongs to Kong Enterprise (not bundled in Apache-2.0 kong:3.9 OSS, making A false!). On kong:3.9 OSS, teams run internal QA via header-based routing first, then split public canary traffic using upstream target weights (e.g., 90 for v1 and 10 for v2 — NOT jumping straight to 100% in B or 50/50 while breaking v1 without deprecation notice in D!). (2) Aggregate route metrics disguise severe canary failure (50% error on 10% traffic = 5% combined, or 1% at 2% traffic): you MUST split error rate and p95 latency by version (v1 vs. v2) and attach a pre-written rollback rule that flips weights back to 100/0 immediately when v2 breaches its SLO. (3) Kong's passive health checks observe live traffic and eject unhealthy 5xx/timeout targets (NEVER count client 400/404 errors as unhealthy in D, or one bad user can take down your whole pool!), and passive checks do NOT probe ejected targets on their own (making B false) — pair them with active health checks so recovered replicas rejoin automatically. Finally, Kong's passive health check is an upstream circuit breaker, NOT an app fallback generator (B): protect core bookings from a slow optional ai-recommend-svc with a tight timeout and graceful degradation (return core booking data with recommendations: [] instead of 5 retries + 500 as in A). A is the most tempting trap because developers often try to load Enterprise plugin names into Kong OSS and underestimate how badly aggregate metrics hide canary failures.|||C đúng: (1) Plugin canary của Kong thuộc bản trả phí Enterprise (không có trong ảnh Apache-2.0 kong:3.9 OSS, khiến A sai!). Trên kong:3.9 OSS, các đội cho QA thử trước bằng tuyến khớp header, rồi chia lưu lượng canary công khai bằng trọng số (weight) của target trong upstream (ví dụ 90 cho v1 và 10 cho v2 — KHÔNG cắt thẳng 100% như B hay đẩy 50/50 rồi tắt đột ngột v1 không báo trước như D!). (2) Chỉ số gộp cả route sẽ che giấu bản canary chết nặng (lỗi 50% trên 10% lưu lượng chỉ hiện 5% tổng, hoặc 1% nếu mới mở 2%): BẮT BUỘC tách tỉ lệ lỗi và độ trễ p95 theo từng phiên bản (v1 vs v2) kèm quy tắc quay lui viết sẵn đưa trọng số về 100/0 ngay khi v2 vượt ngưỡng. (3) Passive health check của Kong quan sát lưu lượng thật để loại target lỗi 5xx/timeout (TUYỆT ĐỐI không đưa mã lỗi client 400/404 vào ngưỡng đánh hỏng như D, kẻo một client gửi sai đánh sập cả cụm!), và passive check KHÔNG tự gửi gói dò tới target đã bị loại (khiến B sai) — phải ghép thêm active health check để bản sao hồi phục tự quay lại vòng quay. Cuối cùng, passive health check của Kong là cầu dao loại upstream, KHÔNG tự chế dữ liệu dự phòng ứng dụng (B): hãy đặt timeout ngắn và xuống cấp nhẹ nhàng cho service phụ ai-recommend-svc (trả dữ liệu đặt lịch cốt lõi kèm danh sách gợi ý rỗng thay vì retry 5 lần rồi trả 500 như A). A là bẫy dễ nhầm nhất vì nhiều bạn hay gọi nhầm tên plugin Enterprise trên Kong OSS và quên rằng trung bình gộp che mất lỗi canary."
          },
          {
            "question": "Before launching a 3-node stateless kong:3.9 OSS (DB-less) cluster across 3 Availability Zones, a production-readiness audit flags four severe risks: (1) kong.yml stores plaintext redis_password in Git, and the team plans to add {vault://hcv/...} plus KONG_ENFORCE_RBAC=on directly on kong:3.9 OSS; (2) CI runs deck file validate (green) and pushes POST /config to all 3 nodes at once through an Admin API proxied behind public :8000 (risking a correlated outage + self-lockout rollback deadlock like Meta's 04/10/2021 outage and cuongthai.com's 18/08/2026 & 02/07/2026 incidents); (3) Docker Compose opens ports: [\"8001:8001\"] on 0.0.0.0:8001 and pulls mutable kong:latest with only GET /health -> 200 checked; (4) dev laptops share the production secret store (echoing the common incident). Which hardening plan fixes all four?|||Trước ngày đưa cụm 3 node kong:3.9 OSS không trạng thái (DB-less) trải trên 3 Availability Zone lên production, buổi kiểm toán sẵn sàng gắn bốn cờ đỏ nghiêm trọng: (1) kong.yml lưu trần redis_password trong Git, và đội định thêm {vault://hcv/...} cùng KONG_ENFORCE_RBAC=on thẳng lên kong:3.9 OSS; (2) CI chạy deck file validate (xanh) rồi đẩy POST /config đồng loạt lên cả 3 node qua một Admin API đi XUYÊN QUA cổng công khai :8000 (nguy cơ sập đồng loạt + tự khoá đường quay lui như bài học Meta 04/10/2021 và sự cố 18/08/2026, 02/07/2026 trên cuongthai.com); (3) Docker Compose mở ports: [\"8001:8001\"] gắn 0.0.0.0:8001 và kéo tag trôi kong:latest rồi chỉ kiểm GET /health -> 200; (4) laptop dev dùng chung kho bí mật production (nhắc đúng sự cố hay gặp). Kế hoạch gia cố nào giải quyết trọn cả bốn?",
            "options": [
              "Keep KONG_ENFORCE_RBAC=on and {vault://hcv/...} because both work natively in Apache-2.0 kong:3.9 OSS, keep 0.0.0.0:8001 exposed because DB-less Admin API is harmlessly read-only, and trust deck file validate to block semantic config bugs across all 3 nodes|||Giữ nguyên KONG_ENFORCE_RBAC=on và {vault://hcv/...} vì cả hai đều chạy sẵn trên Apache-2.0 kong:3.9 OSS, giữ mở 0.0.0.0:8001 vì Admin API của DB-less chỉ đọc vô hại, và tin deck file validate đủ chặn lỗi nghiệp vụ trên cả 3 node",
              "Switch all 3 nodes to a single shared PostgreSQL database on one VPS so deck gateway sync writes atomically without needing Ring 0 smoke tests, keep kong:latest so every container restart grabs CVE fixes automatically, and check only GET /health -> 200 after upgrades|||Đổi cả 3 node sang dùng chung một cụm PostgreSQL trên một VPS để deck gateway sync ghi nguyên tử không cần smoke test Vòng 0, giữ kong:latest để mỗi lần khởi động lại tự lấy bản vá CVE, và chỉ cần kiểm GET /health -> 200 sau nâng cấp",
              "Keep the Admin API rollback route behind public :8000 with an unlimited rate-limit exception so CI always gets through, bake production secrets directly into Docker image layers to remove Vault, and share production secrets with dev laptops so environments match 100%|||Giữ đường quay lui Admin API sau cổng công khai :8000 kèm ngoại lệ không giới hạn lượt gọi để CI luôn đi lọt, nướng thẳng bí mật production vào lớp ảnh Docker để bỏ Vault, và dùng chung kho bí mật production với laptop dev cho môi trường giống nhau 100%",
              "Use {vault://env/...} + isolated dev/staging/prod loaders and GitOps RBAC on kong:3.9 OSS, keep Admin API strictly Out-of-Band (never 0.0.0.0:8001 or via :8000), roll out via Ring 0 + positive/negative smoke tests, and pin @sha256:... digests with /status/ready drains|||Dùng {vault://env/...} + bộ nạp tách dev/staging/prod và GitOps RBAC trên kong:3.9 OSS, đặt Admin API hoàn toàn ngoài băng (cấm 0.0.0.0:8001 hay qua :8000), đẩy qua Vòng 0 + smoke test dương/âm tính, và ghim @sha256:... kèm rút tải /status/ready"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "D is right: (1) On Apache-2.0 kong:3.9 OSS, native Admin RBAC (KONG_ENFORCE_RBAC=on) and direct remote Vault backends (hcv/aws/gcp/azure) belong to Kong Enterprise (making A false). Use {vault://env/...} paired with external secret loaders (Docker Secrets / Vault Agent) strictly isolated across dev/staging/prod (preventing a common cross-env blast — never bake secrets into image layers or share prod secrets with dev laptops as in C!), plus GitOps RBAC (CODEOWNERS + CI-only deployer). (2) DB-less Admin API is NOT harmlessly read-only — it exposes GET /config (leaking keys/topology) AND POST /config (full RAM takeover!), so never publish 0.0.0.0:8001 (A), and never route rollback through public :8000 (an unlimited rate limit in C cannot save a broken routing table — Meta 04/10/2021 taught why management must stay Out-of-Band). (3) YAML schema checks (deck file validate in A) and a single shared DB (B) do NOT stop correlated semantic bugs (wrong host, flipped strip_path — cuongthai.com 02/07/2026 & 18/08/2026): isolate Ring 0 first and verify BOTH positive (200) and negative (401/403/hidden version banner) live smoke tests before fleet rollout. (4) Pin immutable kong:3.9.5@sha256:... digests instead of mutable kong:latest (B) and drain each node cleanly via /status/ready -> 503 during rolling upgrades. A is the most tempting trap because learners frequently assume Enterprise docs apply to kong:3.9 OSS and underestimate POST /config in DB-less mode.|||D đúng: (1) Trên bản Apache-2.0 kong:3.9 OSS, Admin RBAC tích hợp (KONG_ENFORCE_RBAC=on) và các backend Vault từ xa trực tiếp (hcv/aws/gcp/azure) thuộc bản trả phí Kong Enterprise (khiến A sai). Hãy dùng {vault://env/...} đi kèm bộ nạp bí mật ngoài (Docker Secrets / Vault Agent) tách cứng dev/staging/prod (tránh lặp lại sự cố dùng nhầm khoá prod hay gặp — tuyệt đối không nướng bí mật vào ảnh Docker hay chia sẻ kho prod cho laptop dev như C!), kết hợp GitOps RBAC (CODEOWNERS + chỉ CI ghi). (2) Admin API ở DB-less KHÔNG hề chỉ đọc vô hại — nó mở cả GET /config (lộ khoá/hạ tầng) LẪN POST /config (chiếm trọn RAM!), nên cấm mở 0.0.0.0:8001 (A), và cấm cho đường quay lui đi qua cổng công khai :8000 (nới rate limit ở C vô ích khi bảng route đã gãy — vụ Meta 04/10/2021 chứng minh kênh cứu hộ phải luôn ngoài băng). (3) Kiểm cú pháp YAML (deck file validate ở A) hay gom về 1 CSDL chung (B) KHÔNG chặn được lỗi nghiệp vụ lan đồng loạt (sai host, lật strip_path — đúng bài học 02/07/2026 và 18/08/2026 của cuongthai.com): phải cô lập Vòng 0 trước rồi chạy CẢ smoke test dương tính (200) lẫn âm tính (401/403/ẩn banner phiên bản) trước khi mở rộng toàn cụm. (4) Ghim digest bất biến kong:3.9.5@sha256:... thay vì tag trôi kong:latest (B) và rút tải êm từng node qua /status/ready -> 503 khi nâng cấp cuốn chiếu. A là bẫy dễ nhầm nhất vì người học hay áp nguyên tài liệu Enterprise sang kong:3.9 OSS và quên mất POST /config vẫn mở ở chế độ DB-less."
          },
          {
            "question": "In a final-round backend / platform engineering interview, you have 5 minutes at the whiteboard: 'Design a production-grade API Gateway for LabFlow (Node.js Rooms + Spring Boot Bookings + Notifications) handling 20,000 peak QPS across web and mobile clients, with Free/Pro quotas, zero-downtime canary releases, and defense against bypass and outage.' Which 5-minute whiteboard approach and production acceptance checklist earns top marks?|||Ở vòng phỏng vấn cuối vị trí kỹ sư backend / platform, người phỏng vấn cho bạn 5 phút đứng bảng: 'Hãy thiết kế một API Gateway chuẩn production cho LabFlow (service Rooms bằng Node.js + service Bookings bằng Spring Boot + Notifications) chịu 20.000 QPS lúc cao điểm từ web và di động, có gói Free/Pro, phát hành canary không gián đoạn, chống đi vòng và chống sập.' Cách trình bày 5 phút cùng bộ tiêu chí nghiệm thu nào ghi điểm tối đa?",
            "options": [
              "Spend all 5 minutes writing full Lua plugin code from memory while drawing one 'API Gateway' magic box exposed to the Internet with a single database behind it, skipping capacity sizing, Redis failure modes, and internal network boundaries|||Dành trọn 5 phút viết mã Lua plugin từ trí nhớ trong khi vẽ đúng một chiếc hộp ma thuật 'API Gateway' nối thẳng ra Internet với một CSDL duy nhất phía sau, bỏ qua ước lượng tải, kịch bản hỏng Redis và ranh giới mạng nội bộ",
              "Size N+1 multi-AZ stateless nodes, draw Edge/WAF -> Gateway (auth, header strip, atomic Redis quotas, selective cache) -> private backends keeping BOLA, isolate Out-of-Band GitOps/Ring 0 + Status API RED (v1/v2, redacted logs), and close with security, Redis-down, and canary-rollback gates|||Ước lượng N+1 node không trạng thái đa AZ, vẽ Edge/WAF -> Gateway (auth, gột header, quota Redis nguyên tử, cache chọn lọc) -> backend mạng riêng giữ BOLA, tách GitOps/Vòng 0 ngoài băng + Status API RED (v1/v2, che log), và chốt bằng kiểm thử bảo mật, tắt Redis và quay lui canary",
              "Put all business logic, SQL queries, and BOLA ownership checks inside gateway plugins so Node.js and Spring Boot become dumb storage layers, use policy: local rate limiting to save Redis round-trips, and gate canary releases on a single global average latency chart|||Đưa toàn bộ logic nghiệp vụ, truy vấn SQL và kiểm quyền sở hữu BOLA vào trong plugin gateway để Node.js và Spring Boot chỉ còn là lớp lưu trữ thụ động, dùng rate limit policy: local để khỏi tốn bước gọi Redis, và duyệt canary chỉ bằng một biểu đồ độ trễ trung bình toàn cục",
              "Skip the gateway completely by giving web and mobile apps direct public IP addresses to Node.js (:3001) and Spring Boot (:8080), rely on browser CORS headers to stop unauthorized callers and DDoS floods, and push changes by SSH-ing into production to live-edit nginx.conf|||Bỏ hẳn gateway bằng cách cấp IP công khai trực tiếp của Node.js (:3001) và Spring Boot (:8080) cho web và app di động, dựa vào header CORS trên trình duyệt để chặn kẻ gọi trái phép lẫn lũ DDoS, và triển khai thay đổi bằng cách SSH thẳng lên production sửa nóng nginx.conf"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "B is right: Strong System Design answers follow the exact 5-minute structure and 6-pillar Capstone acceptance standard taught in Chapter 9: (1) clarify requirements and do quick back-of-the-envelope N+1 capacity sizing across independent AZs (never a single magic SPOF box as in A!); (2) draw the explicit North–South request pipeline — Edge/CDN/WAF -> 2+ stateless Gateway nodes (routing, auth + header sanitization, atomic Redis quotas with route-level fail-open/closed, selective public cache, single-place CORS) -> private internal backends that STILL enforce BOLA/business logic (putting SQL/business logic inside gateway plugins in C turns the gateway into a brittle distributed monolith, while policy: local fails across nodes); (3) separate the Control Plane (declarative GitOps, Ring 0 smoke tests, Out-of-Band Admin API) and Observability (internal Status API /metrics, RED split by route and v1/v2, redacted logs, edge correlation ID/tracing); (4) close with measurable production acceptance gates — positive/negative auth tests, Redis chaos failover drill, and automated canary 90/10 -> 100/0 rollback (never SSH live-editing or trusting CORS against DDoS as in D). A is the most tempting trap because candidates who know a tool well often dive straight into low-level code/flags before establishing architecture boundaries, failure modes, and observability.|||B đúng: Một câu trả lời System Design xuất sắc đi đúng khung 5 phút và 6 trụ cột nghiệm thu Capstone của Chương 9: (1) chốt yêu cầu và ước lượng nhanh quy mô N+1 node trên nhiều AZ độc lập (tuyệt đối không vẽ một hộp ma thuật SPOF đơn lẻ như A!); (2) vẽ rõ đường đi Bắc–Nam — Edge/CDN/WAF -> 2+ node Gateway không trạng thái (định tuyến, kiểm vé + gột header, hạn mức Redis nguyên tử tách fail-open/closed theo tuyến, cache chọn lọc tuyến công khai, CORS một chỗ) -> backend mạng riêng vẫn tự giữ kiểm quyền BOLA và logic nghiệp vụ (nhét SQL/logic nghiệp vụ vào plugin gateway như C biến gateway thành monolith phân tán mong manh, còn policy: local sai trên cụm nhiều node); (3) tách riêng Mặt phẳng điều khiển (GitOps khai báo, Vòng 0 + smoke test, Admin API ngoài băng) và Quan sát (Status API /metrics nội bộ, chỉ số RED tách theo route và v1/v2, che log nhạy cảm, correlation ID/tracing từ biên); (4) chốt bằng bộ cổng nghiệm thu đo được — kiểm thử bảo mật dương/âm tính, diễn tập tắt/bật Redis và cửa quay lui canary 90/10 -> 100/0 (không bao giờ SSH sửa nóng hay tin CORS chống DDoS như D). A là bẫy dễ nhầm nhất vì nhiều ứng viên quen tay với một công cụ thường lao thẳng vào mã chi tiết hoặc tên cờ cấu hình mà quên vẽ ranh giới kiến trúc, kịch bản hỏng và quan sát."
          }
        ]
      },
    },
  ],
};
