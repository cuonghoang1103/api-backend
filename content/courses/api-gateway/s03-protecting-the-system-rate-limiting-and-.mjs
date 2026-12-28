/**
 * api-gateway — Chapter 3 — Protecting the system: rate limiting and quotas / Chương 3 — Bảo vệ hệ thống: giới hạn lượt gọi
 * Soạn: Gemini Neon (agy gemini-4-neon-high) theo scratchpad agy-a-api-gateway/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật, URL GET 200, link bài có thật, chống trùng DA-CO.md)
 * · soát kiến thức Gemini Carbon (agy gemini-4-carbon-high). Ghép bằng ghep.mjs 2026-12-28T04:52. GIỮ slug + title chương (seeder neo bằng chúng).
 */
export default {
  title: "Chapter 3 — Protecting the system: rate limiting and quotas|||Chương 3 — Bảo vệ hệ thống: giới hạn lượt gọi",
  description: "Chặn lạm dụng và giữ hệ thống sống khi đông.",
  lessons: [
    {
      title: "3.1 — Rate limiting algorithms|||3.1 — Thuật toán giới hạn lượt gọi",
      slug: "api-gateway-3-1-thuat-toan",
      type: "LESSON",
      isFreePreview: true,
      description: "So sánh bốn thuật toán giới hạn lượt gọi ở tầng API Gateway (Fixed Window, Sliding Window Log/Counter, Token Bucket, Leaky Bucket) trên cùng một luồng request, hiểu lỗ hổng đánh mép, bài toán RAM/độ trễ và ranh giới plugin rate-limiting của Kong 3.9 OSS.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 3 · Lesson 3.1 · Protecting the System: Rate Limiting &amp; Quotas</span>
<h2>Four rate limiting algorithms at the gateway: one traffic stream, four very different behaviors</h2>
<p class="lead">Across Chapter 2, your API Gateway learned to verify <em>who</em> is knocking and which routes they are allowed to enter. Yet an authenticated user with a valid API key or JWT can still bring your entire backend down — with a buggy retry loop, a mobile screen firing parallel calls, or a scraper abusing an expensive endpoint. This lesson pits all four classic rate limiting algorithms — <strong>Fixed Window</strong>, <strong>Sliding Window</strong> (Log and Counter), <strong>Token Bucket</strong>, and <strong>Leaky Bucket</strong> — against the exact same request streams so you can choose the right one for each route across real-world gateways, and see clearly what <code>kong:3.9</code> OSS actually supports (Fixed Window only) versus when you need multi-window approximation, custom Lua/Redis, Kong Enterprise, Nginx, or AWS API Gateway.</p>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/redis/learn?lessonSlug=rd-3-5-gioi-han-tan-suat">Redis 3.5 (Rate limiting, four ways)</a>, <a href="/courses/api-design/learn?lessonSlug=api-5-3-rate-limit">API Design 5.3 (Rate limiting and quotas: token bucket, RateLimit headers, proxy trap)</a>, and <a href="/courses/nginx/learn?lessonSlug=nginx-7-1-limit-req">Nginx 7.1 (<code>limit_req</code> burst modes)</a>: you already know the basic definitions of the four limiters, how Token Bucket refills lazily, how <code>RateLimit-*</code> / <code>Retry-After</code> headers work, and why <code>trust proxy</code> matters behind a reverse proxy. Rather than repeating those fundamentals, this lesson keeps each algorithm recap to a few lines and focuses on <strong>head-to-head behavior on identical traffic timelines, per-route selection, counting-key tradeoffs, and the real limits of <code>kong:3.9</code> OSS</strong>.</p></div>

<h3>The revolving turnstile at reception — why one gateway needs different rate limiters per route</h3>
<p>Return to our multi-company office building analogy. After the receptionist checks badges (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-2-1-key-auth">Lesson 2.1</a>) and floor permissions (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-2-4-acl-mtls">Lesson 2.4</a>), you install a <strong>revolving turnstile</strong> (<strong>rate limiter</strong>) at the front gate so elevators and offices inside do not jam. Watching real traffic reveals three conflicting needs:</p>
<ul>
  <li><strong>Boundary spikes:</strong> 5 people sprint through at <code>09:00:59</code> and 5 more at <code>09:01:01</code> — each calendar minute saw 5, yet <strong>10 people jammed the elevator in 2 seconds</strong>.</li>
  <li><strong>Legitimate bursts:</strong> A student opens the LabFlow mobile app after sitting idle and the home screen fires 4 parallel calls — should all 4 pass instantly or queue one by one?</li>
  <li><strong>Fragile upstreams:</strong> An AI endpoint can safely handle only 1 prompt every 200 ms; 5 simultaneous prompts crash the worker.</li>
</ul>
<p>Running rate limiting at the API Gateway stops excess calls <em>before</em> they touch backend CPU, JVM threads, or PostgreSQL connections — and lets you assign the right limiter behavior to each route profile.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1 — Key</span><span class="lz-t">Resolve counting key</span><span class="lz-d">Auth plugins (<code>key-auth</code>, <code>jwt</code>) bind the request to a Consumer (or client IP on public routes).</span></div>
  <div class="lz-step"><span class="lz-k">Step 2 — Decide</span><span class="lz-t">Run route algorithm</span><span class="lz-d">Gateway checks that key&#39;s state under the route&#39;s chosen limiter (window or bucket).</span></div>
  <div class="lz-step"><span class="lz-k">Step 3a — Allow</span><span class="lz-t">Forward (or pace) to upstream</span><span class="lz-d">Passes straight through — or waits its turn in a Leaky Bucket queue — while returning quota headers.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3b — Reject</span><span class="lz-t">Stop with HTTP 429</span><span class="lz-d">Gateway blocks immediately with <code>429 Too Many Requests</code> (RFC 6585) + standard HTTP <code>Retry-After</code> — <strong>0 hits</strong> reach upstream.</span></div>
</div>

<div class="note-ct"><strong>Real-world connection to cuongthai.com:</strong> On <code>cuongthai.com</code>, AI Q&amp;A anti-spam protection enforces layered limits — questions per minute, questions per day, and questions per day per IP — counting each user <em>question</em> (the incoming HTTP request) rather than internal LLM tool-call loops. Enforcing limits at the front door keeps a single runaway client from exhausting daily AI cost caps or starving the 6 GB VPS.</div>

<h3>1. Fixed Window — the 2x boundary gap and how Kong 3.9 OSS mitigates it</h3>
<p><em>Quick recap (<a href="/courses/redis/learn?lessonSlug=rd-3-5-gioi-han-tan-suat">Redis 3.5</a>):</em> <strong>Fixed Window</strong> buckets time into rigid calendar slices (<code>winId = Math.floor(nowMs / windowMs)</code>) with one counter per key (<code>O(1)</code> RAM) that snaps to zero at every boundary. At the gateway, its weakness is the <strong>Boundary Burst</strong>: with a <code>5 req/s</code> limit, 5 calls at <code>900..980 ms</code> plus 5 calls at <code>1010..1090 ms</code> all receive <code>200 OK</code>, slamming Spring Boot and PostgreSQL with <strong>2x your configured rate (10 requests in 190 ms)</strong>.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Window 0 (0–999 ms)</span><span class="lz-t">5 reqs at 900–980 ms</span><span class="lz-d">Counter climbs <code>1 → 5</code>. All 5 pass (<code>200 OK</code>). Window 0 is now full.</span></div>
  <div class="lz-step"><span class="lz-k">Clock tick (1000 ms)</span><span class="lz-t">Counter resets to 0</span><span class="lz-d">Window 1 starts with a clean slate; Fixed Window has zero memory of what happened 20 ms earlier.</span></div>
  <div class="lz-step"><span class="lz-k">Window 1 (1000–1999 ms)</span><span class="lz-t">5 reqs at 1010–1090 ms</span><span class="lz-d">Counter climbs <code>1 → 5</code> again. All 5 pass (<code>200 OK</code>).</span></div>
  <div class="lz-step"><span class="lz-k">Actual impact</span><span class="lz-t">10 reqs in 190 ms!</span><span class="lz-d">Upstream receives <strong>2x the intended burst</strong> across the boundary, spiking DB connections and tail latency.</span></div>
</div>

<p><strong>What <code>kong:3.9</code> OSS actually implements:</strong> The open-source <code>rate-limiting</code> plugin in <code>kong:3.9</code> OSS implements <strong>Fixed Window</strong> aligned to calendar intervals (<code>second</code>, <code>minute</code>, <code>hour</code>, <code>day</code>, <code>month</code>, <code>year</code>); its practical advantages are <code>O(1)</code> memory per key and a natural match for calendar-based quotas (such as <em>10,000 requests/day</em> in <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-3-3-quota-goi">Lesson 3.3</a>). Because Kong OSS has no built-in sliding window or token bucket, teams shrink Fixed Window&#39;s boundary blast radius by stacking a short window alongside a long window — e.g., <code>second: 3</code> <em>and</em> <code>minute: 60</code>.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — assuming a Fixed Window limit of &quot;60 requests/minute&quot; means &quot;1 request per second.&quot;</strong> Under a 1-minute Fixed Window, a client can blast 60 requests at <code>10:00:59</code> and another 60 requests at <code>10:01:00</code> — <strong>120 requests in 2 seconds</strong> — without triggering a single <code>429</code>! Always pair per-minute quotas with a short-window guard (like <code>second: 5</code>) on Kong OSS, or use Sliding Window / Token Bucket where available.</p></div>

<h3>2. Sliding Window — recovery behavior, real Redis ZSET RAM cost, and the Kong OSS boundary</h3>
<p><em>Quick recap (<a href="/courses/redis/learn?lessonSlug=rd-3-5-gioi-han-tan-suat">Redis 3.5</a>):</em> <strong>Sliding Window</strong> evaluates the rolling interval <code>[now - W, now]</code> to close the 2x boundary gap. It comes in two variants with sharply different gateway tradeoffs:</p>

<h4>Variant 2A: Sliding Window Log (exact timestamps — harsh lockout &amp; heavy RAM)</h4>
<p>Stores every accepted request&#39;s timestamp and prunes entries older than <code>nowMs - windowMs</code>. While 100% exact at boundaries, Demo 1 Scenario B exposes two production costs on a gateway: (1) memory grows linearly as <code>O(limit)</code> per active key, and (2) after spending 5 requests in a burst at <code>900..980 ms</code>, it enforces a harsh <strong>dead-silence penalty</strong> — even if the client immediately slows to a polite 1 req/200 ms, every call at <code>1200, 1400, 1600, 1800 ms</code> is still rejected until <code>1900 ms</code>.</p>

<h4>Variant 2B: Sliding Window Counter (weighted overlap — O(1) RAM &amp; smooth recovery)</h4>
<p>Stores only two integers per key — previous window count (<code>prevCount</code>) and current window count (<code>currCount</code>) — and weights the previous window by the overlap fraction:</p>

<pre><code class="language-text">prevWeight = (W - elapsed) / W
estimated  = prevCount * prevWeight + currCount
allow if (estimated + 1) &lt;= limit</code></pre>

<p>On our boundary burst (<code>limit = 5</code>, <code>W = 1000 ms</code>), at <code>t = 1010 ms</code> (<code>99%</code> overlap with Window 0), <code>estimated = 5 × 0.99 + 0 = 4.95</code>, so adding 1 yields <code>5.95 &gt; 5</code> and the gateway blocks immediately with <code>429</code>. As Window 1 advances (<code>1200..1800 ms</code>), <code>prevWeight</code> drops steadily (<code>0.8 → 0.2</code>), letting the client recover smoothly at 1 req/200 ms — using only <strong>O(1) memory</strong>.</p>

<p><strong>Back-of-the-envelope RAM comparison (Node array lower bound vs real Redis ZSET):</strong> Suppose your gateway serves <code>100,000</code> active consumers at <code>1,000 requests/minute</code> (assuming ~64 B key/hash-table overhead):</p>
<ul>
  <li><strong>Sliding Window Counter:</strong> <code>100,000 × (64 + 24 B) ≈ 8.4 MB</code> — effortlessly fits in memory on a small server.</li>
  <li><strong>Sliding Window Log in a raw Node.js number array (lower bound):</strong> At ~16 B per timestamp entry, <code>100,000 × (64 + 1,000 × 16 B) ≈ 1,532 MB (~1.5 GB)</code>. <strong>Treat ~1.5 GB strictly as a lower bound!</strong></li>
  <li><strong>Sliding Window Log in a real Redis Sorted Set (ZSET):</strong> A Redis ZSET combines a skiplist, a hash table, and a <em>unique</em> member string per entry (two requests can hit the same millisecond, so you cannot use the raw timestamp alone as the member). In practice each ZSET element costs roughly <strong>80–100 B</strong> — 5–6× larger than a raw Node array — pushing 100,000 keys × 1,000 entries to <strong>~7.6 GB at 80 B/entry, ~9.5–10 GB at 100 B/entry</strong>! That will quickly blow past a 6 GB VPS (like <code>cuongthai.com</code>).</li>
</ul>

<p><strong>Honest boundary in <code>kong:3.9</code> OSS:</strong> Kong&#39;s built-in sliding window (<code>window_type: sliding</code>) lives only in the paid Enterprise plugin <code>rate-limiting-advanced</code> — it is <em>not</em> included in free <code>kong:3.9</code> OSS. On an open-source stack, teams either stack short + long Fixed Windows in Kong OSS or run an atomic Redis Lua script (via Kong&#39;s <code>pre-function</code> / custom plugin, covered in <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-3-2-redis-cum">Lesson 3.2</a> and <a href="/courses/nodejs/learn?lessonSlug=nodejs-12-4-nguyen-tu-rate-limit-lock">Node.js 12.4</a>).</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — recording rejected <code>429</code> requests inside a Sliding Window Log, or using Log on high-limit routes.</strong> (1) If your code inserts rejected <code>429</code> timestamps into the log, an attacker sending 100 req/s locks out a legitimate user <em>forever</em> (the window never drains) while ballooning RAM without bound — only log <em>accepted</em> requests. (2) Never put Sliding Window Log on routes with high limits (hundreds/thousands per window); switch to Sliding Window Counter or Token Bucket for <code>O(1)</code> memory.</p></div>

<h3>3. Token Bucket vs Leaky Bucket — choosing burst UX vs flat upstream protection</h3>
<p><em>Quick recap (<a href="/courses/api-design/learn?lessonSlug=api-5-3-rate-limit">API Design 5.3</a> &amp; <a href="/courses/nginx/learn?lessonSlug=nginx-7-1-limit-req">Nginx 7.1</a>):</em></p>
<ul>
  <li><strong>Token Bucket</strong> holds up to <code>capacity</code> tokens and refills lazily at <code>refillRate</code> in <code>O(1)</code> memory (already built in Express in <a href="/courses/api-design/learn?lessonSlug=api-5-3-rate-limit">API Design 5.3</a>). Those two independent knobs let an idle mobile client burst up to <code>capacity</code> calls with <strong>0 ms added delay</strong> while capping the long-term average — the model used by <strong>AWS API Gateway</strong> (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-7-2-cloud">Lesson 7.2</a>).</li>
  <li><strong>Leaky Bucket</strong> drains at a strictly constant <code>leakRate</code> (e.g., 1 request every 200 ms). In real gateways it appears in two modes — be clear which one you mean:
    <ul>
      <li><strong>Traffic Shaping (Queue mode):</strong> <em>holds</em> excess requests in a first-in, first-out (<strong>FIFO</strong>) queue of size <code>capacity</code> and <em>releases them evenly</em> down to the backend (overflowing calls get <code>429</code> immediately). Our Demo 1 and Demo 2 implement this compactly using a single &quot;next allowed timestamp&quot; (<code>nextFreeMs</code>) per key.</li>
      <li><strong>Policing (Meter mode):</strong> <em>only measures</em> arrival rate and immediately forwards or rejects (<code>429</code>) without queuing — equivalent to Nginx&#39;s <code>limit_req ... burst=N nodelay</code> (<a href="/courses/nginx/learn?lessonSlug=nginx-7-1-limit-req">Nginx 7.1</a>) and mathematically similar to Token Bucket.</li>
    </ul>
  </li>
</ul>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Arrival at t = 0 ms</span><span class="lz-t">4 parallel requests hit gateway</span><span class="lz-d">LabFlow mobile app opens and fires 4 simultaneous calls.</span></div>
  <div class="lz-step"><span class="lz-k">Token Bucket</span><span class="lz-t">All 4 exit at t = 0 ms</span><span class="lz-d"><code>0ms, 0ms, 0ms, 0ms</code> added wait. Fastest UX, but backend absorbs a 4-request micro-burst.</span></div>
  <div class="lz-step"><span class="lz-k">Leaky Bucket (Queue)</span><span class="lz-t">1 exits every 200 ms</span><span class="lz-d">Requests exit at <code>0ms, +200ms, +400ms, +600ms</code>. Backend sees a perfectly flat stream, but the 4th call waits 600 ms.</span></div>
</div>

<p><strong>What if a Leaky Bucket queue is sized too deep?</strong> Protecting a slow AI endpoint with <code>leakRate = 1 req/s</code> and <code>capacity = 150</code> leaves request #120 waiting 120 seconds — colliding with client fetch timeouts or <strong>Cloudflare&#39;s ~100–125 s timeout (error 524)</strong>. The client disconnects and retries while the gateway still wastes backend work on a dead request. Keep Leaky Bucket queues shallow (a few seconds max) and return <code>429</code> fast once full.</p>

<h4>Choosing the counting key (<code>limit_by</code>) and the multi-node catch</h4>
<p>Every algorithm above still needs a <strong>counting key</strong> — in Kong&#39;s <code>rate-limiting</code> plugin this is <code>limit_by</code> (<code>consumer</code>, <code>credential</code>, <code>ip</code>, <code>header</code>, …):</p>
<ul>
  <li><strong>Authenticated routes</strong> (e.g., <code>GET /api/rooms</code>, <code>POST /api/bookings</code>): key by <strong><code>consumer</code></strong> (verified Consumer ID / JWT <code>sub</code>) or <strong><code>credential</code></strong> so each user or app gets an isolated quota even if their IP changes.</li>
  <li><strong>Public routes</strong> (no login): fall back to <strong><code>ip</code></strong>, but watch two traps — behind a reverse proxy/CDN you must extract the real client IP via <code>trusted_ips</code> (<a href="/courses/api-design/learn?lessonSlug=api-5-3-rate-limit">API Design 5.3</a>, <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-2-4-acl-mtls">Lesson 2.4</a>), AND users behind shared office/campus Wi-Fi <strong>NAT</strong> or mobile carrier <strong>CGNAT</strong> share one public IP, so a tight per-IP limit can accidentally block an entire university lab when one student misbehaves (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-3-4-kich-thuoc-bot">Lesson 3.4</a>).</li>
  <li><strong>Multi-node warning (bridge to Lesson 3.2):</strong> Regardless of algorithm or key, Kong&#39;s default <code>policy: local</code> counts inside each node&#39;s local RAM — running <code>N</code> gateway nodes with <code>limit = 100</code> effectively allows up to <strong><code>N × 100</code></strong> requests until you move counters to shared Redis in <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-3-2-redis-cum">Lesson 3.2</a>.</li>
</ul>

<h4>Master comparison table — choosing per route and knowing what Kong 3.9 OSS supports</h4>
<p><strong>Crucial gateway reality check:</strong> Open-source <code>kong:3.9</code>&#39;s built-in <code>rate-limiting</code> plugin <em>only</em> implements <strong>Fixed Window</strong>. The other algorithms require Kong&#39;s paid <code>rate-limiting-advanced</code> plugin, custom Lua (via <code>pre-function</code> or a custom plugin + Redis), or another layer such as Nginx or AWS API Gateway.</p>

<table>
  <thead>
    <tr><th>Algorithm</th><th>2x Boundary Burst?</th><th>Burst UX / Smoothing</th><th>RAM / Key</th><th>Supported on Kong 3.9 OSS?</th><th>Where Seen in Real Gateways</th><th>Ideal LabFlow Route Profile</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Fixed Window</strong></td><td><strong>Yes (up to 2x)</strong></td><td>0 ms burst / No smoothing</td><td><code>O(1)</code> (~80 B)</td><td><strong>Yes (native)</strong> — <code>rate-limiting</code> plugin</td><td><strong>Kong 3.9 OSS</strong> (<code>rate-limiting</code>)</td><td>Daily/monthly quotas; stack <code>second</code>+<code>minute</code></td></tr>
    <tr><td><strong>Sliding Window Log</strong></td><td>No (exact)</td><td>0 ms burst, harsh post-burst lockout / No</td><td><strong><code>O(limit)</code> (~80–100 B/entry in Redis ZSET!)</strong></td><td><strong>No</strong> — needs Lua (<code>pre-function</code>/custom plugin) + Redis</td><td>Small-limit security checks (OTP/login)</td><td>Low-limit auth (e.g. 5 OTP/10 min)</td></tr>
    <tr><td><strong>Sliding Window Counter</strong></td><td>Eliminated (~approx)</td><td>0 ms burst + smooth recovery / No</td><td><code>O(1)</code> (~88 B)</td><td><strong>No</strong> — needs paid <code>rate-limiting-advanced</code>, or Lua + Redis</td><td><strong>Kong Enterprise</strong> (<code>rate-limiting-advanced</code>), Cloudflare</td><td><code>POST /api/bookings</code> (strict anti-spam writes)</td></tr>
    <tr><td><strong>Token Bucket</strong></td><td>No (capped by <code>capacity</code>)</td><td><strong>Best UX (0 ms burst)</strong> / Partial (caps avg)</td><td><code>O(1)</code> (~80 B)</td><td><strong>No</strong> — approximate with <code>second</code>+<code>minute</code>, or Lua/custom plugin</td><td><strong>AWS API Gateway</strong>, Stripe, Envoy</td><td><code>GET /api/rooms</code> (interactive web/mobile)</td></tr>
    <tr><td><strong>Leaky Bucket (Queue)</strong></td><td>No</td><td>Queue wait / <strong>Best smoothing (flat rate)</strong></td><td><code>O(1)</code> (~80 B)</td><td><strong>No</strong> — needs custom plugin, or Nginx in front</td><td><strong>Nginx <code>limit_req</code></strong> + <code>burst=N</code> (no <code>nodelay</code>) = queue (default <code>burst=0</code> rejects immediately, 503 unless <code>limit_req_status 429</code>); traffic shapers</td><td><code>POST /api/ai/ask</code> (fragile AI/3rd-party upstream)</td></tr>
  </tbody>
</table>

<h3>Hands-on step-by-step: compare all four algorithms on one stream and run a 4-algorithm Mini Gateway</h3>
<p>Enough theory — let&#39;s watch all five algorithm variants react to the <em>exact same</em> request timelines, and then run a live HTTP mini API Gateway in Node.js (Node 22+, zero npm installs, runs on macOS/Windows/Linux).</p>

<h4>Demo 1 — Deterministic Side-by-Side Comparison Across 4 Scenarios</h4>
<p><code>chay/api-gateway-3-1-thuat-toan/01-so-sanh-4-thuat-toan.mjs</code> implements all five variants from scratch with the same nominal limit (<code>5 req / 1000 ms</code>) and replays identical timestamps across all of them. Here are the core two classes — <code>SlidingWindowCounter</code> and <code>LeakyBucketQueue</code> — showing how few lines separate their behaviors:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Excerpt from chay/api-gateway-3-1-thuat-toan/01-so-sanh-4-thuat-toan.mjs</span>
class SlidingWindowCounter {
  constructor(limit, windowMs) {
    this.limit = limit;
    this.windowMs = windowMs;
    this.state = new Map(); <span class="tok-comment">// key -&gt; { winId, prevCount, currCount }</span>
  }
  allow(key, nowMs) {
    const winId = Math.floor(nowMs / this.windowMs);
    let st = this.state.get(key);
    if (!st) { st = { winId, prevCount: 0, currCount: 0 }; this.state.set(key, st); }
    else if (winId === st.winId + 1) { st.prevCount = st.currCount; st.currCount = 0; st.winId = winId; }
    else if (winId &gt; st.winId + 1) { st.prevCount = 0; st.currCount = 0; st.winId = winId; }

    const elapsedInWin = nowMs - winId * this.windowMs;
    const prevWeight = (this.windowMs - elapsedInWin) / this.windowMs;
    const estimated = st.prevCount * prevWeight + st.currCount;
    if (estimated + 1 &lt;= this.limit) {
      st.currCount += 1;
      return { allowed: true, remaining: Math.max(0, Math.floor(this.limit - (estimated + 1))), waitMs: 0 };
    }
    return { allowed: false, remaining: 0, waitMs: 0, retryMs: Math.max(1, Math.ceil(this.windowMs / this.limit)) };
  }
}

class LeakyBucketQueue {
  constructor(capacity, leakPerSec) {
    this.capacity = capacity;
    this.intervalMs = Math.round(1000 / leakPerSec);
    this.state = new Map(); <span class="tok-comment">// key -&gt; { nextFreeMs }</span>
  }
  allow(key, nowMs) {
    let st = this.state.get(key) ?? { nextFreeMs: nowMs };
    this.state.set(key, st);
    const startAt = Math.max(nowMs, st.nextFreeMs);
    const waitMs = startAt - nowMs;
    const maxQueueWaitMs = (this.capacity - 1) * this.intervalMs;
    if (waitMs &lt;= maxQueueWaitMs) {
      st.nextFreeMs = startAt + this.intervalMs;
      return { allowed: true, waitMs, exitAtMs: startAt };
    }
    return { allowed: false, waitMs: 0, retryMs: Math.max(1, waitMs - maxQueueWaitMs) };
  }
}</code></pre>

<p>Run Demo 1 (measured on the authoring machine: macOS arm64, Node v22.23.3 — deterministic simulation):</p>

<pre><code class="language-bash">node chay/api-gateway-3-1-thuat-toan/01-so-sanh-4-thuat-toan.mjs</code></pre>

<div class="out">=== SCENARIO A: BOUNDARY BURST (10 reqs in 190ms across t=1000ms boundary; limit=5/1000ms) ===
1. Fixed Window          | allowed=10/10 | blocked= 0 | maxAddedDelay=   0ms
  trace: 900ms:200  920ms:200  940ms:200  960ms:200  980ms:200  1010ms:200  1030ms:200  1050ms:200  1070ms:200  1090ms:200
2. Sliding Window Log    | allowed= 5/10 | blocked= 5 | maxAddedDelay=   0ms
  trace: 900ms:200  920ms:200  940ms:200  960ms:200  980ms:200  1010ms:429  1030ms:429  1050ms:429  1070ms:429  1090ms:429
3. Sliding Win Counter   | allowed= 5/10 | blocked= 5 | maxAddedDelay=   0ms
  trace: 900ms:200  920ms:200  940ms:200  960ms:200  980ms:200  1010ms:429  1030ms:429  1050ms:429  1070ms:429  1090ms:429
4. Token Bucket          | allowed= 5/10 | blocked= 5 | maxAddedDelay=   0ms
  trace: 900ms:200  920ms:200  940ms:200  960ms:200  980ms:200  1010ms:429  1030ms:429  1050ms:429  1070ms:429  1090ms:429
5. Leaky Bucket Queue    | allowed= 5/10 | blocked= 5 | maxAddedDelay= 720ms
  trace: 900ms:200  920ms:200(+180ms)  940ms:200(+360ms)  960ms:200(+540ms)  980ms:200(+720ms)  1010ms:429  1030ms:429  1050ms:429  1070ms:429  1090ms:429

=== SCENARIO B: RECOVERY AFTER BURST (5 reqs at 900..980ms, then steady 1 req/200ms at 1200..1800ms) ===
1. Fixed Window          | allowed= 9/9 | blocked= 0 | maxAddedDelay=   0ms
  trace: 900ms:200  920ms:200  940ms:200  960ms:200  980ms:200  1200ms:200  1400ms:200  1600ms:200  1800ms:200
2. Sliding Window Log    | allowed= 5/9 | blocked= 4 | maxAddedDelay=   0ms
  trace: 900ms:200  920ms:200  940ms:200  960ms:200  980ms:200  1200ms:429  1400ms:429  1600ms:429  1800ms:429
3. Sliding Win Counter   | allowed= 9/9 | blocked= 0 | maxAddedDelay=   0ms
  trace: 900ms:200  920ms:200  940ms:200  960ms:200  980ms:200  1200ms:200  1400ms:200  1600ms:200  1800ms:200
4. Token Bucket          | allowed= 9/9 | blocked= 0 | maxAddedDelay=   0ms
  trace: 900ms:200  920ms:200  940ms:200  960ms:200  980ms:200  1200ms:200  1400ms:200  1600ms:200  1800ms:200
5. Leaky Bucket Queue    | allowed= 9/9 | blocked= 0 | maxAddedDelay= 720ms
  trace: 900ms:200  920ms:200(+180ms)  940ms:200(+360ms)  960ms:200(+540ms)  980ms:200(+720ms)  1200ms:200(+700ms)  1400ms:200(+700ms)  1600ms:200(+700ms)  1800ms:200(+700ms)

=== SCENARIO C: LEGITIMATE MOBILE BURST (4 parallel reqs at t=5000ms after idle; limit=5/1000ms) ===
1. Fixed Window          | allowed= 4/4 | blocked= 0 | maxAddedDelay=   0ms
  trace: 5000ms:200  5000ms:200  5000ms:200  5000ms:200
2. Sliding Window Log    | allowed= 4/4 | blocked= 0 | maxAddedDelay=   0ms
  trace: 5000ms:200  5000ms:200  5000ms:200  5000ms:200
3. Sliding Win Counter   | allowed= 4/4 | blocked= 0 | maxAddedDelay=   0ms
  trace: 5000ms:200  5000ms:200  5000ms:200  5000ms:200
4. Token Bucket          | allowed= 4/4 | blocked= 0 | maxAddedDelay=   0ms
  trace: 5000ms:200  5000ms:200  5000ms:200  5000ms:200
5. Leaky Bucket Queue    | allowed= 4/4 | blocked= 0 | maxAddedDelay= 600ms
  trace: 5000ms:200  5000ms:200(+200ms)  5000ms:200(+400ms)  5000ms:200(+600ms)

=== SCENARIO D: MEMORY FOOTPRINT ESTIMATE (100,000 active keys, limit=1,000 req/min) ===
Fixed Window             | perKey~    80 B | 100k keys~    7.6 MB | 1 winId + 1 counter
Sliding Window Counter   | perKey~    88 B | 100k keys~    8.4 MB | 1 winId + prevCount + currCount
Token Bucket             | perKey~    80 B | 100k keys~    7.6 MB | 1 tokens (float64) + 1 lastMs
Leaky Bucket Queue       | perKey~    80 B | 100k keys~    7.6 MB | 1 nextFreeMs (or waterLevel + lastMs)
Sliding Log (Node arr)   | perKey~ 16064 B | 100k keys~ 1532.0 MB | 1,000 timestamps/key (~16B/entry in Node array — lower bound)
Sliding Log (Redis ZSET) | perKey~ 80064 B | 100k keys~ 7635.5 MB | 1,000 entries/key (~80B/entry; ~80-100B in practice: skiplist+hash+unique member)</div>

<p>Read those four blocks like an X-ray — every single algorithm reveals its unique fingerprint:</p>
<ul>
  <li><strong>Scenario A:</strong> Only <code>Fixed Window</code> fails the boundary test (<code>10/10</code> allowed in 190 ms). All four other variants cap the burst at <code>5/10</code>, while <code>Leaky Bucket Queue</code> also spaces the 5 accepted requests out by <code>+180ms, +360ms, +540ms, +720ms</code> so they exit at <code>900, 1100, 1300, 1500, 1700 ms</code>!</li>
  <li><strong>Scenario B:</strong> Watch <code>Sliding Window Log</code> vs <code>Sliding Win Counter</code> / <code>Token Bucket</code>! Because the 5 requests happened near the end of Window 0, <code>Sliding Window Log</code> refuses all 4 steady requests at <code>1200..1800 ms</code> (<code>5/9</code>), whereas <code>Token Bucket</code> and <code>Sliding Win Counter</code> let the client recover smoothly (<code>9/9</code>) at 1 req/200 ms.</li>
  <li><strong>Scenario C:</strong> When the LabFlow mobile app fires 4 parallel calls on screen open, <code>Token Bucket</code> delivers <code>0 ms</code> added wait, while <code>Leaky Bucket Queue</code> makes the 4th call wait <code>+600 ms</code> so the backend never sees a spike.</li>
  <li><strong>Scenario D:</strong> For 100,000 active keys at 1,000 req/min, four algorithms sit comfortably at <code>7.6–8.4 MB</code>, while <code>Sliding Window Log</code> starts at a <code>~1,532 MB</code> (~1.5 GB) lower bound for a raw Node array and jumps in a real Redis ZSET to <code>~7,635.5 MB</code> (~7.6 GB at 80 B/entry, ~9.5–10 GB at 100 B/entry)!</li>
</ul>

<h4>Demo 2 — Live HTTP Mini API Gateway with 3 Upstream Services and Per-Route Algorithms</h4>
<p>Now let&#39;s run real HTTP requests via <code>fetch()</code> through a real Node.js mini API Gateway (<code>:21432</code>) standing in front of three dedicated mock upstreams — <code>rooms-service</code> (<code>:21430</code>), <code>bookings-service</code> (<code>:21431</code>), and <code>ai-service</code> (<code>:21433</code>). Each LabFlow route uses the algorithm suited to its workload, emits <code>RateLimit-*</code> + <code>Retry-After</code> headers, and tracks <code>upstreamHits</code> per service so you can verify blocked <code>429</code> calls never touch the backend:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Excerpt from chay/api-gateway-3-1-thuat-toan/02-gateway-mini-4-thuat-toan.mjs</span>
const ROUTES = [
  { method: &#39;GET&#39;,  path: &#39;/api/legacy/rooms&#39;, upstreamPort: ROOMS_PORT,    service: &#39;rooms-service&#39;,    algo: &#39;fixed-window&#39;,           limiter: limiters.fixed },
  { method: &#39;POST&#39;, path: &#39;/api/bookings&#39;,     upstreamPort: BOOKINGS_PORT, service: &#39;bookings-service&#39;, algo: &#39;sliding-window-counter&#39;, limiter: limiters.sliding },
  { method: &#39;GET&#39;,  path: &#39;/api/rooms&#39;,        upstreamPort: ROOMS_PORT,    service: &#39;rooms-service&#39;,    algo: &#39;token-bucket&#39;,           limiter: limiters.token },
  { method: &#39;POST&#39;, path: &#39;/api/ai/ask&#39;,       upstreamPort: AI_PORT,       service: &#39;ai-service&#39;,       algo: &#39;leaky-bucket-queue&#39;,     limiter: limiters.leaky },
];</code></pre>

<p>Run Demo 2 (measured on the authoring machine: macOS arm64, Node v22.23.3 — single live run; exact millisecond timings vary by a few ms on your machine):</p>

<pre><code class="language-bash">node chay/api-gateway-3-1-thuat-toan/02-gateway-mini-4-thuat-toan.mjs</code></pre>

<div class="out">=== PHASE 1: BOUNDARY BURST ON LIVE HTTP GATEWAY (limit=3 req / 1000ms) ===
1.1 Fixed Window   GET  /api/legacy/rooms (6 reqs in ~250ms) -&gt; [200, 200, 200, 200, 200, 200] | roomsHits=6 (2x limit leaked!)
1.2 Sliding Win    POST /api/bookings     (6 reqs in ~250ms) -&gt; [200, 200, 200, 429, 429, 429] | bookingsHits=3 | Retry-After=1s

=== PHASE 2: TOKEN BUCKET ON GET /api/rooms (capacity=4, refill=2 req/s) ===
2.1 req#1 -&gt; HTTP 200 | remaining=3/4 | wait=0ms | roomsHitsAdded=4
2.2 req#2 -&gt; HTTP 200 | remaining=2/4 | wait=0ms | roomsHitsAdded=4
2.3 req#3 -&gt; HTTP 200 | remaining=1/4 | wait=0ms | roomsHitsAdded=4
2.4 req#4 -&gt; HTTP 200 | remaining=0/4 | wait=0ms | roomsHitsAdded=4
2.5 req#5 -&gt; HTTP 429 | remaining=0/4 | Retry-After=1s | wait=0ms | roomsHitsAdded=4
2.6 After 600ms refill -&gt; HTTP 200 | remaining=0/4 | service=rooms-service (Node.js)

=== PHASE 3: LEAKY BUCKET QUEUE ON POST /api/ai/ask (capacity=3, leak=1 req / 200ms) ===
3.1 req#1 -&gt; HTTP 200 | queueWait=0ms | totalLatency=2ms
3.2 req#2 -&gt; HTTP 200 | queueWait=200ms | totalLatency=202ms
3.3 req#3 -&gt; HTTP 200 | queueWait=400ms | totalLatency=401ms
3.4 req#4 -&gt; HTTP 429 | queueWait=0ms | totalLatency=1ms | Retry-After=1s
3.5 req#5 -&gt; HTTP 429 | queueWait=0ms | totalLatency=1ms | Retry-After=1s
3.6 Upstream ai-service hits added during 5-req burst: 3 (2 excess reqs dropped at gateway, 0 backend load!)</div>

<p>Look at Phase 1, 2, and 3 on real HTTP sockets:</p>
<ul>
  <li>In <strong>Phase 1</strong>, sending 3 requests at <code>:820 ms</code> and 3 more at <code>:050 ms</code> (~230 ms apart) drove <code>6/6 HTTP 200</code> into <code>rooms-service</code> on Fixed Window, while Sliding Window Counter blocked the second wave cold (<code>[200, 200, 200, 429, 429, 429]</code>, <code>bookingsHits=3</code>, <code>Retry-After=1s</code>).</li>
  <li>In <strong>Phase 2</strong>, Token Bucket served 4 parallel mobile requests with <code>wait=0ms</code>, rejected #5 with <code>HTTP 429</code> (<code>roomsHitsAdded</code> stayed at <code>4</code>), and admitted a fresh request immediately after waiting <code>600 ms</code> (<code>0.6s × 2 req/s = 1.2 tokens</code>).</li>
  <li>In <strong>Phase 3</strong>, Leaky Bucket Queue paced 3 concurrent AI calls at <code>2ms</code>, <code>202ms</code>, and <code>401ms</code> so <code>ai-service</code> never saw a simultaneous spike, and dropped #4 and #5 in <code>1ms</code> with <code>HTTP 429</code> + <code>Retry-After=1s</code> (<code>0</code> extra hits on <code>ai-service</code>!).</li>
</ul>

<h4>Corresponding Kong 3.9 OSS configuration (DB-less <code>kong.yml</code> + <code>curl</code>)</h4>
<p><em>(Note: the authoring machine does not have Docker or Kong installed, so the <code>kong.yml</code> and <code>curl</code> commands below were NOT executed here and carry no <code>.out</code> block; the equivalent behavior was demonstrated live in Demos 1 and 2 above.)</em></p>

<p>Keep two <code>kong:3.9</code> OSS constraints in mind: (1) OSS <code>rate-limiting</code> only supports <strong>Fixed Window</strong> — so on <code>GET /api/rooms</code>, we <em>approximate</em> burst + sustained control by stacking <code>second: 5</code> + <code>minute: 100</code> (this is <strong>not</strong> a true Token Bucket), and on <code>POST /api/bookings</code> we stack <code>second: 2</code> + <code>minute: 20</code> to shrink boundary spikes without paying for <code>rate-limiting-advanced</code>; (2) in DB-less mode (<code>KONG_DATABASE=off</code>), <code>policy: cluster</code> is unavailable (requires a database), so single-node Docker testing uses <code>policy: local</code> (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-3-2-redis-cum">Lesson 3.2</a> switches to <code>policy: redis</code> across multiple nodes).</p>

<pre><code class="language-yaml"><span class="tok-comment"># kong.yml — Kong 3.9 OSS DB-less (_format_version: &quot;3.0&quot;)</span>
<span class="tok-comment"># (not executed on authoring machine — run on your own machine with Docker Compose)</span>
_format_version: &quot;3.0&quot;

consumers:
  - username: student-mobile
    keyauth_credentials:
      - key: lf_live_stu_01

services:
  - name: rooms-service
    url: http://rooms-service:3001
    routes:
      - name: rooms-read
        paths: [&quot;/api/rooms&quot;]
        methods: [&quot;GET&quot;]
        strip_path: false
        plugins:
          - name: key-auth
            config:
              key_names: [&quot;apikey&quot;]
              hide_credentials: true
          - name: rate-limiting
            <span class="tok-comment"># Approximated on Kong OSS by stacking second + minute Fixed Windows (not native Token Bucket)</span>
            config:
              second: 5                  <span class="tok-comment"># short Fixed Window: caps 1-second bursts</span>
              minute: 100                <span class="tok-comment"># longer Fixed Window: caps sustained per-minute volume</span>
              policy: local              <span class="tok-comment"># counter store: local (node RAM; use redis across nodes in Lesson 3.2; cluster needs DB)</span>
              limit_by: consumer         <span class="tok-comment"># counting key: consumer | credential | ip | header</span>
              fault_tolerant: true       <span class="tok-comment"># true = if counter store fails, allow traffic through (limit temporarily inactive; false -&gt; HTTP 500)</span>
              hide_client_headers: false <span class="tok-comment"># false = send RateLimit-* / X-RateLimit-* headers to client; true = hide them</span>

  - name: bookings-service
    url: http://bookings-service:8081
    routes:
      - name: bookings-create
        paths: [&quot;/api/bookings&quot;]
        methods: [&quot;POST&quot;]
        strip_path: false
        plugins:
          - name: key-auth
            config:
              key_names: [&quot;apikey&quot;]
              hide_credentials: true
          - name: rate-limiting
            config:
              second: 2                  <span class="tok-comment"># tight 1-second guard to shrink Fixed Window boundary bursts</span>
              minute: 20                 <span class="tok-comment"># sustained per-minute cap for write route</span>
              policy: local              <span class="tok-comment"># single-node RAM store (multi-node -&gt; policy: redis in Lesson 3.2)</span>
              limit_by: consumer         <span class="tok-comment"># isolate quota per authenticated consumer</span>
              fault_tolerant: true       <span class="tok-comment"># fail-open if store errors (false = fail-closed with HTTP 500)</span>
              hide_client_headers: false <span class="tok-comment"># expose RateLimit-* headers so clients can back off</span></code></pre>

<p>When you run Kong 3.9 OSS in Docker with this <code>kong.yml</code> and fire 4 rapid requests to <code>POST /api/bookings</code>:</p>

<pre><code class="language-bash"><span class="tok-comment"># Fire 4 rapid requests within 1 second against bookings-create (second: 2, minute: 20)</span>
for i in 1 2 3 4; do
  echo &quot;--- req #$i ---&quot;
  curl -i -s -X POST http://127.0.0.1:8000/api/bookings -H &quot;apikey: lf_live_stu_01&quot; | grep -iE &quot;^(HTTP/|RateLimit-|X-RateLimit-|Retry-After)&quot;
done</code></pre>

<p><strong>Expected behavior per Kong documentation (not verified live on the authoring machine):</strong> When all 4 requests land within the same 1-second window, the first 2 are expected to pass with Kong&#39;s rate-limit headers (<code>RateLimit-Limit</code>, <code>RateLimit-Remaining</code>, <code>RateLimit-Reset</code>, <code>X-RateLimit-Limit-Second</code>, <code>X-RateLimit-Remaining-Second</code>, <code>X-RateLimit-Limit-Minute</code>, <code>X-RateLimit-Remaining-Minute</code>), while excess requests are rejected at Kong with <code>HTTP 429</code> and a <code>Retry-After</code> header — sending 0 excess hits to <code>bookings-service</code>. <em>Note:</em> because <code>second: 2</code> uses a 1-second Fixed Window, if the <code>curl</code> loop happens to straddle a wall-clock second boundary, request #3 (or #4) can still slip through — the exact boundary-burst gap from Section 1 — so simply re-run the loop if it crosses the second mark.</p>

<h3>Attacker&#39;s angle, real-world lessons, and what breaks when you pick the wrong algorithm</h3>
<p>In the <strong>OWASP API Security Top 10 (2023)</strong>, <strong>API4:2023 Unrestricted Resource Consumption</strong> warns that missing or poorly tuned rate limits let attackers exhaust CPU, memory, database connections, and paid AI/third-party quotas. Below are <strong>three hypothetical attack scenarios</strong> targeting each algorithm&#39;s weak spot:</p>
<ol>
  <li><strong>[Hypothetical scenario] Clock-aligned Boundary Burst against Fixed Window:</strong> An attacker reads <code>RateLimit-Reset</code> (or server <code>Date</code>) to time requests at <code>:59.8s</code> and <code>:00.1s</code>, doubling throughput in a 300 ms spike to exhaust PostgreSQL connection pools.</li>
  <li><strong>[Hypothetical scenario] Timestamp-log RAM Exhaustion against Sliding Window Log:</strong> On high-limit routes (500–1,000 req/min) or public IP keys, rotating IPs or filling Redis ZSET logs (~80–100 B/entry) across tens of thousands of keys blows past the memory budget until the container dies with OOM.</li>
  <li><strong>[Hypothetical scenario] Queue-fill Latency DoS against Leaky Bucket Queue:</strong> If a route uses a deep Leaky Bucket queue with a slow drain rate, steady low-rate bots keep the queue perpetually full so real users wait 30–120 seconds and hit proxy/CDN timeouts before seeing a response.</li>
</ol>

<div class="callout danger"><p><strong>Verified industry case study — Stripe &quot;Scaling your API with rate limiters&quot; (March 2017):</strong> In a landmark engineering post, Stripe engineer Paul Tarjan shared how a single rate limiter was not enough to protect Stripe&#39;s live payment API from sudden traffic spikes and buggy client scripts. Stripe built <strong>four layered defenses</strong>: (1) a <strong>Token Bucket</strong> request rate limiter returning <code>429</code>, (2) a <strong>concurrent-requests limiter</strong> stopping slow heavy queries from tying up worker threads, plus (3–4) two <strong>load shedders</strong> returning <code>503</code> for lower-priority traffic when fleet capacity is tight. Key operational lessons Stripe highlighted: run distributed Token Bucket atomically via <strong>Redis + Lua scripts</strong>, design rate limiters to <strong>fail open</strong> if Redis goes down (so a limiter outage never breaks the whole API), and <strong>dark-launch</strong> new limits in log-only mode first before enforcing <code>429</code> so real merchants are not accidentally blocked.</p></div>

<div class="note-ct"><strong>Operational lessons from cuongthai.com (constraints, not rate-limit outages):</strong> Neither <code>Exited (137)</code> (which happened during parallel Docker builds on the 6 GB VPS) nor Cloudflare&#39;s <code>524</code> timeout (~100–125 seconds) was caused by a rate-limiting bug — yet both real constraints from running <code>cuongthai.com</code> directly dictate how you choose gateway limiters: prefer <code>O(1)</code>-memory algorithms so limiter state never threatens a tight RAM budget, keep Leaky Bucket queues shallow (a few seconds max), and fail fast with RFC 6585&#39;s <code>HTTP 429</code> + standard HTTP <code>Retry-After</code> rather than holding connections open.</div>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Match algorithm to route behavior</div><div class="lz-nsub">Token Bucket for bursty mobile/web reads; Sliding Window Counter for strict write/anti-spam limits; shallow Leaky Bucket Queue for fragile AI/3rd-party backends.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Stack short + long windows in Kong 3.9 OSS</div><div class="lz-nsub">Because OSS <code>rate-limiting</code> uses Fixed Window, combine <code>second</code> + <code>minute</code> (or <code>hour</code>/<code>day</code>) so a 60-second boundary burst can never dump 120 requests in 1 second.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Keep state O(1) per key &amp; cap queue wait</div><div class="lz-nsub">Avoid Sliding Window Log on high-limit routes (~80–100 B/entry in Redis ZSET); keep Leaky Bucket queue depth well below gateway and CDN timeouts.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Dark-launch limits &amp; share counters across N nodes</div><div class="lz-nsub">Measure before enforcing <code>429</code> (Stripe&#39;s dark-launch rule), and move from <code>policy: local</code> to shared Redis when running multiple Kong nodes (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-3-2-redis-cum">Lesson 3.2</a>).</div></div></div>
</div>

<h3>How companies do it</h3>
<ul>
  <li><strong>Algorithm and limits live in Git, dark-launched before enforcement:</strong> Every route&#39;s <code>rate-limiting</code> plugin block sits in declarative <code>kong.yml</code> inside Git (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-1-3-khai-bao">Lesson 1.3</a>), is load-tested on staging, and — following Stripe&#39;s practice — tight new thresholds are observed in logs/metrics before enforcing <code>429</code> so a typo does not self-inflict an outage.</li>
  <li><strong>Multi-window stacking in Kong OSS:</strong> Teams running open-source Kong shrink Fixed Window&#39;s boundary gap without paying for Enterprise <code>rate-limiting-advanced</code> by layering <code>second: 5</code> (burst ceiling) + <code>minute: 100</code> (sustained rate) + <code>day: 10000</code> (billing quota, <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-3-3-quota-goi">Lesson 3.3</a>).</li>
  <li><strong>Different limits for read, write, auth, and AI routes:</strong> Read endpoints allow healthy bursts; login/OTP routes use tight windows (<a href="/courses/authentication/learn?lessonSlug=auth-11-3-gioi-han-tan-suat">Authentication 11.3</a>); expensive LLM or export endpoints combine tight per-minute limits with daily cost caps.</li>
  <li><strong>Expose <code>RateLimit-*</code> + <code>Retry-After</code> headers and alert on <code>429</code> spikes:</strong> Polite SDKs read <code>Retry-After</code> and back off cleanly; your Prometheus/Grafana dashboard (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-5-2-metrics">Lesson 5.2</a>) alerts when <code>429</code> ratio jumps — separating a scraper from a buggy frontend release.</li>
  <li><strong>Remember the gateway is only one layer:</strong> Gateway rate limiting stops abusive consumers and buggy clients, while volumetric L3/L4/L7 DDoS floods must be absorbed earlier at the CDN/WAF edge (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-3-4-kich-thuoc-bot">Lesson 3.4</a> and <a href="/courses/ddos-protection">DDoS Protection</a>).</li>
</ul>

<h3>What interviewers will ask</h3>
<ol>
  <li><strong>[Intern / Fresher] &quot;Explain the difference between Fixed Window and Sliding Window rate limiting, and why Fixed Window can allow double the traffic.&quot;</strong>
    <ul>
      <li><em>Short model answer:</em> Fixed Window divides time into fixed calendar buckets (e.g. <code>00:00–00:59</code>, <code>01:00–01:59</code>) and resets the counter to zero at every boundary. A client can send the full limit at <code>00:59</code> and the full limit again at <code>01:00</code>, pushing <strong>2x the limit</strong> through in 1–2 seconds. Sliding Window evaluates the rolling interval <code>[now - W, now]</code> (either via exact timestamps in a Log or weighted overlap in a Counter), closing that boundary spike.</li>
      <li><em>Follow-up &quot;why?&quot;:</em> &quot;What are the practical advantages of Fixed Window as implemented in Kong OSS&#39;s <code>rate-limiting</code> plugin, and how do teams reduce its boundary gap?&quot; — Fixed Window uses <code>O(1)</code> memory per key and aligns cleanly with calendar quotas (second/minute/day/month); teams reduce the boundary gap by stacking a short <code>second</code> limit alongside the <code>minute</code> limit.</li>
      <li><em>Common mistake:</em> Saying &quot;Fixed Window is broken and never used in production&quot; — in reality Kong OSS and many simple Redis limiters run Fixed Window in production every day with multi-window caps.</li>
    </ul>
  </li>
  <li><strong>[1–2 years] &quot;Compare Token Bucket and Leaky Bucket. When would you choose one over the other on an API Gateway?&quot;</strong>
    <ul>
      <li><em>Short model answer:</em> Both use <code>O(1)</code> memory per key, but they optimize for opposite goals. <strong>Token Bucket</strong> accumulates tokens up to <code>capacity</code> while idle, allowing short legitimate bursts to pass with <code>0 ms</code> added delay while enforcing an average <code>refillRate</code> — ideal for interactive web/mobile APIs (e.g. AWS API Gateway). <strong>Leaky Bucket (Queue / Traffic Shaping)</strong> drains requests at a strictly constant pace, smoothing out all bursts before they hit downstream — ideal for protecting fragile, rate-capped third-party or AI upstreams, at the cost of extra queue latency.</li>
      <li><em>Follow-up &quot;why?&quot;:</em> &quot;What happens if you make the Leaky Bucket queue too large on an HTTP API behind Cloudflare?&quot; — Queued requests pile up latency until they hit client or CDN timeouts (such as Cloudflare&#39;s ~100–125 s <code>524</code>), causing wasted upstream work and retry storms.</li>
      <li><em>Common mistake:</em> Describing Token Bucket as needing a background <code>setInterval</code> thread to refill every user&#39;s bucket — real implementations refill <em>lazily</em> on arrival using <code>(now - lastTimestamp) * refillRate</code>.</li>
    </ul>
  </li>
  <li><strong>[2–3 years] &quot;Why would you choose Sliding Window Counter over Sliding Window Log for a gateway handling 100,000 active consumers at 1,000 req/min?&quot;</strong>
    <ul>
      <li><em>Short model answer:</em> Sliding Window Log stores every individual request entry in the window (<code>O(limit)</code> memory per key). Even in a raw Node.js number array (~16 B/entry), 100,000 keys × 1,000 entries starts at a <strong>~1.5 GB lower bound</strong>; in a real <strong>Redis ZSET</strong> (skiplist + hash table + unique member per request, ~80–100 B/entry), actual RAM reaches <strong>~7.6 GB at 80 B/entry, ~9.5–10 GB at 100 B/entry</strong> — plus CPU overhead to prune expired entries. Sliding Window Counter stores only two integers (<code>prevCount</code>, <code>currCount</code>) in <code>O(1)</code> memory (~8–9 MB total), closes the 2x boundary burst with a tiny approximation error, and recovers smoothly after bursts instead of imposing full-window lockout.</li>
      <li><em>Follow-up &quot;why?&quot;:</em> &quot;When is Sliding Window Log still the better choice?&quot; — When the limit is very small (e.g. 5 OTP sends or 5 login attempts per 15 minutes) and 100% exact timestamp accounting is required for security/audit compliance.</li>
      <li><em>Common mistake:</em> Forgetting to reject-without-logging on Sliding Window Log, which lets an attacker lock a victim out indefinitely and grow the log uncontrollably.</li>
    </ul>
  </li>
  <li><strong>[3+ years / System Design] &quot;Design the rate limiting layer for a multi-tenant API Gateway serving read APIs, booking writes, and an expensive LLM endpoint.&quot;</strong>
    <ul>
      <li><em>Short model answer:</em> Pick algorithms and keys per route profile instead of one global rule: (1) <strong>Token Bucket</strong> on interactive reads keyed by <code>consumer</code> so mobile clients burst smoothly with 0 ms delay (or stacked <code>second</code>+<code>minute</code> approximation on Kong OSS); (2) <strong>Sliding Window Counter</strong> (or stacked Fixed Windows) on booking writes to prevent boundary-burst DB spikes; (3) tight limits plus shallow <strong>Leaky Bucket</strong> shaping (and daily token/cost quotas) on the LLM endpoint; (4) emit standard <code>RateLimit-*</code> + <code>Retry-After</code> headers on <code>429</code>; (5) store counters in shared Redis with atomic Lua scripts across gateway nodes, dark-launch new limits, and explicitly decide fail-open vs fail-closed if Redis goes down (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-3-2-redis-cum">Lesson 3.2</a>, <a href="/courses/system-design/learn?lessonSlug=sysd-5-5-lab">System Design Lab 5</a>, and <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-9-1-phong-van">Lesson 9.1</a>).</li>
      <li><em>Follow-up &quot;why?&quot;:</em> &quot;How do you choose the counting key on public vs private routes?&quot; — Key by verified Consumer ID / JWT <code>sub</code> on private routes; on public IP-limited routes extract the real IP right-to-left using <code>trusted_ips</code> (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-2-4-acl-mtls">Lesson 2.4</a>) and keep per-IP limits generous enough not to punish users behind shared NAT/CGNAT.</li>
      <li><em>Common mistake:</em> Spending 15 minutes drawing one algorithm on the whiteboard without asking about burst patterns, memory budget, counting keys, multi-node consistency, or failure mode when Redis is unreachable.</li>
    </ul>
  </li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
  <li>Run <code>node chay/api-gateway-3-1-thuat-toan/01-so-sanh-4-thuat-toan.mjs</code> and inspect all four scenarios (including the Node array lower bound vs Redis ZSET RAM estimate in Scenario D). Then add a 6th entry in <code>makeAll()</code> called <code>6. Stacked Fixed Win</code> that combines two <code>FixedWindow</code> instances (<code>3 req / 200ms</code> AND <code>5 req / 1000ms</code>) — simulating Kong 3.9 OSS&#39;s multi-window trick — and verify how many requests it allows in Scenario A (boundary burst).</li>
  <li>In <code>chay/api-gateway-3-1-thuat-toan/02-gateway-mini-4-thuat-toan.mjs</code>, modify Phase 2&#39;s <code>TokenBucketLimiter</code> on <code>GET /api/rooms</code> from <code>(4, 2)</code> to <code>(2, 4)</code> (smaller burst capacity = 2, faster refill = 4 req/s). Run the script and observe how many parallel calls pass immediately vs after <code>600 ms</code> refill.</li>
  <li>In <code>02-gateway-mini-4-thuat-toan.mjs</code>, raise <code>capacity</code> of <code>LeakyBucketLimiter</code> on <code>POST /api/ai/ask</code> from <code>3</code> to <code>5</code> and re-run Phase 3 to compare <code>totalLatency</code> of request #5 and <code>ai-service</code> hits against <code>capacity = 3</code> — experiencing firsthand the latency vs drop tradeoff of Leaky Bucket queues.</li>
  <li><em>(Optional if Docker is installed on your machine)</em> Mount the <code>kong.yml</code> above into <code>kong:3.9</code> in DB-less mode (<code>KONG_DATABASE=off</code>) and run the <code>curl</code> loop against <code>POST /api/bookings</code> to verify live <code>HTTP 429</code> and <code>Retry-After</code> headers from real Kong (re-run if the loop straddles a second boundary).</li>
</ol>
<p><strong>Done when:</strong> Your modified <code>01-so-sanh-4-thuat-toan.mjs</code> shows <code>Stacked Fixed Win</code> cutting Scenario A&#39;s leaked boundary burst down from <code>10/10</code> to <code>6/10</code> (3 at 900..940 ms + 3 at 1010..1050 ms — capped per 200 ms slice); and your modified <code>02-gateway-mini-4-thuat-toan.mjs</code> prints 2 immediate <code>HTTP 200</code> + 3 <code>HTTP 429</code> in Phase 2 with <code>(2, 4)</code> and shows request #5 waiting ~<code>800 ms</code> in Phase 3 with <code>capacity = 5</code>.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Fixed Window</span><span class="v">Rate limiter counting requests inside rigid calendar slices; <code>O(1)</code> memory (the only algorithm built into Kong 3.9 OSS <code>rate-limiting</code>), vulnerable to up to 2x boundary bursts.</span></div>
  <div class="kv"><span class="k">Boundary Burst</span><span class="v">Traffic spike concentrated right before and right after a Fixed Window reset, letting up to 2x the nominal limit slip through in a short instant.</span></div>
  <div class="kv"><span class="k">Sliding Window Log</span><span class="v">Exact rolling-window limiter storing every accepted request entry; zero boundary spike, but <code>O(limit)</code> memory (~80–100 B/entry in Redis ZSET).</span></div>
  <div class="kv"><span class="k">Sliding Window Counter</span><span class="v">Approximated rolling-window limiter combining previous and current window counts by overlap weight; <code>O(1)</code> memory and smooth recovery.</span></div>
  <div class="kv"><span class="k">Token Bucket</span><span class="v">Bucket refilling lazily up to <code>capacity</code>; lets legitimate bursts pass with 0 ms delay while capping sustained throughput (used by AWS API Gateway and Stripe).</span></div>
  <div class="kv"><span class="k">Leaky Bucket (Shaping vs Policing)</span><span class="v">Constant-rate drain limiter: traffic shaping queues excess calls (FIFO) to smooth upstream load; policing only measures and passes or rejects (<code>429</code>) immediately.</span></div>
  <div class="kv"><span class="k">Counting Key (<code>limit_by</code>)</span><span class="v">Identifier used to isolate quotas — <code>consumer</code>/<code>credential</code> on authenticated routes, or real client <code>ip</code> on public routes (mind NAT/CGNAT).</span></div>
  <div class="kv"><span class="k">HTTP 429 &amp; Retry-After</span><span class="v">Status code <code>429 Too Many Requests</code> (RFC 6585), which may include the standard HTTP <code>Retry-After</code> header (HTTP semantics, RFC 9110 / RFC 7231) telling clients when to retry.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li><strong>Fixed Window is <code>O(1)</code> and built into Kong 3.9 OSS, but leaks up to 2x at boundaries:</strong> Open-source <code>kong:3.9</code>&#39;s <code>rate-limiting</code> plugin only implements Fixed Window — always shrink boundary spikes by stacking a short <code>second</code> limit alongside <code>minute</code>/<code>day</code> quotas.</li>
  <li><strong>Sliding Window Log is exact but RAM-hungry:</strong> Storing entries scales as <code>O(limit)</code> (~1.5 GB lower bound in a raw Node array; in a real Redis ZSET ~7.6 GB at 80 B/entry, ~9.5–10 GB at 100 B/entry for 100k keys × 1,000 req/min) and imposes harsh post-burst lockout — reserve it for tiny-limit security routes and never log rejected <code>429</code>s.</li>
  <li><strong>Sliding Window Counter gives the sweet spot for strict APIs:</strong> Only 2 counters per key (<code>O(1)</code> RAM), closes the 2x boundary burst, and recovers smoothly (available in paid <code>rate-limiting-advanced</code> or custom Redis Lua).</li>
  <li><strong>Token Bucket wins interactive UX:</strong> Two knobs (<code>capacity</code> + <code>refillRate</code>) let idle mobile/web users burst with <code>0 ms</code> added delay while capping average load in <code>O(1)</code> memory (native in AWS API Gateway; approximated with <code>second</code>+<code>minute</code> on Kong OSS).</li>
  <li><strong>Leaky Bucket (Queue / Traffic Shaping) wins downstream protection — keep queues shallow:</strong> Turns bursts into a flat metronome for fragile AI/3rd-party backends (like Nginx <code>limit_req</code> + <code>burst=N</code> without <code>nodelay</code>), but deep queues cause client or CDN timeouts.</li>
  <li><strong>Pick algorithm, key, and cluster store together:</strong> Key private routes by <code>consumer</code>, handle public <code>ip</code> carefully around NAT/CGNAT, dark-launch tight limits (Stripe 2017), and remember <code>policy: local</code> multiplies the effective limit by <code>N</code> nodes until you move to Redis (Lesson 3.2).</li>
</ul>

<a class="link-card" href="https://developer.konghq.com/plugins/rate-limiting/" target="_blank" rel="noopener">
  <span class="lc-ico">🦍</span>
  <span class="lc-body"><span class="lc-title">Kong Gateway — Rate Limiting Plugin (OSS)</span><span class="lc-sub">Official reference for <code>second</code>/<code>minute</code>/<code>hour</code>/<code>day</code> fixed windows, <code>policy</code> (<code>local</code>/<code>cluster</code>/<code>redis</code>), <code>limit_by</code>, <code>fault_tolerant</code>, and response headers.</span></span>
</a>
<a class="link-card" href="https://developer.konghq.com/gateway/db-less-mode/" target="_blank" rel="noopener">
  <span class="lc-ico">📄</span>
  <span class="lc-body"><span class="lc-title">Kong DB-less &amp; Declarative Configuration</span><span class="lc-sub">Explains declarative <code>kong.yml</code> (<code>_format_version: &quot;3.0&quot;</code>) and why <code>policy: cluster</code> is unavailable when <code>KONG_DATABASE=off</code>.</span></span>
</a>
<a class="link-card" href="https://datatracker.ietf.org/doc/html/rfc6585" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">RFC 6585 — Additional HTTP Status Codes (04/2012)</span><span class="lc-sub">The official IETF specification defining HTTP <code>429 Too Many Requests</code> and noting that a 429 response may include the standard HTTP <code>Retry-After</code> header (defined in HTTP semantics, RFC 9110 / RFC 7231).</span></span>
</a>
<a class="link-card" href="https://api-security.owasp.org/editions/2023/en/0x11-t10" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">OWASP API Security Top 10 (2023)</span><span class="lc-sub">Covers API4:2023 Unrestricted Resource Consumption — why missing or misconfigured rate limits lead to service exhaustion and billing spikes.</span></span>
</a>
<a class="link-card" href="https://docs.aws.amazon.com/apigateway/latest/developerguide/api-gateway-request-throttling.html" target="_blank" rel="noopener">
  <span class="lc-ico">☁️</span>
  <span class="lc-body"><span class="lc-title">AWS API Gateway — Throttle API Requests</span><span class="lc-sub">Official guide explaining how AWS API Gateway applies Token Bucket throttling (steady-state rate + burst limit) across stages, routes, and usage plans.</span></span>
</a>
<a class="link-card" href="https://stripe.com/blog/rate-limiters" target="_blank" rel="noopener">
  <span class="lc-ico">💳</span>
  <span class="lc-body"><span class="lc-title">Stripe Engineering — Scaling your API with rate limiters (2017)</span><span class="lc-sub">Paul Tarjan&#39;s production case study on combining Token Bucket, concurrency limiters, load shedders, Redis+Lua atomicity, fail-open design, and dark launching.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 3 · Bài 3.1 · Bảo vệ hệ thống: giới hạn lượt gọi</span>
<h2>Bốn thuật toán giới hạn lượt gọi ở cổng vào: cùng một luồng request, bốn hành vi hoàn toàn khác</h2>
<p class="lead">Qua Chương 2, API Gateway của bạn đã biết kiểm tra <em>ai</em> đang gõ cửa và họ được phép vào những route nào. Nhưng một người dùng hợp lệ cầm sẵn API key hoặc JWT chuẩn vẫn có thể kéo sập toàn bộ backend — chỉ cần một vòng lặp thử lại (retry loop) bị lỗi, một màn hình app di động gọi đồng loạt nhiều API, hay một kẻ cào dữ liệu bào cạn endpoint tốn tài nguyên. Bài này đặt cả bốn thuật toán giới hạn lượt gọi kinh điển — <strong>Fixed Window (Cửa sổ cố định)</strong>, <strong>Sliding Window (Cửa sổ trượt — Nhật ký và Bộ đếm)</strong>, <strong>Token Bucket (Xô token)</strong> và <strong>Leaky Bucket (Xô rò rỉ)</strong> — lên CÙNG một luồng request để bạn chọn đúng thuật toán cho từng loại route ở các gateway ngoài đời thật, đồng thời thấy rõ <code>kong:3.9</code> OSS thực sự làm được gì (chỉ Fixed Window) và khi nào cần xấp xỉ đa cửa sổ, tự viết Lua/Redis, dùng Kong Enterprise, Nginx hay AWS API Gateway.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/redis/learn?lessonSlug=rd-3-5-gioi-han-tan-suat">Redis 3.5 (Giới hạn tần suất, bốn cách)</a>, <a href="/courses/api-design/learn?lessonSlug=api-5-3-rate-limit">API Design 5.3 (Giới hạn tần suất và hạn mức: xô token, header RateLimit, bẫy proxy)</a> và <a href="/courses/nginx/learn?lessonSlug=nginx-7-1-limit-req">Nginx 7.1 (<code>limit_req</code>: ba chế độ burst)</a>: bạn đã biết định nghĩa cơ bản bốn cách giới hạn, cách Token Bucket hồi xu lười, vai trò header <code>RateLimit-*</code> / <code>Retry-After</code> và lỗi <code>trust proxy</code> sau reverse proxy. Bài này KHÔNG giảng lại các nền tảng đó — mỗi thuật toán chỉ nhắc gọn 2–3 dòng, dành trọn dung lượng cho phần mới: <strong>chạy đối đầu trên cùng luồng request, chọn thuật toán + khoá đếm theo từng route, và giới hạn thực tế của <code>kong:3.9</code> OSS</strong>.</p></div>

<h3>Cửa xoay ở quầy lễ tân — vì sao một cổng vào cần nhiều kiểu giới hạn cho từng route?</h3>
<p>Quay lại liên tưởng toà nhà văn phòng nhiều công ty quen thuộc. Sau khi lễ tân kiểm tra thẻ ra vào (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-2-1-key-auth">Bài 2.1</a>) và quyền vào tầng (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-2-4-acl-mtls">Bài 2.4</a>), bạn lắp thêm một <strong>cửa xoay giới hạn lượt</strong> (<strong>rate limiter — bộ giới hạn tần suất</strong>) ở sảnh để thang máy và các phòng bên trong không bị nghẽn. Nhìn dòng người thật đi qua sẽ thấy ngay ba yêu cầu trái ngược:</p>
<ul>
  <li><strong>Đỉnh ở mép giờ:</strong> 5 người chen qua lúc <code>09:00:59</code> và 5 người nữa lúc <code>09:01:01</code> — mỗi phút lịch có đúng 5 người, nhưng thực tế <strong>10 người đã ùa vào thang máy trong 2 giây</strong>.</li>
  <li><strong>Bùng nổ hợp lệ:</strong> Sinh viên vừa mở app di động LabFlow sau lúc nghỉ, màn hình chính bắn đồng loạt 4 lời gọi — nên cho cả 4 qua ngay cho mượt hay bắt xếp hàng đi từng cái một?</li>
  <li><strong>Backend mỏng manh:</strong> Endpoint trợ lý AI chỉ chịu an toàn đúng 1 câu mỗi 200 ms; 5 câu ập vào cùng lúc là worker phía sau quá tải ngay.</li>
</ul>
<p>Đặt bộ giới hạn ngay tại API Gateway giúp chặn mọi request dư thừa <em>trước khi</em> chúng chạm tới CPU backend, luồng JVM của Spring Boot hay kết nối PostgreSQL — đồng thời gán đúng hành vi cho từng nhóm route.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1 — Khoá</span><span class="lz-t">Xác định khoá đếm</span><span class="lz-d">Plugin xác thực (<code>key-auth</code>, <code>jwt</code>) gắn request với một Consumer (hoặc IP thật với route công khai).</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2 — Kiểm lượt</span><span class="lz-t">Chạy thuật toán của route</span><span class="lz-d">Gateway tra trạng thái của khoá đó theo thuật toán (cửa sổ hoặc xô) gán riêng cho route.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3a — Cho qua</span><span class="lz-t">Chuyển tiếp (hoặc điều nhịp)</span><span class="lz-d">Đi thẳng xuống upstream — hoặc chờ tới lượt trong hàng đợi Leaky Bucket — kèm header báo hạn mức.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3b — Chặn</span><span class="lz-t">Dừng ngay với HTTP 429</span><span class="lz-d">Gateway chặn ngay bằng <code>429 Too Many Requests</code> (RFC 6585) + header chuẩn HTTP <code>Retry-After</code> — <strong>0 lượt</strong> chạm upstream.</span></div>
</div>

<div class="note-ct"><strong>Liên hệ thực tế với cuongthai.com:</strong> Trên <code>cuongthai.com</code>, lớp chống spam câu hỏi AI áp dụng giới hạn theo nhiều tầng — số câu mỗi phút, số câu mỗi ngày và số câu mỗi ngày theo IP — trong đó hệ thống đếm <em>CÂU HỎI</em> (request đầu vào), không đếm số vòng gọi tool bên trong agent. Đặt chốt giới hạn ngay ở cửa vào giúp một người dùng spam không thể đốt sạch hạn mức tiền AI theo ngày hoặc làm nghẽn con VPS 6 GB RAM.</div>

<h3>1. Fixed Window (Cửa sổ cố định) — lỗ hổng đánh mép gấp đôi và cách giảm nhẹ trên Kong 3.9 OSS</h3>
<p><em>Nhắc gọn (<a href="/courses/redis/learn?lessonSlug=rd-3-5-gioi-han-tan-suat">Redis 3.5</a>):</em> <strong>Fixed Window</strong> chia thời gian thành từng khung lịch cứng (<code>winId = Math.floor(nowMs / windowMs)</code>), mỗi khoá chỉ giữ 1 bộ đếm (<code>O(1)</code> RAM) rồi đặt về 0 ở mốc chuyển khung. Ở tầng gateway, điểm gãy chí mạng là <strong>lỗ hổng đánh mép cửa sổ (Boundary Burst)</strong>: với ngưỡng <code>5 req/giây</code>, 5 lượt lúc <code>900..980 ms</code> cộng 5 lượt lúc <code>1010..1090 ms</code> đều nhận <code>200 OK</code>, thả <strong>gấp đôi hạn mức (10 request trong 190 ms)</strong> dội thẳng vào Spring Boot và PostgreSQL.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Cửa sổ 0 (0–999 ms)</span><span class="lz-t">5 request lúc 900–980 ms</span><span class="lz-d">Bộ đếm tăng <code>1 → 5</code>. Cả 5 đều qua (<code>200 OK</code>). Cửa sổ 0 vừa chạm trần.</span></div>
  <div class="lz-step"><span class="lz-k">Mốc chuyển giây (1000 ms)</span><span class="lz-t">Bộ đếm đặt lại về 0</span><span class="lz-d">Cửa sổ 1 bắt đầu hoàn toàn mới; Fixed Window không hề nhớ chuyện gì xảy ra cách đó 20 ms.</span></div>
  <div class="lz-step"><span class="lz-k">Cửa sổ 1 (1000–1999 ms)</span><span class="lz-t">5 request lúc 1010–1090 ms</span><span class="lz-d">Bộ đếm lại tăng <code>1 → 5</code>. Cả 5 tiếp tục qua (<code>200 OK</code>).</span></div>
  <div class="lz-step"><span class="lz-k">Hậu quả thực tế</span><span class="lz-t">10 request trong 190 ms!</span><span class="lz-d">Upstream gánh <strong>gấp đôi đỉnh tải cho phép</strong> ngay qua ranh giới giây, làm vọt kết nối CSDL và độ trễ đuôi.</span></div>
</div>

<p><strong>Thực tế cài đặt trên <code>kong:3.9</code> OSS:</strong> Kong OSS cài đặt <strong>Fixed Window</strong> theo các mốc lịch (<code>second</code>, <code>minute</code>, <code>hour</code>, <code>day</code>, <code>month</code>, <code>year</code>) trong plugin <code>rate-limiting</code>; lợi thế là tốn RAM <code>O(1)</code> mỗi khoá và khớp tự nhiên với hạn mức theo lịch (như <em>10.000 lượt/ngày</em>, sẽ học ở <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-3-3-quota-goi">Bài 3.3</a>). Vì Kong OSS không có sẵn cửa sổ trượt hay xô token, các đội thu nhỏ lỗ hổng mép ngay trên bản OSS bằng cách xếp chồng hai cửa sổ — ví dụ đặt đồng thời <code>second: 3</code> <em>và</em> <code>minute: 60</code>.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — tưởng hạn mức Fixed Window &quot;60 request/phút&quot; nghĩa là &quot;mỗi giây chỉ có 1 request.&quot;</strong> Với Fixed Window 1 phút, một client hoàn toàn có thể dồn 60 request ở giây <code>10:00:59</code> và 60 request nữa ở giây <code>10:01:00</code> — tức <strong>120 request trong 2 giây</strong> — mà không dính nổi một mã <code>429</code> nào! Trên Kong OSS, luôn kẹp thêm chốt cửa sổ ngắn (như <code>second: 5</code>) bên cạnh hạn mức theo phút, hoặc dùng Sliding Window / Token Bucket ở những nền tảng có hỗ trợ.</p></div>

<h3>2. Sliding Window (Cửa sổ trượt) — hành vi hồi phục, chi phí RAM thật của Redis ZSET và ranh giới Kong OSS</h3>
<p><em>Nhắc gọn (<a href="/courses/redis/learn?lessonSlug=rd-3-5-gioi-han-tan-suat">Redis 3.5</a>):</em> <strong>Sliding Window</strong> xét khoảng trượt <code>[now - W, now]</code> để bịt lỗ hổng mép gấp đôi. Hai biến thể Log và Counter khác nhau rất mạnh khi đem chạy thật ở gateway:</p>

<h4>Biến thể 2A: Sliding Window Log (Nhật ký cửa sổ trượt — khoá cứng sau burst &amp; rất tốn RAM)</h4>
<p>Lưu dấu thời gian của từng request đã chấp nhận và xoá mốc cũ hơn <code>nowMs - windowMs</code>. Dù chính xác 100% ở mọi mép, Kịch bản B của Demo 1 cho thấy hai cái giá lớn ở tầng gateway: (1) bộ nhớ phình tuyến tính theo hạn mức (<code>O(limit)</code> mỗi khoá), và (2) sau khi client xả hết 5 lượt ở <code>900..980 ms</code>, nó phạt một khoảng <strong>&quot;im lặng cứng&quot;</strong> — dù ngay sau đó client giảm tốc gửi rất ngoan 1 request/200 ms, cả 4 lượt ở <code>1200, 1400, 1600, 1800 ms</code> vẫn bị chặn sạch cho tới tận <code>1900 ms</code>.</p>

<h4>Biến thể 2B: Sliding Window Counter (Bộ đếm có trọng số — RAM O(1) &amp; hồi phục mượt)</h4>
<p>Chỉ giữ đúng hai số nguyên mỗi khoá — số lượt cửa sổ trước (<code>prevCount</code>) và cửa sổ hiện tại (<code>currCount</code>) — rồi tính trọng số theo phần trăm thời gian chồng lấn:</p>

<pre><code class="language-text">prevWeight = (W - elapsed) / W
estimated  = prevCount * prevWeight + currCount
cho qua neu (estimated + 1) &lt;= limit</code></pre>

<p>Trên pha đánh mép (<code>limit = 5</code>, <code>W = 1000 ms</code>), lúc <code>t = 1010 ms</code> (chồng <code>99%</code> với Cửa sổ 0), <code>estimated = 5 × 0,99 + 0 = 4,95</code>; cộng thêm 1 thành <code>5,95 &gt; 5</code> nên gateway chặn ngay bằng <code>429</code>. Khi Cửa sổ 1 trôi dần (<code>1200..1800 ms</code>), <code>prevWeight</code> giảm đều (<code>0,8 → 0,2</code>), mở dần lượt giúp client hồi phục êm ái ở nhịp 1 request/200 ms — mà chỉ tốn đúng <strong>bộ nhớ O(1)</strong>.</p>

<p><strong>Phép tính ước lượng RAM (cận dưới mảng Node so với Redis ZSET thật):</strong> Giả sử gateway có <code>100.000</code> consumer đang hoạt động ở mức <code>1.000 request/phút</code> (giả định ~64 B chi phí key/bảng băm):</p>
<ul>
  <li><strong>Sliding Window Counter:</strong> <code>100.000 × (64 + 24 B) ≈ 8,4 MB</code> — nhẹ tênh trên mọi máy chủ nhỏ.</li>
  <li><strong>Sliding Window Log bằng mảng số thuần trong Node (cận dưới):</strong> Giả sử ~16 B/mốc thời gian, <code>100.000 × (64 + 1.000 × 16 B) ≈ 1.532 MB (~1,5 GB)</code>. <strong>Con số ~1,5 GB này chỉ là cận dưới</strong> khi lưu mảng số ngay trong tiến trình Node!</li>
  <li><strong>Sliding Window Log trong Redis Sorted Set (ZSET) thật:</strong> Redis ZSET dùng đồng thời cấu trúc skiplist + bảng băm (hash table), và mỗi member phải <em>duy nhất</em> (hai request có thể đến cùng một mili-giây nên không thể chỉ lưu đúng số timestamp). Thực tế mỗi phần tử ZSET tốn khoảng <strong>80–100 B</strong> — gấp 5–6 lần mảng số thuần — đẩy 100.000 khoá × 1.000 phần tử lên tới <strong>~7,6 GB ở 80 B/phần tử, ~9,5–10 GB ở 100 B/phần tử</strong>! Mức này vượt xa con VPS 6 GB RAM như <code>cuongthai.com</code>.</li>
</ul>

<p><strong>Ranh giới minh bạch của <code>kong:3.9</code> OSS:</strong> Cửa sổ trượt tích hợp sẵn của Kong (<code>window_type: sliding</code>) chỉ có trong plugin trả phí <code>rate-limiting-advanced</code> (Enterprise) — <em>không</em> có trong <code>kong:3.9</code> OSS. Trên ngăn xếp mã nguồn mở, các đội hoặc xếp chồng nhiều cửa sổ Fixed Window trên Kong OSS, hoặc chạy script Lua nguyên tử trên Redis (qua <code>pre-function</code> / plugin tự viết, học tiếp ở <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-3-2-redis-cum">Bài 3.2</a> và <a href="/courses/nodejs/learn?lessonSlug=nodejs-12-4-nguyen-tu-rate-limit-lock">Node.js 12.4</a>).</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — ghi cả request đã bị chặn <code>429</code> vào Nhật ký cửa sổ trượt (Sliding Window Log), hoặc dùng Log cho route hạn mức lớn.</strong> (1) Nếu mã đẩy dấu thời gian của cả request bị từ chối <code>429</code> vào log, kẻ xấu chỉ cần bắn đều 100 req/s là khoá chết nạn nhân <em>vĩnh viễn</em> (cửa sổ không bao giờ vơi) đồng thời làm RAM phình vô hạn — chỉ lưu request <em>được cho qua</em>. (2) Không bao giờ dùng Sliding Window Log cho route có <code>limit</code> lớn (vài trăm đến hàng nghìn lượt/cửa sổ); hãy đổi sang Sliding Window Counter hoặc Token Bucket để giữ RAM ở <code>O(1)</code>.</p></div>

<h3>3. Token Bucket và Leaky Bucket — ưu tiên độ mượt cho người dùng hay nhịp chảy phẳng cho backend?</h3>
<p><em>Nhắc gọn (<a href="/courses/api-design/learn?lessonSlug=api-5-3-rate-limit">API Design 5.3</a> &amp; <a href="/courses/nginx/learn?lessonSlug=nginx-7-1-limit-req">Nginx 7.1</a>):</em></p>
<ul>
  <li><strong>Token Bucket (Xô token)</strong> tích tối đa <code>capacity</code> đồng xu và hồi xu lười theo <code>refillRate</code> chỉ tốn <code>O(1)</code> RAM (đã tự cài trong Express ở <a href="/courses/api-design/learn?lessonSlug=api-5-3-rate-limit">API Design 5.3</a>). Hai nút vặn độc lập này cho phép app di động vừa mở sau lúc nghỉ bùng nổ ngay tối đa <code>capacity</code> lời gọi với <strong>0 ms trễ thêm</strong> trong khi vẫn ghìm tốc độ trung bình dài hạn — đúng mô hình của <strong>AWS API Gateway</strong> (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-7-2-cloud">Bài 7.2</a>).</li>
  <li><strong>Leaky Bucket (Xô rò rỉ)</strong> xả ra theo nhịp hằng số tuyệt đối <code>leakRate</code> (ví dụ đúng 1 request mỗi 200 ms). Ngoài đời thuật ngữ này đi kèm hai chế độ khác nhau rõ rệt:
    <ul>
      <li><strong>Traffic Shaping (Điều tiết / Dạng hàng đợi):</strong> <em>giữ request thừa lại</em> trong một hàng đợi đến trước ra trước (<strong>FIFO</strong> — First-In, First-Out) có sức chứa <code>capacity</code> rồi <em>xả đều</em> xuống backend theo nhịp cố định; request tràn sức chứa bị chặn ngay <code>429</code>. Trong Demo 1 và Demo 2, ta cài gọn cơ chế này chỉ bằng một mốc thời gian &quot;được phép kế tiếp&quot; (<code>nextFreeMs</code>) cho mỗi khoá.</li>
      <li><strong>Policing (Kiểm soát / Dạng bộ đo):</strong> <em>chỉ đo</em> tốc độ tới rồi cho qua ngay hoặc chặn ngay (<code>429</code>), không bắt xếp hàng chờ — tương đương <code>limit_req ... burst=N nodelay</code> của Nginx (<a href="/courses/nginx/learn?lessonSlug=nginx-7-1-limit-req">Nginx 7.1</a>) và về hành vi tương đương Token Bucket.</li>
    </ul>
  </li>
</ul>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Cùng lúc t = 0 ms</span><span class="lz-t">4 request song song tới cửa</span><span class="lz-d">App di động LabFlow mở màn hình và gửi đồng loạt 4 lời gọi API.</span></div>
  <div class="lz-step"><span class="lz-k">Token Bucket</span><span class="lz-t">Cả 4 thoát ra ở t = 0 ms</span><span class="lz-d">Độ trễ thêm <code>0ms, 0ms, 0ms, 0ms</code>. Người dùng thấy cực nhanh, nhưng backend nhận một cú bùng nổ 4 request.</span></div>
  <div class="lz-step"><span class="lz-k">Leaky Bucket (Hàng đợi)</span><span class="lz-t">Mỗi 200 ms thả đúng 1 cái</span><span class="lz-d">Request ra khỏi cổng lúc <code>0ms, +200ms, +400ms, +600ms</code>. Backend êm ru, nhưng request thứ 4 phải đợi 600 ms.</span></div>
</div>

<p><strong>Nếu đặt hàng đợi Leaky Bucket quá sâu thì sao?</strong> Bọc endpoint AI chậm với <code>leakRate = 1 req/giây</code> mà đặt <code>capacity = 150</code> sẽ khiến request thứ 120 phải xếp hàng suốt 120 giây — đâm thẳng vào timeout trình duyệt hoặc <strong>giới hạn ~100–125 giây của Cloudflare (lỗi 524)</strong>. Client ngắt kết nối và tự thử lại trong khi gateway vẫn đẩy request &quot;xác sống&quot; xuống đốt tài nguyên backend. Luôn giữ hàng đợi Leaky Bucket nông (tối đa vài giây) và trả <code>429</code> thật nhanh khi đầy.</p>

<h4>Chọn khoá đếm (<code>limit_by</code>) và lưu ý khi chạy nhiều node</h4>
<p>Dù chọn thuật toán nào, bạn vẫn phải trả lời: <em>đếm theo khoá gì?</em> Trong plugin <code>rate-limiting</code> của Kong, đó là trường <code>limit_by</code> (<code>consumer</code>, <code>credential</code>, <code>ip</code>, <code>header</code>…):</p>
<ul>
  <li><strong>Route đã đăng nhập</strong> (như <code>GET /api/rooms</code>, <code>POST /api/bookings</code>): khoá theo <strong><code>consumer</code></strong> (Consumer ID / <code>sub</code> trong JWT đã xác minh) hoặc <strong><code>credential</code></strong> để mỗi người dùng/ứng dụng có hạn mức tách biệt dù họ đổi mạng.</li>
  <li><strong>Route công khai</strong> (chưa đăng nhập): buộc phải khoá theo <strong><code>ip</code></strong>, nhưng cần tránh hai bẫy — đứng sau reverse proxy/CDN phải bóc IP thật qua <code>trusted_ips</code> (<a href="/courses/api-design/learn?lessonSlug=api-5-3-rate-limit">API Design 5.3</a>, <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-2-4-acl-mtls">Bài 2.4</a>), ĐỒNG THỜI người dùng sau Wi-Fi văn phòng/trường học dùng chung <strong>NAT</strong> hoặc mạng di động dùng <strong>CGNAT</strong> sẽ chung một IP công khai — đặt ngưỡng IP quá gắt có thể khoá lây cả phòng lab khi chỉ một sinh viên gửi lỗi (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-3-4-kich-thuoc-bot">Bài 3.4</a>).</li>
  <li><strong>Lưu ý nhiều node (nối sang Bài 3.2):</strong> Dù chọn thuật toán và khoá chuẩn tới đâu, chế độ mặc định <code>policy: local</code> của Kong chỉ đếm <em>riêng trong RAM từng node</em> — chạy <code>N</code> node Kong với ngưỡng <code>100</code> nghĩa là giới hạn thật bị nhân lên thành <strong><code>N × 100</code></strong>. Sang <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-3-2-redis-cum">Bài 3.2</a>, ta sẽ chuyển bộ đếm sang Redis dùng chung.</li>
</ul>

<h4>Bảng tổng hợp chọn thuật toán theo route — và khả năng thực tế trên Kong 3.9 OSS</h4>
<p><strong>Chốt rõ giới hạn của <code>kong:3.9</code> OSS:</strong> Plugin <code>rate-limiting</code> bản mã nguồn mở <em>chỉ</em> làm được <strong>Fixed Window</strong>. Bốn biến thể còn lại đều cần plugin trả phí <code>rate-limiting-advanced</code>, viết Lua qua <code>pre-function</code>/plugin tự viết kèm Redis, hoặc đặt một lớp khác như Nginx hay AWS API Gateway.</p>

<table>
  <thead>
    <tr><th>Thuật toán</th><th>Hở mép gấp đôi?</th><th>Trải nghiệm bùng nổ / Làm mượt</th><th>RAM / khoá</th><th>Làm được trên Kong 3.9 OSS không?</th><th>Thấy ở Gateway nào ngoài đời</th><th>Hợp nhóm route nào của LabFlow</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Fixed Window</strong></td><td><strong>Có (tới 2×)</strong></td><td>Tức thì 0 ms / Không làm mượt</td><td><code>O(1)</code> (~80 B)</td><td><strong>Có (có sẵn)</strong> — plugin <code>rate-limiting</code></td><td><strong>Kong 3.9 OSS</strong> (<code>rate-limiting</code>)</td><td>Hạn mức ngày/tháng; ghép <code>second</code>+<code>minute</code></td></tr>
    <tr><td><strong>Sliding Window Log</strong></td><td>Không (chuẩn 100%)</td><td>Tức thì, nhưng khoá cứng sau burst / Không</td><td><strong><code>O(limit)</code> (~80–100 B/phần tử trong Redis ZSET!)</strong></td><td><strong>Không</strong> — cần viết Lua (<code>pre-function</code>/plugin tự viết) + Redis</td><td>Route bảo mật hạn mức rất nhỏ (OTP/đăng nhập)</td><td>Auth hạn mức thấp (vd 5 OTP/10 phút)</td></tr>
    <tr><td><strong>Sliding Window Counter</strong></td><td>Triệt tiêu (xấp xỉ tốt)</td><td>Tức thì + hồi phục mượt / Không</td><td><code>O(1)</code> (~88 B)</td><td><strong>Không</strong> — cần <code>rate-limiting-advanced</code> trả phí, hoặc Lua + Redis</td><td><strong>Kong Enterprise</strong> (<code>rate-limiting-advanced</code>), Cloudflare</td><td><code>POST /api/bookings</code> (chống spam ghi chặt)</td></tr>
    <tr><td><strong>Token Bucket</strong></td><td>Không (chặn bởi <code>capacity</code>)</td><td><strong>Mượt nhất (0 ms burst)</strong> / Một phần (giữ trung bình)</td><td><code>O(1)</code> (~80 B)</td><td><strong>Không</strong> — chỉ xấp xỉ bằng <code>second</code>+<code>minute</code>, hoặc Lua/plugin tự viết</td><td><strong>AWS API Gateway</strong>, Stripe, Envoy</td><td><code>GET /api/rooms</code> (tương tác web/mobile)</td></tr>
    <tr><td><strong>Leaky Bucket (Hàng đợi)</strong></td><td>Không</td><td>Chờ hàng đợi / <strong>Làm mượt tốt nhất (nhịp phẳng)</strong></td><td><code>O(1)</code> (~80 B)</td><td><strong>Không</strong> — cần plugin tự viết, hoặc đặt Nginx phía trước</td><td><strong>Nginx <code>limit_req</code></strong> + <code>burst=N</code> (không <code>nodelay</code>) = hàng đợi (mặc định <code>burst=0</code> = từ chối ngay, mã 503 trừ khi đặt <code>limit_req_status 429</code>); bộ điều tốc</td><td><code>POST /api/ai/ask</code> (AI/bên thứ 3 dễ quá tải)</td></tr>
  </tbody>
</table>

<h3>Chạy thử từng bước: so cả bốn thuật toán trên cùng một luồng request và qua Gateway Mini thật</h3>
<p>Lý thuyết xong rồi — giờ hãy tự tay chạy hai chương trình Node.js (Node 22+, không cần cài gói npm nào, chạy giống nhau trên Mac/Windows/Linux) để nhìn tận mắt cả năm biến thể phản ứng trên <em>cùng một luồng request</em> và chạy thật qua một API Gateway mini.</p>

<h4>Demo 1 — So sánh đối đầu cả 5 biến thể trên 4 kịch bản chuẩn hoá</h4>
<p>Tệp <code>chay/api-gateway-3-1-thuat-toan/01-so-sanh-4-thuat-toan.mjs</code> cài đặt đủ 5 biến thể từ đầu với cùng hạn mức danh nghĩa (<code>5 request / 1000 ms</code>) rồi phát lại chính xác từng mili-giây cho tất cả. Dưới đây là hai lớp cốt lõi — <code>SlidingWindowCounter</code> và <code>LeakyBucketQueue</code> — cho thấy chỉ vài dòng code khác nhau tạo ra hai hành vi trái ngược hẳn:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Trich tu chay/api-gateway-3-1-thuat-toan/01-so-sanh-4-thuat-toan.mjs</span>
class SlidingWindowCounter {
  constructor(limit, windowMs) {
    this.limit = limit;
    this.windowMs = windowMs;
    this.state = new Map(); <span class="tok-comment">// key -&gt; { winId, prevCount, currCount }</span>
  }
  allow(key, nowMs) {
    const winId = Math.floor(nowMs / this.windowMs);
    let st = this.state.get(key);
    if (!st) { st = { winId, prevCount: 0, currCount: 0 }; this.state.set(key, st); }
    else if (winId === st.winId + 1) { st.prevCount = st.currCount; st.currCount = 0; st.winId = winId; }
    else if (winId &gt; st.winId + 1) { st.prevCount = 0; st.currCount = 0; st.winId = winId; }

    const elapsedInWin = nowMs - winId * this.windowMs;
    const prevWeight = (this.windowMs - elapsedInWin) / this.windowMs;
    const estimated = st.prevCount * prevWeight + st.currCount;
    if (estimated + 1 &lt;= this.limit) {
      st.currCount += 1;
      return { allowed: true, remaining: Math.max(0, Math.floor(this.limit - (estimated + 1))), waitMs: 0 };
    }
    return { allowed: false, remaining: 0, waitMs: 0, retryMs: Math.max(1, Math.ceil(this.windowMs / this.limit)) };
  }
}

class LeakyBucketQueue {
  constructor(capacity, leakPerSec) {
    this.capacity = capacity;
    this.intervalMs = Math.round(1000 / leakPerSec);
    this.state = new Map(); <span class="tok-comment">// key -&gt; { nextFreeMs }</span>
  }
  allow(key, nowMs) {
    let st = this.state.get(key) ?? { nextFreeMs: nowMs };
    this.state.set(key, st);
    const startAt = Math.max(nowMs, st.nextFreeMs);
    const waitMs = startAt - nowMs;
    const maxQueueWaitMs = (this.capacity - 1) * this.intervalMs;
    if (waitMs &lt;= maxQueueWaitMs) {
      st.nextFreeMs = startAt + this.intervalMs;
      return { allowed: true, waitMs, exitAtMs: startAt };
    }
    return { allowed: false, waitMs: 0, retryMs: Math.max(1, waitMs - maxQueueWaitMs) };
  }
}</code></pre>

<p>Chạy Demo 1 (đo trên máy soạn: macOS arm64, Node v22.23.3 — mô phỏng tất định nên kết quả khớp từng con số trên mọi máy):</p>

<pre><code class="language-bash">node chay/api-gateway-3-1-thuat-toan/01-so-sanh-4-thuat-toan.mjs</code></pre>

<div class="out">=== SCENARIO A: BOUNDARY BURST (10 reqs in 190ms across t=1000ms boundary; limit=5/1000ms) ===
1. Fixed Window          | allowed=10/10 | blocked= 0 | maxAddedDelay=   0ms
  trace: 900ms:200  920ms:200  940ms:200  960ms:200  980ms:200  1010ms:200  1030ms:200  1050ms:200  1070ms:200  1090ms:200
2. Sliding Window Log    | allowed= 5/10 | blocked= 5 | maxAddedDelay=   0ms
  trace: 900ms:200  920ms:200  940ms:200  960ms:200  980ms:200  1010ms:429  1030ms:429  1050ms:429  1070ms:429  1090ms:429
3. Sliding Win Counter   | allowed= 5/10 | blocked= 5 | maxAddedDelay=   0ms
  trace: 900ms:200  920ms:200  940ms:200  960ms:200  980ms:200  1010ms:429  1030ms:429  1050ms:429  1070ms:429  1090ms:429
4. Token Bucket          | allowed= 5/10 | blocked= 5 | maxAddedDelay=   0ms
  trace: 900ms:200  920ms:200  940ms:200  960ms:200  980ms:200  1010ms:429  1030ms:429  1050ms:429  1070ms:429  1090ms:429
5. Leaky Bucket Queue    | allowed= 5/10 | blocked= 5 | maxAddedDelay= 720ms
  trace: 900ms:200  920ms:200(+180ms)  940ms:200(+360ms)  960ms:200(+540ms)  980ms:200(+720ms)  1010ms:429  1030ms:429  1050ms:429  1070ms:429  1090ms:429

=== SCENARIO B: RECOVERY AFTER BURST (5 reqs at 900..980ms, then steady 1 req/200ms at 1200..1800ms) ===
1. Fixed Window          | allowed= 9/9 | blocked= 0 | maxAddedDelay=   0ms
  trace: 900ms:200  920ms:200  940ms:200  960ms:200  980ms:200  1200ms:200  1400ms:200  1600ms:200  1800ms:200
2. Sliding Window Log    | allowed= 5/9 | blocked= 4 | maxAddedDelay=   0ms
  trace: 900ms:200  920ms:200  940ms:200  960ms:200  980ms:200  1200ms:429  1400ms:429  1600ms:429  1800ms:429
3. Sliding Win Counter   | allowed= 9/9 | blocked= 0 | maxAddedDelay=   0ms
  trace: 900ms:200  920ms:200  940ms:200  960ms:200  980ms:200  1200ms:200  1400ms:200  1600ms:200  1800ms:200
4. Token Bucket          | allowed= 9/9 | blocked= 0 | maxAddedDelay=   0ms
  trace: 900ms:200  920ms:200  940ms:200  960ms:200  980ms:200  1200ms:200  1400ms:200  1600ms:200  1800ms:200
5. Leaky Bucket Queue    | allowed= 9/9 | blocked= 0 | maxAddedDelay= 720ms
  trace: 900ms:200  920ms:200(+180ms)  940ms:200(+360ms)  960ms:200(+540ms)  980ms:200(+720ms)  1200ms:200(+700ms)  1400ms:200(+700ms)  1600ms:200(+700ms)  1800ms:200(+700ms)

=== SCENARIO C: LEGITIMATE MOBILE BURST (4 parallel reqs at t=5000ms after idle; limit=5/1000ms) ===
1. Fixed Window          | allowed= 4/4 | blocked= 0 | maxAddedDelay=   0ms
  trace: 5000ms:200  5000ms:200  5000ms:200  5000ms:200
2. Sliding Window Log    | allowed= 4/4 | blocked= 0 | maxAddedDelay=   0ms
  trace: 5000ms:200  5000ms:200  5000ms:200  5000ms:200
3. Sliding Win Counter   | allowed= 4/4 | blocked= 0 | maxAddedDelay=   0ms
  trace: 5000ms:200  5000ms:200  5000ms:200  5000ms:200
4. Token Bucket          | allowed= 4/4 | blocked= 0 | maxAddedDelay=   0ms
  trace: 5000ms:200  5000ms:200  5000ms:200  5000ms:200
5. Leaky Bucket Queue    | allowed= 4/4 | blocked= 0 | maxAddedDelay= 600ms
  trace: 5000ms:200  5000ms:200(+200ms)  5000ms:200(+400ms)  5000ms:200(+600ms)

=== SCENARIO D: MEMORY FOOTPRINT ESTIMATE (100,000 active keys, limit=1,000 req/min) ===
Fixed Window             | perKey~    80 B | 100k keys~    7.6 MB | 1 winId + 1 counter
Sliding Window Counter   | perKey~    88 B | 100k keys~    8.4 MB | 1 winId + prevCount + currCount
Token Bucket             | perKey~    80 B | 100k keys~    7.6 MB | 1 tokens (float64) + 1 lastMs
Leaky Bucket Queue       | perKey~    80 B | 100k keys~    7.6 MB | 1 nextFreeMs (or waterLevel + lastMs)
Sliding Log (Node arr)   | perKey~ 16064 B | 100k keys~ 1532.0 MB | 1,000 timestamps/key (~16B/entry in Node array — lower bound)
Sliding Log (Redis ZSET) | perKey~ 80064 B | 100k keys~ 7635.5 MB | 1,000 entries/key (~80B/entry; ~80-100B in practice: skiplist+hash+unique member)</div>

<p>Đọc bốn khối kết quả đó như một bức ảnh chụp X-quang — từng thuật toán lộ rõ bản chất:</p>
<ul>
  <li><strong>Kịch bản A:</strong> Chỉ duy nhất <code>Fixed Window</code> để lọt pha đánh mép (<code>10/10</code> trong 190 ms). Bốn biến thể còn lại đều chặn gọn ở <code>5/10</code>, riêng <code>Leaky Bucket Queue</code> còn kéo giãn 5 request lọt qua thêm <code>+180ms, +360ms, +540ms, +720ms</code> để chúng rời cổng đúng nhịp <code>900, 1100, 1300, 1500, 1700 ms</code>!</li>
  <li><strong>Kịch bản B:</strong> Nhìn sự đối lập giữa <code>Sliding Window Log</code> với <code>Sliding Win Counter</code> / <code>Token Bucket</code>! Vì 5 request dồn cuối Cửa sổ 0, <code>Sliding Window Log</code> từ chối sạch cả 4 lượt gửi đều lúc <code>1200..1800 ms</code> (<code>5/9</code>), trong khi <code>Token Bucket</code> và <code>Sliding Win Counter</code> cho client hồi phục êm ái (<code>9/9</code>) ở nhịp 1 request/200 ms.</li>
  <li><strong>Kịch bản C:</strong> Khi app di động LabFlow mở màn hình và bắn 4 lời gọi cùng lúc, <code>Token Bucket</code> trả về với <code>0 ms</code> chờ thêm, còn <code>Leaky Bucket Queue</code> buộc request thứ 4 đứng chờ <code>+600 ms</code> để backend không bị giật cục.</li>
  <li><strong>Kịch bản D:</strong> Với 100.000 khoá đang hoạt động ở mức 1.000 req/phút, bốn thuật toán chỉ tốn <code>7,6–8,4 MB</code> RAM, trong khi <code>Sliding Window Log</code> có cận dưới <code>~1.532 MB</code> (~1,5 GB) với mảng số trong Node và trên Redis ZSET thật vọt lên <code>~7.635,5 MB</code> (~7,6 GB ở 80 B/phần tử, ~9,5–10 GB ở 100 B/phần tử)!</li>
</ul>

<h4>Demo 2 — Gateway Mini chạy HTTP thật với 3 service phía sau và 4 thuật toán theo từng route</h4>
<p>Giờ hãy bắn request HTTP thật bằng <code>fetch()</code> qua một API Gateway mini bằng Node.js (<code>:21432</code>) đứng trước ba service giả tách riêng — <code>rooms-service</code> (<code>:21430</code>), <code>bookings-service</code> (<code>:21431</code>) và <code>ai-service</code> (<code>:21433</code>). Mỗi route của LabFlow dùng đúng thuật toán hợp với tính chất công việc, gắn đủ header <code>RateLimit-*</code> + <code>Retry-After</code> và đếm riêng số lượt chạm từng upstream (<code>upstreamHits</code>) để chứng minh request <code>429</code> không hề chạm vào backend:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Trich tu chay/api-gateway-3-1-thuat-toan/02-gateway-mini-4-thuat-toan.mjs</span>
const ROUTES = [
  { method: &#39;GET&#39;,  path: &#39;/api/legacy/rooms&#39;, upstreamPort: ROOMS_PORT,    service: &#39;rooms-service&#39;,    algo: &#39;fixed-window&#39;,           limiter: limiters.fixed },
  { method: &#39;POST&#39;, path: &#39;/api/bookings&#39;,     upstreamPort: BOOKINGS_PORT, service: &#39;bookings-service&#39;, algo: &#39;sliding-window-counter&#39;, limiter: limiters.sliding },
  { method: &#39;GET&#39;,  path: &#39;/api/rooms&#39;,        upstreamPort: ROOMS_PORT,    service: &#39;rooms-service&#39;,    algo: &#39;token-bucket&#39;,           limiter: limiters.token },
  { method: &#39;POST&#39;, path: &#39;/api/ai/ask&#39;,       upstreamPort: AI_PORT,       service: &#39;ai-service&#39;,       algo: &#39;leaky-bucket-queue&#39;,     limiter: limiters.leaky },
];</code></pre>

<p>Chạy Demo 2 (đo trên máy soạn: macOS arm64, Node v22.23.3 — một lần chạy thật; độ trễ từng mili-giây trên máy bạn sẽ chênh nhẹ vài ms):</p>

<pre><code class="language-bash">node chay/api-gateway-3-1-thuat-toan/02-gateway-mini-4-thuat-toan.mjs</code></pre>

<div class="out">=== PHASE 1: BOUNDARY BURST ON LIVE HTTP GATEWAY (limit=3 req / 1000ms) ===
1.1 Fixed Window   GET  /api/legacy/rooms (6 reqs in ~250ms) -&gt; [200, 200, 200, 200, 200, 200] | roomsHits=6 (2x limit leaked!)
1.2 Sliding Win    POST /api/bookings     (6 reqs in ~250ms) -&gt; [200, 200, 200, 429, 429, 429] | bookingsHits=3 | Retry-After=1s

=== PHASE 2: TOKEN BUCKET ON GET /api/rooms (capacity=4, refill=2 req/s) ===
2.1 req#1 -&gt; HTTP 200 | remaining=3/4 | wait=0ms | roomsHitsAdded=4
2.2 req#2 -&gt; HTTP 200 | remaining=2/4 | wait=0ms | roomsHitsAdded=4
2.3 req#3 -&gt; HTTP 200 | remaining=1/4 | wait=0ms | roomsHitsAdded=4
2.4 req#4 -&gt; HTTP 200 | remaining=0/4 | wait=0ms | roomsHitsAdded=4
2.5 req#5 -&gt; HTTP 429 | remaining=0/4 | Retry-After=1s | wait=0ms | roomsHitsAdded=4
2.6 After 600ms refill -&gt; HTTP 200 | remaining=0/4 | service=rooms-service (Node.js)

=== PHASE 3: LEAKY BUCKET QUEUE ON POST /api/ai/ask (capacity=3, leak=1 req / 200ms) ===
3.1 req#1 -&gt; HTTP 200 | queueWait=0ms | totalLatency=2ms
3.2 req#2 -&gt; HTTP 200 | queueWait=200ms | totalLatency=202ms
3.3 req#3 -&gt; HTTP 200 | queueWait=400ms | totalLatency=401ms
3.4 req#4 -&gt; HTTP 429 | queueWait=0ms | totalLatency=1ms | Retry-After=1s
3.5 req#5 -&gt; HTTP 429 | queueWait=0ms | totalLatency=1ms | Retry-After=1s
3.6 Upstream ai-service hits added during 5-req burst: 3 (2 excess reqs dropped at gateway, 0 backend load!)</div>

<p>Nhìn kỹ kết quả cả ba pha chạy qua socket HTTP thật:</p>
<ul>
  <li><strong>Pha 1:</strong> Bắn 3 request lúc <code>:820 ms</code> rồi 3 request nữa lúc <code>:050 ms</code> (cách nhau ~230 ms), <code>Fixed Window</code> thả lọt cả <code>6/6 HTTP 200</code> xuống <code>rooms-service</code>, còn <code>Sliding Window Counter</code> chặn sạch đợt 2 (<code>[200, 200, 200, 429, 429, 429]</code>, <code>bookingsHits=3</code>, <code>Retry-After=1s</code>).</li>
  <li><strong>Pha 2:</strong> <code>Token Bucket</code> cho 4 request song song qua với <code>wait=0ms</code>, chặn request #5 bằng <code>HTTP 429</code> (<code>roomsHitsAdded</code> giữ nguyên ở <code>4</code>), rồi sau <code>600 ms</code> hồi xu (<code>0,6s × 2 req/s = 1,2 xu</code>) thì cho request tiếp theo qua <code>HTTP 200</code> ngon lành.</li>
  <li><strong>Pha 3:</strong> <code>Leaky Bucket Queue</code> điều nhịp 3 lời gọi AI song song ở mốc <code>2 ms</code>, <code>202 ms</code> và <code>401 ms</code> để <code>ai-service</code> không bị sốc tải đồng thời, còn #4 và #5 bị loại ngay trong <code>1 ms</code> với <code>HTTP 429</code> + <code>Retry-After=1s</code> (<code>0</code> lượt tải thừa rơi xuống <code>ai-service</code>!).</li>
</ul>

<h4>Cấu hình tương ứng trên Kong 3.9 OSS (<code>kong.yml</code> DB-less + lệnh <code>curl</code>)</h4>
<p><em>(Đoạn này chưa chạy trên máy soạn — máy soạn không cài Docker và Kong nên không kèm khối <code>.out</code>; hành vi tương đương đã chạy thật ở Demo 1 và Demo 2 phía trên.)</em></p>

<p>Nhớ hai ràng buộc cốt lõi của <code>kong:3.9</code> OSS: (1) plugin <code>rate-limiting</code> bản OSS chỉ hỗ trợ <strong>Fixed Window</strong> — nên với <code>GET /api/rooms</code>, ta <em>xấp xỉ</em> kiểm soát bùng nổ + tốc độ dài hạn bằng cách xếp chồng <code>second: 5</code> + <code>minute: 100</code> (đây <strong>không phải</strong> Token Bucket thật), và với <code>POST /api/bookings</code> ta xếp chồng <code>second: 2</code> + <code>minute: 20</code> để bóp chặt lỗ hổng mép mà không cần bản trả phí <code>rate-limiting-advanced</code>; (2) ở chế độ DB-less (<code>KONG_DATABASE=off</code>), <code>policy: cluster</code> không dùng được (vì cần CSDL), nên chạy thử một container bằng Docker dùng <code>policy: local</code> (sang <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-3-2-redis-cum">Bài 3.2</a> sẽ chuyển sang <code>policy: redis</code> cho nhiều node).</p>

<pre><code class="language-yaml"><span class="tok-comment"># kong.yml — Kong 3.9 OSS DB-less (_format_version: &quot;3.0&quot;)</span>
<span class="tok-comment"># (khong chay tren may soan — tu chay tren may ban bang Docker Compose)</span>
_format_version: &quot;3.0&quot;

consumers:
  - username: student-mobile
    keyauth_credentials:
      - key: lf_live_stu_01

services:
  - name: rooms-service
    url: http://rooms-service:3001
    routes:
      - name: rooms-read
        paths: [&quot;/api/rooms&quot;]
        methods: [&quot;GET&quot;]
        strip_path: false
        plugins:
          - name: key-auth
            config:
              key_names: [&quot;apikey&quot;]
              hide_credentials: true
          - name: rate-limiting
            <span class="tok-comment"># Xap xi tren Kong OSS bang cach xep chong 2 cua so Fixed Window second + minute (khong phai Token Bucket that)</span>
            config:
              second: 5                  <span class="tok-comment"># cua so ngan: chan bung no trong 1 giay</span>
              minute: 100                <span class="tok-comment"># cua so dai: khong che tong luot moi phut</span>
              policy: local              <span class="tok-comment"># noi luu bo dem: local (RAM cua node; nhieu node dung redis o Bai 3.2; cluster can CSDL)</span>
              limit_by: consumer         <span class="tok-comment"># khoa dem: consumer | credential | ip | header</span>
              fault_tolerant: true       <span class="tok-comment"># true = kho dem hong thi van cho qua (gioi han tam mat tac dung; false -&gt; tra HTTP 500)</span>
              hide_client_headers: false <span class="tok-comment"># false = gui header RateLimit-* / X-RateLimit-* cho client; true = an di</span>

  - name: bookings-service
    url: http://bookings-service:8081
    routes:
      - name: bookings-create
        paths: [&quot;/api/bookings&quot;]
        methods: [&quot;POST&quot;]
        strip_path: false
        plugins:
          - name: key-auth
            config:
              key_names: [&quot;apikey&quot;]
              hide_credentials: true
          - name: rate-limiting
            config:
              second: 2                  <span class="tok-comment"># chot 1 giay chat de thu nho lo hong mep Fixed Window</span>
              minute: 20                 <span class="tok-comment"># tran moi phut cho route ghi</span>
              policy: local              <span class="tok-comment"># bo dem RAM mot node (nhieu node -&gt; policy: redis o Bai 3.2)</span>
              limit_by: consumer         <span class="tok-comment"># tach han muc rieng theo tung consumer da xac thuc</span>
              fault_tolerant: true       <span class="tok-comment"># hong-mo khi kho dem loi (dat false = hong-dong tra HTTP 500)</span>
              hide_client_headers: false <span class="tok-comment"># bat header RateLimit-* de client tu lui nhip</span></code></pre>

<p>Khi bạn khởi chạy Kong 3.9 OSS bằng Docker với tệp <code>kong.yml</code> trên và bắn liên tiếp 4 request vào <code>POST /api/bookings</code>:</p>

<pre><code class="language-bash"><span class="tok-comment"># Ban 4 request lien tiep trong 1 giay vao bookings-create (second: 2, minute: 20)</span>
for i in 1 2 3 4; do
  echo &quot;--- req #$i ---&quot;
  curl -i -s -X POST http://127.0.0.1:8000/api/bookings -H &quot;apikey: lf_live_stu_01&quot; | grep -iE &quot;^(HTTP/|RateLimit-|X-RateLimit-|Retry-After)&quot;
done</code></pre>

<p><strong>Kết quả dự kiến theo tài liệu Kong (chưa kiểm chứng trực tiếp trên máy soạn):</strong> Khi cả 4 request rơi vào cùng một cửa sổ 1 giây, 2 request đầu dự kiến đi qua kèm các header chuẩn của plugin <code>rate-limiting</code> (<code>RateLimit-Limit</code>, <code>RateLimit-Remaining</code>, <code>RateLimit-Reset</code>, <code>X-RateLimit-Limit-Second</code>, <code>X-RateLimit-Remaining-Second</code>, <code>X-RateLimit-Limit-Minute</code>, <code>X-RateLimit-Remaining-Minute</code>), còn các request vượt ngưỡng bị Kong chặn ngay bằng <code>HTTP 429</code> kèm header <code>Retry-After</code> — không có lượt thừa nào rơi xuống <code>bookings-service</code>. <em>Lưu ý:</em> vì <code>second: 2</code> dùng Fixed Window 1 giây, nếu vòng lặp <code>curl</code> vô tình vắt qua mốc chuyển giây của đồng hồ thì request #3 (thậm chí #4) vẫn có thể lọt qua — đúng lỗ hổng đánh mép vừa học ở Mục 1 — gặp trường hợp đó hãy chạy lại vòng lặp.</p>

<h3>Góc kẻ xấu, bài học thực tế và cái giá khi chọn sai thuật toán</h3>
<p>Trong bảng xếp hạng <strong>OWASP API Security Top 10 (2023)</strong>, hạng mục <strong>API4:2023 Unrestricted Resource Consumption (Tiêu thụ tài nguyên không giới hạn)</strong> chỉ thẳng rằng thiếu giới hạn lượt gọi — hoặc cấu hình sai cách — giúp kẻ xấu vắt kiệt CPU, RAM, kết nối CSDL và đốt sạch hoá đơn dịch vụ AI/bên thứ ba. Dưới đây là <strong>ba kịch bản tấn công giả định</strong> đánh thẳng vào điểm yếu từng thuật toán:</p>
<ol>
  <li><strong>[Kịch bản giả định] Đánh mép canh đồng hồ vào Fixed Window:</strong> Kẻ tấn công đọc <code>RateLimit-Reset</code> (hoặc <code>Date</code>) để hẹn giờ bắn đúng mốc <code>:59.8s</code> và <code>:00.1s</code>, ép gấp đôi lưu lượng qua cổng trong 300 ms nhằm làm kẹt connection pool PostgreSQL.</li>
  <li><strong>[Kịch bản giả định] Bơm tràn RAM vào Sliding Window Log:</strong> Trên route hạn mức rộng (500–1.000 lượt/phút) hoặc khoá theo IP công khai, kẻ xấu xoay hàng chục nghìn IP và lấp đầy các Redis ZSET (~80–100 B/phần tử) cho tới khi container hết RAM và bị hệ điều hành giết (OOM).</li>
  <li><strong>[Kịch bản giả định] Bơm đầy hàng đợi gây timeout trên Leaky Bucket Queue:</strong> Nếu đặt hàng đợi Leaky Bucket quá sâu với tốc độ xả chậm, vài bot gửi đều sẽ giữ hàng đợi luôn đầy khiến người dùng thật đứng chờ 30–120 giây rồi đụng timeout của proxy/CDN trước khi kịp nhận phản hồi.</li>
</ol>

<div class="callout danger"><p><strong>Bài học thực tế có nguồn công khai — Stripe &quot;Scaling your API with rate limiters&quot; (tháng 03/2017):</strong> Trong bài viết kỹ thuật nổi tiếng của Stripe, kỹ sư Paul Tarjan chia sẻ rằng một bộ giới hạn tần suất đơn lẻ không đủ để bảo vệ API thanh toán trước các đợt bùng nổ tải và script lỗi từ khách hàng. Stripe phải xếp <strong>bốn lớp phòng thủ</strong>: (1) bộ giới hạn tần suất bằng <strong>Token Bucket</strong> trả <code>429</code>, (2) bộ giới hạn <strong>số request chạy đồng thời (concurrency limiter)</strong> ngăn các truy vấn chậm chiếm hết worker, cộng (3–4) hai lớp <strong>xả tải (load shedder)</strong> trả <code>503</code> cho lưu lượng ưu tiên thấp khi hệ thống gần chạm trần. Các bài học vận hành quan trọng Stripe rút ra: cài Token Bucket phân tán bằng <strong>Redis + script Lua</strong> để đảm bảo nguyên tử, thiết kế bộ giới hạn theo kiểu <strong>hỏng-mở (fail-open)</strong> khi Redis gặp sự cố (để lỗi ở lớp giới hạn không làm sập cả API), và luôn <strong>chạy ngầm (dark launch)</strong> ở chế độ chỉ ghi log trước khi bật chặn <code>429</code> thật để tránh khoá oan khách hàng.</p></div>

<div class="note-ct"><strong>Bài học vận hành từ cuongthai.com (ràng buộc thật, không phải sự cố rate limiting):</strong> Lỗi <code>Exited (137)</code> (từng xảy ra khi build Docker song song trên VPS 6 GB RAM) và lỗi <code>524</code> của Cloudflare (cắt request quá ~100–125 giây) không phải do lỗi rate limiting gây ra — nhưng chính hai giới hạn có thật này ở <code>cuongthai.com</code> quyết định cách bạn chọn thuật toán ở gateway: ưu tiên thuật toán tốn RAM <code>O(1)</code> để không đe doạ quỹ RAM eo hẹp, giữ hàng đợi Leaky Bucket thật nông (tối đa vài giây), và từ chối nhanh bằng mã <code>HTTP 429</code> (RFC 6585) kèm header chuẩn HTTP <code>Retry-After</code> thay vì ôm kết nối chờ lâu.</div>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Chọn thuật toán theo tính chất từng route</div><div class="lz-nsub">Token Bucket cho route đọc tương tác (web/mobile); Sliding Window Counter cho route ghi chặt; Leaky Bucket Queue nông cho endpoint AI/bên thứ ba mỏng manh.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Xếp chồng cửa sổ ngắn + dài trên Kong 3.9 OSS</div><div class="lz-nsub">Vì <code>rate-limiting</code> OSS chỉ có Fixed Window, hãy đặt cả <code>second</code> lẫn <code>minute</code> (hoặc <code>hour</code>/<code>day</code>) để mép 60 giây không bao giờ xả 120 request trong 1 giây.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Giữ trạng thái O(1) mỗi khoá và giới hạn độ sâu hàng đợi</div><div class="lz-nsub">Tránh Sliding Window Log cho route hạn mức cao (~80–100 B/phần tử trong Redis ZSET); giữ thời gian chờ tối đa của Leaky Bucket thấp hơn nhiều so với timeout gateway và CDN.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Chạy ngầm trước khi chặn &amp; dùng Redis cho nhiều node</div><div class="lz-nsub">Đo trước khi bật <code>429</code> (bài học dark-launch của Stripe), và chuyển từ <code>policy: local</code> sang Redis dùng chung khi chạy nhiều node Kong (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-3-2-redis-cum">Bài 3.2</a>).</div></div></div>
</div>

<h3>Ở công ty làm thế nào</h3>
<ul>
  <li><strong>Cấu hình nằm trong Git, chạy ngầm (dark launch) trước khi chặn thật:</strong> Toàn bộ khối plugin <code>rate-limiting</code> nằm trong tệp <code>kong.yml</code> trên Git (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-1-3-khai-bao">Bài 1.3</a>), được chạy tải thử trên staging và — theo kinh nghiệm của Stripe — các ngưỡng mới chặt thường được theo dõi qua log/metrics trước khi bật <code>429</code> để tránh gõ nhầm thiếu số 0 làm khoá luôn người dùng thật.</li>
  <li><strong>Mẹo xếp chồng nhiều cửa sổ trên Kong OSS:</strong> Các đội chạy Kong mã nguồn mở thu nhỏ lỗ hổng mép mà chưa cần mua bản trả phí <code>rate-limiting-advanced</code> bằng cách đặt đồng thời <code>second: 5</code> (trần bùng nổ) + <code>minute: 100</code> (tốc độ bền vững) + <code>day: 10000</code> (hạn mức gói cước, <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-3-3-quota-goi">Bài 3.3</a>).</li>
  <li><strong>Tách ngưỡng riêng cho đọc, ghi, đăng nhập và AI:</strong> API đọc cho phép bùng nổ ngắn; route đăng nhập/OTP siết chặt (<a href="/courses/authentication/learn?lessonSlug=auth-11-3-gioi-han-tan-suat">Authentication 11.3</a>); endpoint gọi LLM hay xuất báo cáo nặng vừa giới hạn theo phút vừa kẹp trần chi phí theo ngày.</li>
  <li><strong>Bật header <code>RateLimit-*</code> + <code>Retry-After</code> và báo động khi <code>429</code> tăng đột biến:</strong> SDK lịch sự sẽ đọc <code>Retry-After</code> để tự lùi nhịp; dashboard Prometheus/Grafana (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-5-2-metrics">Bài 5.2</a>) báo động khi tỉ lệ <code>429</code> nhảy vọt — giúp phân biệt bot cào dữ liệu với một bản frontend mới phát hành bị lỗi gọi lặp.</li>
  <li><strong>Nhớ gateway chỉ là một lớp bảo vệ:</strong> Giới hạn lượt ở API Gateway chặn tốt consumer lạm dụng hoặc client lỗi, nhưng các đợt DDoS băng thông lớn ở tầng mạng/biên phải được chặn sớm hơn tại CDN/WAF (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-3-4-kich-thuoc-bot">Bài 3.4</a> và sẽ học kỹ ở khoá <a href="/courses/ddos-protection">DDoS Protection</a>).</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>[Intern / Fresher] &quot;Giải thích khác nhau giữa Fixed Window và Sliding Window, và vì sao Fixed Window có thể để lọt gấp đôi lưu lượng?&quot;</strong>
    <ul>
      <li><em>Câu trả lời mẫu ngắn:</em> Fixed Window chia thời gian thành các khung lịch cố định (như <code>00:00–00:59</code>, <code>01:00–01:59</code>) và đặt lại bộ đếm về 0 ở mỗi ranh giới. Một client có thể bắn trọn hạn mức lúc <code>00:59</code> rồi bắn trọn hạn mức lần nữa lúc <code>01:00</code>, dồn <strong>gấp đôi hạn mức</strong> trong 1–2 giây. Sliding Window xét khoảng trượt <code>[now - W, now]</code> (bằng nhật ký mốc thời gian hoặc bộ đếm trọng số), triệt tiêu đỉnh gấp đôi ở mép.</li>
      <li><em>Câu hỏi đào sâu &quot;vì sao&quot;:</em> &quot;Fixed Window mà Kong OSS cài trong plugin <code>rate-limiting</code> có lợi thế thực tế gì, và các đội thu nhỏ lỗ hổng mép của nó ra sao?&quot; — Fixed Window tốn RAM <code>O(1)</code> mỗi khoá và khớp tự nhiên với hạn mức theo lịch (giây/phút/ngày/tháng); các đội thu nhỏ lỗ hổng mép bằng cách xếp chồng cửa sổ <code>second</code> ngắn bên cạnh <code>minute</code>.</li>
      <li><em>Lỗi trả lời hay gặp:</em> Khẳng định &quot;Fixed Window bị lỗi nên không ai dùng ở production&quot; — thực tế Kong OSS và rất nhiều hệ thống Redis chạy Fixed Window mỗi ngày kèm chốt đa cửa sổ.</li>
    </ul>
  </li>
  <li><strong>[1–2 năm] &quot;So sánh Token Bucket và Leaky Bucket. Khi nào trên API Gateway em chọn cái này thay vì cái kia?&quot;</strong>
    <ul>
      <li><em>Câu trả lời mẫu ngắn:</em> Cả hai đều tốn bộ nhớ <code>O(1)</code> mỗi khoá, nhưng tối ưu hai mục tiêu ngược nhau. <strong>Token Bucket</strong> tích sẵn xu tới mức <code>capacity</code> khi rảnh, cho phép bùng nổ hợp lệ đi qua với <code>0 ms</code> độ trễ thêm trong khi vẫn ghìm tốc độ trung bình ở <code>refillRate</code> — rất hợp API web/mobile tương tác (như AWS API Gateway). <strong>Leaky Bucket (Hàng đợi / Traffic Shaping)</strong> xả request theo nhịp hằng số tuyệt đối, làm phẳng hoàn toàn lưu lượng xuống backend — hợp để bảo vệ upstream AI hoặc dịch vụ bên thứ ba dễ vỡ, chấp nhận đánh đổi thêm độ trễ chờ hàng đợi.</li>
      <li><em>Câu hỏi đào sâu &quot;vì sao&quot;:</em> &quot;Điều gì xảy ra nếu em để hàng đợi Leaky Bucket quá sâu trên một API HTTP đứng sau Cloudflare?&quot; — Request chờ quá lâu đụng timeout client hoặc lỗi <code>524</code> (~100–125 giây) của Cloudflare, client ngắt rồi thử lại gây bão retry trong khi backend vẫn tốn công xử lý request đã huỷ.</li>
      <li><em>Lỗi trả lời hay gặp:</em> Nói rằng Token Bucket phải chạy một luồng nền <code>setInterval</code> để rót xu cho từng người dùng — cài đặt chuẩn luôn tính xu hồi lại <em>theo kiểu lười</em> ngay lúc request tới bằng <code>(now - lastTimestamp) × refillRate</code>.</li>
    </ul>
  </li>
  <li><strong>[2–3 năm] &quot;Vì sao với gateway phục vụ 100.000 consumer và hạn mức 1.000 request/phút, em chọn Sliding Window Counter thay vì Sliding Window Log?&quot;</strong>
    <ul>
      <li><em>Câu trả lời mẫu ngắn:</em> Sliding Window Log phải lưu từng phần tử cho mọi request trong cửa sổ (<code>O(limit)</code> bộ nhớ mỗi khoá). Ngay cả dùng mảng số thuần trong Node (~16 B/phần tử), 100.000 khoá × 1.000 phần tử đã chạm <strong>cận dưới ~1,5 GB</strong>; còn trên <strong>Redis ZSET</strong> thật (skiplist + bảng băm + member duy nhất, tốn ~80–100 B/phần tử), RAM thực tế vọt lên <strong>~7,6 GB ở 80 B/phần tử, ~9,5–10 GB ở 100 B/phần tử</strong> — chưa kể chi phí CPU xoá mốc cũ. Sliding Window Counter chỉ lưu 2 số nguyên (<code>prevCount</code>, <code>currCount</code>) tốn <code>O(1)</code> bộ nhớ (~8–9 MB tổng cộng), vẫn triệt tiêu lỗ hổng mép gấp đôi với sai số xấp xỉ nhỏ và giúp client hồi phục mượt thay vì bị khoá cứng cả cửa sổ sau một đợt burst.</li>
      <li><em>Câu hỏi đào sâu &quot;vì sao&quot;:</em> &quot;Vậy khi nào Sliding Window Log vẫn là lựa chọn tốt hơn?&quot; — Khi hạn mức rất nhỏ (ví dụ 5 lần gửi OTP hoặc 5 lần thử mật khẩu trong 15 phút) và nghiệp vụ bảo mật/kiểm toán yêu cầu đếm chính xác tuyệt đối từng mốc thời gian.</li>
      <li><em>Lỗi trả lời hay gặp:</em> Quên nguyên tắc không lưu dấu thời gian của request đã bị chặn <code>429</code> vào Sliding Window Log, làm kẻ xấu khoá chết người dùng vĩnh viễn và bơm phồng RAM.</li>
    </ul>
  </li>
  <li><strong>[3+ năm / System Design] &quot;Thiết kế tầng giới hạn lượt gọi cho một API Gateway nhiều khách hàng gồm API đọc, API ghi đặt phòng và một endpoint gọi LLM đắt tiền.&quot;</strong>
    <ul>
      <li><em>Câu trả lời mẫu ngắn:</em> Tách thuật toán và khoá đếm theo tính chất từng nhóm route thay vì một luật chung: (1) <strong>Token Bucket</strong> cho API đọc khoá theo <code>consumer</code> để app di động bùng nổ mượt 0 ms (hoặc xấp xỉ bằng <code>second</code>+<code>minute</code> trên Kong OSS); (2) <strong>Sliding Window Counter</strong> (hoặc xếp chồng Fixed Window) cho API đặt phòng chống đỉnh gấp đôi vào CSDL; (3) ngưỡng chặt + <strong>Leaky Bucket</strong> nông (kèm trần token/chi phí theo ngày) cho endpoint LLM; (4) trả chuẩn <code>429</code> + <code>RateLimit-*</code> + <code>Retry-After</code>; (5) lưu bộ đếm tập trung trên Redis bằng script Lua nguyên tử qua nhiều node gateway, chạy ngầm trước khi siết chặt, và chốt rõ chính sách hỏng-mở hay hỏng-đóng khi Redis sập (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-3-2-redis-cum">Bài 3.2</a>, <a href="/courses/system-design/learn?lessonSlug=sysd-5-5-lab">System Design Lab 5</a> và <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-9-1-phong-van">Bài 9.1</a>).</li>
      <li><em>Câu hỏi đào sâu &quot;vì sao&quot;:</em> &quot;Em chọn khoá đếm thế nào cho route công khai và route đã đăng nhập?&quot; — Route đã đăng nhập khoá theo Consumer ID / <code>sub</code> trong JWT đã xác minh; route công khai giới hạn theo IP phải bóc IP thật từ phải sang trái qua <code>trusted_ips</code> (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-2-4-acl-mtls">Bài 2.4</a>) và đặt ngưỡng đủ thoáng để không khoá nhầm cả tập thể dùng chung NAT/CGNAT.</li>
      <li><em>Lỗi trả lời hay gặp:</em> Mất 15 phút chỉ vẽ một thuật toán lên bảng mà không hỏi đặc thù bùng nổ từng route, ngân sách RAM, cách chọn khoá, tính đồng bộ nhiều node hay ứng xử khi kho đếm Redis gặp sự cố.</li>
    </ul>
  </li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
  <li>Chạy <code>node chay/api-gateway-3-1-thuat-toan/01-so-sanh-4-thuat-toan.mjs</code> và đọc kỹ cả 4 kịch bản (đặc biệt dòng cận dưới mảng Node so với Redis ZSET ở Kịch bản D). Sau đó thêm mục thứ 6 vào hàm <code>makeAll()</code> tên là <code>6. Stacked Fixed Win</code> kết hợp hai thực thể <code>FixedWindow</code> (<code>3 req / 200ms</code> VÀ <code>5 req / 1000ms</code>) — mô phỏng đúng mẹo xếp chồng cửa sổ của Kong 3.9 OSS — rồi chạy lại xem Kịch bản A (đánh mép) giảm từ <code>10/10</code> xuống còn mấy lượt.</li>
  <li>Trong <code>chay/api-gateway-3-1-thuat-toan/02-gateway-mini-4-thuat-toan.mjs</code>, sửa tham số <code>TokenBucketLimiter</code> của route <code>GET /api/rooms</code> từ <code>(4, 2)</code> thành <code>(2, 4)</code> (sức chứa bùng nổ nhỏ hơn = 2, nhưng tốc độ hồi nhanh hơn = 4 req/s). Chạy lại và quan sát số request qua ngay lập tức so với sau khi đợi <code>600 ms</code>.</li>
  <li>Trong <code>02-gateway-mini-4-thuat-toan.mjs</code>, tăng <code>capacity</code> của <code>LeakyBucketLimiter</code> trên <code>POST /api/ai/ask</code> từ <code>3</code> lên <code>5</code> rồi chạy lại Pha 3 để tự mắt đo <code>totalLatency</code> của request #5 và số lượt vào <code>ai-service</code> so với khi <code>capacity = 3</code> — cảm nhận trực tiếp đánh đổi giữa độ trễ xếp hàng và tỉ lệ chặn <code>429</code>.</li>
  <li><em>(Tuỳ chọn nếu máy bạn có Docker)</em> Gắn tệp <code>kong.yml</code> phía trên vào container <code>kong:3.9</code> ở chế độ DB-less (<code>KONG_DATABASE=off</code>) và chạy vòng lặp <code>curl</code> vào <code>POST /api/bookings</code> để kiểm chứng trực tiếp mã <code>HTTP 429</code> và header <code>Retry-After</code> từ Kong thật (chạy lại nếu vòng lặp vắt qua mốc chuyển giây).</li>
</ol>
<p><strong>Đạt khi:</strong> Bản sửa <code>01-so-sanh-4-thuat-toan.mjs</code> in ra <code>Stacked Fixed Win</code> cắt đợt đánh mép Kịch bản A từ <code>10/10</code> xuống còn <code>6/10</code> (3 lượt ở 900..940 ms + 3 lượt ở 1010..1050 ms — bị ghìm theo từng lát 200 ms); và bản sửa <code>02-gateway-mini-4-thuat-toan.mjs</code> in 2 lượt <code>HTTP 200</code> + 3 lượt <code>HTTP 429</code> ở Pha 2 với <code>(2, 4)</code>, đồng thời in request #5 đợi khoảng <code>800 ms</code> ở Pha 3 khi nâng <code>capacity = 5</code>.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Fixed Window (Cửa sổ cố định)</span><span class="v">Thuật toán đếm request trong từng khung lịch cứng; tốn RAM <code>O(1)</code> (thuật toán duy nhất có sẵn trong plugin <code>rate-limiting</code> của Kong 3.9 OSS), dễ lọt gấp đôi ở mép chuyển khung.</span></div>
  <div class="kv"><span class="k">Boundary Burst (Bùng nổ mép cửa sổ)</span><span class="v">Hiện tượng lưu lượng dồn ngay trước và ngay sau mốc đặt lại của Fixed Window, khiến tới 2× hạn mức lọt qua trong khoảnh khắc ngắn.</span></div>
  <div class="kv"><span class="k">Sliding Window Log (Nhật ký cửa sổ trượt)</span><span class="v">Bộ giới hạn lưu từng mốc thời gian request được chấp nhận trong khoảng trượt; chính xác 100% nhưng tốn RAM <code>O(limit)</code> (~80–100 B/phần tử trên Redis ZSET).</span></div>
  <div class="kv"><span class="k">Sliding Window Counter (Bộ đếm cửa sổ trượt)</span><span class="v">Bộ giới hạn ước lượng khoảng trượt bằng trọng số chồng lấn giữa cửa sổ trước và cửa sổ hiện tại; RAM <code>O(1)</code> và hồi phục mượt.</span></div>
  <div class="kv"><span class="k">Token Bucket (Xô token)</span><span class="v">Xô hồi xu lười tới sức chứa <code>capacity</code>; cho phép bùng nổ hợp lệ đi qua với 0 ms trễ thêm trong khi vẫn ghìm tốc độ trung bình (dùng ở AWS API Gateway, Stripe).</span></div>
  <div class="kv"><span class="k">Leaky Bucket (Shaping vs Policing)</span><span class="v">Bộ giới hạn xả theo nhịp cố định: shaping giữ request thừa trong hàng đợi FIFO để xả đều xuống backend; policing chỉ đo rồi cho qua hoặc chặn <code>429</code> ngay.</span></div>
  <div class="kv"><span class="k">Counting Key / <code>limit_by</code> (Khoá đếm)</span><span class="v">Định danh dùng để tách hạn mức — <code>consumer</code>/<code>credential</code> cho route đã đăng nhập, hoặc <code>ip</code> thật cho route công khai (lưu ý NAT/CGNAT).</span></div>
  <div class="kv"><span class="k">HTTP 429 &amp; Retry-After</span><span class="v">Mã <code>429 Too Many Requests</code> (RFC 6585), có thể đi kèm header chuẩn HTTP <code>Retry-After</code> (đặc tả ngữ nghĩa HTTP, RFC 9110 / RFC 7231) báo thời gian chờ thử lại.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li><strong>Fixed Window tốn <code>O(1)</code> RAM và có sẵn trên Kong 3.9 OSS, nhưng hở mép tới 2×:</strong> Plugin <code>rate-limiting</code> của <code>kong:3.9</code> OSS chỉ cài Fixed Window — luôn giảm lỗ hổng mép bằng cách xếp chồng ngưỡng <code>second</code> ngắn bên cạnh ngưỡng <code>minute</code>/<code>day</code>.</li>
  <li><strong>Sliding Window Log chính xác tuyệt đối nhưng rất ngốn RAM:</strong> Lưu từng phần tử tốn <code>O(limit)</code> (cận dưới ~1,5 GB với mảng Node; trên Redis ZSET thật ~7,6 GB ở 80 B/phần tử, ~9,5–10 GB ở 100 B/phần tử cho 100k khoá × 1.000 lượt/phút) và khoá cứng sau burst — chỉ dùng cho route bảo mật hạn mức nhỏ và tuyệt đối không lưu mốc của request bị chặn <code>429</code>.</li>
  <li><strong>Sliding Window Counter là điểm cân bằng vàng cho API cần chặn chặt:</strong> Chỉ 2 số đếm mỗi khoá (<code>O(1)</code> RAM), triệt tiêu đỉnh 2× ở mép và hồi phục êm ái (có trong plugin trả phí <code>rate-limiting-advanced</code> hoặc tự viết Lua trên Redis).</li>
  <li><strong>Token Bucket thắng về trải nghiệm người dùng tương tác:</strong> Hai nút vặn (<code>capacity</code> + <code>refillRate</code>) cho app di động/web bùng nổ mượt <code>0 ms</code> trong khi ghìm tải trung bình ở <code>O(1)</code> RAM (có sẵn trên AWS API Gateway; xấp xỉ bằng <code>second</code>+<code>minute</code> trên Kong OSS).</li>
  <li><strong>Leaky Bucket (Hàng đợi / Traffic Shaping) thắng về bảo vệ backend — nhớ giữ hàng đợi nông:</strong> Biến đợt bùng nổ thành dòng chảy đều cho dịch vụ AI/bên thứ ba (như Nginx <code>limit_req</code> + <code>burst=N</code> không <code>nodelay</code>), nhưng hàng đợi quá sâu sẽ đẩy độ trễ chạm timeout client hoặc CDN.</li>
  <li><strong>Chọn đồng bộ cả thuật toán, khoá đếm lẫn nơi lưu:</strong> Route đã đăng nhập khoá theo <code>consumer</code>, route công khai theo <code>ip</code> cẩn thận NAT/CGNAT, chạy ngầm trước khi bật <code>429</code> (bài học Stripe 2017), và nhớ <code>policy: local</code> nhân giới hạn thật lên <code>N×</code> trên cụm <code>N</code> node cho tới khi chuyển sang Redis (Bài 3.2).</li>
</ul>

<a class="link-card" href="https://developer.konghq.com/plugins/rate-limiting/" target="_blank" rel="noopener">
  <span class="lc-ico">🦍</span>
  <span class="lc-body"><span class="lc-title">Kong Gateway — Rate Limiting Plugin (OSS)</span><span class="lc-sub">Tài liệu chính thức về các cửa sổ cố định <code>second</code>/<code>minute</code>/<code>hour</code>/<code>day</code>, <code>policy</code> (<code>local</code>/<code>cluster</code>/<code>redis</code>), <code>limit_by</code>, <code>fault_tolerant</code> và các header trả về.</span></span>
</a>
<a class="link-card" href="https://developer.konghq.com/gateway/db-less-mode/" target="_blank" rel="noopener">
  <span class="lc-ico">📄</span>
  <span class="lc-body"><span class="lc-title">Kong DB-less &amp; Declarative Configuration</span><span class="lc-sub">Hướng dẫn khai báo tệp <code>kong.yml</code> (<code>_format_version: &quot;3.0&quot;</code>) và giải thích vì sao <code>policy: cluster</code> không dùng được khi <code>KONG_DATABASE=off</code>.</span></span>
</a>
<a class="link-card" href="https://datatracker.ietf.org/doc/html/rfc6585" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">RFC 6585 — Additional HTTP Status Codes (04/2012)</span><span class="lc-sub">Đặc tả chính thức của IETF định nghĩa mã HTTP <code>429 Too Many Requests</code> và nêu rõ phản hồi 429 có thể kèm header chuẩn HTTP <code>Retry-After</code> (định nghĩa trong đặc tả ngữ nghĩa HTTP, RFC 9110 / RFC 7231).</span></span>
</a>
<a class="link-card" href="https://api-security.owasp.org/editions/2023/en/0x11-t10" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">OWASP API Security Top 10 (2023)</span><span class="lc-sub">Hạng mục API4:2023 Unrestricted Resource Consumption — lý giải vì sao thiếu hoặc cấu hình sai rate limiting dẫn đến cạn kiệt tài nguyên và đội chi phí.</span></span>
</a>
<a class="link-card" href="https://docs.aws.amazon.com/apigateway/latest/developerguide/api-gateway-request-throttling.html" target="_blank" rel="noopener">
  <span class="lc-ico">☁️</span>
  <span class="lc-body"><span class="lc-title">AWS API Gateway — Throttle API Requests</span><span class="lc-sub">Tài liệu chính thức minh hoạ cách AWS API Gateway áp dụng thuật toán Token Bucket (tốc độ trung bình + sức chứa burst) theo từng stage, route và usage plan.</span></span>
</a>
<a class="link-card" href="https://stripe.com/blog/rate-limiters" target="_blank" rel="noopener">
  <span class="lc-ico">💳</span>
  <span class="lc-body"><span class="lc-title">Stripe Engineering — Scaling your API with rate limiters (2017)</span><span class="lc-sub">Bài học thực chiến của Paul Tarjan (Stripe) về kết hợp Token Bucket, giới hạn đồng thời, load shedder, Redis+Lua nguyên tử, thiết kế fail-open và chạy ngầm (dark launch).</span></span>
</a>
</div>
`,
    },
    {
      title: "3.2 — Rate limiting across many gateway nodes with Redis|||3.2 — Giới hạn lượt gọi trên nhiều node gateway bằng Redis",
      slug: "api-gateway-3-2-redis-cum",
      type: "LESSON",
      isFreePreview: true,
      description: "Đếm tập trung bằng Redis Lua trên nhiều node API Gateway, cân bằng độ chính xác vs độ trễ, và chọn fail-open, fail-closed hay local fallback khi Redis sập hoặc treo chậm.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 3 · Lesson 3.2 · Protecting the System: Rate Limiting &amp; Quotas</span>
<h2>Rate limiting across many gateway nodes with Redis: shared counters, latency tradeoffs, and Redis outage survival</h2>
<p class="lead">In <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-3-1-thuat-toan">Lesson 3.1</a>, you ran four rate limiting algorithms on a single gateway node and watched them protect your backend. In production, however, you never run just one gateway node — a single process is a single point of failure (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-8-1-diem-chet">Lesson 8.1</a>) and hits a CPU ceiling fast. The moment you scale to 2, 3, or 10 gateway nodes behind a load balancer, every in-memory counter splits apart and lets clients multiply their quota by <em>N</em>. This lesson takes you through <strong>centralized counting with Redis</strong>, the real <strong>accuracy-vs-latency tradeoff</strong> on the hot path, and what happens to your traffic when <strong>Redis dies or slows to a crawl</strong> — backed by live multi-node experiments against a real Redis server and an unrun sample <code>kong:3.9</code> OSS configuration.</p>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/redis/learn?lessonSlug=rd-3-5-gioi-han-tan-suat">Redis 3.5 (Rate limiting, four ways)</a> and <a href="/courses/api-design/learn?lessonSlug=api-12-5-chia-se">API Design 12.4 (Two instances, one truth: shared rate limit, idempotency, ETag and tickets)</a>: you already know how to store a shared token bucket in Redis using a Lua script inside an application server and how an API app decides what each feature does when Redis goes down. We will not repeat those app-layer mechanics here — instead, this lesson focuses strictly on <strong>the API Gateway cluster layer</strong>: how <code>policy: local</code>, <code>policy: cluster</code>, and <code>policy: redis</code> behave across multiple gateway nodes (including Kong DB-less constraints), how to measure the accuracy-vs-latency tradeoff between synchronous Redis calls and local-buffer periodic sync, and how to survive both a hard Redis crash and a silent Redis brownout.</p></div>

<h3>Three reception desks, one building — why in-memory counters break when you scale out</h3>
<p>Return to our multi-company office building analogy. Business grows, so one reception desk at the main entrance is no longer enough: you open <strong>three identical reception entrances</strong> (East, West, and South — three API Gateway nodes <code>gw-1</code>, <code>gw-2</code>, and <code>gw-3</code>) behind a traffic director (a Layer-4 or Layer-7 load balancer). Every guest with badge <code>student-01</code> is supposed to enter at most <strong>6 times every 5 seconds</strong>.</p>
<p>Now suppose each receptionist keeps their own <strong>private paper notebook</strong> (<code>policy: local</code> — an in-memory <code>Map</code> inside each gateway process). What happens when <code>student-01</code> sends 18 requests through a Round-Robin load balancer? Entrance East sees 6 visits (all under limit). Entrance West sees 6 visits (all under limit). Entrance South sees 6 visits (all under limit). Result: <strong>all 18 requests pass through — 3x the configured limit!</strong> Scale your gateway fleet to 10 nodes on Kubernetes during exam registration week at the university, and a single abusive key suddenly gets <strong>10x the quota</strong> and melts your Spring Boot booking service.</p>
<p>The fix is obvious in everyday terms: take away the private notebooks and mount <strong>one shared electronic scoreboard in the central dispatch room (Redis)</strong>. Every time any entrance scans a badge, it asks that single scoreboard to increment and check the count before opening the turnstile.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Front edge</span><span class="lz-t">Load Balancer</span><span class="lz-d">Spreads incoming client requests across <code>gw-1</code>, <code>gw-2</code>, and <code>gw-3</code> (Round-Robin or least-connections).</span></div>
  <div class="lz-step"><span class="lz-k">Gateway fleet</span><span class="lz-t">3 Stateless Nodes</span><span class="lz-d">Each node validates the API key/JWT locally, then asks the shared counter whether consumer <code>student-01</code> still has quota.</span></div>
  <div class="lz-step"><span class="lz-k">Shared state</span><span class="lz-t">Central Redis (Lua)</span><span class="lz-d">Executes one atomic Lua script (<code>INCR</code> + <code>PEXPIRE</code>) on key <code>gw:rl:student-01:&lt;win&gt;</code> and returns the exact cluster count.</span></div>
  <div class="lz-step"><span class="lz-k">Decision</span><span class="lz-t">200 Forward or 429 Stop</span><span class="lz-d">Requests 1–6 pass across all 3 nodes (<code>remaining: 5 → 0</code>); requests 7–18 get HTTP <code>429</code> immediately before hitting backend services.</span></div>
</div>

<h4>How <code>kong:3.9</code> OSS implements the three <code>policy</code> options</h4>
<p>Kong&#39;s built-in open-source <code>rate-limiting</code> plugin exposes a single setting called <code>policy</code> with three values. Knowing the operational boundary of each one saves you from a classic deployment outage:</p>
<table>
  <thead>
    <tr><th>Kong <code>policy</code></th><th>Where counters live</th><th>Works in DB-less (<code>KONG_DATABASE=off</code>)?</th><th>Accuracy across <em>N</em> nodes</th><th>Added latency / bottleneck</th></tr>
  </thead>
  <tbody>
    <tr><td><strong><code>local</code></strong> (default)</td><td>RAM of each Kong node (shared dict)</td><td>Yes</td><td>Low — each node counts separately (up to <code>N × limit</code>)</td><td>~0 ms (pure memory); zero external dependency</td></tr>
    <tr><td><strong><code>cluster</code></strong></td><td>Kong&#39;s own PostgreSQL database</td><td><strong>No!</strong> Fails because DB-less has no database</td><td>High — shared across nodes</td><td>High — writes to PostgreSQL on every request, stressing Kong&#39;s config DB</td></tr>
    <tr><td><strong><code>redis</code></strong></td><td>External Redis instance</td><td><strong>Yes</strong> (recommended for multi-node DB-less)</td><td>High — synchronized via Redis, far more accurate than <code>local</code>, though Kong OSS reads usage in the <code>access</code> phase and increments afterward via a timer (<code>ngx.timer.at</code>) so it does not guarantee 0 overshoot under high concurrent bursts</td><td>1 LAN network round-trip to Redis (~0.2–1 ms same-AZ)</td></tr>
  </tbody>
</table>

<p><strong>What actually happens inside Kong OSS <code>policy: redis</code> — plus key scoping and timeout defaults:</strong> Unlike a custom single-RTT atomic Lua check-and-increment (which achieves 0 overshoot in Demos 1–2 below), Kong OSS&#39;s <code>rate-limiting</code> plugin reads current usage from Redis in the <code>access</code> phase (<code>get_usage</code>) and schedules the counter increment afterward via an asynchronous Nginx timer (<code>ngx.timer.at</code>). That keeps hot-path latency low and makes cluster counting vastly tighter than <code>policy: local</code>, but under heavy concurrent bursts across multiple nodes, a few extra requests can still slip through before the background increments land. Two Kong settings also matter immediately in multi-node clusters: <code>limit_by</code> (controls what builds the Redis key: <code>consumer</code>, <code>credential</code>, <code>ip</code>, <code>header</code>, or <code>service</code> — defaulting to consumer with IP fallback) and <code>redis_timeout</code> (defaults to <code>2000 ms</code>, which is dangerously long on a busy gateway and should be tightened to <code>50–200 ms</code> inside a LAN).</p>
<p><strong>Quick reminder on atomic Lua in custom gateways:</strong> When writing your own Redis-backed gateway middleware (Demos 1–3), never split counter checks into separate <code>GET</code> + <code>INCR</code> (race leaks under concurrency) or <code>INCR</code> + <code>EXPIRE</code> (orphan TTL-less keys on crash) — pack increment and TTL into one Lua script (already covered in depth in <a href="/courses/redis/learn?lessonSlug=rd-3-5-gioi-han-tan-suat">Redis 3.5</a>, <a href="/courses/nodejs/learn?lessonSlug=nodejs-12-4-nguyen-tu-rate-limit-lock">Node.js 12.4</a>, <a href="/courses/system-design/learn?lessonSlug=sysd-5-2-redis-lua">System Design 5.2</a>, and <a href="/courses/redis/learn?lessonSlug=rd-9-2-day-khoa">Redis 9.2</a>; Demo 1 Phase 3 below gives brief live proof).</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — trying to dodge Redis by setting <code>policy: local</code> with <code>limit / N</code> on each node.</strong> It sounds clever on a whiteboard: &quot;I have 3 Kong nodes and want 60 req/min, so I will just set 20 req/min locally on each node!&quot; In reality, it fails in two ways: (1) HTTP/1.1 keep-alive and HTTP/2 multiplexing pin a client&#39;s TCP connection to <em>one</em> gateway node, so a legitimate student hits <code>429</code> after just 20 requests even though the cluster still has 40 slots unused; (2) when autoscaling bumps you from 3 to 6 nodes (or drops to 2 during a deploy), your hardcoded <code>limit / N</code> immediately becomes wrong by 2x. Only use <code>limit / N</code> as an emergency <em>fallback</em> when Redis is down — never as your primary multi-node design.</p></div>

<h3>Accuracy vs. Latency — the three architectures for multi-node rate limiting</h3>
<p>Once you centralize counters in Redis, you immediately hit a fundamental distributed-systems tradeoff: <strong>every synchronous Redis check sits directly on the gateway&#39;s hot path</strong>. Every single API request now waits for an extra network round-trip (RTT — Round-Trip Time) before it can even start talking to Node.js or Spring Boot.</p>
<p>When Redis lives in the same LAN or Availability Zone (AZ) as your gateway nodes, one RTT is tiny (~0.2–1 ms; cross-AZ within the same region is typically ~1–2 ms). Put Redis in another region or remote data center (8–30 ms RTT), or put 50,000 requests/second through a single Redis instance, and synchronous counting turns into a latency tax and a CPU bottleneck. In real-world gateways, teams choose among <strong>three distinct consistency models</strong>:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">1. Local only (<code>policy: local</code>)</span><span class="lz-v"><strong>0 ms added latency · 0 Redis ops.</strong> Worst accuracy: allows up to <code>N × limit</code> across <em>N</em> nodes. Safe only for single-node setups or rough per-node overload fuses.</span></div>
  <div class="lz-layer"><span class="lz-k">2. Sync Redis (atomic Lua in Demos 1–2; similar to <code>policy: redis</code> in Kong OSS)</span><span class="lz-v"><strong>0 overshoot in our atomic-Lua Node gateway (Demos 1–2).</strong> Costs 1 Redis check + 1 RTT per request. Note: Kong OSS <code>policy: redis</code> also syncs through Redis per request (far more accurate than <code>local</code>), but reads usage in <code>access</code> and increments via a timer so it does not guarantee 0 overshoot under high concurrent bursts. Ideal when Redis is in the same LAN/AZ and tight limits matter (billing, AI quotas, OTP).</span></div>
  <div class="lz-layer"><span class="lz-k">3. Local buffer + Periodic Async Sync</span><span class="lz-v"><strong>~0 ms hot-path latency · sharply fewer Redis ops when traffic concentrates on a few hot keys.</strong> Each node counts in RAM and flushes deltas (<code>INCRBY</code>) in pipelined batches every <em>T</em> ms (e.g., 50–500 ms), reducing Redis commands by roughly the number of requests per key per node per sync tick (and cutting network syscalls via pipelining) while accepting small temporary overshoot during bursts (the principle behind <code>sync_rate</code> when using <code>policy: redis</code> in Kong <code>rate-limiting</code> and in <code>rate-limiting-advanced</code>).</span></div>
</div>

<p><strong>Back-of-the-envelope calculation (explicit assumptions — verify on your own numbers):</strong> Suppose a platform runs <strong>5 gateway nodes</strong> handling <strong>20,000 requests/second</strong> across <strong>500 active API consumers</strong>:</p>
<ul>
  <li><strong>Synchronous Redis per request:</strong> Redis must execute <code>20,000 Lua EVAL/sec</code> (one per HTTP request), and every request pays 1 network RTT. At 10 ms remote/cross-region RTT, that adds 10 ms to p50/p95 across all 20,000 RPS.</li>
  <li><strong>Periodic async sync every <code>200 ms</code> (5 syncs/sec per node):</strong> Each node handles <code>4,000 RPS</code> — averaging <code>8 req/s</code> per consumer, or only <code>1.6 requests/key/tick</code> on each node. If every consumer hits all 5 nodes, each node flushes up to <code>500 × 5 = 2,500</code> counters/sec (up to <code>12,500 commands/sec</code> cluster-wide vs. <code>20,000 EVAL/sec</code>). Command reduction is roughly <code>requests / key / node / sync tick</code> — so with traffic spread evenly across 500 keys, Redis commands drop by only <strong>~1.6x</strong> (though pipelining each flush still cuts network syscalls sharply to <code>25 batches/sec</code> while keeping hot-path gateway latency near <code>0 ms</code>). Redis command count only drops dramatically when traffic concentrates on a small number of hot keys (for example, 20 hot keys instead of 500 would flush at most <code>5 × 20 × 5 = 500 commands/sec</code>, a 40x drop; Demo 2 below sees ~5x–6.4x fewer ops specifically because all 90 requests target 1 single hot key). The tradeoff: during a sudden spike within that 200 ms sync window, extra requests can slip past the nominal limit before all 5 nodes see the updated total.</li>
</ul>

<p><strong>Honest boundary in <code>kong:3.9</code> OSS vs Enterprise:</strong> The free open-source <code>rate-limiting</code> plugin in <code>kong:3.9</code> OSS supports <code>policy: redis</code> against a standalone Redis host (reading usage per request in <code>access</code> and incrementing asynchronously via timer, not strict 0-overshoot atomic Lua) and also exposes <code>sync_rate</code> when <code>policy: redis</code> is selected (<code>-1</code> or <code>&gt;= 0.02</code> s in Kong&#39;s OSS schema — reducing Redis calls on hot keys, though never replacing a short <code>redis_timeout</code> during brownouts). Sliding windows, multiple sync strategies, and native Redis Sentinel / Redis Cluster support live in the paid Enterprise plugin <code>rate-limiting-advanced</code> (see <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-3-1-thuat-toan">Lesson 3.1</a>). Knowing how hybrid async sync works internally still matters hugely — both when you build custom Node/Go gateway middleware and when interviewers ask how to scale a rate limiter to 100k RPS (<a href="/courses/system-design/learn?lessonSlug=sysd-5-3-phan-tan">System Design 5.3</a>, <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-9-1-phong-van">Lesson 9.1</a>).</p>

<h3>What if Redis crashes — or worse, freezes? Fail-open vs. Fail-closed vs. Local Fallback</h3>
<p>Centralizing counters introduces a brand-new dependency on your critical path: <strong>Redis itself</strong>. Sooner or later, Redis will restart during an upgrade, hit an OOM crash, lose a network cable, or stall during an unplanned failover (<a href="/courses/redis/learn?lessonSlug=rd-11-3-sentinel">Redis 11.3 on Sentinel</a> and <a href="/courses/redis/learn?lessonSlug=rd-11-4-cluster">Redis 11.4 on Cluster</a>). You MUST decide <em>before</em> launch how every route behaves in that exact minute:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Event</span><span class="lz-t">Redis fails or times out</span><span class="lz-d">Connection refused (<code>ECONNREFUSED</code>) in ~1 ms, OR silent hang until <code>redis_timeout</code> expires.</span></div>
  <div class="lz-step"><span class="lz-k">Option A — Fail-open</span><span class="lz-t">Let traffic pass (<code>200</code>)</span><span class="lz-d">Kong <code>fault_tolerant: true</code> (default). API stays online for users, but rate limiting is <strong>completely disabled</strong> until Redis recovers.</span></div>
  <div class="lz-step"><span class="lz-k">Option B — Fail-closed</span><span class="lz-t">Reject traffic (<code>500</code> / <code>503</code>)</span><span class="lz-d">Kong <code>fault_tolerant: false</code> returns HTTP <code>500</code>. Zero excess traffic touches expensive or sensitive backends, at the cost of downtime.</span></div>
  <div class="lz-step"><span class="lz-k">Option C — Local fallback</span><span class="lz-t">Degrade to <code>limit / N</code> in RAM</span><span class="lz-d">Custom gateways switch to per-node RAM counters capped at <code>ceil(limit / N)</code> — keeping traffic flowing while still shielding the backend!</span></div>
</div>

<p><strong>Choosing per route — never one blanket setting for the whole gateway:</strong> Look at how LabFlow and <code>cuongthai.com</code> separate routes by blast radius:</p>
<table>
  <thead>
    <tr><th>Route</th><th>Risk if rate limit disappears</th><th>Risk if route goes down</th><th>Recommended strategy</th></tr>
  </thead>
  <tbody>
    <tr><td><code>GET /api/rooms</code> (public/read catalog)</td><td>Moderate CPU/cache load</td><td><strong>High</strong> — whole app looks broken</td><td><strong>Fail-open</strong> (<code>fault_tolerant: true</code>) + alert on-call immediately</td></tr>
    <tr><td><code>POST /api/ai/ask</code> (paid LLM endpoint)</td><td><strong>Severe</strong> — attacker burns daily AI budget in seconds</td><td>Acceptable short degradation</td><td><strong>Fail-closed</strong> (<code>fault_tolerant: false</code>) — protect the wallet!</td></tr>
    <tr><td><code>POST /api/auth/otp</code> (SMS/login brute-force)</td><td><strong>Severe</strong> — SMS bill explosion or account takeover</td><td>Brief login retry</td><td><strong>Fail-closed</strong> (<code>fault_tolerant: false</code>)</td></tr>
    <tr><td><code>POST /api/bookings</code> (core write flow)</td><td>DB write spike</td><td>Students cannot book labs</td><td><strong>Local fallback</strong> (<code>limit / N</code>) if custom gateway; or Kong <code>fault_tolerant: true</code> + DB unique constraints + instant Redis alert</td></tr>
  </tbody>
</table>

<div class="note-ct"><strong>Real-world connection to cuongthai.com:</strong> On <code>cuongthai.com</code>, AI endpoints are guarded by strict daily token caps and two-tier daily spend caps (soft cap cuts background jobs, hard cap cuts everything), with default caps enforced even if an environment variable is forgotten. Likewise, on 18/08/2026 when a wrong Dockerfile caused the backend to crash-loop, the front proxy returned <code>502</code> for ~7 minutes; and Cloudflare hard-cuts requests exceeding ~100–125 seconds with error <code>524</code>. That real-world architecture teaches the exact same lesson: <strong>never let a slow or dead auxiliary service silently open your wallet OR hang every front-door worker until edge timeouts trigger</strong>.</div>

<h4>The deadlier failure mode: Redis Brownout (slow, not dead)</h4>
<p>Most junior engineers only test <code>docker stop redis</code>. When Redis dies cleanly, the OS kernel immediately rejects TCP packets with <code>RST</code> (<code>ECONNREFUSED</code>) in under 1 millisecond, so fail-open feels effortless. <strong>Real production outages are rarely that polite.</strong> When a firewall drops packets silently, a Redis node freezes on a massive <code>KEYS *</code> command, or a network partition creates a TCP blackhole, the gateway does NOT get an instant error — it sits and waits until <code>redis_timeout</code> expires!</p>
<p>Do the math: if <code>redis_timeout</code> is left at a generous <code>2000 ms</code> (2 seconds) and 500 requests/second arrive, <strong>1,000 gateway worker slots stall simultaneously</strong> waiting on Redis before failing open. Even though you configured <code>fault_tolerant: true</code> to stay online, your entire gateway fleet locks up and collapses anyway! The cure is two-part: (1) set a <strong>tight <code>redis_timeout</code></strong> (typically <code>50–150 ms</code> inside a LAN, never multi-second); and (2) wrap Redis calls in a <strong>short circuit breaker</strong> (covered deeply in <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-6-3-circuit-breaker">Lesson 6.3</a>) so after the first timeout, subsequent requests bypass Redis in <code>0 ms</code> for a few seconds before probing again.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — assuming <code>fault_tolerant: true</code> protects you from a slow Redis without tightening <code>redis_timeout</code>.</strong> If Redis hangs instead of refusing connections, a multi-second timeout turns &quot;fail-open&quot; into a slow-motion cascading outage across every route on the gateway (and can even push requests past edge limits like Cloudflare&#39;s ~100–125 s <code>524</code> cutoff). Always cap <code>redis_timeout</code> aggressively (e.g., 100–200 ms) AND disable offline command queueing (<code>enableOfflineQueue: false</code> in <code>ioredis</code>) so disconnected requests fail fast instead of piling up in RAM.</p></div>

<h3>Hands-on step-by-step: live 3-node gateway cluster against a real Redis server</h3>
<p>All three demos below run real Node.js HTTP servers and a real <code>redis-server</code> process (using <code>ioredis</code>). Every output block is captured directly from executing these scripts on the authoring machine (macOS arm64, Node v22.23.3, Redis 8.2.2 — exact millisecond timings will vary on your machine; single live runs).</p>

<p><strong>Running on your own machine (since you do not have the course&#39;s internal <code>cong-cu/redis-tam.mjs</code> helper):</strong> Start a temporary local Redis on port <code>21435</code> with Docker before running the scripts (and remove the <code>batRedisTam</code> lines so <code>ioredis</code> connects straight to <code>127.0.0.1:21435</code>):</p>

<pre><code class="language-bash"><span class="tok-comment"># Run on your own machine to provide Redis on port 21435 (no disk persistence)</span>
docker run --rm -p 127.0.0.1:21435:6379 redis:7-alpine redis-server --save &quot;&quot; --appendonly no</code></pre>

<h4>Demo 1 — 3 Gateway Nodes + Load Balancer: <code>local</code> vs. Naive Redis vs. Atomic Lua</h4>
<p><code>chay/api-gateway-3-2-redis-cum/01-local-vs-redis-3-node.mjs</code> starts 1 real Redis server (<code>:21435</code>), 1 upstream <code>bookings-service</code> (<code>:21436</code>), <strong>3 independent gateway nodes</strong> (<code>gw-1 :21437</code>, <code>gw-2 :21438</code>, <code>gw-3 :21439</code>), and a Round-Robin Load Balancer (<code>:21440</code>). The core atomic Lua script runs in one Redis round-trip:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Excerpt from chay/api-gateway-3-2-redis-cum/01-local-vs-redis-3-node.mjs</span>
const LUA_FIXED_WINDOW = [
  &quot;local current = redis.call(&#39;INCR&#39;, KEYS[1])&quot;,
  &quot;if current == 1 then&quot;,
  &quot;  redis.call(&#39;PEXPIRE&#39;, KEYS[1], ARGV[1])&quot;,
  &quot;end&quot;,
  &quot;local ttl = redis.call(&#39;PTTL&#39;, KEYS[1])&quot;,
  &quot;return { current, ttl }&quot;,
].join(&quot;&#92;n&quot;);

<span class="tok-comment">// Inside each gateway node (gw-1, gw-2, gw-3):</span>
const [c, t] = await redis.eval(LUA_FIXED_WINDOW, 1, key, WINDOW_MS);
const count = Number(c);
const ttlMs = Math.max(0, Number(t));</code></pre>

<p>Run Demo 1 (authoring machine: macOS arm64, Node v22.23.3, Redis 8.2.2):</p>

<pre><code class="language-bash">node chay/api-gateway-3-2-redis-cum/01-local-vs-redis-3-node.mjs</code></pre>

<div class="out">=== PHASE 1: policy=local (3 nodes, limit=6/5s, 18 requests via Round-Robin LB) ===
allowed=18/18 | blocked=0 | upstreamHits=18 (3x limit leaked!)
first 9 calls: #1:gw-1:200(rem=5) #2:gw-2:200(rem=5) #3:gw-3:200(rem=5) #4:gw-1:200(rem=4) #5:gw-2:200(rem=4) #6:gw-3:200(rem=4) #7:gw-1:200(rem=3) #8:gw-2:200(rem=3) #9:gw-3:200(rem=3)

=== PHASE 2: policy=redis + atomic Lua (3 nodes, limit=6/5s, 18 sequential requests) ===
allowed=6/18 | blocked=12 | upstreamHits=6 (exact limit!)
first 9 calls: #1:gw-1:200(rem=5) #2:gw-2:200(rem=4) #3:gw-3:200(rem=3) #4:gw-1:200(rem=2) #5:gw-2:200(rem=1) #6:gw-3:200(rem=0) #7:gw-1:429(rem=0) #8:gw-2:429(rem=0) #9:gw-3:429(rem=0)
redisKey=gw:rl:redis-lua:student-01:359677158 | pttlMs=4979ms (TTL set atomically, no orphan key)

=== PHASE 3: 18 CONCURRENT REQUESTS (race condition test across 3 nodes, limit=6) ===
3.1 redis-naive (GET then INCR) -&gt; allowed=18/18 | blocked=0 (race leak!)
3.2 redis-lua   (atomic EVAL)   -&gt; allowed=6/18 | blocked=12 | upstreamHits=6 (zero leak!)</div>

<p>Read every single number in that output:</p>
<ul>
  <li><strong>Phase 1 (<code>policy=local</code>):</strong> Look at <code>rem=5, rem=5, rem=5, rem=4, rem=4, rem=4</code>! Each of the 3 gateway nodes counts in its own bubble, letting <strong>18/18 requests (3x the limit of 6)</strong> slam into <code>bookings-service</code>.</li>
  <li><strong>Phase 2 (<code>policy=redis</code> + Lua):</strong> Across <code>gw-1</code>, <code>gw-2</code>, and <code>gw-3</code>, <code>RateLimit-Remaining</code> steps down cleanly <code>5 → 4 → 3 → 2 → 1 → 0</code>, and request #7 is stopped cold with <code>429</code> on <code>gw-1</code>. <code>upstreamHits</code> stays at exactly <code>6</code>, and <code>pttlMs=4979ms</code> proves the expiration was attached atomically on hit #1.</li>
  <li><strong>Phase 3 (18 concurrent requests — brief live proof):</strong> Naive <code>GET</code> + <code>INCR</code> leaks <strong>18/18</strong> under multi-node concurrency, while atomic Lua holds strictly at <strong>6/18</strong> with zero overshoot.</li>
</ul>

<p><strong>Watch the key suffix <code>359677158</code> (node-clock Fixed Window):</strong> In Demo 1, each gateway node computes <code>winId = Math.floor(Date.now() / 5000)</code> from its own local OS clock. If <code>gw-1</code> and <code>gw-2</code> drift apart by even a few hundred milliseconds near a 5-second boundary, requests from the same consumer land on two different Redis keys (<code>...:359677158</code> vs. <code>...:359677159</code>) and quietly get double quota around the boundary. In production clusters, keep gateway hosts synced with <strong>NTP</strong> and derive window timestamps from <strong>Redis&#39;s single clock (<code>redis.call(&#39;TIME&#39;)</code> inside Lua)</strong> — or use a consumer key with a <strong>relative TTL (<code>PEXPIRE</code>)</strong> without embedding each node&#39;s local wall clock in the key name.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — computing Fixed Window keys from each gateway node&#39;s local clock.</strong> Even when all nodes share one Redis instance, unsynchronized host clocks split traffic near window boundaries into two separate keys, letting extra bursts through. Always run NTP across your gateway fleet and prefer taking the authoritative timestamp from Redis (<code>TIME</code> inside Lua) or using a relative-TTL key so every node increments the exact same counter.</p></div>

<h4>Demo 2 — Measuring Accuracy vs. Latency: <code>local</code> vs. <code>redis-sync</code> vs. <code>hybrid-async</code></h4>
<p><code>chay/api-gateway-3-2-redis-cum/02-do-chinh-xac-vs-do-tre.mjs</code> fires 90 requests for 1 hot consumer across 3 nodes (30 waves × 3 parallel calls, configured <code>limit=30</code>) against real Redis in two network topologies: Same-LAN (real loopback RTT) and Remote / Cross-Region (<code>+8 ms</code> simulated RTT per Redis call):</p>

<pre><code class="language-bash">node chay/api-gateway-3-2-redis-cum/02-do-chinh-xac-vs-do-tre.mjs</code></pre>

<div class="out">=== SCENARIO A: SAME-LAN REDIS (real loopback RTT, 0ms added) ===
workload: 3 gateway nodes | 90 requests (30 waves x 3) | configured limit=30
local         | allowed=90/30 (overshoot=60) | redisOps=  0 | added p50= 0.00ms p95= 0.00ms
redis-sync    | allowed=30/30 (overshoot= 0) | redisOps= 90 | added p50= 0.21ms p95= 0.31ms
hybrid-async  | allowed=41/30 (overshoot=11) | redisOps= 18 | added p50= 0.00ms p95= 0.00ms

=== SCENARIO B: REMOTE/CROSS-REGION REDIS (+8ms simulated network RTT per Redis call) ===
workload: 3 gateway nodes | 90 requests (30 waves x 3) | configured limit=30
local         | allowed=90/30 (overshoot=60) | redisOps=  0 | added p50= 0.00ms p95= 0.00ms
redis-sync    | allowed=30/30 (overshoot= 0) | redisOps= 90 | added p50= 9.90ms p95=11.12ms
hybrid-async  | allowed=44/30 (overshoot=14) | redisOps= 14 | added p50= 0.00ms p95= 0.00ms</div>

<p>The entire distributed rate-limiting tradeoff fits in six lines of real measurements:</p>
<ul>
  <li><strong>Same-LAN (Scenario A):</strong> Our atomic-Lua <code>redis-sync</code> achieves <code>overshoot=0</code> (exact <code>30/30</code>) for just <code>p50=0.21ms</code>, <code>p95=0.31ms</code> — practically free! That is why co-locating Redis in the same LAN/AZ as your gateway cluster makes per-request Redis checking the default winner for most medium-scale systems.</li>
  <li><strong>Remote / Cross-Region (Scenario B):</strong> Adding 8 ms of network RTT pushes <code>redis-sync</code> to <code>p95=11.12ms</code> on every single request and still burns <code>90</code> Redis ops. Meanwhile, <code>hybrid-async</code> drops hot-path latency back to <code>0.00ms</code> and cuts Redis commands by <strong>~6.4x</strong> (<code>90 → 14 ops</code> here, and <code>90 → 18 ops</code> in Scenario A — high reduction specifically because all 90 requests hit 1 hot consumer key), trading a bounded burst overshoot (<code>+11</code> to <code>+14</code> requests during the 35 ms sync window) instead of <code>local</code>&#39;s catastrophic <code>90/30 = 3x</code> the limit (<code>+60</code>, or <code>+200%</code> overshoot).</li>
</ul>

<h4>Demo 3 — Live Failure Drill: Killing Real Redis + Blackhole Brownout + Auto-Recovery</h4>
<p><code>chay/api-gateway-3-2-redis-cum/03-redis-sap-fail-open-closed.mjs</code> runs 2 gateway nodes (<code>:21438</code>, <code>:21439</code>) serving 3 routes with different failure strategies, then literally <strong>kills the running <code>redis-server</code> process</strong>, probes a TCP blackhole socket to demonstrate brownout latency, and finally restarts Redis to confirm automatic recovery:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Excerpt from chay/api-gateway-3-2-redis-cum/03-redis-sap-fail-open-closed.mjs</span>
try {
  const count = Number(await withTimeout(redis.eval(LUA_FIXED_WINDOW, 1, key, WINDOW_MS), 150));
  if (count &gt; LIMIT) allowed = false;
} catch {
  if (policy.failMode === &#39;fail-open&#39;) {
    allowed = true;
    rlState = &#39;degraded-fail-open&#39;;
  } else if (policy.failMode === &#39;fail-closed&#39;) {
    res.writeHead(500, { &#39;content-type&#39;: &#39;application/json&#39;, &#39;x-ratelimit-status&#39;: &#39;fail-closed&#39; });
    res.end(JSON.stringify({ message: &#39;An unexpected error occurred (rate-limit store unavailable)&#39; }));
    return;
  } else {
    <span class="tok-comment">// Local fallback: cap each node at ceil(LIMIT / nodeCount) while Redis is down</span>
    const localLimit = Math.max(1, Math.ceil(LIMIT / nodeCount));
    const localCount = (localFallbackCounts.get(key) || 0) + 1;
    localFallbackCounts.set(key, localCount);
    allowed = localCount &lt;= localLimit;
    rlState = &#39;degraded-local-fallback(cap=&#39; + localLimit + &#39;/node)&#39;;
  }
}</code></pre>

<p>Run Demo 3 (authoring machine: macOS arm64, Node v22.23.3, Redis 8.2.2):</p>

<pre><code class="language-bash">node chay/api-gateway-3-2-redis-cum/03-redis-sap-fail-open-closed.mjs</code></pre>

<div class="out">=== PHASE 1: REDIS HEALTHY (2 gateway nodes, cluster limit=4/10s) ===
/api/rooms     -&gt; [200, 200, 200, 200, 429, 429] | state=redis-ok
/api/ai/ask    -&gt; [200, 200, 200, 200, 429, 429] | state=redis-ok
/api/bookings  -&gt; [200, 200, 200, 200, 429, 429] | state=redis-ok

=== PHASE 2: REDIS KILLED (real redis-server stopped; 6 reqs per route across 2 nodes) ===
/api/rooms     (fail-open)      -&gt; [200, 200, 200, 200, 200, 200] | roomsHits=6 | state=degraded-fail-open
/api/ai/ask    (fail-closed)    -&gt; [500, 500, 500, 500, 500, 500] | aiHits=0 (protected!) | state=fail-closed
/api/bookings  (local-fallback) -&gt; [200, 200, 200, 200, 429, 429] | state=degraded-local-fallback(cap=2/node)

=== PHASE 3: REDIS BROWNOUT / HANG (5 consecutive requests against blackhole socket) ===
3.1 Long timeout (800ms), no breaker      -&gt; req#1=802.6ms | req#2..5 avg=801.9ms | total=4010.2ms
3.2 Short timeout (100ms) + 5s breaker    -&gt; req#1=102.9ms | req#2..5 avg=0.0ms | total=102.9ms | bypassed=4/5

=== PHASE 4: REDIS RESTARTED (automatic cluster recovery) ===
/api/ai/ask    (recovered)      -&gt; [200, 200, 200, 200, 429, 429] | state=redis-ok</div>

<p>Watch what just happened across all four phases:</p>
<ul>
  <li><strong>Phase 2 (Redis dead):</strong> <code>/api/rooms</code> stayed 100% available (<code>6/6 HTTP 200</code>) at the cost of disabling protection; <code>/api/ai/ask</code> returned <code>500</code> and kept <code>aiHits=0</code> so no attacker could drain AI credits; <code>/api/bookings</code> degraded gracefully to <code>cap=2/node</code> and still enforced <code>[200, 200, 200, 200, 429, 429]</code> across the 2 nodes!</li>
  <li><strong>Phase 3 (Redis brownout):</strong> Without a circuit breaker and with an 800 ms timeout, 5 sequential requests burned <strong>4,010.2 ms</strong> (~4 seconds!). With a <code>100 ms</code> timeout + 5-second breaker, only request #1 waited <code>102.9 ms</code>; requests #2–5 bypassed the hung Redis in <strong><code>0.0 ms</code></strong> (total <code>102.9 ms</code> — nearly <strong>40x faster</strong> survival!).</li>
  <li><strong>Phase 4 (Redis restarted):</strong> Because <code>ioredis</code> reconnects in the background, <code>/api/ai/ask</code> automatically returned to <code>state=redis-ok</code> and resumed exact <code>[200, 200, 200, 200, 429, 429]</code> enforcement without restarting a single gateway node.</li>
</ul>

<h4>Corresponding Kong 3.9 OSS cluster setup (2 Kong DB-less nodes + 1 Redis)</h4>
<p><em>(Note: the authoring machine does not have Docker or Kong installed, so the <code>docker-compose.yml</code>, <code>kong.yml</code>, and <code>curl</code> commands below were NOT executed here and carry no <code>.out</code> block; the equivalent multi-node Redis counting and fail-open / fail-closed behavior ran live in Demos 1–3 above.)</em></p>

<p>On your own machine, run two DB-less <code>kong:3.9</code> containers mounting the exact same declarative <code>kong.yml</code>, sharing one <code>redis:7-alpine</code> container, and backed by two lightweight <code>node:22-alpine</code> upstream containers (<code>rooms-upstream</code> on <code>:3001</code> and <code>ai-upstream</code> on <code>:3002</code> so requests return <code>200 OK</code> immediately instead of <code>502</code>/<code>503</code>):</p>

<pre><code class="language-yaml"><span class="tok-comment"># docker-compose.yml — 2 Kong 3.9 OSS DB-less nodes + 1 Redis + 2 demo upstreams</span>
<span class="tok-comment"># (not executed on authoring machine — run locally with: docker compose up -d)</span>
services:
  redis:
    image: redis:7-alpine
    command: [&quot;redis-server&quot;, &quot;--save&quot;, &quot;&quot;, &quot;--appendonly&quot;, &quot;no&quot;, &quot;--maxmemory&quot;, &quot;128mb&quot;, &quot;--maxmemory-policy&quot;, &quot;volatile-ttl&quot;]

  rooms-upstream:
    image: node:22-alpine
    command: [&quot;node&quot;, &quot;-e&quot;, &quot;require(&#39;http&#39;).createServer((_,r)=&gt;{r.setHeader(&#39;content-type&#39;,&#39;application/json&#39;);r.end(JSON.stringify({service:&#39;rooms&#39;}))}).listen(3001)&quot;]

  ai-upstream:
    image: node:22-alpine
    command: [&quot;node&quot;, &quot;-e&quot;, &quot;require(&#39;http&#39;).createServer((_,r)=&gt;{r.setHeader(&#39;content-type&#39;,&#39;application/json&#39;);r.end(JSON.stringify({service:&#39;ai&#39;}))}).listen(3002)&quot;]

  kong-1:
    image: kong:3.9
    environment:
      KONG_DATABASE: &quot;off&quot;
      KONG_DECLARATIVE_CONFIG: /kong/declarative/kong.yml
      KONG_PROXY_LISTEN: 0.0.0.0:8000
      KONG_ADMIN_LISTEN: 127.0.0.1:8001
    volumes:
      - ./kong.yml:/kong/declarative/kong.yml:ro
    ports:
      - &quot;127.0.0.1:8000:8000&quot;
    depends_on: [redis, rooms-upstream, ai-upstream]

  kong-2:
    image: kong:3.9
    environment:
      KONG_DATABASE: &quot;off&quot;
      KONG_DECLARATIVE_CONFIG: /kong/declarative/kong.yml
      KONG_PROXY_LISTEN: 0.0.0.0:8000
      KONG_ADMIN_LISTEN: 127.0.0.1:8001
    volumes:
      - ./kong.yml:/kong/declarative/kong.yml:ro
    ports:
      - &quot;127.0.0.1:8010:8000&quot;
    depends_on: [redis, rooms-upstream, ai-upstream]</code></pre>

<p><em>Tip for host-side upstreams:</em> If you instead point <code>kong.yml</code> at services running directly on your host machine (<code>http://host.docker.internal:3001</code> / <code>:3002</code>), start those two local servers first — and on Linux, add <code>extra_hosts: [&quot;host.docker.internal:host-gateway&quot;]</code> to both <code>kong-1</code> and <code>kong-2</code> (otherwise Kong returns <code>502</code>/<code>503</code>).</p>

<p>Now define <code>kong.yml</code> (<code>_format_version: &quot;3.0&quot;</code>) with <code>policy: redis</code>, tight <code>redis_timeout: 200</code> (milliseconds), <code>fault_tolerant: true</code> on <code>GET /api/rooms</code>, and <code>fault_tolerant: false</code> on <code>POST /api/ai/ask</code> (check the official <a href="https://developer.konghq.com/plugins/rate-limiting/" target="_blank" rel="noopener">Kong Rate Limiting plugin reference</a> if you run a newer 3.x build where Redis fields are nested under <code>config.redis</code>):</p>

<pre><code class="language-yaml"><span class="tok-comment"># kong.yml — Kong 3.9 OSS DB-less (_format_version: &quot;3.0&quot;)</span>
<span class="tok-comment"># (not executed on authoring machine — run with the docker-compose.yml above)</span>
_format_version: &quot;3.0&quot;

consumers:
  - username: labflow-student
    keyauth_credentials:
      - key: lf_live_stu_01

services:
  - name: rooms-service
    url: http://rooms-upstream:3001
    routes:
      - name: rooms-read
        paths: [&quot;/api/rooms&quot;]
        methods: [&quot;GET&quot;]
        strip_path: false
        plugins:
          - name: key-auth
            config:
              key_names: [&quot;apikey&quot;]
              hide_credentials: true
          - name: rate-limiting
            config:
              minute: 6
              policy: redis
              redis_host: redis
              redis_port: 6379
              redis_timeout: 200
              fault_tolerant: true

  - name: ai-service
    url: http://ai-upstream:3002
    routes:
      - name: ai-ask
        paths: [&quot;/api/ai/ask&quot;]
        methods: [&quot;POST&quot;]
        strip_path: false
        plugins:
          - name: key-auth
            config:
              key_names: [&quot;apikey&quot;]
              hide_credentials: true
          - name: rate-limiting
            config:
              minute: 6
              policy: redis
              redis_host: redis
              redis_port: 6379
              redis_timeout: 200
              fault_tolerant: false</code></pre>

<p>Test alternating across both Kong nodes (<code>:8000</code> and <code>:8010</code>), then stop Redis to verify both failure modes:</p>

<pre><code class="language-bash"><span class="tok-comment"># Alternate 8 calls across kong-1 (:8000) and kong-2 (:8010)</span>
for i in 1 2 3 4 5 6 7 8; do port=$(( i % 2 == 1 ? 8000 : 8010 )); curl -s -o /dev/null -w &quot;req#$i (:$port) -&gt; %{http_code} rem=%header{ratelimit-remaining}&#92;n&quot; -H &quot;apikey: lf_live_stu_01&quot; http://127.0.0.1:$port/api/rooms; done

<span class="tok-comment"># Simulate Redis outage and compare /api/rooms (fail-open) vs /api/ai/ask (fail-closed)</span>
docker compose stop redis
curl -i -H &quot;apikey: lf_live_stu_01&quot; http://127.0.0.1:8000/api/rooms
curl -i -X POST -H &quot;apikey: lf_live_stu_01&quot; http://127.0.0.1:8010/api/ai/ask
docker compose start redis</code></pre>

<p><strong>What you will see on your machine:</strong> With Redis running, calls 1–6 alternate between <code>:8000</code> and <code>:8010</code> while <code>RateLimit-Remaining</code> counts down <code>5, 4, 3, 2, 1, 0</code>, and calls 7–8 immediately return HTTP <code>429 Too Many Requests</code> with <code>Retry-After</code>. <em>(Note: <code>minute: 6</code> uses a clock-aligned minute window that resets at <code>:00</code> of every minute, so if your 8-request loop crosses a minute boundary, the counter resets mid-loop and more than 6 calls will return <code>200</code> — run the loop early in a minute for a clean <code>6 × 200</code> then <code>2 × 429</code>.)</em> Once you run <code>docker compose stop redis</code>, <code>GET /api/rooms</code> still returns HTTP <code>200 OK</code> (fail-open — no <code>RateLimit-*</code> enforcement while degraded), whereas <code>POST /api/ai/ask</code> immediately returns HTTP <code>500 Internal Server Error</code> (fail-closed — protecting your AI upstream). Running <code>docker compose start redis</code> restores synchronized counting across both Kong nodes.</p>

<h3>Attacker&#39;s angle, real outages, and how to defend your shared Redis</h3>
<p>Centralizing rate limits into Redis closes the multi-node bypass hole — and simultaneously makes <strong>Redis itself a high-value target</strong>. Here are the three ways attackers exploit multi-node rate limiters, plus how teams harden them:</p>
<ul>
  <li><strong>Attack 1 — Multi-node quota multiplication:</strong> An attacker probes your API with concurrent connections, inspects response headers or timing jitter, discovers your gateways run <code>policy: local</code>, and simply opens 20 parallel TCP connections across your load balancer to multiply their effective quota by <em>N</em>.</li>
  <li><strong>Attack 2 — Redis key-space exhaustion to force fail-open:</strong> On public routes rate-limited by IP or spoofed headers (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-3-4-kich-thuoc-bot">Lesson 3.4</a>), a botnet floods millions of distinct source IPs. Every distinct IP creates a brand-new key in Redis. If Redis lacks <code>maxmemory</code> limits or shares memory with session/cache data, Redis stalls or hits OOM, triggering <code>fault_tolerant: true</code> (fail-open) across <em>every</em> route — handing the attacker an unthrottled highway to your backend! (See <a href="/courses/ddos-protection">DDoS Protection</a> for edge defenses against IP floods.)</li>
  <li><strong>Attack 3 — Sync-window burst against lazy async sync:</strong> If a gateway runs periodic sync with a sluggish interval (say every 5 seconds), an attacker fires a coordinated burst at millisecond <code>0</code> across every gateway node before the first sync tick fires, slipping multiples of the quota through.</li>
</ul>
<p><strong>Real-world systemic lesson (Meta, 04/10/2021):</strong> In Meta&#39;s official engineering postmortem (<a href="https://engineering.fb.com/2021/10/05/networking-traffic/outage-details/" target="_blank" rel="noopener">engineering.fb.com</a>), a routine backbone maintenance command severed data-center connectivity, an audit tool bug failed to stop it, and DNS servers withdrew BGP routes — proving how a single shared control/infrastructure layer without tight guardrails can take down every front door at once. Your gateway&#39;s shared Redis is a miniature version of that exact shared-fate dependency: treat it as tier-1 infrastructure, isolate it from app cache/queues, and never let a Redis hang drag down your entire gateway fleet.</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Isolate a dedicated Redis for Gateway rate limiting</div><div class="lz-nsub">Do not mix gateway rate-limit counters with heavy app caches, huge JSON blobs, or BullMQ queues; give gateway Redis its own <code>maxmemory</code> and <code>volatile-ttl</code> / <code>allkeys-lru</code> policy so a noisy cache never evicts or stalls rate limits.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Run atomic Lua + short TTL + tight <code>redis_timeout</code></div><div class="lz-nsub">Always combine <code>INCR</code> + <code>PEXPIRE</code> atomically (zero orphan keys), cap <code>redis_timeout</code> at <code>50–200 ms</code>, and attach a circuit breaker on custom gateways so brownouts fail fast.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Set fail-open vs. fail-closed per route criticality</div><div class="lz-nsub">Public reads stay online (<code>fault_tolerant: true</code>); wallet-draining AI/SMS/OTP routes lock shut (<code>fault_tolerant: false</code>); critical writes use local fallback (<code>limit / N</code>) when supported.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">High Availability + Monitoring</div><div class="lz-nsub">Use Redis Sentinel (auto-failover) or managed Redis Multi-AZ, require Redis password/ACL + TLS inside private VPCs, and alert immediately on Redis latency, <code>connected_clients</code> / connection errors, Kong error logs (<code>failed to query Redis</code> / <code>failed to get usage</code>), or a custom fail-open counter if you run your own gateway (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-5-2-metrics">Lesson 5.2</a>).</div></div></div>
</div>

<h3>How companies do it</h3>
<ul>
  <li><strong>Declarative config in Git + staging chaos drill:</strong> Every <code>kong.yml</code> change (including <code>policy: redis</code>, <code>redis_timeout</code>, and per-route <code>fault_tolerant</code>) lives in Git with mandatory PR review (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-1-3-khai-bao">Lesson 1.3</a>). Before going live, teams run a 5-minute staging failure drill — stopping Redis while sending traffic to verify which routes stay <code>200</code> and which return <code>500</code> — and never expose Kong Admin API (<code>:8001</code>) to the Internet.</li>
  <li><strong>Dedicated, co-located Redis (same AZ / VPC):</strong> Production gateways keep their rate-limit Redis in the <em>same</em> private subnet/AZ as the gateway nodes (sub-millisecond RTT), secured with Redis ACLs and passwords injected via secrets/vaults — never hardcoded in Git.</li>
  <li><strong>Separate rate-limit Redis from business data:</strong> Companies avoid storing persistent business state in the rate-limit Redis and disable disk snapshots (<code>--save &quot;&quot; --appendonly no</code>): if Redis restarts empty, losing a 60-second counter is harmless, whereas blocking Redis with heavy RDB <code>fork()</code> or AOF disk fsync pauses hurts gateway p99 latency.</li>
  <li><strong>Two-tier defense &amp; alerting at scale:</strong> Large platforms pair a <strong>local coarse safety cap</strong> (zero RTT, protects each gateway node from instant meltdowns) with a <strong>shared Redis precise quota</strong> (sync or short-interval async sync). For observability (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-5-2-metrics">Lesson 5.2</a>), custom gateways export and alert on their own Prometheus counter (e.g., <code>fail_open_total &gt; 0</code>); on Kong OSS — whose Prometheus plugin has <em>no</em> built-in <code>fail_open_total</code> metric and only writes error logs when Redis fails — teams alert on Kong error log lines matching <code>failed to query Redis</code> (or <code>failed to get usage</code>) alongside Redis monitoring (latency &gt; 5 ms, <code>connected_clients</code>, and connection errors).</li>
  <li><strong>Per-client revocable keys + pre-written rollback:</strong> Each API customer gets an individual consumer key with its own quota tier (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-3-3-quota-goi">Lesson 3.3</a>); canary rollouts of new rate-limit policies include explicit rollback triggers if <code>5xx</code> or false-positive <code>429</code> rates spike.</li>
</ul>

<h3>What interviewers will ask</h3>
<ol>
  <li><strong>Intern / Fresher — &quot;We added a second API Gateway node behind a load balancer and suddenly users can bypass our 100 req/min rate limit. Why, and how do you fix it?&quot;</strong><br>
  <em>Model answer:</em> Because each gateway node keeps its counter in local RAM (<code>policy: local</code>), two nodes effectively grant <code>2 × 100 = 200 req/min</code> (and <em>N</em> nodes grant <code>N × limit</code>). Fix it by moving counters to a shared in-memory store like Redis (<code>policy: redis</code> in Kong) using atomic increments (Lua script) so all nodes enforce one global counter.<br>
  <em>Follow-up &quot;why&quot;:</em> Why can&#39;t you just set <code>50 req/min</code> locally on each of the two nodes?<br>
  <em>Common mistake:</em> Saying &quot;just use sticky sessions on the load balancer&quot; — sticky sessions create uneven load hot spots, break when a node restarts, and still fail if a client drops cookies or opens fresh connections without session affinity.</li>

  <li><strong>Junior / 1–2 years — &quot;Why can&#39;t we use <code>policy: cluster</code> on Kong DB-less, and does Kong OSS <code>policy: redis</code> guarantee zero overshoot under concurrent bursts?&quot;</strong><br>
  <em>Model answer:</em> <code>policy: cluster</code> stores counters in Kong&#39;s own PostgreSQL database, so it fails completely when <code>KONG_DATABASE=off</code> (DB-less) — and even with a DB, it puts per-request write load onto Kong&#39;s config database. Switching to <code>policy: redis</code> synchronizes counts across DB-less nodes and is far more accurate than <code>local</code>, but Kong OSS&#39;s <code>rate-limiting</code> plugin reads usage in the <code>access</code> phase and increments afterward via an asynchronous timer (<code>ngx.timer.at</code>) — so under heavy concurrent bursts it still does not guarantee strict 0 overshoot (unlike a custom gateway running one atomic Lua <code>INCR</code>+<code>PEXPIRE</code> script, as in Demos 1–2). You should also configure <code>limit_by</code> cleanly (e.g., <code>consumer</code>) and tighten <code>redis_timeout</code> from its 2000 ms default down to 50–200 ms.<br>
  <em>Follow-up &quot;why&quot;:</em> Why do we also turn off Redis RDB/AOF disk persistence on a dedicated rate-limit Redis?<br>
  <em>Common mistake:</em> Assuming Kong OSS <code>policy: redis</code> gives mathematical 0 overshoot automatically, or forgetting to lower <code>redis_timeout</code> from 2000 ms so a slow Redis stalls gateway workers.</li>

  <li><strong>Mid / Senior (3+ years) — &quot;If Redis becomes unreachable or starts hanging for 2 seconds, what should the API Gateway do?&quot;</strong><br>
  <em>Model answer:</em> Never use one blind policy for every route. Classify routes by blast radius: public read routes use <strong>fail-open</strong> (<code>fault_tolerant: true</code>) so users stay online, while cost-sensitive or security-critical routes (LLM calls, SMS OTP, payment webhooks) use <strong>fail-closed</strong> (<code>fault_tolerant: false</code>) to prevent wallet drain or brute-force attacks — and core writes can degrade to a <strong>local <code>limit / N</code> fallback</strong> in custom gateways. Equally critical: set a tight <code>redis_timeout</code> (50–150 ms), disable offline command queues, and add a short circuit breaker so a hanging Redis (brownout) does not stall all gateway workers.<br>
  <em>Follow-up &quot;why&quot;:</em> How do you detect that your gateway silently entered fail-open mode before attackers notice? → <strong>Answer:</strong> In a custom gateway, increment and alert on a dedicated counter (e.g., <code>fail_open_total &gt; 0</code>). On Kong OSS (whose Prometheus plugin has no built-in fail-open metric), alert on Kong error logs containing <code>failed to query Redis</code> / <code>failed to get usage</code>, paired with Redis metrics (latency spikes, <code>connected_clients</code> drops, connection errors) and anomaly alerts when HTTP <code>429</code> volume suddenly drops to zero under normal traffic.<br>
  <em>Common mistake:</em> Answering &quot;always fail-open so the site never goes down&quot; — forgetting that fail-open on an AI or SMS OTP endpoint lets a single script burn thousands of dollars during a 5-minute Redis outage.</li>

  <li><strong>System Design (3+ years) — &quot;Your global API Gateway handles 100,000 RPS across 3 regions. Calling one central Redis synchronously on every request adds 60 ms latency. How do you redesign it?&quot;</strong><br>
  <em>Model answer:</em> Avoid cross-region synchronous Redis calls on the hot path. Keep a <strong>regional Redis cluster</strong> per region (sub-ms RTT) and use <strong>local-buffer + periodic async sync</strong> (batching <code>INCRBY</code> deltas every 50–200 ms, or a hierarchical quota lease where each region/node claims a small batch of tokens from Redis at once). Accept small bounded eventual-consistency overshoot for high-volume routes, while reserving strict synchronous checks only for tiny-volume, high-risk endpoints.<br>
  <em>Follow-up &quot;why&quot;:</em> What happens to your Redis cluster when one viral API key receives 50,000 RPS (the hot-key problem)?<br>
  <em>Common mistake:</em> Trying to solve cross-region latency by &quot;adding more Redis Cluster shards&quot; — sharding distributes <em>different</em> keys across nodes, but all traffic for one hot consumer key still hits a single shard and still pays cross-region speed-of-light RTT!</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
  <ol>
    <li><strong>Verify multi-node leak vs. atomic Lua:</strong> Run <code>node chay/api-gateway-3-2-redis-cum/01-local-vs-redis-3-node.mjs</code> (or start local Redis via Docker on port <code>21435</code> if running outside the course repo). Edit <code>LIMIT</code> from <code>6</code> to <code>9</code> and re-run — confirm Phase 1 leaks <code>18/18</code> (or raise request count to <code>27</code> to see <code>27/27</code> = 3x), while Phase 2 and Phase 3 Lua allow strictly <code>9</code> hits to <code>bookings-service</code>.</li>
    <li><strong>Tune the accuracy-vs-latency knob:</strong> Open <code>chay/api-gateway-3-2-redis-cum/02-do-chinh-xac-vs-do-tre.mjs</code>, change <code>syncEveryMs</code> from <code>35</code> to <code>10</code> and then to <code>100</code>. Re-run and record how <code>overshoot</code> and <code>redisOps</code> move in opposite directions in Scenario B (Remote / Cross-Region +8 ms RTT).</li>
    <li><strong>Run the live Redis outage drill:</strong> Run <code>node chay/api-gateway-3-2-redis-cum/03-redis-sap-fail-open-closed.mjs</code>. Then edit <code>/api/bookings</code> in <code>createResilientGateway</code> to test changing its <code>failMode</code> to <code>&#39;fail-closed&#39;</code> and compare the Phase 2 status array before and after.</li>
    <li><strong>Optional Docker Kong cluster check:</strong> If Docker is running on your laptop, start the 2-node <code>kong:3.9</code> + <code>redis:7-alpine</code> stack from the Compose file above, alternate 8 <code>curl</code> calls between <code>:8000</code> and <code>:8010</code>, stop Redis, and observe <code>200</code> on <code>/api/rooms</code> vs. <code>500</code> on <code>/api/ai/ask</code>.</li>
  </ol>
  <p><strong>Done when:</strong> You have recorded your own numbers showing (a) <code>redis-lua</code> allowing strictly <code>LIMIT</code> hits under 18 parallel calls across 3 nodes, (b) shorter <code>syncEveryMs</code> reducing overshoot while increasing <code>redisOps</code> in Demo 2, and (c) Phase 2 of Demo 3 returning <code>200</code> for fail-open, <code>500</code> with <code>aiHits=0</code> for fail-closed, and <code>200/429</code> for local fallback.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Centralized rate limiting</span><span class="v">Storing shared request counters in an external store (like Redis) so all gateway nodes enforce one unified quota per consumer.</span></div>
  <div class="kv"><span class="k">Atomic Lua script</span><span class="v">Server-side script executed inside Redis without interleaving, combining increment and TTL expiration into one race-free round-trip.</span></div>
  <div class="kv"><span class="k">Hot path RTT</span><span class="v">Network round-trip time added directly to every live client request while the gateway waits for an external store like Redis.</span></div>
  <div class="kv"><span class="k">Async periodic sync</span><span class="v">Counting locally in gateway RAM and flushing batched counter deltas to Redis every few milliseconds to trade slight overshoot for near-zero latency.</span></div>
  <div class="kv"><span class="k">Fail-open (<code>fault_tolerant: true</code>)</span><span class="v">Allowing requests through when the rate-limit store fails, prioritizing availability over throttling protection.</span></div>
  <div class="kv"><span class="k">Fail-closed (<code>fault_tolerant: false</code>)</span><span class="v">Rejecting requests (HTTP 500 in Kong) when the rate-limit store fails, prioritizing backend/cost security over availability.</span></div>
  <div class="kv"><span class="k">Brownout (gray failure)</span><span class="v">A slow or hanging dependency that neither succeeds nor fails fast — stalling gateway workers unless guarded by tight timeouts and a circuit breaker.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>In-memory counters (<code>policy: local</code>) multiply every consumer&#39;s effective quota by the number of gateway nodes (<em>N</em>); Kong&#39;s <code>policy: cluster</code> requires PostgreSQL and does not work in DB-less mode — making <code>policy: redis</code> the standard choice for multi-node DB-less clusters (far tighter than <code>local</code>, though Kong OSS increments via a background timer so only an atomic-Lua custom gateway guarantees strict 0 overshoot).</li>
  <li>For custom Redis rate limiters, keep increment and TTL inside one atomic Lua script, and avoid clock-skew key splits across gateway nodes by syncing NTP and deriving windows from Redis&#39;s clock (<code>TIME</code>) or relative TTLs.</li>
  <li>Same-LAN synchronous atomic-Lua Redis checks (Demos 1–2) cost under 1 ms for 0 overshoot; when remote/cross-region RTT or massive hot-key RPS turns Redis into a bottleneck, local-buffer periodic sync cuts hot-path latency to ~0 ms (and sharply reduces Redis commands on hot keys) in exchange for bounded burst overshoot.</li>
  <li>Choose <code>fail-open</code> vs. <code>fail-closed</code> (or local <code>limit / N</code> fallback) <strong>per route</strong>: keep public reads online, lock wallet-draining AI and sensitive OTP routes shut when Redis dies.</li>
  <li>A hanging Redis (brownout) is deadlier than a dead Redis: enforce tight <code>redis_timeout</code> (50–200 ms), disable offline command queuing, and wrap custom Redis limiters in a short circuit breaker.</li>
  <li>Next up in <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-3-3-quota-goi">Lesson 3.3</a>: turning this Redis-backed counter into tiered Free/Pro API customer plans with standard <code>X-RateLimit-*</code> and <code>Retry-After</code> headers.</li>
</ul>

<a class="link-card" href="https://developer.konghq.com/plugins/rate-limiting/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Kong Rate Limiting Plugin Reference</span><span class="lc-sub">Official documentation for policy (local, cluster, redis), fault_tolerant, redis_timeout, and response headers — check version differences against kong:3.9 OSS.</span></span>
</a>
<a class="link-card" href="https://developer.konghq.com/gateway/db-less-mode/" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">Kong DB-less &amp; Declarative Configuration</span><span class="lc-sub">Explains why policy: cluster is unavailable when KONG_DATABASE=off and how multiple DB-less nodes share one kong.yml file.</span></span>
</a>
<a class="link-card" href="https://datatracker.ietf.org/doc/html/rfc6585" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">RFC 6585 — HTTP 429 Too Many Requests</span><span class="lc-sub">The official HTTP specification defining status code 429 and how gateways signal retry timing via Retry-After.</span></span>
</a>
<a class="link-card" href="https://engineering.fb.com/2021/10/05/networking-traffic/outage-details/" target="_blank" rel="noopener">
  <span class="lc-ico">🔥</span>
  <span class="lc-body"><span class="lc-title">Meta Engineering — Details of the October 4, 2021 Outage</span><span class="lc-sub">Official postmortem illustrating how a single shared infrastructure failure cascades across every entry point when guardrails fail.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 3 · Bài 3.2 · Bảo vệ hệ thống: giới hạn lượt gọi</span>
<h2>Giới hạn lượt gọi trên nhiều node gateway bằng Redis: đếm tập trung, đánh đổi độ trễ và sống sót khi Redis sập</h2>
<p class="lead">Ở <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-3-1-thuat-toan">Bài 3.1</a>, bạn đã chạy bốn thuật toán giới hạn lượt gọi trên một node gateway duy nhất và thấy chúng bảo vệ backend hiệu quả ra sao. Nhưng ngoài production, không ai chạy mỗi một node gateway — một tiến trình đơn lẻ vừa là <strong>điểm chết duy nhất (Single Point of Failure — SPOF)</strong> (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-8-1-diem-chet">Bài 8.1</a>), vừa chạm trần CPU rất nhanh. Khoảnh khắc bạn nhân lên 2, 3 hay 10 node gateway đứng sau một bộ cân bằng tải (load balancer), mọi bộ đếm nằm trong RAM của từng node bị tách rời và khách có thể dùng vượt hạn mức gấp <em>N</em> lần. Bài này đi trọn ba bài toán cốt lõi của cụm gateway: <strong>đếm tập trung (centralized counting) bằng Redis</strong>, <strong>đánh đổi giữa độ chính xác và độ trễ (accuracy vs. latency)</strong> trên đường nóng, và <strong>xử lý khi Redis sập hẳn hoặc treo chậm</strong> — kiểm chứng bằng ba demo chạy thật với cụm nhiều node + Redis thật, kèm cấu hình mẫu cụm <code>kong:3.9</code> OSS (chưa chạy trên máy soạn).</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/redis/learn?lessonSlug=rd-3-5-gioi-han-tan-suat">Redis 3.5 (Giới hạn tần suất, bốn cách)</a> và <a href="/courses/api-design/learn?lessonSlug=api-12-5-chia-se">API Design 12.4 (Hai instance, một sự thật: dùng chung rate limit, idempotency, ETag và vé)</a>: bạn đã biết cách đặt xô token dùng chung trên Redis bằng script Lua trong app API và cách một ứng dụng backend chọn hành vi từng tính năng khi thiếu Redis. Bài này KHÔNG giảng lại phần nền ở tầng ứng dụng đó — toàn bộ dung lượng đi sâu vào <strong>tầng cụm API Gateway</strong>: so sánh <code>policy: local</code>, <code>policy: cluster</code> và <code>policy: redis</code> trên nhiều node gateway (đặc biệt là giới hạn chế độ DB-less của Kong), đo thật đánh đổi độ chính xác vs độ trễ giữa gọi Redis đồng bộ và đồng bộ định kỳ, và diễn tập sống sót khi Redis vừa chết hẳn vừa treo chậm (brownout).</p></div>

<h3>Ba sảnh lễ tân, một toà nhà — vì sao bộ đếm trong RAM vỡ vụn khi mở rộng nhiều node?</h3>
<p>Quay lại liên tưởng toà nhà văn phòng nhiều công ty quen thuộc. Khách đến đông dần nên một quầy lễ tân không kham nổi: bạn mở <strong>ba sảnh lễ tân giống hệt nhau</strong> (Cửa Đông, Cửa Tây, Cửa Nam — tương ứng ba node API Gateway <code>gw-1</code>, <code>gw-2</code>, <code>gw-3</code>) đứng sau một bảo vệ phân luồng (<strong>load balancer — bộ cân bằng tải</strong>). Quy định của toà nhà: mỗi khách cầm thẻ <code>student-01</code> chỉ được vào tối đa <strong>6 lượt mỗi 5 giây</strong>.</p>
<p>Giờ giả sử mỗi cô lễ tân giữ một <strong>cuốn sổ giấy riêng trên bàn</strong> (<code>policy: local</code> — một biến <code>Map</code> nằm trong RAM riêng của từng tiến trình gateway). Điều gì xảy ra khi <code>student-01</code> gửi 18 request qua bộ cân bằng tải xoay vòng (Round-Robin)? Cửa Đông thấy 6 lượt (vẫn đủ chuẩn). Cửa Tây thấy 6 lượt (vẫn đủ chuẩn). Cửa Nam thấy 6 lượt (vẫn đủ chuẩn). Kết quả: <strong>cả 18 request đều lọt qua — gấp 3 lần hạn mức cho phép!</strong> Nếu tuần đăng ký môn học ở trường bạn mở rộng cụm gateway lên 10 node trên Kubernetes, một API key lạm dụng lập tức có <strong>gấp 10 lần hạn mức</strong> và kéo sập service đặt phòng Spring Boot phía sau.</p>
<p>Cách sửa ngoài đời rất tự nhiên: thu hết sổ giấy riêng lại và treo <strong>một bảng điểm điện tử dùng chung ở phòng điều phối trung tâm (Redis)</strong>. Bất kể khách bước vào Cửa Đông, Tây hay Nam, cô lễ tân nào cũng quẹt thẻ lên đúng một bảng chung đó để cộng số và kiểm tra rồi mới mở cửa xoay.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Tầng đầu vào</span><span class="lz-t">Bộ cân bằng tải (LB)</span><span class="lz-d">Chia đều request từ client tới <code>gw-1</code>, <code>gw-2</code> và <code>gw-3</code> (theo Round-Robin hoặc least-connections).</span></div>
  <div class="lz-step"><span class="lz-k">Cụm gateway</span><span class="lz-t">3 node phi trạng thái</span><span class="lz-d">Mỗi node tự kiểm API key/JWT tại chỗ, rồi hỏi kho đếm chung xem consumer <code>student-01</code> còn lượt không.</span></div>
  <div class="lz-step"><span class="lz-k">Kho đếm chung</span><span class="lz-t">Redis trung tâm (Lua)</span><span class="lz-d">Chạy một script Lua nguyên tử (<code>INCR</code> + <code>PEXPIRE</code>) trên khoá <code>gw:rl:student-01:&lt;win&gt;</code> và trả tổng lượt chính xác của cả cụm.</span></div>
  <div class="lz-step"><span class="lz-k">Quyết định</span><span class="lz-t">200 Cho qua hay 429 Chặn</span><span class="lz-d">6 request đầu qua đều cả 3 node (<code>remaining: 5 → 0</code>); request 7–18 nhận HTTP <code>429</code> ngay ở cổng, không chạm backend.</span></div>
</div>

<h4>Ba tuỳ chọn <code>policy</code> trong plugin <code>rate-limiting</code> của <code>kong:3.9</code> OSS</h4>
<p>Plugin <code>rate-limiting</code> mã nguồn mở đi kèm <code>kong:3.9</code> OSS có một tham số cốt lõi là <code>policy</code> (chính sách lưu bộ đếm) với ba giá trị. Hiểu rõ giới hạn của từng giá trị giúp bạn tránh lỗi triển khai cực hay gặp:</p>
<table>
  <thead>
    <tr><th><code>policy</code> của Kong</th><th>Bộ đếm nằm ở đâu</th><th>Chạy được DB-less (<code>KONG_DATABASE=off</code>)?</th><th>Độ chính xác qua <em>N</em> node</th><th>Độ trễ thêm / nút thắt</th></tr>
  </thead>
  <tbody>
    <tr><td><strong><code>local</code></strong> (mặc định)</td><td>RAM riêng của từng node Kong (shared dict)</td><td>Có</td><td>Thấp — mỗi node đếm riêng (lọt tối đa <code>N × limit</code>)</td><td>~0 ms (thuần RAM); không phụ thuộc ngoài</td></tr>
    <tr><td><strong><code>cluster</code></strong></td><td>Cơ sở dữ liệu PostgreSQL của chính Kong</td><td><strong>Không!</strong> Lỗi vì DB-less không có CSDL</td><td>Cao — dùng chung cả cụm</td><td>Cao — ghi vào PostgreSQL mỗi request, dễ làm quá tải DB cấu hình của Kong</td></tr>
    <tr><td><strong><code>redis</code></strong></td><td>Máy chủ Redis bên ngoài</td><td><strong>Có</strong> (lựa chọn chuẩn cho cụm DB-less)</td><td>Cao — đồng bộ qua Redis, chính xác hơn <code>local</code> rất nhiều, nhưng Kong OSS đọc usage ở pha <code>access</code> rồi mới tăng bộ đếm sau bằng timer (<code>ngx.timer.at</code>) nên không đảm bảo 0 overshoot khi burst đồng thời cao</td><td>Tốn 1 vòng mạng LAN tới Redis (~0,2–1 ms nếu cùng vùng mạng)</td></tr>
  </tbody>
</table>

<p><strong>Hành vi thật bên trong <code>policy: redis</code> của Kong OSS — cùng cấu hình khoá và timeout:</strong> Khác với gateway Node tự viết dùng một script Lua kiểm-và-cộng nguyên tử (đạt 0 overshoot ở Demo 1–2 bên dưới), plugin <code>rate-limiting</code> của Kong OSS đọc số lượt hiện tại từ Redis ở pha <code>access</code> (<code>get_usage</code>) rồi mới xếp lịch tăng bộ đếm sau bằng timer bất đồng bộ của Nginx (<code>ngx.timer.at</code>). Cách làm này giữ độ trễ đường nóng thấp và chính xác hơn <code>policy: local</code> rất nhiều, nhưng khi burst đồng thời mạnh qua nhiều node vẫn có thể lọt nhẹ vài request trước khi các timer cộng kịp chạm Redis. Ngoài ra, khi cấu hình cụm nhiều node trên Kong có hai tham số sống còn: <code>limit_by</code> (quyết định thành phần tạo khoá Redis: <code>consumer</code>, <code>credential</code>, <code>ip</code>, <code>header</code> hay <code>service</code> — mặc định theo consumer và lùi về IP) và <code>redis_timeout</code> (mặc định tới <code>2000 ms</code>, quá dài cho gateway tải cao nên cần siết xuống <code>50–200 ms</code> trong mạng LAN).</p>
<p><strong>Nhắc nhanh về Lua nguyên tử ở gateway tự viết:</strong> Khi tự cài đặt middleware đếm bằng Redis (Demo 1–3), tuyệt đối không tách rời <code>GET</code> + <code>INCR</code> (tranh chấp làm lọt request đồng thời) hay <code>INCR</code> + <code>EXPIRE</code> (rò rỉ khoá mồ côi không TTL nếu node rớt giữa chừng) — hãy gộp tăng đếm và đặt TTL vào một script Lua (đã giảng kỹ ở <a href="/courses/redis/learn?lessonSlug=rd-3-5-gioi-han-tan-suat">Redis 3.5</a>, <a href="/courses/nodejs/learn?lessonSlug=nodejs-12-4-nguyen-tu-rate-limit-lock">Node.js 12.4</a>, <a href="/courses/system-design/learn?lessonSlug=sysd-5-2-redis-lua">System Design 5.2</a> và <a href="/courses/redis/learn?lessonSlug=rd-9-2-day-khoa">Redis 9.2</a>; Demo 1 Pha 3 bên dưới chứng minh ngắn gọn kết quả thật).</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — cố né Redis bằng cách đặt <code>policy: local</code> rồi tự chia hạn mức <code>limit / N</code> trên từng node.</strong> Nghe rất thông minh trên bảng trắng: &quot;Có 3 node Kong, muốn giới hạn 60 lượt/phút thì đặt mỗi node 20 lượt/phút cục bộ là xong!&quot; Ra đời thật nó gãy theo hai cách: (1) Kết nối HTTP/1.1 keep-alive và HTTP/2 multiplexing hay ghim toàn bộ request của một client vào <em>một</em> node gateway duy nhất, khiến sinh viên hợp lệ dính <code>429</code> ngay ở lượt thứ 21 dù cụm vẫn còn dư 40 lượt; (2) Hễ autoscaling tăng cụm từ 3 lên 6 node (hoặc giảm còn 2 lúc deploy), con số <code>limit / N</code> ghi cứng lập tức sai lệch gấp đôi. Chỉ dùng <code>limit / N</code> làm chốt <em>dự phòng khẩn cấp (fallback)</em> khi Redis sập — tuyệt đối không dùng làm thiết kế chính.</p></div>

<h3>Độ chính xác vs Độ trễ — ba kiến trúc cho cụm giới hạn lượt gọi</h3>
<p>Ngay khi gom bộ đếm về Redis, bạn đối mặt trực tiếp với đánh đổi kinh điển của hệ phân tán: <strong>mọi lệnh kiểm Redis đồng bộ giờ nằm ngay trên đường nóng (hot path — luồng xử lý trực tiếp của request)</strong>. Mỗi request API đều phải chờ thêm một vòng mạng (<strong>RTT — Round-Trip Time, thời gian đi-về một gói tin</strong>) trước khi kịp chạm tới Node.js hay Spring Boot.</p>
<p>Nếu Redis nằm chung mạng nội bộ (LAN) hoặc cùng vùng sẵn sàng (<strong>AZ — Availability Zone</strong>) với cụm gateway, một vòng RTT rất nhỏ (~0,2–1 ms; khác AZ trong cùng một region thường cũng chỉ ~1–2 ms). Nhưng nếu Redis nằm ở region hoặc trung tâm dữ liệu (DC) khác (8–30 ms RTT), hoặc cụm của bạn gánh 50.000 request/giây dội vào một máy Redis đơn lẻ, đếm đồng bộ lập tức biến thành &quot;thuế độ trễ&quot; và nút thắt CPU. Ngoài thực tế, các đội kỹ thuật chọn giữa <strong>ba mô hình nhất quán</strong>:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">1. Chỉ đếm cục bộ (<code>policy: local</code>)</span><span class="lz-v"><strong>Độ trễ thêm ~0 ms · 0 lệnh Redis.</strong> Độ chính xác kém nhất: lọt tới <code>N × limit</code> qua <em>N</em> node. Chỉ hợp khi chạy 1 node hoặc làm cầu chì thô bảo vệ từng máy.</span></div>
  <div class="lz-layer"><span class="lz-k">2. Redis đồng bộ (Lua nguyên tử ở Demo 1–2; gần với <code>policy: redis</code> trên Kong OSS)</span><span class="lz-v"><strong>0 overshoot ở gateway Node dùng Lua nguyên tử (Demo 1–2).</strong> Tốn 1 lần hỏi Redis + 1 RTT cho mỗi request. Lưu ý: <code>policy: redis</code> trên Kong OSS cũng đồng bộ qua Redis (chính xác hơn <code>local</code> nhiều), nhưng vì đọc usage ở pha <code>access</code> rồi mới tăng sau bằng timer nên không đảm bảo 0 overshoot khi burst đồng thời cao. Lựa chọn chuẩn khi Redis ở cùng LAN/AZ và cần hạn mức chặt (tính tiền, quota AI, OTP).</span></div>
  <div class="lz-layer"><span class="lz-k">3. Đệm cục bộ + Đồng bộ định kỳ (Local buffer + Async sync)</span><span class="lz-v"><strong>Độ trễ đường nóng ~0 ms · giảm mạnh số lệnh Redis khi lưu lượng dồn vào ít key nóng.</strong> Mỗi node tự đếm trong RAM rồi gom lô (pipeline) phần tăng (<code>INCRBY</code>) đẩy về Redis mỗi <em>T</em> ms (vd 50–500 ms), giúp số lệnh giảm xấp xỉ theo số request/key/node trong một nhịp đồng bộ (và giảm mạnh số syscall mạng nhờ pipeline), đổi lại chấp nhận lọt nhẹ trong một nhịp đồng bộ (nguyên lý của tham số <code>sync_rate</code> khi dùng <code>policy: redis</code> trên <code>rate-limiting</code> của Kong và <code>rate-limiting-advanced</code>).</span></div>
</div>

<p><strong>Phép tính ước lượng nhanh (back-of-the-envelope — ghi rõ giả định để bạn tự kiểm lại):</strong> Giả sử hệ thống chạy <strong>5 node gateway</strong>, gánh <strong>20.000 request/giây</strong> từ <strong>500 API consumer đang hoạt động</strong>:</p>
<ul>
  <li><strong>Gọi Redis đồng bộ mỗi request:</strong> Redis phải chạy đủ <code>20.000 lệnh Lua EVAL/giây</code> (một lệnh cho mỗi HTTP request), và mọi request đều cộng thêm 1 vòng RTT. Nếu Redis ở region/DC khác (RTT 10 ms), độ trễ p50/p95 của toàn bộ 20.000 RPS bị cộng thẳng thêm 10 ms.</li>
  <li><strong>Đồng bộ bất đồng bộ mỗi <code>200 ms</code> (5 nhịp/giây trên mỗi node):</strong> Mỗi node nhận trung bình <code>4.000 RPS</code> — tức <code>8 request/giây</code> mỗi consumer, hay chỉ <code>1,6 request/key/nhịp</code> trên từng node. Nếu cả 500 consumer đều đi qua đủ 5 node, mỗi node flush tối đa <code>500 × 5 = 2.500</code> bộ đếm/giây (tổng cụm <code>≤ 12.500 lệnh/giây</code> so với <code>20.000 EVAL/giây</code>). Mức giảm số lệnh xấp xỉ <code>số request / key / node / nhịp</code> — vì vậy khi lưu lượng rải đều trên 500 key, số lệnh Redis chỉ giảm khoảng <strong>1,6 lần</strong> (tuy nhiên việc gộp mỗi đợt flush vào 1 pipeline vẫn cắt mạnh số syscall/vòng mạng xuống còn <code>25 lô/giây</code> và giữ độ trễ đường nóng gần <code>0 ms</code>). Số lệnh Redis chỉ giảm mạnh khi lưu lượng dồn vào ít key nóng (ví dụ cùng 20.000 RPS nhưng dồn vào 20 key nóng thì chỉ flush tối đa <code>5 × 20 × 5 = 500 lệnh/giây</code>, giảm 40 lần; Demo 2 bên dưới giảm ~5–6,4 lần chính vì toàn bộ 90 request dồn vào đúng 1 key nóng). Cái giá phải trả: trong đúng 200 ms trước nhịp đồng bộ kế tiếp, một đợt bùng nổ đột ngột có thể lọt thêm một ít request vượt hạn mức danh nghĩa.</li>
</ul>

<p><strong>Ranh giới minh bạch giữa <code>kong:3.9</code> OSS và bản trả phí (Enterprise):</strong> Plugin <code>rate-limiting</code> mã nguồn mở trong <code>kong:3.9</code> OSS hỗ trợ <code>policy: redis</code> nối vào một máy chủ Redis đơn (đọc usage ở pha <code>access</code> rồi tăng bộ đếm bằng timer, chứ không phải Lua nguyên tử 0 overshoot) và có sẵn tham số <code>sync_rate</code> khi dùng <code>policy: redis</code> (<code>-1</code> hoặc <code>&gt;= 0,02</code> giây theo schema mã nguồn mở của Kong — giúp giảm số lần gọi Redis trên key nóng, nhưng không thay thế được <code>redis_timeout</code> ngắn khi Redis treo chậm). Cửa sổ trượt (sliding window), nhiều chiến lược đồng bộ nâng cao và hỗ trợ gốc Redis Sentinel / Redis Cluster nằm trong plugin trả phí <code>rate-limiting-advanced</code> (như đã nhắc ở <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-3-1-thuat-toan">Bài 3.1</a>). Hiểu cơ chế đệm cục bộ + đồng bộ định kỳ vẫn cực kỳ quan trọng khi bạn viết middleware gateway bằng Node/Go hoặc trả lời câu hỏi phỏng vấn System Design mở rộng lên 100.000 RPS (<a href="/courses/system-design/learn?lessonSlug=sysd-5-3-phan-tan">System Design 5.3</a>, <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-9-1-phong-van">Bài 9.1</a>).</p>

<h3>Redis sập — hay tệ hơn là treo chậm — thì sao? Mở cửa, đóng cửa hay lùi về đếm cục bộ?</h3>
<p>Gom bộ đếm về Redis tức là bạn vừa thêm một mắt xích phụ thuộc mới ngay trên đường đi của mọi request: <strong>chính Redis</strong>. Sớm hay muộn, Redis cũng sẽ khởi động lại lúc nâng cấp, tràn RAM, đứt dây mạng hoặc chuyển đổi dự phòng (<a href="/courses/redis/learn?lessonSlug=rd-11-3-sentinel">Redis 11.3 về Sentinel</a> và <a href="/courses/redis/learn?lessonSlug=rd-11-4-cluster">Redis 11.4 về Cluster</a>). Bạn PHẢI quyết định <em>trước khi ra production</em> từng route sẽ hành xử thế nào trong đúng phút sự cố đó:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Sự cố xảy ra</span><span class="lz-t">Redis chết hoặc hết giờ chờ</span><span class="lz-d">Từ chối kết nối (<code>ECONNREFUSED</code>) trong ~1 ms, HOẶC im lặng treo tới khi cạn <code>redis_timeout</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Cách A — Mở cửa (Fail-open)</span><span class="lz-t">Cho request đi qua (<code>200</code>)</span><span class="lz-d">Kong <code>fault_tolerant: true</code> (mặc định). API vẫn sống cho người dùng, nhưng lớp giới hạn lượt <strong>mất hoàn toàn tác dụng</strong> tới khi Redis sống lại.</span></div>
  <div class="lz-step"><span class="lz-k">Cách B — Đóng cửa (Fail-closed)</span><span class="lz-t">Từ chối ngay (<code>500</code> / <code>503</code>)</span><span class="lz-d">Kong <code>fault_tolerant: false</code> trả lỗi HTTP <code>500</code>. Không một request thừa nào lọt xuống dịch vụ tốn tiền/nhạy cảm, đổi lại là tạm ngưng phục vụ.</span></div>
  <div class="lz-step"><span class="lz-k">Cách C — Lùi cục bộ (Local fallback)</span><span class="lz-t">Chuyển về <code>limit / N</code> trong RAM</span><span class="lz-d">Gateway tự viết lùi tạm về bộ đếm RAM từng node với trần <code>ceil(limit / N)</code> — vừa giữ web sống, vừa còn khiên chắn cho backend!</span></div>
</div>

<p><strong>Chọn theo từng route — tuyệt đối không đặt một kiểu chung cho cả hệ thống:</strong> Hãy xem cách LabFlow và <code>cuongthai.com</code> phân loại route theo mức thiệt hại (blast radius — bán kính ảnh hưởng):</p>
<table>
  <thead>
    <tr><th>Route</th><th>Rủi ro nếu mất rate limit</th><th>Rủi ro nếu route ngừng chạy</th><th>Chiến lược nên chọn</th></tr>
  </thead>
  <tbody>
    <tr><td><code>GET /api/rooms</code> (xem danh sách phòng, chỉ đọc)</td><td>Tăng tải CPU/cache ở mức vừa</td><td><strong>Cao</strong> — người dùng thấy cả trang chết</td><td><strong>Fail-open</strong> (<code>fault_tolerant: true</code>) + bắn cảnh báo trực ca ngay</td></tr>
    <tr><td><code>POST /api/ai/ask</code> (gọi LLM tốn tiền thật)</td><td><strong>Cực nặng</strong> — kẻ xấu đốt sạch ngân sách AI trong vài giây</td><td>Tạm báo bận chấp nhận được</td><td><strong>Fail-closed</strong> (<code>fault_tolerant: false</code>) — bảo vệ ví tiền!</td></tr>
    <tr><td><code>POST /api/auth/otp</code> (gửi SMS / chống dò mật khẩu)</td><td><strong>Cực nặng</strong> — nổ hoá đơn SMS hoặc chiếm tài khoản</td><td>Người dùng thử lại sau vài chục giây</td><td><strong>Fail-closed</strong> (<code>fault_tolerant: false</code>)</td></tr>
    <tr><td><code>POST /api/bookings</code> (đặt phòng lõi)</td><td>Tăng đột biến lượt ghi CSDL</td><td>Sinh viên không đặt được phòng lab</td><td><strong>Local fallback</strong> (<code>limit / N</code>) nếu gateway tự viết; hoặc Kong <code>fault_tolerant: true</code> + ràng buộc duy nhất ở CSDL + cảnh báo Redis tức thì</td></tr>
  </tbody>
</table>

<div class="note-ct"><strong>Liên hệ thực tế với cuongthai.com:</strong> Trên <code>cuongthai.com</code>, các tính năng AI luôn có trần token theo người/ngày và trần tiền theo ngày hai mức (mức mềm cắt việc chạy nền, mức cứng cắt tất cả), với trần mặc định tự kích hoạt kể cả khi quên đặt biến môi trường. Tương tự, ngày 18/08/2026 khi backend bị dựng nhầm Dockerfile rồi khởi động lại vô tận, cổng vào trả <code>502</code> suốt khoảng 7 phút; còn Cloudflare tự cắt mọi request chờ quá ~100–125 giây bằng lỗi <code>524</code>. Thực tế vận hành ấy dạy đúng một nguyên tắc: <strong>không bao giờ để một dịch vụ phụ bị chết làm mở toang ví tiền, cũng không để nó treo chậm kéo cả cổng vào chạm ngưỡng timeout ở biên</strong>.</div>

<h4>Dạng lỗi độc hơn cả chết hẳn: Redis treo chậm (Brownout / Gray Failure)</h4>
<p>Nhiều bạn mới chỉ thử kịch bản <code>docker stop redis</code>. Khi Redis chết hẳn, nhân hệ điều hành lập tức trả gói <code>RST</code> (<code>ECONNREFUSED</code>) trong chưa đầy 1 mili-giây, nên chế độ mở cửa (fail-open) trông rất êm. <strong>Sự cố ngoài production hiếm khi lịch sự như thế.</strong> Khi tường lửa âm thầm nuốt gói tin, khi Redis bị đứng hình vì ai đó chạy nhầm lệnh nặng, hoặc khi mạng rớt thành &quot;hố đen TCP&quot; (blackhole), gateway KHÔNG nhận lỗi ngay — nó ngồi chờ đủ thời gian <code>redis_timeout</code>!</p>
<p>Thử làm phép tính nhanh: nếu bạn để nguyên <code>redis_timeout</code> ở mức hào phóng <code>2000 ms</code> (2 giây) trong khi đang có 500 request/giây đổ vào, lập tức <strong>1.000 khe xử lý (worker) trên gateway cùng bị ghim cứng</strong> chờ Redis trước khi chịu mở cửa. Dù bạn đã bật <code>fault_tolerant: true</code> để giữ hệ thống sống, cả cụm gateway vẫn nghẽn mạch và sập dây chuyền! Cách trị có hai lớp: (1) ép <strong><code>redis_timeout</code> thật ngắn</strong> (thường <code>50–150 ms</code> trong mạng LAN, không bao giờ để nhiều giây); và (2) bọc lời gọi Redis bằng một <strong>cầu dao ngắt mạch ngắn (circuit breaker)</strong> (học sâu ở <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-6-3-circuit-breaker">Bài 6.3</a>) để sau lần hết giờ đầu tiên, các request kế tiếp bỏ qua Redis ngay trong <code>0 ms</code> trong vài giây rồi mới dò lại.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — tưởng bật <code>fault_tolerant: true</code> là an toàn khi Redis có sự cố mà quên siết <code>redis_timeout</code>.</strong> Nếu Redis treo chậm thay vì từ chối kết nối ngay, một mức timeout vài giây sẽ biến &quot;mở cửa cho sống&quot; thành vụ tắc nghẽn dây chuyền giết sạch mọi route trên gateway (và dễ đẩy thời gian chờ chạm trần <code>524</code> ~100–125 giây của Cloudflare). Luôn đặt <code>redis_timeout</code> thật gắt (vd 100–200 ms) ĐỒNG THỜI tắt hàng đợi lệnh ngoại tuyến (<code>enableOfflineQueue: false</code> trong <code>ioredis</code>) để request thất bại nhanh thay vì ùn ứ trong RAM.</p></div>

<h3>Chạy thử từng bước: cụm 3 node gateway thật kết nối máy chủ Redis thật</h3>
<p>Cả ba demo bên dưới đều chạy bằng server HTTP Node.js thật và tiến trình <code>redis-server</code> thật (dùng gói <code>ioredis</code>). Mọi khối kết quả đều được chép nguyên văn từ lần chạy thật trên máy soạn (macOS arm64, Node v22.23.3, Redis 8.2.2 — con số mili-giây cụ thể trên máy bạn sẽ hơi khác; đây là kết quả một lần chạy thật).</p>

<p><strong>Cách tự chạy trên máy của bạn (vì máy bạn không có tệp hỗ trợ nội bộ <code>cong-cu/redis-tam.mjs</code>):</strong> Bạn chỉ cần bật một container Redis tạm ở cổng <code>21435</code> bằng Docker trước khi chạy script (và bỏ phần gọi <code>batRedisTam</code> để <code>ioredis</code> nối thẳng vào <code>127.0.0.1:21435</code>):</p>

<pre><code class="language-bash"><span class="tok-comment"># Chạy trên máy bạn để mở một Redis tạm ở cổng 21435 (không ghi đĩa)</span>
docker run --rm -p 127.0.0.1:21435:6379 redis:7-alpine redis-server --save &quot;&quot; --appendonly no</code></pre>

<h4>Demo 1 — Cụm 3 node Gateway + Load Balancer: <code>local</code> vs Redis ngây thơ vs Lua nguyên tử</h4>
<p><code>chay/api-gateway-3-2-redis-cum/01-local-vs-redis-3-node.mjs</code> dựng 1 máy chủ Redis thật (<code>:21435</code>), 1 service phía sau <code>bookings-service</code> (<code>:21436</code>), <strong>3 node gateway độc lập</strong> (<code>gw-1 :21437</code>, <code>gw-2 :21438</code>, <code>gw-3 :21439</code>) và 1 bộ cân bằng tải Round-Robin (<code>:21440</code>). Đoạn script Lua nguyên tử chạy gọn trong một vòng mạng Redis:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Trích từ chay/api-gateway-3-2-redis-cum/01-local-vs-redis-3-node.mjs</span>
const LUA_FIXED_WINDOW = [
  &quot;local current = redis.call(&#39;INCR&#39;, KEYS[1])&quot;,
  &quot;if current == 1 then&quot;,
  &quot;  redis.call(&#39;PEXPIRE&#39;, KEYS[1], ARGV[1])&quot;,
  &quot;end&quot;,
  &quot;local ttl = redis.call(&#39;PTTL&#39;, KEYS[1])&quot;,
  &quot;return { current, ttl }&quot;,
].join(&quot;&#92;n&quot;);

<span class="tok-comment">// Bên trong từng node gateway (gw-1, gw-2, gw-3):</span>
const [c, t] = await redis.eval(LUA_FIXED_WINDOW, 1, key, WINDOW_MS);
const count = Number(c);
const ttlMs = Math.max(0, Number(t));</code></pre>

<p>Chạy Demo 1 (đo trên máy soạn: macOS arm64, Node v22.23.3, Redis 8.2.2):</p>

<pre><code class="language-bash">node chay/api-gateway-3-2-redis-cum/01-local-vs-redis-3-node.mjs</code></pre>

<div class="out">=== PHASE 1: policy=local (3 nodes, limit=6/5s, 18 requests via Round-Robin LB) ===
allowed=18/18 | blocked=0 | upstreamHits=18 (3x limit leaked!)
first 9 calls: #1:gw-1:200(rem=5) #2:gw-2:200(rem=5) #3:gw-3:200(rem=5) #4:gw-1:200(rem=4) #5:gw-2:200(rem=4) #6:gw-3:200(rem=4) #7:gw-1:200(rem=3) #8:gw-2:200(rem=3) #9:gw-3:200(rem=3)

=== PHASE 2: policy=redis + atomic Lua (3 nodes, limit=6/5s, 18 sequential requests) ===
allowed=6/18 | blocked=12 | upstreamHits=6 (exact limit!)
first 9 calls: #1:gw-1:200(rem=5) #2:gw-2:200(rem=4) #3:gw-3:200(rem=3) #4:gw-1:200(rem=2) #5:gw-2:200(rem=1) #6:gw-3:200(rem=0) #7:gw-1:429(rem=0) #8:gw-2:429(rem=0) #9:gw-3:429(rem=0)
redisKey=gw:rl:redis-lua:student-01:359677158 | pttlMs=4979ms (TTL set atomically, no orphan key)

=== PHASE 3: 18 CONCURRENT REQUESTS (race condition test across 3 nodes, limit=6) ===
3.1 redis-naive (GET then INCR) -&gt; allowed=18/18 | blocked=0 (race leak!)
3.2 redis-lua   (atomic EVAL)   -&gt; allowed=6/18 | blocked=12 | upstreamHits=6 (zero leak!)</div>

<p>Đọc kỹ từng con số trong kết quả chạy thật ở trên:</p>
<ul>
  <li><strong>Pha 1 (<code>policy=local</code>):</strong> Hãy nhìn chuỗi <code>rem=5, rem=5, rem=5, rem=4, rem=4, rem=4</code>! Mỗi node tự đếm trong thế giới riêng, thả trọn <strong>18/18 request (gấp 3 lần hạn mức 6)</strong> dội vào <code>bookings-service</code>.</li>
  <li><strong>Pha 2 (<code>policy=redis</code> + Lua):</strong> Xuyên qua cả <code>gw-1</code>, <code>gw-2</code>, <code>gw-3</code>, header <code>RateLimit-Remaining</code> giảm chuẩn xác <code>5 → 4 → 3 → 2 → 1 → 0</code>, và đúng lượt #7 bị chặn ngay bằng <code>429</code> trên <code>gw-1</code>. <code>upstreamHits</code> đứng yên ở đúng <code>6</code>, và <code>pttlMs=4979ms</code> chứng minh hạn hết đã được gắn nguyên tử ngay lượt đầu tiên.</li>
  <li><strong>Pha 3 (18 request bắn đồng thời — bằng chứng ngắn):</strong> Cách viết ngây thơ <code>GET</code> + <code>INCR</code> lọt sạch <strong>18/18</strong> dưới tải đồng thời nhiều node, còn script Lua nguyên tử giữ chặt đúng <strong>6/18</strong> với 0 overshoot.</li>
</ul>

<p><strong>Chú ý hậu tố khoá <code>359677158</code> (cửa sổ cố định tính theo đồng hồ từng node):</strong> Ở Demo 1, mỗi node gateway tự tính <code>winId = Math.floor(Date.now() / 5000)</code> từ đồng hồ cục bộ của chính nó. Nếu đồng hồ của <code>gw-1</code> và <code>gw-2</code> lệch nhau chỉ vài trăm mili-giây ở gần ranh giới cửa sổ 5 giây, request của cùng một consumer sẽ ghi vào hai khoá Redis khác nhau (<code>...:359677158</code> và <code>...:359677159</code>) và âm thầm lọt gấp đôi lượt quanh ranh giới. Trên cụm nhiều node thực tế, hãy luôn đồng bộ <strong>NTP</strong> giữa các máy gateway, đồng thời ưu tiên lấy mốc thời gian từ <strong>chính đồng hồ của Redis (<code>redis.call(&#39;TIME&#39;)</code> trong Lua)</strong> hoặc dùng khoá theo consumer gắn <strong>TTL tương đối (<code>PEXPIRE</code>)</strong> thay vì ghép giờ cục bộ của node vào tên khoá.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — tính khoá cửa sổ cố định từ đồng hồ cục bộ của từng node gateway.</strong> Dù mọi node đã dùng chung một Redis, đồng hồ máy chủ bị lệch (clock skew) gần ranh giới cửa sổ vẫn tách lưu lượng của cùng một khách thành hai khoá riêng biệt và để lọt thêm lượt. Luôn bật đồng bộ NTP cho toàn cụm gateway và lấy mốc thời gian thống nhất từ Redis (<code>TIME</code> trong Lua) hoặc dùng khoá có TTL tương đối để mọi node cùng cộng vào đúng một bộ đếm.</p></div>

<h4>Demo 2 — Đo thật Độ chính xác vs Độ trễ: <code>local</code> vs <code>redis-sync</code> vs <code>hybrid-async</code></h4>
<p><code>chay/api-gateway-3-2-redis-cum/02-do-chinh-xac-vs-do-tre.mjs</code> bắn 90 request của 1 consumer nóng qua 3 node (30 đợt × 3 request song song, hạn mức đặt <code>limit=30</code>) trên Redis thật ở hai điều kiện mạng: cùng LAN (RTT loopback thật) và region/DC khác (remote/cross-region, mô phỏng cộng thêm <code>+8 ms</code> RTT cho mỗi lệnh Redis):</p>

<pre><code class="language-bash">node chay/api-gateway-3-2-redis-cum/02-do-chinh-xac-vs-do-tre.mjs</code></pre>

<div class="out">=== SCENARIO A: SAME-LAN REDIS (real loopback RTT, 0ms added) ===
workload: 3 gateway nodes | 90 requests (30 waves x 3) | configured limit=30
local         | allowed=90/30 (overshoot=60) | redisOps=  0 | added p50= 0.00ms p95= 0.00ms
redis-sync    | allowed=30/30 (overshoot= 0) | redisOps= 90 | added p50= 0.21ms p95= 0.31ms
hybrid-async  | allowed=41/30 (overshoot=11) | redisOps= 18 | added p50= 0.00ms p95= 0.00ms

=== SCENARIO B: REMOTE/CROSS-REGION REDIS (+8ms simulated network RTT per Redis call) ===
workload: 3 gateway nodes | 90 requests (30 waves x 3) | configured limit=30
local         | allowed=90/30 (overshoot=60) | redisOps=  0 | added p50= 0.00ms p95= 0.00ms
redis-sync    | allowed=30/30 (overshoot= 0) | redisOps= 90 | added p50= 9.90ms p95=11.12ms
hybrid-async  | allowed=44/30 (overshoot=14) | redisOps= 14 | added p50= 0.00ms p95= 0.00ms</div>

<p>Toàn bộ đánh đổi của giới hạn lượt gọi phân tán gói gọn trong sáu dòng số đo thật này:</p>
<ul>
  <li><strong>Cùng mạng LAN (Kịch bản A):</strong> Gateway dùng Lua nguyên tử <code>redis-sync</code> đạt <code>overshoot=0</code> (chuẩn <code>30/30</code>) mà chỉ mất thêm <code>p50=0.21ms</code>, <code>p95=0.31ms</code> — gần như miễn phí! Đó là lý do chỉ cần đặt Redis cùng LAN/AZ với cụm gateway, kiểm tra Redis theo từng request là lựa chọn tối ưu cho hầu hết hệ thống vừa và nhỏ.</li>
  <li><strong>Region/DC khác — Remote/Cross-Region (Kịch bản B):</strong> Cộng 8 ms RTT kéo <code>redis-sync</code> lên <code>p95=11.12ms</code> cho từng request và vẫn tốn trọn <code>90</code> lệnh Redis. Trong khi đó, <code>hybrid-async</code> đưa độ trễ đường nóng về <code>0.00ms</code> và giảm số lệnh Redis tới <strong>~6,4 lần</strong> (<code>90 → 14 lệnh</code> ở đây, và <code>90 → 18 lệnh</code> ở Kịch bản A — giảm mạnh chính vì cả 90 request đều dồn vào 1 key nóng duy nhất), đổi lại một mức vượt ngưỡng có kiểm soát (<code>+11</code> tới <code>+14</code> request trong nhịp đồng bộ 35 ms) thay vì thảm hoạ lọt <code>90/30 = 3×</code> hạn mức (vượt <code>+60</code>, tức <code>+200%</code>) của <code>local</code>.</li>
</ul>

<h4>Demo 3 — Diễn tập phá huỷ thật: Tắt hẳn Redis + Treo hố đen TCP + Tự hồi phục</h4>
<p><code>chay/api-gateway-3-2-redis-cum/03-redis-sap-fail-open-closed.mjs</code> chạy 2 node gateway (<code>:21438</code>, <code>:21439</code>) phục vụ 3 route với 3 chiến lược ứng phó sự cố khác nhau, rồi <strong>tắt thật tiến trình <code>redis-server</code> đang chạy</strong>, sau đó đo tiếp kịch bản treo hố đen TCP (brownout), và cuối cùng bật lại Redis để chứng kiến cụm tự hồi phục:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Trích từ chay/api-gateway-3-2-redis-cum/03-redis-sap-fail-open-closed.mjs</span>
try {
  const count = Number(await withTimeout(redis.eval(LUA_FIXED_WINDOW, 1, key, WINDOW_MS), 150));
  if (count &gt; LIMIT) allowed = false;
} catch {
  if (policy.failMode === &#39;fail-open&#39;) {
    allowed = true;
    rlState = &#39;degraded-fail-open&#39;;
  } else if (policy.failMode === &#39;fail-closed&#39;) {
    res.writeHead(500, { &#39;content-type&#39;: &#39;application/json&#39;, &#39;x-ratelimit-status&#39;: &#39;fail-closed&#39; });
    res.end(JSON.stringify({ message: &#39;An unexpected error occurred (rate-limit store unavailable)&#39; }));
    return;
  } else {
    <span class="tok-comment">// Lùi về cục bộ: giới hạn mỗi node ở ceil(LIMIT / nodeCount) trong lúc Redis sập</span>
    const localLimit = Math.max(1, Math.ceil(LIMIT / nodeCount));
    const localCount = (localFallbackCounts.get(key) || 0) + 1;
    localFallbackCounts.set(key, localCount);
    allowed = localCount &lt;= localLimit;
    rlState = &#39;degraded-local-fallback(cap=&#39; + localLimit + &#39;/node)&#39;;
  }
}</code></pre>

<p>Chạy Demo 3 (đo trên máy soạn: macOS arm64, Node v22.23.3, Redis 8.2.2):</p>

<pre><code class="language-bash">node chay/api-gateway-3-2-redis-cum/03-redis-sap-fail-open-closed.mjs</code></pre>

<div class="out">=== PHASE 1: REDIS HEALTHY (2 gateway nodes, cluster limit=4/10s) ===
/api/rooms     -&gt; [200, 200, 200, 200, 429, 429] | state=redis-ok
/api/ai/ask    -&gt; [200, 200, 200, 200, 429, 429] | state=redis-ok
/api/bookings  -&gt; [200, 200, 200, 200, 429, 429] | state=redis-ok

=== PHASE 2: REDIS KILLED (real redis-server stopped; 6 reqs per route across 2 nodes) ===
/api/rooms     (fail-open)      -&gt; [200, 200, 200, 200, 200, 200] | roomsHits=6 | state=degraded-fail-open
/api/ai/ask    (fail-closed)    -&gt; [500, 500, 500, 500, 500, 500] | aiHits=0 (protected!) | state=fail-closed
/api/bookings  (local-fallback) -&gt; [200, 200, 200, 200, 429, 429] | state=degraded-local-fallback(cap=2/node)

=== PHASE 3: REDIS BROWNOUT / HANG (5 consecutive requests against blackhole socket) ===
3.1 Long timeout (800ms), no breaker      -&gt; req#1=802.6ms | req#2..5 avg=801.9ms | total=4010.2ms
3.2 Short timeout (100ms) + 5s breaker    -&gt; req#1=102.9ms | req#2..5 avg=0.0ms | total=102.9ms | bypassed=4/5

=== PHASE 4: REDIS RESTARTED (automatic cluster recovery) ===
/api/ai/ask    (recovered)      -&gt; [200, 200, 200, 200, 429, 429] | state=redis-ok</div>

<p>Hãy quan sát chuyện vừa diễn ra qua bốn pha:</p>
<ul>
  <li><strong>Pha 2 (Redis bị tắt thật):</strong> <code>/api/rooms</code> vẫn sống 100% (<code>6/6 HTTP 200</code>) đổi lấy việc tạm mất chốt chặn; <code>/api/ai/ask</code> đóng cửa trả <code>500</code> giữ <code>aiHits=0</code> nên kẻ xấu không đốt được một đồng AI nào; còn <code>/api/bookings</code> lùi êm về <code>cap=2/node</code> và vẫn giữ chuẩn <code>[200, 200, 200, 200, 429, 429]</code> xuyên qua 2 node!</li>
  <li><strong>Pha 3 (Redis treo chậm / brownout):</strong> Không có cầu dao và để timeout 800 ms, 5 request nối tiếp nhau ngốn trọn <strong>4.010,2 ms</strong> (~4 giây!). Khi siết timeout xuống <code>100 ms</code> + gắn cầu dao 5 giây, chỉ request #1 chờ <code>102,9 ms</code>; 4 request kế tiếp vượt qua Redis đang treo trong <strong><code>0,0 ms</code></strong> (tổng <code>102,9 ms</code> — sống sót nhanh hơn gần <strong>40 lần</strong>!).</li>
  <li><strong>Pha 4 (Bật lại Redis):</strong> Nhờ <code>ioredis</code> tự kết nối lại ở nền, <code>/api/ai/ask</code> tự quay về trạng thái <code>state=redis-ok</code> và siết lại đúng <code>[200, 200, 200, 200, 429, 429]</code> mà không cần khởi động lại bất kỳ node gateway nào.</li>
</ul>

<h4>Cách làm tương ứng bằng cụm Kong 3.9 OSS (2 node DB-less + 1 Redis)</h4>
<p><em>(Lưu ý: máy soạn không cài Docker hay Kong nên các tệp <code>docker-compose.yml</code>, <code>kong.yml</code> và lệnh <code>curl</code> bên dưới CHƯA chạy trực tiếp trên máy soạn và không kèm khối <code>.out</code>; hành vi đếm tập trung qua Redis và fail-open / fail-closed tương đương đã được chạy thật ở Demo 1–3 phía trên.)</em></p>

<p>Trên máy cá nhân của bạn, hãy dựng 2 container <code>kong:3.9</code> chạy chế độ DB-less dùng chung đúng một tệp khai báo <code>kong.yml</code>, nối vào chung một container <code>redis:7-alpine</code> và đi kèm 2 container upstream <code>node:22-alpine</code> siêu nhẹ (<code>rooms-upstream</code> cổng <code>:3001</code> và <code>ai-upstream</code> cổng <code>:3002</code> để chạy là nhận <code>200 OK</code> ngay thay vì dính lỗi <code>502</code>/<code>503</code>):</p>

<pre><code class="language-yaml"><span class="tok-comment"># docker-compose.yml — 2 node Kong 3.9 OSS DB-less + 1 Redis + 2 upstream mẫu</span>
<span class="tok-comment"># (chưa chạy trên máy soạn — bạn tự chạy bằng: docker compose up -d)</span>
services:
  redis:
    image: redis:7-alpine
    command: [&quot;redis-server&quot;, &quot;--save&quot;, &quot;&quot;, &quot;--appendonly&quot;, &quot;no&quot;, &quot;--maxmemory&quot;, &quot;128mb&quot;, &quot;--maxmemory-policy&quot;, &quot;volatile-ttl&quot;]

  rooms-upstream:
    image: node:22-alpine
    command: [&quot;node&quot;, &quot;-e&quot;, &quot;require(&#39;http&#39;).createServer((_,r)=&gt;{r.setHeader(&#39;content-type&#39;,&#39;application/json&#39;);r.end(JSON.stringify({service:&#39;rooms&#39;}))}).listen(3001)&quot;]

  ai-upstream:
    image: node:22-alpine
    command: [&quot;node&quot;, &quot;-e&quot;, &quot;require(&#39;http&#39;).createServer((_,r)=&gt;{r.setHeader(&#39;content-type&#39;,&#39;application/json&#39;);r.end(JSON.stringify({service:&#39;ai&#39;}))}).listen(3002)&quot;]

  kong-1:
    image: kong:3.9
    environment:
      KONG_DATABASE: &quot;off&quot;
      KONG_DECLARATIVE_CONFIG: /kong/declarative/kong.yml
      KONG_PROXY_LISTEN: 0.0.0.0:8000
      KONG_ADMIN_LISTEN: 127.0.0.1:8001
    volumes:
      - ./kong.yml:/kong/declarative/kong.yml:ro
    ports:
      - &quot;127.0.0.1:8000:8000&quot;
    depends_on: [redis, rooms-upstream, ai-upstream]

  kong-2:
    image: kong:3.9
    environment:
      KONG_DATABASE: &quot;off&quot;
      KONG_DECLARATIVE_CONFIG: /kong/declarative/kong.yml
      KONG_PROXY_LISTEN: 0.0.0.0:8000
      KONG_ADMIN_LISTEN: 127.0.0.1:8001
    volumes:
      - ./kong.yml:/kong/declarative/kong.yml:ro
    ports:
      - &quot;127.0.0.1:8010:8000&quot;
    depends_on: [redis, rooms-upstream, ai-upstream]</code></pre>

<p><em>Lưu ý nếu muốn trỏ upstream chạy trên máy host:</em> Nếu bạn đổi <code>kong.yml</code> sang trỏ <code>http://host.docker.internal:3001</code> / <code>:3002</code>, hãy tự chạy trước 2 server local ở cổng đó — và trên Linux bắt buộc thêm <code>extra_hosts: [&quot;host.docker.internal:host-gateway&quot;]</code> vào cả <code>kong-1</code> lẫn <code>kong-2</code> (nếu không Kong sẽ trả <code>502</code>/<code>503</code>).</p>

<p>Tiếp theo tạo tệp <code>kong.yml</code> (<code>_format_version: &quot;3.0&quot;</code>) bật <code>policy: redis</code>, đặt <code>redis_timeout: 200</code> (mili-giây), <code>fault_tolerant: true</code> cho <code>GET /api/rooms</code> và <code>fault_tolerant: false</code> cho <code>POST /api/ai/ask</code> (lưu ý: nếu bạn dùng bản Kong 3.x mới hơn <code>kong:3.9</code> theo tài liệu hiện hành, hãy đối chiếu thêm ở <a href="https://developer.konghq.com/plugins/rate-limiting/" target="_blank" rel="noopener">trang tài liệu chính thức plugin Rate Limiting</a> phòng trường hợp các trường Redis được gom vào nhóm con <code>config.redis</code>):</p>

<pre><code class="language-yaml"><span class="tok-comment"># kong.yml — Kong 3.9 OSS DB-less (_format_version: &quot;3.0&quot;)</span>
<span class="tok-comment"># (chưa chạy trên máy soạn — chạy kèm docker-compose.yml phía trên)</span>
_format_version: &quot;3.0&quot;

consumers:
  - username: labflow-student
    keyauth_credentials:
      - key: lf_live_stu_01

services:
  - name: rooms-service
    url: http://rooms-upstream:3001
    routes:
      - name: rooms-read
        paths: [&quot;/api/rooms&quot;]
        methods: [&quot;GET&quot;]
        strip_path: false
        plugins:
          - name: key-auth
            config:
              key_names: [&quot;apikey&quot;]
              hide_credentials: true
          - name: rate-limiting
            config:
              minute: 6
              policy: redis
              redis_host: redis
              redis_port: 6379
              redis_timeout: 200
              fault_tolerant: true

  - name: ai-service
    url: http://ai-upstream:3002
    routes:
      - name: ai-ask
        paths: [&quot;/api/ai/ask&quot;]
        methods: [&quot;POST&quot;]
        strip_path: false
        plugins:
          - name: key-auth
            config:
              key_names: [&quot;apikey&quot;]
              hide_credentials: true
          - name: rate-limiting
            config:
              minute: 6
              policy: redis
              redis_host: redis
              redis_port: 6379
              redis_timeout: 200
              fault_tolerant: false</code></pre>

<p>Gọi luân phiên qua cả hai node Kong (<code>:8000</code> và <code>:8010</code>), rồi tắt container Redis để tự kiểm chứng hai chế độ ứng phó sự cố:</p>

<pre><code class="language-bash"><span class="tok-comment"># Gọi xen kẽ 8 lượt qua kong-1 (:8000) và kong-2 (:8010)</span>
for i in 1 2 3 4 5 6 7 8; do port=$(( i % 2 == 1 ? 8000 : 8010 )); curl -s -o /dev/null -w &quot;req#$i (:$port) -&gt; %{http_code} rem=%header{ratelimit-remaining}&#92;n&quot; -H &quot;apikey: lf_live_stu_01&quot; http://127.0.0.1:$port/api/rooms; done

<span class="tok-comment"># Giả lập Redis sập và đối chiếu /api/rooms (fail-open) với /api/ai/ask (fail-closed)</span>
docker compose stop redis
curl -i -H &quot;apikey: lf_live_stu_01&quot; http://127.0.0.1:8000/api/rooms
curl -i -X POST -H &quot;apikey: lf_live_stu_01&quot; http://127.0.0.1:8010/api/ai/ask
docker compose start redis</code></pre>

<p><strong>Điều bạn SẼ thấy trên máy mình:</strong> Khi Redis đang chạy, 6 lượt đầu đi xen kẽ qua <code>:8000</code> và <code>:8010</code> nhưng header <code>RateLimit-Remaining</code> vẫn giảm liền mạch <code>5, 4, 3, 2, 1, 0</code>; lượt thứ 7 và 8 lập tức bị chặn với mã HTTP <code>429 Too Many Requests</code> kèm <code>Retry-After</code>. <em>(Lưu ý: <code>minute: 6</code> là cửa sổ phút theo đồng hồ, reset đúng giây <code>:00</code> mỗi phút — nên nếu 8 lần <code>curl</code> vô tình cắt ngang ranh giới phút, bộ đếm sẽ reset giữa chừng và có hơn 6 lượt trả <code>200</code>; hãy chạy vòng lặp ở đầu phút để thấy gọn <code>6 × 200</code> rồi <code>2 × 429</code>.)</em> Ngay sau lệnh <code>docker compose stop redis</code>, <code>GET /api/rooms</code> vẫn trả về HTTP <code>200 OK</code> (fail-open — không còn giới hạn trong lúc Redis chết), còn <code>POST /api/ai/ask</code> trả ngay HTTP <code>500 Internal Server Error</code> (fail-closed — bảo vệ dịch vụ AI). Chạy <code>docker compose start redis</code>, cả hai node Kong lại đếm đồng bộ như ban đầu.</p>

<h3>Góc kẻ xấu, sự cố thật và cách bảo vệ cụm Redis dùng chung</h3>
<p>Gom bộ đếm về Redis bịt được lỗ hổng nhân <em>N</em> lần qua nhiều node — nhưng đồng thời biến <strong>chính Redis thành mục tiêu tấn công số một</strong>. Dưới đây là ba đòn khai thác phổ biến nhắm vào cụm giới hạn lượt gọi và cách phòng thủ:</p>
<ul>
  <li><strong>Đòn 1 — Nhân hạn mức theo số node (Multi-node amplification):</strong> Kẻ xấu thăm dò bằng vài kết nối song song, phát hiện cụm gateway đang chạy <code>policy: local</code>, liền mở hàng chục kết nối qua bộ cân bằng tải để nhân hạn mức lên gấp <em>N</em> lần mà không cần đổi API key.</li>
  <li><strong>Đòn 2 — Bơm đầy bộ nhớ Redis để ép hệ thống rơi vào fail-open:</strong> Trên các route công khai giới hạn theo IP hoặc header giả mạo được (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-3-4-kich-thuoc-bot">Bài 3.4</a>), mạng botnet xả request từ hàng triệu IP khác nhau. Mỗi IP tạo một khoá mới trong Redis. Nếu Redis không đặt trần <code>maxmemory</code> hoặc dùng chung với cache/session của ứng dụng, Redis bị chậm hoặc tràn RAM, kích hoạt <code>fault_tolerant: true</code> (fail-open) trên <em>toàn bộ</em> các route — mở đường cao tốc không chốt chặn thẳng vào backend! (Lớp chặn lũ IP ở tầng biên sẽ học kỹ ở khoá <a href="/courses/ddos-protection">DDoS Protection</a>.)</li>
  <li><strong>Đòn 3 — Canh cửa sổ đồng bộ (Sync-window burst):</strong> Nếu cụm gateway dùng chế độ đệm cục bộ nhưng đặt chu kỳ đồng bộ quá thưa (ví dụ 5 giây một lần), kẻ xấu bắn đồng loạt vào mili-giây thứ 0 lên tất cả các node trước khi nhịp đồng bộ đầu tiên kịp chạy, lọt gấp nhiều lần hạn mức.</li>
</ul>
<p><strong>Bài học từ sự cố thật (Meta, 04/10/2021):</strong> Theo báo cáo kỹ thuật chính thức của Meta (<a href="https://engineering.fb.com/2021/10/05/networking-traffic/outage-details/" target="_blank" rel="noopener">engineering.fb.com</a>), một lệnh trong đợt bảo trì định kỳ đã cắt kết nối mạng xương sống, công cụ kiểm duyệt có lỗi nên không chặn được, kéo theo hệ thống DNS tự rút quảng bá BGP và đánh sập toàn bộ các cửa vào cùng lúc. Cụm Redis dùng chung của API Gateway là phiên bản thu nhỏ của chính mối phụ thuộc chung số phận đó (shared-fate dependency): hãy coi nó là hạ tầng hạng nhất, tách riêng khỏi cache ứng dụng, và không bao giờ để Redis treo chậm kéo sập cả dàn gateway.</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Tách riêng một Redis chuyên cho rate limit của Gateway</div><div class="lz-nsub">Không nhồi bộ đếm gateway chung với cache JSON nặng hay hàng đợi BullMQ; đặt trần <code>maxmemory</code> cùng chính sách <code>volatile-ttl</code> hoặc <code>allkeys-lru</code> để cache ứng dụng không bao giờ làm chậm hay đẩy nhầm bộ đếm.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Lua nguyên tử + TTL ngắn + siết chặt <code>redis_timeout</code></div><div class="lz-nsub">Luôn gộp <code>INCR</code> + <code>PEXPIRE</code> trong một script Lua (không đẻ khoá mồ côi), giới hạn <code>redis_timeout</code> ở <code>50–200 ms</code>, và gắn cầu dao ngắt mạch trên gateway tự viết để thoát nhanh khi brownout.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Phân tách fail-open / fail-closed theo từng route</div><div class="lz-nsub">Route đọc công khai giữ mở cửa (<code>fault_tolerant: true</code>); route gọi AI/SMS/OTP tốn tiền hoặc nhạy cảm bắt buộc đóng cửa (<code>fault_tolerant: false</code>); route ghi quan trọng dùng thêm local fallback (<code>limit / N</code>) khi có thể.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Chạy dự phòng cao (HA) + Giám sát liên tục</div><div class="lz-nsub">Dùng Redis Sentinel (tự chuyển đổi dự phòng) hoặc Redis đa AZ trên cloud, bật mật khẩu/ACL + TLS trong mạng nội bộ, và bắn cảnh báo ngay khi độ trễ Redis tăng vọt, chỉ số <code>connected_clients</code> / lỗi kết nối bất thường, log lỗi Kong (<code>failed to query Redis</code> / <code>failed to get usage</code>), hoặc bộ đếm fail-open tự thêm nếu chạy gateway tự viết (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-5-2-metrics">Bài 5.2</a>).</div></div></div>
</div>

<h3>Ở công ty làm thế nào</h3>
<ul>
  <li><strong>Cấu hình nằm trong Git + diễn tập tắt Redis trên staging:</strong> Mọi thay đổi trong <code>kong.yml</code> (từ <code>policy: redis</code>, <code>redis_timeout</code> cho tới cờ <code>fault_tolerant</code> từng route) đều đi qua Pull Request và có người review như code (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-1-3-khai-bao">Bài 1.3</a>). Trước khi lên production, đội vận hành luôn diễn tập 5 phút trên staging — tắt thẳng Redis khi đang có lưu lượng để kiểm chứng route nào vẫn trả <code>200</code>, route nào trả <code>500</code> — và tuyệt đối không mở Admin API (<code>:8001</code>) ra Internet.</li>
  <li><strong>Redis đặt cùng vùng mạng (same AZ / VPC) với cụm gateway:</strong> Mọi node gateway nối tới Redis qua mạng riêng nội bộ để giữ RTT dưới 1 ms; mật khẩu/ACL Redis được nạp từ kho bí mật (secret/vault), không bao giờ ghi cứng trong Git.</li>
  <li><strong>Tắt ghi đĩa trên Redis chuyên đếm lượt:</strong> Các công ty chạy Redis rate limit với <code>--save &quot;&quot; --appendonly no</code>: nếu Redis khởi động lại bị trống bộ nhớ, mất một cửa sổ đếm 60 giây hoàn toàn chấp nhận được, còn để Redis dừng hình khi <code>fork()</code> chụp RDB hay ghi AOF sẽ làm vọt độ trễ p99 của toàn bộ API.</li>
  <li><strong>Phòng thủ hai tầng &amp; cảnh báo ở quy mô lớn:</strong> Các hệ thống lớn kết hợp một <strong>chốt an toàn cục bộ thô</strong> (0 ms RTT, chặn từng node sập tức thì) với một <strong>bộ đếm Redis tập trung chuẩn</strong> (đồng bộ hoặc đồng bộ định kỳ ngắn). Về giám sát (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-5-2-metrics">Bài 5.2</a>), với gateway tự viết đội vận hành tự gắn và đặt alert trên counter Prometheus riêng (vd <code>fail_open_total &gt; 0</code>); còn trên Kong OSS — plugin <code>prometheus</code> <em>không</em> có metric <code>fail_open_total</code> mà chỉ ghi error log khi Redis lỗi — nên cần đặt alert theo dòng error log <code>failed to query Redis</code> (hoặc <code>failed to get usage</code>) kết hợp giám sát trực tiếp Redis (độ trễ &gt; 5 ms, <code>connected_clients</code>, lỗi kết nối).</li>
  <li><strong>Mỗi client một khoá riêng + tiêu chí quay lui viết sẵn:</strong> Từng khách hàng API dùng consumer key riêng có hạn mức thu hồi được (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-3-3-quota-goi">Bài 3.3</a>); khi phát hành canary chính sách giới hạn mới luôn có ngưỡng quay lui rõ ràng nếu tỉ lệ <code>5xx</code> hoặc <code>429</code> chặn nhầm tăng bất thường.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>Intern / Fresher — &quot;Hệ thống vừa thêm node API Gateway thứ hai sau load balancer, tự dưng người dùng vượt được hạn mức 100 lượt/phút. Vì sao và em sửa thế nào?&quot;</strong><br>
  <em>Câu trả lời mẫu:</em> Vì bộ đếm đang nằm trong RAM riêng của từng node (<code>policy: local</code>), nên 2 node thành ra cấp cho mỗi người <code>2 × 100 = 200 lượt/phút</code> (<em>N</em> node thành <code>N × limit</code>). Cách sửa là đưa bộ đếm về một kho chung trong bộ nhớ như Redis (<code>policy: redis</code> trên Kong) và tăng đếm bằng script Lua nguyên tử để cả cụm nhìn chung một con số.<br>
  <em>Câu hỏi đào sâu &quot;vì sao&quot;:</em> Sao em không đặt luôn <code>50 lượt/phút</code> cục bộ trên mỗi node cho đỡ tốn công dựng Redis?<br>
  <em>Lỗi trả lời hay gặp:</em> Trả lời &quot;bật sticky session trên load balancer là được&quot; — sticky session gây lệch tải cục bộ, hỏng khi node khởi động lại, và vô hiệu ngay khi client không giữ cookie hoặc mở nhiều kết nối mới.</li>

  <li><strong>Junior / 1–2 năm — &quot;Vì sao <code>policy: cluster</code> không chạy được trên Kong DB-less, và <code>policy: redis</code> của Kong OSS có đảm bảo 0 overshoot khi burst đồng thời cao không?&quot;</strong><br>
  <em>Câu trả lời mẫu:</em> <code>policy: cluster</code> lưu bộ đếm vào chính cơ sở dữ liệu PostgreSQL của Kong nên lỗi ngay khi chạy <code>KONG_DATABASE=off</code> (DB-less) — và ngay cả khi có DB cũng đẩy áp lực ghi từng request vào DB cấu hình của Kong. Chuyển sang <code>policy: redis</code> giúp cụm DB-less đếm đồng bộ và chính xác hơn <code>local</code> rất nhiều, nhưng plugin <code>rate-limiting</code> của Kong OSS đọc usage ở pha <code>access</code> rồi mới tăng bộ đếm sau bằng timer bất đồng bộ (<code>ngx.timer.at</code>) — nên dưới burst đồng thời cao nó không đảm bảo tuyệt đối 0 overshoot (khác với gateway tự viết chạy một script Lua nguyên tử <code>INCR</code>+<code>PEXPIRE</code> như ở Demo 1–2). Ngoài ra cần cấu hình rõ <code>limit_by</code> (vd <code>consumer</code>) và hạ <code>redis_timeout</code> từ mặc định 2000 ms xuống 50–200 ms.<br>
  <em>Câu hỏi đào sâu &quot;vì sao&quot;:</em> Vì sao người ta lại hay tắt lưu đĩa RDB/AOF trên con Redis chuyên dùng để đếm rate limit?<br>
  <em>Lỗi trả lời hay gặp:</em> Tưởng <code>policy: redis</code> trên Kong OSS mặc định chính xác 0 overshoot tuyệt đối, hoặc quên hạ <code>redis_timeout</code> khỏi 2000 ms khiến Redis chậm kéo nghẽn sạch worker gateway.</li>

  <li><strong>Mid / Senior (3+ năm) — &quot;Nếu Redis bị mất kết nối hoặc bị treo 2 giây không phản hồi, API Gateway nên làm gì?&quot;</strong><br>
  <em>Câu trả lời mẫu:</em> Không bao giờ áp một luật chung cho cả hệ thống. Chia theo mức thiệt hại từng route: route đọc công khai dùng <strong>fail-open</strong> (<code>fault_tolerant: true</code>) để giữ trang sống; route tốn tiền hoặc nhạy cảm (gọi AI, gửi OTP, thanh toán) dùng <strong>fail-closed</strong> (<code>fault_tolerant: false</code>) để tránh đốt tiền hay bị vét cạn; route ghi quan trọng có thể lùi về <strong>local fallback <code>limit / N</code></strong> nếu tự xây gateway. Điểm sống còn nữa: siết chặt <code>redis_timeout</code> (50–150 ms), tắt hàng đợi lệnh offline và gắn cầu dao ngắt mạch ngắn để Redis treo chậm (brownout) không kéo nghẽn toàn bộ worker gateway.<br>
  <em>Câu hỏi đào sâu &quot;vì sao&quot;:</em> Làm sao đội vận hành biết gateway vừa âm thầm rơi sang trạng thái fail-open trước khi kẻ xấu phát hiện? → <strong>Trả lời:</strong> Với gateway tự viết, tự tăng và đặt alert theo counter Prometheus riêng (vd <code>fail_open_total &gt; 0</code>). Với Kong OSS (plugin Prometheus không có sẵn metric fail-open), phải đặt alert theo error log Kong chứa <code>failed to query Redis</code> / <code>failed to get usage</code>, kết hợp giám sát Redis (độ trễ tăng vọt, <code>connected_clients</code> tụt, lỗi kết nối) và cảnh báo bất thường khi số lượng HTTP <code>429</code> đột ngột rơi về 0 dù lưu lượng bình thường.<br>
  <em>Lỗi trả lời hay gặp:</em> Khẳng định &quot;lúc nào cũng phải fail-open để không bao giờ downtime&quot; — quên mất rằng fail-open trên endpoint AI hay gửi SMS OTP cho phép một đoạn script đốt sạch ngân sách chỉ trong 5 phút Redis sập.</li>

  <li><strong>System Design (3+ năm) — &quot;API Gateway toàn cầu chịu 100.000 RPS trải qua 3 khu vực (region). Gọi đồng bộ về một cụm Redis trung tâm mất thêm 60 ms mỗi request. Thiết kế lại thế nào?&quot;</strong><br>
  <em>Câu trả lời mẫu:</em> Không gọi Redis xuyên vùng đồng bộ trên đường nóng. Đặt một <strong>cụm Redis riêng tại mỗi khu vực</strong> (RTT dưới 1 ms) kết hợp cơ chế <strong>đệm cục bộ + đồng bộ định kỳ bất đồng bộ</strong> (gộp lô <code>INCRBY</code> mỗi 50–200 ms, hoặc cấp hạn mức theo lô — quota lease — mỗi node/vùng xin trước một bó token từ Redis). Chấp nhận sai số vượt nhẹ có kiểm soát cho lưu lượng lớn, còn kiểm đồng bộ chặt chỉ giữ cho vài endpoint cực nhạy cảm lưu lượng nhỏ.<br>
  <em>Câu hỏi đào sâu &quot;vì sao&quot;:</em> Điều gì xảy ra với Redis Cluster khi một API key nóng đột ngột nhận 50.000 RPS (bài toán hot-key)?<br>
  <em>Lỗi trả lời hay gặp:</em> Đề xuất &quot;thêm nhiều shard Redis Cluster để hết độ trễ xuyên vùng&quot; — chia mảnh (sharding) chỉ chia tải cho <em>nhiều khoá khác nhau</em>, còn lưu lượng của một khoá nóng vẫn dồn vào đúng 1 shard và vẫn phải trả thời gian truyền ánh sáng xuyên khu vực!</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
  <ol>
    <li><strong>Kiểm chứng pha lọt 3 node vs Lua nguyên tử:</strong> Chạy <code>node chay/api-gateway-3-2-redis-cum/01-local-vs-redis-3-node.mjs</code> (nếu chạy ngoài kho khoá học, bật trước Redis tạm cổng <code>21435</code> bằng lệnh Docker ở trên). Thử đổi <code>LIMIT</code> từ <code>6</code> thành <code>9</code> rồi chạy lại — xác nhận Pha 1 vẫn để lọt sạch, còn Pha 2 và Pha 3 Lua chỉ cho đúng <code>9</code> request chạm tới <code>bookings-service</code>.</li>
    <li><strong>Vặn nút đánh đổi độ chính xác vs độ trễ:</strong> Mở <code>chay/api-gateway-3-2-redis-cum/02-do-chinh-xac-vs-do-tre.mjs</code>, đổi <code>syncEveryMs</code> từ <code>35</code> xuống <code>10</code> rồi nâng lên <code>100</code>. Chạy lại và ghi ra bảng cách hai chỉ số <code>overshoot</code> và <code>redisOps</code> dịch chuyển ngược chiều nhau trong Kịch bản B (Remote / Cross-Region +8 ms RTT).</li>
    <li><strong>Diễn tập sập Redis thật:</strong> Chạy <code>node chay/api-gateway-3-2-redis-cum/03-redis-sap-fail-open-closed.mjs</code>. Sau đó thử sửa <code>failMode</code> của <code>/api/bookings</code> trong hàm <code>createResilientGateway</code> thành <code>&#39;fail-closed&#39;</code> rồi đối chiếu mảng mã trạng thái ở Pha 2 trước và sau khi sửa.</li>
    <li><strong>Thử thêm trên cụm Kong Docker (nếu máy đang bật Docker):</strong> Dựng cụm 2 node <code>kong:3.9</code> + <code>redis:7-alpine</code> bằng tệp Compose phía trên, chạy vòng lặp <code>curl</code> xen kẽ <code>:8000</code> và <code>:8010</code>, rồi chạy <code>docker compose stop redis</code> để thấy tận mắt <code>200</code> ở <code>/api/rooms</code> và <code>500</code> ở <code>/api/ai/ask</code>.</li>
  </ol>
  <p><strong>Đạt khi:</strong> Bạn ghi lại được số đo thật chứng minh (a) <code>redis-lua</code> chỉ cho đúng <code>LIMIT</code> lượt đi qua dưới 18 request song song trên 3 node, (b) rút ngắn <code>syncEveryMs</code> làm giảm <code>overshoot</code> nhưng tăng <code>redisOps</code> ở Demo 2, và (c) Pha 2 của Demo 3 trả <code>200</code> cho fail-open, <code>500</code> kèm <code>aiHits=0</code> cho fail-closed và <code>200/429</code> cho local fallback.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Centralized rate limiting (giới hạn lượt gọi tập trung)</span><span class="v">Lưu bộ đếm dùng chung trên một kho bên ngoài (như Redis) để mọi node gateway cùng thi hành một hạn mức thống nhất.</span></div>
  <div class="kv"><span class="k">Atomic Lua script (script Lua nguyên tử)</span><span class="v">Đoạn mã chạy liền mạch không bị chen ngang bên trong Redis, gộp tăng bộ đếm và đặt TTL thành đúng một vòng mạng không tranh chấp.</span></div>
  <div class="kv"><span class="k">Hot path RTT (độ trễ vòng mạng đường nóng)</span><span class="v">Thời gian đi-về của gói tin mạng cộng trực tiếp vào từng request của người dùng khi gateway phải chờ một kho ngoài như Redis.</span></div>
  <div class="kv"><span class="k">Async periodic sync (đồng bộ định kỳ bất đồng bộ)</span><span class="v">Đếm cục bộ trong RAM của từng node rồi gom phần tăng đẩy về Redis theo chu kỳ ngắn, đổi sai số vượt nhẹ lấy độ trễ gần 0 ms.</span></div>
  <div class="kv"><span class="k">Fail-open (mở cửa khi hỏng — <code>fault_tolerant: true</code>)</span><span class="v">Cho request đi qua bình thường khi kho đếm gặp sự cố, ưu tiên giữ hệ thống sống hơn là giữ chốt giới hạn.</span></div>
  <div class="kv"><span class="k">Fail-closed (đóng cửa khi hỏng — <code>fault_tolerant: false</code>)</span><span class="v">Từ chối request (trả HTTP 500 trên Kong) khi kho đếm hỏng, ưu tiên bảo vệ ví tiền và an toàn backend hơn độ sẵn sàng.</span></div>
  <div class="kv"><span class="k">Brownout / Gray failure (treo chậm / lỗi xám)</span><span class="v">Trạng thái dịch vụ phụ không chết hẳn mà phản hồi cực chậm hoặc nuốt gói tin — dễ làm kẹt sạch worker gateway nếu thiếu timeout ngắn và cầu dao.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Bộ đếm trong RAM (<code>policy: local</code>) làm hạn mức phình gấp <em>N</em> lần theo số node gateway; <code>policy: cluster</code> của Kong cần PostgreSQL và không chạy được ở chế độ DB-less — nên <code>policy: redis</code> là chuẩn mực cho cụm gateway DB-less nhiều node (chính xác hơn <code>local</code> nhiều, nhưng vì Kong OSS tăng đếm bằng timer nền nên chỉ gateway tự viết dùng Lua nguyên tử mới đảm bảo 0 overshoot tuyệt đối).</li>
  <li>Với bộ giới hạn dùng Redis tự viết, hãy gộp tăng đếm và đặt TTL trong một script Lua nguyên tử, đồng thời tránh lệch đồng hồ giữa các node gateway chia đôi khoá cửa sổ cố định bằng cách đồng bộ NTP và lấy mốc thời gian từ Redis (<code>TIME</code>) hoặc dùng TTL tương đối.</li>
  <li>Gọi Redis đồng bộ bằng Lua nguyên tử (Demo 1–2) trong cùng mạng LAN chỉ tốn dưới 1 ms với 0 overshoot; khi RTT khác region/DC hoặc tải lớn trên ít key nóng biến Redis thành nút thắt, cơ chế đệm cục bộ + đồng bộ định kỳ đưa độ trễ đường nóng về ~0 ms (và cắt mạnh số lệnh Redis cho các key nóng), đổi lại sai số vượt nhẹ trong giới hạn.</li>
  <li>Quyết định <code>fail-open</code> hay <code>fail-closed</code> (hoặc <code>local fallback</code>) <strong>theo từng route</strong>: giữ mở cửa cho route đọc công khai, đóng chặt cửa cho route AI tốn tiền và OTP nhạy cảm khi Redis sập.</li>
  <li>Redis treo chậm (brownout) nguy hiểm hơn Redis chết hẳn: luôn siết <code>redis_timeout</code> ngắn (50–200 ms), tắt hàng đợi lệnh ngoại tuyến và bọc bằng cầu dao ngắt mạch ngắn.</li>
  <li>Tiếp theo ở <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-3-3-quota-goi">Bài 3.3</a>: biến bộ đếm dùng chung trên Redis này thành các gói cước Free/Pro cho khách dùng API với bộ header <code>X-RateLimit-*</code> và <code>Retry-After</code> đầy đủ.</li>
</ul>

<a class="link-card" href="https://developer.konghq.com/plugins/rate-limiting/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức plugin Rate Limiting của Kong</span><span class="lc-sub">Tham chiếu đầy đủ các tham số policy (local, cluster, redis), fault_tolerant, redis_timeout và header trả về — nhớ đối chiếu khác biệt phiên bản với kong:3.9 OSS.</span></span>
</a>
<a class="link-card" href="https://developer.konghq.com/gateway/db-less-mode/" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">Kong DB-less &amp; Cấu hình khai báo</span><span class="lc-sub">Giải thích vì sao policy: cluster không dùng được khi KONG_DATABASE=off và cách nhiều node DB-less dùng chung một tệp kong.yml.</span></span>
</a>
<a class="link-card" href="https://datatracker.ietf.org/doc/html/rfc6585" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">RFC 6585 — Mã HTTP 429 Too Many Requests</span><span class="lc-sub">Đặc tả chính thức định nghĩa mã 429 và cách gateway báo thời điểm thử lại qua header Retry-After.</span></span>
</a>
<a class="link-card" href="https://engineering.fb.com/2021/10/05/networking-traffic/outage-details/" target="_blank" rel="noopener">
  <span class="lc-ico">🔥</span>
  <span class="lc-body"><span class="lc-title">Meta Engineering — Chi tiết sự cố ngày 04/10/2021</span><span class="lc-sub">Báo cáo sự cố chính thức cho thấy một lỗi ở tầng hạ tầng dùng chung có thể đánh sập đồng loạt mọi cửa vào khi thiếu chốt chặn.</span></span>
</a>
</div>
`,
    },
    {
      title: "3.3 — Quotas and plans for API customers|||3.3 — Hạn mức theo gói cho khách dùng API",
      slug: "api-gateway-3-3-quota-goi",
      type: "LESSON",
      isFreePreview: true,
      description: "Thiết kế gói Free/Pro/Enterprise ở tầng API Gateway với nhiều cửa sổ đồng thời và hạn mức theo trọng số, gửi đúng họ header RateLimit / X-RateLimit-*, trả 429 + Retry-After văn minh và chặn các đòn vượt gói.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 3 · Lesson 3.3 · Protecting the System: Rate Limiting &amp; Quotas</span>
<h2>Quotas and plans for API customers: Free/Pro tiers, X-RateLimit headers, and civilized 429 + Retry-After contracts</h2>
<p class="lead">In <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-3-1-thuat-toan">Lesson 3.1</a> and <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-3-2-redis-cum">Lesson 3.2</a>, you built a single shared rate limit across a cluster of gateway nodes. Real SaaS and API products, however, rarely treat every caller identically: a free-tier student, a paying Pro laboratory, and an Enterprise university campus all share the exact same backend endpoints, yet each deserves a different speed limit, a different daily budget, and crystal-clear feedback when they hit a ceiling. This lesson shows you how to model <strong>Free/Pro/Enterprise API plans</strong> at the gateway layer (combining short-term rate limits, long-term quotas, and cost-weighted credits), how to emit standard <strong><code>RateLimit-*</code> and <code>X-RateLimit-*</code> headers</strong> without tripping over browser CORS, and how to design <strong><code>429 Too Many Requests</code> + <code>Retry-After</code></strong> so legitimate clients back off politely while bad actors cannot farm or spoof their way past your tiers.</p>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/api-design/learn?lessonSlug=api-5-3-rate-limit">API Design 5.3 (Rate limiting and quotas: token bucket, RateLimit headers, proxy trap)</a> and <a href="/courses/api-design/learn?lessonSlug=api-5-2-retry">API Design 5.2 (Retries, backoff and timeouts)</a>: you already saw how an Express application emits IETF draft <code>RateLimit</code> headers and how a client retries transient failures using exponential backoff with full jitter. We will not repeat Express middleware or client retry basics here — instead, this lesson goes deep into <strong>the API Gateway productization layer</strong>: multi-window plan enforcement per Consumer (short burst + daily quota), hot tier upgrades mid-cycle, cost-weighted quotas with Kong&#39;s <code>response-ratelimiting</code>, distinguishing short-window <code>429</code> from daily quota exhaustion, CORS header exposure, and defending Free/Pro plans against key farming and header spoofing.</p></div>

<h3>Rate Limit vs. Quota vs. Weighted Credits — two turnstiles serving two different bosses</h3>
<p>Picture our multi-company office building again — or even closer to everyday life, a <strong>mobile 4G data plan</strong>. Your carrier enforces <em>two</em> separate limits on the same SIM card: (1) a <strong>bandwidth speed cap</strong> (say 50 Mbps) so one subscriber cannot jam the cell tower for everyone else on the block; and (2) a <strong>monthly data quota</strong> (say 5 GB/month on a basic plan vs. 100 GB/month on a premium plan) so the carrier can price plans fairly and sell upgrades when you run out.</p>
<p>In an API Gateway, those two mechanisms have completely different jobs — and mixing them up breaks both your infrastructure and your business model:</p>
<table>
  <thead>
    <tr><th>Dimension</th><th>Short-term Rate Limit (Burst / Speed)</th><th>Long-term Quota (Plan Budget)</th><th>Weighted / Cost-based Quota</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Primary boss</strong></td><td>Infrastructure &amp; SRE (protect CPU, DB connections, upstream pools)</td><td>Product &amp; Finance (tier differentiation: Free vs. Pro vs. Enterprise)</td><td>FinOps &amp; AI/Compute cost control (charge heavy calls more than light reads)</td></tr>
    <tr><td><strong>Typical window</strong></td><td><code>second</code> or <code>minute</code> (e.g., 10 req/s or 60 req/min)</td><td><code>day</code> or <code>month</code> (e.g., 500 req/day on Free, 50,000 req/day on Pro)</td><td><code>day</code> or <code>month</code> measured in <em>credits</em> or <em>tokens</em></td></tr>
    <tr><td><strong>What happens on hit</strong></td><td>Temporary <code>429</code> with short <code>Retry-After</code> (1–60 s); client should wait and retry</td><td>Hard <code>429</code> with long <code>Retry-After</code> (hours/days); client must STOP retrying and prompt upgrade</td><td><code>429</code> once credit budget hits 0; protects expensive endpoints like LLM or PDF export</td></tr>
    <tr><td><strong>Kong 3.9 OSS tool</strong></td><td><code>rate-limiting</code> plugin (<code>second</code>, <code>minute</code>)</td><td><code>rate-limiting</code> plugin (<code>hour</code>, <code>day</code>, <code>month</code>) on each <code>consumer</code></td><td><code>response-ratelimiting</code> plugin (backend reports cost via <code>X-Kong-Limit</code>)</td></tr>
  </tbody>
</table>

<p><strong>Why you almost always need BOTH windows together on every plan:</strong> Suppose you sell a Pro plan with <code>10,000 requests/day</code> and forget to add a short-term per-minute limit. A buggy student script inside a <code>while (true)</code> loop can fire all 10,000 requests inside 3 seconds — technically staying within their daily quota while crashing your Spring Boot booking database! Conversely, if you only configure <code>5 requests/minute</code> with no daily quota, a free-tier scraper running steadily 24 hours a day pulls <code>5 × 60 × 24 = 7,200 requests/day</code> for free, leaving zero reason to ever upgrade to Pro. Stacking <strong>both</strong> windows (<code>short</code> + <code>day</code>) in a single atomic check protects both the servers and the business.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Identify Consumer</span><span class="lz-d"><code>key-auth</code> (Lesson 2.1) verifies <code>X-API-Key</code> and resolves the trusted Consumer (<code>free-student</code> or <code>pro-lab</code>) — never trusting any plan header sent by the client.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Load Plan Policy</span><span class="lz-d">Gateway selects the consumer&#39;s plan limits: Free (<code>3/2s</code> &amp; <code>5/day</code>) vs. Pro (<code>10/2s</code> &amp; <code>50/day</code>) — or falls back to a strict safe default if unconfigured.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Atomic Multi-Window Check</span><span class="lz-d">One Redis Lua script checks <strong>both</strong> windows before incrementing. If either window is full, neither counter is incremented so rejected 429 calls never burn daily quota.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Emit Headers &amp; Route or Reject</span><span class="lz-d">Allowed calls forward to upstream with <code>RateLimit-*</code> and <code>X-RateLimit-*</code> headers; blocked calls return <code>429</code> + exact <code>Retry-After</code> (plus an optional custom <code>error_code</code> if added via a custom gateway or Kong <code>post-function</code>).</span></div>
</div>

<h4>Modeling Free / Pro / Enterprise in <code>kong:3.9</code> OSS (and the honest OSS vs. Enterprise line)</h4>
<p>In <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-2-1-key-auth">Lesson 2.1</a> you separated <strong>Consumer</strong> (who is calling) from <strong>API Key</strong> (the credential). That separation pays off massively right here: when a customer rotates their API key or has two keys active during rotation, their quota stays attached to the <strong>Consumer</strong> (<code>limit_by: consumer</code>), so rotating keys does not reset their daily budget!</p>
<p>Kong applies plugins using a strict <strong>plugin precedence</strong> hierarchy (most specific wins): a <code>rate-limiting</code> plugin attached to <code>Consumer + Route</code> overrides one on <code>Consumer + Service</code>, which overrides <code>Consumer</code>, which overrides <code>Route</code>, which overrides <code>Service</code>, which overrides <code>Global</code>. That gives you a clean pattern on <code>kong:3.9</code> OSS:</p>
<ol>
  <li>Attach a <strong>conservative default <code>rate-limiting</code> plugin</strong> at the <strong>Global, Service, or Route</strong> scope (a Consumer-scoped plugin still overrides all three — in <code>kong.yml</code> below we attach it Globally) as a safety net so no new Consumer ever enters uncapped.</li>
  <li>Attach a <strong>consumer-scoped <code>rate-limiting</code> plugin</strong> onto each Pro or Enterprise Consumer with higher <code>minute</code> and <code>day</code> limits to override the default cleanly.</li>
  <li>Attach <strong><code>response-ratelimiting</code></strong> (included in <code>kong:3.9</code> OSS!) on routes where cost varies wildly per request (such as AI chat or heavy report exports) so the backend reports exact credit consumption in an upstream header (<code>X-Kong-Limit: credits=4</code>) and Kong strips that internal header before replying to the client.</li>
</ol>
<p><strong>Honest boundary between <code>kong:3.9</code> OSS and Kong Enterprise:</strong> A <strong>Consumer</strong> represents one individual API customer or application (e.g., <code>pro-lab-1</code>), whereas a <strong>Consumer Group</strong> is a named group of consumers that share one reusable policy (e.g., a <code>pro-tier</code> group holding 2,000 Pro labs so editing one ceiling updates all 2,000 at once). In <code>kong:3.9</code> OSS, you attach <code>rate-limiting</code> per Consumer (smooth for dozens of partners, or hundreds when you generate <code>kong.yml</code> from a plan table via a GitOps build script — see <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-1-3-khai-bao">Lesson 1.3</a>). Applying a shared rate limit directly to a Consumer Group requires Kong Enterprise&#39;s paid <code>rate-limiting-advanced</code> plugin, which <strong>cannot run on <code>kong:3.9</code> OSS</strong>. Managed gateways like AWS API Gateway solve this with built-in <strong>Usage Plans</strong> (covered in <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-7-2-cloud">Lesson 7.2</a>).</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k"><code>kong:3.9</code> OSS (<code>rate-limiting</code>)</span><span class="lz-v"><code>Consumer A</code> → own <code>rate-limiting</code> plugin · <code>Consumer B</code> → own <code>rate-limiting</code> plugin (generate repetitive blocks in GitOps CI from a plan table).</span></div>
  <div class="lz-layer"><span class="lz-k">Kong Enterprise only (<code>rate-limiting-advanced</code> — NOT in <code>kong:3.9</code> OSS)</span><span class="lz-v"><code>Consumer A, B, … (2,000 consumers)</code> → <strong>Consumer Group &quot;pro-tier&quot;</strong> → 1 shared <code>rate-limiting-advanced</code> policy.</span></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — burning a customer&#39;s daily quota on requests that were already rejected by the short-window rate limit.</strong> Imagine a Free customer with <code>3 req/min</code> and <code>5 req/day</code> who accidentally sends 6 requests in one second. If your code runs <code>INCR dayKey</code> before checking <code>shortKey</code> (or runs two independent middlewares in the wrong order), requests #4, #5, and #6 all fail with <code>429</code> <em>and still increment the daily counter</em> — silently wiping out the customer&#39;s entire daily allowance even though they only got 3 successful responses! Always verify ALL windows inside one atomic check before incrementing any counter.</p></div>

<h4>What happens when a customer upgrades from Free to Pro mid-day?</h4>
<p>Picture a real SaaS moment during your team project demo or a startup launch: a Free customer hits <code>5/5</code> requests at 10:00 AM, sees your &quot;Daily quota reached — upgrade to Pro&quot; banner, pays with Stripe/VNPay (you will study payment webhooks in detail in <a href="/courses/online-payments">Online Payments</a>), and refreshes the page 15 seconds later. <strong>What if they still see <code>429</code> until midnight?</strong> They will request a refund immediately!</p>
<p>Notice how clean Redis Fixed-Window counters make <strong>hot tier upgrades</strong>: Redis stores only the <em>usage count</em> (<code>gw:quota:day:free-student:2026-12-27 = 5</code>), NOT the plan limit. The moment your webhook updates the Consumer&#39;s plan in the gateway config from <code>free</code> (limit <code>5</code>) to <code>pro</code> (limit <code>50</code>), request #6 checks <code>5 &lt; 50</code> and succeeds immediately with <code>44</code> daily calls remaining — preserving exact usage history with zero waiting! (Demo 1 Phase 3 proves this live.)</p>

<h3><code>X-RateLimit-*</code> and <code>RateLimit-*</code> headers — giving clients a dashboard on every response</h3>
<p>Rate limiting without response headers is like putting a speed limit on a highway with no speed-limit signs and no speedometer inside the car: drivers only learn the rule when they get a ticket (<code>429</code>). Well-behaved SDKs, mobile apps, and background workers read rate-limit headers on <em>every <code>200</code> response</em> so they can slow down smoothly when remaining quota approaches zero.</p>
<p>On <code>kong:3.9</code> OSS, the <code>rate-limiting</code> plugin sends <strong>two complementary header families</strong> by default (unless disabled via <code>hide_client_headers: true</code>):</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Family 1: Summary headers (<code>RateLimit-*</code>)</span><span class="lz-v"><code>RateLimit-Limit</code>, <code>RateLimit-Remaining</code>, <code>RateLimit-Reset</code> (seconds until reset). Always reflects the <strong>tightest / most restrictive active window</strong> — so when Free has <code>2/3</code> left in the short window but only <code>1/5</code> left for the whole day, <code>RateLimit-*</code> switches to the daily window automatically!</span></div>
  <div class="lz-layer"><span class="lz-k">Family 2: Per-window headers (<code>X-RateLimit-*</code>)</span><span class="lz-v"><code>X-RateLimit-Limit-Minute</code>, <code>X-RateLimit-Remaining-Minute</code>, <code>X-RateLimit-Limit-Day</code>, <code>X-RateLimit-Remaining-Day</code> (pattern <code>X-RateLimit-Limit-&lt;Unit&gt;</code> and <code>X-RateLimit-Remaining-&lt;Unit&gt;</code>). Lets a dashboard display <em>both</em> speed headroom and daily quota progress bars side by side.</span></div>
  <div class="lz-layer"><span class="lz-k">Family 3: Backoff header on <code>429</code></span><span class="lz-v"><code>Retry-After</code> (RFC 6585 / HTTP standard): tells the client exactly how many seconds to wait before trying again.</span></div>
</div>

<h4>When to expose headers vs. when to set <code>hide_client_headers: true</code></h4>
<ul>
  <li><strong>Keep headers visible (<code>hide_client_headers: false</code>, default)</strong> on developer APIs, B2B partner APIs, and paid SaaS endpoints: your customers&#39; SDKs and background job queues (see <a href="/courses/background-jobs/learn?lessonSlug=job-5-2-rate-limit">Background Jobs 5.2</a>) rely on <code>RateLimit-Remaining</code> and <code>Retry-After</code> to pace calls cleanly without tripping <code>429</code> alarms.</li>
  <li><strong>Hide headers (<code>hide_client_headers: true</code>)</strong> on unauthenticated security-sensitive endpoints such as <code>POST /api/auth/login</code>, password reset, or OTP verification: revealing <code>X-RateLimit-Remaining-Minute: 2</code> helps a credential-stuffing script calibrate its exact attack speed just below your detection threshold (we cover bot and login defenses in <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-3-4-kich-thuoc-bot">Lesson 3.4</a>).</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap — forgetting <code>Access-Control-Expose-Headers</code> when a browser SPA reads <code>X-RateLimit-*</code> or <code>Retry-After</code>.</strong> By default, the browser&#39;s Fetch API only lets JavaScript read CORS-safelisted response headers (like <code>Content-Type</code>). Even when you see <code>Retry-After: 45</code> and <code>X-RateLimit-Remaining-Day: 0</code> right there in Chrome DevTools&#39; Network tab, calling <code>res.headers.get(&#39;retry-after&#39;)</code> in your React or Next.js frontend returns <code>null</code>! To fix this at the gateway (see <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-4-3-cors-nen">Lesson 4.3 on CORS</a>), configure Kong&#39;s <code>cors</code> plugin with <code>exposed_headers</code> listing every rate-limit header your UI needs.</p></div>

<h3><code>429 Too Many Requests</code> and <code>Retry-After</code> — separating &quot;slow down&quot; from &quot;upgrade your plan&quot;</h3>
<p>HTTP status <code>429 Too Many Requests</code> was standardized in <strong>RFC 6585 (April 2012)</strong> together with guidance to include a <code>Retry-After</code> header (review the full production HTTP status map in <a href="/courses/log-tu-a-den-z/learn?lessonSlug=log-10-1-ma-trang-thai">Logs A–Z 10.1</a>). Under HTTP semantics, <code>Retry-After</code> accepts either a non-negative integer number of seconds (<code>Retry-After: 42</code> — simplest and immune to clock skew between client and server) or an HTTP-date timestamp (<code>Retry-After: Mon, 28 Dec 2026 00:00:00 GMT</code>).</p>
<p><strong>The subtle multi-window trap that breaks almost every naive client:</strong> Both a short-term burst limit and a daily plan quota legitimately return <code>429 Too Many Requests</code> — yet the client MUST react in two completely opposite ways:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Case A</span><span class="lz-t">Burst <code>429</code> (<code>Retry-After: 2</code>)</span><span class="lz-d">Short window full, daily quota still available. Client sleeps <code>Retry-After + positive jitter</code> (never less than <code>Retry-After</code>!) and retries automatically.</span></div>
  <div class="lz-step"><span class="lz-k">Case B</span><span class="lz-t">Daily Quota <code>429</code> (<code>Retry-After: 23054</code>)</span><span class="lz-d">Daily budget exhausted until <code>00:00 UTC</code> (<code>07:00 AM</code> Vietnam time, UTC+7). <code>Retry-After &gt; maxRetryWaitSec</code> (e.g., 10–60 s) or <code>X-RateLimit-Remaining-Day: 0</code> ⇒ client <strong>aborts immediately</strong>, skips retries, and renders an upgrade prompt!</span></div>
  <div class="lz-step"><span class="lz-k">Never do this</span><span class="lz-t">Blind Retry Loop</span><span class="lz-d">Ignoring <code>Retry-After</code> and retrying 5 times against an exhausted daily quota generates 5x useless gateway load and still fails 100% of the time.</span></div>
  <div class="lz-step"><span class="lz-k">Never do this</span><span class="lz-t">Synchronized Wakeup</span><span class="lz-d">500 clients all receiving <code>Retry-After: 5</code> on a fixed minute boundary wake up at the exact same millisecond unless each adds <strong>positive jitter</strong> (<code>+ random(0..500ms)</code>).</span></div>
</div>

<p><strong>Two crucial real-world details before you write client code:</strong></p>
<ul>
  <li><strong>UTC calendar windows vs. Vietnam local time:</strong> Kong 3.9 OSS&#39;s <code>rate-limiting</code> plugin uses <strong>fixed calendar/clock windows in UTC</strong> (aligned to the start of the UTC minute, hour, day at <code>00:00 UTC</code>, or month — NOT a rolling 24-hour window; sliding windows belong to paid <code>rate-limiting-advanced</code>, and you should verify window behavior in the official plugin docs if running a newer Kong release). Because <code>00:00 UTC</code> equals <strong>07:00 AM Vietnam time (UTC+7)</strong>, a student testing at 06:59 AM still sits in yesterday&#39;s UTC bucket and can hit a &quot;daily quota exhausted&quot; <code>429</code> right before 7:00 AM! Never hardcode &quot;resets at local midnight&quot; in your UI — always calculate wait time or reset timestamps directly from the server&#39;s <code>Retry-After</code> (or <code>RateLimit-Reset</code>) header.</li>
  <li><strong>Real Kong OSS JSON body vs. custom <code>error_code</code>:</strong> Out of the box, Kong 3.9 OSS&#39;s <code>rate-limiting</code> plugin returns the exact same fixed JSON body <code>{&quot;message&quot;:&quot;API rate limit exceeded&quot;}</code> for <em>every</em> window — it does NOT emit custom fields like <code>RATE_LIMIT_BURST_EXCEEDED</code> or <code>DAILY_QUOTA_EXCEEDED</code> (those structured <code>error_code</code> strings exist only in our Node mini-gateway in Demos 1–2, not in <code>kong.yml</code>). Against real Kong OSS, clients distinguish a short burst <code>429</code> from daily quota exhaustion using the <strong>magnitude of <code>Retry-After</code></strong> and <strong><code>X-RateLimit-Remaining-Day: 0</code></strong>. If you want custom <code>error_code</code> JSON directly from Kong OSS, you must add a <code>post-function</code> plugin or wrap Kong with an outer/BFF layer (not executed in this lesson).</li>
</ul>

<h4>Why <code>429</code> — and when should you return <code>403</code>, <code>402</code>, or <code>503</code> instead?</h4>
<table>
  <thead>
    <tr><th>HTTP Status</th><th>Exact meaning in a tiered API Gateway</th><th>Should client auto-retry?</th></tr>
  </thead>
  <tbody>
    <tr><td><strong><code>429 Too Many Requests</code></strong></td><td>Caller exceeded their speed limit OR their plan quota (disambiguate via <code>Retry-After</code> magnitude + <code>X-RateLimit-Remaining-Day: 0</code>, plus optional custom JSON <code>error_code</code> if added by a custom gateway or <code>post-function</code>).</td><td>Only if <code>Retry-After</code> is short (within client&#39;s wait budget).</td></tr>
    <tr><td><strong><code>403 Forbidden</code></strong></td><td>Caller&#39;s plan does NOT include this feature at all (e.g., Free consumer calling an Enterprise-only endpoint — enforced by ACL in <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-2-4-acl-mtls">Lesson 2.4</a>).</td><td>No — waiting will never grant permission.</td></tr>
    <tr><td><strong><code>402 Payment Required</code></strong></td><td>Reserved in HTTP; occasionally used by some billing APIs for overdue invoices or zero prepaid wallet balance, though most public gateways stick to <code>429</code> or <code>403</code> for wider SDK compatibility.</td><td>No — requires billing action.</td></tr>
    <tr><td><strong><code>503 Service Unavailable</code></strong></td><td>The backend or gateway itself is overloaded or under maintenance (not the caller&#39;s fault). May also include <code>Retry-After</code>.</td><td>Yes, with capped exponential backoff + jitter.</td></tr>
  </tbody>
</table>

<div class="pitfall co-tieu-de"><p><strong>Trap — applying &quot;full jitter&quot; that shrinks wait time <em>below</em> <code>Retry-After</code>.</strong> Standard exponential backoff often picks <code>random(0, delay)</code>. If you mistakenly apply that formula to <code>Retry-After: 10</code>, half your clients wake up at 2–5 seconds while the gateway window is still locked, slam straight into another <code>429</code>, and waste retries. With <code>Retry-After</code>, always use <strong>positive jitter</strong>: <code>waitMs = retryAfterSec * 1000 + random(0, jitterCapMs)</code> — guaranteed to arrive <em>after</em> the window reopens while still spreading the crowd out.</p></div>

<h3>Hands-on step-by-step: running Free/Pro multi-window quotas, weighted credits, and attack defenses</h3>
<p>All three demos below run live on your machine with Node.js (<code>node:http</code> + <code>fetch</code>) and a real Redis server (in Demo 1). Every output block is copied verbatim from executing these exact scripts on the authoring machine (macOS arm64, Node v22.23.3, Redis 8.2.2 — wall-clock <code>reset</code> seconds and random jitter milliseconds will vary on your machine; single live runs).</p>

<p><strong>Running Demo 1 on your own machine (without the course&#39;s internal <code>cong-cu/redis-tam.mjs</code> helper):</strong> Demos 2 and 3 use only Node&#39;s built-in <code>node:http</code> and <code>fetch</code> (zero npm installs). Demo 1 needs <code>ioredis</code> and a local Redis server. The script supports an optional <code>REDIS_URL</code> environment variable: when <code>REDIS_URL</code> is set, it connects straight to your Redis and never imports <code>../../cong-cu/redis-tam.mjs</code> (nor calls <code>redisProc.tat()</code> in <code>finally</code>):</p>

<pre><code class="language-bash"><span class="tok-comment"># 1. In your own folder, install ioredis (needed only for Demo 1)</span>
mkdir -p demo-quota &amp;&amp; cd demo-quota &amp;&amp; npm init -y &amp;&amp; npm i ioredis

<span class="tok-comment"># 2. Start a disposable Redis container on port 21420 (in another terminal)</span>
docker run --rm -p 127.0.0.1:21420:6379 redis:7-alpine redis-server --save &quot;&quot; --appendonly no

<span class="tok-comment"># 3. Run Demo 1 pointing directly to your local Redis (skips batRedisTam completely)</span>
REDIS_URL=redis://127.0.0.1:21420 node 01-goi-free-pro-multi-window.mjs</code></pre>

<p><em>(If you prefer a completely standalone copy with no helper branch at all, just replace the <code>if (REDIS_URL) ... else ...</code> block with <code>redis = new Redis(&#39;redis://127.0.0.1:21420&#39;, { lazyConnect: true, enableOfflineQueue: false });</code> and omit <code>redisProc</code> and <code>if (redisProc) await redisProc.tat();</code>.)</em></p>

<h4>Demo 1 — Free vs. Pro Multi-Window Quota on Real Redis + Hot Upgrade Mid-Day</h4>
<p><code>chay/api-gateway-3-3-quota-goi/01-goi-free-pro-multi-window.mjs</code> runs a real Redis instance (<code>:21420</code>), a mini gateway (<code>:21421</code>), and an upstream <code>rooms-service</code> (<code>:21422</code>). Notice the verbatim atomic Lua script that checks <strong>both</strong> the short window (2 seconds for fast testing) and the daily window before incrementing either counter:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Excerpt from chay/api-gateway-3-3-quota-goi/01-goi-free-pro-multi-window.mjs</span>
const LUA_MULTI_WINDOW = [
  &quot;local shortKey, dayKey = KEYS[1], KEYS[2]&quot;,
  &quot;local shortLimit, dayLimit = tonumber(ARGV[1]), tonumber(ARGV[2])&quot;,
  &quot;local shortTtl, dayTtl = tonumber(ARGV[3]), tonumber(ARGV[4])&quot;,
  &quot;local sCur = tonumber(redis.call(&#39;GET&#39;, shortKey) or &#39;0&#39;)&quot;,
  &quot;local dCur = tonumber(redis.call(&#39;GET&#39;, dayKey) or &#39;0&#39;)&quot;,
  &quot;if dCur &gt;= dayLimit then&quot;,
  &quot;  local dRemTtl = redis.call(&#39;TTL&#39;, dayKey)&quot;,
  &quot;  if dRemTtl &lt; 1 then dRemTtl = dayTtl end&quot;,
  &quot;  local sRemTtl = redis.call(&#39;TTL&#39;, shortKey)&quot;,
  &quot;  if sRemTtl &lt; 1 then sRemTtl = shortTtl end&quot;,
  &quot;  return { 0, &#39;day&#39;, sCur, dCur, sRemTtl, dRemTtl }&quot;,
  &quot;end&quot;,
  &quot;if sCur &gt;= shortLimit then&quot;,
  &quot;  local sRemTtl = redis.call(&#39;TTL&#39;, shortKey)&quot;,
  &quot;  if sRemTtl &lt; 1 then sRemTtl = shortTtl end&quot;,
  &quot;  local dRemTtl = redis.call(&#39;TTL&#39;, dayKey)&quot;,
  &quot;  if dRemTtl &lt; 1 then dRemTtl = dayTtl end&quot;,
  &quot;  return { 0, &#39;short&#39;, sCur, dCur, sRemTtl, dRemTtl }&quot;,
  &quot;end&quot;,
  &quot;sCur = redis.call(&#39;INCR&#39;, shortKey)&quot;,
  &quot;if sCur == 1 then redis.call(&#39;EXPIRE&#39;, shortKey, shortTtl) end&quot;,
  &quot;dCur = redis.call(&#39;INCR&#39;, dayKey)&quot;,
  &quot;if dCur == 1 then redis.call(&#39;EXPIRE&#39;, dayKey, dayTtl) end&quot;,
  &quot;local sRemTtl = redis.call(&#39;TTL&#39;, shortKey)&quot;,
  &quot;if sRemTtl &lt; 1 then sRemTtl = shortTtl end&quot;,
  &quot;local dRemTtl = redis.call(&#39;TTL&#39;, dayKey)&quot;,
  &quot;if dRemTtl &lt; 1 then dRemTtl = dayTtl end&quot;,
  &quot;return { 1, &#39;ok&#39;, sCur, dCur, sRemTtl, dRemTtl }&quot;,
].join(&quot;&#92;n&quot;);</code></pre>

<p>Run Demo 1 (authoring machine: macOS arm64, Node v22.23.3, Redis 8.2.2):</p>

<pre><code class="language-bash">node chay/api-gateway-3-3-quota-goi/01-goi-free-pro-multi-window.mjs</code></pre>

<div class="out">=== PHASE 1: FREE (3/2s, 5/day) vs PRO (10/2s, 50/day) in the SAME short window ===
free#1 -&gt; HTTP 200 | plan=free | RL=2/3(reset=2s) | win=2/3 | day=4/5 | upstreamHit=1
free#2 -&gt; HTTP 200 | plan=free | RL=1/3(reset=2s) | win=1/3 | day=3/5 | upstreamHit=2
free#3 -&gt; HTTP 200 | plan=free | RL=0/3(reset=2s) | win=0/3 | day=2/5 | upstreamHit=3
free#4 -&gt; HTTP 429 | plan=free | RL=0/3(reset=2s) | win=0/3 | day=2/5 | Retry-After=2s code=RATE_LIMIT_BURST_EXCEEDED
pro#1  -&gt; HTTP 200 | plan=pro | RL=9/10(reset=2s) | win=9/10 | day=49/50 | upstreamHit=4
pro#2  -&gt; HTTP 200 | plan=pro | RL=8/10(reset=2s) | win=8/10 | day=48/50 | upstreamHit=5
pro#3  -&gt; HTTP 200 | plan=pro | RL=7/10(reset=2s) | win=7/10 | day=47/50 | upstreamHit=6
pro#4  -&gt; HTTP 200 | plan=pro | RL=6/10(reset=2s) | win=6/10 | day=46/50 | upstreamHit=7

=== PHASE 2: WAIT FOR NEXT SHORT WINDOW -&gt; FREE HITS DAILY QUOTA (5/day) ===
free#5 -&gt; HTTP 200 | plan=free | RL=1/5(reset=23054s) | win=2/3 | day=1/5 | upstreamHit=8
free#6 -&gt; HTTP 200 | plan=free | RL=0/5(reset=23054s) | win=1/3 | day=0/5 | upstreamHit=9
free#7 -&gt; HTTP 429 | plan=free | RL=0/5(reset=23054s) | win=1/3 | day=0/5 | Retry-After=23054s code=DAILY_QUOTA_EXCEEDED

=== PHASE 3: HOT UPGRADE free-student (free -&gt; pro) MID-DAY ===
free-&gt;pro#8 -&gt; HTTP 200 | plan=pro | RL=7/10(reset=2s) | win=7/10 | day=44/50 | upstreamHit=10
free-&gt;pro#9 -&gt; HTTP 200 | plan=pro | RL=6/10(reset=2s) | win=6/10 | day=43/50 | upstreamHit=11
total upstream hits on rooms-service: 11 (blocked 429s never reached backend)</div>

<p>Read every single shift in that output carefully:</p>
<ul>
  <li><strong>Phase 1:</strong> On <code>free#4</code>, the gateway rejects with <code>429</code> and <code>Retry-After=2s</code> (<code>RATE_LIMIT_BURST_EXCEEDED</code>) — and look at <code>day=2/5</code>: it stayed untouched at <code>2/5</code> because our Lua script did not burn daily quota on a rejected burst call! Meanwhile <code>pro#1..#4</code> cruise smoothly through their own <code>10/2s</code> and <code>50/day</code> counters.</li>
  <li><strong>Phase 2:</strong> Two seconds later the short window resets, so <code>free#5</code> and <code>free#6</code> pass — and look at <code>RL=1/5(reset=23054s)</code>! Because daily remaining (<code>1</code>) is now tighter than short-window remaining (<code>2</code>), the summary <code>RateLimit-*</code> headers automatically switch to report the daily ceiling (seconds left until <code>00:00 UTC</code> = <code>07:00 AM</code> Vietnam time). On <code>free#7</code>, even though <code>win=1/3</code> still has room, the daily cap blocks with <code>Retry-After=23054s</code> and <code>DAILY_QUOTA_EXCEEDED</code>.</li>
  <li><strong>Phase 3:</strong> The instant <code>free-student</code> upgrades to <code>pro</code>, <code>free-&gt;pro#8</code> passes immediately with <code>day=44/50</code> (preserving the 5 calls already consumed today plus call #8 = 6 used out of 50), and <code>rooms-service</code> only ever saw <code>11</code> hits — zero blocked requests touched the backend!</li>
</ul>

<h4>Demo 2 — Cost-Weighted Credits (<code>response-ratelimiting</code> Pattern) &amp; Smart <code>429</code> Client</h4>
<p><code>chay/api-gateway-3-3-quota-goi/02-weighted-quota-va-client-429.mjs</code> runs two backends behind gateway <code>:21424</code>: <code>rooms-service (:21425)</code> reports <code>X-Kong-Limit: credits=1</code>, while <code>ai-service (:21426)</code> reports <code>X-Kong-Limit: credits=4</code>. Phase 2 then pits a Smart Client (respecting <code>Retry-After</code> with positive jitter and a 10-second abort cap) against a Blind Client:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Excerpt from chay/api-gateway-3-3-quota-goi/02-weighted-quota-va-client-429.mjs</span>
const retryAfterSec = Number(res.headers.get(&#39;retry-after&#39;) || &#39;1&#39;);
const body = await res.json();
if (retryAfterSec &gt; maxRetryWaitSec) {
  return {
    status: 429,
    attempts,
    stoppedReason: &#39;aborted-immediately (Retry-After=&#39; + retryAfterSec + &#39;s &gt; cap &#39; + maxRetryWaitSec + &#39;s, code=&#39; + body.error_code + &#39;)&#39;,
  };
}
<span class="tok-comment">// Positive jitter: NEVER sleep less than Retry-After!</span>
const jitterMs = Math.floor(Math.random() * 250);
const waitMs = retryAfterSec * 1000 + jitterMs;
await sleep(waitMs);</code></pre>

<p>Run Demo 2 (authoring machine: macOS arm64, Node v22.23.3):</p>

<pre><code class="language-bash">node chay/api-gateway-3-3-quota-goi/02-weighted-quota-va-client-429.mjs</code></pre>

<div class="out">=== PHASE 1: WEIGHTED / COST-BASED QUOTA (Kong response-ratelimiting pattern, budget=6 credits/day) ===
#1 GET /api/rooms   -&gt; HTTP 200 | cost=1 | creditsRem=5/6 | aiBackendCalls=0
#2 POST /api/ai/ask -&gt; HTTP 200 | cost=4 | creditsRem=1/6 | aiBackendCalls=1
#3 POST /api/ai/ask -&gt; HTTP 200 | cost=4 | creditsRem=0/6 | aiBackendCalls=2
#4 POST /api/ai/ask -&gt; HTTP 429 | cost=- | creditsRem=0/6 | code=CREDIT_QUOTA_EXCEEDED Retry-After=23054s
#5 GET /api/rooms   -&gt; HTTP 429 | cost=- | creditsRem=0/6 | code=CREDIT_QUOTA_EXCEEDED Retry-After=23054s

=== PHASE 2: SMART CLIENT (reads Retry-After + maxWait cap) vs BLIND RETRY ===
  [smart-client] attempt#1 got 429 (RATE_LIMIT_BURST_EXCEEDED), Retry-After=2s -&gt; sleeping 2071ms (positive jitter)
2A. Short-window 429 -&gt; status=200 | attempts=2 | outcome=success
2B. Daily-quota 429  -&gt; status=429 | attempts=1 | outcome=aborted-immediately (Retry-After=28800s &gt; cap 10s, code=DAILY_QUOTA_EXCEEDED)
2C. Blind client on daily-quota 429 -&gt; wasted 4/4 useless 429 calls (creates retry storm!)</div>

<p>Notice two practical engineering details proved right in that output:</p>
<ul>
  <li><strong>The post-response nuance of <code>response-ratelimiting</code> (Phase 1, call #3):</strong> Before call #3 arrived, the consumer had <code>1/6</code> credit left — which is still <code>&gt; 0</code>! Because the gateway cannot know in advance that this AI prompt will cost 4 credits until <code>ai-service</code> replies with <code>X-Kong-Limit: credits=4</code>, call #3 executes and pushes usage to <code>9/6</code> (a bounded 1-call overshoot), then calls #4 and #5 are cut off cold at the door with <code>429</code> and <code>Retry-After=23054s</code> (the exact seconds remaining until <code>00:00 UTC</code>, consistent with Demo 1) while <code>aiBackendCalls</code> freezes at <code>2</code>. If you need <em>zero</em> overshoot on ultra-expensive calls, combine a pre-check minimum balance or per-route fixed weight before forwarding.</li>
  <li><strong>Smart Client vs. Blind Client (Phase 2):</strong> On short-window <code>429</code> (<code>2A</code>), the smart client waits <code>2071 ms</code> (<code>2000 ms</code> + <code>71 ms</code> positive jitter) and succeeds on attempt #2. On daily-quota <code>429</code> (<code>2B</code>), it sees <code>Retry-After=28800s &gt; 10s</code> and stops immediately after <code>1</code> call instead of hammering the gateway with <code>4/4</code> wasted retries like the blind client (<code>2C</code>).</li>
</ul>

<h4>Demo 3 — Attacker Perspective (on <code>127.0.0.1</code>): Free-Tier Key Farming, Header Spoofing &amp; Missing CORS Expose</h4>
<p><code>chay/api-gateway-3-3-quota-goi/03-attack-quota-bypass-va-phong-thu.mjs</code> compares a vulnerable gateway (<code>:21427</code>) against a hardened gateway (<code>:21428</code>) under three real-world failures (all strictly against <code>127.0.0.1</code>). Note on Check 3: Node&#39;s <code>fetch</code> does not enforce browser CORS restrictions and can always read raw headers, so Check 3 verifies whether <code>Access-Control-Expose-Headers</code> is present and whether <code>safeGateway</code> actually emits all 6 exposed rate-limit headers (<code>6/6</code>); the <code>res.headers.get(&#39;retry-after&#39;) === null</code> restriction is enforced by browsers and can be tested directly with <code>fetch()</code> in Chrome DevTools from a cross-origin page:</p>

<pre><code class="language-bash">node chay/api-gateway-3-3-quota-goi/03-attack-quota-bypass-va-phong-thu.mjs</code></pre>

<div class="out">=== ATTACK 1: FREE-TIER KEY FARMING (5 free keys x 3 calls = 15 calls from 1 IP) ===
vulnGateway (consumer-only)      -&gt; allowed=15/15 (all 5 fake accounts farmed free AI!)
safeGateway (consumer + IP cap=6)-&gt; allowed=6/15 | blockedByIpCap=9

=== ATTACK 2: HEADER SPOOFING (free key sends forged &quot;X-Plan: pro&quot;, 6 calls) ===
vulnGateway (trusts X-Plan) -&gt; [200, 200, 200, 200, 200, 200] (spoofed into Pro limit=20!)
safeGateway (ignores X-Plan)-&gt; [200, 200, 200, 429, 429, 429] (enforced Free limit=3!)

=== CHECK 3: CORS EXPOSE HEADER &amp; EMITTED RATE-LIMIT HEADERS ===
vulnGateway Access-Control-Expose-Headers -&gt; MISSING (Node fetch still sees raw headers; browser JS gets null per CORS spec)
safeGateway Access-Control-Expose-Headers -&gt; RateLimit-Limit, RateLimit-Remaining, RateLimit-Reset, Retry-After, X-RateLimit-Limit-Day, X-RateLimit-Remaining-Day
safeGateway HTTP 429 emitted 6/6 exposed headers (Retry-After=23052s, RL=0/3, reset=23052s)</div>

<h4>Corresponding Kong 3.9 OSS Configuration (Declarative DB-less <code>kong.yml</code> + <code>curl</code>)</h4>
<p><em>(Note: the authoring machine does not have Docker or Kong installed, so the <code>kong.yml</code> and <code>curl</code> commands below were NOT executed here and carry no <code>.out</code> block; the equivalent multi-window quota, weighted credit deduction, and CORS header behaviors ran live in Demos 1–3 above.)</em></p>

<pre><code class="language-yaml"><span class="tok-comment"># kong.yml — Kong 3.9 OSS DB-less (_format_version: &quot;3.0&quot;)</span>
<span class="tok-comment"># Free vs. Pro multi-window rate-limiting + response-ratelimiting + CORS header exposure</span>
<span class="tok-comment"># (not executed on authoring machine — run locally with Kong 3.9 + Redis in Docker Compose)</span>
_format_version: &quot;3.0&quot;

services:
  - name: rooms-service
    url: http://rooms-service:3001
    routes:
      - name: rooms-route
        paths: [&quot;/api/rooms&quot;]
        strip_path: false

  - name: ai-service
    url: http://ai-service:3002
    routes:
      - name: ai-route
        paths: [&quot;/api/ai&quot;]
        strip_path: false
        plugins:
          <span class="tok-comment"># Cost-based credit quota: ai-service returns header &quot;X-Kong-Limit: credits=4&quot;</span>
          - name: response-ratelimiting
            config:
              header_name: X-Kong-Limit
              limit_by: consumer
              policy: redis
              redis_host: redis
              redis_port: 6379
              redis_timeout: 150
              fault_tolerant: false
              hide_client_headers: false
              limits:
                credits:
                  day: 20

consumers:
  - username: free-student
    keyauth_credentials:
      - key: lf_live_free_an
    plugins:
      - name: rate-limiting
        config:
          minute: 3
          day: 5
          limit_by: consumer
          policy: redis
          redis_host: redis
          redis_port: 6379
          redis_timeout: 150
          fault_tolerant: true
          hide_client_headers: false

  - username: pro-lab
    keyauth_credentials:
      - key: lf_live_pro_lab1
    plugins:
      - name: rate-limiting
        config:
          minute: 60
          day: 5000
          limit_by: consumer
          policy: redis
          redis_host: redis
          redis_port: 6379
          redis_timeout: 150
          fault_tolerant: true
          hide_client_headers: false

plugins:
  <span class="tok-comment"># Require API key before consumer-scoped rate-limiting runs</span>
  - name: key-auth
    config:
      key_names: [&quot;X-API-Key&quot;]
      key_in_query: false
      hide_credentials: true
      run_on_preflight: false

  <span class="tok-comment"># Safety-net default quota if a consumer has no explicit tier plugin attached</span>
  - name: rate-limiting
    config:
      minute: 3
      day: 5
      limit_by: consumer
      policy: redis
      redis_host: redis
      redis_port: 6379
      redis_timeout: 150
      fault_tolerant: true

  <span class="tok-comment"># Expose RateLimit &amp; Retry-After headers so browser SPAs can read them via fetch()</span>
  - name: cors
    config:
      origins: [&quot;https://app.labflow.example&quot;]
      exposed_headers:
        - RateLimit-Limit
        - RateLimit-Remaining
        - RateLimit-Reset
        - Retry-After
        - X-RateLimit-Limit-Minute
        - X-RateLimit-Remaining-Minute
        - X-RateLimit-Limit-Day
        - X-RateLimit-Remaining-Day</code></pre>

<p>Once your local Docker stack (<code>kong:3.9</code> + <code>redis:7-alpine</code> + upstreams) is running, test the two tiers with <code>curl -i</code> (not executed on the authoring machine):</p>

<pre><code class="language-bash"><span class="tok-comment"># 1. Call 4 times as Free consumer (limit: 3/minute, 5/day)</span>
for i in 1 2 3 4; do
  echo &quot;=== Free #$i ===&quot;
  curl -i -s http://127.0.0.1:8000/api/rooms -H &quot;X-API-Key: lf_live_free_an&quot; | grep -iE &quot;^(HTTP/|RateLimit-|X-RateLimit-|Retry-After)&quot;
done

<span class="tok-comment"># 2. Call as Pro consumer (limit: 60/minute, 5000/day)</span>
curl -i -s http://127.0.0.1:8000/api/rooms -H &quot;X-API-Key: lf_live_pro_lab1&quot; | grep -iE &quot;^(HTTP/|RateLimit-|X-RateLimit-)&quot;</code></pre>

<p><strong>What you will observe on your machine:</strong> For <code>free-student</code>, calls #1–#3 return <code>HTTP/1.1 200 OK</code> with <code>X-RateLimit-Limit-Minute: 3</code>, <code>X-RateLimit-Remaining-Minute</code> counting down <code>2 → 1 → 0</code>, and <code>X-RateLimit-Limit-Day: 5</code>, <code>X-RateLimit-Remaining-Day</code> counting down <code>4 → 3 → 2</code>, alongside summary headers <code>RateLimit-Limit</code>, <code>RateLimit-Remaining</code>, and <code>RateLimit-Reset</code>. Call #4 returns <code>HTTP/1.1 429 Too Many Requests</code> with <code>Retry-After</code> (seconds left in the current minute) and the fixed JSON body <code>{&quot;message&quot;:&quot;API rate limit exceeded&quot;}</code>. Immediately after, calling with <code>lf_live_pro_lab1</code> returns <code>HTTP/1.1 200 OK</code> with <code>X-RateLimit-Limit-Minute: 60</code> and <code>X-RateLimit-Limit-Day: 5000</code>.</p>
<p><strong>Important difference from Demos 1–2:</strong> Notice that Kong 3.9 OSS&#39;s <code>rate-limiting</code> plugin always returns <code>{&quot;message&quot;:&quot;API rate limit exceeded&quot;}</code> whether the caller hit the minute limit OR the daily quota — there is <em>no</em> built-in <code>error_code</code> field in <code>kong.yml</code>. Clients talking to real Kong OSS distinguish burst vs. daily exhaustion by checking the <strong>size of <code>Retry-After</code></strong> and whether <strong><code>X-RateLimit-Remaining-Day</code> is <code>0</code></strong>. If your API contract requires custom JSON <code>error_code</code> fields (like <code>RATE_LIMIT_BURST_EXCEEDED</code> vs. <code>DAILY_QUOTA_EXCEEDED</code>), you must add a Kong <code>post-function</code> plugin or an outer proxy/BFF layer (not executed in this lesson).</p>

<h3>Attacker perspective, real incidents, and how to bulletproof API tiers</h3>
<p><strong>OWASP API4:2023 (Unrestricted Resource Consumption)</strong> ranks missing or poorly designed quotas among the top real-world API risks — specifically warning that limiting only request count while ignoring <em>per-request execution cost</em> (such as LLM inference, bulk exports, or SMS triggers) allows attackers to inflict direct financial damage even inside nominal rate limits.</p>
<ul>
  <li><strong>Attack 1 — Free-tier Sybil / Key Farming (and the NAT/CGNAT false-positive warning):</strong> An attacker automates 50 disposable email signups to harvest 50 Free API keys and pool their daily quotas. Layering an IP safety cap on top of consumer limits for Free keys (Demo 3 Attack 1) slows down single-host farming, <strong>but watch out for shared NAT/CGNAT false positives!</strong> An entire classroom, university dormitory, corporate office, or the &quot;Enterprise university campus&quot; from our lead often shares <em>one</em> public IPv4 address — a tight hard cap like <code>FREE_IP_CAP = 6</code> (kept small in Demo 3 only to shorten terminal output) would unfairly lock out legitimate students. In production, set IP caps <strong>much higher and softer</strong> than per-consumer quotas, treat shared-IP spikes primarily as an <strong>alert/anomaly signal</strong>, and pair them with signup verification (email/phone/student-ID checks or CAPTCHA). Also remember that reading <code>req.socket.remoteAddress</code> (as Demo 3 does on <code>127.0.0.1</code>) returns the <strong>load balancer or CDN&#39;s IP</strong> in production, blocking everyone at once; on Kong, configure <code>trusted_ips</code> (e.g., your LB/VPC CIDR via <code>KONG_TRUSTED_IPS</code>), <code>real_ip_header</code> (e.g., <code>X-Forwarded-For</code> or <code>X-Real-IP</code>), and <code>real_ip_recursive: on</code> so Kong extracts the real client IP safely and only trusts <code>X-Forwarded-For</code> when the hop came from a trusted proxy.</li>
  <li><strong>Attack 2 — Cheap-vs-Expensive Endpoint Arbitrage:</strong> If Free gets 1,000 requests/day uniformly across all routes, an attacker spends all 1,000 calls on <code>POST /api/ai/ask</code> instead of <code>GET /api/rooms</code>. <em>Defense:</em> assign tighter per-route quotas on expensive endpoints OR charge variable credits via <code>response-ratelimiting</code> (Demo 2 Phase 1) and set <code>fault_tolerant: false</code> on wallet-draining routes (Lesson 3.2).</li>
  <li><strong>Attack 3 — Spoofing Tier Headers or Bypassing the Gateway:</strong> If backend code trusts a client-supplied <code>X-Plan</code> header or remains directly reachable from outside the gateway, attackers bypass plans altogether. On Kong, <code>key-auth</code> automatically injects trusted identity headers like <code>X-Consumer-Username</code>, <strong>but it does NOT strip arbitrary headers like <code>X-Plan</code> or <code>X-Consumer-Plan</code> sent by the client!</strong> <em>Defense:</em> lock upstreams behind private networks + mTLS (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-2-4-acl-mtls">Lesson 2.4</a>), and use Kong&#39;s <code>request-transformer</code> plugin (included in <code>kong:3.9</code> OSS; executes <code>remove</code> before <code>add</code>) to strip client-sent tier headers and inject the verified plan per authenticated consumer (snippet below is <em>not executed in this lesson</em> — requires Docker + <code>kong:3.9</code>):</li>
</ul>

<pre><code class="language-yaml"><span class="tok-comment"># Excerpt to add to kong.yml — Kong 3.9 OSS request-transformer (not executed in this lesson)</span>
<span class="tok-comment"># Note: Kong runs remove BEFORE add; consumer-scoped plugin overrides global, so keep remove in both!</span>
plugins:
  - name: request-transformer
    config:
      remove:
        headers: [&quot;X-Plan&quot;, &quot;X-Consumer-Plan&quot;]
      add:
        headers: [&quot;X-Consumer-Plan:free&quot;]

consumers:
  - username: pro-lab
    plugins:
      - name: request-transformer
        config:
          remove:
            headers: [&quot;X-Plan&quot;, &quot;X-Consumer-Plan&quot;]
          add:
            headers: [&quot;X-Consumer-Plan:pro&quot;]</code></pre>

<div class="note-ct"><strong>Real-world lessons from cuongthai.com:</strong> The production AI cost guards running on <code>cuongthai.com</code> are close in spirit to this lesson (even though they enforce internal AI token and dollar ceilings rather than customer-facing gateway tiers — see <a href="/courses/llm-apps/learn?lessonSlug=llm-6-2-uoc-luong-chi-phi">LLM Apps 6.2 on cost estimation &amp; caps</a> and <a href="/courses/llm-apps/learn?lessonSlug=llm-6-3-rate-limit">LLM Apps 6.3</a>):
  <ul>
    <li><strong>Per-user daily token cap ≈ daily quota (with a fail-safe default):</strong> <code>cuongthai.com</code> enforces a default daily per-user token ceiling even if an environment variable is accidentally omitted — and keeps background AI jobs <em>off by default</em> after an earlier incident where a forgotten variable caused scheduled news generation to run every morning and accrue charges automatically.</li>
    <li><strong>Two-tier soft/hard daily spend caps ≈ cost-weighted cutoff:</strong> a soft daily dollar ceiling pauses background jobs first, while a hard ceiling halts all AI traffic.</li>
    <li><strong>Request count does NOT equal real cost:</strong> live measurements on <code>cuongthai.com</code> showed that a model cheaper on a single-call price sheet actually cost several times more inside an agent tool-calling loop because the gateway wrapped thousands of hidden tokens per round, and GPT reasoning models billed invisible <code>reasoning_tokens</code> — while one rejected model ignored <code>max_tokens</code> entirely, rendering naive caps useless!</li>
  </ul>
</div>

<div class="callout danger"><p><strong>Real-world incident lesson — Meta/Facebook outage (04/10/2021):</strong> According to Meta&#39;s official engineering postmortem, a routine maintenance command disconnected backbone network capacity, an audit-tool bug failed to block the bad command, and DNS servers withdrew BGP routes globally. Applying that exact operational lesson to API quotas: <strong>a single typo in a global plan table</strong> (for instance typing <code>day: 5</code> instead of <code>day: 50000</code> for Pro customers, or deleting a consumer&#39;s override plugin in <code>kong.yml</code>) can instantly lock out every paying customer with <code>429</code> across your entire platform unless plan changes pass Git review, automated schema/threshold tests, and staging verification first!</p></div>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Safe Default Quota Everywhere</div><div class="lz-nsub">Every route and new consumer inherits a conservative Free ceiling automatically — a missing config line can never open an uncapped spigot.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Two-Axis Enforcement (Speed + Budget + Cost)</div><div class="lz-nsub">Pair short-term burst limits (<code>minute</code>) with long-term plan quotas (<code>day</code>/<code>month</code>), and add weighted credits (<code>response-ratelimiting</code>) on heavy AI/export routes.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Clear Contract &amp; CORS Exposure</div><div class="lz-nsub">Emit <code>RateLimit-*</code>, <code>X-RateLimit-*</code>, and <code>Retry-After</code> (plus optional custom <code>error_code</code> via <code>post-function</code> or an outer layer) so clients separate burst vs. daily exhaustion — and expose them via CORS for SPAs.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Multi-Layer Abuse Shield</div><div class="lz-nsub">Pair per-consumer quotas with soft, high IP anomaly caps (respecting NAT/CGNAT and <code>trusted_ips</code>) + signup verification, strip forged client headers with <code>request-transformer</code>, and review every plan table change through GitOps CI.</div></div></div>
</div>

<h3>How teams do this in production</h3>
<ul>
  <li><strong>Plan definitions live in Git (and are validated in CI):</strong> Never hand-edit limits through an exposed Admin API (keep Admin API off the public Internet!). Store tier definitions (Free/Pro/Enterprise) in Git, generate <code>kong.yml</code> or run <code>deck</code> in CI, and assert sanity guardrails in tests (e.g., <code>pro.day &gt; free.day &gt; 0</code>) before deploying to staging first.</li>
  <li><strong>Automate Free → Pro upgrades via billing webhooks:</strong> When Stripe/VNPay confirms payment, your billing service updates the customer&#39;s tier record and pushes/reloads the updated Consumer config so the customer&#39;s remaining Redis budget expands immediately without waiting for midnight.</li>
  <li><strong>Turn <code>429</code> telemetry into both security alerts and sales signals:</strong> Track <code>429</code> counts and p95 latency per route and per consumer (covered in <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-5-2-metrics">Lesson 5.2</a>). When a legitimate Pro customer hits 80% of their daily quota three days in a row, trigger a friendly email or Slack notice for account expansion; when 20 Free keys from one subnet hit <code>429</code> simultaneously, alert security (you will dive deeper into bot/DDoS defense in <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-3-4-kich-thuoc-bot">Lesson 3.4</a> and <a href="/courses/ddos-protection">DDoS Protection</a>).</li>
  <li><strong>Keep a rollback plan for quota mistakes:</strong> Always know how to revert a bad tier config commit in one command, and keep an emergency &quot;VIP bypass / temporary boost&quot; workflow documented for on-call engineers when a top Enterprise customer runs an unexpected launch event.</li>
</ul>

<h3>What interviewers will ask</h3>
<ol>
  <li><strong>[Intern / Fresher] &quot;What is the difference between rate limiting and an API quota, and what HTTP status + headers should you return when a user exceeds them?&quot;</strong>
    <ul>
      <li><em>Model answer:</em> Rate limiting controls short-term request speed (e.g., requests per second/minute) to protect servers from bursts; a quota controls total usage over a long period (day/month) to enforce business plans like Free vs. Pro. Both return HTTP <code>429 Too Many Requests</code> (RFC 6585) with a <code>Retry-After</code> header plus visibility headers like <code>RateLimit-Limit</code>, <code>RateLimit-Remaining</code>, <code>RateLimit-Reset</code>, and per-window <code>X-RateLimit-*</code> headers (and an optional custom JSON error code if added outside Kong&#39;s default <code>rate-limiting</code> plugin).</li>
      <li><em>Follow-up &quot;why&quot;:</em> &quot;Why not just return <code>403 Forbidden</code> when a Free user runs out of daily calls?&quot; → <code>403</code> signals permanent lack of permission; <code>429</code> + <code>Retry-After</code> accurately tells SDKs and monitoring that access is temporarily throttled and will reset at a specific time (or earlier if upgraded).</li>
      <li><em>Common mistake:</em> Returning <code>200 OK</code> with <code>{&quot;error&quot;:&quot;limit reached&quot;}</code> or returning <code>500</code>, which breaks HTTP monitoring, caches, and every standard retry library.</li>
    </ul>
  </li>
  <li><strong>[1–2 years] &quot;A customer has both a 60 req/min limit and a 1,000 req/day quota. How should the gateway count them, and how should the client react differently to the two 429s?&quot;</strong>
    <ul>
      <li><em>Model answer:</em> Check both windows atomically (e.g., in one Redis Lua script) before incrementing either counter, so requests blocked by the minute cap never burn daily quota. Emit <code>Retry-After</code> matching the tripped window plus <code>X-RateLimit-Remaining-Day</code> (and an optional custom <code>error_code</code> via a custom gateway or Kong <code>post-function</code>, since Kong OSS&#39;s <code>rate-limiting</code> plugin returns a fixed body). The client should only auto-retry with positive jitter when <code>Retry-After</code> is within a short wait cap (e.g., &le; 60 s) and daily remaining &gt; 0; when <code>Retry-After</code> is hours long or daily remaining is <code>0</code>, abort immediately and show an upgrade prompt.</li>
      <li><em>Follow-up &quot;why&quot;:</em> &quot;Why can&#39;t a React SPA read <code>Retry-After</code> from a cross-origin gateway even though it shows up in Chrome DevTools?&quot; → Missing <code>Access-Control-Expose-Headers</code> in the gateway&#39;s CORS config.</li>
      <li><em>Common mistake:</em> Subtracting jitter from <code>Retry-After</code> (waking up too early) or letting the client retry 5 times on an exhausted daily quota.</li>
    </ul>
  </li>
  <li><strong>[2–3 years] &quot;Your API has cheap <code>GET /rooms</code> calls and expensive <code>POST /ai/ask</code> LLM calls. Why does a simple request-count plan fail here, and how would you enforce fair quotas in Kong?&quot;</strong>
    <ul>
      <li><em>Model answer:</em> Counting every request as &quot;1&quot; lets users spend their entire Free allowance on expensive LLM calls, bleeding money (OWASP API4:2023). You either assign separate, stricter per-route quotas on <code>/api/ai</code> (with <code>fault_tolerant: false</code> so a Redis crash never opens the wallet) or use cost-based credits via Kong&#39;s <code>response-ratelimiting</code> plugin where the AI backend reports actual cost/tokens in <code>X-Kong-Limit</code>.</li>
      <li><em>Follow-up &quot;why&quot;:</em> &quot;What edge case exists with <code>response-ratelimiting</code> when a user has 1 credit left and sends a 4-credit prompt?&quot; → Because cost is known only after the upstream responds, that single in-flight call can slightly overshoot by 1 call before subsequent calls get <code>429</code>; for strict hard caps, pair it with a pre-check minimum balance or per-token streaming guard in the service.</li>
      <li><em>Common mistake:</em> Assuming LLM cost is fixed per request without accounting for prompt length, tool-calling loops, or hidden reasoning tokens.</li>
    </ul>
  </li>
  <li><strong>[3+ years / Senior System Design] &quot;Design a multi-tier quota system for 100,000 API customers across Free, Pro, and Enterprise where upgrades take effect within seconds and Free-tier farming is mitigated.&quot;</strong>
    <ul>
      <li><em>Model answer:</em> Separate <em>usage counters</em> in Redis (keyed by <code>consumer_id + window_bucket</code>) from <em>tier metadata</em> (plan → limits, cached in gateway memory with short TTL or pushed via event bus/declarative reload) so upgrading Free → Pro takes effect immediately while preserving daily usage. Layer per-consumer limits with an IP/ASN safety cap and signup friction for Free keys. For high RPS, combine local delta buffering + periodic Redis sync (Lesson 3.2) for read-heavy routes while keeping synchronous Redis checks on billing-critical routes, and emit per-consumer metrics to Prometheus/Grafana (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-9-1-phong-van">Lesson 9.1</a>).</li>
      <li><em>Follow-up &quot;why&quot;:</em> &quot;Should daily quotas reset at 00:00 UTC for everyone or on a per-customer rolling 24-hour / billing-anchor cycle?&quot; → Global 00:00 UTC is simplest to store and explain, but causes a midnight traffic spike (&quot;midnight thundering herd&quot;); staggering billing anchors per customer signup timestamp smooths reset spikes at the cost of storing each consumer&#39;s anchor offset.</li>
      <li><em>Common mistake:</em> Storing the plan limit inside the Redis counter key itself or deleting the counter on upgrade, losing auditability and causing cache-invalidation bugs.</li>
    </ul>
  </li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
  <ol>
    <li>Open <code>chay/api-gateway-3-3-quota-goi/01-goi-free-pro-multi-window.mjs</code> (on your own machine, install <code>ioredis</code>, start Docker Redis on port <code>21420</code>, and run with <code>REDIS_URL=redis://127.0.0.1:21420</code>) and add a third consumer using the existing <code>enterprise</code> plan in <code>PLANS</code> (<code>shortLimit: 30, dayLimit: 500</code>). Run the script and verify its <code>X-RateLimit-Limit-Window</code> and <code>X-RateLimit-Limit-Day</code> headers appear alongside <code>free-student</code> and <code>pro-lab</code>.</li>
    <li>In <code>chay/api-gateway-3-3-quota-goi/01-goi-free-pro-multi-window.mjs</code>, add a Phase 4 that tests a <strong>mid-day downgrade</strong> (<code>pro → free</code>) after <code>pro-lab</code> has already used 4 requests (leaving only 1 daily request left under Free&#39;s <code>dayLimit: 5</code>). Confirm call #5 returns <code>200</code> with <code>day=0/5</code> and call #6 immediately returns <code>429</code> with <code>DAILY_QUOTA_EXCEEDED</code>.</li>
    <li>In <code>chay/api-gateway-3-3-quota-goi/02-weighted-quota-va-client-429.mjs</code>, modify <code>gwServer</code> so that <code>POST /api/ai/ask</code> requires a <strong>pre-check minimum reserve of 4 credits</strong> (<code>creditLimit - usedBefore &lt; 4</code>) before forwarding to <code>aiServer</code>. Re-run and observe that call #3 is now blocked BEFORE reaching <code>aiServer</code> (<code>aiBackendCalls</code> drops from <code>2</code> to <code>1</code>, eliminating the 1-call overshoot!).</li>
    <li>In <code>chay/api-gateway-3-3-quota-goi/03-attack-quota-bypass-va-phong-thu.mjs</code>, test lowering <code>FREE_IP_CAP</code> from <code>6</code> to <code>4</code> and confirm <code>safeGateway</code> cuts Free-tier farming down to <code>allowed=4/15</code> with <code>blockedByIpCap=11</code>.</li>
  </ol>
  <p><strong>Done when:</strong> All three scripts exit with code <code>0</code>, Demo 1 demonstrates both hot upgrade and mid-day downgrade without burning daily quota on short-window <code>429</code>s, Demo 2 holds <code>aiBackendCalls=1</code> with zero credit overshoot, and Demo 3 blocks forged <code>X-Plan</code> headers while emitting and exposing all <code>6/6</code> rate-limit headers via <code>Access-Control-Expose-Headers</code>.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">API Quota</span><span class="v">A long-term usage allowance (per day or month) tied to a customer&#39;s commercial plan such as Free, Pro, or Enterprise.</span></div>
  <div class="kv"><span class="k">Short-term Rate Limit</span><span class="v">A per-second or per-minute speed cap that protects backend infrastructure from sudden traffic bursts.</span></div>
  <div class="kv"><span class="k">Weighted / Cost-based Quota</span><span class="v">A quota measured in credits or tokens where expensive endpoints (e.g., AI inference) deduct more units than cheap reads (Kong <code>response-ratelimiting</code>).</span></div>
  <div class="kv"><span class="k"><code>RateLimit-*</code> &amp; <code>X-RateLimit-*</code></span><span class="v">HTTP response headers communicating remaining allowance, ceiling, and reset time (summary tightest window + per-unit breakdown).</span></div>
  <div class="kv"><span class="k"><code>429 Too Many Requests</code></span><span class="v">Standard HTTP status code (RFC 6585) indicating a caller exceeded a rate limit or quota.</span></div>
  <div class="kv"><span class="k"><code>Retry-After</code></span><span class="v">Standard HTTP response header telling the client the minimum seconds (or HTTP-date) to wait before retrying.</span></div>
  <div class="kv"><span class="k">Positive Jitter</span><span class="v">Adding a small random delay on top of <code>Retry-After</code> so synchronized clients spread out without waking up too early.</span></div>
  <div class="kv"><span class="k"><code>Access-Control-Expose-Headers</code></span><span class="v">CORS response header required for browser JavaScript (<code>fetch</code>) to read non-safelisted headers like <code>Retry-After</code> and <code>X-RateLimit-*</code>.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>Combine <strong>short-term rate limits</strong> (protect servers) with <strong>long-term quotas</strong> (monetize Free/Pro/Enterprise tiers) in one atomic check so rejected burst requests never burn daily quota.</li>
  <li>Attach quotas to authenticated <strong>Consumers</strong> (never client-supplied headers), keep a safe default ceiling globally, and store only usage counts in Redis so hot Free → Pro upgrades unlock customers immediately mid-day.</li>
  <li>For endpoints with uneven compute or AI costs, use weighted credits (such as Kong 3.9 OSS&#39;s <code>response-ratelimiting</code>) and remember its 1-call post-response overshoot unless paired with a pre-check reserve.</li>
  <li>Send both summary <code>RateLimit-*</code> and per-unit <code>X-RateLimit-*</code> headers on developer APIs (and expose them via <code>Access-Control-Expose-Headers</code> for SPAs), while setting <code>hide_client_headers: true</code> on sensitive auth/OTP endpoints.</li>
  <li>Always pair <code>429 Too Many Requests</code> with <code>Retry-After</code> (and check <code>Retry-After</code> magnitude + <code>X-RateLimit-Remaining-Day: 0</code> against Kong OSS, or add custom JSON <code>error_code</code> via <code>post-function</code>/an outer layer); smart clients retry short-window <code>429</code>s with <strong>positive jitter</strong>, and abort immediately on daily-quota exhaustion (which resets at <code>00:00 UTC</code> = <code>07:00 AM</code> Vietnam time).</li>
  <li>Defend Free tiers against key farming with soft, high IP anomaly caps (mindful of NAT/CGNAT and Kong&#39;s <code>trusted_ips</code> + <code>real_ip_header</code>) plus signup verification, strip forged tier headers with <code>request-transformer</code>, and review every tier config change in Git CI before shipping.</li>
</ul>

<a class="link-card" href="https://developer.konghq.com/plugins/rate-limiting/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Kong Gateway Docs — Rate Limiting Plugin</span><span class="lc-sub">Official reference for multi-window limits (second/minute/hour/day/month), limit_by consumer, RateLimit-* / X-RateLimit-* headers, and hide_client_headers.</span></span>
</a>
<a class="link-card" href="https://datatracker.ietf.org/doc/html/rfc6585" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">RFC 6585 — Additional HTTP Status Codes (Section 4: 429 Too Many Requests)</span><span class="lc-sub">The April 2012 IETF specification defining HTTP 429 Too Many Requests and its pairing with the Retry-After response header.</span></span>
</a>
<a class="link-card" href="https://api-security.owasp.org/editions/2023/en/0x11-t10" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">OWASP API Security Top 10 (2023) — API4: Unrestricted Resource Consumption</span><span class="lc-sub">Explains how missing quotas and unpriced heavy endpoints lead to service denial and direct financial loss.</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/HTTP" target="_blank" rel="noopener">
  <span class="lc-ico">🌐</span>
  <span class="lc-body"><span class="lc-title">MDN Web Docs — HTTP (Retry-After, 429, Access-Control-Expose-Headers)</span><span class="lc-sub">Authoritative reference on HTTP status codes, Retry-After formats, and CORS header exposure rules in browsers.</span></span>
</a>
<a class="link-card" href="https://developer.konghq.com/gateway/db-less-mode/" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">Kong Gateway Docs — DB-less and Declarative Configuration</span><span class="lc-sub">How to declare services, consumers, API keys, and per-consumer rate-limiting plugins cleanly in kong.yml (_format_version: 3.0).</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 3 · Bài 3.3 · Bảo vệ hệ thống: giới hạn lượt gọi</span>
<h2>Hạn mức theo gói cho khách dùng API: Free/Pro, header X-RateLimit và hợp đồng 429 + Retry-After văn minh</h2>
<p class="lead">Ở <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-3-1-thuat-toan">Bài 3.1</a> và <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-3-2-redis-cum">Bài 3.2</a>, bạn đã dựng được một bộ đếm giới hạn lượt gọi dùng chung cho cả cụm gateway. Nhưng ngoài đời thật, hiếm có sản phẩm API nào đối xử giống hệt mọi khách hàng: sinh viên dùng gói miễn phí (<strong>Free</strong>), phòng lab trả tiền gói chuyên nghiệp (<strong>Pro</strong>), và đối tác toàn trường (<strong>Enterprise</strong>) cùng gọi vào một tập endpoint phía sau — nhưng mỗi nhóm có tốc độ tối đa khác nhau, ngân sách theo ngày khác nhau, và cần được báo rõ ràng khi chạm trần. Bài này giúp bạn thiết kế trọn vẹn <strong>gói Free/Pro/Enterprise ở tầng API Gateway</strong> (kết hợp giới hạn tốc độ ngắn hạn, hạn mức dài hạn và hạn mức theo trọng số chi phí), trả đúng họ header <strong><code>RateLimit-*</code> và <code>X-RateLimit-*</code></strong> không vướng bẫy CORS trên trình duyệt, và thiết kế phản hồi <strong><code>429 Too Many Requests</code> + <code>Retry-After</code></strong> để client tử tế lùi nhịp đúng cách còn kẻ xấu không thể farm hay giả mạo gói.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/api-design/learn?lessonSlug=api-5-3-rate-limit">API Design 5.3 (Giới hạn tần suất và hạn mức: xô token, header RateLimit, bẫy proxy)</a> và <a href="/courses/api-design/learn?lessonSlug=api-5-2-retry">API Design 5.2 (Thử lại, lùi dần và timeout)</a>: bạn đã biết cách một ứng dụng Express gắn header <code>RateLimit</code> theo bản thảo IETF và cách hàm client thử lại bằng lùi dần cấp số nhân kèm full jitter. Bài này KHÔNG giảng lại middleware Express hay cách viết hàm retry cơ bản — thay vào đó đi sâu hoàn toàn vào <strong>tầng thương mại hoá ở API Gateway</strong>: áp nhiều cửa sổ đồng thời theo từng Consumer (bùng nổ ngắn + hạn mức ngày), nâng gói nóng giữa chu kỳ, hạn mức theo trọng số bằng <code>response-ratelimiting</code> của Kong, phân biệt <code>429</code> cửa sổ ngắn với hết quota ngày, bẫy CORS ẩn header và cách chống farm tài khoản Free lẫn giả mạo header gói.</p></div>

<h3>Rate Limit vs. Quota vs. Weighted Credits — hai cửa xoay phục vụ hai ông chủ khác nhau</h3>
<p>Hãy quay lại hình ảnh quen thuộc của toà nhà văn phòng nhiều công ty — hoặc gần gũi hơn nữa, <strong>gói cước 4G trên điện thoại</strong> của bạn. Nhà mạng luôn áp <em>hai</em> giới hạn riêng biệt trên cùng một SIM: (1) <strong>tốc độ tối đa</strong> (ví dụ 50 Mbps) để không một người nào tải phim làm nghẽn cả trạm phát sóng của cả khu phố; và (2) <strong>dung lượng theo tháng</strong> (ví dụ 5 GB/tháng ở gói thường so với 100 GB/tháng ở gói cao cấp) để phân bậc giá bán và mời nâng gói khi dùng hết.</p>
<p>Ở tầng API Gateway, hai khái niệm này phục vụ hai mục tiêu hoàn toàn khác nhau — đánh đồng chúng sẽ làm hỏng cả hạ tầng lẫn mô hình kinh doanh:</p>
<table>
  <thead>
    <tr><th>Tiêu chí</th><th>Rate Limit ngắn hạn (Giới hạn tốc độ)</th><th>Quota dài hạn (Hạn mức theo gói)</th><th>Weighted / Cost-based Quota (Hạn mức theo trọng số chi phí)</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Phục vụ mục tiêu nào</strong></td><td>Hạ tầng &amp; vận hành (bảo vệ CPU, pool kết nối CSDL, service phía sau khỏi sóng đột biến)</td><td>Sản phẩm &amp; kinh doanh (phân tầng Free / Pro / Enterprise, tính tiền công bằng)</td><td>Kiểm soát chi phí tính toán / AI (endpoint nặng trừ nhiều điểm hơn endpoint đọc nhẹ)</td></tr>
    <tr><td><strong>Cửa sổ điển hình</strong></td><td><code>second</code> (giây) hoặc <code>minute</code> (phút) — vd 10 lượt/giây, 60 lượt/phút</td><td><code>day</code> (ngày) hoặc <code>month</code> (tháng) — vd Free 500 lượt/ngày, Pro 50.000 lượt/ngày</td><td><code>day</code> hoặc <code>month</code> tính bằng <em>credit</em> (điểm) hoặc <em>token</em></td></tr>
    <tr><td><strong>Khi chạm trần thì sao</strong></td><td>Trả <code>429</code> kèm <code>Retry-After</code> ngắn (1–60 giây); client nên chờ rồi thử lại</td><td>Trả <code>429</code> kèm <code>Retry-After</code> dài (nhiều giờ/ngày); client phải DỪNG thử lại và mời nâng gói</td><td>Trả <code>429</code> khi quỹ điểm về 0; chặn đốt tiền trên API AI hoặc xuất báo cáo nặng</td></tr>
    <tr><td><strong>Công cụ trên Kong 3.9 OSS</strong></td><td>Plugin <code>rate-limiting</code> (<code>second</code>, <code>minute</code>)</td><td>Plugin <code>rate-limiting</code> (<code>hour</code>, <code>day</code>, <code>month</code>) gắn theo từng <code>consumer</code></td><td>Plugin <code>response-ratelimiting</code> (backend báo chi phí qua header <code>X-Kong-Limit</code>)</td></tr>
  </tbody>
</table>

<p><strong>Vì sao gần như mọi gói API đều phải ghép CẢ HAI cửa sổ cùng lúc?</strong> Giả sử bạn bán gói Pro <code>10.000 request/ngày</code> mà quên đặt giới hạn theo phút. Một vòng lặp lỗi <code>while (true)</code> trong script đồ án của sinh viên bắn trọn 10.000 request chỉ trong 3 giây — về mặt hợp đồng họ chưa hề vượt quota ngày, nhưng service đặt phòng Spring Boot phía sau thì chết ngạt ngay lập tức! Ngược lại, nếu bạn chỉ đặt <code>5 request/phút</code> mà không có quota ngày, một con bot gói Free cứ đều đặn gọi suốt 24 tiếng sẽ gom được <code>5 × 60 × 24 = 7.200 request/ngày</code> miễn phí, chẳng còn lý do gì để nâng lên gói Pro. Xếp chồng <strong>cả hai cửa sổ</strong> (ngắn hạn + theo ngày) trong một bước kiểm nguyên tử mới bảo vệ trọn vẹn cả máy chủ lẫn doanh thu.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Định danh Consumer</span><span class="lz-d">Plugin <code>key-auth</code> (Bài 2.1) kiểm <code>X-API-Key</code> và tra ra Consumer đáng tin cậy (<code>free-student</code> hoặc <code>pro-lab</code>) — tuyệt đối không tin header gói do client tự gửi.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Nạp chính sách gói</span><span class="lz-d">Gateway tra bảng hạn mức của Consumer: Free (<code>3/2s</code> &amp; <code>5/ngày</code>) vs Pro (<code>10/2s</code> &amp; <code>50/ngày</code>) — hoặc lùi về hạn mức mặc định an toàn nếu chưa gán riêng.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Kiểm đa cửa sổ nguyên tử</span><span class="lz-d">Một script Lua trên Redis kiểm <strong>cả hai</strong> cửa sổ trước khi cộng. Nếu một trong hai đã đầy, không cộng cửa sổ nào hết để request <code>429</code> không ăn mất quota ngày.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Gắn header &amp; Cho qua / Chặn</span><span class="lz-d">Request hợp lệ đi tiếp kèm header <code>RateLimit-*</code> và <code>X-RateLimit-*</code>; request vượt trần nhận <code>429</code> + <code>Retry-After</code> chính xác (có thể gắn thêm <code>error_code</code> bằng gateway tự viết hoặc <code>post-function</code> của Kong).</span></div>
</div>

<h4>Mô hình hoá Free / Pro / Enterprise trên <code>kong:3.9</code> OSS (và ranh giới minh bạch OSS vs Enterprise)</h4>
<p>Ở <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-2-1-key-auth">Bài 2.1</a> bạn đã tách <strong>Consumer (khách gọi)</strong> ra khỏi <strong>API Key (chiếc thẻ từ)</strong>. Lợi ích lớn hiện rõ ngay tại đây: khi khách xoay vòng API key hoặc dùng song song 2 key cũ/mới, hạn mức gắn vào <strong>Consumer</strong> (<code>limit_by: consumer</code>), nên đổi key không bao giờ &quot;tẩy trắng&quot; được quota ngày của họ!</p>
<p>Kong áp dụng plugin theo quy tắc <strong>thứ tự ưu tiên phạm vi (Plugin Precedence — cụ thể nhất thắng)</strong>: plugin <code>rate-limiting</code> gắn trên <code>Consumer + Route</code> ghi đè <code>Consumer + Service</code>, ghi đè <code>Consumer</code>, ghi đè <code>Route</code>, ghi đè <code>Service</code>, ghi đè <code>Global</code>. Nhờ đó bạn có một khuôn mẫu cực gọn trên <code>kong:3.9</code> OSS:</p>
<ol>
  <li>Gắn một plugin <code>rate-limiting</code> <strong>mặc định an toàn</strong> ở phạm vi <strong>Global, Service hoặc Route đều được</strong> (plugin gắn trên <code>Consumer</code> vẫn luôn ghi đè cả ba — trong <code>kong.yml</code> bên dưới ta đặt ở phạm vi Global) làm lưới đỡ để không một Consumer mới nào bị lọt ra ngoài mà không có giới hạn.</li>
  <li>Gắn plugin <code>rate-limiting</code> riêng ở phạm vi <strong><code>consumer</code></strong> cho từng khách Pro hoặc Enterprise với các mốc <code>minute</code> và <code>day</code> cao hơn để tự động ghi đè lưới mặc định.</li>
  <li>Gắn thêm plugin <strong><code>response-ratelimiting</code></strong> (CÓ SẴN trong <code>kong:3.9</code> OSS!) trên những route có chi phí chênh lệch lớn giữa các request (như hỏi đáp AI hay xuất tệp PDF lớn): backend báo số điểm tiêu thụ qua header nội bộ <code>X-Kong-Limit: credits=4</code>, Kong đọc xong rồi trừ điểm và xoá header nội bộ đó trước khi trả về cho client.</li>
</ol>
<p><strong>Ranh giới minh bạch giữa <code>kong:3.9</code> OSS và Kong Enterprise:</strong> Một <strong>Consumer</strong> đại diện cho <em>một</em> khách hàng hoặc ứng dụng cụ thể (vd <code>pro-lab-1</code>), còn <strong>Consumer Group</strong> là <em>một nhóm các Consumer dùng chung một chính sách</em> (vd nhóm <code>pro-tier</code> gồm 2.000 phòng lab Pro — sửa hạn mức ở nhóm một chỗ là cả 2.000 khách tự đổi theo). Trên <code>kong:3.9</code> OSS, bạn gắn plugin <code>rate-limiting</code> vào từng Consumer (chạy rất gọn với vài chục đối tác; còn khi lên hàng trăm khách trên chế độ DB-less + GitOps ở <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-1-3-khai-bao">Bài 1.3</a>, đội ngũ dùng một script nhỏ sinh tệp <code>kong.yml</code> từ bảng gói trong Git để không phải chép tay). Việc gắn thẳng một cấu hình hạn mức dùng chung lên Consumer Group thuộc plugin trả phí Enterprise <code>rate-limiting-advanced</code> — <strong>không chạy được trên <code>kong:3.9</code> OSS</strong>. Còn trên các gateway quản lý sẵn như AWS API Gateway, khái niệm tương đương gọi là <strong>Usage Plans (kế hoạch sử dụng)</strong> — ta sẽ so kỹ ở <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-7-2-cloud">Bài 7.2</a>.</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k"><code>kong:3.9</code> OSS (<code>rate-limiting</code>)</span><span class="lz-v"><code>Consumer A</code> → plugin <code>rate-limiting</code> riêng · <code>Consumer B</code> → plugin <code>rate-limiting</code> riêng (sinh tự động từ bảng gói bằng GitOps CI).</span></div>
  <div class="lz-layer"><span class="lz-k">Chỉ Kong Enterprise (<code>rate-limiting-advanced</code> — KHÔNG chạy được trên <code>kong:3.9</code> OSS)</span><span class="lz-v"><code>Consumer A, B, … (2.000 consumer)</code> → <strong>Consumer Group &quot;pro-tier&quot;</strong> → 1 chính sách <code>rate-limiting-advanced</code> dùng chung.</span></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — trừ mất quota ngày của khách cho những request vốn đã bị chặn bởi giới hạn phút.</strong> Hình dung khách gói Free có <code>3 lượt/phút</code> và <code>5 lượt/ngày</code> lỡ tay gửi 6 request trong một giây. Nếu mã của bạn chạy <code>INCR dayKey</code> trước khi kiểm <code>shortKey</code> (hoặc tách hai middleware độc lập đặt nhầm thứ tự), các request #4, #5, #6 vừa bị trả <code>429</code> <em>lại vừa cộng vào bộ đếm ngày</em> — xoá sạch quota cả ngày của khách dù họ mới nhận được đúng 3 kết quả thành công! Luôn kiểm TẤT CẢ cửa sổ trong cùng một bước nguyên tử rồi mới cộng.</p></div>

<h4>Nếu khách bấm nâng cấp từ Free lên Pro ngay giữa ngày thì sao?</h4>
<p>Hình dung một tình huống kinh doanh cực thật khi bạn làm đồ án nhóm hoặc chạy sản phẩm SaaS riêng: khách Free dùng hết <code>5/5</code> lượt lúc 10 giờ sáng, thấy thông báo &quot;Đã hết hạn mức ngày — nâng lên Pro&quot;, thanh toán xong qua Stripe/VNPay (bạn sẽ học kỹ luồng thanh toán và webhook ở khoá <a href="/courses/online-payments">Online Payments</a>), rồi bấm tải lại trang sau 15 giây. <strong>Nếu họ vẫn ăn <code>429</code> tới tận nửa đêm thì sao?</strong> Họ sẽ đòi hoàn tiền ngay lập tức!</p>
<p>Đây là điểm rất đẹp của bộ đếm Fixed Window trên Redis: Redis chỉ lưu <em>số lượt đã dùng</em> (<code>gw:quota:day:free-student:2026-12-27 = 5</code>), KHÔNG lưu con số trần của gói. Ngay giây phút webhook cập nhật gói của Consumer ở gateway từ <code>free</code> (trần <code>5</code>) sang <code>pro</code> (trần <code>50</code>), request #6 kiểm <code>5 &lt; 50</code> và lọt qua <code>200</code> NGAY lập tức với <code>44</code> lượt còn lại trong ngày — vừa giải phóng ngay cho khách, vừa giữ nguyên lịch sử 5 lượt đã dùng trước đó! (Demo 1 Pha 3 chứng minh trực tiếp cảnh này.)</p>

<h3>Header <code>X-RateLimit-*</code> và <code>RateLimit-*</code> — gắn đồng hồ công-tơ-mét cho client trên từng phản hồi</h3>
<p>Giới hạn lượt gọi mà không trả header giống như cắm biển phạt nguội trên cao tốc mà giấu biển tốc độ tối đa lẫn đồng hồ đo tốc độ trên xe: tài xế chỉ biết mình chạy quá tốc độ khi đã ăn biên bản (<code>429</code>). Các SDK, app di động và hàng đợi chạy nền tử tế đều đọc header hạn mức ngay trên <em>mỗi response <code>200</code></em> để chủ động giảm nhịp trước khi chạm <code>429</code>.</p>
<p>Trên <code>kong:3.9</code> OSS, plugin <code>rate-limiting</code> mặc định gửi đồng thời <strong>hai bộ header bổ trợ nhau</strong> (trừ khi bạn bật <code>hide_client_headers: true</code>):</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Họ 1: Header tóm tắt (<code>RateLimit-*</code>)</span><span class="lz-v"><code>RateLimit-Limit</code> (trần), <code>RateLimit-Remaining</code> (số lượt còn lại), <code>RateLimit-Reset</code> (số giây tới khi hồi). Luôn phản ánh <strong>cửa sổ đang siết chặt nhất</strong> — vì thế khi gói Free còn <code>2/3</code> lượt ở cửa sổ ngắn nhưng chỉ còn <code>1/5</code> lượt cho cả ngày, bộ <code>RateLimit-*</code> tự động chuyển sang báo cửa sổ ngày!</span></div>
  <div class="lz-layer"><span class="lz-k">Họ 2: Header chi tiết từng đơn vị (<code>X-RateLimit-*</code>)</span><span class="lz-v"><code>X-RateLimit-Limit-Minute</code>, <code>X-RateLimit-Remaining-Minute</code>, <code>X-RateLimit-Limit-Day</code>, <code>X-RateLimit-Remaining-Day</code> (theo mẫu <code>X-RateLimit-Limit-&lt;Đơn vị&gt;</code> và <code>X-RateLimit-Remaining-&lt;Đơn vị&gt;</code>). Giúp trang quản trị hiển thị song song cả hai thanh tiến độ tốc độ và quota ngày.</span></div>
  <div class="lz-layer"><span class="lz-k">Họ 3: Header hẹn giờ thử lại khi <code>429</code></span><span class="lz-v"><code>Retry-After</code> (theo chuẩn RFC 6585 / HTTP): báo chính xác số giây client cần chờ tối thiểu trước khi gọi lại.</span></div>
</div>

<h4>Khi nào nên hiện header vs khi nào bật <code>hide_client_headers: true</code>?</h4>
<ul>
  <li><strong>Giữ mở header (<code>hide_client_headers: false</code>, mặc định)</strong> cho API công khai, API đối tác B2B và sản phẩm SaaS trả phí: SDK và hàng đợi chạy nền của khách (xem <a href="/courses/background-jobs/learn?lessonSlug=job-5-2-rate-limit">Background Jobs 5.2</a>) dựa vào <code>RateLimit-Remaining</code> và <code>Retry-After</code> để tự điều tiết tốc độ êm ái mà không dính bão <code>429</code>.</li>
  <li><strong>Ẩn header (<code>hide_client_headers: true</code>)</strong> cho các endpoint bảo mật chưa đăng nhập như <code>POST /api/auth/login</code>, quên mật khẩu hoặc gửi OTP: để lộ <code>X-RateLimit-Remaining-Minute: 2</code> chẳng khác nào chỉ cho script dò mật khẩu biết chính xác ngưỡng kích hoạt báo động để nó căn tốc độ đi sát dưới vạch cấm (ta học sâu mảng chống bot/đăng nhập ở <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-3-4-kich-thuoc-bot">Bài 3.4</a>).</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — quên <code>Access-Control-Expose-Headers</code> khi frontend trình duyệt đọc <code>X-RateLimit-*</code> hoặc <code>Retry-After</code>.</strong> Mặc định, Fetch API của trình duyệt chỉ cho phép mã JavaScript đọc một nhóm nhỏ header CORS cơ bản (như <code>Content-Type</code>). Dù bạn mở tab Network của Chrome DevTools thấy sờ sờ dòng <code>Retry-After: 45</code> và <code>X-RateLimit-Remaining-Day: 0</code>, lệnh <code>res.headers.get(&#39;retry-after&#39;)</code> trong React hay Next.js vẫn trả về <code>null</code>! Để vá ngay một chỗ tại gateway (xem kỹ ở <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-4-3-cors-nen">Bài 4.3 về CORS</a>), hãy khai báo danh sách <code>exposed_headers</code> trong plugin <code>cors</code> của Kong.</p></div>

<h3><code>429 Too Many Requests</code> và <code>Retry-After</code> — tách bạch &quot;chậm lại chút&quot; với &quot;hết gói rồi, nâng cấp đi&quot;</h3>
<p>Mã trạng thái HTTP <code>429 Too Many Requests</code> (Quá nhiều yêu cầu) được chuẩn hoá trong <strong>RFC 6585 (tháng 04/2012)</strong> kèm khuyến nghị gửi header <code>Retry-After</code> (bạn có thể ôn lại bức tranh các mã trạng thái khi đọc log ở <a href="/courses/log-tu-a-den-z/learn?lessonSlug=log-10-1-ma-trang-thai">Log từ A–Z 10.1</a>). Theo chuẩn HTTP, <code>Retry-After</code> nhận một trong hai dạng: số nguyên không âm chỉ số giây chờ (<code>Retry-After: 42</code> — gọn nhất và không sợ lệch đồng hồ giữa client với server) hoặc mốc ngày giờ HTTP-date (<code>Retry-After: Mon, 28 Dec 2026 00:00:00 GMT</code>).</p>
<p><strong>Cái bẫy đa cửa sổ khiến rất nhiều client viết ẩu tự làm hại hệ thống:</strong> Cả vượt giới hạn tốc độ ngắn hạn lẫn cạn quota ngày đều trả về cùng mã <code>429 Too Many Requests</code> — nhưng client PHẢI phản ứng theo hai hướng hoàn toàn trái ngược:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Tình huống A</span><span class="lz-t"><code>429</code> cửa sổ ngắn (<code>Retry-After: 2</code>)</span><span class="lz-d">Cửa sổ ngắn vừa đầy, quota ngày vẫn còn. Client ngủ đúng <code>Retry-After + jitter dương</code> (tuyệt đối không ít hơn <code>Retry-After</code>!) rồi tự thử lại.</span></div>
  <div class="lz-step"><span class="lz-k">Tình huống B</span><span class="lz-t"><code>429</code> hết quota ngày (<code>Retry-After: 23054</code>)</span><span class="lz-d">Ngân sách cả ngày đã về 0 tới <code>00:00 UTC</code> (tức <code>07:00 sáng</code> giờ Việt Nam, UTC+7). Thấy <code>Retry-After &gt; ngưỡng chờ tối đa</code> (vd 10–60 giây) hoặc <code>X-RateLimit-Remaining-Day: 0</code> ⇒ client <strong>dừng thử lại ngay lập tức</strong> và hiện nút nâng cấp gói Pro!</span></div>
  <div class="lz-step"><span class="lz-k">Cấm làm</span><span class="lz-t">Vòng lặp thử lại mù quáng</span><span class="lz-d">Bỏ qua <code>Retry-After</code> và cứ cố gọi lại 5 lần khi đã hết quota ngày chỉ tạo thêm 5 lần tải rác vào gateway mà 100% vẫn trượt.</span></div>
  <div class="lz-step"><span class="lz-k">Cấm làm</span><span class="lz-t">Cùng thức dậy một nhịp</span><span class="lz-d">500 client cùng nhận <code>Retry-After: 5</code> ở ranh giới phút cố định sẽ đổ ập vào cùng một mili-giây nếu không cộng thêm <strong>jitter dương</strong> (<code>+ ngẫu nhiên 0..500 ms</code>).</span></div>
</div>

<p><strong>Hai chi tiết thực chiến cực quan trọng trước khi viết mã client:</strong></p>
<ul>
  <li><strong>Cửa sổ cố định theo lịch UTC và giờ Việt Nam:</strong> Plugin <code>rate-limiting</code> của Kong 3.9 OSS dùng <strong>cửa sổ cố định theo lịch UTC</strong> (căn đúng đầu phút, đầu giờ, đầu ngày <code>00:00 UTC</code> hoặc đầu tháng — KHÔNG phải cửa sổ cuốn chiếu 24 giờ; cửa sổ trượt nằm ở plugin trả phí <code>rate-limiting-advanced</code>, và bạn nên đối chiếu lại tài liệu chính thức của plugin nếu dùng bản Kong mới hơn). Vì <code>00:00 UTC</code> tương ứng <strong>07:00 sáng giờ Việt Nam (UTC+7)</strong>, sinh viên thử API lúc 6 giờ 59 sáng vẫn nằm trong ngày UTC cũ và hoàn toàn có thể ăn <code>429</code> &quot;hết quota ngày&quot; ngay trước 7 giờ sáng! Tuyệt đối đừng tự tính &quot;reset lúc 0 giờ địa phương&quot; trên UI — luôn lấy trực tiếp từ header <code>Retry-After</code> (hoặc <code>RateLimit-Reset</code>) của server.</li>
  <li><strong>Thân JSON của Kong OSS thật khác gì <code>error_code</code> tự viết?</strong> Mặc định, plugin <code>rate-limiting</code> của Kong 3.9 OSS chỉ trả duy nhất một thân JSON cố định <code>{&quot;message&quot;:&quot;API rate limit exceeded&quot;}</code> cho <em>mọi</em> cửa sổ — KHÔNG có các trường <code>error_code</code> như <code>RATE_LIMIT_BURST_EXCEEDED</code> hay <code>DAILY_QUOTA_EXCEEDED</code> (các <code>error_code</code> này chỉ có ở mini-gateway Node trong Demo 1–2, không có trong <code>kong.yml</code>). Với Kong OSS thật, client phân biệt <code>429</code> bùng nổ ngắn với hết quota ngày bằng <strong>độ lớn của <code>Retry-After</code></strong> kết hợp kiểm <strong><code>X-RateLimit-Remaining-Day: 0</code></strong>. Muốn Kong OSS tự trả mã lỗi JSON riêng, bạn phải thêm plugin <code>post-function</code> hoặc bọc thêm một lớp ngoài/BFF (chưa chạy trong bài này).</li>
</ul>

<h4>Vì sao dùng <code>429</code> — và khi nào nên trả <code>403</code>, <code>402</code> hay <code>503</code>?</h4>
<table>
  <thead>
    <tr><th>Mã HTTP</th><th>Ý nghĩa chuẩn trong API phân gói</th><th>Client có nên tự thử lại không?</th></tr>
  </thead>
  <tbody>
    <tr><td><strong><code>429 Too Many Requests</code></strong></td><td>Khách vượt tốc độ ngắn hạn HOẶC hết hạn mức gói (phân biệt bằng độ lớn <code>Retry-After</code> + <code>X-RateLimit-Remaining-Day: 0</code>, cộng thêm trường JSON <code>error_code</code> tuỳ chọn nếu có gateway tuỳ biến hoặc <code>post-function</code>).</td><td>Chỉ khi <code>Retry-After</code> ngắn (trong trần thời gian chờ cho phép).</td></tr>
    <tr><td><strong><code>403 Forbidden</code></strong></td><td>Gói của khách KHÔNG bao gồm tính năng này (vd khách Free gọi vào endpoint chỉ dành cho Enterprise — chặn bằng ACL ở <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-2-4-acl-mtls">Bài 2.4</a>).</td><td>Không — chờ bao lâu cũng không tự có quyền.</td></tr>
    <tr><td><strong><code>402 Payment Required</code></strong></td><td>Mã dự phòng trong chuẩn HTTP; đôi khi một số hệ thống ví trả trước dùng khi hết số dư hoặc nợ cước, nhưng đa số API gateway công khai vẫn ưu tiên <code>429</code>/<code>403</code> để tương thích mọi SDK.</td><td>Không — cần thao tác thanh toán.</td></tr>
    <tr><td><strong><code>503 Service Unavailable</code></strong></td><td>Bản thân gateway hoặc service phía sau đang quá tải chung hoặc bảo trì (không phải lỗi của riêng một khách). Cũng có thể kèm <code>Retry-After</code>.</td><td>Có, bằng lùi dần cấp số nhân có trần + jitter.</td></tr>
  </tbody>
</table>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — áp công thức &quot;full jitter&quot; làm thời gian chờ <em>nhỏ hơn</em> <code>Retry-After</code>.</strong> Khi lùi dần cấp số nhân bình thường, người ta hay lấy <code>random(0, delay)</code>. Nếu bạn bê nguyên công thức đó áp lên <code>Retry-After: 10</code>, một nửa số client sẽ thức dậy ở giây thứ 2–5 khi cửa sổ gateway vẫn đang khoá, đâm thẳng vào thêm một cú <code>429</code> và đốt phí lượt thử lại. Với <code>Retry-After</code>, luôn dùng <strong>positive jitter (jitter dương)</strong>: <code>waitMs = retryAfterSec * 1000 + random(0, jitterCapMs)</code> — chắc chắn quay lại <em>sau</em> khi cửa sổ mở mà đám đông vẫn tản đều ra.</p></div>

<h3>Chạy thử từng bước: gói Free/Pro đa cửa sổ trên Redis thật, quota theo trọng số và phòng thủ tấn công</h3>
<p>Cả ba demo dưới đây chạy thật trên máy bằng Node.js (<code>node:http</code> + <code>fetch</code>) và một tiến trình <code>redis-server</code> thật (Demo 1). Mọi khối kết quả đều được chép nguyên văn từ lần chạy thật trên máy soạn (macOS arm64, Node v22.23.3, Redis 8.2.2 — số giây <code>reset</code> theo đồng hồ UTC và mili-giây jitter ngẫu nhiên sẽ khác trên máy bạn; một lần chạy thực tế).</p>

<p><strong>Chạy Demo 1 trên máy bạn (do máy bạn không có tệp hỗ trợ nội bộ <code>cong-cu/redis-tam.mjs</code> của khoá):</strong> Demo 2 và Demo 3 chỉ dùng <code>node:http</code> và <code>fetch</code> có sẵn của Node (không cần cài gói npm). Riêng Demo 1 cần gói <code>ioredis</code> và một Redis chạy cục bộ. Script đã hỗ trợ sẵn biến môi trường <code>REDIS_URL</code> tuỳ chọn: khi truyền <code>REDIS_URL</code>, script kết nối thẳng tới Redis của bạn và hoàn toàn không import <code>../../cong-cu/redis-tam.mjs</code> (cũng không gọi <code>redisProc.tat()</code> trong <code>finally</code>):</p>

<pre><code class="language-bash"><span class="tok-comment"># 1. Tạo thư mục riêng và cài gói ioredis (chỉ cần cho Demo 1)</span>
mkdir -p demo-quota &amp;&amp; cd demo-quota &amp;&amp; npm init -y &amp;&amp; npm i ioredis

<span class="tok-comment"># 2. Bật container Redis tạm ở cổng 21420 (ở một cửa sổ terminal khác)</span>
docker run --rm -p 127.0.0.1:21420:6379 redis:7-alpine redis-server --save &quot;&quot; --appendonly no

<span class="tok-comment"># 3. Chạy Demo 1 trỏ thẳng vào Redis vừa bật (tự bỏ qua batRedisTam)</span>
REDIS_URL=redis://127.0.0.1:21420 node 01-goi-free-pro-multi-window.mjs</code></pre>

<p><em>(Nếu muốn tách hẳn một bản chạy độc lập không còn nhánh helper nào, bạn chỉ cần thay đoạn <code>if (REDIS_URL) ... else ...</code> bằng đúng một dòng <code>redis = new Redis(&#39;redis://127.0.0.1:21420&#39;, { lazyConnect: true, enableOfflineQueue: false });</code> rồi bỏ biến <code>redisProc</code> cùng dòng <code>if (redisProc) await redisProc.tat();</code> trong <code>finally</code>.)</em></p>

<h4>Demo 1 — Gói Free vs Pro đa cửa sổ trên Redis thật + Nâng cấp nóng giữa ngày</h4>
<p>Tệp <code>chay/api-gateway-3-3-quota-goi/01-goi-free-pro-multi-window.mjs</code> bật một Redis thật (<code>:21420</code>), gateway mini (<code>:21421</code>) và service giả <code>rooms-service</code> (<code>:21422</code>). Hãy chú ý đoạn script Lua nguyên tử (chép nguyên văn từ tệp đã chạy) kiểm <strong>cả hai</strong> cửa sổ (cửa sổ ngắn 2 giây để thử nhanh và cửa sổ ngày) trước khi cộng bộ đếm nào:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Trích nguyên văn từ chay/api-gateway-3-3-quota-goi/01-goi-free-pro-multi-window.mjs</span>
const LUA_MULTI_WINDOW = [
  &quot;local shortKey, dayKey = KEYS[1], KEYS[2]&quot;,
  &quot;local shortLimit, dayLimit = tonumber(ARGV[1]), tonumber(ARGV[2])&quot;,
  &quot;local shortTtl, dayTtl = tonumber(ARGV[3]), tonumber(ARGV[4])&quot;,
  &quot;local sCur = tonumber(redis.call(&#39;GET&#39;, shortKey) or &#39;0&#39;)&quot;,
  &quot;local dCur = tonumber(redis.call(&#39;GET&#39;, dayKey) or &#39;0&#39;)&quot;,
  &quot;if dCur &gt;= dayLimit then&quot;,
  &quot;  local dRemTtl = redis.call(&#39;TTL&#39;, dayKey)&quot;,
  &quot;  if dRemTtl &lt; 1 then dRemTtl = dayTtl end&quot;,
  &quot;  local sRemTtl = redis.call(&#39;TTL&#39;, shortKey)&quot;,
  &quot;  if sRemTtl &lt; 1 then sRemTtl = shortTtl end&quot;,
  &quot;  return { 0, &#39;day&#39;, sCur, dCur, sRemTtl, dRemTtl }&quot;,
  &quot;end&quot;,
  &quot;if sCur &gt;= shortLimit then&quot;,
  &quot;  local sRemTtl = redis.call(&#39;TTL&#39;, shortKey)&quot;,
  &quot;  if sRemTtl &lt; 1 then sRemTtl = shortTtl end&quot;,
  &quot;  local dRemTtl = redis.call(&#39;TTL&#39;, dayKey)&quot;,
  &quot;  if dRemTtl &lt; 1 then dRemTtl = dayTtl end&quot;,
  &quot;  return { 0, &#39;short&#39;, sCur, dCur, sRemTtl, dRemTtl }&quot;,
  &quot;end&quot;,
  &quot;sCur = redis.call(&#39;INCR&#39;, shortKey)&quot;,
  &quot;if sCur == 1 then redis.call(&#39;EXPIRE&#39;, shortKey, shortTtl) end&quot;,
  &quot;dCur = redis.call(&#39;INCR&#39;, dayKey)&quot;,
  &quot;if dCur == 1 then redis.call(&#39;EXPIRE&#39;, dayKey, dayTtl) end&quot;,
  &quot;local sRemTtl = redis.call(&#39;TTL&#39;, shortKey)&quot;,
  &quot;if sRemTtl &lt; 1 then sRemTtl = shortTtl end&quot;,
  &quot;local dRemTtl = redis.call(&#39;TTL&#39;, dayKey)&quot;,
  &quot;if dRemTtl &lt; 1 then dRemTtl = dayTtl end&quot;,
  &quot;return { 1, &#39;ok&#39;, sCur, dCur, sRemTtl, dRemTtl }&quot;,
].join(&quot;&#92;n&quot;);</code></pre>

<p>Chạy Demo 1 (máy soạn: macOS arm64, Node v22.23.3, Redis 8.2.2):</p>

<pre><code class="language-bash">node chay/api-gateway-3-3-quota-goi/01-goi-free-pro-multi-window.mjs</code></pre>

<div class="out">=== PHASE 1: FREE (3/2s, 5/day) vs PRO (10/2s, 50/day) in the SAME short window ===
free#1 -&gt; HTTP 200 | plan=free | RL=2/3(reset=2s) | win=2/3 | day=4/5 | upstreamHit=1
free#2 -&gt; HTTP 200 | plan=free | RL=1/3(reset=2s) | win=1/3 | day=3/5 | upstreamHit=2
free#3 -&gt; HTTP 200 | plan=free | RL=0/3(reset=2s) | win=0/3 | day=2/5 | upstreamHit=3
free#4 -&gt; HTTP 429 | plan=free | RL=0/3(reset=2s) | win=0/3 | day=2/5 | Retry-After=2s code=RATE_LIMIT_BURST_EXCEEDED
pro#1  -&gt; HTTP 200 | plan=pro | RL=9/10(reset=2s) | win=9/10 | day=49/50 | upstreamHit=4
pro#2  -&gt; HTTP 200 | plan=pro | RL=8/10(reset=2s) | win=8/10 | day=48/50 | upstreamHit=5
pro#3  -&gt; HTTP 200 | plan=pro | RL=7/10(reset=2s) | win=7/10 | day=47/50 | upstreamHit=6
pro#4  -&gt; HTTP 200 | plan=pro | RL=6/10(reset=2s) | win=6/10 | day=46/50 | upstreamHit=7

=== PHASE 2: WAIT FOR NEXT SHORT WINDOW -&gt; FREE HITS DAILY QUOTA (5/day) ===
free#5 -&gt; HTTP 200 | plan=free | RL=1/5(reset=23054s) | win=2/3 | day=1/5 | upstreamHit=8
free#6 -&gt; HTTP 200 | plan=free | RL=0/5(reset=23054s) | win=1/3 | day=0/5 | upstreamHit=9
free#7 -&gt; HTTP 429 | plan=free | RL=0/5(reset=23054s) | win=1/3 | day=0/5 | Retry-After=23054s code=DAILY_QUOTA_EXCEEDED

=== PHASE 3: HOT UPGRADE free-student (free -&gt; pro) MID-DAY ===
free-&gt;pro#8 -&gt; HTTP 200 | plan=pro | RL=7/10(reset=2s) | win=7/10 | day=44/50 | upstreamHit=10
free-&gt;pro#9 -&gt; HTTP 200 | plan=pro | RL=6/10(reset=2s) | win=6/10 | day=43/50 | upstreamHit=11
total upstream hits on rooms-service: 11 (blocked 429s never reached backend)</div>

<p>Đọc kỹ từng chi tiết nhảy số trong output thật đó:</p>
<ul>
  <li><strong>Pha 1:</strong> Ở lượt <code>free#4</code>, gateway chặn bằng <code>429</code> với <code>Retry-After=2s</code> (<code>RATE_LIMIT_BURST_EXCEEDED</code>) — và hãy nhìn <code>day=2/5</code>: số lượt ngày đứng yên ở <code>2/5</code> vì script Lua không trừ oan quota ngày khi cửa sổ ngắn đã chặn! Trong lúc đó <code>pro#1..#4</code> chạy êm ru theo hạn mức riêng <code>10/2s</code> và <code>50/ngày</code>.</li>
  <li><strong>Pha 2:</strong> Sau 2 giây cửa sổ ngắn mở lại, <code>free#5</code> và <code>free#6</code> đi qua — và hãy nhìn <code>RL=1/5(reset=23054s)</code>! Vì số lượt ngày còn lại (<code>1</code>) giờ chặt hơn cửa sổ ngắn (<code>2</code>), họ header tóm tắt <code>RateLimit-*</code> tự động chuyển sang báo trần ngày (số giây còn lại tới <code>00:00 UTC</code> = <code>07:00 sáng</code> giờ Việt Nam). Tới <code>free#7</code>, dù <code>win=1/3</code> vẫn còn chỗ, hạn mức ngày chặn cứng với <code>Retry-After=23054s</code> và mã lỗi <code>DAILY_QUOTA_EXCEEDED</code>.</li>
  <li><strong>Pha 3:</strong> Ngay khi <code>free-student</code> được nâng gói sang <code>pro</code>, lượt <code>free-&gt;pro#8</code> lọt qua <code>200</code> ngay lập tức với <code>day=44/50</code> (bảo toàn 5 lượt đã dùng lúc còn gói Free cộng thêm lượt #8 = 6/50), và tổng <code>upstreamHit</code> ở <code>rooms-service</code> chỉ đúng <code>11</code> — không một lượt <code>429</code> nào chạm được xuống backend!</li>
</ul>

<h4>Demo 2 — Hạn mức theo trọng số chi phí (mô phỏng <code>response-ratelimiting</code>) &amp; Client thông minh xử lý <code>429</code></h4>
<p>Tệp <code>chay/api-gateway-3-3-quota-goi/02-weighted-quota-va-client-429.mjs</code> đặt hai backend sau gateway <code>:21424</code>: <code>rooms-service (:21425)</code> báo <code>X-Kong-Limit: credits=1</code>, còn <code>ai-service (:21426)</code> báo <code>X-Kong-Limit: credits=4</code>. Sau đó Pha 2 đối chiếu trực tiếp Smart Client (tôn trọng <code>Retry-After</code> + jitter dương + trần chờ 10 giây) với Blind Client (thử lại mù quáng):</p>

<pre><code class="language-javascript"><span class="tok-comment">// Trích từ chay/api-gateway-3-3-quota-goi/02-weighted-quota-va-client-429.mjs</span>
const retryAfterSec = Number(res.headers.get(&#39;retry-after&#39;) || &#39;1&#39;);
const body = await res.json();
if (retryAfterSec &gt; maxRetryWaitSec) {
  return {
    status: 429,
    attempts,
    stoppedReason: &#39;aborted-immediately (Retry-After=&#39; + retryAfterSec + &#39;s &gt; cap &#39; + maxRetryWaitSec + &#39;s, code=&#39; + body.error_code + &#39;)&#39;,
  };
}
<span class="tok-comment">// Jitter dương: TUYỆT ĐỐI không ngủ ít hơn Retry-After!</span>
const jitterMs = Math.floor(Math.random() * 250);
const waitMs = retryAfterSec * 1000 + jitterMs;
await sleep(waitMs);</code></pre>

<p>Chạy Demo 2 (máy soạn: macOS arm64, Node v22.23.3):</p>

<pre><code class="language-bash">node chay/api-gateway-3-3-quota-goi/02-weighted-quota-va-client-429.mjs</code></pre>

<div class="out">=== PHASE 1: WEIGHTED / COST-BASED QUOTA (Kong response-ratelimiting pattern, budget=6 credits/day) ===
#1 GET /api/rooms   -&gt; HTTP 200 | cost=1 | creditsRem=5/6 | aiBackendCalls=0
#2 POST /api/ai/ask -&gt; HTTP 200 | cost=4 | creditsRem=1/6 | aiBackendCalls=1
#3 POST /api/ai/ask -&gt; HTTP 200 | cost=4 | creditsRem=0/6 | aiBackendCalls=2
#4 POST /api/ai/ask -&gt; HTTP 429 | cost=- | creditsRem=0/6 | code=CREDIT_QUOTA_EXCEEDED Retry-After=23054s
#5 GET /api/rooms   -&gt; HTTP 429 | cost=- | creditsRem=0/6 | code=CREDIT_QUOTA_EXCEEDED Retry-After=23054s

=== PHASE 2: SMART CLIENT (reads Retry-After + maxWait cap) vs BLIND RETRY ===
  [smart-client] attempt#1 got 429 (RATE_LIMIT_BURST_EXCEEDED), Retry-After=2s -&gt; sleeping 2071ms (positive jitter)
2A. Short-window 429 -&gt; status=200 | attempts=2 | outcome=success
2B. Daily-quota 429  -&gt; status=429 | attempts=1 | outcome=aborted-immediately (Retry-After=28800s &gt; cap 10s, code=DAILY_QUOTA_EXCEEDED)
2C. Blind client on daily-quota 429 -&gt; wasted 4/4 useless 429 calls (creates retry storm!)</div>

<p>Output phơi bày hai chi tiết kỹ thuật rất thực tế:</p>
<ul>
  <li><strong>Điểm tinh tế &quot;trừ sau khi nhận response&quot; của <code>response-ratelimiting</code> (Pha 1, lượt #3):</strong> Trước lượt #3, khách còn <code>1/6</code> credit — tức là vẫn <code>&gt; 0</code>! Vì gateway chưa thể biết trước câu hỏi AI lần này tốn 4 điểm cho tới khi <code>ai-service</code> trả về <code>X-Kong-Limit: credits=4</code>, lượt #3 vẫn chạy xong rồi đẩy số dùng lên <code>9/6</code> (vượt tối đa 1 lượt), sau đó lượt #4 và #5 bị cắt phăng ngay ngoài cửa bằng <code>429</code> cùng <code>Retry-After=23054s</code> (đúng số giây còn lại tới <code>00:00 UTC</code> như Demo 1), giữ cứng <code>aiBackendCalls=2</code>. Nếu bạn muốn <em>không vượt dù chỉ 1 lượt</em> cho API siêu đắt, hãy ghép thêm bước kiểm số dư tối thiểu trước khi chuyển tiếp (bài tập thực hành số 3 bên dưới!).</li>
  <li><strong>Smart Client vs Blind Client (Pha 2):</strong> Gặp <code>429</code> cửa sổ ngắn (<code>2A</code>), client thông minh ngủ <code>2071 ms</code> (<code>2000 ms</code> + <code>71 ms</code> jitter dương) rồi thử lại thành công <code>200</code> ngay lần #2. Gặp <code>429</code> hết quota ngày (<code>2B</code>), nó thấy <code>Retry-After=28800s &gt; 10s</code> nên dừng ngay sau đúng <code>1</code> lượt thay vì xả thêm <code>4/4</code> lượt rác như Blind Client (<code>2C</code>).</li>
</ul>

<h4>Demo 3 — Góc kẻ xấu (chỉ chạy trên <code>127.0.0.1</code>): Farm key Free, giả mạo header gói &amp; thiếu CORS Expose</h4>
<p>Tệp <code>chay/api-gateway-3-3-quota-goi/03-attack-quota-bypass-va-phong-thu.mjs</code> cho thấy sự khác biệt trực tiếp giữa gateway yếu (<code>:21427</code>) và gateway an toàn (<code>:21428</code>) trước ba kịch bản ngoài đời thật (chỉ đánh <code>127.0.0.1</code>). Lưu ý về Kiểm tra 3: <code>fetch</code> của Node không áp cơ chế chặn CORS của trình duyệt và luôn đọc được mọi header thô, nên demo chỉ kiểm xem gateway có gửi <code>Access-Control-Expose-Headers</code> hay không và xác nhận <code>safeGateway</code> phát đủ cả 6 header hạn mức (<code>6/6</code>); hành vi <code>res.headers.get(&#39;retry-after&#39;) === null</code> là quy tắc của trình duyệt, bạn có thể tự thử bằng <code>fetch()</code> trong Chrome DevTools từ một trang khác origin:</p>

<pre><code class="language-bash">node chay/api-gateway-3-3-quota-goi/03-attack-quota-bypass-va-phong-thu.mjs</code></pre>

<div class="out">=== ATTACK 1: FREE-TIER KEY FARMING (5 free keys x 3 calls = 15 calls from 1 IP) ===
vulnGateway (consumer-only)      -&gt; allowed=15/15 (all 5 fake accounts farmed free AI!)
safeGateway (consumer + IP cap=6)-&gt; allowed=6/15 | blockedByIpCap=9

=== ATTACK 2: HEADER SPOOFING (free key sends forged &quot;X-Plan: pro&quot;, 6 calls) ===
vulnGateway (trusts X-Plan) -&gt; [200, 200, 200, 200, 200, 200] (spoofed into Pro limit=20!)
safeGateway (ignores X-Plan)-&gt; [200, 200, 200, 429, 429, 429] (enforced Free limit=3!)

=== CHECK 3: CORS EXPOSE HEADER &amp; EMITTED RATE-LIMIT HEADERS ===
vulnGateway Access-Control-Expose-Headers -&gt; MISSING (Node fetch still sees raw headers; browser JS gets null per CORS spec)
safeGateway Access-Control-Expose-Headers -&gt; RateLimit-Limit, RateLimit-Remaining, RateLimit-Reset, Retry-After, X-RateLimit-Limit-Day, X-RateLimit-Remaining-Day
safeGateway HTTP 429 emitted 6/6 exposed headers (Retry-After=23052s, RL=0/3, reset=23052s)</div>

<h4>Cấu hình Kong 3.9 OSS tương ứng (<code>kong.yml</code> khai báo DB-less + lệnh <code>curl</code>)</h4>
<p><em>(Lưu ý: đoạn này chưa chạy trên máy soạn vì máy soạn không cài Docker và Kong, nên không kèm khối <code>.out</code>; hành vi đa cửa sổ, trừ credit theo trọng số và mở header CORS tương đương đã chạy thật ở Demo 1–3 phía trên.)</em></p>

<pre><code class="language-yaml"><span class="tok-comment"># kong.yml — Kong 3.9 OSS chế độ DB-less (_format_version: &quot;3.0&quot;)</span>
<span class="tok-comment"># Phân gói Free / Pro đa cửa sổ + response-ratelimiting + mở header CORS</span>
<span class="tok-comment"># (chưa chạy trên máy soạn — chạy trên máy bạn bằng Docker Compose cùng kong:3.9 và redis:7-alpine)</span>
_format_version: &quot;3.0&quot;

services:
  - name: rooms-service
    url: http://rooms-service:3001
    routes:
      - name: rooms-route
        paths: [&quot;/api/rooms&quot;]
        strip_path: false

  - name: ai-service
    url: http://ai-service:3002
    routes:
      - name: ai-route
        paths: [&quot;/api/ai&quot;]
        strip_path: false
        plugins:
          <span class="tok-comment"># Hạn mức theo chi phí: ai-service trả về header &quot;X-Kong-Limit: credits=4&quot;</span>
          - name: response-ratelimiting
            config:
              header_name: X-Kong-Limit
              limit_by: consumer
              policy: redis
              redis_host: redis
              redis_port: 6379
              redis_timeout: 150
              fault_tolerant: false
              hide_client_headers: false
              limits:
                credits:
                  day: 20

consumers:
  - username: free-student
    keyauth_credentials:
      - key: lf_live_free_an
    plugins:
      - name: rate-limiting
        config:
          minute: 3
          day: 5
          limit_by: consumer
          policy: redis
          redis_host: redis
          redis_port: 6379
          redis_timeout: 150
          fault_tolerant: true
          hide_client_headers: false

  - username: pro-lab
    keyauth_credentials:
      - key: lf_live_pro_lab1
    plugins:
      - name: rate-limiting
        config:
          minute: 60
          day: 5000
          limit_by: consumer
          policy: redis
          redis_host: redis
          redis_port: 6379
          redis_timeout: 150
          fault_tolerant: true
          hide_client_headers: false

plugins:
  <span class="tok-comment"># Kiểm API key trước để xác định Consumer rồi mới chạy rate-limiting theo Consumer</span>
  - name: key-auth
    config:
      key_names: [&quot;X-API-Key&quot;]
      key_in_query: false
      hide_credentials: true
      run_on_preflight: false

  <span class="tok-comment"># Lưới đỡ mặc định: Consumer mới chưa gắn gói riêng vẫn bị chặn ở mức Free</span>
  - name: rate-limiting
    config:
      minute: 3
      day: 5
      limit_by: consumer
      policy: redis
      redis_host: redis
      redis_port: 6379
      redis_timeout: 150
      fault_tolerant: true

  <span class="tok-comment"># Mở quyền đọc header RateLimit &amp; Retry-After cho frontend chạy trên trình duyệt</span>
  - name: cors
    config:
      origins: [&quot;https://app.labflow.example&quot;]
      exposed_headers:
        - RateLimit-Limit
        - RateLimit-Remaining
        - RateLimit-Reset
        - Retry-After
        - X-RateLimit-Limit-Minute
        - X-RateLimit-Remaining-Minute
        - X-RateLimit-Limit-Day
        - X-RateLimit-Remaining-Day</code></pre>

<p>Khi cụm Docker trên máy bạn (<code>kong:3.9</code> + <code>redis:7-alpine</code> + hai service giả) đã chạy, hãy kiểm thử hai gói bằng <code>curl -i</code> (chưa chạy trên máy soạn):</p>

<pre><code class="language-bash"><span class="tok-comment"># 1. Gọi 4 lần bằng khoá Free (trần: 3/phút, 5/ngày)</span>
for i in 1 2 3 4; do
  echo &quot;=== Free #$i ===&quot;
  curl -i -s http://127.0.0.1:8000/api/rooms -H &quot;X-API-Key: lf_live_free_an&quot; | grep -iE &quot;^(HTTP/|RateLimit-|X-RateLimit-|Retry-After)&quot;
done

<span class="tok-comment"># 2. Gọi bằng khoá Pro (trần: 60/phút, 5000/ngày)</span>
curl -i -s http://127.0.0.1:8000/api/rooms -H &quot;X-API-Key: lf_live_pro_lab1&quot; | grep -iE &quot;^(HTTP/|RateLimit-|X-RateLimit-)&quot;</code></pre>

<p><strong>Những gì bạn sẽ thấy trên máy mình:</strong> Với <code>free-student</code>, lượt #1–#3 trả <code>HTTP/1.1 200 OK</code> kèm <code>X-RateLimit-Limit-Minute: 3</code>, <code>X-RateLimit-Remaining-Minute</code> đếm lùi <code>2 → 1 → 0</code>, và <code>X-RateLimit-Limit-Day: 5</code>, <code>X-RateLimit-Remaining-Day</code> đếm lùi <code>4 → 3 → 2</code>, song song với bộ header tóm tắt <code>RateLimit-Limit</code>, <code>RateLimit-Remaining</code>, <code>RateLimit-Reset</code>. Lượt #4 bị chặn bằng <code>HTTP/1.1 429 Too Many Requests</code> kèm <code>Retry-After</code> (số giây còn lại trong phút hiện tại) và thân JSON cố định <code>{&quot;message&quot;:&quot;API rate limit exceeded&quot;}</code>. Ngay sau đó, gọi bằng <code>lf_live_pro_lab1</code> trả ngay <code>HTTP/1.1 200 OK</code> với <code>X-RateLimit-Limit-Minute: 60</code> và <code>X-RateLimit-Limit-Day: 5000</code>.</p>
<p><strong>Điểm khác biệt quan trọng so với Demo 1–2:</strong> Plugin <code>rate-limiting</code> của Kong 3.9 OSS luôn trả đúng một thân JSON cố định <code>{&quot;message&quot;:&quot;API rate limit exceeded&quot;}</code> dù khách chạm trần phút HAY cạn quota ngày — trong <code>kong.yml</code> hoàn toàn <em>không</em> có trường <code>error_code</code> sẵn. Khi nói chuyện với Kong OSS thật, client phân biệt <code>429</code> bùng nổ ngắn với hết quota ngày bằng <strong>độ lớn của <code>Retry-After</code></strong> và kiểm <strong><code>X-RateLimit-Remaining-Day: 0</code></strong>. Nếu cần trả mã lỗi JSON riêng (như <code>RATE_LIMIT_BURST_EXCEEDED</code> vs <code>DAILY_QUOTA_EXCEEDED</code>), bạn phải gắn thêm plugin <code>post-function</code> của Kong hoặc xử lý ở một lớp ngoài/BFF (chưa chạy trong bài này).</p>

<h3>Góc kẻ xấu, sự cố thật và cách gia cố hệ thống gói API</h3>
<p>Chuẩn <strong>OWASP API4:2023 (Unrestricted Resource Consumption — Tiêu thụ tài nguyên không giới hạn)</strong> xếp việc thiếu hạn mức hoặc thiết kế hạn mức sơ sài vào nhóm lỗ hổng nghiêm trọng nhất — nhấn mạnh rằng chỉ đếm số request mà bỏ qua <em>chi phí thực tế của từng request</em> (như gọi mô hình AI, xuất dữ liệu hàng loạt, gửi SMS) sẽ mở đường cho kẻ xấu đốt sạch ngân sách vận hành ngay cả khi vẫn nằm trong giới hạn lượt gọi.</p>
<ul>
  <li><strong>Đòn 1 — Farm tài khoản Free hàng loạt (và cảnh báo chặn oan do NAT/CGNAT):</strong> Kẻ xấu viết script đăng ký 50 email rác để gom 50 API key Free rồi gộp quota ngày lại dùng chùa. Ghép thêm trần an toàn theo IP lên trên giới hạn Consumer cho gói Free (Demo 3 Đòn 1) giúp hãm nạn farm từ một máy, <strong>nhưng phải hết sức cẩn thận bẫy false positive do NAT/CGNAT!</strong> Cả một lớp học, ký túc xá, văn phòng công ty hay chính &quot;đối tác toàn trường (Enterprise university campus)&quot; ở đầu bài thường dùng chung <em>một</em> địa chỉ IPv4 công cộng — nếu đặt trần IP cứng và thấp như <code>FREE_IP_CAP = 6</code> (Demo 3 cố tình để nhỏ cho ngắn output), sinh viên hợp lệ sẽ bị chặn oan hàng loạt. Ngoài production, hãy đặt trần IP <strong>cao và mềm hơn nhiều</strong> so với trần từng consumer, dùng nó chủ yếu làm <strong>tín hiệu cảnh báo bất thường</strong> và kết hợp chặt với bước xác minh lúc đăng ký (email trường/SĐT/CAPTCHA). Đồng thời lưu ý rằng <code>req.socket.remoteAddress</code> trong Demo 3 chỉ đúng khi chạy trực tiếp trên <code>127.0.0.1</code>; đứng sau load balancer hay CDN, nó sẽ trả về <strong>IP của chính proxy</strong> và chặn sạch mọi người! Trên Kong, phải cấu hình <code>trusted_ips</code> (dải CIDR của LB/VPC qua <code>KONG_TRUSTED_IPS</code>), <code>real_ip_header</code> (như <code>X-Forwarded-For</code> hoặc <code>X-Real-IP</code>) và <code>real_ip_recursive: on</code> rồi mới tin <code>X-Forwarded-For</code> để lấy IP thật của client.</li>
  <li><strong>Đòn 2 — Rút ruột endpoint đắt tiền:</strong> Nếu gói Free cho chung 1.000 lượt/ngày cho mọi đường dẫn, kẻ xấu dồn trọn 1.000 lượt vào <code>POST /api/ai/ask</code> thay vì <code>GET /api/rooms</code>. <em>Cách phòng:</em> tách hạn mức riêng thật chặt cho endpoint đắt tiền HOẶC trừ điểm theo chi phí bằng <code>response-ratelimiting</code> (Demo 2 Pha 1) và đặt <code>fault_tolerant: false</code> cho các route chạm ví tiền (Bài 3.2).</li>
  <li><strong>Đòn 3 — Giả mạo header gói hoặc đi cửa sau bỏ qua gateway:</strong> Nếu backend tin header <code>X-Plan</code> từ client hoặc vẫn mở cổng thẳng ra ngoài không qua gateway, mọi gói Free/Pro trở thành vô nghĩa. Trên Kong, plugin <code>key-auth</code> tự gắn header danh tính tin cậy như <code>X-Consumer-Username</code>, <strong>nhưng KHÔNG tự xoá các header tuỳ biến như <code>X-Plan</code> hay <code>X-Consumer-Plan</code> do client gửi lên!</strong> <em>Cách phòng:</em> khoá chặt service phía sau bằng mạng nội bộ + mTLS (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-2-4-acl-mtls">Bài 2.4</a>), và dùng plugin <code>request-transformer</code> (có sẵn trong <code>kong:3.9</code> OSS; chạy <code>remove</code> trước <code>add</code>) để xoá sạch header gói giả của client rồi gắn lại đúng gói của Consumer đã xác thực (đoạn dưới đây <em>không chạy trong bài</em> — cần Docker + <code>kong:3.9</code>):</li>
</ul>

<pre><code class="language-yaml"><span class="tok-comment"># Đoạn bổ sung vào kong.yml — plugin request-transformer của Kong 3.9 OSS (không chạy trong bài)</span>
<span class="tok-comment"># Lưu ý: Kong chạy remove TRƯỚC add; plugin gắn trên Consumer ghi đè Global nên giữ remove ở cả hai!</span>
plugins:
  - name: request-transformer
    config:
      remove:
        headers: [&quot;X-Plan&quot;, &quot;X-Consumer-Plan&quot;]
      add:
        headers: [&quot;X-Consumer-Plan:free&quot;]

consumers:
  - username: pro-lab
    plugins:
      - name: request-transformer
        config:
          remove:
            headers: [&quot;X-Plan&quot;, &quot;X-Consumer-Plan&quot;]
          add:
            headers: [&quot;X-Consumer-Plan:pro&quot;]</code></pre>

<div class="note-ct"><strong>Liên hệ thực tế từ cuongthai.com:</strong> Các chốt bảo vệ chi phí AI đang chạy thật trên <code>cuongthai.com</code> rất gần với ý của bài này (dù đặt ở lớp chốt token/tiền nội bộ chứ không phải bảng gói Free/Pro của API Gateway — xem thêm <a href="/courses/llm-apps/learn?lessonSlug=llm-6-2-uoc-luong-chi-phi">LLM Apps 6.2 về ước lượng và đặt trần chi phí</a> và <a href="/courses/llm-apps/learn?lessonSlug=llm-6-3-rate-limit">LLM Apps 6.3</a>):
  <ul>
    <li><strong>Trần token theo người/ngày ≈ quota ngày (luôn có trần mặc định an toàn):</strong> <code>cuongthai.com</code> đặt sẵn trần token theo người/ngày ngay cả khi quên khai báo biến môi trường — và mặc định <em>TẮT</em> việc AI chạy nền, sau một lần quên biến môi trường khiến hệ thống tự sinh bản tin mỗi sáng và tự tính tiền.</li>
    <li><strong>Trần tiền theo ngày hai mức (mềm / cứng) ≈ cắt theo trọng số chi phí:</strong> chạm mức mềm thì cắt các việc chạy nền trước, chạm mức cứng mới cắt toàn bộ lượt gọi AI.</li>
    <li><strong>Số lượt gọi KHÔNG suy ra được chi phí thật:</strong> đo thực tế trên cổng LLM của <code>cuongthai.com</code> cho thấy một model tưởng rẻ trên bảng giá lẻ lại đắt hơn nhiều lần trong vòng lặp gọi tool vì cổng bọc thêm hàng nghìn token ẩn mỗi vòng, còn model GPT tính tiền cả <code>reasoning_tokens</code> (token suy luận người dùng không thấy) — và có model (đã loại bỏ) không tôn trọng <code>max_tokens</code> khiến mọi trần chi phí ngây thơ trở nên vô hiệu!</li>
  </ul>
</div>

<div class="callout danger"><p><strong>Bài học từ sự cố thật — Meta/Facebook (04/10/2021):</strong> Theo bài kỹ thuật chính thức của Meta, một lệnh trong đợt bảo trì định kỳ đã cắt kết nối mạng xương sống, công cụ kiểm duyệt có lỗi nên không chặn được lệnh sai, kéo theo máy chủ DNS tự rút quảng bá BGP trên toàn cầu. Chiếu bài học đó sang bảng hạn mức API: <strong>chỉ một dòng gõ nhầm trong bảng gói</strong> (ví dụ gõ <code>day: 5</code> thay vì <code>day: 50000</code> cho gói Pro, hoặc lỡ tay xoá khối plugin ghi đè của khách hàng trong <code>kong.yml</code>) sẽ lập tức khoá sạch khách trả tiền bằng <code>429</code> trên toàn hệ thống nếu thay đổi không đi qua review Git, kiểm tra tự động trong CI và thử trên staging trước!</p></div>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Hạn mức mặc định an toàn ở mọi nơi</div><div class="lz-nsub">Mọi route và Consumer mới đều tự kế thừa trần Free an toàn — một dòng quên cấu hình không bao giờ mở toang vòi nước không giới hạn.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Kiểm soát đa trục (Tốc độ + Ngân sách + Chi phí)</div><div class="lz-nsub">Ghép giới hạn ngắn hạn (<code>minute</code>) với quota dài hạn (<code>day</code>/<code>month</code>), và bổ sung hạn mức trọng số (<code>response-ratelimiting</code>) cho route AI/xuất dữ liệu nặng.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Hợp đồng rõ ràng &amp; mở header CORS</div><div class="lz-nsub">Trả đủ <code>RateLimit-*</code>, <code>X-RateLimit-*</code> và <code>Retry-After</code> (cộng thêm <code>error_code</code> tuỳ chọn qua <code>post-function</code> hoặc lớp ngoài) để client tách bạch bùng nổ ngắn với hết quota ngày — và mở qua <code>Access-Control-Expose-Headers</code> cho SPA.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Phòng thủ nhiều lớp chống lạm dụng gói</div><div class="lz-nsub">Ghép quota theo consumer với trần IP cao và mềm làm tín hiệu cảnh báo (tránh chặn oan NAT/CGNAT, cấu hình đúng <code>trusted_ips</code>) + xác minh đăng ký, xoá header gói giả bằng <code>request-transformer</code>, và duyệt bảng gói qua GitOps CI.</div></div></div>
</div>

<h3>Ở công ty làm thế nào</h3>
<ul>
  <li><strong>Bảng gói nằm trong Git và có bước kiểm tự động trong CI:</strong> Không bao giờ sửa tay hạn mức qua Admin API mở ra Internet! Định nghĩa các gói Free/Pro/Enterprise trong Git, dùng script sinh <code>kong.yml</code> hoặc <code>deck</code> qua CI, chạy test kiểm chốt an toàn (ví dụ bắt buộc <code>pro.day &gt; free.day &gt; 0</code>) và thử trên staging trước khi đẩy lên production.</li>
  <li><strong>Tự động hoá nâng cấp Free → Pro bằng webhook thanh toán:</strong> Ngay khi Stripe/VNPay xác nhận thanh toán thành công, service thanh toán cập nhật hạng gói của Consumer và nạp lại cấu hình gateway để bộ đếm Redis mở rộng trần ngay lập tức, khách không phải chờ qua nửa đêm.</li>
  <li><strong>Biến chỉ số <code>429</code> thành cả cảnh báo bảo mật lẫn cơ hội doanh thu:</strong> Theo dõi tỉ lệ <code>429</code> và độ trễ p95 theo từng route và từng consumer (học kỹ ở <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-5-2-metrics">Bài 5.2</a>). Khi một khách Pro thật chạm 80% quota ngày suốt ba ngày liền, hệ thống gửi email gợi ý nâng gói (tăng doanh thu!); còn khi 20 key Free cùng một dải mạng dính <code>429</code> đồng loạt, hệ thống báo động chống lạm dụng (xem tiếp ở <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-3-4-kich-thuoc-bot">Bài 3.4</a> và sẽ học kỹ ở khoá <a href="/courses/ddos-protection">DDoS Protection</a>).</li>
  <li><strong>Luôn có phương án quay lui (rollback) và kênh mở rộng khẩn cấp:</strong> Chỉ cần một lệnh revert commit Git để hoàn tác bảng gói lỗi, đồng thời chuẩn bị sẵn quy trình nâng trần tạm thời cho khách Enterprise khi họ chạy chiến dịch bất ngờ.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>[Intern / Fresher] &quot;Rate limiting khác gì API quota, và khi người dùng vượt trần thì nên trả mã HTTP cùng những header nào?&quot;</strong>
    <ul>
      <li><em>Câu trả lời mẫu:</em> Rate limiting kiểm soát tốc độ ngắn hạn (lượt/giây hoặc lượt/phút) để bảo vệ máy chủ khỏi đợt bùng nổ; API quota kiểm soát tổng mức tiêu thụ dài hạn (ngày/tháng) để phân gói thương mại như Free/Pro. Cả hai đều trả mã <code>429 Too Many Requests</code> (RFC 6585) kèm header <code>Retry-After</code>, cùng các header minh bạch như <code>RateLimit-Limit</code>, <code>RateLimit-Remaining</code>, <code>RateLimit-Reset</code> và họ <code>X-RateLimit-*</code> theo đơn vị (có thể gắn thêm JSON <code>error_code</code> nếu viết ngoài plugin <code>rate-limiting</code> mặc định của Kong).</li>
      <li><em>Câu hỏi đào sâu &quot;vì sao&quot;:</em> &quot;Sao không trả <code>403 Forbidden</code> khi khách Free dùng hết quota ngày?&quot; → <code>403</code> mang nghĩa không có quyền vĩnh viễn; <code>429</code> + <code>Retry-After</code> mới phản ánh đúng rằng tài nguyên bị hạn chế tạm thời và sẽ mở lại ở mốc thời gian cụ thể (hoặc ngay khi nâng gói).</li>
      <li><em>Lỗi hay gặp:</em> Trả <code>200 OK</code> kèm <code>{&quot;error&quot;:&quot;hết lượt&quot;}</code> hoặc trả <code>500</code> — làm hỏng sạch công cụ giám sát HTTP, cache và mọi thư viện retry tiêu chuẩn.</li>
    </ul>
  </li>
  <li><strong>[1–2 năm] &quot;Một khách có cả giới hạn 60 lượt/phút lẫn 1.000 lượt/ngày. Gateway đếm thế nào cho đúng và client phải xử lý hai loại 429 đó khác nhau ra sao?&quot;</strong>
    <ul>
      <li><em>Câu trả lời mẫu:</em> Kiểm cả hai cửa sổ nguyên tử (bằng một script Lua Redis) trước khi cộng bộ đếm, để request bị chặn bởi trần phút không trừ oan vào quota ngày. Gửi <code>Retry-After</code> khớp đúng cửa sổ vừa chạm kèm <code>X-RateLimit-Remaining-Day</code> (và tuỳ chọn thêm <code>error_code</code> qua gateway tuỳ biến hoặc <code>post-function</code>, vì plugin <code>rate-limiting</code> của Kong OSS chỉ trả một thân cố định). Phía client chỉ tự retry kèm jitter dương khi <code>Retry-After</code> nằm trong ngưỡng chờ ngắn (vd &le; 60 giây) và số lượt ngày còn &gt; 0; nếu <code>Retry-After</code> lên tới nhiều giờ hoặc <code>X-RateLimit-Remaining-Day: 0</code> thì dừng ngay và hiển thị thông báo nâng gói.</li>
      <li><em>Câu hỏi đào sâu &quot;vì sao&quot;:</em> &quot;Vì sao ứng dụng React gọi API khác domain thấy <code>Retry-After</code> trong Chrome DevTools nhưng <code>res.headers.get(&#39;retry-after&#39;)</code> lại ra <code>null</code>?&quot; → Vì gateway thiếu <code>Access-Control-Expose-Headers</code> trong cấu hình CORS.</li>
      <li><em>Lỗi hay gặp:</em> Trừ bớt jitter làm thời gian chờ nhỏ hơn <code>Retry-After</code> (dậy quá sớm dính tiếp <code>429</code>) hoặc cho client cứ retry 5 lần vào endpoint đã cạn quota ngày.</li>
    </ul>
  </li>
  <li><strong>[2–3 năm] &quot;API của bạn vừa có <code>GET /rooms</code> rất nhẹ vừa có <code>POST /ai/ask</code> gọi LLM rất tốn tiền. Vì sao đếm số request đơn thuần thất bại, và làm thế nào trên Kong?&quot;</strong>
    <ul>
      <li><em>Câu trả lời mẫu:</em> Đếm mọi request đều bằng 1 khiến khách Free dồn toàn bộ hạn mức vào gọi AI đắt tiền, gây thất thoát tài chính trực tiếp (OWASP API4:2023). Cần đặt hạn mức riêng thật chặt cho <code>/api/ai</code> (kèm <code>fault_tolerant: false</code> để Redis sập không mở toang ví tiền) hoặc dùng hạn mức theo trọng số bằng plugin <code>response-ratelimiting</code> của Kong nơi backend AI báo chi phí thực qua header <code>X-Kong-Limit</code>.</li>
      <li><em>Câu hỏi đào sâu &quot;vì sao&quot;:</em> &quot;<code>response-ratelimiting</code> có điểm yếu gì khi khách còn đúng 1 credit mà gửi prompt tốn 4 credit?&quot; → Vì chi phí chỉ biết sau khi upstream trả lời, lượt đang chạy đó có thể lố nhẹ 1 lượt trước khi các lượt sau bị chặn <code>429</code>; nếu cần khoá cứng tuyệt đối thì ghép thêm kiểm số dư tối thiểu trước khi chuyển tiếp hoặc chốt theo token ở tầng service.</li>
      <li><em>Lỗi hay gặp:</em> Nghĩ mỗi lượt gọi AI tốn chi phí cố định mà quên độ dài prompt, vòng lặp tool và token suy luận ẩn.</li>
    </ul>
  </li>
  <li><strong>[3+ năm / Senior System Design] &quot;Thiết kế hệ thống quota đa gói cho 100.000 khách API (Free/Pro/Enterprise) sao cho nâng gói có hiệu lực trong vài giây và hạn chế nạn farm key Free.&quot;</strong>
    <ul>
      <li><em>Câu trả lời mẫu:</em> Tách rời <em>bộ đếm đã dùng</em> trong Redis (khoá <code>consumer_id + window_bucket</code>) khỏi <em>siêu dữ liệu gói</em> (bảng gói → trần, cache trên RAM gateway với TTL ngắn hoặc đẩy qua event bus/nạp khai báo) để nâng cấp Free → Pro mở khoá tức thì mà vẫn giữ đủ lịch sử tiêu thụ trong ngày. Chồng thêm trần IP/ASN và bước xác minh đăng ký lên gói Free để chống farm. Ở lưu lượng cực lớn, ghép đồng bộ định kỳ (Bài 3.2) cho route đọc nhẹ, giữ kiểm Redis đồng bộ cho route đụng ví tiền, và đẩy chỉ số theo consumer sang Prometheus/Grafana (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-9-1-phong-van">Bài 9.1</a>).</li>
      <li><em>Câu hỏi đào sâu &quot;vì sao&quot;:</em> &quot;Nên reset quota ngày cho tất cả mọi người lúc 00:00 UTC hay theo chu kỳ riêng của từng khách?&quot; → 00:00 UTC dễ cài và dễ giải thích nhưng hay gây đợt tăng đột biến lúc nửa đêm (&quot;midnight thundering herd&quot;); giãn mốc reset theo giờ đăng ký của từng khách làm mượt tải hơn nhưng phải lưu thêm độ lệch chu kỳ của từng consumer.</li>
      <li><em>Lỗi hay gặp:</em> Nhúng thẳng hạn mức gói vào tên khoá Redis hoặc xoá sạch khoá đếm khi nâng gói, làm mất dấu kiểm toán và rối đồng bộ cache.</li>
    </ul>
  </li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
  <ol>
    <li>Mở tệp <code>chay/api-gateway-3-3-quota-goi/01-goi-free-pro-multi-window.mjs</code> (trên máy bạn, cài <code>ioredis</code>, bật Redis bằng Docker ở cổng <code>21420</code> rồi chạy với <code>REDIS_URL=redis://127.0.0.1:21420</code>) và thêm một Consumer thứ ba dùng gói <code>enterprise</code> đã khai báo sẵn trong <code>PLANS</code> (<code>shortLimit: 30, dayLimit: 500</code>). Chạy lại script và kiểm tra hai header <code>X-RateLimit-Limit-Window</code> và <code>X-RateLimit-Limit-Day</code> hiện đúng cùng với <code>free-student</code> và <code>pro-lab</code>.</li>
    <li>Vẫn trong <code>chay/api-gateway-3-3-quota-goi/01-goi-free-pro-multi-window.mjs</code>, thêm Pha 4 thử <strong>hạ gói giữa ngày</strong> (<code>pro → free</code>) sau khi <code>pro-lab</code> đã dùng 4 lượt (tức dưới trần <code>dayLimit: 5</code> của Free chỉ còn đúng 1 lượt). Kiểm chứng lượt #5 trả <code>200</code> với <code>day=0/5</code> và lượt #6 lập tức trả <code>429</code> kèm <code>DAILY_QUOTA_EXCEEDED</code>.</li>
    <li>Mở <code>chay/api-gateway-3-3-quota-goi/02-weighted-quota-va-client-429.mjs</code>, sửa <code>gwServer</code> để route <code>POST /api/ai/ask</code> kiểm trước <strong>số dư tối thiểu 4 credit</strong> (<code>creditLimit - usedBefore &lt; 4</code>) trước khi chuyển sang <code>aiServer</code>. Chạy lại và xác nhận lượt #3 bị chặn <code>429</code> NGAY trước khi chạm <code>aiServer</code> (<code>aiBackendCalls</code> giảm từ <code>2</code> xuống <code>1</code>, triệt tiêu hoàn toàn phần lố 1 lượt!).</li>
    <li>Mở <code>chay/api-gateway-3-3-quota-goi/03-attack-quota-bypass-va-phong-thu.mjs</code>, hạ <code>FREE_IP_CAP</code> từ <code>6</code> xuống <code>4</code> và kiểm chứng <code>safeGateway</code> siết đòn farm key Free xuống chỉ còn <code>allowed=4/15</code> với <code>blockedByIpCap=11</code>.</li>
  </ol>
  <p><strong>Đạt khi:</strong> Cả ba script chạy thoát mã <code>0</code>, Demo 1 chứng minh được cả nâng gói nóng lẫn hạ gói giữa ngày mà không trừ oan quota ngày khi bị <code>429</code> cửa sổ ngắn, Demo 2 giữ <code>aiBackendCalls=1</code> không bị lố credit, và Demo 3 chặn header <code>X-Plan</code> giả đồng thời phát và mở đủ cả <code>6/6</code> header hạn mức trong <code>Access-Control-Expose-Headers</code>.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">API Quota (Hạn mức API dài hạn)</span><span class="v">Tổng số lượt gọi hoặc điểm tiêu thụ cho phép trong một chu kỳ dài (ngày/tháng) gắn với gói Free, Pro hoặc Enterprise.</span></div>
  <div class="kv"><span class="k">Short-term Rate Limit (Giới hạn tốc độ ngắn hạn)</span><span class="v">Trần số lượt mỗi giây hoặc mỗi phút nhằm bảo vệ máy chủ phía sau khỏi các đợt bùng nổ đột ngột.</span></div>
  <div class="kv"><span class="k">Weighted / Cost-based Quota (Hạn mức theo trọng số)</span><span class="v">Hạn mức tính bằng điểm/token để endpoint nặng (như gọi AI) bị trừ nhiều đơn vị hơn endpoint đọc nhẹ (plugin <code>response-ratelimiting</code> trên Kong).</span></div>
  <div class="kv"><span class="k"><code>RateLimit-*</code> &amp; <code>X-RateLimit-*</code></span><span class="v">Các header HTTP báo hạn mức trần, số lượt còn lại và thời gian hồi (gồm bộ tóm tắt cửa sổ chặt nhất và bộ chi tiết từng đơn vị).</span></div>
  <div class="kv"><span class="k"><code>429 Too Many Requests</code> (Quá nhiều yêu cầu)</span><span class="v">Mã trạng thái HTTP chuẩn (RFC 6585) báo client đã vượt giới hạn tốc độ hoặc hết hạn mức gói.</span></div>
  <div class="kv"><span class="k"><code>Retry-After</code> (Thử lại sau)</span><span class="v">Header HTTP chuẩn chỉ số giây tối thiểu (hoặc mốc giờ HTTP-date) client cần chờ trước khi gửi lại request.</span></div>
  <div class="kv"><span class="k">Positive Jitter (Độ lệch ngẫu nhiên dương)</span><span class="v">Cộng thêm một khoảng trễ ngẫu nhiên lên trên <code>Retry-After</code> để các client tản ra mà không thức dậy sớm hơn giờ mở cửa sổ.</span></div>
  <div class="kv"><span class="k"><code>Access-Control-Expose-Headers</code></span><span class="v">Header CORS bắt buộc phải khai báo nếu muốn JavaScript trong trình duyệt (<code>fetch</code>) đọc được <code>Retry-After</code> và <code>X-RateLimit-*</code>.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Luôn ghép <strong>rate limit ngắn hạn</strong> (bảo vệ hạ tầng) với <strong>quota dài hạn</strong> (phân gói Free/Pro/Enterprise) trong một bước kiểm nguyên tử để request <code>429</code> do bùng nổ ngắn không ăn mất quota ngày.</li>
  <li>Gắn hạn mức vào <strong>Consumer</strong> đã xác thực (tuyệt đối không tin header gói do client gửi), đặt lưới mặc định an toàn toàn cục, và chỉ lưu số lượt đã dùng trong Redis để nâng gói Free → Pro có hiệu lực ngay giữa ngày.</li>
  <li>Với endpoint chênh lệch chi phí lớn (như AI), dùng hạn mức theo trọng số (<code>response-ratelimiting</code> trên Kong 3.9 OSS) và nhớ đặc tính lố tối đa 1 lượt nếu không kiểm số dư tối thiểu trước khi chuyển tiếp.</li>
  <li>Bật cả họ header tóm tắt <code>RateLimit-*</code> lẫn chi tiết <code>X-RateLimit-*</code> cho API đối tác/khách hàng (và khai báo <code>Access-Control-Expose-Headers</code> cho ứng dụng trình duyệt), nhưng bật <code>hide_client_headers: true</code> cho endpoint đăng nhập/OTP.</li>
  <li>Luôn trả <code>429 Too Many Requests</code> kèm <code>Retry-After</code> (với Kong OSS thật thì phân biệt bằng độ lớn <code>Retry-After</code> + <code>X-RateLimit-Remaining-Day: 0</code>, còn muốn mã lỗi JSON riêng thì thêm <code>post-function</code> hoặc lớp ngoài); client thông minh chỉ tự retry <code>429</code> ngắn hạn kèm <strong>jitter dương</strong>, và dừng ngay lập tức khi hết quota ngày (reset lúc <code>00:00 UTC</code> = <code>07:00 sáng</code> giờ Việt Nam).</li>
  <li>Chống farm key Free bằng trần IP cao và mềm làm tín hiệu cảnh báo (tránh chặn oan NAT/CGNAT, cấu hình <code>trusted_ips</code> + <code>real_ip_header</code> trên Kong) kết hợp xác minh đăng ký, xoá header gói giả bằng <code>request-transformer</code>, và duyệt mọi thay đổi bảng gói qua Git CI trước khi phát hành.</li>
</ul>

<a class="link-card" href="https://developer.konghq.com/plugins/rate-limiting/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Kong — Plugin Rate Limiting</span><span class="lc-sub">Tham chiếu chính thức về giới hạn đa cửa sổ (second/minute/hour/day/month), limit_by consumer, header RateLimit-* / X-RateLimit-* và hide_client_headers.</span></span>
</a>
<a class="link-card" href="https://datatracker.ietf.org/doc/html/rfc6585" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">RFC 6585 — Additional HTTP Status Codes (Mục 4: 429 Too Many Requests)</span><span class="lc-sub">Đặc tả chính thức của IETF (04/2012) định nghĩa mã 429 Too Many Requests và cách đi kèm header Retry-After.</span></span>
</a>
<a class="link-card" href="https://api-security.owasp.org/editions/2023/en/0x11-t10" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">OWASP API Security Top 10 (2023) — API4: Unrestricted Resource Consumption</span><span class="lc-sub">Phân tích rủi ro thiếu hạn mức và không tính trọng số chi phí khiến kẻ xấu gây quá tải hoặc đốt ngân sách trực tiếp.</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/HTTP" target="_blank" rel="noopener">
  <span class="lc-ico">🌐</span>
  <span class="lc-body"><span class="lc-title">MDN Web Docs — HTTP (Retry-After, 429, Access-Control-Expose-Headers)</span><span class="lc-sub">Tài liệu chuẩn về mã trạng thái HTTP, hai định dạng Retry-After và quy tắc mở quyền đọc header CORS trên trình duyệt.</span></span>
</a>
<a class="link-card" href="https://developer.konghq.com/gateway/db-less-mode/" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Kong — Chế độ DB-less và cấu hình khai báo</span><span class="lc-sub">Cách khai báo service, consumer, API key và plugin rate-limiting riêng theo từng gói trong kong.yml (_format_version: 3.0).</span></span>
</a>
</div>
`,
    },
    {
      title: "3.4 — Request size limits, bot protection and abuse|||3.4 — Giới hạn kích thước request, chặn bot và lạm dụng",
      slug: "api-gateway-3-4-kich-thuoc-bot",
      type: "LESSON",
      isFreePreview: true,
      description: "Chặn body quá lớn (413/411) theo từng route, chặn bot và giảm thiểu credential stuffing ngay tại API Gateway, đồng thời vẽ rõ ranh giới vì sao gateway không thay được WAF hay bảo mật trong ứng dụng.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 3 · Lesson 3.4 · Protecting the System: Rate Limiting &amp; Quotas</span>
<h2>Request size limits, bot protection, and abuse: stopping oversized payloads and login stuffing at the door — and knowing where a gateway stops and a WAF begins</h2>
<p class="lead">Counting requests per minute (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-3-1-thuat-toan">Lesson 3.1</a> – <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-3-3-quota-goi">Lesson 3.3</a>) stops loud floods, but an attacker does not need a thousand requests per second to bring down your backend. Against a service without a tight JSON size cap (for example, Spring Boot by default, or an Express route where a team raised the default <code>100kb</code> limit), just a handful of concurrent multi-megabyte JSON bodies can exhaust container RAM while staying comfortably inside a 60-requests-per-minute limit; and a distributed credential-stuffing script rotating across hundreds of IP addresses can hammer your login route at just one request per IP. This lesson shows you how to enforce <strong>per-route request size limits</strong> (combining header fast-path checks with chunked/unlabelled body ceilings), how to layer <strong>bot filtering, login-route hardening, and emergency kill-switches</strong> at the gateway, and — most importantly for real architecture and interviews — <strong>why an API Gateway never replaces a Web Application Firewall (WAF) or application-level authorization</strong>.</p>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/nginx/learn?lessonSlug=nginx-7-2-khoa-gioi-han">Nginx 7.2 (What to key rate limits on, and keys that can be spoofed)</a> and <a href="/courses/authentication/learn?lessonSlug=auth-11-3-gioi-han-tan-suat">Authentication 11.3 (Rate limiting that survives real traffic)</a>: you already know why keying on raw <code>X-Forwarded-For</code> lets attackers forge a fresh bucket per request (you must trust only your own edge proxies first), and why shared counters plus fail-open behavior underpin login defense. We will not repeat Nginx <code>real_ip</code> configuration or fixed-window counter mechanics here — instead, this lesson focuses on <strong>blocking abuse at the API Gateway before it touches any upstream service</strong>, and drawing the exact boundary between an API Gateway, a WAF, and your backend application.</p></div>

<h3>1. Oversized bodies: why a rate limit alone cannot stop a multi-megabyte JSON bomb</h3>
<p>Return to our multi-company office building analogy. A rate limiter is the <strong>lobby turnstile</strong>: it counts how many <em>people</em> walk through per minute. Now ask a simple question: <em>what if a single visitor carries a 500 kg steel cabinet through that turnstile?</em> Even though the turnstile counter only ticks up by <strong>1</strong>, the hallway jams, the elevator cable snaps, and every legitimate tenant behind them gets stuck. A <strong>request size limit</strong> is the <strong>luggage scale and sizer frame</strong> right at reception — and different doors have different frames: the login desk only allows a small envelope, while the cargo dock accepts crates.</p>
<p>In real HTTP APIs, an attacker abusing missing payload limits targets <strong>asymmetric resource consumption</strong> (classified as <strong>OWASP API4:2023 — Unrestricted Resource Consumption</strong>):</p>
<ul>
  <li><strong>Memory exhaustion (OOM kill):</strong> Note the exact precondition first: Express&#39;s <code>express.json()</code> defaults to a safe <code>100kb</code> limit, so Node.js/Express is exposed only when a team raises <code>limit</code> (e.g., to <code>50mb</code>) or uses an uncapped/custom body parser — whereas Spring Boot imposes <strong>no default JSON body size cap</strong> out of the box (its multipart settings do not cover JSON). When an uncapped service calls <code>JSON.parse()</code> or Jackson deserializes concurrent multi-megabyte JSON payloads (such as 50 MB strings), object-graph overhead multiplies heap usage relative to the raw wire bytes. A handful of concurrent oversized requests hitting a small VPS (like a 6 GB RAM server sharing Next.js, Express, PostgreSQL, and Redis) can push the container past its memory ceiling until Linux terminates it with <code>Exited (137)</code>.</li>
  <li><strong>Event-loop and thread-pool starvation:</strong> Parsing deeply nested JSON or huge multipart payloads blocks Node.js&#39;s single-threaded event loop (or ties up every Tomcat worker thread in Spring Boot), causing healthy <code>GET /api/rooms</code> requests from other users to stall and time out.</li>
  <li><strong>Bandwidth and upstream saturation:</strong> Even when Express keeps its <strong>default <code>100kb</code> limit</strong> (<code>express.json()</code> defaults to <code>&#39;100kb&#39;</code>), letting an oversized request travel past the gateway still wastes internal network bandwidth and wakes up upstream worker sockets on every backend service before Express rejects it. Enforcing the ceiling at the gateway drops the payload <em>once, at the front door</em>, before any service even opens a socket for it.</li>
</ul>

<h4>Two layers of enforcement: header fast-path vs. chunked stream counting</h4>
<p>When a request arrives at the gateway, size enforcement cannot rely on a single check because HTTP allows two different ways to transmit a body:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Match Route Ceiling</span><span class="lz-d">Select the size budget for the exact route: e.g., <code>2–4 KB</code> for <code>POST /api/auth/login</code>, <code>64 KB</code> for standard JSON APIs, <code>10 MB</code> for lab report uploads — never one giant global cap.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Header Fast-Path (<code>Content-Length</code>)</span><span class="lz-d">If <code>Content-Length</code> exceeds the route limit, reject immediately with <strong><code>413 Payload Too Large</code></strong> without buffering a single byte of the body. If <code>require_content_length: true</code> and the header is absent, reject with <strong><code>411 Length Required</code></strong>.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Streaming Byte Counter</span><span class="lz-d">If the client sends <code>Transfer-Encoding: chunked</code> (no <code>Content-Length</code>), or streams an HTTP/2 body without declaring a length header, count actual bytes on every incoming chunk. The instant total bytes exceed the limit, abort and return <strong><code>413</code></strong>.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Offload Large Files</span><span class="lz-d">For multi-megabyte images, videos, or datasets, bypass the API Gateway entirely: issue a short-lived <strong>Presigned URL</strong> so the browser uploads directly to Object Storage (such as Cloudflare R2 — see <a href="/courses/object-storage">Object Storage</a>).</span></div>
</div>

<h4>How <code>kong:3.9</code> OSS enforces this: <code>request-size-limiting</code> and Kong&#39;s underlying Nginx layer</h4>
<p>Kong 3.9 OSS includes the built-in <strong><code>request-size-limiting</code></strong> plugin. Four implementation details matter most in practice:</p>
<ul>
  <li><strong><code>allowed_payload_size</code> + <code>size_unit</code>:</strong> Sets the numeric ceiling and unit (<code>megabytes</code>, <code>kilobytes</code>, or <code>bytes</code>). Always pair a tight <code>kilobytes</code> limit on JSON routes with a separate route-level override for legitimate upload endpoints.</li>
  <li><strong><code>require_content_length</code> (default <code>false</code>) and how Kong handles missing headers:</strong> When set to <code>true</code>, any request without a <code>Content-Length</code> header receives <code>411 Length Required</code> immediately. Before turning it on, verify that no legitimate <strong>HTTP/1.1 chunked client</strong> — or <strong>HTTP/2 client streaming a body without declaring <code>Content-Length</code></strong> (note: HTTP/2 has no <code>Transfer-Encoding: chunked</code> header; it simply streams DATA frames without a length header) — calls that route. Conversely, when <code>require_content_length: false</code> and <code>Content-Length</code> is absent, Kong&#39;s <code>request-size-limiting</code> plugin (running in OpenResty&#39;s <code>access</code> phase) does <em>not</em> run a custom chunk-by-chunk Lua stream counter; it calls <code>ngx.req.read_body()</code> to buffer the incoming body (in memory or a temp file) and checks the size after reading completes.</li>
  <li><strong>Kong&#39;s underlying Nginx safety net (<code>nginx_http_client_max_body_size</code> &amp; <code>client_body_buffer_size</code>):</strong> Because Kong runs on Nginx/OpenResty, Kong&#39;s own Nginx directive <code>nginx_http_client_max_body_size</code> (mapping to Nginx <code>client_max_body_size</code>) <strong>defaults to <code>0</code> (unlimited)</strong>! If a route leaves <code>require_content_length: false</code>, set a sane global Nginx ceiling (e.g., <code>KONG_NGINX_HTTP_CLIENT_MAX_BODY_SIZE=10m</code>) so Nginx itself rejects runaway streams early with <code>413</code> before <code>ngx.req.read_body()</code> can fill your disk. Also know <code>nginx_http_client_body_buffer_size</code> (default <code>8k</code>/<code>16k</code> depending on platform): bodies smaller than this stay in RAM, while larger bodies spill to temporary disk files.</li>
  <li><strong>Two layers still work better than one:</strong> Even with Kong&#39;s <code>request-size-limiting</code> and Nginx caps enabled, keep defense-in-depth limits in your backend services. In Express, <code>express.json({ limit: ... })</code> (default <code>100kb</code>) caps JSON bodies directly. In Spring Boot, remember a crucial distinction: <code>spring.servlet.multipart.max-file-size</code> and <code>spring.servlet.multipart.max-request-size</code> limit <strong>multipart file uploads only — they do NOT limit JSON bodies</strong>; for Spring Boot JSON endpoints, your ceiling must live at the gateway/Nginx layer or inside a custom servlet filter before Jackson deserializes. Also watch out for gzip/deflate decompression bombs: a 20 KB compressed payload can expand to tens of megabytes if a service decompresses it without an uncompressed-size cap.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap — raising the global size limit to 50 MB just because one upload route needs it (or trusting <code>Content-Length</code> alone).</strong> Teams often hit a <code>413</code> error while testing avatar or PDF upload, bump the global gateway limit to 50 MB to &quot;unblock QA&quot;, and forget about it. From that day on, <em>every</em> lightweight JSON endpoint — including <code>POST /api/auth/login</code> and <code>POST /api/bookings</code> — accepts 50 MB payloads! Second half of the trap: custom gateway middleware that only checks <code>req.headers[&#39;content-length&#39;]</code> is bypassed effortlessly by sending <code>Transfer-Encoding: chunked</code> with no <code>Content-Length</code> header at all. Demo 1 below proves both protections live.</p></div>

<h3>2. Bot protection and credential stuffing: what the gateway can stop — and what slips right past it</h3>
<p>Not every abusive caller sends giant bodies or floods 1,000 requests per second from one IP. Two everyday threats target API gateways specifically: <strong>automated scanners/scrapers</strong> and <strong>credential stuffing</strong> (taking leaked <code>email:password</code> lists from breaches on other websites and automatically testing them against your login endpoint).</p>
<p>In <a href="/courses/authentication/learn?lessonSlug=auth-10-1-nhoi-tin-vat">Authentication 10.1 (Credential stuffing)</a> and <a href="/courses/web-security/learn?lessonSlug=sec-4-4-brute-force">Web Security 4.4 (Brute force, credential stuffing, and MFA)</a>, you studied how the <em>authentication service</em> makes risk decisions (<code>allow / challenge / block</code>), hashes passwords slowly, and enforces MFA. Now look at the same attack from the <strong>API Gateway&#39;s vantage point</strong>: what should the front desk do <em>before</em> an attack even burns bcrypt/Argon2 CPU cycles on your auth service?</p>

<h4>Layer A — Crude bot filtering with <code>bot-detection</code> (cheap broom, NOT an armored wall)</h4>
<p>Kong 3.9 OSS ships with the <strong><code>bot-detection</code></strong> plugin. It inspects the incoming HTTP <code>User-Agent</code> header against a built-in list of known scanner/crawler regular expressions plus your custom <code>deny</code> and <code>allow</code> regex arrays, rejecting matches with <strong><code>403 Forbidden</code></strong> before touching any backend.</p>
<p><strong>What <code>bot-detection</code> is genuinely good for:</strong> sweeping away opportunistic background noise — default <code>sqlmap</code>, <code>Nikto</code>, unconfigured <code>python-requests</code> or <code>Scrapy</code> scripts that students or mass-scanners run across the Internet. Dropping that garbage at the gateway keeps your application logs clean (see <a href="/courses/log-tu-a-den-z/learn?lessonSlug=log-10-9-tan-cong-web">Logs A–Z 10.9</a>) and saves upstream CPU.</p>
<p><strong>Why you must NEVER trust <code>bot-detection</code> against a determined attacker:</strong> <code>User-Agent</code> is a plain text string typed by the client — like a paper name tag written in pencil. Changing one header line to <code>User-Agent: Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36</code> walks straight past <code>bot-detection</code> in half a second (Demo 2 Phase 1 proves this live).</p>

<h4>Layer B — Hardening the dedicated login route against credential stuffing &amp; password spraying</h4>
<p>Suppose a credential-stuffing botnet rents <strong>residential proxies</strong> (home routers or consumer devices routed through proxy networks so requests appear to come from ordinary ISP IP addresses) and sends <strong>1 login attempt per IP</strong> across 600 different IPs — either hammering one target student account (<code>sv.binh@sv.example</code>) or running <strong>password spraying</strong> (testing one common password like <code>12345678</code> across 600 different accounts to evade per-account lockout). Notice why a plain per-IP rate limit of <code>5 req/min</code> fails completely: <em>every single IP stays at <code>1/5</code> and sails straight into your auth service!</em></p>
<p>At the API Gateway and login-defense layer, teams isolate <code>POST /api/auth/login</code> (plus password reset and OTP verification) onto its own <strong>dedicated high-security route</strong> with five coordinated controls:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Control 1</span><span class="lz-t">Tiny Payload Cap</span><span class="lz-d">Attach <code>request-size-limiting</code> of just <code>2–4 KB</code> on <code>/api/auth/login</code> — an email and password never need 1 MB.</span></div>
  <div class="lz-step"><span class="lz-k">Control 2</span><span class="lz-t">Hide Rate Headers</span><span class="lz-d">Set <code>hide_client_headers: true</code> (from <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-3-3-quota-goi">Lesson 3.3</a>) so scripts cannot read <code>X-RateLimit-Remaining</code> to tune their pacing just under your tripwire.</span></div>
  <div class="lz-step"><span class="lz-k">Control 3</span><span class="lz-t">Trusted-IP Rate Cap</span><span class="lz-d">Enforce strict per-IP rate limiting using the verified client IP from your trusted edge proxy (never raw spoofable <code>X-Forwarded-For</code>) to kill single-origin bursts.</span></div>
  <div class="lz-step"><span class="lz-k">Control 4</span><span class="lz-t">Failed-Login (<code>401</code>) Tracking + Step-Up Challenge</span><span class="lz-d">Track <code>401</code> responses by target account (and/or subnet). Once failed attempts spike across many IPs, require a server-verified edge challenge — such as <strong>Cloudflare Turnstile</strong> (a low-friction bot challenge that checks browser signals silently) or CAPTCHA — or MFA step-up instead of permanently locking out the real owner. <em>(Important: <code>kong:3.9</code> OSS has no built-in plugin for this — see the three real implementation options below.)</em></span></div>
  <div class="lz-step"><span class="lz-k">Control 5</span><span class="lz-t">Emergency Kill-Switch</span><span class="lz-d">Keep Kong&#39;s <code>request-termination</code> (and <code>ip-restriction</code> from <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-2-4-acl-mtls">Lesson 2.4</a>) ready in GitOps to immediately shut down a compromised legacy endpoint with <code>503</code> while keeping healthy routes online.</span></div>
</div>

<p><strong>Important boundary on Control 4 in <code>kong:3.9</code> OSS:</strong> Kong 3.9 OSS does <strong>not</strong> include a built-in plugin that parses <code>email</code> from a JSON login body and counts upstream <code>401</code> failures per account (Demo 2 below simulates this pattern in Node.js so you can see the end-to-end flow). In production with Kong OSS, teams implement Control 4 in one of three ways: (1) writing custom Lua logic in Kong&#39;s built-in <code>pre-function</code> / <code>post-function</code> plugins (or a dedicated custom Kong plugin) backed by Redis; (2) implementing per-account <code>401</code> tracking and step-up verification directly inside <code>auth-service</code> (which already parses login JSON and checks passwords); or (3) enforcing adaptive challenge rules at the edge WAF / Bot Management layer (e.g., Cloudflare WAF + Turnstile) coordinated with <code>auth-service</code>.</p>

<p><strong>Watch out for OWASP API6:2023 (Unrestricted Access to Sensitive Business Flows):</strong> Abuse is not limited to login! On the LabFlow project, imagine a student writing a script to book every single available GPU lab slot at 00:00:01 the moment weekly registration opens. Even with a valid JWT and a small 200-byte JSON body, automated hoarding breaks the product for everyone else — which is why sensitive business endpoints (booking, coupon redemption, AI Q&amp;A) combine gateway rate limits with per-account business quotas and edge bot challenges.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — locking out the victim&#39;s account permanently when 5 failed logins arrive from different IPs (Account Lockout DoS).</strong> A well-meaning engineer sees distributed credential stuffing hitting <code>sv.binh@sv.example</code> and writes a rule: &quot;5 failed logins ⇒ lock the account for 24 hours.&quot; Now an attacker who wants to sabotage a rival student (or disrupt an entire class before a lab exam) just sends 5 wrong passwords per account from bot IPs — locking out every legitimate user on demand! Instead of hard lockouts, escalate to a <strong>step-up challenge</strong> (human verification / edge token / MFA) or progressive per-IP-plus-account delay so the real owner can still sign in cleanly while automated scripts hit a brick wall (proved in Demo 2 Phase 2).</p></div>

<h3>3. Why an API Gateway does NOT replace a WAF (nor Edge DDoS, nor App Security)</h3>
<p>One of the most expensive architectural mistakes junior teams make is saying: <em>&quot;We already put Kong API Gateway with rate limiting, size limits, and bot-detection in front of our microservices, so we don&#39;t need Cloudflare WAF or input validation!&quot;</em></p>
<p>Return to our office building analogy to see why that fails immediately. The <strong>API Gateway</strong> is the <strong>lobby receptionist</strong>: they check your visitor badge (API key / JWT), weigh your suitcase (size limit), make sure you aren&#39;t sprinting through the turnstile 50 times a minute (rate limit), and turn away someone wearing a T-shirt that literally says &quot;Burglar&quot; (<code>bot-detection</code>). They do <strong>NOT</strong> x-ray every envelope for hidden razor blades (SQLi/XSS payload inspection), they do <strong>NOT</strong> stop a 10,000-person mob from blocking the city highway two blocks away (Edge DDoS scrubbing), and once you enter the accounting office on floor 5, the receptionist cannot tell whether the invoice folder you just asked for belongs to you or to another customer (application-level authorization / IDOR).</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Layer 1: Edge / CDN &amp; DDoS Scrubbing</span><span class="lz-v"><em>Cloudflare Edge, AWS Shield</em> — absorbs volumetric L3/L4 floods (SYN/UDP) and massive L7 HTTP floods across global <strong>Anycast</strong> networks (routing many edge locations behind one shared IP so traffic lands at the nearest point) <strong>before</strong> traffic ever reaches your VPS NIC. (Dedicated course currently in preparation: <a href="/courses/ddos-protection">DDoS Protection</a>.)</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 2: Web Application Firewall (WAF) &amp; Edge Bot Management</span><span class="lz-v"><em>Cloudflare WAF, AWS WAF (<a href="/courses/cloud-aws/learn?lessonSlug=aws-5-5-waf-ddos">Cloud AWS 5.5</a>), ModSecurity (open-source WAF engine)</em> — performs multi-layer decoding (URL/double-encoding, unicode) and deep payload inspection against <strong>OWASP CRS</strong> (Core Rule Set — community-maintained web attack rules for SQLi, XSS, path traversal), supports <strong>virtual patching</strong> (blocking a newly disclosed CVE at the WAF while developers prepare a code fix), and checks <strong>TLS fingerprints (JA3/JA4</strong> — cryptographic handshake signatures that expose scripts pretending to be Chrome), IP reputation, and invisible JS challenges.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 3: API Gateway (Kong OSS)</span><span class="lz-v"><em>API identity &amp; traffic policy</em> — verifies API keys/JWTs, enforces Consumer ACLs, Free/Pro multi-window rate limits &amp; quotas, per-route body size limits (<code>413</code>/<code>411</code>), crude <code>User-Agent</code> filtering, IP allow/deny lists, and route kill-switches.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 4: Application Service (Express / Spring Boot)</span><span class="lz-v"><em>Business logic &amp; data ownership</em> — enforces parameterized SQL queries (<a href="/courses/web-security/learn?lessonSlug=sec-1-1-sql">Web Security 1.1</a>), strict schema validation (<a href="/courses/web-security/learn?lessonSlug=sec-1-4-phong-thu">Web Security 1.4</a>), object-level ownership checks against IDOR/BOLA (<a href="/courses/web-security/learn?lessonSlug=sec-3-1-idor">Web Security 3.1</a>), password hashing, and MFA.</span></div>
</div>

<h4>Head-to-head comparison: API Gateway vs. WAF</h4>
<table>
  <thead>
    <tr><th>Question</th><th>API Gateway (Kong 3.9 OSS)</th><th>Web Application Firewall (WAF)</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Primary job</strong></td><td>Route APIs, verify keys/JWTs, enforce consumer quotas &amp; body size caps</td><td>Inspect HTTP payloads &amp; client behavior to block exploits and stealth bots</td></tr>
    <tr><td><strong>Understands API Consumers &amp; Plans?</strong></td><td><strong>Yes</strong> — core strength (Free/Pro tiers, per-consumer ACLs and quotas)</td><td>Limited — matches mainly on IP, <strong>ASN</strong> (network/ISP ID), country, URI, headers, and payload patterns</td></tr>
    <tr><td><strong>Detects SQLi / XSS inside small JSON bodies?</strong></td><td><strong>No</strong> (in OSS; passes right through if size, key, and rate are valid)</td><td><strong>Yes</strong> — decodes and inspects queries, headers, cookies, and bodies against OWASP CRS / managed rules</td></tr>
    <tr><td><strong>Stops headless Chrome / forged-UA bots?</strong></td><td><strong>No</strong> — <code>bot-detection</code> only matches <code>User-Agent</code> text regexes</td><td><strong>Yes (Edge Bot Mgmt)</strong> — uses TLS fingerprints (JA3/JA4), IP reputation, and JS/Turnstile challenges</td></tr>
    <tr><td><strong>Absorbs a 50 Gbps volumetric flood?</strong></td><td><strong>No</strong> — your VPS link and CPU die before Kong can parse packets</td><td><strong>Edge WAF/CDN: Yes</strong> — drops floods at global Anycast edge locations before they reach your VPS</td></tr>
    <tr><td><strong>Stops IDOR/BOLA (<code>sv-an</code> reading <code>sv-binh</code>&#39;s booking)?</strong></td><td><strong>No</strong> — gateway does not own booking database rows</td><td><strong>No</strong> — request syntax is 100% clean; <strong>only the Application Service</strong> can block it</td></tr>
  </tbody>
</table>

<div class="note-ct"><strong>Real architecture on cuongthai.com:</strong> Look at how <code>cuongthai.com</code> separates these layers on a single 6 GB RAM VPS: <strong>Cloudflare (DNS + proxy at the edge) → nginx → Docker Compose (Next.js + Express + PostgreSQL + Redis)</strong>. Large images and videos are stored on <strong>Cloudflare R2</strong> rather than streaming heavy uploads/downloads through Express on the VPS; AI question anti-spam enforces layered per-minute, per-day, and per-IP caps; and a real past incident where heavy local builds pushed the VPS out of memory (<code>Exited (137)</code>) reinforces why protecting a 6 GB VPS starts at the edge and gateway — never letting oversized bodies or noisy bot traffic consume scarce application RAM. (To trace edge Security Events and Ray IDs in logs, see <a href="/courses/log-tu-a-den-z/learn?lessonSlug=log-13-3-cdn-proxy">Logs A–Z 13.3</a>.)</div>

<h3>4. Hands-on step-by-step: proving size limits, credential stuffing, and the Gateway-vs-WAF boundary live</h3>
<p>Every demo below runs locally on <code>127.0.0.1</code> using plain Node.js (<code>node:http</code>, <code>node:crypto</code>, and <code>fetch</code>) with zero external packages. Every output block is copied verbatim from executing these scripts on the authoring machine (macOS arm64, Node v22.23.3). HTTP status codes and upstream hit counts should match identically on your machine; packet-boundary figures such as <code>stoppedAt</code> in Demo 1 may vary depending on how your OS TCP stack coalesces chunks.</p>

<h4>Demo 1 — Per-Route Request Size Limits: Header Fast-Path vs. Chunked Streaming Counter</h4>
<p><code>chay/api-gateway-3-4-kich-thuoc-bot/01-gioi-han-kich-thuoc-body.mjs</code> runs a mini gateway (<code>:21430</code>) in front of <code>bookings-service (:21431)</code> and <code>upload-service (:21432)</code>. Notice how it protects against BOTH declared oversized payloads (fast-path <code>413</code>) AND sneaky <code>Transfer-Encoding: chunked</code> streams with no <code>Content-Length</code> header:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Excerpt from chay/api-gateway-3-4-kich-thuoc-bot/01-gioi-han-kich-thuoc-body.mjs</span>
<span class="tok-comment">// 1. require_content_length check -&gt; HTTP 411</span>
if (route.requireContentLength &amp;&amp; clHeader === undefined) {
  res.writeHead(411, { &#39;content-type&#39;: &#39;application/json&#39;, &#39;x-gateway-block-stage&#39;: &#39;missing-content-length&#39; });
  res.end(JSON.stringify({ error_code: &#39;LENGTH_REQUIRED&#39;, message: &#39;Content-Length header is required on this route&#39; }));
  req.resume();
  return;
}
<span class="tok-comment">// 2. Header fast-path -&gt; HTTP 413 before reading body</span>
if (clHeader !== undefined &amp;&amp; Number(clHeader) &gt; route.maxBytes) {
  res.writeHead(413, { &#39;content-type&#39;: &#39;application/json&#39;, &#39;x-gateway-block-stage&#39;: &#39;header-fast-path&#39; });
  res.end(JSON.stringify({ error_code: &#39;PAYLOAD_TOO_LARGE&#39;, declaredBytes: Number(clHeader), maxBytes: route.maxBytes }));
  req.resume();
  return;
}
<span class="tok-comment">// 3. Streaming byte counter for Transfer-Encoding: chunked -&gt; HTTP 413 once limit is crossed</span>
req.on(&#39;data&#39;, (chunk) =&gt; {
  if (aborted) return;
  seenBytes += chunk.length;
  if (seenBytes &gt; route.maxBytes) {
    aborted = true;
    res.writeHead(413, { &#39;content-type&#39;: &#39;application/json&#39;, &#39;x-gateway-block-stage&#39;: &#39;stream-byte-counter&#39;, connection: &#39;close&#39; });
    res.end(JSON.stringify({ error_code: &#39;PAYLOAD_TOO_LARGE&#39;, stoppedAtBytes: seenBytes, maxBytes: route.maxBytes }));
    <span class="tok-comment">// Demo clears buffer and drains stream so local client cleanly reads JSON 413;</span>
    <span class="tok-comment">// a production gateway must stop reading / close the TCP socket immediately!</span>
    bodyChunks.length = 0;
    req.resume();
    return;
  }
  bodyChunks.push(chunk);
});</code></pre>

<p>Run Demo 1 (authoring machine: macOS arm64, Node v22.23.3):</p>

<pre><code class="language-bash">node chay/api-gateway-3-4-kich-thuoc-bot/01-gioi-han-kich-thuoc-body.mjs</code></pre>

<div class="out">=== DEMO 1: PER-ROUTE REQUEST SIZE LIMITS (JSON=4KB, UPLOAD=64KB) ===
1. Normal JSON (512 B) -&gt; /api/bookings (max 4KB)         : HTTP 200 | stage=passed | upstreamHit=1
2. Oversized JSON (10 KB, Content-Length) -&gt; /api/bookings: HTTP 413 | stage=header-fast-path | declared=10240B
3. Chunked (no Content-Length) -&gt; /api/strict-bookings    : HTTP 411 | stage=missing-content-length | code=LENGTH_REQUIRED
4. Chunked 10 KB (no Content-Length) -&gt; /api/bookings     : HTTP 413 | stage=stream-byte-counter | stoppedAt=6144B
5. Same 10 KB payload -&gt; /api/reports/upload (max 64KB)   : HTTP 200 | stage=passed | upstreamHit=1
6. Oversized 80 KB -&gt; /api/reports/upload (max 64KB)      : HTTP 413 | stage=header-fast-path | declared=81920B
Summary upstream hits -&gt; bookings-service=1, upload-service=1 (zero oversized payloads touched backends!)</div>

<p>Look closely at lines 2, 3, 4, and 5:</p>
<ul>
  <li>Line 2 rejects <code>10240B</code> immediately at <code>header-fast-path</code> without buffering any body.</li>
  <li>Line 3 shows what Kong&#39;s <code>require_content_length: true</code> does when a client omits <code>Content-Length</code>: instant <strong><code>411 Length Required</code></strong>.</li>
  <li>Line 4 proves why byte counting matters when chunked uploads are allowed: even without <code>Content-Length</code>, as soon as accumulated bytes exceed <code>4096B</code>, the gateway rejects with <code>413</code> and <code>bookings-service</code> stays at <code>1</code> hit. <em>(Two important technical caveats: first, <code>stoppedAt=6144B</code> is an illustrative figure from this run — TCP segment coalescing can produce a different number on another OS, so verify the invariant <code>stoppedAt &gt; 4096</code> rather than an exact byte count. Second, this local Node demo clears <code>bodyChunks</code> and calls <code>req.resume()</code> so the test client reliably reads the JSON <code>413</code> body without hitting <code>ECONNRESET</code>, which means Node still drains the remaining bytes of the 10 KB stream; a <strong>real production gateway</strong> must stop reading and tear down the connection once the ceiling is crossed so an attacker cannot keep pouring gigabytes over an open socket.)</em></li>
  <li>Line 5 proves per-route isolation: the exact same <code>10 KB</code> payload succeeds cleanly on <code>/api/reports/upload</code> (limit <code>64 KB</code>), while <code>80 KB</code> is still caught at the gate.</li>
</ul>

<h4>Demo 2 — <code>bot-detection</code> Bypass, Distributed Credential Stuffing &amp; Kill-Switch (on <code>127.0.0.1</code>)</h4>
<p><code>chay/api-gateway-3-4-kich-thuoc-bot/02-bot-va-credential-stuffing.mjs</code> pits a weak IP-only gateway (<code>:21433</code>) against a hardened login gateway (<code>:21434</code>) in front of <code>auth-service (:21435)</code> across three real scenarios. Recall that <code>kong:3.9</code> OSS does <strong>not</strong> include a built-in plugin that reads <code>email</code> from a JSON body and counts <code>401</code>s — <code>safeGateway</code> below simulates that logic (which in production lives in Kong Lua <code>pre-function</code>/<code>post-function</code>, a custom plugin, or <code>auth-service</code> + edge WAF), and verifies a <strong>server-signed HMAC-SHA256 challenge token</strong> rather than trusting any client-supplied plaintext header:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Excerpt from chay/api-gateway-3-4-kich-thuoc-bot/02-bot-va-credential-stuffing.mjs</span>
<span class="tok-comment">// Detect distributed stuffing targeting the same account across many IPs:</span>
<span class="tok-comment">// Require a server-verified signed token (NEVER trust a plaintext client header like X-Human-Verified: pass!)</span>
const tokenOk = verifyChallengeToken(req.headers[&#39;x-challenge-token&#39;], targetEmail);
if (targetEmail &amp;&amp; failCount &gt;= 3 &amp;&amp; !tokenOk) {
  res.writeHead(429, {
    &#39;content-type&#39;: &#39;application/json&#39;,
    &#39;x-gw-action&#39;: &#39;step-up-challenge&#39;,
    &#39;x-challenge-required&#39;: &#39;true&#39;,
  });
  res.end(JSON.stringify({
    error_code: &#39;CHALLENGE_REQUIRED&#39;,
    message: &#39;Unusual failed login volume on account; valid server-verified challenge token required&#39;,
  }));
  return;
}</code></pre>

<p>Run Demo 2 (authoring machine: macOS arm64, Node v22.23.3):</p>

<pre><code class="language-bash">node chay/api-gateway-3-4-kich-thuoc-bot/02-bot-va-credential-stuffing.mjs</code></pre>

<div class="out">=== PHASE 1: BOT-DETECTION (USER-AGENT FILTER) &amp; ITS TRIVIAL BYPASS ===
sqlmap/1.7            -&gt; HTTP 403 | action=bot-detection | authHitsSafe=0
python-requests/2.31  -&gt; HTTP 403 | action=bot-detection | authHitsSafe=0
Forged Mozilla/5.0 UA -&gt; HTTP 401 | action=passed | authHitsSafe=1 (UA filter bypassed!)

=== PHASE 2: DISTRIBUTED CREDENTIAL STUFFING (6 DISTINCT IPS -&gt; 1 ACCOUNT) ===
vulnGateway (IP-only limit) : [401, 401, 401, 401, 401, 401] | authHits=6/6 | X-RateLimit-Remaining=2
safeGateway (IP+acct+hidden): [401(passed), 401(passed), 401(passed), 429(step-up-challenge), 429(step-up-challenge), 429(step-up-challenge)] | authHits=3/6 | X-RateLimit-Remaining=&lt;hidden&gt;
Bot with forged token       : HTTP 429 | action=step-up-challenge | code=CHALLENGE_REQUIRED (forged header rejected!)
Real owner (signed token)   : HTTP 200 | action=passed | status=logged_in (no lockout DoS!)

=== PHASE 3: EMERGENCY KILL-SWITCH (Kong request-termination pattern) ===
POST /api/auth/legacy-login -&gt; HTTP 503 | action=request-termination | code=ROUTE_TERMINATED
GET  /api/rooms (unaffected)-&gt; HTTP 200 | action=passed</div>

<p>Read those three phases as one continuous story:</p>
<ul>
  <li><strong>Phase 1:</strong> <code>sqlmap/1.7</code> and <code>python-requests/2.31</code> are blocked immediately with <code>403</code> (<code>authHitsSafe=0</code>), saving the backend from noisy scanners — yet simply forging <code>Mozilla/5.0</code> walks right through and hits <code>auth-service</code> (<code>authHitsSafe=1</code>).</li>
  <li><strong>Phase 2:</strong> Under 6 distinct IPs attacking <code>sv.binh@sv.example</code>, <code>vulnGateway</code> lets <strong>all 6/6 attempts</strong> reach <code>auth-service</code> AND helpfully leaks <code>X-RateLimit-Remaining=2</code>. Meanwhile <code>safeGateway</code> hides rate-limit headers (<code>&lt;hidden&gt;</code>), catches the <code>401</code> spike after attempt #3, demands a step-up challenge on attempts #4–#6, <strong>rejects a bot sending a forged challenge header</strong> (<code>429</code>), and lets the real owner presenting a valid server-signed token sign in with <code>HTTP 200</code> (zero Account Lockout DoS!). <em>Security rule:</em> never accept a self-asserted client header like <code>X-Human-Verified: pass</code> — in production, the server/gateway must verify the Turnstile/CAPTCHA token server-side via the provider&#39;s <code>siteverify</code> API (or validate a short-lived cryptographic signature issued by your edge after verification).</li>
  <li><strong>Phase 3:</strong> Flipping the <code>request-termination</code> kill-switch isolates <code>/api/auth/legacy-login</code> immediately with <code>503</code> while <code>GET /api/rooms</code> keeps serving <code>200 OK</code> untouched.</li>
</ul>

<h4>Demo 3 — Proving the Exact Boundary: API Gateway Alone vs. WAF + Gateway + Application</h4>
<p><code>chay/api-gateway-3-4-kich-thuoc-bot/03-ranh-gioi-gateway-vs-waf.mjs</code> sends five concrete attack vectors through two pipelines on <code>127.0.0.1</code>: <code>Gateway only (:21436)</code> vs. <code>WAF + Gateway + App (:21437)</code>. Keep two scope notes in mind: first, the gateway checks <code>User-Agent</code> and <code>Content-Length</code> fast-path before reading the request body (consistent with Demo 1); second, the two regexes (<code>WAF_SQLI_RE</code>, <code>WAF_XSS_RE</code>) are purely <strong>illustrative toy rules</strong> and Demo 3 does <strong>not</strong> benchmark performance — real production WAFs (Cloudflare WAF, AWS WAF, ModSecurity) run hundreds of OWASP CRS rules with multi-layer decoding and anomaly scoring:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Excerpt from chay/api-gateway-3-4-kich-thuoc-bot/03-ranh-gioi-gateway-vs-waf.mjs</span>
const cases = [
  { label: &#39;1. Oversized body (12 KB &gt; 4 KB)&#39;,     req: { method: &#39;POST&#39;, path: &#39;/api/notes&#39;, ua: chromeUA, body: JSON.stringify({ note: &#39;A&#39;.repeat(12000) }) } },
  { label: &#39;2. Scanner UA (Nikto/2.5)&#39;,            req: { method: &#39;GET&#39;,  path: &#39;/api/bookings/bk-101&#39;, ua: &#39;Nikto/2.5&#39; } },
  { label: &#39;3. SQLi in small JSON + Chrome UA&#39;,    req: { method: &#39;POST&#39;, path: &#39;/api/search&#39;, ua: chromeUA, body: JSON.stringify({ q: &quot;&#39; OR 1=1 --&quot; }) } },
  { label: &#39;4. XSS in small JSON + Chrome UA&#39;,     req: { method: &#39;POST&#39;, path: &#39;/api/notes&#39;, ua: chromeUA, body: JSON.stringify({ note: &#39;&lt;script&gt;alert(1)&lt;/script&gt;&#39; }) } },
  { label: &#39;5. IDOR (sv-an reads sv-binh bk-202)&#39;, req: { method: &#39;GET&#39;,  path: &#39;/api/bookings/bk-202&#39;, ua: chromeUA } },
];</code></pre>

<p>Run Demo 3 (authoring machine: macOS arm64, Node v22.23.3):</p>

<pre><code class="language-bash">node chay/api-gateway-3-4-kich-thuoc-bot/03-ranh-gioi-gateway-vs-waf.mjs</code></pre>

<div class="out">=== DEMO 3: API GATEWAY ALONE vs. WAF + API GATEWAY + APPLICATION ===
1. Oversized body (12 KB &gt; 4 KB)
   Gateway only           : HTTP 413 (by=api-gateway(size-limit), code=GW_PAYLOAD_TOO_LARGE)
   WAF + Gateway + App    : HTTP 413 (by=api-gateway(size-limit), code=GW_PAYLOAD_TOO_LARGE)
2. Scanner UA (Nikto/2.5)
   Gateway only           : HTTP 403 (by=api-gateway(bot-detection), code=GW_BOT_BLOCKED)
   WAF + Gateway + App    : HTTP 403 (by=api-gateway(bot-detection), code=GW_BOT_BLOCKED)
3. SQLi in small JSON + Chrome UA
   Gateway only           : HTTP 200 (by=none, code=OK)
   WAF + Gateway + App    : HTTP 403 (by=waf-edge, code=WAF_SQLI_BLOCKED)
4. XSS in small JSON + Chrome UA
   Gateway only           : HTTP 200 (by=none, code=OK)
   WAF + Gateway + App    : HTTP 403 (by=waf-edge, code=WAF_XSS_BLOCKED)
5. IDOR (sv-an reads sv-binh bk-202)
   Gateway only           : HTTP 403 (by=application-authz, code=APP_IDOR_FORBIDDEN)
   WAF + Gateway + App    : HTTP 403 (by=application-authz, code=APP_IDOR_FORBIDDEN)</div>

<p>Stare at cases 3, 4, and 5 — that single table summarizes an entire chapter of security architecture:</p>
<ul>
  <li>Cases 1 &amp; 2 are the <strong>Gateway&#39;s job</strong> (<code>413</code> size limit, <code>403</code> crude scanner filter).</li>
  <li>Cases 3 &amp; 4 prove <strong>why Gateway cannot replace WAF</strong>: with a valid API key, a Chrome <code>User-Agent</code>, and a tiny 20-byte JSON body, both SQLi and XSS fly straight through <code>Gateway only</code> with <code>HTTP 200</code>! Only the WAF layer (plus parameterized queries and output encoding inside the app) stops them.</li>
  <li>Case 5 proves <strong>why neither Gateway nor WAF replaces Application security</strong>: <code>GET /api/bookings/bk-202</code> contains zero malicious syntax, passes every WAF rule and gateway plugin, and can ONLY be stopped by the application checking <code>booking.owner === caller</code>!</li>
</ul>

<h4>Corresponding <code>kong:3.9</code> OSS Declarative Configuration (<code>kong.yml</code> + <code>curl</code> — unexecuted reference)</h4>
<p><em>(Note: the authoring machine has no running Docker daemon or <code>kong:3.9</code> image, so the <code>kong.yml</code> and <code>curl</code> commands below were <strong>NOT executed here</strong> and carry no <code>.out</code> block; the responses described below are <strong>expected behavior</strong>, not captured output. The equivalent per-route size limiting, bot filtering, hidden rate-limit headers, and route termination behaviors ran live in Demos 1–3 above.)</em></p>

<pre><code class="language-yaml"><span class="tok-comment"># kong.yml — Kong 3.9 OSS DB-less (_format_version: &quot;3.0&quot;)</span>
<span class="tok-comment"># Per-route request-size-limiting + bot-detection + hardened login route + request-termination example</span>
<span class="tok-comment"># (not executed on authoring machine — validate locally with: kong config parse /kong/kong.yml)</span>
_format_version: &quot;3.0&quot;

services:
  - name: auth-service
    url: http://auth-service:3001
    routes:
      - name: login-route
        paths: [&quot;/api/auth/login&quot;]
        methods: [&quot;POST&quot;]
        strip_path: false
        plugins:
          <span class="tok-comment"># Tiny payload cap just for login (4 KB) + reject chunked bodies missing Content-Length</span>
          - name: request-size-limiting
            config:
              allowed_payload_size: 4
              size_unit: kilobytes
              require_content_length: true
          <span class="tok-comment"># Strict per-IP rate limit with hidden headers + Kong 3.9 nested redis: block</span>
          <span class="tok-comment"># fault_tolerant: false (fail-closed) avoids opening login wide if Redis goes down</span>
          - name: rate-limiting
            config:
              minute: 10
              limit_by: ip
              policy: redis
              redis:
                host: redis
                port: 6379
                timeout: 150
              fault_tolerant: false
              hide_client_headers: true

      - name: legacy-login-route
        paths: [&quot;/api/auth/legacy-login&quot;]
        methods: [&quot;POST&quot;]
        strip_path: false
        plugins:
          <span class="tok-comment"># Emergency kill-switch: immediately cuts traffic to a compromised or abused route</span>
          - name: request-termination
            config:
              status_code: 503
              message: &quot;Legacy login temporarily disabled&quot;

  - name: bookings-service
    url: http://bookings-service:3002
    routes:
      - name: bookings-json-route
        paths: [&quot;/api/bookings&quot;]
        strip_path: false
        plugins:
          - name: request-size-limiting
            config:
              allowed_payload_size: 64
              size_unit: kilobytes
              require_content_length: false

      - name: reports-upload-route
        paths: [&quot;/api/reports/upload&quot;]
        methods: [&quot;POST&quot;]
        strip_path: false
        plugins:
          <span class="tok-comment"># Only the dedicated upload route gets a larger cap (10 MB)</span>
          - name: request-size-limiting
            config:
              allowed_payload_size: 10
              size_unit: megabytes
              require_content_length: true

plugins:
  <span class="tok-comment"># Global crude scanner sweep (User-Agent regex filter); always allow internal health monitors</span>
  - name: bot-detection
    config:
      allow:
        - &quot;^LabFlowHealthCheck&#92;/1&#92;.0&#36;&quot;
      deny:
        - &quot;sqlmap&quot;
        - &quot;Nikto&quot;
        - &quot;python-requests&quot;</code></pre>

<p><strong>Two Kong 3.9 configuration notes on <code>login-route</code>:</strong> (1) Kong 3.9 uses the nested <code>redis: { host, port, timeout }</code> block inside <code>rate-limiting</code> (older flat fields <code>redis_host</code>/<code>redis_port</code>/<code>redis_timeout</code> are deprecated with warnings — verify against your exact image with <code>kong config parse</code>); (2) setting <code>fault_tolerant: false</code> fails closed (HTTP <code>500</code>) if Redis crashes instead of failing open and leaving login unthrottled (teams that need login uptime during a Redis outage pair Redis with a local per-node limit or edge WAF rule). Also remember to set <code>KONG_NGINX_HTTP_CLIENT_MAX_BODY_SIZE=10m</code> on your Kong container as a hard Nginx outer ceiling for routes with <code>require_content_length: false</code>.</p>

<p>On your own machine with Docker, validate the YAML first and then run all four probes against Kong on port <code>8000</code> (see <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-0-2-cai-dat">Lesson 0.2</a>):</p>

<pre><code class="language-bash"><span class="tok-comment"># (Not executed on authoring machine — run locally with Docker + kong:3.9)</span>
<span class="tok-comment"># 0. Validate declarative syntax before starting containers</span>
docker run --rm -v &quot;&#36;PWD/kong.yml:/kong/kong.yml:ro&quot; kong:3.9 kong config parse /kong/kong.yml

<span class="tok-comment"># 1. Scanner User-Agent -&gt; expected: HTTP 403 Forbidden from bot-detection</span>
curl -i -A &quot;sqlmap/1.7&quot; http://127.0.0.1:8000/api/bookings

<span class="tok-comment"># 2. Oversized body (&gt; 4 KB) on /api/auth/login -&gt; expected: HTTP 413 Payload Too Large</span>
python3 -c &#39;import json; print(json.dumps({&quot;pad&quot;: &quot;a&quot; * 5000}))&#39; | curl -i -X POST -H &quot;Content-Type: application/json&quot; -H &quot;User-Agent: Mozilla/5.0&quot; --data-binary @- http://127.0.0.1:8000/api/auth/login

<span class="tok-comment"># 3. Chunked request without Content-Length on /api/auth/login -&gt; expected: HTTP 411 Length Required</span>
curl -i -X POST -H &quot;Transfer-Encoding: chunked&quot; -H &quot;User-Agent: Mozilla/5.0&quot; -d &#39;{&quot;email&quot;:&quot;a@b.c&quot;}&#39; http://127.0.0.1:8000/api/auth/login

<span class="tok-comment"># 4. Terminated legacy route -&gt; expected: HTTP 503 Service Unavailable immediately</span>
curl -i -X POST -H &quot;User-Agent: Mozilla/5.0&quot; http://127.0.0.1:8000/api/auth/legacy-login</code></pre>

<p><strong>Expected results when run locally (not executed on the authoring machine):</strong> Command #0 should report a valid declarative config; Command #1 is expected to return <code>403 Forbidden</code> with zero upstream hits; Command #2 is expected to return <code>413</code> (<code>Payload Too Large</code> / <code>Request Entity Too Large</code>) from <code>request-size-limiting</code>; Command #3 is expected to return <code>411 Length Required</code> because <code>require_content_length: true</code> is enabled on <code>login-route</code>; and Command #4 is expected to return <code>503 Service Unavailable</code> with the message configured in <code>request-termination</code> — plus on normal login calls, <code>X-RateLimit-*</code> and <code>RateLimit-*</code> headers are expected to be omitted thanks to <code>hide_client_headers: true</code>.</p>

<h3>5. Attacker perspective, real-world lessons, and defensive guardrails</h3>
<p>Real production incidents show both sides of this lesson: <strong>what happens when credential stuffing goes unchecked</strong>, and <strong>what happens when blocking or maintenance rules go wrong</strong>.</p>

<div class="callout warn"><p><strong>Real-world credential stuffing incident — 23andMe (October–December 2023):</strong> According to 23andMe&#39;s official security updates and SEC Form 8-K/A filings, attackers did <em>not</em> break into 23andMe&#39;s core database directly. Instead, they ran <strong>credential stuffing</strong> using leaked username/password lists from breaches on other websites against accounts that reused passwords and lacked two-factor authentication (2FA), compromising roughly <strong>14,000 accounts</strong> (~0.1% of users). Because those accounts had opted into the <em>DNA Relatives</em> and <em>Family Tree</em> sharing features, attackers then scraped shared profile and ancestry data affecting approximately <strong>6.9 million users</strong> in total. <strong>How layered defense limits this blast radius:</strong> harden <code>/login</code> at the gateway (tiny payload cap, hidden rate headers, trusted-IP caps), pair with edge bot management and server-verified challenges, enforce MFA/2FA and compromised-password checks in <code>auth-service</code>, and place strict per-account rate/scraping limits on sensitive business flows (OWASP API6:2023) so a single compromised account cannot harvest millions of linked profiles.</p></div>

<p>On the flip side, blocking rules are sharp knives: they can stop an attacker in milliseconds, or — if misconfigured — block your own customers just as fast. While not a body-size or credential-stuffing attack itself, the official postmortem of the <strong>Meta/Facebook outage on October 4, 2021</strong> is the textbook lesson on <em>blocking/maintenance automation shooting yourself in the foot</em>: a routine backbone maintenance command accidentally disconnected their network, an automated safety audit tool had a bug that failed to stop the command, and DNS servers withdrew <strong>BGP</strong> (Border Gateway Protocol — the Internet-wide routing protocol telling networks where to send IP traffic) routes globally. The exact same operational risk applies to gateway blocking rules: a single overly broad regex in <code>bot-detection</code> (for example, denying <code>curl</code> when your own CI smoke-test uses <code>curl</code>, or accidentally matching <code>Mobile</code>), or a mistyped CIDR in <code>ip-restriction</code> that blocks your Cloudflare proxy range, can lock out 100% of real traffic in one deploy!</p>

<div class="callout danger"><p><strong>Self-inflicted outage lesson (inspired by Meta 04/10/2021 &amp; production gateway ops):</strong> Never deploy a new <code>bot-detection</code> regex, <code>ip-restriction</code> list, or tight <code>request-size-limiting</code> cap straight to production without (1) checking your real access logs first for the p99 payload size and legitimate User-Agents (health checkers, mobile apps, payment webhooks), (2) validating in staging with automated smoke tests, and (3) keeping an instant GitOps rollback ready. On <code>cuongthai.com</code>, remember the post-deploy smoke test that calls core GET routes immediately after swapping containers — adding a smoke check for your legitimate User-Agent and normal JSON body size catches broken blocking rules in seconds.</p></div>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Measure p99 body size before capping</div><div class="lz-nsub">Inspect real traffic logs before tightening <code>request-size-limiting</code>; set a tight cap on JSON routes and isolate uploads (or offload directly to Object Storage via Presigned URLs).</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Never trust <code>User-Agent</code> or raw <code>X-Forwarded-For</code></div><div class="lz-nsub">Treat <code>bot-detection</code> as a noise broom only; always extract client IP strictly from trusted edge proxies (Nginx/Cloudflare) before applying IP limits or bans.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Challenge, do not hard-lockout</div><div class="lz-nsub">Under distributed credential stuffing, pair hidden gateway rate limits with edge Turnstile/CAPTCHA challenges and application MFA so attackers stall while real owners keep access.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Stack Edge + WAF + Gateway + App</div><div class="lz-nsub">Let Edge/WAF absorb volumetric floods and inspect SQLi/XSS; let Kong enforce API identity, quotas, and size limits; let Express/Spring Boot own business authorization (IDOR/BOLA).</div></div></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — forgetting to allowlist payment webhooks and uptime monitors in <code>bot-detection</code>.</strong> Many webhook senders (Stripe, VNPay, GitHub) and uptime monitors send custom or library-style <code>User-Agent</code> strings (sometimes containing <code>Go-http-client</code>, <code>Java/</code>, or <code>python-requests</code>). If you attach a strict global <code>bot-detection</code> rule without allowlisting verified webhook routes or adding their exact patterns to <code>allow</code>, your gateway silently returns <code>403</code> to payment callbacks — causing paid Pro orders to never activate!</p></div>

<h3>How teams do this in production</h3>
<ul>
  <li><strong>Keep every blocking rule in Git with peer review and staging replay:</strong> Changes to <code>request-size-limiting</code>, <code>bot-detection</code>, <code>ip-restriction</code>, or <code>request-termination</code> live inside version-controlled declarative config (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-1-3-khai-bao">Lesson 1.3</a>), reviewed in a Pull Request, and verified against staging smoke tests before touching production.</li>
  <li><strong>Run WAF rules in &quot;Log / Simulate&quot; mode before &quot;Block&quot; mode:</strong> When turning on a new OWASP CRS rule or tight body limit, log matches for 24–48 hours first to verify zero false positives on real mobile/web clients.</li>
  <li><strong>Separate upload traffic from API traffic architecturally:</strong> API routes stay at <code>64 KB – 1 MB</code> through the gateway; multi-megabyte media uploads go straight from client to S3/R2 via short-lived Presigned URLs so the gateway and backend containers never buffer gigabytes of binary streams.</li>
  <li><strong>Lock down the Admin API &amp; correlate security alerts:</strong> Never expose Kong Admin API (<code>:8001</code>) to the Internet (covered in <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-8-3-bao-mat-admin">Lesson 8.3</a>). Track spikes in <code>413</code>, <code>403</code>, <code>401</code>, and <code>429</code> per route in centralized logs and dashboards (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-5-1-log">Lesson 5.1</a> &amp; <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-5-2-metrics">Lesson 5.2</a>) — a sudden wave of <code>401</code> on <code>/api/auth/login</code> with low per-IP counts is the classic signature of distributed credential stuffing.</li>
</ul>

<h3>What interviewers will ask</h3>
<ol>
  <li><strong>[Intern / Fresher] &quot;We already set a rate limit of 60 requests/minute on our API Gateway. Why do we still need request size limits?&quot;</strong>
    <br><em>Sample answer:</em> Rate limiting only counts the <em>number</em> of requests, not how heavy each request is. Against a backend without a default JSON cap (like Spring Boot) or an Express route whose default <code>100kb</code> limit was raised, just a handful of concurrent multi-megabyte JSON bodies stay well below 60 req/min yet can spike heap usage during deserialization and trigger Out-Of-Memory (OOM). Enforcing tight per-route size limits at the gateway rejects oversized bodies with <code>413 Payload Too Large</code> before they touch backend RAM.
    <br><em>Likely follow-up (&quot;why?&quot;):</em> &quot;What if the attacker omits the <code>Content-Length</code> header using <code>Transfer-Encoding: chunked</code>?&quot; → Explain combining header fast-path with a chunked/unlabelled body ceiling: either <code>require_content_length: true</code> (<code>411</code>) plus Nginx&#39;s <code>nginx_http_client_max_body_size</code> in Kong (since Kong&#39;s plugin buffers via <code>ngx.req.read_body()</code> when <code>require_content_length: false</code>), or a streaming byte counter that aborts the connection in a custom gateway.
    <br><em>Common mistake:</em> Raising the global gateway limit to 50 MB for everyone because one upload endpoint needs it, instead of setting per-route limits or using Presigned URLs to Object Storage.</li>

  <li><strong>[1–2 years] &quot;Our login endpoint has a 5 req/min per-IP rate limit and Kong&#39;s <code>bot-detection</code> enabled, yet credential stuffing still succeeded. Why, and how do you fix it?&quot;</strong>
    <br><em>Sample answer:</em> Two gaps: first, <code>bot-detection</code> only checks <code>User-Agent</code>, which any bot spoofs to <code>Mozilla/5.0</code> in one line. Second, distributed credential stuffing rotates across hundreds of residential proxy IPs so each IP stays at 1 req/min (below the per-IP limit). To defend, isolate <code>/api/auth/login</code> with a tiny body limit, hide <code>X-RateLimit-*</code> headers, track <code>401</code> spikes per target account and subnet (via <code>auth-service</code>, edge WAF, or custom Kong Lua), and escalate to a server-verified edge challenge (Turnstile/CAPTCHA) + MFA rather than permanently locking out accounts.
    <br><em>Likely follow-up (&quot;why?&quot;):</em> &quot;Why not just lock the account for 24 hours after 5 failed passwords?&quot; → Explain Account Lockout DoS: attackers can intentionally lock out real users on demand.
    <br><em>Common mistake:</em> Suggesting &quot;block the IP permanently&quot; (fails against rotating residential proxies and blocks shared university/office NATs).</li>

  <li><strong>[2–3+ years / System Design] &quot;Can we save money by using Kong API Gateway instead of a WAF like Cloudflare WAF or AWS WAF?&quot;</strong>
    <br><em>Sample answer:</em> No — they solve different layers of the threat model. Kong OSS excels at API identity (key/JWT), consumer quotas, per-route size caps, and basic header/IP filtering, but it does <em>not</em> decode and deep-inspect payloads for SQLi/XSS/zero-day exploits, does <em>not</em> perform TLS fingerprinting (JA3/JA4) or JS bot challenges, and cannot absorb volumetric L3/L4/L7 DDoS floods before your origin VPS link saturates. Production systems stack Edge/WAF in front of the API Gateway, and still enforce parameterized queries and object-level authorization (IDOR/BOLA) inside the application.
    <br><em>Likely follow-up (&quot;why?&quot;):</em> &quot;If an attacker bypasses Cloudflare and hits our VPS IP directly, what happens to our WAF?&quot; → Explain origin firewalling (accepting 80/443 only from edge IP ranges or mTLS/tunnel — covered further in <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-8-2-tan-cong">Lesson 8.2</a> and the <a href="/courses/ddos-protection">DDoS Protection</a> course currently in preparation).
    <br><em>Common mistake:</em> Claiming &quot;WAF prevents all security bugs&quot; — forgetting that clean-syntax business-logic attacks like IDOR/BOLA pass straight through both WAF and Gateway.</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
  <li>Run <code>node chay/api-gateway-3-4-kich-thuoc-bot/01-gioi-han-kich-thuoc-body.mjs</code>. Then edit <code>ROUTES</code> in that script to lower <code>/api/reports/upload</code> from <code>64 * 1024</code> to <code>8 * 1024</code> and re-run: verify all three affected output lines — line <strong>#5</strong> flips from <code>HTTP 200 | stage=passed | upstreamHit=1</code> to <code>HTTP 413 | stage=header-fast-path | declared=10240B</code> (now showing <code>max 8KB</code>), line <strong>#6</strong> stays <code>HTTP 413 | stage=header-fast-path | declared=81920B</code> (now <code>max 8KB</code>), and the <strong>Summary</strong> line changes from <code>upload-service=1</code> to <code>upload-service=0</code> (revert afterward).</li>
  <li>Run <code>node chay/api-gateway-3-4-kich-thuoc-bot/02-bot-va-credential-stuffing.mjs</code>. Observe Phase 1 (<code>sqlmap/1.7</code> blocked vs. forged <code>Mozilla/5.0</code> passing) and Phase 2 (<code>vulnGateway</code> letting 6/6 hits through vs. <code>safeGateway</code> switching to <code>step-up-challenge</code> after 3 failed <code>401</code>s, rejecting a forged challenge token with <code>429</code>, and still allowing the real owner with a server-signed token through with <code>200</code>).</li>
  <li>Run <code>node chay/api-gateway-3-4-kich-thuoc-bot/03-ranh-gioi-gateway-vs-waf.mjs</code> and add a 6th test case: a URL-encoded SQLi in the query string (<code>GET /api/search?q=%27%20OR%201=1%20--</code>) with a valid API key and Chrome <code>User-Agent</code>. Confirm that <code>Gateway only</code> returns <code>200</code> while <code>WAF + Gateway + App</code> blocks it at <code>waf-edge</code>.</li>
  <li><strong>LabFlow design check:</strong> List every route in your LabFlow gateway (<code>/api/auth/login</code>, <code>/api/rooms</code>, <code>/api/bookings</code>, <code>/api/reports/upload</code>) and write down its exact body size limit (in KB/MB), whether <code>require_content_length</code> should be <code>true</code> or <code>false</code>, and whether <code>hide_client_headers</code> should be <code>true</code> or <code>false</code>. You will wire these directly into Chapter 3&#39;s lab (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-3-5-lab">Lesson 3.5</a>).</li>
</ol>
<p><strong>Done when:</strong> All three scripts exit with code <code>0</code>, your modified Demo 1 updates all three lines (#5 flips to <code>413</code>, #6 stays <code>413</code> under <code>max 8KB</code>, Summary shows <code>upload-service=0</code>), your 6th case in Demo 3 proves URL-encoded SQLi bypasses Gateway-only but is caught by WAF, and you have a per-route protection table ready for Lab 3.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">413 Payload Too Large</span><span class="v">HTTP status returned when a request body exceeds the gateway&#39;s configured size limit for that route.</span></div>
  <div class="kv"><span class="k">411 Length Required</span><span class="v">HTTP status returned when <code>require_content_length: true</code> rejects a request missing the <code>Content-Length</code> header (e.g., HTTP/1.1 chunked or HTTP/2 without a length header).</span></div>
  <div class="kv"><span class="k">Transfer-Encoding: chunked</span><span class="v">HTTP/1.1 streaming mode that omits <code>Content-Length</code>; gateways must cap unlabelled streams (via <code>require_content_length</code>, Nginx <code>client_max_body_size</code>, or a streaming counter) to prevent bypasses.</span></div>
  <div class="kv"><span class="k">bot-detection</span><span class="v">Kong OSS plugin that blocks matching <code>User-Agent</code> regexes with <code>403</code> — useful against crude scanners, trivially bypassed by header spoofing.</span></div>
  <div class="kv"><span class="k">Credential stuffing</span><span class="v">Automated login abuse replaying leaked username/password pairs from other breaches across many rotating IP addresses.</span></div>
  <div class="kv"><span class="k">Password spraying</span><span class="v">Testing one or a few common passwords (e.g., <code>12345678</code>) across hundreds of accounts to evade per-account failed-login lockouts.</span></div>
  <div class="kv"><span class="k">Residential proxy</span><span class="v">Proxy network routing attacker traffic through real consumer/home IP addresses so requests blend in with legitimate ISP users.</span></div>
  <div class="kv"><span class="k">hide_client_headers</span><span class="v">Kong <code>rate-limiting</code> setting (<code>true</code>) that strips <code>RateLimit-*</code> and <code>X-RateLimit-*</code> response headers so attackers cannot calibrate pacing on sensitive routes like login.</span></div>
  <div class="kv"><span class="k">Account Lockout DoS</span><span class="v">Self-inflicted denial of service where hard-locking accounts after N failed logins lets attackers lock out real users on demand.</span></div>
  <div class="kv"><span class="k">request-termination</span><span class="v">Kong OSS plugin acting as an emergency kill-switch to immediately return a fixed status (e.g., <code>503</code>) on a targeted route without touching upstream services.</span></div>
  <div class="kv"><span class="k">WAF &amp; OWASP CRS / ModSecurity</span><span class="v">Web Application Firewall inspecting HTTP payloads against rulesets like the open-source OWASP Core Rule Set (commonly run by engines like ModSecurity or managed cloud WAFs).</span></div>
  <div class="kv"><span class="k">Virtual patching</span><span class="v">Deploying a temporary WAF rule to block exploitation of a newly disclosed vulnerability while engineers fix and redeploy the application code.</span></div>
  <div class="kv"><span class="k">TLS fingerprint (JA3/JA4) &amp; Turnstile</span><span class="v">JA3/JA4 hashes a client&#39;s TLS handshake parameters to catch scripts spoofing Chrome; Cloudflare Turnstile is a low-friction browser bot challenge verified server-side.</span></div>
  <div class="kv"><span class="k">Anycast, ASN &amp; BGP</span><span class="v">Anycast advertises one IP from many global edge sites to absorb DDoS; an ASN identifies a network/ISP; BGP is the protocol routers use to advertise IP routes across the Internet.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>Rate limiting counts <em>requests</em>, not <em>bytes</em> — enforce tight <strong>per-route request size limits</strong> (<code>413</code> / <code>411</code>), bound chunked or unlabelled streams (via <code>require_content_length: true</code> and Nginx <code>nginx_http_client_max_body_size</code> in Kong, or a streaming counter in custom gateways), and offload large media uploads directly to Object Storage via Presigned URLs.</li>
  <li>Kong&#39;s <code>bot-detection</code> plugin sweeps noisy scanners (<code>sqlmap</code>, <code>Nikto</code>, default scripts) cheaply, but any attacker can bypass <code>User-Agent</code> filtering in one line.</li>
  <li>Distributed <strong>credential stuffing</strong> defeats per-IP rate limits; isolate login routes with tiny body caps, <code>hide_client_headers: true</code>, and fail-closed or fallback Redis limits, then pair with <code>401</code> tracking (in <code>auth-service</code>, edge WAF, or custom Kong Lua), <strong>server-verified step-up challenges</strong>, and MFA — never permanent hard lockouts that cause Account Lockout DoS.</li>
  <li><strong>An API Gateway does NOT replace a WAF</strong> (which inspects SQLi/XSS payloads, TLS fingerprints, and absorbs edge floods) <strong>nor Application authorization</strong> (the only layer that can stop IDOR/BOLA).</li>
  <li>Treat blocking rules like production code: measure p99 payload sizes first, allowlist legitimate health checks and payment webhooks, test on staging, and keep instant GitOps rollback ready.</li>
</ul>

<a class="link-card" href="https://developer.konghq.com/gateway/" target="_blank" rel="noopener">
  <span class="lc-ico">🦍</span>
  <span class="lc-body"><span class="lc-title">Kong Gateway Documentation (Plugins: request-size-limiting, bot-detection, request-termination)</span><span class="lc-sub">Official Kong Gateway hub to verify exact plugin fields and note OSS 3.9 vs. newer version differences.</span></span>
</a>
<a class="link-card" href="https://api-security.owasp.org/editions/2023/en/0x11-t10" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">OWASP API Security Top 10 (2023)</span><span class="lc-sub">Read API4:2023 (Unrestricted Resource Consumption) and API6:2023 (Unrestricted Access to Sensitive Business Flows).</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/HTTP" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">MDN Web Docs — HTTP (413, 411, Transfer-Encoding, Content-Length)</span><span class="lc-sub">Authoritative reference for HTTP status codes and payload framing headers enforced at the gateway.</span></span>
</a>
<a class="link-card" href="https://datatracker.ietf.org/doc/html/rfc6585" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">RFC 6585 — Additional HTTP Status Codes (429 Too Many Requests)</span><span class="lc-sub">The standard defining 429 behavior when throttling abusive login and API traffic.</span></span>
</a>
<a class="link-card" href="https://engineering.fb.com/2021/10/05/networking-traffic/outage-details/" target="_blank" rel="noopener">
  <span class="lc-ico">🚨</span>
  <span class="lc-body"><span class="lc-title">Meta Engineering — More details about the October 4, 2021 outage</span><span class="lc-sub">Why automated safety audits and staged rollouts are non-negotiable whenever you push traffic-blocking rules.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 3 · Bài 3.4 · Bảo vệ hệ thống: giới hạn lượt gọi</span>
<h2>Giới hạn kích thước request, chặn bot và lạm dụng: chặn thân gói quá lớn và nhồi mật khẩu ngay ở cửa — và ranh giới vì sao gateway không thay được WAF</h2>
<p class="lead">Đếm số lượt gọi mỗi phút (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-3-1-thuat-toan">Bài 3.1</a> – <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-3-3-quota-goi">Bài 3.3</a>) chặn được những đợt xả ồ ạt, nhưng kẻ tấn công không cần bắn 1.000 request/giây mới làm sập backend của bạn. Khi gặp một service không đặt trần kích thước JSON chặt (như Spring Boot mặc định, hay một tuyến Express mà đội phát triển đã nới mức mặc định <code>100kb</code>), chỉ vài gói JSON nặng nhiều megabyte gửi đồng thời cũng đủ ép RAM container chạm trần trong khi vẫn nằm gọn dưới ngưỡng 60 lượt/phút; còn một mạng bot <strong>credential stuffing</strong> (nhồi thông tin đăng nhập bị lộ) xoay qua hàng trăm địa chỉ IP thì mỗi IP chỉ thử đúng 1 lần nên vượt sạch giới hạn theo IP. Bài này hướng dẫn bạn dựng <strong>giới hạn kích thước request theo từng route</strong> (kết hợp kiểm nhanh header và khống chế luồng chunked/không khai độ dài), xếp lớp <strong>lọc bot, gia cố tuyến đăng nhập và cầu dao khẩn cấp</strong> ngay tại API Gateway — và quan trọng nhất khi đi làm lẫn phỏng vấn: <strong>vì sao API Gateway KHÔNG bao giờ thay được WAF (Web Application Firewall — tường lửa ứng dụng web) hay phân quyền bên trong ứng dụng</strong>.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/nginx/learn?lessonSlug=nginx-7-2-khoa-gioi-han">Nginx 7.2 (Khoá giới hạn theo cái gì, và cái khoá giả mạo được)</a> và <a href="/courses/authentication/learn?lessonSlug=auth-11-3-gioi-han-tan-suat">Authentication 11.3 (Giới hạn tần suất sống nổi với lưu lượng thật)</a>: bạn đã biết vì sao khoá giới hạn theo <code>X-Forwarded-For</code> thô cho phép kẻ tấn công giả mạo để nhận cái xô mới mỗi lượt (chỉ tin proxy biên của chính mình trước), và vì sao bộ đếm dùng chung cùng chế độ hỏng mở (fail open) là nền của bảo vệ đăng nhập. Ta không lặp lại cấu hình <code>real_ip</code> của Nginx hay vòng đếm cửa sổ cố định nữa — bài này đi sâu vào <strong>chặn lạm dụng ngay ở tầng API Gateway trước khi chạm vào service phía sau</strong>, và vạch rạch ròi ranh giới giữa API Gateway, WAF và mã nguồn ứng dụng.</p></div>

<h3>1. Body quá lớn: vì sao chỉ có rate limit không cứu nổi server trước "quả bom JSON" nhiều megabyte</h3>
<p>Quay lại hình ảnh toà nhà văn phòng nhiều công ty quen thuộc. Bộ giới hạn tần suất (rate limiter) giống chiếc <strong>cửa xoay ở sảnh lễ tân</strong>: nó chỉ đếm bao nhiêu <em>người</em> đi qua mỗi phút. Giờ thử hỏi một câu rất đời thường: <em>nếu chỉ có MỘT người bước qua cửa xoay, nhưng người đó vác theo một cái tủ sắt nặng 500 kg thì sao?</em> Đồng hồ cửa xoay chỉ nhảy đúng số <strong>1</strong>, nhưng toàn bộ sảnh bị kẹt cứng, thang máy quá tải đứt cáp, và mọi nhân viên thật đứng phía sau đều đứng hình. <strong>Request size limit</strong> (giới hạn kích thước thân request) chính là <strong>cái cân hành lý và khung đo kích thước vali</strong> đặt ngay quầy lễ tân — và mỗi cửa có một khung riêng: quầy kiểm vé đăng nhập chỉ cho mang phong bì nhỏ, còn cổng nhập hàng mới cho đẩy thùng lớn.</p>
<p>Trong API HTTP thật, kẻ xấu lợi dụng việc quên giới hạn kích thước thân gói (body) để tạo ra <strong>tấn công tiêu thụ tài nguyên bất đối xứng</strong> — một mục lớn trong <strong>OWASP API4:2023 (Unrestricted Resource Consumption — Tiêu thụ tài nguyên không giới hạn)</strong>:</p>
<ul>
  <li><strong>Cạn RAM rồi bị hệ điều hành giết (OOM — Out Of Memory):</strong> Cần nói rõ điều kiện xảy ra trước: <code>express.json()</code> của Express mặc định đã giới hạn an toàn ở mức <code>100kb</code>, nên Node.js/Express chỉ dính đòn này khi đội phát triển đã nới <code>limit</code> lên quá lớn (ví dụ <code>50mb</code>) hoặc dùng parser tự viết không giới hạn — còn Spring Boot lại <strong>không đặt trần kích thước mặc định cho thân JSON</strong> (các cấu hình multipart không áp lên JSON). Khi một service không có trần chặt chạy <code>JSON.parse()</code> hay Jackson giải tuần tự (deserialize) nhiều gói JSON nặng nhiều megabyte đồng thời (như các chuỗi vài chục MB), cây đối tượng sinh ra chiếm lượng RAM gấp nhiều lần chuỗi gốc trên đường truyền. Chỉ cần vài request khổng lồ đánh song song vào một VPS nhỏ (như máy chủ 6 GB RAM chạy chung Next.js, Express, PostgreSQL và Redis) là đủ ép container vượt trần RAM rồi bị Linux giết thẳng với mã <code>Exited (137)</code>.</li>
  <li><strong>Treo event loop (vòng lặp sự kiện) hoặc cạn luồng xử lý:</strong> Việc phân tích một file JSON khổng lồ hoặc lồng sâu hàng nghìn tầng làm nghẽn luồng đơn của Node.js (hoặc chiếm sạch nhóm luồng Tomcat của Spring Boot), khiến các lệnh <code>GET /api/rooms</code> bình thường của người dùng khác bị treo rồi hết giờ chờ (timeout).</li>
  <li><strong>Lãng phí băng thông nội bộ và đánh thức backend vô ích:</strong> Ngay cả khi Express phía sau giữ nguyên <strong>mức mặc định <code>100kb</code></strong> của <code>express.json()</code>, để một gói tin khổng lồ đi lọt qua cổng vẫn làm nghẽn đường mạng nội bộ và đánh thức socket/tiến trình ở từng service trước khi Express kịp từ chối. Chặn ngay tại gateway giúp vứt bỏ thân gói rác <em>một lần duy nhất ở cửa ngoài</em>, service phía sau không tốn lấy một socket.</li>
</ul>

<h4>Hai lớp kiểm kích thước: đường nhanh theo header và bộ đếm luồng chunked</h4>
<p>Khi request tới cổng, bộ giới hạn kích thước KHÔNG được chỉ kiểm một chỗ duy nhất, vì giao thức HTTP cho phép client gửi thân gói theo hai cách khác nhau:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Chọn trần theo từng route</span><span class="lz-d">Mỗi tuyến có hạn mức riêng: ví dụ <code>2–4 KB</code> cho <code>POST /api/auth/login</code>, <code>64 KB</code> cho API JSON đặt phòng, <code>10 MB</code> cho tuyến nộp báo cáo — tuyệt đối không đặt chung một mức khổng lồ toàn hệ.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Đường nhanh header (<code>Content-Length</code>)</span><span class="lz-d">Nếu header <code>Content-Length</code> (độ dài khai báo) vượt trần, cổng trả ngay <strong><code>413 Payload Too Large</code></strong> (Thân gói quá lớn) mà không đọc một byte nào. Nếu bật <code>require_content_length: true</code> mà thiếu header này, cổng trả ngay <strong><code>411 Length Required</code></strong> (Thiếu khai báo độ dài).</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Đếm byte trực tiếp trên luồng (Streaming)</span><span class="lz-d">Nếu client gửi kiểu <code>Transfer-Encoding: chunked</code> (truyền từng khúc, không có <code>Content-Length</code>), hoặc gửi HTTP/2 không khai độ dài, cổng cộng dồn từng khúc byte đang chảy tới. Vừa vượt ngưỡng là cắt ngay và trả <strong><code>413</code></strong>.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Tách file lớn ra khỏi gateway</span><span class="lz-d">Với ảnh, video hay bộ dữ liệu hàng chục MB, đừng cho đi xuyên qua API Gateway: cấp một <strong>Presigned URL</strong> (đường dẫn ký sẵn có hạn ngắn) để trình duyệt tải thẳng lên Object Storage như Cloudflare R2 (xem khoá <a href="/courses/object-storage">Object Storage</a>).</span></div>
</div>

<h4>Cách <code>kong:3.9</code> OSS thực thi: plugin <code>request-size-limiting</code> và lớp nền Nginx của Kong</h4>
<p>Kong 3.9 bản mã nguồn mở tích hợp sẵn plugin <strong><code>request-size-limiting</code></strong>. Khi cấu hình ngoài thực tế, bạn cần nắm chắc bốn điểm quan trọng:</p>
<ul>
  <li><strong><code>allowed_payload_size</code> + <code>size_unit</code>:</strong> Đặt mức trần và đơn vị đo (<code>megabytes</code>, <code>kilobytes</code>, hoặc <code>bytes</code>). Luôn đặt trần nhỏ theo đơn vị <code>kilobytes</code> cho các route JSON và tách riêng route upload nếu thật sự cần gửi file qua cổng.</li>
  <li><strong><code>require_content_length</code> (mặc định <code>false</code>) và cách Kong xử lý khi thiếu header:</strong> Khi đặt <code>true</code>, mọi request thiếu header <code>Content-Length</code> sẽ nhận ngay <code>411 Length Required</code>. Trước khi bật, nhớ kiểm tra xem có <strong>client HTTP/1.1 gửi dạng chunked</strong>, hay <strong>client HTTP/2 truyền luồng thân gói mà không khai <code>Content-Length</code></strong> (lưu ý: HTTP/2 <em>không có</em> <code>Transfer-Encoding: chunked</code>, nó chỉ có thể không gửi <code>Content-Length</code>) đang gọi hợp lệ vào tuyến đó không. Ngược lại, khi <code>require_content_length: false</code> và request không có <code>Content-Length</code>, plugin <code>request-size-limiting</code> của Kong (chạy ở pha <code>access</code> trên OpenResty) <em>không</em> tự đếm luồng từng khúc bằng Lua — mà gọi <code>ngx.req.read_body()</code> để Nginx đọc/gom (buffer) thân gói vào RAM hoặc tệp tạm trên đĩa rồi mới kiểm tra kích thước sau khi đọc xong!</li>
  <li><strong>Lưới an toàn ở lớp nền Nginx của Kong (<code>nginx_http_client_max_body_size</code> &amp; <code>client_body_buffer_size</code>):</strong> Vì Kong chạy trên nền Nginx/OpenResty, tham số <code>nginx_http_client_max_body_size</code> (tương ứng chỉ thị <code>client_max_body_size</code> của Nginx) trong Kong <strong>mặc định là <code>0</code> (tức tắt giới hạn)</strong>! Với các tuyến để <code>require_content_length: false</code>, hãy đặt thêm một trần tổng hợp lý ở lớp Nginx (ví dụ <code>KONG_NGINX_HTTP_CLIENT_MAX_BODY_SIZE=10m</code>) để chính Nginx cắt sớm các luồng chunked quá cỡ bằng <code>413</code> trước khi <code>ngx.req.read_body()</code> kịp xả đầy đĩa tạm. Đồng thời nắm rõ <code>nginx_http_client_body_buffer_size</code> (mặc định thường là <code>8k</code>/<code>16k</code> tuỳ nền tảng): thân gói nhỏ hơn ngưỡng này được giữ trong RAM, lớn hơn sẽ ghi tràn ra tệp tạm trên ổ đĩa.</li>
  <li><strong>Phòng thủ hai lớp và bom giải nén (decompression bomb):</strong> Dù đã bật <code>request-size-limiting</code> và trần Nginx ở Kong, vẫn giữ giới hạn body hợp lý trong backend phòng đường gọi nội bộ. Ở Express, <code>express.json({ limit: ... })</code> (mặc định <code>100kb</code>) chặn trực tiếp thân JSON. Ở Spring Boot, hãy nhớ một điểm rất dễ nhầm: <code>spring.servlet.multipart.max-file-size</code> và <code>spring.servlet.multipart.max-request-size</code> <strong>CHỈ giới hạn upload file dạng multipart, KHÔNG giới hạn thân JSON</strong>; với JSON trong Spring Boot, trần kích thước phải đặt ở gateway/Nginx hoặc qua một servlet filter tự viết kiểm tra trước khi Jackson giải tuần tự. Và đừng quên bom nén gzip: một thân gói nén chỉ nặng 20 KB có thể nở ra hàng chục MB khi giải nén nếu ứng dụng không đặt trần kích thước sau giải nén.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — tăng trần toàn cục lên 50 MB chỉ vì có MỘT route upload cần (hoặc chỉ kiểm mỗi <code>Content-Length</code>).</strong> Rất nhiều đội gặp lỗi <code>413</code> khi QA thử upload ảnh đại diện hay báo cáo PDF, liền vào sửa trần toàn cục của gateway lên 50 MB cho "xong việc" rồi quên luôn. Từ giây phút đó, <em>mọi</em> route JSON nhẹ — kể cả <code>POST /api/auth/login</code> và <code>POST /api/bookings</code> — đều sẵn sàng nuốt 50 MB JSON! Nửa sau của cái bẫy: nếu tự viết middleware gateway mà chỉ kiểm <code>req.headers[&#39;content-length&#39;]</code>, kẻ xấu chỉ cần gửi <code>Transfer-Encoding: chunked</code> (không kèm <code>Content-Length</code>) là lọt qua cái một. Demo 1 ở dưới chứng minh tận mắt cả hai lớp chặn này.</p></div>

<h3>2. Chặn bot và Credential Stuffing: cổng vào chặn được tới đâu — và thứ gì đi lọt qua?</h3>
<p>Không phải kẻ phá hoại nào cũng gửi gói tin khổng lồ hay xả 1.000 request/giây từ một máy. Hai mối đe doạ xảy ra hằng ngày ngay trước cửa API là <strong>máy quét/bot cào dữ liệu tự động</strong> và <strong>credential stuffing</strong> (nhồi thông tin đăng nhập — lấy danh sách cặp <code>email:mật khẩu</code> bị lộ từ vụ rò rỉ ở website khác rồi tự động thử hàng loạt vào trang đăng nhập của bạn).</p>
<p>Ở <a href="/courses/authentication/learn?lessonSlug=auth-10-1-nhoi-tin-vat">Authentication 10.1 (Nhồi tín vật)</a> và <a href="/courses/web-security/learn?lessonSlug=sec-4-4-brute-force">Web Security 4.4 (Dò mật khẩu, nhồi thông tin đăng nhập và MFA)</a>, bạn đã học cách <em>service xác thực</em> ra quyết định rủi ro (<code>allow / challenge / block</code>), băm mật khẩu chậm và bật MFA (xác thực đa yếu tố). Giờ hãy nhìn đúng cuộc tấn công đó từ vị trí <strong>quầy lễ tân API Gateway</strong>: cổng vào làm được gì <em>trước khi</em> đợt nhồi đốt sạch CPU chạy bcrypt/Argon2 của service xác thực?</p>

<h4>Lớp A — Lọc bot thô bằng <code>bot-detection</code> (cây chổi quét rác giá rẻ, KHÔNG phải bức tường thép)</h4>
<p>Kong 3.9 OSS có sẵn plugin <strong><code>bot-detection</code></strong>. Nó đối chiếu header <code>User-Agent</code> (chuỗi định danh trình duyệt/công cụ gửi lên) với bộ biểu thức chính quy (regex) các máy quét phổ biến cùng hai mảng <code>deny</code> (chặn thêm) và <code>allow</code> (cho phép) do bạn khai báo, rồi trả ngay <strong><code>403 Forbidden</code></strong> (Bị từ chối) trước khi chạm backend.</p>
<p><strong>Giá trị thật của <code>bot-detection</code>:</strong> dọn sạch tiếng ồn tự động trên Internet — các công cụ chạy mặc định như <code>sqlmap</code>, <code>Nikto</code>, hay script <code>python-requests</code> / <code>Scrapy</code> viết vội. Quét bỏ đám rác này ở cửa ngoài giúp log ứng dụng sạch sẽ hơn (xem <a href="/courses/log-tu-a-den-z/learn?lessonSlug=log-10-9-tan-cong-web">Log từ A đến Z 10.9</a>) và tiết kiệm CPU backend.</p>
<p><strong>Vì sao TUYỆT ĐỐI không tin <code>bot-detection</code> trước kẻ tấn công có chủ đích:</strong> <code>User-Agent</code> chỉ là một dòng chữ do chính client gõ lên — y như tấm thẻ tên tự viết bằng bút chì. Kẻ xấu chỉ cần đổi một dòng header thành <code>User-Agent: Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36</code> là bước thẳng qua <code>bot-detection</code> trong nửa giây (Demo 2 Pha 1 chứng minh tận mắt).</p>

<h4>Lớp B — Gia cố tuyến đăng nhập riêng trước Credential Stuffing và Password Spraying</h4>
<p>Hãy thử tình huống "nếu… thì sao": một mạng bot thuê hàng trăm <strong>proxy dân cư (residential proxy</strong> — mạng định tuyến lưu lượng qua router/máy tính gia đình để dùng địa chỉ IP nhà mạng thật như người dùng bình thường) và bắn <strong>mỗi IP chỉ đúng 1 lượt thử đăng nhập</strong> qua 600 IP khác nhau — hoặc nhồi cùng lúc vào một tài khoản sinh viên mục tiêu (<code>sv.binh@sv.example</code>), hoặc <strong>password spraying</strong> (phun mật khẩu — lấy 1 mật khẩu phổ biến như <code>12345678</code> rải qua 600 tài khoản khác nhau để né bộ đếm sai theo từng tài khoản). Hãy nhìn xem điều gì xảy ra nếu bạn chỉ đặt giới hạn <code>5 lượt/phút theo IP</code>: <em>từng IP một đều chỉ mới dùng <code>1/5</code> nên 100% lượt tấn công lọt thẳng vào service xác thực!</em></p>
<p>Ở tầng API Gateway và phòng thủ đăng nhập, các đội vận hành luôn tách riêng <code>POST /api/auth/login</code> (cùng tuyến quên mật khẩu, xác nhận OTP) thành một <strong>tuyến bảo vệ đặc biệt</strong> với năm chốt phối hợp:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Chốt 1</span><span class="lz-t">Trần kích thước siêu nhỏ</span><span class="lz-d">Gắn <code>request-size-limiting</code> chỉ <code>2–4 KB</code> cho <code>/api/auth/login</code> — một email và mật khẩu chẳng bao giờ cần tới 1 MB.</span></div>
  <div class="lz-step"><span class="lz-k">Chốt 2</span><span class="lz-t">Ẩn header đếm lượt</span><span class="lz-d">Bật <code>hide_client_headers: true</code> (đã học ở <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-3-3-quota-goi">Bài 3.3</a>) để bot không đọc được <code>X-RateLimit-Remaining</code> rồi căn tốc độ lách ngay dưới ngưỡng còi báo động.</span></div>
  <div class="lz-step"><span class="lz-k">Chốt 3</span><span class="lz-t">Giới hạn theo IP tin cậy</span><span class="lz-d">Chặn tốc độ chặt theo IP thật lấy từ proxy biên tin cậy (tuyệt đối không lấy <code>X-Forwarded-For</code> thô dễ giả mạo) để dập các đợt xả từ một nguồn.</span></div>
  <div class="lz-step"><span class="lz-k">Chốt 4</span><span class="lz-t">Đếm lỗi <code>401</code> theo tài khoản + Bật thử thách (Step-Up Challenge)</span><span class="lz-d">Theo dõi số phản hồi <code>401</code> trên từng tài khoản mục tiêu (và/hoặc dải mạng). Khi thấy nhiều IP cùng báo <code>401</code> vào một tài khoản, yêu cầu vượt thử thách có xác minh phía server — như <strong>Cloudflare Turnstile</strong> (cơ chế kiểm tra trình duyệt âm thầm ít phiền thay cho chọn ảnh đèn giao thông) hoặc CAPTCHA — hay MFA thay vì khoá cứng tài khoản. <em>(Lưu ý: <code>kong:3.9</code> OSS không có sẵn plugin này — xem 3 hướng triển khai thật ngay dưới.)</em></span></div>
  <div class="lz-step"><span class="lz-k">Chốt 5</span><span class="lz-t">Cầu dao khẩn cấp (Kill-Switch)</span><span class="lz-d">Chuẩn bị sẵn plugin <code>request-termination</code> (và <code>ip-restriction</code> từ <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-2-4-acl-mtls">Bài 2.4</a>) trong GitOps để ngắt ngay một tuyến cũ đang bị khai thác bằng mã <code>503</code> mà không ảnh hưởng các tuyến lành mạnh khác.</span></div>
</div>

<p><strong>Ranh giới quan trọng của Chốt 4 trên <code>kong:3.9</code> OSS:</strong> Bản Kong 3.9 OSS <strong>không có sẵn plugin nào</strong> tự đọc trường <code>email</code> trong body JSON rồi đếm mã <code>401</code> trả về theo tài khoản (Demo 2 bên dưới chỉ là mô phỏng bằng Node.js để bạn thấy trọn luồng phòng thủ). Khi triển khai thật cùng Kong OSS, các đội làm Chốt 4 theo một trong ba hướng: (1) tự viết đoạn Lua gắn vào plugin có sẵn <code>pre-function</code> / <code>post-function</code> (hoặc viết một custom plugin Kong riêng) nối với Redis; (2) đặt ngay trong <code>auth-service</code> (nơi vốn đã đọc JSON đăng nhập và kiểm mật khẩu); hoặc (3) xử lý ở lớp biên WAF / Bot Management (như Cloudflare WAF + Turnstile) phối hợp cùng <code>auth-service</code>.</p>

<p><strong>Đừng quên OWASP API6:2023 (Unrestricted Access to Sensitive Business Flows — Truy cập không kiểm soát vào luồng nghiệp vụ nhạy cảm):</strong> Lạm dụng bot không chỉ xảy ra ở trang đăng nhập! Trên chính dự án LabFlow, tưởng tượng một sinh viên viết script tự động đặt sạch toàn bộ khung giờ phòng lab GPU lúc 00:00:01 ngay khi vừa mở đăng ký tuần. Dù cầm JWT hợp lệ và gửi gói JSON chỉ 200 byte, việc gom sạch tài nguyên bằng bot vẫn phá hỏng trải nghiệm của cả lớp — đó là lý do các tuyến nghiệp vụ nhạy cảm (đặt phòng, săn mã giảm giá, hỏi đáp AI) phải phối hợp giới hạn cổng với hạn mức theo tài khoản và thử thách chống bot ở biên.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — khoá cứng tài khoản nạn nhân khi thấy 5 lần sai mật khẩu từ nhiều IP (Account Lockout DoS — Tự biến lá chắn thành đòn từ chối dịch vụ).</strong> Nhiều bạn mới làm thấy credential stuffing đánh vào <code>sv.binh@sv.example</code> liền viết luật: "sai mật khẩu 5 lần ⇒ khoá tài khoản 24 giờ." Lúc này, kẻ xấu muốn phá một bạn học trước giờ thi thực hành chỉ cần viết script gửi 5 mật khẩu sai cho từng tài khoản trong lớp — khoá sạch người dùng thật theo ý muốn! Thay vì khoá cứng, hãy chuyển sang <strong>step-up challenge</strong> (bật thử thách xác minh người thật ở biên / MFA) hoặc làm chậm dần theo cặp IP + tài khoản để chủ thật vẫn đăng nhập được còn bot thì tắc tị (chứng minh ở Demo 2 Pha 2).</p></div>

<h3>3. Vì sao API Gateway KHÔNG thay được WAF (và càng không thay được Edge DDoS hay bảo mật trong app)</h3>
<p>Một trong những câu nói tốn tiền nhất của các đội mới tách microservice là: <em>"Bên mình đã dựng Kong API Gateway có rate limiting, giới hạn body và bot-detection ở cửa rồi, chắc không cần Cloudflare WAF hay kiểm dữ liệu nữa đâu!"</em></p>
<p>Hãy dùng lại liên tưởng toà nhà văn phòng để thấy ngay chỗ hổng chết người. <strong>API Gateway</strong> là <strong>nhân viên lễ tân ở sảnh</strong>: họ kiểm thẻ ra vào (API key / JWT), cân vali xem có quá cỡ không (size limit), nhắc bạn không được chạy qua cửa xoay 50 lần mỗi phút (rate limit), và đuổi người mặc áo in chữ "Kẻ trộm" (<code>bot-detection</code>). Nhân viên lễ tân <strong>KHÔNG</strong> có máy soi X-quang mở từng phong bì tìm lưỡi lam giấu bên trong (soi sâu payload SQLi/XSS), họ <strong>KHÔNG</strong> chặn nổi đám đông 10.000 người đứng chắn cứng đại lộ cách toà nhà hai ngã tư (chặn DDoS dung lượng lớn ở biên), và một khi bạn đã lên tới phòng kế toán tầng 5, lễ tân ở tầng trệt không thể biết tập hoá đơn bạn vừa xin rút là của bạn hay của khách hàng khác (phân quyền dữ liệu trong ứng dụng — IDOR).</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Tầng 1: Biên mạng / CDN &amp; Lọc DDoS</span><span class="lz-v"><em>Cloudflare Edge, AWS Shield</em> — hấp thụ lũ lưu lượng lớn ở tầng mạng L3/L4 (SYN/UDP flood) và HTTP flood khổng lồ trên mạng <strong>Anycast</strong> toàn cầu (kỹ thuật cho nhiều điểm máy chủ toàn cầu dùng chung một IP để kéo lưu lượng về nơi gần nhất) <strong>trước khi</strong> gói tin chạm tới cổng mạng VPS của bạn. (Chủ đề này có khoá riêng đang soạn: <a href="/courses/ddos-protection">DDoS Protection</a>.)</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 2: WAF (Tường lửa ứng dụng web) &amp; Quản trị Bot biên</span><span class="lz-v"><em>Cloudflare WAF, AWS WAF (<a href="/courses/cloud-aws/learn?lessonSlug=aws-5-5-waf-ddos">Cloud AWS 5.5</a>), ModSecurity (bộ máy WAF mã nguồn mở)</em> — giải mã nhiều lớp (URL-encode, double-encode, unicode) rồi soi sâu payload theo bộ luật <strong>OWASP CRS</strong> (Core Rule Set — tập luật chuẩn mở bắt SQLi, XSS, path traversal), hỗ trợ <strong>vá ảo (virtual patching</strong> — chặn tạm lỗ hổng mới công bố ngay ở WAF trong lúc dev chưa kịp sửa code và deploy), cùng <strong>dấu vân tay TLS (JA3/JA4</strong> — chữ ký bắt tay HTTPS vạch trần script giả danh trình duyệt Chrome), uy tín IP và thử thách JavaScript tàng hình.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 3: API Gateway (Kong OSS)</span><span class="lz-v"><em>Định danh API &amp; chính sách lưu lượng</em> — xác minh API key/JWT, phân quyền nhóm consumer (ACL), giới hạn lượt &amp; hạn mức Free/Pro nhiều cửa sổ, chặn kích thước body theo route (<code>413</code>/<code>411</code>), lọc <code>User-Agent</code> thô, chặn dải IP và bật cầu dao ngắt tuyến.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 4: Ứng dụng Backend (Express / Spring Boot)</span><span class="lz-v"><em>Nghiệp vụ &amp; quyền sở hữu dữ liệu</em> — dùng câu truy vấn tham số hoá chống SQLi tận gốc (<a href="/courses/web-security/learn?lessonSlug=sec-1-1-sql">Web Security 1.1</a>), kiểm chặt lược đồ đầu vào (<a href="/courses/web-security/learn?lessonSlug=sec-1-4-phong-thu">Web Security 1.4</a>), kiểm quyền sở hữu từng bản ghi chống IDOR/BOLA (<a href="/courses/web-security/learn?lessonSlug=sec-3-1-idor">Web Security 3.1</a>), băm mật khẩu và MFA.</span></div>
</div>

<h4>So sánh trực diện: API Gateway vs. WAF</h4>
<table>
  <thead>
    <tr><th>Câu hỏi kiểm chứng</th><th>API Gateway (Kong 3.9 OSS)</th><th>WAF (Tường lửa ứng dụng web)</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Việc chính sinh ra để làm</strong></td><td>Chia đường API, xác thực key/JWT, áp hạn mức consumer và trần kích thước body</td><td>Soi nội dung HTTP và hành vi client để chặn mã khai thác và bot ngụy trang</td></tr>
    <tr><td><strong>Hiểu Consumer và gói Free/Pro?</strong></td><td><strong>Có</strong> — thế mạnh lõi (phân gói, ACL, hạn mức riêng từng khách)</td><td>Hạn chế — chủ yếu dựa trên IP, <strong>ASN</strong> (mã định danh nhà mạng/ISP), quốc gia, URI, header và mẫu payload</td></tr>
    <tr><td><strong>Bắt SQLi / XSS nằm trong JSON nhỏ?</strong></td><td><strong>Không</strong> (ở bản OSS; cứ đúng key, nhỏ hơn trần và đủ lượt là cho qua)</td><td><strong>Có</strong> — giải mã và quét query, header, cookie, body theo OWASP CRS / bộ luật quản trị</td></tr>
    <tr><td><strong>Chặn được bot giả Chrome / trình duyệt không đầu?</strong></td><td><strong>Không</strong> — <code>bot-detection</code> chỉ so khớp chuỗi regex của <code>User-Agent</code></td><td><strong>Có (Bot Management ở biên)</strong> — phân tích vân tay TLS (JA3/JA4), uy tín IP và thử thách JS/Turnstile</td></tr>
    <tr><td><strong>Chịu nổi đòn lũ lưu lượng hàng chục Gbps?</strong></td><td><strong>Không</strong> — đường truyền và CPU VPS ngạt chết trước khi Kong kịp đọc gói tin</td><td><strong>WAF/CDN biên: Có</strong> — rải tải và xả lũ tại hàng trăm điểm biên Anycast trước khi chạm VPS gốc</td></tr>
    <tr><td><strong>Chặn IDOR/BOLA (<code>sv-an</code> đọc đơn đặt phòng của <code>sv-binh</code>)?</strong></td><td><strong>Không</strong> — gateway không giữ bảng dữ liệu đơn đặt phòng</td><td><strong>Không</strong> — cú pháp request sạch 100%; <strong>CHỈ service ứng dụng</strong> mới biết ai là chủ đơn</td></tr>
  </tbody>
</table>

<div class="note-ct"><strong>Kiến trúc thật của cuongthai.com:</strong> Nhìn cách <code>cuongthai.com</code> xếp đúng các lớp bảo vệ trên một VPS 6 GB RAM: <strong>Cloudflare (DNS + proxy ở biên) → nginx → Docker Compose (Next.js + Express + PostgreSQL + Redis)</strong>. Ảnh và video nặng đi thẳng ra <strong>Cloudflare R2</strong> thay vì dồn toàn bộ luồng file lớn xuyên qua Express trên VPS; chống spam câu hỏi AI đặt giới hạn nhiều tầng theo phút, theo ngày và theo IP; và sự cố thật từng xảy ra khi build nặng khiến VPS cạn RAM chết container (<code>Exited (137)</code>) càng nhắc rõ: với một VPS 6 GB RAM, để lọt thân gói khổng lồ hay rác bot vào tận container ứng dụng là tự đẩy hệ thống vào cửa chết. (Để đọc Security Events và Ray ID từ lớp biên Cloudflare, xem <a href="/courses/log-tu-a-den-z/learn?lessonSlug=log-13-3-cdn-proxy">Log từ A đến Z 13.3</a>.)</div>

<h3>4. Chạy thử từng bước: tự mắt thấy chặn body 413/411, credential stuffing và ranh giới Gateway vs. WAF</h3>
<p>Cả ba bản demo dưới đây chạy trực tiếp trên địa chỉ cục bộ <code>127.0.0.1</code> bằng Node.js thuần (<code>node:http</code>, <code>node:crypto</code> và <code>fetch</code>), không cần cài thêm thư viện ngoài. Mọi khối output đều được chép nguyên văn từ lần chạy thật trên máy soạn (macOS arm64, Node v22.23.3). Các mã HTTP và số lượt chạm backend trên máy bạn sẽ khớp y hệt; riêng các con số phụ thuộc cách hệ điều hành gộp gói TCP (như <code>stoppedAt</code> ở Demo 1) có thể khác đôi chút.</p>

<h4>Demo 1 — Giới hạn kích thước theo từng route: đường nhanh <code>Content-Length</code> vs. đếm luồng <code>chunked</code></h4>
<p>Tệp <code>chay/api-gateway-3-4-kich-thuoc-bot/01-gioi-han-kich-thuoc-body.mjs</code> bật một gateway mini (<code>:21430</code>) đứng trước <code>bookings-service (:21431)</code> và <code>upload-service (:21432)</code>. Hãy chú ý cách gateway chặn cả hai kịch bản: request khai <code>Content-Length</code> quá lớn (đường nhanh <code>413</code>) VÀ request gửi kiểu <code>Transfer-Encoding: chunked</code> cố tình không khai độ dài:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Trích từ chay/api-gateway-3-4-kich-thuoc-bot/01-gioi-han-kich-thuoc-body.mjs</span>
<span class="tok-comment">// 1. Kiểm tra require_content_length -&gt; trả HTTP 411</span>
if (route.requireContentLength &amp;&amp; clHeader === undefined) {
  res.writeHead(411, { &#39;content-type&#39;: &#39;application/json&#39;, &#39;x-gateway-block-stage&#39;: &#39;missing-content-length&#39; });
  res.end(JSON.stringify({ error_code: &#39;LENGTH_REQUIRED&#39;, message: &#39;Content-Length header is required on this route&#39; }));
  req.resume();
  return;
}
<span class="tok-comment">// 2. Đường nhanh theo header -&gt; trả HTTP 413 trước khi đọc body</span>
if (clHeader !== undefined &amp;&amp; Number(clHeader) &gt; route.maxBytes) {
  res.writeHead(413, { &#39;content-type&#39;: &#39;application/json&#39;, &#39;x-gateway-block-stage&#39;: &#39;header-fast-path&#39; });
  res.end(JSON.stringify({ error_code: &#39;PAYLOAD_TOO_LARGE&#39;, declaredBytes: Number(clHeader), maxBytes: route.maxBytes }));
  req.resume();
  return;
}
<span class="tok-comment">// 3. Đếm byte trực tiếp cho Transfer-Encoding: chunked -&gt; trả HTTP 413 ngay khi vượt trần</span>
req.on(&#39;data&#39;, (chunk) =&gt; {
  if (aborted) return;
  seenBytes += chunk.length;
  if (seenBytes &gt; route.maxBytes) {
    aborted = true;
    res.writeHead(413, { &#39;content-type&#39;: &#39;application/json&#39;, &#39;x-gateway-block-stage&#39;: &#39;stream-byte-counter&#39;, connection: &#39;close&#39; });
    res.end(JSON.stringify({ error_code: &#39;PAYLOAD_TOO_LARGE&#39;, stoppedAtBytes: seenBytes, maxBytes: route.maxBytes }));
    <span class="tok-comment">// Demo xoá bộ đệm và xả stream để client cục bộ đọc gọn JSON 413;</span>
    <span class="tok-comment">// gateway thật ở production phải ngừng đọc / đóng socket TCP ngay!</span>
    bodyChunks.length = 0;
    req.resume();
    return;
  }
  bodyChunks.push(chunk);
});</code></pre>

<p>Chạy Demo 1 (đo trên máy soạn: macOS arm64, Node v22.23.3):</p>

<pre><code class="language-bash">node chay/api-gateway-3-4-kich-thuoc-bot/01-gioi-han-kich-thuoc-body.mjs</code></pre>

<div class="out">=== DEMO 1: PER-ROUTE REQUEST SIZE LIMITS (JSON=4KB, UPLOAD=64KB) ===
1. Normal JSON (512 B) -&gt; /api/bookings (max 4KB)         : HTTP 200 | stage=passed | upstreamHit=1
2. Oversized JSON (10 KB, Content-Length) -&gt; /api/bookings: HTTP 413 | stage=header-fast-path | declared=10240B
3. Chunked (no Content-Length) -&gt; /api/strict-bookings    : HTTP 411 | stage=missing-content-length | code=LENGTH_REQUIRED
4. Chunked 10 KB (no Content-Length) -&gt; /api/bookings     : HTTP 413 | stage=stream-byte-counter | stoppedAt=6144B
5. Same 10 KB payload -&gt; /api/reports/upload (max 64KB)   : HTTP 200 | stage=passed | upstreamHit=1
6. Oversized 80 KB -&gt; /api/reports/upload (max 64KB)      : HTTP 413 | stage=header-fast-path | declared=81920B
Summary upstream hits -&gt; bookings-service=1, upload-service=1 (zero oversized payloads touched backends!)</div>

<p>Đọc kỹ các dòng 2, 3, 4 và 5 để thấy cơ chế chạy thật:</p>
<ul>
  <li>Dòng 2: gói <code>10240B</code> bị chặn ngay tại <code>header-fast-path</code> mà không tốn RAM gom thân gói.</li>
  <li>Dòng 3: tái hiện chính xác hành vi <code>require_content_length: true</code> của Kong — thiếu <code>Content-Length</code> là nhận ngay <strong><code>411 Length Required</code></strong>.</li>
  <li>Dòng 4: chứng minh vì sao cần khống chế dung lượng khi cho phép gửi chunked — vừa vượt ngưỡng <code>4096B</code>, cổng trả <code>413</code> và <code>bookings-service</code> vẫn chỉ nhận đúng <code>1</code> lượt hợp lệ từ đầu. <em>(Hai lưu ý kỹ thuật quan trọng: thứ nhất, <code>stoppedAt=6144B</code> chỉ là con số minh hoạ của lần chạy này — tuỳ cách tầng TCP của hệ điều hành gộp khúc gói tin, máy bạn có thể in giá trị khác, nên hãy kiểm điều kiện <code>stoppedAt &gt; 4096</code> chứ không ép đúng <code>6144B</code>. Thứ hai, bản demo Node cục bộ này xoá mảng <code>bodyChunks</code> rồi gọi <code>req.resume()</code> để client thử nghiệm đọc gọn JSON <code>413</code> mà không văng lỗi ngắt socket <code>ECONNRESET</code>, tức Node vẫn xả nốt các byte còn lại của luồng 10 KB; còn một <strong>gateway production thật</strong> phải ngừng đọc và đóng hẳn kết nối TCP khi vượt trần để kẻ tấn công không thể tiếp tục đổ hàng gigabyte vào socket.)</em></li>
  <li>Dòng 5: cùng gói <code>10 KB</code> đó gửi sang <code>/api/reports/upload</code> (trần <code>64 KB</code>) thì đi qua <code>200 OK</code> êm ru, còn <code>80 KB</code> ở dòng 6 vẫn bị chặn tại cửa.</li>
</ul>

<h4>Demo 2 — Qua mặt <code>bot-detection</code>, Credential Stuffing phân tán và cầu dao <code>request-termination</code> (trên <code>127.0.0.1</code>)</h4>
<p>Tệp <code>chay/api-gateway-3-4-kich-thuoc-bot/02-bot-va-credential-stuffing.mjs</code> đặt đối chứng giữa một gateway cấu hình yếu chỉ giới hạn theo IP (<code>:21433</code>) và một gateway gia cố tuyến đăng nhập (<code>:21434</code>) trước <code>auth-service (:21435)</code> qua ba pha. Nhắc lại rằng <code>kong:3.9</code> OSS <strong>không có sẵn plugin</strong> đọc <code>email</code> từ body JSON và đếm <code>401</code> — <code>safeGateway</code> dưới đây mô phỏng luồng đó bằng Node.js (thực tế triển khai bằng <code>pre-function</code>/<code>post-function</code> Lua, custom plugin, hoặc ở <code>auth-service</code> + biên WAF), và xác minh một <strong>token ký HMAC-SHA256 phía server</strong> chứ tuyệt đối không tin header tự khai từ client:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Trích từ chay/api-gateway-3-4-kich-thuoc-bot/02-bot-va-credential-stuffing.mjs</span>
<span class="tok-comment">// Phát hiện nhồi mật khẩu phân tán nhiều IP nhắm cùng 1 tài khoản:</span>
<span class="tok-comment">// Yêu cầu token thử thách do server/biên ký và kiểm chữ ký (KHÔNG tin header tự khai như X-Human-Verified: pass!)</span>
const tokenOk = verifyChallengeToken(req.headers[&#39;x-challenge-token&#39;], targetEmail);
if (targetEmail &amp;&amp; failCount &gt;= 3 &amp;&amp; !tokenOk) {
  res.writeHead(429, {
    &#39;content-type&#39;: &#39;application/json&#39;,
    &#39;x-gw-action&#39;: &#39;step-up-challenge&#39;,
    &#39;x-challenge-required&#39;: &#39;true&#39;,
  });
  res.end(JSON.stringify({
    error_code: &#39;CHALLENGE_REQUIRED&#39;,
    message: &#39;Unusual failed login volume on account; valid server-verified challenge token required&#39;,
  }));
  return;
}</code></pre>

<p>Chạy Demo 2 (đo trên máy soạn: macOS arm64, Node v22.23.3):</p>

<pre><code class="language-bash">node chay/api-gateway-3-4-kich-thuoc-bot/02-bot-va-credential-stuffing.mjs</code></pre>

<div class="out">=== PHASE 1: BOT-DETECTION (USER-AGENT FILTER) &amp; ITS TRIVIAL BYPASS ===
sqlmap/1.7            -&gt; HTTP 403 | action=bot-detection | authHitsSafe=0
python-requests/2.31  -&gt; HTTP 403 | action=bot-detection | authHitsSafe=0
Forged Mozilla/5.0 UA -&gt; HTTP 401 | action=passed | authHitsSafe=1 (UA filter bypassed!)

=== PHASE 2: DISTRIBUTED CREDENTIAL STUFFING (6 DISTINCT IPS -&gt; 1 ACCOUNT) ===
vulnGateway (IP-only limit) : [401, 401, 401, 401, 401, 401] | authHits=6/6 | X-RateLimit-Remaining=2
safeGateway (IP+acct+hidden): [401(passed), 401(passed), 401(passed), 429(step-up-challenge), 429(step-up-challenge), 429(step-up-challenge)] | authHits=3/6 | X-RateLimit-Remaining=&lt;hidden&gt;
Bot with forged token       : HTTP 429 | action=step-up-challenge | code=CHALLENGE_REQUIRED (forged header rejected!)
Real owner (signed token)   : HTTP 200 | action=passed | status=logged_in (no lockout DoS!)

=== PHASE 3: EMERGENCY KILL-SWITCH (Kong request-termination pattern) ===
POST /api/auth/legacy-login -&gt; HTTP 503 | action=request-termination | code=ROUTE_TERMINATED
GET  /api/rooms (unaffected)-&gt; HTTP 200 | action=passed</div>

<p>Hãy đọc ba pha trên như một chuỗi diễn biến sự cố thật:</p>
<ul>
  <li><strong>Pha 1:</strong> <code>sqlmap/1.7</code> và <code>python-requests/2.31</code> bị chặn ngay <code>403</code> (<code>authHitsSafe=0</code>), cứu backend khỏi máy quét thô — nhưng chỉ cần đổi <code>User-Agent</code> thành <code>Mozilla/5.0</code> là đi thẳng vào <code>auth-service</code> (<code>authHitsSafe=1</code>).</li>
  <li><strong>Pha 2:</strong> Khi 6 IP khác nhau cùng nhồi vào <code>sv.binh@sv.example</code>, <code>vulnGateway</code> để lọt <strong>cả 6/6 lượt</strong> tới backend VÀ còn tốt bụng tiết lộ <code>X-RateLimit-Remaining=2</code>. Ngược lại, <code>safeGateway</code> ẩn hoàn toàn header đếm (<code>&lt;hidden&gt;</code>), bắt được chuỗi <code>401</code> sau lần thứ 3 rồi đòi <code>step-up-challenge</code> ở các lượt 4–6, <strong>chặn đứng bot tự chèn token giả</strong> (<code>429</code>), và cho phép chủ tài khoản thật mang token đã ký hợp lệ đăng nhập <code>HTTP 200</code> (không hề bị Account Lockout DoS!). <em>Nguyên tắc bảo mật bắt buộc:</em> không bao giờ dùng header chữ thường tự khai kiểu <code>X-Human-Verified: pass</code> (bot thêm y hệt header đó là qua mặt sạch) — ngoài thực tế, gateway hoặc <code>auth-service</code> phải tự gọi API <code>siteverify</code> của Turnstile/CAPTCHA phía server (hoặc kiểm chữ ký mật mã ngắn hạn do lớp biên cấp sau khi xác minh).</li>
  <li><strong>Pha 3:</strong> Kéo cầu dao <code>request-termination</code> cắt ngay tuyến cũ <code>/api/auth/legacy-login</code> với <code>503</code> trong khi <code>GET /api/rooms</code> vẫn phục vụ <code>200 OK</code> bình thường.</li>
</ul>

<h4>Demo 3 — Tự mắt chứng minh ranh giới: API Gateway đơn độc vs. WAF + Gateway + Ứng dụng</h4>
<p>Tệp <code>chay/api-gateway-3-4-kich-thuoc-bot/03-ranh-gioi-gateway-vs-waf.mjs</code> bắn năm tình huống tấn công cụ thể trên <code>127.0.0.1</code> đi qua hai đường ống: <code>Gateway only (:21436)</code> và <code>WAF + Gateway + App (:21437)</code>. Lưu ý hai điểm về phạm vi mô phỏng: thứ nhất, cổng trong Demo 3 kiểm đường nhanh <code>User-Agent</code> và <code>Content-Length</code> trước khi đọc thân gói (nhất quán với Demo 1); thứ hai, hai biểu thức regex (<code>WAF_SQLI_RE</code>, <code>WAF_XSS_RE</code>) chỉ là <strong>luật minh hoạ đơn giản</strong> và Demo 3 <strong>không</strong> dùng để đo hiệu năng — WAF thật (Cloudflare WAF, AWS WAF, ModSecurity) chạy hàng trăm luật OWASP CRS kèm giải mã nhiều lớp và chấm điểm bất thường:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Trích từ chay/api-gateway-3-4-kich-thuoc-bot/03-ranh-gioi-gateway-vs-waf.mjs</span>
const cases = [
  { label: &#39;1. Oversized body (12 KB &gt; 4 KB)&#39;,     req: { method: &#39;POST&#39;, path: &#39;/api/notes&#39;, ua: chromeUA, body: JSON.stringify({ note: &#39;A&#39;.repeat(12000) }) } },
  { label: &#39;2. Scanner UA (Nikto/2.5)&#39;,            req: { method: &#39;GET&#39;,  path: &#39;/api/bookings/bk-101&#39;, ua: &#39;Nikto/2.5&#39; } },
  { label: &#39;3. SQLi in small JSON + Chrome UA&#39;,    req: { method: &#39;POST&#39;, path: &#39;/api/search&#39;, ua: chromeUA, body: JSON.stringify({ q: &quot;&#39; OR 1=1 --&quot; }) } },
  { label: &#39;4. XSS in small JSON + Chrome UA&#39;,     req: { method: &#39;POST&#39;, path: &#39;/api/notes&#39;, ua: chromeUA, body: JSON.stringify({ note: &#39;&lt;script&gt;alert(1)&lt;/script&gt;&#39; }) } },
  { label: &#39;5. IDOR (sv-an reads sv-binh bk-202)&#39;, req: { method: &#39;GET&#39;,  path: &#39;/api/bookings/bk-202&#39;, ua: chromeUA } },
];</code></pre>

<p>Chạy Demo 3 (đo trên máy soạn: macOS arm64, Node v22.23.3):</p>

<pre><code class="language-bash">node chay/api-gateway-3-4-kich-thuoc-bot/03-ranh-gioi-gateway-vs-waf.mjs</code></pre>

<div class="out">=== DEMO 3: API GATEWAY ALONE vs. WAF + API GATEWAY + APPLICATION ===
1. Oversized body (12 KB &gt; 4 KB)
   Gateway only           : HTTP 413 (by=api-gateway(size-limit), code=GW_PAYLOAD_TOO_LARGE)
   WAF + Gateway + App    : HTTP 413 (by=api-gateway(size-limit), code=GW_PAYLOAD_TOO_LARGE)
2. Scanner UA (Nikto/2.5)
   Gateway only           : HTTP 403 (by=api-gateway(bot-detection), code=GW_BOT_BLOCKED)
   WAF + Gateway + App    : HTTP 403 (by=api-gateway(bot-detection), code=GW_BOT_BLOCKED)
3. SQLi in small JSON + Chrome UA
   Gateway only           : HTTP 200 (by=none, code=OK)
   WAF + Gateway + App    : HTTP 403 (by=waf-edge, code=WAF_SQLI_BLOCKED)
4. XSS in small JSON + Chrome UA
   Gateway only           : HTTP 200 (by=none, code=OK)
   WAF + Gateway + App    : HTTP 403 (by=waf-edge, code=WAF_XSS_BLOCKED)
5. IDOR (sv-an reads sv-binh bk-202)
   Gateway only           : HTTP 403 (by=application-authz, code=APP_IDOR_FORBIDDEN)
   WAF + Gateway + App    : HTTP 403 (by=application-authz, code=APP_IDOR_FORBIDDEN)</div>

<p>Nhìn kỹ các trường hợp 3, 4 và 5 — chỉ vài dòng output này đã gói trọn cả một bài học kiến trúc bảo mật:</p>
<ul>
  <li>Trường hợp 1 &amp; 2 là <strong>việc của API Gateway</strong> (<code>413</code> chặn body quá cỡ, <code>403</code> quét máy dò thô).</li>
  <li>Trường hợp 3 &amp; 4 chứng minh tận mắt <strong>vì sao Gateway không thay được WAF</strong>: mang API key hợp lệ, giả <code>User-Agent</code> Chrome và gói JSON bé xíu vài chục byte, cả SQLi lẫn XSS đi thẳng qua <code>Gateway only</code> với <code>HTTP 200</code>! Chỉ lớp WAF (cùng truy vấn tham số hoá và mã hoá đầu ra trong ứng dụng) mới chặn được.</li>
  <li>Trường hợp 5 chứng minh <strong>cả Gateway lẫn WAF đều không thay được bảo mật nghiệp vụ trong ứng dụng</strong>: <code>GET /api/bookings/bk-202</code> sạch bóng ký tự độc hại, đi lọt qua cả WAF lẫn Gateway, và CHỈ tầng ứng dụng kiểm <code>booking.owner === caller</code> mới chặn được!</li>
</ul>

<h4>Cấu hình tương ứng bằng <code>kong:3.9</code> OSS (tệp khai báo DB-less <code>kong.yml</code> + lệnh <code>curl</code> — bản tham khảo chưa chạy)</h4>
<p><em>(Lưu ý: máy soạn không có Docker daemon hay ảnh <code>kong:3.9</code> đang chạy, nên tệp <code>kong.yml</code> và các lệnh <code>curl</code> dưới đây <strong>chưa chạy kiểm chứng tại chỗ</strong> và không kèm khối <code>.out</code>; các phản hồi nêu bên dưới là <strong>kết quả kỳ vọng</strong>, không phải output chụp từ lần chạy thật. Hành vi tương đương của chặn kích thước theo route, lọc bot, ẩn header đếm và ngắt tuyến khẩn cấp đã chạy thật ở Demo 1–3 phía trên.)</em></p>

<pre><code class="language-yaml"><span class="tok-comment"># kong.yml — Kong 3.9 OSS chế độ DB-less (_format_version: &quot;3.0&quot;)</span>
<span class="tok-comment"># Kết hợp request-size-limiting theo route + bot-detection + gia cố tuyến login + request-termination</span>
<span class="tok-comment"># (chưa chạy trên máy soạn — kiểm cú pháp trên máy bạn bằng: kong config parse /kong/kong.yml)</span>
_format_version: &quot;3.0&quot;

services:
  - name: auth-service
    url: http://auth-service:3001
    routes:
      - name: login-route
        paths: [&quot;/api/auth/login&quot;]
        methods: [&quot;POST&quot;]
        strip_path: false
        plugins:
          <span class="tok-comment"># Trần body siêu nhỏ chỉ cho tuyến đăng nhập (4 KB) + bắt buộc có Content-Length</span>
          - name: request-size-limiting
            config:
              allowed_payload_size: 4
              size_unit: kilobytes
              require_content_length: true
          <span class="tok-comment"># Giới hạn chặt theo IP, ẩn header đếm + khối redis: lồng nhau chuẩn Kong 3.9</span>
          <span class="tok-comment"># fault_tolerant: false (hỏng đóng) tránh mở toang tuyến login khi Redis sập</span>
          - name: rate-limiting
            config:
              minute: 10
              limit_by: ip
              policy: redis
              redis:
                host: redis
                port: 6379
                timeout: 150
              fault_tolerant: false
              hide_client_headers: true

      - name: legacy-login-route
        paths: [&quot;/api/auth/legacy-login&quot;]
        methods: [&quot;POST&quot;]
        strip_path: false
        plugins:
          <span class="tok-comment"># Cầu dao khẩn cấp: cắt ngay lưu lượng vào tuyến cũ đang bị tấn công</span>
          - name: request-termination
            config:
              status_code: 503
              message: &quot;Legacy login temporarily disabled&quot;

  - name: bookings-service
    url: http://bookings-service:3002
    routes:
      - name: bookings-json-route
        paths: [&quot;/api/bookings&quot;]
        strip_path: false
        plugins:
          - name: request-size-limiting
            config:
              allowed_payload_size: 64
              size_unit: kilobytes
              require_content_length: false

      - name: reports-upload-route
        paths: [&quot;/api/reports/upload&quot;]
        methods: [&quot;POST&quot;]
        strip_path: false
        plugins:
          <span class="tok-comment"># Chỉ riêng tuyến nộp báo cáo mới được mở trần lớn hơn (10 MB)</span>
          - name: request-size-limiting
            config:
              allowed_payload_size: 10
              size_unit: megabytes
              require_content_length: true

plugins:
  <span class="tok-comment"># Lọc máy quét thô toàn cục theo User-Agent; luôn đưa công cụ kiểm tra sức khoẻ nội bộ vào allow</span>
  - name: bot-detection
    config:
      allow:
        - &quot;^LabFlowHealthCheck&#92;/1&#92;.0&#36;&quot;
      deny:
        - &quot;sqlmap&quot;
        - &quot;Nikto&quot;
        - &quot;python-requests&quot;</code></pre>

<p><strong>Hai lưu ý cấu hình Kong 3.9 trên <code>login-route</code>:</strong> (1) Trên Kong 3.9, <code>rate-limiting</code> dùng khối lồng nhau <code>redis: { host, port, timeout }</code> (các trường phẳng cũ <code>redis_host</code>/<code>redis_port</code>/<code>redis_timeout</code> đã bị đánh dấu deprecated kèm cảnh báo — hãy kiểm đúng ảnh bạn dùng bằng <code>kong config parse</code>); (2) đặt <code>fault_tolerant: false</code> (hỏng đóng — trả <code>500</code> khi Redis sập) để tránh kịch bản Redis chết làm mở toang tuyến đăng nhập không giới hạn (các đội cần giữ đăng nhập sống cả khi Redis sập sẽ ghép thêm giới hạn cục bộ theo từng nút hoặc luật WAF ở biên). Đừng quên đặt thêm <code>KONG_NGINX_HTTP_CLIENT_MAX_BODY_SIZE=10m</code> cho container Kong làm trần cứng lớp Nginx cho các tuyến để <code>require_content_length: false</code>.</p>

<p>Trên máy có Docker của bạn, kiểm cú pháp YAML trước rồi tự kiểm chứng bốn lá chắn vào cổng <code>8000</code> (xem <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-0-2-cai-dat">Bài 0.2</a>):</p>

<pre><code class="language-bash"><span class="tok-comment"># (Chưa chạy trên máy soạn — chạy trên máy bạn với Docker + kong:3.9)</span>
<span class="tok-comment"># 0. Kiểm cú pháp tệp khai báo trước khi bật container</span>
docker run --rm -v &quot;&#36;PWD/kong.yml:/kong/kong.yml:ro&quot; kong:3.9 kong config parse /kong/kong.yml

<span class="tok-comment"># 1. Gửi User-Agent máy quét -&gt; kỳ vọng HTTP 403 Forbidden từ bot-detection</span>
curl -i -A &quot;sqlmap/1.7&quot; http://127.0.0.1:8000/api/bookings

<span class="tok-comment"># 2. Gửi body quá 4 KB vào /api/auth/login -&gt; kỳ vọng HTTP 413 Payload Too Large</span>
python3 -c &#39;import json; print(json.dumps({&quot;pad&quot;: &quot;a&quot; * 5000}))&#39; | curl -i -X POST -H &quot;Content-Type: application/json&quot; -H &quot;User-Agent: Mozilla/5.0&quot; --data-binary @- http://127.0.0.1:8000/api/auth/login

<span class="tok-comment"># 3. Gửi chunked không có Content-Length vào /api/auth/login -&gt; kỳ vọng HTTP 411 Length Required</span>
curl -i -X POST -H &quot;Transfer-Encoding: chunked&quot; -H &quot;User-Agent: Mozilla/5.0&quot; -d &#39;{&quot;email&quot;:&quot;a@b.c&quot;}&#39; http://127.0.0.1:8000/api/auth/login

<span class="tok-comment"># 4. Gọi tuyến đã kéo cầu dao request-termination -&gt; kỳ vọng HTTP 503 Service Unavailable ngay lập tức</span>
curl -i -X POST -H &quot;User-Agent: Mozilla/5.0&quot; http://127.0.0.1:8000/api/auth/legacy-login</code></pre>

<p><strong>Kết quả kỳ vọng khi chạy trên máy bạn (chưa chạy trên máy soạn):</strong> Lệnh 0 kỳ vọng báo cấu hình khai báo hợp lệ; Lệnh 1 kỳ vọng trả <code>403 Forbidden</code> mà không chạm backend; Lệnh 2 kỳ vọng trả <code>413</code> (<code>Payload Too Large</code> / <code>Request Entity Too Large</code>) do <code>request-size-limiting</code> chặn; Lệnh 3 kỳ vọng trả <code>411 Length Required</code> vì <code>login-route</code> bật <code>require_content_length: true</code>; và Lệnh 4 kỳ vọng trả <code>503 Service Unavailable</code> kèm chuỗi JSON đã cấu hình trong <code>request-termination</code> — đồng thời trên các lượt gọi đăng nhập bình thường, các header <code>X-RateLimit-*</code> và <code>RateLimit-*</code> kỳ vọng được ẩn hoàn toàn nhờ <code>hide_client_headers: true</code>.</p>

<h3>5. Góc kẻ xấu, bài học sự cố thật và những chốt an toàn khi viết luật chặn</h3>
<p>Các sự cố thật ngoài đời cho thấy rõ cả hai mặt của bài học hôm nay: <strong>chuyện gì xảy ra khi để lọt credential stuffing</strong>, và <strong>chuyện gì xảy ra khi luật chặn hay lệnh vận hành viết lỗi tự bắn vào chân mình</strong>.</p>

<div class="callout warn"><p><strong>Sự cố credential stuffing thật — 23andMe (tháng 10–12/2023):</strong> Theo các thông báo bảo mật chính thức của 23andMe và hồ sơ nộp Uỷ ban Chứng khoán Mỹ (SEC Form 8-K/A), kẻ tấn công <em>không</em> đột nhập thẳng vào cơ sở dữ liệu lõi của 23andMe. Thay vào đó, chúng chạy <strong>credential stuffing</strong> bằng danh sách email/mật khẩu bị lộ từ các vụ rò rỉ ở website khác nhắm vào những tài khoản dùng lại mật khẩu và chưa bật xác thực hai yếu tố (2FA), chiếm trực tiếp khoảng <strong>14.000 tài khoản</strong> (~0,1% người dùng). Do các tài khoản này bật tính năng chia sẻ <em>DNA Relatives</em> và <em>Family Tree</em>, kẻ xấu cào luôn dữ liệu hồ sơ và nguồn gốc di truyền liên quan của tổng cộng khoảng <strong>6,9 triệu người dùng</strong>. <strong>Cách phòng thủ nhiều lớp thu hẹp bán kính thiệt hại:</strong> gia cố tuyến <code>/login</code> ở gateway (trần body vài KB, ẩn header đếm, chặn IP tin cậy), kết hợp lọc bot biên và thử thách xác minh phía server, bắt buộc MFA/2FA cùng kiểm tra mật khẩu bị lộ trong <code>auth-service</code>, và đặt giới hạn tốc độ/chống cào chặt cho các luồng nghiệp vụ nhạy cảm (OWASP API6:2023) để một tài khoản bị lộ không thể hút sạch dữ liệu của hàng triệu hồ sơ liên kết.</p></div>

<p>Ở chiều ngược lại, luật chặn ở cổng giống như con dao hai lưỡi: nó cắt cổ kẻ tấn công trong vài mili-giây, nhưng nếu viết nhầm một ký tự, nó cũng cắt sạch khách hàng thật nhanh y như vậy. Dù không phải sự cố về kích thước body hay credential stuffing, bài phân tích kỹ thuật chính thức của <strong>Meta/Facebook ngày 04/10/2021</strong> vẫn là bài học kinh điển về <em>luật chặn và tự động hoá bảo trì tự bắn vào chân</em>: một lệnh bảo trì định kỳ vô tình cắt kết nối mạng xương sống, công cụ kiểm tra an toàn cho lệnh bảo trì (audit tool) có lỗi nên không chặn lệnh đó lại, kéo theo DNS tự rút quảng bá <strong>BGP</strong> (Border Gateway Protocol — giao thức định tuyến liên mạng giúp các nhà mạng Internet biết đường gửi gói tin tới dải IP nào) trên toàn cầu. Đúng nguyên tắc ấy áp lên các luật chặn ở gateway: chỉ cần một biểu thức regex viết quá rộng trong <code>bot-detection</code> (chẳng hạn chặn chữ <code>curl</code> làm gãy luôn kịch bản smoke-test CI của chính đội bạn, hoặc gõ nhầm mẫu khớp trúng chữ <code>Mobile</code>), hay gõ nhầm dải IP trong <code>ip-restriction</code> chặn nhầm dải proxy của Cloudflare, là cả hệ thống mất sạch người dùng thật chỉ sau một lần đẩy cấu hình!</p>

<div class="callout danger"><p><strong>Bài học tránh sự cố tự bắn vào chân (liên hệ Meta 04/10/2021 &amp; vận hành thực tế):</strong> Đừng bao giờ đẩy một regex <code>bot-detection</code> mới, danh sách <code>ip-restriction</code> hay trần <code>request-size-limiting</code> chặt hơn thẳng lên production khi chưa: (1) đo kích thước thân gói p99 và danh sách <code>User-Agent</code> hợp lệ (health check, app di động, webhook thanh toán) từ access log thật, (2) chạy smoke-test tự động trên staging, và (3) có đường quay lui (rollback) trong GitOps chỉ bằng một lệnh. Nhớ cách <code>cuongthai.com</code> chạy cửa kiểm smoke-test gọi các route cốt lõi ngay sau khi tráo container — bổ sung kiểm thử với đúng <code>User-Agent</code> thật và kích thước JSON thật sẽ bắt ngay luật chặn bị viết quá tay trong vài giây.</p></div>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Đo kích thước p99 trước khi siết trần</div><div class="lz-nsub">Đọc log thật trước khi hạ <code>request-size-limiting</code>; giữ trần nhỏ cho tuyến JSON và tách riêng tuyến upload (hoặc tải thẳng lên Object Storage bằng Presigned URL).</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Không tin <code>User-Agent</code> hay <code>X-Forwarded-For</code> thô</div><div class="lz-nsub">Coi <code>bot-detection</code> chỉ là chổi quét máy dò thô; luôn lấy IP thật từ proxy biên tin cậy (Nginx/Cloudflare) trước khi áp giới hạn hay chặn IP.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Bật thử thách, không khoá cứng vĩnh viễn</div><div class="lz-nsub">Trước credential stuffing phân tán, phối hợp giới hạn ẩn header tại cổng với thử thách Turnstile/CAPTCHA ở biên và MFA trong app để bot tắt điện còn chủ thật vẫn vào được.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Xếp chồng Biên + WAF + Gateway + Ứng dụng</div><div class="lz-nsub">Để Biên/WAF cản lũ lưu lượng và soi SQLi/XSS; để Kong giữ định danh API, hạn mức và trần kích thước; để Express/Spring Boot kiểm quyền sở hữu dữ liệu (IDOR/BOLA).</div></div></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — quên đưa webhook thanh toán và công cụ giám sát vào danh sách <code>allow</code> của <code>bot-detection</code>.</strong> Nhiều hệ thống gửi webhook (như cổng thanh toán hay GitHub) và dịch vụ kiểm tra uptime dùng chuỗi <code>User-Agent</code> tự đặt hoặc mang tên thư viện HTTP (đôi khi có <code>Go-http-client</code>, <code>Java/</code> hoặc <code>python-requests</code>). Nếu bật <code>bot-detection</code> toàn cục mà quên miễn trừ cho tuyến webhook đã xác thực chữ ký hoặc quên khai báo đúng mẫu của họ vào <code>allow</code>, cổng sẽ âm thầm trả <code>403</code> cho mọi thông báo thanh toán — khiến khách trả tiền gói Pro xong mà tài khoản mãi không được nâng cấp!</p></div>

<h3>Ở công ty làm thế nào</h3>
<ul>
  <li><strong>Mọi luật chặn đều nằm trong Git, có người review và chạy lại trên staging:</strong> Mọi thay đổi ở <code>request-size-limiting</code>, <code>bot-detection</code>, <code>ip-restriction</code> hay <code>request-termination</code> đều nằm trong tệp cấu hình khai báo quản lý bằng Git (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-1-3-khai-bao">Bài 1.3</a>), qua Pull Request có người duyệt và vượt smoke-test ở môi trường staging trước khi lên production.</li>
  <li><strong>Chạy luật WAF mới ở chế độ "Chỉ ghi log" (Log / Simulate) trước khi bật "Chặn" (Block):</strong> Khi kích hoạt bộ luật OWASP CRS mới hoặc siết giới hạn body, đội vận hành thường để chế độ ghi nhận cảnh báo 24–48 giờ để chắc chắn không có cảnh báo giả (false positive) chặn nhầm khách thật.</li>
  <li><strong>Tách hẳn đường upload file nặng khỏi đường API:</strong> Tuyến API đi qua gateway giữ trần gọn <code>64 KB – 1 MB</code>; file ảnh/video nặng đi trực tiếp từ trình duyệt lên S3/R2 qua Presigned URL có hạn ngắn để gateway và container backend không bao giờ phải gánh luồng nhị phân hàng gigabyte.</li>
  <li><strong>Khoá chặt Admin API và theo dõi các mã lỗi bảo mật theo route:</strong> Không bao giờ mở Admin API của Kong (<code>:8001</code>) ra Internet (xem <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-8-3-bao-mat-admin">Bài 8.3</a>). Theo dõi đột biến mã <code>413</code>, <code>403</code>, <code>401</code> và <code>429</code> theo từng route trên log tập trung và dashboard (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-5-1-log">Bài 5.1</a> &amp; <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-5-2-metrics">Bài 5.2</a>) — một đợt tăng vọt mã <code>401</code> trên <code>/api/auth/login</code> trong khi mỗi IP chỉ gọi 1–2 lần chính là dấu hiệu kinh điển của credential stuffing phân tán.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>[Thực tập / Fresher] "Hệ thống đã có rate limit 60 lượt/phút ở API Gateway rồi, sao còn phải giới hạn kích thước request nữa?"</strong>
    <br><em>Câu trả lời mẫu:</em> Rate limit chỉ đếm <em>số lượng</em> request, không cân xem mỗi request nặng bao nhiêu byte. Trước một backend không có trần JSON mặc định (như Spring Boot) hay một tuyến Express đã nới mức mặc định <code>100kb</code>, chỉ cần vài gói JSON nặng nhiều megabyte gửi đồng thời — hoàn toàn dưới ngưỡng 60 lượt/phút — cũng đủ làm RAM phình mạnh khi giải tuần tự rồi gây OOM. Đặt giới hạn kích thước theo từng route tại gateway sẽ trả ngay <code>413 Payload Too Large</code> trước khi thân gói chạm vào bộ nhớ backend.
    <br><em>Câu hỏi đào sâu ("vì sao?"):</em> "Nếu kẻ tấn công không gửi header <code>Content-Length</code> mà dùng <code>Transfer-Encoding: chunked</code> thì sao?" → Giải thích cần khống chế cả luồng không khai độ dài: trên Kong thì bật <code>require_content_length: true</code> (trả <code>411</code>) kèm trần nền Nginx <code>nginx_http_client_max_body_size</code> (vì plugin của Kong gọi <code>ngx.req.read_body()</code> để buffer khi <code>require_content_length: false</code>), còn ở gateway tự viết thì đếm byte theo luồng và cắt kết nối khi vượt trần.
    <br><em>Lỗi trả lời hay gặp:</em> Đề xuất tăng trần toàn cục của gateway lên 50 MB cho mọi route vì có một màn hình upload ảnh, thay vì đặt trần riêng theo route hoặc đẩy file lớn bằng Presigned URL lên Object Storage.</li>

  <li><strong>[1–2 năm kinh nghiệm] "Tuyến đăng nhập đã có rate limit 5 lượt/phút theo IP và bật <code>bot-detection</code> của Kong, sao credential stuffing vẫn lọt qua? Bạn sửa thế nào?"</strong>
    <br><em>Câu trả lời mẫu:</em> Có hai kẽ hở: thứ nhất, <code>bot-detection</code> chỉ lọc <code>User-Agent</code>, mà bot đổi thành <code>Mozilla/5.0</code> trong một dòng. Thứ hai, credential stuffing phân tán xoay qua hàng trăm IP proxy dân cư nên mỗi IP chỉ thử đúng 1 lần (nằm dưới ngưỡng theo IP). Cách sửa: tách tuyến <code>/api/auth/login</code> riêng với trần body vài KB, ẩn header <code>X-RateLimit-*</code>, theo dõi đột biến mã <code>401</code> theo tài khoản mục tiêu và dải mạng (ở <code>auth-service</code>, WAF biên, hoặc Lua tuỳ biến trên Kong), rồi kích hoạt thử thách ở biên có xác minh phía server (Turnstile/CAPTCHA) + MFA thay vì khoá cứng tài khoản.
    <br><em>Câu hỏi đào sâu ("vì sao?"):</em> "Sao không khoá luôn tài khoản 24 giờ sau 5 lần nhập sai mật khẩu cho nhanh?" → Giải thích Account Lockout DoS: kẻ xấu sẽ lợi dụng luật đó để chủ động khoá sạch tài khoản của người dùng thật.
    <br><em>Lỗi trả lời hay gặp:</em> Chỉ trả lời "chặn vĩnh viễn IP đó" (vô tác dụng trước proxy dân cư xoay IP và dễ chặn oan cả mạng NAT chung của trường đại học hay văn phòng).</li>

  <li><strong>[2–3+ năm / System Design] "Mình dùng luôn Kong API Gateway để tiết kiệm tiền khỏi mua WAF như Cloudflare WAF hay AWS WAF được không?"</strong>
    <br><em>Câu trả lời mẫu:</em> Không — hai lớp này giải hai bài toán khác nhau. Kong OSS rất mạnh về định danh API (key/JWT), hạn mức theo gói consumer, trần kích thước theo route và lọc header/IP cơ bản, nhưng nó <em>không</em> giải mã và soi sâu payload để bắt SQLi/XSS/lỗ hổng zero-day, <em>không</em> phân tích dấu vân tay TLS (JA3/JA4) hay phát thử thách JS chống bot tinh vi, và không thể đỡ lũ DDoS hàng chục Gbps trước khi nghẽn đường mạng VPS gốc. Kiến trúc production xếp chồng Biên/WAF phía trước API Gateway, đồng thời vẫn bắt buộc dùng truy vấn tham số hoá và kiểm quyền sở hữu dữ liệu (IDOR/BOLA) bên trong ứng dụng.
    <br><em>Câu hỏi đào sâu ("vì sao?"):</em> "Nếu kẻ tấn công tìm ra IP thật của VPS rồi đánh thẳng, bỏ qua Cloudflare thì lớp WAF có còn tác dụng không?" → Giải thích phải khoá tường lửa VPS gốc chỉ nhận cổng 80/443 từ dải IP Cloudflare (hoặc dùng mTLS / Tunnel — xem thêm ở <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-8-2-tan-cong">Bài 8.2</a> và khoá <a href="/courses/ddos-protection">DDoS Protection</a> đang soạn).
    <br><em>Lỗi trả lời hay gặp:</em> Cho rằng "có WAF là khỏi lo lỗi bảo mật trong code" — quên mất tấn công logic nghiệp vụ sạch cú pháp như IDOR/BOLA đi lọt qua cả WAF lẫn Gateway.</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
  <li>Chạy <code>node chay/api-gateway-3-4-kich-thuoc-bot/01-gioi-han-kich-thuoc-body.mjs</code>. Sau đó sửa bảng <code>ROUTES</code> trong chính tệp đó để hạ trần của <code>/api/reports/upload</code> từ <code>64 * 1024</code> xuống <code>8 * 1024</code> rồi chạy lại: kiểm chứng đủ cả 3 dòng bị ảnh hưởng — dòng <strong>#5</strong> đổi từ <code>HTTP 200 | stage=passed | upstreamHit=1</code> thành <code>HTTP 413 | stage=header-fast-path | declared=10240B</code> (nhãn hiện <code>max 8KB</code>), dòng <strong>#6</strong> vẫn là <code>HTTP 413 | stage=header-fast-path | declared=81920B</code> (nhãn hiện <code>max 8KB</code>), và dòng <strong>Summary</strong> đổi từ <code>upload-service=1</code> thành <code>upload-service=0</code> (sau đó trả lại như cũ).</li>
  <li>Chạy <code>node chay/api-gateway-3-4-kich-thuoc-bot/02-bot-va-credential-stuffing.mjs</code>. Quan sát kỹ Pha 1 (<code>sqlmap/1.7</code> bị chặn còn <code>Mozilla/5.0</code> giả đi lọt) và Pha 2 (<code>vulnGateway</code> cho lọt 6/6 lượt còn <code>safeGateway</code> chuyển sang <code>step-up-challenge</code> sau 3 lượt <code>401</code>, từ chối token giả bằng <code>429</code>, nhưng vẫn cho chủ thật cầm token đã ký đăng nhập <code>200 OK</code>).</li>
  <li>Chạy <code>node chay/api-gateway-3-4-kich-thuoc-bot/03-ranh-gioi-gateway-vs-waf.mjs</code> rồi tự thêm tình huống thứ 6 vào mảng <code>cases</code>: một đòn SQLi đã mã hoá URL nằm trong query string (<code>GET /api/search?q=%27%20OR%201=1%20--</code>) mang API key hợp lệ và <code>User-Agent</code> Chrome. Xác nhận rằng <code>Gateway only</code> trả <code>200</code> trong khi <code>WAF + Gateway + App</code> chặn ngay ở <code>waf-edge</code>.</li>
  <li><strong>Thiết kế cho dự án LabFlow:</strong> Liệt kê tất cả các route trên cổng LabFlow của bạn (<code>/api/auth/login</code>, <code>/api/rooms</code>, <code>/api/bookings</code>, <code>/api/reports/upload</code>) rồi chốt thành bảng: trần kích thước body (KB/MB), <code>require_content_length</code> bật <code>true</code> hay <code>false</code>, và <code>hide_client_headers</code> bật <code>true</code> hay <code>false</code>. Bạn sẽ đưa thẳng bảng này vào bài Lab Chương 3 (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-3-5-lab">Bài 3.5</a>).</li>
</ol>
<p><strong>Đạt khi:</strong> Cả ba script chạy xong với mã thoát <code>0</code>, bản sửa Demo 1 đổi đúng cả 3 dòng (#5 sang <code>413</code>, #6 giữ <code>413</code> ở mức <code>max 8KB</code>, Summary còn <code>upload-service=0</code>), tình huống #6 ở Demo 3 chứng minh SQLi mã hoá URL lọt qua Gateway đơn độc nhưng bị WAF bắt gọn, và bạn có sẵn bảng chính sách kích thước + ẩn header theo route cho Lab 3.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">413 Payload Too Large (Thân gói quá lớn)</span><span class="v">Mã HTTP cổng trả về khi kích thước thân request vượt quá trần đã đặt cho tuyến đó.</span></div>
  <div class="kv"><span class="k">411 Length Required (Thiếu khai báo độ dài)</span><span class="v">Mã HTTP trả về khi bật <code>require_content_length: true</code> mà client gửi request thiếu header <code>Content-Length</code> (như HTTP/1.1 chunked hoặc HTTP/2 không khai độ dài).</span></div>
  <div class="kv"><span class="k">Transfer-Encoding: chunked (Truyền theo khúc)</span><span class="v">Chế độ gửi thân HTTP/1.1 thành từng mẩu mà không báo trước tổng dung lượng; cần chặn bằng <code>require_content_length</code>, trần Nginx <code>client_max_body_size</code> hoặc bộ đếm byte luồng.</span></div>
  <div class="kv"><span class="k">bot-detection (Lọc bot theo User-Agent)</span><span class="v">Plugin mã nguồn mở của Kong chặn các chuỗi <code>User-Agent</code> khớp regex bằng <code>403</code> — hữu ích quét máy dò thô, nhưng dễ bị qua mặt khi đổi header.</span></div>
  <div class="kv"><span class="k">Credential stuffing (Nhồi thông tin đăng nhập)</span><span class="v">Tấn công tự động lấy danh sách email/mật khẩu lộ từ nơi khác rồi thử hàng loạt qua nhiều IP xoay vòng.</span></div>
  <div class="kv"><span class="k">Password spraying (Phun mật khẩu)</span><span class="v">Thử một hoặc vài mật khẩu phổ biến (như <code>12345678</code>) rải qua hàng trăm tài khoản khác nhau để tránh kích hoạt bộ đếm sai theo từng tài khoản.</span></div>
  <div class="kv"><span class="k">Residential proxy (Proxy dân cư)</span><span class="v">Mạng proxy mượn địa chỉ IP thật của router/thiết bị gia đình khiến lưu lượng bot lẫn vào người dùng nhà mạng bình thường.</span></div>
  <div class="kv"><span class="k">hide_client_headers (Ẩn header đếm lượt)</span><span class="v">Tuỳ chọn (<code>true</code>) của plugin <code>rate-limiting</code> trên Kong giúp bỏ các header <code>RateLimit-*</code> và <code>X-RateLimit-*</code> để kẻ tấn công không dò được ngưỡng trên tuyến đăng nhập.</span></div>
  <div class="kv"><span class="k">Account Lockout DoS (Từ chối dịch vụ bằng khoá tài khoản)</span><span class="v">Tác dụng phụ khi khoá cứng tài khoản sau N lần sai mật khẩu, giúp kẻ xấu chủ động khoá người dùng thật theo ý muốn.</span></div>
  <div class="kv"><span class="k">request-termination (Cầu dao ngắt tuyến)</span><span class="v">Plugin mã nguồn mở của Kong lập tức trả một mã lỗi cố định (như <code>503</code>) cho route chỉ định mà không chuyển tiếp xuống backend.</span></div>
  <div class="kv"><span class="k">WAF &amp; OWASP CRS / ModSecurity (Tường lửa ứng dụng web)</span><span class="v">Lớp soi sâu nội dung HTTP dựa trên tập luật mở OWASP Core Rule Set (thường chạy trên bộ máy ModSecurity hoặc WAF đám mây) để bắt SQLi, XSS, path traversal.</span></div>
  <div class="kv"><span class="k">Virtual patching (Vá ảo)</span><span class="v">Viết luật chặn tạm ở WAF để bít đường khai thác lỗ hổng mới công bố trong lúc đội dev chưa kịp vá mã nguồn và deploy.</span></div>
  <div class="kv"><span class="k">TLS fingerprint (JA3/JA4) &amp; Turnstile</span><span class="v">JA3/JA4 băm tham số bắt tay HTTPS để phát hiện script giả danh Chrome; Cloudflare Turnstile là thử thách kiểm tra trình duyệt ít phiền, được xác minh phía server.</span></div>
  <div class="kv"><span class="k">Anycast, ASN &amp; BGP (Định tuyến biên Internet)</span><span class="v">Anycast dùng chung 1 IP ở nhiều điểm biên toàn cầu để hấp thụ DDoS; ASN là mã định danh một nhà mạng/ISP; BGP là giao thức định tuyến dải IP giữa các mạng trên Internet.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Rate limit đếm <em>số request</em>, không đếm <em>số byte</em> — luôn đặt <strong>giới hạn kích thước theo từng route</strong> (<code>413</code> / <code>411</code>), khống chế luồng chunked/không khai độ dài (bằng <code>require_content_length: true</code> và trần Nginx <code>nginx_http_client_max_body_size</code> trên Kong, hoặc bộ đếm byte luồng ở gateway tự viết), và đẩy file media nặng thẳng lên Object Storage qua Presigned URL.</li>
  <li>Plugin <code>bot-detection</code> của Kong quét máy dò thô (<code>sqlmap</code>, <code>Nikto</code>, script mặc định) rất rẻ, nhưng kẻ tấn công có thể qua mặt bộ lọc <code>User-Agent</code> chỉ bằng một dòng header.</li>
  <li><strong>Credential stuffing</strong> phân tán dễ dàng vượt giới hạn theo IP; hãy tách riêng tuyến đăng nhập với trần body nhỏ, bật <code>hide_client_headers: true</code> và cân nhắc <code>fault_tolerant: false</code> (hoặc fallback cục bộ), rồi ghép đếm lỗi <code>401</code> (ở <code>auth-service</code>, WAF biên, hoặc Lua Kong) cùng <strong>thử thách xác minh phía server</strong> và MFA — tránh khoá cứng gây Account Lockout DoS.</li>
  <li><strong>API Gateway KHÔNG thay được WAF</strong> (soi sâu SQLi/XSS, dấu vân tay TLS, hấp thụ lũ ở biên) <strong>và cũng KHÔNG thay được phân quyền trong ứng dụng</strong> (nơi duy nhất chặn được IDOR/BOLA).</li>
  <li>Coi mọi luật chặn như mã nguồn production: đo kích thước p99 trong log trước, miễn trừ webhook/health-check hợp lệ, thử trên staging và luôn có đường quay lui GitOps tức thì.</li>
</ul>

<a class="link-card" href="https://developer.konghq.com/gateway/" target="_blank" rel="noopener">
  <span class="lc-ico">🦍</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Kong Gateway (Plugin: request-size-limiting, bot-detection, request-termination)</span><span class="lc-sub">Tra đúng tên trường plugin và phân biệt tính năng trên kong:3.9 OSS với các bản mới hơn.</span></span>
</a>
<a class="link-card" href="https://api-security.owasp.org/editions/2023/en/0x11-t10" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">OWASP API Security Top 10 (2023)</span><span class="lc-sub">Đọc sâu API4:2023 (Tiêu thụ tài nguyên không giới hạn) và API6:2023 (Lạm dụng luồng nghiệp vụ nhạy cảm).</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/HTTP" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">MDN Web Docs — HTTP (413, 411, Transfer-Encoding, Content-Length)</span><span class="lc-sub">Tài liệu chuẩn về các mã trạng thái và header đóng khung thân gói HTTP mà gateway kiểm tra.</span></span>
</a>
<a class="link-card" href="https://datatracker.ietf.org/doc/html/rfc6585" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">RFC 6585 — Mã trạng thái HTTP bổ sung (429 Too Many Requests)</span><span class="lc-sub">Chuẩn hoá hành vi trả 429 khi kìm hãm lưu lượng đăng nhập và API bị lạm dụng.</span></span>
</a>
<a class="link-card" href="https://engineering.fb.com/2021/10/05/networking-traffic/outage-details/" target="_blank" rel="noopener">
  <span class="lc-ico">🚨</span>
  <span class="lc-body"><span class="lc-title">Meta Engineering — Chi tiết sự cố ngày 04/10/2021</span><span class="lc-sub">Bài học vì sao công cụ kiểm tra tự động và thử nghiệm theo tầng là bắt buộc khi đẩy luật chặn lưu lượng.</span></span>
</a>
</div>
`,
    },
    {
      title: "3.5 — 🧪 Lab 3 & Milestone 3: Rate limits, Redis cluster, quotas & abuse defense|||3.5 — 🧪 Lab 3 & Mốc dự án 3: Giới hạn lượt, cụm Redis, hạn mức & chống lạm dụng",
      slug: "api-gateway-3-5-lab",
      type: "EXERCISE",
      isFreePreview: true,
      description: "Bài lab tổng hợp Chương 3: vá 9 lỗ hổng bảo vệ lưu lượng (Token Bucket, Sliding Window, đếm nguyên tử Redis Lua dùng TIME qua 2 node, fail-open/fail-closed khi brownout, gói Free/Pro + weighted credits, 429/Retry-After theo RFC 6585/9110 + RateLimit-* + CORS expose, giới hạn body/chunked, chống bot/credential stuffing và request-termination) đạt 10/10, kiểm định Red-Team bằng curl + WAF giả lập, đối chiếu khả năng Kong 3.9 DB-less và hoàn thành Mốc dự án 3.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 3 · Lesson 3.5 · Lab 3 &amp; Milestone 3</span>
<h2>Protect the front door under load — algorithms, shared Redis counting, plan quotas, body limits, and abuse defense</h2>
<p class="lead">Rate limiting and abuse controls only prove themselves when real burst traffic, Redis outages, spoofed plan headers, chunked payloads, and multi-IP login floods hit the gateway at once. In this hands-on lab, you will diagnose and fix nine Chapter 3 protection gaps across a two-node gateway cluster backed by live Redis 8.2.2, verify every defense with real <code>curl</code> red-team probes plus a simulated Edge WAF contrast, map the setup against Kong OSS <code>kong:3.9</code> DB-less (including what OSS can and cannot do), and ship Course Project Milestone 3.</p>

<div class="callout ok"><p>↪ Already learned in foundational courses: the four Redis rate-limiting patterns (<a href="/courses/redis/learn?lessonSlug=rd-3-5-gioi-han-tan-suat">Redis 3.5</a>), token bucket &amp; <code>RateLimit</code> headers inside Express (<a href="/courses/api-design/learn?lessonSlug=api-5-3-rate-limit">API Design 5.3</a>), client backoff &amp; retry discipline (<a href="/courses/api-design/learn?lessonSlug=api-5-2-retry">API Design 5.2</a>), sharing rate-limit state across multiple app instances (<a href="/courses/api-design/learn?lessonSlug=api-12-5-chia-se">API Design 12.4</a>), Nginx <code>limit_req</code> &amp; non-spoofable keys (<a href="/courses/nginx/learn?lessonSlug=nginx-7-1-limit-req">Nginx 7.1</a>, <a href="/courses/nginx/learn?lessonSlug=nginx-7-2-khoa-gioi-han">7.2</a>), credential stuffing &amp; login rate limiting (<a href="/courses/authentication/learn?lessonSlug=auth-10-1-nhoi-tin-vat">Authentication 10.1</a>, <a href="/courses/authentication/learn?lessonSlug=auth-11-3-gioi-han-tan-suat">11.3</a>), SQL injection (<a href="/courses/web-security/learn?lessonSlug=sec-1-1-sql">Web Security 1.1</a>), and cloud WAF fundamentals (<a href="/courses/cloud-aws/learn?lessonSlug=aws-5-5-waf-ddos">Cloud AWS 5.5</a>).</p></div>
<p><em>Upcoming course (in progress):</em> edge volumetric DDoS defense will be covered in depth in <a href="/courses/ddos-protection">DDoS Protection</a>.</p>
<p><strong>Synthesizing all of Chapter 3 in this course:</strong> this lab merges every protection layer taught across the four Chapter 3 lessons into one multi-node gateway — matching Token Bucket (burst-friendly lazy refill) and Sliding Window Counter (closing the 2&times; boundary gap) to each route (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-3-1-thuat-toan">Lesson 3.1</a>); replacing broken in-RAM per-node counters with atomic Redis Lua scripts (using Redis&#39;s own <code>TIME</code> clock) plus timeouts for <strong>brownouts</strong> (when Redis accepts TCP sockets like a blackhole but hangs without replying), a short circuit breaker, and route-specific fail-open vs. fail-closed policies (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-3-2-redis-cum">Lesson 3.2</a>); enforcing Free vs. Pro tiers from server-side consumer records without burning daily quota on burst or credit <code>429</code>s, metering weighted print credits with hot plan upgrades, and exposing <code>429</code> + <code>Retry-After</code> (RFC 6585 / RFC 9110), IETF-draft <code>RateLimit-*</code>, and de facto <code>X-RateLimit-*</code> headers through CORS (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-3-3-quota-goi">Lesson 3.3</a>); and capping per-route payload sizes (including streaming byte counts for <code>Transfer-Encoding: chunked</code>), blocking scanner bots, hardening login with hidden headers and right-to-left <code>X-Forwarded-For</code> <strong>step-up</strong> challenges (asking suspicious unknown IPs for extra verification like CAPTCHA/OTP instead of hard-locking the account), isolating broken routes with emergency <code>request-termination</code>, and verifying where the gateway ends and an Edge WAF begins (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-3-4-kich-thuoc-bot">Lesson 3.4</a>).</p>

<h3>Context &amp; real-world ticket (internship ticket GW-305)</h3>
<p>Picture your fourth week of internship on a backend platform team. Right before final-exam week, traffic spikes on a new internal portal — <strong>Campus Print &amp; Study Archive Gateway</strong> — where a round-robin load balancer sits in front of <strong>two API Gateway nodes</strong> (<code>gw-node-1</code> and <code>gw-node-2</code>) protecting two microservices: <strong><code>catalog-node</code></strong> (Node.js serving study PDFs on <code>GET /api/docs</code>, search on <code>GET /api/docs/search</code>, paid printing jobs on <code>POST /api/print/jobs</code> where color-binding costs 3 credits and standard printing costs 1 credit, plus an overloaded legacy dump on <code>GET /api/print/legacy-export</code>) and <strong><code>auth-print-spring</code></strong> (Spring Boot handling <code>POST /api/auth/login</code>).</p>
<p>Think of a busy campus print center with two reception desks sharing one central ledger: a smooth turnstile lets students grab a quick burst of four document previews (Token Bucket), while the print counter uses a sliding clock so nobody sneaks double the print limit across the minute boundary (Sliding Window Counter) and both desks tally into the same central Redis notebook so switching desks never doubles your allowance. Each student card has a Free or Pro allowance checked from the office registry — scribbling "Pro" on a sticky note (<code>X-Plan: pro</code>) does nothing — and being told "wait one second" at the turnstile must never punch a hole in your daily quota card. The luggage scale at the login desk rejects any oversized bag above 2 KB even when the bag arrives piece by piece without a weight tag (<code>chunked</code>), the security guard turns away obvious scanner tools, an emergency rope blocks the broken legacy export room with <code>503</code> while the reading room stays open, and an X-ray machine outside the building (Edge WAF) catches SQL injection hidden inside tiny normal-looking requests.</p>
<p>The draft gateway currently fails nine of ten checks: both nodes keep separate in-RAM Fixed Window counters (letting 2&times; traffic slip through and missing boundary bursts), Redis outages silently leave paid printing wide open, clients can spoof <code>X-Plan: pro</code> to hijack Pro limits while burst rejections unfairly burn daily quota, heavy color-bind print jobs are not metered by credit weight, <code>Retry-After</code> and CORS <code>Access-Control-Expose-Headers</code> are missing, oversized and chunked bodies hit the login service, scanners are not blocked, login leaks remaining quota headers and hard-locks the legitimate student out after three attacker guesses (Account Lockout DoS), and the broken legacy export route still hammers the database. Your lead assigns ticket <strong>GW-305</strong>: <em>"Fix all nine Chapter 3 protection holes until the automated harness scores 10/10, prove every defense (plus the Gateway vs. Edge WAF boundary) with live <code>curl</code> tests, and document how each requirement maps to Kong OSS <code>kong:3.9</code> DB-less (including where OSS stops)."</em></p>

<div class="note-ct"><strong>Real operational context behind these guardrails:</strong> on <code>cuongthai.com</code> (Cloudflare &rarr; Nginx &rarr; Docker Compose on a single 6 GB RAM VPS with media on Cloudflare R2), heavy unthrottled workloads once triggered Linux OOM kills (<code>Exited (137)</code>), Cloudflare cuts requests waiting past ~100–125 seconds with HTTP <code>524</code>, and AI chat anti-spam enforces per-minute, per-day, and per-IP question limits alongside hard/soft daily spend caps with safe defaults even if an environment variable is forgotten. On the real-world API abuse side, the <strong>23andMe credential-stuffing incident (October–December 2023)</strong> showed how automated multi-IP login floods against reused passwords without 2FA compromised ~14,000 accounts directly and exposed shared profile data of ~6.9 million users — proving why per-IP login rate limits alone are never enough without step-up challenges and abuse monitoring. And for configuration safety, the <strong>Meta outage of October 4, 2021</strong> (detailed on Meta Engineering&#39;s official blog) occurred when a routine maintenance command severed backbone network capacity while the automated verification tool had a bug and failed to block the bad command — a reminder that gateway limits, timeouts, and termination switches must live in Git with independent positive and negative tests.</div>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Layer 1 · Edge WAF &amp; Load Balancer</span><span class="lz-v">Edge WAF inspects tiny payloads for SQLi/XSS (<code>403 WAF_BLOCKED_SQLI</code>) before traffic even enters; Load Balancer (<code>127.0.0.1:21435</code>) round-robins across <code>gw-node-1</code> (<code>:21433</code>) and <code>gw-node-2</code> (<code>:21434</code>).</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 2 · Bot, Size &amp; Circuit Isolation</span><span class="lz-v">Blocks scanner <code>User-Agent</code> strings (<code>403</code>), isolates emergency routes via <code>request-termination</code> (<code>503</code> + <code>Retry-After</code>), and enforces per-route body caps (<code>2 KB</code> login / <code>8 KB</code> print) on both <code>Content-Length</code> and streaming <code>chunked</code> bodies (<code>413</code>).</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 3 · Shared Redis Lua &amp; Resilience</span><span class="lz-v">Both gateway nodes execute atomic Lua scripts on shared Redis 8.2.2 (<code>:21430</code>): Token Bucket on <code>/api/docs</code>, Sliding Window + Daily Quota + Weighted Credits on <code>/api/print/jobs</code>, with <code>100 ms</code> timeout + 3 s breaker (fail-open <code>200</code> on public docs, fail-closed <code>500</code> on paid print).</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 4 · Login Hardening &amp; Upstreams</span><span class="lz-v"><code>/api/auth/login</code> hides all <code>RateLimit-*</code> headers, parses <code>X-Forwarded-For</code> right-to-left through <code>TRUSTED_PROXIES</code>, challenges unknown IPs with <code>429</code> step-up after 3 failures while keeping the known owner IP at <code>200 OK</code>, and forwards clean traffic to <code>catalog-node</code> and <code>auth-print-spring</code>.</span></div>
</div>

<h3>📋 Lab requirements (10 checks covering all 4 Chapter 3 lessons)</h3>
<ol>
  <li><strong>Predict before running (<code>P1</code> baseline):</strong> read <code>chay/api-gateway-3-5-lab/01-starter-ch3-protect-gateway.mjs</code> first, note which checks among <code>P1</code>–<code>P10</code> will pass or fail, then run it to confirm the <code>1/10</code> baseline.</li>
  <li><strong>Match algorithms to routes (<code>P2</code> — Lesson 3.1):</strong> enforce a Redis-backed <strong>Token Bucket</strong> (<code>capacity=4</code>, <code>refillRate=2/s</code>) on <code>GET /api/docs</code> so four burst requests pass immediately, the fifth gets <code>429</code>, and one token refills after ~580 ms; enforce a <strong>Sliding Window Counter</strong> on <code>POST /api/print/jobs</code> so straddling a <code>400 ms</code> window boundary never exceeds the Pro burst limit of <code>6</code>.</li>
  <li><strong>Atomic Redis Lua counting across 2 gateway nodes (<code>P3</code> — Lesson 3.2):</strong> share every rate-limit key in Redis (<code>rl:*</code> with positive <code>PTTL</code>) using atomic Lua scripts so 10 requests round-robined across <code>gw-node-1</code> and <code>gw-node-2</code> allow strictly <code>6</code> and reject <code>4</code> (zero 2&times; local-memory leakage).</li>
  <li><strong>Survive Redis outage &amp; TCP blackhole brownout (<code>P4</code> — Lesson 3.2):</strong> configure short Redis timeouts (<code>100 ms</code>) plus a per-node short circuit breaker (3 s) so when Redis stalls on a TCP blackhole, <code>GET /api/docs</code> fails open cleanly in &lt; 350 ms (<code>200</code> + <code>X-RateLimit-Degraded: fail-open</code>) while <code>POST /api/print/jobs</code> fails closed immediately (<code>500</code> + <code>0</code> upstream hits, subsequent calls fast-failing via breaker in &lt; 30 ms).</li>
  <li><strong>Enforce server-side Free/Pro plans &amp; protect daily quota (<code>P5</code> — Lesson 3.3):</strong> completely ignore client-supplied <code>X-Plan</code> headers; execute burst, daily quota, and weighted-credit checks inside one atomic Lua script (using Redis&#39;s <code>TIME</code> clock and a 24-hour <code>86400 s</code> daily TTL) so neither a burst <code>429</code> (<code>RATE_LIMIT_BURST_EXCEEDED</code>) nor a credit <code>429</code> EVER increments the daily counter.</li>
  <li><strong>Meter weighted print credits, preserve <code>dayRem</code> on credit <code>429</code> &amp; keep spend on hot upgrade (<code>P6</code> — Lesson 3.3):</strong> charge <code>color_bind=3</code> credits and <code>standard=1</code> credit on Redis (<code>free=4</code>, <code>pro=20</code>, 24 h TTL <code>86400 s</code>), return <code>X-Credits-Remaining</code> and <code>429 CREDIT_QUOTA_EXCEEDED</code> when exhausted without decreasing <code>X-RateLimit-Remaining-Day</code>, and keep the already-spent <code>4</code> credits intact when the consumer hot-upgrades from <code>free</code> to <code>pro</code> (<code>20 - 4 - 3 = 13</code> remaining after a Pro color-bind job).</li>
  <li><strong>Return <code>429</code> + <code>Retry-After</code> (RFC 6585 / RFC 9110), <code>RateLimit-*</code> (IETF draft), <code>X-RateLimit-*</code> (de facto) &amp; CORS expose headers (<code>P7</code> — Lesson 3.3):</strong> return HTTP <code>429</code> with <code>Retry-After</code> per RFC 6585/RFC 9110 alongside IETF-draft <code>RateLimit-*</code> and de facto <code>X-RateLimit-*-Day</code> headers, and list all of them in <code>Access-Control-Expose-Headers</code> so cross-origin browser JavaScript can read them.</li>
  <li><strong>Cap body size per route + cut chunked streams (<code>P8</code> — Lesson 3.4):</strong> enforce <code>2048 B</code> on <code>POST /api/auth/login</code> and <code>8192 B</code> on <code>POST /api/print/jobs</code> by checking both <code>Content-Length</code> and a live streaming byte counter for <code>Transfer-Encoding: chunked</code> — rejecting oversized login payloads with <code>413</code> and <code>0</code> backend hits while allowing a <code>3 KB</code> print request (<code>200</code>).</li>
  <li><strong>Harden login against bots &amp; credential stuffing without Account Lockout DoS (<code>P9</code> — Lesson 3.4):</strong> block scanner <code>User-Agent</code> (<code>sqlmap/1.7</code> &rarr; <code>403</code>), hide all <code>RateLimit-*</code>/<code>X-RateLimit-*</code> headers on <code>/api/auth/login</code>, parse <code>X-Forwarded-For</code> right-to-left through <code>TRUSTED_PROXIES</code> so a spoofed left IP cannot bypass detection, trigger <code>429</code> + <code>X-Step-Up-Required: true</code> (<code>0</code> upstream hits) for unknown IPs after 3 failed logins, and keep the real owner <code>sv_minh</code> from known IP <code>203.0.113.50</code> succeeding with <code>200 OK</code>.</li>
  <li><strong>Isolate broken endpoints with emergency <code>request-termination</code> (<code>P10</code> — Lesson 3.4):</strong> immediately terminate <code>GET /api/print/legacy-export</code> at the gateway with <code>503</code> + <code>Retry-After: 60</code> (<code>0</code> hits to <code>catalog-node</code>) while <code>GET /api/docs</code> stays healthy at <code>200 OK</code>.</li>
</ol>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Gate 1</span><span class="lz-t">Bot &amp; Emergency Cutoff</span><span class="lz-d">Drop scanner <code>User-Agent</code> (<code>403</code>) and terminated routes (<code>503</code> + <code>Retry-After: 60</code>) in under 1 ms before touching Redis or reading any request body.</span></div>
  <div class="lz-step"><span class="lz-k">Gate 2</span><span class="lz-t">Per-Route Size Counter</span><span class="lz-d">Reject oversized <code>Content-Length</code> immediately and count every incoming chunk so <code>Transfer-Encoding: chunked</code> is cut at <code>2 KB</code> / <code>8 KB</code> (<code>413</code>).</span></div>
  <div class="lz-step"><span class="lz-k">Gate 3</span><span class="lz-t">Shared Redis Lua + Breaker</span><span class="lz-d">Run atomic Token Bucket / Sliding+Daily / Weighted Credits scripts on shared Redis with <code>100 ms</code> timeout + 3 s breaker (fail-open docs, fail-closed print).</span></div>
  <div class="lz-step"><span class="lz-k">Gate 4</span><span class="lz-t">Login Step-Up &amp; Headers</span><span class="lz-d">Parse XFF right-to-left, challenge unknown IPs with <code>429</code> step-up while keeping known owners at <code>200</code>, hide login quota headers, and expose API quota headers via CORS.</span></div>
</div>

<h3>▶️ Runnable starter code — sample topic “Campus Print &amp; Study Archive Gateway”</h3>
<p class="note-ct"><strong>Sample topic, prerequisites &amp; measurement note:</strong> this starter intentionally uses <em>Campus Print &amp; Study Archive Gateway</em> — NOT LabFlow or any of the four suggested capstone variants — so you practice every Chapter 3 mechanic without copying a ready-made answer for your own project. Both the starter and reference harnesses use the <strong>exact same request counts and pass thresholds</strong> (<code>9</code> boundary requests in <code>P2</code>, <code>10</code> requests in <code>P3</code>), so patching the starter grades directly against the rubric. All Node.js, Redis, and <code>curl</code> outputs below were measured live on the authoring machine (macOS arm64, Node v22.23.3, Redis 8.2.2 — a single local run; timings and key TTLs on your machine will vary slightly). <strong>Running outside this repo</strong> (where <code>cong-cu/redis-tam.mjs</code> does not exist): install <code>ioredis</code> via <code>npm init -y &amp;&amp; npm i ioredis</code>, start a local Redis container via <code>docker run --rm -p 127.0.0.1:6379:6379 redis:7-alpine</code>, remove the <code>batRedisTam</code> import line (or pass <code>REDIS_URL</code>), and run <code>REDIS_URL=redis://127.0.0.1:6379 node 01-starter-ch3-protect-gateway.mjs</code>.</p>

<pre><code class="language-javascript">// chay/api-gateway-3-5-lab/01-starter-ch3-protect-gateway.mjs (core excerpt — full 404-line file is in chay/api-gateway-3-5-lab/)
// LAB 3 STARTER (baseline 1/10): Campus Print &amp; Study Archive Gateway — intentionally keeps 9 Chapter 3 gaps (P2..P10)
// Run on authoring machine (auto-spawns temp Redis) or on your machine:
//   REDIS_URL=redis://127.0.0.1:6379 node 01-starter-ch3-protect-gateway.mjs
import http from 'node:http';
import net from 'node:net';
import Redis from 'ioredis';
import { batRedisTam } from '../../cong-cu/redis-tam.mjs';

const PORTS = { redis: 21430, catalog: 21431, auth: 21432, gw1: 21433, gw2: 21434, lb: 21435, blackhole: 21436 };
const CONSUMERS = {
  cp_free_sv01: { id: 'sv-minh', plan: 'free', burstLimit: 2, burstWinMs: 1500, dayLimit: 4, credits: 4 },
  cp_pro_lab01: { id: 'lab-hoa', plan: 'pro', burstLimit: 6, burstWinMs: 1500, dayLimit: 50, credits: 20 },
  cp_pro_cluster: { id: 'lab-cluster', plan: 'pro', burstLimit: 6, burstWinMs: 1500, dayLimit: 50, credits: 20 },
};

function createStarterGatewayNode(nodeName, state) {
  const localFixed = new Map();       // BUG P2/P3: per-node in-RAM Fixed Window
  const localDay = new Map();         // BUG P5: increments daily count BEFORE burst check
  const lockedAccounts = new Set();   // BUG P9: hard account lockout causes Account Lockout DoS
  const loginFailCount = new Map();

  return http.createServer(async (req, res) =&gt; {
    const u = new URL(req.url, 'http://127.0.0.1');
    const baseHeaders = { 'X-Gateway-Node': nodeName };

    // P1: basic GET /api/docs route (passes so starter baseline = 1/10)
    if (req.method === 'GET' &amp;&amp; u.pathname === '/api/docs') {
      // BUG P2: no Token Bucket, only an in-RAM 100/min counter
      const key = &#96;docs:&#36;{req.headers['x-api-key'] || 'anon'}&#96;;
      const used = (localFixed.get(key) || 0) + 1;
      localFixed.set(key, used);
      const up = await forwardTo(PORTS.catalog, 'GET', req.url, {}, null);
      res.writeHead(up.status, {
        ...baseHeaders, 'content-type': 'application/json',
        'RateLimit-Limit': '100', 'RateLimit-Remaining': String(Math.max(0, 100 - used)),
      });
      return res.end(up.body);
    }

    // BUG P10: missing request-termination cutoff on /api/print/legacy-export
    if (req.method === 'GET' &amp;&amp; u.pathname === '/api/print/legacy-export') {
      const up = await forwardTo(PORTS.catalog, 'GET', req.url, {}, null);
      res.writeHead(up.status, { ...baseHeaders, 'content-type': 'application/json' });
      return res.end(up.body);
    }

    if (req.method === 'POST' &amp;&amp; u.pathname === '/api/print/jobs') {
      const consumer = CONSUMERS[req.headers['x-api-key'] || ''];
      if (!consumer) return sendJson(res, 401, { error: 'UNAUTHORIZED' }, baseHeaders);

      // BUG P5: trusts client-supplied X-Plan header!
      const effectivePlan = req.headers['x-plan'] || consumer.plan;
      const burstLimit = effectivePlan === 'pro' ? 6 : consumer.burstLimit;
      const dayLimit = effectivePlan === 'pro' ? 50 : consumer.dayLimit;
      const winMs = state.printWindowMs || consumer.burstWinMs;

      // BUG P5: burns daily quota BEFORE checking burst window!
      const dayUsed = (localDay.get(consumer.id) || 0) + 1;
      localDay.set(consumer.id, dayUsed);

      // BUG P2/P3/P4: local Fixed Window in RAM — 2x leakage across 2 nodes, boundary burst, ignores Redis outage
      const winId = Math.floor(Date.now() / winMs);
      const fk = &#96;print:&#36;{consumer.id}:&#36;{winId}&#96;;
      const used = (localFixed.get(fk) || 0) + 1;
      localFixed.set(fk, used);
      if (used &gt; burstLimit) {
        // BUG P7: missing Retry-After and Access-Control-Expose-Headers
        return sendJson(res, 429, { error_code: 'RATE_LIMITED' }, {
          ...baseHeaders, 'X-RateLimit-Remaining-Day': String(Math.max(0, dayLimit - dayUsed)),
        });
      }
      // BUG P6/P8: no weighted credit metering and no per-route body size cap
      const bodyBuf = await readBody(req);
      const up = await forwardTo(PORTS.catalog, 'POST', req.url, { 'content-type': 'application/json' }, bodyBuf);
      res.writeHead(up.status, { ...baseHeaders, 'content-type': 'application/json', 'X-RateLimit-Remaining-Day': String(Math.max(0, dayLimit - dayUsed)) });
      return res.end(up.body);
    }

    if (req.method === 'POST' &amp;&amp; u.pathname === '/api/auth/login') {
      // BUG P8: 10 MB Content-Length check misses 3.5 KB JSON and misses Transfer-Encoding: chunked
      const cl = Number(req.headers['content-length'] || 0);
      if (cl &gt; 10 * 1024 * 1024) return sendJson(res, 413, { error: 'PAYLOAD_TOO_LARGE' }, baseHeaders);
      // BUG P9: no bot block, leaks X-RateLimit-Remaining, and hard-locks the account on 3 failures (423)
      const bodyBuf = await readBody(req);
      let body = {};
      try { body = JSON.parse(bodyBuf.toString('utf8') || '{}'); } catch {}
      if (lockedAccounts.has(body.username)) {
        return sendJson(res, 423, { error: 'ACCOUNT_LOCKED_FOR_ALL' }, { ...baseHeaders, 'X-RateLimit-Remaining': '0' });
      }
      const up = await forwardTo(PORTS.auth, 'POST', req.url, { 'content-type': 'application/json' }, bodyBuf);
      if (up.status === 401 &amp;&amp; body.username) {
        const f = (loginFailCount.get(body.username) || 0) + 1;
        loginFailCount.set(body.username, f);
        if (f &gt;= 3) lockedAccounts.add(body.username);
      }
      res.writeHead(up.status, { ...baseHeaders, 'content-type': 'application/json', 'X-RateLimit-Remaining': '9' });
      return res.end(up.body);
    }
    sendJson(res, 404, { error: 'ROUTE_NOT_FOUND' }, baseHeaders);
  });
}</code></pre>

<p>Run the unmodified starter script and inspect the baseline score (measured on macOS arm64, Node v22.23.3, Redis 8.2.2):</p>
<pre><code class="language-bash">node chay/api-gateway-3-5-lab/01-starter-ch3-protect-gateway.mjs</code></pre>
<div class="out">[PASS] (1/1) P1 LB distributes GET /api/docs across 2 gateway nodes with basic RateLimit headers -&gt; statuses=200,200, nodes=gw-node-1+gw-node-2, limit=100
[FAIL] (0/1) P2 Token Bucket burst=4 on GET /api/docs &amp; Sliding Window blocks boundary double-burst -&gt; tb200=5/5, tb429=0, edgePassed=9/9 (limit=6)
[FAIL] (0/1) P3 Atomic Redis Lua counting across 2 gateway nodes (exact 6/10, no 2x local leakage) -&gt; allowed=10/10 (2 nodes), blocked429=0, redisRlKeys=0
[FAIL] (0/1) P4 Redis outage: fail-open 200 on /api/docs &amp; fail-closed 500 on /api/print/jobs (0 hits) -&gt; docs=200(degraded=null), print=200, printHitsAdded=1
[FAIL] (0/1) P5 Ignore spoofed X-Plan header &amp; do not burn daily quota on burst 429 -&gt; after1_dayRem=49, next4=200(dayRem=49),200(dayRem=48),200(dayRem=48),200(dayRem=47)
[FAIL] (0/1) P6 Weighted print credits (color_bind=3, standard=1) &amp; hot upgrade preserves spent credits -&gt; firstCreditsHeader=null, secondStatus=429
[FAIL] (0/1) P7 429/Retry-After (RFC 6585/9110), RateLimit-* headers &amp; CORS Access-Control-Expose-Headers -&gt; expose=null, retryAfterOn429=null
[FAIL] (0/1) P8 Per-route 2KB body limit (413) + streaming counter cuts chunked payload (0 hits) -&gt; clStatus=401, chunkedStatus=401, loginHitsAdded=2
[FAIL] (0/1) P9 Login hardening: block bot (403), hide headers, step-up unknown IP &amp; keep owner 200 -&gt; bot=401, leakedRlHeader=0, attacker4=423, owner=423
[FAIL] (0/1) P10 Emergency request-termination (503) isolates /api/print/legacy-export while /api/docs stays 200 -&gt; legacy=200, legacyHitsAdded=1, docs=200

LAB 3 STARTER SCORE: 1/10</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — Three subtle failure modes hidden inside the starter output above.</strong> First, look at <code>P5</code>: sending <code>X-Plan: pro</code> bumped Free student <code>sv-minh</code> to <code>dayRem=49</code>, and even worse, incrementing the daily counter <em>before</em> the burst check burns daily quota on rejected <code>429</code> requests. Second, in <code>P4</code>, turning on <code>fault_tolerant: true</code> without a short Redis timeout (<code>100 ms</code>) and a per-node breaker turns a Redis TCP blackhole (brownout) into seconds-long request pileups that collide with Cloudflare&#39;s ~100–125 s <code>524</code> cutoff. Third, in <code>P9</code>, hard-locking <code>sv_minh</code> with HTTP <code>423</code> after three attacker guesses hands the attacker a free <strong>Account Lockout DoS</strong> weapon against the real student.</p></div>

<h3>💡 Hints in 3 progressive tiers (try first before reading)</h3>
<p>Attempt your own fixes on a copy of <code>01-starter-ch3-protect-gateway.mjs</code> first. Read Tier 1 if you need direction, Tier 2 for exact structures, and Tier 3 only when stuck on a specific check.</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Tier 1 — Direction &amp; order of gates</div><div class="lz-nsub">Run cheapest checks before touching Redis or upstream: (1) bot regex &amp; <code>request-termination</code> set, (2) streaming body byte limit, (3) shared Redis Lua scripts for burst + daily + credits, (4) login right-to-left XFF step-up. Never read <code>req.headers['x-plan']</code> — map the consumer&#39;s API key to server-side <code>PLANS[consumer.plan]</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Tier 2 — Exact Redis Lua &amp; streaming body mechanics</div><div class="lz-nsub">Write <strong>two</strong> atomic Lua scripts using <code>redis.call('TIME')</code> (so Redis is the single clock across both gateway nodes, avoiding clock-skew drift): (a) Token Bucket storing <code>tokens</code> and <code>ts</code> in a hash with lazy refill + <code>PEXPIRE</code>; (b) <strong>one combined</strong> Sliding Window Counter + Daily Quota + Weighted Credits script (24-hour TTL <code>86400 s</code>) that checks ALL THREE limits (<code>estBurst + 1 &gt; burstLimit</code>, <code>dayUsed + 1 &gt; dayLimit</code>, AND <code>spent + creditCost &gt; maxCredits</code>) BEFORE mutating any key — so neither a burst <code>429</code> nor a <code>429 CREDIT_QUOTA_EXCEEDED</code> burns daily quota, and hot-upgrading <code>maxCredits</code> from <code>4</code> to <code>20</code> automatically keeps the <code>4</code> already spent. For chunked bodies, track <code>total += chunk.length</code> inside <code>req.on('data')</code> and resolve <code>{ tooLarge: true }</code> the instant <code>total &gt; maxBytes</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Tier 3 — Brownout breaker, CORS expose &amp; right-to-left XFF</div><div class="lz-nsub">Wrap Redis calls in a helper with <code>commandTimeout: 100</code> and <code>breakerOpenUntil = Date.now() + 3000</code>: on error, <code>GET /api/docs</code> attaches <code>X-RateLimit-Degraded: fail-open</code> and forwards (<code>200</code>), while <code>POST /api/print/jobs</code> returns <code>500</code> immediately without calling <code>catalog-node</code>. Add <code>Access-Control-Expose-Headers</code> listing <code>RateLimit-*</code>, <code>X-RateLimit-*</code>, <code>X-Credits-Remaining</code>, and <code>Retry-After</code> on API routes, but omit all <code>RateLimit-*</code> headers on <code>/api/auth/login</code>. Parse <code>X-Forwarded-For</code> from right to left skipping only <code>TRUSTED_PROXIES</code>, and only require <code>429</code> + <code>X-Step-Up-Required: true</code> when <code>fails &gt;= 3</code> AND the resolved IP is not in <code>KNOWN_USER_IPS[username]</code>.</div></div></div>
</div>

<h3>📏 Grading rubric (10 points total, pass at 7/10)</h3>
<table>
  <thead>
    <tr><th>ID</th><th>Criterion</th><th>Lesson</th><th>Pts</th><th>Verified proof</th></tr>
  </thead>
  <tbody>
    <tr><td><code>P1</code></td><td>Load balancer distributes <code>GET /api/docs</code> across 2 gateway nodes with <code>RateLimit-*</code></td><td>3.1–3.2</td><td>1</td><td>Both <code>gw-node-1</code> and <code>gw-node-2</code> seen, <code>200 OK</code></td></tr>
    <tr><td><code>P2</code></td><td>Token Bucket burst=4 + refill on <code>/api/docs</code> &amp; Sliding Window stops 2&times; boundary burst</td><td>3.1</td><td>1</td><td><code>[200,200,200,200,429]</code>, refill <code>200</code>, boundary &le; <code>6</code></td></tr>
    <tr><td><code>P3</code></td><td>Atomic Redis Lua shared counting across 2 nodes (no 2&times; local leak)</td><td>3.2</td><td>1</td><td>Strictly <code>6/10</code> allowed, <code>4</code> get <code>429</code>, <code>PTTL &gt; 0</code></td></tr>
    <tr><td><code>P4</code></td><td>Redis brownout/outage: fail-open on <code>/api/docs</code>, fail-closed on <code>/api/print/jobs</code></td><td>3.2</td><td>1</td><td>Docs <code>200</code> (&lt; 350 ms), print <code>500/500</code> (breaker &lt; 30 ms, 0 hits)</td></tr>
    <tr><td><code>P5</code></td><td>Ignore spoofed <code>X-Plan: pro</code> &amp; preserve daily quota on burst <code>429</code></td><td>3.3</td><td>1</td><td>Free hits burst <code>429</code> on call #3 while <code>dayRem</code> stays <code>2/4</code></td></tr>
    <tr><td><code>P6</code></td><td>Weighted print credits (<code>color_bind=3</code>, <code>standard=1</code>), no <code>dayRem</code> burn on credit <code>429</code> &amp; hot upgrade keeps spend</td><td>3.3</td><td>1</td><td><code>1 &rarr; 0 &rarr; 429</code> (<code>dayRem</code> stays <code>2/4</code>), upgrade to Pro then color-bind &rarr; <code>13/20</code></td></tr>
    <tr><td><code>P7</code></td><td><code>429</code> + <code>Retry-After</code> (RFC 6585/9110), <code>RateLimit-*</code> (IETF draft), <code>X-RateLimit-*</code> (de facto) &amp; CORS expose</td><td>3.3</td><td>1</td><td>Headers present on <code>429</code> and listed in <code>Access-Control-Expose-Headers</code></td></tr>
    <tr><td><code>P8</code></td><td>Per-route body caps (<code>2 KB</code> login, <code>8 KB</code> print) + chunked streaming cut</td><td>3.4</td><td>1</td><td>Login CL &amp; chunked &rarr; <code>413</code> (0 hits); 3 KB print &rarr; <code>200</code></td></tr>
    <tr><td><code>P9</code></td><td>Bot block <code>403</code>, hidden login headers, right-to-left XFF step-up &amp; owner <code>200</code></td><td>3.4</td><td>1</td><td><code>sqlmap</code> <code>403</code>, no leaked header, attacker <code>429</code>, owner <code>200</code></td></tr>
    <tr><td><code>P10</code></td><td>Emergency <code>request-termination</code> (<code>503</code>) isolates <code>/api/print/legacy-export</code></td><td>3.4</td><td>1</td><td>Legacy <code>503</code> + <code>Retry-After: 60</code> (0 hits), <code>/api/docs</code> stays <code>200</code></td></tr>
  </tbody>
</table>

<h3>🔍 Live red-team verification with real <code>curl</code> &amp; Edge WAF contrast</h3>
<p>Passing unit assertions is step one; verifying real wire-level HTTP headers, shared Redis keys, and the exact boundary where an API Gateway stops and an Edge WAF takes over is how you sign off a security ticket. Run <code>03-redteam-curl-verification.mjs</code> against the hardened reference gateway (measured on macOS arm64, Node v22.23.3, Redis 8.2.2):</p>
<pre><code class="language-bash">node chay/api-gateway-3-5-lab/03-redteam-curl-verification.mjs</code></pre>
<div class="out">=== 1. Free consumer spoofs X-Plan: pro -&gt; 3rd burst call gets 429 (dayRem stays 2, Retry-After + CORS Expose) ===
HTTP/1.1 429 Too Many Requests
content-type: application/json
x-gateway-node: gw-node-1
access-control-expose-headers: RateLimit-Limit, RateLimit-Remaining, RateLimit-Reset, X-RateLimit-Limit-Day, X-RateLimit-Remaining-Day, X-Credits-Remaining, Retry-After
ratelimit-limit: 2
ratelimit-remaining: 0
ratelimit-reset: 1
x-ratelimit-limit-day: 4
x-ratelimit-remaining-day: 2
x-credits-remaining: 2
retry-after: 1

{"error_code":"RATE_LIMIT_BURST_EXCEEDED","plan":"free"}

=== 2. Shared Redis 8.2.2 rate-limit keys across gw-node-1 &amp; gw-node-2 ===
rl:credits:print:sv-minh (string) = 2 (pttl=86399965ms)
rl:day:print:sv-minh (string) = 2 (pttl=86399965ms)
rl:sw:print:sv-minh (hash) = {"win":"899197357","curr":"2","prev":"0"} (pttl=3985ms)

=== 3. Oversized 3.5KB JSON to /api/auth/login -&gt; 413 Payload Too Large (per-route 2KB cap) ===
HTTP/1.1 413 Payload Too Large
content-type: application/json
x-gateway-node: gw-node-2

{"error":"PAYLOAD_TOO_LARGE","limitBytes":2048}

=== 4. Scanner User-Agent (sqlmap/1.7) -&gt; 403 BOT_DETECTED ===
HTTP/1.1 403 Forbidden
content-type: application/json
x-gateway-node: gw-node-1

{"error":"BOT_DETECTED"}

=== 5. 4th unknown IP with left-spoofed XFF -&gt; 429 STEP_UP_CHALLENGE_REQUIRED (no RateLimit-* leak) ===
HTTP/1.1 429 Too Many Requests
content-type: application/json
x-gateway-node: gw-node-1
x-step-up-required: true
retry-after: 60

{"error_code":"STEP_UP_CHALLENGE_REQUIRED"}

=== 6. Legit owner sv_minh from known IP 203.0.113.50 -&gt; still 200 OK (no Account Lockout DoS) ===
HTTP/1.1 200 OK
x-gateway-node: gw-node-2
content-type: application/json

{"service":"auth-print-spring","user":"sv_minh","token":"jwt-ok"}

=== 7. Emergency request-termination on /api/print/legacy-export -&gt; 503 Service Unavailable ===
HTTP/1.1 503 Service Unavailable
content-type: application/json
x-gateway-node: gw-node-1
retry-after: 60
access-control-expose-headers: Retry-After

{"error":"ROUTE_TERMINATED_FOR_MAINTENANCE"}

=== 8a. Tiny SQLi payload through Gateway ONLY -&gt; leaks to backend (200 OK!) ===
HTTP/1.1 200 OK
x-gateway-node: gw-node-2
content-type: application/json

{"service":"catalog-node","query":"1' OR 1=1--","note":"reached-backend-through-gateway-only"}

=== 8b. Same tiny SQLi payload through simulated Edge WAF (regex demo) + Gateway -&gt; blocked 403 (0 backend hits) ===
HTTP/1.1 403 Forbidden
content-type: application/json

{"layer":"simulated-edge-waf","error":"WAF_BLOCKED_SQLI","demoRule":"OWASP-CRS-942100-sim"}

SQLi backend hit delta: gatewayOnly=1, edgeWafPlusGateway=0</div>

<p>Look closely at probes <strong>8a</strong> and <strong>8b</strong>: even with a 10/10 hardened API Gateway, a tiny 11-byte SQLi payload (<code>1' OR 1=1--</code>; the full query string <code>q=1' OR 1=1--</code> is only 13 bytes) respects every rate limit, size cap, and bot rule — so it sails right through the gateway to <code>catalog-node</code> (<code>gatewayOnly=1</code>). Putting an Edge WAF layer in front stops it at the perimeter with <code>403 WAF_BLOCKED_SQLI</code> (<code>edgeWafPlusGateway=0</code>), and parameterized SQL queries inside <code>catalog-node</code> remain your mandatory last line of defense. Note that probe <strong>8b</strong> uses a <strong>simulated Edge WAF</strong> (a local <code>http.createServer</code> regex filter in <code>03-redteam-curl-verification.mjs</code>) purely to demonstrate the architectural boundary; in production you deploy a real WAF such as <strong>Cloudflare WAF, AWS WAF, or ModSecurity + OWASP CRS</strong>. An API Gateway protects <em>volume, quotas, and API contracts</em>; it never replaces a WAF or safe backend code.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — Relying on <code>request-size-limiting</code> or <code>bot-detection</code> alone and thinking you have a WAF.</strong> Rate limits and size limits do not parse SQL syntax, XSS payloads, or <strong>BOLA</strong> (Broken Object Level Authorization — where User A edits an object ID to read User B&#39;s record) hidden inside a valid 200-byte JSON request. Defense in depth requires four distinct layers: Edge DDoS/WAF (Cloudflare/AWS WAF/ModSecurity+CRS) &rarr; API Gateway (Kong) &rarr; Parameterized queries &amp; BOLA ownership checks in Node.js/Spring Boot &rarr; Least-privilege database roles.</p></div>

<h3>✅ Reference solution (read only after finishing your attempt)</h3>
<p>Below are the two atomic Lua scripts (both reading Redis&#39;s single authoritative clock via <code>redis.call('TIME')</code> instead of each gateway node&#39;s <code>Date.now()</code> so multi-node clock skew cannot distort sliding windows or token refill — though keeping nodes synced via NTP remains standard ops hygiene), the streaming body limiter, and the right-to-left <code>X-Forwarded-For</code> resolver from <code>chay/api-gateway-3-5-lab/02-reference-ch3-protect-gateway.mjs</code>, followed by its full <code>10/10</code> run output and the Kong OSS <code>kong:3.9</code> DB-less capability mapping.</p>

<pre><code class="language-javascript">// chay/api-gateway-3-5-lab/02-reference-ch3-protect-gateway.mjs (key security blocks — full file in chay/api-gateway-3-5-lab/)
const DAY_TTL_SEC = 86400; // rolling 24h from first call (demo); Kong day is a calendar-aligned fixed window resetting at 00:00 UTC (use EXPIREAT at end of UTC day to match)

// Lua 1: Atomic Token Bucket on Redis (lazy refill, uses redis.call('TIME') to avoid multi-node clock skew)
const LUA_TOKEN_BUCKET = &#96;
local key = KEYS[1]
local cap = tonumber(ARGV[1])
local rate = tonumber(ARGV[2])
local ttlMs = tonumber(ARGV[3])
local t = redis.call('TIME')
local nowMs = tonumber(t[1]) * 1000 + math.floor(tonumber(t[2]) / 1000)
local d = redis.call('HMGET', key, 'tokens', 'ts')
local tokens = tonumber(d[1])
local ts = tonumber(d[2])
if not tokens then tokens = cap; ts = nowMs end
local elapsed = math.max(0, (nowMs - ts) / 1000.0)
tokens = math.min(cap, tokens + elapsed * rate)
local allowed = 0
local retrySec = 0
if tokens &gt;= 1.0 then
  tokens = tokens - 1.0
  allowed = 1
else
  retrySec = math.ceil((1.0 - tokens) / rate)
end
redis.call('HMSET', key, 'tokens', string.format('%.4f', tokens), 'ts', nowMs)
redis.call('PEXPIRE', key, ttlMs)
return { allowed, math.floor(tokens), retrySec }
&#96;;

// Lua 2: Combined Sliding Window + Daily Quota + Weighted Credits in ONE atomic script
// Uses redis.call('TIME') as the single clock; checks ALL THREE limits BEFORE any write so 429 NEVER burns dayRem!
const LUA_SLIDING_DAILY_CREDITS = &#96;
local swKey, dayKey, creditKey = KEYS[1], KEYS[2], KEYS[3]
local burstLimit, winMs, dayLimit = tonumber(ARGV[1]), tonumber(ARGV[2]), tonumber(ARGV[3])
local creditCost, maxCredits, dayTtlSec = tonumber(ARGV[4]), tonumber(ARGV[5]), tonumber(ARGV[6])

local t = redis.call('TIME')
local nowMs = tonumber(t[1]) * 1000 + math.floor(tonumber(t[2]) / 1000)
local winId = math.floor(nowMs / winMs)
local elapsedInWin = nowMs % winMs

local sw = redis.call('HMGET', swKey, 'win', 'curr', 'prev')
local storedWin, storedCurr, storedPrev = tonumber(sw[1]), tonumber(sw[2] or '0'), tonumber(sw[3] or '0')
local prevCount, currCount = 0, 0
if storedWin == winId then prevCount, currCount = storedPrev, storedCurr
elseif storedWin == winId - 1 then prevCount, currCount = storedCurr, 0 end

local prevWeight = (winMs - elapsedInWin) / winMs
local estBurst = prevCount * prevWeight + currCount
local dayUsed = tonumber(redis.call('GET', dayKey) or '0')
local spent = tonumber(redis.call('GET', creditKey) or '0')
local burstReset = math.max(1, math.ceil((winMs - elapsedInWin) / 1000.0))
local dayTtl = redis.call('TTL', dayKey); if dayTtl &lt; 1 then dayTtl = dayTtlSec end
local crTtl = redis.call('TTL', creditKey); if crTtl &lt; 1 then crTtl = dayTtlSec end

if estBurst + 1 &gt; burstLimit then
  return { 0, 'BURST', math.max(0, math.floor(burstLimit - estBurst)), burstReset, math.max(0, dayLimit - dayUsed), dayTtl, math.max(0, maxCredits - spent) }
end
if dayUsed + 1 &gt; dayLimit then
  return { 0, 'DAILY', 0, dayTtl, 0, dayTtl, math.max(0, maxCredits - spent) }
end
if spent + creditCost &gt; maxCredits then
  return { 0, 'CREDITS', math.max(0, math.floor(burstLimit - estBurst)), crTtl, math.max(0, dayLimit - dayUsed), dayTtl, math.max(0, maxCredits - spent) }
end

local newCurr = currCount + 1
redis.call('HMSET', swKey, 'win', winId, 'curr', newCurr, 'prev', prevCount)
redis.call('PEXPIRE', swKey, winMs * 2)
local newDay = redis.call('INCR', dayKey)
if newDay == 1 then redis.call('EXPIRE', dayKey, dayTtlSec) end
local nextSpent = redis.call('INCRBY', creditKey, creditCost)
if nextSpent == creditCost then redis.call('EXPIRE', creditKey, dayTtlSec) end

local burstRem = math.max(0, math.floor(burstLimit - (prevCount * prevWeight + newCurr)))
local dayRem = math.max(0, dayLimit - newDay)
local creditsRem = math.max(0, maxCredits - nextSpent)
dayTtl = redis.call('TTL', dayKey); if dayTtl &lt; 1 then dayTtl = dayTtlSec end
return { 1, 'OK', burstRem, burstReset, dayRem, dayTtl, creditsRem }
&#96;;

// Streaming body byte limiter (cuts both Content-Length and Transfer-Encoding: chunked)
function readBodyWithLimit(req, maxBytes) {
  return new Promise((resolve) =&gt; {
    const cl = req.headers['content-length'];
    if (cl !== undefined &amp;&amp; Number(cl) &gt; maxBytes) return resolve({ tooLarge: true, bytes: Number(cl) });
    const chunks = [];
    let total = 0;
    let done = false;
    req.on('data', (c) =&gt; {
      if (done) return;
      total += c.length;
      if (total &gt; maxBytes) { done = true; resolve({ tooLarge: true, bytes: total }); return; }
      chunks.push(c);
    });
    req.on('end', () =&gt; { if (!done) { done = true; resolve({ tooLarge: false, buf: Buffer.concat(chunks) }); } });
    req.on('error', () =&gt; { if (!done) { done = true; resolve({ tooLarge: true, bytes: total }); } });
  });
}

// Right-to-left X-Forwarded-For resolver through TRUSTED_PROXIES
function resolveClientIp(req) {
  const peer = (req.socket.remoteAddress || '').replace(/^::ffff:/, '');
  if (!TRUSTED_PROXIES.has(peer)) return peer;
  const xff = String(req.headers['x-forwarded-for'] || '');
  if (!xff) return peer;
  const hops = xff.split(',').map((s) =&gt; s.trim()).filter(Boolean);
  for (let i = hops.length - 1; i &gt;= 0; i--) {
    if (!TRUSTED_PROXIES.has(hops[i])) return hops[i];
  }
  return hops[0] || peer;
}</code></pre>

<p><strong>How right-to-left <code>X-Forwarded-For</code> parsing works (and what Kong&#39;s <code>KONG_TRUSTED_IPS</code> + <code>KONG_REAL_IP_RECURSIVE</code> do):</strong> an attacker can prepend any fake IP on the left of <code>X-Forwarded-For</code>, while your trusted Load Balancer only appends the real client IP on the right. Setting <code>KONG_TRUSTED_IPS</code> lists which proxy/LB IPs you trust, <code>KONG_REAL_IP_HEADER: X-Forwarded-For</code> selects the header, and <code>KONG_REAL_IP_RECURSIVE: "on"</code> tells Kong to walk right-to-left and stop at the first IP <em>outside</em> the trusted list — ignoring any spoofed IP on the left:</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Header arrives</span><span class="lz-t"><code>X-Forwarded-For: 203.0.113.50, 198.51.100.14, 10.90.0.10</code></span><span class="lz-d">Leftmost <code>203.0.113.50</code> is spoofed by the attacker; <code>198.51.100.14</code> is the real attacker; <code>10.90.0.10</code> is your trusted LB.</span></div>
  <div class="lz-step"><span class="lz-k">Walk right &rarr; left</span><span class="lz-t">Check <code>10.90.0.10</code></span><span class="lz-d">Present in <code>TRUSTED_PROXIES</code> / <code>KONG_TRUSTED_IPS</code> &rarr; skip it because <code>KONG_REAL_IP_RECURSIVE="on"</code> keeps stepping left.</span></div>
  <div class="lz-step"><span class="lz-k">First untrusted IP</span><span class="lz-t">Stop at <code>198.51.100.14</code></span><span class="lz-d">Not in <code>TRUSTED_PROXIES</code> &rarr; this is the real client IP. The spoofed <code>203.0.113.50</code> on the far left is never trusted.</span></div>
</div>

<p>Run the reference solution and confirm all ten checks pass (measured on macOS arm64, Node v22.23.3, Redis 8.2.2):</p>
<pre><code class="language-bash">node chay/api-gateway-3-5-lab/02-reference-ch3-protect-gateway.mjs</code></pre>
<div class="out">[PASS] (1/1) P1 LB distributes GET /api/docs across 2 gateway nodes with basic RateLimit headers -&gt; statuses=200,200, nodes=gw-node-1+gw-node-2, limit=4
[PASS] (1/1) P2 Token Bucket burst=4 + refill on GET /api/docs &amp; Sliding Window blocks boundary double-burst -&gt; tb=[200,200,200,200,429], after580ms=200, edgePassed=6/9 (limit=6)
[PASS] (1/1) P3 Atomic Redis Lua counting across 2 gateway nodes (exact 6/10, no 2x leakage) -&gt; allowed=6/10, blocked429=4, keyPttlMs=3995
[PASS] (1/1) P5 Ignore spoofed X-Plan header &amp; preserve daily quota on burst 429 -&gt; statuses=200,200,429, err=RATE_LIMIT_BURST_EXCEEDED, dayRemAfter429=2/4
[PASS] (1/1) P6 Weighted credits (color_bind=3, standard=1), no dayRem burn on credit 429 &amp; hot upgrade -&gt; remAfterColor=1, remAfterStd=0, 3rd=429(CREDIT_QUOTA_EXCEEDED,dayRemUnchanged=2/4), afterProColorRem=13/20
[PASS] (1/1) P7 429/Retry-After (RFC 6585/9110), RateLimit-*/X-RateLimit-* &amp; CORS Expose -&gt; rl=0/2, retryAfter=2s, exposeOk=true
[PASS] (1/1) P8 Per-route body limits (2KB login, 8KB print) + streaming counter cuts chunked (0 hits) -&gt; loginCL=413, loginChunked=413, loginHitsAdded=0, print3KB=200
[PASS] (1/1) P9 Login hardening: block bot (403), hide headers, right-to-left XFF step-up &amp; owner 200 -&gt; bot=403, leakedRl=null, spoofedAttacker4=429(stepUp=true,hits=0), owner=200
[PASS] (1/1) P10 Emergency request-termination (503) isolates /api/print/legacy-export while /api/docs stays 200 -&gt; legacy=503(Retry-After=60s), legacyHitsAdded=0, docs=200
[PASS] (1/1) P4 Redis brownout/outage: fail-open 200 (&lt;350ms) on /api/docs &amp; fail-closed 500 on /api/print/jobs -&gt; docs=200(degraded=fail-open,103ms), print=500/500(breaker=1ms), printHitsAdded=0

LAB 3 REFERENCE SCORE: 10/10</div>

<p><strong>Mapping P1–P10 to Kong OSS <code>kong:3.9</code> DB-less (and where OSS stops):</strong> do NOT treat the <code>kong.yml</code> below as 1-to-1 identical to the Node.js reference lab. Some criteria work out of the box with built-in Kong OSS plugins, while others require a custom Lua / <code>pre-function</code> plugin or Kong Enterprise (<code>rate-limiting-advanced</code>). The table below spells out the exact boundary:</p>
<table>
  <thead>
    <tr><th>ID</th><th>Kong OSS <code>kong:3.9</code> capability</th><th>Exact mapping &amp; gap to watch</th></tr>
  </thead>
  <tbody>
    <tr><td><code>P1</code></td><td>Built-in OSS plugin</td><td>Two <code>kong:3.9</code> DB-less nodes behind a load balancer + <code>rate-limiting</code> emitting <code>RateLimit-*</code> headers.</td></tr>
    <tr><td><code>P2</code></td><td>Partial — Enterprise or custom Lua for exact algorithm</td><td>OSS <code>rate-limiting</code> uses <strong>Fixed Window</strong> only (<code>second: 4</code> is NOT Token Bucket burst 4 + 2/s refill, nor Sliding Window Counter). True Sliding Window needs commercial <code>rate-limiting-advanced</code> or a custom <code>pre-function</code> / Lua plugin with Redis Lua.</td></tr>
    <tr><td><code>P3</code></td><td>Built-in OSS plugin</td><td><code>rate-limiting</code> with <code>policy: redis</code> shares counters across multiple Kong nodes.</td></tr>
    <tr><td><code>P4</code></td><td>Partial — needs custom Lua for 3 s breaker</td><td>OSS supports per-route <code>fault_tolerant: true/false</code> and <code>redis.timeout: 200</code>, but has <strong>no built-in 3-second Redis circuit breaker</strong> — during a brownout, every request still waits up to <code>redis.timeout</code>. Adding a short breaker requires custom Lua or a Redis proxy.</td></tr>
    <tr><td><code>P5</code></td><td>Built-in OSS plugin</td><td><code>key-auth</code> binds each API key to a server-side Consumer (ignoring <code>X-Plan</code>), and <code>rate-limiting</code> checks all configured windows before incrementing.</td></tr>
    <tr><td><code>P6</code></td><td>Built-in OSS plugin (needs upstream header)</td><td><code>response-ratelimiting</code> meters weighted <code>print_credits</code>, <strong>provided</strong> upstream <code>catalog-node</code> sends <code>X-Kong-Limit: print_credits=3</code> (or <code>=1</code>) on its response. Because it deducts <em>after</em> upstream responds, strict pre-flight credit blocking requires custom Lua.</td></tr>
    <tr><td><code>P7</code></td><td>Built-in OSS plugin</td><td><code>rate-limiting</code> emits <code>429</code> + <code>Retry-After</code> (RFC 6585/9110), <code>RateLimit-*</code> (IETF draft), and <code>X-RateLimit-*</code> (de facto); <code>cors</code> plugin exposes them via <code>exposed_headers</code>.</td></tr>
    <tr><td><code>P8</code></td><td>Built-in OSS plugin</td><td><code>request-size-limiting</code> with <code>require_content_length: false</code> enforces per-route byte caps on both <code>Content-Length</code> and streamed chunked bodies.</td></tr>
    <tr><td><code>P9</code></td><td>Partial — needs custom Lua / IdP for step-up</td><td>OSS covers <code>bot-detection</code>, <code>hide_client_headers: true</code>, right-to-left XFF via <code>KONG_TRUSTED_IPS</code> + <code>KONG_REAL_IP_RECURSIVE</code>, and basic IP rate limits (<code>minute: 10, limit_by: ip</code>). Per-account unknown-IP <strong>step-up</strong> challenges (<code>429 X-Step-Up-Required</code>) are NOT built into OSS <code>rate-limiting</code> and require custom Lua / <code>pre-function</code> or application/IdP logic.</td></tr>
    <tr><td><code>P10</code></td><td>Built-in OSS plugin</td><td><code>request-termination</code> isolates <code>/api/print/legacy-export</code> with HTTP <code>503</code> immediately at the gateway.</td></tr>
  </tbody>
</table>

<p>The Docker Compose + Kong <code>kong:3.9</code> DB-less configuration below includes two lightweight Node.js upstream stubs (<code>catalog-node</code> emitting <code>X-Kong-Limit: print_credits=3</code> or <code>=1</code>, and <code>auth-print-spring</code>) so every route resolves cleanly when you run it locally (not executed on the authoring machine because Docker and Kong are not installed here). Notice two important config details: (1) from Kong 3.6 onward (including <code>kong:3.9</code>), <code>rate-limiting</code> and <code>response-ratelimiting</code> use nested <code>redis: { host, port, timeout }</code> — the old flat <code>redis_host</code>/<code>redis_port</code>/<code>redis_timeout</code> fields are deprecated shorthand; (2) Redis uses <code>--maxmemory-policy volatile-ttl</code> (not <code>allkeys-lru</code>) so memory pressure evicts soonest-to-expire burst keys rather than silently wiping active daily/credit counters (or use <code>noeviction</code> + memory alerts for strict billing quotas).</p>

<pre><code class="language-yaml"># docker-compose.yml — 2 Kong 3.9 OSS DB-less nodes + Redis 7 + stub upstreams (not run on authoring machine — needs Docker)
services:
  redis:
    image: redis:7-alpine
    # volatile-ttl (all rl:* keys have TTL) or noeviction + memory alerts — NEVER allkeys-lru on quota/billing counters
    command: ["redis-server", "--maxmemory", "256mb", "--maxmemory-policy", "volatile-ttl", "--save", ""]
    networks: [print-internal]

  catalog-node:
    image: node:22-alpine
    command:
      - node
      - -e
      - "const http=require('node:http');http.createServer((req,res)=&gt;{let b='';req.on('data',c=&gt;b+=c);req.on('end',()=&gt;{const cost=b.includes('color_bind')?3:1;res.writeHead(200,{'content-type':'application/json','X-Kong-Limit':'print_credits='+cost});res.end(JSON.stringify({service:'catalog-node',path:req.url,cost}));});}).listen(3001,'0.0.0.0');"
    networks: [print-internal]

  auth-print-spring:
    image: node:22-alpine
    command:
      - node
      - -e
      - "const http=require('node:http');http.createServer((req,res)=&gt;{let b='';req.on('data',c=&gt;b+=c);req.on('end',()=&gt;{const ok=b.includes('PrintLab#2026');res.writeHead(ok?200:401,{'content-type':'application/json'});res.end(JSON.stringify({service:'auth-print-spring',ok}));});}).listen(8081,'0.0.0.0');"
    networks: [print-internal]

  kong-1:
    image: kong:3.9
    environment:
      KONG_DATABASE: "off"
      KONG_DECLARATIVE_CONFIG: /etc/kong/kong.yml
      KONG_PROXY_LISTEN: 0.0.0.0:8000
      KONG_ADMIN_LISTEN: 127.0.0.1:8001
      KONG_TRUSTED_IPS: "10.90.0.10"
      KONG_REAL_IP_HEADER: X-Forwarded-For
      KONG_REAL_IP_RECURSIVE: "on"
    volumes:
      - ./kong.yml:/etc/kong/kong.yml:ro
    ports: ["127.0.0.1:8000:8000"]
    depends_on: [redis, catalog-node, auth-print-spring]
    networks: [print-edge, print-internal]

  kong-2:
    image: kong:3.9
    environment:
      KONG_DATABASE: "off"
      KONG_DECLARATIVE_CONFIG: /etc/kong/kong.yml
      KONG_PROXY_LISTEN: 0.0.0.0:8000
      KONG_ADMIN_LISTEN: 127.0.0.1:8001
      KONG_TRUSTED_IPS: "10.90.0.10"
      KONG_REAL_IP_HEADER: X-Forwarded-For
      KONG_REAL_IP_RECURSIVE: "on"
    volumes:
      - ./kong.yml:/etc/kong/kong.yml:ro
    ports: ["127.0.0.1:8010:8000"]
    depends_on: [redis, catalog-node, auth-print-spring]
    networks: [print-edge, print-internal]

networks:
  print-edge: {}
  print-internal:
    internal: true</code></pre>

<pre><code class="language-yaml"># kong.yml — Kong 3.9 OSS DB-less declarative config (not run on authoring machine — needs Docker + kong:3.9)
# Note: Kong 3.6+ uses nested config.redis.{host,port,timeout}; flat redis_host/redis_port/redis_timeout are deprecated shorthand.
_format_version: "3.0"

consumers:
  - username: sv-minh-free
    keyauth_credentials:
      - key: cp_free_sv01
    plugins:
      - name: rate-limiting
        config:
          second: 2
          day: 4
          policy: redis
          redis:
            host: redis
            port: 6379
            timeout: 200
          fault_tolerant: false
          hide_client_headers: false
      - name: response-ratelimiting
        config:
          header_name: X-Kong-Limit
          policy: redis
          redis:
            host: redis
            port: 6379
            timeout: 200
          fault_tolerant: false
          limits:
            print_credits:
              day: 4

  - username: lab-hoa-pro
    keyauth_credentials:
      - key: cp_pro_lab01
    plugins:
      - name: rate-limiting
        config:
          second: 6
          day: 50
          policy: redis
          redis:
            host: redis
            port: 6379
            timeout: 200
          fault_tolerant: false
          hide_client_headers: false
      - name: response-ratelimiting
        config:
          header_name: X-Kong-Limit
          policy: redis
          redis:
            host: redis
            port: 6379
            timeout: 200
          fault_tolerant: false
          limits:
            print_credits:
              day: 20

services:
  - name: catalog-node
    url: http://catalog-node:3001
    routes:
      - name: docs-public
        paths: ["/api/docs"]
        strip_path: false
        plugins:
          - name: rate-limiting
            config:
              second: 4
              policy: redis
              redis:
                host: redis
                port: 6379
                timeout: 200
              fault_tolerant: true
          - name: cors
            config:
              origins: ["https://print.campus.local"]
              exposed_headers:
                - RateLimit-Limit
                - RateLimit-Remaining
                - RateLimit-Reset
                - X-RateLimit-Limit-Day
                - X-RateLimit-Remaining-Day
                - Retry-After

      - name: print-jobs
        paths: ["/api/print/jobs"]
        methods: ["POST"]
        strip_path: false
        plugins:
          - name: key-auth
            config:
              key_names: ["x-api-key"]
              key_in_query: false
              hide_credentials: true
          - name: request-size-limiting
            config:
              allowed_payload_size: 8
              size_unit: kilobytes
              require_content_length: false
          - name: cors
            config:
              origins: ["https://print.campus.local"]
              exposed_headers:
                - RateLimit-Limit
                - RateLimit-Remaining
                - RateLimit-Reset
                - X-RateLimit-Limit-Day
                - X-RateLimit-Remaining-Day
                - Retry-After

      - name: print-legacy-cutoff
        paths: ["/api/print/legacy-export"]
        strip_path: false
        plugins:
          - name: request-termination
            config:
              status_code: 503
              message: "Route temporarily isolated for maintenance"

  - name: auth-print-spring
    url: http://auth-print-spring:8081
    routes:
      - name: auth-login
        paths: ["/api/auth/login"]
        methods: ["POST"]
        strip_path: false
        plugins:
          - name: bot-detection
            config:
              deny: ["sqlmap", "nikto", "masscan", "acunetix", "zgrab"]
          - name: request-size-limiting
            config:
              allowed_payload_size: 2
              size_unit: kilobytes
              require_content_length: false
          - name: rate-limiting
            config:
              minute: 10
              limit_by: ip
              policy: redis
              redis:
                host: redis
                port: 6379
                timeout: 200
              fault_tolerant: false
              hide_client_headers: true</code></pre>

<pre><code class="language-bash"># Validate and test on your machine with Docker + Kong 3.9 OSS (not run on authoring machine)
deck file validate kong.yml
docker compose up -d
# 1) Alternating kong-1 (:8000) and kong-2 (:8010) shares one Redis counter for cp_free_sv01
DEMO_KEY=cp_free_sv01
curl -i -X POST http://127.0.0.1:8000/api/print/jobs -H "x-api-key: $DEMO_KEY" -H "x-plan: pro" -H "content-type: application/json" -d '{"mode":"standard"}'
curl -i -X POST http://127.0.0.1:8010/api/print/jobs -H "x-api-key: $DEMO_KEY" -H "x-plan: pro" -H "content-type: application/json" -d '{"mode":"standard"}'
curl -i -X POST http://127.0.0.1:8000/api/print/jobs -H "x-api-key: $DEMO_KEY" -H "x-plan: pro" -H "content-type: application/json" -d '{"mode":"standard"}'
# 2) Oversized 3.5KB login body -&gt; 413, scanner UA -&gt; 403, legacy-export -&gt; 503
curl -i -X POST http://127.0.0.1:8000/api/auth/login -H "user-agent: sqlmap/1.7" -H "content-type: application/json" -d '{"username":"sv_minh","password":"bad"}'
curl -i http://127.0.0.1:8000/api/print/legacy-export</code></pre>

<p><strong>Expected behavior when running on Docker + <code>kong:3.9</code> (not verified directly on the authoring machine):</strong> <code>deck file validate kong.yml</code> is expected to pass with zero errors (and no deprecated flat-field warnings thanks to nested <code>redis:</code>). Alternating requests between <code>kong-1</code> (<code>:8000</code>) and <code>kong-2</code> (<code>:8010</code>) with <code>cp_free_sv01</code> is expected to hit HTTP <code>429 Too Many Requests</code> on the third call within the same second — ignoring spoofed <code>X-Plan: pro</code> — with <code>RateLimit-*</code>, <code>Retry-After</code>, and <code>Access-Control-Expose-Headers</code>; meanwhile <code>catalog-node</code> emits <code>X-Kong-Limit: print_credits=3</code> for <code>color_bind</code> so <code>response-ratelimiting</code> deducts 3 credits after the upstream responds. Stopping the <code>redis</code> container is expected to keep <code>GET /api/docs</code> returning <code>200 OK</code> (<code>fault_tolerant: true</code>) while <code>POST /api/print/jobs</code> returns HTTP <code>500</code> (<code>fault_tolerant: false</code>, waiting up to <code>redis.timeout</code> per request since OSS lacks a 3 s breaker). Sending <code>sqlmap/1.7</code> to <code>/api/auth/login</code> is expected to return <code>403</code>, &gt; 2 KB returns <code>413</code>, valid login responses omit <code>RateLimit-*</code> headers (<code>hide_client_headers: true</code>), and <code>GET /api/print/legacy-export</code> returns <code>503</code> immediately without touching <code>catalog-node</code>.</p>

<h3>🚀 Stretch challenges</h3>
<ul>
  <li><strong>Stretch A — Smart HTTP client with positive jitter &amp; daily-quota fast stop:</strong> add a small client script that calls <code>02-reference-ch3-protect-gateway.mjs</code>, honors <code>Retry-After</code> with <strong>positive jitter</strong> (<code>retryAfterMs + random(50..250)</code>, never sleeping less than <code>Retry-After</code>) on <code>RATE_LIMIT_BURST_EXCEEDED</code>, and stops retrying immediately when <code>error_code === 'DAILY_QUOTA_EXCEEDED'</code> or <code>Retry-After &gt; 60</code>.</li>
  <li><strong>Stretch B — Hybrid async local-buffer benchmark:</strong> implement a local-buffer mode that flushes counts to Redis every <code>200 ms</code> on <code>GET /api/docs</code>, measure p95 latency vs. exact overshoot across 2 nodes under 100 rapid requests, and compare against synchronous Redis Lua.</li>
  <li><strong>Stretch C — Upgrade your CI policy gate for Chapter 3:</strong> extend <code>scripts/policy-check.mjs</code> from Milestone 2 so CI fails any PR whose <code>kong.yml</code> sets <code>policy: local</code> on a multi-replica production tier, sets <code>fault_tolerant: true</code> on paid/AI/write routes, leaves <code>hide_client_headers: false</code> on <code>/api/auth/*</code>, or sets global <code>request-size-limiting</code> above <code>1 megabyte</code>.</li>
</ul>

<h3>🛠 Course Project Milestone 3 — Rate limits, shared Redis, plan quotas &amp; abuse defense for your ongoing project</h3>
<p>Build directly on top of your <code>milestone-2</code> tag from <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-2-5-lab">Lab 2</a>. In Milestone 2 you locked authentication and internal mTLS; in Milestone 3 you protect availability, billing, and login endpoints under burst traffic, Redis outages, and automated abuse.</p>

<p class="note-ct"><strong>Guidance for LabFlow Gateway (your LabFlow AI project):</strong> this section states requirements, folder layout, and pass criteria ONLY — no ready-made solution. For LabFlow Gateway, run two Kong 3.9 DB-less nodes sharing one Redis container (with bounded <code>--maxmemory</code> and <code>volatile-ttl</code>, or <code>noeviction</code> + RAM alerts for strict billing quotas); attach <code>policy: redis</code> (using nested <code>redis: { host, port, timeout }</code>) per route and per consumer (<code>free-student</code> vs. <code>pro-lab</code>, fail-open <code>fault_tolerant: true</code> on public lab listing, fail-closed <code>fault_tolerant: false</code> on booking creation and AI assistant calls — rolled out safely after checking Redis latency via <code>prometheus</code>/<code>http-log</code> or a canary route — plus weighted cost accounting for AI/heavy routes); set per-route <code>request-size-limiting</code> (tight 2–4 KB on auth/booking JSON; route large lab file uploads through presigned Cloudflare R2 URLs rather than raising global gateway limits); harden <code>/api/auth/login</code> with <code>bot-detection</code> and <code>hide_client_headers: true</code>; add an emergency <code>request-termination</code> toggle playbook; and document your Edge WAF vs. Gateway responsibility matrix in <code>docs/adr-03-rate-limit-abuse.md</code>.</p>

<table>
  <thead>
    <tr><th>Project topic (chosen in Lesson 0.8)</th><th>What you build for Milestone 3</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Default — LabFlow Gateway</strong></td><td>2 Kong nodes + shared Redis; Free/Pro consumer limits + weighted AI/heavy quota; fail-open on <code>GET /api/rooms</code> vs. fail-closed on <code>POST /api/bookings</code> &amp; <code>/api/ai/ask</code>; per-route size caps + R2 presigned upload plan; login bot/header hardening + emergency cutoff runbook.</td></tr>
    <tr><td><strong>Variant 1 — Tiered Weather / FX Public API</strong></td><td>Shared Redis limits separating Free (<code>2/s</code>, <code>100/day</code>) and Pro (<code>20/s</code>, <code>10,000/day</code>) consumers, weighted credits on historical bulk queries, CORS <code>exposed_headers</code> for SDKs, and <code>request-size-limiting</code> on POST batch endpoints.</td></tr>
    <tr><td><strong>Variant 2 — Event Ticketing / Homestay</strong></td><td>Strict Redis limits on flash-sale checkout routes (fail-closed), relaxed burst Token Bucket / stacked limits on catalog browsing (fail-open), bot + credential-stuffing protection on login, and <code>request-termination</code> kill switch for legacy export endpoints.</td></tr>
    <tr><td><strong>Variant 3 — Learning Platform BFF (Web + Mobile)</strong></td><td>Shared Redis quotas per student/instructor consumer, CORS expose headers for browser quota meters, tight body caps on quiz submission JSON (large videos uploaded directly to object storage), and hidden quota headers on auth routes.</td></tr>
    <tr><td><strong>Variant 4 — Mini E-Commerce Gateway</strong></td><td>Separate burst &amp; daily quotas for public storefront vs. partner webhooks, weighted credits on PDF invoice generation, fail-closed checkout protection when Redis drops, and scanner blocking on admin/login endpoints.</td></tr>
    <tr><td><strong>Variant 5 — Self-chosen (team / personal project)</strong></td><td>Apply all four Chapter 3 pillars (algorithm/route table, multi-node Redis + outage mode, Free/Pro + <code>429</code>/<code>Retry-After</code>/<code>RateLimit-*</code>/CORS headers, size/bot/login hardening + WAF boundary) to your services and document adjustments in <code>README.md</code>.</td></tr>
  </tbody>
</table>

<p><strong>Suggested directory structure for Milestone 3 (continuing Milestone 2):</strong></p>
<pre><code class="language-text">my-api-gateway-project/
├── docker-compose.yml                  # 2 kong:3.9 DB-less nodes + redis:7-alpine (--maxmemory + volatile-ttl or noeviction)
├── gateway/
│   ├── consumers.yaml                  # Free &amp; Pro consumers with per-consumer rate-limiting &amp; response-ratelimiting
│   ├── services/
│   │   ├── service-a.yaml              # Public read (fail-open) + paid/heavy write (fail-closed + size limit + CORS expose)
│   │   └── service-b.yaml              # Login hardening (2KB cap + bot-detection + hide_client_headers) + emergency cutoff template
│   └── kong.yml                        # Merged declarative config passing deck file validate
├── docs/
│   ├── adr-02-auth-zero-trust.md       # From Milestone 2
│   └── adr-03-rate-limit-abuse.md      # Per-route policy table (limit, window, fail-open/closed, body cap, WAF vs. Gateway split)
├── scripts/
│   ├── policy-check.mjs                # Upgraded: rejects local policy, global huge body limits, unhidden auth RL headers
│   └── ch3-protection-audit.sh         # Automated curl audit: 2-node shared 429, spoofed X-Plan ignored, 413, 403 bot, 503 cutoff
└── NOTES.md                            # Add your 2-sentence Chapter 3 takeaway</code></pre>

<div class="callout ok">
  <p><strong>🎯 Milestone 3 — Done when:</strong></p>
  <ul>
    <li>Git contains commit/tag <code>milestone-3</code> with 2-node <code>docker-compose.yml</code> + shared Redis, <code>gateway/kong.yml</code> passing <code>deck file validate</code>, <code>docs/adr-03-rate-limit-abuse.md</code>, upgraded <code>scripts/policy-check.mjs</code>, and <code>scripts/ch3-protection-audit.sh</code>.</li>
    <li>Running <code>scripts/ch3-protection-audit.sh</code> proves shared counting across both Kong nodes (<code>429</code> + <code>Retry-After</code> + <code>Access-Control-Expose-Headers</code>), spoofed <code>X-Plan</code> ignored, oversized body rejected with <code>413</code>, scanner User-Agent rejected with <code>403</code>, login headers hidden, and emergency <code>request-termination</code> returning <code>503</code>.</li>
    <li>Stopping the Redis container demonstrates documented outage behavior: public read route stays <code>200</code> (fail-open) while paid/sensitive write route blocks with <code>500</code> (fail-closed) and <code>0</code> upstream hits.</li>
    <li><code>NOTES.md</code> includes two self-written Chapter 3 sentences: <em>what traffic-protection problem Chapter 3 solves</em>, and <em>what breaks when a single parameter (policy, timeout, fault_tolerant, or body cap) is misconfigured</em>.</li>
  </ul>
</div>

<h3>How companies run this in production</h3>
<ul>
  <li><strong>Safe rollout when Kong OSS has NO native dry-run mode:</strong> unlike enterprise WAFs, Kong OSS <code>rate-limiting</code>, <code>request-size-limiting</code>, and <code>bot-detection</code> do NOT ship with a built-in observe/dry-run flag. In production, platform teams stage limits safely in two concrete ways: (a) deploy with a <strong>very high initial ceiling</strong> (e.g., 5&times;–10&times; expected peak) while collecting real per-route/per-consumer RPS, payload sizes, and Redis latency via OSS <code>prometheus</code> and <code>http-log</code>, then ratchet thresholds down gradually; or (b) attach strict rules (including <code>fault_tolerant: false</code>) to a <strong>canary route</strong> or internal consumer subset first, verify zero false positives (especially allowlisting payment webhooks and uptime monitors), and only then enable them fleet-wide.</li>
  <li><strong>Dedicated Redis for rate limiting — use <code>volatile-ttl</code> / <code>volatile-lru</code> or <code>noeviction</code>, NEVER <code>allkeys-lru</code>:</strong> rate-limit counters live on their own Redis instance (separate from sessions and primary cache) with persistence disabled and strict <code>50–200 ms</code> timeouts. Avoid <code>allkeys-lru</code>: when RAM fills up, it can evict live daily or billing counters, silently resetting quotas to zero (leaking traffic and under-counting paid usage). Instead, set <code>volatile-ttl</code> (or <code>volatile-lru</code>, since every <code>rl:*</code> key carries a TTL — <code>volatile-ttl</code> drops soonest-to-expire burst keys first rather than wiping 24-hour daily/credit counters), or choose <code>noeviction</code> paired with aggressive RAM alerts (e.g., at 70%) so full memory fails loudly into your fail-open/fail-closed policy instead of silently zeroing quotas.</li>
  <li><strong>Rate-limit tiers and kill switches live in Git + CI policy gates:</strong> changing a consumer plan or enabling <code>request-termination</code> on a misbehaving endpoint goes through a fast reviewed PR (or pre-approved emergency runbook) verified by <code>deck file validate</code> and automated smoke tests — never blind ad-hoc edits.</li>
  <li><strong>Monitor <code>429</code>, <code>413</code>, and <code>5xx</code> split by route and consumer:</strong> a sudden spike of <code>429</code> on one consumer means either a buggy retry loop or an upgrade sales opportunity; a spike of <code>500</code> across fail-closed routes immediately points to Redis latency or outage.</li>
</ul>

<h3>What interviewers will ask</h3>
<ol>
  <li><strong>[Intern / Fresher] "Why did setting a 100 req/min rate limit inside our gateway suddenly allow 300 req/min after we scaled to three gateway replicas behind a load balancer?"</strong>
    <br /><em>Model answer:</em> Because an in-memory counter (like Kong&#39;s default <code>policy: local</code>) tracks traffic per replica independently. Three replicas behind round-robin each allow 100 req/min, yielding ~300 req/min across the cluster. Fix it by moving the counter to a shared store like Redis using an atomic Lua script (<code>INCR</code> + <code>PEXPIRE</code> or Sliding Window / Token Bucket) so every replica reads and updates the same state.
    <br /><em>Follow-up "why":</em> "Why not simply divide the local limit by three (<code>33 req/min</code> per node) instead of adding Redis?"
    <br /><em>Common mistake:</em> Answering "just divide by N" — forgetting that uneven traffic hashing, sticky sessions, or autoscaling (3 &rarr; 8 nodes) immediately makes static local splits either unfairly block legitimate users or leak traffic.</li>
  <li><strong>[Fresher &rarr; 1–2 years] "If the shared Redis cluster used for gateway rate limiting goes down — or hangs for 5 seconds per command — should the gateway fail open or fail closed?"</strong>
    <br /><em>Model answer:</em> It depends on the route&#39;s risk profile, and in both cases you MUST cap Redis calls with a short timeout (e.g., 100–200 ms) plus a short circuit breaker so a hang (brownout) never exhausts gateway worker connections. Public read routes (catalog, docs) should <strong>fail open</strong> (<code>fault_tolerant: true</code>) or fall back to conservative local limits to protect availability, whereas paid AI endpoints, SMS/OTP triggers, or expensive write routes should <strong>fail closed</strong> (<code>fault_tolerant: false</code> &rarr; <code>500</code>/<code>503</code>) to prevent runaway cost or abuse.
    <br /><em>Follow-up "why":</em> "Why is a slow Redis brownout often more dangerous than Redis crashing outright with <code>ECONNREFUSED</code>?"
    <br /><em>Common mistake:</em> Giving a blanket "always fail open" or "always fail closed" answer without separating routes or mentioning timeouts and circuit breakers for hangs.</li>
  <li><strong>[1–2 years] "Our Free users complain that when they hit a 1-second burst limit (<code>429</code>), their daily quota drops even though their requests failed — and our React frontend says <code>res.headers.get('Retry-After')</code> is always <code>null</code>. What two bugs caused this?"</strong>
    <br /><em>Model answer:</em> Bug 1: the gateway incremented the daily counter before verifying the short burst window instead of checking all windows atomically inside one Redis Lua script and only incrementing after every window passes. Bug 2: cross-origin browser JavaScript can only read CORS-safelisted headers unless the gateway explicitly returns <code>Access-Control-Expose-Headers</code> listing <code>RateLimit-*</code>, <code>X-RateLimit-*</code>, and <code>Retry-After</code>.
    <br /><em>Follow-up "why":</em> "How should the client SDK react differently when <code>Retry-After</code> is <code>2</code> seconds versus <code>86400</code> seconds (24-hour daily window — or several hours left until daily reset)?"
    <br /><em>Common mistake:</em> Sleeping with full jitter (which can sleep <em>less</em> than <code>Retry-After</code> and immediately hit another <code>429</code>) or retrying blindly against a daily-quota exhaustion instead of surfacing an upgrade prompt.</li>
  <li><strong>[3+ years] "We enabled Kong&#39;s <code>rate-limiting</code>, <code>request-size-limiting</code>, and <code>bot-detection</code> plugins. Can we cancel our Edge WAF subscription and hard-lock accounts after 5 failed logins at the gateway?"</strong>
    <br /><em>Model answer:</em> No to both. First, Kong OSS plugins enforce volume, payload caps, and simple <code>User-Agent</code> patterns; they do not stop Layer-3/4 volumetric DDoS or inspect tiny legitimate-sized payloads for SQLi/XSS — an Edge WAF sits in front for perimeter filtering while backend code still uses parameterized queries and BOLA checks. Second, hard-locking an account globally after 5 failed logins lets any attacker lock out legitimate users at will (Account Lockout DoS); instead, hide login quota headers, parse <code>X-Forwarded-For</code> right-to-left through trusted proxies, and apply step-up challenges to unknown IPs while keeping recognized owner sessions/IPs working.
    <br /><em>Follow-up "why":</em> "Why must <code>request-size-limiting</code> inspect streamed bytes in addition to the <code>Content-Length</code> header?"
    <br /><em>Common mistake:</em> Treating an API Gateway as a drop-in WAF replacement, or checking only <code>Content-Length</code> while leaving <code>Transfer-Encoding: chunked</code> wide open.</li>
</ol>

<p><strong>Next step:</strong> test your Chapter 3 reflexes on eight scenario questions in <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-3-6-quiz">Chapter 3 Quiz (3.6)</a> before moving on to request/response transformation and caching in <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-4-1-bien-doi">Chapter 4 (Lesson 4.1)</a>.</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Run the starter unmodified: <code>node chay/api-gateway-3-5-lab/01-starter-ch3-protect-gateway.mjs</code> (outside this repo, install <code>ioredis</code>, start <code>docker run --rm -p 127.0.0.1:6379:6379 redis:7-alpine</code>, and pass <code>REDIS_URL=redis://127.0.0.1:6379</code>). Confirm exit code <code>1</code>, score <code>LAB 3 STARTER SCORE: 1/10</code>, and note how <code>P2</code>–<code>P10</code> leak traffic, burn daily quota on burst errors, accept 3.5 KB/chunked login bodies, and hard-lock <code>sv_minh</code> with <code>423</code>.</li>
<li>Copy <code>01-starter-ch3-protect-gateway.mjs</code> to your working file and patch <code>P2</code> through <code>P10</code> layer by layer: (a) Redis Lua Token Bucket + combined Sliding Window/Daily Quota/Weighted Credits (using <code>redis.call('TIME')</code> and 24-hour TTL <code>86400 s</code>), (b) 100 ms timeout + 3 s brownout breaker (fail-open docs, fail-closed print), (c) <code>429</code>/<code>Retry-After</code> (RFC 6585/9110) + <code>RateLimit-*</code>/<code>X-RateLimit-*</code> + CORS expose headers, (d) per-route streaming body caps, (e) bot block + hidden login headers + right-to-left XFF step-up + <code>request-termination</code>. Re-run after each layer.</li>
<li>Run <code>node chay/api-gateway-3-5-lab/02-reference-ch3-protect-gateway.mjs</code> to verify <code>10/10</code> (exit code <code>0</code>), then run <code>node chay/api-gateway-3-5-lab/03-redteam-curl-verification.mjs</code> to inspect live <code>curl -i</code> headers, shared Redis keys, and probes <code>8a</code> vs. <code>8b</code> proving why an Edge WAF is still required for tiny SQLi payloads.</li>
<li>Apply Milestone 3 to your ongoing project repo, verify <code>deck file validate</code> and <code>scripts/ch3-protection-audit.sh</code>, and create tag <code>milestone-3</code>.</li>
</ol>
<p><strong>Done when:</strong> your patched starter prints <code>10/10</code> with zero <code>[FAIL]</code> lines and exit code <code>0</code>; <code>03-redteam-curl-verification.mjs</code> shows <code>dayRem=2</code> on burst <code>429</code>, shared <code>rl:*</code> keys in Redis with 24-hour daily TTL, <code>413</code> on 3.5 KB login, <code>403</code> on <code>sqlmap/1.7</code>, <code>429</code> step-up for unknown IP with <code>200 OK</code> preserved for <code>sv_minh</code>, <code>503</code> on legacy export, and <code>gatewayOnly=1, edgeWafPlusGateway=0</code> on SQLi; and your project repo has tag <code>milestone-3</code>.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Token Bucket &amp; Sliding Window Counter</span><span class="v">Rate-limiting algorithms paired by route: Token Bucket allows short valid bursts with lazy refill; Sliding Window Counter closes the 2&times; Fixed Window boundary spike in O(1) memory.</span></div>
  <div class="kv"><span class="k">Atomic Redis Lua script + <code>TIME</code></span><span class="v">A single-step script executed via <code>EVAL</code> on shared Redis reading Redis&#39;s own clock so multiple gateway nodes check all quotas before mutating without race conditions or clock-skew drift.</span></div>
  <div class="kv"><span class="k">Brownout &amp; Fail-open / Fail-closed</span><span class="v">A hanging store (TCP blackhole) guarded by short timeouts and a circuit breaker; public reads fail open (<code>200</code>) while paid/sensitive writes fail closed (<code>500</code>).</span></div>
  <div class="kv"><span class="k">RFC 6585 / RFC 9110 vs. <code>RateLimit-*</code></span><span class="v">RFC 6585 defines HTTP <code>429</code> and permits <code>Retry-After</code> (RFC 9110); <code>RateLimit-*</code> is a separate IETF draft, while <code>X-RateLimit-*</code> is a de facto convention.</span></div>
  <div class="kv"><span class="k">Weighted credits (response-ratelimiting)</span><span class="v">Deducting quota by actual operation cost (e.g., 3 credits for color binding vs. 1 for standard) rather than counting every request equally.</span></div>
  <div class="kv"><span class="k">Access-Control-Expose-Headers</span><span class="v">CORS response header required so cross-origin browser code can read <code>RateLimit-*</code>, <code>X-RateLimit-*</code>, and <code>Retry-After</code>.</span></div>
  <div class="kv"><span class="k">Streaming chunked size limit</span><span class="v">Counting incoming body bytes chunk by chunk so <code>Transfer-Encoding: chunked</code> payloads without <code>Content-Length</code> still trigger <code>413</code> at the gateway.</span></div>
  <div class="kv"><span class="k">Account Lockout DoS, Step-Up &amp; BOLA</span><span class="v">Avoid hard-locking accounts on failed logins — challenge unknown IPs with <code>429</code> step-up while keeping known owners working; prevent BOLA (User A accessing User B&#39;s record by ID) inside your backend.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>Match the algorithm to the route and count centrally in Redis via atomic Lua using <code>redis.call('TIME')</code> when running multiple gateway replicas — local in-memory counters leak <em>N</em>&times; traffic across <em>N</em> nodes, and per-node clocks skew sliding windows.</li>
  <li>Guard Redis calls with short timeouts and a circuit breaker so brownouts never stall gateway workers, choosing fail-open for public reads and fail-closed for paid or sensitive writes, and use <code>volatile-ttl</code>/<code>volatile-lru</code> or <code>noeviction</code> (not <code>allkeys-lru</code>) so Redis never silently wipes live quotas.</li>
  <li>Enforce Free/Pro tiers strictly from server-side consumer records (never client headers like <code>X-Plan</code>), check burst, daily, and weighted-credit limits atomically before incrementing, and expose <code>429</code> + <code>Retry-After</code> (RFC 6585/RFC 9110), IETF-draft <code>RateLimit-*</code>, and de facto <code>X-RateLimit-*</code> via CORS.</li>
  <li>Set tight per-route body size limits that count both <code>Content-Length</code> and streamed <code>chunked</code> bytes, isolate broken routes immediately with <code>request-termination</code> (<code>503</code>), and hide quota headers while using right-to-left XFF step-up challenges on <code>/api/auth/login</code>.</li>
  <li>Know both Kong OSS boundaries (no native dry-run mode, fixed-window-only <code>rate-limiting</code>, no built-in 3 s Redis breaker or login step-up) and perimeter boundaries: you still need a real Edge WAF in front for tiny SQLi/XSS payloads plus parameterized queries and BOLA checks inside your services.</li>
</ul>

<a class="link-card" href="https://developer.konghq.com/plugins/rate-limiting/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Kong Gateway — Rate Limiting Plugin (Official Docs)</span><span class="lc-sub">Reference for policy (local/cluster/redis), nested config.redis.* fields, fault_tolerant, hide_client_headers, RateLimit/X-RateLimit headers, and OSS vs. Enterprise boundaries.</span></span>
</a>
<a class="link-card" href="https://developer.konghq.com/gateway/db-less-mode/" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">Kong Gateway — DB-less &amp; Declarative Configuration</span><span class="lc-sub">Official guide for KONG_DATABASE=off, _format_version 3.0 consumers, route-scoped plugins, and GitOps validation.</span></span>
</a>
<a class="link-card" href="https://datatracker.ietf.org/doc/html/rfc6585" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">RFC 6585 — Additional HTTP Status Codes (429 Too Many Requests)</span><span class="lc-sub">Defines HTTP 429 and allows Retry-After (RFC 9110); RateLimit-* is a separate IETF draft and X-RateLimit-* is a de facto convention.</span></span>
</a>
<a class="link-card" href="https://api-security.owasp.org/editions/2023/en/0x11-t10" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">OWASP API Security Top 10 (2023)</span><span class="lc-sub">API4:2023 Unrestricted Resource Consumption and API6:2023 Unrestricted Access to Sensitive Business Flows.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 3 · Bài 3.5 · Lab 3 &amp; Mốc dự án 3</span>
<h2>Bảo vệ cổng vào dưới tải thật — thuật toán, đếm cụm Redis, hạn mức theo gói, giới hạn kích thước và chống lạm dụng</h2>
<p class="lead">Giới hạn lượt gọi và lớp chống lạm dụng chỉ thực sự chứng tỏ bản lĩnh khi đợt bùng nổ lưu lượng, sự cố treo Redis, header giả mạo gói cước, thân request truyền từng mẩu (chunked) và cơn bão nhồi mật khẩu đa IP cùng ập tới cổng vào. Trong bài lab tổng hợp Chương 3 này, bạn sẽ tự chẩn đoán và vá chín lỗ hổng bảo vệ trên cụm hai node gateway dùng chung Redis 8.2.2 thật, kiểm định lại bằng lệnh <code>curl</code> kèm đối chứng tường lửa biên WAF giả lập, đối chiếu cấu hình sang Kong OSS <code>kong:3.9</code> DB-less (chỉ rõ cái OSS làm được và không làm được) và hoàn thành Mốc dự án 3.</p>

<div class="callout ok"><p>↪ Đã học ở các khoá nền: bốn cách đếm giới hạn tần suất trên Redis (<a href="/courses/redis/learn?lessonSlug=rd-3-5-gioi-han-tan-suat">Redis 3.5</a>), xô token &amp; header <code>RateLimit</code> trong ứng dụng Express (<a href="/courses/api-design/learn?lessonSlug=api-5-3-rate-limit">API Design 5.3</a>), thử lại lùi dần phía client (<a href="/courses/api-design/learn?lessonSlug=api-5-2-retry">API Design 5.2</a>), chia sẻ trạng thái giới hạn giữa nhiều instance (<a href="/courses/api-design/learn?lessonSlug=api-12-5-chia-se">API Design 12.4</a>), chỉ thị <code>limit_req</code> &amp; chọn khoá không giả mạo được trên Nginx (<a href="/courses/nginx/learn?lessonSlug=nginx-7-1-limit-req">Nginx 7.1</a>, <a href="/courses/nginx/learn?lessonSlug=nginx-7-2-khoa-gioi-han">7.2</a>), nhồi tín vật &amp; giới hạn tần suất tuyến đăng nhập (<a href="/courses/authentication/learn?lessonSlug=auth-10-1-nhoi-tin-vat">Authentication 10.1</a>, <a href="/courses/authentication/learn?lessonSlug=auth-11-3-gioi-han-tan-suat">11.3</a>), lỗi SQL injection (<a href="/courses/web-security/learn?lessonSlug=sec-1-1-sql">Web Security 1.1</a>), và tường lửa ứng dụng web WAF trên cloud (<a href="/courses/cloud-aws/learn?lessonSlug=aws-5-5-waf-ddos">Cloud AWS 5.5</a>).</p></div>
<p><em>Khoá sắp tới (đang soạn):</em> phần phòng thủ DDoS lưu lượng lớn ở biên mạng sẽ học kỹ tại khoá <a href="/courses/ddos-protection">DDoS Protection</a>.</p>
<p><strong>Tổng hợp trọn Chương 3 của khoá này:</strong> bài lab gộp cả bốn bài dạy Chương 3 vào một cụm gateway hai node hoàn chỉnh — ghép đúng thuật toán Token Bucket (xô token hồi xu lười thân thiện với bùng nổ ngắn) và Sliding Window Counter (bộ đếm cửa sổ trượt khoá lỗ hổng đánh mép gấp đôi 2&times;) theo từng tuyến (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-3-1-thuat-toan">Bài 3.1</a>); thay bộ đếm cục bộ trong RAM bằng script Lua nguyên tử trên cụm Redis dùng chung (lấy giờ bằng <code>redis.call('TIME')</code>), cộng timeout ngắn cho pha <strong>brownout</strong> (trạng thái Redis vẫn nhận kết nối TCP kiểu "hố đen TCP" / TCP blackhole nhưng treo im không trả lời), cầu dao ngắt mạch ngắn và chính sách fail-open (mở cửa khi kho lỗi) / fail-closed (đóng cửa khi kho lỗi) theo mức độ rủi ro của từng tuyến (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-3-2-redis-cum">Bài 3.2</a>); thi hành gói Free/Pro từ hồ sơ Consumer trên máy chủ mà không trừ oan hạn mức ngày khi bị chặn bùng nổ hoặc hết credits, trừ điểm trọng số (weighted credits) kèm nâng gói nóng giữ nguyên số đã dùng, và mở <code>429</code> + <code>Retry-After</code> (theo RFC 6585 / RFC 9110), <code>RateLimit-*</code> (bản nháp IETF) và <code>X-RateLimit-*</code> (quy ước thực tế) qua CORS (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-3-3-quota-goi">Bài 3.3</a>); cùng giới hạn kích thước thân request theo từng route (kể cả đếm luồng byte với <code>Transfer-Encoding: chunked</code>), chặn bot quét thô, gia cố tuyến đăng nhập ẩn header hạn mức và đọc <code>X-Forwarded-For</code> từ phải sang trái để kích hoạt <strong>step-up challenge</strong> (yêu cầu IP lạ đáng ngờ xác minh bổ sung như CAPTCHA/OTP thay vì khoá cứng tài khoản gây Account Lockout DoS), ngắt khẩn cấp tuyến hỏng bằng <code>request-termination</code> và đo trực tiếp ranh giới giữa API Gateway với Edge WAF (tường lửa ứng dụng web ở biên) (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-3-4-kich-thuoc-bot">Bài 3.4</a>).</p>

<h3>Bối cảnh &amp; nhiệm vụ thực tế (ticket thực tập GW-305)</h3>
<p>Hãy đặt mình vào tuần thứ tư thực tập ở một đội backend. Sát tuần thi cuối kỳ, lưu lượng đổ dồn vào một cổng dịch vụ nội bộ mới — <strong>Cổng In ấn &amp; Kho tài liệu khuôn viên (Campus Print &amp; Study Archive Gateway)</strong> — nơi một bộ cân bằng tải (Load Balancer) chia vòng tròn lưu lượng qua <strong>hai node API Gateway</strong> (<code>gw-node-1</code> và <code>gw-node-2</code>) đứng trước hai microservice: <strong><code>catalog-node</code></strong> (service Node.js trả danh sách PDF ôn thi ở <code>GET /api/docs</code>, tìm kiếm ở <code>GET /api/docs/search</code>, nhận lệnh in có tính điểm ở <code>POST /api/print/jobs</code> trong đó in màu đóng gáy tốn 3 điểm còn in thường tốn 1 điểm, và một tuyến xuất dữ liệu cũ hay gây quá tải ở <code>GET /api/print/legacy-export</code>) cùng <strong><code>auth-print-spring</code></strong> (service Spring Boot xử lý đăng nhập ở <code>POST /api/auth/login</code>).</p>
<p>Hãy hình dung một trung tâm in ấn lớn trong trường có hai quầy lễ tân cùng ghi vào một cuốn sổ trung tâm: cửa xoay ở phòng đọc cho phép sinh viên lướt nhanh bốn tài liệu liền rồi mới hãm nhịp (xô token), trong khi quầy in ấn dùng đồng hồ trượt để không ai lách qua ranh giới giây nhằm in gấp đôi hạn mức (cửa sổ trượt), và cả hai quầy đều ghi chung vào cuốn sổ Redis nên chạy qua quầy bên cạnh cũng không được cộng thêm lượt. Thẻ sinh viên thuộc gói Free hay Pro được tra từ hồ sơ trên máy chủ — viết chữ "Pro" lên giấy nhớ dán ngoài thẻ (<code>X-Plan: pro</code>) là vô tác dụng — và lúc cửa xoay bảo "đợi một giây" thì tuyệt đối không được bấm thủng thêm một lỗ trên thẻ hạn mức ngày. Bàn cân hành lý ngay quầy đăng nhập từ chối mọi gói hàng quá 2 KB kể cả khi khách chia lẻ từng mảnh không dán cân nặng (<code>chunked</code>), bảo vệ chặn thẳng các công cụ quét tự động, dây rào khẩn cấp chặn riêng phòng xuất dữ liệu cũ bằng mã <code>503</code> mà phòng đọc vẫn mở cửa, còn máy soi X-quang ngoài sân toà nhà (Edge WAF) mới là nơi bắt các chuỗi SQL injection nhỏ xíu giấu trong câu truy vấn hợp lệ.</p>
<p>Bản gateway nháp hiện rớt tới chín trên mười tiêu chí: mỗi node đếm Fixed Window (cửa sổ cố định) riêng trong RAM làm lọt gấp đôi lượt qua hai node và hở mép cửa sổ; lúc Redis chết tuyến in tốn tiền vẫn mở toang; client gửi giả <code>X-Plan: pro</code> ăn ké hạn mức Pro còn mỗi lần bị chặn bùng nổ lại bị trừ oan lượt ngày; lệnh in màu đóng gáy không bị tính 3 điểm; thiếu <code>Retry-After</code> và thiếu <code>Access-Control-Expose-Headers</code> cho trình duyệt; thân JSON lớn và luồng <code>chunked</code> lọt thẳng vào service đăng nhập; công cụ quét <code>sqlmap</code> không bị chặn; tuyến đăng nhập làm lộ số lượt còn lại và khoá cứng tài khoản sinh viên thật sau ba lần kẻ xấu đoán bừa (lỗi Account Lockout DoS — từ chối dịch vụ bằng khoá tài khoản); và tuyến xuất dữ liệu cũ vẫn đánh sập cơ sở dữ liệu. Trưởng nhóm giao cho bạn ticket <strong>GW-305</strong>: <em>"Vá sạch cả chín lỗ hổng bảo vệ Chương 3 cho tới khi bộ chấm tự động đạt 10/10, chứng minh từng lớp phòng thủ (và cả ranh giới Gateway vs. Edge WAF) bằng lệnh <code>curl</code> thật, rồi lập bảng đối chiếu từng tiêu chí sang cấu hình Kong OSS <code>kong:3.9</code> DB-less (chỉ rõ điểm giới hạn của bản OSS)."</em></p>

<div class="note-ct"><strong>Bối cảnh vận hành thật đứng sau các chốt bảo vệ này:</strong> trên <code>cuongthai.com</code> (Cloudflare &rarr; Nginx &rarr; Docker Compose trên một VPS 6 GB RAM, ảnh/video đặt trên Cloudflare R2), tải nặng không giới hạn từng khiến hệ điều hành giết container vì cạn RAM (<code>Exited (137)</code>), Cloudflare tự cắt các request chờ quá ~100–125 giây bằng lỗi <code>524</code>, còn lớp chống spam hỏi AI phải siết đồng thời câu/phút, câu/ngày và câu/ngày theo IP (đếm theo câu hỏi chứ không đếm vòng gọi tool) đi kèm trần chi phí có mức mặc định an toàn kể cả khi quên đặt biến môi trường. Về lạm dụng API ngoài thực tế, <strong>sự cố nhồi mật khẩu (credential stuffing) tại 23andMe (tháng 10–12/2023)</strong> cho thấy làn sóng đăng nhập tự động từ nhiều IP nhắm vào tài khoản dùng lại mật khẩu (chưa bật 2FA) đã chiếm trực tiếp ~14.000 tài khoản và làm lộ dữ liệu hồ sơ chia sẻ của ~6,9 triệu người dùng — minh chứng vì sao giới hạn theo IP đơn lẻ không đủ mà cần thêm step-up challenge và giám sát bất thường. Còn về an toàn thay đổi cấu hình, <strong>sự cố Meta ngày 04/10/2021</strong> (theo bài phân tích chính thức trên blog kỹ thuật của Meta) xảy ra khi một lệnh bảo trì định kỳ cắt kết nối mạng xương sống trong khi công cụ kiểm tra tự động có lỗi nên không chặn được lệnh sai — bài học khiến mọi hạn mức, timeout và cầu dao Chương 3 phải nằm trong Git kèm bộ kiểm độc lập cả chiều dương lẫn chiều âm.</div>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Tầng 1 · Edge WAF &amp; Cân bằng tải</span><span class="lz-v">Tường lửa biên (Edge WAF) soi SQLi/XSS trong payload nhỏ (<code>403 WAF_BLOCKED_SQLI</code>) trước khi lưu lượng vào cổng; Load Balancer (<code>127.0.0.1:21435</code>) chia vòng tròn sang <code>gw-node-1</code> (<code>:21433</code>) và <code>gw-node-2</code> (<code>:21434</code>).</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 2 · Chặn bot, Kích thước &amp; Cầu dao tuyến</span><span class="lz-v">Chặn chuỗi <code>User-Agent</code> của máy quét (<code>403</code>), cô lập tuyến khẩn cấp bằng <code>request-termination</code> (<code>503</code> + <code>Retry-After</code>), và siết cỡ thân request theo từng route (<code>2 KB</code> login / <code>8 KB</code> in) cho cả <code>Content-Length</code> lẫn luồng <code>chunked</code> (<code>413</code>).</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 3 · Redis Lua dùng chung &amp; Chịu lỗi</span><span class="lz-v">Cả hai node chạy script Lua nguyên tử vào chung Redis 8.2.2 (<code>:21430</code>): Token Bucket cho <code>/api/docs</code>, Sliding Window + Quota ngày + Weighted Credits cho <code>/api/print/jobs</code>, kèm timeout <code>100 ms</code> + cầu dao 3 giây (fail-open <code>200</code> cho đọc tài liệu, fail-closed <code>500</code> cho in tốn tiền).</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 4 · Gia cố đăng nhập &amp; Upstream</span><span class="lz-v"><code>/api/auth/login</code> ẩn toàn bộ header <code>RateLimit-*</code>, đọc <code>X-Forwarded-For</code> từ phải sang trái qua <code>TRUSTED_PROXIES</code>, bật thử thách step-up <code>429</code> với IP lạ sau 3 lần sai trong khi vẫn cho chủ tài khoản ở IP quen nhận <code>200 OK</code>, rồi mới chuyển request sạch tới <code>catalog-node</code> và <code>auth-print-spring</code>.</span></div>
</div>

<h3>📋 Yêu cầu bài lab (10 tiêu chí phủ trọn 4 bài Chương 3)</h3>
<ol>
  <li><strong>Đoán trước khi chạy (mốc nền <code>P1</code>):</strong> đọc trước tệp <code>chay/api-gateway-3-5-lab/01-starter-ch3-protect-gateway.mjs</code>, ghi ra giấy tiêu chí nào trong <code>P1</code>–<code>P10</code> sẽ đậu/rớt, rồi mới chạy để xác nhận điểm nền <code>1/10</code>.</li>
  <li><strong>Chọn đúng thuật toán cho từng tuyến (<code>P2</code> — Bài 3.1):</strong> áp <strong>Token Bucket</strong> trên Redis (sức chứa <code>4</code>, tốc độ hồi <code>2 xu/giây</code>) cho <code>GET /api/docs</code> để bốn request bùng nổ đi qua ngay, lượt thứ năm nhận <code>429</code>, và sau ~580 ms hồi lại một xu (<code>200</code>); áp <strong>Sliding Window Counter</strong> cho <code>POST /api/print/jobs</code> để pha bắn vắt ngang mép cửa sổ <code>400 ms</code> không bao giờ vượt hạn mức Pro là <code>6</code>.</li>
  <li><strong>Đếm tập trung nguyên tử bằng Redis Lua qua 2 node gateway (<code>P3</code> — Bài 3.2):</strong> lưu chung mọi khoá giới hạn trong Redis (<code>rl:*</code> có <code>PTTL &gt; 0</code>) bằng script Lua nguyên tử để 10 request chạy qua Load Balancer chia đều sang <code>gw-node-1</code> và <code>gw-node-2</code> cho qua đúng <code>6</code> lượt và chặn đúng <code>4</code> lượt (không rò gấp đôi 2&times; như bộ đếm trong RAM).</li>
  <li><strong>Đứng vững khi Redis sập &amp; treo chậm kiểu hố đen TCP (<code>P4</code> — Bài 3.2):</strong> đặt timeout ngắn cho Redis (<code>100 ms</code>) kết hợp cầu dao ngắt mạch theo node (3 giây) để khi Redis bị treo hố đen (brownout), <code>GET /api/docs</code> mở cửa êm trong &lt; 350 ms (<code>200</code> + <code>X-RateLimit-Degraded: fail-open</code>) còn <code>POST /api/print/jobs</code> đóng cửa ngay (<code>500</code> + <code>0</code> lượt chạm backend, các lượt kế tiếp đi qua cầu dao dưới 30 ms).</li>
  <li><strong>Thi hành gói Free/Pro từ hồ sơ máy chủ &amp; không trừ oan quota ngày (<code>P5</code> — Bài 3.3):</strong> bỏ qua hoàn toàn header <code>X-Plan</code> do client tự gửi; gộp kiểm cửa sổ ngắn, hạn mức ngày và điểm trọng số trong CÙNG một script Lua nguyên tử (lấy giờ bằng <code>redis.call('TIME')</code>, TTL ngày 24 giờ = <code>86400 s</code>) để khi bị chặn burst <code>429</code> (<code>RATE_LIMIT_BURST_EXCEEDED</code>) hoặc hết credits thì bộ đếm ngày KHÔNG bị cộng thêm.</li>
  <li><strong>Trừ điểm trọng số (Weighted Credits), không trừ oan <code>dayRem</code> khi hết credits &amp; nâng gói nóng giữ nguyên số đã tiêu (<code>P6</code> — Bài 3.3):</strong> tính <code>color_bind=3</code> điểm và <code>standard=1</code> điểm trên Redis (<code>free=4</code>, <code>pro=20</code>, TTL 24 giờ = <code>86400 s</code>), trả header <code>X-Credits-Remaining</code> cùng mã <code>429 CREDIT_QUOTA_EXCEEDED</code> khi cạn mà KHÔNG làm giảm <code>X-RateLimit-Remaining-Day</code>, và khi nâng cấp nóng từ <code>free</code> sang <code>pro</code> phải giữ nguyên <code>4</code> điểm đã tiêu (trừ thêm 3 điểm cho lệnh in màu còn đúng <code>13/20</code>).</li>
  <li><strong>Trả <code>429</code> + <code>Retry-After</code> theo RFC 6585/RFC 9110, <code>RateLimit-*</code> (draft IETF), <code>X-RateLimit-*</code> (quy ước thực tế) &amp; mở CORS <code>Access-Control-Expose-Headers</code> (<code>P7</code> — Bài 3.3):</strong> trả mã <code>429</code> kèm <code>Retry-After</code> theo RFC 6585/RFC 9110, kèm bộ header <code>RateLimit-*</code> (bản nháp IETF) và <code>X-RateLimit-*-Day</code> (quy ước thực tế), và liệt kê đủ chúng trong <code>Access-Control-Expose-Headers</code> để JavaScript khác nguồn trên trình duyệt đọc được.</li>
  <li><strong>Giới hạn kích thước body theo route + cắt luồng <code>chunked</code> (<code>P8</code> — Bài 3.4):</strong> đặt trần <code>2048 B</code> cho <code>POST /api/auth/login</code> và <code>8192 B</code> cho <code>POST /api/print/jobs</code> bằng cách kiểm cả <code>Content-Length</code> lẫn bộ đếm byte trực tiếp cho <code>Transfer-Encoding: chunked</code> — chặn ngay thân đăng nhập quá cỡ bằng <code>413</code> với <code>0</code> lượt chạm backend, trong khi thân lệnh in <code>3 KB</code> vẫn qua <code>200</code>.</li>
  <li><strong>Gia cố tuyến đăng nhập chống bot &amp; nhồi tín vật mà không gây Account Lockout DoS (<code>P9</code> — Bài 3.4):</strong> chặn máy quét theo <code>User-Agent</code> (<code>sqlmap/1.7</code> &rarr; <code>403</code>), ẩn toàn bộ header <code>RateLimit-*</code>/<code>X-RateLimit-*</code> trên <code>/api/auth/login</code>, đọc <code>X-Forwarded-For</code> từ phải sang trái qua <code>TRUSTED_PROXIES</code> để vô hiệu hoá IP giả chèn bên trái, yêu cầu thử thách step-up <code>429</code> + <code>X-Step-Up-Required: true</code> (<code>0</code> lượt chạm upstream) với IP lạ sau 3 lần đoán sai, và vẫn giữ cho chủ tài khoản <code>sv_minh</code> từ IP quen <code>203.0.113.50</code> đăng nhập <code>200 OK</code>.</li>
  <li><strong>Cô lập khẩn cấp tuyến hỏng bằng <code>request-termination</code> (<code>P10</code> — Bài 3.4):</strong> ngắt ngay <code>GET /api/print/legacy-export</code> tại gateway bằng <code>503</code> + <code>Retry-After: 60</code> (<code>0</code> lượt chạm <code>catalog-node</code>) trong khi <code>GET /api/docs</code> vẫn phục vụ <code>200 OK</code>.</li>
</ol>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Chốt 1</span><span class="lz-t">Chặn bot &amp; Cầu dao tuyến</span><span class="lz-d">Chặn ngay <code>User-Agent</code> máy quét (<code>403</code>) và tuyến đang ngắt khẩn cấp (<code>503</code> + <code>Retry-After: 60</code>) dưới 1 ms, chưa cần chạm Redis hay đọc body.</span></div>
  <div class="lz-step"><span class="lz-k">Chốt 2</span><span class="lz-t">Cân cỡ body &amp; luồng chunked</span><span class="lz-d">Từ chối sớm <code>Content-Length</code> quá ngưỡng và đếm từng mẩu dữ liệu đến để cắt luồng <code>Transfer-Encoding: chunked</code> đúng <code>2 KB</code> / <code>8 KB</code> (<code>413</code>).</span></div>
  <div class="lz-step"><span class="lz-k">Chốt 3</span><span class="lz-t">Redis Lua chung &amp; Cầu dao</span><span class="lz-d">Chạy Lua nguyên tử Token Bucket / Sliding+Ngày / Weighted Credits trên Redis với timeout <code>100 ms</code> + cầu dao 3 s (fail-open đọc, fail-closed in).</span></div>
  <div class="lz-step"><span class="lz-k">Chốt 4</span><span class="lz-t">Step-Up đăng nhập &amp; Header</span><span class="lz-d">Đọc XFF phải sang trái, bật step-up <code>429</code> cho IP lạ nhưng giữ chủ tài khoản <code>200</code>, ẩn header hạn mức tuyến login và mở header API qua CORS.</span></div>
</div>

<h3>▶️ Mã khởi đầu chạy thật — đề tài mẫu “Cổng In ấn &amp; Kho tài liệu khuôn viên”</h3>
<p class="note-ct"><strong>Lưu ý về đề tài mẫu, điều kiện chạy &amp; môi trường đo:</strong> mã khởi đầu và lời giải tham khảo cố ý dùng đề tài <em>Cổng In ấn &amp; Kho tài liệu khuôn viên</em> — KHÔNG phải Cổng vào LabFlow hay bốn biến thể dự án gợi ý — để bạn luyện trọn cơ chế Chương 3 mà không có sẵn bài chép cho dự án của mình. Bộ chấm của mã khởi đầu và lời giải dùng <strong>cùng đúng số request và ngưỡng đạt</strong> (<code>9</code> lượt đánh mép ở <code>P2</code>, <code>10</code> lượt ở <code>P3</code>), nên khi bạn tự vá trực tiếp trên tệp khởi đầu sẽ chấm khớp ngay với bảng rubric. Mọi output Node.js, Redis và <code>curl</code> bên dưới đều đo thật trên máy soạn (macOS arm64, Node v22.23.3, Redis 8.2.2 — một lần chạy cục bộ; thời gian và TTL trên máy bạn sẽ lệch nhẹ). <strong>Khi tự chạy trên máy cá nhân ngoài repo</strong> (nơi không có tệp hỗ trợ <code>cong-cu/redis-tam.mjs</code>): hãy chạy <code>npm init -y &amp;&amp; npm i ioredis</code>, bật Redis cục bộ bằng <code>docker run --rm -p 127.0.0.1:6379:6379 redis:7-alpine</code>, bỏ dòng import <code>batRedisTam</code> (hoặc truyền biến môi trường), rồi chạy <code>REDIS_URL=redis://127.0.0.1:6379 node 01-starter-ch3-protect-gateway.mjs</code>.</p>

<pre><code class="language-javascript">// chay/api-gateway-3-5-lab/01-starter-ch3-protect-gateway.mjs (trích phần cốt lõi — bản đầy đủ 404 dòng nằm trong chay/api-gateway-3-5-lab/)
// LAB 3 STARTER (mốc nền 1/10): Cổng In ấn &amp; Kho tài liệu — cố tình giữ 9 lỗ hổng Chương 3 (P2..P10)
// Chạy trên máy soạn (tự bật Redis tạm) hoặc trên máy bạn:
//   REDIS_URL=redis://127.0.0.1:6379 node 01-starter-ch3-protect-gateway.mjs
import http from 'node:http';
import net from 'node:net';
import Redis from 'ioredis';
import { batRedisTam } from '../../cong-cu/redis-tam.mjs';

const PORTS = { redis: 21430, catalog: 21431, auth: 21432, gw1: 21433, gw2: 21434, lb: 21435, blackhole: 21436 };
const CONSUMERS = {
  cp_free_sv01: { id: 'sv-minh', plan: 'free', burstLimit: 2, burstWinMs: 1500, dayLimit: 4, credits: 4 },
  cp_pro_lab01: { id: 'lab-hoa', plan: 'pro', burstLimit: 6, burstWinMs: 1500, dayLimit: 50, credits: 20 },
  cp_pro_cluster: { id: 'lab-cluster', plan: 'pro', burstLimit: 6, burstWinMs: 1500, dayLimit: 50, credits: 20 },
};

function createStarterGatewayNode(nodeName, state) {
  const localFixed = new Map();       // LỖI P2/P3: Fixed Window cục bộ trong RAM từng node
  const localDay = new Map();         // LỖI P5: cộng lượt ngày TRƯỚC khi kiểm cửa sổ ngắn
  const lockedAccounts = new Set();   // LỖI P9: khoá cứng tài khoản gây Account Lockout DoS
  const loginFailCount = new Map();

  return http.createServer(async (req, res) =&gt; {
    const u = new URL(req.url, 'http://127.0.0.1');
    const baseHeaders = { 'X-Gateway-Node': nodeName };

    // P1: tuyến GET /api/docs cơ bản (đạt sẵn để mốc nền = 1/10)
    if (req.method === 'GET' &amp;&amp; u.pathname === '/api/docs') {
      // LỖI P2: không có Token Bucket, chỉ đếm cục bộ 100 lượt trong RAM
      const key = &#96;docs:&#36;{req.headers['x-api-key'] || 'anon'}&#96;;
      const used = (localFixed.get(key) || 0) + 1;
      localFixed.set(key, used);
      const up = await forwardTo(PORTS.catalog, 'GET', req.url, {}, null);
      res.writeHead(up.status, {
        ...baseHeaders, 'content-type': 'application/json',
        'RateLimit-Limit': '100', 'RateLimit-Remaining': String(Math.max(0, 100 - used)),
      });
      return res.end(up.body);
    }

    // LỖI P10: thiếu cầu dao request-termination cô lập /api/print/legacy-export
    if (req.method === 'GET' &amp;&amp; u.pathname === '/api/print/legacy-export') {
      const up = await forwardTo(PORTS.catalog, 'GET', req.url, {}, null);
      res.writeHead(up.status, { ...baseHeaders, 'content-type': 'application/json' });
      return res.end(up.body);
    }

    if (req.method === 'POST' &amp;&amp; u.pathname === '/api/print/jobs') {
      const consumer = CONSUMERS[req.headers['x-api-key'] || ''];
      if (!consumer) return sendJson(res, 401, { error: 'UNAUTHORIZED' }, baseHeaders);

      // LỖI P5: tin header X-Plan do client tự gửi lên!
      const effectivePlan = req.headers['x-plan'] || consumer.plan;
      const burstLimit = effectivePlan === 'pro' ? 6 : consumer.burstLimit;
      const dayLimit = effectivePlan === 'pro' ? 50 : consumer.dayLimit;
      const winMs = state.printWindowMs || consumer.burstWinMs;

      // LỖI P5: trừ lượt ngày TRƯỚC khi kiểm cửa sổ ngắn -&gt; trừ oan quota ngày!
      const dayUsed = (localDay.get(consumer.id) || 0) + 1;
      localDay.set(consumer.id, dayUsed);

      // LỖI P2/P3/P4: Fixed Window cục bộ — rò 2x qua 2 node, hở mép, phớt lờ Redis sập
      const winId = Math.floor(Date.now() / winMs);
      const fk = &#96;print:&#36;{consumer.id}:&#36;{winId}&#96;;
      const used = (localFixed.get(fk) || 0) + 1;
      localFixed.set(fk, used);
      if (used &gt; burstLimit) {
        // LỖI P7: thiếu Retry-After và thiếu Access-Control-Expose-Headers
        return sendJson(res, 429, { error_code: 'RATE_LIMITED' }, {
          ...baseHeaders, 'X-RateLimit-Remaining-Day': String(Math.max(0, dayLimit - dayUsed)),
        });
      }
      // LỖI P6/P8: không trừ điểm trọng số và không giới hạn cỡ body theo route
      const bodyBuf = await readBody(req);
      const up = await forwardTo(PORTS.catalog, 'POST', req.url, { 'content-type': 'application/json' }, bodyBuf);
      res.writeHead(up.status, { ...baseHeaders, 'content-type': 'application/json', 'X-RateLimit-Remaining-Day': String(Math.max(0, dayLimit - dayUsed)) });
      return res.end(up.body);
    }

    if (req.method === 'POST' &amp;&amp; u.pathname === '/api/auth/login') {
      // LỖI P8: chỉ kiểm Content-Length &gt; 10 MB nên bỏ lọt 3.5 KB và bỏ lọt chunked
      const cl = Number(req.headers['content-length'] || 0);
      if (cl &gt; 10 * 1024 * 1024) return sendJson(res, 413, { error: 'PAYLOAD_TOO_LARGE' }, baseHeaders);
      // LỖI P9: không chặn bot, lộ X-RateLimit-Remaining và khoá cứng tài khoản sau 3 lần sai (423)
      const bodyBuf = await readBody(req);
      let body = {};
      try { body = JSON.parse(bodyBuf.toString('utf8') || '{}'); } catch {}
      if (lockedAccounts.has(body.username)) {
        return sendJson(res, 423, { error: 'ACCOUNT_LOCKED_FOR_ALL' }, { ...baseHeaders, 'X-RateLimit-Remaining': '0' });
      }
      const up = await forwardTo(PORTS.auth, 'POST', req.url, { 'content-type': 'application/json' }, bodyBuf);
      if (up.status === 401 &amp;&amp; body.username) {
        const f = (loginFailCount.get(body.username) || 0) + 1;
        loginFailCount.set(body.username, f);
        if (f &gt;= 3) lockedAccounts.add(body.username);
      }
      res.writeHead(up.status, { ...baseHeaders, 'content-type': 'application/json', 'X-RateLimit-Remaining': '9' });
      return res.end(up.body);
    }
    sendJson(res, 404, { error: 'ROUTE_NOT_FOUND' }, baseHeaders);
  });
}</code></pre>

<p>Chạy nguyên bản mã khởi đầu và đọc điểm nền (đo trên máy soạn macOS arm64, Node v22.23.3, Redis 8.2.2):</p>
<pre><code class="language-bash">node chay/api-gateway-3-5-lab/01-starter-ch3-protect-gateway.mjs</code></pre>
<div class="out">[PASS] (1/1) P1 LB distributes GET /api/docs across 2 gateway nodes with basic RateLimit headers -&gt; statuses=200,200, nodes=gw-node-1+gw-node-2, limit=100
[FAIL] (0/1) P2 Token Bucket burst=4 on GET /api/docs &amp; Sliding Window blocks boundary double-burst -&gt; tb200=5/5, tb429=0, edgePassed=9/9 (limit=6)
[FAIL] (0/1) P3 Atomic Redis Lua counting across 2 gateway nodes (exact 6/10, no 2x local leakage) -&gt; allowed=10/10 (2 nodes), blocked429=0, redisRlKeys=0
[FAIL] (0/1) P4 Redis outage: fail-open 200 on /api/docs &amp; fail-closed 500 on /api/print/jobs (0 hits) -&gt; docs=200(degraded=null), print=200, printHitsAdded=1
[FAIL] (0/1) P5 Ignore spoofed X-Plan header &amp; do not burn daily quota on burst 429 -&gt; after1_dayRem=49, next4=200(dayRem=49),200(dayRem=48),200(dayRem=48),200(dayRem=47)
[FAIL] (0/1) P6 Weighted print credits (color_bind=3, standard=1) &amp; hot upgrade preserves spent credits -&gt; firstCreditsHeader=null, secondStatus=429
[FAIL] (0/1) P7 429/Retry-After (RFC 6585/9110), RateLimit-* headers &amp; CORS Access-Control-Expose-Headers -&gt; expose=null, retryAfterOn429=null
[FAIL] (0/1) P8 Per-route 2KB body limit (413) + streaming counter cuts chunked payload (0 hits) -&gt; clStatus=401, chunkedStatus=401, loginHitsAdded=2
[FAIL] (0/1) P9 Login hardening: block bot (403), hide headers, step-up unknown IP &amp; keep owner 200 -&gt; bot=401, leakedRlHeader=0, attacker4=423, owner=423
[FAIL] (0/1) P10 Emergency request-termination (503) isolates /api/print/legacy-export while /api/docs stays 200 -&gt; legacy=200, legacyHitsAdded=1, docs=200

LAB 3 STARTER SCORE: 1/10</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Ba kiểu hỏng ngầm ẩn ngay trong output khởi đầu phía trên.</strong> Thứ nhất, nhìn dòng <code>P5</code>: chỉ cần gửi kèm <code>X-Plan: pro</code> là sinh viên gói Free <code>sv-minh</code> nhảy ngay lên <code>dayRem=49</code>, và tệ hơn nữa, cộng bộ đếm ngày <em>trước</em> khi kiểm cửa sổ ngắn khiến mọi request bị chặn bùng nổ <code>429</code> vẫn đốt sạch hạn mức ngày. Thứ hai, ở <code>P4</code>, bật <code>fault_tolerant: true</code> mà quên siết timeout Redis (<code>100 ms</code>) cùng cầu dao ngắt mạch khiến pha Redis treo chậm (brownout) gom hàng nghìn request treo lơ lửng rồi va thẳng vào ngưỡng cắt <code>524</code> (~100–125 giây) của Cloudflare. Thứ ba, ở <code>P9</code>, khoá cứng tài khoản <code>sv_minh</code> bằng mã <code>423</code> sau ba lần đoán sai lại trao cho kẻ tấn công vũ khí <strong>Account Lockout DoS</strong> miễn phí để khoá sạch tài khoản sinh viên thật.</p></div>

<h3>💡 Gợi ý theo 3 bậc (tự làm trước rồi mới đọc)</h3>
<p>Hãy chép <code>01-starter-ch3-protect-gateway.mjs</code> sang tệp làm việc và tự vá trước. Kẹt hướng đi mới xem Bậc 1, cần cấu trúc kỹ thuật mới xem Bậc 2, và chỉ mở Bậc 3 khi vướng một tiêu chí cụ thể.</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Bậc 1 — Hướng nghĩ &amp; thứ tự chốt chặn</div><div class="lz-nsub">Đặt chốt rẻ nhất chạy trước khi chạm Redis hay upstream: (1) regex chặn bot &amp; tập tuyến <code>request-termination</code>, (2) đếm cỡ thân request theo luồng byte, (3) script Lua nguyên tử trên Redis cho burst + ngày + credits, (4) đọc XFF phải sang trái và step-up cho tuyến đăng nhập. Tuyệt đối không đọc <code>req.headers['x-plan']</code> — tra thẳng <code>PLANS[consumer.plan]</code> từ API key của Consumer.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Bậc 2 — Cấu trúc chính xác của 2 script Lua dùng <code>TIME</code> &amp; bộ đếm luồng chunked</div><div class="lz-nsub">Viết <strong>hai</strong> script Lua nguyên tử lấy giờ bằng <code>redis.call('TIME')</code> (Redis làm đồng hồ duy nhất cho cả hai node gateway, tránh lệch đồng hồ): (a) Token Bucket lưu <code>tokens</code> và <code>ts</code> trong hash kèm hồi xu lười + <code>PEXPIRE</code>; (b) <strong>một script gộp</strong> Sliding Window Counter + Daily Quota + Weighted Credits (TTL ngày 24 giờ = <code>86400 s</code>) kiểm đủ CẢ BA ngưỡng (<code>estBurst + 1 &gt; burstLimit</code>, <code>dayUsed + 1 &gt; dayLimit</code> VÀ <code>spent + creditCost &gt; maxCredits</code>) TRƯỚC khi ghi bất kỳ khoá nào — nhờ đó cả <code>429</code> burst lẫn <code>429 CREDIT_QUOTA_EXCEEDED</code> đều không trừ oan quota ngày, và khi nâng gói nóng tăng <code>maxCredits</code> từ <code>4</code> lên <code>20</code> thì <code>4</code> điểm đã tiêu tự động được giữ nguyên. Với <code>chunked</code>, cộng dồn <code>total += chunk.length</code> trong <code>req.on('data')</code> và trả <code>{ tooLarge: true }</code> ngay khi vượt <code>maxBytes</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Bậc 3 — Cầu dao brownout, mở header CORS &amp; đọc XFF phải sang trái</div><div class="lz-nsub">Bọc lệnh Redis bằng hàm trợ giúp đặt <code>commandTimeout: 100</code> và <code>breakerOpenUntil = Date.now() + 3000</code>: gặp lỗi, <code>GET /api/docs</code> gắn <code>X-RateLimit-Degraded: fail-open</code> rồi chuyển tiếp (<code>200</code>), còn <code>POST /api/print/jobs</code> trả ngay <code>500</code> không chạm <code>catalog-node</code>. Gắn <code>Access-Control-Expose-Headers</code> liệt kê <code>RateLimit-*</code>, <code>X-RateLimit-*</code>, <code>X-Credits-Remaining</code> và <code>Retry-After</code> trên tuyến API, nhưng bỏ sạch mọi header <code>RateLimit-*</code> trên <code>/api/auth/login</code>. Duyệt <code>X-Forwarded-For</code> từ phải sang trái bỏ qua các địa chỉ nằm trong <code>TRUSTED_PROXIES</code>, và chỉ bật <code>429</code> + <code>X-Step-Up-Required: true</code> khi <code>fails &gt;= 3</code> ĐỒNG THỜI IP giải ra không nằm trong <code>KNOWN_USER_IPS[username]</code>.</div></div></div>
</div>

<h3>📏 Bảng chấm điểm — Rubric (tổng 10 điểm, đạt từ 7/10)</h3>
<table>
  <thead>
    <tr><th>Mã</th><th>Tiêu chí kiểm định</th><th>Bài</th><th>Điểm</th><th>Bằng chứng đạt</th></tr>
  </thead>
  <tbody>
    <tr><td><code>P1</code></td><td>Load Balancer chia <code>GET /api/docs</code> qua 2 node gateway kèm header <code>RateLimit-*</code></td><td>3.1–3.2</td><td>1</td><td>Thấy đủ cả <code>gw-node-1</code> và <code>gw-node-2</code>, trả <code>200 OK</code></td></tr>
    <tr><td><code>P2</code></td><td>Token Bucket burst=4 + hồi xu trên <code>/api/docs</code> &amp; Sliding Window chặn đánh mép 2&times;</td><td>3.1</td><td>1</td><td><code>[200,200,200,200,429]</code>, hồi xu <code>200</code>, đánh mép &le; <code>6</code></td></tr>
    <tr><td><code>P3</code></td><td>Đếm tập trung nguyên tử Redis Lua qua 2 node (không rò gấp đôi 2&times;)</td><td>3.2</td><td>1</td><td>Đúng <code>6/10</code> qua, <code>4</code> lượt <code>429</code>, <code>PTTL &gt; 0</code></td></tr>
    <tr><td><code>P4</code></td><td>Redis treo chậm/sập: fail-open trên <code>/api/docs</code>, fail-closed trên <code>/api/print/jobs</code></td><td>3.2</td><td>1</td><td>Docs <code>200</code> (&lt; 350 ms), print <code>500/500</code> (cầu dao &lt; 30 ms, 0 hit)</td></tr>
    <tr><td><code>P5</code></td><td>Bỏ qua <code>X-Plan: pro</code> giả &amp; giữ nguyên quota ngày khi bị chặn burst <code>429</code></td><td>3.3</td><td>1</td><td>Free bị burst <code>429</code> ở lượt #3 trong khi <code>dayRem</code> vẫn <code>2/4</code></td></tr>
    <tr><td><code>P6</code></td><td>Weighted credits (<code>color_bind=3</code>, <code>standard=1</code>), không trừ oan <code>dayRem</code> khi hết credits &amp; nâng gói nóng giữ số đã dùng</td><td>3.3</td><td>1</td><td><code>1 &rarr; 0 &rarr; 429</code> (<code>dayRem</code> giữ nguyên <code>2/4</code>), nâng lên Pro rồi in màu &rarr; còn <code>13/20</code></td></tr>
    <tr><td><code>P7</code></td><td><code>429</code> + <code>Retry-After</code> theo RFC 6585/RFC 9110; <code>RateLimit-*</code> (draft IETF), <code>X-RateLimit-*</code> (quy ước thực tế) &amp; CORS expose</td><td>3.3</td><td>1</td><td>Có đủ header trên <code>429</code> và được khai báo trong <code>Access-Control-Expose-Headers</code></td></tr>
    <tr><td><code>P8</code></td><td>Giới hạn cỡ body theo route (<code>2 KB</code> login, <code>8 KB</code> in) + cắt luồng <code>chunked</code></td><td>3.4</td><td>1</td><td>Login CL &amp; chunked &rarr; <code>413</code> (0 hit); lệnh in 3 KB &rarr; <code>200</code></td></tr>
    <tr><td><code>P9</code></td><td>Chặn bot <code>403</code>, ẩn header login, XFF phải sang trái step-up &amp; chủ tài khoản <code>200</code></td><td>3.4</td><td>1</td><td><code>sqlmap</code> <code>403</code>, không lộ header, kẻ xấu <code>429</code>, chủ <code>200</code></td></tr>
    <tr><td><code>P10</code></td><td>Cầu dao khẩn cấp <code>request-termination</code> (<code>503</code>) cô lập <code>/api/print/legacy-export</code></td><td>3.4</td><td>1</td><td>Tuyến cũ <code>503</code> + <code>Retry-After: 60</code> (0 hit), <code>/api/docs</code> vẫn <code>200</code></td></tr>
  </tbody>
</table>

<h3>🔍 Kiểm định Red-Team bằng <code>curl</code> thật &amp; đối chứng ranh giới Edge WAF</h3>
<p>Đậu bộ kiểm tự động mới là bước một; soi từng dòng header HTTP thật trên đường dây, kiểm khoá đếm dùng chung trong Redis 8.2.2 và đối chứng trực diện ranh giới giữa API Gateway đơn độc với Edge WAF mới là cách bàn giao ticket an toàn. Chạy <code>03-redteam-curl-verification.mjs</code> trên gateway lời giải (đo trên máy soạn macOS arm64, Node v22.23.3, Redis 8.2.2):</p>
<pre><code class="language-bash">node chay/api-gateway-3-5-lab/03-redteam-curl-verification.mjs</code></pre>
<div class="out">=== 1. Free consumer spoofs X-Plan: pro -&gt; 3rd burst call gets 429 (dayRem stays 2, Retry-After + CORS Expose) ===
HTTP/1.1 429 Too Many Requests
content-type: application/json
x-gateway-node: gw-node-1
access-control-expose-headers: RateLimit-Limit, RateLimit-Remaining, RateLimit-Reset, X-RateLimit-Limit-Day, X-RateLimit-Remaining-Day, X-Credits-Remaining, Retry-After
ratelimit-limit: 2
ratelimit-remaining: 0
ratelimit-reset: 1
x-ratelimit-limit-day: 4
x-ratelimit-remaining-day: 2
x-credits-remaining: 2
retry-after: 1

{"error_code":"RATE_LIMIT_BURST_EXCEEDED","plan":"free"}

=== 2. Shared Redis 8.2.2 rate-limit keys across gw-node-1 &amp; gw-node-2 ===
rl:credits:print:sv-minh (string) = 2 (pttl=86399965ms)
rl:day:print:sv-minh (string) = 2 (pttl=86399965ms)
rl:sw:print:sv-minh (hash) = {"win":"899197357","curr":"2","prev":"0"} (pttl=3985ms)

=== 3. Oversized 3.5KB JSON to /api/auth/login -&gt; 413 Payload Too Large (per-route 2KB cap) ===
HTTP/1.1 413 Payload Too Large
content-type: application/json
x-gateway-node: gw-node-2

{"error":"PAYLOAD_TOO_LARGE","limitBytes":2048}

=== 4. Scanner User-Agent (sqlmap/1.7) -&gt; 403 BOT_DETECTED ===
HTTP/1.1 403 Forbidden
content-type: application/json
x-gateway-node: gw-node-1

{"error":"BOT_DETECTED"}

=== 5. 4th unknown IP with left-spoofed XFF -&gt; 429 STEP_UP_CHALLENGE_REQUIRED (no RateLimit-* leak) ===
HTTP/1.1 429 Too Many Requests
content-type: application/json
x-gateway-node: gw-node-1
x-step-up-required: true
retry-after: 60

{"error_code":"STEP_UP_CHALLENGE_REQUIRED"}

=== 6. Legit owner sv_minh from known IP 203.0.113.50 -&gt; still 200 OK (no Account Lockout DoS) ===
HTTP/1.1 200 OK
x-gateway-node: gw-node-2
content-type: application/json

{"service":"auth-print-spring","user":"sv_minh","token":"jwt-ok"}

=== 7. Emergency request-termination on /api/print/legacy-export -&gt; 503 Service Unavailable ===
HTTP/1.1 503 Service Unavailable
content-type: application/json
x-gateway-node: gw-node-1
retry-after: 60
access-control-expose-headers: Retry-After

{"error":"ROUTE_TERMINATED_FOR_MAINTENANCE"}

=== 8a. Tiny SQLi payload through Gateway ONLY -&gt; leaks to backend (200 OK!) ===
HTTP/1.1 200 OK
x-gateway-node: gw-node-2
content-type: application/json

{"service":"catalog-node","query":"1' OR 1=1--","note":"reached-backend-through-gateway-only"}

=== 8b. Same tiny SQLi payload through simulated Edge WAF (regex demo) + Gateway -&gt; blocked 403 (0 backend hits) ===
HTTP/1.1 403 Forbidden
content-type: application/json

{"layer":"simulated-edge-waf","error":"WAF_BLOCKED_SQLI","demoRule":"OWASP-CRS-942100-sim"}

SQLi backend hit delta: gatewayOnly=1, edgeWafPlusGateway=0</div>

<p>Hãy nhìn thật kỹ hai mũi kiểm <strong>8a</strong> và <strong>8b</strong>: dù API Gateway đã được gia cố đạt 10/10, một payload SQL injection nhỏ xíu dài 11 byte (<code>1' OR 1=1--</code>; cả chuỗi truy vấn <code>q=1' OR 1=1--</code> chỉ dài 13 byte) vẫn nằm gọn dưới mọi ngưỡng tốc độ, cỡ body và bộ lọc bot — nên nó đi thẳng qua gateway tới tận <code>catalog-node</code> (<code>gatewayOnly=1</code>). Chỉ khi đặt thêm lớp Edge WAF đứng trước, mũi tấn công mới bị chặn ngay ở biên bằng <code>403 WAF_BLOCKED_SQLI</code> (<code>edgeWafPlusGateway=0</code>), và câu lệnh SQL tham số hoá (parameterized query) bên trong <code>catalog-node</code> vẫn là tuyến phòng thủ cuối cùng bắt buộc. Lưu ý mũi <strong>8b</strong> dùng <strong>WAF giả lập bằng regex</strong> (một <code>http.createServer</code> nội bộ trong <code>03-redteam-curl-verification.mjs</code>) chỉ để minh hoạ ranh giới giữa các tầng; ngoài thực tế bạn dùng WAF thật như <strong>Cloudflare WAF, AWS WAF hoặc ModSecurity + OWASP CRS</strong>. API Gateway bảo vệ <em>lưu lượng, hạn mức và hợp đồng API</em>; nó không bao giờ thay được WAF hay mã backend an toàn.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Bật <code>request-size-limiting</code> và <code>bot-detection</code> ở Kong rồi tưởng mình đã có WAF.</strong> Bộ giới hạn lượt gọi và cỡ thân request không hề phân tích cú pháp SQL, mã độc XSS hay lỗi <strong>BOLA</strong> (Broken Object Level Authorization — tức lỗ hổng cho phép người A sửa ID để đọc/sửa dữ liệu của người B) giấu trong một gói JSON 200 byte hợp lệ. Phòng thủ nhiều lớp (Defense in Depth) luôn cần đủ bốn tầng tách bạch: Edge DDoS/WAF (Cloudflare/AWS WAF/ModSecurity+CRS) &rarr; API Gateway (Kong) &rarr; Truy vấn tham số hoá &amp; kiểm quyền sở hữu BOLA trong Node.js/Spring Boot &rarr; Quyền tối thiểu ở cơ sở dữ liệu.</p></div>

<h3>✅ Lời giải tham khảo (làm xong mới đọc)</h3>
<p>Dưới đây là hai script Lua nguyên tử (cả hai đều lấy giờ từ đồng hồ duy nhất của Redis qua <code>redis.call('TIME')</code> thay vì <code>Date.now()</code> của từng node gateway để tránh lệch đồng hồ làm sai cửa sổ trượt và tốc độ hồi xu — dĩ nhiên vẫn nên đồng bộ NTP chuẩn trên các node), bộ đọc body giới hạn cả luồng <code>chunked</code> và hàm phân giải <code>X-Forwarded-For</code> từ phải sang trái trích từ <code>chay/api-gateway-3-5-lab/02-reference-ch3-protect-gateway.mjs</code>, tiếp theo là output chạy thật đạt <code>10/10</code> và bảng đối chiếu khả năng Kong OSS <code>kong:3.9</code> DB-less.</p>

<pre><code class="language-javascript">// chay/api-gateway-3-5-lab/02-reference-ch3-protect-gateway.mjs (các khối bảo vệ trọng tâm — tệp đầy đủ nằm trong chay/api-gateway-3-5-lab/)
const DAY_TTL_SEC = 86400; // 24 giờ trượt từ lần gọi đầu (demo); Kong day là cửa sổ cố định theo ngày lịch, reset 00:00 UTC (muốn khớp thật thì đặt EXPIREAT vào cuối ngày)

// Lua 1: Token Bucket nguyên tử trên Redis (hồi xu lười, lấy giờ bằng redis.call('TIME') tránh lệch đồng hồ giữa các node)
const LUA_TOKEN_BUCKET = &#96;
local key = KEYS[1]
local cap = tonumber(ARGV[1])
local rate = tonumber(ARGV[2])
local ttlMs = tonumber(ARGV[3])
local t = redis.call('TIME')
local nowMs = tonumber(t[1]) * 1000 + math.floor(tonumber(t[2]) / 1000)
local d = redis.call('HMGET', key, 'tokens', 'ts')
local tokens = tonumber(d[1])
local ts = tonumber(d[2])
if not tokens then tokens = cap; ts = nowMs end
local elapsed = math.max(0, (nowMs - ts) / 1000.0)
tokens = math.min(cap, tokens + elapsed * rate)
local allowed = 0
local retrySec = 0
if tokens &gt;= 1.0 then
  tokens = tokens - 1.0
  allowed = 1
else
  retrySec = math.ceil((1.0 - tokens) / rate)
end
redis.call('HMSET', key, 'tokens', string.format('%.4f', tokens), 'ts', nowMs)
redis.call('PEXPIRE', key, ttlMs)
return { allowed, math.floor(tokens), retrySec }
&#96;;

// Lua 2: Gộp Sliding Window + Daily Quota + Weighted Credits trong MỘT script Lua nguyên tử
// Dùng redis.call('TIME') làm nguồn giờ duy nhất; kiểm CẢ BA ngưỡng TRƯỚC khi ghi để 429 KHÔNG bao giờ trừ oan dayRem!
const LUA_SLIDING_DAILY_CREDITS = &#96;
local swKey, dayKey, creditKey = KEYS[1], KEYS[2], KEYS[3]
local burstLimit, winMs, dayLimit = tonumber(ARGV[1]), tonumber(ARGV[2]), tonumber(ARGV[3])
local creditCost, maxCredits, dayTtlSec = tonumber(ARGV[4]), tonumber(ARGV[5]), tonumber(ARGV[6])

local t = redis.call('TIME')
local nowMs = tonumber(t[1]) * 1000 + math.floor(tonumber(t[2]) / 1000)
local winId = math.floor(nowMs / winMs)
local elapsedInWin = nowMs % winMs

local sw = redis.call('HMGET', swKey, 'win', 'curr', 'prev')
local storedWin, storedCurr, storedPrev = tonumber(sw[1]), tonumber(sw[2] or '0'), tonumber(sw[3] or '0')
local prevCount, currCount = 0, 0
if storedWin == winId then prevCount, currCount = storedPrev, storedCurr
elseif storedWin == winId - 1 then prevCount, currCount = storedCurr, 0 end

local prevWeight = (winMs - elapsedInWin) / winMs
local estBurst = prevCount * prevWeight + currCount
local dayUsed = tonumber(redis.call('GET', dayKey) or '0')
local spent = tonumber(redis.call('GET', creditKey) or '0')
local burstReset = math.max(1, math.ceil((winMs - elapsedInWin) / 1000.0))
local dayTtl = redis.call('TTL', dayKey); if dayTtl &lt; 1 then dayTtl = dayTtlSec end
local crTtl = redis.call('TTL', creditKey); if crTtl &lt; 1 then crTtl = dayTtlSec end

if estBurst + 1 &gt; burstLimit then
  return { 0, 'BURST', math.max(0, math.floor(burstLimit - estBurst)), burstReset, math.max(0, dayLimit - dayUsed), dayTtl, math.max(0, maxCredits - spent) }
end
if dayUsed + 1 &gt; dayLimit then
  return { 0, 'DAILY', 0, dayTtl, 0, dayTtl, math.max(0, maxCredits - spent) }
end
if spent + creditCost &gt; maxCredits then
  return { 0, 'CREDITS', math.max(0, math.floor(burstLimit - estBurst)), crTtl, math.max(0, dayLimit - dayUsed), dayTtl, math.max(0, maxCredits - spent) }
end

local newCurr = currCount + 1
redis.call('HMSET', swKey, 'win', winId, 'curr', newCurr, 'prev', prevCount)
redis.call('PEXPIRE', swKey, winMs * 2)
local newDay = redis.call('INCR', dayKey)
if newDay == 1 then redis.call('EXPIRE', dayKey, dayTtlSec) end
local nextSpent = redis.call('INCRBY', creditKey, creditCost)
if nextSpent == creditCost then redis.call('EXPIRE', creditKey, dayTtlSec) end

local burstRem = math.max(0, math.floor(burstLimit - (prevCount * prevWeight + newCurr)))
local dayRem = math.max(0, dayLimit - newDay)
local creditsRem = math.max(0, maxCredits - nextSpent)
dayTtl = redis.call('TTL', dayKey); if dayTtl &lt; 1 then dayTtl = dayTtlSec end
return { 1, 'OK', burstRem, burstReset, dayRem, dayTtl, creditsRem }
&#96;;

// Đọc body có trần cứng (cắt cả Content-Length lẫn luồng Transfer-Encoding: chunked)
function readBodyWithLimit(req, maxBytes) {
  return new Promise((resolve) =&gt; {
    const cl = req.headers['content-length'];
    if (cl !== undefined &amp;&amp; Number(cl) &gt; maxBytes) return resolve({ tooLarge: true, bytes: Number(cl) });
    const chunks = [];
    let total = 0;
    let done = false;
    req.on('data', (c) =&gt; {
      if (done) return;
      total += c.length;
      if (total &gt; maxBytes) { done = true; resolve({ tooLarge: true, bytes: total }); return; }
      chunks.push(c);
    });
    req.on('end', () =&gt; { if (!done) { done = true; resolve({ tooLarge: false, buf: Buffer.concat(chunks) }); } });
    req.on('error', () =&gt; { if (!done) { done = true; resolve({ tooLarge: true, bytes: total }); } });
  });
}

// Đọc X-Forwarded-For từ phải sang trái qua danh sách TRUSTED_PROXIES
function resolveClientIp(req) {
  const peer = (req.socket.remoteAddress || '').replace(/^::ffff:/, '');
  if (!TRUSTED_PROXIES.has(peer)) return peer;
  const xff = String(req.headers['x-forwarded-for'] || '');
  if (!xff) return peer;
  const hops = xff.split(',').map((s) =&gt; s.trim()).filter(Boolean);
  for (let i = hops.length - 1; i &gt;= 0; i--) {
    if (!TRUSTED_PROXIES.has(hops[i])) return hops[i];
  }
  return hops[0] || peer;
}</code></pre>

<p><strong>Cách đọc <code>X-Forwarded-For</code> từ phải sang trái (và ý nghĩa của <code>KONG_TRUSTED_IPS</code> + <code>KONG_REAL_IP_RECURSIVE</code> trên Kong):</strong> kẻ xấu có thể tự chèn bất kỳ IP giả nào ở đầu bên trái của <code>X-Forwarded-For</code>, còn Load Balancer tin cậy của bạn luôn nối thêm IP kết nối thật vào cuối bên phải. Khi cấu hình <code>KONG_TRUSTED_IPS</code> (danh sách IP proxy/LB được tin), <code>KONG_REAL_IP_HEADER: X-Forwarded-For</code> (tên header chứa chuỗi IP) và <code>KONG_REAL_IP_RECURSIVE: "on"</code> (bảo Kong lùi dần từ phải sang trái, bỏ qua mọi IP nằm trong danh sách tin cậy và dừng lại ở IP lạ đầu tiên), IP giả ở bên trái bị vô hiệu hoá hoàn toàn:</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Header đến cổng</span><span class="lz-t"><code>X-Forwarded-For: 203.0.113.50, 198.51.100.14, 10.90.0.10</code></span><span class="lz-d">Bên trái cùng <code>203.0.113.50</code> là IP giả kẻ xấu tự chèn; <code>198.51.100.14</code> là IP thật của kẻ xấu; <code>10.90.0.10</code> là LB tin cậy.</span></div>
  <div class="lz-step"><span class="lz-k">Lùi phải &rarr; trái</span><span class="lz-t">Kiểm <code>10.90.0.10</code></span><span class="lz-d">Có trong <code>TRUSTED_PROXIES</code> / <code>KONG_TRUSTED_IPS</code> &rarr; bỏ qua và tiếp tục lùi sang trái (nhờ <code>KONG_REAL_IP_RECURSIVE="on"</code>).</span></div>
  <div class="lz-step"><span class="lz-k">IP lạ đầu tiên</span><span class="lz-t">Dừng tại <code>198.51.100.14</code></span><span class="lz-d">Không nằm trong <code>TRUSTED_PROXIES</code> &rarr; đây chính là IP khách thật. Địa chỉ giả <code>203.0.113.50</code> ở ngoài cùng bên trái không bao giờ được tin.</span></div>
</div>

<p>Chạy bản lời giải tham khảo và xác nhận đủ 10/10 tiêu chí (đo trên máy soạn macOS arm64, Node v22.23.3, Redis 8.2.2):</p>
<pre><code class="language-bash">node chay/api-gateway-3-5-lab/02-reference-ch3-protect-gateway.mjs</code></pre>
<div class="out">[PASS] (1/1) P1 LB distributes GET /api/docs across 2 gateway nodes with basic RateLimit headers -&gt; statuses=200,200, nodes=gw-node-1+gw-node-2, limit=4
[PASS] (1/1) P2 Token Bucket burst=4 + refill on GET /api/docs &amp; Sliding Window blocks boundary double-burst -&gt; tb=[200,200,200,200,429], after580ms=200, edgePassed=6/9 (limit=6)
[PASS] (1/1) P3 Atomic Redis Lua counting across 2 gateway nodes (exact 6/10, no 2x leakage) -&gt; allowed=6/10, blocked429=4, keyPttlMs=3995
[PASS] (1/1) P5 Ignore spoofed X-Plan header &amp; preserve daily quota on burst 429 -&gt; statuses=200,200,429, err=RATE_LIMIT_BURST_EXCEEDED, dayRemAfter429=2/4
[PASS] (1/1) P6 Weighted credits (color_bind=3, standard=1), no dayRem burn on credit 429 &amp; hot upgrade -&gt; remAfterColor=1, remAfterStd=0, 3rd=429(CREDIT_QUOTA_EXCEEDED,dayRemUnchanged=2/4), afterProColorRem=13/20
[PASS] (1/1) P7 429/Retry-After (RFC 6585/9110), RateLimit-*/X-RateLimit-* &amp; CORS Expose -&gt; rl=0/2, retryAfter=2s, exposeOk=true
[PASS] (1/1) P8 Per-route body limits (2KB login, 8KB print) + streaming counter cuts chunked (0 hits) -&gt; loginCL=413, loginChunked=413, loginHitsAdded=0, print3KB=200
[PASS] (1/1) P9 Login hardening: block bot (403), hide headers, right-to-left XFF step-up &amp; owner 200 -&gt; bot=403, leakedRl=null, spoofedAttacker4=429(stepUp=true,hits=0), owner=200
[PASS] (1/1) P10 Emergency request-termination (503) isolates /api/print/legacy-export while /api/docs stays 200 -&gt; legacy=503(Retry-After=60s), legacyHitsAdded=0, docs=200
[PASS] (1/1) P4 Redis brownout/outage: fail-open 200 (&lt;350ms) on /api/docs &amp; fail-closed 500 on /api/print/jobs -&gt; docs=200(degraded=fail-open,103ms), print=500/500(breaker=1ms), printHitsAdded=0

LAB 3 REFERENCE SCORE: 10/10</div>

<p><strong>Đối chiếu P1–P10 sang Kong OSS <code>kong:3.9</code> DB-less (ranh giới cái OSS làm được vs. không làm được):</strong> KHÔNG coi tệp <code>kong.yml</code> bên dưới là "tương đương 1–1" với gateway Node.js ở trên. Một số tiêu chí có sẵn plugin OSS, số khác cần viết thêm <code>pre-function</code> / plugin Lua tự viết hoặc thuộc bản trả phí (<code>rate-limiting-advanced</code>). Bảng dưới đây phân định rõ từng tiêu chí:</p>
<table>
  <thead>
    <tr><th>Mã</th><th>Khả năng trên Kong OSS <code>kong:3.9</code></th><th>Cách ánh xạ &amp; khoảng cách cần biết</th></tr>
  </thead>
  <tbody>
    <tr><td><code>P1</code></td><td>Plugin OSS làm được</td><td>Hai node <code>kong:3.9</code> DB-less sau Load Balancer + <code>rate-limiting</code> trả header <code>RateLimit-*</code>.</td></tr>
    <tr><td><code>P2</code></td><td>Chỉ một phần — cần bản trả phí hoặc Lua tự viết</td><td><code>rate-limiting</code> bản OSS chỉ dùng <strong>cửa sổ cố định (Fixed Window)</strong> — <code>second: 4</code> KHÔNG phải Token Bucket burst 4 + hồi 2/giây và cũng KHÔNG phải Sliding Window Counter. Muốn Sliding Window thật cần plugin trả phí <code>rate-limiting-advanced</code> hoặc <code>pre-function</code> / plugin Lua tự viết gọi Redis Lua.</td></tr>
    <tr><td><code>P3</code></td><td>Plugin OSS làm được</td><td><code>rate-limiting</code> đặt <code>policy: redis</code> chia sẻ bộ đếm giữa nhiều node Kong.</td></tr>
    <tr><td><code>P4</code></td><td>Chỉ một phần — cần Lua tự viết cho cầu dao 3 s</td><td>Bản OSS hỗ trợ <code>fault_tolerant: true/false</code> và <code>redis.timeout: 200</code> cho từng route, nhưng <strong>không có cầu dao ngắt mạch 3 giây</strong> — khi Redis treo, mỗi request vẫn phải chờ tối đa <code>redis.timeout</code>. Muốn có cầu dao phải dùng plugin Lua / <code>pre-function</code> tự viết hoặc proxy Redis.</td></tr>
    <tr><td><code>P5</code></td><td>Plugin OSS làm được</td><td><code>key-auth</code> gắn khoá API với Consumer trên máy chủ (bỏ qua <code>X-Plan</code>), và <code>rate-limiting</code> kiểm các cửa sổ trước khi cộng.</td></tr>
    <tr><td><code>P6</code></td><td>Plugin OSS làm được (cần upstream phối hợp)</td><td><code>response-ratelimiting</code> trừ điểm <code>print_credits</code>, <strong>với điều kiện</strong> upstream <code>catalog-node</code> phải tự phát header <code>X-Kong-Limit: print_credits=3</code> (hoặc <code>=1</code>) trong phản hồi. Vì plugin trừ <em>sau khi</em> upstream đã chạy xong, muốn chặn sớm trước khi gọi upstream cần Lua tự viết.</td></tr>
    <tr><td><code>P7</code></td><td>Plugin OSS làm được</td><td><code>rate-limiting</code> trả <code>429</code> + <code>Retry-After</code> (RFC 6585/9110), <code>RateLimit-*</code> (draft IETF) và <code>X-RateLimit-*</code> (quy ước thực tế); plugin <code>cors</code> mở chúng qua <code>exposed_headers</code>.</td></tr>
    <tr><td><code>P8</code></td><td>Plugin OSS làm được</td><td><code>request-size-limiting</code> với <code>require_content_length: false</code> siết cỡ body theo từng route cho cả <code>Content-Length</code> lẫn luồng <code>chunked</code>.</td></tr>
    <tr><td><code>P9</code></td><td>Chỉ một phần — cần Lua tự viết / IdP cho step-up</td><td>Bản OSS có sẵn <code>bot-detection</code>, <code>hide_client_headers: true</code>, đọc XFF phải sang trái qua <code>KONG_TRUSTED_IPS</code> + <code>KONG_REAL_IP_RECURSIVE</code>, và giới hạn IP cơ bản (<code>minute: 10, limit_by: ip</code>). Cơ chế <strong>step-up</strong> theo IP lạ của từng tài khoản (<code>429 X-Step-Up-Required</code>) KHÔNG có sẵn trong OSS <code>rate-limiting</code> mà cần <code>pre-function</code> / plugin Lua tự viết hoặc logic trong dịch vụ đăng nhập/IdP.</td></tr>
    <tr><td><code>P10</code></td><td>Plugin OSS làm được</td><td><code>request-termination</code> cô lập ngay <code>/api/print/legacy-export</code> bằng mã <code>503</code> tại cổng.</td></tr>
  </tbody>
</table>

<p>Bộ <code>docker-compose.yml</code> + <code>kong.yml</code> cho Kong OSS <code>kong:3.9</code> DB-less bên dưới đã bổ sung sẵn hai service upstream giả lập gọn nhẹ bằng <code>node:22-alpine</code> (<code>catalog-node</code> tự phát header <code>X-Kong-Limit: print_credits=3</code> hoặc <code>=1</code>, và <code>auth-print-spring</code>) để mọi route phân giải được khi bạn tự chạy trên máy (không chạy trên máy soạn vì không cài Docker/Kong). Lưu ý hai chi tiết quan trọng: (1) từ Kong 3.6 trở đi (gồm <code>kong:3.9</code>), <code>rate-limiting</code> và <code>response-ratelimiting</code> dùng khối lồng <code>redis: { host, port, timeout }</code> — các trường phẳng cũ <code>redis_host</code>/<code>redis_port</code>/<code>redis_timeout</code> là dạng rút gọn đã deprecated, dễ sinh cảnh báo khi validate; (2) Redis dùng <code>--maxmemory-policy volatile-ttl</code> (không dùng <code>allkeys-lru</code>) để khi áp lực RAM xảy ra thì ưu tiên đẩy các khoá burst sắp hết hạn trước thay vì âm thầm xoá bộ đếm ngày/credits đang sống (hoặc dùng <code>noeviction</code> kèm cảnh báo RAM cho kho tính tiền chặt).</p>

<pre><code class="language-yaml"># docker-compose.yml — 2 node Kong 3.9 OSS DB-less + Redis 7 + 2 upstream giả lập (không chạy trên máy soạn — cần Docker)
services:
  redis:
    image: redis:7-alpine
    # Dùng volatile-ttl (mọi khoá rl:* đều có TTL) hoặc noeviction + cảnh báo RAM — KHÔNG dùng allkeys-lru cho bộ đếm quota/tính tiền
    command: ["redis-server", "--maxmemory", "256mb", "--maxmemory-policy", "volatile-ttl", "--save", ""]
    networks: [print-internal]

  catalog-node:
    image: node:22-alpine
    command:
      - node
      - -e
      - "const http=require('node:http');http.createServer((req,res)=&gt;{let b='';req.on('data',c=&gt;b+=c);req.on('end',()=&gt;{const cost=b.includes('color_bind')?3:1;res.writeHead(200,{'content-type':'application/json','X-Kong-Limit':'print_credits='+cost});res.end(JSON.stringify({service:'catalog-node',path:req.url,cost}));});}).listen(3001,'0.0.0.0');"
    networks: [print-internal]

  auth-print-spring:
    image: node:22-alpine
    command:
      - node
      - -e
      - "const http=require('node:http');http.createServer((req,res)=&gt;{let b='';req.on('data',c=&gt;b+=c);req.on('end',()=&gt;{const ok=b.includes('PrintLab#2026');res.writeHead(ok?200:401,{'content-type':'application/json'});res.end(JSON.stringify({service:'auth-print-spring',ok}));});}).listen(8081,'0.0.0.0');"
    networks: [print-internal]

  kong-1:
    image: kong:3.9
    environment:
      KONG_DATABASE: "off"
      KONG_DECLARATIVE_CONFIG: /etc/kong/kong.yml
      KONG_PROXY_LISTEN: 0.0.0.0:8000
      KONG_ADMIN_LISTEN: 127.0.0.1:8001
      KONG_TRUSTED_IPS: "10.90.0.10"
      KONG_REAL_IP_HEADER: X-Forwarded-For
      KONG_REAL_IP_RECURSIVE: "on"
    volumes:
      - ./kong.yml:/etc/kong/kong.yml:ro
    ports: ["127.0.0.1:8000:8000"]
    depends_on: [redis, catalog-node, auth-print-spring]
    networks: [print-edge, print-internal]

  kong-2:
    image: kong:3.9
    environment:
      KONG_DATABASE: "off"
      KONG_DECLARATIVE_CONFIG: /etc/kong/kong.yml
      KONG_PROXY_LISTEN: 0.0.0.0:8000
      KONG_ADMIN_LISTEN: 127.0.0.1:8001
      KONG_TRUSTED_IPS: "10.90.0.10"
      KONG_REAL_IP_HEADER: X-Forwarded-For
      KONG_REAL_IP_RECURSIVE: "on"
    volumes:
      - ./kong.yml:/etc/kong/kong.yml:ro
    ports: ["127.0.0.1:8010:8000"]
    depends_on: [redis, catalog-node, auth-print-spring]
    networks: [print-edge, print-internal]

networks:
  print-edge: {}
  print-internal:
    internal: true</code></pre>

<pre><code class="language-yaml"># kong.yml — Cấu hình khai báo Kong 3.9 OSS DB-less (không chạy trên máy soạn — cần Docker + kong:3.9)
# Lưu ý: từ Kong 3.6 dùng khối lồng config.redis.{host,port,timeout}; dạng phẳng redis_host/redis_port/redis_timeout đã deprecated.
_format_version: "3.0"

consumers:
  - username: sv-minh-free
    keyauth_credentials:
      - key: cp_free_sv01
    plugins:
      - name: rate-limiting
        config:
          second: 2
          day: 4
          policy: redis
          redis:
            host: redis
            port: 6379
            timeout: 200
          fault_tolerant: false
          hide_client_headers: false
      - name: response-ratelimiting
        config:
          header_name: X-Kong-Limit
          policy: redis
          redis:
            host: redis
            port: 6379
            timeout: 200
          fault_tolerant: false
          limits:
            print_credits:
              day: 4

  - username: lab-hoa-pro
    keyauth_credentials:
      - key: cp_pro_lab01
    plugins:
      - name: rate-limiting
        config:
          second: 6
          day: 50
          policy: redis
          redis:
            host: redis
            port: 6379
            timeout: 200
          fault_tolerant: false
          hide_client_headers: false
      - name: response-ratelimiting
        config:
          header_name: X-Kong-Limit
          policy: redis
          redis:
            host: redis
            port: 6379
            timeout: 200
          fault_tolerant: false
          limits:
            print_credits:
              day: 20

services:
  - name: catalog-node
    url: http://catalog-node:3001
    routes:
      - name: docs-public
        paths: ["/api/docs"]
        strip_path: false
        plugins:
          - name: rate-limiting
            config:
              second: 4
              policy: redis
              redis:
                host: redis
                port: 6379
                timeout: 200
              fault_tolerant: true
          - name: cors
            config:
              origins: ["https://print.campus.local"]
              exposed_headers:
                - RateLimit-Limit
                - RateLimit-Remaining
                - RateLimit-Reset
                - X-RateLimit-Limit-Day
                - X-RateLimit-Remaining-Day
                - Retry-After

      - name: print-jobs
        paths: ["/api/print/jobs"]
        methods: ["POST"]
        strip_path: false
        plugins:
          - name: key-auth
            config:
              key_names: ["x-api-key"]
              key_in_query: false
              hide_credentials: true
          - name: request-size-limiting
            config:
              allowed_payload_size: 8
              size_unit: kilobytes
              require_content_length: false
          - name: cors
            config:
              origins: ["https://print.campus.local"]
              exposed_headers:
                - RateLimit-Limit
                - RateLimit-Remaining
                - RateLimit-Reset
                - X-RateLimit-Limit-Day
                - X-RateLimit-Remaining-Day
                - Retry-After

      - name: print-legacy-cutoff
        paths: ["/api/print/legacy-export"]
        strip_path: false
        plugins:
          - name: request-termination
            config:
              status_code: 503
              message: "Route temporarily isolated for maintenance"

  - name: auth-print-spring
    url: http://auth-print-spring:8081
    routes:
      - name: auth-login
        paths: ["/api/auth/login"]
        methods: ["POST"]
        strip_path: false
        plugins:
          - name: bot-detection
            config:
              deny: ["sqlmap", "nikto", "masscan", "acunetix", "zgrab"]
          - name: request-size-limiting
            config:
              allowed_payload_size: 2
              size_unit: kilobytes
              require_content_length: false
          - name: rate-limiting
            config:
              minute: 10
              limit_by: ip
              policy: redis
              redis:
                host: redis
                port: 6379
                timeout: 200
              fault_tolerant: false
              hide_client_headers: true</code></pre>

<pre><code class="language-bash"># Kiểm tra cú pháp và thử trên máy bạn bằng Docker + Kong 3.9 OSS (không chạy trên máy soạn)
deck file validate kong.yml
docker compose up -d
# 1) Bắn luân phiên sang kong-1 (:8000) và kong-2 (:8010) dùng chung 1 bộ đếm Redis cho cp_free_sv01
DEMO_KEY=cp_free_sv01
curl -i -X POST http://127.0.0.1:8000/api/print/jobs -H "x-api-key: $DEMO_KEY" -H "x-plan: pro" -H "content-type: application/json" -d '{"mode":"standard"}'
curl -i -X POST http://127.0.0.1:8010/api/print/jobs -H "x-api-key: $DEMO_KEY" -H "x-plan: pro" -H "content-type: application/json" -d '{"mode":"standard"}'
curl -i -X POST http://127.0.0.1:8000/api/print/jobs -H "x-api-key: $DEMO_KEY" -H "x-plan: pro" -H "content-type: application/json" -d '{"mode":"standard"}'
# 2) Body đăng nhập 3.5 KB -&gt; 413, UA máy quét -&gt; 403, tuyến cũ -&gt; 503
curl -i -X POST http://127.0.0.1:8000/api/auth/login -H "user-agent: sqlmap/1.7" -H "content-type: application/json" -d '{"username":"sv_minh","password":"bad"}'
curl -i http://127.0.0.1:8000/api/print/legacy-export</code></pre>

<p><strong>Hành vi kỳ vọng khi chạy trên Docker + <code>kong:3.9</code> (chưa kiểm trực tiếp trên máy soạn):</strong> <code>deck file validate kong.yml</code> được kỳ vọng báo hợp lệ không lỗi (và không dính cảnh báo trường phẳng deprecated nhờ dùng khối lồng <code>redis:</code>). Khi gọi luân phiên giữa <code>kong-1</code> (<code>:8000</code>) và <code>kong-2</code> (<code>:8010</code>) với khoá <code>cp_free_sv01</code>, lượt thứ ba trong cùng một giây được kỳ vọng nhận HTTP <code>429 Too Many Requests</code> — bỏ qua header giả <code>X-Plan: pro</code> — kèm <code>RateLimit-*</code>, <code>Retry-After</code> và <code>Access-Control-Expose-Headers</code>; còn với <code>color_bind</code>, upstream <code>catalog-node</code> tự phát <code>X-Kong-Limit: print_credits=3</code> để <code>response-ratelimiting</code> trừ 3 điểm sau khi upstream trả lời. Khi dừng container <code>redis</code>, <code>GET /api/docs</code> được kỳ vọng vẫn trả <code>200 OK</code> (<code>fault_tolerant: true</code>) còn <code>POST /api/print/jobs</code> trả HTTP <code>500</code> (<code>fault_tolerant: false</code>, mỗi lượt vẫn chờ tối đa <code>redis.timeout</code> vì OSS không có cầu dao 3 giây). Gửi <code>sqlmap/1.7</code> vào <code>/api/auth/login</code> kỳ vọng nhận <code>403</code>, thân &gt; 2 KB nhận <code>413</code>, phản hồi đăng nhập hợp lệ không chứa <code>RateLimit-*</code> (<code>hide_client_headers: true</code>), và <code>GET /api/print/legacy-export</code> trả ngay <code>503</code> mà không chạm <code>catalog-node</code>.</p>

<h3>🚀 Thử thách thêm</h3>
<ul>
  <li><strong>Thử thách A — Client thông minh có positive jitter &amp; dừng sớm khi hết quota ngày:</strong> viết thêm một script client gọi vào <code>02-reference-ch3-protect-gateway.mjs</code>, tuân thủ <code>Retry-After</code> cộng thêm <strong>positive jitter</strong> (độ nhiễu dương <code>retryAfterMs + random(50..250)</code>, không bao giờ ngủ ít hơn <code>Retry-After</code>) khi gặp <code>RATE_LIMIT_BURST_EXCEEDED</code>, và dừng thử lại ngay khi gặp <code>error_code === 'DAILY_QUOTA_EXCEEDED'</code> hoặc <code>Retry-After &gt; 60</code>.</li>
  <li><strong>Thử thách B — Đo đối chứng kiến trúc bộ đệm cục bộ đồng bộ bất đồng bộ (Hybrid Async):</strong> cài thêm chế độ gom đếm cục bộ rồi xả về Redis mỗi <code>200 ms</code> cho tuyến <code>GET /api/docs</code>, đo độ trễ p95 so với độ sai số tràn (overshoot) trên 2 node dưới 100 request dồn dập và đối chiếu với Lua đồng bộ.</li>
  <li><strong>Thử thách C — Nâng cấp cổng kiểm chính sách CI cho Chương 3:</strong> mở rộng <code>scripts/policy-check.mjs</code> từ Mốc dự án 2 để CI tự động đánh rớt mọi PR có <code>kong.yml</code> đặt <code>policy: local</code> trên cụm nhiều bản sao, bật <code>fault_tolerant: true</code> cho tuyến trả phí/AI/ghi dữ liệu, để <code>hide_client_headers: false</code> trên <code>/api/auth/*</code>, hoặc đặt <code>request-size-limiting</code> toàn cục lớn hơn <code>1 megabyte</code>.</li>
</ul>

<h3>🛠 Mốc dự án 3 — Giới hạn lượt gọi, cụm Redis, hạn mức theo gói &amp; chống lạm dụng cho dự án xuyên suốt</h3>
<p>Xây nối tiếp trực tiếp từ tag <code>milestone-2</code> bạn đã nộp ở <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-2-5-lab">Lab 2</a>. Ở Mốc 2 bạn đã khoá chặt xác thực và mTLS nội bộ; sang Mốc 3, bạn bảo vệ độ sẵn sàng, chi phí vận hành và tuyến đăng nhập trước đợt bùng nổ tải, sự cố Redis và hành vi lạm dụng tự động.</p>

<p class="note-ct"><strong>Hướng dẫn cho Cổng vào LabFlow (dự án LabFlow AI của bạn):</strong> mục này CHỈ nêu yêu cầu, cấu trúc thư mục và tiêu chí đạt — KHÔNG viết lời giải sẵn. Với Cổng vào LabFlow, hãy chạy hai node <code>kong:3.9</code> DB-less dùng chung một container Redis (có trần <code>--maxmemory</code> và <code>volatile-ttl</code>, hoặc <code>noeviction</code> kèm cảnh báo RAM cho kho tính phí chặt); gắn <code>rate-limiting</code> dùng <code>policy: redis</code> (với khối lồng <code>redis: { host, port, timeout }</code>) theo từng tuyến và từng Consumer (tách gói <code>free-student</code> và <code>pro-lab</code>, fail-open <code>fault_tolerant: true</code> cho tuyến xem danh sách phòng lab công khai, fail-closed <code>fault_tolerant: false</code> cho tuyến tạo lịch đặt phòng và tuyến gọi trợ lý AI — kiểm kỹ độ trễ Redis qua <code>prometheus</code>/<code>http-log</code> hoặc trên route canary trước khi áp rộng — kèm cơ chế trừ điểm trọng số cho các lời gọi tốn tài nguyên); đặt <code>request-size-limiting</code> chặt theo từng tuyến (2–4 KB cho JSON đăng nhập/đặt lịch; tách tải tệp lớn sang URL ký trước lên Cloudflare R2 thay vì nới trần toàn cục); gia cố <code>/api/auth/login</code> bằng <code>bot-detection</code> và <code>hide_client_headers: true</code>; chuẩn bị sẵn mẫu cầu dao <code>request-termination</code>; và viết ma trận phân vai Edge WAF vs. Gateway vào <code>docs/adr-03-rate-limit-abuse.md</code>.</p>

<table>
  <thead>
    <tr><th>Đề tài dự án (chọn từ Bài 0.8)</th><th>Phần bạn xây ở Mốc dự án 3</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Mặc định — Cổng vào LabFlow</strong></td><td>2 node Kong + 1 Redis dùng chung; gói Free/Pro theo Consumer + hạn mức trọng số cho AI/tác vụ nặng; fail-open cho <code>GET /api/rooms</code> vs. fail-closed cho <code>POST /api/bookings</code> &amp; <code>/api/ai/ask</code>; cỡ body chặt theo route + phương án R2 presigned URL; gia cố login &amp; quy trình cầu dao khẩn cấp.</td></tr>
    <tr><td><strong>Biến thể 1 — API Thời tiết / Tỉ giá theo gói</strong></td><td>Đếm chung Redis tách Consumer Free (<code>2/s</code>, <code>100/ngày</code>) và Pro (<code>20/s</code>, <code>10.000/ngày</code>), trừ điểm trọng số cho truy vấn lịch sử nhiều năm, mở <code>exposed_headers</code> qua CORS cho SDK, và siết <code>request-size-limiting</code> cho tuyến POST hàng loạt.</td></tr>
    <tr><td><strong>Biến thể 2 — Đặt vé sự kiện / Homestay</strong></td><td>Siết giới hạn Redis chặt ở tuyến thanh toán flash-sale (fail-closed), nới burst ở tuyến xem danh mục (fail-open), chặn bot &amp; nhồi tín vật trên tuyến đăng nhập, và công tắc <code>request-termination</code> cô lập tuyến xuất báo cáo cũ.</td></tr>
    <tr><td><strong>Biến thể 3 — BFF Nền tảng học tập (Web + Mobile)</strong></td><td>Hạn mức Redis theo sinh viên/giảng viên, mở header CORS cho đồng hồ đo hạn mức trên trình duyệt, siết cỡ JSON nộp bài kiểm tra (tách video nặng lên Object Storage), và ẩn header hạn mức trên tuyến xác thực.</td></tr>
    <tr><td><strong>Biến thể 4 — Cổng Thương mại điện tử mini</strong></td><td>Tách hạn mức burst và ngày giữa khách xem hàng với webhook đối tác, trừ điểm trọng số cho tuyến xuất hoá đơn PDF, fail-closed cho tuyến chốt đơn khi mất Redis, và chặn máy quét trên tuyến quản trị/đăng nhập.</td></tr>
    <tr><td><strong>Biến thể 5 — Tự chọn (đồ án / cá nhân)</strong></td><td>Áp đủ cả bốn trụ cột Chương 3 (bảng thuật toán theo route, cụm Redis + chế độ sự cố, gói Free/Pro + <code>429</code>/<code>Retry-After</code>/<code>RateLimit-*</code>/CORS, cỡ body/bot/đăng nhập + ranh giới WAF) lên các service của bạn và ghi rõ điều chỉnh trong <code>README.md</code>.</td></tr>
  </tbody>
</table>

<p><strong>Cấu trúc thư mục gợi ý cho Mốc dự án 3 (nối tiếp Mốc 2):</strong></p>
<pre><code class="language-text">my-api-gateway-project/
├── docker-compose.yml                  # 2 node kong:3.9 DB-less + redis:7-alpine (--maxmemory + volatile-ttl hoặc noeviction)
├── gateway/
│   ├── consumers.yaml                  # Consumer Free &amp; Pro kèm rate-limiting &amp; response-ratelimiting riêng
│   ├── services/
│   │   ├── service-a.yaml              # Tuyến đọc công khai (fail-open) + tuyến ghi/tốn phí (fail-closed + size limit + CORS expose)
│   │   └── service-b.yaml              # Gia cố login (trần 2KB + bot-detection + hide_client_headers) + mẫu cầu dao khẩn cấp
│   └── kong.yml                        # Tệp khai báo gộp vượt qua deck file validate
├── docs/
│   ├── adr-02-auth-zero-trust.md       # Từ Mốc dự án 2
│   └── adr-03-rate-limit-abuse.md      # Bảng chính sách từng route (hạn mức, cửa sổ, fail-open/closed, trần body, ranh giới WAF)
├── scripts/
│   ├── policy-check.mjs                # Nâng cấp: chặn policy:local, chặn trần body toàn cục quá lớn, chặn lộ header login
│   └── ch3-protection-audit.sh         # Kiểm curl tự động: 429 chung 2 node, bỏ qua X-Plan giả, 413, 403 bot, 503 cầu dao
└── NOTES.md                            # Ghi thêm 2 câu tổng kết Chương 3</code></pre>

<div class="callout ok">
  <p><strong>🎯 Mốc dự án 3 — Đạt khi:</strong></p>
  <ul>
    <li>Trong Git có commit/tag <code>milestone-3</code> đủ <code>docker-compose.yml</code> 2 node + Redis dùng chung, <code>gateway/kong.yml</code> vượt qua <code>deck file validate</code>, <code>docs/adr-03-rate-limit-abuse.md</code>, bản nâng cấp <code>scripts/policy-check.mjs</code> và <code>scripts/ch3-protection-audit.sh</code>.</li>
    <li>Chạy <code>scripts/ch3-protection-audit.sh</code> chứng minh đếm chung qua cả hai node Kong (<code>429</code> + <code>Retry-After</code> + <code>Access-Control-Expose-Headers</code>), header giả <code>X-Plan</code> bị phớt lờ, thân quá cỡ nhận <code>413</code>, <code>User-Agent</code> máy quét nhận <code>403</code>, tuyến login ẩn sạch header hạn mức, và cầu dao <code>request-termination</code> trả <code>503</code>.</li>
    <li>Dừng container Redis chứng minh đúng hành vi đã ghi trong ADR: tuyến đọc công khai vẫn <code>200</code> (fail-open) còn tuyến ghi/tốn phí chặn ngay <code>500</code> (fail-closed) với <code>0</code> lượt chạm upstream.</li>
    <li><code>NOTES.md</code> có đủ hai câu tự viết cho Chương 3: <em>bộ phòng thủ Chương 3 giải bài toán gì</em>, và <em>cấu hình sai một tham số (policy, timeout, fault_tolerant hay cỡ body) thì hỏng điều gì</em>.</li>
  </ul>
</div>

<h3>Ở công ty làm thế nào</h3>
<ul>
  <li><strong>Cách triển khai an toàn khi Kong OSS KHÔNG có chế độ dry-run:</strong> khác với WAF chuyên dụng, các plugin <code>rate-limiting</code>, <code>request-size-limiting</code> và <code>bot-detection</code> trên Kong OSS không có cờ "chỉ ghi log, chưa chặn" (dry-run). Ngoài thực tế, đội nền tảng triển khai theo hai cách cụ thể: (a) đặt <strong>ngưỡng khởi đầu rất cao</strong> (ví dụ gấp 5&times;–10&times; đỉnh tải dự kiến) rồi đo lưu lượng thực tế, cỡ payload và độ trễ Redis bằng plugin OSS <code>prometheus</code> và <code>http-log</code>, sau đó hạ dần ngưỡng về mức mục tiêu; hoặc (b) bật luật chặt (kể cả <code>fault_tolerant: false</code>) trên một <strong>route canary</strong> hay nhóm Consumer nội bộ trước, xác nhận không chặn nhầm (nhất là đưa webhook thanh toán và công cụ kiểm tra uptime vào danh sách cho phép) rồi mới áp diện rộng.</li>
  <li><strong>Cụm Redis cho rate limiting tách riêng — dùng <code>volatile-ttl</code> / <code>volatile-lru</code> hoặc <code>noeviction</code>, KHÔNG dùng <code>allkeys-lru</code>:</strong> đặt Redis đếm giới hạn tách khỏi phiên đăng nhập và cache chính, tắt ghi đĩa và siết timeout <code>50–200 ms</code>. Tránh cấu hình <code>allkeys-lru</code>: khi RAM đầy, Redis sẽ đuổi cả bộ đếm ngày/credits đang sống, tức âm thầm reset quota về 0 (lọt giới hạn và tính thiếu hạn mức trả phí). Thay vào đó hãy dùng <code>volatile-ttl</code> (hoặc <code>volatile-lru</code> vì mọi khoá <code>rl:*</code> đều có TTL — <code>volatile-ttl</code> ưu tiên đuổi các khoá burst sắp hết hạn thay vì xoá bộ đếm ngày 24 giờ), hoặc dùng <code>noeviction</code> kèm cảnh báo dung lượng RAM sớm (ví dụ ở 70%) để kho đầy báo lỗi rõ vào chính sách fail-open/fail-closed thay vì reset quota âm thầm.</li>
  <li><strong>Gói hạn mức và công tắc cầu dao quản lý bằng Git + cổng kiểm CI:</strong> đổi gói Consumer hay bật <code>request-termination</code> trên tuyến đang gặp sự cố đều đi qua PR duyệt nhanh (hoặc runbook khẩn cấp chuẩn hoá) được <code>deck file validate</code> và smoke-test kiểm tra — tuyệt đối không sửa tay mò mẫm trên production.</li>
  <li><strong>Theo dõi <code>429</code>, <code>413</code> và <code>5xx</code> tách theo từng route và từng Consumer:</strong> lượng <code>429</code> vọt lên ở một khách hàng báo hiệu lỗi vòng lặp thử lại hoặc cơ hội nâng gói; còn <code>500</code> vọt lên đồng loạt ở các tuyến fail-closed báo ngay Redis đang chậm hoặc sập.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>[Intern / Fresher] "Vì sao mình đặt giới hạn 100 req/phút trên gateway rồi mà khi tăng lên 3 bản sao (replica) sau Load Balancer thì hệ thống lại cho lọt tới ~300 req/phút?"</strong>
    <br /><em>Câu trả lời mẫu:</em> Vì bộ đếm cục bộ trong RAM (như mặc định <code>policy: local</code> của Kong) đếm riêng trên từng bản sao. Ba bản sao đứng sau Load Balancer chia vòng tròn sẽ mỗi bản cho qua 100 req/phút, cộng lại thành ~300 req/phút. Cách sửa là đưa bộ đếm về kho tập trung như Redis và cập nhật bằng script Lua nguyên tử (<code>INCR</code> + <code>PEXPIRE</code> hoặc Sliding Window / Token Bucket) để cả cụm nhìn chung một trạng thái.
    <br /><em>Câu hỏi đào sâu "vì sao":</em> "Sao không chia thẳng hạn mức cục bộ cho 3 (<code>33 req/phút</code> mỗi node) cho đỡ phải dựng Redis?"
    <br /><em>Lỗi trả lời hay gặp:</em> Đề xuất "chia đều cho N" — quên mất lưu lượng thực tế chia không đều (sticky session, giữ kết nối keep-alive) và khi autoscale (3 &rarr; 8 node) thì con số chia cứng lập tức vừa chặn oan khách thật vừa rò hạn mức.</li>
  <li><strong>[Fresher &rarr; 1–2 năm] "Nếu cụm Redis dùng để đếm giới hạn lượt gọi bị sập — hoặc tệ hơn là treo 5 giây mỗi lệnh — thì gateway nên mở cửa (fail-open) hay đóng cửa (fail-closed)?"</strong>
    <br /><em>Câu trả lời mẫu:</em> Tuỳ mức rủi ro của từng tuyến, và trong MỌI trường hợp đều bắt buộc đặt timeout ngắn cho Redis (100–200 ms) cùng cầu dao ngắt mạch ngắn để lỗi treo chậm (brownout) không làm cạn luồng worker của gateway. Tuyến đọc công khai (danh mục, tài liệu) nên <strong>mở cửa (fail-open)</strong> (<code>fault_tolerant: true</code>) hoặc lùi về bộ đếm cục bộ chặt hơn để giữ tính sẵn sàng; còn tuyến gọi AI tốn tiền, gửi SMS/OTP hay ghi nhạy cảm phải <strong>đóng cửa (fail-closed)</strong> (<code>fault_tolerant: false</code> &rarr; <code>500</code>/<code>503</code>) để chặn đội chi phí và lạm dụng.
    <br /><em>Câu hỏi đào sâu "vì sao":</em> "Vì sao trạng thái Redis treo chậm (brownout) thường nguy hiểm hơn việc Redis chết hẳn trả <code>ECONNREFUSED</code>?"
    <br /><em>Lỗi trả lời hay gặp:</em> Trả lời cứng nhắc "luôn fail-open" hoặc "luôn fail-closed" cho cả hệ thống mà không phân loại route và quên timeout/cầu dao cho ca treo chậm.</li>
  <li><strong>[1–2 năm] "Khách gói Free phàn nàn rằng cứ chạm hạn mức bùng nổ theo giây (<code>429</code>) là hạn mức ngày của họ bị tụt theo dù request lỗi — còn frontend React báo <code>res.headers.get('Retry-After')</code> luôn trả về <code>null</code>. Hai lỗi nào gây ra chuyện này?"</strong>
    <br /><em>Câu trả lời mẫu:</em> Lỗi 1: gateway cộng bộ đếm ngày trước khi kiểm cửa sổ ngắn, thay vì kiểm đồng thời cả hai cửa sổ trong một script Lua nguyên tử rồi chỉ tăng bộ đếm khi tất cả đều đạt. Lỗi 2: trình duyệt chỉ cho mã JavaScript đọc các header an toàn mặc định trên gọi khác nguồn (CORS) trừ khi gateway trả tường minh <code>Access-Control-Expose-Headers</code> liệt kê <code>RateLimit-*</code>, <code>X-RateLimit-*</code> và <code>Retry-After</code>.
    <br /><em>Câu hỏi đào sâu "vì sao":</em> "Client SDK nên xử lý khác nhau thế nào khi <code>Retry-After</code> là <code>2</code> giây so với <code>86400</code> giây (24 giờ — trọn cửa sổ ngày, hoặc nhiều tiếng còn lại tới lúc đặt lại hạn mức ngày)?"
    <br /><em>Lỗi trả lời hay gặp:</em> Dùng full jitter khiến thời gian ngủ nhỏ hơn <code>Retry-After</code> rồi bắn dính <code>429</code> liên tiếp, hoặc cố thử lại trước lỗi hết hạn mức ngày thay vì dừng ngay và hiện gợi ý nâng gói.</li>
  <li><strong>[3+ năm] "Đội mình đã bật đủ <code>rate-limiting</code>, <code>request-size-limiting</code> và <code>bot-detection</code> trên Kong rồi. Vậy có thể huỷ gói Edge WAF cho tiết kiệm và bật khoá cứng tài khoản ở gateway sau 5 lần đăng nhập sai không?"</strong>
    <br /><em>Câu trả lời mẫu:</em> Không được làm cả hai. Thứ nhất, plugin Kong OSS kiểm soát lưu lượng, cỡ payload và mẫu <code>User-Agent</code> đơn giản; nó không chặn được DDoS tầng L3/L4 và không soi chuỗi SQLi/XSS giấu trong request nhỏ hợp lệ — vẫn cần Edge WAF đứng trước cùng truy vấn tham số hoá và kiểm BOLA trong backend. Thứ hai, khoá cứng tài khoản toàn cục sau 5 lần sai trao cho kẻ xấu đòn <strong>Account Lockout DoS</strong> để khoá người dùng thật; thay vào đó hãy ẩn header hạn mức tuyến login, đọc <code>X-Forwarded-For</code> phải sang trái qua proxy tin cậy và bật step-up challenge cho IP lạ trong khi vẫn để chủ tài khoản ở IP/phiên quen dùng bình thường.
    <br /><em>Câu hỏi đào sâu "vì sao":</em> "Vì sao bộ giới hạn kích thước body không thể chỉ đọc mỗi header <code>Content-Length</code>?"
    <br /><em>Lỗi trả lời hay gặp:</em> Đánh đồng API Gateway với WAF, hoặc chỉ kiểm <code>Content-Length</code> mà bỏ ngỏ luồng <code>Transfer-Encoding: chunked</code>.</li>
</ol>

<p><strong>Bước tiếp theo:</strong> kiểm tra phản xạ Chương 3 qua 8 câu tình huống ở <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-3-6-quiz">Kiểm tra Chương 3 (3.6)</a> trước khi sang biến đổi request/response và cache ở tầng gateway trong <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-4-1-bien-doi">Chương 4 (Bài 4.1)</a>.</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Chạy nguyên bản mã khởi đầu: <code>node chay/api-gateway-3-5-lab/01-starter-ch3-protect-gateway.mjs</code> (nếu chạy ngoài repo, cài <code>ioredis</code>, bật <code>docker run --rm -p 127.0.0.1:6379:6379 redis:7-alpine</code> rồi truyền <code>REDIS_URL=redis://127.0.0.1:6379</code>). Xác nhận mã thoát <code>1</code>, điểm <code>LAB 3 STARTER SCORE: 1/10</code> và quan sát rõ các dòng <code>P2</code>–<code>P10</code> rò lưu lượng, đốt oan hạn mức ngày, để lọt body 3.5 KB/chunked vào tuyến login và khoá cứng <code>sv_minh</code> bằng mã <code>423</code>.</li>
<li>Chép <code>01-starter-ch3-protect-gateway.mjs</code> sang tệp làm việc của bạn rồi vá lần lượt <code>P2</code> tới <code>P10</code> theo từng lớp: (a) Lua Redis dùng <code>redis.call('TIME')</code> cho Token Bucket + script gộp Sliding Window/Daily Quota/Weighted Credits (TTL ngày 24 giờ = <code>86400 s</code>), (b) timeout 100 ms + cầu dao 3 giây (fail-open cho docs, fail-closed cho print), (c) <code>429</code>/<code>Retry-After</code> (RFC 6585/9110) + <code>RateLimit-*</code>/<code>X-RateLimit-*</code> + CORS expose, (d) giới hạn cỡ body theo route cắt cả luồng <code>chunked</code>, (e) chặn bot + ẩn header login + XFF phải sang trái step-up + <code>request-termination</code>. Chạy lại sau mỗi lớp sửa.</li>
<li>Chạy <code>node chay/api-gateway-3-5-lab/02-reference-ch3-protect-gateway.mjs</code> để kiểm chứng <code>10/10</code> (mã thoát <code>0</code>), rồi chạy <code>node chay/api-gateway-3-5-lab/03-redteam-curl-verification.mjs</code> để đọc trực tiếp header <code>curl -i</code>, khoá Redis dùng chung và cặp đối chứng <code>8a</code> vs. <code>8b</code> chứng minh vì sao SQLi nhỏ vẫn cần Edge WAF.</li>
<li>Áp Mốc dự án 3 vào repo dự án xuyên suốt của bạn, chạy <code>deck file validate</code> cùng <code>scripts/ch3-protection-audit.sh</code>, rồi gắn tag <code>milestone-3</code>.</li>
</ol>
<p><strong>Đạt khi:</strong> tệp starter bạn tự vá in đủ <code>10/10</code> không còn dòng <code>[FAIL]</code> với mã thoát <code>0</code>; chạy <code>03-redteam-curl-verification.mjs</code> hiện <code>dayRem=2</code> trên <code>429</code> burst, hiện đủ khoá <code>rl:*</code> trong Redis với TTL ngày 24 giờ, trả <code>413</code> cho login 3.5 KB, <code>403</code> cho <code>sqlmap/1.7</code>, <code>429</code> step-up cho IP lạ trong khi chủ tài khoản <code>sv_minh</code> vẫn <code>200 OK</code>, <code>503</code> cho tuyến cũ và <code>gatewayOnly=1, edgeWafPlusGateway=0</code> ở bài thử SQLi; và repo dự án đã có tag <code>milestone-3</code>.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Token Bucket &amp; Sliding Window Counter (Xô token &amp; Bộ đếm cửa sổ trượt)</span><span class="v">Hai thuật toán ghép theo từng tuyến: xô token cho phép bùng nổ ngắn mượt mà nhờ hồi xu lười; cửa sổ trượt khoá lỗ hổng đánh mép gấp đôi với bộ nhớ O(1).</span></div>
  <div class="kv"><span class="k">Atomic Redis Lua script + <code>TIME</code> (Script Lua nguyên tử dùng đồng hồ Redis)</span><span class="v">Đoạn script chạy trọn trong một bước qua <code>EVAL</code> và lấy giờ từ chính Redis để nhiều node gateway kiểm đủ mọi ngưỡng trước khi ghi, không tranh chấp và không lệch đồng hồ.</span></div>
  <div class="kv"><span class="k">Brownout &amp; Fail-open / Fail-closed (Treo chậm &amp; Mở cửa / Đóng cửa khi kho lỗi)</span><span class="v">Trạng thái Redis treo không trả lời (hố đen TCP) được chặn bằng timeout ngắn + cầu dao; tuyến đọc công khai mở cửa (<code>200</code>), tuyến tốn phí đóng cửa (<code>500</code>).</span></div>
  <div class="kv"><span class="k">RFC 6585 / RFC 9110 vs. <code>RateLimit-*</code> (Chuẩn 429/Retry-After vs. header hạn mức)</span><span class="v">RFC 6585 định nghĩa mã <code>429</code> và cho phép kèm <code>Retry-After</code> (RFC 9110); <code>RateLimit-*</code> là bản nháp IETF riêng còn <code>X-RateLimit-*</code> chỉ là quy ước thực tế (de facto).</span></div>
  <div class="kv"><span class="k">Weighted credits (Hạn mức theo trọng số)</span><span class="v">Trừ điểm theo chi phí thực của thao tác (ví dụ in màu đóng gáy 3 điểm, in thường 1 điểm) thay vì đếm mọi request như nhau.</span></div>
  <div class="kv"><span class="k">Access-Control-Expose-Headers (Khai báo header mở qua CORS)</span><span class="v">Header phản hồi CORS bắt buộc để mã JavaScript trên trình duyệt đọc được <code>RateLimit-*</code>, <code>X-RateLimit-*</code> và <code>Retry-After</code>.</span></div>
  <div class="kv"><span class="k">Streaming chunked size limit (Giới hạn cỡ body theo luồng chunked)</span><span class="v">Đếm số byte từng mẩu dữ liệu đến để thân <code>Transfer-Encoding: chunked</code> không có <code>Content-Length</code> vẫn bị cắt bằng <code>413</code> ngay tại cổng.</span></div>
  <div class="kv"><span class="k">Account Lockout DoS, Step-Up &amp; BOLA (Khoá tài khoản, Xác minh tăng cường &amp; Lỗi phân quyền đối tượng)</span><span class="v">Tránh khoá cứng tài khoản khi đoán sai — bật step-up <code>429</code> với IP lạ nhưng giữ IP quen hoạt động; chặn BOLA (người A sửa ID đọc dữ liệu người B) ngay trong backend.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Chọn thuật toán theo đặc tính từng tuyến và đếm tập trung trong Redis bằng script Lua nguyên tử lấy giờ từ <code>redis.call('TIME')</code> khi chạy nhiều node gateway — bộ đếm trong RAM rò gấp <em>N</em> lần, còn đồng hồ từng node dễ làm lệch cửa sổ trượt.</li>
  <li>Bọc mọi lệnh Redis bằng timeout ngắn và cầu dao ngắt mạch để pha treo chậm (brownout) không kéo sập worker gateway, phân tách fail-open cho tuyến đọc công khai và fail-closed cho tuyến ghi/tốn phí, đồng thời cấu hình <code>volatile-ttl</code>/<code>volatile-lru</code> hoặc <code>noeviction</code> (không dùng <code>allkeys-lru</code>) để Redis không âm thầm xoá quota đang sống.</li>
  <li>Thi hành gói Free/Pro hoàn toàn từ hồ sơ Consumer phía máy chủ (bỏ qua header <code>X-Plan</code> giả), kiểm đủ burst + ngày + điểm trọng số nguyên tử trước khi cộng, và mở <code>429</code> + <code>Retry-After</code> (RFC 6585/RFC 9110), <code>RateLimit-*</code> (draft IETF), <code>X-RateLimit-*</code> (quy ước thực tế) qua CORS.</li>
  <li>Siết trần kích thước body chặt theo từng route cho cả <code>Content-Length</code> lẫn luồng <code>chunked</code>, cô lập nhanh tuyến lỗi bằng <code>request-termination</code> (<code>503</code>), và ẩn header hạn mức kết hợp đọc XFF phải sang trái + step-up challenge trên tuyến đăng nhập.</li>
  <li>Nắm rõ cả ranh giới Kong OSS (không có dry-run, <code>rate-limiting</code> chỉ cửa sổ cố định, chưa có cầu dao Redis 3 s hay step-up sẵn) lẫn ranh giới nhiều lớp: vẫn cần Edge WAF thật đứng trước chặn SQLi/XSS nhỏ cùng truy vấn tham số hoá và kiểm BOLA trong backend.</li>
</ul>

<a class="link-card" href="https://developer.konghq.com/plugins/rate-limiting/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Kong Gateway — Plugin Rate Limiting (Tài liệu chính thức)</span><span class="lc-sub">Tham khảo các tham số policy (local/cluster/redis), khối lồng config.redis.*, fault_tolerant, hide_client_headers, bộ header RateLimit/X-RateLimit và ranh giới bản OSS/Enterprise.</span></span>
</a>
<a class="link-card" href="https://developer.konghq.com/gateway/db-less-mode/" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">Kong Gateway — Chế độ DB-less &amp; cấu hình khai báo</span><span class="lc-sub">Hướng dẫn chính thức cho KONG_DATABASE=off, định dạng _format_version 3.0 cho consumer, plugin theo route và kiểm duyệt GitOps.</span></span>
</a>
<a class="link-card" href="https://datatracker.ietf.org/doc/html/rfc6585" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">RFC 6585 — Mã trạng thái HTTP bổ sung (429 Too Many Requests)</span><span class="lc-sub">Định nghĩa mã 429 và cho phép kèm Retry-After (RFC 9110); RateLimit-* là bản nháp IETF riêng còn X-RateLimit-* là quy ước thực tế.</span></span>
</a>
<a class="link-card" href="https://api-security.owasp.org/editions/2023/en/0x11-t10" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">OWASP API Security Top 10 (2023)</span><span class="lc-sub">Đọc mục API4:2023 (Tiêu thụ tài nguyên không kiểm soát) và API6:2023 (Lạm dụng luồng nghiệp vụ nhạy cảm).</span></span>
</a>
</div>
`,
    },
    {
      title: "3.6 — Chapter 3 quiz|||3.6 — Kiểm tra Chương 3",
      slug: "api-gateway-3-6-quiz",
      type: "QUIZ",
      isFreePreview: true,
      description: "Tám câu tình huống tổng hợp Chương 3: bốn thuật toán giới hạn lượt gọi, cụm nhiều node gateway đếm tập trung qua Redis và xử lý sập/treo chậm, hạn mức theo gói Free/Pro kèm header X-RateLimit và 429 Retry-After, giới hạn cỡ body, chặn credential stuffing và ranh giới Gateway với WAF.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 3 · Quiz</span>
<h2>Chapter 3 quiz: eight rate-limiting, Redis cluster, quota, body-limit, and abuse-defense scenarios</h2>
<p class="lead">Eight scenario-based questions covering every lesson in Chapter 3, ordered from the four rate-limiting algorithms and multi-node Redis Lua counting (including brownouts and fail-open vs. fail-closed) to Free/Pro plan quotas, RFC 6585 <code>429</code> + <code>Retry-After</code> headers, per-route body size limits, credential stuffing defense, and the four-layer boundary between API Gateway, Edge WAF, and application code. Time limit: 12 minutes — trace each window, Redis call, header, and trust boundary carefully.</p>

<div class="callout ok"><p>Aim for <strong>7/8</strong> before moving to <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-4-1-bien-doi">Lesson 4.1 — Request and response transformation</a>. The three mistakes that trigger real production outages and cost points in backend interviews: assuming <code>kong:3.9</code> OSS <code>rate-limiting</code> stops Fixed Window 2x boundary bursts automatically (or running <code>policy: local</code> divided by <code>N</code> nodes), setting <code>fault_tolerant: true</code> without a short <code>redis_timeout</code> during a Redis brownout (and in custom Node/<code>ioredis</code> limiters, forgetting a short circuit breaker and <code>enableOfflineQueue: false</code>), and locking accounts hard after 5 wrong passwords (Account Lockout DoS) or mistaking Kong&#39;s <code>request-size-limiting</code> + <code>bot-detection</code> for an Edge WAF.</p></div>

<h3>Self-check before you start</h3>
<p>Check these six items honestly before starting the timer. If any line feels fuzzy, spend two minutes reviewing the linked lesson first:</p>
<ul>
  <li>I can compare Fixed Window (<code>O(1)</code> RAM, 2x boundary burst — used by <code>kong:3.9</code> OSS <code>rate-limiting</code>, mitigated by stacking <code>second</code> + <code>minute</code>), Sliding Window Log (exact, <code>O(limit)</code> RAM — &ge; 1.5 GB raw, ~7.6–10 GB in a Redis ZSET at 80–100 B/entry for 100k keys &times; 1,000 req/min, exceeding a 6 GB VPS — never record <code>429</code> timestamps), Sliding Window Counter (<code>O(1)</code> RAM, paid <code>rate-limiting-advanced</code> or custom Redis Lua), Token Bucket (<code>capacity</code> + lazy refill <code>O(1)</code>, 0 ms interactive bursts), and Leaky Bucket Queue (steady pacing, must keep queue shallow to avoid Cloudflare <code>524</code> timeouts; note that queued Leaky Bucket is a custom Node/Lua pattern or another gateway&#39;s feature, not an option in Kong OSS <code>rate-limiting</code>, which returns <code>429</code> immediately) (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-3-1-thuat-toan">Lesson 3.1</a>).</li>
  <li>I know why <code>policy: local</code> leaks up to <code>N</code>x across <code>N</code> gateway nodes (and why manual <code>limit / N</code> breaks under HTTP keep-alive/HTTP/2), why <code>policy: cluster</code> cannot run in DB-less mode (<code>KONG_DATABASE=off</code>), and why distributed counting requires <code>policy: redis</code> or an atomic Redis Lua <code>INCR</code> + <code>PEXPIRE</code> script rather than separate <code>GET</code> / <code>INCR</code> / <code>EXPIRE</code> calls (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-3-2-redis-cum">Lesson 3.2</a>).</li>
  <li>I can handle both hard Redis crashes and slow TCP blackhole brownouts: on <code>kong:3.9</code> OSS Lua <code>rate-limiting</code>, use a short <code>redis_timeout</code> (e.g. 100–200 ms), HA Redis, and route-specific <code>fault_tolerant</code> (<code>true</code> fail-open for public reads vs. <code>false</code> fail-closed <code>500</code> for paid/write routes such as AI endpoints); in custom Node/<code>ioredis</code> limiters, additionally set <code>enableOfflineQueue: false</code> and wrap Redis calls in a short circuit breaker (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-3-2-redis-cum">Lesson 3.2</a>).</li>
  <li>I can enforce Free/Pro/Enterprise plans strictly from server-side Consumer profiles (ignoring client-forged <code>X-Plan</code> headers), check short burst and daily quota atomically so burst <code>429</code>s never burn daily quota, store used counts in Redis so Free-to-Pro upgrades take effect mid-day while keeping already-used credits, and price heavy endpoints via weighted credits (<code>response-ratelimiting</code>) (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-3-3-quota-goi">Lesson 3.3</a>).</li>
  <li>I can list explicit rate-limit header names (e.g. <code>Retry-After</code>, <code>RateLimit-Limit</code>, <code>RateLimit-Remaining</code>, <code>RateLimit-Reset</code>, <code>X-RateLimit-Limit-Minute</code>, <code>X-RateLimit-Remaining-Minute</code>, <code>X-RateLimit-Remaining-Day</code> — since CORS does not support prefix wildcards like <code>X-RateLimit-*</code>) in <code>Access-Control-Expose-Headers</code> for browser SPAs while separately setting <code>hide_client_headers: true</code> on <code>/api/auth/login</code>, and write smart clients that wait with positive jitter (<code>retryAfter + random(0, jitterMax)</code>, never less than <code>Retry-After</code>) on short bursts and stop immediately on <code>DAILY_QUOTA_EXCEEDED</code> (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-3-3-quota-goi">Lesson 3.3</a>).</li>
  <li>I can enforce per-route body limits (<code>413</code>/<code>411</code> — knowing Kong&#39;s <code>request-size-limiting</code> reads chunked bodies into RAM/temp buffers when <code>require_content_length: false</code>, so tight per-route caps, <code>require_content_length: true</code> &rarr; <code>411</code> on login, and Nginx <code>client_max_body_size</code> caps matter alongside streaming byte counters in custom proxies — while offloading large files via Presigned URLs to Object Storage), counter distributed credential stuffing with per-account <code>401</code> tracking + step-up challenges (CAPTCHA/MFA) instead of 24-hour hard lockouts (with <code>hide_client_headers: true</code> as a separate measure so login thresholds stay hidden), isolate broken routes with <code>request-termination</code> (<code>503</code>), exempt legitimate webhooks from <code>bot-detection</code>, and separate Edge WAF (SQLi/XSS), API Gateway, and backend <code>403</code> BOLA checks (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-3-4-kich-thuoc-bot">Lesson 3.4</a> &amp; <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-3-5-lab">Lab 3</a>).</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap — the two questions learners miss most often in Chapter 3.</strong> First, underestimating slow failures and retry math: turning on <code>fault_tolerant: true</code> does <em>not</em> protect your Kong workers when Redis enters a TCP blackhole brownout if <code>redis_timeout</code> is still several seconds — every worker stalls until timeout (and in a custom Node/<code>ioredis</code> limiter, forgetting a short circuit breaker and <code>enableOfflineQueue: false</code> compounds the stall). Likewise, applying classic full jitter <code>random(0, Retry-After)</code> wakes clients <em>before</em> the gateway window resets and triggers a fresh wave of <code>429</code>s; always add <em>positive</em> jitter on top of <code>Retry-After</code>. Second, blurring security layers: raising a global 50 MB body limit for one upload route exposes <code>/api/auth/login</code> to JSON/chunked RAM bombs, and turning on <code>bot-detection</code> + <code>request-size-limiting</code> still lets an 80-byte SQL injection with a spoofed browser <code>User-Agent</code> pass straight through unless an Edge WAF and parameterized backend queries are in place.</p></div>

<h3>Chapter 3 map at a glance</h3>
<p>Review the five-step protection pipeline below — the eight quiz questions follow this exact order:</p>
<div class="lz-flow">
  <div class="lz-step">
    <span class="lz-k">3.1 · Algorithms</span>
    <span class="lz-t">Pick per route, mind edges</span>
    <span class="lz-d">Stack <code>second</code> + <code>minute</code> on Kong OSS Fixed Window, avoid <code>O(limit)</code> ZSET Log RAM traps, and use custom/other-gateway Token Bucket for bursts or shallow Leaky Bucket queues for slow backends.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">3.2 · Redis Cluster</span>
    <span class="lz-t">Count atomically, survive brownouts</span>
    <span class="lz-d">Use <code>policy: redis</code> (never <code>local</code> limit/N or DB-only <code>cluster</code> in DB-less) with short <code>redis_timeout</code>, HA Redis, and route-specific fail-open/closed (plus Lua/circuit breaker in custom Node limiters).</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">3.3 · Quotas &amp; 429</span>
    <span class="lz-t">Tiered plans, clear headers</span>
    <span class="lz-d">Bind Free/Pro to Consumers (ignore <code>X-Plan</code>), protect daily quota from burst <code>429</code>s, list exact <code>RateLimit</code>/<code>X-RateLimit</code> + <code>Retry-After</code> names in CORS, and retry short <code>429</code>s with positive jitter only.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">3.4 · Size, Bots &amp; WAF</span>
    <span class="lz-t">Stop abuse, respect layers</span>
    <span class="lz-d">Cap body size per route (tight caps + <code>require_content_length</code> / Nginx cap for <code>chunked</code>), offload uploads to Object Storage, use step-up challenges over hard lockouts, and pair Gateway with Edge WAF + backend BOLA.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">3.5 · Lab 3 &amp; M3</span>
    <span class="lz-t">Verify end to end under fire</span>
    <span class="lz-d">Prove multi-node Redis atomicity, brownout recovery, hot Free-to-Pro upgrades, <code>request-termination</code> (<code>503</code>), and Edge WAF boundaries with real <code>curl</code> red-team probes.</span>
  </div>
</div>

<p>Once you score 7/8 or higher, move on to <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-4-1-bien-doi">Lesson 4.1 — Request and response transformation</a> to learn how gateways reshape headers and payloads safely — and when transformation belongs inside a service instead.</p>

<a class="link-card" href="https://developer.konghq.com/plugins/rate-limiting/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Kong Gateway — Rate Limiting Plugin</span><span class="lc-sub">Official reference for policies (local, cluster, redis), fault_tolerant, hide_client_headers, RateLimit-* / X-RateLimit-* headers, and OSS vs. Enterprise scope.</span></span>
</a>
<a class="link-card" href="https://datatracker.ietf.org/doc/html/rfc6585" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">RFC 6585 — Additional HTTP Status Codes (429 Too Many Requests)</span><span class="lc-sub">IETF specification defining HTTP 429 Too Many Requests and the Retry-After response header used throughout Chapter 3.</span></span>
</a>
<a class="link-card" href="https://api-security.owasp.org/editions/2023/en/0x11-t10" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">OWASP API Security Top 10 (2023)</span><span class="lc-sub">Reference catalog for API1 (BOLA), API4 (Unrestricted Resource Consumption), and API6 (Unrestricted Access to Sensitive Business Flows).</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 3 · Kiểm tra</span>
<h2>Kiểm tra Chương 3: tám tình huống giới hạn lượt gọi, cụm Redis, gói hạn mức, cỡ body và chống lạm dụng</h2>
<p class="lead">Tám câu trắc nghiệm tình huống phủ trọn mọi bài học trong Chương 3, đi đúng thứ tự từ bốn thuật toán giới hạn lượt gọi và đếm tập trung bằng Redis Lua trên cụm nhiều node gateway (gồm cả pha treo chậm brownout và fail-open / fail-closed) tới hạn mức gói Free/Pro, chuẩn RFC 6585 <code>429</code> + <code>Retry-After</code>, giới hạn cỡ body theo route, chống credential stuffing (nhồi mật khẩu lộ) và ranh giới bốn tầng giữa API Gateway, Edge WAF (tường lửa ứng dụng web ở biên) và mã nguồn backend. Thời gian làm bài 12 phút — hãy lần theo từng cửa sổ thời gian, lệnh Redis, header và ranh giới phòng thủ thật kỹ.</p>

<div class="callout ok"><p>Mục tiêu đạt <strong>7/8</strong> trước khi bước sang <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-4-1-bien-doi">Bài 4.1 — Biến đổi request và response</a>. Ba sai lầm dễ gây sự cố thật trên production và mất điểm phỏng vấn backend nhất: tưởng plugin <code>rate-limiting</code> trên <code>kong:3.9</code> OSS (mã nguồn mở) tự chặn lỗ hổng mép gấp đôi 2× của Fixed Window (hoặc cố dùng <code>policy: local</code> rồi chia <code>limit / N</code> node), bật <code>fault_tolerant: true</code> mà quên đặt <code>redis_timeout</code> ngắn khi Redis treo chậm brownout (còn ở limiter tự viết bằng Node/<code>ioredis</code> thì quên cầu dao ngắt mạch và <code>enableOfflineQueue: false</code>), và khoá cứng tài khoản 24 giờ sau 5 lần sai mật khẩu (Account Lockout DoS) hoặc tưởng bật <code>request-size-limiting</code> + <code>bot-detection</code> là đã có Edge WAF.</p></div>

<h3>Tự kiểm trước khi làm</h3>
<p>Đọc nhanh sáu gạch đầu dòng dưới đây trước khi bấm giờ. Dòng nào bạn thấy còn lơ mơ thì mở lại bài tương ứng xem 2 phút rồi hãy làm:</p>
<ul>
  <li>Tôi so sánh được Fixed Window (cửa sổ cố định: <code>O(1)</code> RAM, hở mép 2× — thuật toán trong <code>rate-limiting</code> của <code>kong:3.9</code> OSS, giảm mép bằng cách xếp chồng <code>second</code> + <code>minute</code>), Sliding Window Log (nhật ký cửa sổ trượt: chính xác nhưng tốn <code>O(limit)</code> RAM — &ge; 1,5 GB thô, khoảng 7,6–10 GB trong Redis ZSET ở 80–100 B/phần tử cho 100k khoá &times; 1.000 lượt/phút, vượt VPS 6 GB RAM — tuyệt đối không lưu mốc của request bị <code>429</code>), Sliding Window Counter (bộ đếm có trọng số: <code>O(1)</code> RAM, thuộc bản trả phí <code>rate-limiting-advanced</code> hoặc tự viết Lua Redis), Token Bucket (xô token: <code>capacity</code> + hồi xu lười <code>O(1)</code>, bùng nổ mượt 0 ms) và Leaky Bucket dạng hàng đợi (xô rò rỉ ép chảy đều, phải giữ hàng đợi nông để tránh lỗi <code>524</code> của Cloudflare; lưu ý Leaky Bucket có hàng đợi là mẫu tự viết bằng Node/Lua hoặc gateway khác, không phải tuỳ chọn của plugin <code>rate-limiting</code> mã nguồn mở vốn trả <code>429</code> ngay) (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-3-1-thuat-toan">Bài 3.1</a>).</li>
  <li>Tôi giải thích được vì sao <code>policy: local</code> rò gấp <code>N</code> lần qua <code>N</code> node gateway (và vì sao tự chia <code>limit / N</code> vỡ vụn dưới HTTP keep-alive/HTTP/2), vì sao <code>policy: cluster</code> không chạy được khi DB-less (<code>KONG_DATABASE=off</code>), và vì sao đếm phân tán phải dùng <code>policy: redis</code> hoặc script Lua nguyên tử <code>INCR</code> + <code>PEXPIRE</code> thay vì gọi rời <code>GET</code> / <code>INCR</code> / <code>EXPIRE</code> (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-3-2-redis-cum">Bài 3.2</a>).</li>
  <li>Tôi xử lý được cả hai kiểu lỗi của Redis — sập hẳn lẫn treo chậm kiểu hố đen TCP (brownout): trên plugin <code>rate-limiting</code> Lua của <code>kong:3.9</code> OSS thì siết <code>redis_timeout</code> ngắn (vd 100–200 ms), dùng Redis có HA (tính sẵn sàng cao) và tách <code>fault_tolerant</code> theo từng route (<code>true</code> mở cửa fail-open cho tuyến đọc công khai còn <code>false</code> đóng cửa fail-closed trả <code>500</code> cho tuyến ghi/tốn phí như AI); còn với limiter tự viết bằng Node/<code>ioredis</code> thì tắt thêm <code>enableOfflineQueue: false</code> và bọc cầu dao ngắt mạch ngắn (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-3-2-redis-cum">Bài 3.2</a>).</li>
  <li>Tôi thi hành gói Free/Pro/Enterprise hoàn toàn từ hồ sơ Consumer phía máy chủ (bỏ qua header <code>X-Plan</code> giả từ client), kiểm cửa sổ ngắn và quota ngày trong một lệnh nguyên tử để request <code>429</code> burst không đốt oan quota ngày, chỉ lưu số lượt đã dùng trong Redis để nâng gói Free → Pro giữa ngày có hiệu lực ngay mà vẫn giữ đúng lượt đã tiêu, và tính điểm nặng/nhẹ bằng <code>response-ratelimiting</code> (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-3-3-quota-goi">Bài 3.3</a>).</li>
  <li>Tôi biết liệt kê tên đầy đủ từng header (vd <code>Retry-After</code>, <code>RateLimit-Limit</code>, <code>RateLimit-Remaining</code>, <code>RateLimit-Reset</code>, <code>X-RateLimit-Limit-Minute</code>, <code>X-RateLimit-Remaining-Minute</code>, <code>X-RateLimit-Remaining-Day</code> — vì CORS không hỗ trợ ký tự đại diện tiền tố <code>X-RateLimit-*</code>) trong <code>Access-Control-Expose-Headers</code> cho trình duyệt SPA, đồng thời bật riêng <code>hide_client_headers: true</code> trên <code>/api/auth/login</code>, và viết client thông minh chỉ thử lại <code>429</code> ngắn hạn kèm độ trễ cộng thêm dương (positive jitter: <code>retryAfter + random(0, jitterMax)</code>, không bao giờ nhỏ hơn <code>Retry-After</code>) và dừng ngay khi gặp <code>DAILY_QUOTA_EXCEEDED</code> (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-3-3-quota-goi">Bài 3.3</a>).</li>
  <li>Tôi đặt được giới hạn cỡ body theo từng route (<code>413</code>/<code>411</code> — hiểu rõ <code>request-size-limiting</code> trên Kong vẫn đọc body <code>Transfer-Encoding: chunked</code> khi <code>require_content_length: false</code> nhưng phải nạp body vào RAM/tệp tạm để đếm nên cần trần chặt theo route, <code>require_content_length: true</code> trả <code>411</code> trên login và trần Nginx <code>client_max_body_size</code>, bên cạnh bộ đếm byte luồng ở proxy tự viết — đồng thời đẩy file lớn qua Presigned URL lên Object Storage), chống credential stuffing phân tán bằng đếm <code>401</code> theo tài khoản + thử thách bước hai (step-up challenge: CAPTCHA/MFA) thay vì khoá cứng 24 giờ (còn <code>hide_client_headers: true</code> là biện pháp riêng để không lộ ngưỡng trên login), cô lập tuyến lỗi bằng <code>request-termination</code> (<code>503</code>), đưa webhook hợp lệ vào danh sách <code>allow</code> của <code>bot-detection</code> và tách rạch ròi ranh giới Edge WAF (SQLi/XSS), API Gateway và kiểm <code>403</code> BOLA (lỗi phân quyền mức đối tượng) trong backend (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-3-4-kich-thuoc-bot">Bài 3.4</a> &amp; <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-3-5-lab">Lab 3</a>).</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — hai câu người học Chương 3 hay chọn nhầm nhất.</strong> Thứ nhất, đánh giá thấp pha treo chậm và phép tính thử lại: bật <code>fault_tolerant: true</code> <em>không</em> cứu được worker Kong khi Redis rơi vào hố đen TCP (brownout) nếu <code>redis_timeout</code> vẫn dài vài giây — mọi worker sẽ đứng chờ chạm ngưỡng rồi nghẽn dây chuyền (còn ở limiter tự viết bằng Node/<code>ioredis</code>, quên cầu dao ngắt mạch ngắn và <code>enableOfflineQueue: false</code> càng làm dồn hàng lệnh). Tương tự, áp công thức full jitter <code>random(0, Retry-After)</code> làm client thức dậy <em>trước</em> lúc cửa sổ gateway mở lại rồi hứng thêm một loạt <code>429</code>; luôn phải cộng thêm <em>positive jitter</em> (độ trễ ngẫu nhiên dương) lên trên <code>Retry-After</code>. Thứ hai, trộn lẫn các tầng bảo vệ: nâng trần body toàn cục lên 50 MB chỉ vì một tuyến tải tệp sẽ phơi bày <code>/api/auth/login</code> trước bom JSON/chunked gây cạn RAM, và bật <code>bot-detection</code> + <code>request-size-limiting</code> vẫn để lọt gói SQL injection 80 byte giả <code>User-Agent</code> trình duyệt nếu thiếu Edge WAF và truy vấn tham số hoá ở backend.</p></div>

<h3>Ôn nhanh mạch Chương 3</h3>
<p>Nhìn lại năm chặng xây lá chắn bảo vệ hệ thống của Chương 3 — tám câu kiểm tra sẽ đi lần lượt theo đúng mạch này:</p>
<div class="lz-flow">
  <div class="lz-step">
    <span class="lz-k">3.1 · Thuật toán</span>
    <span class="lz-t">Chọn theo route, vá mép cửa sổ</span>
    <span class="lz-d">Xếp chồng <code>second</code> + <code>minute</code> trên Fixed Window của Kong OSS, tránh bẫy RAM <code>O(limit)</code> của ZSET Log, và dùng mẫu tự viết/gateway khác cho Token Bucket hoặc hàng đợi Leaky Bucket nông.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">3.2 · Cụm Redis</span>
    <span class="lz-t">Đếm nguyên tử, sống qua brownout</span>
    <span class="lz-d">Dùng <code>policy: redis</code> (tránh <code>local</code> chia <code>limit/N</code> hay <code>cluster</code> khi DB-less) với <code>redis_timeout</code> ngắn, Redis có HA và phân tách fail-open/fail-closed theo tuyến (thêm Lua/cầu dao ở limiter Node tự viết).</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">3.3 · Gói &amp; 429</span>
    <span class="lz-t">Phân gói chuẩn, báo giờ rõ ràng</span>
    <span class="lz-d">Gắn Free/Pro theo Consumer (bỏ qua <code>X-Plan</code>), không đốt oan quota ngày khi bị <code>429</code> burst, liệt kê rõ tên header <code>RateLimit</code>/<code>X-RateLimit</code> + <code>Retry-After</code> trong CORS và chỉ retry <code>429</code> ngắn kèm positive jitter.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">3.4 · Cỡ body, Bot &amp; WAF</span>
    <span class="lz-t">Chặn lạm dụng, giữ đúng ranh giới</span>
    <span class="lz-d">Siết cỡ body theo từng route (trần chặt + <code>require_content_length</code> / trần Nginx cho <code>chunked</code>), tách upload sang Object Storage, dùng step-up challenge thay khoá cứng và ghép Gateway với Edge WAF + kiểm BOLA ở app.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">3.5 · Lab 3 &amp; Mốc 3</span>
    <span class="lz-t">Kiểm định trọn vòng dưới tải thật</span>
    <span class="lz-d">Chứng minh nguyên tử trên cụm 2 node Redis, hồi phục sau brownout, nâng gói nóng Free → Pro, cầu dao <code>request-termination</code> (<code>503</code>) và ranh giới Edge WAF bằng mũi thử <code>curl</code> thật.</span>
  </div>
</div>

<p>Làm xong và đạt từ 7/8 trở lên, bạn sẵn sàng bước thẳng sang <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-4-1-bien-doi">Bài 4.1 — Biến đổi request và response</a> để học cách thêm/bỏ header, chỉnh payload ở cổng vào — và biết ranh giới khi nào tuyệt đối không nên biến đổi ở gateway.</p>

<a class="link-card" href="https://developer.konghq.com/plugins/rate-limiting/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Kong Gateway — Plugin Rate Limiting</span><span class="lc-sub">Tài liệu chính thức về các chế độ đếm (local, cluster, redis), fault_tolerant, hide_client_headers, họ header RateLimit-* / X-RateLimit-* và ranh giới OSS với Enterprise.</span></span>
</a>
<a class="link-card" href="https://datatracker.ietf.org/doc/html/rfc6585" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">RFC 6585 — Mã trạng thái HTTP bổ sung (429 Too Many Requests)</span><span class="lc-sub">Chuẩn IETF định nghĩa mã HTTP 429 Too Many Requests và cách dùng header Retry-After xuyên suốt Chương 3.</span></span>
</a>
<a class="link-card" href="https://api-security.owasp.org/editions/2023/en/0x11-t10" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">OWASP API Security Top 10 (2023)</span><span class="lc-sub">Danh mục chuẩn về API1 (BOLA), API4 (Unrestricted Resource Consumption — tiêu thụ tài nguyên không giới hạn) và API6 (lạm dụng luồng nghiệp vụ nhạy cảm).</span></span>
</a>
</div>
`,
      quiz: {
        "timeLimitSeconds": 720,
        "questions": [
          {
            "question": "On kong:3.9 OSS (DB-less), POST /api/bookings sets rate-limiting to minute: 60. A script sends 60 requests at 10:00:59 and 60 more at 10:01:00 — all 120 pass in 2 seconds. A teammate proposes a Redis ZSET Sliding Window Log storing every request timestamp (including 429s) for 100k keys x 1,000 req/min on a 6 GB VPS. What is the right diagnosis and fix?|||Trên kong:3.9 OSS (DB-less), POST /api/bookings đặt rate-limiting là minute: 60. Một script bắn 60 request lúc 10:00:59 và 60 request lúc 10:01:00 — cả 120 lọt qua trong 2 giây. Đồng đội đề xuất dùng Sliding Window Log (nhật ký cửa sổ trượt) bằng Redis ZSET lưu mốc mọi request (kể cả 429) cho 100k khoá x 1.000 lượt/phút trên VPS 6 GB. Chẩn đoán và cách sửa đúng?",
            "options": [
              "kong:3.9 OSS rate-limiting already uses Sliding Window Counter, so this spike is a clock-drift bug; switch to rate-limiting-advanced (bundled free in kong:3.9 OSS) to block 2x boundary bursts without extra RAM|||Plugin rate-limiting của kong:3.9 OSS vốn dùng Sliding Window Counter nên đây là lỗi lệch đồng hồ; hãy đổi sang rate-limiting-advanced (có sẵn miễn phí trong kong:3.9 OSS) để chặn đỉnh 2x mà không tốn thêm RAM",
              "kong:3.9 OSS uses Fixed Window (2x edge burst) — stack second + minute or use O(1) Sliding Window Counter (Lua/Enterprise); Log needs O(limit) RAM (>= 1.5 GB raw, ~7.6–10 GB in Redis ZSET at 80–100 B/entry, > 6 GB) and logging 429s locks keys out|||kong:3.9 OSS dùng Fixed Window (hở mép 2x) — xếp chồng second + minute hoặc dùng Sliding Window Counter O(1) (Lua/Enterprise); Log tốn O(limit) RAM (>= 1,5 GB thô, khoảng 7,6–10 GB trong Redis ZSET ở 80–100 B/phần tử, vượt 6 GB) và lưu 429 gây khoá cứng",
              "kong:3.9 OSS uses Fixed Window (2x edge burst), so Sliding Window Log in a Redis ZSET is the right fix: it needs only O(1) RAM per key on a 6 GB VPS and storing rejected 429 timestamps guarantees aggressive bots stay locked out|||kong:3.9 OSS dùng Fixed Window (hở mép 2x), nên Sliding Window Log bằng Redis ZSET là cách sửa chuẩn: nó chỉ tốn O(1) RAM mỗi khoá trên VPS 6 GB và lưu luôn mốc request bị chặn 429 giúp khoá chặt mọi bot gọi liên tục",
              "kong:3.9 OSS uses Fixed Window (2x edge burst); keep only minute: 60 and add a second Kong node with policy: local so the 120-request boundary spike splits evenly across both nodes and triggers 429s automatically|||kong:3.9 OSS dùng Fixed Window (hở mép 2x); giữ nguyên minute: 60 rồi thêm một node Kong thứ hai chạy policy: local để đợt 120 request ở mép chia đôi sang hai máy và tự kích hoạt 429 đều trên cả hai node"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "B is right: kong:3.9 OSS rate-limiting implements Fixed Window (vulnerable to 2x bursts across the 10:00:59/10:01:00 boundary). On OSS you shrink that spike by stacking a short second limit alongside minute, or you move to O(1)-RAM Sliding Window Counter (via custom Redis Lua or paid Enterprise rate-limiting-advanced — not free in kong:3.9 OSS as A claims). Sliding Window Log stores every timestamp (O(limit) RAM): for 100k keys x 1,000 req/min that is >= 1.5 GB raw (Node number-array lower bound) and roughly 7.6–10 GB in a real Redis ZSET (80–100 B/entry), blowing past a 6 GB VPS — and recording rejected 429 timestamps lets an attacker keep a key permanently locked out (making C wrong). Adding a second local node (D) doubles the leak instead of fixing it. A is the most tempting trap because learners often assume rate-limiting-advanced ships with kong:3.9 OSS.|||B đúng: plugin rate-limiting trên kong:3.9 OSS dùng Fixed Window nên hở mép tới 2x ở ranh giới 10:00:59/10:01:00. Trên OSS bạn thu hẹp đỉnh này bằng cách xếp chồng ngưỡng second ngắn bên cạnh minute, hoặc dùng Sliding Window Counter tốn O(1) RAM (tự viết Lua Redis hoặc bản trả phí Enterprise rate-limiting-advanced — không có miễn phí trong kong:3.9 OSS như A nêu). Sliding Window Log lưu từng dấu thời gian nên tốn O(limit) RAM: với 100k khoá x 1.000 lượt/phút đã là >= 1,5 GB thô (cận dưới mảng số trong Node), còn trong Redis ZSET thật tốn khoảng 7,6–10 GB (80–100 B/phần tử), vượt hẳn VPS 6 GB RAM — và ghi cả mốc của request 429 sẽ giúp kẻ tấn công khoá cứng khoá hợp lệ mãi mãi (khiến C sai). Thêm node policy: local (D) chỉ làm rò gấp đôi. A là bẫy dễ nhầm nhất vì nhiều người tưởng rate-limiting-advanced có sẵn trong kong:3.9 OSS."
          },
          {
            "question": "LabFlow's mobile app fires 4 parallel GET calls on home-screen load and wants 0 ms wait, while POST /api/ai/ask sits behind Cloudflare (which cuts requests after ~100–125 s with 524) and must pace calls to an LLM at 1 req/200 ms. An engineer assigns a Leaky Bucket queue of depth 1,000 to BOTH routes. What goes wrong and how should you assign algorithms?|||App di động LabFlow gọi song song 4 API GET khi mở màn hình chính và cần phản hồi chờ 0 ms, còn POST /api/ai/ask đứng sau Cloudflare (cắt request quá ~100–125 giây bằng lỗi 524) cần điều nhịp gọi LLM đúng 1 request/200 ms. Kỹ sư gán hàng đợi Leaky Bucket (xô rò rỉ) sâu 1.000 chỗ cho CẢ HAI tuyến. Chuyện gì hỏng và chọn thuật toán ra sao?",
            "options": [
              "Keep the 1,000-slot Leaky Bucket queue on the 4 home-screen GET calls so responses drain in strict order, and assign Token Bucket to POST /api/ai/ask so the LLM receives bursty batches faster during peak traffic|||Giữ nguyên hàng đợi Leaky Bucket sâu 1.000 chỗ cho 4 API GET màn hình chính để dữ liệu trả về đúng thứ tự, còn gán Token Bucket cho POST /api/ai/ask để cổng LLM nhận từng đợt bùng nổ nhanh hơn khi cao điểm",
              "Use Token Bucket for the 4 home-screen GET calls to absorb the 0 ms burst, and keep the 1,000-slot Leaky Bucket queue on POST /api/ai/ask because deeper queues lower 429 rates without triggering Cloudflare 524 timeouts|||Dùng Token Bucket cho 4 API GET màn hình chính để hấp thụ bùng nổ 0 ms, và giữ nguyên hàng đợi Leaky Bucket sâu 1.000 chỗ cho POST /api/ai/ask vì hàng đợi càng sâu càng giảm tỉ lệ 429 mà không đụng lỗi 524 Cloudflare",
              "Use Token Bucket (driven by a background thread refilling tokens every millisecond) for the 4 GET calls, and Fixed Window 1-minute on POST /api/ai/ask to guarantee strict 200 ms spacing between every LLM request|||Dùng Token Bucket (chạy một luồng nền cộng xu mỗi mili-giây) cho 4 API GET màn hình chính, và dùng Fixed Window 1 phút cho POST /api/ai/ask để đảm bảo giãn nhịp đều đúng 200 ms giữa mỗi lời gọi LLM",
              "A 1,000-slot queue waits up to ~200 s (hitting Cloudflare 524) and delays GETs; use lazy-refill O(1) Token Bucket for GETs and a shallow Leaky Bucket queue (fast 429 on overflow) for POST /api/ai/ask|||Hàng đợi 1.000 chỗ trễ tới ~200 giây (đụng 524 Cloudflare) và làm chậm 4 API GET; cần dùng Token Bucket hồi xu lười O(1) cho GET và hàng đợi Leaky Bucket nông (tràn trả 429 ngay) cho POST /api/ai/ask"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "D is right: a 1,000-slot queue draining at 1 req/200 ms holds tail requests for up to 200 seconds — far past Cloudflare's ~100–125 s threshold (causing 524 timeouts, making B wrong) — and unnecessarily queues the 4 interactive home-screen reads (making A wrong). Use Token Bucket (with capacity >= 4 and O(1) lazy refill computed on request arrival, no per-millisecond background thread needed as C claims) so interactive reads finish with 0 ms wait, and pair POST /api/ai/ask with a shallow Leaky Bucket queue that paces traffic steadily and returns 429 immediately once full (Fixed Window 1-minute in C still lets bursts hit the LLM at once). Note: a queued Leaky Bucket (like Token Bucket) is a custom pattern (Node/Lua) or another gateway's feature (such as Nginx limit_req), not a built-in option of kong:3.9 OSS rate-limiting (which returns 429 immediately). B is the most tempting trap because keeping a deep queue looks user-friendly until you multiply queue depth by drain time against proxy timeouts.|||D đúng: hàng đợi 1.000 chỗ xả 1 request/200 ms có thể giữ request cuối tới 200 giây — vượt xa ngưỡng ~100–125 giây của Cloudflare (gây hàng loạt lỗi 524, khiến B sai) — đồng thời làm chậm oan 4 lời gọi đọc lúc mở màn hình (khiến A sai). Hãy dùng Token Bucket (capacity >= 4, tính hồi xu lười O(1) ngay lúc request tới chứ không cần luồng nền mỗi mili-giây như C nêu) cho tuyến đọc để chờ 0 ms, và dùng hàng đợi Leaky Bucket NÔNG cho POST /api/ai/ask để điều nhịp đều rồi trả 429 ngay khi đầy (Fixed Window 1 phút ở C vẫn để cả đợt bùng nổ đập thẳng vào LLM). Lưu ý: Leaky Bucket có hàng đợi là mẫu tự viết (Node/Lua) hoặc gateway khác (như Nginx limit_req), không phải tuỳ chọn của plugin rate-limiting mã nguồn mở trên kong:3.9 (plugin này trả 429 ngay). B là bẫy dễ nhầm nhất vì hàng đợi sâu nghe có vẻ thân thiện cho tới khi bạn nhân độ sâu với nhịp xả rồi đối chiếu ngưỡng timeout của Cloudflare."
          },
          {
            "question": "You scale kong:3.9 (DB-less, KONG_DATABASE=off) to 3 nodes behind a Load Balancer with a 60 req/min/Consumer cap. Three teammates suggest: (1) policy: local at 20/min per node; (2) policy: cluster; (3) custom Redis code calling GET, then INCR, then EXPIRE separately. Why do all three fail, and what works?|||Bạn mở rộng kong:3.9 (DB-less, KONG_DATABASE=off) lên 3 node sau Load Balancer với trần 60 lượt/phút/Consumer. Ba đồng đội gợi ý: (1) policy: local đặt 20/phút mỗi node; (2) policy: cluster; (3) tự viết mã Redis gọi rời GET, rồi INCR, rồi EXPIRE. Vì sao cả ba đều hỏng và cách đúng là gì?",
            "options": [
              "(1) skews under keep-alive/HTTP/2 (early 429 at #21); (2) cluster needs a DB (fails DB-less); (3) races and risks TTL-less keys — use policy: redis or atomic Lua INCR + PEXPIRE|||(1) lệch do keep-alive/HTTP/2 (429 sớm ở lượt 21); (2) cluster đòi DB nên hỏng ở DB-less; (3) hở tranh chấp và dễ sót khoá không TTL — dùng policy: redis hoặc Lua INCR + PEXPIRE",
              "(1) breaks under keep-alive/HTTP/2 skew and (3) has GET/INCR race conditions; however, (2) policy: cluster works natively in kong:3.9 DB-less by syncing counters peer-to-peer between Kong nodes without a database|||(1) gãy do keep-alive/HTTP/2 và (3) hở tranh chấp GET/INCR; tuy nhiên (2) policy: cluster chạy trực tiếp được ở kong:3.9 DB-less nhờ các node Kong tự đồng bộ bộ đếm ngang hàng không cần CSDL",
              "(2) fails in DB-less and (3) has race conditions; however, (1) policy: local set to limit / N (20/min per node) always enforces 60/min accurately because the Load Balancer round-robins every HTTP/2 request evenly|||(2) hỏng khi DB-less và (3) hở tranh chấp; tuy nhiên (1) policy: local đặt limit / N (20/phút mỗi node) luôn giữ đúng 60/phút vì Load Balancer chia vòng tròn đều từng request trên kết nối HTTP/2",
              "(1) and (2) both fail in a DB-less cluster; however, (3) calling GET, INCR, and EXPIRE separately from 3 gateway nodes is already atomic because Redis executes commands on a single thread, so Lua is unnecessary|||(1) và (2) đều hỏng trên cụm DB-less; tuy nhiên (3) gọi rời GET, INCR và EXPIRE từ 3 node gateway đã tự nguyên tử vì Redis xử lý từng lệnh trên một luồng duy nhất, nên không cần viết script Lua"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "A is right: (1) dividing limit / N on policy: local fails because HTTP/1.1 keep-alive and HTTP/2 multiplexing pin one client to a single node, hitting 429 at request #21 (making C wrong); (2) Kong's policy: cluster stores counters in PostgreSQL and cannot run when KONG_DATABASE=off (making B wrong); (3) separate GET, INCR, and EXPIRE commands interleave across 3 nodes even though Redis is single-threaded per command, causing race conditions and permanent TTL-less keys if a node crashes between INCR and EXPIRE (making D wrong). Use policy: redis on Kong or an atomic Lua script running INCR + PEXPIRE in one step. B is the most tempting trap because the name \"cluster\" sounds like peer-to-peer node syncing without a DB.|||A đúng: (1) chia limit / N trên policy: local bị vỡ vì HTTP/1.1 keep-alive và HTTP/2 multiplexing ghim một client vào đúng một node khiến họ ăn 429 ngay lượt #21 (khiến C sai); (2) policy: cluster của Kong ghi bộ đếm vào PostgreSQL nên không chạy được khi KONG_DATABASE=off (khiến B sai); (3) gọi tách rời GET, INCR và EXPIRE bị xen kẽ giữa 3 node dù từng lệnh Redis chạy đơn luồng, vừa gây tranh chấp vừa dễ để lại khoá không có TTL nếu node sập giữa INCR và EXPIRE (khiến D sai). Cách chuẩn là dùng policy: redis trên Kong hoặc script Lua nguyên tử chạy INCR + PEXPIRE trong một lượt. B là bẫy dễ nhầm nhất vì chữ \"cluster\" nghe như các node Kong tự đồng bộ với nhau không cần CSDL."
          },
          {
            "question": "Your kong:3.9 OSS (DB-less) cluster uses rate-limiting with policy: redis, fault_tolerant: true, and a 5-second redis_timeout. Suddenly, network traffic to Redis hits a TCP blackhole brownout (packets hang instead of failing fast). Meanwhile, you must configure Redis-down policy for public GET /api/rooms and paid POST /api/ai/ask. What happens and how do you harden it?|||Cụm kong:3.9 OSS (DB-less) dùng rate-limiting với policy: redis, fault_tolerant: true và redis_timeout 5 giây. Bỗng mạng tới Redis dính brownout kiểu hố đen TCP (gói tin treo im thay vì báo lỗi ngay). Đồng thời bạn cần cấu hình chính sách khi Redis chết cho tuyến đọc công khai GET /api/rooms và tuyến tốn phí POST /api/ai/ask. Hậu quả và cách gia cố?",
            "options": [
              "fault_tolerant: true bypasses Redis within 1 ms during a TCP blackhole regardless of redis_timeout; keep fault_tolerant: true on BOTH GET /api/rooms and POST /api/ai/ask so end users never encounter HTTP 500 errors|||fault_tolerant: true tự bỏ qua Redis trong 1 ms khi dính hố đen TCP bất kể redis_timeout bao nhiêu; nên giữ fault_tolerant: true cho CẢ GET /api/rooms lẫn POST /api/ai/ask để người dùng không bao giờ thấy mã 500",
              "Every request stalls for 5 s until workers exhaust; fix by raising redis_timeout to 15 s so Redis has time to recover, and set fault_tolerant: false on BOTH GET /api/rooms and POST /api/ai/ask for uniform safety|||Mọi request đều treo 5 giây làm cạn worker; sửa bằng cách tăng redis_timeout lên 15 giây để chờ Redis kịp hồi phục, và đặt fault_tolerant: false cho CẢ GET /api/rooms lẫn POST /api/ai/ask để đồng nhất an toàn",
              "Requests stall 5 s and exhaust workers; on Kong set a short redis_timeout (100–200 ms), HA Redis, fail-open (true) on GET /api/rooms, and fail-closed (false -> 500) on POST /api/ai/ask (breaker/offline queue apply only to custom Node/ioredis)|||Request treo 5 giây làm cạn worker; trên Kong đặt redis_timeout ngắn (100–200 ms), Redis HA, mở cửa (true) cho GET /api/rooms và đóng cửa (false -> 500) cho POST /api/ai/ask (cầu dao và offline queue chỉ áp dụng cho limiter tự viết Node/ioredis)",
              "Requests stall 5 s under policy: redis; fix kong:3.9 DB-less by switching to policy: cluster to remove the Redis dependency altogether, while keeping fault_tolerant: true on BOTH GET /api/rooms and POST /api/ai/ask so traffic stays online|||Request treo 5 giây dưới policy: redis; sửa kong:3.9 DB-less bằng cách chuyển sang policy: cluster để bỏ hẳn phụ thuộc Redis, đồng thời giữ fault_tolerant: true cho CẢ GET /api/rooms lẫn POST /api/ai/ask để mọi tuyến luôn chạy mượt"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "C is right: fault_tolerant: true only triggers AFTER the Redis call errors or times out — during a TCP blackhole brownout, a 5-second redis_timeout stalls every gateway worker for 5 seconds and collapses the gateway (making A wrong, and raising timeout to 15 s in B makes the stall 3x worse). Because kong:3.9 OSS rate-limiting runs in Lua (resty.redis), it has no built-in circuit breaker, offline command queue, or Leaky Bucket queue (those controls — a short circuit breaker and enableOfflineQueue: false — apply only to a custom Node/ioredis limiter). On Kong itself, harden with a short redis_timeout (100–200 ms), HA Redis, and route-specific fault_tolerant: fail-open (true) on public GET /api/rooms so browsing stays up, and fail-closed (false -> HTTP 500) on paid POST /api/ai/ask so LLM spend cannot run uncapped. Note also that tuning sync_rate (-1 or >= 0.02 with policy: redis in OSS rate-limiting) cuts Redis traffic on normal paths, but does not replace a short redis_timeout during a blackhole. D is wrong because policy: cluster requires a database and cannot run in DB-less mode (KONG_DATABASE=off), and keeping fault_tolerant: true on POST /api/ai/ask exposes paid LLM spend. A is the most tempting trap because learners often assume fault_tolerant: true skips Redis immediately without waiting for redis_timeout.|||C đúng: fault_tolerant: true chỉ có tác dụng SAU KHI lệnh Redis báo lỗi hoặc quá hạn — trong pha brownout hố đen TCP, redis_timeout 5 giây làm mọi worker gateway đứng chờ 5 giây rồi sập dây chuyền (khiến A sai, còn tăng timeout lên 15 giây ở B càng treo nặng gấp 3). Vì plugin rate-limiting của kong:3.9 OSS viết bằng Lua (resty.redis) nên không có sẵn cầu dao ngắt mạch, hàng đợi ngoại tuyến (offline queue) hay hàng đợi Leaky Bucket (cầu dao ngắn và enableOfflineQueue: false chỉ áp dụng cho limiter tự viết bằng Node/ioredis, còn Leaky Bucket có hàng đợi là mẫu tự viết hoặc gateway khác). Trên Kong, bạn gia cố bằng redis_timeout ngắn (100–200 ms), Redis có HA (tính sẵn sàng cao) và tách fault_tolerant theo từng route: mở cửa (true) cho GET /api/rooms để trang vẫn xem được, còn đóng cửa (false -> HTTP 500) cho POST /api/ai/ask để không đốt tiền LLM không phanh. Lưu ý thêm: tham số sync_rate (-1 hoặc >= 0,02 khi policy: redis trên rate-limiting mã nguồn mở) giúp giảm số lần gọi Redis lúc bình thường nhưng không thay thế được redis_timeout ngắn khi mạng treo. D sai vì policy: cluster cần cơ sở dữ liệu nên không chạy được ở DB-less (KONG_DATABASE=off) và để fault_tolerant: true cho tuyến AI làm hở chi phí. A là bẫy dễ nhầm nhất vì nhiều người tưởng bật fault_tolerant: true là Kong bỏ qua Redis ngay mà không chờ hết redis_timeout."
          },
          {
            "question": "LabFlow offers Free (3/min, 5/day) and Pro (10/min, 50/day). A Free user sends 6 rapid requests with header X-Plan: pro: on a buggy gateway they get Pro limits; after fixing that, requests #4–#6 get burst 429s yet still burn daily quota from 3 to 6. Also, when a Free user who used 5/5 upgrades to Pro mid-day, they expect immediate access. What design fixes all three?|||LabFlow có gói Free (3/phút, 5/ngày) và Pro (10/phút, 50/ngày). Khách Free gửi 6 request liên tiếp kèm header X-Plan: pro: gateway lỗi cho họ trần Pro; sửa xong thì request #4–#6 bị chặn 429 burst nhưng vẫn đốt quota ngày từ 3 lên 6. Ngoài ra, khi khách Free đã dùng 5/5 nâng lên Pro giữa ngày, họ muốn gọi tiếp ngay. Thiết kế nào sửa trọn cả ba?",
            "options": [
              "Trust the X-Plan header when sent by your own frontend app, run INCR dayKey before shortKey so no call goes uncounted, and store remaining quota (0) in Redis then delete that key to reset usage to 0 on upgrade|||Tin header X-Plan khi do chính frontend của bạn gửi lên, chạy INCR dayKey trước shortKey để không bỏ sót lượt, và lưu số lượt còn lại (0) trong Redis rồi xoá khoá về 0 khi khách nâng gói Free lên Pro",
              "Read tier from the server-side Consumer (ignore X-Plan), check burst + daily quota in ONE atomic Lua script (skip daily INCR on burst 429), and store used count in Redis so 5 < 50 works immediately on upgrade|||Tra gói từ Consumer máy chủ (bỏ qua X-Plan), kiểm burst + ngày trong MỘT script Lua nguyên tử (không trừ ngày khi bị 429 burst), và lưu lượt đã dùng trong Redis để 5 < 50 chạy ngay khi nâng gói",
              "Resolve the tier from the Consumer profile and run two separate Redis calls (INCR shortKey first, then INCR dayKey only if allowed), then wipe the Consumer's daily counter back to 0 whenever they upgrade to Pro|||Tra gói từ hồ sơ Consumer rồi chạy hai lệnh Redis tách rời (INCR shortKey trước, được phép mới INCR dayKey), sau đó đặt lại bộ đếm ngày của Consumer trong Redis về 0 mỗi khi họ nâng gói Free lên Pro",
              "Replace per-Consumer rate-limiting with a single global rate-limiting plugin using limit_by: header on X-Plan, so upgrading Free to Pro needs no Consumer lookup and burst 429 rejections never touch daily counters|||Thay rate-limiting theo Consumer bằng một plugin rate-limiting toàn cục duy nhất với limit_by: header đọc X-Plan, nhờ đó nâng gói Free lên Pro không cần tra Consumer và chặn burst không chạm bộ đếm ngày"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "B is right: plan tiers must come from server-side Consumer records (never client-supplied X-Plan headers as in A or D). Checking both the short burst window and daily quota inside ONE atomic Lua script prevents burst-rejected 429s from burning daily quota and avoids race conditions between two separate Redis calls (which makes C wrong). Storing the used count (5) in Redis and comparing dynamically against the active tier's cap (50) makes a mid-day Free-to-Pro upgrade work immediately while honestly preserving the 5 calls already consumed (wiping to 0 in C gifts free extra quota on every tier change). C is the most tempting trap because checking shortKey before dayKey sounds right, yet splitting into two non-atomic Redis calls plus resetting usage to 0 introduces both a race condition and quota inflation.|||B đúng: gói cước bắt buộc phải tra từ hồ sơ Consumer ở máy chủ (tuyệt đối không tin header X-Plan client tự gửi như A hay D). Kiểm tra cả cửa sổ ngắn lẫn quota ngày trong MỘT script Lua nguyên tử vừa không đốt oan quota ngày cho các request bị 429 burst, vừa tránh khe hở tranh chấp của hai lệnh Redis tách rời (khiến C sai). Lưu số lượt đã dùng (5) trong Redis rồi so động với trần gói mới (50) giúp nâng gói Free → Pro giữa ngày chạy ngay mà vẫn giữ đúng 5 lượt đã tiêu (xoá về 0 như C sẽ tặng miễn phí thêm quota). C là bẫy dễ nhầm nhất vì thứ tự kiểm shortKey trước dayKey nghe đúng, nhưng tách hai lệnh rời và xoá lượt đã dùng về 0 vừa hở tranh chấp vừa sai hạch toán gói."
          },
          {
            "question": "A browser SPA calling a cross-origin API sees HTTP 429 with Retry-After: 2 and X-RateLimit-Remaining-Day: 4 in Chrome DevTools Network, yet fetch() reads null for both headers. Meanwhile, the SDK retries every 429 with full jitter random(0, Retry-After) — even when the body says DAILY_QUOTA_EXCEEDED with Retry-After: 28800. What must you change?|||Một SPA trình duyệt gọi API khác nguồn thấy HTTP 429 kèm Retry-After: 2 và X-RateLimit-Remaining-Day: 4 trong tab Network của Chrome DevTools, nhưng fetch() trong JavaScript lại đọc ra null ở cả hai header. Đồng thời, SDK đang thử lại mọi mã 429 bằng full jitter random(0, Retry-After) — kể cả khi JSON báo DAILY_QUOTA_EXCEEDED với Retry-After: 28800. Cần sửa gì?",
            "options": [
              "Set hide_client_headers: false on every route (including /api/auth/login) so browser fetch() reads Retry-After and X-RateLimit-Remaining-Day without CORS changes, and keep full jitter random(0, Retry-After) to spread retries evenly across clients|||Đặt hide_client_headers: false trên mọi tuyến (kể cả /api/auth/login) để fetch() tự đọc được Retry-After và X-RateLimit-Remaining-Day không cần sửa CORS, rồi giữ full jitter random(0, Retry-After) để tản đều lượt thử lại giữa các client",
              "Set exposed_headers: [Retry-After, RateLimit-Limit, RateLimit-Remaining, RateLimit-Reset, X-RateLimit-Remaining-Day] in CORS and abort on DAILY_QUOTA_EXCEEDED, but keep full jitter random(0, Retry-After) on short 429s to avoid thundering herds|||Đặt exposed_headers: [Retry-After, RateLimit-Limit, RateLimit-Remaining, RateLimit-Reset, X-RateLimit-Remaining-Day] trong CORS và dừng khi gặp DAILY_QUOTA_EXCEEDED, nhưng giữ full jitter random(0, Retry-After) cho 429 ngắn để tránh bão gọi lại",
              "Add [Retry-After, RateLimit-Limit, RateLimit-Remaining, RateLimit-Reset, X-RateLimit-Remaining-Day] to Access-Control-Allow-Headers in CORS, and return 503 instead of 429 for exhausted daily quotas so the SDK retries cleanly after 8 hours|||Thêm [Retry-After, RateLimit-Limit, RateLimit-Remaining, RateLimit-Reset, X-RateLimit-Remaining-Day] vào Access-Control-Allow-Headers trong CORS, đồng thời đổi mã hết quota ngày từ 429 sang 503 để SDK tự thử lại mượt mà sau đúng 8 giờ",
              "Set exposed_headers: [Retry-After, RateLimit-Limit, RateLimit-Remaining, RateLimit-Reset, X-RateLimit-Limit-Minute, X-RateLimit-Remaining-Minute, X-RateLimit-Remaining-Day] in CORS, use positive jitter on short 429s, and abort on DAILY_QUOTA_EXCEEDED|||Đặt exposed_headers: [Retry-After, RateLimit-Limit, RateLimit-Remaining, RateLimit-Reset, X-RateLimit-Limit-Minute, X-RateLimit-Remaining-Minute, X-RateLimit-Remaining-Day] trong CORS, dùng positive jitter cho 429 ngắn và dừng khi gặp DAILY_QUOTA_EXCEEDED"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "D is right: browsers hide non-safelisted cross-origin response headers from JavaScript unless the server lists their exact names in Access-Control-Expose-Headers (exposed_headers in Kong's cors plugin). Note that CORS does NOT support prefix wildcards like X-RateLimit-* or RateLimit-* (writing * in prose is only shorthand; only standalone * exists, and standalone * does not work when requests send credentials), so list full header names explicitly. Access-Control-Allow-Headers in C controls request headers, not response headers, and hide_client_headers in A does not bypass CORS and must stay true on /api/auth/login. On the client, full jitter random(0, Retry-After) in B wakes half the clients BEFORE Retry-After expires and slams them into another 429; always use positive jitter (Retry-After + random(0, jitterMax)) for short bursts, and abort retries immediately (prompting upgrade) on DAILY_QUOTA_EXCEEDED or when Retry-After exceeds maxRetryWaitSec. B is the most tempting trap because its CORS and daily-quota fixes are right, while full jitter sounds standard from generic exponential backoff.|||D đúng: trình duyệt ẩn các header phản hồi khác nguồn khỏi mã JavaScript trừ khi máy chủ liệt kê tên đầy đủ của chúng trong Access-Control-Expose-Headers (trường exposed_headers của plugin cors trên Kong). Lưu ý rằng Access-Control-Expose-Headers KHÔNG hỗ trợ ký tự đại diện kiểu tiền tố như X-RateLimit-* hay RateLimit-* (chữ * trong tài liệu chỉ là cách viết gọn; chuẩn CORS chỉ có * đứng một mình và * đó không dùng được khi gửi credentials), nên phải ghi rõ từng tên header đầy đủ. Access-Control-Allow-Headers ở C dùng cho header request gửi lên, còn tắt hide_client_headers ở A không vượt qua CORS lại làm hở thông tin trên /api/auth/login. Phía client, full jitter random(0, Retry-After) ở B làm một nửa client thức dậy TRƯỚC khi hết Retry-After rồi đâm tiếp vào mã 429; luôn phải dùng positive jitter (Retry-After + random(0, jitterMax)) cho 429 ngắn hạn, và dừng retry ngay (mời nâng gói) khi gặp DAILY_QUOTA_EXCEEDED hoặc khi Retry-After vượt maxRetryWaitSec. B là bẫy dễ nhầm nhất vì hai vế CORS và quota ngày đều đúng, chỉ sai ở chỗ áp nhầm full jitter làm ngủ ít hơn Retry-After."
          },
          {
            "question": "After QA hits 413 uploading a 40 MB PDF to /api/reports/upload, a dev raises global Kong request-size-limiting to 50 MB (leaving require_content_length: false and Nginx client_max_body_size unlimited) and adds a rule on POST /api/auth/login: 5 wrong passwords from any IP locks the account for 24 hours against credential stuffing. What two critical flaws were introduced and how do you fix them?|||Sau khi QA gặp 413 lúc tải báo cáo PDF 40 MB lên /api/reports/upload, một dev nâng trần request-size-limiting toàn cục trên Kong lên 50 MB (để mặc định require_content_length: false và trần Nginx client_max_body_size không giới hạn) rồi thêm luật trên POST /api/auth/login: sai mật khẩu 5 lần từ mọi IP thì khoá cứng tài khoản 24 giờ để chống credential stuffing (nhồi mật khẩu lộ). Hai lỗ hổng chí mạng và cách sửa đúng?",
            "options": [
              "Keep the 50 MB global cap and enable require_content_length: true so oversized JSON bombs on /api/auth/login are rejected with HTTP 411, and keep the 24-hour hard lockout because distributed credential stuffing cannot be stopped any other way|||Giữ trần toàn cục 50 MB và bật thêm require_content_length: true để chặn bom JSON lớn trên /api/auth/login bằng mã 411, đồng thời giữ khoá cứng 24 giờ vì không còn cách nào khác để chặn credential stuffing phân tán qua nhiều IP",
              "Set tight per-route body caps and offload 40 MB PDFs via Presigned URLs to Object Storage, but keep the 24-hour hard lockout and expose X-RateLimit-Remaining on /api/auth/login so legitimate users know exactly how many attempts remain|||Đặt trần cỡ body chặt theo từng route và tách tệp PDF 40 MB qua Presigned URL lên Object Storage, nhưng giữ khoá cứng 24 giờ và mở sẵn X-RateLimit-Remaining trên /api/auth/login để người dùng thật biết chính xác còn bao nhiêu lần thử",
              "Cap body per route (require_content_length: true -> 411 on login, Nginx cap) + Presigned URLs; replace 24 h lockouts (Account Lockout DoS) with per-account 401 counting + step-up challenges (CAPTCHA/MFA), and separately hide login rate-limit headers|||Siết body theo route (require_content_length: true -> 411 ở login, trần Nginx) + Presigned URL; thay khoá cứng 24 giờ (Account Lockout DoS) bằng đếm 401 theo tài khoản + step-up challenge (CAPTCHA/MFA), và bật riêng hide_client_headers: true trên login",
              "Leaving require_content_length: false is harmless because HTTP/1.1 forbids chunked bodies on POST and Kong never buffers them; fix distributed credential stuffing by replacing per-account 401 tracking with Kong's bot-detection on /api/auth/login|||Để require_content_length: false là vô hại vì HTTP/1.1 cấm body chunked trên POST và Kong không nạp body vào RAM; sửa chống credential stuffing phân tán bằng cách thay đếm 401 theo tài khoản bằng plugin bot-detection trên /api/auth/login"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "C is right: raising a global cap to 50 MB exposes light JSON routes like /api/auth/login to memory-exhausting payloads (even with require_content_length: true in A, a 50 MB JSON request carrying Content-Length still reaches login). Note how Kong's request-size-limiting handles missing Content-Length (Transfer-Encoding: chunked, which IS valid on HTTP/1.1 POST — making D wrong): when require_content_length is false (default), Kong still reads the chunked body via ngx.req.read_body() to measure its size, which buffers the body into RAM/temp files first (unlike a naive custom proxy checking only Content-Length that lets chunked payloads slip through). Therefore, keep per-route caps tight (e.g. 2–4 KB on login), set require_content_length: true on login to reject missing Content-Length immediately with 411, cap Nginx nginx_http_client_max_body_size globally, and offload 40 MB PDFs directly to Object Storage (such as Cloudflare R2) via Presigned URLs. For login abuse, keep two controls distinct: (1) replace 24-hour hard lockouts (which cause Account Lockout DoS when attackers lock out victim accounts) with per-account 401 counting + step-up challenges (CAPTCHA/MFA) for untrusted IPs so legitimate owners can still sign in; (2) separately set hide_client_headers: true on /api/auth/login so rate-limit thresholds are not leaked to attackers (hiding headers alone neither replaces lockouts nor stops credential stuffing). B is the most tempting trap because its body-limit and Presigned URL advice is spot-on before keeping hard lockouts and exposing login rate-limit headers.|||C đúng: nâng trần toàn cục lên 50 MB phơi bày các tuyến JSON nhẹ như /api/auth/login trước gói tải ngốn RAM (kể cả khi bật require_content_length: true ở A, bom JSON 50 MB có sẵn header Content-Length vẫn đi qua). Cần hiểu đúng cách plugin request-size-limiting của Kong xử lý luồng thiếu Content-Length (Transfer-Encoding: chunked vốn hợp lệ trên POST HTTP/1.1 — khiến D sai): khi require_content_length để false (mặc định), request-size-limiting vẫn đọc cả body chunked qua ngx.req.read_body() để đo kích thước nhưng phải nạp body vào RAM/tệp tạm trước khi đếm (khác với proxy/middleware tự viết chỉ kiểm Content-Length vốn bỏ lọt hẳn luồng chunked). Vì vậy trần phải siết chặt theo từng route (vd 2–4 KB cho login), bật require_content_length: true trên login để trả 411 từ chối ngay khi thiếu Content-Length, đặt trần Nginx nginx_http_client_max_body_size, và đẩy tệp PDF 40 MB thẳng lên Object Storage (như Cloudflare R2) qua Presigned URL. Với tuyến đăng nhập, cần tách rạch ròi hai biện pháp: (1) thay khoá cứng 24 giờ (gây Account Lockout DoS khi kẻ xấu cố tình khoá tài khoản nạn nhân) bằng đếm 401 theo tài khoản và step-up challenge (CAPTCHA/MFA) cho IP lạ để chủ thật vẫn đăng nhập được; (2) bật hide_client_headers: true trên /api/auth/login là biện pháp riêng nhằm không lộ ngưỡng hạn mức cho kẻ tấn công (ẩn header không thay khoá cứng và không tự chống credential stuffing). B là bẫy dễ nhầm nhất vì phần cỡ body và Presigned URL hoàn toàn đúng nhưng lại giữ khoá cứng 24 giờ và để lộ header hạn mức ở tuyến đăng nhập."
          },
          {
            "question": "In Lab 3 red-team tests, kong:3.9 OSS has Redis rate-limiting, 8 KB request-size-limiting, bot-detection (blocking sqlmap/1.7), and request-termination (503) on a leaky legacy route. Yet an attacker sends an 80-byte SQLi JSON with User-Agent: Mozilla/5.0, and valid student sv-01 reads sv-02's job #99 — both reach the backend. Which conclusion is accurate?|||Trong kiểm định Red-Team Lab 3, kong:3.9 OSS đã bật rate-limiting Redis, request-size-limiting 8 KB, bot-detection (chặn sqlmap/1.7) và request-termination (503) cho tuyến cũ rò RAM. Nhưng kẻ tấn công đổi User-Agent thành Mozilla/5.0 gửi gói JSON 80 byte chứa SQLi, và sinh viên hợp lệ sv-01 đọc được đơn #99 của sv-02 — cả hai đều chạm backend. Kết luận nào đúng?",
            "options": [
              "Expected across layers: bot-detection only checks User-Agent (allow valid webhooks), and Kong skips SQLi parsing and ownership — add Edge WAF plus backend parameterized queries and 403 BOLA checks|||Đúng bản chất phân tầng: bot-detection chỉ lọc User-Agent (nhớ allow webhook hợp lệ), Kong không soi SQLi hay chủ bản ghi — cần ghép Edge WAF cùng truy vấn tham số hoá và kiểm 403 BOLA ở backend",
              "The leak shows 8 KB request-size-limiting is too wide and fault_tolerant stayed true; lowering the body limit to 512 bytes and tightening bot-detection regexes on kong:3.9 OSS replaces an Edge WAF completely|||Lọt cả hai mũi chứng tỏ request-size-limiting 8 KB quá rộng và để fault_tolerant: true; chỉ cần hạ trần body xuống 512 byte và viết regex chặt hơn trong bot-detection trên kong:3.9 OSS là thay hoàn toàn Edge WAF",
              "Placing an Edge WAF (such as Cloudflare WAF) in front of Kong blocks both the 80-byte SQL injection and sv-01 reading sv-02's job #99, allowing the backend service to drop its 403 BOLA ownership checks safely|||Đặt Edge WAF (như Cloudflare WAF) trước Kong sẽ chặn trọn cả gói SQL injection 80 byte lẫn việc sv-01 đọc đơn #99 của sv-02, giúp backend bỏ được bước kiểm quyền sở hữu 403 BOLA một cách an toàn",
              "Attach request-termination (503) permanently to every print route to stop SQLi, because Kong's bot-detection only activates deep SQL syntax inspection when switched from policy: local to policy: redis|||Gắn request-termination (503) cố định lên mọi tuyến đặt in để chặn SQLi, vì plugin bot-detection của Kong chỉ bật chế độ soi sâu cú pháp SQL khi chuyển từ policy: local sang policy: redis"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "A is right: Kong's bot-detection only matches User-Agent regexes (trivially bypassed by spoofing Mozilla/5.0, and risky for payment webhooks/uptime monitors unless added to allow), while rate-limiting and request-size-limiting count requests and bytes — they do not inspect SQL/XSS syntax inside an 80-byte JSON payload (making B wrong) or know database ownership. Defense in Depth requires four distinct layers: Edge DDoS + Edge WAF (SQLi/XSS, TLS fingerprinting) in front of the API Gateway, plus parameterized queries and 403 BOLA (Broken Object Level Authorization, OWASP API1:2023) inside the backend (neither Edge WAF nor Gateway can replace backend BOLA checks, making C wrong; and request-termination in D is an emergency circuit-breaker to shut down a broken route, not a SQLi filter). B is the most tempting trap because developers often try to turn Gateway regexes into a DIY WAF.|||A đúng: plugin bot-detection của Kong chỉ so khớp regex chuỗi User-Agent (dễ bị qua mặt bằng một dòng Mozilla/5.0, và dễ chặn nhầm webhook thanh toán/uptime monitor nếu quên đưa vào allow), còn rate-limiting và request-size-limiting chỉ đếm số request và số byte — không phân tích cú pháp SQL/XSS trong gói JSON 80 byte (khiến B sai) và không biết ai là chủ bản ghi trong CSDL. Phòng thủ nhiều lớp (Defense in Depth) đòi hỏi 4 tầng tách bạch: Edge DDoS + Edge WAF (soi SQLi/XSS, dấu vân tay TLS) đứng trước API Gateway, cùng truy vấn tham số hoá và kiểm quyền sở hữu 403 BOLA (OWASP API1:2023) ngay trong backend (cả Edge WAF lẫn Gateway đều không thay được bước kiểm BOLA trong app, khiến C sai; còn request-termination ở D là cầu dao khẩn cấp cắt hẳn tuyến lỗi chứ không phải bộ lọc SQLi). B là bẫy dễ nhầm nhất vì nhiều người hay cố viết regex trên Gateway để tự chế WAF."
          }
        ]
      },
    },
  ],
};
