/**
 * performance-load-testing — Chapter 1 — Measuring correctly / Chương 1 — Đo cho đúng
 * Soạn: Gemini Neon (agy gemini-4-neon-high) theo scratchpad agy-a-performance-load-testing/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật, URL GET 200, link bài có thật, chống trùng DA-CO.md)
 * · soát kiến thức Gemini Carbon (agy gemini-4-carbon-high). Ghép bằng ghep.mjs 2026-12-06T23:06. GIỮ slug + title chương (seeder neo bằng chúng).
 */
export default {
  title: "Chapter 1 — Measuring correctly|||Chương 1 — Đo cho đúng",
  description: "Chọn đúng con số trước khi đi tìm cách làm nó đẹp hơn.",
  lessons: [
    {
      title: "1.1 — Latency: p50, p95, p99 and why the average lies|||1.1 — Độ trễ: p50, p95, p99 và vì sao trung bình nói dối",
      slug: "perf-1-1-do-tre",
      type: "LESSON",
      isFreePreview: true,
      description: "Đo độ trễ đúng dưới tải: hiệu ứng khuếch đại đuôi phân phối, vì sao không được cộng hay lấy trung bình các phân vị, chênh lệch độ trễ phía client với phía server theo bậc tải và phép đo trước–sau thật bằng Node.js và ApacheBench.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 1 · Lesson 1.1 · Measuring correctly</span>
<h2>Latency under load: why the tail is real users, why percentiles cannot be averaged, and why client numbers disagree with server numbers</h2>
<p class="lead">You can run the cleanest load test in the world and still make the wrong engineering decision if you read the latency numbers wrong. This lesson builds on what you already know about averages and histograms, then goes straight into the three measurement traps that hit load testing: tail latency amplification across multi-call pages, broken percentile math when combining workers or time windows, and the growing gap between server-side timers and what the client actually waits for under load.</p>

<h3>1. Quick recap from Observability 4.2–4.3 and what changes under load</h3>
<div class="callout ok"><p>↪ Covered in <a href="/courses/observability-monitoring/learn?lessonSlug=obs-4-2-trung-binh-noi-doi">Observability 4.2 — The average is a lie</a> and <a href="/courses/observability-monitoring/learn?lessonSlug=obs-4-3-histogram">4.3 — Histogram: a percentile for 104 bytes</a>: arithmetic average dilutes slow requests inside a sea of fast ones, so dashboards track percentiles (<code>p50</code>, <code>p95</code>, <code>p99</code>) alongside error rate (so fast-failing 5xx responses do not make latency look healthier during an outage). Prometheus estimates those percentiles in constant memory using cumulative histogram buckets (<code>le</code>) instead of storing every raw request duration.</p></div>

<p>Observability taught you how to <em>collect</em> latency numbers while an application sits in normal traffic. In <strong>Performance &amp; Load Testing</strong>, you actively push traffic against your system, compare before-and-after code changes, and write reports that decide whether a release is ready for peak day. Under active load, three new problems appear immediately:</p>
<ul>
<li><strong>The tail multiplies across real user flows:</strong> a single API with 1% slow requests sounds harmless, until one web page fires 20 API calls and nearly 1 in 5 page loads gets stuck waiting on a slow call.</li>
<li><strong>Load tests produce multiple reports:</strong> multiple worker processes, multiple load-generator machines, multiple 1-minute windows, or multiple backend hops. Merging their percentiles the wrong way (averaging or adding them) silently fabricates comforting numbers.</li>
<li><strong>Server timers stop matching user wait time:</strong> at low load, your Express handler duration and your client&#39;s round-trip time are almost identical; as concurrency climbs, queues form <em>outside</em> your handler, so server dashboards stay green while users wait many times longer than the handler reports.</li>
</ul>

<p>Think of a crowded pho shop at noon. If 99 bowls come out in 3 minutes and 1 bowl takes 25 minutes, the average wait is still roughly 3.2 minutes. Now imagine a table of 6 friends eating together: nobody starts eating until the slowest bowl arrives. Even if each individual bowl only has a small chance of getting delayed, a full table hits that delay far more often — and if the kitchen only starts its stopwatch when the chef picks up the order slip, the kitchen never sees the 15-minute line standing outside the door.</p>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Tail amplification (fan-out &amp; user journeys)</div><div class="lz-nsub">One slow <code>p99</code> call among 20 parallel calls slows down the whole page for ~18% of visits — the tail is everyday reality, not a rare edge case.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Mergeable percentile math</div><div class="lz-nsub">Never average <code>p99</code> across instances or time windows, and never add <code>p99(A) + p99(B)</code>. Merge raw samples or histogram buckets first, then compute quantiles last.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Client-side vs server-side clocks</div><div class="lz-nsub">Compare what the load generator waits for (end-to-end) against what the handler logs (inside the app). The gap between them reveals hidden queues.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Before-and-after tail verification</div><div class="lz-nsub">Prove every fix by measuring the same load profile before and after, checking <code>p50</code>, <code>p95</code>, <code>p99</code>, throughput, and error rate together.</div></div></div>
</div>

<h3>2. The tail is not "just 1% of unlucky users": tail latency amplification (Demo 1A)</h3>
<p>When beginners hear "<code>p99</code> is 400 ms, while <code>p50</code> is 15 ms", the most common reaction is: <em>"Only 1% of requests are slow, so 99% of users are happy — good enough!"</em> That conclusion is only true if a user makes <strong>exactly one request</strong> and closes the app.</p>
<p>Real web apps never work that way. When a student opens the <strong>LabFlow</strong> booking dashboard (the SWP391 capstone project), the browser fetches the profile, room list, schedule slots, equipment status, announcements, and permissions — easily 10 to 20 HTTP calls. During a 10-step lab registration session, the student triggers another dozen backend calls sequentially. If a page waits for <code>k</code> independent backend calls in parallel, the page finishes only when the <strong>slowest</strong> call finishes.</p>
<p>Under the explicit assumption that each of the <code>k</code> calls independently has a 1% chance (<code>0.01</code>) of landing in the slow tail, the probability that <em>all</em> <code>k</code> calls stay fast is <code>(1 - 0.01)^k = 0.99^k</code>. Therefore, the probability that the user suffers <strong>at least one slow tail call</strong> is:</p>
<pre><code class="language-text">P(at least 1 slow call out of k) = 1 - (1 - p)^k

Assumption: k independent calls, each with tail probability p = 0.01 (p99)
  k =  1 call  -&gt; 1 - 0.99^1  =  1.00% of page loads hit the tail
  k =  5 calls -&gt; 1 - 0.99^5  =  4.90%
  k = 10 calls -&gt; 1 - 0.99^10 =  9.56% (almost 1 in 10 page loads!)
  k = 20 calls -&gt; 1 - 0.99^20 = 18.21% (almost 1 in 5 page loads!)
  k = 50 calls -&gt; 1 - 0.99^50 = 39.50% (nearly 2 in 5 page loads!)</code></pre>

<p>Let us verify that math with a real simulation in Node.js (50,000 simulated page loads, where each individual API call is fast 98% of the time at 8–22 ms, moderate 1% at 40–70 ms, and hits a slow tail 1% of the time at 350–650 ms). Save the script below as <code>chay/perf-1-1-do-tre/01-tail-amp-and-percentile-math.mjs</code> and run it:</p>
<pre><code class="language-javascript"><span class="tok-comment">// Part A of chay/perf-1-1-do-tre/01-tail-amp-and-percentile-math.mjs</span>
<span class="tok-comment">// Simulate 50,000 page loads fanning out k parallel API calls</span>
function sampleSingleCall(rng) {
  const u = rng();
  if (u &lt; 0.98) return 8 + rng() * 14;   <span class="tok-comment">// 98% fast: 8..22 ms</span>
  if (u &lt; 0.99) return 40 + rng() * 30;  <span class="tok-comment">//  1% medium: 40..70 ms</span>
  return 350 + rng() * 300;              <span class="tok-comment">//  1% slow tail: 350..650 ms</span>
}

const PAGES = 50_000;
for (const k of [1, 5, 10, 20, 50]) {
  const pageLatencies = new Float64Array(PAGES);
  let slowPages = 0;
  for (let i = 0; i &lt; PAGES; i++) {
    let slowest = 0;
    for (let j = 0; j &lt; k; j++) {
      const t = sampleSingleCall(rng);
      if (t &gt; slowest) slowest = t;
    }
    pageLatencies[i] = slowest;
    if (slowest &gt; 300) slowPages++;
  }
  const s = summarize(pageLatencies);
  <span class="tok-comment">// print theory %, actual &gt;300ms %, avg, p50, p90, p95, p99</span>
}</code></pre>
<p>Measured on the authoring machine (macOS arm64, Node v26.8.1, single deterministic run with fixed seed — your machine produces the same distribution):</p>
<div class="out">=== PHAN A: KHUECH DAI DO TRE DUOI (TAIL LATENCY AMPLIFICATION) ===
Moi API don le: 98% nhanh (8-22ms), 1% vua (40-70ms), 1% duoi cham (350-650ms)
Mo phong 50,000 luot mo trang (fan-out k API song song, trang xong khi API cham nhat xong):

k_calls | Theory &gt;=1 slow | Actual &gt;300ms |    avg |    p50 |    p90 |    p95 |    p99
--------+-----------------+---------------+--------+--------+--------+--------+-------
      1 |           1.00% |         1.03% |   20.4 |   15.1 |   20.9 |   21.6 |  361.2
      5 |           4.90% |         4.82% |   44.6 |   20.4 |   22.0 |   68.6 |  589.0
     10 |           9.56% |         9.61% |   70.3 |   21.3 |   68.7 |  497.8 |  622.2
     20 |          18.21% |        18.19% |  114.6 |   21.8 |  493.5 |  575.7 |  636.1
     50 |          39.50% |        39.93% |  225.7 |   59.2 |  587.1 |  619.9 |  644.2</div>

<p>Read the row for <code>k = 20</code> carefully. Each individual API call looked spotless at <code>p95 = 21.6 ms</code>. Yet once a page fires 20 such calls, <strong>18.19% of real page loads exceed 300 ms</strong> — matching the formula <code>18.21%</code> almost to the decimal! Even worse: the page&#39;s <code>p50</code> stays a soothing <code>21.8 ms</code>, while <strong><code>p90</code> has already jumped to 493.5 ms</strong>. What used to be an "edge case" at <code>p99</code> of a single service just became the <code>p90</code> experience of the user-facing page. This phenomenon is called <strong>tail latency amplification</strong>.</p>

<p>This is why large engineering teams obsess over <code>p99</code> rather than averages. In its public engineering post (March 2023, <em>How Discord Stores Trillions of Messages</em>), <strong>Discord</strong> documented migrating its message storage from 177 Cassandra nodes to 72 ScyllaDB nodes alongside Rust data services with request coalescing. The headline numbers Discord reported were <strong>p99</strong> improvements: historical message read <code>p99</code> dropped from <strong>40–125 ms to 15 ms</strong>, and write <code>p99</code> dropped from <strong>5–70 ms to 5 ms</strong>. For a chat app where one channel switch triggers multiple data fetches, cutting the tail is what makes the app feel snappy.</p>

<p><strong>How percentiles are computed (and why tools disagree slightly):</strong> In this lesson&#39;s Node.js demos, <code>summarize()</code> uses the <strong>nearest-rank</strong> definition — sorting all <code>n</code> samples and picking the exact sample at index <code>ceil((p / 100) * n) - 1</code>. By contrast, <strong>Grafana k6</strong> uses linear interpolation between neighboring ranks, <strong>Prometheus <code>histogram_quantile()</code></strong> interpolates linearly across cumulative <code>le</code> bucket boundaries, and <strong>ApacheBench (<code>ab</code>)</strong> rounds every reported percentile to whole integer milliseconds (so <code>11.6 ms</code> prints as <code>12 ms</code>). Small numeric gaps between tools on the same workload are therefore expected; always compare before-and-after numbers using the <em>same</em> tool and quantile method.</p>

<div class="note-ct"><p><strong>Real lesson from cuongthai.com:</strong> On cuongthai.com (Cloudflare → nginx → Docker Compose on one 6 GB VPS), Cloudflare cuts any HTTP request taking longer than roughly <strong>100–125 seconds</strong> with HTTP <code>524</code>. That meant long-running AI calls could never sit behind a normal synchronous request — they had to move to streaming or background execution. Even on streaming, a real measurement uncovered a "fake stream" gateway that delivered hundreds of chunks in the <em>same</em> millisecond: the protocol claimed streaming, yet the user stared at a frozen screen until the tail burst arrived all at once.</p></div>

<h3>3. Never add or average percentiles (Demo 1B)</h3>
<p>Once you start running real load tests, you quickly run into a reporting temptation. Suppose your backend has 3 instances behind a load balancer, or your test runs across 4 one-minute windows, or an endpoint runs two steps in sequence (Auth + PostgreSQL). Each piece prints its own <code>p99</code>. A natural instinct is to open a spreadsheet and either <strong>average those <code>p99</code>s</strong> or <strong>add them together</strong>. Both operations are mathematically invalid — and can hide an outage by more than 10×.</p>

<p>Let us prove all three mistakes with real numbers in Part B of the same script (<code>chay/perf-1-1-do-tre/01-tail-amp-and-percentile-math.mjs</code>):</p>
<pre><code class="language-javascript"><span class="tok-comment">// Part B1: 3 backend instances with uneven traffic and 1 congested instance</span>
const instA = Array.from({ length: 8000 }, () =&gt; 10 + rng() * 16);   <span class="tok-comment">// healthy</span>
const instB = Array.from({ length: 1500 }, () =&gt; 18 + rng() * 35);   <span class="tok-comment">// moderate</span>
const instC = Array.from({ length: 500 }, () =&gt; 400 + rng() * 800);  <span class="tok-comment">// congested</span>

const allInst = [...instA, ...instB, ...instC];
const sA = summarize(instA), sB = summarize(instB), sC = summarize(instC);
const sAll = summarize(allInst);

const meanOfP99 = (sA.p99 + sB.p99 + sC.p99) / 3;
const weightedMeanOfP99 =
  (sA.p99 * sA.n + sB.p99 * sB.n + sC.p99 * sC.n) / sAll.n;</code></pre>
<p>Measured on the authoring machine (macOS arm64, Node v26.8.1, single run):</p>
<div class="out">=== PHAN B1: KHONG DUOC LAY TRUNG BINH CAC PHAN VI (3 INSTANCE LECH TAI) ===
Instance A (n=8000, khoe):    p50=18.1ms | p95=25.2ms | p99=25.9ms
Instance B (n=1500, vua):     p50=36.0ms | p95=51.3ms | p99=52.7ms
Instance C (n= 500, nghen):   p50=828.4ms | p95=1154.5ms | p99=1189.5ms
-&gt; Trung binh cong 3 p99 (SAI):            422.7ms
-&gt; Trung binh co trong so 3 p99 (VAN SAI): 88.1ms
-&gt; p99 THAT khi gop 10,000 mau (DUNG):     1027.6ms
-&gt; p95 THAT khi gop 10,000 mau (DUNG):     53.0ms

=== PHAN B2: KHONG DUOC TRUNG BINH p99 QUA CAC CUA SO THOI GIAN ===
p99 tung phut: min1=26.9ms | min2=26.9ms | min3=26.8ms | min4(spike)=1081.2ms
-&gt; Trung binh 4 p99 (SAI, che mat spike):  290.5ms
-&gt; p99 THAT cua ca 4 phut (12,000 mau):    1030.8ms

=== PHAN B3: KHONG DUOC CONG PHAN VI p99(A) + p99(B) ===
Buoc A (Auth): p99=228.3ms | Buoc B doc lap (DB): p99=282.6ms
-&gt; Cong tay p99(A) + p99(B_doc_lap) (SAI):         510.9ms
-&gt; p99(A + B) THAT khi A, B doc lap:               308.2ms (nho hon tong)
Buoc B tuong quan (chung nut that): p99=276.6ms | Tong p99(A)+p99(B_corr)=504.9ms
-&gt; p99(A + B) THAT khi A, B cung dinh nut that:    520.7ms (tham chi vuot tong!)</div>

<p>Look closely at all three parts of that output:</p>
<ul>
<li><strong>Part B1 (3 instances):</strong> Instance C handles 500 requests (5% of all 10,000 requests), all slow between 400 and 1,200 ms. That means the slowest 1% of the entire fleet (100 requests) sits <em>entirely</em> inside Instance C, making the true fleet <code>p99 = 1,027.6 ms</code>. A plain average of the three <code>p99</code>s gives <code>422.7 ms</code> (off by 2.4×). Even worse, a traffic-weighted average gives <strong><code>88.1 ms</code> — off by 11.7×!</strong></li>
<li><strong>Part B2 (4 time windows):</strong> Minutes 1–3 are calm (~27 ms), and minute 4 has a 20% spike up to 1,100 ms. Averaging the four per-minute <code>p99</code>s reports <code>290.5 ms</code> — hiding a true 4-minute <code>p99</code> of <code>1,030.8 ms</code>.</li>
<li><strong>Part B3 (adding sequential steps):</strong> When Auth (<code>p99 = 228.3 ms</code>) and DB (<code>p99 = 282.6 ms</code>) fail independently, adding their <code>p99</code>s predicts <code>510.9 ms</code>, while the true <code>p99(A + B)</code> is only <code>308.2 ms</code> (rarely do both hit their worst 1% on the same request). Yet when both steps share a bottleneck (positive correlation), the true <code>p99(A + B)</code> hits <code>520.7 ms</code> — <em>exceeding</em> the sum <code>504.9 ms</code>! In short: <code>p99(A + B)</code> is neither equal to nor bounded by <code>p99(A) + p99(B)</code>. The sum <code>p99(A) + p99(B)</code> is only a rough approximation when the two steps are nearly perfectly positively correlated, and it is never a strict mathematical upper bound — so always measure the <code>p99</code> of the combined total directly on end-to-end requests.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap — Both plain and traffic-weighted averages of <code>p99</code>s are mathematically wrong (and in Demo 1B1 the weighted version is even further off).</strong> Developers frequently reject a simple mean of three instance <code>p99</code>s and "fix" it by weighting each instance by its request count. A weighted average simply pulls the number toward whichever instance handles the most traffic, so it can understate or overstate the truth depending on the traffic split — and in Demo 1B1, that "fix" dragged the reported number from <code>422.7 ms</code> all the way down to <code>88.1 ms</code> while real <code>p99</code> was <code>1,027.6 ms</code>! Why? Because a percentile is a <em>rank position</em> in a sorted list, not a linear sum. The only valid ways to combine latency across workers, instances, or windows are: (1) merge the raw sample arrays and sort once, (2) merge cumulative histogram buckets first and compute the quantile last (as in <a href="/courses/observability-monitoring/learn?lessonSlug=obs-4-3-histogram">Observability 4.3</a>), or (3) merge <strong>HDR Histograms</strong> (High Dynamic Range Histograms) across load generators.</p></div>

<h3>4. Client-side vs server-side latency — and how latency shifts across load steps (Demo 2)</h3>
<p>Here is one of the most common arguments between backend engineers and QA/frontend engineers during a load test: the backend engineer opens the Express logs or Grafana server dashboard and says, <em>"My API <code>p99</code> is 18 ms — nothing is slow on the backend!"</em> Meanwhile, the load generator (or real browser) shows <code>p99 = 128 ms</code> (or even seconds under real production queues). Who is right?</p>
<p><strong>Both clocks are telling the truth — they are just measuring completely different segments of the request&#39;s journey.</strong> Look at the full path of one HTTP request on cuongthai.com&#39;s real architecture:</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">1. Client &amp; Connection</span><span class="lz-v"><strong>Client clock starts here.</strong> DNS lookup, TCP 3-way handshake, TLS handshake (if no keep-alive socket is reused). <em>Server sees 0 ms of this.</em></span></div>
<div class="lz-layer"><span class="lz-k">2. Network &amp; Cloudflare</span><span class="lz-v">Packets travel across Wi-Fi/4G to Cloudflare Edge and then to the VPS origin. <em>Server sees 0 ms of this.</em></span></div>
<div class="lz-layer"><span class="lz-k">3. nginx &amp; OS Socket Queue</span><span class="lz-v">nginx proxies the request; if the backend is busy, the request waits in the kernel TCP accept queue or nginx upstream queue (see <a href="/courses/nginx/learn?lessonSlug=nginx-6-3-gia-cua-bat-tay">Nginx 6.3</a> and <a href="/courses/performance-load-testing/learn?lessonSlug=perf-10-4-mang-nginx">Lesson 10.4</a>). <em>Server handler sees 0 ms.</em></span></div>
<div class="lz-layer"><span class="lz-k">4. Event Loop / Thread Queue</span><span class="lz-v">Inside Node.js (single event loop) or Tomcat (worker thread pool), the request sits in line until a previous blocking task finishes. <em>Handler stopwatch has NOT started yet!</em></span></div>
<div class="lz-layer"><span class="lz-k">5. App Handler + DB/Redis</span><span class="lz-v"><strong>Server clock runs ONLY here:</strong> from entering the Express/Spring route handler (calling PostgreSQL/Redis) until <code>res.end()</code>.</span></div>
<div class="lz-layer"><span class="lz-k">6. Response Transfer</span><span class="lz-v">Bytes stream back through nginx → Cloudflare → client network until the client reads the final byte. <strong>Client clock stops here.</strong></span></div>
</div>

<p>Notice the invisible monster in Layer 3 and Layer 4: <strong>queueing delay</strong>. When your server has spare capacity, queues are empty, so <code>client latency ≈ server latency + network RTT</code>. The moment load climbs past what the server can drain immediately, requests wait in line <em>before</em> your handler even starts its timer.</p>

<p>Let us see this happen live on a real Node.js HTTP server. In <code>chay/perf-1-1-do-tre/02-client-vs-server-stepped-load.mjs</code>, we launch a separate child-process LabFlow mini server on <code>127.0.0.1:19711</code>. Exactly 95% of <code>GET /api/rooms</code> calls finish fast (~0.4 ms CPU), while 5% hit a heavy synchronous calculation (~18 ms CPU). The server records its own handler duration (<code>Srv p50</code>, <code>Srv p99</code>) and also measures its <strong>event-loop lag</strong> directly with <code>perf_hooks.monitorEventLoopDelay()</code> (<code>EL p99</code>). Before measuring each concurrency step <code>c = 1, 4, 12, 24, 48</code>, the client warms up all <code>c</code> keep-alive connections <em>in parallel</em> (preventing cold-start TCP/SYN spikes from masquerading as handler queueing), then runs 800 requests in a <strong>closed model</strong> and records: end-to-end client latency (<code>Cli avg/p50/p95/p99</code>), the rough difference <code>Gap p99 = Cli p99 - Srv p99</code>, and the true per-request queueing/overhead percentile <code>Q p99 = p99(clientMs - X-Server-Handler-Ms)</code>:</p>
<pre><code class="language-javascript"><span class="tok-comment">// Core server handler, event-loop lag monitor &amp; per-request queue math in 02-client-vs-server-stepped-load.mjs</span>
import { performance, monitorEventLoopDelay } from &#39;node:perf_hooks&#39;;

const eld = monitorEventLoopDelay({ resolution: 1 }); <span class="tok-comment">// Measure Node.js event-loop lag (ms = ns / 1e6)</span>
eld.enable();
<span class="tok-comment">// Read p99 lag after a load step: const elLagP99 = eld.percentile(99) / 1e6;</span>

const server = http.createServer((req, res) =&gt; {
  const t0 = performance.now(); <span class="tok-comment">// Server clock starts AFTER socket &amp; event-loop queue</span>
  seq++;
  const isHeavy = seq % 20 === 0;
  const checksum = isHeavy ? burnCpuMs(18) : burnCpuMs(0.4);
  const body = JSON.stringify({ ok: true, room: &#96;LAB-&#36;{(seq % 12) + 1}&#96;, heavy: isHeavy, checksum: checksum &amp; 0xff });
  const handlerMs = performance.now() - t0;
  handlerTimes.push(Number(handlerMs.toFixed(3)));
  res.writeHead(200, { &#39;Content-Type&#39;: &#39;application/json&#39;, &#39;X-Server-Handler-Ms&#39;: handlerMs.toFixed(3) });
  res.end(body);
});

<span class="tok-comment">// Client computes true per-request overhead before taking p99:</span>
<span class="tok-comment">// queueLatencies.push(Math.max(0, r.clientMs - r.srvMs));</span></code></pre>
<p>Measured on the authoring machine (macOS arm64, Node v26.8.1, single run on loopback <code>127.0.0.1:19711</code>, closed model after parallel warm-up of all <code>c</code> keep-alive sockets — your machine will give different numbers, while the split between client and server follows the same law):</p>
<div class="out">May chu LabFlow mini: 127.0.0.1:19711 (tien trinh con rieng, HTTP keep-alive)
Mo hinh tai: DONG (closed model, 800 req/bac sau warm-up song song du c ket noi)
Hanh vi API: 95% doc nhanh (~0.4ms CPU), 5% nhanh dong bo nang (~18ms CPU)
Chu thich: Gap p99 = Cli p99 - Srv p99 (chi bao tho); Q p99 = p99(clientMs - X-Server-Handler-Ms); EL p99 = event loop lag

Bac    |   RPS | Cli avg | Cli p50 | Cli p95 | Cli p99 | Srv p50 | Srv p99 | Gap p99 |   Q p99 | EL p99 | Err
-------+-------+---------+---------+---------+---------+---------+---------+---------+---------+--------+----
c=1    |   636 |    1.55 |    0.62 |    2.95 |   18.46 |    0.40 |   18.01 |    0.44 |    1.19 |  18.92 |   0
c=4    |   751 |    5.24 |    1.39 |   20.32 |   20.49 |    0.40 |   18.01 |    2.48 |   20.04 |  19.17 |   0
c=12   |   763 |   15.44 |   22.28 |   27.02 |   27.34 |    0.40 |   18.01 |    9.33 |   26.85 |  22.74 |   0
c=24   |   764 |   30.69 |   27.49 |   45.44 |   72.35 |    0.40 |   18.01 |   54.34 |   55.12 |  45.38 |   0
c=48   |   763 |   60.53 |   55.45 |   73.26 |  128.18 |    0.40 |   18.01 |  110.18 |  127.71 |  73.27 |   0</div>

<p>Pause and read every column of that table — it contains five lessons you will use for your entire career:</p>
<ol>
<li><strong>The server clock stays completely frozen:</strong> from <code>c = 1</code> all the way to <code>c = 48</code>, <code>Srv p50</code> is <code>0.40 ms</code> and <code>Srv p99</code> is <code>18.01 ms</code>. Your handler code did not slow down by a single millisecond!</li>
<li><strong>Throughput hits a wall early:</strong> average CPU per request is <code>0.95 × 0.4 ms + 0.05 × 18 ms = 1.28 ms</code>, so one CPU thread cannot physically exceed <code>1000 / 1.28 ≈ 781 RPS</code>. Indeed, RPS plateaus around <code>751–764 RPS</code> from <code>c = 4</code> onward.</li>
<li><strong>Extra concurrency turns directly into queue delay scaling with <code>c × 1.28 ms</code>:</strong> because all <code>c</code> connections are warmed up beforehand, the closed-model average latency tracks <code>c × 1.28 ms</code> closely (<code>5.24</code>, <code>15.44</code>, <code>30.69</code>, <code>60.53 ms</code> at <code>c = 4, 12, 24, 48</code>). Meanwhile, <code>Cli p99</code> climbs from <code>18.46 ms</code> (<code>c = 1</code>) to <code>72.35 ms</code> (<code>c = 24</code>) and <strong><code>128.18 ms</code> at <code>c = 48</code></strong> — more than 7× the <code>18.01 ms</code> reported by the server handler! (Notice also why parallel warm-up matters: opening 48 cold TCP sockets at once without warming them up can trigger ~1 s OS SYN-retransmit or client-side connection outliers that have nothing to do with handler queueing.)</li>
<li><strong><code>Gap p99</code> is only a rough indicator — measure <code>Q p99</code> per request instead:</strong> computing <code>Gap p99 = Cli p99 - Srv p99</code> subtracts two percentiles from two separate sample sets — the exact kind of invalid quantile arithmetic Section 3 warned against. It is useful only as a quick rough indicator of queueing, <em>not</em> measured queueing delay. Look at <code>c = 4</code>: <code>Gap p99</code> says <code>2.48 ms</code>, yet when we subtract per request using the <code>X-Server-Handler-Ms</code> header (<code>clientMs - X-Server-Handler-Ms</code>) and take its <code>p99</code>, the true <code>Q p99</code> is <strong><code>20.04 ms</code></strong> (fast 0.4 ms requests waiting behind an 18 ms block). Always prefer per-request <code>Q p99</code> when you control both ends.</li>
<li><strong>Use <code>monitorEventLoopDelay()</code> to pinpoint where the queue lives:</strong> comparing <code>EL p99</code> (Node.js event-loop lag) against <code>Q p99</code> separates queueing <em>inside Node.js</em> from OS socket/proxy/network delay. At <code>c = 48</code>, <code>EL p99 = 73.27 ms</code> out of <code>Q p99 = 127.71 ms</code> — confirming that over half of the client&#39;s hidden wait is event-loop blocking inside Node.js, while the rest sits in OS socket queues and I/O scheduling.</li>
</ol>

<p><strong>Closed model vs open model (and coordinated omission):</strong> Demo 2 ran on <code>127.0.0.1</code> (near-zero network RTT) using a <strong>closed model</strong> — a fixed pool of <code>c</code> workers where each worker waits for its previous reply before sending the next request. When the server slows down, a closed load generator automatically slows down its send rate too, capping average wait near <code>c / RPS</code> and causing <strong>coordinated omission</strong> (the tool stops sending new work during stalls, masking how badly real traffic would pile up). On the real Internet — an <strong>open model</strong> where users keep arriving at a constant rate regardless of how slow the server gets (explored in depth in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-5-coordinated-omission">Lesson 1.5</a> and <a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-2-mo-dong">Lesson 2.2</a>) — queues do not cap cleanly at 60–128 ms; they grow without bound.</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Compare both clocks</span><span class="lz-d">Put load-generator <code>Client p99</code> side by side with backend <code>Server p99</code> on the same run (and record per-request <code>Q p99</code> when possible).</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Both high? Look inside</span><span class="lz-d">If <code>Server p99</code> is already high, bottleneck is inside your handler, SQL queries, external calls, or GC.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Server low, Client high?</span><span class="lz-d">Check <code>monitorEventLoopDelay()</code> (Node) or thread-pool queue first, then nginx backlog, TCP/TLS handshakes, or an overloaded load generator.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Fix one layer, re-measure</span><span class="lz-d">Change one thing and verify both <code>Client p99</code> and per-request <code>Q p99</code> actually shrink.</span></div>
</div>

<h3>5. Measure first → Fix → Re-measure tail latency with ApacheBench (Demo 3) and the k6 equivalent</h3>
<p>Never claim an optimization "makes the API faster" without measuring before and after under identical load — and never cheat in a benchmark by deleting the work altogether. In Demo 2, only 5% of requests ran the blocking 18–20 ms task, yet they clogged the single Node.js event loop and punished the other 95% of fast requests (a mechanism you saw in <a href="/courses/nodejs/learn?lessonSlug=nodejs-2-4-chan-event-loop">Node.js 2.4 — Blocking the event loop</a>).</p>
<p>Let us test a <strong>real fix</strong> with <strong>ApacheBench (<code>ab</code> 2.3)</strong> against a dedicated child-process server on <code>127.0.0.1:19712</code> (<code>chay/perf-1-1-do-tre/03-before-after-ab-tail.mjs</code>):</p>
<ul>
<li><strong>Before (<code>--before</code>):</strong> 95% of <code>/api/rooms</code> calls read the summary in ~0.3 ms; 5% recompute the heavy 20 ms summary synchronously right on the main event loop (40 inline recomputes during 800 requests).</li>
<li><strong>After (<code>--after</code>):</strong> we keep doing the <em>exact same</em> 20 ms CPU computation, but move it into a real <code>node:worker_threads</code> background worker that refreshes an in-memory cached JSON summary every 40 ms. Every HTTP request only reads the latest cached summary (~0.3 ms), while the heavy 20 ms recomputation genuinely keeps running off the event loop!</li>
</ul>

<pre><code class="language-javascript"><span class="tok-comment">// Excerpt of chay/perf-1-1-do-tre/03-before-after-ab-tail.mjs</span>
<span class="tok-comment">// AFTER: real worker_threads recomputes burnCpuMs(20) in the background and updates cachedSummary</span>
const worker = new Worker(workerCode, { eval: true }); <span class="tok-comment">// runs burnCpuMs(20) every 40 ms off main thread</span>
worker.on(&#39;message&#39;, ({ revision, checksum }) =&gt; {
  cacheRevision = revision;
  cachedSummary = buildPayload(revision, checksum);
});

<span class="tok-comment">// Run identical ApacheBench workload against --before and --after servers on 127.0.0.1:19712</span>
const abOut = execFileSync(
  &#39;/usr/sbin/ab&#39;,
  [&#39;-q&#39;, &#39;-n&#39;, &#39;800&#39;, &#39;-c&#39;, &#39;32&#39;, &#39;-k&#39;, &#96;http://&#36;{HOST}:&#36;{PORT}/api/rooms&#96;],
  { encoding: &#39;utf8&#39;, stdio: [&#39;ignore&#39;, &#39;pipe&#39;, &#39;ignore&#39;] }
);</code></pre>
<p>Measured on the authoring machine (macOS arm64, Node v26.8.1, ApacheBench 2.3, single run — your machine will vary):</p>
<div class="out">Lenh da chay that: /usr/sbin/ab -q -n 800 -c 32 -k http://127.0.0.1:19712/api/rooms
Luu y: ab 2.3 la mo hinh DONG (closed model) va lam tron phan vi theo ms nguyen.

--- KET QUA AB (BEFORE: 5% tinh lai 20ms dong bo tren event loop) ---
ab client:      rps=736.48 | mean=43.450ms | p50=51ms | p90=51ms | p95=52ms | p99=52ms | max=53ms | failed=0
server handler: count=800 | p50=0.3ms | p95=0.33ms | p99=20.02ms | inline_recomputes=40

--- KET QUA AB (AFTER: worker_threads lam moi cache 20ms o nen, handler chi doc cache) ---
ab client:      rps=2664.99 | mean=12.008ms | p50=12ms | p90=12ms | p95=14ms | p99=22ms | max=24ms | failed=0
server handler: count=800 | p50=0.3ms | p95=0.3ms | p99=0.3ms | worker_cache_refreshes=8

SO SANH TRUOC -&gt; SAU: ab client p99 52ms -&gt; 22ms (2.4x thap hon) | RPS 736.48 -&gt; 2664.99 (3.6x)</div>

<table>
<thead>
<tr><th>Metric (<code>ab -n 800 -c 32 -k</code>)</th><th>Before (5% inline 20 ms)</th><th>After (<code>worker_threads</code> cache)</th><th>Change</th></tr>
</thead>
<tbody>
<tr><td>Server handler <code>p50</code></td><td>0.30 ms</td><td>0.30 ms</td><td>Unchanged (fast path untouched)</td></tr>
<tr><td>Server handler <code>p99</code></td><td>20.02 ms</td><td>0.30 ms</td><td><strong>66.7× lower</strong> (8 background refreshes ran on worker)</td></tr>
<tr><td>Client <code>p50</code> (<code>ab</code>)</td><td>51 ms</td><td>12 ms</td><td><strong>4.25× lower</strong> (queue cleared!)</td></tr>
<tr><td>Client <code>p95</code> (<code>ab</code>)</td><td>52 ms</td><td>14 ms</td><td><strong>3.7× lower</strong></td></tr>
<tr><td>Client <code>p99</code> (<code>ab</code>)</td><td>52 ms</td><td>22 ms</td><td><strong>2.4× lower</strong></td></tr>
<tr><td>Throughput (<code>RPS</code>)</td><td>736.48 req/s</td><td>2,664.99 req/s</td><td><strong>3.6× higher</strong></td></tr>
<tr><td>Failed requests</td><td>0</td><td>0</td><td>0% error rate</td></tr>
</tbody>
</table>

<p>Look at two remarkable details in that table:</p>
<ol>
<li><strong>Moving only the 5% heavy recompute off the event loop sped up the median user by 4.25× (under closed load <code>c = 32</code>):</strong> we did not touch the 95% fast path (still <code>0.30 ms</code> on the server), and the worker thread genuinely completed 8 full 20 ms cache refreshes in the background during the ~300 ms run, yet <code>ab client p50</code> dropped from <code>51 ms</code> to <code>12 ms</code> and <code>p95</code> dropped from <code>52 ms</code> to <code>14 ms</code>. Keep the closed-model caveat in mind: that <code>51 ms</code> BEFORE median is tied to fixed concurrency <code>c = 32</code> (<code>p50 ≈ mean ≈ c / RPS = 32 / 736.48 ≈ 43.5 ms</code>). Under an <strong>open model</strong> where arrival rate stays fixed even when the server slows down, the queue would keep growing unbounded instead of capping around 51 ms.</li>
<li><strong>Why is <code>ab client p50 = 12 ms</code> and <code>p99 = 22 ms</code> in AFTER even though <code>server handler p99 = 0.3 ms</code>?</strong> First, 32 concurrent connections still take turns on one Node.js event loop (<code>32 × 0.3 ms ≈ 9.6 ms</code> plus HTTP/socket overhead — <strong>Little&#39;s Law</strong>, which we measure next in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-2-thong-luong">Lesson 1.2</a>). Second, because <code>ab</code> runs without a prior warm-up and our real background worker is actively posting cache updates and allocating JSON strings, a small tail (<code>p99 = 22 ms</code>) honestly reflects real-world concurrency overhead — unlike a fake benchmark that simply deletes the work.</li>
</ol>

<p>Keep one caveat in mind about <code>ab</code>: ApacheBench is a <strong>closed-model</strong> tool (each connection waits for a reply before sending the next) and rounds percentiles to integer milliseconds, so it is great for quick local sanity checks on <code>127.0.0.1</code>, but hides real spike queues under open-model traffic (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-5-coordinated-omission">Lesson 1.5</a>). On your own machine with <strong>Grafana k6</strong> installed (set up in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-3-cai-lab">Lesson 0.3</a>), here is the equivalent k6 script with explicit <code>p(95)</code>/<code>p(99)</code> thresholds and error-rate gates <em>(not executed in this article because k6 is not installed in the authoring sandbox; the equivalent measurement ran via Node and <code>ab</code> in Demos 2 &amp; 3 above)</em>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// labflow-latency-check.js — Grafana k6 equivalent (requires k6 installed locally)</span>
import http from &#39;k6/http&#39;;
import { check } from &#39;k6&#39;;

export const options = {
  vus: 32,             <span class="tok-comment">// vus + duration = CLOSED model (like ab -c 32)</span>
  duration: &#39;15s&#39;,     <span class="tok-comment">// for OPEN model (fixed arrival rate), use executor: &#39;constant-arrival-rate&#39; (Lesson 2.2)</span>
  thresholds: {
    http_req_failed: [&#39;rate&lt;0.01&#39;],               <span class="tok-comment">// always gate error rate alongside latency</span>
    http_req_duration: [&#39;p(95)&lt;30&#39;, &#39;p(99)&lt;50&#39;],  <span class="tok-comment">// end-to-end client latency (ms)</span>
    http_req_waiting: [&#39;p(99)&lt;45&#39;],               <span class="tok-comment">// TTFB: server + queue time before first byte</span>
  },
};

export default function () {
  const res = http.get(&#39;http://127.0.0.1:19712/api/rooms&#39;);
  check(res, { &#39;status is 200&#39;: (r) =&gt; r.status === 200 });
}</code></pre>
<p>Notice two details in that k6 script: first, configuring <code>vus: 32</code> with <code>duration: &#39;15s&#39;</code> is still a <strong>closed model</strong> (each virtual user waits for a response before looping, just like <code>ab -c 32</code>); when you want an <strong>open model</strong> that holds a constant request arrival rate even during slowdowns, switch to k6&#39;s <code>constant-arrival-rate</code> executor (taught in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-2-mo-dong">Lesson 2.2</a>). Second, k6 automatically separates <code>http_req_waiting</code> (time to first byte — queue + backend work) from <code>http_req_duration</code> (sending + waiting + receiving body). We will dive deep into k6 thresholds and custom metrics in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-3-3-threshold">Lesson 3.3</a> and <a href="/courses/performance-load-testing/learn?lessonSlug=perf-3-4-metric-tag">Lesson 3.4</a>.</p>

<h3>6. "What if…?" scenarios and how attackers exploit tail latency</h3>
<p>Before moving on, stress-test your mental model with three real-world "what if" traps and the attacker&#39;s point of view:</p>
<ul>
<li><strong>What if you only check <code>p50</code> on a pull request?</strong> A slow SQL query that only triggers for accounts with thousands of rows (often your most active lecturers or highest-paying customers) will barely nudge <code>p50</code>, yet will push <code>p99</code> into seconds.</li>
<li><strong>What if you plot <code>p99</code> without filtering or pairing <code>5xx</code> errors?</strong> When PostgreSQL goes down, your API stops doing 80 ms queries and immediately returns HTTP <code>500</code> in 2 ms — so your latency graph suddenly looks <em>faster</em> during an outage! Always show error rate next to latency and split successful <code>2xx</code> latency from error latency.</li>
<li><strong>What if another job runs on the same box during your test?</strong> On <strong>cuongthai.com</strong>, an error (<code>Upstream stream ended without a terminal response event</code>) was nearly misdiagnosed as a broken LLM model — until checking the timeline revealed another benchmark running concurrently. Measure in an isolated window and record what else is running.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap — Computing <code>p99</code> on a tiny sample is rolling dice.</strong> If you only send 50 requests, <code>p99</code> is literally the single slowest request out of 50 — easily distorted by one cold TCP connection, V8 JIT compilation, or a background macOS task. Always warm up first, send at least several hundred to a few thousand requests before trusting <code>p99</code>, and tens of thousands before trusting <code>p99.9</code>.</p></div>

<p><strong>The attacker&#39;s angle — queue-saturation via expensive requests (algorithmic / resource-exhaustion attacks):</strong> An attacker does not need a massive botnet to degrade your service. Even in Demo 2&#39;s mild synthetic loop, just <strong>5% expensive 18 ms requests</strong> pushed legitimate users&#39; <code>Cli p99</code> to <code>72.35 ms</code> at <code>c = 24</code> and <code>128.18 ms</code> at <code>c = 48</code> (4×–7× the server handler&#39;s <code>18 ms</code>). In production, when malicious inputs trigger operations taking seconds or tens of seconds each — such as unpaginated search queries, oversized JSON payloads, cache-busting query strings, or catastrophic backtracking regexes — on a shared event loop or database pool under open-model traffic, queues can grow until users hit gateway timeouts (like Cloudflare&#39;s ~100–125 s HTTP <code>524</code>; note that such multi-second timeouts arise from genuinely multi-second expensive operations or unbounded queues, not from Demo 2&#39;s 18 ms test).</p>
<p><strong>A distinct connection-layer variant — Slowloris:</strong> Separately from CPU/DB exhaustion inside the event loop, slow-connection attacks like <strong>Slowloris</strong> trickle HTTP headers slowly to tie up proxy or web-server connection slots rather than blocking the application event loop (you will study Slowloris in detail in <a href="/courses/ddos-protection/learn?lessonSlug=ddos-4-2-slowloris">DDoS Protection 4.2</a> once published).</p>
<p><strong>How to defend:</strong> enforce strict layered timeouts (DB timeout &lt; app timeout &lt; nginx timeout &lt; CDN timeout), cap page sizes and payload bytes, isolate heavy/reporting endpoints into separate worker pools or background queues (bulkhead pattern), rate-limit expensive routes strictly, and alert on <code>client p99</code> + <code>5xx rate</code> instead of averages. And remember the legal boundary from <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-2-an-toan">Lesson 0.2</a>: only load-test <code>127.0.0.1</code> or systems you own with explicit approval.</p>

<h3>How teams do this at work</h3>
<p>In a software company (such as during an OJT internship or on a backend/SRE team), latency measurement follows a strict discipline rather than ad-hoc screenshots:</p>
<ol>
<li><strong>Write pass/fail thresholds from SLOs before running:</strong> a test plan reviewed by the tech lead states concrete numbers up front — e.g., <code>p95 &lt; 150 ms</code>, <code>p99 &lt; 400 ms</code>, <code>5xx &lt; 0.5%</code> at target RPS (we formalize SLO-to-threshold mapping in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-4-tieu-chi">Lesson 2.4</a> and <a href="/courses/observability-monitoring/learn?lessonSlug=obs-9-3-slo-va-toc-do-dot">Observability 9.3</a>).</li>
<li><strong>Run on staging with advance notice and watch both clocks:</strong> the load runner (k6/JMeter/Gatling) records <em>client-side</em> percentiles while Prometheus/Grafana records <em>server-side</em> handler percentiles, event-loop lag, and DB time. Any gap between the two immediately points to queues or network layers.</li>
<li><strong>Never average percentiles in reports:</strong> when load runs across multiple generator nodes, teams stream metrics to a central backend (e.g., Prometheus in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-4-4-xuat-so-lieu">Lesson 4.4</a>) or merge HDR histograms. When repeating 3 rounds to reduce noise, report the median round alongside the Run Manifest (code SHA, config, dataset size, timestamp).</li>
<li><strong>Gate PRs with lightweight smoke perf checks in CI:</strong> fast threshold checks on core routes catch accidental synchronous blocks or N+1 regressions before merge, while full-scale tests run on a schedule against staging.</li>
<li><strong>Pair lab numbers with Real User Monitoring (RUM):</strong> staging on fast datacenter links always looks smoother than real 4G phones, so teams track field percentiles alongside lab percentiles (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-11-2-lab-field">Lesson 11.2</a>).</li>
</ol>

<h3>What interviewers will ask</h3>
<ol>
<li><strong>[Intern / Fresher] "Why do we measure p95 and p99 instead of average response time?"</strong><br>
<em>Sample answer:</em> Latency distributions are heavily right-skewed (most requests fast, a small tail slow). Average dilutes slow requests inside fast ones and describes no real user, whereas <code>p95</code> and <code>p99</code> expose the slow tail that real multi-request user sessions actually feel.<br>
<em>Likely follow-up ("why?"):</em> "Only 1% of requests are slow — why does that matter to business?" → Explain tail latency amplification: <code>1 - 0.99^k</code> (for 20 calls on a page, ~18.2% of page loads hit the tail).<br>
<em>Common mistake:</em> Saying "because average is inaccurate when there are outliers" without explaining <em>tail amplification</em> or forgetting to mention pairing latency with <strong>error rate</strong>.</li>

<li><strong>[Fresher → 1–2 years] "Our server dashboard shows API p99 = 20 ms, but QA&#39;s load test and users see 1.5 seconds. How do you investigate?"</strong><br>
<em>Sample answer:</em> Server handler timers only measure execution <em>inside</em> the handler. A 1.48-second gap lives in front of or behind the handler: TCP/TLS handshakes (missing keep-alive), Cloudflare/nginx proxy queues, OS listen backlog, Node.js event-loop lag / Tomcat thread-pool queueing, response body transfer, or an overloaded load generator. I would check load-generator CPU first, then compare nginx upstream time vs app handler time, and inspect event-loop lag / thread-pool queues.<br>
<em>Likely follow-up ("why?"):</em> "Could the load test tool itself cause that 1.5 s?" → Yes; if the generator&#39;s CPU or socket pool saturates, the client clock measures its own queueing delay (covered in Lesson 1.5).<br>
<em>Common mistake:</em> Blaming "the user&#39;s Wi-Fi" immediately without checking queueing layers (event loop, thread pool, nginx) between the socket and the handler.</li>

<li><strong>[1–2 years] "We ran 4 load-test workers (or have 4 backend pods), and each reports a p99. Can I average the 4 p99 numbers for the executive summary?"</strong><br>
<em>Sample answer:</em> No — neither a plain average nor a traffic-weighted average of percentiles is mathematically valid. If one overloaded pod handles 5% of traffic at 1,000 ms, a weighted average hides it completely even though all top 1% slowest fleet requests live there. You must merge raw samples, merge cumulative histogram buckets first, or merge HDR histograms, then compute <code>p99</code> once.<br>
<em>Likely follow-up ("why?"):</em> "What if my dashboard tool only exports per-minute p99?" → Then you can at best report the <em>max</em> of per-minute p99s as an upper-bound warning, never the average — and fix the instrumentation to emit histograms.<br>
<em>Common mistake:</em> Answering "use a weighted average by request count" — which sounds clever and fails the exact trap proved in Demo 1B1.</li>

<li><strong>[3+ years] "A checkout page fans out 15 parallel microservice calls, each meeting its SLO of p99 = 100 ms. Will the checkout page meet p99 = 100 ms? How do you fix it?"</strong><br>
<em>Sample answer:</em> No. Assuming independent tails, the chance that at least one of 15 calls exceeds 100 ms is <code>1 - 0.99^15 ≈ 14%</code>, so the page&#39;s <code>p90</code> is already worse than 100 ms. Fixes include cutting fan-out (caching/aggregating data), tightening each downstream service&#39;s <code>p99.9</code>, isolating slow/heavy paths (bulkheads), and for idempotent read calls at scale, using strict timeouts or hedged requests carefully so retries do not trigger retry storms.<br>
<em>Likely follow-up ("why?"):</em> "When do retries make tail latency worse instead of better?" → Under saturation, naive retries multiply load and turn a tail spike into a full outage.<br>
<em>Common mistake:</em> Answering "yes, because they run in parallel so total time is max(100 ms) = 100 ms" — confusing a deterministic constant with a 99th-percentile random variable.</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
<li>Run <code>node chay/perf-1-1-do-tre/01-tail-amp-and-percentile-math.mjs</code>. Verify by hand that <code>1 - Math.pow(0.99, 20)</code> matches the <code>k = 20</code> row, then temporarily change <code>instC</code> length from <code>500</code> to <code>50</code> (~0.5% of total requests) and re-run to observe why fleet <code>p99</code> drops dramatically once the congested shard shrinks below 1% of total traffic (remember to restore <code>500</code> afterward).</li>
<li>Run <code>node chay/perf-1-1-do-tre/02-client-vs-server-stepped-load.mjs</code> on your machine. Watch <code>Srv p99</code> stay near <code>18 ms</code> while <code>Cli p99</code>, per-request <code>Q p99</code> (computed from <code>clientMs - X-Server-Handler-Ms</code>), and Node event-loop lag <code>EL p99</code> climb across <code>c = 1, 4, 12, 24, 48</code>. Compare <code>Gap p99</code> vs <code>Q p99</code> at <code>c = 4</code> and <code>c = 12</code> to see why subtracting two separate <code>p99</code>s is only a rough indicator.</li>
<li>Run <code>node chay/perf-1-1-do-tre/03-before-after-ab-tail.mjs</code> (requires <code>/usr/sbin/ab</code> on macOS or <code>ab</code> from <code>apache2-utils</code> on Linux; adjust the path if needed) and compare <code>ab client p99</code>, <code>p95</code>, <code>p50</code>, <code>RPS</code>, and <code>worker_cache_refreshes</code> between <code>before</code> and <code>after</code>.</li>
<li>Open your <code>perf-log.md</code> baseline notebook from <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-4-lab">Milestone 0</a> and add four columns to your tracking template for your capstone project: <code>Client p99</code>, <code>Server p99</code>, per-request <code>Queue p99</code> (or rough <code>Gap p99</code> if only aggregate dashboards are available), and <code>Error %</code>.</li>
</ol>
<p><strong>Done when:</strong> You can explain in two sentences why weighted averaging of <code>p99</code> failed in Part B1, you have your own stepped-load output showing <code>Cli p99</code>, per-request <code>Q p99</code>, and <code>EL p99</code> growing with concurrency while <code>Srv p99</code> stays flat, and you verified a clear drop in <code>p50</code>, <code>p95</code>, and <code>p99</code> between <code>before</code> and <code>after</code> with active <code>worker_threads</code> refreshes in Demo 3.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Percentile (p50, p95, p99)</span><span class="v">The latency threshold below which 50%, 95%, or 99% of sorted requests complete.</span></div>
<div class="kv"><span class="k">Tail latency</span><span class="v">The slowest slice of requests (p95, p99, p99.9) that averages dilute and hide.</span></div>
<div class="kv"><span class="k">Tail latency amplification</span><span class="v">The effect where fanning out k calls raises the chance of hitting a slow tail to 1 - (1 - p)^k.</span></div>
<div class="kv"><span class="k">Client-side latency</span><span class="v">End-to-end time measured from the caller: DNS, TCP/TLS, network, all queues, server work, and body transfer.</span></div>
<div class="kv"><span class="k">Server-side latency</span><span class="v">Time measured inside the application route handler only — blind to network and pre-handler queues.</span></div>
<div class="kv"><span class="k">Queueing delay</span><span class="v">Time a request waits in TCP/proxy/event-loop/thread-pool queues before execution even begins.</span></div>
<div class="kv"><span class="k">HDR Histogram</span><span class="v">High Dynamic Range Histogram: a compact, mergeable latency structure preserving accuracy across wide ranges.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Average latency hides the slow tail; always evaluate <code>p50</code>, <code>p95</code>, and <code>p99</code> side by side with <strong>error rate</strong>.</li>
<li>A 1% tail on a single API becomes ~18% of page loads when a page fans out 20 parallel calls (<code>1 - 0.99^k</code>).</li>
<li>Never average percentiles (plain or weighted) across instances or time windows, and never add <code>p99(A) + p99(B)</code> — merge raw samples or histograms first, then compute quantiles last.</li>
<li>Server handler timers are blind to queueing delay; under load, <code>Client p99</code> can climb many times higher than <code>Server p99</code> (e.g., 128 ms vs 18 ms in Demo 2, and far worse under open-model production traffic) while server dashboards stay green — verify queueing with per-request <code>Q p99</code> and <code>monitorEventLoopDelay()</code>.</li>
<li>Offloading just a 5% blocking tail to a real background <code>worker_threads</code> cache clears the shared event-loop queue and improves <code>p50</code>, <code>p95</code>, <code>p99</code>, and RPS — always prove it with identical before-and-after runs and note closed vs open load models.</li>
<li>Next up in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-2-thong-luong">Lesson 1.2</a>: how throughput (RPS), concurrency, and latency lock together via <strong>Little&#39;s Law</strong>.</li>
</ul>

<a class="link-card" href="https://sre.google/sre-book/monitoring-distributed-systems/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book — Monitoring Distributed Systems</span><span class="lc-sub">The Four Golden Signals and why distinguishing latency of successful requests from fast-failing errors matters.</span></span>
</a>
<a class="link-card" href="https://sre.google/workbook/alerting-on-slos/" target="_blank" rel="noopener">
  <span class="lc-ico">🎯</span>
  <span class="lc-body"><span class="lc-title">Google SRE Workbook — Alerting on SLOs</span><span class="lc-sub">How latency targets and error budgets turn into concrete pass/fail thresholds and alerts.</span></span>
</a>
<a class="link-card" href="https://grafana.com/docs/k6/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Grafana k6 Documentation</span><span class="lc-sub">Official reference for client-side HTTP metrics (http_req_duration, http_req_waiting) and percentile thresholds.</span></span>
</a>
<a class="link-card" href="https://httpd.apache.org/docs/2.4/programs/ab.html" target="_blank" rel="noopener">
  <span class="lc-ico">🛠️</span>
  <span class="lc-body"><span class="lc-title">Apache HTTP Server Benchmarking Tool (ab)</span><span class="lc-sub">Official manual for ab flags (-n, -c, -k, -q) and how its percentile table is reported.</span></span>
</a>
<a class="link-card" href="https://discord.com/blog/how-discord-stores-trillions-of-messages" target="_blank" rel="noopener">
  <span class="lc-ico">💬</span>
  <span class="lc-body"><span class="lc-title">Discord Engineering — How Discord Stores Trillions of Messages</span><span class="lc-sub">Real-world production case study showing why Discord tracked and cut read/write p99 latency at scale.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 1 · Bài 1.1 · Đo cho đúng</span>
<h2>Độ trễ dưới tải: vì sao đuôi phân phối là trải nghiệm thật, vì sao không được cộng/trung bình phân vị, và vì sao client luôn thấy khác server</h2>
<p class="lead">Bạn có thể dựng phòng lab rất bài bản nhưng vẫn ra quyết định tối ưu sai hoàn toàn nếu đọc sai con số độ trễ (latency). Bài này nối tiếp những gì đã học về trung bình và histogram, rồi đi thẳng vào ba cái bẫy lớn nhất khi kiểm thử tải: hiệu ứng khuếch đại đuôi trên trang gọi nhiều API, sai lầm khi cộng hoặc lấy trung bình các phân vị, và khoảng cách ngày càng phình to giữa đồng hồ phía server với thời gian chờ thật phía client khi tăng bậc tải.</p>

<h3>1. Nhắc nhanh từ Observability 4.2–4.3 và góc nhìn mới khi bơm tải</h3>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/observability-monitoring/learn?lessonSlug=obs-4-2-trung-binh-noi-doi">Observability 4.2 — Trung bình là một lời nói dối</a> và <a href="/courses/observability-monitoring/learn?lessonSlug=obs-4-3-histogram">4.3 — Histogram: một phân vị với giá 104 byte</a>: giá trị trung bình cộng (average) pha loãng những request chậm giữa biển request nhanh, nên bảng theo dõi phải dùng phân vị (<code>p50</code>, <code>p95</code>, <code>p99</code>) đặt ngay cạnh tỉ lệ lỗi (để tránh ảo giác "p99 đẹp lên" khi lỗi 5xx trả về rất nhanh). Prometheus ước lượng các phân vị đó bằng bộ ô tích luỹ (<code>le</code>) tốn dung lượng cố định thay vì lưu từng request.</p></div>

<p>Khoá Observability dạy bạn cách <em>thu thập</em> chỉ số trong lúc hệ thống chạy bình thường. Sang khoá <strong>Hiệu năng &amp; Load Testing</strong>, bạn chủ động bơm tải vào hệ thống, so sánh mã nguồn trước–sau, và viết báo cáo quyết định có cho bản phát hành lên ngày cao điểm hay không. Ngay khi bắt đầu bơm tải, ba vấn đề mới lập tức lộ diện:</p>
<ul>
<li><strong>Đuôi phân phối bị nhân lên nhiều lần trên hành trình người dùng thật:</strong> một API có 1% request chậm nghe có vẻ nhỏ, cho tới khi một trang web gọi 20 API cùng lúc và gần 1 trên 5 lượt mở trang bị khựng lại chờ đúng cái request chậm đó.</li>
<li><strong>Load test tạo ra nhiều mảnh số liệu cùng lúc:</strong> nhiều tiến trình worker, nhiều máy phát tải, nhiều cửa sổ 1 phút, hoặc nhiều chặng dịch vụ nối tiếp. Gộp các phân vị của chúng bằng cách lấy trung bình hoặc cộng lại sẽ tạo ra những con số đẹp giả tạo.</li>
<li><strong>Đồng hồ server lệch hẳn với cảm nhận của khách hàng:</strong> ở tải thấp, thời gian chạy hàm xử lý (handler) và thời gian chờ phía khách gần như bằng nhau; khi tăng độ đồng thời, hàng đợi hình thành <em>phía trước</em> handler nên bảng theo dõi server vẫn xanh mướt trong khi khách phải chờ lâu gấp nhiều lần con số handler báo.</li>
</ul>

<p>Hãy hình dung quán phở giờ trưa quen thuộc. Nếu 99 bát ra trong 3 phút còn 1 bát bị chậm mất 25 phút, thời gian chờ trung bình vẫn chỉ khoảng 3,2 phút. Nhưng bây giờ hãy nghĩ tới một bàn 6 người đi ăn chung: cả bàn phải đợi bát cuối cùng ra mới ăn cùng nhau được. Chỉ cần xác suất chậm của từng bát là 1%, xác suất cả bàn phải chờ lâu đã tăng vọt — và nếu bếp chỉ bấm đồng hồ từ lúc đầu bếp nhặt phiếu lên trụng bánh, bếp sẽ không bao giờ thấy hàng khách xếp dài 15 phút ngoài cửa.</p>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Khuếch đại đuôi (Tail Latency Amplification)</div><div class="lz-nsub">Một nhánh <code>p99</code> chậm trong 20 API gọi song song làm chậm toàn bộ trang cho khoảng 18% lượt mở — đuôi phân phối là trải nghiệm thật của rất nhiều người.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Luật gộp phân vị đúng</div><div class="lz-nsub">Không bao giờ lấy trung bình <code>p99</code> giữa các server/cửa sổ thời gian, và không cộng <code>p99(A) + p99(B)</code>. Phải gộp mẫu thô hoặc ô histogram trước rồi mới tính phân vị.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">So hai mặt đồng hồ: Client vs Server</div><div class="lz-nsub">Đặt độ trễ đầu-cuối phía máy phát tải cạnh độ trễ bên trong handler. Khoảng chênh lệch chính là thời gian xếp hàng đang ẩn giấu.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Kiểm chứng sửa đuôi trước–sau</div><div class="lz-nsub">Mọi lời khuyên tối ưu đều phải đo lại dưới đúng cùng một tải, đọc trọn bộ <code>p50</code>, <code>p95</code>, <code>p99</code>, thông lượng và tỉ lệ lỗi.</div></div></div>
</div>

<h3>2. Đuôi phân phối không phải "chỉ 1% người xui": hiệu ứng khuếch đại độ trễ đuôi (Demo 1A)</h3>
<p>Khi người mới nghe câu "<code>p99</code> là 400 ms còn <code>p50</code> chỉ 15 ms", phản xạ rất hay gặp là: <em>"Chỉ có 1% request chậm thôi mà, 99% người dùng vẫn nhanh — thế là ổn rồi!"</em> Câu đó chỉ đúng nếu mỗi người dùng chỉ gửi <strong>đúng một request</strong> rồi đóng web đi ngủ.</p>
<p>Web ngoài đời không hoạt động như thế. Khi một sinh viên mở bảng điều khiển đặt phòng của dự án <strong>LabFlow</strong> (đồ án SWP391), trình duyệt tải thông tin tài khoản, danh sách phòng, lịch trống, trạng thái thiết bị, thông báo và quyền hạn — dễ dàng từ 10 đến 20 lời gọi HTTP. Hoặc trong một phiên đăng ký phòng lab gồm 10 bước bấm liên tiếp, sinh viên gửi thêm hàng chục request nối tiếp nhau. Nếu một trang web gọi song song <code>k</code> API độc lập (fan-out — quạt ra nhiều lời gọi cùng lúc), trang chỉ hiển thị xong khi API <strong>chậm nhất</strong> trả về.</p>
<p>Với giả định rõ ràng là <code>k</code> lời gọi độc lập nhau và mỗi lời gọi có xác suất 1% (<code>0,01</code>) rơi vào đuôi chậm <code>p99</code>, xác suất để <em>cả</em> <code>k</code> lời gọi đều nhanh là <code>(1 - 0,01)^k = 0,99^k</code>. Do đó, xác suất người dùng dính <strong>ít nhất một lời gọi chậm</strong> là:</p>
<pre><code class="language-text">P(dính ít nhất 1 lời gọi chậm trong k lời gọi) = 1 - (1 - p)^k

Giả định: k lời gọi độc lập, mỗi lời gọi có xác suất rơi vào đuôi p = 0.01 (p99)
  k =  1 API  -&gt; 1 - 0.99^1  =  1.00% lượt mở trang dính đuôi
  k =  5 API  -&gt; 1 - 0.99^5  =  4.90%
  k = 10 API  -&gt; 1 - 0.99^10 =  9.56% (gần 1 trong 10 lượt mở trang!)
  k = 20 API  -&gt; 1 - 0.99^20 = 18.21% (gần 1 trong 5 lượt mở trang!)
  k = 50 API  -&gt; 1 - 0.99^50 = 39.50% (gần 2 trong 5 lượt mở trang!)</code></pre>

<p>Hãy kiểm chứng phép tính ước lượng đó bằng một mô phỏng chạy thật trong Node.js (50.000 lượt mở trang, trong đó mỗi API đơn lẻ nhanh 98% thời gian ở mức 8–22 ms, trung bình 1% ở mức 40–70 ms, và rơi vào đuôi chậm 1% ở mức 350–650 ms). Lưu tệp tại <code>chay/perf-1-1-do-tre/01-tail-amp-and-percentile-math.mjs</code> rồi chạy bằng Node 22+:</p>
<pre><code class="language-javascript"><span class="tok-comment">// Phần A của chay/perf-1-1-do-tre/01-tail-amp-and-percentile-math.mjs</span>
<span class="tok-comment">// Mô phỏng 50.000 lượt mở trang gọi song song k API (fan-out)</span>
function sampleSingleCall(rng) {
  const u = rng();
  if (u &lt; 0.98) return 8 + rng() * 14;   <span class="tok-comment">// 98% nhanh: 8..22 ms</span>
  if (u &lt; 0.99) return 40 + rng() * 30;  <span class="tok-comment">//  1% vừa: 40..70 ms</span>
  return 350 + rng() * 300;              <span class="tok-comment">//  1% đuôi chậm: 350..650 ms</span>
}

const PAGES = 50_000;
for (const k of [1, 5, 10, 20, 50]) {
  const pageLatencies = new Float64Array(PAGES);
  let slowPages = 0;
  for (let i = 0; i &lt; PAGES; i++) {
    let slowest = 0;
    for (let j = 0; j &lt; k; j++) {
      const t = sampleSingleCall(rng);
      if (t &gt; slowest) slowest = t;
    }
    pageLatencies[i] = slowest;
    if (slowest &gt; 300) slowPages++;
  }
  const s = summarize(pageLatencies);
  <span class="tok-comment">// in tỉ lệ lý thuyết, thực tế &gt;300ms, avg, p50, p90, p95, p99</span>
}</code></pre>
<p>Đo trên máy soạn (macOS arm64, Node v26.8.1, một lần chạy với hạt giống ngẫu nhiên cố định — máy bạn sẽ cho cùng quy luật phân phối):</p>
<div class="out">=== PHAN A: KHUECH DAI DO TRE DUOI (TAIL LATENCY AMPLIFICATION) ===
Moi API don le: 98% nhanh (8-22ms), 1% vua (40-70ms), 1% duoi cham (350-650ms)
Mo phong 50,000 luot mo trang (fan-out k API song song, trang xong khi API cham nhat xong):

k_calls | Theory &gt;=1 slow | Actual &gt;300ms |    avg |    p50 |    p90 |    p95 |    p99
--------+-----------------+---------------+--------+--------+--------+--------+-------
      1 |           1.00% |         1.03% |   20.4 |   15.1 |   20.9 |   21.6 |  361.2
      5 |           4.90% |         4.82% |   44.6 |   20.4 |   22.0 |   68.6 |  589.0
     10 |           9.56% |         9.61% |   70.3 |   21.3 |   68.7 |  497.8 |  622.2
     20 |          18.21% |        18.19% |  114.6 |   21.8 |  493.5 |  575.7 |  636.1
     50 |          39.50% |        39.93% |  225.7 |   59.2 |  587.1 |  619.9 |  644.2</div>

<p>Hãy đọc kỹ dòng <code>k = 20</code>. Khi đứng một mình (<code>k = 1</code>), API trông quá đẹp: <code>p95 = 21,6 ms</code>. Nhưng khi một trang gọi 20 API như thế, <strong>18,19% lượt mở trang thực tế vượt 300 ms</strong> — khớp gần như tuyệt đối với lý thuyết <code>18,21%</code>! Nguy hiểm hơn: <code>p50</code> của trang vẫn rất êm (<code>21,8 ms</code>), trong khi <strong><code>p90</code> đã vọt lên 493,5 ms</strong>. Thứ từng bị coi là "1% xui xẻo" ở một API lẻ đã trở thành trải nghiệm <code>p90</code> hằng ngày của người dùng. Hiện tượng này gọi là <strong>khuếch đại độ trễ đuôi (tail latency amplification)</strong>.</p>

<p>Đó là lý do các hệ thống lớn lấy <code>p99</code> làm thước đo sinh tử thay vì trung bình. Trong bài kỹ thuật công khai tháng 03/2023 (<em>How Discord Stores Trillions of Messages</em>), <strong>Discord</strong> kể lại quá trình chuyển cụm lưu tin nhắn từ 177 nút Cassandra sang 72 nút ScyllaDB kèm dịch vụ trung gian viết bằng Rust có gom request trùng (request coalescing). Con số thành công mà Discord công bố chính là <strong>p99</strong>: độ trễ <code>p99</code> đọc tin cũ giảm từ <strong>40–125 ms xuống 15 ms</strong>, còn ghi giảm từ <strong>5–70 ms xuống 5 ms</strong>. Với ứng dụng nhắn tin mà mỗi lần chuyển kênh gọi hàng loạt yêu cầu dữ liệu, cắt gọn cái đuôi <code>p99</code> mới là thứ làm người dùng thấy mượt.</p>

<p><strong>Cách tính phân vị (và vì sao các công cụ có thể lệch nhẹ):</strong> Trong các demo Node.js của bài này, hàm <code>summarize()</code> dùng định nghĩa <strong>xếp hạng gần nhất (nearest-rank)</strong> — sắp xếp toàn bộ <code>n</code> mẫu và lấy đúng mẫu ở vị trí <code>ceil((p / 100) * n) - 1</code>. Ngược lại, <strong>Grafana k6</strong> dùng nội suy tuyến tính giữa hai hạng kề nhau, <strong>Prometheus <code>histogram_quantile()</code></strong> nội suy tuyến tính bên trong từng ô histogram tích luỹ <code>le</code>, còn <strong>ApacheBench (<code>ab</code>)</strong> làm tròn mọi phân vị in ra thành số mili-giây nguyên (nên <code>11,6 ms</code> in ra là <code>12 ms</code>). Vì vậy số đo giữa các công cụ trên cùng một tải có thể lệch nhau chút ít; khi so sánh trước–sau luôn dùng <em>cùng một công cụ và cùng cách tính</em>.</p>

<div class="note-ct"><p><strong>Bài học thật trên cuongthai.com:</strong> Với kiến trúc Cloudflare → nginx → Docker Compose trên một VPS 6 GB của cuongthai.com, Cloudflare sẽ chủ động cắt bất kỳ request nào kéo dài quá khoảng <strong>100–125 giây</strong> bằng lỗi HTTP <code>524</code>. Vì vậy các tác vụ AI chạy lâu không thể giữ trong một request chờ đồng bộ mà phải đi qua luồng stream hoặc chạy nền. Ngay cả khi dùng stream, một lần đo thật trên cổng LLM còn lộ ra hiện tượng "stream giả": cổng trả hàng trăm mẩu chữ trong <em>cùng một mili-giây</em> — giao thức đúng là stream nhưng người dùng vẫn nhìn màn hình đơ hoàn toàn cho tới khi đuôi xử lý xong mới ộc chữ ra một cục.</p></div>

<h3>3. Tuyệt đối không cộng và không lấy trung bình các phân vị (Demo 1B)</h3>
<p>Khi chạy load test thực tế, bạn sẽ liên tục gặp tình huống có nhiều bảng số liệu rời rạc: hệ thống có 3 instance backend sau load balancer, bài test chạy qua 4 cửa sổ 1 phút, hoặc một API chạy 2 bước nối tiếp (kiểm tra đăng nhập rồi truy vấn PostgreSQL). Mỗi phần đều in ra một con số <code>p99</code>. Phản xạ quen tay của người mới là mở Excel lên, <strong>lấy trung bình cộng các <code>p99</code></strong> hoặc <strong>cộng <code>p99</code> từng bước lại</strong>. Cả hai phép tính này đều SAI về mặt toán học — và có thể che giấu một sự cố nghiêm trọng đi hơn 10 lần.</p>

<p>Ta hãy chứng minh trực tiếp cả 3 sai lầm đó ở Phần B của tệp <code>chay/perf-1-1-do-tre/01-tail-amp-and-percentile-math.mjs</code>:</p>
<pre><code class="language-javascript"><span class="tok-comment">// Phần B1: 3 instance backend nhận tải không đều, trong đó Instance C bị nghẽn</span>
const instA = Array.from({ length: 8000 }, () =&gt; 10 + rng() * 16);   <span class="tok-comment">// khoẻ</span>
const instB = Array.from({ length: 1500 }, () =&gt; 18 + rng() * 35);   <span class="tok-comment">// vừa</span>
const instC = Array.from({ length: 500 }, () =&gt; 400 + rng() * 800);  <span class="tok-comment">// nghẽn nặng</span>

const allInst = [...instA, ...instB, ...instC];
const sA = summarize(instA), sB = summarize(instB), sC = summarize(instC);
const sAll = summarize(allInst);

const meanOfP99 = (sA.p99 + sB.p99 + sC.p99) / 3;
const weightedMeanOfP99 =
  (sA.p99 * sA.n + sB.p99 * sB.n + sC.p99 * sC.n) / sAll.n;</code></pre>
<p>Đo trên máy soạn (macOS arm64, Node v26.8.1, một lần chạy):</p>
<div class="out">=== PHAN B1: KHONG DUOC LAY TRUNG BINH CAC PHAN VI (3 INSTANCE LECH TAI) ===
Instance A (n=8000, khoe):    p50=18.1ms | p95=25.2ms | p99=25.9ms
Instance B (n=1500, vua):     p50=36.0ms | p95=51.3ms | p99=52.7ms
Instance C (n= 500, nghen):   p50=828.4ms | p95=1154.5ms | p99=1189.5ms
-&gt; Trung binh cong 3 p99 (SAI):            422.7ms
-&gt; Trung binh co trong so 3 p99 (VAN SAI): 88.1ms
-&gt; p99 THAT khi gop 10,000 mau (DUNG):     1027.6ms
-&gt; p95 THAT khi gop 10,000 mau (DUNG):     53.0ms

=== PHAN B2: KHONG DUOC TRUNG BINH p99 QUA CAC CUA SO THOI GIAN ===
p99 tung phut: min1=26.9ms | min2=26.9ms | min3=26.8ms | min4(spike)=1081.2ms
-&gt; Trung binh 4 p99 (SAI, che mat spike):  290.5ms
-&gt; p99 THAT cua ca 4 phut (12,000 mau):    1030.8ms

=== PHAN B3: KHONG DUOC CONG PHAN VI p99(A) + p99(B) ===
Buoc A (Auth): p99=228.3ms | Buoc B doc lap (DB): p99=282.6ms
-&gt; Cong tay p99(A) + p99(B_doc_lap) (SAI):         510.9ms
-&gt; p99(A + B) THAT khi A, B doc lap:               308.2ms (nho hon tong)
Buoc B tuong quan (chung nut that): p99=276.6ms | Tong p99(A)+p99(B_corr)=504.9ms
-&gt; p99(A + B) THAT khi A, B cung dinh nut that:    520.7ms (tham chi vuot tong!)</div>

<p>Đọc từng khối kết quả trên để thấy độ nguy hiểm của phép tính ngây thơ:</p>
<ul>
<li><strong>Phần B1 (gộp 3 instance):</strong> Instance C nhận 500 request (chiếm 5% tổng số 10.000 request) và tất cả đều chậm từ 400 đến 1.200 ms. Vì 1% chậm nhất toàn cụm (100 request) nằm gọn <em>hoàn toàn</em> trong Instance C, <code>p99</code> thật của cả cụm là <strong><code>1.027,6 ms</code></strong>. Nếu lấy trung bình cộng 3 con số <code>p99</code>, bạn ra <code>422,7 ms</code> (lệch 2,4 lần). Tệ hơn nữa, nếu lấy trung bình có trọng số theo số lượng request, bạn ra <strong><code>88,1 ms</code> — thấp hơn sự thật tới 11,7 lần!</strong></li>
<li><strong>Phần B2 (gộp 4 cửa sổ 1 phút):</strong> 3 phút đầu êm ả (~27 ms), phút thứ 4 dính đợt tăng đột biến (spike) kéo 20% request lên 700–1.100 ms. Lấy trung bình 4 con số <code>p99</code> ra <code>290,5 ms</code>, che khuất hoàn toàn <code>p99</code> thật của cả 4 phút là <strong><code>1.030,8 ms</code></strong>.</li>
<li><strong>Phần B3 (cộng phân vị hai bước nối tiếp):</strong> Khi bước A (Auth, <code>p99 = 228,3 ms</code>) và bước B (CSDL, <code>p99 = 282,6 ms</code>) chậm độc lập nhau, cộng tay hai <code>p99</code> cho ra <code>510,9 ms</code>, còn <code>p99(A + B)</code> thật chỉ là <code>308,2 ms</code> (vì rất hiếm khi cùng một request xui ở cả hai bước một lúc). Ngược lại, khi cả hai bước cùng chia sẻ một nút thắt (tương quan dương), <code>p99(A + B)</code> thật nhảy lên <code>520,7 ms</code> — <em>thậm chí lớn hơn</em> cả tổng <code>504,9 ms</code>! Kết luận: <code>p99(A + B)</code> vừa không bằng, vừa không hề bị chặn trên bởi <code>p99(A) + p99(B)</code>. Tổng <code>p99(A) + p99(B)</code> chỉ là một xấp xỉ thô khi hai bước gần như hoàn toàn tương quan dương, chứ không phải cận trên chặt về toán học — vì vậy luôn đo trực tiếp <code>p99</code> của tổng thời gian trên từng request đầu-cuối (end-to-end).</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Cả trung bình cộng lẫn trung bình có trọng số của các <code>p99</code> đều sai (và ở Demo 1B1 bản có trọng số còn lệch xa hơn: 88,1 vs 1.027,6 ms).</strong> Rất nhiều lập trình viên thấy trung bình cộng 3 <code>p99</code> có vẻ không công bằng nên "chữa" bằng cách nhân trọng số theo lưu lượng từng server. Phép trung bình có trọng số đơn giản là kéo kết quả về phía instance chiếm nhiều lưu lượng nhất, nên nó có thể thấp hơn hoặc cao hơn sự thật tuỳ cấu hình — và ở Demo 1B1, cách "chữa" đó kéo con số báo cáo từ <code>422,7 ms</code> tụt xuống tận <code>88,1 ms</code> trong khi <code>p99</code> thật là <code>1.027,6 ms</code>! Lý do: phân vị là <em>vị trí xếp hạng</em> trong một mảng đã sắp xếp, không phải đại lượng cộng tuyến tính. Chỉ có ba cách gộp phân vị đúng: (1) gom toàn bộ mẫu thô lại rồi sắp xếp tính một lần, (2) cộng các ô histogram tích luỹ trước rồi mới nội suy phân vị sau cùng (như <a href="/courses/observability-monitoring/learn?lessonSlug=obs-4-3-histogram">Observability 4.3</a>), hoặc (3) dùng <strong>HDR Histogram</strong> (High Dynamic Range Histogram — cấu trúc histogram dải động rộng cho phép gộp giữa nhiều máy phát tải mà giữ độ chính xác cao).</p></div>

<h3>4. Đo phía client vs phía server — và độ trễ biến hình theo bậc tải (Demo 2)</h3>
<p>Đây là cuộc tranh cãi kinh điển nhất giữa backend và QA/frontend mỗi lần chạy load test: lập trình viên backend mở log Express hoặc bảng Grafana server lên và nói: <em>"API bên mình <code>p99</code> có 18 ms thôi, không hề chậm!"</em> Trong khi đó, máy phát tải (hoặc trình duyệt khách hàng) lại báo <code>p99 = 128 ms</code> (thậm chí vài giây dưới hàng đợi production thật). Ai đang nói dối?</p>
<p><strong>Không ai nói dối cả — hai bên đang bấm đồng hồ ở hai đoạn đường hoàn toàn khác nhau.</strong> Hãy mổ xẻ trọn đường đi của một request HTTP trên kiến trúc thật của cuongthai.com:</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">1. Trình duyệt / Máy phát tải</span><span class="lz-v"><strong>Đồng hồ Client bắt đầu bấm ở đây.</strong> Phân giải DNS, bắt tay TCP 3 bước, bắt tay TLS (nếu không tái dùng kết nối keep-alive). <em>Server thấy 0 ms ở đoạn này.</em></span></div>
<div class="lz-layer"><span class="lz-k">2. Mạng Internet &amp; Cloudflare</span><span class="lz-v">Gói tin chạy qua Wi-Fi/4G tới biên Cloudflare rồi vòng về VPS gốc. <em>Server thấy 0 ms ở đoạn này.</em></span></div>
<div class="lz-layer"><span class="lz-k">3. nginx &amp; Hàng đợi socket HĐH</span><span class="lz-v">nginx chuyển tiếp request; khi backend đang bận, request nằm chờ trong hàng đợi TCP accept của nhân hệ điều hành hoặc hàng đợi upstream của nginx (xem <a href="/courses/nginx/learn?lessonSlug=nginx-6-3-gia-cua-bat-tay">Nginx 6.3</a> và <a href="/courses/performance-load-testing/learn?lessonSlug=perf-10-4-mang-nginx">Bài 10.4</a>). <em>Handler thấy 0 ms.</em></span></div>
<div class="lz-layer"><span class="lz-k">4. Hàng đợi Event Loop / Thread Pool</span><span class="lz-v">Bên trong Node.js (vòng lặp sự kiện đơn luồng) hoặc Tomcat (nhóm luồng worker), request phải xếp hàng chờ tác vụ chặn phía trước chạy xong. <em>Đồng hồ handler VẪN CHƯA BẤM!</em></span></div>
<div class="lz-layer"><span class="lz-k">5. Thân Handler + CSDL/Redis</span><span class="lz-v"><strong>Đồng hồ Server CHỈ đo đoạn này:</strong> từ lúc bước vào route Express/Spring (gọi PostgreSQL/Redis) cho tới lệnh <code>res.end()</code>.</span></div>
<div class="lz-layer"><span class="lz-k">6. Gửi phản hồi về Client</span><span class="lz-v">Dữ liệu đi ngược qua nginx → Cloudflare → mạng khách cho tới khi client đọc xong byte cuối cùng. <strong>Đồng hồ Client dừng ở đây.</strong></span></div>
</div>

<p>Thủ phạm vô hình nằm ở Tầng 3 và Tầng 4: <strong>độ trễ xếp hàng (queueing delay)</strong>. Khi máy chủ còn rảnh, hàng đợi trống trơn nên <code>độ trễ client ≈ độ trễ server + RTT mạng</code>. Nhưng ngay khi lưu lượng vượt quá tốc độ xử lý tức thời, request xếp hàng <em>trước cửa</em> handler nên đồng hồ trong code không hề hay biết.</p>

<p>Ta hãy nhìn tận mắt hiện tượng này bằng một server Node.js thật chạy ở tiến trình con riêng trên <code>127.0.0.1:19711</code> (<code>chay/perf-1-1-do-tre/02-client-vs-server-stepped-load.mjs</code>). API <code>GET /api/rooms</code> của LabFlow mini có 95% request đọc nhanh (~0,4 ms CPU), chỉ 5% rơi vào nhánh tính toán đồng bộ nặng (~18 ms CPU). Server tự ghi thời gian chạy handler (<code>Srv p50</code>, <code>Srv p99</code>) đồng thời tự đo <strong>độ trễ vòng lặp sự kiện (event loop lag)</strong> bằng <code>perf_hooks.monitorEventLoopDelay()</code> (<code>EL p99</code>). Trước mỗi bậc tải <code>c = 1, 4, 12, 24, 48</code>, máy phát tải làm nóng <em>song song</em> đủ <code>c</code> kết nối keep-alive (loại trừ ngoại lai khởi động nguội TCP/SYN bị nhầm với xếp hàng), rồi bơm 800 request theo <strong>mô hình đóng</strong> và ghi lại: độ trễ đầu-cuối (<code>Cli avg/p50/p95/p99</code>), chỉ báo thô <code>Gap p99 = Cli p99 - Srv p99</code>, và phân vị độ trễ xếp hàng+mạng đo đúng trên từng request <code>Q p99 = p99(clientMs - X-Server-Handler-Ms)</code>:</p>
<pre><code class="language-javascript"><span class="tok-comment">// Handler phía server, đo event loop lag và tính hàng đợi theo từng request trong 02-client-vs-server-stepped-load.mjs</span>
import { performance, monitorEventLoopDelay } from &#39;node:perf_hooks&#39;;

const eld = monitorEventLoopDelay({ resolution: 1 }); <span class="tok-comment">// Tự đo độ trễ event loop Node.js (ms = ns / 1e6)</span>
eld.enable();
<span class="tok-comment">// Đọc p99 lag sau mỗi bậc tải: const elLagP99 = eld.percentile(99) / 1e6;</span>

const server = http.createServer((req, res) =&gt; {
  const t0 = performance.now(); <span class="tok-comment">// Đồng hồ Server chỉ bấm SAU KHI thoát hàng đợi socket &amp; event loop</span>
  seq++;
  const isHeavy = seq % 20 === 0;
  const checksum = isHeavy ? burnCpuMs(18) : burnCpuMs(0.4);
  const body = JSON.stringify({ ok: true, room: &#96;LAB-&#36;{(seq % 12) + 1}&#96;, heavy: isHeavy, checksum: checksum &amp; 0xff });
  const handlerMs = performance.now() - t0;
  handlerTimes.push(Number(handlerMs.toFixed(3)));
  res.writeHead(200, { &#39;Content-Type&#39;: &#39;application/json&#39;, &#39;X-Server-Handler-Ms&#39;: handlerMs.toFixed(3) });
  res.end(body);
});

<span class="tok-comment">// Phía client tính hiệu theo từng request rồi mới lấy p99 (Q p99):</span>
<span class="tok-comment">// queueLatencies.push(Math.max(0, r.clientMs - r.srvMs));</span></code></pre>
<p>Đo trên máy soạn (macOS arm64, Node v26.8.1, một lần chạy trên loopback <code>127.0.0.1:19711</code>, mô hình tải đóng sau khi làm nóng song song đủ <code>c</code> kết nối keep-alive — máy bạn sẽ ra con số cụ thể khác nhưng quy luật tách đôi giữa Client và Server y hệt):</p>
<div class="out">May chu LabFlow mini: 127.0.0.1:19711 (tien trinh con rieng, HTTP keep-alive)
Mo hinh tai: DONG (closed model, 800 req/bac sau warm-up song song du c ket noi)
Hanh vi API: 95% doc nhanh (~0.4ms CPU), 5% nhanh dong bo nang (~18ms CPU)
Chu thich: Gap p99 = Cli p99 - Srv p99 (chi bao tho); Q p99 = p99(clientMs - X-Server-Handler-Ms); EL p99 = event loop lag

Bac    |   RPS | Cli avg | Cli p50 | Cli p95 | Cli p99 | Srv p50 | Srv p99 | Gap p99 |   Q p99 | EL p99 | Err
-------+-------+---------+---------+---------+---------+---------+---------+---------+---------+--------+----
c=1    |   636 |    1.55 |    0.62 |    2.95 |   18.46 |    0.40 |   18.01 |    0.44 |    1.19 |  18.92 |   0
c=4    |   751 |    5.24 |    1.39 |   20.32 |   20.49 |    0.40 |   18.01 |    2.48 |   20.04 |  19.17 |   0
c=12   |   763 |   15.44 |   22.28 |   27.02 |   27.34 |    0.40 |   18.01 |    9.33 |   26.85 |  22.74 |   0
c=24   |   764 |   30.69 |   27.49 |   45.44 |   72.35 |    0.40 |   18.01 |   54.34 |   55.12 |  45.38 |   0
c=48   |   763 |   60.53 |   55.45 |   73.26 |  128.18 |    0.40 |   18.01 |  110.18 |  127.71 |  73.27 |   0</div>

<p>Hãy dừng lại đọc từng cột trong bảng trên — đó là năm bài học xương máu bạn sẽ dùng suốt sự nghiệp:</p>
<ol>
<li><strong>Đồng hồ server đứng im như tượng:</strong> từ <code>c = 1</code> cho tới <code>c = 48</code>, <code>Srv p50</code> giữ nguyên <code>0,40 ms</code> và <code>Srv p99</code> giữ nguyên <code>18,01 ms</code>. Bản thân code bên trong handler không hề chạy chậm đi dù chỉ 1 mili-giây!</li>
<li><strong>Thông lượng (RPS) chạm trần rất sớm:</strong> trung bình mỗi request tốn <code>0,95 × 0,4 ms + 0,05 × 18 ms = 1,28 ms</code> CPU, nên một luồng Node.js không thể vượt quá <code>1000 / 1,28 ≈ 781 RPS</code>. Đúng như tính toán, RPS chững lại quanh <code>751–764 RPS</code> ngay từ bậc <code>c = 4</code>.</li>
<li><strong>Tăng thêm độ đồng thời khiến độ trễ phình thẳng theo <code>c × 1,28 ms</code>:</strong> nhờ đã làm nóng song song đủ <code>c</code> kết nối trước khi bấm giờ, độ trễ trung bình mô hình đóng khớp sát <code>c × 1,28 ms</code> (<code>5,24</code>; <code>15,44</code>; <code>30,69</code>; <code>60,53 ms</code> ở <code>c = 4, 12, 24, 48</code>). Đồng thời, <code>Cli p99</code> leo từ <code>18,46 ms</code> (<code>c = 1</code>) lên <code>72,35 ms</code> (<code>c = 24</code>) và <strong><code>128,18 ms</code> ở <code>c = 48</code></strong> — cao gấp hơn 7 lần con số <code>18,01 ms</code> mà đồng hồ handler ghi nhận! (Cũng thấy ngay tầm quan trọng của bước làm nóng song song: nếu mở đồng loạt 48 kết nối TCP nguội mà không làm nóng, vài request đầu rất dễ dính cú ngoại lai ~1 giây do truyền lại SYN hoặc khởi tạo socket phía client, hoàn toàn không phải xếp hàng ở handler.)</li>
<li><strong><code>Gap p99</code> chỉ là chỉ báo thô — muốn đo đúng độ trễ xếp hàng phải tính <code>Q p99</code> theo từng request:</strong> phép tính <code>Gap p99 = Cli p99 - Srv p99</code> thực chất là trừ hai phân vị của hai tập mẫu khác nhau — đúng kiểu phép tính toán học mà Mục 3 đã cấm. Nó chỉ dùng làm chỉ báo thô cho thấy có hàng đợi, <em>không phải</em> độ trễ xếp hàng đo được. Hãy nhìn dòng <code>c = 4</code>: <code>Gap p99</code> chỉ báo <code>2,48 ms</code>, nhưng khi trừ ngay trên từng request bằng header <code>X-Server-Handler-Ms</code> đã có sẵn (<code>clientMs - X-Server-Handler-Ms</code>) rồi lấy phân vị của hiệu đó, <code>Q p99</code> thật lên tới <strong><code>20,04 ms</code></strong> (các request nhẹ 0,4 ms phải xếp hàng chờ sau một cú chặn 18 ms). Khi kiểm soát được cả hai đầu, luôn ưu tiên đo <code>Q p99</code> theo từng request.</li>
<li><strong>Dùng <code>monitorEventLoopDelay()</code> để khoanh đúng tầng hàng đợi:</strong> đặt <code>EL p99</code> (độ trễ vòng lặp sự kiện trong Node.js) cạnh <code>Q p99</code> giúp tách rạch ròi phần xếp hàng <em>trong Node.js</em> khỏi phần xếp hàng ở socket HĐH / nginx / mạng. Ở <code>c = 48</code>, <code>EL p99 = 73,27 ms</code> trong tổng <code>Q p99 = 127,71 ms</code> — chứng minh hơn một nửa thời gian chờ vô hình nằm ngay trên event loop Node.js, phần còn lại nằm ở hàng đợi socket HĐH và lập lịch I/O.</li>
</ol>

<p><strong>Mô hình tải đóng vs tải mở (và lỗi bỏ sót đồng bộ — coordinated omission):</strong> Demo 2 chạy trên <code>127.0.0.1</code> (mạng gần như 0 ms) theo <strong>mô hình tải đóng (closed model)</strong> — gồm đúng <code>c</code> luồng cố định, mỗi luồng phải chờ xong phản hồi cũ mới gửi request mới. Khi server chậm đi, máy phát tải đóng tự động gửi chậm theo nên hàng đợi bị chốt trần quanh <code>c / RPS</code>, gây ra hiện tượng <strong>bỏ sót đồng bộ (coordinated omission)</strong> (công cụ ngừng bơm tải đúng lúc server kẹt, che giấu lượng khách thật sẽ dồn ứ). Ngoài Internet thật — <strong>mô hình tải mở (open model)</strong>, nơi người dùng vẫn đổ tới theo nhịp đều bất kể server chậm đi (học sâu ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-5-coordinated-omission">Bài 1.5</a> và <a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-2-mo-dong">Bài 2.2</a>) — hàng đợi không dừng lại êm ái ở 60–128 ms mà sẽ phình vô hạn.</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">So hai đồng hồ</span><span class="lz-d">Đặt <code>Client p99</code> từ máy phát tải ngay cạnh <code>Server p99</code> từ ứng dụng trong cùng một lượt chạy (và ghi <code>Q p99</code> theo từng request nếu có thể).</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Cả hai cùng cao?</span><span class="lz-d">Nếu <code>Server p99</code> đã cao, nút thắt nằm bên trong handler: truy vấn SQL, gọi dịch vụ ngoài, hoặc CPU/GC của app.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Server thấp, Client cao?</span><span class="lz-d">Kiểm <code>monitorEventLoopDelay()</code> (Node) hoặc hàng đợi thread pool trước, rồi mới tới backlog nginx/TCP, bắt tay TLS hoặc máy phát tải bị bão hoà.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Sửa 1 thứ, đo lại</span><span class="lz-d">Chỉ sửa đúng một thay đổi và kiểm chứng cả <code>Client p99</code> lẫn <code>Q p99</code> theo từng request thực sự co lại.</span></div>
</div>

<h3>5. Đo trước → Sửa sau → Đo lại trên đuôi phân phối bằng ApacheBench (Demo 3) và bản k6 tương đương</h3>
<p>Không bao giờ kết luận "sửa kiểu này sẽ nhanh hơn" mà thiếu số đo trước–sau trên cùng một tải — và càng không được "ăn gian" trong bài đo bằng cách xoá bỏ luôn phần công việc nặng. Ở Demo 2, chỉ có 5% request rơi vào nhánh đồng bộ nặng 18–20 ms nhưng lại làm tắc cả vòng lặp sự kiện Node.js và kéo vạ lây 95% request nhẹ phía sau (cơ chế đã chứng minh bằng số ở <a href="/courses/nodejs/learn?lessonSlug=nodejs-2-4-chan-event-loop">Node.js 2.4 — Chặn event loop</a>).</p>
<p>Ta hãy kiểm chứng một <strong>bản sửa thật</strong> bằng <strong>ApacheBench (<code>ab</code> 2.3)</strong> chạy thật đánh vào server tiến trình con trên <code>127.0.0.1:19712</code> (<code>chay/perf-1-1-do-tre/03-before-after-ab-tail.mjs</code>):</p>
<ul>
<li><strong>Trước sửa (<code>--before</code>):</strong> 95% lượt gọi <code>/api/rooms</code> đọc cache ~0,3 ms; 5% tính lại bản tóm tắt nặng 20 ms đồng bộ ngay trên vòng lặp sự kiện chính (40 lần tính trực tiếp trong 800 request).</li>
<li><strong>Sau sửa (<code>--after</code>):</strong> vẫn chạy <em>đúng công việc nặng 20 ms đó</em>, nhưng đẩy hẳn sang một luồng <code>node:worker_threads</code> thật để làm mới cache JSON trong RAM mỗi 40 ms ở nền. Luồng HTTP chính chỉ đọc bản cache mới nhất (~0,3 ms) mà không bị chặn, trong khi worker vẫn thật sự đốt CPU tính toán song song ở nền!</li>
</ul>

<pre><code class="language-javascript"><span class="tok-comment">// Trích chay/perf-1-1-do-tre/03-before-after-ab-tail.mjs</span>
<span class="tok-comment">// AFTER: worker_threads thật chạy burnCpuMs(20) mỗi 40 ms ở nền và cập nhật cachedSummary</span>
const worker = new Worker(workerCode, { eval: true }); <span class="tok-comment">// chạy burnCpuMs(20) mỗi 40 ms ngoài luồng chính</span>
worker.on(&#39;message&#39;, ({ revision, checksum }) =&gt; {
  cacheRevision = revision;
  cachedSummary = buildPayload(revision, checksum);
});

<span class="tok-comment">// Chạy đúng cùng lệnh ApacheBench vào hai chế độ --before và --after trên 127.0.0.1:19712</span>
const abOut = execFileSync(
  &#39;/usr/sbin/ab&#39;,
  [&#39;-q&#39;, &#39;-n&#39;, &#39;800&#39;, &#39;-c&#39;, &#39;32&#39;, &#39;-k&#39;, &#96;http://&#36;{HOST}:&#36;{PORT}/api/rooms&#96;],
  { encoding: &#39;utf8&#39;, stdio: [&#39;ignore&#39;, &#39;pipe&#39;, &#39;ignore&#39;] }
);</code></pre>
<p>Đo trên máy soạn (macOS arm64, Node v26.8.1, ApacheBench 2.3, một lần chạy — máy bạn sẽ khác con số cụ thể):</p>
<div class="out">Lenh da chay that: /usr/sbin/ab -q -n 800 -c 32 -k http://127.0.0.1:19712/api/rooms
Luu y: ab 2.3 la mo hinh DONG (closed model) va lam tron phan vi theo ms nguyen.

--- KET QUA AB (BEFORE: 5% tinh lai 20ms dong bo tren event loop) ---
ab client:      rps=736.48 | mean=43.450ms | p50=51ms | p90=51ms | p95=52ms | p99=52ms | max=53ms | failed=0
server handler: count=800 | p50=0.3ms | p95=0.33ms | p99=20.02ms | inline_recomputes=40

--- KET QUA AB (AFTER: worker_threads lam moi cache 20ms o nen, handler chi doc cache) ---
ab client:      rps=2664.99 | mean=12.008ms | p50=12ms | p90=12ms | p95=14ms | p99=22ms | max=24ms | failed=0
server handler: count=800 | p50=0.3ms | p95=0.3ms | p99=0.3ms | worker_cache_refreshes=8

SO SANH TRUOC -&gt; SAU: ab client p99 52ms -&gt; 22ms (2.4x thap hon) | RPS 736.48 -&gt; 2664.99 (3.6x)</div>

<table>
<thead>
<tr><th>Chỉ số (<code>ab -n 800 -c 32 -k</code>)</th><th>Trước sửa (5% tính trực tiếp 20 ms)</th><th>Sau sửa (cache <code>worker_threads</code>)</th><th>Thay đổi</th></tr>
</thead>
<tbody>
<tr><td>Server handler <code>p50</code></td><td>0,30 ms</td><td>0,30 ms</td><td>Không đổi (chưa đụng nhánh nhanh)</td></tr>
<tr><td>Server handler <code>p99</code></td><td>20,02 ms</td><td>0,30 ms</td><td><strong>Thấp hơn 66,7×</strong> (8 lần làm mới nền chạy thật ở worker)</td></tr>
<tr><td>Client <code>p50</code> (<code>ab</code>)</td><td>51 ms</td><td>12 ms</td><td><strong>Thấp hơn 4,25×</strong> (hết kẹt hàng đợi!)</td></tr>
<tr><td>Client <code>p95</code> (<code>ab</code>)</td><td>52 ms</td><td>14 ms</td><td><strong>Thấp hơn 3,7×</strong></td></tr>
<tr><td>Client <code>p99</code> (<code>ab</code>)</td><td>52 ms</td><td>22 ms</td><td><strong>Thấp hơn 2,4×</strong></td></tr>
<tr><td>Thông lượng (<code>RPS</code>)</td><td>736,48 req/s</td><td>2.664,99 req/s</td><td><strong>Cao hơn 3,6×</strong></td></tr>
<tr><td>Số request lỗi</td><td>0</td><td>0</td><td>0% lỗi</td></tr>
</tbody>
</table>

<p>Hãy để ý hai chi tiết rất đáng giá trong bảng đối chiếu trên:</p>
<ol>
<li><strong>Đẩy đúng 5% phần việc nặng ra khỏi event loop giúp người dùng trung vị nhanh hơn 4,25 lần (dưới tải đóng <code>c = 32</code>):</strong> nhánh nhanh 95% phía server vẫn y nguyên <code>0,30 ms</code>, và luồng worker đã thật sự chạy xong 8 chu kỳ làm mới 20 ms trong ~300 ms đo tải, nhưng <code>ab client p50</code> vẫn tụt từ <code>51 ms</code> xuống <code>12 ms</code> và <code>p95</code> tụt từ <code>52 ms</code> xuống <code>14 ms</code>. Cần ghi nhớ rõ ngữ cảnh mô hình đóng: con số <code>p50 = 51 ms</code> ở chế độ BEFORE gắn trực tiếp với <code>c = 32</code> cố định (<code>p50 ≈ mean ≈ c / RPS = 32 / 736,48 ≈ 43,5 ms</code>). Với <strong>mô hình tải mở</strong> (nhịp request đổ tới không đổi dù server chậm đi), hàng đợi sẽ tăng mãi không dừng thay vì chốt gọn ở ~51 ms.</li>
<li><strong>Vì sao ở chế độ AFTER, <code>server handler p99 = 0,3 ms</code> mà <code>ab client p50 = 12 ms</code> và <code>p99 = 22 ms</code>?</strong> Thứ nhất, 32 kết nối đồng thời vẫn phải thay phiên nhau đi qua 1 vòng lặp sự kiện Node.js (<code>32 × 0,3 ms ≈ 9,6 ms</code> cộng chi phí HTTP — chính là <strong>định luật Little</strong> mà ta sẽ đo thật ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-2-thong-luong">Bài 1.2</a>). Thứ hai, vì <code>ab</code> không có bước warm-up trước và worker thật vẫn đang chạy nền, gửi thông điệp và cấp phát JSON cập nhật cache, cái đuôi nhỏ <code>p99 = 22 ms</code> phản ánh trung thực chi phí song song ngoài đời — khác hẳn kiểu giả lập xoá trắng phần việc nặng.</li>
</ol>

<p>Nhớ một lưu ý quan trọng về <code>ab</code>: ApacheBench là công cụ theo <strong>mô hình tải đóng</strong> (mỗi kết nối đợi phản hồi xong mới gửi tiếp) và làm tròn phân vị theo mili-giây nguyên, nên rất tiện để kiểm tra nhanh trên <code>127.0.0.1</code> nhưng dễ dính lỗi bỏ sót đồng bộ (coordinated omission) khi gặp đợt chậm thật (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-5-coordinated-omission">Bài 1.5</a>). Trên máy bạn đã cài <strong>Grafana k6</strong> (dựng từ <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-3-cai-lab">Bài 0.3</a>), dưới đây là kịch bản k6 tương đương có ngưỡng chặn <code>p(95)</code>/<code>p(99)</code> và tỉ lệ lỗi <em>(đoạn này không chạy trong bài — cần cài k6 trên máy bạn; hành vi tương đương đã chạy thật bằng Node và <code>ab</code> ở Demo 2 &amp; Demo 3 phía trên)</em>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// labflow-latency-check.js — Kịch bản Grafana k6 tương đương (chạy trên máy có cài k6)</span>
import http from &#39;k6/http&#39;;
import { check } from &#39;k6&#39;;

export const options = {
  vus: 32,             <span class="tok-comment">// vus + duration = MÔ HÌNH ĐÓNG (giống ab -c 32)</span>
  duration: &#39;15s&#39;,     <span class="tok-comment">// muốn MÔ HÌNH MỞ (giữ cố định nhịp đến), dùng executor: &#39;constant-arrival-rate&#39; (Bài 2.2)</span>
  thresholds: {
    http_req_failed: [&#39;rate&lt;0.01&#39;],               <span class="tok-comment">// luôn khoá tỉ lệ lỗi cạnh độ trễ</span>
    http_req_duration: [&#39;p(95)&lt;30&#39;, &#39;p(99)&lt;50&#39;],  <span class="tok-comment">// độ trễ client đầu-cuối (ms)</span>
    http_req_waiting: [&#39;p(99)&lt;45&#39;],               <span class="tok-comment">// TTFB: thời gian chờ hàng đợi + backend trước byte đầu tiên</span>
  },
};

export default function () {
  const res = http.get(&#39;http://127.0.0.1:19712/api/rooms&#39;);
  check(res, { &#39;status is 200&#39;: (r) =&gt; r.status === 200 });
}</code></pre>
<p>Hãy chú ý hai điểm quan trọng ở kịch bản k6 trên: thứ nhất, cấu hình <code>vus: 32</code> kèm <code>duration: &#39;15s&#39;</code> vẫn là <strong>mô hình tải đóng</strong> (mỗi người dùng ảo chờ nhận phản hồi xong mới gửi vòng tiếp, giống <code>ab -c 32</code>); khi cần <strong>mô hình tải mở</strong> giữ nhịp gửi không đổi bất chấp server chậm, phải đổi sang executor <code>constant-arrival-rate</code> (sẽ học kỹ ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-2-mo-dong">Bài 2.2</a>). Thứ hai, k6 tự tách sẵn <code>http_req_waiting</code> (TTFB — thời gian chờ byte đầu tiên, gồm hàng đợi + xử lý backend) khỏi <code>http_req_duration</code> (gửi + chờ + nhận toàn bộ body). Ta sẽ học sâu về threshold và chỉ số tự định nghĩa trong k6 ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-3-3-threshold">Bài 3.3</a> và <a href="/courses/performance-load-testing/learn?lessonSlug=perf-3-4-metric-tag">Bài 3.4</a>.</p>

<h3>6. "Nếu… thì sao?" và góc kẻ xấu lợi dụng độ trễ đuôi</h3>
<p>Hãy thử kiểm tra lại tư duy của bạn qua ba tình huống "nếu… thì sao?" rất hay xảy ra ngoài đời và góc nhìn của kẻ tấn công:</p>
<ul>
<li><strong>Nếu bạn chỉ xem <code>p50</code> khi duyệt PR mới?</strong> Một câu truy vấn SQL thiếu chỉ mục chỉ chậm ở 2% tài khoản có nhiều lịch sử nhất (lại thường chính là giảng viên hay khách hàng VIP dùng nhiều nhất!) sẽ lọt qua review nhẹ nhàng và chỉ bùng nổ trên production.</li>
<li><strong>Nếu bạn vẽ <code>p99</code> mà quên tách hoặc đặt cạnh mã lỗi <code>5xx</code>?</strong> Khi PostgreSQL ngắt kết nối, API không còn tốn 80 ms truy vấn nữa mà trả lỗi <code>500</code> ngay sau 2 ms — thế là biểu đồ <code>p99</code> đột nhiên <em>tụt xuống đẹp bất thường</em> đúng lúc web đang chết! Luôn đặt tỉ lệ lỗi cạnh độ trễ và tách riêng đường độ trễ của <code>2xx</code> với <code>5xx</code>.</li>
<li><strong>Nếu có một tiến trình khác chạy chồng trên cùng máy lúc bạn đo?</strong> Trên chính <strong>cuongthai.com</strong>, lỗi <code>Upstream stream ended without a terminal response event</code> từng suýt bị kết luận nhầm là "model AI hỏng" — trước khi kiểm tra lại và phát hiện có một phép đo khác đang chạy chồng tạo tải nền. Luôn dọn sạch môi trường đo và ghi rõ cái gì đang chạy cùng lúc.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Tính <code>p99</code> trên cỡ mẫu quá nhỏ chẳng khác nào tung xúc xắc.</strong> Nếu bạn chỉ gửi 50 request, <code>p99</code> chính là đúng 1 request chậm nhất trong 50 cái đó — chỉ cần dính một lần bắt tay TCP nguội, V8 biên dịch JIT hay một tiến trình nền macOS chạy ngang là số nhảy loạn xạ. Luôn chạy làm nóng (warm-up) trước, gửi tối thiểu vài trăm tới vài nghìn request mới tin <code>p99</code>, và hàng chục nghìn request mới tin <code>p99.9</code>.</p></div>

<p><strong>Góc kẻ xấu — tấn công làm tắc hàng đợi bằng request đắt (algorithmic / resource-exhaustion):</strong> Kẻ xấu không cần thuê dàn botnet khổng lồ băng thông hàng chục Gbps để làm tê liệt trải nghiệm người dùng của bạn. Ngay trong mô phỏng nhẹ của Demo 2, chỉ cần <strong>5% request đắt 18 ms</strong> đã đẩy <code>Cli p99</code> của người dùng lên <code>72,35 ms</code> ở <code>c = 24</code> và <code>128,18 ms</code> ở <code>c = 48</code> (gấp 4–7 lần mốc <code>18 ms</code> của handler). Ngoài production, khi đầu vào độc hại kích hoạt những thao tác kéo dài hàng giây tới vài chục giây — như tìm kiếm không giới hạn trang, payload JSON phình to, đổi tham số query ngẫu nhiên để né cache, hoặc biểu thức chính quy (regex) gây treo CPU — trên cùng vòng lặp sự kiện hoặc connection pool CSDL dưới mô hình tải mở, hàng đợi sẽ phình lớn tới khi khách gặp lỗi hết giờ ở cổng biên (như HTTP <code>524</code> sau ~100–125 giây trên Cloudflare; lưu ý ngưỡng hết giờ hàng chục giây này chỉ xảy ra khi thao tác độc thật sự kéo dài hàng giây/chục giây hoặc hàng đợi dồn ứ không giới hạn, không rút ra trực tiếp từ bài đo 18 ms của Demo 2).</p>
<p><strong>Một hướng khác ở tầng kết nối — Slowloris:</strong> Tách biệt với việc đốt CPU/CSDL làm tắc vòng lặp sự kiện, kiểu tấn công kết nối chậm như <strong>Slowloris</strong> gửi rỉ rả từng mẩu header HTTP để giữ cạn khe kết nối của proxy/web server chứ không phải đánh vào đuôi event loop (bạn sẽ học kỹ cơ chế và cách chặn Slowloris ở <a href="/courses/ddos-protection/learn?lessonSlug=ddos-4-2-slowloris">Chống DDoS 4.2</a> khi bài hoàn thiện).</p>
<p><strong>Cách phòng:</strong> đặt timeout chặt theo tầng (timeout CSDL &lt; timeout app &lt; timeout nginx &lt; timeout CDN), giới hạn kích thước trang và dung lượng body, tách đường xử lý nặng/báo cáo sang pool hoặc hàng đợi nền riêng (mẫu vách ngăn — bulkhead), áp rate limit chặt cho endpoint tốn tài nguyên, và đặt cảnh báo theo <code>Client p99</code> + tỉ lệ lỗi <code>5xx</code> thay vì trung bình. Đồng thời luôn giữ rào an toàn pháp lý từ <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-2-an-toan">Bài 0.2</a>: chỉ đo tải trên <code>127.0.0.1</code> hoặc hệ thống của mình có phê duyệt rõ ràng.</p>

<h3>Ở công ty làm thế nào</h3>
<p>Trong môi trường làm việc thực tế (khi đi OJT ở FPT Software hoặc làm trong đội backend/SRE), đo độ trễ không phải chuyện bấm chạy vài lệnh rồi chụp ảnh màn hình:</p>
<ol>
<li><strong>Chốt ngưỡng đạt/không đạt từ SLO trước khi chạy:</strong> kế hoạch load test gửi tech lead duyệt ghi rõ con số mục tiêu — ví dụ <code>p95 &lt; 150 ms</code>, <code>p99 &lt; 400 ms</code>, <code>5xx &lt; 0,5%</code> ở mức RPS mục tiêu — thay vì ghi mơ hồ "API chạy mượt" (sẽ học cách chuyển SLO thành ngưỡng ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-4-tieu-chi">Bài 2.4</a> và <a href="/courses/observability-monitoring/learn?lessonSlug=obs-9-3-slo-va-toc-do-dot">Observability 9.3</a>).</li>
<li><strong>Chạy trên staging có báo trước và đối chiếu cả hai đồng hồ:</strong> máy phát tải (k6/JMeter/Gatling) ghi phân vị <em>phía client</em>, đồng thời Grafana/Prometheus ghi phân vị <em>phía server</em>, event loop lag và thời gian CSDL. Hễ hai bên lệch nhau là khoanh ngay tầng hàng đợi hoặc mạng ở giữa.</li>
<li><strong>Báo cáo gửi Tech Lead tuyệt đối không trung bình <code>p99</code>:</strong> khi chạy phân tán nhiều máy phát tải, đội kỹ thuật đẩy dữ liệu về cùng kho tập trung (như Prometheus ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-4-4-xuat-so-lieu">Bài 4.4</a>) hoặc gộp HDR Histogram. Khi chạy lặp 3 vòng để loại nhiễu, chọn vòng trung vị kèm Biên bản lần đo (mã commit SHA, cấu hình, cỡ dữ liệu, thời điểm).</li>
<li><strong>Gắn chốt chặn hiệu năng nhẹ (smoke perf) vào CI:</strong> mỗi Pull Request tự động chạy bài đo ngắn có ngưỡng <code>p95</code>/<code>p99</code> cho các route cốt lõi để bắt sớm code chặn event loop hoặc lỗi N+1 trước khi merge; bài chạy tải đầy đủ lên lịch định kỳ trên staging.</li>
<li><strong>Kết hợp số đo phòng lab với đo thực địa (RUM):</strong> mạng trong phòng lab luôn đẹp hơn điện thoại 4G của khách hàng thật, nên đội vận hành theo dõi song song phân vị phòng lab với phân vị thực địa (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-11-2-lab-field">Bài 11.2</a>).</li>
</ol>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
<li><strong>[Intern / Fresher] "Tại sao đo hiệu năng API lại dùng p95, p99 thay vì thời gian phản hồi trung bình (average)?"</strong><br>
<em>Câu trả lời mẫu ngắn:</em> Phân phối độ trễ lệch phải rất mạnh (đa số nhanh, một đuôi nhỏ rất chậm). Trung bình pha loãng các request chậm vào nhóm nhanh và không mô tả người dùng thật nào, còn <code>p95</code>/<code>p99</code> phơi bày đúng phần đuôi chậm mà phiên làm việc nhiều bước của người dùng thật sự hứng chịu.<br>
<em>Câu hỏi đào sâu "vì sao" tiếp theo:</em> "Chỉ có 1% request chậm thì ảnh hưởng gì lớn tới sản phẩm?" → Trình bày hiệu ứng khuếch đại đuôi <code>1 - 0,99^k</code> (trang gọi 20 API thì ~18,2% lượt mở trang bị dính đuôi chậm).<br>
<em>Lỗi trả lời hay gặp:</em> Chỉ nói "trung bình bị ảnh hưởng bởi ngoại lệ (outlier)" mà không giải thích được <em>khuếch đại đuôi</em> và quên nhắc phải đọc kèm <strong>tỉ lệ lỗi</strong>.</li>

<li><strong>[Fresher → 1–2 năm] "Bảng theo dõi phía server báo API p99 = 20 ms, nhưng QA chạy load test và khách thật đều kêu chờ 1,5 giây. Bạn điều tra theo thứ tự nào?"</strong><br>
<em>Câu trả lời mẫu ngắn:</em> Đồng hồ trong handler chỉ đo lúc code đang thực thi. Khoảng chênh 1,48 giây nằm ở phía trước hoặc sau handler: bắt tay TCP/TLS (thiếu keep-alive), hàng đợi proxy Cloudflare/nginx, TCP accept backlog của HĐH, hàng đợi event loop Node.js / thread pool Tomcat, truyền body qua mạng, hoặc chính máy phát tải bị nghẽn. Tôi sẽ kiểm tra CPU/socket của máy phát tải trước, sau đó đối chiếu thời gian upstream của nginx với handler app, rồi soi event loop lag / hàng đợi thread pool.<br>
<em>Câu hỏi đào sâu "vì sao" tiếp theo:</em> "Có khi nào lỗi nằm ở chính máy phát tải không?" → Có; khi CPU hoặc pool socket của máy phát tải bão hoà, đồng hồ client đang đo chính thời gian xếp hàng trên máy phát (học ở Bài 1.5).<br>
<em>Lỗi trả lời hay gặp:</em> Đổ lỗi ngay cho "mạng Wi-Fi nhà khách yếu" mà quên kiểm tra hàng đợi giữa socket và handler trên máy chủ.</li>

<li><strong>[1–2 năm] "Đội bạn chạy 4 worker phát tải (hoặc có 4 pod backend), mỗi bên in ra một con số p99. Có lấy trung bình cộng 4 số đó đưa vào báo cáo không? Vì sao?"</strong><br>
<em>Câu trả lời mẫu ngắn:</em> Không — cả trung bình cộng lẫn trung bình có trọng số của các phân vị đều sai toán học. Nếu 1 pod bị nghẽn nhận 5% lưu lượng ở mức 1.000 ms, lấy trung bình có trọng số sẽ che mất hoàn toàn sự cố dù toàn bộ 1% chậm nhất hệ thống nằm ở pod đó. Cách đúng là gộp mẫu thô, gộp các ô histogram tích luỹ trước, hoặc gộp HDR Histogram rồi mới tính <code>p99</code> một lần.<br>
<em>Câu hỏi đào sâu "vì sao" tiếp theo:</em> "Nếu công cụ hiện tại chỉ xuất ra p99 theo từng phút thì xử lý tạm thế nào?" → Tuyệt đối không lấy trung bình; tạm thời chỉ xem giá trị lớn nhất (max) làm tín hiệu cảnh báo, và phải sửa công cụ sang xuất histogram để gộp đúng.<br>
<em>Lỗi trả lời hay gặp:</em> Trả lời "lấy trung bình có trọng số theo số request của từng pod" — đúng cái bẫy vừa bị bóc trần ở Demo 1B1.</li>

<li><strong>[3+ năm] "Một trang thanh toán gọi song song 15 microservice, mỗi service đều đạt SLO p99 = 100 ms. Trang thanh toán có đạt p99 = 100 ms không? Bạn xử lý bằng kiến trúc nào?"</strong><br>
<em>Câu trả lời mẫu ngắn:</em> Không. Nếu các service chậm độc lập, xác suất ít nhất 1 trong 15 lời gọi vượt 100 ms là <code>1 - 0,99^15 ≈ 14%</code>, nghĩa là ngay ở <code>p90</code> trang đã vượt 100 ms rồi. Hướng xử lý: giảm số lần fan-out (cache/gom dữ liệu), siết <code>p99.9</code> ở từng dịch vụ con, tách đường nặng bằng bulkhead, và với các lệnh đọc bất biến (idempotent) ở quy mô lớn có thể cân nhắc timeout chặt hoặc hedged request rất thận trọng để không gây bão retry.<br>
<em>Câu hỏi đào sâu "vì sao" tiếp theo:</em> "Khi nào cơ chế retry làm độ trễ đuôi tệ hơn thay vì tốt hơn?" → Khi hệ thống đang bão hoà, retry ồ ạt nhân đôi lưu lượng và biến một cú chậm nhẹ thành sập dây chuyền.<br>
<em>Lỗi trả lời hay gặp:</em> Trả lời "có, vì gọi song song nên tổng thời gian là max(100 ms) = 100 ms" — nhầm hằng số cố định với biến ngẫu nhiên ở phân vị 99.</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
<li>Chạy <code>node chay/perf-1-1-do-tre/01-tail-amp-and-percentile-math.mjs</code>. Tự bấm máy kiểm lại <code>1 - Math.pow(0.99, 20)</code> xem có khớp dòng <code>k = 20</code> không; sau đó tạm đổi độ dài <code>instC</code> từ <code>500</code> xuống <code>50</code> (~0,5% tổng số request) rồi chạy lại để thấy vì sao <code>p99</code> cả cụm thay đổi mạnh khi mảnh bị nghẽn tụt xuống dưới 1% tổng tải (nhớ đổi lại <code>500</code> sau khi thử xong).</li>
<li>Chạy <code>node chay/perf-1-1-do-tre/02-client-vs-server-stepped-load.mjs</code> trên máy bạn. Quan sát <code>Srv p99</code> đứng yên quanh <code>18 ms</code> trong khi <code>Cli p99</code>, <code>Q p99</code> đo theo từng request (<code>clientMs - X-Server-Handler-Ms</code>) và độ trễ vòng lặp sự kiện <code>EL p99</code> tăng dần qua các bậc <code>c = 1, 4, 12, 24, 48</code>. So sánh <code>Gap p99</code> với <code>Q p99</code> ở <code>c = 4</code> và <code>c = 12</code> để thấy vì sao trừ hai <code>p99</code> chỉ là chỉ báo thô.</li>
<li>Chạy <code>node chay/perf-1-1-do-tre/03-before-after-ab-tail.mjs</code> (cần có <code>/usr/sbin/ab</code> trên macOS hoặc gói <code>apache2-utils</code> trên Linux; sửa đường dẫn lệnh nếu máy bạn đặt ở nơi khác) và đối chiếu <code>ab client p99</code>, <code>p95</code>, <code>p50</code>, <code>RPS</code> và <code>worker_cache_refreshes</code> giữa hai chế độ <code>before</code> và <code>after</code>.</li>
<li>Mở tệp nhật ký đo <code>perf-log.md</code> từ <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-4-lab">Mốc dự án 0</a> và thêm vào bảng theo dõi của đề tài dự án xuyên suốt bốn cột bắt buộc: <code>Client p99</code>, <code>Server p99</code>, <code>Queue p99</code> đo theo từng request (hoặc chỉ báo thô <code>Gap p99</code> nếu chỉ có dashboard tổng hợp) và <code>Error %</code>.</li>
</ol>
<p><strong>Đạt khi:</strong> Bạn giải thích gọn trong hai câu vì sao trung bình có trọng số của <code>p99</code> ở Phần B1 cho ra số sai lệch lớn, có output chạy thật của <code>02-client-vs-server-stepped-load.mjs</code> cho thấy <code>Cli p99</code>, <code>Q p99</code> theo từng request và <code>EL p99</code> tăng theo bậc tải dù <code>Srv p99</code> đứng yên, và ghi nhận rõ mức giảm của <code>p50</code>, <code>p95</code> lẫn <code>p99</code> giữa <code>before</code> và <code>after</code> kèm lượt làm mới nền <code>worker_threads</code> ở Demo 3.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Percentile / p50, p95, p99 (Phân vị độ trễ)</span><span class="v">Mốc thời gian mà 50%, 95% hoặc 99% số request đã sắp xếp hoàn thành nhanh hơn mức đó.</span></div>
<div class="kv"><span class="k">Tail latency (Độ trễ đuôi)</span><span class="v">Nhóm request chậm nhất ở phần đuôi phân phối (p95, p99, p99.9) thường bị trung bình cộng che khuất.</span></div>
<div class="kv"><span class="k">Tail latency amplification (Khuếch đại độ trễ đuôi)</span><span class="v">Hiện tượng khi một trang gọi k API song song làm xác suất dính đuôi chậm tăng thành 1 - (1 - p)^k.</span></div>
<div class="kv"><span class="k">Client-side latency (Độ trễ phía khách / đầu-cuối)</span><span class="v">Toàn bộ thời gian khách chờ: DNS, TCP/TLS, mạng, mọi hàng đợi, xử lý server và nhận đủ body.</span></div>
<div class="kv"><span class="k">Server-side latency (Độ trễ phía máy chủ / handler)</span><span class="v">Thời gian đo bên trong hàm xử lý của ứng dụng — hoàn toàn mù với mạng và hàng đợi trước handler.</span></div>
<div class="kv"><span class="k">Queueing delay (Độ trễ xếp hàng)</span><span class="v">Thời gian request nằm chờ ở hàng đợi TCP, nginx, event loop hoặc thread pool trước khi được chạy.</span></div>
<div class="kv"><span class="k">HDR Histogram (Histogram dải động rộng)</span><span class="v">Cấu trúc lưu phân phối độ trễ gọn nhẹ, giữ độ chính xác cao và gộp được giữa nhiều máy phát tải.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Trung bình cộng che giấu phần đuôi chậm; khi đo hiệu năng luôn đọc <code>p50</code>, <code>p95</code>, <code>p99</code> đặt cạnh <strong>tỉ lệ lỗi</strong>.</li>
<li>Đuôi 1% ở một API lẻ sẽ biến thành ~18% lượt mở trang bị chậm khi trang gọi song song 20 API (<code>1 - 0,99^k</code>).</li>
<li>Tuyệt đối không lấy trung bình (thường hay có trọng số) các phân vị qua nhiều máy/cửa sổ thời gian, và không cộng <code>p99(A) + p99(B)</code> — hãy gộp mẫu thô hoặc ô histogram trước rồi mới tính phân vị.</li>
<li>Đồng hồ bên trong handler mù hoàn toàn với độ trễ xếp hàng; dưới tải cao, <code>Client p99</code> có thể bỏ xa <code>Server p99</code> gấp nhiều lần (ví dụ 128 ms so với 18 ms ở Demo 2, và còn xa hơn nữa dưới tải mở ngoài production) trong khi bảng server vẫn xanh — hãy kiểm chứng bằng <code>Q p99</code> theo từng request và <code>monitorEventLoopDelay()</code>.</li>
<li>Đẩy đúng 5% nhánh đuôi gây chặn sang cache làm mới nền bằng <code>worker_threads</code> giúp giải phóng hàng đợi event loop và cải thiện mạnh <code>p50</code>, <code>p95</code>, <code>p99</code> cùng RPS — luôn chứng minh bằng đo trước–sau cùng điều kiện tải và ghi rõ mô hình tải đóng hay mở.</li>
<li>Bài tiếp theo (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-2-thong-luong">Bài 1.2</a>): giải mã mối liên hệ giữa thông lượng (RPS), độ đồng thời và độ trễ bằng <strong>định luật Little</strong>.</li>
</ul>

<a class="link-card" href="https://sre.google/sre-book/monitoring-distributed-systems/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book — Monitoring Distributed Systems</span><span class="lc-sub">Bốn tín hiệu vàng và lý do phải tách riêng độ trễ của request thành công khỏi lỗi trả về nhanh.</span></span>
</a>
<a class="link-card" href="https://sre.google/workbook/alerting-on-slos/" target="_blank" rel="noopener">
  <span class="lc-ico">🎯</span>
  <span class="lc-body"><span class="lc-title">Google SRE Workbook — Alerting on SLOs</span><span class="lc-sub">Cách biến mục tiêu độ trễ theo phân vị và ngân sách lỗi thành ngưỡng đạt/không đạt và cảnh báo.</span></span>
</a>
<a class="link-card" href="https://grafana.com/docs/k6/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Grafana k6</span><span class="lc-sub">Tham chiếu chuẩn về chỉ số độ trễ phía client (http_req_duration, http_req_waiting) và threshold theo phân vị.</span></span>
</a>
<a class="link-card" href="https://httpd.apache.org/docs/2.4/programs/ab.html" target="_blank" rel="noopener">
  <span class="lc-ico">🛠️</span>
  <span class="lc-body"><span class="lc-title">Apache HTTP Server Benchmarking Tool (ab)</span><span class="lc-sub">Tài liệu chính thức các cờ -n, -c, -k, -q của ab và cách đọc bảng phân vị do công cụ in ra.</span></span>
</a>
<a class="link-card" href="https://discord.com/blog/how-discord-stores-trillions-of-messages" target="_blank" rel="noopener">
  <span class="lc-ico">💬</span>
  <span class="lc-body"><span class="lc-title">Discord Engineering — How Discord Stores Trillions of Messages</span><span class="lc-sub">Tình huống thực tế ở quy mô lớn cho thấy Discord theo dõi và kéo giảm độ trễ p99 đọc/ghi như thế nào.</span></span>
</a>
</div>
`,
    },
    {
      title: "1.2 — Throughput, concurrency and Little’s Law|||1.2 — Thông lượng, độ đồng thời và định luật Little",
      slug: "perf-1-2-thong-luong",
      type: "LESSON",
      isFreePreview: true,
      description: "Phân biệt RPS với số người dùng đồng thời, kiểm chứng độc lập Định luật Little (L = λ × W) trên HTTP server Node.js thật, đo giới hạn mở rộng kết nối PostgreSQL bằng pgbench, tính cỡ kết nối/worker và giải mã vì sao \"1000 user\" là yêu cầu mơ hồ.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 1 · Lesson 1.2 · Measuring correctly</span>
<h2>Throughput, concurrency, and Little&#39;s Law: why "1,000 users" means nothing until you know RPS and latency</h2>
<p class="lead">In <a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-1-do-tre">Lesson 1.1</a> you learned how to read latency tails (<code>p50</code>, <code>p95</code>, <code>p99</code>) without getting fooled by averages. Now we connect latency to two numbers every backend engineer gets asked in specs and interviews: <strong>throughput</strong> (RPS — requests per second) and <strong>concurrency</strong> (how many requests are in flight at once). By the end of this lesson, you will verify <strong>Little&#39;s Law (L = λ × W)</strong> independently on a live Node.js HTTP server, measure connection scaling limits on a real PostgreSQL 14 database with <code>pgbench</code>, size the exact worker and connection slots an endpoint needs, and translate vague requests like "must handle 1,000 users" into numbers you can actually test.</p>

<h3>1. Quick recap from earlier courses — and what changes under real load</h3>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/system-design/learn?lessonSlug=sysd-1-2-nut-that">System Design 1.2 — Finding bottlenecks</a> and <a href="/courses/api-design/learn?lessonSlug=api-8-2-mot-may">API &amp; System Design 8.2 — Measuring your API</a>: you met Little&#39;s Law (<code>L = λ × W</code>) on paper as a capacity formula, saw how a small database pool starves fast routes in simulation, and ran a quick sanity check on a single-node load test. In this lesson we do not repeat those examples — instead, we measure Little&#39;s Law independently on a live HTTP server, compare the two levers for throughput (more slots vs lower latency), sweep connection counts on real PostgreSQL <code>pgbench</code>, and dissect why "1,000 concurrent users" can mean over a 500,000-fold difference in server load.</p></div>

<p>Start with our everyday picture: a busy <strong>pho shop at lunchtime</strong>. Three completely different numbers describe what is happening in that shop:</p>
<ul>
<li><strong>Throughput (<code>λ</code>, lambda):</strong> how many bowls leave the kitchen per minute — say <strong>4 bowls/minute</strong>. That is the shop&#39;s delivery rate, identical to <strong>RPS</strong> (requests per second) or <strong>TPS</strong> (transactions per second) on an API.</li>
<li><strong>Latency / residence time (<code>W</code>):</strong> how long the average customer stays in the system, measured from <em>the moment they arrive at the door</em> (waiting for a seat/bowl + eating) until paying and walking out — say <strong>15 minutes</strong>.</li>
<li><strong>In-flight concurrency (<code>L</code>):</strong> how many customers are currently inside the system (sitting or waiting) <em>right now</em>.</li>
</ul>
<p>Multiply the first two numbers: if 4 customers arrive (and 4 finish) every minute in steady state and each spends an average of <code>W = 15</code> minutes from arriving at the door to leaving, then on average there MUST be <code>L = 4 × 15 = 60</code> customers in the shop at any moment — meaning the shop needs at least <strong>60 seats</strong> to sustain that rate without building an unbounded line. What if the shop only has <strong>30 seats</strong>? At 15 minutes per seated customer, 30 seats can finish at most <code>30 / 15 = 2 bowls/minute</code> — the shop simply <strong>cannot sustain 4 bowls/minute</strong>: every minute 4 people arrive while only 2 finish, so the queue outside grows by +2 people per minute forever, <code>W</code> (measured from arriving at the door) keeps climbing past 15 minutes, and the shop is <strong>no longer in steady state</strong>! And notice a fourth number that confuses everyone: there may be <strong>1,000 office workers</strong> in the building next door who eat pho once a week — they are <em>registered users</em>, NOT the 60 people sitting inside right now!</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Arrival rate λ</span><span class="lz-t">4 bowls / min</span><span class="lz-d">Throughput: how fast customers enter and finish when the shop is in steady state (not overflowing).</span></div>
<div class="lz-step"><span class="lz-k">Stay time W</span><span class="lz-t">15 min / customer</span><span class="lz-d">Average total time from arriving at the door to leaving (waiting + eating). Must be the arithmetic mean.</span></div>
<div class="lz-step"><span class="lz-k">Seats occupied L</span><span class="lz-t">L = λ × W = 60</span><span class="lz-d">Average customers inside right now. If customers take 30 min instead of 15 min, you need 120 seats for the same 4 bowls/min.</span></div>
<div class="lz-step"><span class="lz-k">Office crowd N</span><span class="lz-t">1,000 workers</span><span class="lz-d">Total active users outside who mostly work (think time Z) and only visit occasionally — NOT equal to L!</span></div>
</div>

<h3>2. RPS vs concurrency vs active users — verifying Little&#39;s Law on a live HTTP server (Demo 1A)</h3>
<p>In real backend work — whether on your FPTU capstone <strong>LabFlow</strong>, on <strong>cuongthai.com</strong>, or during an OJT internship — engineers constantly tangle three distinct quantities. Keep them razor-sharp:</p>
<ol>
<li><strong>Throughput (<code>λ</code>, RPS / TPS):</strong> completed requests per second. Answers "how much traffic rate is crossing this tier?"</li>
<li><strong>In-flight concurrency (<code>L</code>):</strong> requests currently inside the tier right now (being processed + waiting in that tier&#39;s queue). Answers "how many sockets, threads, or database connections are occupied right now?"</li>
<li><strong>Concurrent / active users (<code>N</code>):</strong> humans who have your app open in a browser or phone right now. A real human clicks a button, waits <code>W</code> for the server to reply, and then spends <strong>think time (<code>Z</code>)</strong> reading the page before clicking again.</li>
</ol>
<p>John Little&#39;s 1961 theorem holds for <em>any</em> stable system in <strong>steady state</strong> (average arrival rate equals average completion rate — no unbounded backlog growing forever), regardless of whether requests arrive evenly or in random bursts, and regardless of whether processing order is FIFO or random:</p>
<p><strong>Server boundary:</strong> <code>L = λ × W</code> &nbsp;|&nbsp; <strong>Interactive users with think time <code>Z</code>:</strong> <code>N = λ × (W + Z)</code> &nbsp;⇒&nbsp; <code>λ = N / (W + Z)</code> and <code>L_server = λ × W = N × W / (W + Z)</code>.</p>

<p>Let us prove this on a <strong>real live Node.js HTTP server</strong> (<code>127.0.0.1:19715</code>), not on a paper diagram. In <code>chay/perf-1-2-thong-luong/01-little-live-server.mjs</code>, the server spawns as a separate child process and continuously integrates its exact in-flight request count over time (<code>L_server = ∫ inFlight(t) dt / elapsed</code>) — completely independent of the client&#39;s clock. Meanwhile, the client sends an <strong>open-paced</strong> stream at a fixed <code>~100 req/s</code> across four endpoints with different latency profiles (20 ms, 80 ms, 200 ms, and a right-skewed mix where 85% take 15 ms and 15% take 215 ms):</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-1-2-thong-luong/01-little-live-server.mjs (core excerpt — full script in repo)</span>
<span class="tok-comment">// Server child process integrates exact in-flight concurrency over time</span>
function updateArea(now) {
  areaMs += inFlight * (now - lastTick);
  lastTick = now;
}

if (url.pathname === &#39;/api/labs&#39;) {
  const mode = url.searchParams.get(&#39;mode&#39;) || &#39;fixed&#39;;
  const baseMs = Number(url.searchParams.get(&#39;ms&#39;) || 20);
  const id = ++seq;
  <span class="tok-comment">// Skewed mode: 85% fast (15ms), 15% slow (215ms) -&gt; mean ~45ms, p50 ~15ms</span>
  const delayMs = mode === &#39;skewed&#39; ? (id % 20 &lt; 3 ? 215 : 15) : baseMs;

  updateArea(performance.now());
  inFlight++;
  setTimeout(() =&gt; {
    updateArea(performance.now());
    inFlight--;
    completed++;
    res.writeHead(200, { &#39;content-type&#39;: &#39;application/json&#39;, &#39;content-length&#39;: Buffer.byteLength(body) });
    res.end(body);
  }, delayMs);
}</code></pre>

<p>Run the full script on your machine:</p>
<pre><code class="language-bash">node chay/perf-1-2-thong-luong/01-little-live-server.mjs</code></pre>

<p>Real output of Part A measured on the authoring machine (macOS arm64, Node v26.8.1, single run — numbers on your machine will vary slightly due to OS timer jitter):</p>
<div class="out">Env: darwin arm64 | Node v26.8.1 | Live HTTP server 127.0.0.1:19715

=== PART A: VERIFY L = lambda * W ON LIVE HTTP SERVER (OPEN PACED ~100 RPS, STEADY STATE) ===
Scenario                 | RPS(lam) | W_mean   | W_p50    | W_p99    | L_server | lam*W_mean | lam*p50(WRONG)
-------------------------+----------+----------+----------+----------+----------+------------+---------------
Fast endpoint (20ms)     |     99.8 |   20.9ms |   20.9ms |   22.6ms |     2.05 |       2.09 |           2.08
Medium endpoint (80ms)   |    100.1 |   81.3ms |   81.0ms |   92.2ms |     8.06 |       8.14 |           8.11
Slow endpoint (200ms)    |    100.1 |  200.9ms |  200.9ms |  202.7ms |    20.05 |      20.12 |          20.12
Skewed (85% 15m/15% 215) |    100.0 |   46.5ms |   16.6ms |  217.8ms |     4.60 |       4.65 |           1.66</div>

<p>Read every column of that table carefully — three crucial truths jump straight out:</p>
<ol>
<li><strong>The exact same <code>100 RPS</code> demands 10× different concurrency depending purely on latency:</strong> at <code>20 ms</code>, only <code>2.05</code> requests occupy the server at once; at <code>80 ms</code>, <code>8.06</code>; at <code>200 ms</code>, <code>20.05</code>. Whenever an endpoint slows down 10× (say someone accidentally drops a PostgreSQL index), your server&#39;s occupied connections/memory jump <strong>10×</strong> even if traffic stays flat at 100 RPS!</li>
<li><strong>Why is <code>lam*W_mean</code> slightly higher than <code>L_server</code> by <code>~0.04–0.08</code> across the four rows (0.04, 0.08, 0.07, and 0.05)?</strong> Remember <a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-1-do-tre">Lesson 1.1</a> (client clock vs server clock)! <code>W_mean</code> is measured from the <em>client</em> side, while <code>L_server</code> only integrates time <em>inside</em> the server handler. Dividing that <code>0.04–0.08</code> gap by <code>100 req/s</code> suggests roughly <code>~0.4–0.8 ms</code> of extra time outside the handler (not measured separately here — likely a mix of loopback TCP, HTTP parsing, and Node timer/scheduling overhead). Little&#39;s Law holds on <em>every</em> boundary as long as <code>L</code>, <code>λ</code>, and <code>W</code> are measured on the <strong>same</strong> boundary.</li>
<li><strong>Look at Row 4 (<code>Skewed: 85% 15ms / 15% 215ms</code>):</strong> true server concurrency is <code>L_server = 4.60</code>, and <code>λ × W_mean = 100.0 × 0.0465 = 4.65</code> nails it. Meanwhile, plugging in median <code>p50 = 16.6 ms</code> gives <code>1.66</code> — underestimating required connections by <strong>2.8×</strong>! And plugging in <code>p99 = 217.8 ms</code> gives <code>21.8</code> — overestimating by <strong>4.7×</strong>!</li>
</ol>

<div class="pitfall co-tieu-de"><p><strong>Trap — Plugging <code>p50</code> or <code>p99</code> into Little&#39;s Law instead of arithmetic mean <code>W_mean</code>.</strong> In Lesson 1.1 we said averages lie about <em>user experience</em> (so always use <code>p95</code>/<code>p99</code> for SLOs). Here is the exact mathematical exception: <strong>Little&#39;s Law is only valid with the arithmetic mean <code>W_mean</code></strong>. On a skewed API, using <code>p50</code> makes you severely under-provision your connection pool (causing timeouts), while using <code>p99</code> makes you massively over-provision pools (wasting RAM and triggering database thrashing). Use <code>p95</code>/<code>p99</code> for SLOs, and <code>W_mean</code> for <code>L = λ × W</code>.</p></div>

<h3>3. Why "the system must handle 1,000 users" is an ambiguous requirement (Demo 1B)</h3>
<p>This happens in almost every SWP391 capstone review, FPT Software OJT kickoff, and backend interview: a teacher, client, or product manager says <em>"Our system needs to support 1,000 users!"</em> If you nod and go write a load test right away, you are guessing blind — because "1,000 users" can mean at least <strong>four completely different workloads</strong> separated by <strong>hundreds of thousands of times</strong> in actual RPS:</p>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">1,000 registered accounts (total DB rows)</div><div class="lz-nsub">Maybe 200 log in per day, spread over 12 hours, 20 clicks each ⇒ average <code>~0.09 RPS</code>. A $5 VPS yawns.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">1,000 Daily Active Users (DAU)</div><div class="lz-nsub">Suppose each makes 50 API calls across an 8-hour day (peak 5× average): <code>50,000 / 28,800 × 5 ≈ 8.7 RPS</code> peak. Still tiny.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">1,000 concurrent users with open tabs (think time Z = 10 s)</div><div class="lz-nsub">Students reading LabFlow room rules and clicking every 10 seconds (<code>W = 20 ms</code>): <code>λ = 1,000 / 10.02 ≈ 100 RPS</code>, server concurrency <code>L ≈ 2</code> active requests!</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">1,000 users smashing F5 at 07:00 registration (Z → 0 s)</div><div class="lz-nsub">Zero think time, each request taking <code>W = 20 ms</code>: theoretically up to <code>1,000 / 0.02 = 50,000 RPS</code> and <code>L = 1,000</code> simultaneous in-flight requests! Even a 10× slower server (<code>200 ms</code>) instantly hits 1,000 concurrent slots and queues out!</div></div></div>
</div>

<p>Let us watch this happen live on the exact same server from Demo 1. In Part B of <code>01-little-live-server.mjs</code>, we keep <strong>exactly <code>N = 80</code> concurrent virtual users</strong> (a 10× scaled-down model of 800 users so your laptop finishes cleanly in seconds) hitting the same <code>20 ms</code> endpoint, and change <em>only</em> how long each user pauses between clicks (<strong>think time <code>Z</code></strong>):</p>

<div class="out">=== PART B: WHY "80 CONCURRENT USERS" IS AMBIGUOUS (nominal W = 20ms, CLOSED MODEL, STEADY STATE) ===
User behavior (N=80)     | Think Z | Meas RPS | Theory(W=20) | W_mean  | L_server | Theory L
-------------------------+---------+----------+--------------+---------+----------+---------
Reading lesson (Z=800ms) |   800ms |     96.9 |         97.6 |  21.1ms |     2.01 |     1.95
Browsing rooms (Z=180ms) |   180ms |    393.4 |        400.0 |  20.9ms |     8.15 |     8.00
Flash-sale F5  (Z=0ms)   |     0ms |   3596.9 |       4000.0 |  22.2ms |    75.70 |    80.00</div>

<p>Stare at those three rows (measured on macOS arm64, Node v26.8.1, single run; zero HTTP errors):</p>
<ul>
<li><strong>Same user count (<code>N = 80</code>), same server, same 20 ms endpoint — yet RPS jumped <code>37×</code></strong> (from <code>96.9</code> to <code>3,596.9 RPS</code>) and <strong>active server concurrency <code>L_server</code> jumped <code>37.7×</code></strong> (from <code>2.01</code> to <code>75.70</code>) purely because think time <code>Z</code> dropped from <code>800 ms</code> to <code>0 ms</code>!</li>
<li>Look how closely the Interactive Little&#39;s Law formula <code>λ = N / (W + Z)</code> and <code>L = λ × W</code> predicted reality: <code>96.9</code> vs <code>97.6</code>, <code>393.4</code> vs <code>400.0</code>, and <code>3,596.9</code> vs <code>4,000.0</code>. <em>Note on the Theory columns:</em> <code>Theory(W=20)</code> and <code>Theory L</code> plug in the <strong>nominal</strong> server delay <code>W = 20 ms</code> (for example, <code>80 / (0.020 + 0.800) = 97.6</code>), NOT the measured client-side <code>W_mean</code> (<code>21.1–22.2 ms</code>). That extra ~1–2 ms of timer/loopback overhead — plus ~4.3 of the 80 virtual users spending time in client-side turnaround at <code>Z = 0 ms</code> (leaving <code>L_server = 75.70</code> instead of <code>80.00</code>) — explains why <code>Meas RPS</code> sits slightly below the nominal theoretical ceiling.</li>
<li><strong>Scale those numbers up 10× in your head:</strong> <code>800</code> students reading lessons with <code>Z = 8 s</code> produce only <code>~100 RPS</code> and <code>~2</code> in-flight requests (an idle VPS). The exact same <code>800</code> students refreshing the LabFlow registration page at 07:00 with <code>Z = 0</code> demand <strong>thousands of RPS and 800 simultaneous in-flight slots</strong>!</li>
</ul>

<p>This collapse of think time <code>Z → 0</code> is exactly what turns normal web apps into front-page outage stories. When <strong>HealthCare.gov</strong> launched on <strong>1 October 2013</strong>, and when <strong>Ticketmaster</strong> opened Taylor Swift Eras Tour presales on <strong>15 November 2022</strong>, crowds did not stroll in calmly with 15-second reading pauses — everyone arrived at the exact opening minute and repeatedly refreshed, collapsing <code>Z</code> toward zero and multiplying active concurrency far beyond what steady daily averages suggested. Whenever someone hands you a vague "must handle 1,000 users" requirement, never argue — calmly ask four clarifying questions and write the answers into a table:</p>

<table>
<thead><tr><th>Question to ask PM / client / lecturer</th><th>Why it changes the architecture</th><th>Concrete example for LabFlow</th></tr></thead>
<tbody>
<tr><td>1. What is the peak arrival rate (<strong>RPS / RPM</strong>) per key action?</td><td>Determines <code>λ</code> directly instead of guessing from headcount.</td><td>Peak 120 RPS on <code>GET /api/rooms</code>, 30 RPS on <code>POST /api/bookings</code>.</td></tr>
<tr><td>2. What is the realistic <strong>think time <code>Z</code></strong> and user journey?</td><td>Separates passive logged-in users <code>N</code> from active requests <code>L</code>.</td><td>Normal days <code>Z = 8–15 s</code>; 07:00 registration opening <code>Z = 1–2 s</code>.</td></tr>
<tr><td>3. What is the target latency <strong>SLO</strong> and error budget?</td><td>Sets acceptable <code>W</code> and tells you when a test passes or fails.</td><td><code>p95 &lt; 150 ms</code>, <code>p99 &lt; 400 ms</code>, HTTP <code>5xx &lt; 0.5%</code>.</td></tr>
<tr><td>4. How tall and how long is the <strong>burst / spike</strong>?</td><td>Determines safety headroom above steady-state capacity.</td><td>3× peak burst for 5 minutes at 07:00 on registration day.</td></tr>
</tbody>
</table>

<h3>4. Sizing connections and workers from RPS and latency — Measure before, fix via two levers, measure after with ApacheBench (Demo 2)</h3>
<p>Now comes the most practical engineering skill in this lesson: <strong>given a target RPS (<code>λ</code>) and measured mean latency (<code>W_mean</code>), how many concurrent connections or worker slots do you actually need?</strong></p>
<p>First, remember that a real request passes through <em>multiple</em> tiers, and <strong>every tier has its own boundary and its own <code>L_i = λ_i × W_i</code></strong>. Look at the exact stack of <strong>cuongthai.com</strong> (and a typical LabFlow deployment on a single 6 GB VPS):</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">1. Cloudflare Edge</span><span class="lz-v">Sees full end-to-end <code>W_total</code>. Cuts any request running past <strong>~100–125 s</strong> with HTTP <code>524</code> (real constraint on cuongthai.com). Cache HITs drop <code>λ</code> before it even reaches your VPS.</span></div>
<div class="lz-layer"><span class="lz-k">2. nginx Reverse Proxy</span><span class="lz-v">Holds both client socket and upstream socket for <code>W_upstream</code>. Concurrency limited by <code>worker_processes × worker_connections</code> and OS file descriptors.</span></div>
<div class="lz-layer"><span class="lz-k">3. App Server (Node.js / Spring Boot)</span><span class="lz-v"><strong>Node.js (Express):</strong> single event loop multiplexes thousands of async I/O waits cheaply (bounded by RAM, CPU, and downstream pools). <strong>Spring Boot (Tomcat):</strong> classic blocking model holds 1 OS thread per active request (default 200 threads) until Java 21 virtual threads (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-7-4-thread-pool">Lesson 7.4</a>).</span></div>
<div class="lz-layer"><span class="lz-k">4. PostgreSQL + Pool (Prisma / HikariCP)</span><span class="lz-v">Only holds a DB connection during <code>W_db</code> (SQL + transaction duration), NOT during network transfer to the user&#39;s phone! Usually the narrowest concurrency gate (often 8–20 slots per instance; see <a href="/courses/postgresql/learn?lessonSlug=postgresql-14-2-pool-pgbouncer">PostgreSQL 14.2</a>).</span></div>
</div>

<p><strong>Back-of-the-envelope sizing recipe (always state your assumptions!):</strong></p>
<ol>
<li>Measure or estimate target peak throughput <code>λ_peak</code> and mean <em>service</em> time at that tier <code>W_service_mean</code> (in seconds — pure execution time, excluding queue wait).</li>
<li>Compute the average number of <strong>busy slots</strong> needed: <code>L_min = λ_peak × W_service_mean</code>. Notice the distinction from total in-tier concurrency <code>L</code> (which counts both busy <em>and</em> queued requests): because we plug in <code>W_service_mean</code> alone, <code>L_min</code> is specifically the average number of occupied worker/connection slots — the hard floor at 100% utilization. <em>(Never deploy a pool sized right at <code>L_min</code>!)</em></li>
<li>Add safety headroom: your configured pool size <code>C</code> must be larger than <code>L_min</code> so steady utilization (<code>ρ = L_min / C</code>) stays around 60–70% — otherwise queues explode under random arrival bursts (we prove why in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-3-bao-hoa">Lesson 1.3</a>). Dividing by <code>0.65</code> (~<code>1.5×</code> headroom) gives a practical starting point: <code>C_start = ceil(L_min / 0.65)</code>.</li>
<li><strong>Example (check the math yourself):</strong> Suppose LabFlow&#39;s booking API must serve <code>λ_peak = 300 RPS</code>, and each request holds a PostgreSQL connection for an average <code>W_db = 15 ms (0.015 s)</code>. Then <code>L_min = 300 × 0.015 = 4.5</code> busy connections on average. To keep pool utilization near 65%, size <code>C_start = ceil(4.5 / 0.65) = 7</code> connections (so a pool of <code>8–10</code> connections on a 4-core VPS is plenty!). Now assume one slow migration pushes <code>W_db</code> up to <code>150 ms (0.15 s)</code>: suddenly <code>L_min = 300 × 0.15 = 45</code> busy connections — your pool of 10 instantly collapses!</li>
</ol>

<p>Wait — flip that busy-slot relationship around for a fixed pool of size <code>C</code>: at 100% utilization (all <code>C</code> slots busy non-stop, <code>L_busy = C</code>), the hard theoretical throughput ceiling is <code>λ_max = C / W_service</code>. That single fraction reveals <strong>TWO completely different levers</strong> to raise throughput and slash queue time when a tier is bottlenecked:</p>
<ul>
<li><strong>Lever A — Increase concurrency slots (<code>C</code>):</strong> raise pool/worker limit (costs RAM, sockets, and eventually CPU context switches).</li>
<li><strong>Lever B — Cut service latency (<code>W_service</code>):</strong> add an index, fix N+1, or cache the hot read — <strong>keeping <code>C</code> completely unchanged!</strong></li>
</ul>

<p>Never trust an optimization claim without measuring <strong>before → fix → after</strong>! Let us test BOTH levers live with real <strong>ApacheBench (<code>/usr/sbin/ab 2.3</code>)</strong> against a Node.js HTTP server (<code>127.0.0.1:19716</code>) that enforces an explicit concurrency gate <code>poolLimit</code> (just like a Prisma/HikariCP pool or an upstream HTTP connection limit from <a href="/courses/networking-for-developers/learn?lessonSlug=netdev-4-5-keepalive-pool">Networking 4.5</a>):</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-1-2-thong-luong/02-sizing-workers-and-ab.mjs (core server concurrency gate)</span>
<span class="tok-comment">// Fixed byte-length JSON body so ApacheBench does not falsely count variable lengths as Failed</span>
const fixedBody = JSON.stringify({ ok: true, endpoint: &#39;/api/schedule&#39;, rooms: 12 });
const fixedLen = Buffer.byteLength(fixedBody);

function runJob(job) {
  active++;
  const waitMs = performance.now() - job.enqueuedAt;
  queueWaitSum += waitMs;
  setTimeout(() =&gt; {
    active--;
    handled++;
    job.res.writeHead(200, {
      &#39;content-type&#39;: &#39;application/json&#39;,
      &#39;content-length&#39;: fixedLen,
      &#39;x-queue-wait-ms&#39;: waitMs.toFixed(1),
    });
    job.res.end(fixedBody);
    if (queue.length &gt; 0) runJob(queue.shift());
  }, serviceMs);
}

<span class="tok-comment">// In request handler for /api/schedule:</span>
if (active &lt; poolLimit) runJob(job);
else {
  queue.push(job);
  if (queue.length &gt; maxQueue) maxQueue = queue.length;
}</code></pre>

<p>Run Demo 2 (launches the server for each case and executes <code>/usr/sbin/ab -q -n 360 -c 24 -k http://127.0.0.1:19716/api/schedule</code>):</p>
<pre><code class="language-bash">node chay/perf-1-2-thong-luong/02-sizing-workers-and-ab.mjs</code></pre>

<p>Real output measured on the authoring machine (macOS arm64, Node v26.8.1, ApacheBench 2.3, closed model <code>c = 24</code>, single run — your machine will vary slightly):</p>
<div class="out">Env: darwin arm64 | Node v26.8.1 | ab -q -n 360 -c 24 -k http://127.0.0.1:19716/api/schedule
Closed load model: c = 24 concurrent clients sending 360 requests each case

Case                          | Cap(C/W) |  ab RPS | ab mean | ab p50 | ab p99 | avgQueueW | maxQ | Fail
------------------------------+----------+---------+---------+--------+--------+-----------+------+-----
BEFORE (pool=4, W=30ms)       |    133/s |   124.2 | 193.3ms |  190ms |  206ms |   153.0ms |   20 |    0
FIX A  (pool=16, W=30ms)      |    533/s |   479.7 |  50.0ms |   36ms |   66ms |    14.8ms |    8 |    0
FIX B  (pool=4, W=5ms)        |    800/s |   635.1 |  37.8ms |   37ms |   44ms |    29.1ms |   20 |    0</div>

<p>Compare BEFORE vs FIX A vs FIX B side by side:</p>
<table>
<thead><tr><th>Metric</th><th>BEFORE (<code>pool=4, W=30ms</code>)</th><th>FIX A (<code>pool=16, W=30ms</code>)</th><th>FIX B (<code>pool=4, W=5ms</code>)</th></tr></thead>
<tbody>
<tr><td>Theoretical ceiling <code>C / W</code></td><td>133 req/s</td><td>533 req/s (4.0×)</td><td><strong>800 req/s (6.0×)</strong></td></tr>
<tr><td>Measured <code>ab RPS</code></td><td>124.2 req/s</td><td>479.7 req/s (<strong>3.86×</strong>)</td><td><strong>635.1 req/s (5.11×)</strong></td></tr>
<tr><td>Measured <code>ab mean</code> / <code>p99</code></td><td>193.3 ms / 206 ms</td><td>50.0 ms / 66 ms</td><td><strong>37.8 ms / 44 ms</strong></td></tr>
<tr><td>Server avg queue wait / max queue</td><td>153.0 ms / 20 waiting</td><td><strong>14.8 ms / 8 waiting</strong></td><td>29.1 ms / 20 waiting</td></tr>
<tr><td><code>ab</code> identity <code>RPS × mean</code></td><td><code>24.00</code> (= <code>c</code> by <code>ab</code>&#39;s formula)</td><td><code>24.00</code> (= <code>c</code> by <code>ab</code>&#39;s formula)</td><td><code>24.00</code> (= <code>c</code> by <code>ab</code>&#39;s formula)</td></tr>
</tbody>
</table>

<p>Two lessons here are pure gold for production engineering:</p>
<ol>
<li><strong>Look at the server-side metrics (<code>avgQueueW</code> and <code>maxQ</code>), NOT <code>ab</code>&#39;s <code>RPS × mean</code>:</strong> Why does <code>ab</code> always give <code>RPS × Time per request (mean) = 24.00</code>? Because <code>ab</code> literally computes <code>Time per request (mean) = total_time × c / requests</code> — so multiplying by <code>RPS = requests / total_time</code> cancels out to <code>c = 24</code> by algebra, which is <strong>an identity by construction, NOT an independent proof of Little&#39;s Law</strong>! What <em>does</em> reveal real server behavior is our independent server instrumentation: in BEFORE, <code>4</code> slots are busy and <code>maxQ = 20</code> sit waiting in line (<code>4 + 20 = 24</code>), forcing <code>153.0 ms</code> of pure queue wait on top of 30 ms of actual work. In FIX A (<code>pool = 16</code>), <code>maxQ</code> drops to <code>8</code> (<code>16 + 8 = 24</code>) and <code>avgQueueW</code> plunges 10× to <code>14.8 ms</code>.</li>
<li><strong>FIX B beat FIX A without adding a single connection!</strong> Keeping <code>pool = 4</code> and cutting <code>W_service</code> from 30 ms to 5 ms raised throughput <code>5.11×</code> (<code>635.1 RPS</code>, beating even the 16-connection pool!) and cut <code>p99</code> nearly 5× (<code>206 ms → 44 ms</code>) with <code>Fail = 0</code>. Even though <code>maxQ</code> is still <code>20</code> (because <code>ab</code> keeps 24 clients hammering nonstop), each queued item clears 6× faster so <code>avgQueueW</code> drops to <code>29.1 ms</code>. Always ask <em>"Can I shrink <code>W</code> first?"</em> before blindly cranking up pool sizes!</li>
</ol>

<p><em>Note on tools:</em> <code>ab</code> is a <strong>closed-model</strong> tool (each of the 24 connections waits for a reply before sending the next — we examine why that hides open-model spikes in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-5-coordinated-omission">Lesson 1.5</a>). On your own machine with <strong>Grafana k6</strong> installed (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-3-cai-lab">Lesson 0.3</a>), Little&#39;s Law directly tells you how to size <code>preAllocatedVUs</code> and <code>maxVUs</code> for an open-model <code>constant-arrival-rate</code> scenario vs a closed-model <code>constant-vus</code> scenario with think time <em>(this snippet is not executed in the article because k6 is not installed in the authoring sandbox; the equivalent open-paced and closed-with-think behaviors ran in Demos 1 &amp; 2 above)</em>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// labflow-little-open-vs-closed.js — Grafana k6 equivalent (requires k6 installed locally)</span>
import http from &#39;k6/http&#39;;
import { check, sleep } from &#39;k6&#39;;

export const options = {
  scenarios: {
    <span class="tok-comment">// 1. CLOSED model (like Demo 1B): 80 users pausing 0.8s between clicks (~97 RPS)</span>
    reading_users: {
      executor: &#39;constant-vus&#39;,
      vus: 80,
      duration: &#39;30s&#39;,
      exec: &#39;browseWithThinkTime&#39;,
    },
    <span class="tok-comment">// 2. OPEN model (like Demo 1A): fixed 100 RPS; if W = 0.08s -&gt; L = 8 VUs steady,</span>
    <span class="tok-comment">//    preAllocate 16 VUs (~2x headroom), allow up to maxVUs = 60 if W spikes to 0.5s</span>
    steady_api_rate: {
      executor: &#39;constant-arrival-rate&#39;,
      rate: 100,
      timeUnit: &#39;1s&#39;,
      duration: &#39;30s&#39;,
      preAllocatedVUs: 16,
      maxVUs: 60,
      startTime: &#39;35s&#39;,
      exec: &#39;hitApiOpen&#39;,
    },
  },
  thresholds: {
    http_req_failed: [&#39;rate&lt;0.01&#39;],
    http_req_duration: [&#39;p(95)&lt;150&#39;],
  },
};

export function browseWithThinkTime() {
  const res = http.get(&#39;http://127.0.0.1:19715/api/labs?ms=20&#39;);
  check(res, { &#39;status 200&#39;: (r) =&gt; r.status === 200 });
  sleep(0.8); <span class="tok-comment">// Think time Z = 800 ms</span>
}

export function hitApiOpen() {
  const res = http.get(&#39;http://127.0.0.1:19715/api/labs?ms=80&#39;);
  check(res, { &#39;status 200&#39;: (r) =&gt; r.status === 200 });
}</code></pre>
<p>We explore k6 executors and the warning <code>insufficient VUs</code> (which happens when <code>λ × W</code> exceeds your <code>maxVUs</code>!) in full detail in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-2-mo-dong">Lesson 2.2</a> and <a href="/courses/performance-load-testing/learn?lessonSlug=perf-4-1-executor">Lesson 4.1</a>.</p>

<h3>5. Sweeping connections on real PostgreSQL with pgbench — when more connections stop buying throughput (Demo 3)</h3>
<p>In Demo 2 our simulated wait was a clean <code>setTimeout</code> with zero CPU contention — so raising <code>pool</code> from 4 to 16 scaled RPS cleanly. What happens on a <strong>real PostgreSQL 14 database engine</strong> where every active connection is a real OS process competing for CPU cores, RAM caches, and internal locks?</p>
<p>Demo 3 uses the temporary PostgreSQL helper <code>cong-cu/pg-tam.mjs</code> that you built in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-3-cai-lab">Lesson 0.3</a> (make sure your <code>cong-cu/pg-tam.mjs</code> is in place before running). It boots a clean PostgreSQL 14 cluster on <code>127.0.0.1:19717</code>, seeds 50,000 LabFlow rows with an index on <code>room_id</code>, warms <code>shared_buffers</code>, runs real <code>pgbench</code> at <code>c = 1, 4, 8, 16, 32, 64</code> concurrent database clients, and tears down the temporary cluster in <code>finally</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-1-2-thong-luong/03-pgbench-little-real-db.mjs (requires cong-cu/pg-tam.mjs from Lesson 0.3)</span>
import { batPgTam } from &#39;../../cong-cu/pg-tam.mjs&#39;;
import fs from &#39;node:fs&#39;;
import os from &#39;node:os&#39;;
import path from &#39;node:path&#39;;

const pg = await batPgTam(19717, { conf: [&#39;max_connections=100&#39;] });
const sqlFile = path.join(pg.thuMuc, &#39;labflow-read.sql&#39;);
try {
  pg.psql(&#96;
    CREATE TABLE lab_bookings (id serial PRIMARY KEY, room_id int NOT NULL,
      student_code text NOT NULL, slot_hour int NOT NULL, status text NOT NULL);
    INSERT INTO lab_bookings (room_id, student_code, slot_hour, status)
    SELECT (g % 200) + 1, &#39;SE&#39; || (180000 + (g % 5000)), (g % 12) + 7,
           CASE WHEN g % 10 = 0 THEN &#39;CANCELLED&#39; ELSE &#39;CONFIRMED&#39; END
    FROM generate_series(1, 50000) g;
    CREATE INDEX idx_lab_bookings_room ON lab_bookings(room_id);
    ANALYZE lab_bookings;
  &#96;);
  fs.writeFileSync(
    sqlFile,
    &#39;&#92;set rid random(1, 200)&#92;nSELECT count(*) FROM lab_bookings WHERE room_id = :rid AND status = &#39; +
      &quot;&#39;CONFIRMED&#39;;&#92;n&quot;,
  );
  <span class="tok-comment">// Warm shared_buffers, then sweep c = 1, 4, 8, 16, 32, 64 with pgbench -T 2 (single run)</span>
  for (const { c, j } of [{ c: 1, j: 1 }, { c: 4, j: 4 }, { c: 8, j: 4 }, { c: 16, j: 4 }, { c: 32, j: 4 }, { c: 64, j: 4 }]) {
    const out = pg.chay(&#39;pgbench&#39;, [&#39;-n&#39;, &#39;-c&#39;, String(c), &#39;-j&#39;, String(j), &#39;-T&#39;, &#39;2&#39;, &#39;-f&#39;, sqlFile, &#39;postgres&#39;]);
    <span class="tok-comment">// Parse tps and latency average; Audit(lam*W) = c by construction in closed pgbench -c</span>
  }
} finally {
  await pg.tat();
}</code></pre>

<p>Run Demo 3:</p>
<pre><code class="language-bash">node chay/perf-1-2-thong-luong/03-pgbench-little-real-db.mjs</code></pre>

<p>Real output measured on the authoring machine (macOS arm64, <strong>10 CPU cores</strong> via <code>sysctl -n hw.ncpu</code>, Node v26.8.1, PostgreSQL 14.19, 2 seconds per step, single run — numbers depend on your machine&#39;s core count and OS scheduling):</p>
<div class="out">Env: darwin arm64 (10 CPU cores) | Node v26.8.1 | PostgreSQL 14.19 (Homebrew) on 127.0.0.1:19717
Workload: pgbench custom read on 50,000 rows (indexed room_id), 2s per step (single run)

Clients(-c) | Threads(-j) |   TPS (lambda) | Latency avg (W) | Audit(lam*W) | Audit Ratio
------------+-------------+----------------+-----------------+--------------+------------
          1 |           1 |         6389.0 |        0.157 ms |         1.00 |       1.003
          4 |           4 |        19478.7 |        0.205 ms |         3.99 |       0.998
          8 |           4 |        20818.0 |        0.384 ms |         7.99 |       0.999
         16 |           4 |        32688.9 |        0.489 ms |        15.98 |       0.999
         32 |           4 |        32288.2 |        0.991 ms |        32.00 |       1.000
         64 |           4 |        35367.1 |        1.810 ms |        64.01 |       1.000</div>

<p>Look at that output — two insights that separate senior engineers from beginners:</p>
<ol>
<li><strong>Why <code>Audit Ratio ≈ 1.000</code> is a data-sanity audit, NOT independent proof of Little&#39;s Law:</strong> in closed-model <code>pgbench -c</code> (zero think time), <code>pgbench</code> itself calculates <code>latency average = elapsed_time × c / transactions</code>. Multiplying <code>TPS × latency_avg</code> therefore equals <code>c</code> <strong>by definition</strong> (the tiny <code>0.998–1.003</code> spread is just rounding <code>latency average</code> to 3 decimal places). Treat the <code>Audit(lam*W)</code> and <code>Audit Ratio</code> columns purely as a <strong>parsing / data-sanity check</strong>, never as experimental evidence! If you want to genuinely test Little&#39;s Law on PostgreSQL, you must measure <code>L</code> <strong>independently</strong> — for example, by polling <code>SELECT count(*) FROM pg_stat_activity WHERE state = &#39;active&#39;</code> at fixed intervals during the run, or by running open-model throttled traffic with <code>pgbench --rate</code> alongside <code>-L</code> (latency limit / per-transaction latency tracking) so <code>L</code> is not pinned to <code>-c</code>.</li>
<li><strong>Adding more connections past the host&#39;s 10 CPU cores hits harsh diminishing returns while latency shoots up:</strong>
  <ul>
  <li>From <code>c = 1 → 4</code> (well within the 10 CPU cores shared by PostgreSQL and <code>pgbench</code>): TPS jumped <strong>3.05×</strong> (<code>6,389.0 → 19,478.7</code>) while average query latency stayed low (<code>0.157 → 0.205 ms</code>).</li>
  <li>From <code>c = 4 → 64</code> (<strong>16×</strong> more connections!): TPS rose only <strong>1.82×</strong> (<code>19,478.7 → 35,367.1</code>), while average latency ballooned <strong>8.8×</strong> (<code>0.205 → 1.810 ms</code>)! And past the 10-core mark from <code>c = 16 → 64</code> (4× more connections), TPS barely budged by <strong>+8%</strong> (<code>32,688.9 → 35,367.1</code>) while latency jumped <strong>3.7×</strong> (<code>0.489 → 1.810 ms</code>)!</li>
  <li><em>Be honest about measurement noise:</em> notice that <code>c = 32</code> (<code>32,288.2 TPS</code>) dipped slightly below <code>c = 16</code> (<code>32,688.9 TPS</code>) before <code>c = 64</code> ticked up again. Because each step ran for only <strong>2 seconds in a single run</strong>, a small single-step dip like that can simply be <strong>measurement / OS scheduler noise</strong>, NOT standalone proof of contention! To isolate contention rigorously, run longer windows (30–60 s), repeat multiple trials, and inspect CPU and PostgreSQL wait events (Chapters 6 &amp; 8).</li>
  </ul>
</li>
</ol>

<div class="pitfall co-tieu-de"><p><strong>Trap — Treating Little&#39;s Law as a magic speedup button ("multiply pool size by 10 to multiply RPS by 10").</strong> <code>L = λ × W</code> is a <strong>conservation law</strong>, not a promise that <code>W</code> stays constant when you increase <code>L</code>! Once your CPU cores or disk I/O approach saturation, pushing <code>L</code> higher (opening 100 or 200 PostgreSQL connections instead of 10–20) cannot create new hardware cores — so the equation balances itself by making <strong><code>W</code> (latency) explode</strong> through context switching and lock contention. That is the core lesson of HikariCP&#39;s <em>About Pool Sizing</em>, which we measure in depth in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-3-bao-hoa">Lesson 1.3</a> and <a href="/courses/performance-load-testing/learn?lessonSlug=perf-8-4-pool">Lesson 8.4</a>.</p></div>

<h3>6. "What if…?" scenarios and how attackers weaponize concurrency</h3>
<p>Stress-test your intuition with three everyday "what if" scenarios and the security perspective:</p>
<ul>
<li><strong>What if an upstream API (LLM gateway or payment provider) slows down from 200 ms to 20 seconds?</strong> Even if user traffic stays completely flat at <code>10 RPS</code>, <code>L = λ × W</code> jumps from <code>10 × 0.2 = 2</code> in-flight connections to <code>10 × 20 = 200</code> in-flight connections overnight — exhausting a 200-thread Tomcat pool or filling nginx/memory! On <strong>cuongthai.com</strong>, Cloudflare cuts any request running past ~100–125 seconds (HTTP <code>524</code>), which is why long AI tasks cannot sit inside a synchronous HTTP request and instead use streaming or background jobs.</li>
<li><strong>What if clients automatically retry when requests time out?</strong> At the exact moment <code>W</code> shoots up, retries multiply <code>λ</code> by 2×–3× — so <code>L = λ × W</code> explodes multiplicatively and prevents recovery even after the original glitch passes. During the <strong>AWS us-east-1 incident on 7 December 2021</strong>, an automated scaling activity triggered abnormal client behavior across many internal services, saturating network devices between networks — a classic reminder that runaway concurrency cascades across shared tiers.</li>
<li><strong>What if you run <code>ab -c 100</code> with zero think time and tell the team "we barely survived 100 users"?</strong> If your endpoint takes <code>20 ms</code>, <code>ab -c 100</code> is actually hammering <code>~5,000 RPS</code> — equivalent to <strong>50,000 real human users</strong> clicking every 10 seconds! Always translate between <code>N</code>, <code>Z</code>, <code>λ</code>, and <code>L</code> before alarming (or falsely reassuring) stakeholders.</li>
</ul>

<p><strong>The attacker&#39;s angle — Concurrency exhaustion (weaponizing <code>W</code> in <code>L = λ × W</code>):</strong> Sending gigabits of bandwidth requires an expensive botnet. A clever attacker flips Little&#39;s Law against you: instead of raising <code>λ</code> (huge RPS that triggers basic rate limits), they maximize <code>W</code> so even a tiny trickle of requests fills 100% of your concurrency slots <code>L</code>:</p>
<ul>
<li><strong>Application-layer slow endpoints:</strong> repeatedly calling unpaginated exports, heavy search queries, or LLM chat endpoints that hold worker/DB slots for seconds (you will study business-logic DoS in detail in <a href="/courses/ddos-protection/learn?lessonSlug=ddos-4-4-logic">DDoS Protection 4.4</a> once published).</li>
<li><strong>Connection-layer trickle attacks (Slowloris / Slow POST):</strong> opening hundreds of TCP connections and sending 1 byte every few seconds so proxy or server sockets stay pinned open for minutes with tiny bandwidth (you will study this in detail in <a href="/courses/ddos-protection/learn?lessonSlug=ddos-4-2-slowloris">DDoS Protection 4.2</a> once published).</li>
</ul>
<p><strong>How to defend:</strong> cap <code>W</code> aggressively with strict timeouts at every tier (client header/body timeout in nginx, query <code>statement_timeout</code> in PostgreSQL, <code>AbortSignal.timeout()</code> on outbound fetches), enforce per-user and per-IP rate/concurrency limits (just as <strong>cuongthai.com</strong> limits AI questions per minute, per day, and per IP), isolate slow/expensive endpoints into dedicated queues or worker pools (bulkheads; see <a href="/courses/background-jobs">Queues &amp; Background Jobs</a>), and keep your own load tests strictly legal — only against <code>127.0.0.1</code> or systems you own with explicit approval (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-2-an-toan">Lesson 0.2</a>).</p>

<h3>How teams do this at work</h3>
<p>On production backend and SRE teams, Little&#39;s Law is used every week as both a design calculator and a bullshit detector:</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Translate "N users"</span><span class="lz-d">Convert vague stakeholder requests into a signed-off Workload Table: peak RPS per endpoint, think time <code>Z</code>, burst factor, and SLO.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Size slots + VUs</span><span class="lz-d">Compute <code>L = λ × W_mean</code> with headroom to size DB pools, worker concurrency, and k6 <code>preAllocatedVUs</code>/<code>maxVUs</code> before running on staging.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Audit test output</span><span class="lz-d">After every load run where <code>W_mean</code> is measured independently per request (not derived as <code>time × c / N</code> like in <code>ab</code> or default <code>pgbench</code>), check <code>λ × W_mean ≈ L</code> before sending the report — mismatches expose broken generators, hidden sleeps, or dropped requests.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Watch pool math in CI</span><span class="lz-d">Multiply <code>replicas × pool_size</code> against PostgreSQL <code>max_connections</code> before scaling pods up, and track in-flight concurrency gauges in production.</span></div>
</div>

<ol>
<li><strong>Always check <code>replicas × pool_size &lt; max_connections</code>:</strong> when teams autoscale from 2 to 10 backend containers, a harmless pool of 15 becomes 150 connections and crashes PostgreSQL&#39;s default limit of 100.</li>
<li><strong>Optimize <code>W</code> before buying bigger pools or servers:</strong> in performance reviews, engineers present before/after tables like Demo 2 — proving whether cutting query latency beats raising concurrency limits.</li>
<li><strong>Track active in-flight concurrency alongside RPS and latency:</strong> when an in-flight gauge climbs while RPS stays flat, you immediately know downstream latency <code>W</code> is rising even before timeouts hit.</li>
</ol>

<h3>What interviewers will ask</h3>
<ol>
<li><strong>[Intern / Fresher] "A client says our web app must support 1,000 concurrent users. How do you turn that into a load test?"</strong><br>
<em>Sample answer:</em> "1,000 users" is ambiguous until we know user behavior. Using Interactive Little&#39;s Law <code>λ = N / (W + Z)</code>, 1,000 users reading a page with 10 s think time generate ~100 RPS and only ~2 in-flight requests at <code>W = 20 ms</code>, whereas 1,000 users spamming F5 with <code>Z = 0</code> can push thousands of RPS and 1,000 in-flight slots. I would ask for peak RPS per endpoint, user journey &amp; think time, burst factor, and target <code>p95</code>/<code>p99</code> + error SLO before designing the test.<br>
<em>Likely follow-up ("why?"):</em> "Why not just set <code>vus = 1000</code> with no sleep to be extra safe?" → Because testing 50×–100× beyond real traffic wastes time chasing bottlenecks that do not match production, or over-provisions expensive servers.<br>
<em>Common mistake:</em> Treating "1,000 concurrent users" as "1,000 RPS" (confusing headcount <code>N</code> with throughput <code>λ</code>).</li>

<li><strong>[Fresher → 1–2 years] "Our API handles 400 RPS with an average latency of 50 ms. Roughly how many requests are in flight at any instant, and what happens if average latency drifts to 250 ms?"</strong><br>
<em>Sample answer:</em> By Little&#39;s Law, <code>L = λ × W = 400 × 0.050 = 20</code> in-flight requests on average. If latency increases 5× to <code>250 ms</code> at the same 400 RPS, in-flight concurrency jumps 5× to <code>400 × 0.250 = 100</code> simultaneous requests — consuming 5× the sockets, worker threads, or pool slots.<br>
<em>Likely follow-up ("why?"):</em> "Can I use <code>p95</code> instead of average latency in that calculation?" → No. Little&#39;s Law mathematically requires the arithmetic mean <code>W_mean</code>; plugging in <code>p50</code> underestimates concurrency on right-skewed latency while <code>p95</code>/<code>p99</code> overestimates it.<br>
<em>Common mistake:</em> Forgetting to convert milliseconds to seconds (computing <code>400 × 50 = 20,000</code> instead of <code>20</code>!) or plugging in <code>p99</code>.</li>

<li><strong>[1–2 years] "A closed-model load test runs 50 concurrent workers and reports 200 RPS with an independently measured average latency of 100 ms and zero errors. Do you trust this report?"</strong><br>
<em>Sample answer:</em> No — Little&#39;s Law immediately flags a contradiction because <code>W_mean</code> was measured independently per request. With <code>L = 50</code> active workers and <code>W_mean = 0.1 s</code>, throughput must be <code>λ = 50 / 0.1 = 500 RPS</code>, not 200 RPS. The missing 150 ms per cycle means either the script has hidden think time/sleeps, the load generator itself is CPU/socket-starved, or the tool is only counting a subset of requests (e.g., ignoring fast-failing 429s or retries). (Note: this check only works when <code>W_mean</code> is measured independently per request, such as in k6 or server handler histograms — tools like <code>ab</code> or default <code>pgbench -c</code> compute mean latency as <code>elapsed × c / N</code>, so <code>λ × W = c</code> always holds algebraically and cannot catch hidden discrepancies by itself!)<br>
<em>Likely follow-up ("why?"):</em> "What if the server&#39;s own handler metric says 100 ms?" → Then the missing 150 ms is queueing/network time <em>outside</em> the server handler (client clock = 250 ms vs server clock = 100 ms, connecting Lesson 1.1 and 1.2!).<br>
<em>Common mistake:</em> Accepting the numbers at face value without multiplying <code>λ × W</code> — or conversely, multiplying <code>λ × W</code> on <code>ab</code> / default <code>pgbench -c</code> output and thinking <code>= c</code> proves the numbers are independently verified.</li>

<li><strong>[3+ years] "Our PostgreSQL-backed Spring Boot / Node.js service is slow at peak. A teammate suggests raising the database connection pool from 10 to 100 to multiply throughput 10×. How do you respond?"</strong><br>
<em>Sample answer:</em> Little&#39;s Law says <code>L = λ × W</code>, not that <code>W</code> stays fixed when you raise <code>L</code>. Increasing pool size only raises throughput while database CPU/disk has spare capacity; past hardware saturation, 100 active connections compete for the same few cores, causing context-switch overhead and lock contention that push <code>W</code> up while TPS flattens or drops — plus <code>replicas × 100</code> can blow past <code>max_connections</code>. First measure query latency and CPU utilization; shrinking <code>W</code> (indexes, fixing N+1, caching, never holding DB transactions during outbound HTTP calls) lifts <code>λ = C / W</code> without extra connections, and if many idle/app connections exist, place PgBouncer in front.<br>
<em>Likely follow-up ("why?"):</em> "Does Java 21 virtual threads solve a small DB connection pool?" → No: virtual threads cheaply unblock HTTP worker threads, but the downstream PostgreSQL pool remains the narrow concurrency gate.<br>
<em>Common mistake:</em> Answering "just increase both <code>max_connections</code> and the app pool size until errors stop."</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
<li>Run <code>node chay/perf-1-2-thong-luong/01-little-live-server.mjs</code>. In Part A Row 4 (<code>Skewed</code>), compute <code>λ × W_mean</code> and <code>λ × W_p50</code> by hand and confirm how close <code>λ × W_mean</code> is to <code>L_server</code> compared to <code>λ × W_p50</code>. Then inspect Part B and calculate by hand what RPS and <code>L_server</code> would be if you scaled from <code>80</code> users to <code>1,000</code> users at <code>Z = 800 ms</code> vs <code>Z = 0 ms</code>.</li>
<li>Run <code>node chay/perf-1-2-thong-luong/02-sizing-workers-and-ab.mjs</code> (requires <code>/usr/sbin/ab</code> on macOS or <code>ab</code> from <code>apache2-utils</code> on Linux; set <code>AB_BIN=ab</code> if needed). Temporarily add a fourth test case in the <code>cases</code> array with <code>pool: 24, work: 30</code> and re-run — observe what happens to <code>avgQueueW</code> and <code>maxQ</code> once pool slots match client concurrency <code>c = 24</code> (then restore the original 3 cases).</li>
<li>Run <code>node chay/perf-1-2-thong-luong/03-pgbench-little-real-db.mjs</code> (requires PostgreSQL installed locally and <code>cong-cu/pg-tam.mjs</code> from <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-3-cai-lab">Lesson 0.3</a>). Note your machine&#39;s CPU core count printed on the <code>Env:</code> line (or check <code>sysctl -n hw.ncpu</code> / <code>nproc</code>), verify that <code>Audit Ratio ≈ 1.000</code> by construction, and find the concurrency step past your core count where doubling <code>Clients(-c)</code> gives less than 20% extra TPS while nearly doubling latency.</li>
<li>Open your <code>perf-log.md</code> notebook from <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-4-lab">Milestone 0</a> and write a <strong>Workload &amp; Sizing Table</strong> for your capstone project&#39;s top 3 endpoints: target peak <code>λ</code> (RPS), assumed think time <code>Z</code>, target <code>W_mean</code>, computed <code>L_min = λ × W_mean</code>, and initial slot sizing with <code>1.5×</code> headroom.</li>
</ol>
<p><strong>Done when:</strong> You have all three demo outputs from your own machine confirming <code>λ × W_mean ≈ L_server</code> independently on HTTP (Demo 1A), observing FIX B (<code>pool=4, W=5ms</code>) beating FIX A (<code>pool=16, W=30ms</code>) in Demo 2, spotting diminishing TPS returns past your CPU core count on PostgreSQL (Demo 3), and your <code>perf-log.md</code> contains concrete RPS + think time + slot-sizing math instead of a vague "N users" goal.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Throughput (λ, RPS / TPS)</span><span class="v">The rate of completed requests or transactions per second crossing a system boundary.</span></div>
<div class="kv"><span class="k">In-flight concurrency (L)</span><span class="v">The average number of requests currently inside a tier (both actively executing and waiting in its queue).</span></div>
<div class="kv"><span class="k">Little&#39;s Law (L = λ × W)</span><span class="v">In steady state, average in-flight concurrency equals throughput multiplied by arithmetic mean residence time W.</span></div>
<div class="kv"><span class="k">Think time (Z)</span><span class="v">The pause a human user spends reading or deciding between one response finishing and sending the next request.</span></div>
<div class="kv"><span class="k">Steady state</span><span class="v">Operating condition where average arrival rate equals average completion rate and queues are not growing without bound.</span></div>
<div class="kv"><span class="k">Headroom</span><span class="v">Spare capacity kept above steady-state L_min (e.g., running around 60–70% utilization) so random traffic bursts do not pile up.</span></div>
<div class="kv"><span class="k">Concurrency exhaustion</span><span class="v">Failure or attack where high latency W pins all available connections, threads, or pool slots L even at low RPS.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Keep three metrics separate: <strong>throughput <code>λ</code></strong> (RPS/TPS), <strong>in-flight concurrency <code>L</code></strong> (active + queued inside the tier), and <strong>concurrent users <code>N</code></strong> (humans with open sessions pausing for think time <code>Z</code>).</li>
<li><strong>Little&#39;s Law (<code>L = λ × W</code>)</strong> holds on any stable boundary when <code>L</code>, <code>λ</code>, and <code>W_mean</code> are measured independently (as verified on our live HTTP server in Demo 1A; watch out for closed-model tools like <code>ab</code> and default <code>pgbench -c</code> where <code>λ × W = c</code> is an identity by construction) — and mathematically requires the <strong>arithmetic mean <code>W_mean</code></strong>, never <code>p50</code> or <code>p99</code>.</li>
<li>"1,000 users" is meaningless without think time <code>Z</code> and peak RPS: in Demo 1B, the exact same <code>80</code> virtual users generated <code>37×</code> more RPS and <code>37.7×</code> more server concurrency when <code>Z</code> dropped from <code>800 ms</code> to <code>0 ms</code>.</li>
<li>Always size connections/workers per tier using average busy slots <code>L_min = λ_peak × W_service_mean</code> plus safety headroom (<code>C &gt; L_min</code> so utilization stays ~65%) — and remember the two levers of <code>λ_max = C / W_service</code>: shrinking latency <code>W</code> (Demo 2 FIX B) often beats adding more slots <code>C</code> (FIX A) at zero hardware cost.</li>
<li>Little&#39;s Law is an accounting identity, not a magic multiplier: Demo 3 on real PostgreSQL 14 (10 CPU cores) showed that pushing connections from <code>4</code> to <code>64</code> only raised TPS <code>1.82×</code> while ballooning latency <code>8.8×</code> (and past 10 cores, <code>16 → 64</code> added only <code>+8%</code> TPS for <code>3.7×</code> latency).</li>
<li>Next up in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-3-bao-hoa">Lesson 1.3</a>: what happens as utilization approaches 100% — <strong>saturation</strong>, queue explosions, and finding the <strong>knee of the curve</strong>.</li>
</ul>

<a class="link-card" href="https://www.postgresql.org/docs/current/pgbench.html" target="_blank" rel="noopener">
  <span class="lc-ico">🐘</span>
  <span class="lc-body"><span class="lc-title">PostgreSQL Official Docs — pgbench</span><span class="lc-sub">Official reference for pgbench flags (-c clients, -j threads, -T duration, -f custom scripts) and how TPS and latency average are measured.</span></span>
</a>
<a class="link-card" href="https://github.com/brettwooldridge/HikariCP/wiki/About-Pool-Sizing" target="_blank" rel="noopener">
  <span class="lc-ico">🔌</span>
  <span class="lc-body"><span class="lc-title">HikariCP Wiki — About Pool Sizing</span><span class="lc-sub">Classic engineering breakdown of why smaller database connection pools outperform oversized pools under CPU and disk contention.</span></span>
</a>
<a class="link-card" href="https://grafana.com/docs/k6/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Grafana k6 Documentation</span><span class="lc-sub">Official reference for constant-vus (closed model with sleep) vs constant-arrival-rate (open model with preAllocatedVUs/maxVUs).</span></span>
</a>
<a class="link-card" href="https://httpd.apache.org/docs/2.4/programs/ab.html" target="_blank" rel="noopener">
  <span class="lc-ico">🛠️</span>
  <span class="lc-body"><span class="lc-title">Apache HTTP Server Benchmarking Tool (ab)</span><span class="lc-sub">Official manual for ab concurrency (-c), keep-alive (-k), and why variable response lengths trigger Length failures.</span></span>
</a>
<a class="link-card" href="https://aws.amazon.com/message/12721/" target="_blank" rel="noopener">
  <span class="lc-ico">☁️</span>
  <span class="lc-body"><span class="lc-title">AWS Summary — us-east-1 Event (7 December 2021)</span><span class="lc-sub">Official post-event summary showing how a scaling-triggered surge in client behavior saturated shared network devices.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 1 · Bài 1.2 · Đo cho đúng</span>
<h2>Thông lượng, độ đồng thời và định luật Little: vì sao "1.000 user" vô nghĩa nếu chưa biết RPS và độ trễ</h2>
<p class="lead">Ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-1-do-tre">Bài 1.1</a> bạn đã biết đọc đuôi phân phối độ trễ (<code>p50</code>, <code>p95</code>, <code>p99</code>) để không bị giá trị trung bình đánh lừa. Bài này nối độ trễ sang hai con số mà bất kỳ kỹ sư backend nào cũng bị hỏi trong đặc tả và phỏng vấn: <strong>thông lượng</strong> (throughput — số request mỗi giây, RPS) và <strong>độ đồng thời</strong> (concurrency — bao nhiêu request đang nằm trong hệ cùng một lúc). Học xong bài này, bạn sẽ tự tay kiểm chứng độc lập <strong>Định luật Little (L = λ × W)</strong> trên HTTP server Node.js thật, đo giới hạn mở rộng kết nối trên PostgreSQL 14 thật bằng <code>pgbench</code>, tính ra số kết nối/worker tối thiểu một endpoint cần, và chuyển câu yêu cầu mơ hồ kiểu "chịu được 1.000 user" thành bảng số liệu đo được.</p>

<h3>1. Nhắc nhanh kiến thức cũ và góc nhìn mới dưới tải thật</h3>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/system-design/learn?lessonSlug=sysd-1-2-nut-that">System Design 1.2 — Tìm nút thắt</a> và <a href="/courses/api-design/learn?lessonSlug=api-8-2-mot-may">API &amp; System Design 8.2 — Đo API của bạn</a>: bạn đã gặp công thức Định luật Little (<code>L = λ × W</code>) trên giấy, thấy mô phỏng pool CSDL bị chết đói và dùng Little để kiểm nhanh kết quả test một máy. Bài này không lặp lại các ví dụ đó — ta đi sâu vào thực hành đo thật: kiểm chứng độc lập công thức trên HTTP server sống, so sánh hai đòn bẩy tăng thông lượng (tăng suất vs giảm độ trễ), quét số kết nối trên PostgreSQL <code>pgbench</code> thật, và mổ xẻ vì sao "1.000 người dùng đồng thời" có thể chênh nhau hơn nửa triệu lần về tải thật.</p></div>

<p>Hãy bắt đầu bằng hình ảnh quen thuộc: <strong>quán phở giờ trưa</strong>. Có ba con số hoàn toàn khác nhau mô tả quán phở đó:</p>
<ul>
<li><strong>Thông lượng (<code>λ</code>, đọc là lam-đa — throughput):</strong> tốc độ quán xuất bát phở mỗi phút — ví dụ <strong>4 bát/phút</strong>. Trên API, đây chính là <strong>RPS</strong> (requests per second — số request mỗi giây) hoặc <strong>TPS</strong> (transactions per second — số giao dịch mỗi giây).</li>
<li><strong>Độ trễ / thời gian lưu trong hệ (<code>W</code> — latency / residence time):</strong> tổng thời gian trung bình một khách ở trong hệ thống, <em>tính từ lúc tới cửa quán</em> (xếp hàng chờ bàn + chờ bưng phở + ngồi ăn) tới lúc trả tiền đi ra — ví dụ <strong>15 phút</strong>.</li>
<li><strong>Độ đồng thời đang xử lý (<code>L</code> — in-flight concurrency):</strong> số khách hiện đang ở trong hệ thống (đang ngồi ăn hoặc đang chờ) <em>ngay tại khoảnh khắc này</em>.</li>
</ul>
<p>Nhân hai số đầu lại: nếu ở trạng thái dừng cứ mỗi phút có 4 khách bước vào (và 4 khách ăn xong đi ra), mỗi người tốn trung bình <code>W = 15</code> phút tính từ lúc tới cửa đến lúc ra về, thì tại bất kỳ thời điểm nào BẮT BUỘC có trung bình <code>L = 4 × 15 = 60</code> khách trong quán — nghĩa là quán cần ít nhất <strong>60 ghế</strong> để giữ nổi tốc độ đó mà không ùn tắc. Còn nếu quán chỉ kê <strong>30 ghế</strong> thì sao? Với 15 phút mỗi khách ngồi ăn, 30 ghế chỉ phục vụ tối đa được <code>30 / 15 = 2 bát/phút</code> — quán <strong>không thể đạt nổi 4 bát/phút</strong>: cứ mỗi phút có 4 khách tới nhưng chỉ 2 khách ăn xong, nên hàng chờ ngoài cửa dài thêm +2 người mỗi phút mãi không dừng, <code>W</code> (tính từ lúc tới cửa) phình vượt quá 15 phút liên tục và quán <strong>không còn ở trạng thái dừng (steady state)</strong> nữa! Và hãy để ý con số thứ tư khiến rất nhiều người lẫn lộn: toà văn phòng cạnh quán có <strong>1.000 nhân viên</strong> hay ăn phở ở đây — họ là <em>tổng người dùng có tài khoản</em>, hoàn toàn KHÔNG phải 60 người đang ngồi chiếm ghế trong quán lúc này!</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Tốc độ đến λ</span><span class="lz-t">4 bát / phút</span><span class="lz-d">Thông lượng: tốc độ khách vào và ra khi quán ở trạng thái dừng (steady state — không bị tràn hàng vô hạn).</span></div>
<div class="lz-step"><span class="lz-k">Thời gian ở lại W</span><span class="lz-t">15 phút / khách</span><span class="lz-d">Thời gian trung bình cộng tính từ lúc tới cửa đến lúc ra về (cả chờ lẫn ăn). Bắt buộc phải là trung bình cộng.</span></div>
<div class="lz-step"><span class="lz-k">Số ghế đang dùng L</span><span class="lz-t">L = λ × W = 60</span><span class="lz-d">Số khách trung bình đang có mặt. Nếu khách ngồi ăn lâu gấp đôi (30 phút), quán phải có tới 120 ghế mới giữ nổi mức 4 bát/phút.</span></div>
<div class="lz-step"><span class="lz-k">Khách quanh khu N</span><span class="lz-t">1.000 người</span><span class="lz-d">Người dùng đang hoạt động nhưng phần lớn thời gian đang làm việc (thời gian nghỉ Z), thỉnh thoảng mới ghé — KHÔNG bằng L!</span></div>
</div>

<h3>2. RPS vs độ đồng thời vs số người dùng — kiểm chứng Định luật Little trên HTTP server thật (Demo 1A)</h3>
<p>Khi làm đồ án <strong>LabFlow</strong>, vận hành <strong>cuongthai.com</strong> hay đi thực tập OJT, rất nhiều cuộc tranh luận nảy lửa chỉ vì hai bên gộp chung ba khái niệm khác hẳn nhau thành một chữ "tải":</p>
<ol>
<li><strong>Thông lượng (<code>λ</code>, RPS / TPS):</strong> số request hoàn tất mỗi giây. Trả lời câu "lưu lượng đang đổ qua tầng này nhanh cỡ nào?".</li>
<li><strong>Độ đồng thời đang xử lý (<code>L</code> — in-flight concurrency):</strong> số request đang nằm trong hệ thống ngay lúc này (gồm cả đang chạy lẫn đang xếp hàng chờ trong tầng đó). Trả lời câu "ngay giây này đang chiếm bao nhiêu socket, luồng hay kết nối CSDL?".</li>
<li><strong>Số người dùng đồng thời (<code>N</code> — concurrent / active users):</strong> số con người đang mở web hoặc app trên màn hình. Người thật không bấm máy liên tục không nghỉ: họ bấm một nút, chờ <code>W</code> để server trả lời, rồi dừng lại đọc màn hình một khoảng <strong>thời gian nghỉ thao tác (<code>Z</code> — think time)</strong> trước khi bấm tiếp.</li>
</ol>
<p>Định lý năm 1961 của John Little đúng với <em>mọi</em> hệ thống ổn định ở <strong>trạng thái dừng (steady state)</strong> — tức là tốc độ request đi vào trung bình bằng tốc độ đi ra trung bình, hàng đợi không phình mãi vô hạn — bất kể request tới đều hay tới thành từng chùm ngẫu nhiên, bất kể phục vụ theo thứ tự trước-sau hay ngẫu nhiên:</p>
<p><strong>Tại ranh giới server:</strong> <code>L = λ × W</code> &nbsp;|&nbsp; <strong>Với người dùng tương tác có thời gian nghỉ <code>Z</code>:</strong> <code>N = λ × (W + Z)</code> &nbsp;⇒&nbsp; <code>λ = N / (W + Z)</code> và <code>L_server = λ × W = N × W / (W + Z)</code>.</p>

<p>Đừng dừng ở công thức trên bảng — hãy kiểm chứng nó trên một <strong>HTTP server Node.js chạy thật</strong> (<code>127.0.0.1:19715</code>). Trong tệp <code>chay/perf-1-2-thong-luong/01-little-live-server.mjs</code>, server chạy ở tiến trình con riêng và tự tính tích phân chính xác số request đang nằm trong server theo thời gian (<code>L_server = ∫ inFlight(t) dt / elapsed</code>) — hoàn toàn độc lập với đồng hồ phía client. Phía client bơm tải theo <strong>mô hình mở nhịp cố định (open paced)</strong> ở mức <code>~100 req/s</code> vào bốn endpoint có độ trễ khác nhau (20 ms, 80 ms, 200 ms, và một endpoint lệch đuôi gồm 85% nhanh 15 ms + 15% chậm 215 ms):</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-1-2-thong-luong/01-little-live-server.mjs (trich doan cot loi — ban day du trong repo)</span>
<span class="tok-comment">// Tien trinh con server tu tich phan so request dang xu ly theo thoi gian thuc</span>
function updateArea(now) {
  areaMs += inFlight * (now - lastTick);
  lastTick = now;
}

if (url.pathname === &#39;/api/labs&#39;) {
  const mode = url.searchParams.get(&#39;mode&#39;) || &#39;fixed&#39;;
  const baseMs = Number(url.searchParams.get(&#39;ms&#39;) || 20);
  const id = ++seq;
  <span class="tok-comment">// Che do lech duoi: 85% nhanh (15ms), 15% cham (215ms) -&gt; trung binh ~45ms, p50 ~15ms</span>
  const delayMs = mode === &#39;skewed&#39; ? (id % 20 &lt; 3 ? 215 : 15) : baseMs;

  updateArea(performance.now());
  inFlight++;
  setTimeout(() =&gt; {
    updateArea(performance.now());
    inFlight--;
    completed++;
    res.writeHead(200, { &#39;content-type&#39;: &#39;application/json&#39;, &#39;content-length&#39;: Buffer.byteLength(body) });
    res.end(body);
  }, delayMs);
}</code></pre>

<p>Chạy thử từng bước trên máy của bạn:</p>
<pre><code class="language-bash">node chay/perf-1-2-thong-luong/01-little-live-server.mjs</code></pre>

<p>Output chạy thật Phần A đo trên máy soạn (macOS arm64, Node v26.8.1, một lần chạy — máy bạn sẽ chênh nhẹ vài phần mười mili-giây do bộ hẹn giờ hệ điều hành):</p>
<div class="out">Env: darwin arm64 | Node v26.8.1 | Live HTTP server 127.0.0.1:19715

=== PART A: VERIFY L = lambda * W ON LIVE HTTP SERVER (OPEN PACED ~100 RPS, STEADY STATE) ===
Scenario                 | RPS(lam) | W_mean   | W_p50    | W_p99    | L_server | lam*W_mean | lam*p50(WRONG)
-------------------------+----------+----------+----------+----------+----------+------------+---------------
Fast endpoint (20ms)     |     99.8 |   20.9ms |   20.9ms |   22.6ms |     2.05 |       2.09 |           2.08
Medium endpoint (80ms)   |    100.1 |   81.3ms |   81.0ms |   92.2ms |     8.06 |       8.14 |           8.11
Slow endpoint (200ms)    |    100.1 |  200.9ms |  200.9ms |  202.7ms |    20.05 |      20.12 |          20.12
Skewed (85% 15m/15% 215) |    100.0 |   46.5ms |   16.6ms |  217.8ms |     4.60 |       4.65 |           1.66</div>

<p>Đọc kỹ từng cột trong bảng trên — có ba bài học cực kỳ sắc nét lộ ra ngay lập tức:</p>
<ol>
<li><strong>Cùng đúng một mức <code>100 RPS</code> nhưng đòi độ đồng thời gấp 10 lần chỉ vì độ trễ đổi:</strong> ở <code>20 ms</code> chỉ có trung bình <code>2,05</code> request nằm trong server; ở <code>80 ms</code> tăng lên <code>8,06</code>; ở <code>200 ms</code> vọt lên <code>20,05</code>. Nghĩa là chỉ cần một bản deploy vô tình làm chậm truy vấn PostgreSQL đi 10 lần (quên chỉ mục), số kết nối và bộ nhớ bị chiếm trên server tự động <strong>nhân 10 lần</strong> dù lưu lượng khách truy cập không hề tăng thêm một người nào!</li>
<li><strong>Vì sao cột <code>lam*W_mean</code> nhỉnh hơn <code>L_server</code> khoảng <code>0,04–0,08</code> qua cả 4 dòng (lần lượt là 0,04; 0,08; 0,07 và 0,05)?</strong> Hãy nhớ lại <a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-1-do-tre">Bài 1.1</a> (đồng hồ phía client vs phía server)! <code>W_mean</code> đo ở phía <em>client</em>, còn <code>L_server</code> chỉ đếm lúc request nằm <em>bên trong</em> handler. Chia phần chênh <code>0,04–0,08</code> cho <code>100 req/s</code> ta ước đoán có khoảng <code>~0,4–0,8 ms</code> thời gian phát sinh nằm ngoài handler (suy ra từ độ chênh hai ranh giới chứ không đo riêng tầng mạng — nhiều khả năng gồm TCP loopback, phân tích HTTP và bộ hẹn giờ Node). Định luật Little đúng trên <em>mọi</em> ranh giới, miễn là bạn đo <code>L</code>, <code>λ</code> và <code>W</code> ở <strong>cùng một ranh giới</strong>.</li>
<li><strong>Nhìn vào dòng 4 (<code>Skewed: 85% 15ms / 15% 215ms</code>):</strong> số request thực tế nằm trên server là <code>L_server = 4,60</code>, và phép nhân với trung bình cộng <code>λ × W_mean = 100,0 × 0,0465 = 4,65</code> khớp gần như tuyệt đối. Ngược lại, nếu ai đó thay trung vị <code>p50 = 16,6 ms</code> vào thì chỉ ra <code>1,66</code> — ước tính <strong>thiếu hụt tới 2,8 lần</strong>! Còn nếu thay <code>p99 = 217,8 ms</code> vào thì ra <code>21,8</code> — thổi phồng lên <strong>4,7 lần</strong>!</li>
</ol>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Thay <code>p50</code> hoặc <code>p99</code> vào Định luật Little thay vì trung bình cộng <code>W_mean</code>.</strong> Ở Bài 1.1 ta nhấn mạnh trung bình cộng nói dối về <em>trải nghiệm người dùng</em> (nên SLO bắt buộc dùng <code>p95</code>/<code>p99</code>). Nhưng đây là ngoại lệ toán học bạn phải thuộc lòng: <strong>Định luật Little CHỈ đúng với trung bình cộng <code>W_mean</code></strong>. Với API phân phối lệch phải, thay <code>p50</code> sẽ làm bạn cấp pool kết nối quá nhỏ (dẫn tới timeout hàng loạt), còn thay <code>p99</code> lại làm bạn cấp pool quá to (tốn RAM và làm CSDL chậm vì tranh chấp). Quy tắc nhớ nhanh: <code>p95</code>/<code>p99</code> để đặt SLO, còn <code>W_mean</code> để tính <code>L = λ × W</code>.</p></div>

<h3>3. Vì sao "hệ thống phải chịu 1.000 user" là một yêu cầu mơ hồ (Demo 1B)</h3>
<p>Tình huống này gặp như cơm bữa ở buổi bảo vệ đồ án SWP391, buổi nhận việc OJT ở công ty outsourcing hay vòng phỏng vấn backend: giảng viên, khách hàng hoặc quản lý sản phẩm nói một câu gọn lỏn: <em>"App này phải chịu được 1.000 user!"</em> Nếu bạn gật đầu rồi cắm cổ đi viết script load test ngay, bạn đang tung đồng xu — vì cụm chữ "1.000 user" có thể mang ít nhất <strong>bốn nghĩa hoàn toàn khác nhau</strong>, cách nhau tới <strong>hàng trăm nghìn lần</strong> về RPS thật:</p>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">1.000 tài khoản đã đăng ký (tổng dòng bảng users)</div><div class="lz-nsub">Có khi chỉ 200 người vào mỗi ngày, rải đều suốt 12 tiếng, mỗi người bấm 20 lần ⇒ trung bình chỉ <code>~0,09 RPS</code>. VPS nhỏ nhất cũng nằm ngủ.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">1.000 người dùng hoạt động mỗi ngày (DAU)</div><div class="lz-nsub">Giả sử mỗi người gọi 50 API trong 8 tiếng, giờ cao điểm gấp 5 lần trung bình: <code>50.000 / 28.800 × 5 ≈ 8,7 RPS</code> lúc cao điểm. Vẫn rất nhẹ.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">1.000 người đang mở tab cùng lúc (thời gian nghỉ Z = 10 giây)</div><div class="lz-nsub">Sinh viên đọc nội quy đặt phòng trên LabFlow rồi cứ 10 giây bấm một lần (<code>W = 20 ms</code>): <code>λ = 1.000 / 10,02 ≈ 100 RPS</code>, độ đồng thời trên server chỉ có <code>L ≈ 2</code> request!</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">1.000 người bấm F5 liên tục lúc 07:00 mở đăng ký (Z → 0 giây)</div><div class="lz-nsub">Không hề nghỉ, mỗi request tốn <code>W = 20 ms</code>: lý thuyết bắn tới <code>1.000 / 0,02 = 50.000 RPS</code> và <code>L = 1.000</code> request đang chạy cùng lúc! Nếu server chậm đi còn <code>200 ms</code>, cả 1.000 kết nối lập tức dồn ứ tại cổng!</div></div></div>
</div>

<p>Hãy xem tận mắt điều đó diễn ra trên chính HTTP server ở Demo 1. Trong Phần B của <code>01-little-live-server.mjs</code>, ta giữ nguyên <strong>đúng <code>N = 80</code> người dùng ảo đồng thời</strong> (thu nhỏ 10 lần từ 800 người để chạy gọn trên máy cá nhân) gọi vào cùng endpoint <code>20 ms</code>, và <em>chỉ đổi duy nhất</em> khoảng dừng giữa hai lần bấm (<strong>thời gian nghỉ <code>Z</code></strong>):</p>

<div class="out">=== PART B: WHY "80 CONCURRENT USERS" IS AMBIGUOUS (nominal W = 20ms, CLOSED MODEL, STEADY STATE) ===
User behavior (N=80)     | Think Z | Meas RPS | Theory(W=20) | W_mean  | L_server | Theory L
-------------------------+---------+----------+--------------+---------+----------+---------
Reading lesson (Z=800ms) |   800ms |     96.9 |         97.6 |  21.1ms |     2.01 |     1.95
Browsing rooms (Z=180ms) |   180ms |    393.4 |        400.0 |  20.9ms |     8.15 |     8.00
Flash-sale F5  (Z=0ms)   |     0ms |   3596.9 |       4000.0 |  22.2ms |    75.70 |    80.00</div>

<p>Nhìn kỹ ba dòng số đo thật đó (đo trên máy soạn macOS arm64, Node v26.8.1, một lần chạy; 0 lỗi HTTP):</p>
<ul>
<li><strong>Cùng đúng <code>N = 80</code> người dùng, cùng một server, cùng endpoint 20 ms — nhưng RPS vọt gấp <code>37 lần</code></strong> (từ <code>96,9</code> lên <code>3.596,9 RPS</code>) và <strong>độ đồng thời thật trên server <code>L_server</code> vọt gấp <code>37,7 lần</code></strong> (từ <code>2,01</code> lên <code>75,70</code>) chỉ vì thời gian nghỉ <code>Z</code> tụt từ <code>800 ms</code> xuống <code>0 ms</code>!</li>
<li>Đối chiếu với Định luật Little có thời gian nghỉ <code>λ = N / (W + Z)</code> và <code>L = λ × W</code>: thực đo khớp sát lý thuyết (<code>96,9</code> vs <code>97,6</code>; <code>393,4</code> vs <code>400,0</code>; <code>3.596,9</code> vs <code>4.000,0</code>). <em>Lưu ý về hai cột Theory:</em> cột <code>Theory(W=20)</code> và <code>Theory L</code> đang thay <strong><code>W = 20 ms</code> danh nghĩa</strong> (ví dụ <code>80 / (0,020 + 0,800) = 97,6</code>), KHÔNG dùng <code>W_mean</code> đo được phía client (<code>21,1–22,2 ms</code>). Phần ~1–2 ms cộng thêm từ bộ hẹn giờ/loopback — cùng khoảng 4,3 trên 80 người dùng ảo đang quay vòng ở phía client lúc <code>Z = 0 ms</code> (làm <code>L_server = 75,70</code> thay vì <code>80,00</code>) — giải thích vì sao <code>Meas RPS</code> nằm thấp hơn trần lý thuyết danh nghĩa một chút.</li>
<li><strong>Nhân nhẩm gấp 10 lần cho bài toán thật:</strong> <code>800</code> sinh viên ngồi đọc bài có <code>Z = 8 giây</code> chỉ tạo ra <code>~100 RPS</code> và <code>~2</code> request nằm trên server cùng lúc. Cũng đúng <code>800</code> sinh viên ấy nhưng tới 07:00 bấm F5 đặt phòng lab với <code>Z = 0</code> sẽ tạo ra <strong>hàng nghìn RPS và 800 suất đồng thời</strong>!</li>
</ul>

<p>Chính sự sụp đổ của thời gian nghỉ <code>Z → 0</code> là lý do khiến nhiều hệ thống lớn sập ngay phút mở cửa. Khi <strong>HealthCare.gov</strong> ra mắt ngày <strong>01/10/2013</strong>, hay khi <strong>Ticketmaster</strong> mở bán trước vé tour Taylor Swift Eras Tour ngày <strong>15/11/2022</strong>, người dùng không thong thả ghé vào rồi dừng 15 giây đọc trang — tất cả cùng ập tới đúng một phút và bấm tải lại liên tục, kéo <code>Z</code> về gần 0 và đẩy độ đồng thời thực tế vượt xa mọi dự báo theo ngày bình thường. Vì vậy, mỗi khi nhận yêu cầu "hệ thống phải chịu 1.000 user", đừng đoán mò — hãy lịch sự hỏi lại đúng 4 câu và điền vào bảng:</p>

<table>
<thead><tr><th>Câu hỏi cần chốt với PM / khách hàng / giảng viên</th><th>Vì sao nó đổi hẳn cách thiết kế</th><th>Ví dụ chốt rõ cho LabFlow</th></tr></thead>
<tbody>
<tr><td>1. Tốc độ request cao điểm (<strong>RPS / RPM</strong>) cho từng hành động chính?</td><td>Chốt thẳng <code>λ</code> thay vì đoán mò từ số người.</td><td>Cao điểm 120 RPS trên <code>GET /api/rooms</code>, 30 RPS trên <code>POST /api/bookings</code>.</td></tr>
<tr><td>2. <strong>Thời gian nghỉ <code>Z</code></strong> và hành trình người dùng thật?</td><td>Tách người mở tab <code>N</code> khỏi request đang chạy <code>L</code>.</td><td>Ngày thường <code>Z = 8–15 giây</code>; 07:00 mở đăng ký <code>Z = 1–2 giây</code>.</td></tr>
<tr><td>3. <strong>Ngưỡng SLO</strong> độ trễ và tỉ lệ lỗi là bao nhiêu?</td><td>Khống chế <code>W</code> chấp nhận được và tiêu chí đạt/rớt.</td><td><code>p95 &lt; 150 ms</code>, <code>p99 &lt; 400 ms</code>, lỗi HTTP <code>5xx &lt; 0,5%</code>.</td></tr>
<tr><td>4. <strong>Sóng tải đột biến (burst / spike)</strong> cao gấp mấy lần và kéo dài bao lâu?</td><td>Quyết định khoảng trống an toàn trên mức chạy bình thường.</td><td>Gấp 3× giờ cao điểm trong 5 phút lúc 07:00 ngày mở đăng ký.</td></tr>
</tbody>
</table>

<h3>4. Tính số kết nối và worker cần từ RPS và độ trễ — Đo trước, sửa bằng hai đòn bẩy, đo lại với ApacheBench (Demo 2)</h3>
<p>Bây giờ sang kỹ năng thực chiến nhất của bài: <strong>biết mục tiêu RPS (<code>λ</code>) và độ trễ trung bình (<code>W_mean</code>), cần mở bao nhiêu kết nối hay suất worker là đủ?</strong></p>
<p>Trước hết, nhớ rằng một request đi qua <em>nhiều tầng</em>, và <strong>mỗi tầng có ranh giới riêng cùng phương trình <code>L_i = λ_i × W_i</code> riêng</strong>. Hãy nhìn đúng chồng tầng thật của <strong>cuongthai.com</strong> (và kiến trúc LabFlow chạy trên một VPS 6 GB RAM):</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">1. Biên Cloudflare</span><span class="lz-v">Nhìn thấy trọn độ trễ đầu-cuối <code>W_total</code>. Cắt mọi request kéo dài quá <strong>~100–125 giây</strong> bằng lỗi HTTP <code>524</code> (ràng buộc thật của cuongthai.com). Cache trúng (HIT) cắt giảm <code>λ</code> ngay từ biên trước khi tới VPS.</span></div>
<div class="lz-layer"><span class="lz-k">2. Reverse Proxy nginx</span><span class="lz-v">Giữ đồng thời cả socket từ khách lẫn socket tới backend trong suốt <code>W_upstream</code>. Giới hạn bởi <code>worker_processes × worker_connections</code> và số file descriptor của hệ điều hành.</span></div>
<div class="lz-layer"><span class="lz-k">3. Tầng ứng dụng (Node.js / Spring Boot)</span><span class="lz-v"><strong>Node.js (Express):</strong> một event loop xử lý hàng nghìn chờ I/O bất đồng bộ rất nhẹ (giới hạn bởi RAM, CPU và pool phía sau). <strong>Spring Boot (Tomcat):</strong> kiểu chặn cổ điển giữ 1 luồng hệ điều hành cho mỗi request (mặc định 200 luồng) tới khi dùng virtual thread của Java 21 (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-7-4-thread-pool">Bài 7.4</a>).</span></div>
<div class="lz-layer"><span class="lz-k">4. PostgreSQL + Pool (Prisma / HikariCP)</span><span class="lz-v">Chỉ giữ kết nối CSDL trong đúng khoảng <code>W_db</code> (chạy SQL + giữ giao dịch), KHÔNG giữ lúc truyền dữ liệu về điện thoại khách! Thường là cửa hẹp nhất của cả hệ thống (thường 8–20 suất mỗi tiến trình; xem thêm <a href="/courses/postgresql/learn?lessonSlug=postgresql-14-2-pool-pgbouncer">PostgreSQL 14.2</a>).</span></div>
</div>

<p><strong>Công thức ước lượng khởi điểm (luôn ghi rõ giả định để tự tính lại!):</strong></p>
<ol>
<li>Đo hoặc ước lượng tốc độ cao điểm <code>λ_peak</code> và thời gian <em>xử lý thuần</em> trung bình ngay tại tầng đó <code>W_service_mean</code> (đổi ra giây — không tính thời gian xếp hàng chờ).</li>
<li>Tính số <strong>suất đang bận trung bình</strong> cần thiết: <code>L_min = λ_peak × W_service_mean</code>. Hãy phân biệt rõ với <code>L</code> toàn tầng (gồm cả suất đang chạy lẫn request đang xếp hàng chờ): vì ta chỉ nhân với <code>W_service_mean</code>, <code>L_min</code> chính là số suất bận trung bình — tức sàn tối thiểu ở mức dùng 100%. <em>(Tuyệt đối không đặt cỡ pool bằng đúng <code>L_min</code>!)</em></li>
<li>Cộng thêm khoảng trống an toàn (headroom): cỡ pool cấu hình <code>C</code> phải lớn hơn <code>L_min</code> để mức sử dụng (utilization <code>ρ = L_min / C</code>) giữ quanh 60–70% — nếu không hàng đợi sẽ tăng vọt khi gặp chùm request ngẫu nhiên (ta sẽ chứng minh kỹ ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-3-bao-hoa">Bài 1.3</a>). Chia cho <code>0,65</code> (tương đương dư khoảng <code>1,5×</code>) cho mốc khởi điểm thực dụng: <code>C_start = ceil(L_min / 0,65)</code>.</li>
<li><strong>Ví dụ tự tính lại:</strong> Giả sử API đặt phòng LabFlow cần chịu <code>λ_peak = 300 RPS</code>, mỗi request giữ kết nối PostgreSQL trung bình <code>W_db = 15 ms (0,015 giây)</code>. Khi đó <code>L_min = 300 × 0,015 = 4,5</code> kết nối bận trung bình. Để giữ mức dùng quanh 65%, ta đặt <code>C_start = ceil(4,5 / 0,65) = 7</code> kết nối (nên chọn pool <code>8–10</code> kết nối trên VPS 4 nhân là dư sức!). Giờ giả sử một bản sửa code làm <code>W_db</code> tăng lên <code>150 ms (0,15 giây)</code>: lập tức <code>L_min = 300 × 0,15 = 45</code> kết nối bận — cái pool 10 kết nối đang chạy ngon bỗng tắc cứng ngay lập tức!</li>
</ol>

<p>Giờ đảo ngược quan hệ suất bận đó với một pool cố định cỡ <code>C</code>: ở mức dùng 100% (cả <code>C</code> suất đều bận không nghỉ, <code>L_busy = C</code>), trần thông lượng lý thuyết là <code>λ_max = C / W_service</code>. Một phân số nhỏ xíu đó chỉ ra <strong>HAI đòn bẩy hoàn toàn khác nhau</strong> để tăng thông lượng và dọn sạch hàng đợi khi một tầng bị nghẽn:</p>
<ul>
<li><strong>Đòn bẩy A — Tăng số suất đồng thời (<code>C</code>):</strong> nới pool kết nối / số worker (tốn thêm RAM, socket, và tới ngưỡng sẽ gây tranh chấp CPU).</li>
<li><strong>Đòn bẩy B — Cắt giảm độ trễ xử lý (<code>W_service</code>):</strong> thêm chỉ mục SQL, xoá N+1, hoặc đặt cache — <strong>giữ nguyên <code>C</code> không tăng một kết nối nào!</strong></li>
</ul>

<p>Luật vàng của khoá này là <strong>đo trước → sửa sau → đo lại</strong>. Hãy chạy kiểm chứng CẢ HAI đòn bẩy bằng <strong>ApacheBench thật (<code>/usr/sbin/ab 2.3</code>)</strong> đánh vào HTTP server Node.js (<code>127.0.0.1:19716</code>) có cửa giới hạn suất đồng thời <code>poolLimit</code> (mô phỏng đúng hành vi của pool kết nối Prisma/HikariCP hay giới hạn kết nối upstream đã gặp ở <a href="/courses/networking-for-developers/learn?lessonSlug=netdev-4-5-keepalive-pool">Networking 4.5</a>):</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-1-2-thong-luong/02-sizing-workers-and-ab.mjs (cua gioi han suat dong thoi cua server)</span>
<span class="tok-comment">// Giu do dai byte JSON co dinh de ApacheBench khong bao nham "Failed requests (Length)"</span>
const fixedBody = JSON.stringify({ ok: true, endpoint: &#39;/api/schedule&#39;, rooms: 12 });
const fixedLen = Buffer.byteLength(fixedBody);

function runJob(job) {
  active++;
  const waitMs = performance.now() - job.enqueuedAt;
  queueWaitSum += waitMs;
  setTimeout(() =&gt; {
    active--;
    handled++;
    job.res.writeHead(200, {
      &#39;content-type&#39;: &#39;application/json&#39;,
      &#39;content-length&#39;: fixedLen,
      &#39;x-queue-wait-ms&#39;: waitMs.toFixed(1),
    });
    job.res.end(fixedBody);
    if (queue.length &gt; 0) runJob(queue.shift());
  }, serviceMs);
}

<span class="tok-comment">// Trong handler cua /api/schedule:</span>
if (active &lt; poolLimit) runJob(job);
else {
  queue.push(job);
  if (queue.length &gt; maxQueue) maxQueue = queue.length;
}</code></pre>

<p>Chạy Demo 2 (tự bật server cho từng cấu hình rồi gọi <code>/usr/sbin/ab -q -n 360 -c 24 -k http://127.0.0.1:19716/api/schedule</code>):</p>
<pre><code class="language-bash">node chay/perf-1-2-thong-luong/02-sizing-workers-and-ab.mjs</code></pre>

<p>Output chạy thật đo trên máy soạn (macOS arm64, Node v26.8.1, ApacheBench 2.3, mô hình đóng <code>c = 24</code>, một lần chạy — máy bạn sẽ chênh nhẹ):</p>
<div class="out">Env: darwin arm64 | Node v26.8.1 | ab -q -n 360 -c 24 -k http://127.0.0.1:19716/api/schedule
Closed load model: c = 24 concurrent clients sending 360 requests each case

Case                          | Cap(C/W) |  ab RPS | ab mean | ab p50 | ab p99 | avgQueueW | maxQ | Fail
------------------------------+----------+---------+---------+--------+--------+-----------+------+-----
BEFORE (pool=4, W=30ms)       |    133/s |   124.2 | 193.3ms |  190ms |  206ms |   153.0ms |   20 |    0
FIX A  (pool=16, W=30ms)      |    533/s |   479.7 |  50.0ms |   36ms |   66ms |    14.8ms |    8 |    0
FIX B  (pool=4, W=5ms)        |    800/s |   635.1 |  37.8ms |   37ms |   44ms |    29.1ms |   20 |    0</div>

<p>Đặt cả ba phương án cạnh nhau để thấy sức mạnh của số đo trước–sau:</p>
<table>
<thead><tr><th>Chỉ số đo được</th><th>TRƯỚC (<code>pool=4, W=30ms</code>)</th><th>SỬA A (<code>pool=16, W=30ms</code>)</th><th>SỬA B (<code>pool=4, W=5ms</code>)</th></tr></thead>
<tbody>
<tr><td>Trần lý thuyết <code>C / W</code></td><td>133 req/s</td><td>533 req/s (4,0×)</td><td><strong>800 req/s (6,0×)</strong></td></tr>
<tr><td><code>ab RPS</code> đo thật</td><td>124,2 req/s</td><td>479,7 req/s (<strong>3,86×</strong>)</td><td><strong>635,1 req/s (5,11×)</strong></td></tr>
<tr><td><code>ab mean</code> / <code>p99</code></td><td>193,3 ms / 206 ms</td><td>50,0 ms / 66 ms</td><td><strong>37,8 ms / 44 ms</strong></td></tr>
<tr><td>Chờ hàng đợi TB / dài nhất</td><td>153,0 ms / 20 chờ</td><td><strong>14,8 ms / 8 chờ</strong></td><td>29,1 ms / 20 chờ</td></tr>
<tr><td>Hằng đẳng thức <code>ab</code> (<code>RPS × mean</code>)</td><td><code>24,00</code> (= <code>c</code> theo cấu tạo của <code>ab</code>)</td><td><code>24,00</code> (= <code>c</code> theo cấu tạo của <code>ab</code>)</td><td><code>24,00</code> (= <code>c</code> theo cấu tạo của <code>ab</code>)</td></tr>
</tbody>
</table>

<p>Hai kết luận rút ra từ bảng đo thật này cực kỳ đáng nhớ:</p>
<ol>
<li><strong>Phần có giá trị thật là <code>avgQueueW</code> và <code>maxQ</code> đo độc lập từ server, KHÔNG phải tích <code>RPS × mean</code> của <code>ab</code>:</strong> Vì sao trong <code>ab</code> tích <code>RPS × Time per request (mean)</code> lúc nào cũng bằng đúng <code>24,00</code>? Bởi vì <code>ab</code> tự tính <code>Time per request (mean) = tổng_thời_gian × c / số_request</code> — nên nhân với <code>RPS = số_request / tổng_thời_gian</code> tự triệt tiêu ra đúng <code>c = 24</code>, tức <strong>hằng đẳng thức theo cấu tạo, KHÔNG phải bằng chứng kiểm chứng Định luật Little</strong>! Con số thực sự đắt giá là đồng hồ tự gắn trên server: ở bản TRƯỚC, <code>4</code> suất đang chạy và <code>maxQ = 20</code> request xếp hàng chờ (<code>4 + 20 = 24</code>), khiến mỗi request gánh tới <code>153,0 ms</code> chờ vô ích trên nền 30 ms việc thật. Ở SỬA A (<code>pool = 16</code>), <code>maxQ</code> giảm còn <code>8</code> (<code>16 + 8 = 24</code>) và <code>avgQueueW</code> tụt gấp 10 lần xuống <code>14,8 ms</code>.</li>
<li><strong>SỬA B thắng cả SỬA A mà không thêm một kết nối nào!</strong> Giữ nguyên <code>pool = 4</code> và cắt <code>W_service</code> từ 30 ms xuống 5 ms đẩy RPS tăng <code>5,11×</code> (<code>635,1 RPS</code>, vượt luôn pool 16 kết nối!) và kéo <code>p99</code> giảm gần 5 lần (<code>206 ms → 44 ms</code>) với <code>Fail = 0</code>. Dù <code>maxQ</code> vẫn là <code>20</code> (vì <code>ab</code> luôn giữ 24 client bơm liên tục), mỗi lượt chờ được giải phóng nhanh gấp 6 lần nên <code>avgQueueW</code> chỉ còn <code>29,1 ms</code>. Trước khi vội nới pool hay mua thêm RAM, luôn tự hỏi: <em>"Mình có cắt nhỏ <code>W</code> trước được không?"</em></li>
</ol>

<p><em>Lưu ý về công cụ:</em> <code>ab</code> chạy theo <strong>mô hình đóng</strong> (mỗi kết nối trong 24 kết nối phải chờ phản hồi xong mới gửi tiếp — ta sẽ mổ xẻ vì sao điều này che giấu cú nghẽn của tải mở ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-5-coordinated-omission">Bài 1.5</a>). Trên máy bạn đã cài <strong>Grafana k6</strong> (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-3-cai-lab">Bài 0.3</a>), Định luật Little chính là công thức để đặt <code>preAllocatedVUs</code> và <code>maxVUs</code> cho kịch bản mô hình mở <code>constant-arrival-rate</code> so với mô hình đóng <code>constant-vus</code> có thời gian nghỉ <em>(đoạn này không chạy trong bài — cần cài k6 trên máy của bạn; hành vi tải mở nhịp cố định và tải đóng có thời gian nghỉ tương đương đã chạy thật ở Demo 1 &amp; 2 phía trên)</em>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// labflow-little-open-vs-closed.js — Ban Grafana k6 tuong duong (can cai k6 tren may ban)</span>
import http from &#39;k6/http&#39;;
import { check, sleep } from &#39;k6&#39;;

export const options = {
  scenarios: {
    <span class="tok-comment">// 1. Mo hinh DONG (giong Demo 1B): 80 nguoi dung nghi 0.8s giua 2 lan bam (~97 RPS)</span>
    reading_users: {
      executor: &#39;constant-vus&#39;,
      vus: 80,
      duration: &#39;30s&#39;,
      exec: &#39;browseWithThinkTime&#39;,
    },
    <span class="tok-comment">// 2. Mo hinh MO (giong Demo 1A): giu cung 100 RPS; neu W = 0.08s -&gt; L = 8 VU luc em,</span>
    <span class="tok-comment">//    cap truoc 16 VU (~2x du phong), cho phep len maxVUs = 60 neu W vot len 0.5s</span>
    steady_api_rate: {
      executor: &#39;constant-arrival-rate&#39;,
      rate: 100,
      timeUnit: &#39;1s&#39;,
      duration: &#39;30s&#39;,
      preAllocatedVUs: 16,
      maxVUs: 60,
      startTime: &#39;35s&#39;,
      exec: &#39;hitApiOpen&#39;,
    },
  },
  thresholds: {
    http_req_failed: [&#39;rate&lt;0.01&#39;],
    http_req_duration: [&#39;p(95)&lt;150&#39;],
  },
};

export function browseWithThinkTime() {
  const res = http.get(&#39;http://127.0.0.1:19715/api/labs?ms=20&#39;);
  check(res, { &#39;status 200&#39;: (r) =&gt; r.status === 200 });
  sleep(0.8); <span class="tok-comment">// Thoi gian nghi thao tac Z = 800 ms</span>
}

export function hitApiOpen() {
  const res = http.get(&#39;http://127.0.0.1:19715/api/labs?ms=80&#39;);
  check(res, { &#39;status 200&#39;: (r) =&gt; r.status === 200 });
}</code></pre>
<p>Ta sẽ đi sâu vào các executor của k6 và cảnh báo <code>insufficient VUs</code> (xảy ra đúng lúc <code>λ × W</code> vượt quá <code>maxVUs</code> bạn đặt!) ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-2-mo-dong">Bài 2.2</a> và <a href="/courses/performance-load-testing/learn?lessonSlug=perf-4-1-executor">Bài 4.1</a>.</p>

<h3>5. Quét số kết nối trên PostgreSQL thật bằng pgbench — khi tăng kết nối không còn tăng thông lượng (Demo 3)</h3>
<p>Ở Demo 2, độ trễ 30 ms là hàm <code>setTimeout</code> êm ái không tranh chấp CPU, nên tăng <code>pool</code> từ 4 lên 16 giúp RPS tăng gần như thẳng tắp. Chuyện gì xảy ra trên một <strong>máy chủ PostgreSQL 14 thật</strong>, nơi mỗi kết nối đang chạy là một tiến trình hệ điều hành thật giành nhau nhân CPU, bộ nhớ đệm và khoá nội bộ?</p>
<p>Demo 3 cần tệp <code>cong-cu/pg-tam.mjs</code> đã dựng ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-3-cai-lab">Bài 0.3</a> (nhớ đảm bảo bạn đã tạo thư mục <code>cong-cu/</code> theo Bài 0.3 trước khi chạy). Script tự bật một cụm PostgreSQL 14 tạm trên <code>127.0.0.1:19717</code>, nạp 50.000 lượt đặt phòng LabFlow có chỉ mục trên <code>room_id</code>, làm nóng <code>shared_buffers</code>, chạy <code>pgbench</code> thật qua các bậc <code>c = 1, 4, 8, 16, 32, 64</code> kết nối đồng thời, rồi tự tắt và xoá sạch cụm tạm trong <code>finally</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-1-2-thong-luong/03-pgbench-little-real-db.mjs (can cong-cu/pg-tam.mjs dung o Bai 0.3)</span>
import { batPgTam } from &#39;../../cong-cu/pg-tam.mjs&#39;;
import fs from &#39;node:fs&#39;;
import os from &#39;node:os&#39;;
import path from &#39;node:path&#39;;

const pg = await batPgTam(19717, { conf: [&#39;max_connections=100&#39;] });
const sqlFile = path.join(pg.thuMuc, &#39;labflow-read.sql&#39;);
try {
  pg.psql(&#96;
    CREATE TABLE lab_bookings (id serial PRIMARY KEY, room_id int NOT NULL,
      student_code text NOT NULL, slot_hour int NOT NULL, status text NOT NULL);
    INSERT INTO lab_bookings (room_id, student_code, slot_hour, status)
    SELECT (g % 200) + 1, &#39;SE&#39; || (180000 + (g % 5000)), (g % 12) + 7,
           CASE WHEN g % 10 = 0 THEN &#39;CANCELLED&#39; ELSE &#39;CONFIRMED&#39; END
    FROM generate_series(1, 50000) g;
    CREATE INDEX idx_lab_bookings_room ON lab_bookings(room_id);
    ANALYZE lab_bookings;
  &#96;);
  fs.writeFileSync(
    sqlFile,
    &#39;&#92;set rid random(1, 200)&#92;nSELECT count(*) FROM lab_bookings WHERE room_id = :rid AND status = &#39; +
      &quot;&#39;CONFIRMED&#39;;&#92;n&quot;,
  );
  <span class="tok-comment">// Lam nong shared_buffers, sau do quet c = 1, 4, 8, 16, 32, 64 bang pgbench -T 2 (1 lan chay)</span>
  for (const { c, j } of [{ c: 1, j: 1 }, { c: 4, j: 4 }, { c: 8, j: 4 }, { c: 16, j: 4 }, { c: 32, j: 4 }, { c: 64, j: 4 }]) {
    const out = pg.chay(&#39;pgbench&#39;, [&#39;-n&#39;, &#39;-c&#39;, String(c), &#39;-j&#39;, String(j), &#39;-T&#39;, &#39;2&#39;, &#39;-f&#39;, sqlFile, &#39;postgres&#39;]);
    <span class="tok-comment">// Tach tps va latency average; Audit(lam*W) = c theo cau tao o pgbench -c mo hinh dong</span>
  }
} finally {
  await pg.tat();
}</code></pre>

<p>Chạy Demo 3 trên máy bạn:</p>
<pre><code class="language-bash">node chay/perf-1-2-thong-luong/03-pgbench-little-real-db.mjs</code></pre>

<p>Output chạy thật đo trên máy soạn (macOS arm64, <strong>10 lõi CPU</strong> theo <code>sysctl -n hw.ncpu</code>, Node v26.8.1, PostgreSQL 14.19, 2 giây mỗi bậc, một lần chạy — máy bạn sẽ khác theo số lõi CPU và lịch trình hệ điều hành):</p>
<div class="out">Env: darwin arm64 (10 CPU cores) | Node v26.8.1 | PostgreSQL 14.19 (Homebrew) on 127.0.0.1:19717
Workload: pgbench custom read on 50,000 rows (indexed room_id), 2s per step (single run)

Clients(-c) | Threads(-j) |   TPS (lambda) | Latency avg (W) | Audit(lam*W) | Audit Ratio
------------+-------------+----------------+-----------------+--------------+------------
          1 |           1 |         6389.0 |        0.157 ms |         1.00 |       1.003
          4 |           4 |        19478.7 |        0.205 ms |         3.99 |       0.998
          8 |           4 |        20818.0 |        0.384 ms |         7.99 |       0.999
         16 |           4 |        32688.9 |        0.489 ms |        15.98 |       0.999
         32 |           4 |        32288.2 |        0.991 ms |        32.00 |       1.000
         64 |           4 |        35367.1 |        1.810 ms |        64.01 |       1.000</div>

<p>Hãy đọc thật chậm 6 dòng kết quả từ PostgreSQL thật này — đây là ranh giới phân biệt kỹ sư hiểu bản chất với người chỉ chỉnh cấu hình theo cảm tính:</p>
<ol>
<li><strong>Vì sao <code>Audit Ratio ≈ 1,000</code> chỉ là kiểm toán số liệu, KHÔNG phải bằng chứng kiểm chứng Định luật Little:</strong> trong <code>pgbench -c</code> (mô hình đóng, không có think time), chính <code>pgbench</code> tính <code>latency average = thời_gian × c / số_giao_dịch</code>. Do đó tích <code>TPS × latency_avg = c</code> đúng <strong>theo định nghĩa / theo cấu tạo</strong> (độ lệch nhỏ <code>0,998–1,003</code> chỉ là sai số làm tròn 3 chữ số thập phân của <code>latency average</code>). Cột <code>Audit(lam*W)</code> và <code>Audit Ratio</code> chỉ có tác dụng <strong>kiểm toán số liệu</strong> (đảm bảo script parse đúng output), tuyệt đối không phải bằng chứng thực nghiệm! Muốn kiểm chứng Định luật Little <em>thật sự</em> trên PostgreSQL, bạn phải đo <code>L</code> <strong>độc lập</strong> — chẳng hạn lấy mẫu định kỳ <code>SELECT count(*) FROM pg_stat_activity WHERE state = &#39;active&#39;</code> để đếm backend đang chạy trong lúc benchmark, hoặc chạy <code>pgbench</code> theo mô hình mở có điều tiết tốc độ với cờ <code>--rate</code> kèm <code>-L</code> để <code>L</code> không bị ghim cứng vào <code>-c</code>.</li>
<li><strong>Tăng kết nối vượt quá 10 lõi CPU của máy nhanh chóng đụng lợi ích giảm dần trong khi độ trễ phình vọt:</strong>
  <ul>
  <li>Từ <code>c = 1 → 4</code> (còn nằm gọn trong 10 lõi CPU mà PostgreSQL và <code>pgbench</code> dùng chung): TPS nhảy vọt <strong>3,05×</strong> (<code>6.389,0 → 19.478,7</code>) trong khi độ trễ trung bình vẫn rất thấp (<code>0,157 → 0,205 ms</code>).</li>
  <li>Từ <code>c = 4 → 64</code> (gấp <strong>16×</strong> kết nối!): TPS chỉ tăng <strong>1,82×</strong> (<code>19.478,7 → 35.367,1</code>), trong khi độ trễ trung bình phình gấp <strong>8,8×</strong> (<code>0,205 → 1,810 ms</code>)! Riêng đoạn vượt qua mốc 10 lõi CPU từ <code>c = 16 → 64</code> (tăng gấp 4 lần kết nối), TPS chỉ nhích thêm <strong>+8%</strong> (<code>32.688,9 → 35.367,1</code>) trong khi độ trễ tăng gấp <strong>3,7×</strong> (<code>0,489 → 1,810 ms</code>)!</li>
  <li><em>Thẳng thắn về nhiễu đo:</em> để ý bậc <code>c = 32</code> (<code>32.288,2 TPS</code>) hơi lõm xuống dưới <code>c = 16</code> (<code>32.688,9 TPS</code>) trước khi <code>c = 64</code> nhích lên lại. Vì mỗi bậc chỉ chạy <strong>2 giây và một lần đo duy nhất</strong>, chỗ lõm nhỏ ở <code>c = 32</code> hoàn toàn có thể chỉ là <strong>nhiễu đo / lịch trình hệ điều hành</strong>, chưa đủ làm bằng chứng khẳng định contention! Muốn kết luận contention chắc chắn, bạn cần cửa sổ đo dài hơn (30–60 giây), lặp nhiều lần chạy, và soi thêm chỉ số CPU cùng wait event của PostgreSQL (Chương 6 &amp; Chương 8).</li>
  </ul>
</li>
</ol>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Tưởng Định luật Little là "nút bấm tăng tốc thần kỳ" (tăng pool gấp 10 để RPS tăng gấp 10).</strong> <code>L = λ × W</code> là một <strong>đẳng thức kế toán</strong>, KHÔNG hứa rằng <code>W</code> sẽ đứng yên khi bạn nâng <code>L</code>! Một khi nhân CPU hay đĩa đã chạm trần, mở 100 hay 200 kết nối PostgreSQL không hề đẻ thêm nhân CPU — nên phương trình buộc phải tự cân bằng bằng cách làm <strong><code>W</code> (độ trễ) phình nổ</strong> vì chuyển ngữ cảnh và tranh chấp khoá. Đó chính là tinh thần cốt lõi của bài viết kinh điển <em>About Pool Sizing</em> của HikariCP — ta sẽ đo điểm gãy ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-3-bao-hoa">Bài 1.3</a> và tinh chỉnh cỡ pool PostgreSQL chuyên sâu ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-8-4-pool">Bài 8.4</a>.</p></div>

<h3>6. "Nếu… thì sao?" và góc kẻ xấu lợi dụng độ đồng thời</h3>
<p>Kiểm tra độ chắc tay của bạn bằng ba tình huống giả định sát thực tế và góc nhìn bảo mật:</p>
<ul>
<li><strong>Nếu một API phía sau (cổng LLM hay cổng thanh toán) bỗng chậm từ 200 ms lên 20 giây thì sao?</strong> Dù lưu lượng người dùng giữ nguyên không đổi ở <code>10 RPS</code>, độ đồng thời <code>L = λ × W</code> lập tức nhảy từ <code>10 × 0,2 = 2</code> kết nối lên <code>10 × 20 = 200</code> kết nối đang treo cùng lúc — đủ đánh sập trọn 200 luồng mặc định của Tomcat hoặc làm nghẽn RAM/socket trên VPS! Trên <strong>cuongthai.com</strong>, Cloudflare cắt thẳng mọi request chạy quá ~100–125 giây (lỗi <code>524</code>), nên mọi tác vụ AI chạy lâu đều phải đẩy sang stream hoặc chạy nền thay vì ôm cứng một kết nối HTTP.</li>
<li><strong>Nếu client tự động gửi lại (retry) ngay khi thấy timeout thì sao?</strong> Đúng lúc <code>W</code> đang phình to nhất, lượt gửi lại nhân <code>λ</code> lên gấp 2–3 lần — làm <code>L = λ × W</code> phình theo cấp số nhân và khoá cứng hệ thống không tự hồi phục được. Trong <strong>sự cố AWS us-east-1 ngày 07/12/2021</strong>, một thao tác tự động tăng dung lượng đã kích hoạt hành vi bất thường của rất nhiều client nội bộ, làm nghẽn các thiết bị mạng giữa hai mạng — bài học thực tế về cách sóng độ đồng thời dây chuyền đánh sập hạ tầng dùng chung.</li>
<li><strong>Nếu bạn chạy <code>ab -c 100</code> không thời gian nghỉ rồi báo sếp "hệ thống chỉ vừa đủ gánh 100 user"?</strong> Với endpoint <code>20 ms</code>, <code>ab -c 100</code> thực chất đang xả khoảng <code>~5.000 RPS</code> — tương đương <strong>50.000 người dùng thật</strong> bấm mỗi 10 giây một lần! Luôn quy đổi rõ giữa <code>N</code>, <code>Z</code>, <code>λ</code> và <code>L</code> trước khi báo động (hoặc trấn an nhầm) cả đội.</li>
</ul>

<p><strong>Góc kẻ xấu — Làm cạn kiệt suất đồng thời (concurrency exhaustion) bằng cách đánh vào <code>W</code>:</strong> Để bơm hàng chục gigabit băng thông phá đường truyền, kẻ xấu phải thuê cả mạng botnet tốn kém. Kẻ tấn công thông minh sẽ dùng chính Định luật Little <code>L = λ × W</code> chống lại bạn: thay vì đẩy <code>λ</code> lên cao (dễ bị giới hạn tốc độ chặn ngay), chúng tối đa hoá <code>W</code> để chỉ một lượng request nhỏ xíu cũng chiếm sạch 100% suất đồng thời <code>L</code>:</p>
<ul>
<li><strong>Đánh vào endpoint chậm ở tầng ứng dụng:</strong> gọi liên tiếp các route xuất báo cáo không phân trang, tìm kiếm nặng, hoặc gọi LLM khiến mỗi request giữ suất worker/CSDL nhiều giây (bạn sẽ học kỹ ở <a href="/courses/ddos-protection/learn?lessonSlug=ddos-4-4-logic">Chống DDoS 4.4</a> khi bài ra mắt).</li>
<li><strong>Tấn công nhỏ giọt tầng kết nối (Slowloris / Slow POST):</strong> mở hàng trăm kết nối TCP rồi cứ vài giây gửi 1 byte để ghim chặt socket của proxy/web server suốt nhiều phút với băng thông siêu nhỏ (bạn sẽ học kỹ ở <a href="/courses/ddos-protection/learn?lessonSlug=ddos-4-2-slowloris">Chống DDoS 4.2</a> khi bài ra mắt).</li>
</ul>
<p><strong>Cách phòng thủ:</strong> chặn trần <code>W</code> nghiêm ngặt ở mọi tầng (timeout đọc header/body trên nginx, <code>statement_timeout</code> trong PostgreSQL, <code>AbortSignal.timeout()</code> cho mọi lời gọi <code>fetch</code> ra ngoài), đặt giới hạn tần suất và đồng thời theo từng người dùng và từng IP (như <strong>cuongthai.com</strong> giới hạn số câu hỏi AI theo phút, theo ngày và theo IP), tách việc nặng sang pool riêng hoặc hàng đợi chạy nền (mẫu vách ngăn bulkhead; xem thêm <a href="/courses/background-jobs">Hàng đợi &amp; Tác vụ nền</a>), và luôn giữ đúng ranh giới pháp lý từ <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-2-an-toan">Bài 0.2</a> — chỉ đo tải lên <code>127.0.0.1</code> hoặc hệ thống của chính mình khi đã được duyệt.</p>

<h3>Ở công ty làm thế nào</h3>
<p>Tại các đội backend và SRE thực chiến, Định luật Little được dùng hằng tuần như cả thước đo thiết kế lẫn máy phát hiện báo cáo sai:</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Dịch "N user" ra số</span><span class="lz-d">Biến yêu cầu mơ hồ thành Bảng Tải có người duyệt: RPS cao điểm từng route, thời gian nghỉ <code>Z</code>, hệ số đột biến và SLO.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Định cỡ suất &amp; VU</span><span class="lz-d">Tính <code>L = λ × W_mean</code> kèm khoảng trống an toàn để chốt cỡ pool CSDL, số worker và <code>preAllocatedVUs</code>/<code>maxVUs</code> của k6 trên staging.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Kiểm toán kết quả đo</span><span class="lz-d">Sau mỗi lần chạy test mà <code>W_mean</code> được đo độc lập cho từng request (không tự suy từ <code>thời_gian × c / N</code> như <code>ab</code> hay <code>pgbench</code> mặc định), hãy nhân kiểm <code>λ × W_mean ≈ L</code> trước khi gửi tech lead — số lệch lớn là dấu hiệu máy phát tải nghẽn, có <code>sleep</code> ẩn hoặc bỏ sót request.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Giữ trần pool trong CI</span><span class="lz-d">Nhân <code>số replica × cỡ pool</code> so với <code>max_connections</code> của PostgreSQL trước khi scale pod, và đặt đồng hồ đo in-flight cạnh RPS trên bảng giám sát.</span></div>
</div>

<ol>
<li><strong>Luôn kiểm phép nhân <code>số bản sao × cỡ pool &lt; max_connections</code>:</strong> khi hệ thống tự scale từ 2 lên 10 container backend, một pool 15 kết nối trông vô hại lập tức thành 150 kết nối và đâm thủng trần mặc định 100 của PostgreSQL.</li>
<li><strong>Ưu tiên cắt <code>W</code> trước khi mua máy hay tăng pool:</strong> trong báo cáo hiệu năng gửi tech lead, kỹ sư luôn đặt bảng trước–sau giống Demo 2 để chứng minh tối ưu độ trễ lợi hơn nới kết nối thế nào.</li>
<li><strong>Đặt chỉ số độ đồng thời đang xử lý (in-flight gauge) ngay cạnh RPS và độ trễ:</strong> khi RPS đứng yên mà đường in-flight leo dốc, bạn biết ngay độ trễ <code>W</code> phía sau đang tăng trước cả khi lỗi timeout kịp bùng phát.</li>
</ol>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
<li><strong>[Intern / Fresher] "Khách hàng yêu cầu web phải chịu được 1.000 user cùng lúc. Bạn biến yêu cầu đó thành kế hoạch load test thế nào?"</strong><br>
<em>Câu trả lời mẫu:</em> "1.000 user" còn mơ hồ vì thiếu hành vi thao tác. Theo Định luật Little có thời gian nghỉ <code>λ = N / (W + Z)</code>, 1.000 người đọc trang với <code>Z = 10 giây</code> chỉ tạo ~100 RPS và ~2 request chạy song song (khi <code>W = 20 ms</code>), còn 1.000 người bấm F5 với <code>Z = 0</code> có thể tạo hàng nghìn RPS và 1.000 suất đồng thời. Em sẽ hỏi chốt 4 số: RPS cao điểm từng endpoint, hành trình &amp; thời gian nghỉ <code>Z</code>, hệ số đột biến, và SLO <code>p95</code>/<code>p99</code> + tỉ lệ lỗi.<br>
<em>Câu hỏi đào sâu ("vì sao?"):</em> "Sao không đặt luôn <code>vus = 1000</code> không <code>sleep</code> test cho an toàn?" → Vì bơm tải gấp 50–100 lần thực tế sẽ làm cả đội đi tối ưu những nút thắt giả hoặc tốn tiền mua máy chủ quá dư.<br>
<em>Lỗi hay gặp:</em> Đánh đồng "1.000 user đồng thời" thành "1.000 RPS" (nhầm số người <code>N</code> với thông lượng <code>λ</code>).</li>

<li><strong>[Fresher → 1–2 năm] "API đang chịu 400 RPS với độ trễ trung bình 50 ms. Trung bình có bao nhiêu request đang xử lý cùng lúc, và chuyện gì xảy ra nếu độ trễ tăng lên 250 ms?"</strong><br>
<em>Câu trả lời mẫu:</em> Theo Định luật Little, <code>L = λ × W = 400 × 0,050 = 20</code> request đang chạy cùng lúc. Nếu độ trễ tăng gấp 5 lên <code>250 ms</code> ở cùng mức 400 RPS, số request đồng thời lập tức tăng gấp 5 lên <code>400 × 0,250 = 100</code> — ngốn gấp 5 lần socket, luồng hoặc suất pool.<br>
<em>Câu hỏi đào sâu ("vì sao?"):</em> "Thay <code>p95</code> vào chỗ <code>W</code> trong công thức đó được không?" → Không. Định luật Little về mặt toán học bắt buộc dùng trung bình cộng <code>W_mean</code>; thay <code>p50</code> sẽ tính thiếu suất cho API lệch phải, còn thay <code>p95</code>/<code>p99</code> sẽ tính vống lên.<br>
<em>Lỗi hay gặp:</em> Quên đổi mili-giây sang giây (nhân <code>400 × 50 = 20.000</code> thay vì <code>20</code>!) hoặc thay nhầm <code>p99</code>.</li>

<li><strong>[1–2 năm] "Một bài load test mô hình đóng chạy 50 worker song song báo 200 RPS, độ trễ trung bình đo độc lập từng request là 100 ms và 0 lỗi. Bạn có tin báo cáo đó không?"</strong><br>
<em>Câu trả lời mẫu:</em> Không — Định luật Little bắt lỗi ngay lập tức vì <code>W_mean</code> được đo độc lập cho từng request. Với <code>L = 50</code> worker luôn chạy và <code>W_mean = 0,1 giây</code>, thông lượng phải bằng <code>λ = 50 / 0,1 = 500 RPS</code>, không thể là 200 RPS. 150 ms biến mất mỗi vòng chứng tỏ hoặc kịch bản có <code>sleep</code> ẩn, hoặc chính máy phát tải đang nghẽn CPU/socket, hoặc công cụ đang bỏ sót một nhóm request (ví dụ lỗi 429 hay retry không tính). (Lưu ý: phép kiểm này chỉ có tác dụng khi <code>W_mean</code> do công cụ đo độc lập từng request như k6 hay metric trên server — còn các công cụ như <code>ab</code> hay <code>pgbench -c</code> mặc định tự tính độ trễ trung bình bằng <code>thời_gian × c / N</code> nên <code>λ × W = c</code> luôn đúng theo đại số và tự nó không phát hiện được sai lệch ẩn!)<br>
<em>Câu hỏi đào sâu ("vì sao?"):</em> "Nếu 100 ms đó lấy từ log handler trên server thì sao?" → Vậy 150 ms còn lại là thời gian xếp hàng và mạng nằm <em>ngoài</em> handler (đồng hồ client 250 ms vs server 100 ms — nối thẳng Bài 1.1 với Bài 1.2!).<br>
<em>Lỗi hay gặp:</em> Tin luôn báo cáo mà không nhân thử <code>λ × W</code> — hoặc ngược lại, nhân <code>λ × W</code> trên output của <code>ab</code> / <code>pgbench -c</code> mặc định rồi tưởng ra đúng <code>c</code> là đã kiểm chứng độc lập.</li>

<li><strong>[3+ năm] "Dịch vụ Node.js / Spring Boot gọi PostgreSQL bị chậm giờ cao điểm. Đồng nghiệp đề xuất tăng pool CSDL từ 10 lên 100 để thông lượng tăng gấp 10 lần. Bạn phản biện thế nào?"</strong><br>
<em>Câu trả lời mẫu:</em> <code>L = λ × W</code> là đẳng thức chứ không đảm bảo <code>W</code> đứng yên khi tăng <code>L</code>. Tăng pool chỉ tăng TPS khi CPU/đĩa của PostgreSQL còn rảnh; vượt ngưỡng bão hoà, 100 kết nối tranh nhau vài nhân CPU sẽ gây chuyển ngữ cảnh và tranh chấp khoá làm <code>W</code> tăng vọt trong khi TPS đứng im hoặc giảm — chưa kể <code>số replica × 100</code> dễ vượt <code>max_connections</code>. Cần đo thời gian truy vấn và CPU trước: rút ngắn <code>W</code> (chỉ mục, bỏ N+1, cache, tuyệt đối không giữ giao dịch CSDL lúc gọi HTTP ngoài) giúp nâng <code>λ = C / W</code> mà không thêm kết nối; nếu có nhiều app cần chia sẻ kết nối thì đặt PgBouncer phía trước.<br>
<em>Câu hỏi đào sâu ("vì sao?"):</em> "Bật Java 21 virtual threads có giải quyết được pool CSDL nhỏ không?" → Không: virtual thread chỉ giải phóng luồng HTTP rẻ hơn, còn pool kết nối PostgreSQL phía sau vẫn là cửa hẹp giữ nguyên giới hạn <code>C / W_db</code>.<br>
<em>Lỗi hay gặp:</em> Trả lời "cứ tăng đồng thời cả <code>max_connections</code> lẫn cỡ pool tới khi hết lỗi timeout".</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
<li>Chạy <code>node chay/perf-1-2-thong-luong/01-little-live-server.mjs</code>. Ở Phần A dòng 4 (<code>Skewed</code>), tự lấy máy tính nhân <code>λ × W_mean</code> và <code>λ × W_p50</code> rồi đối chiếu với <code>L_server</code>. Sau đó nhìn Phần B và tự tính ra giấy xem nếu nâng từ <code>80</code> lên <code>1.000</code> người dùng thì RPS và <code>L_server</code> bằng bao nhiêu khi <code>Z = 800 ms</code> so với <code>Z = 0 ms</code>.</li>
<li>Chạy <code>node chay/perf-1-2-thong-luong/02-sizing-workers-and-ab.mjs</code> (cần <code>/usr/sbin/ab</code> trên macOS hoặc gói <code>apache2-utils</code> trên Linux; đặt <code>AB_BIN=ab</code> nếu đường dẫn khác). Thử thêm tạm một cấu hình thứ tư vào mảng <code>cases</code> với <code>pool: 24, work: 30</code> rồi chạy lại — quan sát <code>avgQueueW</code> và <code>maxQ</code> đổi ra sao khi số suất pool vừa khớp độ đồng thời <code>c = 24</code> (sau đó trả lại 3 cấu hình ban đầu).</li>
<li>Chạy <code>node chay/perf-1-2-thong-luong/03-pgbench-little-real-db.mjs</code> (cần đã cài PostgreSQL cục bộ và có tệp <code>cong-cu/pg-tam.mjs</code> dựng ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-3-cai-lab">Bài 0.3</a>). Ghi nhận số lõi CPU máy bạn in ở dòng <code>Env:</code> (hoặc kiểm bằng <code>sysctl -n hw.ncpu</code> / <code>nproc</code>), xác nhận cột <code>Audit Ratio ≈ 1,000</code> theo cấu tạo, rồi chỉ ra đúng bậc vượt qua số lõi CPU mà khi tăng gấp đôi <code>Clients(-c)</code>, TPS tăng chưa tới 20% trong khi độ trễ gần như tăng gấp đôi.</li>
<li>Mở sổ tay <code>perf-log.md</code> của bạn từ <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-4-lab">Mốc dự án 0</a> và thêm <strong>Bảng Tải &amp; Định Cỡ</strong> cho 3 endpoint quan trọng nhất của đề tài cuối khoá: mục tiêu <code>λ</code> cao điểm (RPS), thời gian nghỉ <code>Z</code> giả định, <code>W_mean</code> mục tiêu, <code>L_min = λ × W_mean</code>, và cỡ suất khởi điểm đã nhân khoảng trống an toàn <code>1,5×</code>.</li>
</ol>
<p><strong>Đạt khi:</strong> Bạn có đủ kết quả chạy thật của cả ba demo trên máy mình chứng minh độc lập <code>λ × W_mean ≈ L_server</code> trên HTTP (Demo 1A), thấy tận mắt SỬA B (<code>pool=4, W=5ms</code>) vượt mặt SỬA A (<code>pool=16, W=30ms</code>) ở Demo 2, nhận ra lợi ích TPS giảm dần khi vượt số lõi CPU trên PostgreSQL (Demo 3), và tệp <code>perf-log.md</code> đã ghi rõ bảng RPS + thời gian nghỉ + số suất tính toán thay cho câu chung chung "chịu N user".</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Throughput (Thông lượng — λ, RPS / TPS)</span><span class="v">Số request hoặc giao dịch hoàn tất mỗi giây đi qua một ranh giới hệ thống.</span></div>
<div class="kv"><span class="k">In-flight concurrency (Độ đồng thời đang xử lý — L)</span><span class="v">Số request trung bình đang nằm trong một tầng tại cùng một thời điểm (cả đang chạy lẫn đang chờ trong hàng đợi).</span></div>
<div class="kv"><span class="k">Little&#39;s Law (Định luật Little — L = λ × W)</span><span class="v">Ở trạng thái dừng, độ đồng thời trung bình bằng thông lượng nhân thời gian lưu trung bình cộng W.</span></div>
<div class="kv"><span class="k">Think time (Thời gian nghỉ thao tác — Z)</span><span class="v">Khoảng dừng người dùng thật bỏ ra để đọc hoặc suy nghĩ giữa lúc nhận xong phản hồi và lúc bấm gửi request kế tiếp.</span></div>
<div class="kv"><span class="k">Steady state (Trạng thái dừng)</span><span class="v">Trạng thái vận hành ổn định khi tốc độ đến trung bình bằng tốc độ hoàn tất trung bình và hàng đợi không phình vô hạn.</span></div>
<div class="kv"><span class="k">Headroom (Khoảng trống an toàn)</span><span class="v">Phần năng lực dự phòng giữ cao hơn L_min (thường chạy quanh mức dùng 60–70%) để hấp thụ các chùm request đột biến.</span></div>
<div class="kv"><span class="k">Concurrency exhaustion (Cạn kiệt suất đồng thời)</span><span class="v">Sự cố hoặc tấn công khi độ trễ W quá cao ghim kín toàn bộ kết nối, luồng hoặc suất pool L dù RPS rất thấp.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Luôn tách rạch ròi ba đại lượng: <strong>thông lượng <code>λ</code></strong> (RPS/TPS), <strong>độ đồng thời đang xử lý <code>L</code></strong> (đang chạy + đang xếp hàng trong tầng), và <strong>số người dùng đồng thời <code>N</code></strong> (người đang mở phiên có thời gian nghỉ <code>Z</code>).</li>
<li><strong>Định luật Little (<code>L = λ × W</code>)</strong> đúng trên mọi ranh giới ổn định khi <code>L</code>, <code>λ</code> và <code>W_mean</code> được đo độc lập (như đã kiểm chứng trên HTTP server sống ở Demo 1A; đừng nhầm với các công cụ mô hình đóng như <code>ab</code> hay <code>pgbench -c</code> mặc định nơi <code>λ × W = c</code> là hằng đẳng thức theo cấu tạo) — và bắt buộc phải dùng <strong>trung bình cộng <code>W_mean</code></strong>, tuyệt đối không dùng <code>p50</code> hay <code>p99</code>.</li>
<li>Câu "1.000 user" là vô nghĩa nếu thiếu thời gian nghỉ <code>Z</code> và RPS cao điểm: ở Demo 1B, cùng đúng <code>80</code> người dùng ảo tạo ra RPS cao gấp <code>37×</code> và độ đồng thời server cao gấp <code>37,7×</code> khi <code>Z</code> tụt từ <code>800 ms</code> xuống <code>0 ms</code>.</li>
<li>Tính cỡ kết nối/worker theo từng tầng bằng số suất bận trung bình <code>L_min = λ_peak × W_service_mean</code> cộng khoảng trống an toàn (<code>C &gt; L_min</code> để mức dùng quanh 65%) — và luôn nhớ hai đòn bẩy của <code>λ_max = C / W_service</code>: rút ngắn độ trễ <code>W</code> (Demo 2 SỬA B) thường hiệu quả hơn hẳn việc tăng thêm kết nối <code>C</code> (SỬA A).</li>
<li>Định luật Little là đẳng thức cân bằng chứ không phải phép nhân tốc độ miễn phí: Demo 3 trên PostgreSQL 14 thật (10 lõi CPU) cho thấy tăng kết nối từ <code>4</code> lên <code>64</code> chỉ mua thêm <code>1,82×</code> TPS trong khi độ trễ vọt gấp <code>8,8×</code> (riêng đoạn vượt 10 lõi <code>16 → 64</code> chỉ tăng <code>+8%</code> TPS đổi lấy <code>3,7×</code> độ trễ).</li>
<li>Bài tiếp theo ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-3-bao-hoa">Bài 1.3</a>: chuyện gì xảy ra khi mức sử dụng tiến sát 100% — <strong>bão hoà</strong>, hàng đợi bùng nổ và cách tìm <strong>điểm gãy của đường cong</strong>.</li>
</ul>

<a class="link-card" href="https://www.postgresql.org/docs/current/pgbench.html" target="_blank" rel="noopener">
  <span class="lc-ico">🐘</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức PostgreSQL — pgbench</span><span class="lc-sub">Hướng dẫn chuẩn các cờ của pgbench (-c số client, -j số luồng, -T thời lượng, -f kịch bản SQL) và cách tính TPS, độ trễ trung bình.</span></span>
</a>
<a class="link-card" href="https://github.com/brettwooldridge/HikariCP/wiki/About-Pool-Sizing" target="_blank" rel="noopener">
  <span class="lc-ico">🔌</span>
  <span class="lc-body"><span class="lc-title">HikariCP Wiki — About Pool Sizing</span><span class="lc-sub">Bài viết kỹ thuật kinh điển giải thích vì sao pool kết nối CSDL nhỏ và gọn lại chạy nhanh hơn pool quá lớn dưới tranh chấp CPU và đĩa.</span></span>
</a>
<a class="link-card" href="https://grafana.com/docs/k6/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Grafana k6</span><span class="lc-sub">Tài liệu chuẩn về executor constant-vus (mô hình đóng có sleep) so với constant-arrival-rate (mô hình mở đặt preAllocatedVUs/maxVUs).</span></span>
</a>
<a class="link-card" href="https://httpd.apache.org/docs/2.4/programs/ab.html" target="_blank" rel="noopener">
  <span class="lc-ico">🛠️</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức ApacheBench (ab)</span><span class="lc-sub">Hướng dẫn các cờ độ đồng thời (-c), keep-alive (-k), và lý do độ dài phản hồi thay đổi làm ab báo lỗi Length.</span></span>
</a>
<a class="link-card" href="https://aws.amazon.com/message/12721/" target="_blank" rel="noopener">
  <span class="lc-ico">☁️</span>
  <span class="lc-body"><span class="lc-title">Báo cáo sự cố AWS — us-east-1 ngày 07/12/2021</span><span class="lc-sub">Bản tổng kết chính thức về sự cố khi thao tác tăng dung lượng kích hoạt sóng hành vi bất thường của client làm nghẽn thiết bị mạng.</span></span>
</a>
</div>
`,
    },
    {
      title: "1.3 — Saturation and the knee of the curve|||1.3 — Bão hoà và điểm gãy của đường cong",
      slug: "perf-1-3-bao-hoa",
      type: "LESSON",
      isFreePreview: true,
      description: "Hiểu vì sao độ trễ tăng vọt phi tuyến khi mức sử dụng tiến sát 100%, chứng minh hàng đợi hình thành trước khi CPU toàn máy chạm trần trên Node.js và PostgreSQL 14, tìm điểm gãy bằng test tăng dần mô hình mở, và chừa khoảng trống an toàn kết hợp load shedding.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 1 · Lesson 1.3 · Measuring correctly</span>
<h2>Saturation and the knee of the curve: why 90% load does not mean "just 10% slower"</h2>
<p class="lead">At the end of <a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-2-thong-luong">Lesson 1.2</a>, we added a rule of thumb to Little&#39;s Law: never size a connection pool or server right at <code>L_min = λ × W</code> — keep steady utilization near 60–70%. Why can&#39;t you run a VPS or database comfortably at 95% and squeeze full value out of your hardware? In this lesson, you will measure the <strong>hockey-stick curve</strong> live with an open-model stepped ramp test, see queues and <code>p99</code> explode while whole-host CPU is still under 10%, apply an operational rule to locate the <strong>knee of the curve</strong> on Node.js, observe queue lag and SLO violations grow on real PostgreSQL 14 (<code>pgbench --rate</code>) before and after adding an index, and prove before-and-after how <strong>load shedding</strong> and <strong>headroom</strong> keep a system standing under overload.</p>

<h3>1. Why latency explodes as utilization approaches 100%</h3>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/system-design/learn?lessonSlug=sysd-1-2-nut-that">System Design 1.2 — Finding bottlenecks</a> and <a href="/courses/observability-monitoring/learn?lessonSlug=obs-5-1-tre-vong-lap">Observability 5.1 — Event loop delay</a>: you saw the hockey-stick queuing curve in a paper/simulation model and saw why single-core Node.js CPU saturation hides inside multi-core host CPU%. We do not repeat those examples here — instead, we run live open-model stepped ramp tests on Node.js HTTP and <code>node:cluster</code> to locate the knee and measure queue wait directly, watch queues and SLO violations worsen on real PostgreSQL 14 (<code>pgbench --rate</code>) before and after adding an index, and test load shedding vs headroom under overload.</p></div>

<p>Go back to our lunchtime <strong>pho shop</strong>. Suppose one chef takes an average of <strong>15 seconds</strong> to finish a bowl — so the kitchen&#39;s hard ceiling is <strong>4 bowls per minute</strong> (100% utilization). Now imagine two very different worlds:</p>
<ul>
<li><strong>Robot customers:</strong> one customer walks in every <em>exact</em> <strong>15.15 seconds</strong>, and every bowl takes an <em>exact</em> <strong>15.00 seconds</strong>. Even with the kitchen running at <strong>≈99% utilization</strong>, the line length is <strong>zero</strong>! Nobody ever waits.</li>
<li><strong>Real human customers (random bursts):</strong> even when the average rate is 3.6 customers/minute (<strong>90% utilization</strong>), real people arrive in clusters — 0 people for twenty seconds, then 5 coworkers walk in together, and one big order takes 30 seconds instead of 15.</li>
</ul>
<p>Here is the core physics of every queue on Earth (servers, routers, database pools, expressway tollbooths): <strong>waiting time does not grow linearly with load — it explodes as idle slack <code>(1 − ρ)</code> shrinks toward zero.</strong> For a single worker handling random (Poisson) arrivals and exponentially distributed service times (the classic <code>M/M/1</code> queue), average queue wait follows a clean ratio:</p>
<p><strong>Queue wait intuition (single worker, M/M/1):</strong> <code>W_queue = W_service × ρ / (1 − ρ)</code>, where <code>ρ = λ / λ_max</code> is <strong>utilization</strong> (fraction of time the resource is busy, from <code>0</code> to <code>1</code>).</p>

<table>
<thead><tr><th>Utilization <code>ρ</code></th><th>Idle slack <code>1 − ρ</code></th><th>Wait multiplier <code>ρ / (1 − ρ)</code></th><th>Total time if <code>W_service = 20 ms</code></th><th>What the user feels</th></tr></thead>
<tbody>
<tr><td><code>50%</code> (0.50)</td><td><code>50%</code></td><td><code>1.0×</code></td><td><code>40 ms</code></td><td>Snappy; small bursts clear instantly.</td></tr>
<tr><td><code>60%</code> (0.60)</td><td><code>40%</code></td><td><code>1.5×</code></td><td><code>50 ms</code></td><td>Comfortable operating headroom.</td></tr>
<tr><td><code>70%</code> (0.70)</td><td><code>30%</code></td><td><code>2.3×</code></td><td><code>67 ms</code></td><td>Approaching the knee; bursts start leaving a short line.</td></tr>
<tr><td><code>80%</code> (0.80)</td><td><code>20%</code></td><td><code>4.0×</code></td><td><code>100 ms</code></td><td>Inside the knee; queue wait already exceeds actual work 4×.</td></tr>
<tr><td><code>90%</code> (0.90)</td><td><code>10%</code></td><td><code>9.0×</code></td><td><code>200 ms</code></td><td>Steep wall: +10 points of load more than doubled queue wait!</td></tr>
<tr><td><code>95%</code> (0.95)</td><td><code>5%</code></td><td><code>19.0×</code></td><td><code>400 ms</code></td><td><strong>4.75× longer wait</strong> than at 80% for only +15 points of load.</td></tr>
<tr><td><code>99%</code> (0.99)</td><td><code>1%</code></td><td><code>99.0×</code></td><td><code>2,000 ms</code></td><td>Effective freeze even though utilization is still "below 100%".</td></tr>
</tbody>
</table>

<p><em>Precision note:</em> That exact <code>ρ / (1 − ρ)</code> multiplier assumes a single-server <code>M/M/1</code> queue with exponentially distributed service times. <strong>Demo 1 below will not match the exact numbers in this table:</strong> its measured curve shifts to the right (knee around <code>≈77–88%</code> utilization) and shows a much tighter light-load <code>p99</code> (<code>≈45 ms</code> for a <code>20 ms</code> mean, whereas a pure exponential service time with a <code>20 ms</code> mean would yield <code>p99 ≈ 92 ms</code>) because Demo 1 is a <strong>4-worker <code>M/G/4</code></strong> server with lower-variance service times. Use the table strictly for intuition about the <strong>hockey-stick shape</strong> as <code>ρ → 100%</code>. Let us map the four regions of every system&#39;s load curve:</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Zone 1 · 0–60%</span><span class="lz-t">Flat headroom zone</span><span class="lz-d">Throughput grows linearly with load; queues stay near zero; <code>p50</code>, <code>p95</code>, and <code>p99</code> stay nearly flat.</span></div>
<div class="lz-step"><span class="lz-k">Zone 2 · ~70–85%</span><span class="lz-t">The knee (bend)</span><span class="lz-d">Random bursts no longer drain before the next burst arrives. Queues form and <code>p95</code>/<code>p99</code> visibly bend upward while <code>p50</code> still looks calm.</span></div>
<div class="lz-step"><span class="lz-k">Zone 3 · ~85–99%</span><span class="lz-t">Steep wall</span><span class="lz-d">Tiny increases in traffic cause huge jumps in queue depth and tail latency. Every extra 5% RPS costs multiples of latency.</span></div>
<div class="lz-step"><span class="lz-k">Zone 4 · ≥ 100%</span><span class="lz-t">Saturation cliff</span><span class="lz-d">Throughput stops rising (or drops from thrashing). Arrivals outpace completions, queues grow unbounded, and timeouts/5xx erupt.</span></div>
</div>

<h3>2. Finding the "knee" with an open-model stepped ramp test (Demo 1A)</h3>
<p>You cannot spot the knee from a single load test at one fixed RPS. If you only run at <code>120 RPS</code>, everything looks great; if you jump straight to <code>250 RPS</code>, everything is on fire and you still do not know where the bend started. Instead, engineers run a <strong>stepped ramp test</strong> (increasing arrival rate in discrete steps, holding each step steady long enough to measure) using an <strong>open arrival model</strong> (new requests keep arriving at the target Poisson rate regardless of how slow the server gets — we dive deeper into open vs closed models in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-2-mo-dong">Lesson 2.2</a>).</p>
<p>Notice the crucial difference between two points on that ramp, plus a concrete <strong>operational rule</strong> for picking them in practice:</p>
<ul>
<li><strong>The knee of the curve (optimum operating limit):</strong> operationally, pick the <strong>last load step</strong> where <code>p99 ≤ SLO</code> (or, before you have a formal SLO, <code>p99 ≤ 2× baseline p99</code>) <em>and</em> queue wait <code>QWait</code> is still small relative to service time — right before tail latency bends sharply upward.</li>
<li><strong>Safe steady-state operating point:</strong> set your normal peak operating ceiling to <strong>60–70% of that knee step</strong> (leaving headroom for bursts, N+1 failover, and background work, detailed in Section 5).</li>
<li><strong>The cliff / breaking point (saturation ceiling):</strong> the load where throughput hits its flat ceiling (or bends backward) and errors/timeouts take over.</li>
</ul>
<p>Let us watch both points appear on a live Node.js HTTP server (<code>127.0.0.1:19718</code>) in <code>chay/perf-1-3-bao-hoa/01-knee-step-ramp.mjs</code>. The server enforces a 4-worker pool with realistic variable service time averaging <code>20 ms</code> (so the theoretical ceiling is <code>4 / 0.020 = 200 RPS</code>), and measures its own exact time-integrated <code>PoolUtil</code>, average queue depth <code>AvgQ</code>, and average queue wait <code>QWait_ms</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-1-3-bao-hoa/01-knee-step-ramp.mjs (core server queue + utilization integration)</span>
function integrate(now) {
  const dt = now - lastTick;
  if (dt &gt; 0) {
    busySlotMs += active * dt;
    queueDepthMs += queue.length * dt;
    lastTick = now;
  }
}

<span class="tok-comment">// Inside GET /api/rooms/search handler:</span>
if (active &lt; poolLimit) {
  startJob(job);
} else if (queue.length &gt;= maxQueueCap) {
  shed503++;
  res.writeHead(503, { &#39;content-type&#39;: &#39;application/json&#39;, &#39;retry-after&#39;: &#39;1&#39; });
  res.end(shedBody);
} else {
  queue.push(job);
}</code></pre>

<p>Run Demo 1 on your machine:</p>
<pre><code class="language-bash">node chay/perf-1-3-bao-hoa/01-knee-step-ramp.mjs</code></pre>

<p>Real output of Part A measured on the authoring machine (macOS arm64, Node v26.8.1, <strong>1.4 seconds per step</strong>, single run — numbers on your machine will vary slightly due to OS timer jitter):</p>
<div class="out">Env: darwin arm64 | Node v26.8.1 | Live HTTP server 127.0.0.1:19718
Server: pool = 4 workers, mean service = 20 ms (theoretical ceiling = 200 RPS)

=== PART A: OPEN-MODEL POISSON STEPPED RAMP (FINDING THE KNEE) ===
Target | GoodRPS | PoolUtil | AvgQ | QWait_ms |   p50   |   p95   |   p99   | Timeout
-------+---------+----------+------+----------+---------+---------+---------+--------
    40 |    38.5 |    19.6% |  0.0 |      0.0 |  18.0ms |  39.5ms |  44.7ms |       0
    80 |    78.5 |    40.7% |  0.0 |      0.6 |  18.6ms |  40.3ms |  46.4ms |       0
   120 |   115.0 |    58.8% |  0.2 |      1.7 |  19.0ms |  40.8ms |  48.3ms |       0
   155 |   149.8 |    77.0% |  0.7 |      4.6 |  21.8ms |  46.6ms |  57.7ms |       0
   175 |   173.0 |    88.1% |  1.4 |      8.0 |  26.1ms |  53.3ms |  66.9ms |       0
   195 |   187.1 |    94.9% |  4.9 |     26.0 |  48.3ms |  76.8ms |  87.3ms |       0
   225 |   196.4 |    98.5% | 19.7 |     90.0 | 112.1ms | 207.1ms | 225.7ms |       0</div>

<p>Trace every column from top to bottom — you can literally <em>see</em> the hockey stick with your bare eyes:</p>
<ol>
<li><strong><code>40 → 120 RPS</code> (<code>PoolUtil 19.6% → 58.8%</code> — flat zone):</strong> throughput triples, yet <code>QWait_ms</code> stays under <code>1.7 ms</code>, <code>p50</code> barely budges (<code>18.0 → 19.0 ms</code>), and <code>p99</code> stays flat in the <code>44–49 ms</code> band (pure service-time tail).</li>
<li><strong><code>155 → 175 RPS</code> (<code>PoolUtil 77.0% → 88.1%</code> — the knee):</strong> applying our operational rule (baseline <code>p99 = 44.7 ms</code>, so <code>2× baseline ≈ 89 ms</code>, or a tighter <code>SLO = 70 ms</code>), <code>155–175 RPS</code> is the last zone where <code>p99</code> stays well under budget (<code>57.7–66.9 ms</code>) and <code>QWait_ms</code> stays small (<code>4.6–8.0 ms</code>) before the next step shoots up. Taking <strong>60–70%</strong> of this knee puts safe steady operating load around <strong><code>100–120 RPS</code></strong>. Notice how much earlier <code>QWait_ms</code> and <code>p99</code> warn you than <code>Timeout</code> (still <code>0</code>!).</li>
<li><strong><code>195 → 225 RPS</code> (<code>PoolUtil 94.9% → 98.5%</code> — steep wall &amp; saturation ceiling):</strong> pushing target load by only <code>+30 RPS</code> (<code>+15%</code>) buys just <code>+9.3 GoodRPS</code> (hitting the ~200 RPS wall), yet <code>AvgQ</code> jumps <strong>4.0×</strong> (<code>4.9 → 19.7</code>), <code>QWait_ms</code> jumps <strong>3.5×</strong> (<code>26.0 → 90.0 ms</code>), and <code>p99</code> rockets to <strong><code>225.7 ms</code></strong> (<strong>5.0×</strong> baseline)!</li>
</ol>
<div class="callout warn"><p><strong>Measurement window note:</strong> Each step in Demo 1A runs for only <strong>1.4 seconds</strong> (and <strong>1.8 seconds</strong> in Demo 1B) so the demo finishes quickly on a laptop. Because the window is so short, queues near or above 100% are still in a <strong>transient buildup state</strong> — <code>AvgQ</code> and <code>QWait_ms</code> are directional indicators rather than steady-state averages, and <code>p99</code> is computed from only a few dozen to a few hundred samples per step (~56 samples at 40 RPS up to ~315 samples at 225 RPS). On real staging, hold each step steady for <strong>1–3 minutes</strong> (as in the k6 script below) so queues stabilize and tail percentiles are statistically reliable.</p></div>

<p>On your own machine with <strong>Grafana k6</strong> installed (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-3-cai-lab">Lesson 0.3</a>), you run this open-model stepped ramp using the <code>ramping-arrival-rate</code> executor. Because <code>ramping-arrival-rate</code> <strong>linearly interpolates</strong> toward <code>target</code> across a stage&#39;s <code>duration</code>, every step after the initial baseline needs <strong>two stages</strong>: a short jump (<code>5s</code>) to reach the new rate followed by a flat hold stage (<code>1m</code>–<code>3m</code>) at that same target so queues can stabilize <em>(this snippet is not executed in the article because k6 is not installed in the authoring sandbox; the equivalent open-model Poisson stepped ramp ran in Demo 1A above)</em>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// labflow-knee-ramp.js — Grafana k6 open-model stepped ramp (requires k6 installed locally; not executed here)</span>
import http from &#39;k6/http&#39;;
import { check } from &#39;k6&#39;;

export const options = {
  scenarios: {
    find_knee: {
      executor: &#39;ramping-arrival-rate&#39;,
      startRate: 40,
      timeUnit: &#39;1s&#39;,
      preAllocatedVUs: 20,
      maxVUs: 200,
      stages: [
        { target: 40, duration: &#39;1m&#39; },   <span class="tok-comment">// Step 1: hold 40 RPS (~20% util, baseline)</span>
        { target: 120, duration: &#39;5s&#39; },  <span class="tok-comment">// Jump to Step 2</span>
        { target: 120, duration: &#39;1m&#39; },  <span class="tok-comment">// Step 2: hold 120 RPS (~60% util, headroom)</span>
        { target: 155, duration: &#39;5s&#39; },  <span class="tok-comment">// Jump to Step 3</span>
        { target: 155, duration: &#39;1m&#39; },  <span class="tok-comment">// Step 3: hold 155 RPS (~77% util, near knee)</span>
        { target: 195, duration: &#39;5s&#39; },  <span class="tok-comment">// Jump to Step 4</span>
        { target: 195, duration: &#39;1m&#39; },  <span class="tok-comment">// Step 4: hold 195 RPS (~95% util, steep wall)</span>
        { target: 225, duration: &#39;5s&#39; },  <span class="tok-comment">// Jump to Step 5</span>
        { target: 225, duration: &#39;1m&#39; },  <span class="tok-comment">// Step 5: hold 225 RPS (&gt;100%, saturation cliff)</span>
      ],
    },
  },
  thresholds: {
    http_req_failed: [&#39;rate&lt;0.01&#39;],
    http_req_duration: [&#39;p(95)&lt;100&#39;, &#39;p(99)&lt;200&#39;],
  },
};

export default function () {
  const res = http.get(&#39;http://127.0.0.1:19718/api/rooms/search&#39;);
  check(res, { &#39;status 200&#39;: (r) =&gt; r.status === 200 });
}</code></pre>
<p>We cover <code>ramping-arrival-rate</code>, stage design, and sizing <code>maxVUs</code> in full depth in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-4-1-executor">Lesson 4.1</a>.</p>

<h3>3. Queues form BEFORE CPU hits 100% — and why host CPU% hides saturation (Demo 2)</h3>
<p>One of the most expensive misconceptions among junior developers is staring at a VPS monitoring graph, seeing <strong>CPU = 25%</strong>, and concluding <em>"CPU is fine, our backend isn&#39;t saturated!"</em> In real production stacks (Node.js/Express, Spring Boot, PostgreSQL, Docker), queues form and <code>p99</code> explodes <strong>long before whole-machine CPU reaches 100%</strong> for four concrete reasons:</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">1. Single-core saturation (Node.js)</span><span class="lz-v">A Node.js process executes JavaScript on <strong>1 event-loop thread</strong>. On a 4-core VPS (or 10-core laptop), saturating that 1 core shows only <strong>25%</strong> (or <strong>10%</strong>) whole-host CPU while requests queue behind the blocked event loop.</span></div>
<div class="lz-layer"><span class="lz-k">2. Finite software pools</span><span class="lz-v">A Prisma/HikariCP pool of 10 connections or a Tomcat pool of 200 threads can hit 100% utilization (and build a huge wait queue) while host CPU is at <strong>15%</strong> waiting on slow downstream queries or external HTTP calls (see <a href="/courses/postgresql/learn?lessonSlug=postgresql-14-2-pool-pgbouncer">PostgreSQL lesson 14.2</a>).</span></div>
<div class="lz-layer"><span class="lz-k">3. Row locks &amp; Disk I/O wait</span><span class="lz-v">50 requests trying to <code>UPDATE</code> the same hot LabFlow room slot form a serialized lock queue inside PostgreSQL while CPU sits mostly idle waiting on locks or <code>iowait</code>.</span></div>
<div class="lz-layer"><span class="lz-k">4. Container CPU quota throttling</span><span class="lz-v">A Docker container capped at <code>--cpus=1</code> on an 8-core host gets throttled by Linux cgroups (<code>nr_throttled</code>) even though host CPU is 12% (see <a href="/courses/docker/learn?lessonSlug=dk-2-5-gioi-han-restart">Docker lesson 2.5</a>; measured deeply in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-10-2-container">Lesson 10.2</a>).</span></div>
</div>

<p>Let us prove Cause #1 live on our authoring machine (10 CPU cores) with <code>chay/perf-1-3-bao-hoa/02-cpu-queue-before-100.mjs</code> (port <code>19719</code>). Our HTTP route <code>/api/schedule-digest</code> runs real synchronous CPU work (7,000 SHA-256 rounds, calibrated at <code>3.01 ms/req</code> → theoretical 1-core ceiling <code>~332 RPS</code>). We step open-model Poisson traffic from <code>25%</code> to <code>105%</code> of 1 core while simultaneously recording <strong>1-core CPU%</strong> (<code>process.cpuUsage()</code>), <strong>whole-host CPU%</strong>, <strong>Event Loop lag p99</strong> (<code>monitorEventLoopDelay</code>), and <strong>HTTP p50/p95/p99</strong>. Then in Part B we fix saturation by running <strong>2 <code>node:cluster</code> workers</strong> and re-measure at the exact same peak rate:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-1-3-bao-hoa/02-cpu-queue-before-100.mjs (per-core CPU + event loop lag snapshot)</span>
const h = monitorEventLoopDelay({ resolution: 1 });
h.enable();

function snapshot() {
  const cpu = process.cpuUsage(cpu0);
  const wallUs = Math.max(1000, (performance.now() - wall0) * 1000);
  const oneCorePct = ((cpu.user + cpu.system) / wallUs) * 100;
  const hostCpuPct = oneCorePct / os.cpus().length;
  const elLagP99Ms = h.percentile(99) / 1e6;
  return { oneCorePct, hostCpuPct, elLagP99Ms };
}</code></pre>

<p>Run Demo 2 on your machine:</p>
<pre><code class="language-bash">node chay/perf-1-3-bao-hoa/02-cpu-queue-before-100.mjs</code></pre>

<p>Real output measured on the authoring machine (macOS arm64, 10 CPU cores, Node v26.8.1, single run — numbers depend on your CPU speed and core count):</p>
<div class="out">Env: darwin arm64 (10 CPU cores) | Node v26.8.1 | 127.0.0.1:19719
Calibrated CPU work: 3.01 ms/req (7000 SHA-256 rounds) -&gt; 1-core ceiling ~332 RPS

=== PART A: 1 NODE WORKER — QUEUE &amp; EVENT-LOOP LAG BEFORE HOST CPU HITS 100% ===
Step (% 1-core) | Target | ActRPS | 1CoreCPU | HostCPU | EL_Lag_p99 | HTTP_p50 | HTTP_p95 | HTTP_p99
----------------+--------+--------+----------+---------+------------+----------+----------+---------
25% of 1 core   |     83 |   82.7 |    28.6% |    2.9% |      6.3ms |    3.4ms |    6.7ms |    6.9ms
50% of 1 core   |    166 |  165.4 |    55.6% |    5.6% |      7.7ms |    4.7ms |   10.1ms |   12.7ms
70% of 1 core   |    232 |  231.5 |    76.4% |    7.6% |     12.9ms |    6.7ms |   16.8ms |   23.9ms
85% of 1 core   |    282 |  280.1 |    88.7% |    8.9% |     34.7ms |   11.4ms |   49.3ms |  161.8ms
95% of 1 core   |    315 |  304.3 |    96.4% |    9.6% |     70.3ms |   50.9ms |   98.4ms |  174.5ms
105% of 1 core  |    348 |  307.9 |    98.1% |    9.8% |    112.9ms |   87.0ms |  499.2ms |  993.1ms

=== PART B: BEFORE (1 WORKER) vs AFTER (2 CLUSTER WORKERS) AT 348 RPS ===
Config            | Target | ActRPS | AvgCore% | HostCPU | EL_Lag_p99 | HTTP_p50 | HTTP_p95 | HTTP_p99
------------------+--------+--------+----------+---------+------------+----------+----------+---------
BEFORE (1 worker) |    348 |  307.9 |    98.1% |    9.8% |    112.9ms |   87.0ms |  499.2ms |  993.1ms
AFTER (2 workers) |    348 |  347.0 |    60.9% |   12.2% |      4.0ms |    3.7ms |    9.9ms |   12.6ms</div>

<p>Stare at three extraordinary facts in that real measurement:</p>
<ol>
<li><strong>Queues explode well before 100% — even on the single saturated core:</strong> between <code>70%</code> and <code>85%</code> of 1 core (<code>1CoreCPU</code> moves from <code>76.4% → 88.7%</code>), <code>EL_Lag_p99</code> jumps <strong>2.7×</strong> (<code>12.9 → 34.7 ms</code>) and <code>HTTP_p99</code> jumps <strong>6.8×</strong> (<code>23.9 → 161.8 ms</code>) while <code>HTTP_p50</code> is still a deceptively calm <code>11.4 ms</code>!</li>
<li><strong>Whole-host CPU lied the entire time:</strong> at <code>105% of 1 core</code> (<code>348 RPS</code>), actual RPS hits a brick wall at <code>307.9</code>, event loop lag hits <code>112.9 ms</code>, and <code>HTTP_p99</code> explodes to <strong><code>993.1 ms</code> (144× baseline!)</strong> — yet <code>HostCPU</code> still sits peacefully at <strong><code>9.8%</code></strong>!</li>
<li><strong>Measure Before → Fix → Measure After (Part B):</strong> adding a second Node.js worker via <code>node:cluster</code> (with requests round-robined across both workers) brings per-worker utilization down from <code>98.1% → 60.9%</code> (right inside the safe headroom zone!), restores full throughput (<code>307.9 → 347.0 RPS</code>), slashes <code>EL_Lag_p99</code> <strong>28×</strong> (<code>112.9 → 4.0 ms</code>), and collapses <code>HTTP_p99</code> <strong>78.8×</strong> (<code>993.1 → 12.6 ms</code>)! Look closely at <code>HostCPU</code>: it actually <em>increased</em> from <code>9.8% → 12.2%</code> because the server is now completing 347 RPS instead of stalling at 307.9 — proving why <strong>latency + saturation</strong> matter far more than raw host CPU%.</li>
</ol>

<div class="pitfall co-tieu-de"><p><strong>Trap — Glancing at host CPU% (e.g., 25% on a 4-core VPS) and declaring "not a CPU bottleneck."</strong> Whole-host CPU averages all cores together and hides single-core saturation completely. On Node.js, always plot <strong>per-process CPU%</strong> AND <strong><code>monitorEventLoopDelay</code> p99</strong> next to HTTP <code>p95</code>/<code>p99</code>. On multi-threaded servers like Spring Boot/Tomcat, plot active thread pool utilization and queue length next to per-core CPU and container throttling.</p></div>

<p><strong>Where to actually measure saturation on each resource:</strong> never guess from one host CPU graph — every resource has its own queue/saturation signal (we will organize all of these into the full <strong>USE Method</strong> checklist in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-4-use-red">Lesson 1.4</a>):</p>
<table>
<thead><tr><th>Resource</th><th>Utilization metric (busy %)</th><th>Saturation metric (queued / throttled work)</th></tr></thead>
<tbody>
<tr><td><strong>Linux CPU (VM / host)</strong></td><td>Per-core CPU% (<code>mpstat</code>, <code>top</code>)</td><td>Run-queue length (<code>vmstat</code> column <code>r</code>, <code>load average</code> vs core count)</td></tr>
<tr><td><strong>Container CPU quota</strong></td><td>Container CPU usage ÷ CPU limit</td><td>Linux cgroups throttling (<code>nr_throttled</code>, <code>throttled_usec</code> in <code>cpu.stat</code>)</td></tr>
<tr><td><strong>Node.js event loop</strong></td><td>Single-process CPU% (<code>process.cpuUsage()</code>)</td><td>Event loop delay <code>p99</code> (<code>monitorEventLoopDelay</code>)</td></tr>
<tr><td><strong>App DB / Thread pool</strong></td><td>Active connections or threads ÷ pool max</td><td>Pool acquire wait time (<code>pool_wait_ms</code>) and waiting queue depth</td></tr>
<tr><td><strong>PostgreSQL</strong></td><td>Active backends, CPU/disk busy%</td><td><code>pg_stat_activity</code> <code>wait_event_type</code> / <code>wait_event</code> (<code>Lock</code>, <code>LWLock</code>, <code>IO</code>), blocked queries</td></tr>
<tr><td><strong>RAM &amp; Disk I/O</strong></td><td>RAM used%, disk <code>%util</code></td><td>Swap activity (<code>si</code>/<code>so</code>), OOM killer (<code>exit 137</code>), disk queue depth (<code>avgqu-sz</code>)</td></tr>
</tbody>
</table>

<h3>4. Watching queues and SLO violations grow on real PostgreSQL 14 (pgbench --rate) — and measuring before vs after an index (Demo 3)</h3>
<p>In <a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-2-thong-luong">Lesson 1.2</a> Demo 3, we ran closed-model <code>pgbench -c</code> (sweeping connection counts). Now let us run an <strong>open-model Poisson ramp</strong> on real PostgreSQL 14 using <code>pgbench -R &lt;rate&gt; -L 20</code> on a fixed 4-connection pool (<code>-c 4</code>). Before looking at the output, make sure the three <code>pgbench</code> timing concepts are crystal clear with a concrete numeric example — suppose <code>-R</code> schedules a transaction to start at <strong><code>t = 0 ms</code></strong> with a <strong><code>20 ms</code> SLO budget (<code>-L 20</code>)</strong>:</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Case 1 · On time</span><span class="lz-t">Schedule lag = 5 ms</span><span class="lz-d">All 4 connections are busy until <code>t = 5 ms</code>, so the transaction starts 5 ms late (<code>schedule lag = 5 ms</code>). The query runs in <code>4 ms</code> and finishes at <code>9 ms ≤ 20 ms</code> — passes the SLO.</span></div>
<div class="lz-step"><span class="lz-k">Case 2 · Late (&gt;20ms_SLO)</span><span class="lz-t">Lag + query &gt; 20 ms</span><span class="lz-d">Connections stay busy until <code>t = 16 ms</code> (<code>lag = 16 ms</code>) and the query takes <code>6 ms</code>, finishing at <code>22 ms &gt; 20 ms</code> — executed, but counted as an SLO violation.</span></div>
<div class="lz-step"><span class="lz-k">Case 3 · Skipped</span><span class="lz-t">Lag &gt; 20 ms before start</span><span class="lz-d">All 4 connections stay busy past <code>t = 20 ms</code> (say until <code>23 ms</code>). Because the transaction already missed <code>-L 20</code> while waiting in the queue, <code>pgbench</code> does not run it and counts it as <strong>skipped</strong>.</span></div>
</div>

<p>Demo 3 requires the temporary PostgreSQL helper <code>cong-cu/pg-tam.mjs</code> from <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-3-cai-lab">Lesson 0.3</a>. It boots PostgreSQL 14 on <code>127.0.0.1:19720</code>, seeds 60,000 LabFlow booking rows with <strong>no index</strong> on <code>student_group</code>, runs a short 2-second-per-step ramp to show queue lag and SLO violations worsening as target rate increases, and then measures <strong>before vs after</strong> adding a single B-tree index (keeping <code>c = 4</code> unchanged):</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-1-3-bao-hoa/03-pgbench-open-knee.mjs (requires cong-cu/pg-tam.mjs from Lesson 0.3)</span>
const pg = await batPgTam(19720, { conf: [&#39;max_connections=50&#39;, &#39;shared_buffers=64MB&#39;] });
try {
  <span class="tok-comment">// 60,000 rows without index on student_group -&gt; each query does a real Seq Scan</span>
  <span class="tok-comment">// Step open-model Poisson rate (-R) with 20 ms SLO (-L 20) on a fixed 4-connection pool (-c 4)</span>
  for (const f of [0.3, 0.55, 0.75, 0.9, 1.1]) {
    const rate = Math.max(20, Math.round(maxRun.tps * f));
    const out = pg.chay(&#39;pgbench&#39;, [
      &#39;-n&#39;, &#39;-c&#39;, &#39;4&#39;, &#39;-j&#39;, &#39;4&#39;, &#39;-T&#39;, &#39;2&#39;,
      &#39;-R&#39;, String(rate), &#39;-L&#39;, &#39;20&#39;, &#39;-f&#39;, sqlFile, &#39;postgres&#39;,
    ]);
    <span class="tok-comment">// Parse tps, latency average, rate limit schedule lag, &gt;20ms late %, and skipped %</span>
  }
  <span class="tok-comment">// AFTER fix: add B-tree index on student_group and re-run at the exact overload rate</span>
  pg.psql(&#39;CREATE INDEX idx_lab_bookings_group ON lab_bookings(student_group); ANALYZE lab_bookings;&#39;);
} finally {
  await pg.tat();
}</code></pre>

<p>Run Demo 3 on your machine:</p>
<pre><code class="language-bash">node chay/perf-1-3-bao-hoa/03-pgbench-open-knee.mjs</code></pre>

<p>Real output measured on the authoring machine (macOS arm64, 10 CPU cores, Node v26.8.1, PostgreSQL 14.19, 2 seconds per step, single run — numbers on your machine will differ):</p>
<div class="out">Env: darwin arm64 (10 CPU cores) | Node v26.8.1 | PostgreSQL 14.19 (Homebrew) on 127.0.0.1:19720
Workload: 60,000 rows (NO index on student_group), pool c=4, SLO -L 20ms, 2s/step (single run)
Measured 4-connection ceiling (closed max): 1389.8 TPS (avg 2.88 ms)

=== PART A: OPEN-MODEL POISSON STEPPED RAMP (pgbench --rate) BEFORE INDEX ===
Step (% cap) | TargetR | ActualTPS | AvgLat_ms | AvgLag_ms | &gt;20ms_SLO | Skipped
-------------+---------+-----------+-----------+-----------+-----------+--------
30% cap      |     417 |     451.8 |      5.92 |      3.12 |      0.0% |    0.0%
55% cap      |     764 |     715.9 |      7.96 |      4.26 |      4.8% |    5.5%
75% cap      |    1042 |    1059.3 |      7.84 |      5.05 |      2.5% |    0.6%
90% cap      |    1251 |    1212.2 |      9.75 |      6.76 |      6.6% |    2.6%
110% cap     |    1529 |    1430.8 |     12.64 |      9.45 |     13.0% |    5.8%

=== PART B: BEFORE vs AFTER ADDING INDEX AT SAME OVERLOAD RATE (1529 TPS, c=4) ===
Case                  | TargetR | ActualTPS | AvgLat_ms | AvgLag_ms | &gt;20ms_SLO | Skipped
----------------------+---------+-----------+-----------+-----------+-----------+--------
BEFORE (Seq Scan)     |    1529 |    1430.8 |     12.64 |      9.45 |     13.0% |    5.8%
AFTER  (B-tree Index) |    1529 |    1530.1 |      1.90 |      1.41 |      0.6% |    0.9%</div>

<p>Read those real PostgreSQL numbers honestly, without over-claiming:</p>
<ul>
<li><strong>Part A shows the worsening trend, NOT a pinpointed knee:</strong> as target rate rises from <code>417 → 1,529 TPS</code>, <code>AvgLag_ms</code> climbs (<code>3.12 → 9.45 ms</code>) and SLO violations rise to <code>13.0%</code> with <code>5.8%</code> skipped. However, this quick 2-second single run does <strong>not</strong> locate an exact knee on PostgreSQL: <code>AvgLag_ms</code> is already <code>3.12 ms</code> at the 30% step, <code>ActualTPS</code> overshoots target at 30% (<code>451.8</code> vs <code>417</code>) and exceeds the 2-second closed estimate at 110% (<code>1,430.8</code> vs <code>1,389.8</code>, showing <code>1,389.8</code> was not a true hard ceiling), and the <code>55%</code> step is noisier than <code>75%</code> (<code>4.8%</code> vs <code>2.5%</code>). To pinpoint a real PostgreSQL knee on staging, run <strong>2–5 minutes per step</strong> across repeated runs.</li>
<li><strong>The solid quantitative conclusion is Part B (Before vs After indexing):</strong> adding ONE B-tree index — without changing <code>c = 4</code> or upgrading hardware — produces a massive, unmistakable gap at the same <code>1,529 TPS</code> target: average latency drops <strong>6.6×</strong> (<code>12.64 → 1.90 ms</code>), queue schedule lag drops <strong>6.7×</strong> (<code>9.45 → 1.41 ms</code>), and <code>&gt;20ms_SLO</code> violations fall from <strong><code>13.0% → 0.6%</code></strong>. Cutting query work dramatically increases capacity and restores headroom.</li>
</ul>

<h3>5. Leaving safety headroom — and surviving overload with load shedding (Demo 1B)</h3>
<p>If your stepped ramp test shows the knee at <code>155 RPS</code> (roughly <code>75–80%</code> of your <code>200 RPS</code> ceiling), why do experienced SREs plan normal peak traffic around <strong>60–70% utilization</strong> (leaving <strong>30–40% headroom</strong>) instead of running at 90%?</p>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Absorb random micro-bursts</div><div class="lz-nsub">Staying left of the knee ensures 1-second or 10-second traffic clusters drain quickly without bending <code>p95</code>/<code>p99</code> past your SLO.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Survive N+1 failover (losing one server)</div><div class="lz-nsub">Check the math (assumption: traffic splits evenly across healthy nodes): if 3 app nodes run at <code>65%</code> each and 1 crashes, the surviving 2 jump to <code>3 × 65% / 2 = 97.5%</code> — instant saturation cliff! To survive losing 1 of 3 nodes while staying <code>≤ 75%</code>, steady peak load per node must stay <code>≤ (2/3) × 75% = 50%</code>.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Room for deploys, GC, autovacuum, and cron jobs</div><div class="lz-nsub">Real servers do background work: PostgreSQL autovacuum, backups, V8/JVM GC pauses, container swaps. On <strong>cuongthai.com</strong>&#39;s 6 GB VPS, launching a parallel Next.js Docker build on top of live services exhausted RAM headroom and triggered Linux OOM killer (<code>exit 137</code>).</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Lead time for organic growth</div><div class="lz-nsub">Headroom gives your team weeks to optimize queries or scale hardware before natural user growth hits the knee (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-12-1-uoc-luong">Lesson 12.1</a>).</div></div></div>
</div>

<p>Now ask the hard operational question: <strong>what happens when a sudden flash-sale or registration spike STILL pushes traffic to 120% of capacity, blowing past your headroom?</strong> Look at Part B of Demo 1 (<code>chay/perf-1-3-bao-hoa/01-knee-step-ramp.mjs</code>), where we hit the exact same <code>200 RPS</code> server with <strong><code>240 RPS</code> (120% capacity)</strong> and a realistic <code>200 ms</code> client timeout, comparing three strategies — <strong>measure before, fix, measure after</strong>:</p>

<div class="out">=== PART B: OVERLOAD AT 240 RPS (120% CAP, CLIENT TIMEOUT = 200ms) — BEFORE vs SHEDDING vs HEADROOM ===
Strategy                         | PoolUtil | GoodRPS | OK_p95  | OK_p99  | 503_Shed | 503_p99 | Timeout
---------------------------------+----------+---------+---------+---------+----------+---------+--------
BEFORE (unbounded Q, work=20ms)  |    98.4% |   199.8 | 180.0ms | 190.6ms |        0 |       - |     104
FIX A  (shed maxQ=6, work=20ms)  |    96.7% |   196.0 |  55.8ms |  69.9ms |       69 |   0.9ms |       0
FIX B  (headroom: work 20-&gt;10ms) |    59.1% |   237.1 |  20.6ms |  24.1ms |        0 |       - |       0</div>

<table>
<thead><tr><th>Strategy at 240 RPS (120% load)</th><th>Pool Util</th><th>Goodput (200 OK/s)</th><th>Surviving <code>OK_p99</code></th><th>503 Shed (<code>503_p99</code>)</th><th>Client Timeouts</th></tr></thead>
<tbody>
<tr><td><strong>BEFORE:</strong> Unbounded queue (<code>work = 20 ms</code>)</td><td>98.4%</td><td>199.8 RPS</td><td><strong>190.6 ms</strong> (on death&#39;s door)</td><td>0 (<code>-</code>)</td><td><strong>104 timeouts</strong></td></tr>
<tr><td><strong>FIX A:</strong> Bounded queue <code>maxQ = 6</code> + fast-fail <code>503</code></td><td>96.7%</td><td>196.0 RPS</td><td><strong>69.9 ms (2.7× faster!)</strong></td><td>69 (<code>0.9 ms</code>)</td><td><strong>0 timeouts</strong></td></tr>
<tr><td><strong>FIX B:</strong> Headroom (optimize <code>work: 20 → 10 ms</code>)</td><td><strong>59.1%</strong></td><td><strong>237.1 RPS</strong></td><td><strong>24.1 ms (7.9× faster!)</strong></td><td><strong>0</strong> (<code>-</code>)</td><td><strong>0 timeouts</strong></td></tr>
</tbody>
</table>

<p>Read that comparison twice — it captures two pillars of resilient backend engineering:</p>
<ol>
<li><strong>Short-term survival — Load shedding (FIX A):</strong> when overloaded beyond 100%, an unbounded queue forces <em>everyone</em> to wait near the 200 ms timeout and triggers <code>104</code> timeouts (which in real life make browsers/apps retry and destroy the server!). Capping the queue at <code>maxQ = 6</code> and immediately returning <code>HTTP 503 Service Unavailable</code> with <code>Retry-After: 1</code> rejects the excess <strong>≈16% measured</strong> (<code>69/432</code> requests in the 1.8 s window; theoretical excess at 120% load is <code>40/240 ≈ 16.7%</code>, or <code>≈17%</code>) at a measured <strong><code>503_p99 = 0.9 ms</code></strong>, so the surviving <code>196.0 RPS</code> finish cleanly at <code>OK_p99 = 69.9 ms</code> with <strong>zero timeouts</strong>! (You will study load shedding and graceful degradation in depth in <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-3-4-bo-tai">Operating Large Systems 3.4</a> when that lesson launches.)</li>
<li><strong>Long-term fix — Restoring headroom (FIX B):</strong> load shedding saves you during unexpected spikes, while cutting <code>work</code> from <code>20 ms → 10 ms</code> (or scaling workers) doubles capacity to <code>400 RPS</code>, drops utilization at <code>240 RPS</code> down to a calm <strong><code>59.1%</code></strong>, serves <code>237.1 RPS</code> with <code>0</code> shed, <code>0</code> timeouts, and <code>OK_p99 = 24.1 ms</code>!</li>
</ol>

<div class="pitfall co-tieu-de"><p><strong>Trap — "Users are getting 503 / timeouts under overload, let&#39;s raise the queue limit and client timeout to 60 seconds!"</strong> Raising queue limits when arrivals exceed capacity does NOT increase throughput by a single request per second. It turns a brief overload into <strong>queue buildup / goodput collapse</strong>: requests sit in the queue for 30 seconds, the browser/user gives up and clicks refresh (adding a duplicate request!), and your backend burns 100% CPU finishing work for users who already left. Keep queues small and bounded, enforce tight timeouts, and shed excess load fast.</p></div>

<h3>6. "What if…?" scenarios, real outages, and the attacker&#39;s angle</h3>
<p>Test your instincts against three real-world "what if" situations, documented production incidents, and security implications:</p>
<ul>
<li><strong>What if a 10-second burst hits 130% capacity on an API with an unbounded queue and 30-second timeouts?</strong> Even after traffic returns to 60% at second 11, the giant backlog built during those 10 seconds takes tens of seconds to drain — and if clients retry at second 15, the retries keep the server pinned above 100% long after the original spike ended!</li>
<li><strong>What if you run a single 6 GB VPS like cuongthai.com with thin headroom and two jobs overlap?</strong> Two real lessons from <strong>cuongthai.com</strong> prove why headroom applies to <em>every</em> resource (RAM, disk, upstream concurrency), not just CPU: (1) running a parallel Next.js Docker build on the 6 GB VPS exhausted RAM headroom and triggered OOM <code>exit 137</code> (now images are built on a 12-core / 31 GB home machine and swapped cleanly on the VPS); (2) an AI error <code>Upstream stream ended without a terminal response event</code> was nearly logged as a broken model until investigation revealed another load measurement was running concurrently on the same gateway — proving you must always check for overlapping load before blaming the code!</li>
<li><strong>What if you only track averages or <code>p50</code> while ramping load?</strong> Look back at Demo 2 row 4 (<code>85% of 1 core</code>): <code>HTTP_p50</code> was a completely normal <code>11.4 ms</code> while <code>HTTP_p99</code> had ALREADY exploded <strong>6.8×</strong> to <code>161.8 ms</code>! Tail percentiles (<code>p95</code>/<code>p99</code>) and queue depth expose the knee long before averages move.</li>
</ul>

<p><strong>Documented overload outages (traffic surge at launch):</strong></p>
<ul>
<li><strong>HealthCare.gov (1 October 2013):</strong> suffered severe overload right upon launch as initial user traffic arrived.</li>
<li><strong>Ticketmaster (15 November 2022):</strong> overloaded right as the Taylor Swift Eras Tour presale opened to heavy demand.</li>
</ul>

<p><strong>Important contrast — resource exhaustion from config/logic bugs (different from traffic-driven saturation):</strong> not every sudden 100% CPU or 5xx cliff is caused by user traffic exceeding a knee. Two famous Cloudflare outages illustrate configuration/logic failures that exhaust a resource or hit a hard software limit:</p>
<ul>
<li><strong>Cloudflare (2 July 2019):</strong> a bad WAF regular expression triggered catastrophic backtracking and drove CPU to 100% globally (covered in detail in Incident Response Ch12 when released) — a logic/config bug, not traffic overload.</li>
<li><strong>Cloudflare (18 November 2025):</strong> a ClickHouse permission change caused a Bot Management feature file to roughly double in size, crossing a hard pre-allocated 200-feature limit inside the core FL2 proxy and triggering a Rust <code>unwrap()</code> panic with global 5xx errors from 11:20 UTC until recovery later that day. Although the outward outage initially resembled a DDoS/traffic cliff, its root cause was a configuration and bounds-handling bug rather than user load crossing a performance knee.</li>
</ul>

<p><strong>Attacker&#39;s angle — Pushing a server past its knee on a tiny budget:</strong> A smart attacker does NOT need a huge botnet to knock over an API that already runs at 80–85% utilization during peak hours. Sending just <strong>+15–20% extra traffic</strong> — or targeting unindexed search/export routes that consume 10× more CPU or DB pool time per request — is enough to shove the entire server past its knee into unbounded queues and a retry storm from legitimate users (you will study resource exhaustion attacks in depth in <a href="/courses/ddos-protection/learn?lessonSlug=ddos-1-1-tai-nguyen">DDoS Protection 1.1</a> when that lesson launches).</p>
<p><strong>How to defend:</strong> maintain 30–40% headroom on critical paths, cap queues and shed excess traffic fast with <code>429 Too Many Requests</code> or <code>503 Service Unavailable</code> + <code>Retry-After</code>, isolate heavy endpoints from core endpoints (bulkhead pattern), apply per-user and per-IP rate limits (just as <strong>cuongthai.com</strong> limits AI questions per minute, per day, and per IP), and always respect the legal rules from <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-2-an-toan">Lesson 0.2</a> — only ever run saturation tests against <code>127.0.0.1</code> or systems you own with explicit approval.</p>

<h3>How companies do it</h3>
<p>In production engineering teams and SRE practices, finding the knee and enforcing headroom is a documented, repeatable lifecycle:</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Approve stepped plan</span><span class="lz-d">Write an open-model stepped ramp plan (target RPS steps, hold duration, abort thresholds from SLOs, stop button) and get staging sign-off.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Plot the knee chart</span><span class="lz-d">Overlay RPS, <code>p95</code>/<code>p99</code>, queue depth, per-core CPU, and DB pool utilization on one time axis to pinpoint the exact knee and cliff.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Set headroom &amp; alerts</span><span class="lz-d">Cap planned peak load at 60–70% of the knee (accounting for N+1 failover), configure bounded queues + load shedding, and alert on saturation early.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Track across releases</span><span class="lz-d">Send a before/after knee table to your tech lead for every optimization, and run a lightweight smoke threshold test in CI to catch regressions.</span></div>
</div>

<ol>
<li><strong>Alert on saturation signals before 100% utilization:</strong> page or warn when queue depth, event loop lag <code>p99</code>, DB pool wait time, or per-core CPU crosses 75–80% sustained — waiting for 99% CPU means users have already been suffering for minutes.</li>
<li><strong>Re-measure the knee before big events:</strong> before a Shopee flash sale, FPTU course registration day, or major marketing launch, teams run a stepped test on staging to verify the current release&#39;s knee has not shifted left since last quarter.</li>
<li><strong>Separate critical vs non-critical shedding:</strong> during overload, shed analytics, recommendations, or heavy export endpoints first so login, checkout, or LabFlow room booking keep their headroom intact.</li>
</ol>

<h3>What interviewers will ask</h3>
<ol>
<li><strong>[Intern / Fresher] "Our API server is at 90% CPU utilization instead of 80%. Does that mean response time is only about 10% slower?"</strong><br>
<em>Sample answer:</em> No — latency grows non-linearly near saturation, forming a hockey-stick curve. Because real traffic arrives in random bursts rather than perfectly spaced intervals, waiting time scales roughly like <code>ρ / (1 − ρ)</code> on a single worker: moving from <code>80%</code> to <code>90%</code> doubles the wait multiplier (<code>4× → 9×</code>), and moving to <code>95%</code> multiplies it nearly 5× (<code>19×</code>), causing <code>p95</code> and <code>p99</code> to skyrocket.<br>
<em>Follow-up ("why?"):</em> "What if requests arrived completely evenly with zero variance?" → With zero arrival variance and zero service variance (D/D/1), queues wouldn&#39;t form until 100% — it is real-world burstiness and variable query times that bend the knee around 70–85%.<br>
<em>Common mistake:</em> Treating utilization vs latency as a straight linear proportion.</li>

<li><strong>[Fresher → 1–2 years] "Your Node.js API runs in Docker on a 4-core VPS. Users complain of 800 ms p99 latency, but the host dashboard shows CPU at only 25%. What is happening and how do you confirm it?"</strong><br>
<em>Sample answer:</em> A single Node.js process runs JavaScript on one event-loop thread. When that one core saturates near 95–100%, whole-host CPU across 4 cores reads only ~25%. Alternatively, a narrow downstream software pool (like a 10-connection Prisma pool) or container CPU quota throttling could be queuing requests while the host is idle. I would immediately check per-process CPU%, <code>monitorEventLoopDelay</code> p99, container <code>nr_throttled</code>, and DB pool wait time.<br>
<em>Follow-up ("why?"):</em> "How would you fix single-core CPU saturation in Node.js?" → First profile to remove blocking synchronous work (or offload CPU tasks to <code>worker_threads</code>/background queues); then run multiple worker processes (<code>node:cluster</code> or multiple containers behind nginx) across available cores and re-measure.<br>
<em>Common mistake:</em> Saying "25% CPU means CPU isn&#39;t the problem, let&#39;s just add Redis cache" without checking single-core CPU or event loop lag.</li>

<li><strong>[1–2 years] "How would you find the knee of the curve for a backend endpoint before a major launch?"</strong><br>
<em>Sample answer:</em> Run an open-model stepped ramp test (such as k6 <code>ramping-arrival-rate</code> or <code>pgbench --rate</code>) on a staging environment matching production config, starting well below expected load (20–30%) and stepping upward while holding each step steady for several minutes. On one chart, plot actual RPS, <code>p50</code>/<code>p95</code>/<code>p99</code>, error rate, queue depth/wait time, and per-resource utilization. The knee is where tail latency and queue depth start bending steeply upward before throughput flattens out; I then set safe operating capacity at ~60–70% of that limit.<br>
<em>Follow-up ("why?"):</em> "Why use an open arrival model instead of fixed VUs without arrival pacing?" → A closed model slows down sending when the server gets slow (hiding queue buildup — coordinated omission, covered in Lesson 1.5), whereas real Internet users keep arriving regardless of server slowness.<br>
<em>Common mistake:</em> Testing at only one huge concurrency number and calling the resulting max RPS "production capacity" with zero headroom.</li>

<li><strong>[3+ years] "During a 5-minute flash sale, traffic jumps to 120% of your backend&#39;s maximum capacity. A teammate suggests increasing the server queue length and client timeout from 2 seconds to 30 seconds so nobody gets errors. Do you agree?"</strong><br>
<em>Sample answer:</em> Strongly disagree. At 120% load, arrivals exceed completions, so an unbounded or huge queue grows continuously, pushing latency toward 30 seconds for <em>100%</em> of users. Real users and mobile apps abandon or retry well before 30 seconds, creating a retry storm where the backend burns all its CPU finishing stale requests (goodput collapse). Instead, keep queues strictly bounded, shed the excess (theoretical <code>≈17%</code>, i.e. <code>40/240</code> at 120% load — <code>≈16%</code> measured in Demo 1B) immediately with fast <code>HTTP 503</code> + <code>Retry-After</code> (protecting low <code>p99</code> for the surviving ~100% capacity of users), prioritize critical routes over non-critical ones, and then add headroom (optimize hot queries or autoscale).<br>
<em>Follow-up ("why?"):</em> "What extra detail must you pair with 503 responses so clients don&#39;t retry immediately in lockstep?" → Exponential backoff with random jitter on clients plus respecting <code>Retry-After</code>, and failing fast at the edge/load balancer before requests consume backend memory or DB connections.<br>
<em>Common mistake:</em> Assuming "zero 503 errors with 25-second latency" is better than "15% fast 503 errors with 80 ms latency for 85% of users."</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
<li>Run <code>node chay/perf-1-3-bao-hoa/01-knee-step-ramp.mjs</code>. In Part A, identify the exact step where <code>QWait_ms</code> first crosses <code>5 ms</code> and where <code>p99</code> jumps more than <code>2×</code> above the 40 RPS baseline. Then in Part B, temporarily change <code>cap: &#39;6&#39;</code> in <code>FIX A</code> to <code>cap: &#39;2&#39;</code> and <code>cap: &#39;20&#39;</code>, re-run, and observe the trade-off between <code>OK_p99</code> and <code>503_Shed</code> (restore <code>cap: &#39;6&#39;</code> afterward).</li>
<li>Run <code>node chay/perf-1-3-bao-hoa/02-cpu-queue-before-100.mjs</code>. Note your machine&#39;s CPU core count in the <code>Env:</code> line, compare <code>1CoreCPU</code> vs <code>HostCPU</code> at the <code>85%</code> and <code>105%</code> steps, and verify how much <code>EL_Lag_p99</code> and <code>HTTP_p99</code> drop in Part B when switching from 1 worker to 2 cluster workers.</li>
<li>Run <code>node chay/perf-1-3-bao-hoa/03-pgbench-open-knee.mjs</code> (requires local PostgreSQL and <code>cong-cu/pg-tam.mjs</code> from <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-3-cai-lab">Lesson 0.3</a>). Observe how <code>AvgLag_ms</code> and <code>&gt;20ms_SLO</code> worsen across Part A, and record the exact before/after drop in <code>AvgLat_ms</code>, <code>AvgLag_ms</code>, and <code>&gt;20ms_SLO</code> in Part B after adding <code>idx_lab_bookings_group</code>.</li>
<li>Open your <code>perf-log.md</code> notebook from <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-4-lab">Milestone 0</a> and add a <strong>Knee &amp; Headroom Plan</strong> for your capstone API: (a) 5 stepped RPS levels you will test to locate the knee, (b) your target operating utilization ceiling (60–70% plus N+1 check if multi-node), and (c) which non-critical endpoint you would shed first with <code>503</code> during a registration-day overload.</li>
</ol>
<p><strong>Done when:</strong> You have real outputs from all three demos on your machine showing the hockey-stick knee on HTTP (Demo 1A) plus fast <code>503_p99</code> shedding (Demo 1B), queue/lag explosion at low whole-host CPU% fixed by 2 workers (Demo 2), PostgreSQL <code>pgbench --rate</code> lag and SLO drop after indexing (Demo 3), and your <code>perf-log.md</code> contains a concrete 5-step ramp plan with headroom and shedding targets.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Utilization (ρ)</span><span class="v">The percentage of time or slots a resource (CPU core, worker pool, DB connection) is actively busy doing work.</span></div>
<div class="kv"><span class="k">Saturation</span><span class="v">The degree to which extra work has to queue up and wait because a resource cannot immediately serve all arriving demand.</span></div>
<div class="kv"><span class="k">Knee of the curve</span><span class="v">The load zone (often ~70–85% utilization) where latency and queue depth bend steeply upward while throughput gains flatten.</span></div>
<div class="kv"><span class="k">Headroom</span><span class="v">Intentional spare capacity kept above normal peak load (often 30–40%) to absorb bursts, failover, maintenance, and growth.</span></div>
<div class="kv"><span class="k">Queue depth / Backlog</span><span class="v">The number of requests waiting for a busy resource; rises before 100% host CPU whenever bursts or narrow pools bottleneck.</span></div>
<div class="kv"><span class="k">Load shedding</span><span class="v">Deliberately rejecting excess requests fast (e.g., HTTP 503 with Retry-After) during overload to protect latency and goodput for surviving users.</span></div>
<div class="kv"><span class="k">Goodput</span><span class="v">The rate of useful, successful requests completed within acceptable latency/SLO (excluding timeouts, errors, and wasted retries).</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Latency does not grow linearly with load: random arrival bursts push queue wait up roughly like <code>ρ / (1 − ρ)</code> on a single worker, creating a steep <strong>hockey-stick curve</strong> well before 100% utilization.</li>
<li>Always separate the <strong>knee of the curve</strong> (operationally: the last step where <code>p99 ≤ SLO</code> or <code>≤ 2× baseline</code> with small <code>QWait</code>, around <code>77–88%</code> pool utilization in Demo 1A) from the <strong>saturation cliff</strong> (where throughput caps out and queues grow unbounded).</li>
<li>Queues routinely form long before whole-host CPU reaches 100%: Demo 2 proved a single Node.js worker on a 10-core machine hit <code>993.1 ms</code> HTTP <code>p99</code> at only <strong><code>9.8%</code> Host CPU</strong> — and splitting across 2 cluster workers slashed <code>p99</code> <strong>78.8×</strong> to <code>12.6 ms</code>. Always monitor per-resource saturation signals (run-queue, event loop lag, pool wait, <code>pg_stat_activity</code> wait events, container throttling).</li>
<li>Use an <strong>open-model stepped ramp test</strong> with held steps (<code>1–3 min</code> on staging, using <code>5s</code> jump + hold stage pairs in k6 <code>ramping-arrival-rate</code>) to find the knee, and measure before/after every optimization (one B-tree index in Demo 3 cut PostgreSQL latency <code>6.6×</code> from <code>12.64 → 1.90 ms</code> and SLO violations from <code>13.0% → 0.6%</code>).</li>
<li>Target <strong>60–70% of the knee</strong> (30–40% headroom) to absorb bursts, N+1 failover, and background work — and when unexpected overload still strikes, use <strong>bounded queues + fast 503 load shedding</strong> (Demo 1B FIX A cut <code>104</code> timeouts to <code>0</code>, shed excess at <code>503_p99 = 0.9 ms</code>, and lowered <code>OK_p99</code> 2.7×) instead of raising queue limits.</li>
<li>Next in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-4-use-red">Lesson 1.4</a>: organizing utilization, saturation, latency, and errors into one clean dashboard with <strong>USE, RED, and the Four Golden Signals</strong>.</li>
</ul>

<a class="link-card" href="https://www.brendangregg.com/usemethod.html" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Brendan Gregg — The USE Method</span><span class="lc-sub">The canonical guide explaining the exact distinction between Utilization (busy %) and Saturation (queued work) across CPU, memory, disk, and network.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/monitoring-distributed-systems/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book — Monitoring Distributed Systems</span><span class="lc-sub">Why saturation is one of the Four Golden Signals and why systems degrade non-linearly before hitting 100% utilization.</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/pgbench.html" target="_blank" rel="noopener">
  <span class="lc-ico">🐘</span>
  <span class="lc-body"><span class="lc-title">PostgreSQL Official Documentation — pgbench</span><span class="lc-sub">Reference for open-model Poisson rate throttling (--rate / -R), latency limits (-L), schedule lag, and skipped transaction reporting.</span></span>
</a>
<a class="link-card" href="https://grafana.com/docs/k6/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Grafana k6 Official Documentation</span><span class="lc-sub">Official reference for ramping-arrival-rate open-model scenarios, stages, maxVUs sizing, and automated pass/fail thresholds.</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/18-november-2025-outage/" target="_blank" rel="noopener">
  <span class="lc-ico">☁️</span>
  <span class="lc-body"><span class="lc-title">Cloudflare Incident Report — 18 November 2025 Outage</span><span class="lc-sub">Official postmortem of a config/logic failure (feature file exceeding a hard 200-entry pre-allocated cap and triggering unwrap() panic) — a useful contrast to traffic-driven saturation.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 1 · Bài 1.3 · Đo cho đúng</span>
<h2>Bão hoà và điểm gãy của đường cong: vì sao 90% tải không chỉ "chậm hơn một chút"</h2>
<p class="lead">Cuối <a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-2-thong-luong">Bài 1.2</a>, ta thêm một quy tắc thực chiến vào Định luật Little: tuyệt đối không đặt cỡ pool kết nối hay máy chủ sát nút <code>L_min = λ × W</code> — hãy giữ mức sử dụng ổn định quanh 60–70%. Vì sao bạn không thể chạy VPS hay PostgreSQL thoải mái ở mức 95% cho "đỡ phí tiền thuê máy"? Trong bài này, bạn sẽ đo trực tiếp <strong>đường cong gậy khúc côn cầu</strong> bằng bài test tăng dần mô hình mở, tận mắt thấy hàng đợi và <code>p99</code> nổ vọt trong khi CPU toàn máy mới dưới 10%, áp dụng quy tắc vận hành để chấm <strong>đầu gối của đường cong (knee of the curve)</strong> trên Node.js, quan sát hàng đợi và vi phạm SLO xấu dần trên PostgreSQL 14 thật (<code>pgbench --rate</code>) trước và sau khi thêm chỉ mục, và đo trước–sau xem <strong>bỏ bớt tải (load shedding)</strong> cùng <strong>khoảng trống an toàn (headroom)</strong> cứu hệ thống khi quá tải như thế nào.</p>

<h3>1. Vì sao độ trễ tăng vọt khi mức dùng tiến tới 100%</h3>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/system-design/learn?lessonSlug=sysd-1-2-nut-that">System Design 1.2 — Tìm nút thắt</a> và <a href="/courses/observability-monitoring/learn?lessonSlug=obs-5-1-tre-vong-lap">Observability 5.1 — Độ trễ vòng lặp sự kiện</a>: bạn đã gặp khái niệm đường cong gậy khúc côn cầu trong bài mô phỏng trên giấy và hiểu vì sao bão hoà 1 nhân CPU của Node.js bị che khuất bởi CPU toàn máy. Bài này không lặp lại các ví dụ đó — ta đi thẳng vào chạy bài test tăng dần mô hình mở trên HTTP server Node.js thật và <code>node:cluster</code> để định vị điểm gãy và đo trực tiếp thời gian xếp hàng, quan sát hàng đợi và vi phạm SLO xấu dần trên PostgreSQL 14 thật (<code>pgbench --rate</code>) trước và sau khi thêm chỉ mục, rồi kiểm chứng trước–sau giữa bỏ bớt tải với chừa khoảng trống an toàn.</p></div>

<p>Hãy quay lại <strong>quán phở giờ trưa</strong> quen thuộc. Giả sử một đầu bếp nấu xong một bát phở mất trung bình <strong>15 giây</strong> — tức trần công suất của bếp là <strong>4 bát/phút</strong> (mức sử dụng — utilization 100%). Bây giờ hãy tưởng tượng hai thế giới khác hẳn nhau:</p>
<ul>
<li><strong>Khách hàng là robot:</strong> cứ đúng chẵn <strong>15,15 giây</strong> có 1 khách bước vào, và bát phở nào cũng nấu đúng chẵn <strong>15,00 giây</strong>. Dù bếp chạy tới <strong>≈99% công suất</strong>, hàng người xếp chờ vẫn bằng <strong>0</strong>! Không ai phải chờ một giây nào.</li>
<li><strong>Khách hàng là người thật (đến theo chùm ngẫu nhiên — burst):</strong> ngay cả khi tốc độ trung bình là 3,6 khách/phút (<strong>90% công suất</strong>), khách ngoài đời không bao giờ đi đều tăm tắp — có 20 giây chẳng thấy ai, rồi bỗng 5 người cùng công ty kéo vào một lúc, lại thêm một bàn gọi tô đặc biệt làm lâu gấp đôi (30 giây thay vì 15 giây).</li>
</ul>
<p>Đó là quy luật vật lý của mọi hàng đợi trên đời (máy chủ web, router mạng, pool kết nối CSDL, trạm thu phí cao tốc): <strong>thời gian xếp hàng không tăng tuyến tính theo tải — nó bùng nổ phi tuyến khi phần rảnh <code>(1 − ρ)</code> co dần về 0.</strong> Với một người phục vụ đơn lẻ nhận khách đến ngẫu nhiên (phân phối Poisson) và thời gian làm việc biến thiên (mô hình hàng đợi kinh điển <code>M/M/1</code>), thời gian chờ trung bình trong hàng đợi tuân theo một tỉ số rất gọn:</p>
<p><strong>Trực giác thời gian chờ (1 worker, M/M/1):</strong> <code>W_chờ = W_xử_lý × ρ / (1 − ρ)</code>, trong đó <code>ρ = λ / λ_max</code> là <strong>mức sử dụng (utilization)</strong> — tỉ lệ thời gian tài nguyên đang bận (từ <code>0</code> tới <code>1</code>).</p>

<table>
<thead><tr><th>Mức sử dụng <code>ρ</code></th><th>Phần rảnh <code>1 − ρ</code></th><th>Hệ số chờ <code>ρ / (1 − ρ)</code></th><th>Tổng thời gian nếu <code>W_xử_lý = 20 ms</code></th><th>Cảm nhận của người dùng</th></tr></thead>
<tbody>
<tr><td><code>50%</code> (0,50)</td><td><code>50%</code></td><td><code>1,0×</code></td><td><code>40 ms</code></td><td>Mượt mà; chùm khách nhỏ xả sạch ngay lập tức.</td></tr>
<tr><td><code>60%</code> (0,60)</td><td><code>40%</code></td><td><code>1,5×</code></td><td><code>50 ms</code></td><td>Vùng khoảng trống an toàn lý tưởng.</td></tr>
<tr><td><code>70%</code> (0,70)</td><td><code>30%</code></td><td><code>2,3×</code></td><td><code>67 ms</code></td><td>Chạm rìa đầu gối; chùm request bắt đầu để lại hàng ngắn.</td></tr>
<tr><td><code>80%</code> (0,80)</td><td><code>20%</code></td><td><code>4,0×</code></td><td><code>100 ms</code></td><td>Bước vào đầu gối; thời gian chờ đã gấp 4 lần thời gian làm thật.</td></tr>
<tr><td><code>90%</code> (0,90)</td><td><code>10%</code></td><td><code>9,0×</code></td><td><code>200 ms</code></td><td>Vách dốc: thêm 10 điểm % tải làm thời gian chờ tăng hơn gấp đôi!</td></tr>
<tr><td><code>95%</code> (0,95)</td><td><code>5%</code></td><td><code>19,0×</code></td><td><code>400 ms</code></td><td><strong>Chờ lâu gấp 4,75 lần</strong> so với mức 80% dù tải chỉ tăng thêm 15 điểm %.</td></tr>
<tr><td><code>99%</code> (0,99)</td><td><code>1%</code></td><td><code>99,0×</code></td><td><code>2.000 ms</code></td><td>Gần như treo cứng dù mức sử dụng vẫn "chưa tới 100%".</td></tr>
</tbody>
</table>

<p><em>Lưu ý cho chuẩn xác:</em> Hệ số <code>ρ / (1 − ρ)</code> ở bảng trên giả định hàng đợi 1 người phục vụ (<code>M/M/1</code>) với thời gian xử lý theo phân phối mũ. <strong>Demo 1 ở dưới sẽ không khớp con số cụ thể của bảng này:</strong> đường cong đo thật lệch sang phải (đầu gối quanh <code>≈77–88%</code> mức dùng) và có <code>p99</code> ở tải nhẹ thấp hơn nhiều (<code>≈45 ms</code> với trung bình <code>20 ms</code>, trong khi phân phối mũ thuần với trung bình <code>20 ms</code> sẽ có <code>p99 ≈ 92 ms</code>) vì Demo 1 là mô hình <strong>4 worker (<code>M/G/4</code>)</strong> với thời gian xử lý ít biến thiên hơn. Bảng trên chỉ dùng để lấy trực giác về <strong>hình dạng gậy khúc côn cầu (hockey-stick curve)</strong> khi <code>ρ → 100%</code>. Mọi đường cong hiệu năng đều chia làm 4 vùng rõ rệt:</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Vùng 1 · 0–60%</span><span class="lz-t">Vùng phẳng an toàn</span><span class="lz-d">Thông lượng tăng thẳng theo tải; hàng đợi gần bằng 0; <code>p50</code>, <code>p95</code>, <code>p99</code> nằm gần như phẳng lì.</span></div>
<div class="lz-step"><span class="lz-k">Vùng 2 · ~70–85%</span><span class="lz-t">Đầu gối (Knee)</span><span class="lz-d">Chùm request cũ chưa xả xong thì chùm mới đã ập tới. Hàng đợi bắt đầu hình thành, <code>p95</code>/<code>p99</code> bẻ gập đi lên dù <code>p50</code> trông vẫn êm.</span></div>
<div class="lz-step"><span class="lz-k">Vùng 3 · ~85–99%</span><span class="lz-t">Vách dốc đứng</span><span class="lz-d">Nhích thêm vài % tải làm chiều dài hàng đợi và độ trễ đuôi tăng vọt nhiều lần. Tỉ lệ đánh đổi thông lượng lấy độ trễ cực kỳ đắt đỏ.</span></div>
<div class="lz-step"><span class="lz-k">Vùng 4 · ≥ 100%</span><span class="lz-t">Điểm vỡ bão hoà (Cliff)</span><span class="lz-d">Thông lượng đứng im (hoặc tụt ngược do tranh chấp). Request đến nhanh hơn xử lý, hàng đợi phình vô hạn, timeout và lỗi 5xx bùng nổ.</span></div>
</div>

<h3>2. Tìm "đầu gối" bằng bài test tăng dần theo bậc mô hình mở (Demo 1A)</h3>
<p>Bạn không thể tìm ra đầu gối nếu chỉ bắn một bài load test ở một mức tải cố định. Nếu bạn chỉ bắn ở <code>120 RPS</code>, mọi thứ đẹp như mơ; nếu nhảy thẳng lên <code>250 RPS</code>, hệ thống cháy rụi mà bạn vẫn không biết đường cong bắt đầu gãy từ đâu. Thay vào đó, kỹ sư chạy <strong>bài test tăng dần theo bậc (stepped ramp test)</strong> — nâng tốc độ gửi theo từng bậc và giữ ổn định mỗi bậc đủ lâu để đo — theo <strong>mô hình tải mở (open workload model)</strong>: request mới vẫn ập tới đều đặn theo nhịp Poisson bất kể server đang trả lời chậm hay nhanh (ta sẽ mổ xẻ mô hình mở vs đóng ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-2-mo-dong">Bài 2.2</a>).</p>
<p>Hãy phân biệt thật rạch ròi hai mốc trên biểu đồ tăng dần đó, kèm <strong>quy tắc vận hành cụ thể</strong> để chấm đầu gối trong thực tế:</p>
<ul>
<li><strong>Điểm gãy / Đầu gối (knee of the curve):</strong> về mặt vận hành, đầu gối là <strong>bậc tải cuối cùng</strong> mà <code>p99 ≤ SLO</code> (hoặc khi chưa có SLO chính thức thì chọn <code>p99 ≤ 2× baseline p99</code>) <em>đồng thời</em> thời gian chờ hàng đợi <code>QWait</code> vẫn còn nhỏ so với thời gian xử lý — ngay trước khi độ trễ đuôi bẻ dốc mạnh.</li>
<li><strong>Mức vận hành an toàn:</strong> chốt mức tải cao điểm dự kiến bằng <strong>60–70% của bậc đầu gối đó</strong> (chừa khoảng trống cho chùm tải, dự phòng N+1 và việc nền, sẽ phân tích ở Mục 5).</li>
<li><strong>Điểm vỡ / Trần bão hoà (cliff / breaking point):</strong> mức tải mà thông lượng đụng trần nằm ngang (hoặc tụt xuống) và lỗi timeout / 5xx chiếm quyền kiểm soát.</li>
</ul>
<p>Hãy nhìn tận mắt cả hai mốc đó hiện ra trên một máy chủ HTTP Node.js sống (<code>127.0.0.1:19718</code>) trong tệp <code>chay/perf-1-3-bao-hoa/01-knee-step-ramp.mjs</code>. Máy chủ đặt giới hạn 4 worker với thời gian xử lý biến thiên ngẫu nhiên có trung bình <code>20 ms</code> (nên trần lý thuyết là <code>4 / 0,020 = 200 RPS</code>), đồng thời tự tích phân theo thời gian để đo chính xác mức dùng pool (<code>PoolUtil</code>), chiều dài hàng đợi trung bình (<code>AvgQ</code>) và thời gian chờ hàng đợi (<code>QWait_ms</code>):</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-1-3-bao-hoa/01-knee-step-ramp.mjs (tich phan muc dung pool va hang doi tren server)</span>
function integrate(now) {
  const dt = now - lastTick;
  if (dt &gt; 0) {
    busySlotMs += active * dt;
    queueDepthMs += queue.length * dt;
    lastTick = now;
  }
}

<span class="tok-comment">// Trong handler GET /api/rooms/search:</span>
if (active &lt; poolLimit) {
  startJob(job);
} else if (queue.length &gt;= maxQueueCap) {
  shed503++;
  res.writeHead(503, { &#39;content-type&#39;: &#39;application/json&#39;, &#39;retry-after&#39;: &#39;1&#39; });
  res.end(shedBody);
} else {
  queue.push(job);
}</code></pre>

<p>Chạy Demo 1 trên máy bạn:</p>
<pre><code class="language-bash">node chay/perf-1-3-bao-hoa/01-knee-step-ramp.mjs</code></pre>

<p>Output chạy thật của Phần A đo trên máy soạn (macOS arm64, Node v26.8.1, <strong>1,4 giây mỗi bậc</strong>, một lần chạy — số trên máy bạn có thể dao động nhẹ theo bộ hẹn giờ hệ điều hành):</p>
<div class="out">Env: darwin arm64 | Node v26.8.1 | Live HTTP server 127.0.0.1:19718
Server: pool = 4 workers, mean service = 20 ms (theoretical ceiling = 200 RPS)

=== PART A: OPEN-MODEL POISSON STEPPED RAMP (FINDING THE KNEE) ===
Target | GoodRPS | PoolUtil | AvgQ | QWait_ms |   p50   |   p95   |   p99   | Timeout
-------+---------+----------+------+----------+---------+---------+---------+--------
    40 |    38.5 |    19.6% |  0.0 |      0.0 |  18.0ms |  39.5ms |  44.7ms |       0
    80 |    78.5 |    40.7% |  0.0 |      0.6 |  18.6ms |  40.3ms |  46.4ms |       0
   120 |   115.0 |    58.8% |  0.2 |      1.7 |  19.0ms |  40.8ms |  48.3ms |       0
   155 |   149.8 |    77.0% |  0.7 |      4.6 |  21.8ms |  46.6ms |  57.7ms |       0
   175 |   173.0 |    88.1% |  1.4 |      8.0 |  26.1ms |  53.3ms |  66.9ms |       0
   195 |   187.1 |    94.9% |  4.9 |     26.0 |  48.3ms |  76.8ms |  87.3ms |       0
   225 |   196.4 |    98.5% | 19.7 |     90.0 | 112.1ms | 207.1ms | 225.7ms |       0</div>

<p>Đọc chậm từng dòng từ trên xuống dưới — bạn đang nhìn tận mắt chiếc gậy khúc côn cầu hiện hình bằng số thật:</p>
<ol>
<li><strong><code>40 → 120 RPS</code> (<code>PoolUtil 19,6% → 58,8%</code> — vùng phẳng):</strong> thông lượng tăng gấp 3 lần, nhưng <code>QWait_ms</code> vẫn dưới <code>1,7 ms</code>, <code>p50</code> gần như đứng yên (<code>18,0 → 19,0 ms</code>), còn <code>p99</code> nằm phẳng quanh <code>44–49 ms</code> (thuần đuôi thời gian xử lý).</li>
<li><strong><code>155 → 175 RPS</code> (<code>PoolUtil 77,0% → 88,1%</code> — đầu gối của đường cong):</strong> áp quy tắc vận hành vừa nêu (<code>p99</code> mốc cơ sở là <code>44,7 ms</code> ⇒ <code>2× baseline ≈ 89 ms</code>, hoặc đặt <code>SLO = 70 ms</code> chặt hơn), vùng <code>155–175 RPS</code> là bậc cuối còn giữ <code>p99</code> gọn dưới ngưỡng (<code>57,7–66,9 ms</code>) và <code>QWait_ms</code> nhỏ (<code>4,6–8,0 ms</code>) trước khi bậc kế tiếp vọt lên mạnh. Lấy <strong>60–70%</strong> của bậc đầu gối này cho ra mức vận hành an toàn khoảng <strong><code>100–120 RPS</code></strong>. Để ý rằng <code>QWait_ms</code> và <code>p99</code> đã báo động rất sớm trong khi <code>Timeout</code> vẫn bằng <code>0</code>!</li>
<li><strong><code>195 → 225 RPS</code> (<code>PoolUtil 94,9% → 98,5%</code> — vách dốc đứng &amp; trần bão hoà):</strong> bơm thêm chỉ <code>+30 RPS</code> (<code>+15%</code>) chỉ vớt thêm được <code>+9,3 GoodRPS</code> (đụng bức tường trần ~200 RPS), nhưng <code>AvgQ</code> nhảy vọt <strong>4,0 lần</strong> (<code>4,9 → 19,7</code>), <code>QWait_ms</code> nhảy vọt <strong>3,5 lần</strong> (<code>26,0 → 90,0 ms</code>), và <code>p99</code> lao vút lên <strong><code>225,7 ms</code></strong> (gấp <strong>5,0 lần</strong> lúc vắng)!</li>
</ol>
<div class="callout warn"><p><strong>Lưu ý về thời lượng mỗi bậc đo:</strong> Mỗi bậc trong Demo 1A chỉ chạy <strong>1,4 giây</strong> (và Phần B là <strong>1,8 giây</strong>) để chạy nhanh trên máy học viên. Vì bậc rất ngắn, hàng đợi ở vùng gần hoặc vượt 100% vẫn đang ở <strong>trạng thái chuyển tiếp (transient)</strong> chứ chưa ổn định — các con số <code>AvgQ</code>, <code>QWait_ms</code> chỉ mang tính <strong>chỉ hướng</strong>, và <code>p99</code> cũng chỉ mang tính ước lượng chỉ hướng vì mỗi bậc chỉ có vài chục tới vài trăm mẫu (khoảng 56 mẫu ở 40 RPS tới ~315 mẫu ở 225 RPS). Trên staging thật, cách đo đúng là giữ mỗi bậc ổn định <strong>1–3 phút</strong> (như kịch bản k6 ngay dưới đây) để hàng đợi kịp ổn định và <code>p99</code> đủ tin cậy.</p></div>

<p>Trên máy cá nhân của bạn khi đã cài <strong>Grafana k6</strong> (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-3-cai-lab">Bài 0.3</a>), bạn chạy bài test tăng dần mô hình mở này bằng executor <code>ramping-arrival-rate</code>. Vì <code>ramping-arrival-rate</code> <strong>nội suy tuyến tính</strong> tới <code>target</code> trong suốt <code>duration</code> của mỗi stage, nên từ Bậc 2 trở đi mỗi bậc cần <strong>hai stage liên tiếp</strong>: một stage nhảy nhanh (<code>5s</code>) lên tốc độ mới rồi một stage giữ phẳng (<code>1m</code>–<code>3m</code>) ở đúng <code>target</code> đó để hàng đợi kịp ổn định <em>(đoạn mã k6 này chưa được chạy trong bài vì máy soạn không cài k6; hành vi tăng dần mô hình mở Poisson tương đương đã chạy ở Demo 1A phía trên)</em>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// labflow-knee-ramp.js — kich ban Grafana k6 tang dan mo hinh mo (can cai k6 tren may; chua chay o day)</span>
import http from &#39;k6/http&#39;;
import { check } from &#39;k6&#39;;

export const options = {
  scenarios: {
    find_knee: {
      executor: &#39;ramping-arrival-rate&#39;,
      startRate: 40,
      timeUnit: &#39;1s&#39;,
      preAllocatedVUs: 20,
      maxVUs: 200,
      stages: [
        { target: 40, duration: &#39;1m&#39; },   <span class="tok-comment">// Bac 1: giu 40 RPS (~20% muc dung, moc co so)</span>
        { target: 120, duration: &#39;5s&#39; },  <span class="tok-comment">// Nhay len Bac 2</span>
        { target: 120, duration: &#39;1m&#39; },  <span class="tok-comment">// Bac 2: giu 120 RPS (~60% muc dung, headroom)</span>
        { target: 155, duration: &#39;5s&#39; },  <span class="tok-comment">// Nhay len Bac 3</span>
        { target: 155, duration: &#39;1m&#39; },  <span class="tok-comment">// Bac 3: giu 155 RPS (~77% muc dung, cham dau goi)</span>
        { target: 195, duration: &#39;5s&#39; },  <span class="tok-comment">// Nhay len Bac 4</span>
        { target: 195, duration: &#39;1m&#39; },  <span class="tok-comment">// Bac 4: giu 195 RPS (~95% muc dung, vach doc dung)</span>
        { target: 225, duration: &#39;5s&#39; },  <span class="tok-comment">// Nhay len Bac 5</span>
        { target: 225, duration: &#39;1m&#39; },  <span class="tok-comment">// Bac 5: giu 225 RPS (&gt;100%, diem vo bao hoa)</span>
      ],
    },
  },
  thresholds: {
    http_req_failed: [&#39;rate&lt;0.01&#39;],
    http_req_duration: [&#39;p(95)&lt;100&#39;, &#39;p(99)&lt;200&#39;],
  },
};

export default function () {
  const res = http.get(&#39;http://127.0.0.1:19718/api/rooms/search&#39;);
  check(res, { &#39;status 200&#39;: (r) =&gt; r.status === 200 });
}</code></pre>
<p>Ta sẽ học chi tiết cách thiết kế <code>ramping-arrival-rate</code>, chia bậc và định cỡ <code>maxVUs</code> ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-4-1-executor">Bài 4.1</a>.</p>

<h3>3. Hàng đợi hình thành TRƯỚC KHI CPU chạm trần — và vì sao CPU toàn máy che giấu bão hoà (Demo 2)</h3>
<p>Một hiểu lầm cực kỳ tốn tiền của người mới đi làm là mở bảng giám sát VPS, thấy <strong>CPU = 25%</strong> rồi yên tâm kết luận <em>"CPU còn trống thênh thang, backend chưa hề bão hoà!"</em> Trên hệ thống thật (Node.js/Express, Spring Boot, PostgreSQL, Docker), hàng đợi hình thành và <code>p99</code> nổ vọt <strong>từ rất lâu trước khi CPU toàn máy chạm 100%</strong> vì bốn nguyên nhân rất cụ thể:</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">1. Bão hoà 1 nhân CPU (Node.js)</span><span class="lz-v">Một tiến trình Node.js chạy JavaScript trên <strong>1 luồng vòng lặp sự kiện (event loop)</strong> duy nhất. Trên VPS 4 nhân (hoặc máy Mac 10 nhân), khi 1 nhân đó đầy 98%, CPU toàn máy chỉ báo <strong>25%</strong> (hoặc <strong>9,8%</strong>) trong khi request xếp hàng dài chờ luồng chính rảnh.</span></div>
<div class="lz-layer"><span class="lz-k">2. Pool phần mềm hẹp hơn CPU</span><span class="lz-v">Pool Prisma/HikariCP 10 kết nối hoặc thread pool Tomcat 200 luồng có thể chạm trần 100% (xếp hàng dài) trong khi CPU máy mới <strong>15%</strong> vì các kết nối đang ngồi chờ truy vấn chậm hay gọi HTTP ngoài (xem bài <a href="/courses/postgresql/learn?lessonSlug=postgresql-14-2-pool-pgbouncer">PostgreSQL 14.2</a>).</span></div>
<div class="lz-layer"><span class="lz-k">3. Khoá dòng CSDL &amp; chờ đĩa (iowait)</span><span class="lz-v">50 request cùng <code>UPDATE</code> một phòng lab nóng trong LabFlow sẽ phải xếp hàng nối đuôi nhau chờ khoá dòng PostgreSQL trong khi CPU gần như ngồi chơi.</span></div>
<div class="lz-layer"><span class="lz-k">4. Bị bóp hạn mức CPU trong Docker</span><span class="lz-v">Container đặt giới hạn <code>--cpus=1</code> trên máy chủ 8 nhân sẽ bị cgroups Linux bóp nghẽn (<code>nr_throttled</code>) khiến <code>p99</code> giật tung dù CPU toàn máy chủ mới 12% (xem bài <a href="/courses/docker/learn?lessonSlug=dk-2-5-gioi-han-restart">Docker 2.5</a>; sẽ đo sâu ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-10-2-container">Bài 10.2</a>).</span></div>
</div>

<p>Hãy chứng minh tận mắt Nguyên nhân #1 trên máy soạn (10 lõi CPU) với <code>chay/perf-1-3-bao-hoa/02-cpu-queue-before-100.mjs</code> (cổng <code>19719</code>). Endpoint <code>/api/schedule-digest</code> thực thi công việc CPU đồng bộ thật (7.000 vòng SHA-256, đo chuẩn trên máy là <code>3,01 ms/request</code> ⇒ trần lý thuyết 1 nhân khoảng <code>~332 RPS</code>). Ta tăng dần tải mô hình mở từ <code>25%</code> tới <code>105%</code> công suất 1 nhân và đo đồng thời <strong>CPU 1 nhân</strong> (<code>process.cpuUsage()</code>), <strong>CPU toàn máy</strong> (<code>HostCPU</code>), <strong>độ trễ vòng lặp sự kiện p99</strong> (<code>monitorEventLoopDelay</code>) và <strong>HTTP p50/p95/p99</strong>. Sau đó ở Phần B, ta sửa bằng cách chạy <strong>2 worker <code>node:cluster</code></strong> rồi đo lại ở đúng mức tải quá ngưỡng:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-1-3-bao-hoa/02-cpu-queue-before-100.mjs (do CPU 1 nhan + do tre event loop p99)</span>
const h = monitorEventLoopDelay({ resolution: 1 });
h.enable();

function snapshot() {
  const cpu = process.cpuUsage(cpu0);
  const wallUs = Math.max(1000, (performance.now() - wall0) * 1000);
  const oneCorePct = ((cpu.user + cpu.system) / wallUs) * 100;
  const hostCpuPct = oneCorePct / os.cpus().length;
  const elLagP99Ms = h.percentile(99) / 1e6;
  return { oneCorePct, hostCpuPct, elLagP99Ms };
}</code></pre>

<p>Chạy Demo 2 trên máy bạn:</p>
<pre><code class="language-bash">node chay/perf-1-3-bao-hoa/02-cpu-queue-before-100.mjs</code></pre>

<p>Output chạy thật đo trên máy soạn (macOS arm64, 10 lõi CPU, Node v26.8.1, một lần chạy — kết quả trên máy bạn sẽ khác tuỳ tốc độ CPU và số nhân):</p>
<div class="out">Env: darwin arm64 (10 CPU cores) | Node v26.8.1 | 127.0.0.1:19719
Calibrated CPU work: 3.01 ms/req (7000 SHA-256 rounds) -&gt; 1-core ceiling ~332 RPS

=== PART A: 1 NODE WORKER — QUEUE &amp; EVENT-LOOP LAG BEFORE HOST CPU HITS 100% ===
Step (% 1-core) | Target | ActRPS | 1CoreCPU | HostCPU | EL_Lag_p99 | HTTP_p50 | HTTP_p95 | HTTP_p99
----------------+--------+--------+----------+---------+------------+----------+----------+---------
25% of 1 core   |     83 |   82.7 |    28.6% |    2.9% |      6.3ms |    3.4ms |    6.7ms |    6.9ms
50% of 1 core   |    166 |  165.4 |    55.6% |    5.6% |      7.7ms |    4.7ms |   10.1ms |   12.7ms
70% of 1 core   |    232 |  231.5 |    76.4% |    7.6% |     12.9ms |    6.7ms |   16.8ms |   23.9ms
85% of 1 core   |    282 |  280.1 |    88.7% |    8.9% |     34.7ms |   11.4ms |   49.3ms |  161.8ms
95% of 1 core   |    315 |  304.3 |    96.4% |    9.6% |     70.3ms |   50.9ms |   98.4ms |  174.5ms
105% of 1 core  |    348 |  307.9 |    98.1% |    9.8% |    112.9ms |   87.0ms |  499.2ms |  993.1ms

=== PART B: BEFORE (1 WORKER) vs AFTER (2 CLUSTER WORKERS) AT 348 RPS ===
Config            | Target | ActRPS | AvgCore% | HostCPU | EL_Lag_p99 | HTTP_p50 | HTTP_p95 | HTTP_p99
------------------+--------+--------+----------+---------+------------+----------+----------+---------
BEFORE (1 worker) |    348 |  307.9 |    98.1% |    9.8% |    112.9ms |   87.0ms |  499.2ms |  993.1ms
AFTER (2 workers) |    348 |  347.0 |    60.9% |   12.2% |      4.0ms |    3.7ms |    9.9ms |   12.6ms</div>

<p>Ba sự thật cực kỳ đắt giá nhảy thẳng ra từ bảng đo thật này:</p>
<ol>
<li><strong>Hàng đợi đã nổ từ trước khi 1 nhân CPU chạm 100%:</strong> chỉ cần bước từ bậc <code>70%</code> lên <code>85%</code> của 1 nhân (<code>1CoreCPU</code> từ <code>76,4% → 88,7%</code>), <code>EL_Lag_p99</code> đã nhảy gấp <strong>2,7 lần</strong> (<code>12,9 → 34,7 ms</code>) và <code>HTTP_p99</code> tăng vọt <strong>6,8 lần</strong> (<code>23,9 → 161,8 ms</code>), trong khi <code>HTTP_p50</code> vẫn mới <code>11,4 ms</code> trông rất bình yên!</li>
<li><strong>CPU toàn máy (<code>HostCPU</code>) nói dối từ đầu tới cuối:</strong> ở bậc <code>105%</code> của 1 nhân (<code>348 RPS</code>), thông lượng thật đụng tường ở <code>307,9 RPS</code>, độ trễ vòng lặp sự kiện vọt lên <code>112,9 ms</code>, còn <code>HTTP_p99</code> nổ lên <strong><code>993,1 ms</code> (gấp 144 lần lúc vắng!)</strong> — thế nhưng <code>HostCPU</code> vẫn hiện bình thản có <strong><code>9,8%</code></strong>!</li>
<li><strong>Đo trước → Sửa → Đo lại (Phần B):</strong> bật thêm worker thứ hai qua <code>node:cluster</code> (chia đều request sang 2 tiến trình) lập tức kéo mức dùng trung bình mỗi nhân từ <code>98,1% → 60,9%</code> (quay về đúng vùng khoảng trống an toàn!), khôi phục đủ thông lượng (<code>307,9 → 347,0 RPS</code>), cắt <code>EL_Lag_p99</code> giảm <strong>28 lần</strong> (<code>112,9 → 4,0 ms</code>), và đánh sập <code>HTTP_p99</code> giảm <strong>78,8 lần</strong> (<code>993,1 → 12,6 ms</code>)! Đặc biệt chú ý cột <code>HostCPU</code>: nó thực ra <em>nhích lên</em> từ <code>9,8% → 12,2%</code> vì server nay làm xong trọn <code>347,0 RPS</code> thay vì kẹt ở <code>307,9</code> — chứng minh rằng <strong>độ bão hoà và độ trễ đuôi</strong> mới là thứ quyết định sức khoẻ, chứ không phải CPU toàn máy cao hay thấp!</li>
</ol>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Nhìn bảng giám sát VPS thấy CPU 25% (trên máy 4 nhân) rồi kết luận "không phải nghẽn CPU!"</strong> CPU toàn máy cộng trung bình mọi nhân nên che mất hoàn toàn cảnh 1 nhân đang nghẹt thở. Với Node.js, luôn vẽ <strong>CPU theo từng tiến trình (per-core)</strong> CẠNH <strong><code>monitorEventLoopDelay</code> p99</strong> và HTTP <code>p95</code>/<code>p99</code>. Với Spring Boot/Tomcat, luôn vẽ mức dùng thread pool và chiều dài hàng đợi cạnh CPU từng nhân và chỉ số bóp CPU container.</p></div>

<p><strong>Đo độ bão hoà cụ thể cho từng tài nguyên ở đâu?</strong> Đừng bao giờ đoán mò từ một đường CPU toàn máy — mỗi tài nguyên đều có chỉ số hàng đợi / bão hoà riêng (ta sẽ gom trọn bộ bảng kiểm <strong>USE: Utilization – Saturation – Errors</strong> này ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-4-use-red">Bài 1.4</a>):</p>
<table>
<thead><tr><th>Tài nguyên</th><th>Chỉ số mức dùng (Utilization)</th><th>Chỉ số bão hoà (Saturation — hàng đợi / bị bóp)</th></tr></thead>
<tbody>
<tr><td><strong>CPU Linux (VM / máy chủ)</strong></td><td>CPU% từng nhân (<code>mpstat</code>, <code>top</code>)</td><td>Hàng chờ chạy CPU (cột <code>r</code> của <code>vmstat</code>, <code>load average</code> so với số nhân)</td></tr>
<tr><td><strong>Hạn mức CPU container</strong></td><td>CPU container dùng ÷ hạn mức CPU</td><td>Bị cgroups Linux bóp (<code>nr_throttled</code>, <code>throttled_usec</code> trong <code>cpu.stat</code>)</td></tr>
<tr><td><strong>Vòng lặp sự kiện Node.js</strong></td><td>CPU% từng tiến trình (<code>process.cpuUsage()</code>)</td><td>Độ trễ vòng lặp sự kiện <code>p99</code> (<code>monitorEventLoopDelay</code>)</td></tr>
<tr><td><strong>Pool kết nối / Thread pool</strong></td><td>Số kết nối hoặc luồng đang bận ÷ cỡ pool</td><td>Thời gian chờ mượn pool (<code>pool_wait_ms</code>) và độ dài hàng chờ pool</td></tr>
<tr><td><strong>PostgreSQL</strong></td><td>Số backend đang chạy, CPU/đĩa bận %</td><td><code>pg_stat_activity</code> cột <code>wait_event_type</code> / <code>wait_event</code> (<code>Lock</code>, <code>LWLock</code>, <code>IO</code>), truy vấn bị chặn</td></tr>
<tr><td><strong>RAM &amp; Đĩa (Disk I/O)</strong></td><td>% RAM đã dùng, đĩa <code>%util</code></td><td>Hoạt động swap (<code>si</code>/<code>so</code>), OOM killer (<code>exit 137</code>), độ sâu hàng chờ đĩa (<code>avgqu-sz</code>)</td></tr>
</tbody>
</table>

<h3>4. Quan sát hàng đợi và vi phạm SLO xấu dần trên PostgreSQL 14 thật (pgbench --rate) — và đo trước–sau khi thêm chỉ mục (Demo 3)</h3>
<p>Ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-2-thong-luong">Bài 1.2</a> Demo 3, ta dùng <code>pgbench -c</code> mô hình đóng (quét số kết nối). Giờ ta chạy một <strong>bài test tăng dần mô hình mở (Poisson)</strong> trên PostgreSQL 14 thật bằng cờ <code>pgbench -R &lt;rate&gt; -L 20</code> trên pool cố định 4 kết nối (<code>-c 4</code>). Trước khi đọc bảng số, hãy hiểu thật rõ ba khái niệm <code>schedule lag</code>, <code>-L 20</code> và <code>skip</code> qua một ví dụ số cụ thể — giả sử <code>-R</code> xếp lịch cho một giao dịch bắt đầu lúc <strong><code>t = 0 ms</code></strong> với ngân sách SLO <strong><code>20 ms</code> (<code>-L 20</code>)</strong>:</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Tình huống 1 · Đúng hạn</span><span class="lz-t">Schedule lag = 5 ms</span><span class="lz-d">Cả 4 kết nối đều bận tới <code>t = 5 ms</code> nên giao dịch phải bắt đầu muộn 5 ms (<code>schedule lag = 5 ms</code>). Truy vấn chạy mất <code>4 ms</code>, xong lúc <code>9 ms ≤ 20 ms</code> ⇒ đạt SLO.</span></div>
<div class="lz-step"><span class="lz-k">Tình huống 2 · Trễ hạn (&gt;20ms_SLO)</span><span class="lz-t">Lag + truy vấn &gt; 20 ms</span><span class="lz-d">Kết nối bận tới <code>t = 16 ms</code> (<code>lag = 16 ms</code>) rồi truy vấn chạy thêm <code>6 ms</code>, xong lúc <code>22 ms &gt; 20 ms</code> ⇒ vẫn chạy nhưng bị đếm là vi phạm SLO.</span></div>
<div class="lz-step"><span class="lz-k">Tình huống 3 · Bỏ qua (Skipped)</span><span class="lz-t">Lag &gt; 20 ms trước khi chạy</span><span class="lz-d">Cả 4 kết nối vẫn bận qua mốc <code>t = 20 ms</code> (vd tới <code>23 ms</code>). Vì đã trễ quá <code>-L 20</code> ngay từ lúc xếp hàng, <code>pgbench</code> không chạy nữa mà đánh dấu <strong>skipped</strong>.</span></div>
</div>

<p>Demo 3 cần tệp <code>cong-cu/pg-tam.mjs</code> đã dựng ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-3-cai-lab">Bài 0.3</a>. Script tự khởi động PostgreSQL 14 tạm trên <code>127.0.0.1:19720</code>, tạo bảng 60.000 lượt đặt phòng LabFlow <strong>chưa có chỉ mục</strong> trên cột <code>student_group</code>, chạy nhanh từng bậc 2 giây để thấy hàng đợi (<code>AvgLag_ms</code>) và vi phạm SLO xấu dần khi tăng <code>--rate</code>, rồi đo <strong>trước–sau</strong> khi thêm đúng một chỉ mục B-tree (giữ nguyên <code>c = 4</code>):</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-1-3-bao-hoa/03-pgbench-open-knee.mjs (can cong-cu/pg-tam.mjs dung o Bai 0.3)</span>
const pg = await batPgTam(19720, { conf: [&#39;max_connections=50&#39;, &#39;shared_buffers=64MB&#39;] });
try {
  <span class="tok-comment">// 60.000 dong chua co index tren student_group -&gt; moi truy van chay Seq Scan that</span>
  <span class="tok-comment">// Tang dan toc do Poisson mo hinh mo (-R) voi nguong SLO 20 ms (-L 20) tren pool 4 ket noi (-c 4)</span>
  for (const f of [0.3, 0.55, 0.75, 0.9, 1.1]) {
    const rate = Math.max(20, Math.round(maxRun.tps * f));
    const out = pg.chay(&#39;pgbench&#39;, [
      &#39;-n&#39;, &#39;-c&#39;, &#39;4&#39;, &#39;-j&#39;, &#39;4&#39;, &#39;-T&#39;, &#39;2&#39;,
      &#39;-R&#39;, String(rate), &#39;-L&#39;, &#39;20&#39;, &#39;-f&#39;, sqlFile, &#39;postgres&#39;,
    ]);
    <span class="tok-comment">// Tach tps, latency average, rate limit schedule lag, ti le &gt;20ms va ti le skipped</span>
  }
  <span class="tok-comment">// SUA: them chi muc B-tree tren student_group roi do lai dung o muc qua tai</span>
  pg.psql(&#39;CREATE INDEX idx_lab_bookings_group ON lab_bookings(student_group); ANALYZE lab_bookings;&#39;);
} finally {
  await pg.tat();
}</code></pre>

<p>Chạy Demo 3 trên máy bạn:</p>
<pre><code class="language-bash">node chay/perf-1-3-bao-hoa/03-pgbench-open-knee.mjs</code></pre>

<p>Output chạy thật đo trên máy soạn (macOS arm64, 10 lõi CPU, Node v26.8.1, PostgreSQL 14.19, 2 giây mỗi bậc, một lần chạy — máy bạn sẽ khác):</p>
<div class="out">Env: darwin arm64 (10 CPU cores) | Node v26.8.1 | PostgreSQL 14.19 (Homebrew) on 127.0.0.1:19720
Workload: 60,000 rows (NO index on student_group), pool c=4, SLO -L 20ms, 2s/step (single run)
Measured 4-connection ceiling (closed max): 1389.8 TPS (avg 2.88 ms)

=== PART A: OPEN-MODEL POISSON STEPPED RAMP (pgbench --rate) BEFORE INDEX ===
Step (% cap) | TargetR | ActualTPS | AvgLat_ms | AvgLag_ms | &gt;20ms_SLO | Skipped
-------------+---------+-----------+-----------+-----------+-----------+--------
30% cap      |     417 |     451.8 |      5.92 |      3.12 |      0.0% |    0.0%
55% cap      |     764 |     715.9 |      7.96 |      4.26 |      4.8% |    5.5%
75% cap      |    1042 |    1059.3 |      7.84 |      5.05 |      2.5% |    0.6%
90% cap      |    1251 |    1212.2 |      9.75 |      6.76 |      6.6% |    2.6%
110% cap     |    1529 |    1430.8 |     12.64 |      9.45 |     13.0% |    5.8%

=== PART B: BEFORE vs AFTER ADDING INDEX AT SAME OVERLOAD RATE (1529 TPS, c=4) ===
Case                  | TargetR | ActualTPS | AvgLat_ms | AvgLag_ms | &gt;20ms_SLO | Skipped
----------------------+---------+-----------+-----------+-----------+-----------+--------
BEFORE (Seq Scan)     |    1529 |    1430.8 |     12.64 |      9.45 |     13.0% |    5.8%
AFTER  (B-tree Index) |    1529 |    1530.1 |      1.90 |      1.41 |      0.6% |    0.9%</div>

<p>Đọc những con số PostgreSQL thật này thật trung thực, không suy diễn quá mức:</p>
<ul>
<li><strong>Phần A chỉ cho thấy xu hướng xấu dần, KHÔNG định vị chính xác đầu gối trên PostgreSQL:</strong> khi đẩy tốc độ mục tiêu từ <code>417 → 1.529 TPS</code>, <code>AvgLag_ms</code> tăng dần (<code>3,12 → 9,45 ms</code>) và vi phạm SLO lên tới <code>13,0%</code> kèm <code>5,8%</code> bị bỏ qua. Tuy nhiên, lần chạy nhanh 2 giây/bậc (một lần duy nhất) này chưa đủ để chấm đầu gối: <code>AvgLag_ms</code> đã là <code>3,12 ms</code> ngay ở bậc 30%, <code>ActualTPS</code> vượt mục tiêu ở bậc 30% (<code>451,8</code> so với <code>417</code>) và đạt <code>1.430,8</code> ở bậc 110% (cho thấy mốc <code>1.389,8</code> đo đóng 2 giây chưa phải trần thật), còn bậc <code>55%</code> lại xấu hơn bậc <code>75%</code> (<code>4,8%</code> so với <code>2,5%</code>). Muốn định vị đầu gối thật trên PostgreSQL ở staging, phải chạy <strong>2–5 phút mỗi bậc</strong> và lặp nhiều lần.</li>
<li><strong>Kết luận định lượng chắc chắn nhất nằm ở Phần B (Trước–Sau khi thêm chỉ mục):</strong> thêm ĐÚNG MỘT chỉ mục B-tree — không tăng kết nối (vẫn <code>c = 4</code>) và không nâng phần cứng — tạo ra chênh lệch quá lớn không thể nhầm lẫn ở cùng mức <code>1.529 TPS</code>: độ trễ trung bình giảm <strong>6,6 lần</strong> (<code>12,64 → 1,90 ms</code>), thời gian xếp hàng <code>AvgLag_ms</code> giảm <strong>6,7 lần</strong> (<code>9,45 → 1,41 ms</code>), và vi phạm SLO 20 ms sụt từ <strong><code>13,0% → 0,6%</code></strong>. Rút ngắn thời gian truy vấn giúp tăng mạnh năng lực chịu tải và trả lại khoảng trống an toàn.</li>
</ul>

<h3>5. Chừa khoảng trống an toàn — và sống sót khi quá tải bằng load shedding (Demo 1B)</h3>
<p>Nếu bài test tăng dần chỉ ra đầu gối nằm quanh <code>155 RPS</code> (khoảng <code>75–80%</code> của trần <code>200 RPS</code>), vì sao các kỹ sư SRE giàu kinh nghiệm lại giữ mức tải cao điểm bình thường quanh <strong>60–70% công suất</strong> (chừa <strong>30–40% khoảng trống an toàn — headroom</strong>) thay vì khai thác tới 90%?</p>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Hấp thụ chùm request ngẫu nhiên (micro-burst)</div><div class="lz-nsub">Đứng bên trái đầu gối giúp các đợt dồn tải 1–10 giây được xả sạch ngay mà không làm <code>p95</code>/<code>p99</code> chọc thủng SLO.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Chịu hỏng một máy chủ (dự phòng N+1)</div><div class="lz-nsub">Hãy tự tính kiểm chứng (giả định tải chia đều cho các máy còn sống): nếu bạn chạy 3 máy app ở mức <code>65%</code> mỗi máy rồi 1 máy chết, 2 máy còn lại lập tức vọt lên <code>3 × 65% / 2 = 97,5%</code> — lao thẳng xuống vực bão hoà! Muốn mất 1 trong 3 máy mà 2 máy kia vẫn <code>≤ 75%</code>, tải bình thường mỗi máy chỉ được <code>≤ (2/3) × 75% = 50%</code>.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Chừa chỗ cho deploy, GC, autovacuum và job nền</div><div class="lz-nsub">Máy chủ thật còn làm việc nền: PostgreSQL autovacuum, sao lưu, nhịp dọn rác GC, tráo container. Chính trên VPS 6 GB của <strong>cuongthai.com</strong>, việc chạy build Next.js song song đè lên dịch vụ sống đã ăn sạch khoảng trống RAM và bị OOM killer giết (<code>exit 137</code>).</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Mua thời gian cho tăng trưởng tự nhiên</div><div class="lz-nsub">Khoảng trống cho đội ngũ nhiều tuần để tối ưu truy vấn hoặc nâng máy trước khi lượng người dùng tăng dần đụng tới đầu gối (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-12-1-uoc-luong">Bài 12.1</a>).</div></div></div>
</div>

<p>Giờ hãy hỏi câu khó nhất khi vận hành: <strong>nếu một đợt flash sale hay mở đăng ký phòng lab bất ngờ vẫn bơm tải lên 120% công suất, thổi bay toàn bộ khoảng trống an toàn thì sao?</strong> Hãy xem Phần B của Demo 1 (<code>chay/perf-1-3-bao-hoa/01-knee-step-ramp.mjs</code>), nơi ta bắn đúng <strong><code>240 RPS</code> (120% trần 200 RPS)</strong> với timeout phía client thực tế là <code>200 ms</code>, so sánh 3 chiến lược — <strong>đo trước, sửa, đo lại</strong>:</p>

<div class="out">=== PART B: OVERLOAD AT 240 RPS (120% CAP, CLIENT TIMEOUT = 200ms) — BEFORE vs SHEDDING vs HEADROOM ===
Strategy                         | PoolUtil | GoodRPS | OK_p95  | OK_p99  | 503_Shed | 503_p99 | Timeout
---------------------------------+----------+---------+---------+---------+----------+---------+--------
BEFORE (unbounded Q, work=20ms)  |    98.4% |   199.8 | 180.0ms | 190.6ms |        0 |       - |     104
FIX A  (shed maxQ=6, work=20ms)  |    96.7% |   196.0 |  55.8ms |  69.9ms |       69 |   0.9ms |       0
FIX B  (headroom: work 20-&gt;10ms) |    59.1% |   237.1 |  20.6ms |  24.1ms |        0 |       - |       0</div>

<table>
<thead><tr><th>Chiến lược ở 240 RPS (quá tải 120%)</th><th>Pool Util</th><th>Goodput (200 OK/s)</th><th><code>OK_p99</code> người qua được</th><th>Bỏ tải <code>503</code> (<code>503_p99</code>)</th><th>Timeout client</th></tr></thead>
<tbody>
<tr><td><strong>TRƯỚC:</strong> Hàng đợi không trần (<code>work = 20 ms</code>)</td><td>98,4%</td><td>199,8 RPS</td><td><strong>190,6 ms</strong> (sát ngưỡng chết)</td><td>0 (<code>-</code>)</td><td><strong>104 timeout</strong></td></tr>
<tr><td><strong>SỬA A:</strong> Giới hạn hàng <code>maxQ = 6</code> + trả nhanh <code>503</code></td><td>96,7%</td><td>196,0 RPS</td><td><strong>69,9 ms (nhanh gấp 2,7×!)</strong></td><td>69 (<code>0,9 ms</code>)</td><td><strong>0 timeout</strong></td></tr>
<tr><td><strong>SỬA B:</strong> Tăng headroom (tối ưu <code>work: 20 → 10 ms</code>)</td><td><strong>59,1%</strong></td><td><strong>237,1 RPS</strong></td><td><strong>24,1 ms (nhanh gấp 7,9×!)</strong></td><td><strong>0</strong> (<code>-</code>)</td><td><strong>0 timeout</strong></td></tr>
</tbody>
</table>

<p>Đọc kỹ bảng so sánh này hai lần — nó gói trọn hai trụ cột giúp hệ thống đứng vững dưới tải lớn:</p>
<ol>
<li><strong>Sống sót tức thì — Bỏ bớt tải (load shedding — SỬA A):</strong> khi quá tải vượt 100%, hàng đợi thả nổi kéo <em>tất cả mọi người</em> xuống bùn sát ngưỡng 200 ms và gây ra <code>104</code> timeout (ngoài đời thật, người dùng thấy quay vòng sẽ bấm F5 gửi lại làm server chết hẳn!). Chỉ cần đóng trần hàng đợi ở <code>maxQ = 6</code> và trả ngay <code>HTTP 503 Service Unavailable</code> kèm header <code>Retry-After: 1</code>, hệ thống từ chối nhanh phần tải dư <strong>≈16% đo được</strong> (<code>69/432</code> request trong cửa sổ 1,8 giây; phần dư lý thuyết ở mức 120% là <code>40/240 ≈ 16,7%</code>, hay <code>≈17%</code>) với độ trễ đo thật <strong><code>503_p99 = 0,9 ms</code></strong> để toàn bộ <code>196,0 RPS</code> đi qua được hoàn tất êm ru ở <code>OK_p99 = 69,9 ms</code> với <strong>0 timeout</strong>! (Bạn sẽ học kỹ về bỏ bớt tải và suy giảm có chủ đích ở <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-3-4-bo-tai">Vận hành hệ thống lớn 3.4</a> khi bài ra mắt.)</li>
<li><strong>Giải pháp gốc rễ — Lấy lại khoảng trống (SỬA B):</strong> load shedding là túi khí bảo vệ khi gặp bão bất ngờ, còn tối ưu <code>work</code> từ <code>20 ms → 10 ms</code> (hoặc mở rộng worker) giúp nhân đôi trần công suất lên <code>400 RPS</code>, đưa mức dùng ở <code>240 RPS</code> tụt xuống mức êm ái <strong><code>59,1%</code></strong>, phục vụ <code>237,1 RPS</code> với <code>0</code> bỏ tải, <code>0</code> timeout và <code>OK_p99 = 24,1 ms</code>!</li>
</ol>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — "Thấy quá tải báo 503 / timeout, tăng kích thước hàng đợi và kéo timeout lên 60 giây cho hết lỗi!"</strong> Nới rộng hàng đợi khi tốc độ đến vượt quá trần xử lý KHÔNG làm tăng thêm dù chỉ 1 request/giây. Nó chỉ biến một cơn bão ngắn thành <strong>sập thông lượng hữu ích (goodput collapse)</strong>: request nằm chờ 30 giây, người dùng sốt ruột bấm tải lại (tạo thêm request trùng!), còn backend đốt 100% CPU đi xử lý những yêu cầu mà người dùng đã bỏ đi từ lâu. Luôn giữ hàng đợi nhỏ có trần, timeout ngắn gọn và từ chối nhanh phần vượt quá năng lực.</p></div>

<h3>6. Tình huống "Nếu… thì sao?", sự cố thật và góc kẻ xấu</h3>
<p>Kiểm tra phản xạ kỹ sư qua ba tình huống giả định, các sự cố sản xuất có thật và góc nhìn an ninh:</p>
<ul>
<li><strong>Nếu một đợt đột biến 10 giây đạt 130% công suất đánh vào API có hàng đợi không trần và timeout 30 giây thì sao?</strong> Kể cả khi lưu lượng người dùng quay về 60% ở giây thứ 11, đống hàng tồn khổng lồ tích tụ suốt 10 giây đó vẫn mất hàng chục giây nữa mới xả hết — và nếu app tự động gửi lại (retry) ở giây 15, sóng retry sẽ ghim chặt server trên 100% rất lâu sau khi cơn bão gốc đã tan!</li>
<li><strong>Nếu bạn chạy một VPS 6 GB như cuongthai.com với khoảng trống mỏng rồi hai việc nặng chạy chồng lên nhau thì sao?</strong> Hai câu chuyện thật trên <strong>cuongthai.com</strong> chứng minh khoảng trống an toàn áp cho <em>mọi</em> tài nguyên (RAM, đĩa, cổng ngoài), không chỉ CPU: (1) chạy build ảnh Docker Next.js song song trên VPS 6 GB ăn cạn khoảng trống RAM làm Linux OOM killer giết container (<code>exit 137</code>) — bài học dẫn tới quyết định build ảnh ở máy nhà 12 nhân / 31 GB rồi VPS chỉ kéo ảnh về tráo; (2) lỗi <code>Upstream stream ended without a terminal response event</code> từng suýt bị kết luận là "model AI hỏng", nhưng hoá ra là lỗi do TẢI vì có một phép đo khác đang chạy chồng — bài học: luôn kiểm tra xem có tải chạy chồng hay không trước khi đổ lỗi cho code!</li>
<li><strong>Nếu bạn chỉ xem độ trễ trung bình hoặc <code>p50</code> khi tăng tải từng bậc thì sao?</strong> Nhìn lại Demo 2 dòng 4 (<code>85% of 1 core</code>): <code>HTTP_p50</code> vẫn rất hiền ở <code>11,4 ms</code> trong khi <code>HTTP_p99</code> ĐÃ nhảy vọt <strong>6,8 lần</strong> lên <code>161,8 ms</code>! Luôn đặt phân vị đuôi (<code>p95</code>/<code>p99</code>) và chiều dài hàng đợi làm chỉ báo đầu gối, không bao giờ chờ <code>p50</code>.</li>
</ul>

<p><strong>Những sự cố quá tải có nguồn khi mở cửa đón tải lớn:</strong></p>
<ul>
<li><strong>HealthCare.gov (01/10/2013):</strong> gặp sự cố quá tải nặng ngay khi mở cửa đón người dùng ngày ra mắt.</li>
<li><strong>Ticketmaster (15/11/2022):</strong> bị quá tải ngay khi mở bán đợt vé trước của tour Taylor Swift Eras Tour.</li>
</ul>

<p><strong>Phân biệt quan trọng — sự cố cạn tài nguyên do lỗi cấu hình hoặc logic, khác với bão hoà do tải:</strong> không phải cứ thấy CPU 100% hay sập 5xx đột ngột là do lưu lượng người dùng vượt đầu gối. Hai sự cố nổi tiếng của Cloudflare là ví dụ điển hình của lỗi cấu hình/logic làm cạn tài nguyên hoặc chạm giới hạn phần mềm cứng:</p>
<ul>
<li><strong>Cloudflare (02/07/2019):</strong> một biểu thức chính quy (regex) WAF cấu hình lỗi gây quay lui (backtracking) đẩy CPU lên 100% trên diện rộng (sẽ học kỹ ở khoá Incident Response Ch12 khi bài ra mắt) — đây là lỗi logic/cấu hình, không phải bão hoà do tải.</li>
<li><strong>Cloudflare (18/11/2025):</strong> một thay đổi quyền trên ClickHouse khiến tệp "feature file" của Bot Management phình gần gấp đôi, vượt giới hạn cấp phát trước 200 mục trong proxy lõi FL2 và làm tiến trình Rust hoảng loạn (<code>unwrap()</code> panic), gây lỗi 5xx toàn cầu từ 11:20 UTC tới chiều cùng ngày. Dù biểu hiện bên ngoài lúc đầu trông giống DDoS hay sập do tải, nguyên nhân gốc là lỗi cấu hình và thiếu kiểm biên chứ không phải lưu lượng người dùng vượt qua đầu gối đường cong.</li>
</ul>

<p><strong>Góc kẻ xấu — Đẩy máy chủ qua đầu gối với chi phí rẻ mạt:</strong> Kẻ tấn công thông minh KHÔNG cần thuê botnet hàng trăm Gbps để hạ gục một API vốn đã chạy ở mức 80–85% công suất vào giờ cao điểm. Chỉ cần bơm thêm <strong>+15–20% lưu lượng rác</strong> — hoặc nhắm thẳng vào endpoint tìm kiếm/xuất báo cáo không có chỉ mục ngốn CPU hay pool CSDL gấp 10 lần — là đủ xô cả hệ thống trượt qua đầu gối, kích hoạt hàng đợi phình vô hạn và cơn bão F5 từ chính người dùng thật (bạn sẽ học kỹ về các kiểu tấn công cạn tài nguyên ở <a href="/courses/ddos-protection/learn?lessonSlug=ddos-1-1-tai-nguyen">Chống DDoS 1.1</a> khi bài ra mắt).</p>
<p><strong>Cách phòng thủ:</strong> giữ 30–40% khoảng trống an toàn cho đường dẫn cốt lõi, giới hạn cứng hàng đợi và bỏ tải nhanh bằng <code>429 Too Many Requests</code> hoặc <code>503 Service Unavailable</code> kèm <code>Retry-After</code>, cô lập endpoint nặng khỏi endpoint chính (mẫu vách ngăn bulkhead), áp giới hạn tần suất theo từng người dùng và từng IP (như <strong>cuongthai.com</strong> giới hạn số câu hỏi AI theo phút, theo ngày và theo IP), và luôn tuân thủ kỷ luật pháp lý từ <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-2-an-toan">Bài 0.2</a> — chỉ bắn test tìm điểm gãy vào <code>127.0.0.1</code> hoặc hệ thống của chính mình có văn bản đồng ý.</p>

<h3>Ở công ty làm thế nào</h3>
<p>Tại các đội backend và SRE chuyên nghiệp, tìm điểm gãy và bảo vệ khoảng trống an toàn là một quy trình chuẩn có người duyệt:</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Duyệt kế hoạch tăng bậc</span><span class="lz-d">Viết sẵn kế hoạch test tăng dần mô hình mở (các bậc RPS, thời gian giữ mỗi bậc, ngưỡng dừng khẩn cấp lấy từ SLO) và báo trước cho đội staging.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Vẽ biểu đồ tìm đầu gối</span><span class="lz-d">Đặt RPS, <code>p95</code>/<code>p99</code>, độ sâu hàng đợi, CPU từng nhân và mức dùng pool CSDL lên cùng một trục thời gian để chấm đúng đầu gối và điểm vỡ.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Chốt headroom &amp; cảnh báo</span><span class="lz-d">Giới hạn tải vận hành ở 60–70% điểm gãy (đã trừ dự phòng N+1), bật hàng đợi có trần + load shedding, và cài cảnh báo bão hoà từ sớm.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Chống thoái lui theo release</span><span class="lz-d">Đính kèm bảng đầu gối trước/sau vào báo cáo hiệu năng gửi tech lead sau mỗi đợt tối ưu, và chạy smoke test trong CI để bắt tụt hiệu năng.</span></div>
</div>

<ol>
<li><strong>Cảnh báo theo tín hiệu bão hoà trước khi chạm 100%:</strong> đặt cảnh báo khi chiều dài hàng đợi, độ trễ vòng lặp sự kiện <code>p99</code>, thời gian chờ pool CSDL hoặc CPU từng nhân duy trì trên 75–80% — đợi tới lúc CPU báo 99% thì người dùng đã bị lag nhiều phút rồi.</li>
<li><strong>Đo lại điểm gãy trước mỗi mùa cao điểm:</strong> trước ngày flash sale Shopee, đợt mở đăng ký môn FPTU hay chiến dịch ra mắt lớn, đội kỹ thuật chạy lại test tăng dần trên staging để chắc chắn mã mới đẩy lên trong quý vừa qua không kéo đầu gối tụt sang trái.</li>
<li><strong>Ưu tiên bỏ tải theo mức độ quan trọng:</strong> khi quá tải, hệ thống sẽ cắt các API gợi ý, thống kê hay xuất báo cáo nặng trước bằng <code>503</code> để giữ trọn khoảng trống cho đăng nhập, thanh toán hay đặt phòng LabFlow.</li>
</ol>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
<li><strong>[Intern / Fresher] "CPU máy chủ đang tăng từ 80% lên 90%. Có phải API chỉ chậm hơn khoảng 10% không?"</strong><br>
<em>Câu trả lời mẫu:</em> Không — độ trễ tăng phi tuyến rất mạnh khi tiến gần ngưỡng bão hoà, tạo hình gậy khúc côn cầu. Vì lưu lượng thật luôn đến theo chùm ngẫu nhiên chứ không đều như máy, thời gian chờ hàng đợi trên 1 worker tỉ lệ gần như <code>ρ / (1 − ρ)</code>: nhích từ <code>80%</code> lên <code>90%</code> đã làm hệ số chờ tăng hơn gấp đôi (<code>4× → 9×</code>), còn lên <code>95%</code> thì tăng gần gấp 5 lần (<code>19×</code>), khiến <code>p95</code> và <code>p99</code> tăng vọt.<br>
<em>Câu hỏi đào sâu ("vì sao?"):</em> "Nếu mọi request đến đều chẵn tuyệt đối và xử lý mất thời gian hệt nhau thì sao?" → Khi không có biến thiên ở cả đầu vào lẫn thời gian xử lý (mô hình D/D/1), hàng đợi sẽ không hình thành cho tới tận 100% — chính tính dồn chùm và độ trễ biến thiên ngoài đời thật mới bẻ gãy đường cong ở quanh 70–85%.<br>
<em>Lỗi hay gặp:</em> Tưởng mối quan hệ giữa mức sử dụng tài nguyên và độ trễ là đường thẳng tỉ lệ thuận.</li>

<li><strong>[Fresher → 1–2 năm] "API Node.js chạy trong Docker trên VPS 4 nhân bị p99 vọt lên 800 ms, nhưng bảng điều khiển máy chủ báo CPU mới 25%. Chuyện gì đang xảy ra và bạn kiểm chứng bằng cách nào?"</strong><br>
<em>Câu trả lời mẫu:</em> Một tiến trình Node.js chỉ chạy JavaScript trên 1 luồng event loop. Khi 1 nhân đó bão hoà sát 95–100%, CPU trung bình trên cả 4 nhân chỉ hiện ~25%. Ngoài ra, một pool kết nối CSDL hẹp (như Prisma 10 kết nối) hoặc container bị cgroups bóp CPU (<code>nr_throttled</code>) cũng có thể tạo hàng đợi dài trong khi máy chủ vẫn rảnh. Em sẽ kiểm tra ngay CPU theo từng tiến trình/nhân, <code>monitorEventLoopDelay</code> p99, chỉ số throttle của container và thời gian chờ pool CSDL.<br>
<em>Câu hỏi đào sâu ("vì sao?"):</em> "Nếu đúng là nghẽn 1 nhân CPU trên Node.js thì sửa thế nào?" → Trước tiên chạy profiler tìm và bỏ đoạn code đồng bộ chặn luồng (hoặc đẩy việc CPU sang <code>worker_threads</code>/hàng đợi nền); đồng thời chạy nhiều worker (<code>node:cluster</code> hoặc nhiều container sau nginx) tận dụng các nhân còn lại rồi đo lại trước–sau.<br>
<em>Lỗi hay gặp:</em> Thấy CPU 25% liền loại trừ nghẽn CPU và nhảy ngay sang đoán "thêm cache Redis" mà không kiểm CPU từng nhân hay event loop lag.</li>

<li><strong>[1–2 năm] "Bạn làm cách nào để tìm điểm gãy (knee of the curve) của một endpoint backend trước ngày ra mắt?"</strong><br>
<em>Câu trả lời mẫu:</em> Chạy bài test tăng dần theo bậc bằng mô hình tải mở (như <code>ramping-arrival-rate</code> của k6 hoặc <code>pgbench --rate</code>) trên môi trường staging có cấu hình tương đương production, bắt đầu từ mức thấp (20–30%) rồi tăng từng bậc và giữ mỗi bậc ổn định vài phút. Vẽ cùng lên một biểu đồ: RPS thật, <code>p50</code>/<code>p95</code>/<code>p99</code>, tỉ lệ lỗi, độ sâu hàng đợi và mức sử dụng từng tài nguyên. Điểm gãy nằm ở chỗ độ trễ đuôi và hàng đợi bắt đầu bẻ dốc mạnh trước khi thông lượng đi ngang; từ đó chốt mức vận hành an toàn quanh 60–70% ngưỡng đó.<br>
<em>Câu hỏi đào sâu ("vì sao?"):</em> "Vì sao phải dùng mô hình mở thay vì đặt cố định số VU chạy vòng lặp liên tục?" → Vì mô hình đóng sẽ tự giảm tốc độ gửi mỗi khi server chậm (che mất hàng đợi bùng nổ — lỗi coordinated omission sẽ học ở Bài 1.5), còn người dùng Internet thật vẫn cứ bấm tới bất kể server đang chậm.<br>
<em>Lỗi hay gặp:</em> Chỉ bắn một mức đồng thời thật lớn rồi lấy RPS tối đa đó làm "năng lực chịu tải" mà không đo điểm gãy và không chừa khoảng trống.</li>

<li><strong>[3+ năm] "Đợt flash sale 5 phút đẩy tải lên 120% công suất tối đa của backend. Đồng nghiệp đề xuất tăng giới hạn hàng đợi và kéo timeout phía client từ 2 giây lên 30 giây để không ai thấy lỗi. Bạn có đồng ý không?"</strong><br>
<em>Câu trả lời mẫu:</em> Phản đối dứt khoát. Khi tải bằng 120% công suất, request vào nhanh hơn xử lý nên hàng đợi lớn chỉ phình dài mãi, kéo độ trễ lên sát 30 giây cho <em>100%</em> người dùng. Người dùng và ứng dụng di động sẽ bỏ ngang hoặc gửi lại (retry) trước 30 giây, tạo bão retry khiến backend đốt sạch CPU đi làm những request đã bị huỷ (sập goodput). Giải pháp đúng là giới hạn chặt chiều dài hàng đợi, bỏ nhanh phần tải dư (lý thuyết <code>≈17%</code>, tức <code>40/240</code> ở mức 120% — khớp với <code>≈16%</code> đo được ở Demo 1B) bằng <code>HTTP 503</code> + <code>Retry-After</code> (giữ <code>p99</code> thấp cho 100% công suất người dùng đi qua được), ưu tiên giữ sống các route lõi, rồi giải quyết gốc bằng tối ưu độ trễ hoặc tự mở rộng để lấy lại headroom.<br>
<em>Câu hỏi đào sâu ("vì sao?"):</em> "Khi trả 503 thì phía client cần đi kèm cơ chế gì để tránh cả đám gửi lại cùng lúc?" → Exponential backoff kèm jitter ngẫu nhiên và tôn trọng <code>Retry-After</code>, đồng thời từ chối càng gần biên (edge/load balancer) càng tốt trước khi request kịp chiếm RAM hay kết nối CSDL.<br>
<em>Lỗi hay gặp:</em> Tưởng "0 lỗi 503 nhưng ai cũng chờ 25 giây" tốt hơn "15% nhận 503 nhanh ngay lập tức còn 85% chạy mượt ở 80 ms".</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
<li>Chạy <code>node chay/perf-1-3-bao-hoa/01-knee-step-ramp.mjs</code>. Ở Phần A, chỉ ra đúng bậc tải nơi <code>QWait_ms</code> lần đầu vượt <code>5 ms</code> và nơi <code>p99</code> vượt gấp đôi mốc cơ sở 40 RPS. Sau đó ở Phần B, sửa tạm <code>cap: &#39;6&#39;</code> trong <code>FIX A</code> thành <code>cap: &#39;2&#39;</code> rồi <code>cap: &#39;20&#39;</code>, chạy lại và quan sát sự đánh đổi giữa <code>OK_p99</code> với số request bị bỏ <code>503_Shed</code> (nhớ trả lại <code>cap: &#39;6&#39;</code> sau khi thử).</li>
<li>Chạy <code>node chay/perf-1-3-bao-hoa/02-cpu-queue-before-100.mjs</code>. Ghi lại số nhân CPU máy bạn ở dòng <code>Env:</code>, đối chiếu cột <code>1CoreCPU</code> với <code>HostCPU</code> ở bậc <code>85%</code> và <code>105%</code>, rồi kiểm chứng độ giảm của <code>EL_Lag_p99</code> và <code>HTTP_p99</code> ở Phần B khi chuyển từ 1 worker sang 2 cluster worker.</li>
<li>Chạy <code>node chay/perf-1-3-bao-hoa/03-pgbench-open-knee.mjs</code> (cần đã cài PostgreSQL cục bộ và có tệp <code>cong-cu/pg-tam.mjs</code> dựng ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-3-cai-lab">Bài 0.3</a>). Quan sát cách <code>AvgLag_ms</code> và <code>&gt;20ms_SLO</code> xấu dần qua Phần A, rồi ghi lại độ sụt giảm thực tế trước–sau của <code>AvgLat_ms</code>, <code>AvgLag_ms</code> và <code>&gt;20ms_SLO</code> ở Phần B sau khi thêm <code>idx_lab_bookings_group</code>.</li>
<li>Mở sổ tay <code>perf-log.md</code> của bạn từ <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-4-lab">Mốc dự án 0</a> và thêm mục <strong>Kế hoạch tìm điểm gãy &amp; khoảng trống an toàn</strong> cho API dự án cuối khoá: (a) 5 bậc RPS tăng dần bạn sẽ dùng để dò đầu gối, (b) mức sử dụng vận hành tối đa (60–70% kèm kiểm tra N+1 nếu chạy nhiều node), và (c) endpoint phụ nào sẽ bị cắt tải <code>503</code> đầu tiên nếu ngày mở đăng ký bị quá tải.</li>
</ol>
<p><strong>Đạt khi:</strong> Bạn có đủ output chạy thật của cả ba demo trên máy mình thấy rõ đường cong đầu gối trên HTTP (Demo 1A) cùng độ trễ bỏ tải <code>503_p99</code> nhanh (Demo 1B), cảnh hàng đợi/event loop lag bùng nổ khi CPU toàn máy vẫn thấp và được chữa bằng 2 worker (Demo 2), độ trễ xếp hàng và vi phạm SLO trên PostgreSQL <code>pgbench --rate</code> sụt mạnh sau khi thêm chỉ mục (Demo 3), và tệp <code>perf-log.md</code> đã ghi rõ kế hoạch tăng bậc 5 bước kèm mục tiêu khoảng trống an toàn và bỏ tải.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Utilization (Mức sử dụng — ρ)</span><span class="v">Tỉ lệ phần trăm thời gian hoặc số suất mà một tài nguyên (nhân CPU, pool worker, kết nối CSDL) đang bận làm việc.</span></div>
<div class="kv"><span class="k">Saturation (Độ bão hoà)</span><span class="v">Mức độ công việc dư ra phải xếp hàng chờ vì tài nguyên không thể phục vụ ngay lập tức toàn bộ lưu lượng đang tới.</span></div>
<div class="kv"><span class="k">Knee of the curve (Điểm gãy / Đầu gối đường cong)</span><span class="v">Vùng tải (thường quanh 70–85% mức dùng) nơi độ trễ đuôi và hàng đợi bắt đầu bẻ gập đi lên trong khi thông lượng tăng chậm lại.</span></div>
<div class="kv"><span class="k">Headroom (Khoảng trống an toàn)</span><span class="v">Phần năng lực dự phòng chủ động chừa lại trên mức tải cao điểm thường ngày (thường 30–40%) để hứng chùm tải, mất máy, bảo trì và tăng trưởng.</span></div>
<div class="kv"><span class="k">Queue depth / Backlog (Độ sâu hàng đợi)</span><span class="v">Số request đang đứng chờ một tài nguyên bận; bắt đầu tăng trước khi CPU toàn máy chạm 100% mỗi khi gặp chùm tải hay pool hẹp.</span></div>
<div class="kv"><span class="k">Load shedding (Bỏ bớt tải)</span><span class="v">Chủ động từ chối nhanh phần request vượt ngưỡng (như HTTP 503 kèm Retry-After) lúc quá tải để giữ độ trễ thấp và goodput ổn định cho phần còn lại.</span></div>
<div class="kv"><span class="k">Goodput (Thông lượng hữu ích)</span><span class="v">Tốc độ các request hoàn tất thành công và kịp ngưỡng SLO (không tính lỗi, timeout hay lượt gửi lại vô ích).</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Độ trễ không tăng thẳng theo tải: chùm request ngẫu nhiên khiến thời gian chờ trên 1 worker tăng gần theo tỉ số <code>ρ / (1 − ρ)</code>, tạo nên <strong>đường cong gậy khúc côn cầu</strong> từ rất lâu trước khi chạm 100%.</li>
<li>Luôn tách biệt <strong>điểm gãy / đầu gối</strong> (quy tắc vận hành: bậc cuối mà <code>p99 ≤ SLO</code> hoặc <code>≤ 2× baseline</code> với <code>QWait</code> còn nhỏ, quanh <code>77–88%</code> mức dùng pool ở Demo 1A) với <strong>điểm vỡ bão hoà</strong> (nơi thông lượng đụng trần và hàng đợi phình vô hạn).</li>
<li>Hàng đợi thường xuyên hình thành trước khi CPU toàn máy chạm 100%: Demo 2 chứng minh 1 worker Node.js trên máy 10 nhân đã chạm <code>993,1 ms</code> HTTP <code>p99</code> khi CPU toàn máy mới <strong><code>9,8%</code></strong> — và tách sang 2 cluster worker đã cắt <code>p99</code> giảm <strong>78,8 lần</strong> xuống <code>12,6 ms</code>. Luôn đo chỉ số bão hoà riêng của từng tài nguyên (run-queue, event loop lag, chờ pool, <code>pg_stat_activity</code> wait events, container throttling).</li>
<li>Dùng <strong>bài test tăng dần mô hình mở</strong> có bậc giữ đủ dài (<code>1–3 phút</code> trên staging, dùng cặp stage nhảy <code>5s</code> + giữ phẳng trong k6 <code>ramping-arrival-rate</code>) để tìm đầu gối, và luôn đo trước–sau mỗi tối ưu (một chỉ mục B-tree ở Demo 3 cắt độ trễ PostgreSQL <code>6,6×</code> từ <code>12,64 → 1,90 ms</code> và kéo vi phạm SLO từ <code>13,0% → 0,6%</code>).</li>
<li>Chừa <strong>30–40% khoảng trống an toàn</strong> (chạy quanh 60–70% bậc đầu gối) để gánh chùm tải, dự phòng mất 1 máy N+1 và tác vụ nền — còn khi quá tải bất ngờ vẫn xảy ra, dùng <strong>hàng đợi có trần + bỏ tải nhanh 503</strong> (Demo 1B SỬA A đưa <code>104</code> timeout về <code>0</code>, từ chối ở <code>503_p99 = 0,9 ms</code> và hạ <code>OK_p99</code> 2,7 lần) thay vì nới rộng hàng đợi.</li>
<li>Bài tiếp theo ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-4-use-red">Bài 1.4</a>: gom mức dùng, độ bão hoà, độ trễ và lỗi vào một bảng theo dõi gọn gàng với <strong>USE, RED và bốn tín hiệu vàng</strong>.</li>
</ul>

<a class="link-card" href="https://www.brendangregg.com/usemethod.html" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Brendan Gregg — Phương pháp USE (The USE Method)</span><span class="lc-sub">Tài liệu gốc phân biệt rạch ròi giữa Utilization (mức dùng %) với Saturation (độ bão hoà / hàng đợi) trên CPU, bộ nhớ, đĩa và mạng.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/monitoring-distributed-systems/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Sách Google SRE — Monitoring Distributed Systems</span><span class="lc-sub">Giải thích vì sao bão hoà (Saturation) là một trong Bốn Tín Hiệu Vàng và vì sao hệ thống suy giảm phi tuyến từ trước khi chạm 100%.</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/pgbench.html" target="_blank" rel="noopener">
  <span class="lc-ico">🐘</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức PostgreSQL — pgbench</span><span class="lc-sub">Hướng dẫn chi tiết cờ điều tiết nhịp Poisson mô hình mở (--rate / -R), giới hạn độ trễ (-L), độ trễ lịch (schedule lag) và giao dịch bị bỏ qua.</span></span>
</a>
<a class="link-card" href="https://grafana.com/docs/k6/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Grafana k6</span><span class="lc-sub">Tài liệu chuẩn về executor ramping-arrival-rate cho bài test tăng dần mô hình mở, thiết kế stages, định cỡ maxVUs và ngưỡng thresholds.</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/18-november-2025-outage/" target="_blank" rel="noopener">
  <span class="lc-ico">☁️</span>
  <span class="lc-body"><span class="lc-title">Báo cáo sự cố Cloudflare — 18/11/2025</span><span class="lc-sub">Bản tổng kết chính thức về một lỗi cấu hình/logic (tệp feature vượt giới hạn cấp phát cứng 200 mục gây panic unwrap()) — đối chiếu hữu ích để phân biệt với bão hoà do tải.</span></span>
</a>
</div>
`,
    },
    {
      title: "1.4 — USE, RED and the four golden signals|||1.4 — USE, RED và bốn tín hiệu vàng",
      slug: "perf-1-4-use-red",
      type: "LESSON",
      isFreePreview: true,
      description: "Dùng RED, USE và bốn tín hiệu vàng như bản đồ chẩn đoán ngay trong lúc load test: phát hiện ảo giác gộp lỗi vào độ trễ, khoanh đúng tầng bão hoà trên Node.js, PostgreSQL 14 và Redis 8 bằng số đo thật trước–sau, và dựng bảng số liệu một trang cho phòng lab.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 1 · Lesson 1.4 · Measuring correctly</span>
<h2>USE, RED and the four golden signals: reading load test telemetry to isolate the saturated layer in 60 seconds</h2>
<p class="lead">In <a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-3-bao-hoa">Lesson 1.3</a>, you watched queues and <code>p99</code> explode while whole-host CPU was still under 10%. Now imagine you run a load test against your LabFlow API (nginx → Node.js/Express → Connection Pool → PostgreSQL + Redis) and <code>p99</code> jumps from <code>15 ms</code> to <code>600 ms</code> or <code>5xx</code> errors erupt. Opening 200 random charts will only drown you in noise. In this lesson, you will use three classic frameworks — <strong>RED</strong> (Tom Wilkie), <strong>USE</strong> (Brendan Gregg), and the <strong>Four Golden Signals</strong> (Google SRE) — as an active <strong>load-test diagnostic map</strong>: unmasking the fail-fast latency illusion in RED, isolating whether Node.js CPU, PostgreSQL, or Redis is the true saturated layer with live measurements before and after fixes, and building a <strong>one-page lab scorecard</strong> you can paste into your engineering log after every run.</p>

<h3>1. Why you need all three frameworks — and the map from RED symptoms to USE root causes</h3>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/observability-monitoring/learn?lessonSlug=obs-4-5-thu-thap-cai-gi">Observability &amp; Monitoring 4.5 — Which metrics to actually collect</a> and <a href="/courses/linux-bash/learn?lessonSlug=lnx-14-2-hieu-nang">Linux &amp; Bash 14.2 — Performance with the USE method</a>: you already learned the definitions of the Four Golden Signals, the split between service-facing RED and resource-facing USE, and how to pick a compact collection list for a VPS. We do not repeat those collection lists or examples here — instead, this lesson focuses on <strong>reading RED, USE, and the Four Golden Signals together while a load test is running</strong> to recognize bottleneck fingerprints across Node.js, PostgreSQL, and Redis, prove fixes before and after, and assemble a <strong>one-page scorecard</strong> for your lab.</p></div>

<p>Return to our lunchtime <strong>pho shop</strong> — this time wearing the manager&#39;s hat during a busy holiday rehearsal (your load test):</p>
<ul>
<li><strong>RED (Tom Wilkie — the front counter / customer view):</strong> How many orders arrive per minute (<strong>Rate</strong>), how many customers get turned away or receive the wrong bowl (<strong>Errors</strong>), and how long each customer waits to be served (<strong>Duration</strong>, measured as <code>p50</code>/<code>p95</code>/<code>p99</code>). Customers do not care how many pots or knives are in the kitchen — they only experience these three numbers.</li>
<li><strong>USE (Brendan Gregg — inspecting every station inside the kitchen / resources):</strong> For <em>each</em> finite resource (noodle boiler, meat slicer, dining tables, dishwasher), ask three exact questions: what % of time is that station busy (<strong>Utilization</strong>), how many tickets or customers are piling up waiting for it (<strong>Saturation</strong>), and is the station throwing faults — burnt fuse, jammed slicer, overflowed sink (<strong>Errors</strong>)?</li>
<li><strong>The Four Golden Signals (Google SRE book, 2016, chapter <em>Monitoring Distributed Systems</em>):</strong> The bridge that joins the three customer-facing RED numbers (<strong>Traffic</strong> = Rate, <strong>Errors</strong> = Errors, <strong>Latency</strong> = Duration) with the single most predictive resource signal from USE (<strong>Saturation</strong>).</li>
</ul>

<table>
<thead><tr><th>Framework</th><th>Origin</th><th>Applies to</th><th>Pillars</th><th>Exact job during a load test</th></tr></thead>
<tbody>
<tr><td><strong>RED</strong></td><td>Tom Wilkie</td><td>Request-driven services (API routes, microservices, gateway, outbound calls)</td><td><strong>R</strong>ate · <strong>E</strong>rrors · <strong>D</strong>uration</td><td>Tells you <strong>WHAT</strong> broke and whether the test passed or breached your SLO.</td></tr>
<tr><td><strong>USE</strong></td><td>Brendan Gregg</td><td>Every hardware or software resource (CPU, RAM, disk, network, event loop, DB pool, Redis memory)</td><td><strong>U</strong>tilization · <strong>S</strong>aturation · <strong>E</strong>rrors</td><td>Tells you <strong>WHERE</strong> and <strong>WHY</strong> it slowed down — isolating the exact saturated layer.</td></tr>
<tr><td><strong>Four Golden Signals</strong></td><td>Google SRE (2016)</td><td>End-to-end user-facing systems</td><td><strong>Latency</strong> · <strong>Traffic</strong> · <strong>Errors</strong> · <strong>Saturation</strong></td><td>Serves as the top-line executive &amp; SLO summary connecting user pain with early resource pressure.</td></tr>
</tbody>
</table>

<p>Two crucial USE principles connect directly to <a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-2-thong-luong">Lesson 1.2</a> and <a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-3-bao-hoa">Lesson 1.3</a>: first, for a bounded pool or worker queue, <strong>100% Utilization is not an error by itself</strong> — it simply means every slot is doing useful work; what actually breaks user latency is <strong>Saturation</strong> (work piling up in a wait queue). Second, by <strong>Little&#39;s Law (<code>L = λ × W</code>)</strong>, once active concurrency <code>L</code> exceeds a resource&#39;s capacity, waiting requests accumulate in the saturation queue and inflate end-to-end latency <code>W</code> — pushing you straight past the <em>knee of the curve</em> from Lesson 1.3 (as you will verify numerically on Demo 3 below: <code>24 ≈ 260.1 × 0.091</code>).</p>

<p>Here is the exact 4-step diagnostic flow you run whenever a load test turns red:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1 · RED</span><span class="lz-t">Confirm the symptom</span><span class="lz-d">Check Rate, split Error % (4xx/5xx/timeout), and <strong>2xx-only</strong> Duration (<code>p50</code>/<code>p95</code>/<code>p99</code>) against your SLO.</span></div>
<div class="lz-step"><span class="lz-k">Step 2 · Self-Check</span><span class="lz-t">Rule out the load generator</span><span class="lz-d">Verify the load machine itself is not saturated (CPU &lt; 80%, no dropped iterations) before blaming the server (will be covered in Lesson 1.5 when that lesson launches).</span></div>
<div class="lz-step"><span class="lz-k">Step 3 · USE Sweep</span><span class="lz-t">Walk down the stack</span><span class="lz-d">Scan U, S, E layer by layer: Node.js event loop → Software pool → PostgreSQL → Redis &amp; OS host until one layer lights up.</span></div>
<div class="lz-step"><span class="lz-k">Step 4 · Fix &amp; Re-run</span><span class="lz-t">Change one thing, re-measure</span><span class="lz-d">Fix only the saturated layer and re-run the identical load test on the same one-page scorecard to confirm both RED and USE recover.</span></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — Guessing a fix from RED alone, or reading Error count without Rate.</strong> Seeing <code>p99 = 600 ms</code> in RED only tells you the API is slow — it does <em>not</em> tell you whether to add a Redis cache, create a PostgreSQL index, widen a pool, or fork Node.js workers. Jumping straight to "let&#39;s add Redis" when Node.js CPU is pegged at 100% wastes days. Equally dangerous: reading raw error count (e.g., "10 errors/sec") without <strong>Rate</strong> — 10 errors/sec out of <code>100 RPS</code> is a catastrophic <code>10%</code> outage, whereas 10 errors/sec out of <code>10,000 RPS</code> is <code>0.1%</code>. Always pair <code>Errors / Rate</code> and always cross-check RED against USE.</p></div>

<h3>2. Reading RED under load: the fail-fast latency illusion (Demo 1)</h3>
<p>In <a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-1-do-tre">Lesson 1.1</a>, you learned why averages lie. Under heavy load testing, there is a second, sneakier trap right inside RED&#39;s <strong>Duration</strong>: <strong>mixing successful responses (<code>2xx</code>) with fast failures (<code>4xx</code>/<code>5xx</code>) into a single percentile chart.</strong></p>
<p>Why is that lethal? Because a fast rejection — such as a load shedder returning <code>HTTP 503</code> in <code>0.3 ms</code>, an auth middleware crashing with <code>500</code> in <code>0.5 ms</code>, or a dead database returning <code>ECONNREFUSED</code> in <code>1 ms</code> — finishes <strong>20× to 100× faster</strong> than a normal <code>200 OK</code> query! The moment fast errors exceed <strong>50%</strong> of traffic, combined <code>All_p50</code> plunges straight into the fast-error bucket and looks healthier than baseline while users see error pages. By contrast, combined <code>All_p95</code> only plunges sharply once fast errors exceed <strong>~95%</strong> of traffic; at 60% errors (as Demo 1 shows below), <code>All_p95</code> does not drop to sub-millisecond values — it only shifts slightly downward (<code>68.9 ms</code> vs <code>OK_p95 = 73.4 ms</code>, landing around the 87.5th percentile of the <code>2xx</code> group).</p>

<p>Let us prove this illusion live in <code>chay/perf-1-4-use-red/01-red-layered-illusion.mjs</code> on a live Node.js HTTP server (<code>127.0.0.1:19722</code>) using an <strong>open-model Poisson load generator</strong>. The server has a 4-slot worker pool with <code>maxQueue = 6</code> and sheds excess traffic fast with <code>HTTP 503</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-1-4-use-red/01-red-layered-illusion.mjs (splitting RED duration by status class)</span>
const p = sendOne(500).then((r) =&gt; {
  allMs.push(r.ms);           <span class="tok-comment">// Combined bucket (dangerous if read alone!)</span>
  if (r.status === 200) {
    okCount++;
    okMs.push(r.ms);          <span class="tok-comment">// Separate 2xx Duration</span>
  } else {
    if (r.status === 503) err503++;
    else timeoutCount++;
    errMs.push(r.ms);         <span class="tok-comment">// Separate 5xx / timeout Duration</span>
  }
});</code></pre>

<p>Run Demo 1 on your machine:</p>
<pre><code class="language-bash">node chay/perf-1-4-use-red/01-red-layered-illusion.mjs</code></pre>

<p>Real output measured on the authoring machine (macOS arm64, Node v26.8.1, open Poisson arrivals, 1.8 seconds per scenario, single run — numbers on your machine will differ):</p>
<div class="out">Env: darwin arm64 | Node v26.8.1 | Live HTTP 127.0.0.1:19722
Model: Open Poisson arrivals | Pool = 4 slots, maxQueue = 6 | 1.8s/case (single run)

=== RED UNDER LOAD: COMBINED DURATION ILLUSION vs SPLIT 2xx / 5xx ===
Scenario                     | Rate/s | Err %  | All_p50 | OK_p50  | All_p95 | OK_p95  | OK_p99  | Err_p95
-----------------------------+--------+--------+---------+---------+---------+---------+---------+--------
1. Healthy (60 RPS, 24ms)    |   63.9 |   0.0% |  25.2ms |  25.2ms |  35.5ms |  35.5ms |  39.6ms |     -  
2. Overload BEFORE (420 RPS) |  421.1 |  60.4% |   0.3ms |  58.1ms |  68.9ms |  73.4ms |  77.3ms |   0.7ms
3. Fixed AFTER (420, 6ms)    |  432.8 |   0.0% |   6.3ms |   6.3ms |  10.6ms |  10.6ms |  12.6ms |     -  </div>

<p>Stare at Row 2 (<code>Overload BEFORE</code>) — every performance engineer must see this once with their own eyes:</p>
<ol>
<li><strong>The Combined Duration Illusion:</strong> Looking only at <code>All_p50</code>, latency appears to have <em>improved</em> <strong>84×</strong> — plummeting from <code>25.2 ms</code> down to <strong><code>0.3 ms</code></strong>! Even <code>All_p95</code> (<code>68.9 ms</code>) under-reports true user pain compared to <code>OK_p95</code> (<code>73.4 ms</code>). Why? Because <code>60.4%</code> of requests were rejected in <code>Err_p95 = 0.7 ms</code>, dragging the combined median straight into the fast-error bucket!</li>
<li><strong>The Truth When You Split RED Properly:</strong> The moment you separate <code>2xx</code> from <code>5xx</code>, the full failure leaps off the screen: <code>Err = 60.4%</code> and successful users are waiting <code>OK_p50 = 58.1 ms</code> (<strong>2.3×</strong> slower than healthy) and <code>OK_p99 = 77.3 ms</code> (nearly <strong>2×</strong> slower).</li>
<li><strong>Measure Before → Fix → Measure After (Row 3):</strong> Optimizing handler work time from <code>24 ms → 6 ms</code> raises the 4-slot pool ceiling from <code>~167 RPS</code> to <code>~667 RPS</code>. At the exact same <code>420 RPS</code> target (<code>432.8 RPS</code> measured), <code>Err %</code> drops from <strong><code>60.4% → 0.0%</code></strong>, <code>OK_p50</code> drops <strong>9.2×</strong> (<code>58.1 → 6.3 ms</code>), and <code>OK_p99</code> drops <strong>6.1×</strong> (<code>77.3 → 12.6 ms</code>) — and <code>All_p50</code> now matches <code>OK_p50</code> identically!</li>
</ol>

<div class="pitfall co-tieu-de"><p><strong>Trap — Watching a single combined latency chart during a stress test.</strong> In both k6 (<code>http_req_duration</code>) and Prometheus histograms, failing requests are included by default unless you filter by <code>expected_response:true</code> (in k6) or <code>status=~"2.."</code> (in PromQL). Always plot <strong>2xx Duration</strong> separately from <strong>4xx/5xx Duration</strong> so fast errors can never disguise an outage as a "speedup."</p></div>

<p>There is a second RED Duration rule every dashboard builder must follow when your API runs on multiple pods or instances: <strong>never sum or average pre-computed percentiles across instances.</strong></p>
<div class="pitfall co-tieu-de"><p><strong>Trap — Averaging <code>p95</code>/<code>p99</code> across pods (<code>avg(p99)</code>) instead of aggregating histogram buckets first.</strong> Percentiles are non-additive. Suppose Pod A reports <code>p99 = 10 ms</code> and Pod B reports <code>p99 = 500 ms</code>: taking <code>avg(p99)</code> gives <code>255 ms</code>, which is mathematically meaningless and matches no real user percentile (depending on each pod&#39;s traffic share and tail count, the true fleet <code>p99</code> could be near <code>500 ms</code> or near <code>10 ms</code>, never <code>255 ms</code>). In Prometheus, always sum the raw histogram buckets across all instances first and compute the quantile once: <code>histogram_quantile(0.99, sum by (le) (rate(http_request_duration_seconds_bucket{status=~"2.."}[1m])))</code>.</p></div>

<h3>3. Sweeping USE down the stack: 3 real saturation fingerprints under load (Demo 2 — Node.js + PostgreSQL 14 + Redis 8)</h3>
<p>Once RED tells you <em>something</em> is slow or failing, how do you pinpoint <strong>which layer</strong> caused it in under 60 seconds? You walk down your architecture stack checking <strong>Utilization (U)</strong>, <strong>Saturation (S)</strong>, and <strong>Errors (E)</strong> at every layer. Here is the 4-layer USE stack for LabFlow and <strong>cuongthai.com</strong>:</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Layer 1 · Node.js / App Runtime</span><span class="lz-v"><strong>U:</strong> Single-process CPU% (<code>process.cpuUsage()</code>) or JVM thread pool busy% · <strong>S:</strong> Event loop delay <code>p99</code> (<code>monitorEventLoopDelay</code>) or Tomcat pending queue · <strong>E:</strong> Unhandled rejections, HTTP 5xx, OOM crashes.</span></div>
<div class="lz-layer"><span class="lz-k">Layer 2 · Software Pools</span><span class="lz-v"><strong>U:</strong> Active DB connections / pool max (Prisma <code>connection_limit</code>, HikariCP <code>maximumPoolSize</code>) · <strong>S:</strong> Pool wait queue length &amp; acquire wait ms · <strong>E:</strong> Pool acquire timeout errors, 503 load shed.</span></div>
<div class="lz-layer"><span class="lz-k">Layer 3 · PostgreSQL</span><span class="lz-v"><strong>U:</strong> Active backends vs <code>max_connections</code>, query exec time in <code>pg_stat_statements</code> · <strong>S:</strong> <code>pg_stat_activity</code> wait events (<code>Lock</code>, <code>LWLock</code>, <code>IO</code>), heavy <code>seq_scan</code> on large tables, replication lag · <strong>E:</strong> Deadlocks, lock timeouts, disk-full WAL errors.</span></div>
<div class="lz-layer"><span class="lz-k">Layer 4 · Redis &amp; OS Host</span><span class="lz-v"><strong>U:</strong> Redis <code>used_memory / maxmemory</code>, per-core host CPU%, disk <code>%util</code>, NIC bandwidth · <strong>S:</strong> Redis <code>evicted_keys</code>, Linux run-queue (<code>vmstat r</code>), container cgroups <code>nr_throttled</code>, swap, disk <code>avgqu-sz</code> · <strong>E:</strong> Redis <code>OOM command not allowed</code>, Linux OOM killer (<code>exit 137</code>), NIC drops / resets.</span></div>
</div>

<p>Two software-layer Saturation terms you will read repeatedly below: <strong>event loop lag</strong> (<code>EL_Lag</code>) is the delay between when Node.js&#39;s single JavaScript thread was scheduled to run the next timer or callback and when it actually gets to run it (if heavy synchronous JS blocks the thread for 50 ms, waiting requests suffer 50 ms of lag); <strong>pool acquire wait</strong> (<code>AvgWait</code> / <code>pool_wait_ms</code>) is how long a request sits in the application&#39;s in-memory queue waiting for a busy database connection slot to become free before the SQL query can even start.</p>

<p>Memorize this <strong>Diagnostic Fingerprint Matrix</strong> — it maps what you see in RED + USE directly to the guilty layer:</p>
<table>
<thead><tr><th>RED symptom</th><th>USE-1 (Node.js)</th><th>USE-2 (Pool &amp; PostgreSQL)</th><th>USE-3 (Redis &amp; Host)</th><th>Guilty layer &amp; first fix</th></tr></thead>
<tbody>
<tr><td><code>OK_p99</code> spikes, <code>0%</code> err (or client timeouts)</td><td><strong><code>1CoreCPU ≈ 95–100%</code></strong>, <strong><code>EL_Lag_p99</code> spikes</strong></td><td>Low (<code>Pool &lt; 20%</code>)</td><td>Low</td><td><strong>Node.js Event Loop CPU</strong> — profile hot JS (will be covered in Lesson 6.2 when that lesson launches), move CPU work off-loop or scale workers.</td></tr>
<tr><td><code>OK_p99</code> spikes, <code>0%</code> err</td><td>Low (<code>1CoreCPU &lt; 25%</code>, <code>EL_Lag &lt; 5 ms</code>)</td><td><strong><code>Pool ≈ 90–100%</code></strong>, <strong><code>MaxQ</code> &amp; <code>AvgWait</code> high</strong>, <strong><code>PG_mean</code> high + <code>seq_scan</code></strong></td><td>Low</td><td><strong>PostgreSQL query bottleneck</strong> — check <code>pg_stat_statements</code> &amp; <code>EXPLAIN</code> (will be covered in Lesson 8.2 when that lesson launches), add missing index or fix N+1.</td></tr>
<tr><td><code>OK_p99</code> spikes or <code>503</code> shed</td><td>Low</td><td><strong><code>Pool ≈ 95–100%</code></strong>, <strong><code>AvgWait</code> high</strong>, but <code>PG_mean</code> stays tiny</td><td>Low</td><td><strong>Narrow software pool</strong> — pool ceiling is artificially smaller than DB capacity; tune pool size by measurement (will be covered in Lesson 8.4 when that lesson launches).</td></tr>
<tr><td><code>Err %</code> explodes (<code>HTTP 5xx</code>), <code>OK_p99</code> may stay tiny</td><td>Low CPU, high <code>HTTP 5xx</code> pass-through</td><td>Low</td><td><strong><code>Mem ≈ 100%</code></strong>, <code>Evicted = 0</code>, <strong><code>OOM_Err</code> spikes</strong></td><td><strong>Redis memory full (<code>noeviction</code> OOM)</strong> — raise <code>maxmemory</code>, add TTL, shrink payload, or switch to an eviction policy if data is pure cache.</td></tr>
<tr><td><code>0%</code> err (initially), but <code>OK_p99</code> rises from cache misses</td><td>Low CPU</td><td>PG load &amp; <code>Pool</code> utilization climb as misses fall through to DB</td><td><strong><code>Mem ≈ 95–100%</code></strong>, <code>OOM_Err = 0</code>, <strong><code>Evicted</code> spikes</strong> (LRU/LFU)</td><td><strong>Redis memory eviction saturation (LRU)</strong> — widen <code>maxmemory</code>, shrink cached values, or separate critical session keys from volatile cache.</td></tr>
</tbody>
</table>

<p>Now let us run <strong>all three real systems together</strong> on your machine in <code>chay/perf-1-4-use-red/02-use-red-layer-isolation.mjs</code>: a live Node.js HTTP server (<code>127.0.0.1:19723</code>) backed by a real <strong>PostgreSQL 14</strong> instance (<code>127.0.0.1:19724</code>, with <code>pg_stat_statements</code> enabled and <strong>160,000 LabFlow booking rows</strong>) and a real <strong>Redis 8</strong> instance (<code>127.0.0.1:19725</code>, capped at <code>--maxmemory 2mb</code>). <em>Note: this demo requires <code>cong-cu/pg-tam.mjs</code> and <code>cong-cu/redis-tam.mjs</code> built in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-3-cai-lab">Lesson 0.3</a>.</em></p>

<p>The script runs three distinct real incidents under open-model Poisson traffic — and fixes both PostgreSQL (adding a B-tree index) and Redis (switching from <code>noeviction</code> to <code>allkeys-lru</code>) to prove before-and-after recovery right in front of your eyes:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-1-4-use-red/02-use-red-layer-isolation.mjs (requires cong-cu/pg-tam.mjs &amp; redis-tam.mjs from Lesson 0.3)</span>
const pg = await batPgTam(19724, {
  conf: [&#39;shared_preload_libraries=pg_stat_statements&#39;, &#39;max_connections=40&#39;, &#39;shared_buffers=64MB&#39;],
});
const rd = await batRedisTam(19725, [&#39;--maxmemory&#39;, &#39;2mb&#39;, &#39;--maxmemory-policy&#39;, &#39;noeviction&#39;]);

<span class="tok-comment">// Collect real USE metrics from all 3 layers after each load case:</span>
<span class="tok-comment">// 1. Node.js: process.cpuUsage() + monitorEventLoopDelay p99</span>
<span class="tok-comment">// 2. PostgreSQL: pg_stat_statements (mean_exec_time) + pg_stat_user_tables (seq_scan, idx_scan) + 4-conn pool wait</span>
<span class="tok-comment">// 3. Redis: INFO memory (used_memory / maxmemory) + INFO stats (evicted_keys) + OOM error counter</span>

await runCase(&#39;CASE A: Node.js CPU Bottleneck&#39;, &#39;/api/cpu-digest&#39;, 280, 1500);
await runCase(&#39;CASE B-BEFORE: PG Seq Scan (no index)&#39;, &#39;/api/bookings&#39;, 360, 1500, true);
pg.psql(&#39;CREATE INDEX idx_lab_bookings_room ON lab_bookings(room_code); ANALYZE lab_bookings;&#39;);
await runCase(&#39;CASE B-AFTER: PG B-tree Index Added&#39;, &#39;/api/bookings&#39;, 360, 1500, true);
await runCase(&#39;CASE C-BEFORE: Redis 2MB noeviction&#39;, &#39;/api/cache-write&#39;, 90, 1500);
await redis.config(&#39;SET&#39;, &#39;maxmemory-policy&#39;, &#39;allkeys-lru&#39;);
await runCase(&#39;CASE C-AFTER: Redis 2MB allkeys-lru&#39;, &#39;/api/cache-write&#39;, 90, 1500);</code></pre>

<p>Run Demo 2 on your machine:</p>
<pre><code class="language-bash">node chay/perf-1-4-use-red/02-use-red-layer-isolation.mjs</code></pre>

<p>Real output measured on the authoring machine (macOS arm64, Node v26.8.1, PostgreSQL 14.19, Redis 8.2.2, persistent 4-connection PG pool, 1.5 seconds per case, single run — numbers on your machine will vary):</p>
<div class="out">Env: darwin arm64 | Node v26.8.1 | PG 14 (:19724) + Redis 8 (:19725) + HTTP (:19723)
Workload: Open Poisson arrivals, persistent 4-conn PG pool, 1.5s/case (single run)

[CASE A: Node.js CPU Bottleneck] (route /api/cpu-digest, target 280 RPS)
  RED  : Rate=318.1 req/s | Err=0.0% (0/489) | OK_p50=48.7ms | OK_p99=609.6ms
  USE-1 (Node.js)   : U 1CoreCPU=105.0% | S EL_Lag_p99=56.5ms | E HTTP5xx=0
  USE-2 (PG Pool/DB): U Pool=0.0% | S MaxQ=0, AvgWait=0.0ms, PG_mean=0.00ms (seq=0, idx=0) | E PoolErr=0
  USE-3 (Redis 2MB) : U Mem=41.8% (0.84/2.00MB) | S Evicted=0 | E OOM_Err=0

[CASE B-BEFORE: PG Seq Scan (no index)] (route /api/bookings, target 360 RPS)
  RED  : Rate=370.1 req/s | Err=0.0% (0/557) | OK_p50=15.4ms | OK_p99=44.1ms
  USE-1 (Node.js)   : U 1CoreCPU=12.2% | S EL_Lag_p99=2.1ms | E HTTP5xx=0
  USE-2 (PG Pool/DB): U Pool=89.9% | S MaxQ=16, AvgWait=8.6ms, PG_mean=9.42ms (seq=557, idx=0) | E PoolErr=0
  USE-3 (Redis 2MB) : U Mem=41.8% (0.84/2.00MB) | S Evicted=0 | E OOM_Err=0

[CASE B-AFTER: PG B-tree Index Added] (route /api/bookings, target 360 RPS)
  RED  : Rate=392.1 req/s | Err=0.0% (0/589) | OK_p50=0.5ms | OK_p99=0.9ms
  USE-1 (Node.js)   : U 1CoreCPU=6.9% | S EL_Lag_p99=1.9ms | E HTTP5xx=0
  USE-2 (PG Pool/DB): U Pool=3.6% | S MaxQ=1, AvgWait=0.0ms, PG_mean=0.22ms (seq=0, idx=589) | E PoolErr=0
  USE-3 (Redis 2MB) : U Mem=41.8% (0.84/2.00MB) | S Evicted=0 | E OOM_Err=0

[CASE C-BEFORE: Redis 2MB noeviction] (route /api/cache-write, target 90 RPS)
  RED  : Rate=103.8 req/s | Err=73.7% (115/156) | OK_p50=0.3ms | OK_p99=0.6ms
  USE-1 (Node.js)   : U 1CoreCPU=3.8% | S EL_Lag_p99=1.7ms | E HTTP5xx=115
  USE-2 (PG Pool/DB): U Pool=0.0% | S MaxQ=0, AvgWait=0.0ms, PG_mean=0.00ms (seq=0, idx=0) | E PoolErr=0
  USE-3 (Redis 2MB) : U Mem=99.7% (1.99/2.00MB) | S Evicted=0 | E OOM_Err=115

[CASE C-AFTER: Redis 2MB allkeys-lru] (route /api/cache-write, target 90 RPS)
  RED  : Rate=95.1 req/s | Err=0.0% (0/143) | OK_p50=0.5ms | OK_p99=3.7ms
  USE-1 (Node.js)   : U 1CoreCPU=4.3% | S EL_Lag_p99=1.9ms | E HTTP5xx=0
  USE-2 (PG Pool/DB): U Pool=0.0% | S MaxQ=0, AvgWait=0.0ms, PG_mean=0.00ms (seq=0, idx=0) | E PoolErr=0
  USE-3 (Redis 2MB) : U Mem=99.5% (1.99/2.00MB) | S Evicted=143 | E OOM_Err=0</div>

<p>Read every single fingerprint — notice how <strong>zero guesswork</strong> is needed when RED and USE sit side by side:</p>
<ol>
<li><strong>CASE A (Node.js CPU Bottleneck):</strong> RED screams <code>OK_p99 = 609.6 ms</code>. Note that measured <code>Rate = 318.1 req/s</code> appearing higher than the <code>280 RPS</code> target is simply sampling variance over a short <code>1.5 s</code> Poisson window (not evidence of spare capacity or absence of saturation). Looking down the USE rows: <code>USE-2 (PG)</code> and <code>USE-3 (Redis)</code> are completely quiet, while <code>USE-1 (Node.js)</code> flashes bright red — <strong><code>1CoreCPU = 105.0%</code></strong> and <strong><code>EL_Lag_p99 = 56.5 ms</code></strong>. Because <code>process.cpuUsage()</code> sums all threads in the Node.js process, a reading slightly above 100% of one core is a <em>plausible</em> sign of V8 GC or libuv helper threads running alongside the busy main thread (not a thread-level breakdown proven by this script — to verify which exact functions or threads burn CPU, capture a profile with <code>node --cpu-prof</code> or <code>perf_hooks</code> before concluding). Either way, you know in 5 seconds: do <em>not</em> touch PostgreSQL or Redis; profile Node.js CPU!</li>
<li><strong>CASE B-BEFORE → B-AFTER (PostgreSQL Missing Index):</strong> In <code>B-BEFORE</code>, RED shows <code>OK_p99 = 44.1 ms</code>, yet <code>USE-1 (Node.js)</code> is completely relaxed (<code>1CoreCPU = 12.2%</code>, <code>EL_Lag_p99 = 2.1 ms</code>). Immediately your eyes drop to <code>USE-2 (PG Pool/DB)</code>: <strong><code>Pool = 89.9%</code></strong>, <strong><code>MaxQ = 16</code></strong>, <strong><code>AvgWait = 8.6 ms</code></strong>, <strong><code>PG_mean = 9.42 ms</code></strong>, and <strong><code>seq = 557, idx = 0</code></strong> (every single one of the 557 queries scanned all 160,000 rows!). Adding one B-tree index in <code>B-AFTER</code> keeps the exact same <code>360 RPS</code> target yet slashes <code>PG_mean</code> <strong>42.8×</strong> (<code>9.42 → 0.22 ms</code>), flips scans to <strong><code>seq = 0, idx = 589</code></strong>, drops <code>Pool</code> utilization from <strong><code>89.9% → 3.6%</code></strong>, wipes <code>AvgWait</code> to <strong><code>0.0 ms</code></strong>, and collapses <code>OK_p99</code> <strong>49×</strong> (<code>44.1 → 0.9 ms</code>)!</li>
<li><strong>CASE C-BEFORE → C-AFTER (Redis Memory Saturation — Errors vs Eviction):</strong> In <code>C-BEFORE</code>, RED erupts with <strong><code>Err = 73.7% (115/156)</code></strong> while <code>OK_p99</code> looks tiny (<code>0.6 ms</code> — another example of fast-success/fast-fail hiding trouble if you ignore Errors!). <code>USE-1</code> shows <code>HTTP5xx = 115</code> with only <code>3.8%</code> CPU; <code>USE-3 (Redis)</code> hands you the smoking gun: <strong><code>Mem = 99.7%</code></strong> and <strong><code>OOM_Err = 115</code></strong> (an exact 1-to-1 match with the 115 HTTP 500s!). Switching Redis to <code>allkeys-lru</code> in <code>C-AFTER</code> drops RED errors from <strong><code>73.7% → 0.0%</code></strong> and <code>OOM_Err</code> to <strong><code>0</code></strong> — <strong>but look at USE Saturation:</strong> <code>Mem</code> is still <code>99.5%</code> and <strong><code>Evicted = 143</code></strong>! That single saturation counter warns you that Redis is silently evicting keys on every write (which in production causes a cache-miss storm back to PostgreSQL!). Without Saturation, you would think the incident was completely over.</li>
</ol>

<h3>4. The one-page lab scorecard: everything you need on one screen (Demo 3)</h3>
<p>When running load tests in your lab — or fighting a real incident at work — scrolling across 6 browser tabs and 40 Grafana panels wastes precious minutes and breaks your mental model. Google SRE and seasoned performance engineers condense every load test onto a <strong>single one-page scorecard</strong> organized into <strong>4 fixed rows</strong>:</p>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Row 1 · RED / Golden Signals (Service Face &amp; SLO Verdict)</div><div class="lz-nsub"><strong>Rate</strong> (RPS per endpoint) · <strong>Errors</strong> (split 4xx / 5xx / timeout %) · <strong>Duration</strong> (<code>2xx</code>-only <code>p50</code>/<code>p95</code>/<code>p99</code> with a horizontal SLO threshold line). Answers: <em>Did we pass or fail?</em></div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Row 2 · USE Application &amp; Software Pools</div><div class="lz-nsub"><strong>Node.js:</strong> per-process CPU%, <code>monitorEventLoopDelay</code> p99, heap/RSS · <strong>Spring Boot:</strong> Tomcat active threads / max, JVM GC pause · <strong>Pools:</strong> active connections / max, wait queue depth, acquire wait ms, pool errors.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Row 3 · USE Data Stores (PostgreSQL &amp; Redis)</div><div class="lz-nsub"><strong>PostgreSQL:</strong> active backends / <code>max_connections</code>, top <code>pg_stat_statements</code> mean/total time, <code>pg_stat_activity</code> wait events, <code>seq_scan</code> vs <code>idx_scan</code>, deadlocks · <strong>Redis:</strong> <code>used_memory / maxmemory</code>, <code>evicted_keys</code>, hit ratio, OOM errors.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Row 4 · USE Host / Container + Load-Generator Self-Check</div><div class="lz-nsub"><strong>Host/Container:</strong> per-core CPU%, container <code>nr_throttled</code>, RAM/swap, disk <code>avgqu-sz</code>, NIC drops · <strong>Load-Gen Self-Check:</strong> load machine CPU%, open sockets, k6 <code>dropped_iterations</code> — proves the test harness itself was not the bottleneck!</div></div></div>
</div>

<p>You do not even need Prometheus or Grafana running to apply this one-page scorecard on your laptop today. In <code>chay/perf-1-4-use-red/03-one-page-scorecard.mjs</code>, we drive a real LabFlow endpoint (<code>127.0.0.1:19726</code>) using <strong>ApacheBench (<code>ab -k -n 500 -c 24</code>)</strong> while collecting live Node.js and software-pool USE signals, printing a paste-ready <strong>One-Page Lab Scorecard</strong> for both BEFORE (<code>Pool = 4</code>) and AFTER (<code>Pool = 36</code>). <em>(Important workload-model distinction from <a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-2-thong-luong">Lesson 1.2</a>: <strong>Demo 1 and Demo 2 used an open model (Poisson arrivals)</strong>, whereas <strong>Demo 3 uses a closed model (<code>ab -c 24</code>)</strong> where each of the 24 connections waits for a reply before sending the next request. In a closed model, <code>Rate</code> in Row 1 is <strong>achieved throughput</strong> — not an independent arrival rate — <code>p95</code> only describes the latency of requests that were actually sent, and <code>FAIL / PASS</code> serves strictly as before-vs-after comparative evidence rather than an open-model production SLO proof; we dissect this coordinated-omission trap in Lesson 1.5 when that lesson launches.)</em></p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-1-4-use-red/03-one-page-scorecard.mjs (driving ab + printing the 4-row scorecard)</span>
const { stdout } = await execFileAsync(&#39;/usr/sbin/ab&#39;, [
  &#39;-k&#39;, &#39;-n&#39;, String(nReqs), &#39;-c&#39;, String(concurrency),
  &#39;http://127.0.0.1:19726/api/rooms/list&#39;,
]);
const passSlo = ab.p95 &lt;= SLO_OK_P95_MS &amp;&amp; errPct &lt; SLO_ERR_PCT;
const bottleneck =
  poolUtilPct &gt; 85 &amp;&amp; avgWaitMs &gt; 15
    ? &#39;Software Pool (poolLimit narrow)&#39;
    : nodeCorePct &gt; 80
      ? &#39;Node.js Event Loop CPU&#39;
      : &#39;None (Healthy headroom)&#39;;</code></pre>

<p>Run Demo 3 on your machine:</p>
<pre><code class="language-bash">node chay/perf-1-4-use-red/03-one-page-scorecard.mjs</code></pre>

<p>Real output measured on the authoring machine (macOS arm64, Node v26.8.1, ApacheBench 2.3, closed model <code>-c 24</code>, single run — numbers on your machine will differ):</p>
<div class="out">Env: darwin arm64 | Node v26.8.1 | ab 2.3 -&gt; 127.0.0.1:19726 (single run)

+========================================================================+
| ONE-PAGE LAB SCORECARD: BEFORE (Pool = 4, Concurrency = 24)            |
+========================================================================+
| Tool: ab -k -n 500 -c 24 (closed) | Pool=4 | SLO: p95&lt;=60ms, Err&lt;1%    |
+------------------------------------------------------------------------+
| [ROW 1: RED / GOLDEN SIGNALS - Service Face]                           |
|   Rate:  260.1 RPS | Errors:  0.00% (0/500) | p50=91ms p95=93ms p99=95ms |
| [ROW 2: USE - Node.js Runtime &amp; Software Pool]                         |
|   Node: U 1CoreCPU=  6.3% | S EL_Lag_p99=  1.9ms | E 5xx=0             |
|   Pool: U Active= 98.5%   | S MaxQ=20, AvgWait= 73.7ms | E Shed=0      |
| [ROW 3: USE - Process Memory Footprint]                                |
|   RAM : RSS= 59.0 MB | HeapUsed=  9.9 MB | OOM/GC_Err=0                |
| [ROW 4: VERDICT &amp; SATURATED LAYER]                                     |
|   Status: FAIL (SLO breached) | Layer: Software Pool (poolLimit narrow) |
+========================================================================+

+========================================================================+
| ONE-PAGE LAB SCORECARD: AFTER  (Pool = 36, Concurrency = 24)           |
+========================================================================+
| Tool: ab -k -n 500 -c 24 (closed) | Pool=36 | SLO: p95&lt;=60ms, Err&lt;1%   |
+------------------------------------------------------------------------+
| [ROW 1: RED / GOLDEN SIGNALS - Service Face]                           |
|   Rate: 1342.5 RPS | Errors:  0.00% (0/500) | p50=17ms p95=18ms p99=19ms |
| [ROW 2: USE - Node.js Runtime &amp; Software Pool]                         |
|   Node: U 1CoreCPU= 15.8% | S EL_Lag_p99=  2.1ms | E 5xx=0             |
|   Pool: U Active= 56.0%   | S MaxQ= 0, AvgWait=  0.0ms | E Shed=0      |
| [ROW 3: USE - Process Memory Footprint]                                |
|   RAM : RSS= 68.7 MB | HeapUsed= 12.5 MB | OOM/GC_Err=0                |
| [ROW 4: VERDICT &amp; SATURATED LAYER]                                     |
|   Status: PASS (within SLO)   | Layer: None (Healthy headroom)         |
+========================================================================+</div>

<p>Look how effortlessly the one-page scorecard settles the diagnosis:</p>
<ul>
<li><strong>BEFORE (<code>Pool = 4</code>):</strong> Row 1 flags <strong>FAIL</strong> (<code>p95 = 93 ms &gt; 60 ms</code> SLO) even with <code>0.00%</code> errors. Row 2 immediately clears Node.js CPU (<code>6.3%</code>, <code>EL_Lag = 1.9 ms</code>) and catches the guilty pool red-handed: <strong><code>Pool Active = 98.5%</code></strong> (time-weighted average), <strong><code>MaxQ = 20</code></strong>, <strong><code>AvgWait = 73.7 ms</code></strong> (out of <code>91 ms</code> total — 81% of response time was pure pool waiting!). Notice <strong>Little&#39;s Law (<code>L = λ × W</code>)</strong> in action right here: <code>24 ≈ 260.1 req/s × 0.091 s ≈ 23.7</code> — 4 requests occupy the pool slots while ~20 sit in the Saturation queue, proving that <em>Saturation</em> (not high Utilization alone) is what pushed latency past the Lesson 1.3 knee of the curve.</li>
<li><strong>AFTER (<code>Pool = 36</code>):</strong> Widening the pool removes the artificial bottleneck: because <code>ab -c 24</code> is a closed model, completing each request faster causes achieved throughput (<code>Rate</code>) to rise <strong>5.2×</strong> (<code>260.1 → 1,342.5 RPS</code>) while <code>p95</code> drops <strong>5.2×</strong> (<code>93 → 18 ms</code>, flipping the before/after comparison from <code>FAIL</code> to <code>PASS</code>). Here <strong><code>Pool Active = 56.0%</code></strong> is the <strong>time-weighted average</strong> of busy slots across the run window (with <code>-c 24</code> feeding a 36-slot pool, the instantaneous ceiling is <code>24 / 36 = 66.7%</code>; averaging across ramp-up and drain of 500 requests yields <code>56.0%</code>, with <code>MaxQ = 0</code> and <code>AvgWait = 0.0 ms</code>), while Node.js CPU rises gently from <code>6.3% → 15.8%</code> because it is doing 5× more useful work! <em>(Careful: in Demo 3 the handler simulates I/O delay with <code>setTimeout</code>; on a real PostgreSQL database, widening a pool blindly past CPU core count can hurt throughput — we will measure real PostgreSQL pool sizing in Lesson 8.4 when that lesson launches.)</em></li>
</ul>

<p>When you stream k6 + server telemetry into <strong>Prometheus &amp; Grafana</strong> on your Docker lab (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-3-cai-lab">Lesson 0.3</a>, and Lesson 4.4 when that lesson launches), those exact 4 rows translate into a clean set of PromQL queries — keeping <code>2xx</code> latency strictly separated from <code>5xx</code> and adding a load-generator self-check <em>(this PromQL reference is not executed in the article because Prometheus/Grafana are not installed in the authoring sandbox; the exact same 4-row scorecard ran live in Demo 3 above)</em>:</p>

<pre><code class="language-text"># One-Page Load-Test Dashboard (Grafana + Prometheus + k6) — not executed here (requires Prometheus/k6 stack)

# ROW 1: RED / Four Golden Signals (k6 experimental-prometheus-rw + app HTTP metrics)
#   Rate (RPS):        sum by (route) (rate(http_requests_total[1m]))
#   Error Rate (%):    100 * sum(rate(http_requests_total{status=~"5.."}[1m])) / sum(rate(http_requests_total[1m]))
#   2xx Duration p95:  histogram_quantile(0.95, sum by (le, route) (rate(http_request_duration_seconds_bucket{status=~"2.."}[1m])))
#   5xx Duration p95:  histogram_quantile(0.95, sum by (le, route) (rate(http_request_duration_seconds_bucket{status=~"5.."}[1m])))

# ROW 2: USE Application &amp; Pools
#   Node 1-Core CPU%:  100 * rate(process_cpu_seconds_total{job="labflow-api"}[1m])
#   Event Loop p99:    nodejs_eventloop_lag_p99_seconds{job="labflow-api"}
#   Pool Utilization:  db_pool_connections{state="in_use"} / db_pool_max_connections   # illustrative custom app metric (Spring Boot: hikaricp_connections_active / hikaricp_connections_max)
#   Pool Saturation:   db_pool_waiting_requests                                         # illustrative custom app metric (Spring Boot: hikaricp_connections_pending)

# ROW 3: USE Data Stores (postgres_exporter + redis_exporter)
#   PG Active Ratio:   pg_stat_activity_count{state="active"} / pg_settings_max_connections
#   PG Waiting Locks:  (requires custom queries.yaml on pg_stat_activity WHERE wait_event_type='Lock'; default pg_stat_activity_count only exposes datname &amp; state)
#   Redis Mem Util%:   100 * redis_memory_used_bytes / redis_memory_max_bytes
#   Redis Saturation:  rate(redis_evicted_keys_total[1m])

# ROW 4: USE Host / Container + Load-Generator Self-Check
#   Container Thrott:  rate(container_cpu_cfs_throttled_periods_total{name="labflow-api"}[1m])
#   k6 Dropped Iters:  rate(k6_dropped_iterations_total[1m])  # &gt; 0 means load generator ran out of VUs!</code></pre>

<h3>5. "What if…?" scenarios, real outages and the attacker&#39;s angle</h3>
<p>Test your diagnostic reflexes against three tricky real-world questions, documented production incidents, and security blind spots:</p>
<ul>
<li><strong>What if during a load test, backend RED shows <code>Rate</code> cut in half, <code>Errors = 0%</code>, and <code>Duration</code> super fast — is the system healthy?</strong> Not necessarily! If an upstream proxy (Cloudflare or nginx) is rate-limiting or timing out requests before they reach your app — or if your load generator ran out of VUs — your backend dashboard will look falsely green! On <strong>cuongthai.com</strong>, Cloudflare cuts off any origin request exceeding <strong>~100–125 seconds</strong> with <code>HTTP 524</code>: the user already received a 524 timeout at the edge while the backend has not even logged a 5xx response yet. Always compare <strong>client-side/edge RED</strong> against <strong>origin RED</strong>.</li>
<li><strong>What if you track Utilization (U) but forget Saturation (S) on Redis or VPS disk?</strong> You already saw it in Demo 2 <code>CASE C-AFTER</code>: Redis sat at <code>99.5%</code> memory with <code>0%</code> errors, yet <code>Evicted = 143</code> proved keys were constantly being thrown away. And on <strong>cuongthai.com</strong> (18/08/2026), a deploy failed mid-way with <code>no space left on device</code> when VPS disk space dropped to <code>1.8 GB</code> during a Next.js build.</li>
<li><strong>What if you set CI load-test fail thresholds on absolute error count (<code>Errors &gt; 20</code>) instead of Error Rate (<code>Errors / Rate &gt; 1%</code>)?</strong> On a 500-request smoke test, 20 errors is a terrible <code>4%</code> failure; on a 100,000-request stress run, 20 transient errors is <code>0.02%</code>. Always express error thresholds as a <strong>ratio of Rate</strong> (<code>http_req_failed rate &lt; 0.01</code>).</li>
</ul>

<p><strong>Real documented outages seen through the RED + USE lens:</strong></p>
<ul>
<li><strong>GitLab.com (31/01/2017):</strong> Heavy spam load drove severe <strong>database replication lag</strong> — a textbook database <strong>Saturation</strong> signal in USE. While trying to recover the lagging replica, an engineer accidentally wiped the primary database directory; backup mechanisms were failing without anyone knowing (a blind spot in resource <strong>Errors</strong> — pg_dump version mismatch and blocked alert emails), forcing recovery from a 6-hour-old staging LVM snapshot and losing roughly 6 hours of data (you will study this full incident in Incident Response 12.1 when that lesson launches).</li>
<li><strong>AWS us-east-1 (07/12/2021):</strong> An automated capacity scaling activity triggered unexpected behavior from a large number of internal clients, causing <strong>network device congestion (network saturation)</strong> between two networks. Lesson: <strong>network interfaces and switches are USE resources too</strong> — never stop your USE checklist at CPU and RAM.</li>
<li><strong>cuongthai.com (18/08/2026):</strong> Building the backend image with the wrong Dockerfile (Alpine/musl base paired with a glibc Prisma engine) passed build and image swap, then threw the container into an infinite restart loop, leaving the API returning <strong><code>502</code> for ~7 minutes</strong>. On a RED + USE scorecard, <code>RED Errors (502 at nginx)</code> paired immediately with <code>USE Container Errors (restart loop / non-zero exit)</code> points straight at the container runtime in seconds rather than wasting time debugging PostgreSQL or Redis.</li>
</ul>

<p><strong>The attacker&#39;s angle — Exploiting the blind spots between RED and USE:</strong></p>
<ul>
<li><strong>Attack 1 — Resource exhaustion under a "calm" CPU graph:</strong> An attacker opens slow connections (Slowloris-style) or floods cache-write endpoints with unique keys to exhaust your <strong>connection pool</strong>, <strong>file descriptors</strong>, or <strong>Redis <code>maxmemory</code></strong> while host CPU stays under 10% (you will study resource-exhaustion attacks in depth in DDoS Protection 1.1 when that lesson launches). If your dashboard only watches CPU Utilization, you are blind until the site dies.</li>
<li><strong>Attack 2 — Hiding real failures behind fast 4xx/5xx noise:</strong> Attackers scanning random paths generate thousands of fast <code>404</code> or <code>429</code> responses per second. If your RED panel lumps <code>4xx</code> and <code>5xx</code> into one "Errors" line — or merges them into one combined <code>Duration</code> chart — the fast 4xx flood masks a real <code>500</code> bug or hides rising <code>2xx</code> tail latency!</li>
</ul>
<p><strong>Defenses:</strong> Always split RED by status class (<code>2xx</code> vs <code>4xx</code> vs <code>5xx</code>), monitor <strong>Saturation</strong> on every bounded resource (pools, file descriptors, Redis evictions, disk space, container CPU throttling), enforce strict per-IP/per-user rate limits and short timeouts, keep internal metrics endpoints off the public Internet (as covered in <a href="/courses/observability-monitoring/learn?lessonSlug=obs-4-5-thu-thap-cai-gi">Observability 4.5</a>), and follow the legal boundaries from <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-2-an-toan">Lesson 0.2</a> — only load test <code>127.0.0.1</code> or systems you own or have written permission to test.</p>

<h3>How companies do this in practice</h3>
<p>In real engineering teams (backend, SRE, and QA performance teams), USE, RED, and the Four Golden Signals are not wall posters — they are the shared operating contract during every load test:</p>
<ol>
<li><strong>One approved plan &amp; one shared Grafana scorecard before pressing Start:</strong> Before any staging load test, the engineer gets a short test plan approved (target RPS, duration, abort thresholds taken straight from SLOs, staging team notified in advance) and shares a <strong>single one-page dashboard URL</strong> (Row 1 RED, Rows 2–4 USE + load-gen self-check) with Grafana annotations marking exact test start/end times.</li>
<li><strong>Row 1 decides Pass/Fail; Rows 2–4 assign the ticket:</strong> Tech leads and product owners read Row 1 (RED vs SLO) to decide if a release is safe to ship. Backend engineers and DBAs read Rows 2–4 (USE) to assign the exact bottleneck — ending endless Slack debates like "must be the database" vs "must be Node."</li>
<li><strong>Before/After scorecard in every performance PR + CI smoke guard:</strong> Every optimization PR attaches a compact before/after RED + USE table (just like Demo 2 and Demo 3) proving both user latency improved <em>and</em> the saturated resource recovered headroom. Lightweight smoke performance runs in CI catch regressions on every release before they reach peak traffic.</li>
</ol>

<h3>What interviewers will ask</h3>
<ol>
<li><strong>[Intern / Fresher] "What is the difference between USE, RED, and Google SRE&#39;s Four Golden Signals? When do you use each?"</strong><br>
<em>Model answer:</em> <strong>RED</strong> (Rate, Errors, Duration — Tom Wilkie) measures <em>services</em> from the caller&#39;s perspective — it tells you the symptom and whether SLOs are met. <strong>USE</strong> (Utilization, Saturation, Errors — Brendan Gregg) measures <em>resources</em> (CPU, RAM, disk, network, DB pools, Redis) — it isolates which resource is bottlenecked. Google SRE&#39;s <strong>Four Golden Signals</strong> (Latency, Traffic, Errors, Saturation) bridge both worlds by pairing RED&#39;s three user-facing signals with USE&#39;s most predictive early-warning signal, Saturation.<br>
<em>Follow-up ("why?"):</em> "Why does USE separate Utilization from Saturation?" → A resource at 95% utilization with zero queue is running efficiently, while a resource with a growing wait queue (Saturation) is already degrading tail latency — and software pools or single-core loops can saturate while host CPU utilization still looks low.<br>
<em>Common mistake:</em> Treating RED and USE as competing alternatives ("pick one") instead of complementary halves (RED = symptom, USE = root cause).</li>

<li><strong>[Fresher → 1–2 years] "During a load test on our Express + PostgreSQL + Redis API, <code>OK_p99</code> jumps from <code>15 ms</code> to <code>600 ms</code>, errors are <code>0%</code>, Node.js single-core CPU is <code>14%</code>, and Event Loop Lag is <code>2 ms</code>. Using USE + RED, what do you inspect next in order?"</strong><br>
<em>Model answer:</em> Since RED confirms slowness on 2xx requests while USE-1 clears Node.js CPU and event loop lag, the request is waiting on I/O downstream. Next I sweep USE-2 and USE-3 in order: (1) <strong>DB Connection Pool</strong> utilization and acquire wait queue (<code>pool_wait_ms</code>); (2) <strong>PostgreSQL</strong> top queries in <code>pg_stat_statements</code>, <code>seq_scan</code> vs <code>idx_scan</code>, and <code>pg_stat_activity</code> wait events (<code>Lock</code>/<code>IO</code>); (3) <strong>Redis</strong> memory/evictions/latency and any external HTTP dependencies; (4) host/container network or disk <code>iowait</code>.<br>
<em>Follow-up ("why?"):</em> "What if pool utilization is 99% and pool wait is 500 ms, yet PostgreSQL <code>mean_exec_time</code> is only 2 ms?" → Then the bottleneck is an artificially narrow software pool (or connections held open across slow non-DB work like an external HTTP call), not slow SQL — just like our Demo 3 BEFORE case.<br>
<em>Common mistake:</em> Immediately guessing "add a Redis cache" or "scale Node.js containers" without checking pool wait or <code>pg_stat_statements</code> first.</li>

<li><strong>[1–2 years] "Halfway through a stress test, a teammate celebrates because <code>p50</code> (median) latency dropped from <code>25 ms</code> to <code>0.3 ms</code> — right as <code>HTTP 503</code> errors jumped to <code>60%</code>. What happened?"</strong><br>
<em>Model answer:</em> That is the <strong>fail-fast combined duration illusion</strong>. The dashboard is merging <code>2xx</code> and <code>5xx</code> latencies into one bucket. Because <code>503</code> rejections finish in under 1 ms (whereas real <code>200 OK</code> work takes tens of milliseconds), once fast errors exceed 50% of traffic they drag the combined <code>p50</code> straight into the fast-error bucket (<code>0.3 ms</code>), making a severe outage look like a speedup. By comparison, the combined <code>mean</code> does <em>not</em> collapse to <code>0.3 ms</code> — with <code>60%</code> fast errors around <code>0.5 ms</code> and <code>40%</code> slow <code>200 OK</code> responses around <code>58 ms</code>, it only dips modestly (<code>0.4 × 58 + 0.6 × 0.5 ≈ 23 ms</code> vs <code>~25 ms</code> healthy despite a massive <code>60%</code> error rate), so the mean also masks the outage instead of reflecting true user experience. Meanwhile, combined <code>p95</code> does <em>not</em> collapse to sub-millisecond values at 60% errors (it lands around the 87.5th percentile of the <code>2xx</code> group, only shifting slightly downward as in Demo 1) and only plunges sharply once fast errors exceed ~95% of traffic. The fix is to always split RED Duration by status class (<code>2xx</code> separate from <code>4xx</code>/<code>5xx</code>).<br>
<em>Follow-up ("why?"):</em> "Does splitting <code>4xx</code> from <code>5xx</code> also matter?" → Yes — <code>4xx</code> is usually client error or intentional rate limiting (<code>429</code>), while <code>5xx</code> is server failure; merging them lets a bot scraping <code>404</code>s trigger fake server outage alerts or hide real <code>500</code>s.<br>
<em>Common mistake:</em> Assuming percentiles are immune to fast-error distortion, or confusing how each metric reacts: combined <code>mean</code> is skewed downward (masking the outage without collapsing to <code>0.3 ms</code>), <code>p50</code> collapses once fast errors exceed <code>50%</code>, and <code>p95</code> collapses late (<code>&gt;~95%</code>) though it is already pulled downward before then.</li>

<li><strong>[3+ years] "Design a one-page load-test dashboard for an e-commerce checkout stack (nginx → Node.js/Spring Boot → PostgreSQL + Redis) before a flash sale. How do you ensure the dashboard cannot fool you?"</strong><br>
<em>Model answer:</em> I lay out 4 rows on one screen: (1) <strong>RED + SLO</strong> per critical endpoint (checkout, cart, search) with <code>2xx</code> Duration strictly split from <code>4xx</code>/<code>5xx</code> and edge/client RED compared against origin RED; (2) <strong>USE App &amp; Pools</strong> (per-core CPU, event loop lag or Tomcat threads/GC, DB pool util + wait queue); (3) <strong>USE Data Stores</strong> (PG active connections, lock waits, <code>pg_stat_statements</code> top total time, replication lag; Redis memory %, <code>evicted_keys</code>, hit ratio); (4) <strong>USE Host/Container + Load-Generator Self-Check</strong> (container <code>nr_throttled</code>, disk/NIC saturation, plus load-gen CPU and k6 <code>dropped_iterations</code>) with Grafana test start/end annotations.<br>
<em>Follow-up ("why?"):</em> "Why put Load-Generator Self-Check on the exact same page?" → Because if the load generator saturates (CPU 100% or insufficient VUs), RED <code>Rate</code> flattens and latency looks artificially fine — putting load-gen health right on Row 4 prevents you from certifying a broken test run.<br>
<em>Common mistake:</em> Building a 40-panel dashboard full of vanity averages and host-only CPU% while forgetting pool queues, Redis evictions, container throttling, and load-generator health.</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
<li>Run <code>node chay/perf-1-4-use-red/01-red-layered-illusion.mjs</code>. Record <code>Err %</code>, <code>All_p50</code>, <code>OK_p50</code>, <code>All_p95</code>, and <code>OK_p95</code> in Row 2 (<code>Overload BEFORE</code>), then sweep Row 2&#39;s target rate across 4 load levels — <code>200</code>, <code>300</code>, <code>420</code>, and <code>600</code> RPS — to observe the exact error threshold (<code>&gt;50%</code>) where <code>All_p50</code> suddenly collapses while <code>All_p95</code> only shifts slightly downward (restore <code>420</code> afterward).</li>
<li>Run <code>node chay/perf-1-4-use-red/02-use-red-layer-isolation.mjs</code> (requires PostgreSQL, Redis, and <code>cong-cu/pg-tam.mjs</code> + <code>cong-cu/redis-tam.mjs</code> from <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-3-cai-lab">Lesson 0.3</a>). For each of the three incidents (<code>CASE A</code>, <code>CASE B-BEFORE</code>, <code>CASE C-BEFORE</code>), write down the single USE metric that jumped first, then verify the before/after improvement in <code>B-AFTER</code> (index) and the remaining saturation signal (<code>Evicted</code>) in <code>C-AFTER</code> (LRU).</li>
<li>Run <code>node chay/perf-1-4-use-red/03-one-page-scorecard.mjs</code>. Note how Row 2 separates Node.js CPU from Software Pool saturation, then experiment by changing the <code>AFTER</code> pool size from <code>36</code> to <code>12</code> and re-running to see how Row 1 (<code>p95</code>) and Row 2 (<code>Pool Active</code>, <code>AvgWait</code>) respond (restore <code>36</code> afterward).</li>
<li>Open your <code>perf-log.md</code> notebook from <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-4-lab">Project Milestone 0</a> and add a <strong>One-Page Lab Scorecard Template</strong> (4 rows: RED + SLO, USE App/Pool, USE DB/Redis, USE Host + Load-Gen Self-Check) customized to your chosen capstone API so you can fill it in after every Chapter 1–14 test run.</li>
</ol>
<p><strong>Done when:</strong> You have real terminal outputs on your machine from all three scripts showing the combined-duration illusion (Demo 1), exact layer isolation + before/after fixes across Node.js, PostgreSQL 14, and Redis 8 (Demo 2), the 4-row scorecard flipping from FAIL to PASS (Demo 3), and your 4-row scorecard template saved in <code>perf-log.md</code>.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">RED Method (Rate, Errors, Duration)</span><span class="v">Tom Wilkie&#39;s service-level monitoring framework measuring request rate, error rate, and latency distribution from the caller&#39;s perspective.</span></div>
<div class="kv"><span class="k">USE Method (Utilization, Saturation, Errors)</span><span class="v">Brendan Gregg&#39;s resource-level diagnostic checklist checking busy %, queued/waiting work, and resource faults for every hardware and software resource.</span></div>
<div class="kv"><span class="k">Four Golden Signals</span><span class="v">Google SRE&#39;s four core signals (Latency, Traffic, Errors, Saturation) combining RED&#39;s service view with USE&#39;s early-warning saturation signal.</span></div>
<div class="kv"><span class="k">Fail-fast latency illusion</span><span class="v">Distortion caused by mixing fast error responses (e.g., 1 ms HTTP 503/500) with slower 2xx responses in one latency percentile chart.</span></div>
<div class="kv"><span class="k">Layer isolation</span><span class="v">Using RED to spot a symptom and scanning USE down the stack (App → Pool → DB → Cache → Host) to pinpoint the exact saturated layer without guessing.</span></div>
<div class="kv"><span class="k">Eviction (Redis Saturation)</span><span class="v">When Redis hits <code>maxmemory</code> under an LRU/LFU policy and actively drops cached keys — <code>Errors = 0</code>, yet <code>evicted_keys</code> warns of memory saturation.</span></div>
<div class="kv"><span class="k">One-page scorecard</span><span class="v">A single-screen 4-row load-test view pairing RED/SLO verdict with per-layer USE metrics and a load-generator self-check.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li><strong>RED</strong> (Tom Wilkie: Rate, Errors, Duration) tells you <em>what</em> the user feels and whether the load test passed your SLO; <strong>USE</strong> (Brendan Gregg: Utilization, Saturation, Errors) tells you <em>which resource layer</em> is bottlenecked; Google SRE&#39;s <strong>Four Golden Signals</strong> unite both into one operating language.</li>
<li>Always split RED <strong>Duration</strong> by status class (<code>2xx</code> separate from <code>4xx</code>/<code>5xx</code>) and never average percentiles across instances (sum histogram buckets via <code>sum by (le)</code> before <code>histogram_quantile</code>): in Demo 1, <code>60.4%</code> fast <code>503</code> rejections dragged combined <code>All_p50</code> down to a deceptive <code>0.3 ms</code> while real <code>OK_p50</code> had more than doubled to <code>58.1 ms</code>.</li>
<li>Never guess a bottleneck from RED alone — sweep USE down the stack: Demo 2 isolated three real failures cleanly on live Node.js + PostgreSQL 14 + Redis 8 (Node <code>1CoreCPU = 105.0%</code> &amp; <code>EL_Lag_p99 = 56.5 ms</code>; PG <code>Pool = 89.9%</code> &amp; <code>557</code> Seq Scans fixed <code>49×</code> on <code>OK_p99</code> by one B-tree index; Redis <code>Mem = 99.7%</code> &amp; <code>115</code> OOM errors).</li>
<li>Zero errors does not always mean zero saturation: switching Redis from <code>noeviction</code> to <code>allkeys-lru</code> in Demo 2 dropped errors from <code>73.7% → 0.0%</code>, yet USE Saturation (<code>Evicted = 143</code>) still caught memory pressure immediately.</li>
<li>Put every load test onto a <strong>4-row one-page scorecard</strong> (Row 1 RED/SLO · Row 2 USE App &amp; Pools · Row 3 USE DB &amp; Redis · Row 4 USE Host + Load-Generator Self-Check) so every engineer reads the same before/after evidence (Demo 3 closed-model comparison: <code>FAIL → PASS</code>, <code>p95: 93 → 18 ms</code>, matching Little&#39;s Law <code>24 ≈ 260.1 × 0.091</code>).</li>
<li>Up next in Lesson 1.5 (when that lesson launches): why Row 4&#39;s load-generator self-check matters so much — <strong>coordinated omission</strong> and the hidden ways benchmarks lie.</li>
</ul>

<a class="link-card" href="https://www.brendangregg.com/usemethod.html" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Brendan Gregg — The USE Method</span><span class="lc-sub">The original methodology and resource checklists for diagnosing Utilization, Saturation, and Errors across CPU, memory, disk, network, and software resources.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/monitoring-distributed-systems/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book — Monitoring Distributed Systems</span><span class="lc-sub">The canonical chapter defining the Four Golden Signals (Latency, Traffic, Errors, Saturation) and why successful vs failed request latencies must be tracked separately.</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/pgstatstatements.html" target="_blank" rel="noopener">
  <span class="lc-ico">🐘</span>
  <span class="lc-body"><span class="lc-title">PostgreSQL Official Docs — pg_stat_statements</span><span class="lc-sub">Reference for tracking SQL execution time, call counts, and mean/total query duration under load — the backbone of Row 3 in your USE database scorecard.</span></span>
</a>
<a class="link-card" href="https://redis.io/docs/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">🧱</span>
  <span class="lc-body"><span class="lc-title">Redis Official Documentation</span><span class="lc-sub">Official reference for memory management, maxmemory eviction policies (noeviction vs allkeys-lru), and INFO memory/stats metrics used in USE monitoring.</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">🔥</span>
  <span class="lc-body"><span class="lc-title">GitLab.com Postmortem — January 31, 2017</span><span class="lc-sub">Official incident report illustrating how database replication lag (Saturation) combined with unnoticed backup failures escalated into a 6-hour data-loss outage.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 1 · Bài 1.4 · Đo cho đúng</span>
<h2>USE, RED và bốn tín hiệu vàng: đọc bảng số liệu load test để khoanh đúng tầng đang nghẽn trong 60 giây</h2>
<p class="lead">Ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-3-bao-hoa">Bài 1.3</a>, bạn đã chứng kiến hàng đợi và <code>p99</code> nổ tung khi CPU toàn máy vẫn dưới 10%. Giờ hãy đặt mình vào tình huống quen thuộc: bạn vừa chạy load test cho API LabFlow (nginx → Node.js/Express → Connection Pool → PostgreSQL + Redis) và thấy <code>p99</code> vọt từ <code>15 ms</code> lên <code>600 ms</code> hoặc lỗi <code>5xx</code> bùng phát. Nếu mở 200 biểu đồ rời rạc, bạn sẽ ngợp trong nhiễu số liệu. Bài này dạy bạn dùng ba bộ khung kinh điển — <strong>RED</strong> (Tom Wilkie), <strong>USE</strong> (Brendan Gregg) và <strong>Bốn tín hiệu vàng</strong> (Google SRE) — như một <strong>bản đồ chẩn đoán ngay trong lúc chạy load test</strong>: bóc trần ảo giác "lỗi trả nhanh làm độ trễ trông đẹp hơn" trong RED, khoanh đúng tầng bão hoà giữa Node.js, PostgreSQL và Redis bằng số đo thật trước–sau khi sửa, và dựng một <strong>bảng số liệu một trang (one-page scorecard)</strong> dùng cho mọi lần đo trong lab.</p>

<h3>1. Vì sao cần cả ba bộ khung — và bản đồ nối triệu chứng (RED) tới nguyên nhân (USE)</h3>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/observability-monitoring/learn?lessonSlug=obs-4-5-thu-thap-cai-gi">Observability &amp; Monitoring 4.5 — Thật ra thì nên thu thập chỉ số nào</a> và <a href="/courses/linux-bash/learn?lessonSlug=lnx-14-2-hieu-nang">Linux &amp; Bash 14.2 — Hiệu năng theo phương pháp USE</a>: bạn đã biết định nghĩa Bốn tín hiệu vàng, ranh giới giữa góc nhìn dịch vụ (RED) với góc nhìn tài nguyên (USE), và cách chốt danh sách chỉ số gọn nhẹ cần thu thập cho VPS. Bài này không lặp lại danh sách thu thập hay các ví dụ cũ đó — thay vào đó, ta đi sâu vào cách <strong>đọc đồng thời RED, USE và Bốn tín hiệu vàng ngay khi hệ thống đang chịu tải</strong> để nhận diện dấu vân tay nút thắt trên Node.js, PostgreSQL và Redis, kiểm chứng trước–sau khi sửa, và gom tất cả vào một <strong>bảng số liệu một trang</strong> cho phòng lab.</p></div>

<p>Quay lại <strong>quán phở giờ trưa</strong> — lần này bạn đứng ở vai quản lý trong buổi tổng duyệt đón khách đông (chính là buổi chạy load test):</p>
<ul>
<li><strong>RED (Tom Wilkie — góc nhìn quầy thu ngân / khách hàng):</strong> Mỗi phút có bao nhiêu khách gọi món (<strong>Rate — tốc độ yêu cầu</strong>), bao nhiêu khách bị từ chối hoặc nhận sai bát (<strong>Errors — lỗi</strong>), và mỗi khách phải chờ bao lâu mới có phở ăn (<strong>Duration — thời lượng / độ trễ</strong>, đo bằng <code>p50</code>/<code>p95</code>/<code>p99</code>). Khách hàng không quan tâm trong bếp có mấy nồi nước dùng hay mấy thớt thái thịt — khách chỉ cảm nhận đúng 3 con số này!</li>
<li><strong>USE (Brendan Gregg — đi soi từng trạm trong bếp / tài nguyên):</strong> Với <em>mỗi</em> tài nguyên hữu hạn (nồi trụng bánh, quầy thái thịt, số bàn ngồi, bồn rửa bát), bạn hỏi đúng 3 câu: trạm đó đang bận bao nhiêu phần trăm thời gian (<strong>Utilization — mức sử dụng</strong>), đang có bao nhiêu đơn hoặc khách phải xếp hàng chờ ở trạm đó (<strong>Saturation — độ bão hoà</strong>), và chính trạm đó có đang báo hỏng — cháy cầu chì, kẹt dao, tràn bồn — không (<strong>Errors — lỗi tài nguyên</strong>)?</li>
<li><strong>Bốn tín hiệu vàng (Four Golden Signals — sách Google SRE 2016, chương <em>Monitoring Distributed Systems</em>):</strong> Là chiếc cầu nối ghép trọn 3 tín hiệu mặt tiền của RED (<strong>Traffic — lưu lượng</strong> = Rate, <strong>Errors — lỗi</strong> = Errors, <strong>Latency — độ trễ</strong> = Duration) với tín hiệu dự báo sớm đắt giá nhất của USE (<strong>Saturation — độ bão hoà</strong>).</li>
</ul>

<table>
<thead><tr><th>Bộ khung</th><th>Nguồn gốc</th><th>Áp dụng cho</th><th>Các trụ cột</th><th>Vai trò cụ thể khi chạy load test</th></tr></thead>
<tbody>
<tr><td><strong>RED</strong></td><td>Tom Wilkie</td><td>Dịch vụ nhận request (API route, microservice, cổng gateway, lời gọi ra ngoài)</td><td><strong>R</strong>ate · <strong>E</strong>rrors · <strong>D</strong>uration</td><td>Cho biết <strong>CHUYỆN GÌ</strong> đang xảy ra với người dùng và bài test <strong>ĐẠT hay TRƯỢT SLO</strong>.</td></tr>
<tr><td><strong>USE</strong></td><td>Brendan Gregg</td><td>Mọi tài nguyên phần cứng &amp; phần mềm (CPU, RAM, đĩa, mạng, event loop, pool CSDL, bộ nhớ Redis)</td><td><strong>U</strong>tilization · <strong>S</strong>aturation · <strong>E</strong>rrors</td><td>Cho biết nút thắt nằm <strong>Ở ĐÂU</strong> và <strong>VÌ SAO</strong> chậm — khoanh chính xác tầng đang bão hoà.</td></tr>
<tr><td><strong>Bốn tín hiệu vàng</strong></td><td>Google SRE (2016)</td><td>Toàn bộ hệ thống hướng người dùng</td><td><strong>Latency</strong> · <strong>Traffic</strong> · <strong>Errors</strong> · <strong>Saturation</strong></td><td>Làm hàng tóm tắt đầu trang nối trải nghiệm người dùng với áp lực tài nguyên sớm.</td></tr>
</tbody>
</table>

<p>Có hai nguyên tắc sống còn của USE nối thẳng sang <a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-2-thong-luong">Bài 1.2</a> và <a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-3-bao-hoa">Bài 1.3</a>: thứ nhất, với một pool hay hàng đợi có giới hạn, <strong>Utilization chạm 100% bản thân nó không phải là lỗi</strong> — nó chỉ báo toàn bộ suất đang bận chạy hết công suất; thứ thực sự làm nổ độ trễ người dùng là <strong>Saturation</strong> (việc bắt đầu ùn lại trong hàng chờ). Thứ hai, theo <strong>định luật Little (<code>L = λ × W</code>)</strong>, khi độ đồng thời <code>L</code> vượt sức chứa của tài nguyên, request dư sẽ dồn vào hàng chờ bão hoà và đẩy thời gian phản hồi <code>W</code> tăng vọt — chính là <em>điểm gãy của đường cong (knee of the curve)</em> ở Bài 1.3 (bạn sẽ thấy con số khớp ngay trên Demo 3 bên dưới: <code>24 ≈ 260,1 × 0,091</code>).</p>

<p>Mỗi khi một lần chạy load test báo đỏ, bạn đi đúng theo 4 bước chẩn đoán này thay vì đoán mò:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1 · RED</span><span class="lz-t">Xác nhận triệu chứng</span><span class="lz-d">Đọc Rate, tỉ lệ lỗi tách riêng (<code>4xx</code>/<code>5xx</code>/timeout) và <strong>Duration chỉ tính <code>2xx</code></strong> (<code>p50</code>/<code>p95</code>/<code>p99</code>) so với SLO.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2 · Tự kiểm</span><span class="lz-t">Loại trừ máy phát tải</span><span class="lz-d">Chắc chắn chính máy bắn tải không bị bão hoà (CPU &lt; 80%, không rớt vòng lặp k6) trước khi đổ lỗi cho server (sẽ học ở Bài 1.5 khi bài ra mắt).</span></div>
<div class="lz-step"><span class="lz-k">Bước 3 · Quét USE</span><span class="lz-t">Đi dọc chồng tầng</span><span class="lz-d">Soi U, S, E từng lớp: Event Loop Node.js → Pool phần mềm → PostgreSQL → Redis &amp; máy chủ OS cho tới khi thấy tầng bật đỏ.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4 · Sửa &amp; Đo lại</span><span class="lz-t">Một thay đổi, một phép đo</span><span class="lz-d">Chỉ sửa đúng tầng đang bão hoà rồi chạy lại y hệt bài test trên cùng bảng một trang để xác nhận cả RED lẫn USE cùng hồi phục.</span></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Chữa mò chỉ dựa trên RED, hoặc đọc số lượng lỗi mà quên mẫu số Rate.</strong> Thấy RED báo <code>p99 = 600 ms</code> chỉ cho biết API đang chậm — nó <em>không</em> nói cho bạn biết nên thêm cache Redis, đánh chỉ mục PostgreSQL, nới pool kết nối hay tách thêm worker Node.js. Nhảy ngay sang "lắp thêm Redis" khi CPU Node.js đang nghẽn 100% sẽ đốt sạch mấy ngày công vô ích. Nguy hiểm không kém là nhìn số lỗi tuyệt đối ("10 lỗi/giây") mà không chia cho <strong>Rate</strong>: 10 lỗi/giây trên <code>100 RPS</code> là sập nặng <code>10%</code>, còn trên <code>10.000 RPS</code> chỉ là <code>0,1%</code>. Luôn đọc <code>Errors / Rate</code> và luôn đối chiếu RED với USE.</p></div>

<h3>2. Đọc RED dưới tải: bóc trần ảo giác "lỗi trả nhanh làm độ trễ trông đẹp hơn" (Demo 1)</h3>
<p>Ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-1-do-tre">Bài 1.1</a>, bạn đã biết vì sao trung bình nói dối. Khi chạy load test thật, còn một cái bẫy tinh vi nữa nằm ngay trong chữ <strong>D (Duration)</strong> của RED: <strong>gộp chung thời gian phản hồi của request thành công (<code>2xx</code>) với request lỗi trả nhanh (<code>4xx</code>/<code>5xx</code>) vào cùng một biểu đồ phân vị!</strong></p>
<p>Vì sao cái bẫy này cực kỳ nguy hiểm? Bởi một câu trả lời từ chối nhanh — như bộ bỏ tải trả <code>HTTP 503</code> trong <code>0,3 ms</code>, middleware xác thực chết <code>500</code> trong <code>0,5 ms</code>, hay CSDL sập trả ngay <code>ECONNREFUSED</code> trong <code>1 ms</code> — luôn kết thúc <strong>nhanh gấp 20 đến 100 lần</strong> một truy vấn <code>200 OK</code> bình thường! Hễ lỗi trả nhanh vượt <strong>50%</strong> lưu lượng, <code>All_p50</code> gộp chung lập tức tụt thẳng xuống rổ lỗi nhanh và trông như hệ thống vừa tăng tốc ngay lúc người dùng đang ăn màn hình lỗi. Ngược lại, <code>All_p95</code> gộp chung chỉ tụt mạnh khi lỗi nhanh vượt <strong>~95%</strong> lưu lượng; ở mức 60% lỗi (như Demo 1 bên dưới cho thấy), <code>All_p95</code> không tụt xuống dưới 1 ms mà chỉ lệch thấp hơn nhẹ (<code>68,9 ms</code> so với <code>OK_p95 = 73,4 ms</code>, rơi vào khoảng p87,5 của nhóm <code>2xx</code>).</p>

<p>Hãy chứng minh tận mắt ảo giác này trong <code>chay/perf-1-4-use-red/01-red-layered-illusion.mjs</code> trên live HTTP server Node.js (<code>127.0.0.1:19722</code>) với <strong>máy phát tải mô hình mở (open-model Poisson)</strong>. Server có pool 4 suất xử lý, hàng đợi tối đa <code>maxQueue = 6</code> và từ chối nhanh phần vượt ngưỡng bằng <code>HTTP 503</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-1-4-use-red/01-red-layered-illusion.mjs (tách riêng Duration của 2xx và 5xx)</span>
const p = sendOne(500).then((r) =&gt; {
  allMs.push(r.ms);           <span class="tok-comment">// Nhóm gộp chung (cực nguy hiểm nếu đọc một mình!)</span>
  if (r.status === 200) {
    okCount++;
    okMs.push(r.ms);          <span class="tok-comment">// Duration riêng cho 2xx thành công</span>
  } else {
    if (r.status === 503) err503++;
    else timeoutCount++;
    errMs.push(r.ms);         <span class="tok-comment">// Duration riêng cho 5xx / timeout</span>
  }
});</code></pre>

<p>Chạy Demo 1 trên máy bạn:</p>
<pre><code class="language-bash">node chay/perf-1-4-use-red/01-red-layered-illusion.mjs</code></pre>

<p>Kết quả đo thật trên máy soạn (macOS arm64, Node v26.8.1, mô hình mở Poisson, 1,8 giây mỗi ca, một lần chạy — máy bạn sẽ khác):</p>
<div class="out">Env: darwin arm64 | Node v26.8.1 | Live HTTP 127.0.0.1:19722
Model: Open Poisson arrivals | Pool = 4 slots, maxQueue = 6 | 1.8s/case (single run)

=== RED UNDER LOAD: COMBINED DURATION ILLUSION vs SPLIT 2xx / 5xx ===
Scenario                     | Rate/s | Err %  | All_p50 | OK_p50  | All_p95 | OK_p95  | OK_p99  | Err_p95
-----------------------------+--------+--------+---------+---------+---------+---------+---------+--------
1. Healthy (60 RPS, 24ms)    |   63.9 |   0.0% |  25.2ms |  25.2ms |  35.5ms |  35.5ms |  39.6ms |     -  
2. Overload BEFORE (420 RPS) |  421.1 |  60.4% |   0.3ms |  58.1ms |  68.9ms |  73.4ms |  77.3ms |   0.7ms
3. Fixed AFTER (420, 6ms)    |  432.8 |   0.0% |   6.3ms |   6.3ms |  10.6ms |  10.6ms |  12.6ms |     -  </div>

<p>Nhìn thật kỹ Dòng 2 (<code>Overload BEFORE</code>) — đây là bài học mà mọi kỹ sư hiệu năng phải tự tay chứng kiến ít nhất một lần:</p>
<ol>
<li><strong>Ảo giác gộp chung Duration (fail-fast latency illusion):</strong> Nếu bạn chỉ nhìn cột <code>All_p50</code>, độ trễ trông như <em>nhanh hơn gấp 84 lần</em> — rơi từ <code>25,2 ms</code> xuống còn <strong><code>0,3 ms</code></strong>! Ngay cả <code>All_p95</code> (<code>68,9 ms</code>) cũng báo thấp hơn trải nghiệm thật của khách thành công (<code>OK_p95 = 73,4 ms</code>). Lý do: <code>60,4%</code> lượng request bị từ chối nhanh với <code>Err_p95 = 0,7 ms</code>, kéo phăng trung vị gộp chung rơi thẳng xuống rổ lỗi nhanh!</li>
<li><strong>Sự thật khi tách RED đúng cách:</strong> Vừa tách <code>2xx</code> khỏi <code>5xx</code>, thảm hoạ hiện nguyên hình: <code>Err = 60,4%</code>, còn những người dùng may mắn lọt qua phải chờ <code>OK_p50 = 58,1 ms</code> (chậm gấp <strong>2,3×</strong> lúc khoẻ) và <code>OK_p99 = 77,3 ms</code> (chậm gần gấp đôi).</li>
<li><strong>Đo trước → Sửa → Đo lại (Dòng 3):</strong> Khi tối ưu thời gian xử lý từ <code>24 ms → 6 ms</code>, trần của pool 4 suất nhảy từ <code>~167 RPS</code> lên <code>~667 RPS</code>. Tại đúng mức tải <code>420 RPS</code> (đo thật <code>432,8 RPS</code>), tỉ lệ lỗi rơi từ <strong><code>60,4% → 0,0%</code></strong>, <code>OK_p50</code> giảm <strong>9,2×</strong> (<code>58,1 → 6,3 ms</code>), <code>OK_p99</code> giảm <strong>6,1×</strong> (<code>77,3 → 12,6 ms</code>), và lúc này <code>All_p50</code> khớp y hệt <code>OK_p50</code>!</li>
</ol>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Chỉ mở một biểu đồ độ trễ gộp chung khi đang chạy stress test.</strong> Cả k6 (<code>http_req_duration</code>) lẫn histogram của Prometheus mặc định đều gộp request lỗi vào chung một rổ trừ khi bạn lọc riêng <code>expected_response:true</code> (trong k6) hoặc <code>status=~"2.."</code> (trong PromQL). Luôn vẽ <strong>Duration của 2xx</strong> tách hẳn khỏi <strong>Duration của 4xx/5xx</strong> để lỗi trả nhanh không bao giờ ngụy trang thành "tối ưu thành công".</p></div>

<p>Còn một quy tắc thứ hai về Duration trong RED khi API chạy trên nhiều pod hoặc nhiều instance: <strong>tuyệt đối không cộng hay lấy trung bình các phân vị đã tính sẵn giữa các instance.</strong></p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — Lấy trung bình <code>p95</code>/<code>p99</code> qua nhiều pod (<code>avg(p99)</code>) thay vì gộp histogram bucket trước.</strong> Phân vị không có tính cộng. Ví dụ: pod A có <code>p99 = 10 ms</code> và pod B có <code>p99 = 500 ms</code>, thì <code>p99</code> tổng của cả cụm <strong>không phải</strong> <code>(10 + 500) / 2 = 255 ms</code> — tuỳ tỉ trọng lưu lượng và số mẫu đuôi trên mỗi pod, <code>p99</code> thật có thể sát <code>500 ms</code> hoặc sát <code>10 ms</code>, chứ không bao giờ ra trung bình cộng <code>255 ms</code>. Trong Prometheus, luôn gộp các bucket thô trên mọi instance trước rồi mới gọi <code>histogram_quantile</code> một lần: <code>histogram_quantile(0.99, sum by (le) (rate(http_request_duration_seconds_bucket{status=~"2.."}[1m])))</code>.</p></div>

<h3>3. Quét USE dọc chồng tầng: 3 dấu vân tay bão hoà thật dưới tải (Demo 2 — Node.js + PostgreSQL 14 + Redis 8)</h3>
<p>Khi RED báo <em>dịch vụ đang chậm hoặc lỗi</em>, làm sao bạn chỉ mặt gọi tên <strong>đúng tầng thủ phạm</strong> trong vòng 60 giây? Bạn đi lần lượt từ trên xuống dưới dọc chồng tầng kiến trúc và kiểm tra đủ 3 chữ <strong>Utilization (U — mức sử dụng)</strong>, <strong>Saturation (S — độ bão hoà)</strong>, <strong>Errors (E — lỗi tài nguyên)</strong>. Đây là chồng tầng USE 4 lớp của LabFlow và <strong>cuongthai.com</strong>:</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Tầng 1 · Runtime Node.js / App</span><span class="lz-v"><strong>U:</strong> CPU của riêng tiến trình (<code>process.cpuUsage()</code>) hoặc % luồng bận JVM · <strong>S:</strong> Độ trễ vòng lặp sự kiện <code>p99</code> (<code>monitorEventLoopDelay</code>) hoặc hàng chờ Tomcat · <strong>E:</strong> Unhandled rejection, HTTP 5xx, sập OOM.</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 2 · Pool phần mềm</span><span class="lz-v"><strong>U:</strong> Số kết nối CSDL đang dùng / trần pool (Prisma <code>connection_limit</code>, HikariCP <code>maximumPoolSize</code>) · <strong>S:</strong> Chiều dài hàng chờ mượn kết nối &amp; thời gian chờ (ms) · <strong>E:</strong> Lỗi quá hạn chờ pool (pool timeout), 503 bỏ tải.</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 3 · PostgreSQL</span><span class="lz-v"><strong>U:</strong> Số kết nối <code>active</code> / <code>max_connections</code>, thời gian chạy trong <code>pg_stat_statements</code> · <strong>S:</strong> Sự kiện chờ trong <code>pg_stat_activity</code> (<code>Lock</code>, <code>LWLock</code>, <code>IO</code>), quét tuần tự <code>seq_scan</code> trên bảng lớn, độ trễ nhân bản (replication lag) · <strong>E:</strong> Deadlock, lock timeout, lỗi đầy đĩa WAL.</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 4 · Redis &amp; Máy chủ OS</span><span class="lz-v"><strong>U:</strong> Redis <code>used_memory / maxmemory</code>, CPU từng nhân máy chủ, đĩa <code>%util</code>, băng thông mạng · <strong>S:</strong> Redis <code>evicted_keys</code> (số khoá bị đẩy bỏ), hàng chờ CPU Linux (<code>vmstat r</code>), container bị bóp CPU <code>nr_throttled</code>, swap, hàng chờ đĩa <code>avgqu-sz</code> · <strong>E:</strong> Redis <code>OOM command not allowed</code>, Linux OOM killer (<code>exit 137</code>), rớt gói mạng.</span></div>
</div>

<p>Hai khái niệm Saturation tầng phần mềm bạn sẽ gặp liên tục bên dưới: <strong>event loop lag</strong> (<code>EL_Lag</code> — độ trễ vòng lặp sự kiện) là khoảng thời gian luồng JavaScript đơn của Node.js bị trễ giữa lúc <em>đáng lẽ</em> phải chạy timer/callback tiếp theo với lúc nó thực sự được chạy (nếu hàm JS đồng bộ chiếm CPU suốt 50 ms thì mọi request đang chờ đều gánh 50 ms lag); còn <strong>pool acquire wait</strong> (<code>AvgWait</code> / <code>pool_wait_ms</code> — thời gian chờ mượn kết nối) là khoảng thời gian một request phải đứng xếp hàng trong bộ nhớ ứng dụng để chờ một kết nối CSDL rảnh ra trước khi câu SQL kịp được gửi sang PostgreSQL.</p>

<p>Hãy nắm chắc <strong>Ma trận dấu vân tay chẩn đoán</strong> sau — nó dịch thẳng bức tranh RED + USE thành tầng thủ phạm và hướng sửa đầu tiên:</p>
<table>
<thead><tr><th>Triệu chứng RED</th><th>USE-1 (Node.js)</th><th>USE-2 (Pool &amp; PostgreSQL)</th><th>USE-3 (Redis &amp; Máy chủ)</th><th>Tầng nghẽn &amp; hướng sửa đầu tiên</th></tr></thead>
<tbody>
<tr><td><code>OK_p99</code> vọt cao, <code>0%</code> lỗi (hoặc client timeout)</td><td><strong><code>1CoreCPU ≈ 95–100%</code></strong>, <strong><code>EL_Lag_p99</code> vọt cao</strong></td><td>Thấp (<code>Pool &lt; 20%</code>)</td><td>Thấp</td><td><strong>CPU / Event Loop Node.js</strong> — chạy profiler tìm hàm nóng (sẽ học ở Bài 6.2 khi bài ra mắt), đẩy việc CPU ra khỏi event loop hoặc mở rộng worker.</td></tr>
<tr><td><code>OK_p99</code> vọt cao, <code>0%</code> lỗi</td><td>Thấp (<code>1CoreCPU &lt; 25%</code>, <code>EL_Lag &lt; 5 ms</code>)</td><td><strong><code>Pool ≈ 90–100%</code></strong>, <strong><code>MaxQ</code> &amp; <code>AvgWait</code> cao</strong>, <strong><code>PG_mean</code> cao + <code>seq_scan</code></strong></td><td>Thấp</td><td><strong>Truy vấn PostgreSQL chậm</strong> — soi <code>pg_stat_statements</code> &amp; <code>EXPLAIN</code> (sẽ học ở Bài 8.2 khi bài ra mắt), thêm chỉ mục thiếu hoặc sửa N+1.</td></tr>
<tr><td><code>OK_p99</code> vọt cao hoặc <code>503</code> bỏ tải</td><td>Thấp</td><td><strong><code>Pool ≈ 95–100%</code></strong>, <strong><code>AvgWait</code> cao</strong>, nhưng <code>PG_mean</code> rất nhỏ</td><td>Thấp</td><td><strong>Pool phần mềm đặt quá hẹp</strong> — trần pool nhỏ hơn năng lực thật của CSDL; chỉnh cỡ pool bằng số đo (sẽ học ở Bài 8.4 khi bài ra mắt).</td></tr>
<tr><td><code>Err %</code> nổ mạnh (<code>HTTP 5xx</code>), <code>OK_p99</code> có thể rất nhỏ</td><td>CPU thấp, <code>HTTP 5xx</code> phản xạ lại từ tầng dưới</td><td>Thấp</td><td><strong><code>Mem ≈ 100%</code></strong>, <code>Evicted = 0</code>, <strong><code>OOM_Err</code> tăng mạnh</strong></td><td><strong>Redis hết bộ nhớ (<code>noeviction</code> OOM)</strong> — nâng <code>maxmemory</code>, thêm TTL, thu gọn payload hoặc đổi sang chính sách đẩy khoá nếu chỉ là cache thuần.</td></tr>
<tr><td><code>0%</code> lỗi (ban đầu), nhưng <code>OK_p99</code> tăng do trượt cache</td><td>CPU thấp</td><td>Tải PG &amp; mức dùng <code>Pool</code> tăng theo khi cache trượt dội xuống CSDL</td><td><strong><code>Mem ≈ 95–100%</code></strong>, <code>OOM_Err = 0</code>, <strong><code>Evicted</code> tăng mạnh</strong> (LRU/LFU)</td><td><strong>Bão hoà đẩy khoá Redis (eviction LRU)</strong> — nâng <code>maxmemory</code>, giảm kích thước giá trị lưu hoặc tách dữ liệu phiên quan trọng khỏi cache hay bị đẩy.</td></tr>
</tbody>
</table>

<p>Giờ ta bật <strong>cả 3 thành phần thật cùng lúc</strong> trên máy bạn trong <code>chay/perf-1-4-use-red/02-use-red-layer-isolation.mjs</code>: một HTTP server Node.js thật (<code>127.0.0.1:19723</code>) nối tới <strong>PostgreSQL 14</strong> thật (<code>127.0.0.1:19724</code>, bật <code>pg_stat_statements</code> và nạp sẵn <strong>160.000 dòng đặt phòng LabFlow</strong>) và <strong>Redis 8</strong> thật (<code>127.0.0.1:19725</code>, siết trần <code>--maxmemory 2mb</code>). <em>Lưu ý: demo này cần <code>cong-cu/pg-tam.mjs</code> và <code>cong-cu/redis-tam.mjs</code> đã dựng ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-3-cai-lab">Bài 0.3</a>.</em></p>

<p>Chương trình chạy 3 ca sự cố thực chiến dưới tải mô hình mở Poisson — đồng thời sửa thẳng PostgreSQL (thêm chỉ mục B-tree) và sửa Redis (chuyển từ <code>noeviction</code> sang <code>allkeys-lru</code>) rồi đo lại ngay trên cùng một bảng để bạn thấy rõ từng dấu vân tay đổi màu:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-1-4-use-red/02-use-red-layer-isolation.mjs (cần cong-cu/pg-tam.mjs &amp; redis-tam.mjs từ Bài 0.3)</span>
const pg = await batPgTam(19724, {
  conf: [&#39;shared_preload_libraries=pg_stat_statements&#39;, &#39;max_connections=40&#39;, &#39;shared_buffers=64MB&#39;],
});
const rd = await batRedisTam(19725, [&#39;--maxmemory&#39;, &#39;2mb&#39;, &#39;--maxmemory-policy&#39;, &#39;noeviction&#39;]);

<span class="tok-comment">// Thu số đo USE thật từ cả 3 tầng sau mỗi ca tải:</span>
<span class="tok-comment">// 1. Node.js: process.cpuUsage() + monitorEventLoopDelay p99</span>
<span class="tok-comment">// 2. PostgreSQL: pg_stat_statements (mean_exec_time) + pg_stat_user_tables (seq_scan, idx_scan) + hàng chờ pool 4 kết nối</span>
<span class="tok-comment">// 3. Redis: INFO memory (used_memory / maxmemory) + INFO stats (evicted_keys) + bộ đếm lỗi OOM</span>

await runCase(&#39;CASE A: Node.js CPU Bottleneck&#39;, &#39;/api/cpu-digest&#39;, 280, 1500);
await runCase(&#39;CASE B-BEFORE: PG Seq Scan (no index)&#39;, &#39;/api/bookings&#39;, 360, 1500, true);
pg.psql(&#39;CREATE INDEX idx_lab_bookings_room ON lab_bookings(room_code); ANALYZE lab_bookings;&#39;);
await runCase(&#39;CASE B-AFTER: PG B-tree Index Added&#39;, &#39;/api/bookings&#39;, 360, 1500, true);
await runCase(&#39;CASE C-BEFORE: Redis 2MB noeviction&#39;, &#39;/api/cache-write&#39;, 90, 1500);
await redis.config(&#39;SET&#39;, &#39;maxmemory-policy&#39;, &#39;allkeys-lru&#39;);
await runCase(&#39;CASE C-AFTER: Redis 2MB allkeys-lru&#39;, &#39;/api/cache-write&#39;, 90, 1500);</code></pre>

<p>Chạy Demo 2 trên máy bạn:</p>
<pre><code class="language-bash">node chay/perf-1-4-use-red/02-use-red-layer-isolation.mjs</code></pre>

<p>Kết quả đo thật trên máy soạn (macOS arm64, Node v26.8.1, PostgreSQL 14.19, Redis 8.2.2, pool 4 kết nối PostgreSQL bền vững, 1,5 giây mỗi ca, một lần chạy — số trên máy bạn sẽ khác):</p>
<div class="out">Env: darwin arm64 | Node v26.8.1 | PG 14 (:19724) + Redis 8 (:19725) + HTTP (:19723)
Workload: Open Poisson arrivals, persistent 4-conn PG pool, 1.5s/case (single run)

[CASE A: Node.js CPU Bottleneck] (route /api/cpu-digest, target 280 RPS)
  RED  : Rate=318.1 req/s | Err=0.0% (0/489) | OK_p50=48.7ms | OK_p99=609.6ms
  USE-1 (Node.js)   : U 1CoreCPU=105.0% | S EL_Lag_p99=56.5ms | E HTTP5xx=0
  USE-2 (PG Pool/DB): U Pool=0.0% | S MaxQ=0, AvgWait=0.0ms, PG_mean=0.00ms (seq=0, idx=0) | E PoolErr=0
  USE-3 (Redis 2MB) : U Mem=41.8% (0.84/2.00MB) | S Evicted=0 | E OOM_Err=0

[CASE B-BEFORE: PG Seq Scan (no index)] (route /api/bookings, target 360 RPS)
  RED  : Rate=370.1 req/s | Err=0.0% (0/557) | OK_p50=15.4ms | OK_p99=44.1ms
  USE-1 (Node.js)   : U 1CoreCPU=12.2% | S EL_Lag_p99=2.1ms | E HTTP5xx=0
  USE-2 (PG Pool/DB): U Pool=89.9% | S MaxQ=16, AvgWait=8.6ms, PG_mean=9.42ms (seq=557, idx=0) | E PoolErr=0
  USE-3 (Redis 2MB) : U Mem=41.8% (0.84/2.00MB) | S Evicted=0 | E OOM_Err=0

[CASE B-AFTER: PG B-tree Index Added] (route /api/bookings, target 360 RPS)
  RED  : Rate=392.1 req/s | Err=0.0% (0/589) | OK_p50=0.5ms | OK_p99=0.9ms
  USE-1 (Node.js)   : U 1CoreCPU=6.9% | S EL_Lag_p99=1.9ms | E HTTP5xx=0
  USE-2 (PG Pool/DB): U Pool=3.6% | S MaxQ=1, AvgWait=0.0ms, PG_mean=0.22ms (seq=0, idx=589) | E PoolErr=0
  USE-3 (Redis 2MB) : U Mem=41.8% (0.84/2.00MB) | S Evicted=0 | E OOM_Err=0

[CASE C-BEFORE: Redis 2MB noeviction] (route /api/cache-write, target 90 RPS)
  RED  : Rate=103.8 req/s | Err=73.7% (115/156) | OK_p50=0.3ms | OK_p99=0.6ms
  USE-1 (Node.js)   : U 1CoreCPU=3.8% | S EL_Lag_p99=1.7ms | E HTTP5xx=115
  USE-2 (PG Pool/DB): U Pool=0.0% | S MaxQ=0, AvgWait=0.0ms, PG_mean=0.00ms (seq=0, idx=0) | E PoolErr=0
  USE-3 (Redis 2MB) : U Mem=99.7% (1.99/2.00MB) | S Evicted=0 | E OOM_Err=115

[CASE C-AFTER: Redis 2MB allkeys-lru] (route /api/cache-write, target 90 RPS)
  RED  : Rate=95.1 req/s | Err=0.0% (0/143) | OK_p50=0.5ms | OK_p99=3.7ms
  USE-1 (Node.js)   : U 1CoreCPU=4.3% | S EL_Lag_p99=1.9ms | E HTTP5xx=0
  USE-2 (PG Pool/DB): U Pool=0.0% | S MaxQ=0, AvgWait=0.0ms, PG_mean=0.00ms (seq=0, idx=0) | E PoolErr=0
  USE-3 (Redis 2MB) : U Mem=99.5% (1.99/2.00MB) | S Evicted=143 | E OOM_Err=0</div>

<p>Đọc kỹ từng dấu vân tay — bạn sẽ thấy khi đặt RED cạnh USE theo từng tầng, việc tìm nút thắt hoàn toàn <strong>không còn đoán mò</strong>:</p>
<ol>
<li><strong>CASE A (Nghẽn CPU Node.js):</strong> RED gào lên <code>OK_p99 = 609,6 ms</code>. Lưu ý rằng <code>Rate = 318,1 req/s</code> đo được lớn hơn đích <code>280 RPS</code> chỉ là sai số lấy mẫu trên cửa sổ đo ngắn <code>1,5 giây</code> của phân phối Poisson (không phải bằng chứng hệ thống còn dư tải hay chưa bão hoà). Nhìn xuống các dòng USE: <code>USE-2 (PG)</code> và <code>USE-3 (Redis)</code> im phăng phắc, trong khi <code>USE-1 (Node.js)</code> đỏ rực — <strong><code>1CoreCPU = 105,0%</code></strong> và <strong><code>EL_Lag_p99 = 56,5 ms</code></strong>. Do <code>process.cpuUsage()</code> cộng tổng mọi luồng của tiến trình Node.js, con số nhỉnh hơn 100% của 1 nhân là <em>giải thích khả dĩ</em> cho hoạt động của các luồng phụ V8 GC hoặc libuv chạy song song với luồng chính (không phải kết luận đã đo tách từng luồng — để khẳng định hàm hay luồng nào đốt CPU, cần kiểm bằng <code>node --cpu-prof</code> hoặc <code>perf_hooks</code>). Dù sao bạn vẫn chốt được trong 5 giây: đừng đụng vào PostgreSQL hay Redis; hãy profile CPU Node.js!</li>
<li><strong>CASE B-BEFORE → B-AFTER (PostgreSQL thiếu chỉ mục):</strong> Ở <code>B-BEFORE</code>, RED báo <code>OK_p99 = 44,1 ms</code>, nhưng <code>USE-1 (Node.js)</code> cực kỳ nhàn (<code>1CoreCPU = 12,2%</code>, <code>EL_Lag_p99 = 2,1 ms</code>). Ánh mắt lập tức rơi xuống <code>USE-2 (PG Pool/DB)</code>: <strong><code>Pool = 89,9%</code></strong>, <strong><code>MaxQ = 16</code></strong>, <strong><code>AvgWait = 8,6 ms</code></strong>, <strong><code>PG_mean = 9,42 ms</code></strong> và <strong><code>seq = 557, idx = 0</code></strong> (toàn bộ 557 truy vấn đều phải quét sạch 160.000 dòng!). Chỉ cần thêm đúng một chỉ mục B-tree ở <code>B-AFTER</code> rồi đo lại ở cùng mức tải <code>360 RPS</code>: <code>PG_mean</code> giảm <strong>42,8 lần</strong> (<code>9,42 → 0,22 ms</code>), kiểu quét đảo chiều thành <strong><code>seq = 0, idx = 589</code></strong>, mức dùng <code>Pool</code> tụt từ <strong><code>89,9% → 3,6%</code></strong>, <code>AvgWait</code> về <strong><code>0,0 ms</code></strong>, và <code>OK_p99</code> giảm thẳng <strong>49 lần</strong> (<code>44,1 → 0,9 ms</code>)!</li>
<li><strong>CASE C-BEFORE → C-AFTER (Bão hoà bộ nhớ Redis — Lỗi vs Đẩy khoá):</strong> Ở <code>C-BEFORE</code>, RED nổ <strong><code>Err = 73,7% (115/156)</code></strong> trong khi <code>OK_p99</code> lại siêu nhỏ (<code>0,6 ms</code> — thêm một minh chứng vì sao không được bỏ quên cột Errors!). <code>USE-1</code> ghi nhận <code>HTTP5xx = 115</code> dù CPU chỉ <code>3,8%</code>; còn <code>USE-3 (Redis)</code> giao thẳng bằng chứng phạm tội: <strong><code>Mem = 99,7%</code></strong> và <strong><code>OOM_Err = 115</code></strong> (khớp từng con số 1-đối-1 với 115 lỗi HTTP 500!). Đổi chính sách sang <code>allkeys-lru</code> ở <code>C-AFTER</code> kéo lỗi RED từ <strong><code>73,7% → 0,0%</code></strong> và <code>OOM_Err</code> về <strong><code>0</code></strong> — <strong>nhưng hãy nhìn cột Saturation của USE:</strong> <code>Mem</code> vẫn <code>99,5%</code> và <strong><code>Evicted = 143</code></strong>! Đúng một con số bão hoà này cảnh báo rằng Redis đang phải đẩy bỏ khoá liên tục ở mỗi lượt ghi (ngoài production sẽ kéo theo bão cache-miss đổ thẳng xuống PostgreSQL!). Nếu thiếu cột Saturation, bạn sẽ tưởng sự cố đã được giải quyết hoàn toàn.</li>
</ol>

<h3>4. Bảng số liệu một trang cho phòng lab (One-Page Lab Scorecard — Demo 3)</h3>
<p>Khi chạy load test trong phòng lab — hay lúc trực sự cố ở công ty — việc phải chuyển qua lại giữa 6 tab trình duyệt và 40 biểu đồ Grafana sẽ cắt vụn mạch suy luận. Google SRE và các đội hiệu năng chuyên nghiệp luôn nén toàn bộ tín hiệu cốt lõi của một lần chạy load test vào <strong>một trang màn hình duy nhất gồm 4 hàng cố định</strong>:</p>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Hàng 1 · RED / Bốn tín hiệu vàng (Mặt tiền dịch vụ &amp; Phán quyết SLO)</div><div class="lz-nsub"><strong>Rate</strong> (RPS từng route) · <strong>Errors</strong> (tách riêng % 4xx / 5xx / timeout) · <strong>Duration</strong> (<code>p50</code>/<code>p95</code>/<code>p99</code> chỉ tính <code>2xx</code>, kèm vạch ngang ngưỡng SLO). Trả lời: <em>Bài test ĐẠT hay TRƯỢT?</em></div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Hàng 2 · USE Ứng dụng &amp; Pool phần mềm</div><div class="lz-nsub"><strong>Node.js:</strong> CPU từng tiến trình, <code>monitorEventLoopDelay</code> p99, heap/RSS · <strong>Spring Boot:</strong> số luồng Tomcat bận/tối đa, thời gian dừng GC · <strong>Pool:</strong> số kết nối đang dùng/tối đa, chiều dài hàng chờ, thời gian chờ mượn (ms), lỗi pool.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Hàng 3 · USE Tầng dữ liệu (PostgreSQL &amp; Redis)</div><div class="lz-nsub"><strong>PostgreSQL:</strong> kết nối <code>active</code> / <code>max_connections</code>, top truy vấn trong <code>pg_stat_statements</code>, sự kiện chờ <code>pg_stat_activity</code>, <code>seq_scan</code> vs <code>idx_scan</code>, deadlock · <strong>Redis:</strong> <code>used_memory / maxmemory</code>, <code>evicted_keys</code>, tỉ lệ trúng cache, lỗi OOM.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Hàng 4 · USE Máy chủ / Container + Ô tự kiểm máy phát tải</div><div class="lz-nsub"><strong>Máy chủ/Container:</strong> CPU từng nhân, cgroups <code>nr_throttled</code>, RAM/swap, hàng chờ đĩa <code>avgqu-sz</code>, rớt gói mạng · <strong>Tự kiểm máy phát tải:</strong> CPU máy bắn tải, số socket mở, <code>dropped_iterations</code> của k6 — chứng minh chính máy bắn tải không tự thành nút thắt!</div></div></div>
</div>

<p>Bạn thậm chí không cần cài Prometheus hay Grafana ngay hôm nay mới dùng được bảng một trang này trên laptop. Trong <code>chay/perf-1-4-use-red/03-one-page-scorecard.mjs</code>, ta bắn tải thật vào route LabFlow (<code>127.0.0.1:19726</code>) bằng <strong>ApacheBench (<code>ab -k -n 500 -c 24</code>)</strong> đồng thời thu chỉ số USE của Node.js và pool phần mềm, xuất thẳng một <strong>Bảng số liệu một trang (One-Page Lab Scorecard)</strong> gọn gàng cho cả lúc TRƯỚC (<code>Pool = 4</code>) và SAU (<code>Pool = 36</code>) để dán thẳng vào sổ tay đo. <em>(Phân biệt rõ mô hình tải từ <a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-2-thong-luong">Bài 1.2</a>: <strong>Demo 1 và Demo 2 dùng mô hình tải mở Poisson</strong>, còn <strong>Demo 3 dùng mô hình tải đóng (<code>ab -c 24</code>)</strong> — 24 kết nối đồng thời, mỗi kết nối chờ phản hồi xong mới gửi tiếp. Ở mô hình đóng, <code>Rate</code> ở Hàng 1 là <strong>thông lượng đo được</strong> chứ không phải tải đưa vào — server chạy nhanh thì Rate tự tăng, chậm thì Rate tự giảm — <code>p95</code> chỉ phản ánh độ trễ của các request đã được gửi đi, và <code>FAIL / PASS</code> chỉ là bằng chứng so sánh trước/sau chứ không thay thế chứng nhận SLO theo mô hình mở; ta sẽ mổ xẻ bẫy coordinated omission này ở Bài 1.5 khi bài ra mắt.)</em></p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-1-4-use-red/03-one-page-scorecard.mjs (chạy ab + in bảng một trang 4 hàng)</span>
const { stdout } = await execFileAsync(&#39;/usr/sbin/ab&#39;, [
  &#39;-k&#39;, &#39;-n&#39;, String(nReqs), &#39;-c&#39;, String(concurrency),
  &#39;http://127.0.0.1:19726/api/rooms/list&#39;,
]);
const passSlo = ab.p95 &lt;= SLO_OK_P95_MS &amp;&amp; errPct &lt; SLO_ERR_PCT;
const bottleneck =
  poolUtilPct &gt; 85 &amp;&amp; avgWaitMs &gt; 15
    ? &#39;Software Pool (poolLimit narrow)&#39;
    : nodeCorePct &gt; 80
      ? &#39;Node.js Event Loop CPU&#39;
      : &#39;None (Healthy headroom)&#39;;</code></pre>

<p>Chạy Demo 3 trên máy bạn:</p>
<pre><code class="language-bash">node chay/perf-1-4-use-red/03-one-page-scorecard.mjs</code></pre>

<p>Kết quả đo thật trên máy soạn (macOS arm64, Node v26.8.1, ApacheBench 2.3, mô hình đóng <code>-c 24</code>, một lần chạy — số trên máy bạn sẽ khác):</p>
<div class="out">Env: darwin arm64 | Node v26.8.1 | ab 2.3 -&gt; 127.0.0.1:19726 (single run)

+========================================================================+
| ONE-PAGE LAB SCORECARD: BEFORE (Pool = 4, Concurrency = 24)            |
+========================================================================+
| Tool: ab -k -n 500 -c 24 (closed) | Pool=4 | SLO: p95&lt;=60ms, Err&lt;1%    |
+------------------------------------------------------------------------+
| [ROW 1: RED / GOLDEN SIGNALS - Service Face]                           |
|   Rate:  260.1 RPS | Errors:  0.00% (0/500) | p50=91ms p95=93ms p99=95ms |
| [ROW 2: USE - Node.js Runtime &amp; Software Pool]                         |
|   Node: U 1CoreCPU=  6.3% | S EL_Lag_p99=  1.9ms | E 5xx=0             |
|   Pool: U Active= 98.5%   | S MaxQ=20, AvgWait= 73.7ms | E Shed=0      |
| [ROW 3: USE - Process Memory Footprint]                                |
|   RAM : RSS= 59.0 MB | HeapUsed=  9.9 MB | OOM/GC_Err=0                |
| [ROW 4: VERDICT &amp; SATURATED LAYER]                                     |
|   Status: FAIL (SLO breached) | Layer: Software Pool (poolLimit narrow) |
+========================================================================+

+========================================================================+
| ONE-PAGE LAB SCORECARD: AFTER  (Pool = 36, Concurrency = 24)           |
+========================================================================+
| Tool: ab -k -n 500 -c 24 (closed) | Pool=36 | SLO: p95&lt;=60ms, Err&lt;1%   |
+------------------------------------------------------------------------+
| [ROW 1: RED / GOLDEN SIGNALS - Service Face]                           |
|   Rate: 1342.5 RPS | Errors:  0.00% (0/500) | p50=17ms p95=18ms p99=19ms |
| [ROW 2: USE - Node.js Runtime &amp; Software Pool]                         |
|   Node: U 1CoreCPU= 15.8% | S EL_Lag_p99=  2.1ms | E 5xx=0             |
|   Pool: U Active= 56.0%   | S MaxQ= 0, AvgWait=  0.0ms | E Shed=0      |
| [ROW 3: USE - Process Memory Footprint]                                |
|   RAM : RSS= 68.7 MB | HeapUsed= 12.5 MB | OOM/GC_Err=0                |
| [ROW 4: VERDICT &amp; SATURATED LAYER]                                     |
|   Status: PASS (within SLO)   | Layer: None (Healthy headroom)         |
+========================================================================+</div>

<p>Xem bảng số liệu một trang chốt hạ chẩn đoán gọn gàng ra sao:</p>
<ul>
<li><strong>TRƯỚC (<code>Pool = 4</code>):</strong> Hàng 1 giương cờ <strong>FAIL</strong> (<code>p95 = 93 ms &gt; 60 ms</code> SLO) dù lỗi là <code>0,00%</code>. Hàng 2 lập tức minh oan cho CPU Node.js (<code>6,3%</code>, <code>EL_Lag = 1,9 ms</code>) và tóm gọn thủ phạm là pool phần mềm: <strong><code>Pool Active = 98,5%</code></strong> (mức trung bình theo thời gian), <strong><code>MaxQ = 20</code></strong>, <strong><code>AvgWait = 73,7 ms</code></strong> (trong tổng số <code>91 ms</code> — tới 81% thời gian phản hồi chỉ để đứng chờ mượn slot!). Nhìn <strong>định luật Little (<code>L = λ × W</code>)</strong> hiện lên sống động ngay trên số đo này: <code>24 ≈ 260,1 req/s × 0,091 s ≈ 23,7</code> — 4 request chiếm 4 suất trong pool, còn ~20 request đứng trong hàng chờ Saturation, chứng minh chính <em>Saturation</em> (hàng đợi) chứ không phải Utilization cao đơn thuần đã đẩy độ trễ vượt qua điểm gãy đường cong ở Bài 1.3.</li>
<li><strong>SAU (<code>Pool = 36</code>):</strong> Mở rộng pool gỡ bỏ nút thắt giả: vì <code>ab -c 24</code> là mô hình đóng, mỗi request xong nhanh hơn khiến thông lượng đo được (<code>Rate</code>) tăng <strong>5,2×</strong> (<code>260,1 → 1.342,5 RPS</code>) còn <code>p95</code> tụt <strong>5,2×</strong> (<code>93 → 18 ms</code>, đảo bằng chứng so sánh trước/sau từ <code>FAIL</code> sang <code>PASS</code>). Ở đây <strong><code>Pool Active = 56,0%</code></strong> là <strong>mức trung bình theo thời gian (time-weighted average)</strong> của số slot đang bận trên toàn cửa sổ chạy (với <code>ab -c 24</code> bắn vào pool 36 slot, trần tức thời tối đa là <code>24 / 36 = 66,7%</code>; tính trung bình qua cả lúc khởi động và xả hết 500 request ra <code>56,0%</code>, với <code>MaxQ = 0</code> và <code>AvgWait = 0,0 ms</code>), còn CPU Node.js nhích nhẹ từ <code>6,3% → 15,8%</code> vì đang làm nhiều việc hữu ích gấp 5 lần! <em>(Cẩn thận: trong Demo 3 handler mô phỏng trễ I/O bằng <code>setTimeout</code>; với PostgreSQL thật, nới pool quá tay vượt xa số nhân CPU lại làm giảm thông lượng vì tranh chấp chuyển ngữ cảnh — ta sẽ đo cỡ pool PostgreSQL thật ở Bài 8.4 khi bài ra mắt.)</em></li>
</ul>

<p>Khi bạn đẩy số liệu từ k6 và các exporter vào <strong>Prometheus &amp; Grafana</strong> trên cụm Docker lab (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-3-cai-lab">Bài 0.3</a>, và Bài 4.4 khi bài ra mắt), đúng 4 hàng này chuyển thẳng thành bộ truy vấn PromQL sau — tách hẳn độ trễ <code>2xx</code> khỏi <code>5xx</code> và gắn ô tự kiểm máy phát tải <em>(đoạn PromQL tham khảo này không chạy trong bài vì máy soạn chưa cài Prometheus/Grafana; bảng 4 hàng tương đương đã chạy thật ở Demo 3 phía trên)</em>:</p>

<pre><code class="language-text"># Bảng số liệu load test một trang (Grafana + Prometheus + k6) — không chạy ở đây (cần cụm Prometheus/k6)

# HÀNG 1: RED / Bốn tín hiệu vàng (k6 experimental-prometheus-rw + chỉ số HTTP của app)
#   Rate (RPS):        sum by (route) (rate(http_requests_total[1m]))
#   Tỉ lệ lỗi (%):     100 * sum(rate(http_requests_total{status=~"5.."}[1m])) / sum(rate(http_requests_total[1m]))
#   2xx Duration p95:  histogram_quantile(0.95, sum by (le, route) (rate(http_request_duration_seconds_bucket{status=~"2.."}[1m])))
#   5xx Duration p95:  histogram_quantile(0.95, sum by (le, route) (rate(http_request_duration_seconds_bucket{status=~"5.."}[1m])))

# HÀNG 2: USE Ứng dụng &amp; Pool
#   Node 1-Core CPU%:  100 * rate(process_cpu_seconds_total{job="labflow-api"}[1m])
#   Event Loop p99:    nodejs_eventloop_lag_p99_seconds{job="labflow-api"}
#   Mức dùng Pool:     db_pool_connections{state="in_use"} / db_pool_max_connections   # ví dụ metric tự gắn trong app (Spring Boot: hikaricp_connections_active / hikaricp_connections_max)
#   Hàng chờ Pool:     db_pool_waiting_requests                                         # ví dụ metric tự gắn trong app (Spring Boot: hikaricp_connections_pending)

# HÀNG 3: USE Tầng dữ liệu (postgres_exporter + redis_exporter)
#   Tỉ lệ active PG:   pg_stat_activity_count{state="active"} / pg_settings_max_connections
#   Truy vấn chờ khoá: (cần query tuỳ biến trong queries.yaml trên pg_stat_activity WHERE wait_event_type='Lock'; pg_stat_activity_count mặc định chỉ có nhãn datname &amp; state)
#   % RAM Redis:       100 * redis_memory_used_bytes / redis_memory_max_bytes
#   Đẩy khoá Redis:    rate(redis_evicted_keys_total[1m])

# HÀNG 4: USE Máy chủ / Container + Tự kiểm máy phát tải
#   Bóp CPU container: rate(container_cpu_cfs_throttled_periods_total{name="labflow-api"}[1m])
#   Vòng rớt k6:       rate(k6_dropped_iterations_total[1m])  # &gt; 0 nghĩa là máy bắn tải đã thiếu VU!</code></pre>

<h3>5. Tình huống "Nếu… thì sao?", sự cố thật và góc kẻ xấu</h3>
<p>Thử phản xạ kỹ sư của bạn với ba tình huống thực tế, các sự cố sản xuất đã công bố và điểm mù bảo mật:</p>
<ul>
<li><strong>Nếu trong lúc chạy load test, RED ở backend báo <code>Rate</code> tụt một nửa, <code>Errors = 0%</code> và <code>Duration</code> siêu đẹp — có phải hệ thống đang khoẻ?</strong> Chưa chắc! Nếu lớp đứng trước (Cloudflare hoặc nginx) đang chặn giới hạn tần suất hoặc cắt timeout trước khi request tới app — hoặc chính máy phát tải bị thiếu VU — bảng của backend sẽ hiện toàn màu xanh giả! Chính trên <strong>cuongthai.com</strong>, Cloudflare cắt mọi request vượt quá <strong>~100–125 giây</strong> bằng lỗi <code>HTTP 524</code>: người dùng ở biên đã ăn màn hình 524 trong khi backend vẫn đang xử lý dở chưa hề ghi lỗi 5xx. Luôn so sánh <strong>RED phía client/biên</strong> với <strong>RED ở máy gốc (origin)</strong>.</li>
<li><strong>Nếu bạn theo dõi Utilization (mức dùng) nhưng bỏ quên Saturation (độ bão hoà) trên Redis hay đĩa VPS thì sao?</strong> Bạn vừa thấy trong Demo 2 <code>CASE C-AFTER</code>: bộ nhớ Redis ở <code>99,5%</code> với <code>0%</code> lỗi, nhưng <code>Evicted = 143</code> chứng minh Redis đang phải vứt khoá liên tục. Còn trên <strong>cuongthai.com</strong> (18/08/2026), một lần deploy chết giữa chừng vì <code>no space left on device</code> khi đĩa VPS tụt còn <code>1,8 GB</code> lúc build Next.js.</li>
<li><strong>Nếu bạn đặt tiêu chí thất bại cho load test trong CI bằng số lỗi tuyệt đối (<code>Errors &gt; 20</code>) thay vì tỉ lệ lỗi (<code>Errors / Rate &gt; 1%</code>) thì sao?</strong> Với smoke test 500 request, 20 lỗi là mức hỏng nặng <code>4%</code>; còn với bài stress test 100.000 request, 20 lỗi thoáng qua chỉ là <code>0,02%</code>. Luôn đặt ngưỡng lỗi theo <strong>tỉ lệ trên Rate</strong> (<code>http_req_failed rate &lt; 0.01</code>).</li>
</ul>

<p><strong>Những sự cố sản xuất có thật nhìn qua lăng kính RED + USE:</strong></p>
<ul>
<li><strong>GitLab.com (31/01/2017):</strong> Tải spam đẩy <strong>độ trễ nhân bản cơ sở dữ liệu (replication lag)</strong> — một tín hiệu <strong>Saturation</strong> kinh điển trong USE — tăng cao. Trong lúc xử lý sự cố dây chuyền trên máy phụ bị trễ, kỹ sư xoá nhầm thư mục dữ liệu trên máy chính; các cơ chế sao lưu lại lỗi mà không ai biết (điểm mù ở cột <strong>Errors</strong> của tài nguyên sao lưu do lệch phiên bản <code>pg_dump</code> và email báo lỗi bị chặn), buộc phải phục hồi từ bản chụp LVM làm cho staging và mất khoảng 6 giờ dữ liệu (bạn sẽ phân tích trọn vụ này ở khoá Incident Response Bài 12.1 khi bài ra mắt).</li>
<li><strong>AWS us-east-1 (07/12/2021):</strong> Một hoạt động tự động tăng dung lượng đã kích hoạt hành vi bất thường của rất nhiều client nội bộ, gây <strong>nghẽn thiết bị mạng (network saturation)</strong> giữa hai mạng. Bài học: <strong>card mạng và thiết bị mạng cũng là một tài nguyên trong danh sách kiểm USE</strong> — đừng dừng danh sách ở CPU và RAM.</li>
<li><strong>cuongthai.com (18/08/2026):</strong> Dựng ảnh backend bằng nhầm Dockerfile (nền Alpine/musl đi với engine Prisma bản glibc) vẫn build xanh, đẩy xanh, tráo xanh rồi container rơi vào vòng lặp khởi động lại vô tận, khiến <strong>API chết 502 khoảng 7 phút</strong>. Trên bảng RED + USE, cặp tín hiệu <code>RED Errors (502 ở nginx)</code> + <code>USE Container Errors (khởi động lại liên tục / mã thoát khác 0)</code> chỉ thẳng lỗi ở tầng container trong vài giây thay vì mất công nghi ngờ PostgreSQL hay Redis.</li>
</ul>

<p><strong>Góc kẻ xấu — Đánh vào điểm mù giữa RED và USE:</strong></p>
<ul>
<li><strong>Đòn 1 — Làm cạn tài nguyên dưới biểu đồ CPU "êm ả":</strong> Kẻ tấn công mở hàng trăm kết nối chậm kiểu Slowloris hoặc xả khoá rác vào endpoint ghi cache để làm đầy <strong>pool kết nối</strong>, <strong>file descriptor</strong> hay <strong><code>maxmemory</code> của Redis</strong> trong khi CPU máy chủ vẫn dưới 10% (bạn sẽ học kỹ về các kiểu tấn công cạn tài nguyên ở Chống DDoS 1.1 khi bài ra mắt). Nếu bảng theo dõi chỉ nhìn CPU Utilization, bạn sẽ mù hoàn toàn cho tới khi web sập.</li>
<li><strong>Đòn 2 — Che giấu lỗi thật bằng nhiễu 4xx/5xx trả nhanh:</strong> Kẻ xấu quét hàng nghìn đường dẫn rác gây <code>404</code> hoặc kích hoạt <code>429</code> trả về trong dưới 1 ms. Nếu biểu đồ RED gộp chung <code>4xx</code> với <code>5xx</code> vào một đường "Errors" — hoặc gộp chúng vào chung một biểu đồ <code>Duration</code> — cơn lũ 4xx trả nhanh sẽ vừa che mất lỗi <code>500</code> thật, vừa kéo tụt <code>p50</code> (khi lỗi &gt;50%) và làm lệch <code>p95</code>!</li>
</ul>
<p><strong>Cách phòng thủ:</strong> Luôn tách RED theo nhóm mã trạng thái (<code>2xx</code> vs <code>4xx</code> vs <code>5xx</code>), theo dõi đầy đủ <strong>Saturation</strong> cho mọi tài nguyên hữu hạn (pool, file descriptor, đẩy khoá Redis, dung lượng đĩa, bóp CPU container), đặt giới hạn tần suất theo IP/người dùng và timeout ngắn gọn, tuyệt đối không mở công khai endpoint chỉ số nội bộ ra Internet (như đã nhấn mạnh ở <a href="/courses/observability-monitoring/learn?lessonSlug=obs-4-5-thu-thap-cai-gi">Observability 4.5</a>), và tuân thủ kỷ luật pháp lý từ <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-2-an-toan">Bài 0.2</a> — chỉ bắn load test vào <code>127.0.0.1</code> hoặc hệ thống của chính mình có văn bản đồng ý.</p>

<h3>Ở công ty làm thế nào</h3>
<p>Tại các đội backend, SRE và QA hiệu năng chuyên nghiệp, USE, RED và Bốn tín hiệu vàng không phải khẩu hiệu treo tường mà là quy chuẩn vận hành chung trong mỗi đợt đo tải:</p>
<ol>
<li><strong>Một kế hoạch được duyệt &amp; một link dashboard một trang trước khi bấm Start:</strong> Trước mỗi lần chạy load test trên staging, kỹ sư gửi duyệt kế hoạch ngắn (mục tiêu RPS, thời lượng, ngưỡng dừng khẩn lấy thẳng từ SLO, báo trước giờ chạy cho đội staging) và chia sẻ <strong>đúng một đường link bảng Grafana một trang</strong> (Hàng 1 RED, Hàng 2–4 USE + tự kiểm máy phát tải) có vạch chú thích (annotation) đánh dấu đúng phút bắt đầu và kết thúc bài test.</li>
<li><strong>Hàng 1 chốt Đạt/Trượt; Hàng 2–4 giao đúng ticket:</strong> Tech lead và quản lý sản phẩm nhìn Hàng 1 (RED so với SLO) để quyết định bản phát hành có được ra production hay không. Dev backend và DBA nhìn Hàng 2–4 (USE) để gán đúng nút thắt — chấm dứt cảnh tranh cãi cảm tính "chắc do DB" hay "chắc do Node".</li>
<li><strong>Bảng trước/sau trong mỗi PR tối ưu + smoke test trong CI:</strong> Mỗi PR tối ưu hiệu năng đều đính kèm bảng RED + USE trước–sau (y hệt Demo 2 và Demo 3) để chứng minh không chỉ hạ được <code>p99</code> mà tầng tài nguyên nghẽn thực sự đã lấy lại khoảng trống an toàn. Song song đó, bài smoke perf nhẹ chạy trong CI giúp bắt sớm thoái lui hiệu năng qua từng bản phát hành trước mùa cao điểm.</li>
</ol>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
<li><strong>[Intern / Fresher] "Hãy phân biệt phương pháp USE, phương pháp RED và Bốn tín hiệu vàng của Google SRE. Khi nào dùng cái nào?"</strong><br>
<em>Câu trả lời mẫu:</em> <strong>RED</strong> (Rate, Errors, Duration — Tom Wilkie) đo <em>dịch vụ</em> từ góc nhìn người gọi — cho biết triệu chứng và có đạt SLO hay không. <strong>USE</strong> (Utilization, Saturation, Errors — Brendan Gregg) đo <em>tài nguyên</em> (CPU, RAM, đĩa, mạng, pool CSDL, Redis) — giúp khoanh đúng tài nguyên đang làm nút thắt. <strong>Bốn tín hiệu vàng</strong> của Google SRE (Latency, Traffic, Errors, Saturation) nối cả hai lại bằng cách ghép 3 tín hiệu hướng người dùng của RED với tín hiệu cảnh báo sớm nhất của USE là Saturation.<br>
<em>Câu hỏi đào sâu ("vì sao?"):</em> "Vì sao USE phải tách Utilization khỏi Saturation?" → Vì một tài nguyên chạy ở 95% mức dùng nhưng không có hàng chờ đang hoạt động rất hiệu quả, còn một tài nguyên có hàng chờ phình to (Saturation) đã bắt đầu làm nổ độ trễ đuôi — chưa kể pool phần mềm hay tiến trình đơn luồng có thể bão hoà khi CPU toàn máy vẫn rất thấp.<br>
<em>Lỗi hay gặp:</em> Tưởng RED và USE là hai trường phái đối lập "chọn một bỏ một" thay vì hai nửa bổ trợ nhau (RED chỉ triệu chứng, USE tìm nguyên nhân gốc).</li>

<li><strong>[Fresher → 1–2 năm] "Đang load test API Express + PostgreSQL + Redis thì <code>OK_p99</code> nhảy từ <code>15 ms</code> lên <code>600 ms</code>, lỗi <code>0%</code>, CPU 1 nhân của Node.js chỉ <code>14%</code> và Event Loop Lag là <code>2 ms</code>. Áp dụng USE + RED, bạn kiểm tra tiếp gì theo thứ tự?"</strong><br>
<em>Câu trả lời mẫu:</em> RED xác nhận chậm trên request <code>2xx</code>, trong khi USE-1 đã loại trừ nghẽn CPU và event loop của Node.js ⇒ request đang phải chờ I/O ở tầng dưới. Em quét tiếp USE-2 và USE-3 theo thứ tự: (1) mức dùng và hàng chờ mượn kết nối của <strong>DB Connection Pool</strong> (<code>pool_wait_ms</code>); (2) <strong>PostgreSQL</strong>: top truy vấn trong <code>pg_stat_statements</code>, tỉ lệ <code>seq_scan</code> vs <code>idx_scan</code> và sự kiện chờ trong <code>pg_stat_activity</code> (<code>Lock</code>/<code>IO</code>); (3) <strong>Redis</strong> (<code>used_memory</code>, <code>evicted_keys</code>, độ trễ lệnh) và các API ngoài; (4) đĩa <code>iowait</code> hoặc mạng ở tầng máy chủ/container.<br>
<em>Câu hỏi đào sâu ("vì sao?"):</em> "Nếu mức dùng pool là 99% và thời gian chờ pool là 500 ms, nhưng <code>mean_exec_time</code> trong PostgreSQL chỉ có 2 ms thì sao?" → Khi đó nút thắt nằm ở cỡ pool phần mềm đặt quá hẹp (hoặc giữ kết nối CSDL mở trong lúc chờ gọi HTTP ngoài), chứ không phải SQL chậm — đúng như ca TRƯỚC của Demo 3.<br>
<em>Lỗi hay gặp:</em> Nhảy ngay sang đoán "lắp thêm cache Redis" hoặc "tăng số container Node.js" mà chưa hề kiểm hàng chờ pool hay <code>pg_stat_statements</code>.</li>

<li><strong>[1–2 năm] "Giữa buổi stress test, đồng nghiệp reo lên vì thấy <code>p50</code> (trung vị) tụt từ <code>25 ms</code> xuống chỉ còn <code>0,3 ms</code> — đúng lúc tỉ lệ lỗi <code>HTTP 503</code> vừa vọt lên <code>60%</code>. Chuyện gì đang xảy ra?"</strong><br>
<em>Câu trả lời mẫu:</em> Đó là <strong>ảo giác gộp chung độ trễ lỗi trả nhanh (fail-fast latency illusion)</strong>. Biểu đồ đang gộp cả <code>2xx</code> lẫn <code>5xx</code> vào chung một rổ. Vì câu trả lời từ chối <code>503</code> hoàn tất trong dưới 1 ms (trong khi xử lý <code>200 OK</code> thật mất hàng chục ms), ngay khi lỗi trả nhanh vượt 50% lưu lượng chúng kéo phăng <code>p50</code> gộp chung rơi thẳng xuống rổ lỗi nhanh (<code>0,3 ms</code>), khiến một sự cố nặng trông hệt như hệ thống vừa tăng tốc. So sánh thêm với giá trị trung bình (<code>mean</code>): trung bình gộp <em>không</em> sụp về <code>0,3 ms</code> mà chỉ tụt vừa phải (với <code>60%</code> lỗi nhanh quanh <code>0,5 ms</code> và <code>40%</code> request <code>200 OK</code> quanh <code>58 ms</code>, trung bình gộp khoảng <code>0,4 × 58 + 0,6 × 0,5 ≈ 23 ms</code> so với <code>~25 ms</code> lúc khoẻ, trong khi tỉ lệ lỗi <code>60%</code> rất lớn), nên <code>mean</code> cũng che lỗi chứ không phản ánh đúng tình hình. Trong khi đó, <code>p95</code> gộp <em>chưa</em> tụt hẳn xuống dưới 1 ms ở mức 60% lỗi (nó rơi vào khoảng p87,5 của nhóm <code>2xx</code>, chỉ lệch thấp hơn nhẹ như ở Demo 1) và chỉ tụt mạnh khi lỗi nhanh vượt ~95% lưu lượng. Cách sửa: luôn tách Duration trong RED theo nhóm mã trạng thái (<code>2xx</code> riêng khỏi <code>4xx</code>/<code>5xx</code>).<br>
<em>Câu hỏi đào sâu ("vì sao?"):</em> "Có cần tách luôn <code>4xx</code> khỏi <code>5xx</code> không?" → Có — <code>4xx</code> thường là lỗi phía client hoặc chặn giới hạn tần suất có chủ đích (<code>429</code>), còn <code>5xx</code> là lỗi máy chủ; gộp chung sẽ khiến bot quét <code>404</code> gây báo động giả hoặc che khuất lỗi <code>500</code> thật.<br>
<em>Lỗi hay gặp:</em> Tưởng các phân vị miễn nhiễm với sai lệch từ lỗi trả nhanh, hoặc nhầm cách phản ứng của từng chỉ số: <code>mean</code> (trung bình) bị méo nhưng không sụp về <code>0,3 ms</code> (vẫn che lỗi), <code>p50</code> sụp khi lỗi <code>&gt;50%</code>, còn <code>p95</code> sụp muộn (<code>&gt;~95%</code>) dù trước đó đã bị kéo lệch xuống.</li>

<li><strong>[3+ năm] "Hãy thiết kế một dashboard một trang cho đợt load test hệ thống thanh toán thương mại điện tử (nginx → Node.js/Spring Boot → PostgreSQL + Redis) trước ngày flash sale. Làm sao bảo đảm dashboard đó không lừa bạn?"</strong><br>
<em>Câu trả lời mẫu:</em> Em bố cục đúng 4 hàng trên một màn hình: (1) <strong>RED + SLO</strong> theo từng route lõi (thanh toán, giỏ hàng, tìm kiếm), tách tuyệt đối Duration của <code>2xx</code> khỏi <code>4xx</code>/<code>5xx</code> và đối chiếu RED ở biên/client với RED ở máy gốc; (2) <strong>USE App &amp; Pool</strong> (CPU từng nhân, event loop lag hoặc thread pool/GC của JVM, mức dùng &amp; hàng chờ DB pool); (3) <strong>USE Tầng dữ liệu</strong> (kết nối active PG, chờ khoá, top tổng thời gian <code>pg_stat_statements</code>, replication lag; % RAM Redis, <code>evicted_keys</code>, tỉ lệ trúng cache); (4) <strong>USE Máy chủ/Container + Ô tự kiểm máy phát tải</strong> (container <code>nr_throttled</code>, bão hoà đĩa/mạng, cộng CPU máy phát tải và <code>dropped_iterations</code> của k6) kèm vạch chú thích mốc bắt đầu/kết thúc test.<br>
<em>Câu hỏi đào sâu ("vì sao?"):</em> "Vì sao phải đặt Ô tự kiểm máy phát tải lên ngay cùng trang đó?" → Vì nếu chính máy bắn tải bị bão hoà (hết CPU hoặc thiếu VU), RED <code>Rate</code> sẽ đi ngang còn độ trễ trông đẹp giả — để sức khoẻ máy phát tải ở Hàng 4 giúp đội ngũ phát hiện ngay lượt đo hỏng trước khi ký duyệt kết quả.<br>
<em>Lỗi hay gặp:</em> Vẽ dashboard 40 biểu đồ toàn giá trị trung bình và CPU toàn máy, quên hẳn hàng chờ pool, đẩy khoá Redis, bóp CPU container và sức khoẻ máy phát tải.</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
<li>Chạy <code>node chay/perf-1-4-use-red/01-red-layered-illusion.mjs</code>. Ghi lại <code>Err %</code>, <code>All_p50</code>, <code>OK_p50</code>, <code>All_p95</code> và <code>OK_p95</code> ở Dòng 2 (<code>Overload BEFORE</code>), sau đó quét tạm mục tiêu RPS của Dòng 2 qua 4 mức tải — <code>200</code>, <code>300</code>, <code>420</code> và <code>600</code> RPS — để ghi lại đúng ngưỡng lỗi (<code>&gt;50%</code>) mà <code>All_p50</code> bắt đầu tụt mạnh trong khi <code>All_p95</code> mới chỉ lệch nhẹ (nhớ trả lại <code>420</code> sau khi thử).</li>
<li>Chạy <code>node chay/perf-1-4-use-red/02-use-red-layer-isolation.mjs</code> (cần PostgreSQL, Redis cục bộ và cặp tệp <code>cong-cu/pg-tam.mjs</code> + <code>cong-cu/redis-tam.mjs</code> dựng ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-3-cai-lab">Bài 0.3</a>). Với từng ca sự cố (<code>CASE A</code>, <code>CASE B-BEFORE</code>, <code>CASE C-BEFORE</code>), ghi ra đúng 1 chỉ số USE nhảy đỏ đầu tiên, rồi kiểm chứng mức cải thiện trước–sau ở <code>B-AFTER</code> (chỉ mục B-tree) và tín hiệu bão hoà vẫn còn (<code>Evicted</code>) ở <code>C-AFTER</code> (<code>allkeys-lru</code>).</li>
<li>Chạy <code>node chay/perf-1-4-use-red/03-one-page-scorecard.mjs</code>. Quan sát cách Hàng 2 tách bạch CPU Node.js với bão hoà pool phần mềm, sau đó thử đổi cỡ pool của ca <code>AFTER</code> từ <code>36</code> xuống <code>12</code> rồi chạy lại để xem Hàng 1 (<code>p95</code>) và Hàng 2 (<code>Pool Active</code>, <code>AvgWait</code>) biến đổi ra sao (trả lại <code>36</code> sau khi thử).</li>
<li>Mở sổ tay <code>perf-log.md</code> từ <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-4-lab">Mốc dự án 0</a> và thêm mục <strong>Mẫu bảng số liệu một trang (One-Page Lab Scorecard)</strong> gồm đủ 4 hàng (RED + SLO, USE App/Pool, USE DB/Redis, USE Host + Tự kiểm máy phát tải) tuỳ biến đúng theo các endpoint của đề tài cuối khoá bạn chọn để dán kết quả sau mọi lần đo từ Chương 1 đến Chương 14.</li>
</ol>
<p><strong>Đạt khi:</strong> Bạn có đủ output chạy thật trên máy mình từ cả ba demo cho thấy rõ ảo giác gộp độ trễ (Demo 1), khoanh đúng 3 tầng nghẽn kèm số đo trước–sau trên Node.js + PostgreSQL 14 + Redis 8 (Demo 2), bảng 4 hàng đảo trạng thái từ FAIL sang PASS (Demo 3), và đã lưu sẵn mẫu bảng một trang 4 hàng trong <code>perf-log.md</code>.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">RED Method (Phương pháp RED: Rate, Errors, Duration)</span><span class="v">Bộ khung của Tom Wilkie đo dịch vụ theo góc nhìn người gọi: tốc độ yêu cầu, tỉ lệ lỗi và phân bố thời lượng.</span></div>
<div class="kv"><span class="k">USE Method (Phương pháp USE: Utilization, Saturation, Errors)</span><span class="v">Danh sách kiểm của Brendan Gregg cho từng tài nguyên: mức sử dụng %, độ bão hoà (hàng chờ) và lỗi tài nguyên.</span></div>
<div class="kv"><span class="k">Four Golden Signals (Bốn tín hiệu vàng)</span><span class="v">Bốn chỉ số nền của Google SRE (Độ trễ, Lưu lượng, Lỗi, Độ bão hoà), ghép mặt tiền RED với tín hiệu dự báo sớm của USE.</span></div>
<div class="kv"><span class="k">Fail-fast latency illusion (Ảo giác độ trễ lỗi trả nhanh)</span><span class="v">Sai lệch khi gộp chung lỗi trả cực nhanh (503/500 ~1 ms) vào cùng rổ phân vị với request 2xx, làm biểu đồ trông nhanh giả.</span></div>
<div class="kv"><span class="k">Layer isolation (Khoanh tầng bão hoà)</span><span class="v">Đọc RED để thấy triệu chứng rồi quét USE dọc chồng tầng (App → Pool → CSDL → Cache → Máy chủ) nhằm chỉ đúng tầng nghẽn không cần đoán mò.</span></div>
<div class="kv"><span class="k">Eviction (Đẩy bỏ khoá — bão hoà bộ nhớ Redis)</span><span class="v">Khi Redis chạm trần <code>maxmemory</code> dưới chính sách LRU/LFU và tự xoá khoá cũ — lỗi bằng 0 nhưng <code>evicted_keys</code> báo động bộ nhớ đang bão hoà.</span></div>
<div class="kv"><span class="k">One-page scorecard (Bảng số liệu một trang)</span><span class="v">Bảng tổng hợp 4 hàng gọn trên một màn hình ghép RED/SLO, USE từng tầng và ô tự kiểm máy phát tải cho mọi lần chạy load test.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li><strong>RED</strong> (Tom Wilkie: Rate, Errors, Duration) cho biết người dùng đang cảm thấy <em>gì</em> và bài test đạt hay trượt SLO; <strong>USE</strong> (Brendan Gregg: Utilization, Saturation, Errors) cho biết <em>tầng tài nguyên nào</em> đang bão hoà; <strong>Bốn tín hiệu vàng</strong> của Google SRE kết nối cả hai thành một ngôn ngữ chung.</li>
<li>Luôn tách <strong>Duration</strong> trong RED theo nhóm mã trạng thái (<code>2xx</code> riêng khỏi <code>4xx</code>/<code>5xx</code>) và tuyệt đối không lấy trung bình phân vị qua nhiều instance (phải gộp bucket bằng <code>sum by (le)</code> trước khi gọi <code>histogram_quantile</code>): ở Demo 1, <code>60,4%</code> lỗi <code>503</code> trả nhanh đã kéo <code>All_p50</code> tụt xuống mức đánh lừa <code>0,3 ms</code> trong khi <code>OK_p50</code> thật đã tăng hơn gấp đôi lên <code>58,1 ms</code>.</li>
<li>Đừng bao giờ đoán nút thắt chỉ từ RED — hãy quét USE dọc chồng tầng: Demo 2 tách bạch cả 3 sự cố thật trên Node.js + PostgreSQL 14 + Redis 8 (Node <code>1CoreCPU = 105,0%</code> &amp; <code>EL_Lag_p99 = 56,5 ms</code>; PG <code>Pool = 89,9%</code> &amp; <code>557</code> Seq Scan được giảm <code>49×</code> ở <code>OK_p99</code> nhờ 1 chỉ mục B-tree; Redis <code>Mem = 99,7%</code> &amp; <code>115</code> lỗi OOM).</li>
<li>Không có lỗi không đồng nghĩa với hết bão hoà: đổi Redis từ <code>noeviction</code> sang <code>allkeys-lru</code> ở Demo 2 đưa lỗi từ <code>73,7% → 0,0%</code>, nhưng cột Saturation của USE (<code>Evicted = 143</code>) vẫn lập tức cảnh báo RAM đang chật cứng.</li>
<li>Gom mọi lần đo vào <strong>Bảng số liệu một trang 4 hàng</strong> (Hàng 1 RED/SLO · Hàng 2 USE App &amp; Pool · Hàng 3 USE CSDL &amp; Redis · Hàng 4 USE Máy chủ + Tự kiểm máy phát tải) để cả đội đọc chung một bằng chứng trước–sau (Demo 3 mô hình đóng: <code>FAIL → PASS</code>, <code>p95: 93 → 18 ms</code>, khớp định luật Little <code>24 ≈ 260,1 × 0,091</code>).</li>
<li>Bài tiếp theo ở Bài 1.5 (khi bài ra mắt): vì sao ô tự kiểm máy phát tải ở Hàng 4 lại sống còn — <strong>coordinated omission</strong> và những cách phép đo lừa dối bạn.</li>
</ul>

<a class="link-card" href="https://www.brendangregg.com/usemethod.html" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Brendan Gregg — Phương pháp USE (The USE Method)</span><span class="lc-sub">Tài liệu gốc và danh sách kiểm tra Utilization, Saturation, Errors cho CPU, bộ nhớ, đĩa, mạng và các tài nguyên phần mềm.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/monitoring-distributed-systems/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Sách Google SRE — Monitoring Distributed Systems</span><span class="lc-sub">Chương sách kinh điển giới thiệu Bốn tín hiệu vàng (Latency, Traffic, Errors, Saturation) và lý do phải tách riêng độ trễ của request thành công với request lỗi.</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/pgstatstatements.html" target="_blank" rel="noopener">
  <span class="lc-ico">🐘</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức PostgreSQL — pg_stat_statements</span><span class="lc-sub">Hướng dẫn theo dõi thời gian thực thi trung bình/tổng và số lượt gọi SQL dưới tải — xương sống của Hàng 3 trong bảng USE cơ sở dữ liệu.</span></span>
</a>
<a class="link-card" href="https://redis.io/docs/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">🧱</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Redis</span><span class="lc-sub">Tài liệu chuẩn về quản lý bộ nhớ, chính sách đẩy khoá maxmemory (noeviction vs allkeys-lru) và các chỉ số INFO memory/stats dùng trong giám sát USE.</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">🔥</span>
  <span class="lc-body"><span class="lc-title">Báo cáo sự cố GitLab.com — 31/01/2017</span><span class="lc-sub">Bản tổng kết chính thức cho thấy độ trễ nhân bản CSDL (Saturation) kết hợp với cơ chế sao lưu lỗi mà không ai biết đã leo thang thành sự cố mất 6 giờ dữ liệu ra sao.</span></span>
</a>
</div>
`,
    },
    {
      title: "1.5 — Coordinated omission and other ways benchmarks lie|||1.5 — Coordinated omission và những cách phép đo nói dối",
      slug: "perf-1-5-coordinated-omission",
      type: "LESSON",
      isFreePreview: true,
      description: "Hiểu tận gốc coordinated omission (Gil Tene), máy phát tải tự thành nút thắt, khởi động nguội (JIT và cache rỗng) và nhiễu khi đo trên laptop qua 4 phép đo chạy thật — kèm danh sách kiểm độ trung thực cho mọi benchmark.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 1 · Lesson 1.5 · Measuring correctly</span>
<h2>Coordinated omission and other ways benchmarks lie: how to make sure your numbers tell the truth</h2>
<p class="lead">Across Lessons <a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-1-do-tre">1.1</a> through <a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-4-use-red">1.4</a>, you learned to read percentiles, apply Little&#39;s Law, find the saturation knee, and isolate bottlenecks with RED and USE. Yet even a perfect dashboard cannot save you if the <strong>measurement itself is lying</strong>. In this lesson, you will reproduce the four classic benchmark traps live on your machine: <strong>coordinated omission</strong> (popularized by Gil Tene), a <strong>saturated load generator</strong>, <strong>cold starts vs. over-warmed single-key caches</strong>, and <strong>noisy-laptop variance</strong> — then walk away with a 6-point Benchmark Honesty Checklist before running any real load test.</p>

<h3>1. Coordinated omission: how "wait for reply, then send next" hides 99% of user pain (Demo 1)</h3>
<p>Picture our lunchtime <strong>pho shop</strong> one more time. Suppose the shop&#39;s electric broth stove trips its breaker and freezes for <strong>21 minutes every hour</strong> (35% of the entire lunch rush!). You hire a counter clerk to measure how long customers wait — but the clerk follows one strange rule: <em>only let the next customer step up to the counter after the previous customer finishes eating</em>. Whenever the stove freezes for 21 minutes, only the 2 customers already sitting inside wait 21 minutes; the clerk stops letting anyone else in. At the end of the shift, the clerk&#39;s notebook proudly reports: <em>"Out of 1,000 customers served today, only 6 waited long; 99% of customers were served in 4 minutes!"</em> Meanwhile, a furious crowd of 150 hungry office workers piled up outside the locked door.</p>

<p>That exact illusion is what <strong>Gil Tene</strong> (CTO of Azul) popularized as <strong>coordinated omission</strong> in his famous talk <em>"How NOT to Measure Latency."</em> The name is literal: the load generator and the slow system accidentally <strong>coordinate</strong> to <strong>omit</strong> measuring the exact requests that would have arrived during a stall!</p>

<p>To see why, separate two timings that beginners constantly confuse:</p>
<ul>
<li><strong>Service time (work duration from when the request was sent):</strong> starts the moment the tool happens to fire the request and ends when the reply returns. If the tool paused firing while the server was frozen, it never records the waiting time of the traffic that should have arrived.</li>
<li><strong>Response time (true user-perceived wait = queue wait + service time):</strong> starts at the moment a real user <em>intended</em> to click or send the request on schedule, and ends when the reply finishes. For a quick arithmetic example: if a request was scheduled for <code>t = 100 ms</code>, was actually sent at <code>t = 350 ms</code> after a stall, and finished at <code>t = 354 ms</code>, its <strong>Service time</strong> is only <code>354 − 350 = 4 ms</code>, while its true <strong>Response time</strong> is <code>354 − 100 = 254 ms</code>. On the public Internet, users do <strong>not</strong> politely wait for your garbage collector or database lock to finish before clicking "Book Lab Room."</li>
</ul>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1 · Stall</span><span class="lz-t">Server freezes for 350 ms</span><span class="lz-d">A Stop-The-World GC pause, synchronous event-loop block, or table lock halts request processing for 350 ms every second.</span></div>
<div class="lz-step"><span class="lz-k">Step 2 · Closed Tool</span><span class="lz-t">Load tool stops sending</span><span class="lz-d">Closed-loop tools like <code>ab</code> wait for each in-flight reply before sending the next request, so only 2–4 requests experience the stall.</span></div>
<div class="lz-step"><span class="lz-k">Step 3 · Omission</span><span class="lz-t">~70 slow samples vanish</span><span class="lz-d">At 200 RPS, ~70 real requests should have arrived during that 350 ms stall and queued behind it — the closed tool never sent or timed them.</span></div>
<div class="lz-step"><span class="lz-k">Step 4 · False Green</span><span class="lz-t"><code>p95</code> and <code>p99</code> look spotless</span><span class="lz-d"><code>p99</code> of 1,005 samples skips the slowest ~10 samples (top 1%); with only 6 stalled samples (<code>0.6%</code> &lt; 1%), <code>p99</code> still lands in the fast <code>4–5 ms</code> region while real users suffer <code>350 ms</code> stalls!</span></div>
</div>

<p>Let us prove this live on your machine in <code>chay/perf-1-5-coordinated-omission/01-coordinated-omission.mjs</code>. A separate Node.js HTTP server process (<code>127.0.0.1:19727</code>) normally answers <code>/api/rooms</code> in <code>~3 ms</code>, <strong>but freezes its event loop for <code>350 ms</code> every <code>1,000 ms</code></strong> (completely frozen 35% of the time!). We measure that <em>exact same broken server</em> with three tools — <strong>ApacheBench (<code>ab</code>, closed model)</strong>, a <strong>closed-loop Node client</strong>, and an <strong>open-loop Node client firing strictly on schedule at 200 RPS</strong> — then remove the 350 ms stall and re-measure with the open-loop client:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-1-5-coordinated-omission/01-coordinated-omission.mjs (Closed vs Open measurement)</span>
<span class="tok-comment">// CLOSED: waits for each reply before sending the next -&gt; omits traffic during server stalls</span>
while (performance.now() &lt; tEnd) {
  const r = await httpGet(&#39;/api/rooms&#39;);
  if (r.ok) latencies.push(r.ms);
}

<span class="tok-comment">// OPEN: fires strictly on schedule (every 5ms = 200 RPS) regardless of replies,</span>
<span class="tok-comment">// measuring full Response Time = completion time - scheduledAt</span>
for (let i = 0; i &lt; totalScheduled; i++) {
  const scheduledAt = tStart + i * intervalMs;
  const wait = scheduledAt - performance.now();
  if (wait &gt; 0) await new Promise((res) =&gt; setTimeout(res, wait));
  inFlight.push(
    httpGet(&#39;/api/rooms&#39;).then((r) =&gt; {
      if (r.ok) responseLatencies.push(performance.now() - scheduledAt);
    }),
  );
}</code></pre>

<p>Run Demo 1 on your machine:</p>
<pre><code class="language-bash">node chay/perf-1-5-coordinated-omission/01-coordinated-omission.mjs</code></pre>

<p>Real output measured on the authoring machine (macOS arm64, Node v26.8.1, separate server process on <code>127.0.0.1:19727</code>, single run — numbers on your machine will differ):</p>
<div class="out">Env: darwin arm64 | Node v26.8.1 | Server 127.0.0.1:19727 (separate process)
Fault in Cases 1-3: server freezes 350ms every 1000ms (frozen 35% of the time, single run)

=== COORDINATED OMISSION: SAME 350ms SERVER PAUSE, CLOSED vs OPEN TOOLS + AFTER FIX ===
Test Mode                            | Sent |  RPS  |   p50   |   p95   |   p99   |   max   | &gt;50ms
-------------------------------------+------+-------+---------+---------+---------+---------+------
1. ab -k -t 3 -c 4 (CLOSED)          | 2116 | 652.4 |     4ms |     5ms |     5ms |   355ms |   n/a
2. Node Closed (2 VUs, wait-&gt;send)   | 1005 | 334.8 |   4.0ms |   4.2ms |   4.4ms | 353.2ms |     6
3. Node Open (200 RPS fixed, BEFORE) |  560 | 200.0 |   3.9ms | 309.9ms | 348.5ms | 351.5ms |   155
4. Node Open (200 RPS fixed, AFTER)  |  560 | 200.0 |   3.6ms |   4.7ms |   5.5ms |   6.8ms |     0</div>

<p>Read Row 1, Row 2, and Row 3 side by side — this single table explains why teams pass load tests on Friday and crash on Monday:</p>
<ol>
<li><strong>Row 1 (<code>ab -k -t 3 -c 4</code>, CLOSED) &amp; Row 2 (<code>Node Closed</code>, 2 VUs):</strong> Even though the server was <em>completely dead for 350 ms out of every 1,000 ms</em>, <code>ab</code> reports <strong><code>p95 = 5 ms</code> and <code>p99 = 5 ms</code></strong>, and <code>Node Closed</code> reports <strong><code>p95 = 4.2 ms</code> and <code>p99 = 4.4 ms</code></strong>! Only the <code>max</code> column (<code>355 ms</code>) whispers that something went wrong. Why? Because <code>p99</code> of 1,005 samples skips the slowest ~10 samples (the top 1%); with only <strong>6 slow samples</strong> (<code>0.6%</code>) in flight during the three stalls, <code>p99</code> still falls in the fast region — a stall needs more than 1% slow samples before <code>p99</code> even notices!</li>
<li><strong>Row 3 (<code>Node Open</code>, 200 RPS fixed, BEFORE):</strong> Firing requests on an independent schedule reveals the brutal truth on the <em>exact same server</em>: <strong>155 out of 560 requests</strong> (<code>27.7%</code>!) waited over 50 ms behind the stalls. <strong><code>p95</code> explodes 74×</strong> (<code>4.2 → 309.9 ms</code>) and <strong><code>p99</code> explodes 79×</strong> (<code>4.4 → 348.5 ms</code>)!</li>
<li><strong>Row 4 (<code>Node Open</code>, 200 RPS fixed, AFTER removing the stall):</strong> Removing the synchronous 350 ms pause and re-running the identical open-model 200 RPS test drops <code>p95</code> from <strong><code>309.9 → 4.7 ms</code></strong>, <code>p99</code> from <strong><code>348.5 → 5.5 ms</code></strong>, and <code>&gt;50ms</code> count from <strong><code>155 → 0</code></strong>.</li>
</ol>

<p><strong>How to fix coordinated omission at the root (and how tools correct for it):</strong> Switching to an open-model tool is only half the lesson — Gil Tene&#39;s core measurement rule is to always compute latency as <strong><code>completion_time − intended_send_time</code></strong> (the scheduled arrival time, exactly like <code>performance.now() - scheduledAt</code> in Demo 1 above), rather than subtracting the <em>actual</em> send time after a pause. When a load generator or recorder itself gets delayed by a stall, Tene&#39;s <strong>HdrHistogram</strong> library provides <code>recordValueWithExpectedInterval(value, expectedInterval)</code> to compensate for coordinated omission by automatically backfilling ("filling in") the omitted samples at every missed interval so tail percentiles reflect true wait times. In HTTP benchmarking, <strong><code>wrk2</code></strong> is Gil Tene&#39;s modified version of <code>wrk</code> built specifically to hold a constant arrival rate and apply HdrHistogram coordinated-omission correction <em>(mentioned qualitatively here — neither HdrHistogram nor <code>wrk2</code> is installed or run in this lesson)</em>.</p>

<p>Note also that the <strong>closed model is not inherently wrong</strong>: it is the right model whenever real clients are a fixed pool of workers where each worker genuinely waits for a reply before starting its next request — such as internal batch jobs, fixed-size consumer pools, or a small team of agents. The rule is to <strong>match the load model to how real traffic arrives</strong> (we will compare open vs. closed workload design thoroughly in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-2-mo-dong">Lesson 2.2</a> when that lesson launches).</p>

<p>In production load testing with <strong>Grafana k6</strong>, you model open-Internet traffic by picking an <strong>arrival-rate executor</strong> (open model) instead of fixed VUs — we will study k6 executors in detail in Lesson 4.1 when that lesson launches. Here is the exact k6 syntax for reference <em>(not executed in this article — requires k6; the equivalent open-model behavior ran live in Demo 1 Row 3–4 above)</em>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// k6 open-model snippet (reference only — not executed here; requires k6 binary)</span>
import http from &#39;k6/http&#39;;

export const options = {
  scenarios: {
    open_steady_200rps: {
      executor: &#39;constant-arrival-rate&#39;,
      rate: 200,
      timeUnit: &#39;1s&#39;,
      duration: &#39;1m&#39;,
      preAllocatedVUs: 40,
      maxVUs: 200, <span class="tok-comment">// headroom so k6 does not drop iterations during a server pause</span>
    },
  },
  thresholds: {
    &#39;http_req_duration{expected_response:true}&#39;: [&#39;p(99)&lt;100&#39;],
  },
};

export default function () {
  http.get(&#39;http://127.0.0.1:19727/api/rooms&#39;);
}</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Trap — Certifying <code>p99</code> SLO compliance using ApacheBench (<code>ab</code>) or fixed-VU loops.</strong> ApacheBench is strictly a closed-model tool: each of its <code>-c</code> connections waits for a reply before sending the next request. Use <code>ab</code> for quick sanity checks or controlled before/after comparisons (as in Lesson 1.4), never as sole proof that your API&#39;s <code>p99</code> is immune to GC pauses, lock contention, or upstream hiccups. For open-Internet traffic, always validate tail latency with an open arrival-rate generator.</p></div>

<h3>2. When the load generator becomes the bottleneck (Demo 2)</h3>
<p>Imagine weighing a 12 kg watermelon on a kitchen scale that tops out at 5 kg. The needle freezes at 5 kg — and you mistakenly write down "watermelon = 5 kg." In load testing, the exact same mistake happens whenever <strong>the load generator itself saturates before the target server does</strong>. Your RPS chart hits a flat ceiling, client latency climbs, and your team spends three days optimizing the server when the server was sitting at <code>3% CPU</code> the entire time!</p>

<p>Four specific ways a load generator quietly chokes itself:</p>
<ol>
<li><strong>Generator CPU / event-loop saturation:</strong> Your load script parses huge JSON responses, hashes/signs payloads synchronously, runs heavy regex assertions, or writes verbose logs to disk on every request. The generator cannot fire on schedule, so requests start late and inflate <em>client-measured</em> latency even though the server replied in under 1 ms.</li>
<li><strong>Disabled HTTP Keep-Alive (ephemeral port &amp; <code>TIME_WAIT</code> exhaustion):</strong> Opening a fresh TCP connection for every single request burns CPU on TCP handshakes and rapidly consumes the client OS&#39;s finite <strong>ephemeral port</strong> pool (temporary client source ports, typically a few tens of thousands) as closed sockets sit in <code>TIME_WAIT</code> for tens of seconds, eventually triggering <code>EADDRNOTAVAIL</code> errors on the load machine.</li>
<li><strong>File descriptor limit (<code>ulimit -n</code>):</strong> Every open socket uses a file descriptor. On macOS or Linux defaults (sometimes as low as <code>256</code> or <code>1,024</code>), trying to open 2,000 concurrent connections fails inside the load tool with <code>EMFILE: too many open files</code>.</li>
<li><strong>Insufficient VUs or network bandwidth:</strong> In an open-model tool like k6, if <code>maxVUs</code> is too small when latency rises, the generator skips scheduled arrivals (<code>dropped_iterations &gt; 0</code>) and quietly degenerates back into a closed model!</li>
</ol>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Symptom on chart</span><span class="lz-v">RPS flattens early (e.g., stuck at 335 RPS instead of 400 RPS) while <strong>client-side <code>p99</code> explodes</strong>.</span></div>
<div class="lz-layer"><span class="lz-k">Check 1 · Server telemetry</span><span class="lz-v">Look at <strong>server-side <code>p99</code></strong> and <strong>server CPU%</strong>: if the server reports <code>&lt; 1 ms</code> and <code>&lt; 5% CPU</code> while the client sees <code>1,993 ms</code>, the server is innocent!</span></div>
<div class="lz-layer"><span class="lz-k">Check 2 · Load-gen USE</span><span class="lz-v">Inspect Row 4 of your <a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-4-use-red">Lesson 1.4</a> scorecard: load-gen CPU% (must stay <strong>&lt; 80%</strong>), generator event-loop lag, skipped/dropped iterations, and new TCP sockets opened per second.</span></div>
<div class="lz-layer"><span class="lz-k">Check 3 · Little&#39;s Law</span><span class="lz-v">Cross-check <code>L = λ × W</code> (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-2-thong-luong">Lesson 1.2</a>) and compare client-sent count against server-received count: a big gap exposes dropped iterations or proxy throttling.</span></div>
</div>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/api-design/learn?lessonSlug=api-8-2-mot-may">API &amp; System Design 8.2 — Measuring your API: a load test and the first real bottleneck</a>: you already saw how checking HTTP status codes catches fake "8,000 RPS" wins caused by fast <code>429</code> rate limits, and how Little&#39;s Law flags a client that cannot keep up. Here we go deeper into <strong>measuring the load generator&#39;s own CPU, skipped schedule slots, and TCP socket churn</strong> side by side with server telemetry.</p></div>

<p>Let us watch a broken load generator frame a completely healthy server in <code>chay/perf-1-5-coordinated-omission/02-loadgen-bottleneck.mjs</code>. The target server (<code>127.0.0.1:19728</code>, separate process) answers <code>/api/ping</code> in under <code>0.1 ms</code>. Against that <em>exact same healthy server</em> at an open target of <code>400 RPS</code> (800 planned requests in 2 seconds), we run three client setups: <strong>(A) CPU-saturated load generator</strong> doing synchronous crypto work per request, <strong>(B) Keep-Alive disabled</strong> opening a fresh TCP socket per request, and <strong>(C) Clean load generator with Keep-Alive</strong>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-1-5-coordinated-omission/02-loadgen-bottleneck.mjs (instrumenting the load generator itself)</span>
const cpu0 = process.cpuUsage();
const wall0 = performance.now();
<span class="tok-comment">// Case A simulates heavy synchronous client work (hashing/parsing/sync logging)</span>
if (heavyClient) {
  crypto.pbkdf2Sync(&#39;req-&#39; + i, &#39;salt-bench&#39;, 25000, 32, &#39;sha256&#39;);
}
<span class="tok-comment">// Count brand-new TCP sockets opened during the 2-second run</span>
req.on(&#39;socket&#39;, (sock) =&gt; {
  if (!seenSockets.has(sock)) { seenSockets.add(sock); newSockets++; }
});</code></pre>

<p>Run Demo 2 on your machine:</p>
<pre><code class="language-bash">node chay/perf-1-5-coordinated-omission/02-loadgen-bottleneck.mjs</code></pre>

<p>Real output measured on the authoring machine (macOS arm64, Node v26.8.1, healthy server on <code>127.0.0.1:19728</code>, Open 400 RPS target for 2.0 s, single run — numbers on your machine will differ):</p>
<div class="out">Env: darwin arm64 | Node v26.8.1 | Healthy server 127.0.0.1:19728
Target: Open 400 RPS for 2.0s (800 planned reqs) per case (single run)

=== LOAD GENERATOR SELF-CHECK: CLIENT METRICS vs SERVER METRICS ===
Scenario                         |  RPS  | Skip | Cli_p99 | Srv_p99 | GenCPU | SrvCPU | NewSock
---------------------------------+-------+------+---------+---------+--------+--------+--------
A. Heavy LoadGen (CPU saturated) | 323.5 |  144 | 1992.9ms |  0.04ms | 100.0% |   2.1% |      64
B. No Keep-Alive (new TCP/req)   | 400.5 |    0 |   1.6ms |  0.06ms |  12.6% |   5.9% |     800
C. Clean LoadGen + Keep-Alive    | 400.4 |    0 |   1.4ms |  0.07ms |   7.1% |   3.7% |       2</div>

<p>Look at the smoking guns in every row:</p>
<ul>
<li><strong>Row A (Heavy LoadGen):</strong> The client report screams disaster — RPS stuck at <code>323.5</code> (<code>144</code> scheduled requests skipped!) and <strong><code>Cli_p99 = 1,992.9 ms</code> (nearly 2 seconds!)</strong>. Now glance right: <strong><code>Srv_p99 = 0.04 ms</code></strong> and <strong><code>SrvCPU = 2.1%</code></strong>, while <strong><code>GenCPU = 100.0%</code></strong>! Every millisecond of that 2-second latency happened <em>inside the saturated load generator</em>, not on the server.</li>
<li><strong>Row B (No Keep-Alive):</strong> Even though 400 RPS succeeded for 2 seconds, look at the last column: <strong><code>NewSock = 800</code></strong> — 800 brand-new TCP connections opened in 2 seconds (24,000 sockets/minute!), raising client CPU from <code>7.1% → 12.6%</code> and server CPU from <code>3.7% → 5.9%</code> and risking ephemeral port exhaustion on any test lasting over a minute.</li>
<li><strong>Row C (Clean LoadGen + Keep-Alive):</strong> Removing heavy client work and enabling HTTP Keep-Alive restores the truth immediately: <code>400.4 RPS</code> achieved, <code>Skip = 0</code>, <code>Cli_p99</code> plunges <strong>~1,420×</strong> (<code>1,992.9 → 1.4 ms</code>), <code>GenCPU = 7.1%</code>, and <strong><code>NewSock = 2</code></strong> (just 2 reused TCP connections handled all 800 requests!).</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap — Running the load generator inside the same VPS or container as the target API.</strong> Never run k6 or <code>ab</code> on the same 6 GB VPS that hosts your Express + PostgreSQL + Redis containers: the load generator steals CPU cores, memory, and local sockets from the very server you are trying to measure. Always put the load generator on a separate machine (as designed in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-3-cai-lab">Lesson 0.3</a>) and monitor its CPU and dropped iterations alongside your target.</p></div>

<h3>3. Cold starts (JIT, empty caches, cold pools) — and the opposite trap: over-warmed 1-key benchmarks (Demo 3)</h3>
<p>When a restaurant opens its doors at 06:00, the stove is still heating up, the broth is not boiling yet, and the first few bowls take much longer than bowls served at 11:30. Software stacks behave identically during a <strong>cold start (khởi động nguội)</strong> — four layers start slow and warm up over the first seconds or minutes of traffic:</p>
<ol>
<li><strong>JIT compilation (Just-In-Time):</strong> Both <strong>V8 (Node.js)</strong> and the <strong>JVM (Java / Spring Boot)</strong> first run new code in an interpreter or baseline tier while collecting runtime type feedback, then compile hot functions into optimized machine code (V8 TurboFan / Maglev; JVM C1 → C2). Measuring round 1 measures the interpreter, not steady-state throughput. <em>(For deep JVM JIT internals and JMH benchmarking, see <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-1-5-jit">Java Core 1.5 — JIT Compiler</a> and <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-12-1-do-hieu-nang-dung">Java Core 12.1 — Measuring Performance Correctly</a>.)</em></li>
<li><strong>Empty application &amp; Redis caches:</strong> Right after a restart or flush, cache hit ratio is <code>0%</code> — every request misses and falls through to the database.</li>
<li><strong>Cold database &amp; OS disk buffers:</strong> On a freshly booted database, data pages sit on SSD/disk rather than RAM (PostgreSQL <code>shared_buffers</code> and the OS page cache), causing slower disk reads until working-set pages are cached in memory.</li>
<li><strong>Cold connection pools &amp; TCP/TLS handshakes:</strong> Lazy pools (Prisma, HikariCP) open TCP sockets, perform TLS/auth handshakes, and prepare statements on the first burst of requests.</li>
</ol>

<p>Because of warm-up, benchmarks lie in <strong>two opposite directions</strong>:</p>
<table>
<thead><tr><th>Benchmark State</th><th>What Happens</th><th>How It Lies to You</th><th>When You Actually Want It</th></tr></thead>
<tbody>
<tr><td><strong>1. Cold start (no warm-up discarded)</strong></td><td>JIT cold, Redis <code>0%</code> HIT, new TCP/DB sockets, cold disk pages</td><td><strong>Artificially bad <code>p99</code>:</strong> makes a fast steady-state API look broken because the first 30 seconds polluted the tail.</td><td>When specifically testing <strong>auto-scaling spin-up</strong>, container restarts, or post-deploy cold-cache spikes.</td></tr>
<tr><td><strong>2. Warm realistic (warm-up discarded + real key mix)</strong></td><td>JIT compiled, pools open, hot keys in Redis (e.g., 80% HIT), cold tail keys (20%) still hit DB</td><td><strong>Closest to real steady state:</strong> median reflects cache speed while <code>p95</code>/<code>p99</code> honestly show database MISS cost.</td><td><strong>Default choice</strong> for steady-state SLO load tests and before/after optimization comparisons.</td></tr>
<tr><td><strong>3. Over-warmed trap (1 static URL / 1 ID)</strong></td><td>Requesting <code>?cat=1</code> repeatedly ⇒ <code>100%</code> Redis/CDN HIT</td><td><strong>Artificially awesome <code>p99</code>:</strong> completely hides slow unindexed SQL queries and DB pool saturation!</td><td>Never for full-stack capacity planning (only if explicitly micro-benchmarking the cache layer alone).</td></tr>
</tbody>
</table>

<p>Let us measure <strong>both</strong> JIT warm-up (real V8 in Node.js + real JDK 21 JVM) and all three cache/connection states (using a live <strong>Node.js HTTP server</strong> on <code>127.0.0.1:19729</code>, a <strong>120,000-row SQLite database</strong> with no index on <code>category_id</code>, and a real <strong>Redis 8</strong> server on <code>127.0.0.1:19731</code>) in <code>chay/perf-1-5-coordinated-omission/03-cold-start-warmup.mjs</code>. <em>(Note: this script requires <code>cong-cu/redis-tam.mjs</code> created in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-3-cai-lab">Lesson 0.3</a>; the optional JDK 21 line runs automatically if OpenJDK 21 is present and is skipped cleanly if not.)</em></p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-1-5-coordinated-omission/03-cold-start-warmup.mjs (requires cong-cu/redis-tam.mjs from Lesson 0.3)</span>
<span class="tok-comment">// Phase 1: Cold start — empty Redis, fresh TCP sockets, 40 distinct categories (0% HIT)</span>
const cold = await measureWindow(Array.from({ length: 40 }, (_, i) =&gt; i + 1), true);

<span class="tok-comment">// Warm up 15 hot categories (1..15) into Redis</span>
await redis.flushall();
await measureWindow(Array.from({ length: 15 }, (_, i) =&gt; i + 1), false);

<span class="tok-comment">// Phase 2: Warm realistic — 80% hot keys (1..15) + 20% unique cold keys (51..74)</span>
const warmMix = Array.from({ length: 120 }, (_, i) =&gt; (i % 5 === 0 ? coldSeq++ : 1 + (i % 15)));
const warmReal = await measureWindow(warmMix, false);

<span class="tok-comment">// Phase 3: Over-warmed trap — hammering a single static key (?cat=1 -&gt; 100% HIT!)</span>
const overWarmed = await measureWindow(Array.from({ length: 120 }, () =&gt; 1), false);</code></pre>

<p>Run Demo 3 on your machine:</p>
<pre><code class="language-bash">node chay/perf-1-5-coordinated-omission/03-cold-start-warmup.mjs</code></pre>

<p>Real output measured on the authoring machine (macOS arm64, Node v26.8.1, OpenJDK 21.0.9, SQLite 120,000 rows, Redis 8.2.2, single run — numbers on your machine will differ):</p>
<div class="out">Env: darwin arm64 | Node v26.8.1 | SQLite (120k rows) + Redis 8 (:19731) + HTTP (:19729)
Single run — numbers on your machine will differ

=== PART A: JIT WARM-UP (COLD ROUND 1 vs WARM ROUND 20) ===
V8 (Node.js) : R1(cold)=0.31ms | R2=0.16ms | R5=0.16ms | R20(warm)=0.04ms
JVM (JDK 21) : R1=2.86ms | R2=1.06ms | R5=1.03ms | R20=1.04ms

=== PART B: CACHE &amp; CONNECTION STATE — COLD vs WARM REALISTIC vs OVER-WARMED (1-KEY TRAP) ===
Phase                                |  N  | CacheHIT |   p50   |   p95   |   p99   |   max
-------------------------------------+-----+----------+---------+---------+---------+--------
1. Cold start (empty Redis, no KA)   |  40 |     0.0% |   6.0ms |   7.1ms |  13.0ms |  13.0ms
2. Warm realistic (80/20 key mix)    | 120 |    80.0% |   0.3ms |   5.7ms |   6.0ms |   6.0ms
3. Over-warmed trap (single key=1)   | 120 |   100.0% |   0.2ms |   0.3ms |   0.3ms |   0.6ms</div>

<p>Look how dramatically the <em>exact same code</em> changes appearance across phases:</p>
<ul>
<li><strong>Part A (JIT warm-up):</strong> Here V8 runs 40 calls per round of <code>parseAndScore</code> (parsing a small JSON string plus a 500-iteration integer loop), while JVM runs 200 calls per round of <code>scoreBooking</code> (a 4,000-iteration <code>long</code> bitwise loop), each for 20 rounds. <strong>Do not compare V8 against JVM from these two lines</strong> (they execute different functions and loop counts) — <strong>only compare <code>R1</code> against <code>R20</code> within the same runtime</strong>: V8 dropped <strong>7.8×</strong> (<code>0.31 → 0.04 ms</code>) and JVM dropped <strong>2.75×</strong> (<code>2.86 → 1.04 ms</code>) once JIT compiled the hot loop! If you benchmark a Node.js or Java Spring Boot endpoint without discarding a warm-up period, you are measuring cold interpreter/baseline startup rather than steady-state execution.</li>
<li><strong>Part B (Cache &amp; connections):</strong>
  <ul>
  <li>In <strong>Phase 1 (Cold start)</strong>, three cold-start factors happen together: Redis is empty (<code>0.0% HIT</code>), Keep-Alive is disabled (every request opens a fresh TCP connection), and the server path/buffers start cold — yielding <code>p50 = 6.0 ms</code>, <code>p99 = 13.0 ms</code>.</li>
  <li>In <strong>Phase 2 (Warm realistic, 80/20 key mix, Keep-Alive on)</strong>, <code>p50</code> drops <strong>20×</strong> from <code>6.0 → 0.3 ms</code> — note carefully that this 20× drop is a <strong>combined effect</strong> (warm Redis cache at 80% HIT <em>plus</em> Keep-Alive TCP reuse and warmed-up code/buffers), so do <em>not</em> credit the entire 20× to Redis alone. At the same time, <code>p95 = 5.7 ms</code> and <code>p99 = 6.0 ms</code> <em>honestly expose</em> the cost of the 20% cache misses scanning 120,000 unindexed rows!</li>
  <li>In <strong>Phase 3 (Over-warmed single-key trap, Keep-Alive on)</strong>, comparing Phase 2 vs. Phase 3 isolates key diversity cleanly (both are warm with Keep-Alive enabled): hitting <code>?cat=1</code> repeatedly produces <code>100.0% HIT</code> and a gorgeous <strong><code>p99 = 0.3 ms</code></strong> — <strong>20× faster</strong> than realistic warm traffic (and <strong>43× faster</strong> than cold start), completely hiding the missing database index! (We will design realistic key distributions in Lesson 2.3 and measure cache cold/warm impact in depth in Lesson 9.4 when those lessons launch.)</li>
  </ul>
</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap — Benchmarking an endpoint with one hard-coded ID (<code>GET /api/rooms/1</code>) and declaring "our API handles 5,000 RPS at 0.3 ms p99!"</strong> A single fixed ID turns Redis, Cloudflare CDN, and PostgreSQL <code>shared_buffers</code> into a 100% cache-hit mirage. Always parameterize your load script with a realistic pool of IDs/queries (e.g., 80% hot / 20% long-tail cold keys) and separate your warm-up window from your measurement window.</p></div>

<h3>4. Measuring on a laptop running a browser, localhost illusions, and tiny samples (Demo 4)</h3>
<p>Every student has done this at least once before a project demo: you open VS Code, 35 Chrome tabs (YouTube, ChatGPT, Figma, Docs), Slack, and Docker Desktop on your laptop, then run a 20-request benchmark against <code>http://127.0.0.1:3000</code> and celebrate a "20% speedup" after tweaking one line of code. Four hidden factors destroy the honesty of laptop benchmarks:</p>
<ol>
<li><strong>Noisy neighbors (hàng xóm ồn ào):</strong> Background apps (browser tabs rendering video/JS, IDE indexers, Spotlight/antivirus scans, OS updates, or a second test running concurrently) preempt your server and load generator off CPU cores, injecting random latency spikes into <code>p95</code> and <code>p99</code>.</li>
<li><strong>Thermal throttling &amp; power mode:</strong> After 20–60 seconds of heavy load, a thin laptop heats up and silently lowers CPU clock frequency (or switches power profiles on battery vs. plugged in), making later runs mysteriously slower than earlier runs.</li>
<li><strong>The <code>127.0.0.1</code> loopback illusion:</strong> Traffic on localhost never touches a real NIC, Wi-Fi/4G router, TLS handshake, Cloudflare edge, or nginx reverse proxy. Round-trip time is <code>~0.05 ms</code> instead of <code>20–100 ms</code> over the real Internet — hiding chatty N+1 HTTP calls and large uncompressed JSON payloads.</li>
<li><strong>Tiny sample sizes (<code>N = 20</code>):</strong> Reporting <code>p99</code> on 20 requests is mathematically meaningless — 1% of 20 is <code>0.2</code> requests, so a <em>single</em> OS scheduler hiccup dictates both <code>p95</code> and <code>p99</code>! Even on a quiet machine, one run can catch a lone GC spike, which is why serious benchmarks run <strong>multiple interleaved rounds (A → B → A → B)</strong> and compare medians.</li>
</ol>

<p>Let us reproduce both <strong>noisy-laptop contention</strong> and the <strong>tiny-sample illusion</strong> on the <em>exact same untouched server code</em> in <code>chay/perf-1-5-coordinated-omission/04-noisy-laptop-and-variance.mjs</code> (separate server process on <code>127.0.0.1:19732</code>, Open 150 RPS). First we measure 3 consecutive runs (<code>N = 150</code> each) on a quiet machine; then we launch background CPU worker threads simulating a noisy laptop (40 Chrome tabs + Docker build) and repeat the exact same 3 runs; finally we compare two runs of the <strong>exact same code (A vs A)</strong> at a tiny noisy sample (<code>N = 20</code>) versus a larger quiet sample (<code>N = 1,000</code>):</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-1-5-coordinated-omission/04-noisy-laptop-and-variance.mjs (background CPU contention + A vs A check)</span>
const quietRuns = [];
for (let r = 1; r &lt;= 3; r++) quietRuns.push(await runOpenBatch(150, 150));

<span class="tok-comment">// Spawn background CPU workers across all cores (simulating browser tabs / parallel build / overlapping test)</span>
stopNoise = startNoisyNeighbors(os.availableParallelism());
const noisyRuns = [];
for (let r = 1; r &lt;= 3; r++) noisyRuns.push(await runOpenBatch(150, 150));

<span class="tok-comment">// Identical server code A vs A: tiny noisy sample (N=20) vs larger quiet sample (N=1000)</span>
const tinyA = await runOpenBatch(20, 150);
const tinyB = await runOpenBatch(20, 150);
await stopNoise();
const largerA = await runOpenBatch(1000, 150);
const largerB = await runOpenBatch(1000, 150);</code></pre>

<p>Run Demo 4 on your machine:</p>
<pre><code class="language-bash">node chay/perf-1-5-coordinated-omission/04-noisy-laptop-and-variance.mjs</code></pre>

<p>Real output measured on the authoring machine (macOS arm64, 10 CPU cores, Node v26.8.1, Open 150 RPS on identical server code, single run — numbers on your machine will differ):</p>
<div class="out">Env: darwin arm64 (10 CPU cores) | Node v26.8.1 | Server 127.0.0.1:19732
Workload: Open 150 RPS on identical server code (no code changes between runs, single run)

=== PART 1: QUIET MACHINE vs NOISY LAPTOP (BACKGROUND CPU CONTENTION) ===
Condition                        |   p50   |   p95   |   p99
---------------------------------+---------+---------+--------
Quiet machine - Run 1 (N=150)    |   1.5ms |   2.5ms |   3.2ms
Quiet machine - Run 2 (N=150)    |   1.6ms |   2.5ms |   2.9ms
Quiet machine - Run 3 (N=150)    |   1.7ms |   2.8ms |   3.4ms
Noisy laptop  - Run 1 (N=150)    |   3.2ms |  10.4ms |  16.4ms
Noisy laptop  - Run 2 (N=150)    |   2.9ms |  11.1ms |  14.3ms
Noisy laptop  - Run 3 (N=150)    |   2.7ms |   9.6ms |  14.2ms

=== PART 2: TINY SAMPLE (N=20, NOISY) vs LARGER SAMPLE (N=1000, QUIET) — IDENTICAL CODE A vs A ===
Tiny noisy    - Run A (N=20)     |   2.6ms |   4.0ms |   5.5ms
Tiny noisy    - Run B (N=20)     |   2.2ms |   4.0ms |   5.8ms
Larger quiet  - Run A (N=1000)   |   1.5ms |   2.5ms |   3.3ms
Larger quiet  - Run B (N=1000)   |   1.4ms |   2.5ms |   3.2ms</div>

<p>Look at <strong>three priceless real-world lessons</strong> hiding right inside that output:</p>
<ol>
<li><strong>Noisy neighbors inflate every percentile consistently:</strong> Without touching one line of server code, turning on background CPU contention pushed <code>p50</code> from <code>1.5–1.7 ms</code> to <code>2.7–3.2 ms</code>, pushed <code>p95</code> from <strong><code>2.5–2.8 ms</code></strong> up to <strong><code>9.6–11.1 ms</code> (~3.8–4.4× worse!)</strong>, and pushed the 3-run median <code>p99</code> from <strong><code>3.2 ms</code> to <code>14.3 ms</code> (~4.5× worse!)</strong>.</li>
<li><strong>Even <code>N = 150</code> is still small for <code>p99</code> — never trust a single run:</strong> Look closely at Part 1: at <code>N = 150</code>, <code>p99</code> rests on only <code>~1.5</code> samples (1% of 150). Even on the quiet machine, <code>p99</code> still wandered by <strong>~17%</strong> between Run 2 (<code>2.9 ms</code>) and Run 3 (<code>3.4 ms</code>) — and on the noisy machine it swung between <code>14.2 ms</code> and <code>16.4 ms</code> (while a single OS/GC hiccup on any run can spike <code>p99</code> much higher). That is why <code>N = 150</code> alone is too small for trustworthy <code>p99</code>: you need <strong>thousands of samples plus repeated runs</strong> summarized by median (<code>3.2 ms</code> quiet vs. <code>14.3 ms</code> noisy).</li>
<li><strong>Tiny samples fabricate fake differences and hide tail spikes — larger <code>N</code> and a quiet machine <em>reduce</em> variance, they do not eliminate it:</strong> In Part 2 on the <strong>exact same code</strong>, <code>Tiny noisy (N=20)</code> swung by <strong>~18% on <code>p50</code></strong> (<code>2.6 ms</code> vs. <code>2.2 ms</code>) and <code>5.5</code> vs. <code>5.8 ms</code> on <code>p99</code> — and worse, its <code>p95 = 4.0 ms</code> and <code>p99 = 5.5–5.8 ms</code> completely missed the <code>10–16 ms</code> noisy spikes seen at <code>N = 150</code> in Part 1 because 20 samples are too few to reliably sample the tail. Raising the sample size to <code>N = 1,000</code> on a quiet machine (<code>Larger quiet - Run A vs B</code>) tightened all three percentiles (<code>p50</code>: <code>1.5</code> vs. <code>1.4 ms</code>, <code>p95</code>: <code>2.5</code> vs. <code>2.5 ms</code>, <code>p99</code>: <code>3.3</code> vs. <code>3.2 ms</code>) — yet a small ~3–7% run-to-run wiggle still remains, proving that <strong>larger <code>N</code> and a quiet host reduce variance rather than eliminating it</strong>, which is why production comparisons pair <code>N &gt;= 1,000</code> with interleaved A-B-A runs.</li>
</ol>

<div class="note-ct"><strong>Real cuongthai.com lesson — overlapping tests nearly blamed the wrong culprit:</strong> While evaluating AI gateway models for cuongthai.com, an error (<code>Upstream stream ended without a terminal response event</code>) was nearly logged permanently as "this model is broken." Investigation revealed it was caused by <strong>load overlap</strong> — another benchmark was running concurrently on the same gateway; re-testing during a quiet window passed cleanly. Rule burned into cuongthai.com&#39;s operations: <strong>always check what else is running concurrently before blaming the code or model.</strong></div>

<p>Before you believe <em>any</em> benchmark — whether from your own laptop, a teammate&#39;s PR, or a vendor blog post — run it through this <strong>6-Point Benchmark Honesty Checklist</strong> (also see <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-15-8-benchmark">Operating Systems 15.6 — Honest Performance Measurement</a> for the OS-level perspective):</p>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Matching arrival model (no coordinated omission)</div><div class="lz-nsub">Does the tool match real traffic — open arrival-rate measuring <code>completion − intended_send_time</code> for public traffic (closed only for fixed worker pools)?</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Load generator self-check passed</div><div class="lz-nsub">Was the load generator on a separate host with CPU &lt; 80%, Keep-Alive enabled (unless testing new connections), and <code>dropped_iterations = 0</code>?</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Warm-up discarded + realistic data mix</div><div class="lz-nsub">Were JIT, pools, and buffers warmed up and excluded from the report — and did requests use realistic key diversity instead of 1 cached ID?</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Quiet environment + repeated A-B-A runs</div><div class="lz-nsub">Were background builds, browsers, and overlapping tests stopped? Were at least 3 runs (or interleaved A-B-A rounds) executed and summarized by median?</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Sufficient sample size + split 2xx / 5xx</div><div class="lz-nsub">Are there at least hundreds/thousands of samples for <code>p99</code> (never <code>N = 20</code>), with HTTP status codes checked and <code>2xx</code> latency separated from fast <code>4xx/5xx</code> errors?</div></div></div>
<div class="lz-node"><span class="lz-badge">6</span><div class="lz-nbody"><div class="lz-ntitle">Environment &amp; commit metadata recorded</div><div class="lz-nsub">Are exact commit SHA, hardware/CPU/RAM, dataset row count, concurrency/RPS, and timestamp logged so anyone can reproduce the result?</div></div></div>
</div>

<h3>5. "What if…?" scenarios, real outages and the attacker&#39;s angle</h3>
<p>Test your instincts against three real scenarios, documented incidents, and how attackers exploit blind spots left behind by dishonest benchmarks:</p>
<ul>
<li><strong>What if a vendor benchmark blog claims "Framework X is 10× faster than Express at 200,000 RPS" — what 3 questions should you ask immediately?</strong> (1) Was it measured on <code>127.0.0.1</code> returning a static <code>"Hello World"</code> with zero database/JSON/auth work (pure localhost mirage)? (2) Did they use a closed-loop tool that hid GC pauses via coordinated omission? (3) Did they check whether the load generator hit its own CPU limit on the competing framework or ran on the same box?</li>
<li><strong>What if you need to measure <em>true</em> cold-start latency (for instance, right after a rolling deploy or container restart on cuongthai.com)?</strong> Then <em>explicitly</em> design a cold-start test (fresh container, empty Redis, new connections) and label it <strong>"Cold-Start Profile"</strong> — never accidentally mix cold-start numbers into a steady-state benchmark or confuse the two!</li>
<li><strong>What if a metric looks fast at the protocol level yet feels broken to humans?</strong> On <strong>cuongthai.com</strong>, real gateway testing uncovered <strong>"fake streaming"</strong>: one LLM gateway delivered hundreds of SSE chunks within the <em>exact same millisecond</em> — protocol-level "time to stream" looked like streaming, yet users stared at a frozen blank screen until the full answer dumped all at once! Always verify that your metric actually reflects the user&#39;s real experience.</li>
</ul>

<p><strong>Real documented outages &amp; lessons when testing misses real-world load behavior:</strong></p>
<ul>
<li><strong>HealthCare.gov (01/10/2013):</strong> Launched on 01/10/2013 and suffered severe outages immediately upon opening. <em>Inferred load-testing takeaway (not an official investigation conclusion):</em> public launches face unpredictable real-world traffic, so isolated tests or polite closed loops can create false confidence before launch day.</li>
<li><strong>Ticketmaster — Taylor Swift Eras Tour presale (15/11/2022):</strong> Overloaded when demand surged abruptly at launch. <em>Illustrative example of the open-arrival model (not a claim about Ticketmaster&#39;s internal testing tools):</em> during sudden demand surges, users click on their own schedule rather than waiting for previous requests to finish, which is why open-arrival thinking matters for public-facing launches.</li>
<li><strong>cuongthai.com (overlapping benchmark false alarm &amp; 6 GB VPS build OOM):</strong> Running a second test concurrently made a healthy AI gateway look broken (<code>Upstream stream ended without a terminal response event</code>), and building Next.js concurrently on the same 6 GB VPS triggered Linux OOM killer (<code>exit 137</code>). Lesson: isolate what you measure from noisy neighbors and competing workloads!</li>
</ul>

<p><strong>The attacker&#39;s angle — Exploiting the exact blind spots of lying benchmarks:</strong></p>
<ul>
<li><strong>Attack 1 — Cache-busting against an "over-warmed 1-key" system:</strong> If you only benchmarked <code>GET /api/rooms?cat=1</code> (100% cache HIT, <code>0.3 ms</code>) and left your underlying SQL table unindexed (just like Demo 3), an attacker simply appends unique query strings (<code>?cat=991&amp;r=abc1</code>, <code>?cat=992&amp;r=abc2</code>) or requests cold long-tail IDs. Your hit ratio drops sharply toward <code>0%</code> (in a hypothetical cache-busting burst), and a small fraction of your benchmarked RPS can overload PostgreSQL!</li>
<li><strong>Attack 2 — Open-arrival burst against a system tested only with closed tools:</strong> Real-world traffic (everyday users, flash crowds, and many types of attacks) arrives on its own schedule without waiting for replies. Any periodic stall (GC pause, synchronous hash, lock) hidden by coordinated omission in a closed-loop <code>ab</code> test can build up queues and trigger timeouts under a real burst — as Demo 1 showed when open arrivals piled up behind the 350 ms pause.</li>
</ul>
<p><strong>Defenses:</strong> Always test with open arrival-rate generators, realistic hot/cold key distributions (and an explicit 0%-cache worst-case run to know your database&#39;s true floor), enforce query-parameter allowlists so random junk params cannot bypass CDN/Redis cache keys, and strictly obey the legal rule from <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-2-an-toan">Lesson 0.2</a> — only load test <code>127.0.0.1</code> or systems you own or have written authorization to test.</p>

<h3>How companies do this in practice</h3>
<p>Mature backend, SRE, and performance QA teams turn the Benchmark Honesty Checklist into standard engineering guardrails:</p>
<ol>
<li><strong>Dedicated load-generator instances + pre-approved test plan:</strong> Before any staging load test, the engineer gets a brief test plan approved (open arrival rate, warm-up window, steady-state window, SLO pass/fail thresholds, advance notice to staging users) and runs k6/Gatling from a <em>dedicated</em> load-generator machine whose CPU, memory, and <code>dropped_iterations</code> sit right on the Grafana dashboard.</li>
<li><strong>Mandatory warm-up exclusion &amp; A-B-A interleaving:</strong> CI microbenchmarks (like JMH for Java or tinybench for Node.js, covered in Lesson 12.3 when that lesson launches) and staging performance comparisons always discard the warm-up phase and run multiple interleaved rounds (<code>old → new → old → new</code>) so host drift or noisy cloud neighbors cannot invent fake wins.</li>
<li><strong>Before/After performance report with environment stamp:</strong> Every optimization PR sent to a tech lead includes the exact commit SHA, dataset size, workload model (open vs. closed), cache hit ratio, load-generator CPU%, and 3-run median <code>p50</code>/<code>p95</code>/<code>p99</code> — plus a lightweight smoke perf check in CI to flag regressions on every release.</li>
</ol>

<h3>What interviewers will ask</h3>
<ol>
<li><strong>[Intern / Fresher] "What is coordinated omission, and why can ApacheBench (<code>ab</code>) report a great <code>p99</code> even when the server freezes for 350 ms every second?"</strong><br>
<em>Model answer:</em> <strong>Coordinated omission</strong> (popularized by Gil Tene) happens when a closed-model load tool waits for a reply before sending the next request. Whenever the server stalls for 350 ms, the tool pauses sending too — so only the handful of requests already in flight record the stall, while all the requests that <em>would</em> have arrived during the freeze are omitted from the dataset. Because <code>p99</code> of 1,005 samples skips the slowest ~10 samples (top 1%), having only 6 stalled samples (<code>0.6%</code>) leaves <code>p95</code> and <code>p99</code> sitting in the fast <code>4–5 ms</code> region instead of exposing the <code>350 ms</code> pain.<br>
<em>Follow-up ("why?"):</em> "Is the closed model always wrong?" → No — a closed model is accurate when real callers are a fixed pool of workers where each worker waits for its reply before sending the next job (e.g., internal batch workers). Match the model to how real traffic arrives.<br>
<em>Common mistake:</em> Thinking coordinated omission is a bug inside the server or saying "just increase concurrency in <code>ab</code>" without understanding open vs. closed arrival timing.</li>

<li><strong>[Fresher → 1–2 years] "How do you fix coordinated omission — both when designing a new load test and when correcting measurements affected by stalls?"</strong><br>
<em>Model answer:</em> First, follow Gil Tene&#39;s core measurement rule: always compute latency as <strong><code>completion_time − intended_send_time</code></strong> (the scheduled arrival time), not <code>completion_time − actual_send_time</code>, using an open arrival-rate generator (such as k6 <code>constant-arrival-rate</code> with enough <code>maxVUs</code>, or <code>wrk2</code>). Second, if a stall delays the generator or recorder itself, use <strong>HdrHistogram</strong>&#39;s <code>recordValueWithExpectedInterval(value, expectedInterval)</code> to compensate for coordinated omission by automatically backfilling ("filling in") the omitted samples for every missed interval during the stall.<br>
<em>Follow-up ("why?"):</em> "Why does subtracting <code>actual_send_time</code> still lie even in a rate-limited loop?" → If the generator pauses for 300 ms behind a server stall and then sends the delayed request, subtracting <code>actual_send_time</code> measures only the 4 ms Service time and hides the 300 ms queue wait the user actually experienced.<br>
<em>Common mistake:</em> Only saying "switch to k6" without explaining intended-send-time latency calculation, <code>maxVUs</code> / <code>dropped_iterations</code>, or HdrHistogram&#39;s expected-interval correction.</li>

<li><strong>[Fresher → 1–2 years] "Your load test shows RPS flattening at 330 RPS and client <code>p99</code> jumping to 2 seconds, yet the server&#39;s own metrics show <code>2% CPU</code> and <code>0.03 ms</code> handler time. What is happening?"</strong><br>
<em>Model answer:</em> The <strong>load generator itself has become the bottleneck</strong> (or an intermediate proxy/firewall is throttling traffic before it reaches the server). I immediately check the load-generator self-check metrics: load-gen CPU% (likely pegged near 100% from heavy client-side work or logging), event-loop lag, skipped/dropped iterations, open file descriptors (<code>ulimit -n</code>), and TCP socket churn / <code>TIME_WAIT</code> exhaustion if Keep-Alive was disabled.<br>
<em>Follow-up ("why?"):</em> "How does disabling HTTP Keep-Alive break a load generator?" → Creating a brand-new TCP connection per request burns CPU on handshakes and rapidly exhausts the OS&#39;s ephemeral port pool as closed sockets linger in <code>TIME_WAIT</code>.<br>
<em>Common mistake:</em> Blindly scaling up the target API server or tuning PostgreSQL without ever checking the load generator&#39;s own CPU and socket metrics.</li>

<li><strong>[1–2 years] "A teammate benchmarked a new Redis caching layer by hammering <code>GET /api/products/1</code> and proudly reports <code>p99</code> dropped from <code>60 ms</code> to <code>0.3 ms</code>. What two benchmark traps should you challenge in PR review?"</strong><br>
<em>Model answer:</em> First, the <strong>over-warmed single-key trap</strong>: requesting one fixed ID guarantees a fake <code>100%</code> Redis hit rate and completely hides what happens on cache misses (unindexed SQL, DB pool wait, or cache stampede). Second, <strong>cold-start vs. steady-state realism</strong>: we must re-test with a realistic hot/cold key distribution (e.g., 80/20 drawn from production logs) after discarding a warm-up window, <em>plus</em> run a worst-case cold-cache test to confirm PostgreSQL still survives cache-busting traffic.<br>
<em>Follow-up ("why?"):</em> "Should we also discard the first few seconds when benchmarking Node.js or Spring Boot?" → Yes — V8 and JVM JIT compilers start in interpreter/baseline mode (and connection pools start cold), so mixing cold startup into steady-state percentiles distorts <code>p99</code>.<br>
<em>Common mistake:</em> Accepting a 100% cache-hit benchmark as proof of production capacity without testing miss paths or realistic key cardinality.</li>

<li><strong>[3+ years] "How do you design a trustworthy before/after performance experiment so noisy cloud neighbors, JIT warm-up, and sample variance cannot produce false conclusions?"</strong><br>
<em>Model answer:</em> I isolate the target and dedicated load generator on separate machines with no overlapping jobs; pin commit SHA, dataset size, and config; use an open arrival-rate model with realistic parameterized data; run and discard a fixed warm-up window (verifying JIT, pools, and expected cache hit ratio have stabilized); collect enough samples for stable <code>p99</code> (thousands of requests, <code>2xx</code> split from <code>4xx/5xx</code>); execute at least 3 <strong>interleaved A-B-A-B rounds</strong> comparing medians and variance; and verify load-generator self-check health (CPU &lt; 80%, <code>0</code> dropped iterations) before publishing the verdict.<br>
<em>Follow-up ("why?"):</em> "Why interleave A-B-A-B instead of running A three times then B three times?" → Interleaving cancels out time-dependent drift such as cloud noisy neighbors, thermal throttling, or background cron jobs that might only occur during the second half of the test.<br>
<em>Common mistake:</em> Running one short test of A on a laptop, editing code, running one short test of B while Docker or Chrome runs in the background, and declaring victory on a 10% difference.</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
<li>Run <code>node chay/perf-1-5-coordinated-omission/01-coordinated-omission.mjs</code>. Compare Row 1 (<code>ab</code>), Row 2 (<code>Node Closed</code>), and Row 3 (<code>Node Open BEFORE</code>): record the exact multiplier between closed <code>p99</code> and open <code>p99</code> on the same 350 ms server freeze, and verify Row 4 recovers after removing the freeze.</li>
<li>Run <code>node chay/perf-1-5-coordinated-omission/02-loadgen-bottleneck.mjs</code>. Note how Row A produces huge <code>Cli_p99</code> while <code>Srv_p99</code> stays near zero and <code>GenCPU</code> exceeds 90%, and compare <code>NewSock</code> between Row B (Keep-Alive off) and Row C (Keep-Alive on).</li>
<li>Run <code>node chay/perf-1-5-coordinated-omission/03-cold-start-warmup.mjs</code> (requires <code>cong-cu/redis-tam.mjs</code> from <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-3-cai-lab">Lesson 0.3</a>). Record the V8 warm-up ratio (<code>R1</code> vs <code>R20</code>) and compare <code>p99</code> across Cold start (<code>0% HIT</code>), Warm realistic (<code>80% HIT</code>), and Over-warmed single-key (<code>100% HIT</code>).</li>
<li>Run <code>node chay/perf-1-5-coordinated-omission/04-noisy-laptop-and-variance.mjs</code>. Compute the 3-run median of <code>p99</code> for Quiet vs. Noisy laptop at <code>N=150</code>, note the run-to-run drift even on a quiet machine at <code>N=150</code>, and compare how far apart the two identical-code <code>Tiny noisy (N=20)</code> runs drifted versus <code>Larger quiet (N=1000)</code>.</li>
<li>Open your <code>perf-log.md</code> notebook from <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-4-lab">Project Milestone 0</a> and append the <strong>6-Point Benchmark Honesty Checklist</strong> right above your One-Page Scorecard template so you verify every Chapter 1–14 test run before trusting its numbers.</li>
</ol>
<p><strong>Done when:</strong> You have real terminal outputs on your machine from all four scripts demonstrating coordinated omission (Demo 1), load-generator saturation and socket churn (Demo 2), JIT &amp; cold/warm/1-key cache distortion (Demo 3), noisy-laptop &amp; tiny-sample variance (Demo 4), and the 6-point checklist added to <code>perf-log.md</code>.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Coordinated omission</span><span class="v">Measurement bias (popularized by Gil Tene) where a closed-model load tool stops sending requests while the server is stalled, omitting slow samples and hiding tail latency.</span></div>
<div class="kv"><span class="k">Service time vs. Response time</span><span class="v">Service time starts when the tool sends a request; Response time starts when the user intended to send it on schedule (including queue wait during stalls).</span></div>
<div class="kv"><span class="k">Load generator bottleneck</span><span class="v">When the machine or script generating load saturates its own CPU, sockets, or VUs before the target server does, fabricating fake latency and RPS ceilings.</span></div>
<div class="kv"><span class="k">Ephemeral port / TIME_WAIT</span><span class="v">Short-lived client source ports used for outbound TCP connections; disabling Keep-Alive opens thousands of sockets that linger in <code>TIME_WAIT</code> and can exhaust ports.</span></div>
<div class="kv"><span class="k">Cold start &amp; Warm-up</span><span class="v">Initial slow phase when JIT compilers (V8/JVM), caches, DB buffers, and connection pools are cold; must be separated from steady-state measurements.</span></div>
<div class="kv"><span class="k">Over-warmed (1-key) trap</span><span class="v">Benchmarking one fixed URL/ID so caches hit 100%, completely masking unindexed database queries and true miss latency.</span></div>
<div class="kv"><span class="k">Noisy neighbor</span><span class="v">Competing background processes (browser tabs, builds, overlapping tests, co-located containers) stealing CPU/RAM and injecting unpredictable variance into <code>p95</code>/<code>p99</code>.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li><strong>Coordinated omission</strong> lets closed-model tools like <code>ab</code> report a spotless <code>p99 = 5 ms</code> even when a server freezes <code>350 ms</code> every second (Demo 1: <code>4.4 ms</code> closed vs <code>348.5 ms</code> open — a <strong>79× lie</strong> on the exact same server!). Fix it at the root by matching the arrival model to real traffic, measuring <code>completion − intended_send_time</code>, and using tools with HdrHistogram expected-interval correction (such as <code>wrk2</code>) or open-model executors (like k6).</li>
<li>Always audit the <strong>load generator itself</strong>: in Demo 2, a CPU-saturated client fabricated <code>Cli_p99 = 1,992.9 ms</code> (<code>Skip = 144</code>) while the server answered in <code>0.04 ms</code> at <code>2.1% CPU</code>, and disabling Keep-Alive churned <code>800</code> new TCP sockets in 2 seconds vs <code>2</code> reused sockets with Keep-Alive.</li>
<li>Respect <strong>warm-up and key diversity</strong>: JIT (compare <code>R1</code> vs <code>R20</code> within the same runtime, never V8 vs JVM across different functions) and combined cold-start factors (empty Redis + fresh TCP without Keep-Alive) inflate cold latency, while hammering a single key (<code>100% HIT, p99 = 0.3 ms</code> in Demo 3) hides unindexed database scans (<code>p99 = 6.0 ms</code> under realistic 80/20 traffic).</li>
<li>Never trust one short run on a busy laptop: Demo 4 showed background CPU contention multiplying <code>p95</code> by ~3.8–4.4× and median <code>p99</code> by ~4.5×, showed that even <code>N = 150</code> still drifts on <code>p99</code> (~17% quiet swing), and demonstrated that larger quiet samples (<code>N = 1,000</code>) plus repeated runs <em>reduce</em> variance rather than eliminating it.</li>
<li>Always run the <strong>6-Point Benchmark Honesty Checklist</strong> (open arrivals · load-gen self-check · warm-up + key mix · quiet A-B-A median · sufficient sample + split 2xx/5xx · metadata logged) before making any engineering decision.</li>
<li>Up next in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-6-lab">Lab 1.6 &amp; Project Milestone 1</a> (when that lab launches): putting all of Chapter 1 together — percentiles, Little&#39;s Law, saturation knee, RED/USE scorecard, and honest benchmarking on your LabFlow API!</li>
</ul>

<a class="link-card" href="https://grafana.com/docs/k6/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Grafana k6 Official Documentation</span><span class="lc-sub">Reference for open-model arrival-rate executors (constant-arrival-rate, ramping-arrival-rate), maxVUs, dropped_iterations, and threshold checks.</span></span>
</a>
<a class="link-card" href="https://httpd.apache.org/docs/2.4/programs/ab.html" target="_blank" rel="noopener">
  <span class="lc-ico">🧪</span>
  <span class="lc-body"><span class="lc-title">Apache HTTP Server Docs — ab (ApacheBench)</span><span class="lc-sub">Official options (-k Keep-Alive, -c concurrency, -t timelimit) and why understanding ab&#39;s closed concurrency model prevents misreading tail latency.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/monitoring-distributed-systems/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book — Monitoring Distributed Systems</span><span class="lc-sub">Why client-side vs. server-side latency, saturation, and split error tracking are essential to catch measurement blind spots.</span></span>
</a>
<a class="link-card" href="https://www.brendangregg.com/usemethod.html" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Brendan Gregg — The USE Method</span><span class="lc-sub">Apply the exact same Utilization, Saturation, and Errors checklist to your load generator machine so the tool never becomes the hidden bottleneck.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/en/learn/getting-started/profiling" target="_blank" rel="noopener">
  <span class="lc-ico">🟢</span>
  <span class="lc-body"><span class="lc-title">Node.js Official Guide — Profiling Node.js Applications</span><span class="lc-sub">Official guidance on V8 execution behavior, warm-up considerations, and profiling Node.js under realistic workloads.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 1 · Bài 1.5 · Đo cho đúng</span>
<h2>Coordinated omission và những cách phép đo nói dối: làm sao chắc chắn con số trước mắt bạn là sự thật</h2>
<p class="lead">Từ <a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-1-do-tre">Bài 1.1</a> đến <a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-4-use-red">Bài 1.4</a>, bạn đã biết đọc phân vị, kiểm chéo bằng định luật Little, tìm điểm gãy bão hoà và khoanh nút thắt bằng RED + USE. Nhưng bảng số liệu đẹp cỡ nào cũng vô nghĩa nếu <strong>chính phép đo đang nói dối bạn</strong>. Trong bài này, bạn sẽ tự tay tái hiện và bóc trần bốn cái bẫy benchmark kinh điển ngay trên máy mình: <strong>coordinated omission</strong> (bỏ sót có phối hợp — thuật ngữ Gil Tene phổ biến), <strong>máy phát tải tự thành nút thắt</strong>, <strong>khởi động nguội vs. cache "quá ấm" 1 khoá</strong>, và <strong>nhiễu khi đo trên laptop đang mở trình duyệt</strong> — rồi mang theo Danh sách kiểm 6 chốt chặn độ trung thực trước mọi lần chạy load test.</p>

<h3>1. Coordinated omission: vì sao công cụ "chờ phản hồi rồi mới gửi tiếp" giấu mất 99% nỗi đau (Demo 1)</h3>
<p>Quay lại <strong>quán phở giờ trưa</strong> quen thuộc. Giả sử nồi nước dùng điện của quán cứ mỗi tiếng lại nhảy aptomat tắt bếp suốt <strong>21 phút</strong> (tê liệt 35% cả buổi trưa!). Bạn thuê một người ghi sổ để đo xem khách chờ bao lâu — nhưng người này làm theo một luật kỳ quặc: <em>chỉ mở cửa cho khách mới bước vào khi người trước vừa ăn xong đứng dậy</em>. Thế là mỗi lần bếp mất điện 21 phút, chỉ có đúng 2 vị khách đang ngồi sẵn bên trong phải chờ 21 phút; người ghi sổ đóng cửa không cho ai vào thêm. Cuối buổi, sổ ghi chép hào hứng báo cáo: <em>"Trong 1.000 khách phục vụ hôm nay chỉ có 6 khách chờ lâu; 99% khách được ăn trong 4 phút!"</em> — trong khi ngoài cửa hàng trăm nhân viên văn phòng đang đứng xếp hàng dài phẫn nộ.</p>

<p>Đúng y hệt ảo giác đó là thứ <strong>Gil Tene</strong> (CTO của Azul) phổ biến với cái tên <strong>coordinated omission (bỏ sót có phối hợp)</strong> qua bài nói kinh điển <em>"How NOT to Measure Latency"</em>. Tên gọi mô tả thẳng bản chất: máy phát tải và hệ thống đang chậm vô tình <strong>phối hợp với nhau</strong> để <strong>bỏ sót</strong> không đo đúng những request lẽ ra phải đến trong lúc hệ thống bị đóng băng!</p>

<p>Để hiểu tận gốc, hãy tách bạch hai khái niệm thời gian mà người mới hay đánh đồng:</p>
<ul>
<li><strong>Service time (thời gian phục vụ — tính từ lúc công cụ gửi đi):</strong> bắt đầu bấm giờ khi công cụ gửi request và dừng khi nhận phản hồi. Nếu công cụ ngừng gửi trong lúc server bị treo, nó chẳng bao giờ ghi nhận thời gian chờ của những request lẽ ra phải đến trong lúc đó.</li>
<li><strong>Response time (thời gian phản hồi thật = thời gian xếp hàng chờ + thời gian phục vụ):</strong> bắt đầu bấm giờ ngay lúc người dùng thật <em>dự định bấm nút</em> theo nhịp đến tự nhiên, và kết thúc khi nhận xong câu trả lời. Ví dụ tính nhanh: nếu một request dự định gửi ở mốc <code>t = 100 ms</code>, bị trì hoãn tới <code>t = 350 ms</code> mới gửi đi sau đợt khựng, và nhận phản hồi xong lúc <code>t = 354 ms</code>, thì <strong>Service time</strong> chỉ là <code>354 − 350 = 4 ms</code>, còn <strong>Response time</strong> thật mà người dùng chịu là <code>354 − 100 = 254 ms</code>. Người dùng ngoài Internet <strong>không bao giờ</strong> đứng chờ bộ thu gom rác (GC) hay khoá bảng CSDL của bạn chạy xong rồi mới bấm "Đặt phòng lab".</li>
</ul>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1 · Khựng</span><span class="lz-t">Server đóng băng 350 ms</span><span class="lz-d">Một đợt dừng GC (Stop-The-World), lệnh đồng bộ chặn event loop hay khoá bảng làm server đứng hình 350 ms mỗi giây.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2 · Công cụ đóng</span><span class="lz-t">Máy phát ngừng gửi tiếp</span><span class="lz-d">Công cụ mô hình đóng như <code>ab</code> chờ phản hồi xong mới gửi request kế tiếp, nên chỉ có đúng 2–4 request đang bay dính đợt khựng.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3 · Bỏ sót</span><span class="lz-t">~70 mẫu chậm biến mất</span><span class="lz-d">Ở tốc độ 200 RPS, lẽ ra có ~70 request thật đến trong 350 ms đó và xếp hàng nối đuôi — công cụ đóng đã không gửi và không đo chúng.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4 · Xanh giả</span><span class="lz-t"><code>p95</code> và <code>p99</code> đẹp như mơ</span><span class="lz-d"><code>p99</code> của 1.005 mẫu bỏ qua ~10 mẫu chậm nhất (top 1%); chỉ có 6 mẫu dính khựng (<code>0,6%</code> &lt; 1%) nên <code>p99</code> vẫn rơi vào vùng nhanh <code>4–5 ms</code> dù người dùng thật chờ tới <code>350 ms</code>!</span></div>
</div>

<p>Hãy tự tay chứng minh điều này trên máy bạn trong <code>chay/perf-1-5-coordinated-omission/01-coordinated-omission.mjs</code>. Một máy chủ HTTP Node.js chạy tiến trình con riêng (<code>127.0.0.1:19727</code>) bình thường trả lời <code>/api/rooms</code> chỉ trong <code>~3 ms</code>, <strong>nhưng cứ mỗi <code>1.000 ms</code> lại đóng băng event loop suốt <code>350 ms</code></strong> (chết đứng 35% thời gian!). Ta đo <em>chính xác cùng một server hỏng đó</em> bằng ba cách — <strong>ApacheBench (<code>ab</code>, mô hình đóng)</strong>, <strong>máy tạo tải Node mô hình đóng</strong>, và <strong>máy tạo tải Node mô hình mở bắn đúng lịch 200 RPS</strong> — rồi sửa lỗi (bỏ đợt khựng 350 ms) và đo lại bằng đúng máy tạo tải mô hình mở:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-1-5-coordinated-omission/01-coordinated-omission.mjs (So sánh đo Đóng vs Mở)</span>
<span class="tok-comment">// MÔ HÌNH ĐÓNG: chờ phản hồi xong mới gửi tiếp -&gt; bỏ sót tải trong lúc server khựng</span>
while (performance.now() &lt; tEnd) {
  const r = await httpGet(&#39;/api/rooms&#39;);
  if (r.ok) latencies.push(r.ms);
}

<span class="tok-comment">// MÔ HÌNH MỞ: bắn đúng lịch cố định (mỗi 5ms = 200 RPS) bất kể phản hồi đã về chưa,</span>
<span class="tok-comment">// đo trọn Response Time = thời điểm xong - thời điểm đến theo lịch (scheduledAt)</span>
for (let i = 0; i &lt; totalScheduled; i++) {
  const scheduledAt = tStart + i * intervalMs;
  const wait = scheduledAt - performance.now();
  if (wait &gt; 0) await new Promise((res) =&gt; setTimeout(res, wait));
  inFlight.push(
    httpGet(&#39;/api/rooms&#39;).then((r) =&gt; {
      if (r.ok) responseLatencies.push(performance.now() - scheduledAt);
    }),
  );
}</code></pre>

<p>Chạy Demo 1 trên máy bạn:</p>
<pre><code class="language-bash">node chay/perf-1-5-coordinated-omission/01-coordinated-omission.mjs</code></pre>

<p>Output thật đo trên máy soạn (macOS arm64, Node v26.8.1, server tiến trình riêng <code>127.0.0.1:19727</code>, một lần chạy — máy bạn sẽ khác):</p>
<div class="out">Env: darwin arm64 | Node v26.8.1 | Server 127.0.0.1:19727 (separate process)
Fault in Cases 1-3: server freezes 350ms every 1000ms (frozen 35% of the time, single run)

=== COORDINATED OMISSION: SAME 350ms SERVER PAUSE, CLOSED vs OPEN TOOLS + AFTER FIX ===
Test Mode                            | Sent |  RPS  |   p50   |   p95   |   p99   |   max   | &gt;50ms
-------------------------------------+------+-------+---------+---------+---------+---------+------
1. ab -k -t 3 -c 4 (CLOSED)          | 2116 | 652.4 |     4ms |     5ms |     5ms |   355ms |   n/a
2. Node Closed (2 VUs, wait-&gt;send)   | 1005 | 334.8 |   4.0ms |   4.2ms |   4.4ms | 353.2ms |     6
3. Node Open (200 RPS fixed, BEFORE) |  560 | 200.0 |   3.9ms | 309.9ms | 348.5ms | 351.5ms |   155
4. Node Open (200 RPS fixed, AFTER)  |  560 | 200.0 |   3.6ms |   4.7ms |   5.5ms |   6.8ms |     0</div>

<p>Đặt Dòng 1, Dòng 2 và Dòng 3 cạnh nhau — chỉ một bảng này giải thích vì sao nhiều đội pass load test thứ Sáu mà sập web sáng thứ Hai:</p>
<ol>
<li><strong>Dòng 1 (<code>ab -k -t 3 -c 4</code>, ĐÓNG) &amp; Dòng 2 (<code>Node Closed</code>, 2 VU):</strong> Dù server <em>đứng hình hoàn toàn 350 ms trên mỗi 1.000 ms</em>, <code>ab</code> vẫn báo <strong><code>p95 = 5 ms</code> và <code>p99 = 5 ms</code></strong>, còn <code>Node Closed</code> báo <strong><code>p95 = 4,2 ms</code> và <code>p99 = 4,4 ms</code></strong>! Chỉ duy nhất cột <code>max</code> (<code>355 ms</code>) lén nhắc có chuyện. Tại sao? Bởi <code>p99</code> của 1.005 mẫu bỏ qua ~10 mẫu chậm nhất (top 1%); chỉ có <strong>6 mẫu chậm</strong> (<code>0,6%</code>) đang bay lúc ba đợt khựng xảy ra nên <code>p99</code> vẫn rơi vào vùng nhanh — phải có hơn 1% mẫu chậm thì <code>p99</code> mới bắt đầu lộ!</li>
<li><strong>Dòng 3 (<code>Node Open</code>, cố định 200 RPS, TRƯỚC KHI SỬA):</strong> Khi bắn request theo lịch độc lập, sự thật phũ phàng hiện nguyên hình trên <em>chính server đó</em>: tới <strong>155 trên 560 request</strong> (<code>27,7%</code>!) phải chờ trên 50 ms sau lưng các đợt khựng. <strong><code>p95</code> vọt gấp 74 lần</strong> (<code>4,2 → 309,9 ms</code>) và <strong><code>p99</code> vọt gấp 79 lần</strong> (<code>4,4 → 348,5 ms</code>)!</li>
<li><strong>Dòng 4 (<code>Node Open</code>, cố định 200 RPS, SAU KHI SỬA):</strong> Bỏ đoạn khựng đồng bộ 350 ms rồi đo lại bằng đúng máy tạo tải mô hình mở 200 RPS: <code>p95</code> tụt từ <strong><code>309,9 → 4,7 ms</code></strong>, <code>p99</code> tụt từ <strong><code>348,5 → 5,5 ms</code></strong>, và số request <code>&gt;50 ms</code> về thẳng <strong><code>155 → 0</code></strong>.</li>
</ol>

<p><strong>Cách sửa tận gốc coordinated omission (và cách công cụ hiệu chỉnh số đo):</strong> Đổi sang công cụ mô hình mở chỉ là một nửa câu chuyện — nguyên tắc cốt lõi Gil Tene khuyên là luôn tính độ trễ bằng <strong><code>thời_điểm_hoàn_tất − thời_điểm_dự_định_gửi</code></strong> (<code>completion − intended_send_time</code>, chính là dòng <code>performance.now() - scheduledAt</code> trong Demo 1 phía trên), chứ không trừ thời điểm <em>thực gửi</em> sau khi đã bị trì hoãn. Khi chính máy phát tải hoặc bộ ghi bị chậm nhịp vì khựng, thư viện <strong>HdrHistogram</strong> (cũng do Gil Tene tạo ra) có hàm <code>recordValueWithExpectedInterval(value, expectedInterval)</code> để hiệu chỉnh coordinated omission bằng cách tự động "điền bù" các mẫu bị bỏ sót theo khoảng đến kỳ vọng (expected interval), giúp phân vị đuôi phản ánh đúng thời gian chờ thật. Trong đo HTTP, <strong><code>wrk2</code></strong> là bản sửa từ <code>wrk</code> nhằm giữ thông lượng cố định và áp dụng hiệu chỉnh coordinated omission bằng HdrHistogram <em>(nêu định tính — không cài hay chạy HdrHistogram và <code>wrk2</code> trong bài này)</em>.</p>

<p>Lưu ý quan trọng: <strong>mô hình đóng không sai tự thân</strong>. Nó hoàn toàn đúng khi client thật là một tập worker cố định mà từng worker thật sự chờ phản hồi xong rồi mới gửi việc kế tiếp — ví dụ hàng đợi job nội bộ với pool worker cố định, tiến trình đồng bộ theo lô (batch), hay tổng đài có số nhân viên cố định. Nguyên tắc là <strong>chọn mô hình tải khớp với cách lưu lượng thật đến hệ thống</strong> (ta sẽ học kỹ cách đối chiếu mô hình mở vs. đóng ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-2-mo-dong">Bài 2.2</a> khi bài ra mắt).</p>

<p>Khi đi làm với <strong>Grafana k6</strong>, để mô phỏng lưu lượng Internet mở bạn chọn bộ thực thi theo nhịp đến (<strong>arrival-rate executor</strong> — mô hình mở) thay vì cố định số VU — ta sẽ học kỹ các executor của k6 ở Bài 4.1 khi bài ra mắt. Dưới đây là cú pháp k6 chuẩn để bạn tham khảo <em>(đoạn này không chạy trong bài — cần cài k6; hành vi mô hình mở tương đương đã chạy thật ở Demo 1 Dòng 3–4 phía trên)</em>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Kịch bản k6 mô hình mở (chỉ tham khảo — không chạy trong bài vì cần k6)</span>
import http from &#39;k6/http&#39;;

export const options = {
  scenarios: {
    open_steady_200rps: {
      executor: &#39;constant-arrival-rate&#39;,
      rate: 200,
      timeUnit: &#39;1s&#39;,
      duration: &#39;1m&#39;,
      preAllocatedVUs: 40,
      maxVUs: 200, <span class="tok-comment">// dự phòng VU để k6 không bỏ lỡ nhịp khi server khựng</span>
    },
  },
  thresholds: {
    &#39;http_req_duration{expected_response:true}&#39;: [&#39;p(99)&lt;100&#39;],
  },
};

export default function () {
  http.get(&#39;http://127.0.0.1:19727/api/rooms&#39;);
}</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Dùng ApacheBench (<code>ab</code>) hoặc vòng lặp cố định số VU để chứng nhận đạt SLO <code>p99</code>.</strong> <code>ab</code> là công cụ mô hình đóng thuần tuý: mỗi kết nối trong <code>-c</code> đều chờ phản hồi xong rồi mới gửi tiếp. Hãy dùng <code>ab</code> cho kiểm tra nhanh hoặc so sánh trước/sau có kiểm soát (như ở Bài 1.4), tuyệt đối đừng coi <code>ab</code> là bằng chứng duy nhất rằng <code>p99</code> API của bạn miễn nhiễm với dừng GC, khoá CSDL hay khựng mạng. Với lưu lượng Internet mở, luôn kiểm đuôi độ trễ bằng máy tạo tải mô hình mở.</p></div>

<h3>2. Máy phát tải tự thành nút thắt: khi cái cân bị gãy mà bạn cứ mổ xẻ con cá (Demo 2)</h3>
<p>Hãy tưởng tượng bạn mang cái cân tiểu ly tối đa 5 kg đi cân quả dưa hấu 12 kg. Kim cân kịch trần ở vạch 5 kg — rồi bạn hí hửng ghi sổ "quả dưa nặng 5 kg". Trong load testing, chuyện y hệt xảy ra khi <strong>chính máy phát tải bị bão hoà trước cả máy chủ mục tiêu</strong>. Đồ thị RPS nằm ngang ở một mức trần, độ trễ phía client tăng vọt, và cả nhóm mất ba ngày mổ xẻ tối ưu backend trong khi server mục tiêu ngồi chơi ở mức <code>3% CPU</code> suốt cả buổi!</p>

<p>Bốn cách quen thuộc khiến máy phát tải tự bóp nghẽn chính mình:</p>
<ol>
<li><strong>Bão hoà CPU / event loop ngay trên máy phát:</strong> Kịch bản đo tự parse JSON khổng lồ, băm/ký dữ liệu đồng bộ, chạy regex nặng hoặc ghi log chi tiết ra đĩa trên từng request. Máy phát không kịp bắn đúng lịch, các request xuất phát trễ nên <em>độ trễ đo ở phía client</em> phình to dù server trả lời trong chưa tới 1 ms.</li>
<li><strong>Tắt HTTP Keep-Alive (cạn cổng tạm ephemeral port &amp; tràn <code>TIME_WAIT</code>):</strong> Mở một kết nối TCP mới cho từng request vừa đốt CPU bắt tay TCP vừa nhanh chóng vét cạn tập <strong>cổng tạm (ephemeral port — cổng nguồn phía client</strong>, thường chỉ vài chục nghìn cổng) vì các socket vừa đóng còn nằm chờ trong trạng thái <code>TIME_WAIT</code> hàng chục giây, cuối cùng bắn lỗi <code>EADDRNOTAVAIL</code> ngay trên máy phát tải.</li>
<li><strong>Đụng trần file descriptor (<code>ulimit -n</code>):</strong> Mỗi kết nối socket mở là một file descriptor (bộ mô tả tệp). Ở giới hạn mặc định trên macOS hoặc Linux (có nơi chỉ <code>256</code> hoặc <code>1.024</code>), mở 2.000 kết nối đồng thời sẽ gãy ngay trong công cụ đo với lỗi <code>EMFILE: too many open files</code>.</li>
<li><strong>Thiếu VU hoặc nghẽn băng thông mạng:</strong> Trong công cụ mô hình mở như k6, nếu đặt <code>maxVUs</code> quá nhỏ lúc độ trễ tăng, máy phát bỏ qua các nhịp đến theo lịch (<code>dropped_iterations &gt; 0</code>) và âm thầm trượt ngược về mô hình đóng!</li>
</ol>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Triệu chứng trên biểu đồ</span><span class="lz-v">RPS chạm trần sớm (vd kẹt ở 335 RPS thay vì 400 RPS) trong khi <strong><code>p99</code> phía client vọt cao</strong>.</span></div>
<div class="lz-layer"><span class="lz-k">Kiểm 1 · Số liệu phía server</span><span class="lz-v">Nhìn <strong><code>p99</code> đo bên trong server</strong> và <strong>CPU% của server</strong>: nếu server báo <code>&lt; 1 ms</code> và <code>&lt; 5% CPU</code> mà client thấy <code>1.993 ms</code>, server hoàn toàn vô tội!</span></div>
<div class="lz-layer"><span class="lz-k">Kiểm 2 · USE máy phát tải</span><span class="lz-v">Xem Hàng 4 của bảng một trang <a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-4-use-red">Bài 1.4</a>: CPU máy phát (phải giữ <strong>&lt; 80%</strong>), event loop lag của máy phát, số lượt bị bỏ qua (<code>Skip</code> / <code>dropped_iterations</code>), và số socket TCP mở mới mỗi giây.</span></div>
<div class="lz-layer"><span class="lz-k">Kiểm 3 · Định luật Little</span><span class="lz-v">Kiểm chéo <code>L = λ × W</code> (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-2-thong-luong">Bài 1.2</a>) và so tổng số request client gửi với tổng số server nhận: chênh lệch lớn sẽ lật tẩy lỗi rơi lượt hoặc proxy chặn giữa đường.</span></div>
</div>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/api-design/learn?lessonSlug=api-8-2-mot-may">API &amp; System Design 8.2 — Đo API của bạn: một bài test tải, và nút thắt thật đầu tiên</a>: bạn đã biết cách đọc mã trạng thái HTTP để lật tẩy bẫy "8.000 RPS" giả do dính giới hạn <code>429</code> trả nhanh, và dùng định luật Little để phát hiện client không theo kịp. Bài này đi sâu hơn vào <strong>tự đo CPU, số nhịp bị bỏ lỡ và tốc độ đốt socket TCP của chính máy phát tải</strong> đặt cạnh số liệu phía server.</p></div>

<p>Hãy xem tận mắt một máy phát tải nghẽn đổ oan cho một server cực khoẻ trong <code>chay/perf-1-5-coordinated-omission/02-loadgen-bottleneck.mjs</code>. Server mục tiêu (<code>127.0.0.1:19728</code>, tiến trình con riêng) trả <code>/api/ping</code> trong dưới <code>0,1 ms</code>. Bắn vào <em>cùng một server khoẻ đó</em> với mục tiêu mô hình mở <code>400 RPS</code> (800 request dự kiến trong 2 giây) bằng ba cấu hình client: <strong>(A) Máy phát tải nghẽn CPU</strong> vì tự làm việc băm đồng bộ trên từng request, <strong>(B) Tắt Keep-Alive</strong> mở socket TCP mới cho mỗi request, và <strong>(C) Máy phát tải sạch có Keep-Alive</strong>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-1-5-coordinated-omission/02-loadgen-bottleneck.mjs (tự đo chính máy phát tải)</span>
const cpu0 = process.cpuUsage();
const wall0 = performance.now();
<span class="tok-comment">// Ca A mô phỏng máy phát tự làm việc đồng bộ nặng (băm/parse JSON lớn/ghi log đồng bộ)</span>
if (heavyClient) {
  crypto.pbkdf2Sync(&#39;req-&#39; + i, &#39;salt-bench&#39;, 25000, 32, &#39;sha256&#39;);
}
<span class="tok-comment">// Đếm số socket TCP mở MỚI hoàn toàn trong cửa sổ 2 giây</span>
req.on(&#39;socket&#39;, (sock) =&gt; {
  if (!seenSockets.has(sock)) { seenSockets.add(sock); newSockets++; }
});</code></pre>

<p>Chạy Demo 2 trên máy bạn:</p>
<pre><code class="language-bash">node chay/perf-1-5-coordinated-omission/02-loadgen-bottleneck.mjs</code></pre>

<p>Output thật đo trên máy soạn (macOS arm64, Node v26.8.1, server khoẻ trên <code>127.0.0.1:19728</code>, mục tiêu Open 400 RPS trong 2,0 giây, một lần chạy — máy bạn sẽ khác):</p>
<div class="out">Env: darwin arm64 | Node v26.8.1 | Healthy server 127.0.0.1:19728
Target: Open 400 RPS for 2.0s (800 planned reqs) per case (single run)

=== LOAD GENERATOR SELF-CHECK: CLIENT METRICS vs SERVER METRICS ===
Scenario                         |  RPS  | Skip | Cli_p99 | Srv_p99 | GenCPU | SrvCPU | NewSock
---------------------------------+-------+------+---------+---------+--------+--------+--------
A. Heavy LoadGen (CPU saturated) | 323.5 |  144 | 1992.9ms |  0.04ms | 100.0% |   2.1% |      64
B. No Keep-Alive (new TCP/req)   | 400.5 |    0 |   1.6ms |  0.06ms |  12.6% |   5.9% |     800
C. Clean LoadGen + Keep-Alive    | 400.4 |    0 |   1.4ms |  0.07ms |   7.1% |   3.7% |       2</div>

<p>Nhìn dấu vân tay vạch mặt kẻ gian ở từng dòng:</p>
<ul>
<li><strong>Dòng A (Heavy LoadGen):</strong> Báo cáo phía client trông như thảm hoạ — RPS kẹt cứng ở <code>323,5</code> (<code>144</code> request theo lịch bị bỏ lỡ không kịp gửi!) và <strong><code>Cli_p99 = 1.992,9 ms</code> (gần 2 giây!)</strong>. Giờ liếc sang bên phải: <strong><code>Srv_p99 = 0,04 ms</code></strong> và <strong><code>SrvCPU = 2,1%</code></strong>, trong khi <strong><code>GenCPU = 100,0%</code></strong>! Toàn bộ gần 2 giây chậm đó xảy ra <em>ngay bên trong máy phát tải đã kiệt sức</em>, không dính gì tới server.</li>
<li><strong>Dòng B (No Keep-Alive):</strong> Dù đạt đủ 400 RPS trong 2 giây ngắn, hãy nhìn cột cuối cùng: <strong><code>NewSock = 800</code></strong> — 800 kết nối TCP mở mới hoàn toàn chỉ trong 2 giây (tương đương 24.000 socket mỗi phút!), làm CPU client tăng từ <code>7,1% → 12,6%</code>, CPU server tăng từ <code>3,7% → 5,9%</code> và dễ chạm trần cạn ephemeral port nếu kéo dài quá 1 phút.</li>
<li><strong>Dòng C (Clean LoadGen + Keep-Alive):</strong> Gỡ bỏ việc nặng phía client và bật HTTP Keep-Alive trả lại sự thật ngay tức khắc: đạt đủ <code>400,4 RPS</code>, <code>Skip = 0</code>, <code>Cli_p99</code> tụt <strong>~1.420 lần</strong> (<code>1.992,9 → 1,4 ms</code>), <code>GenCPU = 7,1%</code>, và <strong><code>NewSock = 2</code></strong> (chỉ dùng đúng 2 kết nối TCP tái sử dụng cho cả 800 request!).</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Chạy máy phát tải ngay trong cùng VPS hoặc container với API mục tiêu.</strong> Đừng bao giờ chạy k6 hay <code>ab</code> trên chính chiếc VPS 6 GB đang gánh Express + PostgreSQL + Redis: máy phát tải sẽ giành CPU, RAM và socket cục bộ với chính máy chủ bạn đang đo. Luôn tách máy phát tải ra máy riêng (như thiết kế ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-3-cai-lab">Bài 0.3</a>) và đặt CPU + <code>dropped_iterations</code> của nó ngay trên bảng theo dõi.</p></div>

<h3>3. Khởi động nguội (JIT, cache rỗng, pool nguội) — và bẫy ngược lại: quá ấm vì chỉ đo 1 khoá (Demo 3)</h3>
<p>Khi quán phở vừa mở cửa lúc 06:00 sáng, bếp còn đang hâm nồi, nước chưa sôi kỹ, nên vài bát đầu tiên luôn lâu hơn hẳn bát phục vụ lúc 11:30 trưa. Hệ thống phần mềm cũng trải qua đúng giai đoạn <strong>khởi động nguội (cold start)</strong> như vậy ở bốn tầng:</p>
<ol>
<li><strong>Biên dịch JIT (Just-In-Time — biên dịch lúc chạy):</strong> Cả <strong>V8 (Node.js)</strong> lẫn <strong>JVM (Java / Spring Boot)</strong> đều chạy mã mới qua trình thông dịch (interpreter) hoặc tầng nền tảng trước để thu thập thông tin kiểu dữ liệu, rồi mới biên dịch các hàm nóng sang mã máy tối ưu (V8 TurboFan / Maglev; JVM tầng C1 → C2). Nếu đo ngay lượt đầu tiên, bạn đang đo trình thông dịch chứ không phải tốc độ chạy ổn định. <em>(Để tìm hiểu sâu cơ chế JIT của JVM và benchmark bằng JMH, bạn có thể đọc thêm <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-1-5-jit">Java Core 1.5 — Trình biên dịch JIT</a> và <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-12-1-do-hieu-nang-dung">Java Core 12.1 — Đo hiệu năng đúng</a>.)</em></li>
<li><strong>Cache ứng dụng và Redis rỗng:</strong> Ngay sau khi khởi động lại hoặc xoá cache, tỉ lệ trúng cache là <code>0%</code> — mọi request đều trượt (<code>MISS</code>) và dội thẳng xuống cơ sở dữ liệu.</li>
<li><strong>Bộ đệm đĩa của CSDL và hệ điều hành còn nguội:</strong> Khi CSDL mới khởi động, trang dữ liệu còn nằm trên ổ đĩa chứ chưa lên RAM (<code>shared_buffers</code> của PostgreSQL và page cache của OS), khiến các câu truy vấn đầu phải đọc đĩa chậm hơn.</li>
<li><strong>Connection pool và bắt tay TCP/TLS còn nguội:</strong> Các pool lười (Prisma, HikariCP) chỉ mở kết nối TCP, bắt tay TLS/xác thực và chuẩn bị câu lệnh ở loạt request đầu tiên.</li>
</ol>

<p>Vì hiệu ứng làm nóng này, phép đo có thể nói dối theo <strong>hai thái cực trái ngược nhau</strong>:</p>
<table>
<thead><tr><th>Trạng thái lúc đo</th><th>Chuyện gì đang xảy ra</th><th>Nó nói dối bạn kiểu gì</th><th>Khi nào CỐ Ý cần đo trạng thái này</th></tr></thead>
<tbody>
<tr><td><strong>1. Khởi động nguội (không cắt pha warm-up)</strong></td><td>JIT nguội, Redis <code>0%</code> HIT, mở TCP/DB mới, trang đĩa nguội</td><td><strong>Thổi phồng <code>p99</code> giả:</strong> biến một API chạy ổn định rất nhanh thành trông như sắp sập vì 30 giây đầu kéo đuôi lên.</td><td>Khi bạn chủ đích đo <strong>tốc độ nở cụm (auto-scale)</strong>, khởi động lại container hoặc cơn sốc ngay sau deploy.</td></tr>
<tr><td><strong>2. Ấm thực tế (cắt warm-up + phân bố khoá thật)</strong></td><td>JIT đã tối ưu, pool đã mở, nhóm khoá nóng ở trong Redis (vd 80% HIT), 20% khoá lạnh vẫn xuống DB</td><td><strong>Sát thực tế vận hành nhất:</strong> trung vị phản ánh tốc độ cache còn <code>p95</code>/<code>p99</code> phản ánh trung thực cái giá khi trượt xuống DB.</td><td><strong>Lựa chọn mặc định</strong> cho kiểm thử đạt SLO trạng thái ổn định và so sánh trước/sau khi tối ưu.</td></tr>
<tr><td><strong>3. Quá ấm giả tạo (1 URL tĩnh / 1 ID duy nhất)</strong></td><td>Hỏi đi hỏi lại <code>?cat=1</code> ⇒ <code>100%</code> HIT Redis/CDN</td><td><strong>Làm đẹp <code>p99</code> giả tạo:</strong> che khuất sạch câu SQL thiếu index và nút thắt pool CSDL bên dưới!</td><td>Không bao giờ dùng để đánh giá sức chịu tải cả hệ thống (chỉ dùng nếu chủ đích đo riêng tầng cache).</td></tr>
</tbody>
</table>

<p>Hãy đo <strong>cả hai</strong> — pha làm nóng JIT (trên V8 Node.js thật + JVM JDK 21 thật) lẫn ba trạng thái cache/kết nối (trên <strong>HTTP server Node.js</strong> cổng <code>127.0.0.1:19729</code>, bảng <strong>SQLite 120.000 dòng</strong> cố ý chưa có index trên <code>category_id</code>, và <strong>Redis 8 thật</strong> cổng <code>127.0.0.1:19731</code>) trong <code>chay/perf-1-5-coordinated-omission/03-cold-start-warmup.mjs</code>. <em>(Lưu ý: demo này cần <code>cong-cu/redis-tam.mjs</code> đã dựng ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-3-cai-lab">Bài 0.3</a>; dòng JVM JDK 21 tự chạy nếu máy có OpenJDK 21 và tự bỏ qua êm ái nếu máy bạn chưa cài Java.)</em></p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-1-5-coordinated-omission/03-cold-start-warmup.mjs (cần cong-cu/redis-tam.mjs từ Bài 0.3)</span>
<span class="tok-comment">// Pha 1: Khởi động nguội — Redis rỗng, TCP mới, 40 danh mục khác nhau (0% HIT)</span>
const cold = await measureWindow(Array.from({ length: 40 }, (_, i) =&gt; i + 1), true);

<span class="tok-comment">// Làm nóng 15 nhóm nóng (1..15) vào Redis</span>
await redis.flushall();
await measureWindow(Array.from({ length: 15 }, (_, i) =&gt; i + 1), false);

<span class="tok-comment">// Pha 2: Ấm thực tế — 80% rơi vào nhóm nóng (1..15) + 20% khoá lạnh chưa từng gặp (51..74)</span>
const warmMix = Array.from({ length: 120 }, (_, i) =&gt; (i % 5 === 0 ? coldSeq++ : 1 + (i % 15)));
const warmReal = await measureWindow(warmMix, false);

<span class="tok-comment">// Pha 3: Bẫy quá ấm — bắn lặp đi lặp lại đúng 1 khoá (?cat=1 -&gt; 100% HIT!)</span>
const overWarmed = await measureWindow(Array.from({ length: 120 }, () =&gt; 1), false);</code></pre>

<p>Chạy Demo 3 trên máy bạn:</p>
<pre><code class="language-bash">node chay/perf-1-5-coordinated-omission/03-cold-start-warmup.mjs</code></pre>

<p>Output thật đo trên máy soạn (macOS arm64, Node v26.8.1, OpenJDK 21.0.9, SQLite 120.000 dòng, Redis 8.2.2, một lần chạy — máy bạn sẽ khác):</p>
<div class="out">Env: darwin arm64 | Node v26.8.1 | SQLite (120k rows) + Redis 8 (:19731) + HTTP (:19729)
Single run — numbers on your machine will differ

=== PART A: JIT WARM-UP (COLD ROUND 1 vs WARM ROUND 20) ===
V8 (Node.js) : R1(cold)=0.31ms | R2=0.16ms | R5=0.16ms | R20(warm)=0.04ms
JVM (JDK 21) : R1=2.86ms | R2=1.06ms | R5=1.03ms | R20=1.04ms

=== PART B: CACHE &amp; CONNECTION STATE — COLD vs WARM REALISTIC vs OVER-WARMED (1-KEY TRAP) ===
Phase                                |  N  | CacheHIT |   p50   |   p95   |   p99   |   max
-------------------------------------+-----+----------+---------+---------+---------+--------
1. Cold start (empty Redis, no KA)   |  40 |     0.0% |   6.0ms |   7.1ms |  13.0ms |  13.0ms
2. Warm realistic (80/20 key mix)    | 120 |    80.0% |   0.3ms |   5.7ms |   6.0ms |   6.0ms
3. Over-warmed trap (single key=1)   | 120 |   100.0% |   0.2ms |   0.3ms |   0.3ms |   0.6ms</div>

<p>Hãy xem <em>cùng một đoạn code</em> biến hoá hoàn toàn ra sao giữa các pha:</p>
<ul>
<li><strong>Phần A (Làm nóng JIT):</strong> Trong phép đo này, V8 chạy 40 lượt/vòng hàm <code>parseAndScore</code> (parse một chuỗi JSON nhỏ rồi lặp 500 vòng tính số nguyên), còn JVM chạy 200 lượt/vòng hàm <code>scoreBooking</code> (lặp 4.000 vòng phép toán bit kiểu <code>long</code>), mỗi bên đo 20 vòng. <strong>Đừng so V8 với JVM từ hai dòng này</strong> (hai hàm và số vòng lặp hoàn toàn khác nhau) — <strong>chỉ so <code>R1</code> với <code>R20</code> trong cùng một runtime</strong>: V8 giảm <strong>7,8 lần</strong> (<code>0,31 → 0,04 ms</code>) còn JVM giảm <strong>2,75 lần</strong> (<code>2,86 → 1,04 ms</code>) ngay khi JIT biên dịch vòng lặp nóng! Nếu đo một endpoint Node.js hay Java Spring Boot mà quên bỏ pha làm nóng, bạn đang chấm điểm trình thông dịch lúc khởi động nguội chứ không phải tốc độ chạy ổn định trên production.</li>
<li><strong>Phần B (Trạng thái cache và kết nối):</strong>
  <ul>
  <li>Ở <strong>Pha 1 (Cold start)</strong>, ba yếu tố nguội diễn ra đồng thời: Redis rỗng (<code>0,0% HIT</code>), tắt Keep-Alive (mỗi request mở một kết nối TCP mới hoàn toàn), và đường xử lý/bộ đệm ban đầu còn nguội — cho ra <code>p50 = 6,0 ms</code>, <code>p99 = 13,0 ms</code>.</li>
  <li>Ở <strong>Pha 2 (Warm realistic, tỉ lệ 80/20, bật Keep-Alive)</strong>, <code>p50</code> giảm <strong>20 lần</strong> từ <code>6,0 → 0,3 ms</code> — lưu ý đây là <strong>hiệu ứng gộp</strong> (cache Redis ấm 80% HIT <em>cộng với</em> tái sử dụng kết nối Keep-Alive và mã/bộ đệm đã nóng), tuyệt đối <em>đừng</em> quy cả 20× này cho riêng cache Redis. Đồng thời, <code>p95 = 5,7 ms</code> và <code>p99 = 6,0 ms</code> vẫn <em>phản ánh trung thực</em> cái giá của 20% lượt trượt cache phải quét 120.000 dòng chưa có index!</li>
  <li>Ở <strong>Pha 3 (Bẫy quá ấm 1 khoá, bật Keep-Alive)</strong>, so sánh Pha 2 với Pha 3 tách bạch sạch hiệu ứng đa dạng khoá (cả hai đều ấm và bật Keep-Alive): hỏi lặp lại <code>?cat=1</code> tạo ra <code>100,0% HIT</code> và con số <strong><code>p99 = 0,3 ms</code></strong> long lanh — nhanh hơn <strong>20 lần</strong> so với thực tế đã ấm (và <strong>43 lần</strong> so với khởi động nguội), giấu tiệt bảng 120.000 dòng thiếu index! (Ta sẽ thiết kế phân bố dữ liệu thực tế ở Bài 2.3 và đo sâu cache nguội/ấm ở Bài 9.4 khi các bài đó ra mắt.)</li>
  </ul>
</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Benchmark API bằng một ID cố định (<code>GET /api/rooms/1</code>) rồi tuyên bố "API chịu được 5.000 RPS với p99 0,3 ms!"</strong> Một ID cố định biến Redis, CDN Cloudflare và <code>shared_buffers</code> của PostgreSQL thành ảo ảnh 100% trúng cache. Luôn tham số hoá kịch bản tải với tập ID/truy vấn đa dạng giống thực tế (vd 80% nóng / 20% lạnh) và tách riêng cửa sổ làm nóng khỏi cửa sổ ghi số liệu.</p></div>

<h3>4. Đo trên laptop đang chạy trình duyệt, ảo giác localhost và mẫu quá nhỏ (Demo 4)</h3>
<p>Hầu như sinh viên nào cũng từng làm điều này trước buổi demo đồ án: trên chiếc laptop đang mở sẵn VS Code, 35 tab Chrome (YouTube, ChatGPT, Figma, Docs), Slack và Docker Desktop, bạn bắn nhanh 20 request vào <code>http://127.0.0.1:3000</code> rồi ăn mừng "tối ưu xong nhanh hơn 20%" sau khi sửa một dòng code. Bốn nguồn nhiễu âm thầm phá hỏng hoàn toàn độ tin cậy của phép đo kiểu đó:</p>
<ol>
<li><strong>Hàng xóm ồn ào (noisy neighbor):</strong> Ứng dụng nền (tab trình duyệt chạy video/JS, IDE đang index, Spotlight/diệt virus, cập nhật hệ điều hành, hoặc một phép đo khác chạy chồng lên nhau) tranh giành nhân CPU với cả server lẫn máy phát tải, bơm những cú gai độ trễ ngẫu nhiên vào <code>p95</code> và <code>p99</code>.</li>
<li><strong>Hạ xung nhịp vì nóng (thermal throttling) và chế độ nguồn:</strong> Sau 20–60 giây tải nặng, laptop mỏng nóng lên và âm thầm hạ xung nhịp CPU (hoặc khác tốc độ giữa lúc cắm sạc và chạy pin), khiến các lượt đo sau chậm hơn lượt trước dù code không đổi.</li>
<li><strong>Ảo giác <code>127.0.0.1</code> (loopback):</strong> Lưu lượng vòng nội bộ không đi qua card mạng thật, Wi-Fi/4G, bắt tay TLS, biên Cloudflare hay reverse proxy nginx. Thời gian khứ hồi (RTT) chỉ <code>~0,05 ms</code> thay vì <code>20–100 ms</code> ngoài Internet — che giấu hoàn toàn chuỗi gọi API nối tiếp (waterfall) và payload JSON nặng chưa nén.</li>
<li><strong>Cỡ mẫu quá nhỏ (<code>N = 20</code>):</strong> Báo cáo <code>p99</code> trên 20 request là vô nghĩa về mặt toán học — 1% của 20 chỉ là <code>0,2</code> request, nên <em>duy nhất một lần khựng</em> của bộ lập lịch hệ điều hành quyết định luôn cả <code>p95</code> lẫn <code>p99</code>! Ngay cả trên máy yên tĩnh, một lượt đơn lẻ vẫn có thể dính 1 gai GC ngoại lai — đó là lý do phép đo nghiêm túc luôn chạy <strong>nhiều lượt xen kẽ (A → B → A → B)</strong> rồi so trung vị.</li>
</ol>

<p>Hãy tái hiện cả <strong>laptop ồn nền</strong> lẫn <strong>ảo giác mẫu quá nhỏ</strong> trên <em>chính xác cùng một server không đổi một dòng code</em> trong <code>chay/perf-1-5-coordinated-omission/04-noisy-laptop-and-variance.mjs</code> (tiến trình server riêng trên <code>127.0.0.1:19732</code>, Open 150 RPS). Trước hết đo 3 lượt liên tiếp (<code>N = 150</code> mỗi lượt) khi máy yên tĩnh; sau đó bật các worker chiếm CPU nền mô phỏng laptop đang mở 40 tab Chrome + Docker build rồi đo lại 3 lượt y hệt; cuối cùng so 2 lượt chạy <strong>cùng một đoạn code (A vs A)</strong> ở cỡ mẫu quá nhỏ có nhiễu (<code>N = 20</code>) so với cỡ mẫu lớn hơn trên máy yên tĩnh (<code>N = 1.000</code>):</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-1-5-coordinated-omission/04-noisy-laptop-and-variance.mjs (nhiễu nền CPU + kiểm A vs A)</span>
const quietRuns = [];
for (let r = 1; r &lt;= 3; r++) quietRuns.push(await runOpenBatch(150, 150));

<span class="tok-comment">// Bật các worker chiếm CPU trên mọi nhân (mô phỏng tab Chrome / build nền / phép đo chạy chồng)</span>
stopNoise = startNoisyNeighbors(os.availableParallelism());
const noisyRuns = [];
for (let r = 1; r &lt;= 3; r++) noisyRuns.push(await runOpenBatch(150, 150));

<span class="tok-comment">// Cùng một code A vs A: mẫu quá nhỏ có nhiễu (N=20) so với mẫu lớn hơn lúc yên tĩnh (N=1000)</span>
const tinyA = await runOpenBatch(20, 150);
const tinyB = await runOpenBatch(20, 150);
await stopNoise();
const largerA = await runOpenBatch(1000, 150);
const largerB = await runOpenBatch(1000, 150);</code></pre>

<p>Chạy Demo 4 trên máy bạn:</p>
<pre><code class="language-bash">node chay/perf-1-5-coordinated-omission/04-noisy-laptop-and-variance.mjs</code></pre>

<p>Output thật đo trên máy soạn (macOS arm64, 10 nhân CPU, Node v26.8.1, Open 150 RPS trên cùng một code server, một lần chạy — máy bạn sẽ khác):</p>
<div class="out">Env: darwin arm64 (10 CPU cores) | Node v26.8.1 | Server 127.0.0.1:19732
Workload: Open 150 RPS on identical server code (no code changes between runs, single run)

=== PART 1: QUIET MACHINE vs NOISY LAPTOP (BACKGROUND CPU CONTENTION) ===
Condition                        |   p50   |   p95   |   p99
---------------------------------+---------+---------+--------
Quiet machine - Run 1 (N=150)    |   1.5ms |   2.5ms |   3.2ms
Quiet machine - Run 2 (N=150)    |   1.6ms |   2.5ms |   2.9ms
Quiet machine - Run 3 (N=150)    |   1.7ms |   2.8ms |   3.4ms
Noisy laptop  - Run 1 (N=150)    |   3.2ms |  10.4ms |  16.4ms
Noisy laptop  - Run 2 (N=150)    |   2.9ms |  11.1ms |  14.3ms
Noisy laptop  - Run 3 (N=150)    |   2.7ms |   9.6ms |  14.2ms

=== PART 2: TINY SAMPLE (N=20, NOISY) vs LARGER SAMPLE (N=1000, QUIET) — IDENTICAL CODE A vs A ===
Tiny noisy    - Run A (N=20)     |   2.6ms |   4.0ms |   5.5ms
Tiny noisy    - Run B (N=20)     |   2.2ms |   4.0ms |   5.8ms
Larger quiet  - Run A (N=1000)   |   1.5ms |   2.5ms |   3.3ms
Larger quiet  - Run B (N=1000)   |   1.4ms |   2.5ms |   3.2ms</div>

<p>Đọc kỹ <strong>ba bài học đắt giá</strong> hiện ra ngay trong bảng số liệu thật này:</p>
<ol>
<li><strong>Hàng xóm ồn ào đẩy mọi phân vị lên đều đặn:</strong> Không sửa dù chỉ một ký tự mã nguồn, chỉ bật tải CPU nền đã đẩy <code>p50</code> từ <code>1,5–1,7 ms</code> lên <code>2,7–3,2 ms</code>, đẩy <code>p95</code> từ <strong><code>2,5–2,8 ms</code></strong> vọt lên <strong><code>9,6–11,1 ms</code> (chậm hơn ~3,8–4,4 lần!)</strong> và đẩy trung vị <code>p99</code> qua 3 lượt từ <strong><code>3,2 ms</code> lên <code>14,3 ms</code> (chậm hơn ~4,5 lần!)</strong>.</li>
<li><strong>Ngay cả <code>N = 150</code> vẫn còn nhỏ cho <code>p99</code> — đừng bao giờ tin duy nhất một lần chạy:</strong> Hãy soi kỹ Phần 1: ở <code>N = 150</code>, <code>p99</code> chỉ dựa trên <code>~1,5</code> mẫu (1% của 150). Ngay cả lúc máy yên tĩnh, <code>p99</code> vẫn dao động <strong>~17%</strong> giữa Lượt 2 (<code>2,9 ms</code>) và Lượt 3 (<code>3,4 ms</code>) — còn lúc ồn nền thì lắc giữa <code>14,2 ms</code> và <code>16,4 ms</code> (và chỉ một cú khựng OS/GC đơn lẻ ở một lượt bất kỳ có thể đẩy <code>p99</code> vọt lên cao hơn nhiều). Vì vậy <code>N = 150</code> một mình là chưa đủ cho <code>p99</code>: cần <strong>hàng nghìn mẫu cộng nhiều lượt lặp</strong> lấy trung vị (<code>3,2 ms</code> yên tĩnh so với <code>14,3 ms</code> ồn nền).</li>
<li><strong>Mẫu nhỏ tạo chênh lệch giả và bỏ lọt gai đuôi — <code>N</code> lớn hơn và máy yên làm <em>giảm</em> dao động, không triệt tiêu hoàn toàn:</strong> Ở Phần 2 trên <strong>cùng một dòng code</strong>, <code>Tiny noisy (N=20)</code> đã lệch <strong>~18% ở <code>p50</code></strong> (<code>2,6 ms</code> so với <code>2,2 ms</code>) và <code>5,5</code> vs <code>5,8 ms</code> ở <code>p99</code> — tệ hơn nữa, mức <code>p95 = 4,0 ms</code> và <code>p99 = 5,5–5,8 ms</code> đã bỏ lọt hoàn toàn các gai <code>10–16 ms</code> của cùng mức nhiễu nền thấy ở Phần 1 vì 20 mẫu quá ít để bắt được phần đuôi! Khi tắt nhiễu và nâng lên <code>N = 1.000</code> (<code>Larger quiet - Run A vs B</code>), cả ba phân vị đều sát lại rõ rệt (<code>p50</code>: <code>1,5</code> vs <code>1,4 ms</code>, <code>p95</code>: <code>2,5</code> vs <code>2,5 ms</code>, <code>p99</code>: <code>3,3</code> vs <code>3,2 ms</code>) — nhưng vẫn còn độ lệch nhỏ ~3–7% giữa hai lượt, cho thấy <strong><code>N</code> lớn hơn và máy yên làm giảm dao động chứ không triệt tiêu hoàn toàn</strong>, nên thực chiến luôn kết hợp <code>N &gt;= 1.000</code> với chạy lặp xen kẽ A-B-A.</li>
</ol>

<div class="note-ct"><strong>Bài học thật của cuongthai.com — đo chồng suýt đổ oan cho model:</strong> Khi kiểm thử các model trên cổng AI của cuongthai.com, lỗi <code>Upstream stream ended without a terminal response event</code> từng suýt bị ghi chết thành "model hỏng". Điều tra kỹ hoá ra là lỗi do <strong>tải chồng</strong> — có một phép đo khác đang chạy chồng cùng lúc lên cổng; đo lại lúc vắng thì model chạy đúng hoàn toàn. Quy tắc khắc cốt của cuongthai.com: <strong>luôn kiểm xem có gì đang chạy chồng trước khi đổ lỗi cho code hay model.</strong></div>

<p>Trước khi tin <em>bất kỳ</em> con số benchmark nào — dù từ laptop của bạn, PR của đồng đội hay bài blog quảng cáo thư viện — hãy soi nó qua <strong>Danh sách kiểm 6 chốt chặn độ trung thực của benchmark</strong> (bạn cũng có thể đọc thêm góc nhìn tầng hệ điều hành ở <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-15-8-benchmark">Hệ điều hành cho lập trình viên 15.6 — Đo hiệu năng trung thực</a>):</p>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Đúng mô hình tải (không coordinated omission)</div><div class="lz-nsub">Công cụ có khớp với tải thật không — mô hình mở đo <code>hoàn tất − thời điểm dự định gửi</code> cho lưu lượng công khai (mô hình đóng chỉ dùng khi client thật là pool worker cố định)?</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Tự kiểm máy phát tải đạt chuẩn</div><div class="lz-nsub">Máy phát có chạy tách máy, CPU &lt; 80%, bật Keep-Alive (trừ khi cố ý đo bắt tay mới) và <code>dropped_iterations = 0</code> không?</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Đã bỏ pha warm-up + dữ liệu đa dạng</div><div class="lz-nsub">Đã làm nóng JIT, pool, buffer rồi cắt bỏ pha đầu chưa — và tập truy vấn có phân bố khoá nóng/lạnh thật thay vì 1 ID duy nhất?</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Môi trường yên tĩnh + lặp xen kẽ A-B-A</div><div class="lz-nsub">Đã tắt trình duyệt, build nền và các phép đo chạy chồng chưa? Có chạy tối thiểu 3 lượt (hoặc xen kẽ A-B-A) lấy trung vị không?</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Đủ cỡ mẫu + tách mã 2xx / 5xx</div><div class="lz-nsub">Đã đủ hàng trăm/hàng nghìn mẫu cho <code>p99</code> (không bao giờ <code>N = 20</code>), đã kiểm mã trạng thái và tách <code>2xx</code> khỏi lỗi trả nhanh <code>4xx/5xx</code>?</div></div></div>
<div class="lz-node"><span class="lz-badge">6</span><div class="lz-nbody"><div class="lz-ntitle">Ghi sổ đầy đủ cấu hình &amp; mã commit</div><div class="lz-nsub">Có ghi lại commit SHA, cấu hình CPU/RAM, số dòng dữ liệu, mức RPS/concurrency và thời điểm để người khác tái lập được không?</div></div></div>
</div>

<h3>5. Tình huống "Nếu… thì sao?", sự cố thật và góc kẻ xấu</h3>
<p>Rèn phản xạ phản biện số liệu qua ba câu hỏi tình huống, các sự cố thật đã ghi nhận và cách kẻ xấu đánh trúng điểm mù của benchmark nói dối:</p>
<ul>
<li><strong>Nếu một bài blog so sánh tuyên bố "Framework X nhanh hơn Express 10 lần, đạt 200.000 RPS" — bạn hỏi ngay 3 câu nào?</strong> (1) Có phải họ đo trên <code>127.0.0.1</code> trả chuỗi tĩnh <code>"Hello World"</code> không CSDL, không JSON, không xác thực (ảo giác localhost)? (2) Họ có dùng công cụ mô hình đóng che mất đợt khựng GC vì coordinated omission? (3) Máy phát tải có chạy chung máy hoặc tự chạm trần CPU không?</li>
<li><strong>Nếu bạn thật sự cần đo độ trễ <em>khởi động nguội</em> (ví dụ ngay sau khi deploy tráo container trên VPS của cuongthai.com)?</strong> Lúc đó hãy <em>chủ đích</em> thiết kế một bài test khởi động nguội riêng (container mới tinh, Redis rỗng, kết nối mới) và dán nhãn rõ <strong>"Hồ sơ khởi động nguội"</strong> — tuyệt đối đừng trộn chung vào benchmark trạng thái ổn định hay đánh tráo hai khái niệm.</li>
<li><strong>Nếu chỉ số ở tầng giao thức trông rất nhanh nhưng người dùng vẫn thấy đơ?</strong> Trên <strong>cuongthai.com</strong>, phép đo thực tế trên cổng AI từng phơi bày hiện tượng <strong>"stream giả"</strong>: một cổng trả cả trăm mẩu (chunk) SSE về trong <em>cùng một mili-giây</em> — giao thức đúng là stream nhưng người dùng nhìn màn hình trắng đứng im rồi cả đoạn văn hiện ra cùng lúc! Luôn kiểm xem con số bạn đo có phản ánh đúng trải nghiệm người dùng thật hay không.</li>
</ul>

<p><strong>Sự cố thật và bài học khi nghĩ về tải thực tế:</strong></p>
<ul>
<li><strong>HealthCare.gov (01/10/2013):</strong> Ra mắt ngày 01/10/2013 và gặp sự cố nặng ngay khi mở cửa. <em>Bài học suy ra cho kiểm thử tải (không phải kết luận điều tra chính thức):</em> ngày ra mắt công khai đón lưu lượng thật khó lường, nên đo rời rạc từng mảnh hoặc đo bằng vòng lặp đóng lịch sự rất dễ tạo cảm giác an toàn giả trước giờ G.</li>
<li><strong>Ticketmaster — đợt bán trước vé Taylor Swift Eras Tour (15/11/2022):</strong> Quá tải khi cầu tăng đột biến ngay lúc mở bán. <em>Ví dụ minh hoạ cho mô hình đến mở (không quy kết cho công cụ kiểm thử nội bộ của họ):</em> khi nhu cầu tăng đột biến, người dùng bấm theo nhịp của chính mình chứ không chờ lượt trước xong, đó là lý do cần tư duy mô hình đến mở cho các đợt mở bán công khai.</li>
<li><strong>cuongthai.com (báo động giả do đo chồng &amp; OOM <code>exit 137</code> trên VPS 6 GB):</strong> Một phép đo chạy chồng khiến cổng AI khoẻ bị nghi hỏng (<code>Upstream stream ended without a terminal response event</code>), và build Next.js song song ngay trên chiếc VPS 6 GB từng bị OOM killer giết (<code>exit 137</code>). Bài học: luôn cô lập hệ thống đang đo khỏi hàng xóm ồn ào và các tác vụ chạy chồng!</li>
</ul>

<p><strong>Góc kẻ xấu — Lợi dụng đúng điểm mù của các phép đo nói dối:</strong></p>
<ul>
<li><strong>Chiêu 1 — Phá cache (cache-busting) vào hệ thống chỉ benchmark bằng 1 khoá ấm:</strong> Nếu bạn chỉ đo <code>GET /api/rooms?cat=1</code> (100% trúng cache, <code>0,3 ms</code>) mà bỏ quên bảng SQL chưa đánh index bên dưới (y hệt Demo 3), kẻ xấu chỉ cần gắn tham số ngẫu nhiên (<code>?cat=991&amp;r=abc1</code>, <code>?cat=992&amp;r=abc2</code>) hoặc gọi liên tục các ID lạnh. Tỉ lệ trúng cache tụt mạnh về gần <code>0%</code> (minh hoạ giả định khi bị phá cache), và một lưu lượng nhỏ hơn rất nhiều so với con số benchmark đã có thể làm quá tải PostgreSQL!</li>
<li><strong>Chiêu 2 — Đánh đợt đột biến mở (open burst) vào hệ thống chỉ test bằng công cụ đóng:</strong> Lưu lượng thật (người dùng, flash crowd, và nhiều kiểu tấn công) đến theo lịch của chính nó, không chờ phản hồi. Mọi đợt khựng định kỳ (GC pause, băm đồng bộ, khoá dòng) từng bị coordinated omission che khuất trong bài test <code>ab</code> có thể dồn hàng đợi và gây timeout khi gặp đợt đột biến thật — như Demo 1 đã minh hoạ khi luồng đến mở xếp hàng sau đợt khựng 350 ms.</li>
</ul>
<p><strong>Cách phòng thủ:</strong> Luôn đo bằng máy tạo tải mô hình mở, dùng phân bố khoá nóng/lạnh thật (kèm một lượt đo xấu nhất 0% cache để biết sàn chịu tải thật của CSDL), chuẩn hoá danh sách tham số được phép tạo cache key để tham số rác không phá được cache, và tuân thủ tuyệt đối ranh giới pháp lý từ <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-2-an-toan">Bài 0.2</a> — chỉ bắn tải vào <code>127.0.0.1</code> hoặc hệ thống của chính bạn / có văn bản đồng ý.</p>

<h3>Ở công ty làm thế nào</h3>
<p>Các đội backend, SRE và QA hiệu năng chuyên nghiệp biến Danh sách kiểm 6 chốt chặn thành quy trình bắt buộc:</p>
<ol>
<li><strong>Máy phát tải riêng + kế hoạch test có người duyệt:</strong> Trước khi chạy load test trên staging, kỹ sư gửi kế hoạch ngắn để tech lead duyệt (mô hình mở RPS mục tiêu, thời gian warm-up, thời gian đo chính, ngưỡng đạt/không đạt lấy từ SLO, báo trước cho nhóm dùng staging) và chạy k6/Gatling trên một máy phát tải <em>tách riêng</em>, đưa CPU và <code>dropped_iterations</code> của máy phát lên thẳng bảng Grafana.</li>
<li><strong>Bắt buộc cắt pha làm nóng và chạy xen kẽ A-B-A:</strong> Microbenchmark trong CI (JMH cho Java hay tinybench cho Node.js — sẽ học ở Bài 12.3 khi bài ra mắt) và so sánh hiệu năng trên staging luôn loại bỏ pha warm-up và chạy lặp xen kẽ (<code>cũ → mới → cũ → mới</code>) để triệt tiêu nhiễu hàng xóm trên cloud hoặc trôi nhiệt độ.</li>
<li><strong>Báo cáo trước/sau kèm đầy đủ siêu dữ liệu + smoke perf trong CI:</strong> Mọi PR tối ưu gửi tech lead đều đính kèm mã commit SHA, cỡ dữ liệu, mô hình tải (mở hay đóng), tỉ lệ trúng cache, CPU% của máy phát tải và trung vị 3 lượt của <code>p50</code>/<code>p95</code>/<code>p99</code> — cộng thêm bài smoke perf nhẹ trong CI để bắt thoái lui hiệu năng mỗi bản phát hành.</li>
</ol>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
<li><strong>[Intern / Fresher] "Coordinated omission là gì, và vì sao ApacheBench (<code>ab</code>) có thể báo <code>p99</code> rất đẹp dù server bị đứng hình 350 ms mỗi giây?"</strong><br>
<em>Trả lời mẫu:</em> <strong>Coordinated omission (bỏ sót có phối hợp</strong> — do Gil Tene phổ biến) xảy ra khi công cụ đo mô hình đóng chờ phản hồi xong rồi mới gửi request tiếp theo. Lúc server bị khựng 350 ms, công cụ cũng dừng gửi theo — nên chỉ vài request đang bay mới dính khựng, còn toàn bộ lượng request lẽ ra phải đến trong 350 ms đó bị bỏ sót không đo. Vì <code>p99</code> của 1.005 mẫu bỏ qua ~10 mẫu chậm nhất (top 1%), chỉ có 6 mẫu dính khựng (<code>0,6%</code>) nên <code>p95</code> lẫn <code>p99</code> vẫn rơi vào vùng nhanh <code>4–5 ms</code> thay vì lộ mức <code>350 ms</code> thật.<br>
<em>Câu hỏi đào sâu ("vì sao?"):</em> "Mô hình đóng có phải lúc nào cũng sai không?" → Không — mô hình đóng hoàn toàn đúng khi client thật là một pool worker cố định mà từng worker chờ xong phản hồi mới gửi tiếp (vd job nội bộ). Cần chọn mô hình theo cách tải thật đến.<br>
<em>Lỗi hay gặp:</em> Tưởng coordinated omission là lỗi bên trong server, hoặc bảo "tăng <code>-c</code> trong <code>ab</code> là hết" mà không hiểu bản chất mô hình đóng vs. mở.</li>

<li><strong>[Fresher → 1–2 năm] "Làm sao khắc phục coordinated omission — cả khi thiết kế bài đo mới lẫn khi hiệu chỉnh số đo bị bỏ sót do khựng?"</strong><br>
<em>Trả lời mẫu:</em> Thứ nhất, áp dụng nguyên tắc cốt lõi của Gil Tene: luôn tính độ trễ bằng <strong><code>thời_điểm_hoàn_tất − thời_điểm_dự_định_gửi</code></strong> (<code>completion − intended_send_time</code>), không trừ thời điểm thực gửi, kết hợp máy tạo tải mô hình mở theo nhịp đến cố định (như k6 <code>constant-arrival-rate</code> cấp đủ <code>maxVUs</code>, hoặc <code>wrk2</code>). Thứ hai, nếu bản thân bộ đo bị trì hoãn do khựng, dùng hàm <code>recordValueWithExpectedInterval(value, expectedInterval)</code> của <strong>HdrHistogram</strong> để hiệu chỉnh bằng cách tự động "điền bù" các mẫu bị bỏ sót theo khoảng đến kỳ vọng.<br>
<em>Câu hỏi đào sâu ("vì sao?"):</em> "Vì sao trừ thời điểm thực gửi (<code>actual_send_time</code>) vẫn làm sai số ngay cả khi có giới hạn tốc độ?" → Nếu máy phát bị khựng 300 ms sau server rồi mới gửi request kế tiếp, trừ thời điểm thực gửi chỉ đo 4 ms Service time và che mất 300 ms thời gian chờ hàng đợi mà người dùng thật gánh chịu.<br>
<em>Lỗi hay gặp:</em> Chỉ trả lời "đổi sang k6" mà không nắm công thức trừ thời điểm dự định gửi, cơ chế <code>maxVUs</code> / <code>dropped_iterations</code> hay cách hiệu chỉnh theo expected interval của HdrHistogram.</li>

<li><strong>[Fresher → 1–2 năm] "Khi chạy load test, RPS bị kẹt ngang ở 330 RPS và <code>p99</code> phía client vọt lên 2 giây, nhưng bảng theo dõi bên trong server lại báo <code>CPU 2%</code> và thời gian xử lý <code>0,03 ms</code>. Chuyện gì đang xảy ra?"</strong><br>
<em>Trả lời mẫu:</em> Chính <strong>máy phát tải đã trở thành nút thắt</strong> (hoặc một lớp proxy/tường lửa ở giữa đang bóp băng thông/rate limit trước khi request tới server). Em sẽ kiểm ngay hàng tự kiểm máy phát tải: CPU% máy phát (khả năng cao chạm 100% do kịch bản xử lý đồng bộ hoặc ghi log quá nặng), event loop lag, số nhịp bị bỏ lỡ (<code>dropped_iterations</code>), giới hạn file descriptor (<code>ulimit -n</code>) và tình trạng mở socket mới / cạn cổng tạm nếu quên bật Keep-Alive.<br>
<em>Câu hỏi đào sâu ("vì sao?"):</em> "Tắt HTTP Keep-Alive làm hỏng máy phát tải ra sao?" → Mở kết nối TCP mới cho từng request đốt CPU bắt tay và nhanh chóng vét cạn cổng tạm (ephemeral port) của hệ điều hành vì socket đóng xong còn nằm trong trạng thái <code>TIME_WAIT</code>.<br>
<em>Lỗi hay gặp:</em> Đổ lỗi ngay cho backend, tăng container hoặc đi tối ưu PostgreSQL mà chưa từng liếc qua CPU và số socket của máy phát tải.</li>

<li><strong>[1–2 năm] "Đồng đội bạn vừa thêm lớp cache Redis, chạy benchmark bằng cách bắn liên tục vào <code>GET /api/products/1</code> rồi vui mừng báo <code>p99</code> giảm từ <code>60 ms</code> xuống <code>0,3 ms</code>. Khi review PR, bạn sẽ chất vấn hai bẫy benchmark nào?"</strong><br>
<em>Trả lời mẫu:</em> Thứ nhất là <strong>bẫy quá ấm 1 khoá</strong>: gọi mãi một ID cố định tạo ra tỉ lệ trúng Redis <code>100%</code> giả tạo, che khuất hoàn toàn nhánh trượt cache (SQL thiếu index, chờ pool CSDL hay giẫm đạp cache). Thứ hai là <strong>tính thực tế giữa khởi động nguội và trạng thái ổn định</strong>: cần đo lại với tập khoá nóng/lạnh giống phân bố log thật (vd 80/20) sau khi đã cắt bỏ pha warm-up, <em>và</em> chạy thêm một lượt xấu nhất với cache rỗng (0% HIT) để chắc chắn PostgreSQL không sập khi gặp lưu lượng phá cache.<br>
<em>Câu hỏi đào sâu ("vì sao?"):</em> "Khi benchmark Node.js hay Spring Boot, có cần bỏ vài giây đầu không?" → Có — trình biên dịch JIT của V8/JVM khởi đầu ở chế độ thông dịch (và connection pool còn nguội), nên gộp pha đầu vào kết quả sẽ làm méo <code>p99</code> trạng thái ổn định.<br>
<em>Lỗi hay gặp:</em> Tin ngay vào con số 100% trúng cache mà không kiểm nhánh trượt xuống CSDL hay độ đa dạng của khoá truy vấn.</li>

<li><strong>[3+ năm] "Hãy thiết kế một thí nghiệm đo hiệu năng trước/sau đủ đáng tin để nhiễu hàng xóm trên cloud, làm nóng JIT và sai số mẫu không thể tạo ra kết luận giả."</strong><br>
<em>Trả lời mẫu:</em> Tách máy chủ mục tiêu và máy phát tải ra hai máy riêng không có tác vụ chạy chồng; chốt cứng commit SHA, cỡ dữ liệu và cấu hình; dùng mô hình tải mở với bộ tham số đa dạng như thật; chạy và loại bỏ một cửa sổ làm nóng cố định (kiểm chứng JIT, pool và tỉ lệ trúng cache đã ổn định); lấy đủ cỡ mẫu cho <code>p99</code> (hàng nghìn request, tách <code>2xx</code> khỏi <code>4xx/5xx</code>); chạy tối thiểu 3 lượt <strong>xen kẽ A-B-A-B</strong> rồi so trung vị và độ phân tán; cuối cùng xác nhận máy phát tải khoẻ (CPU &lt; 80%, <code>0</code> lượt rơi) trước khi chốt báo cáo.<br>
<em>Câu hỏi đào sâu ("vì sao?"):</em> "Vì sao phải chạy xen kẽ A-B-A-B thay vì chạy A ba lần liền rồi B ba lần liền?" → Chạy xen kẽ giúp triệt tiêu hiện tượng trôi theo thời gian như hàng xóm ồn ào trên cloud, hạ xung vì nóng hay cron job nền chỉ bùng lên ở nửa sau buổi đo.<br>
<em>Lỗi hay gặp:</em> Chạy đúng một lượt ngắn cho bản A trên laptop, sửa code, chạy một lượt ngắn cho bản B trong lúc Chrome hay Docker chạy nền rồi tuyên bố nhanh hơn 10%.</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
<li>Chạy <code>node chay/perf-1-5-coordinated-omission/01-coordinated-omission.mjs</code>. Đối chiếu Dòng 1 (<code>ab</code>), Dòng 2 (<code>Node Closed</code>) và Dòng 3 (<code>Node Open BEFORE</code>): ghi lại tỉ lệ chênh lệch giữa <code>p99</code> đo đóng và <code>p99</code> đo mở trên cùng đợt khựng 350 ms, rồi xác nhận Dòng 4 hồi phục hoàn toàn sau khi bỏ đợt khựng.</li>
<li>Chạy <code>node chay/perf-1-5-coordinated-omission/02-loadgen-bottleneck.mjs</code>. Ghi nhận cách Dòng A tạo <code>Cli_p99</code> khổng lồ trong khi <code>Srv_p99</code> gần bằng 0 và <code>GenCPU</code> vượt 90%, rồi so cột <code>NewSock</code> giữa Dòng B (tắt Keep-Alive) và Dòng C (bật Keep-Alive).</li>
<li>Chạy <code>node chay/perf-1-5-coordinated-omission/03-cold-start-warmup.mjs</code> (cần <code>cong-cu/redis-tam.mjs</code> đã dựng ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-3-cai-lab">Bài 0.3</a>). Ghi lại hệ số làm nóng V8 (<code>R1</code> so với <code>R20</code>) và so <code>p99</code> qua ba pha: Cold start (<code>0% HIT</code>), Warm realistic (<code>80% HIT</code>) và Over-warmed 1 khoá (<code>100% HIT</code>).</li>
<li>Chạy <code>node chay/perf-1-5-coordinated-omission/04-noisy-laptop-and-variance.mjs</code>. Tự tính trung vị 3 lượt của <code>p99</code> cho máy yên tĩnh so với laptop ồn ở <code>N=150</code>, ghi nhận độ lệch giữa các lượt ngay cả lúc máy yên ở <code>N=150</code>, và so mức chênh của hai lượt <code>Tiny noisy (N=20)</code> với <code>Larger quiet (N=1000)</code> trên cùng một code.</li>
<li>Mở sổ tay <code>perf-log.md</code> từ <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-4-lab">Mốc dự án 0</a> và chép <strong>Danh sách kiểm 6 chốt chặn độ trung thực của benchmark</strong> lên ngay phía trên mẫu Bảng số liệu một trang để soát trước mọi lần đo từ Chương 1 tới Chương 14.</li>
</ol>
<p><strong>Đạt khi:</strong> Bạn có đủ output chạy thật trên máy mình từ cả 4 script chứng minh coordinated omission (Demo 1), máy phát tải tự nghẽn và đốt socket (Demo 2), JIT cùng biến dạng cache nguội/ấm/1 khoá (Demo 3), nhiễu laptop cùng sai số mẫu nhỏ (Demo 4), và đã lưu danh sách kiểm 6 chốt chặn vào <code>perf-log.md</code>.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Coordinated omission (Bỏ sót có phối hợp)</span><span class="v">Sai lệch phép đo (Gil Tene phổ biến) khi công cụ mô hình đóng ngừng gửi request trong lúc server khựng, bỏ sót mẫu chậm và giấu mất đuôi độ trễ.</span></div>
<div class="kv"><span class="k">Service time vs. Response time (Thời gian phục vụ vs. phản hồi)</span><span class="v">Service time tính từ lúc công cụ gửi đi; Response time tính từ lúc người dùng dự định gửi theo lịch (gồm cả thời gian xếp hàng chờ khi hệ thống khựng).</span></div>
<div class="kv"><span class="k">Load generator bottleneck (Nút thắt ở máy phát tải)</span><span class="v">Khi chính máy hoặc kịch bản tạo tải chạm trần CPU, socket hay VU trước máy chủ mục tiêu, tạo ra độ trễ và trần RPS giả.</span></div>
<div class="kv"><span class="k">Ephemeral port / TIME_WAIT (Cổng tạm / trạng thái chờ đóng)</span><span class="v">Cổng nguồn ngắn hạn phía client cho kết nối TCP đi ra; tắt Keep-Alive mở hàng nghìn socket nằm lại ở <code>TIME_WAIT</code> và có thể làm cạn cổng.</span></div>
<div class="kv"><span class="k">Cold start &amp; Warm-up (Khởi động nguội &amp; làm nóng)</span><span class="v">Pha đầu chạy chậm khi JIT (V8/JVM), cache, bộ đệm đĩa và connection pool còn nguội; cần tách riêng khỏi số đo trạng thái ổn định.</span></div>
<div class="kv"><span class="k">Over-warmed trap (Bẫy quá ấm 1 khoá)</span><span class="v">Chỉ benchmark một URL/ID cố định để cache trúng 100%, che khuất hoàn toàn truy vấn CSDL thiếu index và độ trễ khi trượt cache.</span></div>
<div class="kv"><span class="k">Noisy neighbor (Hàng xóm ồn ào)</span><span class="v">Các tiến trình nền (tab trình duyệt, build, phép đo chạy chồng, container cùng máy) giành CPU/RAM làm <code>p95</code>/<code>p99</code> dao động khó lường.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li><strong>Coordinated omission</strong> khiến công cụ mô hình đóng như <code>ab</code> báo <code>p99 = 5 ms</code> đẹp như mơ dù server đứng hình <code>350 ms</code> mỗi giây (Demo 1: <code>4,4 ms</code> đo đóng so với <code>348,5 ms</code> đo mở — <strong>nói dối gấp 79 lần</strong> trên cùng một server!). Khắc phục tận gốc bằng cách chọn mô hình khớp tải thật, tính <code>hoàn tất − thời điểm dự định gửi</code>, và dùng công cụ có hiệu chỉnh HdrHistogram theo expected interval (như <code>wrk2</code>) hoặc executor mô hình mở (như k6).</li>
<li>Luôn kiểm tra <strong>chính máy phát tải</strong>: ở Demo 2, client nghẽn CPU tự bịa ra <code>Cli_p99 = 1.992,9 ms</code> (<code>Skip = 144</code>) trong khi server chỉ tốn <code>0,04 ms</code> ở <code>2,1% CPU</code>, còn tắt Keep-Alive đốt tới <code>800</code> socket TCP mới trong 2 giây so với <code>2</code> socket tái sử dụng khi bật Keep-Alive.</li>
<li>Tôn trọng <strong>pha làm nóng và độ đa dạng khoá</strong>: JIT (chỉ so <code>R1</code> với <code>R20</code> trong cùng một runtime, đừng so V8 với JVM trên hai hàm khác nhau) cùng hiệu ứng gộp khởi động nguội (cache rỗng + tắt Keep-Alive) làm tăng độ trễ ban đầu, còn bắn lặp 1 khoá duy nhất (<code>100% HIT, p99 = 0,3 ms</code> ở Demo 3) che mất bảng CSDL thiếu index (<code>p99 = 6,0 ms</code> ở phân bố 80/20 thực tế).</li>
<li>Đừng tin một lượt chạy ngắn trên laptop bận: Demo 4 chứng minh tải CPU nền đẩy <code>p95</code> chậm đi ~3,8–4,4 lần và trung vị <code>p99</code> chậm đi ~4,5 lần, cho thấy ngay cả <code>N = 150</code> vẫn còn lệch ~17% ở <code>p99</code> lúc máy yên, và khẳng định mẫu lớn yên tĩnh (<code>N = 1.000</code>) cộng lặp nhiều lượt giúp <em>giảm</em> dao động chứ không triệt tiêu hoàn toàn.</li>
<li>Luôn rà soát <strong>Danh sách kiểm 6 chốt chặn độ trung thực</strong> (mô hình mở · tự kiểm máy phát · cắt warm-up + khoá đa dạng · máy yên tĩnh lặp xen kẽ A-B-A · đủ mẫu + tách 2xx/5xx · ghi sổ siêu dữ liệu) trước khi ra bất kỳ quyết định kỹ thuật nào.</li>
<li>Tiếp theo ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-6-lab">Lab 1.6 &amp; Mốc dự án 1</a> (khi bài lab ra mắt): ráp toàn bộ Chương 1 — phân vị, định luật Little, điểm gãy bão hoà, bảng RED/USE và benchmark trung thực lên chính API LabFlow của bạn!</li>
</ul>

<a class="link-card" href="https://grafana.com/docs/k6/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Grafana k6 — Tài liệu chính thức</span><span class="lc-sub">Tài liệu về các executor mô hình mở (constant-arrival-rate, ramping-arrival-rate), tham số maxVUs, dropped_iterations và threshold.</span></span>
</a>
<a class="link-card" href="https://httpd.apache.org/docs/2.4/programs/ab.html" target="_blank" rel="noopener">
  <span class="lc-ico">🧪</span>
  <span class="lc-body"><span class="lc-title">Apache HTTP Server — Tài liệu ab (ApacheBench)</span><span class="lc-sub">Cờ lệnh chính thức (-k Keep-Alive, -c concurrency, -t timelimit) và lý do hiểu rõ mô hình đóng của ab giúp bạn không đọc nhầm đuôi độ trễ.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/monitoring-distributed-systems/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book — Monitoring Distributed Systems</span><span class="lc-sub">Giải thích vì sao cần đối chiếu độ trễ phía client với phía server, theo dõi bão hoà và tách lỗi để không bị phép đo đánh lừa.</span></span>
</a>
<a class="link-card" href="https://www.brendangregg.com/usemethod.html" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Brendan Gregg — Phương pháp USE</span><span class="lc-sub">Áp dụng đúng bộ kiểm Utilization, Saturation, Errors lên chính máy phát tải để đảm bảo công cụ đo không tự thành nút thắt ẩn.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/en/learn/getting-started/profiling" target="_blank" rel="noopener">
  <span class="lc-ico">🟢</span>
  <span class="lc-body"><span class="lc-title">Node.js — Hướng dẫn Profiling chính thức</span><span class="lc-sub">Tài liệu chính thức về cách V8 thực thi mã, lưu ý khi làm nóng và cách đo hiệu năng ứng dụng Node.js dưới tải thực tế.</span></span>
</a>
</div>
`,
    },
    {
      title: "1.6 — 🧪 Lab 1: Honest measurement audit & Project Milestone 1|||1.6 — 🧪 Lab chương 1 + 🛠 Mốc dự án 1",
      slug: "perf-1-6-lab",
      type: "EXERCISE",
      isFreePreview: true,
      description: "Bài lab tổng hợp Chương 1 và Mốc dự án 1: bóc trần 5 lỗi đo lường trên LabFlow v1.1 (bẫy 1 khoá, coordinated omission, cộng trung bình p99, ảo giác lỗi 503 nhanh, thiếu USE/Little/tự kiểm máy phát), tìm đầu gối bằng tải mở tăng bậc, sửa từng nút thắt theo Luật vàng và xuất Bảng số liệu một trang.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 1 · Lab 1.6 &amp; Project Milestone 1 · Measuring correctly end to end</span>
<h2>Audit a misleading benchmark, find the real knee, and lock in Milestone 1</h2>
<p class="lead">This lab pulls every lesson of Chapter 1 into one realistic performance audit: catching five measurement traps hidden inside a glowing benchmark report, verifying Little’s Law and the client-vs-server gap on live HTTP traffic, finding the saturation knee with an open-model stepped ramp, isolating two stacked bottlenecks one change at a time via a One-Page Lab Scorecard (RED + USE + LoadGen self-check), and completing Project Milestone 1.</p>

<div class="callout ok"><p><strong>🧭 Chapter 1 synthesis:</strong> This lab connects all five lessons of Chapter 1 — <a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-1-do-tre">1.1 Latency (p50/p95/p99)</a> (never averaging percentiles, client-vs-server queueing gap <code>Q_p99</code>), <a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-2-thong-luong">1.2 Throughput &amp; Little’s Law</a> (<code>L = &lambda; &times; W_mean</code> vs broken <code>p50</code>, pool sizing), <a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-3-bao-hoa">1.3 Saturation &amp; the knee</a> (open-model stepped ramp, headroom, fast 503 load shedding), <a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-4-use-red">1.4 USE, RED &amp; Four Golden Signals</a> (exposing the fast-error illusion and building a One-Page Lab Scorecard), and <a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-5-coordinated-omission">1.5 Coordinated omission</a> (closed vs open arrival, 1-key cache trap, warm-up, and load-generator self-check).</p></div>
<div class="callout ok"><p>↪ Already covered in foundational courses (optional refresher): <a href="/courses/observability-monitoring/learn?lessonSlug=obs-4-2-trung-binh-noi-doi">Observability 4.2</a> (why averages lie), <a href="/courses/observability-monitoring/learn?lessonSlug=obs-4-5-thu-thap-cai-gi">Observability 4.5</a> (what metrics to collect), <a href="/courses/system-design/learn?lessonSlug=sysd-1-2-nut-that">System Design 1.2</a> (Little’s Law &amp; bottlenecks on paper), <a href="/courses/linux-bash/learn?lessonSlug=lnx-14-2-hieu-nang">Linux &amp; Bash 14.2</a> (USE method on Linux), <a href="/courses/api-design/learn?lessonSlug=api-8-2-mot-may">API Design 8.2</a> (first single-machine load test), and <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-15-8-benchmark">OS for Developers 15.6</a> (honest OS-level benchmarking). Here we combine all of them to audit, diagnose, and fix a live multi-bottleneck HTTP API under open-model load.</p></div>

<h3>1. Context and real-world assignment</h3>
<p>Picture a scene that happens every week in SWP391 capstone teams and during OJT internships at outsourcing companies like FPT Software. After you locked in Milestone 0 (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-4-lab">Lab 0.4</a>), a junior teammate built the new <strong>LabFlow v1.1</strong> schedule lookup endpoint (<code>GET /api/slots?roomId=…</code>). They ran a quick closed-loop script on their laptop against <code>roomId=1</code>, saw <code>avg = 3.22 ms</code>, <code>p95 = 3.31 ms</code>, <code>fake_avg_p99 = 4.79 ms</code>, and <code>616.5 RPS</code>, and posted in team chat: <em>“p95 under 10 ms — ready for Monday 07:00 lab registration!”</em></p>
<p>Your Tech Lead smells trouble and assigns you Ticket <strong>PERF-106</strong>: <em>“Do not ship on a single pretty number. Audit the junior’s benchmark using Chapter 1 discipline: catch every measurement lie, build an honest open-model stepped-ramp audit with a One-Page Lab Scorecard (RED + USE + Little’s Law + LoadGen self-check), isolate and fix each bottleneck one change at a time, cross-check with ApacheBench, Redis, and a local indexed table, and prove our API meets the pre-declared SLO at 160 RPS with at least 30% pool headroom.”</em></p>
<p>Think of this lab as an <strong>independent kitchen inspection at a busy pho shop before rush hour</strong>. The junior timed only the first regular customer ordering the easiest bowl (1-key cache trap), paused their stopwatch whenever the stove cut out (coordinated omission), mixed “immediately turned away at the door” with “served a hot bowl” (fast-error illusion), averaged two separate clipboards’ p99s, and never stepped into the kitchen to check which burner or serving counter was saturated (USE). Your job is to measure like an auditor, not a cheerleader.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Stage 1 · Catch Lies</span><span class="lz-t">Expose 5 traps on the SAME server (1.1 &amp; 1.5)</span><span class="lz-d">Run closed 1-key vs closed 80/20 mix vs open 100 RPS (<code>completion &minus; intended_send_time</code>) on unfixed <code>buggy</code> mode to expose the cache trap, coordinated omission, averaged p99, and <code>Q_p99</code>/<code>ELD</code> gap.</span></div>
  <div class="lz-step"><span class="lz-k">Stage 2 · Find Knee</span><span class="lz-t">Open-model stepped ramp + Scorecard (1.2, 1.3, 1.4)</span><span class="lz-d">Sweep <code>40 &rarr; 420 RPS</code> after warm-up; record RED (split <code>All_p50</code> vs <code>OK_p50</code>/<code>OK_p99</code>), Little’s Law (<code>L_srv</code> vs <code>&lambda;&times;W</code> vs <code>&lambda;&times;p50</code>), USE (<code>Pool%</code>, <code>MaxQ</code>, <code>ELD</code>), and LoadGen (<code>GenCPU</code>, <code>Skip</code>).</span></div>
  <div class="lz-step"><span class="lz-k">Stage 3 · Golden Rule</span><span class="lz-t">Fix ONE bottleneck at a time (0.9, 1.3, 1.4)</span><span class="lz-d">Apply <code>FIX 1</code> (offload periodic 140 ms event-loop stall) and prove pool saturation still breaches SLO; then apply <code>FIX 2</code> (cut simulated cold-miss work <code>75 ms &rarr; 14 ms</code> modeling a query/index fix) and verify &ge;30% headroom even at 420 RPS.</span></div>
  <div class="lz-step"><span class="lz-k">Stage 4 · Cross-Check</span><span class="lz-t">Verify with <code>ab</code>, Redis 8 &amp; SQLite 80k (1.4 &amp; 1.5)</span><span class="lz-d">Prove C-based <code>ab -t 2 -c 4</code> still falls for coordinated omission on <code>buggy</code>, inspect Redis 8 USE memory saturation (<code>noeviction</code> vs <code>allkeys-lru</code>), and separately prove on 80,000-row SQLite how a B-Tree index eliminates table scans.</span></div>
  <div class="lz-step"><span class="lz-k">Stage 5 · Milestone 1</span><span class="lz-t">Audit JSON &amp; Course Project M1 (All of Ch 1)</span><span class="lz-d">Emit a structured Milestone 1 Audit JSON, log every step in <code>perf-log.md</code>, and run the exact same audit on your chosen course-long project.</span></div>
</div>

<h3>2. Numbered requirements</h3>
<p>Complete these <strong>five mandatory requirements</strong> before inspecting the reference solution:</p>
<ol>
  <li><strong>Expose all five measurement lies on the untouched starter server:</strong> Run <code>chay/perf-1-6-lab/01-flawed-benchmark-starter.mjs</code> and identify every flaw behind its <em>“SHIP IT!”</em> verdict: (a) 1-key 100% cache hit hiding cold misses, (b) closed-model <code>c=2</code> wait-then-send hiding periodic event-loop stalls (coordinated omission), (c) averaging worker p99s instead of merging raw latencies, (d) failing to split <code>2xx</code> and <code>5xx</code> latencies (fast-error illusion), and (e) omitting USE, Little’s Law, and LoadGen self-checks.</li>
  <li><strong>Build an honest Open-Model Stepped Ramp with a One-Page Lab Scorecard:</strong> After warming up the server, sweep an open-model fixed-rate arrival generator (measuring Gil Tene’s <code>completion &minus; intended_send_time</code>) across five steps (<code>40, 80, 160, 240, 420 RPS</code>) using a realistic 80% hot / 20% cold key mix. Print RED (<code>GoodRPS</code>, <code>Err%</code>, <code>All_p50</code> vs <code>OK_p50</code>, <code>OK_p99</code>), Client vs Server (<code>SrvP99</code>, <code>Q_p99</code>), Little’s Law (<code>L_srv</code> vs <code>&lambda;&times;W_mean</code> vs <code>&lambda;&times;W_p50</code>), USE (<code>Pool%</code>, <code>MaxQ</code>, <code>ELDp99</code>), and LoadGen self-check (<code>GenCPU</code>, <code>Skip</code>, <code>NewSock</code>).</li>
  <li><strong>Catch both stacked bottlenecks one change at a time (Golden Rule):</strong> Declare your SLO <em>before</em> running: at <code>160 RPS</code> open-model 80/20 mix, <code>OK_p99 &lt;= 40.0 ms</code>, <code>Err &lt;= 1.0%</code>, <code>PoolUtil &lt;= 70.0%</code> (at least 30% headroom), and <code>GenCPU &lt; 60%</code> with <code>Skip = 0</code>. Measure <code>BEFORE</code>, then <code>FIX 1</code> (only remove the periodic synchronous event-loop stall — keeping simulated cold-miss work at 75 ms), then <code>FIX 2</code> (keep stall removed and lower the mock server’s simulated cold-miss delay from 75 ms to 14 ms to model the effect of fixing a slow query/index). Prove why stopping after <code>FIX 1</code> would still fail Monday’s peak.</li>
  <li><strong>Cross-check across tools and data layers:</strong> (a) Run ApacheBench <code>ab -q -k -t 2 -c 4</code> on both <code>buggy</code> and <code>fix2</code> to see with your own eyes why <code>ab</code> reports <code>p99 = 4 ms</code> even when <code>max = 142 ms</code>; (b) run real Redis 8 (via <code>cong-cu/redis-tam.mjs</code> from <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-3-cai-lab">Lesson 0.3</a>) at <code>maxmemory 2mb</code> comparing <code>noeviction</code> vs <code>allkeys-lru</code> through USE lenses; (c) independently verify on an 80,000-row SQLite table how a composite B-Tree index <code>(room_id, status, slot_date)</code> turns a full scan into a covering-index search.</li>
  <li><strong>Export a Milestone 1 Audit JSON and apply to your course project:</strong> Produce a machine-readable JSON audit report with all five lies caught, Little’s Law audit numbers, before/after verdicts at 160 RPS and 420 RPS, and an honest scope note (short step duration, Node ELD resolution baseline, simulated cold-query parameter vs separate in-memory SQLite proof), then replicate this audit on your own project repository under Git tag <code>milestone-1</code>.</li>
</ol>

<div class="callout danger"><p><strong>Legal &amp; safety reminder (mandatory):</strong> Every script in this lab strictly targets <code>127.0.0.1</code> (ports <code>19733–19737</code>) with automatic shutdown timers and cleanup inside <code>finally</code>. Never run open-model stepped ramps, <code>ab</code>, or <code>k6</code> against any third-party site, school portal, or production server without written authorization and an announced testing window (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-2-an-toan">Lesson 0.2</a>).</p></div>

<h3>3. Starter code (runs for real — built-in Node.js modules only)</h3>
<p>The starter script <code>chay/perf-1-6-lab/01-flawed-benchmark-starter.mjs</code> runs out of the box on Node 22+ with zero external packages. It spawns the LabFlow v1.1 API in a separate child process (<code>127.0.0.1:19733</code>) with the exact same server parameters used across the whole lab — a periodic <strong>140 ms synchronous stall</strong> on the main thread every 550 ms (simulating a blocking stats job) and a <strong>narrow 4-slot pool</strong> where hot rooms (<code>roomId &lt;= 20</code>) hit cache in 2 ms while cold rooms (<code>21..100</code>) simulate a 75 ms DB miss and overflow above <code>MAX_QUEUE = 6</code> sheds fast HTTP <code>503</code>. Then the parent process runs the junior’s flawed benchmark:</p>

<pre><code class="language-javascript">// chay/perf-1-6-lab/01-flawed-benchmark-starter.mjs (key excerpts — full file in chay/perf-1-6-lab/)
// Server child (--server on 127.0.0.1:19733):
const POOL_LIMIT = 4;
const MAX_QUEUE = 6;
const stallTimer = setInterval(() =&gt; { burnCpuMs(140); }, 550); // blocks event loop every 550 ms!
// Hot keys (roomId &lt;= 20): 2 ms cache hit | Cold keys (21..100): 75 ms simulated DB work
// When active == 4 and queue.length == 6 -&gt; returns HTTP 503 immediately (&lt; 1 ms when loop isn't stalled)

// Junior's flawed parent runner:
// FLAW 1: No warm-up, hits ONLY roomId=1 (100% cache hit!)
// FLAW 2: Closed model (c=2 workers waiting for response -&gt; Coordinated Omission!)
await Promise.all([0, 1].map(async (w) =&gt; {
  for (let i = 0; i &lt; 300; i++) {
    const r = await getOnce('/api/slots?roomId=1');
    workerLatencies[w].push(r.ms);
  }
}));
// FLAW 3: Averages two workers' p99 instead of merging raw samples!
const fakeAvgP99 = (w0P99 + w1P99) / 2;</code></pre>

<p>Run the starter script on your machine to see the deceptively green report:</p>
<pre><code class="language-bash">node chay/perf-1-6-lab/01-flawed-benchmark-starter.mjs</code></pre>

<p>Real output measured on the authoring machine (macOS arm64, Node v26.8.1, single run — your machine’s exact numbers will vary):</p>
<div class="out">=== Lab 1.6 Starter — Junior Benchmark on LabFlow v1.1 (127.0.0.1:19733, 1 run) ===
Env: darwin arm64 | Node v26.8.1
Workload: CLOSED model (c=2, n=600, wait-then-send) | URL: /api/slots?roomId=1 (single key)
Junior report: RPS=616.5 | avg=3.22ms | p50=2.81ms | p95=3.31ms | fake_avg_p99=4.79ms | max=141.96ms
Junior verdict: "p95 &lt; 10ms, avg &lt; 5ms — SHIP IT FOR MONDAY 07:00!"
--- Hidden clues on /metrics that Junior NEVER checked ---
  server ok200=600 | err503=0 | cacheHit=100% | srvHandlerP99=3.2ms | eldP99=11.3ms
Audit flags: [1] 1-key 100% cache trap | [2] closed-model CO | [3] averaged p99 | [4] no 2xx/5xx split | [5] no USE/Little/LoadGen check</div>

<p><strong>Pause and read the crime scene in that single output block:</strong></p>
<ul>
  <li>Look at <code>fake_avg_p99 = 4.79 ms</code> right next to <code>max = 141.96 ms</code>! A 140 ms event-loop freeze <em>did</em> happen during the run, yet because only <code>c = 2</code> closed workers paused while waiting for their 2 in-flight requests to finish, only 2 out of 600 requests (0.33% &lt; 1%) hit the stall — so <strong>coordinated omission</strong> kept <code>p99</code> looking spotless at <code>4.79 ms</code>!</li>
  <li>Look at <code>cacheHit = 100%</code>: hitting <code>roomId=1</code> over and over meant the 75 ms cold-miss path was executed <strong>zero times</strong>. The benchmark never tested the real 80/20 distribution of 100 rooms.</li>
  <li>Look at <code>fake_avg_p99</code>: the starter <em>code</em> commits the percentile-averaging bug <code>(w0P99 + w1P99) / 2</code>, though because both workers ran identical traffic with equal counts (300 each), the numbers happen to look close here — Stage 1D of the solution proves with skewed worker sizes (<code>n=10</code> vs <code>n=1000</code>) how badly averaging p99 blows up (<code>101.5 ms</code> vs true <code>3.0 ms</code>).</li>
  <li>Look at <code>err503 = 0</code> and missing USE/Little/LoadGen metrics: at 2 ms work per hot key, <code>c = 2</code> never pushed the 4-slot pool past 50% utilization — leaving the real knee and overload behavior completely invisible.</li>
</ul>

<h3>4. Three-tier hints (read one level at a time)</h3>
<p>Try fixing the audit yourself first. Only read Tier 1 if stuck, then Tier 2, then Tier 3.</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Tier 1 · Direction</span><span class="lz-v">Never trust a closed-loop 1-key test. First, keep the server completely untouched (<code>buggy</code>) and change ONLY the load generator: switch to a realistic 80% hot (<code>1..20</code>) / 20% cold (<code>21..100</code>) mix, add a warm-up phase, and switch to an <strong>open-model fixed-rate arrival loop</strong> where each request’s latency is measured from its <code>intended_send_time</code> (<code>done &minus; intended</code>) rather than when the previous request finished. Watch <code>OK_p99</code> jump by more than an order of magnitude immediately.</span></div>
  <div class="lz-layer"><span class="lz-k">Tier 2 · Structure</span><span class="lz-v">Instrument the server’s <code>/metrics</code> endpoint to integrate exact time-weighted in-flight concurrency (<code>areaInFlight / winMs</code> = <code>L_srv</code>) and pool active fraction (<code>areaActivePool / (winMs * POOL_LIMIT)</code> = <code>PoolUtil%</code>), alongside <code>monitorEventLoopDelay({ resolution: 10 })</code> and <code>x-server-handler-ms</code>. On the client, split latencies into <code>All_p50</code> (200 + 503) vs <code>OK_p50</code> / <code>OK_p99</code> (200 only), compute per-request queueing <code>Q_p99 = p99(respMs &minus; srvHandlerMs)</code>, and track generator health (<code>GenCPU</code> via <code>process.cpuUsage()</code>, <code>Skip</code> when scheduling lags &gt; 40 ms, and <code>NewSock</code> via wrapping <code>http.Agent.createConnection</code>).</span></div>
  <div class="lz-layer"><span class="lz-k">Tier 3 · Almost the answer</span><span class="lz-v">Add a <code>?mode=</code> switch on the server with strictly 1 change per stage: <code>buggy</code> (140 ms sync stall every 550 ms + 75 ms simulated cold query, <code>pool=4</code>), <code>fix1</code> (sync stall OFF, 75 ms simulated cold query kept), and <code>fix2</code> (sync stall OFF, simulated cold query cut to 14 ms, <code>pool=4</code>). Sweep <code>40, 80, 160, 240, 420 RPS</code> in open mode on <code>buggy</code>, then compare <code>BEFORE</code> vs <code>FIX 1</code> vs <code>FIX 2</code> at both target peak (<code>160 RPS</code>) and overload (<code>420 RPS</code>). Notice at <code>420 RPS</code> on <code>FIX 1</code> how instant 503 errors plus fast 2 ms cache hits drag <code>All_p50</code> down to <code>1.8 ms</code> while <code>OK_p50</code> stays at <code>29.7 ms</code> — proving why RED requires separating 2xx from 5xx!</span></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — Celebrating low <code>All_p50</code> during overload or low <code>ab p99</code> during periodic stalls.</strong> When an overloaded server sheds traffic with fast <code>&lt; 1 ms</code> HTTP <code>503</code> responses (or <code>429</code>/<code>502</code>), combined <code>All_p50</code> collapses as soon as the <strong>fast group</strong> (instant <code>503</code>s <em>plus</em> fast 2 ms cache-hit <code>200</code>s) exceeds 50% of all samples — on <code>FIX 1 @ 420 RPS</code>, just <code>47.4%</code> errors plus fast cache hits already drag <code>All_p50</code> down to <code>1.8 ms</code> while <code>OK_p50</code> is <code>29.7 ms</code> (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-4-use-red">Lesson 1.4</a>). Conversely, the “<code>503</code> returns in <code>&lt; 1 ms</code>” condition holds <em>only when the event loop is not stalled</em>: on <code>BEFORE (buggy) @ 420 RPS</code>, errors hit <code>53.0%</code> yet <code>All_p50</code> stays at <code>13.5 ms</code> (still half of <code>OK_p50 = 25.9 ms</code>) because the 140 ms synchronous freezes delay even <code>503</code> responses! Similarly, a closed-loop tool like <code>ab</code> pauses sending whenever the server freezes, so <code>ab</code> reports <code>p99 = 4 ms</code> even while <code>max = 142 ms</code> (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-5-coordinated-omission">Lesson 1.5</a>). Always split <code>2xx</code> vs <code>5xx</code> latencies and verify periodic stalls with an open-model arrival generator.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Trap — Plugging <code>p50</code> into Little’s Law or forgetting generator saturation.</strong> Little’s Law (<code>L = &lambda; &times; W</code>) holds strictly for the <strong>arithmetic mean</strong> <code>W_mean</code>, NEVER for the median <code>p50</code> (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-2-thong-luong">Lesson 1.2</a>). On our 80/20 hot/cold distribution at <code>160 RPS</code>, <code>&lambda; &times; W_mean</code> equals <code>3.29</code> (matching <code>L_srv = 3.29</code>), while <code>&lambda; &times; p50</code> gives <code>0.32</code> — underestimating concurrency by <strong>over 10&times;</strong>! And never trust any load test unless you also log <code>GenCPU</code>, <code>Skip</code>, and <code>NewSock</code> to prove the load generator itself did not saturate first.</p></div>

<h3>5. Grading rubric (10 points total)</h3>
<p>Grade your work honestly against every criterion before marking Lab 1.6 complete:</p>
<table>
  <thead>
    <tr><th>Criterion</th><th>Pass criteria (full marks)</th><th>Points</th></tr>
  </thead>
  <tbody>
    <tr><td>1. Expose all 5 measurement lies</td><td>Proves on untouched <code>buggy</code> mode how 1-key caching, closed-model CO, averaged worker p99s (including skewed worker sizes <code>n=10</code> vs <code>n=1000</code>), mixed 2xx/5xx latencies, and missing USE/Little/LoadGen checks create a false “SHIP IT!” verdict.</td><td>2.0</td></tr>
    <tr><td>2. Open-model stepped ramp &amp; Scorecard</td><td>Runs warm-up, sweeps 5 open-model rates measuring <code>completion &minus; intended_send_time</code>, splits <code>All_p50</code> vs <code>OK_p50</code>/<code>OK_p99</code>, tracks <code>Q_p99</code> &amp; <code>SrvP99</code>, and logs LoadGen <code>GenCPU</code>, <code>Skip</code>, <code>NewSock</code>.</td><td>2.0</td></tr>
    <tr><td>3. Little’s Law &amp; USE diagnosis</td><td>Verifies <code>L_srv</code> against <code>&lambda; &times; W_mean</code> using measured server throughput <code>&lambda;</code> (explaining why <code>&lambda; &times; p50</code> fails on skewed traffic) and uses USE signals (<code>ELDp99</code>, <code>Pool%</code>, <code>MaxQ</code>) to pinpoint both event-loop stalling and pool saturation.</td><td>2.0</td></tr>
    <tr><td>4. Golden Rule 1-by-1 fixes</td><td>Applies strictly 1 change per step (<code>FIX 1</code> offload stall &rarr; still fails SLO at 160/420 RPS; <code>FIX 2</code> cut simulated cold query 75 &rarr; 14 ms &rarr; passes 160 &amp; 420 RPS meeting the pre-declared &ge;30% pool headroom SLO; achieved: 80.9% at 160 RPS, 52.7% at 420 RPS).</td><td>2.0</td></tr>
    <tr><td>5. Cross-check &amp; Milestone 1 report</td><td>Cross-checks with <code>ab -t 2 -c 4</code>, real Redis 8 (<code>noeviction</code> vs <code>allkeys-lru</code>), and an independent 80,000-row SQLite indexed query; outputs Milestone 1 Audit JSON with honest scope notes and commits tag <code>milestone-1</code>.</td><td>2.0</td></tr>
  </tbody>
</table>

<h3>✅ Reference solution (read after trying)</h3>
<h4>Part 1 — Full Chapter 1 Honest Audit (<code>02-honest-audit-solution.mjs</code>)</h4>
<p>This script needs only built-in Node.js modules and runs all four stages in ~15 seconds against a separate server child process on <code>127.0.0.1:19734</code>:</p>

<pre><code class="language-javascript">// chay/perf-1-6-lab/02-honest-audit-solution.mjs (core measurement excerpts)
// 1. Server-side time-integrated Little's Law &amp; USE pool utilization:
function updateIntegrals(now = performance.now()) {
  const dt = now - lastT;
  if (dt &gt; 0) {
    areaInFlight += (active + queue.length) * dt; // -&gt; L_srv = areaInFlight / winMs
    areaActivePool += active * dt;                // -&gt; Pool% = areaActivePool / (winMs * POOL_LIMIT)
    lastT = now;
  }
}

// 2. Open-model fixed-rate arrival measuring Gil Tene response time (done - intended):
for (let i = 0; i &lt; totalExpected; i++) {
  const intended = t0 + i * intervalMs;
  const wait = intended - performance.now();
  if (wait &gt; 1.5) await new Promise((r) =&gt; setTimeout(r, Math.floor(wait)));
  if (performance.now() - intended &gt; 40) skipped++; // LoadGen self-check
  promises.push(sendReq(agent, &#96;/api/slots?roomId=&#36;{pickRoom(singleKey)}&amp;mode=&#36;{mode}&#96;, intended));
}
// Inside sendReq(): respMs = done - intended; queueMs = Math.max(0, respMs - srvHandlerMs);</code></pre>

<pre><code class="language-bash">node chay/perf-1-6-lab/02-honest-audit-solution.mjs</code></pre>

<p>Real output measured on the authoring machine (macOS arm64, Node v26.8.1, single run — your machine’s exact numbers will differ):</p>
<div class="out">=== Lab 1.6 Reference Solution — Honest Chapter 1 Audit (127.0.0.1:19734, 1 run) ===
Env: darwin arm64 | Node v26.8.1
Pre-declared SLO at 160 RPS (open, 80/20 mix): OK_p99 &lt;= 40.0ms | Err &lt;= 1.0% | PoolUtil &lt;= 70.0% | GenCPU &lt; 60%

--- [Stage 1] Exposing Benchmark Lies on buggy Server (before any code fix) ---
  1A. Closed c=2, 1-key (junior)  | Sent=681 | RPS=566.9 | Hit=  100% | OK_p50=  2.8ms | OK_p99=  3.2ms | max=143.0ms | fakeAvgP99=3.2ms
  1B. Closed c=2, 80/20 mix       | Sent=128 | RPS=100.9 | Hit= 82.8% | OK_p50=  2.8ms | OK_p99=212.7ms | max=212.7ms | fakeAvgP99=205.0ms
  1C. Open 100 RPS, 80/20 (truth) | Sent=130 | RPS= 94.8 | Hit= 79.3% | OK_p50=  4.6ms | OK_p99=214.4ms | Srv_p99=213.4ms | Q_p99=135.4ms | ELD=149.4ms
  1D. Avg-p99 trap (nA=10,nB=1000)| wA_p99=200.0ms | wB_p99=  3.0ms | fake_avg_p99=101.5ms | true_merged_p99=3.0ms (33.8x error!)

--- [Stage 2] Open-Model Stepped Ramp on buggy (1.1s/step) — One-Page Lab Scorecard ---
Target | GoodRPS |  Err% | All_p50 | OK_p50 | OK_p99 | SrvP99 | L_srv | lam*W | lam*p50 | Pool% | MaxQ | ELDp99 | GenCPU | Skip
    40 |    40.0 |  0.0% |     4.7 |    4.7 |  194.9 |  194.0 |  1.09 |  1.09 |    0.10 | 27.1% |    1 |  141.6 |   1.1% |    0
    80 |    72.2 |  3.4% |     5.1 |    4.7 |  208.2 |  180.7 |  2.04 |  2.04 |    0.19 | 48.5% |    6 |  145.8 |   1.9% |    0
   160 |   124.5 | 17.6% |     4.2 |    3.7 |  202.9 |  191.1 |  3.29 |  3.29 |    0.32 | 64.9% |    6 |  140.5 |   2.8% |    0
   240 |   157.1 | 30.7% |     8.2 |    3.9 |  208.6 |  197.5 |  5.02 |  5.02 |    0.41 | 78.7% |    6 |  145.4 |   3.9% |    0
   420 |   179.0 | 53.0% |    13.5 |   25.9 |  228.7 |  178.5 |  7.88 |  7.88 |    4.29 | 94.8% |    6 |  143.1 |   6.0% |    0

--- [Stage 3] Golden Rule Isolation (1 change at a time, 1.1s/run, open 80/20 mix) ---
BEFORE (stall + cold 75ms) @160  | Good=124.5 | Err=17.6% | All50= 4.2 | OK50= 3.7 | OK99=202.9 | Pool=64.9% | L=3.29/3.29 | ELD=140.5 | Gen= 2.8% | FAIL
FIX 1  (no stall, 75ms)    @160  | Good=148.8 | Err= 1.1% | All50= 3.4 | OK50= 3.4 | OK99= 82.6 | Pool=58.9% | L=2.82/2.82 | ELD= 11.7 | Gen= 2.9% | FAIL
FIX 2  (no stall, 14ms)    @160  | Good=160.5 | Err= 0.0% | All50= 3.1 | OK50= 3.1 | OK99= 16.3 | Pool=19.1% | L=0.76/0.76 | ELD= 11.6 | Gen= 2.3% | PASS
--- Overload stress &amp; fast-503 illusion check @420 RPS ---
BEFORE (stall + cold 75ms) @420  | Good=179.0 | Err=53.0% | All50=13.5 | OK50=25.9 | OK99=228.7 | Pool=94.8% | L=7.88/7.88 | ELD=143.1 | Gen= 6.0% | FAIL
FIX 1  (no stall, 75ms)    @420  | Good=206.2 | Err=47.4% | All50= 1.8 | OK50=29.7 | OK99=140.1 | Pool=95.5% | L=8.38/8.38 | ELD= 11.4 | Gen= 3.9% | FAIL
FIX 2  (no stall, 14ms)    @420  | Good=416.0 | Err= 0.0% | All50= 2.6 | OK50= 2.6 | OK99= 15.3 | Pool=47.3% | L=1.90/1.90 | ELD= 10.9 | Gen= 3.7% | PASS

--- [Stage 4] Milestone 1 Audit Report JSON ---
{
  "milestone": "milestone-1",
  "ticket": "PERF-106",
  "slo_160rps": {
    "ok_p99_ms_max": 40,
    "err_pct_max": 1,
    "pool_util_pct_max": 70,
    "gen_cpu_pct_max": 60
  },
  "lies_caught": [
    "1-key 100% cache hit hid 75ms cold misses",
    "closed-model c=2 hid 140ms periodic event-loop stall (coordinated omission)",
    "averaging worker p99s broke percentile math (101.5ms fake avg vs 3.0ms true merged)",
    "mixing fast 503 with 200 pulled All_p50 down once fast responses (503 + cache hits) exceeded 50%",
    "missing USE + Little Law + LoadGen self-check hid pool saturation"
  ],
  "little_law_audit_fix2_160rps": {
    "l_server_measured": 0.76,
    "lambda_times_w_mean": 0.76,
    "lambda_times_w_p50_wrong": 0.41
  },
  "before_160rps": {
    "ok_p99_ms": 202.9,
    "err_pct": 17.6,
    "pool_util_pct": 64.9,
    "eld_p99_ms": 140.5,
    "verdict": "FAIL"
  },
  "fix1_offload_stall_160rps": {
    "ok_p99_ms": 82.6,
    "err_pct": 1.1,
    "pool_util_pct": 58.9,
    "eld_p99_ms": 11.7,
    "verdict": "FAIL"
  },
  "fix2_sim_cold_14ms_160rps": {
    "ok_p99_ms": 16.3,
    "err_pct": 0,
    "pool_util_pct": 19.1,
    "eld_p99_ms": 11.6,
    "gen_cpu_pct": 2.3,
    "new_sockets": 3,
    "verdict": "PASS"
  },
  "overload_420rps_fast_error_illusion": {
    "before_err_pct": 53,
    "before_all_p50_ms": 13.5,
    "before_ok_p50_ms": 25.9,
    "fix1_err_pct": 47.4,
    "fix1_all_p50_ms": 1.8,
    "fix1_ok_p50_ms": 29.7,
    "fix2_err_pct": 0,
    "fix2_ok_p99_ms": 15.3
  },
  "overall_verdict": "PASS"
}</div>

<h4>Reading the One-Page Lab Scorecard like a senior engineer</h4>
<table>
  <thead>
    <tr><th>State &amp; Load</th><th>GoodRPS / Err%</th><th>All_p50 vs OK_p50</th><th>OK_p99</th><th>USE (Pool% / ELD)</th><th>GenCPU / Verdict</th></tr>
  </thead>
  <tbody>
    <tr><td><code>BEFORE</code> @ 160 RPS</td><td>124.5 / <strong>17.6%</strong></td><td>4.2 vs 3.7 ms</td><td><strong>202.9 ms</strong></td><td>Pool 64.9% · <strong>ELD 140.5 ms</strong></td><td>2.8% · <strong>FAIL</strong></td></tr>
    <tr><td><code>FIX 1</code> (no stall) @ 160 RPS</td><td>148.8 / 1.1%</td><td>3.4 vs 3.4 ms</td><td><strong>82.6 ms</strong></td><td>Pool 58.9% · ELD 11.7 ms</td><td>2.9% · <strong>FAIL</strong></td></tr>
    <tr><td><code>FIX 2</code> (sim 14ms cold) @ 160 RPS</td><td><strong>160.5 / 0.0%</strong></td><td>3.1 vs 3.1 ms</td><td><strong>16.3 ms</strong></td><td><strong>Pool 19.1%</strong> · ELD 11.6 ms</td><td>2.3% · <strong>PASS</strong></td></tr>
    <tr><td><code>BEFORE</code> @ 420 RPS</td><td>179.0 / <strong>53.0%</strong></td><td><strong>13.5 vs 25.9 ms</strong></td><td><strong>228.7 ms</strong></td><td><strong>Pool 94.8%</strong> · <strong>ELD 143.1 ms</strong></td><td>6.0% · <strong>FAIL</strong></td></tr>
    <tr><td><code>FIX 1</code> (no stall) @ 420 RPS</td><td>206.2 / <strong>47.4%</strong></td><td><strong>1.8 vs 29.7 ms</strong></td><td><strong>140.1 ms</strong></td><td><strong>Pool 95.5%</strong> · ELD 11.4 ms</td><td>3.9% · <strong>FAIL</strong></td></tr>
    <tr><td><code>FIX 2</code> (sim 14ms cold) @ 420 RPS</td><td><strong>416.0 / 0.0%</strong></td><td>2.6 vs 2.6 ms</td><td><strong>15.3 ms</strong></td><td><strong>Pool 47.3%</strong> · ELD 10.9 ms</td><td>3.7% · <strong>PASS</strong></td></tr>
  </tbody>
</table>

<p><strong>Four honest engineering notes you MUST be able to explain when presenting these numbers:</strong></p>
<ol>
  <li><strong>Why <code>FIX 1</code> alone is NOT enough — and what <code>FIX 2</code> actually models:</strong> Offloading the periodic 140 ms stall cut <code>ELD</code> from <code>140.5 ms</code> down to <code>11.7 ms</code> and cut <code>OK_p99</code> at 160 RPS from <code>202.9 ms</code> to <code>82.6 ms</code> — yet <code>FIX 1</code> still <strong>failed primarily because <code>OK_p99 = 82.6 ms</code> is more than double the <code>40 ms</code> SLO</strong> (note: on a short 1.1 s window of ~176 requests, <code>Err = 1.1%</code> is only ~2 errors and is statistically noisy, so do not claim failure from that error count alone), and collapsed at 420 RPS with <code>Pool = 95.5%</code> and <code>47.4%</code> errors! Scanning USE after <code>FIX 1</code> exposed the second bottleneck: 75 ms cold misses starving the 4-slot pool. In <code>02-honest-audit-solution.mjs</code>, <code>FIX 2</code> changes the server’s <code>setTimeout</code> cold-miss parameter from <code>75 ms &rarr; 14 ms</code> — <strong>explicitly a simulated parameter modeling the effect of fixing a slow query or adding an index, NOT a real database query running inside the mock HTTP server</strong>. That change dropped <code>OK_p99</code> to <code>16.3 ms</code> (roughly <strong>12.4&times; lower than BEFORE</strong> — single short run, directional only) and brought <code>Pool</code> down to <code>19.1%</code> at 160 RPS (<code>80.9%</code> headroom) and <code>47.3%</code> even at 420 RPS (<code>52.7%</code> headroom, well above our &ge;30% SLO).</li>
  <li><strong>The fast-error illusion caught live at <code>420 RPS</code> (compare <code>FIX 1</code> vs <code>BEFORE</code>):</strong> Look at <code>FIX 1 @ 420 RPS</code>: errors are <code>47.4%</code> (still below 50%!), yet because the event loop is no longer stalled, every HTTP <code>503</code> returns in <code>&lt; 1 ms</code>; combined with fast 2 ms cache-hit <code>200</code>s, the “fast group” exceeds 50% of all samples and drags <code>All_p50</code> down to <strong><code>1.8 ms</code></strong> while successful users actually wait <strong><code>29.7 ms</code> at <code>OK_p50</code> (16.5&times; slower)</strong> and <strong><code>140.1 ms</code> at <code>OK_p99</code></strong>. Now compare <code>BEFORE (buggy) @ 420 RPS</code>: errors reach <code>53.0%</code> (&gt; 50%), yet <code>All_p50</code> stays at <code>13.5 ms</code> (not <code>&lt; 1 ms</code>) because the 140 ms synchronous freezes delay even <code>503</code> rejections — proving that “503 returns in &lt; 1 ms” only holds when the event loop is healthy (and even with stalls, <code>All_p50 = 13.5 ms</code> still severely understates <code>OK_p50 = 25.9 ms</code>). Also look at Stage <code>1D</code>: averaging p99 across unequal workers (<code>n=10</code> at <code>200 ms</code> vs <code>n=1000</code> at <code>3 ms</code>) reports <code>101.5 ms</code> instead of the true merged <code>3.0 ms</code> (a <strong>33.8&times; error</strong>).</li>
  <li><strong>Mathematical honesty on Little’s Law &amp; Node’s ELD baseline:</strong> Why does <code>L_srv</code> match <code>lam*W</code> to two decimal places (<code>3.29/3.29</code>, <code>0.76/0.76</code>) in Stage 2 and Stage 3? Because each step drains all in-flight requests before reading <code>/metrics</code>, so over that closed interval the time-integral of in-flight requests equals <code>&lambda;_srv &times; W_srv_mean</code> by algebraic identity. <strong>Important:</strong> this exact match only proves our server instrumentation is consistent — it does <em>not</em> prove the system is healthy (notice it matches on failing <code>buggy</code> too: <code>7.88/7.88</code>!). Also note that <code>&lambda;</code> here is the server’s <strong>measured completion throughput</strong> (<code>ok200 / winSec</code>, e.g., <code>124.5 RPS</code> on <code>buggy @ 160</code>), NOT the target arrival rate <code>160 RPS</code>. Meanwhile, replacing <code>W_mean</code> with <code>W_p50</code> (<code>lam*p50</code>) still breaks badly (<code>0.32</code> vs <code>3.29</code> at 160 RPS on <code>buggy</code>, and <code>0.41</code> vs <code>0.76</code> on <code>FIX 2</code>). Finally, in Node.js, <code>monitorEventLoopDelay({ resolution: 10 })</code> always reports an idle baseline of roughly <code>resolution</code> (<code>+1–2 ms</code>) across all operating systems (because Node measures timer lag including its sampling interval), so subtract this ~10–12 ms floor when reading ELD (<code>10.9–11.7 ms</code> is healthy idle, whereas <code>140–149 ms</code> on <code>buggy</code> proves the 140 ms freeze).</li>
  <li><strong>Scope honesty &amp; run duration:</strong> To keep the lab runnable in ~15 seconds on a laptop, each ramp step runs <code>1.1 s</code> (~44 to 460 requests per step — meaning at 160 RPS, <code>p99</code> is just the 2nd slowest sample and <code>1.1%</code> error is ~2 requests). Treat single short-run numbers (such as the <code>12.4&times;</code> ratio) as directional only. For real validation on your machine or staging, hold each step for <strong>&ge; 30 seconds</strong> (ideally <strong>1–3 minutes</strong>) or repeat <strong>3 runs</strong> so <code>p99</code> and error rates stabilize across many cycles.</li>
</ol>

<h4>Part 2 — Independent cross-check: ApacheBench (<code>ab</code>), Redis 8 USE &amp; SQLite 80k Index (<code>03-ab-redis-sqlite-crosscheck.mjs</code>)</h4>
<p><em>Prerequisite:</em> Part B of <code>chay/perf-1-6-lab/03-ab-redis-sqlite-crosscheck.mjs</code> uses <code>cong-cu/redis-tam.mjs</code> (created in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-3-cai-lab">Lesson 0.3</a>) plus local <code>redis-server</code> and <code>ioredis</code>, and Part A uses ApacheBench <code>/usr/sbin/ab</code>. Part C uses Node’s built-in <code>node:sqlite</code> (<strong>requires Node &ge; 22.13</strong> out of the box, or pass <code>--experimental-sqlite</code> on Node 22.5–22.12; an <code>ExperimentalWarning</code> on Node 22 is normal) as an <strong>independent database benchmark</strong> on 80,000 rows proving how a composite B-Tree index removes full-table scans — separate from the simulated <code>75 &rarr; 14 ms</code> <code>setTimeout</code> inside the mock HTTP server above.</p>

<pre><code class="language-bash">node chay/perf-1-6-lab/03-ab-redis-sqlite-crosscheck.mjs</code></pre>

<p>Real output measured on the authoring machine (macOS arm64, Node v26.8.1, ApacheBench 2.3, Redis 8.2.2, single run — your machine will differ):</p>
<div class="out">=== Lab 1.6 Cross-Check — ApacheBench (ab) + Redis 8 USE + SQLite 80k Index ===
Env: darwin arm64 | Node v26.8.1

--- [Part A] ApacheBench (ab -q -k -t 2 -c 4) — Closed Model vs Periodic 140ms Stall ---
  ab on buggy (140ms stall ON)  : n=2411 | RPS=1204.34 | mean=3.321ms | p50=3ms | p95=3ms | p99=4ms | max=142ms | failed=0
  ab on fix2  (140ms stall OFF) : n=2986 | RPS=1492.43 | mean=2.680ms | p50=3ms | p95=3ms | p99=4ms | max=7ms | failed=0

--- [Part B] Real Redis 8 USE Memory Check (maxmemory=2mb, 127.0.0.1:19737) ---
  Redis 8.2.2 | 120 x 24KB writes into 2MB cap:
  BEFORE (noeviction)  : ok=37/120 | OOM_err=83 | MemUtil=99.9% | evicted_keys=0
  AFTER  (allkeys-lru) : ok=120/120 | OOM_err=0 | MemUtil=99.9% | evicted_keys=83

--- [Part C] Local Database (node:sqlite, 80,000 rows) Before/After Composite Index ---
  BEFORE (no index)   : p50=2.27ms | p95=2.56ms | p99=2.71ms | plan=SCAN lab_slots -&gt; USE TEMP B-TREE FOR ORDER BY
  AFTER  (B-tree idx) : p50=0.01ms | p95=0.02ms | p99=0.06ms | plan=SEARCH lab_slots USING COVERING INDEX idx_lab_slots_room_status_date (room_id=? AND status=?)
  Query p99 speedup   : 44.6x (in-memory SQLite scan; full PostgreSQL pgbench version in Lesson 1.3)</div>

<p>Look at all three cross-checks together: (1) In Part A, <code>ab -t 2 -c 4</code> ran across multiple 140 ms freezes (proven by <code>max = 142 ms</code> and 20% lower throughput <code>1204 vs 1492 RPS</code>), yet reported <code>p99 = 4 ms</code> on BOTH <code>buggy</code> and <code>fix2</code> — textbook proof that you can never certify tail latency SLOs with a closed-loop tool alone! (2) In Part B, Redis 8 at <code>MemUtil = 99.9%</code> shows the exact USE distinction from <a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-4-use-red">Lesson 1.4</a>: <code>noeviction</code> triggers <strong>Errors</strong> (<code>OOM_err = 83</code>), while <code>allkeys-lru</code> eliminates OOM errors but triggers <strong>Saturation</strong> (<code>evicted_keys = 83</code>, silently eroding cache hit ratio). (3) In Part C, adding <code>idx_lab_slots_room_status_date (room_id, status, slot_date)</code> turned a full table scan + temp B-Tree sort into a <code>COVERING INDEX</code> search, cutting query <code>p99</code> by <strong>44.6&times;</strong> (<code>2.71 ms &rarr; 0.06 ms</code>, standalone in-memory SQLite benchmark — proving the index mechanism separately from the simulated <code>75 &rarr; 14 ms</code> delay in Part 1; see <a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-3-bao-hoa">Lesson 1.3</a> for PostgreSQL 14 <code>pgbench --rate -L 20</code>).</p>

<h4>Equivalent Grafana k6 open-model stepped-ramp script (for staging)</h4>
<p><em>(This script is not executed here because <code>k6</code> is not installed on the authoring machine; the exact 40 &rarr; 420 RPS open-model stepped-ramp behavior ran for real in <code>02-honest-audit-solution.mjs</code> above.)</em></p>
<pre><code class="language-javascript">// labflow-m1-stepped-ramp.js — Grafana k6 warm-up + open-model ramp (40 -&gt; 420 RPS) + split 2xx threshold
import http from 'k6/http';
import { check } from 'k6';
import exec from 'k6/execution';
import { Trend, Rate } from 'k6/metrics';

const okDuration = new Trend('ok_req_duration', true);
const errRate = new Rate('server_5xx_rate');

export const options = {
  scenarios: {
    warmup: {
      executor: 'constant-arrival-rate',
      rate: 40,
      timeUnit: '1s',
      duration: '15s', // excluded from custom metrics below
      preAllocatedVUs: 20,
      maxVUs: 50,
    },
    open_knee_ramp: {
      executor: 'ramping-arrival-rate',
      startTime: '15s', // starts right after warm-up finishes
      startRate: 40,
      timeUnit: '1s',
      preAllocatedVUs: 60,
      maxVUs: 400, // prevent dropped_iterations from starving the load generator at 420 RPS
      stages: [
        { target: 40, duration: '30s' },
        { target: 80, duration: '5s' }, { target: 80, duration: '30s' },
        { target: 160, duration: '5s' }, { target: 160, duration: '30s' },
        { target: 240, duration: '5s' }, { target: 240, duration: '30s' },
        { target: 420, duration: '5s' }, { target: 420, duration: '30s' },
      ],
    },
  },
  thresholds: {
    ok_req_duration: ['p(99)&lt;40'], // measure 200 OK separately from fast 503s (measurement phase only)!
    server_5xx_rate: ['rate&lt;0.01'],
    dropped_iterations: ['count==0'], // LoadGen self-check
  },
};

export default function () {
  const roomId = Math.random() &lt; 0.8 ? 1 + Math.floor(Math.random() * 20) : 21 + Math.floor(Math.random() * 80);
  const res = http.get(&#96;http://127.0.0.1:19734/api/slots?roomId=&#36;{roomId}&amp;mode=fix2&#96;);
  if (exec.scenario.name === 'warmup') return; // discard warm-up samples
  const isOk = res.status === 200;
  errRate.add(!isOk);
  if (isOk) okDuration.add(res.timings.duration);
  check(res, { 'status is 200': () =&gt; isOk });
}</code></pre>

<h3>🚀 Stretch challenges</h3>
<ul>
  <li><strong>Stretch 1 — Prove your LoadGen self-check alarm works:</strong> In <code>02-honest-audit-solution.mjs</code>, add a small <code>burnCpuMs(3)</code> inside the parent’s open-model send loop right before calling <code>sendReq()</code>. Re-run and observe <code>GenCPU</code> shoot toward <code>100%</code> and <code>Skip</code> climb above <code>0</code> while server <code>Pool%</code> stays low — proving your LoadGen self-check catches a broken ruler before anyone blames the backend!</li>
  <li><strong>Stretch 2 — Run the real PostgreSQL 14 open-model <code>pgbench</code> check:</strong> Using <code>cong-cu/pg-tam.mjs</code> from <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-3-cai-lab">Lesson 0.3</a> and the pattern from <a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-3-bao-hoa">Lesson 1.3</a>, seed 100,000 rows into PostgreSQL 14, run <code>pgbench -n -c 4 -R 600 -L 20 -T 5</code> before and after creating <code>(room_id, status, slot_date)</code>, and record <code>average schedule lag</code> and <code>transactions above the latency limit</code> alongside <code>pg_stat_statements</code>.</li>
  <li><strong>Stretch 3 — Map tail amplification on a multi-API page:</strong> Suppose your LabFlow dashboard fires <code>k = 10</code> parallel API calls on page load. Using the formula <code>1 &minus; (1 &minus; 0.01)^k</code> from <a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-1-do-tre">Lesson 1.1</a>, calculate what fraction of page loads experience a <code>&gt;= p99</code> slow call (<code>9.56%</code> — nearly 1 in 10 users!) and log both single-endpoint and full-page p99 targets in your Milestone 1 audit doc.</li>
</ul>

<h3>🛠 Project Milestone 1: Honest Measurement Audit &amp; One-Page Lab Scorecard</h3>
<p>Now apply everything you mastered in Chapter 1 to the <strong>course-long project topic</strong> you locked in during Milestone 0 (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-4-lab">Lab 0.4</a>). Milestone 0 built your safe lab and raw baseline; <strong>Milestone 1</strong> proves your measurements cannot lie, locates your system’s true saturation knee, and gives you a One-Page Lab Scorecard you will reuse from Chapter 2 through Chapter 14.</p>

<h4>What Milestone 1 means for each project topic</h4>
<table>
  <thead>
    <tr><th>Chosen topic</th><th>Milestone 1 open-model audit &amp; knee focus</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>LabFlow (Default)</strong></td><td>80/20 hot/cold room-slot mix on <code>/api/slots</code> + <code>/api/bookings</code> · find open-model knee · verify Little’s Law <code>L = &lambda;&times;W_mean</code> on DB/app pool · prove 30% headroom at peak registration RPS.</td></tr>
    <tr><td><strong>Mini E-commerce Flash Sale</strong></td><td>Zipf/80-20 product IDs (no single-SKU cache trap!) · open-model stepped ramp on catalog + checkout · verify fast <code>503</code>/<code>429</code> shedding never masks <code>OK_p99</code> in RED scorecard.</td></tr>
    <tr><td><strong>Event Ticketing / Clinic Booking</strong></td><td>Diverse event/doctor IDs · separate client vs server latency (<code>Q_p99</code>) under ticket-drop bursts · check pool saturation and Redis eviction under USE before opening sales.</td></tr>
    <tr><td><strong>Online Quiz Platform</strong></td><td>Mixed fetch-question + submit-answer arrival ramp · audit periodic auto-grading or GC pauses with open-model arrival (no closed-loop CO) · calculate safe concurrent exam capacity via Little’s Law.</td></tr>
    <tr><td><strong>Community Blog &amp; API (like cuongthai.com)</strong></td><td>Diverse post slugs + search queries · measure client-vs-origin latency gap · audit Redis cache eviction and VPS 6 GB memory/CPU headroom · verify zero overlapping tests skewing results.</td></tr>
    <tr><td><strong>Self-chosen (SWP391 / Personal API)</strong></td><td>Pick your 2–3 highest-traffic endpoints · replace any 1-key or closed-loop test with a realistic-key open-model stepped ramp · publish your 4-row One-Page Lab Scorecard and knee capacity.</td></tr>
  </tbody>
</table>

<h4>Repository deliverables for Milestone 1</h4>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle"><code>docs/m1-measurement-audit.md</code> — 6-Point Integrity Checklist &amp; Knee Report</div><div class="lz-nsub">Documents your pre-declared SLO, key diversity (80/20 mix), warm-up window, open-model stepped-ramp table, Little’s Law audit (<code>L_srv</code> vs <code>&lambda;&times;W_mean</code>), identified knee RPS, and recommended 60–70% safe operating rate.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle"><code>scripts/audit-m1.mjs</code> (or <code>k6/m1-ramp.js</code>) — Open-Model Scorecard Runner</div><div class="lz-nsub">Measures <code>completion &minus; intended_send_time</code>, splits <code>2xx</code> vs <code>5xx</code> latencies, logs <code>SrvP99</code> + <code>Q_p99</code>, collects USE signals (<code>1CoreCPU</code>, <code>ELD</code>, <code>Pool%</code>, Redis/DB), and prints LoadGen <code>GenCPU</code>/<code>Skip</code>/<code>NewSock</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle"><code>manifests/m1-scorecard.json</code> &amp; <code>perf-log.md</code></div><div class="lz-nsub">Commits the structured JSON before/after scorecard (with pinned Git SHA) and appends each single-change experiment row to <code>perf-log.md</code> under Git tag <code>milestone-1</code>.</div></div></div>
</div>

<div class="note-ct"><p><strong>Real-world incidents, “What if…?”, and the attacker’s angle for Milestone 1:</strong> (1) <strong>Overlapping tests &amp; limits on <code>cuongthai.com</code>:</strong> an overlapping load test once triggered <code>Upstream stream ended without a terminal response event</code> that nearly blamed the AI model by mistake — proving why noisy/overlapping runs invalidate benchmarks. Meanwhile, Cloudflare cuts requests over ~100–125 s with HTTP <code>524</code>, and parallel Next.js builds on the 6 GB VPS triggered OOM killer <code>exit 137</code> (hard USE memory saturation). (2) <strong>Public industry evidence:</strong> <strong>Discord (03/2023)</strong> tracked <code>p99</code> honestly while migrating from 177 Cassandra nodes to 72 ScyllaDB nodes + Rust data services with request coalescing, cutting read <code>p99</code> from <code>40–125 ms</code> to <code>15 ms</code> and write <code>p99</code> from <code>5–70 ms</code> to <code>5 ms</code>; <strong>GitLab.com (31/01/2017)</strong> showed how unchecked replication lag (USE saturation) plus silent backup failure escalates into data loss; <strong>HealthCare.gov (01/10/2013)</strong> and <strong>Ticketmaster (15/11/2022)</strong> suffered severe launch/presale overload when real open-model demand surged past capacity. (3) <strong>What if an attacker targets what Chapter 1 measures?</strong> An attacker does not need huge bandwidth to push you past the knee: <em>cache-busting</em> requests (random query strings forcing 100% cold misses instead of 80/20) slash effective pool capacity immediately by increasing mean service time <code>W</code>, while slow-connection attacks like Slowloris tie up concurrency slots <code>L</code> (covered in depth in DDoS Protection 4.2 once published). <strong>Defense:</strong> normalize/whitelist cache keys, enforce strict upstream/pool timeouts and load shedding (fast 503 with bounded queues), rate-limit expensive routes, and alert on USE saturation + split <code>OK_p99</code> before users see timeouts.</p></div>

<div class="callout ok"><p><strong>🎯 Milestone 1 — Done when:</strong></p><ul><li><code>scripts/audit-m1.mjs</code> runs an open-model stepped ramp on realistic diverse keys with warm-up, outputs split <code>All_p50</code> vs <code>OK_p50</code>/<code>OK_p99</code>, Little’s Law audit, USE resource metrics, and LoadGen self-check (<code>GenCPU &lt; 60%</code>, <code>Skip = 0</code>).</li><li><code>docs/m1-measurement-audit.md</code> states your pre-declared SLO, identifies the exact knee RPS and saturated layer, and calculates your 60–70% safe operating rate.</li><li>You proved at least one optimization (one change at a time) with before/after scorecard numbers logged in <code>manifests/m1-scorecard.json</code> and <code>perf-log.md</code>, tagged <code>milestone-1</code> in Git.</li></ul></div>

<div class="callout ok"><p><strong>💼 Presenting Milestone 1 to a Tech Lead or interviewer:</strong> Tell a crisp four-step story: (1) <em>Audit the ruler first</em> — caught 5 flaws on the same <code>buggy</code> LabFlow v1.1 server (140 ms periodic stall + 75 ms cold miss): CO hid the 140 ms stall, 1-key hid the 75 ms cold misses, averaging p99 on unequal workers misreported <code>101.5 ms</code> vs true <code>3.0 ms</code>, and at 420 RPS on <code>FIX 1</code> fast 503s + 2 ms cache hits dragged <code>All_p50</code> to <code>1.8 ms</code> while <code>OK_p50</code> was <code>29.7 ms</code>; (2) <em>Verify the math</em> — confirmed server-side Little’s Law <code>L_srv = &lambda;_srv &times; W_srv_mean</code> (instrumentation check) and showed <code>&lambda; &times; p50</code> underestimated concurrency by &gt;10&times;; (3) <em>Fix one bottleneck at a time</em> — offloading the sync stall dropped <code>ELD</code> from <code>140.5 &rarr; 11.7 ms</code>, yet <code>OK_p99 = 82.6 ms</code> still failed the 40 ms SLO until <code>FIX 2</code> (modeling a query/index speedup via simulated <code>75 &rarr; 14 ms</code> cold work) dropped <code>OK_p99</code> to <code>16.3 ms</code> with <code>19.1%</code> pool utilization (<code>80.9%</code> headroom); (4) <em>Honest caveats</em> — cross-checked independently with <code>ab</code>, Redis 8, and an 80k-row SQLite composite index (<code>2.71 &rarr; 0.06 ms</code>) while clearly stating short-window directional scope and simulated mock-server cold-miss latency.</p></div>

<h3>How teams do this at work</h3>
<p>Senior performance engineers and SREs never accept a benchmark screenshot at face value. Before approving any release or vendor claim, teams run a repeatable 5-step audit workflow:</p>
<ol>
  <li><strong>Pre-flight audit plan &amp; SLO sign-off:</strong> Agree in writing on target arrival rate (not vague “1,000 users”), realistic endpoint/key mix derived from staging/prod logs, and explicit SLOs (<code>OK_p99</code>, error budget, 30–40% resource headroom).</li>
  <li><strong>Dedicated staging + isolated load generator:</strong> Run on staging with advance notice in the team channel; place the load generator on its own host/container and wire LoadGen CPU, dropped iterations, and socket churn into Row 4 of the dashboard.</li>
  <li><strong>Mandatory warm-up &amp; open-model stepped ramp:</strong> Discard cold-start samples (JIT, empty pools, cold caches) unless specifically testing cold start, then step arrival rate upward to locate the knee and verify graceful load shedding past saturation.</li>
  <li><strong>One-Page Scorecard review (no averaged percentiles):</strong> Review RED (strictly splitting 2xx from 4xx/5xx) side by side with USE down every layer (app CPU/event loop, pools, DB, cache, host), aggregating multi-node percentiles only from raw histograms (<code>sum by (le)</code> + <code>histogram_quantile</code>).</li>
  <li><strong>Regression gate in CI &amp; versioned reports:</strong> Commit the before/after scorecard JSON with commit SHA to the PR, keep a lightweight smoke performance check in CI, and schedule full stepped-ramp audits before major launches or peak events.</li>
</ol>

<h3>What interviewers will ask</h3>
<ol>
  <li><strong>[Intern / Fresher] “A teammate ran <code>ab -n 1000 -c 4</code> and got <code>p99 = 4 ms</code>. Does that mean our API has no tail-latency spikes?”</strong><br/>
    <em>Model answer:</em> No. <code>ab</code> uses a <strong>closed workload model</strong> (each worker waits for a response before sending the next request), which causes <strong>coordinated omission</strong>: during a 140 ms server freeze, <code>ab</code> pauses sending so only ~4 requests experience the freeze while thousands of fast requests dilute <code>p99</code> to <code>4 ms</code> (even though <code>max</code> hits <code>142 ms</code>). You must test with an open-model arrival generator measuring <code>completion &minus; intended_send_time</code>.<br/>
    <em>Follow-up “Why?”:</em> “Why didn’t increasing <code>ab -n</code> from 1,000 to 100,000 fix coordinated omission?” — Because increasing total requests keeps the same tiny fraction of paused workers per stall; the sampling bias is structural to waiting before sending.<br/>
    <em>Common mistake:</em> Saying “<code>ab</code> is inaccurate because it’s old” without explaining the closed wait-then-send mechanism.</li>
  <li><strong>[1–2 years] “During a load test, <code>All_p50</code> suddenly dropped from <code>25 ms</code> to <code>2 ms</code> at 420 RPS. Should we celebrate?”</strong><br/>
    <em>Model answer:</em> Never — check the <strong>Errors</strong> rate in RED immediately! Combined <code>All_p50</code> drops as soon as the <strong>fast group</strong> (instant <code>&lt; 1 ms</code> HTTP <code>503</code>/<code>429</code> rejections <em>plus</em> fast 2 ms cache hits) exceeds 50% of all samples — in our lab on <code>FIX 1 @ 420 RPS</code>, <code>47.4%</code> fast 503s plus cache hits pulled <code>All_p50</code> down to <code>1.8 ms</code> while successful <code>200 OK</code> users waited <code>OK_p50 = 29.7 ms</code> and <code>OK_p99 = 140.1 ms</code>. Note also that “503 returns in &lt; 1 ms” only holds when the event loop is not stalled (on <code>BEFORE @ 420 RPS</code>, 53.0% errors still gave <code>All_p50 = 13.5 ms</code> because 140 ms freezes delayed even 503s). Always track duration separately for successful responses vs errors.<br/>
    <em>Follow-up “Why?”:</em> “Why did <code>All_p50</code> drop steeply even at 47.4% errors while <code>All_p95</code> stayed high?” — Because <code>All_p50</code> falls into the fast group as soon as <code>fast 503s + fast cache-hit 200s &gt; 50%</code> of samples, whereas <code>All_p95</code> stays in the slow tail until fast responses exceed 95% of all samples.<br/>
    <em>Common mistake:</em> Assuming a latency drop means caches warmed up without checking status-code breakdown, or assuming errors must strictly exceed 50% before <code>All_p50</code> drops.</li>
  <li><strong>[1–2 years] “How do you calculate the minimum connection pool size for 200 RPS when average query latency is 20 ms — and why not use p50?”</strong><br/>
    <em>Model answer:</em> By Little’s Law, average active concurrency is <code>L = &lambda; &times; W_mean = 200 &times; 0.020 = 4</code> busy slots. To keep utilization near 60–70% (30–40% headroom before the knee), start around <code>ceil(4 / 0.65) = 7</code> slots and verify by measurement. You cannot plug <code>p50</code> into Little’s Law because skewed tails raise <code>W_mean</code> far above <code>p50</code> (in our lab, <code>&lambda; &times; p50</code> underestimated concurrency by over 10&times;).<br/>
    <em>Follow-up “Why?”:</em> “If 7 slots is good, why not set the pool to 200 just to be safe?” — Oversized pools cause lock/CPU contention and context-switching overhead inside PostgreSQL, raising <code>W</code> and often lowering TPS.<br/>
    <em>Common mistake:</em> Confusing active logged-in users <code>N</code> (with think time) with in-flight concurrency <code>L</code>, or using <code>p50</code> instead of <code>W_mean</code>.</li>
  <li><strong>[3+ years] “You fixed a 140 ms event-loop freeze on Node.js, yet p99 at 160 RPS still violates our 40 ms SLO. Walk me through your next 5 minutes.”</strong><br/>
    <em>Model answer:</em> First verify LoadGen health (<code>GenCPU</code>, <code>Skip</code>, <code>NewSock</code>) so we know the measurement is clean. Next read our One-Page Scorecard (RED + USE): confirm <code>ELD</code> dropped to Node’s ~10–12 ms idle resolution baseline (proving the Node event loop is no longer the bottleneck), then scan down the stack — in our lab, <code>Pool%</code> and <code>MaxQ</code> stayed elevated under 75 ms cold-miss work, pointing directly to the database/pool layer. In production, inspect query plans (<code>EXPLAIN</code> / <code>pg_stat_statements</code>) and apply one targeted query/index fix (in this lab, <code>FIX 2</code> simulates that effect via a <code>75 &rarr; 14 ms</code> delay parameter in the mock server while Part C separately proves composite-index speedup on SQLite), then re-run the same open-model ramp (holding steps &ge; 30 s on staging) to verify both SLO and &ge; 30% headroom.<br/>
    <em>Follow-up “Why?”:</em> “Why not bundle offloading the stall, adding the DB index, and doubling the pool into one PR to save time?” — Bundling makes it impossible to attribute gains or detect if one change actually regressed latency or broke memory budgets.<br/>
    <em>Common mistake:</em> Jumping straight to “scale out more pods” or “add Redis everywhere” before scanning USE metrics to identify which layer is actually saturated.</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Run the starter script <code>node chay/perf-1-6-lab/01-flawed-benchmark-starter.mjs</code>. Note the gap between <code>fake_avg_p99</code> and <code>max</code>, plus <code>cacheHit=100%</code>, and list all 5 Chapter 1 flaws in your notes.</li>
<li>Run the full Chapter 1 reference audit <code>node chay/perf-1-6-lab/02-honest-audit-solution.mjs</code>. Inspect Stage 1 (including <code>1D</code> where averaging worker p99s gives <code>101.5 ms</code> vs true <code>3.0 ms</code>), Stage 2 (how <code>lam*p50</code> misses <code>L_srv</code> while <code>lam*W</code> matches by algebraic identity), and Stage 3 (how <code>All50</code> drops to <code>1.8 ms</code> vs <code>OK50 = 29.7 ms</code> on <code>FIX 1 @ 420 RPS</code>, why <code>BEFORE @ 420</code> stays at <code>13.5 ms</code>, and how <code>FIX 2</code> clears the SLO).</li>
<li>Run the cross-check script <code>node chay/perf-1-6-lab/03-ab-redis-sqlite-crosscheck.mjs</code> (requires <code>cong-cu/redis-tam.mjs</code> from Lesson 0.3 + local Redis + <code>ab</code> + Node &ge; 22.13, or pass <code>--experimental-sqlite</code> on Node 22.5–22.12). Compare <code>ab p99</code> vs <code>max</code> on <code>buggy</code>, compare Redis <code>noeviction</code> vs <code>allkeys-lru</code>, and verify the standalone SQLite <code>COVERING INDEX</code> plan.</li>
<li>In <code>02-honest-audit-solution.mjs</code>, temporarily tighten the SLO check in <code>fmtRow</code> from <code>okP99 &lt;= 40</code> to <code>okP99 &lt;= 10</code>, re-run, and confirm <code>FIX 2 @ 160</code> flips to <code>FAIL</code> (then restore <code>40</code>).</li>
<li>Create <code>docs/m1-measurement-audit.md</code> and <code>manifests/m1-scorecard.json</code> in your course project repository, append your Milestone 1 before/after rows to <code>perf-log.md</code>, and tag the commit <code>milestone-1</code>.</li>
</ol>
<pre><code class="language-bash">node chay/perf-1-6-lab/01-flawed-benchmark-starter.mjs
node chay/perf-1-6-lab/02-honest-audit-solution.mjs
node chay/perf-1-6-lab/03-ab-redis-sqlite-crosscheck.mjs</code></pre>
<p><strong>Done when:</strong> All three scripts exit with code <code>0</code> on your machine; <code>02-honest-audit-solution.mjs</code> prints <code>overall_verdict: "PASS"</code> for <code>FIX 2</code> while proving <code>BEFORE</code> and <code>FIX 1</code> both <code>FAIL</code> at 160 RPS, shows <code>GenCPU &lt; 60%</code> and <code>Skip = 0</code> across all steps, and your project repository has <code>docs/m1-measurement-audit.md</code> + tag <code>milestone-1</code>.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Coordinated omission (CO)</span><span class="v">Measurement bias in closed-loop tools (like <code>ab</code>) that wait for a response before sending the next request, hiding periodic server stalls from <code>p99</code>.</span></div>
  <div class="kv"><span class="k">Intended send time</span><span class="v">The scheduled arrival timestamp in an open-model test; measuring <code>completion &minus; intended_send_time</code> captures both queueing and service time honestly.</span></div>
  <div class="kv"><span class="k">Little’s Law (L = &lambda; &times; W)</span><span class="v">Steady-state relationship linking average in-flight concurrency (<code>L</code>), throughput (<code>&lambda;</code>), and mean latency (<code>W_mean</code> — never <code>p50</code>).</span></div>
  <div class="kv"><span class="k">Knee of the curve</span><span class="v">The arrival rate where resource utilization approaches saturation and tail latency begins bending sharply upward as queues form.</span></div>
  <div class="kv"><span class="k">Fast-error illusion</span><span class="v">The RED pitfall where fast <code>503</code>/<code>429</code> rejections mixed with <code>200 OK</code> responses pull combined <code>All_p50</code> down during overload.</span></div>
  <div class="kv"><span class="k">One-Page Lab Scorecard</span><span class="v">A 4-row audit view pairing RED service symptoms, app/event-loop USE, DB/cache USE, and load-generator self-check metrics on one screen.</span></div>
  <div class="kv"><span class="k">Over-warmed 1-key trap</span><span class="v">Benchmarking a single hot key repeatedly (100% cache hit), completely hiding real cold-miss database latency.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>A “green” benchmark can hide catastrophic flaws: on the exact same <code>buggy</code> LabFlow v1.1 server (140 ms periodic stall + 75 ms cold miss), a naive closed 1-key test reported <code>fake_avg_p99 = 4.79 ms</code> (and C-based <code>ab -t 2 -c 4</code> reported <code>p99 = 4 ms</code> even with <code>max = 142 ms</code>), while an honest open-model 80/20 audit immediately exposed <code>OK_p99 = 202.9 ms</code> and <code>17.6%</code> errors at 160 RPS.</li>
  <li>Never average percentiles across workers or time windows (Stage <code>1D</code> proves unequal workers turn a true <code>3.0 ms</code> p99 into <code>101.5 ms</code>), never plug <code>p50</code> into Little’s Law (<code>&lambda; &times; p50</code> underestimated concurrency by &gt;10&times; on skewed 80/20 traffic, and <code>&lambda;</code> must be measured throughput), and never mix <code>2xx</code> and <code>5xx</code> latencies (at 420 RPS on <code>FIX 1</code>, <code>47.4%</code> instant 503s plus fast 2 ms cache hits pulled <code>All_p50</code> to <code>1.8 ms</code> while <code>OK_p50</code> was <code>29.7 ms</code>).</li>
  <li>Always audit your load generator (<code>GenCPU</code>, <code>Skip</code>, <code>NewSock</code>) before trusting any result, warm up realistic diverse keys, subtract Node’s ~<code>resolution</code> ELD idle floor, and read RED symptoms alongside USE resource saturation down every tier.</li>
  <li>Following the Golden Rule (one change at a time) proved offloading the periodic stall (<code>FIX 1</code>) was necessary (<code>ELD 140.5 &rarr; 11.7 ms</code>) but insufficient (still <code>FAIL</code> primarily because <code>OK_p99 = 82.6 ms &gt; 40 ms</code>); simulating a faster cold query/index (<code>FIX 2</code>, <code>75 &rarr; 14 ms</code>) brought <code>OK_p99</code> to <code>16.3 ms</code> (<code>0.0%</code> errors, <code>Pool 19.1%</code> at 160 RPS and <code>47.3%</code> at 420 RPS — &ge;30% headroom).</li>
  <li>Independent cross-checks with real Redis 8 (<code>noeviction</code> OOM errors vs <code>allkeys-lru</code> saturation evictions) and an 80,000-row SQLite composite index (<code>2.71 &rarr; 0.06 ms</code>, <code>44.6&times;</code> p99 speedup on a table scan) tie API-level metrics to real data-layer mechanisms.</li>
  <li>Lock in Milestone 1 with your open-model stepped-ramp script (holding steps &ge; 30 s or 3 repeated runs on staging), One-Page Scorecard JSON, honest caveats, and Git tag <code>milestone-1</code> before moving into Chapter 2’s test types and workload modeling.</li>
</ul>

<a class="link-card" href="https://grafana.com/docs/k6/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Grafana k6 Official Documentation</span><span class="lc-sub">Reference for ramping-arrival-rate open-model executors, custom Trend/Rate metrics to split 2xx vs 5xx, and dropped_iterations checks.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/monitoring-distributed-systems/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book — Monitoring Distributed Systems</span><span class="lc-sub">The Four Golden Signals (Latency, Traffic, Errors, Saturation) behind our One-Page Lab Scorecard.</span></span>
</a>
<a class="link-card" href="https://www.brendangregg.com/usemethod.html" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Brendan Gregg — The USE Method</span><span class="lc-sub">Official checklist for Utilization, Saturation, and Errors across every resource layer under load.</span></span>
</a>
<a class="link-card" href="https://httpd.apache.org/docs/2.4/programs/ab.html" target="_blank" rel="noopener">
  <span class="lc-ico">🛠️</span>
  <span class="lc-body"><span class="lc-title">Apache HTTP Server — ab (ApacheBench)</span><span class="lc-sub">Flags and closed-model behavior cross-checked in Part A of 03-ab-redis-sqlite-crosscheck.mjs.</span></span>
</a>
<a class="link-card" href="https://redis.io/docs/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">🟥</span>
  <span class="lc-body"><span class="lc-title">Redis Official Documentation</span><span class="lc-sub">Reference for maxmemory, noeviction vs allkeys-lru policies, and INFO memory/stats USE counters.</span></span>
</a>
<a class="link-card" href="https://discord.com/blog/how-discord-stores-trillions-of-messages" target="_blank" rel="noopener">
  <span class="lc-ico">📊</span>
  <span class="lc-body"><span class="lc-title">Discord Engineering — How Discord Stores Trillions of Messages</span><span class="lc-sub">Real-world engineering case study measuring p99 tail latency honestly before and after architecture changes.</span></span>
</a>
<div class="note-ct"><p><strong>Next up:</strong> Test your Chapter 1 instincts in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-7-quiz">1.7 — Chapter 1 Quiz (8 questions)</a>, then move into <a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-1-loai-test">Chapter 2 — Test types and workload models</a>.</p></div>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 1 · Lab 1.6 &amp; Mốc dự án 1 · Đo cho đúng từ đầu tới cuối</span>
<h2>Kiểm định một bài benchmark nói dối, tìm đúng đầu gối và chốt Mốc dự án 1</h2>
<p class="lead">Bài lab này gom trọn năm bài học của Chương 1 thành một ca kiểm định hiệu năng (performance audit) giống hệt đi làm: bắt quả tang năm cái bẫy đo lường giấu sau một báo cáo "xanh mướt", kiểm chứng Định luật Little và độ lệch client–server trên lưu lượng HTTP thật, tìm điểm gãy bão hoà (knee) bằng tải mở tăng bậc, tách từng nút thắt xếp chồng bằng Bảng số liệu một trang (RED + USE + Tự kiểm máy phát tải) theo Luật vàng, và hoàn thành Mốc dự án 1.</p>

<div class="callout ok"><p><strong>🧭 Tổng hợp trọn Chương 1:</strong> Bài lab này nối đủ năm bài học Chương 1 — <a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-1-do-tre">1.1 Độ trễ (p50/p95/p99)</a> (cấm lấy trung bình phân vị, đo độ trễ xếp hàng client–server <code>Q_p99</code>), <a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-2-thong-luong">1.2 Thông lượng &amp; Định luật Little</a> (<code>L = &lambda; &times; W_mean</code> vs bẫy thay <code>p50</code>, tính cỡ pool), <a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-3-bao-hoa">1.3 Bão hoà &amp; điểm gãy đường cong</a> (tải mở tăng bậc, giữ khoảng trống headroom, bỏ tải load shedding bằng 503 nhanh), <a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-4-use-red">1.4 USE, RED &amp; Bốn tín hiệu vàng</a> (bóc trần ảo giác lỗi trả nhanh và dựng Bảng số liệu một trang), và <a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-5-coordinated-omission">1.5 Coordinated omission</a> (tải đóng vs tải mở, bẫy 1 khoá cache, làm nóng warm-up và tự kiểm máy phát tải).</p></div>
<div class="callout ok"><p>↪ Đã học ở các khoá nền (ôn nhanh nếu cần): <a href="/courses/observability-monitoring/learn?lessonSlug=obs-4-2-trung-binh-noi-doi">Observability 4.2</a> (vì sao trung bình nói dối), <a href="/courses/observability-monitoring/learn?lessonSlug=obs-4-5-thu-thap-cai-gi">Observability 4.5</a> (nên thu thập chỉ số nào), <a href="/courses/system-design/learn?lessonSlug=sysd-1-2-nut-that">System Design 1.2</a> (Định luật Little &amp; nút thắt trên giấy), <a href="/courses/linux-bash/learn?lessonSlug=lnx-14-2-hieu-nang">Linux &amp; Bash 14.2</a> (phương pháp USE trên Linux), <a href="/courses/api-design/learn?lessonSlug=api-8-2-mot-may">API Design 8.2</a> (bài test tải một máy đầu tiên), và <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-15-8-benchmark">Hệ điều hành cho lập trình viên 15.6</a> (đo hiệu năng trung thực tầng hệ điều hành). Ở bài lab này ta ghép cả sáu mảng kiến thức để kiểm định, chẩn đoán và sửa một API HTTP thật có nhiều nút thắt chồng nhau dưới tải mở.</p></div>

<h3>1. Bối cảnh và đề bài như việc thật</h3>
<p>Hãy hình dung một tình huống gặp như cơm bữa ở đồ án nhóm <strong>SWP391</strong> hoặc kỳ thực tập OJT tại công ty outsourcing như FPT Software. Sau khi bạn chốt xong Mốc dự án 0 (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-4-lab">Lab 0.4</a>), một bạn dev junior vừa code xong API tra cứu lịch phòng <strong>LabFlow v1.1</strong> (<code>GET /api/slots?roomId=…</code>). Bạn ấy chạy nhanh một script vòng đóng trên laptop bắn vào đúng <code>roomId=1</code>, thấy <code>avg = 3,22 ms</code>, <code>p95 = 3,31 ms</code>, <code>fake_avg_p99 = 4,79 ms</code> và <code>616,5 RPS</code>, liền nhắn vào nhóm: <em>"p95 dưới 10 ms rồi — chốt deploy cho sáng thứ Hai 07:00 mở đăng ký nhé!"</em></p>
<p>Tech Lead thấy có mùi bất ổn nên giao cho bạn phiếu việc <strong>PERF-106</strong>: <em>"Đừng bao giờ lên production chỉ vì một dòng số đẹp. Hãy dùng trọn kỷ luật Chương 1 để kiểm định lại báo cáo của junior: vạch trần mọi chỗ bài đo đang nói dối, dựng bài đo tải mở tăng bậc kèm Bảng số liệu một trang (One-Page Lab Scorecard: RED + USE + Định luật Little + Tự kiểm máy phát tải), cô lập và sửa từng nút thắt một theo Luật vàng, kiểm chéo bằng ApacheBench, Redis và bảng có chỉ mục 80.000 dòng, rồi chứng minh API đạt SLO viết trước ở 160 RPS với ít nhất 30% khoảng trống pool."</em></p>
<p>Hãy liên tưởng bài lab này như <strong>một cuộc thanh tra độc lập quán phở trước giờ trưa cao điểm</strong>. Bạn junior chỉ bấm giờ đúng vị khách quen đầu tiên gọi bát dễ nhất (bẫy 1 khoá cache — single-key trap), hễ bếp cúp điện thì tạm dừng đồng hồ bấm giờ (coordinated omission — bỏ sót có phối hợp), trộn cả khách "bị đuổi thẳng ở cửa trong 1 giây" vào cùng danh sách khách "ăn xong bát phở" (ảo giác lỗi trả nhanh — fast-error illusion), lấy trung bình cộng <code>p99</code> của hai cuốn sổ rời nhau, và chưa từng bước vào bếp xem nồi nào hay quầy nào đang tắc (USE). Việc của bạn là đo như một kiểm toán viên, không phải cổ động viên.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Chặng 1 · Bắt lỗi đo</span><span class="lz-t">Vạch trần 5 bẫy trên CÙNG server (Bài 1.1 &amp; 1.5)</span><span class="lz-d">Chạy tải đóng 1 khoá vs tải đóng 80/20 vs tải mở 100 RPS (<code>xong &minus; giờ dự kiến gửi</code>) trên chính bản <code>buggy</code> chưa sửa để lộ bẫy cache, coordinated omission, trung bình p99 và lệch <code>Q_p99</code>/<code>ELD</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Chặng 2 · Tìm đầu gối</span><span class="lz-t">Tải mở tăng bậc + Bảng một trang (Bài 1.2, 1.3, 1.4)</span><span class="lz-d">Quét <code>40 &rarr; 420 RPS</code> sau warm-up; ghi đủ RED (tách <code>All_p50</code> vs <code>OK_p50</code>/<code>OK_p99</code>), Little (<code>L_srv</code> vs <code>&lambda;&times;W</code> vs <code>&lambda;&times;p50</code>), USE (<code>Pool%</code>, <code>MaxQ</code>, <code>ELD</code>) và Máy phát tải (<code>GenCPU</code>, <code>Skip</code>).</span></div>
  <div class="lz-step"><span class="lz-k">Chặng 3 · Luật vàng</span><span class="lz-t">Sửa TỪNG nút thắt một (Bài 0.9, 1.3, 1.4)</span><span class="lz-d">Áp <code>FIX 1</code> (tách khựng event loop định kỳ 140 ms) và chứng minh pool vẫn làm vỡ SLO; sau đó áp <code>FIX 2</code> (rút nhánh trượt cache mô phỏng <code>75 ms &rarr; 14 ms</code> đại diện cho việc sửa truy vấn/chỉ mục) và kiểm chứng còn &ge;30% headroom ngay cả ở 420 RPS.</span></div>
  <div class="lz-step"><span class="lz-k">Chặng 4 · Kiểm chéo</span><span class="lz-t">Đối chiếu bằng <code>ab</code>, Redis 8 &amp; SQLite 80k (Bài 1.4 &amp; 1.5)</span><span class="lz-d">Chứng minh <code>ab -t 2 -c 4</code> viết bằng C vẫn dính coordinated omission trên <code>buggy</code>, soi bão hoà RAM Redis 8 theo USE (<code>noeviction</code> vs <code>allkeys-lru</code>), và kiểm chứng độc lập trên SQLite 80.000 dòng cách chỉ mục B-Tree xoá quét toàn bảng.</span></div>
  <div class="lz-step"><span class="lz-k">Chặng 5 · Mốc dự án 1</span><span class="lz-t">JSON kiểm định &amp; Mốc 1 dự án (Trọn Chương 1)</span><span class="lz-d">Xuất tệp JSON báo cáo kiểm định Mốc 1, ghi từng thay đổi vào <code>perf-log.md</code>, và áp đúng quy trình này lên đề tài dự án xuyên suốt của bạn.</span></div>
</div>

<h3>2. Yêu cầu bắt buộc</h3>
<p>Hãy tự tay hoàn thành <strong>năm yêu cầu bắt buộc</strong> sau trước khi xem lời giải tham khảo:</p>
<ol>
  <li><strong>Vạch trần đủ 5 lời nói dối trên bản mã khởi đầu chưa sửa:</strong> Chạy <code>chay/perf-1-6-lab/01-flawed-benchmark-starter.mjs</code> và chỉ ra đủ năm lỗ hổng đằng sau kết luận <em>"SHIP IT!"</em>: (a) bẫy 1 khoá trúng cache 100% che giấu nhánh trượt cache, (b) mô hình đóng <code>c=2</code> chờ-rồi-gửi gây coordinated omission che khựng event loop định kỳ, (c) lấy trung bình cộng <code>p99</code> giữa các worker thay vì gộp mẫu thô, (d) không tách độ trễ <code>2xx</code> và <code>5xx</code> (ảo giác lỗi trả nhanh), và (e) bỏ quên USE, Định luật Little và tự kiểm máy phát tải.</li>
  <li><strong>Xây bài đo tải mở tăng bậc (Open-Model Stepped Ramp) kèm Bảng số liệu một trang:</strong> Sau khi làm nóng (warm-up) server, quét máy phát tải mô hình mở theo nhịp cố định (đo đúng <code>thời điểm xong &minus; thời điểm dự kiến gửi</code> theo Gil Tene) qua 5 bậc (<code>40, 80, 160, 240, 420 RPS</code>) với hỗn hợp khoá thực tế 80% nóng / 20% lạnh. In đủ các cột: RED (<code>GoodRPS</code>, <code>Err%</code>, <code>All_p50</code> vs <code>OK_p50</code>, <code>OK_p99</code>), Client vs Server (<code>SrvP99</code>, <code>Q_p99</code>), Định luật Little (<code>L_srv</code> vs <code>&lambda;&times;W_mean</code> vs <code>&lambda;&times;W_p50</code>), USE (<code>Pool%</code>, <code>MaxQ</code>, <code>ELDp99</code>), và Tự kiểm máy phát tải (<code>GenCPU</code>, <code>Skip</code>, <code>NewSock</code>).</li>
  <li><strong>Bắt cả hai nút thắt xếp chồng theo Luật vàng (mỗi lần 1 thay đổi):</strong> Chốt SLO <em>trước khi chạy</em>: ở <code>160 RPS</code> tải mở hỗn hợp 80/20, yêu cầu <code>OK_p99 &lt;= 40,0 ms</code>, <code>Err &lt;= 1,0%</code>, <code>PoolUtil &lt;= 70,0%</code> (chừa ít nhất 30% khoảng trống — headroom), và <code>GenCPU &lt; 60%</code> cùng <code>Skip = 0</code>. Đo <code>BEFORE</code>, tiếp theo đo <code>FIX 1</code> (chỉ gỡ khựng đồng bộ trên event loop, giữ nguyên nhánh lạnh mô phỏng 75 ms), rồi mới đo <code>FIX 2</code> (giữ nguyên đã gỡ khựng và rút tham số nhánh lạnh mô phỏng từ 75 ms xuống 14 ms để mô phỏng hiệu quả của việc sửa truy vấn/chỉ mục). Chứng minh vì sao dừng lại sau <code>FIX 1</code> vẫn sẽ sập sáng thứ Hai.</li>
  <li><strong>Kiểm chéo đa công cụ và tầng dữ liệu:</strong> (a) Chạy ApacheBench <code>ab -q -k -t 2 -c 4</code> lên cả <code>buggy</code> lẫn <code>fix2</code> để tận mắt thấy <code>ab</code> vẫn in <code>p99 = 4 ms</code> dù <code>max = 142 ms</code>; (b) chạy Redis 8 thật (qua <code>cong-cu/redis-tam.mjs</code> dựng ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-3-cai-lab">Bài 0.3</a>) với trần <code>maxmemory 2mb</code> so <code>noeviction</code> vs <code>allkeys-lru</code> dưới lăng kính USE; (c) kiểm chứng độc lập trên bảng SQLite 80.000 dòng cách chỉ mục tổ hợp B-Tree <code>(room_id, status, slot_date)</code> biến quét toàn bảng thành tìm kiếm covering index.</li>
  <li><strong>Xuất JSON kiểm định Mốc 1 và áp vào đề tài dự án xuyên suốt:</strong> Xuất báo cáo JSON liệt kê 5 lỗi đo đã bắt, đối chiếu Định luật Little, kết quả đạt/không đạt trước–sau ở 160 RPS và 420 RPS kèm ghi chú phạm vi trung thực (cửa sổ đo ngắn, nền độ phân giải ELD của Node, tham số nhánh lạnh mô phỏng tách biệt phép đo SQLite trong RAM), rồi áp đúng bộ kiểm định này vào kho dự án của bạn dưới thẻ Git <code>milestone-1</code>.</li>
</ol>

<div class="callout danger"><p><strong>Nhắc an toàn &amp; pháp lý (bắt buộc):</strong> Mọi kịch bản trong bài lab này chỉ bắn vào <code>127.0.0.1</code> (các cổng <code>19733–19737</code>), có hẹn giờ tự tắt và dọn sạch trong <code>finally</code>. Tuyệt đối không chạy tải mở tăng bậc, <code>ab</code> hay <code>k6</code> vào website bên ngoài, cổng trường hay máy chủ production khi chưa có văn bản đồng ý và khung giờ báo trước (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-2-an-toan">Bài 0.2</a>).</p></div>

<h3>3. Mã khởi đầu (chạy thật — chỉ dùng mô-đun có sẵn của Node.js)</h3>
<p>Tệp khởi đầu <code>chay/perf-1-6-lab/01-flawed-benchmark-starter.mjs</code> chạy thẳng trên Node 22+ mà không cần cài thêm gói npm nào. Script tự bật API LabFlow v1.1 ở một tiến trình con riêng (<code>127.0.0.1:19733</code>) với đúng cùng bộ tham số dùng xuyên suốt cả bài lab: một cơn <strong>khựng đồng bộ 140 ms</strong> trên luồng chính mỗi 550 ms (mô phỏng tác vụ xuất thống kê chặn event loop) và một <strong>pool hẹp 4 suất</strong> nơi phòng nóng (<code>roomId &lt;= 20</code>) trúng cache trong 2 ms còn phòng lạnh (<code>21..100</code>) mô phỏng truy vấn DB 75 ms, vượt <code>MAX_QUEUE = 6</code> thì bỏ tải trả nhanh HTTP <code>503</code>. Sau đó tiến trình cha chạy bài benchmark sai của junior:</p>

<pre><code class="language-javascript">// chay/perf-1-6-lab/01-flawed-benchmark-starter.mjs (trích đoạn chính — bản đầy đủ ở chay/perf-1-6-lab/)
// Tiến trình con server (--server tại 127.0.0.1:19733):
const POOL_LIMIT = 4;
const MAX_QUEUE = 6;
const stallTimer = setInterval(() =&gt; { burnCpuMs(140); }, 550); // chặn event loop mỗi 550 ms!
// Khoá nóng (roomId &lt;= 20): trúng cache 2 ms | Khoá lạnh (21..100): mô phỏng xử lý DB 75 ms
// Khi active == 4 và queue.length == 6 -&gt; trả nhanh HTTP 503 (&lt; 1 ms khi event loop không khựng)

// Máy phát tải lỗi của junior ở tiến trình cha:
// LỖI 1: Không warm-up, chỉ bắn đúng roomId=1 (trúng cache 100%!)
// LỖI 2: Mô hình đóng (c=2 worker chờ phản hồi rồi mới gửi tiếp -&gt; Coordinated Omission!)
await Promise.all([0, 1].map(async (w) =&gt; {
  for (let i = 0; i &lt; 300; i++) {
    const r = await getOnce('/api/slots?roomId=1');
    workerLatencies[w].push(r.ms);
  }
}));
// LỖI 3: Lấy trung bình cộng p99 của 2 worker thay vì gộp mẫu thô!
const fakeAvgP99 = (w0P99 + w1P99) / 2;</code></pre>

<p>Chạy tệp khởi đầu trên máy bạn để tận mắt thấy báo cáo "xanh giả" của junior:</p>
<pre><code class="language-bash">node chay/perf-1-6-lab/01-flawed-benchmark-starter.mjs</code></pre>

<p>Output chạy thật đo trên máy soạn (macOS arm64, Node v26.8.1, một lần chạy — máy bạn sẽ ra con số hơi khác):</p>
<div class="out">=== Lab 1.6 Starter — Junior Benchmark on LabFlow v1.1 (127.0.0.1:19733, 1 run) ===
Env: darwin arm64 | Node v26.8.1
Workload: CLOSED model (c=2, n=600, wait-then-send) | URL: /api/slots?roomId=1 (single key)
Junior report: RPS=616.5 | avg=3.22ms | p50=2.81ms | p95=3.31ms | fake_avg_p99=4.79ms | max=141.96ms
Junior verdict: "p95 &lt; 10ms, avg &lt; 5ms — SHIP IT FOR MONDAY 07:00!"
--- Hidden clues on /metrics that Junior NEVER checked ---
  server ok200=600 | err503=0 | cacheHit=100% | srvHandlerP99=3.2ms | eldP99=11.3ms
Audit flags: [1] 1-key 100% cache trap | [2] closed-model CO | [3] averaged p99 | [4] no 2xx/5xx split | [5] no USE/Little/LoadGen check</div>

<p><strong>Dừng lại soi kỹ "hiện trường vụ án" ngay trong khối output đó:</strong></p>
<ul>
  <li>Nhìn <code>fake_avg_p99 = 4,79 ms</code> đứng ngay cạnh <code>max = 141,96 ms</code>! Cơn đơ event loop 140 ms <em>có xảy ra thật</em> ngay trong lúc đo, nhưng vì chỉ có <code>c = 2</code> worker mô hình đóng ngồi chờ 2 request đang chạy xong mới gửi tiếp, chỉ đúng 2 trên 600 request (0,33% &lt; 1%) đụng cơn đơ — nên <strong>coordinated omission (bỏ sót có phối hợp)</strong> đã che sạch nó khỏi <code>p99</code>!</li>
  <li>Nhìn <code>cacheHit = 100%</code>: bắn đi bắn lại duy nhất <code>roomId=1</code> khiến nhánh trượt cache 75 ms chạy đúng <strong>0 lần</strong>. Bài đo chưa từng đụng tới phân phối thật 80/20 trên 100 phòng.</li>
  <li>Nhìn <code>fake_avg_p99</code>: <em>mã nguồn</em> starter phạm lỗi cộng trung bình phân vị <code>(w0P99 + w1P99) / 2</code>, nhưng vì hai worker chạy tải y hệt với số mẫu bằng nhau (mỗi bên 300 mẫu) nên con số ở đây vô tình trông gần với p99 gộp — mục <code>1D</code> trong lời giải sẽ chứng minh bằng số cụ thể trên hai worker lệch cỡ (<code>n=10</code> vs <code>n=1000</code>) mức độ sai lệch tới <strong>33,8 lần</strong> (<code>101,5 ms</code> so với <code>3,0 ms</code> thật).</li>
  <li>Nhìn <code>err503 = 0</code> và việc thiếu toàn bộ USE/Little/LoadGen: khi mỗi request khoá nóng chỉ mất 2 ms, <code>c = 2</code> chưa bao giờ đẩy pool 4 suất vượt 50% — toàn bộ điểm gãy và hành vi quá tải bị giấu kín.</li>
</ul>

<h3>4. Gợi ý theo 3 bậc (đọc từng tầng một)</h3>
<p>Hãy tự giải trước. Bế tắc mới đọc Bậc 1, rồi Bậc 2, rồi Bậc 3.</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Bậc 1 · Hướng nghĩ</span><span class="lz-v">Đừng tin bài đo tải đóng 1 khoá. Trước hết, giữ nguyên server <code>buggy</code> chưa sửa dòng nào và CHỈ đổi máy phát tải: chuyển sang hỗn hợp 80% khoá nóng (<code>1..20</code>) / 20% khoá lạnh (<code>21..100</code>), thêm pha làm nóng (warm-up), và đổi sang <strong>vòng lặp tải mở theo nhịp cố định</strong> đo độ trễ từ <code>thời điểm dự kiến gửi</code> (<code>done &minus; intended</code>) thay vì lúc request trước xong. Bạn sẽ thấy <code>OK_p99</code> vọt lên gấp hàng chục lần ngay lập tức.</span></div>
  <div class="lz-layer"><span class="lz-k">Bậc 2 · Cấu trúc</span><span class="lz-v">Gắn đồng hồ vào <code>/metrics</code> của server để tích phân theo thời gian số request đang bay (<code>areaInFlight / winMs</code> = <code>L_srv</code>) và tỉ lệ dùng pool (<code>areaActivePool / (winMs * POOL_LIMIT)</code> = <code>PoolUtil%</code>), kèm <code>monitorEventLoopDelay({ resolution: 10 })</code> và header <code>x-server-handler-ms</code>. Phía client tách riêng <code>All_p50</code> (gồm cả 200 + 503) với <code>OK_p50</code> / <code>OK_p99</code> (chỉ 200), tính thời gian xếp hàng từng request <code>Q_p99 = p99(respMs &minus; srvHandlerMs)</code>, và theo dõi sức khoẻ máy phát tải (<code>GenCPU</code> qua <code>process.cpuUsage()</code>, <code>Skip</code> khi lịch gửi trễ &gt; 40 ms, và <code>NewSock</code> bằng cách bọc <code>http.Agent.createConnection</code>).</span></div>
  <div class="lz-layer"><span class="lz-k">Bậc 3 · Gần lời giải</span><span class="lz-v">Thêm tham số <code>?mode=</code> trên server với đúng 1 thay đổi mỗi chặng: <code>buggy</code> (khựng đồng bộ 140 ms mỗi 550 ms + truy vấn lạnh mô phỏng 75 ms, <code>pool=4</code>), <code>fix1</code> (TẮT khựng đồng bộ, giữ nguyên truy vấn lạnh mô phỏng 75 ms), và <code>fix2</code> (TẮT khựng đồng bộ, rút truy vấn lạnh mô phỏng xuống 14 ms, <code>pool=4</code>). Quét <code>40, 80, 160, 240, 420 RPS</code> ở chế độ tải mở trên <code>buggy</code>, rồi so <code>BEFORE</code> vs <code>FIX 1</code> vs <code>FIX 2</code> ở cả đỉnh mục tiêu (<code>160 RPS</code>) lẫn quá tải (<code>420 RPS</code>). Chú ý tại <code>420 RPS</code> trên <code>FIX 1</code>, lỗi 503 tức thì cộng các lượt trúng cache 2 ms kéo <code>All_p50</code> tụt xuống <code>1,8 ms</code> trong khi <code>OK_p50</code> vẫn <code>29,7 ms</code> — bằng chứng sống cho luật tách 2xx/5xx trong RED!</span></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Ăn mừng vì <code>All_p50</code> tụt khi quá tải hoặc <code>ab p99</code> thấp khi server đang khựng định kỳ.</strong> Khi server quá tải và bỏ tải bằng HTTP <code>503</code> (hoặc <code>429</code>/<code>502</code>), trung vị gộp <code>All_p50</code> tụt mạnh ngay khi <strong>nhóm phản hồi "nhanh"</strong> (<code>503</code> tức thì <em>cộng với</em> <code>200</code> trúng cache 2 ms) vượt 50% tổng số mẫu — trên <code>FIX 1 @ 420 RPS</code>, chỉ <code>47,4%</code> lỗi cộng các lượt trúng cache nhanh đã kéo <code>All_p50</code> tụt xuống <code>1,8 ms</code> trong khi <code>OK_p50</code> là <code>29,7 ms</code> (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-4-use-red">Bài 1.4</a>). Ngược lại, điều kiện "<code>503</code> trả trong <code>&lt; 1 ms</code>" chỉ đúng <em>khi event loop không khựng</em>: trên <code>BEFORE (buggy) @ 420 RPS</code>, tỉ lệ lỗi lên tới <code>53,0%</code> nhưng <code>All_p50</code> vẫn là <code>13,5 ms</code> (vẫn chỉ bằng một nửa <code>OK_p50 = 25,9 ms</code>), vì chính các <code>503</code> cũng bị kẹt trễ theo cơn khựng đồng bộ 140 ms! Tương tự, công cụ tải đóng như <code>ab</code> tự dừng gửi mỗi khi server đơ, nên <code>ab</code> vẫn báo <code>p99 = 4 ms</code> dù <code>max = 142 ms</code> (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-5-coordinated-omission">Bài 1.5</a>). Luôn tách riêng độ trễ <code>2xx</code> với <code>5xx</code> và kiểm chứng khựng định kỳ bằng tải mở.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Thay <code>p50</code> vào Định luật Little hoặc quên tự kiểm máy phát tải.</strong> Định luật Little (<code>L = &lambda; &times; W</code>) chỉ đúng tuyệt đối với <strong>trung bình cộng</strong> <code>W_mean</code>, KHÔNG BAO GIỜ đúng với trung vị <code>p50</code> (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-2-thong-luong">Bài 1.2</a>). Trên hỗn hợp lệch đuôi 80/20 tại <code>160 RPS</code>, <code>&lambda; &times; W_mean</code> cho đúng <code>3,29</code> (khớp <code>L_srv = 3,29</code>), còn <code>&lambda; &times; p50</code> chỉ ra <code>0,32</code> — tính hụt độ đồng thời hơn <strong>10 lần</strong>! Và đừng bao giờ tin kết quả đo nếu không ghi kèm <code>GenCPU</code>, <code>Skip</code>, <code>NewSock</code> để chắc chắn chính máy phát tải chưa bị bão hoà trước.</p></div>

<h3>5. Rubric chấm điểm (Tổng 10 điểm)</h3>
<p>Tự chấm bài của bạn thật trung thực theo bảng tiêu chí dưới đây trước khi đánh dấu hoàn thành Lab 1.6:</p>
<table>
  <thead>
    <tr><th>Tiêu chí</th><th>Đạt trọn điểm khi</th><th>Điểm</th></tr>
  </thead>
  <tbody>
    <tr><td>1. Bắt đủ 5 lỗi đo lường</td><td>Chứng minh được trên bản <code>buggy</code> chưa sửa vì sao bẫy 1 khoá, CO tải đóng, trung bình p99 (gồm cả ví dụ lệch cỡ <code>n=10</code> vs <code>n=1000</code>), trộn 2xx/5xx và thiếu USE/Little/LoadGen tạo ra kết luận "SHIP IT!" giả.</td><td>2,0</td></tr>
    <tr><td>2. Tải mở tăng bậc &amp; Bảng một trang</td><td>Có warm-up, quét 5 bậc tải mở đo <code>done &minus; intended</code>, tách <code>All_p50</code> vs <code>OK_p50</code>/<code>OK_p99</code>, có <code>Q_p99</code> &amp; <code>SrvP99</code>, và ghi đủ <code>GenCPU</code>, <code>Skip</code>, <code>NewSock</code> của máy phát tải.</td><td>2,0</td></tr>
    <tr><td>3. Đối chiếu Little &amp; chẩn đoán USE</td><td>Kiểm chứng <code>L_srv</code> khớp <code>&lambda; &times; W_mean</code> với <code>&lambda;</code> là thông lượng phục vụ thực đo của server (giải thích vì sao <code>&lambda; &times; p50</code> sai khi lệch đuôi) và dùng USE (<code>ELDp99</code>, <code>Pool%</code>, <code>MaxQ</code>) khoanh đúng cả khựng event loop lẫn bão hoà pool.</td><td>2,0</td></tr>
    <tr><td>4. Sửa từng thay đổi theo Luật vàng</td><td>Mỗi bước sửa đúng 1 thứ (<code>FIX 1</code> gỡ khựng &rarr; vẫn FAIL SLO ở 160/420 RPS; <code>FIX 2</code> rút truy vấn lạnh mô phỏng 75 &rarr; 14 ms &rarr; PASS ở cả 160 và 420 RPS đạt ngưỡng SLO viết trước &ge;30% headroom; thực đạt: 80,9% ở 160 RPS, 52,7% ở 420 RPS).</td><td>2,0</td></tr>
    <tr><td>5. Kiểm chéo &amp; Báo cáo Mốc 1</td><td>Kiểm chéo bằng <code>ab -t 2 -c 4</code>, Redis 8 thật (<code>noeviction</code> vs <code>allkeys-lru</code>), và phép đo độc lập bảng SQLite 80.000 dòng có chỉ mục; xuất JSON Mốc 1 kèm ghi chú phạm vi trung thực và gắn thẻ <code>milestone-1</code>.</td><td>2,0</td></tr>
  </tbody>
</table>

<h3>✅ Lời giải tham khảo (làm xong mới đọc)</h3>
<h4>Phần 1 — Quy trình kiểm định trung thực trọn Chương 1 (<code>02-honest-audit-solution.mjs</code>)</h4>
<p>Script này chỉ dùng mô-đun có sẵn của Node.js và chạy trọn 4 chặng trong khoảng 15 giây với server nằm ở tiến trình con riêng trên <code>127.0.0.1:19734</code>:</p>

<pre><code class="language-javascript">// chay/perf-1-6-lab/02-honest-audit-solution.mjs (trích đoạn lõi đo lường)
// 1. Tích phân theo thời gian phía server cho Định luật Little và mức dùng pool USE:
function updateIntegrals(now = performance.now()) {
  const dt = now - lastT;
  if (dt &gt; 0) {
    areaInFlight += (active + queue.length) * dt; // -&gt; L_srv = areaInFlight / winMs
    areaActivePool += active * dt;                // -&gt; Pool% = areaActivePool / (winMs * POOL_LIMIT)
    lastT = now;
  }
}

// 2. Vòng lặp tải mở theo nhịp cố định đo đúng thời gian phản hồi Gil Tene (done - intended):
for (let i = 0; i &lt; totalExpected; i++) {
  const intended = t0 + i * intervalMs;
  const wait = intended - performance.now();
  if (wait &gt; 1.5) await new Promise((r) =&gt; setTimeout(r, Math.floor(wait)));
  if (performance.now() - intended &gt; 40) skipped++; // Tự kiểm máy phát tải
  promises.push(sendReq(agent, &#96;/api/slots?roomId=&#36;{pickRoom(singleKey)}&amp;mode=&#36;{mode}&#96;, intended));
}
// Trong sendReq(): respMs = done - intended; queueMs = Math.max(0, respMs - srvHandlerMs);</code></pre>

<pre><code class="language-bash">node chay/perf-1-6-lab/02-honest-audit-solution.mjs</code></pre>

<p>Output chạy thật đo trên máy soạn (macOS arm64, Node v26.8.1, một lần chạy — máy bạn sẽ khác):</p>
<div class="out">=== Lab 1.6 Reference Solution — Honest Chapter 1 Audit (127.0.0.1:19734, 1 run) ===
Env: darwin arm64 | Node v26.8.1
Pre-declared SLO at 160 RPS (open, 80/20 mix): OK_p99 &lt;= 40.0ms | Err &lt;= 1.0% | PoolUtil &lt;= 70.0% | GenCPU &lt; 60%

--- [Stage 1] Exposing Benchmark Lies on buggy Server (before any code fix) ---
  1A. Closed c=2, 1-key (junior)  | Sent=681 | RPS=566.9 | Hit=  100% | OK_p50=  2.8ms | OK_p99=  3.2ms | max=143.0ms | fakeAvgP99=3.2ms
  1B. Closed c=2, 80/20 mix       | Sent=128 | RPS=100.9 | Hit= 82.8% | OK_p50=  2.8ms | OK_p99=212.7ms | max=212.7ms | fakeAvgP99=205.0ms
  1C. Open 100 RPS, 80/20 (truth) | Sent=130 | RPS= 94.8 | Hit= 79.3% | OK_p50=  4.6ms | OK_p99=214.4ms | Srv_p99=213.4ms | Q_p99=135.4ms | ELD=149.4ms
  1D. Avg-p99 trap (nA=10,nB=1000)| wA_p99=200.0ms | wB_p99=  3.0ms | fake_avg_p99=101.5ms | true_merged_p99=3.0ms (33.8x error!)

--- [Stage 2] Open-Model Stepped Ramp on buggy (1.1s/step) — One-Page Lab Scorecard ---
Target | GoodRPS |  Err% | All_p50 | OK_p50 | OK_p99 | SrvP99 | L_srv | lam*W | lam*p50 | Pool% | MaxQ | ELDp99 | GenCPU | Skip
    40 |    40.0 |  0.0% |     4.7 |    4.7 |  194.9 |  194.0 |  1.09 |  1.09 |    0.10 | 27.1% |    1 |  141.6 |   1.1% |    0
    80 |    72.2 |  3.4% |     5.1 |    4.7 |  208.2 |  180.7 |  2.04 |  2.04 |    0.19 | 48.5% |    6 |  145.8 |   1.9% |    0
   160 |   124.5 | 17.6% |     4.2 |    3.7 |  202.9 |  191.1 |  3.29 |  3.29 |    0.32 | 64.9% |    6 |  140.5 |   2.8% |    0
   240 |   157.1 | 30.7% |     8.2 |    3.9 |  208.6 |  197.5 |  5.02 |  5.02 |    0.41 | 78.7% |    6 |  145.4 |   3.9% |    0
   420 |   179.0 | 53.0% |    13.5 |   25.9 |  228.7 |  178.5 |  7.88 |  7.88 |    4.29 | 94.8% |    6 |  143.1 |   6.0% |    0

--- [Stage 3] Golden Rule Isolation (1 change at a time, 1.1s/run, open 80/20 mix) ---
BEFORE (stall + cold 75ms) @160  | Good=124.5 | Err=17.6% | All50= 4.2 | OK50= 3.7 | OK99=202.9 | Pool=64.9% | L=3.29/3.29 | ELD=140.5 | Gen= 2.8% | FAIL
FIX 1  (no stall, 75ms)    @160  | Good=148.8 | Err= 1.1% | All50= 3.4 | OK50= 3.4 | OK99= 82.6 | Pool=58.9% | L=2.82/2.82 | ELD= 11.7 | Gen= 2.9% | FAIL
FIX 2  (no stall, 14ms)    @160  | Good=160.5 | Err= 0.0% | All50= 3.1 | OK50= 3.1 | OK99= 16.3 | Pool=19.1% | L=0.76/0.76 | ELD= 11.6 | Gen= 2.3% | PASS
--- Overload stress &amp; fast-503 illusion check @420 RPS ---
BEFORE (stall + cold 75ms) @420  | Good=179.0 | Err=53.0% | All50=13.5 | OK50=25.9 | OK99=228.7 | Pool=94.8% | L=7.88/7.88 | ELD=143.1 | Gen= 6.0% | FAIL
FIX 1  (no stall, 75ms)    @420  | Good=206.2 | Err=47.4% | All50= 1.8 | OK50=29.7 | OK99=140.1 | Pool=95.5% | L=8.38/8.38 | ELD= 11.4 | Gen= 3.9% | FAIL
FIX 2  (no stall, 14ms)    @420  | Good=416.0 | Err= 0.0% | All50= 2.6 | OK50= 2.6 | OK99= 15.3 | Pool=47.3% | L=1.90/1.90 | ELD= 10.9 | Gen= 3.7% | PASS

--- [Stage 4] Milestone 1 Audit Report JSON ---
{
  "milestone": "milestone-1",
  "ticket": "PERF-106",
  "slo_160rps": {
    "ok_p99_ms_max": 40,
    "err_pct_max": 1,
    "pool_util_pct_max": 70,
    "gen_cpu_pct_max": 60
  },
  "lies_caught": [
    "1-key 100% cache hit hid 75ms cold misses",
    "closed-model c=2 hid 140ms periodic event-loop stall (coordinated omission)",
    "averaging worker p99s broke percentile math (101.5ms fake avg vs 3.0ms true merged)",
    "mixing fast 503 with 200 pulled All_p50 down once fast responses (503 + cache hits) exceeded 50%",
    "missing USE + Little Law + LoadGen self-check hid pool saturation"
  ],
  "little_law_audit_fix2_160rps": {
    "l_server_measured": 0.76,
    "lambda_times_w_mean": 0.76,
    "lambda_times_w_p50_wrong": 0.41
  },
  "before_160rps": {
    "ok_p99_ms": 202.9,
    "err_pct": 17.6,
    "pool_util_pct": 64.9,
    "eld_p99_ms": 140.5,
    "verdict": "FAIL"
  },
  "fix1_offload_stall_160rps": {
    "ok_p99_ms": 82.6,
    "err_pct": 1.1,
    "pool_util_pct": 58.9,
    "eld_p99_ms": 11.7,
    "verdict": "FAIL"
  },
  "fix2_sim_cold_14ms_160rps": {
    "ok_p99_ms": 16.3,
    "err_pct": 0,
    "pool_util_pct": 19.1,
    "eld_p99_ms": 11.6,
    "gen_cpu_pct": 2.3,
    "new_sockets": 3,
    "verdict": "PASS"
  },
  "overload_420rps_fast_error_illusion": {
    "before_err_pct": 53,
    "before_all_p50_ms": 13.5,
    "before_ok_p50_ms": 25.9,
    "fix1_err_pct": 47.4,
    "fix1_all_p50_ms": 1.8,
    "fix1_ok_p50_ms": 29.7,
    "fix2_err_pct": 0,
    "fix2_ok_p99_ms": 15.3
  },
  "overall_verdict": "PASS"
}</div>

<h4>Đọc Bảng số liệu một trang như kỹ sư có kinh nghiệm</h4>
<table>
  <thead>
    <tr><th>Trạng thái &amp; Mức tải</th><th>GoodRPS / Lỗi%</th><th>All_p50 vs OK_p50</th><th>OK_p99</th><th>USE (Pool% / ELD)</th><th>GenCPU / Kết luận</th></tr>
  </thead>
  <tbody>
    <tr><td><code>BEFORE</code> @ 160 RPS</td><td>124,5 / <strong>17,6%</strong></td><td>4,2 vs 3,7 ms</td><td><strong>202,9 ms</strong></td><td>Pool 64,9% · <strong>ELD 140,5 ms</strong></td><td>2,8% · <strong>FAIL</strong></td></tr>
    <tr><td><code>FIX 1</code> (gỡ khựng) @ 160 RPS</td><td>148,8 / 1,1%</td><td>3,4 vs 3,4 ms</td><td><strong>82,6 ms</strong></td><td>Pool 58,9% · ELD 11,7 ms</td><td>2,9% · <strong>FAIL</strong></td></tr>
    <tr><td><code>FIX 2</code> (mô phỏng lạnh 14ms) @ 160 RPS</td><td><strong>160,5 / 0,0%</strong></td><td>3,1 vs 3,1 ms</td><td><strong>16,3 ms</strong></td><td><strong>Pool 19,1%</strong> · ELD 11,6 ms</td><td>2,3% · <strong>PASS</strong></td></tr>
    <tr><td><code>BEFORE</code> @ 420 RPS</td><td>179,0 / <strong>53,0%</strong></td><td><strong>13,5 vs 25,9 ms</strong></td><td><strong>228,7 ms</strong></td><td><strong>Pool 94,8%</strong> · <strong>ELD 143,1 ms</strong></td><td>6,0% · <strong>FAIL</strong></td></tr>
    <tr><td><code>FIX 1</code> (gỡ khựng) @ 420 RPS</td><td>206,2 / <strong>47,4%</strong></td><td><strong>1,8 vs 29,7 ms</strong></td><td><strong>140,1 ms</strong></td><td><strong>Pool 95,5%</strong> · ELD 11,4 ms</td><td>3,9% · <strong>FAIL</strong></td></tr>
    <tr><td><code>FIX 2</code> (mô phỏng lạnh 14ms) @ 420 RPS</td><td><strong>416,0 / 0,0%</strong></td><td>2,6 vs 2,6 ms</td><td><strong>15,3 ms</strong></td><td><strong>Pool 47,3%</strong> · ELD 10,9 ms</td><td>3,7% · <strong>PASS</strong></td></tr>
  </tbody>
</table>

<p><strong>Bốn điểm trung thực kỹ thuật bạn PHẢI giải thích trôi chảy khi báo cáo số liệu này:</strong></p>
<ol>
  <li><strong>Vì sao chỉ làm <code>FIX 1</code> là CHƯA đủ — và <code>FIX 2</code> thật sự đang mô phỏng điều gì:</strong> Gỡ cơn khựng định kỳ 140 ms giúp <code>ELD</code> tụt ngay từ <code>140,5 ms</code> xuống <code>11,7 ms</code> và kéo <code>OK_p99</code> ở 160 RPS từ <code>202,9 ms</code> xuống <code>82,6 ms</code> — nhưng <code>FIX 1</code> vẫn <strong>FAIL chủ yếu vì <code>OK_p99 = 82,6 ms</code> vượt quá gấp đôi SLO <code>40 ms</code></strong> (lưu ý: trong cửa sổ ngắn 1,1 giây chỉ có ~176 request, con số <code>Err = 1,1%</code> chỉ là ~2 lỗi và mang tính nhiễu, không nên kết luận rớt chỉ dựa vào 2 lỗi đó), và sụp ở 420 RPS với <code>Pool = 95,5%</code> cùng <code>47,4%</code> lỗi! Quét USE sau <code>FIX 1</code> chỉ thẳng nút thắt thứ hai: nhánh trượt cache 75 ms làm nghẹt pool 4 suất. Trong <code>02-honest-audit-solution.mjs</code>, <code>FIX 2</code> chỉ đổi tham số <code>setTimeout</code> nhánh lạnh từ <code>75 ms &rarr; 14 ms</code> — <strong>đây là tham số mô phỏng hiệu quả của việc sửa truy vấn/lập chỉ mục, chưa đo trên DB thật bên trong server HTTP</strong>. Thay đổi đó kéo <code>OK_p99</code> về <code>16,3 ms</code> (nhanh hơn khoảng <strong>12,4 lần so với BEFORE</strong> — một lần chạy ngắn, chỉ mang tính định hướng) và hạ <code>Pool</code> xuống <code>19,1%</code> ở 160 RPS (còn <code>80,9%</code> headroom) và <code>47,3%</code> ngay cả ở 420 RPS (còn <code>52,7%</code> headroom, vượt xa ngưỡng SLO &ge;30%).</li>
  <li><strong>Bắt sống ảo giác lỗi trả nhanh tại <code>420 RPS</code> (so <code>FIX 1</code> với <code>BEFORE</code>):</strong> Nhìn dòng <code>FIX 1 @ 420 RPS</code>: tỉ lệ lỗi là <code>47,4%</code> (vẫn dưới 50%!), nhưng vì event loop hết khựng nên mọi HTTP <code>503</code> trả về trong <code>&lt; 1 ms</code>; cộng thêm các lượt <code>200</code> trúng cache 2 ms, tổng nhóm phản hồi "nhanh" vượt 50% số mẫu và kéo <code>All_p50</code> tụt xuống <strong><code>1,8 ms</code></strong> trong khi người dùng thành công thật sự phải chờ <strong><code>29,7 ms</code> ở <code>OK_p50</code> (chậm gấp 16,5 lần)</strong> và <strong><code>140,1 ms</code> ở <code>OK_p99</code></strong>. Giờ nhìn sang <code>BEFORE (buggy) @ 420 RPS</code>: lỗi lên tới <code>53,0%</code> (&gt; 50%), nhưng <code>All_p50</code> vẫn là <code>13,5 ms</code> (không <code>&lt; 1 ms</code>) vì chính các <code>503</code> cũng bị kẹt trễ theo cơn khựng đồng bộ 140 ms — chứng minh điều kiện "503 trả &lt; 1 ms" chỉ đúng khi event loop không khựng (dù vậy <code>All_p50 = 13,5 ms</code> vẫn che mất gần một nửa độ trễ thật <code>OK_p50 = 25,9 ms</code>). Ngoài ra hãy nhìn Chặng <code>1D</code>: lấy trung bình p99 giữa hai worker lệch cỡ (<code>n=10</code> có p99 <code>200 ms</code> vs <code>n=1000</code> có p99 <code>3 ms</code>) cho ra <code>101,5 ms</code> trong khi p99 gộp mẫu thô chỉ là <code>3,0 ms</code> (<strong>sai lệch 33,8 lần</strong>).</li>
  <li><strong>Trung thực toán học về Định luật Little và nền ELD của Node:</strong> Vì sao <code>L_srv</code> khớp <code>lam*W</code> sát tới hai chữ số thập phân (<code>3,29/3,29</code>, <code>0,76/0,76</code>) ở Chặng 2 và Chặng 3? Vì mỗi bước đều đợi cạn hết request đang bay rồi mới gọi <code>/metrics</code>, nên trên khoảng thời gian khép kín đó <code>L_srv = &lambda;_srv &times; W_srv_mean</code> là một <strong>đồng nhất thức đại số</strong>. <strong>Lưu ý quan trọng:</strong> việc khớp sát này chỉ chứng minh bộ đo phía server của ta đúng, KHÔNG chứng minh hệ thống đang khoẻ (hãy để ý bản <code>buggy</code> đang sập cũng khớp y hệt: <code>7,88/7,88</code>!). Ngoài ra <code>&lambda;</code> ở đây phải lấy từ <strong>thông lượng phục vụ thực đo</strong> của server (<code>ok200 / winSec</code>, vd <code>124,5 RPS</code> trên <code>buggy @ 160</code>), KHÔNG phải mức tải mục tiêu <code>160 RPS</code>. Trong khi đó, hễ thay <code>W_mean</code> bằng <code>W_p50</code> (<code>lam*p50</code>) là sai thảm hại ngay (<code>0,32</code> vs <code>3,29</code> ở 160 RPS trên <code>buggy</code>, và <code>0,41</code> vs <code>0,76</code> trên <code>FIX 2</code>). Cuối cùng, trong Node.js, <code>monitorEventLoopDelay({ resolution: 10 })</code> lúc rảnh luôn có nền <code>&asymp; resolution</code> (<code>+1–2 ms</code>) trên mọi hệ điều hành (do cách Node ghi nhận độ trễ timer tính cả chu kỳ lấy mẫu), nên cần trừ nền ~10–12 ms này khi đọc (<code>10,9–11,7 ms</code> là nền rảnh khoẻ mạnh, còn <code>140–149 ms</code> trên <code>buggy</code> chứng minh cơn đơ 140 ms).</li>
  <li><strong>Trung thực về phạm vi đo &amp; thời lượng bậc:</strong> Để cả bài lab chạy gọn trong ~15 giây trên laptop, mỗi bậc tăng tải chỉ chạy <code>1,1 giây</code> (~44 tới 460 request/bậc — nghĩa là ở 160 RPS, <code>p99</code> chỉ là mẫu chậm thứ 2 và <code>1,1%</code> lỗi chỉ là ~2 request). Hãy xem mọi tỉ lệ từ một lần chạy ngắn (như <code>12,4&times;</code>) chỉ mang tính định hướng. Khi kiểm định thật trên máy hoặc staging, hãy chạy mỗi bậc <strong>&ge; 30 giây</strong> (lý tưởng <strong>1–3 phút</strong>) hoặc lặp <strong>3 lần</strong> để <code>p99</code> và tỉ lệ lỗi hết nhiễu.</li>
</ol>

<h4>Phần 2 — Kiểm chéo độc lập: ApacheBench (<code>ab</code>), Redis 8 USE &amp; Chỉ mục SQLite 80k (<code>03-ab-redis-sqlite-crosscheck.mjs</code>)</h4>
<p><em>Điều kiện trước khi chạy:</em> Phần B của <code>chay/perf-1-6-lab/03-ab-redis-sqlite-crosscheck.mjs</code> cần tệp <code>cong-cu/redis-tam.mjs</code> đã dựng ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-3-cai-lab">Bài 0.3</a> cùng <code>redis-server</code> và <code>ioredis</code> trên máy, Phần A cần <code>/usr/sbin/ab</code>. Phần C dùng <code>node:sqlite</code> (<strong>cần Node &ge; 22.13</strong> chạy thẳng, hoặc thêm cờ <code>--experimental-sqlite</code> trên Node 22.5–22.12; cảnh báo <code>ExperimentalWarning</code> trên Node 22 là bình thường) như một <strong>phép đo CSDL độc lập</strong> trên 80.000 dòng để chứng minh chỉ mục tổ hợp B-Tree giúp loại bỏ quét toàn bảng — tách biệt với tham số mô phỏng <code>75 &rarr; 14 ms</code> trong server HTTP ở Phần 1.</p>

<pre><code class="language-bash">node chay/perf-1-6-lab/03-ab-redis-sqlite-crosscheck.mjs</code></pre>

<p>Output chạy thật đo trên máy soạn (macOS arm64, Node v26.8.1, ApacheBench 2.3, Redis 8.2.2, một lần chạy — máy bạn sẽ khác):</p>
<div class="out">=== Lab 1.6 Cross-Check — ApacheBench (ab) + Redis 8 USE + SQLite 80k Index ===
Env: darwin arm64 | Node v26.8.1

--- [Part A] ApacheBench (ab -q -k -t 2 -c 4) — Closed Model vs Periodic 140ms Stall ---
  ab on buggy (140ms stall ON)  : n=2411 | RPS=1204.34 | mean=3.321ms | p50=3ms | p95=3ms | p99=4ms | max=142ms | failed=0
  ab on fix2  (140ms stall OFF) : n=2986 | RPS=1492.43 | mean=2.680ms | p50=3ms | p95=3ms | p99=4ms | max=7ms | failed=0

--- [Part B] Real Redis 8 USE Memory Check (maxmemory=2mb, 127.0.0.1:19737) ---
  Redis 8.2.2 | 120 x 24KB writes into 2MB cap:
  BEFORE (noeviction)  : ok=37/120 | OOM_err=83 | MemUtil=99.9% | evicted_keys=0
  AFTER  (allkeys-lru) : ok=120/120 | OOM_err=0 | MemUtil=99.9% | evicted_keys=83

--- [Part C] Local Database (node:sqlite, 80,000 rows) Before/After Composite Index ---
  BEFORE (no index)   : p50=2.27ms | p95=2.56ms | p99=2.71ms | plan=SCAN lab_slots -&gt; USE TEMP B-TREE FOR ORDER BY
  AFTER  (B-tree idx) : p50=0.01ms | p95=0.02ms | p99=0.06ms | plan=SEARCH lab_slots USING COVERING INDEX idx_lab_slots_room_status_date (room_id=? AND status=?)
  Query p99 speedup   : 44.6x (in-memory SQLite scan; full PostgreSQL pgbench version in Lesson 1.3)</div>

<p>Nhìn cả ba phép kiểm chéo đứng cạnh nhau: (1) Ở Phần A, <code>ab -t 2 -c 4</code> đã đi qua nhiều cơn đơ 140 ms (bằng chứng: <code>max = 142 ms</code> và thông lượng giảm 20% còn <code>1.204 vs 1.492 RPS</code>), vậy mà <code>ab</code> vẫn báo <code>p99 = 4 ms</code> ở CẢ <code>buggy</code> lẫn <code>fix2</code> — bằng chứng kinh điển rằng không bao giờ được dùng công cụ tải đóng để chứng nhận SLO đuôi <code>p99</code>! (2) Ở Phần B, Redis 8 tại <code>MemUtil = 99,9%</code> cho thấy ranh giới sắc nét của USE (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-4-use-red">Bài 1.4</a>): <code>noeviction</code> làm nổ cột <strong>Errors</strong> (<code>OOM_err = 83</code>), còn <code>allkeys-lru</code> hết lỗi OOM nhưng làm nổ cột <strong>Saturation</strong> (<code>evicted_keys = 83</code>, âm thầm bào mòn tỉ lệ trúng cache). (3) Ở Phần C, thêm <code>idx_lab_slots_room_status_date (room_id, status, slot_date)</code> biến quét toàn bảng + sắp xếp tạm thành <code>COVERING INDEX</code>, kéo <code>p99</code> truy vấn nhanh hơn <strong>44,6 lần</strong> (<code>2,71 ms &rarr; 0,06 ms</code>, phép đo SQLite trong RAM độc lập để chứng minh cơ chế chỉ mục — tách biệt với tham số mô phỏng <code>75 &rarr; 14 ms</code> ở Phần 1; bản PostgreSQL 14 <code>pgbench --rate -L 20</code> đầy đủ đã chạy ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-3-bao-hoa">Bài 1.3</a>).</p>

<h4>Kịch bản Grafana k6 tải mở tăng bậc tương đương (để chạy trên staging)</h4>
<p><em>(Đoạn này không chạy trong bài — cần cài <code>k6</code>; hành vi tải mở tăng bậc 40 &rarr; 420 RPS tương đương đã chạy thật ở <code>02-honest-audit-solution.mjs</code> phía trên.)</em></p>
<pre><code class="language-javascript">// labflow-m1-stepped-ramp.js — Kịch bản Grafana k6 có warm-up + tải mở tăng bậc (40 -&gt; 420 RPS) + tách ngưỡng 2xx
import http from 'k6/http';
import { check } from 'k6';
import exec from 'k6/execution';
import { Trend, Rate } from 'k6/metrics';

const okDuration = new Trend('ok_req_duration', true);
const errRate = new Rate('server_5xx_rate');

export const options = {
  scenarios: {
    warmup: {
      executor: 'constant-arrival-rate',
      rate: 40,
      timeUnit: '1s',
      duration: '15s', // loại khỏi chỉ số đo ở hàm default bên dưới
      preAllocatedVUs: 20,
      maxVUs: 50,
    },
    open_knee_ramp: {
      executor: 'ramping-arrival-rate',
      startTime: '15s', // bắt đầu ngay sau khi pha warm-up kết thúc
      startRate: 40,
      timeUnit: '1s',
      preAllocatedVUs: 60,
      maxVUs: 400, // tránh dropped_iterations khiến máy phát tải thành nút thắt ở 420 RPS
      stages: [
        { target: 40, duration: '30s' },
        { target: 80, duration: '5s' }, { target: 80, duration: '30s' },
        { target: 160, duration: '5s' }, { target: 160, duration: '30s' },
        { target: 240, duration: '5s' }, { target: 240, duration: '30s' },
        { target: 420, duration: '5s' }, { target: 420, duration: '30s' },
      ],
    },
  },
  thresholds: {
    ok_req_duration: ['p(99)&lt;40'], // đo riêng 200 OK tách khỏi lỗi 503 nhanh (chỉ tính pha đo)!
    server_5xx_rate: ['rate&lt;0.01'],
    dropped_iterations: ['count==0'], // tự kiểm máy phát tải
  },
};

export default function () {
  const roomId = Math.random() &lt; 0.8 ? 1 + Math.floor(Math.random() * 20) : 21 + Math.floor(Math.random() * 80);
  const res = http.get(&#96;http://127.0.0.1:19734/api/slots?roomId=&#36;{roomId}&amp;mode=fix2&#96;);
  if (exec.scenario.name === 'warmup') return; // bỏ qua mẫu lúc làm nóng
  const isOk = res.status === 200;
  errRate.add(!isOk);
  if (isOk) okDuration.add(res.timings.duration);
  check(res, { 'status is 200': () =&gt; isOk });
}</code></pre>

<h3>🚀 Thử thách thêm</h3>
<ul>
  <li><strong>Thử thách 1 — Tự kiểm chứng còi báo máy phát tải nghẽn:</strong> Trong <code>02-honest-audit-solution.mjs</code>, chèn thêm một lệnh <code>burnCpuMs(3)</code> vào ngay vòng lặp gửi tải mở ở tiến trình cha trước khi gọi <code>sendReq()</code>. Chạy lại và quan sát <code>GenCPU</code> vọt lên sát <code>100%</code> còn <code>Skip</code> nhảy vượt <code>0</code> trong khi <code>Pool%</code> của server vẫn thấp — chứng minh bộ tự kiểm bắt được "cái cân hỏng" trước khi ai kịp đổ oan cho backend!</li>
  <li><strong>Thử thách 2 — Chạy kiểm định tải mở trên PostgreSQL 14 thật bằng <code>pgbench</code>:</strong> Dùng <code>cong-cu/pg-tam.mjs</code> từ <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-3-cai-lab">Bài 0.3</a> và mẫu ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-3-bao-hoa">Bài 1.3</a>, nạp 100.000 dòng vào PostgreSQL 14, chạy <code>pgbench -n -c 4 -R 600 -L 20 -T 5</code> trước và sau khi tạo chỉ mục <code>(room_id, status, slot_date)</code>, rồi ghi lại <code>average schedule lag</code> và tỉ lệ giao dịch vượt <code>20 ms</code> cạnh <code>pg_stat_statements</code>.</li>
  <li><strong>Thử thách 3 — Tính khuếch đại độ trễ đuôi cho trang gọi nhiều API:</strong> Giả sử trang bảng điều khiển LabFlow gọi song song <code>k = 10</code> API lúc mở trang. Dùng công thức <code>1 &minus; (1 &minus; 0,01)^k</code> từ <a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-1-do-tre">Bài 1.1</a> tính xem bao nhiêu phần trăm lượt mở trang bị dính ít nhất một API chậm mức <code>p99</code> (<code>9,56%</code> — gần 1 trên 10 người dùng!), rồi bổ sung cả ngưỡng đơn endpoint lẫn ngưỡng toàn trang vào tài liệu Mốc 1.</li>
</ul>

<h3>🛠 Mốc dự án 1: Kiểm định đo lường trung thực &amp; Bảng số liệu một trang</h3>
<p>Giờ hãy áp trọn bộ kỹ năng Chương 1 vào <strong>đề tài dự án xuyên suốt khoá</strong> bạn đã đăng ký ở Mốc dự án 0 (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-4-lab">Lab 0.4</a>). Mốc 0 dựng phòng lab an toàn và ghi mốc ban đầu; <strong>Mốc dự án 1</strong> bảo đảm phép đo của bạn không nói dối, định vị đúng điểm gãy bão hoà (knee) của hệ thống và đóng gói Bảng số liệu một trang (One-Page Lab Scorecard) để dùng xuyên suốt từ Chương 2 tới Chương 14.</p>

<h4>Mốc dự án 1 nghĩa là gì với từng đề tài</h4>
<table>
  <thead>
    <tr><th>Đề tài đã chọn</th><th>Trọng tâm kiểm định tải mở &amp; điểm gãy ở Mốc 1</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>LabFlow (Mặc định)</strong></td><td>Hỗn hợp phòng nóng/lạnh 80/20 trên <code>/api/slots</code> + <code>/api/bookings</code> · tìm điểm gãy tải mở · kiểm chứng Little <code>L = &lambda;&times;W_mean</code> trên pool · chứng minh còn 30% headroom ở đỉnh mở đăng ký.</td></tr>
    <tr><td><strong>Sàn TMĐT Flash Sale mini</strong></td><td>Phân phối sản phẩm Zipf/80-20 (không bẫy 1 mã sản phẩm!) · tải mở tăng bậc trên danh mục + thanh toán · bảo đảm lỗi bỏ tải <code>503</code>/<code>429</code> nhanh không che <code>OK_p99</code> trong bảng RED.</td></tr>
    <tr><td><strong>Đặt vé sự kiện / Phòng khám</strong></td><td>Đa dạng mã sự kiện/bác sĩ · tách độ trễ client vs server (<code>Q_p99</code>) trong đợt mở bán · soi bão hoà pool và đẩy khoá (eviction) Redis theo USE trước giờ mở cổng.</td></tr>
    <tr><td><strong>Thi trắc nghiệm online</strong></td><td>Tải mở trộn lấy đề + nộp bài · kiểm tra các đợt chấm tự động/GC định kỳ bằng tải mở (tránh CO tải đóng) · tính sức chứa thí sinh đồng thời an toàn bằng Định luật Little.</td></tr>
    <tr><td><strong>Blog cộng đồng &amp; API (giống cuongthai.com)</strong></td><td>Đa dạng slug bài viết + từ khoá tìm kiếm · đo chênh lệch client vs origin · soi eviction Redis và khoảng trống RAM/CPU VPS 6 GB · bảo đảm không có lượt đo chạy chồng làm méo số.</td></tr>
    <tr><td><strong>Đề tài tự chọn (SWP391 / API cá nhân)</strong></td><td>Chọn 2–3 endpoint lưu lượng lớn nhất · thay mọi bài test 1 khoá hoặc tải đóng bằng tải mở tăng bậc đa dạng dữ liệu · xuất Bảng một trang 4 hàng và chốt sức chứa đầu gối.</td></tr>
  </tbody>
</table>

<h4>Đầu ra cần có trong kho Git cho Mốc dự án 1</h4>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle"><code>docs/m1-measurement-audit.md</code> — Danh sách kiểm 6 chốt &amp; Báo cáo điểm gãy</div><div class="lz-nsub">Ghi rõ SLO viết trước, độ đa dạng khoá (hỗn hợp 80/20), pha làm nóng, bảng tải mở tăng bậc, kiểm toán Little (<code>L_srv</code> vs <code>&lambda;&times;W_mean</code>), điểm gãy RPS và mức vận hành an toàn 60–70%.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle"><code>scripts/audit-m1.mjs</code> (hoặc <code>k6/m1-ramp.js</code>) — Trình đo Bảng một trang tải mở</div><div class="lz-nsub">Đo <code>xong &minus; giờ dự kiến gửi</code>, tách riêng độ trễ <code>2xx</code> và <code>5xx</code>, ghi <code>SrvP99</code> + <code>Q_p99</code>, gom USE (<code>1CoreCPU</code>, <code>ELD</code>, <code>Pool%</code>, Redis/DB), và in tự kiểm <code>GenCPU</code>/<code>Skip</code>/<code>NewSock</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle"><code>manifests/m1-scorecard.json</code> &amp; <code>perf-log.md</code></div><div class="lz-nsub">Lưu JSON bảng điểm trước–sau (kèm mã commit SHA cố định) và nối từng dòng thử nghiệm 1-thay-đổi vào <code>perf-log.md</code> dưới thẻ Git <code>milestone-1</code>.</div></div></div>
</div>

<div class="note-ct"><p><strong>Sự cố thật, "Nếu… thì sao?" và góc kẻ xấu cho Mốc dự án 1:</strong> (1) <strong>Đo chồng &amp; giới hạn thật trên <code>cuongthai.com</code>:</strong> một phép đo tải chạy chồng từng gây lỗi <code>Upstream stream ended without a terminal response event</code> suýt bị ghi oan thành "model AI hỏng" — lời nhắc trực tiếp rằng môi trường ồn/chồng làm vô hiệu mọi kết quả benchmark. Đồng thời Cloudflare cắt request quá ~100–125 giây bằng HTTP <code>524</code>, còn build Next.js song song trên VPS 6 GB từng bị OOM killer giết với <code>exit 137</code> (bão hoà RAM chạm trần theo USE). (2) <strong>Bằng chứng công khai từ hệ thống lớn:</strong> <strong>Discord (03/2023)</strong> bám sát <code>p99</code> trung thực khi chuyển từ 177 nút Cassandra sang 72 nút ScyllaDB kèm data services bằng Rust có gom request trùng (request coalescing), kéo <code>p99</code> đọc tin cũ từ <code>40–125 ms</code> xuống <code>15 ms</code> và ghi từ <code>5–70 ms</code> xuống <code>5 ms</code>; <strong>GitLab.com (31/01/2017)</strong> cho thấy độ trễ bản sao (bão hoà USE) cộng sao lưu lỗi im lặng leo thang thành mất dữ liệu ra sao; <strong>HealthCare.gov (01/10/2013)</strong> và <strong>Ticketmaster (15/11/2022)</strong> đều quá tải nặng khi lưu lượng đến theo mô hình mở thật vượt xa sức chứa. (3) <strong>Góc kẻ xấu đánh vào đúng thứ Chương 1 đo:</strong> kẻ tấn công không cần băng thông khổng lồ vẫn đẩy bạn qua điểm gãy — kỹ thuật <em>phá cache (cache-busting)</em> (gửi tham số ngẫu nhiên ép 100% trượt cache thay vì 80/20) làm tăng ngay thời gian xử lý trung bình <code>W</code> và đánh sập công suất pool, còn tấn công kết nối chậm kiểu Slowloris giam chặt các suất đồng thời <code>L</code> (bạn sẽ học kỹ ở Chống DDoS 4.2 khi bài ra mắt). <strong>Cách phòng:</strong> chuẩn hoá/lọc danh sách cho phép khoá cache, đặt timeout chặt + hàng đợi có chặn và bỏ tải sớm (503 nhanh), giới hạn tốc độ (rate limit) cho route đắt, và cảnh báo theo bão hoà USE + <code>OK_p99</code> tách lỗi trước khi khách gặp timeout.</p></div>

<div class="callout ok"><p><strong>🎯 Mốc dự án 1 — Đạt khi:</strong></p><ul><li><code>scripts/audit-m1.mjs</code> chạy tải mở tăng bậc trên bộ khoá đa dạng có warm-up, tách rõ <code>All_p50</code> vs <code>OK_p50</code>/<code>OK_p99</code>, đối chiếu Định luật Little, in chỉ số USE từng tầng và tự kiểm máy phát tải (<code>GenCPU &lt; 60%</code>, <code>Skip = 0</code>).</li><li><code>docs/m1-measurement-audit.md</code> ghi rõ SLO đặt trước, chỉ đúng mức RPS điểm gãy + tầng bão hoà, và tính mức vận hành an toàn 60–70%.</li><li>Bạn đã chứng minh ít nhất một lần tối ưu (đúng 1 thay đổi/lần đo) có bảng số trước–sau lưu trong <code>manifests/m1-scorecard.json</code> và <code>perf-log.md</code>, gắn thẻ Git <code>milestone-1</code>.</li></ul></div>

<div class="callout ok"><p><strong>💼 Trình bày Mốc 1 với Tech Lead hoặc nhà tuyển dụng:</strong> Hãy kể gọn trong 4 nhịp sắc bén: (1) <em>Kiểm tra cái thước trước</em> — bắt 5 lỗi trên đúng cùng server LabFlow v1.1 bản <code>buggy</code> (khựng định kỳ 140 ms + nhánh lạnh 75 ms): CO giấu khựng 140 ms, 1 khoá giấu nhánh lạnh 75 ms, trung bình p99 giữa worker lệch cỡ báo sai <code>101,5 ms</code> so với <code>3,0 ms</code> thật, và ở 420 RPS trên <code>FIX 1</code> lỗi 503 tức thì + cache 2 ms kéo <code>All_p50</code> về <code>1,8 ms</code> trong khi <code>OK_p50</code> là <code>29,7 ms</code>; (2) <em>Kiểm toán bằng toán</em> — kiểm chứng đồng nhất thức Little phía server <code>L_srv = &lambda;_srv &times; W_srv_mean</code> (kiểm bộ đo) và chỉ ra <code>&lambda; &times; p50</code> tính hụt hơn 10 lần; (3) <em>Sửa từng nút thắt một</em> — tách khựng đồng bộ kéo <code>ELD</code> từ <code>140,5 &rarr; 11,7 ms</code> nhưng <code>OK_p99 = 82,6 ms</code> vẫn rớt SLO 40 ms cho tới khi <code>FIX 2</code> (mô phỏng hiệu quả sửa truy vấn/chỉ mục bằng tham số nhánh lạnh <code>75 &rarr; 14 ms</code>) kéo <code>OK_p99</code> xuống <code>16,3 ms</code> và <code>Pool</code> còn <code>19,1%</code> (<code>80,9%</code> headroom); (4) <em>Nêu rõ phạm vi trung thực</em> — kiểm chéo độc lập bằng <code>ab</code>, Redis 8 và chỉ mục SQLite 80k (<code>2,71 &rarr; 0,06 ms</code>) kèm lưu ý cửa sổ đo ngắn mang tính định hướng và nhánh lạnh <code>75 &rarr; 14 ms</code> là mô phỏng trong server.</p></div>

<h3>Ở công ty làm thế nào</h3>
<p>Kỹ sư hiệu năng và SRE có kinh nghiệm không bao giờ tin một ảnh chụp màn hình benchmark gửi qua chat. Trước khi duyệt phát hành hay nhận bàn giao hiệu năng, đội kỹ thuật chạy quy trình kiểm định 5 bước:</p>
<ol>
  <li><strong>Kế hoạch đo &amp; chốt SLO có người duyệt:</strong> Ghi thành phiếu việc mức tải đích theo RPS (không ghi mơ hồ "1.000 user"), tỉ lệ endpoint và độ đa dạng khoá rút từ log thật, kèm ngưỡng SLO viết trước (<code>OK_p99</code>, ngân sách lỗi, khoảng trống 30–40%).</li>
  <li><strong>Staging riêng + tách máy phát tải:</strong> Chạy trên staging có thông báo trước ở kênh nhóm; đặt máy phát tải ở máy/container riêng và đưa CPU, lượt bị rớt (dropped iterations) và số socket mở mới của máy phát vào Hàng 4 bảng giám sát.</li>
  <li><strong>Bắt buộc warm-up &amp; tải mở tăng bậc:</strong> Bỏ mẫu khởi động nguội (JIT, pool rỗng, cache nguội) trừ khi chủ đích đo cold start, sau đó tăng nhịp tải mở từng bậc để tìm đúng điểm gãy và kiểm tra bỏ tải gọn gàng khi quá tải.</li>
  <li><strong>Đọc Bảng một trang (cấm lấy trung bình phân vị):</strong> Đặt RED (tách cứng 2xx khỏi 4xx/5xx) cạnh USE dọc mọi tầng (CPU/event loop app, pool, CSDL, cache, máy chủ); gộp phân vị nhiều node chỉ từ histogram thô (<code>sum by (le)</code> + <code>histogram_quantile</code>).</li>
  <li><strong>Chốt chặn CI &amp; báo cáo gắn commit SHA:</strong> Đính kèm tệp JSON bảng điểm trước–sau theo đúng commit SHA vào Pull Request, chạy smoke perf nhẹ trong CI và lên lịch kiểm định tăng bậc đầy đủ trước mọi đợt phát hành lớn hay mùa cao điểm.</li>
</ol>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>[Intern / Fresher] "Đồng đội chạy <code>ab -n 1000 -c 4</code> ra <code>p99 = 4 ms</code>. Vậy API đã chắc chắn không bị giật đuôi chưa?"</strong><br/>
    <em>Trả lời mẫu:</em> Chưa. <code>ab</code> dùng <strong>mô hình tải đóng</strong> (mỗi luồng chờ phản hồi xong mới gửi tiếp), nên dính <strong>coordinated omission</strong>: khi server đơ 140 ms, <code>ab</code> dừng gửi nên chỉ ~4 request dính đơ trong khi hàng nghìn request lúc khoẻ làm loãng <code>p99</code> còn <code>4 ms</code> (dù <code>max</code> vọt lên <code>142 ms</code>). Phải đo lại bằng tải mở đo từ <code>thời điểm dự kiến gửi</code>.<br/>
    <em>Hỏi đào sâu "Vì sao?":</em> "Tăng <code>ab -n</code> từ 1.000 lên 100.000 có hết coordinated omission không?" — Không, vì tỉ lệ mẫu dính đơ trên mỗi chu kỳ khựng vẫn nhỏ như cũ; sai lệch nằm ở bản chất chờ-rồi-gửi.<br/>
    <em>Lỗi hay gặp:</em> Chỉ nói "<code>ab</code> cũ nên đo sai" mà không giải thích được cơ chế chờ-rồi-gửi.</li>
  <li><strong>[1–2 năm] "Đang load test ở 420 RPS thì thấy <code>All_p50</code> tụt mạnh từ <code>25 ms</code> xuống <code>2 ms</code>. Có nên ăn mừng không?"</strong><br/>
    <em>Trả lời mẫu:</em> Tuyệt đối không — nhìn ngay cột <strong>Errors</strong> trong RED! Trung vị gộp <code>All_p50</code> tụt mạnh ngay khi <strong>nhóm phản hồi nhanh</strong> (lỗi <code>503</code>/<code>429</code> tức thì dưới <code>1 ms</code> <em>cộng với</em> các lượt <code>200</code> trúng cache 2 ms) vượt 50% tổng số mẫu — trong bài lab trên <code>FIX 1 @ 420 RPS</code>, <code>47,4%</code> lỗi 503 tức thì cộng các lượt trúng cache nhanh kéo <code>All_p50</code> xuống <code>1,8 ms</code> trong khi người dùng nhận <code>200 OK</code> phải chờ <code>OK_p50 = 29,7 ms</code> và <code>OK_p99 = 140,1 ms</code>. Lưu ý thêm điều kiện "503 trả &lt; 1 ms" chỉ đúng khi event loop không khựng (ở <code>BEFORE @ 420 RPS</code>, lỗi 53,0% nhưng <code>All_p50</code> vẫn <code>13,5 ms</code> vì cơn khựng 140 ms làm trễ cả 503). Luôn đo độ trễ tách riêng <code>2xx</code> và <code>5xx</code>.<br/>
    <em>Hỏi đào sâu "Vì sao?":</em> "Vì sao <code>All_p50</code> tụt mạnh ngay cả khi lỗi mới 47,4% còn <code>All_p95</code> vẫn cao?" — Vì phân vị 50 lọt vào nhóm nhanh ngay khi tổng <code>503 tức thì + 200 trúng cache nhanh &gt; 50%</code> mẫu, còn phân vị 95 vẫn nằm ở phần đuôi chậm cho tới khi nhóm nhanh vượt 95% mẫu.<br/>
    <em>Lỗi hay gặp:</em> Đoán ngay "cache vừa ấm lên" mà quên nhìn mã trạng thái HTTP, hoặc tưởng lỗi phải vượt hẳn 50% thì <code>All_p50</code> mới tụt.</li>
  <li><strong>[1–2 năm] "Tính cỡ connection pool tối thiểu cho 200 RPS khi truy vấn trung bình 20 ms — và vì sao không được thay <code>p50</code> vào?"</strong><br/>
    <em>Trả lời mẫu:</em> Theo Định luật Little, số kết nối bận trung bình là <code>L = &lambda; &times; W_mean = 200 &times; 0,020 = 4</code> suất. Để giữ mức dùng quanh 60–70% (chừa 30–40% headroom trước điểm gãy), bắt đầu quanh <code>ceil(4 / 0,65) = 7</code> kết nối rồi đo kiểm chứng. Không dùng <code>p50</code> vì phân phối lệch đuôi làm <code>W_mean</code> lớn hơn <code>p50</code> rất nhiều (trong lab, <code>&lambda; &times; p50</code> tính hụt hơn 10 lần).<br/>
    <em>Hỏi đào sâu "Vì sao?":</em> "Nếu 7 kết nối tốt thì sao không đặt luôn 200 cho dư dả?" — Pool quá lớn gây tranh chấp khoá/CPU và đổi ngữ cảnh (context switch) trong PostgreSQL, làm <code>W</code> tăng vọt và thường khiến TPS giảm.<br/>
    <em>Lỗi hay gặp:</em> Nhầm người dùng đang mở app <code>N</code> (có thời gian nghĩ) với số request đồng thời <code>L</code>, hoặc lắp <code>p50</code> thay <code>W_mean</code>.</li>
  <li><strong>[3+ năm] "Bạn đã sửa xong lỗi chặn event loop 140 ms trên Node.js, nhưng p99 ở 160 RPS vẫn vỡ SLO 40 ms. 5 phút tiếp theo bạn làm gì?"</strong><br/>
    <em>Trả lời mẫu:</em> Trước tiên kiểm tra sức khoẻ máy phát tải (<code>GenCPU</code>, <code>Skip</code>, <code>NewSock</code>) để chắc phép đo sạch. Kế đó đọc Bảng số liệu một trang (RED + USE): xác nhận <code>ELD</code> đã về nền rảnh ~10–12 ms của Node (event loop hết nghẽn), rồi quét xuống tầng dưới — trong lab, <code>Pool%</code> và <code>MaxQ</code> vẫn cao do nhánh trượt cache 75 ms, chỉ thẳng tầng pool/CSDL. Trên hệ thống thật, soi kế hoạch truy vấn (<code>EXPLAIN</code> / <code>pg_stat_statements</code>) và sửa đúng một thứ như tối ưu truy vấn/thêm chỉ mục tổ hợp (trong bài lab này, <code>FIX 2</code> mô phỏng hiệu quả đó bằng tham số <code>75 &rarr; 14 ms</code> trong server mẫu, còn Phần C kiểm chứng độc lập tác dụng của chỉ mục trên SQLite), rồi chạy lại đúng bài tải mở tăng bậc (trên staging giữ mỗi bậc &ge; 30 giây) để kiểm chứng SLO và &ge; 30% headroom.<br/>
    <em>Hỏi đào sâu "Vì sao?":</em> "Sao không gộp gỡ khựng, thêm index và tăng gấp đôi pool vào cùng một PR cho nhanh?" — Gộp chung làm bạn không biết thay đổi nào thật sự mang lại lợi ích hay có thay đổi nào đang âm thầm gây thoái lui hoặc phình RAM.<br/>
    <em>Lỗi hay gặp:</em> Đề xuất ngay "nhân thêm pod" hoặc "thêm Redis khắp nơi" khi chưa quét USE để biết tầng nào đang bão hoà.</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Chạy mã khởi đầu <code>node chay/perf-1-6-lab/01-flawed-benchmark-starter.mjs</code>. Ghi lại độ lệch giữa <code>fake_avg_p99</code> và <code>max</code> cùng <code>cacheHit=100%</code>, và tự liệt kê đủ 5 lỗi đo lường Chương 1 vào sổ ghi chú.</li>
<li>Chạy lời giải kiểm định Chương 1: <code>node chay/perf-1-6-lab/02-honest-audit-solution.mjs</code>. Soi Chặng 1 (gồm mục <code>1D</code> nơi lấy trung bình p99 ra <code>101,5 ms</code> so với <code>3,0 ms</code> thật), Chặng 2 (<code>lam*p50</code> lệch xa <code>L_srv</code> trong khi <code>lam*W</code> khớp theo đồng nhất thức), và Chặng 3 (<code>All50</code> tụt còn <code>1,8 ms</code> so với <code>OK50 = 29,7 ms</code> ở <code>FIX 1 @ 420 RPS</code>, vì sao <code>BEFORE @ 420</code> vẫn ở <code>13,5 ms</code>, và cách <code>FIX 2</code> vượt SLO).</li>
<li>Chạy script kiểm chéo <code>node chay/perf-1-6-lab/03-ab-redis-sqlite-crosscheck.mjs</code> (cần <code>cong-cu/redis-tam.mjs</code> từ Bài 0.3 + Redis cục bộ + <code>ab</code> + Node &ge; 22.13, hoặc thêm <code>--experimental-sqlite</code> trên Node 22.5–22.12). So <code>ab p99</code> với <code>max</code> trên <code>buggy</code>, so Redis <code>noeviction</code> vs <code>allkeys-lru</code>, và xem kế hoạch <code>COVERING INDEX</code> độc lập của SQLite.</li>
<li>Trong <code>02-honest-audit-solution.mjs</code>, tạm siết điều kiện SLO ở hàm <code>fmtRow</code> từ <code>okP99 &lt;= 40</code> xuống <code>okP99 &lt;= 10</code>, chạy lại để xác nhận <code>FIX 2 @ 160</code> lật từ <code>PASS</code> sang <code>FAIL</code> (sau đó trả về <code>40</code>).</li>
<li>Tạo <code>docs/m1-measurement-audit.md</code> và <code>manifests/m1-scorecard.json</code> trong kho dự án xuyên suốt của bạn, nối các dòng trước–sau Mốc 1 vào <code>perf-log.md</code>, và gắn thẻ commit <code>milestone-1</code>.</li>
</ol>
<pre><code class="language-bash">node chay/perf-1-6-lab/01-flawed-benchmark-starter.mjs
node chay/perf-1-6-lab/02-honest-audit-solution.mjs
node chay/perf-1-6-lab/03-ab-redis-sqlite-crosscheck.mjs</code></pre>
<p><strong>Đạt khi:</strong> Cả ba script thoát mã <code>0</code> trên máy bạn; <code>02-honest-audit-solution.mjs</code> xuất <code>overall_verdict: "PASS"</code> cho <code>FIX 2</code> đồng thời chứng minh <code>BEFORE</code> và <code>FIX 1</code> đều <code>FAIL</code> tại 160 RPS, giữ <code>GenCPU &lt; 60%</code> và <code>Skip = 0</code> ở mọi bậc, và kho dự án của bạn đã có <code>docs/m1-measurement-audit.md</code> kèm thẻ <code>milestone-1</code>.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Coordinated omission (Bỏ sót có phối hợp)</span><span class="v">Sai lệch ở công cụ tải đóng (như <code>ab</code>) chờ phản hồi xong mới gửi tiếp, khiến các cơn khựng định kỳ của server biến mất khỏi <code>p99</code>.</span></div>
  <div class="kv"><span class="k">Intended send time (Thời điểm dự kiến gửi)</span><span class="v">Mốc giờ request đáng lẽ phải được gửi trong bài đo tải mở; lấy <code>lúc xong &minus; giờ dự kiến gửi</code> mới phản ánh trung thực cả xếp hàng lẫn xử lý.</span></div>
  <div class="kv"><span class="k">Little’s Law (Định luật Little: L = &lambda; &times; W)</span><span class="v">Liên hệ ở trạng thái ổn định giữa độ đồng thời trung bình (<code>L</code>), thông lượng (<code>&lambda;</code>) và độ trễ trung bình cộng (<code>W_mean</code> — không bao giờ dùng <code>p50</code>).</span></div>
  <div class="kv"><span class="k">Knee of the curve (Điểm gãy / đầu gối đường cong)</span><span class="v">Mức tải nơi mức dùng tài nguyên tiến sát vùng bão hoà và độ trễ đuôi bắt đầu bẻ gập vọt lên do hàng đợi hình thành.</span></div>
  <div class="kv"><span class="k">Fast-error illusion (Ảo giác lỗi trả nhanh)</span><span class="v">Cạm bẫy RED khi phản hồi lỗi <code>503</code>/<code>429</code> trả cực nhanh bị trộn với <code>200 OK</code>, kéo trung vị gộp <code>All_p50</code> tụt giả tạo lúc quá tải.</span></div>
  <div class="kv"><span class="k">One-Page Lab Scorecard (Bảng số liệu một trang)</span><span class="v">Bảng kiểm định 4 hàng đặt triệu chứng RED cạnh USE tầng ứng dụng, USE tầng CSDL/cache và tự kiểm máy phát tải trên cùng một màn hình.</span></div>
  <div class="kv"><span class="k">Over-warmed 1-key trap (Bẫy 1 khoá quá ấm)</span><span class="v">Đo đi đo lại duy nhất một khoá nóng (trúng cache 100%), giấu hoàn toàn độ trễ thật của nhánh trượt cache xuống CSDL.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Một báo cáo "xanh mướt" có thể che giấu lỗi chí mạng: trên đúng cùng server LabFlow v1.1 bản <code>buggy</code> (khựng định kỳ 140 ms + nhánh lạnh 75 ms), bài đo tải đóng 1 khoá in <code>fake_avg_p99 = 4,79 ms</code> (và <code>ab -t 2 -c 4</code> viết bằng C in <code>p99 = 4 ms</code> dù <code>max = 142 ms</code>), còn bài kiểm định tải mở 80/20 lật tẩy ngay <code>OK_p99 = 202,9 ms</code> và <code>17,6%</code> lỗi ở 160 RPS.</li>
  <li>Không bao giờ lấy trung bình cộng phân vị giữa các worker hay khung giờ (Chặng <code>1D</code> chứng minh worker lệch cỡ biến p99 thật <code>3,0 ms</code> thành <code>101,5 ms</code>), không bao giờ thay <code>p50</code> vào Định luật Little (<code>&lambda; &times; p50</code> tính hụt hơn 10 lần trên lưu lượng lệch đuôi 80/20, và <code>&lambda;</code> phải là thông lượng thực đo), và không bao giờ trộn <code>2xx</code> với <code>5xx</code> (ở 420 RPS trên <code>FIX 1</code>, <code>47,4%</code> lỗi 503 tức thì cộng cache 2 ms kéo <code>All_p50</code> xuống <code>1,8 ms</code> dù <code>OK_p50 = 29,7 ms</code>).</li>
  <li>Luôn tự kiểm máy phát tải (<code>GenCPU</code>, <code>Skip</code>, <code>NewSock</code>) trước khi tin kết quả, làm nóng trên bộ khoá đa dạng thực tế, trừ nền <code>&asymp; resolution</code> của ELD trong Node, và đọc triệu chứng RED song song với bão hoà USE dọc từng tầng.</li>
  <li>Tuân thủ Luật vàng (mỗi lần 1 thay đổi) chứng minh tách khựng đồng bộ (<code>FIX 1</code>) là cần thiết (<code>ELD 140,5 &rarr; 11,7 ms</code>) nhưng chưa đủ (vẫn <code>FAIL</code> chủ yếu do <code>OK_p99 = 82,6 ms &gt; 40 ms</code>); mô phỏng rút nhánh lạnh (<code>FIX 2</code>, <code>75 &rarr; 14 ms</code>) đưa <code>OK_p99</code> về <code>16,3 ms</code> (<code>0,0%</code> lỗi, <code>Pool 19,1%</code> ở 160 RPS và <code>47,3%</code> ở 420 RPS — đạt &ge;30% headroom).</li>
  <li>Kiểm chéo độc lập với Redis 8 thật (<code>noeviction</code> nổ lỗi OOM vs <code>allkeys-lru</code> nổ bão hoà eviction) và chỉ mục tổ hợp trên 80.000 dòng SQLite (<code>2,71 &rarr; 0,06 ms</code>, nhanh gấp <code>44,6&times;</code> khi bỏ quét toàn bảng) nối thẳng chỉ số API với cơ chế tầng dữ liệu.</li>
  <li>Chốt Mốc dự án 1 với script tải mở tăng bậc (chạy bậc &ge; 30 giây hoặc lặp 3 lần trên staging), tệp JSON Bảng một trang, ghi chú phạm vi trung thực và thẻ Git <code>milestone-1</code> trước khi bước sang Chương 2 về các loại test và mô hình tải.</li>
</ul>

<a class="link-card" href="https://grafana.com/docs/k6/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Grafana k6</span><span class="lc-sub">Tham chiếu cho executor tải mở ramping-arrival-rate, chỉ số Trend/Rate tách 2xx với 5xx và kiểm tra dropped_iterations.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/monitoring-distributed-systems/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Sách Google SRE — Monitoring Distributed Systems</span><span class="lc-sub">Bốn tín hiệu vàng (Độ trễ, Lưu lượng, Lỗi, Bão hoà) làm nền cho Bảng số liệu một trang trong bài lab.</span></span>
</a>
<a class="link-card" href="https://www.brendangregg.com/usemethod.html" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Brendan Gregg — Phương pháp USE</span><span class="lc-sub">Danh sách kiểm chính thức cho Utilization (mức dùng), Saturation (bão hoà) và Errors (lỗi) dọc từng tầng tài nguyên.</span></span>
</a>
<a class="link-card" href="https://httpd.apache.org/docs/2.4/programs/ab.html" target="_blank" rel="noopener">
  <span class="lc-ico">🛠️</span>
  <span class="lc-body"><span class="lc-title">Apache HTTP Server — ab (ApacheBench)</span><span class="lc-sub">Tham số dòng lệnh và cơ chế tải đóng đã được kiểm chéo ở Phần A của 03-ab-redis-sqlite-crosscheck.mjs.</span></span>
</a>
<a class="link-card" href="https://redis.io/docs/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">🟥</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Redis</span><span class="lc-sub">Cấu hình maxmemory, so sánh chính sách noeviction vs allkeys-lru và các bộ đếm USE trong INFO memory/stats.</span></span>
</a>
<a class="link-card" href="https://discord.com/blog/how-discord-stores-trillions-of-messages" target="_blank" rel="noopener">
  <span class="lc-ico">📊</span>
  <span class="lc-body"><span class="lc-title">Blog kỹ thuật Discord — How Discord Stores Trillions of Messages</span><span class="lc-sub">Ca thực tế đo đuôi p99 trung thực trước và sau khi nâng cấp kiến trúc dữ liệu ở quy mô lớn.</span></span>
</a>
<div class="note-ct"><p><strong>Tiếp theo:</strong> Kiểm tra phản xạ Chương 1 trong <a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-7-quiz">1.7 — Kiểm tra Chương 1 (8 câu)</a>, rồi bước sang <a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-1-loai-test">Chương 2 — Các loại test và mô hình tải</a>.</p></div>
</div>
`,
    },
    {
      title: "1.7 — Chapter 1 quiz|||1.7 — Kiểm tra Chương 1",
      slug: "perf-1-7-quiz",
      type: "QUIZ",
      isFreePreview: true,
      description: "Tám câu tình huống tổng hợp Chương 1: độ trễ đuôi và gộp phân vị, định luật Little và cỡ pool, bão hoà và điểm gãy, bộ khung RED/USE, coordinated omission và kiểm định benchmark trung thực.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 1 · Lesson 1.7 · Chapter 1 Quiz</span>
<h2>Verify you can measure honestly before designing real load tests</h2>
<p class="lead">Eight scenario questions in 12 minutes covering every lesson of Chapter 1 — from tail amplification, percentile math, and Little's Law to saturation curves, RED/USE isolation, coordinated omission, and stacked-bottleneck audits. Read every number carefully: the goal is catching misleading dashboards before they fool your engineering decisions.</p>

<div class="callout ok">
<p><strong>Target: 7/8.</strong> The two reflexes that separate a senior performance mindset from guesswork: (1) never trust a single green metric (<code>Srv p99</code>, <code>HostCPU</code>, <code>All_p50</code>, <code>ab p99</code>, or <code>CacheHIT 100%</code>) without checking client-side queues, error-split latency, per-tier USE saturation, and load-generator health; and (2) compute capacity and SLOs from real math — <code>1 - (1 - p)^k</code>, <code>L = λ × W_mean</code>, and open-model arrival schedules.</p>
</div>

<h3>Self-check before you start</h3>
<ul>
<li>I can explain tail amplification across parallel calls (<code>1 - (1 - p)^k</code>), why you must never average or sum percentiles across instances/windows (merge samples or histogram buckets first, building on <a href="/courses/observability-monitoring/learn?lessonSlug=obs-4-2-trung-binh-noi-doi">Observability 4.2</a> and <a href="/courses/observability-monitoring/learn?lessonSlug=obs-4-3-histogram">4.3</a>), and why an in-handler timer misses pre-handler queueing (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-1-do-tre">Lesson 1.1</a>).</li>
<li>I can separate throughput (<code>λ</code>), in-flight concurrency (<code>L</code>), and active users (<code>N</code> with think time <code>Z</code>), plug <code>W_mean</code> (never <code>p50</code>, using the resource's hold time) into Little's Law (<code>L = λ × W</code>), and size starting pools around ~60–70% target utilization (~43–67% extra slots above <code>L</code>, e.g., <code>C_start = ceil(L / 0.65)</code> ≈ +54%) while preferring to cut <code>W</code> over blindly inflating DB connections (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-2-thong-luong">Lesson 1.2</a>, extending <a href="/courses/system-design/learn?lessonSlug=sysd-1-2-nut-that">System Design 1.2</a> and <a href="/courses/api-design/learn?lessonSlug=api-8-2-mot-may">API Design 8.2</a>).</li>
<li>I can explain why latency jumps non-linearly before 100% utilization, why queues build up while whole-host CPU is still low (e.g., 1 saturated Node.js core = ~10% on a 10-core host), how to locate the knee via open-model stepped ramps, and why bounded-queue fast <code>503</code> load shedding beats unbounded queues (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-3-bao-hoa">Lesson 1.3</a>).</li>
<li>I can connect RED symptoms (Rate, Errors, Duration — always split by <code>2xx</code> vs <code>5xx</code> to avoid the fast-error median illusion) to USE resource saturation (Utilization, Saturation, Errors) across Node.js, DB pools, PostgreSQL, and Redis on a One-Page Scorecard (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-4-use-red">Lesson 1.4</a>, extending <a href="/courses/linux-bash/learn?lessonSlug=lnx-14-2-hieu-nang">Linux &amp; Bash 14.2</a>).</li>
<li>I can explain Gil Tene's coordinated omission (why closed wait-then-send tools like <code>ab</code> hide periodic pauses vs open-model <code>completion - intended_send_time</code>), catch a saturated load generator (<code>GenCPU</code>, <code>Skip</code>, <code>NewSock</code>), avoid both cold starts and over-warmed single-key traps, and guard against noisy laptops and tiny sample sizes (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-5-coordinated-omission">Lesson 1.5</a>, complementing <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-15-8-benchmark">Operating Systems 15.6</a>).</li>
<li>I can audit a deceptive benchmark end-to-end on LabFlow v1.1, isolate stacked bottlenecks one change at a time under the Golden Rule, account for <code>monitorEventLoopDelay</code> resolution floor, and distinguish Redis <code>noeviction</code> OOM errors from <code>allkeys-lru</code> eviction pressure judged by hit ratio and <code>OK_p99</code> (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-6-lab">Lab 1</a>).</li>
</ul>

<h3>Symbol quick reference</h3>
<table>
<thead><tr><th>Symbol</th><th>Meaning in Chapter 1 metrics &amp; quiz questions</th></tr></thead>
<tbody>
<tr><td><code>Srv</code></td><td>Server-side handler latency measured inside the route callback (e.g., <code>Srv p99</code>, <code>Srv_p99</code>) — blind to pre-handler queueing.</td></tr>
<tr><td><code>Cli</code></td><td>Client-side end-to-end latency seen by the load generator (e.g., <code>Cli p99</code>, <code>Cli_p99</code>).</td></tr>
<tr><td><code>Q</code></td><td>Per-request queue gap (<code>clientMs - serverHandlerMs</code>), e.g., <code>Q p99</code> computed per request before taking the percentile.</td></tr>
<tr><td><code>EL</code> / <code>ELD</code></td><td>Node.js event-loop delay from <code>monitorEventLoopDelay()</code> (e.g., <code>EL p99</code>, <code>EL_Lag_p99</code>, <code>ELD_p99</code>); includes the sampling <code>resolution</code> floor.</td></tr>
<tr><td><code>GenCPU</code></td><td>CPU utilization of the load-generator process itself (if high, the measurement tool is the bottleneck).</td></tr>
<tr><td><code>Skip</code></td><td>Scheduled sends skipped/dropped because the load generator fell behind (like k6 <code>dropped_iterations</code>).</td></tr>
<tr><td><code>NewSock</code></td><td>New TCP sockets opened during the test (spikes when HTTP keep-alive is broken or misconfigured).</td></tr>
<tr><td><code>MaxQ</code> / <code>AvgWait</code></td><td>Peak queue length and mean wait time of requests waiting to check out a DB pool connection.</td></tr>
</tbody>
</table>

<div class="callout ok">
<p><strong>What interviewers ask — and what engineering teams do in production:</strong></p>
<ul>
<li><em>"Can you average the <code>p99</code> of three backend pods to get the fleet <code>p99</code>?"</em> — No. Percentiles are order statistics; averaging (plain or weighted) hides a degraded pod. Merge raw latencies or sum histogram buckets (<code>sum by (le)</code>) before calling <code>histogram_quantile()</code>.</li>
<li><em>"Our server handles 1,000 users — how big should the DB pool be?"</em> — "1,000 users" is ambiguous without think time <code>Z</code> and peak <code>λ</code> (RPS). Convert to peak RPS, multiply by <strong><code>W_mean</code></strong> (mean connection hold time, never <code>p50</code>) via <code>L = λ × W_mean</code>, target ~60–70% utilization (~43–67% extra slots above <code>L</code>; e.g., <code>C_start = ceil(L / 0.65)</code> ≈ +54%), verify <code>replicas × pool &lt; max_connections</code>, and cut query time <code>W</code> before inflating the pool.</li>
<li><em>"Why is <code>p99</code> spiking when host CPU is only 10%?"</em> — A narrower resource is saturated: a single Node.js event loop maxing out 1 of 10 cores, a narrow DB connection pool, row locks, or container CPU throttling (<code>nr_throttled</code>). Check per-tier USE saturation, not host averages.</li>
<li><em>"Why did <code>ab</code> show <code>p99 = 5 ms</code> while real users saw 350 ms stalls?"</em> — Coordinated omission: closed wait-then-send tools pause whenever the server stalls, dropping the queued arrivals real internet users experience. Measure with an open-model arrival schedule (<code>k6 constant-arrival-rate</code>) or HdrHistogram expected-interval correction (<code>wrk2</code>).</li>
</ul>
<p><strong>In real companies:</strong> Teams pair a One-Page Scorecard (RED split by status class + per-tier USE + generator self-check) with pre-declared SLOs and ~60–70% target utilization (~43–67% extra capacity above peak <code>L</code>, ≈ +54% at 65%), run open-model stepped ramps with warm-up and realistic key mixes on quiet isolated hosts, and require a before/after audit per isolated change before signing off capacity.</p>
</div>

<h3>Chapter 1 arc at a glance</h3>
<p>Think of measuring a busy coffee shop: if you only time how fast the barista pours a cup once you reach the counter (<code>Srv</code>) and ignore the 20-person line out the door (<code>Cli</code>, <code>Q</code>), or test a toll booth by letting the next car approach only after the previous one pays (a closed tool like <code>ab</code>), your report looks green while real customers walk away frustrated.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1. Lesson 1.1</span><span class="lz-t">Honest latency</span><span class="lz-d">Track p95/p99, expect tail amplification across k calls, never average percentiles, and compare client vs server clocks.</span></div>
<div class="lz-step"><span class="lz-k">2. Lesson 1.2</span><span class="lz-t">Little's Law</span><span class="lz-d">Turn ambiguous user counts into peak λ and L = λ × W_mean; size slots with headroom and shrink W before inflating pools.</span></div>
<div class="lz-step"><span class="lz-k">3. Lesson 1.3</span><span class="lz-t">Saturation &amp; knee</span><span class="lz-d">Find the knee via open stepped ramps, catch single-core/pool queues below 100% host CPU, keep headroom, and shed excess load fast.</span></div>
<div class="lz-step"><span class="lz-k">4. Lesson 1.4</span><span class="lz-t">RED + USE</span><span class="lz-d">Split 2xx vs 5xx latency so fast errors never mask outages, then trace RED symptoms down to the exact saturated USE resource.</span></div>
<div class="lz-step"><span class="lz-k">5. Lessons 1.5–1.6</span><span class="lz-t">Anti-lie audit</span><span class="lz-d">Defeat coordinated omission, saturated generators, and 1-key traps, then fix stacked bottlenecks one change at a time on LabFlow.</span></div>
</div>

<div class="callout warn">
<p><strong>Real incident — why you never trust a single surface signal (Cloudflare, 18/11/2025):</strong> At 11:05 UTC, a ClickHouse database permissions change caused Bot Management's generated "feature file" query to return duplicate rows, nearly doubling the file size and exceeding a pre-allocated 200-feature limit in Cloudflare's core FL2 Rust proxy (an unhandled <code>unwrap()</code> triggered 5xx errors from 11:20 UTC; core traffic recovered around 14:30 UTC and full recovery at 17:06 UTC). Because the external status page also went down coincidentally, engineers initially suspected a massive DDoS attack before tracing the fault to the generated config file. <strong>Prevention:</strong> treat self-generated config files like untrusted user input, keep global feature kill switches, and always verify the underlying layers instead of trusting the first signal on a dashboard.</p>
</div>

<h3>Review map by question</h3>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">Q1</span><div class="lz-nbody"><div class="lz-ntitle">Tail amplification &amp; never averaging percentiles</div><div class="lz-nsub">Missed this? Revisit <a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-1-do-tre">Lesson 1.1</a> (Demos 1A &amp; 1B: <code>1 - 0.99^k</code> and why weighted/plain averages of <code>p99</code> fail).</div></div></div>
<div class="lz-node"><span class="lz-badge">Q2</span><div class="lz-nbody"><div class="lz-ntitle">Client vs server blind spot &amp; pre-handler queueing</div><div class="lz-nsub">Missed this? Revisit <a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-1-do-tre">Lesson 1.1</a> (Demo 2: flat <code>Srv p99</code> vs rising <code>Cli p99</code>, per-request <code>Q p99</code>, and <code>monitorEventLoopDelay</code>).</div></div></div>
<div class="lz-node"><span class="lz-badge">Q3</span><div class="lz-nbody"><div class="lz-ntitle">Little's Law with W_mean &amp; pool sizing</div><div class="lz-nsub">Missed this? Revisit <a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-2-thong-luong">Lesson 1.2</a> (Demos 1–3: <code>L = λ × W_mean</code> vs <code>p50</code> trap, <code>C_start</code> headroom, and shrinking <code>W</code> vs enlarging DB pools).</div></div></div>
<div class="lz-node"><span class="lz-badge">Q4</span><div class="lz-nbody"><div class="lz-ntitle">Knee of the curve, single-core saturation &amp; load shedding</div><div class="lz-nsub">Missed this? Revisit <a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-3-bao-hoa">Lesson 1.3</a> (Demo 1B fast <code>503</code> shedding vs timeouts, Demo 2 10-core host CPU illusion).</div></div></div>
<div class="lz-node"><span class="lz-badge">Q5</span><div class="lz-nbody"><div class="lz-ntitle">Fast-error median illusion &amp; RED-to-USE isolation</div><div class="lz-nsub">Missed this? Revisit <a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-4-use-red">Lesson 1.4</a> (Demo 1 <code>All_p50</code> vs <code>OK_p50</code> at 60.4% errors; Demo 2 Node vs PostgreSQL USE fingerprints).</div></div></div>
<div class="lz-node"><span class="lz-badge">Q6</span><div class="lz-nbody"><div class="lz-ntitle">Coordinated omission (ab closed vs open schedule)</div><div class="lz-nsub">Missed this? Revisit <a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-5-coordinated-omission">Lesson 1.5</a> (Demo 1: why <code>ab</code> hides 350 ms pauses, <code>completion - intended_send_time</code>, k6 open executors &amp; <code>wrk2</code>).</div></div></div>
<div class="lz-node"><span class="lz-badge">Q7</span><div class="lz-nbody"><div class="lz-ntitle">Saturated load generator &amp; over-warmed 1-key trap</div><div class="lz-nsub">Missed this? Revisit <a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-5-coordinated-omission">Lesson 1.5</a> (Demo 2 <code>GenCPU</code>/<code>Skip</code> vs server CPU; Demo 3 100% 1-key HIT vs realistic 80/20 mix).</div></div></div>
<div class="lz-node"><span class="lz-badge">Q8</span><div class="lz-nbody"><div class="lz-ntitle">Stacked bottlenecks, ELD floor &amp; Redis USE saturation</div><div class="lz-nsub">Missed this? Revisit <a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-6-lab">Lab 1</a> (Stage 3 Golden Rule FIX 1 → FIX 2 on LabFlow v1.1 and Part B Redis <code>noeviction</code> vs <code>allkeys-lru</code>).</div></div></div>
</div>

<div class="pitfall co-tieu-de">
<p><strong>Trap — Mixing up the rules for means vs percentiles.</strong> In Lesson 1.1 you learned that the mean hides tail latency, so use <code>p95</code>/<code>p99</code> for user experience and SLOs — and NEVER average percentiles. Yet in Lesson 1.2 Little's Law (<code>L = λ × W</code>) mathematically REQUIRES the arithmetic mean <code>W_mean</code>; plugging <code>p50</code> into Little's Law on a skewed workload under-sizes your pool by multiples. Right metric, right formula.</p>
</div>

<div class="pitfall co-tieu-de">
<p><strong>Trap — Confusing server-side queueing with a saturated load generator.</strong> In BOTH cases <code>Cli_p99</code> dwarfs <code>Srv_p99</code>. Always inspect server saturation (<code>SrvCPU</code>, <code>EL_Lag_p99</code>, pool queue) AND generator health (<code>GenCPU</code>, <code>Skip</code>, <code>NewSock</code>) side by side: high <code>EL_Lag_p99</code> with a calm generator means server queueing (Q2), whereas <code>GenCPU = 100%</code> and <code>Skip &gt; 0</code> with an idle server means your load tool invented the latency (Q7).</p>
</div>

<h3>Where to go next</h3>
<p>Score 7/8 or higher and you have mastered how to measure honestly — move on to Chapter 2 to choose the right test type and workload model for every engineering question: <a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-1-loai-test">2.1 — Smoke, load, stress, spike, soak and breakpoint tests</a>. If you score below 6/8, read every explanation carefully, revisit the exact lesson in the map above, and retake the quiz until the math and diagnostic instincts feel automatic.</p>

<a class="link-card" href="https://sre.google/sre-book/monitoring-distributed-systems/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book — Monitoring Distributed Systems</span><span class="lc-sub">Official reference on the Four Golden Signals (latency, traffic, errors, saturation) and why tail latency and error splits matter.</span></span>
</a>
<a class="link-card" href="https://www.brendangregg.com/usemethod.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Brendan Gregg — The USE Method</span><span class="lc-sub">Primary reference for diagnosing Utilization, Saturation, and Errors across every hardware and software resource tier.</span></span>
</a>
<a class="link-card" href="https://grafana.com/docs/k6/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Grafana k6 Official Documentation</span><span class="lc-sub">Official guide to open-model executors (constant-arrival-rate, ramping-arrival-rate) and thresholds that avoid coordinated omission.</span></span>
</a>
<a class="link-card" href="https://httpd.apache.org/docs/2.4/programs/ab.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Apache HTTP Server — ab (ApacheBench) Documentation</span><span class="lc-sub">Reference for ab flags (-c, -n, -t, -k) and why a closed-loop benchmark tool must be interpreted with care.</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/18-november-2025-outage/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Cloudflare Blog — 18 November 2025 Outage Postmortem</span><span class="lc-sub">Official incident report on the Bot Management feature-file outage, why initial DDoS suspicion was misleading, and the defensive fixes committed.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 1 · Bài 1.7 · Kiểm tra Chương 1</span>
<h2>Kiểm tra kỹ năng đo cho đúng trước khi thiết kế các bài load test thật</h2>
<p class="lead">Tám câu hỏi tình huống trong 12 phút phủ trọn mọi bài của Chương 1 — từ khuếch đại độ trễ đuôi, toán gộp phân vị, Định luật Little tới đường cong bão hoà, khoanh tầng bằng RED/USE, coordinated omission (bỏ sót có phối hợp) và kiểm định nút thắt xếp chồng. Hãy đọc thật kỹ từng con số: mục tiêu là bắt thóp mọi bảng số liệu nói dối trước khi chúng đánh lừa quyết định kỹ thuật của bạn.</p>

<div class="callout ok">
<p><strong>Mục tiêu: đạt từ 7/8 trở lên.</strong> Hai phản xạ phân biệt người làm hiệu năng thực thụ với việc đoán mò: (1) không bao giờ tin một chỉ số xanh đơn lẻ (<code>Srv p99</code>, <code>HostCPU</code>, <code>All_p50</code>, <code>ab p99</code> hay <code>CacheHIT 100%</code>) khi chưa đối chiếu hàng đợi phía client, độ trễ tách riêng theo mã lỗi, bão hoà USE từng tầng và sức khoẻ máy phát tải; và (2) tính công suất cùng SLO bằng toán học đúng — <code>1 - (1 - p)^k</code>, <code>L = λ × W_mean</code> và lịch phát tải mô hình mở.</p>
</div>

<h3>Tự kiểm trước khi làm</h3>
<ul>
<li>Tôi giải thích được hiệu ứng khuếch đại độ trễ đuôi (tail amplification) khi gọi song song <code>k</code> API (<code>1 - (1 - p)^k</code>), vì sao tuyệt đối không lấy trung bình hay cộng phân vị qua nhiều máy/khung giờ (phải gộp mẫu thô hoặc ô histogram trước, nối tiếp <a href="/courses/observability-monitoring/learn?lessonSlug=obs-4-2-trung-binh-noi-doi">Observability 4.2</a> và <a href="/courses/observability-monitoring/learn?lessonSlug=obs-4-3-histogram">4.3</a>), và vì sao đồng hồ trong handler bị mù với hàng đợi trước handler (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-1-do-tre">Bài 1.1</a>).</li>
<li>Tôi tách rạch ròi thông lượng (<code>λ</code>), độ đồng thời đang xử lý (<code>L</code>) và số người dùng đang mở phiên (<code>N</code> kèm thời gian nghỉ <code>Z</code>), biết Định luật Little (<code>L = λ × W</code>) bắt buộc dùng trung bình cộng <code>W_mean</code> theo thời gian giữ tài nguyên (không bao giờ dùng <code>p50</code>), và biết tính cỡ pool khởi điểm quanh mục tiêu dùng ~60–70% công suất (dư ~43–67% suất so với <code>L</code>, vd <code>C_start = ceil(L / 0,65)</code> ≈ +54%) đồng thời ưu tiên cắt <code>W</code> trước khi tăng bừa kết nối CSDL (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-2-thong-luong">Bài 1.2</a>, đi sâu hơn <a href="/courses/system-design/learn?lessonSlug=sysd-1-2-nut-that">System Design 1.2</a> và <a href="/courses/api-design/learn?lessonSlug=api-8-2-mot-may">API Design 8.2</a>).</li>
<li>Tôi giải thích được vì sao độ trễ vọt phi tuyến trước khi mức dùng chạm 100%, vì sao hàng đợi vẫn bùng nổ khi CPU toàn máy mới ở mức thấp (vd 1 nhân Node.js bão hoà = ~10% trên máy 10 nhân), cách tìm điểm gãy (knee) bằng bài đo tăng bậc mô hình mở, và vì sao bỏ tải có kiểm soát (load shedding, trả <code>503</code> nhanh với hàng đợi có trần) cứu hệ thống tốt hơn hàng đợi vô hạn (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-3-bao-hoa">Bài 1.3</a>).</li>
<li>Tôi nối được triệu chứng RED (Rate — Lưu lượng, Errors — Lỗi, Duration — Độ trễ, luôn tách riêng <code>2xx</code> và <code>5xx</code> để tránh ảo giác lỗi trả nhanh kéo tụt trung vị) xuống tầng USE (Utilization — Mức dùng, Saturation — Bão hoà, Errors — Lỗi) dọc Node.js, pool CSDL, PostgreSQL và Redis trên Bảng số liệu một trang (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-4-use-red">Bài 1.4</a>, đi sâu hơn <a href="/courses/linux-bash/learn?lessonSlug=lnx-14-2-hieu-nang">Linux &amp; Bash 14.2</a>).</li>
<li>Tôi giải thích được coordinated omission (bỏ sót có phối hợp) của Gil Tene (vì sao công cụ tải đóng chờ phản hồi như <code>ab</code> giấu cú đơ định kỳ so với mô hình mở đo <code>hoàn tất - thời điểm dự định gửi</code>), nhận ra máy phát tải tự nghẽn (<code>GenCPU</code>, <code>Skip</code>, <code>NewSock</code>), tránh cả khởi động nguội lẫn bẫy quá ấm 1 khoá, và kiểm soát nhiễu laptop cùng cỡ mẫu nhỏ (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-5-coordinated-omission">Bài 1.5</a>, bổ trợ <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-15-8-benchmark">Hệ điều hành cho lập trình viên 15.6</a>).</li>
<li>Tôi kiểm định được trọn vẹn một bài benchmark nói dối trên LabFlow v1.1, bóc tách nút thắt xếp chồng từng thay đổi một theo Luật vàng, trừ đúng mức sàn độ phân giải của <code>monitorEventLoopDelay</code>, và phân biệt lỗi OOM cứng khi Redis chạy <code>noeviction</code> với áp lực đẩy khoá (eviction) khi chạy <code>allkeys-lru</code> cần đánh giá qua hit ratio và <code>OK_p99</code> (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-6-lab">Lab 1</a>).</li>
</ul>

<h3>Bảng ký hiệu dùng trong bài</h3>
<table>
<thead><tr><th>Ký hiệu</th><th>Ý nghĩa trong số liệu Chương 1 và câu hỏi kiểm tra</th></tr></thead>
<tbody>
<tr><td><code>Srv</code></td><td>Độ trễ đo bên trong handler của server (vd <code>Srv p99</code>, <code>Srv_p99</code>) — bị mù với hàng đợi trước handler.</td></tr>
<tr><td><code>Cli</code></td><td>Độ trễ trọn vòng đo từ phía máy phát tải client (vd <code>Cli p99</code>, <code>Cli_p99</code>).</td></tr>
<tr><td><code>Q</code></td><td>Thời gian chờ xếp hàng trước handler tính trên từng request (<code>clientMs - serverHandlerMs</code>), vd <code>Q p99</code>.</td></tr>
<tr><td><code>EL</code> / <code>ELD</code></td><td>Độ trễ vòng lặp sự kiện Node.js từ <code>monitorEventLoopDelay()</code> (vd <code>EL p99</code>, <code>EL_Lag_p99</code>, <code>ELD_p99</code>); luôn gồm mức sàn chu kỳ lấy mẫu <code>resolution</code>.</td></tr>
<tr><td><code>GenCPU</code></td><td>Mức dùng CPU của chính tiến trình máy phát tải (nếu chạm trần, bản thân công cụ đo đã thành nút thắt).</td></tr>
<tr><td><code>Skip</code></td><td>Số lượt gửi theo lịch bị máy phát tải bỏ vì không chạy kịp (tương đương <code>dropped_iterations</code> trong k6).</td></tr>
<tr><td><code>NewSock</code></td><td>Số socket TCP mới mở trong lúc đo (tăng vọt nếu hỏng HTTP keep-alive).</td></tr>
<tr><td><code>MaxQ</code> / <code>AvgWait</code></td><td>Độ dài hàng đợi tối đa và thời gian chờ trung bình của các request đang chờ mượn kết nối từ DB pool.</td></tr>
</tbody>
</table>

<div class="callout ok">
<p><strong>Phỏng vấn viên sẽ hỏi — và ở công ty thật làm thế nào:</strong></p>
<ul>
<li><em>"Có lấy trung bình <code>p99</code> của 3 pod backend để ra <code>p99</code> toàn hệ thống được không?"</em> — Không. Phân vị là thống kê theo thứ tự; lấy trung bình (thường hay có trọng số) sẽ che giấu pod đang hỏng. Phải gộp mẫu thô hoặc cộng ô histogram (<code>sum by (le)</code>) trước rồi mới tính <code>histogram_quantile()</code>.</li>
<li><em>"Hệ thống cần chịu 1.000 user — nên đặt DB connection pool bao nhiêu?"</em> — "1.000 user" là yêu cầu mơ hồ nếu thiếu thời gian nghỉ <code>Z</code> và tải đỉnh <code>λ</code> (RPS). Đổi sang RPS đỉnh, nhân với <strong><code>W_mean</code></strong> (thời gian giữ kết nối trung bình, không dùng <code>p50</code>) theo <code>L = λ × W_mean</code>, đặt mục tiêu dùng ~60–70% công suất (dư ~43–67% suất so với <code>L</code>; vd <code>C_start = ceil(L / 0,65)</code> ≈ +54%), kiểm <code>replicas × pool &lt; max_connections</code>, và ưu tiên cắt <code>W</code> trước khi tăng pool.</li>
<li><em>"Tại sao <code>p99</code> tăng vọt dù CPU toàn máy mới 10%?"</em> — Một tài nguyên hẹp hơn đã bão hoà: vòng lặp sự kiện đơn luồng của Node.js ăn kịch 1 trong 10 nhân, connection pool quá hẹp, khoá dòng CSDL, hoặc container bị bóp CPU (<code>nr_throttled</code>). Phải đọc chỉ số bão hoà USE của từng tầng thay vì CPU trung bình toàn máy.</li>
<li><em>"Vì sao <code>ab</code> báo <code>p99 = 5 ms</code> mà người dùng thật kêu đơ 350 ms?"</em> — Do coordinated omission (bỏ sót có phối hợp): công cụ mô hình đóng dừng gửi cùng lúc với server bị đơ, bỏ sót hàng trăm lượt truy cập lẽ ra phải xếp hàng. Phải đo bằng lịch phát tải mở (<code>k6 constant-arrival-rate</code>) hoặc công cụ hiệu chỉnh HdrHistogram theo khoảng kỳ vọng (<code>wrk2</code>).</li>
</ul>
<p><strong>Ở công ty thật làm thế nào:</strong> Đội kỹ thuật gắn Bảng số liệu một trang (RED tách theo nhóm mã trạng thái + USE từng tầng + ô tự kiểm máy phát tải) với SLO chốt trước và mục tiêu dùng ~60–70% công suất (dư ~43–67% suất so với tải đỉnh <code>L</code>, ≈ +54% ở 65%), chạy bài đo tăng bậc mô hình mở có làm nóng và trộn khoá thực tế trên máy phát tải sạch tách riêng, và yêu cầu báo cáo trước–sau cho từng thay đổi đơn lẻ trước khi ký duyệt công suất.</p>
</div>

<h3>Ôn nhanh mạch Chương 1</h3>
<p>Hãy hình dung việc đo một quán cà phê giờ cao điểm: nếu chỉ bấm giờ lúc nhân viên pha ly nước sau khi khách đã tới quầy (<code>Srv</code>) mà bỏ qua hàng dài 20 người đứng ngoài cửa (<code>Cli</code>, <code>Q</code>), hoặc thử trạm thu phí bằng cách đợi xe trước qua hẳn mới cho xe sau tiến tới (công cụ mô hình đóng như <code>ab</code>), báo cáo sẽ luôn xanh đẹp trong khi khách thật chờ mệt nhoài.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1. Bài 1.1</span><span class="lz-t">Đo độ trễ đúng</span><span class="lz-d">Đọc p95/p99, tính khuếch đại đuôi trên k lệnh gọi, cấm lấy trung bình phân vị và đối chiếu đồng hồ client vs server.</span></div>
<div class="lz-step"><span class="lz-k">2. Bài 1.2</span><span class="lz-t">Định luật Little</span><span class="lz-d">Quy đổi số user mơ hồ sang λ đỉnh và L = λ × W_mean; tính cỡ pool có khoảng trống và ưu tiên rút W trước khi tăng pool.</span></div>
<div class="lz-step"><span class="lz-k">3. Bài 1.3</span><span class="lz-t">Bão hoà &amp; đầu gối</span><span class="lz-d">Tìm điểm gãy bằng tải mở tăng bậc, bắt hàng đợi 1 nhân/pool dưới mức 100% CPU máy, giữ headroom và bỏ tải 503 nhanh.</span></div>
<div class="lz-step"><span class="lz-k">4. Bài 1.4</span><span class="lz-t">RED + USE</span><span class="lz-d">Tách độ trễ 2xx vs 5xx để lỗi trả nhanh không che sự cố, rồi lần từ triệu chứng RED xuống đúng tài nguyên bão hoà ở tầng USE.</span></div>
<div class="lz-step"><span class="lz-k">5. Bài 1.5–1.6</span><span class="lz-t">Chặn benchmark lừa</span><span class="lz-d">Khắc phục coordinated omission, máy phát tự nghẽn và bẫy 1 khoá, rồi gỡ nút thắt xếp chồng từng bước một trên LabFlow.</span></div>
</div>

<div class="callout warn">
<p><strong>Sự cố thật — vì sao đừng tin một tín hiệu bề mặt đơn lẻ (Cloudflare, 18/11/2025):</strong> Lúc 11:05 UTC, một thay đổi quyền truy cập CSDL ClickHouse khiến truy vấn sinh tệp "feature file" của Bot Management trả ra dòng trùng, làm tệp phình gần gấp đôi và vượt giới hạn cấp phát trước 200 feature trong proxy lõi FL2 (viết bằng Rust, gặp lỗi <code>unwrap()</code> không xử lý, gây lỗi 5xx từ 11:20 UTC; lưu lượng lõi gần bình thường lúc 14:30 và hồi phục hoàn toàn lúc 17:06 UTC). Vì trang trạng thái cũng hỏng trùng hợp cùng lúc, ban đầu đội xử lý nghi bị DDoS cỡ lớn trước khi lần ra gốc là tệp cấu hình nội bộ. <strong>Cách phòng:</strong> kiểm tệp cấu hình tự sinh chặt như dữ liệu người dùng nhập, thêm công tắc tắt toàn cục cho tính năng, và luôn đối chiếu các tầng bên dưới thay vì vội tin tín hiệu đầu tiên trên bảng theo dõi.</p>
</div>

<h3>Bản đồ ôn lại theo từng câu hỏi</h3>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">Câu 1</span><div class="lz-nbody"><div class="lz-ntitle">Khuếch đại độ trễ đuôi và cấm lấy trung bình phân vị</div><div class="lz-nsub">Sai câu này? Xem lại <a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-1-do-tre">Bài 1.1</a> (Demo 1A &amp; 1B: công thức <code>1 - 0,99^k</code> và vì sao trung bình thường/có trọng số các <code>p99</code> đều sai).</div></div></div>
<div class="lz-node"><span class="lz-badge">Câu 2</span><div class="lz-nbody"><div class="lz-ntitle">Vùng mù đồng hồ server và hàng đợi trước handler</div><div class="lz-nsub">Sai câu này? Xem lại <a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-1-do-tre">Bài 1.1</a> (Demo 2: <code>Srv p99</code> đứng yên trong khi <code>Cli p99</code> tăng vọt, <code>Q p99</code> theo từng request và <code>monitorEventLoopDelay</code>).</div></div></div>
<div class="lz-node"><span class="lz-badge">Câu 3</span><div class="lz-nbody"><div class="lz-ntitle">Định luật Little với W_mean và tính cỡ connection pool</div><div class="lz-nsub">Sai câu này? Xem lại <a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-2-thong-luong">Bài 1.2</a> (Demo 1–3: bẫy thay <code>p50</code> vào <code>L = λ × W_mean</code>, công thức <code>C_start</code> có khoảng trống và rút <code>W</code> so với tăng pool).</div></div></div>
<div class="lz-node"><span class="lz-badge">Câu 4</span><div class="lz-nbody"><div class="lz-ntitle">Điểm gãy đường cong, bão hoà 1 nhân và bỏ tải 503</div><div class="lz-nsub">Sai câu này? Xem lại <a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-3-bao-hoa">Bài 1.3</a> (Demo 1B bỏ tải <code>503</code> nhanh vs chuỗi timeout, Demo 2 ảo giác CPU toàn máy 10 nhân).</div></div></div>
<div class="lz-node"><span class="lz-badge">Câu 5</span><div class="lz-nbody"><div class="lz-ntitle">Ảo giác lỗi trả nhanh kéo tụt trung vị và khoanh tầng RED → USE</div><div class="lz-nsub">Sai câu này? Xem lại <a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-4-use-red">Bài 1.4</a> (Demo 1 <code>All_p50</code> vs <code>OK_p50</code> khi lỗi 60,4%; Demo 2 dấu vân tay USE của Node.js vs PostgreSQL).</div></div></div>
<div class="lz-node"><span class="lz-badge">Câu 6</span><div class="lz-nbody"><div class="lz-ntitle">Coordinated omission (ab tải đóng vs lịch phát tải mở)</div><div class="lz-nsub">Sai câu này? Xem lại <a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-5-coordinated-omission">Bài 1.5</a> (Demo 1: vì sao <code>ab</code> giấu cú đơ 350 ms, công thức <code>hoàn tất - thời điểm dự định gửi</code>, executor mở k6 và <code>wrk2</code>).</div></div></div>
<div class="lz-node"><span class="lz-badge">Câu 7</span><div class="lz-nbody"><div class="lz-ntitle">Máy phát tải tự bão hoà và bẫy quá ấm 1 khoá</div><div class="lz-nsub">Sai câu này? Xem lại <a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-5-coordinated-omission">Bài 1.5</a> (Demo 2 <code>GenCPU</code>/<code>Skip</code> vs CPU server; Demo 3 ảo giác 100% HIT trên 1 khoá so với phân bố khoá 80/20).</div></div></div>
<div class="lz-node"><span class="lz-badge">Câu 8</span><div class="lz-nbody"><div class="lz-ntitle">Nút thắt xếp chồng, mức sàn ELD và bão hoà eviction Redis</div><div class="lz-nsub">Sai câu này? Xem lại <a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-6-lab">Lab 1</a> (Giai đoạn 3 Luật vàng FIX 1 → FIX 2 trên LabFlow v1.1 và Phần B Redis <code>noeviction</code> vs <code>allkeys-lru</code>).</div></div></div>
</div>

<div class="pitfall co-tieu-de">
<p><strong>Bẫy — Nhầm lẫn quy tắc dùng trung bình và phân vị giữa hai bài toán khác nhau.</strong> Ở Bài 1.1 bạn học rằng số trung bình che giấu độ trễ đuôi nên phải dùng <code>p95</code>/<code>p99</code> cho trải nghiệm người dùng và SLO — đồng thời CẤM lấy trung bình các phân vị. Nhưng sang Bài 1.2, Định luật Little (<code>L = λ × W</code>) về mặt toán học BẮT BUỘC dùng trung bình cộng <code>W_mean</code>; thay <code>p50</code> vào công thức Little trên lưu lượng lệch đuôi sẽ tính hụt cỡ pool đi nhiều lần. Đúng chỉ số cho đúng công thức.</p>
</div>

<div class="pitfall co-tieu-de">
<p><strong>Bẫy — Nhầm hàng đợi phía server với máy phát tải tự bão hoà.</strong> Ở CẢ HAI tình huống, <code>Cli_p99</code> đều bỏ xa <code>Srv_p99</code>. Vì vậy luôn đọc song song bão hoà phía server (<code>SrvCPU</code>, <code>EL_Lag_p99</code>, hàng đợi pool) VÀ sức khoẻ máy phát tải (<code>GenCPU</code>, <code>Skip</code>, <code>NewSock</code>): <code>EL_Lag_p99</code> cao khi máy phát tải nhàn là server đang xếp hàng (Câu 2), còn <code>GenCPU = 100%</code> và <code>Skip &gt; 0</code> khi server đang nhàn nghĩa là chính công cụ đo tự bịa ra độ trễ (Câu 7).</p>
</div>

<h3>Bước tiếp theo sau bài kiểm tra</h3>
<p>Đạt từ 7/8 trở lên là bạn đã nắm vững cách đo trung thực của Chương 1 — hãy sang Chương 2 để chọn đúng loại bài test và mô hình tải cho từng câu hỏi kỹ thuật: <a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-1-loai-test">2.1 — Smoke, load, stress, spike, soak và breakpoint test</a>. Nếu dưới 6/8, hãy đọc kỹ giải thích ở từng câu sai, mở đúng bài trong bản đồ phía trên để ôn lại rồi làm lại bài kiểm tra cho tới khi các phép tính và phản xạ chẩn đoán trở thành tự nhiên.</p>

<a class="link-card" href="https://sre.google/sre-book/monitoring-distributed-systems/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book — Monitoring Distributed Systems</span><span class="lc-sub">Tài liệu gốc về Bốn tín hiệu vàng (độ trễ, lưu lượng, lỗi, bão hoà) và lý do phải theo dõi độ trễ đuôi tách riêng theo mã lỗi.</span></span>
</a>
<a class="link-card" href="https://www.brendangregg.com/usemethod.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Brendan Gregg — Phương pháp USE (The USE Method)</span><span class="lc-sub">Tài liệu gốc hướng dẫn kiểm tra Utilization, Saturation và Errors dọc mọi tầng tài nguyên phần cứng lẫn phần mềm.</span></span>
</a>
<a class="link-card" href="https://grafana.com/docs/k6/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Grafana k6</span><span class="lc-sub">Tham khảo chuẩn về các executor mô hình mở (constant-arrival-rate, ramping-arrival-rate) và ngưỡng threshold tránh coordinated omission.</span></span>
</a>
<a class="link-card" href="https://httpd.apache.org/docs/2.4/programs/ab.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu Apache HTTP Server — ab (ApacheBench)</span><span class="lc-sub">Mô tả các cờ lệnh ab (-c, -n, -t, -k) và lý do phải cẩn trọng khi đọc phân vị từ công cụ đo mô hình đóng.</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/18-november-2025-outage/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Blog Cloudflare — Báo cáo sự cố ngày 18/11/2025</span><span class="lc-sub">Báo cáo gốc về sự cố tệp cấu hình Bot Management, lý do nghi nhầm sang DDoS ban đầu và các cam kết phòng ngừa.</span></span>
</a>
</div>
`,
      quiz: {
        "timeLimitSeconds": 720,
        "questions": [
          {
            "question": "A LabFlow dashboard page triggers 10 independent backend API calls in parallel; each endpoint has p99 = 400 ms (1% slow tail). On the backend, traffic is split across 3 instances behind nginx: Instance A serves 8,000 requests (all < 30 ms, p99 = 20 ms), Instance B serves 1,500 requests (all < 40 ms, p99 = 35 ms), and degraded Instance C serves 500 requests (all 500 take 900–1,200 ms, p99 = 1,180 ms). A teammate computes the weighted average of the three p99s (~80 ms) and claims \"only 1% of page loads are slow.\" What is wrong with BOTH claims?|||Trang tổng quan LabFlow gọi song song 10 API độc lập; mỗi API có p99 = 400 ms (1% đuôi chậm). Phía backend, lưu lượng chia cho 3 instance sau nginx: Máy A xử lý 8.000 request (tất cả < 30 ms, p99 = 20 ms), Máy B xử lý 1.500 request (tất cả < 40 ms, p99 = 35 ms), và Máy C đang gặp sự cố xử lý 500 request (cả 500 đều mất 900–1.200 ms, p99 = 1.180 ms). Một đồng đội lấy trung bình có trọng số ba giá trị p99 (~80 ms) rồi kết luận \"chỉ 1% lượt mở trang bị chậm\". CẢ HAI kết luận sai ở đâu?",
            "options": [
              "They should take an unweighted arithmetic mean of the three p99s (~412 ms) instead of a weighted average, and a 10-call page still has exactly a 1% chance of hitting a slow call.|||Họ nên lấy trung bình cộng không trọng số của ba giá trị p99 (~412 ms) thay vì trung bình có trọng số, còn trang gọi 10 API vẫn chỉ có đúng 1% khả năng gặp một lệnh gọi chậm.",
              "Weighted averaging works for percentiles once traffic exceeds 10,000 requests, so ~80 ms is valid; the only mistake is forgetting to add the ten API p99s together (10 x 400 = 4,000 ms).|||Trung bình có trọng số vẫn đúng với phân vị khi lưu lượng vượt 10.000 request nên ~80 ms là hợp lệ; lỗi duy nhất là quên cộng mười giá trị p99 lại với nhau (10 x 400 = 4.000 ms).",
              "You cannot average percentiles (merging all 10,000 requests puts true p99 >= 900 ms inside C's 500 slow requests), and 10 parallel calls amplify a 1% tail to ~9.6% of page loads (1 - 0.99^10).|||Không được lấy trung bình phân vị (gộp cả 10.000 mẫu sẽ đặt p99 thật >= 900 ms trong 500 request chậm của Máy C), và gọi song song 10 API khuếch đại đuôi 1% lên ~9,6% lượt mở trang (1 - 0,99^10).",
              "Because Instance C handles only 5% of total traffic, its 500 slow requests are statistical outliers that should be trimmed before computing fleet p99, leaving both claims largely accurate.|||Vì Máy C chỉ nhận 5% tổng lưu lượng, 500 request chậm của nó chỉ là ngoại lai thống kê cần cắt bỏ trước khi tính p99 toàn cụm, nên cả hai kết luận về cơ bản đều chấp nhận được."
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "C is right (Lesson 1.1): percentiles are non-linear order statistics and can never be averaged (plain or weighted) or blindly summed across instances, time windows, or hops — out of 10,000 total requests, the slowest 500 (top 5%) all come from Instance C (900–1,200 ms), so the 9,900th request (true merged p99) MUST be >= 900 ms, more than 11x higher than the fake weighted average of 80.25 ms. You must merge raw samples or histogram buckets (sum by (le) before histogram_quantile) first — and define user-facing SLOs on tail percentiles (p95/p99) rather than p50 or mean, which hide degraded tail users. Second, tail amplification across k = 10 independent parallel calls raises the chance of hitting at least one 1% slow call to 1 - (1 - 0.01)^10 = 9.56% (~9.6%), nearly 10x worse than 1%. A and B are classic math traps: neither unweighted averaging nor summing p99(A) + p99(B) produces the true combined p99.|||C đúng (Bài 1.1): phân vị là thống kê theo thứ tự phi tuyến nên tuyệt đối không được lấy trung bình (thường hay có trọng số) hoặc cộng cơ học qua các máy, cửa sổ thời gian hay bước xử lý — trong tổng 10.000 request, 500 request chậm nhất (5% đầu) đều nằm ở Máy C (900–1.200 ms), nên request thứ 9.900 (p99 thật khi gộp) BẮT BUỘC >= 900 ms, cao hơn 11 lần so với số trung bình có trọng số giả 80,25 ms. Muốn đúng phải gộp mẫu thô hoặc gộp ô histogram (sum by (le) trước khi gọi histogram_quantile) — đồng thời đặt SLO phía người dùng theo phân vị đuôi (p95/p99) chứ không theo p50 hay mean vốn che khuất nhóm người dùng chậm. Thứ hai, hiệu ứng khuếch đại độ trễ đuôi (tail amplification) trên k = 10 lệnh gọi song song độc lập đẩy xác suất gặp ít nhất một lệnh gọi chậm 1% lên 1 - (1 - 0,01)^10 = 9,56% (~9,6%), cao gần gấp 10 lần con số 1%. A và B là hai bẫy toán học kinh điển: cả trung bình cộng không trọng số lẫn phép cộng p99(A) + p99(B) đều không cho ra p99 thật."
          },
          {
            "question": "During a stepped load test on a single-process LabFlow Node.js API (keep-alive enabled, concurrency c = 48), the server's handler timer reports Srv p50 = 0.4 ms and Srv p99 = 18.0 ms (identical to c = 1), while the client load generator records Cli p50 = 55.5 ms, Cli p99 = 128.2 ms, per-request queue gap Q p99 = p99(clientMs - X-Server-Handler-Ms) = 127.7 ms, monitorEventLoopDelay() EL p99 = 73.3 ms, and 0 errors. Why do the two clocks disagree by more than 7x?|||Trong bài đo tăng bậc tải trên API Node.js đơn tiến trình của LabFlow (đã bật keep-alive, độ đồng thời c = 48), đồng hồ bên trong handler của server báo Srv p50 = 0,4 ms và Srv p99 = 18,0 ms (y hệt lúc c = 1), còn máy phát tải phía client ghi nhận Cli p50 = 55,5 ms, Cli p99 = 128,2 ms, độ trễ chờ theo từng request Q p99 = p99(clientMs - X-Server-Handler-Ms) = 127,7 ms, monitorEventLoopDelay() EL p99 = 73,3 ms và 0 lỗi. Vì sao hai đồng hồ lệch nhau hơn 7 lần?",
            "options": [
              "The handler timer only starts after the request leaves the OS queue and Node.js event loop, so it is blind to queueing time; Q p99 (127.7 ms) and EL p99 (73.3 ms) prove severe pre-handler queueing.|||Đồng hồ handler chỉ bắt đầu chạy sau khi request thoát hàng đợi OS và vòng lặp sự kiện Node.js nên bị mù với thời gian xếp hàng; Q p99 (127,7 ms) và EL p99 (73,3 ms) chứng minh nghẽn xếp hàng trước handler.",
              "Because Srv p99 stayed flat at 18.0 ms with 0 errors, the Node.js server is completely healthy and the extra ~110 ms must be caused by TLS/TCP handshake overhead on every single request.|||Vì Srv p99 đứng yên ở 18,0 ms và có 0 lỗi, server Node.js hoàn toàn khoẻ mạnh và phần chênh ~110 ms chắc chắn đến từ chi phí bắt tay TCP/TLS trên từng request.",
              "The difference is purely clock skew between the client machine and the server machine, which you can fix by syncing NTP and subtracting Cli p99 - Srv p99 to get the exact queue p99.|||Chênh lệch này thuần tuý là lệch giờ hệ thống giữa máy client và máy server, chỉ cần đồng bộ NTP rồi lấy Cli p99 trừ Srv p99 là ra chính xác phân vị p99 của hàng đợi.",
              "Client timers are unreliable under concurrency because HTTP keep-alive batches responses together, so production SLOs should always be defined and verified exclusively from inside the handler.|||Đồng hồ phía client không đáng tin dưới tải đồng thời vì HTTP keep-alive gom các phản hồi lại, nên SLO production luôn phải định nghĩa và kiểm chứng duy nhất từ bên trong handler."
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "A is right (Lesson 1.1 Demo 2): an in-handler timer only measures execution AFTER the kernel accepts the socket and the single-threaded Node.js event loop finally dispatches your callback — it never sees time spent waiting in the socket backlog or event-loop queue behind a slow synchronous branch. Computing Q p99 per request (clientMs - serverHandlerMs) together with monitorEventLoopDelay() (EL p99 = 73.3 ms) confirms pre-handler queueing inside Node.js. B is the most tempting trap: keep-alive is already enabled (so there is no per-request TCP/TLS handshake), and EL p99 = 73.3 ms directly points to event-loop queueing, not network latency. (Note also in C: subtracting two percentiles Cli p99 - Srv p99 is only a rough indicator, never the exact p99 of the queue; you must subtract per request first.)|||A đúng (Bài 1.1 Demo 2): đồng hồ đặt trong handler chỉ đo thời gian chạy SAU KHI nhân hệ điều hành nhận kết nối và vòng lặp sự kiện đơn luồng của Node.js gọi tới hàm xử lý — nó mù hoàn toàn với thời gian request xếp hàng ở socket backlog hay hàng đợi event loop phía sau một nhánh đồng bộ chậm. Tính Q p99 trên từng request (clientMs - serverHandlerMs) đối chiếu cùng monitorEventLoopDelay() (EL p99 = 73,3 ms) xác nhận rõ nghẽn hàng đợi trước handler ngay trong Node.js. B là bẫy dễ dính nhất: keep-alive đã bật sẵn (không bắt tay TCP/TLS lại từng request), và EL p99 = 73,3 ms chỉ thẳng vào hàng đợi event loop chứ không phải đường mạng. (Lưu ý thêm ở C: lấy Cli p99 - Srv p99 chỉ là chỉ báo thô, không phải p99 chính xác của hàng đợi — phải trừ trên từng request trước rồi mới tính p99.)"
          },
          {
            "question": "Product initially asks LabFlow to \"handle 1,000 concurrent users.\" After clarifying user think time, you pin the steady peak traffic to lambda = 200 RPS on an endpoint with a skewed latency profile (assuming for simplicity that slot hold time equals request time): 85% take 15 ms (cache hit) and 15% take 215 ms (cold DB query), giving W_p50 = 15 ms and W_mean = 45 ms (0.85 x 15 + 0.15 x 215). Using Little's Law (L = lambda x W) and a ~60–70% target utilization rule (C_start = ceil(L_min / 0.65), ~54% extra slots above L_min), what is the right starting slot count and key pitfall to avoid?|||Đội sản phẩm ban đầu yêu cầu LabFlow \"chịu được 1.000 người dùng đồng thời\". Sau khi làm rõ thời gian nghỉ (think time), bạn chốt tải đỉnh ổn định là lambda = 200 RPS trên một endpoint có phân phối độ trễ lệch (coi đơn giản thời gian giữ suất/kết nối bằng thời gian xử lý này): 85% mất 15 ms (trúng cache) và 15% mất 215 ms (truy vấn CSDL lạnh), nên W_p50 = 15 ms và W_mean = 45 ms (0,85 x 15 + 0,15 x 215). Áp dụng Định luật Little (L = lambda x W) và quy tắc mục tiêu dùng ~60–70% công suất (C_start = ceil(L_min / 0,65), tức dư ~54% suất so với L_min), cỡ pool/suất khởi điểm nào đúng và bẫy nào phải tránh?",
            "options": [
              "Use W_p50 (15 ms) because 85% of requests are fast: L_min = 200 x 0.015 = 3 busy slots and C_start = ceil(3 / 0.65) = 5 slots; W_mean is distorted by the 15% tail so it must not enter Little's Law.|||Dùng W_p50 (15 ms) vì 85% request đều nhanh: L_min = 200 x 0,015 = 3 suất bận và C_start = ceil(3 / 0,65) = 5 suất; W_mean bị 15% đuôi kéo lệch nên không được đưa vào Định luật Little.",
              "Use W_p99 (215 ms) to be conservative: L_min = 200 x 0.215 = 43 slots and C_start = ceil(43 / 0.65) = 67 database connections, because larger connection pools always scale PostgreSQL TPS linearly.|||Dùng W_p99 (215 ms) cho an toàn tối đa: L_min = 200 x 0,215 = 43 suất và C_start = ceil(43 / 0,65) = 67 kết nối CSDL, vì connection pool càng lớn thì TPS của PostgreSQL càng tăng tuyến tính.",
              "Because \"1,000 concurrent users\" always equals 1,000 RPS regardless of think time, you must size for L_min = 1,000 x 0.045 = 45 slots and configure at least 70 database connections per Node.js instance.|||Vì \"1.000 người dùng đồng thời\" luôn tương đương 1.000 RPS bất kể thời gian nghỉ, bạn phải tính theo L_min = 1.000 x 0,045 = 45 suất và đặt ít nhất 70 kết nối CSDL cho mỗi instance Node.js.",
              "Use W_mean (45 ms): L_min = 200 x 0.045 = 9 busy slots and C_start = ceil(9 / 0.65) = 14 slots; never plug p50 into Little's Law, and remember shrinking W usually beats blindly raising DB pool size.|||Dùng W_mean (45 ms): L_min = 200 x 0,045 = 9 suất bận và C_start = ceil(9 / 0,65) = 14 suất; tuyệt đối không thay p50 vào Định luật Little, và luôn nhớ rút ngắn W thường hiệu quả hơn tăng mù cỡ pool CSDL."
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "D is right (Lesson 1.2): Little's Law (L = lambda x W) mathematically requires the arithmetic mean W_mean (here 0.85 x 15 + 0.15 x 215 = 45 ms = 0.045 s), giving L_min = 200 x 0.045 = 9 average busy slots and C_start = ceil(9 / 0.65) = 14 slots to stay near ~60–70% target utilization (~43–67% extra slots above L_min; ≈ +54% at 65%). Note that W here is the hold time of the slot/connection being sized, not full end-to-end HTTP latency; this example sets them equal for simplicity. And as Demo 2 and Demo 3 (pgbench on PostgreSQL 14) proved, shortening W raises capacity far more cleanly than over-sizing DB connections (which creates lock/CPU contention and violates replicas x pool < max_connections). A is the most tempting trap: Lesson 1.1 taught that mean hides tail latency, so learners often substitute p50 into Little's Law — but doing that here under-sizes the pool by 3x (3 vs 9 busy slots), causing immediate queueing at 200 RPS!|||D đúng (Bài 1.2): Định luật Little (L = lambda x W) bắt buộc dùng giá trị trung bình cộng W_mean (ở đây 0,85 x 15 + 0,15 x 215 = 45 ms = 0,045 giây), cho ra trung bình L_min = 200 x 0,045 = 9 suất bận và C_start = ceil(9 / 0,65) = 14 suất để giữ mức dùng quanh mục tiêu ~60–70% công suất (tức dư ~43–67% suất so với L_min; ≈ +54% ở 65%). Lưu ý: W ở đây là thời gian giữ slot/kết nối (hold time) của tài nguyên đang cỡ, không phải latency end-to-end; ở ví dụ này coi hai thứ bằng nhau để đơn giản. Như Demo 2 và Demo 3 (pgbench trên PostgreSQL 14) đã chứng minh, rút ngắn W tăng công suất sạch hơn nhiều so với tăng bừa cỡ kết nối CSDL (dễ gây tranh chấp CPU/khoá và vượt replicas x pool < max_connections). A là bẫy hấp dẫn nhất: vì Bài 1.1 dặn số trung bình che đuôi nên nhiều người tự động thay p50 vào Định luật Little — làm vậy ở đây tính hụt tới 3 lần (3 thay vì 9 suất bận), khiến hệ thống xếp hàng ngay ở 200 RPS!"
          },
          {
            "question": "A single-process Node.js API runs on a 10-core server. During an open-model stepped ramp, you observe: at 232 RPS -> 1CoreCPU = 76.4%, HostCPU = 7.6%, EL_Lag_p99 = 12.9 ms, HTTP_p99 = 23.9 ms; at 282 RPS -> 1CoreCPU = 88.7%, HostCPU = 8.9%, EL_Lag_p99 = 34.7 ms, HTTP_p99 = 161.8 ms; at 348 RPS -> 1CoreCPU = 98.1%, HostCPU = 9.8%, EL_Lag_p99 = 112.9 ms, HTTP_p99 = 993.1 ms, Err = 0%. A teammate inspects the host chart (HostCPU = 9.8%, Err = 0%) and says: \"We still have 90% CPU headroom — keep the request queue unbounded so zero requests are rejected above 350 RPS.\" Why are BOTH parts of that claim wrong?|||Một API Node.js đơn tiến trình chạy trên máy chủ 10 nhân CPU. Khi chạy bài đo tăng bậc mô hình mở, bạn ghi nhận: ở 232 RPS -> 1CoreCPU = 76,4%, HostCPU = 7,6%, EL_Lag_p99 = 12,9 ms, HTTP_p99 = 23,9 ms; ở 282 RPS -> 1CoreCPU = 88,7%, HostCPU = 8,9%, EL_Lag_p99 = 34,7 ms, HTTP_p99 = 161,8 ms; ở 348 RPS -> 1CoreCPU = 98,1%, HostCPU = 9,8%, EL_Lag_p99 = 112,9 ms, HTTP_p99 = 993,1 ms, Err = 0%. Một đồng đội nhìn biểu đồ máy chủ (HostCPU = 9,8%, Err = 0%) rồi nói: \"Còn dư tới 90% CPU — cứ để hàng đợi không giới hạn để trên 350 RPS không request nào bị từ chối.\" Vì sao CẢ HAI ý trong câu nói đó đều sai?",
            "options": [
              "Latency only spikes once whole-host CPU crosses 95%, so 993.1 ms at 9.8% HostCPU must be caused by an external DNS lookup rather than CPU saturation, and unbounded queues prevent timeouts.|||Độ trễ chỉ tăng vọt khi CPU toàn máy vượt 95%, nên mức 993,1 ms ở HostCPU 9,8% chắc chắn do tra cứu DNS bên ngoài chứ không phải bão hoà CPU, còn hàng đợi không giới hạn giúp ngăn timeout.",
              "One Node.js event loop saturates 1 core (98.1% of 1 core = 9.8% of 10 cores) past the knee of the curve, and an unbounded queue under overload causes cascading timeouts instead of fast 503 load shedding.|||Một vòng lặp sự kiện Node.js đã làm bão hoà 1 nhân (98,1% của 1 nhân = 9,8% của 10 nhân) vượt qua điểm gãy đường cong, còn hàng đợi không giới hạn khi quá tải sẽ gây chuỗi timeout thay vì bỏ tải 503 nhanh.",
              "Because Err = 0% at 348 RPS, the API has not crossed its knee yet; the true knee only starts once HTTP 5xx errors exceed 10%, so raising the client timeout to 120 seconds solves the problem.|||Vì Err = 0% ở 348 RPS nên API chưa vượt qua điểm gãy; điểm gãy thật chỉ bắt đầu khi lỗi HTTP 5xx vượt quá 10%, nên chỉ cần tăng client timeout lên 120 giây là giải quyết xong vấn đề.",
              "The single Node.js worker is already using 98.1% of all 10 cores evenly; you must switch to a bigger 20-core VPS rather than running multiple cluster workers or profiling the hot CPU work.|||Tiến trình Node.js đơn lẻ đó đang dùng đều 98,1% trên cả 10 nhân CPU; bạn bắt buộc phải nâng lên VPS 20 nhân lớn hơn chứ không thể chạy thêm worker cluster hay profile hàm tốn CPU."
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "B is right (Lesson 1.3 Demos 1 & 2): queueing forms long before whole-host CPU hits 100% whenever a narrower resource saturates — here a single Node.js process can consume at most 1 of the 10 cores, so 9.8% HostCPU hides 98.1% single-core saturation and a hockey-stick jump in HTTP_p99 (23.9 -> 161.8 -> 993.1 ms, well past the knee). Keeping an unbounded queue above capacity does NOT save traffic: wait times grow until clients and proxies/CDNs — which typically cut off stalled origin requests after tens of seconds to about two minutes (e.g., Cloudflare HTTP 524 defaults to 125 s) — time out while the server wastes CPU on dead requests. Instead, target ~60–70% utilization (~43–67% extra capacity above peak load, ≈ +54% at 65%, or add workers / cut CPU work — in Demo 2, adding a second cluster worker cut p99 78.8x from 993.1 to 12.6 ms) and use bounded-queue load shedding (fast 503) to protect the requests you can serve. C is the most tempting trap: waiting for 5xx errors means you completely missed the knee, where latency already exploded at 0% errors.|||B đúng (Bài 1.3 Demo 1 & 2): hàng đợi luôn hình thành từ rất lâu trước khi CPU toàn máy chạm 100% mỗi khi một tài nguyên hẹp hơn bị bão hoà — ở đây một tiến trình Node.js chỉ dùng tối đa 1 trong 10 nhân, nên HostCPU 9,8% đang che giấu 98,1% bão hoà trên 1 nhân và cú nhảy gậy khúc côn cầu của HTTP_p99 (23,9 -> 161,8 -> 993,1 ms, đã vượt xa điểm gãy). Giữ hàng đợi không giới hạn khi quá tải KHÔNG cứu được lưu lượng: thời gian chờ phình mãi tới khi client hoặc proxy/CDN — vốn thường cắt sau vài chục giây đến khoảng hai phút (vd Cloudflare HTTP 524 mặc định 125 giây) — bị timeout trong khi server vẫn đốt CPU xử lý request đã bỏ đi. Cách đúng là giữ mục tiêu dùng ~60–70% công suất (tức dư ~43–67% suất so với tải đỉnh, ≈ +54% ở 65%, hoặc mở thêm worker / cắt việc CPU — ở Demo 2, chạy 2 cluster worker cắt p99 giảm 78,8 lần từ 993,1 xuống 12,6 ms) và dùng bỏ tải có kiểm soát (load shedding, hàng đợi có trần trả 503 nhanh) để bảo vệ số request còn phục vụ được. C là bẫy dễ dính nhất: đợi tới lúc có lỗi 5xx mới coi là điểm gãy thì đã quá muộn vì độ trễ đã nổ tung từ lúc lỗi vẫn 0%."
          },
          {
            "question": "Under an open-model load test at 420 RPS, your RED dashboard shows a surprise compared to healthy traffic (60 RPS: Err = 0%, All_p50 = 25.2 ms, OK_p50 = 25.2 ms): at 420 RPS, Err = 60.4% (HTTP 503), All_p50 drops to 0.3 ms, while OK_p50 = 58.1 ms, OK_p95 = 73.4 ms, and Err_p95 = 0.7 ms. Looking beneath RED at the USE layer shows: Node.js 1CoreCPU = 12.2%, EL_Lag_p99 = 2.1 ms; DB connection pool (pool max = 4): Active = 95%, MaxQ = 16 (peak requests queued for a connection), AvgWait = 8.6 ms (mean pool wait); PostgreSQL seq_scan (full table scans) climbing fast (idx_scan = 0). Why did All_p50 collapse to 0.3 ms, and what should you fix FIRST?|||Trong bài đo tải mở ở 420 RPS, bảng RED xuất hiện hiện tượng lạ so với lúc khoẻ (60 RPS: Err = 0%, All_p50 = 25,2 ms, OK_p50 = 25,2 ms): tại 420 RPS, Err = 60,4% (HTTP 503), All_p50 tụt xuống chỉ còn 0,3 ms, trong khi OK_p50 = 58,1 ms, OK_p95 = 73,4 ms và Err_p95 = 0,7 ms. Nhìn xuống tầng USE ngay bên dưới cho thấy: Node.js 1CoreCPU = 12,2%, EL_Lag_p99 = 2,1 ms; connection pool CSDL (pool max = 4): Active = 95%, MaxQ = 16 (hàng đợi tối đa chờ kết nối), AvgWait = 8,6 ms (thời gian chờ pool trung bình); PostgreSQL seq_scan (quét toàn bảng) tăng vọt (idx_scan = 0). Vì sao All_p50 lại tụt về 0,3 ms, và bạn cần sửa cái gì TRƯỚC?",
            "options": [
              "All_p50 dropped to 0.3 ms because V8 JIT finished warming up at 420 RPS; since HTTP 503 comes from Express, scale up Node.js cluster workers first before inspecting PostgreSQL.|||All_p50 tụt xuống 0,3 ms vì trình biên dịch V8 JIT vừa làm nóng xong ở 420 RPS; vì mã HTTP 503 do Express trả ra nên hãy tăng thêm worker cluster Node.js trước khi kiểm tra PostgreSQL.",
              "All_p50 dropped to 0.3 ms because load shedding freed half the CPU; raise the database connection pool limit from 4 to 64 immediately without changing the SQL query or indexes.|||All_p50 tụt về 0,3 ms nhờ cơ chế bỏ tải đã giải phóng một nửa CPU; hãy tăng ngay giới hạn connection pool từ 4 lên 64 mà chưa cần đụng tới câu truy vấn SQL hay chỉ mục.",
              "Fast 503 errors (60.4% > 50%) pulled mixed All_p50 into the error half while OK_p50 doubled; USE shows Node.js is idle and DB pool/seq_scan is saturated, so index the SQL query first.|||Lỗi 503 nhanh (60,4% > 50%) kéo All_p50 gộp về nửa lỗi trong khi OK_p50 tăng hơn gấp đôi; USE cho thấy Node.js nhàn còn pool/seq_scan bão hoà, nên đánh index câu SQL trước.",
              "The Prometheus histogram buckets must be misconfigured because overload never lowers combined p50; reduce load until HTTP 503 stops appearing and skip checking USE metrics.|||Các ô histogram Prometheus chắc chắn cấu hình sai vì quá tải không thể hạ p50 gộp; hãy giảm tải tới khi hết lỗi 503 và bỏ qua việc kiểm tra các chỉ số tầng USE."
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "C is right (Lesson 1.4 Demos 1 & 2): whenever fast failures (HTTP 503 in <= 0.7 ms) exceed 50% of total responses (here 60.4%), the combined 50th percentile All_p50 mathematically lands inside the fast-error group (0.3 ms) — creating a dangerous \"faster under outage\" illusion while real successful requests degraded from 25.2 ms to 58.1 ms (always split Duration by status class 2xx vs 4xx/5xx!). Next, RED only tells you the symptom (service is failing and slow); USE pinpoints the saturated resource — Node.js is calm (12.2% CPU, 2.1 ms ELD), whereas the DB pool is queued (Active 95%, MaxQ = 16) behind unindexed PostgreSQL sequential scans. Indexing the query fixes the root cause. B is the most tempting trap: raising the DB pool to 64 without indexing the sequential scan just lets 64 full table scans fight over PostgreSQL CPU and disk at once.|||C đúng (Bài 1.4 Demo 1 & 2): hễ lỗi trả nhanh (HTTP 503 trong <= 0,7 ms) vượt quá 50% tổng số phản hồi (ở đây là 60,4%), trung vị gộp All_p50 về mặt toán học sẽ rơi thẳng vào nhóm lỗi nhanh (0,3 ms) — tạo ra ảo giác \"càng sập càng nhanh\" trong khi request thành công thật sự đã chậm hơn gấp đôi từ 25,2 ms lên 58,1 ms (luôn tách Duration theo nhóm mã trạng thái 2xx vs 4xx/5xx!). Sau đó, RED chỉ báo triệu chứng (dịch vụ đang lỗi và chậm); tầng USE khoanh đúng tài nguyên bão hoà — Node.js đang rất nhàn (12,2% CPU, 2,1 ms ELD), còn pool CSDL đang dồn hàng đợi (Active 95%, MaxQ = 16) phía sau các lượt quét toàn bảng PostgreSQL. Đánh chỉ mục cho câu SQL là đánh đúng gốc. B là bẫy dễ dính nhất: tăng pool lên 64 mà không đánh index chỉ đẩy 64 lượt quét toàn bảng vào tranh nhau CPU và đĩa của PostgreSQL cùng lúc."
          },
          {
            "question": "A LabFlow API has a bug that freezes the Node.js event loop for 350 ms once every 1,000 ms. You benchmark the exact same server two ways: Run A uses ApacheBench (ab -k -t 3 -c 4, closed model) and reports RPS = 652, p50 = 4 ms, p95 = 5 ms, p99 = 5 ms, max = 355 ms. Run B uses an open-model generator sending at a fixed 200 RPS schedule and measuring completion_time - intended_send_time, reporting p50 = 3.9 ms, p95 = 309.9 ms, p99 = 348.5 ms, max = 351.5 ms. Why did ab hide the 350 ms stalls in p99, and how do you measure internet-facing traffic honestly?|||Một API LabFlow có lỗi làm đơ vòng lặp sự kiện Node.js 350 ms mỗi 1.000 ms. Bạn đo đúng cùng một server theo hai cách: Lần A dùng ApacheBench (ab -k -t 3 -c 4, mô hình đóng) cho kết quả RPS = 652, p50 = 4 ms, p95 = 5 ms, p99 = 5 ms, max = 355 ms. Lần B dùng máy phát tải mô hình mở gửi theo lịch cố định 200 RPS và đo completion_time - intended_send_time, cho kết quả p50 = 3,9 ms, p95 = 309,9 ms, p99 = 348,5 ms, max = 351,5 ms. Vì sao ab giấu mất cú đơ 350 ms khỏi p99, và cách đo trung thực cho lưu lượng Internet là gì?",
            "options": [
              "ab waits for replies before sending again, so its 4 workers stop during each 350 ms stall (coordinated omission); measure from intended send time with an open schedule (k6 arrival-rate or wrk2).|||ab chờ phản hồi rồi mới gửi tiếp nên 4 luồng dừng theo suốt cú đơ 350 ms (coordinated omission); hãy đo từ thời điểm dự định gửi bằng lịch mở (k6 arrival-rate hoặc wrk2).",
              "ab simply ran with too few connections (-c 4) and rounded milliseconds to integers; raising it to ab -c 200 -t 30 eliminates coordinated omission because 200 closed workers capture every stall at p99.|||ab chỉ chạy quá ít kết nối (-c 4) và làm tròn mili-giây nguyên; tăng lên ab -c 200 -t 30 sẽ xoá sạch coordinated omission vì 200 luồng đóng luôn bắt trọn mọi cú đơ ở p99.",
              "Run B's open-model generator is broken because its RPS (200) is lower than ab's RPS (652) yet its p99 is 70x worse; an honest benchmark should measure only service time after the server accepts requests.|||Máy phát tải mở ở Lần B bị lỗi vì RPS (200) thấp hơn ab (652) mà p99 lại tệ gấp 70 lần; một phép đo trung thực chỉ nên đo thời gian xử lý sau khi server đã nhận xong request.",
              "Both runs are equally valid for certifying an internet API's p99 SLO as long as you report max = 355 ms alongside ab's p99 = 5 ms, because real web users pause sending whenever a server stalls.|||Cả hai lần đo đều hợp lệ như nhau để chứng nhận SLO p99 cho API Internet miễn là bạn ghi thêm max = 355 ms cạnh p99 = 5 ms của ab, vì người dùng web cũng ngừng gửi khi server đơ."
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "A is right (Lesson 1.5 Demo 1): Gil Tene named this trap coordinated omission — a closed wait-then-send tool politely pauses alongside the stalled server instead of generating new arrivals during the freeze. Across the full 3-second run, ab recorded 2,116 total samples (~652 RPS overall), so only the handful of in-flight requests caught during the three 350 ms freezes recorded slow latency (at most ~12 samples out of 2,116, i.e., ~0.6% < 1% — matching Demo 1's paired 2-VU closed run which counted 6 slow samples out of 1,005 = 0.6% < 1%), leaving p99 = 5 ms in the fast region vs 348.5 ms under an open 200 RPS schedule (a ~70x lie!). Real internet users do not coordinate with your GC pauses; they keep arriving on their own clock, so you must measure response time = completion - intended_send_time using an open-model executor (like k6 constant-arrival-rate) or HdrHistogram expected-interval correction (wrk2). B is the most tempting trap: bumping ab to -c 200 still leaves a closed wait-then-send model — all 200 connections still pause during each stall, still omit the independent arrivals that should have queued during the freeze, and make the slow-sample ratio depend arbitrarily on -c and recovery speed rather than true user arrival rate.|||A đúng (Bài 1.5 Demo 1): Gil Tene gọi bẫy này là coordinated omission (bỏ sót có phối hợp) — công cụ mô hình đóng chờ phản hồi rồi mới gửi tiếp sẽ \"lịch sự\" dừng theo server mỗi khi server đơ thay vì tiếp tục phát các lượt đến mới trong lúc khựng. Trong suốt 3 giây chạy thật, ab ghi nhận tổng cộng 2.116 mẫu (~652 RPS trên cả 3 giây), nên chỉ một nhúm ít request đang bay lọt vào ba cú khựng 350 ms mới ghi độ trễ chậm (tối đa ~12 trên 2.116 mẫu, tức ~0,6% < 1% — tương tự lượt đo đóng 2 VU đi kèm ở Demo 1 đếm rõ chỉ 6 mẫu chậm trên 1.005 = 0,6% < 1%), khiến p99 = 5 ms vẫn rơi vào vùng nhanh so với 348,5 ms ở tải mở 200 RPS (nói dối ~70 lần!). Người dùng Internet thật không chờ server bạn dọn rác xong mới bấm; họ cứ tới theo đồng hồ riêng, nên phải đo thời gian phản hồi = hoàn tất - thời điểm dự định gửi bằng executor mô hình mở (như k6 constant-arrival-rate) hoặc hiệu chỉnh HdrHistogram theo expected interval (wrk2). B là bẫy dễ dính nhất: tăng ab lên -c 200 vẫn là mô hình đóng chờ rồi mới gửi — cả 200 kết nối vẫn dừng theo trong lúc khựng, vẫn bỏ sót các lượt đến lẽ ra xảy ra khi server đứng hình và khiến tỉ lệ mẫu chậm lệ thuộc tuỳ tiện vào cờ -c cùng tốc độ phục hồi thay vì nhịp đến thật của người dùng."
          },
          {
            "question": "Two engineers test a staging LabFlow API with an open-model script and report opposite stories: Report 1 targets 400 RPS and sees Cli_p99 = 1,993 ms, Srv_p99 = 0.04 ms, GenCPU = 100.0%, SrvCPU = 2.1%, Skip = 144 (dropped iterations), so Engineer 1 files a P1 backend bug. Report 2 runs a clean generator (GenCPU = 7.1%, Skip = 0), warms up, and hits GET /api/slots?roomId=1 for 100% of requests, getting CacheHIT = 100%, Cli_p99 = 0.3 ms (compared to 6.0 ms under an 80/20 key mix that hits an unindexed table), so Engineer 2 signs off the release. What is wrong with BOTH reports?|||Hai kỹ sư chạy kịch bản tải mở vào API LabFlow trên staging và báo cáo hai kết quả trái ngược: Báo cáo 1 nhắm 400 RPS và thấy Cli_p99 = 1.993 ms, Srv_p99 = 0,04 ms, GenCPU = 100,0%, SrvCPU = 2,1%, Skip = 144 (lượt bị bỏ do không kịp lịch), nên Kỹ sư 1 mở lỗi khẩn cấp P1 cho đội backend. Báo cáo 2 dùng máy phát tải sạch (GenCPU = 7,1%, Skip = 0), đã làm nóng, nhưng bắn 100% request vào đúng GET /api/slots?roomId=1 nên đạt CacheHIT = 100%, Cli_p99 = 0,3 ms (so với 6,0 ms khi trộn khoá 80/20 đụng bảng thiếu index), nên Kỹ sư 2 ký duyệt phát hành. CẢ HAI báo cáo sai ở đâu?",
            "options": [
              "Report 1 proves a real backend queueing bug because Cli_p99 (1,993 ms) is far above Srv_p99 (0.04 ms), while Report 2 is valid because warming up a single hot key is standard for peak API speed.|||Báo cáo 1 chứng minh có lỗi hàng đợi thật ở backend vì Cli_p99 (1.993 ms) cao hơn Srv_p99 (0,04 ms) rất nhiều, còn Báo cáo 2 hợp lệ vì làm nóng một khoá nóng duy nhất là chuẩn đo tốc độ đỉnh.",
              "Both reports failed only because HTTP Keep-Alive was left enabled; opening a brand-new TCP socket per request is required so both client and server reflect real browser behavior under load.|||Cả hai báo cáo chỉ hỏng vì để bật HTTP Keep-Alive; bắt buộc phải mở một socket TCP mới cho mỗi request thì cả client lẫn server mới phản ánh đúng hành vi trình duyệt thật dưới tải.",
              "Report 1's generator was fine because 144 skipped iterations simply mean the backend rejected them; Report 2 only needs a longer warm-up on roomId=1 so that p99 stabilizes below 0.3 ms.|||Máy phát tải của Báo cáo 1 vẫn ổn vì 144 lượt bị bỏ chỉ nghĩa là backend từ chối chúng; Báo cáo 2 chỉ cần kéo dài pha làm nóng trên roomId=1 để p99 ổn định dưới 0,3 ms.",
              "Report 1's load generator saturated CPU (GenCPU 100%, Skip 144) while the server sat idle (2.1%), inventing 1,993 ms; Report 2 hit one key (100% HIT), hiding the unindexed DB path.|||Ở Báo cáo 1, máy phát tải tự bão hoà CPU (GenCPU 100%, Skip 144) trong khi server nhàn (2,1%), tự bịa 1.993 ms; ở Báo cáo 2, bắn 1 khoá (100% HIT) che mất nhánh CSDL thiếu index."
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "D is right (Lesson 1.5 Demos 2 & 3): Report 1 shows the classic saturated-generator failure — GenCPU = 100% and Skip = 144 prove the scale itself broke while the server barely worked (SrvCPU = 2.1%, Srv_p99 = 0.04 ms); unlike Lesson 1.1 Demo 2 (where high EL_p99 proved server-side queueing), here the client process invented the 1,993 ms latency. Report 2 swings to the opposite benchmark lie: after warm-up, repeating a single key (roomId=1) yields a fake 100% Redis HIT and 0.3 ms p99, completely hiding the unindexed table hit by realistic 80/20 traffic (6.0 ms p99 — 20x slower). Conversely, measuring immediately during a cold start (uncompiled JIT, empty cache, unopened DB pools) also distorts p99 in the opposite direction by inflating steady-state latency, so always discard a realistic warm-up window before recording. A is the most tempting trap: seeing Cli_p99 >> Srv_p99 without checking GenCPU/Skip and server CPU/EL_Lag causes you to blame a healthy server for a broken load generator.|||D đúng (Bài 1.5 Demo 2 & 3): Báo cáo 1 là lỗi kinh điển khi chính máy phát tải bị nghẽn — GenCPU = 100% và Skip = 144 chứng minh \"cái cân đã gãy\" trong khi server gần như ngồi chơi (SrvCPU = 2,1%, Srv_p99 = 0,04 ms); khác hẳn Demo 2 Bài 1.1 (nơi EL_p99 cao chứng minh server đang xếp hàng), ở đây tiến trình máy phát tải đã tự bịa ra độ trễ 1.993 ms. Báo cáo 2 lại rơi vào cái bẫy ngược lại: sau khi làm nóng, bắn lặp một khoá duy nhất (roomId=1) tạo ra ảo giác 100% Redis HIT và p99 = 0,3 ms, che kín hoàn toàn bảng CSDL thiếu index vốn lộ ngay dưới phân bố khoá 80/20 thực tế (p99 = 6,0 ms — chậm gấp 20 lần). Ở chiều ngược lại, đo ngay lúc khởi động nguội (JIT chưa biên dịch nóng, cache rỗng, pool chưa mở) cũng làm p99 sai theo hướng ngược lại (thổi phồng độ trễ trạng thái ổn định), nên luôn phải bỏ qua pha làm nóng với dữ liệu thực tế trước khi ghi mẫu. A là bẫy hấp dẫn nhất: hễ thấy Cli_p99 >> Srv_p99 mà quên kiểm tra GenCPU/Skip cùng CPU/EL_Lag phía server sẽ đổ oan cho một backend hoàn toàn khoẻ mạnh."
          },
          {
            "question": "In Lab 1 (Milestone 1 on LabFlow v1.1), your pre-declared SLO at 160 RPS requires OK_p99 <= 40 ms, Err <= 1%, and PoolUtil <= 70%. An honest open-model 80/20 audit (GenCPU = 2.1%, Skip = 0, ELD resolution = 10 ms) gives: BEFORE -> Err = 17.6%, OK_p99 = 202.9 ms, ELD_p99 = 140.5 ms, Pool = 64.9%; FIX 1 (removed the 140 ms sync pause) -> Err = 1.1%, OK_p99 = 82.6 ms, ELD_p99 = 11.7 ms, Pool = 58.9%. Separately, on the 2 MB Redis tier, switching maxmemory-policy from noeviction to allkeys-lru changed OOM_err from 83 to 0, while MemUtil stayed 99.9% and evicted_keys jumped from 0 to 83. What is the right diagnosis and next step?|||Ở Lab 1 (Mốc dự án 1 trên LabFlow v1.1), SLO chốt trước ở 160 RPS đòi hỏi OK_p99 <= 40 ms, Err <= 1% và PoolUtil <= 70%. Bài kiểm định tải mở 80/20 trung thực (GenCPU = 2,1%, Skip = 0, độ phân giải ELD = 10 ms) cho kết quả: BEFORE -> Err = 17,6%, OK_p99 = 202,9 ms, ELD_p99 = 140,5 ms, Pool = 64,9%; FIX 1 (đã bỏ cú khựng đồng bộ 140 ms) -> Err = 1,1%, OK_p99 = 82,6 ms, ELD_p99 = 11,7 ms, Pool = 58,9%. Riêng ở tầng Redis trần 2 MB, đổi maxmemory-policy từ noeviction sang allkeys-lru giảm OOM_err từ 83 về 0, nhưng MemUtil giữ nguyên 99,9% còn evicted_keys nhảy từ 0 lên 83. Chẩn đoán và bước tiếp theo nào đúng?",
            "options": [
              "Sign off Milestone 1 after FIX 1 because ELD_p99 dropped 12x, Pool = 58.9% meets the 70% headroom goal, and Redis OOM_err = 0 proves memory saturation is completely resolved.|||Ký chốt Mốc dự án 1 ngay sau FIX 1 vì ELD_p99 giảm 12 lần, Pool = 58,9% đạt mục tiêu dưới 70%, và Redis có OOM_err = 0 chứng tỏ bão hoà bộ nhớ đã được giải quyết hoàn toàn.",
              "FIX 1 cleared the stall (ELD_p99 = 11.7 ms nears the 10 ms floor), yet SLO still fails (OK_p99 82.6 ms, Err 1.1%) due to a second bottleneck; Redis traded OOM errors for eviction pressure to judge via hit ratio and OK_p99.|||FIX 1 đã gỡ cú đơ (ELD_p99 = 11,7 ms sát sàn 10 ms) nhưng vẫn rớt SLO (OK_p99 82,6 ms, Err 1,1%) do nút thắt thứ hai; Redis đổi lỗi OOM lấy áp lực đẩy khoá cần đánh giá qua hit ratio và OK_p99.",
              "ELD_p99 = 11.7 ms proves Node.js still has an 11.7 ms synchronous CPU bottleneck to fix before touching the 20% cache-miss query, while Redis evicted_keys = 83 guarantees the 2 MB cap needs no review.|||ELD_p99 = 11,7 ms chứng tỏ Node.js vẫn còn nút thắt CPU đồng bộ 11,7 ms cần sửa trước khi đụng nhánh trượt cache 20%, còn evicted_keys = 83 của Redis bảo đảm trần 2 MB không cần xem lại.",
              "Keep FIX 1 unchanged, triple the DB connection pool immediately, and re-run against roomId=1 with ab -c 4 so OK_p99 drops under 40 ms and Milestone 1 passes every threshold cleanly.|||Giữ nguyên FIX 1, tăng gấp ba connection pool CSDL ngay lập tức rồi chạy lại vào roomId=1 bằng ab -c 4 để OK_p99 tụt xuống dưới 40 ms và Mốc dự án 1 vượt qua mọi ngưỡng."
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "B is right (Lesson 1.6 Lab 1): in real systems bottlenecks stack on top of each other. Following the Golden Rule (one change at a time), FIX 1 eliminated the 140 ms event-loop stall (ELD_p99 fell from 140.5 to 11.7 ms). Because monitorEventLoopDelay({ resolution: 10 }) records the sampling period (resolution) itself in the histogram, a reading near ~10 ms (11.7 ms) means negligible real lag — NOT an 11.7 ms synchronous stall (which makes C wrong). Yet the scorecard still reads FAIL because OK_p99 = 82.6 ms (> 40 ms) and Err = 1.1% (> 1%) expose the second bottleneck (the slow 20% cache-miss DB query, which FIX 2 then cut to OK_p99 = 16.3 ms and 0% errors). Likewise, on Redis under USE, switching noeviction -> allkeys-lru did not add memory: it eliminated USE Errors (OOM_err: 83 -> 0) by shifting memory pressure into key eviction (evicted_keys: 0 -> 83 at 99.9% RAM). Eviction under allkeys-lru is designed cache behavior rather than an automatic failure; it signals harmful saturation only when hot keys are churned out — so judge it by cache hit ratio and OK_p99, not by evicted_keys alone. A is the most tempting trap: celebrating a huge improvement (12x drop in ELD and 0 OOM errors) without checking the pre-declared SLO and USE saturation metrics.|||B đúng (Bài 1.6 Lab 1): trong hệ thống thật các nút thắt thường xếp chồng lên nhau. Theo Luật vàng (mỗi lần một thay đổi), FIX 1 đã dẹp xong cú khựng event loop 140 ms (ELD_p99 tụt từ 140,5 xuống 11,7 ms). Do histogram của monitorEventLoopDelay({ resolution: 10 }) ghi gộp cả chu kỳ lấy mẫu (resolution), giá trị xấp xỉ 10 ms (ở đây 11,7 ms) có nghĩa là \"không trễ đáng kể\", KHÔNG phải \"vẫn còn trễ đồng bộ 11,7 ms\" (vì vậy C sai). Tuy nhiên bảng điểm vẫn báo FAIL vì OK_p99 = 82,6 ms (> 40 ms) và Err = 1,1% (> 1%) làm lộ nút thắt thứ hai (nhánh 20% trượt cache truy vấn CSDL chậm, mà sau đó FIX 2 kéo xuống OK_p99 = 16,3 ms và 0% lỗi). Tương tự, nhìn Redis theo bộ khung USE, đổi noeviction -> allkeys-lru không hề tạo thêm RAM: nó xoá USE Errors (OOM_err: 83 -> 0) bằng cách chuyển áp lực sang đẩy khoá (evicted_keys: 0 -> 83 ở mức 99,9% RAM). Lưu ý rằng eviction trong allkeys-lru là hành vi thiết kế của cache và chỉ trở thành tín hiệu bão hoà gây hại khi làm tụt tỉ lệ trúng cache — vì vậy phải đánh giá bằng hit ratio và OK_p99, không nhìn riêng chỉ số evicted_keys. A là bẫy dễ dính nhất: ăn mừng sớm vì một chỉ số đẹp hẳn lên (ELD giảm 12 lần và hết lỗi OOM) mà quên kiểm lại SLO chốt trước cùng chỉ số bão hoà USE."
          }
        ]
      },
    },
  ],
};
