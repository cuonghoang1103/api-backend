/**
 * system-design — Chapter 5 — Case study: a distributed rate limiter / Chương 5 — Case study: rate limiter phân tán
 * Soạn: Gemini Neon (agy gemini-4-neon-high) theo scratchpad agy-a-system-design/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật, URL GET 200, link bài có thật, chống trùng DA-CO.md)
 * · soát kiến thức Gemini Carbon (agy gemini-4-carbon-high). Ghép bằng ghep.mjs 2026-12-06T14:23. GIỮ slug + title chương (seeder neo bằng chúng).
 */
import G05_1 from './giang/sysd-05-1.mjs';
import G05_2 from './giang/sysd-05-2.mjs';
import G05_3 from './giang/sysd-05-3.mjs';
import G05_4 from './giang/sysd-05-4.mjs';
import G05_5 from './giang/sysd-05-5.mjs';

export default {
  title: "Chapter 5 — Case study: a distributed rate limiter|||Chương 5 — Case study: rate limiter phân tán",
  description: "Nếu đã học api-design Ch5.3: thuật toán — ở đây là thiết kế một dịch vụ giới hạn cho nhiều máy chủ.",
  lessons: [
    {
      title: "5.1 — Algorithms compared with numbers|||5.1 — So sánh thuật toán bằng số liệu",
      slug: "sysd-5-1-thuat-toan",
      type: "LESSON",
      isFreePreview: true,
      description: "So sánh 5 thuật toán rate limit (Fixed Window, Sliding Log, Sliding Window Counter, Token Bucket, GCRA) bằng số đo bộ nhớ, độ chính xác, kiểm soát xung và giới hạn theo trọng số chi phí cho hệ thống GateGuard.",
      content: `
${G05_1}
<div class="ml-en">
<span class="eyebrow">Chapter 5 · Lesson 5.1 · Case study: a distributed rate limiter</span>
<h2>Five rate-limiting algorithms compared with real memory, accuracy, and burst numbers</h2>
<p class="lead">Saying "put a rate limiter in front of the API" takes five seconds in an interview; choosing the wrong algorithm in production either lets <strong>2× boundary spikes</strong> crash your database, silently rejects legitimate users after a quiet pause, or burns <strong>dozens of times more Redis RAM</strong> than necessary (modeled linearly at ~74× at <code>limit = 100</code>, and in real Redis roughly <strong>25–35×</strong> under <code>listpack</code> encoding and <strong>&gt;100×</strong> once limits cross 128 into <code>skiplist</code>). In Chapter 5, we design <strong>GateGuard</strong> — a distributed rate-limiting service protecting <strong>LabFlow AI</strong> and <strong>LinkScale</strong> across 50 universities (<strong>10 million active keys</strong>, <strong>100,000 req/s peak</strong>, <strong>p99 &lt; 2 ms</strong> check overhead). In this opening lesson, you will model Redis cluster memory and cost, benchmark relative in-process state size and computation cost in Node.js, test all five algorithms (<strong>Fixed Window</strong>, <strong>Sliding Window Log</strong>, <strong>Sliding Window Counter</strong>, <strong>Token Bucket</strong>, and <strong>GCRA</strong>) head-to-head across four adversarial traffic patterns, and trace GCRA&#39;s single-timestamp math plus cost-weighted quotas by hand.</p>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/api-design/learn?lessonSlug=api-5-3-rate-limit">API &amp; System Design — 5.3 Rate limiting &amp; quotas</a> (basic in-memory token bucket for LabFlow bookings, <code>RateLimit</code> / <code>RateLimit-Policy</code> headers, <code>429 + Retry-After</code>, and the <code>trust proxy</code> trap), <a href="/courses/redis/learn?lessonSlug=rd-3-5-gioi-han-tan-suat">Redis — 3.5 Rate limiting, four ways</a> (Redis command patterns for rate limits), and <a href="/courses/nginx/learn?lessonSlug=nginx-7-1-limit-req">Nginx — 7.1 limit_req</a> (leaky-bucket burst modes at the proxy layer). This lesson does not repeat those foundations: it focuses entirely on comparing all five algorithms with measured memory, CPU, and accuracy numbers, plus <strong>GCRA</strong> and cost-weighted quotas.</p></div>

<p>The rest of Chapter 5 builds directly on the algorithm choice you make here: atomic Redis Lua scripts and clock sources (<a href="/courses/system-design/learn?lessonSlug=sysd-5-2-redis-lua">Lesson 5.2</a>), multi-node/multi-region sync and fail-open vs fail-closed (<a href="/courses/system-design/learn?lessonSlug=sysd-5-3-phan-tan">Lesson 5.3</a>), and edge vs gateway vs app placement (<a href="/courses/system-design/learn?lessonSlug=sysd-5-4-dat-dau">Lesson 5.4</a>).</p>

<h3>1. GateGuard requirements, scale, and why "just use Token Bucket" is incomplete</h3>

<p>Whenever a backend team needs to protect PostgreSQL connection pools, expensive AI gateways, or public endpoints from buggy loops and abusive bots, the first instinct is to drop in whichever rate-limiting middleware they remember from a tutorial. At small scale (a few hundred users on one VPS), almost any algorithm hides its flaws. At <strong>10 million active keys</strong> and <strong>100,000 req/s peak</strong>, the algorithm itself dictates three hard engineering numbers: <strong>how many gigabytes of Redis RAM you pay for every month</strong>, <strong>how big a burst can slip through to your downstream database</strong>, and <strong>whether legitimate bursty users get falsely blocked</strong>.</p>

<p><strong>Everyday analogy:</strong> Imagine five different security guards running the turnstile at a university auditorium allowed to admit <strong>10 people per 10 seconds</strong>:</p>
<ul>
  <li><strong>Fixed Window guard:</strong> clicks a mechanical counter and resets it to zero every time the wall clock hits <code>:00</code>, <code>:10</code>, <code>:20</code>. Simple — until a crowd rushes in at <code>09.5s</code> (10 people) and another 10 rush in at <code>10.5s</code>, dumping <strong>20 people inside 1 second</strong>.</li>
  <li><strong>Sliding Window Log guard:</strong> writes the exact millisecond of every entrant on a clipboard and crosses off anyone older than 10 seconds. 100% fair and exact — until 10 million visitors each need a 100-line clipboard and the guard runs out of paper (RAM).</li>
  <li><strong>Sliding Window Counter guard:</strong> keeps only two numbers (last 10-second count and current count) and estimates overlap proportionally. Tiny clipboard — but if all 10 people entered at <code>00.1s</code>, the guard mistakenly assumes they were spread evenly across the whole 10 seconds and turns away valid visitors at <code>12.0s</code>.</li>
  <li><strong>Token Bucket guard:</strong> drops 1 coin every second into a jar holding at most 10 coins; each entrant takes a coin. Absorbs sudden bursts cleanly — yet if a full jar empties at <code>t = 0</code> while new coins keep dropping in, up to <code>10 + 10 = 20</code> people can still pass across a 10-second span unless you shrink the jar.</li>
  <li><strong>GCRA guard:</strong> holds <strong>zero jars and zero clipboards</strong> — just stamps <strong>one single future timestamp</strong> (<code>TAT</code> — Theoretical Arrival Time) on the visitor&#39;s card saying when they are "caught up." That single integer enforces the exact same math as Token Bucket (or strict Leaky Bucket when burst = 1) in half the state.</li>
</ul>

<p>Before comparing code, let us pin down <strong>GateGuard&#39;s system requirements</strong> so every trade-off has a target number:</p>

<table>
  <thead>
    <tr>
      <th>Dimension</th>
      <th>Target for GateGuard (LabFlow AI + LinkScale)</th>
      <th>Why this number matters for algorithm choice</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>Active keys (<code>K</code>)</td>
      <td><strong>10,000,000</strong> keys (IPs, user IDs, API keys, tenant IDs)</td>
      <td>Every extra 100 B/key adds <strong>~0.93 GiB</strong> raw RAM (~1.86 GiB with a failover <strong>replica</strong> — a live copy of the primary Redis node, see <a href="/courses/redis/learn?lessonSlug=rd-11-1-nhan-ban">Redis 11.1</a> — and headroom).</td>
    </tr>
    <tr>
      <td>Peak check rate</td>
      <td><strong>100,000 req/s</strong> across all API gateways</td>
      <td>Each check must execute in <code>O(1)</code> time with minimal network round trips (1 RTT in <a href="/courses/system-design/learn?lessonSlug=sysd-5-2-redis-lua">Lesson 5.2</a>) across enough Redis shards.</td>
    </tr>
    <tr>
      <td>Latency SLO</td>
      <td><strong>p99 &lt; 2 ms</strong> added overhead per request</td>
      <td>Rate limiting sits on the synchronous hot path of every API call; minimizing network round trips and avoiding oversized structures keeps tail latency predictable.</td>
    </tr>
    <tr>
      <td>Quota tiers</td>
      <td>Standard <code>100 req/60s</code>, Enterprise <code>1,000 req/60s</code>, Auth/OTP <code>5 req/60s</code>, AI/Export weighted</td>
      <td>Algorithms whose RAM grows with <code>limit</code> collapse as soon as Enterprise tiers raise limits 10×.</td>
    </tr>
    <tr>
      <td>Burst &amp; fairness</td>
      <td>Block 2× boundary spikes; allow small polite bursts (e.g., page load firing 3–5 parallel API calls)</td>
      <td>Requires tunable burst capacity separate from sustained rate, plus exact <code>Retry-After</code> feedback.</td>
    </tr>
  </tbody>
</table>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Layer 1 · Edge &amp; Proxy</span><span class="lz-v">Cloudflare / nginx coarse flood defense and real client IP extraction (covered in <a href="/courses/system-design/learn?lessonSlug=sysd-5-4-dat-dau">Lesson 5.4</a>).</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 2 · GateGuard SDK</span><span class="lz-v">Stateless API servers extract key (user/API key/IP) + endpoint cost weight, call GateGuard, and emit <code>429 + Retry-After</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 3 · Algorithm + State</span><span class="lz-v"><strong>Focus of this lesson (5.1):</strong> what exact bytes live per key in Redis and how the math decides allow/reject + burst smoothing.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 4 · Atomic Sync &amp; Resilience</span><span class="lz-v">Atomic Redis Lua + server clock (<a href="/courses/system-design/learn?lessonSlug=sysd-5-2-redis-lua">Lesson 5.2</a>), multi-region batching &amp; fail-open/closed policy (<a href="/courses/system-design/learn?lessonSlug=sysd-5-3-phan-tan">Lesson 5.3</a>).</span></div>
</div>

<div class="note-ct"><p><strong>Real-world tie-in (<code>cuongthai.com</code>):</strong> On a single <strong>6 GB RAM VPS</strong> running Next.js, Express, PostgreSQL, and Redis together, memory is precious. Notice how <code>cuongthai.com</code> already protects its AI Q&amp;A feature with multi-window rules — questions per minute, questions per day, and daily per-IP limits (counting user questions rather than internal agent tool loops). Storing <code>O(1)</code> scalar counters or GCRA timestamps for those rules takes kilobytes; storing full timestamp logs per key across a bot scan would quickly compete with PostgreSQL and cache RAM.</p></div>

<h3>2. How the five algorithms actually work (and their Redis state layout)</h3>

<p>To compare the five algorithms fairly, look at <strong>two things simultaneously</strong>: (a) what state must be stored per key in Redis, and (b) what rule decides whether a request arriving at time <code>now</code> passes.</p>

<ol>
  <li><strong>Fixed Window Counter:</strong> Divide time into aligned buckets of length <code>W</code> via <code>bucket = Math.floor(now / W)</code>. Store <strong>1 integer counter</strong> per active key (<code>rl:fw:{key}:{bucket}</code>) with TTL = <code>W</code>. Increment and allow if <code>count &lt;= limit</code>. <em>Trade-off:</em> cheapest possible state, but resetting cleanly at every boundary lets an attacker fire <code>limit</code> requests right before the edge and <code>limit</code> right after = <strong>2× traffic in a fraction of a second</strong>. <em>Classic trap:</em> running <code>INCR</code> and <code>EXPIRE</code> as two separate commands leaves the key with <strong>no TTL forever</strong> if the app process crashes or the network drops right between them — locking that user out permanently! Always execute counter increment + TTL atomically via Lua (or <code>SET ... EX</code> on initialization), built in <a href="/courses/system-design/learn?lessonSlug=sysd-5-2-redis-lua">Lesson 5.2</a>.</li>
  <li><strong>Sliding Window Log:</strong> Store a Redis Sorted Set (<code>ZSET</code>) containing the exact timestamp (score) and a unique ID (member, so two requests in the same millisecond do not overwrite each other!) of every <em>accepted</em> request. On each arrival: remove entries with <code>score &lt;= now - W</code>, check <code>ZCARD &lt; limit</code>, and if allowed, insert <code>(now, reqId)</code>. <em>Trade-off:</em> mathematically <strong>100% exact</strong> over any rolling window of length <code>W</code>, zero boundary spike — but RAM grows linearly with <code>K × limit</code> and every check runs multiple ZSET operations (<code>O(log N + M)</code>).</li>
  <li><strong>Sliding Window Counter:</strong> Keep <strong>2 integer counters</strong> — the previous window&#39;s final count (<code>prev</code>) and the current window&#39;s count (<code>curr</code>). Compute the elapsed fraction of the current window <code>elapsed = now % W</code> and weight the previous window by the overlap ratio: <code>est = prev × (1 - elapsed / W) + curr</code>. Allow if <code>est &lt; limit</code>. <em>Trade-off:</em> constant <code>O(1)</code> memory (2 keys) and eliminates the 2× boundary cliff — <strong>but</strong> relies on a hidden assumption that traffic in the previous window was uniformly distributed. When traffic is clumped (bursty), it can either leak slightly (~10%) OR <strong>falsely reject valid requests</strong>!</li>
  <li><strong>Token Bucket:</strong> Store a Redis <code>Hash</code> with <strong>2 fields</strong>: <code>tokens</code> (remaining capacity, up to burst <code>B</code>) and <code>last_ts</code> (last refill timestamp). On each request, lazily add <code>(now - last_ts) × (limit / W)</code> tokens capped at <code>B</code>, then subtract <code>cost</code> if <code>tokens &gt;= cost</code>. <em>Trade-off:</em> constant <code>O(1)</code> memory, smooth recovery, and allows legitimate micro-bursts up to <code>B</code> — though storing two fields in a Hash uses slightly more memory and serialization work than a single scalar.</li>
  <li><strong>GCRA (Generic Cell Rate Algorithm):</strong> Originally standardized for ATM telecom switching (ITU-T) and now widely used in modern rate limiters (such as <code>redis-cell</code> and high-throughput API gateways), GCRA is mathematically <strong>equivalent to Token Bucket and Leaky Bucket (meter mode)</strong> while storing <strong>only ONE single timestamp per key</strong>: <code>TAT</code> (<strong>Theoretical Arrival Time</strong> — the earliest time the virtual bucket becomes completely full again). Define:
    <ul>
      <li><strong>Emission interval <code>T = W / limit</code></strong> (e.g., for <code>10 req / 10s</code>, <code>T = 1,000 ms</code> per request).</li>
      <li><strong>Burst tolerance <code>τ = (B - 1) × T</code></strong>, where <code>B</code> is the maximum number of back-to-back requests allowed instantly (so total burst budget in time units is <code>B × T = T + τ</code>).</li>
      <li>When a request of weight <code>cost</code> arrives at <code>now</code>: compute <code>base = Math.max(tat, now)</code>, <code>newTat = base + cost × T</code>, and <code>allowAt = newTat - B × T</code>. In plain words, <code>allowAt = newTat - B × T</code> means <strong>"this request is allowed to arrive at most <code>B × T</code> early relative to its new <code>TAT</code>"</strong> — arriving earlier than <code>allowAt</code> triggers a rejection.</li>
      <li>If <code>now &lt; allowAt</code>: <strong>reject with <code>429</code></strong>, do <strong>not</strong> modify <code>tat</code>, and compute the exact internal wait time <code>waitMs = Math.ceil(allowAt - now)</code> (in ms). Because standard HTTP <code>Retry-After</code> (RFC 9110) only accepts <strong>integer seconds</strong> (or an HTTP-date — never a <code>ms</code> unit!), your middleware must return <code>Retry-After: Math.ceil(waitMs / 1000)</code> (e.g., <code>700 ms</code> becomes <code>Retry-After: 1</code>); if clients need sub-second precision, add a custom header (such as <code>X-RateLimit-Reset-Ms</code>) or the <code>reset</code> parameter of the <code>RateLimit</code> header. Otherwise: <strong>allow</strong>, save <code>tat = newTat</code>, and set key expiry to <code>TTL = newTat - now</code> via <code>PEXPIREAT</code> (the Redis command that sets expiration to an exact Unix millisecond timestamp; see <a href="/courses/redis/learn?lessonSlug=rd-2-2-het-han">Redis 2.2</a>).</li>
    </ul>
    <p><em>Quick 3-line numerical example</em> (<code>T = 1,000 ms</code>, <code>B = 3</code> ⇒ <code>B × T = 3,000 ms</code>, 4 consecutive requests — full 8-request trace in §5):</p>
    <ul>
      <li><strong>#1 (<code>t = 0 ms</code>):</strong> <code>newTat = 0 + 1000 = 1000</code>, <code>allowAt = 1000 - 3000 = -2000</code> ⇒ <code>0 &gt;= -2000</code> → <strong>200 OK</strong>, save <code>TAT = 1000</code>.</li>
      <li><strong>#2 (<code>t = 100 ms</code>) &amp; #3 (<code>t = 200 ms</code>):</strong> push <code>TAT</code> to <code>2000</code> then <code>3000</code> (<code>allowAt = -1000</code>, then <code>0</code>) → both <strong>200 OK</strong>; all 3 burst slots are now used.</li>
      <li><strong>#4 (<code>t = 300 ms</code>):</strong> <code>newTat = 3000 + 1000 = 4000</code>, <code>allowAt = 4000 - 3000 = 1000</code> ⇒ <code>300 &lt; 1000</code> → <strong>429</strong>, leave <code>TAT = 3000</code>, internal wait <code>700 ms</code> → HTTP header <code>Retry-After: 1</code>.</li>
    </ul>
  </li>
</ol>

<p><strong>Note on Leaky Bucket — meter vs. queue:</strong> Textbooks often lump two distinct mechanisms under "Leaky Bucket." <strong>Leaky Bucket as a meter (policing)</strong> tracks a virtual level draining at a steady rate and <em>immediately rejects</em> overflow with <code>429</code> — this is mathematically identical to GCRA (and Token Bucket). <strong>Leaky Bucket as a queue (shaping)</strong> buffers excess requests in a FIFO queue and releases them downstream at a fixed pace — like Nginx <code>limit_req</code> <em>without</em> <code>nodelay</code> (<a href="/courses/nginx/learn?lessonSlug=nginx-7-1-limit-req">Nginx 7.1</a>) — trading extra latency for smooth outflow and only rejecting once the queue fills up.</p>

<p>Look at how each algorithm maps to a Redis key layout (notice the <code>{u_42}</code> hash-tag braces so all keys for user <code>u_42</code> land on the same Redis Cluster slot — explained in §7; <em>illustrative layout, not executed in this sandbox; <a href="/courses/system-design/learn?lessonSlug=sysd-5-2-redis-lua">Lesson 5.2</a> implements the atomic Lua scripts on a live Redis server</em>):</p>

<pre><code class="language-text"><span class="tok-comment"># Illustrative Redis state per active key (not run in sandbox; see Lesson 5.2 for atomic Lua)</span>
1. Fixed Window:    STRING  rl:fw:{u_42}:29810455     -&gt; "87"                       (1 scalar, TTL=60s)
2. Sliding Log:     ZSET    rl:sl:{u_42}              -&gt; { (1733500001020, "r1"),   (up to limit members!
                                                           (1733500001480, "r2"),    RAM grows O(K * limit))
                                                           ... 100 entries ... }
3. Sliding Counter: STRING  rl:sc:{u_42}:29810454     -&gt; "100"                      (2 keys on same slot:
                    STRING  rl:sc:{u_42}:29810455     -&gt; "12"                        prev + curr, TTL=120s)
4. Token Bucket:    HASH    rl:tb:{u_42}              -&gt; { tokens: "4.25",          (1 Hash, 2 fields)
                                                           last_ts: "1733500012500" }
5. GCRA:            STRING  rl:gcra:{u_42}            -&gt; "1733500018000"            (1 single integer TAT!
                                                                                     PEXPIREAT = TAT)</code></pre>

<p>Trace a single GCRA decision from start to finish before we run the benchmarks:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1 · Read</span><span class="lz-t">Fetch 1 scalar <code>TAT</code></span><span class="lz-d">Look up <code>rl:gcra:{key}</code>. If missing (idle user), treat <code>TAT = 0</code> so <code>base = now</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2 · Advance</span><span class="lz-t">Compute <code>newTat</code></span><span class="lz-d"><code>base = max(TAT, now)</code>, then <code>newTat = base + cost × T</code>. Idle time automatically "refills" the budget with no cron job.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3 · Gate</span><span class="lz-t">Compare <code>now</code> vs <code>allowAt</code></span><span class="lz-d">Compute <code>allowAt = newTat - B × T</code>. If <code>now &lt; allowAt</code>, the request arrived too early for the burst tolerance <code>τ</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4a · 429</span><span class="lz-t">Reject cleanly (no write)</span><span class="lz-d">Leave <code>TAT</code> untouched so retries never extend the ban. Compute internal <code>waitMs = ceil(allowAt - now)</code> and send HTTP <code>Retry-After: Math.ceil(waitMs / 1000)</code> (integer seconds, e.g., <code>700 ms</code> → <code>1</code>; add a custom header or <code>RateLimit</code> <code>reset</code> field if ms precision is needed).</span></div>
  <div class="lz-step"><span class="lz-k">Step 4b · 200</span><span class="lz-t">Commit <code>TAT</code> + TTL</span><span class="lz-d">Store <code>TAT = newTat</code> with <code>PEXPIREAT = newTat</code> (or TTL <code>ceil(newTat - now)</code>). Once idle until <code>TAT</code>, the key expires automatically at full capacity.</span></div>
</div>

<h3>3. Memory &amp; CPU benchmark: why Sliding Log collapses at scale</h3>

<p>Numbers first, opinions second. Demo 1 (<code>chay/sysd-5-1-thuat-toan/01-uoc-luong-bo-nho-5-thuat-toan.mjs</code>) models Redis cluster RAM and monthly cloud cost for GateGuard&#39;s <strong>10 million active keys</strong> (with <code>limit = 100 req/60s</code>, 2× replica/headroom multiplier, and a <code>$15/GiB/month</code> reference managed-Redis price), then measures real serialized payload bytes and CPU check throughput in Node.js across <strong>10,000 full keys</strong> and <strong>100,000 checks</strong>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sysd-5-1-thuat-toan/01-uoc-luong-bo-nho-5-thuat-toan.mjs (Redis sizing model &amp; GCRA hot loop)</span>
const REDIS_MODEL = {
  fixedWindow:    { label: &#39;Fixed Window&#39;,           bytesPerKey: () =&gt; 88 },
  slidingLogAvg:  { label: &#39;Sliding Log (TB 50%)&#39;,   bytesPerKey: (lim) =&gt; 96 + Math.round(lim * AVG_FILL_RATIO) * 64 },
  slidingLogMax:  { label: &#39;Sliding Log (100% day)&#39;, bytesPerKey: (lim) =&gt; 96 + lim * 64 },
  slidingCounter: { label: &#39;Sliding Counter&#39;,        bytesPerKey: () =&gt; 176 },
  tokenBucket:    { label: &#39;Token Bucket&#39;,           bytesPerKey: () =&gt; 144 },
  gcra:           { label: &#39;GCRA (1 TAT)&#39;,           bytesPerKey: () =&gt; 88 },
};

<span class="tok-comment">// GCRA O(1) check: one map lookup, two additions, one comparison</span>
const tat = m.get(k);
const base = Math.max(tat, now);
const newTat = base + T;
if (newTat - now &gt; W) return false;
m.set(k, newTat);
return true;</code></pre>

<div class="out">=== PHAN A: UOC LUONG RAM REDIS CHO 5 THUAT TOAN (GATEGUARD) ===
Gia dinh: 10,000,000 key hoat dong | Han muc 100 req/60s | Dinh 100,000 QPS | He so du phong x2 | Gia RAM $15/GiB/thang
Thuat toan                 |   B/key | RAM thuc (GiB) | Cum x2 (GiB) | Chi phi/thang | Do phuc tap
----------------------------------------------------------------------------------------------
Fixed Window               |      88 |           0.82 |         1.64 |           $25 | O(K)
Sliding Log (TB 50%)       |    3296 |          30.70 |        61.39 |          $921 | O(K * limit)
Sliding Log (100% day)     |    6496 |          60.50 |       121.00 |        $1,815 | O(K * limit)
Sliding Counter            |     176 |           1.64 |         3.28 |           $49 | O(K)
Token Bucket               |     144 |           1.34 |         2.68 |           $40 | O(K)
GCRA (1 TAT)               |      88 |           0.82 |         1.64 |           $25 | O(K)

--- Kiem chung do phinh khi han muc tang 10x (100 -&gt; 1,000 req/60s) ---
- Sliding Log (100% day, mo hinh): 60.50 GiB (limit=100) -&gt; 596.94 GiB (limit=1,000) [tang 9.9x]
- GCRA / Fixed Window (mo hinh):   0.82 GiB (limit=100) -&gt; 0.82 GiB (limit=1,000) [khong doi 1.0x]
Luu y: Mo hinh tuyen tinh 64 B/muc la uoc luong nhanh. Redis that dung listpack (~20-30 B/muc) khi &lt;= 128 muc va skiplist (~100+ B/muc) khi &gt; 128; hay do bang MEMORY USAGE tren Redis that.

=== PHAN B: DO TRONG BO NHO NODE.JS (10,000 KEY DAY HAN MUC 100, 100,000 PHEP KIEM, EPOCH Date.now()) ===
Fixed Window     | truong=  1 | payload/key=  28 B ( 0.27 MiB/10,000k) |   3.27 ms (0.03 us/op, 30,624,739 ops/s)
Sliding Log      | truong=100 | payload/key=1401 B (13.36 MiB/10,000k) |  10.34 ms (0.10 us/op,  9,669,310 ops/s)
Sliding Counter  | truong=  2 | payload/key=  36 B ( 0.34 MiB/10,000k) |   5.33 ms (0.05 us/op, 18,766,860 ops/s)
Token Bucket     | truong=  2 | payload/key=  33 B ( 0.31 MiB/10,000k) |   6.41 ms (0.06 us/op, 15,603,058 ops/s)
GCRA (1 TAT)     | truong=  1 | payload/key=  13 B ( 0.12 MiB/10,000k) |   3.93 ms (0.04 us/op, 25,439,629 ops/s)</div>

<p>Measured in a single run on the authoring machine (macOS arm64, Node 26.8.1 — CPU timings will vary on your machine, and Part A&#39;s per-key bytes and <code>$15/GiB/month</code> are <strong>back-of-the-envelope modeling assumptions</strong>, not live Redis measurements). Three lessons jump right off the screen:</p>

<ol>
  <li><strong>Sliding Log scales as <code>O(K × limit)</code> — dozens of times heavier than GCRA, and catastrophic when limits rise:</strong> Under the simple linear model (<code>96 + limit × 64 B/entry</code>), 10M full keys at <code>limit = 100</code> estimate to <code>60.50 GiB</code> raw (<code>121.00 GiB</code> replicated, ~$1,815/month) versus <code>0.82 GiB</code> raw (~$25/month) for GCRA. <strong>Important Redis reality check:</strong> because <code>limit = 100 &lt;= 128</code> (Redis&#39;s default <code>zset-max-listpack-entries</code>), real Redis encodes small ZSETs as a compact <strong><code>listpack</code></strong> (contiguous byte array, ~20–30 B/entry — see <a href="/courses/redis/learn?lessonSlug=rd-5-2-ma-hoa-bo-nho">Redis 5.2</a>), so real RAM at <code>limit = 100</code> is roughly <strong>~20–30 GiB raw (~25–35× GCRA)</strong> — the flat 64 B/entry model overestimates by ~2–3× here. The moment an Enterprise plan crosses 128 entries (e.g., <code>limit = 1,000 req/60s</code>), Redis promotes the ZSET to a <strong><code>skiplist</code></strong> (multi-level linked index + hash table, ~100+ B/entry), pushing real RAM <em>past</em> the flat model&#39;s <code>596.94 GiB</code> estimate (well over 100× GCRA, approaching ~1 TiB raw!), while GCRA stays fixed at <strong><code>O(K)</code> (~<code>0.82 GiB</code>)</strong>. Always run <code>MEMORY USAGE &lt;key&gt;</code> on your real Redis instance to verify exact byte counts.</li>
  <li><strong>GCRA matches Fixed Window&#39;s footprint while beating Token Bucket&#39;s state size:</strong> Using realistic 13-digit epoch-ms timestamps from <code>Date.now()</code> (like <code>1733500018000</code> in §2), Part B&#39;s serialized JSON payload is just <strong>1 field (<code>13 B</code>/key)</strong> for GCRA versus <code>28 B</code> for Fixed Window, <code>33 B</code> for Token Bucket, <code>36 B</code> for Sliding Counter, and <strong><code>1,401 B</code></strong> for Sliding Log&#39;s 100 timestamps (~<strong>108×</strong> larger). Because raw JSON bytes depend on number width and key names, focus on the <strong>ratio</strong>: <code>O(1)</code> constant state versus <code>O(limit)</code> linear growth.</li>
  <li><strong>In-process computation cost vs. real Redis bottlenecks:</strong> In Part B&#39;s single-process Node.js <code>Map</code>/array benchmark across 100,000 checks, GCRA took <strong><code>3.93 ms</code></strong> while Sliding Log took <strong><code>10.34 ms</code></strong> (~2.6× more in-process CPU work to scan and splice expired timestamps). <strong>Do not mistake those in-process numbers for Redis throughput:</strong> real Redis is bounded by network RTT, RESP parsing, and Lua execution — typically <strong>tens to hundreds of thousands of ops/s per shard</strong>, not tens of millions. A single <code>ZREMRANGEBYSCORE</code> over ~100 items in Redis takes only microseconds, so CPU on <code>limit = 100</code> is <em>not</em> what breaks a <code>p99 &lt; 2 ms</code> SLO. The true reasons to avoid Sliding Log at scale are <strong><code>O(K × limit)</code> RAM consumption</strong> and <strong>extra multi-command / network round-trip overhead</strong> (if not wrapped in Lua).</li>
</ol>

<div class="pitfall co-tieu-de"><p><strong>Trap — recording rejected <code>429</code> requests inside a Sliding Window Log (or running Sliding Log on a shared <code>allkeys-lru</code> Redis).</strong> Two production outages stem from this mistake. First, if you <code>ZADD</code> a request <em>before</em> checking <code>ZCARD</code> (or log rejected hits), a buggy client retrying every 500 ms keeps filling its own log forever — locking itself out permanently even after backing off, while burning RAM on rejected traffic. Second, if a botnet creates millions of keys and hits Redis&#39;s hard RAM ceiling (<code>maxmemory</code>) with the <code>allkeys-lru</code> eviction policy (which auto-deletes the least-recently-used keys to free space — see <a href="/courses/redis/learn?lessonSlug=rd-9-2-day-khoa">Redis 9.2</a>), Redis silently evicts rate-limit keys (turning the limiter OFF) or evicts user sessions! Always keep rate-limit keys on a dedicated Redis instance/cluster with <code>O(1)</code> algorithms, and <strong>never</strong> record rejected attempts as consumed quota.</p></div>

<h3>4. Accuracy &amp; burst showdown: four traffic patterns measured head-to-head</h3>

<p>Memory is only half the story. What happens when real traffic — and real attackers — hit all five algorithms under the exact same nominal policy (<strong><code>10 req / 10s</code></strong>)? Demo 2 (<code>chay/sysd-5-1-thuat-toan/02-mo-phong-5-thuat-toan-chinh-xac.mjs</code>) runs deterministic virtual-clock implementations of all five algorithms (plus <strong>GCRA with tight burst <code>B = 3</code></strong>) across four revealing scenarios. Two metrics appear in every table: <strong><code>Max/10s thuc</code></strong> (slide a 10-second ruler over all accepted timestamps and take the worst count — anything above <code>10</code> exceeded the rolling policy!) and <strong><code>Max/1s</code></strong> (the peak number of accepted requests inside any single 1-second slice, measuring instant burst pressure on your database):</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sysd-5-1-thuat-toan/02-mo-phong-5-thuat-toan-chinh-xac.mjs (Sliding Counter vs GCRA core)</span>
function createSlidingCounter(limit, windowMs) {
  let win = -1, prev = 0, curr = 0;
  return {
    name: &#39;Sliding Counter&#39;,
    allow(now) {
      const w = Math.floor(now / windowMs);
      if (w !== win) { prev = w === win + 1 ? curr : 0; curr = 0; win = w; }
      const weight = (windowMs - (now % windowMs)) / windowMs;
      if (prev * weight + curr &gt;= limit) return false;
      curr++; return true;
    },
  };
}

function createGcra(limit, windowMs, burst = limit) {
  const T = windowMs / limit;
  const maxDelay = burst * T;
  let tat = 0;
  return {
    name: &#96;GCRA (B=&#36;{burst})&#96;,
    allow(now) {
      const newTat = Math.max(tat, now) + T;
      if (newTat - now &gt; maxDelay + 1e-9) return false;
      tat = newTat; return true;
    },
  };
}</code></pre>

<div class="out">=== KICH BAN 1: TAN CONG MEP CUA SO (BOUNDARY BURST) ===
Mo ta: Gui 10 req luc 9.5s va 10 req luc 10.5s (20 req trong 1.1 giay) (Tong gui: 20 req | Han muc: 10 req/10s)
Thuat toan             | Cho qua | Tu choi | Max/10s thuc | Max/1s | Danh gia
----------------------------------------------------------------------------------------
Fixed Window           |      20 |       0 |           20 |     10 | Vuot 2.00x cua so!
Sliding Log            |      10 |      10 |           10 |     10 | Chuan
Sliding Counter        |      11 |       9 |           11 |     10 | Vuot 1.10x cua so!
Token Bucket (B=10)    |      11 |       9 |           11 |     10 | Vuot 1.10x cua so!
GCRA (B=10)            |      11 |       9 |           11 |     10 | Vuot 1.10x cua so!
GCRA (B=3)             |       4 |      16 |            4 |      3 | Chu dong ep xung (&lt;= 3/dot)

=== KICH BAN 2: LUU LUONG DEU DAN (STEADY TRAFFIC) ===
Mo ta: Gui 20 req deu dan, moi 1.0s dung 1 req trong 20 giay (Tong gui: 20 req | Han muc: 10 req/10s)
Thuat toan             | Cho qua | Tu choi | Max/10s thuc | Max/1s | Danh gia
----------------------------------------------------------------------------------------
Fixed Window           |      20 |       0 |           10 |      1 | Chuan
Sliding Log            |      20 |       0 |           10 |      1 | Chuan
Sliding Counter        |      19 |       1 |           10 |      1 | Lech 1 req tai mep t=10s
Token Bucket (B=10)    |      20 |       0 |           10 |      1 | Chuan
GCRA (B=10)            |      20 |       0 |           10 |      1 | Chuan
GCRA (B=3)             |      20 |       0 |           10 |      1 | Chu dong ep xung (&lt;= 3/dot)

=== KICH BAN 3: XUNG DON DAU CUA SO (FRONT-LOADED BURST) ===
Mo ta: 10 req luc 0.1s, nghi hon 11.7s, roi 10 req luc 12.0s (tat ca 20 req deu hop le) (Tong gui: 20 req | Han muc: 10 req/10s)
Thuat toan             | Cho qua | Tu choi | Max/10s thuc | Max/1s | Danh gia
----------------------------------------------------------------------------------------
Fixed Window           |      20 |       0 |           10 |     10 | Chuan
Sliding Log            |      20 |       0 |           10 |     10 | Chuan
Sliding Counter        |      13 |       7 |           10 |     10 | Chan oan 7 req hop le!
Token Bucket (B=10)    |      20 |       0 |           10 |     10 | Chuan
GCRA (B=10)            |      20 |       0 |           10 |     10 | Chuan
GCRA (B=3)             |       6 |      14 |            3 |      3 | Chu dong ep xung (&lt;= 3/dot)

=== KICH BAN 4: BAO XUNG 150MS + DUOI DEU (MICRO-BURST) ===
Mo ta: 15 req don trong 140ms, sau do 5 req cach nhau 1.0s (Tong gui: 20 req | Han muc: 10 req/10s)
Thuat toan             | Cho qua | Tu choi | Max/10s thuc | Max/1s | Danh gia
----------------------------------------------------------------------------------------
Fixed Window           |      10 |      10 |           10 |     10 | Chuan
Sliding Log            |      10 |      10 |           10 |     10 | Chuan
Sliding Counter        |      10 |      10 |           10 |     10 | Chuan
Token Bucket (B=10)    |      15 |       5 |           15 |     10 | Vuot 1.50x cua so!
GCRA (B=10)            |      15 |       5 |           15 |     10 | Vuot 1.50x cua so!
GCRA (B=3)             |       8 |      12 |            8 |      3 | Chu dong ep xung (&lt;= 3/dot)</div>

<p>Read those four tables carefully — they expose <strong>four critical facts that most textbook summaries gloss over</strong>:</p>

<ol>
  <li><strong>Scenario 1 (Boundary Burst):</strong> Fixed Window accepts all <strong><code>20/20</code></strong> requests inside 1.1 seconds (<strong><code>2.00×</code> violation</strong>). Sliding Log holds strictly at <strong><code>10/20</code></strong>. Sliding Counter, Token Bucket (<code>B=10</code>), and GCRA (<code>B=10</code>) all allow <strong><code>11/20</code></strong> (<code>1.10×</code>): for Token Bucket/GCRA that 11th request is simply the 1 token refilled during the 1.0s gap between <code>9.5s</code> and <code>10.5s</code>; for Sliding Counter it is the approximation <code>10 × 0.95 = 9.5 &lt; 10</code>. Meanwhile, <strong>GCRA (<code>B=3</code>)</strong> accepts only <strong><code>4/20</code></strong> (3 in the first burst + 1 after 1 second), shielding downstream databases completely.</li>
  <li><strong>Scenario 2 (Steady Traffic):</strong> Every algorithm accepts <code>20/20</code> <em>except</em> Sliding Counter, which drops 1 request right at the boundary <code>t = 10,000 ms</code> because <code>elapsed = 0 ⇒ weight = 1.0 ⇒ est = prev × 1.0 + 0 = 10 &gt;= limit</code>, even though the <code>t = 0 ms</code> request already expired — a direct consequence of evaluating <code>prev × 1.0 &gt;= limit</code> at the exact window edge.</li>
  <li><strong>Scenario 3 (Front-Loaded Burst — the hidden false-positive bug of Sliding Window Counter):</strong> The user fires 10 requests at <code>0.1s</code>, pauses for <strong>more than 11.7 seconds</strong> (completely clearing the 10-second window!), then fires 10 valid requests spaced 20 ms apart from <code>12.00s</code> to <code>12.18s</code>. Fixed Window, Sliding Log, Token Bucket (<code>B=10</code>), and GCRA (<code>B=10</code>) all rightly allow <strong><code>20/20</code></strong>. Yet <strong>Sliding Window Counter falsely blocks <code>7</code> valid requests</strong> (only <code>13/20</code> pass!): because the weight across those 20 ms-spaced requests is approximately <code>0.8</code> (sliding from <code>0.800</code> down to <code>0.782</code>), only the first 3 requests slip below <code>10</code> (<code>est = 8.00</code>, <code>8.98</code>, <code>9.96</code>) before the remaining 7 are rejected — hallucinating ~8 recent requests that actually occurred 12 seconds ago!</li>
  <li><strong>Scenario 4 (Micro-Burst — proving Token Bucket ≡ GCRA and exposing the <code>B + rate × W</code> trap):</strong> Across <em>all four scenarios</em>, <code>Token Bucket (B=10)</code> and <code>GCRA (B=10)</code> produce <strong>100% identical allow/reject decisions (<code>11</code>, <code>20</code>, <code>20</code>, <code>15</code>)</strong> — meaning they are mathematically equivalent (isomorphic), just two ways to write the same rule. Yet look closely at Scenario 4: both accept <strong><code>15/20</code></strong> requests inside just 5 seconds (<code>Max/10s thuc = 15</code>, <strong><code>1.50×</code></strong> the 10s quota!). Tightening burst to <strong>GCRA (<code>B=3</code>)</strong> caps peak pressure at <code>3 req/s</code> and keeps total 10s volume at <code>8</code> while still letting all 5 steady follow-up requests through. Follow the 5-second timeline below to see why <code>B + rate × W</code> happens:</li>
</ol>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">t = 0.00–0.14s</span><span class="lz-t">Drain full bucket (<code>+10 req</code>)</span><span class="lz-d">Client fires 15 requests in 140 ms. Bucket starts full at <code>B = 10</code>, so 10 pass immediately and 5 get <code>429</code>. Bucket is now empty.</span></div>
  <div class="lz-step"><span class="lz-k">t = 1.0–5.0s</span><span class="lz-t">Drink fresh refills (<code>+5 req</code>)</span><span class="lz-d">Refill rate is <code>r = limit / W = 1 req/s</code>. One new token arrives each second, so all 5 steady follow-up requests at <code>1s..5s</code> pass.</span></div>
  <div class="lz-step"><span class="lz-k">Total in 5s</span><span class="lz-t"><code>10 + 5 = 15 req</code> (up to <code>B + r×W</code>)</span><span class="lz-d">In 5 seconds alone, <code>15</code> requests passed. Continuing at <code>1 req/s</code> through <code>W = 10s</code> lets nearly <code>B + r×W = 20</code> requests pass inside 10s when <code>B = limit</code>!</span></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — thinking <code>Token Bucket(capacity = limit)</code> guarantees "at most <code>limit</code> requests in any window <code>W</code>".</strong> As Scenario 4 just proved, setting <code>B = limit</code> eliminates the instantaneous 2× cliff at a window boundary, <em>not</em> the rolling-window ceiling: a client can drain <code>B = 10</code> at <code>t = 0</code> and immediately keep draining 1 token every second for the next 9 seconds, sending <code>19</code> requests in 9.5 seconds! If you need strict burst smoothing for a database or LLM gateway, decouple burst from window limit (e.g., <code>GCRA(rate = 10/10s, B = 2..3)</code>). If a legal/billing contract strictly forbids ever exceeding <code>N</code> requests in any rolling window (and <code>N</code> is small, like <code>5 OTP/min</code>), use <strong>Sliding Window Log</strong>.</p></div>

<p>Here is the complete <strong>decision matrix</strong> summarizing all five algorithms side by side (notation: <code>r = limit / W</code> is the sustained refill rate, <code>B</code> is burst capacity, and RAM figures reflect the §3 model plus the Redis <code>listpack</code>/<code>skiplist</code> note):</p>

<table>
  <thead>
    <tr>
      <th>Algorithm</th>
      <th>Redis State</th>
      <th>RAM (10M keys, lim=100)</th>
      <th>Boundary 2× Spike?</th>
      <th>False Rejections?</th>
      <th>Burst Control &amp; Weights</th>
      <th>Best Production Fit</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Fixed Window</strong></td>
      <td>1 int key</td>
      <td>~<code>0.82 GiB</code> model (<code>O(K)</code>)</td>
      <td><strong>Yes (2.00×)</strong></td>
      <td>No</td>
      <td>Coarse; hard to pace bursts</td>
      <td>Cheap coarse guardrails, daily quotas (<code>10k/day</code>)</td>
    </tr>
    <tr>
      <td><strong>Sliding Log</strong></td>
      <td>1 ZSET (<code>limit</code> items)</td>
      <td>~<code>20–30 GiB</code> listpack / <code>60.5 GiB</code> model (<code>O(K×limit)</code>)</td>
      <td><strong>No (1.00× exact)</strong></td>
      <td>No</td>
      <td>No burst shaping; weights bloat ZSET</td>
      <td>Strict low-limit endpoints (OTP <code>5/min</code>, login <code>10/15m</code>)</td>
    </tr>
    <tr>
      <td><strong>Sliding Counter</strong></td>
      <td>2 int keys</td>
      <td>~<code>1.64 GiB</code> model (<code>O(K)</code>)</td>
      <td>Tiny (~1.10×)</td>
      <td><strong>Yes (front-loaded bursts)</strong></td>
      <td>Cannot cap micro-bursts independently</td>
      <td>Smooth high-volume public traffic where minor error is OK</td>
    </tr>
    <tr>
      <td><strong>Token Bucket</strong></td>
      <td>1 Hash (2 fields)</td>
      <td>~<code>1.34 GiB</code> model (<code>O(K)</code>)</td>
      <td>No cliff (up to <code>B + r×W</code>, <code>r = limit/W</code>)</td>
      <td>No</td>
      <td>Tunable <code>B</code>; supports weighted cost</td>
      <td>General APIs when teams prefer intuitive "tokens" mental model</td>
    </tr>
    <tr>
      <td><strong>GCRA</strong></td>
      <td><strong>1 scalar <code>TAT</code></strong></td>
      <td><strong>~<code>0.82 GiB</code> model (<code>O(K)</code>)</strong></td>
      <td>No cliff (strictly tunable via <code>B</code>)</td>
      <td>No</td>
      <td><strong>Best:</strong> <code>B=1</code>→Leaky Bucket (meter), <code>B&gt;1</code>→Token Bucket + easy weights</td>
      <td><strong>Default choice for modern API gateways &amp; distributed services</strong></td>
    </tr>
  </tbody>
</table>

<h3>5. Mastering GCRA: tracing <code>TAT</code> by hand and cost-weighted limits</h3>

<p>GCRA sounds intimidating because of its telecom acronym ("Generic Cell Rate Algorithm"), yet its entire implementation is <strong>8 lines of arithmetic</strong>. Once you trace <code>TAT</code> across 8 requests, it becomes even easier to reason about than Token Bucket — because there are no floating-point token fractions to lose precision and no separate <code>last_refill</code> field to keep in sync.</p>

<p>Demo 3 (<code>chay/sysd-5-1-thuat-toan/03-gcra-step-by-step-va-cost-weighted.mjs</code>) first traces a single-unit GCRA limiter (<code>T = 1,000 ms</code>, burst <code>B = 3</code>, so <code>τ = 2,000 ms</code> and <code>B × T = 3,000 ms</code>), then demonstrates <strong>Cost-Weighted GCRA</strong> where <em>one single key per user</em> protects cheap reads (<code>GET /labs</code> = cost <code>1</code>), medium exports (<code>POST /export-pdf</code> = cost <code>5</code>), and heavy AI calls (<code>POST /ai/chat</code> = cost <code>10</code>):</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sysd-5-1-thuat-toan/03-gcra-step-by-step-va-cost-weighted.mjs (Cost-Weighted GCRA)</span>
function createWeightedGcra(emissionMs, burstUnits) {
  let tat = 0;
  const maxDelay = burstUnits * emissionMs;
  return {
    check(now, cost = 1) {
      const increment = cost * emissionMs;
      const base = Math.max(tat, now);
      const newTat = base + increment;
      const allowAt = newTat - maxDelay;
      if (now &lt; allowAt) {
        const waitMs = Math.ceil(allowAt - now);
        const retryAfterSec = Math.ceil(waitMs / 1000); // HTTP Retry-After requires integer seconds
        const remaining = Math.max(0, Math.floor((now + maxDelay - base) / emissionMs));
        return { allowed: false, tatBefore: tat, tatAfter: tat, allowAt, remaining, waitMs, retryAfterSec };
      }
      const tatBefore = tat;
      tat = newTat;
      const remaining = Math.max(0, Math.floor((now + maxDelay - tat) / emissionMs));
      return { allowed: true, tatBefore, tatAfter: tat, allowAt, remaining, waitMs: 0, retryAfterSec: 0 };
    },
  };
}</code></pre>

<div class="out">=== PHAN A: TRUY VET TUNG BUOC BIEN TAT CUA GCRA ===
Tham so: T = 1000 ms (1 req/s) | Burst B = 3 | tau = 2000 ms | Han muc = B*T = 3000 ms
Req  | now(ms) |  TAT cu | allowAt | Ket qua  | TAT moi | Con | wait(ms) | Retry-After(s)
--------------------------------------------------------------------------------------------
#1   |       0 |       0 |   -2000 | 200 OK   |    1000 |   2 |        - | -
#2   |     100 |    1000 |   -1000 | 200 OK   |    2000 |   1 |        - | -
#3   |     200 |    2000 |       0 | 200 OK   |    3000 |   0 |        - | -
#4   |     300 |    3000 |    1000 | 429 NO   |    3000 |   0 |   700 ms | 1
#5   |     800 |    3000 |    1000 | 429 NO   |    3000 |   0 |   200 ms | 1
#6   |    1200 |    3000 |    1000 | 200 OK   |    4000 |   0 |        - | -
#7   |    1500 |    4000 |    2000 | 429 NO   |    4000 |   0 |   500 ms | 1
#8   |    5000 |    4000 |    3000 | 200 OK   |    6000 |   2 |        - | -

=== PHAN B: COST-WEIGHTED GCRA (1 KEY DUY NHAT CHO ENDPOINT NANG &amp; NHE) ===
Han muc nguoi dung: 1 don vi/giay, xoc toi da B = 15 don vi (GET /labs=1, POST /export-pdf=5, POST /ai/chat=10)
now(ms) | Endpoint           | Cost | Status  | TAT moi | Con(dv) | wait(ms) | Retry-After(s)
--------------------------------------------------------------------------------------------
      0 | GET /labs          |    1 | 200 OK  |    1000 |      14 |        - | -
    200 | POST /export-pdf   |    5 | 200 OK  |    6000 |       9 |        - | -
    500 | POST /ai/chat      |   10 | 429 NO  |    6000 |       9 |   500 ms | 1
   1200 | GET /labs          |    1 | 200 OK  |    7000 |       9 |        - | -
   1500 | POST /ai/chat      |   10 | 429 NO  |    7000 |       9 |   500 ms | 1
   2100 | POST /ai/chat      |   10 | 200 OK  |   17000 |       0 |        - | -
   2300 | GET /labs          |    1 | 429 NO  |   17000 |       0 |   700 ms | 1
   3100 | GET /labs          |    1 | 200 OK  |   18000 |       0 |        - | -</div>

<p>Walk through both outputs line by line to lock the intuition in permanently:</p>
<ul>
  <li><strong>In Part A (burst <code>B = 3</code>):</strong> Requests <code>#1</code>, <code>#2</code>, and <code>#3</code> arrive in 200 ms and push <code>TAT</code> from <code>0 → 1000 → 2000 → 3000</code>, consuming all 3 burst slots (<code>Con = 0</code>). Request <code>#4</code> arrives at <code>300 ms</code>: its candidate <code>newTat = 4000</code> requires waiting until <code>allowAt = 4000 - 3000 = 1000 ms</code>, so GateGuard computes an internal wait of <strong><code>700 ms</code></strong>, leaves <code>TAT = 3000</code> unchanged, and returns <code>429</code> with the RFC-compliant HTTP header <strong><code>Retry-After: 1</code></strong> (<code>Math.ceil(700 / 1000) = 1</code> second — remember HTTP <code>Retry-After</code> never takes a <code>ms</code> unit; emit a custom header or <code>RateLimit</code>&#39;s <code>reset</code> field if clients need sub-second precision!). Request <code>#5</code> retries early at <code>800 ms</code> (still rejected, internal wait <code>200 ms</code> → <code>Retry-After: 1</code>, <code>TAT</code> still untouched). At <code>#6 (1200 ms &gt;= 1000 ms)</code>, the slot opens up and <code>TAT</code> advances to <code>4000</code>. Finally at <code>#8 (5000 ms)</code>, because the user stayed idle past <code>TAT = 4000</code>, <code>base = Math.max(4000, 5000) = 5000</code> automatically restores the full burst capacity (<code>Con = 2</code> after taking 1 unit). In Redis, you simply set <code>PEXPIREAT rl:gcra:{key} newTat</code> (or <code>PX (newTat - now)</code>): once wall time passes <code>TAT</code>, the key has zero debt left and disappears from RAM automatically!</li>
  <li><strong>In Part B (Cost-Weighted GCRA):</strong> At <code>0 ms</code> and <code>200 ms</code>, the user spends <code>1 + 5 = 6</code> units (<code>9</code> remaining). At <code>500 ms</code>, calling <code>POST /ai/chat</code> (cost <code>10</code>) would need 10 units while only <code>9.5</code> units are available — so it returns <code>429</code> with internal wait <code>500 ms</code> (<code>Retry-After: 1</code>), <strong>without blocking cheap UI reads</strong>: at <code>1200 ms</code>, <code>GET /labs</code> (cost <code>1</code>) succeeds cleanly! Once <code>2100 ms</code> arrives, enough budget has regenerated for <code>POST /ai/chat</code> (<code>200 OK</code>, <code>TAT = 17000</code>, <code>Con = 0</code>). Try doing weighted costs cleanly in Sliding Window Log: you would have to insert 10 fake members into a ZSET for one AI call — multiplying RAM usage by 10×!</li>
</ul>

<h3>6. What if…? &amp; Attacker perspective</h3>

<p>Rate limiters are security and stability boundaries — attackers actively probe their exact algorithm to bypass limits or knock over the limiter itself:</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Attacker: Boundary-Burst Double-Dipping against Fixed Window</div><div class="lz-nsub">An attacker syncs with your response <code>Date</code> header, sends <code>limit</code> requests at <code>:59.9s</code> and another <code>limit</code> at <code>:00.1s</code>, slamming PostgreSQL pools or SMS/OTP APIs with <strong>2× traffic in 200 ms</strong>. <strong>Defense:</strong> replace Fixed Window with GCRA (tuned burst <code>B</code>) on sensitive paths. Separately, note that massive surge events like the Ticketmaster Taylor Swift presale overload (15/11/2022) are examples of sudden legitimate demand plus bot traffic far exceeding backend capacity — not a Fixed Window boundary bug; handling that class of overload requires virtual waiting rooms (<a href="/courses/system-design/learn?lessonSlug=sysd-9-3-hang-cho">Lesson 9.3</a>), load shedding, and multi-layer rate limiting.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Attacker: ZSET Memory Bomb against Sliding Window Log</div><div class="lz-nsub">A botnet rotates 500,000 IPs, sending <code>100</code> requests from each IP against a Sliding Window Log limiter. Even with compact <code>listpack</code> (~2–3 KB/key, or ~6.5 KB/key under the flat model), that single wave consumes <strong>~1–3 GiB</strong> of Redis RAM in seconds — enough to destabilize a 6 GB VPS like <code>cuongthai.com</code> or force eviction of live sessions. <strong>Defense:</strong> use <code>O(1)</code> algorithms (GCRA / Token Bucket / Sliding Counter), isolate rate-limit Redis from session/cache Redis, and block volumetric floods at the Edge (see <a href="/courses/system-design/learn?lessonSlug=sysd-5-4-dat-dau">Lesson 5.4</a> and the <a href="/courses/ddos-protection">DDoS Protection</a> course).</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Attacker: Asymmetric Cost Exhaustion on Flat Quotas</div><div class="lz-nsub">Your API allows <code>60 req/min</code> uniformly across all routes. An attacker spends 100% of their 60 requests on <code>POST /api/ai/chat</code> or <code>POST /export-pdf</code> — saturating CPU, hitting Cloudflare&#39;s ~100–125 s <code>524</code> timeout, or burning your LLM budget while never exceeding <code>60 req/min</code>. <strong>Defense:</strong> Cost-Weighted GCRA (assigning cost <code>1</code> / <code>5</code> / <code>10</code> by endpoint) plus hard daily token/dollar caps (as <code>cuongthai.com</code> enforces for its LLM gateway).</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">What if two API servers run GCRA without atomic execution or synced clocks?</div><div class="lz-nsub">Even the mathematically perfect GCRA algorithm breaks under concurrency if two Node.js instances execute <code>GET tat</code> → compute in JS with local <code>Date.now()</code> → <code>SET tat</code> concurrently (classic read-modify-write race allowing double spend!), or if Server A&#39;s local <code>Date.now()</code> lags 2 seconds behind Server B&#39;s. <strong>Defense:</strong> execute the entire check-and-update inside one atomic Redis Lua script reading Redis&#39;s single <code>TIME</code> clock — built step by step in <a href="/courses/system-design/learn?lessonSlug=sysd-5-2-redis-lua">Lesson 5.2</a>.</div></div></div>
</div>

<h3>7. How teams choose and operate algorithms in production</h3>

<p>When designing a distributed rate limiter for a real company (or writing an ADR/Design Doc for LabFlow), engineers do not pick one algorithm for every endpoint blindly. In industry, GCRA (and its Token Bucket equivalent) underpins popular production limiters such as the Redis module <code>redis-cell</code>, modern API gateways, and rate-limiting architectures described in engineering write-ups from companies like Stripe (exact internal figures or current deployments are not independently verified here). Teams follow a clear operational playbook:</p>

<ul>
  <li><strong>Match the algorithm to the failure cost of the endpoint:</strong>
    <ul>
      <li><em>Auth, password login, OTP SMS (small limit like <code>5/min</code>):</em> <strong>Sliding Window Log</strong> or <strong>GCRA (<code>B = 1–2</code>)</strong> — strict precision matters, and <code>limit = 5</code> keeps ZSET size tiny.</li>
      <li><em>Core REST APIs, SaaS customer tiers, mixed-weight endpoints:</em> <strong>GCRA</strong> (or Token Bucket if your team/gateway already standardizes on it) — <code>O(1)</code> memory, smooth burst tuning via <code>B</code>, exact internal wait times for <code>Retry-After</code>, effortless cost weighting.</li>
      <li><em>Coarse daily quotas (<code>10,000 req/day</code>) or ultra-high-volume edge counters:</em> <strong>Fixed Window</strong> or <strong>Sliding Window Counter</strong> — simplest counters, negligible accuracy impact over 24-hour buckets.</li>
    </ul>
  </li>
  <li><strong>Budget both Redis RAM and shard count (plus Cluster hash tags) before coding:</strong> Calculate <code>ACTIVE_KEYS × B/key × 2</code> (replica + headroom), verify real bytes with <code>MEMORY USAGE</code>, and size throughput separately from RAM. At <strong>100,000 QPS peak</strong>, a single Redis primary executing Lua scripts sustains roughly <strong>50,000–100,000 ops/s</strong> under production headroom — so <code>100,000 QPS ÷ 50,000–100,000 ops/s</code> requires <strong>2–4 primary shards</strong> (4–8 nodes with replicas), even though 10M GCRA keys fit in ~<code>1.64 GiB</code> RAM! In Redis Cluster&#39;s 16,384 hash slots (<a href="/courses/redis/learn?lessonSlug=rd-11-4-cluster">Redis 11.4</a>), wrap the user/tenant ID in <strong>hash tags</strong> (e.g., <code>rl:gcra:{u_42}</code> or <code>rl:sc:{u_42}:29810455</code>) so all keys belonging to the same user map to the same slot and shard — avoiding <code>CROSSSLOT</code> errors in multi-key Lua scripts. Never rely on individual app servers&#39; <code>Date.now()</code> across shards (use Redis <code>TIME</code> in <a href="/courses/system-design/learn?lessonSlug=sysd-5-2-redis-lua">Lesson 5.2</a>), and see multi-node/multi-region sync and fail-open vs fail-closed in <a href="/courses/system-design/learn?lessonSlug=sysd-5-3-phan-tan">Lesson 5.3</a>.</li>
  <li><strong>Roll out new limits in shadow mode (<code>dry-run</code>) first:</strong> Before returning HTTP <code>429</code> to live users, run the new algorithm for 3–7 days logging <code>would_block = true</code> metrics (key, route, burst size, university/NAT IP). Shadow mode catches hidden surprises — such as a React page firing 12 parallel requests on mount that would immediately hit <code>GCRA(B=3)</code>!</li>
  <li><strong>Expose RFC-compliant headers and monitor <code>429</code> ratios:</strong> Return standard integer-second <code>Retry-After: Math.ceil(waitMs / 1000)</code> (optionally paired with <code>RateLimit</code> / <code>RateLimit-Policy</code> headers as covered in <a href="/courses/api-design/learn?lessonSlug=api-5-3-rate-limit">API Design 5.3</a>) so well-behaved SDKs pause cleanly instead of triggering retry storms. Track <code>rate_limit_rejected_total</code> by route, Redis memory fragmentation, and check p99 latency, and verify burst behavior under synthetic load with k6 (covered in the <a href="/courses/performance-load-testing">Performance &amp; Load Testing</a> course).</li>
  <li><strong>Incident transparency &amp; practical defenses:</strong> While Cloudflare, GitHub, Stripe, AWS Builders&#39; Library, and the Google SRE book publish extensive guidance on rate limiting and load shedding, <em>no single verified public post-mortem of a specific rate-limit algorithm bug with confirmed dates and metrics is catalogued in this course&#39;s verified fact sheet</em> (unlike Ticketmaster 15/11/2022, which was a capacity/bot surge rather than an algorithm flaw). In day-to-day backend operations, the two most common self-inflicted rate-limiter outages are: (1) non-atomic <code>INCR</code> + <code>EXPIRE</code> leaving TTL-less keys that lock users out permanently (prevented with atomic Lua in Lesson 5.2), and (2) enabling strict burst limits without <code>dry-run</code> shadow mode or isolating rate-limit Redis from <code>allkeys-lru</code> session caches.</li>
</ul>

<h3>8. What interviewers will ask</h3>

<ol>
  <li><strong>Intern / Fresher — "Explain Fixed Window vs Token Bucket — why does Fixed Window fail at the boundary?"</strong>
    <p><em>Model answer:</em> Fixed Window resets its counter sharply at every bucket edge (e.g., every 10s or 60s). A client sending <code>limit</code> requests at <code>9.5s</code> and <code>limit</code> at <code>10.5s</code> pushes <strong>2× traffic</strong> in 1 second (20/20 in Demo 2). Token Bucket refills continuously at rate <code>limit/W</code> up to burst capacity <code>B</code>, eliminating that sharp 2× cliff while keeping <code>O(1)</code> memory.</p>
    <p><em>Follow-up "why":</em> "Does Token Bucket with <code>capacity = limit</code> guarantee at most <code>limit</code> requests in any rolling window <code>W</code>?" → No! If a full bucket empties at <code>t = 0</code> and continues taking refilled tokens over <code>(0, W)</code>, it can accept up to <code>B + rate × W</code> requests (15 in 5s in Demo 2 Scenario 4). You must lower burst <code>B &lt; limit</code> (or use Sliding Log) to tighten rolling-window throughput.</p>
    <p><em>Common mistake:</em> Saying "Fixed Window is useless everywhere" — ignoring that Fixed Window is completely fine and cheapest for coarse 24-hour quotas (<code>10,000 req/day</code>) where a boundary blip is harmless.</p>
  </li>
  <li><strong>1–2 years — "Sliding Window Log is 100% accurate with zero boundary spike. Why not use it for every API?"</strong>
    <p><em>Model answer:</em> Primarily because its memory scales as <code>O(K × limit)</code> instead of <code>O(K)</code>, plus it requires multiple ZSET operations per check. In Demo 1 for 10M keys at <code>100 req/60s</code>, the flat model estimates ~<code>60.5 GiB</code> raw (~<code>121 GiB</code> replicated) vs ~<code>0.82 GiB</code> raw for GCRA — and even with Redis&#39;s compact <code>listpack</code> encoding (~20–30 B/entry at <code>limit &lt;= 128</code>), real Redis still burns roughly <strong>~25–35× more RAM</strong> (~20–30 GiB raw), then jumps sharply once <code>limit &gt; 128</code> switches the ZSET to a <code>skiplist</code> (~100+ B/entry, approaching ~1 TiB raw at <code>limit = 1,000</code>). Reserve Sliding Log for small-limit security routes like OTP or login, and verify exact bytes with <code>MEMORY USAGE</code>.</p>
    <p><em>Follow-up "why":</em> "What goes wrong if you insert rejected requests into the Sliding Log?" → Retrying clients extend their own lockout indefinitely and let attackers fill Redis RAM using rejected <code>429</code> traffic.</p>
    <p><em>Common mistake:</em> Blaming raw CPU on small ZSETs instead of calculating actual GiB of RAM (and <code>listpack</code> → <code>skiplist</code> expansion) for 10M keys.</p>
  </li>
  <li><strong>2–3 years — "How does Sliding Window Counter work, where does it fail, and why do modern gateways prefer GCRA?"</strong>
    <p><em>Model answer:</em> Sliding Window Counter keeps two counters (<code>prev</code>, <code>curr</code>) and estimates <code>prev × (1 - elapsed/W) + curr</code> in <code>O(1)</code> memory. It stops the 2× boundary cliff, but assumes prior traffic was uniformly spread: in Demo 2 Scenario 3, when 10 requests clustered at <code>0.1s</code> and the user waited 11.7s, Sliding Counter applied a weight of roughly <code>0.8</code> (sliding across 20 ms-spaced arrivals) and falsely rejected 7 of 10 valid requests at <code>12.0s</code> (plus an off-by-one rejection at <code>t = 10.0s</code> on steady traffic). GCRA replaces both Sliding Counter and Token Bucket with <strong>1 single timestamp (<code>TAT</code>)</strong> — half the Redis state of Sliding Counter, zero false rejections, exact internal wait time <code>allowAt - now</code> (rounded up to standard integer-second <code>Retry-After</code>), and tunable burst <code>B</code> (from <code>B=1</code> strict Leaky Bucket meter to <code>B&gt;1</code> Token Bucket).</p>
    <p><em>Follow-up "why":</em> "How does GCRA handle idle keys without a background cron job?" → Because <code>base = max(tat, now)</code> naturally resets stale timestamps and setting Redis key expiry via <code>PEXPIREAT = newTat</code> expires every key the instant its virtual bucket refills.</p>
    <p><em>Common mistake:</em> Thinking GCRA is a completely different rate behavior from Token Bucket instead of recognizing it as the single-timestamp equivalent of Token Bucket / Leaky Bucket (meter).</p>
  </li>
  <li><strong>Senior (3+ years) — "Design the rate-limiting algorithm and memory budget for 10M API keys calling both cheap <code>GET</code> reads and expensive LLM/export endpoints."</strong>
    <p><em>Model answer:</em> Use <strong>Cost-Weighted GCRA</strong> (1 scalar <code>TAT</code> per key ≈ <code>88 B</code> modeled in Redis ⇒ ~<code>1.64 GiB</code> replicated for 10M keys, invariant to quota size). Size shards separately for QPS: <code>100k QPS ÷ 50–100k ops/s</code> ⇒ 2–4 Redis primary shards (with replicas) using hash-tagged keys like <code>rl:gcra:{userId}</code> so each user stays on one slot. Assign endpoint weights (e.g., <code>GET=1</code>, <code>export-pdf=5</code>, <code>ai-chat=10</code>) with a tuned burst <code>B</code> large enough for normal page loads (e.g., <code>B=15</code> units) while preventing micro-bursts from saturating downstream DB/LLM pools. Pair it with a dedicated Redis cluster (separate from sessions), roll out in <code>dry-run</code> shadow mode for 7 days to inspect false positives, return RFC-compliant integer-second <code>Retry-After</code> headers (plus <code>RateLimit</code> <code>reset</code> or a custom ms header if needed), and enforce hard daily token/dollar caps alongside GCRA for LLM routes. Execute checks atomically via Redis Lua with Redis <code>TIME</code> (<a href="/courses/system-design/learn?lessonSlug=sysd-5-2-redis-lua">Lesson 5.2</a>).</p>
    <p><em>Follow-up "why":</em> "What if one single user calls <code>POST /ai/chat</code> with cost 10 and gets <code>429</code> — can they still load the dashboard?" → Yes! As Demo 3 Part B proved, because rejected calls never mutate <code>TAT</code> and remaining budget is 9 units, cheap <code>GET /labs</code> (cost 1) still returns <code>200 OK</code> immediately while the heavy AI call waits <code>500 ms</code> internally (<code>Retry-After: 1</code>).</p>
    <p><em>Common mistake:</em> Creating 15 separate rate-limit keys per user per endpoint (multiplying Redis RAM and round trips) or using flat request counts that let attackers spend 100% of quota on the heaviest route.</p>
  </li>
</ol>

<h3>9. Step-by-step hands-on run</h3>

<p>Run all three scripts directly on your machine (Node 22+ on macOS, Windows, or Linux; zero external packages or running servers required):</p>

<pre><code class="language-bash"><span class="tok-comment"># 1. GateGuard Redis RAM sizing (10M keys) + real Node.js payload &amp; CPU benchmark</span>
node chay/sysd-5-1-thuat-toan/01-uoc-luong-bo-nho-5-thuat-toan.mjs

<span class="tok-comment"># 2. Head-to-head showdown of all 5 algorithms + GCRA(B=3) across 4 traffic patterns</span>
node chay/sysd-5-1-thuat-toan/02-mo-phong-5-thuat-toan-chinh-xac.mjs

<span class="tok-comment"># 3. Step-by-step GCRA TAT trace + Cost-Weighted GCRA for mixed endpoints</span>
node chay/sysd-5-1-thuat-toan/03-gcra-step-by-step-va-cost-weighted.mjs</code></pre>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
  <ol>
    <li><strong>Scale GateGuard to 50M keys and Enterprise <code>500 req/60s</code>:</strong> Run <code>ACTIVE_KEYS=50000000 LIMIT_PER_WINDOW=500 node chay/sysd-5-1-thuat-toan/01-uoc-luong-bo-nho-5-thuat-toan.mjs</code>. Compare the replicated cluster RAM and monthly cost of Sliding Log (100% full) versus GCRA.</li>
    <li><strong>Turn GCRA into a strict zero-burst Leaky Bucket:</strong> Run <code>LIMIT=10 WINDOW_MS=10000 TIGHT_BURST=1 node chay/sysd-5-1-thuat-toan/02-mo-phong-5-thuat-toan-chinh-xac.mjs</code>. Inspect how <code>GCRA (B=1)</code> behaves across all four scenarios (especially Steady Traffic vs Micro-Burst).</li>
    <li><strong>Tune burst headroom for Cost-Weighted AI endpoints:</strong> Run <code>WEIGHTED_BURST=20 node chay/sysd-5-1-thuat-toan/03-gcra-step-by-step-va-cost-weighted.mjs</code>. Observe how raising <code>WEIGHTED_BURST</code> from <code>15</code> to <code>20</code> lets the first <code>POST /ai/chat</code> at <code>500 ms</code> pass while still throttling the second call at <code>1500 ms</code> with an internal wait time and standard integer-second <code>Retry-After</code>.</li>
    <li><strong>Draft a 1-page Algorithm Selection ADR for LabFlow AI:</strong> Pick your exact algorithm + <code>(rate, burst B)</code> + cost weight for 3 endpoints (<code>POST /auth/otp</code>, <code>GET /labs</code>, <code>POST /ai/chat</code>) and calculate total Redis cluster RAM for 2M active students.</li>
  </ol>
  <p><strong>Done when:</strong> Demo 1 prints <code>8.20 GiB</code> (<code>$123</code>/month) for GCRA vs <code>2989.17 GiB</code> (<code>$44,838</code>/month, linear model — even higher in real Redis <code>skiplist</code>) for Sliding Log (100% full); Demo 2 with <code>TIGHT_BURST=1</code> shows <code>GCRA (B=1)</code> passing <code>20/20</code> on Steady Traffic and capping Micro-Burst at <code>6/20</code> (<code>Max/1s = 1</code>); Demo 3 with <code>WEIGHTED_BURST=20</code> returns <code>200 OK</code> for <code>POST /ai/chat</code> at <code>500 ms</code> (<code>TAT moi = 16000</code>, <code>Con = 4</code>) and <code>429 NO</code> at <code>1500 ms</code> with <code>wait(ms) = 5500 ms</code> and <code>Retry-After(s) = 6</code>.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Fixed Window Counter</span><span class="v">Counts requests in aligned time buckets (1 integer/key); O(1) memory but vulnerable to 2× bursts across bucket boundaries.</span></div>
  <div class="kv"><span class="k">Sliding Window Log</span><span class="v">Stores every accepted timestamp in a sorted log/ZSET; 100% exact over any rolling window, but O(K × limit) RAM explodes at scale.</span></div>
  <div class="kv"><span class="k">Sliding Window Counter</span><span class="v">Estimates rolling count from 2 bucket counters (prev × overlap + curr); O(1) RAM, but falsely blocks front-loaded bursts.</span></div>
  <div class="kv"><span class="k">Token Bucket</span><span class="v">Refills tokens continuously up to capacity B; O(1) memory (2 fields) and allows bursts up to B, or B + rate×W over window W.</span></div>
  <div class="kv"><span class="k">GCRA (Generic Cell Rate Algorithm)</span><span class="v">Single-timestamp (TAT) rate-limiting algorithm mathematically equivalent to Token Bucket (B &gt; 1) and Leaky Bucket in meter mode (B = 1).</span></div>
  <div class="kv"><span class="k">TAT (Theoretical Arrival Time)</span><span class="v">The single scalar timestamp stored by GCRA indicating when the virtual bucket returns to full capacity (also its Redis key expiry).</span></div>
  <div class="kv"><span class="k">Burst Tolerance (τ)</span><span class="v">Allowed time earliness (B - 1) × T governing how many consecutive requests GCRA accepts before pacing them to interval T.</span></div>
  <div class="kv"><span class="k">Cost-Weighted Rate Limiting</span><span class="v">Charging different quota units per endpoint (e.g., GET=1, PDF export=5, AI chat=10) inside one shared budget to stop asymmetric abuse.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>Algorithm choice directly sets your Redis memory bill: at <strong>10M keys × 100 req/60s</strong>, <strong>GCRA</strong> and <strong>Fixed Window</strong> need ~<code>0.82 GiB</code> raw (<code>1.64 GiB</code> replicated, model estimate), whereas <strong>Sliding Window Log</strong> scales as <code>O(K × limit)</code> — ~<code>60.50 GiB</code> in the flat model, roughly <strong>25–35× GCRA</strong> in real Redis at <code>limit = 100</code> (<code>listpack</code>), and <strong>&gt;100×</strong> once limits cross 128 into <code>skiplist</code>. Always verify exact bytes with <code>MEMORY USAGE</code> on real Redis.</li>
  <li><strong>Fixed Window</strong> allows <strong>2.00× boundary spikes</strong> (20/20 in 1.1s in Demo 2) and risks permanent TTL-less lockouts if <code>INCR</code> and <code>EXPIRE</code> are not atomic; <strong>Sliding Window Log</strong> is 100% exact (10/20) but viable only for low-limit endpoints like OTP or login.</li>
  <li><strong>Sliding Window Counter</strong> saves RAM (2 counters) but assumes uniform traffic — causing both a boundary off-by-one on steady traffic (19/20) and <strong>7/20 false rejections</strong> on valid front-loaded bursts.</li>
  <li><strong>Token Bucket (<code>B=10</code>)</strong> and <strong>GCRA (<code>B=10</code>)</strong> are mathematically equivalent (identical <code>11 / 20 / 20 / 15</code> results across all 4 scenarios), and both allow up to <code>B + r × W</code> (<code>r = limit/W</code>) inside a rolling window — so tune burst <code>B &lt; limit</code> (e.g., <code>GCRA B=3</code>) when protecting sensitive databases or LLM pools.</li>
  <li><strong>GCRA</strong> is the modern production default: <strong>1 single integer (<code>TAT</code>)</strong> per key (<code>O(1)</code> RAM), automatic <code>PEXPIREAT</code> TTL expiry, exact internal wait time <code>allowAt - now</code> (rounded up to standard integer-second HTTP <code>Retry-After: Math.ceil(ms/1000)</code>), and one-line support for <strong>Cost-Weighted quotas</strong>. For 100k QPS, size 2–4 Redis primary shards with hash-tagged user keys.</li>
  <li>Next step: move GCRA and Token Bucket into a real shared Redis server without read-modify-write races or clock drift using atomic Lua scripts in <a href="/courses/system-design/learn?lessonSlug=sysd-5-2-redis-lua">Lesson 5.2 — Atomic limits in Redis with Lua</a>.</li>
</ul>

<a class="link-card" href="https://redis.io/docs/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Redis Official Documentation (Data Types, Memory &amp; Expiration)</span><span class="lc-sub">Reference for Redis STRING, HASH, and ZSET encodings, key expiration (PEXPIREAT), and memory optimization for rate limiters.</span></span>
</a>
<a class="link-card" href="https://aws.amazon.com/builders-library/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Amazon Builders&#39; Library</span><span class="lc-sub">Production engineering guidance on fairness, load shedding, and controlling burst traffic to protect backend services.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/table-of-contents/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Google Site Reliability Engineering (SRE) Book</span><span class="lc-sub">Deep chapters on handling overload, throttling, and protecting latency SLOs when demand exceeds capacity.</span></span>
</a>
<a class="link-card" href="https://github.com/donnemartin/system-design-primer" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">The System Design Primer (GitHub)</span><span class="lc-sub">Open reference on back-of-the-envelope capacity estimation and rate-limiting trade-offs across distributed APIs.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Node.js Official API Documentation</span><span class="lc-sub">Reference for <code>node:perf_hooks</code> and <code>Buffer.byteLength</code> used to benchmark all five algorithms locally.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 5 · Bài 5.1 · Case study: rate limiter phân tán</span>
<h2>So sánh năm thuật toán giới hạn tần suất bằng số liệu bộ nhớ, độ chính xác và xung tải</h2>
<p class="lead">Nói "đặt một bộ giới hạn tần suất (rate limiter) trước API" chỉ mất năm giây trong phòng phỏng vấn; nhưng chọn nhầm thuật toán ở production sẽ khiến <strong>xung tải 2× ở mép cửa sổ</strong> đánh sập cơ sở dữ liệu, âm thầm chặn oan người dùng thật sau một lúc nghỉ, hoặc đốt <strong>gấp hàng chục lần RAM Redis</strong> không cần thiết (ước lượng theo mô hình tuyến tính là ~74× ở mức <code>limit = 100</code>, còn trên Redis thật cỡ <strong>25–35×</strong> với mã hoá <code>listpack</code> và <strong>vượt 100×</strong> khi hạn mức qua ngưỡng 128 sang <code>skiplist</code>). Trong Chương 5, chúng ta thiết kế <strong>GateGuard</strong> — dịch vụ giới hạn tần suất phân tán bảo vệ <strong>LabFlow AI</strong> và <strong>LinkScale</strong> cho 50 trường đại học (<strong>10 triệu khoá hoạt động</strong>, đỉnh <strong>100.000 req/s</strong>, độ trễ kiểm tra <strong>p99 &lt; 2 ms</strong>). Trong bài mở đầu này, bạn sẽ ước lượng RAM và chi phí cụm Redis, tự đo kích thước trạng thái và chi phí tính toán tương đối trong tiến trình Node.js, cho cả 5 thuật toán (<strong>Fixed Window</strong> — cửa sổ cố định, <strong>Sliding Window Log</strong> — nhật ký cửa sổ trượt, <strong>Sliding Window Counter</strong> — bộ đếm cửa sổ trượt có trọng số, <strong>Token Bucket</strong> — xô token, và <strong>GCRA</strong> — thuật toán tốc độ ô tổng quát) đấu trực tiếp qua 4 kịch bản lưu lượng khó chịu, rồi tự truy vết từng bước công thức 1 dấu thời gian của GCRA và giới hạn theo trọng số chi phí.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/api-design/learn?lessonSlug=api-5-3-rate-limit">API &amp; System Design — 5.3 Giới hạn tần suất và hạn mức</a> (xô token cơ bản trong bộ nhớ cho lịch đặt phòng LabFlow, header <code>RateLimit</code> / <code>RateLimit-Policy</code>, mã <code>429 + Retry-After</code> và bẫy <code>trust proxy</code>), <a href="/courses/redis/learn?lessonSlug=rd-3-5-gioi-han-tan-suat">Redis — 3.5 Giới hạn tần suất, bốn cách</a> (các khuôn lệnh Redis làm giới hạn tần suất), và <a href="/courses/nginx/learn?lessonSlug=nginx-7-1-limit-req">Nginx — 7.1 limit_req</a> (chế độ làm mượt xung ở tầng proxy). Bài này không giảng lại phần nền đó mà tập trung toàn bộ vào việc so sánh cả 5 thuật toán bằng số đo thật về bộ nhớ, CPU và độ chính xác, cùng <strong>GCRA</strong> và giới hạn theo trọng số chi phí.</p></div>

<p>Các bài tiếp theo của Chương 5 sẽ xây tiếp trực tiếp từ lựa chọn thuật toán ở đây: script Lua nguyên tử &amp; nguồn đồng hồ trong Redis (<a href="/courses/system-design/learn?lessonSlug=sysd-5-2-redis-lua">Bài 5.2</a>), đồng bộ nhiều nút/nhiều vùng &amp; fail-open/fail-closed (<a href="/courses/system-design/learn?lessonSlug=sysd-5-3-phan-tan">Bài 5.3</a>), và chọn chỗ chặn biên/gateway/app (<a href="/courses/system-design/learn?lessonSlug=sysd-5-4-dat-dau">Bài 5.4</a>).</p>

<h3>1. Yêu cầu, quy mô của GateGuard và vì sao "cứ chọn Token Bucket" chưa phải câu trả lời kỹ thuật</h3>

<p>Mỗi khi đội backend cần bảo vệ pool kết nối PostgreSQL, cổng AI tốn tiền hoặc các API công khai khỏi vòng lặp lỗi và bot spam, phản xạ đầu tiên là gắn đại một middleware rate limit nhớ mang máng từ bài hướng dẫn. Ở quy mô nhỏ (vài trăm người dùng trên một VPS), thuật toán nào cũng trông có vẻ ổn. Nhưng khi lên tới <strong>10 triệu khoá hoạt động (active keys)</strong> và đỉnh <strong>100.000 req/s</strong>, chính thuật toán bạn chọn quyết định ba con số sống còn: <strong>mỗi tháng bạn trả bao nhiêu GB RAM Redis</strong>, <strong>cú xung tải (burst) lớn tới đâu có thể lọt xuống đánh sập CSDL</strong>, và <strong>người dùng thật có bị chặn oan hay không</strong>.</p>

<p><strong>Liên tưởng đời thường:</strong> Hãy tưởng tượng năm anh bảo vệ đứng gác cửa xoay hội trường trường đại học, với luật chỉ cho tối đa <strong>10 người vào mỗi 10 giây</strong>:</p>
<ul>
  <li><strong>Bảo vệ Fixed Window (Cửa sổ cố định):</strong> bấm bộ đếm cơ và cứ đúng mốc đồng hồ treo tường <code>:00</code>, <code>:10</code>, <code>:20</code> là xoay về 0. Rất đơn giản — cho tới khi một nhóm 10 người ùa vào lúc <code>09,5 giây</code> rồi 10 người nữa ùa vào lúc <code>10,5 giây</code>, làm <strong>20 người tràn vào chỉ trong 1 giây</strong>.</li>
  <li><strong>Bảo vệ Sliding Window Log (Nhật ký cửa sổ trượt):</strong> ghi chính xác từng mili-giây của mỗi người vào sổ tay rồi gạch bỏ ai đã vào quá 10 giây. Công bằng tuyệt đối 100% — cho tới khi 10 triệu khách mỗi người cần một tờ sổ dài 100 dòng và bảo vệ hết sạch giấy (cạn RAM).</li>
  <li><strong>Bảo vệ Sliding Window Counter (Bộ đếm cửa sổ trượt):</strong> chỉ giữ đúng 2 con số (tổng của 10 giây trước và tổng của 10 giây hiện tại) rồi ước lượng phần chồng lấn theo tỉ lệ thời gian. Tốn cực ít giấy — nhưng nếu cả 10 người vào dồn từ lúc <code>00,1 giây</code>, anh ta lại tưởng họ đi rải đều cả 10 giây nên đến lúc <code>12,0 giây</code> lại đuổi oan khách hoàn toàn hợp lệ.</li>
  <li><strong>Bảo vệ Token Bucket (Xô token):</strong> cứ mỗi giây thả 1 đồng xu vào cái bình chứa tối đa 10 xu; ai vào thì lấy 1 xu. Chịu được đợt khách ùa vào đột ngột — nhưng nếu bình đang đầy 10 xu bị vét sạch ở giây <code>t = 0</code> rồi khách đứng chờ lấy tiếp từng xu mới rớt xuống, vẫn có tới <code>10 + 10 = 20</code> người đi qua trong vòng 10 giây trừ khi bạn làm nhỏ dung tích bình lại.</li>
  <li><strong>Bảo vệ GCRA (Thuật toán tốc độ ô tổng quát):</strong> <strong>không cần bình xu cũng chẳng cần sổ nhật ký</strong> — chỉ đóng <strong>đúng một con dấu thời gian tương lai</strong> (<code>TAT</code> — <em>Theoretical Arrival Time</em>, thời điểm đến lý tưởng) lên thẻ khách để biết lúc nào họ "hết nợ". Chỉ một số nguyên duy nhất đó tái hiện chuẩn xác 100% toán học của Token Bucket (và cả Leaky Bucket nghiêm ngặt khi burst = 1) nhưng tốn ít bộ nhớ hơn hẳn.</li>
</ul>

<p>Trước khi so mã nguồn, hãy chốt rõ <strong>bảng yêu cầu của GateGuard</strong> để mọi đánh đổi đều gắn với con số cụ thể:</p>

<table>
  <thead>
    <tr>
      <th>Chiều yêu cầu</th>
      <th>Mục tiêu của GateGuard (LabFlow AI + LinkScale)</th>
      <th>Vì sao con số này quyết định thuật toán</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>Số khoá hoạt động (<code>K</code>)</td>
      <td><strong>10.000.000</strong> khoá (IP, user ID, API key, mã trường/tenant)</td>
      <td>Cứ mỗi 100 B phát sinh trên một khoá sẽ cộng thêm <strong>~0,93 GiB</strong> RAM thô (~1,86 GiB khi cộng thêm <strong>replica</strong> — nút bản sao dự phòng hỏng hóc của Redis chính, xem <a href="/courses/redis/learn?lessonSlug=rd-11-1-nhan-ban">Redis 11.1</a> — và dự phòng tăng trưởng).</td>
    </tr>
    <tr>
      <td>Tốc độ kiểm tra lúc đỉnh</td>
      <td><strong>100.000 req/s</strong> trên toàn bộ các API gateway</td>
      <td>Mỗi phép kiểm phải chạy <code>O(1)</code> với số vòng mạng tối thiểu (1 RTT bằng Lua ở <a href="/courses/system-design/learn?lessonSlug=sysd-5-2-redis-lua">Bài 5.2</a>) và đủ số shard Redis chịu tải.</td>
    </tr>
    <tr>
      <td>SLO độ trễ cộng thêm</td>
      <td><strong>p99 &lt; 2 ms</strong> cho mỗi request đi qua</td>
      <td>Rate limiter nằm ngay trên đường nóng đồng bộ; giữ tối thiểu vòng mạng và tránh cấu trúc dữ liệu phình to giúp độ trễ đuôi ổn định.</td>
    </tr>
    <tr>
      <td>Các gói hạn mức (quota tiers)</td>
      <td>Gói chuẩn <code>100 req/60s</code>, Doanh nghiệp <code>1.000 req/60s</code>, Auth/OTP <code>5 req/60s</code>, AI/Xuất PDF tính trọng số</td>
      <td>Thuật toán nào tốn RAM tỉ lệ thuận với <code>limit</code> sẽ vỡ trận ngay khi gói doanh nghiệp tăng hạn mức 10×.</td>
    </tr>
    <tr>
      <td>Xung tải &amp; công bằng</td>
      <td>Chặn xung 2× ở mép cửa sổ; vẫn cho xung nhỏ hợp lý (vd mở trang tải 3–5 API song song)</td>
      <td>Cần chỉnh riêng độ lớn xung (burst) độc lập với tốc độ trung bình, kèm <code>Retry-After</code> chính xác.</td>
    </tr>
  </tbody>
</table>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Tầng 1 · Biên &amp; Proxy</span><span class="lz-v">Cloudflare / nginx chặn lũ thô và rút đúng IP thật của client (học ở <a href="/courses/system-design/learn?lessonSlug=sysd-5-4-dat-dau">Bài 5.4</a>).</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 2 · GateGuard SDK</span><span class="lz-v">Các app server không trạng thái trích khoá (user/API key/IP) + trọng số endpoint, gọi GateGuard và trả <code>429 + Retry-After</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 3 · Thuật toán + Trạng thái</span><span class="lz-v"><strong>Trọng tâm bài này (5.1):</strong> chính xác những byte nào nằm trong Redis cho mỗi khoá và toán học nào quyết định cho qua/chặn + làm mượt xung.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 4 · Nguyên tử &amp; Chịu lỗi</span><span class="lz-v">Lua nguyên tử + đồng hồ máy chủ Redis (<a href="/courses/system-design/learn?lessonSlug=sysd-5-2-redis-lua">Bài 5.2</a>), đồng bộ nhiều vùng &amp; chọn fail-open/fail-closed (<a href="/courses/system-design/learn?lessonSlug=sysd-5-3-phan-tan">Bài 5.3</a>).</span></div>
</div>

<div class="note-ct"><p><strong>Liên hệ thực tế (<code>cuongthai.com</code>):</strong> Trên một VPS duy nhất <strong>6 GB RAM</strong> chạy chung Next.js, Express, PostgreSQL và Redis, từng trăm MB RAM đều đáng giá. Bản thân <code>cuongthai.com</code> đang chống spam câu hỏi AI bằng nhiều tầng hạn mức — số câu/phút, số câu/ngày và số câu/ngày theo IP (đếm đúng câu hỏi người dùng chứ không đếm vòng lặp gọi tool bên trong agent). Dùng bộ đếm <code>O(1)</code> hoặc dấu thời gian GCRA cho các luật này chỉ tốn vài KB RAM; nếu dùng Sliding Log lưu từng mốc thời gian thì chỉ một đợt bot quét IP đã tranh sạch RAM của PostgreSQL và cache.</p></div>

<h3>2. Cơ chế hoạt động của 5 thuật toán và cấu trúc lưu trong Redis</h3>

<p>Để so sánh sòng phẳng cả năm thuật toán, bạn hãy luôn nhìn <strong>hai thứ song song</strong>: (a) mỗi khoá phải lưu cấu trúc gì trong Redis, và (b) công thức nào quyết định một request đến lúc <code>now</code> được đi qua hay bị trả <code>429</code>.</p>

<ol>
  <li><strong>Fixed Window Counter (Bộ đếm cửa sổ cố định):</strong> Chia thời gian thành các ô đều nhau độ dài <code>W</code> bằng <code>bucket = Math.floor(now / W)</code>. Lưu <strong>1 số nguyên</strong> cho mỗi khoá (<code>rl:fw:{key}:{bucket}</code>) với TTL = <code>W</code>. Mỗi request tăng lên 1, cho qua nếu <code>count &lt;= limit</code>. <em>Đánh đổi:</em> rẻ nhất về bộ nhớ, nhưng vì reset đột ngột ở mép mỗi ô nên kẻ xấu gửi <code>limit</code> lượt ngay trước mép và <code>limit</code> lượt ngay sau mép ⇒ <strong>gấp đôi lưu lượng (2×) chỉ trong tích tắc</strong>. <em>Bẫy kinh điển:</em> nếu chạy <code>INCR</code> rồi mới gọi <code>EXPIRE</code> thành hai lệnh rời nhau, chỉ cần process chết hoặc rớt mạng đúng giữa hai lệnh là khoá sẽ <strong>không có TTL mãi mãi</strong> — chặn vĩnh viễn người dùng đó! Luôn gộp tăng đếm + đặt TTL nguyên tử trong một script Lua (hoặc <code>SET ... EX</code> khi khởi tạo), sẽ cài đặt chi tiết ở <a href="/courses/system-design/learn?lessonSlug=sysd-5-2-redis-lua">Bài 5.2</a>.</li>
  <li><strong>Sliding Window Log (Nhật ký cửa sổ trượt):</strong> Lưu một Redis Sorted Set (<code>ZSET</code>) chứa mốc thời gian (score) và mã duy nhất của request (member — bắt buộc duy nhất để hai request cùng 1 mili-giây không ghi đè nhau!) cho mọi request <em>được chấp nhận</em>. Khi có request mới: xoá các mục có <code>score &lt;= now - W</code>, kiểm <code>ZCARD &lt; limit</code>, nếu qua thì thêm <code>(now, reqId)</code>. <em>Đánh đổi:</em> <strong>chính xác tuyệt đối 100%</strong> trên mọi cửa sổ trượt độ dài <code>W</code>, không bao giờ có xung mép — nhưng RAM phình tuyến tính theo <code>K × limit</code> và mỗi lần kiểm cần nhiều thao tác trên ZSET (<code>O(log N + M)</code>).</li>
  <li><strong>Sliding Window Counter (Bộ đếm cửa sổ trượt có trọng số):</strong> Giữ <strong>2 số nguyên</strong> — tổng số request của cửa sổ trước (<code>prev</code>) và cửa sổ hiện tại (<code>curr</code>). Tính phần thời gian đã trôi qua trong cửa sổ hiện tại <code>elapsed = now % W</code> rồi nhân cửa sổ trước với tỉ lệ chồng lấn: <code>est = prev × (1 - elapsed / W) + curr</code>. Cho qua nếu <code>est &lt; limit</code>. <em>Đánh đổi:</em> RAM hằng số <code>O(1)</code> (2 khoá) và triệt tiêu cú nhảy 2× ở mép — <strong>nhưng</strong> dựa trên giả định ngầm rằng lưu lượng cửa sổ trước rải đều. Khi lưu lượng đi thành từng cụm (bursty), nó vừa hơi lọt (~10%) lại vừa <strong>chặn oan request hoàn toàn hợp lệ</strong>!</li>
  <li><strong>Token Bucket (Xô token):</strong> Lưu một Redis <code>Hash</code> gồm <strong>2 trường</strong>: <code>tokens</code> (số token còn lại, tối đa bằng sức chứa xung <code>B</code>) và <code>last_ts</code> (mốc thời gian rót lần gần nhất). Khi request tới, tính lười (lazy refill) lượng token chảy thêm <code>(now - last_ts) × (limit / W)</code> không vượt quá <code>B</code>, rồi trừ <code>cost</code> nếu <code>tokens &gt;= cost</code>. <em>Đánh đổi:</em> RAM <code>O(1)</code>, hồi phục mượt, chịu được xung ngắn hợp lệ tới <code>B</code> — tuy nhiên lưu Hash 2 trường vẫn tốn bộ nhớ và đóng gói hơn một số nguyên đơn.</li>
  <li><strong>GCRA (Generic Cell Rate Algorithm — Thuật toán tốc độ ô tổng quát):</strong> Ra đời từ mạng viễn thông ATM (chuẩn ITU-T) và nay được dùng rộng rãi trong các API gateway hiện đại (và module <code>redis-cell</code>), GCRA <strong>tương đương hoàn toàn về mặt toán học với Token Bucket và Leaky Bucket (dạng meter)</strong> nhưng chỉ cần lưu <strong>ĐÚNG MỘT dấu thời gian duy nhất cho mỗi khoá</strong>: <code>TAT</code> (<em>Theoretical Arrival Time</em> — thời điểm đến lý tưởng, cũng là lúc "xô ảo" đầy trở lại). Định nghĩa:
    <ul>
      <li><strong>Chu kỳ phát (emission interval) <code>T = W / limit</code></strong> (vd hạn mức <code>10 req / 10s</code> ⇒ <code>T = 1.000 ms</code> cho mỗi request).</li>
      <li><strong>Độ dung thứ xung (burst tolerance) <code>τ = (B - 1) × T</code></strong>, với <code>B</code> là số request liên tiếp tối đa cho phép trong cùng một khoảnh khắc (nên tổng ngân sách xung quy ra thời gian là <code>B × T = T + τ</code>).</li>
      <li>Khi một request có trọng số <code>cost</code> đến ở thời điểm <code>now</code>: tính <code>base = Math.max(tat, now)</code>, <code>newTat = base + cost × T</code>, và <code>allowAt = newTat - B × T</code>. Nói bằng lời đời thường, <code>allowAt = newTat - B × T</code> nghĩa là <strong>"request này được phép đến sớm tối đa <code>B × T</code> so với <code>TAT</code> mới"</strong> — hễ đến sớm hơn mốc <code>allowAt</code> đó thì bị chặn.</li>
      <li>Nếu <code>now &lt; allowAt</code>: <strong>từ chối <code>429</code></strong>, <strong>không</strong> sửa <code>tat</code>, và tính thời gian chờ nội bộ <code>waitMs = Math.ceil(allowAt - now)</code> (tính bằng ms). Lưu ý quan trọng: header chuẩn HTTP <code>Retry-After</code> (RFC 9110) chỉ nhận <strong>số giây nguyên</strong> (hoặc HTTP-date, tuyệt đối không có đơn vị <code>ms</code>!), nên middleware phải trả <code>Retry-After: Math.ceil(waitMs / 1000)</code> (vd <code>700 ms</code> thành <code>Retry-After: 1</code>); nếu client cần độ chính xác ms, hãy thêm header riêng (như <code>X-RateLimit-Reset-Ms</code>) hoặc dùng trường <code>reset</code> của header <code>RateLimit</code>. Ngược lại: <strong>cho qua</strong>, lưu <code>tat = newTat</code>, và đặt hạn sống tự huỷ <code>TTL = newTat - now</code> bằng lệnh <code>PEXPIREAT</code> (lệnh Redis đặt thời điểm hết hạn theo mốc Unix mili-giây tuyệt đối; xem <a href="/courses/redis/learn?lessonSlug=rd-2-2-het-han">Redis 2.2</a>).</li>
    </ul>
    <p><em>Ví dụ số nhanh 3 dòng</em> (<code>T = 1.000 ms</code>, <code>B = 3</code> ⇒ <code>B × T = 3.000 ms</code>, 4 request liên tiếp — bảng đầy đủ 8 lượt ở §5):</p>
    <ul>
      <li><strong>#1 (<code>t = 0 ms</code>):</strong> <code>newTat = 0 + 1000 = 1000</code>, <code>allowAt = 1000 - 3000 = -2000</code> ⇒ <code>0 &gt;= -2000</code> → <strong>200 OK</strong>, lưu <code>TAT = 1000</code>.</li>
      <li><strong>#2 (<code>t = 100 ms</code>) &amp; #3 (<code>t = 200 ms</code>):</strong> đẩy <code>TAT</code> lên <code>2000</code> rồi <code>3000</code> (<code>allowAt = -1000</code>, rồi <code>0</code>) → cả hai <strong>200 OK</strong>; đã dùng hết 3 suất xung.</li>
      <li><strong>#4 (<code>t = 300 ms</code>):</strong> <code>newTat = 3000 + 1000 = 4000</code>, <code>allowAt = 4000 - 3000 = 1000</code> ⇒ <code>300 &lt; 1000</code> → <strong>429</strong>, giữ nguyên <code>TAT = 3000</code>, chờ nội bộ <code>700 ms</code> → trả header HTTP <code>Retry-After: 1</code>.</li>
    </ul>
  </li>
</ol>

<p><strong>Phân biệt hai dạng Leaky Bucket (Xô rò):</strong> Sách vở hay gộp hai cơ chế rất khác nhau dưới cùng tên "Leaky Bucket". <strong>Dạng meter (đo và từ chối — policing)</strong> theo dõi mực nước ảo rút đều theo thời gian và <em>từ chối ngay bằng <code>429</code></em> khi tràn — dạng này tương đương toán học với GCRA (và Token Bucket). <strong>Dạng queue (xếp hàng — shaping)</strong> bỏ các request dư vào hàng đợi FIFO rồi nhả xuống backend theo nhịp đều — giống <code>limit_req</code> của Nginx khi <em>không</em> bật <code>nodelay</code> (<a href="/courses/nginx/learn?lessonSlug=nginx-7-1-limit-req">Nginx 7.1</a>) — đổi lấy dòng chảy mượt bằng cách tăng độ trễ chờ và chỉ trả lỗi khi hàng đợi đầy.</p>

<p>Nhìn cách 5 thuật toán ánh xạ sang cấu trúc dữ liệu trong Redis (để ý cặp ngoặc <code>{u_42}</code> — hash tag giúp mọi khoá của cùng người dùng <code>u_42</code> rơi vào cùng một slot Redis Cluster, giải thích rõ ở §7; <em>đoạn này chỉ minh hoạ bố cục khoá — không chạy trong sandbox; <a href="/courses/system-design/learn?lessonSlug=sysd-5-2-redis-lua">Bài 5.2</a> sẽ viết script Lua nguyên tử chạy trên Redis thật</em>):</p>

<pre><code class="language-text"><span class="tok-comment"># Minh hoạ cấu trúc khoá Redis cho mỗi người gọi (không chạy ở đây; xem Bài 5.2 để viết Lua nguyên tử)</span>
1. Fixed Window:    STRING  rl:fw:{u_42}:29810455     -&gt; "87"                       (1 số nguyên, TTL=60s)
2. Sliding Log:     ZSET    rl:sl:{u_42}              -&gt; { (1733500001020, "r1"),   (tới limit phần tử!
                                                           (1733500001480, "r2"),    RAM phình O(K * limit))
                                                           ... 100 phần tử ... }
3. Sliding Counter: STRING  rl:sc:{u_42}:29810454     -&gt; "100"                      (2 khoá cùng slot:
                    STRING  rl:sc:{u_42}:29810455     -&gt; "12"                        trước + nay, TTL=120s)
4. Token Bucket:    HASH    rl:tb:{u_42}              -&gt; { tokens: "4.25",          (1 Hash, 2 trường)
                                                           last_ts: "1733500012500" }
5. GCRA:            STRING  rl:gcra:{u_42}            -&gt; "1733500018000"            (ĐÚNG 1 số nguyên TAT!
                                                                                     PEXPIREAT = TAT)</code></pre>

<p>Theo dõi luồng quyết định 5 bước của một phép kiểm GCRA trước khi ta chạy đo đạc thật:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1 · Đọc</span><span class="lz-t">Lấy 1 số <code>TAT</code></span><span class="lz-d">Tra khoá <code>rl:gcra:{key}</code>. Nếu chưa có (user đang rảnh), coi <code>TAT = 0</code> để <code>base = now</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2 · Cộng</span><span class="lz-t">Tính <code>newTat</code></span><span class="lz-d"><code>base = max(TAT, now)</code> rồi <code>newTat = base + cost × T</code>. Thời gian nghỉ tự động "hồi đầy" hạn mức mà không cần cron job.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3 · So cửa</span><span class="lz-t">So <code>now</code> với <code>allowAt</code></span><span class="lz-d">Tính <code>allowAt = newTat - B × T</code>. Nếu <code>now &lt; allowAt</code> nghĩa là request tới sớm hơn ngưỡng dung thứ xung <code>τ</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4a · 429</span><span class="lz-t">Chặn sạch (không ghi)</span><span class="lz-d">Giữ nguyên <code>TAT</code> cũ để retry không kéo dài án phạt. Tính chờ nội bộ <code>waitMs = ceil(allowAt - now)</code> (ms) rồi trả header HTTP <code>Retry-After: Math.ceil(waitMs / 1000)</code> (số giây nguyên, vd <code>700 ms</code> → <code>1</code>; cần độ chính xác ms thì thêm header riêng hoặc trường <code>reset</code> của <code>RateLimit</code>).</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4b · 200</span><span class="lz-t">Lưu <code>TAT</code> + TTL</span><span class="lz-d">Ghi <code>TAT = newTat</code> kèm <code>PEXPIREAT = newTat</code> (hoặc <code>TTL = ceil(newTat - now)</code>). Hết thời gian chờ tới <code>TAT</code>, khoá tự xoá khỏi RAM khi xô đã đầy lại.</span></div>
</div>

<h3>3. Đo bộ nhớ và tốc độ CPU: vì sao Sliding Log sập ở quy mô lớn</h3>

<p>Con số trước, cảm tính sau. Demo 1 (<code>chay/sysd-5-1-thuat-toan/01-uoc-luong-bo-nho-5-thuat-toan.mjs</code>) ước lượng RAM cụm Redis và chi phí cloud hằng tháng cho <strong>10 triệu khoá hoạt động</strong> của GateGuard (giả định hạn mức <code>100 req/60s</code>, hệ số dự phòng/replica <code>×2</code>, giá tham khảo managed Redis <code>$15/GiB/tháng</code>), sau đó đo thật kích thước payload tuần tự hoá và tốc độ CPU trong Node.js trên <strong>10.000 khoá đầy hạn mức</strong> qua <strong>100.000 phép kiểm</strong>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sysd-5-1-thuat-toan/01-uoc-luong-bo-nho-5-thuat-toan.mjs (mô hình RAM Redis &amp; vòng lặp nóng GCRA)</span>
const REDIS_MODEL = {
  fixedWindow:    { label: &#39;Fixed Window&#39;,           bytesPerKey: () =&gt; 88 },
  slidingLogAvg:  { label: &#39;Sliding Log (TB 50%)&#39;,   bytesPerKey: (lim) =&gt; 96 + Math.round(lim * AVG_FILL_RATIO) * 64 },
  slidingLogMax:  { label: &#39;Sliding Log (100% day)&#39;, bytesPerKey: (lim) =&gt; 96 + lim * 64 },
  slidingCounter: { label: &#39;Sliding Counter&#39;,        bytesPerKey: () =&gt; 176 },
  tokenBucket:    { label: &#39;Token Bucket&#39;,           bytesPerKey: () =&gt; 144 },
  gcra:           { label: &#39;GCRA (1 TAT)&#39;,           bytesPerKey: () =&gt; 88 },
};

<span class="tok-comment">// Phép kiểm O(1) của GCRA: 1 lần tra Map, 2 phép cộng/trừ, 1 phép so sánh</span>
const tat = m.get(k);
const base = Math.max(tat, now);
const newTat = base + T;
if (newTat - now &gt; W) return false;
m.set(k, newTat);
return true;</code></pre>

<div class="out">=== PHAN A: UOC LUONG RAM REDIS CHO 5 THUAT TOAN (GATEGUARD) ===
Gia dinh: 10,000,000 key hoat dong | Han muc 100 req/60s | Dinh 100,000 QPS | He so du phong x2 | Gia RAM $15/GiB/thang
Thuat toan                 |   B/key | RAM thuc (GiB) | Cum x2 (GiB) | Chi phi/thang | Do phuc tap
----------------------------------------------------------------------------------------------
Fixed Window               |      88 |           0.82 |         1.64 |           $25 | O(K)
Sliding Log (TB 50%)       |    3296 |          30.70 |        61.39 |          $921 | O(K * limit)
Sliding Log (100% day)     |    6496 |          60.50 |       121.00 |        $1,815 | O(K * limit)
Sliding Counter            |     176 |           1.64 |         3.28 |           $49 | O(K)
Token Bucket               |     144 |           1.34 |         2.68 |           $40 | O(K)
GCRA (1 TAT)               |      88 |           0.82 |         1.64 |           $25 | O(K)

--- Kiem chung do phinh khi han muc tang 10x (100 -&gt; 1,000 req/60s) ---
- Sliding Log (100% day, mo hinh): 60.50 GiB (limit=100) -&gt; 596.94 GiB (limit=1,000) [tang 9.9x]
- GCRA / Fixed Window (mo hinh):   0.82 GiB (limit=100) -&gt; 0.82 GiB (limit=1,000) [khong doi 1.0x]
Luu y: Mo hinh tuyen tinh 64 B/muc la uoc luong nhanh. Redis that dung listpack (~20-30 B/muc) khi &lt;= 128 muc va skiplist (~100+ B/muc) khi &gt; 128; hay do bang MEMORY USAGE tren Redis that.

=== PHAN B: DO TRONG BO NHO NODE.JS (10,000 KEY DAY HAN MUC 100, 100,000 PHEP KIEM, EPOCH Date.now()) ===
Fixed Window     | truong=  1 | payload/key=  28 B ( 0.27 MiB/10,000k) |   3.27 ms (0.03 us/op, 30,624,739 ops/s)
Sliding Log      | truong=100 | payload/key=1401 B (13.36 MiB/10,000k) |  10.34 ms (0.10 us/op,  9,669,310 ops/s)
Sliding Counter  | truong=  2 | payload/key=  36 B ( 0.34 MiB/10,000k) |   5.33 ms (0.05 us/op, 18,766,860 ops/s)
Token Bucket     | truong=  2 | payload/key=  33 B ( 0.31 MiB/10,000k) |   6.41 ms (0.06 us/op, 15,603,058 ops/s)
GCRA (1 TAT)     | truong=  1 | payload/key=  13 B ( 0.12 MiB/10,000k) |   3.93 ms (0.04 us/op, 25,439,629 ops/s)</div>

<p>Đo một lần chạy trên máy soạn (macOS arm64, Node 26.8.1 — thời gian CPU trên máy bạn sẽ khác, còn số byte/key và giá <code>$15/GiB/tháng</code> ở Phần A là <strong>ước lượng nhanh theo mô hình</strong>, không phải số đo trên Redis thật). Ba bài học đập ngay vào mắt:</p>

<ol>
  <li><strong>Sliding Log phình theo <code>O(K × limit)</code> — nặng gấp hàng chục lần GCRA và vỡ trận khi tăng hạn mức:</strong> Theo mô hình tuyến tính đơn giản (<code>96 + limit × 64 B/phần tử</code>), 10 triệu khoá đầy ở <code>limit = 100</code> ước lượng cần <code>60,50 GiB</code> thô (<code>121,00 GiB</code> cụm ×2, ~$1.815/tháng) so với <code>0,82 GiB</code> thô (~$25/tháng) của GCRA. <strong>Thực tế Redis cần nhớ:</strong> vì <code>limit = 100 &lt;= 128</code> (ngưỡng mặc định <code>zset-max-listpack-entries</code>), Redis thật lưu ZSET nhỏ dạng <strong><code>listpack</code></strong> (mảng byte nén liền kề, chỉ ~20–30 B/phần tử — xem <a href="/courses/redis/learn?lessonSlug=rd-5-2-ma-hoa-bo-nho">Redis 5.2</a>), nên RAM thật ở <code>limit = 100</code> vào khoảng <strong>~20–30 GiB thô (~25–35× GCRA)</strong> — mô hình 64 B/mục đang phóng đại khoảng 2–3× ở đúng ngưỡng này. Nhưng ngay khi gói Doanh nghiệp vượt qua 128 phần tử (vd <code>limit = 1.000 req/60s</code>), Redis chuyển ZSET sang cấu trúc <strong><code>skiplist</code></strong> (danh sách nhảy nhiều tầng + bảng băm, tốn ~100+ B/phần tử), đẩy RAM thật <em>vượt cả</em> con số <code>596,94 GiB</code> của mô hình (vượt xa 100× GCRA, tiến tới ~1 TiB thô!), trong khi GCRA vẫn đứng yên ở <strong><code>O(K)</code> (~<code>0,82 GiB</code>)</strong>. Hãy tự kiểm bằng lệnh <code>MEMORY USAGE &lt;key&gt;</code> trên Redis thật để biết đúng số byte của hệ thống bạn.</li>
  <li><strong>GCRA gọn ngang Fixed Window và nhẹ hơn cả Token Bucket:</strong> Khi dùng mốc epoch-ms 13 chữ số thật từ <code>Date.now()</code> (giống ví dụ <code>1733500018000</code> ở §2), payload JSON ở Phần B của GCRA chỉ gồm <strong>1 trường (<code>13 B</code>/khoá)</strong> so với <code>28 B</code> của Fixed Window, <code>33 B</code> của Token Bucket, <code>36 B</code> của Sliding Counter và <strong><code>1.401 B</code></strong> của 100 mốc thời gian trong Sliding Log (~<strong>108×</strong>). Vì kích thước JSON thô phụ thuộc độ dài chữ số và tên khoá, điểm cốt lõi cần nhìn là <strong>tỉ lệ tăng trưởng</strong>: hằng số <code>O(1)</code> so với tuyến tính <code>O(limit)</code>.</li>
  <li><strong>Chi phí tính toán trong tiến trình vs. nút thắt thật của Redis:</strong> Trong phép đo <code>Map</code>/mảng JS ngay trong một tiến trình Node.js ở Phần B (100.000 lượt kiểm), GCRA tốn <strong><code>3,93 ms</code></strong> còn Sliding Log tốn <strong><code>10,34 ms</code></strong> (chi phí tính toán nội bộ nặng hơn ~2,6× do phải quét và cắt mảng). <strong>Đừng nhầm số này với thông lượng Redis thật:</strong> Redis thật bị giới hạn bởi độ trễ mạng (RTT), đóng gói RESP và thực thi Lua — chỉ cỡ <strong>vài chục đến vài trăm nghìn ops/s mỗi shard</strong>, không phải vài chục triệu. Một lệnh <code>ZREMRANGEBYSCORE</code> trên khoảng 100 phần tử trong Redis chỉ tốn vài micro-giây, nên CPU ở <code>limit = 100</code> <em>không</em> phải thứ làm vỡ SLO <code>p99 &lt; 2 ms</code>. Lý do chính phải chặn Sliding Log ở quy mô lớn là <strong>tốn RAM <code>O(K × limit)</code></strong> và <strong>chi phí nhiều lệnh / vòng mạng</strong> (nếu không gom vào Lua).</li>
</ol>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — ghi luôn cả request bị từ chối <code>429</code> vào Sliding Window Log (hoặc chạy Sliding Log chung Redis bật <code>allkeys-lru</code>).</strong> Rất nhiều sự cố production đến từ lỗi này. Thứ nhất, nếu bạn <code>ZADD</code> <em>trước</em> khi kiểm <code>ZCARD</code> (hoặc vẫn ghi dấu thời gian khi trả <code>429</code>), một client lỗi cứ 500 ms gọi lại một lần sẽ tự nhồi đầy nhật ký của chính mình mãi mãi — bị khoá vĩnh viễn dù không làm được việc gì, đồng thời đốt RAM cho lưu lượng rác. Thứ hai, nếu botnet tạo hàng triệu khoá khiến Redis chạm trần RAM cứng <code>maxmemory</code> cùng chính sách đẩy khoá <code>allkeys-lru</code> (tự xoá các khoá ít dùng gần nhất khi hết RAM — xem <a href="/courses/redis/learn?lessonSlug=rd-9-2-day-khoa">Redis 9.2</a>), Redis sẽ âm thầm đẩy khoá rate-limit ra ngoài (tự tắt luôn bảo vệ!) hoặc xoá nhầm phiên đăng nhập! Luôn tách Redis rate-limit riêng với thuật toán <code>O(1)</code> và <strong>tuyệt đối không</strong> ghi lượt bị từ chối vào hạn mức đã dùng.</p></div>

<h3>4. Đối đầu độ chính xác và kiểm soát xung: đo thật qua 4 kịch bản lưu lượng</h3>

<p>Bộ nhớ mới là một nửa câu chuyện. Điều gì xảy ra khi lưu lượng thật — và kẻ tấn công thật — đánh vào cả 5 thuật toán cùng đặt một hạn mức danh nghĩa (<strong><code>10 req / 10s</code></strong>)? Demo 2 (<code>chay/sysd-5-1-thuat-toan/02-mo-phong-5-thuat-toan-chinh-xac.mjs</code>) cài đặt từ gốc cả 5 thuật toán với đồng hồ ảo tất định (cộng thêm <strong>GCRA siết xung <code>B = 3</code></strong>) và cho chạy qua 4 kịch bản phơi bày đủ mọi điểm yếu. Hai chỉ số xuất hiện trong mọi bảng: <strong><code>Max/10s thuc</code></strong> (kéo một thước đo dài đúng 10 giây trượt qua mọi mốc thời gian được cho qua rồi lấy đoạn đông nhất — hễ lớn hơn <code>10</code> tức là vượt hạn mức cửa sổ trượt!) và <strong><code>Max/1s</code></strong> (số request tối đa lọt qua trong bất kỳ lát cắt 1 giây nào, đo sức ép xung tức thời dội xuống CSDL):</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sysd-5-1-thuat-toan/02-mo-phong-5-thuat-toan-chinh-xac.mjs (lõi Sliding Counter vs GCRA)</span>
function createSlidingCounter(limit, windowMs) {
  let win = -1, prev = 0, curr = 0;
  return {
    name: &#39;Sliding Counter&#39;,
    allow(now) {
      const w = Math.floor(now / windowMs);
      if (w !== win) { prev = w === win + 1 ? curr : 0; curr = 0; win = w; }
      const weight = (windowMs - (now % windowMs)) / windowMs;
      if (prev * weight + curr &gt;= limit) return false;
      curr++; return true;
    },
  };
}

function createGcra(limit, windowMs, burst = limit) {
  const T = windowMs / limit;
  const maxDelay = burst * T;
  let tat = 0;
  return {
    name: &#96;GCRA (B=&#36;{burst})&#96;,
    allow(now) {
      const newTat = Math.max(tat, now) + T;
      if (newTat - now &gt; maxDelay + 1e-9) return false;
      tat = newTat; return true;
    },
  };
}</code></pre>

<div class="out">=== KICH BAN 1: TAN CONG MEP CUA SO (BOUNDARY BURST) ===
Mo ta: Gui 10 req luc 9.5s va 10 req luc 10.5s (20 req trong 1.1 giay) (Tong gui: 20 req | Han muc: 10 req/10s)
Thuat toan             | Cho qua | Tu choi | Max/10s thuc | Max/1s | Danh gia
----------------------------------------------------------------------------------------
Fixed Window           |      20 |       0 |           20 |     10 | Vuot 2.00x cua so!
Sliding Log            |      10 |      10 |           10 |     10 | Chuan
Sliding Counter        |      11 |       9 |           11 |     10 | Vuot 1.10x cua so!
Token Bucket (B=10)    |      11 |       9 |           11 |     10 | Vuot 1.10x cua so!
GCRA (B=10)            |      11 |       9 |           11 |     10 | Vuot 1.10x cua so!
GCRA (B=3)             |       4 |      16 |            4 |      3 | Chu dong ep xung (&lt;= 3/dot)

=== KICH BAN 2: LUU LUONG DEU DAN (STEADY TRAFFIC) ===
Mo ta: Gui 20 req deu dan, moi 1.0s dung 1 req trong 20 giay (Tong gui: 20 req | Han muc: 10 req/10s)
Thuat toan             | Cho qua | Tu choi | Max/10s thuc | Max/1s | Danh gia
----------------------------------------------------------------------------------------
Fixed Window           |      20 |       0 |           10 |      1 | Chuan
Sliding Log            |      20 |       0 |           10 |      1 | Chuan
Sliding Counter        |      19 |       1 |           10 |      1 | Lech 1 req tai mep t=10s
Token Bucket (B=10)    |      20 |       0 |           10 |      1 | Chuan
GCRA (B=10)            |      20 |       0 |           10 |      1 | Chuan
GCRA (B=3)             |      20 |       0 |           10 |      1 | Chu dong ep xung (&lt;= 3/dot)

=== KICH BAN 3: XUNG DON DAU CUA SO (FRONT-LOADED BURST) ===
Mo ta: 10 req luc 0.1s, nghi hon 11.7s, roi 10 req luc 12.0s (tat ca 20 req deu hop le) (Tong gui: 20 req | Han muc: 10 req/10s)
Thuat toan             | Cho qua | Tu choi | Max/10s thuc | Max/1s | Danh gia
----------------------------------------------------------------------------------------
Fixed Window           |      20 |       0 |           10 |     10 | Chuan
Sliding Log            |      20 |       0 |           10 |     10 | Chuan
Sliding Counter        |      13 |       7 |           10 |     10 | Chan oan 7 req hop le!
Token Bucket (B=10)    |      20 |       0 |           10 |     10 | Chuan
GCRA (B=10)            |      20 |       0 |           10 |     10 | Chuan
GCRA (B=3)             |       6 |      14 |            3 |      3 | Chu dong ep xung (&lt;= 3/dot)

=== KICH BAN 4: BAO XUNG 150MS + DUOI DEU (MICRO-BURST) ===
Mo ta: 15 req don trong 140ms, sau do 5 req cach nhau 1.0s (Tong gui: 20 req | Han muc: 10 req/10s)
Thuat toan             | Cho qua | Tu choi | Max/10s thuc | Max/1s | Danh gia
----------------------------------------------------------------------------------------
Fixed Window           |      10 |      10 |           10 |     10 | Chuan
Sliding Log            |      10 |      10 |           10 |     10 | Chuan
Sliding Counter        |      10 |      10 |           10 |     10 | Chuan
Token Bucket (B=10)    |      15 |       5 |           15 |     10 | Vuot 1.50x cua so!
GCRA (B=10)            |      15 |       5 |           15 |     10 | Vuot 1.50x cua so!
GCRA (B=3)             |       8 |      12 |            8 |      3 | Chu dong ep xung (&lt;= 3/dot)</div>

<p>Đọc kỹ bốn bảng số liệu này — chúng phơi bày <strong>bốn sự thật kỹ thuật mà hầu hết bài viết tóm tắt trên mạng hay bỏ qua</strong>:</p>

<ol>
  <li><strong>Kịch bản 1 (Tấn công mép cửa sổ):</strong> Fixed Window cho lọt trọn <strong><code>20/20</code></strong> request trong 1,1 giây (<strong>vượt <code>2,00×</code></strong>!). Sliding Log giữ chuẩn tuyệt đối <strong><code>10/20</code></strong>. Sliding Counter, Token Bucket (<code>B=10</code>) và GCRA (<code>B=10</code>) đều cho qua <strong><code>11/20</code></strong> (<code>1,10×</code>): với Token Bucket/GCRA đó đơn giản là 1 token kịp hồi lại trong 1 giây nghỉ giữa <code>9,5s</code> và <code>10,5s</code>; còn với Sliding Counter là sai số xấp xỉ <code>10 × 0,95 = 9,5 &lt; 10</code>. Trong khi đó <strong>GCRA (<code>B=3</code>)</strong> chỉ cho qua <strong><code>4/20</code></strong> (3 ở đợt đầu + 1 sau 1 giây), che chắn cực tốt cho CSDL phía sau.</li>
  <li><strong>Kịch bản 2 (Lưu lượng đều đặn):</strong> Mọi thuật toán đều cho qua đủ <code>20/20</code> <em>ngoại trừ</em> Sliding Counter bị rớt mất 1 request đúng tại mép <code>t = 10.000 ms</code> vì ở ngay đầu cửa sổ mới, <code>elapsed = 0 ⇒ weight = 1,0 ⇒ est = prev × 1,0 + 0 = 10 &gt;= limit</code> dù request lúc <code>t = 0 ms</code> đã hết hạn — đây là hệ quả trực tiếp của bất đẳng thức <code>prev × 1,0 &gt;= limit</code> tại mép.</li>
  <li><strong>Kịch bản 3 (Xung dồn đầu cửa sổ — lỗi chặn oan ít ai nhắc của Sliding Window Counter):</strong> Người dùng gửi 10 request lúc <code>0,1s</code>, nghỉ hẳn <strong>hơn 11,7 giây</strong> (tức cửa sổ 10 giây đã trống hoàn toàn!), rồi gửi tiếp 10 request hợp lệ rải cách nhau 20 ms từ <code>12,00s</code> tới <code>12,18s</code>. Fixed Window, Sliding Log, Token Bucket (<code>B=10</code>) và GCRA (<code>B=10</code>) đều công bằng cho qua <strong><code>20/20</code></strong>. Riêng <strong>Sliding Window Counter chặn oan tới <code>7</code> request hợp lệ</strong> (chỉ cho qua <code>13/20</code>!): vì trọng số ở đoạn này xấp xỉ <code>0,8</code> (giảm dần từ <code>0,800</code> xuống <code>0,782</code> khi request rải 20 ms), chỉ 3 lượt đầu lọt dưới <code>10</code> (<code>est = 8,00</code>, <code>8,98</code>, <code>9,96</code>) rồi 7 lượt sau bị chặn — do nó "ảo giác" rằng vẫn còn ~8 request mới gửi gần đây, trong khi cả 10 request đó đã xảy ra từ 12 giây trước!</li>
  <li><strong>Kịch bản 4 (Bão xung 150 ms — chứng minh Token Bucket ≡ GCRA và bóc trần bẫy <code>B + rate × W</code>):</strong> Nhìn dọc qua <em>cả bốn kịch bản</em>, <code>Token Bucket (B=10)</code> và <code>GCRA (B=10)</code> cho ra <strong>quyết định cho qua/chặn giống hệt nhau từng con số (<code>11</code>, <code>20</code>, <code>20</code>, <code>15</code>)</strong> — tức chúng tương đương toán học (<em>đẳng cấu</em>), chỉ là hai cách viết cùng một quy tắc. Nhưng hãy nhìn kỹ Kịch bản 4: cả hai đều cho lọt <strong><code>15/20</code></strong> request chỉ trong 5 giây (<code>Max/10s thuc = 15</code>, <strong>vượt <code>1,50×</code></strong> cửa sổ 10 giây!). Khi siết xung xuống <strong>GCRA (<code>B=3</code>)</strong>, tải đỉnh rơi xuống chỉ còn <code>3 req/s</code> và tổng 10s còn <code>8</code> mà vẫn cho qua sạch cả 5 request đều đặn phía sau. Xem trục thời gian 5 giây dưới đây để thấy ngay vì sao có con số <code>B + rate × W</code>:</li>
</ol>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">t = 0,00–0,14s</span><span class="lz-t">Xả cạn xô đầy (<code>+10 req</code>)</span><span class="lz-d">Client bắn 15 request trong 140 ms. Xô đang đầy <code>B = 10</code> nên 10 lượt qua ngay, 5 lượt nhận <code>429</code>. Lúc này xô trống rỗng.</span></div>
  <div class="lz-step"><span class="lz-k">t = 1,0–5,0s</span><span class="lz-t">Ăn tiếp lượt nạp mới (<code>+5 req</code>)</span><span class="lz-d">Tốc độ nạp lại là <code>r = limit / W = 1 req/s</code>. Mỗi giây có thêm 1 token nên cả 5 request đều đặn ở giây <code>1..5</code> đều đi qua!</span></div>
  <div class="lz-step"><span class="lz-k">Cộng trong 5s</span><span class="lz-t"><code>10 + 5 = 15 req</code> (tới <code>B + r×W</code>)</span><span class="lz-d">Mới 5 giây đã lọt <code>15</code> lượt. Nếu tiếp tục gọi đều <code>1 req/s</code> hết cửa sổ <code>W = 10s</code>, tổng số lọt tiến gần tới <code>B + r×W = 20</code> khi đặt <code>B = limit</code>!</span></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — tưởng rằng đặt <code>Token Bucket(capacity = limit)</code> sẽ bảo đảm "tối đa <code>limit</code> request trong bất kỳ cửa sổ <code>W</code> nào".</strong> Như Kịch bản 4 vừa chứng minh, đặt <code>B = limit</code> chỉ bỏ được cú nhảy 2× <em>tức thời tại mép cửa sổ</em>, chứ <strong>không</strong> chặn được trần trên cửa sổ trượt: client có thể xả hết <code>B = 10</code> ở <code>t = 0</code> rồi ăn tiếp mỗi giây 1 token trong 9 giây tiếp theo = <code>19</code> request trong 9,5 giây! Muốn bảo vệ CSDL hay cổng LLM khỏi bão xung, hãy tách riêng sức chứa xung nhỏ hơn hạn mức cửa sổ (vd <code>GCRA(rate = 10/10s, B = 2..3)</code>). Còn nếu hợp đồng pháp lý/tính tiền cấm tuyệt đối vượt <code>N</code> lượt trong mọi cửa sổ trượt (và <code>N</code> nhỏ như <code>5 OTP/phút</code>), hãy dùng <strong>Sliding Window Log</strong>.</p></div>

<p>Dưới đây là <strong>bảng ma trận quyết định</strong> tổng hợp cả năm thuật toán cạnh nhau (ký hiệu: <code>r = limit / W</code> là tốc độ nạp lại ổn định, <code>B</code> là sức chứa xung, và cột RAM ghi theo mô hình §3 kèm lưu ý <code>listpack</code>/<code>skiplist</code> của Redis):</p>

<table>
  <thead>
    <tr>
      <th>Thuật toán</th>
      <th>Trạng thái Redis</th>
      <th>RAM (10M khoá, lim=100)</th>
      <th>Xung mép 2×?</th>
      <th>Chặn oan (false positive)?</th>
      <th>Ép xung &amp; Trọng số</th>
      <th>Hợp nhất cho việc gì</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Fixed Window</strong></td>
      <td>1 khoá số nguyên</td>
      <td>~<code>0,82 GiB</code> mô hình (<code>O(K)</code>)</td>
      <td><strong>Có (2,00×)</strong></td>
      <td>Không</td>
      <td>Thô; khó làm mượt xung</td>
      <td>Hàng rào thô siêu rẻ, hạn mức theo ngày (<code>10k/ngày</code>)</td>
    </tr>
    <tr>
      <td><strong>Sliding Log</strong></td>
      <td>1 ZSET (<code>limit</code> mục)</td>
      <td>~<code>20–30 GiB</code> listpack / <code>60,5 GiB</code> mô hình (<code>O(K×limit)</code>)</td>
      <td><strong>Không (chuẩn 1,00×)</strong></td>
      <td>Không</td>
      <td>Không ép xung; trọng số làm phình ZSET</td>
      <td>Route bảo mật hạn mức nhỏ (OTP <code>5/phút</code>, đăng nhập <code>10/15p</code>)</td>
    </tr>
    <tr>
      <td><strong>Sliding Counter</strong></td>
      <td>2 khoá số nguyên</td>
      <td>~<code>1,64 GiB</code> mô hình (<code>O(K)</code>)</td>
      <td>Nhỏ (~1,10×)</td>
      <td><strong>Có (xung dồn đầu cửa sổ)</strong></td>
      <td>Không chỉnh riêng độ lớn xung được</td>
      <td>Lưu lượng công khai rải đều, chấp nhận sai số nhỏ</td>
    </tr>
    <tr>
      <td><strong>Token Bucket</strong></td>
      <td>1 Hash (2 trường)</td>
      <td>~<code>1,34 GiB</code> mô hình (<code>O(K)</code>)</td>
      <td>Không nhảy vọt (tối đa <code>B + r×W</code>, <code>r = limit/W</code>)</td>
      <td>Không</td>
      <td>Chỉnh được <code>B</code>; hỗ trợ trọng số</td>
      <td>API phổ thông khi đội quen tư duy "xô đựng xu"</td>
    </tr>
    <tr>
      <td><strong>GCRA</strong></td>
      <td><strong>1 số nguyên <code>TAT</code></strong></td>
      <td><strong>~<code>0,82 GiB</code> mô hình (<code>O(K)</code>)</strong></td>
      <td>Không nhảy vọt (siết chặt được bằng <code>B</code>)</td>
      <td>Không</td>
      <td><strong>Tốt nhất:</strong> <code>B=1</code>→Leaky Bucket (meter), <code>B&gt;1</code>→Token Bucket + trọng số gọn</td>
      <td><strong>Lựa chọn mặc định cho API gateway &amp; dịch vụ phân tán hiện đại</strong></td>
    </tr>
  </tbody>
</table>

<h3>5. Làm chủ GCRA: truy vết <code>TAT</code> bằng tay và giới hạn theo trọng số chi phí</h3>

<p>GCRA nghe có vẻ học thuật vì cái tên viễn thông ("Generic Cell Rate Algorithm"), nhưng toàn bộ mã cài đặt của nó chỉ vỏn vẹn <strong>8 dòng phép tính số học</strong>. Chỉ cần tự dò tay biến <code>TAT</code> qua 8 request, bạn sẽ thấy nó còn dễ suy luận hơn cả Token Bucket — vì không cần số thực dấu phẩy động cho phần lẻ token và không phải giữ đồng bộ hai trường riêng biệt.</p>

<p>Demo 3 (<code>chay/sysd-5-1-thuat-toan/03-gcra-step-by-step-va-cost-weighted.mjs</code>) trước tiên in bảng truy vết từng bước của một bộ giới hạn GCRA đơn vị (<code>T = 1.000 ms</code>, xung <code>B = 3</code> ⇒ <code>τ = 2.000 ms</code> và <code>B × T = 3.000 ms</code>), rồi minh hoạ <strong>Cost-Weighted GCRA (GCRA theo trọng số chi phí)</strong> nơi <em>chỉ đúng 1 khoá cho mỗi người dùng</em> bảo vệ đồng thời route đọc nhẹ (<code>GET /labs</code> = <code>1</code> đơn vị), xuất báo cáo vừa (<code>POST /export-pdf</code> = <code>5</code> đơn vị) và gọi AI nặng (<code>POST /ai/chat</code> = <code>10</code> đơn vị):</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sysd-5-1-thuat-toan/03-gcra-step-by-step-va-cost-weighted.mjs (Cost-Weighted GCRA)</span>
function createWeightedGcra(emissionMs, burstUnits) {
  let tat = 0;
  const maxDelay = burstUnits * emissionMs;
  return {
    check(now, cost = 1) {
      const increment = cost * emissionMs;
      const base = Math.max(tat, now);
      const newTat = base + increment;
      const allowAt = newTat - maxDelay;
      if (now &lt; allowAt) {
        const waitMs = Math.ceil(allowAt - now);
        const retryAfterSec = Math.ceil(waitMs / 1000); // HTTP Retry-After chi nhan so giay nguyen
        const remaining = Math.max(0, Math.floor((now + maxDelay - base) / emissionMs));
        return { allowed: false, tatBefore: tat, tatAfter: tat, allowAt, remaining, waitMs, retryAfterSec };
      }
      const tatBefore = tat;
      tat = newTat;
      const remaining = Math.max(0, Math.floor((now + maxDelay - tat) / emissionMs));
      return { allowed: true, tatBefore, tatAfter: tat, allowAt, remaining, waitMs: 0, retryAfterSec: 0 };
    },
  };
}</code></pre>

<div class="out">=== PHAN A: TRUY VET TUNG BUOC BIEN TAT CUA GCRA ===
Tham so: T = 1000 ms (1 req/s) | Burst B = 3 | tau = 2000 ms | Han muc = B*T = 3000 ms
Req  | now(ms) |  TAT cu | allowAt | Ket qua  | TAT moi | Con | wait(ms) | Retry-After(s)
--------------------------------------------------------------------------------------------
#1   |       0 |       0 |   -2000 | 200 OK   |    1000 |   2 |        - | -
#2   |     100 |    1000 |   -1000 | 200 OK   |    2000 |   1 |        - | -
#3   |     200 |    2000 |       0 | 200 OK   |    3000 |   0 |        - | -
#4   |     300 |    3000 |    1000 | 429 NO   |    3000 |   0 |   700 ms | 1
#5   |     800 |    3000 |    1000 | 429 NO   |    3000 |   0 |   200 ms | 1
#6   |    1200 |    3000 |    1000 | 200 OK   |    4000 |   0 |        - | -
#7   |    1500 |    4000 |    2000 | 429 NO   |    4000 |   0 |   500 ms | 1
#8   |    5000 |    4000 |    3000 | 200 OK   |    6000 |   2 |        - | -

=== PHAN B: COST-WEIGHTED GCRA (1 KEY DUY NHAT CHO ENDPOINT NANG &amp; NHE) ===
Han muc nguoi dung: 1 don vi/giay, xoc toi da B = 15 don vi (GET /labs=1, POST /export-pdf=5, POST /ai/chat=10)
now(ms) | Endpoint           | Cost | Status  | TAT moi | Con(dv) | wait(ms) | Retry-After(s)
--------------------------------------------------------------------------------------------
      0 | GET /labs          |    1 | 200 OK  |    1000 |      14 |        - | -
    200 | POST /export-pdf   |    5 | 200 OK  |    6000 |       9 |        - | -
    500 | POST /ai/chat      |   10 | 429 NO  |    6000 |       9 |   500 ms | 1
   1200 | GET /labs          |    1 | 200 OK  |    7000 |       9 |        - | -
   1500 | POST /ai/chat      |   10 | 429 NO  |    7000 |       9 |   500 ms | 1
   2100 | POST /ai/chat      |   10 | 200 OK  |   17000 |       0 |        - | -
   2300 | GET /labs          |    1 | 429 NO  |   17000 |       0 |   700 ms | 1
   3100 | GET /labs          |    1 | 200 OK  |   18000 |       0 |        - | -</div>

<p>Đọc từng dòng của hai bảng output để nhớ mãi cơ chế bên trong:</p>
<ul>
  <li><strong>Ở Phần A (xung <code>B = 3</code>):</strong> Ba request <code>#1</code>, <code>#2</code>, <code>#3</code> tới trong 200 ms đẩy <code>TAT</code> từ <code>0 → 1000 → 2000 → 3000</code>, dùng hết đúng 3 suất xung (<code>Con = 0</code>). Request <code>#4</code> đến lúc <code>300 ms</code>: giá trị ứng viên <code>newTat = 4000</code> đòi phải đợi tới <code>allowAt = 4000 - 3000 = 1000 ms</code>, nên GateGuard tính thời gian chờ nội bộ <strong><code>700 ms</code></strong>, giữ nguyên <code>TAT = 3000</code>, và trả <code>429</code> kèm header HTTP chuẩn RFC 9110 là <strong><code>Retry-After: 1</code></strong> (<code>Math.ceil(700 / 1000) = 1</code> giây — tuyệt đối không ghi <code>Retry-After: 700 ms</code> vào header HTTP; muốn độ chính xác ms thì trả thêm header riêng hoặc trường <code>reset</code> của <code>RateLimit</code>!). Request <code>#5</code> cố gọi sớm lúc <code>800 ms</code> vẫn bị chặn (chờ nội bộ <code>200 ms</code> → <code>Retry-After: 1</code>, <code>TAT</code> vẫn bất động). Tới <code>#6 (1200 ms &gt;= 1000 ms)</code>, cửa mở ra và <code>TAT</code> tiến lên <code>4000</code>. Cuối cùng ở <code>#8 (5000 ms)</code>, vì người dùng đã nghỉ quá mốc <code>TAT = 4000</code>, dòng <code>base = Math.max(4000, 5000) = 5000</code> tự động hồi đầy ngân sách xung (<code>Con = 2</code> sau khi lấy 1 đơn vị). Trên Redis, bạn chỉ cần đặt <code>PEXPIREAT rl:gcra:{key} newTat</code> (hoặc <code>PX (newTat - now)</code>): ngay khi đồng hồ vượt qua <code>TAT</code>, khoá không còn "nợ" nữa và tự biến mất khỏi RAM!</li>
  <li><strong>Ở Phần B (Cost-Weighted GCRA):</strong> Tại <code>0 ms</code> và <code>200 ms</code>, người dùng tiêu <code>1 + 5 = 6</code> đơn vị (còn <code>9</code>). Lúc <code>500 ms</code>, gọi <code>POST /ai/chat</code> (tốn <code>10</code> đơn vị) trong khi chỉ có <code>9,5</code> đơn vị nên bị trả <code>429</code> với chờ nội bộ <code>500 ms</code> (<code>Retry-After: 1</code>), <strong>mà không hề làm đơ các lượt đọc nhẹ</strong>: lúc <code>1200 ms</code>, <code>GET /labs</code> (tốn <code>1</code>) vẫn trả <code>200 OK</code> bình thường! Tới <code>2100 ms</code>, ngân sách hồi đủ 10 đơn vị nên <code>POST /ai/chat</code> đi qua mượt mà (<code>200 OK</code>, <code>TAT = 17000</code>, <code>Con = 0</code>). Nếu thử làm trọng số này trên Sliding Window Log, bạn sẽ phải nhét 10 phần tử giả vào ZSET cho một câu hỏi AI — làm phình RAM thêm 10 lần!</li>
</ul>

<h3>6. Nếu… thì sao? &amp; Góc kẻ xấu</h3>

<p>Rate limiter là tuyến phòng thủ bảo vệ cả an ninh lẫn chi phí — kẻ xấu thường thăm dò đúng thuật toán bạn dùng để lách luật hoặc đánh sập chính bộ giới hạn:</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Kẻ xấu: Tấn công mép cửa sổ (Boundary-Burst Double-Dipping) vào Fixed Window</div><div class="lz-nsub">Kẻ tấn công canh đúng header <code>Date</code> từ server, bắn <code>limit</code> lượt lúc <code>:59,9s</code> và <code>limit</code> lượt lúc <code>:00,1s</code>, dội <strong>gấp đôi lưu lượng trong 200 ms</strong> thẳng vào pool PostgreSQL hoặc cổng gửi SMS/OTP. <strong>Cách phòng:</strong> thay Fixed Window bằng GCRA (chỉnh nhỏ <code>B</code>) ở các route nhạy cảm. Lưu ý phân biệt: những vụ quá tải lớn như đợt mở bán trước vé tour Taylor Swift của Ticketmaster (15/11/2022) là <em>ví dụ về cầu đột biến cộng bot vượt năng lực hệ thống</em> chứ không phải lỗi mép Fixed Window — loại quá tải này cần phòng chờ ảo (<a href="/courses/system-design/learn?lessonSlug=sysd-9-3-hang-cho">Bài 9.3</a>), cắt tải (load shedding) và giới hạn theo từng tầng.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Kẻ xấu: Đánh bom bộ nhớ ZSET (Memory Exhaustion) vào Sliding Window Log</div><div class="lz-nsub">Một botnet xoay 500.000 IP, mỗi IP bắn <code>100</code> lượt vào bộ giới hạn Sliding Window Log. Ngay cả với <code>listpack</code> nén (~2–3 KB/khoá, hay ~6,5 KB/khoá theo mô hình phẳng), chỉ một đợt quét đó đã ngốn <strong>~1–3 GiB</strong> RAM Redis trong vài giây — đủ làm chao đảo VPS 6 GB RAM như <code>cuongthai.com</code> hoặc ép Redis đẩy phiên đăng nhập khỏi bộ nhớ. <strong>Cách phòng:</strong> dùng thuật toán <code>O(1)</code> (GCRA / Token Bucket / Sliding Counter), tách cụm Redis rate-limit khỏi Redis session/cache, và chặn lũ dung lượng lớn từ tầng biên (xem <a href="/courses/system-design/learn?lessonSlug=sysd-5-4-dat-dau">Bài 5.4</a> và khoá <a href="/courses/ddos-protection">DDoS Protection</a>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Kẻ xấu: Tấn công bất đối xứng trên hạn mức đồng giá (Asymmetric Cost Attack)</div><div class="lz-nsub">API đặt chung <code>60 req/phút</code> cho mọi đường dẫn. Kẻ xấu dồn 100% 60 lượt đó vào riêng <code>POST /api/ai/chat</code> hoặc <code>POST /export-pdf</code> — đốt sạch CPU, dính lỗi timeout <code>524</code> sau ~100–125 giây của Cloudflare, hoặc đốt sạch ví LLM mà không hề vượt <code>60 req/phút</code>. <strong>Cách phòng:</strong> Cost-Weighted GCRA (gán trọng số <code>1</code> / <code>5</code> / <code>10</code> theo endpoint) kết hợp trần token và trần tiền cứng hằng ngày (như chốt chi phí AI thật trên <code>cuongthai.com</code>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Nếu hai app server chạy GCRA nhưng không nguyên tử hoặc lệch đồng hồ thì sao?</div><div class="lz-nsub">Dù công thức GCRA chuẩn xác đến đâu, nếu hai instance Node.js cùng làm <code>GET tat</code> → tính bằng JS theo <code>Date.now()</code> cục bộ → <code>SET tat</code> song song thì cuộc đua đọc-sửa-ghi (read-modify-write race) vẫn cho lọt gấp đôi hạn mức; hoặc đồng hồ <code>Date.now()</code> của máy A chạy chậm hơn máy B 2 giây sẽ cấp dư lượt! <strong>Cách phòng:</strong> gói toàn bộ đọc-tính-ghi vào đúng một script Lua nguyên tử đọc trực tiếp đồng hồ <code>TIME</code> của Redis — đó chính là nội dung của <a href="/courses/system-design/learn?lessonSlug=sysd-5-2-redis-lua">Bài 5.2</a>.</div></div></div>
</div>

<h3>7. Ở công ty làm thế nào</h3>

<p>Khi thiết kế rate limiter phân tán ở công ty thật (hoặc viết ADR/Design Doc cho đồ án LabFlow), đội backend không áp một thuật toán duy nhất cho mọi API một cách máy móc. Trong thực tế công nghiệp, GCRA (và dạng tương đương Token Bucket) là nền tảng của nhiều bộ giới hạn phổ biến như module Redis <code>redis-cell</code>, các API gateway hiện đại và bài chia sẻ kỹ thuật về rate limiter của các nền tảng thanh toán/biên như Stripe (lưu ý: số liệu nội bộ chi tiết và cấu trúc hiện tại chưa được kiểm chứng độc lập tại đây). Các đội ngũ thường đi theo sổ tay vận hành sau:</p>

<ul>
  <li><strong>Chọn thuật toán theo cái giá khi bị lọt tải của từng endpoint:</strong>
    <ul>
      <li><em>Đăng nhập, mật khẩu, gửi mã OTP SMS (hạn mức nhỏ như <code>5/phút</code>):</em> <strong>Sliding Window Log</strong> hoặc <strong>GCRA (<code>B = 1–2</code>)</strong> — cần độ chính xác tuyệt đối, mà <code>limit = 5</code> nên ZSET cực nhỏ.</li>
      <li><em>API nghiệp vụ cốt lõi, các gói SaaS, endpoint nặng/nhẹ lẫn lộn:</em> <strong>GCRA</strong> (hoặc Token Bucket nếu hệ thống/gateway đã chuẩn hoá sẵn) — RAM <code>O(1)</code>, chỉnh mượt xung qua <code>B</code>, tính chính xác thời gian chờ nội bộ để trả <code>Retry-After</code>, gắn trọng số chi phí cực gọn.</li>
      <li><em>Hạn mức thô theo ngày (<code>10.000 req/ngày</code>) hoặc bộ đếm cực lớn ở tầng biên:</em> <strong>Fixed Window</strong> hoặc <strong>Sliding Window Counter</strong> — đơn giản nhất, sai số nhỏ ở mép 24 giờ không đáng ngại.</li>
    </ul>
  </li>
  <li><strong>Chốt cả ngân sách RAM lẫn số shard Redis (và hash tag) trước khi viết code:</strong> Tính <code>ACTIVE_KEYS × B/key × 2</code> (replica + dự phòng), đo kiểm trên Redis thật bằng <code>MEMORY USAGE</code>, và tách riêng bài toán thông lượng khỏi RAM. Ở mức đỉnh <strong>100.000 QPS</strong>, mỗi shard Redis chạy script Lua đạt khoảng <strong>50.000–100.000 ops/s</strong> trong vận hành có dự phòng ⇒ lấy <code>100.000 QPS ÷ 50.000–100.000 ops/s</code> cho ra <strong>2–4 shard chính</strong> (4–8 nút nếu kèm replica), dù tổng RAM của 10 triệu khoá GCRA nằm gọn trong ~<code>1,64 GiB</code>! Trên Redis Cluster chia 16.384 ô băm (<a href="/courses/redis/learn?lessonSlug=rd-11-4-cluster">Redis 11.4</a>), hãy bọc mã người dùng trong <strong>hash tag</strong> (vd <code>rl:gcra:{u_42}</code> hay <code>rl:sc:{u_42}:29810455</code>) để mọi khoá của cùng một người dùng luôn rơi về cùng một slot và shard — tránh lỗi <code>CROSSSLOT</code> khi chạy Lua nhiều khoá. Không dùng <code>Date.now()</code> riêng lẻ của từng app server làm đồng hồ phân tán (dùng <code>TIME</code> của Redis ở <a href="/courses/system-design/learn?lessonSlug=sysd-5-2-redis-lua">Bài 5.2</a>), và xem cách đồng bộ nhiều nút/nhiều vùng cùng chọn fail-open/fail-closed ở <a href="/courses/system-design/learn?lessonSlug=sysd-5-3-phan-tan">Bài 5.3</a>.</li>
  <li><strong>Triển khai ở chế độ bóng (shadow mode / <code>dry-run</code>) trước khi bật chặn thật:</strong> Trước khi trả HTTP <code>429</code> cho người dùng production, chạy thuật toán mới 3–7 ngày chỉ ghi log/metric <code>would_block = true</code> (khoá, route, kích thước xung, IP NAT trường học). Chế độ bóng giúp phát hiện sớm các bất ngờ — ví dụ trang React vừa mở gọi song song 12 API con sẽ đụng ngay <code>GCRA(B=3)</code>!</li>
  <li><strong>Trả header đúng chuẩn RFC và theo dõi tỉ lệ <code>429</code>:</strong> Luôn trả <code>Retry-After: Math.ceil(waitMs / 1000)</code> dạng số giây nguyên (kèm bộ header <code>RateLimit</code> / <code>RateLimit-Policy</code> đã học ở <a href="/courses/api-design/learn?lessonSlug=api-5-3-rate-limit">API Design 5.3</a>) để SDK phía client tự nghỉ lịch sự thay vì tạo bão retry. Theo dõi biểu đồ <code>rate_limit_rejected_total</code> theo từng route, mức phân mảnh RAM Redis, độ trễ p99, và chạy test tải giả lập xung bằng k6 (sẽ học kỹ ở khoá <a href="/courses/performance-load-testing">Performance &amp; Load Testing</a>).</li>
  <li><strong>Minh bạch về sự cố thực tế &amp; cách phòng:</strong> Dù Cloudflare, GitHub, Stripe, Amazon Builders&#39; Library và sách Google SRE đều có tài liệu công khai chuyên sâu về rate limiting và load shedding, <em>chưa có sự cố công khai kiểm được chi tiết (kèm ngày tháng, số liệu xác thực) riêng về lỗi thuật toán rate limiter trong kho dữ kiện đã kiểm của khoá</em> (vụ Ticketmaster 15/11/2022 là quá tải do cầu đột biến và bot, không phải lỗi thuật toán rate limiter). Trong vận hành thực tế hằng ngày, hai lỗi tự gây sự cố phổ biến nhất là: (1) gọi rời <code>INCR</code> + <code>EXPIRE</code> khiến khoá mất TTL và chặn vĩnh viễn người dùng (phòng bằng Lua nguyên tử ở Bài 5.2), và (2) bật trần xung chặt mà bỏ qua <code>dry-run</code> hoặc dùng chung Redis bật <code>allkeys-lru</code> với phiên đăng nhập.</li>
</ul>

<h3>8. Phỏng vấn viên sẽ hỏi</h3>

<ol>
  <li><strong>Thực tập / Fresher — "Giải thích Fixed Window với Token Bucket — vì sao Fixed Window hỏng ở mép cửa sổ?"</strong>
    <p><em>Câu trả lời mẫu:</em> Fixed Window đặt lại bộ đếm về 0 đột ngột tại mỗi mốc cửa sổ (vd mỗi 10s hoặc 60s). Client bắn <code>limit</code> lượt ở giây <code>9,5</code> và <code>limit</code> lượt ở giây <code>10,5</code> sẽ đẩy <strong>gấp đôi lưu lượng (2×)</strong> chỉ trong 1 giây (20/20 ở Demo 2). Token Bucket rót lại token liên tục theo tốc độ <code>limit/W</code> tối đa tới sức chứa <code>B</code>, xoá bỏ cú nhảy 2× đó mà vẫn giữ RAM <code>O(1)</code>.</p>
    <p><em>Câu hỏi đào sâu "vì sao":</em> "Token Bucket đặt <code>capacity = limit</code> có bảo đảm không quá <code>limit</code> request trong mọi cửa sổ trượt <code>W</code> không?" → Không! Nếu xả cạn xô <code>B = limit</code> lúc <code>t = 0</code> rồi ăn tiếp token mới rót trong suốt <code>(0, W)</code>, client gửi được tối đa <code>B + rate × W</code> lượt (15 lượt trong 5 giây ở Demo 2 Kịch bản 4). Phải giảm <code>B &lt; limit</code> (hoặc dùng Sliding Log) nếu muốn siết chặt trần cửa sổ trượt.</p>
    <p><em>Lỗi trả lời hay gặp:</em> Khẳng định "Fixed Window vô dụng, không bao giờ dùng" — quên rằng Fixed Window rất hợp và rẻ nhất cho hạn mức thô theo ngày (<code>10.000 req/ngày</code>).</p>
  </li>
  <li><strong>1–2 năm — "Sliding Window Log chính xác 100%, không bị xung mép. Sao không dùng nó cho mọi API?"</strong>
    <p><em>Câu trả lời mẫu:</em> Lý do chính là bộ nhớ phình theo <code>O(K × limit)</code> thay vì <code>O(K)</code>, cộng thêm mỗi lượt kiểm phải chạy nhiều lệnh trên ZSET. Ở Demo 1 với 10 triệu khoá mức <code>100 req/60s</code>, mô hình phẳng ước lượng ~<code>60,5 GiB</code> thô (~<code>121 GiB</code> cụm) so với ~<code>0,82 GiB</code> thô của GCRA — ngay cả khi Redis thật nén ZSET dưới 128 mục bằng <code>listpack</code> (~20–30 B/mục), RAM thật vẫn ngốn cỡ <strong>~25–35× GCRA</strong> (~20–30 GiB thô), và bật vọt mạnh ngay khi vượt 128 sang <code>skiplist</code> (~100+ B/mục, tiến tới ~1 TiB thô ở <code>limit = 1.000</code>). Chỉ nên dùng Sliding Log cho route bảo mật hạn mức nhỏ như OTP hoặc đăng nhập, và luôn đo bằng <code>MEMORY USAGE</code> trên Redis thật.</p>
    <p><em>Câu hỏi đào sâu "vì sao":</em> "Điều gì xảy ra nếu lỡ lưu luôn request bị <code>429</code> vào Sliding Log?" → Client retry liên tục sẽ tự kéo dài án khoá của mình vô tận và cho phép kẻ xấu nhồi đầy RAM Redis bằng chính lưu lượng bị từ chối.</p>
    <p><em>Lỗi trả lời hay gặp:</em> Đổ lỗi cho CPU trên ZSET nhỏ thay vì ước lượng được ra GB RAM (và bước nhảy từ <code>listpack</code> sang <code>skiplist</code>) cho 10 triệu khoá.</p>
  </li>
  <li><strong>2–3 năm — "Sliding Window Counter chạy thế nào, hỏng ở tình huống nào, và vì sao gateway hiện đại lại chuộng GCRA?"</strong>
    <p><em>Câu trả lời mẫu:</em> Sliding Window Counter giữ 2 bộ đếm (<code>prev</code>, <code>curr</code>) rồi ước lượng <code>prev × (1 - elapsed/W) + curr</code> với RAM <code>O(1)</code>. Nó chặn được cú nhảy 2× ở mép nhưng giả định lưu lượng cửa sổ trước rải đều: ở Demo 2 Kịch bản 3, khi 10 request dồn vào giây <code>0,1</code> rồi người dùng nghỉ 11,7 giây, trọng số xấp xỉ <code>0,8</code> (trên các request rải 20 ms) khiến Sliding Counter chặn oan tới 7/10 request hợp lệ lúc <code>12,0s</code> (cộng thêm lỗi lệch 1 lượt đúng mép <code>t = 10,0s</code> trên tải đều). GCRA thay thế cả Sliding Counter lẫn Token Bucket bằng <strong>1 dấu thời gian duy nhất (<code>TAT</code>)</strong> — RAM bằng nửa Sliding Counter, không chặn oan, tính chuẩn thời gian chờ nội bộ <code>allowAt - now</code> (làm tròn lên giây nguyên cho header HTTP <code>Retry-After</code>) và chỉnh linh hoạt độ xung <code>B</code> (từ <code>B=1</code> kiểu Leaky Bucket meter đến <code>B&gt;1</code> kiểu Token Bucket).</p>
    <p><em>Câu hỏi đào sâu "vì sao":</em> "GCRA dọn các khoá không dùng nữa bằng cách nào mà không cần cron job?" → Nhờ <code>base = max(tat, now)</code> tự reset khoá cũ và đặt hạn sống trong Redis bằng <code>PEXPIREAT = newTat</code> nên ngay khi xô ảo đầy lại, khoá tự hết hạn.</p>
    <p><em>Lỗi trả lời hay gặp:</em> Tưởng GCRA là một kiểu hành vi tốc độ hoàn toàn khác Token Bucket thay vì nhận ra nó là cách biểu diễn gọn 1 biến của chính Token Bucket / Leaky Bucket (dạng meter).</p>
  </li>
  <li><strong>Senior (3+ năm) — "Thiết kế thuật toán rate limit và ngân sách RAM cho 10 triệu API key gọi lẫn lộn route <code>GET</code> nhẹ và route LLM/xuất PDF nặng."</strong>
    <p><em>Câu trả lời mẫu:</em> Dùng <strong>Cost-Weighted GCRA</strong> (1 số nguyên <code>TAT</code>/khoá ≈ <code>88 B</code> mô hình Redis ⇒ ~<code>1,64 GiB</code> cụm cho 10 triệu khoá, bất biến dù hạn mức tăng). Tính riêng số shard theo QPS: <code>100k QPS ÷ 50–100k ops/s</code> ⇒ 2–4 shard Redis chính (kèm replica), dùng hash tag <code>rl:gcra:{userId}</code> để khoá của cùng một user luôn về một slot. Gán trọng số theo độ nặng (vd <code>GET=1</code>, <code>export-pdf=5</code>, <code>ai-chat=10</code>), chọn độ xung <code>B</code> đủ cho một lần mở trang bình thường (vd <code>B=15</code> đơn vị) nhưng không cho bão xung đánh sập pool CSDL/LLM. Tách cụm Redis riêng khỏi session, chạy thử <code>dry-run</code> (shadow mode) 7 ngày để kiểm tỉ lệ chặn oan, trả header <code>Retry-After</code> đúng chuẩn giây nguyên (kèm <code>RateLimit</code> <code>reset</code> hoặc header ms riêng nếu cần), và kèm thêm trần token/tiền hằng ngày cho route LLM. Cuối cùng gói phép kiểm vào script Lua nguyên tử đọc <code>TIME</code> từ Redis (<a href="/courses/system-design/learn?lessonSlug=sysd-5-2-redis-lua">Bài 5.2</a>).</p>
    <p><em>Câu hỏi đào sâu "vì sao":</em> "Nếu một người gọi <code>POST /ai/chat</code> (cost 10) bị <code>429</code> thì họ còn mở được danh sách phòng trên dashboard không?" → Còn! Như Demo 3 Phần B chứng minh, vì lượt bị từ chối không sửa <code>TAT</code> và còn dư 9 đơn vị, <code>GET /labs</code> (cost 1) vẫn trả <code>200 OK</code> ngay lập tức trong lúc câu hỏi AI chờ nội bộ <code>500 ms</code> (<code>Retry-After: 1</code>).</p>
    <p><em>Lỗi trả lời hay gặp:</em> Tạo 15 khoá rate-limit riêng cho từng endpoint trên mỗi user (nhân nhiều lần RAM và số lệnh Redis) hoặc dùng hạn mức đồng giá để kẻ xấu dồn 100% lượt vào route đắt nhất.</p>
  </li>
</ol>

<h3>9. Chạy thử từng bước</h3>

<p>Chạy trực tiếp cả ba chương trình trên máy của bạn (Node 22+ trên macOS, Windows hoặc Linux; không cần cài gói ngoài hay bật server nào):</p>

<pre><code class="language-bash"><span class="tok-comment"># 1. Ước lượng RAM Redis cho GateGuard (10M khoá) + đo thật kích thước &amp; CPU trên Node.js</span>
node chay/sysd-5-1-thuat-toan/01-uoc-luong-bo-nho-5-thuat-toan.mjs

<span class="tok-comment"># 2. Đối đầu cả 5 thuật toán + GCRA(B=3) qua 4 kịch bản lưu lượng</span>
node chay/sysd-5-1-thuat-toan/02-mo-phong-5-thuat-toan-chinh-xac.mjs

<span class="tok-comment"># 3. Truy vết từng bước biến TAT của GCRA + Cost-Weighted GCRA cho endpoint nặng/nhẹ</span>
node chay/sysd-5-1-thuat-toan/03-gcra-step-by-step-va-cost-weighted.mjs</code></pre>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
  <ol>
    <li><strong>Nâng quy mô GateGuard lên 50 triệu khoá và gói Doanh nghiệp <code>500 req/60s</code>:</strong> Chạy <code>ACTIVE_KEYS=50000000 LIMIT_PER_WINDOW=500 node chay/sysd-5-1-thuat-toan/01-uoc-luong-bo-nho-5-thuat-toan.mjs</code>. So sánh RAM cụm nhân đôi và chi phí mỗi tháng giữa Sliding Log (100% đầy) với GCRA.</li>
    <li><strong>Biến GCRA thành Leaky Bucket nghiêm ngặt không cho xung:</strong> Chạy <code>LIMIT=10 WINDOW_MS=10000 TIGHT_BURST=1 node chay/sysd-5-1-thuat-toan/02-mo-phong-5-thuat-toan-chinh-xac.mjs</code>. Quan sát hành vi của <code>GCRA (B=1)</code> trên cả bốn kịch bản (đặc biệt là Lưu lượng đều đặn vs Bão xung 150 ms).</li>
    <li><strong>Chỉnh trần xung cho bộ giới hạn AI có trọng số:</strong> Chạy <code>WEIGHTED_BURST=20 node chay/sysd-5-1-thuat-toan/03-gcra-step-by-step-va-cost-weighted.mjs</code>. Quan sát khi nâng <code>WEIGHTED_BURST</code> từ <code>15</code> lên <code>20</code>, lượt gọi <code>POST /ai/chat</code> đầu tiên lúc <code>500 ms</code> đi qua được còn lượt thứ hai lúc <code>1500 ms</code> vẫn bị giữ lại với thời gian chờ nội bộ (ms) và header <code>Retry-After</code> giây nguyên.</li>
    <li><strong>Viết bản ghi quyết định (ADR) 1 trang chọn thuật toán cho LabFlow AI:</strong> Chọn thuật toán + <code>(tốc độ, xung B)</code> + trọng số cho 3 endpoint (<code>POST /auth/otp</code>, <code>GET /labs</code>, <code>POST /ai/chat</code>) và tự tính tổng RAM cụm Redis cho 2 triệu sinh viên hoạt động.</li>
  </ol>
  <p><strong>Đạt khi:</strong> Demo 1 in ra cụm <code>8.20 GiB</code> (<code>$123</code>/tháng) cho GCRA so với <code>2989.17 GiB</code> (<code>$44,838</code>/tháng theo mô hình tuyến tính — Redis thật dùng <code>skiplist</code> còn cao hơn) cho Sliding Log (100% đầy); Demo 2 với <code>TIGHT_BURST=1</code> cho thấy <code>GCRA (B=1)</code> cho qua <code>20/20</code> ở tải đều và ghìm bão xung xuống <code>6/20</code> (<code>Max/1s = 1</code>); Demo 3 với <code>WEIGHTED_BURST=20</code> trả <code>200 OK</code> cho <code>POST /ai/chat</code> lúc <code>500 ms</code> (<code>TAT moi = 16000</code>, <code>Con = 4</code>) và <code>429 NO</code> lúc <code>1500 ms</code> kèm <code>wait(ms) = 5500 ms</code> và <code>Retry-After(s) = 6</code>.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Fixed Window Counter (Bộ đếm cửa sổ cố định)</span><span class="v">Đếm request trong từng ô thời gian cố định (1 số nguyên/khoá); RAM O(1) nhưng bị lỗ hổng xung 2× ở mép cửa sổ.</span></div>
  <div class="kv"><span class="k">Sliding Window Log (Nhật ký cửa sổ trượt)</span><span class="v">Lưu mọi mốc thời gian đã chấp nhận vào ZSET/mảng sắp xếp; chuẩn 100% nhưng RAM O(K × limit) phình nổ ở quy mô lớn.</span></div>
  <div class="kv"><span class="k">Sliding Window Counter (Bộ đếm cửa sổ trượt)</span><span class="v">Ước lượng số lượt bằng 2 bộ đếm (prev × tỉ lệ chồng + curr); RAM O(1) nhưng hay chặn oan xung dồn đầu cửa sổ.</span></div>
  <div class="kv"><span class="k">Token Bucket (Xô token)</span><span class="v">Rót token liên tục tới tối đa sức chứa B; RAM O(1) (2 trường) và cho phép xung tới B (hoặc tối đa B + r×W trong cửa sổ W).</span></div>
  <div class="kv"><span class="k">GCRA (Thuật toán tốc độ ô tổng quát)</span><span class="v">Thuật toán chỉ lưu 1 dấu thời gian TAT, tương đương toán học với Token Bucket (B &gt; 1) và Leaky Bucket dạng meter (B = 1).</span></div>
  <div class="kv"><span class="k">TAT (Thời điểm đến lý tưởng)</span><span class="v">Số nguyên duy nhất GCRA lưu cho mỗi khoá, cho biết mốc thời gian "xô ảo" đầy lại hoàn toàn (cũng là hạn TTL của khoá Redis).</span></div>
  <div class="kv"><span class="k">Burst Tolerance τ (Độ dung thứ xung)</span><span class="v">Khoảng thời gian cho phép đến sớm (B - 1) × T, quyết định số request liên tiếp GCRA nhận trước khi ép nhịp về chu kỳ T.</span></div>
  <div class="kv"><span class="k">Cost-Weighted Rate Limiting (Giới hạn theo trọng số)</span><span class="v">Trừ số đơn vị hạn mức khác nhau theo độ nặng endpoint (vd GET=1, PDF=5, AI=10) trên cùng một ngân sách để chống tấn công bất đối xứng.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Lựa chọn thuật toán quyết định thẳng hoá đơn RAM Redis: với <strong>10 triệu khoá × 100 req/60s</strong>, <strong>GCRA</strong> và <strong>Fixed Window</strong> chỉ cần ~<code>0,82 GiB</code> RAM thô (<code>1,64 GiB</code> cụm, ước lượng theo mô hình), còn <strong>Sliding Window Log</strong> phình theo <code>O(K × limit)</code> — ~<code>60,50 GiB</code> theo mô hình phẳng, thực tế Redis cỡ <strong>25–35× GCRA</strong> ở <code>limit = 100</code> (<code>listpack</code>) và <strong>vượt 100×</strong> khi vượt ngưỡng 128 sang <code>skiplist</code>. Luôn đo kiểm bằng <code>MEMORY USAGE</code> trên Redis thật.</li>
  <li><strong>Fixed Window</strong> để lọt <strong>xung mép 2,00×</strong> (20/20 trong 1,1 giây ở Demo 2) và có bẫy khoá vĩnh viễn nếu gọi rời <code>INCR</code> + <code>EXPIRE</code>; <strong>Sliding Window Log</strong> chuẩn tuyệt đối 100% (10/20) nhưng chỉ khả thi cho endpoint hạn mức nhỏ như OTP hay đăng nhập.</li>
  <li><strong>Sliding Window Counter</strong> tiết kiệm RAM (2 bộ đếm) nhưng giả định tải rải đều — gây ra cả lỗi lệch 1 lượt ở mép tải đều (19/20) lẫn <strong>chặn oan 7/20 request hợp lệ</strong> khi xung dồn đầu cửa sổ.</li>
  <li><strong>Token Bucket (<code>B=10</code>)</strong> và <strong>GCRA (<code>B=10</code>)</strong> tương đương toán học hoàn toàn (ra y hệt <code>11 / 20 / 20 / 15</code> qua cả 4 kịch bản), và cả hai đều cho phép tới <code>B + r × W</code> (<code>r = limit/W</code>) trong cửa sổ trượt — nên cần hạ xung <code>B &lt; limit</code> (vd <code>GCRA B=3</code>) khi bảo vệ CSDL hay cổng LLM.</li>
  <li><strong>GCRA</strong> là lựa chọn mặc định của hệ thống hiện đại: chỉ <strong>1 số nguyên <code>TAT</code></strong> mỗi khoá (RAM <code>O(1)</code>), tự hết hạn bằng <code>PEXPIREAT</code>, tính chính xác thời gian chờ nội bộ <code>allowAt - now</code> (làm tròn lên giây nguyên cho header HTTP <code>Retry-After: Math.ceil(ms/1000)</code>) và hỗ trợ <strong>Cost-Weighted</strong> chỉ bằng một dòng phép nhân. Ở đỉnh 100k QPS, bố trí 2–4 shard Redis chính kèm hash tag cho khoá người dùng.</li>
  <li>Bước tiếp theo: đưa GCRA và Token Bucket lên máy chủ Redis dùng chung mà không dính lỗi race đọc-sửa-ghi hay lệch đồng hồ bằng script Lua nguyên tử ở <a href="/courses/system-design/learn?lessonSlug=sysd-5-2-redis-lua">Bài 5.2 — Giới hạn nguyên tử trong Redis bằng Lua</a>.</li>
</ul>

<a class="link-card" href="https://redis.io/docs/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Redis (Kiểu dữ liệu, Bộ nhớ &amp; Hết hạn)</span><span class="lc-sub">Tra cứu cấu trúc STRING, HASH, ZSET, lệnh đặt hạn sống PEXPIREAT và tối ưu bộ nhớ khi xây rate limiter.</span></span>
</a>
<a class="link-card" href="https://aws.amazon.com/builders-library/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Amazon Builders&#39; Library</span><span class="lc-sub">Kinh nghiệm vận hành thực chiến của AWS về công bằng tải, cắt tải (load shedding) và làm mượt xung đột biến.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/table-of-contents/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Sách Site Reliability Engineering (Google SRE)</span><span class="lc-sub">Các chương chuyên sâu về xử lý quá tải, điều tiết lưu lượng và bảo vệ SLO độ trễ khi cầu vượt cung.</span></span>
</a>
<a class="link-card" href="https://github.com/donnemartin/system-design-primer" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">The System Design Primer (GitHub)</span><span class="lc-sub">Tài liệu mở hệ thống hoá cách ước lượng tài nguyên nhanh và đánh đổi giữa các cơ chế kiểm soát lưu lượng.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu API chính thức Node.js</span><span class="lc-sub">Tham chiếu <code>node:perf_hooks</code> và <code>Buffer.byteLength</code> dùng để đo hiệu năng và bộ nhớ 5 thuật toán trên máy cá nhân.</span></span>
</a>
</div>
`,
    },
    {
      title: "5.2 — Atomic limits in Redis with Lua|||5.2 — Giới hạn nguyên tử trong Redis bằng Lua",
      slug: "sysd-5-2-redis-lua",
      type: "LESSON",
      isFreePreview: true,
      description: "Đo thật lỗi race đọc-rồi-ghi và bẫy khoá vĩnh viễn trên Redis, so sánh WATCH/MULTI/EXEC với script Lua EVALSHA và Redis Functions, đo MEMORY USAGE cho GCRA và chọn nguồn đồng hồ (Redis TIME + kẹp chống nhảy lùi NTP).",
      content: `
${G05_2}
<div class="ml-en">
<span class="eyebrow">Chapter 5 · Lesson 5.2 · Case study: a distributed rate limiter</span>
<h2>Making rate limits atomic in Redis with Lua scripts and a single trusted clock</h2>
<p class="lead">Picking GCRA in <a href="/courses/system-design/learn?lessonSlug=sysd-5-1-thuat-toan">Lesson 5.1</a> solves memory and burst math, yet moving that formula onto a shared Redis server with naive <code>GET → check → SET</code> commands still leaks <strong>4× the allowed traffic</strong> under 40 concurrent requests — and splitting <code>INCR</code> from <code>EXPIRE</code> creates permanent lockout keys whenever an app crashes mid-request. In this lesson, you will reproduce real read-modify-write races and orphan-TTL lockouts on a live <strong>Redis 8.2.2</strong> server, benchmark <strong>Naive <code>GET→SET</code></strong> vs <strong><code>WATCH/MULTI/EXEC</code></strong> vs <strong>Lua <code>EVALSHA</code></strong> vs <strong>Redis Functions (<code>FCALL</code>)</strong>, verify real <code>MEMORY USAGE</code> for GCRA vs Token Bucket vs Sliding Log, and prove why a distributed rate limiter must read <strong><code>redis.call(&#39;TIME&#39;)</code></strong> plus a <strong>future-TAT self-healing clamp</strong> (never letting <code>TAT</code> exceed <code>now + burst</code>) instead of trusting each app server&#39;s <code>Date.now()</code>.</p>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/redis/learn?lessonSlug=rd-7-3-lua">Redis — 7.3 Lua: moving logic inside the server</a> (<code>EVAL</code> syntax, <code>KEYS</code>/<code>ARGV</code> 1-indexing, the five Lua↔Redis type-conversion traps, <code>redis.call</code> vs <code>pcall</code>, <code>SCRIPT LOAD</code>/<code>EVALSHA</code>, and <code>busy-reply-threshold</code>), <a href="/courses/redis/learn?lessonSlug=rd-3-5-gioi-han-tan-suat">Redis — 3.5 Rate limiting, four ways</a> (basic Redis rate-limit command patterns), and <a href="/courses/api-design/learn?lessonSlug=api-12-5-chia-se">API &amp; System Design — 12.4 Two instances, one truth</a> (a short shared token-bucket Lua script for LabFlow bookings). This lesson does not repeat Lua basics: it focuses on <strong>measuring real concurrency races</strong>, building <strong>production Cost-Weighted GCRA in Lua &amp; Redis Functions</strong>, calculating <strong>100k QPS bandwidth/failover trade-offs</strong>, and solving <strong>clock skew and backward NTP jumps</strong>.</p></div>

<p>This lesson implements the atomic single-shard engine of <strong>GateGuard</strong> (our Chapter 5 rate-limiting service for <strong>LabFlow AI</strong> and <strong>LinkScale</strong>, targeting 10M keys, 100k req/s peak, and <code>p99 &lt; 2 ms</code>). Multi-node/multi-region sync and fail-open vs fail-closed policies follow in <a href="/courses/system-design/learn?lessonSlug=sysd-5-3-phan-tan">Lesson 5.3</a>, and edge vs gateway vs app placement follows in <a href="/courses/system-design/learn?lessonSlug=sysd-5-4-dat-dau">Lesson 5.4</a>.</p>

<h3>1. Why single-threaded Redis still leaks 4× traffic under read-then-write races</h3>

<p>Many junior engineers assume: <em>"Redis executes commands on a single thread, so anything stored in Redis is automatically thread-safe."</em> That belief causes one of the most expensive bugs in backend engineering. Redis only guarantees that <strong>each individual command</strong> runs atomically — it makes <strong>zero</strong> guarantee that nothing sneaks in <em>between</em> your <code>GET</code> and your <code>SET</code> (or between your <code>INCR</code> and your <code>EXPIRE</code>).</p>

<p><strong>Everyday analogy:</strong> Picture a cinema box office with <strong>only one ticket clerk</strong> (single-threaded Redis) and <strong>10 remaining seats</strong>. Forty customers line up at once. Instead of asking the clerk to <em>"check and reserve a seat in one breath,"</em> each customer asks <em>"How many seats are sold?"</em> (<code>GET</code>), walks to the lobby to check their phone (Node.js event loop + TCP network latency), then walks back to say <em>"Write down 1!"</em> (<code>SET</code>). Because the clerk answered <em>"0 sold"</em> to all 40 people before anyone returned, all 40 think they got seat #1 — and the clerk&#39;s ledger still shows <strong><code>1</code></strong> while <strong>40 people</strong> walk into a 10-seat room!</p>

<p>Trace the exact interleaving across TCP connections when two (or forty) Node.js requests execute read-modify-write outside Redis:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1 · Parallel GET</span><span class="lz-t">40 sockets read stale <code>0</code></span><span class="lz-d">Clients #1..#40 send <code>GET rl:race:{u_42}</code> at the same millisecond. Redis processes them sequentially in microseconds — all 40 receive <code>nil</code> (0).</span></div>
  <div class="lz-step"><span class="lz-k">Step 2 · Local check</span><span class="lz-t">Every app says <code>0 &lt; 10</code></span><span class="lz-d">Inside Node.js (or across multiple stateless Express/Spring pods), all 40 handlers conclude the user is well under <code>LIMIT = 10</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3 · Overwrite SET</span><span class="lz-t">40 lost updates all write <code>1</code></span><span class="lz-d">Because every client read <code>0</code> in Step 1, each computes <code>0 + 1 = 1</code> locally and sends <code>SET key 1 PX 60000</code>. All 40 writes overwrite each other with the exact same value <code>1</code> and return <code>200 OK</code> (<strong>4.00× breach</strong>), leaving the counter stuck at <strong><code>1</code></strong> instead of <code>40</code>!</span></div>
  <div class="lz-step"><span class="lz-k">Step 4 · Atomic fix</span><span class="lz-t">Move decision into Lua</span><span class="lz-d">Inside one Lua script, Redis runs read → compare → write → TTL without yielding to any other socket: exact <strong>10/40</strong> allowed in <strong>1 RTT</strong>.</span></div>
</div>

<p>A second classic trap hides inside <strong><code>INCR</code> followed by a separate <code>EXPIRE</code></strong> (which we flagged in <a href="/courses/system-design/learn?lessonSlug=sysd-5-1-thuat-toan">Lesson 5.1</a>): <code>INCR</code> itself is atomic, so counts will not race — <strong>but</strong> if the Node.js container gets killed (OOM <code>Exited 137</code>, deploy restart) or the TCP connection times out right after <code>INCR</code> returns <code>1</code> and before <code>EXPIRE</code> reaches Redis, the key is created with <strong><code>PTTL = -1</code> (no expiration, lives forever)</strong>! Once that key hits <code>LIMIT</code>, the legitimate user is <strong>permanently locked out</strong> until an engineer manually runs <code>DEL</code>.</p>

<p>Let us measure all of this on a <strong>real temporary Redis 8.2.2 server</strong>. Demo 1 (<code>chay/sysd-5-2-redis-lua/01-race-va-so-sanh-4-co-che.mjs</code>) first estimates command-payload bandwidth at GateGuard&#39;s <strong>100,000 QPS</strong> peak, then fires <strong>40 concurrent TCP connections</strong> simultaneously against <code>LIMIT = 10</code> comparing <strong>Naive <code>GET→SET</code></strong>, <strong>Optimistic Locking (<code>WATCH/MULTI/EXEC</code></strong> — see <a href="/courses/redis/learn?lessonSlug=rd-7-2-watch">Redis 7.2</a>), and <strong>Atomic Lua (<code>EVALSHA</code>)</strong>, and finally reproduces + self-heals the orphan-TTL bug:</p>

<pre><code class="language-lua"><span class="tok-comment">-- chay/sysd-5-2-redis-lua/01-race-va-so-sanh-4-co-che.mjs (Atomic Fixed Window Lua + self-healing TTL)</span>
local key = KEYS[1]
local limit = tonumber(ARGV[1])
local windowMs = tonumber(ARGV[2])

local current = tonumber(redis.call(&#39;GET&#39;, key)) or 0
local ttl = redis.call(&#39;PTTL&#39;, key)

if current &gt;= limit then
  if ttl == -1 then
    redis.call(&#39;PEXPIRE&#39;, key, windowMs)
    ttl = windowMs
  end
  return {0, current, ttl} <span class="tok-comment">-- reject without writing to AOF/replicas!</span>
end

local nextVal = redis.call(&#39;INCR&#39;, key)
if nextVal == 1 or ttl == -1 then
  redis.call(&#39;PEXPIRE&#39;, key, windowMs)
  ttl = windowMs
end
return {1, nextVal, ttl}</code></pre>

<div class="out">=== PHAN A: UOC LUONG BANG THONG MANG &amp; RTT (GATEGUARD) ===
Gia dinh: Dinh 100,000 QPS | Script Lua 1200 B | SHA1 40 B | Khung lenh ~64 B
- 2-RTT (GET roi SET):     200,000 lenh/s | 2 vong mang/req | BI RACE CONDITION
- Raw EVAL (gui than):     100,000 lenh/s | 1 vong mang/req | 120.54 MiB/s (964 Mibps)
- EVALSHA (gui SHA1):      100,000 lenh/s | 1 vong mang/req | 9.92 MiB/s (79 Mibps)
=&gt; Tiet kiem bang thong tai lenh: 91.8% (110.63 MiB/s) so voi EVAL tran.

=== PHAN B: DO RACE CONDITION TREN REDIS THAT (40 REQ DONG THOI, HAN MUC = 10) ===
Co che                 | Cho qua | Chan 429 | Gia tri luu | Tong luot thu | Tong tg(ms) | p99(ms)
--------------------------------------------------------------------------------------------------
1. Naive GET -&gt; SET    |      40 |        0 |           1 |            40 |        1.60 |    1.31 (VUOT 4.00x!)
2. WATCH/MULTI/EXEC    |      10 |       30 |          10 |           277 |       16.37 |   16.14
3. Lua EVALSHA (1 RTT) |      10 |       30 |          10 |            40 |        1.64 |    1.14

=== PHAN C: BAY INCR ROI EXPIRE TACH ROI (KHOA VINH VIEN) ===
- Sau INCR roi app sap truoc EXPIRE: count=1, PTTL=-1 ms (-1 = SONG VINH VIEN!)
- Lua tu chua lanh (if ttl == -1):   allowed=1, count=2, PTTL=60000 ms (da dat lai TTL)
- Khoa moi tao bang Lua nguyen tu:   allowed=1, count=1, PTTL=60000 ms</div>

<p>Measured in a single live run on the authoring machine (macOS arm64, Node 26.8.1, Redis 8.2.2 over <code>127.0.0.1</code> — exact timings and contention counts vary per run and machine). Study those three numbers closely:</p>

<ol>
  <li><strong>Naive <code>GET → SET</code> failed completely (<code>40/40</code> allowed = <code>4.00×</code> breach, stored count = <code>1</code>):</strong> Notice how devastating this is on an OTP or coupon endpoint — 40 parallel HTTP/2 requests arrive in the same millisecond, every single one reads <code>0</code>, computes <code>0 + 1 = 1</code>, and writes <code>1</code> over each other. All 40 pass, while the counter still claims the user only made <em>1</em> request!</li>
  <li><strong><code>WATCH/MULTI/EXEC</code> is correct (<code>10/40</code>) but explodes into a retry storm (<code>277</code> attempts, <code>p99 = 16.14 ms</code>):</strong> Optimistic locking aborts <code>EXEC</code> whenever <em>any</em> other connection modifies the watched key between <code>WATCH</code> and <code>EXEC</code>. Under 40-way contention on a hot key, 39 clients collide and loop over and over — burning <strong>nearly 7× the Redis commands</strong> (<code>277</code> vs <code>40</code>) and blowing p99 latency <strong>~14× slower</strong> than Lua (<code>16.14 ms</code> vs <code>1.14 ms</code>, violating GateGuard&#39;s <code>p99 &lt; 2 ms</code> SLO even on loopback!).</li>
  <li><strong>Atomic Lua <code>EVALSHA</code> gets everything right in 1 RTT (<code>10/40</code>, <code>0</code> retries, <code>p99 = 1.14 ms</code>, stored value = <code>10</code>):</strong> Because our script checks <code>if current &gt;= limit</code> <em>before</em> calling <code>INCR</code>, the 30 rejected requests return <code>429</code> without mutating Redis — eliminating unnecessary AOF/replica write amplification during a bot flood! And checking <code>if nextVal == 1 or ttl == -1</code> automatically heals any orphaned key left by legacy code.</li>
</ol>

<table>
  <thead>
    <tr>
      <th>Mechanism</th>
      <th>Network RTTs</th>
      <th>Exact under contention?</th>
      <th>Retries under 40× load</th>
      <th>Orphan TTL risk?</th>
      <th>Production verdict</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Naive <code>GET → SET</code></strong></td>
      <td>2 RTT</td>
      <td><strong>No</strong> (<code>40/40</code> = <code>4×</code> leak)</td>
      <td>0</td>
      <td>No (if <code>SET PX</code>)</td>
      <td>Never use for shared limits</td>
    </tr>
    <tr>
      <td><strong>Separate <code>INCR</code> + <code>EXPIRE</code></strong></td>
      <td>2 RTT (or pipeline)</td>
      <td>Count yes, TTL no</td>
      <td>0</td>
      <td><strong>Yes</strong> (<code>PTTL = -1</code> forever)</td>
      <td>Unsafe unless wrapped in <code>MULTI/EXEC</code> or Lua</td>
    </tr>
    <tr>
      <td><strong><code>WATCH / MULTI / EXEC</code></strong></td>
      <td>3+ RTT × retries</td>
      <td>Yes (<code>10/40</code>)</td>
      <td><strong>237 wasted</strong> (<code>277</code> total)</td>
      <td>No</td>
      <td>Fails on hot keys (retry storm &amp; high p99)</td>
    </tr>
    <tr>
      <td><strong>Lua <code>EVALSHA</code> / <code>FCALL</code></strong></td>
      <td><strong>1 RTT</strong></td>
      <td><strong>Yes (<code>10/40</code>)</strong></td>
      <td><strong>0</strong> (<code>40</code> total)</td>
      <td><strong>No</strong> (self-healing)</td>
      <td><strong>Production standard for Redis rate limiters</strong></td>
    </tr>
  </tbody>
</table>

<div class="note-ct"><p><strong>Real-world tie-in (<code>cuongthai.com</code>):</strong> On <code>cuongthai.com</code>, AI Q&amp;A requests are gated by per-minute, per-day, and per-IP limits (counting user questions rather than internal agent tool loops), running against Redis on the same <strong>6 GB RAM VPS</strong>. If those checks ran as separate <code>GET</code> and <code>SET</code> calls, opening several browser tabs or firing parallel API calls at the exact same millisecond could sneak extra paid LLM calls past the per-minute limit. Wrapping check + increment + TTL in one small Lua script closes that race in a single loopback round trip without adding measurable load to the shared VPS.</p></div>

<h3>2. Production Cost-Weighted GCRA in Lua: integer math, 1-command TTL, and live <code>MEMORY USAGE</code></h3>

<p>In <a href="/courses/system-design/learn?lessonSlug=sysd-5-1-thuat-toan">Lesson 5.1</a>, GateGuard selected <strong>Cost-Weighted GCRA</strong> as its default algorithm (1 integer <code>TAT</code> per key, supporting different endpoint weights like <code>GET /labs = 1</code>, <code>POST /export-pdf = 5</code>, <code>POST /ai/chat = 10</code>). Moving GCRA into a production Redis Lua script requires five concrete engineering choices beyond basic Lua syntax:</p>

<ol>
  <li><strong>Pure integer millisecond arithmetic (zero floating-point truncation):</strong> Recall from <a href="/courses/redis/learn?lessonSlug=rd-7-3-lua">Redis 7.3</a> that Redis truncates Lua floats returned to clients (<code>3.7 → 3</code>) and IEEE-754 floats lose precision if mixed with fractional seconds. Working strictly in integer milliseconds (<code>emissionMs</code>, <code>burstUnits</code>, <code>nowMs</code>, <code>tat</code>, <code>waitMs</code>) eliminates float drift completely and returns exact integers <code>{allowed, remaining, waitMs, retryAfterSec, tatMs, nowMs}</code>.</li>
  <li><strong>Single-command write + relative expiry (<code>SET key val PX ttlMs</code>):</strong> Instead of calling <code>SET</code> followed by <code>PEXPIREAT</code> (2 internal Redis commands, plus sensitivity to absolute wall-clock shifts and impossible to test with historical fake epochs), compute <code>ttlMs = math.max(1, newTat - nowMs)</code> and issue a single <code>redis.call(&#39;SET&#39;, key, tostring(newTat), &#39;PX&#39;, ttlMs)</code>. Redis stores the 13-digit epoch string using its compact <strong><code>int</code></strong> encoding (verified below!) and deletes the key automatically right when the user&#39;s quota has fully recovered — because <code>ttlMs = newTat - nowMs</code> is the exact remaining time until the virtual bucket is full again. For example, in Row 1 of Demo 2 below (<code>T = 1000 ms</code>), a request at <code>t = 0</code> with <code>cost = 1</code> sets <code>newTat = 1000</code> and <code>PTTL = 1000 - 0 = 1000 ms</code>: if the user stays idle for 1,000 ms, that spent unit is 100% recovered and Redis auto-evicts the key.</li>
  <li><strong>Zero writes on rejected <code>429</code> requests:</strong> When <code>nowMs &lt; allowAt</code>, the script only reads with <code>GET</code> and returns immediately without calling <code>SET</code> (except when self-healing a backward clock jump, explained in §4). Because Redis only logs mutating commands to its append-only file (AOF) and replication stream, a 50,000 req/s rejected bot flood executes pure read-only Lua and generates <strong>zero write commands</strong> to disk (AOF) or replicas.</li>
  <li><strong>Injectable clock hook strictly for tests:</strong> In production, callers pass <code>ARGV[4] = 0</code> so the script always reads <code>redis.call(&#39;TIME&#39;)</code>. During automated unit tests (or deterministic replay), passing <code>nowOverride &gt; 0</code> makes every edge case 100% reproducible without <code>sleep()</code>.</li>
  <li><strong>Hash-tag key naming (<code>rl:gcra:{u_42}</code>):</strong> Wrapping the entity ID in <code>{...}</code> guarantees consistent slot placement across the 16,384 slots of Redis Cluster (<a href="/courses/redis/learn?lessonSlug=rd-11-4-cluster">Redis 11.4</a>) if you ever add a second key for the same tenant.</li>
</ol>

<p>Demo 2 (<code>chay/sysd-5-2-redis-lua/02-gcra-lua-evalsha-va-functions.mjs</code>) runs this exact production script on live Redis 8.2.2 — verifying <code>redis.call(&#39;TIME&#39;) + SET PX</code>, tracing multi-weight endpoints, and fulfilling Lesson 5.1&#39;s promise to measure real <strong><code>MEMORY USAGE</code></strong> and <strong><code>OBJECT ENCODING</code></strong> directly on Redis:</p>

<pre><code class="language-lua"><span class="tok-comment">-- chay/sysd-5-2-redis-lua/02-gcra-lua-evalsha-va-functions.mjs (Production Cost-Weighted GCRA)</span>
local key = KEYS[1]
local emissionMs = tonumber(ARGV[1])
local burstUnits = tonumber(ARGV[2])
local cost = tonumber(ARGV[3])
local nowOverride = tonumber(ARGV[4])

local nowMs
if nowOverride and nowOverride &gt; 0 then
  nowMs = nowOverride
else
  local t = redis.call(&#39;TIME&#39;)
  nowMs = tonumber(t[1]) * 1000 + math.floor(tonumber(t[2]) / 1000)
end

local maxDelay = burstUnits * emissionMs
local increment = cost * emissionMs

local tat = tonumber(redis.call(&#39;GET&#39;, key)) or 0
local clamped = 0
if tat &gt; nowMs + maxDelay then
  tat = nowMs + maxDelay
  clamped = 1
end

local base = tat
if nowMs &gt; base then base = nowMs end
local newTat = base + increment
local allowAt = newTat - maxDelay

if nowMs &lt; allowAt then
  if clamped == 1 then
    redis.call(&#39;SET&#39;, key, tostring(tat), &#39;PX&#39;, math.max(1, maxDelay))
  end
  local waitMs = allowAt - nowMs
  local retryAfterSec = math.ceil(waitMs / 1000)
  local remaining = math.max(0, math.floor((nowMs + maxDelay - base) / emissionMs))
  return {0, remaining, waitMs, retryAfterSec, tat, nowMs}
end

local ttlMs = math.max(1, newTat - nowMs)
redis.call(&#39;SET&#39;, key, tostring(newTat), &#39;PX&#39;, ttlMs)
local remaining = math.max(0, math.floor((nowMs + maxDelay - newTat) / emissionMs))
return {1, remaining, 0, 0, newTat, nowMs}</code></pre>

<div class="out">=== PHAN A: COST-WEIGHTED GCRA LUA CHAY THAT TREN REDIS 8.2.2 ===
Tham so: T = 1000 ms | Burst B = 15 don vi | Kich thuoc script = 1482 B
- Kiem chung redis.call(&#39;TIME&#39;) + SET PX: allowed=1, remaining=14, tat=1796559450917, redisNowMs=1796559449917, PTTL=999 ms

t(ms) | Endpoint         | Cost | Status | Con | wait(ms) | Retry-After(s) | PTTL(ms)
----------------------------------------------------------------------------------------
    0 | GET /labs        |    1 | 200 OK |  14 |        - |              - |     1000
  200 | POST /export-pdf |    5 | 200 OK |   9 |        - |              - |     5800
  500 | POST /ai/chat    |   10 | 429 NO |   9 |   500 ms |              1 |     5800
 1200 | GET /labs        |    1 | 200 OK |   9 |        - |              - |     5800
 2100 | POST /ai/chat    |   10 | 200 OK |   0 |        - |              - |    14900
 2300 | GET /labs        |    1 | 429 NO |   0 |   700 ms |              1 |    14900

=== PHAN B: DO MEMORY USAGE &amp; OBJECT ENCODING THAT TREN REDIS 8.2.2 ===
Cau truc                     | Encoding  | MEMORY USAGE (B) | Ty le so voi GCRA
--------------------------------------------------------------------------------
GCRA (1 TAT)                 | int       |               48 |              1.0x
Token Bucket (Hash 2 truong) | listpack  |               96 |              2.0x
Sliding Log (ZSET 100 muc)   | listpack  |             2096 |             43.7x
Sliding Log (ZSET 150 muc)   | skiplist  |            15800 |            329.2x</div>

<p>Look at Part B&#39;s real <strong>Redis 8.2.2</strong> measurements — they confirm <a href="/courses/system-design/learn?lessonSlug=sysd-5-1-thuat-toan">Lesson 5.1</a>&#39;s memory analysis down to the exact encoding cliff (<a href="/courses/redis/learn?lessonSlug=rd-5-2-ma-hoa-bo-nho">Redis 5.2</a>):</p>

<ul>
  <li><strong>GCRA (<code>int</code> encoding) uses only <code>48 B</code></strong> per key value + metadata (Redis stores the 64-bit integer right inside the <code>redisObject</code> pointer slot with zero extra heap string allocation — note <code>MEMORY USAGE</code> excludes top-level hash-table bucket overhead, which adds ~24–40 B per key in aggregate).</li>
  <li><strong>Token Bucket Hash (<code>listpack</code>) uses <code>96 B</code> (<code>2.0×</code> GCRA)</strong> to hold its two fields (<code>tokens</code> and <code>last_ts</code>).</li>
  <li><strong>Sliding Window Log ZSET jumps off a cliff past 128 entries:</strong> at <code>100</code> entries (below Redis&#39;s default <code>zset-max-listpack-entries = 128</code>), <code>listpack</code> takes <strong><code>2,096 B</code> (<code>43.7×</code> GCRA)</strong>. Adding just 50 more entries (<code>150</code>) forces Redis to promote the ZSET to a <strong><code>skiplist</code></strong> — skyrocketing RAM to <strong><code>15,800 B</code> (<code>329.2×</code> GCRA)</strong>! (Exact <code>skiplist</code> byte counts vary slightly per run because skiplist tower heights are randomized.)</li>
</ul>

<p><strong>RAM estimate for GateGuard&#39;s 10 million keys (using our live measurements):</strong> With GCRA, <code>10,000,000 × (48 B + ~24–40 B hash-table overhead) = 720–880 MB</code> (<strong>~0.7–0.9 GB</strong>) — fitting comfortably on a single small Redis shard with ample headroom (Token Bucket at <code>96 B + ~24–40 B</code> needs <strong>~1.2–1.4 GB</strong>). By contrast, Sliding Window Log at 150 entries (<code>15,800 B × 10,000,000</code>) balloons to <strong>~158 GB</strong> of RAM (even 100-entry <code>listpack</code> at <code>2,096 B</code> needs <strong>~21 GB</strong>) — turning a sub-1 GB keyspace into a massive memory cluster.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — writing an <code>O(N)</code> loop or calling <code>KEYS</code>/<code>SMEMBERS</code> inside a rate-limit Lua script freezes the entire Redis shard (Head-of-Line Blocking).</strong> Because Lua executes atomically on Redis&#39;s single command thread, <em>zero</em> other requests — from any tenant on that shard — can run until your script returns. Do the math: if a healthy <code>O(1)</code> GCRA script takes ~<code>0.01 ms</code> on CPU, one shard serves up to ~<code>100,000 ops/s</code>. If a teammate adds a "smart" Lua loop scanning a 50,000-item set that takes <strong><code>20 ms</code></strong>, shard capacity collapses to <code>1,000 ms / 20 ms = 50 ops/s</code> and blows GateGuard&#39;s <code>p99 &lt; 2 ms</code> SLO for everyone. Worse: if a runaway script has already executed a write command, <code>SCRIPT KILL</code> refuses to abort it (because Redis has no rollback), leaving <code>SHUTDOWN NOSAVE</code> as the only escape. Keep every rate-limit Lua script strictly <strong><code>O(1)</code></strong> with at most 2–4 fast commands and zero unbounded loops.</p></div>

<h3>3. Shipping Lua at 100,000 QPS: <code>EVAL</code> vs <code>EVALSHA</code> vs Redis Functions (<code>FCALL</code>)</h3>

<p>Writing a clean Lua script is only half of the system design. The other half is <strong>how 50 stateless API servers send and keep that script loaded across Redis restarts and failovers at 100,000 QPS</strong>. Look at the four-layer execution stack:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Layer 1 · App SDK</span><span class="lz-v">Node.js <code>ioredis</code> <code>defineCommand()</code> (or Spring Boot <code>DefaultRedisScript</code>) pre-computes the 40-byte SHA1 hash and transparently handles <code>NOSCRIPT</code> retries.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 2 · Wire Payload</span><span class="lz-v">Raw <code>EVAL</code> sends the full script every call: <code>1,200 B</code> (Demo 1) burns ~<code>120.5 MiB/s</code> at 100k QPS, and our <code>1,482 B</code> GCRA script burns ~<code>147 MiB/s</code> (with ~64 B framing); <code>EVALSHA</code> sends <code>40 B</code> (~<code>9.9 MiB/s</code>); Redis Functions <code>FCALL</code> sends just the function name (<code>10 B</code>).</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 3 · Script Registry</span><span class="lz-v"><code>EVALSHA</code> lives in an <em>ephemeral in-memory script cache</em> (wiped on restart, failover, or <code>SCRIPT FLUSH</code>); <strong>Redis Functions (Redis 7+)</strong> live in database state, persist in RDB/AOF, and replicate automatically to replicas of the same shard (in Redis Cluster, deploy must run <code>FUNCTION LOAD</code> on every primary shard and any newly added shard before it receives keys).</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 4 · Lua VM &amp; Replicas</span><span class="lz-v">Redis executes the script atomically on its single thread and replicates only the resulting write commands (<code>SET ... PX</code>) via <strong>effects replication</strong> (default since Redis 5.0).</span></div>
</div>

<p>Demo 2 Parts C and D benchmark all three invocation modes over <strong>2,000 sequential calls</strong> on live Redis 8.2.2, then fire <strong><code>SCRIPT FLUSH SYNC</code></strong> (simulating a cache wipe or primary failover to a cold replica) to compare recovery behavior:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sysd-5-2-redis-lua/02-gcra-lua-evalsha-va-functions.mjs (defineCommand + Redis Functions)</span>
redis.defineCommand(&#39;gcraCheck&#39;, { numberOfKeys: 1, lua: GCRA_LUA });
await redis.call(&#39;FUNCTION&#39;, &#39;LOAD&#39;, &#39;REPLACE&#39;, GCRA_FUNCTION_LIB);

<span class="tok-comment">// 1. Raw EVALSHA after SCRIPT FLUSH -&gt; throws NOSCRIPT</span>
<span class="tok-comment">// 2. ioredis defineCommand -&gt; catches NOSCRIPT, auto-reloads via EVAL</span>
<span class="tok-comment">// 3. Redis Function FCALL -&gt; survives SCRIPT FLUSH without any reload</span>
const [okAuto] = await redis.gcraCheck(&#39;rl:flush:{u_1}&#39;, EMISSION_MS, BURST_UNITS, 1, 0);
const [okFn] = await redis.call(&#39;FCALL&#39;, &#39;gcra_check&#39;, 1, &#39;rl:flush:{u_2}&#39;, EMISSION_MS, BURST_UNITS, 1, 0);</code></pre>

<div class="out">=== PHAN C: BENCHMARK EVAL vs EVALSHA vs REDIS FUNCTIONS (2000 LUOT) ===
Phuong thuc                |  Gui/req |     Tong tg |     p50(ms) |     p99(ms) |    Toc do
----------------------------------------------------------------------------------------------
EVAL (gui nguyen script)   |   1482 B |    112.0 ms | p50=0.047 ms | p99=0.158 ms |   17,856 ops/s
EVALSHA (defineCommand)    |     40 B |     93.3 ms | p50=0.044 ms | p99=0.081 ms |   21,426 ops/s
FCALL (Redis Function)     |     10 B |     92.3 ms | p50=0.043 ms | p99=0.079 ms |   21,677 ops/s

=== PHAN D: KHI REDIS XOA KHO SCRIPT (SCRIPT FLUSH / FAILOVER) ===
- Raw EVALSHA sau SCRIPT FLUSH:          LOI -&gt; NOSCRIPT No matching script. Please use EVAL.
- ioredis defineCommand sau FLUSH:       OK (tu dong nap lai qua EVAL) -&gt; allowed=1
- Redis Function FCALL sau SCRIPT FLUSH: OK (KHONG bi anh huong boi SCRIPT FLUSH!) -&gt; allowed=1</div>

<p>Measured in a <strong>single run with high measurement noise</strong> (2,000 sequential calls on 1 loopback connection on the authoring machine: macOS arm64, Node 26.8.1, Redis 8.2.2 — single-client loopback reflects per-call RTT + parsing overhead, not multi-connection shard peak throughput). In this single run, <code>EVALSHA</code> and <code>FCALL</code> clocked lower p99 (<code>0.081 / 0.079 ms</code> vs <code>0.158 ms</code>) and ~20% higher single-client rate, <strong>but do not base an architecture decision on a noisy ~0.08 ms loopback gap</strong>. The real production reasons to use <code>EVALSHA</code> or <code>FCALL</code> over raw <code>EVAL</code> are <strong>network bandwidth</strong> and <strong><code>NOSCRIPT</code> failover behavior</strong>: across a real VPC at 100,000 QPS (Demo 1 Part A), dropping command payload from <code>1,200 B</code> (<code>120.54 MiB/s</code>) — or <code>1,482 B</code> (<code>~147 MiB/s</code>) — down to <code>40 B</code> (<code>9.92 MiB/s</code>) or <code>10 B</code> saves <strong>over 110 MiB/s (~885 Mibps / ~928 Mbps)</strong> of internal network traffic.</p>

<table>
  <thead>
    <tr>
      <th>Feature</th>
      <th>Raw <code>EVAL</code></th>
      <th><code>EVALSHA</code> (<code>defineCommand</code>)</th>
      <th>Redis Functions (<code>FCALL</code>, Redis 7+)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>Wire bytes per call (script ID)</td>
      <td>Full body (<code>1,482 B</code>)</td>
      <td>40-byte SHA1 (<code>40 B</code>)</td>
      <td>Function name (<code>10 B</code>)</td>
    </tr>
    <tr>
      <td>Survives <code>SCRIPT FLUSH</code> / restart?</td>
      <td>Yes (re-sent every time)</td>
      <td>No — returns <code>NOSCRIPT</code> (SDK must reload)</td>
      <td><strong>Yes</strong> — persisted in RDB/AOF</td>
    </tr>
    <tr>
      <td>Auto-replicated to replicas?</td>
      <td>Only write effects</td>
      <td>Only write effects (cold replica triggers <code>NOSCRIPT</code> on failover)</td>
      <td><strong>Within the same shard only</strong> — replicates to that shard&#39;s replicas; in Redis Cluster, <code>FUNCTION LOAD</code> does not auto-propagate across shards (must load onto every primary at deploy, and onto any newly added shard before it receives keys)</td>
    </tr>
    <tr>
      <td>Deployment ownership</td>
      <td>App code</td>
      <td>App code (zero DB migration step)</td>
      <td>DB/infra deployment step (versioned library via <code>FUNCTION LOAD REPLACE</code>)</td>
    </tr>
    <tr>
      <td>Best fit</td>
      <td>Quick CLI debugging only</td>
      <td><strong>Default for most Node/Java teams</strong> (easiest CI/CD)</td>
      <td><strong>Platform teams / multi-language GateGuard</strong> sharing one central Redis library</td>
    </tr>
  </tbody>
</table>

<p>If your backend is Spring Boot (Java) instead of Node.js, Spring Data Redis applies the exact same <code>EVALSHA</code> + automatic <code>NOSCRIPT</code> reload pattern via <code>DefaultRedisScript</code> (<em>illustrative snippet — not executed here because it requires Spring Data Redis; the equivalent behavior was executed in Demo 2 above</em>):</p>

<pre><code class="language-java"><span class="tok-comment">// Illustrative Spring Boot equivalent (not executed here; equivalent verified in Demo 2 via ioredis)</span>
DefaultRedisScript&lt;List&gt; gcraScript = new DefaultRedisScript&lt;&gt;();
gcraScript.setLocation(new ClassPathResource(&quot;scripts/gcra.lua&quot;));
gcraScript.setResultType(List.class);

<span class="tok-comment">// StringRedisTemplate automatically sends EVALSHA and reloads on NOSCRIPT</span>
List&lt;Long&gt; res = redisTemplate.execute(
    gcraScript,
    List.of(&quot;rl:gcra:{&quot; + userId + &quot;}&quot;),
    &quot;1000&quot;, &quot;15&quot;, String.valueOf(cost), &quot;0&quot; // 0 = use Redis TIME
);</code></pre>

<h3>4. Where does the clock come from? App <code>Date.now()</code> vs Redis <code>TIME</code> and NTP jumps</h3>

<p>Even with a 100% atomic Lua script, there is one remaining way to break a distributed rate limiter: <strong>disagreeing on what time it is</strong>. Suppose GateGuard runs behind a load balancer across three stateless API servers (<code>App-A</code>, <code>App-B</code>, <code>App-C</code>). Physical server clocks drift continuously and are adjusted by <strong>NTP</strong> (Network Time Protocol — see <a href="/courses/log-tu-a-den-z/learn?lessonSlug=log-1-5-thoi-gian">Logs A–Z 1.5</a>; deeper theory on physical clocks and Hybrid Logical Clocks — HLC — will be covered in the Distributed Systems course, coming soon). What happens when each server passes its own <code>Date.now()</code> into <code>ARGV</code>?</p>

<p><strong>Everyday analogy:</strong> Three guards stand at three entrances of the same university auditorium, all stamping the same visitor&#39;s card with "next entry allowed at <code>TAT</code>." Guard B&#39;s wristwatch is <strong>2.5 seconds fast</strong>; Guard C&#39;s watch is <strong>2.5 seconds slow</strong>. When a visitor enters through Gate B, Guard B stamps a future time 2.5 seconds ahead. One tenth of a second later, the visitor walks to Gate C — Guard C compares that future stamp against his own slow watch and yells: <em>"You&#39;re 4 seconds too early! Denied!"</em></p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">t = 0 ms · App-A</span><span class="lz-t">Clock <code>0 ms</code> → <code>TAT = 1000</code></span><span class="lz-d">User sends Request #1 (burst <code>B = 3</code>). App-A&#39;s clock is accurate; <code>200 OK</code>.</span></div>
  <div class="lz-step"><span class="lz-k">t = 100 ms · App-B</span><span class="lz-t">Fast clock <code>+2500 ms</code> poisons <code>TAT</code></span><span class="lz-d">App-B sends <code>now = 2600</code>. GCRA computes <code>base = max(1000, 2600) = 2600</code> and jumps <code>TAT</code> all the way to <strong><code>3600</code></strong>!</span></div>
  <div class="lz-step"><span class="lz-k">t = 200 ms · App-C</span><span class="lz-t">Slow clock <code>-2500 ms</code> → false <code>429</code></span><span class="lz-d">User has only sent 2 of 3 burst requests! Yet App-C sends <code>now = -2300</code> against poisoned <code>TAT = 3600</code> → falsely rejects with <strong><code>wait = 3900 ms (Retry-After: 4s)</code></strong>!</span></div>
  <div class="lz-step"><span class="lz-k">t = 2600 ms · App-A</span><span class="lz-t">Even accurate App-A is poisoned</span><span class="lz-d">Later, App-B&#39;s fast clock pushes <code>TAT</code> to <code>5000</code>, causing even 100%-accurate App-A to falsely reject Request #7!</span></div>
</div>

<p>The cure is clear: <strong>stop trusting N different app clocks — read ONE authoritative clock inside Redis via <code>redis.call(&#39;TIME&#39;)</code>.</strong> Every request for user <code>{u_42}</code> lands on the same active Redis master, so <code>redis.call(&#39;TIME&#39;)</code> gives all 50 stateless API servers a <strong>single shared timeline</strong>. And since <strong>Redis 5.0</strong> (default in Redis 7 and 8), Redis uses <strong>effects replication</strong> (replicating the resulting <code>SET ... PX</code> write rather than re-executing the Lua script on replicas), so calling <code>redis.call(&#39;TIME&#39;)</code> before a write command works cleanly out of the box (no more legacy <code>ERR Write commands not allowed after non deterministic commands</code> error from Redis 3.2/4.0). <strong>Crucial caveat:</strong> <code>TIME</code> is only shared within a <em>single active master</em> — after a <strong>failover</strong> to a promoted replica (or after resharding / migrating keys to another shard), existing <code>TAT</code> values written under the old master&#39;s clock are suddenly evaluated against the new master&#39;s OS clock, which may differ significantly.</p>

<p><strong>Wait — senior follow-up question:</strong> What happens during a failover to a master with a slower clock, or if the <em>Redis host&#39;s own wall clock</em> steps backwards by 60 seconds during an abrupt NTP correction or VM live migration (moving a running virtual machine between physical hosts whose clocks differ slightly)? Because <code>redis.call(&#39;TIME&#39;)</code> reads the OS wall clock (<code>gettimeofday</code>), a <code>-60 s</code> backward shift leaves an existing key&#39;s <code>TAT</code> sitting <strong>63 seconds in the future</strong>! Without protection, a naive GCRA script locks the user out for <strong>61 seconds</strong>. That makes a <strong>future-TAT clamp + write-back self-healing</strong> a <strong>mandatory safety guard</strong> — not an optional optimization. "Clamping" simply means never allowing <code>TAT</code> to exceed <code>nowMs + maxDelay</code> (current time plus the full burst window), and persisting that healed value back to Redis:</p>

<pre><code class="language-lua"><span class="tok-comment">-- chay/sysd-5-2-redis-lua/03-dong-ho-lech-va-redis-time.mjs (Future-TAT clamp + self-healing)</span>
local tat = tonumber(redis.call(&#39;GET&#39;, key)) or 0
local clamped = 0
if tat &gt; nowMs + maxDelay then
  tat = nowMs + maxDelay
  clamped = 1
end
<span class="tok-comment">-- ... if rejected (nowMs &lt; allowAt) AND clamped == 1, MUST persist healed tat!</span>
if nowMs &lt; allowAt then
  if clamped == 1 then
    redis.call(&#39;SET&#39;, key, tostring(tat), &#39;PX&#39;, math.max(1, maxDelay))
  end
  local waitMs = allowAt - nowMs
  return {0, waitMs, math.ceil(waitMs / 1000), tat, clamped, nowMs}
end</code></pre>

<p>Run Demo 3 (<code>chay/sysd-5-2-redis-lua/03-dong-ho-lech-va-redis-time.mjs</code>) on live Redis 8.2.2 to watch all three experiments happen in real time:</p>

<div class="out">=== PHAN A: LECH DONG HO GIUA 3 APP SERVER (App-A: 0ms, App-B: +2500ms, App-C: -2500ms) ===
Chinh sach GCRA: T = 1000 ms (1 req/s), Burst B = 3 (maxDelay = 3000 ms)

Req | Gio thuc | Server | Gio app gui | App-Clock (KQ / wait)    | 1-Clock Redis (KQ / wait)
--------------------------------------------------------------------------------------------
#1  |     0 ms | App-A  |        0 ms | 200 OK                   | 200 OK
#2  |   100 ms | App-B  |     2600 ms | 200 OK                   | 200 OK
#3  |   200 ms | App-C  |    -2300 ms | 429 (wait 3900ms, RA=4s) | 200 OK
#4  |   300 ms | App-A  |      300 ms | 429 (wait 1300ms, RA=2s) | 429 (wait 700ms, RA=1s)
#5  |  1500 ms | App-B  |     4000 ms | 200 OK                   | 200 OK
#6  |  1600 ms | App-C  |     -900 ms | 429 (wait 3900ms, RA=4s) | 429 (wait 400ms, RA=1s)
#7  |  2600 ms | App-A  |     2600 ms | 429 (wait 400ms, RA=1s)  | 200 OK
#8  |  3600 ms | App-B  |     6100 ms | 200 OK                   | 200 OK
=&gt; Tong cho qua: App-Clock = 4/8 (sai lech va khoa oan) | 1-Clock Redis = 6/8 (chuan).

=== PHAN B: KIEM CHUNG THOI GIAN THUC VOI redis.call(&quot;TIME&quot;) TREN REDIS 8.2.2 ===
- Luot #1 (T=250ms, B=3, TIME=1796559427568): 200 OK
- Luot #2 (T=250ms, B=3, TIME=1796559427568): 200 OK
- Luot #3 (T=250ms, B=3, TIME=1796559427569): 200 OK
- Luot #4 (T=250ms, B=3, TIME=1796559427569): 429 NO (wait=249ms, Retry-After=1s)
- Sau khi nghi 300 ms (TIME=1796559427869): 200 OK (hoi dung 1 suat)

=== PHAN C: KHI DONG HO HOST NHAY LUI -60s (NTP STEP) ===
- Truoc nhay lui: 3 req da day burst -&gt; TAT = T0 + 3000 ms
- Khong co kep (#4 ngay luc nhay): allowed=0, wait=61000 ms (Retry-After=61s -&gt; KHOA OAN 61 GIAY!)
- Khong co kep (#5 sau +1000 ms):  allowed=0, wait=60000 ms (Retry-After=60s -&gt; van bi khoa!)
- Co kep + ghi chua lanh (#4):     allowed=0, wait=1000 ms (Retry-After=1s, clamped=1)
- Co kep + ghi chua lanh (#5 +1s): allowed=1, wait=0 ms (Retry-After=0s, clamped=0 -&gt; PHUC HOI NGAY!)</div>

<p>Measured in a single live run on the authoring machine (macOS arm64, Node 26.8.1, Redis 8.2.2). Look at the dramatic proof in Part C: when the clock jumps backward by 60 seconds, naive GCRA traps the user for <strong>61 full seconds</strong> (still trapped at <code>wait = 60,000 ms</code> on Request #5!). With the future-TAT clamp + write-back self-healing, Request #4 caps the wait to <strong>1 second</strong> (<code>1,000 ms</code>) and heals the stored <code>TAT</code>, so Request #5 one second later passes immediately with <strong><code>200 OK</code></strong>!</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — clamping <code>TAT</code> in a Lua local variable without writing the healed value back to Redis!</strong> This subtle bug fools even experienced engineers. Suppose you write <code>if tat &gt; nowMs + maxDelay then tat = nowMs + maxDelay end</code>, see Request #4 return <code>429 (wait 1000 ms)</code>, and leave Redis untouched because "rejects shouldn&#39;t write." One second later, Request #5 arrives — and reads the <em>same unhealed</em> <code>TAT</code> from 60 seconds in the future! Your script clamps it in memory <em>again</em> and returns <code>429 (wait 1000 ms)</code> <em>again</em> — looping forever for all 60 seconds! When <code>clamped == 1</code>, you <strong>must</strong> persist <code>SET key tostring(tat) PX maxDelay</code> so the key is healed once and the very next retry succeeds.</p></div>

<table>
  <thead>
    <tr>
      <th>Clock source</th>
      <th>Consistent across N app pods?</th>
      <th>Immune to NTP backward jump?</th>
      <th>Unit-testable without <code>sleep</code>?</th>
      <th>When to use</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>App <code>Date.now()</code> via <code>ARGV</code></strong></td>
      <td><strong>No</strong> (poisoned by fastest/slowest pod)</td>
      <td>No</td>
      <td>Yes</td>
      <td><strong>Unit tests / deterministic replay only</strong> (never production)</td>
    </tr>
    <tr>
      <td><strong>Redis <code>TIME</code> + future-TAT clamp</strong></td>
      <td><strong>Yes</strong> (1 shared clock per active master; failover/resharding requires the future-TAT clamp)</td>
      <td><strong>Protected</strong> (damage capped to <code>1 × T</code>)</td>
      <td>Yes (via optional test-only <code>ARGV</code> hook)</td>
      <td><strong>Production default for GCRA / Token Bucket / Sliding Log</strong></td>
    </tr>
    <tr>
      <td><strong>Relative TTL (<code>PEXPIRE</code> / <code>PTTL</code>)</strong></td>
      <td><strong>Yes</strong> (per shard)</td>
      <td>Mostly (relative durations stay bounded)</td>
      <td>Harder</td>
      <td><strong>Fixed Window counters</strong> (<code>INCR</code> + <code>PEXPIRE</code> + <code>PTTL</code> needs no epoch at all!)</td>
    </tr>
  </tbody>
</table>

<h3>5. What if…? &amp; The attacker&#39;s angle</h3>

<p>Attackers do not just send high traffic — they specifically probe concurrency windows, script caches, and sharding boundaries to bypass or crash your rate limiter:</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Attacker: Single-Packet / Parallel Race-Window Exploit</div><div class="lz-nsub">An attacker packs 40–60 HTTP/2 requests into a single TCP burst (arriving at the exact same millisecond) targeting OTP verification, coupon redemption, or expensive AI endpoints (like <code>cuongthai.com</code>&#39;s AI Q&amp;A limits). Against naive <code>GET → SET</code>, Demo 1 proved <strong>40/40 (<code>4.00×</code>)</strong> — and at <code>LIMIT = 5, CONCURRENCY = 60</code>, <strong>60/60 (<code>12.00×</code>)</strong> — sneak straight through. <strong>Defense:</strong> execute read-decide-write inside a single atomic Lua script (or Redis Function).</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Attacker: Lua Script Injection &amp; Script-Cache Churn / OOM</div><div class="lz-nsub">If developer code interpolates a user ID or route string directly into the Lua script text (<code>&#39;... GET rl:&#39; + userId</code>), an attacker can inject arbitrary Redis Lua commands or send 1,000,000 distinct user IDs. On <strong>Redis 7.4+</strong> (including Redis 8.2.2 in this lesson), scripts loaded via <code>EVAL</code> are evicted by LRU (keeping ~500 entries), so the primary impact is <strong>command injection</strong> and <strong>script-cache churn</strong> (evicting legitimate scripts, causing <code>NOSCRIPT</code> storms, and burning single-thread CPU recompiling Lua). Full script-cache RAM exhaustion still hits <strong>older Redis (&lt;7.4)</strong> or code that calls <code>SCRIPT LOAD</code> / <code>FUNCTION LOAD</code> indiscriminately on dynamic strings. <strong>Defense:</strong> keep the Lua body a 100% static constant, pass ALL dynamic keys in <code>KEYS</code> and values in <code>ARGV</code>, and invoke via <code>EVALSHA</code> or <code>FCALL</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">What if Redis fails over to a cold replica or someone runs <code>SCRIPT FLUSH</code> at peak load?</div><div class="lz-nsub">Because the <code>EVALSHA</code> script cache is not replicated to replicas in Redis, a failover at 100,000 QPS triggers a brief <strong><code>NOSCRIPT</code> storm</strong> from every app pod. If your raw client does not handle <code>NOSCRIPT</code>, every API request crashes with HTTP <code>500</code>! <strong>Defense:</strong> use <code>ioredis</code> <code>defineCommand</code> / Spring <code>DefaultRedisScript</code> (auto-reloads on <code>NOSCRIPT</code>), or adopt <strong>Redis Functions (<code>FCALL</code>)</strong> on Redis 7+, which persist in RDB/AOF and replicate to replicas of the same shard automatically (on Redis Cluster, <code>FUNCTION LOAD</code> does not propagate across shards, so deploy must load it onto <strong>every primary shard</strong> and onto any newly added shard before it receives keys).</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">What if one Lua script checks both <code>rl:user:u_42</code> and <code>rl:ip:203.0.113.10</code> on Redis Cluster?</div><div class="lz-nsub">On a 16,384-slot Redis Cluster (<a href="/courses/redis/learn?lessonSlug=rd-11-4-cluster">Redis 11.4</a>), Redis rejects any multi-key Lua script whose <code>KEYS</code> hash to different slots with <code>CROSSSLOT Keys in request don&#39;t hash to the same slot</code>! <strong>Defense:</strong> keys belonging to the same entity share a hash tag (<code>rl:sc:{u_42}:prev</code>, <code>rl:sc:{u_42}:curr</code>); keys with independent entities (user ID vs client IP) must run as <strong>separate single-key Lua calls</strong> (not merged into one multi-key script).</div></div></div>
</div>

<h3>6. How companies do this in production</h3>

<p>When engineering teams run Redis Lua rate limiters in production (or write the GateGuard design doc for LabFlow AI), they enforce a strict operational checklist:</p>

<ul>
  <li><strong>Keep Lua scripts as versioned files with unit tests:</strong> Store scripts in <code>scripts/gcra.lua</code> (never giant inline strings scattered across routes). Run CI unit tests against a real local Redis container using the deterministic <code>nowOverride</code> test hook — covering burst exhaustion, exact <code>Retry-After</code> rounding, backward clock jump clamping, and <code>SCRIPT FLUSH</code> recovery — and disable <code>nowOverride</code> in production config (always passing <code>0</code> so Redis <code>TIME</code> is enforced).</li>
  <li><strong>Choose <code>defineCommand</code> (<code>EVALSHA</code>) vs Redis Functions (<code>FCALL</code>) deliberately:</strong> If a single Node.js or Spring Boot service owns its Redis instance, <code>EVALSHA</code> via <code>defineCommand</code> / <code>DefaultRedisScript</code> keeps deployments zero-touch (code deploy automatically loads new script versions). If multiple services in Go, Node.js, and Java share one central GateGuard Redis cluster, <strong>Redis Functions (<code>FUNCTION LOAD REPLACE</code>)</strong> eliminate duplicate Lua copies across repos and prevent per-shard failover <code>NOSCRIPT</code> storms — remember to run <code>FUNCTION LOAD</code> on every primary shard at deploy and on any newly added shard before migrating keys.</li>
  <li><strong>Configure NTP slewing (<code>chrony</code>) and guard the clock:</strong> Production Redis hosts run <code>chrony</code> configured to <em>slew</em> small drift (gently speeding up/slowing down the clock by milliseconds) rather than abrupt backward <em>steps</em>. Even so, keeping the 4-line future-TAT clamp + write-back in Lua costs near-zero CPU and guarantees no user is ever locked out for minutes if a VM snapshot resume or NTP step still occurs.</li>
  <li><strong>Watch Redis single-core CPU and <code>SLOWLOG</code>:</strong> Because Lua holds Redis&#39;s single command thread, alert when <code>used_cpu_user + used_cpu_sys</code> on any rate-limit shard crosses ~60–70% of 1 CPU core (time to add shards) and inspect <code>SLOWLOG GET 20</code> after every Lua change to ensure zero commands exceed <code>1 ms</code>. Add a <code>dryRun</code> flag in <code>ARGV</code> (shadow mode) when rolling out a new script so bugs only log metrics without returning real <code>429</code>s.</li>
  <li><strong>Real-world industry practice &amp; transparency:</strong> In <a href="https://stripe.com/blog/rate-limiters" target="_blank" rel="noopener">Stripe&#39;s 2017 engineering blog post ("Scaling your API with rate limiters")</a>, Stripe describes implementing production <strong>token bucket</strong> rate limiters and concurrent-request / load-shedder counters backed by <strong>Redis</strong>, dark-launching each limiter in shadow mode before enforcing blocks, and failing open on Redis errors (note: that post focuses on architecture and Ruby middleware rather than publishing the exact server-side Lua code, so internal Redis scripting details from 2017 are not confirmed in the post itself). Similarly, <code>cuongthai.com</code> learned during its real July–August 2026 deployment/release races (when two concurrent workflows raced on the same container/release version because "check-then-act" was not atomic) that any multi-step read-then-write check fails the moment two requests overlap. (As noted in <a href="/courses/system-design/learn?lessonSlug=sysd-5-1-thuat-toan">Lesson 5.1</a>, we do not have a verified public post-mortem solely attributed to a rate-limiter Lua bug; the failure patterns above — <code>GET→SET</code> leaks, <code>INCR+EXPIRE</code> orphan keys, <code>NOSCRIPT</code> after failover, and <code>CROSSSLOT</code> errors — are documented Redis operational hazards verified in official Redis docs and measured live in Demos 1–3.)</li>
  <li><strong>What happens when Redis itself is unreachable, or when GateGuard spans multiple regions?</strong> That is intentionally out of scope for single-shard Lua — we tackle local-counter batching, multi-region eventual limits, and <strong>fail-open vs fail-closed</strong> policies next in <a href="/courses/system-design/learn?lessonSlug=sysd-5-3-phan-tan">Lesson 5.3</a>, and edge/nginx/app placement in <a href="/courses/system-design/learn?lessonSlug=sysd-5-4-dat-dau">Lesson 5.4</a>.</li>
</ul>

<h3>7. What interviewers will ask</h3>

<ol>
  <li><strong>Intern / Fresher — "Redis is single-threaded. Why do we still get race conditions in a Redis rate limiter, and how does Lua fix it?"</strong>
    <p><em>Model answer:</em> Redis only executes each <em>individual</em> command atomically on its single thread. If two Node.js requests run <code>GET</code> → check in JS → <code>SET</code>, Redis can interleave both <code>GET</code>s before either <code>SET</code> arrives — in Demo 1, <strong>40/40 concurrent requests</strong> bypassed a limit of 10 (a <code>4×</code> leak) and overwrote the counter back to <code>1</code>. Similarly, running <code>INCR</code> and <code>EXPIRE</code> separately leaves a permanent key (<code>PTTL = -1</code>) if the app crashes in between. A Lua script runs the entire read-check-write-TTL sequence inside Redis without yielding to any other client, in <strong>1 RTT</strong>.</p>
    <p><em>Follow-up "why":</em> "Why not just use <code>MULTI/EXEC</code> without Lua?" → Because <code>MULTI/EXEC</code> queues commands blindly without branching on intermediate values (<a href="/courses/redis/learn?lessonSlug=rd-7-1-multi">Redis 7.1</a>) — you cannot say <em>"if count &lt; limit then INCR else reject"</em> inside plain <code>MULTI</code> without reading first.</p>
    <p><em>Common mistake:</em> Saying "Lua makes Redis multi-threaded" (wrong — Lua stays strictly single-threaded; that is <em>why</em> it is atomic and why slow scripts block everyone!).</p>
  </li>
  <li><strong>1–2 years — "Compare <code>WATCH/MULTI/EXEC</code> against Lua <code>EVALSHA</code> for a rate limiter on a hot key."</strong>
    <p><em>Model answer:</em> Both prevent race leaks (both allowed exact <code>10/40</code> in Demo 1), but <code>WATCH</code> uses optimistic locking: when 40 concurrent requests hit the same key, 39 transactions fail with <code>EXEC → null</code> and must retry in a loop. In Demo 1, <code>WATCH</code> burned <strong><code>277</code> attempts</strong> for 40 requests and pushed p99 latency to <strong><code>16.14 ms</code></strong>, whereas Lua <code>EVALSHA</code> finished in <strong><code>40</code> attempts (0 retries)</strong> and <strong><code>1.14 ms</code> p99</strong> (~14× faster p99). Under contention, Lua wins decisively.</p>
    <p><em>Follow-up "why":</em> "Why did our Lua script check <code>GET</code> before <code>INCR</code> instead of always calling <code>INCR</code>?" → So rejected <code>429</code> traffic never mutates Redis, avoiding wasted AOF disk writes and replication traffic during a bot flood.</p>
    <p><em>Common mistake:</em> Claiming <code>WATCH</code> locks the key so other clients wait (wrong — <code>WATCH</code> never locks; it detects modification and aborts <code>EXEC</code>, forcing client retries).</p>
  </li>
  <li><strong>2–3 years — "Where should a distributed Redis rate limiter get the current timestamp — app server <code>Date.now()</code> or Redis <code>TIME</code>? What can still go wrong?"</strong>
    <p><em>Model answer:</em> Always use <strong><code>redis.call(&#39;TIME&#39;)</code></strong> inside Lua in production so all stateless app servers share one clock per active master. Passing <code>Date.now()</code> via <code>ARGV</code> lets a server whose clock is +2.5 s fast poison GCRA&#39;s <code>TAT</code> into the future, causing slower (and even accurate!) servers to falsely reject legitimate users with inflated <code>Retry-After</code> (Demo 3: only <code>4/8</code> allowed vs exact <code>6/8</code>). Since Redis 5+, effects replication makes <code>TIME</code> + writes safe for replicas. What can still go wrong: <code>TIME</code> is only shared within one active master — after a failover/resharding to a master with a slower clock, or an abrupt backward NTP jump on the Redis host, existing <code>TAT</code> values sit far in the future. That makes clamping <code>tat &lt;= nowMs + maxDelay</code> <strong>and persisting the healed <code>tat</code> back to Redis</strong> mandatory. For deterministic unit tests, accept an optional test-only timestamp override.</p>
    <p><em>Follow-up "why":</em> "What if you clamp <code>tat</code> in Lua memory on a rejected request without writing it back?" → The poisoned future <code>TAT</code> stays in Redis, so every retry 1 second later clamps again and gets rejected for the entire duration of the backward jump!</p>
    <p><em>Common mistake:</em> Saying <code>redis.call(&#39;TIME&#39;)</code> is forbidden before writes in modern Redis (that was a Redis 3.2/4.0 verbatim-replication limitation removed by effects replication in Redis 5+).</p>
  </li>
  <li><strong>Senior (3+ years) — "Design the Redis Lua execution layer for GateGuard at 100,000 QPS on Redis Cluster: bandwidth, failover, sharding, and tail latency."</strong>
    <p><em>Model answer:</em> Use Cost-Weighted GCRA in <strong><code>O(1)</code> integer-ms Lua</strong> (<code>48 B</code> <code>int</code> encoding verified via <code>MEMORY USAGE</code> — ~<code>0.7–0.9 GB</code> RAM for 10M keys including hash-table overhead — single <code>SET key newTat PX ttlMs</code>, read-only on <code>429</code>). Never send raw <code>EVAL</code> (at 100k QPS, a <code>1,200 B</code> script burns ~<code>120.5 MiB/s</code> / ~<code>1.01 Gbps</code>, and our <code>1,482 B</code> GCRA script burns ~<code>147 MiB/s</code> / ~<code>1.24 Gbps</code> of internal bandwidth); use <strong><code>EVALSHA</code></strong> (<code>40 B</code>, saving <code>91.8%</code> vs <code>1,200 B</code>) via <code>defineCommand</code>/<code>DefaultRedisScript</code> with automatic <code>NOSCRIPT</code> reload — or <strong>Redis Functions (<code>FCALL</code>, Redis 7+)</strong> so the library persists in RDB/AOF and replicates to each shard&#39;s replicas (loading it via <code>FUNCTION LOAD</code> onto every primary shard at deploy and onto any newly added shard before it receives keys). Wrap multi-key entity keys in hash tags (<code>{u_42}</code>) to prevent <code>CROSSSLOT</code> errors, keep user-limit and IP-limit as separate single-key calls, size the primary shard count (+ replicas) by benchmarking your exact GCRA script under realistic concurrency with <code>redis-benchmark</code> (Demo 2&#39;s 21k ops/s is single-connection sequential loopback, not shard peak) while keeping each shard below ~60–70% of 1 CPU core, monitor <code>SLOWLOG</code> so no script blocks the single thread, and roll out changes via an <code>ARGV</code> <code>dryRun</code> shadow flag.</p>
    <p><em>Follow-up "why":</em> "Why not pack user-limit, IP-limit, and global-limit checks into one single Lua script to save RTTs?" → In Redis Cluster, those three keys hash to different slots (<code>CROSSSLOT</code> error!), and a global key on one shard becomes a single-shard hot-key bottleneck (addressed via local batching in <a href="/courses/system-design/learn?lessonSlug=sysd-5-3-phan-tan">Lesson 5.3</a>).</p>
    <p><em>Common mistake:</em> Ignoring <code>CROSSSLOT</code> on Redis Cluster or forgetting that <code>EVALSHA</code> caches are wiped on failover/restart.</p>
  </li>
</ol>

<h3>8. Run it yourself step by step</h3>

<p>All three demos spin up a clean temporary <code>redis-server</code> on <code>127.0.0.1</code> (ports <code>18721–18723</code>, no disk persistence) and shut it down automatically in <code>finally</code>. Make sure you have <strong>Node 22+</strong> and <strong><code>redis-server</code></strong> on your <code>PATH</code> (macOS/Linux; on Windows use WSL2 or Docker Redis), then run:</p>

<pre><code class="language-bash"><span class="tok-comment"># 1. Estimate 100k QPS bandwidth + reproduce 40-way race, WATCH retry storm, and orphan-TTL bug</span>
node chay/sysd-5-2-redis-lua/01-race-va-so-sanh-4-co-che.mjs

<span class="tok-comment"># 2. Run Cost-Weighted GCRA Lua, measure live MEMORY USAGE, and benchmark EVAL vs EVALSHA vs FCALL</span>
node chay/sysd-5-2-redis-lua/02-gcra-lua-evalsha-va-functions.mjs

<span class="tok-comment"># 3. Reproduce 3-server clock skew poisoning, live Redis TIME, and -60s backward NTP jump clamp</span>
node chay/sysd-5-2-redis-lua/03-dong-ho-lech-va-redis-time.mjs</code></pre>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
  <ol>
    <li><strong>Amplify the race breach on a strict OTP limit (<code>5 req/min</code> under 60 parallel requests):</strong> Run <code>CONCURRENCY=60 LIMIT=5 node chay/sysd-5-2-redis-lua/01-race-va-so-sanh-4-co-che.mjs</code>. Compare the overshoot factor of Naive <code>GET → SET</code> against the retry count of <code>WATCH/MULTI/EXEC</code> and the exact 0-retry count of Lua <code>EVALSHA</code>.</li>
    <li><strong>Raise GateGuard&#39;s Cost-Weighted burst budget to <code>20</code> units:</strong> Run <code>BURST_UNITS=20 node chay/sysd-5-2-redis-lua/02-gcra-lua-evalsha-va-functions.mjs</code>. Observe how <code>POST /ai/chat</code> at <code>500 ms</code> switches from <code>429 NO</code> to <code>200 OK</code> (leaving <code>Con = 4</code>), while the second <code>POST /ai/chat</code> at <code>2100 ms</code> is rejected with <code>429 NO</code> and exact <code>wait(ms)</code> + <code>Retry-After(s)</code> — and confirm <code>MEMORY USAGE</code> still shows <code>48 B</code> (<code>int</code>) for GCRA vs &gt;<code>15,000 B</code> (<code>skiplist</code>) for 150-entry Sliding Log.</li>
    <li><strong>Test one-sided fast-clock poisoning and a 2-minute backward NTP step:</strong> Run <code>SKEW_FAST_MS=5000 SKEW_SLOW_MS=0 JUMP_BACK_MS=120000 node chay/sysd-5-2-redis-lua/03-dong-ho-lech-va-redis-time.mjs</code>. Notice that even when <code>App-A</code> and <code>App-C</code> both have <em>zero</em> clock error, a single fast server (<code>App-B +5000 ms</code>) poisons them both! And verify that the future-TAT clamp caps a <code>-120s</code> backward jump down to <code>1s</code> instead of locking the user out for <code>121s</code>.</li>
    <li><strong>Add a <code>dryRun</code> shadow-mode flag to <code>GCRA_LUA</code>:</strong> Copy <code>02-gcra-lua-evalsha-va-functions.mjs</code> to a scratch file, add <code>ARGV[5]</code> (<code>dryRun = 1</code>), and make the script return <code>allowed = 1</code> (plus a <code>wouldBlock = 1</code> field) without mutating <code>TAT</code> when a request would have been rejected.</li>
  </ol>
  <p><strong>Done when:</strong> Demo 1 with <code>CONCURRENCY=60 LIMIT=5</code> shows Naive <code>GET→SET</code> leaking <code>60/60</code> (<code>12.00×</code> breach!), <code>WATCH</code> burning <code>&gt;200</code> attempts, and Lua <code>EVALSHA</code> allowing exact <code>5/60</code> in <code>60</code> attempts; Demo 2 with <code>BURST_UNITS=20</code> allows <code>POST /ai/chat</code> at <code>500 ms</code> (<code>Con = 4</code>) and rejects <code>POST /ai/chat</code> at <code>2100 ms</code> with <code>wait = 4900 ms</code> (<code>Retry-After = 5</code>); Demo 3 with <code>JUMP_BACK_MS=120000</code> shows naive locking for <code>121s</code> while the hardened clamp recovers on Request #5 (<code>allowed = 1</code>) after 1 second.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Read-Modify-Write Race (Cuộc đua đọc-sửa-ghi)</span><span class="v">Concurrency bug where multiple callers read the same stale counter before any writes back, leaking multiples of the limit.</span></div>
  <div class="kv"><span class="k">Atomic Lua Script (Script Lua nguyên tử)</span><span class="v">Script executed inside Redis&#39;s single command thread without interleaving, combining read, branch, write, and TTL in 1 RTT.</span></div>
  <div class="kv"><span class="k">Optimistic Locking — WATCH/MULTI/EXEC (Khoá lạc quan)</span><span class="v">Redis CAS transaction that aborts when a watched key changes; accurate, but causes severe retry amplification on hot keys.</span></div>
  <div class="kv"><span class="k">EVALSHA &amp; NOSCRIPT (Gọi theo băm SHA1)</span><span class="v">Invoking a cached Lua script by its 40-byte SHA1 hash to save bandwidth; returns NOSCRIPT after cache flush/failover unless auto-reloaded.</span></div>
  <div class="kv"><span class="k">Redis Functions — FCALL (Hàm Redis 7+)</span><span class="v">Server-side Lua libraries persisted in RDB/AOF and replicated to replicas of the same shard (must be loaded onto every primary shard in Redis Cluster).</span></div>
  <div class="kv"><span class="k">Effects Replication (Nhân bản theo hiệu ứng)</span><span class="v">Default since Redis 5.0: replicas receive the write commands emitted by a Lua script rather than re-running it, making redis.call(&#39;TIME&#39;) safe.</span></div>
  <div class="kv"><span class="k">Clock Skew &amp; NTP Step (Lệch đồng hồ &amp; bước nhảy NTP)</span><span class="v">Time differences between servers or sudden backward OS clock corrections that poison rate-limit timestamps unless unified via Redis TIME and clamped.</span></div>
  <div class="kv"><span class="k">Head-of-Line Blocking (Chặn đầu hàng)</span><span class="v">A slow O(N) Lua script monopolizing Redis&#39;s single thread, stalling every other request and blowing p99 latency SLOs.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>Single-threaded Redis only guarantees atomicity per <em>command</em>, never across separate commands: in Demo 1, <strong>40 concurrent requests</strong> bypassed a <code>LIMIT = 10</code> naive <code>GET → SET</code> limiter completely (<strong><code>40/40</code> = <code>4.00×</code> leak</strong>, stored count stuck at <code>1</code>), and separate <code>INCR</code> + <code>EXPIRE</code> leaves permanent lockout keys (<code>PTTL = -1</code>) if the app crashes in between.</li>
  <li><strong><code>WATCH/MULTI/EXEC</code></strong> stops the race (<code>10/40</code>) but collapses under hot-key contention (<strong><code>277</code> attempts</strong>, <strong><code>p99 = 16.14 ms</code></strong>). <strong>Atomic Lua <code>EVALSHA</code></strong> delivers exact <code>10/40</code> in <strong>1 RTT, 0 retries, and <code>p99 = 1.14 ms</code></strong> — and checking before writing avoids AOF/replica write amplification on <code>429</code> floods.</li>
  <li>Production <strong>Cost-Weighted GCRA in Lua</strong> uses integer milliseconds, a single <code>SET key newTat PX ttlMs</code> command, and read-only rejection. Live <code>MEMORY USAGE</code> on Redis 8.2.2 confirmed <strong><code>48 B</code> (<code>int</code>)</strong> for GCRA (<strong>~0.7–0.9 GB</strong> RAM for 10M keys including hash-table overhead) vs <code>96 B</code> (<code>listpack</code>) for Token Bucket, <code>2,096 B</code> (<code>listpack</code>, <code>43.7×</code>) for 100-entry Sliding Log, and <strong><code>15,800 B</code> (<code>skiplist</code>, <code>329.2×</code>, ~158 GB for 10M keys)</strong> once Sliding Log crosses 128 entries.</li>
  <li>At <strong>100,000 QPS</strong>, raw <code>EVAL</code> wastes <code>120.54 MiB/s</code> (<code>~964 Mibps</code> / <code>~1.01 Gbps</code>) for a <code>1,200 B</code> script (and ~<code>147 MiB/s</code> for our <code>1,482 B</code> GCRA script); <strong><code>EVALSHA</code></strong> (<code>40 B</code> via <code>defineCommand</code>/<code>DefaultRedisScript</code>) cuts command payload by <strong><code>91.8%</code></strong> and auto-recovers from <code>NOSCRIPT</code>, while <strong>Redis Functions (<code>FCALL</code>, Redis 7+)</strong> persist in RDB/AOF and replicate to each shard&#39;s replicas (on Redis Cluster, deploy must load them onto every primary shard and any newly added shard before it receives keys).</li>
  <li>Never trust per-server <code>Date.now()</code> in production (one +2.5 s fast pod poisoned accurate and slow pods alike, cutting allowed traffic from <code>6/8</code> to <code>4/8</code> with bogus 4 s waits). Read <strong><code>redis.call(&#39;TIME&#39;)</code></strong> inside Lua (shared per active master), keep an optional test-only clock hook, and treat the <strong>future-TAT clamp + write-back self-healing</strong> as mandatory — protecting against both failover/resharding clock differences and <code>-60 s</code> backward NTP steps (capping damage to 1 s instead of a 61 s lockout).</li>
  <li>Next step: scale GateGuard across multiple Redis nodes/regions and decide <strong>fail-open vs fail-closed</strong> when Redis goes down in <a href="/courses/system-design/learn?lessonSlug=sysd-5-3-phan-tan">Lesson 5.3 — Multi-node and multi-region limits</a>.</li>
</ul>

<a class="link-card" href="https://redis.io/docs/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Redis Official Documentation (Scripting, Functions, TIME &amp; Memory)</span><span class="lc-sub">Authoritative reference for EVAL/EVALSHA, Redis Functions (FCALL), effects replication, TIME, and MEMORY USAGE.</span></span>
</a>
<a class="link-card" href="https://aws.amazon.com/builders-library/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Amazon Builders&#39; Library</span><span class="lc-sub">Production engineering guidance on fairness, retry storms, timeouts, and keeping distributed systems predictable under load.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/table-of-contents/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Site Reliability Engineering (Google SRE Book)</span><span class="lc-sub">Deep chapters on tail latency, handling overload, and protecting shared infrastructure from head-of-line blocking.</span></span>
</a>
<a class="link-card" href="https://github.com/donnemartin/system-design-primer" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">The System Design Primer (GitHub)</span><span class="lc-sub">Open reference on back-of-the-envelope bandwidth math, caching, and concurrency trade-offs at scale.</span></span>
</a>
<a class="link-card" href="https://stripe.com/blog/rate-limiters" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Stripe Engineering — Scaling your API with rate limiters (2017)</span><span class="lc-sub">Real-world production case study on Redis-backed token bucket rate limiters, concurrent-request limiters, load shedding, dark launching, and failing open.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Node.js Official API Documentation</span><span class="lc-sub">Reference for <code>node:perf_hooks</code> and <code>Buffer.byteLength</code> used to benchmark Redis Lua execution on your machine.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 5 · Bài 5.2 · Case study: rate limiter phân tán</span>
<h2>Làm giới hạn nguyên tử trong Redis bằng script Lua và một chiếc đồng hồ chung</h2>
<p class="lead">Chọn được thuật toán GCRA ở <a href="/courses/system-design/learn?lessonSlug=sysd-5-1-thuat-toan">Bài 5.1</a> mới giải quyết được bài toán bộ nhớ và độ mượt xung — nếu bạn đưa công thức đó lên máy chủ Redis dùng chung bằng hai lệnh rời <code>GET → kiểm tra → SET</code>, hệ thống vẫn để lọt <strong>gấp 4 lần hạn mức</strong> dưới 40 request đồng thời, còn tách <code>INCR</code> khỏi <code>EXPIRE</code> thì sinh ra khoá chặn vĩnh viễn khi app sập giữa chừng. Trong bài này, bạn sẽ tái hiện tận mắt cuộc đua đọc-sửa-ghi (read-modify-write race) và lỗi khoá mất TTL trên <strong>Redis 8.2.2 chạy thật</strong>, đo đối đầu <strong><code>GET→SET</code> ngây thơ</strong> vs <strong><code>WATCH/MULTI/EXEC</code></strong> vs <strong>Lua <code>EVALSHA</code></strong> vs <strong>Redis Functions (<code>FCALL</code>)</strong>, đo <code>MEMORY USAGE</code> thật cho GCRA/Token Bucket/Sliding Log, và chứng minh vì sao rate limiter phân tán bắt buộc phải lấy đồng hồ từ <strong><code>redis.call(&#39;TIME&#39;)</code></strong> kèm <strong>kẹp <code>TAT</code> tương lai tự chữa lành</strong> (không cho <code>TAT</code> vượt quá <code>now + burst</code>) thay vì tin vào <code>Date.now()</code> của từng app server.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/redis/learn?lessonSlug=rd-7-3-lua">Redis — 7.3 Lua: chuyển logic vào bên trong máy chủ</a> (cú pháp <code>EVAL</code>, <code>KEYS</code>/<code>ARGV</code> đánh chỉ số từ 1, 5 luật chuyển kiểu Lua↔Redis, <code>redis.call</code> vs <code>pcall</code>, <code>SCRIPT LOAD</code>/<code>EVALSHA</code> và <code>busy-reply-threshold</code>), <a href="/courses/redis/learn?lessonSlug=rd-3-5-gioi-han-tan-suat">Redis — 3.5 Giới hạn tần suất, bốn cách</a> (các mẫu lệnh cơ bản trên Redis), và <a href="/courses/api-design/learn?lessonSlug=api-12-5-chia-se">API &amp; System Design — 12.4 Hai instance, một sự thật</a> (script Lua xô token ngắn cho chức năng đặt phòng LabFlow). Bài này không giảng lại cú pháp Lua cơ bản: ta đi thẳng vào <strong>đo thật lỗi tranh chấp đồng thời</strong>, thiết kế <strong>script Cost-Weighted GCRA chuẩn production bằng Lua và Redis Functions</strong>, tính toán <strong>băng thông/failover ở 100.000 QPS</strong>, và giải quyết triệt để bài toán <strong>lệch đồng hồ và nhảy lùi NTP</strong>.</p></div>

<p>Bài này xây dựng phần lõi nguyên tử trên từng shard Redis cho dịch vụ <strong>GateGuard</strong> (bảo vệ <strong>LabFlow AI</strong> và <strong>LinkScale</strong> với mục tiêu 10 triệu khoá, đỉnh 100.000 req/s, độ trễ <code>p99 &lt; 2 ms</code>). Cách mở rộng sang nhiều nút/nhiều vùng và quyết định mở cửa hay đóng cửa khi Redis sập (fail-open vs fail-closed) sẽ học tiếp ở <a href="/courses/system-design/learn?lessonSlug=sysd-5-3-phan-tan">Bài 5.3</a>, còn vị trí đặt bộ chặn ở biên/gateway/app ở <a href="/courses/system-design/learn?lessonSlug=sysd-5-4-dat-dau">Bài 5.4</a>.</p>

<h3>1. Vì sao Redis đơn luồng vẫn để lọt gấp 4 lần tải khi đọc-rồi-ghi</h3>

<p>Nhiều bạn mới làm backend có một niềm tin rất dễ chết người: <em>"Redis chạy đơn luồng (single-threaded), nên mọi thứ lưu trong Redis đều tự động an toàn trước tranh chấp."</em> Niềm tin này chỉ đúng một nửa. Redis chỉ bảo đảm <strong>từng câu lệnh đơn lẻ</strong> chạy nguyên tử (atomic — không bị chen ngang) — Redis <strong>không hề hứa</strong> rằng không có client nào chen vào khoảng trống <em>giữa</em> lệnh <code>GET</code> và lệnh <code>SET</code> của bạn (hay giữa <code>INCR</code> và <code>EXPIRE</code>).</p>

<p><strong>Liên tưởng đời thường:</strong> Tưởng tượng một quầy bán vé rạp chiếu phim chỉ có <strong>đúng một nhân viên</strong> (Redis đơn luồng) và còn <strong>10 ghế cuối cùng</strong>. Bốn mươi khách cùng ùa tới quầy. Thay vì bảo nhân viên <em>"kiểm tra rồi giữ ghế luôn trong một hơi"</em>, mỗi khách lại hỏi <em>"Đã bán mấy ghế rồi?"</em> (<code>GET</code>), xong quay lưng ra sảnh lôi điện thoại tính toán (vòng lặp sự kiện Node.js + độ trễ mạng TCP), rồi mới quay lại bảo <em>"Ghi sổ thành 1 nhé!"</em> (<code>SET</code>). Vì nhân viên kịp trả lời <em>"0 ghế"</em> cho cả 40 người trước khi người đầu tiên quay lại ghi sổ, cả 40 người đều đinh ninh mình mua được ghế số 1 — sổ sách của nhân viên cuối cùng vẫn chỉ ghi <strong><code>1</code></strong> trong khi <strong>40 người</strong> đã lọt vào phòng chiếu 10 chỗ!</p>

<p>Nhìn đường đi xen kẽ (interleaving) qua các kết nối TCP khi 40 request Node.js cùng làm đọc-sửa-ghi (read-modify-write) ở ngoài Redis:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1 · 40 GET song song</span><span class="lz-t">Cùng đọc ra giá trị cũ <code>0</code></span><span class="lz-d">40 kết nối gửi <code>GET rl:race:{u_42}</code> trong cùng một mili-giây. Redis xử lý lần lượt từng lệnh trong vài micro-giây — cả 40 đều nhận về <code>nil</code> (0).</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2 · Kiểm tra ở App</span><span class="lz-t">Mọi handler đều thấy <code>0 &lt; 10</code></span><span class="lz-d">Trong tiến trình Node.js (hoặc rải rác trên nhiều container Express/Spring), cả 40 lời gọi đều kết luận người dùng chưa vượt <code>LIMIT = 10</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3 · Ghi đè bằng SET</span><span class="lz-t">40 lần mất cập nhật cùng ghi <code>1</code></span><span class="lz-d">Vì cả 40 client đều vừa đọc ra <code>0</code> ở Bước 1, mỗi client tự tính trong RAM thành <code>0 + 1 = 1</code> rồi gửi <code>SET key 1 PX 60000</code>. Bốn mươi lần ghi cùng một giá trị <code>1</code> đè lên nhau và đều trả <code>200 OK</code> (<strong>lọt gấp 4,00× hạn mức</strong>), nên bộ đếm trong Redis cuối cùng kẹt ở <strong><code>1</code></strong> thay vì <code>40</code>!</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4 · Khối nguyên tử</span><span class="lz-t">Đưa cả 3 bước vào 1 script Lua</span><span class="lz-d">Bên trong Lua, Redis chạy đọc → so sánh → ghi → đặt TTL liền một mạch không nhường cho kết nối nào khác: qua đúng <strong>10/40</strong> chỉ trong <strong>1 vòng mạng (1 RTT)</strong>.</span></div>
</div>

<p>Cái bẫy kinh điển thứ hai nằm ở cặp lệnh <strong><code>INCR</code> rồi gọi riêng <code>EXPIRE</code></strong> (đã cảnh báo ở <a href="/courses/system-design/learn?lessonSlug=sysd-5-1-thuat-toan">Bài 5.1</a>): bản thân <code>INCR</code> là nguyên tử nên số đếm không bị nhảy sai — <strong>nhưng</strong> nếu container Node.js bị hệ điều hành giết (hết RAM <code>Exited 137</code>, restart lúc deploy) hoặc kết nối TCP rớt đúng khoảnh khắc sau khi <code>INCR</code> trả về <code>1</code> và trước khi <code>EXPIRE</code> kịp tới Redis, khoá đó sẽ tồn tại với <strong><code>PTTL = -1</code> (không có hạn hết hạn — sống vĩnh viễn)</strong>! Tới khi bộ đếm chạm <code>LIMIT</code>, người dùng hợp lệ bị <strong>khoá tài khoản vĩnh viễn</strong> cho tới khi có kỹ sư vào gõ <code>DEL</code> bằng tay.</p>

<p>Hãy đo toàn bộ chuyện này trên một <strong>máy chủ Redis 8.2.2 thật</strong>. Demo 1 (<code>chay/sysd-5-2-redis-lua/01-race-va-so-sanh-4-co-che.mjs</code>) trước tiên ước lượng băng thông mạng ở đỉnh <strong>100.000 QPS</strong> của GateGuard, sau đó bắn <strong>40 kết nối TCP đồng thời</strong> vào cùng một khoá giới hạn <code>LIMIT = 10</code> để đối đầu <strong><code>GET→SET</code> ngây thơ</strong>, <strong>Khoá lạc quan — Optimistic Locking (<code>WATCH/MULTI/EXEC</code></strong>, xem thêm <a href="/courses/redis/learn?lessonSlug=rd-7-2-watch">Redis 7.2</a>), và <strong>Lua nguyên tử (<code>EVALSHA</code>)</strong>, rồi tái hiện và tự chữa lành lỗi khoá mồ côi <code>PTTL = -1</code>:</p>

<pre><code class="language-lua"><span class="tok-comment">-- chay/sysd-5-2-redis-lua/01-race-va-so-sanh-4-co-che.mjs (Fixed Window Lua nguyên tử + tự chữa lành TTL)</span>
local key = KEYS[1]
local limit = tonumber(ARGV[1])
local windowMs = tonumber(ARGV[2])

local current = tonumber(redis.call(&#39;GET&#39;, key)) or 0
local ttl = redis.call(&#39;PTTL&#39;, key)

if current &gt;= limit then
  if ttl == -1 then
    redis.call(&#39;PEXPIRE&#39;, key, windowMs)
    ttl = windowMs
  end
  return {0, current, ttl} <span class="tok-comment">-- từ chối không ghi thừa vào AOF/replica!</span>
end

local nextVal = redis.call(&#39;INCR&#39;, key)
if nextVal == 1 or ttl == -1 then
  redis.call(&#39;PEXPIRE&#39;, key, windowMs)
  ttl = windowMs
end
return {1, nextVal, ttl}</code></pre>

<div class="out">=== PHAN A: UOC LUONG BANG THONG MANG &amp; RTT (GATEGUARD) ===
Gia dinh: Dinh 100,000 QPS | Script Lua 1200 B | SHA1 40 B | Khung lenh ~64 B
- 2-RTT (GET roi SET):     200,000 lenh/s | 2 vong mang/req | BI RACE CONDITION
- Raw EVAL (gui than):     100,000 lenh/s | 1 vong mang/req | 120.54 MiB/s (964 Mibps)
- EVALSHA (gui SHA1):      100,000 lenh/s | 1 vong mang/req | 9.92 MiB/s (79 Mibps)
=&gt; Tiet kiem bang thong tai lenh: 91.8% (110.63 MiB/s) so voi EVAL tran.

=== PHAN B: DO RACE CONDITION TREN REDIS THAT (40 REQ DONG THOI, HAN MUC = 10) ===
Co che                 | Cho qua | Chan 429 | Gia tri luu | Tong luot thu | Tong tg(ms) | p99(ms)
--------------------------------------------------------------------------------------------------
1. Naive GET -&gt; SET    |      40 |        0 |           1 |            40 |        1.60 |    1.31 (VUOT 4.00x!)
2. WATCH/MULTI/EXEC    |      10 |       30 |          10 |           277 |       16.37 |   16.14
3. Lua EVALSHA (1 RTT) |      10 |       30 |          10 |            40 |        1.64 |    1.14

=== PHAN C: BAY INCR ROI EXPIRE TACH ROI (KHOA VINH VIEN) ===
- Sau INCR roi app sap truoc EXPIRE: count=1, PTTL=-1 ms (-1 = SONG VINH VIEN!)
- Lua tu chua lanh (if ttl == -1):   allowed=1, count=2, PTTL=60000 ms (da dat lai TTL)
- Khoa moi tao bang Lua nguyen tu:   allowed=1, count=1, PTTL=60000 ms</div>

<p>Kết quả một lần chạy thật trên máy soạn (macOS arm64, Node 26.8.1, Redis 8.2.2 qua <code>127.0.0.1</code> — thời gian và số lần xung đột cụ thể sẽ khác đôi chút theo máy và từng lần chạy). Hãy đọc kỹ ba sự thật hiện ra ngay trên bảng đo:</p>

<ol>
  <li><strong><code>GET → SET</code> ngây thơ sập hoàn toàn (<code>40/40</code> lọt qua = vượt <code>4,00×</code>, giá trị lưu = <code>1</code>):</strong> Trên route xác thực OTP hay phát mã giảm giá, chỉ cần 40 request HTTP/2 bắn đồng thời trong một mili-giây: mỗi client đọc <code>0</code>, tự tính <code>0 + 1 = 1</code> rồi cùng <code>SET 1</code> đè lên nhau — toàn bộ 40 lượt đi lọt mà sổ Redis còn báo người dùng mới gọi đúng <em>1</em> lần! (Nếu muốn hiểu sâu hơn về race condition ở mức CPU/tiến trình, xem thêm <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-5-1-race">OS for Developers 5.1</a> và <a href="/courses/nodejs/learn?lessonSlug=nodejs-12-4-nguyen-tu-rate-limit-lock">Node.js 12.4</a>.)</li>
  <li><strong><code>WATCH/MULTI/EXEC</code> đúng về số lượng (<code>10/40</code>) nhưng nổ bão thử lại — retry amplification (<code>277</code> lượt thử, <code>p99 = 16,14 ms</code>):</strong> Khoá lạc quan huỷ giao dịch <code>EXEC</code> mỗi khi có <em>bất kỳ</em> kết nối nào khác sửa khoá đang theo dõi giữa <code>WATCH</code> và <code>EXEC</code>. Khi 40 request cùng đập vào một khoá nóng (hot key), 39 kết nối va chạm và phải chạy lại vòng lặp liên tục — đốt <strong>gần gấp 7 lần số lệnh Redis</strong> (<code>277</code> so với <code>40</code>) và làm độ trễ đuôi p99 chậm <strong>gấp ~14 lần</strong> so với Lua (<code>16,14 ms</code> so với <code>1,14 ms</code>, vỡ ngay SLO <code>p99 &lt; 2 ms</code> của GateGuard ngay trên loopback!).</li>
  <li><strong>Lua <code>EVALSHA</code> nguyên tử thắng tuyệt đối trong 1 RTT (<code>10/40</code>, <code>0</code> lần thử lại, <code>p99 = 1,14 ms</code>, giá trị lưu = <code>10</code>):</strong> Nhờ kiểm tra <code>if current &gt;= limit</code> <em>trước</em> khi gọi <code>INCR</code>, cả 30 lượt bị từ chối trả <code>429</code> mà <strong>không hề ghi thêm lệnh nào xuống Redis</strong> — tránh làm phình nhật ký AOF và băng thông nhân bản sang replica khi bị bot tấn công! Đồng thời, nhánh <code>if nextVal == 1 or ttl == -1</code> tự động chữa lành mọi khoá mất TTL do code cũ để lại.</li>
</ol>

<table>
  <thead>
    <tr>
      <th>Cơ chế</th>
      <th>Số vòng mạng (RTT)</th>
      <th>Đúng khi tranh chấp?</th>
      <th>Số lần thử lại (tải 40×)</th>
      <th>Nguy cơ khoá mất TTL?</th>
      <th>Kết luận production</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong><code>GET → SET</code> ngây thơ</strong></td>
      <td>2 RTT</td>
      <td><strong>Không</strong> (lọt <code>40/40</code> = <code>4×</code>)</td>
      <td>0</td>
      <td>Không (nếu <code>SET PX</code>)</td>
      <td>Tuyệt đối không dùng cho giới hạn dùng chung</td>
    </tr>
    <tr>
      <td><strong><code>INCR</code> + <code>EXPIRE</code> rời</strong></td>
      <td>2 RTT (hoặc pipeline)</td>
      <td>Số đếm đúng, TTL hỏng</td>
      <td>0</td>
      <td><strong>Có</strong> (<code>PTTL = -1</code> vĩnh viễn)</td>
      <td>Nguy hiểm trừ khi bọc trong <code>MULTI/EXEC</code> hoặc Lua</td>
    </tr>
    <tr>
      <td><strong><code>WATCH / MULTI / EXEC</code></strong></td>
      <td>3+ RTT × số lần thử</td>
      <td>Đúng (<code>10/40</code>)</td>
      <td><strong>237 lượt thừa</strong> (tổng <code>277</code>)</td>
      <td>Không</td>
      <td>Vỡ p99 trên khoá nóng do bão thử lại</td>
    </tr>
    <tr>
      <td><strong>Lua <code>EVALSHA</code> / <code>FCALL</code></strong></td>
      <td><strong>1 RTT</strong></td>
      <td><strong>Đúng (<code>10/40</code>)</strong></td>
      <td><strong>0</strong> (tổng <code>40</code>)</td>
      <td><strong>Không</strong> (tự chữa lành)</td>
      <td><strong>Chuẩn production cho rate limiter Redis</strong></td>
    </tr>
  </tbody>
</table>

<div class="note-ct"><p><strong>Liên hệ thực tế (<code>cuongthai.com</code>):</strong> Trên <code>cuongthai.com</code>, tính năng hỏi đáp AI được bảo vệ bởi các hạn mức câu/phút, câu/ngày và câu/ngày theo IP (đếm câu hỏi người dùng chứ không đếm vòng lặp gọi tool bên trong), chạy trên Redis cùng một <strong>VPS 6 GB RAM</strong>. Nếu các phép kiểm này tách thành <code>GET</code> rồi <code>SET</code> rời nhau, người dùng mở nhiều tab song song hoặc gửi nhiều request cùng mili-giây có thể lách qua trần câu/phút và đốt thêm tiền gọi LLM. Bọc phép kiểm + tăng bộ đếm + đặt TTL vào đúng một script Lua nhỏ khép kín lỗ hổng này chỉ trong 1 vòng loopback mà không tạo gánh nặng cho VPS dùng chung.</p></div>

<h3>2. Script Lua Cost-Weighted GCRA chuẩn production: toán nguyên, TTL 1 lệnh và đo <code>MEMORY USAGE</code> thật</h3>

<p>Ở <a href="/courses/system-design/learn?lessonSlug=sysd-5-1-thuat-toan">Bài 5.1</a>, GateGuard đã chốt <strong>Cost-Weighted GCRA</strong> làm thuật toán mặc định (chỉ 1 số nguyên <code>TAT</code> cho mỗi khoá, hỗ trợ trọng số theo độ nặng endpoint như <code>GET /labs = 1</code>, <code>POST /export-pdf = 5</code>, <code>POST /ai/chat = 10</code>). Để đưa công thức đó thành một script Lua chạy thật ngoài production, bạn cần 5 quyết định kỹ thuật vượt ra ngoài cú pháp Lua cơ bản:</p>

<ol>
  <li><strong>Toán số nguyên theo mili-giây (không bị mất phần lẻ):</strong> Nhớ luật chuyển kiểu từ <a href="/courses/redis/learn?lessonSlug=rd-7-3-lua">Redis 7.3</a>: Redis cắt cụt số thực Lua khi trả về client (<code>3,7 → 3</code>), còn số thực dấu phẩy động (floating-point) lại dễ sai số khi cộng dồn giây lẻ. Làm toàn bộ phép tính bằng số nguyên mili-giây (<code>emissionMs</code>, <code>burstUnits</code>, <code>nowMs</code>, <code>tat</code>, <code>waitMs</code>) giúp kết quả trả về <code>{allowed, remaining, waitMs, retryAfterSec, tatMs, nowMs}</code> là mảng số nguyên sạch 100%.</li>
  <li><strong>Ghi giá trị + đặt hạn sống tương đối trong 1 lệnh duy nhất (<code>SET key val PX ttlMs</code>):</strong> Thay vì gọi <code>SET</code> rồi gọi thêm <code>PEXPIREAT</code> (tốn 2 lệnh Redis nội bộ, lại lệ thuộc mốc đồng hồ tuyệt đối khi test bằng mốc thời gian giả), ta tính <code>ttlMs = math.max(1, newTat - nowMs)</code> và chạy đúng 1 lệnh <code>redis.call(&#39;SET&#39;, key, tostring(newTat), &#39;PX&#39;, ttlMs)</code>. Redis lưu chuỗi số nguyên 13 chữ số này bằng mã hoá <strong><code>int</code></strong> siêu gọn (đo ngay bên dưới!) và tự xoá khoá đúng lúc hạn mức của người dùng phục hồi hoàn toàn — bởi <code>ttlMs = newTat - nowMs</code> chính là khoảng thời gian cần chờ để xô ảo hồi đầy. Ví dụ ngay ở dòng đầu bảng Demo 2 bên dưới (<code>T = 1000 ms</code>): tại <code>t = 0</code> với <code>cost = 1</code>, <code>newTat = 1000</code> nên <code>PTTL = 1000 - 0 = 1000 ms</code> — nếu người dùng nghỉ trọn 1.000 ms, 1 đơn vị vừa tiêu đã hồi đủ 100% và Redis tự xoá khoá cho gọn RAM.</li>
  <li><strong>Không ghi xuống Redis khi trả <code>429</code> (read-only on reject):</strong> Khi <code>nowMs &lt; allowAt</code>, script chỉ đọc bằng <code>GET</code> rồi trả kết quả ngay mà không gọi <code>SET</code> (ngoại trừ trường hợp hiếm cần tự chữa lành sau cú nhảy lùi đồng hồ ở §4). Vì Redis chỉ ghi các lệnh <em>làm thay đổi dữ liệu</em> vào nhật ký đĩa AOF (Append-Only File) và luồng nhân bản sang replica, một đợt bot xả 50.000 req/s bị chặn chỉ chạy đọc thuần — phát sinh <strong>0 lệnh ghi</strong> xuống AOF hay replica.</li>
  <li><strong>Cửa cắm đồng hồ dành riêng cho kiểm thử (injectable clock hook):</strong> Ở production, app luôn truyền <code>ARGV[4] = 0</code> để script đọc trực tiếp <code>redis.call(&#39;TIME&#39;)</code>. Khi chạy unit test tự động (hoặc phát lại kịch bản), truyền <code>nowOverride &gt; 0</code> giúp mọi ca biên tái hiện chuẩn từng mili-giây mà không cần <code>sleep()</code>.</li>
  <li><strong>Đặt tên khoá có hash tag (<code>rl:gcra:{u_42}</code>):</strong> Bọc mã thực thể trong <code>{...}</code> bảo đảm định tuyến nhất quán trên 16.384 ô băm (slot) của Redis Cluster (<a href="/courses/redis/learn?lessonSlug=rd-11-4-cluster">Redis 11.4</a>) nếu sau này cần thêm khoá phụ cho cùng người dùng.</li>
</ol>

<p>Demo 2 (<code>chay/sysd-5-2-redis-lua/02-gcra-lua-evalsha-va-functions.mjs</code>) chạy chính script này trên Redis 8.2.2 thật — kiểm chứng <code>redis.call(&#39;TIME&#39;) + SET PX</code>, truy vết các endpoint có trọng số khác nhau, và thực hiện lời hứa từ Bài 5.1 là đo trực tiếp <strong><code>MEMORY USAGE</code></strong> và <strong><code>OBJECT ENCODING</code></strong> trên Redis thật:</p>

<pre><code class="language-lua"><span class="tok-comment">-- chay/sysd-5-2-redis-lua/02-gcra-lua-evalsha-va-functions.mjs (Cost-Weighted GCRA chuẩn production)</span>
local key = KEYS[1]
local emissionMs = tonumber(ARGV[1])
local burstUnits = tonumber(ARGV[2])
local cost = tonumber(ARGV[3])
local nowOverride = tonumber(ARGV[4])

local nowMs
if nowOverride and nowOverride &gt; 0 then
  nowMs = nowOverride
else
  local t = redis.call(&#39;TIME&#39;)
  nowMs = tonumber(t[1]) * 1000 + math.floor(tonumber(t[2]) / 1000)
end

local maxDelay = burstUnits * emissionMs
local increment = cost * emissionMs

local tat = tonumber(redis.call(&#39;GET&#39;, key)) or 0
local clamped = 0
if tat &gt; nowMs + maxDelay then
  tat = nowMs + maxDelay
  clamped = 1
end

local base = tat
if nowMs &gt; base then base = nowMs end
local newTat = base + increment
local allowAt = newTat - maxDelay

if nowMs &lt; allowAt then
  if clamped == 1 then
    redis.call(&#39;SET&#39;, key, tostring(tat), &#39;PX&#39;, math.max(1, maxDelay))
  end
  local waitMs = allowAt - nowMs
  local retryAfterSec = math.ceil(waitMs / 1000)
  local remaining = math.max(0, math.floor((nowMs + maxDelay - base) / emissionMs))
  return {0, remaining, waitMs, retryAfterSec, tat, nowMs}
end

local ttlMs = math.max(1, newTat - nowMs)
redis.call(&#39;SET&#39;, key, tostring(newTat), &#39;PX&#39;, ttlMs)
local remaining = math.max(0, math.floor((nowMs + maxDelay - newTat) / emissionMs))
return {1, remaining, 0, 0, newTat, nowMs}</code></pre>

<div class="out">=== PHAN A: COST-WEIGHTED GCRA LUA CHAY THAT TREN REDIS 8.2.2 ===
Tham so: T = 1000 ms | Burst B = 15 don vi | Kich thuoc script = 1482 B
- Kiem chung redis.call(&#39;TIME&#39;) + SET PX: allowed=1, remaining=14, tat=1796559450917, redisNowMs=1796559449917, PTTL=999 ms

t(ms) | Endpoint         | Cost | Status | Con | wait(ms) | Retry-After(s) | PTTL(ms)
----------------------------------------------------------------------------------------
    0 | GET /labs        |    1 | 200 OK |  14 |        - |              - |     1000
  200 | POST /export-pdf |    5 | 200 OK |   9 |        - |              - |     5800
  500 | POST /ai/chat    |   10 | 429 NO |   9 |   500 ms |              1 |     5800
 1200 | GET /labs        |    1 | 200 OK |   9 |        - |              - |     5800
 2100 | POST /ai/chat    |   10 | 200 OK |   0 |        - |              - |    14900
 2300 | GET /labs        |    1 | 429 NO |   0 |   700 ms |              1 |    14900

=== PHAN B: DO MEMORY USAGE &amp; OBJECT ENCODING THAT TREN REDIS 8.2.2 ===
Cau truc                     | Encoding  | MEMORY USAGE (B) | Ty le so voi GCRA
--------------------------------------------------------------------------------
GCRA (1 TAT)                 | int       |               48 |              1.0x
Token Bucket (Hash 2 truong) | listpack  |               96 |              2.0x
Sliding Log (ZSET 100 muc)   | listpack  |             2096 |             43.7x
Sliding Log (ZSET 150 muc)   | skiplist  |            15800 |            329.2x</div>

<p>Hãy nhìn bảng đo thật ở Phần B trên <strong>Redis 8.2.2</strong> — con số này xác thực chính xác dự báo về bước nhảy mã hoá bộ nhớ ở <a href="/courses/system-design/learn?lessonSlug=sysd-5-1-thuat-toan">Bài 5.1</a> (<a href="/courses/redis/learn?lessonSlug=rd-5-2-ma-hoa-bo-nho">Redis 5.2</a>):</p>

<ul>
  <li><strong>GCRA (mã hoá <code>int</code>) chỉ tốn đúng <code>48 B</code></strong> cho giá trị và cấu trúc đối tượng khoá (Redis nhét thẳng số nguyên 64-bit vào trường con trỏ của <code>redisObject</code> mà không cần cấp phát thêm chuỗi SDS — lưu ý <code>MEMORY USAGE</code> chưa tính phần khung bảng băm tổng khoảng 24–40 B/khoá).</li>
  <li><strong>Token Bucket Hash (mã hoá <code>listpack</code>) tốn <code>96 B</code> (gấp <code>2,0×</code> GCRA)</strong> để lưu hai trường <code>tokens</code> và <code>last_ts</code>.</li>
  <li><strong>Sliding Window Log ZSET lao dốc ngay khi vượt 128 phần tử:</strong> ở <code>100</code> mục (dưới ngưỡng mặc định <code>zset-max-listpack-entries = 128</code>), dạng nén <code>listpack</code> tốn <strong><code>2.096 B</code> (<code>43,7×</code> GCRA)</strong>. Chỉ cần thêm 50 mục lên <code>150</code>, Redis buộc phải nâng ZSET sang cấu trúc <strong><code>skiplist</code></strong> — RAM bật vọt lên <strong><code>15.800 B</code> (<code>329,2×</code> GCRA)</strong>! (Số byte của <code>skiplist</code> dao động nhẹ mỗi lần tạo vì chiều cao tầng tháp skiplist được chọn ngẫu nhiên.)</li>
</ul>

<p><strong>Ước lượng RAM cho mục tiêu 10 triệu khoá của GateGuard (dùng đúng số thực đo):</strong> Với GCRA, <code>10.000.000 × (48 B + ~24–40 B phần khung bảng băm) = 720–880 MB</code> (<strong>~0,7–0,9 GB</strong>) — nằm gọn trên một shard Redis nhỏ mà vẫn dư nhiều bộ nhớ (Token Bucket ở mức <code>96 B + ~24–40 B</code> cần <strong>~1,2–1,4 GB</strong>). Trái lại, Sliding Window Log 150 mục (<code>15.800 B × 10.000.000</code>) phình lên tới <strong>~158 GB</strong> RAM (ngay cả 100 mục dạng <code>listpack</code> với <code>2.096 B</code> cũng ngốn <strong>~21 GB</strong>) — biến tập khoá dưới 1 GB thành cụm bộ nhớ khổng lồ.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — viết vòng lặp <code>O(N)</code> hoặc gọi <code>KEYS</code>/<code>SMEMBERS</code> bên trong script Lua làm đông cứng cả shard Redis (Head-of-Line Blocking — chặn đầu hàng).</strong> Vì Lua chạy nguyên tử trên đúng một luồng lệnh duy nhất của Redis, <em>không một request nào khác</em> của bất kỳ người dùng nào trên shard đó được phục vụ cho tới khi script chạy xong. Thử tính nhanh: một script GCRA <code>O(1)</code> chỉ tốn ~<code>0,01 ms</code> CPU ⇒ một shard xử lý tới ~<code>100.000 ops/s</code>. Nếu ai đó thêm vòng lặp Lua quét tập 50.000 phần tử mất <strong><code>20 ms</code></strong>, năng lực shard rớt thẳng xuống <code>1.000 ms / 20 ms = 50 ops/s</code> và phá nát SLO <code>p99 &lt; 2 ms</code> của toàn hệ thống. Tệ hơn: một khi script chạy lỗi đã kịp thực hiện dù chỉ 1 lệnh ghi, <code>SCRIPT KILL</code> sẽ bị từ chối (vì Redis không có rollback), chỉ còn nước <code>SHUTDOWN NOSAVE</code>. Mọi script Lua cho rate limiter bắt buộc phải là <strong><code>O(1)</code></strong>, chỉ gồm 2–4 lệnh nhanh và tuyệt đối không có vòng lặp không chặn trên.</p></div>

<h3>3. Vận hành Lua ở 100.000 QPS: <code>EVAL</code>, <code>EVALSHA</code> và Redis Functions (<code>FCALL</code>)</h3>

<p>Viết đúng logic Lua mới là một nửa thiết kế hệ thống. Nửa còn lại là <strong>cách 50 app server gửi và giữ script đó sống sót qua các lần restart hay failover Redis ở tải 100.000 QPS</strong>. Nhìn chồng 4 tầng thực thi từ ứng dụng xuống máy chủ Redis:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Tầng 1 · SDK ứng dụng</span><span class="lz-v"><code>defineCommand()</code> của <code>ioredis</code> (Node.js) hay <code>DefaultRedisScript</code> (Spring Boot) tính sẵn mã băm SHA1 40 byte và tự động xử lý thử lại khi gặp lỗi <code>NOSCRIPT</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 2 · Gói tin mạng</span><span class="lz-v">Gọi <code>EVAL</code> trần gửi cả thân script mỗi lượt: script <code>1.200 B</code> (Demo 1) ngốn ~<code>120,5 MiB/s</code> ở 100k QPS, còn script GCRA <code>1.482 B</code> ngốn ~<code>147 MiB/s</code> (kèm ~64 B khung lệnh); <code>EVALSHA</code> chỉ gửi <code>40 B</code> (~<code>9,9 MiB/s</code>); <code>FCALL</code> (Redis Functions) chỉ gửi tên hàm (<code>10 B</code>).</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 3 · Kho lưu script</span><span class="lz-v"><code>EVALSHA</code> nằm trong <em>kho nhớ tạm trong RAM</em> (mất sạch khi restart, failover hay <code>SCRIPT FLUSH</code>); <strong>Redis Functions (từ Redis 7+)</strong> là một phần trạng thái CSDL, lưu bền trong RDB/AOF và tự nhân bản sang các replica của cùng shard (trên Redis Cluster, deploy phải chạy <code>FUNCTION LOAD</code> lên mọi master và lên shard mới trước khi nhận khoá).</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 4 · Máy ảo Lua &amp; Replica</span><span class="lz-v">Redis chạy script nguyên tử trên luồng chính rồi chỉ gửi các lệnh ghi kết quả (<code>SET ... PX</code>) sang bản sao theo cơ chế <strong>nhân bản theo hiệu ứng (effects replication)</strong> mặc định từ Redis 5.0.</span></div>
</div>

<p>Phần C và Phần D của Demo 2 đo hiệu năng cả ba cách gọi qua <strong>2.000 lượt liên tiếp</strong> trên Redis 8.2.2 thật, sau đó bắn lệnh <strong><code>SCRIPT FLUSH SYNC</code></strong> (mô phỏng sự cố xoá sạch kho script hoặc failover sang một replica nguội) để xem cơ chế nào sống sót:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sysd-5-2-redis-lua/02-gcra-lua-evalsha-va-functions.mjs (defineCommand + Redis Functions)</span>
redis.defineCommand(&#39;gcraCheck&#39;, { numberOfKeys: 1, lua: GCRA_LUA });
await redis.call(&#39;FUNCTION&#39;, &#39;LOAD&#39;, &#39;REPLACE&#39;, GCRA_FUNCTION_LIB);

<span class="tok-comment">// 1. Raw EVALSHA sau SCRIPT FLUSH -&gt; báo lỗi NOSCRIPT</span>
<span class="tok-comment">// 2. ioredis defineCommand -&gt; bắt NOSCRIPT, tự nạp lại bằng EVAL</span>
<span class="tok-comment">// 3. Redis Function FCALL -&gt; sống khoẻ qua SCRIPT FLUSH không cần nạp lại</span>
const [okAuto] = await redis.gcraCheck(&#39;rl:flush:{u_1}&#39;, EMISSION_MS, BURST_UNITS, 1, 0);
const [okFn] = await redis.call(&#39;FCALL&#39;, &#39;gcra_check&#39;, 1, &#39;rl:flush:{u_2}&#39;, EMISSION_MS, BURST_UNITS, 1, 0);</code></pre>

<div class="out">=== PHAN C: BENCHMARK EVAL vs EVALSHA vs REDIS FUNCTIONS (2000 LUOT) ===
Phuong thuc                |  Gui/req |     Tong tg |     p50(ms) |     p99(ms) |    Toc do
----------------------------------------------------------------------------------------------
EVAL (gui nguyen script)   |   1482 B |    112.0 ms | p50=0.047 ms | p99=0.158 ms |   17,856 ops/s
EVALSHA (defineCommand)    |     40 B |     93.3 ms | p50=0.044 ms | p99=0.081 ms |   21,426 ops/s
FCALL (Redis Function)     |     10 B |     92.3 ms | p50=0.043 ms | p99=0.079 ms |   21,677 ops/s

=== PHAN D: KHI REDIS XOA KHO SCRIPT (SCRIPT FLUSH / FAILOVER) ===
- Raw EVALSHA sau SCRIPT FLUSH:          LOI -&gt; NOSCRIPT No matching script. Please use EVAL.
- ioredis defineCommand sau FLUSH:       OK (tu dong nap lai qua EVAL) -&gt; allowed=1
- Redis Function FCALL sau SCRIPT FLUSH: OK (KHONG bi anh huong boi SCRIPT FLUSH!) -&gt; allowed=1</div>

<p>Đo trong <strong>một lần đo duy nhất, nhiễu lớn</strong> (2.000 lượt tuần tự trên 1 kết nối qua loopback trên máy soạn macOS arm64, Node 26.8.1, Redis 8.2.2 — số liệu này chỉ phản ánh RTT + chi phí phân tích gói đơn luồng, không phải thông lượng tối đa đa kết nối của shard). Ở lần đo này, <code>EVALSHA</code> và <code>FCALL</code> ghi nhận p99 thấp hơn (<code>0,081 / 0,079 ms</code> so với <code>0,158 ms</code>) và nhanh hơn ~20%, <strong>nhưng không nên kết luận kiến trúc dựa trên chênh lệch ~0,08 ms nhiều nhiễu trên loopback</strong>. Lý do thực sự để chọn <code>EVALSHA</code> hay <code>FCALL</code> thay vì <code>EVAL</code> trần là <strong>băng thông mạng</strong> và <strong>hành vi <code>NOSCRIPT</code> khi failover</strong>: trên mạng VPC thật ở 100.000 QPS (Demo 1 Phần A), hạ tải lệnh từ <code>1.200 B</code> (<code>120,54 MiB/s</code>) — hoặc <code>1.482 B</code> (~<code>147 MiB/s</code>) — xuống <code>40 B</code> (<code>9,92 MiB/s</code>) hay <code>10 B</code> tiết kiệm <strong>hơn 110 MiB/s (~885 Mibps / ~928 Mbps)</strong> băng thông nội bộ mỗi giây.</p>

<table>
  <thead>
    <tr>
      <th>Tiêu chí</th>
      <th><code>EVAL</code> trần</th>
      <th><code>EVALSHA</code> (<code>defineCommand</code>)</th>
      <th>Redis Functions (<code>FCALL</code>, Redis 7+)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>Số byte gửi đi mỗi lượt</td>
      <td>Cả thân script (<code>1.482 B</code>)</td>
      <td>Mã băm SHA1 (<code>40 B</code>)</td>
      <td>Tên hàm (<code>10 B</code>)</td>
    </tr>
    <tr>
      <td>Sống sót qua <code>SCRIPT FLUSH</code> / restart?</td>
      <td>Có (vì lượt nào cũng gửi lại)</td>
      <td>Không — trả <code>NOSCRIPT</code> (SDK phải nạp lại)</td>
      <td><strong>Có</strong> — lưu bền trong RDB/AOF</td>
    </tr>
    <tr>
      <td>Tự nhân bản sang replica?</td>
      <td>Chỉ nhân bản lệnh ghi</td>
      <td>Chỉ nhân bản lệnh ghi (failover sang replica nguội nổ <code>NOSCRIPT</code>)</td>
      <td><strong>Chỉ trong cùng một shard</strong> — tự đồng bộ sang các replica của shard đó; trên Redis Cluster, <code>FUNCTION LOAD</code> không tự lan sang shard khác (phải nạp lên mọi master khi deploy, và nạp lên shard mới thêm vào trước khi nhận khoá)</td>
    </tr>
    <tr>
      <td>Quy trình deploy</td>
      <td>Theo code app</td>
      <td>Theo code app (không cần bước migration Redis)</td>
      <td>Cần bước nạp thư viện lên Redis (<code>FUNCTION LOAD REPLACE</code>)</td>
    </tr>
    <tr>
      <td>Phù hợp nhất khi</td>
      <td>Chỉ để thử tay trên <code>redis-cli</code></td>
      <td><strong>Mặc định cho đa số đội Node/Java</strong> (CI/CD gọn nhẹ nhất)</td>
      <td><strong>Đội nền tảng / nhiều dịch vụ đa ngôn ngữ</strong> dùng chung 1 cụm GateGuard</td>
    </tr>
  </tbody>
</table>

<p>Nếu bạn làm backend bằng Spring Boot (Java) song song với Node.js, Spring Data Redis cũng áp đúng khuôn <code>EVALSHA</code> + tự động nạp lại khi gặp <code>NOSCRIPT</code> qua lớp <code>DefaultRedisScript</code> (<em>đoạn này chỉ minh hoạ — không chạy trong bài vì cần Spring Data Redis; hành vi tương đương đã chạy thật ở Demo 2 phía trên bằng <code>ioredis</code></em>):</p>

<pre><code class="language-java"><span class="tok-comment">// Minh hoạ tương đương trên Spring Boot (không chạy trong bài; hành vi tương đương đã đo ở Demo 2)</span>
DefaultRedisScript&lt;List&gt; gcraScript = new DefaultRedisScript&lt;&gt;();
gcraScript.setLocation(new ClassPathResource(&quot;scripts/gcra.lua&quot;));
gcraScript.setResultType(List.class);

<span class="tok-comment">// StringRedisTemplate tự gửi EVALSHA và tự nạp lại nếu gặp NOSCRIPT</span>
List&lt;Long&gt; res = redisTemplate.execute(
    gcraScript,
    List.of(&quot;rl:gcra:{&quot; + userId + &quot;}&quot;),
    &quot;1000&quot;, &quot;15&quot;, String.valueOf(cost), &quot;0&quot; // 0 = dùng đồng hồ TIME của Redis
);</code></pre>

<h3>4. Đồng hồ lấy từ đâu? <code>Date.now()</code> của app, <code>TIME</code> của Redis và cú nhảy lùi NTP</h3>

<p>Kể cả khi script Lua đã nguyên tử 100%, vẫn còn một khe hở làm hỏng bộ giới hạn phân tán: <strong>các máy chủ không thống nhất với nhau bây giờ là mấy giờ</strong>. Giả sử GateGuard chạy sau load balancer trên 3 app server phi trạng thái (<code>App-A</code>, <code>App-B</code>, <code>App-C</code>). Đồng hồ vật lý trên mỗi máy luôn trôi nhẹ và được đồng bộ định kỳ bằng giao thức <strong>NTP</strong> (Network Time Protocol — xem <a href="/courses/log-tu-a-den-z/learn?lessonSlug=log-1-5-thoi-gian">Log từ A–Z 1.5</a>; lý thuyết sâu về đồng hồ vật lý và đồng hồ lai logic-vật lý HLC sẽ học kỹ ở khoá Distributed Systems (sắp có)). Chuyện gì xảy ra nếu mỗi máy tự gọi <code>Date.now()</code> rồi truyền vào <code>ARGV</code>?</p>

<p><strong>Liên tưởng đời thường:</strong> Ba bác bảo vệ đứng gác ở 3 cổng của cùng một hội trường, cả ba đều đóng dấu mốc giờ "lượt vào kế tiếp <code>TAT</code>" lên thẻ sinh viên. Đồng hồ đeo tay của bác B chạy <strong>nhanh hơn 2,5 giây</strong>, còn đồng hồ của bác C chạy <strong>chậm hơn 2,5 giây</strong>. Sinh viên vừa qua cổng B, bác B đóng dấu mốc giờ của tương lai (+2,5 giây). Một phần mười giây sau, sinh viên sang cổng C — bác C lấy giờ chậm của mình so với con dấu kia rồi quát: <em>"Còn thiếu 4 giây nữa mới tới lượt! Mời đứng ngoài!"</em></p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">t = 0 ms · App-A</span><span class="lz-t">Giờ chuẩn <code>0 ms</code> → <code>TAT = 1000</code></span><span class="lz-d">Người dùng gửi request #1 (xung <code>B = 3</code>). Đồng hồ App-A đúng giờ; trả <code>200 OK</code>.</span></div>
  <div class="lz-step"><span class="lz-k">t = 100 ms · App-B</span><span class="lz-t">Giờ nhanh <code>+2500 ms</code> đầu độc <code>TAT</code></span><span class="lz-d">App-B gửi <code>now = 2600</code>. GCRA tính <code>base = max(1000, 2600) = 2600</code> rồi đẩy vọt <code>TAT</code> lên tận <strong><code>3600</code></strong>!</span></div>
  <div class="lz-step"><span class="lz-k">t = 200 ms · App-C</span><span class="lz-t">Giờ chậm <code>-2500 ms</code> → chặn oan <code>429</code></span><span class="lz-d">Người dùng mới gửi 2/3 lượt xung! Nhưng App-C gửi <code>now = -2300</code> đối chiếu với <code>TAT = 3600</code> bị đầu độc → chặn oan kèm <strong><code>wait = 3900 ms (Retry-After: 4s)</code></strong>!</span></div>
  <div class="lz-step"><span class="lz-k">t = 2600 ms · App-A</span><span class="lz-t">Ngay cả App-A chuẩn giờ cũng vạ lây</span><span class="lz-d">Về sau App-B lại đẩy <code>TAT</code> lên <code>5000</code>, khiến chính App-A (đồng hồ sai số 0 ms) cũng chặn oan request #7!</span></div>
</div>

<p>Cách chữa dứt điểm rất gọn: <strong>ngừng tin vào N chiếc đồng hồ của app — hãy đọc đúng MỘT đồng hồ chung ngay trong Redis bằng <code>redis.call(&#39;TIME&#39;)</code>.</strong> Mọi request của người dùng <code>{u_42}</code> đi về cùng một master Redis đang hoạt động, nên <code>redis.call(&#39;TIME&#39;)</code> cho cả 50 app server một <strong>trục thời gian duy nhất</strong>. Và từ <strong>Redis 5.0</strong> (mặc định trên Redis 7 và 8), nhờ cơ chế <strong>nhân bản theo hiệu ứng (effects replication)</strong> — replica chỉ nhận lệnh ghi kết quả <code>SET ... PX</code> chứ không chạy lại script Lua — bạn có thể gọi <code>redis.call(&#39;TIME&#39;)</code> rồi ghi dữ liệu thoải mái mà không còn dính lỗi cũ <code>ERR Write commands not allowed after non deterministic commands</code> như thời Redis 3.2/4.0. <strong>Lưu ý quan trọng:</strong> <code>TIME</code> chỉ chung trong <em>một master đang chạy</em> — sau một pha <strong>failover</strong> sang replica được thăng chức (hoặc khi đổi shard / di chuyển slot), giá trị <code>TAT</code> cũ ghi theo đồng hồ master cũ sẽ bị đọc lại theo đồng hồ hệ điều hành của master mới vốn có thể lệch hẳn.</p>

<p><strong>Khoan đã — câu hỏi tầm senior:</strong> Điều gì xảy ra khi failover sang master mới có đồng hồ chậm hơn, hoặc nếu <em>chính đồng hồ trên máy chủ Redis</em> bị NTP giật lùi 60 giây (NTP backward step) hay lúc di chuyển nóng máy ảo (VM live migration — chuyển máy ảo đang chạy sang máy chủ vật lý khác có đồng hồ lệch nhẹ)? Vì <code>redis.call(&#39;TIME&#39;)</code> vẫn đọc đồng hồ tường của hệ điều hành (<code>gettimeofday</code>), độ lệch lùi <code>-60 s</code> khiến giá trị <code>TAT</code> đang lưu bỗng nằm tận <strong>63 giây trong tương lai</strong>! Không có chốt bảo vệ, script GCRA ngây thơ sẽ khoá oan người dùng suốt <strong>61 giây</strong>. Vì vậy, <strong>kẹp <code>TAT</code> tương lai + ghi chữa lành (future-TAT clamp + write-back)</strong> là <strong>chốt an toàn bắt buộc</strong> chứ không phải tuỳ chọn. "Kẹp" đơn giản nghĩa là không bao giờ cho <code>TAT</code> lớn hơn <code>nowMs + maxDelay</code> (thời điểm hiện tại cộng trọn ngân sách xung burst), đồng thời ghi lại giá trị đã chữa lành xuống Redis:</p>

<pre><code class="language-lua"><span class="tok-comment">-- chay/sysd-5-2-redis-lua/03-dong-ho-lech-va-redis-time.mjs (Kẹp chống nhảy lùi + ghi chữa lành)</span>
local tat = tonumber(redis.call(&#39;GET&#39;, key)) or 0
local clamped = 0
if tat &gt; nowMs + maxDelay then
  tat = nowMs + maxDelay
  clamped = 1
end
<span class="tok-comment">-- ... khi từ chối (nowMs &lt; allowAt) VÀ clamped == 1, BẮT BUỘC ghi lại tat đã kẹp!</span>
if nowMs &lt; allowAt then
  if clamped == 1 then
    redis.call(&#39;SET&#39;, key, tostring(tat), &#39;PX&#39;, math.max(1, maxDelay))
  end
  local waitMs = allowAt - nowMs
  return {0, waitMs, math.ceil(waitMs / 1000), tat, clamped, nowMs}
end</code></pre>

<p>Chạy Demo 3 (<code>chay/sysd-5-2-redis-lua/03-dong-ho-lech-va-redis-time.mjs</code>) trên Redis 8.2.2 thật để nhìn tận mắt cả ba thí nghiệm:</p>

<div class="out">=== PHAN A: LECH DONG HO GIUA 3 APP SERVER (App-A: 0ms, App-B: +2500ms, App-C: -2500ms) ===
Chinh sach GCRA: T = 1000 ms (1 req/s), Burst B = 3 (maxDelay = 3000 ms)

Req | Gio thuc | Server | Gio app gui | App-Clock (KQ / wait)    | 1-Clock Redis (KQ / wait)
--------------------------------------------------------------------------------------------
#1  |     0 ms | App-A  |        0 ms | 200 OK                   | 200 OK
#2  |   100 ms | App-B  |     2600 ms | 200 OK                   | 200 OK
#3  |   200 ms | App-C  |    -2300 ms | 429 (wait 3900ms, RA=4s) | 200 OK
#4  |   300 ms | App-A  |      300 ms | 429 (wait 1300ms, RA=2s) | 429 (wait 700ms, RA=1s)
#5  |  1500 ms | App-B  |     4000 ms | 200 OK                   | 200 OK
#6  |  1600 ms | App-C  |     -900 ms | 429 (wait 3900ms, RA=4s) | 429 (wait 400ms, RA=1s)
#7  |  2600 ms | App-A  |     2600 ms | 429 (wait 400ms, RA=1s)  | 200 OK
#8  |  3600 ms | App-B  |     6100 ms | 200 OK                   | 200 OK
=&gt; Tong cho qua: App-Clock = 4/8 (sai lech va khoa oan) | 1-Clock Redis = 6/8 (chuan).

=== PHAN B: KIEM CHUNG THOI GIAN THUC VOI redis.call(&quot;TIME&quot;) TREN REDIS 8.2.2 ===
- Luot #1 (T=250ms, B=3, TIME=1796559427568): 200 OK
- Luot #2 (T=250ms, B=3, TIME=1796559427568): 200 OK
- Luot #3 (T=250ms, B=3, TIME=1796559427569): 200 OK
- Luot #4 (T=250ms, B=3, TIME=1796559427569): 429 NO (wait=249ms, Retry-After=1s)
- Sau khi nghi 300 ms (TIME=1796559427869): 200 OK (hoi dung 1 suat)

=== PHAN C: KHI DONG HO HOST NHAY LUI -60s (NTP STEP) ===
- Truoc nhay lui: 3 req da day burst -&gt; TAT = T0 + 3000 ms
- Khong co kep (#4 ngay luc nhay): allowed=0, wait=61000 ms (Retry-After=61s -&gt; KHOA OAN 61 GIAY!)
- Khong co kep (#5 sau +1000 ms):  allowed=0, wait=60000 ms (Retry-After=60s -&gt; van bi khoa!)
- Co kep + ghi chua lanh (#4):     allowed=0, wait=1000 ms (Retry-After=1s, clamped=1)
- Co kep + ghi chua lanh (#5 +1s): allowed=1, wait=0 ms (Retry-After=0s, clamped=0 -&gt; PHUC HOI NGAY!)</div>

<p>Kết quả một lần chạy thật trên máy soạn (macOS arm64, Node 26.8.1, Redis 8.2.2). Nhìn con số ở Phần C: khi đồng hồ nhảy lùi 60 giây, bản GCRA không kẹp khoá oan người dùng tới <strong>61 giây liền</strong> (tới request #5 sau 1 giây vẫn còn <code>wait = 60.000 ms</code>!). Với kẹp tương lai + ghi chữa lành, request #4 giới hạn thiệt hại xuống đúng <strong>1 giây</strong> (<code>1.000 ms</code>) và sửa lại <code>TAT</code> trong Redis, để request #5 một giây sau đi qua mượt mà với <strong><code>200 OK</code></strong>!</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — kẹp <code>TAT</code> trong biến cục bộ Lua mà QUÊN ghi giá trị đã chữa lành ngược lại Redis!</strong> Lỗi tinh vi này đánh lừa cả lập trình viên có kinh nghiệm. Giả sử bạn viết <code>if tat &gt; nowMs + maxDelay then tat = nowMs + maxDelay end</code>, thấy request #4 trả <code>429 (wait 1000 ms)</code>, rồi không ghi xuống Redis vì nghĩ "lượt từ chối thì không ghi". Đúng 1 giây sau, request #5 tới — và lại đọc ra đúng cái <code>TAT</code> <em>chưa được chữa</em> của 60 giây trong tương lai! Script lại kẹp trong RAM lần nữa và lại trả <code>429 (wait 1000 ms)</code> — lặp vô tận suốt cả 60 giây! Khi <code>clamped == 1</code>, bạn <strong>bắt buộc</strong> phải gọi <code>SET key tostring(tat) PX maxDelay</code> để chữa lành khoá một lần duy nhất, nhờ đó lượt gọi lại ngay sau sẽ thành công.</p></div>

<table>
  <thead>
    <tr>
      <th>Nguồn đồng hồ</th>
      <th>Nhất quán qua N app server?</th>
      <th>Chống được nhảy lùi NTP?</th>
      <th>Viết unit test không cần <code>sleep</code>?</th>
      <th>Khi nào dùng</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong><code>Date.now()</code> của app qua <code>ARGV</code></strong></td>
      <td><strong>Không</strong> (bị máy chạy nhanh/chậm đầu độc)</td>
      <td>Không</td>
      <td>Có</td>
      <td><strong>Chỉ dùng cho unit test / phát lại kịch bản</strong> (không dùng ở production)</td>
    </tr>
    <tr>
      <td><strong><code>TIME</code> của Redis + kẹp tương lai</strong></td>
      <td><strong>Có</strong> (1 đồng hồ chung trên mỗi master đang chạy; failover/đổi shard bắt buộc cần kẹp tương lai)</td>
      <td><strong>Được bảo vệ</strong> (thiệt hại tối đa <code>1 × T</code>)</td>
      <td>Có (qua tham số test tuỳ chọn trong <code>ARGV</code>)</td>
      <td><strong>Mặc định production cho GCRA / Token Bucket / Sliding Log</strong></td>
    </tr>
    <tr>
      <td><strong>TTL tương đối (<code>PEXPIRE</code> / <code>PTTL</code>)</strong></td>
      <td><strong>Có</strong> (trên mỗi shard)</td>
      <td>Khá tốt (khoảng đếm lùi luôn có trần)</td>
      <td>Khó hơn</td>
      <td><strong>Fixed Window</strong> (<code>INCR</code> + <code>PEXPIRE</code> + <code>PTTL</code> không cần mốc epoch nào!)</td>
    </tr>
  </tbody>
</table>

<h3>5. Nếu… thì sao? &amp; Góc kẻ xấu</h3>

<p>Kẻ xấu không chỉ dội lưu lượng lớn — họ còn soi đúng khe hở tranh chấp, kho cache script và ranh giới phân mảnh để lách luật hoặc đánh sập chính bộ giới hạn:</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Kẻ xấu: Khai thác khe hở tranh chấp bằng gói tin song song (Single-Packet / Parallel Race Exploit)</div><div class="lz-nsub">Kẻ tấn công gom 40–60 request HTTP/2 bắn tới trong cùng một mili-giây vào endpoint xác thực OTP, đổi mã khuyến mãi, hoặc gọi AI tốn tiền (như giới hạn hỏi đáp AI trên <code>cuongthai.com</code>). Trước bộ giới hạn <code>GET → SET</code> ngây thơ, Demo 1 đã chứng minh <strong>40/40 (<code>4,00×</code>)</strong> — và ở mức <code>LIMIT = 5, CONCURRENCY = 60</code> là <strong>60/60 (<code>12,00×</code>)</strong> — lọt qua trót lọt. <strong>Cách phòng:</strong> gộp trọn đọc-quyết định-ghi vào một script Lua nguyên tử (hoặc Redis Function).</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Kẻ xấu: Tiêm mã Lua (Lua Script Injection) &amp; phá cache script (hoặc tràn RAM)</div><div class="lz-nsub">Nếu lập trình viên nối thẳng mã người dùng hay đường dẫn vào chuỗi thân script Lua (<code>&#39;... GET rl:&#39; + userId</code>), kẻ xấu có thể tiêm lệnh Redis tuỳ ý hoặc gửi 1.000.000 <code>userId</code> khác nhau. Từ <strong>Redis 7.4 trở lên</strong> (gồm cả Redis 8.2.2 trong bài này), script nạp bằng <code>EVAL</code> bị đuổi theo LRU (giữ khoảng 500 script), nên tác hại chính là <strong>tiêm lệnh</strong> và <strong>làm mất cache script (cache churn)</strong> — đẩy các script hợp lệ ra ngoài, gây bão <code>NOSCRIPT</code> và tốn CPU luồng đơn biên dịch Lua liên tục. Kịch bản cạn RAM kho script chỉ xảy ra với <strong>Redis bản cũ (&lt;7.4)</strong> hoặc khi code gọi <code>SCRIPT LOAD</code> / <code>FUNCTION LOAD</code> bừa bãi trên chuỗi động. <strong>Cách phòng:</strong> giữ thân script là hằng số 100%, truyền MỌI tên khoá qua <code>KEYS</code> và dữ liệu động qua <code>ARGV</code>, gọi bằng <code>EVALSHA</code> hoặc <code>FCALL</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Nếu Redis failover sang replica nguội hoặc có ai chạy <code>SCRIPT FLUSH</code> lúc cao điểm (bão <code>NOSCRIPT</code>)?</div><div class="lz-nsub">Vì kho script <code>EVALSHA</code> nằm trong RAM và không tự nhân bản sang replica, một pha chuyển đổi (failover) ở 100.000 QPS sẽ tạo ra một đợt <strong>bão <code>NOSCRIPT</code></strong> từ mọi app server. Nếu code gọi <code>evalsha</code> trần không bắt lỗi này, toàn bộ API trả lỗi <code>500</code>! <strong>Cách phòng:</strong> dùng <code>defineCommand</code> của <code>ioredis</code> hoặc <code>DefaultRedisScript</code> của Spring Boot (tự nạp lại khi gặp <code>NOSCRIPT</code>), hoặc dùng <strong>Redis Functions (<code>FCALL</code>)</strong> trên Redis 7+ để hàm tự lưu trong RDB/AOF và tự đồng bộ sang các replica của cùng shard (trên Redis Cluster, <code>FUNCTION LOAD</code> không tự lan sang shard khác nên deploy phải nạp lên <strong>mọi master</strong>, và shard mới thêm vào phải được nạp trước khi nhận khoá).</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Nếu một script Lua chạm cùng lúc <code>rl:user:u_42</code> và <code>rl:ip:203.0.113.10</code> trên Redis Cluster?</div><div class="lz-nsub">Trên Redis Cluster chia 16.384 ô băm (<a href="/courses/redis/learn?lessonSlug=rd-11-4-cluster">Redis 11.4</a>), mọi script Lua đụng nhiều khoá nằm ở hai ô khác nhau sẽ bị từ chối ngay với lỗi <code>CROSSSLOT Keys in request don&#39;t hash to the same slot</code>! <strong>Cách phòng:</strong> các khoá của cùng một thực thể phải dùng chung hash tag (<code>rl:sc:{u_42}:prev</code>, <code>rl:sc:{u_42}:curr</code>); còn hai thực thể độc lập (user ID và IP) phải tách thành <strong>hai lời gọi Lua đơn khoá riêng biệt</strong>.</div></div></div>
</div>

<h3>6. Ở công ty làm thế nào</h3>

<p>Khi đội backend vận hành bộ giới hạn bằng Redis Lua ở môi trường thật (hoặc viết design doc GateGuard cho đồ án LabFlow AI), họ thường đi theo quy trình chuẩn sau:</p>

<ul>
  <li><strong>Quản lý script Lua thành tệp có phiên bản và unit test:</strong> Đặt script trong thư mục <code>scripts/gcra.lua</code> (không vứt chuỗi dài rải rác trong route). Chạy kiểm thử CI trực tiếp trên một container Redis thật bằng cửa cắm đồng hồ <code>nowOverride</code> — kiểm đủ ca hết xung, làm tròn <code>Retry-After</code>, kẹp nhảy lùi NTP và phục hồi sau <code>SCRIPT FLUSH</code> — còn ở production luôn khoá chặt <code>nowOverride = 0</code> để buộc dùng <code>redis.call(&#39;TIME&#39;)</code>.</li>
  <li><strong>Chọn rõ giữa <code>defineCommand</code> (<code>EVALSHA</code>) và Redis Functions (<code>FCALL</code>):</strong> Nếu chỉ có một dịch vụ Node.js hoặc Spring Boot dùng riêng Redis, <code>EVALSHA</code> qua <code>defineCommand</code> / <code>DefaultRedisScript</code> là gọn nhất vì deploy code mới sẽ tự nạp script mới mà không cần bước vận hành Redis. Nếu nhiều dịch vụ viết bằng Go, Node.js, Java cùng gọi vào một cụm GateGuard chung, <strong>Redis Functions (<code>FUNCTION LOAD REPLACE</code>)</strong> tránh nhân bản bản sao script ở nhiều repo và loại bỏ bão <code>NOSCRIPT</code> khi failover trong từng shard — nhớ nạp <code>FUNCTION LOAD</code> lên mọi master khi deploy và lên shard mới trước khi chuyển khoá.</li>
  <li><strong>Cấu hình đồng bộ NTP kiểu trôi mượt (<code>chrony</code> slewing) + giữ kẹp an toàn:</strong> Máy chủ Redis production chạy <code>chrony</code> chỉnh lệch dần theo mili-giây (slew) thay vì giật bước lớn (step). Dù vậy, giữ 4 dòng kẹp <code>TAT</code> tương lai + ghi chữa lành trong Lua gần như miễn phí CPU và bảo vệ người dùng khỏi bị khoá hàng phút nếu máy ảo vẫn gặp cú giật đồng hồ.</li>
  <li><strong>Theo dõi CPU 1 nhân của Redis và <code>SLOWLOG</code>:</strong> Vì Lua giữ luồng duy nhất của Redis, hãy đặt cảnh báo khi <code>used_cpu_user + used_cpu_sys</code> của một shard vượt ngưỡng ~60–70% của 1 nhân CPU (tới lúc thêm shard) và soi <code>SLOWLOG GET 20</code> sau mỗi lần sửa Lua để bảo đảm không lệnh nào vượt <code>1 ms</code>. Luôn thiết kế thêm cờ <code>dryRun</code> (chế độ bóng) qua <code>ARGV</code> khi tung bản Lua mới để lỗi không bất ngờ chặn người dùng thật.</li>
  <li><strong>Ví dụ thực tế ở doanh nghiệp &amp; minh bạch sự cố:</strong> Trong bài blog kỹ thuật <a href="https://stripe.com/blog/rate-limiters" target="_blank" rel="noopener">"Scaling your API with rate limiters" (2017)</a>, <strong>Stripe</strong> mô tả việc triển khai bộ giới hạn tốc độ kiểu <strong>token bucket</strong> (cùng bộ đếm giới hạn đồng thời và load shedder) dựa trên <strong>Redis</strong>, chạy thử ở chế độ bóng (dark launch) trước khi chặn thật và fail-open khi Redis gặp lỗi (lưu ý: bài blog năm 2017 tập trung vào kiến trúc và middleware Ruby chứ không công bố đoạn script Lua chạy trên Redis, nên chi tiết triển khai Lua nội bộ năm 2017 chưa kiểm trực tiếp từ bài viết). Tương tự, bài học thật của <code>cuongthai.com</code> ở các sự cố deploy/phát hành chồng chéo tháng 7–8/2026 (hai quy trình cùng kiểm tra rồi cùng chạy chồng lên nhau vì bước "kiểm-rồi-làm" không có chốt nguyên tử) cho thấy mọi phép kiểm tra nhiều bước rời nhau đều hỏng ngay khi có hai lượt chạy song song. (Như đã ghi minh bạch ở <a href="/courses/system-design/learn?lessonSlug=sysd-5-1-thuat-toan">Bài 5.1</a>, kho dữ kiện đã kiểm của khoá chưa có một post-mortem công khai riêng nào chỉ đích danh lỗi script Lua rate limiter; các lỗi trên — lọt tải <code>GET→SET</code>, khoá mồ côi <code>INCR+EXPIRE</code>, <code>NOSCRIPT</code> lúc failover và <code>CROSSSLOT</code> — là các rủi ro vận hành tiêu chuẩn đã ghi trong tài liệu chính thức của Redis và đã được đo thật trong Demo 1–3.)</li>
  <li><strong>Còn nếu bản thân Redis bị sập, hoặc GateGuard chạy ở nhiều vùng địa lý thì sao?</strong> Phần đó vượt khỏi phạm vi một shard Lua — ta sẽ giải quyết đếm cục bộ + đồng bộ định kỳ và chọn <strong>mở cửa hay đóng cửa (fail-open vs fail-closed)</strong> ở <a href="/courses/system-design/learn?lessonSlug=sysd-5-3-phan-tan">Bài 5.3</a>, và đặt bộ chặn ở Cloudflare/nginx/app ở <a href="/courses/system-design/learn?lessonSlug=sysd-5-4-dat-dau">Bài 5.4</a>.</li>
</ul>

<h3>7. Phỏng vấn viên sẽ hỏi</h3>

<ol>
  <li><strong>Thực tập / Fresher — "Redis chạy đơn luồng mà, sao làm rate limiter bằng Redis vẫn bị race condition, và Lua giải quyết bằng cách nào?"</strong>
    <p><em>Câu trả lời mẫu:</em> Redis chỉ chạy nguyên tử cho <em>từng lệnh đơn lẻ</em>. Nếu hai request Node.js gọi <code>GET</code> → kiểm tra trong JS → <code>SET</code>, Redis có thể xử lý cả hai lệnh <code>GET</code> trước khi bất kỳ lệnh <code>SET</code> nào kịp tới — ở Demo 1, <strong>40/40 request đồng thời</strong> lọt qua hạn mức 10 (vượt <code>4×</code>) và ghi đè bộ đếm thành <code>1</code>. Tương tự, gọi rời <code>INCR</code> rồi <code>EXPIRE</code> tạo ra khoá sống vĩnh viễn (<code>PTTL = -1</code>) nếu app sập giữa chừng. Script Lua gộp cả đọc-so sánh-ghi-đặt TTL thành một khối duy nhất chạy không xen ngang ngay trong Redis, chỉ mất <strong>1 RTT</strong>.</p>
    <p><em>Câu hỏi đào sâu "vì sao":</em> "Sao không dùng <code>MULTI/EXEC</code> mà không cần Lua?" → Vì <code>MULTI/EXEC</code> chỉ xếp hàng lệnh một chiều, không thể rẽ nhánh theo giá trị vừa đọc (<a href="/courses/redis/learn?lessonSlug=rd-7-1-multi">Redis 7.1</a>) — bạn không thể viết <em>"nếu đếm &lt; hạn mức thì mới tăng, ngược lại từ chối"</em> trong <code>MULTI</code> thuần.</p>
    <p><em>Lỗi trả lời hay gặp:</em> Nói "Lua giúp Redis chạy đa luồng" (sai — Lua vẫn chạy đơn luồng; chính điều đó tạo ra tính nguyên tử và cũng là lý do script chậm sẽ chặn cả máy chủ!).</p>
  </li>
  <li><strong>1–2 năm — "So sánh <code>WATCH/MULTI/EXEC</code> với Lua <code>EVALSHA</code> cho rate limiter trên khoá nóng."</strong>
    <p><em>Câu trả lời mẫu:</em> Cả hai đều chặn được lỗi lọt hạn mức (đều cho qua chuẩn <code>10/40</code> ở Demo 1), nhưng <code>WATCH</code> là khoá lạc quan: khi 40 request cùng đập vào một khoá, 39 giao dịch bị huỷ (<code>EXEC → null</code>) và phải lặp lại từ đầu. Ở Demo 1, <code>WATCH</code> đốt tới <strong><code>277</code> lượt thử</strong> cho 40 request và đẩy độ trễ p99 lên <strong><code>16,14 ms</code></strong>, trong khi Lua <code>EVALSHA</code> xong gọn trong <strong><code>40</code> lượt (0 thử lại)</strong> và <strong><code>1,14 ms</code> p99</strong> (nhanh hơn ~14× ở đuôi p99). Khi có tranh chấp, Lua thắng tuyệt đối.</p>
    <p><em>Câu hỏi đào sâu "vì sao":</em> "Tại sao script Lua ở Demo 1 kiểm <code>GET</code> trước rồi mới gọi <code>INCR</code> thay vì luôn gọi <code>INCR</code>?" → Để lượt bị từ chối <code>429</code> không ghi thừa dữ liệu xuống Redis, tránh làm phình nhật ký AOF và băng thông nhân bản sang replica khi gặp bão bot.</p>
    <p><em>Lỗi trả lời hay gặp:</em> Tưởng <code>WATCH</code> khoá chặt key bắt client khác đợi (sai — <code>WATCH</code> không khoá ai cả; nó chỉ phát hiện thay đổi rồi huỷ <code>EXEC</code> bắt client tự thử lại).</p>
  </li>
  <li><strong>2–3 năm — "Rate limiter phân tán trên Redis nên lấy thời gian từ <code>Date.now()</code> của app hay <code>TIME</code> của Redis? Vẫn còn rủi ro nào với đồng hồ không?"</strong>
    <p><em>Câu trả lời mẫu:</em> Ở production luôn dùng <strong><code>redis.call(&#39;TIME&#39;)</code></strong> bên trong Lua để mọi app server dùng chung đúng một chiếc đồng hồ trên mỗi master đang chạy. Truyền <code>Date.now()</code> qua <code>ARGV</code> khiến một máy chủ chạy nhanh +2,5 giây đầu độc <code>TAT</code> của GCRA vọt vào tương lai, làm các máy chậm hơn (và cả máy chuẩn giờ!) chặn oan người dùng với <code>Retry-After</code> phình to (Demo 3: chỉ qua <code>4/8</code> so với chuẩn <code>6/8</code>). Từ Redis 5+, nhân bản theo hiệu ứng giúp gọi <code>TIME</code> trước lệnh ghi hoàn toàn an toàn. Rủi ro còn lại là <code>TIME</code> chỉ chung trong một master — khi failover/đổi shard sang master có đồng hồ chậm hơn, hoặc đồng hồ máy chủ Redis bị NTP giật lùi, <code>TAT</code> cũ sẽ vượt tương lai; vì vậy kẹp <code>tat &lt;= nowMs + maxDelay</code> <strong>và ghi lại <code>tat</code> đã chữa lành xuống Redis</strong> là chốt bắt buộc. Riêng khi viết unit test mới bật cửa cắm thời gian tuỳ chọn qua <code>ARGV</code>.</p>
    <p><em>Câu hỏi đào sâu "vì sao":</em> "Nếu chỉ kẹp <code>tat</code> trong biến cục bộ Lua khi từ chối mà không ghi lại Redis thì chuyện gì xảy ra?" → Giá trị <code>TAT</code> tương lai vẫn nằm nguyên trong Redis, nên mỗi lần người dùng thử lại sau 1 giây lại bị kẹp và bị từ chối tiếp suốt toàn bộ khoảng nhảy lùi!</p>
    <p><em>Lỗi trả lời hay gặp:</em> Nói <code>redis.call(&#39;TIME&#39;)</code> bị cấm dùng chung với lệnh ghi trong Redis hiện đại (đó là giới hạn cũ của Redis 3.2/4.0 trước khi có nhân bản theo hiệu ứng từ Redis 5+).</p>
  </li>
  <li><strong>Senior (3+ năm) — "Thiết kế tầng thực thi Lua trên Redis Cluster cho GateGuard ở đỉnh 100.000 QPS: băng thông, failover, sharding và độ trễ đuôi."</strong>
    <p><em>Câu trả lời mẫu:</em> Dùng Cost-Weighted GCRA bằng <strong>Lua <code>O(1)</code> toán nguyên mili-giây</strong> (đo thật <code>48 B</code> mã hoá <code>int</code> qua <code>MEMORY USAGE</code> — chỉ ~<code>0,7–0,9 GB</code> RAM cho 10 triệu khoá tính cả khung bảng băm — ghi 1 lệnh <code>SET key newTat PX ttlMs</code>, chỉ đọc khi trả <code>429</code>). Tuyệt đối không gửi <code>EVAL</code> trần (ở 100k QPS, script <code>1.200 B</code> ngốn ~<code>120,5 MiB/s</code> / ~<code>1,01 Gbps</code>, còn script GCRA <code>1.482 B</code> ngốn ~<code>147 MiB/s</code> / ~<code>1,24 Gbps</code> băng thông nội bộ); dùng <strong><code>EVALSHA</code></strong> (<code>40 B</code>, tiết kiệm <code>91,8%</code> so với <code>1.200 B</code>) qua <code>defineCommand</code>/<code>DefaultRedisScript</code> tự phục hồi <code>NOSCRIPT</code> — hoặc nâng lên <strong>Redis Functions (<code>FCALL</code>, Redis 7+)</strong> để thư viện lưu bền trong RDB/AOF và tự đồng bộ sang các replica của cùng shard (deploy phải chạy <code>FUNCTION LOAD</code> lên mọi master và nạp sẵn cho shard mới trước khi nhận khoá). Bọc khoá cùng thực thể bằng hash tag (<code>{u_42}</code>) chống lỗi <code>CROSSSLOT</code>, tách giới hạn theo user và theo IP thành hai lệnh đơn khoá riêng, xác định số shard chính (+ replica) bằng cách tự đo thông lượng thật của đúng script Lua GCRA dưới tải đa kết nối bằng <code>redis-benchmark</code> (mức 21k ops/s ở Demo 2 chỉ là 1 kết nối tuần tự, không phải đỉnh của shard) và giữ CPU 1 nhân mỗi shard dưới ~60–70%, theo dõi <code>SLOWLOG</code> chống head-of-line blocking, và triển khai dần bằng cờ <code>dryRun</code> qua <code>ARGV</code>.</p>
    <p><em>Câu hỏi đào sâu "vì sao":</em> "Tại sao không gộp cả kiểm tra giới hạn user, IP và giới hạn toàn hệ thống vào một script Lua duy nhất cho đỡ tốn RTT?" → Trên Redis Cluster ba khoá đó rơi vào các slot khác nhau gây lỗi <code>CROSSSLOT</code>, và khoá toàn hệ thống dồn về một shard sẽ biến thành điểm nóng cổ chai (sẽ xử lý bằng đếm cục bộ gom lô ở <a href="/courses/system-design/learn?lessonSlug=sysd-5-3-phan-tan">Bài 5.3</a>).</p>
    <p><em>Lỗi trả lời hay gặp:</em> Quên lỗi <code>CROSSSLOT</code> của Redis Cluster hoặc quên rằng kho <code>EVALSHA</code> bị xoá sạch sau mỗi lần restart/failover.</p>
  </li>
</ol>

<h3>8. Chạy thử từng bước</h3>

<p>Cả ba chương trình đều tự bật một <code>redis-server</code> tạm trên <code>127.0.0.1</code> (cổng <code>18721–18723</code>, không ghi đĩa) và tự tắt sạch trong khối <code>finally</code>. Đảm bảo máy bạn đã có <strong>Node 22+</strong> và <strong><code>redis-server</code></strong> trên <code>PATH</code> (macOS/Linux; trên Windows dùng WSL2 hoặc Redis qua Docker), rồi chạy lần lượt:</p>

<pre><code class="language-bash"><span class="tok-comment"># 1. Ước lượng băng thông 100k QPS + tái hiện race 40 luồng, bão thử lại WATCH và bẫy TTL=-1</span>
node chay/sysd-5-2-redis-lua/01-race-va-so-sanh-4-co-che.mjs

<span class="tok-comment"># 2. Chạy Cost-Weighted GCRA Lua, đo MEMORY USAGE thật và benchmark EVAL vs EVALSHA vs FCALL</span>
node chay/sysd-5-2-redis-lua/02-gcra-lua-evalsha-va-functions.mjs

<span class="tok-comment"># 3. Tái hiện lệch đồng hồ 3 app server, đo Redis TIME thật và kẹp chống nhảy lùi NTP -60s</span>
node chay/sysd-5-2-redis-lua/03-dong-ho-lech-va-redis-time.mjs</code></pre>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
  <ol>
    <li><strong>Phóng đại lỗi lọt hạn mức trên route OTP nghiêm ngặt (<code>5 req/phút</code> dưới 60 request đồng thời):</strong> Chạy <code>CONCURRENCY=60 LIMIT=5 node chay/sysd-5-2-redis-lua/01-race-va-so-sanh-4-co-che.mjs</code>. So sánh mức vượt trần của <code>GET → SET</code> ngây thơ với số lần thử lại của <code>WATCH/MULTI/EXEC</code> và con số 0 thử lại của Lua <code>EVALSHA</code>.</li>
    <li><strong>Nâng ngân sách xung Cost-Weighted GCRA lên <code>20</code> đơn vị:</strong> Chạy <code>BURST_UNITS=20 node chay/sysd-5-2-redis-lua/02-gcra-lua-evalsha-va-functions.mjs</code>. Quan sát <code>POST /ai/chat</code> lúc <code>500 ms</code> đổi từ <code>429 NO</code> sang <code>200 OK</code> (còn <code>Con = 4</code>), trong khi lượt <code>POST /ai/chat</code> lúc <code>2100 ms</code> trả <code>429 NO</code> kèm <code>wait(ms)</code> và <code>Retry-After(s)</code> — đồng thời xác nhận <code>MEMORY USAGE</code> vẫn giữ đúng <code>48 B</code> (<code>int</code>) cho GCRA so với &gt;<code>15.000 B</code> (<code>skiplist</code>) của Sliding Log 150 mục.</li>
    <li><strong>Thử trường hợp chỉ 1 máy chạy nhanh và cú nhảy lùi NTP 2 phút:</strong> Chạy <code>SKEW_FAST_MS=5000 SKEW_SLOW_MS=0 JUMP_BACK_MS=120000 node chay/sysd-5-2-redis-lua/03-dong-ho-lech-va-redis-time.mjs</code>. Để ý rằng ngay cả khi <code>App-A</code> và <code>App-C</code> đều sai số <em>0 ms</em>, chỉ một máy <code>App-B (+5000 ms)</code> vẫn đầu độc cả hai máy chuẩn! Và xác nhận kẹp tương lai giới hạn cú giật lùi <code>-120s</code> xuống còn <code>1s</code> thay vì khoá oan <code>121s</code>.</li>
    <li><strong>Thêm cờ chế độ bóng (<code>dryRun</code>) vào <code>GCRA_LUA</code>:</strong> Chép <code>02-gcra-lua-evalsha-va-functions.mjs</code> ra tệp nháp, thêm tham số <code>ARGV[5]</code> (<code>dryRun = 1</code>) sao cho khi vượt hạn mức script vẫn trả <code>allowed = 1</code> kèm cờ <code>wouldBlock = 1</code> mà không làm thay đổi <code>TAT</code>.</li>
  </ol>
  <p><strong>Đạt khi:</strong> Demo 1 với <code>CONCURRENCY=60 LIMIT=5</code> cho thấy <code>GET→SET</code> lọt <code>60/60</code> (vượt <code>12,00×</code>!), <code>WATCH</code> đốt trên <code>200</code> lượt thử, còn Lua <code>EVALSHA</code> cho qua chuẩn <code>5/60</code> trong đúng <code>60</code> lượt; Demo 2 với <code>BURST_UNITS=20</code> cho qua <code>POST /ai/chat</code> lúc <code>500 ms</code> (<code>Con = 4</code>) và chặn <code>POST /ai/chat</code> lúc <code>2100 ms</code> với <code>wait = 4900 ms</code> (<code>Retry-After = 5</code>); Demo 3 với <code>JUMP_BACK_MS=120000</code> cho thấy bản không kẹp khoá oan <code>121s</code> còn bản có kẹp phục hồi ngay ở lượt #5 (<code>allowed = 1</code>) sau 1 giây.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Read-Modify-Write Race (Cuộc đua đọc-sửa-ghi)</span><span class="v">Lỗi đồng thời khi nhiều request cùng đọc bộ đếm cũ trước khi ai kịp ghi lại, làm lọt gấp nhiều lần hạn mức.</span></div>
  <div class="kv"><span class="k">Atomic Lua Script (Script Lua nguyên tử)</span><span class="v">Đoạn script chạy trọn trên luồng lệnh đơn của Redis không bị xen ngang, gộp đọc-kiểm-ghi-TTL trong 1 RTT.</span></div>
  <div class="kv"><span class="k">Optimistic Locking — WATCH/MULTI/EXEC (Khoá lạc quan)</span><span class="v">Giao dịch CAS của Redis tự huỷ nếu khoá đang theo dõi bị sửa; chính xác nhưng gây bão thử lại rất nặng trên khoá nóng.</span></div>
  <div class="kv"><span class="k">EVALSHA &amp; NOSCRIPT (Gọi theo mã băm SHA1)</span><span class="v">Gọi script đã nạp bằng băm 40 byte để tiết kiệm băng thông; trả lỗi NOSCRIPT khi kho script bị xoá nếu SDK không tự nạp lại.</span></div>
  <div class="kv"><span class="k">Redis Functions — FCALL (Hàm máy chủ Redis 7+)</span><span class="v">Thư viện Lua lưu bền trong RDB/AOF và tự nhân bản sang replica của cùng shard (trên Redis Cluster cần nạp lên mọi master).</span></div>
  <div class="kv"><span class="k">Effects Replication (Nhân bản theo hiệu ứng)</span><span class="v">Mặc định từ Redis 5.0: replica nhận các lệnh ghi do Lua phát ra thay vì chạy lại script, giúp gọi redis.call(&#39;TIME&#39;) an toàn.</span></div>
  <div class="kv"><span class="k">Clock Skew &amp; NTP Step (Lệch đồng hồ &amp; bước nhảy NTP)</span><span class="v">Sai lệch giờ giữa các máy chủ hoặc cú giật lùi đồng hồ HĐH làm hỏng mốc hạn mức nếu không thống nhất qua Redis TIME và kẹp tương lai.</span></div>
  <div class="kv"><span class="k">Head-of-Line Blocking (Chặn đầu hàng)</span><span class="v">Một script Lua O(N) chạy chậm chiếm trọn luồng đơn của Redis, làm treo toàn bộ request khác và phá vỡ SLO độ trễ p99.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Redis đơn luồng chỉ nguyên tử theo <em>từng lệnh đơn</em>, không nguyên tử giữa hai lệnh rời: ở Demo 1, <strong>40 request đồng thời</strong> lọt trọn qua bộ giới hạn <code>LIMIT = 10</code> kiểu <code>GET → SET</code> (<strong><code>40/40</code> = vượt <code>4,00×</code></strong>, giá trị lưu kẹt ở <code>1</code>), còn tách rời <code>INCR</code> + <code>EXPIRE</code> tạo khoá khoá vĩnh viễn (<code>PTTL = -1</code>) nếu app sập giữa hai lệnh.</li>
  <li><strong><code>WATCH/MULTI/EXEC</code></strong> chặn được lọt tải (<code>10/40</code>) nhưng sụp đổ trên khoá nóng vì bão thử lại (<strong><code>277</code> lượt thử</strong>, <strong><code>p99 = 16,14 ms</code></strong>). <strong>Lua <code>EVALSHA</code> nguyên tử</strong> đạt chuẩn <code>10/40</code> trong <strong>1 RTT, 0 thử lại và <code>p99 = 1,14 ms</code></strong> — đồng thời kiểm trước khi ghi giúp lượt <code>429</code> không gây ghi thừa lên AOF/replica.</li>
  <li>Script <strong>Cost-Weighted GCRA chuẩn production</strong> dùng toán nguyên mili-giây, ghi + đặt TTL tương đối bằng 1 lệnh <code>SET key newTat PX ttlMs</code>, và không ghi khi từ chối. Đo <code>MEMORY USAGE</code> thật trên Redis 8.2.2 xác nhận <strong><code>48 B</code> (<code>int</code>)</strong> cho GCRA (<strong>~0,7–0,9 GB</strong> RAM cho 10 triệu khoá tính cả khung bảng băm) so với <code>96 B</code> (<code>listpack</code>) của Token Bucket, <code>2.096 B</code> (<code>listpack</code>, <code>43,7×</code>) của Sliding Log 100 mục và <strong><code>15.800 B</code> (<code>skiplist</code>, <code>329,2×</code>, ~158 GB cho 10 triệu khoá)</strong> khi vượt 128 mục.</li>
  <li>Ở đỉnh <strong>100.000 QPS</strong>, gửi <code>EVAL</code> trần cho script <code>1.200 B</code> lãng phí <code>120,54 MiB/s</code> (~<code>964 Mibps</code> / ~<code>1,01 Gbps</code>) băng thông nội bộ (và ~<code>147 MiB/s</code> cho script GCRA <code>1.482 B</code>); <strong><code>EVALSHA</code></strong> (<code>40 B</code> qua <code>defineCommand</code>/<code>DefaultRedisScript</code>) giảm <strong><code>91,8%</code></strong> tải lệnh và tự nạp lại khi gặp <code>NOSCRIPT</code>, còn <strong>Redis Functions (<code>FCALL</code>, Redis 7+)</strong> lưu bền trong RDB/AOF và tự đồng bộ sang các replica của từng shard (trên Redis Cluster phải nạp lên mọi master khi deploy và lên shard mới trước khi nhận khoá).</li>
  <li>Đừng tin <code>Date.now()</code> riêng của từng app server ở production (chỉ 1 máy nhanh +2,5 giây đã đầu độc cả máy chuẩn lẫn máy chậm, làm tụt lượt hợp lệ từ <code>6/8</code> xuống <code>4/8</code> kèm chờ oan 4 giây). Hãy dùng <strong><code>redis.call(&#39;TIME&#39;)</code></strong> trong Lua (chung trên mỗi master đang chạy), giữ cửa cắm thời gian riêng cho unit test, và coi <strong>kẹp <code>TAT</code> tương lai + ghi chữa lành</strong> là chốt bắt buộc — bảo vệ trước cả chênh lệch đồng hồ sau failover/đổi shard lẫn cú giật lùi <code>-60 s</code> (giới hạn thiệt hại tối đa 1 giây thay vì khoá oan 61 giây).</li>
  <li>Bước tiếp theo: mở rộng GateGuard sang nhiều nút, nhiều vùng địa lý và chọn <strong>fail-open hay fail-closed</strong> khi Redis chết ở <a href="/courses/system-design/learn?lessonSlug=sysd-5-3-phan-tan">Bài 5.3 — Giới hạn nhiều nút và nhiều vùng</a>.</li>
</ul>

<a class="link-card" href="https://redis.io/docs/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Redis (Lua Scripting, Functions, TIME &amp; Bộ nhớ)</span><span class="lc-sub">Tra cứu chuẩn về EVAL/EVALSHA, Redis Functions (FCALL), nhân bản theo hiệu ứng, lệnh TIME và lệnh đo MEMORY USAGE.</span></span>
</a>
<a class="link-card" href="https://aws.amazon.com/builders-library/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Amazon Builders&#39; Library</span><span class="lc-sub">Kinh nghiệm thực chiến của AWS về công bằng tải, bão thử lại (retry storm), timeout và giữ hệ thống ổn định dưới tranh chấp cao.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/table-of-contents/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Sách Site Reliability Engineering (Google SRE)</span><span class="lc-sub">Các chương chuyên sâu về độ trễ đuôi p99, xử lý quá tải và bảo vệ tài nguyên dùng chung khỏi tắc nghẽn đầu hàng.</span></span>
</a>
<a class="link-card" href="https://github.com/donnemartin/system-design-primer" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">The System Design Primer (GitHub)</span><span class="lc-sub">Tài liệu mở hệ thống hoá ước lượng băng thông mạng, thiết kế bộ nhớ đệm và đánh đổi đồng thời ở quy mô lớn.</span></span>
</a>
<a class="link-card" href="https://stripe.com/blog/rate-limiters" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Stripe Engineering — Scaling your API with rate limiters (2017)</span><span class="lc-sub">Bài viết thực chiến của Stripe về rate limiter token bucket trên Redis, bộ giới hạn đồng thời, load shedding, dark launch và fail-open.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu API chính thức Node.js</span><span class="lc-sub">Tham chiếu <code>node:perf_hooks</code> và <code>Buffer.byteLength</code> dùng để đo độ trễ và băng thông script Lua ngay trên máy cá nhân.</span></span>
</a>
</div>
`,
    },
    {
      title: "5.3 — Multi-node and multi-region limits|||5.3 — Giới hạn nhiều nút và nhiều vùng",
      slug: "sysd-5-3-phan-tan",
      type: "LESSON",
      isFreePreview: true,
      description: "Mở rộng rate limiter phân tán qua nhiều nút ứng dụng và nhiều vùng địa lý: so sánh đếm cục bộ + đồng bộ định kỳ, quota leasing và G-Counter CRDT trên 3 Redis thật, đo ngưỡng vượt nhẹ và thiết kế fail-open, degraded local, fail-closed kèm circuit breaker khi Redis treo hoặc chết.",
      content: `
${G05_3}
<div class="ml-en">
<span class="eyebrow">Chapter 5 · Lesson 5.3 · Case study: a distributed rate limiter</span>
<h2>Scaling rate limits across nodes and regions: local batching, bounded overshoot, and surviving a dead Redis</h2>
<p class="lead">In <a href="/courses/system-design/learn?lessonSlug=sysd-5-2-redis-lua">Lesson 5.2</a>, we made a single Redis shard atomic with Lua scripts and a unified clock. The moment <strong>GateGuard</strong> scales to <strong>20+ API servers</strong> serving <strong>100,000 QPS</strong> (with individual hot keys concentrating tens of thousands of requests per second onto one shard) — or expands across <strong>3 global regions (Singapore, US-East, EU-West)</strong> separated by <strong>180 ms WAN round trips</strong> — calling one central Redis synchronously on every request hits two physical walls: single-shard hot-key saturation and the speed of light. In this lesson, you will measure <strong>local counting + periodic delta sync</strong> vs <strong>quota leasing</strong> on live Redis 8.2.2, compare <strong>hot-key sharding</strong> and <strong>Envoy&#39;s global rate-limit architecture</strong>, run a <strong>3-region G-Counter CRDT</strong> across <strong>three live Redis servers</strong> to quantify <strong>bounded overshoot</strong> vs <strong>false rejection</strong>, and expose the hidden killer of <strong>fail-open vs fail-closed</strong>: a <em>hanging</em> Redis blackhole that freezes your entire API unless guarded by strict timeouts, a 3-state <strong>circuit breaker</strong>, and a <strong>bounded-LRU local fallback</strong>.</p>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/api-design/learn?lessonSlug=api-12-5-chia-se">API &amp; System Design — 12.4 Two instances, one truth</a> (moving a single-process rate limiter into one shared Redis across two instances, seeing Redis shut down once with a basic per-feature fallback table, and handling Node&#39;s <code>Unhandled &#39;error&#39; event</code>), <a href="/courses/api-design/learn?lessonSlug=api-8-4-suy-giam">API &amp; System Design — 8.6 Graceful degradation</a> (degrading endpoints explicitly instead of crashing), and <a href="/courses/redis/learn?lessonSlug=rd-11-4-cluster">Redis — 11.4 Cluster: 16,384 slots</a>. This lesson does not repeat basic two-instance setup or LabFlow&#39;s ETag/outbox checks: it goes straight into <strong>multi-node batching vs quota leasing math</strong>, <strong>3-region CRDT delta sync with WAN latency</strong>, and <strong>tiered fail-open / degraded-local / fail-closed resilience against both dead and hanging Redis</strong>.</p></div>

<p>This lesson designs the distributed coordination and failure-handling layer of <strong>GateGuard</strong> (protecting <strong>LabFlow AI</strong> and <strong>LinkScale</strong> across regions while holding <code>p99 &lt; 2 ms</code>). Where to place each enforcement tier (Cloudflare edge vs nginx vs app middleware, plus real client IP behind proxies) follows in <a href="/courses/system-design/learn?lessonSlug=sysd-5-4-dat-dau">Lesson 5.4</a>.</p>

<h3>1. Two physical walls: why one central Redis fails across many nodes and regions</h3>

<p>After mastering atomic Lua scripts in <a href="/courses/system-design/learn?lessonSlug=sysd-5-2-redis-lua">Lesson 5.2</a>, it is tempting to think: <em>"Just deploy Redis Cluster with 16,384 slots and have every app server call Lua on every request!"</em> That works brilliantly for millions of <em>evenly distributed</em> per-user keys inside a single datacenter — until your system runs into two hard physical walls:</p>

<p><strong>Everyday analogy:</strong> Imagine a concert franchise with <strong>three stadium entrances in three different cities</strong> (Singapore, Virginia, Frankfurt) sharing <strong>one physical ticket ledger</strong> locked in a booth in Singapore. If every gate attendant in Frankfurt has to pick up a phone, call Singapore, wait for the clerk to flip to the right page, and hang up before opening the turnstile, every visitor waits forever. Worse: if 10,000 fans all hold the <em>same</em> corporate VIP pass (a hot key) and walk into 20 gates at once, the single clerk holding that VIP page cannot answer 20 phones fast enough — and if the phone cable snaps or stays on hold, every gate freezes!</p>

<ol>
  <li><strong>Wall 1 — Single-shard hot-key bottleneck (multi-node inside 1 region):</strong> Redis Cluster (<a href="/courses/redis/learn?lessonSlug=rd-11-4-cluster">Redis 11.4</a>) distributes <em>different</em> keys across shards, but <strong>one hot key</strong> (such as an enterprise tenant&#39;s shared API quota <code>rl:tenant:{ent_1}</code>, a viral shortened link&#39;s abuse counter, or a global LLM spend cap) always hashes to <strong>one single shard and one single CPU thread</strong>. A single Redis core handles roughly ~100k simple commands/sec in aggregate, so <code>100,000 QPS</code> spread evenly across <code>50</code> keys (<code>2,000 QPS/key</code>, as modeled in Demo 1 Part A) does <em>not</em> by itself saturate a shard — the bottleneck strikes when <strong>one single hot key</strong> concentrates <strong>tens of thousands of requests/sec</strong> onto a single shard, or executes heavier Lua scripts (such as sliding-window sorted-set operations or loops) plus TLS/network overhead while the other shards sit idle. Sending 100% of requests synchronously over TCP also adds <code>~0.5–1.5 ms</code> intra-region RTT (and <code>~1–3 ms</code> cross-AZ) to every single API call.</li>
  <li><strong>Wall 2 — Speed of light across regions (multi-region):</strong> Sending a synchronous TCP round trip from US-East or EU-West to a central Redis in Singapore takes <strong><code>~160–240 ms</code></strong> (<a href="/courses/cloud-aws/learn?lessonSlug=aws-0-3-ha-tang-toan-cau">AWS Global Infrastructure 0.3</a>). No faster CPU or smarter Lua script can beat the speed of light in fiber. A <strong><code>180 ms</code></strong> cross-region RTT is <strong><code>180×</code></strong> higher than a <code>1.0 ms</code> local RTT — instantly annihilating GateGuard&#39;s <code>p99 &lt; 2 ms</code> SLO!</li>
</ol>

<p>Look at the three architectural tiers we move through as scale and geography grow:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Tier A · Central Sync Lua</span><span class="lz-v">Every request calls 1 regional Redis Cluster synchronously. Exact (<code>0%</code> overshoot), <code>~0.5–2 ms</code> intra-region, but hits hot-key shard ceilings and cannot span regions synchronously.</span></div>
  <div class="lz-layer"><span class="lz-k">Tier B · Local + Periodic Sync / Leasing</span><span class="lz-v">Each app node decides in local RAM (<code>&lt; 0.05 ms</code>) and syncs batched deltas every <code>50–200 ms</code> (trading small <em>bounded overshoot</em> for <code>75–95%</code> fewer Redis calls) OR leases token chunks (trading small <em>under-utilization</em> for <code>0%</code> overshoot).</span></div>
  <div class="lz-layer"><span class="lz-k">Tier C · Multi-Region Active-Active</span><span class="lz-v">Each region runs its own regional Redis (keeping checks local instead of paying <code>180 ms</code> WAN RTT; target <code>&lt; 2 ms</code> intra-region) and exchanges per-region G-Counter CRDT updates asynchronously over WAN — or pins strict security/money endpoints to a home region.</span></div>
</div>

<p>Numbers before diagrams: Demo 1 (<code>chay/sysd-5-3-phan-tan/01-uoc-luong-va-dong-bo-cuc-bo.mjs</code>) first calculates the exact Redis command savings and theoretical overshoot window at <strong>100,000 QPS across 20 app nodes</strong> (Part A), then spins up a <strong>live Redis 8.2.2 server</strong> (port <code>18731</code>) shared by <strong>4 simulated app nodes</strong> facing <code>180</code> requests under <code>LIMIT = 100</code> (Part B) to compare <strong>Central Sync</strong>, <strong>Local + Periodic Delta Sync (<code>50 ms</code> and <code>200 ms</code>)</strong>, and <strong>Quota Leasing (<code>chunk = 10</code>)</strong> under both even and skewed traffic:</p>

<pre><code class="language-lua"><span class="tok-comment">-- chay/sysd-5-3-phan-tan/01-uoc-luong-va-dong-bo-cuc-bo.mjs</span>
<span class="tok-comment">-- Script 1: Additive Delta Sync (NEVER overwrite with SET; always INCRBY delta!)</span>
local key = KEYS[1]
local delta = tonumber(ARGV[1])
local ttlMs = tonumber(ARGV[2])
local cur
if delta &gt; 0 then
  cur = redis.call(&#39;INCRBY&#39;, key, delta)
  if redis.call(&#39;PTTL&#39;, key) == -1 then
    redis.call(&#39;PEXPIRE&#39;, key, ttlMs)
  end
else
  cur = tonumber(redis.call(&#39;GET&#39;, key)) or 0
end
return cur

<span class="tok-comment">-- Script 2: Quota Leasing / Token Chunking (borrow up to &#39;want&#39; tokens atomically)</span>
local used = tonumber(redis.call(&#39;GET&#39;, KEYS[1])) or 0
local avail = tonumber(ARGV[1]) - used
if avail &lt;= 0 then return {0, used} end
local grant = math.min(tonumber(ARGV[2]), avail)
local nxt = redis.call(&#39;INCRBY&#39;, KEYS[1], grant)
if redis.call(&#39;PTTL&#39;, KEYS[1]) == -1 then redis.call(&#39;PEXPIRE&#39;, KEYS[1], tonumber(ARGV[3])) end
return {grant, nxt}</code></pre>

<div class="out">=== PHAN A: UOC LUONG NHIEU NUT, DONG BO DINH KY &amp; DO TRE XUYEN VUNG ===
Gia dinh: Dinh 100,000 QPS | 20 app node | 50 hot key | RTT noi vung 1.0 ms | RTT xuyen vung 180 ms
- 100% Central Sync (moi req -&gt; Redis): 100,000 lenh Redis/s | +1.0 ms (noi vung) hoac +180 ms (xuyen vung, gap 180x!)
Chu ky sync (ms) | Luot flush/s (pipelined) | Lenh INCRBY/s (50 key) | Giam lenh so voi 100k | Vuot nguong ly thuyet (~2000 QPS/key)
--------------------------------------------------------------------------------------------------------------------------------------
              50 |                      400 |                  20000 |                -80.0% | ~+100 req (trong 1 chu ky sync)
             100 |                      200 |                  10000 |                -90.0% | ~+200 req (trong 1 chu ky sync)
             200 |                      100 |                   5000 |                -95.0% | ~+400 req (trong 1 chu ky sync)
             500 |                       40 |                   2000 |                -98.0% | ~+1000 req (trong 1 chu ky sync)
            1000 |                       20 |                   1000 |                -99.0% | ~+2000 req (trong 1 chu ky sync)
=&gt; Nhan xet: Chi flush dirty key (delta &gt; 0) va pipelining cho hot key; chu ky sync cang dai cang tiet kiem Redis nhung vuot nguong cang lon!

=== PHAN B: DO THAT 4 APP NODE CHUNG 1 REDIS 8.2.2 (HAN MUC = 100, TONG = 180 REQ) ===
Co che                          | Cho qua | Chan 429 | Chenh han muc | Lenh Redis | Giam lenh | p50(ms) | p99(ms)
--------------------------------------------------------------------------------------------------------------------
1. Central Sync (moi req)       |     100 |       80 |      0 (0.0%) |        180 |      0.0% |   0.156 |   0.414
2. Local + Sync (50 ms)         |     112 |       68 |  +12 (+12.0%) |         44 |     75.6% |   0.000 |   0.004
3. Local + Sync (200 ms)        |     150 |       30 |  +50 (+50.0%) |         12 |     93.3% |   0.000 |   0.009
4a. Leasing deu tai (chunk=10)  |     100 |       80 |      0 (0.0%) |         14 |     92.2% |   0.000 |   0.344
4b. Leasing lech tai (chunk=10) |      73 |      107 |  -27 (-27.0%) |         11 |     93.9% |   0.000 |   0.127
- Leasing deu tai:  Redis da cap = 100, token ket (stranded) = 0
- Leasing lech tai: Redis da cap = 100, token ket (stranded) o node vang = 27 (chan som 27 req hop le!)</div>

<p>Measured in a single live run on the authoring machine (macOS arm64, Node 26.8.1, Redis 8.2.2 over <code>127.0.0.1</code> — exact timings and sync-boundary counts vary slightly per run and machine). Those five rows in Part B distill nearly everything senior engineers debate in distributed rate-limiter design reviews:</p>

<ul>
  <li><strong>Central Sync (row 1)</strong> is exact (<code>100/180</code>, <code>0.0%</code> deviation) but pays <code>180</code> Redis commands (<code>0%</code> reduction) and network latency on every single call (<code>p50 = 0.156 ms</code>, <code>p99 = 0.414 ms</code> on loopback — in real cloud VPCs, <code>~0.8–2.0 ms</code>).</li>
  <li><strong>Local + Periodic Sync at <code>50 ms</code> (row 2)</strong> slashes Redis calls by <strong><code>75.6%</code></strong> (<code>44</code> vs <code>180</code>) and drops app check latency to pure RAM (<strong><code>p99 = 0.004 ms</code></strong>), at the price of <strong><code>+12</code> requests (<code>+12.0%</code>)</strong> slipping through during the <code>50 ms</code> sync gap.</li>
  <li><strong>Stretching sync to <code>200 ms</code> (row 3)</strong> cuts Redis calls by <strong><code>93.3%</code></strong> (just <code>12</code> calls!), but widens the blind window so overshoot jumps to <strong><code>+50</code> (<code>+50.0%</code>)</strong>!</li>
  <li><strong>Quota Leasing with <code>chunk = 10</code> (rows 4a &amp; 4b)</strong> flips the trade-off completely: it cuts Redis calls by <strong><code>92.2%</code></strong> (<code>14</code> calls) with <strong>strictly <code>0.0%</code> overshoot</strong> (total leased across all 4 nodes can <em>never</em> exceed <code>100</code>!). Under even load (<code>4a</code>), all <code>100</code> tokens are used (<code>stranded = 0</code>). Under skewed load (<code>4b</code>, where Nodes 1–3 each receive just 1 request and Node 0 gets the rest), Nodes 1–3 each hoard <code>9</code> unused leased tokens (<code>27</code> stranded tokens total), causing Node 0 to reject <strong><code>27</code> legitimate requests early (<code>-27.0%</code> under-utilization)</strong>!</li>
</ul>

<h3>2. Local counting + periodic sync vs. quota leasing: designing the math of bounded overshoot</h3>

<p>How does <strong>local counting + periodic sync</strong> actually stay consistent across 20 app servers without losing updates? Trace the exact 4-step lifecycle:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1 · RAM Check</span><span class="lz-t">Zero-network decision</span><span class="lz-d">Each node stores <code>knownGlobal</code> (last value returned by Redis) and <code>pendingDelta</code> (unflushed local accepts). If <code>knownGlobal + pendingDelta &gt;= LIMIT</code>, return <code>429</code> immediately in RAM.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2 · Local Buffer</span><span class="lz-t">Accumulate additive delta</span><span class="lz-d">When under the limit, increment <code>pendingDelta += cost</code> in RAM and serve <code>200 OK</code> in ~<code>0.005 ms</code>. Never wait for Redis on the hot path.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3 · Hybrid Flush</span><span class="lz-t">Timer OR threshold trigger</span><span class="lz-d">Every <code>Δt</code> ms (e.g., <code>50–100 ms</code>) — <em>or</em> early when <code>pendingDelta &gt;= flushThreshold</code> — swap <code>delta = pendingDelta; pendingDelta = 0</code> and pipeline <code>INCRBY key delta</code> for <strong>dirty keys only</strong>.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4 · Refresh View</span><span class="lz-t">Update <code>knownGlobal</code></span><span class="lz-d">Redis returns the new global sum (<code>cur</code>), which includes deltas from all other 19 nodes. The node updates <code>knownGlobal = cur</code> and immediately stops accepting once <code>cur &gt;= LIMIT</code>.</span></div>
</div>

<p>Two mathematical rules govern how much overshoot you accept:</p>

<ol>
  <li><strong>Steady-rate overshoot bound:</strong> If a hot key receives global traffic at rate <code>λ</code> (req/s) across <code>N</code> nodes with sync period <code>Δt</code> (seconds), then between the instant the real global count hits <code>LIMIT</code> and the instant the next flush completes, roughly <strong><code>Overshoot ≈ λ × Δt</code></strong> additional requests can slip through. Check Demo 1 Part A: at <code>λ = 2,000 QPS/key</code>, <code>Δt = 50 ms</code> yields <code>~+100</code> requests (<code>+5%</code> of a 2,000 req/s budget); <code>Δt = 500 ms</code> yields <code>~+1,000</code> requests (<code>+50%</code>).</li>
  <li><strong>Always send additive deltas (<code>INCRBY</code>), never absolute totals (<code>SET</code>):</strong> If Node A and Node B both read <code>knownGlobal = 80</code>, accept <code>5</code> local requests, and run <code>SET key 85</code>, one overwrites the other and 5 requests vanish forever! Using <code>INCRBY key 5</code> makes updates <strong>commutative</strong> (<code>80 + 5 + 5 = 90</code> in any arrival order).</li>
</ol>

<div class="pitfall co-tieu-de"><p><strong>Trap 1 — flushing cold keys on a timer actually DOUBLES Redis load!</strong> Look at the arithmetic when <code>HOT_KEYS</code> grows from <code>50</code> to <code>500</code> across <code>20</code> app nodes flushing every <code>50 ms</code> (<code>20 flushes/s</code>):</p>
<p><code>20 nodes × 20 flushes/s × 500 keys = 200,000 cmds/s</code><br>vs. <code>100,000 QPS</code> direct Central Sync ⇒ <strong><code>2×</code> worse</strong> than not batching at all!</p>
<p><strong>Fix:</strong> Track a <code>dirtyKeys</code> Set on each node and only flush keys with <code>pendingDelta &gt; 0</code> — and only enable local batching for keys exceeding a high-QPS threshold (cold keys stay simple 1-RTT Lua).</p></div>

<div class="pitfall co-tieu-de"><p><strong>Trap 2 — start-of-window bursts multiply overshoot by <code>N</code> nodes!</strong> Suppose <code>LIMIT = 100</code>, you run <code>N = 20</code> app nodes, and a bot fires <code>100</code> requests into every node during the first <code>10 ms</code> <em>before</em> the first <code>50 ms</code> timer fires:</p>
<p>Every node still sees <code>knownGlobal = 0</code> and accepts <code>100</code> locally ⇒<br><code>20 nodes × 100 req = 2,000</code> requests slip through (<strong><code>20× LIMIT</code></strong>, not "slight" overshoot!).</p>
<p><strong>Fix:</strong> Add a <strong>hybrid early-flush threshold</strong>: <code>flushThreshold = max(1, floor(remaining / N))</code>. With <code>remaining = 100</code> and <code>N = 20</code>, <code>flushThreshold = max(1, floor(100 / 20)) = 5</code>: as soon as any node accepts <code>5</code> requests, it flushes immediately instead of waiting for the <code>50 ms</code> timer, capping the initial burst near <code>20 × 5 = 100</code>. Alternatively, use <strong>Quota Leasing</strong> with <strong>adaptive chunk shrinking</strong> (lease <code>chunk = 10</code> while quota is plentiful; shrink toward <code>chunk = 1</code> once <code>remaining &lt; N × chunk</code>, e.g., <code>&lt; 40</code> for <code>4</code> nodes) to keep <code>0%</code> overshoot <em>and</em> minimal stranded tokens.</p></div>

<p>Compare the four multi-node coordination strategies side by side before picking one for each endpoint:</p>

<table>
  <thead>
    <tr>
      <th>Strategy</th>
      <th>Hot-path latency</th>
      <th>Redis ops saved</th>
      <th>Overshoot risk</th>
      <th>Under-utilization risk</th>
      <th>Best fit in GateGuard</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Central Sync Lua</strong></td>
      <td>1 intra-region RTT (<code>~0.5–2 ms</code>)</td>
      <td><code>0%</code></td>
      <td><strong><code>0%</code> (exact)</strong></td>
      <td><code>0%</code></td>
      <td>Normal per-user keys, login, OTP, billing mutations</td>
    </tr>
    <tr>
      <td><strong>Local + Periodic Delta Sync</strong></td>
      <td>RAM only (<code>&lt; 0.05 ms</code>)</td>
      <td><code>75–95%</code> (hot keys)</td>
      <td><strong>Bounded (<code>~λ × Δt</code>)</strong></td>
      <td><code>0%</code></td>
      <td>High-QPS public reads, search, viral links, soft API quotas</td>
    </tr>
    <tr>
      <td><strong>Hybrid Sync (Timer + Threshold)</strong></td>
      <td>RAM (early flush on bursts)</td>
      <td><code>70–90%</code></td>
      <td><strong>Tightly bounded</strong></td>
      <td><code>0%</code></td>
      <td>Hot tenant quotas where burst spikes cannot wait for <code>Δt</code></td>
    </tr>
    <tr>
      <td><strong>Quota Leasing (Adaptive Chunk)</strong></td>
      <td>RAM for <code>(chunk-1)/chunk</code> reqs</td>
      <td><code>85–95%</code> (chunk 10–20)</td>
      <td><strong><code>0%</code> (strict ceiling)</strong></td>
      <td><strong>Small (stranded tokens on idle nodes)</strong></td>
      <td>Paid API tiers / LLM credit caps where <em>never</em> exceeding cap matters most</td>
    </tr>
  </tbody>
</table>

<h4>Two production workhorses interviewers ask even more often: Hot-Key Sharding &amp; Envoy Global Rate Limit Service</h4>

<p>Before jumping to multi-region CRDTs, know two techniques that come up constantly in real production systems and system-design interviews:</p>

<ul>
  <li><strong>Hot-Key Sharding (<code>K</code> Sub-Counters across Redis Cluster):</strong> When a <em>single</em> key hits tens of thousands of QPS on one Redis shard, split it into <code>K</code> sub-keys hashed across different cluster slots — e.g., <code>rl:tenant_ent1:0</code> through <code>rl:tenant_ent1:(K-1)</code> (do <em>not</em> wrap the common prefix in <code>{...}</code> hash tags, or all sub-keys land back on the same shard!). There are two ways to read/enforce it:
    <ul>
      <li><em>Per-shard static budget (<code>LIMIT / K</code>):</em> Each request picks a random shard <code>i</code> in <code>0..K-1</code> and runs a single-key Lua check against <code>LIMIT / K</code>. Write throughput scales <code>K×</code> with zero cross-shard reads, but small limits suffer random-draw skew (one shard fills early while another still has room — a trade-off similar to stranded tokens in Quota Leasing).</li>
      <li><em>Random write + sum on read (or async rollup):</em> Each write increments a random sub-key, while enforcement sums all <code>K</code> sub-keys (<code>K</code> scatter-gather reads) or reads a periodically aggregated summary key (reintroducing small sync lag).</li>
    </ul>
    <strong>Trade-off vs. Quota Leasing / Local Batching:</strong> Key sharding removes <em>single-shard Redis CPU saturation</em> while keeping app pods completely stateless, but every request still pays <strong>1 Redis network RTT</strong>. Local Batching and Quota Leasing cut <em>both</em> Redis CPU and request-path network RTTs by holding state in app RAM — at the cost of per-pod state (overshoot or stranded tokens). Large systems often combine both when a single global key is huge.
  </li>
  <li><strong>Envoy Global Rate Limit Service (Lyft&#39;s production architecture):</strong> Rather than re-implementing rate-limit logic inside every microservice, many companies enforce limits at the proxy/service-mesh layer using <strong>Envoy Proxy</strong> + a horizontally scaled stateless <strong>Global Rate Limit Service</strong> (originally open-sourced by Lyft) backed by Redis. On each request, Envoy sends a lightweight gRPC <code>ShouldRateLimit</code> check to the rate-limit service (with a tight timeout, e.g., <code>20 ms</code>) and pairs it with Envoy&#39;s built-in <strong>Local Rate Limiter</strong> (an in-process token bucket per Envoy instance) as a fast first line of defense or fallback. Each route configures <code>failure_mode_deny: false</code> (fail-open to local/allow) or <code>true</code> (fail-closed) when the global service or Redis is unavailable.</li>
</ul>

<h3>3. Multi-region rate limiting: beating the 180 ms speed-of-light wall with a 3-Redis G-Counter CRDT</h3>

<p>Once <strong>LinkScale</strong> or <strong>LabFlow AI</strong> serves users simultaneously in <strong>Singapore (SG)</strong>, <strong>US-East (US)</strong>, and <strong>EU-West (EU)</strong>, you cannot point US and EU app servers at a single Singapore Redis: every request would pay <strong><code>~180 ms</code></strong> WAN RTT just to ask permission! There are four production patterns for multi-region rate limiting:</p>

<ol>
  <li><strong>Sticky-to-Home-Region Routing (Cell-Based Pinning):</strong> Route each tenant or user to one home region (just like AWS Cell-Based Architecture in <a href="/courses/system-design/learn?lessonSlug=sysd-2-5-shard-multiregion">Lesson 2.5</a>). Inside that region, normal Central Sync Lua gives <code>0%</code> overshoot and intra-region latency with zero cross-region chatter. What happens when a user whose home region is Singapore travels to Europe? Their request first lands at the nearest edge <strong>PoP</strong> (<em>Point of Presence</em> — a local CDN/edge datacenter) chosen by <strong>GeoDNS</strong> (DNS returning the IP geographically closest to the client) or <strong>Anycast</strong> (multiple global locations advertising the same IP so network routing picks the nearest one); the edge reads the user&#39;s home-region mapping (from a token claim, cookie, or replicated directory) and forwards the request back to Singapore — so a roaming user pays one extra WAN hop to keep their quota strictly consistent in one place. Limitation: does not apply to unauthenticated global IPs or multi-continent enterprise API keys served active-active at every PoP.</li>
  <li><strong>Independent Regional Limits (No Sync):</strong> Each region enforces the full <code>LIMIT</code> independently. Zero cross-region traffic, zero false rejections for single-region users — but a distributed client or botnet hitting <code>R = 3</code> regions gets <strong><code>3× LIMIT</code></strong> (<code>+200%</code> breach!).</li>
  <li><strong>Static Quota Split (<code>LIMIT / R</code> per region):</strong> Divide <code>LIMIT = 60</code> into <code>20</code> in SG, <code>20</code> in US, <code>20</code> in EU. Within a single time-aligned window, global overshoot is zero — <strong>but</strong> a normal user in Vietnam hitting only Singapore gets throttled after just <code>20</code> requests (<strong><code>66.7%</code> false rejection!</strong>), and if each region starts its own <code>PEXPIRE</code> timer independently upon first arrival, skewed window resets across SG/US/EU can still leak extra requests across boundary edges unless keys are bucketed by absolute time. Only workable if a control plane dynamically rebalances shares based on live regional traffic ratios.</li>
  <li><strong>Regional Redis + Async G-Counter CRDT Sync (Active-Active Eventual Limit):</strong> Each region enforces locally against its own regional Redis (avoiding the <code>180 ms</code> WAN round trip!), storing a Hash with one field per region (<code>{SG: c1, US: c2, EU: c3}</code>) — a classic <strong>Grow-only Counter CRDT (Conflict-Free Replicated Data Type — a data structure whose state can merge across replicas without coordination or conflicts)</strong>. Every <code>SYNC_MS</code>, a lightweight background syncer runs a <strong>periodic broadcast to peer regions</strong> carrying each region&#39;s own counter, and peers merge using <strong><code>max(current, incoming)</code></strong>.</li>
</ol>

<p>Why is <code>max(current, incoming)</code> so important on a messy WAN? Because cross-ocean packets can arrive <strong>duplicated</strong> or <strong>out of order</strong>. Take a concrete numeric example: suppose SG receives a newer snapshot <code>US = 25</code> first, and 40 ms later an older delayed packet <code>US = 10</code> arrives. Plain <code>HSET</code> would overwrite <code>25</code> back down to <code>10</code> and reopen the gate! With <code>max()</code>, SG computes <code>max(25, 10) = 25</code> and keeps <code>25</code>. That single operation gives three mathematical guarantees that make all 3 regions converge to the exact same state regardless of packet chaos: <strong>idempotent</strong> (receiving <code>US = 25</code> twice gives <code>max(25, 25) = 25</code> — repeating a message changes nothing), <strong>commutative</strong> (<code>max(10, 25) = max(25, 10) = 25</code> — arrival order does not matter), and <strong>associative</strong> (<code>max(max(10, 25), 18) = max(10, max(25, 18)) = 25</code> — grouping order does not matter).</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1. Local Regional Hit</span><span class="lz-t">Check &amp; increment in SG (local Redis)</span><span class="lz-d">SG Lua sums <code>HVALS</code> (<code>SG + US + EU</code>). If <code>&lt; 60</code>, runs <code>HINCRBY key SG 1</code> locally and returns <code>200 OK</code> immediately — never waiting for US or EU.</span></div>
  <div class="lz-step"><span class="lz-k">2. Async WAN Broadcast</span><span class="lz-t">Periodic broadcast to peers every <code>60 ms</code></span><span class="lz-d">A background syncer reads SG&#39;s own counter (<code>HGET key SG</code>) and periodically broadcasts it over WAN (<code>~90 ms</code> one-way / <code>~180 ms</code> RTT) to US and EU.</span></div>
  <div class="lz-step"><span class="lz-k">3. Monotonic Merge</span><span class="lz-t">Peer runs <code>max(cur, incoming)</code></span><span class="lz-d">US and EU execute <code>crdtMerge</code> Lua: update <code>SG</code> field only if <code>incoming &gt; cur</code> (e.g., receiving <code>25</code> then <code>10</code> keeps <code>25</code>). Duplicate or stale WAN packets are harmlessly ignored.</span></div>
  <div class="lz-step"><span class="lz-k">4. Global Convergence</span><span class="lz-t">All 3 regions close the gate</span><span class="lz-d">Once <code>SG + US + EU &gt;= 60</code> in each regional Hash, all 3 regions return <code>429</code> locally — capping multi-region overshoot near the physics floor of WAN transit + sync interval.</span></div>
</div>

<p>Let us prove this on <strong>three real, independent Redis 8.2.2 servers</strong> (ports <code>18732</code> SG, <code>18733</code> US, <code>18734</code> EU)! Demo 2 (<code>chay/sysd-5-3-phan-tan/02-da-vung-va-vuot-nguong.mjs</code>) runs both a <strong>single-region user (60 reqs to SG)</strong> and a <strong>3-region distributed flood (120 reqs across SG/US/EU)</strong> under <code>GLOBAL_LIMIT = 60</code> with <code>SYNC_MS = 60 ms</code> and <code>WAN_ONEWAY_MS = 90 ms</code> (<code>~180 ms</code> RTT):</p>

<pre><code class="language-lua"><span class="tok-comment">-- chay/sysd-5-3-phan-tan/02-da-vung-va-vuot-nguong.mjs (Regional G-Counter CRDT Lua)</span>
<span class="tok-comment">-- 1. Regional check: sum all regions in Hash, increment ONLY myRegion</span>
local vals = redis.call(&#39;HVALS&#39;, KEYS[1])
local total = 0
for i = 1, #vals do total = total + (tonumber(vals[i]) or 0) end
if total &gt;= tonumber(ARGV[2]) then return {0, total} end
redis.call(&#39;HINCRBY&#39;, KEYS[1], ARGV[1], 1)
if redis.call(&#39;PTTL&#39;, KEYS[1]) == -1 then redis.call(&#39;PEXPIRE&#39;, KEYS[1], tonumber(ARGV[3])) end
return {1, total + 1}

<span class="tok-comment">-- 2. Peer CRDT merge: monotonic max() prevents stale/reordered WAN packets from overwriting</span>
local cur = tonumber(redis.call(&#39;HGET&#39;, KEYS[1], ARGV[1])) or 0
if tonumber(ARGV[2]) &gt; cur then
  redis.call(&#39;HSET&#39;, KEYS[1], ARGV[1], ARGV[2])
  if redis.call(&#39;PTTL&#39;, KEYS[1]) == -1 then redis.call(&#39;PEXPIRE&#39;, KEYS[1], tonumber(ARGV[3])) end
  return tonumber(ARGV[2])
end
return cur</code></pre>

<div class="out">=== PHAN A: SO SANH 3 KIEN TRUC TREN 3 MAY CHU REDIS 8.2.2 THAT (SG / US / EU, LIMIT = 60) ===
Cau hinh: Kich ban A = 60 req vao rieng SG | Kich ban B = 120 req rai deu 3 vung | Sync = 60 ms | WAN 1 chieu = 90 ms (RTT ~180 ms)
Kien truc                           | 1-vung (SG) | Chan oan | 3-vung (qua) | Vuot nguong   | p99 cuc bo
----------------------------------------------------------------------------------------------------------
1. Doc lap (khong sync)             |      60/60 |        0 |      120/120 | +60 (+100.0%) |   0.202 ms
2. Chia cung (20/vung)              |      20/60 |       40 |       60/120 |      0 (0.0%) |   0.076 ms
3. CRDT Sync (60ms, WAN 90ms)       |      60/60 |        0 |       72/120 |  +12 (+20.0%) |   2.860 ms

=== PHAN B: CHI TIET HOI TU G-COUNTER CRDT TREN 3 REDIS (SG / US / EU) ===
- Phan bo request duoc cho qua: SG=24, US=24, EU=24 (tong = 72)
- So vong phat tin dinh ky WAN: 12 | Do tre p99 cua request (co nhieu loopback/timer): 2.860 ms (khong bao gio cho 180 ms RTT xuyen vung!)
- Trang thai Hash sau hoi tu: SG={"SG":"24","US":"24","EU":"24"} | US={"US":"24","SG":"24","EU":"24"} | EU={"EU":"24","SG":"24","US":"24"}
- Kiem chung CRDT chong goi tin nguoc thu tu / trung lap: nhan US=25 -&gt; 25, nhan goi cu US=10 -&gt; 25 (khong bi ghi de!), nhan lap US=25 -&gt; 25</div>

<p>Measured in a single live run across three local Redis 8.2.2 instances on the authoring machine (macOS arm64, Node 26.8.1 — exact <code>p99</code> and overshoot counts fluctuate slightly with OS timer jitter). Study the exact trade-off exposed by those three rows:</p>

<ul>
  <li><strong>No Sync (row 1):</strong> Legitimate SG users get full <code>60/60</code>, but a 3-region attacker blows straight through <code>120/120</code> (and could hit <code>180</code> = <code>3×</code> before all 3 regions fill!).</li>
  <li><strong>Static Split <code>20/region</code> (row 2):</strong> Stops the 3-region attacker at exact <code>60/120</code> (<code>0.0%</code> overshoot within this single window), <strong>but falsely rejects <code>40/60</code> (<code>66.7%</code>!)</strong> of a normal single-region user&#39;s requests in Singapore!</li>
  <li><strong>Regional Redis + Async G-Counter CRDT (row 3):</strong> Legitimate SG users get exact <strong><code>60/60</code> (<code>0</code> false rejections!)</strong>, no request ever waits for the <strong><code>180 ms</code> WAN RTT</strong>, the 3-region flood is capped at <strong><code>72/120</code> (<code>+12</code> = <code>+20.0%</code> bounded overshoot: <code>SG=24, US=24, EU=24</code>)</strong>, all three Redis hashes converge identically to <code>{"SG":"24","US":"24","EU":"24"}</code>, and the out-of-order test proves a stale <code>US=10</code> packet arriving after <code>US=25</code> is safely discarded (stays <code>25</code>)! <strong>Be honest about the measured <code>p99</code>:</strong> row 3 recorded <strong><code>2.860 ms</code></strong> — which actually <em>exceeds</em> GateGuard&#39;s <code>2 ms</code> SLO! That spike is single-process Node.js event-loop, <code>Promise.all</code>, and background timer noise from simulating all 3 regions and WAN broadcasts on loopback inside one process (notice standalone local Lua calls in rows 1–2 took <code>0.202 ms</code> and <code>0.076 ms</code>). Treat row 3 as proof that requests bypass the <code>180 ms</code> WAN RTT by ~60×, not as a loopback benchmark proving <code>&lt; 2 ms</code>.</li>
</ul>

<div class="callout warn"><p><strong>Window-lifecycle warning (do NOT align multi-region windows by per-region <code>PEXPIRE</code>!):</strong> Notice that Demo 2 simplifies key naming to one fixed window where each region calls <code>PEXPIRE</code> on first write (and <code>crdtMerge</code> sets TTL on arrival). Across consecutive windows in production, SG, US, and EU would start and expire their TTLs at slightly different times — meaning one region can reset to <code>0</code> before peers finish syncing, breaking both Static Split&#39;s <code>0%</code> overshoot and CRDT&#39;s <code>+12 (+20.0%)</code> guarantee outside a single window! In production, always anchor keys to an <strong>absolute UTC epoch bucket</strong> by suffixing <code>floor(now / windowMs)</code> (for example, <code>rl:mr:{key}:28891680</code>), and use <code>PEXPIRE</code> strictly for garbage cleanup (e.g., <code>windowMs + 5000 ms</code>), never to define window boundaries.</p></div>

<p><strong>Key physics insight:</strong> In async multi-region sync, a rough order-of-magnitude upper bound on overshoot is <strong><code>~λ_global × (T_sync + WAN_oneway)</code></strong> (with <code>~λ_global × WAN_oneway</code> as the rough WAN-transit floor). To verify this cleanly without confounding variables, Practice Exercise 2 isolates one variable at a time: holding <code>WAN_ONEWAY_MS = 90</code> fixed while tripling broadcast frequency (<code>SYNC_MS: 60 → 20 ms</code>) pushes WAN broadcast rounds from <code>12</code> to <code>32</code> yet overshoot stays at <strong><code>+12 (+20.0%)</code></strong> (<code>72/120</code>); conversely, holding <code>SYNC_MS = 60</code> fixed while raising <code>WAN_ONEWAY_MS</code> from <code>90 → 150 ms</code> pushes overshoot straight from <strong><code>+12 (+20.0%)</code> to <code>+27 (+45.0%)</code></strong> (<code>87/120</code>, <code>SG=29, US=29, EU=29</code>)! Because <strong>WAN transit physics sets a hard lower bound</strong> that faster timers alone cannot beat, endpoints that genuinely require <strong><code>0%</code> global overshoot</strong> (such as 6-digit OTP verification or payment withdrawals) must either use <strong>home-region pinning</strong> or accept cross-region synchronous calls, while <strong>read/general APIs</strong> gladly accept bounded overshoot in exchange for avoiding <code>180 ms</code> cross-region waits.</p>

<h3>4. Fail-open vs. fail-closed when Redis dies — and the hidden killer: hanging Redis</h3>

<p>In <a href="/courses/api-design/learn?lessonSlug=api-12-5-chia-se">API &amp; System Design 12.4</a>, we saw LabFlow survive a clean <code>redis-cli shutdown nosave</code> by failing open to an in-memory bucket. At system-design scale, treating failure as a simple binary toggle (<em>"Should GateGuard fail-open or fail-closed?"</em>) causes two catastrophic production outages:</p>

<ol>
  <li><strong>Blind Fail-Open everywhere kills security &amp; wallets:</strong> If Redis dies for 10 minutes and every route blindly skips rate limiting, public catalog pages stay up — <em>great!</em> — while attackers brute-force <code>POST /otp/verify</code> and scrape <code>POST /ai/chat</code> for unlimited LLM bills!</li>
  <li><strong>Blind Fail-Closed everywhere blows your SLO:</strong> Returning <code>503</code> across the entire site during a 5-minute Redis Sentinel failover (<a href="/courses/redis/learn?lessonSlug=rd-11-3-sentinel">Redis 11.3</a>) burns more than 10% of a <code>99.9%</code> monthly error budget (<code>43.2 min/month</code>, <a href="/courses/system-design/learn?lessonSlug=sysd-1-4-slo-budget">Lesson 1.4</a>) — turning an auxiliary rate-limiter hiccup into a full site outage!</li>
</ol>

<p><strong>Also expect minor counter rollback on Redis failover:</strong> Redis primary-to-replica replication is <strong>asynchronous</strong>. When Sentinel or Redis Cluster promotes a replica after a primary crashes, any counter increments accepted on the old primary during the replication-lag window (typically tens to hundreds of milliseconds) are lost — rolling counters slightly backward and briefly "gifting" callers extra quota. Accepting this small counter loss during a failover is <strong>intentional</strong>: a rate limiter is a protective control layer, not a financial ledger, so fast availability beats the latency and outage cost of synchronous replication (while money and OTP invariants still rely on transactional database checks or fail-closed controls).</p>

<p><strong>The Hidden Killer — Slow Failure (Hanging TCP / Blackhole) instead of Fast Crash:</strong> A clean Redis crash returns <code>ECONNREFUSED</code> in <code>&lt; 1 ms</code>. Real production Redis failures are far uglier: a network partition silently drops packets, an OOM host starts swapping to disk, or a bad script freezes the event loop. Your app sends a command and <strong>waits</strong>. Apply <strong>Little&#39;s Law</strong> (<a href="/courses/system-design/learn?lessonSlug=sysd-1-2-nut-that">Lesson 1.2</a>: <code>L = λ × W</code>): suppose your API serves <code>λ = 1,000 req/s</code> and you configure <strong>no command timeout</strong> (the Node.js <code>ioredis</code> client sets <em>no</em> default <code>commandTimeout</code>, so hung commands wait until an outer HTTP/socket timeout — say <code>W = 10 s</code> as an illustration; worse, <code>ioredis</code> defaults its client option <code>enableOfflineQueue</code> to <code>true</code> and queues commands in RAM indefinitely while disconnected!). Then <strong><code>1,000 × 10 = 10,000</code> in-flight requests pile up simultaneously</strong>, exhausting sockets and memory and crashing every Node.js pod — even though you thought you wrote "fail-open"!</p>

<p>The production answer is a <strong>3-part resilience architecture</strong>: (1) <strong>Classify endpoints into 3 failure tiers</strong>, (2) configure aggressive <code>ioredis</code> client options (short <code>commandTimeout</code>, <code>maxRetriesPerRequest: 1</code>, and <code>enableOfflineQueue: false</code>), and (3) wrap every Redis call in a <strong>3-state Circuit Breaker</strong> paired with a <strong>bounded-LRU local fallback limiter</strong>:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">State 1 · CLOSED</span><span class="lz-t">Normal Redis Lua (<code>timeout = 30 ms</code>)</span><span class="lz-d">Every call goes to Redis Lua with <code>enableOfflineQueue: false</code>. Consecutive timeouts/errors increment <code>failures</code>. Once <code>failures &gt;= 3</code>, trip to <code>OPEN</code>.</span></div>
  <div class="lz-step"><span class="lz-k">State 2 · OPEN</span><span class="lz-t">Fast bypass in <code>&lt; 0.05 ms</code></span><span class="lz-d">Do <strong>not</strong> touch Redis during <code>cooldownMs</code>! Route directly to each endpoint&#39;s fallback policy: Tier 1 degraded local cap, Tier 2 strict local cap, Tier 3 fail-closed <code>503</code>.</span></div>
  <div class="lz-step"><span class="lz-k">State 3 · HALF-OPEN</span><span class="lz-t">Send 1 single probe</span><span class="lz-d">After <code>cooldownMs</code> expires, let exactly <strong>one</strong> request test Redis (others keep using fallback). Success ⇒ reset to <code>CLOSED</code>; failure ⇒ snap back to <code>OPEN</code> for another cooldown.</span></div>
  <div class="lz-step"><span class="lz-k">Guard · Bounded LRU</span><span class="lz-t">Prevent fallback OOM</span><span class="lz-d">Cap the in-memory fallback <code>Map</code> at <code>MAX_LOCAL_KEYS</code> (evicting least-recently-used keys) so an IP-spoofing flood during a Redis outage can never OOM-kill Node.js.</span></div>
</div>

<table>
  <thead>
    <tr>
      <th>Endpoint Tier</th>
      <th>Examples (LabFlow / <code>cuongthai.com</code>)</th>
      <th>Policy when Redis is DOWN</th>
      <th>Why this trade-off wins</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Tier 1 · Public / Core Reads</strong></td>
      <td><code>GET /labs</code>, <code>GET /courses</code>, <code>GET /feed</code></td>
      <td><strong>Fail-open + Degraded Local Limiter</strong> (e.g., <code>limit / N</code> per pod in bounded LRU)</td>
      <td>Keeps the site 100% available for real users while still blocking obvious single-pod floods.</td>
    </tr>
    <tr>
      <td><strong>Tier 2 · Cost-Bearing / Heavy Writes / Auth</strong></td>
      <td><code>POST /ai/chat</code>, <code>POST /auth/login</code>, <code>POST /export-pdf</code></td>
      <td><strong>Degraded Strict Local Cap</strong> (e.g., <code>1–2 req/min/pod</code> for AI; strict per-IP + per-account local cap for login) + hard daily spend guard</td>
      <td>Explicit trade-off: keeps logins and light AI usage alive instead of locking out every legitimate user during a Redis blip (which would burn your SLO just like blind fail-closed!), while tightly capping brute-force and LLM spend.</td>
    </tr>
    <tr>
      <td><strong>Tier 3 · High-Risk Security / Money</strong></td>
      <td><code>POST /otp/verify</code>, <code>POST /payments/charge</code></td>
      <td><strong>Fail-Closed (<code>503</code> + <code>Retry-After</code>)</strong> or secondary DB/edge check</td>
      <td>Brief unavailability on narrow high-risk endpoints beats letting an attacker brute-force 6-digit OTPs or drain wallets unchecked.</td>
    </tr>
  </tbody>
</table>

<p>Demo 3 (<code>chay/sysd-5-3-phan-tan/03-redis-chet-fail-open-closed-cb.mjs</code>) proves all three parts live: Part A starts a real <strong>blackhole TCP server</strong> (port <code>18736</code> — accepts sockets and stays completely silent!) to expose the hanging-Redis trap; Part B kills and restarts a <strong>real Redis 8.2.2 server</strong> (port <code>18735</code>) across all 3 endpoint tiers and watches automatic <code>HALF-OPEN → CLOSED</code> recovery; Part C floods <code>10,000</code> spoofed IPs into <code>BoundedLocalLimiter(1000)</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sysd-5-3-phan-tan/03-redis-chet-fail-open-closed-cb.mjs (Production ioredis + Circuit Breaker)</span>
const redisClient = new Redis({
  host: &#39;127.0.0.1&#39;,
  port: REDIS_PORT,
  maxRetriesPerRequest: 1,     <span class="tok-comment">// do not retry 20 times on the hot path</span>
  connectTimeout: 100,         <span class="tok-comment">// fail TCP connect quickly</span>
  commandTimeout: 30,          <span class="tok-comment">// strict 30 ms per-command timeout</span>
  enableOfflineQueue: false,   <span class="tok-comment">// CRITICAL: reject immediately if disconnected instead of piling RAM</span>
  retryStrategy: (times) =&gt; Math.min(times * 50, 150),
  lazyConnect: true,
});
redisClient.on(&#39;error&#39;, () =&gt; {}); <span class="tok-comment">// prevent Node Unhandled &#39;error&#39; event crash</span></code></pre>

<div class="out">=== PHAN A: BAY REDIS TREO (BLACKHOLE TCP, 15 REQ LIEN TIEP) ===
Co che                              | Goi Redis | Cho qua | Chan 429 | Tong tg(ms) | p50(ms) | p99(ms)
--------------------------------------------------------------------------------------------------------
1. Naive Fail-Open (200ms, no CB)   |        15 |      15 |        0 |      3036.5 |  202.24 |  204.70
2. Circuit Breaker (30ms, trip=3)   |         3 |       5 |       10 |        94.8 |    0.00 |   32.41
=&gt; Cat giam tong thoi gian cho loi: 32.0x | Trang thai cau dao cuoi: OPEN

=== PHAN B: GIET REDIS 8.2.2 THAT -&gt; FALLBACK 3 NHOM ENDPOINT -&gt; TU PHUC HOI ===
Giai doan      | Nhom endpoint               | Nguon xu ly | 200 OK | 429 RL | 503 Err | Cau dao
--------------------------------------------------------------------------------------------------
1. Redis UP    | Tier 1: GET /labs (read)    | Redis Lua   |      5 |      3 |       0 | CLOSED
1. Redis UP    | Tier 2: POST /ai/chat (LLM) | Redis Lua   |      5 |      3 |       0 | CLOSED
1. Redis UP    | Tier 3: POST /otp/verify    | Redis Lua   |      5 |      3 |       0 | CLOSED
2. Redis DOWN  | Tier 1: GET /labs (read)    | Local (3)   |      3 |      5 |       0 | OPEN
2. Redis DOWN  | Tier 2: POST /ai/chat (LLM) | Local (1)   |      1 |      7 |       0 | OPEN
2. Redis DOWN  | Tier 3: POST /otp/verify    | Fail-Closed |      0 |      0 |       8 | OPEN
3. Redis BACK  | Tier 3: POST /otp/verify    | Redis Lua   |      5 |      3 |       0 | CLOSED

=== PHAN C: CHONG TRAN RAM OOM CHO BO DEM CUC BO DU PHONG (BOUNDED LRU) ===
- Bom 10,000 IP gia lap luc Redis chet | Tran cau hinh MAX_LOCAL_KEYS = 1000
- So khoa thuc te trong Map: 1000 (khong tang vo han -&gt; chong Exited 137 OOMKilled!)</div>

<p>Measured in a single live run on the authoring machine (macOS arm64, Node 26.8.1, Redis 8.2.2 — exact millisecond totals vary slightly per run). Look at how decisively every piece pays off:</p>

<ul>
  <li><strong>Part A (Blackhole hanging Redis):</strong> Naive Fail-Open waited <code>~202 ms</code> on <em>every single request</em> (<code>3,036.5 ms</code> total, <code>0</code> blocked — wide open AND painfully slow!). With our <code>30 ms</code> Circuit Breaker (<code>trip = 3</code>), only the first 3 requests paid <code>~30 ms</code>; requests #4..#15 bypassed Redis in <code>0.00 ms</code> (<code>94.8 ms</code> total — <strong><code>32.0×</code> faster!</strong>) while the degraded local limiter still blocked <code>10/15</code> excessive calls!</li>
  <li><strong>Part B (Live Redis kill &amp; recovery):</strong> When Redis died, Tier 1 degraded gracefully (<code>3×200</code>, <code>5×429</code>), Tier 2 tightened LLM spend to <code>1×200</code> (<code>7×429</code>), and Tier 3 protected OTP with fail-closed (<code>8×503</code>). Once Redis returned and cooldown elapsed, the single <code>HALF-OPEN</code> probe succeeded and snapped the breaker back to <code>CLOSED</code> automatically — zero manual restarts needed.</li>
  <li><strong>Part C (Anti-OOM LRU bound):</strong> Even when bombarded with <code>10,000</code> spoofed IPs while Redis was down, <code>BoundedLocalLimiter</code> stayed strictly capped at <strong><code>1,000</code> keys</strong>.</li>
</ul>

<div class="note-ct"><p><strong>Real-world tie-in (<code>cuongthai.com</code>):</strong> This exact 3-state circuit-breaker pattern already runs in production on <code>cuongthai.com</code>&#39;s AI gateway: when an upstream LLM provider fails authentication (<code>401/403</code>), a circuit breaker rests that provider for <strong>10 minutes</strong> and sends one probe every <strong>30 seconds</strong> so the gateway recovers automatically once the provider is healthy, while routing users seamlessly to backup providers in the meantime. Likewise, <code>cuongthai.com</code> pairs its per-minute/per-day/per-IP AI rate limits with a two-tier daily spend guard (soft cap cuts background jobs, hard cap cuts all) — the exact philosophy behind Tier 2 strict degradation rather than blind fail-open on expensive AI routes.</p></div>

<h3>5. What if…? &amp; Attacker&#39;s perspective</h3>

<p>Attackers do not just send fast requests to one server — they specifically target the gaps created by distribution and failure modes. Walk through four real-world scenarios:</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Multi-Region Spray Attack (exploiting the WAN sync window)</div><div class="lz-nsub"><strong>Attack:</strong> A botnet rents cheap cloud proxies in SG, US, and EU to spray credential-stuffing or scraping traffic evenly across all regions inside the <code>Δt + WAN</code> sync gap, multiplying effective quota by up to <code>R×</code> if sync is slow or disabled. <strong>Defense:</strong> Keep sync intervals short (<code>50–100 ms</code>) for hot keys, layer global edge reputation filtering (Cloudflare/WAF in <a href="/courses/system-design/learn?lessonSlug=sysd-5-4-dat-dau">Lesson 5.4</a>), and pin security-critical auth/OTP keys to a strict home region or fail-closed policy.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Deliberately Killing Redis to Trigger Blind Fail-Open</div><div class="lz-nsub"><strong>Attack:</strong> An attacker floods high-cardinality unique keys (random query params, forged headers, rotating IPs) to exhaust Redis <code>maxmemory</code> or saturate its CPU, hoping the rate limiter trips into blind fail-open so their second wave can hammer <code>/otp/verify</code> or <code>/ai/chat</code> without limits. <strong>Defense:</strong> Isolate rate-limit Redis on its own dedicated instance/cluster (never share RAM with general cache), never use blind fail-open on Tier 2/3 routes, and enforce a bounded local fallback limiter on Tier 1/2 even when the circuit is <code>OPEN</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Fallback Map OOM Crash During a Redis Outage (<code>Exited 137</code>)</div><div class="lz-nsub"><strong>Attack / Failure:</strong> Redis goes down for 15 minutes during a traffic spike from hundreds of thousands of IPs. A naive <code>new Map()</code> fallback with no maximum size grows relentlessly until the Linux OOM killer terminates every Node.js container with <code>Exited (137)</code> (just like the real container OOM kills on <code>cuongthai.com</code>&#39;s 6 GB VPS when memory spiked!). <strong>Defense:</strong> Always bound local fallback structures with a strict LRU cap (verified in Demo 3 Part C) and TTL eviction so memory stays flat (e.g., <code>50,000</code> entries ≈ a few MB).</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Stale Pod Count <code>N</code> During Autoscaling or Split-Brain</div><div class="lz-nsub"><strong>What if:</strong> You hardcode degraded local limit = <code>LIMIT / 4</code> assuming 4 pods, then traffic spikes and Kubernetes autoscales to <code>20</code> pods right before Redis fails (or a network partition splits 10 pods from Redis). Suddenly the effective limit jumps <code>5×</code> — or if you hardcode <code>LIMIT / 20</code> when only 4 pods run at night, legit users get throttled to 20% quota! <strong>Defense:</strong> During normal operation, rely on centralized Redis delta sync or dynamic quota leasing (which do not depend on a hardcoded <code>N</code>); for degraded fallback, track approximate active pod count dynamically via short-TTL heartbeat keys (<code>rl:pods:{podId}</code>) refreshed while Redis is healthy and cached in RAM.</div></div></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — leaving <code>ioredis</code>&#39;s default <code>enableOfflineQueue: true</code> enabled on a rate limiter!</strong> When Redis disconnects, <code>ioredis</code> by default silently buffers every incoming command in a JavaScript array in Node.js memory waiting for Redis to come back. At <code>5,000 QPS</code> per pod, a 30-second Redis blip queues <strong><code>150,000</code> pending Promises</strong> in RAM, causes requests to hang until HTTP timeouts fire, and then blasts 150,000 stale rate-limit checks at Redis the exact millisecond it recovers — immediately knocking Redis down a second time (a classic <em>retry/replay storm</em>)! Always set <strong><code>enableOfflineQueue: false</code></strong>, <strong><code>maxRetriesPerRequest: 1</code></strong>, and a tight <strong><code>commandTimeout</code> (<code>20–50 ms</code>)</strong> on rate-limiter Redis clients — and remember that with <code>enableOfflineQueue: false</code>, your app must call <code>await redis.connect()</code> (or check <code>redis.status === &#39;ready&#39;</code>) before sending commands, letting the circuit breaker handle disconnected states cleanly.</p></div>

<h3>6. How companies do it in production</h3>

<p>Real-world production systems rarely chase "100% globally exact limits at zero latency" — physics forbids it. Here is how engineering teams write their Design Docs and ADRs for distributed rate limiters:</p>

<ul>
  <li><strong>Real-world industry references:</strong>
    <ul>
      <li><strong>Stripe Engineering (2017, <a href="https://stripe.com/blog/rate-limiters" target="_blank" rel="noopener">Scaling your API with rate limiters</a>):</strong> Explicitly runs Redis-backed rate limiters in <strong>fail-open</strong> mode when Redis fails so the rate limiter never becomes a single point of failure for API availability, paired with dark-launch (shadow mode) testing before enforcing rules.</li>
      <li><strong>AWS Cell-Based Architecture (<a href="https://docs.aws.amazon.com/wellarchitected/latest/reducing-scope-of-impact-with-cell-based-architecture/reducing-scope-of-impact-with-cell-based-architecture.html" target="_blank" rel="noopener">Well-Architected Whitepaper</a>):</strong> Isolates customers into independent cells/regions so a hot key, Redis failover, or circuit-breaker trip in one cell never cascades globally.</li>
      <li><strong>Google SRE Book (<a href="https://sre.google/sre-book/table-of-contents/" target="_blank" rel="noopener">Handling Overload &amp; Cascading Failures</a>):</strong> Emphasizes short timeouts, load shedding, and circuit breakers so a slow dependency fails fast instead of exhausting caller threads/sockets.</li>
    </ul>
  </li>
  <li><strong>Dedicated Redis cluster with <code>volatile-ttl</code> (never share with app cache, and avoid <code>noeviction</code>):</strong> Mixing rate-limit keys with general cache keys on a single Redis using <code>allkeys-lru</code> (<a href="/courses/redis/learn?lessonSlug=rd-9-2-day-khoa">Redis 9.2</a>) means a cache fill can silently evict active rate-limit counters and grant attackers infinite quota! Keep rate-limit state in a dedicated Redis cluster with <strong><code>volatile-ttl</code></strong> (since every rate-limiter key carries a TTL, Redis evicts soonest-to-expire counters first if memory ever spikes), ≥ <code>50%</code> RAM headroom, and proactive alerts on <strong><code>used_memory / maxmemory</code></strong> (e.g., warn at 70%, page at 80%). <strong>Why NOT <code>noeviction</code>?</strong> Under <code>noeviction</code>, hitting <code>maxmemory</code> makes every write command (<code>INCRBY</code>, <code>HINCRBY</code>) fail with an <code>OOM</code> error — which your rate limiter treats as a broken Redis and immediately drops into fail-open or fail-closed!</li>
  <li><strong>Separate policy by endpoint tier in config (not hardcoded):</strong> Store <code>{ tier, algorithm, syncMode, failPolicy, degradedLocalLimit }</code> in a hot-reloadable config table so on-call engineers can switch a single abusive endpoint from <code>degraded-local</code> to <code>fail-closed</code> during an incident without redeploying code.</li>
  <li><strong>Observability &amp; Alerts you must ship on Day 1:</strong> Track <code>ratelimit_redis_latency_ms</code> (p95/p99), <code>ratelimit_circuit_state</code> (<code>0=CLOSED, 1=OPEN, 2=HALF_OPEN</code> — page immediately if <code>OPEN</code> lasts &gt; 60 s!), <code>ratelimit_fallback_total{tier,policy}</code>, <code>ratelimit_sync_lag_ms</code>, <code>used_memory / maxmemory</code> on the dedicated Redis cluster, and <code>ratelimit_local_lru_evictions_total</code> (a spike in LRU evictions during an outage warns you an IP-flood is underway!).</li>
  <li><strong>Spring Boot / Java equivalent:</strong> In Spring Boot backends (such as LabFlow&#39;s Java services), pair <strong>Lettuce</strong>&#39;s short command timeout (e.g., <code>spring.data.redis.timeout=30ms</code>) with <strong>Resilience4j <code>CircuitBreaker</code></strong> and a bounded <strong>Caffeine</strong> local cache (<code>maximumSize(50_000)</code>) as the fallback method. <em>(Illustrative snippet below — not executed locally because this workspace has no Spring Boot Maven/Gradle project. Important behavioral difference vs. Demo 3: by default, Resilience4j trips on a <strong>failure rate</strong> over a <strong>sliding window</strong> — configured via <code>failureRateThreshold</code> and <code>slidingWindowSize</code>, recovering after <code>waitDurationInOpenState</code> — NOT on Demo 3&#39;s simple "3 consecutive errors" counter, so do not assume the two trip identically without explicit configuration.)</em></li>
</ul>

<pre><code class="language-java"><span class="tok-comment">// Illustrative Spring Boot + Resilience4j CircuitBreaker (not run locally; sliding-window failure-rate trigger)</span>
@CircuitBreaker(name = &quot;rateLimitRedis&quot;, fallbackMethod = &quot;fallbackCheck&quot;)
public LimitDecision checkDistributed(String key, EndpointTier tier) {
    <span class="tok-comment">// Runs atomic Lua EVALSHA via StringRedisTemplate with 30 ms Lettuce timeout</span>
    return redisLuaLimiter.evaluate(key, tier);
}

public LimitDecision fallbackCheck(String key, EndpointTier tier, Throwable ex) {
    if (tier == EndpointTier.SECURITY_CRITICAL) {
        return LimitDecision.serviceUnavailable(503, 5); <span class="tok-comment">// fail-closed for OTP / payments</span>
    }
    boolean ok = boundedCaffeineLocalLimiter.tryAcquire(key, tier.degradedLocalCap());
    return ok ? LimitDecision.allowDegraded() : LimitDecision.reject429();
}</code></pre>

<p>Next in <a href="/courses/system-design/learn?lessonSlug=sysd-5-4-dat-dau">Lesson 5.4</a>, we complete GateGuard&#39;s design by deciding <em>where</em> each layer lives — Cloudflare Edge vs nginx vs app middleware — and solving the real-IP-behind-proxy bug.</p>

<h3>7. What interviewers will ask</h3>

<ol>
  <li><strong>Intern / Fresher — "When Redis goes down, should our rate limiter fail-open or fail-closed?"</strong>
    <p><em>Model answer:</em> Never pick one blanket answer for the whole app — decide <strong>per endpoint tier</strong>. Public read routes (<code>GET /labs</code>, <code>GET /courses</code>) should <strong>fail-open with a degraded local in-memory limiter</strong> so a Redis blip does not take down the entire website. Cost-bearing routes (<code>POST /ai/chat</code>) should tighten to a strict local cap. Security-critical routes (<code>POST /otp/verify</code>, <code>POST /payments/charge</code>) should <strong>fail-closed (<code>503</code>)</strong> so attackers cannot brute-force OTPs during an outage. In Demo 3, all three policies ran simultaneously when Redis died and auto-recovered when Redis came back.</p>
    <p><em>Follow-up "why":</em> "Why add a local in-memory limiter instead of skipping rate limiting completely on fail-open?" → Because blind fail-open leaves your database and CPU defenseless against a bot flood during the outage; a bounded-LRU local limiter still caps obvious per-pod abuse in <code>&lt; 0.05 ms</code>.</p>
    <p><em>Common mistake:</em> Saying "always fail-closed for safety" (turning a 2-minute Redis failover into a 100% outage) or "always fail-open so users aren&#39;t blocked" (exposing OTP/LLM endpoints to unlimited abuse).</p>
  </li>
  <li><strong>1–2 years — "Why can &#39;fail-open&#39; still crash your entire Node.js API when Redis freezes instead of crashing cleanly?"</strong>
    <p><em>Model answer:</em> A clean crash returns <code>ECONNREFUSED</code> in <code>&lt; 1 ms</code>, whereas a network blackhole or swapping Redis <strong>hangs silently</strong> until timeout. By Little&#39;s Law (<code>L = λ × W</code>), if requests wait 5–10 seconds (or <code>ioredis</code> buffers them via default <code>enableOfflineQueue: true</code>), thousands of pending Promises pile up and exhaust sockets/RAM. In Demo 3 Part A against a real blackhole TCP server, Naive Fail-Open (<code>200 ms</code> timeout, no circuit breaker) stalled <code>15</code> requests for <strong><code>3,036.5 ms</code></strong> (<code>p50 = 202.24 ms</code>), whereas a <code>30 ms</code> timeout + <code>enableOfflineQueue: false</code> + <strong>Circuit Breaker</strong> (<code>trip = 3</code>) cut total wait time by <strong><code>32.0×</code></strong> down to <strong><code>94.8 ms</code></strong> (<code>p50 = 0.00 ms</code>)!</p>
    <p><em>Follow-up "why":</em> "How does the circuit breaker know when Redis is healthy again without flooding it?" → After <code>cooldownMs</code>, it enters <code>HALF-OPEN</code> and allows exactly <strong>one probe request</strong> to test Redis while all other traffic stays on fast local fallback; if the probe succeeds, it closes the circuit.</p>
    <p><em>Common mistake:</em> Forgetting to disable <code>enableOfflineQueue</code> in <code>ioredis</code> or forgetting to cap the fallback <code>Map</code> with LRU eviction (which OOM-kills Node.js under spoofed-IP traffic).</p>
  </li>
  <li><strong>2–3 years — "Compare Local Counting + Periodic Sync against Quota Leasing (Token Chunking) for a hot key shared across 20 app servers."</strong>
    <p><em>Model answer:</em> Both cut Redis calls by <code>75–95%</code> and serve most checks from RAM in <code>&lt; 0.05 ms</code>, but they trade opposite errors. <strong>Periodic Delta Sync</strong> (sending additive <code>INCRBY</code> every <code>Δt</code> ms) has <strong><code>0%</code> under-utilization</strong> but accepts <strong>bounded overshoot (<code>~λ × Δt</code>)</strong> — in Demo 1 across 4 nodes (<code>LIMIT = 100</code>), <code>50 ms</code> sync cut Redis calls <code>75.6%</code> with <code>+12%</code> overshoot, while <code>200 ms</code> cut calls <code>93.3%</code> with <code>+50%</code> overshoot. <strong>Quota Leasing</strong> (borrowing <code>chunk = 10</code> tokens atomically from Redis) guarantees <strong>strictly <code>0%</code> overshoot</strong> (<code>92.2%</code> fewer Redis calls), but under skewed traffic where idle nodes hoard unused chunks, Demo 1 measured <strong><code>27</code> stranded tokens (<code>-27%</code> false early blocking)</strong> — mitigated by shrinking chunk size dynamically as remaining quota drops.</p>
    <p><em>Follow-up "why":</em> "Why must Periodic Sync send <code>INCRBY delta</code> instead of <code>SET newTotal</code>?" → Because two nodes flushing concurrently would overwrite each other&#39;s increments (lost updates); additive deltas are commutative.</p>
    <p><em>Common mistake:</em> Flushing <em>every</em> key on a timer instead of tracking dirty keys (which increases Redis load when cold keys outnumber QPS — verified in Demo 1 when <code>HOT_KEYS = 500</code>).</p>
  </li>
  <li><strong>Senior (3+ years) — "Design GateGuard&#39;s rate limiter across 3 active-active regions (SG, US, EU) with a <code>p99 &lt; 5 ms</code> budget. How do you handle global quotas, packet reordering, and strict security routes?"</strong>
    <p><em>Model answer:</em> Never put a <code>~180 ms</code> cross-region Redis RTT on the request hot path. Run an independent regional Redis cluster in each region (local Lua avoids WAN waits) and split routes by consistency requirement: (a) <strong>Global general APIs &amp; tenant quotas</strong> use <strong>Regional Redis + Async G-Counter CRDT Hash sync</strong> (<code>{SG: c1, US: c2, EU: c3}</code>) with absolute epoch-aligned keys (<code>floor(now / windowMs)</code>), where each region only increments its own field (<code>HINCRBY</code>) and merges peer fields monotonically with <code>max(cur, incoming)</code> so duplicated or out-of-order WAN packets never corrupt state. In Demo 2 on 3 live Redis servers (<code>LIMIT = 60</code>, <code>60 ms</code> sync, <code>90 ms</code> one-way WAN), single-region users got exact <code>60/60</code> (<code>0</code> false blocks vs <code>40/60</code> rejected by static <code>LIMIT/3</code> split!), local latency never waited on WAN, and a 3-region flood was capped at <code>72/120</code> (<code>+20%</code> bounded overshoot vs <code>+100–200%</code> unsynced). (b) <strong>Strict security/money routes (OTP, payments)</strong> avoid async overshoot via <strong>home-region cell pinning</strong> (or synchronous check + fail-closed), while login uses a strict per-IP + per-account local cap on fallback so Redis blips do not lock out all users. (c) Pair every region&#39;s client with <code>30 ms</code> timeouts, <code>enableOfflineQueue: false</code>, a 3-state circuit breaker, bounded-LRU fallback, and dedicated <code>volatile-ttl</code> Redis clusters with <code>used_memory/maxmemory</code> alerts.</p>
    <p><em>Follow-up "why":</em> "If we shorten the cross-region broadcast interval from <code>60 ms</code> to <code>5 ms</code> (keeping WAN delay fixed at <code>90 ms</code>), can we reach near-zero overshoot globally?" → No: one-way fiber latency (<code>90–150 ms</code> across oceans) dominates! When we tested <code>SYNC_MS=5 WAN_ONEWAY_MS=90</code> in Demo 2, WAN broadcasts jumped 9× (<code>12 → 111</code> rounds), yet overshoot still could not drop below <code>+12 (+20.0%)</code> (<code>72/120</code>) because requests arriving during the <code>90 ms</code> flight time remain invisible to peers — physics sets a rough overshoot floor of <code>~λ × WAN_oneway</code>.</p>
    <p><em>Common mistake:</em> Proposing static <code>LIMIT / 3</code> splitting without noticing it falsely blocks 67% of normal single-region users, forgetting epoch-aligned window keys across regions, or proposing plain <code>HSET</code> replication without monotonic CRDT merging.</p>
  </li>
</ol>

<h3>8. Run it yourself step by step</h3>

<p>All three demos spin up clean temporary <code>redis-server</code> instances on <code>127.0.0.1</code> (ports <code>18731–18736</code>, zero disk files) and shut them down automatically in <code>finally</code>. Ensure you have <strong>Node 22+</strong> and <strong><code>redis-server</code></strong> on your <code>PATH</code> (macOS/Linux; WSL2 or Docker Redis on Windows), then run:</p>

<pre><code class="language-bash"><span class="tok-comment"># 1. Estimate 100k QPS sync math + compare Central Sync vs Local Periodic Sync vs Quota Leasing on Redis</span>
node chay/sysd-5-3-phan-tan/01-uoc-luong-va-dong-bo-cuc-bo.mjs

<span class="tok-comment"># 2. Spin up 3 live Redis servers (SG, US, EU) and compare No Sync vs Static Split vs G-Counter CRDT Sync</span>
node chay/sysd-5-3-phan-tan/02-da-vung-va-vuot-nguong.mjs

<span class="tok-comment"># 3. Test blackhole hanging-Redis trap, live Redis kill/recovery across 3 tiers, and bounded-LRU anti-OOM</span>
node chay/sysd-5-3-phan-tan/03-redis-chet-fail-open-closed-cb.mjs</code></pre>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
  <ol>
    <li><strong>Trigger the cold-key flush trap &amp; shrink stranded leasing tokens:</strong> Run <code>HOT_KEYS=500 LEASE_CHUNK=2 node chay/sysd-5-3-phan-tan/01-uoc-luong-va-dong-bo-cuc-bo.mjs</code>. Observe why naively flushing <code>500</code> keys every <code>50 ms</code> across <code>20</code> nodes produces <code>200,000 cmds/s</code> (<code>+100.0%</code> worse than Central Sync!), and compare how <code>LEASE_CHUNK=2</code> cuts stranded tokens in skewed load (row <code>4b</code>) from <code>27</code> down to <code>3</code> while increasing Redis commands from <code>11</code> to <code>51</code>.</li>
    <li><strong>Prove the speed-of-light floor with two controlled experiments (change ONE variable at a time!):</strong> First, hold WAN fixed at <code>90 ms</code> and triple broadcast frequency: run <code>SYNC_MS=20 WAN_ONEWAY_MS=90 node chay/sysd-5-3-phan-tan/02-da-vung-va-vuot-nguong.mjs</code> — notice WAN broadcast rounds jump from <code>12</code> to <code>32</code>, yet overshoot stays stuck around <code>+12 (+20.0%)</code> (<code>72/120</code>). Next, hold sync fixed at <code>60 ms</code> and raise one-way WAN delay: run <code>SYNC_MS=60 WAN_ONEWAY_MS=150 node chay/sysd-5-3-phan-tan/02-da-vung-va-vuot-nguong.mjs</code> — verify that isolating WAN alone pushes 3-region overshoot straight from <code>+12 (+20.0%)</code> up to <code>+27 (+45.0%)</code> (<code>87/120</code>, <code>SG=29, US=29, EU=29</code>), cleanly proving WAN transit time sets the physical floor.</li>
    <li><strong>Stress-test a harsher blackhole timeout and tighter LRU bound:</strong> Run <code>NAIVE_TIMEOUT_MS=400 CB_TIMEOUT_MS=20 FAIL_THRESHOLD=2 MAX_LOCAL_KEYS=250 node chay/sysd-5-3-phan-tan/03-redis-chet-fail-open-closed-cb.mjs</code>. Compare how total blocking time drops by <code>&gt;100×</code> with the Circuit Breaker and verify <code>BoundedLocalLimiter</code> caps <code>10,000</code> spoofed IPs at exactly <code>250</code> entries.</li>
    <li><strong>Implement adaptive chunk sizing for Quota Leasing:</strong> Copy <code>01-uoc-luong-va-dong-bo-cuc-bo.mjs</code> to a scratch file and modify <code>LEASE_LUA</code> so that whenever <code>avail &lt;= SIM_NODES * want</code> (e.g., <code>avail &lt;= 40</code>), Redis dynamically shrinks <code>grant</code> down to <code>1</code> (or <code>math.max(1, math.floor(avail / 4))</code>). Re-run row <code>4b</code> (skewed load) and verify that <code>stranded</code> drops dramatically while keeping <code>0.0%</code> overshoot.</li>
  </ol>
  <p><strong>Done when:</strong> Exercise 1 shows <code>+100.0% (lo!)</code> at <code>50 ms</code> in Part A and <code>4b</code> allowing <code>97/180</code> (<code>stranded = 3</code>) in Part B; Exercise 2a (<code>SYNC_MS=20, WAN=90</code>) shows <code>~32</code> WAN rounds while staying near <code>72/120 (+12 / +20.0%)</code> and Exercise 2b (<code>SYNC_MS=60, WAN=150</code>) jumps to <code>87/120 (+27 / +45.0%, SG=29, US=29, EU=29)</code> with <code>0</code> false blocks on SG; Exercise 3 shows Naive burning <code>~6,054 ms</code> vs Circuit Breaker <code>~44 ms</code> (<code>&gt;100×</code> speedup) and <code>lru.store.size === 250</code>; Exercise 4 reduces skewed-load stranded tokens below <code>10</code> with zero overshoot.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Local Batching &amp; Periodic Delta Sync</span><span class="v">Evaluating rate limits in app RAM and flushing additive INCRBY deltas on a timer/threshold to cut Redis load by 75–95%.</span></div>
  <div class="kv"><span class="k">Bounded Overshoot</span><span class="v">The controlled extra requests (~λ × Δt) allowed during async sync gaps in exchange for sub-millisecond latency.</span></div>
  <div class="kv"><span class="k">Quota Leasing / Token Chunking</span><span class="v">App nodes atomically borrow small batches of tokens from Redis; guarantees 0% overshoot at the cost of minor stranded tokens on idle nodes.</span></div>
  <div class="kv"><span class="k">G-Counter CRDT</span><span class="v">Per-region Hash counter merged monotonically with max(cur, incoming) so duplicate or reordered WAN packets converge cleanly.</span></div>
  <div class="kv"><span class="k">Idempotent</span><span class="v">An operation whose repeated execution produces the exact same state as running it once (e.g., applying US=25 twice via max(25, 25) still yields 25).</span></div>
  <div class="kv"><span class="k">Fail-Open / Degraded Local / Fail-Closed</span><span class="v">Choosing per endpoint tier whether a Redis outage degrades to an in-memory local cap (reads/AI/login) or returns 503 (OTP/payments).</span></div>
  <div class="kv"><span class="k">Circuit Breaker</span><span class="v">CLOSED → OPEN → HALF-OPEN guard that stops waiting on a hanging Redis blackhole and probes periodically for recovery.</span></div>
  <div class="kv"><span class="k">Bounded LRU Cache</span><span class="v">Fixed-capacity map evicting least-recently-used keys so high-cardinality IP floods during a Redis outage cannot OOM-kill the app.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>One central Redis hits two hard physical walls at scale: <strong>single-shard hot-key saturation</strong> (when one key concentrates tens of thousands of QPS or heavy Lua onto a single shard) and <strong>~180 ms speed-of-light WAN RTT</strong> across global regions (<code>180×</code> worse than a <code>1 ms</code> local RTT).</li>
  <li><strong>Local Counting + Periodic Delta Sync</strong> (using additive <code>INCRBY</code> on dirty keys only + early-flush threshold) cut Redis commands by <strong><code>75.6%</code></strong> (<code>50 ms</code> sync) to <strong><code>93.3%</code></strong> (<code>200 ms</code> sync) with <code>p99 &lt; 0.01 ms</code> in Demo 1, trading <strong>bounded overshoot</strong> (<code>+12%</code> to <code>+50%</code>). <strong>Quota Leasing (<code>chunk = 10</code>)</strong> achieved <strong><code>0.0%</code> overshoot</strong> and <strong><code>92.2%</code></strong> fewer Redis calls, trading <strong>stranded tokens</strong> (<code>-27%</code> on skewed load), while <strong>Hot-Key Sharding</strong> and <strong>Envoy Global Rate Limit Service</strong> scale stateless proxy/shard throughput.</li>
  <li>Across <strong>3 live Redis 8.2.2 servers (SG/US/EU)</strong> in Demo 2, independent limits leaked <code>+100%</code> (up to <code>3×</code>), static <code>LIMIT/3</code> splitting falsely rejected <strong><code>40/60</code> (<code>66.7%</code>)</strong> of normal SG traffic, while <strong>Regional Redis + Async G-Counter CRDT (<code>max()</code> merge with epoch-aligned window keys)</strong> gave <code>0</code> false rejections, bypassed the <code>180 ms</code> WAN RTT (measured <code>p99 = 2.860 ms</code> includes loopback/timer noise), converged all 3 hashes identically despite reordered packets, and capped the 3-region flood at <code>+20%</code> bounded overshoot.</li>
  <li><strong>Fail-open vs fail-closed</strong> is a <strong>per-endpoint-tier decision</strong>, not a global boolean: Tier 1 reads degrade to a bounded-LRU local limiter, Tier 2 expensive AI and login routes tighten to a strict local cap (avoiding full login lockouts), Tier 3 high-risk routes (OTP, payments) fail-closed (<code>503</code>), and dedicated rate-limit Redis uses <code>volatile-ttl</code> (not <code>noeviction</code>) while intentionally tolerating small async-failover counter rollback.</li>
  <li>A <strong>hanging Redis (blackhole TCP)</strong> is far deadlier than a clean crash: without short <code>ioredis</code> timeouts, <code>enableOfflineQueue: false</code>, and a 3-state <strong>Circuit Breaker</strong>, Naive Fail-Open stalled 15 requests for <code>3,036.5 ms</code> (<code>p50 = 202.24 ms</code>) in Demo 3, whereas the Circuit Breaker cut wait time by <strong><code>32.0×</code></strong> (<code>94.8 ms</code>, <code>p50 = 0.00 ms</code>), auto-recovered via <code>HALF-OPEN</code>, and capped <code>10,000</code> spoofed IPs at <code>1,000</code> LRU keys to prevent OOM.</li>
  <li>Next step: decide <em>where</em> to enforce each rate-limit tier (Cloudflare edge vs nginx vs app middleware) and fix proxy IP bugs in <a href="/courses/system-design/learn?lessonSlug=sysd-5-4-dat-dau">Lesson 5.4 — Where to enforce: edge, gateway, app</a>.</li>
</ul>

<a class="link-card" href="https://stripe.com/blog/rate-limiters" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Stripe Engineering — Scaling your API with rate limiters (2017)</span><span class="lc-sub">Real production case study explaining why Stripe runs Redis-backed limiters fail-open with dark launches so rate limiting never becomes a single point of failure.</span></span>
</a>
<a class="link-card" href="https://docs.aws.amazon.com/wellarchitected/latest/reducing-scope-of-impact-with-cell-based-architecture/reducing-scope-of-impact-with-cell-based-architecture.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">AWS Well-Architected — Reducing the Scope of Impact with Cell-Based Architecture</span><span class="lc-sub">Official AWS whitepaper on partitioning global systems into independent cells/regions to bound blast radius and keep hot paths local.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/table-of-contents/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Site Reliability Engineering (Google SRE Book)</span><span class="lc-sub">Chapters on Handling Overload and Addressing Cascading Failures — timeouts, load shedding, and circuit breakers in large distributed systems.</span></span>
</a>
<a class="link-card" href="https://redis.io/docs/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Redis Official Documentation (Cluster, Sentinel, Eviction &amp; Lua)</span><span class="lc-sub">Reference for Redis Cluster 16,384 hash slots, Sentinel failover timing, maxmemory policies, and atomic Lua scripts.</span></span>
</a>
<a class="link-card" href="https://aws.amazon.com/builders-library/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Amazon Builders&#39; Library</span><span class="lc-sub">Deep engineering articles on timeouts, retries, backoff, jitter, and avoiding retry storms when backend dependencies degrade.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Node.js Official API Documentation</span><span class="lc-sub">Reference for <code>node:net</code> (used to simulate blackhole TCP sockets) and <code>node:perf_hooks</code> in the live resilience benchmarks.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 5 · Bài 5.3 · Case study: rate limiter phân tán</span>
<h2>Mở rộng giới hạn qua nhiều nút và nhiều vùng: đếm cục bộ, vượt ngưỡng có chặn và sống sót khi Redis chết</h2>
<p class="lead">Ở <a href="/courses/system-design/learn?lessonSlug=sysd-5-2-redis-lua">Bài 5.2</a>, ta đã làm cho một mảnh (shard) Redis chạy nguyên tử bằng script Lua và một đồng hồ chung. Ngay khi <strong>GateGuard</strong> mở rộng lên <strong>20+ máy chủ API</strong> phục vụ <strong>100.000 QPS</strong> (với từng khoá nóng dồn hàng chục nghìn request/giây lên một shard) — hoặc trải rộng ra <strong>3 vùng địa lý (Singapore, Mỹ-Đông, Âu-Tây)</strong> cách nhau <strong>180 ms vòng mạng WAN</strong> — việc bắt mọi request gọi đồng bộ về một Redis trung tâm sẽ đâm thẳng vào hai bức tường vật lý: nghẽn CPU trên một shard duy nhất và tốc độ ánh sáng. Trong bài này, bạn sẽ đo thật <strong>đếm cục bộ + đồng bộ định kỳ</strong> so với <strong>thuê lô hạn mức (quota leasing)</strong> trên Redis 8.2.2, nắm thêm <strong>chia mảnh khoá nóng (hot-key sharding)</strong> và <strong>kiến trúc Envoy Global Rate Limit Service</strong>, dựng <strong>G-Counter CRDT đa vùng trên 3 máy chủ Redis thật</strong> để cân đong giữa <strong>chấp nhận vượt nhẹ</strong> và <strong>chặn oan người dùng</strong>, và phơi bày sát thủ giấu mặt của bài toán <strong>fail-open hay fail-closed</strong>: một Redis bị <em>treo im lặng</em> (blackhole) làm tê liệt cả hệ thống nếu bạn không gắn timeout ngắn, <strong>cầu dao 3 trạng thái (circuit breaker)</strong> và <strong>bộ đếm cục bộ LRU có trần</strong>.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/api-design/learn?lessonSlug=api-12-5-chia-se">API &amp; System Design — 12.4 Hai instance, một sự thật</a> (chuyển bộ giới hạn từ RAM tiến trình sang một Redis dùng chung cho hai instance, tắt Redis một lần kèm bảng suy giảm cơ bản theo tính năng và bắt sự kiện <code>Unhandled &#39;error&#39; event</code> của Node.js), <a href="/courses/api-design/learn?lessonSlug=api-8-4-suy-giam">API &amp; System Design — 8.6 Suy giảm có chủ đích</a> (chủ động suy giảm thay vì sập), và <a href="/courses/redis/learn?lessonSlug=rd-11-4-cluster">Redis — 11.4 Cluster: 16384 ô</a>. Bài này không lặp lại dựng 2 instance hay kiểm tra ETag/outbox của LabFlow: ta đi thẳng vào <strong>toán học đồng bộ định kỳ vs thuê lô hạn mức (quota leasing)</strong>, <strong>đồng bộ CRDT xuyên 3 vùng có độ trễ WAN</strong>, và <strong>kiến trúc chịu lỗi 3 tầng (fail-open / degraded local / fail-closed) chống cả Redis chết lẫn Redis treo</strong>.</p></div>

<p>Bài này thiết kế tầng điều phối phân tán và chịu lỗi cho dịch vụ <strong>GateGuard</strong> (bảo vệ <strong>LabFlow AI</strong> và <strong>LinkScale</strong> ở quy mô nhiều nút/nhiều vùng nhưng vẫn giữ <code>p99 &lt; 2 ms</code>). Vị trí đặt từng lớp chặn (Cloudflare ở biên vs nginx vs middleware trong app, và bài toán IP thật sau proxy) sẽ nối tiếp ở <a href="/courses/system-design/learn?lessonSlug=sysd-5-4-dat-dau">Bài 5.4</a>.</p>

<h3>1. Hai bức tường vật lý: vì sao một Redis trung tâm chạm trần khi có nhiều nút và nhiều vùng</h3>

<p>Sau khi viết được script Lua nguyên tử ở <a href="/courses/system-design/learn?lessonSlug=sysd-5-2-redis-lua">Bài 5.2</a>, rất nhiều bạn sẽ nghĩ: <em>"Chỉ cần dựng Redis Cluster 16.384 ô rồi cho mọi app server gọi Lua mỗi request là xong!"</em> Cách đó chạy rất tốt cho hàng triệu khoá từng người dùng <em>rải đều</em> trong cùng một trung tâm dữ liệu — cho tới khi hệ thống đụng hai bức tường vật lý không thể né:</p>

<p><strong>Liên tưởng đời thường:</strong> Tưởng tượng một hệ thống sân vận động có <strong>ba cổng soát vé ở ba thành phố khác nhau</strong> (Singapore, Virginia, Frankfurt) nhưng dùng chung <strong>đúng một cuốn sổ vé đặt tại Singapore</strong>. Nếu mỗi lần một khán giả bước tới cổng ở Frankfurt, nhân viên phải nhấc điện thoại gọi sang Singapore, chờ thư ký lật sổ ghi nhận rồi mới bấm mở cửa xoay, hàng người sẽ tắc dài cả cây số. Tệ hơn: nếu 10.000 nhân viên cùng công ty dùng <em>chung một thẻ VIP doanh nghiệp</em> (một hot key) ùa vào 20 cổng cùng lúc, một mình thư ký giữ trang sổ đó không thể nghe kịp 20 đường dây — còn nếu đường dây điện thoại bị đứt hoặc treo máy chờ mãi không nghe trả lời, toàn bộ 20 cổng đều đứng hình!</p>

<ol>
  <li><strong>Bức tường 1 — Trần khoá nóng trên 1 mảnh (nhiều nút trong 1 vùng):</strong> Redis Cluster (<a href="/courses/redis/learn?lessonSlug=rd-11-4-cluster">Redis 11.4</a>) chỉ chia <em>các khoá khác nhau</em> ra nhiều shard, còn <strong>một khoá nóng duy nhất</strong> (như hạn mức chung của một khách hàng doanh nghiệp <code>rl:tenant:{ent_1}</code>, bộ đếm chống spam của một link rút gọn đang viral, hay trần chi phí LLM toàn hệ thống) luôn băm về <strong>đúng 1 shard và 1 luồng CPU duy nhất</strong>. Một lõi CPU Redis chịu nổi khoảng ~100.000 lệnh đơn giản/giây tính gộp, nên <code>100.000 QPS</code> chia đều cho <code>50</code> khoá (<code>2.000 QPS/khoá</code> như phần ước lượng Demo 1 Phần A) tự nó <em>chưa</em> chứng minh nghẽn shard — điểm nghẽn thật xảy ra khi <strong>MỘT khoá nóng duy nhất</strong> hứng <strong>hàng chục nghìn request/giây</strong> dồn vào một shard, hoặc chạy script Lua nặng (như thao tác ZSET cửa sổ trượt hay vòng lặp) cộng chi phí TLS/mạng trong khi các shard khác rảnh rỗi. Ngoài ra, gọi Redis đồng bộ 100% qua TCP vẫn cộng thêm <code>~0,5–1,5 ms</code> RTT nội vùng (và <code>~1–3 ms</code> qua khác AZ) vào mỗi lời gọi API.</li>
  <li><strong>Bức tường 2 — Tốc độ ánh sáng xuyên lục địa (nhiều vùng):</strong> Một vòng mạng (RTT) TCP đồng bộ từ Mỹ-Đông hay Âu-Tây về Redis trung tâm tại Singapore mất khoảng <strong><code>160–240 ms</code></strong> (<a href="/courses/cloud-aws/learn?lessonSlug=aws-0-3-ha-tang-toan-cau">AWS Hạ tầng toàn cầu 0.3</a>). Không CPU mạnh nào hay script Lua khéo nào thắng được tốc độ ánh sáng trong cáp quang. Độ trễ <strong><code>180 ms</code></strong> xuyên vùng cao gấp <strong><code>180 lần</code></strong> so với <code>1,0 ms</code> nội vùng — đập vỡ ngay lập tức SLO <code>p99 &lt; 2 ms</code> của GateGuard!</li>
</ol>

<p>Nhìn 3 tầng kiến trúc mà hệ thống phải nâng dần theo quy mô số nút và địa lý:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Tầng A · Đồng bộ trung tâm (Central Sync)</span><span class="lz-v">Mọi request gọi đồng bộ vào 1 cụm Redis nội vùng bằng Lua. Chính xác tuyệt đối (<code>0%</code> vượt ngưỡng), <code>~0,5–2 ms</code> nội vùng, nhưng đụng trần hot key và không chạy đồng bộ xuyên vùng được.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng B · Đếm cục bộ + Đồng bộ / Thuê lô</span><span class="lz-v">Mỗi app node quyết định ngay trong RAM (<code>&lt; 0,05 ms</code>) rồi gom phần tăng (delta) đẩy về Redis mỗi <code>50–200 ms</code> (đổi <em>vượt nhẹ có chặn</em> lấy giảm <code>75–95%</code> lệnh Redis) HOẶC thuê từng lô token (đổi chút <em>kẹt token thừa</em> lấy <code>0%</code> vượt ngưỡng).</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng C · Đa vùng Chủ động-Chủ động</span><span class="lz-v">Mỗi vùng đặt cụm Redis riêng (kiểm tra cục bộ thay vì chờ <code>180 ms</code> RTT WAN; mục tiêu nội vùng <code>&lt; 2 ms</code>) và trao đổi bộ đếm G-Counter CRDT bất đồng bộ qua WAN — hoặc ghim cứng các route bảo mật/tiền về một vùng chủ (home region).</span></div>
</div>

<p>Con số trước, sơ đồ sau: Demo 1 (<code>chay/sysd-5-3-phan-tan/01-uoc-luong-va-dong-bo-cuc-bo.mjs</code>) trước hết tính toán mức giảm tải lệnh Redis và cận vượt ngưỡng lý thuyết ở đỉnh <strong>100.000 QPS trên 20 app node</strong> (Phần A), rồi bật <strong>Redis 8.2.2 thật</strong> (cổng <code>18731</code>) dùng chung cho <strong>4 app node mô phỏng</strong> hứng <code>180</code> request dưới hạn mức <code>LIMIT = 100</code> (Phần B) để đối đầu <strong>Central Sync</strong>, <strong>Đếm cục bộ + Đồng bộ định kỳ (<code>50 ms</code> và <code>200 ms</code>)</strong>, và <strong>Quota Leasing — thuê lô hạn mức (<code>chunk = 10</code>)</strong> trong cả hai tình huống tải đều và tải lệch:</p>

<pre><code class="language-lua"><span class="tok-comment">-- chay/sysd-5-3-phan-tan/01-uoc-luong-va-dong-bo-cuc-bo.mjs</span>
<span class="tok-comment">-- Script 1: Dong bo phan tang (Delta Sync — KHONG dung SET ghi de, luon dung INCRBY!)</span>
local key = KEYS[1]
local delta = tonumber(ARGV[1])
local ttlMs = tonumber(ARGV[2])
local cur
if delta &gt; 0 then
  cur = redis.call(&#39;INCRBY&#39;, key, delta)
  if redis.call(&#39;PTTL&#39;, key) == -1 then
    redis.call(&#39;PEXPIRE&#39;, key, ttlMs)
  end
else
  cur = tonumber(redis.call(&#39;GET&#39;, key)) or 0
end
return cur

<span class="tok-comment">-- Script 2: Thue lo han muc (Quota Leasing — muon toi da &#39;want&#39; token nguyen tu)</span>
local used = tonumber(redis.call(&#39;GET&#39;, KEYS[1])) or 0
local avail = tonumber(ARGV[1]) - used
if avail &lt;= 0 then return {0, used} end
local grant = math.min(tonumber(ARGV[2]), avail)
local nxt = redis.call(&#39;INCRBY&#39;, KEYS[1], grant)
if redis.call(&#39;PTTL&#39;, KEYS[1]) == -1 then redis.call(&#39;PEXPIRE&#39;, KEYS[1], tonumber(ARGV[3])) end
return {grant, nxt}</code></pre>

<div class="out">=== PHAN A: UOC LUONG NHIEU NUT, DONG BO DINH KY &amp; DO TRE XUYEN VUNG ===
Gia dinh: Dinh 100,000 QPS | 20 app node | 50 hot key | RTT noi vung 1.0 ms | RTT xuyen vung 180 ms
- 100% Central Sync (moi req -&gt; Redis): 100,000 lenh Redis/s | +1.0 ms (noi vung) hoac +180 ms (xuyen vung, gap 180x!)
Chu ky sync (ms) | Luot flush/s (pipelined) | Lenh INCRBY/s (50 key) | Giam lenh so voi 100k | Vuot nguong ly thuyet (~2000 QPS/key)
--------------------------------------------------------------------------------------------------------------------------------------
              50 |                      400 |                  20000 |                -80.0% | ~+100 req (trong 1 chu ky sync)
             100 |                      200 |                  10000 |                -90.0% | ~+200 req (trong 1 chu ky sync)
             200 |                      100 |                   5000 |                -95.0% | ~+400 req (trong 1 chu ky sync)
             500 |                       40 |                   2000 |                -98.0% | ~+1000 req (trong 1 chu ky sync)
            1000 |                       20 |                   1000 |                -99.0% | ~+2000 req (trong 1 chu ky sync)
=&gt; Nhan xet: Chi flush dirty key (delta &gt; 0) va pipelining cho hot key; chu ky sync cang dai cang tiet kiem Redis nhung vuot nguong cang lon!

=== PHAN B: DO THAT 4 APP NODE CHUNG 1 REDIS 8.2.2 (HAN MUC = 100, TONG = 180 REQ) ===
Co che                          | Cho qua | Chan 429 | Chenh han muc | Lenh Redis | Giam lenh | p50(ms) | p99(ms)
--------------------------------------------------------------------------------------------------------------------
1. Central Sync (moi req)       |     100 |       80 |      0 (0.0%) |        180 |      0.0% |   0.156 |   0.414
2. Local + Sync (50 ms)         |     112 |       68 |  +12 (+12.0%) |         44 |     75.6% |   0.000 |   0.004
3. Local + Sync (200 ms)        |     150 |       30 |  +50 (+50.0%) |         12 |     93.3% |   0.000 |   0.009
4a. Leasing deu tai (chunk=10)  |     100 |       80 |      0 (0.0%) |         14 |     92.2% |   0.000 |   0.344
4b. Leasing lech tai (chunk=10) |      73 |      107 |  -27 (-27.0%) |         11 |     93.9% |   0.000 |   0.127
- Leasing deu tai:  Redis da cap = 100, token ket (stranded) = 0
- Leasing lech tai: Redis da cap = 100, token ket (stranded) o node vang = 27 (chan som 27 req hop le!)</div>

<p>Số đo từ một lần chạy thật trên máy soạn (macOS arm64, Node 26.8.1, Redis 8.2.2 qua <code>127.0.0.1</code> — máy bạn và từng lần chạy sẽ lệch nhẹ theo lịch hệ điều hành). Năm dòng ở Phần B tóm gọn gần như toàn bộ những đánh đổi kỹ sư cấp cao phải cân nhắc khi review thiết kế rate limiter phân tán:</p>

<ul>
  <li><strong>Central Sync (dòng 1)</strong> chính xác tuyệt đối (<code>100/180</code>, lệch <code>0,0%</code>), nhưng đốt đủ <code>180</code> lệnh Redis (<code>0%</code> giảm tải) và trả phí vòng mạng cho mọi request (<code>p50 = 0,156 ms</code>, <code>p99 = 0,414 ms</code> ngay trên loopback — lên mạng VPC thật sẽ khoảng <code>0,8–2,0 ms</code>).</li>
  <li><strong>Đếm cục bộ + Đồng bộ định kỳ <code>50 ms</code> (dòng 2)</strong> cắt tới <strong><code>75,6%</code></strong> số lệnh Redis (chỉ còn <code>44</code> so với <code>180</code>) và kéo độ trễ kiểm tra về tốc độ RAM (<strong><code>p99 = 0,004 ms</code></strong>), đổi lại chấp nhận lọt thêm <strong><code>+12</code> request (<code>+12,0%</code>)</strong> trong khe hở đồng bộ <code>50 ms</code>.</li>
  <li><strong>Nới chu kỳ đồng bộ lên <code>200 ms</code> (dòng 3)</strong> cắt được tới <strong><code>93,3%</code></strong> lệnh Redis (chỉ còn <code>12</code> lệnh!), nhưng mở rộng khe hở mù làm mức vượt ngưỡng phình lên <strong><code>+50</code> (<code>+50,0%</code>)</strong>!</li>
  <li><strong>Thuê lô hạn mức — Quota Leasing với <code>chunk = 10</code> (dòng 4a &amp; 4b)</strong> đảo ngược hoàn toàn chiều đánh đổi: cắt được <strong><code>92,2%</code></strong> lệnh Redis (<code>14</code> lệnh) mà <strong>tuyệt đối <code>0,0%</code> vượt ngưỡng</strong> (tổng token cấp cho cả 4 nút không bao giờ vượt <code>100</code>!). Khi tải chia đều (<code>4a</code>), dùng hết sạch <code>100/100</code> (<code>stranded = 0</code>). Nhưng khi tải lệch (<code>4b</code>, nút 1–3 mỗi nút chỉ nhận đúng 1 request còn nút 0 hứng phần còn lại), 3 nút vắng mỗi nút ôm sẵn <code>9</code> token thừa (tổng <code>27</code> token bị kẹt — <em>stranded</em>), khiến nút 0 <strong>chặn sớm <code>27</code> request hợp lệ (<code>-27,0%</code> lãng phí hạn mức)</strong>!</li>
</ul>

<h3>2. Đếm cục bộ + đồng bộ định kỳ vs. thuê lô hạn mức: toán học của "chấp nhận vượt nhẹ"</h3>

<p>Cơ chế <strong>đếm cục bộ + đồng bộ định kỳ</strong> (local counting + periodic sync) hoạt động thế nào qua 20 app server mà không làm mất lượt đếm? Xem vòng đời 4 bước:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1 · Kiểm trong RAM</span><span class="lz-t">Quyết định không tốn mạng</span><span class="lz-d">Mỗi nút giữ <code>knownGlobal</code> (tổng toàn cục Redis vừa trả) và <code>pendingDelta</code> (số lượt nút tự cho qua chưa kịp đẩy). Nếu <code>knownGlobal + pendingDelta &gt;= LIMIT</code>, trả <code>429</code> ngay trong RAM.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2 · Đệm cục bộ</span><span class="lz-t">Cộng dồn phần tăng (delta)</span><span class="lz-d">Khi còn hạn mức, tăng <code>pendingDelta += cost</code> trong RAM rồi trả <code>200 OK</code> trong ~<code>0,005 ms</code>. Đường nóng không bao giờ dừng chờ Redis.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3 · Đẩy lai (Hybrid Flush)</span><span class="lz-t">Hẹn giờ HOẶC chạm ngưỡng</span><span class="lz-d">Mỗi <code>Δt</code> ms (vd <code>50–100 ms</code>) — <em>hoặc</em> đẩy sớm khi <code>pendingDelta &gt;= flushThreshold</code> — nút lấy <code>delta = pendingDelta; pendingDelta = 0</code> rồi gom pipeline <code>INCRBY key delta</code> <strong>chỉ cho các khoá có phát sinh (dirty keys)</strong>.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4 · Cập nhật góc nhìn</span><span class="lz-t">Làm mới <code>knownGlobal</code></span><span class="lz-d">Redis trả về tổng toàn cục mới (<code>cur</code>) đã cộng cả phần tăng của 19 nút kia. Nút ghi lại <code>knownGlobal = cur</code> và lập tức đóng cửa ngay khi <code>cur &gt;= LIMIT</code>.</span></div>
</div>

<p>Hai quy tắc toán học quyết định mức vượt ngưỡng bạn chấp nhận:</p>

<ol>
  <li><strong>Công thức chặn trên cho vượt ngưỡng ở tải đều:</strong> Nếu một khoá nóng nhận tổng lưu lượng <code>λ</code> (req/s) rải trên <code>N</code> nút với chu kỳ đồng bộ <code>Δt</code> (giây), thì từ lúc tổng thật chạm <code>LIMIT</code> tới lúc lượt flush kế tiếp quay về, số request tối đa có thể lọt thêm vào khoảng <strong><code>Vượt ngưỡng ≈ λ × Δt</code></strong>. Đối chiếu Demo 1 Phần A: ở <code>λ = 2.000 QPS/khoá</code>, <code>Δt = 50 ms</code> lọt khoảng <code>+100</code> req (<code>+5%</code> của ngân sách 2.000 req/s); nâng lên <code>Δt = 500 ms</code> thì lọt tới <code>+1.000</code> req (<code>+50%</code>).</li>
  <li><strong>Luôn gửi phần tăng cộng dồn (<code>INCRBY</code>), TUYỆT ĐỐI không gửi tổng bằng <code>SET</code>:</strong> Nếu nút A và nút B đều thấy <code>knownGlobal = 80</code>, mỗi nút tự cho qua <code>5</code> lượt rồi cùng gửi <code>SET key 85</code>, một bên sẽ ghi đè bên kia làm mất trắng 5 lượt! Dùng <code>INCRBY key 5</code> giúp phép cộng có tính <strong>giao hoán</strong> (<code>80 + 5 + 5 = 90</code> bất kể gói tin của nút nào đến trước).</li>
</ol>

<div class="pitfall co-tieu-de"><p><strong>Bẫy 1 — đẩy (flush) cả khoá nguội theo đồng hồ sẽ làm TĂNG GẤP ĐÔI tải Redis!</strong> Nhìn phép tính khi <code>HOT_KEYS</code> tăng từ <code>50</code> lên <code>500</code> trên <code>20</code> app node đẩy định kỳ mỗi <code>50 ms</code> (<code>20 lượt/giây</code>):</p>
<p><code>20 nút × 20 lượt/giây × 500 khoá = 200.000 lệnh/giây</code><br>so với <code>100.000 QPS</code> gọi thẳng Central Sync ⇒ <strong>tệ gấp <code>2×</code></strong> so với không gom!</p>
<p><strong>Cách tránh:</strong> Giữ một tập <code>dirtyKeys</code> trên từng nút để chỉ đẩy các khoá có <code>pendingDelta &gt; 0</code> — và chỉ bật đệm cục bộ cho những khoá vượt ngưỡng QPS cao (khoá nguội cứ gọi thẳng Lua 1-RTT).</p></div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy 2 — xung đầu cửa sổ không có ngưỡng đẩy sớm sẽ nhân mức vượt lên <code>N</code> lần!</strong> Giả sử <code>LIMIT = 100</code>, bạn chạy <code>N = 20</code> app node, và bot bắn đồng loạt <code>100</code> request vào mỗi nút trong <code>10 ms</code> đầu <em>trước khi</em> đồng hồ <code>50 ms</code> đầu tiên kịp chạy:</p>
<p>Mỗi nút đều thấy <code>knownGlobal = 0</code> và tự cho qua <code>100</code> lượt ⇒<br><code>20 nút × 100 req = 2.000</code> request lọt qua (<strong>gấp <code>20× LIMIT</code></strong>, không còn là "vượt nhẹ"!).</p>
<p><strong>Cách tránh:</strong> Gắn thêm <strong>ngưỡng đẩy sớm (hybrid threshold)</strong>: <code>flushThreshold = max(1, floor(remaining / N))</code>. Ví dụ số: với <code>remaining = 100</code> và <code>N = 20</code>, ta có <code>flushThreshold = max(1, floor(100 / 20)) = 5</code> — hễ nút nào vừa cho qua đủ <code>5</code> request là đẩy ngay lên Redis không chờ đủ <code>50 ms</code>, ghìm đợt xung đầu sát mốc <code>20 × 5 = 100</code>. Hoặc dùng <strong>Quota Leasing co giãn kích thước lô (adaptive chunk shrinking)</strong>: mượn <code>chunk = 10</code> khi hạn mức còn dồi dào, rồi tự thu nhỏ về <code>chunk = 1</code> khi <code>remaining &lt; N × chunk</code> (vd <code>&lt; 40</code> với <code>4</code> nút) để vừa giữ <code>0%</code> vượt ngưỡng vừa giảm mạnh token bị kẹt.</p></div>

<p>Bảng so sánh 4 chiến lược phối hợp nhiều nút để chọn đúng theo từng loại endpoint:</p>

<table>
  <thead>
    <tr>
      <th>Chiến lược</th>
      <th>Độ trễ đường nóng</th>
      <th>Mức giảm lệnh Redis</th>
      <th>Rủi ro vượt ngưỡng</th>
      <th>Rủi ro chặn sớm (thiếu dùng)</th>
      <th>Hợp nhất trong GateGuard</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Central Sync Lua</strong></td>
      <td>1 RTT nội vùng (<code>~0,5–2 ms</code>)</td>
      <td><code>0%</code></td>
      <td><strong><code>0%</code> (chính xác)</strong></td>
      <td><code>0%</code></td>
      <td>Khoá từng user bình thường, đăng nhập, OTP, thanh toán</td>
    </tr>
    <tr>
      <td><strong>Đếm cục bộ + Đồng bộ định kỳ</strong></td>
      <td>Chỉ RAM (<code>&lt; 0,05 ms</code>)</td>
      <td><code>75–95%</code> (khoá nóng)</td>
      <td><strong>Có chặn trên (<code>~λ × Δt</code>)</strong></td>
      <td><code>0%</code></td>
      <td>API đọc lưu lượng cao, tìm kiếm, link viral, hạn mức mềm</td>
    </tr>
    <tr>
      <td><strong>Đồng bộ lai (Hẹn giờ + Ngưỡng)</strong></td>
      <td>RAM (đẩy sớm khi có xung)</td>
      <td><code>70–90%</code></td>
      <td><strong>Chặn chặt hơn nhiều</strong></td>
      <td><code>0%</code></td>
      <td>Hạn mức khách hàng lớn dễ gặp xung đột biến</td>
    </tr>
    <tr>
      <td><strong>Thuê lô hạn mức (Adaptive Chunk)</strong></td>
      <td>RAM cho <code>(chunk-1)/chunk</code> req</td>
      <td><code>85–95%</code> (chunk 10–20)</td>
      <td><strong><code>0%</code> (trần cứng)</strong></td>
      <td><strong>Nhỏ (token kẹt ở nút vắng)</strong></td>
      <td>Gói API trả phí / trần tín dụng LLM không được phép vượt</td>
    </tr>
  </tbody>
</table>

<h4>Hai kỹ thuật cốt lõi ngoài đời phỏng vấn viên hỏi còn nhiều hơn CRDT: Chia mảnh khoá nóng &amp; Envoy Global Rate Limit Service</h4>

<p>Trước khi sang bài toán đa vùng dùng CRDT, bạn cần nắm chắc hai giải pháp xuất hiện dày đặc trong các hệ thống thật và buổi phỏng vấn System Design:</p>

<ul>
  <li><strong>Chia khoá nóng thành <code>K</code> bộ đếm con (Hot-Key Sharding / Sub-Counters):</strong> Khi <em>một</em> khoá đơn lẻ gánh hàng chục nghìn QPS trên 1 shard Redis, hãy tách nó thành <code>K</code> khoá con rải đều qua nhiều slot Redis Cluster — ví dụ <code>rl:tenant_ent1:0</code> tới <code>rl:tenant_ent1:(K-1)</code> (lưu ý <em>không</em> bọc phần chung trong thẻ băm <code>{...}</code> kẻo tất cả khoá con lại rơi về cùng 1 shard!). Có hai biến thể thực thi:
    <ul>
      <li><em>Chia hạn mức cứng cho từng khoá con (<code>LIMIT / K</code>):</em> Mỗi request chọn ngẫu nhiên một khoá con <code>i</code> trong <code>0..K-1</code> và chạy Lua kiểm tra với trần <code>LIMIT / K</code>. Thông lượng ghi nhân lên <code>K×</code> mà không cần đọc chéo shard, nhưng khi <code>LIMIT / K</code> nhỏ, độ lệch ngẫu nhiên có thể làm một khoá con đầy sớm trong khi khoá con khác vẫn còn chỗ (đánh đổi tương tự token bị kẹt của Quota Leasing).</li>
      <li><em>Ghi ngẫu nhiên + đọc cộng dồn (hoặc gộp nền):</em> Mỗi lượt ghi cộng vào một khoá con ngẫu nhiên, còn khi kiểm tra thì đọc cộng cả <code>K</code> khoá con (tốn <code>K</code> lượt đọc rải rác) hoặc đọc một khoá tổng được gom định kỳ (chấp nhận độ trễ gộp nhỏ).</li>
    </ul>
    <strong>Đánh đổi so với Quota Leasing / Đếm cục bộ:</strong> Chia khoá nóng giải quyết <em>nghẽn CPU trên 1 shard Redis</em> trong khi giữ app pod hoàn toàn không trạng thái (stateless), nhưng mọi request vẫn phải trả <strong>1 vòng mạng (RTT) tới Redis</strong>. Ngược lại, Đếm cục bộ và Quota Leasing cắt giảm <em>cả</em> CPU Redis lẫn vòng mạng trên đường nóng bằng cách giữ trạng thái trong RAM app — đổi lại phải quản lý sai số cục bộ (vượt nhẹ hoặc token kẹt). Hệ thống rất lớn thường kết hợp cả hai.
  </li>
  <li><strong>Envoy Global Rate Limit Service (kiến trúc thực chiến từ Lyft):</strong> Thay vì tự viết lại bộ giới hạn phân tán trong từng microservice, rất nhiều công ty đặt lớp chặn ngay tại proxy/service mesh bằng <strong>Envoy Proxy</strong> kết nối gRPC (<code>ShouldRateLimit</code>, timeout ngắn cỡ <code>20 ms</code>) tới một cụm <strong>Envoy Global Rate Limit Service</strong> không trạng thái (mã nguồn mở gốc từ Lyft) dùng Redis làm kho đếm. Envoy thường ghép cặp dịch vụ toàn cục này với <strong>Local Rate Limiter</strong> chạy ngay trong tiến trình Envoy (token bucket cục bộ từng pod) để làm lớp chắn nhanh đầu tiên hoặc dự phòng, và cấu hình rõ theo từng route <code>failure_mode_deny: false</code> (fail-open) hay <code>true</code> (fail-closed) khi dịch vụ gRPC toàn cục hoặc Redis gặp sự cố.</li>
</ul>

<h3>3. Giới hạn nhiều vùng địa lý: vượt bức tường 180 ms bằng G-Counter CRDT trên 3 Redis thật</h3>

<p>Khi <strong>LinkScale</strong> hay <strong>LabFlow AI</strong> phục vụ đồng thời người dùng ở <strong>Singapore (SG)</strong>, <strong>Mỹ-Đông (US)</strong> và <strong>Âu-Tây (EU)</strong>, bạn không thể cho server ở Mỹ hay châu Âu gọi sang một Redis trung tâm tại Singapore: mỗi request sẽ dính ngay <strong><code>~180 ms</code></strong> RTT WAN chỉ để xin phép đi qua! Thực tế có 4 mẫu thiết kế đa vùng:</p>

<ol>
  <li><strong>Ghim vùng chủ (Sticky-to-Home-Region / Kiến trúc Cell):</strong> Định tuyến mỗi khách hàng (tenant) hoặc tài khoản về một vùng chủ cố định (như kiến trúc Cell của AWS ở <a href="/courses/system-design/learn?lessonSlug=sysd-2-5-shard-multiregion">Bài 2.5</a>). Trong vùng chủ đó, Central Sync Lua cho độ chính xác <code>0%</code> vượt ngưỡng và độ trễ nội vùng mà không cần đồng bộ xuyên lục địa. Vậy khi người dùng có vùng chủ ở Singapore đi công tác sang châu Âu thì định tuyến ra sao? Request trước hết vào <strong>PoP</strong> (<em>Point of Presence</em> — điểm hiện diện / cụm máy chủ biên của CDN) gần nhất nhờ <strong>GeoDNS</strong> (DNS trả về địa chỉ IP của máy chủ gần người dùng nhất về mặt địa lý) hoặc <strong>Anycast</strong> (nhiều địa điểm trên thế giới cùng phát chung một IP để định tuyến mạng tự đưa gói tin tới nơi gần nhất); lớp biên đọc thông tin vùng chủ của user (từ JWT/cookie hoặc bảng tra cứu đồng bộ sẵn) rồi <strong>chuyển vòng (forward) về vùng chủ Singapore</strong> — người dùng đi chuyển vùng chấp nhận chịu thêm một lần hop WAN để giữ hạn mức và dữ liệu nhất quán chặt ở một nơi. Hạn chế: không áp dụng được cho IP công khai chưa đăng nhập hoặc API key doanh nghiệp toàn cầu chạy chủ động-chủ động ở mọi PoP.</li>
  <li><strong>Độc lập từng vùng (Không đồng bộ):</strong> Mỗi vùng tự áp đủ <code>LIMIT</code>. Không tốn mạng xuyên vùng, không chặn oan người dùng một vùng — nhưng botnet hoặc khách hàng rải request đều qua <code>R = 3</code> vùng sẽ hưởng gấp <strong><code>3× LIMIT</code></strong> (vượt tới <code>+200%</code>!).</li>
  <li><strong>Chia cứng hạn mức (<code>LIMIT / R</code> mỗi vùng):</strong> Chia <code>LIMIT = 60</code> thành <code>20</code> ở SG, <code>20</code> ở US, <code>20</code> ở EU. Trong cùng một cửa sổ khớp giờ, tổng toàn cầu không vượt — <strong>nhưng</strong> một người dùng bình thường ở Việt Nam chỉ gọi vào Singapore sẽ bị chặn ngay sau lượt thứ <code>20</code> (<strong>chặn oan <code>66,7%</code> lưu lượng hợp lệ!</strong>), và nếu mỗi vùng tự đặt <code>PEXPIRE</code> lúc thấy khoá đầu tiên thì mốc reset của SG/US/EU sẽ lệch nhau, vẫn có thể lọt thêm ở ranh giới cửa sổ nếu không căn key theo mốc giờ tuyệt đối. Chỉ dùng được nếu có tầng điều khiển (control plane) tự động chia lại tỷ trọng theo lưu lượng thực tế mỗi vài giây.</li>
  <li><strong>Redis tại vùng + Đồng bộ G-Counter CRDT bất đồng bộ (Active-Active):</strong> Mỗi vùng tự kiểm tra trên cụm Redis đặt ngay tại vùng đó (tránh hẳn <code>180 ms</code> vòng mạng WAN!), lưu một Hash gồm mỗi vùng một trường (<code>{SG: c1, US: c2, EU: c3}</code>) — đây chính là <strong>G-Counter CRDT (Grow-only Counter Conflict-Free Replicated Data Type — bộ đếm chỉ tăng tự hợp nhất không xung đột giữa nhiều bản sao)</strong>. Mỗi <code>SYNC_MS</code>, tiến trình đồng bộ nền thực hiện <strong>phát tin định kỳ cho các vùng khác</strong> mang theo số đếm riêng của vùng mình; vùng nhận hợp nhất bằng phép <strong><code>max(giá_trị_hiện_tại, giá_trị_mới_tới)</code></strong>.</li>
</ol>

<p>Vì sao bắt buộc dùng <code>max()</code> trên mạng WAN? Vì gói tin xuyên đại dương có thể bị <strong>trùng lặp</strong> hoặc <strong>đến ngược thứ tự</strong>. Xem một ví dụ số rất ngắn: giả sử SG nhận được bản tin mới <code>US = 25</code> trước, rồi 40 ms sau gói tin cũ bị trễ <code>US = 10</code> mới tới. Nếu dùng <code>HSET</code> thẳng tay, SG sẽ ghi đè <code>25</code> ngược xuống <code>10</code> làm mở toang cửa lại! Còn với <code>max()</code>, SG tính <code>max(25, 10) = 25</code> nên vẫn giữ nguyên <code>25</code>. Chỉ một phép toán đó mang lại 3 tính chất đảm bảo cả 3 vùng luôn hội tụ về đúng một kết quả bất chấp gói tin đến lộn xộn: <strong>luỹ đẳng (idempotent)</strong> — nhận lặp <code>US = 25</code> hai lần vẫn ra <code>max(25, 25) = 25</code> (chạy lại không làm đổi kết quả); <strong>giao hoán (commutative)</strong> — <code>max(10, 25) = max(25, 10) = 25</code> (gói nào tới trước cũng như nhau); và <strong>kết hợp (associative)</strong> — <code>max(max(10, 25), 18) = max(10, max(25, 18)) = 25</code> (gộp theo nhóm nào cũng ra cùng một số).</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1. Kiểm tra tại vùng</span><span class="lz-t">Đọc &amp; tăng ngay tại SG (Redis cục bộ)</span><span class="lz-d">Script Lua ở SG cộng <code>HVALS</code> (<code>SG + US + EU</code>). Nếu <code>&lt; 60</code>, chạy <code>HINCRBY key SG 1</code> cục bộ rồi trả <code>200 OK</code> ngay — tuyệt đối không chờ US hay EU.</span></div>
  <div class="lz-step"><span class="lz-k">2. Phát tin WAN định kỳ</span><span class="lz-t">Phát tin định kỳ cho các vùng khác mỗi <code>60 ms</code></span><span class="lz-d">Tiến trình nền đọc số đếm riêng của SG (<code>HGET key SG</code>) rồi phát tin định kỳ qua WAN (<code>~90 ms</code> một chiều / <code>~180 ms</code> RTT) sang US và EU.</span></div>
  <div class="lz-step"><span class="lz-k">3. Hợp nhất đơn điệu</span><span class="lz-t">Vùng nhận chạy <code>max(cur, incoming)</code></span><span class="lz-d">US và EU chạy Lua <code>crdtMerge</code>: chỉ cập nhật trường <code>SG</code> khi <code>incoming &gt; cur</code> (vd nhận <code>25</code> rồi nhận <code>10</code> thì giữ <code>25</code>). Mọi gói WAN cũ hoặc trùng lặp đều bị bỏ qua an toàn.</span></div>
  <div class="lz-step"><span class="lz-k">4. Hội tụ toàn cầu</span><span class="lz-t">Cả 3 vùng cùng đóng cổng</span><span class="lz-d">Ngay khi <code>SG + US + EU &gt;= 60</code> trong Hash mỗi vùng, cả 3 vùng đều tự trả <code>429</code> cục bộ — khống chế mức vượt đa vùng sát sàn vật lý của độ trễ WAN + chu kỳ sync.</span></div>
</div>

<p>Ta kiểm chứng ngay trên <strong>3 máy chủ Redis 8.2.2 chạy thật độc lập</strong> (cổng <code>18732</code> SG, <code>18733</code> US, <code>18734</code> EU)! Demo 2 (<code>chay/sysd-5-3-phan-tan/02-da-vung-va-vuot-nguong.mjs</code>) chạy cả <strong>Kịch bản A: người dùng 1 vùng (60 req vào riêng SG)</strong> và <strong>Kịch bản B: luồng phân tán 3 vùng (120 req rải đều SG/US/EU)</strong> dưới <code>GLOBAL_LIMIT = 60</code>, <code>SYNC_MS = 60 ms</code> và độ trễ WAN một chiều <code>WAN_ONEWAY_MS = 90 ms</code> (<code>~180 ms</code> RTT):</p>

<pre><code class="language-lua"><span class="tok-comment">-- chay/sysd-5-3-phan-tan/02-da-vung-va-vuot-nguong.mjs (Lua G-Counter CRDT tai tung vung)</span>
<span class="tok-comment">-- 1. Kiem tra cuc bo: cong tat ca cac vung trong Hash, chi tang truong cua rieng vung minh</span>
local vals = redis.call(&#39;HVALS&#39;, KEYS[1])
local total = 0
for i = 1, #vals do total = total + (tonumber(vals[i]) or 0) end
if total &gt;= tonumber(ARGV[2]) then return {0, total} end
redis.call(&#39;HINCRBY&#39;, KEYS[1], ARGV[1], 1)
if redis.call(&#39;PTTL&#39;, KEYS[1]) == -1 then redis.call(&#39;PEXPIRE&#39;, KEYS[1], tonumber(ARGV[3])) end
return {1, total + 1}

<span class="tok-comment">-- 2. Hop nhat CRDT tu vung ban: max() chan goi WAN cu/nguoc thu tu ghi de so moi</span>
local cur = tonumber(redis.call(&#39;HGET&#39;, KEYS[1], ARGV[1])) or 0
if tonumber(ARGV[2]) &gt; cur then
  redis.call(&#39;HSET&#39;, KEYS[1], ARGV[1], ARGV[2])
  if redis.call(&#39;PTTL&#39;, KEYS[1]) == -1 then redis.call(&#39;PEXPIRE&#39;, KEYS[1], tonumber(ARGV[3])) end
  return tonumber(ARGV[2])
end
return cur</code></pre>

<div class="out">=== PHAN A: SO SANH 3 KIEN TRUC TREN 3 MAY CHU REDIS 8.2.2 THAT (SG / US / EU, LIMIT = 60) ===
Cau hinh: Kich ban A = 60 req vao rieng SG | Kich ban B = 120 req rai deu 3 vung | Sync = 60 ms | WAN 1 chieu = 90 ms (RTT ~180 ms)
Kien truc                           | 1-vung (SG) | Chan oan | 3-vung (qua) | Vuot nguong   | p99 cuc bo
----------------------------------------------------------------------------------------------------------
1. Doc lap (khong sync)             |      60/60 |        0 |      120/120 | +60 (+100.0%) |   0.202 ms
2. Chia cung (20/vung)              |      20/60 |       40 |       60/120 |      0 (0.0%) |   0.076 ms
3. CRDT Sync (60ms, WAN 90ms)       |      60/60 |        0 |       72/120 |  +12 (+20.0%) |   2.860 ms

=== PHAN B: CHI TIET HOI TU G-COUNTER CRDT TREN 3 REDIS (SG / US / EU) ===
- Phan bo request duoc cho qua: SG=24, US=24, EU=24 (tong = 72)
- So vong phat tin dinh ky WAN: 12 | Do tre p99 cua request (co nhieu loopback/timer): 2.860 ms (khong bao gio cho 180 ms RTT xuyen vung!)
- Trang thai Hash sau hoi tu: SG={"SG":"24","US":"24","EU":"24"} | US={"US":"24","SG":"24","EU":"24"} | EU={"EU":"24","SG":"24","US":"24"}
- Kiem chung CRDT chong goi tin nguoc thu tu / trung lap: nhan US=25 -&gt; 25, nhan goi cu US=10 -&gt; 25 (khong bi ghi de!), nhan lap US=25 -&gt; 25</div>

<p>Số đo từ một lần chạy thật trên 3 máy chủ Redis 8.2.2 cục bộ tại máy soạn (macOS arm64, Node 26.8.1 — <code>p99</code> và độ lệch cụ thể có thể dao động nhẹ theo lịch chạy của OS). Đọc kỹ ba dòng kết quả để thấy rõ đánh đổi:</p>

<ul>
  <li><strong>Độc lập không sync (dòng 1):</strong> Người dùng ở SG đi qua đủ <code>60/60</code>, nhưng kẻ tấn công rải đều 3 vùng lọt nguyên <code>120/120</code> (và nếu bắn 180 req sẽ lọt đủ <code>180</code> = gấp <code>3×</code>!).</li>
  <li><strong>Chia cứng <code>20/vùng</code> (dòng 2):</strong> Khống chế kẻ tấn công 3 vùng ở đúng <code>60/120</code> (<code>0,0%</code> vượt ngưỡng trong phạm vi một cửa sổ khớp giờ này), <strong>nhưng chặn oan tới <code>40/60</code> (<code>66,7%</code>!)</strong> request hoàn toàn hợp lệ của người dùng bình thường tại Singapore!</li>
  <li><strong>Redis cục bộ + Đồng bộ G-Counter CRDT (dòng 3):</strong> Người dùng 1 vùng ở SG nhận trọn <strong><code>60/60</code> (<code>0</code> lần chặn oan!)</strong>, không một request nào phải chờ <strong><code>180 ms</code> RTT WAN</strong>, đợt tấn công 3 vùng bị ghìm lại ở <strong><code>72/120</code> (chỉ vượt <code>+12</code> = <code>+20,0%</code>: <code>SG=24, US=24, EU=24</code>)</strong>, Hash trên cả 3 Redis hội tụ giống hệt nhau thành <code>{"SG":"24","US":"24","EU":"24"}</code>, và phép thử gói tin ngược thứ tự chứng minh gói cũ <code>US=10</code> đến sau <code>US=25</code> bị bỏ qua an toàn (vẫn giữ <code>25</code>)! <strong>Nhìn thẳng vào số <code>p99</code> thực đo:</strong> dòng 3 đo được <strong><code>2,860 ms</code></strong> — tức thực tế <em>vượt quá</em> ngưỡng SLO <code>2 ms</code> của GateGuard! Độ vọt này đến từ nhiễu lập lịch event loop, <code>Promise.all</code> và timer nền khi ta mô phỏng đồng thời cả 3 vùng + vòng phát tin WAN trên loopback trong đúng một tiến trình Node.js (lệnh Lua cục bộ chạy riêng ở dòng 1–2 chỉ tốn <code>0,202 ms</code> và <code>0,076 ms</code>). Vì vậy, hãy xem dòng 3 là bằng chứng request né được <code>180 ms</code> RTT WAN (~60× nhanh hơn), KHÔNG coi số loopback này là đã chứng minh <code>p99 &lt; 2 ms</code>.</li>
</ul>

<div class="callout warn"><p><strong>Cảnh báo vòng đời cửa sổ (KHÔNG căn cửa sổ đa vùng bằng <code>PEXPIRE</code> từng vùng!):</strong> Lưu ý Demo 2 đơn giản hoá tên khoá cho một cửa sổ duy nhất: mỗi vùng tự đặt <code>PEXPIRE</code> lúc nó thấy khoá đầu tiên, và hàm <code>crdtMerge</code> cũng tự đặt TTL. Khi chạy liên tiếp nhiều cửa sổ trên production, mốc hết hạn của SG, US và EU sẽ bị lệch pha nhau — bộ đếm ở một vùng có thể reset về <code>0</code> trước khi các vùng khác kịp nhận tin, khiến cả "<code>0</code> vượt ngưỡng" của chia cứng lẫn "<code>+12 (+20,0%)</code>" của CRDT chỉ còn đúng trong một cửa sổ đơn! Trên production, mọi cửa sổ bắt buộc phải căn theo <strong>mốc giờ tuyệt đối UTC</strong> bằng cách gắn hậu tố <code>floor(now / windowMs)</code> vào tên khoá (ví dụ <code>rl:mr:{key}:28891680</code>), còn <code>PEXPIRE</code> chỉ dùng để dọn rác bộ nhớ (vd <code>windowMs + 5000 ms</code>), tuyệt đối không dùng để định ranh giới cửa sổ.</p></div>

<p><strong>Chốt bài học vật lý:</strong> Trong đồng bộ bất đồng bộ đa vùng, cận trên thô bậc độ lớn của mức vượt là <strong><code>~λ_toàn_cầu × (T_sync + WAN_một_chiều)</code></strong> (với sàn trễ WAN thô khoảng <code>~λ_toàn_cầu × WAN_một_chiều</code>). Để kiểm chứng sạch mà không làm lẫn biến, Bài tập thực hành 2 đổi <em>từng biến một</em>: giữ nguyên <code>WAN_ONEWAY_MS = 90</code> và tăng tần suất phát tin gấp 3 lần (<code>SYNC_MS: 60 → 20 ms</code>) làm số vòng phát tin nhảy từ <code>12</code> lên <code>32</code> nhưng mức vượt vẫn đứng yên ở <strong><code>+12 (+20,0%)</code></strong> (<code>72/120</code>); ngược lại, giữ nguyên <code>SYNC_MS = 60</code> và nâng <code>WAN_ONEWAY_MS</code> từ <code>90 → 150 ms</code> đẩy thẳng mức vượt từ <strong><code>+12 (+20,0%)</code> lên <code>+27 (+45,0%)</code></strong> (<code>87/120</code>, <code>SG=29, US=29, EU=29</code>)! Vì <strong>thời gian bay của ánh sáng qua cáp quang tạo ra một sàn vật lý</strong> mà hẹn giờ nhanh hơn cũng không phá nổi, mọi endpoint bắt buộc <strong><code>0%</code> vượt ngưỡng toàn cầu</strong> (xác thực OTP 6 chữ số, rút tiền) phải <strong>ghim về vùng chủ</strong> hoặc chấp nhận đồng bộ xuyên vùng, còn API đọc/nghiệp vụ thường rất sẵn lòng chấp nhận vượt nhẹ để tránh chờ <code>180 ms</code> xuyên lục địa.</p>

<h3>4. Fail-open hay fail-closed khi Redis chết — và sát thủ giấu mặt: Redis bị treo im lặng</h3>

<p>Ở <a href="/courses/api-design/learn?lessonSlug=api-12-5-chia-se">API &amp; System Design 12.4</a>, ta đã thấy LabFlow sống sót khi tắt sạch Redis bằng <code>redis-cli shutdown nosave</code> nhờ mở cửa (fail-open) về xô cục bộ. Ở góc nhìn System Design quy mô lớn, coi quyết định khi Redis lỗi là một công tắc nhị phân đơn giản (<em>"Toàn hệ thống chọn fail-open hay fail-closed?"</em>) dẫn thẳng tới hai thảm hoạ trái ngược:</p>

<ol>
  <li><strong>Fail-open mù quáng cho mọi route sẽ phá két tiền &amp; bảo mật:</strong> Nếu Redis chết 10 phút mà mọi endpoint đều bỏ qua giới hạn, trang xem khoá học vẫn sống — <em>rất tốt!</em> — nhưng cùng lúc đó kẻ xấu dò mật khẩu/OTP <code>POST /otp/verify</code> không giới hạn và gọi <code>POST /ai/chat</code> đốt sạch ngân sách LLM!</li>
  <li><strong>Fail-closed mù quáng cho mọi route sẽ đốt sạch SLO:</strong> Nếu trả <code>503</code> toàn trang trong 5 phút Redis Sentinel chuyển dự phòng (<a href="/courses/redis/learn?lessonSlug=rd-11-3-sentinel">Redis 11.3</a>), bạn đốt luôn hơn 10% ngân sách lỗi tháng của SLO <code>99,9%</code> (<code>43,2 phút/tháng</code>, <a href="/courses/system-design/learn?lessonSlug=sysd-1-4-slo-budget">Bài 1.4</a>) — biến sự cố của một bộ phận phụ trợ thành sập toàn trang!</li>
</ol>

<p><strong>Chú ý thêm về mất đếm khi Redis failover:</strong> Cơ chế sao chép (replication) từ primary sang replica của Redis là <strong>bất đồng bộ</strong>. Vì thế, khi Sentinel hoặc Redis Cluster thăng một replica lên làm primary mới sau sự cố, các lượt tăng đếm vừa ghi trên primary cũ trong độ trễ sao chép (thường vài chục đến vài trăm mili-giây) sẽ biến mất — bộ đếm lùi nhẹ về một thời điểm cũ và "tặng" lại người gọi một chút hạn mức. Việc chấp nhận mất đếm nhỏ này khi failover là <strong>hoàn toàn có chủ ý</strong>: rate limiter là lớp phòng vệ chứ không phải sổ cái tiền bạc, nên ưu tiên chuyển dự phòng nhanh quan trọng hơn đánh đổi độ trễ/tính sẵn sàng để ép đồng bộ chặt (còn các ràng buộc tiền bạc hay OTP vốn vẫn có giao dịch CSDL hoặc chế độ fail-closed đứng sau bảo vệ).</p>

<p><strong>Sát thủ giấu mặt — Lỗi chậm (Redis treo / Blackhole TCP) chứ không phải chết sạch:</strong> Khi Redis tắt gọn, hệ điều hành trả lỗi <code>ECONNREFUSED</code> ngay trong <code>&lt; 1 ms</code>. Sự cố production thật thường tàn nhẫn hơn nhiều: đường mạng bị cắt ngầm (rơi gói tin), máy chủ hết RAM phải tráo đĩa (swap), hoặc script chậm làm Redis treo cứng. App gửi lệnh đi và <strong>ngồi chờ</strong>. Áp <strong>Định luật Little</strong> (<a href="/courses/system-design/learn?lessonSlug=sysd-1-2-nut-that">Bài 1.2</a>: <code>L = λ × W</code>): giả sử API đang nhận <code>λ = 1.000 req/s</code> và bạn <strong>không đặt timeout lệnh</strong> (thư viện client Redis cho Node.js là <code>ioredis</code> <em>không</em> đặt tuỳ chọn <code>commandTimeout</code> mặc định, nên lệnh treo sẽ chờ tới khi timeout HTTP/socket bên ngoài nổ — ví dụ giả định <code>W = 10 giây</code>; tệ hơn nữa, tuỳ chọn <code>enableOfflineQueue</code> của <code>ioredis</code> mặc định là <code>true</code> nên sẽ xếp hàng lệnh vô hạn trong RAM khi mất kết nối!). Khi đó, <strong><code>1.000 × 10 = 10.000</code> request bị treo đồng thời</strong>, cạn kiệt socket và RAM rồi kéo chết sạch các pod Node.js — dù trong code bạn tưởng mình đã cài "fail-open"!</p>

<p>Kiến trúc production chuẩn gồm <strong>3 lớp kết hợp</strong>: (1) <strong>Phân loại endpoint thành 3 hạng chịu lỗi</strong>, (2) cấu hình chặt các tuỳ chọn client <code>ioredis</code> (<code>commandTimeout</code> ngắn, <code>maxRetriesPerRequest: 1</code> và <code>enableOfflineQueue: false</code>), và (3) bọc mọi lời gọi Redis bằng <strong>Cầu dao 3 trạng thái (Circuit Breaker)</strong> kết hợp <strong>bộ đếm cục bộ dự phòng có trần LRU (Bounded LRU)</strong>:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Trạng thái 1 · CLOSED</span><span class="lz-t">Chạy Redis Lua (<code>timeout = 30 ms</code>)</span><span class="lz-d">Mọi lời gọi đi qua Redis Lua với <code>enableOfflineQueue: false</code>. Lỗi hoặc quá giờ liên tiếp tăng biến <code>failures</code>. Đủ <code>3</code> lỗi liên tiếp ⇒ nhảy sang <code>OPEN</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Trạng thái 2 · OPEN</span><span class="lz-t">Đi vòng cực nhanh (<code>&lt; 0,05 ms</code>)</span><span class="lz-d"><strong>Không</strong> chạm vào Redis trong suốt <code>cooldownMs</code>! Đi thẳng chính sách từng hạng: Hạng 1 dùng bộ đếm cục bộ suy giảm, Hạng 2 dùng trần cục bộ siết chặt, Hạng 3 đóng cửa <code>503</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Trạng thái 3 · HALF-OPEN</span><span class="lz-t">Thả đúng 1 request dò</span><span class="lz-d">Hết <code>cooldownMs</code>, cho đúng <strong>1</strong> request thử gọi lại Redis (các request khác vẫn đi đường dự phòng nhanh). Thành công ⇒ tự về <code>CLOSED</code>; thất bại ⇒ quay lại <code>OPEN</code> nghỉ thêm một nhịp.</span></div>
  <div class="lz-step"><span class="lz-k">Lá chắn · Bounded LRU</span><span class="lz-t">Chống tràn RAM dự phòng</span><span class="lz-d">Chặn trần kích thước <code>Map</code> dự phòng tại <code>MAX_LOCAL_KEYS</code> (đẩy khoá ít dùng nhất ra) để làn sóng giả mạo IP lúc Redis chết không làm Node.js chết OOM.</span></div>
</div>

<table>
  <thead>
    <tr>
      <th>Hạng Endpoint</th>
      <th>Ví dụ (LabFlow / <code>cuongthai.com</code>)</th>
      <th>Chính sách khi Redis CHẾT</th>
      <th>Vì sao đánh đổi này thắng</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Hạng 1 · Đọc công khai / cốt lõi</strong></td>
      <td><code>GET /labs</code>, <code>GET /courses</code>, <code>GET /feed</code></td>
      <td><strong>Fail-open + Bộ đếm cục bộ suy giảm</strong> (vd <code>limit / N</code> mỗi pod trong LRU có trần)</td>
      <td>Giữ trang sống 100% cho người dùng thật nhưng vẫn chặn được spam thô trên từng pod.</td>
    </tr>
    <tr>
      <td><strong>Hạng 2 · Tốn tiền / Ghi nặng / Đăng nhập</strong></td>
      <td><code>POST /ai/chat</code>, <code>POST /auth/login</code>, <code>POST /export-pdf</code></td>
      <td><strong>Siết chặt trần cục bộ</strong> (vd <code>1–2 req/phút/pod</code> cho AI; trần cục bộ siết chặt theo IP + tài khoản cho đăng nhập) + chốt trần tiền ngày</td>
      <td>Đánh đổi có chủ đích: nếu đặt đăng nhập vào fail-closed <code>503</code> thì khi Redis chết không ai đăng nhập được — biến sự cố phụ thành sập đúng như cảnh báo phía trên; siết trần cục bộ theo IP + tài khoản giữ đăng nhập sống trong khi vẫn kìm dò mật khẩu và tiền LLM.</td>
    </tr>
    <tr>
      <td><strong>Hạng 3 · Bảo mật rủi ro cao / Tiền bạc</strong></td>
      <td><code>POST /otp/verify</code>, <code>POST /payments/charge</code></td>
      <td><strong>Fail-Closed (<code>503</code> + <code>Retry-After</code>)</strong> hoặc đối chiếu kho phụ (CSDL/biên)</td>
      <td>Gián đoạn ngắn ở phạm vi hẹp vài phút an toàn hơn rất nhiều so với để lộ cửa sổ dò OTP 6 số hay rút tiền không kiểm soát.</td>
    </tr>
  </tbody>
</table>

<p>Demo 3 (<code>chay/sysd-5-3-phan-tan/03-redis-chet-fail-open-closed-cb.mjs</code>) chứng minh sống cả 3 lớp: Phần A dựng một <strong>máy chủ TCP blackhole thật</strong> (cổng <code>18736</code> — nhận kết nối xong im bặt không trả lời!) để lật tẩy bẫy Redis treo; Phần B giết rồi bật lại <strong>Redis 8.2.2 thật</strong> (cổng <code>18735</code>) qua đủ 3 hạng endpoint và quan sát cầu dao tự phục hồi <code>HALF-OPEN → CLOSED</code>; Phần C bơm <code>10.000</code> IP giả mạo vào <code>BoundedLocalLimiter(1000)</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sysd-5-3-phan-tan/03-redis-chet-fail-open-closed-cb.mjs (Cau hinh ioredis + Circuit Breaker chuan production)</span>
const redisClient = new Redis({
  host: &#39;127.0.0.1&#39;,
  port: REDIS_PORT,
  maxRetriesPerRequest: 1,     <span class="tok-comment">// khong thu lai 20 lan tren duong nong</span>
  connectTimeout: 100,         <span class="tok-comment">// cat nhanh neu khong bat tay TCP duoc</span>
  commandTimeout: 30,          <span class="tok-comment">// khoa chat 30 ms cho moi lenh</span>
  enableOfflineQueue: false,   <span class="tok-comment">// BAT BUOC: tu choi ngay khi mat mang, khong don RAM</span>
  retryStrategy: (times) =&gt; Math.min(times * 50, 150),
  lazyConnect: true,
});
redisClient.on(&#39;error&#39;, () =&gt; {}); <span class="tok-comment">// bat su kien error de Node khong tu kill tien trinh</span></code></pre>

<div class="out">=== PHAN A: BAY REDIS TREO (BLACKHOLE TCP, 15 REQ LIEN TIEP) ===
Co che                              | Goi Redis | Cho qua | Chan 429 | Tong tg(ms) | p50(ms) | p99(ms)
--------------------------------------------------------------------------------------------------------
1. Naive Fail-Open (200ms, no CB)   |        15 |      15 |        0 |      3036.5 |  202.24 |  204.70
2. Circuit Breaker (30ms, trip=3)   |         3 |       5 |       10 |        94.8 |    0.00 |   32.41
=&gt; Cat giam tong thoi gian cho loi: 32.0x | Trang thai cau dao cuoi: OPEN

=== PHAN B: GIET REDIS 8.2.2 THAT -&gt; FALLBACK 3 NHOM ENDPOINT -&gt; TU PHUC HOI ===
Giai doan      | Nhom endpoint               | Nguon xu ly | 200 OK | 429 RL | 503 Err | Cau dao
--------------------------------------------------------------------------------------------------
1. Redis UP    | Tier 1: GET /labs (read)    | Redis Lua   |      5 |      3 |       0 | CLOSED
1. Redis UP    | Tier 2: POST /ai/chat (LLM) | Redis Lua   |      5 |      3 |       0 | CLOSED
1. Redis UP    | Tier 3: POST /otp/verify    | Redis Lua   |      5 |      3 |       0 | CLOSED
2. Redis DOWN  | Tier 1: GET /labs (read)    | Local (3)   |      3 |      5 |       0 | OPEN
2. Redis DOWN  | Tier 2: POST /ai/chat (LLM) | Local (1)   |      1 |      7 |       0 | OPEN
2. Redis DOWN  | Tier 3: POST /otp/verify    | Fail-Closed |      0 |      0 |       8 | OPEN
3. Redis BACK  | Tier 3: POST /otp/verify    | Redis Lua   |      5 |      3 |       0 | CLOSED

=== PHAN C: CHONG TRAN RAM OOM CHO BO DEM CUC BO DU PHONG (BOUNDED LRU) ===
- Bom 10,000 IP gia lap luc Redis chet | Tran cau hinh MAX_LOCAL_KEYS = 1000
- So khoa thuc te trong Map: 1000 (khong tang vo han -&gt; chong Exited 137 OOMKilled!)</div>

<p>Số đo từ một lần chạy thật trên máy soạn (macOS arm64, Node 26.8.1, Redis 8.2.2 — tổng thời gian tính theo ms sẽ dao động nhẹ từng lần chạy). Nhìn từng con số biết nói:</p>

<ul>
  <li><strong>Phần A (Redis treo kiểu blackhole):</strong> Fail-Open ngây thơ bắt <em>mọi request</em> ngồi đợi <code>~202 ms</code> (tổng <strong><code>3.036,5 ms</code></strong>, cho lọt sạch <code>15/15</code> — vừa chậm vừa mất kiểm soát!). Với cầu dao <code>30 ms</code> (<code>trip = 3</code>), chỉ 3 request đầu trả giá <code>~30 ms</code> để ngắt mạch; từ request #4..#15 đi vòng qua Redis trong <code>0,00 ms</code> (tổng <strong><code>94,8 ms</code> — nhanh hơn <code>32,0×</code>!</strong>) mà bộ đếm cục bộ dự phòng vẫn chặn được <code>10/15</code> request thừa!</li>
  <li><strong>Phần B (Giết và bật lại Redis thật):</strong> Khi Redis chết, Hạng 1 hạ cấp mượt (<code>3×200</code>, <code>5×429</code>), Hạng 2 siết chặt AI xuống <code>1×200</code> (<code>7×429</code>), còn Hạng 3 đóng cửa bảo vệ OTP (<code>8×503</code>). Khi Redis lên lại và hết thời gian nghỉ (cooldown), 1 lượt dò <code>HALF-OPEN</code> thành công tự kéo cầu dao về <code>CLOSED</code> mà không cần khởi động lại app.</li>
  <li><strong>Phần C (Chặn tràn RAM bằng LRU):</strong> Dù bị dội <code>10.000</code> IP giả lúc Redis chết, <code>BoundedLocalLimiter</code> giữ chặt kích thước ở đúng <strong><code>1.000</code> khoá</strong>.</li>
</ul>

<div class="note-ct"><p><strong>Liên hệ thực tế (<code>cuongthai.com</code>):</strong> Đúng mô hình cầu dao 3 trạng thái này đang chạy thật trên cổng AI của <code>cuongthai.com</code>: khi cổng gọi LLM số 1 gặp lỗi xác thực (<code>401/403</code>), cầu dao cho cổng đó nghỉ <strong>10 phút</strong> và cứ <strong>30 giây</strong> gửi một yêu cầu dò (probe) để cổng sống lại thì tự quay về, đồng thời tự chuyển sang cổng dự phòng để người dùng không thấy lỗi. Tương tự, <code>cuongthai.com</code> kết hợp giới hạn câu hỏi AI (theo phút/ngày/IP) với trần chi phí tiền theo ngày hai mức (mức mềm cắt việc chạy nền, mức cứng cắt tất cả) — đúng triết lý Hạng 2 siết chặt chứ không mở toang mù quáng cho các route tốn tiền.</p></div>

<h3>5. Nếu… thì sao? &amp; Góc kẻ xấu</h3>

<p>Kẻ tấn công không chỉ gửi nhanh vào một máy chủ — họ nhắm thẳng vào những khe hở sinh ra từ kiến trúc phân tán và chế độ dự phòng. Xem 4 kịch bản thực chiến:</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Tấn công rải đều nhiều vùng (Multi-Region Spray Attack)</div><div class="lz-nsub"><strong>Đòn đánh:</strong> Botnet thuê proxy giá rẻ ở SG, US và EU rồi chia đều lượt dò mật khẩu hoặc cào dữ liệu vào cả 3 vùng trong khoảng trễ <code>Δt + WAN</code>, nhằm nhân hạn mức lên gấp <code>R×</code> nếu đồng bộ chậm hoặc tắt đồng bộ. <strong>Cách phòng:</strong> Giữ chu kỳ sync ngắn (<code>50–100 ms</code>) cho khoá nóng, chặn thêm lớp danh tiếng IP ở biên (Cloudflare/WAF ở <a href="/courses/system-design/learn?lessonSlug=sysd-5-4-dat-dau">Bài 5.4</a>), và ghim các route đăng nhập/OTP về vùng chủ hoặc fail-closed.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Cố tình đánh sập Redis để ép mở cửa (Force Fail-Open)</div><div class="lz-nsub"><strong>Đòn đánh:</strong> Kẻ xấu bơm ngập các khoá có độ phân tán cao (tham số URL ngẫu nhiên, header giả, xoay IP liên tục) để làm tràn <code>maxmemory</code> hoặc nghẽn CPU Redis, chờ app mở cầu dao sang fail-open mù quáng rồi tung đợt hai đánh thẳng <code>/otp/verify</code> hoặc <code>/ai/chat</code>. <strong>Cách phòng:</strong> Tách cụm Redis riêng cho rate limit (không dùng chung RAM với cache ứng dụng), tuyệt đối không fail-open mù quáng cho Hạng 2/3, và luôn chạy bộ đếm cục bộ có trần LRU kể cả khi cầu dao đang <code>OPEN</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Tràn RAM bộ đếm cục bộ dự phòng gây chết container (<code>Exited 137</code>)</div><div class="lz-nsub"><strong>Đòn đánh / Sự cố:</strong> Redis chết 15 phút đúng lúc có bão lưu lượng từ hàng trăm nghìn IP. Một bảng <code>new Map()</code> dự phòng viết vội không đặt giới hạn số phần tử sẽ phình mãi cho tới khi nhân Linux giết sạch container Node.js bằng <code>Exited (137)</code> OOMKilled (giống sự cố container hết RAM từng xảy ra thật trên VPS 6 GB của <code>cuongthai.com</code>!). <strong>Cách phòng:</strong> Luôn bọc kho dự phòng bằng LRU có trần cứng (đã kiểm chứng ở Demo 3 Phần C) kèm dọn TTL để RAM phẳng lì (vd <code>50.000</code> khoá chỉ tốn vài MB).</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Số pod <code>N</code> cũ kỹ khi autoscale hoặc tách mạng (Split-Brain)</div><div class="lz-nsub"><strong>Nếu… thì sao:</strong> Bạn chia cứng trần dự phòng cục bộ = <code>LIMIT / 4</code> vì nghĩ đang có 4 pod, rồi lưu lượng tăng và Kubernetes tự mở lên <code>20</code> pod ngay trước khi Redis chết (hoặc đứt mạng tách 10 pod ra). Lập tức hạn mức thực nhảy gấp <code>5×</code> — ngược lại nếu chia cứng <code>LIMIT / 20</code> lúc ban đêm chỉ chạy 4 pod thì người dùng thật bị bóp còn 20%! <strong>Cách phòng:</strong> Khi bình thường dùng đồng bộ delta tập trung hoặc thuê lô (không phụ thuộc cứng vào <code>N</code>); còn cho chế độ dự phòng thì đếm xấp xỉ số pod đang sống bằng khoá nhịp tim TTL ngắn (<code>rl:pods:{podId}</code>) cập nhật lúc Redis khoẻ rồi lưu tạm trong RAM.</div></div></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — để nguyên mặc định <code>enableOfflineQueue: true</code> của <code>ioredis</code> trên rate limiter!</strong> Khi Redis đứt kết nối, <code>ioredis</code> mặc định âm thầm xếp hàng mọi lệnh mới vào một mảng JavaScript trong RAM Node.js chờ Redis sống lại. Ở mức <code>5.000 QPS</code> mỗi pod, chỉ 30 giây chập chờn Redis đã tích tụ <strong><code>150.000</code> Promise chờ</strong> trong RAM, làm request treo tới khi hết timeout HTTP, rồi đúng mili-giây Redis vừa lên lại thì dội ngược cả 150.000 lệnh cũ vào đánh sập Redis tập hai (<em>bão phát lại — replay storm</em>)! Luôn đặt <strong><code>enableOfflineQueue: false</code></strong>, <strong><code>maxRetriesPerRequest: 1</code></strong> và <strong><code>commandTimeout</code> ngắn (<code>20–50 ms</code>)</strong> cho client Redis của rate limiter — và nhớ rằng khi bật <code>enableOfflineQueue: false</code>, app phải gọi <code>await redis.connect()</code> (hoặc kiểm tra <code>redis.status === &#39;ready&#39;</code>) trước khi gửi lệnh, để cầu dao xử lý gọn lúc mất kết nối.</p></div>

<h3>6. Ở công ty làm thế nào</h3>

<p>Các hệ thống lớn ngoài đời hiếm khi theo đuổi ảo tưởng "chính xác 100% toàn cầu với độ trễ bằng 0" — vật lý không cho phép điều đó. Đây là cách các đội kỹ sư viết Design Doc và ADR cho dịch vụ rate limiter phân tán:</p>

<ul>
  <li><strong>Tham chiếu thực tế từ các hãng lớn (có nguồn chính thức):</strong>
    <ul>
      <li><strong>Stripe Engineering (2017, <a href="https://stripe.com/blog/rate-limiters" target="_blank" rel="noopener">Scaling your API with rate limiters</a>):</strong> Nêu rõ chạy bộ giới hạn dùng Redis theo cơ chế <strong>fail-open</strong> khi Redis lỗi để rate limiter không bao giờ trở thành điểm hỏng đơn đánh sập API chính, kết hợp chạy bóng (dark launch) trước khi bật chặn thật.</li>
      <li><strong>Kiến trúc Cell của AWS (<a href="https://docs.aws.amazon.com/wellarchitected/latest/reducing-scope-of-impact-with-cell-based-architecture/reducing-scope-of-impact-with-cell-based-architecture.html" target="_blank" rel="noopener">Well-Architected Whitepaper</a>):</strong> Cô lập khách hàng vào từng ô/vùng độc lập để một khoá nóng, một lần chuyển dự phòng Redis hay một nhịp ngắt cầu dao không bao giờ lan rộng toàn cầu.</li>
      <li><strong>Google SRE Book (<a href="https://sre.google/sre-book/table-of-contents/" target="_blank" rel="noopener">Handling Overload &amp; Cascading Failures</a>):</strong> Nhấn mạnh timeout ngắn, bỏ bớt tải (load shedding) và cầu dao để phụ thuộc chậm hỏng nhanh thay vì làm cạn luồng/socket của dịch vụ gọi.</li>
    </ul>
  </li>
  <li><strong>Tách cụm Redis riêng với <code>volatile-ttl</code> (không dùng chung với cache ứng dụng, và tránh <code>noeviction</code>):</strong> Nhét chung khoá rate limit với cache dữ liệu vào một Redis chạy chính sách đẩy khoá <code>allkeys-lru</code> (<a href="/courses/redis/learn?lessonSlug=rd-9-2-day-khoa">Redis 9.2</a>) nghĩa là mỗi lần cache đầy, Redis có thể âm thầm xoá mất bộ đếm giới hạn và cấp hạn mức vô hạn cho kẻ xấu! Hãy đặt rate limit trên cụm Redis riêng với <strong><code>volatile-ttl</code></strong> (mọi khoá limiter đều có TTL nên nếu RAM tăng đột biến, Redis đẩy trước các khoá sắp hết hạn), giữ dư ≥ <code>50%</code> RAM và gắn cảnh báo chủ động trên <strong><code>used_memory / maxmemory</code></strong> (vd cảnh báo ở 70%, báo động ở 80%). <strong>Vì sao KHÔNG nên dùng <code>noeviction</code>?</strong> Với <code>noeviction</code>, hễ chạm trần <code>maxmemory</code> là mọi lệnh ghi (<code>INCRBY</code>, <code>HINCRBY</code>) lập tức trả lỗi <code>OOM</code> — khiến rate limiter coi như Redis đã hỏng và rơi ngay vào nhánh fail-open/fail-closed!</li>
  <li><strong>Cấu hình chính sách theo hạng endpoint (không viết cứng trong code):</strong> Lưu bảng <code>{ tier, algorithm, syncMode, failPolicy, degradedLocalLimit }</code> có thể nạp lại nóng (hot-reload) để kỹ sư trực sự cố có thể chuyển riêng một endpoint đang bị tấn công từ <code>degraded-local</code> sang <code>fail-closed</code> mà không cần deploy lại.</li>
  <li><strong>Giám sát &amp; cảnh báo bắt buộc từ ngày đầu:</strong> Theo dõi <code>ratelimit_redis_latency_ms</code> (p95/p99), <code>ratelimit_circuit_state</code> (<code>0=CLOSED, 1=OPEN, 2=HALF_OPEN</code> — báo động ngay nếu <code>OPEN</code> kéo dài quá 60 giây!), <code>ratelimit_fallback_total{tier,policy}</code>, <code>ratelimit_sync_lag_ms</code>, tỷ lệ <code>used_memory / maxmemory</code> trên cụm Redis riêng, và <code>ratelimit_local_lru_evictions_total</code> (đột biến số lượt đẩy LRU khi Redis chết là dấu hiệu rõ ràng đang có tấn công xoay IP!).</li>
  <li><strong>Tương đương bên Spring Boot / Java:</strong> Trong backend Spring Boot (như dịch vụ Java của LabFlow), kết hợp timeout lệnh ngắn của <strong>Lettuce</strong> (vd <code>spring.data.redis.timeout=30ms</code>) với <strong>Resilience4j <code>CircuitBreaker</code></strong> và bộ đệm cục bộ <strong>Caffeine</strong> có trần (<code>maximumSize(50_000)</code>) làm hàm dự phòng. <em>(Đoạn mã dưới đây chỉ minh hoạ — không chạy trong bài vì thư mục làm việc không có dự án Maven/Gradle Spring Boot. Lưu ý khác biệt hành vi quan trọng so với Demo 3: mặc định Resilience4j tính theo <strong>tỷ lệ lỗi</strong> trên một <strong>cửa sổ trượt</strong> — cấu hình qua <code>failureRateThreshold</code> và <code>slidingWindowSize</code>, mở lại sau <code>waitDurationInOpenState</code> — KHÔNG phải ngưỡng "3 lỗi liên tiếp" như bản rút gọn ở Demo 3, nên đừng nhầm hai bản có ngưỡng ngắt giống hệt nhau.)</em></li>
</ul>

<pre><code class="language-java"><span class="tok-comment">// Minh hoa Spring Boot + Resilience4j CircuitBreaker (khong chay o day; ngat theo ty le loi cua so truot)</span>
@CircuitBreaker(name = &quot;rateLimitRedis&quot;, fallbackMethod = &quot;fallbackCheck&quot;)
public LimitDecision checkDistributed(String key, EndpointTier tier) {
    <span class="tok-comment">// Goi script Lua EVALSHA qua StringRedisTemplate voi timeout Lettuce 30 ms</span>
    return redisLuaLimiter.evaluate(key, tier);
}

public LimitDecision fallbackCheck(String key, EndpointTier tier, Throwable ex) {
    if (tier == EndpointTier.SECURITY_CRITICAL) {
        return LimitDecision.serviceUnavailable(503, 5); <span class="tok-comment">// fail-closed cho OTP / thanh toan</span>
    }
    boolean ok = boundedCaffeineLocalLimiter.tryAcquire(key, tier.degradedLocalCap());
    return ok ? LimitDecision.allowDegraded() : LimitDecision.reject429();
}</code></pre>

<p>Bước tiếp theo ở <a href="/courses/system-design/learn?lessonSlug=sysd-5-4-dat-dau">Bài 5.4</a>, ta chốt mảnh ghép cuối của GateGuard: đặt từng lớp chặn <em>ở đâu</em> (biên Cloudflare vs gateway nginx vs middleware ứng dụng) và xử lý bẫy IP thật sau proxy.</p>

<h3>7. Phỏng vấn viên sẽ hỏi</h3>

<ol>
  <li><strong>Intern / Fresher — "Khi Redis sập, rate limiter của em nên fail-open hay fail-closed?"</strong>
    <p><em>Câu trả lời mẫu:</em> Không chọn một đáp án cứng cho cả hệ thống mà quyết định <strong>theo từng hạng endpoint</strong>. Các route đọc công khai (<code>GET /labs</code>, <code>GET /courses</code>) nên <strong>fail-open kèm bộ đếm cục bộ suy giảm trong RAM</strong> để sự cố Redis không đánh sập toàn bộ trang web. Các route tốn tiền (<code>POST /ai/chat</code>) siết xuống trần cục bộ rất thấp. Các route bảo mật/tiền (<code>POST /otp/verify</code>, <code>POST /payments/charge</code>) chọn <strong>fail-closed (<code>503</code>)</strong> để chặn dò OTP trong lúc Redis sập. Demo 3 đã chạy thật đồng thời cả 3 chính sách khi giết Redis và tự phục hồi khi Redis lên lại.</p>
    <p><em>Câu hỏi đào sâu "vì sao":</em> "Sao phải thêm bộ đếm cục bộ suy giảm thay vì bỏ qua rate limit hoàn toàn khi fail-open?" → Vì mở cửa trắng khiến CSDL và CPU hoàn toàn trần trụi trước làn sóng spam trong lúc Redis hỏng; bộ đếm LRU cục bộ vẫn chặn được spam thô trên từng pod chỉ trong <code>&lt; 0,05 ms</code>.</p>
    <p><em>Lỗi hay gặp:</em> Nói "luôn fail-closed cho an toàn" (biến 2 phút chuyển dự phòng Redis thành sập toàn trang) hoặc "luôn fail-open để không chặn khách" (mở toang cửa sổ dò OTP và đốt tiền LLM).</p>
  </li>
  <li><strong>1–2 năm — "Vì sao đã cấu hình &#39;fail-open&#39; mà khi Redis bị treo im lặng, cả cụm API Node.js vẫn chết theo?"</strong>
    <p><em>Câu trả lời mẫu:</em> Khi Redis chết sạch, OS trả <code>ECONNREFUSED</code> trong <code>&lt; 1 ms</code>; nhưng khi đứt mạng ngầm (blackhole) hoặc Redis bị treo swap, mỗi request <strong>ngồi đợi hết timeout</strong>. Theo Định luật Little (<code>L = λ × W</code>), nếu mỗi request chờ 5–10 giây (hoặc <code>ioredis</code> mặc định <code>enableOfflineQueue: true</code> xếp hàng lệnh trong RAM), hàng nghìn Promise dồn ứ sẽ làm cạn socket và tràn RAM. Ở Demo 3 Phần A với server TCP blackhole thật, Fail-Open ngây thơ (timeout <code>200 ms</code>, không cầu dao) làm <code>15</code> request chờ hết <strong><code>3.036,5 ms</code></strong> (<code>p50 = 202,24 ms</code>), còn timeout <code>30 ms</code> + <code>enableOfflineQueue: false</code> + <strong>Circuit Breaker</strong> (<code>trip = 3</code>) giảm tổng thời gian chờ <strong><code>32,0×</code></strong> xuống còn <strong><code>94,8 ms</code></strong> (<code>p50 = 0,00 ms</code>)!</p>
    <p><em>Câu hỏi đào sâu "vì sao":</em> "Cầu dao làm sao biết Redis sống lại mà không dội bão request vào kiểm tra?" → Sau khi hết <code>cooldownMs</code>, cầu dao chuyển sang <code>HALF-OPEN</code> và chỉ thả đúng <strong>1 request dò</strong> vào Redis trong khi mọi request khác vẫn đi đường dự phòng nhanh; dò thành công mới đóng mạch về <code>CLOSED</code>.</p>
    <p><em>Lỗi hay gặp:</em> Quên tắt <code>enableOfflineQueue</code> trong <code>ioredis</code> hoặc quên đặt trần LRU cho <code>Map</code> dự phòng (dẫn tới OOMKill khi gặp tấn công xoay IP).</p>
  </li>
  <li><strong>2–3 năm — "So sánh Đếm cục bộ + Đồng bộ định kỳ với Thuê lô hạn mức (Quota Leasing) cho một khoá nóng trên 20 app server."</strong>
    <p><em>Câu trả lời mẫu:</em> Cả hai đều giảm <code>75–95%</code> lệnh Redis và xử lý phần lớn request trong RAM ở <code>&lt; 0,05 ms</code>, nhưng đánh đổi hai chiều sai số ngược nhau. <strong>Đồng bộ phần tăng định kỳ</strong> (gửi <code>INCRBY delta</code> mỗi <code>Δt</code> ms) có <strong><code>0%</code> chặn sớm</strong> nhưng chấp nhận <strong>vượt ngưỡng có chặn trên (<code>~λ × Δt</code>)</strong> — ở Demo 1 trên 4 nút (<code>LIMIT = 100</code>), sync <code>50 ms</code> giảm <code>75,6%</code> lệnh Redis với vượt <code>+12%</code>, còn <code>200 ms</code> giảm <code>93,3%</code> nhưng vượt <code>+50%</code>. <strong>Quota Leasing</strong> (mượn lô <code>chunk = 10</code> nguyên tử từ Redis) bảo đảm <strong>tuyệt đối <code>0%</code> vượt ngưỡng</strong> (giảm <code>92,2%</code> lệnh Redis), nhưng khi tải lệch các nút vắng ôm giữ lô chưa dùng làm Demo 1 bị kẹt <strong><code>27</code> token (<code>-27%</code> chặn sớm)</strong> — khắc phục bằng cách thu nhỏ kích thước lô động khi hạn mức gần cạn.</p>
    <p><em>Câu hỏi đào sâu "vì sao":</em> "Vì sao đồng bộ định kỳ bắt buộc gửi <code>INCRBY delta</code> chứ không gửi <code>SET tổng_mới</code>?" → Vì hai nút đẩy đồng thời sẽ ghi đè phần tăng của nhau (lost update); phần tăng cộng dồn có tính giao hoán.</p>
    <p><em>Lỗi hay gặp:</em> Quét flush <em>mọi</em> khoá theo đồng hồ thay vì chỉ flush khoá có thay đổi (dirty keys) — dễ làm tăng gấp đôi tải Redis khi nhiều khoá nguội (đã kiểm ở Demo 1 với <code>HOT_KEYS = 500</code>).</p>
  </li>
  <li><strong>Senior (3+ năm) — "Thiết kế rate limiter cho GateGuard chạy chủ động-chủ động ở 3 vùng (SG, US, EU) với ngân sách <code>p99 &lt; 5 ms</code>. Xử lý hạn mức toàn cầu, gói tin ngược thứ tự và route bảo mật ra sao?"</strong>
    <p><em>Câu trả lời mẫu:</em> Tuyệt đối không đặt RTT xuyên vùng <code>~180 ms</code> lên đường nóng request. Đặt một cụm Redis riêng ở mỗi vùng (chạy Lua nội vùng tránh chờ WAN) và tách route theo mức nhất quán: (a) <strong>API chung và hạn mức tenant toàn cầu</strong> dùng <strong>Redis tại vùng + Đồng bộ bất đồng bộ G-Counter CRDT Hash</strong> (<code>{SG: c1, US: c2, EU: c3}</code>) với tên khoá căn theo mốc giờ tuyệt đối (<code>floor(now / windowMs)</code>), mỗi vùng chỉ tăng trường riêng (<code>HINCRBY</code>) và hợp nhất trường của vùng khác bằng <code>max(cur, incoming)</code> để gói tin WAN trùng lặp hay đến ngược thứ tự không làm hỏng trạng thái. Ở Demo 2 trên 3 Redis thật (<code>LIMIT = 60</code>, sync <code>60 ms</code>, WAN một chiều <code>90 ms</code>), người dùng 1 vùng đi qua đúng <code>60/60</code> (<code>0</code> chặn oan, trái ngược <code>40/60</code> bị chặn oan ở cách chia cứng <code>LIMIT/3</code>!), độ trễ không bao giờ chờ WAN, và luồng rải 3 vùng bị ghìm ở <code>72/120</code> (vượt <code>+20%</code> có chặn so với <code>+100–200%</code> không sync). (b) <strong>Route bảo mật rủi ro cao/tiền (OTP, thanh toán)</strong> tránh vượt ngưỡng bằng cách <strong>ghim vùng chủ (cell pinning)</strong> hoặc gọi đồng bộ + fail-closed, còn đăng nhập dùng trần cục bộ siết chặt theo IP + tài khoản khi dự phòng để tránh khoá toàn bộ user. (c) Mọi vùng đều gắn timeout <code>30 ms</code>, <code>enableOfflineQueue: false</code>, cầu dao 3 trạng thái, dự phòng LRU có trần và cụm Redis riêng chạy <code>volatile-ttl</code> kèm cảnh báo <code>used_memory/maxmemory</code>.</p>
    <p><em>Câu hỏi đào sâu "vì sao":</em> "Nếu rút chu kỳ phát tin xuyên vùng từ <code>60 ms</code> xuống <code>5 ms</code> (giữ nguyên WAN <code>90 ms</code>) thì có ép mức vượt toàn cầu về gần 0 không?" → Không: độ trễ cáp quang một chiều (<code>90–150 ms</code> xuyên đại dương) chi phối hoàn toàn! Khi chạy kiểm chứng <code>SYNC_MS=5 WAN_ONEWAY_MS=90</code> trong Demo 2, số vòng phát tin WAN tăng gấp 9 lần (<code>12 → 111</code> vòng), nhưng mức vượt vẫn không thể tụt dưới <code>+12 (+20,0%)</code> (<code>72/120</code>) vì mọi request đến trong khoảng <code>90 ms</code> gói tin đang bay trên biển vẫn chưa tới vùng kia — vật lý đặt sàn vượt ngưỡng thô cỡ <code>~λ × WAN_một_chiều</code>.</p>
    <p><em>Lỗi hay gặp:</em> Đề xuất chia cứng <code>LIMIT / 3</code> mà không nhận ra sẽ chặn oan 67% người dùng bình thường ở một vùng, quên gắn hậu tố mốc giờ tuyệt đối cho cửa sổ đa vùng, hoặc dùng <code>HSET</code> đồng bộ chéo mà quên phép hợp nhất đơn điệu CRDT.</p>
  </li>
</ol>

<h3>8. Chạy thử từng bước</h3>

<p>Cả ba demo đều tự bật các máy chủ <code>redis-server</code> tạm sạch sẽ trên <code>127.0.0.1</code> (dải cổng <code>18731–18736</code>, không ghi tệp ra đĩa) và tự tắt gọn trong khối <code>finally</code>. Đảm bảo máy bạn đã có <strong>Node 22+</strong> và <strong><code>redis-server</code></strong> trong <code>PATH</code> (macOS/Linux; trên Windows dùng WSL2 hoặc Redis qua Docker), rồi chạy lần lượt:</p>

<pre><code class="language-bash"><span class="tok-comment"># 1. Uoc luong 100k QPS + doi dau Central Sync, Local Periodic Sync va Quota Leasing tren Redis that</span>
node chay/sysd-5-3-phan-tan/01-uoc-luong-va-dong-bo-cuc-bo.mjs

<span class="tok-comment"># 2. Dung 3 Redis that (SG, US, EU) so sanh Khong sync vs Chia cung vs G-Counter CRDT Sync</span>
node chay/sysd-5-3-phan-tan/02-da-vung-va-vuot-nguong.mjs

<span class="tok-comment"># 3. Do bay Redis treo (blackhole TCP), giet/bat lai Redis qua 3 hang endpoint va chong OOM bang LRU</span>
node chay/sysd-5-3-phan-tan/03-redis-chet-fail-open-closed-cb.mjs</code></pre>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
  <ol>
    <li><strong>Tái hiện bẫy flush khoá nguội &amp; thu nhỏ lô thuê token:</strong> Chạy <code>HOT_KEYS=500 LEASE_CHUNK=2 node chay/sysd-5-3-phan-tan/01-uoc-luong-va-dong-bo-cuc-bo.mjs</code>. Quan sát vì sao flush ngây thơ <code>500</code> khoá mỗi <code>50 ms</code> trên <code>20</code> nút sinh tới <code>200.000 lệnh/s</code> (<code>+100,0%</code> tệ hơn cả Central Sync!), và so sánh cách <code>LEASE_CHUNK=2</code> kéo số token bị kẹt ở tải lệch (dòng <code>4b</code>) từ <code>27</code> xuống chỉ còn <code>3</code> (đổi lại số lệnh Redis tăng từ <code>11</code> lên <code>51</code>).</li>
    <li><strong>Chứng minh sàn vật lý tốc độ ánh sáng bằng hai lần chạy tách biến (mỗi lần chỉ đổi MỘT tham số!):</strong> Lần 1 giữ nguyên độ trễ WAN ở <code>90 ms</code> và tăng tần suất phát tin gấp <code>3×</code>: chạy <code>SYNC_MS=20 WAN_ONEWAY_MS=90 node chay/sysd-5-3-phan-tan/02-da-vung-va-vuot-nguong.mjs</code> — quan sát số vòng phát tin WAN nhảy từ <code>12</code> lên <code>32</code> nhưng mức vượt vẫn mắc ở khoảng <code>+12 (+20,0%)</code> (<code>72/120</code>). Lần 2 giữ nguyên chu kỳ đồng bộ ở <code>60 ms</code> và chỉ nâng độ trễ WAN một chiều: chạy <code>SYNC_MS=60 WAN_ONEWAY_MS=150 node chay/sysd-5-3-phan-tan/02-da-vung-va-vuot-nguong.mjs</code> — kiểm chứng việc chỉ tăng WAN đã đẩy mức vượt 3 vùng nhảy vọt từ <code>+12 (+20,0%)</code> lên <code>+27 (+45,0%)</code> (<code>87/120</code>, <code>SG=29, US=29, EU=29</code>), chứng minh sạch rằng thời gian truyền cáp quang đặt sàn vật lý.</li>
    <li><strong>Thử tải bẫy blackhole nặng hơn &amp; siết trần LRU:</strong> Chạy <code>NAIVE_TIMEOUT_MS=400 CB_TIMEOUT_MS=20 FAIL_THRESHOLD=2 MAX_LOCAL_KEYS=250 node chay/sysd-5-3-phan-tan/03-redis-chet-fail-open-closed-cb.mjs</code>. So sánh mức cắt giảm tổng thời gian chờ lỗi nhảy vọt lên <code>&gt;100×</code> nhờ Circuit Breaker và xác nhận <code>BoundedLocalLimiter</code> ghìm chặt <code>10.000</code> IP giả tại đúng <code>250</code> mục.</li>
    <li><strong>Tự cài đặt co giãn kích thước lô (adaptive chunk sizing) cho Quota Leasing:</strong> Sao chép <code>01-uoc-luong-va-dong-bo-cuc-bo.mjs</code> ra tệp nháp và sửa <code>LEASE_LUA</code> để mỗi khi <code>avail &lt;= SIM_NODES * want</code> (vd <code>avail &lt;= 40</code>), Redis tự thu <code>grant</code> về <code>1</code> (hoặc <code>math.max(1, math.floor(avail / 4))</code>). Chạy lại dòng <code>4b</code> (tải lệch) và xác nhận số token kẹt giảm mạnh mà vẫn giữ <code>0,0%</code> vượt ngưỡng.</li>
  </ol>
  <p><strong>Đạt khi:</strong> Bài 1 hiện <code>+100.0% (lo!)</code> ở mốc <code>50 ms</code> Phần A và dòng <code>4b</code> cho qua <code>97/180</code> (<code>stranded = 3</code>) ở Phần B; Bài 2a (<code>SYNC_MS=20, WAN=90</code>) hiện <code>~32</code> vòng WAN trong khi vẫn quanh <code>72/120 (+12 / +20.0%)</code> và Bài 2b (<code>SYNC_MS=60, WAN=150</code>) nhảy lên <code>87/120 (+27 / +45.0%, SG=29, US=29, EU=29)</code> với <code>0</code> chặn oan tại SG; Bài 3 hiện Naive mất <code>~6.054 ms</code> so với Circuit Breaker <code>~44 ms</code> (nhanh hơn <code>&gt;100×</code>) và <code>lru.store.size === 250</code>; Bài 4 kéo số token kẹt ở tải lệch xuống dưới <code>10</code> mà không vượt ngưỡng.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Local Batching &amp; Periodic Delta Sync (Đếm cục bộ &amp; đồng bộ định kỳ)</span><span class="v">Kiểm tra hạn mức ngay trong RAM ứng dụng rồi gom phần tăng INCRBY đẩy về Redis theo chu kỳ hoặc ngưỡng để giảm 75–95% tải Redis.</span></div>
  <div class="kv"><span class="k">Bounded Overshoot (Vượt ngưỡng có chặn trên)</span><span class="v">Số request lọt thêm có kiểm soát (~λ × Δt) trong khe hở đồng bộ bất đồng bộ để đổi lấy độ trễ dưới mili-giây.</span></div>
  <div class="kv"><span class="k">Quota Leasing / Token Chunking (Thuê lô hạn mức)</span><span class="v">Mỗi app node mượn nguyên tử từng lô token từ Redis; bảo đảm 0% vượt ngưỡng, đổi lại một ít token có thể bị kẹt ở nút vắng tải.</span></div>
  <div class="kv"><span class="k">G-Counter CRDT (Bộ đếm chỉ tăng không xung đột)</span><span class="v">Bộ đếm Hash theo từng vùng hợp nhất đơn điệu bằng max(cur, incoming) giúp gói tin WAN trùng hoặc ngược thứ tự vẫn hội tụ đúng.</span></div>
  <div class="kv"><span class="k">Idempotent (Luỹ đẳng)</span><span class="v">Tính chất của phép toán chạy lặp lại nhiều lần vẫn cho đúng kết quả như chạy một lần (vd nhận US=25 hai lần qua max(25, 25) vẫn là 25).</span></div>
  <div class="kv"><span class="k">Fail-Open / Degraded Local / Fail-Closed (Mở cửa / Suy giảm cục bộ / Đóng cửa)</span><span class="v">Chọn theo từng hạng endpoint khi Redis chết: hạ cấp về bộ đếm cục bộ trong RAM (đọc/AI/đăng nhập) hay trả 503 (OTP/thanh toán).</span></div>
  <div class="kv"><span class="k">Circuit Breaker (Cầu dao 3 trạng thái)</span><span class="v">Cơ chế CLOSED → OPEN → HALF-OPEN ngắt gọi Redis đang treo để khỏi chờ hết timeout, định kỳ thả 1 request dò tự phục hồi.</span></div>
  <div class="kv"><span class="k">Bounded LRU Cache (Bộ đệm LRU có trần)</span><span class="v">Kho đệm RAM giới hạn số khoá tối đa, đẩy mục ít dùng nhất ra để bão IP giả mạo lúc Redis chết không làm OOM tiến trình.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Một cụm Redis trung tâm chạm hai bức tường vật lý khi mở rộng: <strong>nghẽn CPU 1 shard cho khoá nóng</strong> (khi một khoá dồn hàng chục nghìn QPS hoặc chạy script Lua nặng lên một shard) và <strong>độ trễ cáp quang ~180 ms RTT xuyên vùng</strong> (cao gấp <code>180×</code> so với <code>1 ms</code> nội vùng).</li>
  <li><strong>Đếm cục bộ + Đồng bộ phần tăng định kỳ</strong> (chỉ đẩy <code>INCRBY</code> cho dirty keys kèm ngưỡng đẩy sớm) giảm <strong><code>75,6%</code></strong> (sync <code>50 ms</code>) đến <strong><code>93,3%</code></strong> (sync <code>200 ms</code>) lệnh Redis với <code>p99 &lt; 0,01 ms</code> ở Demo 1, đổi lấy <strong>vượt ngưỡng có chặn</strong> (<code>+12%</code> tới <code>+50%</code>). <strong>Thuê lô hạn mức (<code>chunk = 10</code>)</strong> giữ <strong><code>0,0%</code> vượt ngưỡng</strong> và giảm <strong><code>92,2%</code></strong> lệnh Redis, đổi lấy <strong>token bị kẹt</strong> (<code>-27%</code> khi tải lệch), còn <strong>Chia khoá nóng (Hot-Key Sharding)</strong> và <strong>Envoy Global Rate Limit Service</strong> mở rộng thông lượng proxy/shard không trạng thái.</li>
  <li>Trên <strong>3 máy chủ Redis 8.2.2 thật (SG/US/EU)</strong> ở Demo 2, chạy độc lập lọt <code>+100%</code> (tới <code>3×</code>), chia cứng <code>LIMIT/3</code> chặn oan <strong><code>40/60</code> (<code>66,7%</code>)</strong> lưu lượng hợp lệ tại SG, còn <strong>Redis tại vùng + Đồng bộ G-Counter CRDT (<code>max()</code> kèm tên khoá căn mốc giờ tuyệt đối)</strong> đạt <code>0</code> lần chặn oan, né hoàn toàn <code>180 ms</code> WAN (số đo <code>p99 = 2,860 ms</code> có nhiễu loopback/timer), hội tụ giống hệt trên cả 3 Redis bất chấp gói tin ngược thứ tự và ghìm luồng 3 vùng ở <code>+20%</code> vượt có chặn.</li>
  <li><strong>Fail-open hay fail-closed</strong> phải chọn <strong>theo hạng endpoint</strong>: Hạng 1 đọc công khai hạ cấp sang bộ đếm cục bộ LRU, Hạng 2 route tốn tiền AI và đăng nhập siết trần cục bộ chặt (tránh khoá toàn bộ user khi Redis lỗi), Hạng 3 rủi ro cao (OTP, thanh toán) đóng cửa <code>503</code>, còn Redis rate limit tách riêng chạy <code>volatile-ttl</code> (không dùng <code>noeviction</code>) và chủ ý chấp nhận mất đếm nhỏ khi failover bất đồng bộ.</li>
  <li><strong>Redis bị treo im lặng (blackhole TCP)</strong> nguy hiểm hơn nhiều so với Redis chết sạch: thiếu timeout ngắn của <code>ioredis</code>, <code>enableOfflineQueue: false</code> và <strong>Circuit Breaker 3 trạng thái</strong>, Fail-Open ngây thơ làm 15 request treo hết <code>3.036,5 ms</code> (<code>p50 = 202,24 ms</code>) ở Demo 3, còn Circuit Breaker rút gọn <strong><code>32,0×</code></strong> xuống <code>94,8 ms</code> (<code>p50 = 0,00 ms</code>), tự phục hồi qua <code>HALF-OPEN</code> và ghìm <code>10.000</code> IP giả tại <code>1.000</code> khoá LRU để chống OOM.</li>
  <li>Bước tiếp theo: chọn vị trí đặt từng lớp chặn (biên Cloudflare vs gateway nginx vs middleware ứng dụng) và xử lý IP thật sau proxy ở <a href="/courses/system-design/learn?lessonSlug=sysd-5-4-dat-dau">Bài 5.4 — Chặn ở đâu: biên, gateway, ứng dụng</a>.</li>
</ul>

<a class="link-card" href="https://stripe.com/blog/rate-limiters" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Stripe Engineering — Scaling your API with rate limiters (2017)</span><span class="lc-sub">Case study production giải thích vì sao Stripe cho rate limiter dùng Redis fail-open kèm chạy bóng (dark launch) để không bao giờ tự làm sập API.</span></span>
</a>
<a class="link-card" href="https://docs.aws.amazon.com/wellarchitected/latest/reducing-scope-of-impact-with-cell-based-architecture/reducing-scope-of-impact-with-cell-based-architecture.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">AWS Well-Architected — Giảm vùng ảnh hưởng bằng kiến trúc Cell</span><span class="lc-sub">Tài liệu chính thức của AWS về chia hệ thống toàn cầu thành các ô/vùng độc lập để giới hạn phạm vi sự cố và giữ đường nóng tại chỗ.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/table-of-contents/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Site Reliability Engineering (Google SRE Book)</span><span class="lc-sub">Các chương Handling Overload và Addressing Cascading Failures — timeout ngắn, bỏ bớt tải và cầu dao trong hệ phân tán lớn.</span></span>
</a>
<a class="link-card" href="https://redis.io/docs/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Redis (Cluster, Sentinel, Eviction &amp; Lua)</span><span class="lc-sub">Tra cứu 16.384 hash slot của Redis Cluster, chuyển đổi dự phòng Sentinel, chính sách đẩy khoá maxmemory và script Lua nguyên tử.</span></span>
</a>
<a class="link-card" href="https://aws.amazon.com/builders-library/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Amazon Builders&#39; Library</span><span class="lc-sub">Các bài kỹ thuật chuyên sâu về timeout, retry, backoff, jitter và cách tránh bão thử lại khi phụ thuộc phía sau suy giảm.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Node.js API</span><span class="lc-sub">Tra cứu <code>node:net</code> (dùng dựng máy chủ TCP blackhole) và <code>node:perf_hooks</code> trong các demo đo độ trễ chịu lỗi.</span></span>
</a>
</div>
`,
    },
    {
      title: "5.4 — Where to enforce: edge, gateway, app|||5.4 — Chặn ở đâu: biên, gateway, ứng dụng",
      slug: "sysd-5-4-dat-dau",
      type: "LESSON",
      isFreePreview: true,
      description: "Phân tầng chặn rate limit giữa Edge (Cloudflare), Gateway (nginx/Envoy) và App (Express/Redis Lua) bằng ước lượng tài nguyên và đo thật chuỗi 3 tầng; bóc tách IP thật qua chuỗi nhiều proxy (bài học 429 trên kiến trúc Cloudflare → nginx → Express của cuongthai.com), xử lý bẫy NAT/Wi-Fi trường dùng chung + IPv6 /64, và phân định ranh giới với chống DDoS.",
      content: `
${G05_4}
<div class="ml-en">
<span class="eyebrow">Chapter 5 · Lesson 5.4 · Case study: a distributed rate limiter</span>
<h2>Where to enforce rate limits: edge, gateway, or app — and getting the real client IP right behind proxies</h2>
<p class="lead">Across Lessons <a href="/courses/system-design/learn?lessonSlug=sysd-5-1-thuat-toan">5.1</a>, <a href="/courses/system-design/learn?lessonSlug=sysd-5-2-redis-lua">5.2</a>, and <a href="/courses/system-design/learn?lessonSlug=sysd-5-3-phan-tan">5.3</a>, we designed <strong>GateGuard</strong>&#39;s algorithm, atomic Redis Lua execution, multi-node batching, and circuit-breaker resilience. Yet even a mathematically perfect Redis Lua limiter collapses in production if you put it at the <strong>wrong layer</strong> (letting 20,000 QPS of junk traffic reach Node.js) or feed it the <strong>wrong client IP</strong> (accidentally sharing one bucket across every user behind Cloudflare or nginx and triggering mass <code>429</code> errors). In this lesson, you will quantify CPU and bandwidth costs across <strong>Edge (Cloudflare)</strong>, <strong>Gateway (nginx/Envoy)</strong>, and <strong>App Middleware (Express/Spring Boot + Redis)</strong> on a live 3-tier HTTP + Redis 8.2.2 pipeline, prove why <code>trust proxy = 1</code> breaks on a 2-hop <code>Cloudflare → nginx → Express</code> chain like <code>cuongthai.com</code>, stop <strong>direct-to-origin bypass</strong> with trusted-CIDR right-to-left peeling + origin lockdown, solve the <strong>shared campus Wi-Fi / CGNAT &amp; IPv6 <code>/64</code></strong> traps, and draw the hard boundary between rate limiting and DDoS defense.</p>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/api-design/learn?lessonSlug=api-5-3-rate-limit">API &amp; System Design — 5.3 Rate limits and quotas</a> (single-hop reverse proxy experiment comparing <code>trust proxy = false</code>, <code>true</code>, and <code>1</code>, plus <code>RateLimit</code> / <code>Retry-After</code> headers), <a href="/courses/networking-for-developers/learn?lessonSlug=netdev-7-5-proxy-header">Networking for Developers — 7.5 Proxy headers</a> (basics of <code>X-Forwarded-For</code> and <code>Host</code>), and <a href="/courses/nginx/learn?lessonSlug=nginx-7-1-limit-req">Nginx — 7.1 limit_req</a> / <a href="/courses/nginx/learn?lessonSlug=nginx-7-2-khoa-gioi-han">7.2 Rate-limit keys</a>. This lesson does not repeat single-hop proxy basics or token-bucket headers: it goes deeper into <strong>3-tier defense-in-depth cost math</strong>, <strong>2-hop <code>Cloudflare → nginx → App</code> real-IP failures and direct-to-origin bypass</strong>, <strong>shared-NAT / IPv6 <code>/64</code> keying</strong>, and the <strong>rate limiter vs. DDoS boundary</strong>.</p></div>

<p>This lesson completes the architectural design of <strong>GateGuard</strong> (protecting <strong>LabFlow AI</strong>, <strong>LinkScale</strong>, and stacks modeled on <code>cuongthai.com</code>) before you assemble and benchmark the full system in <a href="/courses/system-design/learn?lessonSlug=sysd-5-5-lab">Lab 5 + Project Milestone 5</a> and test your judgment in the <a href="/courses/system-design/learn?lessonSlug=sysd-5-6-quiz">Chapter 5 Quiz</a>.</p>

<h3>1. Three enforcement layers: Cloudflare Edge vs. nginx Gateway vs. App Middleware</h3>

<p>A common beginner mistake is asking: <em>"Should I rate limit at Cloudflare, at nginx, or in Express?"</em> In production system design, the answer is rarely "pick one" — it is <strong>defense-in-depth (layered enforcement)</strong>, where each layer stops the class of traffic it can stop <em>cheapest</em> with the <em>context</em> it possesses.</p>

<p><strong>Everyday analogy:</strong> Think of security at an international airport. You do not let 10,000 uninvited people drive trucks all the way up to the boarding gate desk just so the gate agent can check their boarding passes! Instead, there are <strong>three checkpoints</strong>: (1) the <strong>perimeter road checkpoint</strong> (<strong>Cloudflare Edge</strong>) blocks obvious banned vehicles and traffic floods miles away from the terminal; (2) the <strong>terminal baggage scanner</strong> (<strong>nginx / API Gateway</strong>) rejects oversized luggage (<code>413 Payload Too Large</code>) and enforces smooth entry speed into the building (<code>limit_req</code>); and (3) the <strong>boarding gate desk</strong> (<strong>App Middleware + Redis Lua</strong>) inspects the passenger&#39;s passport and ticket tier (Free vs. Pro, weighted AI credits) to make fine-grained business decisions.</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Layer 1 · Edge (Cloudflare / CDN / WAF)</span><span class="lz-v">Runs at global PoPs before packets reach your VPS NIC. Sees IP, ASN, country, TLS/HTTP fingerprint, URL path, headers. Best for volumetric floods, bad bots, coarse IP caps. Blind to DB plans and app-level cost weights.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 2 · Gateway (nginx / Envoy / Kong)</span><span class="lz-v">Runs in C/C++ in front of app containers. Sees decrypted HTTP, real client IP (if configured!), body size, route prefix, JWT claims (on API Gateways). Best for <code>limit_req</code>, <code>limit_conn</code>, body-size caps (<code>413</code>), timeouts, and shielding Node.js/JVM event loops.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 3 · App Middleware (Express / Spring + Redis)</span><span class="lz-v">Runs inside your application process with full business context. Sees authenticated <code>userId</code>, <code>tenantId</code>, subscription tier (Free/Pro), endpoint cost weights (AI chat = 2 tokens, PDF export = 5 tokens), and daily spend caps. Most expensive per rejected request.</span></div>
</div>

<p>Compare the three layers across engineering trade-offs before writing a single rule:</p>

<table>
  <thead>
    <tr>
      <th>Criterion</th>
      <th>Edge (Cloudflare / CloudFront+WAF)</th>
      <th>Gateway (nginx / Envoy / API Gateway)</th>
      <th>App Middleware (Express / Spring + Redis)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>VPS bandwidth &amp; CPU cost of rejecting</strong></td>
      <td><strong><code>0</code> VPS CPU, <code>0</code> origin ingress</strong></td>
      <td>Consumes VPS NIC + tiny C CPU (<code>~0.05–0.1 ms/req</code>)</td>
      <td>Consumes NIC + nginx + Node/JVM CPU (<code>~1–2+ ms/req</code>) + Redis ops</td>
    </tr>
    <tr>
      <td><strong>Context available</strong></td>
      <td>IP, ASN, Geo, TLS/bot score, URL, headers</td>
      <td>URL, method, headers, body size, connections; JWT on Kong/Envoy</td>
      <td><strong>Full business context</strong>: DB plan, tenant quota, weighted token cost, daily budget</td>
    </tr>
    <tr>
      <td><strong>Accuracy across nodes/regions</strong></td>
      <td>Per-PoP / eventually consistent global (high-speed coarse defense)</td>
      <td>Local per nginx node (shared memory zone): with <code>N</code> nodes behind an L4 LB, effective cap is <strong><code>N × limit</code></strong> unless paired with Redis/Envoy RLS</td>
      <td><strong>Exact</strong> via regional Redis Lua (<a href="/courses/system-design/learn?lessonSlug=sysd-5-2-redis-lua">5.2</a>) or bounded CRDT (<a href="/courses/system-design/learn?lessonSlug=sysd-5-3-phan-tan">5.3</a>)</td>
    </tr>
    <tr>
      <td><strong>Response customization</strong></td>
      <td>Standard <code>429</code> / custom error page / Managed Challenge</td>
      <td>Static <code>429</code>/<code>413</code>/<code>503</code> (limited dynamic quota math)</td>
      <td>Rich JSON problem details, exact <code>RateLimit</code> / <code>Retry-After</code>, localized messages</td>
    </tr>
    <tr>
      <td><strong>What to enforce here</strong></td>
      <td>DDoS L3/4/7 (including HTTP/2 Rapid Reset absorption), bad scrapers, geo/ASN blocks, coarse IP burst safety net</td>
      <td><code>client_max_body_size</code>, <code>limit_conn</code> + <code>client_header_timeout</code>/<code>client_body_timeout</code> (Slowloris), patched HTTP/2 per-connection stream/request limits, per-IP burst smoothing</td>
      <td>Per-user/tenant plan quotas, cost-weighted AI/export endpoints, login/OTP rules</td>
    </tr>
  </tbody>
</table>

<div class="callout warn"><p><strong>Fail-open vs. fail-closed per layer &amp; multi-node nginx math (connecting back to <a href="/courses/system-design/learn?lessonSlug=sysd-5-3-phan-tan">Lesson 5.3</a>):</strong> When a rate-limit store or rule engine fails, <strong>Edge and Gateway should fail-open</strong> — because they are coarse outer safety nets, failing closed there would take the entire site offline for every legitimate user. Only <strong>App Middleware</strong> applies the tiered fail-open / fail-closed policy from Lesson 5.3 (fail-open for low-risk browse routes, fail-closed or local-fallback for high-cost AI, payment, or login endpoints). Also note that nginx&#39;s <code>limit_req_zone</code> keeps counters in <em>local shared memory per node</em>: behind a load balancer with <code>N</code> nginx nodes and no central Redis, the effective global ceiling becomes <strong><code>N × limit</code></strong> (e.g., 4 nginx nodes × <code>30r/s</code> = up to <code>120r/s</code>), which is another reason nginx belongs as a coarse per-node shield rather than an exact global quota enforcer.</p></div>

<p>Numbers before diagrams: Demo 1 (<code>chay/sysd-5-4-dat-dau/01-uoc-luong-va-phan-tang-chan.mjs</code>) first runs a back-of-the-envelope capacity <strong>model</strong> of a <strong>20,000 QPS scraper/junk storm</strong> hitting a <strong>4-vCPU, 1 Gbps VPS</strong> serving <strong>500 QPS</strong> of legitimate users (Part A — using assumed CPU costs, not measured benchmarks), then launches a <strong>live 3-tier HTTP pipeline</strong> (simulated Edge <code>:18741</code> → simulated Gateway <code>:18742</code> → App <code>:18743</code> + live <strong>Redis 8.2.2</strong> on <code>:18740</code>) processing <strong>5 realistic traffic waves</strong> (Part B):</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sysd-5-4-dat-dau/01-uoc-luong-va-phan-tang-chan.mjs (Excerpts from the 3 live tiers)</span>
<span class="tok-comment">// Tier 1 (Edge :18741): drop bad scrapers &amp; enforce a coarse IP cap on ALL traffic before origin</span>
if (ua.includes(&#39;BadScraperBot&#39;)) {
  res.writeHead(403, { &#39;content-type&#39;: &#39;text/plain&#39;, &#39;x-blocked-by&#39;: &#39;edge&#39; });
  return res.end(&#39;Blocked by Edge WAF rule&#39;);
}
<span class="tok-comment">// IMPORTANT: Never exempt requests just because an unverified x-api-key header is present!</span>
<span class="tok-comment">// Only raise/bypass Edge IP caps after verifying a key/JWT at Edge (e.g., Workers / API Shield).</span>
if (edgeCount &gt; EDGE_LIMIT) {
  res.writeHead(429, { &#39;content-type&#39;: &#39;text/plain&#39;, &#39;x-blocked-by&#39;: &#39;edge&#39;, &#39;retry-after&#39;: &#39;30&#39; });
  return res.end(&#39;Edge coarse IP rate limit exceeded&#39;);
}

<span class="tok-comment">// Tier 2 (Gateway :18742): reject oversized bodies (413) &amp; per-IP gateway cap before Node.js</span>
if (Number(req.headers[&#39;content-length&#39;] ?? 0) &gt; MAX_BODY_BYTES) {
  res.writeHead(413, { &#39;content-type&#39;: &#39;text/plain&#39;, &#39;x-blocked-by&#39;: &#39;gateway&#39; });
  return res.end(&#39;Payload Too Large at nginx&#39;);
}

<span class="tok-comment">// Tier 3 (App :18743 + Redis Lua): plan-aware + cost-weighted quota (AI chat = 2 tokens)</span>
const limit = isPro ? PRO_LIMIT : isFree ? FREE_LIMIT : 2;
const cost = req.url === &#39;/api/ai/chat&#39; ? 2 : 1;
const [allowed, used, rem] = await redis.eval(APP_LUA, 1, &#96;rl:app:&#36;{plan}:&#36;{apiKey}&#96;, limit, cost, 60000);</code></pre>

<div class="out">=== PHAN A: UOC LUONG CHI PHI TAI NGUYEN KHI CHAN O 3 TANG ===
Gia dinh: Bao rac = 20,000 QPS | Hop le = 500 QPS | Req = 1200 B | 429 = 350 B | VPS = 4 vCPU, NIC 1000 Mbps
Chi phi CPU gia dinh moi req (mo hinh, KHONG phai so do; cho Redis chu yeu la I/O): nginx = 0.08 ms | Node.js App = 1.5 ms | Edge (o PoP) = 0 ms VPS
Tang chan                           | Vao VPS(Mbps) | Ra 429(Mbps) | CPU VPS (core) | Redis ops/s | Ket luan
--------------------------------------------------------------------------------------------------------------
1. Chan tai Edge (Cloudflare PoP)   |           4.8 |          0.0 |           0.79 |         500 | An toan (VPS nhan)
2. Chan tai Gateway (nginx VPS)     |         196.8 |         56.0 |           2.39 |         500 | Chiu duoc (ngon NIC/CPU)
3. Chan tai App (Node + Redis)      |         196.8 |         56.0 |          32.39 |       20500 | SAP VPS (810% CPU!)
=&gt; Bai hoc: Cang chan gan nguoi dung (Edge -&gt; Gateway -&gt; App), chi phi CPU &amp; bang thong VPS cang giam manh — nhung ngu canh nghiep vu lai it di.

=== PHAN B: DO THAT CHUOI 3 TANG (EDGE :18741 -&gt; GATEWAY :18742 -&gt; APP :18743 + REDIS 8.2.2) ===
Kich ban                                    | Tong | 200 OK | Chan Edge | Chan GW | Chan App | TB tre(ms)
----------------------------------------------------------------------------------------------------------
A. Bot cao du lieu (UA xau, 8 req)          |    8 |      0 |         8 |       0 |        0 |       1.14
B. Spam vo danh theo IP (10 req)            |   10 |      2 |         4 |       0 |        4 |       0.75
C. Payload qua kho 8 KB (4 req)             |    4 |      0 |         0 |       4 |        0 |       0.44
D. User Free goi AI (cost=2, cap=3, 4 req)  |    4 |      1 |         0 |       0 |        3 |       0.90
E. User Pro goi AI (cost=2, cap=8, 5 req)   |    5 |      4 |         0 |       0 |        1 |       0.64

Tong hop luot cham tung tang (trong 31 req): Edge = 31 | Gateway = 19 | App = 15 | Redis Lua = 15
=&gt; Edge + Gateway da loc bo 16/31 (51.6%) request rac/sai quy cach TRUOC KHI cham Node.js va Redis!</div>

<p>Part A is an <strong>illustrative capacity model</strong> (not a hardware benchmark), while Part B was measured in a single live run on the authoring machine (macOS arm64, Node 26.8.1, Redis 8.2.2 over <code>127.0.0.1</code> — exact latencies vary per machine and OS scheduler). Read both halves carefully:</p>

<ul>
  <li><strong>Part A (the capacity model of where you block):</strong> Note carefully that <code>0.08 ms/req</code> (nginx) and <code>1.5 ms/req</code> (Node.js App) are <strong>assumed parameters — NOT measured numbers</strong>, and <strong><code>32.39 vCPU</code> (<code>810%</code>) is a model calculation, not a benchmark measurement</strong>. In real Node.js apps, most of a Redis round-trip&#39;s wall-clock time is <strong>network I/O wait</strong> rather than pure CPU burn; actual CPU per rejected request depends heavily on your TLS/HTTP stack, middleware chain, and Redis client serialization, so <strong>re-measure on your own machine with <code>autocannon</code> or <code>wrk</code></strong> and plug those numbers into <code>NGINX_CPU_MS</code> / <code>APP_CPU_MS</code>. Even with lower real CPU per request, the directional physics holds: blocking <code>20,000 QPS</code> in <strong>App Middleware</strong> still forces <code>20,500 Redis ops/s</code>, <code>252.8 Mbps</code> combined VPS NIC traffic, and heavy Node.js event-loop pressure (under our <code>1.5 ms</code> assumption, <code>32.39</code> modeled cores on a 4-vCPU VPS). Moving coarse blocking one hop outward to <strong>nginx</strong> cuts modeled CPU to <strong><code>2.39 cores</code></strong> and shields Redis completely (<code>500 ops/s</code>), though your VPS NIC still eats <code>196.8 Mbps</code> ingress (and at <code>80,000 QPS</code>, even the nginx model reaches <code>7.19 cores</code>). Pushing coarse filtering to <strong>Edge (Cloudflare PoP)</strong> drops VPS ingress to just <strong><code>4.8 Mbps</code></strong> (legit traffic only) and modeled VPS CPU to <strong><code>0.79 cores</code></strong>.</li>
  <li><strong>Part B (how the 3 tiers cooperate on real traffic):</strong>
    <ul>
      <li><em>Scenario A (bad scraper):</em> Edge drops <code>8/8</code> with <code>403</code> — Gateway, App, and Redis see <strong><code>0</code></strong> requests.</li>
      <li><em>Scenario B (anonymous IP flood):</em> Notice the subtle cooperation! App&#39;s anonymous quota is strict (<code>2</code> reqs), while Edge&#39;s coarse IP safety net is wider (<code>6</code> reqs). Requests #1–#2 succeed at App (<code>2 × 200</code>), requests #3–#6 are rejected cleanly by App (<code>4 × 429</code>), and once the flood crosses Edge&#39;s coarse threshold (#7–#10), Edge slams the door (<code>4 × 429</code>) so the sustained tail never reaches the origin!</li>
      <li><em>Scenario C (8 KB payload bomb):</em> Gateway rejects <code>4/4</code> with <code>413 Payload Too Large</code> before Node.js allocates buffers or parses JSON.</li>
      <li><em>Scenarios D &amp; E (Free vs. Pro calling <code>POST /api/ai/chat</code> with <code>cost = 2</code>):</em> Only App knows subscription tiers and cost weights. Free user (<code>cap = 3</code>) gets <code>1 × 200</code> (2 tokens used, 1 left &lt; 2 → <code>3 × 429</code>); Pro user (<code>cap = 8</code>) gets <code>4 × 200</code> (8 tokens used → <code>1 × 429</code>).</li>
    </ul>
  </li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap 1 — putting business quotas in nginx or stopping floods in Express.</strong> Duplicating database-backed subscription tiers (Free/Pro, AI credit balances) inside <code>nginx.conf</code> creates a synchronization nightmare (every plan upgrade must reload or query an external store from nginx). Conversely, leaving <em>no</em> coarse IP/size cap at Cloudflare and nginx means a single scraper saturates Node.js&#39;s event loop and Redis before your clean Lua script can even finish rejecting requests. Rule of thumb: <strong>Edge stops volume &amp; bots → Gateway stops bad HTTP shapes &amp; raw IP bursts → App enforces identity, plan, and cost-weighted business quotas</strong>.</p></div>

<h3>2. Real client IP behind multi-hop proxies — and the 429 lesson on <code>cuongthai.com</code>&#39;s stack</h3>

<p>In <a href="/courses/api-design/learn?lessonSlug=api-5-3-rate-limit">API &amp; System Design 5.3</a>, you tested a <strong>1-hop</strong> reverse proxy and saw that <code>app.set(&#39;trust proxy&#39;, 1)</code> worked. Now look at the <strong>real production topology of <code>cuongthai.com</code></strong> (and thousands of real VPS + CDN apps): there are <strong>TWO reverse proxy hops</strong> in front of Express — <strong>Cloudflare Edge</strong> (hop 1) → <strong>nginx</strong> (hop 2) → <strong>Express inside Docker Compose</strong>! And that second hop turns yesterday&#39;s "correct" setting (<code>trust proxy = 1</code>) into a silent production outage.</p>

<p>Before reading the 4-hop path below, four quick terms you will see throughout this section: a <strong>PoP (Point of Presence)</strong> is a regional Cloudflare edge data center near the user (e.g., Singapore or Hanoi); <strong>CIDR</strong> is compact notation for an IP address range (for example, <code>172.18.0.0/16</code> fixes the first 16 bits and covers <code>65,536</code> addresses from <code>172.18.0.0</code> to <code>172.18.255.255</code>); <strong><code>$proxy_add_x_forwarded_for</code></strong> is nginx&#39;s built-in variable that takes the incoming <code>X-Forwarded-For</code> header and appends <code>, $remote_addr</code> on the right; and <strong>mTLS (mutual TLS)</strong> is two-way TLS where nginx also verifies Cloudflare&#39;s client certificate instead of trusting any caller.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Hop 0 · Client</span><span class="lz-t">Real user <code>203.0.113.51</code></span><span class="lz-d">Connects to Cloudflare. May maliciously send a fake header like <code>X-Forwarded-For: 192.0.2.1</code> — everything from the client is <strong>untrusted input</strong>.</span></div>
  <div class="lz-step"><span class="lz-k">Hop 1 · Cloudflare Edge</span><span class="lz-t">Edge PoP <code>172.70.10.5</code></span><span class="lz-d">Appends TCP peer <code>203.0.113.51</code> to <code>X-Forwarded-For</code> and overwrites <code>CF-Connecting-IP: 203.0.113.51</code> with the true socket IP it saw.</span></div>
  <div class="lz-step"><span class="lz-k">Hop 2 · nginx on VPS</span><span class="lz-t">Docker bridge <code>172.18.0.2</code></span><span class="lz-d">Without <code>real_ip</code> rewrite, appends Cloudflare&#39;s IP <code>172.70.10.5</code> via <code>$proxy_add_x_forwarded_for</code>, yielding <code>[192.0.2.1, 203.0.113.51, 172.70.10.5]</code> (see the hop-by-hop table below for how <code>real_ip_header</code> changes the rightmost IP!).</span></div>
  <div class="lz-step"><span class="lz-k">Hop 3 · Express App</span><span class="lz-t">Peel trusted hops right-to-left</span><span class="lz-d">Socket peer is <code>172.18.0.2</code>. Peeling only 1 hop (<code>trust proxy = 1</code>) when nginx didn&#39;t rewrite <code>$remote_addr</code> stops at <strong><code>172.70.10.5</code> (Cloudflare!)</strong> — every user on that PoP collides into ONE bucket and triggers <code>429</code>!</span></div>
</div>

<p>Trace the exact header values after each hop for a client (<code>203.0.113.51</code>) who injects a forged <code>X-Forwarded-For: 192.0.2.1</code>:</p>

<table>
  <thead>
    <tr>
      <th>Hop</th>
      <th>TCP source IP seen by receiver</th>
      <th><code>X-Forwarded-For</code> value leaving this hop</th>
      <th><code>CF-Connecting-IP</code></th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>0. Client → Cloudflare</strong></td>
      <td><code>203.0.113.51</code></td>
      <td><code>192.0.2.1</code> <em>(forged by client)</em></td>
      <td><em>(untrusted / ignored by CF)</em></td>
    </tr>
    <tr>
      <td><strong>1. Cloudflare → nginx</strong></td>
      <td><code>172.70.10.5</code> (CF PoP)</td>
      <td><code>192.0.2.1, 203.0.113.51</code> <em>(CF appends client IP)</em></td>
      <td><code>203.0.113.51</code> <em>(overwritten by CF)</em></td>
    </tr>
    <tr>
      <td><strong>2a. nginx (no <code>real_ip</code>) → App</strong></td>
      <td><code>172.18.0.2</code> (nginx)</td>
      <td><code>192.0.2.1, 203.0.113.51, 172.70.10.5</code> <em>(appends CF IP — Demo 2)</em></td>
      <td><code>203.0.113.51</code></td>
    </tr>
    <tr>
      <td><strong>2b. nginx (<code>real_ip_header</code>) → App</strong></td>
      <td><code>172.18.0.2</code> (nginx)</td>
      <td><code>192.0.2.1, 203.0.113.51, 203.0.113.51</code> <em>(<code>$remote_addr</code> was rewritten to client IP!)</em></td>
      <td><code>203.0.113.51</code></td>
    </tr>
  </tbody>
</table>

<p>Wait — so in Hop 2a can we just change Express to <code>app.set(&#39;trust proxy&#39;, 2)</code> and call it a day? <strong>NO!</strong> Consider this <em>illustrative scenario</em>: suppose your VPS firewall still leaves ports <code>80/443</code> open to the public internet (a very common oversight on new VPS setups). An attacker scans IP history or SSL certificates, finds your VPS&#39;s raw IPv4, and sends requests <strong>directly to nginx, bypassing Cloudflare completely</strong>, carrying forged <code>X-Forwarded-For: 192.0.2.1</code> and <code>CF-Connecting-IP: 192.0.2.1</code> headers! Because only 1 real proxy (nginx) touched the request, <code>trust proxy = 2</code> peels nginx + the attacker&#39;s real IP and lands right on the attacker&#39;s forged IP <code>192.0.2.1</code> — bypassing your rate limiter <code>100%</code>! And origin bypass isn&#39;t just about rate limits: when <strong>Cloudflare publicly disclosed the HTTP/2 Rapid Reset (CVE-2023-44487) attacks on October 10, 2023</strong> (<code>blog.cloudflare.com</code> — peaking at over <code>201 million req/s</code> from a ~20,000-machine botnet), Cloudflare absorbed the attack at the Edge; any origin server that left its raw IP exposed could be bypassed and knocked offline directly without ever crossing Cloudflare&#39;s perimeter defenses.</p>

<p>Demo 2 (<code>chay/sysd-5-4-dat-dau/02-chuoi-proxy-ip-that-va-bypass.mjs</code>) builds a <strong>local 2-hop HTTP simulation using three Node.js servers</strong> — simulated Cloudflare Edge (<code>:18744</code>) → simulated nginx (<code>:18745</code>) → simulated Express-style App (<code>:18746</code>) — to verify the <strong>right-to-left peeling algorithm</strong> (Hop 2a style, where the App itself peels both nginx and Cloudflare CIDRs) and simulated <code>403</code> origin lockdown across all <strong>5 configurations</strong> side by side (note: Cloudflare and nginx here are Node.js simulators, not real Cloudflare PoPs or an nginx binary):</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sysd-5-4-dat-dau/02-chuoi-proxy-ip-that-va-bypass.mjs (Right-to-left trusted-proxy peeling)</span>
function resolveClientIp(mode, remoteIp, xffHeader) {
  const parts = xffHeader ? String(xffHeader).split(&#39;,&#39;).map((s) =&gt; s.trim()).filter(Boolean) : [];
  const chain = [...parts, remoteIp]; <span class="tok-comment">// left (client-supplied) -&gt; right (direct TCP socket)</span>

  if (mode === &#39;false&#39;) return remoteIp;
  if (mode === &#39;true&#39;) return chain[0];
  if (mode === &#39;hops-1&#39;) return chain[Math.max(0, chain.length - 1 - 1)];
  if (mode === &#39;hops-2&#39;) return chain[Math.max(0, chain.length - 1 - 2)];
  if (mode === &#39;trusted-cidr&#39;) {
    <span class="tok-comment">// Peel strictly from right to left, skipping ONLY verified proxy IPs/CIDRs (nginx + Cloudflare)</span>
    for (let i = chain.length - 1; i &gt;= 0; i--) {
      if (!TRUSTED_PROXIES.has(chain[i])) return chain[i];
    }
    return chain[0];
  }
}</code></pre>

<div class="out">=== MO PHONG CHUOI 2 CHANG PROXY (NODE HTTP): Client -&gt; Edge (172.70.10.5) -&gt; nginx (172.18.0.2) -&gt; App ===
Han muc moi IP: 3 request | User A = 203.0.113.51 | User B = 198.51.100.82 | Attacker = 198.51.100.200

Cau hinh                              | IP App thay (User A) | User A (4 req)     | User B (1 req) | Gia XFF / Bypass (6 req)
----------------------------------------------------------------------------------------------------------------------------
1. trust proxy = false (0 chang)      | 172.18.0.2           | 200,200,200,429    | 429 (CHET OAN!) | 3x200 / 3x429 (bi chan)
2. trust proxy = 1 (BAY 2 CHANG!)     | 172.70.10.5          | 200,200,200,429    | 429 (CHET OAN!) | 3x200 / 3x429 (bi chan)
3. trust proxy = true (tin het XFF)   | 203.0.113.51         | 200,200,200,429    | 200 OK         | 6x200 (LOT XFF GIA!)
4. trust proxy = 2 (KHONG khoa VPS)   | 203.0.113.51         | 200,200,200,429    | 200 OK         | 6x200 / 0x429 (LOT BYPASS!)
5. Trusted CIDR + Khoa origin (CHUAN) | 203.0.113.51         | 200,200,200,429    | 200 OK         | 6x403 (CHAN TAI NGINX)

Kiem chung them che do 5 (gia 2 IP dau trong XFF qua Cloudflare): 3x200 / 3x429
- XFF app nhan duoc: "192.0.2.6, 192.0.2.16, 198.51.100.200, 172.70.10.5"
- IP boc phai-sang-trai (bo qua nginx + CF): 198.51.100.200 (khop 100% IP that ke tan cong!)</div>

<p>Measured in a single live run of the Node.js simulator on the authoring machine (macOS arm64, Node 26.8.1 over <code>127.0.0.1</code>). Look at how brutally clear those five rows are:</p>

<ul>
  <li><strong>Row 1 (<code>trust proxy = false</code>):</strong> App sees simulated nginx&#39;s Docker bridge IP (<code>172.18.0.2</code>). User A uses 3 requests; innocent User B gets <strong><code>429 (CHET OAN!)</code></strong> on request #1.</li>
  <li><strong>Row 2 (<code>trust proxy = 1</code> — the 2-hop trap!):</strong> App peels nginx and lands on <strong><code>172.70.10.5</code> (Cloudflare Edge!)</strong>. Innocent User B routed through the same Cloudflare PoP STILL gets <strong><code>429 (CHET OAN!)</code></strong>!</li>
  <li><strong>Row 3 (<code>trust proxy = true</code>):</strong> User B passes, but any client sending rotating <code>X-Forwarded-For: 192.0.2.1..6</code> bypasses the limiter <strong><code>6/6</code></strong>.</li>
  <li><strong>Row 4 (<code>trust proxy = 2</code> without origin lockdown):</strong> Works for traffic coming through Cloudflare, <strong>but</strong> an attacker hitting nginx directly bypasses Cloudflare and forges headers — getting <strong><code>6/6</code></strong> right through!</li>
  <li><strong>Row 5 (Trusted-CIDR right-to-left peeling + simulated Origin Lockdown):</strong> Every test passes! User A gets <code>3×200, 1×429</code>; User B gets <code>200 OK</code>; direct-to-origin bypass attempts get slammed with <strong><code>6×403</code> at the simulated nginx layer</strong>; and even when the attacker injects <em>two</em> fake IPs into <code>X-Forwarded-For</code> through Cloudflare (<code>"192.0.2.6, 192.0.2.16, 198.51.100.200, 172.70.10.5"</code>), peeling trusted proxies (<code>nginx + Cloudflare</code>) from right to left stops at the exact real attacker IP <strong><code>198.51.100.200</code></strong> (<code>3×200 / 3×429</code>)!</li>
</ul>

<p>In a real <code>Cloudflare → nginx → Express</code> production deployment, notice there are <strong>two valid ways</strong> to split the work. Demo 2 Mode 5 verified the <strong>Hop 2a pattern</strong> (the App peels both nginx and Cloudflare CIDRs from <code>X-Forwarded-For</code>). In contrast, the illustrative <code>nginx.conf</code> + Express snippet below shows the cleaner <strong>Hop 2b pattern</strong> used on many VPS stacks (not executed here because the sandbox has no live nginx or Cloudflare): nginx verifies Cloudflare&#39;s CIDRs via <code>set_real_ip_from</code> + <code>real_ip_header CF-Connecting-IP</code>, which <strong>rewrites <code>$remote_addr</code> to the real client IP</strong> before <code>limit_req</code> runs. Consequently, <code>$proxy_add_x_forwarded_for</code> produces <code>[fake, client, client]</code> (with the client&#39;s real IP as the rightmost entry!), so Express only needs to trust <strong>nginx&#39;s Docker subnet</strong> (<code>172.18.0.0/16</code>) for <code>req.ip</code> to peel nginx and stop right at the true client IP:</p>

<pre><code class="language-text"><span class="tok-comment"># Illustrative nginx.conf (Hop 2b pattern — not executed here; requires nginx &gt;= 1.25.1)</span>
<span class="tok-comment"># 1. Trust ONLY Cloudflare IP ranges to supply CF-Connecting-IP (sync list from Cloudflare docs)</span>
set_real_ip_from 173.245.48.0/20;
set_real_ip_from 103.21.244.0/22;
<span class="tok-comment"># ... include the full official Cloudflare IPv4 + IPv6 CIDR file updated via automation ...</span>
real_ip_header CF-Connecting-IP;
<span class="tok-comment"># Note: $remote_addr is now the REAL client IP (e.g., 203.0.113.51), not Cloudflare&#39;s PoP IP!</span>

<span class="tok-comment"># 2. Gateway-level coarse protection using the restored real $binary_remote_addr</span>
limit_req_zone $binary_remote_addr zone=api_ip:20m rate=30r/s;
limit_conn_zone $binary_remote_addr zone=addr_conn:10m;

server {
    listen 443 ssl;
    http2 on;                            <span class="tok-comment"># nginx &gt;= 1.25.1 (replaces deprecated &quot;listen 443 ssl http2;&quot;)</span>
    client_max_body_size 1m;             <span class="tok-comment"># reject body bombs (413) before Node.js</span>
    client_header_timeout 10s;           <span class="tok-comment"># Slowloris protection</span>
    client_body_timeout 10s;
    limit_conn addr_conn 40;             <span class="tok-comment"># cap concurrent connections per real IP (Slowloris)</span>

    location /api/ {
        limit_req zone=api_ip burst=60 nodelay;
        limit_req_status 429;
        <span class="tok-comment"># Because $remote_addr is now the client IP, X-Forwarded-For becomes [fake?, client, client]</span>
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        <span class="tok-comment"># Optional: X-Real-IP is only needed if a non-Express upstream reads X-Real-IP directly</span>
        proxy_set_header X-Real-IP $remote_addr;
        proxy_pass http://express_backend:4000;
    }
}</code></pre>

<pre><code class="language-javascript"><span class="tok-comment">// Illustrative Express setup paired with the Hop 2b nginx.conf above (not executed here)</span>
<span class="tok-comment">// Because nginx already verified Cloudflare CIDRs and appended the real client IP at the end of XFF,</span>
<span class="tok-comment">// Express only trusts nginx&#39;s own Docker subnet (plus origin ports 80/443 locked to Cloudflare):</span>
app.set(&#39;trust proxy&#39;, [&#39;loopback&#39;, &#39;linklocal&#39;, &#39;uniquelocal&#39;, &#39;172.18.0.0/16&#39;]);
<span class="tok-comment">// req.ip now strips nginx (172.18.0.2) and returns the rightmost XFF entry = real client IP.</span>
<span class="tok-comment">// Never use app.set(&#39;trust proxy&#39;, true)!</span></code></pre>

<div class="pitfall co-tieu-de"><p><strong>Trap 2 — reading <code>req.headers[&#39;cf-connecting-ip&#39;]</code> blindly in Express without locking down the VPS origin!</strong> Many tutorials say: <em>"Just read <code>CF-Connecting-IP</code> in Express middleware — problem solved!"</em> That is a severe security bug if your VPS still accepts direct TCP connections on ports <code>80/443</code> from the internet: anyone can <code>curl -H "CF-Connecting-IP: 1.2.3.4" http://&lt;your-vps-ip&gt;</code> and forge any identity they want! To trust <code>CF-Connecting-IP</code> safely, you MUST pair it with <strong>origin lockdown</strong>: either (a) VPS firewall (UFW/iptables/cloud security group) allowing ports <code>80/443</code> <em>only</em> from Cloudflare&#39;s published IP ranges, (b) <strong>Authenticated Origin Pulls (mTLS)</strong> where nginx verifies Cloudflare&#39;s client certificate, or (c) <strong>Cloudflare Tunnel (<code>cloudflared</code>)</strong> so your VPS opens <em>zero</em> inbound public web ports.</p></div>

<div class="note-ct"><p><strong>Real-world connection (<code>cuongthai.com</code>):</strong> The production stack of <code>cuongthai.com</code> runs the exact 2-hop topology analyzed here: <strong>Cloudflare (DNS + proxy) → nginx → Docker Compose</strong> (Next.js + Express + PostgreSQL + Redis) on a single 6 GB RAM VPS, enforcing per-minute, per-day, and <strong>per-IP</strong> limits on AI questions (counting each user question rather than internal tool-call loops). On this architecture, any mismatch in the 2-hop real-IP chain immediately turns into a classic <strong>429 collateral-damage bug</strong> (all learners sharing nginx&#39;s Docker IP or a Cloudflare PoP IP) or a spoofable AI-quota bypass. Notice also how Cloudflare&#39;s edge layer imposes its own operational constraint on <code>cuongthai.com</code>: Cloudflare cuts HTTP requests that stay open longer than <code>~100–125 s</code> with <code>524</code>, which is why long-running AI tasks must stream or run asynchronously instead of holding a single request open.</p></div>

<h3>3. When even the TRUE client IP causes false 429s: shared NAT (campus Wi-Fi / 4G CGNAT) and IPv6 <code>/64</code></h3>

<p>Suppose you perfected Demo 2: your origin is locked down, your trusted-CIDR peeling is spotless, and Express receives the <strong>100% genuine public IP</strong> of every request. Can an innocent user <em>still</em> get hit by false <code>429 Too Many Requests</code>? <strong>YES — every single day in Vietnam!</strong></p>

<p><strong>Everyday analogy:</strong> Imagine 500 FPTU students living in one dormitory that shares <strong>one single land-line switchboard number</strong>. Caller ID works perfectly — you see the genuine switchboard number. But if one student makes prank calls and you block that switchboard number, you just cut off all 499 innocent students at once!</p>

<p>Two networking realities break naive IP-only rate limiting in the real world:</p>

<ol>
  <li><strong>Shared IPv4 NAT &amp; Carrier-Grade NAT (CGNAT):</strong> Hundreds of students on a university Wi-Fi (like FPTU campus), dozens of engineers in an outsourcing office, or thousands of mobile subscribers on Viettel/VNPT/MobiFone 4G/5G all exit to the internet behind <strong>one shared public IPv4 address</strong>. A tight IP-only limit (say <code>10 req/min/IP</code>) lets a single noisy script — or just 15 students clicking "Submit Lab" at the same deadline — lock out the entire campus!</li>
  <li><strong>IPv6 <code>/64</code> &amp; <code>/56</code>–<code>/60</code> address rotation (the opposite problem!):</strong> Each LAN segment receives a <strong><code>/64</code> IPv6 subnet</strong> (<code>2^64</code> — over 18 quintillion addresses), and residential ISPs typically delegate an entire <strong><code>/56</code>–<code>/60</code> block</strong> per subscriber via DHCPv6 Prefix Delegation (letting a home router carve out <strong><code>16–256</code> separate <code>/64</code> subnets</strong>). If your rate limiter keys by full <code>/128</code> IPv6 addresses, an attacker with a 5-line script picks a fresh IPv6 address inside one <code>/64</code> on every request; and even if you key by <code>/64</code>, a determined attacker can still hop across those <code>16–256</code> <code>/64</code> buckets unless you also add a <strong>coarser <code>/56</code> or <code>/48</code> bucket</strong> for anonymous traffic!</li>
</ol>

<p>Demo 3 (<code>chay/sysd-5-4-dat-dau/03-nat-dung-chung-va-khoa-nhieu-chieu.mjs</code>) proves both traps live on <strong>Redis 8.2.2</strong> (port <code>18747</code>): Part A simulates <strong>1 scraper + 25 legitimate FPTU students</strong> sharing one campus IPv4 (<code>203.0.113.99</code>); Part B simulates an attacker rotating <strong>20 IPv6 addresses</strong> inside one <code>/64</code> LAN subnet:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sysd-5-4-dat-dau/03-nat-dung-chung-va-khoa-nhieu-chieu.mjs (IPv6 /64 prefix canonicalization)</span>
function normalizeIpv6To64(addr) {
  const [leftRaw, rightRaw] = addr.toLowerCase().split(&#39;::&#39;);
  const left = leftRaw ? leftRaw.split(&#39;:&#39;).filter(Boolean) : [];
  const right = rightRaw !== undefined ? rightRaw.split(&#39;:&#39;).filter(Boolean) : [];
  const missing = rightRaw !== undefined ? 8 - (left.length + right.length) : 0;
  const full = [...left, ...Array(Math.max(0, missing)).fill(&#39;0&#39;), ...right].map((g) =&gt; g.padStart(4, &#39;0&#39;));
  return &#96;&#36;{full.slice(0, 4).join(&#39;:&#39;)}::/64&#96;;
}</code></pre>

<div class="out">=== PHAN A: BAY NAT / WI-FI TRUONG DUNG CHUNG 1 IPv4 (203.0.113.99) TREN REDIS 8.2.2 ===
Kich ban: 1 ke cao du lieu ban 15 req + 25 sinh vien hop le (moi nguoi 1 req) cung ra tu 203.0.113.99

Chien luoc khoa                          | Ke cao (15 req)  | Sinh vien (25 nguoi) | Ty le SV bi 429 oan
--------------------------------------------------------------------------------------------------------
1. Chi khoa theo IP (10/IP)              | 10 qua / 5 chan  | 0 qua / 25 chan      | 100.0% (THAM HOA!)
2. Da chieu (Edge 100/IP + userId 5)     | 10 qua / 5 chan  | 25 qua / 0 chan      | 0.0% (AN TOAN)

=== PHAN B: BAY XOAY DIA CHI IPv6 (/128 vs CHUAN HOA /64, HAN MUC = 5) ===
Vi du chuan hoa: 2001:db8:abcd:1234::1 -&gt; 2001:0db8:abcd:1234::/64
- Khoa theo full /128 (20 IP trong cung mang LAN /64): 20 qua / 0 chan (LOT 100%!)
- Khoa theo tien to /64 (20 IP trong cung /64):        5 qua / 15 chan (CHAN CHUAN!)</div>

<p>Measured in a single live run on the authoring machine (macOS arm64, Node 26.8.1, Redis 8.2.2). Look at the dramatic swing:</p>

<ul>
  <li><strong>Part A (Shared Campus NAT):</strong> Under IP-only keying (<code>10/IP</code>), one scraper eats all 10 tokens and causes <strong><code>25/25 (100.0%)</code></strong> innocent students to receive <code>429</code>! Under <strong>multi-dimensional keying</strong> — a <em>generous</em> Edge/Gateway IP safety ceiling (<code>100/IP</code> to stop raw floods without hurting normal NATs) paired with an App-level split (strict <code>10/IP</code> bucket for <em>unauthenticated</em> traffic, independent <code>5/userId</code> buckets for <em>authenticated</em> users) — the scraper is still stopped at <code>10/15</code> while <strong>all <code>25/25</code> students pass with <code>0.0%</code> false 429s!</strong></li>
  <li><strong>Part B (IPv6 <code>/128</code> vs. <code>/64</code> + coarser <code>/56</code>/<code>/48</code>):</strong> Keying by full <code>/128</code> lets all <code>20/20</code> rotated addresses bypass the limit (<code>0</code> blocked). Canonicalizing every IPv6 address to its <code>/64</code> LAN prefix (<code>2001:0db8:abcd:1234::/64</code>) stops intra-LAN rotation cold: <strong><code>5</code> allowed, <code>15</code> blocked</strong>! Because residential subscribers typically hold a <code>/56</code>–<code>/60</code> delegation (<code>16–256</code> separate <code>/64</code> subnets), production systems pair the <code>/64</code> bucket with a <strong>coarser <code>/56</code> or <code>/48</code> bucket</strong> for anonymous traffic so attackers cannot just hop across subnets.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap 3 — using IP as the primary key for authenticated APIs or <code>POST /auth/login</code> alone.</strong> On authenticated routes, always key primarily by <code>userId</code> / <code>apiKey</code> / <code>tenantId</code>, keeping IP only as a much wider Edge/Gateway safety net. For <code>POST /auth/login</code>, use a <strong>dual key</strong>: (1) a tight bucket on <code>(normalized_email, ip)</code> or <code>normalized_email</code> (stops credential stuffing against one account across many IPs without locking an entire university out of logging in), plus (2) a looser IP bucket (stops password spraying across 1,000 different accounts from one IP).</p></div>

<h3>4. Where a rate limiter ends and DDoS protection begins</h3>

<p>Now step back and ask an interview-defining question: <em>"If I deploy GateGuard across nginx and Redis Lua, am I protected against a DDoS attack?"</em> <strong>No — and confusing rate limiting with DDoS mitigation is a classic mistake.</strong></p>

<p>A <strong>rate limiter</strong> is a precision traffic controller designed to enforce fair usage, protect databases/LLMs from noisy neighbors, and stop single-source or moderate abuse (tens to thousands of requests/sec per key). A <strong>DDoS (Distributed Denial of Service)</strong> attack overwhelms physical or protocol resources <em>before</em> an application or single-VPS rate limiter can even run:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">L3/L4 Volumetric</span><span class="lz-t">SYN / UDP / DNS Amplification</span><span class="lz-d">Floods your VPS&#39;s 1 Gbps NIC or ISP uplink with tens of Gbps of packets. Packets die before nginx or Node.js ever see an HTTP request. <strong>Stopped ONLY by Anycast scrubbing</strong> (a routing setup where many global PoPs advertise the same IP so attack traffic is absorbed at the nearest scrubbing center).</span></div>
  <div class="lz-step"><span class="lz-k">L4/L7 Slow Connection</span><span class="lz-t">Slowloris</span><span class="lz-d">Opens thousands of TCP connections and trickles headers/body bytes slowly to exhaust worker slots without tripping RPS limits. <strong>Stopped by Edge proxy buffering, Gateway <code>limit_conn</code>, and tight <code>client_header_timeout</code> / <code>client_body_timeout</code>.</strong></span></div>
  <div class="lz-step"><span class="lz-k">L7 HTTP/2 Protocol</span><span class="lz-t">HTTP/2 Rapid Reset (CVE-2023-44487)</span><span class="lz-d">Opens and immediately cancels streams (<code>HEADERS</code> → <code>RST_STREAM</code>) over a <em>single</em> TCP connection — so <strong><code>limit_conn</code> cannot stop it</strong>! Disclosed Oct 10, 2023 (<code>blog.cloudflare.com</code> reported <code>201M+ req/s</code> from ~20,000 hosts). <strong>Stopped by Edge DDoS absorption, patched nginx/web servers, and per-connection HTTP/2 stream/request limits.</strong></span></div>
  <div class="lz-step"><span class="lz-k">L7 Low-and-Slow Botnet</span><span class="lz-t">100,000 IPs × 1 req/s each</span><span class="lz-d">Every single IP stays <em>under</em> your per-IP rate limit (1 req/s &lt; 10 req/s!), yet together they hammer your origin at 100,000 QPS! <strong>Stopped by Edge WAF, Bot Management, TLS/JA3 fingerprinting, and Managed Challenges (Turnstile).</strong></span></div>
  <div class="lz-step"><span class="lz-k">L7 Business Abuse</span><span class="lz-t">API scraping, LLM drain, OTP brute-force</span><span class="lz-d">Authenticated or legitimate-looking HTTP calls abusing expensive endpoints. <strong>This is GateGuard&#39;s home turf: Gateway + App Redis Lua quotas.</strong></span></div>
</div>

<p>If you want to master volumetric DDoS anatomy, Anycast scrubbing centers, Cloudflare WAF custom rules, Bot Management, and locking down exposed origin IPs (including Authenticated Origin Pulls and Cloudflare Tunnel), those topics will be covered in depth in the upcoming <a href="/courses/ddos-protection">DDoS Protection &amp; Traffic Defense</a> course (and for AWS-native edge shielding, see the published lesson <a href="/courses/cloud-aws/learn?lessonSlug=aws-5-5-waf-ddos">AWS — 5.5 WAF, Shield and DDoS</a>; for nginx connection limits, see <a href="/courses/nginx/learn?lessonSlug=nginx-7-3-limit-conn">Nginx — 7.3 limit_conn</a>).</p>

<h3>5. What if…? &amp; The attacker&#39;s angle</h3>

<p>Think like an adversary probing where your enforcement layers disagree with each other:</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Direct-to-Origin Bypass (Exposed VPS IP)</div><div class="lz-nsub"><strong>Attack:</strong> Even when Cloudflare WAF + Edge Rate Limiting is active, the attacker checks historical DNS records, mail SPF/MX records, or an unproxied subdomain (like <code>dev.</code> or <code>ssh.</code>) to discover the raw VPS IP, then floods port <code>443</code> directly while spoofing <code>CF-Connecting-IP</code>. <strong>Defense:</strong> Lock VPS ports <code>80/443</code> exclusively to Cloudflare CIDRs (firewall) or use <strong>Authenticated Origin Pulls (mTLS)</strong> / <strong>Cloudflare Tunnel</strong> so direct requests drop before reaching nginx/Express.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Accidentally 429-ing Payment Webhooks, Health Checks, or Crawlers</div><div class="lz-nsub"><strong>What if:</strong> You apply a blanket nginx <code>limit_req 10r/s</code> across <code>/api/</code>. During a flash sale, Stripe/VNPay/MoMo delivers 40 signed payment webhooks per second from a small set of provider IPs — your Gateway rejects them with <code>429</code>, causing paid orders to stay stuck in <code>pending</code>! Or your uptime monitor / Kubernetes readiness probe gets rate-limited and triggers false restarts. <strong>Defense:</strong> Separate <code>/webhooks/*</code> and <code>/healthz</code> into dedicated gateway locations/rules with signature verification + provider allowlists (or high burst limits) rather than sharing public user IP buckets.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Slowloris &amp; Body Bombs Slipping Past RPS Limiters</div><div class="lz-nsub"><strong>Attack:</strong> Sending just <code>1 request</code> every 30 seconds never triggers a <code>100 req/min</code> rate limiter — unless the attacker opens <code>5,000</code> concurrent sockets and trickles <code>1 byte/sec</code> (Slowloris) or uploads a <code>50 MB</code> JSON payload to exhaust Node.js RAM. <strong>Defense:</strong> Always pair RPS rate limits with Gateway <code>limit_conn</code> (<a href="/courses/nginx/learn?lessonSlug=nginx-7-3-limit-conn">Nginx 7.3</a>), strict <code>client_header_timeout</code> / <code>client_body_timeout</code>, and tight per-route <code>client_max_body_size</code> (e.g., <code>64 KB</code> for JSON APIs, separate presigned R2/S3 path for large files).</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">IPv6 <code>/64</code> &amp; <code>/56</code> Rotation + Duplicate-Header Smuggling</div><div class="lz-nsub"><strong>Attack:</strong> Besides rotating millions of IPv6 <code>/128</code> addresses inside a LAN <code>/64</code> (Demo 3 Part B) — or hopping across the 16–256 <code>/64</code> subnets inside a residential <code>/56</code>–<code>/60</code> delegation — some attackers send <em>multiple</em> <code>X-Forwarded-For</code> headers hoping the Gateway inspects the first while the App inspects the last. <strong>Defense:</strong> Canonicalize IPv6 to <code>/64</code> plus a coarser <code>/56</code>/<code>/48</code> bucket for anonymous traffic, collapse/append <code>X-Forwarded-For</code> strictly according to RFC semantics, and peel trusted proxy CIDRs strictly from <strong>right to left</strong> (never index from the left!).</div></div></div>
</div>

<h3>6. How companies do this in production</h3>

<p>When a backend or SRE team deploys multi-layer rate limiting in production, they follow five battle-tested operational habits:</p>

<ol>
  <li><strong>Document a Layer Responsibility Matrix in the Design Doc &amp; ADR:</strong> Every team knows <em>which layer owns which rule</em> so nobody stacks redundant, conflicting limits. Example for <strong>LabFlow AI</strong>:
    <ul>
      <li><strong>Edge (Cloudflare):</strong> DDoS managed rules + Bot Fight/Turnstile + coarse IP burst ceiling (e.g., <code>300 req/10s/IP</code>) + block direct origin access; <strong>fail-open</strong> on counter hiccups.</li>
      <li><strong>Gateway (nginx / API Gateway — see upcoming <a href="/courses/api-gateway">API Gateway with Kong</a> &amp; published <a href="/courses/cloud-aws/learn?lessonSlug=aws-8-2-api-gateway">AWS API Gateway 8.2</a>):</strong> TLS termination, <code>set_real_ip_from</code>, <code>client_max_body_size</code>, <code>limit_conn</code> + Slowloris timeouts, patched HTTP/2 stream limits, <code>limit_req</code> safety ceiling per real IP (remembering <code>N</code> nodes = <code>N × limit</code>, and <strong>fail-open</strong> if external stores fail), route-level timeouts.</li>
      <li><strong>App (Express / Spring Boot + GateGuard Redis Lua):</strong> Per-<code>userId</code> / per-<code>tenantId</code> plan quotas, cost-weighted AI/export endpoints, dual-key login/OTP limits, rich RFC-draft <code>RateLimit</code> headers, and tiered fail-open/fail-closed circuit-breaker fallback (<a href="/courses/system-design/learn?lessonSlug=sysd-5-3-phan-tan">Lesson 5.3</a>).</li>
    </ul>
  </li>
  <li><strong>Shadow / Dry-Run Mode before enforcing:</strong> Just as Stripe&#39;s engineering blog recommends dark-launching new limiters, companies run new Edge/Gateway rules in <strong>Log-Only / Simulate</strong> mode for 3–7 days first. You graph <em>"which IPs and users WOULD have received 429?"</em> — instantly catching campus NATs, partner webhooks, or mobile app retry loops before users ever see an error!</li>
  <li><strong>Structured observability without leaking internals:</strong> Log <code>blocked_by_layer</code> (<code>edge</code> / <code>gateway</code> / <code>app</code>), <code>rule_name</code>, <code>resolved_ip</code>, <code>xff_raw</code>, and <code>user_id</code> to centralized logs/metrics so on-call engineers can tell within 10 seconds whether a <code>429</code> spike came from Cloudflare, nginx, or Express. Avoid exposing detailed internal proxy topologies in public response headers (keep <code>X-Blocked-By</code> strictly for dev/staging or an opaque request ID in production).</li>
  <li><strong>Automate trusted-proxy CIDR sync (or eliminate IP allowlists via Tunnel/mTLS):</strong> In an <em>illustrative operational failure scenario</em>, Cloudflare updates its published IP ranges, and a team that hardcoded the old CIDRs once in <code>nginx.conf</code> two years ago suddenly breaks real-IP extraction for traffic arriving from a new PoP range — automate syncing them in CI/cron, or use Cloudflare Tunnel / Authenticated Origin Pulls.</li>
  <li><strong>Same real-IP discipline in Spring Boot / Java:</strong> If you work on a Spring Boot backend during OJT (e.g., behind nginx or AWS ALB), you never blindly trust <code>X-Forwarded-For</code> either — you configure Tomcat&#39;s internal proxy CIDR regex explicitly (illustrative config — not executed here; mirrors Demo 2&#39;s right-to-left trusted-CIDR rule):</li>
</ol>

<pre><code class="language-yaml"><span class="tok-comment"># Illustrative Spring Boot application.yml behind internal nginx/ALB (not executed here)</span>
server:
  forward-headers-strategy: native
  tomcat:
    remoteip:
      <span class="tok-comment"># Trust ONLY your internal proxy/Docker/VPC CIDRs — never ".*"!</span>
      internal-proxies: 172&#92;.18&#92;.0&#92;.&#92;d+|10&#92;.0&#92;.&#92;d+&#92;.&#92;d+|127&#92;.0&#92;.0&#92;.1
      remote-ip-header: X-Forwarded-For
      protocol-header: X-Forwarded-Proto</code></pre>

<h3>7. What interviewers will ask</h3>

<ol>
  <li><strong>Intern / Fresher:</strong> <em>"Why don&#39;t we just put all rate limiting inside Express middleware with Redis? It&#39;s simpler to maintain in one place."</em>
    <br><strong>Model answer:</strong> Putting everything in Express fails under traffic spikes because every rejected request still consumes VPS ingress bandwidth, nginx CPU, Node.js event-loop work, and a Redis round trip (in our <em>illustrative</em> 20,000 QPS model on a 4-vCPU VPS — assuming <code>1.5 ms</code> CPU/req, which is a model estimate you should re-measure on your own stack with <code>autocannon</code>/<code>wrk</code> because Redis latency is mostly I/O wait — App-layer blocking models at <code>32.39</code> cores / <code>810%</code> overload plus <code>20,500 Redis ops/s</code>, whereas Edge drops VPS CPU to <code>0.79</code> modeled cores). Use layered defense: Edge/Gateway (failing open) for coarse IP, bot, and payload-size caps; App + Redis for user/plan/cost-weighted limits.
    <br><strong>Follow-up "why":</strong> <em>"Then why not put ALL limits at Cloudflare Edge and delete the Express limiter?"</em> → Because Edge does not know database subscription plans, weighted AI credit costs, or fine-grained per-account business state (and calling origin/DB from Edge on every check defeats the latency advantage).
    <br><strong>Common mistake:</strong> Answering "use Cloudflare for everything" or "use Redis for everything" without explaining the trade-off between <em>rejection cost</em> and <em>business context</em>.
  </li>
  <li><strong>1–2 years (Backend):</strong> <em>"Our app runs <code>Cloudflare → nginx → Express</code>. We followed Express docs and set <code>app.set(&#39;trust proxy&#39;, 1)</code>, and suddenly unrelated users are getting 429. Why?"</em>
    <br><strong>Model answer:</strong> There are <em>two</em> proxies (Cloudflare + nginx), so peeling only 1 hop (<code>trust proxy = 1</code>) strips nginx&#39;s IP and extracts <strong>Cloudflare&#39;s PoP IP</strong>! Every user routed through that same Cloudflare PoP now shares one rate-limit bucket, causing mass collateral 429s. Fix it by verifying Cloudflare CIDRs at nginx (<code>set_real_ip_from</code> + <code>real_ip_header CF-Connecting-IP</code>), locking down origin ports <code>80/443</code> so nobody can bypass Cloudflare, and trusting only your proxy CIDR subnet in Express.
    <br><strong>Follow-up "why":</strong> <em>"What if we just set <code>trust proxy = 2</code> without touching the firewall?"</em> → An attacker who discovers the raw VPS IP bypasses Cloudflare, hits nginx directly with forged <code>X-Forwarded-For</code>, and <code>trust proxy = 2</code> peels right into the attacker&#39;s fake IP!
    <br><strong>Common mistake:</strong> Suggesting <code>app.set(&#39;trust proxy&#39;, true)</code> (which trusts the leftmost client-supplied IP and makes the limiter trivially spoofable).
  </li>
  <li><strong>2–3 years (Mid-level):</strong> <em>"We fixed real-IP extraction, yet students at a university still complain about 429s during exams — and meanwhile an IPv6 scraper keeps bypassing our IP limit. How do you fix both?"</em>
    <br><strong>Model answer:</strong> Universities, offices, and 4G CGNAT hide hundreds of users behind one IPv4, so IP-only rate limits cause 100% collateral damage when one user spikes. Raise the Edge/Gateway IP ceiling to a coarse safety net, and enforce strict per-<code>userId</code> / <code>apiKey</code> buckets at the App layer for authenticated routes (with dual-key <code>email + IP</code> on login). For IPv6, never key by full <code>/128</code> — canonicalize to the <code>/64</code> LAN prefix so rotating host bits stays in one bucket, and pair it with a coarser <code>/56</code> or <code>/48</code> bucket for anonymous traffic since ISPs typically delegate <code>/56</code>–<code>/60</code> (16–256 <code>/64</code> subnets) per residential subscriber.
    <br><strong>Follow-up "why":</strong> <em>"What if a legitimate university also uses a single <code>/64</code> IPv6 prefix?"</em> → That is why <code>/64</code> IP limiting stays a <em>coarse</em> Edge/anonymous defense while authenticated traffic is governed primarily by account identity.
    <br><strong>Common mistake:</strong> Lowering IP limits even further to fight scrapers, which makes CGNAT false positives dramatically worse.
  </li>
  <li><strong>3+ years (Senior / System Design):</strong> <em>"A botnet with 100,000 residential IPs hits <code>GET /search</code> at 1 request/sec per IP. Your per-IP limit is 10 req/sec, so every IP looks legal — yet your database dies at 100,000 QPS. What failed?"</em>
    <br><strong>Model answer:</strong> Per-IP rate limiting cannot stop a distributed low-and-slow L7 botnet where each IP stays below its individual threshold. You need <strong>two additional defenses</strong>: (1) <strong>Edge DDoS / Bot Management / WAF</strong> (detecting abnormal TLS/HTTP fingerprints, ASN spikes, or sudden global traffic anomalies and issuing non-interactive JS/Turnstile challenges before origin), plus (2) <strong>Global Load Shedding &amp; Caching</strong> (serving hot search queries from CDN/Redis cache and shedding low-priority/unauthenticated traffic at the Gateway once origin concurrency hits a safe ceiling).
    <br><strong>Follow-up "why":</strong> <em>"How do you roll out stricter Edge rules without accidentally blocking Googlebot or Stripe webhooks?"</em> → Start in Shadow/Log mode, verify known crawlers via reverse-DNS/verified-bot lists, and route partner webhooks to dedicated endpoints with cryptographic signature verification + separate rate policies.
    <br><strong>Common mistake:</strong> Proposing a smaller Redis Lua sliding window when the problem is distributed L7 volume that must be absorbed at the Edge.
  </li>
</ol>

<h3>8. Run it step by step on your machine</h3>

<p>All three demos live in <code>chay/sysd-5-4-dat-dau/</code> and run on macOS, Linux, or Windows with <strong>Node 22+</strong> (tested on Node 26.8.1) and a local <code>redis-server</code> on your <code>PATH</code> (Redis 8.2.2 on the authoring machine). Each script launches its own temporary local servers on ports <code>18740–18747</code> (<code>127.0.0.1</code> only) and shuts them down cleanly on exit:</p>

<pre><code class="language-bash"><span class="tok-comment"># 1. Resource estimation (20,000 QPS storm) + live 3-tier HTTP pipeline + Redis 8.2.2</span>
node chay/sysd-5-4-dat-dau/01-uoc-luong-va-phan-tang-chan.mjs

<span class="tok-comment"># 2. Live 2-hop proxy chain (Cloudflare -&gt; nginx -&gt; App): 5 trust-proxy modes + origin bypass</span>
node chay/sysd-5-4-dat-dau/02-chuoi-proxy-ip-that-va-bypass.mjs

<span class="tok-comment"># 3. Shared campus NAT (25 students + 1 scraper) + IPv6 /128 vs /64 prefix on Redis 8.2.2</span>
node chay/sysd-5-4-dat-dau/03-nat-dung-chung-va-khoa-nhieu-chieu.mjs</code></pre>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
  <ol>
    <li><strong>Find the breaking point of nginx on your VPS:</strong> Re-run Demo 1 with a 4× larger storm and tighter Edge cap: <code>ATTACK_QPS=80000 EDGE_LIMIT=4 node chay/sysd-5-4-dat-dau/01-uoc-luong-va-phan-tang-chan.mjs</code> (PowerShell: <code>$env:ATTACK_QPS=80000; $env:EDGE_LIMIT=4; node ...</code>). Look at the rightmost <code>Ket luan</code> (Conclusion) column in Part A (printed in unaccented Vietnamese ASCII to keep monospace columns aligned): row <code>2. Chan tai Gateway (nginx VPS)</code> flips from <code>Chiu duoc (ngon NIC/CPU)</code> to <strong><code>Qua tai CPU!</code></strong> (<code>7.19</code> modeled cores &gt; <code>4 vCPU</code>), while row <code>3. Chan tai App (Node + Redis)</code> escalates to <strong><code>SAP VPS (3180% CPU!)</code></strong> (<code>127.19</code> modeled cores). In Part B, Edge+Gateway filtering rises from <code>51.6%</code> (<code>16/31</code>) to <code>61.3%</code> (<code>19/31</code>) — notice that because Edge applies its coarse IP cap to all requests (never trusting an unverified <code>x-api-key</code>), lowering <code>EDGE_LIMIT</code> to <code>4</code> even clips Scenario E&#39;s 5th Pro request at Edge!</li>
    <li><strong>Test a stricter App IP quota under 2-hop proxies:</strong> Run <code>IP_LIMIT=5 node chay/sysd-5-4-dat-dau/02-chuoi-proxy-ip-that-va-bypass.mjs</code>. Verify why Row 2 (<code>trust proxy = 1</code>) still fails once User A sends 5+ requests, and explain in 2 sentences why Row 5&#39;s right-to-left peeling ignores any number of forged leftmost IPs.</li>
    <li><strong>Scale the campus lecture hall &amp; IPv6 limit:</strong> Run <code>STUDENTS=50 IP_ONLY_LIMIT=5 IPV6_LIMIT=3 node chay/sysd-5-4-dat-dau/03-nat-dung-chung-va-khoa-nhieu-chieu.mjs</code>. Confirm that IP-only still causes <code>100.0%</code> collateral 429s across all <code>50</code> students while multi-dimensional keying stays at <code>0.0%</code>, and IPv6 <code>/64</code> caps the 20 rotated addresses at <code>3 qua / 17 chan</code>.</li>
    <li><strong>Draft the Layer Responsibility Table for your capstone project:</strong> Write a 3-row markdown table (Edge / Gateway / App) mapping 3 real routes of your project (e.g., <code>GET /labs</code>, <code>POST /auth/login</code>, <code>POST /ai/chat</code>) to their key dimension, enforcement layer, and origin-lockdown method — you will reuse this directly in <a href="/courses/system-design/learn?lessonSlug=sysd-5-5-lab">Lab 5 + Project Milestone 5</a>.</li>
  </ol>
  <p><strong>Done when:</strong> All 3 scripts exit cleanly with code <code>0</code>, you reproduce the <code>7.19</code> core nginx overload at <code>80,000 QPS</code>, the <code>6x403</code> origin-lockdown block in Demo 2, the <code>0.0%</code> student collateral rate in Demo 3, and have a written 3-layer table for your own project.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Defense-in-Depth (Layered Enforcement)</span><span class="v">Placing coarse, cheap checks at the Edge/Gateway and fine-grained, context-rich quotas in the App so no single layer bears every failure mode.</span></div>
  <div class="kv"><span class="k">Edge (CDN / WAF PoP)</span><span class="v">Globally distributed servers sitting in front of your origin VPS that absorb volumetric floods, bad bots, and coarse IP bursts before packets touch your NIC.</span></div>
  <div class="kv"><span class="k">Origin Lockdown</span><span class="v">Configuring VPS firewall rules, mTLS (Authenticated Origin Pulls), or Cloudflare Tunnel so attackers cannot bypass the Edge and hit your origin IP directly.</span></div>
  <div class="kv"><span class="k">Right-to-Left Trusted-CIDR Peeling</span><span class="v">Walking <code>X-Forwarded-For</code> from the socket end backward, skipping only verified proxy subnets, to extract the true client IP without trusting client-supplied headers.</span></div>
  <div class="kv"><span class="k">CF-Connecting-IP</span><span class="v">Header set by Cloudflare Edge containing the client IP it observed; safe to trust ONLY when origin traffic is guaranteed to come from Cloudflare.</span></div>
  <div class="kv"><span class="k">CGNAT (Carrier-Grade NAT)</span><span class="v">ISP-level address sharing where hundreds or thousands of mobile/campus users exit through one public IPv4, causing false 429s under tight IP-only limits.</span></div>
  <div class="kv"><span class="k">IPv6 Prefix Canonicalization (/64 &amp; /56)</span><span class="v">Masking the lower host bits of an IPv6 address to its <code>/64</code> LAN prefix (stops <code>/128</code> rotation) plus a coarser <code>/56</code>/<code>/48</code> bucket for anonymous traffic (stops hopping across the 16–256 <code>/64</code> subnets in a residential ISP delegation).</span></div>
  <div class="kv"><span class="k">Shadow / Dark Launch Mode</span><span class="v">Running new rate-limit rules in log-only mode first to audit false positives on NATs, webhooks, and crawlers before enabling active <code>429</code> blocking.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li><strong>Layer by cost vs. context (and fail-open/closed policy):</strong> Edge stops volumetric floods, HTTP/2 Rapid Reset, and bad bots at <code>0</code> VPS CPU; Gateway (nginx/Envoy) stops oversized payloads (<code>413</code>), Slowloris connections (<code>limit_conn</code> + timeouts), and per-node IP bursts (<code>N</code> nodes = <code>N × limit</code>) — both fail-open; App + Redis Lua enforces authenticated user, plan, and cost-weighted quotas with Lesson 5.3&#39;s tiered fail-open/fail-closed policy.</li>
  <li><strong>2-hop proxy trap (<code>Cloudflare → nginx → App</code>):</strong> Setting <code>trust proxy = 1</code> (when nginx doesn&#39;t rewrite <code>$remote_addr</code>) extracts Cloudflare&#39;s PoP IP and causes unrelated users to collide into one bucket (mass <code>429</code>s); setting <code>trust proxy = true</code> lets anyone spoof <code>X-Forwarded-For</code>.</li>
  <li><strong>Never trust proxy headers without Origin Lockdown:</strong> Even <code>trust proxy = 2</code> or <code>CF-Connecting-IP</code> is bypassed 100% if an attacker hits your raw VPS IP directly; always pair trusted-CIDR handling with firewall/mTLS/Tunnel lockdown.</li>
  <li><strong>Real IP alone is not enough for shared NAT or IPv6:</strong> Use generous coarse IP ceilings at Edge/Gateway + primary <code>userId</code>/<code>apiKey</code> buckets at App (and dual <code>email + IP</code> on login) to avoid locking out campus Wi-Fi/4G CGNAT users, and canonicalize IPv6 to <code>/64</code> plus a coarser <code>/56</code>/<code>/48</code> bucket for anonymous traffic (since subscribers receive <code>/56</code>–<code>/60</code>).</li>
  <li><strong>Rate limiters are NOT DDoS protection:</strong> L3/L4 floods and 100,000-IP low-and-slow botnets overwhelm a VPS before app limiters run — hand those to Edge Anycast scrubbing, WAF, and Bot Management (upcoming <a href="/courses/ddos-protection">DDoS Protection</a> course).</li>
  <li><strong>Protect critical traffic &amp; roll out safely:</strong> Carve out partner webhooks and health checks from public IP buckets, and dry-run new rules in shadow mode with <code>blocked_by_layer</code> logging before blocking live users.</li>
</ul>

<a class="link-card" href="https://stripe.com/blog/rate-limiters" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Stripe Engineering — Scaling your API with rate limiters</span><span class="lc-sub">Real-world breakdown of layering rate limiters vs. load shedders, protecting critical traffic, and dark-launching rules safely.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/table-of-contents/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book — Handling Overload &amp; Frontend Load Balancing</span><span class="lc-sub">How Google separates edge/frontend load shedding from backend per-customer quotas to stop cascading failures.</span></span>
</a>
<a class="link-card" href="https://aws.amazon.com/builders-library/" target="_blank" rel="noopener">
  <span class="lc-ico">🏛</span>
  <span class="lc-body"><span class="lc-title">AWS Builders&#39; Library — Using Load Shedding to Avoid Overload</span><span class="lc-sub">Practical guidance on shedding excess traffic early at the boundary and prioritizing high-value requests under attack.</span></span>
</a>
<a class="link-card" href="https://redis.io/docs/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Redis Official Documentation</span><span class="lc-sub">Reference for application-layer distributed counters, Lua scripting, and memory bounds powering Layer 3 quotas.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">🟢</span>
  <span class="lc-body"><span class="lc-title">Node.js Official API Documentation (node:http)</span><span class="lc-sub">Reference for HTTP sockets, <code>remoteAddress</code>, and request headers used to build and audit proxy chains safely.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 5 · Bài 5.4 · Case study: rate limiter phân tán</span>
<h2>Chặn ở đâu: biên, gateway hay ứng dụng — và bài học bóc đúng IP thật sau chuỗi nhiều proxy</h2>
<p class="lead">Qua các bài <a href="/courses/system-design/learn?lessonSlug=sysd-5-1-thuat-toan">5.1</a>, <a href="/courses/system-design/learn?lessonSlug=sysd-5-2-redis-lua">5.2</a> và <a href="/courses/system-design/learn?lessonSlug=sysd-5-3-phan-tan">5.3</a>, ta đã thiết kế thuật toán, script Lua nguyên tử trong Redis, đồng bộ nhiều nút và cầu dao chịu lỗi cho <strong>GateGuard</strong>. Thế nhưng, ngay cả một bộ giới hạn Redis Lua chuẩn xác tuyệt đối vẫn sập ở production nếu bạn đặt nó ở <strong>sai tầng</strong> (để 20.000 QPS lưu lượng rác tràn tận vào Node.js) hoặc đưa cho nó <strong>sai địa chỉ IP người dùng</strong> (làm mọi người dùng sau Cloudflare/nginx dùng chung một xô và dính <code>429</code> oan hàng loạt). Trong bài này, bạn sẽ ước lượng và đo thật chi phí CPU/băng thông trên chuỗi 3 tầng sống <strong>Biên (Cloudflare) → Gateway (nginx) → Ứng dụng (Express + Redis 8.2.2)</strong>, chứng minh vì sao <code>trust proxy = 1</code> gãy trên chuỗi 2 chặng <code>Cloudflare → nginx → Express</code> kiểu <code>cuongthai.com</code>, chặn đòn <strong>đánh thẳng VPS bỏ qua Cloudflare (direct-to-origin bypass)</strong> bằng bóc CIDR tin cậy từ phải sang trái + khoá máy gốc, xử lý bẫy <strong>Wi-Fi trường / 4G CGNAT dùng chung &amp; xoay IPv6 <code>/64</code></strong>, và vạch rõ ranh giới giữa rate limiter với chống DDoS.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/api-design/learn?lessonSlug=api-5-3-rate-limit">API &amp; System Design — 5.3 Giới hạn tần suất và hạn mức</a> (thí nghiệm 1 chặng proxy so sánh <code>trust proxy = false</code>, <code>true</code> và <code>1</code>, cùng header <code>RateLimit</code> / <code>Retry-After</code>), <a href="/courses/networking-for-developers/learn?lessonSlug=netdev-7-5-proxy-header">Networking for Developers — 7.5 Proxy trên đường đi</a> (cơ bản về <code>X-Forwarded-For</code> và <code>Host</code>), và <a href="/courses/nginx/learn?lessonSlug=nginx-7-1-limit-req">Nginx — 7.1 limit_req</a> / <a href="/courses/nginx/learn?lessonSlug=nginx-7-2-khoa-gioi-han">7.2 Khoá giới hạn</a>. Bài này không lặp lại thí nghiệm 1 chặng proxy hay header xô token: ta đi thẳng vào <strong>bài toán chi phí 3 tầng phòng thủ theo chiều sâu</strong>, <strong>lỗi IP thật qua chuỗi 2 chặng <code>Cloudflare → nginx → App</code> và đòn bypass máy gốc</strong>, <strong>khoá đa chiều chống 429 oan sau NAT/IPv6 <code>/64</code></strong>, và <strong>ranh giới với chống DDoS</strong>.</p></div>

<p>Bài này khép lại phần kiến trúc của <strong>GateGuard</strong> (bảo vệ <strong>LabFlow AI</strong>, <strong>LinkScale</strong> và các hệ thống kiểu <code>cuongthai.com</code>) trước khi bạn ráp và đo toàn hệ thống ở <a href="/courses/system-design/learn?lessonSlug=sysd-5-5-lab">Lab chương 5 + Mốc dự án 5</a> và tự kiểm ở <a href="/courses/system-design/learn?lessonSlug=sysd-5-6-quiz">Kiểm tra chương 5</a>.</p>

<h3>1. Ba tầng chặn lưu lượng: Biên (Cloudflare) vs. Gateway (nginx) vs. Middleware Ứng dụng</h3>

<p>Câu hỏi người mới rất hay hỏi là: <em>"Nên đặt rate limit ở Cloudflare, ở nginx hay trong Express?"</em> Trong thiết kế hệ thống thực chiến, câu trả lời gần như không bao giờ là "chọn 1 trong 3" — mà là <strong>phòng thủ nhiều lớp (defense-in-depth)</strong>: mỗi tầng chặn đúng loại lưu lượng mà nó xử lý <em>rẻ nhất</em> dựa trên <em>ngữ cảnh</em> mà nó nhìn thấy được.</p>

<p><strong>Liên tưởng đời thường:</strong> Hãy hình dung an ninh của một sân bay quốc tế. Không ai để 10.000 người không có vé lái xe tải chạy thẳng vào tận cửa lên máy bay rồi mới nhờ nhân viên cổng kiểm tra vé! Thay vào đó luôn có <strong>3 vòng chốt</strong>: (1) <strong>Chốt ngoài đường vào sân bay</strong> (<strong>Biên / Cloudflare Edge</strong>) chặn xe khả nghi và dòng người ùn ứ từ cách nhà ga hàng cây số; (2) <strong>Máy soi cửa sảnh</strong> (<strong>Gateway / nginx</strong>) chặn hành lý quá khổ (<code>413 Payload Too Large</code>) và điều tiết tốc độ người đi qua cửa xoay (<code>limit_req</code>); và (3) <strong>Quầy thủ tục cửa lên máy bay</strong> (<strong>Middleware Ứng dụng + Redis Lua</strong>) mới đọc hộ chiếu, hạng vé Phổ thông hay Thương gia và số kiện hành lý còn lại để ra quyết định nghiệp vụ chính xác.</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Tầng 1 · Biên (Cloudflare / CDN / WAF)</span><span class="lz-v">Chạy ở các PoP (điểm hiện diện toàn cầu) trước khi gói tin chạm card mạng VPS. Nhìn thấy IP, ASN (nhà mạng), quốc gia, dấu vân tay TLS/HTTP, đường dẫn URL, header. Tốt nhất cho bão lưu lượng, bot xấu, trần IP thô. Không thấy gói cước trong CSDL hay chi phí từng route AI.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 2 · Gateway (nginx / Envoy / Kong)</span><span class="lz-v">Chạy bằng C/C++ ngay trước các container ứng dụng. Nhìn thấy HTTP đã giải mã, IP thật (nếu cấu hình đúng!), kích thước thân gói tin (body), đường dẫn, và claim JWT (trên API Gateway). Tốt nhất cho <code>limit_req</code>, <code>limit_conn</code>, chặn body quá khổ (<code>413</code>), timeout và che chắn event loop Node.js/JVM.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 3 · Ứng dụng (Express / Spring + Redis)</span><span class="lz-v">Chạy ngay trong tiến trình app với đầy đủ ngữ cảnh nghiệp vụ. Nhìn thấy <code>userId</code> đã đăng nhập, <code>tenantId</code>, gói Free/Pro, trọng số chi phí (hỏi AI = 2 token, xuất PDF = 5 token) và trần tiền theo ngày. Tốn tài nguyên nhất cho mỗi request bị từ chối.</span></div>
</div>

<p>Bảng so sánh đánh đổi 3 tầng trước khi viết bất kỳ luật nào:</p>

<table>
  <thead>
    <tr>
      <th>Tiêu chí</th>
      <th>Biên (Cloudflare / CloudFront+WAF)</th>
      <th>Gateway (nginx / Envoy / API Gateway)</th>
      <th>Middleware Ứng dụng (Express / Spring + Redis)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Chi phí CPU &amp; băng thông VPS khi chặn</strong></td>
      <td><strong><code>0</code> CPU VPS, <code>0</code> băng thông vào VPS</strong></td>
      <td>Tốn card mạng VPS + rất ít CPU C (<code>~0,05–0,1 ms/req</code>)</td>
      <td>Tốn card mạng + nginx + CPU Node/JVM (<code>~1–2+ ms/req</code>) + lệnh Redis</td>
    </tr>
    <tr>
      <td><strong>Ngữ cảnh nhìn thấy</strong></td>
      <td>IP, ASN, quốc gia, điểm bot/TLS, URL, header</td>
      <td>URL, method, header, kích thước body, số kết nối; JWT trên Kong/Envoy</td>
      <td><strong>Đủ ngữ cảnh nghiệp vụ</strong>: gói cước CSDL, hạn mức tenant, trọng số token, ngân sách ngày</td>
    </tr>
    <tr>
      <td><strong>Độ chính xác nhiều nút/vùng</strong></td>
      <td>Theo từng PoP / nhất quán cuối cùng (phòng vệ thô tốc độ cao)</td>
      <td>Cục bộ từng nút nginx (shared memory zone): với <code>N</code> nút sau L4 LB, trần thực tế là <strong><code>N × trần</code></strong> trừ khi nối Redis / Envoy RLS</td>
      <td><strong>Chính xác</strong> bằng Redis Lua (<a href="/courses/system-design/learn?lessonSlug=sysd-5-2-redis-lua">5.2</a>) hoặc CRDT có chặn trên (<a href="/courses/system-design/learn?lessonSlug=sysd-5-3-phan-tan">5.3</a>)</td>
    </tr>
    <tr>
      <td><strong>Tuỳ biến phản hồi</strong></td>
      <td><code>429</code> chuẩn / trang lỗi tĩnh / thử thách Turnstile</td>
      <td><code>429</code>/<code>413</code>/<code>503</code> tĩnh (ít linh hoạt tính hạn mức động)</td>
      <td>JSON chi tiết lỗi, chuẩn <code>RateLimit</code> / <code>Retry-After</code>, thông báo đúng ngôn ngữ</td>
    </tr>
    <tr>
      <td><strong>Việc nên giao cho tầng này</strong></td>
      <td>DDoS L3/4/7 (gồm hấp thụ HTTP/2 Rapid Reset), bot cào dữ liệu, chặn theo ASN/vùng, trần IP thô chống bão</td>
      <td><code>client_max_body_size</code>, <code>limit_conn</code> + <code>client_header_timeout</code>/<code>client_body_timeout</code> (chống Slowloris), giới hạn stream/request mỗi kết nối HTTP/2 trên bản đã vá, làm mượt burst IP</td>
      <td>Hạn mức theo gói user/tenant, endpoint AI/xuất file tính trọng số, luật đăng nhập/OTP</td>
    </tr>
  </tbody>
</table>

<div class="callout warn"><p><strong>Fail-open / fail-closed theo từng tầng &amp; bài toán nhiều nút nginx (nối tiếp <a href="/courses/system-design/learn?lessonSlug=sysd-5-3-phan-tan">Bài 5.3</a>):</strong> Khi bộ đếm hoặc mô-đun giới hạn gặp lỗi, <strong>Biên và Gateway luôn ưu tiên fail-open</strong> — vì đây là lưới phòng vệ thô ở vòng ngoài, nếu fail-closed sẽ đánh sập toàn bộ website với mọi người dùng hợp lệ. Chỉ <strong>Middleware Ứng dụng</strong> mới áp chính sách fail-open / fail-closed phân hạng như Bài 5.3 (fail-open cho route đọc/duyệt rủi ro thấp, fail-closed hoặc bộ đếm cục bộ dự phòng cho route tốn tiền như AI, thanh toán, đăng nhập). Ngoài ra, <code>limit_req_zone</code> của nginx lưu bộ đếm trong <em>bộ nhớ cục bộ của từng nút</em>: nếu đặt <code>N</code> nút nginx sau load balancer mà không dùng Redis trung tâm, trần thực tế toàn cục sẽ thành <strong><code>N × trần</code></strong> (vd 4 nút nginx × <code>30r/s</code> = tối đa <code>120r/s</code>) — thêm một lý do nginx chỉ nên làm khiên thô từng nút thay vì chốt hạn mức nghiệp vụ chính xác.</p></div>

<p>Số liệu trước, sơ đồ sau: Demo 1 (<code>chay/sysd-5-4-dat-dau/01-uoc-luong-va-phan-tang-chan.mjs</code>) Phần A chạy một <strong>mô hình ước lượng</strong> điều gì xảy ra khi <strong>cơn bão cào dữ liệu 20.000 QPS</strong> đánh vào <strong>VPS 4 vCPU, mạng 1 Gbps</strong> đang phục vụ <strong>500 QPS</strong> người dùng thật (dùng giả định chi phí CPU, không phải số đo phần cứng); Phần B dựng <strong>chuỗi 3 máy chủ HTTP nối tiếp nhau</strong> (Biên giả lập <code>:18741</code> → Gateway giả lập <code>:18742</code> → Ứng dụng <code>:18743</code> + <strong>Redis 8.2.2 thật</strong> ở cổng <code>:18740</code>) chạy qua <strong>5 kịch bản lưu lượng hỗn hợp</strong>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sysd-5-4-dat-dau/01-uoc-luong-va-phan-tang-chan.mjs (Trich doan 3 tang chay that)</span>
<span class="tok-comment">// Tang 1 (Edge :18741): chan bot cao du lieu &amp; ap tran IP tho cho MOI request truoc khi cham VPS</span>
if (ua.includes(&#39;BadScraperBot&#39;)) {
  res.writeHead(403, { &#39;content-type&#39;: &#39;text/plain&#39;, &#39;x-blocked-by&#39;: &#39;edge&#39; });
  return res.end(&#39;Blocked by Edge WAF rule&#39;);
}
<span class="tok-comment">// QUAN TRONG: Tuyet doi KHONG mien tru chi vi thay header x-api-key chua xac thuc!</span>
<span class="tok-comment">// Chi noi tran IP o Bien sau khi da xac thuc key/JWT tai Bien (vd Cloudflare Workers / API Shield).</span>
if (edgeCount &gt; EDGE_LIMIT) {
  res.writeHead(429, { &#39;content-type&#39;: &#39;text/plain&#39;, &#39;x-blocked-by&#39;: &#39;edge&#39;, &#39;retry-after&#39;: &#39;30&#39; });
  return res.end(&#39;Edge coarse IP rate limit exceeded&#39;);
}

<span class="tok-comment">// Tang 2 (Gateway :18742): chan body qua kho (413) &amp; tran IP gateway truoc khi vao Node.js</span>
if (Number(req.headers[&#39;content-length&#39;] ?? 0) &gt; MAX_BODY_BYTES) {
  res.writeHead(413, { &#39;content-type&#39;: &#39;text/plain&#39;, &#39;x-blocked-by&#39;: &#39;gateway&#39; });
  return res.end(&#39;Payload Too Large at nginx&#39;);
}

<span class="tok-comment">// Tang 3 (App :18743 + Redis Lua): han muc theo goi cuoc + trong so chi phi (AI chat = 2 token)</span>
const limit = isPro ? PRO_LIMIT : isFree ? FREE_LIMIT : 2;
const cost = req.url === &#39;/api/ai/chat&#39; ? 2 : 1;
const [allowed, used, rem] = await redis.eval(APP_LUA, 1, &#96;rl:app:&#36;{plan}:&#36;{apiKey}&#96;, limit, cost, 60000);</code></pre>

<div class="out">=== PHAN A: UOC LUONG CHI PHI TAI NGUYEN KHI CHAN O 3 TANG ===
Gia dinh: Bao rac = 20,000 QPS | Hop le = 500 QPS | Req = 1200 B | 429 = 350 B | VPS = 4 vCPU, NIC 1000 Mbps
Chi phi CPU gia dinh moi req (mo hinh, KHONG phai so do; cho Redis chu yeu la I/O): nginx = 0.08 ms | Node.js App = 1.5 ms | Edge (o PoP) = 0 ms VPS
Tang chan                           | Vao VPS(Mbps) | Ra 429(Mbps) | CPU VPS (core) | Redis ops/s | Ket luan
--------------------------------------------------------------------------------------------------------------
1. Chan tai Edge (Cloudflare PoP)   |           4.8 |          0.0 |           0.79 |         500 | An toan (VPS nhan)
2. Chan tai Gateway (nginx VPS)     |         196.8 |         56.0 |           2.39 |         500 | Chiu duoc (ngon NIC/CPU)
3. Chan tai App (Node + Redis)      |         196.8 |         56.0 |          32.39 |       20500 | SAP VPS (810% CPU!)
=&gt; Bai hoc: Cang chan gan nguoi dung (Edge -&gt; Gateway -&gt; App), chi phi CPU &amp; bang thong VPS cang giam manh — nhung ngu canh nghiep vu lai it di.

=== PHAN B: DO THAT CHUOI 3 TANG (EDGE :18741 -&gt; GATEWAY :18742 -&gt; APP :18743 + REDIS 8.2.2) ===
Kich ban                                    | Tong | 200 OK | Chan Edge | Chan GW | Chan App | TB tre(ms)
----------------------------------------------------------------------------------------------------------
A. Bot cao du lieu (UA xau, 8 req)          |    8 |      0 |         8 |       0 |        0 |       1.14
B. Spam vo danh theo IP (10 req)            |   10 |      2 |         4 |       0 |        4 |       0.75
C. Payload qua kho 8 KB (4 req)             |    4 |      0 |         0 |       4 |        0 |       0.44
D. User Free goi AI (cost=2, cap=3, 4 req)  |    4 |      1 |         0 |       0 |        3 |       0.90
E. User Pro goi AI (cost=2, cap=8, 5 req)   |    5 |      4 |         0 |       0 |        1 |       0.64

Tong hop luot cham tung tang (trong 31 req): Edge = 31 | Gateway = 19 | App = 15 | Redis Lua = 15
=&gt; Edge + Gateway da loc bo 16/31 (51.6%) request rac/sai quy cach TRUOC KHI cham Node.js va Redis!</div>

<p>Phần A là <strong>mô hình ước lượng minh hoạ</strong> (không phải phép đo tải thật), còn Phần B là số đo từ một lần chạy thật trên máy soạn (macOS arm64, Node 26.8.1, Redis 8.2.2 qua <code>127.0.0.1</code> — máy bạn sẽ có độ trễ khác đôi chút). Đọc kỹ từng con số ở hai phần:</p>

<ul>
  <li><strong>Phần A (mô hình chi phí theo vị trí đặt chốt chặn):</strong> Lưu ý rõ <code>0,08 ms/req</code> (nginx) và <code>1,5 ms/req</code> (Node.js App) là <strong>tham số giả định — KHÔNG phải số đo thật</strong>, và <strong><code>32,39 core</code> (<code>810%</code>) là kết quả tính của mô hình, không phải số benchmark</strong>. Ngoài đời, với mỗi vòng gọi Redis (RTT), phần lớn thời gian trễ là <strong>chờ I/O mạng</strong> chứ không đốt thuần CPU; mức tiêu tốn CPU thật của request bị từ chối phụ thuộc mạnh vào ngăn xếp TLS/HTTP, chuỗi middleware và đóng gói lệnh Redis, vì vậy hãy <strong>tự đo lại trên máy bạn bằng <code>autocannon</code> hoặc <code>wrk</code></strong> rồi truyền vào biến <code>NGINX_CPU_MS</code> / <code>APP_CPU_MS</code>. Dù chi phí CPU thực tế thấp hơn, xu hướng vật lý vẫn không đổi: chặn <code>20.000 QPS</code> ở <strong>Middleware Ứng dụng</strong> vẫn dội <code>20.500 lệnh Redis/giây</code>, <code>252,8 Mbps</code> băng thông vào/ra và áp lực lớn lên event loop Node.js (với giả định <code>1,5 ms</code> thì mô hình ra <code>32,39 core</code> trên VPS 4 vCPU). Đẩy chốt chặn ra một bước tới <strong>nginx</strong> hạ mô hình CPU xuống <strong><code>2,39 core</code></strong> và bảo vệ sạch sẽ cho Redis (chỉ còn <code>500 ops/s</code> hợp lệ), nhưng card mạng VPS vẫn phải nuốt <code>196,8 Mbps</code> (và ở mức <code>80.000 QPS</code>, ngay cả mô hình nginx cũng lên <code>7,19 core</code>). Chỉ khi đẩy lọc thô lên <strong>Biên (Cloudflare PoP)</strong> thì băng thông vào VPS mới rớt xuống <strong><code>4,8 Mbps</code></strong> (đúng phần hợp lệ) và mô hình CPU VPS thảnh thơi ở <strong><code>0,79 core</code></strong>.</li>
  <li><strong>Phần B (cách 3 tầng phối hợp trên lưu lượng thật):</strong>
    <ul>
      <li><em>Kịch bản A (bot cào dữ liệu):</em> Biên chặn sạch <code>8/8</code> bằng mã <code>403</code> — Gateway, App và Redis nhận đúng <strong><code>0</code></strong> request.</li>
      <li><em>Kịch bản B (spam vô danh theo IP):</em> Nhìn cách hai tầng bọc lót cho nhau! App đặt trần vô danh chặt (<code>2</code> req), còn Biên đặt trần an toàn rộng hơn (<code>6</code> req). Lượt #1–#2 qua bình thường ở App (<code>2 × 200</code>), lượt #3–#6 bị App chặn gọn (<code>4 × 429</code>), và ngay khi dòng spam vượt ngưỡng thô của Biên (lượt #7–#10), chính Biên đóng sập cửa (<code>4 × 429</code>) để phần đuôi kéo dài không bao giờ lọt xuống VPS nữa!</li>
      <li><em>Kịch bản C (gói tin quá khổ 8 KB):</em> Gateway trả <code>413 Payload Too Large</code> cho cả <code>4/4</code> request trước khi Node.js kịp cấp bộ nhớ đọc JSON.</li>
      <li><em>Kịch bản D &amp; E (user Free vs. Pro gọi <code>POST /api/ai/chat</code> với <code>cost = 2</code>):</em> Chỉ tầng App mới biết gói cước và trọng số chi phí. User Free (<code>cap = 3</code>) qua <code>1 × 200</code> (tốn 2 token, còn 1 &lt; 2 ⇒ <code>3 × 429</code>); User Pro (<code>cap = 8</code>) qua đủ <code>4 × 200</code> (tốn 8 token ⇒ <code>1 × 429</code>).</li>
    </ul>
  </li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy 1 — nhồi hạn mức nghiệp vụ vào nginx hoặc dùng Express để cản bão lưu lượng.</strong> Nếu bạn cố viết hạn mức gói Free/Pro hay số dư token AI vào <code>nginx.conf</code>, mỗi lần khách nâng cấp gói hoặc thay bảng giá lại thành cơn ác mộng đồng bộ. Ngược lại, nếu không đặt trần IP/kích thước thô ở Cloudflare và nginx, chỉ một cơn bão cào dữ liệu sẽ bóp nghẹt event loop Node.js và Redis trước khi script Lua đẹp đẽ của bạn kịp trả 429. Quy tắc vàng: <strong>Biên cản lưu lượng lớn &amp; bot → Gateway cản request dị dạng &amp; xung IP thô → Ứng dụng áp hạn mức theo danh tính, gói cước và chi phí nghiệp vụ</strong>.</p></div>

<h3>2. IP thật sau chuỗi nhiều proxy — và bài học 429 trên kiến trúc <code>cuongthai.com</code></h3>

<p>Ở <a href="/courses/api-design/learn?lessonSlug=api-5-3-rate-limit">API &amp; System Design 5.3</a>, bạn đã thử <strong>1 chặng</strong> reverse proxy và thấy <code>app.set(&#39;trust proxy&#39;, 1)</code> chạy ngon lành. Bây giờ hãy nhìn vào <strong>kiến trúc production thật của <code>cuongthai.com</code></strong> (và rất nhiều hệ thống VPS + CDN ngoài đời): trước Express không phải 1 mà là <strong>HAI chặng reverse proxy nối tiếp nhau</strong> — <strong>Cloudflare Edge</strong> (chặng 1) → <strong>nginx</strong> (chặng 2) → <strong>Express trong Docker Compose</strong>! Chính chặng thứ hai này biến cấu hình "đúng" của hôm qua (<code>trust proxy = 1</code>) thành một cái bẫy 429 oan hàng loạt.</p>

<p>Trước khi đọc sơ đồ 4 chặng, giải nghĩa nhanh 4 thuật ngữ sẽ xuất hiện liên tục ở mục này: <strong>PoP (Point of Presence — điểm hiện diện)</strong> là cụm máy chủ biên của Cloudflare đặt gần người dùng (vd Singapore hoặc Hà Nội); <strong>CIDR</strong> là cách viết gọn một dải địa chỉ IP (vd <code>172.18.0.0/16</code> cố định 16 bit đầu, đại diện cho <code>65.536</code> địa chỉ bắt đầu bằng <code>172.18</code> từ <code>172.18.0.0</code> đến <code>172.18.255.255</code>); <strong><code>$proxy_add_x_forwarded_for</code></strong> là biến có sẵn của nginx lấy header <code>X-Forwarded-For</code> đi vào rồi nối thêm <code>, $remote_addr</code> vào cuối bên phải; và <strong>mTLS (mutual TLS)</strong> là TLS hai chiều, trong đó nginx kiểm tra thêm chứng chỉ client của chính Cloudflare thay vì tin mọi kết nối.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Chặng 0 · Client</span><span class="lz-t">Người dùng thật <code>203.0.113.51</code></span><span class="lz-d">Kết nối tới Cloudflare. Có thể cố tình gửi kèm header giả <code>X-Forwarded-For: 192.0.2.1</code> — mọi thứ client gửi lên đều là <strong>đầu vào không đáng tin</strong>.</span></div>
  <div class="lz-step"><span class="lz-k">Chặng 1 · Cloudflare Edge</span><span class="lz-t">PoP biên <code>172.70.10.5</code></span><span class="lz-d">Nối IP socket thật <code>203.0.113.51</code> vào cuối <code>X-Forwarded-For</code> và ghi đè <code>CF-Connecting-IP: 203.0.113.51</code> bằng đúng IP kết nối mà nó thấy.</span></div>
  <div class="lz-step"><span class="lz-k">Chặng 2 · nginx trên VPS</span><span class="lz-t">Cầu Docker <code>172.18.0.2</code></span><span class="lz-d">Khi chưa bật <code>real_ip</code>, nginx nối IP của Cloudflare <code>172.70.10.5</code> qua <code>$proxy_add_x_forwarded_for</code> thành <code>[192.0.2.1, 203.0.113.51, 172.70.10.5]</code> (xem bảng đối chiếu bên dưới để thấy <code>real_ip_header</code> thay đổi phần tử ngoài cùng ra sao!).</span></div>
  <div class="lz-step"><span class="lz-k">Chặng 3 · Express App</span><span class="lz-t">Bóc chặng tin cậy từ phải sang trái</span><span class="lz-d">Socket trực tiếp là <code>172.18.0.2</code>. Nếu chỉ bóc 1 chặng (<code>trust proxy = 1</code>) khi nginx chưa viết lại <code>$remote_addr</code>, Express dừng ngay ở <strong><code>172.70.10.5</code> (IP của Cloudflare!)</strong> — mọi người dùng đi qua cùng PoP đó bị nhốt chung một xô và nhận <code>429</code> oan!</span></div>
</div>

<p>Theo dõi giá trị cụ thể của <code>X-Forwarded-For</code> sau mỗi chặng với client thật <code>203.0.113.51</code> cố tình gửi kèm header giả <code>X-Forwarded-For: 192.0.2.1</code>:</p>

<table>
  <thead>
    <tr>
      <th>Chặng</th>
      <th>IP socket TCP bên nhận thấy</th>
      <th>Giá trị <code>X-Forwarded-For</code> đi ra khỏi chặng</th>
      <th><code>CF-Connecting-IP</code></th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>0. Client → Cloudflare</strong></td>
      <td><code>203.0.113.51</code></td>
      <td><code>192.0.2.1</code> <em>(client tự bịa)</em></td>
      <td><em>(không tin / CF bỏ qua)</em></td>
    </tr>
    <tr>
      <td><strong>1. Cloudflare → nginx</strong></td>
      <td><code>172.70.10.5</code> (PoP CF)</td>
      <td><code>192.0.2.1, 203.0.113.51</code> <em>(CF nối IP client)</em></td>
      <td><code>203.0.113.51</code> <em>(CF ghi đè)</em></td>
    </tr>
    <tr>
      <td><strong>2a. nginx (không <code>real_ip</code>) → App</strong></td>
      <td><code>172.18.0.2</code> (nginx)</td>
      <td><code>192.0.2.1, 203.0.113.51, 172.70.10.5</code> <em>(nối IP CF — Demo 2)</em></td>
      <td><code>203.0.113.51</code></td>
    </tr>
    <tr>
      <td><strong>2b. nginx (có <code>real_ip_header</code>) → App</strong></td>
      <td><code>172.18.0.2</code> (nginx)</td>
      <td><code>192.0.2.1, 203.0.113.51, 203.0.113.51</code> <em>(<code>$remote_addr</code> đã đổi thành IP client!)</em></td>
      <td><code>203.0.113.51</code></td>
    </tr>
  </tbody>
</table>

<p>Khoan đã — vậy ở Chặng 2a chỉ cần đổi Express thành <code>app.set(&#39;trust proxy&#39;, 2)</code> là xong đúng không? <strong>KHÔNG!</strong> Xét <em>kịch bản minh hoạ</em> sau: giả sử tường lửa VPS của bạn vẫn mở cổng <code>80/443</code> cho cả Internet (lỗi rất hay gặp khi dựng VPS mới). Kẻ xấu tra lịch sử DNS hoặc chứng chỉ SSL, tìm ra IP gốc của VPS rồi bắn request <strong>thẳng vào nginx bỏ qua Cloudflare hoàn toàn</strong>, kèm header giả <code>X-Forwarded-For: 192.0.2.1</code> và <code>CF-Connecting-IP: 192.0.2.1</code>! Lúc này chỉ có 1 proxy thật (nginx) đứng trước App, nên <code>trust proxy = 2</code> bóc qua nginx + bóc luôn IP thật của kẻ tấn công rồi rơi thẳng vào IP giả <code>192.0.2.1</code> — vượt rào rate limit <code>100%</code>! Khoá máy gốc cũng sống còn trước DDoS ngoài đời: khi <strong>Cloudflare công bố công khai chuỗi tấn công HTTP/2 Rapid Reset (CVE-2023-44487) ngày 10/10/2023</strong> (<code>blog.cloudflare.com</code> — đạt đỉnh hơn <code>201 triệu req/giây</code> từ mạng botnet chỉ khoảng 20.000 máy), lớp Biên Cloudflare đã hấp thụ và chặn tại chu vi; bất kỳ máy chủ gốc nào để lộ IP thật cho đánh trực tiếp đều bị vượt qua lớp khiên Biên đó và gục ngay.</p>

<p>Demo 2 (<code>chay/sysd-5-4-dat-dau/02-chuoi-proxy-ip-that-va-bypass.mjs</code>) dựng <strong>mô phỏng chuỗi 2 chặng HTTP bằng 3 máy chủ Node.js cục bộ</strong> — Cloudflare Edge giả lập (<code>:18744</code>) → nginx giả lập (<code>:18745</code>) → Express-style App giả lập (<code>:18746</code>) — để chứng minh <strong>thuật toán bóc từ phải sang trái</strong> (kiểu Chặng 2a, nơi chính App bóc cả CIDR nginx lẫn Cloudflare) và mô phỏng chặn <code>403</code> khoá origin trên cả <strong>5 chế độ</strong> (lưu ý: Cloudflare và nginx ở đây là máy chủ Node.js giả lập, không chạy qua PoP Cloudflare hay tiến trình nginx thật):</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sysd-5-4-dat-dau/02-chuoi-proxy-ip-that-va-bypass.mjs (Boc proxy tin cay tu phai sang trai)</span>
function resolveClientIp(mode, remoteIp, xffHeader) {
  const parts = xffHeader ? String(xffHeader).split(&#39;,&#39;).map((s) =&gt; s.trim()).filter(Boolean) : [];
  const chain = [...parts, remoteIp]; <span class="tok-comment">// tu trai (client tu khai) -&gt; phai (socket TCP truc tiep)</span>

  if (mode === &#39;false&#39;) return remoteIp;
  if (mode === &#39;true&#39;) return chain[0];
  if (mode === &#39;hops-1&#39;) return chain[Math.max(0, chain.length - 1 - 1)];
  if (mode === &#39;hops-2&#39;) return chain[Math.max(0, chain.length - 1 - 2)];
  if (mode === &#39;trusted-cidr&#39;) {
    <span class="tok-comment">// Boc tu phai sang trai, chi bo qua cac IP/CIDR proxy tin cay da xac thuc (nginx + Cloudflare)</span>
    for (let i = chain.length - 1; i &gt;= 0; i--) {
      if (!TRUSTED_PROXIES.has(chain[i])) return chain[i];
    }
    return chain[0];
  }
}</code></pre>

<div class="out">=== MO PHONG CHUOI 2 CHANG PROXY (NODE HTTP): Client -&gt; Edge (172.70.10.5) -&gt; nginx (172.18.0.2) -&gt; App ===
Han muc moi IP: 3 request | User A = 203.0.113.51 | User B = 198.51.100.82 | Attacker = 198.51.100.200

Cau hinh                              | IP App thay (User A) | User A (4 req)     | User B (1 req) | Gia XFF / Bypass (6 req)
----------------------------------------------------------------------------------------------------------------------------
1. trust proxy = false (0 chang)      | 172.18.0.2           | 200,200,200,429    | 429 (CHET OAN!) | 3x200 / 3x429 (bi chan)
2. trust proxy = 1 (BAY 2 CHANG!)     | 172.70.10.5          | 200,200,200,429    | 429 (CHET OAN!) | 3x200 / 3x429 (bi chan)
3. trust proxy = true (tin het XFF)   | 203.0.113.51         | 200,200,200,429    | 200 OK         | 6x200 (LOT XFF GIA!)
4. trust proxy = 2 (KHONG khoa VPS)   | 203.0.113.51         | 200,200,200,429    | 200 OK         | 6x200 / 0x429 (LOT BYPASS!)
5. Trusted CIDR + Khoa origin (CHUAN) | 203.0.113.51         | 200,200,200,429    | 200 OK         | 6x403 (CHAN TAI NGINX)

Kiem chung them che do 5 (gia 2 IP dau trong XFF qua Cloudflare): 3x200 / 3x429
- XFF app nhan duoc: "192.0.2.6, 192.0.2.16, 198.51.100.200, 172.70.10.5"
- IP boc phai-sang-trai (bo qua nginx + CF): 198.51.100.200 (khop 100% IP that ke tan cong!)</div>

<p>Số đo từ một lần chạy thật của trình mô phỏng Node.js trên máy soạn (macOS arm64, Node 26.8.1 qua <code>127.0.0.1</code>). Nhìn 5 dòng kết quả thấy ngay từng lỗ hổng:</p>

<ul>
  <li><strong>Dòng 1 (<code>trust proxy = false</code>):</strong> App chỉ thấy IP cầu Docker của nginx giả lập (<code>172.18.0.2</code>). User A dùng hết 3 lượt ⇒ User B vô tội nhận <strong><code>429 (CHET OAN!)</code></strong> ngay lượt đầu.</li>
  <li><strong>Dòng 2 (<code>trust proxy = 1</code> — cái bẫy 2 chặng!):</strong> App bóc qua nginx và dừng lại ở <strong><code>172.70.10.5</code> (IP của Cloudflare Edge!)</strong>. User B vô tội đi qua cùng PoP Cloudflare vẫn nhận <strong><code>429 (CHET OAN!)</code></strong>!</li>
  <li><strong>Dòng 3 (<code>trust proxy = true</code>):</strong> User B đi qua bình thường, nhưng kẻ tấn công chỉ cần đổi <code>X-Forwarded-For: 192.0.2.1..6</code> là lọt trọn <strong><code>6/6</code></strong>.</li>
  <li><strong>Dòng 4 (<code>trust proxy = 2</code> không khoá máy gốc):</strong> Chạy ổn với traffic đi qua Cloudflare, <strong>nhưng</strong> kẻ tấn công đánh thẳng vào nginx bỏ qua Cloudflare kèm header giả vẫn lọt trọn <strong><code>6/6</code></strong>!</li>
  <li><strong>Dòng 5 (Bóc CIDR tin cậy từ phải sang trái + Khoá máy gốc giả lập):</strong> Thắng tuyệt đối mọi bài kiểm! User A nhận <code>3×200, 1×429</code>; User B nhận <code>200 OK</code>; đòn đánh thẳng vào nginx bị quất <strong><code>6×403</code> ngay tại tầng nginx giả lập</strong>; và ngay cả khi kẻ tấn công nhồi thêm <em>hai</em> IP giả đầu chuỗi <code>X-Forwarded-For</code> qua Cloudflare (<code>"192.0.2.6, 192.0.2.16, 198.51.100.200, 172.70.10.5"</code>), thuật toán bóc từ phải sang trái (bỏ qua <code>nginx + Cloudflare</code>) dừng chính xác tại IP thật <strong><code>198.51.100.200</code></strong> (<code>3×200 / 3×429</code>)!</li>
</ul>

<p>Trên hạ tầng <code>Cloudflare → nginx → Express</code> ngoài đời, có <strong>hai cách chia việc đều hợp lệ</strong>. Demo 2 Chế độ 5 đã kiểm chứng <strong>kiểu Chặng 2a</strong> (chính App bóc cả dải IP nginx lẫn Cloudflare khỏi <code>X-Forwarded-For</code>). Ngược lại, hai đoạn cấu hình minh hoạ <code>nginx.conf</code> + Express dưới đây đi theo <strong>kiểu Chặng 2b</strong> gọn hơn trên nhiều VPS thật (chỉ minh hoạ vì môi trường soạn không cài nginx hay Cloudflare thật): nginx tự xác thực dải IP Cloudflare qua <code>set_real_ip_from</code> + <code>real_ip_header CF-Connecting-IP</code>, từ đó <strong>đổi luôn <code>$remote_addr</code> thành IP thật của client</strong> trước khi chạy <code>limit_req</code>. Hệ quả là <code>$proxy_add_x_forwarded_for</code> tạo ra chuỗi <code>[giả, client, client]</code> (phần tử ngoài cùng bên phải chính là IP thật của client!), nên Express chỉ cần tin <strong>subnet Docker của nginx</strong> (<code>172.18.0.0/16</code>) là <code>req.ip</code> bóc qua nginx và dừng đúng IP thật:</p>

<pre><code class="language-text"><span class="tok-comment"># Cau hinh nginx.conf minh hoa (kieu Chang 2b — khong chay o day; can nginx &gt;= 1.25.1)</span>
<span class="tok-comment"># 1. Chi tin dai IP Cloudflare duoc quyen cung cap CF-Connecting-IP (dong bo tu dong tu tai lieu CF)</span>
set_real_ip_from 173.245.48.0/20;
set_real_ip_from 103.21.244.0/22;
<span class="tok-comment"># ... include day du file CIDR IPv4 + IPv6 chinh thuc cua Cloudflare ...</span>
real_ip_header CF-Connecting-IP;
<span class="tok-comment"># Luu y: $remote_addr luc nay da la IP THAT cua client (vd 203.0.113.51), KHONG con la IP PoP Cloudflare!</span>

<span class="tok-comment"># 2. Phong ve tho tai Gateway bang $binary_remote_addr da khoi phuc dung IP that</span>
limit_req_zone $binary_remote_addr zone=api_ip:20m rate=30r/s;
limit_conn_zone $binary_remote_addr zone=addr_conn:10m;

server {
    listen 443 ssl;
    http2 on;                            <span class="tok-comment"># nginx &gt;= 1.25.1 (thay cho &quot;listen 443 ssl http2;&quot; da deprecated)</span>
    client_max_body_size 1m;             <span class="tok-comment"># chan body qua kho (413) truoc khi vao Node.js</span>
    client_header_timeout 10s;           <span class="tok-comment"># chong Slowloris</span>
    client_body_timeout 10s;
    limit_conn addr_conn 40;             <span class="tok-comment"># gioi han so ket noi dong thoi moi IP that (Slowloris)</span>

    location /api/ {
        limit_req zone=api_ip burst=60 nodelay;
        limit_req_status 429;
        <span class="tok-comment"># Vi $remote_addr da la IP client, X-Forwarded-For thanh [gia?, client, client]</span>
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        <span class="tok-comment"># Tuy chon: X-Real-IP chi can neu upstream khac doc thang X-Real-IP thay vi req.ip cua Express</span>
        proxy_set_header X-Real-IP $remote_addr;
        proxy_pass http://express_backend:4000;
    }
}</code></pre>

<pre><code class="language-javascript"><span class="tok-comment">// Cau hinh Express minh hoa di kem nginx.conf kieu Chang 2b o tren (khong chay o day)</span>
<span class="tok-comment">// Vi nginx da xac thuc dai IP Cloudflare va noi IP that cua client vao cuoi XFF,</span>
<span class="tok-comment">// Express chi can tin subnet Docker cua nginx (kem khoa cong 80/443 VPS chi nhan Cloudflare):</span>
app.set(&#39;trust proxy&#39;, [&#39;loopback&#39;, &#39;linklocal&#39;, &#39;uniquelocal&#39;, &#39;172.18.0.0/16&#39;]);
<span class="tok-comment">// req.ip boc qua nginx (172.18.0.2) va lay ngay phan tu ngoai cung ben phai XFF = IP that cua client.</span>
<span class="tok-comment">// Tuyet doi khong dung app.set(&#39;trust proxy&#39;, true)!</span></code></pre>

<div class="pitfall co-tieu-de"><p><strong>Bẫy 2 — đọc thẳng <code>req.headers[&#39;cf-connecting-ip&#39;]</code> trong Express mà quên khoá cổng máy gốc VPS!</strong> Nhiều bài hướng dẫn trên mạng khuyên: <em>"Cứ đọc thẳng header <code>CF-Connecting-IP</code> trong Express là xong!"</em> Nếu VPS vẫn mở cổng <code>80/443</code> cho cả thế giới, đó là lỗ hổng toang hoác: bất kỳ ai cũng gõ được <code>curl -H "CF-Connecting-IP: 1.2.3.4" http://&lt;ip-vps&gt;</code> để giả mạo mọi IP! Muốn tin <code>CF-Connecting-IP</code> an toàn, bạn BẮT BUỘC kèm <strong>khoá máy gốc (origin lockdown)</strong> theo một trong ba cách: (a) tường lửa VPS (UFW/iptables/cloud security group) chỉ mở cổng <code>80/443</code> cho dải IP Cloudflare, (b) <strong>Authenticated Origin Pulls (mTLS)</strong> để nginx kiểm chứng chỉ client của Cloudflare, hoặc (c) <strong>Cloudflare Tunnel (<code>cloudflared</code>)</strong> để VPS không phải mở bất kỳ cổng web công khai nào.</p></div>

<div class="note-ct"><p><strong>Liên hệ thực tế (<code>cuongthai.com</code>):</strong> Hạ tầng thật của <code>cuongthai.com</code> chạy đúng chuỗi 2 chặng ta vừa mổ xẻ: <strong>Cloudflare (DNS + proxy) → nginx → Docker Compose</strong> (Next.js + Express + PostgreSQL + Redis) trên một VPS 6 GB RAM, trong đó tính năng chống spam câu hỏi AI đặt giới hạn theo phút, theo ngày và <strong>theo IP</strong> (đếm số câu hỏi của người dùng, không đếm vòng gọi tool). Trên đúng kiến trúc này, chỉ cần lệch một nhịp ở <code>trust proxy</code> hoặc <code>set_real_ip_from</code> là mọi người học cùng đi qua nginx/Cloudflare lập tức dính <strong>bài học 429 oan</strong>, hoặc bị kẻ xấu giả header vượt trần câu hỏi AI. Lưu ý thêm một ràng buộc khác của lớp biên Cloudflare trên <code>cuongthai.com</code>: Cloudflare sẽ cắt các request HTTP treo quá <code>~100–125 giây</code> (lỗi <code>524</code>), nên các tác vụ AI chạy lâu phải trả dạng stream hoặc chạy nền thay vì giữ nguyên một request chờ.</p></div>

<h3>3. Khi đã lấy ĐÚNG IP thật mà vẫn gây 429 oan: bẫy NAT dùng chung (Wi-Fi trường / 4G CGNAT) và IPv6 <code>/64</code></h3>

<p>Giả sử bạn đã làm hoàn hảo Demo 2: máy gốc khoá chặt, thuật toán bóc CIDR phải-sang-trái không tì vết, Express nhận được <strong>đúng 100% IP công khai thật</strong> của mọi request. Liệu người dùng vô tội có còn bị dính <code>429 Too Many Requests</code> oan không? <strong>CÓ — xảy ra hằng ngày ở Việt Nam!</strong></p>

<p><strong>Liên tưởng đời thường:</strong> Hãy nghĩ tới 500 sinh viên FPTU ở chung một ký túc xá dùng chung <strong>một số điện thoại tổng đài duy nhất</strong>. Hệ thống hiện số của bạn hoàn hảo — hiện đúng số tổng đài. Nhưng nếu 1 sinh viên gọi phá rồi bạn chặn luôn số tổng đài đó, 499 sinh viên vô tội còn lại lập tức mất liên lạc!</p>

<p>Hai thực tế mạng làm gãy mọi bộ giới hạn chỉ nhìn vào IP:</p>

<ol>
  <li><strong>NAT dùng chung IPv4 &amp; CGNAT (Carrier-Grade NAT — NAT cấp nhà mạng):</strong> Hàng trăm sinh viên ngồi chung Wi-Fi trường FPTU, cả văn phòng công ty outsourcing, hay hàng nghìn thuê bao 4G/5G Viettel/VNPT/MobiFone cùng đi ra Internet qua <strong>một địa chỉ IPv4 công khai duy nhất</strong>. Nếu bạn đặt trần IP chặt (vd <code>10 req/phút/IP</code>), chỉ cần 1 sinh viên chạy script cào dữ liệu — hoặc 15 sinh viên bấm nộp bài cùng phút chót — là cả trường ăn <code>429</code>!</li>
  <li><strong>Xoay địa chỉ IPv6 trong <code>/64</code> &amp; <code>/56</code>–<code>/60</code> (bài toán ngược lại!):</strong> Mỗi mạng LAN nhận một dải con <strong>IPv6 <code>/64</code></strong> gồm <code>2^64</code> (hơn 18 tỷ tỷ) địa chỉ, còn nhà mạng (ISP) thường cấp cho mỗi hộ thuê bao nguyên khối <strong><code>/56</code>–<code>/60</code></strong> qua DHCPv6 Prefix Delegation (modem có thể chia ra <strong><code>16–256</code> mạng con <code>/64</code></strong>). Nếu rate limiter khoá theo đủ 128 bit (<code>/128</code>), kẻ xấu chỉ cần viết 5 dòng code đổi sang IPv6 mới trong cùng mạng LAN <code>/64</code> ở mỗi request; và ngay cả khi đã khoá theo <code>/64</code>, kẻ tấn công vẫn có thể lách bằng cách nhảy qua lại giữa <code>16–256</code> xô <code>/64</code> nếu bạn không đặt thêm một <strong>xô thô theo <code>/56</code> hoặc <code>/48</code></strong> cho khách ẩn danh!</li>
</ol>

<p>Demo 3 (<code>chay/sysd-5-4-dat-dau/03-nat-dung-chung-va-khoa-nhieu-chieu.mjs</code>) chứng minh sống cả hai cái bẫy trên <strong>Redis 8.2.2 thật</strong> (cổng <code>18747</code>): Phần A mô phỏng <strong>1 kẻ cào dữ liệu + 25 sinh viên FPTU hợp lệ</strong> dùng chung 1 IPv4 trường (<code>203.0.113.99</code>); Phần B mô phỏng kẻ tấn công xoay <strong>20 địa chỉ IPv6</strong> trong cùng một mạng LAN <code>/64</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sysd-5-4-dat-dau/03-nat-dung-chung-va-khoa-nhieu-chieu.mjs (Chuan hoa IPv6 ve tien to /64)</span>
function normalizeIpv6To64(addr) {
  const [leftRaw, rightRaw] = addr.toLowerCase().split(&#39;::&#39;);
  const left = leftRaw ? leftRaw.split(&#39;:&#39;).filter(Boolean) : [];
  const right = rightRaw !== undefined ? rightRaw.split(&#39;:&#39;).filter(Boolean) : [];
  const missing = rightRaw !== undefined ? 8 - (left.length + right.length) : 0;
  const full = [...left, ...Array(Math.max(0, missing)).fill(&#39;0&#39;), ...right].map((g) =&gt; g.padStart(4, &#39;0&#39;));
  return &#96;&#36;{full.slice(0, 4).join(&#39;:&#39;)}::/64&#96;;
}</code></pre>

<div class="out">=== PHAN A: BAY NAT / WI-FI TRUONG DUNG CHUNG 1 IPv4 (203.0.113.99) TREN REDIS 8.2.2 ===
Kich ban: 1 ke cao du lieu ban 15 req + 25 sinh vien hop le (moi nguoi 1 req) cung ra tu 203.0.113.99

Chien luoc khoa                          | Ke cao (15 req)  | Sinh vien (25 nguoi) | Ty le SV bi 429 oan
--------------------------------------------------------------------------------------------------------
1. Chi khoa theo IP (10/IP)              | 10 qua / 5 chan  | 0 qua / 25 chan      | 100.0% (THAM HOA!)
2. Da chieu (Edge 100/IP + userId 5)     | 10 qua / 5 chan  | 25 qua / 0 chan      | 0.0% (AN TOAN)

=== PHAN B: BAY XOAY DIA CHI IPv6 (/128 vs CHUAN HOA /64, HAN MUC = 5) ===
Vi du chuan hoa: 2001:db8:abcd:1234::1 -&gt; 2001:0db8:abcd:1234::/64
- Khoa theo full /128 (20 IP trong cung mang LAN /64): 20 qua / 0 chan (LOT 100%!)
- Khoa theo tien to /64 (20 IP trong cung /64):        5 qua / 15 chan (CHAN CHUAN!)</div>

<p>Số đo từ một lần chạy thật trên máy soạn (macOS arm64, Node 26.8.1, Redis 8.2.2). Nhìn độ chênh lệch biết nói:</p>

<ul>
  <li><strong>Phần A (Wi-Fi trường / NAT dùng chung):</strong> Với cách chỉ khoá theo IP (<code>10/IP</code>), một kẻ cào dữ liệu đốt sạch 10 lượt khiến <strong><code>25/25 (100,0%)</code></strong> sinh viên vô tội ăn <code>429</code>! Khi chuyển sang <strong>khoá đa chiều</strong> — đặt trần an toàn IP rộng ở Biên/Gateway (<code>100/IP</code> đủ cản lũ nhưng không làm hại NAT bình thường) kết hợp tách đôi ở tầng App (xô <code>10/IP</code> chặt cho khách <em>chưa đăng nhập</em>, xô riêng <code>5/userId</code> cho người dùng <em>đã đăng nhập</em>) — kẻ cào dữ liệu vẫn bị ghìm ở <code>10/15</code> còn <strong>cả <code>25/25</code> sinh viên đi qua với <code>0,0%</code> 429 oan!</strong></li>
  <li><strong>Phần B (IPv6 <code>/128</code> vs. <code>/64</code> + xô thô <code>/56</code>/<code>/48</code>):</strong> Khoá theo <code>/128</code> để lọt sạch <code>20/20</code> địa chỉ xoay vòng (<code>0</code> bị chặn). Chuẩn hoá mọi địa chỉ IPv6 về tiền tố mạng LAN <code>/64</code> (<code>2001:0db8:abcd:1234::/64</code>) chặn đứng trò xoay IP trong cùng LAN: <strong><code>5</code> qua, <code>15</code> bị chặn</strong>! Vì mỗi hộ thuê bao thường có cả dải <code>/56</code>–<code>/60</code> (<code>16–256</code> mạng <code>/64</code>), hệ thống production ghép thêm một <strong>xô thô theo <code>/56</code> hoặc <code>/48</code></strong> cho khách ẩn danh để kẻ tấn công không thể nhảy qua lại giữa các dải con.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy 3 — dùng IP làm khoá chính cho API đã đăng nhập hoặc chỉ khoá IP trên <code>POST /auth/login</code>.</strong> Với mọi route đã đăng nhập, luôn lấy <code>userId</code> / <code>apiKey</code> / <code>tenantId</code> làm khoá chính, chỉ giữ IP làm lưới an toàn rộng ở Biên/Gateway. Riêng <code>POST /auth/login</code>, dùng <strong>khoá kép (dual key)</strong>: (1) xô chặt theo <code>(email_chuẩn_hoá, ip)</code> hoặc <code>email_chuẩn_hoá</code> (chặn dò mật khẩu vào một tài khoản từ nhiều IP mà không khoá oan cả trường đại học), cộng thêm (2) một xô IP rộng hơn (chặn dò rải mật khẩu qua 1.000 tài khoản khác nhau từ một IP).</p></div>

<h3>4. Ranh giới giữa Rate Limiter và chống DDoS — khi nào phải đẩy lên lớp bảo vệ chuyên dụng</h3>

<p>Một câu hỏi cực hay gặp khi đi phỏng vấn và trực sự cố: <em>"Em đã gắn GateGuard cả ở nginx lẫn Redis Lua rồi, vậy hệ thống có chống được tấn công DDoS không?"</em> Câu trả lời thẳng thắn là <strong>KHÔNG — đánh đồng rate limiter với chống DDoS là sai lầm kinh điển</strong>.</p>

<p><strong>Rate limiter</strong> là cảnh sát điều tiết giao thông: nó chia phần công bằng, bảo vệ CSDL/LLM khỏi người dùng ồn ào, và chặn các hành vi lạm dụng từ một hoặc vài nguồn (vài chục tới vài nghìn req/giây trên mỗi khoá). Còn <strong>tấn công DDoS (Distributed Denial of Service — từ chối dịch vụ phân tán)</strong> đánh sập tài nguyên vật lý hoặc giao thức <em>trước khi</em> bộ giới hạn trên VPS kịp chạy:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">L3/L4 Dung lượng</span><span class="lz-t">SYN / UDP / Khuếch đại DNS</span><span class="lz-d">Bơm hàng chục Gbps gói tin làm nghẽn cứng đường truyền 1 Gbps của VPS hoặc ISP. Gói tin chết từ ngoài mạng, nginx và Node.js còn chưa thấy HTTP. <strong>Chỉ chặn được bằng trung tâm lọc Anycast</strong> (kỹ thuật định tuyến nơi nhiều PoP toàn cầu cùng quảng bá chung một IP để gói tin tấn công bị kéo về trung tâm lọc gần nhất).</span></div>
  <div class="lz-step"><span class="lz-k">L4/L7 Kết nối chậm</span><span class="lz-t">Slowloris</span><span class="lz-d">Mở hàng nghìn kết nối TCP rồi nhỏ giọt từng byte header/body để ăn cạn khe xử lý mà không chạm trần RPS. <strong>Chặn bằng bộ đệm Biên, <code>limit_conn</code> ở Gateway và siết <code>client_header_timeout</code> / <code>client_body_timeout</code>.</strong></span></div>
  <div class="lz-step"><span class="lz-k">L7 Giao thức HTTP/2</span><span class="lz-t">HTTP/2 Rapid Reset (CVE-2023-44487)</span><span class="lz-d">Mở rồi huỷ hàng loạt stream (<code>HEADERS</code> → <code>RST_STREAM</code>) ngay trên <em>một</em> kết nối TCP — nên <strong><code>limit_conn</code> không chặn được</strong>! Công bố ngày 10/10/2023 (<code>blog.cloudflare.com</code> ghi nhận đỉnh hơn <code>201 triệu req/giây</code> từ ~20.000 máy). <strong>Chặn bằng lớp Biên hấp thụ, bản nginx/web server đã vá, và giới hạn số stream/request trên mỗi kết nối HTTP/2.</strong></span></div>
  <div class="lz-step"><span class="lz-k">L7 Botnet rải mỏng</span><span class="lz-t">100.000 IP × 1 req/giây/IP</span><span class="lz-d">Mỗi IP đều <em>dưới</em> hạn mức IP (1 req/s &lt; 10 req/s!), nhưng cộng lại đánh sập máy gốc ở mức 100.000 QPS! <strong>Chặn bằng WAF Biên, Bot Management, dấu vân tay TLS/JA3 và thử thách Turnstile.</strong></span></div>
  <div class="lz-step"><span class="lz-k">L7 Lạm dụng nghiệp vụ</span><span class="lz-t">Cào API, đốt tiền LLM, dò OTP</span><span class="lz-d">Các request HTTP hợp lệ hoặc có tài khoản nhưng gọi quá mức vào route đắt tiền. <strong>Đây mới là sân nhà của GateGuard: Gateway + App Redis Lua.</strong></span></div>
</div>

<p>Để học sâu toàn bộ phần chống tấn công — từ giải phẫu DDoS dung lượng/giao thức, mạng Anycast và trung tâm lọc (scrubbing), luật WAF tuỳ chỉnh trên Cloudflare, Bot Management tới cách khoá chặt IP gốc bằng Authenticated Origin Pulls và Cloudflare Tunnel — bạn sẽ học kỹ ở khoá <a href="/courses/ddos-protection">DDoS Protection &amp; Traffic Defense</a> (đang hoàn thiện nội dung; hiện tại bạn có thể đọc thêm bài đã có <a href="/courses/cloud-aws/learn?lessonSlug=aws-5-5-waf-ddos">AWS — 5.5 WAF, Shield và DDoS</a> cho hạ tầng AWS và <a href="/courses/nginx/learn?lessonSlug=nginx-7-3-limit-conn">Nginx — 7.3 limit_conn</a> cho lớp giới hạn kết nối).</p>

<h3>5. Nếu… thì sao? &amp; Góc kẻ xấu</h3>

<p>Kẻ xấu luôn tìm kẽ hở nơi các tầng chặn của bạn hiểu lệch nhau. Xem 4 kịch bản thực chiến hay gặp nhất:</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Đánh thẳng máy gốc bỏ qua Cloudflare (Direct-to-Origin Bypass)</div><div class="lz-nsub"><strong>Đòn đánh:</strong> Dù bạn bật đầy đủ Cloudflare WAF + Edge Rate Limiting, kẻ xấu tra lịch sử DNS, bản ghi mail SPF/MX hoặc một tên miền phụ quên bật mây cam (vd <code>dev.</code>, <code>ssh.</code>) để moi ra IP thật của VPS, rồi bắn thẳng vào cổng <code>443</code> kèm header giả <code>CF-Connecting-IP</code>. <strong>Cách phòng:</strong> Khoá tường lửa VPS cổng <code>80/443</code> chỉ nhận dải IP Cloudflare, hoặc dùng <strong>Authenticated Origin Pulls (mTLS)</strong> / <strong>Cloudflare Tunnel</strong> để mọi kết nối trực tiếp bị rớt ngay từ ngoài.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Chặn 429 oan Webhook thanh toán, Health-check hoặc Googlebot</div><div class="lz-nsub"><strong>Nếu… thì sao:</strong> Bạn áp một luật nginx <code>limit_req 10r/s</code> phủ toàn bộ <code>/api/</code>. Tới đợt mở bán, VNPay/MoMo/Stripe bắn 40 webhook xác nhận thanh toán mỗi giây từ vài IP cố định của cổng — Gateway trả <code>429</code> khiến đơn hàng đã trừ tiền vẫn kẹt ở trạng thái <code>pending</code>! Hoặc hệ thống giám sát / Kubernetes readiness probe bị 429 làm pod khởi động lại liên tục. <strong>Cách phòng:</strong> Tách riêng <code>/webhooks/*</code> và <code>/healthz</code> thành location/luật riêng có kiểm chữ ký mật mã + danh sách cho phép (hoặc trần burst cao), tuyệt đối không nhốt chung xô IP người dùng công khai.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Slowloris và "bom body" lọt qua bộ đếm RPS</div><div class="lz-nsub"><strong>Đòn đánh:</strong> Gửi đúng <code>1 request</code> mỗi 30 giây không bao giờ chạm hạn mức <code>100 req/phút</code> — nhưng kẻ xấu mở <code>5.000</code> kết nối song song rồi nhỏ giọt <code>1 byte/giây</code> (Slowloris) hoặc đẩy một JSON nặng <code>50 MB</code> làm tràn RAM Node.js. <strong>Cách phòng:</strong> Luôn ghép bộ đếm RPS với <code>limit_conn</code> ở Gateway (<a href="/courses/nginx/learn?lessonSlug=nginx-7-3-limit-conn">Nginx 7.3</a>), siết <code>client_header_timeout</code> / <code>client_body_timeout</code>, và giới hạn chặt <code>client_max_body_size</code> theo từng route (vd <code>64 KB</code> cho API JSON, còn file nặng đi đường presigned URL thẳng lên R2/S3).</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Xoay IPv6 <code>/64</code> &amp; <code>/56</code> và nhồi nhiều header <code>X-Forwarded-For</code> trùng tên</div><div class="lz-nsub"><strong>Đòn đánh:</strong> Ngoài việc xoay hàng triệu IPv6 <code>/128</code> trong cùng mạng LAN <code>/64</code> (Demo 3 Phần B) — hoặc nhảy qua lại giữa 16–256 mạng <code>/64</code> trong khối <code>/56</code>–<code>/60</code> của hộ thuê bao — kẻ xấu còn gửi <em>nhiều</em> dòng header <code>X-Forwarded-For</code> trong cùng một request để lợi dụng việc Gateway đọc dòng đầu còn App đọc dòng cuối. <strong>Cách phòng:</strong> Chuẩn hoá IPv6 về <code>/64</code> kèm thêm xô thô <code>/56</code>/<code>/48</code> cho khách ẩn danh, gộp/nối <code>X-Forwarded-For</code> đúng chuẩn RFC, và bóc dải proxy tin cậy chặt chẽ từ <strong>phải sang trái</strong> (không bao giờ lấy phần tử bên trái cùng!).</div></div></div>
</div>

<h3>6. Ở công ty làm thế nào</h3>

<p>Khi một đội backend hoặc SRE triển khai rate limiting đa tầng lên production, họ bám theo 5 thói quen vận hành thực chiến:</p>

<ol>
  <li><strong>Chốt Ma trận trách nhiệm từng tầng ngay trong Design Doc &amp; ADR:</strong> Cả đội thống nhất rõ <em>tầng nào gánh luật nào</em> để không xếp chồng luật mâu thuẫn nhau. Ví dụ cho <strong>LabFlow AI</strong>:
    <ul>
      <li><strong>Biên (Cloudflare):</strong> Bộ luật chống DDoS tự động + Bot Fight/Turnstile + trần IP thô chống bão (vd <code>300 req/10s/IP</code>) + khoá chặt máy gốc; <strong>fail-open</strong> khi bộ đếm trục trặc.</li>
      <li><strong>Gateway (nginx / API Gateway — sẽ học sâu ở <a href="/courses/api-gateway">API Gateway với Kong</a> và bài đã có <a href="/courses/cloud-aws/learn?lessonSlug=aws-8-2-api-gateway">AWS API Gateway 8.2</a>):</strong> Kết thúc TLS, khôi phục IP thật bằng <code>set_real_ip_from</code>, <code>client_max_body_size</code>, <code>limit_conn</code> + timeout chống Slowloris, giới hạn stream HTTP/2 trên bản đã vá, <code>limit_req</code> làm mượt burst theo IP thật (nhớ rằng <code>N</code> nút nginx ⇒ trần thực tế = <code>N × trần</code>, và <strong>fail-open</strong> nếu kho ngoài lỗi), và timeout theo route.</li>
      <li><strong>Ứng dụng (Express / Spring Boot + GateGuard Redis Lua):</strong> Hạn mức theo gói <code>userId</code>/<code>tenantId</code>, trọng số chi phí cho AI/xuất file, khoá kép đăng nhập/OTP, header <code>RateLimit</code> đầy đủ và cầu dao dự phòng fail-open/fail-closed phân hạng (<a href="/courses/system-design/learn?lessonSlug=sysd-5-3-phan-tan">Bài 5.3</a>).</li>
    </ul>
  </li>
  <li><strong>Chạy thử ngầm (Shadow / Dry-Run Mode) trước khi bật chặn thật:</strong> Giống cách blog kỹ thuật Stripe khuyến nghị triển khai dark launch, công ty luôn bật luật Biên/Gateway mới ở chế độ <strong>Chỉ ghi log (Log-Only / Simulate)</strong> trong 3–7 ngày đầu. Đội vận hành vẽ biểu đồ <em>"những IP và tài khoản nào SẼ bị 429 nếu bật?"</em> — phát hiện ngay mạng NAT công ty/trường học, webhook đối tác hoặc vòng lặp retry lỗi của app mobile trước khi người dùng thật bị chặn!</li>
  <li><strong>Ghi log có cấu trúc nhưng không lộ hạ tầng ra ngoài:</strong> Ghi rõ <code>blocked_by_layer</code> (<code>edge</code> / <code>gateway</code> / <code>app</code>), <code>rule_name</code>, <code>resolved_ip</code>, <code>xff_raw</code> và <code>user_id</code> vào hệ thống log tập trung để kỹ sư trực sự cố biết trong 10 giây đợt <code>429</code> xuất phát từ Cloudflare, nginx hay Express. Tuy nhiên, tránh trả header chi tiết hạ tầng (như <code>X-Blocked-By</code> trong demo học tập) ra public production — chỉ trả mã truy vết <code>X-Request-Id</code> để đối chiếu nội bộ.</li>
  <li><strong>Tự động hoá cập nhật dải IP proxy tin cậy (hoặc bỏ hẳn bằng Tunnel/mTLS):</strong> Xét <em>kịch bản sự cố vận hành minh hoạ</em>: Cloudflare cập nhật danh sách CIDR chính thức, còn đội ngũ từng chép tay dải cũ vào <code>nginx.conf</code> hai năm trước rồi bỏ quên — kết quả là IP thật lập tức bị bóc lệch khi lưu lượng đổ từ PoP mới. Hãy đồng bộ tự động bằng CI/cron hoặc dùng Cloudflare Tunnel / Authenticated Origin Pulls.</li>
  <li><strong>Kỷ luật IP thật tương tự ở Spring Boot / Java:</strong> Khi đi OJT làm backend Spring Boot sau nginx hoặc AWS ALB, bạn cũng tuyệt đối không tin bừa <code>X-Forwarded-For</code> — phải khai báo rõ dải CIDR proxy nội bộ cho Tomcat (đoạn YAML dưới đây chỉ để minh hoạ vì không có dự án Spring Boot chạy trong làn; quy tắc khớp y hệt thuật toán bóc CIDR phải-sang-trái ở Demo 2):</li>
</ol>

<pre><code class="language-yaml"><span class="tok-comment"># Cau hinh Spring Boot application.yml minh hoa sau nginx/ALB (khong chay o day)</span>
server:
  forward-headers-strategy: native
  tomcat:
    remoteip:
      <span class="tok-comment"># Chi tin dung dai CIDR proxy/Docker/VPC cua minh — tuyet doi khong dien ".*"!</span>
      internal-proxies: 172&#92;.18&#92;.0&#92;.&#92;d+|10&#92;.0&#92;.&#92;d+&#92;.&#92;d+|127&#92;.0&#92;.0&#92;.1
      remote-ip-header: X-Forwarded-For
      protocol-header: X-Forwarded-Proto</code></pre>

<h3>7. Phỏng vấn viên sẽ hỏi</h3>

<ol>
  <li><strong>Intern / Fresher:</strong> <em>"Sao không đặt hết rate limit trong middleware Express + Redis cho gọn một chỗ, dễ bảo trì?"</em>
    <br><strong>Câu trả lời mẫu:</strong> Nếu để hết ở Express, khi có bão lưu lượng thì mọi request bị từ chối vẫn ăn băng thông vào VPS, CPU nginx, event loop Node.js và 1 vòng Redis (ở <em>mô hình ước lượng minh hoạ</em> 20.000 QPS trên VPS 4 vCPU — với giả định <code>1,5 ms</code> CPU/req, con số mô hình cần tự đo lại bằng <code>autocannon</code>/<code>wrk</code> trên máy thật vì chờ Redis chủ yếu là I/O — chặn ở App cho ra <code>32,39</code> core / <code>810%</code> quá tải cùng <code>20.500 ops/s</code> Redis, trong khi chặn ở Biên giảm xuống <code>0,79</code> core mô hình). Cần phân tầng: Biên/Gateway (fail-open) chặn bão IP, bot và body quá khổ; App + Redis chặn theo user, gói cước và chi phí nghiệp vụ.
    <br><strong>Câu hỏi đào sâu "vì sao":</strong> <em>"Vậy sao không đẩy hết 100% luật lên Cloudflare Edge rồi xoá luôn bộ giới hạn trong Express?"</em> → Vì lớp Biên không biết gói Free/Pro trong CSDL, không tính được trọng số token AI hay trạng thái nghiệp vụ chi tiết (nếu Biên phải gọi về origin tra CSDL mỗi request thì mất hết lợi thế độ trễ).
    <br><strong>Lỗi hay gặp:</strong> Trả lời cực đoan "dùng Cloudflare cho tất cả" hoặc "dùng Redis cho tất cả" mà không nêu đánh đổi giữa <em>chi phí từ chối</em> và <em>ngữ cảnh nghiệp vụ</em>.
  </li>
  <li><strong>1–2 năm (Backend):</strong> <em>"Hệ thống chạy <code>Cloudflare → nginx → Express</code>. Đội em làm đúng tài liệu Express đặt <code>app.set(&#39;trust proxy&#39;, 1)</code> mà tự nhiên nhiều người dùng không liên quan cứ dính 429 cùng lúc. Vì sao?"</em>
    <br><strong>Câu trả lời mẫu:</strong> Chuỗi có <em>hai</em> chặng proxy (Cloudflare + nginx), nên <code>trust proxy = 1</code> chỉ bóc qua nginx rồi lấy nhầm <strong>IP của PoP Cloudflare</strong>! Toàn bộ người dùng đi qua cùng PoP đó bị gom vào đúng một xô hạn mức nên dính 429 oan hàng loạt. Cách sửa chuẩn: cấu hình <code>set_real_ip_from</code> + <code>real_ip_header CF-Connecting-IP</code> ở nginx, khoá chặt cổng <code>80/443</code> VPS không cho đánh trực tiếp bỏ qua Cloudflare, và ở Express chỉ tin dải CIDR proxy của mình.
    <br><strong>Câu hỏi đào sâu "vì sao":</strong> <em>"Nếu chỉ đổi thành <code>trust proxy = 2</code> mà không khoá tường lửa VPS thì sao?"</em> → Kẻ tấn công tìm ra IP gốc VPS, đánh thẳng vào nginx bỏ qua Cloudflare kèm header <code>X-Forwarded-For</code> giả, và <code>trust proxy = 2</code> sẽ bóc thẳng vào IP giả đó!
    <br><strong>Lỗi hay gặp:</strong> Đề xuất <code>app.set(&#39;trust proxy&#39;, true)</code> — biến toàn bộ hệ thống thành tin IP đầu chuỗi do client tự bịa.
  </li>
  <li><strong>2–3 năm (Mid-level):</strong> <em>"Đã bóc đúng IP thật rồi nhưng sinh viên trên Wi-Fi trường vẫn bị 429 oan mùa thi — đồng thời một bot dùng IPv6 vẫn vượt qua IP limit của ta. Bạn sửa cả hai thế nào?"</em>
    <br><strong>Câu trả lời mẫu:</strong> Wi-Fi trường, văn phòng và 4G CGNAT gom hàng trăm người sau 1 IPv4 công khai, nên chặn chặt chỉ theo IP sẽ gây 429 oan hàng loạt. Cần nới trần IP ở Biên/Gateway thành lưới an toàn thô, còn ở App thì khoá chính theo <code>userId</code>/<code>apiKey</code> cho route đã đăng nhập (và khoá kép <code>email + IP</code> cho login). Với IPv6, tuyệt đối không khoá theo <code>/128</code> mà chuẩn hoá về tiền tố mạng LAN <code>/64</code> để kẻ xấu xoay địa chỉ trong cùng LAN vẫn rơi vào một xô, đồng thời ghép thêm một xô thô theo <code>/56</code> hoặc <code>/48</code> cho khách ẩn danh vì ISP thường cấp khối <code>/56</code>–<code>/60</code> (16–256 mạng <code>/64</code>) cho mỗi nhà thuê bao.
    <br><strong>Câu hỏi đào sâu "vì sao":</strong> <em>"Nhỡ cả trường đại học cũng dùng chung một dải IPv6 <code>/64</code> thì sao?"</em> → Đó chính là lý do giới hạn theo <code>/64</code> chỉ đóng vai trò lưới chắn thô cho khách ẩn danh ở Biên, còn người dùng đã đăng nhập vẫn được bảo vệ bằng xô riêng theo tài khoản.
    <br><strong>Lỗi hay gặp:</strong> Tiếp tục siết trần IP thấp hơn nữa để chống bot, khiến người dùng sau CGNAT bị chặn oan nặng hơn.
  </li>
  <li><strong>3+ năm (Senior / System Design):</strong> <em>"Một mạng botnet 100.000 IP dân cư bắn vào <code>GET /search</code> với tốc độ 1 req/giây/IP. Hạn mức IP của bạn là 10 req/giây nên mọi IP đều hợp lệ — nhưng CSDL chết cứng ở 100.000 QPS. Chỗ nào đã thiếu?"</em>
    <br><strong>Câu trả lời mẫu:</strong> Rate limit theo từng IP không thể chặn botnet L7 rải mỏng khi mỗi IP đều đứng dưới ngưỡng. Ta cần thêm <strong>hai tuyến phòng vệ</strong>: (1) <strong>Chống DDoS &amp; Bot Management ở Biên</strong> (phát hiện bất thường dấu vân tay TLS/HTTP, cụm ASN hoặc lưu lượng tăng đột biến toàn cục để bật thử thách JS/Turnstile trước khi tới máy gốc), cộng với (2) <strong>Cache + Load Shedding toàn cục (xả tải có chọn lọc)</strong> ở Gateway/CDN để phục vụ truy vấn nóng từ cache và từ chối bớt lưu lượng ưu tiên thấp/ẩn danh khi độ đồng thời ở máy gốc chạm ngưỡng an toàn.
    <br><strong>Câu hỏi đào sâu "vì sao":</strong> <em>"Làm sao siết luật Biên mà không vô tình chặn nhầm Googlebot hay webhook thanh toán Stripe/VNPay?"</em> → Bật Shadow/Log mode trước, xác thực bot chuẩn qua danh sách verified bots / reverse DNS, và tách webhook đối tác sang route riêng kiểm chữ ký mật mã + chính sách hạn mức riêng.
    <br><strong>Lỗi hay gặp:</strong> Đề xuất đổi sang thuật toán sliding window chính xác hơn trong Redis khi nút thắt thực sự là tổng lưu lượng L7 phân tán phải chặn từ Biên.
  </li>
</ol>

<h3>8. Chạy thử từng bước trên máy của bạn</h3>

<p>Cả 3 chương trình nằm trong <code>chay/sysd-5-4-dat-dau/</code>, chạy được trên macOS, Linux và Windows với <strong>Node 22+</strong> (đã kiểm trên Node 26.8.1) và <code>redis-server</code> có sẵn trên <code>PATH</code> (Redis 8.2.2 trên máy soạn). Mỗi script tự bật các máy chủ tạm cục bộ trên dải cổng <code>18740–18747</code> (chỉ <code>127.0.0.1</code>) và tự tắt sạch trong khối <code>finally</code>:</p>

<pre><code class="language-bash"><span class="tok-comment"># 1. Uoc luong bao 20.000 QPS + chuoi 3 tang HTTP chay that + Redis 8.2.2</span>
node chay/sysd-5-4-dat-dau/01-uoc-luong-va-phan-tang-chan.mjs

<span class="tok-comment"># 2. Chuoi 2 chang proxy that (Cloudflare -&gt; nginx -&gt; App): 5 che do trust proxy + bypass origin</span>
node chay/sysd-5-4-dat-dau/02-chuoi-proxy-ip-that-va-bypass.mjs

<span class="tok-comment"># 3. Bay Wi-Fi truong/NAT dung chung (25 SV + 1 ke cao) + IPv6 /128 vs /64 tren Redis 8.2.2</span>
node chay/sysd-5-4-dat-dau/03-nat-dung-chung-va-khoa-nhieu-chieu.mjs</code></pre>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
  <ol>
    <li><strong>Tìm điểm gãy của nginx trên VPS:</strong> Chạy lại Demo 1 với cơn bão gấp 4 lần và trần Biên chặt hơn: <code>ATTACK_QPS=80000 EDGE_LIMIT=4 node chay/sysd-5-4-dat-dau/01-uoc-luong-va-phan-tang-chan.mjs</code> (PowerShell: <code>$env:ATTACK_QPS=80000; $env:EDGE_LIMIT=4; node ...</code>). Nhìn cột cuối cùng <code>Ket luan</code> ở Phần A (script in tiếng Việt không dấu để cột chữ cố định không bị lệch trên terminal): dòng <code>2. Chan tai Gateway (nginx VPS)</code> đổi nhãn từ <code>Chiu duoc (ngon NIC/CPU)</code> sang <strong><code>Qua tai CPU!</code></strong> (<code>7,19</code> core mô hình &gt; <code>4 vCPU</code>), còn dòng <code>3. Chan tai App (Node + Redis)</code> nhảy lên nhãn <strong><code>SAP VPS (3180% CPU!)</code></strong> (<code>127,19</code> core mô hình). Ở Phần B, tỷ lệ lọc tại Biên+Gateway tăng từ <code>51,6%</code> (<code>16/31</code>) lên <code>61,3%</code> (<code>19/31</code>) — chú ý rằng vì Biên áp trần IP thô cho mọi request (không miễn trừ cho header <code>x-api-key</code> chưa xác thực), hạ <code>EDGE_LIMIT</code> xuống <code>4</code> còn cắt luôn cả lượt thứ 5 của user Pro ở kịch bản E ngay tại Biên!</li>
    <li><strong>Thử đổi hạn mức IP trên chuỗi 2 chặng proxy:</strong> Chạy <code>IP_LIMIT=5 node chay/sysd-5-4-dat-dau/02-chuoi-proxy-ip-that-va-bypass.mjs</code>. Kiểm tra xem vì sao Dòng 2 (<code>trust proxy = 1</code>) vẫn làm User B dính 429 oan khi User A bắn đủ 5+ lượt, và viết 2 câu giải thích vì sao thuật toán bóc phải-sang-trái ở Dòng 5 miễn nhiễm dù kẻ xấu nhồi bao nhiêu IP giả ở đầu chuỗi.</li>
    <li><strong>Tăng quy mô giảng đường &amp; trần IPv6:</strong> Chạy <code>STUDENTS=50 IP_ONLY_LIMIT=5 IPV6_LIMIT=3 node chay/sysd-5-4-dat-dau/03-nat-dung-chung-va-khoa-nhieu-chieu.mjs</code>. Kiểm chứng rằng khoá chỉ theo IP vẫn gây <code>100,0%</code> 429 oan trên cả <code>50</code> sinh viên trong khi khoá đa chiều giữ <code>0,0%</code>, và chuẩn hoá IPv6 <code>/64</code> ghìm 20 địa chỉ xoay vòng lại ở đúng <code>3 qua / 17 chan</code>.</li>
    <li><strong>Lập Bảng phân tầng chặn cho đề tài xuyên suốt của bạn:</strong> Kẻ một bảng 3 dòng (Biên / Gateway / Ứng dụng) cho 3 route thật của dự án (vd <code>GET /labs</code>, <code>POST /auth/login</code>, <code>POST /ai/chat</code>) ghi rõ khoá giới hạn, tầng phụ trách và cách khoá máy gốc — bạn sẽ dùng thẳng bảng này ở <a href="/courses/system-design/learn?lessonSlug=sysd-5-5-lab">Lab 5 + Mốc dự án 5</a>.</li>
  </ol>
  <p><strong>Đạt khi:</strong> Cả 3 script chạy thoát sạch mã <code>0</code>, bạn tái lập được ngưỡng quá tải <code>7,19</code> core của nginx ở <code>80.000 QPS</code>, kết quả chặn <code>6x403</code> khi đánh bypass máy gốc ở Demo 2, tỷ lệ <code>0,0%</code> sinh viên bị 429 oan ở Demo 3, và có bảng phân tầng 3 lớp cho dự án riêng.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Defense-in-Depth (Phòng thủ nhiều lớp)</span><span class="v">Đặt các chốt lọc thô, rẻ ở Biên/Gateway và các hạn mức giàu ngữ cảnh ở Ứng dụng để không tầng nào bị đánh gục đơn độc.</span></div>
  <div class="kv"><span class="k">Edge / PoP (Biên mạng / Điểm hiện diện)</span><span class="v">Các cụm máy chủ toàn cầu đứng trước VPS máy gốc (như Cloudflare), hấp thụ bão lưu lượng, bot xấu và xung IP thô trước khi gói tin chạm card mạng VPS.</span></div>
  <div class="kv"><span class="k">Origin Lockdown (Khoá máy gốc)</span><span class="v">Khoá cổng 80/443 của VPS bằng tường lửa theo dải IP Cloudflare, mTLS (Authenticated Origin Pulls) hoặc Cloudflare Tunnel để chặn đòn đánh trực tiếp bỏ qua Biên.</span></div>
  <div class="kv"><span class="k">Right-to-Left Trusted-CIDR Peeling (Bóc CIDR tin cậy phải-sang-trái)</span><span class="v">Duyệt chuỗi <code>X-Forwarded-For</code> ngược từ đầu socket về trái, chỉ bỏ qua các subnet proxy của chính mình để lấy đúng IP thật mà không tin header client bịa.</span></div>
  <div class="kv"><span class="k">CF-Connecting-IP (Header IP gốc của Cloudflare)</span><span class="v">Header do Cloudflare gắn chứa IP client mà nó thấy; CHỈ an toàn để tin khi máy gốc được khoá chặt chỉ nhận traffic từ Cloudflare.</span></div>
  <div class="kv"><span class="k">CGNAT (NAT cấp nhà mạng)</span><span class="v">Kỹ thuật nhà mạng gom hàng trăm/hàng nghìn thiết bị di động hoặc Wi-Fi trường chung một IPv4 công khai — nguyên nhân chính gây 429 oan nếu chỉ khoá theo IP.</span></div>
  <div class="kv"><span class="k">IPv6 Prefix Canonicalization (Chuẩn hoá tiền tố IPv6 /64 và /56)</span><span class="v">Che phần bit host phía sau của địa chỉ IPv6 về tiền tố mạng LAN <code>/64</code> (chặn xoay <code>/128</code>), kết hợp thêm xô thô <code>/56</code>/<code>/48</code> cho khách ẩn danh (chặn nhảy qua 16–256 mạng <code>/64</code> trong khối thuê bao ISP cấp).</span></div>
  <div class="kv"><span class="k">Shadow / Dry-Run Mode (Chế độ chạy ngầm chỉ ghi log)</span><span class="v">Bật luật chặn mới ở mức chỉ ghi log vài ngày trước khi chặn thật để kiểm tra xem có chặn nhầm NAT, webhook đối tác hay crawler hợp lệ không.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li><strong>Phân tầng theo chi phí vs. ngữ cảnh (và fail-open/closed):</strong> Biên chặn bão lưu lượng, HTTP/2 Rapid Reset và bot ở mức <code>0</code> CPU VPS; Gateway (nginx/Envoy) chặn body quá khổ (<code>413</code>), kết nối Slowloris (<code>limit_conn</code> + timeout) và xung IP từng nút (<code>N</code> nút = <code>N × trần</code>) — cả hai đều fail-open; Ứng dụng + Redis Lua áp hạn mức theo tài khoản, gói cước và trọng số nghiệp vụ theo chính sách fail-open/fail-closed phân hạng của Bài 5.3.</li>
  <li><strong>Cái bẫy 2 chặng (<code>Cloudflare → nginx → App</code>):</strong> Đặt <code>trust proxy = 1</code> (khi nginx chưa viết lại <code>$remote_addr</code>) lấy nhầm IP của PoP Cloudflare làm người dùng vô tội dùng chung xô và dính <code>429</code> oan; còn đặt <code>trust proxy = true</code> cho phép giả mạo <code>X-Forwarded-For</code> thoải mái.</li>
  <li><strong>Không bao giờ tin header proxy khi chưa khoá máy gốc:</strong> Ngay cả <code>trust proxy = 2</code> hay đọc <code>CF-Connecting-IP</code> vẫn bị vượt 100% nếu kẻ xấu đánh thẳng IP gốc VPS; bắt buộc ghép xử lý CIDR tin cậy với tường lửa / mTLS / Cloudflare Tunnel.</li>
  <li><strong>Biết đúng IP thật vẫn chưa đủ trước NAT &amp; IPv6:</strong> Giữ trần IP rộng ở Biên/Gateway + khoá chính bằng <code>userId</code>/<code>apiKey</code> ở App (và khoá kép <code>email + IP</code> cho login) để không khoá oan Wi-Fi trường/4G CGNAT, đồng thời chuẩn hoá IPv6 về <code>/64</code> kèm xô thô <code>/56</code>/<code>/48</code> cho khách ẩn danh (vì nhà thuê bao thường có khối <code>/56</code>–<code>/60</code>).</li>
  <li><strong>Rate limiter KHÔNG thay thế chống DDoS:</strong> Bão L3/L4 và botnet 100.000 IP rải mỏng đánh gục VPS trước khi bộ đếm app kịp chạy — phần đó thuộc Biên Anycast, WAF và Bot Management (sẽ học kỹ ở khoá <a href="/courses/ddos-protection">DDoS Protection</a>).</li>
  <li><strong>Bảo vệ lưu lượng sống còn &amp; bật an toàn:</strong> Tách riêng webhook thanh toán và health-check khỏi xô IP công khai, chạy ngầm (Shadow Mode) kèm log <code>blocked_by_layer</code> trước khi bật chặn thật.</li>
</ul>

<a class="link-card" href="https://stripe.com/blog/rate-limiters" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Stripe Engineering — Scaling your API with rate limiters</span><span class="lc-sub">Phân tích thực chiến về phân tầng rate limiter với load shedder, bảo vệ traffic quan trọng và dark launch luật mới.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/table-of-contents/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book — Handling Overload &amp; Frontend Load Balancing</span><span class="lc-sub">Cách Google tách lớp xả tải ở frontend/biên khỏi hạn mức theo khách hàng ở backend để chặn sập dây chuyền.</span></span>
</a>
<a class="link-card" href="https://aws.amazon.com/builders-library/" target="_blank" rel="noopener">
  <span class="lc-ico">🏛</span>
  <span class="lc-body"><span class="lc-title">AWS Builders&#39; Library — Using Load Shedding to Avoid Overload</span><span class="lc-sub">Hướng dẫn thực hành xả tải sớm tại biên và ưu tiên request quan trọng khi hệ thống chịu áp lực lớn.</span></span>
</a>
<a class="link-card" href="https://redis.io/docs/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Redis</span><span class="lc-sub">Tài liệu tham khảo cho bộ đếm phân tán tầng ứng dụng, Lua script và giới hạn bộ nhớ vận hành Tầng 3.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">🟢</span>
  <span class="lc-body"><span class="lc-title">Tài liệu API chính thức Node.js (node:http)</span><span class="lc-sub">Tài liệu về socket HTTP, <code>remoteAddress</code> và header request dùng để dựng và kiểm toán chuỗi proxy an toàn.</span></span>
</a>
</div>
`,
    },
    {
      title: "5.5 — 🧪 Lab 5: Distributed Rate Limiter Audit (PulseAPI) & 🛠 Milestone 5|||5.5 — 🧪 Lab 5: Kiểm toán Rate Limiter Phân tán (PulseAPI) & 🛠 Mốc dự án 5",
      slug: "sysd-5-5-lab",
      type: "EXERCISE",
      isFreePreview: true,
      description: "Tổng hợp trọn vẹn Chương 5 qua bài lab kiểm toán hệ rate limiter phân tán PulseAPI chạy thật trên Redis 8.2.2, HTTP và TCP (MEMORY USAGE skiplist vs GCRA, 5 thuật toán, Cost-Weighted GCRA Lua, EVALSHA/FCALL, đồng hồ TIME + kẹp NTP, đa nút Local+Sync vs Leasing, 3 Redis đa vùng CRDT, Circuit Breaker chống TCP blackhole + Bounded LRU, phân tầng Edge/Gateway/App, chuỗi 2 proxy Trusted CIDR, NAT Wi-Fi & IPv6 /64) cùng Mốc dự án 5.",
      content: `
${G05_5}
<div class="ml-en">
<span class="eyebrow">Chapter 5 · Lesson 5.5 · Chapter 5 Lab &amp; Project Milestone 5</span>
<h2>Lab 5 &amp; Milestone 5: Auditing a distributed rate limiter end to end — from GCRA Lua and 3-region CRDTs to 2-proxy origin locks</h2>
<p class="lead">Rescue <strong>PulseAPI (<code>api.pulsecheck.vn</code>)</strong> — an online code-judging and AI debugging-hint platform serving 30 universities across 3 regions — by fixing four stacked Chapter 5 production blind spots with real runnable Node.js, Redis 8.2.2, HTTP, and TCP blackhole measurements, then ship <strong>Project Milestone 5</strong> in your own portfolio repository.</p>

<div class="callout ok"><p>↪ Covered earlier in <a href="/courses/api-design/learn?lessonSlug=api-5-3-rate-limit">API Design 5.3</a>, <a href="/courses/api-design/learn?lessonSlug=api-12-5-chia-se">API Design 12.4</a>, <a href="/courses/api-design/learn?lessonSlug=api-8-4-suy-giam">API Design 8.6</a>, <a href="/courses/redis/learn?lessonSlug=rd-3-5-gioi-han-tan-suat">Redis 3.5</a>, <a href="/courses/redis/learn?lessonSlug=rd-7-3-lua">Redis 7.3</a>, <a href="/courses/nginx/learn?lessonSlug=nginx-7-1-limit-req">Nginx 7.1</a>, and <a href="/courses/networking-for-developers/learn?lessonSlug=netdev-7-5-proxy-header">Networking 7.5</a>: basic token-bucket middleware, single-hop proxy headers, introductory Lua syntax, nginx <code>limit_req</code> modes, and graceful degradation fundamentals — we do not repeat those here.</p></div>

<div class="callout ok"><p><strong>Chapter 5 synthesis map:</strong> This lab pulls together all four production-scale design pillars from <a href="/courses/system-design/learn?lessonSlug=sysd-5-1-thuat-toan">Lesson 5.1 (Algorithms compared with numbers &amp; Cost-Weighted GCRA)</a>, <a href="/courses/system-design/learn?lessonSlug=sysd-5-2-redis-lua">Lesson 5.2 (Atomic Redis Lua, EVALSHA/FCALL &amp; clock skew/NTP clamp)</a>, <a href="/courses/system-design/learn?lessonSlug=sysd-5-3-phan-tan">Lesson 5.3 (Multi-node Local+Sync vs Quota Leasing, 3-region CRDTs &amp; Fail-open/closed Circuit Breaker)</a>, and <a href="/courses/system-design/learn?lessonSlug=sysd-5-4-dat-dau">Lesson 5.4 (Edge vs Gateway vs App enforcement, 2-proxy real IP &amp; NAT/IPv6 /64)</a> into one runnable end-to-end audit suite.</p></div>

<h3>1. Real-world scenario &amp; Lab 5 brief: Rescuing PulseAPI's four rate-limiter blind spots before exam day</h3>
<p>You are the architecture reviewer for <strong>PulseAPI (<code>api.pulsecheck.vn</code>)</strong> — a brand-new sample platform (separate from the 5 capstone topics, separate from Labs 0–4, and separate from GateGuard in Lessons 5.1–5.4) targeting <strong>20,000,000 active keys</strong> and <strong>80,000 peak QPS</strong> across <strong>12 app nodes</strong> and <strong>3 regions (<code>SG</code>, <code>US</code>, <code>EU</code>)</strong>, serving four distinct endpoint tiers: public reads (<code>GET /v1/problems</code>, cost <code>1</code>), code execution (<code>POST /v1/judge/run</code>, cost <code>3</code>), expensive AI hints (<code>POST /v1/ai/hint</code>, cost <code>5</code>), and credit redemption (<code>POST /v1/billing/redeem</code>, strict security). An intern built a prototype that works cleanly on one laptop, but your pre-exam audit uncovers <strong>four classic Chapter 5 failures</strong> — each mapped to a short real-world analogy so you can picture the mechanics right away:</p>

<ul>
  <li><strong>Gate 1 — Algorithm, Memory Cliff &amp; Cost-Weighted GCRA (5.1):</strong> <em>Analogy:</em> Storing every visitor's paper ticket stub in a binder (<code>Sliding Log</code>) explodes shelf space at 150 stubs per guest, whereas stamping one reusable wristband (<code>GCRA TAT</code>) uses constant space and punches 1, 3, or 5 holes depending on whether you visit the lobby, lab, or VIP AI desk. <em>Prototype bug:</em> Uses <strong>Fixed Window</strong> on public routes (allowing <code>2.00×</code> boundary bursts right across minute edges), plans to migrate to <strong>Sliding Log ZSET</strong> at <code>limit = 150</code> (crossing Redis's default <code>128</code>-entry <code>listpack</code> threshold into <code>skiplist</code>, pushing worst-case cluster RAM for 20M full keys into hundreds of GiB!), charges a flat <code>cost = 1</code> on both <code>GET /v1/problems</code> and <code>POST /v1/ai/hint</code>, and sends <code>Retry-After</code> in milliseconds instead of whole seconds (violating RFC 9110).</li>
  <li><strong>Gate 2 — Atomic Redis Lua, Bandwidth &amp; Clock Safety (5.2):</strong> <em>Analogy:</em> Like an exam proctor using one atomic stamp clock (<code>Redis Lua + TIME</code>) so two clerks never issue the same last seat twice — and if the wall clock ever jumps backward, the proctor immediately resets the stamp instead of locking students out for 91 seconds. <em>Prototype bug:</em> Runs non-atomic <code>GET → SET</code> from Node.js (leaking <code>5×</code> over the limit under 50 concurrent connections), splits <code>INCR</code> and <code>EXPIRE</code> (leaving permanent orphan keys with <code>PTTL = -1</code> on mid-flight crashes), sends raw <code>EVAL</code> scripts on every request at <code>80,000 QPS</code>, and trusts each app server's local <code>Date.now()</code> with no NTP rollback clamp.</li>
  <li><strong>Gate 3 — Multi-Node, 3-Region CRDT &amp; Failure Modes (5.3):</strong> <em>Analogy:</em> Like three regional airport terminals (<code>SG</code>, <code>US</code>, <code>EU</code>) keeping local passenger tallies synced periodically (<code>Local+Sync / G-Counter CRDT</code>) instead of phoning Singapore on every traveler — and flipping a circuit breaker the instant the central hotline goes silent (<code>TCP blackhole</code>) so waiting lines never jam the terminal. <em>Prototype bug:</em> Splits global quotas rigidly into <code>LIMIT / 3</code> per region (falsely blocking <code>66.7%</code> of traffic when one region carries the exam spike), uses a naive <code>200 ms</code> fail-open timeout with zero Circuit Breaker (so a silent Redis TCP blackhole stalls every request by <strong>Little's Law</strong> — <code>L = λ × W</code>, meaning in-flight requests equal arrival rate times wait time, covered in <a href="/courses/system-design/learn?lessonSlug=sysd-1-2-nut-that">Lesson 1.2</a>), applies the same fallback policy to public reads, costly AI calls, and billing redemption, and stores local fallback counters in an unbounded <code>new Map()</code> (risking OOM <code>Exited 137</code> on a 6 GB VPS).</li>
  <li><strong>Gate 4 — 3-Layer Enforcement, 2-Proxy IP Chain &amp; NAT/IPv6 (5.4):</strong> <em>Analogy:</em> Like layered airport security where the outer highway checkpoint (<strong>Edge / Cloudflare</strong>) turns away rogue vans before they clog the driveway, the terminal baggage scanner (<strong>Gateway / nginx</strong>) rejects oversized suitcases (<code>413</code>), and the check-in desk (<strong>App</strong>) checks each passenger's real passport (<code>userId</code> + unforgeable IP) instead of banning an entire tour bus (campus NAT Wi-Fi). <em>Prototype bug:</em> Lets a <code>25,000 QPS</code> bot flood (modeled at an assumed <code>1.2 KB/request</code> → <code>245.8 Mbps</code> into the VPS; if all 25k QPS carried <code>8 KB</code> payloads, ingress alone would hit <code>~1.6 Gbps</code>) plus separate <code>8 KB</code> oversized-body probes reach Express + Redis (burning <code>1,011%</code> CPU on a 4-vCPU VPS), configures <code>trust proxy = 1</code> behind a 2-hop chain <code>Cloudflare → nginx → Express</code> (collapsing all students onto Cloudflare's IP and causing cascading <code>429</code> errors), leaves the origin nginx port open to direct bypass, and uses IP-only limits (blocking <code>100%</code> of students behind campus NAT Wi-Fi while letting an attacker rotate IPv6 <code>/128</code> addresses freely).</li>
</ul>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Gate 1 · 5.1</span><span class="lz-t">Algorithms &amp; GCRA</span><span class="lz-d">Measure real Redis <code>MEMORY USAGE</code> (<code>int</code> vs <code>skiplist</code>), race 5 algorithms across 3 traffic shapes, and run Cost-Weighted GCRA with RFC 9110 <code>Retry-After</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Gate 2 · 5.2</span><span class="lz-t">Lua, FCALL &amp; Clock</span><span class="lz-d">Measure 50-conn race + <code>PTTL=-1</code> self-heal, compare <code>EVAL</code> vs <code>EVALSHA</code>/<code>FCALL</code> across <code>SCRIPT FLUSH</code>, and clamp <code>-90s</code> NTP rollbacks.</span></div>
  <div class="lz-step"><span class="lz-k">Gate 3 · 5.3</span><span class="lz-t">Multi-Region &amp; CB</span><span class="lz-d">Compare 4-node Local+Sync vs Leasing, run 3 real Redis G-Counter CRDTs, and survive a TCP blackhole + Redis crash with Circuit Breaker &amp; Bounded LRU.</span></div>
  <div class="lz-step"><span class="lz-k">Gate 4 · 5.4</span><span class="lz-t">3 Layers &amp; Real IP</span><span class="lz-d">Model 3-layer CPU + run 3 chained HTTP servers, verify 5 proxy modes on 2 hops + origin lock, and fix campus NAT Wi-Fi + IPv6 <code>/64</code>.</span></div>
</div>

<p><strong>Four mandatory audit requirements you must prove with runnable measurements:</strong></p>
<ol>
  <li><strong>Gate 1 (5.1 — Real Redis Memory, 5-Algorithm Accuracy &amp; Cost-Weighted GCRA):</strong>
    <ul>
      <li><strong>[1A] Real <code>MEMORY USAGE</code> &amp; 20M-key worst-case sizing:</strong> Measure actual <code>MEMORY USAGE</code> and <code>OBJECT ENCODING</code> on Redis 8.2.2 for GCRA (1 <code>TAT</code> integer), Token Bucket (2-field Hash), Sliding Log at <code>100</code> entries (<code>listpack</code>), and Sliding Log at <code>150</code> entries (<code>skiplist</code>) — plus real <code>MEMORY USAGE</code> at <code>500</code> entries under stress — then project <em>worst-case ceiling</em> cluster RAM &amp; monthly cost assuming all <code>20,000,000</code> keys are full at <code>limit</code> (plus an assumed <code>40 B</code> allocator/dict overhead, <code>RF=2</code>, assumed <code>&#36;15/GiB/month</code>).</li>
      <li><strong>[1B] 5-algorithm showdown:</strong> Run Fixed Window, Sliding Log, Sliding Window Counter, Token Bucket (<code>B=10</code>), GCRA (<code>B=10</code>), and tight GCRA (<code>B=3</code>) on Boundary Burst, Front-Loaded Burst (exposing Sliding Counter false rejections), and Micro-Burst (exposing the <code>B + r × W</code> trap).</li>
      <li><strong>[1C] Cost-Weighted GCRA on 1 Redis key:</strong> Execute real Redis Lua GCRA with hash tag <code>{u_pulse}</code> (<em>hash tag</em> — braces <code>{…}</code> force Redis Cluster to hash only the enclosed substring so related keys land on the same slot among 16,384 slots, preventing <code>CROSSSLOT</code> errors in Lua) at <code>T=1000 ms, B=10</code> across <code>cost = 1 / 3 / 5</code>, proving exact internal <code>waitMs</code> vs whole-second HTTP <code>Retry-After = Math.ceil(waitMs / 1000)</code>.</li>
    </ul>
  </li>
  <li><strong>Gate 2 (5.2 — Atomic Redis Lua, Bandwidth, Failover &amp; Clock Safety):</strong>
    <ul>
      <li><strong>[2A] Bandwidth &amp; 50-connection race:</strong> Compute raw <code>EVAL</code> vs <code>EVALSHA</code> bandwidth at <code>80,000 QPS</code>; fire <code>50</code> concurrent <code>ioredis</code> connections against <code>LIMIT=10</code> comparing Naive <code>GET → SET</code> vs <code>WATCH/MULTI/EXEC</code> vs Lua <code>EVALSHA</code>; and prove Lua self-heals an orphan <code>PTTL = -1</code> key left by a crashed <code>INCR</code>.</li>
      <li><strong>[2B] <code>SCRIPT FLUSH SYNC</code> survival:</strong> Verify raw <code>EVALSHA</code> throws <code>NOSCRIPT</code>, <code>ioredis defineCommand</code> auto-reloads, and Redis 7+ <strong>Functions (<code>FCALL</code>)</strong> survive <code>SCRIPT FLUSH</code> untouched.</li>
      <li><strong>[2C] Clock skew &amp; NTP rollback clamp:</strong> Show 3 skewed app servers (<code>0 / +3000 / -3000 ms</code>) poisoning <code>TAT</code> vs a single Redis <code>TIME</code> clock, then simulate a <code>-90 s</code> NTP jump backward to prove future-clamping + write-back self-healing recovers in <code>1 s</code> instead of locking out for <code>91 s</code>.</li>
    </ul>
  </li>
  <li><strong>Gate 3 (5.3 — Multi-Node Sync/Leasing, 3-Region CRDTs &amp; Fault Tolerance):</strong>
    <ul>
      <li><strong>[3A] 4 app nodes on 1 Redis:</strong> Measure Central Sync vs Local+Sync (<code>50 ms</code> and <code>200 ms</code>) vs Quota Leasing (<code>chunk=10</code>) on both even and skewed traffic — quantifying Redis command reduction, bounded overshoot, and stranded tokens under skewed load.</li>
      <li><strong>[3B] 3 independent Redis 8.2.2 servers (<code>SG</code>, <code>US</code>, <code>EU</code>):</strong> Compare Hard Split (<code>LIMIT/3</code>), Independent No-Sync, and Lua <strong>G-Counter CRDT</strong> (periodic sync + <code>90 ms</code> one-way WAN delay), proving <code>0</code> false blocks on single-region spikes, bounded overshoot under 3-region concurrency, <code>100%</code> 3-Hash convergence, and out-of-order idempotency (<code>25</code> then <code>10</code> stays <code>25</code>). Remember a pure G-Counter CRDT only grows and never expires on its own — production wraps it in window-scoped keys (<code>rl:crdt:{key}:{window_id}</code> + <code>PEXPIRE</code>) or uses per-region GCRA.</li>
      <li><strong>[3C] TCP Blackhole + 3-Tier Failure + Bounded LRU:</strong> Run a real <code>node:net</code> TCP blackhole comparing Naive Fail-Open (<code>200 ms</code> timeout) vs Circuit Breaker (<code>30 ms</code>, <code>trip=3</code>); kill and restart a real Redis server across Tier 1 (public read fail-open local), Tier 2 (AI strict local cap), and Tier 3 (billing fail-closed <code>503</code> → auto-recovery); and pump <code>10,000</code> fake IPs into <code>BoundedLocalLimiter(500)</code> to prove <code>Map.size = 500</code>.</li>
    </ul>
  </li>
  <li><strong>Gate 4 (5.4 — 3-Layer Defense, 2-Proxy Real IP &amp; NAT/IPv6):</strong>
    <ul>
      <li><strong>[4A] 3-layer resource model + 3 chained HTTP servers:</strong> Model VPS bandwidth/CPU for <code>25,000</code> attack + <code>600</code> legit QPS across Edge, Gateway, and App assuming <code>1.2 KB/request</code> average flood payload (<code>245.8 Mbps</code> at 25.6k QPS); then run 3 live <code>node:http</code> servers (<code>Edge → Gateway → App + Redis</code>, with <em>zero</em> unauthenticated <code>x-api-key</code> bypass at Edge!) to verify <code>&gt;50%</code> filtering of bots, spam, and separate <code>8 KB</code> oversized-body probes (<code>413</code>) before Node.js and Redis, counting Edge vs App <code>429</code>s separately per user group.</li>
      <li><strong>[4B] 2-proxy chain &amp; origin lock:</strong> Run live <code>CF → nginx → App</code> servers testing 5 modes (<code>trust proxy = false / 1 / true / 2 unlocked</code> vs <strong>Right-to-Left Trusted CIDR + Origin Lock</strong>), proving only Mode 5 blocks direct origin bypass (<code>403</code>) and extracts the real client IP even with 2 forged <code>X-Forwarded-For</code> entries.</li>
      <li><strong>[4C] Campus NAT Wi-Fi &amp; IPv6 <code>/64</code>:</strong> Measure on live Redis: <code>30</code> students + <code>1</code> scraper behind 1 NAT IP (<code>100%</code> false blocks with IP-only vs <code>0%</code> with multi-dimensional Edge IP + <code>userId</code>) and <code>20</code> rotating IPv6 addresses inside one <code>/64</code> subnet (<code>/128</code> leaks <code>20/20</code> vs <code>/64</code> normalization capping cleanly at <code>5/20</code>).</li>
    </ul>
  </li>
</ol>

<h3>2. Starter code (runnable) — watching all four Chapter 5 blind spots slip through</h3>
<p><strong>Realistic time budget:</strong> Solving all four gates from scratch plus Milestone 5 is a <strong>2–3 hour</strong> capstone lab (each gate mirrors a full Chapter 5 lesson). Split your work into <strong>four 15–20 minute focused rounds — one gate per sitting</strong> — instead of cramming all four at once. First, save or run <code>chay/sysd-5-5-lab/01-khung-bat-dau.mjs</code> on Node 22+ (no external packages needed for the starter script). Notice how all four <code>TODO</code> stubs exit cleanly with code <code>0</code> while letting four exam-day disasters sail straight into production:</p>

<pre><code class="language-javascript">// chay/sysd-5-5-lab/01-khung-bat-dau.mjs
// Starter code for Chapter 5 Lab — PulseAPI (api.pulsecheck.vn): code-judging &amp; AI hint API for 30 universities.
// Run: node chay/sysd-5-5-lab/01-khung-bat-dau.mjs
// Task: run to expose the prototype's 4 blind spots, then fix Gates 1 -&gt; 4 using the 3-tier hints.

const brief = {
  // Gate 1 (Lesson 5.1): Algorithms, RAM, accuracy &amp; Cost-Weighted GCRA
  activeKeys: 20_000_000,           // 20M active user/IP keys
  peakQps: 80_000,                  // 80,000 req/s exam-day peak
  limitPerWindow: 150,              // 150 req/min -&gt; EXCEEDS Redis ZSET 128-entry listpack threshold!
  algorithm: 'FIXED_WINDOW_AND_ZSET_SLIDING_LOG', // BUG: 2x edge burst + skiplist RAM explosion!
  costModel: 'FLAT_1_FOR_ALL',      // BUG: GET /problems and POST /ai/hint both charge cost=1!
  retryAfterUnit: 'MILLISECONDS',   // BUG: sends Retry-After in ms (violates RFC 9110 whole seconds)!

  // Gate 2 (Lesson 5.2): Atomic Redis Lua, EVAL vs EVALSHA/FCALL bandwidth &amp; clock
  concurrencyBurst: 50,
  raceLimit: 10,
  redisSyncMode: 'NAIVE_GET_THEN_SET',      // BUG: read-then-write race leaks 5x over limit!
  ttlStrategy: 'SEPARATE_INCR_AND_EXPIRE',  // BUG: mid-flight crash leaves permanent orphan PTTL=-1!
  scriptCallMode: 'RAW_EVAL_EVERY_REQ',     // BUG: sends ~1.3 KB Lua string per request at 80,000 QPS!
  clockSource: 'APP_DATE_NOW_NO_CLAMP',     // BUG: 3 skewed app nodes + NTP jump back locks users 91s!

  // Gate 3 (Lesson 5.3): Multi-node, 3-region CRDT &amp; Fail-open/closed + Circuit Breaker
  appNodes: 12,
  regions: ['SG', 'US', 'EU'],
  multiRegionStrategy: 'HARD_SPLIT_LIMIT_DIV_3', // BUG: falsely blocks 66.7% of main region users!
  redisDownStrategy: 'FAIL_OPEN_200MS_NO_CB',    // BUG: silent TCP blackhole stalls entire app!
  localFallbackMapCap: Infinity,                 // BUG: unbounded Map -&gt; OOM Exited 137 on 6 GB VPS!

  // Gate 4 (Lesson 5.4): 3-layer Edge/Gateway/App, 2-proxy chain, NAT Wi-Fi &amp; IPv6 /64
  attackQps: 25_000,
  legitQps: 600,
  vpsVcpu: 4,
  enforcementLayer: 'APP_MIDDLEWARE_ONLY',       // BUG: pushes 25,000 QPS flood (~1.2 KB/req) &amp; separate 8 KB bodies to Node/Redis!
  expressTrustProxy: 1,                          // BUG: CF -&gt; nginx -&gt; Express collapses onto Cloudflare IP!
  originFirewallLocked: false,                   // BUG: attacker hits nginx directly, bypassing Cloudflare!
  keyDimension: 'IP_ONLY_NO_IPV6_PREFIX',        // BUG: 100% false blocks on campus NAT &amp; IPv6 /128 bypass!
};

// BUG 1 (5.1): Ignores skiplist RAM, leaves Fixed Window 2x edge &amp; flat cost = 1
function kiemCua1ThuatToanChuaSua(b) {
  // TODO (Fix Gate 1):
  // - Size Redis cluster RAM (20M keys, limit=150, RF=2) &amp; measure real MEMORY USAGE / OBJECT ENCODING on Redis 8.2.2
  // - Simulate 5 algorithms across 3 traffic shapes (Boundary Burst, Front-Loaded Burst, Micro-Burst)
  // - Run Cost-Weighted GCRA (cost=1, 3, 5) on 1 TAT key separating internal waitMs from RFC 9110 Retry-After seconds
  return {
    algorithm: b.algorithm,
    costModel: b.costModel,
    retryAfterUnit: b.retryAfterUnit,
    verdict: 'MEP CUA SO LOT 2X, ZSET &gt;128 CHUYEN SKIPLIST NO RAM, AI BI KHAI THAC COST PHANG!',
  };
}

// BUG 2 (5.2): GET-&gt;SET race, split INCR/EXPIRE, raw EVAL at 80k QPS &amp; skewed Date.now()
function kiemCua2RedisLuaChuaSua(b) {
  // TODO (Fix Gate 2):
  // - Compute 80,000 QPS bandwidth (EVAL vs EVALSHA) &amp; run 50 concurrent connections: Naive vs WATCH vs Lua EVALSHA
  // - Prove orphan key PTTL=-1 self-healing &amp; test SCRIPT FLUSH (NOSCRIPT vs defineCommand vs FCALL)
  // - Measure 3 skewed app clocks (0/+3000/-3000ms) vs redis.call('TIME') &amp; future clamp on -90s NTP rollback
  return {
    redisSyncMode: b.redisSyncMode,
    ttlStrategy: b.ttlStrategy,
    scriptCallMode: b.scriptCallMode,
    clockSource: b.clockSource,
    verdict: 'RACE LOT 5X, KHOA MO COI PTTL=-1, NGON BANG THONG EVAL &amp; NHAY LUI NTP KHOA OAN 91S!',
  };
}

// BUG 3 (5.3): Hard LIMIT/3 split, no Circuit Breaker on TCP blackhole &amp; unbounded fallback Map
function kiemCua3PhanTanChuaSua(b) {
  // TODO (Fix Gate 3):
  // - Run 4 app nodes + 1 Redis: Central Sync vs Local+Sync (50ms/200ms) vs Quota Leasing (even &amp; skewed load)
  // - Boot 3 independent Redis 8.2.2 servers (SG/US/EU) with G-Counter CRDT Lua: Independent vs Split vs CRDT Sync
  // - Boot a TCP blackhole for Naive vs CB; kill/restart Redis across 3 tiers &amp; test Bounded LRU against 10,000 IPs
  return {
    multiRegionStrategy: b.multiRegionStrategy,
    redisDownStrategy: b.redisDownStrategy,
    localFallbackMapCap: String(b.localFallbackMapCap),
    verdict: 'CHAN OAN 66.7% VUNG CHINH, TREO APP KHI REDIS BLACKHOLE &amp; OOM MAP KHONG TRAN!',
  };
}

// BUG 4 (5.4): Pushes 25k QPS flood to App, trust proxy=1, open origin &amp; IP-only blocking campus NAT
function kiemCua4DatDauChuaSua(b) {
  // TODO (Fix Gate 4):
  // - Model 3-layer CPU/bandwidth (25k attack + 600 legit) &amp; run 3 chained HTTP servers (Edge-&gt;GW-&gt;App+Redis)
  // - Run 2-proxy chain (CF-&gt;nginx-&gt;App) verifying 5 modes (trust proxy false/1/true/2 vs Trusted CIDR + Origin lock)
  // - Measure on Redis: 30 students behind NAT Wi-Fi (IP-only vs multi-dim) &amp; 20 IPv6 addresses in one /64
  return {
    enforcementLayer: b.enforcementLayer,
    expressTrustProxy: b.expressTrustProxy,
    originFirewallLocked: b.originFirewallLocked,
    keyDimension: b.keyDimension,
    verdict: 'CHAY CPU VPS, 429 DAY CHUYEN VI IP CLOUDFLARE, BYPASS ORIGIN &amp; CHAN OAN WI-FI TRUONG!',
  };
}

console.log('=== KIEM TOAN PULSEAPI (CHUA SUA — BAN NGUYEN MAU CO 4 DIEM MU CHUONG 5) ===');
console.log('Cua 1 (5.1 Thuat toan/RAM):', JSON.stringify(kiemCua1ThuatToanChuaSua(brief)));
console.log('Cua 2 (5.2 Redis Lua/Time):', JSON.stringify(kiemCua2RedisLuaChuaSua(brief)));
console.log('Cua 3 (5.3 Da nut/Vung/CB):', JSON.stringify(kiemCua3PhanTanChuaSua(brief)));
console.log('Cua 4 (5.4 3 tang/Proxy)  :', JSON.stringify(kiemCua4DatDauChuaSua(brief)));
console.log('CHU Y: Script van thoat ma 0 nhung ca 4 cua deu do — hay sua tung cua va doi chieu voi 02-loi-giai-tham-khao.mjs.');</code></pre>

<div class="out">=== KIEM TOAN PULSEAPI (CHUA SUA — BAN NGUYEN MAU CO 4 DIEM MU CHUONG 5) ===
Cua 1 (5.1 Thuat toan/RAM): {"algorithm":"FIXED_WINDOW_AND_ZSET_SLIDING_LOG","costModel":"FLAT_1_FOR_ALL","retryAfterUnit":"MILLISECONDS","verdict":"MEP CUA SO LOT 2X, ZSET &gt;128 CHUYEN SKIPLIST NO RAM, AI BI KHAI THAC COST PHANG!"}
Cua 2 (5.2 Redis Lua/Time): {"redisSyncMode":"NAIVE_GET_THEN_SET","ttlStrategy":"SEPARATE_INCR_AND_EXPIRE","scriptCallMode":"RAW_EVAL_EVERY_REQ","clockSource":"APP_DATE_NOW_NO_CLAMP","verdict":"RACE LOT 5X, KHOA MO COI PTTL=-1, NGON BANG THONG EVAL &amp; NHAY LUI NTP KHOA OAN 91S!"}
Cua 3 (5.3 Da nut/Vung/CB): {"multiRegionStrategy":"HARD_SPLIT_LIMIT_DIV_3","redisDownStrategy":"FAIL_OPEN_200MS_NO_CB","localFallbackMapCap":"Infinity","verdict":"CHAN OAN 66.7% VUNG CHINH, TREO APP KHI REDIS BLACKHOLE &amp; OOM MAP KHONG TRAN!"}
Cua 4 (5.4 3 tang/Proxy)  : {"enforcementLayer":"APP_MIDDLEWARE_ONLY","expressTrustProxy":1,"originFirewallLocked":false,"keyDimension":"IP_ONLY_NO_IPV6_PREFIX","verdict":"CHAY CPU VPS, 429 DAY CHUYEN VI IP CLOUDFLARE, BYPASS ORIGIN &amp; CHAN OAN WI-FI TRUONG!"}
CHU Y: Script van thoat ma 0 nhung ca 4 cua deu do — hay sua tung cua va doi chieu voi 02-loi-giai-tham-khao.mjs.</div>

<h3>3. Three-tier hints (open the next tier only when stuck)</h3>
<p>Copy <code>01-khung-bat-dau.mjs</code> to your working file and solve one gate at a time. Read Tier 1 first; only move to Tier 2 or Tier 3 when genuinely stuck:</p>

<div class="callout ok"><p><strong>Tier 1 Hint — Architectural direction:</strong></p>
<ul>
  <li><strong>Gate 1 (5.1):</strong> Never store per-request timestamps in a Redis ZSET (Sliding Log) when limits exceed <code>128</code> — Redis silently switches encoding from compact <code>listpack</code> to pointer-heavy <code>skiplist</code>! Switch to <strong>Cost-Weighted GCRA</strong> (1 single integer <code>TAT</code> per key, mathematically isomorphic to Token Bucket, costing <code>O(1)</code> memory regardless of limit), tighten burst capacity <code>B</code> when you need to tame micro-bursts, and always round HTTP <code>Retry-After</code> up to whole seconds (RFC 9110).</li>
  <li><strong>Gate 2 (5.2):</strong> Wrap read-compute-write plus TTL into <strong>one atomic Redis Lua script</strong> (or Redis 7+ Function) using <code>SET key newTat PX ttlMs</code> so no crash can ever leave a <code>PTTL = -1</code> orphan key. Send only the 40-byte SHA via <code>EVALSHA</code> (<code>ioredis defineCommand</code>) or 10-byte function name via <code>FCALL</code>, read time from <code>redis.call('TIME')</code>, and clamp any <code>TAT</code> sitting impossibly far in the future — writing the healed value back to Redis on <code>429</code>!</li>
  <li><strong>Gate 3 (5.3):</strong> Stop calling one central Redis on every hot request across regions. Within a region, trade tiny bounded overshoot (<code>~λ × Δt</code>) with Local+Sync (or zero overshoot with small-chunk Quota Leasing if load is balanced). Across 3 regions, run a <strong>G-Counter CRDT</strong> Hash (<code>HINCRBY</code> locally, merge peers via <code>max()</code>) so single-region spikes suffer <code>0%</code> false blocks. Guard Redis calls with a 3-state <strong>Circuit Breaker</strong> (<code>CLOSED → OPEN → HALF-OPEN</code>), split endpoints into 3 failure tiers (Fail-Open local, Strict local cap, Fail-Closed <code>503</code>), and cap fallback memory with a <strong>Bounded LRU</strong>.</li>
  <li><strong>Gate 4 (5.4):</strong> Push volumetric bots and bad User-Agents to <strong>Edge (Cloudflare)</strong>, reject oversized bodies (<code>413</code>) and slow connections (<code>limit_conn</code>) at <strong>Gateway (nginx)</strong>, and reserve <strong>App + Redis Lua</strong> for plan-aware Cost-Weighted GCRA. Never exempt an unauthenticated <code>x-api-key</code> header at Edge! On a 2-proxy chain, lock origin firewall/<strong>mTLS</strong> (<em>mutual TLS</em> — two-way TLS certificate authentication so origin nginx accepts connections only from Cloudflare) so traffic must enter via Cloudflare, strip trusted proxy CIDRs right-to-left, separate authenticated <code>userId</code> buckets from campus NAT IPs, and normalize IPv6 clients to <code>/64</code> (plus a coarse <code>/56</code> bucket for anonymous floods).</li>
</ul></div>

<div class="callout warn"><p><strong>Tier 2 Hint — Exact formulas &amp; invariants:</strong></p>
<ul>
  <li><strong>Gate 1:</strong> On Redis 8.2.2, <code>MEMORY USAGE</code> measures <code>48 B</code> (<code>int</code>) for GCRA, <code>64 B</code> (<code>listpack</code>) for Token Bucket Hash, <code>1,840 B</code> (<code>listpack</code>) for ZSET-100, and jumps to <code>14,840 B</code> (<code>skiplist</code>, <code>309.2×</code> GCRA; randomized skiplist heights vary slightly around ~14.8–15.8 KB across runs) at ZSET-150. Adding an <em>assumed</em> <code>40 B</code> allocator/dict overhead and multiplying by <code>RF=2</code> gives a <em>worst-case ceiling</em> (assuming all <code>20M</code> keys are completely full at <code>150</code> entries) of <code>~3.28 GiB</code> (<code>~&#36;49/month</code>) for GCRA vs <code>~554.3 GiB</code> (<code>~&#36;8,315/month</code>) for Sliding Log at <code>limit=150</code> (and measuring ZSET-500 directly yields <code>46,488 B</code> / <code>~4,333.3 GiB</code> ceiling at 50M full keys). In GCRA, <code>newTat = max(tat, now) + cost × T</code> and <code>allowAt = newTat - B × T</code>; allow iff <code>allowAt &lt;= now</code>; otherwise <code>waitMs = ceil(allowAt - now)</code> and <code>Retry-After = Math.ceil(waitMs / 1000)</code>.</li>
  <li><strong>Gate 2:</strong> At <code>80,000 QPS</code>, sending a <code>1,269 B</code> Lua script + <code>64 B</code> framing burns <code>101.70 MiB/s (~814 Mibps)</code> vs <code>7.93 MiB/s (~63 Mibps)</code> with 40-byte <code>EVALSHA</code> (<code>92.2%</code> saved). For NTP rollback protection, if <code>tat &gt; nowMs + burstWindowMs + emissionMs</code>, clamp <code>tat = nowMs + burstWindowMs</code> <em>and</em> persist that healed <code>tat</code> back to Redis even on <code>429</code> so the next request 1 second later succeeds.</li>
  <li><strong>Gate 3:</strong> In Quota Leasing, once Redis returns <code>grant === 0</code> (window budget exhausted), mark the node locally exhausted for that window so it stops hammering Redis — cutting <code>180</code> commands down to <code>14</code> (<code>-92.2%</code>), while skewed traffic leaves <code>3 × (chunk - 1)</code> stranded tokens on idle nodes (<code>27</code> at <code>chunk=10</code>, dropping to <code>3</code> at <code>chunk=2</code>). For 3-region G-Counter CRDT, <code>max(cur, incoming)</code> is idempotent, commutative, and associative, so out-of-order WAN packets (<code>25</code> then <code>10</code>) always converge cleanly. <strong>Crucial limitation:</strong> a pure G-Counter CRDT is grow-only and <em>cannot expire or reset on its own</em> (zeroing a counter in-place would be resurrected by any delayed WAN packet carrying an older larger value). To add rate-limit windows in production, either scope each Hash key by time bucket (<code>rl:crdt:{key}:{window_id}</code> with <code>PEXPIRE = 2 × window</code>, optionally weighting current + previous bucket for a Sliding Window Counter) or run per-region GCRA with periodic delta/budget sync.</li>
  <li><strong>Gate 4:</strong> Assuming <code>0.08 ms</code> nginx CPU, <code>1.5 ms</code> Node.js CPU, and <code>1.2 KB/request</code> average flood payload on a 4-vCPU VPS, <code>25,000</code> attack + <code>600</code> legit QPS pushes <code>245.8 Mbps</code> into the VPS (whereas if all 25k QPS carried <code>8 KB</code> payloads, ingress would jump to <code>~1.6 Gbps</code> — the <code>8 KB</code> payload is only the separate <code>413</code> test!) and needs <code>40.45</code> cores (<code>1,011%</code> CPU → VPS crash!) if blocked in App, <code>2.95</code> cores in nginx, and just <code>0.95</code> cores if blocked at Edge. At <code>80,000</code> attack QPS (<code>773.8 Mbps</code> at <code>1.2 KB/req</code>), even nginx crosses <code>7.35</code> cores (<code>&gt;4 vCPU</code>) — proving Edge enforcement is mandatory at high flood scale.</li>
</ul></div>

<div class="callout danger"><p><strong>Tier 3 Hint — Concrete Redis Lua, TCP blackhole &amp; HTTP implementation details:</strong></p>
<ul>
  <li><strong>Gate 1 &amp; 2 (Redis Lua + <code>ioredis</code>):</strong> Boot isolated temporary Redis servers via <code>batRedisTam(port)</code> from <code>cong-cu/redis-tam.mjs</code> (always closing in <code>finally</code>, ports inside <code>18700–18749</code>). Use <code>redis.call('TIME')</code> → <code>tonumber(t[1])*1000 + math.floor(tonumber(t[2])/1000)</code>; register Redis Functions via <code>FUNCTION LOAD REPLACE</code> and invoke via <code>FCALL</code>; heal orphan fixed-window keys via <code>if c == 1 or ttl == -1 then redis.call('PEXPIRE', ...)</code>.</li>
  <li><strong>Gate 3 (3 Redis + TCP Blackhole):</strong> Boot 3 temporary Redis servers on <code>18702/18703/18704</code> for SG/US/EU and normalize key order before comparing JSON hashes for convergence. For the TCP blackhole (<code>18706</code>), create a <code>net.createServer((sock) =&gt; sockets.push(sock))</code> that accepts connections and never replies, instantiate <code>cbClient</code> fresh right before the Circuit Breaker loop with <code>commandTimeout: 30</code>, and wait for <code>cTier.once('ready', ...)</code> before running the Tier-3 UP probe on <code>18705</code>.</li>
  <li><strong>Gate 4 (3 HTTP servers + 2-proxy chain + IPv6):</strong> Chain 3 <code>node:http</code> servers (<code>18708 → 18709 → 18710</code>) with <code>4096 B</code> body cutoff at Gateway (<code>413</code>) and <code>GCRA_LUA</code> at App; chain <code>CF (18711) → nginx (18712) → App (18713)</code> appending peer IPs to <code>X-Forwarded-For</code> and walking <code>[...xff, peer]</code> right-to-left skipping <code>TRUSTED_PROXIES</code>; expand IPv6 <code>::</code> into 8 padded 16-bit groups and slice the first 4 groups into <code>xxxx:xxxx:xxxx:xxxx::/64</code>.</li>
</ul></div>

<p><strong>Circuit Breaker lifecycle &amp; 3-tier degradation when Redis fails or hangs silently (Gate 3):</strong></p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1. CLOSED</span><span class="lz-t">Normal Redis Lua path</span><span class="lz-d">All 3 tiers hit Redis Lua (<code>commandTimeout: 30 ms</code>, <code>enableOfflineQueue: false</code>). 3 consecutive timeouts/errors trip the breaker.</span></div>
  <div class="lz-step"><span class="lz-k">2. OPEN</span><span class="lz-t">Zero Redis calls — 3-tier fallback</span><span class="lz-d"><strong>Tier 1 (Reads):</strong> Fail-open to Bounded LRU. <strong>Tier 2 (AI hints):</strong> Strict local cap per user + IP. <strong>Tier 3 (Billing/OTP):</strong> Fail-closed <code>503</code>.</span></div>
  <div class="lz-step"><span class="lz-k">3. HALF-OPEN</span><span class="lz-t">Single probe after cooldown</span><span class="lz-d">Uses the same <code>CLOSED/OPEN/HALF-OPEN</code> state machine as <code>cuongthai.com</code>'s AI gateway breaker, but with different triggers and cooldown (the real AI gateway cools down 10 min on <code>401/403</code> and probes every 30 s; this lab trips after 3 timeouts of <code>30 ms</code> and sends one probe after cooldown to restore global Redis limits).</span></div>
</div>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">L0 · Edge (Cloudflare)</span><span class="lz-v">Absorbs L3/L4 floods, HTTP/2 Rapid Reset, known BadBot UAs (<code>403</code>), and broad per-IP / IPv6 <code>/64</code> caps before packets ever touch VPS NIC.</span></div>
  <div class="lz-layer"><span class="lz-k">L1 · Gateway (nginx)</span><span class="lz-v">Origin firewall/mTLS lock (<code>403</code> direct bypass), <code>set_real_ip_from</code> (nginx directive whitelisting trusted proxy CIDRs so nginx extracts the real client IP from proxy headers), <code>client_max_body_size</code> (<code>413</code>), and <code>limit_conn</code> + timeouts against <strong>Slowloris</strong> (attack holding many TCP connections open while trickling headers slowly to exhaust workers).</span></div>
  <div class="lz-layer"><span class="lz-k">L2 · App + Redis Lua</span><span class="lz-v">Authenticated <code>userId</code> + plan-aware Cost-Weighted GCRA (<code>EVALSHA</code>/<code>FCALL</code>, <code>TIME</code> + NTP clamp), 3-region G-Counter CRDT, and 3-tier Circuit Breaker + Bounded LRU.</span></div>
</div>

<h3>4. Grading rubric for Lab 5 (10 points total)</h3>
<p>Grade your work strictly (passing bar: <strong>8.0 / 10</strong> with zero silent race leaks, zero <code>PTTL=-1</code> orphan keys, zero unbounded fallback maps, and zero origin bypass):</p>

<table>
  <thead>
    <tr><th>Criterion</th><th>Points</th><th>Full marks when…</th><th>Heavy deductions (-1 to -2 pts)</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>1. Algorithms, Memory Cliff &amp; GCRA (5.1)</strong></td><td>2.5</td><td>Measures real Redis <code>MEMORY USAGE</code> exposing ZSET <code>&gt;128</code> <code>skiplist</code> jump (<code>309.2×</code> GCRA, worst-case ceiling <code>~554.3 GiB</code> if all 20M keys are full at 150 entries, +40 B assumed overhead, RF=2) plus real ZSET-500 measurement under stress; proves Fixed Window <code>2×</code> edge, Sliding Counter false blocks (<code>13/20</code>), Token Bucket ≡ GCRA (<code>B+r×W</code>); runs Cost-Weighted GCRA (<code>cost=1/3/5</code>) with RFC 9110 whole-second <code>Retry-After</code>.</td><td>Picks Sliding Log ZSET for <code>limit &gt; 128</code> without checking RAM, charges flat <code>cost=1</code> for AI hints, or sends <code>Retry-After</code> in milliseconds.</td></tr>
    <tr><td><strong>2. Atomic Lua, EVALSHA/FCALL &amp; Clock (5.2)</strong></td><td>2.5</td><td>Proves <code>92.2%</code> bandwidth savings at <code>80k QPS</code>; measures 50-conn race (Naive <code>5×</code> leak, WATCH <code>296</code> retries vs Lua <code>0</code> retries); proves orphan <code>PTTL=-1</code> self-heal; verifies <code>SCRIPT FLUSH</code> recovery (<code>defineCommand</code> &amp; <code>FCALL</code>); proves Redis <code>TIME</code> + future clamp with write-back heals <code>-90 s</code> NTP jump in <code>1 s</code>.</td><td>Uses <code>GET → SET</code>, splits <code>INCR</code> and <code>EXPIRE</code>, trusts app <code>Date.now()</code>, or clamps <code>TAT</code> in memory without writing back to Redis.</td></tr>
    <tr><td><strong>3. Multi-Node, 3-Region CRDT &amp; CB (5.3)</strong></td><td>2.5</td><td>Measures 4-node Local+Sync vs Leasing (even &amp; skewed stranded tokens); runs 3 live Redis G-Counter CRDTs proving <code>0%</code> single-region false blocks, <code>100%</code> 3-Hash convergence, and out-of-order idempotency (plus noting window-scoped keys + TTL); proves Circuit Breaker <code>&gt;25×</code> faster on TCP blackhole, 3-tier fail-open/strict/fail-closed + recovery, and Bounded LRU cap.</td><td>Hard-splits global limit by 3 regions, uses naive fail-open without a Circuit Breaker on TCP blackhole, fails open on billing redemption, or uses an unbounded <code>Map</code>.</td></tr>
    <tr><td><strong>4. 3 Layers, 2-Proxy Chain &amp; NAT/IPv6 (5.4)</strong></td><td>2.5</td><td>Models 3-layer VPS CPU/bandwidth (stating <code>1.2 KB/req</code> flood assumption) + runs 3 chained HTTP servers filtering <code>&gt;50%</code> junk without unauthenticated <code>x-api-key</code> Edge bypass and counting Edge vs App <code>429</code>s per group; verifies all 5 modes on 2 proxies proving Trusted-CIDR right-to-left + origin lock blocks bypass (<code>403</code>) &amp; spoofed XFF; proves <code>0%</code> NAT student false blocks &amp; IPv6 <code>/64</code> cap.</td><td>Exempts unauthenticated <code>x-api-key</code> at Edge, leaves <code>trust proxy = 1</code> or open origin port, blocks campus NAT with IP-only limits, or keys IPv6 by <code>/128</code>.</td></tr>
  </tbody>
</table>

<div class="pitfall co-tieu-de"><p><strong>Trap — picking ZSET Sliding Log because it is "exact", or clamping an NTP clock rollback without writing back to Redis.</strong> Two silent mistakes wreck production rate limiters: (1) Under <code>128</code> entries, a Redis ZSET stays in compact <code>listpack</code> (<code>1,840 B</code> at 100 entries), so local tests look fine. The moment product bumps the limit to <code>150/min</code>, Redis flips the encoding to <code>skiplist</code> (<code>14,840 B</code> — <code>309.2×</code> GCRA!), pushing the <em>worst-case ceiling</em> (if all 20M keys stay completely full at 150 entries, adding an assumed <code>40 B</code> allocator/dict overhead and <code>RF=2</code>) from <code>~3.28 GiB</code> (<code>~&#36;49/month</code>) up to <code>~554.3 GiB</code> (<code>~&#36;8,315/month</code>). (2) When an NTP rollback of <code>-90 s</code> leaves <code>TAT</code> 90 seconds in the future, clamping <code>tat</code> in a local Lua variable and returning <code>429</code> <em>without</em> persisting the healed <code>tat</code> back to Redis means every future request reads the poisoned <code>TAT</code> all over again and stays locked out for the full 91 seconds! Always use 1-integer Cost-Weighted GCRA and persist the healed <code>tat</code> on clamp.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Trap — treating "Fail-Open" as ignoring Redis errors without a Circuit Breaker, or setting <code>trust proxy = 1</code> behind <code>Cloudflare → nginx → Express</code>.</strong> (1) When Redis crashes cleanly, TCP returns <code>ECONNREFUSED</code> in <code>&lt;1 ms</code>; when Redis hangs silently (TCP blackhole / network partition), every single request waits for the full <code>commandTimeout</code> — in our live test, 12 naive requests burned <code>2,210.7 ms</code> vs <code>61.2 ms</code> (<code>36.1×</code> faster) with a Circuit Breaker tripping after 3 failures. Under real concurrency, Little's Law (<code>L = λ × W</code>) fills all worker threads and takes down the app even though you configured "fail-open"! (2) Behind a 2-proxy chain (the exact architecture of <code>cuongthai.com</code>), <code>trust proxy = 1</code> extracts Cloudflare's edge IP (<code>172.70.10.5</code>), causing one noisy user to trigger cascading <code>429</code> blocks for every other user on the site — and <code>trust proxy = 2</code> without an origin firewall lets attackers bypass Cloudflare and forge <code>X-Forwarded-For</code> directly at nginx.</p></div>

<div class="callout warn"><p><strong>What if… &amp; Attacker's angle across all four gates:</strong> (1) <em>What if an attacker launches a massive protocol/volumetric flood — like the public <strong>Cloudflare HTTP/2 Rapid Reset attack (CVE-2023-44487, disclosed 10/10/2023, peaking above 201 million req/s</strong> per <code>blog.cloudflare.com</code>), or an extreme demand + bot spike like <strong>Ticketmaster's Taylor Swift presale on 15/11/2022</strong> (qualitative: massive demand and bots overwhelmed capacity)?</em> No Node.js middleware or nginx <code>limit_conn</code> alone can absorb 201M req/s HTTP/2 stream resets — you must absorb volumetric/protocol floods at the <strong>Edge (Cloudflare)</strong> + patched web servers, shed load early, and add virtual waiting rooms for flash sales (covered in Chapter 9). (2) <em>What if Redis or another downstream dependency hangs instead of crashing cleanly?</em> Both the <strong>Google SRE Book (2016, Chapter "Addressing Cascading Failures")</strong> and the <strong>Amazon Builders' Library ("Timeouts, retries, and backoff with jitter")</strong> document this classic <strong>cascading failure</strong>: when a slow cache/backend stalls requests across long timeouts, frontend threads/queues fill up by Little's Law and unguarded clients fire <strong>retry storms</strong> that multiply load and topple healthy replicas like dominoes — keeping the system down even after the original fault clears. The defense is strict short timeouts + deadline propagation, bounded retry budgets with exponential backoff + jitter, circuit breaking (<code>CLOSED → OPEN → HALF-OPEN</code>), and load shedding. (3) <em>What if an attacker tries to exploit your rate limiter itself?</em> They chain all four gates: firing 50 parallel requests on one TCP burst to beat non-atomic <code>GET → SET</code> (Gate 2), spraying across 3 regions or forcing Redis into a slow blackhole to trigger naive fail-open on expensive AI hints (Gate 3 — notice how <code>cuongthai.com</code> defends its AI gateway with per-minute/per-day/per-IP question limits, two-level daily spend caps, and a 10-minute / 30-second-probe circuit breaker!), bypassing Cloudflare directly to your VPS IP, and rotating IPv6 <code>/128</code> addresses while flooding an unbounded fallback <code>Map</code> to trigger OOM <code>Exited 137</code> (the same <code>Exited 137</code> symptom previously seen when parallel builds ran out of memory on <code>cuongthai.com</code>'s 6 GB VPS; here the root cause is an unbounded fallback <code>Map</code>). Only closing all four gates breaks the chain.</p></div>

<h3>✅ Reference solution (read only after trying)</h3>
<p>Save and run <code>chay/sysd-5-5-lab/02-loi-giai-tham-khao.mjs</code> (requires Node 22+, local <code>redis-server</code> on PATH, <code>ioredis</code> 5, and <code>cong-cu/redis-tam.mjs</code>; all ports <code>18701–18714</code> stay inside <code>18700–18749</code> and shut down cleanly in <code>finally</code>). Every key parameter can be overridden via environment variables so you can immediately verify both the baseline and the 5-dimension stress scenario:</p>

<pre><code class="language-javascript">// chay/sysd-5-5-lab/02-loi-giai-tham-khao.mjs
// Reference solution for Chapter 5 Lab — PulseAPI (api.pulsecheck.vn): complete synthesis of Lessons 5.1 -&gt; 5.4.
// Default run:
//   node chay/sysd-5-5-lab/02-loi-giai-tham-khao.mjs
// 5-dimension stress run:
//   ACTIVE_KEYS=50000000 LIMIT_PER_WINDOW=500 TIGHT_BURST=1 LEASE_CHUNK=2 WAN_ONEWAY_MS=150 ATTACK_QPS=80000 EDGE_LIMIT=4 node chay/sysd-5-5-lab/02-loi-giai-tham-khao.mjs
import http from 'node:http';
import net from 'node:net';
import { performance } from 'node:perf_hooks';
import Redis from 'ioredis';
import { batRedisTam } from '../../cong-cu/redis-tam.mjs';

const envNum = (k, def) =&gt; (process.env[k] !== undefined ? Number(process.env[k]) : def);
const CFG = {
  activeKeys: envNum('ACTIVE_KEYS', 20_000_000),
  peakQps: envNum('PEAK_QPS', 80_000),
  limitPerWindow: envNum('LIMIT_PER_WINDOW', 150),
  tightBurst: envNum('TIGHT_BURST', 3),
  concurrency: envNum('CONCURRENCY', 50),
  raceLimit: envNum('RACE_LIMIT', 10),
  leaseChunk: envNum('LEASE_CHUNK', 10),
  wanOnewayMs: envNum('WAN_ONEWAY_MS', 90),
  syncMs: envNum('SYNC_MS', 60),
  attackQps: envNum('ATTACK_QPS', 25_000),
  legitQps: envNum('LEGIT_QPS', 600),
  edgeLimit: envNum('EDGE_LIMIT', 6),
  maxLocalKeys: envNum('MAX_LOCAL_KEYS', 500),
};

const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));
const fmt = (n, d = 1) =&gt; n.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });
const fmtInt = (n) =&gt; Math.round(n).toLocaleString('en-US');
const pct = (arr, p) =&gt; {
  if (!arr.length) return 0;
  const s = [...arr].sort((a, b) =&gt; a - b);
  return s[Math.min(s.length - 1, Math.floor((p / 100) * (s.length - 1)))];
};

// Safety watchdog against hanging past 19s
const watchdog = setTimeout(() =&gt; {
  console.error('TIMEOUT: Script qua 19s — thoat khan cap.');
  process.exit(1);
}, 19_000);
watchdog.unref();

// Production Cost-Weighted GCRA Lua: integer ms math, 1-command SET PX, read-only on 429,
// Redis TIME (or test override), and future-clamping + write-back healing for NTP rollbacks.
const GCRA_LUA = &#96;
local key = KEYS[1]
local emissionMs = tonumber(ARGV[1])
local burstUnits = tonumber(ARGV[2])
local cost = tonumber(ARGV[3])
local nowOverride = tonumber(ARGV[4])
local clampFuture = tonumber(ARGV[5])

local nowMs = nowOverride
if not nowMs or nowMs &lt;= 0 then
  local t = redis.call('TIME')
  nowMs = tonumber(t[1]) * 1000 + math.floor(tonumber(t[2]) / 1000)
end

local burstWindowMs = burstUnits * emissionMs
local tat = tonumber(redis.call('GET', key)) or nowMs
local clamped = 0

if clampFuture == 1 and tat &gt; nowMs + burstWindowMs + emissionMs then
  tat = nowMs + burstWindowMs
  clamped = 1
end

local base = tat
if base &lt; nowMs then base = nowMs end
local newTat = base + cost * emissionMs
local allowAt = newTat - burstWindowMs

if allowAt &lt;= nowMs then
  local ttlMs = math.max(1000, newTat - nowMs + 1000)
  redis.call('SET', key, tostring(newTat), 'PX', ttlMs)
  local remaining = math.floor((nowMs + burstWindowMs - newTat) / emissionMs)
  if remaining &lt; 0 then remaining = 0 end
  return {1, remaining, 0, newTat, clamped}
else
  if clamped == 1 then
    local healTtl = math.max(1000, tat - nowMs + 1000)
    redis.call('SET', key, tostring(tat), 'PX', healTtl)
  end
  local waitMs = math.ceil(allowAt - nowMs)
  return {0, 0, waitMs, tat, clamped}
end
&#96;;

const GCRA_FUNC_LIB = &#96;#!lua name=pulse_rl
redis.register_function('gcra_allow', function(keys, args)
  local key = keys[1]
  local emissionMs = tonumber(args[1])
  local burstUnits = tonumber(args[2])
  local cost = tonumber(args[3])
  local t = redis.call('TIME')
  local nowMs = tonumber(t[1]) * 1000 + math.floor(tonumber(t[2]) / 1000)
  local burstWindowMs = burstUnits * emissionMs
  local tat = tonumber(redis.call('GET', key)) or nowMs
  if tat &gt; nowMs + burstWindowMs + emissionMs then tat = nowMs + burstWindowMs end
  local base = tat &lt; nowMs and nowMs or tat
  local newTat = base + cost * emissionMs
  local allowAt = newTat - burstWindowMs
  if allowAt &lt;= nowMs then
    local ttlMs = math.max(1000, newTat - nowMs + 1000)
    redis.call('SET', key, tostring(newTat), 'PX', ttlMs)
    return {1, math.max(0, math.floor((nowMs + burstWindowMs - newTat) / emissionMs)), 0}
  end
  return {0, 0, math.ceil(allowAt - nowMs)}
end)
&#96;;

// ============================================================================
// GATE 1 (5.1): Real MEMORY USAGE + RAM sizing, 5 algorithms &amp; Cost-Weighted GCRA
// ============================================================================
async function giaiCua1ThuatToan(redis) {
  console.log('&#92;n=== CUA 1 (BAI 5.1): THUAT TOAN, MEMORY USAGE THAT &amp; COST-WEIGHTED GCRA ===');
  const rf = 2;
  const usdPerGiB = 15;
  const toGiB = (bytes) =&gt; bytes / (1024 ** 3);

  await redis.del('m:gcra', 'm:tb', 'm:z100', 'm:z150', 'm:zlim');
  await redis.set('m:gcra', String(Date.now() + 5000), 'PX', 60_000);
  await redis.hset('m:tb', 'tokens', '150', 'ts', String(Date.now()));
  await redis.pexpire('m:tb', 60_000);
  const p100 = redis.pipeline();
  for (let i = 0; i &lt; 100; i++) p100.zadd('m:z100', Date.now() + i, &#96;r_&#36;{i}&#96;);
  p100.pexpire('m:z100', 60_000);
  await p100.exec();
  const p150 = redis.pipeline();
  for (let i = 0; i &lt; 150; i++) p150.zadd('m:z150', Date.now() + i, &#96;r_&#36;{i}&#96;);
  p150.pexpire('m:z150', 60_000);
  await p150.exec();

  const memGcra = await redis.call('MEMORY', 'USAGE', 'm:gcra');
  const encGcra = await redis.call('OBJECT', 'ENCODING', 'm:gcra');
  const memTb = await redis.call('MEMORY', 'USAGE', 'm:tb');
  const encTb = await redis.call('OBJECT', 'ENCODING', 'm:tb');
  const memZ100 = await redis.call('MEMORY', 'USAGE', 'm:z100');
  const encZ100 = await redis.call('OBJECT', 'ENCODING', 'm:z100');
  const memZ150 = await redis.call('MEMORY', 'USAGE', 'm:z150');
  const encZ150 = await redis.call('OBJECT', 'ENCODING', 'm:z150');

  let memZLim = CFG.limitPerWindow === 150 ? memZ150 : CFG.limitPerWindow === 100 ? memZ100 : null;
  let encZLim = CFG.limitPerWindow === 150 ? encZ150 : CFG.limitPerWindow === 100 ? encZ100 : null;
  let zLimMeasured = memZLim !== null;
  if (!zLimMeasured &amp;&amp; CFG.limitPerWindow &lt;= 5000) {
    const pLim = redis.pipeline();
    for (let i = 0; i &lt; CFG.limitPerWindow; i++) pLim.zadd('m:zlim', Date.now() + i, &#96;r_&#36;{i}&#96;);
    pLim.pexpire('m:zlim', 60_000);
    await pLim.exec();
    memZLim = await redis.call('MEMORY', 'USAGE', 'm:zlim');
    encZLim = await redis.call('OBJECT', 'ENCODING', 'm:zlim');
    zLimMeasured = true;
  }
  const zBytesPerKey = zLimMeasured
    ? memZLim
    : (CFG.limitPerWindow &lt;= 128
      ? Math.round((memZ100 / 100) * CFG.limitPerWindow)
      : Math.round((memZ150 / 150) * CFG.limitPerWindow));

  // Worst-case cluster ceiling assuming every key is full at limitPerWindow (+40 B assumed overhead, RF=2)
  const overhead = 40;
  const gcraClusterGiB = toGiB(CFG.activeKeys * (memGcra + overhead)) * rf;
  const tbClusterGiB = toGiB(CFG.activeKeys * (memTb + overhead)) * rf;
  const zClusterGiB = toGiB(CFG.activeKeys * (zBytesPerKey + overhead)) * rf;

  console.log(&#96;[1A] Do MEMORY USAGE that (Redis 8.2.2) &amp; tran te nhat &#36;{fmtInt(CFG.activeKeys)} khoa day limit=&#36;{CFG.limitPerWindow} (+&#36;{overhead}B gia dinh, RF=&#36;{rf}, $&#36;{usdPerGiB}/GiB):&#96;);
  console.log(&#96;  GCRA (1 TAT)            : &#36;{encGcra.padEnd(8)} | &#36;{memGcra} B/khoa (1.0x) | cum ~&#36;{fmt(gcraClusterGiB, 2)} GiB (~$&#36;{fmtInt(gcraClusterGiB * usdPerGiB)}/thang)&#96;);
  console.log(&#96;  Token Bucket (Hash 2f)  : &#36;{encTb.padEnd(8)} | &#36;{memTb} B/khoa (&#36;{fmt(memTb / memGcra, 1)}x) | cum ~&#36;{fmt(tbClusterGiB, 2)} GiB (~$&#36;{fmtInt(tbClusterGiB * usdPerGiB)}/thang)&#96;);
  console.log(&#96;  Sliding Log (ZSET 100)  : &#36;{encZ100.padEnd(8)} | &#36;{fmtInt(memZ100)} B/khoa (&#36;{fmt(memZ100 / memGcra, 1)}x) | duoi nguong 128 -&gt; listpack&#96;);
  if (CFG.limitPerWindow === 150) {
    console.log(&#96;  Sliding Log (ZSET 150)  : &#36;{encZ150.padEnd(8)} | &#36;{fmtInt(memZ150)} B/khoa (&#36;{fmt(memZ150 / memGcra, 1)}x) | vuot 128 -&gt; skiplist! tran te nhat ~&#36;{fmt(zClusterGiB, 1)} GiB (~$&#36;{fmtInt(zClusterGiB * usdPerGiB)}/thang)&#96;);
  } else {
    console.log(&#96;  Sliding Log (ZSET 150)  : &#36;{encZ150.padEnd(8)} | &#36;{fmtInt(memZ150)} B/khoa (&#36;{fmt(memZ150 / memGcra, 1)}x) | vuot 128 -&gt; skiplist!&#96;);
    const tag = zLimMeasured ? &#96;do that &#36;{CFG.limitPerWindow} muc&#96; : &#96;ngoai suy tuyen tinh&#96;;
    console.log(&#96;  Sliding Log (ZSET &#36;{CFG.limitPerWindow})  : &#36;{(encZLim || 'skiplist').padEnd(8)} | &#36;{fmtInt(zBytesPerKey)} B/khoa (&#36;{fmt(zBytesPerKey / memGcra, 1)}x) | &#36;{tag}! tran te nhat ~&#36;{fmt(zClusterGiB, 1)} GiB (~$&#36;{fmtInt(zClusterGiB * usdPerGiB)}/thang)&#96;);
  }

  // [1B] 5 algorithms on 3 scenarios (LIMIT=10, W=10s)
  const L = 10, W = 10_000, T = W / L;
  const makeAlgos = () =&gt; ({
    'Fixed Window': (() =&gt; { const m = new Map(); return (ts) =&gt; { const w = Math.floor(ts / W); const c = m.get(w) || 0; if (c &lt; L) { m.set(w, c + 1); return true; } return false; }; })(),
    'Sliding Log': (() =&gt; { const a = []; return (ts) =&gt; { while (a.length &amp;&amp; a[0] &lt;= ts - W) a.shift(); if (a.length &lt; L) { a.push(ts); return true; } return false; }; })(),
    'Sliding Counter': (() =&gt; { const m = new Map(); return (ts) =&gt; { const w = Math.floor(ts / W); const el = ts - w * W; const prev = m.get(w - 1) || 0; const cur = m.get(w) || 0; if (prev * (1 - el / W) + cur &lt; L) { m.set(w, cur + 1); return true; } return false; }; })(),
    'Token Bucket(B=10)': (() =&gt; { let tok = L, last = 0, rate = L / W; return (ts) =&gt; { tok = Math.min(L, tok + (ts - last) * rate); last = ts; if (tok &gt;= 1) { tok -= 1; return true; } return false; }; })(),
    'GCRA (B=10)': (() =&gt; { let tat = 0; return (ts) =&gt; { const nt = Math.max(tat, ts) + T; if (nt - L * T &lt;= ts) { tat = nt; return true; } return false; }; })(),
    [&#96;GCRA (B=&#36;{CFG.tightBurst})&#96;]: (() =&gt; { let tat = 0; return (ts) =&gt; { const nt = Math.max(tat, ts) + T; if (nt - CFG.tightBurst * T &lt;= ts) { tat = nt; return true; } return false; }; })(),
  });
  const sc1 = [...Array.from({ length: 10 }, (_, i) =&gt; 9_800 + i * 15), ...Array.from({ length: 10 }, (_, i) =&gt; 10_010 + i * 15)];
  const sc2 = [...Array.from({ length: 10 }, (_, i) =&gt; 100 + i * 20), ...Array.from({ length: 10 }, (_, i) =&gt; 12_000 + i * 20)];
  const sc3 = [...Array.from({ length: 10 }, (_, i) =&gt; 0 + i * 15), ...Array.from({ length: 10 }, (_, i) =&gt; 1_000 + i * 500)];
  const runSc = (times) =&gt; {
    const out = {};
    for (const [name, fn] of Object.entries(makeAlgos())) {
      const passed = [];
      for (const t of times) if (fn(t)) passed.push(t);
      let max1s = 0;
      for (let i = 0; i &lt; passed.length; i++) { let j = i; while (j &lt; passed.length &amp;&amp; passed[j] - passed[i] &lt; 1000) j++; if (j - i &gt; max1s) max1s = j - i; }
      out[name] = &#96;&#36;{passed.length}/20(1s:&#36;{max1s})&#96;;
    }
    return out;
  };
  const r1 = runSc(sc1), r2 = runSc(sc2), r3 = runSc(sc3);
  console.log(&#96;[1B] Doi dau 5 thuat toan (LIMIT=10, W=10s, TIGHT_BURST=&#36;{CFG.tightBurst}) — format: qua/20(max1s):&#96;);
  for (const name of Object.keys(r1)) console.log(&#96;  &#36;{name.padEnd(19)} | Boundary: &#36;{r1[name].padEnd(12)} | FrontLoaded: &#36;{r2[name].padEnd(12)} | MicroBurst: &#36;{r3[name]}&#96;);

  // [1C] Cost-Weighted GCRA on 1 Redis key
  await redis.del('rl:{u_pulse}:cw');
  const cwSeq = [
    { t: 10_000, ep: 'GET /v1/problems', cost: 1 },
    { t: 10_100, ep: 'POST /v1/judge/run', cost: 3 },
    { t: 10_200, ep: 'POST /v1/ai/hint', cost: 5 },
    { t: 10_400, ep: 'POST /v1/ai/hint', cost: 5 },
    { t: 14_500, ep: 'POST /v1/ai/hint', cost: 5 },
  ];
  console.log('[1C] Cost-Weighted GCRA tren 1 khoa Redis {u_pulse} (T=1000ms, B=10, Retry-After RFC 9110 = ceil(waitMs/1000)):');
  for (const step of cwSeq) {
    const [allowed, rem, waitMs, newTat] = await redis.eval(GCRA_LUA, 1, 'rl:{u_pulse}:cw', 1000, 10, step.cost, step.t, 1);
    const raSec = waitMs &gt; 0 ? Math.ceil(waitMs / 1000) : 0;
    const status = allowed === 1 ? '200 OK ' : &#96;429 NO (wait=&#36;{waitMs}ms, Retry-After=&#36;{raSec}s)&#96;;
    console.log(&#96;  t=&#36;{String(step.t - 10_000).padStart(4)}ms | &#36;{step.ep.padEnd(18)} (cost=&#36;{step.cost}) -&gt; &#36;{status} | TAT=&#36;{newTat - 10_000} | con=&#36;{rem}&#96;);
  }
}

// Gates 2, 3, and 4 continue in chay/sysd-5-5-lab/02-loi-giai-tham-khao.mjs:
// - giaiCua2RedisLua(): 80k QPS EVAL vs EVALSHA bandwidth, 50-conn race (Naive vs WATCH vs Lua),
//   orphan PTTL=-1 self-heal, SCRIPT FLUSH (NOSCRIPT vs defineCommand vs FCALL), 3-node clock skew &amp; -90s NTP clamp
// - giaiCua3PhanTan(): 4-node Local+Sync vs Quota Leasing (even &amp; skewed), 3 independent Redis 8.2.2 G-Counter CRDTs,
//   real TCP blackhole (:18706) Naive vs Circuit Breaker, 3-tier kill/restart (:18705) &amp; Bounded LRU (10,000 fake IPs)
// - giaiCua4DatDau(): 3-layer CPU model + 3 chained HTTP servers (:18708-&gt;:18709-&gt;:18710 + Redis :18707),
//   2-proxy chain (:18711-&gt;:18712-&gt;:18713) 5 modes + origin lock, campus NAT Wi-Fi &amp; IPv6 /64 on Redis :18714</code></pre>

<p>Real baseline output captured verbatim from running <code>node chay/sysd-5-5-lab/02-loi-giai-tham-khao.mjs</code> on the authoring machine (macOS arm64, Node v26.8.1, Redis 8.2.2 — exact millisecond timings, randomized skiplist byte counts, and async sync counts will vary slightly across runs):</p>

<div class="out">=== CUA 1 (BAI 5.1): THUAT TOAN, MEMORY USAGE THAT &amp; COST-WEIGHTED GCRA ===
[1A] Do MEMORY USAGE that (Redis 8.2.2) &amp; tran te nhat 20,000,000 khoa day limit=150 (+40B gia dinh, RF=2, $15/GiB):
  GCRA (1 TAT)            : int      | 48 B/khoa (1.0x) | cum ~3.28 GiB (~$49/thang)
  Token Bucket (Hash 2f)  : listpack | 64 B/khoa (1.3x) | cum ~3.87 GiB (~$58/thang)
  Sliding Log (ZSET 100)  : listpack | 1,840 B/khoa (38.3x) | duoi nguong 128 -&gt; listpack
  Sliding Log (ZSET 150)  : skiplist | 14,840 B/khoa (309.2x) | vuot 128 -&gt; skiplist! tran te nhat ~554.3 GiB (~$8,315/thang)
[1B] Doi dau 5 thuat toan (LIMIT=10, W=10s, TIGHT_BURST=3) — format: qua/20(max1s):
  Fixed Window        | Boundary: 20/20(1s:20) | FrontLoaded: 20/20(1s:10) | MicroBurst: 10/20(1s:10)
  Sliding Log         | Boundary: 10/20(1s:10) | FrontLoaded: 20/20(1s:10) | MicroBurst: 10/20(1s:10)
  Sliding Counter     | Boundary: 11/20(1s:11) | FrontLoaded: 13/20(1s:10) | MicroBurst: 10/20(1s:10)
  Token Bucket(B=10)  | Boundary: 10/20(1s:10) | FrontLoaded: 20/20(1s:10) | MicroBurst: 15/20(1s:10)
  GCRA (B=10)         | Boundary: 10/20(1s:10) | FrontLoaded: 20/20(1s:10) | MicroBurst: 15/20(1s:10)
  GCRA (B=3)          | Boundary: 3/20(1s:3)   | FrontLoaded: 6/20(1s:3)   | MicroBurst: 8/20(1s:3)
[1C] Cost-Weighted GCRA tren 1 khoa Redis {u_pulse} (T=1000ms, B=10, Retry-After RFC 9110 = ceil(waitMs/1000)):
  t=   0ms | GET /v1/problems   (cost=1) -&gt; 200 OK  | TAT=1000 | con=9
  t= 100ms | POST /v1/judge/run (cost=3) -&gt; 200 OK  | TAT=4000 | con=6
  t= 200ms | POST /v1/ai/hint   (cost=5) -&gt; 200 OK  | TAT=9000 | con=1
  t= 400ms | POST /v1/ai/hint   (cost=5) -&gt; 429 NO (wait=3600ms, Retry-After=4s) | TAT=9000 | con=0
  t=4500ms | POST /v1/ai/hint   (cost=5) -&gt; 200 OK  | TAT=14000 | con=0

=== CUA 2 (BAI 5.2): REDIS LUA NGUYEN TU, EVALSHA/FCALL &amp; DONG HO NTP ===
[2A] Bang thong tai 80,000 QPS (script=1269B + 64B khung):
  Raw EVAL: 101.70 MiB/s (~814 Mibps) vs EVALSHA: 7.93 MiB/s (~63 Mibps) -&gt; tiet kiem 92.2%
  Race 50 ket noi (LIMIT=10):
    Naive GET-&gt;SET   : qua=50/50 (VUOT 5.00x, gia tri ket=1) | 11.86 ms
    WATCH/MULTI/EXEC : qua=10/50 | 346 luot thu (296 retry) | 20.81 ms
    Lua EVALSHA      : qua=10/50 | 50 luot (0 retry) | 1.90 ms
  Khoa mo coi INCR+crash : truoc PTTL=-1ms (vinh vien!) -&gt; sau Lua tu chua lanh PTTL=60000ms
[2B] Kiem chung SCRIPT FLUSH SYNC:
  Raw EVALSHA -&gt; "NOSCRIPT No matching script. Please use EVAL." | defineCommand auto-reload -&gt; allowed=1 | Redis Function FCALL -&gt; allowed=1
[2C] Dong ho lech (0/+3000/-3000ms, 8 req): App-Clock qua=4/8 vs 1-Clock Redis TIME qua=5/8
  Nhay lui NTP -90s : Khong kep -&gt; #4 ok=0(wait=91000ms, RA=91s), #5(+1s) ok=0(wait=90000ms)
                      Co kep+ghi-&gt; #4 ok=0(wait=1000ms, clamped=1), #5(+1s) ok=1(wait=0ms, phuc hoi sau 1s!)

=== CUA 3 (BAI 5.3): DA NUT, 3 REDIS DA VUNG CRDT &amp; CIRCUIT BREAKER ===
[3A] 4 app node chung 1 Redis (LIMIT=100, 180 req, LEASE_CHUNK=10):
  Central Sync        : qua=100/180 (lech 0.0%) | 180 lenh Redis | p99=0.114 ms
  Local+Sync (50ms)   : qua=118/180 (vuot +18) | 28 lenh (-84.4%) | p99=0.001 ms
  Local+Sync (200ms)  : qua=160/180 (vuot +60) | 8 lenh (-95.6%) | p99=0.001 ms
  Leasing (deu tai)   : qua=100/180 (vuot 0) | 14 lenh (-92.2%) | stranded=0
  Leasing (lech tai)  : qua=73/180 (chan oan 27) | 11 lenh | stranded=27
[3B] 3 Redis 8.2.2 doc lap SG/US/EU (GLOBAL_LIMIT=60, SYNC=60ms, WAN_1WAY=90ms):
  Chia cung (20/vung) : 1-vung SG qua=20/60 (chan oan 40 = 66.7%!)
  Doc lap (khong sync): 3-vung qua=120/120 (vuot +60 = +100.0%!)
  G-Counter CRDT Sync : 1-vung SG qua=60/60 (0 chan oan) | 3-vung qua=78/120 (vuot +18) | 7 vong WAN
  Hoi tu 3 Hash (KHOP 100%): SG={"SG":"26","US":"26","EU":"26"} | nguoc thu tu US=25-&gt;25, US=10-&gt;25
[3C] TCP Blackhole (:18706, 12 req) &amp; 3 hang endpoint (Redis :18705):
  Naive Fail-Open (200ms) : 12 lan goi Redis | tong 2,210.7 ms
  Circuit Breaker (30ms)  : 3 lan goi -&gt; OPEN | local qua=4/12 | tong 61.2 ms (nhanh hon 36.1x)
  Redis UP (Tier 3) : 4x200/2x429/0x503 | Redis DOWN -&gt; T1(Read/FailOpen)=3x200/3x429/0x503, T2(AI/StrictLocal)=1x200/5x429/0x503, T3(Billing/FailClosed)=0x200/0x429/6x503 | Redis BACK (T3)=4x200/2x429/0x503
  Bounded LRU (tran=500) : bom 10,000 IP gia -&gt; Map.size=500 (chong OOM Exited 137)

=== CUA 4 (BAI 5.4): 3 TANG CHAN, CHUOI 2 PROXY, NAT WI-FI &amp; IPV6 /64 ===
[4A] Mo hinh tai nguyen 3 tang (gia dinh nginx=0.08ms, app=1.5ms, bao=1.2KB/req, VPS=4 vCPU, ATTACK=25,000 + LEGIT=600 QPS):
  Chan tai Edge (CF) : VPS in=5.8 Mbps | CPU ~0.95 core | Redis=600 ops/s
  Chan tai GW (nginx): VPS in=245.8 Mbps | CPU ~2.95 core (con du) | Redis=600 ops/s
  Chan tai App (Node): VPS in=245.8 Mbps | CPU ~40.45 core (1,011% CPU -&gt; SAP VPS!) | Redis=25,600 ops/s
  Chuoi 3 HTTP server (:18708-&gt;:18709-&gt;:18710, EDGE_LIMIT=6, 31 req):
    Cham tang: Edge=31 | GW=19 | App=15 | RedisLua=15 -&gt; loc 16/31 (51.6%) truoc App!
    Ket qua  : Bot403=8 | Spam(Edge=4,App=4) | Body413=4 | FreeAI(1x200/0xEdge429/3xApp429) | ProAI(4x200/0xEdge429/1xApp429)
[4B] Chuoi 2 proxy that (CF :18711 -&gt; nginx :18712 -&gt; App :18713, LIMIT=3):
  1. trust proxy=false : App thay 172.18.0.2 -&gt; User B bi 429 (CHET OAN!)
  2. trust proxy=1     : App thay 172.70.10.5 (Cloudflare!) -&gt; User B bi 429 (CHET OAN!)
  3. trust proxy=true  : Attacker gia XFF lot 6/6 (QUA MAT RATE LIMIT!)
  4. trust proxy=2 (ho): Bypass ban thang nginx lot 6/6 (BYPASS CLOUDFLARE!)
  5. TrustedCIDR+Khoa  : Bypass=6x403 | Nhoi 2 IP gia qua CF van boc chuan 198.51.100.200 (3x200/3x429)
[4C] NAT Wi-Fi (30 SV + 1 scraper chung 203.0.113.88) &amp; IPv6 /64 (Redis :18714):
  Wi-Fi NAT : IP-only chan oan=30/30 (100.0%) vs Da chieu chan oan=0/30 (0.0%, scraper 10 qua/5 chan)
  IPv6 (20 IP cung /64, LIMIT=5) : /128 lot=20/20 vs chuan hoa 2001:0db8:cafe:1234::/64 -&gt; 5 qua / 15 chan

KET LUAN: PulseAPI da qua du 4 cua Chuong 5 bang so do chay that tren Redis 8.2.2 + HTTP + TCP!</div>

<p>Now push the exact same script through the <strong>5-dimension stress scenario</strong> (<code>50M</code> active keys, <code>limit=500</code> — measured directly with <code>MEMORY USAGE</code> on a 500-entry ZSET, ultra-tight <code>TIGHT_BURST=1</code>, small <code>LEASE_CHUNK=2</code>, slower <code>WAN_ONEWAY_MS=150</code>, massive <code>ATTACK_QPS=80,000</code>, and stricter <code>EDGE_LIMIT=4</code>):</p>

<pre><code class="language-bash">ACTIVE_KEYS=50000000 LIMIT_PER_WINDOW=500 TIGHT_BURST=1 LEASE_CHUNK=2 WAN_ONEWAY_MS=150 ATTACK_QPS=80000 EDGE_LIMIT=4 node chay/sysd-5-5-lab/02-loi-giai-tham-khao.mjs</code></pre>

<div class="out">[1A] Do MEMORY USAGE that (Redis 8.2.2) &amp; tran te nhat 50,000,000 khoa day limit=500 (+40B gia dinh, RF=2, $15/GiB):
  GCRA (1 TAT)            : int      | 48 B/khoa (1.0x) | cum ~8.20 GiB (~$123/thang)
  Token Bucket (Hash 2f)  : listpack | 64 B/khoa (1.3x) | cum ~9.69 GiB (~$145/thang)
  Sliding Log (ZSET 150)  : skiplist | 15,320 B/khoa (319.2x) | vuot 128 -&gt; skiplist!
  Sliding Log (ZSET 500)  : skiplist | 46,488 B/khoa (968.5x) | do that 500 muc! tran te nhat ~4,333.3 GiB (~$64,999/thang)
…
  GCRA (B=1)          | Boundary: 1/20(1s:1)   | FrontLoaded: 2/20(1s:1)   | MicroBurst: 6/20(1s:1)
…
[3A] 4 app node chung 1 Redis (LIMIT=100, 180 req, LEASE_CHUNK=2):
  Leasing (deu tai)   : qua=100/180 (vuot 0) | 54 lenh (-70.0%) | stranded=0
  Leasing (lech tai)  : qua=97/180 (chan oan 3) | 51 lenh | stranded=3
[3B] 3 Redis 8.2.2 doc lap SG/US/EU (GLOBAL_LIMIT=60, SYNC=60ms, WAN_1WAY=150ms):
  G-Counter CRDT Sync : 1-vung SG qua=60/60 (0 chan oan) | 3-vung qua=93/120 (vuot +33) | 7 vong WAN
  Hoi tu 3 Hash (KHOP 100%): SG={"SG":"31","US":"31","EU":"31"} | nguoc thu tu US=25-&gt;25, US=10-&gt;25
…
[4A] Mo hinh tai nguyen 3 tang (gia dinh nginx=0.08ms, app=1.5ms, bao=1.2KB/req, VPS=4 vCPU, ATTACK=80,000 + LEGIT=600 QPS):
  Chan tai Edge (CF) : VPS in=5.8 Mbps | CPU ~0.95 core | Redis=600 ops/s
  Chan tai GW (nginx): VPS in=773.8 Mbps | CPU ~7.35 core (QUA TAI CPU!) | Redis=600 ops/s
  Chan tai App (Node): VPS in=773.8 Mbps | CPU ~127.35 core (3,184% CPU -&gt; SAP VPS!) | Redis=80,600 ops/s
  Chuoi 3 HTTP server (:18708-&gt;:18709-&gt;:18710, EDGE_LIMIT=4, 31 req):
    Cham tang: Edge=31 | GW=16 | App=12 | RedisLua=12 -&gt; loc 19/31 (61.3%) truoc App!
    Ket qua  : Bot403=8 | Spam(Edge=6,App=2) | Body413=4 | FreeAI(1x200/0xEdge429/3xApp429) | ProAI(4x200/1xEdge429/0xApp429)</div>

<p><strong>Reading the four decision flips between baseline and stress:</strong></p>
<ul>
  <li><strong>Gate 1 RAM cliff &amp; burst control:</strong> Measuring a real 500-entry ZSET directly via <code>MEMORY USAGE</code> yields <code>46,488 B/key</code> (<code>968.5×</code> GCRA). Scaling to <code>50M</code> keys keeps GCRA at an affordable <code>~8.20 GiB (~&#36;123/month)</code> while Sliding Log <code>skiplist</code> reaches a <em>worst-case ceiling</em> (if every key is full at 500 entries, +40 B assumed overhead, <code>RF=2</code>) of <code>~4,333.3 GiB (~&#36;64,999/month)</code>. Tightening <code>TIGHT_BURST=1</code> clamps every scenario to strictly <code>1 req/s</code> (<code>1s:1</code>).</li>
  <li><strong>Gate 3 Leasing chunk vs WAN physics:</strong> Shrinking <code>LEASE_CHUNK</code> from <code>10</code> to <code>2</code> rescues skewed traffic — cutting stranded false blocks from <code>27</code> down to just <code>3</code> (<code>97/180</code> passed) — at the price of raising Redis commands from <code>11</code> to <code>51</code>. Meanwhile, raising one-way WAN delay from <code>90 ms</code> to <code>150 ms</code> widens 3-region CRDT overshoot from <code>+18</code> to <code>+33</code> (still converging <code>100%</code> across all 3 Redis hashes) — proving physics (<code>WAN_1WAY</code>), not just sync interval, sets your multi-region overshoot floor.</li>
  <li><strong>Gate 4 CPU tipping point &amp; Edge ceiling trap:</strong> At <code>80,000</code> attack QPS (modeled at <code>1.2 KB/req</code> → <code>773.8 Mbps</code>), even Gateway nginx tips over a 4-vCPU VPS (<code>7.35 cores</code> → <code>QUA TAI CPU!</code>), making Edge filtering non-negotiable. And lowering <code>EDGE_LIMIT</code> from <code>6</code> to <code>4</code> raises pre-App filtering to <code>61.3%</code> (<code>19/31</code>) — and splitting Edge vs App <code>429</code> counters proves directly in the output that <code>ProAI</code> flips from <code>(4x200/0xEdge429/1xApp429)</code> to <code>(4x200/1xEdge429/0xApp429)</code> while <code>FreeAI</code> stays at <code>0xEdge429</code>! Because Edge never exempts unauthenticated <code>x-api-key</code> headers, the 5th Pro AI request is cut at Edge (<code>App=12</code> instead of <code>15</code>), proving your Edge per-IP ceiling must stay higher than your top paid tier's per-IP burst.</li>
</ul>

<h3>🚀 Stretch challenges (for going deeper)</h3>
<ul>
  <li><strong>Stretch 1 — Dynamic flush threshold for Local+Sync:</strong> Modify <code>runLocalSync()</code> inside <code>chay/sysd-5-5-lab/02-loi-giai-tham-khao.mjs</code> so each node also flushes early whenever <code>localDelta[n] &gt;= Math.max(1, Math.floor((limit - localKnown[n]) / nodes))</code>. Measure how much overshoot drops on the <code>200 ms</code> sync interval compared to the baseline <code>+60</code>.</li>
  <li><strong>Stretch 2 — Dual IPv6 <code>/64</code> + <code>/56</code> prefix-delegation defense:</strong> Extend <code>giaiCua4DatDau()</code> (part <code>[4C]</code>) against IPv6 <strong>prefix delegation</strong> (where an ISP assigns a home router an entire <code>/56</code> block containing 256 <code>/64</code> subnets, letting an attacker rotate across 8 different <code>/64</code> subnets inside <code>2001:db8:cafe:1200::/56</code>). Add a coarse anonymous <code>/56</code> bucket alongside the standard <code>/64</code> bucket and verify the attacker is stopped while normal users stay unaffected.</li>
  <li><strong>Stretch 3 — Shadow / Dark-launch mode with <code>blocked_by_layer</code> telemetry:</strong> Add a <code>DRY_RUN=1</code> flag to <code>02-loi-giai-tham-khao.mjs</code> Gate 4 so Edge/Gateway/App log structured JSON lines (<code>{ layer, policy, keyHash, action: "would_block" }</code> without exposing internal headers to clients) and return <code>200</code> — mirroring how Stripe rolls out new rate-limit rules safely before enforcing <code>429</code>.</li>
</ul>

<h3>🛠 Milestone 5: Distributed Rate Limiting &amp; Traffic Defense Dossier + ADR-006 for your project</h3>
<p>Extend your existing <code>my-system-design-portfolio/</code> Git repository (tagged <code>milestone-4</code> in <a href="/courses/system-design/learn?lessonSlug=sysd-4-5-lab">Lab 4</a>) by designing the complete <strong>distributed rate-limiting and traffic-defense architecture</strong> (algorithm &amp; RAM sizing → atomic Redis Lua/Functions &amp; clock safety → multi-node/multi-region &amp; 3-tier Circuit Breaker → 3-layer Edge/Gateway/App &amp; real-IP chain) for <strong>your registered course project from <a href="/courses/system-design/learn?lessonSlug=sysd-0-8-bat-dau-tai-day">Lesson 0.8</a></strong>:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Layer 1 · docs/05-distributed-rate-limiter.md</span><span class="lz-v">Complete Chapter 5 design doc for your project: endpoint cost table (<code>cost = 1/3/5+</code>), Redis RAM sizing at 10× scale, atomic GCRA Lua script + <code>TIME</code>/NTP clamp, multi-node/multi-region sync choice, 3-tier failure matrix (Fail-open / Strict local / Fail-closed), and 3-layer Cloudflare → nginx → App policy table.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 2 · prototypes/05-chapter5-ratelimiter.mjs</span><span class="lz-v">Runnable Node.js + Redis 8 (via <code>cong-cu/redis-tam.mjs</code> or local Docker Redis) script proving your project's Cost-Weighted GCRA Lua, 3-tier failure behavior, Bounded LRU, and 2-proxy real-IP extraction.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 3 · prototypes/05-chapter5-ratelimiter.txt</span><span class="lz-v">Verbatim terminal output from running your prototype under both normal load and 3×–10× attack/stress parameters.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 4 · docs/12-adrs/006-distributed-rate-limiting-and-edge-defense.md</span><span class="lz-v">One-page ADR locking in why you picked GCRA over Sliding Log ZSET, <code>EVALSHA</code>/<code>FCALL</code>, your multi-node/region strategy, 3-tier fail-open/closed boundaries, and Trusted-CIDR + origin firewall lock — with numeric revisit triggers.</span></div>
</div>

<p><strong>What Milestone 5 means for each registered course topic:</strong></p>
<table>
  <thead>
    <tr><th>Registered topic (from Lesson 0.8)</th><th>Cost-Weighted GCRA &amp; Lua (5.1–5.2)</th><th>Multi-node &amp; 3-tier Circuit Breaker (5.3)</th><th>3-layer Edge/GW/App &amp; NAT/IPv6 (5.4)</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>1. LabFlow AI at scale (Default)</strong></td><td>Cost-Weighted GCRA per <code>userId</code>: <code>GET /labs</code> (<code>cost=1</code>), <code>POST /bookings</code> (<code>cost=3</code>), <code>POST /ai/assistant</code> (<code>cost=5</code> + daily spend cap), 1 key <code>{u_id}</code> with Redis <code>TIME</code> + NTP clamp</td><td>Tier 1 room catalog (fail-open Bounded LRU), Tier 2 AI assistant &amp; login (strict local cap), Tier 3 booking/IoT admin token (fail-closed <code>503</code>); Local+Sync for hot sensor ingest</td><td>Edge blocks bot scrapers &amp; broad IPv6 <code>/64</code>; nginx locks origin + <code>client_max_body_size</code> for lab PDFs; multi-dim limits protect 300+ students sharing FPTU campus NAT Wi-Fi</td></tr>
    <tr><td><strong>2. Online learning &amp; student community</strong></td><td>GCRA on <code>GET /lessons</code> (<code>cost=1</code>), <code>POST /comments</code> (<code>cost=2</code>), <code>POST /ai/explain</code> (<code>cost=5</code>); <code>EVALSHA</code> + <code>PTTL=-1</code> self-heal</td><td>3-region G-Counter CRDT if serving global learners; Circuit Breaker keeps video/lesson reads serving (Tier 1) while tightening AI tutor (Tier 2) and failing closed on voucher redeem (Tier 3)</td><td>Cloudflare Edge absorbs crawler storms; nginx enforces <code>set_real_ip_from</code> Cloudflare CIDRs + origin lock; authenticated <code>userId</code> prevents dorm Wi-Fi false <code>429</code>s</td></tr>
    <tr><td><strong>3. Event ticketing &amp; clinic booking</strong></td><td>Tight GCRA (<code>B=2–3</code>) on seat-hold &amp; search endpoints to blunt flash-sale micro-bursts; zero ZSET <code>skiplist</code> RAM blowup during presales</td><td>Quota Leasing with small chunks on balanced ticket gateways; Tier 3 fail-closed <code>503</code> on payment/seat-lock endpoints so Redis outage never permits bot scraping</td><td>Edge WAF + Waiting Room (previewing Ch9) absorb volumetric spikes before VPS; Trusted CIDR + IPv6 <code>/64</code> stops scalpers rotating residential IPv6 addresses</td></tr>
    <tr><td><strong>4. Food delivery &amp; table booking</strong></td><td>Cost-Weighted GCRA separating cheap menu browse (<code>cost=1</code>) from heavy route/ETA calculation &amp; order placement (<code>cost=4</code>)</td><td>Local+Sync on hot merchant menu keys; Circuit Breaker (<code>30 ms</code> timeout) prevents silent Redis hang from stalling checkout; Tier 3 fail-closed on promo-code redemption</td><td>Edge drops scraper bots; nginx caps upload/webhook body size; multi-dim <code>userId</code> + restaurant-Wi-Fi-friendly NAT IP limits prevent lunch-rush false blocks</td></tr>
    <tr><td><strong>5. Multi-user URL shortener &amp; file sharing</strong></td><td>Cost-Weighted GCRA: redirect lookup (handled at Edge/L1), link create (<code>cost=2</code>), deep phishing re-scan trigger (<code>cost=5</code>); <code>FCALL</code> surviving <code>SCRIPT FLUSH</code></td><td>Multi-region G-Counter CRDT for global link-creation quotas; Bounded LRU (<code>maxKeys</code> cap) preventing OOM <code>Exited 137</code> during 404/create floods</td><td>3-layer Cloudflare → nginx → Express with locked origin firewall, Trusted-CIDR extraction, and IPv6 <code>/64</code> + <code>/56</code> anonymous caps alongside <code>eTLD+1</code> velocity</td></tr>
    <tr><td><strong>6. Self-chosen topic (e.g. SWP391)</strong></td><td>Classify every API route by CPU/DB/LLM cost (<code>1–5+</code>), size GCRA Redis RAM vs ZSET, and write one atomic Lua script using Redis <code>TIME</code> + NTP clamp</td><td>Define your 3 failure tiers (Fail-Open / Strict Local / Fail-Closed), configure <code>commandTimeout</code> + <code>enableOfflineQueue: false</code> + Circuit Breaker + Bounded LRU</td><td>Map Edge vs nginx vs App responsibilities, verify 2-proxy real-IP extraction with origin lock, and separate authenticated <code>userId</code> from shared NAT Wi-Fi &amp; IPv6 <code>/64</code></td></tr>
  </tbody>
</table>

<p>Add these new Milestone 5 files directly alongside <code>milestone-0</code> through <code>milestone-4</code> inside <code>my-system-design-portfolio/</code> <em>(illustrative directory tree — not executed by Node; populate with your own project's numbers, not PulseAPI's)</em>:</p>

<pre><code class="language-text">my-system-design-portfolio/
  README.md                                                      # Update milestone table: check off Milestone 5
  docs/
    00-overview.md                                               # From Milestone 0
    01-capacity-cost-slo.md                                      # From Milestone 1
    02-scaling-evolution.md                                      # From Milestone 2
    03-building-blocks.md                                        # From Milestone 3
    04-url-shortener-and-links.md                                # From Milestone 4
    05-distributed-rate-limiter.md                               # NEW: GCRA cost table, Lua/FCALL, multi-region CRDT, 3-tier CB &amp; 3-layer Edge/GW/App
    12-adrs/
      001-stage1-single-vps-r2.md                                # From Milestone 0
      002-chapter1-slo-cost-budget.md                            # From Milestone 1
      003-scaling-stage-no-premature-sharding.md                 # From Milestone 2
      004-building-blocks-db-cache-queue-storage-id.md           # From Milestone 3
      005-shareable-links-redirect-analytics-anti-abuse.md       # From Milestone 4
      006-distributed-rate-limiting-and-edge-defense.md          # NEW: GCRA vs ZSET, Redis TIME + NTP clamp, 3-tier CB &amp; Trusted-CIDR origin lock
  prototypes/
    00-chapter0-audit.mjs                                        # From Milestone 0
    01-chapter1-audit.mjs                                        # From Milestone 1
    02-chapter2-evolution.mjs                                    # From Milestone 2
    03-chapter3-blocks.mjs                                       # From Milestone 3
    04-chapter4-shortener.mjs                                    # From Milestone 4
    05-chapter5-ratelimiter.mjs                                  # NEW: Runnable Chapter 5 verification for your project
    05-chapter5-ratelimiter.txt                                  # NEW: Real output (baseline + stress run)</code></pre>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Size RAM &amp; pick GCRA (5.1)</div><div class="lz-nsub">Assign endpoint cost weights (<code>1/3/5</code>), compare GCRA vs ZSET <code>skiplist</code> RAM, and enforce RFC 9110 whole-second <code>Retry-After</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Atomic Lua &amp; clock guard (5.2)</div><div class="lz-nsub">Deploy Cost-Weighted GCRA via <code>EVALSHA</code>/<code>FCALL</code> with <code>SET PX</code>, <code>redis.call('TIME')</code>, and write-back NTP rollback clamping.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Sync, CRDT &amp; 3-tier CB (5.3)</div><div class="lz-nsub">Pick Local+Sync/Leasing/CRDT by scale, wire a 3-state Circuit Breaker (<code>enableOfflineQueue: false</code>) + Bounded LRU across 3 endpoint tiers.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">3 layers, origin lock &amp; tag <code>milestone-5</code></div><div class="lz-nsub">Split Edge/nginx/App rules, enforce Trusted-CIDR + origin lock + NAT/IPv6 <code>/64</code>, commit <code>ADR-006</code> + prototype, and run <code>git tag milestone-5</code>.</div></div></div>
</div>

<div class="callout ok"><p><strong>🎯 Done when (Project Milestone 5):</strong></p>
<ul>
  <li>Your repository contains <code>docs/05-distributed-rate-limiter.md</code>, <code>docs/12-adrs/006-distributed-rate-limiting-and-edge-defense.md</code>, and <code>prototypes/05-chapter5-ratelimiter.mjs</code> + <code>.txt</code>.</li>
  <li>Your prototype runs cleanly against real Redis 8 (via <code>cong-cu/redis-tam.mjs</code> or Docker) and prints real measurements for Cost-Weighted GCRA, 3-tier Circuit Breaker behavior, Bounded LRU, and 2-proxy real-IP extraction.</li>
  <li><code>ADR-006</code> explicitly documents rejected designs (ZSET Sliding Log above 128, non-atomic <code>GET → SET</code>, hard <code>LIMIT/3</code> regional split, naive fail-open without Circuit Breaker, <code>trust proxy = 1</code>, IP-only NAT limits) with numeric revisit triggers, and <code>git tag milestone-5</code> is created.</li>
</ul></div>

<h3>How companies actually do this</h3>
<p>In production engineering teams, <strong>Stripe Engineering's 2017 architecture</strong> (<em>"Scaling your API with rate limiters"</em>) popularized running Redis-backed rate limiters and load shedders with <strong>dark launch (shadow / dry-run mode)</strong> and <strong>fail-open</strong> resilience so nobody ships strict <code>429</code> enforcement blind on Day 1. First, roll out every new policy in shadow mode for 24–72 hours, logging structured telemetry (<code>blocked_by_layer</code>, <code>policy_id</code>, hashed key) to catch false positives on corporate NATs, payment webhooks, or monitoring health checks before flipping enforcement on. Second — as a <strong>practical Redis deployment recommendation of this lesson</strong> (not part of Stripe's 2017 post) — isolate rate-limiting Redis onto a <strong>dedicated instance/cluster</strong> separate from general cache (never share with an <code>allkeys-lru</code> cache, where cache churn silently evicts active limiter keys and disables protection!). On that dedicated instance, choose either <code>noeviction</code> (a widely used choice for rate-limit Redis: refusing writes with OOM instead of silently evicting counters and opening holes in protection, paired with early <code>used_memory / maxmemory</code> alerts and your Circuit Breaker) or <code>volatile-ttl</code> (if you prefer evicting soonest-expiring keys over OOM errors under extreme pressure). Third, when using Redis Functions (<code>FCALL</code>) on Redis Cluster, CI/CD loads the library onto <em>every</em> master shard (and into the bootstrap hook for newly added shards), and a scheduled job keeps nginx's <code>set_real_ip_from</code> Cloudflare CIDR list automatically up to date. You will dive deeper into dedicated network-layer DDoS mitigation, Kong/Envoy API Gateways, formal distributed consensus, and k6 load testing when the <em>DDoS Protection</em>, <em>API Gateway with Kong</em>, <em>Distributed Systems</em>, and <em>Performance &amp; Load Testing</em> courses are fully published. Next, lock in Chapter 5 with <a href="/courses/system-design/learn?lessonSlug=sysd-5-6-quiz">Lesson 5.6 — Chapter 5 Quiz</a>, then move straight into <a href="/courses/system-design/learn?lessonSlug=sysd-6-1-mo-hinh-feed">Chapter 6 — Case Study: News Feed and Notifications</a> (and track progress on the <a href="/roadmap/system-design">System Design Roadmap</a> or <a href="/roadmap/backend">Backend Roadmap</a>).</p>

<h3>What interviewers will ask</h3>
<ol>
  <li><strong>[Intern / Fresher] "Why not just use Redis <code>ZSET</code> (Sliding Log) or <code>INCR</code> + <code>EXPIRE</code> for our API rate limiter?"</strong> — <em>Model answer:</em> Two separate reasons backed by numbers: (1) On Redis 8.2.2, a ZSET with <code>150</code> entries flips from <code>listpack</code> (<code>1,840 B</code> at 100) to <code>skiplist</code> (<code>14,840 B</code> — <code>309.2×</code> a single-integer GCRA key at <code>48 B</code>), pushing the worst-case ceiling for 20M full keys (+40 B assumed overhead, <code>RF=2</code>) from <code>~3.28 GiB</code> to <code>~554.3 GiB</code>. (2) Splitting <code>INCR</code> and <code>EXPIRE</code> leaves permanent <code>PTTL = -1</code> orphan keys if the app crashes in between, permanently locking out users; even Fixed Window allows <code>2.00×</code> boundary bursts. Wrapping Cost-Weighted GCRA in one Lua <code>SET key newTat PX ttlMs</code> command solves memory, boundary bursts, and orphan TTL in 1 RTT. <em>Follow-up "why":</em> "Why must HTTP <code>Retry-After</code> be rounded up to whole seconds?" (RFC 9110 requires a non-negative decimal integer in seconds or an HTTP-date; returning <code>3600</code> ms tricks polite clients into sleeping for an hour!) <em>Common trap:</em> Saying "Redis is single-threaded so two separate commands from Node.js cannot race."</li>
  <li><strong>[Junior / 1–2 yrs] "Why did 50 concurrent requests leak 5× over a limit of 10 on Redis, and what happens if one app server's clock jumps backward by 90 seconds?"</strong> — <em>Model answer:</em> Because <code>GET</code> and <code>SET</code> are two separate network commands, 50 connections interleave between read and write — leaking <code>50/50</code> while locking the stored counter at <code>1</code>. <code>WATCH/MULTI/EXEC</code> fixes correctness (<code>10/50</code>) but explodes into <code>346</code> attempts (<code>296</code> wasted retries, <code>20.81 ms</code>), whereas atomic Lua <code>EVALSHA</code> runs in <code>50</code> calls / <code>0</code> retries / <code>1.90 ms</code> while saving <code>92.2%</code> bandwidth vs raw <code>EVAL</code> at <code>80,000 QPS</code>. Using <code>redis.call('TIME')</code> eliminates app-node clock skew, and clamping any <code>TAT</code> far in the future <em>plus writing the healed <code>TAT</code> back to Redis</em> lets users recover in <code>1 s</code> after a <code>-90 s</code> NTP rollback instead of being locked out for <code>91 s</code>. <em>Follow-up "why":</em> "What happens to <code>EVALSHA</code> right after a Redis restart or <code>SCRIPT FLUSH</code>?" (Raw <code>EVALSHA</code> fails with <code>NOSCRIPT</code>; use client auto-reload like <code>ioredis defineCommand</code> or Redis 7+ <code>FCALL</code> Functions persisted in RDB/AOF.) <em>Common trap:</em> Clamping <code>tat</code> in a local Lua variable on <code>429</code> without persisting the healed value back to Redis.</li>
  <li><strong>[Mid / 2–3 yrs] "We deployed across Singapore, US, and EU. Should we divide the global rate limit by 3, and how do we survive a silent Redis outage?"</strong> — <em>Model answer:</em> Never hard-split <code>LIMIT/3</code> — when traffic concentrates in Singapore, you falsely block <code>66.7%</code> (<code>40/60</code>) of legitimate users! Instead, use a <strong>G-Counter CRDT</strong> Hash in each region's local Redis (<code>HINCRBY</code> locally, periodically broadcast and merge via <code>max()</code>), scoped by <code>window_id</code> + TTL (since a pure G-Counter CRDT only grows and never expires on its own), giving <code>0%</code> single-region false blocks, local sub-millisecond reads, <code>100%</code> 3-Hash convergence even under out-of-order WAN packets, and bounded multi-region overshoot governed by <code>SYNC_MS + WAN_ONEWAY_MS</code>. For Redis outages, distinguish clean crashes from silent <strong>TCP blackholes</strong>: set <code>commandTimeout: 30 ms</code> + <code>enableOfflineQueue: false</code> behind a 3-state Circuit Breaker (cutting 12-req stall from <code>2,210.7 ms</code> to <code>61.2 ms</code> — <code>36.1×</code> faster), route Tier 1 reads to a <strong>Bounded LRU</strong> (preventing OOM <code>Exited 137</code>), tighten Tier 2 costly AI endpoints locally, and fail-closed <code>503</code> on Tier 3 billing/OTP. <em>Follow-up "why":</em> "When would you pick Quota Leasing over Local+Sync inside one region?" (When zero overshoot matters and traffic is fairly even across app nodes — under skewed load, large chunks strand tokens and cause false blocks!) <em>Common trap:</em> Saying "just fail-open everywhere" without mentioning TCP blackholes, AI spend exposure, or unbounded fallback Maps.</li>
  <li><strong>[Senior / 3+ yrs] "Walk through a 3-layer rate limiter on <code>Cloudflare → nginx → Express + Redis</code>. Why did <code>trust proxy = 1</code> break production, and how do you protect campus NAT Wi-Fi while stopping an IPv6 attacker?"</strong> — <em>Model answer:</em> At <code>80,000</code> attack QPS (modeled at <code>1.2 KB/req</code> → <code>773.8 Mbps</code>), blocking in App burns <code>127.35 cores</code> and even nginx hits <code>7.35 cores</code> on a 4-vCPU VPS — so volumetric/bot floods and broad IP ceilings belong at <strong>Edge (Cloudflare)</strong> (never exempting unauthenticated <code>x-api-key</code> headers!), oversized bodies (<code>413</code>) and Slowloris (<code>limit_conn</code>) at <strong>Gateway (nginx)</strong>, and plan-aware Cost-Weighted GCRA at <strong>App + Redis Lua</strong>. On a 2-hop chain, <code>trust proxy = 1</code> reads Cloudflare's edge IP (<code>172.70.10.5</code>), causing cascading <code>429</code>s across all users, while <code>trust proxy = 2</code> without an origin firewall lets attackers hit nginx directly and forge <code>X-Forwarded-For</code>. Fix both by locking origin to Cloudflare CIDRs/mTLS and stripping trusted proxy CIDRs right-to-left. Finally, separate authenticated <code>userId</code> buckets from a relaxed Edge IP ceiling (dropping campus NAT false blocks from <code>100%</code> to <code>0%</code>), and normalize IPv6 keys to <code>/64</code> (plus a coarse anonymous <code>/56</code> bucket against ISP prefix-delegation rotation). <em>Follow-up "why":</em> "Why does nginx <code>limit_conn</code> stop Slowloris but fail against HTTP/2 Rapid Reset (CVE-2023-44487)?" (Rapid Reset multiplexes thousands of <code>HEADERS → RST_STREAM</code> bursts inside a <em>single</em> TCP connection — it needs Edge mitigation, patched HTTP/2 implementations, and per-connection stream/request limits.) <em>Common trap:</em> Setting <code>app.set('trust proxy', true)</code> in Express, which blindly trusts the leftmost client-forged IP in <code>X-Forwarded-For</code>.</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><p><strong>Pacing note (full lab = 2–3 hours; do 1 gate per 15–20 min round):</strong> Each gate below equals one full lesson. Complete Round 1 (Step 1 + Gate 1) in 15–20 minutes, then take separate 15–20 minute rounds for Gate 2, Gate 3, Gate 4 + stress, and Milestone 5.</p><ol>
  <li><strong>Round 1 (15–20 min) — Expose bugs &amp; solve Gate 1:</strong> Run the buggy starter script <code>node chay/sysd-5-5-lab/01-khung-bat-dau.mjs</code>, list all four JSON blind spots, copy it to a working file, and implement Gate 1 (real Redis <code>MEMORY USAGE</code>, 5-algorithm showdown, Cost-Weighted GCRA).</li>
  <li><strong>Rounds 2–4 (15–20 min per gate) — Solve Gates 2, 3 &amp; 4:</strong> Fix Gate 2 (Lua race, <code>PTTL=-1</code>, <code>FCALL</code>, NTP clamp), Gate 3 (4-node sync/leasing, 3-Redis CRDT, TCP blackhole CB + Bounded LRU), and Gate 4 (3 HTTP servers, 2-proxy chain, NAT &amp; IPv6 <code>/64</code>), cross-checking each gate against <code>node chay/sysd-5-5-lab/02-loi-giai-tham-khao.mjs</code> (with <code>redis-server</code> on PATH).</li>
  <li><strong>Stress check (15 min):</strong> Run <code>ACTIVE_KEYS=50000000 LIMIT_PER_WINDOW=500 TIGHT_BURST=1 LEASE_CHUNK=2 WAN_ONEWAY_MS=150 ATTACK_QPS=80000 EDGE_LIMIT=4 node chay/sysd-5-5-lab/02-loi-giai-tham-khao.mjs</code> and confirm all shifts (real measured ZSET-500 hits <code>46,488 B</code> / worst-case ceiling <code>~4,333.3 GiB</code> vs GCRA <code>~8.20 GiB</code>, <code>GCRA B=1</code> clamps <code>1s:1</code>, <code>LEASE_CHUNK=2</code> cuts stranded tokens from <code>27</code> to <code>3</code>, <code>WAN=150 ms</code> widens CRDT overshoot from <code>+18</code> to <code>+33</code> while keeping <code>100%</code> convergence, <code>80k</code> attack QPS tips nginx to <code>7.35 cores</code>, and <code>ProAI</code> shows <code>1xEdge429</code>).</li>
  <li><strong>Round 5 (Milestone 5):</strong> Adapt the script into <code>my-system-design-portfolio/prototypes/05-chapter5-ratelimiter.mjs</code> for your registered project, save <code>05-chapter5-ratelimiter.txt</code>, finish <code>docs/05-distributed-rate-limiter.md</code> + <code>ADR-006</code>, and run <code>git tag milestone-5</code>.</li>
</ol><p><strong>Done when:</strong> <code>01-khung-bat-dau.mjs</code> exposes all 4 bugs; <code>02-loi-giai-tham-khao.mjs</code> verifies real Redis <code>MEMORY USAGE</code> (<code>48 B int</code> vs <code>14,840 B</code> ZSET-150 and <code>46,488 B</code> ZSET-500 <code>skiplist</code>), 50-conn Lua race (<code>10/50</code>, <code>0</code> retries) + <code>PTTL=-1</code> heal + <code>FCALL</code> survival + <code>-90 s</code> NTP clamp recovery in <code>1 s</code>, 3-Redis CRDT <code>100%</code> convergence, Circuit Breaker <code>&gt;25×</code> faster on TCP blackhole + 3-tier failure + Bounded LRU cap (<code>500</code>), 3-layer HTTP filtering <code>&gt;50%</code> with per-group Edge/App <code>429</code> counts, Trusted-CIDR + origin lock blocking bypass (<code>403</code>) &amp; spoofed XFF, and NAT Wi-Fi <code>0.0%</code> false blocks + IPv6 <code>/64</code> cap — plus <code>git tag milestone-5</code> in your repo.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Cost-Weighted GCRA</span><span class="v">A 1-integer (<code>TAT</code>) rate-limiting algorithm isomorphic to Token Bucket that charges different endpoints by real CPU/LLM weight while staying <code>O(1)</code> in Redis RAM.</span></div>
  <div class="kv"><span class="k">ZSET <code>listpack</code> vs <code>skiplist</code> Cliff</span><span class="v">Redis's encoding switch above 128 ZSET entries (by default) that multiplies Sliding Log memory by an order of magnitude per key.</span></div>
  <div class="kv"><span class="k"><code>EVALSHA</code> &amp; Redis Functions (<code>FCALL</code>)</span><span class="v">Atomic server-side Lua execution without resending script bodies; Functions persist in RDB/AOF and survive <code>SCRIPT FLUSH</code>.</span></div>
  <div class="kv"><span class="k">NTP Rollback Clamp + Write-Back</span><span class="v">Bounding a future-poisoned <code>TAT</code> back to <code>now + burstWindow</code> and persisting the healed value to Redis even on <code>429</code> so users do not stay locked out.</span></div>
  <div class="kv"><span class="k">G-Counter CRDT (+ <code>window_id</code> TTL)</span><span class="v">A grow-only per-region counter Hash merged via idempotent, commutative <code>max()</code>; because pure CRDTs never expire, production scopes each key by <code>window_id</code> + TTL.</span></div>
  <div class="kv"><span class="k">TCP Blackhole &amp; Circuit Breaker</span><span class="v">A silent network hang that stalls naive fail-open clients by Little's Law (<code>L = λ × W</code>); a 3-state breaker (<code>CLOSED → OPEN → HALF-OPEN</code>) fails fast to local fallback.</span></div>
  <div class="kv"><span class="k">Trusted-CIDR Right-to-Left + Origin Lock</span><span class="v">Restricting origin ingress to Edge CIDRs/mTLS and stripping known proxy hops from right to left in <code>X-Forwarded-For</code> to obtain an unforgeable client IP.</span></div>
  <div class="kv"><span class="k">NAT Multi-Dimensional &amp; IPv6 <code>/64</code> Keying</span><span class="v">Separating authenticated <code>userId</code> buckets from shared campus NAT IPs while grouping rotating IPv6 hosts by their <code>/64</code> subnet prefix (plus coarse <code>/56</code>).</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li><strong>Gate 1 (5.1) — Measure real RAM before choosing algorithms:</strong> On Redis 8.2.2, ZSET <code>&gt;128</code> flips to <code>skiplist</code> (<code>14,840 B</code> at 150 entries = <code>309.2×</code> GCRA's <code>48 B</code>, worst-case ceiling <code>~554.3 GiB</code> if all 20M keys stay full at 150 entries with assumed 40 B overhead &amp; <code>RF=2</code>); Cost-Weighted GCRA handles unequal AI/API costs in 1 integer key with RFC 9110 whole-second <code>Retry-After</code>.</li>
  <li><strong>Gate 2 (5.2) — Atomicity, bandwidth &amp; clock hygiene:</strong> One atomic Lua <code>SET PX</code> script kills <code>5×</code> race leaks, heals <code>PTTL=-1</code> orphan keys, saves <code>92.2%</code> bandwidth via <code>EVALSHA</code>/<code>FCALL</code> at <code>80k QPS</code>, and heals <code>-90 s</code> NTP rollbacks in <code>1 s</code> via Redis <code>TIME</code> + write-back clamp.</li>
  <li><strong>Gate 3 (5.3) — Distribute without false blocks or blackhole stalls:</strong> Local+Sync/Leasing cut intra-region Redis load <code>70–95%</code>; 3-region G-Counter CRDTs (window-scoped with TTL) eliminate <code>66.7%</code> hard-split false blocks with <code>100%</code> convergence; a Circuit Breaker beats TCP blackholes <code>36.1×</code> faster while 3 failure tiers + Bounded LRU protect reads, AI spend, billing, and RAM.</li>
  <li><strong>Gate 4 (5.4) — Enforce at the right layer with an unforgeable key:</strong> Filter bots/floods at Edge and bad bodies at nginx before VPS CPU tips over; lock origin + strip Trusted CIDRs right-to-left on 2-proxy chains; separate <code>userId</code> from campus NAT IPs and normalize IPv6 to <code>/64</code>.</li>
  <li><strong>Milestone 5 shipped:</strong> Commit <code>docs/05-distributed-rate-limiter.md</code>, <code>ADR-006</code>, and your runnable Chapter 5 prototype + <code>.txt</code> under <code>git tag milestone-5</code>, then test yourself in <a href="/courses/system-design/learn?lessonSlug=sysd-5-6-quiz">Lesson 5.6 (Chapter 5 Quiz)</a> before starting <a href="/courses/system-design/learn?lessonSlug=sysd-6-1-mo-hinh-feed">Chapter 6</a>.</li>
</ul>

<a class="link-card" href="https://redis.io/docs/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Redis Official Documentation</span><span class="lc-sub">Official reference for Lua scripting (<code>EVALSHA</code>), Redis Functions (<code>FCALL</code>), <code>MEMORY USAGE</code>, <code>listpack</code>/<code>skiplist</code> thresholds, and Cluster hash slots.</span></span>
</a>
<a class="link-card" href="https://stripe.com/blog/rate-limiters" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">Stripe Engineering — Scaling Your API with Rate Limiters</span><span class="lc-sub">Production blueprint for Redis-backed rate limiters, concurrency limiters, load shedding, dark-launch rollouts, and fail-open resilience.</span></span>
</a>
<a class="link-card" href="https://aws.amazon.com/builders-library/" target="_blank" rel="noopener">
  <span class="lc-ico">🏗️</span>
  <span class="lc-body"><span class="lc-title">Amazon Builders' Library</span><span class="lc-sub">Deep engineering essays on timeouts, retries, backoff, load shedding, and preventing cascading failures under overload.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/table-of-contents/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Google Site Reliability Engineering (SRE Book)</span><span class="lc-sub">Chapters on Handling Overload, Addressing Cascading Failures, and Load Balancing at the Frontend.</span></span>
</a>
<a class="link-card" href="https://github.com/donnemartin/system-design-primer" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">System Design Primer (GitHub)</span><span class="lc-sub">Reference patterns for reverse proxies, caching, distributed counters, and capacity estimation checklists.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 5 · Bài 5.5 · Lab Chương 5 &amp; Mốc dự án 5</span>
<h2>Lab 5 &amp; Mốc dự án 5: Kiểm toán Rate Limiter phân tán trọn gói — từ GCRA Lua và CRDT 3 vùng tới khoá origin chuỗi 2 proxy</h2>
<p class="lead">Giải cứu <strong>PulseAPI (<code>api.pulsecheck.vn</code>)</strong> — nền tảng API chấm bài lập trình trực tuyến và trợ lý AI gợi ý sửa lỗi phục vụ 30 trường đại học tại 3 khu vực — bằng cách sửa trọn vẹn 4 điểm mù production của Chương 5 với số đo chạy thật trên Node.js, Redis 8.2.2, HTTP và TCP blackhole, sau đó hoàn thiện <strong>Mốc dự án 5</strong> ngay trong kho hồ sơ của riêng bạn.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/api-design/learn?lessonSlug=api-5-3-rate-limit">API Design 5.3</a>, <a href="/courses/api-design/learn?lessonSlug=api-12-5-chia-se">API Design 12.4</a>, <a href="/courses/api-design/learn?lessonSlug=api-8-4-suy-giam">API Design 8.6</a>, <a href="/courses/redis/learn?lessonSlug=rd-3-5-gioi-han-tan-suat">Redis 3.5</a>, <a href="/courses/redis/learn?lessonSlug=rd-7-3-lua">Redis 7.3</a>, <a href="/courses/nginx/learn?lessonSlug=nginx-7-1-limit-req">Nginx 7.1</a> và <a href="/courses/networking-for-developers/learn?lessonSlug=netdev-7-5-proxy-header">Networking 7.5</a>: middleware xô token cơ bản, bẫy proxy 1 chặng, cú pháp Lua nhập môn, các chế độ <code>limit_req</code> của nginx và tư duy suy giảm có chủ đích — bài này không lặp lại phần đó.</p></div>

<div class="callout ok"><p><strong>Bản đồ tổng hợp Chương 5:</strong> Bài lab này gom cả bốn trụ cột thiết kế thực chiến từ <a href="/courses/system-design/learn?lessonSlug=sysd-5-1-thuat-toan">Bài 5.1 (So sánh 5 thuật toán bằng số liệu &amp; Cost-Weighted GCRA)</a>, <a href="/courses/system-design/learn?lessonSlug=sysd-5-2-redis-lua">Bài 5.2 (Redis Lua nguyên tử, EVALSHA/FCALL &amp; đồng hồ TIME/kẹp nhảy lùi NTP)</a>, <a href="/courses/system-design/learn?lessonSlug=sysd-5-3-phan-tan">Bài 5.3 (Đa nút Local+Sync vs Quota Leasing, CRDT 3 vùng &amp; Cầu dao Fail-open/closed)</a> và <a href="/courses/system-design/learn?lessonSlug=sysd-5-4-dat-dau">Bài 5.4 (Chặn 3 tầng Biên/Gateway/App, chuỗi 2 proxy &amp; NAT/IPv6 /64)</a> vào một bộ kiểm toán chạy thật từ đầu tới cuối.</p></div>

<h3>1. Bối cảnh thực tế &amp; Đề bài Lab 5: Giải cứu 4 điểm mù rate limiter của PulseAPI trước ngày thi</h3>
<p>Bạn là người review kiến trúc cho <strong>PulseAPI (<code>api.pulsecheck.vn</code>)</strong> — một đề tài mẫu hoàn toàn mới (tách biệt với 5 đề tài cuối khoá, tách biệt với Lab 0–4 và tách biệt với GateGuard ở Bài 5.1–5.4) phục vụ <strong>30 trường đại học / trung tâm tin học</strong> ở quy mô mục tiêu <strong>20.000.000 khoá hoạt động (active keys)</strong> và <strong>80.000 QPS đỉnh</strong> trên <strong>12 app node</strong> tại <strong>3 khu vực (<code>SG</code>, <code>US</code>, <code>EU</code>)</strong>, với 4 hạng endpoint rất khác nhau: đọc công khai (<code>GET /v1/problems</code>, trọng số <code>cost = 1</code>), chấm mã (<code>POST /v1/judge/run</code>, <code>cost = 3</code>), trợ lý AI gợi ý sửa lỗi tốn tiền mô hình ngôn ngữ (<code>POST /v1/ai/hint</code>, <code>cost = 5</code>) và nạp mã tín chỉ thi thử nhạy cảm bảo mật (<code>POST /v1/billing/redeem</code>). Một thực tập sinh vừa dựng bản nguyên mẫu chạy ngon lành trên laptop, nhưng đợt kiểm toán trước ngày thi phát hiện <strong>4 điểm mù kinh điển của Chương 5</strong> — mỗi cửa mở đầu bằng một ẩn dụ đời thường ngắn để bạn nắm ngay bản chất:</p>

<ul>
  <li><strong>Cửa 1 — Thuật toán, Vách đá RAM &amp; Cost-Weighted GCRA (5.1):</strong> <em>Hình dung nhanh:</em> Lưu từng cuống vé giấy của mỗi khách vào sổ (<code>Sliding Log</code>) sẽ làm tủ hồ sơ phình tung ở 150 cuống/người, còn đeo một vòng tay bấm giờ dùng lại (<code>GCRA TAT</code>) chỉ tốn đúng một ô nhớ cố định và bấm 1, 3 hay 5 lỗ tuỳ bạn vào sảnh, phòng lab hay quầy trợ lý AI. <em>Lỗi bản nguyên mẫu:</em> Dùng <strong>Fixed Window</strong> (cửa sổ cố định) cho API thường (để lọt xung gấp <code>2,00×</code> ngay mép chuyển phút), lại định chuyển sang <strong>Sliding Log ZSET</strong> (nhật ký trượt dùng tập hợp sắp xếp Redis) ở hạn mức <code>150 req/phút</code> (vượt ngưỡng mặc định <code>128</code> mục của cấu trúc nén <code>listpack</code> khiến Redis tự đổi sang <code>skiplist</code> làm trần RAM tệ nhất của cụm 20 triệu khoá đầy mục vọt lên hàng trăm GiB!), tính phẳng <code>cost = 1</code> cho cả <code>GET /v1/problems</code> lẫn <code>POST /v1/ai/hint</code>, và trả header <code>Retry-After</code> bằng mili-giây thay vì giây nguyên theo chuẩn RFC 9110.</li>
  <li><strong>Cửa 2 — Redis Lua nguyên tử, Băng thông &amp; An toàn đồng hồ (5.2):</strong> <em>Hình dung nhanh:</em> Như giám thị phòng thi dùng đúng một chiếc máy bấm giờ đóng dấu nguyên tử (<code>Redis Lua + TIME</code>) để hai bàn không bao giờ phát trùng tấm vé cuối cùng — và nếu đồng hồ treo tường lỡ chạy giật lùi, giám thị đặt lại dấu giờ ngay lập tức thay vì khoá thí sinh ngoài cửa suốt 91 giây. <em>Lỗi bản nguyên mẫu:</em> Viết kiểm-rồi-ghi <code>GET → SET</code> rời nhau từ Node.js (gây tranh chấp đồng thời — race condition — lọt gấp <code>5×</code> hạn mức dưới 50 kết nối), tách rời <code>INCR</code> và <code>EXPIRE</code> (để lại khoá mồ côi <code>PTTL = -1</code> sống vĩnh viễn khoá chết tài khoản nếu app sập giữa chừng), gửi nguyên chuỗi Lua bằng <code>EVAL</code> trần ở <code>80.000 QPS</code>, và tin vào đồng hồ <code>Date.now()</code> của từng app server không có kẹp nhảy lùi NTP (Network Time Protocol — giao thức đồng bộ giờ mạng).</li>
  <li><strong>Cửa 3 — Đa nút, CRDT 3 vùng &amp; Chịu lỗi khi Redis chết/treo (5.3):</strong> <em>Hình dung nhanh:</em> Như ba nhà ga khu vực (<code>SG</code>, <code>US</code>, <code>EU</code>) tự giữ sổ đếm hành khách tại chỗ rồi đồng bộ định kỳ (<code>Local+Sync / G-Counter CRDT</code>) thay vì mỗi lượt khách lại gọi điện xuyên lục địa về Singapore — và hễ tổng đài trung tâm im lặng (<code>TCP blackhole</code> — lỗ đen TCP nhận kết nối mà không trả lời), cầu dao ngắt ngay để hàng người chờ không làm nghẽn cứng nhà ga. <em>Lỗi bản nguyên mẫu:</em> Chia cứng hạn mức toàn cầu thành <code>LIMIT / 3</code> cho mỗi vùng (chặn oan <code>66,7%</code> sinh viên khi cả phòng thi dồn vào vùng Singapore), dùng fail-open ngây thơ timeout <code>200 ms</code> không có cầu dao (nên khi Redis treo kiểu TCP blackhole, <strong>Định luật Little</strong> — <code>L = λ × W</code>, số request đang chờ trong hệ bằng tốc độ đến nhân thời gian chờ, xem <a href="/courses/system-design/learn?lessonSlug=sysd-1-2-nut-that">Bài 1.2</a> — kéo sập toàn bộ app), áp chung một kiểu dự phòng cho cả đọc công khai, AI tốn tiền lẫn nạp mã tín chỉ, và lưu bộ đếm cục bộ trong <code>new Map()</code> không trần kích thước (nguy cơ tràn RAM OOM <code>Exited 137</code> trên VPS 6 GB).</li>
  <li><strong>Cửa 4 — Phân tầng 3 lớp, Chuỗi 2 Proxy &amp; NAT/IPv6 (5.4):</strong> <em>Hình dung nhanh:</em> Như an ninh sân bay nhiều vòng: chốt ngoài cao tốc (<strong>Biên / Edge — Cloudflare</strong>) chặn xe lạ trước khi làm tắc bãi đỗ, máy soi sảnh (<strong>Gateway / nginx</strong>) loại hành lý quá khổ (<code>413</code>), còn quầy thủ tục (<strong>App</strong>) kiểm hộ chiếu từng hành khách (<code>userId</code> + IP không giả được) thay vì cấm cả xe khách du lịch (Wi-Fi NAT trường học). <em>Lỗi bản nguyên mẫu:</em> Đẩy thẳng cơn bão <code>25.000 QPS</code> bot (mô hình băng thông giả định <code>1,2 KB/request</code> → <code>245,8 Mbps</code> vào VPS; nếu cả 25k QPS đều mang body <code>8 KB</code> thì băng thông vào đã lên tới <code>~1,6 Gbps</code>) kèm các request thử body rác <code>8 KB</code> riêng lẻ xuống tới Express + Redis (đốt <code>1.011%</code> CPU của VPS 4 vCPU), đặt <code>trust proxy = 1</code> sau chuỗi 2 proxy <code>Cloudflare → nginx → Express</code> (khiến app gom chung mọi sinh viên vào IP của Cloudflare và nổ <code>429</code> dây chuyền!), bỏ ngỏ cổng nginx origin (cho phép kẻ tấn công đánh thẳng bỏ qua Cloudflare), và giới hạn thuần IP (chặn oan <code>100%</code> phòng máy sau Wi-Fi NAT trường nhưng lại để lọt kẻ tấn công xoay địa chỉ IPv6 <code>/128</code>).</li>
</ul>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Cửa 1 · 5.1</span><span class="lz-t">Thuật toán &amp; GCRA</span><span class="lz-d">Đo thật <code>MEMORY USAGE</code> Redis (<code>int</code> vs <code>skiplist</code>), đối đầu 5 thuật toán trên 3 dạng tải và chạy Cost-Weighted GCRA với <code>Retry-After</code> chuẩn RFC 9110.</span></div>
  <div class="lz-step"><span class="lz-k">Cửa 2 · 5.2</span><span class="lz-t">Lua, FCALL &amp; Đồng hồ</span><span class="lz-d">Đo tranh chấp 50 kết nối + tự chữa lành <code>PTTL=-1</code>, kiểm <code>EVAL</code> vs <code>EVALSHA</code>/<code>FCALL</code> qua <code>SCRIPT FLUSH</code> và kẹp nhảy lùi NTP <code>-90s</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Cửa 3 · 5.3</span><span class="lz-t">Đa vùng &amp; Cầu dao</span><span class="lz-d">So 4 nút Local+Sync vs Leasing, chạy 3 Redis G-Counter CRDT thật, và sống sót qua TCP blackhole + Redis chết nhờ Cầu dao &amp; Bounded LRU.</span></div>
  <div class="lz-step"><span class="lz-k">Cửa 4 · 5.4</span><span class="lz-t">3 tầng &amp; IP thật</span><span class="lz-d">Mô hình CPU 3 tầng + chạy 3 HTTP server nối tiếp, kiểm 5 chế độ trên chuỗi 2 proxy + khoá origin, và giải quyết NAT Wi-Fi + IPv6 <code>/64</code>.</span></div>
</div>

<p><strong>Bốn yêu cầu kiểm toán bắt buộc bạn phải chứng minh bằng số đo chạy thật:</strong></p>
<ol>
  <li><strong>Cửa 1 (5.1 — Đo RAM Redis thật, Độ chính xác 5 thuật toán &amp; Cost-Weighted GCRA):</strong>
    <ul>
      <li><strong>[1A] Đo <code>MEMORY USAGE</code> thật &amp; ước lượng trần RAM tệ nhất cho 20 triệu khoá:</strong> Đo trực tiếp <code>MEMORY USAGE</code> và <code>OBJECT ENCODING</code> trên Redis 8.2.2 cho GCRA (1 số nguyên <code>TAT</code> — Theoretical Arrival Time, thời điểm đến lý thuyết), Token Bucket (Hash 2 trường), Sliding Log <code>100</code> mục (<code>listpack</code>) và Sliding Log <code>150</code> mục (<code>skiplist</code>) — cộng đo thật <code>500</code> mục ở chế độ stress — rồi tính <em>trần tệ nhất</em> dung lượng cụm và tiền thuê tháng nếu cả <code>20.000.000</code> khoá đều đầy <code>limit</code> mục (cộng <code>40 B</code> overhead giả định, nhân <code>RF=2</code>, giả định <code>&#36;15/GiB/tháng</code>).</li>
      <li><strong>[1B] Đối đầu 5 thuật toán:</strong> Chạy Fixed Window, Sliding Log, Sliding Window Counter (bộ đếm cửa sổ trượt), Token Bucket (<code>B=10</code>), GCRA (<code>B=10</code>) và GCRA siết xung (<code>B=3</code>) trên 3 kịch bản: Boundary Burst (xung mép cửa sổ), Front-Loaded Burst (phơi bày lỗi chặn oan của Sliding Counter) và Micro-Burst (phơi bày bẫy <code>B + r × W</code>).</li>
      <li><strong>[1C] Cost-Weighted GCRA (GCRA theo trọng số chi phí) trên 1 khoá Redis:</strong> Chạy script Lua GCRA thật với hash tag <code>{u_pulse}</code> (<em>hash tag</em> — cặp ngoặc nhọn <code>{…}</code> ép Redis Cluster chỉ băm phần bên trong để mọi khoá cùng người dùng nằm chung một trong 16.384 hash slot, tránh lỗi <code>CROSSSLOT</code> khi chạy Lua) ở <code>T=1000 ms, B=10</code> cho 3 trọng số <code>cost = 1 / 3 / 5</code>, tách bạch thời gian chờ nội bộ <code>waitMs</code> với header HTTP <code>Retry-After = Math.ceil(waitMs / 1000)</code>.</li>
    </ul>
  </li>
  <li><strong>Cửa 2 (5.2 — Redis Lua nguyên tử, Băng thông, Failover &amp; An toàn đồng hồ):</strong>
    <ul>
      <li><strong>[2A] Băng thông &amp; tranh chấp 50 kết nối:</strong> Tính băng thông <code>EVAL</code> trần vs <code>EVALSHA</code> ở <code>80.000 QPS</code>; bắn đồng thời <code>50</code> kết nối <code>ioredis</code> với <code>LIMIT=10</code> so sánh Naive <code>GET → SET</code> vs <code>WATCH/MULTI/EXEC</code> vs Lua <code>EVALSHA</code>; và chứng minh Lua tự chữa lành khoá mồ côi <code>PTTL = -1</code> sau sự cố app sập giữa <code>INCR</code> và <code>EXPIRE</code>.</li>
      <li><strong>[2B] Sống sót qua <code>SCRIPT FLUSH SYNC</code>:</strong> Kiểm chứng <code>EVALSHA</code> trần báo lỗi <code>NOSCRIPT</code>, <code>ioredis defineCommand</code> tự nạp lại và <strong>Redis Functions (<code>FCALL</code>)</strong> từ Redis 7+ sống nguyên vẹn không hề hấn gì.</li>
      <li><strong>[2C] Lệch đồng hồ &amp; kẹp nhảy lùi NTP:</strong> Chứng minh 3 app server lệch giờ (<code>0 / +3000 / -3000 ms</code>) đầu độc <code>TAT</code> so với 1 đồng hồ <code>redis.call('TIME')</code>, sau đó tái hiện cú nhảy lùi NTP <code>-90 giây</code> chứng minh kẹp tương lai + ghi chữa lành ngược lại Redis giúp người dùng hồi phục sau <code>1 giây</code> thay vì bị khoá oan <code>91 giây</code>.</li>
    </ul>
  </li>
  <li><strong>Cửa 3 (5.3 — Đa nút Local+Sync vs Leasing, CRDT 3 vùng &amp; Chịu lỗi):</strong>
    <ul>
      <li><strong>[3A] 4 app node dùng chung 1 Redis:</strong> Đo Central Sync (đồng bộ trung tâm) vs Local+Sync (<code>50 ms</code> và <code>200 ms</code>) vs Quota Leasing (thuê lô hạn mức <code>chunk=10</code>) ở cả tải đều lẫn tải lệch — đo rõ tỉ lệ giảm lệnh Redis, mức vượt có chặn và lượng token kẹt (<code>stranded</code>) khi tải lệch.</li>
      <li><strong>[3B] 3 máy chủ Redis 8.2.2 thật độc lập (<code>SG</code>, <code>US</code>, <code>EU</code>):</strong> So sánh Chia cứng (<code>LIMIT/3</code>), Độc lập không đồng bộ và <strong>G-Counter CRDT</strong> bằng Lua (đồng bộ định kỳ + độ trễ WAN một chiều <code>90 ms</code>), chứng minh <code>0</code> chặn oan khi tải dồn 1 vùng, vượt có chặn khi 3 vùng cùng bắn, <code>100%</code> 3 Hash hội tụ giống hệt nhau và tính luỹ đẳng (idempotent) khi gói tin đến ngược thứ tự (<code>25</code> rồi <code>10</code> vẫn giữ <code>25</code>). Nhớ rằng G-Counter CRDT thuần chỉ tăng và không tự hết hạn — production phải gắn key theo <code>window_id</code> + <code>PEXPIRE</code> hoặc dùng GCRA cho từng vùng.</li>
      <li><strong>[3C] TCP Blackhole + Phân tầng 3 hạng lỗi + Bounded LRU:</strong> Chạy lỗ đen TCP thật bằng <code>node:net</code> so Naive Fail-Open (<code>200 ms</code>) vs Cầu dao (<code>30 ms</code>, <code>trip=3</code>); giết rồi bật lại Redis thật qua Hạng 1 (đọc công khai fail-open cục bộ), Hạng 2 (AI siết trần cục bộ chặt) và Hạng 3 (nạp mã tín chỉ fail-closed <code>503</code> → tự hồi phục); và bơm <code>10.000</code> IP giả vào <code>BoundedLocalLimiter(500)</code> (bộ giới hạn cục bộ có trần LRU — Least Recently Used, đuổi mục ít dùng gần đây nhất) chứng minh <code>Map.size = 500</code>.</li>
    </ul>
  </li>
  <li><strong>Cửa 4 (5.4 — Phòng thủ 3 tầng, Chuỗi 2 Proxy &amp; NAT/IPv6):</strong>
    <ul>
      <li><strong>[4A] Mô hình tài nguyên 3 tầng + 3 server HTTP nối tiếp:</strong> Ước lượng băng thông/CPU VPS cho <code>25.000</code> QPS tấn công + <code>600</code> QPS thật trên 3 tầng với giả định <code>1,2 KB/request</code> cho lưu lượng bão (<code>245,8 Mbps</code> ở 25,6k QPS); dựng 3 server <code>node:http</code> chạy thật (<code>Edge → Gateway → App + Redis</code>, TUYỆT ĐỐI không miễn trừ header <code>x-api-key</code> chưa xác thực ở Edge!) chứng minh lọc <code>&gt;50%</code> bot, spam và các request thử body <code>8 KB</code> riêng lẻ (<code>413</code>) trước khi chạm Node.js và Redis, đồng thời đếm tách bạch <code>Edge429</code> vs <code>App429</code> cho từng nhóm người dùng.</li>
      <li><strong>[4B] Chuỗi 2 proxy &amp; khoá origin:</strong> Dựng <code>CF → nginx → App</code> thật kiểm chứng 5 chế độ (<code>trust proxy = false / 1 / true / 2 không khoá</code> vs <strong>Bóc Trusted-CIDR phải-sang-trái + Khoá origin</strong>), chứng minh chỉ chế độ 5 chặn bypass (<code>403</code>) và bóc đúng IP thật dù kẻ tấn công nhồi 2 IP giả vào <code>X-Forwarded-For</code>.</li>
      <li><strong>[4C] NAT Wi-Fi trường &amp; IPv6 <code>/64</code>:</strong> Đo trên Redis thật: <code>30</code> sinh viên + <code>1</code> scraper chung 1 IP NAT (<code>100%</code> chặn oan với thuần IP vs <code>0%</code> với đa chiều Edge IP rộng + <code>userId</code>) và <code>20</code> địa chỉ IPv6 xoay trong cùng dải <code>/64</code> (<code>/128</code> lọt <code>20/20</code> vs chuẩn hoá <code>/64</code> chặn chuẩn ở <code>5/20</code>).</li>
    </ul>
  </li>
</ol>

<h3>2. Mã khởi đầu (chạy thật) — xem cả 4 điểm mù Chương 5 lọt qua thế nào</h3>
<p><strong>Thời lượng thực tế:</strong> Sửa trọn 4 cửa từ đầu cộng Mốc dự án 5 là một bài tổng hợp nặng mất khoảng <strong>2–3 giờ</strong> (mỗi cửa tương đương một bài học trọn vẹn). Hãy chia thành <strong>4 lượt tập trung, mỗi lượt 15–20 phút làm trọn đúng 1 cửa</strong> thay vì cố nhồi cả 4 cửa vào một lần ngồi. Trước hết, lưu hoặc chạy tệp <code>chay/sysd-5-5-lab/01-khung-bat-dau.mjs</code> trên Node 22+ (mã khởi đầu không cần gói ngoài hay Redis). Chú ý cách cả bốn hàm <code>TODO</code> đều thoát mã <code>0</code> êm ru nhưng lại thả thẳng 4 thảm hoạ ngày thi vào production:</p>

<pre><code class="language-javascript">// chay/sysd-5-5-lab/01-khung-bat-dau.mjs
// Ma khoi dau Lab Chuong 5 — PulseAPI (api.pulsecheck.vn): nen tang API cham bai &amp; goi y AI cho 30 truong dai hoc.
// Chay: node chay/sysd-5-5-lab/01-khung-bat-dau.mjs
// Nhiem vu: chay de thay 4 diem mu cua ban nguyen mau, sau do sua tung cua 1 -&gt; 4 theo goi y 3 bac.

const brief = {
  // Cua 1 (Bai 5.1): Thuat toan, RAM, do chinh xac &amp; Cost-Weighted GCRA
  activeKeys: 20_000_000,           // 20 trieu khoa nguoi dung/IP hoat dong
  peakQps: 80_000,                  // 80,000 req/s gio cao diem thi cu
  limitPerWindow: 150,              // 150 req/phut -&gt; VUOT nguong 128 listpack cua Redis ZSET!
  algorithm: 'FIXED_WINDOW_AND_ZSET_SLIDING_LOG', // BUG: mep 2x + ZSET skiplist no RAM hang tram GB!
  costModel: 'FLAT_1_FOR_ALL',      // BUG: GET /problems va POST /ai/hint deu tinh cost=1!
  retryAfterUnit: 'MILLISECONDS',   // BUG: tra Retry-After bang ms (vi pham RFC 9110: giay nguyen)!

  // Cua 2 (Bai 5.2): Redis Lua nguyen tu, bang thong EVAL vs EVALSHA/FCALL &amp; dong ho
  concurrencyBurst: 50,
  raceLimit: 10,
  redisSyncMode: 'NAIVE_GET_THEN_SET',      // BUG: race condition doc-roi-ghi lot gap 5x!
  ttlStrategy: 'SEPARATE_INCR_AND_EXPIRE',  // BUG: app sap giua chung -&gt; khoa mo coi PTTL=-1 vinh vien!
  scriptCallMode: 'RAW_EVAL_EVERY_REQ',     // BUG: gui ~1.3 KB Lua moi request o 80,000 QPS!
  clockSource: 'APP_DATE_NOW_NO_CLAMP',     // BUG: 3 app node lech gio + nhay lui NTP khoa oan 91s!

  // Cua 3 (Bai 5.3): Da nut, da vung 3 khu vuc &amp; Fail-open/closed + Circuit Breaker
  appNodes: 12,
  regions: ['SG', 'US', 'EU'],
  multiRegionStrategy: 'HARD_SPLIT_LIMIT_DIV_3', // BUG: chan oan 66.7% user vung chinh!
  redisDownStrategy: 'FAIL_OPEN_200MS_NO_CB',    // BUG: Redis treo TCP blackhole keo chet toan app!
  localFallbackMapCap: Infinity,                 // BUG: Map khong tran -&gt; OOM Exited 137 tren VPS 6 GB!

  // Cua 4 (Bai 5.4): 3 tang Edge/Gateway/App, chuoi 2 proxy, NAT Wi-Fi &amp; IPv6 /64
  attackQps: 25_000,
  legitQps: 600,
  vpsVcpu: 4,
  enforcementLayer: 'APP_MIDDLEWARE_ONLY',       // BUG: day bao 25,000 req/s (~1.2 KB/req) &amp; rieng cac body 8 KB xuong Node.js/Redis!
  expressTrustProxy: 1,                          // BUG: chuoi CF -&gt; nginx -&gt; Express bi gom chung IP Cloudflare!
  originFirewallLocked: false,                   // BUG: ke tan cong ban thang nginx bo qua Cloudflare!
  keyDimension: 'IP_ONLY_NO_IPV6_PREFIX',        // BUG: chan oan 100% Wi-Fi NAT truong &amp; lot xoay IPv6 /128!
};

// BUG 1 (5.1): Khong uoc luong RAM skiplist, de mep 2x cua Fixed Window &amp; cost phang = 1
function kiemCua1ThuatToanChuaSua(b) {
  // TODO (Sua Cua 1):
  // - Uoc luong RAM cum Redis (20M khoa, limit=150, RF=2) &amp; do that MEMORY USAGE / OBJECT ENCODING tren Redis 8.2.2
  // - Mo phong 5 thuat toan tren 3 kich ban (Boundary Burst, Front-Loaded Burst, Micro-Burst)
  // - Chay Cost-Weighted GCRA (cost=1, 3, 5) tren 1 bien TAT va tach waitMs noi bo vs Retry-After giay nguyen RFC 9110
  return {
    algorithm: b.algorithm,
    costModel: b.costModel,
    retryAfterUnit: b.retryAfterUnit,
    verdict: 'MEP CUA SO LOT 2X, ZSET &gt;128 CHUYEN SKIPLIST NO RAM, AI BI KHAI THAC COST PHANG!',
  };
}

// BUG 2 (5.2): GET-&gt;SET race, INCR/EXPIRE roi nhau, raw EVAL 80k QPS &amp; Date.now() lech gio
function kiemCua2RedisLuaChuaSua(b) {
  // TODO (Sua Cua 2):
  // - Tinh bang thong 80,000 QPS (EVAL vs EVALSHA) &amp; do that 50 ket noi dong thoi: Naive vs WATCH vs Lua EVALSHA
  // - Chung minh khoa mo coi PTTL=-1 va Lua tu chua lanh + kiem chung SCRIPT FLUSH (NOSCRIPT vs defineCommand vs FCALL)
  // - Do that 3 app server lech gio (0/+3000/-3000ms) vs redis.call('TIME') &amp; kep tuong lai chong nhay lui NTP -90s
  return {
    redisSyncMode: b.redisSyncMode,
    ttlStrategy: b.ttlStrategy,
    scriptCallMode: b.scriptCallMode,
    clockSource: b.clockSource,
    verdict: 'RACE LOT 5X, KHOA MO COI PTTL=-1, NGON BANG THONG EVAL &amp; NHAY LUI NTP KHOA OAN 91S!',
  };
}

// BUG 3 (5.3): Chia cung LIMIT/3, khong Circuit Breaker khi TCP blackhole &amp; Map fallback khong tran
function kiemCua3PhanTanChuaSua(b) {
  // TODO (Sua Cua 3):
  // - Chay 4 app node + 1 Redis: so Central Sync vs Local+Sync (50ms/200ms) vs Quota Leasing (deu tai &amp; lech tai)
  // - Dung 3 Redis 8.2.2 doc lap (SG/US/EU) voi G-Counter CRDT Lua: so Doc lap vs Chia cung vs CRDT Sync + hoi tu
  // - Dung TCP blackhole do Naive Fail-Open vs Circuit Breaker; giet/bat Redis kiem 3 hang endpoint &amp; Bounded LRU chong OOM
  return {
    multiRegionStrategy: b.multiRegionStrategy,
    redisDownStrategy: b.redisDownStrategy,
    localFallbackMapCap: String(b.localFallbackMapCap),
    verdict: 'CHAN OAN 66.7% VUNG CHINH, TREO APP KHI REDIS BLACKHOLE &amp; OOM MAP KHONG TRAN!',
  };
}

// BUG 4 (5.4): Don bao 25k QPS xuong App, trust proxy=1, ho origin &amp; IP-only chan oan Wi-Fi NAT
function kiemCua4DatDauChuaSua(b) {
  // TODO (Sua Cua 4):
  // - Uoc luong CPU/bang thong 3 tang (25k tan cong + 600 that) &amp; dung chuoi 3 HTTP server (Edge-&gt;GW-&gt;App+Redis)
  // - Dung chuoi 2 proxy (CF-&gt;nginx-&gt;App) kiem 5 che do (trust proxy false/1/true/2 vs Trusted CIDR + Khoa origin)
  // - Do that tren Redis: 30 SV sau Wi-Fi NAT (IP-only vs da chieu) &amp; 20 dia chi IPv6 trong cung /64
  return {
    enforcementLayer: b.enforcementLayer,
    expressTrustProxy: b.expressTrustProxy,
    originFirewallLocked: b.originFirewallLocked,
    keyDimension: b.keyDimension,
    verdict: 'CHAY CPU VPS, 429 DAY CHUYEN VI IP CLOUDFLARE, BYPASS ORIGIN &amp; CHAN OAN WI-FI TRUONG!',
  };
}

console.log('=== KIEM TOAN PULSEAPI (CHUA SUA — BAN NGUYEN MAU CO 4 DIEM MU CHUONG 5) ===');
console.log('Cua 1 (5.1 Thuat toan/RAM):', JSON.stringify(kiemCua1ThuatToanChuaSua(brief)));
console.log('Cua 2 (5.2 Redis Lua/Time):', JSON.stringify(kiemCua2RedisLuaChuaSua(brief)));
console.log('Cua 3 (5.3 Da nut/Vung/CB):', JSON.stringify(kiemCua3PhanTanChuaSua(brief)));
console.log('Cua 4 (5.4 3 tang/Proxy)  :', JSON.stringify(kiemCua4DatDauChuaSua(brief)));
console.log('CHU Y: Script van thoat ma 0 nhung ca 4 cua deu do — hay sua tung cua va doi chieu voi 02-loi-giai-tham-khao.mjs.');</code></pre>

<div class="out">=== KIEM TOAN PULSEAPI (CHUA SUA — BAN NGUYEN MAU CO 4 DIEM MU CHUONG 5) ===
Cua 1 (5.1 Thuat toan/RAM): {"algorithm":"FIXED_WINDOW_AND_ZSET_SLIDING_LOG","costModel":"FLAT_1_FOR_ALL","retryAfterUnit":"MILLISECONDS","verdict":"MEP CUA SO LOT 2X, ZSET &gt;128 CHUYEN SKIPLIST NO RAM, AI BI KHAI THAC COST PHANG!"}
Cua 2 (5.2 Redis Lua/Time): {"redisSyncMode":"NAIVE_GET_THEN_SET","ttlStrategy":"SEPARATE_INCR_AND_EXPIRE","scriptCallMode":"RAW_EVAL_EVERY_REQ","clockSource":"APP_DATE_NOW_NO_CLAMP","verdict":"RACE LOT 5X, KHOA MO COI PTTL=-1, NGON BANG THONG EVAL &amp; NHAY LUI NTP KHOA OAN 91S!"}
Cua 3 (5.3 Da nut/Vung/CB): {"multiRegionStrategy":"HARD_SPLIT_LIMIT_DIV_3","redisDownStrategy":"FAIL_OPEN_200MS_NO_CB","localFallbackMapCap":"Infinity","verdict":"CHAN OAN 66.7% VUNG CHINH, TREO APP KHI REDIS BLACKHOLE &amp; OOM MAP KHONG TRAN!"}
Cua 4 (5.4 3 tang/Proxy)  : {"enforcementLayer":"APP_MIDDLEWARE_ONLY","expressTrustProxy":1,"originFirewallLocked":false,"keyDimension":"IP_ONLY_NO_IPV6_PREFIX","verdict":"CHAY CPU VPS, 429 DAY CHUYEN VI IP CLOUDFLARE, BYPASS ORIGIN &amp; CHAN OAN WI-FI TRUONG!"}
CHU Y: Script van thoat ma 0 nhung ca 4 cua deu do — hay sua tung cua va doi chieu voi 02-loi-giai-tham-khao.mjs.</div>

<h3>3. Gợi ý theo 3 bậc (bí mới mở bậc tiếp theo)</h3>
<p>Chép <code>01-khung-bat-dau.mjs</code> sang tệp làm việc riêng và sửa từng cửa một. Đọc Bậc 1 trước; chỉ sang Bậc 2 hoặc Bậc 3 khi thật sự bị kẹt:</p>

<div class="callout ok"><p><strong>Gợi ý Bậc 1 — Hướng đi kiến trúc:</strong></p>
<ul>
  <li><strong>Cửa 1 (5.1):</strong> Đừng bao giờ lưu dấu thời gian từng request trong Redis ZSET (Sliding Log) khi hạn mức vượt <code>128</code> — Redis sẽ âm thầm đổi mã hoá từ <code>listpack</code> nén gọn sang <code>skiplist</code> nặng con trỏ! Chuyển sang <strong>Cost-Weighted GCRA</strong> (đúng 1 số nguyên <code>TAT</code> cho mỗi khoá, đẳng cấu với Token Bucket nhưng RAM luôn <code>O(1)</code> bất kể hạn mức bao nhiêu), siết kích thước xung <code>B</code> khi cần ghìm bão micro-burst, và luôn làm tròn lên số giây nguyên cho header HTTP <code>Retry-After</code> (RFC 9110).</li>
  <li><strong>Cửa 2 (5.2):</strong> Gói toàn bộ bước đọc-tính-ghi cộng TTL thành <strong>một script Redis Lua nguyên tử</strong> (hoặc Redis Function từ Redis 7+) dùng <code>SET key newTat PX ttlMs</code> để app có sập giữa chừng cũng không bao giờ sinh khoá mồ côi <code>PTTL = -1</code>. Chỉ gửi mã băm 40 byte bằng <code>EVALSHA</code> (<code>ioredis defineCommand</code>) hoặc tên hàm 10 byte bằng <code>FCALL</code>, lấy giờ từ <code>redis.call('TIME')</code>, và kẹp mọi giá trị <code>TAT</code> nằm xa bất thường ở tương lai — đồng thời ghi ngược giá trị đã chữa lành xuống Redis ngay cả khi trả <code>429</code>!</li>
  <li><strong>Cửa 3 (5.3):</strong> Bỏ thói quen gọi đồng bộ về 1 Redis xuyên vùng cho mọi request nóng. Trong cùng một vùng, chọn đánh đổi giữa Local+Sync (vượt nhẹ có chặn <code>~λ × Δt</code>) hoặc Quota Leasing lô nhỏ (không vượt khi tải đều). Giữa 3 khu vực, dùng <strong>G-Counter CRDT</strong> bằng Hash (<code>HINCRBY</code> tại chỗ, gộp số từ vùng khác bằng <code>max()</code>) để tránh tuyệt đối việc chặn oan khi tải dồn 1 vùng. Bọc mọi lời gọi Redis sau <strong>Cầu dao 3 trạng thái</strong> (<code>CLOSED → OPEN → HALF-OPEN</code>), chia endpoint thành 3 hạng chịu lỗi (Fail-Open cục bộ, Siết trần cục bộ, Fail-Closed <code>503</code>), và khoá trần RAM dự phòng bằng <strong>Bounded LRU</strong>.</li>
  <li><strong>Cửa 4 (5.4):</strong> Đẩy bot lũ và User-Agent rác lên <strong>Biên (Cloudflare)</strong>, cắt body quá khổ (<code>413</code>) và kết nối chậm (<code>limit_conn</code>) ở <strong>Gateway (nginx)</strong>, và dành <strong>App + Redis Lua</strong> cho Cost-Weighted GCRA hiểu gói cước. Tuyệt đối không miễn trừ header <code>x-api-key</code> chưa xác thực ở Biên! Trên chuỗi 2 proxy, khoá tường lửa/<strong>mTLS</strong> (<em>mutual TLS</em> — xác thực chứng chỉ TLS hai chiều giữa Cloudflare và nginx để chỉ proxy hợp lệ mới nối được vào origin) chỉ cho phép lưu lượng từ Cloudflare, bóc danh sách CIDR proxy tin cậy từ phải sang trái, tách xô <code>userId</code> đã đăng nhập khỏi IP NAT Wi-Fi trường, và chuẩn hoá IPv6 về <code>/64</code> (kèm xô thô <code>/56</code> cho lưu lượng ẩn danh).</li>
</ul></div>

<div class="callout warn"><p><strong>Gợi ý Bậc 2 — Công thức &amp; bất biến chính xác:</strong></p>
<ul>
  <li><strong>Cửa 1:</strong> Trên Redis 8.2.2, <code>MEMORY USAGE</code> đo thật ra <code>48 B</code> (<code>int</code>) cho GCRA, <code>64 B</code> (<code>listpack</code>) cho Token Bucket Hash, <code>1.840 B</code> (<code>listpack</code>) cho ZSET-100, và vọt lên <code>14.840 B</code> (<code>skiplist</code>, gấp <code>309,2×</code> GCRA; do số tầng skiplist ngẫu nhiên nên dao động nhẹ quanh ~14,8–15,8 KB giữa các lần chạy) tại ZSET-150. Cộng thêm <code>40 B</code> overhead bảng băm/cấp phát <em>giả định</em> và nhân <code>RF=2</code> sẽ ra <em>trần tệ nhất</em> (nếu cả <code>20 triệu</code> khoá đều đầy <code>150</code> mục) là <code>~3,28 GiB</code> (<code>~&#36;49/tháng</code>) cho GCRA so với <code>~554,3 GiB</code> (<code>~&#36;8.315/tháng</code>) cho Sliding Log ở <code>limit=150</code> (và đo thật ZSET-500 ra <code>46.488 B</code> / trần tệ nhất <code>~4.333,3 GiB</code> cho 50M khoá đầy 500 mục). Công thức GCRA: <code>newTat = max(tat, now) + cost × T</code> và <code>allowAt = newTat - B × T</code>; cho qua khi và chỉ khi <code>allowAt &lt;= now</code>; ngược lại <code>waitMs = ceil(allowAt - now)</code> và <code>Retry-After = Math.ceil(waitMs / 1000)</code>.</li>
  <li><strong>Cửa 2:</strong> Tại <code>80.000 QPS</code>, gửi script Lua <code>1.269 B</code> + <code>64 B</code> khung giao thức ngốn <code>101,70 MiB/s (~814 Mibps)</code> so với <code>7,93 MiB/s (~63 Mibps)</code> khi dùng <code>EVALSHA</code> 40 byte (tiết kiệm <code>92,2%</code>). Để chống nhảy lùi NTP, nếu <code>tat &gt; nowMs + burstWindowMs + emissionMs</code> thì kẹp <code>tat = nowMs + burstWindowMs</code> <em>và</em> ghi đè giá trị đã kẹp đó về Redis ngay cả khi trả <code>429</code> để request kế tiếp sau 1 giây đi qua bình thường.</li>
  <li><strong>Cửa 3:</strong> Trong Quota Leasing, ngay khi Redis trả <code>grant === 0</code> (đã cạn hạn mức cửa sổ), đánh dấu app node đã hết lượt trong cửa sổ đó để chặn cục bộ ngay (không đập Redis thêm nữa) — giảm từ <code>180</code> lệnh xuống còn <code>14</code> lệnh (<code>-92,2%</code>); còn khi tải lệch, 3 node nhàn sẽ kẹt <code>3 × (chunk - 1)</code> token (<code>27</code> khi <code>chunk=10</code>, giảm còn <code>3</code> khi <code>chunk=2</code>). Với G-Counter CRDT 3 vùng, phép <code>max(cur, incoming)</code> vừa luỹ đẳng, giao hoán, kết hợp nên gói tin WAN đến ngược thứ tự (<code>25</code> rồi <code>10</code>) vẫn hội tụ chuẩn xác. <strong>Giới hạn quan trọng:</strong> G-Counter CRDT thuần chỉ tăng và <em>không tự hết hạn hay đặt lại về 0 được</em> (nếu bạn tự xoá bộ đếm tại chỗ về 0 trong khi gói WAN trễ mang số cũ lớn hơn còn đang bay, phép <code>max()</code> sẽ làm sống lại số cũ!). Để đưa cửa sổ thời gian vào production, hãy tách khoá theo từng khung giờ (<code>rl:crdt:{key}:{window_id}</code> kèm <code>PEXPIRE = 2 × window</code>, có thể gộp khung hiện tại + khung trước để làm Sliding Window Counter phân tán) hoặc chạy GCRA cục bộ từng vùng kèm đồng bộ delta/hạn mức định kỳ.</li>
  <li><strong>Cửa 4:</strong> Giả định ước lượng <code>0,08 ms</code> CPU nginx, <code>1,5 ms</code> CPU Node.js và <code>1,2 KB/request</code> cho lưu lượng bão trên VPS 4 vCPU: <code>25.000</code> QPS tấn công + <code>600</code> QPS thật tạo lưu lượng vào VPS <code>245,8 Mbps</code> (lưu ý nếu cả 25k QPS đều mang body <code>8 KB</code> thì băng thông đã vọt lên <code>~1,6 Gbps</code> — body <code>8 KB</code> chỉ là thử nghiệm nhỏ ở bước <code>413</code>!) và cần <code>40,45</code> nhân (<code>1.011%</code> CPU → sập VPS!) nếu chặn tại App, <code>2,95</code> nhân tại nginx, và chỉ <code>0,95</code> nhân nếu chặn tại Biên. Khi bão tăng lên <code>80.000</code> QPS (<code>773,8 Mbps</code> ở mức <code>1,2 KB/req</code>), chính nginx cũng vượt ngưỡng sang <code>7,35</code> nhân (<code>&gt;4 vCPU</code>) — chứng minh lớp Biên là bắt buộc khi gặp lũ lớn.</li>
</ul></div>

<div class="callout danger"><p><strong>Gợi ý Bậc 3 — Chi tiết cài đặt Redis Lua, TCP blackhole &amp; HTTP:</strong></p>
<ul>
  <li><strong>Cửa 1 &amp; 2 (Redis Lua + <code>ioredis</code>):</strong> Bật Redis tạm bằng <code>batRedisTam(port)</code> từ <code>cong-cu/redis-tam.mjs</code> (luôn tắt trong <code>finally</code>, cổng trong dải <code>18700–18749</code>). Tính giờ Redis bằng <code>redis.call('TIME')</code> → <code>tonumber(t[1])*1000 + math.floor(tonumber(t[2])/1000)</code>; nạp Redis Functions qua <code>FUNCTION LOAD REPLACE</code> và gọi bằng <code>FCALL</code>; tự chữa lành khoá Fixed Window mồ côi bằng <code>if c == 1 or ttl == -1 then redis.call('PEXPIRE', ...)</code>.</li>
  <li><strong>Cửa 3 (3 Redis + TCP Blackhole):</strong> Bật 3 máy chủ Redis tạm ở <code>18702/18703/18704</code> cho SG/US/EU và chuẩn hoá thứ tự khóa Hash trước khi so khớp chuỗi JSON hội tụ. Với lỗ đen TCP (<code>18706</code>), tạo <code>net.createServer((sock) =&gt; sockets.push(sock))</code> nhận kết nối rồi im lặng hoàn toàn; khởi tạo mới <code>cbClient</code> ngay trước vòng lặp Cầu dao với <code>commandTimeout: 30</code>; và chờ <code>cTier.once('ready', ...)</code> trước khi chạy phép thử Redis UP ở cổng <code>18705</code>.</li>
  <li><strong>Cửa 4 (3 HTTP server + chuỗi 2 proxy + IPv6):</strong> Nối tiếp 3 server <code>node:http</code> (<code>18708 → 18709 → 18710</code>) cắt body <code>&gt; 4096 B</code> ở Gateway (<code>413</code>) và chạy <code>GCRA_LUA</code> ở App; nối <code>CF (18711) → nginx (18712) → App (18713)</code> gắn thêm IP kế tiếp vào <code>X-Forwarded-For</code> rồi duyệt <code>[...xff, peer]</code> từ phải sang trái bỏ qua tập <code>TRUSTED_PROXIES</code>; mở rộng <code>::</code> của IPv6 thành đủ 8 nhóm 16-bit rồi cắt 4 nhóm đầu thành <code>xxxx:xxxx:xxxx:xxxx::/64</code>.</li>
</ul></div>

<p><strong>Vòng đời Cầu dao (Circuit Breaker) &amp; suy giảm 3 hạng endpoint khi Redis chết hoặc treo im lặng (Cửa 3):</strong></p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1. CLOSED (Đóng)</span><span class="lz-t">Đường chạy Redis Lua bình thường</span><span class="lz-d">Cả 3 hạng gọi Redis Lua (<code>commandTimeout: 30 ms</code>, <code>enableOfflineQueue: false</code>). Hễ dính 3 lỗi/timeout liên tiếp thì bật cầu dao.</span></div>
  <div class="lz-step"><span class="lz-k">2. OPEN (Mở)</span><span class="lz-t">Không gọi Redis — dự phòng 3 hạng</span><span class="lz-d"><strong>Hạng 1 (Đọc):</strong> Fail-open về Bounded LRU. <strong>Hạng 2 (AI):</strong> Trần cục bộ siết chặt theo user + IP. <strong>Hạng 3 (Nạp mã/OTP):</strong> Fail-closed <code>503</code>.</span></div>
  <div class="lz-step"><span class="lz-k">3. HALF-OPEN (Nửa mở)</span><span class="lz-t">Gửi 1 lượt dò sau thời gian nghỉ</span><span class="lz-d">Cùng cơ chế <code>CLOSED/OPEN/HALF-OPEN</code> như cầu dao cổng AI của <code>cuongthai.com</code>, nhưng khác tín hiệu kích hoạt và thời gian nghỉ (cổng AI thật nghỉ 10 phút khi gặp <code>401/403</code> và dò mỗi 30 giây; còn cầu dao trong lab ngắt sau 3 lần timeout <code>30 ms</code> rồi thả 1 lượt dò khi hết thời gian nghỉ — Redis khoẻ lại thì đóng cầu dao về trạng thái chuẩn).</span></div>
</div>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">L0 · Biên (Cloudflare)</span><span class="lz-v">Hấp thụ lũ L3/L4, HTTP/2 Rapid Reset, chặn BadBot UA (<code>403</code>) và đặt trần rộng theo IP / IPv6 <code>/64</code> trước khi gói tin chạm card mạng VPS.</span></div>
  <div class="lz-layer"><span class="lz-k">L1 · Gateway (nginx)</span><span class="lz-v">Khoá tường lửa/mTLS tại origin (chặn <code>403</code> đi vòng), <code>set_real_ip_from</code> (chỉ thị nginx khai báo dải CIDR proxy tin cậy để tự bóc IP khách thật từ header proxy), <code>client_max_body_size</code> (<code>413</code>) và <code>limit_conn</code> + timeout chống <strong>Slowloris</strong> (kiểu tấn công giữ mở hàng nghìn kết nối TCP rồi gửi header nhỏ giọt cực chậm làm cạn worker).</span></div>
  <div class="lz-layer"><span class="lz-k">L2 · App + Redis Lua</span><span class="lz-v">Cost-Weighted GCRA theo <code>userId</code> + gói cước (<code>EVALSHA</code>/<code>FCALL</code>, <code>TIME</code> + kẹp NTP), G-Counter CRDT 3 vùng, và Cầu dao 3 hạng + Bounded LRU.</span></div>
</div>

<h3>4. Thang chấm Lab 5 (tổng 10 điểm)</h3>
<p>Tự chấm nghiêm khắc (mức đạt: <strong>8,0 / 10</strong>, không để lọt tranh chấp đồng thời, không khoá mồ côi <code>PTTL=-1</code>, không dùng <code>Map</code> không trần và không hở bypass origin):</p>

<table>
  <thead>
    <tr><th>Tiêu chí</th><th>Điểm</th><th>Đạt trọn điểm khi…</th><th>Trừ nặng (-1 đến -2 điểm)</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>1. Thuật toán, Vách đá RAM &amp; GCRA (5.1)</strong></td><td>2,5</td><td>Đo thật <code>MEMORY USAGE</code> Redis phơi bày bước nhảy ZSET <code>&gt;128</code> sang <code>skiplist</code> (<code>309,2×</code> GCRA, trần tệ nhất <code>~554,3 GiB</code> nếu 20M khoá đều đầy 150 mục, +40 B overhead giả định, RF=2) cùng đo thật ZSET-500 khi stress; chứng minh Fixed Window mép <code>2×</code>, Sliding Counter chặn oan (<code>13/20</code>), Token Bucket ≡ GCRA (<code>B+r×W</code>); chạy Cost-Weighted GCRA (<code>cost=1/3/5</code>) với <code>Retry-After</code> giây nguyên RFC 9110.</td><td>Chọn Sliding Log ZSET cho <code>limit &gt; 128</code> mà không kiểm RAM, tính phẳng <code>cost=1</code> cho AI, hoặc trả <code>Retry-After</code> bằng mili-giây.</td></tr>
    <tr><td><strong>2. Lua nguyên tử, EVALSHA/FCALL &amp; Đồng hồ (5.2)</strong></td><td>2,5</td><td>Chứng minh tiết kiệm <code>92,2%</code> băng thông ở <code>80k QPS</code>; đo tranh chấp 50 kết nối (Naive lọt <code>5×</code>, WATCH <code>296</code> retry vs Lua <code>0</code> retry); chứng minh tự chữa lành <code>PTTL=-1</code>; kiểm <code>SCRIPT FLUSH</code> (<code>defineCommand</code> &amp; <code>FCALL</code>); chứng minh Redis <code>TIME</code> + kẹp ghi chữa lành vượt nhảy lùi NTP <code>-90s</code> trong <code>1s</code>.</td><td>Dùng <code>GET → SET</code>, tách rời <code>INCR</code> và <code>EXPIRE</code>, tin <code>Date.now()</code> của app, hoặc kẹp <code>TAT</code> trong biến mà quên ghi ngược lại Redis.</td></tr>
    <tr><td><strong>3. Đa nút, CRDT 3 vùng &amp; Cầu dao (5.3)</strong></td><td>2,5</td><td>Đo 4 nút Local+Sync vs Leasing (cả tải đều và token kẹt khi tải lệch); chạy 3 Redis G-Counter CRDT thật chứng minh <code>0%</code> chặn oan 1 vùng, <code>100%</code> hội tụ 3 Hash và luỹ đẳng khi ngược thứ tự (kèm cách gắn cửa sổ <code>window_id</code> + TTL); chứng minh Cầu dao nhanh hơn <code>&gt;25×</code> trên TCP blackhole, đủ 3 hạng chịu lỗi + hồi phục và trần Bounded LRU.</td><td>Chia cứng hạn mức toàn cầu cho 3 vùng, fail-open ngây thơ không có Cầu dao khi TCP blackhole, fail-open cho nạp mã tín chỉ, hoặc dùng <code>Map</code> không trần.</td></tr>
    <tr><td><strong>4. 3 tầng, Chuỗi 2 Proxy &amp; NAT/IPv6 (5.4)</strong></td><td>2,5</td><td>Mô hình CPU/băng thông VPS 3 tầng (ghi rõ giả định bão <code>1,2 KB/req</code>) + chạy 3 server HTTP lọc <code>&gt;50%</code> rác (không miễn trừ <code>x-api-key</code> chưa xác thực ở Edge) và đếm tách bạch <code>Edge429/App429</code> từng nhóm; kiểm đủ 5 chế độ trên 2 proxy chứng minh Trusted-CIDR phải-sang-trái + khoá origin chặn bypass (<code>403</code>) &amp; giả XFF; chứng minh <code>0%</code> chặn oan Wi-Fi NAT &amp; chặn chuẩn IPv6 <code>/64</code>.</td><td>Miễn trừ <code>x-api-key</code> chưa xác thực ở Edge, giữ <code>trust proxy = 1</code> hoặc mở toang origin, chặn oan Wi-Fi trường bằng thuần IP, hoặc đếm IPv6 theo <code>/128</code>.</td></tr>
  </tbody>
</table>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — chọn Sliding Log ZSET vì thấy "chính xác tuyệt đối", hoặc kẹp nhảy lùi NTP mà quên ghi ngược xuống Redis.</strong> Hai lỗi im lặng rất hay đánh gục hệ thống khi ra thực tế: (1) Dưới <code>128</code> phần tử, Redis ZSET dùng cấu trúc nén <code>listpack</code> (<code>1.840 B</code> ở 100 mục) nên chạy thử trên máy thấy rất ổn. Tới ngày product nâng hạn mức lên <code>150/phút</code>, Redis tự chuyển sang <code>skiplist</code> (<code>14.840 B</code> — gấp <code>309,2×</code> GCRA!), đẩy <em>trần tệ nhất</em> (giả định cả 20 triệu khoá đều đầy 150 mục, cộng <code>40 B</code> overhead giả định và nhân <code>RF=2</code>) từ <code>~3,28 GiB</code> (<code>~&#36;49/tháng</code>) lên thẳng <code>~554,3 GiB</code> (<code>~&#36;8.315/tháng</code>). (2) Khi đồng hồ giật lùi <code>-90 giây</code> do NTP khiến <code>TAT</code> nằm tuốt 90 giây ở tương lai, nếu script Lua chỉ kẹp biến cục bộ <code>tat</code> rồi trả <code>429</code> mà <em>không</em> ghi giá trị đã kẹp ngược xuống Redis thì mọi request tiếp theo lại đọc đúng <code>TAT</code> bị nhiễm độc cũ và khoá người dùng suốt 91 giây! Hãy luôn dùng Cost-Weighted GCRA 1 số nguyên và ghi chữa lành xuống Redis khi kẹp.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — hiểu "Fail-Open" là bỏ qua lỗi Redis mà không gắn Cầu dao, hoặc bật <code>trust proxy = 1</code> sau chuỗi <code>Cloudflare → nginx → Express</code>.</strong> (1) Khi Redis sập gọn, TCP báo <code>ECONNREFUSED</code> trong <code>&lt;1 ms</code>; nhưng khi Redis bị treo im lặng (TCP blackhole / đứt nửa mạng), từng request một phải đứng chờ hết <code>commandTimeout</code> — trong phép đo thật của ta, 12 request ngây thơ ngốn <code>2.210,7 ms</code> so với <code>61,2 ms</code> (nhanh hơn <code>36,1×</code>) khi có Cầu dao ngắt sau 3 lỗi. Dưới tải đồng thời thật, Định luật Little (<code>L = λ × W</code>) lấp đầy toàn bộ luồng xử lý và kéo sập luôn cả app dù bạn đã cấu hình "fail-open"! (2) Sau chuỗi 2 proxy (đúng kiến trúc thật của <code>cuongthai.com</code>), đặt <code>trust proxy = 1</code> khiến Express lấy trúng IP biên của Cloudflare (<code>172.70.10.5</code>), làm một người bấm mạnh gây <code>429</code> dây chuyền cho toàn bộ người dùng khác — còn đặt <code>trust proxy = 2</code> mà không khoá tường lửa origin lại mở cửa cho kẻ xấu bắn thẳng nginx và giả mạo <code>X-Forwarded-For</code>.</p></div>

<div class="callout warn"><p><strong>Nếu… thì sao? &amp; Góc kẻ xấu xuyên cả 4 cửa:</strong> (1) <em>Nếu kẻ tấn công xả lũ tầng giao thức/dung lượng cực lớn — như sự cố công khai <strong>Cloudflare HTTP/2 Rapid Reset (CVE-2023-44487, công bố ngày 10/10/2023, đỉnh hơn 201 triệu req/giây</strong> theo <code>blog.cloudflare.com</code>), hay cơn sốt nhu cầu + bot khổng lồ như đợt mở bán trước vé tour Taylor Swift của <strong>Ticketmaster ngày 15/11/2022</strong> (định tính: lưu lượng và bot vượt xa năng lực hệ thống)?</em> Không một middleware Node.js hay chỉ thị <code>limit_conn</code> nào của nginx một mình chịu nổi 201 triệu req/giây cắt luồng HTTP/2 — bắt buộc phải hấp thụ ở tầng <strong>Biên (Cloudflare)</strong> + bản web server đã vá, bỏ bớt tải sớm (load shedding) và dùng phòng chờ ảo cho flash sale (học ở Chương 9). (2) <em>Nếu Redis hoặc một dịch vụ phụ thuộc bị treo chậm thay vì sập gọn thì sao?</em> Cả <strong>Google SRE Book (2016, chương "Addressing Cascading Failures")</strong> lẫn <strong>Amazon Builders' Library ("Timeouts, retries, and backoff with jitter")</strong> đều ghi nhận kịch bản <strong>sập dây chuyền (cascading failure)</strong> kinh điển này: khi một lớp cache/backend chậm hoặc treo, timeout dài làm đầy sạch luồng xử lý ở tầng gọi theo Định luật Little, đồng thời các lần thử lại không kiểm soát tạo ra <strong>bão retry (retry storm)</strong> nhân bội lưu lượng và đánh gục nốt các máy còn khoẻ như domino — giữ hệ thống kẹt chết ngay cả sau khi lỗi gốc đã qua. Cách phòng chuẩn là đặt timeout ngắn + truyền hạn chót (deadline propagation), giới hạn ngân sách retry (retry budget) kèm exponential backoff + jitter, gắn cầu dao (<code>CLOSED → OPEN → HALF-OPEN</code>) và bỏ tải sớm (load shedding). (3) <em>Kẻ xấu tấn công chính bộ rate limiter như thế nào?</em> Chúng ghép cả 4 cửa: bắn 50 request song song trên cùng nhịp để xuyên qua <code>GET → SET</code> không nguyên tử (Cửa 2), rải tải qua 3 khu vực hoặc tìm cách làm chậm Redis để kích hoạt fail-open ngây thơ rồi đốt tiền API AI (Cửa 3 — nhớ cách <code>cuongthai.com</code> bảo vệ cổng AI bằng giới hạn câu/phút, câu/ngày, câu/ngày theo IP, trần tiền hai mức theo ngày và cầu dao nghỉ 10 phút / dò mỗi 30 giây!), bỏ qua Cloudflare đánh thẳng IP VPS, rồi xoay hàng loạt địa chỉ IPv6 <code>/128</code> nhồi vào <code>Map</code> dự phòng không trần để gây tràn RAM <code>Exited 137</code> (cùng triệu chứng <code>Exited 137</code> từng gặp khi build song song hết RAM trên VPS 6 GB của <code>cuongthai.com</code>; ở đây nguyên nhân là <code>Map</code> phình không trần). Chỉ khoá chặt cả 4 cửa mới bẻ gãy được chuỗi đòn này.</p></div>

<h3>✅ Lời giải tham khảo (làm xong mới đọc)</h3>
<p>Lưu và chạy tệp <code>chay/sysd-5-5-lab/02-loi-giai-tham-khao.mjs</code> (cần Node 22+, <code>redis-server</code> trên PATH, <code>ioredis</code> 5 và <code>cong-cu/redis-tam.mjs</code>; mọi cổng <code>18701–18714</code> nằm gọn trong dải <code>18700–18749</code> và tự tắt sạch trong <code>finally</code>). Mọi tham số quan trọng đều ghi đè được qua biến môi trường để bạn kiểm tra ngay cả kịch bản chuẩn lẫn kịch bản stress 5 chiều:</p>

<pre><code class="language-javascript">// chay/sysd-5-5-lab/02-loi-giai-tham-khao.mjs
// Loi giai tham khao Lab Chuong 5 — PulseAPI (api.pulsecheck.vn): tong hop tron ven Bai 5.1 -&gt; 5.4.
// Chay mac dinh:
//   node chay/sysd-5-5-lab/02-loi-giai-tham-khao.mjs
// Chay kich ban stress 5 chieu:
//   ACTIVE_KEYS=50000000 LIMIT_PER_WINDOW=500 TIGHT_BURST=1 LEASE_CHUNK=2 WAN_ONEWAY_MS=150 ATTACK_QPS=80000 EDGE_LIMIT=4 node chay/sysd-5-5-lab/02-loi-giai-tham-khao.mjs
import http from 'node:http';
import net from 'node:net';
import { performance } from 'node:perf_hooks';
import Redis from 'ioredis';
import { batRedisTam } from '../../cong-cu/redis-tam.mjs';

const envNum = (k, def) =&gt; (process.env[k] !== undefined ? Number(process.env[k]) : def);
const CFG = {
  activeKeys: envNum('ACTIVE_KEYS', 20_000_000),
  peakQps: envNum('PEAK_QPS', 80_000),
  limitPerWindow: envNum('LIMIT_PER_WINDOW', 150),
  tightBurst: envNum('TIGHT_BURST', 3),
  concurrency: envNum('CONCURRENCY', 50),
  raceLimit: envNum('RACE_LIMIT', 10),
  leaseChunk: envNum('LEASE_CHUNK', 10),
  wanOnewayMs: envNum('WAN_ONEWAY_MS', 90),
  syncMs: envNum('SYNC_MS', 60),
  attackQps: envNum('ATTACK_QPS', 25_000),
  legitQps: envNum('LEGIT_QPS', 600),
  edgeLimit: envNum('EDGE_LIMIT', 6),
  maxLocalKeys: envNum('MAX_LOCAL_KEYS', 500),
};

const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));
const fmt = (n, d = 1) =&gt; n.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });
const fmtInt = (n) =&gt; Math.round(n).toLocaleString('en-US');
const pct = (arr, p) =&gt; {
  if (!arr.length) return 0;
  const s = [...arr].sort((a, b) =&gt; a - b);
  return s[Math.min(s.length - 1, Math.floor((p / 100) * (s.length - 1)))];
};

// Phong treo qua 19s (unref de khong giu tien trinh khi chay xong som)
const watchdog = setTimeout(() =&gt; {
  console.error('TIMEOUT: Script qua 19s — thoat khan cap.');
  process.exit(1);
}, 19_000);
watchdog.unref();

// Lua Cost-Weighted GCRA chuan production: toan nguyen ms, SET PX 1 lenh, chi doc khi 429,
// ho tro redis.call('TIME') hoac nowOverride cho test, va kep tuong lai + ghi chua lanh chong nhay lui NTP.
const GCRA_LUA = &#96;
local key = KEYS[1]
local emissionMs = tonumber(ARGV[1])
local burstUnits = tonumber(ARGV[2])
local cost = tonumber(ARGV[3])
local nowOverride = tonumber(ARGV[4])
local clampFuture = tonumber(ARGV[5])

local nowMs = nowOverride
if not nowMs or nowMs &lt;= 0 then
  local t = redis.call('TIME')
  nowMs = tonumber(t[1]) * 1000 + math.floor(tonumber(t[2]) / 1000)
end

local burstWindowMs = burstUnits * emissionMs
local tat = tonumber(redis.call('GET', key)) or nowMs
local clamped = 0

if clampFuture == 1 and tat &gt; nowMs + burstWindowMs + emissionMs then
  tat = nowMs + burstWindowMs
  clamped = 1
end

local base = tat
if base &lt; nowMs then base = nowMs end
local newTat = base + cost * emissionMs
local allowAt = newTat - burstWindowMs

if allowAt &lt;= nowMs then
  local ttlMs = math.max(1000, newTat - nowMs + 1000)
  redis.call('SET', key, tostring(newTat), 'PX', ttlMs)
  local remaining = math.floor((nowMs + burstWindowMs - newTat) / emissionMs)
  if remaining &lt; 0 then remaining = 0 end
  return {1, remaining, 0, newTat, clamped}
else
  if clamped == 1 then
    local healTtl = math.max(1000, tat - nowMs + 1000)
    redis.call('SET', key, tostring(tat), 'PX', healTtl)
  end
  local waitMs = math.ceil(allowAt - nowMs)
  return {0, 0, waitMs, tat, clamped}
end
&#96;;

const GCRA_FUNC_LIB = &#96;#!lua name=pulse_rl
redis.register_function('gcra_allow', function(keys, args)
  local key = keys[1]
  local emissionMs = tonumber(args[1])
  local burstUnits = tonumber(args[2])
  local cost = tonumber(args[3])
  local t = redis.call('TIME')
  local nowMs = tonumber(t[1]) * 1000 + math.floor(tonumber(t[2]) / 1000)
  local burstWindowMs = burstUnits * emissionMs
  local tat = tonumber(redis.call('GET', key)) or nowMs
  if tat &gt; nowMs + burstWindowMs + emissionMs then tat = nowMs + burstWindowMs end
  local base = tat &lt; nowMs and nowMs or tat
  local newTat = base + cost * emissionMs
  local allowAt = newTat - burstWindowMs
  if allowAt &lt;= nowMs then
    local ttlMs = math.max(1000, newTat - nowMs + 1000)
    redis.call('SET', key, tostring(newTat), 'PX', ttlMs)
    return {1, math.max(0, math.floor((nowMs + burstWindowMs - newTat) / emissionMs)), 0}
  end
  return {0, 0, math.ceil(allowAt - nowMs)}
end)
&#96;;

// ============================================================================
// CUA 1 (BAI 5.1): Do MEMORY USAGE that + uoc luong RAM, 5 thuat toan &amp; Cost-Weighted GCRA
// ============================================================================
async function giaiCua1ThuatToan(redis) {
  console.log('&#92;n=== CUA 1 (BAI 5.1): THUAT TOAN, MEMORY USAGE THAT &amp; COST-WEIGHTED GCRA ===');
  const rf = 2;
  const usdPerGiB = 15;
  const toGiB = (bytes) =&gt; bytes / (1024 ** 3);

  await redis.del('m:gcra', 'm:tb', 'm:z100', 'm:z150', 'm:zlim');
  await redis.set('m:gcra', String(Date.now() + 5000), 'PX', 60_000);
  await redis.hset('m:tb', 'tokens', '150', 'ts', String(Date.now()));
  await redis.pexpire('m:tb', 60_000);
  const p100 = redis.pipeline();
  for (let i = 0; i &lt; 100; i++) p100.zadd('m:z100', Date.now() + i, &#96;r_&#36;{i}&#96;);
  p100.pexpire('m:z100', 60_000);
  await p100.exec();
  const p150 = redis.pipeline();
  for (let i = 0; i &lt; 150; i++) p150.zadd('m:z150', Date.now() + i, &#96;r_&#36;{i}&#96;);
  p150.pexpire('m:z150', 60_000);
  await p150.exec();

  const memGcra = await redis.call('MEMORY', 'USAGE', 'm:gcra');
  const encGcra = await redis.call('OBJECT', 'ENCODING', 'm:gcra');
  const memTb = await redis.call('MEMORY', 'USAGE', 'm:tb');
  const encTb = await redis.call('OBJECT', 'ENCODING', 'm:tb');
  const memZ100 = await redis.call('MEMORY', 'USAGE', 'm:z100');
  const encZ100 = await redis.call('OBJECT', 'ENCODING', 'm:z100');
  const memZ150 = await redis.call('MEMORY', 'USAGE', 'm:z150');
  const encZ150 = await redis.call('OBJECT', 'ENCODING', 'm:z150');

  let memZLim = CFG.limitPerWindow === 150 ? memZ150 : CFG.limitPerWindow === 100 ? memZ100 : null;
  let encZLim = CFG.limitPerWindow === 150 ? encZ150 : CFG.limitPerWindow === 100 ? encZ100 : null;
  let zLimMeasured = memZLim !== null;
  if (!zLimMeasured &amp;&amp; CFG.limitPerWindow &lt;= 5000) {
    const pLim = redis.pipeline();
    for (let i = 0; i &lt; CFG.limitPerWindow; i++) pLim.zadd('m:zlim', Date.now() + i, &#96;r_&#36;{i}&#96;);
    pLim.pexpire('m:zlim', 60_000);
    await pLim.exec();
    memZLim = await redis.call('MEMORY', 'USAGE', 'm:zlim');
    encZLim = await redis.call('OBJECT', 'ENCODING', 'm:zlim');
    zLimMeasured = true;
  }
  const zBytesPerKey = zLimMeasured
    ? memZLim
    : (CFG.limitPerWindow &lt;= 128
      ? Math.round((memZ100 / 100) * CFG.limitPerWindow)
      : Math.round((memZ150 / 150) * CFG.limitPerWindow));

  // Uoc luong tran te nhat gia dinh moi khoa day limitPerWindow muc (+40 B overhead gia dinh, RF=2)
  const overhead = 40;
  const gcraClusterGiB = toGiB(CFG.activeKeys * (memGcra + overhead)) * rf;
  const tbClusterGiB = toGiB(CFG.activeKeys * (memTb + overhead)) * rf;
  const zClusterGiB = toGiB(CFG.activeKeys * (zBytesPerKey + overhead)) * rf;

  console.log(&#96;[1A] Do MEMORY USAGE that (Redis 8.2.2) &amp; tran te nhat &#36;{fmtInt(CFG.activeKeys)} khoa day limit=&#36;{CFG.limitPerWindow} (+&#36;{overhead}B gia dinh, RF=&#36;{rf}, $&#36;{usdPerGiB}/GiB):&#96;);
  console.log(&#96;  GCRA (1 TAT)            : &#36;{encGcra.padEnd(8)} | &#36;{memGcra} B/khoa (1.0x) | cum ~&#36;{fmt(gcraClusterGiB, 2)} GiB (~$&#36;{fmtInt(gcraClusterGiB * usdPerGiB)}/thang)&#96;);
  console.log(&#96;  Token Bucket (Hash 2f)  : &#36;{encTb.padEnd(8)} | &#36;{memTb} B/khoa (&#36;{fmt(memTb / memGcra, 1)}x) | cum ~&#36;{fmt(tbClusterGiB, 2)} GiB (~$&#36;{fmtInt(tbClusterGiB * usdPerGiB)}/thang)&#96;);
  console.log(&#96;  Sliding Log (ZSET 100)  : &#36;{encZ100.padEnd(8)} | &#36;{fmtInt(memZ100)} B/khoa (&#36;{fmt(memZ100 / memGcra, 1)}x) | duoi nguong 128 -&gt; listpack&#96;);
  if (CFG.limitPerWindow === 150) {
    console.log(&#96;  Sliding Log (ZSET 150)  : &#36;{encZ150.padEnd(8)} | &#36;{fmtInt(memZ150)} B/khoa (&#36;{fmt(memZ150 / memGcra, 1)}x) | vuot 128 -&gt; skiplist! tran te nhat ~&#36;{fmt(zClusterGiB, 1)} GiB (~$&#36;{fmtInt(zClusterGiB * usdPerGiB)}/thang)&#96;);
  } else {
    console.log(&#96;  Sliding Log (ZSET 150)  : &#36;{encZ150.padEnd(8)} | &#36;{fmtInt(memZ150)} B/khoa (&#36;{fmt(memZ150 / memGcra, 1)}x) | vuot 128 -&gt; skiplist!&#96;);
    const tag = zLimMeasured ? &#96;do that &#36;{CFG.limitPerWindow} muc&#96; : &#96;ngoai suy tuyen tinh&#96;;
    console.log(&#96;  Sliding Log (ZSET &#36;{CFG.limitPerWindow})  : &#36;{(encZLim || 'skiplist').padEnd(8)} | &#36;{fmtInt(zBytesPerKey)} B/khoa (&#36;{fmt(zBytesPerKey / memGcra, 1)}x) | &#36;{tag}! tran te nhat ~&#36;{fmt(zClusterGiB, 1)} GiB (~$&#36;{fmtInt(zClusterGiB * usdPerGiB)}/thang)&#96;);
  }

  // [1B] Doi dau 5 thuat toan tren 3 kich ban (LIMIT=10, W=10s)
  const L = 10, W = 10_000, T = W / L;
  const makeAlgos = () =&gt; ({
    'Fixed Window': (() =&gt; { const m = new Map(); return (ts) =&gt; { const w = Math.floor(ts / W); const c = m.get(w) || 0; if (c &lt; L) { m.set(w, c + 1); return true; } return false; }; })(),
    'Sliding Log': (() =&gt; { const a = []; return (ts) =&gt; { while (a.length &amp;&amp; a[0] &lt;= ts - W) a.shift(); if (a.length &lt; L) { a.push(ts); return true; } return false; }; })(),
    'Sliding Counter': (() =&gt; { const m = new Map(); return (ts) =&gt; { const w = Math.floor(ts / W); const el = ts - w * W; const prev = m.get(w - 1) || 0; const cur = m.get(w) || 0; if (prev * (1 - el / W) + cur &lt; L) { m.set(w, cur + 1); return true; } return false; }; })(),
    'Token Bucket(B=10)': (() =&gt; { let tok = L, last = 0, rate = L / W; return (ts) =&gt; { tok = Math.min(L, tok + (ts - last) * rate); last = ts; if (tok &gt;= 1) { tok -= 1; return true; } return false; }; })(),
    'GCRA (B=10)': (() =&gt; { let tat = 0; return (ts) =&gt; { const nt = Math.max(tat, ts) + T; if (nt - L * T &lt;= ts) { tat = nt; return true; } return false; }; })(),
    [&#96;GCRA (B=&#36;{CFG.tightBurst})&#96;]: (() =&gt; { let tat = 0; return (ts) =&gt; { const nt = Math.max(tat, ts) + T; if (nt - CFG.tightBurst * T &lt;= ts) { tat = nt; return true; } return false; }; })(),
  });
  const sc1 = [...Array.from({ length: 10 }, (_, i) =&gt; 9_800 + i * 15), ...Array.from({ length: 10 }, (_, i) =&gt; 10_010 + i * 15)];
  const sc2 = [...Array.from({ length: 10 }, (_, i) =&gt; 100 + i * 20), ...Array.from({ length: 10 }, (_, i) =&gt; 12_000 + i * 20)];
  const sc3 = [...Array.from({ length: 10 }, (_, i) =&gt; 0 + i * 15), ...Array.from({ length: 10 }, (_, i) =&gt; 1_000 + i * 500)];
  const runSc = (times) =&gt; {
    const out = {};
    for (const [name, fn] of Object.entries(makeAlgos())) {
      const passed = [];
      for (const t of times) if (fn(t)) passed.push(t);
      let max1s = 0;
      for (let i = 0; i &lt; passed.length; i++) { let j = i; while (j &lt; passed.length &amp;&amp; passed[j] - passed[i] &lt; 1000) j++; if (j - i &gt; max1s) max1s = j - i; }
      out[name] = &#96;&#36;{passed.length}/20(1s:&#36;{max1s})&#96;;
    }
    return out;
  };
  const r1 = runSc(sc1), r2 = runSc(sc2), r3 = runSc(sc3);
  console.log(&#96;[1B] Doi dau 5 thuat toan (LIMIT=10, W=10s, TIGHT_BURST=&#36;{CFG.tightBurst}) — format: qua/20(max1s):&#96;);
  for (const name of Object.keys(r1)) console.log(&#96;  &#36;{name.padEnd(19)} | Boundary: &#36;{r1[name].padEnd(12)} | FrontLoaded: &#36;{r2[name].padEnd(12)} | MicroBurst: &#36;{r3[name]}&#96;);

  // [1C] Cost-Weighted GCRA tren 1 khoa Redis
  await redis.del('rl:{u_pulse}:cw');
  const cwSeq = [
    { t: 10_000, ep: 'GET /v1/problems', cost: 1 },
    { t: 10_100, ep: 'POST /v1/judge/run', cost: 3 },
    { t: 10_200, ep: 'POST /v1/ai/hint', cost: 5 },
    { t: 10_400, ep: 'POST /v1/ai/hint', cost: 5 },
    { t: 14_500, ep: 'POST /v1/ai/hint', cost: 5 },
  ];
  console.log('[1C] Cost-Weighted GCRA tren 1 khoa Redis {u_pulse} (T=1000ms, B=10, Retry-After RFC 9110 = ceil(waitMs/1000)):');
  for (const step of cwSeq) {
    const [allowed, rem, waitMs, newTat] = await redis.eval(GCRA_LUA, 1, 'rl:{u_pulse}:cw', 1000, 10, step.cost, step.t, 1);
    const raSec = waitMs &gt; 0 ? Math.ceil(waitMs / 1000) : 0;
    const status = allowed === 1 ? '200 OK ' : &#96;429 NO (wait=&#36;{waitMs}ms, Retry-After=&#36;{raSec}s)&#96;;
    console.log(&#96;  t=&#36;{String(step.t - 10_000).padStart(4)}ms | &#36;{step.ep.padEnd(18)} (cost=&#36;{step.cost}) -&gt; &#36;{status} | TAT=&#36;{newTat - 10_000} | con=&#36;{rem}&#96;);
  }
}

// Cac Cua 2, 3, 4 chay tiep trong chay/sysd-5-5-lab/02-loi-giai-tham-khao.mjs:
// - giaiCua2RedisLua(): bang thong EVAL vs EVALSHA o 80k QPS, race 50 ket noi (Naive vs WATCH vs Lua),
//   tu chua lanh khoa mo coi PTTL=-1, SCRIPT FLUSH (NOSCRIPT vs defineCommand vs FCALL), lech gio 3 node &amp; kep NTP -90s
// - giaiCua3PhanTan(): 4 node Local+Sync vs Quota Leasing (deu &amp; lech tai), 3 Redis 8.2.2 G-Counter CRDT doc lap,
//   TCP blackhole that (:18706) Naive vs Cau dao, giet/bat Redis 3 hang (:18705) &amp; Bounded LRU (10,000 IP gia)
// - giaiCua4DatDau(): mo hinh CPU 3 tang + 3 HTTP server noi tiep (:18708-&gt;:18709-&gt;:18710 + Redis :18707),
//   chuoi 2 proxy (:18711-&gt;:18712-&gt;:18713) 5 che do + khoa origin, NAT Wi-Fi &amp; IPv6 /64 tren Redis :18714</code></pre>

<p>Output chuẩn chép nguyên văn từ một lần chạy thật <code>node chay/sysd-5-5-lab/02-loi-giai-tham-khao.mjs</code> trên máy soạn (macOS arm64, Node v26.8.1, Redis 8.2.2 — máy bạn sẽ có con số mili-giây, byte skiplist ngẫu nhiên và số lần vượt đồng bộ bất đồng bộ dao động nhẹ):</p>

<div class="out">=== CUA 1 (BAI 5.1): THUAT TOAN, MEMORY USAGE THAT &amp; COST-WEIGHTED GCRA ===
[1A] Do MEMORY USAGE that (Redis 8.2.2) &amp; tran te nhat 20,000,000 khoa day limit=150 (+40B gia dinh, RF=2, $15/GiB):
  GCRA (1 TAT)            : int      | 48 B/khoa (1.0x) | cum ~3.28 GiB (~$49/thang)
  Token Bucket (Hash 2f)  : listpack | 64 B/khoa (1.3x) | cum ~3.87 GiB (~$58/thang)
  Sliding Log (ZSET 100)  : listpack | 1,840 B/khoa (38.3x) | duoi nguong 128 -&gt; listpack
  Sliding Log (ZSET 150)  : skiplist | 14,840 B/khoa (309.2x) | vuot 128 -&gt; skiplist! tran te nhat ~554.3 GiB (~$8,315/thang)
[1B] Doi dau 5 thuat toan (LIMIT=10, W=10s, TIGHT_BURST=3) — format: qua/20(max1s):
  Fixed Window        | Boundary: 20/20(1s:20) | FrontLoaded: 20/20(1s:10) | MicroBurst: 10/20(1s:10)
  Sliding Log         | Boundary: 10/20(1s:10) | FrontLoaded: 20/20(1s:10) | MicroBurst: 10/20(1s:10)
  Sliding Counter     | Boundary: 11/20(1s:11) | FrontLoaded: 13/20(1s:10) | MicroBurst: 10/20(1s:10)
  Token Bucket(B=10)  | Boundary: 10/20(1s:10) | FrontLoaded: 20/20(1s:10) | MicroBurst: 15/20(1s:10)
  GCRA (B=10)         | Boundary: 10/20(1s:10) | FrontLoaded: 20/20(1s:10) | MicroBurst: 15/20(1s:10)
  GCRA (B=3)          | Boundary: 3/20(1s:3)   | FrontLoaded: 6/20(1s:3)   | MicroBurst: 8/20(1s:3)
[1C] Cost-Weighted GCRA tren 1 khoa Redis {u_pulse} (T=1000ms, B=10, Retry-After RFC 9110 = ceil(waitMs/1000)):
  t=   0ms | GET /v1/problems   (cost=1) -&gt; 200 OK  | TAT=1000 | con=9
  t= 100ms | POST /v1/judge/run (cost=3) -&gt; 200 OK  | TAT=4000 | con=6
  t= 200ms | POST /v1/ai/hint   (cost=5) -&gt; 200 OK  | TAT=9000 | con=1
  t= 400ms | POST /v1/ai/hint   (cost=5) -&gt; 429 NO (wait=3600ms, Retry-After=4s) | TAT=9000 | con=0
  t=4500ms | POST /v1/ai/hint   (cost=5) -&gt; 200 OK  | TAT=14000 | con=0

=== CUA 2 (BAI 5.2): REDIS LUA NGUYEN TU, EVALSHA/FCALL &amp; DONG HO NTP ===
[2A] Bang thong tai 80,000 QPS (script=1269B + 64B khung):
  Raw EVAL: 101.70 MiB/s (~814 Mibps) vs EVALSHA: 7.93 MiB/s (~63 Mibps) -&gt; tiet kiem 92.2%
  Race 50 ket noi (LIMIT=10):
    Naive GET-&gt;SET   : qua=50/50 (VUOT 5.00x, gia tri ket=1) | 11.86 ms
    WATCH/MULTI/EXEC : qua=10/50 | 346 luot thu (296 retry) | 20.81 ms
    Lua EVALSHA      : qua=10/50 | 50 luot (0 retry) | 1.90 ms
  Khoa mo coi INCR+crash : truoc PTTL=-1ms (vinh vien!) -&gt; sau Lua tu chua lanh PTTL=60000ms
[2B] Kiem chung SCRIPT FLUSH SYNC:
  Raw EVALSHA -&gt; "NOSCRIPT No matching script. Please use EVAL." | defineCommand auto-reload -&gt; allowed=1 | Redis Function FCALL -&gt; allowed=1
[2C] Dong ho lech (0/+3000/-3000ms, 8 req): App-Clock qua=4/8 vs 1-Clock Redis TIME qua=5/8
  Nhay lui NTP -90s : Khong kep -&gt; #4 ok=0(wait=91000ms, RA=91s), #5(+1s) ok=0(wait=90000ms)
                      Co kep+ghi-&gt; #4 ok=0(wait=1000ms, clamped=1), #5(+1s) ok=1(wait=0ms, phuc hoi sau 1s!)

=== CUA 3 (BAI 5.3): DA NUT, 3 REDIS DA VUNG CRDT &amp; CIRCUIT BREAKER ===
[3A] 4 app node chung 1 Redis (LIMIT=100, 180 req, LEASE_CHUNK=10):
  Central Sync        : qua=100/180 (lech 0.0%) | 180 lenh Redis | p99=0.114 ms
  Local+Sync (50ms)   : qua=118/180 (vuot +18) | 28 lenh (-84.4%) | p99=0.001 ms
  Local+Sync (200ms)  : qua=160/180 (vuot +60) | 8 lenh (-95.6%) | p99=0.001 ms
  Leasing (deu tai)   : qua=100/180 (vuot 0) | 14 lenh (-92.2%) | stranded=0
  Leasing (lech tai)  : qua=73/180 (chan oan 27) | 11 lenh | stranded=27
[3B] 3 Redis 8.2.2 doc lap SG/US/EU (GLOBAL_LIMIT=60, SYNC=60ms, WAN_1WAY=90ms):
  Chia cung (20/vung) : 1-vung SG qua=20/60 (chan oan 40 = 66.7%!)
  Doc lap (khong sync): 3-vung qua=120/120 (vuot +60 = +100.0%!)
  G-Counter CRDT Sync : 1-vung SG qua=60/60 (0 chan oan) | 3-vung qua=78/120 (vuot +18) | 7 vong WAN
  Hoi tu 3 Hash (KHOP 100%): SG={"SG":"26","US":"26","EU":"26"} | nguoc thu tu US=25-&gt;25, US=10-&gt;25
[3C] TCP Blackhole (:18706, 12 req) &amp; 3 hang endpoint (Redis :18705):
  Naive Fail-Open (200ms) : 12 lan goi Redis | tong 2,210.7 ms
  Circuit Breaker (30ms)  : 3 lan goi -&gt; OPEN | local qua=4/12 | tong 61.2 ms (nhanh hon 36.1x)
  Redis UP (Tier 3) : 4x200/2x429/0x503 | Redis DOWN -&gt; T1(Read/FailOpen)=3x200/3x429/0x503, T2(AI/StrictLocal)=1x200/5x429/0x503, T3(Billing/FailClosed)=0x200/0x429/6x503 | Redis BACK (T3)=4x200/2x429/0x503
  Bounded LRU (tran=500) : bom 10,000 IP gia -&gt; Map.size=500 (chong OOM Exited 137)

=== CUA 4 (BAI 5.4): 3 TANG CHAN, CHUOI 2 PROXY, NAT WI-FI &amp; IPV6 /64 ===
[4A] Mo hinh tai nguyen 3 tang (gia dinh nginx=0.08ms, app=1.5ms, bao=1.2KB/req, VPS=4 vCPU, ATTACK=25,000 + LEGIT=600 QPS):
  Chan tai Edge (CF) : VPS in=5.8 Mbps | CPU ~0.95 core | Redis=600 ops/s
  Chan tai GW (nginx): VPS in=245.8 Mbps | CPU ~2.95 core (con du) | Redis=600 ops/s
  Chan tai App (Node): VPS in=245.8 Mbps | CPU ~40.45 core (1,011% CPU -&gt; SAP VPS!) | Redis=25,600 ops/s
  Chuoi 3 HTTP server (:18708-&gt;:18709-&gt;:18710, EDGE_LIMIT=6, 31 req):
    Cham tang: Edge=31 | GW=19 | App=15 | RedisLua=15 -&gt; loc 16/31 (51.6%) truoc App!
    Ket qua  : Bot403=8 | Spam(Edge=4,App=4) | Body413=4 | FreeAI(1x200/0xEdge429/3xApp429) | ProAI(4x200/0xEdge429/1xApp429)
[4B] Chuoi 2 proxy that (CF :18711 -&gt; nginx :18712 -&gt; App :18713, LIMIT=3):
  1. trust proxy=false : App thay 172.18.0.2 -&gt; User B bi 429 (CHET OAN!)
  2. trust proxy=1     : App thay 172.70.10.5 (Cloudflare!) -&gt; User B bi 429 (CHET OAN!)
  3. trust proxy=true  : Attacker gia XFF lot 6/6 (QUA MAT RATE LIMIT!)
  4. trust proxy=2 (ho): Bypass ban thang nginx lot 6/6 (BYPASS CLOUDFLARE!)
  5. TrustedCIDR+Khoa  : Bypass=6x403 | Nhoi 2 IP gia qua CF van boc chuan 198.51.100.200 (3x200/3x429)
[4C] NAT Wi-Fi (30 SV + 1 scraper chung 203.0.113.88) &amp; IPv6 /64 (Redis :18714):
  Wi-Fi NAT : IP-only chan oan=30/30 (100.0%) vs Da chieu chan oan=0/30 (0.0%, scraper 10 qua/5 chan)
  IPv6 (20 IP cung /64, LIMIT=5) : /128 lot=20/20 vs chuan hoa 2001:0db8:cafe:1234::/64 -&gt; 5 qua / 15 chan

KET LUAN: PulseAPI da qua du 4 cua Chuong 5 bang so do chay that tren Redis 8.2.2 + HTTP + TCP!</div>

<p>Giờ đẩy chính tệp lời giải đó qua <strong>kịch bản stress 5 chiều</strong> (<code>50 triệu</code> khoá, <code>limit=500</code> — đo trực tiếp <code>MEMORY USAGE</code> trên ZSET 500 mục thật, siết <code>TIGHT_BURST=1</code>, hạ lô <code>LEASE_CHUNK=2</code>, tăng trễ mạng <code>WAN_ONEWAY_MS=150</code>, tăng bão tấn công lên <code>ATTACK_QPS=80.000</code> và siết <code>EDGE_LIMIT=4</code>):</p>

<pre><code class="language-bash">ACTIVE_KEYS=50000000 LIMIT_PER_WINDOW=500 TIGHT_BURST=1 LEASE_CHUNK=2 WAN_ONEWAY_MS=150 ATTACK_QPS=80000 EDGE_LIMIT=4 node chay/sysd-5-5-lab/02-loi-giai-tham-khao.mjs</code></pre>

<div class="out">[1A] Do MEMORY USAGE that (Redis 8.2.2) &amp; tran te nhat 50,000,000 khoa day limit=500 (+40B gia dinh, RF=2, $15/GiB):
  GCRA (1 TAT)            : int      | 48 B/khoa (1.0x) | cum ~8.20 GiB (~$123/thang)
  Token Bucket (Hash 2f)  : listpack | 64 B/khoa (1.3x) | cum ~9.69 GiB (~$145/thang)
  Sliding Log (ZSET 150)  : skiplist | 15,320 B/khoa (319.2x) | vuot 128 -&gt; skiplist!
  Sliding Log (ZSET 500)  : skiplist | 46,488 B/khoa (968.5x) | do that 500 muc! tran te nhat ~4,333.3 GiB (~$64,999/thang)
…
  GCRA (B=1)          | Boundary: 1/20(1s:1)   | FrontLoaded: 2/20(1s:1)   | MicroBurst: 6/20(1s:1)
…
[3A] 4 app node chung 1 Redis (LIMIT=100, 180 req, LEASE_CHUNK=2):
  Leasing (deu tai)   : qua=100/180 (vuot 0) | 54 lenh (-70.0%) | stranded=0
  Leasing (lech tai)  : qua=97/180 (chan oan 3) | 51 lenh | stranded=3
[3B] 3 Redis 8.2.2 doc lap SG/US/EU (GLOBAL_LIMIT=60, SYNC=60ms, WAN_1WAY=150ms):
  G-Counter CRDT Sync : 1-vung SG qua=60/60 (0 chan oan) | 3-vung qua=93/120 (vuot +33) | 7 vong WAN
  Hoi tu 3 Hash (KHOP 100%): SG={"SG":"31","US":"31","EU":"31"} | nguoc thu tu US=25-&gt;25, US=10-&gt;25
…
[4A] Mo hinh tai nguyen 3 tang (gia dinh nginx=0.08ms, app=1.5ms, bao=1.2KB/req, VPS=4 vCPU, ATTACK=80,000 + LEGIT=600 QPS):
  Chan tai Edge (CF) : VPS in=5.8 Mbps | CPU ~0.95 core | Redis=600 ops/s
  Chan tai GW (nginx): VPS in=773.8 Mbps | CPU ~7.35 core (QUA TAI CPU!) | Redis=600 ops/s
  Chan tai App (Node): VPS in=773.8 Mbps | CPU ~127.35 core (3,184% CPU -&gt; SAP VPS!) | Redis=80,600 ops/s
  Chuoi 3 HTTP server (:18708-&gt;:18709-&gt;:18710, EDGE_LIMIT=4, 31 req):
    Cham tang: Edge=31 | GW=16 | App=12 | RedisLua=12 -&gt; loc 19/31 (61.3%) truoc App!
    Ket qua  : Bot403=8 | Spam(Edge=6,App=2) | Body413=4 | FreeAI(1x200/0xEdge429/3xApp429) | ProAI(4x200/1xEdge429/0xApp429)</div>

<p><strong>Đọc 4 cú lật quyết định giữa mức chuẩn và mức stress:</strong></p>
<ul>
  <li><strong>Vách đá RAM &amp; kiểm soát xung ở Cửa 1:</strong> Đo trực tiếp <code>MEMORY USAGE</code> của ZSET 500 mục thật ra <code>46.488 B/khoá</code> (gấp <code>968,5×</code> GCRA). Tăng lên <code>50 triệu</code> khoá vẫn giữ GCRA ở mức dễ chịu <code>~8,20 GiB (~&#36;123/tháng)</code> trong khi Sliding Log <code>skiplist</code> chạm <em>trần tệ nhất</em> (nếu mọi khoá đều đầy 500 mục, cộng 40 B overhead giả định, <code>RF=2</code>) tới <code>~4.333,3 GiB (~&#36;64.999/tháng)</code>. Siết <code>TIGHT_BURST=1</code> ghìm chặt mọi kịch bản xuống đúng <code>1 req/giây</code> (<code>1s:1</code>).</li>
  <li><strong>Kích thước lô Leasing vs vật lý WAN ở Cửa 3:</strong> Thu nhỏ <code>LEASE_CHUNK</code> từ <code>10</code> xuống <code>2</code> cứu tải lệch — kéo lượng chặn oan do token kẹt từ <code>27</code> tụt còn đúng <code>3</code> (<code>97/180</code> qua) — đổi lại số lệnh Redis tăng từ <code>11</code> lên <code>51</code>. Trong khi đó, tăng độ trễ WAN một chiều từ <code>90 ms</code> lên <code>150 ms</code> đẩy vượt ngưỡng CRDT 3 vùng từ <code>+18</code> lên <code>+33</code> (vẫn hội tụ <code>100%</code> cả 3 Hash) — chứng minh độ trễ vật lý (<code>WAN_1WAY</code>), chứ không chỉ chu kỳ đồng bộ, quyết định sàn vượt ngưỡng đa vùng.</li>
  <li><strong>Điểm gãy CPU &amp; bẫy trần Edge ở Cửa 4:</strong> Tại <code>80.000</code> QPS tấn công (giả định <code>1,2 KB/req</code> → <code>773,8 Mbps</code>), ngay cả Gateway nginx cũng vượt ngưỡng VPS 4 vCPU (<code>7,35 nhân</code> → <code>QUA TAI CPU!</code>), biến lớp Biên thành bắt buộc. Còn hạ <code>EDGE_LIMIT</code> từ <code>6</code> xuống <code>4</code> nâng tỉ lệ lọc trước App lên <code>61,3%</code> (<code>19/31</code>) — và bộ đếm tách bạch <code>Edge429/App429</code> chứng minh thẳng trên output rằng <code>ProAI</code> đổi từ <code>(4x200/0xEdge429/1xApp429)</code> sang <code>(4x200/1xEdge429/0xApp429)</code> trong khi <code>FreeAI</code> vẫn giữ <code>0xEdge429</code>! Vì Edge không miễn trừ <code>x-api-key</code> chưa xác thực, lượt thứ 5 của người dùng Pro AI bị cắt ngay ở Edge (<code>App=12</code> thay vì <code>15</code>), nhắc bạn rằng trần IP tại Biên luôn phải rộng hơn xung đỉnh của gói trả phí cao nhất.</li>
</ul>

<h3>🚀 Thử thách thêm (cho người muốn đi sâu)</h3>
<ul>
  <li><strong>Thử thách 1 — Ngưỡng xả động (dynamic flush threshold) cho Local+Sync:</strong> Sửa hàm <code>runLocalSync()</code> trong <code>chay/sysd-5-5-lab/02-loi-giai-tham-khao.mjs</code> để mỗi node tự đẩy lên Redis sớm hơn chu kỳ hễ <code>localDelta[n] &gt;= Math.max(1, Math.floor((limit - localKnown[n]) / nodes))</code>. Đo xem mức vượt ở chu kỳ <code>200 ms</code> giảm bao nhiêu so với mức chuẩn <code>+60</code>.</li>
  <li><strong>Thử thách 2 — Phòng thủ kép IPv6 <code>/64</code> + <code>/56</code> (chống xoay Prefix Delegation):</strong> Mở rộng <code>giaiCua4DatDau()</code> (phần <code>[4C]</code>) để đối phó <strong>prefix delegation</strong> (cấp phát tiền tố IPv6 — nhà mạng cấp cho mỗi hộ gia đình nguyên khối <code>/56</code> gồm 256 mạng con <code>/64</code>, cho phép kẻ tấn công xoay qua 8 subnet <code>/64</code> khác nhau trong <code>2001:db8:cafe:1200::/56</code>). Thêm xô ẩn danh thô theo <code>/56</code> song song với xô <code>/64</code> và kiểm chứng kẻ tấn công bị chặn gọn trong khi người dùng thường không bị ảnh hưởng.</li>
  <li><strong>Thử thách 3 — Chế độ chạy bóng (Shadow / Dry-Run) với log cấu trúc <code>blocked_by_layer</code>:</strong> Thêm cờ <code>DRY_RUN=1</code> vào Cửa 4 của <code>02-loi-giai-tham-khao.mjs</code> để Edge/Gateway/App ghi log JSON có cấu trúc (<code>{ layer, policy, keyHash, action: "would_block" }</code>, tuyệt đối không lộ header nội bộ ra client) nhưng vẫn trả <code>200</code> — đúng quy trình dark launch của Stripe trước khi bật chặn <code>429</code> thật.</li>
</ul>

<h3>🛠 Mốc dự án 5: Hồ sơ Rate Limiter Phân tán &amp; Phòng thủ Lưu lượng + ADR-006 cho dự án của bạn</h3>
<p>Mở rộng ngay kho Git <code>my-system-design-portfolio/</code> của bạn (đã gắn thẻ <code>milestone-4</code> ở <a href="/courses/system-design/learn?lessonSlug=sysd-4-5-lab">Lab 4</a>) bằng cách thiết kế trọn bộ <strong>kiến trúc giới hạn tần suất phân tán và phòng thủ lưu lượng</strong> (thuật toán &amp; ước lượng RAM → Redis Lua/Functions nguyên tử &amp; an toàn đồng hồ → đa nút/đa vùng &amp; Cầu dao 3 hạng → 3 tầng Biên/Gateway/App &amp; chuỗi lấy IP thật) cho <strong>đề tài xuyên suốt bạn đã đăng ký ở <a href="/courses/system-design/learn?lessonSlug=sysd-0-8-bat-dau-tai-day">Bài 0.8</a></strong>:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Tầng 1 · docs/05-distributed-rate-limiter.md</span><span class="lz-v">Tài liệu thiết kế Chương 5 đầy đủ cho dự án của bạn: bảng trọng số endpoint (<code>cost = 1/3/5+</code>), ước lượng RAM Redis ở tải 10×, script GCRA Lua nguyên tử + <code>TIME</code>/kẹp NTP, lựa chọn đồng bộ đa nút/đa vùng, ma trận chịu lỗi 3 hạng (Fail-open / Siết cục bộ / Fail-closed) và bảng chính sách 3 tầng Cloudflare → nginx → App.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 2 · prototypes/05-chapter5-ratelimiter.mjs</span><span class="lz-v">Chương trình Node.js + Redis 8 (qua <code>cong-cu/redis-tam.mjs</code> hoặc Redis Docker cục bộ) chạy thật chứng minh Cost-Weighted GCRA Lua, hành vi 3 hạng chịu lỗi, Bounded LRU và bóc IP thật trên chuỗi 2 proxy cho đề tài của bạn.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 3 · prototypes/05-chapter5-ratelimiter.txt</span><span class="lz-v">Output terminal chép nguyên văn từ hai lần chạy prototype ở quy mô hiện tại và quy mô tấn công/stress 3×–10×.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 4 · docs/12-adrs/006-distributed-rate-limiting-and-edge-defense.md</span><span class="lz-v">ADR một trang chốt lý do chọn GCRA thay vì Sliding Log ZSET, <code>EVALSHA</code>/<code>FCALL</code>, chiến lược đa nút/đa vùng, ranh giới 3 hạng fail-open/closed và Trusted-CIDR + khoá tường lửa origin — kèm ngưỡng số để xem xét lại.</span></div>
</div>

<p><strong>Mốc dự án 5 nghĩa là gì với từng đề tài đăng ký:</strong></p>
<table>
  <thead>
    <tr><th>Đề tài đã đăng ký (từ Bài 0.8)</th><th>Cost-Weighted GCRA &amp; Lua (5.1–5.2)</th><th>Đa nút &amp; Cầu dao 3 hạng (5.3)</th><th>3 tầng Edge/GW/App &amp; NAT/IPv6 (5.4)</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>1. LabFlow AI ở quy mô lớn (Mặc định)</strong></td><td>Cost-Weighted GCRA theo <code>userId</code>: <code>GET /labs</code> (<code>cost=1</code>), <code>POST /bookings</code> (<code>cost=3</code>), <code>POST /ai/assistant</code> (<code>cost=5</code> + trần tiền theo ngày), 1 khoá <code>{u_id}</code> dùng Redis <code>TIME</code> + kẹp NTP</td><td>Hạng 1 xem danh mục phòng (fail-open Bounded LRU), Hạng 2 trợ lý AI &amp; đăng nhập (siết trần cục bộ), Hạng 3 token quản trị IoT/đặt phòng (fail-closed <code>503</code>); Local+Sync cho luồng thu cảm biến nóng</td><td>Edge chặn bot quét &amp; IPv6 <code>/64</code>; nginx khoá origin + <code>client_max_body_size</code> cho tài liệu PDF phòng lab; giới hạn đa chiều bảo vệ hơn 300 sinh viên dùng chung Wi-Fi NAT FPTU</td></tr>
    <tr><td><strong>2. Học trực tuyến &amp; cộng đồng sinh viên</strong></td><td>GCRA cho <code>GET /lessons</code> (<code>cost=1</code>), <code>POST /comments</code> (<code>cost=2</code>), <code>POST /ai/explain</code> (<code>cost=5</code>); <code>EVALSHA</code> + tự chữa lành <code>PTTL=-1</code></td><td>G-Counter CRDT 3 vùng nếu phục vụ học viên nhiều nước; Cầu dao giữ luồng đọc bài/video sống (Hạng 1), siết gia sư AI (Hạng 2) và fail-closed khi đổi mã giảm giá (Hạng 3)</td><td>Cloudflare Edge đỡ bão crawler; nginx đặt <code>set_real_ip_from</code> dải Cloudflare + khoá origin; tách <code>userId</code> tránh <code>429</code> oan cho Wi-Fi ký túc xá</td></tr>
    <tr><td><strong>3. Đặt vé sự kiện &amp; lịch phòng khám</strong></td><td>GCRA siết xung (<code>B=2–3</code>) cho endpoint giữ ghế &amp; tìm suất để dập micro-burst mở bán; tránh nổ RAM ZSET <code>skiplist</code> lúc flash sale</td><td>Quota Leasing lô nhỏ trên các gateway cân tải đều; Hạng 3 fail-closed <code>503</code> cho giữ ghế/thanh toán để khi Redis sập bot không tranh thủ gom vé</td><td>Edge WAF + Phòng chờ ảo (mở đường Chương 9) chắn lũ trước khi chạm VPS; Trusted CIDR + IPv6 <code>/64</code> chặn cò vé xoay địa chỉ IPv6 nhà mạng</td></tr>
    <tr><td><strong>4. Giao đồ ăn &amp; đặt bàn nhiều quán</strong></td><td>Cost-Weighted GCRA tách duyệt thực đơn nhẹ (<code>cost=1</code>) khỏi tính lộ trình/ETA nặng &amp; đặt đơn (<code>cost=4</code>)</td><td>Local+Sync cho khoá quán ăn giờ cao điểm trưa; Cầu dao (timeout <code>30 ms</code>) ngăn Redis treo làm đứng màn thanh toán; Hạng 3 fail-closed cho áp mã khuyến mãi</td><td>Edge loại bot cào giá; nginx giới hạn dung lượng upload/webhook; tách <code>userId</code> khỏi Wi-Fi nhà hàng giúp không chặn oan giờ ăn trưa</td></tr>
    <tr><td><strong>5. Rút gọn link &amp; chia sẻ file nhiều người dùng</strong></td><td>Cost-Weighted GCRA: redirect xử lý ở Edge/L1, tạo link (<code>cost=2</code>), kích hoạt quét phishing sâu (<code>cost=5</code>); <code>FCALL</code> sống qua <code>SCRIPT FLUSH</code></td><td>G-Counter CRDT đa vùng cho hạn mức tạo link toàn cầu; Bounded LRU (<code>maxKeys</code>) chống OOM <code>Exited 137</code> khi bị bão 404/tạo link</td><td>3 tầng Cloudflare → nginx → Express có khoá origin, bóc Trusted-CIDR và xô ẩn danh IPv6 <code>/64</code> + <code>/56</code> song song với <code>eTLD+1</code> velocity</td></tr>
    <tr><td><strong>6. Đề tài tự chọn (vd SWP391)</strong></td><td>Phân loại mọi route API theo chi phí CPU/DB/LLM (<code>1–5+</code>), so RAM GCRA vs ZSET và viết 1 script Lua dùng Redis <code>TIME</code> + kẹp NTP</td><td>Định nghĩa rõ 3 hạng chịu lỗi (Fail-Open / Siết cục bộ / Fail-Closed), cấu hình <code>commandTimeout</code> + <code>enableOfflineQueue: false</code> + Cầu dao + Bounded LRU</td><td>Phân vai Edge vs nginx vs App, kiểm chứng bóc IP thật qua 2 proxy có khoá origin, và tách <code>userId</code> khỏi Wi-Fi NAT dùng chung &amp; IPv6 <code>/64</code></td></tr>
  </tbody>
</table>

<p>Thêm các tệp Mốc dự án 5 mới ngay bên cạnh <code>milestone-0</code> tới <code>milestone-4</code> trong kho <code>my-system-design-portfolio/</code> <em>(đoạn này là cây thư mục minh hoạ, không chạy bằng Node; hãy điền bằng số liệu đề tài của chính bạn, không chép số PulseAPI)</em>:</p>

<pre><code class="language-text">my-system-design-portfolio/
  README.md                                                      # Cap nhat bang moc: tick xong Moc 5
  docs/
    00-overview.md                                               # Tu Moc 0
    01-capacity-cost-slo.md                                      # Tu Moc 1
    02-scaling-evolution.md                                      # Tu Moc 2
    03-building-blocks.md                                        # Tu Moc 3
    04-url-shortener-and-links.md                                # Tu Moc 4
    05-distributed-rate-limiter.md                               # MOI: Bang cost GCRA, Lua/FCALL, CRDT da vung, Cau dao 3 hang &amp; 3 tang Edge/GW/App
    12-adrs/
      001-stage1-single-vps-r2.md                                # Tu Moc 0
      002-chapter1-slo-cost-budget.md                            # Tu Moc 1
      003-scaling-stage-no-premature-sharding.md                 # Tu Moc 2
      004-building-blocks-db-cache-queue-storage-id.md           # Tu Moc 3
      005-shareable-links-redirect-analytics-anti-abuse.md       # Tu Moc 4
      006-distributed-rate-limiting-and-edge-defense.md          # MOI: GCRA vs ZSET, Redis TIME + kep NTP, Cau dao 3 hang &amp; Trusted-CIDR khoa origin
  prototypes/
    00-chapter0-audit.mjs                                        # Tu Moc 0
    01-chapter1-audit.mjs                                        # Tu Moc 1
    02-chapter2-evolution.mjs                                    # Tu Moc 2
    03-chapter3-blocks.mjs                                       # Tu Moc 3
    04-chapter4-shortener.mjs                                    # Tu Moc 4
    05-chapter5-ratelimiter.mjs                                  # MOI: Script chay that kiem chung Chuong 5 cho de tai cua ban
    05-chapter5-ratelimiter.txt                                  # MOI: Output that (chuan + stress)</code></pre>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Tính RAM &amp; chốt GCRA (5.1)</div><div class="lz-nsub">Gán trọng số cho từng endpoint (<code>1/3/5</code>), đối chiếu RAM GCRA vs ZSET <code>skiplist</code> và chuẩn hoá <code>Retry-After</code> giây nguyên RFC 9110.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Lua nguyên tử &amp; chốt đồng hồ (5.2)</div><div class="lz-nsub">Triển khai Cost-Weighted GCRA qua <code>EVALSHA</code>/<code>FCALL</code> với <code>SET PX</code>, <code>redis.call('TIME')</code> và kẹp ghi chữa lành chống nhảy lùi NTP.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Đồng bộ, CRDT &amp; Cầu dao 3 hạng (5.3)</div><div class="lz-nsub">Chọn Local+Sync/Leasing/CRDT theo quy mô, nối Cầu dao 3 trạng thái (<code>enableOfflineQueue: false</code>) + Bounded LRU cho đủ 3 hạng endpoint.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">3 tầng, khoá origin &amp; thẻ <code>milestone-5</code></div><div class="lz-nsub">Phân vai Edge/nginx/App, chốt Trusted-CIDR + khoá origin + NAT/IPv6 <code>/64</code>, commit <code>ADR-006</code> + prototype rồi chạy <code>git tag milestone-5</code>.</div></div></div>
</div>

<div class="callout ok"><p><strong>🎯 Đạt khi (Mốc dự án 5):</strong></p>
<ul>
  <li>Kho của bạn có đủ <code>docs/05-distributed-rate-limiter.md</code>, <code>docs/12-adrs/006-distributed-rate-limiting-and-edge-defense.md</code> và <code>prototypes/05-chapter5-ratelimiter.mjs</code> + <code>.txt</code>.</li>
  <li>Prototype chạy sạch trên Redis 8 thật (qua <code>cong-cu/redis-tam.mjs</code> hoặc Docker) và in số đo thật cho Cost-Weighted GCRA, hành vi Cầu dao 3 hạng, Bounded LRU và bóc IP thật chuỗi 2 proxy.</li>
  <li><code>ADR-006</code> ghi rõ các phương án đã loại (Sliding Log ZSET trên 128 mục, <code>GET → SET</code> không nguyên tử, chia cứng <code>LIMIT/3</code> đa vùng, fail-open ngây thơ không Cầu dao, <code>trust proxy = 1</code>, giới hạn thuần IP cho NAT) kèm ngưỡng số để xem xét lại, và đã gắn thẻ <code>git tag milestone-5</code>.</li>
</ul></div>

<h3>Ở công ty làm thế nào</h3>
<p>Ở các đội kỹ thuật chạy hệ thống thật, bài viết nổi tiếng của <strong>Stripe Engineering năm 2017</strong> (<em>"Scaling your API with rate limiters"</em>) đã phổ biến mô hình chạy rate limiter và load shedder trên Redis kết hợp <strong>chế độ chạy bóng (dark launch / shadow)</strong> và <strong>fail-open</strong> để không bao giờ bật chặn <code>429</code> cứng mù quáng ngay Ngày 1. Thứ nhất, mọi luật mới đều chạy bóng trong 24–72 giờ, ghi log có cấu trúc (<code>blocked_by_layer</code>, <code>policy_id</code>, mã băm khoá) để bắt sớm tình huống chặn oan mạng NAT công ty, webhook cổng thanh toán hay health-check trước khi bật chặn thật. Thứ hai — đây là <strong>khuyến nghị triển khai Redis thực chiến của bài</strong> (không phải phần trong bài viết 2017 của Stripe) — hãy tách Redis rate limit thành một <strong>instance/cụm riêng</strong> khỏi Redis cache thông thường (tuyệt đối không dùng chung với cache chạy <code>allkeys-lru</code> vì cache đầy sẽ đẩy mất khoá đếm và âm thầm vô hiệu hoá rate limiter!). Trên Redis chuyên rate limit này, hai lựa chọn eviction phổ biến là <code>noeviction</code> (lựa chọn rất phổ biến cho Redis chuyên rate limit: từ chối ghi bằng lỗi OOM thay vì đuổi khoá đếm làm hở limiter, đi kèm cảnh báo sớm <code>used_memory / maxmemory</code> và Cầu dao 3 hạng) hoặc <code>volatile-ttl</code> (nếu bạn muốn Redis đuổi trước các khoá sắp hết hạn thay vì trả OOM dưới áp lực bộ nhớ cực đoan). Thứ ba, khi dùng Redis Functions (<code>FCALL</code>) trên Redis Cluster, quy trình CI/CD nạp thư viện lên <em>mọi</em> master shard (và vào hook khởi tạo khi thêm shard mới), đồng thời có job định kỳ tự đồng bộ danh sách dải CIDR của Cloudflare cho chỉ thị <code>set_real_ip_from</code> trên nginx. Bạn sẽ đi sâu hơn vào phòng chống DDoS tầng mạng, API Gateway Kong/Envoy, lý thuyết đồng thuận phân tán và đo tải k6 khi các khoá <em>DDoS Protection</em>, <em>API Gateway with Kong</em>, <em>Distributed Systems</em> và <em>Performance &amp; Load Testing</em> mở đầy đủ. Bước kế tiếp: chốt kiến thức Chương 5 qua <a href="/courses/system-design/learn?lessonSlug=sysd-5-6-quiz">Bài 5.6 — Kiểm tra Chương 5</a>, rồi bước sang <a href="/courses/system-design/learn?lessonSlug=sysd-6-1-mo-hinh-feed">Chương 6 — Case study: News Feed và Hệ thông báo</a> (theo dõi tiến độ trên <a href="/roadmap/system-design">Lộ trình System Design</a> hoặc <a href="/roadmap/backend">Lộ trình Backend</a>).</p>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>[Thực tập / Fresher] "Sao không dùng luôn Redis <code>ZSET</code> (Sliding Log) hoặc <code>INCR</code> + <code>EXPIRE</code> cho rate limiter API?"</strong> — <em>Trả lời mẫu:</em> Hai lý do có số đo cụ thể: (1) Trên Redis 8.2.2, khi ZSET chạm <code>150</code> mục (vượt ngưỡng <code>128</code>), mã hoá bật từ <code>listpack</code> (<code>1.840 B</code> ở 100 mục) sang <code>skiplist</code> (<code>14.840 B</code> — gấp <code>309,2×</code> khoá GCRA <code>48 B</code>), đẩy trần RAM tệ nhất cho 20 triệu khoá đầy mục (+40 B overhead giả định, <code>RF=2</code>) từ <code>~3,28 GiB</code> thành <code>~554,3 GiB</code>. (2) Tách rời <code>INCR</code> và <code>EXPIRE</code> tạo khoá mồ côi <code>PTTL = -1</code> nếu app sập ở giữa (khoá vĩnh viễn người dùng), còn Fixed Window lại lọt xung mép <code>2,00×</code>. Gói Cost-Weighted GCRA vào một lệnh Lua <code>SET key newTat PX ttlMs</code> giải quyết cả RAM, xung mép và TTL mồ côi trong 1 RTT. <em>Câu đào sâu "vì sao":</em> "Vì sao <code>Retry-After</code> phải làm tròn lên giây nguyên?" (Chuẩn HTTP RFC 9110 quy định số nguyên không âm tính bằng giây hoặc HTTP-date; trả <code>3600</code> ms sẽ khiến client lịch sự ngủ mất một tiếng!) <em>Lỗi hay gặp:</em> Trả lời "Redis đơn luồng nên hai lệnh rời từ Node.js không bị tranh chấp."</li>
  <li><strong>[Junior / 1–2 năm] "Vì sao 50 request đồng thời lại lọt gấp 5× hạn mức 10 trên Redis, và điều gì xảy ra nếu đồng hồ một server giật lùi 90 giây?"</strong> — <em>Trả lời mẫu:</em> Vì <code>GET</code> và <code>SET</code> là hai gói tin mạng tách rời nên 50 kết nối xen kẽ nhau giữa bước đọc và ghi — lọt <code>50/50</code> trong khi giá trị lưu kẹt ở <code>1</code>. <code>WATCH/MULTI/EXEC</code> sửa đúng (<code>10/50</code>) nhưng nổ bão thử lại lên <code>346</code> lượt (<code>296</code> lượt thừa, <code>20,81 ms</code>), trong khi Lua <code>EVALSHA</code> chuẩn <code>10/50</code> trong <code>50</code> lượt / <code>0</code> retry / <code>1,90 ms</code> và tiết kiệm <code>92,2%</code> băng thông so với <code>EVAL</code> trần ở <code>80.000 QPS</code>. Dùng <code>redis.call('TIME')</code> xoá lệch giờ giữa các app server, và kẹp <code>TAT</code> tương lai <em>kèm ghi ngược giá trị đã chữa lành xuống Redis</em> giúp người dùng phục hồi sau <code>1 giây</code> khi NTP giật lùi <code>-90 giây</code> thay vì bị khoá oan <code>91 giây</code>. <em>Câu đào sâu "vì sao":</em> "Điều gì xảy ra với <code>EVALSHA</code> ngay sau khi Redis khởi động lại hoặc chạy <code>SCRIPT FLUSH</code>?" (<code>EVALSHA</code> trần báo <code>NOSCRIPT</code>; cần client tự nạp lại như <code>ioredis defineCommand</code> hoặc dùng Redis Functions <code>FCALL</code> bền vững trong RDB/AOF.) <em>Lỗi hay gặp:</em> Chỉ kẹp biến <code>tat</code> cục bộ trong Lua khi trả <code>429</code> mà quên lưu ngược xuống Redis.</li>
  <li><strong>[Mid / 2–3 năm] "Hệ thống chạy ở Singapore, Mỹ và Châu Âu. Có nên chia hạn mức toàn cầu cho 3 không, và xử lý sao khi Redis bị treo im lặng?"</strong> — <em>Trả lời mẫu:</em> Tuyệt đối không chia cứng <code>LIMIT/3</code> — khi tải dồn vào Singapore, bạn chặn oan <code>66,7%</code> (<code>40/60</code>) người dùng thật! Thay vào đó dùng <strong>G-Counter CRDT</strong> bằng Hash tại Redis cục bộ mỗi vùng (<code>HINCRBY</code> tại chỗ, phát định kỳ và gộp bằng <code>max()</code>), tách khoá theo <code>window_id</code> + TTL (vì CRDT thuần chỉ tăng, không tự hết hạn), đạt <code>0%</code> chặn oan khi tải dồn 1 vùng, đọc cục bộ dưới mili-giây, hội tụ <code>100%</code> 3 Hash kể cả khi gói WAN ngược thứ tự, với mức vượt có chặn phụ thuộc <code>SYNC_MS + WAN_ONEWAY_MS</code>. Khi Redis gặp sự cố, phải phân biệt sập gọn với treo kiểu <strong>TCP blackhole</strong>: đặt <code>commandTimeout: 30 ms</code> + <code>enableOfflineQueue: false</code> sau Cầu dao 3 trạng thái (rút thời gian treo 12 req từ <code>2.210,7 ms</code> xuống <code>61,2 ms</code> — nhanh hơn <code>36,1×</code>), Hạng 1 đọc công khai chạy <strong>Bounded LRU</strong> (chống OOM <code>Exited 137</code>), Hạng 2 AI siết trần cục bộ chặt, và Hạng 3 nạp mã/OTP fail-closed <code>503</code>. <em>Câu đào sâu "vì sao":</em> "Khi nào chọn Quota Leasing thay vì Local+Sync trong cùng 1 vùng?" (Khi bắt buộc 0% vượt ngưỡng và tải cân đều giữa các app node — nếu tải lệch, lô lớn sẽ gây token kẹt và chặn oan!) <em>Lỗi hay gặp:</em> Nói "cứ fail-open hết" mà bỏ qua TCP blackhole, nguy cơ đốt tiền AI và rò RAM từ <code>Map</code> không trần.</li>
  <li><strong>[Senior / 3+ năm] "Trình bày thiết kế 3 tầng trên <code>Cloudflare → nginx → Express + Redis</code>. Vì sao <code>trust proxy = 1</code> làm hỏng production, và làm sao bảo vệ Wi-Fi NAT trường học mà vẫn chặn được kẻ tấn công xoay IPv6?"</strong> — <em>Trả lời mẫu:</em> Ở bão <code>80.000</code> QPS (giả định <code>1,2 KB/req</code> → <code>773,8 Mbps</code>), chặn tại App đốt <code>127,35 nhân</code> và ngay cả nginx cũng vọt <code>7,35 nhân</code> trên VPS 4 vCPU — nên lũ bot/IP rộng phải nằm ở <strong>Biên (Cloudflare)</strong> (tuyệt đối không miễn trừ <code>x-api-key</code> chưa xác thực!), body quá khổ (<code>413</code>) và Slowloris (<code>limit_conn</code>) ở <strong>Gateway (nginx)</strong>, còn Cost-Weighted GCRA hiểu gói cước nằm ở <strong>App + Redis Lua</strong>. Trên chuỗi 2 chặng, <code>trust proxy = 1</code> bóc trúng IP biên Cloudflare (<code>172.70.10.5</code>) gây <code>429</code> dây chuyền toàn site, còn <code>trust proxy = 2</code> không khoá tường lửa origin cho phép bypass Cloudflare đánh thẳng nginx và giả <code>X-Forwarded-For</code>. Cách sửa đúng là khoá tường lửa/mTLS tại origin và bóc danh sách CIDR proxy tin cậy từ phải sang trái. Cuối cùng, tách xô <code>userId</code> đã xác thực khỏi trần IP rộng ở Edge (giảm chặn oan Wi-Fi NAT từ <code>100%</code> xuống <code>0%</code>), và chuẩn hoá IPv6 về <code>/64</code> (kèm xô ẩn danh <code>/56</code> chống xoay prefix delegation nhà mạng). <em>Câu đào sâu "vì sao":</em> "Vì sao <code>limit_conn</code> của nginx chặn được Slowloris nhưng bó tay trước HTTP/2 Rapid Reset (CVE-2023-44487)?" (Rapid Reset gửi dồn dập hàng nghìn cặp <code>HEADERS → RST_STREAM</code> trên <em>cùng một</em> kết nối TCP — cần lớp Biên hấp thụ, bản HTTP/2 đã vá và giới hạn số stream/request trên mỗi kết nối.) <em>Lỗi hay gặp:</em> Đặt <code>app.set('trust proxy', true)</code> trong Express khiến server tin mù quáng IP ngoài cùng bên trái do client tự bịa trong <code>X-Forwarded-For</code>.</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><p><strong>Nhịp làm thực tế (trọn lab + Mốc 5 = 2–3 giờ; chia mỗi lượt 15–20 phút làm đúng 1 cửa):</strong> Mỗi cửa dưới đây có khối lượng tương đương một bài học. Hãy làm Lượt 1 (chạy mã khởi đầu + Cửa 1) trong 15–20 phút, rồi tách riêng từng lượt 15–20 phút cho Cửa 2, Cửa 3, Cửa 4 + stress và Mốc dự án 5.</p><ol>
  <li><strong>Lượt 1 (15–20 phút) — Lộ lỗi &amp; sửa Cửa 1:</strong> Chạy mã khởi đầu <code>node chay/sysd-5-5-lab/01-khung-bat-dau.mjs</code>, ghi lại đủ 4 điểm mù trong JSON, chép sang tệp làm việc riêng và hoàn thiện Cửa 1 (đo thật <code>MEMORY USAGE</code> Redis, đối đầu 5 thuật toán, Cost-Weighted GCRA).</li>
  <li><strong>Lượt 2–4 (mỗi lượt 15–20 phút) — Sửa Cửa 2, Cửa 3 &amp; Cửa 4:</strong> Hoàn thiện lần lượt Cửa 2 (Lua race, <code>PTTL=-1</code>, <code>FCALL</code>, kẹp NTP), Cửa 3 (4 nút sync/leasing, 3 Redis CRDT, TCP blackhole CB + Bounded LRU) và Cửa 4 (3 HTTP server, chuỗi 2 proxy, NAT &amp; IPv6 <code>/64</code>), đối chiếu từng cửa với <code>node chay/sysd-5-5-lab/02-loi-giai-tham-khao.mjs</code> (cần <code>redis-server</code> trên PATH).</li>
  <li><strong>Kiểm tra stress (15 phút):</strong> Chạy lệnh <code>ACTIVE_KEYS=50000000 LIMIT_PER_WINDOW=500 TIGHT_BURST=1 LEASE_CHUNK=2 WAN_ONEWAY_MS=150 ATTACK_QPS=80000 EDGE_LIMIT=4 node chay/sysd-5-5-lab/02-loi-giai-tham-khao.mjs</code> và xác nhận đủ các cú lật (ZSET-500 đo thật ra <code>46.488 B</code> / trần tệ nhất <code>~4.333,3 GiB</code> so với GCRA <code>~8,20 GiB</code>, <code>GCRA B=1</code> khoá <code>1s:1</code>, <code>LEASE_CHUNK=2</code> kéo token kẹt từ <code>27</code> còn <code>3</code>, <code>WAN=150 ms</code> nới vượt ngưỡng CRDT từ <code>+18</code> lên <code>+33</code> mà vẫn hội tụ <code>100%</code>, bão <code>80k</code> QPS đẩy nginx lên <code>7,35 nhân</code> quá tải VPS và <code>ProAI</code> ghi rõ <code>1xEdge429</code>).</li>
  <li><strong>Lượt 5 (Mốc dự án 5):</strong> Chuyển thể thành <code>my-system-design-portfolio/prototypes/05-chapter5-ratelimiter.mjs</code> cho đề tài đã đăng ký của bạn, lưu <code>05-chapter5-ratelimiter.txt</code>, hoàn thiện <code>docs/05-distributed-rate-limiter.md</code> + <code>ADR-006</code> và chạy <code>git tag milestone-5</code>.</li>
</ol><p><strong>Đạt khi:</strong> <code>01-khung-bat-dau.mjs</code> phơi bày đủ 4 lỗi; <code>02-loi-giai-tham-khao.mjs</code> kiểm chứng được <code>MEMORY USAGE</code> Redis thật (<code>48 B int</code> vs <code>14.840 B</code> ZSET-150 và <code>46.488 B</code> ZSET-500 <code>skiplist</code>), Lua nguyên tử 50 kết nối (<code>10/50</code>, <code>0</code> retry) + tự chữa lành <code>PTTL=-1</code> + <code>FCALL</code> sống qua <code>SCRIPT FLUSH</code> + kẹp nhảy lùi NTP <code>-90s</code> phục hồi sau <code>1s</code>, 3 Redis CRDT hội tụ <code>100%</code>, Cầu dao nhanh hơn <code>&gt;25×</code> trên TCP blackhole + 3 hạng lỗi + trần Bounded LRU (<code>500</code>), 3 tầng HTTP lọc <code>&gt;50%</code> kèm đếm riêng <code>Edge429/App429</code> từng nhóm, Trusted-CIDR + khoá origin chặn bypass (<code>403</code>) &amp; giả XFF, và NAT Wi-Fi <code>0,0%</code> chặn oan + IPv6 <code>/64</code> — cộng với thẻ <code>git tag milestone-5</code> trong kho của bạn.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Cost-Weighted GCRA (GCRA theo trọng số chi phí)</span><span class="v">Thuật toán giới hạn lưu lượng dùng 1 số nguyên <code>TAT</code> đẳng cấu với Token Bucket, trừ điểm theo độ nặng CPU/LLM của từng endpoint với RAM <code>O(1)</code>.</span></div>
  <div class="kv"><span class="k">ZSET <code>listpack</code> vs <code>skiplist</code> (vách đá mã hoá Redis)</span><span class="v">Ngưỡng mặc định 128 phần tử mà khi vượt qua, Redis đổi ZSET từ mảng nén sang danh sách nhảy, làm RAM mỗi khoá tăng vọt hàng chục lần.</span></div>
  <div class="kv"><span class="k"><code>EVALSHA</code> &amp; Redis Functions (<code>FCALL</code>)</span><span class="v">Thực thi Lua nguyên tử trên Redis không cần gửi lại thân mã nguồn; Functions lưu bền vững trong RDB/AOF và sống sót qua <code>SCRIPT FLUSH</code>.</span></div>
  <div class="kv"><span class="k">NTP Rollback Clamp + Write-Back (kẹp nhảy lùi NTP kèm ghi chữa lành)</span><span class="v">Kéo <code>TAT</code> bị trôi xa tương lai về <code>now + burstWindow</code> và ghi đè lại Redis ngay cả khi trả <code>429</code> để người dùng không bị khoá oan.</span></div>
  <div class="kv"><span class="k">G-Counter CRDT (+ <code>window_id</code> TTL)</span><span class="v">Hash lưu bộ đếm từng khu vực được gộp qua phép <code>max()</code> luỹ đẳng, giao hoán; vì CRDT thuần chỉ tăng không tự hết hạn nên production tách key theo <code>window_id</code> + TTL.</span></div>
  <div class="kv"><span class="k">TCP Blackhole &amp; Circuit Breaker (lỗ đen TCP &amp; cầu dao)</span><span class="v">Lỗi mạng nhận kết nối nhưng im lặng làm treo app theo Định luật Little (<code>L = λ × W</code>); cầu dao 3 trạng thái (<code>CLOSED → OPEN → HALF-OPEN</code>) ngắt nhanh sang dự phòng cục bộ.</span></div>
  <div class="kv"><span class="k">Trusted-CIDR Right-to-Left + Origin Lock (bóc CIDR tin cậy + khoá gốc)</span><span class="v">Khoá tường lửa/mTLS chỉ cho phép Edge gọi origin và lột từng proxy tin cậy từ phải sang trái trong <code>X-Forwarded-For</code> để lấy IP thật không giả được.</span></div>
  <div class="kv"><span class="k">NAT Multi-Dimensional &amp; IPv6 <code>/64</code> (khoá đa chiều &amp; tiền tố IPv6)</span><span class="v">Tách xô <code>userId</code> đã đăng nhập khỏi IP NAT Wi-Fi dùng chung và gom các địa chỉ IPv6 xoay vòng vào chung dải mạng con <code>/64</code> (kèm <code>/56</code>).</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li><strong>Cửa 1 (5.1) — Đo RAM thật trước khi chọn thuật toán:</strong> Trên Redis 8.2.2, ZSET vượt <code>128</code> chuyển sang <code>skiplist</code> (<code>14.840 B</code> ở 150 mục = gấp <code>309,2×</code> GCRA <code>48 B</code>, trần tệ nhất <code>~554,3 GiB</code> nếu cả 20M khoá đều đầy 150 mục với 40 B overhead giả định &amp; <code>RF=2</code>); Cost-Weighted GCRA xử lý độ nặng API/AI khác nhau trong 1 số nguyên duy nhất kèm <code>Retry-After</code> giây nguyên RFC 9110.</li>
  <li><strong>Cửa 2 (5.2) — Nguyên tử, băng thông và đồng hồ sạch:</strong> Một lệnh Lua <code>SET PX</code> dập tắt tranh chấp lọt <code>5×</code>, tự chữa lành khoá mồ côi <code>PTTL=-1</code>, tiết kiệm <code>92,2%</code> băng thông bằng <code>EVALSHA</code>/<code>FCALL</code> ở <code>80k QPS</code> và chữa nhảy lùi NTP <code>-90s</code> trong <code>1s</code> bằng Redis <code>TIME</code> + kẹp ghi ngược.</li>
  <li><strong>Cửa 3 (5.3) — Phân tán mà không chặn oan hay treo vì blackhole:</strong> Local+Sync/Leasing giảm <code>70–95%</code> lệnh Redis nội vùng; G-Counter CRDT 3 vùng (tách key theo <code>window_id</code> + TTL) xoá <code>66,7%</code> chặn oan với hội tụ <code>100%</code>; Cầu dao nhanh hơn <code>36,1×</code> trên TCP blackhole cùng 3 hạng chịu lỗi và Bounded LRU bảo vệ đọc, tiền AI, thanh toán và RAM.</li>
  <li><strong>Cửa 4 (5.4) — Chặn đúng tầng với khoá không giả mạo được:</strong> Lọc bot/lũ ở Biên và body xấu ở nginx trước khi quá tải CPU VPS; khoá origin + bóc Trusted-CIDR phải-sang-trái trên chuỗi 2 proxy; tách <code>userId</code> khỏi NAT Wi-Fi trường và chuẩn hoá IPv6 về <code>/64</code>.</li>
  <li><strong>Hoàn tất Mốc dự án 5:</strong> Commit <code>docs/05-distributed-rate-limiter.md</code>, <code>ADR-006</code> và prototype Chương 5 chạy thật + <code>.txt</code> dưới thẻ <code>git tag milestone-5</code>, sau đó tự kiểm qua <a href="/courses/system-design/learn?lessonSlug=sysd-5-6-quiz">Bài 5.6 (Kiểm tra Chương 5)</a> trước khi sang <a href="/courses/system-design/learn?lessonSlug=sysd-6-1-mo-hinh-feed">Chương 6</a>.</li>
</ul>

<a class="link-card" href="https://redis.io/docs/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Redis (Redis Docs)</span><span class="lc-sub">Tài liệu gốc về script Lua (<code>EVALSHA</code>), Redis Functions (<code>FCALL</code>), <code>MEMORY USAGE</code>, ngưỡng <code>listpack</code>/<code>skiplist</code> và 16.384 hash slot của Redis Cluster.</span></span>
</a>
<a class="link-card" href="https://stripe.com/blog/rate-limiters" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">Stripe Engineering — Scaling Your API with Rate Limiters</span><span class="lc-sub">Bài viết thực chiến của Stripe về rate limiter trên Redis, load shedder, quy trình chạy bóng (dark launch) và cơ chế fail-open an toàn.</span></span>
</a>
<a class="link-card" href="https://aws.amazon.com/builders-library/" target="_blank" rel="noopener">
  <span class="lc-ico">🏗️</span>
  <span class="lc-body"><span class="lc-title">Amazon Builders' Library</span><span class="lc-sub">Tuyển tập bài kỹ thuật chuyên sâu của AWS về timeout, retry, backoff, load shedding và chống sập dây chuyền khi quá tải.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/table-of-contents/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Google Site Reliability Engineering (Sách SRE miễn phí)</span><span class="lc-sub">Các chương kinh điển về xử lý quá tải (Handling Overload), ngăn sập dây chuyền (Cascading Failures) và cân bằng tải ở tầng biên.</span></span>
</a>
<a class="link-card" href="https://github.com/donnemartin/system-design-primer" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">System Design Primer (GitHub)</span><span class="lc-sub">Tài liệu tham khảo nhanh về reverse proxy, bộ đệm, bộ đếm phân tán và danh mục ước lượng năng lực hệ thống.</span></span>
</a>
</div>
`,
    },
    {
      title: "5.6 — Chapter 5 quiz|||5.6 — Kiểm tra Chương 5",
      slug: "sysd-5-6-quiz",
      type: "QUIZ",
      isFreePreview: true,
      description: "Tám câu tình huống tổng hợp Chương 5 (Rate limiter phân tán): so sánh 5 thuật toán bằng số đo RAM listpack/skiplist & độ chính xác, truy vết Cost-Weighted GCRA & Retry-After theo RFC 9110, script Lua nguyên tử & EVALSHA/FCALL, đồng hồ redis.call('TIME') & kẹp nhảy lùi NTP, đồng bộ đa nút Local+Sync/Quota Leasing & 3 Redis đa vùng G-Counter CRDT, TCP blackhole/Circuit Breaker 3 hạng & Bounded LRU chống OOM, đặt chặn 3 tầng Edge/Gateway/App & chuỗi 2 proxy khoá origin, và xử lý NAT Wi-Fi, IPv6 /64 cùng triển khai Shadow mode.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 5 · Lesson 5.6 · Chapter 5 Quiz</span>
<h2>Verify your Chapter 5 instincts: designing a distributed rate limiter from algorithms to edge placement</h2>
<p class="lead">Eight production-scenario questions covering every layer of Chapter 5 — from comparing all five rate-limiting algorithms by real Redis 8.2.2 <code>MEMORY USAGE</code> (<code>int</code> vs <code>listpack</code> vs <code>&gt;128</code> <code>skiplist</code>) and four traffic patterns (<code>2.00&times;</code> Fixed Window boundary burst, Sliding Window Counter false rejections, and the Token Bucket / GCRA <code>B + r&times;W</code> trap), to hand-tracing Cost-Weighted GCRA <code>TAT</code> with RFC 9110 integer <code>Retry-After</code>, eliminating <code>4.00&times;</code> read-then-write races and permanent <code>PTTL = -1</code> orphan keys via atomic Redis Lua (<code>EVAL</code> vs <code>EVALSHA</code> vs Redis Functions <code>FCALL</code>), stopping multi-server clock skew and NTP backward-step lockouts with <code>redis.call('TIME')</code> plus a persisted future-<code>TAT</code> clamp, balancing Local+Sync <code>INCRBY</code> vs Quota Leasing stranded tokens and 3-region G-Counter CRDTs, surviving silent TCP blackholes via <code>ioredis</code> timeouts + 3-state Circuit Breakers + 3-tier fail-open/strict-local/fail-closed policies + Bounded LRU against <code>Exited 137</code> OOMs, and placing 3-layer Edge/nginx/App defenses with 2-hop proxy Trusted-CIDR + origin lockdown, campus NAT multi-dimensional keys, IPv6 <code>/64</code> normalization, and Shadow/Dry-Run rollouts. You have 12 minutes; choose by measured numbers, failure modes, and trade-offs rather than intuition.</p>

<div class="callout ok"><p><strong>Target: at least 7/8.</strong> The questions follow the exact order of Chapter 5 (<a href="/courses/system-design/learn?lessonSlug=sysd-5-1-thuat-toan">5.1 Algorithms Compared with Numbers</a> &rarr; <a href="/courses/system-design/learn?lessonSlug=sysd-5-2-redis-lua">5.2 Atomic Limits in Redis with Lua</a> &rarr; <a href="/courses/system-design/learn?lessonSlug=sysd-5-3-phan-tan">5.3 Multi-Node &amp; Multi-Region Limits</a> &rarr; <a href="/courses/system-design/learn?lessonSlug=sysd-5-4-dat-dau">5.4 Where to Enforce: Edge, Gateway, App</a> &rarr; <a href="/courses/system-design/learn?lessonSlug=sysd-5-5-lab">5.5 Lab 5 &amp; Milestone 5</a>). If you miss a question, read the full explanation carefully — every distractor mirrors a real production rate-limiter failure before you move on to designing news feeds and notification systems in <a href="/courses/system-design/learn?lessonSlug=sysd-6-1-mo-hinh-feed">Chapter 6</a>.</p></div>

<h3>Self-check before you start</h3>
<ul>
  <li>I can compare all 5 algorithms by real memory and accuracy: explain why Redis 8.2.2 stores GCRA as a <code>48 B</code> <code>int</code> (<code>O(K)</code>) while Sliding Log ZSET jumps from <code>listpack</code> (<code>2,096 B</code> at 100 items) to <code>skiplist</code> (<code>15,800 B</code> at 150 items once crossing the default 128-entry limit), why Fixed Window leaks <code>2.00&times;</code> across window boundaries, why Sliding Window Counter falsely rejects <code>7/20</code> valid front-loaded requests (and drops 1 request at <code>t=10.0s</code> steady traffic), and why Token Bucket and GCRA are isomorphic and BOTH allow up to <code>B + r&times;W</code> (<code>15/20 = 1.50&times;</code>) unless you cap <code>burst B &lt; limit</code>.</li>
  <li>I can hand-trace <strong>Cost-Weighted GCRA</strong> on a single Redis key (<code>{u_42}</code>) using integer milliseconds (<code>base = max(now, TAT)</code>, <code>newTat = base + cost &times; T</code>, <code>allowAt = newTat - B &times; T</code>), keep <code>TAT</code> untouched (and skip Redis writes) on <code>429</code> rejections to avoid AOF/replica write amplification, and separate internal <code>waitMs = ceil(allowAt - now)</code> from the RFC 9110 integer-second header <code>Retry-After: Math.ceil(waitMs / 1000)</code>.</li>
  <li>I can prove why single-threaded Redis still leaks <code>4.00&times;</code> under concurrent <code>GET &rarr; SET</code> (and why <code>WATCH/MULTI/EXEC</code> triggers retry storms: <code>277</code> attempts for <code>40</code> requests, <code>p99 = 16.14 ms</code> vs Lua <code>0</code> retries, <code>p99 = 1.14 ms</code>), prevent permanent <code>PTTL = -1</code> orphan keys via atomic <code>SET ... PX</code> or self-healing Lua, cut script bandwidth by <code>91.8%</code> at 100k QPS with <code>EVALSHA</code>/<code>FCALL</code>, and explain how <strong>Redis Functions</strong> survive <code>SCRIPT FLUSH</code> (while still needing loading on every Redis Cluster master and respecting <code>{hash_tag}</code> to avoid <code>CROSSSLOT</code>).</li>
  <li>I can diagnose how 3 app servers with clock skew (<code>0 / +2500 / -2500 ms</code>) poison shared GCRA <code>TAT</code> via <code>Date.now()</code> (dropping allowed traffic from <code>6/8</code> to <code>4/8</code>), explain why <code>redis.call('TIME')</code> + write is safe since Redis 5.0 effects replication, and explain why a <strong>persisted future-<code>TAT</code> clamp</strong> (written back to Redis, not just clamped in a local variable) is mandatory to recover within <code>1 s</code> instead of locking users out for <code>61 s</code> after an NTP backward step or Sentinel failover.</li>
  <li>I can trade off multi-node <strong>Local+Sync</strong> (<code>INCRBY</code> dirty deltas only; cutting Redis calls <code>75–95%</code> at the cost of bounded overshoot <code>~&lambda; &times; &Delta;t</code>) against <strong>Quota Leasing</strong> (<code>0%</code> overshoot on balanced load, but <code>-27%</code> stranded tokens on skewed load), design a 3-region <strong>G-Counter CRDT</strong> (Hash per region merged via Lua <code>max()</code>, aligned by <code>floor(now/windowMs)</code>) that avoids both <code>66.7%</code> false-429s of hard splitting and <code>180 ms</code> WAN RTTs, and survive a <strong>silent TCP blackhole</strong> via <code>commandTimeout</code> + <code>enableOfflineQueue: false</code> + 3-state Circuit Breaker (<code>32.0&times;</code> faster) + 3 endpoint tiers + <strong>Bounded LRU</strong> against <code>Exited 137</code> OOM.</li>
  <li>I can place rules across <strong>Edge (Cloudflare) &rarr; Gateway (nginx) &rarr; App (Express + Redis)</strong> with CPU/bandwidth numbers (never exempting unverified <code>x-api-key</code> at Edge; separating Slowloris <code>limit_conn</code> + timeouts from HTTP/2 Rapid Reset <code>CVE-2023-44487</code>), parse real client IP across a 2-hop proxy chain using <strong>Trusted CIDR right-to-left + origin lockdown</strong> (fixing <code>trust proxy = false / 1 / true / 2-unlocked</code>), eliminate <code>100%</code> false-429s behind campus Wi-Fi NAT with multi-dimensional keys, normalize IPv6 to <code>/64</code> (plus coarse <code>/56</code>/<code>/48</code> for ISP Prefix Delegation), and roll out safely with Shadow/Dry-Run mode on an isolated <code>volatile-ttl</code> Redis instance.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap — Five distributed rate-limiter reflexes that cost the most points in Chapter 5.</strong> First, picking Sliding Log ZSET for millions of keys without checking the default <code>128</code>-entry <code>listpack &rarr; skiplist</code> cliff (exploding from <code>2.096 KB</code> to <code>15.8 KB</code>/key), trusting Sliding Window Counter to have zero false rejections, or assuming Token Bucket with <code>capacity = limit</code> caps any sliding window to <code>1.0&times;</code> (forgetting <code>B + r&times;W</code>). Second, returning fractional milliseconds in HTTP <code>Retry-After</code> (violating RFC 9110), writing <code>TAT</code> back on <code>429</code> rejections, using <code>WATCH/MULTI/EXEC</code> under hot-key contention, or clamping a future <code>TAT</code> after an NTP backward jump only in a local Lua variable without writing the healed value back to Redis. Third, relying on hard <code>LIMIT / R</code> per-region splits (blocking <code>66.7%</code> of single-region users), merging multi-region counts with raw <code>SET</code> instead of idempotent CRDT <code>max()</code>, or shrinking <code>SYNC_MS</code> to <code>5 ms</code> expecting zero overshoot while <code>WAN_oneway = 90 ms</code> dominates. Fourth, treating Redis failure only as instant <code>ECONNREFUSED</code> while forgetting silent TCP blackholes + default <code>enableOfflineQueue: true</code> (queuing requests under Little's Law until Express hangs), failing-closed on public reads (burning your <code>43.2 min/mo</code> 99.9% error budget on failovers), or using an unbounded <code>Map</code> fallback that triggers <code>Exited 137</code> OOM. Fifth, configuring <code>trust proxy = 1</code> or <code>true</code> on a 2-hop <code>Cloudflare &rarr; nginx &rarr; Express</code> stack, leaving origin port 443 open with <code>trust proxy = 2</code>, blindly trusting unverified <code>x-api-key</code> at Edge, or rate-limiting campus Wi-Fi users purely by IPv4 and IPv6 callers by <code>/128</code>.</p></div>

<h3>Chapter 5 map at a glance</h3>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">5.1 · Algorithms</span><span class="lz-t">5 Algos, Memory &amp; GCRA</span><span class="lz-d">Measure RAM (<code>O(K)</code> vs <code>O(K&times;limit)</code> <code>listpack</code>/<code>skiplist</code>), expose boundary/front-loaded/<code>B+r&times;W</code> traps, and trace Cost-Weighted GCRA + RFC 9110 <code>Retry-After</code>.</span></div>
  <div class="lz-step"><span class="lz-k">5.2 · Redis &amp; Lua</span><span class="lz-t">Atomicity, FCALL &amp; Clocks</span><span class="lz-d">Fix <code>4.00&times;</code> races &amp; <code>PTTL=-1</code> orphans in 1-RTT Lua, cut bandwidth <code>91.8%</code> with <code>EVALSHA</code>/<code>FCALL</code>, and use <code>redis.call('TIME')</code> + persisted future-<code>TAT</code> clamp.</span></div>
  <div class="lz-step"><span class="lz-k">5.3 · Distributed</span><span class="lz-t">Sync, CRDT &amp; Failover</span><span class="lz-d">Compare Local+Sync vs Quota Leasing, converge 3-region Redis with G-Counter CRDT <code>max()</code>, and survive TCP blackholes via Circuit Breaker + 3 tiers + Bounded LRU.</span></div>
  <div class="lz-step"><span class="lz-k">5.4 · Placement</span><span class="lz-t">3 Layers, Proxy &amp; NAT/IPv6</span><span class="lz-d">Filter floods across Edge/nginx/App, lock down 2-hop proxy chains with Trusted CIDR, solve campus NAT &amp; IPv6 <code>/64</code>, and separate Slowloris from HTTP/2 Rapid Reset.</span></div>
  <div class="lz-step"><span class="lz-k">5.5 &rarr; 6.1</span><span class="lz-t">Lab 5, Milestone 5 &amp; Ch. 6</span><span class="lz-d">Pass the 4-gate PulseAPI audit and tag <code>milestone-5</code>, pass this 8-question quiz, then enter Chapter 6 to design news feeds and multi-channel notification systems.</span></div>
</div>

<h3>Review references</h3>
<a class="link-card" href="https://redis.io/docs/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Redis Official Documentation</span><span class="lc-sub">Authoritative reference on Lua scripting (<code>EVAL</code>/<code>EVALSHA</code>), Redis Functions (<code>FCALL</code>), <code>MEMORY USAGE</code>/<code>listpack</code>/<code>skiplist</code>, 16,384 Cluster slots, and eviction policies.</span></span>
</a>
<a class="link-card" href="https://stripe.com/blog/rate-limiters" target="_blank" rel="noopener">
  <span class="lc-ico">🚦</span>
  <span class="lc-body"><span class="lc-title">Stripe Engineering: Scaling your API with rate limiters</span><span class="lc-sub">Classic production write-up on Redis-backed token buckets, concurrency limiters, load shedding, dark launch (shadow mode), and fail-open resilience.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/table-of-contents/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Google Site Reliability Engineering (SRE Book)</span><span class="lc-sub">Reference on Handling Overload, Addressing Cascading Failures, load shedding at the frontend, and protecting your <code>99.9%</code> error budget (<code>43.2 min/mo</code>).</span></span>
</a>
<a class="link-card" href="/courses/api-design/learn?lessonSlug=api-5-3-rate-limit">
  <span class="lc-ico">🧩</span>
  <span class="lc-body"><span class="lc-title">API Design 5.3 — Rate limiting &amp; quotas</span><span class="lc-sub">Review foundational HTTP rate-limit contracts: token buckets, standard <code>RateLimit</code> / <code>Retry-After</code> headers, and reverse-proxy IP pitfalls.</span></span>
</a>
<a class="link-card" href="/courses/redis/learn?lessonSlug=rd-3-5-gioi-han-tan-suat">
  <span class="lc-ico">🧱</span>
  <span class="lc-body"><span class="lc-title">Redis 3.5 — Rate limiting, four approaches</span><span class="lc-sub">Review how Redis Strings, Hashes, and Sorted Sets map to core rate-limiting counters before scaling to multi-node production.</span></span>
</a>
<a class="link-card" href="/courses/redis/learn?lessonSlug=rd-7-3-lua">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Redis 7.3 — Lua: moving logic inside the server</span><span class="lc-sub">Review atomic Redis Lua execution, <code>KEYS[]</code>/<code>ARGV[]</code> discipline, and <code>EVALSHA</code> caching before tackling distributed scripts.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 5 · Bài 5.6 · Kiểm tra Chương 5</span>
<h2>Kiểm tra phản xạ Chương 5: thiết kế rate limiter phân tán từ thuật toán tới vị trí đặt chặn</h2>
<p class="lead">Tám câu hỏi tình huống thực chiến phủ trọn mọi tầng của Chương 5 — từ so sánh đủ 5 thuật toán giới hạn tần suất bằng <code>MEMORY USAGE</code> đo thật trên Redis 8.2.2 (<code>int</code> vs <code>listpack</code> vs bước nhảy <code>&gt;128</code> sang <code>skiplist</code>) và 4 kịch bản lưu lượng (vượt <code>2,00&times;</code> ở mép cửa sổ Fixed Window, chặn oan của Sliding Window Counter, và bẫy <code>B + r&times;W</code> của Token Bucket / GCRA), tới truy vết tay <code>TAT</code> của Cost-Weighted GCRA kèm header <code>Retry-After</code> số nguyên giây theo chuẩn RFC 9110, xoá lỗi đua đọc-rồi-ghi lọt <code>4,00&times;</code> và khoá mồ côi <code>PTTL = -1</code> bằng script Lua nguyên tử (<code>EVAL</code> vs <code>EVALSHA</code> vs Redis Functions <code>FCALL</code>), chặn lệch đồng hồ giữa nhiều server và khoá oan khi nhảy lùi NTP bằng <code>redis.call('TIME')</code> cộng kẹp <code>TAT</code> tương lai có ghi chữa lành, cân đối Local+Sync <code>INCRBY</code> với Quota Leasing kẹt token và G-Counter CRDT trên 3 vùng Redis, sống sót qua sát thủ Redis treo im lặng (TCP blackhole) bằng timeout <code>ioredis</code> + cầu dao 3 trạng thái + 3 hạng fail-open/siết cục bộ/fail-closed + Bounded LRU chống OOM <code>Exited 137</code>, và đặt phòng thủ 3 tầng Biên/nginx/App kèm bóc IP thật trên chuỗi 2 proxy bằng Trusted CIDR + khoá origin, giải bẫy NAT Wi-Fi bằng khoá đa chiều, chuẩn hoá IPv6 <code>/64</code> và bật Shadow/Dry-Run mode. Bạn có 12 phút; hãy chọn theo số đo, cơ chế hỏng và đánh đổi thay vì cảm tính.</p>

<div class="callout ok"><p><strong>Mục tiêu: đạt ít nhất 7/8 câu.</strong> Tám câu đi đúng theo thứ tự mạch bài của Chương 5 (<a href="/courses/system-design/learn?lessonSlug=sysd-5-1-thuat-toan">5.1 So sánh thuật toán bằng số liệu</a> &rarr; <a href="/courses/system-design/learn?lessonSlug=sysd-5-2-redis-lua">5.2 Giới hạn nguyên tử trong Redis bằng Lua</a> &rarr; <a href="/courses/system-design/learn?lessonSlug=sysd-5-3-phan-tan">5.3 Giới hạn nhiều nút và nhiều vùng</a> &rarr; <a href="/courses/system-design/learn?lessonSlug=sysd-5-4-dat-dau">5.4 Chặn ở đâu: biên, gateway, ứng dụng</a> &rarr; <a href="/courses/system-design/learn?lessonSlug=sysd-5-5-lab">5.5 Lab 5 &amp; Mốc dự án 5</a>). Nếu sai câu nào, hãy đọc kỹ lời giải — mọi phương án nhiễu đều là cái bẫy sản xuất thật cần gỡ sạch trước khi bước sang thiết kế news feed và hệ thông báo ở <a href="/courses/system-design/learn?lessonSlug=sysd-6-1-mo-hinh-feed">Chương 6</a>.</p></div>

<h3>Tự kiểm trước khi làm</h3>
<ul>
  <li>Tôi so sánh được đủ 5 thuật toán bằng bộ nhớ và độ chính xác thật: giải thích vì sao Redis 8.2.2 lưu GCRA chỉ tốn <code>48 B</code> kiểu <code>int</code> (<code>O(K)</code>) còn Sliding Log ZSET nhảy vọt từ <code>listpack</code> (<code>2.096 B</code> ở 100 mục) sang <code>skiplist</code> (<code>15.800 B</code> ở 150 mục khi vượt ngưỡng mặc định 128 mục), vì sao Fixed Window lọt <code>2,00&times;</code> ở mép cửa sổ, vì sao Sliding Window Counter chặn oan <code>7/20</code> request hợp lệ ở xung dồn đầu (và lệch 1 lượt tại <code>t=10,0s</code> tải đều), và vì sao Token Bucket đẳng cấu với GCRA nên CẢ HAI cùng dính bẫy <code>B + r&times;W</code> (<code>15/20 = 1,50&times;</code>) nếu không chủ động ép <code>burst B &lt; limit</code>.</li>
  <li>Tôi truy vết tay được <strong>Cost-Weighted GCRA</strong> trên một khoá Redis duy nhất (<code>{u_42}</code>) bằng toán nguyên mili-giây (<code>base = max(now, TAT)</code>, <code>newTat = base + cost &times; T</code>, <code>allowAt = newTat - B &times; T</code>), giữ nguyên <code>TAT</code> (và không gọi lệnh ghi Redis) khi trả <code>429</code> để tránh khuếch đại ghi lên AOF/replica, và tách bạch thời gian chờ nội bộ <code>waitMs = ceil(allowAt - now)</code> với header chuẩn RFC 9110 <code>Retry-After: Math.ceil(waitMs / 1000)</code> (số giây nguyên).</li>
  <li>Tôi chứng minh được vì sao Redis đơn luồng vẫn lọt <code>4,00&times;</code> khi chạy <code>GET &rarr; SET</code> đồng thời (còn <code>WATCH/MULTI/EXEC</code> gây bão thử lại: <code>277</code> lượt thử cho <code>40</code> request, <code>p99 = 16,14 ms</code> so với Lua <code>0</code> retry, <code>p99 = 1,14 ms</code>), ngăn khoá mồ côi <code>PTTL = -1</code> bằng <code>SET ... PX</code> nguyên tử hoặc Lua tự chữa lành, cắt <code>91,8%</code> băng thông ở 100k QPS bằng <code>EVALSHA</code>/<code>FCALL</code>, và phân biệt cách <strong>Redis Functions</strong> sống qua <code>SCRIPT FLUSH</code> (nhưng trên Redis Cluster vẫn phải nạp lên mọi master và gắn <code>{hash_tag}</code> tránh <code>CROSSSLOT</code>).</li>
  <li>Tôi chẩn đoán được lỗi 3 app server lệch giờ (<code>0 / +2500 / -2500 ms</code>) đầu độc <code>TAT</code> chung khi gửi <code>Date.now()</code> (kéo số lượt qua từ <code>6/8</code> tụt còn <code>4/8</code>), giải thích vì sao <code>redis.call('TIME')</code> kèm lệnh ghi an toàn từ Redis 5.0 nhờ nhân bản theo hiệu ứng (effects replication), và vì sao <strong>kẹp <code>TAT</code> tương lai có ghi chữa lành ngược lại Redis</strong> là bắt buộc để phục hồi sau <code>1 giây</code> thay vì khoá oan <code>61 giây</code> khi gặp cú nhảy lùi NTP hoặc failover.</li>
  <li>Tôi cân đối được <strong>Local+Sync</strong> nhiều nút (chỉ flush khoá bẩn <code>INCRBY</code>; giảm <code>75–95%</code> lệnh Redis đổi lấy vượt ngưỡng có chặn <code>~&lambda; &times; &Delta;t</code>) với <strong>Quota Leasing</strong> (<code>0%</code> vượt khi đều tải nhưng kẹt <code>-27%</code> token khi lệch tải), dựng <strong>G-Counter CRDT</strong> 3 vùng (Hash theo vùng hợp nhất bằng <code>max()</code> trong Lua, căn cửa sổ theo <code>floor(now/windowMs)</code>) né cả chặn oan <code>66,7%</code> của chia cứng lẫn <code>180 ms</code> RTT xuyên lục địa, và sống sót qua <strong>TCP blackhole im lặng</strong> bằng <code>commandTimeout</code> + <code>enableOfflineQueue: false</code> + cầu dao 3 trạng thái (nhanh <code>32,0&times;</code>) + 3 hạng endpoint + <strong>Bounded LRU</strong> chống OOM <code>Exited 137</code>.</li>
  <li>Tôi phân tầng chặn <strong>Biên (Cloudflare) &rarr; Gateway (nginx) &rarr; Ứng dụng (Express + Redis)</strong> theo số liệu CPU/băng thông (không miễn trừ <code>x-api-key</code> chưa xác thực ở Biên; tách Slowloris <code>limit_conn</code> + timeout khỏi HTTP/2 Rapid Reset <code>CVE-2023-44487</code>), bóc IP thật trên chuỗi 2 proxy bằng <strong>Trusted CIDR phải-sang-trái + khoá origin</strong> (sửa đủ 4 cấu hình sai <code>trust proxy = false / 1 / true / 2 hở origin</code>), đưa tỉ lệ chặn oan Wi-Fi NAT giảng đường từ <code>100%</code> về <code>0%</code> bằng khoá đa chiều, chuẩn hoá IPv6 về <code>/64</code> (cộng xô thô <code>/56</code>/<code>/48</code> chống Prefix Delegation), và triển khai an toàn bằng Shadow/Dry-Run mode trên cụm Redis riêng dùng <code>volatile-ttl</code>.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Năm phản xạ thiết kế rate limiter phân tán gây mất điểm nhiều nhất ở Chương 5.</strong> Thứ nhất, chọn Sliding Log ZSET cho hàng chục triệu khoá mà quên vách đá <code>128</code> mục chuyển <code>listpack &rarr; skiplist</code> (phình vọt từ <code>2,096 KB</code> lên <code>15,8 KB</code>/khoá), tưởng Sliding Window Counter không bao giờ chặn oan, hoặc nghĩ Token Bucket đặt <code>capacity = limit</code> sẽ ghìm mọi cửa sổ trượt ở đúng <code>1,0&times;</code> (quên bẫy <code>B + r&times;W</code>). Thứ hai, trả số thập phân hay mili-giây vào header <code>Retry-After</code> (sai chuẩn RFC 9110), ghi đè <code>TAT</code> khi trả <code>429</code>, dùng <code>WATCH/MULTI/EXEC</code> cho khoá nóng nhiều tranh chấp, hoặc kẹp <code>TAT</code> tương lai sau cú nhảy lùi NTP chỉ trong biến cục bộ của Lua mà quên ghi chữa lành ngược xuống Redis. Thứ ba, chia cứng <code>LIMIT / R</code> cho từng vùng địa lý (chặn oan <code>66,7%</code> người dùng ở một vùng), đồng bộ đa vùng bằng lệnh <code>SET</code> đè thay vì <code>max()</code> luỹ đẳng của CRDT, hoặc ép <code>SYNC_MS</code> xuống <code>5 ms</code> rồi mong hết vượt ngưỡng trong khi độ trễ cáp quang <code>WAN_oneway = 90 ms</code> mới là nút thắt. Thứ tư, chỉ thử lỗi Redis bằng <code>ECONNREFUSED</code> tức thì mà quên kịch bản TCP blackhole treo im lặng + mặc định <code>enableOfflineQueue: true</code> (dồn hàng đợi theo Định luật Little làm treo cả Express), đặt fail-closed cho đường đọc công khai (đốt sạch ngân sách lỗi <code>43,2 phút/tháng</code> của SLO 99,9% mỗi lần failover), hoặc dùng <code>Map</code> dự phòng không có trần LRU gây OOM <code>Exited 137</code>. Thứ năm, đặt <code>trust proxy = 1</code> hay <code>true</code> trên chuỗi 2 chặng <code>Cloudflare &rarr; nginx &rarr; Express</code>, đặt <code>trust proxy = 2</code> nhưng bỏ hở cổng 443 VPS cho kẻ xấu gọi thẳng nginx, miễn trừ mù header <code>x-api-key</code> ở Biên, hoặc chặn Wi-Fi giảng đường thuần theo IPv4 và đếm IPv6 theo từng <code>/128</code>.</p></div>

<h3>Ôn nhanh mạch Chương 5</h3>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">5.1 · Thuật toán</span><span class="lz-t">5 thuật toán, RAM &amp; GCRA</span><span class="lz-d">Đo RAM (<code>O(K)</code> vs <code>O(K&times;limit)</code> <code>listpack</code>/<code>skiplist</code>), bóc bẫy mép/dồn đầu/<code>B+r&times;W</code>, truy vết Cost-Weighted GCRA + <code>Retry-After</code> RFC 9110.</span></div>
  <div class="lz-step"><span class="lz-k">5.2 · Redis &amp; Lua</span><span class="lz-t">Nguyên tử, FCALL &amp; Đồng hồ</span><span class="lz-d">Diệt race <code>4,00&times;</code> &amp; khoá <code>PTTL=-1</code> bằng Lua 1 RTT, giảm <code>91,8%</code> băng thông với <code>EVALSHA</code>/<code>FCALL</code>, chốt <code>redis.call('TIME')</code> + kẹp <code>TAT</code> có ghi chữa lành.</span></div>
  <div class="lz-step"><span class="lz-k">5.3 · Phân tán</span><span class="lz-t">Đồng bộ, CRDT &amp; Chịu lỗi</span><span class="lz-d">Đo Local+Sync vs Quota Leasing, hội tụ 3 Redis đa vùng bằng G-Counter CRDT <code>max()</code>, và thoát TCP blackhole bằng Cầu dao + 3 hạng + Bounded LRU.</span></div>
  <div class="lz-step"><span class="lz-k">5.4 · Vị trí chặn</span><span class="lz-t">3 tầng, Proxy &amp; NAT/IPv6</span><span class="lz-d">Cắt bão ở Biên/nginx/App, khoá chuỗi 2 proxy bằng Trusted CIDR, gỡ bẫy NAT Wi-Fi &amp; IPv6 <code>/64</code>, tách Slowloris khỏi HTTP/2 Rapid Reset.</span></div>
  <div class="lz-step"><span class="lz-k">5.5 &rarr; 6.1</span><span class="lz-t">Lab 5, Mốc 5 &amp; Chương 6</span><span class="lz-d">Hoàn thành kiểm toán 4 cửa PulseAPI và gắn nhãn <code>milestone-5</code>, vượt qua bài kiểm tra 8 câu này, rồi sang Chương 6 thiết kế news feed và hệ thông báo đa kênh.</span></div>
</div>

<h3>Tài liệu ôn nhanh</h3>
<a class="link-card" href="https://redis.io/docs/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Redis</span><span class="lc-sub">Nguồn chuẩn về script Lua (<code>EVAL</code>/<code>EVALSHA</code>), Redis Functions (<code>FCALL</code>), <code>MEMORY USAGE</code>/<code>listpack</code>/<code>skiplist</code>, 16.384 hash slot Cluster và chính sách đẩy khoá.</span></span>
</a>
<a class="link-card" href="https://stripe.com/blog/rate-limiters" target="_blank" rel="noopener">
  <span class="lc-ico">🚦</span>
  <span class="lc-body"><span class="lc-title">Stripe Engineering: Scaling your API with rate limiters</span><span class="lc-sub">Bài viết thực chiến kinh điển về token bucket chạy trên Redis, giới hạn đồng thời, load shedding, chạy bóng (dark launch / shadow mode) và fail-open.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/table-of-contents/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Google Site Reliability Engineering (Sách SRE)</span><span class="lc-sub">Tài liệu chuẩn về Handling Overload, Addressing Cascading Failures, load shedding ở tầng đầu và bảo vệ ngân sách lỗi SLO <code>99,9%</code> (<code>43,2 phút/tháng</code>).</span></span>
</a>
<a class="link-card" href="/courses/api-design/learn?lessonSlug=api-5-3-rate-limit">
  <span class="lc-ico">🧩</span>
  <span class="lc-body"><span class="lc-title">API Design 5.3 — Giới hạn tần suất và hạn mức</span><span class="lc-sub">Ôn lại nền tảng hợp đồng HTTP cho rate limiter: xô token, header <code>RateLimit</code> / <code>Retry-After</code> và các bẫy reverse proxy.</span></span>
</a>
<a class="link-card" href="/courses/redis/learn?lessonSlug=rd-3-5-gioi-han-tan-suat">
  <span class="lc-ico">🧱</span>
  <span class="lc-body"><span class="lc-title">Redis 3.5 — Giới hạn tần suất, bốn cách</span><span class="lc-sub">Ôn cách ánh xạ String, Hash và Sorted Set của Redis thành các bộ đếm giới hạn tần suất nền trước khi mở rộng đa nút.</span></span>
</a>
<a class="link-card" href="/courses/redis/learn?lessonSlug=rd-7-3-lua">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Redis 7.3 — Lua: chuyển logic vào bên trong máy chủ</span><span class="lc-sub">Ôn cơ chế thực thi Lua nguyên tử trong Redis, kỷ luật <code>KEYS[]</code>/<code>ARGV[]</code> và nạp đệm <code>EVALSHA</code> trước khi thiết kế script phân tán.</span></span>
</a>
</div>
`,
      quiz: {
        "timeLimitSeconds": 720,
        "questions": [
          {
            "question": "GateGuard protects 10M active keys (100 req/60s, 100k QPS, RF=2). Real Redis 8.2.2 'MEMORY USAGE' measurements show GCRA = 48 B (int), Token Bucket = 96 B (listpack), Sliding Log ZSET 100 entries = 2,096 B (listpack), and ZSET 150 entries = 15,800 B (skiplist). In a 4-scenario accuracy test (LIMIT=10, W=10s), review three proposals: (1) use Sliding Log ZSET because 100 -> 150 entries only scales RAM linearly by 1.5x; (2) switch to Sliding Window Counter for O(K) memory and zero false rejections on valid traffic; (3) use Token Bucket with 'capacity = limit' because it caps every sliding 10s window at 1.0x. Which review fixes ALL three?|||GateGuard bảo vệ 10 triệu khoá hoạt động (100 req/60s, 100k QPS, RF=2). Phép đo 'MEMORY USAGE' thật trên Redis 8.2.2 cho thấy GCRA = 48 B (int), Token Bucket = 96 B (listpack), Sliding Log ZSET 100 mục = 2.096 B (listpack), và ZSET 150 mục = 15.800 B (skiplist). Trong bài thử độ chính xác 4 kịch bản (LIMIT=10, W=10s), soát ba đề xuất: (1) dùng Sliding Log ZSET vì tăng 100 -> 150 mục chỉ phình RAM tuyến tính 1,5x; (2) chuyển sang Sliding Window Counter để giữ RAM O(K) và không bao giờ chặn oan traffic hợp lệ; (3) dùng Token Bucket đặt 'capacity = limit' vì nó ghìm mọi cửa sổ trượt 10 giây ở tối đa 1,0x. Nhận xét nào sửa đúng CẢ ba?",
            "options": [
              "(1) Keep Sliding Log ZSET and record rejected 429 timestamps inside the ZSET to penalize abusers while sharing the main 'allkeys-lru' Redis cache to save cluster RAM; (2) Sliding Window Counter never falsely rejects valid traffic; (3) Token Bucket differs from GCRA because it strictly caps every sliding 10s window at 1.0x.|||(1) Giữ Sliding Log ZSET và ghi cả dấu thời gian request 429 vào ZSET để phạt kẻ spam đồng thời chạy chung Redis cache 'allkeys-lru' tiết kiệm RAM; (2) Sliding Window Counter không bao giờ chặn oan traffic hợp lệ; (3) Token Bucket khác GCRA ở chỗ luôn ghìm chặt mọi cửa sổ trượt 10 giây ở tối đa 1,0x.",
              "(1) Use Fixed Window (48 B int) for strict public APIs because its boundary overshoot is capped at 1.10x; (2) Sliding Log ZSET stays in compact 'listpack' encoding up to 1,000 entries before flipping to 'skiplist'; (3) GCRA (B=10) caps Micro-Burst strictly at 10/20 whereas Token Bucket (B=10) leaks 15/20.|||(1) Dùng Fixed Window (48 B int) cho API công khai nghiêm ngặt vì mức vượt mép tối đa chỉ 1,10x; (2) Sliding Log ZSET giữ mã hoá gọn 'listpack' tới tận 1.000 mục mới đổi sang 'skiplist'; (3) GCRA (B=10) ghìm chặt Micro-Burst ở 10/20 trong khi Token Bucket (B=10) để lọt 15/20.",
              "(1) Avoid Sliding Log O(K*limit) — >128 ZSET entries flips 'listpack' to 'skiplist' (2,096 -> 15,800 B, ~7.5x); (2) Sliding Counter falsely rejected 7/20 front-loaded requests (13/20) & 1 steady req; (3) Token Bucket == GCRA and BOTH hit 'B + r*W' (15/20 = 1.50x) unless burst 'B < limit' (e.g., GCRA B=3).|||(1) Tránh Sliding Log O(K*limit) — vượt 128 mục ZSET đổi 'listpack' sang 'skiplist' (2.096 -> 15.800 B, ~7,5x); (2) Sliding Counter chặn oan 7/20 request dồn đầu (13/20) & 1 lượt đều; (3) Token Bucket == GCRA và CẢ HAI dính 'B + r*W' (15/20 = 1,50x) trừ khi ép 'B < limit' (vd GCRA B=3).",
              "(1) Keep Sliding Log ZSET up to 128 entries and rely on Redis 'allkeys-lru' to evict older user counters automatically when cluster RAM runs low; (2) switch to Fixed Window for front-loaded traffic since it caps Boundary Burst at 10/20; (3) raise Token Bucket 'capacity = 2 * limit' to smooth out micro-bursts.|||(1) Giữ Sliding Log ZSET tối đa 128 mục và trông cậy vào 'allkeys-lru' của Redis tự đẩy bộ đếm cũ khi cụm thiếu RAM; (2) chuyển sang Fixed Window cho xung dồn đầu vì nó ghìm Boundary Burst ở 10/20; (3) tăng 'capacity = 2 * limit' cho Token Bucket để làm mượt bão xung."
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "C is right on all three points. (1) Sliding Log stores every timestamp in a Redis ZSET — O(K * limit) RAM. Worse than linear growth, Redis's default 'zset-max-listpack-entries = 128' creates a sharp memory cliff: in Lesson 5.2 Demo 2 (Redis 8.2.2), 100 entries fit in compact 'listpack' (2,096 B, 43.7x GCRA), whereas 150 entries (+50% items) flipped to 'skiplist' at 15,800 B (329.2x GCRA — a ~7.5x jump!). In Lab 5 stress testing, 500 entries reached 46,488 B (968.5x GCRA). By contrast, GCRA stores a single integer 'TAT': 48 B is the 'MEMORY USAGE' of 1 int key on Redis 8.2.2, while Lesson 5.1's 10M-key capacity model uses 88 B/key (including key and dict-entry overhead) -> 0.82 GiB raw / 1.64 GiB at RF=2 regardless of whether limit is 100 or 1,000. Never write 429 rejections into a Sliding Log ZSET or share rate-limiter keys with an 'allkeys-lru' cache (evicting a counter resets the abuser's quota!). (2) Sliding Window Counter approximates the previous window as evenly spread; in Lesson 5.1 Demo 2, front-loaded valid traffic (10 req at 0.1s, pause >11.7s, 10 req at 12.0s) hit weight ~0.8 (0.800 -> 0.782 over 20 ms spacing), falsely rejecting 7/20 valid requests (13/20), and steady traffic dropped 1 request right at the t=10.0s boundary (19/20 via 'prev * 1.0 >= limit'). (3) Token Bucket and GCRA are mathematically isomorphic (identical outputs across all 4 scenarios in Demo 2). Setting 'capacity = B = limit = 10' lets a burst drain the full bucket B immediately while refill 'r * W' adds more tokens inside the same 10s window — leaking 15/20 (1.50x) in Micro-Burst (approaching 2x). To protect downstream DB/CPU from micro-bursts, choose GCRA (48 B int) with an explicit tighter burst 'B < limit' (e.g., B=3 capped Max/1s at 3). The most tempting wrong option is B: Fixed Window actually leaks 20/20 (2.00x) at window boundaries (not 1.10x), ZSET flips at 128 entries (not 1,000), and GCRA (B=10) behaves identically to Token Bucket (B=10). Source measurements: Lesson 5.1 Demos 1-2, Lesson 5.2 Demo 2, Lab 5 stress test (chay/sysd-5-1-thuat-toan/01-uoc-luong-bo-nho-5-thuat-toan.txt, 02-mo-phong-5-thuat-toan-chinh-xac.txt, chay/sysd-5-2-redis-lua/02-gcra-lua-evalsha-va-functions.txt, chay/sysd-5-5-lab/02b-kich-ban-stress.txt).|||C đúng ở cả ba ý. (1) Sliding Log lưu từng mốc thời gian vào Redis ZSET — tốn RAM O(K * limit). Tệ hơn tăng tuyến tính, ngưỡng mặc định 'zset-max-listpack-entries = 128' của Redis tạo vách đá bộ nhớ: ở Demo 2 Bài 5.2 (Redis 8.2.2), 100 mục nằm gọn trong 'listpack' (2.096 B, gấp 43,7x GCRA), nhưng chỉ tăng lên 150 mục (+50% số mục) đã bật sang 'skiplist' ngốn 15.800 B (gấp 329,2x GCRA — nhảy vọt ~7,5x!). Ở stress test Lab 5, ZSET 500 mục tốn tới 46.488 B (968,5x GCRA). Ngược lại, GCRA chỉ lưu đúng 1 số nguyên 'TAT': 48 B là 'MEMORY USAGE' của 1 khoá int trên Redis 8.2.2; mô hình dung lượng 10M khoá ở Bài 5.1 dùng 88 B/khoá (gồm overhead khoá và dict-entry) => 0,82 GiB thô / 1,64 GiB RF=2 dù limit = 100 hay 1.000. Tuyệt đối không ghi request bị từ chối 429 vào ZSET và không chạy chung Redis cache 'allkeys-lru' (đẩy khoá sẽ xoá trắng bộ đếm của kẻ spam!). (2) Sliding Window Counter giả định lưu lượng cửa sổ trước rải đều; ở Demo 2 Bài 5.1, xung dồn đầu hợp lệ (10 req lúc 0,1s, nghỉ >11,7s, 10 req lúc 12,0s) dính trọng số xấp xỉ ~0,8 (0,800 -> 0,782 do rải 20 ms) nên chặn oan 7/20 request hợp lệ (chỉ qua 13/20), và tải đều bị lệch 1 lượt đúng mép t=10,0s (19/20 do 'prev * 1,0 >= limit'). (3) Token Bucket và GCRA đẳng cấu toán học (kết quả giống hệt nhau trên cả 4 kịch bản Demo 2). Đặt 'capacity = B = limit = 10' cho phép rút sạch B ngay lập tức rồi hưởng thêm phần nạp 'r * W' trong cùng 10 giây — lọt 15/20 (1,50x) ở Micro-Burst (tiến gần 2x). Để chặn bão xung đánh sập DB/CPU, dùng GCRA (48 B int) kèm 'burst B < limit' tường minh (vd B=3 ghìm Max/1s = 3). Phương án dễ chọn nhầm nhất là B: Fixed Window thực tế lọt tới 20/20 (2,00x) ở mép cửa sổ (không phải 1,10x), ZSET đổi mã hoá ở mốc 128 (không phải 1.000), và GCRA (B=10) cho kết quả y hệt Token Bucket (B=10). Nguồn số liệu: Bài 5.1 Demo 1-2, Bài 5.2 Demo 2, stress test Lab 5 (chay/sysd-5-1-thuat-toan/01-uoc-luong-bo-nho-5-thuat-toan.txt, 02-mo-phong-5-thuat-toan-chinh-xac.txt, chay/sysd-5-2-redis-lua/02-gcra-lua-evalsha-va-functions.txt, chay/sysd-5-5-lab/02b-kich-ban-stress.txt)."
          },
          {
            "question": "A Cost-Weighted GCRA limiter guards one user on a single Redis key '{u_42}' with emission interval T = 1,000 ms (1 unit/s) and burst B = 15 units (maxDelay = B * T = 15,000 ms). Endpoint weights are: GET /labs = 1, POST /export-pdf = 5, POST /ai/chat = 10. Trace the sequence: t = 0 ms GET /labs (200 OK, TAT = 1,000 ms, remaining = 14); t = 200 ms POST /export-pdf (200 OK, TAT = 6,000 ms, remaining = 9). At t = 500 ms, the user sends POST /ai/chat (cost = 10). What are the exact result, internal waitMs, RFC 9110 HTTP 'Retry-After' header, and Redis write behavior?|||Một bộ giới hạn Cost-Weighted GCRA bảo vệ người dùng trên một khoá Redis duy nhất '{u_42}' với chu kỳ phát T = 1.000 ms (1 đơn vị/giây) và burst B = 15 đơn vị (maxDelay = B * T = 15.000 ms). Trọng số các endpoint: GET /labs = 1, POST /export-pdf = 5, POST /ai/chat = 10. Truy vết chuỗi lệnh: t = 0 ms GET /labs (200 OK, TAT = 1.000 ms, còn = 14); t = 200 ms POST /export-pdf (200 OK, TAT = 6.000 ms, còn = 9). Tại t = 500 ms, người dùng gửi POST /ai/chat (cost = 10). Kết quả chính xác, waitMs nội bộ, header HTTP 'Retry-After' theo chuẩn RFC 9110 và hành vi ghi Redis là gì?",
            "options": [
              "429 NO: allowAt = 16,000 - 15,000 = 1,000 ms > 500 ms -> waitMs = 500 ms, HTTP 'Retry-After: 1' (integer seconds), keep stored TAT = 6,000 ms with NO Redis SET write (avoiding AOF/replica amplification).|||429 NO: allowAt = 16.000 - 15.000 = 1.000 ms > 500 ms -> waitMs = 500 ms, HTTP 'Retry-After: 1' (số giây nguyên), giữ nguyên TAT = 6.000 ms và KHÔNG ghi SET xuống Redis (tránh khuếch đại AOF/replica).",
              "429 NO: allowAt = 1,000 ms -> waitMs = 500 ms, return HTTP 'Retry-After: 0.5' (or '500' in ms for sub-second accuracy), and call 'SET {u_42} 6000 PX 5500' to keep the key TTL refreshed on every 429 rejection.|||429 NO: allowAt = 1.000 ms -> waitMs = 500 ms, trả HTTP 'Retry-After: 0.5' (hoặc '500' theo ms cho chính xác dưới giây), và gọi 'SET {u_42} 6000 PX 5500' để làm mới TTL khoá sau mỗi lần trả 429.",
              "429 NO: allowAt = 1,000 ms -> waitMs = 500 ms, return HTTP 'Retry-After: 1', and advance stored TAT to 16,000 ms in Redis so repeated spamming during cooldown pushes the user's penalty further forward.|||429 NO: allowAt = 1.000 ms -> waitMs = 500 ms, trả HTTP 'Retry-After: 1', và tăng TAT lưu trong Redis lên 16.000 ms để hành vi bấm liên tục khi đang bị chặn bị phạt lùi sâu hơn về tương lai.",
              "200 OK: remaining = 9 units plus 0.5 units refilled between 0 ms and 500 ms rounds up to 10 units, advancing TAT to 16,000 ms with remaining = 0; only the next request at t = 1,200 ms receives 429.|||200 OK: còn 9 đơn vị cộng thêm 0,5 đơn vị nạp lại từ 0 ms đến 500 ms làm tròn lên 10 đơn vị, đẩy TAT lên 16.000 ms và còn = 0; chỉ tới request kế tiếp lúc t = 1.200 ms mới bị trả 429."
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "A is right on every calculation and production rule. In Cost-Weighted GCRA using integer milliseconds: base = max(now, TAT) = max(500, 6000) = 6,000 ms; increment = cost * T = 10 * 1,000 = 10,000 ms; newTat = 6,000 + 10,000 = 16,000 ms; allowAt = newTat - B * T = 16,000 - 15,000 = 1,000 ms. Since now (500 ms) < allowAt (1,000 ms), the request is REJECTED (429) with internal waitMs = ceil(1,000 - 500) = 500 ms. Per RFC 9110 (HTTP Semantics), 'Retry-After' MUST be a non-negative integer number of seconds (or an HTTP-date) — NEVER fractional seconds like '0.5' or milliseconds like '500' — so we compute Math.ceil(waitMs / 1000) = 1 (and in Lab 5's PulseAPI trace, waitMs = 3,600 ms maps to Retry-After = 4, never 3 or 3.6!). Crucially, on a 429 rejection: (1) TAT stays untouched at 6,000 ms (so a cheaper GET /labs with cost=1 at t=1,200 ms still passes: newTat=7,000, allowAt=-8,000 <= 1,200!), and (2) the Lua script returns immediately WITHOUT issuing a Redis SET — making rejected spam read-only so a flood of 429s never amplifies writes to AOF disk or replication streams. And using 1 Cost-Weighted GCRA key '{u_42}' instead of 3 separate endpoint counters stops asymmetric cost attacks (spamming expensive LLM endpoints with the same budget as cheap reads) at 48 B/user. The most tempting wrong option is B: returning 'Retry-After: 0.5' or '500' violates RFC 9110 (clients parsing seconds wait 500 seconds instead of 0.5s!), and calling SET on every 429 creates severe AOF/replica write amplification during floods. Source measurements: Lesson 5.1 Demo 3, Lesson 5.2 Demo 2, Lab 5 Gate 1 (chay/sysd-5-1-thuat-toan/03-gcra-step-by-step-va-cost-weighted.txt, chay/sysd-5-2-redis-lua/02-gcra-lua-evalsha-va-functions.txt, chay/sysd-5-5-lab/02-loi-giai-tham-khao.txt).|||A đúng ở mọi phép tính và nguyên tắc vận hành. Với Cost-Weighted GCRA tính bằng toán nguyên mili-giây: base = max(now, TAT) = max(500, 6000) = 6.000 ms; phần tăng = cost * T = 10 * 1.000 = 10.000 ms; newTat = 6.000 + 10.000 = 16.000 ms; allowAt = newTat - B * T = 16.000 - 15.000 = 1.000 ms. Do now (500 ms) < allowAt (1.000 ms), yêu cầu bị TỪ CHỐI (429) với thời gian chờ nội bộ waitMs = ceil(1.000 - 500) = 500 ms. Theo chuẩn RFC 9110 (HTTP Semantics), header 'Retry-After' BẮT BUỘC là số giây nguyên không âm (hoặc HTTP-date) — KHÔNG BAO GIỜ là số thập phân '0.5' hay mili-giây '500' — nên phải tính Math.ceil(waitMs / 1000) = 1 (tương tự ở Lab 5 PulseAPI, waitMs = 3.600 ms ra Retry-After = 4, không phải 3 hay 3.6!). Cực kỳ quan trọng khi trả 429: (1) TAT phải giữ nguyên 6.000 ms (nhờ vậy lệnh nhẹ GET /labs cost=1 lúc t=1.200 ms vẫn qua được: newTat=7.000, allowAt=-8.000 <= 1.200!), và (2) script Lua thoát ngay KHÔNG gọi lệnh SET xuống Redis — giữ nhánh 429 chỉ đọc để bão spam không gây khuếch đại ghi (write amplification) lên đĩa AOF hay luồng replica. Đồng thời gộp chung vào 1 khoá Cost-Weighted GCRA '{u_42}' (48 B/user) chặn đứng tấn công chi phí bất đối xứng (spam endpoint AI đắt tiền ngang hàng GET nhẹ). Phương án dễ chọn nhầm nhất là B: trả 'Retry-After: 0.5' hay '500' vi phạm RFC 9110 (client hiểu 500 giây thay vì 0,5 giây!), còn gọi SET mỗi lần 429 sẽ dội bão ghi vào AOF và replica khi bị spam. Nguồn số liệu: Bài 5.1 Demo 3, Bài 5.2 Demo 2, Lab 5 Cửa 1 (chay/sysd-5-1-thuat-toan/03-gcra-step-by-step-va-cost-weighted.txt, chay/sysd-5-2-redis-lua/02-gcra-lua-evalsha-va-functions.txt, chay/sysd-5-5-lab/02-loi-giai-tham-khao.txt)."
          },
          {
            "question": "At 100,000 QPS with 40 concurrent connections hitting one hot key (LIMIT = 10) on Redis 8.2.2, your team observes three issues: (1) Naive GET -> SET leaks 40/40 (4.00x, value stuck at 1), while WATCH/MULTI/EXEC burns 277 attempts (237 retries, p99 = 16.14 ms); (2) a crash between separate 'INCR' and 'EXPIRE' leaves a permanent orphan key (PTTL = -1 ms); (3) sending a 1,200 B Lua script via raw 'EVAL' burns 120.54 MiB/s (964 Mibps), and after 'SCRIPT FLUSH' raw 'EVALSHA' throws 'NOSCRIPT'. Which architecture fixes ALL three (including Redis Cluster safety)?|||Ở tải 100.000 QPS với 40 kết nối đồng thời cùng đánh một khoá nóng (LIMIT = 10) trên Redis 8.2.2, đội bạn gặp ba sự cố: (1) Naive GET -> SET để lọt 40/40 (vượt 4,00x, giá trị kẹt ở 1), còn WATCH/MULTI/EXEC đốt 277 lượt thử (237 retry, p99 = 16,14 ms); (2) app sập giữa hai lệnh 'INCR' và 'EXPIRE' tách rời để lại khoá mồ côi sống vĩnh viễn (PTTL = -1 ms); (3) gửi thân script Lua 1.200 B bằng 'EVAL' trần ngốn 120,54 MiB/s (964 Mibps), còn sau 'SCRIPT FLUSH' thì 'EVALSHA' trần ném lỗi 'NOSCRIPT'. Kiến trúc nào sửa đúng CẢ ba (kể cả an toàn trên Redis Cluster)?",
            "options": [
              "(1) Keep 'WATCH/MULTI/EXEC' with exponential backoff because Redis is single-threaded so WATCH rarely retries under hot-key contention; (2) fix 'PTTL = -1' via an hourly cron calling 'EXPIRE'; (3) interpolate 'userId' into the Lua script string so each user gets a cached script entry.|||(1) Giữ 'WATCH/MULTI/EXEC' kèm backoff vì Redis đơn luồng nên WATCH ít bị retry khi tranh chấp khoá nóng; (2) sửa 'PTTL = -1' bằng cron chạy mỗi giờ gọi 'EXPIRE'; (3) ghép thẳng 'userId' vào chuỗi mã nguồn Lua để mỗi user có sẵn một mục script riêng trong bộ đệm.",
              "(1) Wrap 'GET' and 'SET' inside a plain 'MULTI/EXEC' transaction without Lua because MULTI lets you read GET results and branch mid-transaction; (2) put 'PEXPIRE' inside a Node.js 'finally' block so crashes still set TTL; (3) stick to raw 'EVAL' permanently so 'NOSCRIPT' never happens.|||(1) Bọc 'GET' và 'SET' trong một giao dịch 'MULTI/EXEC' thường không cần Lua vì MULTI cho phép đọc kết quả GET rồi rẽ nhánh ngay giữa giao dịch; (2) đặt 'PEXPIRE' trong khối 'finally' của Node.js để sập vẫn gán TTL; (3) dùng 'EVAL' trần cố định để không bao giờ gặp 'NOSCRIPT'.",
              "(1) Move to Lua 'EVALSHA' (10/40, 0 retries) and pass key names through 'ARGV' so Redis Cluster routes keys dynamically across slots; (2) run 'FUNCTION LOAD' once on a single Cluster master because Redis replicates Functions to all other shards; (3) use O(N) Lua loops to prune expired keys.|||(1) Chuyển sang Lua 'EVALSHA' (10/40, 0 retry) và truyền tên khoá qua 'ARGV' để Redis Cluster định tuyến linh hoạt giữa các slot; (2) chỉ chạy 'FUNCTION LOAD' một lần trên một master Cluster vì Redis tự nhân bản Functions sang mọi shard khác; (3) dùng vòng lặp O(N) trong Lua dọn khoá cũ.",
              "(1) Run 1-RTT Lua (10/40, 0 retries, p99 = 1.14 ms) with ALL keys in 'KEYS[]' + '{hash_tag}' (constant script body); (2) set write+TTL atomically ('SET ... PX' or self-heal 'ttl == -1'); (3) use 'EVALSHA' auto-reload (-91.8% to 9.92 MiB/s) or 'FCALL' (survives flush; load per Cluster master).|||(1) Chạy Lua 1 RTT (10/40, 0 retry, p99 = 1,14 ms), mọi khoá qua 'KEYS[]' + '{hash_tag}' (thân script hằng số); (2) gộp ghi+TTL nguyên tử ('SET ... PX' hoặc tự chữa 'ttl == -1'); (3) dùng 'EVALSHA' tự nạp (-91,8% còn 9,92 MiB/s) hoặc 'FCALL' (sống qua flush; nạp từng master Cluster)."
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "D is right on all three mechanisms and Cluster rules. (1) Even though Redis executes commands on a single thread, 2-RTT 'GET -> SET' interleaves over TCP across 40 connections: every client reads 0, computes 0+1=1, and overwrites 1 (leaking 40/40 = 4.00x in Lesson 5.2 Demo 1, and 50/50 = 5.00x on 50 connections with LIMIT=10 in Lab 5 Gate 2). Optimistic 'WATCH/MULTI/EXEC' enforces 10/40 but suffers retry amplification under contention (277 attempts = 237 retries, p99 = 16.14 ms). Atomic Lua executes read-branch-write inside one critical section: 10/40, 40 attempts, 0 retries, p99 = 1.14 ms (and avoids head-of-line blocking by keeping logic O(1)). On Redis Cluster (16,384 hash slots), every touched key MUST be declared in 'KEYS[]' with a shared '{hash_tag}' (e.g., 'rl:{u_42}') to prevent CROSSSLOT errors, and script source MUST stay constant (interpolating userId causes Lua script injection AND evicts scripts via Redis 7.4+'s ~500-script LRU cache!). (2) Separate 'INCR' + 'EXPIRE' creates permanent 'PTTL = -1' orphan keys if the app crashes in between (a Node 'finally' block never runs on SIGKILL/OOM!). GCRA solves this in one command ('SET key newTat PX ttlMs'), and Fixed Window Lua self-heals with 'if nextVal == 1 or ttl == -1'. (3) 'EVALSHA' (40 B SHA1) cuts bandwidth by 91.8% vs raw 'EVAL' at 100k QPS (9.92 MiB/s / 79 Mibps vs 120.54 MiB/s / 964 Mibps). Auto-reloading clients ('ioredis defineCommand' or Spring 'DefaultRedisScript') transparently recover from 'NOSCRIPT' after failover/flush, while Redis Functions ('FUNCTION LOAD' / 'FCALL', Redis 7.0+) persist in RDB/AOF, survive 'SCRIPT FLUSH', and replicate to replicas of THAT shard — but on Redis Cluster you MUST still deploy Functions onto every master and newly added shard. The most tempting wrong option is C: keys MUST go in 'KEYS[]' (passing via 'ARGV' breaks Cluster routing), Redis Functions do NOT replicate across separate Cluster shards, and O(N) loops in Lua freeze the entire single-threaded Redis server (head-of-line blocking). Source measurements: Lesson 5.2 Demos 1-2 & Lab 5 Gate 2 (chay/sysd-5-2-redis-lua/01-race-va-so-sanh-4-co-che.txt, 02-gcra-lua-evalsha-va-functions.txt, chay/sysd-5-5-lab/02-loi-giai-tham-khao.txt).|||D đúng ở cả ba cơ chế lẫn luật Redis Cluster. (1) Dù Redis chạy lệnh đơn luồng, chuỗi 2 RTT 'GET -> SET' vẫn bị xen kẽ qua mạng TCP giữa 40 kết nối: mỗi client đều đọc 0, tự cộng 0+1=1 rồi ghi đè 1 (lọt 40/40 = 4,00x ở Demo 1 Bài 5.2, và 50/50 = 5,00x khi thử 50 kết nối với LIMIT=10 ở Lab 5 Cửa 2). 'WATCH/MULTI/EXEC' giữ đúng 10/40 nhưng nổ bão thử lại khi tranh chấp (277 lượt thử = 237 retry, p99 = 16,14 ms). Lua nguyên tử gom đọc-rẽ nhánh-ghi thành một khối: 10/40, đúng 40 lượt, 0 retry, p99 = 1,14 ms (và phải giữ logic O(1) tránh chặn đầu hàng head-of-line blocking). Trên Redis Cluster (16.384 hash slot), mọi khoá chạm tới BẮT BUỘC khai báo trong 'KEYS[]' cùng '{hash_tag}' (vd 'rl:{u_42}') để tránh lỗi CROSSSLOT, và thân script phải là hằng số (nối userId vừa gây tiêm mã Lua vừa làm văng cache ~500 script theo LRU từ Redis 7.4+!). (2) Tách 'INCR' và 'EXPIRE' tạo khoá mồ côi 'PTTL = -1' vĩnh viễn nếu app sập ở giữa (khối 'finally' của Node không bao giờ chạy khi SIGKILL/OOM!). GCRA chốt gọn 1 lệnh ('SET key newTat PX ttlMs'), còn Fixed Window Lua tự chữa lành bằng 'if nextVal == 1 or ttl == -1'. (3) 'EVALSHA' (40 B SHA1) tiết kiệm 91,8% băng thông so với 'EVAL' trần ở 100k QPS (9,92 MiB/s / 79 Mibps so với 120,54 MiB/s / 964 Mibps). Client tự nạp lại ('ioredis defineCommand' hay Spring 'DefaultRedisScript') tự gỡ 'NOSCRIPT' sau failover/flush, còn Redis Functions ('FUNCTION LOAD' / 'FCALL', từ Redis 7.0) bền trong RDB/AOF, sống qua 'SCRIPT FLUSH' và nhân bản sang replica trong CÙNG shard — nhưng trên Redis Cluster vẫn PHẢI nạp lên từng master và shard mới thêm. Phương án dễ chọn nhầm nhất là C: khoá bắt buộc nằm trong 'KEYS[]' (nhét vào 'ARGV' làm gãy định tuyến Cluster), Redis Functions KHÔNG tự nhân bản chéo giữa các shard độc lập, và vòng lặp O(N) trong Lua làm đông cứng toàn bộ Redis đơn luồng. Nguồn số liệu: Bài 5.2 Demo 1-2 & Lab 5 Cửa 2 (chay/sysd-5-2-redis-lua/01-race-va-so-sanh-4-co-che.txt, 02-gcra-lua-evalsha-va-functions.txt, chay/sysd-5-5-lab/02-loi-giai-tham-khao.txt)."
          },
          {
            "question": "Three stateless Express servers sit behind a load balancer with clock skew (App-A: 0 ms, App-B: +2,500 ms fast, App-C: -2,500 ms slow) and pass 'Date.now()' as 'ARGV' into Redis GCRA (T = 1,000 ms, B = 3, maxDelay = 3,000 ms). Only 4/8 requests pass instead of 6/8 — App-C gets falsely blocked ('wait 3,900 ms, RA=4s') and even accurate App-A gets blocked at #7 ('wait 400 ms'). Later, after moving clocks to Redis, the Redis host steps backward by -60 s via NTP (or fails over to a slower master), locking a burst-full user out for 61 seconds ('wait = 61,000 ms, RA = 61s'). Which fix solves BOTH problems?|||Ba máy chủ Express phi trạng thái đứng sau load balancer bị lệch đồng hồ (App-A: 0 ms, App-B: nhanh +2.500 ms, App-C: chậm -2.500 ms) và truyền 'Date.now()' qua 'ARGV' vào GCRA trên Redis (T = 1.000 ms, B = 3, maxDelay = 3.000 ms). Chỉ 4/8 request qua được thay vì 6/8 — App-C bị chặn oan ('wait 3.900 ms, RA=4s') và cả App-A chuẩn giờ cũng bị chặn ở lượt #7 ('wait 400 ms'). Sau đó, khi chuyển đồng hồ về Redis, máy chủ Redis lại gặp cú nhảy lùi NTP -60 giây (hoặc failover sang master chậm giờ hơn), khoá oan người dùng vừa đầy burst tới 61 giây ('wait = 61.000 ms, RA = 61s'). Cách sửa nào giải quyết ĐÚNG CẢ hai?",
            "options": [
              "Keep passing 'Date.now()' from Express because Redis 5+ forbids calling 'redis.call(\"TIME\")' before any 'SET' command in Lua scripts due to non-deterministic replication; fix skew by averaging timestamps across all three Express nodes.|||Tiếp tục truyền 'Date.now()' từ Express vì Redis 5+ cấm gọi 'redis.call(\"TIME\")' trước lệnh 'SET' trong script Lua do nhân bản không tất định; sửa lệch giờ bằng cách lấy trung bình dấu thời gian của cả ba máy chủ Express.",
              "Read one clock via 'redis.call(\"TIME\")' inside Lua (safe with writes since Redis 5.0 effects replication -> 6/8), AND clamp 'TAT > now + maxDelay' down to 'now + maxDelay' WHILE persisting it back to Redis so recovery takes 1s instead of 61s.|||Đọc một đồng hồ qua 'redis.call(\"TIME\")' trong Lua (an toàn kèm ghi từ Redis 5.0 nhờ effects replication -> 6/8), VÀ kẹp 'TAT > now + maxDelay' xuống 'now + maxDelay' ĐỒNG THỜI ghi chữa lành ngược lại Redis để phục hồi sau 1s thay vì 61s.",
              "Switch to 'redis.call(\"TIME\")' inside Lua and skip any future-TAT clamp because Redis 'TIME' is guaranteed strictly monotonic across NTP backward steps, VM live migrations, and Sentinel or Cluster failovers to another host.|||Chuyển sang 'redis.call(\"TIME\")' trong Lua và bỏ bước kẹp TAT tương lai vì lệnh 'TIME' của Redis đảm bảo luôn đơn điệu tăng tuyệt đối xuyên qua nhảy lùi NTP, VM live migration và failover Sentinel/Cluster sang máy khác.",
              "Switch to 'redis.call(\"TIME\")' inside Lua and clamp 'tat = math.min(tat, now + maxDelay)' strictly inside a local Lua variable on 429 rejections without writing back to Redis, so zero writes occur on 429 and the key heals on the next request.|||Chuyển sang 'redis.call(\"TIME\")' trong Lua và chỉ kẹp 'tat = math.min(tat, now + maxDelay)' trong biến cục bộ của Lua khi trả 429 mà không ghi ngược lại Redis, để nhánh 429 không ghi gì và khoá tự chữa lành ở lượt kế tiếp."
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "B is right on both clock skew and NTP/failover backward jumps. (1) When multiple app servers send their own 'Date.now()', a single fast server (App-B +2,500 ms) stamps a future 'TAT' into Redis that poisons every other server — including accurate App-A (0 ms) and slow App-C (-2,500 ms), dropping allowed requests from 6/8 down to 4/8 in Lesson 5.2 Demo 3. Reading 'redis.call(\"TIME\")' inside the Lua script gives all app servers one shared clock per master, and since Redis 5.0 defaults to effects replication (replicating the resulting 'SET' mutations rather than re-running the Lua script on replicas), calling 'TIME' + 'SET' is completely safe and verified on Redis 8.2.2. (2) However, 'redis.call(\"TIME\")' reads the OS wall clock of the CURRENT master — it is NOT immune to an NTP backward step (e.g., -60 s in Demo 3 or -90 s in Lab 5), VM live migration, or Sentinel failover to a new master whose clock lags behind! Without a clamp, stored 'TAT = T0 + 3,000 ms' sits 63 seconds ahead of the jumped-back 'now', locking the user out for 61 s ('wait = 61,000 ms' at #4 and still '60,000 ms' at #5 +1s!). Crucially, you MUST clamp 'TAT' to 'now + maxDelay' AND write that healed value back to Redis ('clamped = 1'): in Demo 3, #4 waited 1,000 ms (RA=1s) and #5 (+1s) immediately recovered (200 OK). The most tempting wrong option is D: if you only clamp 'tat' in a local Lua variable without persisting the healed value back to Redis, the old future 'TAT' remains untouched in Redis and re-poisons every subsequent request for the entire 60 seconds! Only the rare 'clamped == 1' anomaly branch writes on 429; normal 429 rejections still perform zero writes. Source measurements: Lesson 5.2 Demo 3 & Lab 5 Gate 2 (chay/sysd-5-2-redis-lua/03-dong-ho-lech-va-redis-time.txt, chay/sysd-5-5-lab/02-loi-giai-tham-khao.txt).|||B đúng ở cả lỗi lệch giờ nhiều server lẫn cú nhảy lùi NTP/failover. (1) Khi nhiều app server tự gửi 'Date.now()', chỉ cần một server chạy nhanh (App-B +2.500 ms) đóng dấu 'TAT' tương lai vào Redis là đầu độc sạch mọi server khác — kể cả App-A chuẩn giờ (0 ms) và App-C chậm (-2.500 ms), làm số lượt qua tụt từ 6/8 xuống 4/8 ở Demo 3 Bài 5.2. Đọc 'redis.call(\"TIME\")' ngay trong Lua giúp mọi app dùng chung một đồng hồ trên master, và từ Redis 5.0 trở đi mặc định nhân bản theo hiệu ứng (effects replication — bản sao nhận lệnh 'SET' kết quả chứ không chạy lại Lua), nên 'TIME' kèm 'SET' hoàn toàn an toàn và đã chạy kiểm chứng trên Redis 8.2.2. (2) Tuy nhiên, 'redis.call(\"TIME\")' đọc đồng hồ tường của master HIỆN TẠI — KHÔNG miễn nhiễm với cú nhảy lùi NTP (vd -60 giây ở Demo 3 hoặc -90 giây ở Lab 5), VM live migration, hay failover Sentinel sang master mới chậm giờ hơn! Nếu không kẹp, 'TAT = T0 + 3.000 ms' nằm vượt trước 'now' tới 63 giây, khoá oan người dùng suốt 61 giây ('wait = 61.000 ms' ở lượt #4 và vẫn '60.000 ms' ở lượt #5 sau +1s!). Điểm sống còn là PHẢI kẹp 'TAT' xuống 'now + maxDelay' VÀ ghi chữa lành giá trị đó ngược xuống Redis ('clamped = 1'): ở Demo 3, lượt #4 chờ 1.000 ms (RA=1s) và lượt #5 (+1s) lập tức phục hồi (200 OK). Phương án dễ chọn nhầm nhất là D: nếu chỉ kẹp 'tat' trong biến cục bộ của Lua mà quên ghi ngược lại Redis, 'TAT' tương lai cũ vẫn nằm nguyên trong Redis và tiếp tục chặn oan suốt 60 giây! Chỉ nhánh bất thường cực hiếm 'clamped == 1' mới ghi lúc 429; còn mọi 429 bình thường vẫn không ghi. Nguồn số liệu: Bài 5.2 Demo 3 & Lab 5 Cửa 2 (chay/sysd-5-2-redis-lua/03-dong-ho-lech-va-redis-time.txt, chay/sysd-5-5-lab/02-loi-giai-tham-khao.txt)."
          },
          {
            "question": "GateGuard scales to 4-20 app nodes inside a region (LIMIT = 100, 180 req) and across 3 regions (SG, US, EU; GLOBAL_LIMIT = 60, WAN 1-way = 90 ms / RTT ~180 ms). Measurements on real Redis 8.2.2 show: (a) Local+Sync 50 ms cuts Redis calls -75.6% (180 -> 44, p99 = 0.004 ms) with +12% overshoot; Quota Leasing (chunk = 10) gives 0% overshoot on balanced load (-92.2% calls) but strands 27 unused tokens under skewed load (73/180 = -27% false blocks); (b) across 3 regions, hard-splitting 20/region falsely blocks 40/60 (66.7%) single-region SG users while independent regions overshoot +100% (up to 3x). Which multi-node / multi-region design is right?|||GateGuard mở rộng lên 4-20 app node trong cùng vùng (LIMIT = 100, 180 req) và 3 vùng địa lý (SG, US, EU; GLOBAL_LIMIT = 60, WAN một chiều = 90 ms / RTT ~180 ms). Số đo thật trên Redis 8.2.2 cho thấy: (a) Local+Sync 50 ms cắt -75,6% lệnh Redis (180 -> 44, p99 = 0,004 ms) với mức vượt +12%; Quota Leasing (chunk = 10) đạt 0% vượt khi đều tải (-92,2% lệnh) nhưng làm kẹt 27 token ở node vắng khi lệch tải (73/180 = chặn oan -27%); (b) trên 3 vùng, chia cứng 20/vùng chặn oan 40/60 (66,7%) người dùng riêng SG còn chạy độc lập vượt +100% (tới 3x). Thiết kế đa nút / đa vùng nào đúng?",
            "options": [
              "Single-region: flush dirty deltas via 'INCRBY' (never 'SET'), or small-chunk Quota Leasing if 0% overshoot beats stranding; Multi-region: per-region Redis + G-Counter CRDT Hash merged via Lua 'max()' (aligned 'floor(now/windowMs)') -> 0 SG false blocks, no 180 ms WAN RTT, +20% bounded overshoot.|||Nội vùng: chỉ flush delta bẩn bằng 'INCRBY' (không 'SET'), hoặc Leasing chunk nhỏ nếu ưu tiên 0% vượt hơn kẹt; Đa vùng: Redis từng vùng + G-Counter CRDT Hash hợp nhất bằng 'max()' trong Lua (căn 'floor(now/windowMs)') -> 0 chặn oan SG, né 180 ms RTT WAN, vượt có chặn +20%.",
              "Single-region: overwrite Redis with each node's total using 'SET' every 50 ms for every key (dirty or cold) to keep nodes aligned; Multi-region: shrink 'SYNC_MS' from 60 ms to 5 ms while 'WAN_oneway = 90 ms' so overshoot drops to 0%, and rely on per-region 'PEXPIRE' instead of aligned keys.|||Nội vùng: ghi đè tổng mỗi node lên Redis bằng 'SET' mỗi 50 ms cho mọi khoá (cả bẩn lẫn nguội) để các node khớp nhau; Đa vùng: ép 'SYNC_MS' từ 60 ms xuống 5 ms khi 'WAN_oneway = 90 ms' để vượt ngưỡng tụt về 0%, và dùng 'PEXPIRE' riêng từng vùng thay vì căn khoá.",
              "Single-region: use Quota Leasing with large chunks (chunk = 50) on skewed traffic because idle nodes automatically return unused tokens in zero RTT; Multi-region: route every US and EU request synchronously across the 180 ms WAN RTT to one central Singapore Redis for exact counts at < 5 ms p99.|||Nội vùng: dùng Quota Leasing với chunk lớn (chunk = 50) cho tải lệch vì node vắng tự trả token thừa trong 0 RTT; Đa vùng: định tuyến đồng bộ mọi request US và EU qua 180 ms RTT WAN về một Redis trung tâm ở Singapore để đếm chuẩn tuyệt đối với p99 < 5 ms.",
              "Single-region: run Central Sync on every request for a 50,000 QPS hot key because Redis Cluster automatically splits that single key across all 16,384 hash slots; Multi-region: keep hard-splitting 'LIMIT / 3' per region and sync global totals with 'HINCRBY' whenever WAN messages arrive.|||Nội vùng: chạy Central Sync cho từng request trên một khoá nóng 50.000 QPS vì Redis Cluster tự chia khoá đó ra đủ 16.384 hash slot; Đa vùng: giữ chia cứng 'LIMIT / 3' từng vùng và đồng bộ tổng đếm bằng 'HINCRBY' mỗi khi gói tin WAN tới."
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "A is right on both single-region and multi-region trade-offs. (1) Within a region, Local+Sync cuts Redis calls 75-95% by keeping fast RAM counters and periodically flushing ONLY dirty keys (delta > 0) with atomic 'INCRBY' (using 'SET' overwrites concurrent deltas from other nodes, and flushing cold keys backfires: 500 keys * 20 nodes * 20 flushes/s at 50 ms = 200,000 cmds/s, worse than 100k QPS!). Trade-off: bounded overshoot '~lambda * delta_t' (+12% at 50 ms, +50% at 200 ms). Quota Leasing enforces 0% overshoot (never exceeds LIMIT), ideal for strict quotas, at the cost of stranded tokens on idle nodes under skewed traffic (-27% = 27 stranded, 11 calls at chunk=10; in Lab 5 stress testing with chunk=2, stranding dropped to 3 while Redis calls rose from 11 to 51). (2) Across 3 regions (SG/US/EU), synchronous cross-region Redis adds ~180 ms WAN RTT to every request, hard splitting 'LIMIT/3' blocks 66.7% (40/60) of single-region SG traffic, and uncoordinated regions leak up to 3x. G-Counter CRDT stores one Hash field per region ('{SG, US, EU}'), increments only its own field locally, and merges peers via Lua 'max(current, incoming)': in Lesson 5.3 Demo 2 across 3 real Redis 8.2.2 servers (SYNC=60 ms, WAN_oneway=90 ms, 12 WAN rounds), it gave 0 false blocks in SG (60/60), avoided 180 ms WAN RTT, bounded 3-region overshoot to +12 (+20.0%, 72/120), converged identically ('{\"SG\":\"24\",\"US\":\"24\",\"EU\":\"24\"}'), and stayed idempotent/order-independent ('US=25 -> 25', stale 'US=10 -> 25', duplicate 'US=25 -> 25'). Because a pure G-Counter only grows, production aligns keys by absolute 'floor(now/windowMs)' + TTL rather than per-region PEXPIRE. The most tempting wrong option is B: 'SET' loses other nodes' counts, and shrinking 'SYNC_MS' from 60 ms to 5 ms while 'WAN_oneway = 90 ms' multiplies cross-region broadcast traffic (~12x more frequent syncs) without eliminating overshoot because one-way fiber latency dominates '~lambda_global * (T_sync + WAN_oneway)' (in Lab 5 stress testing, raising 'WAN_oneway' from 90 ms to 150 ms widened CRDT overshoot from +18 to +33 even at the same 60 ms sync interval). Source measurements: Lesson 5.3 Demos 1-2 & Lab 5 Gate 3 / stress test (chay/sysd-5-3-phan-tan/01-uoc-luong-va-dong-bo-cuc-bo.txt, 02-da-vung-va-vuot-nguong.txt, chay/sysd-5-5-lab/02-loi-giai-tham-khao.txt, 02b-kich-ban-stress.txt).|||A đúng ở cả đánh đổi nội vùng lẫn đa vùng. (1) Trong nội vùng, Local+Sync giảm 75-95% lệnh Redis bằng cách đếm ngay trên RAM và định kỳ chỉ flush khoá bẩn (delta > 0) bằng 'INCRBY' nguyên tử (dùng 'SET' sẽ ghi đè mất delta của node khác, còn flush cả khoá nguội làm phản tác dụng: 500 khoá × 20 node × 20 lần/s ở chu kỳ 50 ms = 200.000 lệnh/s, tệ hơn cả 100k QPS!). Đánh đổi là vượt ngưỡng có chặn '~lambda * delta_t' (+12% ở 50 ms, +50% ở 200 ms). Quota Leasing đảm bảo 0% vượt (không bao giờ lố LIMIT), hợp cho hạn mức cứng, đổi lại dính token kẹt (stranded) ở node vắng khi tải lệch (-27% = kẹt 27, 11 lệnh ở chunk=10; ở stress test Lab 5 với chunk=2, kẹt giảm còn 3 nhưng lệnh Redis tăng từ 11 lên 51). (2) Qua 3 vùng (SG/US/EU), gọi đồng bộ xuyên vùng cộng thẳng ~180 ms RTT WAN vào mọi request, chia cứng 'LIMIT/3' chặn oan 66,7% (40/60) người dùng riêng SG, còn chạy độc lập lọt tới 3x. G-Counter CRDT lưu 1 trường Hash cho mỗi vùng ('{SG, US, EU}'), mỗi vùng chỉ tăng cột của mình cục bộ rồi hợp nhất bản tin vùng bạn bằng 'max(current, incoming)' trong Lua: ở Demo 2 Bài 5.3 chạy trên 3 máy chủ Redis 8.2.2 thật (SYNC=60 ms, WAN_oneway=90 ms, 12 vòng WAN), nó đạt 0 chặn oan ở SG (60/60), né 180 ms RTT WAN, ghìm vượt ngưỡng 3 vùng ở +12 (+20,0%, 72/120), hội tụ giống hệt ('{\"SG\":\"24\",\"US\":\"24\",\"EU\":\"24\"}'), và miễn nhiễm gói tin ngược thứ tự/trùng lặp ('US=25 -> 25', gói cũ 'US=10 -> 25', lặp 'US=25 -> 25'). Vì G-Counter thuần chỉ tăng, production căn cửa sổ theo khoá tuyệt đối 'floor(now/windowMs)' + TTL thay vì PEXPIRE riêng từng vùng. Phương án dễ chọn nhầm nhất là B: 'SET' làm mất đếm của node khác, và ép 'SYNC_MS' từ 60 ms xuống 5 ms khi 'WAN_oneway = 90 ms' chỉ làm nhân tần suất phát tin xuyên vùng (gấp ~12 lần) mà KHÔNG xoá được vượt ngưỡng vì độ trễ cáp quang một chiều thống trị '~lambda_global * (T_sync + WAN_oneway)' (trong stress test Lab 5, tăng 'WAN_oneway' từ 90 ms lên 150 ms đẩy vượt ngưỡng CRDT từ +18 lên +33 dù giữ nguyên chu kỳ sync 60 ms). Nguồn số liệu: Bài 5.3 Demo 1-2 & Lab 5 Cửa 3 / stress test (chay/sysd-5-3-phan-tan/01-uoc-luong-va-dong-bo-cuc-bo.txt, 02-da-vung-va-vuot-nguong.txt, chay/sysd-5-5-lab/02-loi-giai-tham-khao.txt, 02b-kich-ban-stress.txt)."
          },
          {
            "question": "During a firewall drop / frozen host incident, your rate-limiter Redis stops replying without sending TCP RST (silent TCP blackhole). With Naive Fail-Open (200 ms timeout, no circuit breaker), 15 requests stall for 3,036.5 ms (p50 = 202.24 ms); at 1,000 QPS with long default timeouts, Little's Law (L = lambda * W) piles up thousands of pending requests and hangs Express. Meanwhile, teammates suggest: (1) fail-closed 503 on ALL endpoints including public GET /labs; (2) fail-open unthrottled on POST /ai/chat and POST /otp/verify; (3) fall back to an unbounded JavaScript 'new Map()' in Node.js while Redis is down. Which resilience design fixes ALL three?|||Trong một sự cố rớt gói firewall / treo host, Redis của rate limiter ngừng phản hồi mà không trả TCP RST (TCP blackhole im lặng). Với Naive Fail-Open (timeout 200 ms, không cầu dao), 15 request treo mất 3.036,5 ms (p50 = 202,24 ms); ở 1.000 QPS với timeout dài, Định luật Little (L = lambda * W) dồn hàng nghìn request chờ và làm treo cả Express. Trong khi đó, đồng đội đề xuất: (1) fail-closed 503 trên MỌI endpoint kể cả GET /labs công khai; (2) fail-open thả tự do cho POST /ai/chat và POST /otp/verify; (3) dự phòng bằng một 'new Map()' JavaScript không giới hạn trong Node.js lúc Redis chết. Thiết kế chịu lỗi nào sửa đúng CẢ ba?",
            "options": [
              "Keep 'ioredis' 'enableOfflineQueue: true' and 'maxRetriesPerRequest: null' so commands queue safely in Node.js RAM until Redis returns; enforce fail-closed 503 across all endpoints including GET /labs; and store fallback counts in an unbounded 'new Map()' since outages are short.|||Giữ 'enableOfflineQueue: true' và 'maxRetriesPerRequest: null' của 'ioredis' để lệnh xếp hàng an toàn trong RAM Node.js tới khi Redis sống lại; áp fail-closed 503 mọi endpoint kể cả GET /labs; và lưu bộ đếm dự phòng trong 'new Map()' không giới hạn vì sự cố thường ngắn.",
              "Set 'commandTimeout: 2000' without a Circuit Breaker so transient network blips never trip fallback; fail-open completely unthrottled on GET /labs, POST /ai/chat, and POST /otp/verify so zero users see 503; and persist fallback counters directly to PostgreSQL on every request.|||Đặt 'commandTimeout: 2000' không cần Cầu dao để nhiễu mạng thoáng qua không bật dự phòng; fail-open thả tự do cho cả GET /labs, POST /ai/chat lẫn POST /otp/verify để không ai thấy 503; và ghi bộ đếm dự phòng thẳng xuống PostgreSQL ở mỗi request.",
              "Set short 'commandTimeout' (20-50 ms), 'enableOfflineQueue: false', 'maxRetriesPerRequest: 0/1' + 3-state Circuit Breaker (32.0x faster on blackhole: 94.8 ms) + 3 tiers (T1 read Fail-Open LRU; T2 AI/login strict local cap; T3 OTP Fail-Closed 503) + Bounded LRU against 'Exited 137' OOM.|||Đặt 'commandTimeout' ngắn (20-50 ms), 'enableOfflineQueue: false', 'maxRetriesPerRequest: 0/1' + Cầu dao 3 trạng thái (nhanh 32,0x trên blackhole: 94,8 ms) + 3 hạng (T1 đọc Fail-Open LRU; T2 AI/login trần cục bộ siết chặt; T3 OTP Fail-Closed 503) + Bounded LRU chống OOM 'Exited 137'.",
              "Use a 3-state Circuit Breaker with 30 ms timeout, set Tier 1 public reads to Fail-Closed 503 (preventing scraping during Redis outages) and Tier 3 OTP/payments to Fail-Open (protecting user checkout flow), and sweep the unbounded fallback 'Map' once per hour via a scheduled cron job.|||Dùng Cầu dao 3 trạng thái với timeout 30 ms, đặt Hạng 1 đọc công khai là Fail-Closed 503 (chống cào dữ liệu lúc sự cố Redis) còn Hạng 3 OTP/thanh toán là Fail-Open (giữ luồng thanh toán), và dọn 'Map' dự phòng không giới hạn mỗi giờ một lần bằng cron định kỳ."
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "C is right on every resilience layer. (1) A silent TCP blackhole is far deadlier than instant 'ECONNREFUSED': without a short 'commandTimeout' (20-50 ms), 'enableOfflineQueue: false' (default is true, which buffers commands in RAM while disconnected!), and 'maxRetriesPerRequest: 0/1', every request blocks waiting for Redis and Little's Law (L = lambda * W) saturates sockets/memory. Adding a 3-state Circuit Breaker (CLOSED -> OPEN after N failures -> HALF-OPEN probe -> CLOSED on recovery, similar in pattern to cuongthai.com's AI gateway breaker) cut blackhole latency by 32.0x in Lesson 5.3 Demo 3 (15 req: 3,036.5 ms -> 94.8 ms; p50 dropped from 202.24 ms to 0.00 ms) and 36.1x in Lab 5 Gate 3 (12 req: 2,210.7 ms -> 61.2 ms). (2) Never apply one blanket policy to all endpoints: Tier 1 public reads (GET /labs) should Fail-Open with a local LRU limiter — failing closed on public reads burns your 99.9% SLO error budget (43.2 min/mo) on every Redis Sentinel failover! Tier 2 expensive AI calls (POST /ai/chat) and login (POST /auth/login) use a strict degraded local cap per IP+account (1x200 / 7x429 in Demo 3) so an outage neither melts your LLM bill nor locks out every legitimate user. Tier 3 security/money endpoints (POST /otp/verify, payments) MUST Fail-Closed (503) so attackers cannot brute-force OTPs by knocking down Redis, then auto-recover via HALF-OPEN -> CLOSED when Redis returns. (3) If an attacker floods 10,000+ spoofed IPs while Redis is down, an unbounded JS 'new Map()' balloons RAM until the OS kills the container with 'Exited 137' (OOMKilled — especially on a 6 GB VPS like cuongthai.com). Capping the fallback store with a Bounded LRU ('MAX_LOCAL_KEYS = 1000' -> Map.size stayed exactly 1,000 under 10,000 spoofed IPs) neutralizes this attack. The most tempting wrong option is D: it flips Tier 1 and Tier 3 backward (allowing OTP brute-forcing while breaking public availability!) and an hourly cron cannot stop an unbounded Map from OOM-ing in seconds. Source measurements: Lesson 5.3 Demo 3 & Lab 5 Gate 3 (chay/sysd-5-3-phan-tan/03-redis-chet-fail-open-closed-cb.txt, chay/sysd-5-5-lab/02-loi-giai-tham-khao.txt).|||C đúng ở mọi lớp chịu lỗi. (1) TCP blackhole im lặng nguy hiểm hơn nhiều so với 'ECONNREFUSED' tức thì: nếu thiếu 'commandTimeout' ngắn (20-50 ms), 'enableOfflineQueue: false' (mặc định là true, nhét lệnh chờ vào RAM khi mất kết nối!) và 'maxRetriesPerRequest: 0/1', mọi request sẽ nằm chờ Redis và Định luật Little (L = lambda * W) làm cạn kết nối/RAM. Ghép Cầu dao 3 trạng thái (CLOSED -> OPEN sau N lỗi -> HALF-OPEN dò -> CLOSED khi sống lại, cùng nguyên lý cầu dao cổng AI của cuongthai.com) đã cắt thời gian xử lý trên TCP blackhole nhanh hơn 32,0x ở Demo 3 Bài 5.3 (15 req: 3.036,5 ms -> 94,8 ms; p50 tụt từ 202,24 ms xuống 0,00 ms) và 36,1x ở Lab 5 Cửa 3 (12 req: 2.210,7 ms -> 61,2 ms). (2) Không dùng một chính sách cho mọi endpoint: Hạng 1 đọc công khai (GET /labs) chọn Fail-Open kèm LRU cục bộ — fail-closed ở đây sẽ đốt sạch ngân sách lỗi SLO 99,9% (43,2 phút/tháng) mỗi khi Redis Sentinel failover! Hạng 2 endpoint tốn tiền AI (POST /ai/chat) và đăng nhập (POST /auth/login) siết trần cục bộ theo IP+tài khoản (1x200 / 7x429 ở Demo 3) để vừa không cháy ngân sách LLM vừa không khoá sạch người dùng thật. Hạng 3 bảo mật/tiền (POST /otp/verify, thanh toán) BẮT BUỘC Fail-Closed (503) để kẻ xấu không thể đánh sập Redis rồi dò vét OTP, và tự hồi qua HALF-OPEN -> CLOSED khi Redis lên lại. (3) Khi kẻ xấu bơm 10.000+ IP giả lúc Redis chết, 'new Map()' không trần sẽ phình RAM cho tới khi hệ điều hành giết container 'Exited 137' (OOMKilled — đặc biệt trên VPS 6 GB như cuongthai.com). Bounded LRU ('MAX_LOCAL_KEYS = 1000' -> Map.size giữ chặt 1.000 dù bơm 10.000 IP giả) chặn đứng đòn này. Phương án dễ chọn nhầm nhất là D: đảo ngược Hạng 1 và Hạng 3 (để hở dò OTP trong khi đánh sập trang đọc công khai!) và cron dọn mỗi giờ không thể cứu Map không trần bị OOM trong vài giây. Nguồn số liệu: Bài 5.3 Demo 3 & Lab 5 Cửa 3 (chay/sysd-5-3-phan-tan/03-redis-chet-fail-open-closed-cb.txt, chay/sysd-5-5-lab/02-loi-giai-tham-khao.txt)."
          },
          {
            "question": "On a 4 vCPU VPS architecture like cuongthai.com ('Cloudflare Edge 172.70.10.5 -> nginx 172.18.0.2 -> Express + Redis'), a 20,000 QPS junk flood + 500 QPS legit traffic hits the site (modelled VPS CPU: App = 32.39 cores / 810% vs nginx = 2.39 cores vs Edge = 0.79 cores / 4.8 Mbps / 500 Redis ops/s; at 80,000 QPS even nginx hits 7.19 cores overload!). Meanwhile, testing the 2-hop proxy chain (LIMIT = 3) shows: 'trust proxy = false' sees 172.18.0.2 (User B false 429); 'trust proxy = 1' sees 172.70.10.5 (User B false 429); 'trust proxy = true' leaks 6/6 spoofed XFF; 'trust proxy = 2' with open VPS port 443 leaks 6/6 direct-to-nginx bypass. Which placement + proxy + DDoS defense fixes ALL of these?|||Trên kiến trúc VPS 4 vCPU giống cuongthai.com ('Cloudflare Edge 172.70.10.5 -> nginx 172.18.0.2 -> Express + Redis'), một cơn bão 20.000 QPS rác + 500 QPS hợp lệ ập tới (mô hình CPU VPS: chặn ở App tốn 32,39 core / 810% vs nginx 2,39 core vs Edge 0,79 core / 4,8 Mbps / 500 Redis ops/s; ở 80.000 QPS cả nginx cũng quá tải 7,19 core!). Đồng thời thử nghiệm chuỗi 2 proxy (LIMIT = 3) cho thấy: 'trust proxy = false' thấy 172.18.0.2 (User B 429 oan); 'trust proxy = 1' thấy 172.70.10.5 (User B 429 oan); 'trust proxy = true' lọt 6/6 giả XFF; 'trust proxy = 2' hở cổng 443 VPS lọt 6/6 gọi thẳng nginx. Cấu hình phân tầng + proxy + chống DDoS nào sửa sạch TẤT CẢ?",
            "options": [
              "Set Express 'app.set(\"trust proxy\", 1)' since nginx is the only proxy directly connected to Express; exempt requests carrying an 'x-api-key' header at Cloudflare Edge so Pro callers skip Edge caps; and rely on nginx 'limit_conn' alone to stop HTTP/2 Rapid Reset (CVE-2023-44487).|||Đặt Express 'app.set(\"trust proxy\", 1)' vì nginx là proxy duy nhất nối trực tiếp vào Express; miễn trừ ở Cloudflare Edge mọi request có header 'x-api-key' để khách Pro không dính trần Edge; và chỉ dùng 'limit_conn' của nginx để chặn HTTP/2 Rapid Reset (CVE-2023-44487).",
              "Split 3 layers: Edge stops floods/bots (no unverified 'x-api-key' bypass) + absorbs HTTP/2 Rapid Reset with patched server/stream caps; nginx enforces 413/Slowloris 'limit_conn' + 'set_real_ip_from <CF CIDR>'/'CF-Connecting-IP' + origin lockdown (403); Express parses Trusted CIDR & runs Free/Pro GCRA.|||Chia 3 tầng: Biên chặn bão/bot (không miễn 'x-api-key' chưa xác thực) + hấp thụ HTTP/2 Rapid Reset kèm bản vá/trần stream; nginx chặn 413/Slowloris 'limit_conn' + 'set_real_ip_from <CF CIDR>'/'CF-Connecting-IP' + khoá origin (403); Express bóc Trusted CIDR & chạy GCRA gói Free/Pro.",
              "Set Express 'app.set(\"trust proxy\", 2)' while leaving VPS port 443 open to the public Internet so webhooks and health checks reach nginx directly; move all Free vs Pro AI token quota checks into Cloudflare Edge rules so Express and Redis never perform application rate limiting.|||Đặt Express 'app.set(\"trust proxy\", 2)' đồng thời để mở cổng 443 VPS công khai cho webhook và health-check gọi thẳng nginx; đẩy toàn bộ kiểm tra hạn mức gói AI Free vs Pro lên luật Cloudflare Edge để Express và Redis không cần chạy rate limit nữa.",
              "Absorb the entire 20,000-80,000 QPS junk flood inside Express + Redis Lua so every rejected request writes detailed user-level audit logs, set 'app.set(\"trust proxy\", true)' to trust the leftmost 'X-Forwarded-For' IP, and tune nginx 'limit_conn' to handle all L7 protocol floods.|||Hấp thụ toàn bộ bão rác 20.000-80.000 QPS ngay trong Express + Redis Lua để mọi request bị chặn đều ghi log kiểm toán theo user, đặt 'app.set(\"trust proxy\", true)' để tin IP bên trái của 'X-Forwarded-For', và chỉnh 'limit_conn' nginx để chặn mọi bão giao thức L7."
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "B is right on all three fronts (placement, proxy security, and DDoS boundary). (1) Each layer has a clear job: Cloudflare Edge absorbs volumetric floods, bad bots, and coarse anonymous IP limits before packets ever hit your VPS NIC (keeping VPS at 0.79 cores / 4.8 Mbps vs 32.39 cores crash at App; in Demo 1 & Lab 5 Gate 4, Edge + Gateway filtered 16/31 = 51.6% of junk/413 traffic before touching Node.js/Redis!). Crucially, NEVER skip Edge limits just because a request includes an unverified 'x-api-key' header — any bot can attach 'x-api-key: fake' to blow past Edge straight into Express! Nginx enforces 'client_max_body_size' (413 on oversized 8 KB+ payloads) and 'limit_conn' + header/body timeouts against Slowloris, while Express + Redis Lua owns business-context limits (Free vs Pro Cost-Weighted GCRA) where JWT/DB plan lookup lives. (2) On a 2-hop chain ('Cloudflare -> nginx -> Express'), 'trust proxy = false' sees nginx (172.18.0.2) and 'trust proxy = 1' sees Cloudflare's PoP IP (172.70.10.5) — both collapse all users into one bucket and falsely 429 User B! 'trust proxy = true' blindly trusts attacker-forged leftmost XFF headers (6/6 bypass), and 'trust proxy = 2' without origin lockdown lets an attacker hit nginx directly and forge 2 hops (6/6 bypass!). The production fix pairs nginx 'set_real_ip_from <CF CIDR>' + 'real_ip_header CF-Connecting-IP' + strict origin lockdown (VPS firewall / Cloudflare Tunnel / Authenticated Origin Pulls mTLS -> 6x403 on bypass) with Express Trusted-CIDR right-to-left parsing (correctly extracting 198.51.100.200 even when an attacker prepends '192.0.2.6, 192.0.2.16'). (3) Remember the DDoS boundary: Slowloris ties up many slow connections (stopped by 'limit_conn' + timeouts), whereas HTTP/2 Rapid Reset (CVE-2023-44487, disclosed by Cloudflare Oct 10, 2023, peaking >201M req/s) opens and resets millions of streams on FEW TCP connections — so 'limit_conn' CANNOT stop it; you need Edge absorption + patched nginx + per-connection stream/request limits. The most tempting wrong option is A: 'trust proxy = 1' breaks on a 2-hop stack (seeing Cloudflare's IP!), blindly trusting 'x-api-key' at Edge is a trivial bypass, and 'limit_conn' fails against Rapid Reset. Source measurements: Lesson 5.4 Demos 1-2 & Lab 5 Gate 4 (chay/sysd-5-4-dat-dau/01-uoc-luong-va-phan-tang-chan.txt, 02-chuoi-proxy-ip-that-va-bypass.txt, chay/sysd-5-5-lab/02-loi-giai-tham-khao.txt).|||B đúng trên cả ba mặt trận (phân tầng chặn, an ninh proxy và ranh giới DDoS). (1) Mỗi tầng giữ đúng vai trò: Biên Cloudflare hấp thụ bão dung lượng, bot xấu và trần IP vô danh trước khi gói tin chạm card mạng VPS (giữ VPS ở 0,79 core / 4,8 Mbps so với sập 32,39 core ở App; trong Demo 1 & Lab 5 Cửa 4, Edge + Gateway lọc 16/31 = 51,6% rác/413 trước khi chạm Node.js/Redis!). Đặc biệt, TUYỆT ĐỐI KHÔNG miễn trừ ở Biên chỉ vì thấy header 'x-api-key' chưa xác thực — bất kỳ bot nào cũng gắn 'x-api-key: fake' để xuyên thẳng Biên vào Express! Nginx chặn thân quá khổ 'client_max_body_size' (413 với payload 8 KB+) và 'limit_conn' + timeout chống Slowloris, còn Express + Redis Lua cầm luật nghiệp vụ (Cost-Weighted GCRA gói Free vs Pro) nơi có ngữ cảnh JWT/gói cước. (2) Trên chuỗi 2 chặng ('Cloudflare -> nginx -> Express'), 'trust proxy = false' thấy IP nginx (172.18.0.2) còn 'trust proxy = 1' thấy IP PoP Cloudflare (172.70.10.5) — cả hai gom mọi khách vào 1 xô làm User B chết 429 oan! 'trust proxy = true' tin mù IP bên trái kẻ xấu tự nhồi vào XFF (lọt 6/6), còn 'trust proxy = 2' mà mở hở VPS cho kẻ xấu gọi thẳng nginx và nhồi 2 IP giả (lọt 6/6!). Cách chuẩn phải ghép 'set_real_ip_from <CF CIDR>' + 'real_ip_header CF-Connecting-IP' + khoá origin (tường lửa VPS / Cloudflare Tunnel / mTLS -> chặn 6x403 khi bypass) với bóc Trusted-CIDR phải-sang-trái ở Express (vẫn bóc chuẩn 198.51.100.200 dù kẻ xấu nhồi trước '192.0.2.6, 192.0.2.16'). (3) Ranh giới DDoS: Slowloris mở nhiều kết nối chậm (chặn bằng 'limit_conn' + timeout), còn HTTP/2 Rapid Reset (CVE-2023-44487, Cloudflare công bố 10/10/2023, đỉnh >201 triệu req/s) gửi lặp 'HEADERS -> RST_STREAM' trên RẤT ÍT kết nối TCP — nên 'limit_conn' KHÔNG chặn nổi; phải nhờ lớp Biên hấp thụ + bản nginx đã vá + giới hạn stream/request mỗi kết nối. Phương án dễ chọn nhầm nhất là A: 'trust proxy = 1' gãy ngay trên chuỗi 2 proxy (thấy IP Cloudflare!), miễn trừ 'x-api-key' chưa xác thực ở Biên là lỗ hổng bỏ qua đơn giản, và 'limit_conn' bó tay trước Rapid Reset. Nguồn số liệu: Bài 5.4 Demo 1-2 & Lab 5 Cửa 4 (chay/sysd-5-4-dat-dau/01-uoc-luong-va-phan-tang-chan.txt, 02-chuoi-proxy-ip-that-va-bypass.txt, chay/sysd-5-5-lab/02-loi-giai-tham-khao.txt)."
          },
          {
            "question": "Even after extracting the TRUE client IP, PulseAPI (Lab 5) hits three production pitfalls: (1) 30 university students and 1 scraper share one campus Wi-Fi NAT IPv4 ('203.0.113.88'), and an IP-only limit (10/IP) falsely blocks 30/30 (100.0%) students; (2) an attacker rotates 20 IPv6 addresses inside one LAN '/64' ('2001:0db8:cafe:1234::1..20') and bypasses a '/128' limit 20/20 (LIMIT = 5), while residential ISPs delegate '/56' blocks (16-256 '/64's); (3) the team wants to deploy strict new rules straight onto the shared 'allkeys-lru' cache Redis without a dry-run and apply identical IP limits to payment webhooks. Which rollout plan fixes ALL three?|||Ngay cả khi đã bóc ĐÚNG IP thật của client, PulseAPI (Lab 5) vẫn vấp ba bẫy vận hành: (1) 30 sinh viên và 1 bot cào dữ liệu dùng chung một IPv4 NAT Wi-Fi giảng đường ('203.0.113.88'), nên luật chặn thuần theo IP (10/IP) chặn oan 30/30 (100,0%) sinh viên; (2) kẻ tấn công xoay 20 địa chỉ IPv6 trong cùng một mạng LAN '/64' ('2001:0db8:cafe:1234::1..20') vượt sạch luật '/128' tới 20/20 (LIMIT = 5), trong khi nhà mạng gia đình còn cấp khối '/56' (16-256 mạng '/64'); (3) đội định đẩy luật mới chặt hơn thẳng vào cụm Redis cache 'allkeys-lru' dùng chung mà không chạy thử bóng, đồng thời áp chung trần IP cho webhook thanh toán. Kế hoạch triển khai nào sửa đúng CẢ ba?",
            "options": [
              "(1) Lower the IPv4 limit from 10/IP to 3/IP so the scraper stops earlier; (2) keep keying IPv6 by full '/128' and drop all IPv6 traffic at Cloudflare if abuse continues; (3) share the 'allkeys-lru' cache Redis with 'noeviction' turned on and enable strict 429 enforcement immediately to save rollout time.|||(1) Hạ trần IPv4 từ 10/IP xuống 3/IP để ghìm bot cào sớm hơn; (2) giữ đặt khoá IPv6 theo đủ '/128' và chặn hẳn toàn bộ IPv6 tại Cloudflare nếu vẫn bị lạm dụng; (3) dùng chung Redis cache 'allkeys-lru' kèm bật 'noeviction' và bật chặn 429 thật ngay lập tức để tiết kiệm thời gian.",
              "(1) Drop IP rate limiting everywhere and key strictly by 'userId' across all layers including unauthenticated Edge endpoints; (2) normalize IPv6 globally to '/32' so entire mobile carriers share one bucket; (3) run Shadow mode for 1 hour on the shared 'allkeys-lru' Redis and throttle payment webhooks at 1 req/s.|||(1) Bỏ hẳn giới hạn theo IP và chỉ đặt khoá theo 'userId' ở mọi tầng kể cả endpoint vô danh tại Biên; (2) chuẩn hoá IPv6 toàn cầu về '/32' để cả một nhà mạng di động dùng chung một xô; (3) chạy Shadow mode 1 giờ trên Redis 'allkeys-lru' dùng chung và siết webhook thanh toán ở 1 req/s.",
              "(1) Use multi-dimensional keys (loose Edge IP ceiling + App 'userId') to fix NAT; (2) normalize IPv6 to '/64' only (no '/56' coarse bucket needed since ISPs assign only one '/64' per home); (3) isolate rate-limit Redis with 'noeviction' so full RAM throws write errors instead of evicting keys, and throttle webhooks by IP.|||(1) Dùng khoá đa chiều (trần IP thoáng ở Biên + 'userId' ở App) để sửa NAT; (2) chỉ chuẩn hoá IPv6 về '/64' (không cần xô thô '/56' vì nhà mạng chỉ cấp một '/64' mỗi nhà); (3) tách Redis rate limit đặt 'noeviction' để đầy RAM thì báo lỗi ghi thay vì đẩy khoá, và giới hạn webhook theo IP.",
              "(1) Use multi-dimensional keys (Edge 100/IP + App 'userId' 5 -> 0.0% student false-429, scraper 10/5); (2) normalize IPv6 to '/64' (5/15) plus coarser '/56' or '/48' for Prefix Delegation; (3) launch in Shadow mode first, isolate Redis with 'volatile-ttl' + RAM alerts, and allowlist verified webhooks/health-checks.|||(1) Dùng khoá đa chiều (Biên 100/IP + App 'userId' 5 -> 0,0% sinh viên 429 oan, bot cào 10/5); (2) chuẩn hoá IPv6 về '/64' (5/15) cộng xô thô '/56' hoặc '/48' chống Prefix Delegation; (3) chạy Shadow mode trước, tách cụm Redis dùng 'volatile-ttl' + cảnh báo RAM, và tách allowlist cho webhook/health-check."
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "D is right on all three operational practices. (1) Behind campus Wi-Fi NAT or mobile 4G/5G CGNAT, hundreds of real users share one IPv4 address. An IP-only limit (10/IP) caused 100.0% false-429s (25/25 in Lesson 5.4 Demo 3; 30/30 in Lab 5 Gate 4) as soon as one scraper drained the bucket. Switching to multi-dimensional keys — a loose Edge IP safety ceiling (e.g., 100/IP for volumetric floods) paired with an authenticated 'userId' limit (5/user) at the App layer — dropped student false-429s to 0.0% while still blocking the scraper (10 pass / 5 blocked). (2) In IPv6, every home/LAN router receives a '/64' subnet (2^64 addresses), so keying by '/128' lets a single device rotate addresses and bypass 20/20 (100% leak!). Normalizing to '/64' ('2001:0db8:cafe:1234::/64') restored exact enforcement (5 pass / 15 blocked). Moreover, residential ISPs commonly hand out '/56' or '/60' blocks via Prefix Delegation (16 to 256 separate '/64' subnets), so pairing '/64' with a coarser '/56' or '/48' bucket for anonymous traffic blocks prefix-hopping abuse without punishing whole carriers like '/32' would. (3) Production rollout discipline (Stripe 2017 + Lab 5): ALWAYS launch new rules in Shadow / Dry-Run mode first (log 'would_block' + 'blocked_by_layer' without exposing internal details to clients) to catch false-429 traps before enforcing; separate verified payment webhooks and health checks onto dedicated allowlisted quotas (otherwise throttling VNPay/MoMo/Stripe retries causes lost payment confirmations!); and isolate the rate-limiter Redis from the general 'allkeys-lru' cache. Why 'volatile-ttl' + 'used_memory/maxmemory' alerts instead of 'allkeys-lru' or 'noeviction'? 'allkeys-lru' evicts active abuse counters under cache pressure, while 'noeviction' throws write errors on every rate-limit check when memory hits maxmemory (triggering widespread fallback/503), whereas 'volatile-ttl' gracefully drops only the soonest-expiring keys while your memory alert wakes you up to scale. The most tempting wrong option is C: residential ISPs DO delegate '/56'-'/60' blocks (not just a single '/64'), 'noeviction' turns a memory spike into write failures across every user, and applying IP limits to payment webhooks risks dropping real money callbacks. Source measurements: Lesson 5.4 Demo 3 & Lab 5 Gate 4 (chay/sysd-5-4-dat-dau/03-nat-dung-chung-va-khoa-nhieu-chieu.txt, chay/sysd-5-5-lab/02-loi-giai-tham-khao.txt).|||D đúng ở cả ba chuẩn vận hành thực chiến. (1) Sau Wi-Fi NAT giảng đường hoặc CGNAT 4G/5G, hàng trăm người dùng thật dùng chung một IPv4. Luật thuần IP (10/IP) gây chặn oan 100,0% (25/25 ở Demo 3 Bài 5.4; 30/30 ở Lab 5 Cửa 4) ngay khi một bot cào rút cạn xô. Đổi sang khoá đa chiều — trần IP thoáng ở Biên (vd 100/IP chặn lũ) kết hợp hạn mức theo 'userId' đã xác thực (5/người) ở tầng App — đưa tỷ lệ sinh viên bị 429 oan về 0,0% mà vẫn ghìm bot cào (10 qua / 5 chặn). (2) Với IPv6, mỗi mạng LAN nhận nguyên dải '/64' (2^64 địa chỉ), nên đặt khoá theo '/128' để lọt 20/20 (vượt 100%!). Chuẩn hoá về '/64' ('2001:0db8:cafe:1234::/64') khôi phục chặn chuẩn (5 qua / 15 chặn). Hơn nữa, nhà mạng gia đình thường cấp '/56' hoặc '/60' qua Prefix Delegation (16 tới 256 dải '/64' riêng), nên ghép '/64' với xô thô '/56' hoặc '/48' cho khách ẩn danh vừa chặn nhảy tiền tố vừa không khoá oan cả nhà mạng như '/32'. (3) Kỷ luật lên production (Stripe 2017 + Lab 5): LUÔN bật luật mới ở chế độ Shadow / Dry-Run trước (ghi log 'would_block' + 'blocked_by_layer' không lộ cấu trúc nội bộ ra client) để bắt lỗi 429 oan trước khi chặn thật; tách riêng hạn mức/allowlist cho webhook thanh toán đã xác thực và health-check (kẻo trả 429 làm rớt xác nhận tiền của VNPay/MoMo/Stripe!); và tách cụm Redis rate limit khỏi cache 'allkeys-lru' dùng chung. Vì sao chọn 'volatile-ttl' + cảnh báo 'used_memory/maxmemory' thay vì 'allkeys-lru' hay 'noeviction'? 'allkeys-lru' đuổi nhầm bộ đếm kẻ spam khi cache đầy, còn 'noeviction' ném lỗi ghi cho mọi lượt kiểm tra khi chạm trần RAM (kéo sập hàng loạt sang fallback/503), trong khi 'volatile-ttl' chỉ dọn khoá sắp hết hạn trước trong lúc cảnh báo RAM gọi đội mở rộng kịp thời. Phương án dễ chọn nhầm nhất là C: nhà mạng gia đình CÓ cấp '/56'-'/60' (không chỉ một '/64'), 'noeviction' biến đầy RAM thành lỗi ghi toàn hệ thống, và chặn webhook thanh toán theo IP làm rớt callback giao dịch thật. Nguồn số liệu: Bài 5.4 Demo 3 & Lab 5 Cửa 4 (chay/sysd-5-4-dat-dau/03-nat-dung-chung-va-khoa-nhieu-chieu.txt, chay/sysd-5-5-lab/02-loi-giai-tham-khao.txt)."
          }
        ]
      },
    },
  ],
};
