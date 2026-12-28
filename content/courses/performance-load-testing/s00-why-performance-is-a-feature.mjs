/**
 * performance-load-testing — Section 0 — Why performance is a feature / Mục 0 — Vì sao hiệu năng là một tính năng
 * Soạn: Gemini Neon (agy gemini-4-neon-high) theo scratchpad agy-a-performance-load-testing/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật, URL GET 200, link bài có thật, chống trùng DA-CO.md)
 * · soát kiến thức Gemini Carbon (agy gemini-4-carbon-high). Ghép bằng ghep.mjs 2026-12-06T19:20. GIỮ slug + title chương (seeder neo bằng chúng).
 */
export default {
  title: "Section 0 — Why performance is a feature|||Mục 0 — Vì sao hiệu năng là một tính năng",
  description: "Hiệu năng là gì, những lần sập vì tải, học xong làm được gì, điểm nối với các khoá cũ, và dựng lab đo.",
  lessons: [
    {
      title: "Start here (1/2) — Performance in everyday words, and launches that collapsed under load|||Bắt đầu tại đây (1/2) — Hiệu năng bằng lời đời thường, và những lần ra mắt sập vì tải",
      slug: "perf-0-8-bat-dau-tai-day",
      type: "LESSON",
      isFreePreview: true,
      description: "Hiểu hiệu năng và kiểm thử tải qua hình ảnh quán phở giờ trưa, các sự cố sập ngày ra mắt, số đo chạy thật trên localhost và vì sao tối ưu không đo chỉ là đoán.",
      content: `
<div class="ml-en">
<span class="eyebrow">Section 0 · Start here (1/2) · Performance in everyday words</span>
<h2>Before your first load test, understand why fast apps still collapse — and why guessing never fixes them</h2>
<p class="lead">You wrote an API in Express or Spring Boot, opened Postman on your laptop, clicked Send, and got a green <code>200 OK</code> in 8 ms. It feels fast. Then launch day arrives — students rush to register for lab slots at 07:00, or a post goes viral — and the site freezes, throws 502/524 errors, and drops requests. This lesson is the front door to the course: in everyday words, you will learn what performance and load testing really mean, how famous launches collapsed under load, what the field looks like historically and in industry, how to run your first real measurement on localhost, and why optimising without measuring is pure guesswork.</p>
<p>This lesson and <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-9-bat-dau-hoc-xong">Start here (2/2)</a> open the course together. Here we build the mental model, examine real collapses and industry practices, prove the core rule with live measurements, and introduce the capstone project. The next lesson maps out Section 0 + the 14 chapters in detail, compares roles, and gives you a sustainable weekly study plan.</p>

<h3>1. The lunchtime pho shop: six everyday pictures that explain all of performance</h3>
<p>Forget textbooks for five minutes. Picture a busy pho shop across from campus at 12:00. One student walks in at 10:00 (empty room): they order, wait 30 seconds, and get a hot bowl. The owner thinks: <em>"Serving one bowl takes 30 seconds — my shop is super fast!"</em></p>
<p>At 12:00, thirty students walk through the door in the same minute. The shop has <strong>one broth pot</strong> and <strong>one cook</strong> who can assemble at most one bowl every 30 seconds (two bowls per minute). Suddenly the shop looks completely different — and every single phenomenon you will ever see in backend performance is right there in front of you:</p>
<div class="kv-grid">
  <div class="kv"><span class="k">Throughput (bowls per minute)</span><span class="v">How much work the system completes per unit of time. In web APIs this is measured in <strong>RPS</strong> (requests per second). The pho shop tops out at 2 bowls/min no matter how many customers crowd the door.</span></div>
  <div class="kv"><span class="k">Latency (how long a customer waits)</span><span class="v">The time from ordering until the bowl lands on the table — made of <em>waiting in line</em> plus <em>cooking time</em>. When the line grows, the 20th customer waits 10 minutes (20 × 30 seconds) even though cooking their bowl still takes 30 seconds.</span></div>
  <div class="kv"><span class="k">Bottleneck (the jammed station)</span><span class="v">The single slowest step that limits the whole shop. If the single cook at the broth pot is maxed out, buying twenty more tables or hiring three cashiers will not add a single bowl per minute.</span></div>
  <div class="kv"><span class="k">Queue and saturation (line out the door)</span><span class="v">Once arrivals approach or exceed the cook's ceiling, orders pile up. The shop is <strong>saturated</strong>: throughput flattens out while waiting time shoots upward, and impatient customers walk away (timeouts) or ask again (retries, making the line even longer).</span></div>
  <div class="kv"><span class="k">Tail latency — p99 (the unluckiest customer in 100)</span><span class="v">The average wait might look calm while 1 in 100 customers waits ten times longer because their order landed behind a huge group or a pot refill. That unlucky tail is what real users remember and complain about.</span></div>
  <div class="kv"><span class="k">Load testing (dress rehearsal before grand opening)</span><span class="v">Inviting 50 mock diners before opening day so you discover that the broth pot stalls at 20 people — rather than discovering it on opening morning with paying customers watching.</span></div>
</div>

<p>Now map that pho shop directly onto a real production web stack like <code>cuongthai.com</code> (Cloudflare → nginx → Docker on a single 6 GB VPS running Next.js, Express + TypeScript, PostgreSQL via Prisma, and Redis, with media on Cloudflare R2):</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">1. Browser &amp; Cloudflare (Edge)</span><span class="lz-v">The street and front door. Serves cached static assets fast, but cuts off any origin request waiting past ~100–125 seconds with HTTP 524.</span></div>
  <div class="lz-layer"><span class="lz-k">2. nginx (Reverse proxy)</span><span class="lz-v">The host greeting diners and routing orders to Next.js or Express. Can hold keep-alive connections, compress responses, or accidentally strip cache headers.</span></div>
  <div class="lz-layer"><span class="lz-k">3. Node.js / Spring Boot (App)</span><span class="lz-v">The cook preparing orders. In Node.js, one shared event loop handles requests; one slow synchronous function stalls everyone waiting behind it.</span></div>
  <div class="lz-layer"><span class="lz-k">4. Redis &amp; Connection Pool</span><span class="lz-v">Pre-chopped ingredients (cache) and the finite number of serving trays (DB connection pool). Too few trays leaves the kitchen idle; too many trays makes cooks collide.</span></div>
  <div class="lz-layer"><span class="lz-k">5. PostgreSQL &amp; Host OS/Disk</span><span class="lz-v">The pantry and main stove. Unindexed full-table scans, lock contention, or a 6 GB VPS running out of RAM (OOM killer exit 137) bring the entire chain to a halt.</span></div>
</div>

<div class="callout ok"><p>↪ Already learned in <a href="/courses/observability-monitoring/learn?lessonSlug=obs-4-2-trung-binh-noi-doi">Observability 4.2 — Averages lie</a> and <a href="/courses/api-design/learn?lessonSlug=api-8-2-mot-may">API Design 8.2 — Measuring your API</a>: you already saw why averages hide slow tails and ran a first single-server benchmark on LabFlow. This course goes much deeper: we turn performance engineering into a full discipline — designing realistic load models, profiling CPU/memory/DB under load, separating bottlenecks across every layer, and preventing regressions in CI.</p></div>

<h3>2. See it live (Demo 1): fast for 1 user, jammed for 20 users</h3>
<p>Words alone fade quickly, so let us prove the pho-shop effect on your own machine right now. Below is a small Node.js script (no external packages, running on <code>127.0.0.1:19701</code>) that spawns the HTTP server in a <strong>separate child process</strong> (<code>--server</code>) so the server has its own isolated single event loop instead of sharing an event loop with the <code>fetch</code> load generator. It models two LabFlow endpoints: <code>/api/rooms</code> (fast, returns a pre-built JSON list) and <code>/api/search</code> (a common student mistake: deep-cloning, filtering, and sorting 6,000 booking records synchronously on every request). The parent process runs a <strong>closed-model</strong> load generator with 1 user, then 20 concurrent users, and finally a lunchtime mix where 16 users search while 4 users only view rooms.</p>

<div class="callout ok"><p><strong>Three terms you will hear throughout this course (in pho-shop words):</strong><br/>
• <strong>Closed workload model:</strong> A fixed group of diners — a new customer only orders after a previous diner finishes eating. If the kitchen slows down, the arrival rate automatically slows down too (our simple loop in Demo 1 and <code>ab</code> work this way).<br/>
• <strong>Open workload model:</strong> Customers arrive on a clock (e.g., 30 people every minute at noon) regardless of whether the kitchen is backed up. Public websites and flash sales work this way (studied in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-2-mo-dong">Lesson 2.2</a>).<br/>
• <strong>Coordinated omission:</strong> Because a closed-model tool waits for a slow reply before sending the next request, the load backs off automatically during stalls — causing the benchmark to <em>under-measure</em> how long real arriving users would have waited (studied in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-5-coordinated-omission">Lesson 1.5</a>).</p></div>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-0-8-bat-dau-tai-day/01-quan-pho-va-nut-that.mjs (core excerpt)</span>
<span class="tok-comment">// Run: node chay/perf-0-8-bat-dau-tai-day/01-quan-pho-va-nut-that.mjs</span>
import http from 'node:http';
import { spawn } from 'node:child_process';
import { performance } from 'node:perf_hooks';

const PORT = 19701;
<span class="tok-comment">// Child process (--server) owns the HTTP server and its single event loop:</span>
function heavySearch(keyword) {
  <span class="tok-comment">// Common bug: cloning + filtering + sorting a large array synchronously on the server event loop</span>
  const copy = JSON.parse(JSON.stringify(bookings));
  const matched = copy
    .filter((b) =&gt; b.note.toLowerCase().includes(keyword) || b.roomCode.toLowerCase().includes(keyword))
    .sort((a, b) =&gt; b.id - a.id);
  return { total: matched.length, top5: matched.slice(0, 5) };
}

<span class="tok-comment">// Parent process runs the closed workload model: N workers, each waits for a response before sending the next</span>
async function runClosedLoad(path, concurrency, totalRequests) {
  let issued = 0, errors = 0;
  const latencies = [];
  const startAll = performance.now();
  async function worker() {
    while (true) {
      const idx = issued++;
      if (idx &gt;= totalRequests) break;
      const t0 = performance.now();
      const res = await fetch(&#96;http://127.0.0.1:&#36;{PORT}&#36;{path}&#96;);
      await res.text();
      latencies.push(performance.now() - t0);
    }
  }
  await Promise.all(Array.from({ length: concurrency }, () =&gt; worker()));
  return summarize(latencies, totalRequests, (performance.now() - startAll) / 1000, errors);
}</code></pre>
<p>Measured on the authoring machine (macOS arm64, Node 26.8.1), one run — your machine's numbers will differ, and note that while the server runs in its own child process (separate event loop), both processes still share the same local laptop CPU and loopback network; this is a quick local simulation, and in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-3-cai-lab">Lesson 0.3</a> we separate the load generator completely:</p>
<div class="out">=== Demo 1: Quan pho gio vang vs gio trua (server tien trinh rieng, mo hinh dong, 127.0.0.1:19701) ===
1 khach  -&gt; /api/rooms           | RPS:   657.0 | TB:    1.5 ms | p50:    1.6 ms | p95:    1.7 ms | p99:    1.9 ms | loi: 0
1 khach  -&gt; /api/search          | RPS:   208.3 | TB:    4.8 ms | p50:    4.7 ms | p95:    5.2 ms | p99:    5.6 ms | loi: 0
20 khach -&gt; /api/search          | RPS:   298.8 | TB:   60.9 ms | p50:   34.4 ms | p95:  318.2 ms | p99:  330.3 ms | loi: 0
Gio trua -&gt; /api/search (16)     | RPS:   311.2 | TB:   46.5 ms | p50:   44.8 ms | p95:   93.0 ms | p99:   93.5 ms | loi: 0
Gio trua -&gt; /api/rooms  (4)      | RPS:   184.0 | TB:   21.7 ms | p50:    2.0 ms | p95:   99.7 ms | p99:  195.2 ms | loi: 0</div>

<p>Read those five lines carefully — three crucial lessons jump off the screen:</p>
<ol>
  <li><strong>With 1 user, <code>/api/search</code> averages only 4.8 ms (<code>p99: 5.6 ms</code>).</strong> Every student testing in Postman sees ~5 ms and marks the Jira ticket "Done".</li>
  <li><strong>With 20 concurrent users, throughput rises modestly (208.3 → 298.8 RPS) while p95 jumps ~61× (5.2 → 318.2 ms) and p99 jumps ~59× (5.6 → 330.3 ms).</strong> The server's single Node.js event loop is saturated; requests spend almost all their time queuing behind one another.</li>
  <li><strong>Collateral damage ("noisy neighbour" inside your own API):</strong> Look at the last line. When 16 users hit <code>/api/search</code>, the 4 users calling the completely unrelated, ultra-fast <code>/api/rooms</code> endpoint see their <code>p99</code> jump from <code>1.9 ms</code> (when <code>/api/rooms</code> ran alone with 1 user) to <code>195.2 ms</code> — <strong>over 100× slower</strong> (~103× compared to running alone with 1 user, noting the two runs differ in concurrency and mixed traffic), even though its median (<code>p50</code>) is still a misleadingly calm <code>2.0 ms</code>!</li>
</ol>

<div class="callout warn"><p><strong>How p50 / p95 / p99 are computed — and one rule interviewers love to test:</strong> To compute <code>p99</code>, you collect every request's duration, <strong>sort them from fastest to slowest</strong>, and read the value at the 99% position (for 100 sorted requests, the 99th value — 99% finished at or below it, and the slowest 1% were above it).<br/>
<strong>Never average or add percentiles across endpoints or servers:</strong> In the "lunchtime" rows above, you <em>cannot</em> average <code>/api/search</code>'s <code>p99 = 93.5 ms</code> and <code>/api/rooms</code>'s <code>p99 = 195.2 ms</code> into one combined <code>p99</code>, nor average <code>p99</code> across Server A and Server B — because each group has a different request count and distribution. To get an overall <code>p99</code>, you must merge the raw latencies (or histogram buckets) first and then take the 99th percentile (covered in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-1-do-tre">Lesson 1.1</a>).</p></div>

<div class="pitfall co-tieu-de"><p><strong>Trap — "It loads in 5 ms on my laptop, so we are ready for launch."</strong> A single request tests correctness, not capacity. It reveals zero queueing, zero event-loop blocking, zero connection-pool starvation (when all finite DB connections are occupied so new requests wait in line just to borrow one — Chapter 8), and zero lock contention. Never ship a launch-critical endpoint without testing it under concurrent load — ideally mixed with other real endpoints.</p></div>

<h3>3. Launches that collapsed under load — and what each one teaches</h3>
<p>Big budgets and famous brands do not grant immunity from the laws of queues and bottlenecks. Three landmark public collapses — plus real incidents from <code>cuongthai.com</code> itself — show why performance is a feature, not an afterthought:</p>
<table>
  <thead>
    <tr><th>Incident &amp; Date</th><th>What happened under load</th><th>Root lesson &amp; how to prevent</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>HealthCare.gov</strong><br/>(01/10/2013)</td><td>The US federal health insurance marketplace launched on 1 October 2013 and suffered severe failures immediately on opening day: pages timed out, logins stalled, and users could not complete enrolment under the launch-day surge.</td><td>Integration across dozens of components was never load-tested end-to-end before launch. <strong>Prevention:</strong> run full end-to-end integration load tests across every downstream dependency at realistic launch concurrency, enforce go/no-go SLO gates, and roll out in stages instead of one big-bang opening.</td></tr>
    <tr><td><strong>Pokemon Go</strong><br/>(2016)</td><td>Upon launch in 2016, real player demand exceeded the engineering team's pre-launch traffic forecasts many times over, leading to widespread login failures and server outages during initial rollout waves (kept qualitative because exact forecast multipliers vary across secondary retellings without citing the primary Google Cloud post directly).</td><td>Forecasts can be wildly wrong when a product goes viral. <strong>Prevention:</strong> run breakpoint/stress tests well beyond your best-case forecast before launch to know the real ceiling, use staged regional rollouts with kill switches, pre-warm auto-scaling capacity, and add load shedding or a virtual waiting room so excess logins queue gracefully instead of crashing login servers.</td></tr>
    <tr><td><strong>Ticketmaster — Eras Tour presale</strong><br/>(15/11/2022)</td><td>During the Taylor Swift Eras Tour presale on 15 November 2022, overwhelming demand (including heavy automated traffic) caused severe site slowdowns, stalled queues, and cancelled general-sale plans (qualitative — no unverified request counts).</td><td>Flash-sale spikes behave like an <strong>open-model flood</strong>: users and bots keep hammering the gate regardless of how slow the backend becomes. <strong>Prevention:</strong> run open-model spike tests, place a virtual waiting room in front of checkout, enforce edge rate limits and bot filtering, and shed non-essential features under spike load.</td></tr>
    <tr><td><strong>cuongthai.com</strong><br/>(2026, real VPS incidents)</td><td>1) Building Next.js in parallel on the 6 GB RAM VPS triggered the Linux OOM killer (<code>exit 137</code>). 2) Cloudflare cuts requests exceeding ~100–125 seconds with HTTP 524, forcing long AI jobs off synchronous HTTP. 3) An <code>Upstream stream ended without a terminal response event</code> error was nearly blamed on the LLM model — until checking revealed another benchmark was running concurrently and overloading the gateway.</td><td>You do not need a million users to hit load failures. <strong>Prevention:</strong> offload heavy Docker builds off the production 6 GB VPS (build on a separate machine), move long AI tasks (&gt;100 s) to streaming or background jobs, and isolate measurements (check running jobs/cron before diagnosing a library or model).</td></tr>
  </tbody>
</table>

<h3>4. The famous "100 ms slower costs X% revenue" quote — origin and limits</h3>
<p>Almost every web-performance blog opens with a dramatic soundbite: <em>"Every 100 ms of latency costs Amazon 1% of sales"</em> (often traced back to internal experiments cited in mid-2000s talks by Amazon engineers, alongside similar conversion-vs-speed studies later discussed by Google and Walmart). Should you repeat that number blindly to your manager or interviewer? <strong>No.</strong></p>
<p>Understand both why the idea is directionally true and where that quote breaks down:</p>
<ul>
  <li><strong>What is true:</strong> Slower pages measurably hurt user engagement, bounce rate, and conversion. Users perceive delays above ~100 ms as no longer feeling instant, and multi-second waits trigger abandonment or frantic F5 refreshing (which multiplies load on an already struggling server).</li>
  <li><strong>What is misleading about the quote:</strong> There is <strong>no universal physical constant</strong> saying <code>100 ms = 1% revenue</code>. Those figures came from massive e-commerce or search sites at a specific era, traffic mix, and baseline speed. Shaving 100 ms off an internal university lab-booking portal or a B2B admin report will not magically boost "sales by 1%". Conversely, if your checkout takes 125 seconds, Cloudflare cuts the connection with a <code>524</code> error and you lose 100% of that request!</li>
  <li><strong>What you should say instead:</strong> Tie latency targets to <em>your own</em> product's user behaviour and SLOs (Service Level Objectives — taught in Chapter 2): e.g., "Our registration search must keep p95 under 200 ms and errors under 1% at peak 07:00 load so students do not double-submit or hammer F5."</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap — Guessing what is slow and "optimising" the wrong code.</strong> Developers love micro-optimising string concatenation or rewriting loops that take 0.02 ms while ignoring a database scan or an unindexed lookup that takes 25 ms. Worse, quoting "100 ms = 1% revenue" to justify days of speculative refactoring without a baseline measurement destroys engineering trust.</p></div>

<h3>5. Why optimising without measuring is pure guesswork (Demo 2)</h3>
<p>Let us prove the golden rule of this entire course — <strong>measure first, change one thing, measure again</strong> — with a controlled experiment on <code>127.0.0.1:19702</code>. Imagine a LabFlow summary endpoint (<code>/api/summary?room=LAB-001</code>) with two steps: Step A formats the room title string (tiny cost) and Step B scans 20,000 booking rows on every request (the real bottleneck). Just like Demo 1, the server runs in a separate child process. To avoid cold-start / JIT bias, the script warms up all three modes first (80 requests each), then runs <strong>5 interleaved rounds</strong> (rotating the order of <code>baseline</code>, <code>wrong-guess</code>, and <code>real-fix</code>, 300 requests per round at concurrency 15) and reports the <strong>median</strong> plus min..max RPS range:</p>
<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-0-8-bat-dau-tai-day/02-do-truoc-sua-sau.mjs (core excerpt)</span>
<span class="tok-comment">// Run: node chay/perf-0-8-bat-dau-tai-day/02-do-truoc-sua-sau.mjs</span>
function getRoomSummary(roomCode, mode) {
  <span class="tok-comment">// Step A: formatting the room title (looks suspicious, actually negligible)</span>
  const title = mode === 'wrong-guess'
    ? &#96;Phong &#36;{roomCode}&#96;
    : ['Phong', ' ', roomCode].join('');

  <span class="tok-comment">// Step B: aggregating 20,000 bookings (the real bottleneck)</span>
  let count = 0, totalHours = 0;
  if (mode === 'real-fix') {
    const stat = byRoom.get(roomCode) || { count: 0, totalHours: 0 };
    count = stat.count; totalHours = stat.totalHours;
  } else {
    for (let i = 0; i &lt; bookings.length; i++) {
      if (bookings[i].roomCode.toUpperCase() === roomCode.toUpperCase()) {
        count++; totalHours += bookings[i].hours;
      }
    }
  }
  return { title, roomCode, count, totalHours };
}</code></pre>
<p>Measured on the authoring machine (macOS arm64, Node 26.8.1), median of 5 interleaved rounds after warm-up — your machine's numbers will differ:</p>
<div class="out">=== Demo 2: Do truoc -&gt; Sua 1 thu -&gt; Do lai (trung vi 5 vong xen ke, 300 req/vong, c=15) ===
0. Baseline (ban goc)            | med RPS:  2141.7 (1953..2180) | p50:  5.55 ms | p95: 11.58 ms | p99: 11.67 ms
1. Sua doan mo (ghep chuoi)      | med RPS:  2166.7 (2098..2196) | p50:  5.49 ms | p95: 11.51 ms | p99: 11.69 ms
2. Sua dung nut that (dung Map)  | med RPS:  7757.8 (7205..9162) | p50:  2.01 ms | p95:  2.28 ms | p99:  2.96 ms
Ket luan (trung vi 5 vong): Sua doan mo doi RPS 1.01x | Sua dung nut that tang RPS 3.6x, giam p95 tu 11.58 ms -&gt; 2.28 ms</div>

<p>Look at two crucial lessons from those 5 interleaved rounds: first, tweaking string concatenation (the blind guess) produced virtually <strong>zero real gain</strong> — median RPS moved by only <code>1.01×</code> (with heavily overlapping min..max ranges, <code>1953..2180</code> vs <code>2098..2196</code>) and <code>p99</code> stayed flat (<code>11.67 ms</code> vs <code>11.69 ms</code>). Second, notice <em>why</em> warm-up and interleaved rounds matter: if you ran each mode only once without warming up, the first phase (<code>baseline</code>) would pay V8 cold-start / JIT compilation cost and show an inflated <code>p99</code>, tricking you into crediting a useless string tweak for an improvement that was really just JIT warm-up! Meanwhile, fixing the measured bottleneck with a pre-indexed <code>Map</code> boosted median throughput by <strong>3.6×</strong> (<code>2,141.7 → 7,757.8 RPS</code>) and cut <code>p95</code> by 5× (<code>11.58 ms → 2.28 ms</code>). That disciplined five-step loop is the backbone of this course:</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Define SLO &amp; Baseline</span><span class="lz-d">Write pass/fail latency &amp; error criteria first, then record baseline numbers after proper warm-up.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Generate Realistic Load</span><span class="lz-d">Apply controlled concurrency or arrival rate against an isolated target.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Locate the Bottleneck</span><span class="lz-d">Use <strong>USE/RED</strong> checklists (resource/service metrics — Ch 1), <strong>flame graphs</strong> (visual CPU hot-function maps — Ch 6), and <code>pg_stat_statements</code> (PostgreSQL slow-query stats — Ch 8) — never guess.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Change One Thing</span><span class="lz-d">Fix only the top bottleneck so you know exactly what caused the gain.</span></div>
  <div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">Re-measure &amp; Guard</span><span class="lz-d">Re-run the identical test, log before/after numbers, and guard against regressions in CI.</span></div>
</div>

<h3>6. Using real tools: ApacheBench (live) and Grafana k6 (preview)</h3>
<p>In real work you rarely hand-roll HTTP loops for every test. A quick command-line tool already installed on macOS and most Linux boxes is <strong>ApacheBench (<code>ab</code>)</strong>. Remember the caveat from Section 2: <code>ab</code> uses a <strong>closed model</strong> (each connection waits for a reply before sending the next), so it can suffer from <em>coordinated omission</em> (a bias popularised by Gil Tene in "How NOT to Measure Latency", covered in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-5-coordinated-omission">Lesson 1.5</a>). Still, for quick local sanity checks on <code>127.0.0.1</code> it is handy. Notice we send <strong>20,000 requests</strong> (<code>-n 20000</code>) instead of a few hundred so the run lasts long enough for percentiles to stabilise:</p>
<pre><code class="language-bash"># Run via our safe wrapper (starts server on 127.0.0.1:19703, runs ab, then closes server)
node chay/perf-0-8-bat-dau-tai-day/03-ab-kiem-chung.mjs
# Underlying command executed against localhost:
# /usr/sbin/ab -n 20000 -c 20 http://127.0.0.1:19703/api/rooms</code></pre>
<p>Measured on the authoring machine (macOS arm64, Node 26.8.1, ApacheBench 2.3), one run — your machine's numbers will differ:</p>
<div class="out">Concurrency Level:      20
Time taken for tests:   0.638 seconds
Complete requests:      20000
Failed requests:        0
Requests per second:    31367.83 [#/sec] (mean)
Time per request:       0.638 [ms] (mean)
Time per request:       0.032 [ms] (mean, across all concurrent requests)
Percentage of the requests served within a certain time (ms)
  50%      1
  90%      1
  95%      1
  99%      2
 100%      7 (longest request)</div>

<p><strong>How to read this <code>ab</code> output (and why RPS looks so different from Demo 1):</strong></p>
<ul>
  <li><strong>Flags:</strong> <code>-n 20000</code> is the total number of requests to send (always use at least several thousand on a fast local endpoint — 400 requests would finish in ~0.04 seconds, far too brief for meaningful percentiles); <code>-c 20</code> is the concurrency level (20 simultaneous closed-model connections).</li>
  <li><strong>Reading the summary &amp; percentile table:</strong> <code>Requests per second</code> (<code>31,367.83</code>) is average throughput; the first <code>Time per request</code> (<code>0.638 ms</code>) is mean latency per connection, while the second (<code>0.032 ms</code>) divides by concurrency (<code>1000 / 31367.83</code>); the bottom table gives latency percentiles — 50% and 95% of requests finished within <code>1 ms</code>, 99% (<code>p99</code>) within <code>2 ms</code>, and the single slowest request (<code>100%</code>) took <code>7 ms</code>.</li>
  <li><strong>Why 31,367 RPS vs 657 RPS in Demo 1?</strong> Three reasons: (1) Demo 1's first line ran with concurrency <code>1</code> (one sequential connection) while <code>ab</code> ran <code>-c 20</code> concurrent connections; (2) <code>ab</code> is a lightweight native C binary with far less client overhead than Node's <code>fetch</code>; and (3) <code>/api/rooms</code> here returns a tiny pre-serialised JSON string with virtually zero server work.</li>
</ul>

<p>For realistic multi-step user journeys, open-model arrival rates, and CI pass/fail thresholds, this course focuses on <strong>Grafana k6</strong> (Chapters 3–4). Here is what a clean k6 script looks like — notice how you write it in JavaScript just like your Node.js projects:</p>
<pre><code class="language-javascript"><span class="tok-comment">// Preview of a Grafana k6 script (Chapters 3-4)</span>
import http from 'k6/http';
import { check, sleep } from 'k6';

export const options = {
  vus: 20,
  duration: '15s',
  thresholds: {
    http_req_duration: ['p(95)&lt;200'], <span class="tok-comment">// Fail CI if 95th percentile exceeds 200 ms</span>
    http_req_failed: ['rate&lt;0.01'],   <span class="tok-comment">// Fail CI if error rate reaches 1%</span>
  },
};

export default function () {
  const res = http.get('http://127.0.0.1:19701/api/rooms');
  check(res, { 'status is 200': (r) =&gt; r.status === 200 });
  sleep(0.5);
}</code></pre>
<p><em>(This k6 snippet is not executed here because k6 is not installed in the authoring environment; equivalent load behaviour ran live in Demos 1 and 3 above. You will install and run k6 on your own machine starting in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-3-cai-lab">Lesson 0.3</a>.)</em></p>

<h3>7. Brief history — how modern performance engineering evolved</h3>
<p>Performance tools did not appear overnight. Knowing six key milestones helps you recognise every tool and concept you meet in job postings and engineering blogs:</p>
<ul>
  <li><strong>1961 — Little's Law (<code>L = λ × W</code>):</strong> The queueing-theory foundation (average items in a system = arrival rate × average wait time) — still used today to link RPS, latency, and required concurrency or connection-pool size (Chapter 1).</li>
  <li><strong>1998 — Apache JMeter:</strong> Created originally to test web applications on the JVM; still widely used by QA and enterprise teams (Chapter 5).</li>
  <li><strong>Around 2011–2012 — Flame Graphs (~2011) &amp; the USE Method (~2012, Brendan Gregg):</strong> Flame graphs (~2011) visualise CPU stack samples so bar width shows time spent, turning raw profiler dumps into instant bottleneck maps; the USE method (~2012 — Utilization, Saturation, Errors) gives a systematic host/resource checklist (Chapters 1 and 6).</li>
  <li><strong>Around 2013–2016 — Google SRE Book (2016) ("Monitoring Distributed Systems"), RED &amp; Coordinated Omission:</strong> The 2016 Google SRE Book popularised the <strong>Four Golden Signals</strong> (latency, traffic, errors, saturation). Alongside it in modern observability, Tom Wilkie's <strong>RED method</strong> (Rate, Errors, Duration) focuses on service-level health and Gil Tene's talk <em>"How NOT to Measure Latency"</em> popularised <em>coordinated omission</em> (covered in Chapter 1).</li>
  <li><strong>2017 → 2021 — k6:</strong> Load Impact released <strong>k6</strong> as an open-source load tester (Go engine for efficiency, JavaScript for developer-friendly scripts) in 2017; Grafana Labs acquired k6 in 2021, integrating load tests directly with Prometheus and Grafana dashboards (Chapters 3–4).</li>
  <li><strong>March 2024 — Core Web Vitals update:</strong> Google replaced First Input Delay (FID) with <strong>Interaction to Next Paint (INP)</strong> to measure responsiveness across a user's entire page visit (Chapter 11).</li>
</ul>

<h3>8. How this course fits beside neighbouring courses — and what you need first</h3>
<p>Many learners wonder: <em>"I already took Observability, PostgreSQL, Redis, or System Design — does this course repeat them?"</em> No. Each course owns a distinct lens:</p>
<table>
  <thead>
    <tr><th>Neighbouring course</th><th>What that course teaches</th><th>What THIS course adds</th></tr>
  </thead>
  <tbody>
    <tr><td><a href="/courses/observability-monitoring">Observability &amp; Monitoring</a></td><td>How to instrument and collect metrics, logs, and traces in production (Ch 4–5).</td><td>How to <strong>drive load deliberately</strong> and read those metrics under stress to pinpoint saturation.</td></tr>
    <tr><td><a href="/courses/postgresql">PostgreSQL</a></td><td>How B-tree indexes, <code>EXPLAIN</code>, MVCC, and connection pools work.</td><td>How to find which SQL query dominates total load time via <code>pg_stat_statements</code> (PostgreSQL query-time tracker), fix <strong>N+1 queries</strong> (1 list query + N extra queries in a loop), and size pools by measurement (Ch 8).</td></tr>
    <tr><td><a href="/courses/redis">Redis</a></td><td>Caching patterns (cache-aside, TTL, stampede protection).</td><td>Measuring cold vs warm cache hit ratios and end-to-end p95 impact across the full request path (Ch 9).</td></tr>
    <tr><td><a href="/courses/system-design">System Design in Practice</a></td><td>Back-of-the-envelope capacity estimates and architecture trade-offs on paper.</td><td>Validating estimates on real machines with breakpoint tests and turning measurements into capacity plans (Ch 12).</td></tr>
    <tr><td><a href="/courses/testing">Testing</a></td><td>Functional correctness: does feature X return the right answer for 1 user?</td><td>Non-functional behaviour: does feature X stay fast and stable for 200 concurrent users?</td></tr>
    <tr><td><a href="/courses/van-hanh-he-thong-lon">Operating Systems at Scale</a> · <a href="/courses/ddos-protection">DDoS Protection</a> · <a href="/courses/seo-analytics">SEO &amp; Analytics</a></td><td>Peak-day operations, defending against malicious traffic floods, and deep SEO/Core Web Vitals optimisation <em>(you will study these in depth in their dedicated courses)</em>.</td><td>Hands-on lawful load testing, profiling, and backend/frontend performance tuning on systems you own.</td></tr>
  </tbody>
</table>

<p><strong>Prerequisites (and why you can still start from zero):</strong> You will get the most out of this course if you have built and deployed a basic API (<a href="/courses/nodejs">Node.js</a> or <a href="/courses/spring-boot">Spring Boot</a>) with <a href="/courses/postgresql">PostgreSQL</a>, and know basic <a href="/courses/docker">Docker</a> and <a href="/courses/linux-bash">Linux &amp; Bash</a>. Helpful companions are <a href="/courses/observability-monitoring">Observability &amp; Monitoring</a>, <a href="/courses/redis">Redis</a>, and <a href="/courses/testing">Testing</a>. Still, every concept used in this course is explained from scratch when it appears — links to other courses are optional deep dives, never missing foundations.</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">Before</span><div class="lz-nbody"><div class="lz-ntitle">Foundations you can build on</div><div class="lz-nsub"><a href="/courses/nodejs">Node.js</a> (or <a href="/courses/spring-boot">Spring Boot</a>) · <a href="/courses/postgresql">PostgreSQL</a> · <a href="/courses/docker">Docker</a> · <a href="/courses/linux-bash">Linux &amp; Bash</a> · <a href="/courses/observability-monitoring">Observability</a>. Related roadmaps: <a href="/roadmap/backend">/roadmap/backend</a>, <a href="/roadmap/nodejs">/roadmap/nodejs</a>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">Now</span><div class="lz-nbody"><div class="lz-ntitle">This course — Section 0 + 14 chapters from zero to production report</div><div class="lz-nsub">Section 0 (Setup &amp; safety) → Ch 1–2 (Measuring right &amp; workload models) → Ch 3–5 (k6, JMeter, Gatling) → Ch 6–7 (Profiling Node.js &amp; Java) → Ch 8–11 (PostgreSQL, Cache/CDN, Linux/Docker, Core Web Vitals) → Ch 12–14 (Capacity planning, Interviews, Capstone).</div></div></div>
  <div class="lz-node"><span class="lz-badge">Next</span><div class="lz-nbody"><div class="lz-ntitle">Where to go after mastering load testing</div><div class="lz-nsub">You will study peak-day operations in <a href="/courses/van-hanh-he-thong-lon">Operating Systems at Scale</a>, malicious flood defence in <a href="/courses/ddos-protection">DDoS Protection</a>, incident drills in <a href="/courses/incident-response">Incident Response</a>, and autoscaling in <a href="/courses/kubernetes">Kubernetes</a>. Roadmaps: <a href="/roadmap/devops">/roadmap/devops</a>, <a href="/roadmap/qa">/roadmap/qa</a>, <a href="/roadmap/system-design">/roadmap/system-design</a>.</div></div></div>
</div>

<h3>9. Real industry engineering &amp; what you can do after this course</h3>
<p>Real companies do not treat performance as magic — they measure, find the bottleneck, change the architecture, and publish before/after numbers. A concrete, publicly documented example is <strong>Discord</strong> (official engineering blog, 06/03/2023): by early 2022 Discord ran 177 Cassandra nodes and saw noisy tail latency; after migrating to 72 ScyllaDB nodes (May 2022) and writing Rust data services with <em>request coalescing</em> (merging duplicate concurrent reads), Discord reduced p99 latency for reading historical messages from <strong>40–125 ms down to 15 ms</strong>, and message writes from <strong>5–70 ms down to 5 ms</strong> (and rewrote their data migrator in Rust so migration finished in ~9 days instead of an initial 3-month estimate). On the methodology side, Google SRE standardised the Four Golden Signals so every service team tracks latency, traffic, errors, and saturation consistently.</p>
<p><strong>What you will be able to do (and which roles use this):</strong></p>
<ul>
  <li><strong>Backend Developer (Node.js / Spring Boot):</strong> Diagnose slow endpoints with CPU flame graphs (Ch 6) and <code>pg_stat_statements</code> (Ch 8), eliminate N+1 queries (Ch 8), tune connection pools, and ship a verifiable before/after performance PR.</li>
  <li><strong>SRE (Site Reliability Engineer) / DevOps:</strong> Turn SLOs into automated CI performance gates, plan headroom for peak seasons (flash sales, university enrolment), and catch container CPU throttling or memory leaks before production crashes.</li>
  <li><strong>Performance Engineer / QA Performance Tester:</strong> Design realistic open-model k6/JMeter/Gatling test plans from production access logs and write decision-ready performance sign-off reports.</li>
</ul>

<h3>10. What if... and the attacker's angle (plus lawful load testing)</h3>
<p><strong>What if</strong> you skip load testing and simply double your VPS RAM and CPU before launch? If your bottleneck is a synchronous function blocking Node.js's single event loop (like Demo 1), adding 8 more CPU cores gives you <strong>zero</strong> extra speed on a single Node process! If your bottleneck is a row lock in PostgreSQL, bigger hardware only lets requests collide faster.</p>
<p><strong>The attacker's angle (asymmetric resource exhaustion):</strong> An attacker does not need a giant botnet to knock down an unmeasured API. They simply probe your endpoints to find the single "most expensive" route — an unindexed search, a heavy PDF/export report, or a synchronous password hash — and send a trickle of requests to saturate your CPU or cause <strong>connection pool starvation</strong> (holding all finite DB connections so lightweight routes queue — Chapter 8), taking down your entire site (just as 16 requests to <code>/api/search</code> slowed down <code>/api/rooms</code> in Demo 1). You will study defending against malicious floods in <a href="/courses/ddos-protection">DDoS Protection</a>.</p>
<div class="callout danger"><p><strong>Legal &amp; safety rule (non-negotiable):</strong> Only load test systems <strong>you own</strong> or where you have <strong>explicit written permission</strong>. Pointing <code>ab</code> or <code>k6</code> at someone else's website — even your university portal or a friend's site — can look identical to a Denial-of-Service attack and violate both provider terms and law. Every demo in this course targets <code>127.0.0.1</code> (localhost) or your own isolated staging stack (details in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-2-an-toan">Lesson 0.2</a>).</p></div>

<h3>11. Course-wide capstone project: LabFlow under enrolment-day load</h3>
<p>You learn performance by measuring and fixing a real system, not by reading slides. Across <strong>Section 0 + 14 chapters</strong>, every unit from Section 0 through Chapter 13 ends with a <strong>Project Milestone (🛠)</strong> applied to one running API. The default capstone is <strong>"LabFlow under lab-registration opening day"</strong> — testing 5 real flows (room listing, search, booking write, login, and usage report): setting SLOs, writing load scripts, recording baseline numbers, finding the top bottleneck, making one measured change per milestone, and assembling a complete before/after performance report plus a CI smoke gate in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-14-1-moc">Chapter 14</a>.</p>
<p>You can follow LabFlow or pick one of these variants (or propose your own project):</p>
<ol>
  <li><strong>LabFlow (Default):</strong> University lab-room booking API during the 07:00 enrolment surge (read + search + write contention on hot slots).</li>
  <li><strong>Mini E-Commerce Flash Sale:</strong> Product listing, search, cart, and limited-stock checkout under sudden spike traffic.</li>
  <li><strong>Event Ticketing / Clinic Appointment Opening:</strong> High-concurrency slot reservation with strict double-booking prevention.</li>
  <li><strong>Online Exam Submission Platform:</strong> Reading quiz papers plus a synchronized burst of submissions in the final 2 minutes.</li>
  <li><strong>Community Blog &amp; Content API (like cuongthai.com):</strong> Feed listing, full-text search, media caching, and rate-limited AI endpoints.</li>
  <li><strong>Custom Project (Your Choice):</strong> Bring your project team project or personal API — as long as it has at least 4–5 HTTP endpoints and a PostgreSQL database you control locally.</li>
</ol>
<div class="note-ct"><p><strong>Action before moving on:</strong> Pick your capstone topic from the list above (or write down your own API) and register it as your course-long project so every Milestone from Section 0 through Chapter 14 builds a single portfolio-ready performance report you can show in interviews.</p></div>

<h3>How teams do this at work</h3>
<p>In a real software company (including outsourcing teams or product startups), load testing is never "someone randomly running <code>ab</code> against production at 14:00":</p>
<ul>
  <li><strong>Written test plan &amp; approval:</strong> Before a major release or campaign, an engineer writes a 1-page plan stating target endpoints, traffic mix (pulled from nginx/analytics logs), pass/fail thresholds derived from SLOs, stop conditions, and who signed off.</li>
  <li><strong>Staging first, advance notice always:</strong> Load tests run on a dedicated staging environment with realistic data volume (not 50 seed rows) and a heads-up in the team channel so nobody mistakes the test for a real outage.</li>
  <li><strong>Before/after report to Tech Lead:</strong> Every optimisation PR attaches the exact test script, commit SHA, environment specs, and a table showing baseline vs after (RPS, p50, p95, p99, error rate, CPU/DB utilisation).</li>
  <li><strong>CI smoke guard &amp; release tracking:</strong> Lightweight smoke performance tests run in CI on PRs to catch obvious regressions (such as an accidental <strong>N+1 query</strong> — firing N extra DB queries inside a loop, Chapter 8), while full load runs happen on schedule before releases.</li>
</ul>

<h3>What interviewers will ask</h3>
<p>Performance questions appear in almost every backend, SRE, and QA interview. Notice how depth scales by experience level (technical terms previewed below are taught hands-on in Chapters 1–11):</p>
<ol>
  <li><strong>[Intern / Fresher] "Your API feels slow in production — what do you do first?"</strong><br/>
    <em>Model answer:</em> "I do not guess or immediately rewrite code. First I define what 'slow' means using numbers: check p95/p99 latency, error rate, and traffic (RPS) per endpoint to isolate whether everything is slow or just one route. Next I check saturation across layers (Node <strong>event loop lag</strong> — how late queued callbacks run when blocked, Ch 6 — plus CPU, DB slow queries and connection pool, and external calls), reproduce or profile the bottleneck, make one targeted fix, and measure before vs after."<br/>
    <em>Follow-up "why":</em> "Why check p95/p99 instead of average latency?" (Because averages dilute rare slow requests behind thousands of fast ones — and remember never to average percentiles across endpoints or servers.)<br/>
    <em>Common mistake:</em> Jumping straight to "I would add Redis caching" or "upgrade the server" before knowing where time is actually spent.</li>
  <li><strong>[Intern / Fresher] "What is the difference between throughput and latency, and can one go up while the other gets worse?"</strong><br/>
    <em>Model answer:</em> "Throughput is how many requests complete per second (RPS); latency is how long one request takes. Yes — as concurrency rises near saturation, throughput may still edge up slightly or plateau while queueing causes latency (especially p99) to explode, just like adding more diners to a full pho shop."<br/>
    <em>Follow-up "why":</em> "What happens if concurrency keeps rising past saturation?" (Queues grow unbounded, timeouts fire, retries amplify load, and useful throughput can even drop.)<br/>
    <em>Common mistake:</em> Saying "higher throughput always means lower latency."</li>
  <li><strong>[1–2 years] "A single request takes ~5 ms on your laptop, yet under 20 concurrent users an unrelated fast endpoint slows down over 100× at p99 compared to when it ran alone with 1 user (as in Demo 1). Why?"</strong><br/>
    <em>Model answer:</em> "They share a contended resource. In Node.js, a synchronous CPU-heavy task on one route blocks the single event loop for all routes; in any backend, a slow query holding DB connections can cause <strong>connection pool starvation</strong> (exhausting the shared pool so even lightweight endpoints sit waiting for a connection — Ch 8)."<br/>
    <em>Follow-up "why":</em> "How would you confirm which shared resource is guilty?" (Check event loop lag and a CPU profile/flame graph for Node.js — Ch 6; or check pool wait time and <code>pg_stat_activity</code>, PostgreSQL's live view of active and waiting queries — Ch 8.)<br/>
    <em>Common mistake:</em> Looking only at the code of the fast endpoint that became slow, instead of checking what else was running at the same time.</li>
  <li><strong>[3+ years] "Product quotes 'every 100 ms slower costs 1% revenue' and asks you to cut API latency in half this sprint. How do you respond?"</strong><br/>
    <em>Model answer:</em> "I acknowledge latency affects user experience, but clarify that the 100 ms / 1% figure is not a universal law across products. I propose measuring our current end-to-end breakdown (frontend, network, API, DB) against user drop-off and SLOs first, identifying where the biggest latency milliseconds actually live, and prioritizing the highest-ROI bottleneck with a clear before/after target."<br/>
    <em>Follow-up "why":</em> "What if the API is already 40 ms while the browser spends 2.5 seconds downloading and parsing JavaScript?" (Cutting API latency in half saves only 20 ms — invisible to the user — whereas fixing frontend JS bundle size and <strong>LCP</strong> — Largest Contentful Paint, when main page content renders, Ch 11 — moves the real needle.)<br/>
    <em>Common mistake:</em> Blindly accepting an arbitrary speed target without checking whether backend API latency is even the dominant slice of user wait time.</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Run Demo 1 on your own machine: <code>node chay/perf-0-8-bat-dau-tai-day/01-quan-pho-va-nut-that.mjs</code>. Note the ratio between 1-user p99 and 20-user p99 on <code>/api/search</code>, and notice how much <code>/api/rooms</code> p99 rises during the mixed lunchtime run compared to when it ran alone with 1 user.</li>
<li>Run Demo 2: <code>node chay/perf-0-8-bat-dau-tai-day/02-do-truoc-sua-sau.mjs</code>. Record your machine's 5-round median RPS and p95 for all three modes (<code>baseline</code>, <code>wrong-guess</code>, <code>real-fix</code>).</li>
<li>In Demo 1 (<code>01-quan-pho-va-nut-that.mjs</code>), temporarily change the <code>20</code> concurrency test to <code>40</code>, re-run, and observe what happens to RPS vs p99 (then revert the change).</li>
<li>Write down your chosen capstone project (LabFlow or a variant) and list 3 concrete endpoints you want to measure, plus one sentence explaining which layer you <em>suspect</em> might bottleneck first (and remind yourself to verify it by measurement later).</li>
</ol>
<pre><code class="language-bash">node chay/perf-0-8-bat-dau-tai-day/01-quan-pho-va-nut-that.mjs
node chay/perf-0-8-bat-dau-tai-day/02-do-truoc-sua-sau.mjs
node chay/perf-0-8-bat-dau-tai-day/03-ab-kiem-chung.mjs</code></pre>
<p><strong>Done when:</strong> All three scripts exit with code 0 and zero errors on your machine, you have recorded your own 5-round median before/after RPS and p95 numbers from Demo 2 (seeing <code>real-fix</code> beat <code>wrong-guess</code> by multiple times while <code>wrong-guess</code> stays near 1.0×), and you have written down your capstone topic with 3 target endpoints.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Throughput (RPS)</span><span class="v">The number of requests or units of work a system completes per second.</span></div>
  <div class="kv"><span class="k">Latency</span><span class="v">The total time from when a client sends a request until it receives the response (queue wait + processing time).</span></div>
  <div class="kv"><span class="k">Percentile (p50, p95, p99)</span><span class="v">The latency value at the 50th, 95th, or 99th percent position after sorting; p99 exposes the slow tail that averages hide, and percentiles must never be averaged across groups.</span></div>
  <div class="kv"><span class="k">Bottleneck</span><span class="v">The single most constrained resource or step limiting the overall throughput of a system.</span></div>
  <div class="kv"><span class="k">Saturation</span><span class="v">The state where a resource cannot keep up with incoming work, causing queues and latency to climb steeply.</span></div>
  <div class="kv"><span class="k">Closed vs Open workload model</span><span class="v">Closed waits for each reply before sending the next request (risking coordinated omission); open sends requests on a fixed schedule regardless of slowness.</span></div>
  <div class="kv"><span class="k">Baseline &amp; SLO</span><span class="v">Baseline is the initial measurement before changes; SLO (Service Level Objective) is the measurable target (e.g., p95 under 200 ms, errors under 1%).</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>Performance boils down to four pho-shop quantities: <strong>throughput</strong> (bowls/min), <strong>latency</strong> (wait + cook time), <strong>bottleneck</strong> (the jammed station), and <strong>saturation</strong> (the queue out the door).</li>
  <li>Testing with 1 user on localhost proves correctness, not capacity — Demo 1 (with the server in its own process) showed <code>/api/search</code> p99 jumping ~59× under 20 concurrent users and dragging <code>/api/rooms</code> p99 up over 100× compared to running alone with 1 user.</li>
  <li>Compute percentiles by sorting latencies first, and <strong>never average or add p99 across endpoints or servers</strong>; know the difference between closed models (risking coordinated omission) and open models.</li>
  <li>Major real-world collapses (HealthCare.gov 2013, Pokemon Go 2016, Ticketmaster 2022) and small-VPS incidents (<code>cuongthai.com</code> OOM exit 137 and Cloudflare 524 timeouts) show why pre-launch load tests, waiting rooms, and isolated measurements are essential.</li>
  <li>Demo 2 (median of 5 interleaved warmed-up rounds) proved the golden rule: fixing a guessed spot moved RPS by <code>1.01×</code>, while fixing the measured bottleneck multiplied RPS by <strong>3.6×</strong> and cut p95 by 5×. Always measure first, change one thing, and measure again.</li>
  <li>Load test only systems you own or have written permission to test; every local experiment in this course targets <code>127.0.0.1</code>.</li>
</ul>

<h3>📚 Full reading list</h3>
<p>Recommended books (no external link needed — look them up by title and author): <strong>Systems Performance</strong> (Brendan Gregg) and <strong>The Art of Capacity Planning</strong> (John Allspaw). Official online references:</p>
<a class="link-card" href="https://grafana.com/docs/k6/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Grafana k6 Official Documentation</span><span class="lc-sub">Primary reference for writing JavaScript load tests, scenarios, executors, and CI thresholds used in Chapters 3–4.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/monitoring-distributed-systems/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book — Monitoring Distributed Systems</span><span class="lc-sub">Original source of the Four Golden Signals (latency, traffic, errors, saturation).</span></span>
</a>
<a class="link-card" href="https://www.brendangregg.com/usemethod.html" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Brendan Gregg — The USE Method</span><span class="lc-sub">Systematic checklist (Utilization, Saturation, Errors, ~2012) for finding host and resource bottlenecks fast.</span></span>
</a>
<a class="link-card" href="https://www.brendangregg.com/flamegraphs.html" target="_blank" rel="noopener">
  <span class="lc-ico">🔥</span>
  <span class="lc-body"><span class="lc-title">Brendan Gregg — Flame Graphs</span><span class="lc-sub">How to read flame graphs (invented ~2011) to pinpoint exact hot functions under load.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/en/learn/getting-started/profiling" target="_blank" rel="noopener">
  <span class="lc-ico">🟢</span>
  <span class="lc-body"><span class="lc-title">Node.js Learn — Profiling Node.js Applications</span><span class="lc-sub">Official guide to built-in V8 CPU profiling (<code>--prof</code>, <code>--cpu-prof</code>) for Node.js backends.</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/pgbench.html" target="_blank" rel="noopener">
  <span class="lc-ico">🐘</span>
  <span class="lc-body"><span class="lc-title">PostgreSQL Docs — pgbench</span><span class="lc-sub">Official reference for running real SQL load benchmarks against PostgreSQL.</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/pgstatstatements.html" target="_blank" rel="noopener">
  <span class="lc-ico">🔍</span>
  <span class="lc-body"><span class="lc-title">PostgreSQL Docs — pg_stat_statements</span><span class="lc-sub">How to rank queries by total execution time under load instead of guessing which SQL is slow.</span></span>
</a>
<a class="link-card" href="https://github.com/brettwooldridge/HikariCP/wiki/About-Pool-Sizing" target="_blank" rel="noopener">
  <span class="lc-ico">🏊</span>
  <span class="lc-body"><span class="lc-title">HikariCP Wiki — About Pool Sizing</span><span class="lc-sub">Classic explanation of why making a database connection pool too large actually slows down your API.</span></span>
</a>
<a class="link-card" href="https://httpd.apache.org/docs/2.4/programs/ab.html" target="_blank" rel="noopener">
  <span class="lc-ico">🛠️</span>
  <span class="lc-body"><span class="lc-title">Apache HTTP Server Docs — ab (ApacheBench)</span><span class="lc-sub">Flags and output meaning for the <code>ab</code> CLI tool used in Demo 3.</span></span>
</a>
<a class="link-card" href="https://discord.com/blog/how-discord-stores-trillions-of-messages" target="_blank" rel="noopener">
  <span class="lc-ico">💬</span>
  <span class="lc-body"><span class="lc-title">Discord Engineering — How Discord Stores Trillions of Messages (2023)</span><span class="lc-sub">Real production case study: cutting historical read p99 from 40–125 ms to 15 ms with measured changes.</span></span>
</a>
<div class="note-ct"><p><strong>Next up:</strong> <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-9-bat-dau-hoc-xong">Start here (2/2)</a> breaks down the four career roles, maps the full course workflow (Section 0 + 14 chapters), and lays out the golden rule of one change per measurement.</p></div>
</div>

<div class="ml-vi">
<span class="eyebrow">Mục 0 · Bắt đầu tại đây (1/2) · Hiệu năng bằng lời đời thường</span>
<h2>Trước bài test tải đầu tiên, hãy hiểu vì sao app chạy nhanh vẫn sập — và vì sao đoán mò không bao giờ sửa được</h2>
<p class="lead">Bạn viết xong một API bằng Express hay Spring Boot, mở Postman trên laptop, bấm Send và thấy <code>200 OK</code> màu xanh chỉ mất 8 ms. Cảm giác rất mượt. Rồi ngày ra mắt tới — sinh viên ùa vào đăng ký phòng lab lúc 07:00 sáng, hoặc một bài viết bất ngờ lên xu hướng — và trang web đứng hình, bắn lỗi 502/524 rồi rớt kết nối hàng loạt. Bài này là cánh cửa mở đầu khoá học: bằng lời đời thường, bạn sẽ hiểu hiệu năng và kiểm thử tải (load testing) thật sự là gì, những lần ra mắt nổi tiếng đã sập vì tải ra sao, lịch sử và vị trí của lĩnh vực này trong ngành, tự tay chạy phép đo thật ngay trên máy mình, và nhìn tận mắt vì sao không đo thì mọi tối ưu chỉ là đoán mò.</p>
<p>Bài này và <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-9-bat-dau-hoc-xong">Bắt đầu tại đây (2/2)</a> đi thành một cặp mở khoá. Ở đây ta dựng bức tranh tư duy, mổ xẻ các vụ sập thật và cách làm ở công ty lớn, chứng minh quy luật cốt lõi bằng số đo chạy thật và chọn dự án xuyên suốt khoá. Bài tiếp theo sẽ phân tích sâu hơn các vị trí nghề nghiệp, bản đồ chi tiết Mục 0 + 14 chương và lịch học theo tuần.</p>

<h3>1. Quán phở giờ trưa: sáu hình ảnh đời thường giải thích trọn ngành hiệu năng</h3>
<p>Khoan đụng tới định nghĩa học thuật. Hãy tưởng tượng một quán phở ngay cổng trường đại học lúc 12:00 trưa. Lúc 10:00 sáng quán vắng, một sinh viên bước vào gọi bát tái chín, chờ 30 giây là có bát. Chủ quán rất tự tin: <em>"Phục vụ một bát chỉ mất 30 giây — quán mình nhanh lắm!"</em></p>
<p>Tới đúng 12:00 trưa, ba mươi sinh viên cùng ùa vào trong một phút. Quán chỉ có <strong>một nồi nước dùng</strong> và <strong>một đầu bếp đứng trụng phở</strong>, tốc độ tối đa là 30 giây một bát (tức 2 bát/phút). Ngay lập tức, mọi hiện tượng khó hiểu nhất của hiệu năng phần mềm (performance) đều hiện ra ngay trước mắt bạn:</p>
<div class="kv-grid">
  <div class="kv"><span class="k">Throughput (thông lượng — số bát mỗi phút)</span><span class="v">Lượng công việc hệ thống hoàn thành trong một đơn vị thời gian. Với web API, đơn vị là <strong>RPS</strong> (requests per second — số yêu cầu mỗi giây). Dù 100 khách đứng ngoài cửa, quán phở đó vẫn chỉ ra tối đa 2 bát/phút.</span></div>
  <div class="kv"><span class="k">Latency (độ trễ — khách chờ bao lâu)</span><span class="v">Tổng thời gian từ lúc khách gọi tới khi bát phở đặt xuống bàn — bằng <em>thời gian xếp hàng chờ</em> cộng <em>thời gian nấu</em>. Khách thứ 20 phải chờ tới 10 phút (20 × 30 giây) dù bản thân bát phở của họ vẫn chỉ mất 30 giây để trụng.</span></div>
  <div class="kv"><span class="k">Bottleneck (nút thắt — bếp nào nghẽn)</span><span class="v">Công đoạn chậm nhất giới hạn năng suất của cả quán. Khi đầu bếp đứng nồi nước dùng đã làm hết công suất, mua thêm 20 cái bàn hay thuê thêm 3 người thu ngân cũng KHÔNG làm tăng thêm được bát phở nào.</span></div>
  <div class="kv"><span class="k">Queue &amp; Saturation (hàng đợi &amp; bão hoà)</span><span class="v">Khi lượng khách vào chạm hoặc vượt trần 2 bát/phút, hàng người xếp dài ra ngoài cửa. Quán đã <strong>bão hoà</strong>: thông lượng đứng im còn thời gian chờ vọt lên chóng mặt; khách sốt ruột bỏ về (timeout — hết giờ chờ) hoặc gọi giục thêm lần nữa (retry — gửi lại, làm hàng càng dài).</span></div>
  <div class="kv"><span class="k">Tail latency — p99 (khách xui nhất trong 100 người)</span><span class="v">Thời gian chờ trung bình có thể trông rất đẹp, nhưng cứ 100 khách lại có 1 khách chờ lâu gấp chục lần vì rơi đúng lúc bếp phải châm nước dùng hay kẹt sau một bàn đi nhóm đông. Chính nhóm "đuôi chậm" này mới là người chê quán 1 sao.</span></div>
  <div class="kv"><span class="k">Load testing (kiểm thử tải — buổi tổng duyệt trước khai trương)</span><span class="v">Mời sẵn 50 khách thử tới ăn trước ngày khai trương để phát hiện nồi nước dùng bị nghẽn ở mốc 20 khách — thay vì đợi sáng khai trương thật mới để khách thật chứng kiến quán vỡ trận.</span></div>
</div>

<p>Giờ hãy đặt mô hình quán phở đó lên đúng đường đi của một request trên hệ thống thật <code>cuongthai.com</code> (Cloudflare → nginx → Docker trên một VPS 6 GB RAM chạy Next.js, Express + TypeScript, PostgreSQL qua Prisma và Redis, ảnh/video để trên Cloudflare R2):</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">1. Trình duyệt &amp; Cloudflare (Biên mạng)</span><span class="lz-v">Con đường và cửa quán. Phát tệp tĩnh đã cache cực nhanh, nhưng sẽ cắt ngang bất kỳ request nào chờ máy chủ gốc quá ~100–125 giây bằng lỗi HTTP 524.</span></div>
  <div class="lz-layer"><span class="lz-k">2. nginx (Reverse proxy — máy chủ chuyển tiếp)</span><span class="lz-v">Nhân viên đón khách và chuyển đơn sang Next.js hoặc Express. Giữ kết nối tái sử dụng (keep-alive), nén dữ liệu, hoặc có thể vô tình nuốt mất header <code>Cache-Control</code> nếu cấu hình sai.</span></div>
  <div class="lz-layer"><span class="lz-k">3. Node.js / Spring Boot (Tầng ứng dụng)</span><span class="lz-v">Đầu bếp chế biến món. Ở Node.js, chỉ có một vòng lặp sự kiện (event loop) dùng chung; một hàm đồng bộ chạy chậm sẽ bắt mọi khách đứng sau phải chờ theo.</span></div>
  <div class="lz-layer"><span class="lz-k">4. Redis &amp; Connection Pool (Bộ đệm &amp; Bể kết nối)</span><span class="lz-v">Nguyên liệu thái sẵn (cache) và số khay bưng đồ có hạn (bể kết nối CSDL). Ít khay quá thì bếp rảnh vô ích; nhồi quá nhiều khay cùng lúc thì đầu bếp va vào nhau càng chậm hơn.</span></div>
  <div class="lz-layer"><span class="lz-k">5. PostgreSQL &amp; Hệ điều hành / Đĩa VPS</span><span class="lz-v">Kho nguyên liệu và bếp chính. Một câu SQL thiếu chỉ mục (index) quét cả bảng, tranh chấp khoá (lock), hay VPS 6 GB cạn RAM bị OOM killer giết (exit 137) sẽ làm sập cả dây chuyền.</span></div>
</div>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/observability-monitoring/learn?lessonSlug=obs-4-2-trung-binh-noi-doi">Observability 4.2 — Trung bình là một lời nói dối</a> và <a href="/courses/api-design/learn?lessonSlug=api-8-2-mot-may">API Design 8.2 — Đo API của bạn</a>: bạn đã thấy vì sao con số trung bình che mất đuôi chậm và đã chạy một phép đo nhanh trên một máy chủ cho LabFlow. Khoá này đi sâu hơn hẳn: biến hiệu năng thành một quy trình kỹ thuật trọn vẹn — thiết kế mô hình tải sát thực tế, dùng profiler soi tận dòng code/câu SQL dưới tải, tách rõ nút thắt từng tầng và dựng chốt chặn trong CI.</p></div>

<h3>2. Nhìn tận mắt (Demo 1): 1 khách thấy ~5 ms, 20 khách vào là nghẽn lây cả quán</h3>
<p>Lý thuyết suông rất mau quên, nên ta chứng minh hiệu ứng quán phở ngay trên máy của bạn. Chương trình Node.js nhỏ dưới đây (không cần cài gói ngoài, mở cổng cục bộ <code>127.0.0.1:19701</code>) tự tách HTTP server sang một <strong>tiến trình con riêng</strong> (<code>--server</code>) để server có vòng lặp sự kiện (event loop) độc lập, không chạy chung event loop với bộ phát tải <code>fetch</code>. Server mô phỏng hai endpoint của LabFlow: <code>/api/rooms</code> (rất nhẹ, trả danh sách phòng dựng sẵn) và <code>/api/search</code> (lỗi rất hay gặp ở đồ án sinh viên: mỗi request đều sao chép sâu, lọc và sắp xếp đồng bộ mảng 6.000 lượt đặt phòng ngay trên event loop). Tiến trình cha tạo tải theo <strong>mô hình đóng</strong>, lần lượt bắn 1 khách, 20 khách, rồi kịch bản giờ trưa pha trộn (16 khách tìm kiếm cùng lúc 4 khách chỉ xem danh sách phòng).</p>

<div class="callout ok"><p><strong>Ba thuật ngữ sẽ gặp suốt khoá học (nhìn qua hình ảnh quán phở):</strong><br/>
• <strong>Mô hình tải đóng (closed workload model):</strong> Số khách cố định — khách mới chỉ gọi bát tiếp theo khi khách cũ đã ăn xong. Bếp chậm lại thì nhịp gọi món cũng tự chậm theo (vòng lặp trong Demo 1 và công cụ <code>ab</code> chạy theo kiểu này).<br/>
• <strong>Mô hình tải mở (open workload model):</strong> Khách tới theo đồng hồ (ví dụ cứ đúng 12:00 là 30 người/phút bước vào) bất chấp quán đang làm chậm hay kẹt bếp. Web công khai và các đợt mở bán vé/flash sale hoạt động theo mô hình này (học kỹ ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-2-mo-dong">Bài 2.2</a>).<br/>
• <strong>Coordinated omission (bỏ sót có phối hợp / đo thiếu hàng đợi):</strong> Vì công cụ mô hình đóng chờ phản hồi chậm xong mới gửi tiếp, tải vô tình tự giảm xuống mỗi khi server khựng — khiến phép đo <em>bỏ sót những lần chờ lâu</em> mà người dùng thật phải gánh (học kỹ ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-5-coordinated-omission">Bài 1.5</a>).</p></div>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-0-8-bat-dau-tai-day/01-quan-pho-va-nut-that.mjs (phần lõi)</span>
<span class="tok-comment">// Chạy thật: node chay/perf-0-8-bat-dau-tai-day/01-quan-pho-va-nut-that.mjs</span>
import http from 'node:http';
import { spawn } from 'node:child_process';
import { performance } from 'node:perf_hooks';

const PORT = 19701;
<span class="tok-comment">// Tiến trình con (--server) chạy HTTP server với event loop riêng biệt:</span>
function heavySearch(keyword) {
  <span class="tok-comment">// Lỗi hay gặp: clone + lọc + sắp xếp mảng lớn đồng bộ ngay trên event loop của server</span>
  const copy = JSON.parse(JSON.stringify(bookings));
  const matched = copy
    .filter((b) =&gt; b.note.toLowerCase().includes(keyword) || b.roomCode.toLowerCase().includes(keyword))
    .sort((a, b) =&gt; b.id - a.id);
  return { total: matched.length, top5: matched.slice(0, 5) };
}

<span class="tok-comment">// Tiến trình cha phát tải theo mô hình đóng: N worker, mỗi worker chờ xong mới gửi request tiếp</span>
async function runClosedLoad(path, concurrency, totalRequests) {
  let issued = 0, errors = 0;
  const latencies = [];
  const startAll = performance.now();
  async function worker() {
    while (true) {
      const idx = issued++;
      if (idx &gt;= totalRequests) break;
      const t0 = performance.now();
      const res = await fetch(&#96;http://127.0.0.1:&#36;{PORT}&#36;{path}&#96;);
      await res.text();
      latencies.push(performance.now() - t0);
    }
  }
  await Promise.all(Array.from({ length: concurrency }, () =&gt; worker()));
  return summarize(latencies, totalRequests, (performance.now() - startAll) / 1000, errors);
}</code></pre>
<p>Số đo thật trên máy soạn (macOS arm64, Node 26.8.1), một lần chạy — máy bạn sẽ cho con số khác nhưng quy luật y hệt. Lưu ý: dù server đã được tách sang tiến trình con riêng (khác event loop với bộ phát tải), cả hai tiến trình vẫn dùng chung CPU và mạng loopback trên cùng một laptop — đây là mô phỏng nhanh cục bộ; tới <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-3-cai-lab">Bài 0.3</a> ta sẽ tách hẳn máy phát tải riêng:</p>
<div class="out">=== Demo 1: Quan pho gio vang vs gio trua (server tien trinh rieng, mo hinh dong, 127.0.0.1:19701) ===
1 khach  -&gt; /api/rooms           | RPS:   657.0 | TB:    1.5 ms | p50:    1.6 ms | p95:    1.7 ms | p99:    1.9 ms | loi: 0
1 khach  -&gt; /api/search          | RPS:   208.3 | TB:    4.8 ms | p50:    4.7 ms | p95:    5.2 ms | p99:    5.6 ms | loi: 0
20 khach -&gt; /api/search          | RPS:   298.8 | TB:   60.9 ms | p50:   34.4 ms | p95:  318.2 ms | p99:  330.3 ms | loi: 0
Gio trua -&gt; /api/search (16)     | RPS:   311.2 | TB:   46.5 ms | p50:   44.8 ms | p95:   93.0 ms | p99:   93.5 ms | loi: 0
Gio trua -&gt; /api/rooms  (4)      | RPS:   184.0 | TB:   21.7 ms | p50:    2.0 ms | p95:   99.7 ms | p99:  195.2 ms | loi: 0</div>

<p>Đọc kỹ 5 dòng output thật ở trên — ba bài học đắt giá hiện ra ngay:</p>
<ol>
  <li><strong>Với 1 khách, <code>/api/search</code> trung bình chỉ mất 4,8 ms (<code>p99: 5,6 ms</code>).</strong> Sinh viên nào bấm Postman thấy ~5 ms cũng yên tâm đóng task và báo nhóm "xong rồi, nhanh lắm".</li>
  <li><strong>Với 20 khách bấm cùng lúc, thông lượng tăng khiêm tốn (208,3 → 298,8 RPS) nhưng p95 nhảy vọt ~61 lần (5,2 → 318,2 ms) và p99 nhảy ~59 lần (5,6 → 330,3 ms).</strong> Vòng lặp sự kiện duy nhất của tiến trình server Node.js đã chạm trần; phần lớn thời gian request chỉ nằm xếp hàng chờ nhau.</li>
  <li><strong>Chết lây sang endpoint không liên quan:</strong> Nhìn dòng cuối cùng. Khi 16 khách đang gọi <code>/api/search</code>, 4 khách chỉ mở trang <code>/api/rooms</code> (vốn siêu nhẹ, p99 chỉ <code>1,9 ms</code> lúc chạy một mình với 1 khách) bỗng bị kéo p99 vọt lên <code>195,2 ms</code> — <strong>chậm hơn 100 lần</strong> (~103× so với lúc chỉ 1 khách chạy riêng lẻ; lưu ý đây là so giữa hai điều kiện khác nhau: 1 khách đơn lẻ vs 4 khách chạy lẫn với 16 khách tìm kiếm), dù trung vị <code>p50</code> vẫn trông rất êm ở mức <code>2,0 ms</code>!</li>
</ol>

<div class="callout warn"><p><strong>Cách tính p50 / p95 / p99 — và một luật cấm phỏng vấn rất hay hỏi:</strong> Để tính <code>p99</code>, ta gom toàn bộ thời gian phản hồi, <strong>sắp xếp từ nhỏ đến lớn</strong> rồi lấy giá trị ở vị trí 99% (ví dụ với 100 request đã sắp xếp, <code>p99</code> là giá trị đứng thứ 99 — 99% request nhanh hơn hoặc bằng mức đó, 1% chậm nhất nằm trên mức đó).<br/>
<strong>Tuyệt đối KHÔNG cộng hay lấy trung bình các phân vị giữa nhiều endpoint hoặc nhiều máy chủ:</strong> Ở hai dòng "giờ trưa" phía trên, bạn <em>không được</em> lấy trung bình cộng của <code>p99 = 93,5 ms</code> (<code>/api/search</code>) và <code>p99 = 195,2 ms</code> (<code>/api/rooms</code>) để kết luận "p99 chung của API", hay lấy trung bình p99 giữa Máy A và Máy B — vì số lượng mẫu và phân bố của mỗi nhóm khác nhau. Muốn có p99 gộp, phải gộp dữ liệu độ trễ gốc (hoặc các bucket histogram) trước rồi mới lấy vị trí 99% (học kỹ ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-1-do-tre">Bài 1.1</a>).</p></div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — "Trên máy em bấm mất có 5 ms, lên production chắc chắn mượt."</strong> Một request đơn lẻ chỉ kiểm tra xem code có chạy ĐÚNG hay không, tuyệt đối không cho biết hệ thống chịu tải ra sao. Nó che sạch hàng đợi, việc chặn event loop, tình trạng <strong>cạn bể kết nối CSDL</strong> (connection pool starvation — khi mọi kết nối trong bể đều đang bị giữ khiến request mới phải xếp hàng chờ mượn kết nối, học ở Chương 8) và tranh chấp khoá. Đừng bao giờ đưa một API quan trọng ra ngày cao điểm khi mới chỉ thử bằng một cú click trên Postman.</p></div>

<h3>3. Những lần ra mắt sập vì tải — và bài học rút ra</h3>
<p>Ngân sách triệu đô hay thương hiệu toàn cầu cũng không thoát khỏi định luật hàng đợi và nút thắt. Ba sự cố nổi tiếng thế giới — đặt cạnh chính những lần vấp thật của <code>cuongthai.com</code> — cho thấy vì sao hiệu năng là một <strong>tính năng cốt lõi</strong> chứ không phải phần làm thêm lúc rảnh:</p>
<table>
  <thead>
    <tr><th>Sự cố &amp; Thời điểm</th><th>Chuyện gì đã xảy ra dưới tải</th><th>Bài học &amp; cách phòng cụ thể</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>HealthCare.gov</strong><br/>(01/10/2013)</td><td>Cổng đăng ký bảo hiểm y tế liên bang Mỹ mở cửa ngày 01/10/2013 và gặp sự cố nặng ngay khi vừa ra mắt: trang treo, đăng nhập đứng hình, người dân không thể hoàn tất hồ sơ khi lượng truy cập ngày đầu đổ vào.</td><td>Các thành phần ghép nối phức tạp chưa được load test đầu-cuối trước ngày mở cửa. <strong>Cách phòng:</strong> chạy load test tích hợp toàn luồng qua mọi dịch vụ phụ thuộc ở mức đồng thời sát ngày ra mắt, đặt cổng chặn SLO đạt/không đạt trước khi phát hành và mở cửa theo từng giai đoạn.</td></tr>
    <tr><td><strong>Pokémon Go</strong><br/>(2016)</td><td>Khi phát hành năm 2016, lượng người chơi thực tế vượt xa dự báo tải trước ra mắt nhiều lần, khiến đăng nhập liên tục lỗi và máy chủ nhiều lần gián đoạn trong các đợt mở cửa đầu tiên (giữ mô tả định tính vì các bài kể lại thứ cấp nêu hệ số dự báo khác nhau và bài này chưa trích trực tiếp từ blog gốc của Google Cloud).</td><td>Dự báo tải có thể lệch rất xa khi sản phẩm bất ngờ bùng nổ. <strong>Cách phòng:</strong> chạy bài test điểm gãy/quá tải (breakpoint/stress test) vượt xa mức dự báo trước ngày ra mắt để biết trần chịu tải thật, mở theo từng khu vực (staged rollout) kèm công tắc ngắt, chuẩn bị auto-scaling ấm sẵn và dựng cơ chế giảm tải (load shedding) hoặc phòng chờ ảo (waiting room) để lượt đăng nhập vượt trần xếp hàng an toàn thay vì làm sập máy chủ đăng nhập.</td></tr>
    <tr><td><strong>Ticketmaster — bán vé Eras Tour</strong><br/>(15/11/2022)</td><td>Trong đợt mở bán sớm vé tour diễn Taylor Swift ngày 15/11/2022, lượng truy cập khổng lồ (kèm lưu lượng tự động) làm hệ thống quá tải nặng, hàng chờ đứng cứng và kế hoạch mở bán công khai sau đó phải huỷ (nói định tính, không bịa con số request).</td><td>Đợt mở bán kiểu flash sale là <strong>mô hình tải mở</strong>: người dùng và bot cứ dồn vào bất kể máy chủ chậm tới đâu. <strong>Cách phòng:</strong> chạy bài test xung đột (spike test) theo mô hình mở, đặt phòng chờ ảo trước trang thanh toán, giới hạn tần suất (rate limit) và lọc bot ở biên mạng, đồng thời chủ động tắt bớt tính năng phụ khi tải vọt.</td></tr>
    <tr><td><strong>cuongthai.com</strong><br/>(2026, sự cố thật trên VPS)</td><td>1) Build Next.js song song ngay trên VPS 6 GB RAM bị Linux OOM killer giết (<code>exit 137</code>). 2) Cloudflare cắt request chờ quá ~100–125 giây bằng lỗi 524, buộc tác vụ AI chạy lâu phải đi đường khác (stream hoặc chạy nền). 3) Lỗi <code>Upstream stream ended without a terminal response event</code> từng suýt bị kết luận là "model AI hỏng" — hoá ra do một phép đo khác chạy chồng gây quá tải; đo lại lúc vắng thì chạy đúng.</td><td>Không cần tới triệu người dùng mới gặp sự cố hiệu năng. <strong>Cách phòng:</strong> tách việc build Docker nặng ra khỏi VPS production 6 GB (build trên một máy build riêng), chuyển tác vụ AI chạy lâu (&gt;100 giây) sang stream hoặc chạy nền, và cô lập phép đo (luôn kiểm xem có job/phép đo nào đang chạy chồng trước khi đổ lỗi cho thư viện hay model).</td></tr>
  </tbody>
</table>

<h3>4. Con số "100 ms chậm hơn mất X% doanh thu" — nguồn ở đâu và giới hạn là gì?</h3>
<p>Hầu như bài viết nào về hiệu năng web cũng mở đầu bằng câu trích rất bắt tai: <em>"Cứ chậm thêm 100 ms là Amazon mất 1% doanh thu"</em> (thường dẫn lại từ các bài nói chuyện giữa những năm 2000 của kỹ sư Amazon về thử nghiệm nội bộ, cùng các nghiên cứu tương tự từng được Google hay Walmart chia sẻ). Bạn có nên thuộc lòng câu đó để đi thuyết phục sếp hay người phỏng vấn không? <strong>Không nên trích mù quáng.</strong></p>
<p>Hãy hiểu rạch ròi phần ĐÚNG và phần GIỚI HẠN của câu trích này:</p>
<ul>
  <li><strong>Phần đúng:</strong> Độ trễ cao thật sự làm giảm trải nghiệm, tăng tỉ lệ thoát trang và giảm chuyển đổi. Với người dùng, phản hồi chậm quá vài trăm mili-giây bắt đầu có cảm giác khựng; chờ nhiều giây thì họ bỏ đi hoặc bấm F5 liên tục (vô tình nhân đôi, nhân ba tải lên máy chủ đang hấp hối).</li>
  <li><strong>Giới hạn quan trọng:</strong> <strong>Không hề tồn tại một hằng số vũ trụ</strong> kiểu <code>100 ms = 1% doanh thu</code> áp cho mọi hệ thống. Các con số đó gắn với quy mô, hành vi mua sắm và thời điểm rất cụ thể của những sàn thương mại điện tử hay công cụ tìm kiếm khổng lồ. Nếu bạn rút 100 ms ở trang báo cáo nội bộ hay cổng đăng ký phòng lab LabFlow, doanh thu không tự tăng thêm 1%. Ngược lại, nếu một tác vụ chờ tới 125 giây khiến Cloudflare cắt <code>524</code>, bạn mất trắng 100% request đó.</li>
  <li><strong>Cách nói chuyên nghiệp hơn:</strong> Hãy gắn mục tiêu tốc độ với hành vi thật của sản phẩm mình qua <strong>SLO</strong> (Service Level Objective — mục tiêu mức dịch vụ, học kỹ ở Chương 2): ví dụ <em>"API tìm phòng LabFlow phải giữ p95 dưới 200 ms và tỉ lệ lỗi dưới 1% vào giờ cao điểm 07:00 để sinh viên không bấm gửi trùng."</em></li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Đoán mò chỗ chậm rồi "tối ưu" nhầm chỗ không phải nút thắt.</strong> Lập trình viên rất hay thích sửa mấy đoạn nối chuỗi hay vòng lặp tốn có 0,02 ms vì nhìn thấy "có vẻ chậm", trong khi bỏ qua câu SQL quét toàn bảng tốn 25 ms. Còn tệ hơn nếu bạn trích câu "100 ms = 1% doanh thu" để xin nghỉ 3 ngày refactor mò mà không có nổi một con số mốc ban đầu.</p></div>

<h3>5. Vì sao không đo thì mọi tối ưu chỉ là đoán (Demo 2)</h3>
<p>Hãy chứng minh luật vàng của cả khoá học — <strong>đo trước, sửa đúng một thứ, rồi đo lại</strong> — bằng một thí nghiệm chặt chẽ trên <code>127.0.0.1:19702</code>. Giả sử API thống kê phòng LabFlow (<code>/api/summary?room=LAB-001</code>) làm hai bước: Bước A ghép chuỗi tiêu đề phòng (rất nhẹ) và Bước B quét tuyến tính toàn bộ 20.000 bản ghi đặt phòng mỗi lần gọi (nút thắt thật). Giống Demo 1, server chạy trong tiến trình con riêng. Để tránh lệch do khởi động nguội / biên dịch JIT của V8, script khởi động ấm cả 3 chế độ trước (80 request mỗi chế độ), sau đó chạy <strong>5 vòng xen kẽ thứ tự</strong> (xoay vòng <code>baseline</code>, <code>wrong-guess</code>, <code>real-fix</code>, mỗi vòng 300 request ở mức đồng thời 15) rồi báo <strong>trung vị (median)</strong> kèm khoảng dao động nhỏ nhất–lớn nhất:</p>
<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-0-8-bat-dau-tai-day/02-do-truoc-sua-sau.mjs (phần lõi)</span>
<span class="tok-comment">// Chạy thật: node chay/perf-0-8-bat-dau-tai-day/02-do-truoc-sua-sau.mjs</span>
function getRoomSummary(roomCode, mode) {
  <span class="tok-comment">// Bước A: định dạng tên phòng (trông có vẻ chậm, thật ra không đáng kể)</span>
  const title = mode === 'wrong-guess'
    ? &#96;Phong &#36;{roomCode}&#96;
    : ['Phong', ' ', roomCode].join('');

  <span class="tok-comment">// Bước B: tổng hợp 20.000 lượt đặt phòng (nút thắt thật sự)</span>
  let count = 0, totalHours = 0;
  if (mode === 'real-fix') {
    const stat = byRoom.get(roomCode) || { count: 0, totalHours: 0 };
    count = stat.count; totalHours = stat.totalHours;
  } else {
    for (let i = 0; i &lt; bookings.length; i++) {
      if (bookings[i].roomCode.toUpperCase() === roomCode.toUpperCase()) {
        count++; totalHours += bookings[i].hours;
      }
    }
  }
  return { title, roomCode, count, totalHours };
}</code></pre>
<p>Số đo thật trên máy soạn (macOS arm64, Node 26.8.1), trung vị qua 5 vòng chạy xen kẽ sau khi khởi động ấm — máy bạn sẽ khác:</p>
<div class="out">=== Demo 2: Do truoc -&gt; Sua 1 thu -&gt; Do lai (trung vi 5 vong xen ke, 300 req/vong, c=15) ===
0. Baseline (ban goc)            | med RPS:  2141.7 (1953..2180) | p50:  5.55 ms | p95: 11.58 ms | p99: 11.67 ms
1. Sua doan mo (ghep chuoi)      | med RPS:  2166.7 (2098..2196) | p50:  5.49 ms | p95: 11.51 ms | p99: 11.69 ms
2. Sua dung nut that (dung Map)  | med RPS:  7757.8 (7205..9162) | p50:  2.01 ms | p95:  2.28 ms | p99:  2.96 ms
Ket luan (trung vi 5 vong): Sua doan mo doi RPS 1.01x | Sua dung nut that tang RPS 3.6x, giam p95 tu 11.58 ms -&gt; 2.28 ms</div>

<p>Hai bài học rất rõ hiện ra từ 5 vòng xen kẽ: thứ nhất, sửa đoạn ghép chuỗi theo cảm tính <strong>gần như không đổi gì</strong> — trung vị RPS chỉ nhích <code>1,01×</code> (khoảng dao động 5 vòng chồng lấn gần trọn lên nhau: <code>1953..2180</code> vs <code>2098..2196</code>) và <code>p99</code> gần như đứng yên (<code>11,67 ms</code> vs <code>11,69 ms</code>). Thứ hai, hiểu <em>vì sao</em> ta phải khởi động ấm và chạy xen kẽ: nếu chỉ chạy một lượt duy nhất không warm-up, pha đầu tiên (<code>baseline</code>) sẽ gánh chi phí khởi động nguội / JIT của V8 khiến <code>p99</code> bị đội lên — dễ làm bạn tưởng nhầm rằng mẹo sửa ghép chuỗi vô tác dụng lại là nguyên nhân giúp giảm độ trễ! Trong khi đó, sửa trúng nút thắt bằng <code>Map</code> dựng sẵn kéo trung vị RPS tăng vọt <strong>3,6 lần</strong> (<code>2.141,7 → 7.757,8 RPS</code>) và hạ <code>p95</code> gấp 5 lần (<code>11,58 ms → 2,28 ms</code>). Toàn bộ khoá học này xoay quanh đúng vòng lặp 5 bước kỷ luật đó:</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Đặt SLO &amp; Đo mốc</span><span class="lz-d">Viết tiêu chí đạt/không đạt trước khi chạy, rồi ghi con số mốc ban đầu (baseline) sau khi khởi động ấm.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Tạo tải sát thực tế</span><span class="lz-d">Bắn tải có kiểm soát vào môi trường cô lập với tỉ lệ endpoint giống người dùng thật.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Tìm đúng nút thắt</span><span class="lz-d">Đọc bảng kiểm <strong>USE/RED</strong> (chỉ số tài nguyên/dịch vụ — Ch 1), <strong>flame graph</strong> (bản đồ nhiệt hàm đốt CPU — Ch 6) và <code>pg_stat_statements</code> (thống kê câu SQL chậm của PostgreSQL — Ch 8) — tuyệt đối không đoán.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Sửa đúng 1 thứ</span><span class="lz-d">Chỉ sửa nút thắt lớn nhất mỗi lượt để biết chắc thay đổi nào tạo ra hiệu quả.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Đo lại &amp; Chốt CI</span><span class="lz-d">Chạy lại y hệt bài test cũ, ghi bảng trước/sau và gắn chốt kiểm chống thoái lui vào CI.</span></div>
</div>

<h3>6. Dùng công cụ thật: ApacheBench (chạy ngay) và Grafana k6 (nhìn trước)</h3>
<p>Khi đi làm, bạn không phải lúc nào cũng tự viết vòng lặp HTTP. Ngay trên macOS và đa số máy Linux đã có sẵn công cụ dòng lệnh <strong>ApacheBench (<code>ab</code>)</strong>. Hãy nhớ lưu ý ở Mục 2: <code>ab</code> chạy theo <strong>mô hình đóng</strong> (mỗi kết nối chờ xong mới gửi tiếp) nên dễ dính hiện tượng <em>coordinated omission</em> (bỏ sót độ trễ hàng đợi — thuật ngữ do Gil Tene phổ biến qua bài nói "How NOT to Measure Latency", học kỹ ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-5-coordinated-omission">Bài 1.5</a>). Tuy vậy, để kiểm tra nhanh một endpoint cục bộ trên <code>127.0.0.1</code> thì <code>ab</code> rất tiện. Lưu ý ta gửi <strong>20.000 request</strong> (<code>-n 20000</code>) thay vì vài trăm để phép đo kéo dài đủ ổn định các phân vị:</p>
<pre><code class="language-bash"># Chạy qua script bọc an toàn (tự bật server ở 127.0.0.1:19703, chạy ab rồi tự tắt)
node chay/perf-0-8-bat-dau-tai-day/03-ab-kiem-chung.mjs
# Lệnh ab thật được gọi bên trong:
# /usr/sbin/ab -n 20000 -c 20 http://127.0.0.1:19703/api/rooms</code></pre>
<p>Số đo thật trên máy soạn (macOS arm64, Node 26.8.1, ApacheBench 2.3), một lần chạy — máy bạn sẽ khác:</p>
<div class="out">Concurrency Level:      20
Time taken for tests:   0.638 seconds
Complete requests:      20000
Failed requests:        0
Requests per second:    31367.83 [#/sec] (mean)
Time per request:       0.638 [ms] (mean)
Time per request:       0.032 [ms] (mean, across all concurrent requests)
Percentage of the requests served within a certain time (ms)
  50%      1
  90%      1
  95%      1
  99%      2
 100%      7 (longest request)</div>

<p><strong>Cách đọc bảng kết quả <code>ab</code> (và vì sao RPS lại khác xa Demo 1):</strong></p>
<ul>
  <li><strong>Hai tham số chính:</strong> <code>-n 20000</code> là tổng số request cần gửi (nên đặt ít nhất vài nghìn tới vài chục nghìn với endpoint nhẹ cục bộ — gửi 400 request chỉ chạy trong ~0,04 giây, quá ngắn để số phân vị có ý nghĩa); <code>-c 20</code> là số kết nối đồng thời (20 kết nối chạy theo mô hình đóng).</li>
  <li><strong>Cách đọc bảng số liệu &amp; phân vị:</strong> <code>Requests per second</code> (<code>31.367,83</code>) là thông lượng trung bình; dòng <code>Time per request</code> đầu tiên (<code>0,638 ms</code>) là thời gian trung bình một kết nối phải chờ, còn dòng thứ hai (<code>0,032 ms</code>) là trung bình gộp trên cả 20 kết nối đồng thời (<code>1000 / 31367,83</code>); bảng <code>Percentage of the requests served within a certain time (ms)</code> chính là bảng phân vị — 50% và 95% request xong trong <code>1 ms</code>, 99% (<code>p99</code>) xong trong <code>2 ms</code>, và request chậm nhất (<code>100%</code>) mất <code>7 ms</code>.</li>
  <li><strong>Vì sao ở đây đạt 31.367 RPS còn Demo 1 chỉ ~657 RPS trên <code>/api/rooms</code>?</strong> Ba lý do: (1) dòng đầu của Demo 1 chỉ dùng độ đồng thời <code>1</code> (1 kết nối nối đuôi nhau), trong khi <code>ab</code> chạy <code>-c 20</code> kết nối song song; (2) <code>ab</code> viết bằng C nên chi phí phát tải phía client nhẹ hơn nhiều so với <code>fetch</code> trong Node.js; (3) endpoint <code>/api/rooms</code> ở Demo 3 chỉ trả chuỗi JSON dựng sẵn siêu nhỏ, hầu như không tốn CPU.</li>
</ul>

<p>Còn để mô phỏng hành trình nhiều bước, mô hình tải mở và gắn ngưỡng đạt/không đạt vào CI, công cụ trọng tâm của khoá này là <strong>Grafana k6</strong> (Chương 3–4). Nhìn qua một kịch bản k6 chuẩn — bạn sẽ thấy ngay nó viết bằng JavaScript quen thuộc hệt như dự án Node.js của bạn:</p>
<pre><code class="language-javascript"><span class="tok-comment">// Xem trước một kịch bản Grafana k6 chuẩn (học kỹ ở Chương 3-4)</span>
import http from 'k6/http';
import { check, sleep } from 'k6';

export const options = {
  vus: 20,
  duration: '15s',
  thresholds: {
    http_req_duration: ['p(95)&lt;200'], <span class="tok-comment">// Báo đỏ CI nếu phân vị 95 vượt 200 ms</span>
    http_req_failed: ['rate&lt;0.01'],   <span class="tok-comment">// Báo đỏ CI nếu tỉ lệ lỗi chạm 1%</span>
  },
};

export default function () {
  const res = http.get('http://127.0.0.1:19701/api/rooms');
  check(res, { 'status is 200': (r) =&gt; r.status === 200 });
  sleep(0.5);
}</code></pre>
<p><em>(Đoạn kịch bản k6 này không chạy trong bài — cần cài k6; hành vi tạo tải tương đương đã chạy thật ở Demo 1 và Demo 3 phía trên. Bạn sẽ tự cài và chạy k6 trên máy mình từ <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-3-cai-lab">Bài 0.3</a>.)</em></p>

<h3>7. Lịch sử ngắn — ngành kỹ thuật hiệu năng đã hình thành thế nào?</h3>
<p>Các công cụ và phương pháp đo hiệu năng hôm nay là kết tinh của nhiều thập kỷ giải quyết bài toán hàng đợi và quá tải web. Nhớ sáu mốc chính này để không bỡ ngỡ khi đọc tài liệu hay JD tuyển dụng:</p>
<ul>
  <li><strong>1961 — Định luật Little (<code>L = λ × W</code>):</strong> Định luật hàng đợi nền tảng (số việc đang xử lý trong hệ thống = tốc độ đến × thời gian chờ trung bình), tới nay vẫn dùng để nối RPS, độ trễ và số kết nối cần thiết (Chương 1).</li>
  <li><strong>1998 — Apache JMeter:</strong> Ra đời từ rất sớm trên nền JVM để kiểm thử tải ứng dụng web; tới nay vẫn rất phổ biến trong các đội QA và doanh nghiệp lớn (Chương 5).</li>
  <li><strong>Khoảng 2011–2012 — Flame Graph (~2011) &amp; phương pháp USE (~2012, Brendan Gregg):</strong> Biểu đồ ngọn lửa (~2011) biến dữ liệu lấy mẫu CPU thành bản đồ nơi <em>bề rộng là thời gian tiêu tốn</em> để chỉ đúng hàm nóng; phương pháp USE (~2012 — Utilization, Saturation, Errors) chuẩn hoá bảng kiểm tìm nút thắt tài nguyên (Chương 1 và 6).</li>
  <li><strong>Khoảng 2013–2016 — Sách Google SRE (2016) ("Monitoring Distributed Systems"), RED &amp; Coordinated Omission:</strong> Sách Google SRE năm 2016 phổ biến <strong>Bốn Tín Hiệu Vàng</strong> (Four Golden Signals: độ trễ, lưu lượng, lỗi, bão hoà). Đi cùng làn sóng đo lường hiện đại là phương pháp <strong>RED</strong> (Rate, Errors, Duration — Tom Wilkie) cho tầng dịch vụ và bài nói <em>"How NOT to Measure Latency"</em> của Gil Tene (Azul) phổ biến khái niệm <em>coordinated omission</em> (học ở Chương 1).</li>
  <li><strong>2017 → 2021 — Grafana k6:</strong> Load Impact phát hành <strong>k6</strong> mã nguồn mở năm 2017 (lõi viết bằng Go để bắn tải nhẹ và khoẻ, kịch bản viết bằng JavaScript để lập trình viên dễ dùng); năm 2021 Grafana Labs mua lại k6 và nối thẳng nó với hệ sinh thái Prometheus + Grafana (Chương 3–4).</li>
  <li><strong>Tháng 03/2024 — Cập nhật Core Web Vitals:</strong> Google thay chỉ số First Input Delay (FID) bằng <strong>Interaction to Next Paint (INP)</strong> để đo độ mượt phản hồi trong suốt thời gian người dùng tương tác trên trang (Chương 11).</li>
</ul>

<h3>8. Khoá này khác gì các khoá lân cận — và bạn cần nền gì trước?</h3>
<p>Nhiều bạn thắc mắc: <em>"Em đã học Observability, PostgreSQL, Redis hay System Design rồi — khoá này có dạy lại không?"</em> Câu trả lời là <strong>không</strong>. Mỗi khoá giải một góc khác nhau của cùng một hệ thống:</p>
<table>
  <thead>
    <tr><th>Khoá lân cận</th><th>Khoá đó dạy gì</th><th>Khoá NÀY đi sâu thêm gì</th></tr>
  </thead>
  <tbody>
    <tr><td><a href="/courses/observability-monitoring">Observability &amp; Monitoring</a></td><td>Cách gắn đo đạc và thu thập chỉ số, log, trace khi hệ thống chạy (Ch 4–5).</td><td>Chủ động <strong>tạo tải</strong> và dùng đúng các chỉ số đó dưới áp lực để tìm tầng bão hoà.</td></tr>
    <tr><td><a href="/courses/postgresql">PostgreSQL</a></td><td>B-tree index, <code>EXPLAIN</code>, MVCC và cơ chế connection pool.</td><td>Tìm câu SQL ngốn nhiều tổng thời gian nhất dưới tải bằng <code>pg_stat_statements</code> (tiện ích thống kê thời gian chạy từng câu SQL), diệt lỗi <strong>N+1</strong> (1 câu lấy danh sách + N câu lẻ chạy trong vòng lặp) và chọn cỡ pool bằng số đo thật (Ch 8).</td></tr>
    <tr><td><a href="/courses/redis">Redis</a></td><td>Các khuôn bộ đệm (cache-aside, TTL, chống giẫm đạp stampede).</td><td>Đo tỉ lệ trúng cache nguội vs ấm và tác động thật lên p95 của cả đường đi request (Ch 9).</td></tr>
    <tr><td><a href="/courses/system-design">System Design in Practice</a></td><td>Ước lượng trên giấy (back-of-the-envelope) và chọn kiến trúc hệ thống.</td><td>Kiểm chứng ước lượng bằng breakpoint test trên máy thật và quy đổi thành kế hoạch dung lượng (Ch 12).</td></tr>
    <tr><td><a href="/courses/testing">Testing</a></td><td>Kiểm thử chức năng: tính năng X trả kết quả ĐÚNG hay SAI với 1 người dùng?</td><td>Kiểm thử phi chức năng: tính năng X có còn NHANH và ỔN ĐỊNH khi 200 người bấm cùng lúc?</td></tr>
    <tr><td><a href="/courses/van-hanh-he-thong-lon">Vận hành hệ thống lớn</a> · <a href="/courses/ddos-protection">Chống DDoS</a> · <a href="/courses/seo-analytics">SEO &amp; Analytics</a></td><td>Vận hành ngày cao điểm, chống tấn công làm ngập độc hại và tối ưu SEO/Core Web Vitals chuyên sâu <em>(bạn sẽ học kỹ ở các khoá riêng này)</em>.</td><td>Đo và tối ưu thực hành trên hệ thống hợp lệ của chính bạn từ code, CSDL, cache tới máy chủ.</td></tr>
  </tbody>
</table>

<p><strong>Kiến thức nền nên có (nhưng vẫn tự đủ từ số 0):</strong> Bạn sẽ đi rất nhanh nếu đã tự viết và deploy được một API cơ bản (<a href="/courses/nodejs">Node.js</a> hoặc <a href="/courses/spring-boot">Spring Boot</a>) nối <a href="/courses/postgresql">PostgreSQL</a>, biết <a href="/courses/docker">Docker</a> và dòng lệnh <a href="/courses/linux-bash">Linux &amp; Bash</a> cơ bản. Rất hữu ích nếu đã xem qua <a href="/courses/observability-monitoring">Observability &amp; Monitoring</a>, <a href="/courses/redis">Redis</a> và <a href="/courses/testing">Testing</a>. Tuy nhiên, bất kỳ khái niệm nào chưa quen đều sẽ được giải thích ngay tại chỗ — mọi liên kết sang khoá khác chỉ là "đọc thêm", không bao giờ bắt bạn bỏ dở bài giữa chừng.</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">Trước</span><div class="lz-nbody"><div class="lz-ntitle">Nền tảng giúp bạn học cực mượt</div><div class="lz-nsub"><a href="/courses/nodejs">Node.js</a> (hoặc <a href="/courses/spring-boot">Spring Boot</a>) · <a href="/courses/postgresql">PostgreSQL</a> · <a href="/courses/docker">Docker</a> · <a href="/courses/linux-bash">Linux &amp; Bash</a> · <a href="/courses/observability-monitoring">Observability</a>. Lộ trình liên quan: <a href="/roadmap/backend">/roadmap/backend</a>, <a href="/roadmap/nodejs">/roadmap/nodejs</a>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">Hiện tại</span><div class="lz-nbody"><div class="lz-ntitle">Khoá này — Mục 0 + 14 chương từ số 0 tới báo cáo tối ưu thật</div><div class="lz-nsub">Mục 0 (Tư duy &amp; an toàn) → Ch 1–2 (Đo đúng &amp; mô hình tải) → Ch 3–5 (k6, JMeter, Gatling) → Ch 6–7 (Profile Node.js &amp; Java) → Ch 8–11 (PostgreSQL, Cache/CDN, Linux/Docker, Core Web Vitals) → Ch 12–14 (Capacity planning, Phỏng vấn, Dự án cuối khoá).</div></div></div>
  <div class="lz-node"><span class="lz-badge">Tiếp theo</span><div class="lz-nbody"><div class="lz-ntitle">Học tiếp sau khi làm chủ đo &amp; tối ưu</div><div class="lz-nsub">Bạn sẽ học kỹ vận hành ngày cao điểm ở <a href="/courses/van-hanh-he-thong-lon">Vận hành hệ thống lớn</a>, phòng thủ tải độc hại ở <a href="/courses/ddos-protection">Chống DDoS</a>, diễn tập sự cố ở <a href="/courses/incident-response">Ứng phó sự cố</a> và tự động co giãn ở <a href="/courses/kubernetes">Kubernetes</a>. Lộ trình: <a href="/roadmap/devops">/roadmap/devops</a>, <a href="/roadmap/qa">/roadmap/qa</a>, <a href="/roadmap/system-design">/roadmap/system-design</a>.</div></div></div>
</div>

<h3>9. Công ty lớn làm thật ra sao — và học xong bạn làm được gì?</h3>
<p>Các đội kỹ thuật hàng đầu không tối ưu bằng cảm tính — họ đo, chỉ đích danh nút thắt, sửa kiến trúc và công bố rõ số liệu trước/sau. Một ví dụ công khai rất tiêu biểu là <strong>Discord</strong> (blog kỹ thuật chính thức ngày 06/03/2023): đầu năm 2022, Discord vận hành 177 nút Cassandra và gặp đuôi độ trễ đọc/ghi lớn; sau khi chuyển sang 72 nút ScyllaDB (tháng 5/2022) kết hợp viết lớp dịch vụ dữ liệu bằng Rust có cơ chế <em>gom request trùng</em> (request coalescing), Discord giảm p99 đọc tin nhắn cũ từ <strong>40–125 ms xuống còn 15 ms</strong>, và p99 ghi tin nhắn từ <strong>5–70 ms xuống còn 5 ms</strong> (đồng thời viết lại bộ chuyển dữ liệu bằng Rust giúp di cư xong trong khoảng 9 ngày thay vì ước tính ban đầu 3 tháng). Về phương pháp, Google SRE phổ biến Bốn Tín Hiệu Vàng để mọi nhóm dịch vụ theo dõi cùng một ngôn ngữ đo lường.</p>
<p><strong>Học xong khoá này bạn làm được gì và hợp vị trí nào?</strong></p>
<ul>
  <li><strong>Backend Developer phụ trách hiệu năng (Node.js / Spring Boot):</strong> Đọc flame graph CPU (Ch 6), tìm câu SQL chậm bằng <code>pg_stat_statements</code> (Ch 8), xoá truy vấn N+1 (Ch 8), chỉnh cỡ connection pool bằng số đo và gửi được PR tối ưu kèm bảng trước/sau thuyết phục.</li>
  <li><strong>SRE (Kỹ sư độ tin cậy hệ thống) / DevOps:</strong> Biến SLO thành chốt kiểm tự động trong CI, ước lượng dung lượng cho mùa cao điểm (flash sale, mở đăng ký tín chỉ), phát hiện container bị bóp CPU (throttling) hay rò bộ nhớ trước khi production sập.</li>
  <li><strong>Performance Engineer / QA Performance Tester:</strong> Dựng kế hoạch kiểm thử tải sát hành vi thật bằng k6/JMeter/Gatling và viết báo cáo nghiệm thu hiệu năng rõ ràng.</li>
</ul>

<h3>10. "Nếu… thì sao?", góc kẻ xấu và luật an toàn pháp lý</h3>
<p><strong>Nếu bạn không đo mà cứ mua VPS gấp đôi CPU và RAM thì sao?</strong> Nếu nút thắt của bạn là một hàm đồng bộ chặn vòng lặp sự kiện của Node.js (như Demo 1), thêm 8 nhân CPU nữa cũng cho <strong>0%</strong> tốc độ tăng thêm trên một tiến trình Node duy nhất! Nếu nút thắt là khoá dòng (row lock) trong PostgreSQL, máy mạnh hơn chỉ làm các request chạy tới va vào cùng một ổ khoá nhanh hơn.</p>
<p><strong>Góc kẻ xấu (tấn công cạn kiệt tài nguyên bất đối xứng):</strong> Kẻ xấu không cần mạng lưới hàng trăm nghìn máy tính (botnet) mới đánh sập được một API chưa tối ưu. Chúng chỉ cần dò ra đúng MỘT endpoint đắt nhất — trang tìm kiếm thiếu index, chức năng xuất báo cáo nặng, hoặc hàm băm mật khẩu chạy đồng bộ — rồi gửi một lượng nhỏ request đều đặn để làm nghẽn CPU hay gây <strong>cạn bể kết nối CSDL</strong> (connection pool starvation — giữ kín mọi kết nối khiến endpoint nhẹ cũng phải xếp hàng, học ở Chương 8), kéo sập cả các trang khác (y hệt cách 16 luồng <code>/api/search</code> ở Demo 1 làm chậm lây <code>/api/rooms</code>). Bạn sẽ học kỹ cách phòng thủ lưu lượng độc hại ở <a href="/courses/ddos-protection">khoá Chống DDoS</a>.</p>
<div class="callout danger"><p><strong>Luật an toàn &amp; pháp lý (bắt buộc):</strong> Chỉ load test hệ thống <strong>của chính bạn</strong> hoặc hệ thống mà bạn có <strong>văn bản đồng ý rõ ràng</strong>. Chĩa <code>ab</code> hay <code>k6</code> vào website người khác — kể cả cổng trường hay web của bạn bè — có hành vi giống hệt tấn công từ chối dịch vụ (DoS) và có thể vi phạm điều khoản nhà cung cấp cũng như pháp luật. Mọi bài thực hành cục bộ trong khoá này chỉ bắn vào <code>127.0.0.1</code> hoặc môi trường staging riêng của bạn (học chi tiết ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-2-an-toan">Bài 0.2</a>).</p></div>

<h3>11. Dự án xuyên suốt khoá: "LabFlow chịu tải ngày mở đăng ký phòng lab"</h3>
<p>Hiệu năng không học bằng mắt — phải tự đo, tự thấy nó chậm, tự sửa rồi đo lại mới thấm. Xuyên suốt <strong>Mục 0 + 14 chương</strong>, cuối Mục 0 và mỗi chương từ Chương 1 tới Chương 13 đều có một bài <strong>🛠 Mốc dự án</strong> áp thẳng kiến thức mục/chương đó lên cùng một hệ thống API. Đề tài mặc định là <strong>"LabFlow chịu tải ngày mở đăng ký phòng lab"</strong> với 5 luồng thật (danh sách phòng, tìm kiếm, đặt phòng, đăng nhập và báo cáo sử dụng): mỗi mốc bạn đặt SLO, viết kịch bản tải, ghi số đo trước/sau, tìm nút thắt và ghi nhận thay đổi; tới <a href="/courses/performance-load-testing/learn?lessonSlug=perf-14-1-moc">Chương 14</a> gom toàn bộ thành một báo cáo tối ưu hoàn chỉnh kèm chốt chặn CI để mang thẳng vào CV và buổi phỏng vấn.</p>
<p>Bạn có thể chọn đề tài mặc định LabFlow, chọn một trong 4 biến thể gợi ý dưới đây, hoặc tự đăng ký đề tài riêng của mình:</p>
<ol>
  <li><strong>LabFlow (Mặc định):</strong> API đặt phòng lab đại học vào 07:00 ngày mở đăng ký (đọc danh sách + tìm kiếm + tranh chấp ghi vào cùng khung giờ nóng).</li>
  <li><strong>Sàn thương mại điện tử mini ngày Flash Sale:</strong> Xem sản phẩm, tìm kiếm, giỏ hàng và chốt đơn tồn kho giới hạn khi tải dâng đột ngột.</li>
  <li><strong>Hệ thống bán vé sự kiện / đặt lịch phòng khám giờ mở cửa:</strong> Lượng người đồng thời lớn cùng tranh đặt chỗ mà không được trùng lịch.</li>
  <li><strong>Nền tảng thi trắc nghiệm trực tuyến giờ nộp bài:</strong> Đọc đề thi và đợt sóng đồng loạt bấm nộp bài trong 2 phút cuối giờ.</li>
  <li><strong>Blog &amp; API cộng đồng (kiểu cuongthai.com):</strong> Feed bài viết, tìm kiếm toàn văn, cache ảnh/tệp tĩnh qua CDN và endpoint AI có giới hạn tốc độ.</li>
  <li><strong>Ô tự chọn (Đề tài riêng của bạn):</strong> Dùng chính đồ án nhóm hoặc API cá nhân của bạn — miễn có tối thiểu 4–5 endpoint HTTP và một cơ sở dữ liệu PostgreSQL chạy cục bộ.</li>
</ol>
<div class="note-ct"><p><strong>Việc làm ngay trước khi qua bài tiếp:</strong> Hãy chọn một đề tài ở danh sách trên (hoặc ghi lại API riêng của bạn) để đăng ký đề tài dự án cuối khoá của bạn và bám xuyên suốt từ Mục 0 tới Chương 14.</p></div>

<h3>Ở công ty làm thế nào</h3>
<p>Ở công ty phần mềm thực tế (từ công ty outsourcing tới công ty sản phẩm), không ai tự ý gõ lệnh <code>ab</code> bắn thẳng vào production lúc 2 giờ chiều:</p>
<ul>
  <li><strong>Kế hoạch load test có người duyệt:</strong> Trước đợt phát hành lớn hay chiến dịch cao điểm, kỹ sư viết bản kế hoạch 1 trang ghi rõ endpoint mục tiêu, tỉ lệ tải rút từ log nginx/analytics, tiêu chí đạt/không đạt lấy từ SLO, điều kiện bấm nút dừng khẩn cấp và người phê duyệt.</li>
  <li><strong>Chạy trên staging và báo trước:</strong> Test tải chạy trên môi trường staging có dung lượng dữ liệu sát production (không phải bảng có 50 dòng mẫu) và nhắn báo trước lên kênh nhóm để trực vận hành không tưởng nhầm là sự cố thật.</li>
  <li><strong>Báo cáo trước/sau gửi Tech Lead:</strong> Mỗi PR tối ưu hiệu năng đều đính kèm kịch bản test, mã commit, cấu hình máy đo và bảng so sánh trước/sau (RPS, p50, p95, p99, tỉ lệ lỗi, mức dùng CPU/CSDL).</li>
  <li><strong>Smoke test trong CI &amp; theo dõi thoái lui:</strong> Các bài smoke perf nhẹ chạy tự động trong CI mỗi khi mở PR để bắt lỗi rõ rệt (như lỡ tạo <strong>truy vấn N+1</strong> — 1 câu lấy danh sách rồi bắn thêm N câu lẻ trong vòng lặp, Chương 8), còn bài test tải đầy đủ chạy định kỳ trước khi phát hành để chống thoái lui hiệu năng qua từng phiên bản.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p>Câu hỏi về hiệu năng xuất hiện dày đặc trong phỏng vấn backend, SRE và QA. Dưới đây là 4 câu tiêu biểu từ intern/fresher tới 3+ năm kinh nghiệm (các chỉ số chuyên sâu nhắc trước ở đây sẽ được dạy thực hành ở Chương 1–11):</p>
<ol>
  <li><strong>[Intern / Fresher] "API của em trên production bỗng chạy chậm, em sẽ làm gì đầu tiên?"</strong><br/>
    <em>Câu trả lời mẫu ngắn:</em> "Em không đoán mò hay lao vào sửa code ngay. Trước hết em khoanh vùng bằng con số: xem p95/p99, tỉ lệ lỗi và lưu lượng (RPS) theo từng endpoint xem chậm toàn hệ thống hay chỉ một API. Sau đó em kiểm tra tầng nào đang bão hoà (<strong>event loop lag</strong> — độ trễ vòng lặp sự kiện khi Node.js bị kẹt, Ch 6 — cùng CPU, truy vấn chậm và bể kết nối CSDL, hay gọi dịch vụ ngoài), dựng tái hiện/profile tìm đúng nút thắt, sửa một chỗ rồi đo lại trước–sau."<br/>
    <em>Câu hỏi đào sâu "vì sao":</em> "Vì sao lại xem p95/p99 thay vì xem độ trễ trung bình?" (Vì trung bình pha loãng các request rất chậm vào hàng nghìn request nhanh nên giấu mất trải nghiệm tệ của người dùng — và nhớ tuyệt đối không lấy trung bình các p99 giữa các endpoint hay máy chủ.)<br/>
    <em>Lỗi hay gặp:</em> Trả lời ngay "em sẽ gắn thêm Redis cache" hoặc "nâng cấp VPS" khi chưa hề biết thời gian đang tốn ở tầng nào.</li>
  <li><strong>[Intern / Fresher] "Thông lượng (throughput) và độ trễ (latency) khác nhau thế nào? Có khi nào thông lượng vẫn tăng mà độ trễ lại tệ đi không?"</strong><br/>
    <em>Câu trả lời mẫu ngắn:</em> "Thông lượng là số request xử lý xong mỗi giây (RPS), còn độ trễ là thời gian một request phải chờ cho tới khi xong. Có — khi tải đồng thời tiến sát ngưỡng bão hoà, thông lượng có thể nhích thêm một chút rồi đi ngang, nhưng hàng đợi phình ra khiến độ trễ (nhất là p99) tăng vọt, hệt như thêm khách vào quán phở đã kín bếp."<br/>
    <em>Câu hỏi đào sâu "vì sao":</em> "Nếu tải đồng thời tiếp tục vượt quá ngưỡng bão hoà thì chuyện gì xảy ra?" (Hàng đợi phình không đáy, timeout nổ hàng loạt, người dùng/client gửi lại làm tải càng nặng và thông lượng hữu ích có thể tụt xuống.)<br/>
    <em>Lỗi hay gặp:</em> Nghĩ rằng thông lượng cao hơn thì độ trễ lúc nào cũng giảm theo.</li>
  <li><strong>[1–2 năm] "Một endpoint gọi đơn lẻ trên máy cá nhân chỉ mất ~5 ms, nhưng khi có 20 người dùng đồng thời thì một endpoint nhẹ khác lại chậm đi hơn 100 lần ở p99 so với lúc nó chạy một mình với 1 khách (như Demo 1). Vì sao?"</strong><br/>
    <em>Câu trả lời mẫu ngắn:</em> "Hai endpoint đó đang dùng chung một tài nguyên bị nghẽn. Với Node.js, một tác vụ CPU đồng bộ ở endpoint này sẽ chặn vòng lặp sự kiện duy nhất của mọi endpoint khác; còn ở mọi backend nói chung, truy vấn chậm giữ lâu kết nối sẽ gây <strong>cạn bể kết nối CSDL</strong> (connection pool starvation — Ch 8) khiến endpoint nhẹ cũng phải xếp hàng chờ mượn kết nối."<br/>
    <em>Câu hỏi đào sâu "vì sao":</em> "Bạn dùng chỉ số nào để chứng minh thủ phạm là event loop hay connection pool?" (Kiểm tra event loop lag + CPU profile / flame graph cho Node.js — Ch 6; kiểm thời gian chờ lấy kết nối pool và <code>pg_stat_activity</code> — bảng hệ thống của PostgreSQL liệt kê các truy vấn đang chạy/đang chờ — Ch 8.)<br/>
    <em>Lỗi hay gặp:</em> Chỉ đọc code của endpoint bị chậm lây mà quên kiểm tra xem cùng thời điểm đó có endpoint nào khác đang chạy nặng không.</li>
  <li><strong>[3+ năm] "Bên sản phẩm trích câu 'chậm 100 ms mất 1% doanh thu' và yêu cầu sprint này giảm một nửa độ trễ API. Bạn phản hồi thế nào?"</strong><br/>
    <em>Câu trả lời mẫu ngắn:</em> "Em đồng ý tốc độ ảnh hưởng trực tiếp tới người dùng, nhưng làm rõ rằng con số 100 ms = 1% không phải hằng số đúng với mọi sản phẩm. Em đề xuất đo phân rã thời gian đầu-cuối (frontend, mạng, API, CSDL) và đối chiếu với SLO/hành vi rời bỏ thật của người dùng mình trước, tìm xem phần trăm lớn nhất của thời gian chờ đang nằm ở đâu rồi ưu tiên sửa điểm có tác động lớn nhất kèm mục tiêu đo được."<br/>
    <em>Câu hỏi đào sâu "vì sao":</em> "Nếu API hiện chỉ tốn 40 ms còn trình duyệt mất 2,5 giây tải và chạy JavaScript thì sao?" (Giảm một nửa API chỉ bớt được 20 ms — người dùng không hề cảm nhận được — trong khi tối ưu dung lượng bundle JS và <strong>LCP</strong> — Largest Contentful Paint, thời gian hiển thị xong nội dung chính của trang, Ch 11 — mới giải quyết đúng vấn đề.)<br/>
    <em>Lỗi hay gặp:</em> Gật đầu nhận ngay KPI giảm 50% độ trễ API mà không kiểm xem backend có thật sự chiếm phần lớn tổng thời gian chờ hay không.</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Chạy Demo 1 trên máy bạn: <code>node chay/perf-0-8-bat-dau-tai-day/01-quan-pho-va-nut-that.mjs</code>. Ghi lại tỉ lệ tăng p99 giữa 1 khách và 20 khách ở <code>/api/search</code>, và xem p99 của <code>/api/rooms</code> tăng bao nhiêu lần trong lượt chạy giờ trưa pha trộn so với lúc chỉ 1 khách chạy riêng.</li>
<li>Chạy Demo 2: <code>node chay/perf-0-8-bat-dau-tai-day/02-do-truoc-sua-sau.mjs</code>. Ghi lại trung vị RPS và p95 qua 5 vòng xen kẽ đo trên chính máy bạn cho cả 3 chế độ (<code>baseline</code>, <code>wrong-guess</code>, <code>real-fix</code>).</li>
<li>Trong tệp <code>01-quan-pho-va-nut-that.mjs</code>, tạm sửa mức đồng thời <code>20</code> thành <code>40</code>, chạy lại rồi quan sát điều gì xảy ra với RPS so với p99 (xong nhớ trả lại số cũ).</li>
<li>Viết ra đề tài dự án xuyên suốt khoá bạn chọn (LabFlow hoặc một biến thể) cùng 3 endpoint cụ thể muốn đo, và ghi 1 câu dự đoán tầng nào bạn <em>nghi</em> sẽ nghẽn đầu tiên (để tới các chương sau tự kiểm chứng bằng số đo).</li>
</ol>
<pre><code class="language-bash">node chay/perf-0-8-bat-dau-tai-day/01-quan-pho-va-nut-that.mjs
node chay/perf-0-8-bat-dau-tai-day/02-do-truoc-sua-sau.mjs
node chay/perf-0-8-bat-dau-tai-day/03-ab-kiem-chung.mjs</code></pre>
<p><strong>Đạt khi:</strong> Cả 3 lệnh thoát với mã 0 và <code>loi: 0</code> trên máy bạn, bạn ghi được bảng số đo trung vị 5 vòng RPS và p95 trước/sau của Demo 2 (thấy rõ <code>real-fix</code> vượt xa <code>wrong-guess</code> nhiều lần trong khi <code>wrong-guess</code> quanh mức 1,0×), và bạn đã chốt tên đề tài dự án cuối khoá kèm 3 endpoint mục tiêu.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Throughput (thông lượng — RPS)</span><span class="v">Số lượng request hoặc đơn vị công việc mà hệ thống hoàn thành trong mỗi giây.</span></div>
  <div class="kv"><span class="k">Latency (độ trễ)</span><span class="v">Tổng thời gian từ lúc client gửi request tới khi nhận xong phản hồi (gồm thời gian xếp hàng chờ + thời gian xử lý).</span></div>
  <div class="kv"><span class="k">Percentile — p50, p95, p99 (phân vị)</span><span class="v">Giá trị ở vị trí 50%, 95% hay 99% sau khi sắp xếp độ trễ tăng dần; p99 phơi bày đuôi chậm mà số trung bình giấu mất, và không được lấy trung bình phân vị giữa các nhóm.</span></div>
  <div class="kv"><span class="k">Bottleneck (nút thắt)</span><span class="v">Tài nguyên hoặc công đoạn bị giới hạn nhất, quyết định trần thông lượng của toàn bộ hệ thống.</span></div>
  <div class="kv"><span class="k">Saturation (bão hoà)</span><span class="v">Trạng thái tài nguyên không còn theo kịp lượng việc đổ vào, làm hàng đợi và độ trễ vọt lên dựng đứng.</span></div>
  <div class="kv"><span class="k">Closed vs Open model (mô hình tải đóng vs mở)</span><span class="v">Đóng: chờ xong mới gửi tiếp (dễ dính coordinated omission — đo thiếu hàng đợi); mở: gửi theo nhịp giờ bất chấp server chậm.</span></div>
  <div class="kv"><span class="k">Baseline &amp; SLO (mốc ban đầu &amp; mục tiêu mức dịch vụ)</span><span class="v">Baseline là bộ số đo chuẩn trước khi sửa; SLO là ngưỡng đo được đặt trước (ví dụ: p95 dưới 200 ms, lỗi dưới 1%).</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Hiệu năng quy về bốn khái niệm quán phở giờ trưa: <strong>thông lượng</strong> (số bát/phút), <strong>độ trễ</strong> (chờ + nấu), <strong>nút thắt</strong> (bếp nào nghẽn) và <strong>bão hoà</strong> (hàng người xếp dài ra ngoài cửa).</li>
  <li>Bấm 1 request trên laptop chỉ kiểm tra đúng/sai, không nói gì về sức chịu tải — Demo 1 (tách server sang tiến trình riêng) cho thấy <code>/api/search</code> vọt p99 gấp ~59 lần ở 20 khách và kéo p99 của <code>/api/rooms</code> tăng hơn 100 lần so với lúc chạy một mình với 1 khách.</li>
  <li>Tính phân vị bằng cách sắp xếp rồi lấy đúng vị trí, và <strong>tuyệt đối không cộng hay lấy trung bình p99 giữa các endpoint/máy chủ</strong>; phân biệt rõ mô hình tải đóng (dễ dính coordinated omission) với mô hình tải mở.</li>
  <li>Từ những cú sập lớn (HealthCare.gov 2013, Pokémon Go 2016, Ticketmaster 2022) tới sự cố thật trên VPS 6 GB của <code>cuongthai.com</code> (OOM exit 137, Cloudflare cắt 524), bài học chung là phải load test trước khi mở cửa, chuẩn bị phòng chờ/giảm tải và cô lập phép đo.</li>
  <li>Demo 2 (trung vị 5 vòng xen kẽ sau warm-up) đã chứng minh luật vàng: tối ưu đoán mò chỉ đổi RPS <code>1,01×</code>, trong khi sửa đúng nút thắt nhân RPS lên <strong>3,6×</strong> và giảm p95 gấp 5 lần. Luôn đo trước, sửa một thứ, rồi đo lại.</li>
  <li>Chỉ load test hệ thống của mình hoặc có văn bản đồng ý; mọi demo cục bộ trong khoá này chỉ chạy trên <code>127.0.0.1</code>.</li>
</ul>

<h3>📚 Tài liệu đầy đủ</h3>
<p>Sách nền tảng rất đáng đọc (tìm theo tên sách và tác giả): <strong>Systems Performance</strong> (Brendan Gregg) và <strong>The Art of Capacity Planning</strong> (John Allspaw). Tài liệu trực tuyến chính thức dùng xuyên suốt khoá:</p>
<a class="link-card" href="https://grafana.com/docs/k6/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Grafana k6</span><span class="lc-sub">Tài liệu chuẩn về kịch bản JavaScript, scenario, executor và threshold cho CI (học ở Chương 3–4).</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/monitoring-distributed-systems/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book — Monitoring Distributed Systems</span><span class="lc-sub">Chương gốc định nghĩa Bốn Tín Hiệu Vàng (độ trễ, lưu lượng, lỗi, bão hoà).</span></span>
</a>
<a class="link-card" href="https://www.brendangregg.com/usemethod.html" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Brendan Gregg — Phương pháp USE (The USE Method)</span><span class="lc-sub">Bảng kiểm theo Utilization, Saturation, Errors (~2012) giúp khoanh nhanh nút thắt phần cứng và hệ điều hành.</span></span>
</a>
<a class="link-card" href="https://www.brendangregg.com/flamegraphs.html" target="_blank" rel="noopener">
  <span class="lc-ico">🔥</span>
  <span class="lc-body"><span class="lc-title">Brendan Gregg — Flame Graphs</span><span class="lc-sub">Tài liệu gốc về biểu đồ ngọn lửa (khoảng 2011) giúp đọc ra hàm nóng nhất dưới tải.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/en/learn/getting-started/profiling" target="_blank" rel="noopener">
  <span class="lc-ico">🟢</span>
  <span class="lc-body"><span class="lc-title">Node.js Learn — Profiling Node.js Applications</span><span class="lc-sub">Hướng dẫn chính thức dùng bộ đo CPU tích hợp sẵn (<code>--prof</code>, <code>--cpu-prof</code>) cho backend Node.js.</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/pgbench.html" target="_blank" rel="noopener">
  <span class="lc-ico">🐘</span>
  <span class="lc-body"><span class="lc-title">Tài liệu PostgreSQL — pgbench</span><span class="lc-sub">Hướng dẫn chính thức chạy benchmark tải SQL thật trên PostgreSQL.</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/pgstatstatements.html" target="_blank" rel="noopener">
  <span class="lc-ico">🔍</span>
  <span class="lc-body"><span class="lc-title">Tài liệu PostgreSQL — pg_stat_statements</span><span class="lc-sub">Cách xếp hạng truy vấn theo tổng thời gian chạy dưới tải thay vì đoán mò.</span></span>
</a>
<a class="link-card" href="https://github.com/brettwooldridge/HikariCP/wiki/About-Pool-Sizing" target="_blank" rel="noopener">
  <span class="lc-ico">🏊</span>
  <span class="lc-body"><span class="lc-title">HikariCP Wiki — About Pool Sizing</span><span class="lc-sub">Bài viết kinh điển giải thích vì sao đặt bể kết nối CSDL quá lớn lại làm hệ thống chậm đi.</span></span>
</a>
<a class="link-card" href="https://httpd.apache.org/docs/2.4/programs/ab.html" target="_blank" rel="noopener">
  <span class="lc-ico">🛠️</span>
  <span class="lc-body"><span class="lc-title">Tài liệu Apache — ab (ApacheBench)</span><span class="lc-sub">Giải thích tham số và bảng kết quả của công cụ <code>ab</code> vừa dùng ở Demo 3.</span></span>
</a>
<a class="link-card" href="https://discord.com/blog/how-discord-stores-trillions-of-messages" target="_blank" rel="noopener">
  <span class="lc-ico">💬</span>
  <span class="lc-body"><span class="lc-title">Discord Engineering — How Discord Stores Trillions of Messages (2023)</span><span class="lc-sub">Tình huống production thật: giảm p99 đọc tin cũ từ 40–125 ms xuống 15 ms bằng số đo và đổi kiến trúc.</span></span>
</a>
<div class="note-ct"><p><strong>Bài tiếp theo:</strong> <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-9-bat-dau-hoc-xong">Bắt đầu tại đây (2/2)</a> đi sâu vào bốn vai trò nghề nghiệp, bản đồ chi tiết Mục 0 + 14 chương và luật vàng "một thay đổi, một phép đo, một con số".</p></div>
</div>
`,
    },
    {
      title: "Start here (2/2) — What you can do after this course, and how to study it|||Bắt đầu tại đây (2/2) — Học xong làm được gì, và học khoá này thế nào",
      slug: "perf-0-9-bat-dau-hoc-xong",
      type: "LESSON",
      isFreePreview: true,
      description: "So sánh 4 vai trò nghề hiệu năng, bản đồ vòng lặp 5 bước toàn khoá, 4 khoá nền cần biết, luật vàng một thay đổi một phép đo kèm 3 demo chạy thật và nhịp học theo tuần.",
      content: `
<div class="ml-en">
<span class="eyebrow">Section 0 · Start here (2/2) · Roles, course map and the golden rule</span>
<h2>Know what roles this course unlocks, follow the five-step map, and enforce one change per measurement</h2>
<p class="lead">In <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-8-bat-dau-tai-day">Start here (1/2)</a>, you saw how a pho-shop queue explains latency, throughput, bottlenecks, and why optimising by guesswork fails. Now we answer the practical questions that keep you focused through all 14 chapters: what happens when a team lacks performance discipline, which four engineering roles use these skills daily, how the entire course maps onto one repeatable five-step loop, what you actually need from your four foundation courses, why the golden rule (<em>one change, one measurement, one number</em>) catches bugs that bundled PRs hide, and how to pace your weekly study without burning out.</p>

<h3>1. What goes wrong when a team has no performance discipline?</h3>
<p>Students and junior engineers rarely crash production because they forgot syntax. They crash launches — or waste entire sprints — because they treat performance as casual tinkering instead of an experiment. Three everyday failures happen over and over again:</p>
<ul>
  <li><strong>The night-before-demo "mega-optimisation" commit (team project / capstone projects):</strong> Your LabFlow API feels sluggish during rehearsal, so someone edits four things in one commit — adds a cache, rewrites a SQL query, tweaks a pool setting, and changes JSON formatting — without recording a baseline. On demo morning, p99 latency is worse and errors spike, and nobody knows which of the four edits broke it.</li>
  <li><strong>The rejected internship pull request ("feels faster"):</strong> During an internship at a software company, you submit a PR titled <em>"Optimise booking search"</em> with zero baseline numbers, no reproducible load script, and no before/after p95 table. A senior reviewer rejects it immediately: without evidence, "optimisation" is just extra code complexity that nobody can verify.</li>
  <li><strong>Jumping to the wrong culprit under pressure (real production lessons):</strong> On <code>cuongthai.com</code>, an <code>Upstream stream ended without a terminal response event</code> error was nearly logged as a broken LLM model — until checking host state revealed another benchmark was running concurrently on the same machine; re-running on a quiet host succeeded cleanly. At global scale, consider the <strong>Cloudflare outage of 18/11/2025</strong> (official postmortem): at 11:05 UTC, a ClickHouse permission change caused a Bot Management feature file to contain duplicate rows and nearly double in size; when pushed globally, it exceeded a hardcoded pre-allocation limit of 200 features inside the core FL2 proxy (Rust, unhandled <code>unwrap()</code>), triggering 5xx errors from 11:20 UTC. Because the status page happened to fail coincidentally, responders <em>initially suspected a massive DDoS attack</em> before isolating the internal cause. Notice the distinct lessons here: <code>cuongthai.com</code> warns you to verify host interference before blaming code or models, while Cloudflare 18/11/2025 teaches you both <strong>never to conclude "DDoS" without measured evidence</strong> and <strong>to validate internally generated config files against hard limits</strong> — preventing blast radius by checking file size/bounds before wide distribution, rolling out progressively (phased rollout), and keeping a global kill switch.</li>
</ul>

<h3>2. What you can do after this course — four career roles side by side</h3>
<p>Performance engineering is not reserved for a rare specialist title. Whether your goal is passing a backend internship interview at an outsourcing company, keeping your own VPS product like <code>cuongthai.com</code> fast under a traffic surge, or eventually operating million-user platforms, four real-world roles rely on this exact toolkit:</p>
<table>
  <thead>
    <tr><th>Role</th><th>Core question they own</th><th>Primary skills &amp; chapters in this course</th><th>Concrete deliverable you can show in a CV / interview</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Backend Developer (load-aware)</strong><br/>Node.js / Spring Boot</td><td>"Why is my API slow under 200 concurrent users, and how do I fix the code, query, or cache without breaking anything?"</td><td>Profiling Node.js (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-6-2-cpu-prof">Ch 6</a>) &amp; Java (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-7-1-jfr">Ch 7</a>), slow SQL / N+1 / pool sizing (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-8-2-tim-cham">Ch 8</a>), Redis &amp; CDN caching (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-9-4-do-cache">Ch 9</a>), smoke tests in CI (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-4-5-ci">Ch 4</a>).</td><td>A pull request that cuts endpoint p95 by multiples, backed by a reproducible load script, a CPU profile or <code>EXPLAIN</code> plan, and a before/after table.</td></tr>
    <tr><td><strong>SRE (Site Reliability Engineer)</strong></td><td>"Will the whole stack survive peak day (enrolment morning, flash sale) within our SLO and budget?"</td><td>SLO pass/fail gates (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-4-tieu-chi">Ch 2</a>), USE/RED/Four Golden Signals (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-4-use-red">Ch 1</a>), Linux &amp; container CPU throttling / OOM (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-10-1-60-giay">Ch 10</a>), capacity planning &amp; cost per request (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-12-1-uoc-luong">Ch 12</a>).</td><td>A capacity plan built from real breakpoint measurements, Grafana dashboards pairing load with host saturation, and automated SLO alerts.</td></tr>
    <tr><td><strong>Performance Engineer</strong></td><td>"Across browser, CDN, proxy, app, DB, and kernel, where is the highest-ROI bottleneck right now?"</td><td>All five stages end-to-end: open-model load generation (Ch 2–4), flame graphs (visual call-stack charts where bar width equals CPU time) &amp; memory analysis (Ch 6–7), DB contention (Ch 8), Linux/eBPF overview (Ch 10), Core Web Vitals (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-11-1-cwv">Ch 11</a>), continuous profiling (Ch 12).</td><td>An end-to-end performance audit report ranking bottlenecks by measured impact, with verified fixes and regression guards (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-12-3-thoai-lui">Ch 12.3</a>, applied in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-14-4-bao-cao">Ch 14</a>).</td></tr>
    <tr><td><strong>QA / Performance Tester</strong></td><td>"Does release v2.4 meet the agreed p95, throughput, and stability SLOs under realistic user journeys?"</td><td>Test types — smoke, load, stress, spike, soak, breakpoint (Ch 2), realistic journeys &amp; data seeding (Ch 2–3), Grafana k6 (Ch 3–4), Apache JMeter &amp; Gatling (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-5-4-chon">Ch 5</a>), CI thresholds.</td><td>A version-controlled k6/JMeter/Gatling suite modelled from production access logs, plus a clear go/no-go release sign-off report.</td></tr>
  </tbody>
</table>

<p>If you are a Node.js backend student preparing for internships, notice the sweet spot: mastering the <strong>Backend Developer</strong> column first immediately puts you ahead of most junior candidates, while adding the <strong>SRE</strong> and <strong>QA Performance</strong> essentials lets you run your own systems (like <code>cuongthai.com</code>) safely without depending on guesswork.</p>

<h3>3. The course map: five repeatable stages across Section 0 + 14 chapters</h3>
<p>Think of the whole course as one disciplined engineering loop — never a random pile of tools. Every performance investigation you will ever run in your career follows these five stages in order:</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Stage 1</span><span class="lz-t">Measure Right</span><span class="lz-d">Choose honest metrics (p50/p95/p99, RPS, errors, saturation), avoid <strong>coordinated omission</strong> (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-5-coordinated-omission">↪ Lesson 1.5</a> — where a load tool waits for a slow reply before sending the next request, hiding real queueing time), and write pass/fail SLOs first.</span></div>
  <div class="lz-step"><span class="lz-k">Stage 2</span><span class="lz-t">Generate Load</span><span class="lz-d">Pick the right test type and open/closed model, then drive realistic traffic with k6, JMeter, Gatling, or <code>ab</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Stage 3</span><span class="lz-t">Find the Bottleneck</span><span class="lz-d">Use profilers, flame graphs, <code>pg_stat_statements</code>, cache hit ratios, and Linux/container stats to point at the exact culprit.</span></div>
  <div class="lz-step"><span class="lz-k">Stage 4</span><span class="lz-t">Change One Thing</span><span class="lz-d">Fix only the single biggest bottleneck — unblocking code, indexing SQL, sizing pools, caching, or removing CPU throttling.</span></div>
  <div class="lz-step"><span class="lz-k">Stage 5</span><span class="lz-t">Re-measure &amp; Guard</span><span class="lz-d">Re-run the identical test, log before/after numbers, estimate peak capacity, and lock the win with CI regression gates.</span></div>
</div>

<p>Now see how every chapter of this course plugs straight into those five stages — and what concrete output you finish with at each block:</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">0</span><div class="lz-nbody"><div class="lz-ntitle">Section 0 — Mindset, safety &amp; lab setup</div><div class="lz-nsub">Everyday mental model (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-8-bat-dau-tai-day">0.8</a>), roles &amp; golden rule (this lesson), bridge to prior courses (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-1-neu-da-hoc">0.1</a>), lawful testing boundaries (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-2-an-toan">0.2</a>), and building the full local target stack (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-3-cai-lab">0.3</a>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">1–2</span><div class="lz-nbody"><div class="lz-ntitle">Stage 1 (Measure right) — Ch 1 &amp; Ch 2</div><div class="lz-nsub">Percentiles (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-1-do-tre">1.1</a>), Little's Law, saturation knee, USE/RED/Four Golden Signals (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-4-use-red">1.4</a>), coordinated omission (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-5-coordinated-omission">1.5</a>), 6 test types, open vs closed models (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-2-mo-dong">2.2</a>), realistic journeys, and SLO criteria (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-4-tieu-chi">2.4</a>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">3–5</span><div class="lz-nbody"><div class="lz-ntitle">Stage 2 (Generate load) — Ch 3, Ch 4 &amp; Ch 5</div><div class="lz-nsub">Grafana k6 from first script and thresholds (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-3-3-threshold">3.3</a>) to open-model <strong>executors</strong> (k6 scheduling engines that control how virtual users or arrival rates run over time), Prometheus/Grafana streaming, and CI automation (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-4-5-ci">4.5</a>); plus reading JMeter, Gatling, and quick CLI tools (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-5-4-chon">5.4</a>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">6–11</span><div class="lz-nbody"><div class="lz-ntitle">Stages 3 &amp; 4 (Find bottlenecks &amp; fix one layer at a time) — Ch 6 to Ch 11</div><div class="lz-nsub">App layer: Node.js profiling &amp; flame graphs (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-6-3-flamegraph">Ch 6</a>) and Java/Spring Boot JFR, GC, threads (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-7-1-jfr">Ch 7</a>). Data layer: PostgreSQL slow queries, N+1, pool sizing (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-8-2-tim-cham">Ch 8</a>) and Redis/Cloudflare caching (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-9-4-do-cache">Ch 9</a>). Infra &amp; browser: Linux/Docker/nginx (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-10-1-60-giay">Ch 10</a>) and Core Web Vitals (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-11-1-cwv">Ch 11</a>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">12–14</span><div class="lz-nbody"><div class="lz-ntitle">Stage 5 (Re-measure, guard &amp; prove it) — Ch 12, Ch 13 &amp; Ch 14</div><div class="lz-nsub">Capacity planning, cost per request, CI regression checks &amp; continuous profiling (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-12-3-thoai-lui">Ch 12</a>), interview scenario rounds (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-13-1-phong-van">Ch 13</a>), and the full LabFlow/cuongthai.com capstone report (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-14-1-moc">Ch 14</a>).</div></div></div>
</div>

<h3>4. Four foundation courses — what you actually need from each</h3>
<p>This course is self-contained from zero (every unfamiliar term is explained on the spot), yet four foundation courses on this site make your journey dramatically faster. Use this readiness checklist to see what plugs in where — without re-studying whole courses unnecessarily:</p>
<table>
  <thead>
    <tr><th>Foundation course</th><th>Minimum skill needed here</th><th>Where it plugs into THIS course</th><th>Quick refresher if rusty</th></tr>
  </thead>
  <tbody>
    <tr><td><a href="/courses/observability-monitoring">Observability &amp; Monitoring</a></td><td>Read latency percentiles, RED/USE metrics, event loop lag, and SLO concepts.</td><td>Ch 1 (measuring right), Ch 2 (SLO criteria), Ch 4 (Grafana dashboards), Ch 6 (Node runtime metrics).</td><td><a href="/courses/observability-monitoring/learn?lessonSlug=obs-4-5-thu-thap-cai-gi">4.5 — Which metrics to collect</a> · <a href="/courses/observability-monitoring/learn?lessonSlug=obs-5-1-tre-vong-lap">5.1 — Event loop lag</a></td></tr>
    <tr><td><a href="/courses/postgresql">PostgreSQL</a></td><td>Understand B-tree indexes, basic <code>EXPLAIN</code> plans, and why DB connections are finite.</td><td>Ch 8 (slow queries under load, N+1, pool sizing, lock contention) and Ch 14 (capstone).</td><td><a href="/courses/postgresql/learn?lessonSlug=postgresql-10-1-doc-explain">10.1 — Reading EXPLAIN</a> · <a href="/courses/postgresql/learn?lessonSlug=postgresql-14-2-pool-pgbouncer">14.2 — Connection pooling</a></td></tr>
    <tr><td><a href="/courses/redis">Redis</a></td><td>Know cache-aside (read cache → miss → DB → write cache), TTL, and cache stampedes.</td><td>Ch 9 (multi-layer caching, cold vs warm load tests, measuring real p95 impact).</td><td><a href="/courses/redis/learn?lessonSlug=rd-6-5-do-bo-dem">6.5 — Measuring your cache</a></td></tr>
    <tr><td><a href="/courses/nodejs">Node.js</a><br/>(plus <a href="/courses/spring-boot">Spring Boot</a> for Ch 7)</td><td>Understand the single-threaded event loop, async I/O vs blocking CPU work, and writing an Express/HTTP endpoint.</td><td>Ch 3–4 (JS scripts in k6), Ch 6 (Node CPU/heap profiling &amp; worker threads), and Ch 7 if you also use Java/Spring Boot.</td><td><a href="/courses/nodejs/learn?lessonSlug=nodejs-2-4-chan-event-loop">2.4 — Blocking the event loop</a></td></tr>
  </tbody>
</table>

<div class="callout ok"><p>↪ Already learned in <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-1-1-quy-trinh">Debugging Methodically 1.1 — The scientific debugging loop</a>, <a href="/courses/observability-monitoring/learn?lessonSlug=obs-4-5-thu-thap-cai-gi">Observability 4.5</a>, <a href="/courses/postgresql/learn?lessonSlug=postgresql-10-1-doc-explain">PostgreSQL 10.1</a>, <a href="/courses/redis/learn?lessonSlug=rd-6-5-do-bo-dem">Redis 6.5</a>, and <a href="/courses/nodejs/learn?lessonSlug=nodejs-2-4-chan-event-loop">Node.js 2.4</a>: you already practised forming one testable hypothesis at a time, choosing core metrics, reading an <code>EXPLAIN</code> plan, measuring a cache, and seeing event-loop blocking.</p></div>
<p>In <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-1-neu-da-hoc">Lesson 0.1</a> we zoom in on the exact gap between those courses and driving live load; meanwhile, advanced scaling topics like <a href="/courses/kubernetes">Kubernetes</a>, <a href="/courses/distributed-systems">Distributed Systems</a>, <a href="/courses/kafka">Apache Kafka</a>, <a href="/courses/background-jobs">Queues &amp; Background Jobs</a>, <a href="/courses/van-hanh-he-thong-lon">Operating Systems at Scale</a>, and <a href="/courses/ddos-protection">DDoS Protection</a> will be studied in depth in their own dedicated courses.</p>

<h3>5. The golden rule: one change, one measurement, one number (Demo 1)</h3>
<p>If you remember only one sentence from Section 0, make it this: <strong>one change, one measurement, one number.</strong></p>
<p>Picture tasting a pho broth pot that feels bland. If you dump salt, sugar, fish sauce, and chilli oil into the pot <em>all at once</em> and taste again, the broth might taste better overall — yet you have no idea which ingredient rescued it, which ingredient did nothing, and whether the fish sauce quietly ruined the aroma. Tuning a web API works the exact same way:</p>
<ul>
  <li><strong>One change:</strong> Test exactly one hypothesis per run (one index, one data structure, one pool limit, or one caching rule).</li>
  <li><strong>One repeatable measurement:</strong> Run the identical workload, dataset, and <strong>warm-up</strong> (sending unmeasured initial requests so caches and the <strong>JIT</strong> — Just-In-Time compiler in V8/JVM that compiles hot functions into fast machine code — stabilise before timing starts) on a quiet host, across multiple interleaved rounds.</li>
  <li><strong>One primary target number:</strong> Decide <em>before</em> you run which metric makes the KEEP/REVERT decision (for example, <code>p95</code> latency at concurrency 12 with <code>0</code> errors).</li>
</ul>

<p>Let us prove why bundling multiple changes is dangerous using a live Node.js experiment on <code>127.0.0.1:19706</code> (zero external packages, server isolated in a separate child process <code>--server</code>). Imagine a developer rushing a single PR titled <em>"Optimise <code>/api/bookings/feed</code>"</em> with <strong>three edits mixed together</strong>:</p>
<ol>
  <li><strong>Change A (Good):</strong> Replace a linear scan over 16,000 bookings with an <strong>O(1)</strong> (constant-time — direct lookup by key regardless of list size) <code>Map</code> lookup by room.</li>
  <li><strong>Change B (Guesswork micro-tweak):</strong> Rewrite a tiny title string concatenation to a template literal.</li>
  <li><strong>Change C (Hidden regression):</strong> Add a synchronous <code>auditPayloadSync()</code> call that runs <code>JSON.stringify</code> + 6 SHA-256 hashes over all 400 room bookings on every read request.</li>
</ol>
<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-0-9-bat-dau-hoc-xong/01-mot-thay-doi-mot-phep-do.mjs (core excerpt)</span>
<span class="tok-comment">// Run: node chay/perf-0-9-bat-dau-hoc-xong/01-mot-thay-doi-mot-phep-do.mjs</span>
function auditPayloadSync(items) {
  <span class="tok-comment">// Change C (hidden regression): synchronous JSON stringify + SHA-256 loop on every read</span>
  const serialized = JSON.stringify(items);
  let digest = '';
  for (let i = 0; i &lt; 6; i++) {
    digest = crypto.createHash('sha256').update(serialized + i).digest('hex');
  }
  return digest.slice(0, 12);
}

<span class="tok-comment">// Inside the child-process HTTP server (/api/bookings/feed):</span>
let matched;
if (mode === 'baseline') {
  matched = [];
  for (let i = 0; i &lt; bookings.length; i++) {
    if (bookings[i].roomCode.toUpperCase() === room.toUpperCase()) matched.push(bookings[i]);
  }
} else {
  <span class="tok-comment">// Change A (good): O(1) lookup via pre-indexed Map (mode === 'only_a' stops here, with B &amp; C off)</span>
  matched = byRoom.get(room) || [];
}
const heading = mode === 'a_plus_b' || mode === 'bundled_abc'
  ? &#96;Lich phong &#36;{room}&#96;
  : ['Lich', ' ', 'phong', ' ', room].join('');
let auditTag = null;
if (mode === 'a_plus_c' || mode === 'bundled_abc') auditTag = auditPayloadSync(matched);</code></pre>
<p>Each printed row in the output maps directly to one <code>mode</code> query parameter on the server:</p>
<table>
  <thead>
    <tr><th>Output label</th><th>Server <code>mode</code> ID</th><th>Active edits</th></tr>
  </thead>
  <tbody>
    <tr><td><code>0. Baseline (ban goc)</code></td><td><code>baseline</code></td><td>Original linear scan (none)</td></tr>
    <tr><td><code>X. Gop 3 sua 1 luc (A + B + C)</code></td><td><code>bundled_abc</code></td><td>A + B + C bundled together</td></tr>
    <tr><td><code>1. Chi sua A (Map chi muc)</code></td><td><code>only_a</code></td><td>Only A (pre-indexed <code>Map</code>; B and C off)</td></tr>
    <tr><td><code>2. Sua A + B (ghep chuoi)</code></td><td><code>a_plus_b</code></td><td>A + B</td></tr>
    <tr><td><code>3. Sua A + C (them audit dong bo)</code></td><td><code>a_plus_c</code></td><td>A + C</td></tr>
  </tbody>
</table>
<p>Measured on the authoring machine (macOS arm64, Node 26.8.1), median of 5 interleaved rounds after warm-up (closed workload model, 240 requests/round at concurrency 12) — your machine's numbers will differ:</p>
<div class="out">=== Demo 1: Gop 3 thay doi vs Luat vang 1 thay doi = 1 phep do ===
(Server tien trinh rieng 127.0.0.1:19706 | mo hinh dong | trung vi 5 vong xen ke, 240 req/vong, c=12)
0. Baseline (ban goc)             | med RPS: 2580.5 (2328..2637) | p50:  3.80 ms | p95:  7.14 ms | p99:  7.66 ms | loi: 0
X. Gop 3 sua 1 luc (A + B + C)    | med RPS: 3794.5 (3759..3832) | p50:  3.53 ms | p95:  4.18 ms | p99:  4.79 ms | loi: 0
1. Chi sua A (Map chi muc)        | med RPS: 6624.1 (6308..6868) | p50:  1.97 ms | p95:  2.09 ms | p99:  2.45 ms | loi: 0
2. Sua A + B (ghep chuoi)         | med RPS: 6347.8 (6155..7044) | p50:  1.94 ms | p95:  2.05 ms | p99:  3.08 ms | loi: 0
3. Sua A + C (them audit dong bo) | med RPS: 3862.9 (3746..3878) | p50:  3.56 ms | p95:  3.95 ms | p99:  4.76 ms | loi: 0
--- Nhat ky quyet dinh theo 1 con so muc tieu (p95) ---
Gop A+B+C: p95 giam tu 7.14 ms -&gt; 4.18 ms (trong co ve thang, NHUNG da lot loi C!)
Tach le buoc 1 (+A): p95 7.14 -&gt; 2.09 ms | RPS 2.57x =&gt; GIU A
Tach le buoc 2 (+B): p95 2.09 -&gt; 2.05 ms | RPS 0.96x =&gt; BO B (khoang chong nhau, chua du bang chung - giu code gon)
Tach le buoc 3 (+C): p95 2.09 -&gt; 3.95 ms | RPS 0.58x =&gt; CHAN C (gay thoai lui ro ret)
Chenh lech thuc te: Chi giu A nhanh hon Gop A+B+C 1.75x ve RPS!</div>

<p>Pause and appreciate what just happened right in front of your eyes:</p>
<ol>
  <li><strong>The bundled PR (<code>X. Gop 3 sua 1 luc</code> / <code>bundled_abc</code>) looked like a victory!</strong> Compared to <code>0. Baseline</code>, <code>p95</code> dropped from <code>7.14 ms</code> to <code>4.18 ms</code> and median RPS rose from <code>2,580.5</code> to <code>3,794.5</code>. Almost any hurried developer would celebrate, screenshot that number, and merge all three edits.</li>
  <li><strong>Isolating Change A alone revealed the hidden theft:</strong> <code>1. Chi sua A</code> (<code>only_a</code>) hit <code>6,624.1 RPS</code> and <code>p95: 2.09 ms</code> — <strong>1.75× higher throughput</strong> and half the p95 latency of the bundled PR! Change A's huge win had completely camouflaged Change C's CPU regression.</li>
  <li><strong>Isolating Change B caught an unproven tweak:</strong> <code>2. Sua A + B</code> (<code>a_plus_b</code>) stayed at <code>p95: 2.05 ms</code> and <code>0.96×</code> median RPS, with heavily overlapping min..max RPS ranges (<code>6308..6868</code> vs <code>6155..7044</code>). Follow the practical rule: <strong>overlapping ranges = no proven difference</strong>. Also note an important caveat: <strong>5 interleaved rounds is a small sample with weak statistical power</strong>, so "DROP B" scientifically means <em>"insufficient evidence of a worthwhile gain"</em> — not proof that B has zero effect — and under the golden rule we drop unproven tweaks to keep the codebase clean.</li>
  <li><strong>Isolating Change C caught the culprit immediately:</strong> Adding C on top of A (<code>3. Sua A + C</code> / <code>a_plus_c</code>) crashed throughput to <code>0.58×</code> (<code>6,624.1 → 3,862.9 RPS</code>) and nearly doubled <code>p95</code> (<code>2.09 → 3.95 ms</code>).</li>
</ol>
<p><strong>Important scope note on workload model:</strong> Demo 1 (just like <code>ab</code> in Demo 3) uses a <strong>closed workload model</strong> — 12 fixed workers each waiting for a response before sending the next request. A closed model is fine here for a <em>relative A-vs-B comparison</em> between code variants on the same host, but it hides queueing delays when a real public site slows down; you will learn why production web tests require an <strong>open workload model</strong> and how to avoid <strong>coordinated omission</strong> in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-5-coordinated-omission">Lesson 1.5</a> and <a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-2-mo-dong">Lesson 2.2</a>.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — Bundling three "optimisations" into one PR to save measurement time.</strong> A big improvement in one place easily hides a performance regression in another. You ship slower code, pollute the codebase with useless tweaks, and lose the ability to roll back safely. One hypothesis, one measurement, one KEEP/REVERT decision is actually <em>faster</em> than debugging a tangled PR next week.</p></div>

<h3>6. Previewing Stage 3 of the map: catching the culprit with <code>node --cpu-prof</code> (Demo 2)</h3>
<p>Suppose Change C had already slipped into your codebase months ago, and you had no idea which function was burning CPU. Instead of reading 2,000 lines of code and guessing, Stage 3 of our course map uses a <strong>CPU profiler</strong> (think of a blood test or kitchen heat map: every 200 microseconds it snaps a picture of which function is currently running on the CPU).</p>
<p>Node.js ships with a built-in profiler flag — <code>--cpu-prof</code> — requiring zero extra packages. Demo 2 spawns our <code>a_plus_c</code> server on <code>127.0.0.1:19707</code> with <code>--cpu-prof</code>, fires 600 concurrent requests, stops the server cleanly so Node writes the <code>.cpuprofile</code> JSON file, and tallies the hottest functions automatically:</p>
<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-0-9-bat-dau-hoc-xong/02-tim-nut-that-cpu-prof.mjs (core excerpt)</span>
<span class="tok-comment">// Run: node chay/perf-0-9-bat-dau-hoc-xong/02-tim-nut-that-cpu-prof.mjs</span>
const child = spawn(
  process.execPath,
  ['--cpu-prof', &#96;--cpu-prof-dir=&#36;{profDir}&#96;, '--cpu-prof-interval=200', scriptPath, '--server'],
  { stdio: ['ignore', 'pipe', 'pipe'] }
);
<span class="tok-comment">// Send 600 concurrent requests (c=12), stop cleanly via /__stop, then parse *.cpuprofile JSON</span>
<span class="tok-comment">// and tally both inclusive time (function + callees) and self time (function body itself).</span></code></pre>
<p>Measured on the authoring machine (macOS arm64, Node 26.8.1), one run — sample counts vary slightly between runs:</p>
<div class="out">=== Demo 2: Tim nut that bang node --cpu-prof (khong doan mo) ===
Tong mau CPU hoat dong (bo idle): 574 mau | Da gui: 600 request
Top ham chiem ty le thoi gian CPU cao nhat (inclusive - bao gom ham con):
  - handleBookingRequest [02-tim-nut-that-cpu-prof.mjs] | tong:  68.3% ( 392 mau) | tu than: 7 mau
  - auditPayloadSync [02-tim-nut-that-cpu-prof.mjs] | tong:  57.1% ( 328 mau) | tu than: 85 mau
  - update [hash]                                  | tong:  38.7% ( 222 mau) | tu than: 222 mau
  - (anonymous) [02-tim-nut-that-cpu-prof.mjs]     | tong:   1.9% (  11 mau) | tu than: 1 mau
  - digest [hash]                                  | tong:   0.9% (   5 mau) | tu than: 5 mau
  - buildByRoom [02-tim-nut-that-cpu-prof.mjs]     | tong:   0.5% (   3 mau) | tu than: 3 mau
Ket luan: Profiler chi thang ten auditPayloadSync va cac ham JSON/hash ben trong no!</div>

<p>Read two numbers per line and you already understand the heart of profiling (taught visually with flame graphs in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-6-2-cpu-prof">Lesson 6.2</a> and <a href="/courses/performance-load-testing/learn?lessonSlug=perf-6-3-flamegraph">Lesson 6.3</a>):</p>
<ul>
  <li><strong>Inclusive time (<code>tong</code>):</strong> Percentage of active CPU samples where this function <em>or anything it called</em> was on the call stack. <code>handleBookingRequest</code> sits at <code>68.3%</code> (392 samples), and inside it <code>auditPayloadSync</code> alone accounts for <code>57.1%</code> (328 samples)!</li>
  <li><strong>Self time (<code>tu than</code>):</strong> Samples directly inside that function's own body. <code>handleBookingRequest</code> has only <code>7</code> self samples (it is just routing), whereas <code>update [hash]</code> has <code>222</code> self samples (<code>38.7%</code> of all active CPU!) — proving the SHA-256 loop inside <code>auditPayloadSync</code> is the true CPU furnace.</li>
</ul>

<h3>7. Measurement hygiene &amp; the Performance Experiment Log (Demo 3)</h3>
<p>Even with one change at a time, dirty measurements will lie to you. Remember the real <code>cuongthai.com</code> incident where an overlapping benchmark caused an LLM stream error that was almost blamed on the model. Let us reproduce that exact trap locally using ApacheBench (<code>ab</code>) on <code>127.0.0.1:19708</code>: we run <strong>the exact same server with zero code changes</strong> first on a quiet machine, and seconds later while background CPU workers simulate a Docker build, Zoom call, or parallel benchmark sharing the same host:</p>
<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-0-9-bat-dau-hoc-xong/03-nhieu-nen-va-ab.mjs (core excerpt)</span>
<span class="tok-comment">// Run: node chay/perf-0-9-bat-dau-hoc-xong/03-nhieu-nen-va-ab.mjs</span>
async function findAbBinary() {
  <span class="tok-comment">// Look up 'ab' in PATH (Ubuntu/WSL: sudo apt install apache2-utils; macOS also has /usr/sbin/ab)</span>
  const candidates = process.platform === 'darwin' ? ['ab', '/usr/sbin/ab'] : ['ab'];
  for (const bin of candidates) {
    try { await execFileAsync(bin, ['-V'], { timeout: 3000 }); return bin; } catch {}
  }
  return null; <span class="tok-comment">// Falls back automatically to built-in Node closed-model runner if ab is absent</span>
}
<span class="tok-comment">// Run 1: quiet host. Run 2: exact same server + background CPU worker threads (no code changed).</span></code></pre>
<p>Measured on the authoring machine (macOS arm64, Node 26.8.1, ApacheBench 2.3), one run — your machine's numbers will differ (on Ubuntu/Linux/WSL install <code>ab</code> via <code>sudo apt install apache2-utils</code>; on Windows without <code>ab</code>, the script automatically falls back to its built-in Node.js closed-model driver so it still exits cleanly with code 0; note that <code>ab</code> uses a closed workload model, and we cover why open models are needed for public traffic in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-2-mo-dong">Lesson 2.2</a>):</p>
<div class="out">=== Demo 3: Cung 1 server, 0 dong code sua — anh huong cua nhieu nen ===
Lenh do: ab -n 8000 -c 15 http://127.0.0.1:19708/api/rooms
1. May yen tinh (sach)          | RPS: 19017.87 | TB: 0.789 ms | p50:  1 ms | p95:  1 ms | p99:   2 ms | max:  14 ms | loi: 0
2. Co nhieu nen (10 worker CPU) | RPS: 10178.44 | TB: 1.474 ms | p50:  1 ms | p95:  4 ms | p99:  14 ms | max:  36 ms | loi: 0
Ket luan: Khong sua code nao ma RPS van tut 46.5% chi vi chay chong tai nen!
--- Mau dong Nhat ky do hieu nang (Performance Experiment Log) ---
| Lan do | Moi truong | Cong cu | RPS | p95 | p99 | Loi | Ghi chu |
| #01    | darwin-arm64 Node v26.8.1 | ab -n 8000 -c 15 | 19017.87 | 1 ms | 2 ms | 0 | May sach, da warm-up |
| #02    | darwin-arm64 Node v26.8.1 | ab -n 8000 -c 15 | 10178.44 | 4 ms | 14 ms | 0 | BO QUA - co nhieu nen 10 CPU |</div>

<p>Zero lines of code changed, yet throughput plunged <strong>46.5%</strong> (<code>19,017.87 → 10,178.44 RPS</code>), mean request time nearly doubled (<code>0.789 ms → 1.474 ms</code>), max latency jumped from <code>14 ms</code> to <code>36 ms</code>, and <code>p99</code> climbed from <code>~2 ms</code> to <code>14 ms</code> purely from background CPU contention! Important caveat on reading <code>ab</code> output: <code>ab</code> rounds percentiles to whole milliseconds, so when clean mean latency is <code>0.789 ms</code>, a printed <code>1 ms</code> or <code>2 ms</code> carries heavy rounding uncertainty — never quote the raw <code>p99</code> ratio as an exact multiplier; trust the <strong>RPS drop (−46.5%)</strong>, mean shift, and <strong>max jump (14 → 36 ms)</strong> first. Also notice how <code>p50</code> still showed a calm <code>1 ms</code> while the tail surged — another reason never to rely on median alone.</p>

<p>To prevent measurement amnesia across 14 chapters (and at work), create one Markdown file called <code>perf-log.md</code> inside your capstone repo right now and record every run using this template:</p>
<pre><code class="language-text"># Performance Experiment Log — LabFlow API
Target SLO: GET /api/bookings/feed -&gt; p95 &lt; 100 ms, errors &lt; 1% at 150 RPS
Host: macOS arm64 | Node v22 LTS | Docker 4 GB RAM | Dataset: 100,000 rows

| Run | Date &amp; Commit | Single Change Tested | Command / Script | RPS | p50 | p95 | p99 | Err% | Decision &amp; Notes |
|-----|---------------|----------------------|------------------|-----|-----|-----|-----|------|------------------|
| #01 | 2026-12-06 a1b2c3 | Baseline (warm-up 60s) | k6 run feed.js | 92  | 42ms| 285ms| 410ms| 0.0% | BASELINE (fails SLO) |
| #02 | 2026-12-06 d4e5f6 | Add composite index | k6 run feed.js | 240 | 14ms| 68ms | 112ms| 0.0% | KEEP (p95 -76%) |</code></pre>
<p><em>(This log template is a reference format, not executed code; you will populate your own live entries starting in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-3-cai-lab">Lesson 0.3</a> and across every chapter's Project Milestone.)</em></p>

<div class="pitfall co-tieu-de"><p><strong>Trap — Comparing a noisy afternoon run against a quiet midnight run.</strong> Benchmarking while running a Docker build, video call, heavy browser tabs, or overlapping cron job turns your numbers into random noise. Before every serious run: close heavy apps, verify nothing else is contending for CPU/disk (on a VPS, check active jobs first), warm up the target, and tag any noisy run as <code>DISCARD</code> in your experiment log.</p></div>

<h3>8. How to study this course without burning out — weekly rhythm and three tracks</h3>
<p>Reading nearly 100 lessons (70 core lessons, 14 labs, and 14 quizzes) like a novel will leave you with zero muscle memory. Performance is a lab sport. Follow this four-step weekly rhythm for every chapter:</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">1. Read &amp; Re-run</span><span class="lz-v">Read the lesson, then run every demo script on your own machine and compare your numbers (shapes matter more than matching exact milliseconds).</span></div>
  <div class="lz-layer"><span class="lz-k">2. Break It Once</span><span class="lz-v">Tweak one parameter — double concurrency, disable warm-up, or re-introduce a slow query — to see with your own eyes how p95/p99 reacts.</span></div>
  <div class="lz-layer"><span class="lz-k">3. Lab + Milestone</span><span class="lz-v">Complete the chapter's Lab &amp; Project Milestone (🛠) on your chosen capstone API (LabFlow or your variant) and append one clean row to <code>perf-log.md</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">4. Quiz + Speak It</span><span class="lz-v">Take the 8-question scenario quiz, then explain one before/after result out loud in 60 seconds — exactly how you will tell it in an interview.</span></div>
</div>

<p>Choose the study track that matches your current calendar:</p>
<table>
  <thead>
    <tr><th>Study track</th><th>Pace &amp; duration</th><th>Chapters to prioritise</th><th>Best suited for</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Track A — Fast-track for internship / team-project</strong></td><td>4 weeks<br/>(6–8 hrs/week)</td><td>Section 0 → Ch 1–3 → Ch 6 (Node.js) <em>or</em> Ch 7 (Java) → Ch 8 (PostgreSQL) → Ch 9 (Cache) → Ch 13 (Interviews).</td><td>Students preparing for an upcoming backend internship interview or capstone demo within a month.</td></tr>
    <tr><td><strong>Track B — Complete mastery (Recommended)</strong></td><td>10–12 weeks<br/>(4–5 hrs/week)</td><td>Section 0 + Chapters 1–14 in order, including every Lab, Project Milestone, and Capstone report.</td><td>Building production-grade mastery while balancing university courses and self-hosting a real app like <code>cuongthai.com</code>.</td></tr>
    <tr><td><strong>Track C — Role / stack focus</strong></td><td>Flexible</td><td><strong>Node.js focus:</strong> dive deep into Ch 6, skim Ch 7 for concepts. <strong>Spring Boot focus:</strong> dive deep into Ch 7, skim Ch 6. <strong>QA focus:</strong> master Ch 1–5 &amp; Ch 12–13.</td><td>Learners already working in one runtime or aiming directly at QA Performance / SRE roles.</td></tr>
  </tbody>
</table>
<div class="note-ct"><p><strong>About the demo helpers (<code>cong-cu/</code>):</strong> Every script in Start here (1/2) and (2/2) uses pure built-in Node.js plus <code>ab</code> so you can run them immediately today. Starting in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-3-cai-lab">Lesson 0.3 — Building the lab</a>, we assemble the full Docker Compose stack (nginx + Express/Spring Boot + PostgreSQL + Redis + k6) and walk through the reusable local helper scripts line by line.</p></div>

<h3>9. What if... and the attacker's angle on blind optimisation</h3>
<p><strong>What if</strong> you skip writing an experiment log because "I will remember what I changed"? Two weeks later, when a teammate asks why pool size is set to <code>15</code> instead of <code>50</code>, nobody remembers — someone bumps it back to <code>50</code> and re-creates the outage. <strong>What if</strong> you point <code>ab</code> or <code>k6</code> at a live site you do not own "just to practise"? That crosses into unauthorised load / Denial-of-Service behaviour; always restrict tests to <code>127.0.0.1</code> or systems you own with written sign-off (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-2-an-toan">Lesson 0.2</a>).</p>
<p><strong>The attacker's angle (hunting silent regressions):</strong> When a team merges bundled PRs without per-change measurements or CI performance gates, silent CPU/SQL regressions — like Demo 1's synchronous <code>auditPayloadSync</code>, an unindexed filter, or a catastrophic regex causing <strong>ReDoS</strong> (Regular Expression Denial of Service — a crafted input triggering exponential regex backtracking that freezes the CPU on a single request) — quietly reach production. An attacker does not need a giant botnet to take down your site: they probe endpoints for response-time spikes, find the single regressed route, and send a modest stream of requests to saturate CPU or starve the DB connection pool until the whole service collapses. <strong>How to defend:</strong> enforce the golden rule (one change, one measurement), wire automated smoke performance thresholds into CI (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-4-5-ci">Lesson 4.5</a> and <a href="/courses/performance-load-testing/learn?lessonSlug=perf-12-3-thoai-lui">Lesson 12.3</a>), enforce timeouts/rate limits (Ch 10), and study malicious traffic defence in depth in <a href="/courses/ddos-protection">DDoS Protection</a>.</p>

<h3>How teams do this at work</h3>
<ul>
  <li><strong>Shared language grounded in published frameworks:</strong> In the <strong>Google SRE Book</strong> (<em>Monitoring Distributed Systems</em>), teams align service health around the Four Golden Signals (latency, traffic, errors, saturation) and SLOs, while <strong>Brendan Gregg's USE Method</strong> (Utilization, Saturation, Errors) guides host-resource diagnosis. Before a major release, Backend, QA Performance, and SRE review those exact shared signals rather than arguing from intuition.</li>
  <li><strong>One PR, one hypothesis with evidence (common engineering convention):</strong> Adding a short <em>Performance Impact</em> block to PR templates for hot paths is a widespread engineering convention across many teams (not unique to any single company): baseline commit, reproducible command, dataset size, before/after p50/p95/p99/RPS, and profiler or <code>EXPLAIN</code> evidence.</li>
  <li><strong>Performance regressions treated like defects:</strong> Following SLO and error-budget discipline (Google SRE) and treating slowness as an incident worthy of a postmortem (Ch 12.5), a PR that drops throughput by 40% (like Change C in Demo 1) or trips a CI threshold is blocked or reverted just like a failing unit test, rather than waived through because "it still returns 200 OK".</li>
</ul>

<h3>What interviewers will ask</h3>
<ol>
  <li><strong>[Intern / Fresher] "You made three performance edits in one branch and p95 fell from 180 ms to 70 ms. Your Tech Lead asks you to split and measure each edit separately — why?"</strong><br/>
    <em>Model answer:</em> "Because one large win can completely mask a useless edit or even a real regression — just like our Demo 1 where Change A hid Change C's CPU cost. Splitting and measuring one change at a time proves which edit drove the gain, lets us drop dead complexity, and makes rollbacks surgical."<br/>
    <em>Follow-up "why":</em> "What if an edit's effect is tiny and noisy?" (Warm up first, run multiple interleaved rounds, compare medians and min..max ranges; overlapping ranges mean insufficient evidence of a real difference — and with only a few rounds statistical power is weak — so unless the change is worth a larger benchmark, drop it to avoid unverified code complexity.)<br/>
    <em>Common mistake:</em> Saying "As long as overall p95 improved, splitting just wastes time."</li>
  <li><strong>[Intern / Fresher] "Between Backend Developer, SRE, and QA Performance Tester, who writes load tests and who fixes bottlenecks?"</strong><br/>
    <em>Model answer:</em> "QA Performance or Performance Engineers typically own end-to-end test plans, realistic traffic mixes, and release sign-off reports; Backend Developers own diagnosing and fixing application code, SQL queries, and caching — plus writing lightweight smoke tests for their own APIs; SREs own SLOs, observability, container/host limits, and capacity planning. Because bottlenecks cross layers, all three need to read the same metrics and profiles."<br/>
    <em>Follow-up "why":</em> "Why should a junior backend developer know how to run a profiler or read a k6 summary?" (So they can reproduce a bottleneck locally, verify their own fix before opening a PR, and stop ping-ponging tickets with QA/SRE.)<br/>
    <em>Common mistake:</em> Claiming "Load testing is solely QA's job; backend only implements features."</li>
  <li><strong>[1–2 years] "Exact same commit, zero code changes — yet this morning's benchmark is 40% slower than last night's. What do you check before blaming the code?"</strong><br/>
    <em>Model answer:</em> "I check measurement hygiene first: is a background job, build, cron, or overlapping benchmark consuming CPU/RAM/disk on the target or load generator (as in Demo 3 and the <code>cuongthai.com</code> incident)? Was JIT/cache warmed up identically? Did the staging dataset size, cache hit ratio, or network path change? Only after confirming an isolated, reproducible baseline do I suspect the runtime or dependency."<br/>
    <em>Follow-up "why":</em> "How do you prevent noisy numbers from breaking CI?" (Isolate runners, use fixed datasets, warm up, run median of multiple runs, and run lightweight sanity checks on PRs while keeping full load runs on dedicated staging.)<br/>
    <em>Common mistake:</em> Immediately blaming Node.js, PostgreSQL, or an external library without inspecting host contention.</li>
  <li><strong>[3+ years] "A critical launch is four weeks away and the team currently has zero performance tests or dashboards. How do you introduce a process without over-engineering?"</strong><br/>
    <em>Model answer:</em> "Follow the five-stage loop minimally: (1) pick the top 3–5 business-critical flows and agree on simple SLOs (p95, error rate, target RPS); (2) collect baseline RED/USE signals on staging with realistic data volume; (3) run one open-model load test matching real traffic ratios to find the 1–2 largest bottlenecks; (4) fix them one change at a time with an experiment log; (5) add one fast CI smoke threshold so regressions never sneak back in."<br/>
    <em>Follow-up "why":</em> "How do you justify the time to product stakeholders?" (Translate risk into launch outcomes — preventing checkout timeouts, 502/524 outages, and weekend firefighting — with a clear pass/fail SLO report.)<br/>
    <em>Common mistake:</em> Proposing an expensive distributed testing platform or full rewrite before capturing a single baseline number.</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
  <li>Run Demo 1 on your own machine: <code>node chay/perf-0-9-bat-dau-hoc-xong/01-mot-thay-doi-mot-phep-do.mjs</code>. Compare the median RPS and p95 of row <code>X. Gop 3 sua 1 luc (A + B + C)</code> (mode <code>bundled_abc</code>) vs row <code>1. Chi sua A (Map chi muc)</code> (mode <code>only_a</code>) to see on your hardware how much throughput Change C silently stole.</li>
  <li>Run Demo 2: <code>node chay/perf-0-9-bat-dau-hoc-xong/02-tim-nut-that-cpu-prof.mjs</code>. Inspect the top functions and note the difference between inclusive samples (<code>tong</code>) for <code>handleBookingRequest</code> vs self samples (<code>tu than</code>) for <code>update [hash]</code>.</li>
  <li>Run Demo 3: <code>node chay/perf-0-9-bat-dau-hoc-xong/03-nhieu-nen-va-ab.mjs</code> (macOS includes <code>ab</code>; on Ubuntu/WSL install via <code>sudo apt install apache2-utils</code>; if <code>ab</code> is not installed on Windows/Linux, the script automatically falls back to its built-in Node.js closed-model driver). Observe the RPS drop and tail latency jump caused purely by background CPU workers with zero code changes.</li>
  <li>Create a real file named <code>perf-log.md</code> in your capstone workspace using the template in Section 7, paste your Demo 1 and Demo 3 numbers as runs <code>#01–#03</code>, and write one line at the top stating which study track (A, B, or C) and weekly schedule you commit to.</li>
</ol>
<pre><code class="language-bash">node chay/perf-0-9-bat-dau-hoc-xong/01-mot-thay-doi-mot-phep-do.mjs
node chay/perf-0-9-bat-dau-hoc-xong/02-tim-nut-that-cpu-prof.mjs
node chay/perf-0-9-bat-dau-hoc-xong/03-nhieu-nen-va-ab.mjs</code></pre>
<p><strong>Done when:</strong> All three scripts exit with code 0 and zero HTTP errors (using <code>ab</code> or the automatic Node.js fallback in Demo 3), you can explain in two sentences why <code>1. Chi sua A</code> (<code>only_a</code>) beat <code>X. Gop 3 sua 1 luc</code> (<code>bundled_abc</code>) and how <code>--cpu-prof</code> pinpointed <code>auditPayloadSync</code>, and your <code>perf-log.md</code> file contains your chosen study track plus your machine's real measurements.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Golden rule (1 change = 1 measurement = 1 number)</span><span class="v">The scientific discipline of testing one isolated hypothesis per run against a pre-agreed target metric before deciding to keep or revert.</span></div>
  <div class="kv"><span class="k">Performance regression</span><span class="v">An unintended slowdown or higher error/resource cost introduced by a code, query, or configuration change.</span></div>
  <div class="kv"><span class="k">CPU profiling (<code>--cpu-prof</code>)</span><span class="v">Periodically sampling the call stack under load to measure which functions consume the most CPU time.</span></div>
  <div class="kv"><span class="k">Inclusive vs Self time</span><span class="v">Inclusive time counts a function plus everything it calls; self time counts only work executed directly inside that function's own body.</span></div>
  <div class="kv"><span class="k">Measurement noise / Noisy neighbour</span><span class="v">Unrelated processes sharing CPU, memory, disk, or network with the system under test, distorting latency and throughput numbers.</span></div>
  <div class="kv"><span class="k">Warm-up &amp; JIT (Just-In-Time)</span><span class="v">Running unmeasured requests first so caches fill and the runtime's JIT compiler (V8/JVM) finishes compiling hot code paths into fast machine code.</span></div>
  <div class="kv"><span class="k">Coordinated omission</span><span class="v">A measurement trap in closed-model load tools that wait for slow responses before sending new requests, hiding real user queueing time (Lesson 1.5).</span></div>
  <div class="kv"><span class="k">Performance Experiment Log</span><span class="v">A dated table recording commit, host specs, single change tested, exact load command, metrics, and KEEP/REVERT decision for every run.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>Performance work fails most often from missing discipline — bundled edits, missing baselines, and noisy hosts — not from missing exotic tools.</li>
  <li>Four roles share this course's toolkit: <strong>Backend Developer</strong> (code/SQL/cache fixes), <strong>SRE</strong> (SLOs, saturation, capacity), <strong>Performance Engineer</strong> (cross-stack profiling), and <strong>QA Performance Tester</strong> (realistic suites and release gates).</li>
  <li>Every chapter in Section 0 + Chapters 1–14 fits one five-step loop: <strong>measure right → generate load → find the bottleneck → change one thing → re-measure &amp; guard</strong>.</li>
  <li>Demo 1 proved the golden rule: bundling A+B+C (<code>X. Gop 3 sua 1 luc</code>) hid Change C's CPU regression behind Change A's win, costing <strong>1.75× throughput</strong> compared to keeping only A (<code>1. Chi sua A</code>).</li>
  <li>Demo 2 showed how built-in <code>node --cpu-prof</code> pinpoints <code>auditPayloadSync</code> (<code>57.1%</code> inclusive) and <code>update [hash]</code> (<code>38.7%</code> self) without guessing; Demo 3 showed background CPU noise alone slashed RPS by <strong>46.5%</strong>, pushed max latency from <code>14 ms</code> to <code>36 ms</code>, and moved <code>p99</code> from <code>~2 ms</code> to <code>14 ms</code> (whole-ms rounded by <code>ab</code>) with zero code changes.</li>
  <li>Pick your study track (4-week fast-track or 10–12 week full route), keep a <code>perf-log.md</code> from Day 1, and follow the weekly rhythm: run → break → lab/milestone → quiz &amp; explain out loud.</li>
</ul>

<a class="link-card" href="https://blog.cloudflare.com/18-november-2025-outage/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">Cloudflare Engineering — 18 November 2025 Outage Postmortem</span><span class="lc-sub">Real incident showing why internal config files need hard-limit validation and phased rollout, and why responders verify root cause with data instead of assuming DDoS.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/en/learn/getting-started/profiling" target="_blank" rel="noopener">
  <span class="lc-ico">🟢</span>
  <span class="lc-body"><span class="lc-title">Node.js Official Guide — Profiling Node.js Applications</span><span class="lc-sub">Official reference for built-in Node.js profiling flags previewed in Demo 2 and studied deeply in Chapter 6.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/table-of-contents/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book — Site Reliability Engineering</span><span class="lc-sub">Foundational reference for how SREs pair SLOs, monitoring, load testing, and capacity planning in production teams.</span></span>
</a>
<a class="link-card" href="https://grafana.com/docs/k6/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Grafana k6 Official Documentation</span><span class="lc-sub">Primary load-testing reference for Chapters 3–4: JavaScript scenarios, open-model executors, and CI thresholds.</span></span>
</a>
<a class="link-card" href="https://www.brendangregg.com/usemethod.html" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Brendan Gregg — The USE Method</span><span class="lc-sub">Resource-saturation checklist linking load test observations to CPU, memory, disk, and network bottlenecks.</span></span>
</a>
<a class="link-card" href="https://httpd.apache.org/docs/2.4/programs/ab.html" target="_blank" rel="noopener">
  <span class="lc-ico">🧪</span>
  <span class="lc-body"><span class="lc-title">Apache HTTP Server Docs — ab (ApacheBench)</span><span class="lc-sub">Official flag reference for the local benchmarking tool executed in Demo 3.</span></span>
</a>
<div class="note-ct"><p><strong>Next up:</strong> <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-1-neu-da-hoc">Lesson 0.1</a> zooms in on exactly what this course adds if you already studied Observability, PostgreSQL, Redis, or System Design — so you never waste a minute re-learning basics.</p></div>
</div>

<div class="ml-vi">
<span class="eyebrow">Mục 0 · Bắt đầu tại đây (2/2) · Vai trò, bản đồ và luật vàng</span>
<h2>Học xong khoá này bạn làm được việc gì, đi qua bản đồ nào và giữ kỷ luật gì để đo đâu trúng đó</h2>
<p class="lead">Ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-8-bat-dau-tai-day">Bắt đầu tại đây (1/2)</a>, bạn đã dùng hình ảnh quán phở giờ trưa để hiểu độ trễ, thông lượng, nút thắt và tự thấy tối ưu bằng đoán mò vô nghĩa ra sao. Bài thứ hai này trả lời những câu hỏi thực tế quyết định việc bạn có đi trọn Mục 0 + 14 chương hay không: chuyện gì xảy ra khi đội phát triển thiếu kỷ luật hiệu năng, bốn vai trò nghề nghiệp dùng kiến thức này hằng ngày ra sao, toàn khoá khớp vào vòng lặp 5 bước thế nào, bạn cần biết tới đâu từ bốn khoá nền, vì sao luật vàng <em>một thay đổi — một phép đo — một con số</em> bắt được lỗi mà kiểu sửa gộp bỏ lọt, và lịch học theo tuần để vừa học trường vừa làm chủ được kỹ năng này.</p>

<h3>1. Chuyện gì xảy ra khi đội phát triển KHÔNG có phương pháp hiệu năng?</h3>
<p>Sinh viên hay lập trình viên mới đi làm hiếm khi làm sập sản phẩm vì quên cú pháp. Phần lớn những cú sập ngày ra mắt — hoặc cả tuần tối ưu công cốc — đến từ thói quen sửa hiệu năng theo kiểu mò mẫm thay vì làm thí nghiệm. Ba tình huống dưới đây lặp đi lặp lại ở mọi nơi:</p>
<ul>
  <li><strong>Cú commit "tối ưu tổng lực" đêm trước ngày bảo vệ (đồ án nhóm / dự án nhóm):</strong> Thấy API LabFlow hơi chậm lúc chạy thử, một bạn trong nhóm sửa liền bốn thứ trong cùng một commit — thêm cache, viết lại câu SQL, tăng cỡ connection pool và sửa cách định dạng JSON — mà không ghi nổi một con số mốc ban đầu (baseline). Sáng bảo vệ, độ trễ p99 còn tệ hơn và API bắn lỗi, cả nhóm không biết phải hoàn tác (rollback) phần nào.</li>
  <li><strong>Pull Request tối ưu bị trả về ở kỳ thực tập:</strong> Bạn mở PR với tiêu đề <em>"Tối ưu tìm kiếm phòng lab cho nhanh hơn"</em> nhưng không có mốc ban đầu, không có script tạo tải tái hiện được, không có bảng p95 trước/sau. Tech Lead từ chối ngay: không có số đo kiểm chứng thì mọi đoạn code "tối ưu" chỉ là gánh nặng bảo trì mới.</li>
  <li><strong>Kết luận sai thủ phạm khi gặp sự cố thật:</strong> Trên chính <code>cuongthai.com</code>, lỗi <code>Upstream stream ended without a terminal response event</code> từng suýt bị ghi vào báo cáo là "model AI hỏng" — cho tới khi kiểm tra lại trạng thái máy mới phát hiện có một phép đo tải khác đang chạy chồng cùng lúc; đo lại lúc máy vắng thì chạy bình thường. Ở quy mô toàn cầu, hãy nhớ sự cố <strong>Cloudflare ngày 18/11/2025</strong> (báo cáo nguyên nhân chính thức): lúc 11:05 UTC, một thay đổi quyền truy cập CSDL ClickHouse làm truy vấn sinh tệp cấu hình (feature file) của Bot Management trả ra các dòng trùng, khiến tệp phình gần gấp đôi; khi phát tán ra toàn mạng, tệp vượt giới hạn cấp phát sẵn 200 feature trong proxy lõi FL2 (viết bằng Rust, dính lỗi <code>unwrap()</code> không xử lý) gây lỗi 5xx từ 11:20 UTC. Vì trang trạng thái cũng hỏng trùng hợp lúc đó, đội ứng cứu <em>ban đầu nghi nhầm là một cuộc tấn công DDoS cỡ lớn</em> trước khi khoanh đúng nguyên nhân nội bộ. Hai tình huống dạy hai bài học rõ ràng: <code>cuongthai.com</code> nhắc phải kiểm tra nhiễu trên máy trước khi đổ lỗi cho code hay model; còn Cloudflare 18/11/2025 dạy vừa <strong>không kết luận DDoS khi chưa có dữ liệu chứng minh</strong>, vừa phải <strong>xác thực tệp cấu hình nội bộ theo giới hạn cứng như dữ liệu người dùng nhập</strong> — phòng tránh bằng cách kiểm tra kích thước/giới hạn tệp trước khi phát tán rộng, triển khai từng phần (phased rollout) và đặt công tắc tắt toàn cục.</li>
</ul>

<h3>2. Học xong làm được gì — so sánh 4 vai trò nghề nghiệp dùng kiến thức này</h3>
<p>Kỹ năng hiệu năng và kiểm thử tải không chỉ dành cho một chức danh hiếm có. Dù mục tiêu trước mắt của bạn là vượt qua vòng phỏng vấn thực tập backend ở một công ty outsourcing, giữ cho web tự vận hành như <code>cuongthai.com</code> đứng vững khi có bài lên xu hướng, hay mục tiêu dài hạn là vận hành hệ thống cỡ triệu người dùng (như mạng xã hội hay sàn thương mại điện tử ngày flash sale), bốn vị trí nghề nghiệp thật đều xoay quanh bộ kỹ năng trong khoá này:</p>
<table>
  <thead>
    <tr><th>Vai trò</th><th>Câu hỏi cốt lõi họ phải trả lời</th><th>Kỹ năng &amp; chương trọng tâm trong khoá</th><th>Sản phẩm cụ thể đưa được vào CV / phỏng vấn</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Backend Developer lo tải</strong><br/>(Lập trình viên backend phụ trách hiệu năng — Node.js / Spring Boot)</td><td>"Vì sao API của mình chậm khi 200 người bấm cùng lúc, và sửa code, SQL hay cache thế nào mà không làm hỏng dữ liệu?"</td><td>Profile Node.js (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-6-2-cpu-prof">Ch 6</a>) &amp; Java (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-7-1-jfr">Ch 7</a>), truy vấn chậm / N+1 / cỡ pool (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-8-2-tim-cham">Ch 8</a>), cache Redis &amp; CDN (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-9-4-do-cache">Ch 9</a>), smoke test trong CI (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-4-5-ci">Ch 4</a>).</td><td>Một PR kéo p95 của endpoint giảm nhiều lần, đính kèm script tải tái hiện được, ảnh chụp CPU profile hoặc kế hoạch <code>EXPLAIN</code> và bảng số đo trước/sau.</td></tr>
    <tr><td><strong>SRE</strong><br/>(Site Reliability Engineer — Kỹ sư độ tin cậy hệ thống)</td><td>"Cả dây chuyền hạ tầng có đứng vững ngày cao điểm (mở đăng ký môn, flash sale) trong giới hạn SLO và chi phí không?"</td><td>Tiêu chí đạt/không đạt từ SLO (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-4-tieu-chi">Ch 2</a>), USE/RED/Bốn tín hiệu vàng (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-4-use-red">Ch 1</a>), Linux &amp; bóp CPU / OOM container (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-10-1-60-giay">Ch 10</a>), ước lượng dung lượng &amp; chi phí mỗi request (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-12-1-uoc-luong">Ch 12</a>).</td><td>Bản kế hoạch dung lượng (capacity plan) tính từ breakpoint test thật, bảng Grafana đặt số liệu tải cạnh độ bão hoà máy chủ và chốt cảnh báo SLO.</td></tr>
    <tr><td><strong>Performance Engineer</strong><br/>(Kỹ sư hiệu năng chuyên sâu)</td><td>"Xuyên từ trình duyệt, CDN, proxy, ứng dụng, CSDL tới nhân hệ điều hành — nút thắt đáng sửa nhất nằm ở đâu?"</td><td>Trọn vẹn cả 5 chặng: tạo tải mô hình mở (Ch 2–4), flame graph (biểu đồ ngọn lửa có bề rộng tỉ lệ với thời gian CPU từng hàm) &amp; bộ nhớ (Ch 6–7), tranh chấp CSDL (Ch 8), Linux/eBPF nhập môn (Ch 10), Core Web Vitals (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-11-1-cwv">Ch 11</a>), profiling liên tục (Ch 12).</td><td>Báo cáo kiểm toán hiệu năng đầu-cuối xếp hạng nút thắt theo mức tác động đo được, kèm các bản sửa đã kiểm chứng và chốt chống thoái lui (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-12-3-thoai-lui">Ch 12.3</a>, áp dụng ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-14-4-bao-cao">Ch 14</a>).</td></tr>
    <tr><td><strong>QA / Performance Tester</strong><br/>(Kiểm thử viên hiệu năng)</td><td>"Bản phát hành v2.4 có đạt chuẩn p95, thông lượng và độ bền dưới hành trình người dùng thật trước khi lên production không?"</td><td>6 loại test — smoke, load, stress, spike, soak, breakpoint (Ch 2), hành trình &amp; dữ liệu mẫu sát thật (Ch 2–3), Grafana k6 (Ch 3–4), Apache JMeter &amp; Gatling (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-5-4-chon">Ch 5</a>), ngưỡng CI.</td><td>Bộ kịch bản k6/JMeter/Gatling quản lý bằng Git dựng từ log truy cập thật, kèm báo cáo duyệt phát hành (go/no-go) rõ ràng bằng số liệu.</td></tr>
  </tbody>
</table>

<p>Nếu bạn là sinh viên theo hướng Node.js sắp đi thực tập, hãy nhìn điểm rơi rất đẹp này: làm chủ cột <strong>Backend Developer lo tải</strong> đã giúp bạn nổi bật hẳn so với mặt bằng fresher chỉ biết CRUD, còn ghép thêm phần cốt lõi của <strong>SRE</strong> và <strong>QA Performance</strong> giúp bạn tự bảo vệ hệ thống thật như <code>cuongthai.com</code> mà không phải cầu may mỗi ngày cao điểm.</p>

<h3>3. Bản đồ toàn khoá: vòng lặp 5 bước xuyên suốt Mục 0 + 14 chương</h3>
<p>Đừng nhìn khoá này như một danh sách công cụ rời rạc phải học thuộc lòng. Toàn bộ 14 chương xoay quanh đúng <strong>một vòng lặp 5 bước</strong> mà mọi kỹ sư hiệu năng đều đi qua từ dự án nhỏ tới hệ thống triệu người dùng:</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Đo đúng</span><span class="lz-d">Chọn đúng thước đo (p50/p95/p99, RPS, lỗi, bão hoà), tránh <strong>coordinated omission</strong> (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-5-coordinated-omission">↪ bài 1.5</a> — khi công cụ đo đứng chờ phản hồi cũ xong mới gửi request mới, vô tình bỏ sót thời gian khách thật phải xếp hàng), và chốt tiêu chí SLO trước khi bấm chạy.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Tạo tải</span><span class="lz-d">Chọn đúng loại test và mô hình mở/đóng, rồi phát lưu lượng sát hành trình thật bằng k6, JMeter, Gatling hoặc <code>ab</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Tìm nút thắt</span><span class="lz-d">Dùng profiler, flame graph, <code>pg_stat_statements</code>, tỉ lệ trúng cache và chỉ số Linux/container để chỉ mặt đúng thủ phạm.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Sửa</span><span class="lz-d">Sửa duy nhất nút thắt lớn nhất mỗi lượt — gỡ code chặn, thêm index, chỉnh cỡ pool, đặt cache hay gỡ giới hạn CPU bóp cổ.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Đo lại</span><span class="lz-d">Chạy lại y hệt bài test cũ, ghi bảng trước/sau, quy đổi ra kế hoạch dung lượng và khoá thành quả bằng chốt chặn CI.</span></div>
</div>

<p>Dưới đây là cách Mục 0 và từng cụm chương trong 14 chương ghép khít vào đúng 5 bước đó:</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">0</span><div class="lz-nbody"><div class="lz-ntitle">Mục 0 — Tư duy, an toàn và dựng phòng thí nghiệm</div><div class="lz-nsub">Mô hình đời thường (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-8-bat-dau-tai-day">0.8</a>), vai trò &amp; luật vàng (bài này), cầu nối với các khoá cũ (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-1-neu-da-hoc">0.1</a>), ranh giới load test hợp lệ (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-2-an-toan">0.2</a>) và tự tay dựng hệ thống mục tiêu cục bộ (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-3-cai-lab">0.3</a>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">1–2</span><div class="lz-nbody"><div class="lz-ntitle">Chặng 1 (Đo đúng) — Chương 1 &amp; Chương 2</div><div class="lz-nsub">Phân vị độ trễ (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-1-do-tre">1.1</a>), định luật Little, điểm gãy bão hoà, USE/RED/Bốn tín hiệu vàng (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-4-use-red">1.4</a>), coordinated omission (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-5-coordinated-omission">1.5</a>), 6 loại test, mô hình mở vs đóng (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-2-mo-dong">2.2</a>), kịch bản sát thật và tiêu chí SLO (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-4-tieu-chi">2.4</a>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">3–5</span><div class="lz-nbody"><div class="lz-ntitle">Chặng 2 (Tạo tải) — Chương 3, Chương 4 &amp; Chương 5</div><div class="lz-nsub">Grafana k6 từ kịch bản đầu tiên, ngưỡng đạt/không đạt (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-3-3-threshold">3.3</a>) tới <strong>executor</strong> (bộ điều phối trong k6 quyết định cách sinh người dùng ảo hoặc nhịp request theo thời gian) mô hình mở, đẩy số liệu sang Prometheus/Grafana và tự động hoá trong CI (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-4-5-ci">4.5</a>); cộng thêm Apache JMeter, Gatling và bộ công cụ đo nhanh (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-5-4-chon">5.4</a>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">6–11</span><div class="lz-nbody"><div class="lz-ntitle">Chặng 3 &amp; 4 (Tìm nút thắt &amp; Sửa từng tầng) — Chương 6 tới Chương 11</div><div class="lz-nsub">Tầng ứng dụng: profile Node.js &amp; flame graph (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-6-3-flamegraph">Ch 6</a>) và Java/Spring Boot với JFR, GC, thread pool (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-7-1-jfr">Ch 7</a>). Tầng dữ liệu: PostgreSQL chậm dưới tải, N+1, cỡ pool (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-8-2-tim-cham">Ch 8</a>) và cache Redis/Cloudflare (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-9-4-do-cache">Ch 9</a>). Tầng máy chủ &amp; trình duyệt: Linux/Docker/nginx (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-10-1-60-giay">Ch 10</a>) và Core Web Vitals (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-11-1-cwv">Ch 11</a>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">12–14</span><div class="lz-nbody"><div class="lz-ntitle">Chặng 5 (Đo lại, chống thoái lui &amp; kể được bằng số) — Chương 12, 13 &amp; 14</div><div class="lz-nsub">Capacity planning (lập kế hoạch dung lượng), chi phí mỗi request, kiểm thử thoái lui CI &amp; profiling liên tục (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-12-3-thoai-lui">Ch 12</a>), vòng phỏng vấn tình huống (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-13-1-phong-van">Ch 13</a>) và dự án cuối khoá hoàn chỉnh trên LabFlow/cuongthai.com (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-14-1-moc">Ch 14</a>).</div></div></div>
</div>

<h3>4. Bốn khoá nền (Observability, PostgreSQL, Redis, Node.js) — cần biết mức nào trước khi học?</h3>
<p>Khoá này tự đủ từ con số 0 (mọi khái niệm chưa quen đều được giải thích ngay tại chỗ), nhưng bốn khoá nền có sẵn trên web sẽ là bệ phóng giúp bạn đọc biểu đồ và sửa nút thắt nhanh gấp đôi. Bạn không cần học lại trọn vẹn từng khoá kia — chỉ cần kiểm tra đúng phần tối thiểu gắn với từng chương dưới đây:</p>
<table>
  <thead>
    <tr><th>Khoá nền</th><th>Mức tối thiểu cần nắm</th><th>Gắn trực tiếp vào chương nào ở khoá NÀY</th><th>Bài ôn nhanh nếu hơi quên</th></tr>
  </thead>
  <tbody>
    <tr><td><a href="/courses/observability-monitoring">Observability &amp; Monitoring</a></td><td>Biết đọc phân vị độ trễ, chỉ số RED/USE, event loop lag (độ trễ vòng lặp sự kiện) và khái niệm SLO.</td><td>Ch 1 (đo đúng), Ch 2 (tiêu chí SLO), Ch 4 (bảng Grafana), Ch 6 (chỉ số runtime Node.js).</td><td><a href="/courses/observability-monitoring/learn?lessonSlug=obs-4-5-thu-thap-cai-gi">4.5 — Nên thu thập chỉ số nào</a> · <a href="/courses/observability-monitoring/learn?lessonSlug=obs-5-1-tre-vong-lap">5.1 — Độ trễ vòng lặp sự kiện</a></td></tr>
    <tr><td><a href="/courses/postgresql">PostgreSQL</a></td><td>Hiểu chỉ mục B-tree, biết đọc cơ bản kế hoạch <code>EXPLAIN</code> và hiểu vì sao kết nối CSDL là tài nguyên có hạn.</td><td>Ch 8 (tìm câu SQL chậm dưới tải, sửa N+1, chọn cỡ pool, tranh chấp khoá) và Ch 14 (dự án cuối khoá).</td><td><a href="/courses/postgresql/learn?lessonSlug=postgresql-10-1-doc-explain">10.1 — Đọc EXPLAIN</a> · <a href="/courses/postgresql/learn?lessonSlug=postgresql-14-2-pool-pgbouncer">14.2 — Pool trong app và trước app</a></td></tr>
    <tr><td><a href="/courses/redis">Redis</a></td><td>Hiểu khuôn cache-aside (đọc cache → trượt → đọc DB → ghi cache), thời gian sống TTL và hiện tượng giẫm đạp (stampede).</td><td>Ch 9 (chồng tầng cache, đo cache nguội vs ấm, đo tác động p95 toàn đường đi).</td><td><a href="/courses/redis/learn?lessonSlug=rd-6-5-do-bo-dem">6.5 — Đo bộ đệm</a></td></tr>
    <tr><td><a href="/courses/nodejs">Node.js</a><br/>(và <a href="/courses/spring-boot">Spring Boot</a> cho Ch 7)</td><td>Hiểu event loop đơn luồng, phân biệt I/O bất đồng bộ với code CPU đồng bộ gây chặn, và biết viết một route HTTP/Express.</td><td>Ch 3–4 (viết kịch bản k6 bằng JS), Ch 6 (profile CPU/heap Node.js &amp; worker thread), và Ch 7 nếu bạn học thêm Java/Spring Boot.</td><td><a href="/courses/nodejs/learn?lessonSlug=nodejs-2-4-chan-event-loop">2.4 — Chặn event loop</a></td></tr>
  </tbody>
</table>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-1-1-quy-trinh">Gỡ lỗi có phương pháp 1.1 — Vòng lặp khoa học</a>, <a href="/courses/observability-monitoring/learn?lessonSlug=obs-4-5-thu-thap-cai-gi">Observability 4.5</a>, <a href="/courses/postgresql/learn?lessonSlug=postgresql-10-1-doc-explain">PostgreSQL 10.1</a>, <a href="/courses/redis/learn?lessonSlug=rd-6-5-do-bo-dem">Redis 6.5</a> và <a href="/courses/nodejs/learn?lessonSlug=nodejs-2-4-chan-event-loop">Node.js 2.4</a>: bạn đã từng làm quen với tư duy kiểm chứng từng giả thuyết một, chọn bộ chỉ số cốt lõi, đọc kế hoạch <code>EXPLAIN</code>, đo bộ đệm và thấy event loop bị chặn ra sao.</p></div>
<p>Ngay ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-1-neu-da-hoc">Bài 0.1</a> tiếp theo, ta sẽ chỉ rõ từng điểm khoá này đi sâu hơn các khoá đó khi có tải thật. Còn những mảng mở rộng quy mô như <a href="/courses/kubernetes">Kubernetes</a>, <a href="/courses/distributed-systems">Hệ thống phân tán</a>, <a href="/courses/kafka">Apache Kafka</a>, <a href="/courses/background-jobs">Hàng đợi &amp; Tác vụ nền</a>, <a href="/courses/van-hanh-he-thong-lon">Vận hành hệ thống lớn</a> và <a href="/courses/ddos-protection">Chống DDoS</a> thì bạn sẽ học kỹ ở các khoá chuyên sâu riêng.</p>

<h3>5. Luật vàng: Một thay đổi, một phép đo, một con số (Demo 1 — chạy thật)</h3>
<p>Nếu chỉ được khắc ghi đúng một câu từ cả Mục 0, hãy khắc câu này: <strong>một thay đổi, một phép đo, một con số.</strong></p>
<p>Hãy tưởng tượng bạn đang nấu một nồi nước dùng phở thấy hơi nhạt. Nếu bạn đổ cùng lúc muối, đường, nước mắm và dầu ớt vào nồi rồi nếm lại, nồi phở có thể đậm đà hơn thật — nhưng bạn hoàn toàn không biết thứ nào cứu nồi nước dùng, thứ nào chẳng có tác dụng gì, và lỡ nước mắm đang làm hỏng mùi thơm thì bạn cũng chẳng hay biết. Tối ưu một API hoạt động y hệt như vậy:</p>
<ul>
  <li><strong>Một thay đổi (One change):</strong> Mỗi lượt đo chỉ đổi đúng một giả thuyết (một index, một cấu trúc dữ liệu, một cỡ pool hoặc một lớp cache).</li>
  <li><strong>Một phép đo lặp lại được (One measurement):</strong> Giữ nguyên kịch bản tải, dữ liệu mẫu, máy đo sạch nhiễu, có bước <strong>khởi động ấm (warm-up</strong> — chạy trước một lượt request không tính điểm để bộ đệm và trình biên dịch <strong>JIT</strong> [Just-In-Time: cơ chế V8/JVM biên dịch nóng các hàm chạy lặp nhiều lần sang mã máy] ổn định trước khi bấm giờ) và chạy nhiều vòng xen kẽ.</li>
  <li><strong>Một con số quyết định (One number):</strong> Chốt <em>trước khi chạy</em> con số dùng để ra quyết định GIỮ hay BỎ (ví dụ: <code>p95</code> ở độ đồng thời 12 với <code>0</code> lỗi).</li>
</ul>

<p>Hãy chứng minh tận mắt vì sao gộp nhiều thay đổi lại nguy hiểm bằng một thí nghiệm Node.js chạy thật trên <code>127.0.0.1:19706</code> (không cần cài gói ngoài, server tách hẳn sang tiến trình con <code>--server</code>). Giả sử một lập trình viên vội vã gộp <strong>ba thay đổi vào chung một PR</strong> mang tên <em>"Tối ưu <code>/api/bookings/feed</code>"</em>:</p>
<ol>
  <li><strong>Thay đổi A (Tốt):</strong> Đổi vòng lặp quét tuyến tính 16.000 lượt đặt phòng sang tra cứu <strong>O(1)</strong> (thời gian tra cứu hằng số — tìm thẳng theo khoá, không phải duyệt từng phần tử dù danh sách lớn tới đâu) bằng <code>Map</code> đã lập chỉ mục theo phòng.</li>
  <li><strong>Thay đổi B (Sửa đoán mò, tác động rất nhỏ):</strong> Sửa đoạn ghép chuỗi tiêu đề phòng sang template string.</li>
  <li><strong>Thay đổi C (Thoái lui ẩn — regression):</strong> Tiện tay thêm hàm <code>auditPayloadSync()</code> chạy đồng bộ, gọi <code>JSON.stringify</code> và băm SHA-256 lặp 6 lần trên toàn bộ 400 bản ghi của phòng ngay trong mỗi lượt đọc!</li>
</ol>
<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-0-9-bat-dau-hoc-xong/01-mot-thay-doi-mot-phep-do.mjs (phần lõi)</span>
<span class="tok-comment">// Chạy thật: node chay/perf-0-9-bat-dau-hoc-xong/01-mot-thay-doi-mot-phep-do.mjs</span>
function auditPayloadSync(items) {
  <span class="tok-comment">// Thay đổi C (thoái lui ẩn): tuần tự hoá JSON + vòng lặp SHA-256 đồng bộ ngay trên mỗi lượt đọc</span>
  const serialized = JSON.stringify(items);
  let digest = '';
  for (let i = 0; i &lt; 6; i++) {
    digest = crypto.createHash('sha256').update(serialized + i).digest('hex');
  }
  return digest.slice(0, 12);
}

<span class="tok-comment">// Bên trong HTTP server ở tiến trình con (/api/bookings/feed):</span>
let matched;
if (mode === 'baseline') {
  matched = [];
  for (let i = 0; i &lt; bookings.length; i++) {
    if (bookings[i].roomCode.toUpperCase() === room.toUpperCase()) matched.push(bookings[i]);
  }
} else {
  <span class="tok-comment">// Thay đổi A (tốt): tra cứu O(1) qua Map sẵn (mode === 'only_a' đi nhánh này và tắt cả B lẫn C)</span>
  matched = byRoom.get(room) || [];
}
const heading = mode === 'a_plus_b' || mode === 'bundled_abc'
  ? &#96;Lich phong &#36;{room}&#96;
  : ['Lich', ' ', 'phong', ' ', room].join('');
let auditTag = null;
if (mode === 'a_plus_c' || mode === 'bundled_abc') auditTag = auditPayloadSync(matched);</code></pre>
<p>Mỗi nhãn in ra trong kết quả bên dưới tương ứng trực tiếp với một tham số <code>mode</code> trên server:</p>
<table>
  <thead>
    <tr><th>Nhãn in trong output</th><th>ID <code>mode</code> trên server</th><th>Các thay đổi đang bật</th></tr>
  </thead>
  <tbody>
    <tr><td><code>0. Baseline (ban goc)</code></td><td><code>baseline</code></td><td>Bản gốc quét tuyến tính (chưa sửa gì)</td></tr>
    <tr><td><code>X. Gop 3 sua 1 luc (A + B + C)</code></td><td><code>bundled_abc</code></td><td>Gộp cả A + B + C cùng lúc</td></tr>
    <tr><td><code>1. Chi sua A (Map chi muc)</code></td><td><code>only_a</code></td><td>Chỉ bật A (tra cứu <code>Map</code>; tắt cả B và C)</td></tr>
    <tr><td><code>2. Sua A + B (ghep chuoi)</code></td><td><code>a_plus_b</code></td><td>Bật A + B</td></tr>
    <tr><td><code>3. Sua A + C (them audit dong bo)</code></td><td><code>a_plus_c</code></td><td>Bật A + C</td></tr>
  </tbody>
</table>
<p>Số đo thật trên máy soạn (macOS arm64, Node 26.8.1), trung vị qua 5 vòng chạy xen kẽ sau khởi động ấm (mô hình tải đóng, 240 request/vòng ở độ đồng thời 12) — máy bạn sẽ cho con số khác nhưng quy luật y hệt:</p>
<div class="out">=== Demo 1: Gop 3 thay doi vs Luat vang 1 thay doi = 1 phep do ===
(Server tien trinh rieng 127.0.0.1:19706 | mo hinh dong | trung vi 5 vong xen ke, 240 req/vong, c=12)
0. Baseline (ban goc)             | med RPS: 2580.5 (2328..2637) | p50:  3.80 ms | p95:  7.14 ms | p99:  7.66 ms | loi: 0
X. Gop 3 sua 1 luc (A + B + C)    | med RPS: 3794.5 (3759..3832) | p50:  3.53 ms | p95:  4.18 ms | p99:  4.79 ms | loi: 0
1. Chi sua A (Map chi muc)        | med RPS: 6624.1 (6308..6868) | p50:  1.97 ms | p95:  2.09 ms | p99:  2.45 ms | loi: 0
2. Sua A + B (ghep chuoi)         | med RPS: 6347.8 (6155..7044) | p50:  1.94 ms | p95:  2.05 ms | p99:  3.08 ms | loi: 0
3. Sua A + C (them audit dong bo) | med RPS: 3862.9 (3746..3878) | p50:  3.56 ms | p95:  3.95 ms | p99:  4.76 ms | loi: 0
--- Nhat ky quyet dinh theo 1 con so muc tieu (p95) ---
Gop A+B+C: p95 giam tu 7.14 ms -&gt; 4.18 ms (trong co ve thang, NHUNG da lot loi C!)
Tach le buoc 1 (+A): p95 7.14 -&gt; 2.09 ms | RPS 2.57x =&gt; GIU A
Tach le buoc 2 (+B): p95 2.09 -&gt; 2.05 ms | RPS 0.96x =&gt; BO B (khoang chong nhau, chua du bang chung - giu code gon)
Tach le buoc 3 (+C): p95 2.09 -&gt; 3.95 ms | RPS 0.58x =&gt; CHAN C (gay thoai lui ro ret)
Chenh lech thuc te: Chi giu A nhanh hon Gop A+B+C 1.75x ve RPS!</div>

<p>Hãy dừng lại 30 giây nhìn kỹ chuyện gì vừa diễn ra trước mắt bạn:</p>
<ol>
  <li><strong>Bản sửa gộp (<code>X. Gop 3 sua 1 luc</code> / <code>bundled_abc</code>) trông như một chiến thắng vang dội!</strong> So với <code>0. Baseline</code>, <code>p95</code> giảm từ <code>7,14 ms</code> xuống <code>4,18 ms</code> và trung vị RPS vọt từ <code>2.580,5</code> lên <code>3.794,5</code>. Hầu như ai đang vội cũng sẽ chụp màn hình báo cáo "xong rồi" và gộp cả ba sửa vào <code>main</code>.</li>
  <li><strong>Tách riêng Thay đổi A mới thấy món hời bị đánh cắp:</strong> Riêng <code>1. Chi sua A</code> (<code>only_a</code>) đạt tới <code>6.624,1 RPS</code> và <code>p95: 2,09 ms</code> — <strong>thông lượng cao gấp 1,75 lần</strong> và <code>p95</code> giảm đúng một nửa so với bản gộp A+B+C! Chiến thắng quá lớn của A đã che khuất hoàn toàn cú kéo lùi CPU của C.</li>
  <li><strong>Tách riêng Thay đổi B bắt ngay sửa đổi chưa có bằng chứng:</strong> <code>2. Sua A + B</code> (<code>a_plus_b</code>) ở mức <code>p95: 2,05 ms</code> và RPS <code>0,96×</code>, với khoảng dao động RPS 5 vòng chồng lấn mạnh lên nhau (<code>6308..6868</code> so với <code>6155..7044</code>). Hãy nhớ quy tắc thực hành: <strong>khoảng dao động chồng lấn nhau = chưa chứng minh được khác biệt thật</strong>. Lưu ý thêm một cảnh báo quan trọng: <strong>chỉ 5 vòng chạy xen kẽ có cỡ mẫu nhỏ và lực thống kê yếu</strong>, nên kết luận "BỎ B" thực chất có nghĩa là <em>"chưa đủ bằng chứng cho thấy lợi ích đáng kể"</em> chứ chưa chứng minh toán học rằng B hoàn toàn vô tác dụng — và theo luật vàng, sửa đổi nào không chứng minh được hiệu quả thì bỏ để tránh thêm code thừa.</li>
  <li><strong>Tách riêng Thay đổi C bắt tại trận kẻ phá hoại:</strong> Thêm C vào trên nền A (<code>3. Sua A + C</code> / <code>a_plus_c</code>) làm RPS tụt còn <code>0,58×</code> (<code>6.624,1 → 3.862,9 RPS</code>) và đẩy <code>p95</code> gần gấp đôi (<code>2,09 → 3,95 ms</code>) — CHẶN C ngay lập tức.</li>
</ol>
<p><strong>Lưu ý phạm vi về mô hình tải:</strong> Demo 1 (cũng giống <code>ab</code> ở Demo 3) chạy theo <strong>mô hình tải đóng (closed workload model)</strong> — cố định 12 worker, mỗi worker chờ phản hồi xong mới gửi request kế tiếp. Mô hình đóng đủ dùng ở đây để <em>so sánh tương đối</em> giữa các phiên bản code trên cùng một máy, nhưng KHÔNG phản ánh đúng độ trễ xếp hàng khi web công khai bị chậm; bạn sẽ học rõ vì sao lưu lượng Internet cần <strong>mô hình tải mở</strong> và cách tránh <strong>coordinated omission</strong> ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-5-coordinated-omission">Bài 1.5</a> và <a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-2-mo-dong">Bài 2.2</a>.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Gộp ba bản "tối ưu" vào một PR để tiết kiệm thời gian đo.</strong> Một thay đổi tốt rất dễ che khuất một thay đổi gây thoái lui (performance regression) nằm chung trong cùng PR. Hậu quả là bạn đẩy code chậm hơn mức đáng ra đạt được, nhét thêm code rườm rà vô ích và mất khả năng hoàn tác chính xác. Đo từng thay đổi một thực chất còn <em>nhanh hơn</em> việc mất cả tuần gỡ rối một PR trộn lẫn.</p></div>

<h3>6. Nhìn trước Bước 3 của bản đồ: bắt thủ phạm bằng <code>node --cpu-prof</code> (Demo 2)</h3>
<p>Giả sử Thay đổi C đã lọt vào dự án từ ba tháng trước và bạn không hề biết dòng nào đang đốt CPU. Thay vì ngồi đọc mò 2.000 dòng code, Bước 3 của bản đồ khoá dùng <strong>bộ lấy mẫu CPU (CPU profiler)</strong> — hãy liên tưởng tới phiếu xét nghiệm máu hay camera quay tua nhanh trong bếp: cứ mỗi 200 micro-giây nó chụp lại một tấm ảnh xem hàm nào đang chiếm CPU.</p>
<p>Node.js tích hợp sẵn cờ <code>--cpu-prof</code> mà không cần cài thêm bất kỳ gói nào. Demo 2 bật chính server bị lỗi C trên <code>127.0.0.1:19707</code> với cờ <code>--cpu-prof</code>, bắn 600 request đồng thời, tắt êm server để Node ghi tệp <code>.cpuprofile</code> dạng JSON, rồi tự đọc tệp đó để in top các hàm nóng nhất:</p>
<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-0-9-bat-dau-hoc-xong/02-tim-nut-that-cpu-prof.mjs (phần lõi)</span>
<span class="tok-comment">// Chạy thật: node chay/perf-0-9-bat-dau-hoc-xong/02-tim-nut-that-cpu-prof.mjs</span>
const child = spawn(
  process.execPath,
  ['--cpu-prof', &#96;--cpu-prof-dir=&#36;{profDir}&#96;, '--cpu-prof-interval=200', scriptPath, '--server'],
  { stdio: ['ignore', 'pipe', 'pipe'] }
);
<span class="tok-comment">// Bắn 600 request đồng thời (c=12), tắt êm qua /__stop, rồi phân tích tệp *.cpuprofile</span>
<span class="tok-comment">// để thống kê cả thời gian tổng (inclusive - gồm hàm con) và tự thân (self).</span></code></pre>
<p>Số đo thật trên máy soạn (macOS arm64, Node 26.8.1), một lần chạy — số mẫu có thể dao động nhẹ giữa các lần chạy:</p>
<div class="out">=== Demo 2: Tim nut that bang node --cpu-prof (khong doan mo) ===
Tong mau CPU hoat dong (bo idle): 574 mau | Da gui: 600 request
Top ham chiem ty le thoi gian CPU cao nhat (inclusive - bao gom ham con):
  - handleBookingRequest [02-tim-nut-that-cpu-prof.mjs] | tong:  68.3% ( 392 mau) | tu than: 7 mau
  - auditPayloadSync [02-tim-nut-that-cpu-prof.mjs] | tong:  57.1% ( 328 mau) | tu than: 85 mau
  - update [hash]                                  | tong:  38.7% ( 222 mau) | tu than: 222 mau
  - (anonymous) [02-tim-nut-that-cpu-prof.mjs]     | tong:   1.9% (  11 mau) | tu than: 1 mau
  - digest [hash]                                  | tong:   0.9% (   5 mau) | tu than: 5 mau
  - buildByRoom [02-tim-nut-that-cpu-prof.mjs]     | tong:   0.5% (   3 mau) | tu than: 3 mau
Ket luan: Profiler chi thang ten auditPayloadSync va cac ham JSON/hash ben trong no!</div>

<p>Đọc hai con số trên mỗi dòng là bạn đã nắm được cốt lõi của profiling (tới <a href="/courses/performance-load-testing/learn?lessonSlug=perf-6-2-cpu-prof">Bài 6.2</a> và <a href="/courses/performance-load-testing/learn?lessonSlug=perf-6-3-flamegraph">Bài 6.3</a> bạn sẽ biến chính tệp này thành biểu đồ ngọn lửa flame graph trực quan):</p>
<ul>
  <li><strong>Thời gian tổng — inclusive (<code>tong</code>):</strong> Phần trăm mẫu CPU mà hàm đó <em>hoặc bất kỳ hàm con nào nó gọi</em> đang chạy. <code>handleBookingRequest</code> chiếm <code>68,3%</code> (392 mẫu), và riêng <code>auditPayloadSync</code> bên trong nó đã gánh tới <code>57,1%</code> (328 mẫu)!</li>
  <li><strong>Thời gian tự thân — self (<code>tu than</code>):</strong> Số mẫu rơi thẳng vào thân hàm đó (không tính hàm con). <code>handleBookingRequest</code> tự thân chỉ tốn <code>7</code> mẫu (nó chỉ điều phối), còn <code>update [hash]</code> tự thân đốt tới <code>222</code> mẫu (<code>38,7%</code> tổng CPU hoạt động!) — chỉ đích danh vòng lặp SHA-256 trong <code>auditPayloadSync</code> là lò đốt CPU thật sự.</li>
</ul>

<h3>7. Vệ sinh phép đo &amp; Nhật ký thí nghiệm: vì sao nhiễu nền làm con số nói dối (Demo 3)</h3>
<p>Ngay cả khi bạn tuân thủ đổi từng thứ một, môi trường đo bẩn vẫn sẽ làm con số nói dối. Hãy nhớ lại sự cố thật trên <code>cuongthai.com</code> khi một phép đo khác chạy chồng đã làm hỏng luồng stream AI. Ta tái hiện đúng cái bẫy đó ngay trên <code>127.0.0.1:19708</code> bằng ApacheBench (<code>ab</code>): chạy <strong>cùng một server, không sửa một dòng code nào</strong> — lượt 1 khi máy yên tĩnh, lượt 2 khi có các luồng nền đốt CPU (giả lập bạn đang mở Docker build, họp Zoom hay chạy song song hai phép đo trên cùng máy):</p>
<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-0-9-bat-dau-hoc-xong/03-nhieu-nen-va-ab.mjs (phần lõi)</span>
<span class="tok-comment">// Chạy thật: node chay/perf-0-9-bat-dau-hoc-xong/03-nhieu-nen-va-ab.mjs</span>
async function findAbBinary() {
  <span class="tok-comment">// Tìm 'ab' trong PATH (Ubuntu/WSL: sudo apt install apache2-utils; macOS có thêm /usr/sbin/ab)</span>
  const candidates = process.platform === 'darwin' ? ['ab', '/usr/sbin/ab'] : ['ab'];
  for (const bin of candidates) {
    try { await execFileAsync(bin, ['-V'], { timeout: 3000 }); return bin; } catch {}
  }
  return null; <span class="tok-comment">// Tự chuyển sang bộ phát tải Node.js mô hình đóng nếu máy chưa cài ab</span>
}
<span class="tok-comment">// Lượt 1: máy yên tĩnh. Lượt 2: chính server đó + worker CPU nền (0 dòng code thay đổi).</span></code></pre>
<p>Số đo thật trên máy soạn (macOS arm64, Node 26.8.1, ApacheBench 2.3), một lần chạy — máy bạn sẽ khác (trên Ubuntu/Linux/WSL bạn cài <code>ab</code> bằng <code>sudo apt install apache2-utils</code>; trên Windows chưa cài <code>ab</code>, script sẽ tự rẽ nhánh sang bộ phát tải Node.js tích hợp cùng mô hình đóng để vẫn chạy trọn vẹn với mã thoát 0; lưu ý <code>ab</code> chạy theo mô hình tải đóng, và tới <a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-2-mo-dong">Bài 2.2</a> ta học vì sao lưu lượng Internet cần mô hình mở):</p>
<div class="out">=== Demo 3: Cung 1 server, 0 dong code sua — anh huong cua nhieu nen ===
Lenh do: ab -n 8000 -c 15 http://127.0.0.1:19708/api/rooms
1. May yen tinh (sach)          | RPS: 19017.87 | TB: 0.789 ms | p50:  1 ms | p95:  1 ms | p99:   2 ms | max:  14 ms | loi: 0
2. Co nhieu nen (10 worker CPU) | RPS: 10178.44 | TB: 1.474 ms | p50:  1 ms | p95:  4 ms | p99:  14 ms | max:  36 ms | loi: 0
Ket luan: Khong sua code nao ma RPS van tut 46.5% chi vi chay chong tai nen!
--- Mau dong Nhat ky do hieu nang (Performance Experiment Log) ---
| Lan do | Moi truong | Cong cu | RPS | p95 | p99 | Loi | Ghi chu |
| #01    | darwin-arm64 Node v26.8.1 | ab -n 8000 -c 15 | 19017.87 | 1 ms | 2 ms | 0 | May sach, da warm-up |
| #02    | darwin-arm64 Node v26.8.1 | ab -n 8000 -c 15 | 10178.44 | 4 ms | 14 ms | 0 | BO QUA - co nhieu nen 10 CPU |</div>

<p>Không đổi một ký tự code nào mà thông lượng vẫn tụt <strong>46,5%</strong> (<code>19.017,87 → 10.178,44 RPS</code>), thời gian trung bình gần gấp đôi (<code>0,789 ms → 1,474 ms</code>), độ trễ chậm nhất (<code>max</code>) tăng từ <code>14 ms</code> lên <code>36 ms</code>, và <code>p99</code> đi từ <code>~2 ms</code> lên <code>14 ms</code> hoàn toàn do tranh chấp CPU nền! Lưu ý quan trọng khi đọc output của <code>ab</code>: công cụ này <strong>làm tròn mọi phân vị ra mili-giây nguyên</strong>, mà trung bình lúc máy sạch chỉ có <code>0,789 ms</code> nên các mốc nhỏ như <code>1 ms</code> hay <code>2 ms</code> mang sai số làm tròn rất lớn — đừng bao giờ chia thẳng để tuyên bố tỉ số nhân chính xác cho <code>p99</code>; những con số đáng tin hơn là <strong>RPS tụt 46,5%</strong>, trung bình tăng gấp đôi và <strong><code>max</code> tăng 14 → 36 ms</strong>. Hãy để ý thêm: <code>p50</code> vẫn yên bình ở mức <code>1 ms</code> trong khi đuôi độ trễ đã tăng vọt — thêm một bằng chứng không bao giờ chỉ nhìn trung vị.</p>

<p>Để không bị quên mất mình đã đo gì qua 14 chương (và cả khi đi làm thật), hãy tạo sẵn một tệp Markdown tên <code>perf-log.md</code> ngay trong thư mục dự án xuyên suốt của bạn theo mẫu dưới đây:</p>
<pre><code class="language-text"># Nhật ký đo hiệu năng (Performance Experiment Log) — LabFlow API
SLO mục tiêu: GET /api/bookings/feed -&gt; p95 &lt; 100 ms, lỗi &lt; 1% ở 150 RPS
Máy đo: macOS arm64 | Node v22 LTS | Docker 4 GB RAM | Dữ liệu: 100.000 dòng

| Lần | Ngày &amp; Commit | 1 thay đổi duy nhất | Lệnh / Kịch bản | RPS | p50 | p95 | p99 | Lỗi% | Quyết định &amp; Ghi chú |
|-----|---------------|---------------------|-----------------|-----|-----|-----|-----|------|----------------------|
| #01 | 2026-12-06 a1b2c3 | Mốc gốc (warm-up 60s) | k6 run feed.js | 92  | 42ms| 285ms| 410ms| 0.0% | BASELINE (chưa đạt SLO) |
| #02 | 2026-12-06 d4e5f6 | Thêm composite index  | k6 run feed.js | 240 | 14ms| 68ms | 112ms| 0.0% | GIỮ (p95 giảm 76%) |</code></pre>
<p><em>(Mẫu bảng này chỉ là khung ghi chép, không chạy lệnh trong bài; bạn sẽ tự điền số đo thật của mình từ <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-3-cai-lab">Bài 0.3</a> và xuyên suốt các Mốc dự án mỗi chương.)</em></p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — So số đo buổi chiều (máy đang chạy đầy thứ) với số đo nửa đêm rồi hoảng hốt tưởng code chậm đi.</strong> Đo tải khi máy đang build Docker, gọi video, mở hàng chục tab trình duyệt hoặc có cron job chạy chồng sẽ biến bảng số liệu thành nhiễu ngẫu nhiên. Trước mỗi phép đo nghiêm túc: đóng bớt ứng dụng nặng, kiểm tra xem máy chủ có tác vụ nào đang chạy chồng không, khởi động ấm mục tiêu và mạnh dạn gắn nhãn <code>BỎ QUA</code> vào Nhật ký đo nếu lỡ bị nhiễu.</p></div>

<h3>8. Cách học khoá này để không bỏ cuộc — nhịp tuần và 3 lộ trình thực tế</h3>
<p>Đọc lướt gần 100 bài (gồm 70 bài học, 14 bài lab và 14 bài quiz) như đọc truyện sẽ không để lại chút phản xạ nghề nghiệp nào. Hiệu năng là môn thực hành phòng lab. Với mỗi chương, hãy giữ đúng nhịp 4 bước hằng tuần sau:</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">1. Đọc &amp; Chạy lại</span><span class="lz-v">Đọc bài tới đâu, gõ/chạy lại script demo trên chính máy của bạn tới đó và so quy luật tăng/giảm (quan trọng là tỉ lệ, không cần trùng khít mili-giây).</span></div>
  <div class="lz-layer"><span class="lz-k">2. Tự tay phá thử</span><span class="lz-v">Thử chỉnh 1 tham số — tăng gấp đôi độ đồng thời, tắt bước khởi động ấm hoặc bỏ chỉ mục — để nhìn tận mắt p95/p99 nhảy vọt thế nào.</span></div>
  <div class="lz-layer"><span class="lz-k">3. Lab + Mốc dự án</span><span class="lz-v">Làm trọn bài Lab &amp; Mốc dự án (🛠) cuối chương trên dự án xuyên suốt (LabFlow hoặc biến thể bạn chọn) và ghi thêm một dòng sạch vào <code>perf-log.md</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">4. Quiz + Nói thành lời</span><span class="lz-v">Làm bài kiểm tra tình huống 8 câu, rồi tự tập kể một kết quả trước/sau thành lời trong 60 giây — y hệt cách bạn sẽ trình bày khi phỏng vấn.</span></div>
</div>

<p>Chọn đúng một trong ba lộ trình hợp với lịch học/lịch thực tập hiện tại của bạn:</p>
<table>
  <thead>
    <tr><th>Lộ trình học</th><th>Nhịp &amp; thời lượng</th><th>Thứ tự chương ưu tiên</th><th>Hợp với ai nhất</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Nhánh A — Cấp tốc cho thực tập / đồ án nhóm</strong></td><td>4 tuần<br/>(6–8 giờ/tuần)</td><td>Mục 0 → Ch 1–3 → Ch 6 (Node.js) <em>hoặc</em> Ch 7 (Java) → Ch 8 (PostgreSQL) → Ch 9 (Cache) → Ch 13 (Phỏng vấn).</td><td>Sinh viên sắp phỏng vấn thực tập backend hoặc sắp bảo vệ đồ án trong vòng 1 tháng tới.</td></tr>
    <tr><td><strong>Nhánh B — Trọn bộ thực chiến (Khuyên dùng)</strong></td><td>10–12 tuần<br/>(4–5 giờ/tuần)</td><td>Đi tuần tự Mục 0 + Chương 1–14, làm đủ mọi bài Lab, Mốc dự án và Báo cáo cuối khoá.</td><td>Vừa học ở trường vừa xây kỹ năng vận hành vững để tự lo sản phẩm thật như <code>cuongthai.com</code>.</td></tr>
    <tr><td><strong>Nhánh C — Tập trung theo nhánh ngôn ngữ / vai trò</strong></td><td>Linh hoạt</td><td><strong>Chuyên Node.js:</strong> làm kỹ Ch 6, đọc lướt Ch 7 nắm khái niệm. <strong>Chuyên Spring Boot:</strong> làm kỹ Ch 7, đọc lướt Ch 6. <strong>Hướng QA:</strong> làm chắc Ch 1–5 và Ch 12–13.</td><td>Người đã đi làm trên một hệ sinh thái cố định hoặc nhắm thẳng vào vị trí QA Performance / SRE.</td></tr>
  </tbody>
</table>
<div class="note-ct"><p><strong>Về bộ công cụ trợ giúp lab (<code>cong-cu/</code>):</strong> Mọi demo trong hai bài mở đầu (0.8 và 0.9) đều chỉ dùng Node.js tích hợp sẵn và <code>ab</code> nên bạn chạy được ngay hôm nay. Từ <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-3-cai-lab">Bài 0.3 — Dựng lab</a>, ta sẽ dựng trọn bộ hệ thống mục tiêu (Docker Compose: nginx + Express/Spring Boot + PostgreSQL + Redis + k6) cùng các tệp trợ giúp dùng chung cho các chương sau.</p></div>

<h3>9. "Nếu… thì sao?" và góc kẻ xấu lợi dụng đội dev tối ưu mù</h3>
<p><strong>Nếu… thì sao?</strong> Nếu bạn bỏ qua việc ghi Nhật ký đo vì nghĩ <em>"mình nhớ mà"</em>? Hai tuần sau, đồng đội hỏi vì sao đặt cỡ pool là <code>15</code> thay vì <code>50</code>, không ai còn bằng chứng — ai đó tiện tay tăng lại lên <code>50</code> và tái hiện đúng sự cố cũ. Còn nếu bạn đem <code>ab</code> hay <code>k6</code> bắn thử vào cổng thông tin trường hay web công ty ngoài "cho biết"? Hành vi đó giống hệt một cuộc tấn công từ chối dịch vụ (DoS) và có thể vi phạm pháp luật lẫn điều khoản nhà mạng — luôn chỉ đo trên <code>127.0.0.1</code> hoặc hệ thống của mình có phê duyệt bằng văn bản (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-2-an-toan">Bài 0.2</a>).</p>
<p><strong>Góc kẻ xấu (săn lỗ hổng thoái lui hiệu năng):</strong> Khi đội phát triển gộp nhiều sửa trong một PR mà không đo từng thay đổi và không có chốt kiểm hiệu năng trong CI, những đoạn code thoái lui âm thầm — như hàm băm đồng bộ <code>auditPayloadSync</code> ở Demo 1, một bộ lọc thiếu chỉ mục hay một biểu thức chính quy dính <strong>ReDoS</strong> (Regular Expression Denial of Service — lỗ hổng tấn công từ chối dịch vụ bằng biểu thức chính quy khiến bộ khớp chuỗi quay lui theo cấp số mũ và treo cứng CPU chỉ với một chuỗi đầu vào ngắn) — sẽ lọt êm lên production. Kẻ tấn công không cần thuê mạng botnet khổng lồ để đánh sập băng thông: chúng chỉ cần gửi vài request thăm dò độ trễ từng endpoint, tìm đúng route vừa bị thoái lui nặng CPU hoặc giữ kết nối CSDL lâu, rồi bắn một luồng request vừa phải nhắm thẳng vào route đó để làm bão hoà CPU hoặc cạn bể kết nối, kéo sập cả trang web. <strong>Cách phòng:</strong> giữ Luật vàng một thay đổi — một phép đo, gắn ngưỡng smoke performance vào CI (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-4-5-ci">Bài 4.5</a> và <a href="/courses/performance-load-testing/learn?lessonSlug=perf-12-3-thoai-lui">Bài 12.3</a>), đặt timeout và giới hạn tần suất (Chương 10), và học phòng thủ lưu lượng độc hại chuyên sâu ở <a href="/courses/ddos-protection">Chống DDoS</a>.</p>

<h3>Ở công ty làm thế nào</h3>
<ul>
  <li><strong>Phối hợp chung bộ thước đo theo chuẩn có nguồn:</strong> Trong <strong>Google SRE Book</strong> (chương <em>Monitoring Distributed Systems</em>), các đội thống nhất sức khoẻ dịch vụ quanh Bốn tín hiệu vàng (độ trễ, lưu lượng, lỗi, bão hoà) và SLO; còn <strong>phương pháp USE của Brendan Gregg</strong> (Utilization, Saturation, Errors) là khung kiểm tra bão hoà tài nguyên máy chủ. Trước đợt phát hành lớn, Backend, QA Performance và SRE cùng đối chiếu chung bộ số liệu đó thay vì tranh cãi bằng cảm giác.</li>
  <li><strong>Một PR, một giả thuyết có bằng chứng (quy ước phổ biến):</strong> Việc thêm một mục ngắn <em>Tác động hiệu năng</em> vào mẫu mô tả PR cho các đường dẫn nóng là quy ước phổ biến ở nhiều đội kỹ thuật (không gắn riêng với một công ty cụ thể nào): ghi mã commit mốc, lệnh test tái hiện được, cỡ dữ liệu mẫu, bảng p50/p95/p99/RPS trước–sau cùng bằng chứng profiler hoặc <code>EXPLAIN</code>.</li>
  <li><strong>Coi thoái lui hiệu năng ngang hàng lỗi chức năng:</strong> Theo tinh thần quản trị SLO và ngân sách lỗi (error budget) trong sách Google SRE cũng như văn hoá viết postmortem cho sự cố chậm (Ch 12.5), một PR làm thông lượng tụt 40% (như Thay đổi C ở Demo 1) hay vi phạm ngưỡng CI sẽ bị chặn hoặc hoàn tác ngay hệt như trượt unit test, chứ không cho qua chỉ vì "API vẫn trả 200 OK".</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>[Intern / Fresher] "Bạn sửa 3 chỗ tối ưu cùng lúc trong một nhánh và thấy p95 giảm từ 180 ms xuống 70 ms. Tech Lead vẫn yêu cầu tách ra đo từng thay đổi một — vì sao?"</strong><br/>
    <em>Trả lời mẫu:</em> "Vì một thay đổi rất tốt có thể che khuất hoàn toàn một thay đổi vô ích hoặc thậm chí gây thoái lui — hệt như Demo 1 khi Thay đổi A che mất cú tụt CPU của Thay đổi C. Đo từng thay đổi một giúp biết chính xác thứ nào tạo ra hiệu quả, bỏ code thừa và dễ hoàn tác nếu có sự cố."<br/>
    <em>Câu hỏi đào sâu "vì sao":</em> "Nếu một thay đổi có tác động nhỏ và số đo hơi dao động thì làm sao phân biệt với nhiễu?" (Khởi động ấm trước, chạy nhiều vòng xen kẽ rồi so trung vị và khoảng nhỏ nhất–lớn nhất; khoảng chồng lấn nghĩa là chưa đủ bằng chứng có khác biệt thật — nhất là khi số vòng còn ít — nên trừ khi đáng chạy benchmark lớn hơn, hãy bỏ thay đổi đó để tránh thêm độ phức tạp không được chứng minh.)<br/>
    <em>Lỗi hay gặp:</em> Trả lời "Miễn p95 tổng giảm là được rồi, tách ra chỉ tốn thời gian đo."</li>
  <li><strong>[Intern / Fresher] "Giữa Backend Developer, SRE và QA Performance Tester — ai viết bài load test và ai sửa nút thắt?"</strong><br/>
    <em>Trả lời mẫu:</em> "QA Performance hoặc Performance Engineer thường chủ trì kế hoạch kiểm thử tải đầu-cuối, mô phỏng tỉ lệ người dùng thật và lập báo cáo duyệt phát hành; Backend Developer chịu trách nhiệm tìm và sửa nút thắt trong code, SQL, cache và tự viết smoke test cho API mình phụ trách; SRE quản lý SLO, giám sát tài nguyên, giới hạn container và lập kế hoạch dung lượng. Vì nút thắt đi xuyên nhiều tầng nên cả ba đều cần đọc chung một bộ số liệu và profile."<br/>
    <em>Câu hỏi đào sâu "vì sao":</em> "Bạn ứng tuyển Backend, sao cần biết chạy profiler hay đọc kết quả k6?" (Để tự tái hiện nút thắt trên máy mình, kiểm chứng bản sửa trước khi mở PR thay vì đẩy ticket qua lại với QA/SRE.)<br/>
    <em>Lỗi hay gặp:</em> Nói "Load test là việc riêng của QA, backend chỉ code tính năng."</li>
  <li><strong>[1–2 năm] "Cùng một commit, không sửa một dòng code nào — nhưng bài benchmark sáng nay chậm hơn tối qua 40%. Bạn kiểm tra gì trước khi nghi code có lỗi?"</strong><br/>
    <em>Trả lời mẫu:</em> "Em kiểm tra vệ sinh môi trường đo trước: có job nền, tiến trình build, cron hay phép đo khác đang chạy chồng ăn CPU/RAM/đĩa trên máy mục tiêu hay máy phát tải không (như Demo 3 và sự cố stream trên <code>cuongthai.com</code>)? Đã khởi động ấm JIT và cache giống nhau chưa? Dữ liệu staging, tỉ lệ trúng cache hay đường mạng có đổi không? Chỉ khi chắc chắn môi trường đã cô lập và tái hiện ổn định thì mới nghi sang runtime hay thư viện."<br/>
    <em>Câu hỏi đào sâu "vì sao":</em> "Làm sao hạn chế tình trạng số nhiễu này trong CI?" (Tách runner riêng, cố định dữ liệu mẫu, khởi động ấm, lấy trung vị nhiều lượt, và chỉ chạy smoke test nhẹ trên PR còn full load test chạy trên staging riêng.)<br/>
    <em>Lỗi hay gặp:</em> Vội đổ lỗi cho Node.js, PostgreSQL hay thư viện bên thứ ba mà không kiểm tra tải chạy chồng trên máy chủ.</li>
  <li><strong>[3+ năm] "Còn 4 tuần nữa ra mắt tính năng lớn mà đội chưa có bài test tải hay bảng giám sát nào. Bạn triển khai thế nào để không bị cồng kềnh quá mức?"</strong><br/>
    <em>Trả lời mẫu:</em> "Áp dụng bản tối giản của vòng lặp 5 bước: (1) chọn đúng 3–5 luồng sống còn và chốt SLO đơn giản (p95, tỉ lệ lỗi, RPS mục tiêu); (2) bật bộ chỉ số tối thiểu RED/USE trên staging có dữ liệu gần cỡ thật để lấy mốc ban đầu; (3) chạy một kịch bản tải mô hình mở theo đúng tỉ lệ truy cập thật để lộ 1–2 nút thắt lớn nhất; (4) sửa từng nút thắt kèm Nhật ký đo; (5) gắn một bài smoke threshold nhanh vào CI để chốt thành quả."<br/>
    <em>Câu hỏi đào sâu "vì sao":</em> "Thuyết phục Product dành thời gian cho việc này ra sao?" (Quy đổi trực tiếp sang rủi ro ngày ra mắt — tránh lỗi 502/524, mất đơn và phải trực chữa cháy cuối tuần — bằng báo cáo đạt/không đạt theo SLO.)<br/>
    <em>Lỗi hay gặp:</em> Đòi mua nền tảng phân tán đắt tiền hoặc viết lại toàn bộ hệ thống trước khi có nổi một con số mốc ban đầu.</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
  <li>Chạy Demo 1 trên chính máy của bạn: <code>node chay/perf-0-9-bat-dau-hoc-xong/01-mot-thay-doi-mot-phep-do.mjs</code>. So sánh trung vị RPS và <code>p95</code> giữa dòng <code>X. Gop 3 sua 1 luc (A + B + C)</code> (mode <code>bundled_abc</code>) với dòng <code>1. Chi sua A (Map chi muc)</code> (mode <code>only_a</code>) để tận mắt thấy Thay đổi C đã âm thầm ăn mất bao nhiêu phần trăm thông lượng.</li>
  <li>Chạy Demo 2: <code>node chay/perf-0-9-bat-dau-hoc-xong/02-tim-nut-that-cpu-prof.mjs</code>. Đọc bảng Top hàm nóng và ghi lại sự khác biệt giữa số mẫu tổng (<code>tong</code>) của <code>handleBookingRequest</code> với số mẫu tự thân (<code>tu than</code>) của <code>update [hash]</code>.</li>
  <li>Chạy Demo 3: <code>node chay/perf-0-9-bat-dau-hoc-xong/03-nhieu-nen-va-ab.mjs</code> (macOS có sẵn <code>ab</code>; trên Ubuntu/WSL cài bằng <code>sudo apt install apache2-utils</code>; nếu chạy Windows/Linux chưa cài <code>ab</code>, script sẽ tự rẽ nhánh sang bộ phát tải Node.js mô hình đóng tích hợp). Quan sát tỉ lệ tụt RPS và mức nhảy độ trễ đuôi khi có worker CPU nền dù không sửa một dòng code nào.</li>
  <li>Tạo tệp thật tên <code>perf-log.md</code> trong thư mục dự án xuyên suốt của bạn theo mẫu ở Mục 7, điền kết quả đo trên máy bạn từ Demo 1 và Demo 3 làm các lần <code>#01–#03</code>, và ghi rõ ở dòng đầu tiên bạn chọn lộ trình nào (Nhánh A, B hay C) cùng lịch học mỗi tuần.</li>
</ol>
<pre><code class="language-bash">node chay/perf-0-9-bat-dau-hoc-xong/01-mot-thay-doi-mot-phep-do.mjs
node chay/perf-0-9-bat-dau-hoc-xong/02-tim-nut-that-cpu-prof.mjs
node chay/perf-0-9-bat-dau-hoc-xong/03-nhieu-nen-va-ab.mjs</code></pre>
<p><strong>Đạt khi:</strong> Cả 3 script chạy xong với mã thoát 0 và 0 lỗi HTTP (dùng <code>ab</code> hoặc nhánh Node.js dự phòng ở Demo 3), bạn tự giải thích được trong hai câu vì sao <code>1. Chi sua A</code> (<code>only_a</code>) thắng <code>X. Gop 3 sua 1 luc</code> (<code>bundled_abc</code>) và cách <code>--cpu-prof</code> chỉ ra <code>auditPayloadSync</code>, đồng thời tệp <code>perf-log.md</code> trên máy bạn đã có lộ trình đã chọn và số đo thật của chính bạn.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Golden rule (Luật vàng: 1 thay đổi = 1 phép đo = 1 con số)</span><span class="v">Kỷ luật khoa học: mỗi lượt chỉ kiểm chứng một giả thuyết độc lập dựa trên một chỉ số mục tiêu chốt trước để quyết định giữ hay bỏ.</span></div>
  <div class="kv"><span class="k">Performance regression (Thoái lui hiệu năng)</span><span class="v">Tình trạng hệ thống bị chậm đi, tăng lỗi hoặc tốn tài nguyên hơn ngoài ý muốn sau một thay đổi code, truy vấn hay cấu hình.</span></div>
  <div class="kv"><span class="k">CPU profiling — <code>--cpu-prof</code> (Lấy mẫu hồ sơ CPU)</span><span class="v">Kỹ thuật chụp định kỳ ngăn xếp gọi hàm khi hệ thống đang chịu tải để đo chính xác hàm nào tốn nhiều thời gian CPU nhất.</span></div>
  <div class="kv"><span class="k">Inclusive vs Self time (Thời gian tổng vs Tự thân)</span><span class="v">Thời gian tổng tính cả hàm đó lẫn mọi hàm con nó gọi; thời gian tự thân chỉ tính công việc chạy trực tiếp trong thân hàm đó.</span></div>
  <div class="kv"><span class="k">Measurement noise / Noisy neighbour (Nhiễu đo / Hàng xóm ồn ào)</span><span class="v">Các tiến trình không liên quan dùng chung CPU, RAM, đĩa hoặc mạng với hệ thống đang đo, làm sai lệch số liệu độ trễ và thông lượng.</span></div>
  <div class="kv"><span class="k">Warm-up &amp; JIT (Khởi động ấm &amp; Biên dịch Just-In-Time)</span><span class="v">Chạy trước một lượt request không tính điểm để bộ đệm ấm lên và trình biên dịch JIT (V8/JVM biên dịch nóng hàm lặp nhiều lần sang mã máy) ổn định.</span></div>
  <div class="kv"><span class="k">Coordinated omission (Bỏ sót đồng bộ)</span><span class="v">Bẫy đo ở công cụ mô hình đóng: đứng chờ phản hồi chậm xong mới gửi request mới, vô tình che mất thời gian xếp hàng của người dùng thật (Bài 1.5).</span></div>
  <div class="kv"><span class="k">Performance Experiment Log (Nhật ký đo hiệu năng)</span><span class="v">Bảng ghi chép có ngày giờ, mã commit, cấu hình máy, 1 thay đổi đã thử, lệnh tạo tải, kết quả đo và quyết định GIỮ/BỎ cho mọi lượt thử.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Tối ưu hiệu năng thường hỏng do thiếu kỷ luật — gộp nhiều thay đổi, quên đo mốc ban đầu và đo trên máy nhiều nhiễu — chứ không phải vì thiếu công cụ đắt tiền.</li>
  <li>Bốn vai trò cùng dùng chung bộ công cụ của khoá: <strong>Backend Developer lo tải</strong> (sửa code/SQL/cache), <strong>SRE</strong> (SLO, bão hoà, dung lượng), <strong>Performance Engineer</strong> (soi nút thắt xuyên tầng) và <strong>QA Performance Tester</strong> (kịch bản sát thật &amp; duyệt phát hành).</li>
  <li>Toàn bộ Mục 0 + 14 chương đi theo đúng vòng lặp 5 bước: <strong>đo đúng → tạo tải → tìm nút thắt → sửa → đo lại</strong>.</li>
  <li>Demo 1 chứng minh luật vàng bằng số thật: gộp A+B+C (<code>X. Gop 3 sua 1 luc</code>) để lọt cú thoái lui CPU của C sau chiến thắng của A, làm mất <strong>1,75× thông lượng</strong> so với chỉ giữ mình A (<code>1. Chi sua A</code>).</li>
  <li>Demo 2 cho thấy <code>node --cpu-prof</code> tích hợp sẵn chỉ đích danh <code>auditPayloadSync</code> (<code>57,1%</code> tổng) và <code>update [hash]</code> (<code>38,7%</code> tự thân) không cần đoán mò; Demo 3 chứng minh chỉ riêng nhiễu CPU nền đã làm RPS tụt <strong>46,5%</strong>, đẩy <code>max</code> từ <code>14 ms</code> lên <code>36 ms</code> và kéo <code>p99</code> từ <code>~2 ms</code> lên <code>14 ms</code> (<code>ab</code> làm tròn ms nguyên nên không coi tỉ số thô là chính xác) dù không sửa dòng code nào.</li>
  <li>Hãy chọn ngay lộ trình phù hợp (cấp tốc 4 tuần hoặc trọn bộ 10–12 tuần), mở tệp <code>perf-log.md</code> từ hôm nay và giữ nhịp mỗi tuần: chạy thật → tự phá thử → làm Lab &amp; Mốc dự án → làm Quiz &amp; tập nói thành lời.</li>
</ul>

<a class="link-card" href="https://blog.cloudflare.com/18-november-2025-outage/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">Cloudflare Engineering — Báo cáo nguyên nhân sự cố 18/11/2025</span><span class="lc-sub">Sự cố thật cho thấy cần kiểm tra giới hạn cứng và phát hành từng phần với tệp cấu hình nội bộ, đồng thời xác minh nguyên nhân bằng số liệu thay vì đoán vội là DDoS.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/en/learn/getting-started/profiling" target="_blank" rel="noopener">
  <span class="lc-ico">🟢</span>
  <span class="lc-body"><span class="lc-title">Node.js Official Guide — Profiling Node.js Applications</span><span class="lc-sub">Tài liệu chính thức về các cờ profiling tích hợp sẵn trong Node.js vừa xem trước ở Demo 2 và sẽ học sâu ở Chương 6.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/table-of-contents/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book — Site Reliability Engineering</span><span class="lc-sub">Tài liệu nền tảng về cách SRE nối SLO, giám sát, kiểm thử tải và lập kế hoạch dung lượng trong đội vận hành thật.</span></span>
</a>
<a class="link-card" href="https://grafana.com/docs/k6/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Grafana k6</span><span class="lc-sub">Nguồn tra cứu chính cho Chương 3–4: viết kịch bản JavaScript, executor mô hình mở và ngưỡng chặn trong CI.</span></span>
</a>
<a class="link-card" href="https://www.brendangregg.com/usemethod.html" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Brendan Gregg — Phương pháp USE</span><span class="lc-sub">Bảng kiểm bão hoà tài nguyên giúp nối kết quả load test xuống thẳng nút thắt CPU, RAM, đĩa và mạng.</span></span>
</a>
<a class="link-card" href="https://httpd.apache.org/docs/2.4/programs/ab.html" target="_blank" rel="noopener">
  <span class="lc-ico">🧪</span>
  <span class="lc-body"><span class="lc-title">Tài liệu Apache HTTP Server — ab (ApacheBench)</span><span class="lc-sub">Tra cứu chính thức các tham số của công cụ đo tải cục bộ vừa chạy ở Demo 3.</span></span>
</a>
<div class="note-ct"><p><strong>Bài tiếp theo:</strong> <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-1-neu-da-hoc">Bài 0.1</a> chỉ rõ từng điểm khoá này bổ sung nếu bạn đã học Observability, PostgreSQL, Redis hay System Design — giúp bạn nối kiến thức cũ vào thực chiến dưới tải thật.</p></div>
</div>
`,
    },
    {
      title: "0.1 — If you took Observability, PostgreSQL, Redis or System Design: what this course adds|||0.1 — Nếu đã học Observability, PostgreSQL, Redis hay System Design: khoá này thêm gì",
      slug: "perf-0-1-neu-da-hoc",
      type: "LESSON",
      isFreePreview: true,
      description: "Bản đồ nối bốn khoá Observability, PostgreSQL, Redis và System Design với kỹ thuật đo dưới tải thật, kèm 4 demo chạy thật chứng minh khoảng cách giữa công cụ tĩnh và hệ thống chịu tải.",
      content: `
<div class="ml-en">
<span class="eyebrow">Section 0 · Lesson 0.1 · Bridges from prior courses</span>
<h2>Observability, PostgreSQL, Redis and System Design gave you the instruments — this course puts all four under real load</h2>
<p class="lead">If you already learned how to collect Prometheus metrics, read <code>EXPLAIN ANALYZE</code>, cache with Redis, or sketch back-of-the-envelope capacity estimates, you might wonder whether this course repeats old material. It does not: those courses taught each tool in isolation or at rest, while this course drives traffic across the entire stack at once and measures what actually breaks. Haven&#39;t taken those four courses yet? Every concept used here is explained on the spot from scratch, so you can follow along without jumping away.</p>

<h3>1. Static check-up vs treadmill stress test: the bridge map across four courses</h3>
<p>Think of a cardiac check-up at a hospital. Lying calmly on an examination bed with an ECG sensor attached tells the doctor your resting heart rate is a steady 68 beats per minute — everything looks green. Yet a blocked coronary artery often stays invisible at rest and only shows up on a <strong>treadmill stress test</strong>, when the doctor gradually raises speed and incline while watching the exact same ECG monitor. Civil engineers do the same thing before opening a new bridge: structural calculations on paper narrow down beam thickness before construction, but before public traffic arrives, they drive loaded trucks onto the span and read real deflection gauges.</p>
<p>Software performance works identically. Your earlier courses built the sensors, the database toolkit, the cache layer and the paper calculations. <strong>Performance &amp; Load Testing</strong> is the treadmill and the loaded truck convoy. The table below draws the exact boundary so you know what we skip (and only recap in two lines) versus what we spend 14 chapters measuring:</p>

<table>
<thead>
<tr><th>Prior course</th><th>What it taught (not re-taught here)</th><th>Blind spot when you stop there</th><th>What this course adds under load</th><th>Deep-dive chapters here</th></tr>
</thead>
<tbody>
<tr>
  <td><strong>Observability &amp; Monitoring</strong> (Ch4, Ch5)</td>
  <td>Collect percentiles, histograms, event loop lag, heap/RSS and GC (Garbage Collection) metrics.</td>
  <td>Dashboards stay green at idle; metrics tell you <em>something</em> slowed down, not which line or load level broke it.</td>
  <td>Watch metrics deform live as load ramps past the knee of the curve, then connect metric spikes to CPU/heap profiles.</td>
  <td><a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-1-do-tre">Ch 1</a>, <a href="/courses/performance-load-testing/learn?lessonSlug=perf-6-1-neu-da-hoc-obs">Ch 6</a></td>
</tr>
<tr>
  <td><strong>PostgreSQL</strong> (Ch9, Ch10, Ch14)</td>
  <td>B-tree indexes, reading <code>EXPLAIN ANALYZE</code>, connection pool formulas and PgBouncer (connection pooler proxy) modes.</td>
  <td>A single <code>EXPLAIN</code> of 7 ms looks harmless on an idle DB, yet destroys throughput at 12–50 concurrent sessions.</td>
  <td>Rank queries by <code>total_exec_time</code> in <code>pg_stat_statements</code> under <code>pgbench</code>/k6 load, fix N+1, and size pools by measurement.</td>
  <td><a href="/courses/performance-load-testing/learn?lessonSlug=perf-8-1-neu-da-hoc-pg">Ch 8</a></td>
</tr>
<tr>
  <td><strong>Redis</strong> (Ch6)</td>
  <td>Cache-aside, eviction policies, TTL (expiration time), stampede mitigation (preventing concurrent misses from flooding the DB) and measuring cache hit ratio.</td>
  <td>A 100% Redis hit ratio can still leave users waiting if serialization, Node.js CPU or nginx headers are the real bottleneck.</td>
  <td>Measure end-to-end HTTP p95/p99 across the whole request path (cold vs warm cache, CDN + Redis + app).</td>
  <td><a href="/courses/performance-load-testing/learn?lessonSlug=perf-9-2-neu-da-hoc-redis">Ch 9</a></td>
</tr>
<tr>
  <td><strong>System Design</strong> (Ch1)</td>
  <td>Back-of-the-envelope DAU → QPS estimates, Little&#39;s Law and bottleneck models on paper.</td>
  <td>Paper math misses single-thread event loop caps, JSON/TCP overhead, GC pauses and cross-layer contention.</td>
  <td>Run real traffic against real hardware to find the true breakpoint RPS, then calibrate your capacity model.</td>
  <td><a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-2-thong-luong">Ch 1</a>, <a href="/courses/performance-load-testing/learn?lessonSlug=perf-12-1-uoc-luong">Ch 12</a></td>
</tr>
</tbody>
</table>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Observability Ch4–Ch5 → Load-driven telemetry</div><div class="lz-nsub">You already installed the gauges (p99, event loop lag, heap). Here you pump stepped load until the gauges move and trace each spike to code.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">PostgreSQL Ch9/10/14 → Concurrent DB tuning</div><div class="lz-nsub">You already know Seq Scan vs Index Scan and pooling. Here you hunt the top total-time culprit under concurrent traffic and re-measure TPS before/after.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Redis Ch6 → Full-path cache verification</div><div class="lz-nsub">You already know cache-aside and stampedes. Here you measure whether caching actually lowers end-to-end client p95 across Cloudflare, nginx, Node and DB.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">System Design Ch1 → Machine-verified capacity</div><div class="lz-nsub">You already estimate QPS and bottlenecks on paper. Here you test the real binary on real CPU/RAM so capacity plans stand on measured ceilings.</div></div></div>
</div>

<p>Notice where each prior course sits along a real request on <strong>cuongthai.com</strong> or our course-wide project <strong>LabFlow</strong>. A single button click crosses six layers; optimising only one layer while ignoring the rest is like widening one lane of a six-bridge highway:</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Client / Browser</span><span class="lz-v">Feels total end-to-end p95/p99 and Core Web Vitals (Google&#39;s browser speed/responsiveness metrics, Ch 11) — never cares how fast Redis alone responded.</span></div>
<div class="lz-layer"><span class="lz-k">Cloudflare CDN</span><span class="lz-v">Edge caching (<code>cf-cache-status</code> header showing edge HIT/MISS) and hard ~100–125 s timeout limit (524) — measured in Ch 9 &amp; Ch 10.</span></div>
<div class="lz-layer"><span class="lz-k">nginx Proxy</span><span class="lz-v">Keep-alive, compression, header forwarding (watch out for stripped <code>Cache-Control</code>) — Ch 9 &amp; Ch 10.</span></div>
<div class="lz-layer"><span class="lz-k">Node.js / Spring App</span><span class="lz-v">Event loop lag, GC (Garbage Collection pauses), JSON serialization, thread pools — instrumented via Observability Ch5, profiled in Ch 6–Ch 7.</span></div>
<div class="lz-layer"><span class="lz-k">Redis Cache</span><span class="lz-v">Sub-millisecond hot reads with TTL expiry — patterns from Redis Ch6, full-path impact measured in Ch 9.</span></div>
<div class="lz-layer"><span class="lz-k">PostgreSQL + VPS OS</span><span class="lz-v">Indexes, <code>pg_stat_statements</code>, pool limits (app pool / PgBouncer), Linux CPU/RAM/disk — PostgreSQL Ch9/10/14 + Ch 8 &amp; Ch 10 here.</span></div>
</div>

<div class="callout ok"><p><strong>New to these terms? One-line quick glossary for the table and stack above:</strong> <strong>GC (Garbage Collection)</strong> automatically frees unused objects in RAM (causing brief pauses or CPU spikes); <strong>PgBouncer</strong> is a lightweight proxy that funnels many app connections into a small pool of PostgreSQL connections; <strong>TTL (Time To Live)</strong> is how long a cached key stays valid before expiring; a <strong>cache stampede</strong> happens when many requests miss an expired hot key at once and hammer the DB together; <strong>Core Web Vitals</strong> are Google&#39;s browser-side user experience metrics (LCP, INP, CLS); and <strong><code>cf-cache-status</code></strong> is the Cloudflare HTTP header telling you whether a response was served from CDN edge cache (<code>HIT</code>) or fetched from your server (<code>MISS</code>/<code>DYNAMIC</code>).</p></div>

<h3>2. If you took Observability (Ch4–Ch5): from collecting metrics to reading them under stepped load (Demo 1)</h3>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/observability-monitoring/learn?lessonSlug=obs-4-2-trung-binh-noi-doi">Observability 4.2 — Averages are a lie</a>, <a href="/courses/observability-monitoring/learn?lessonSlug=obs-4-3-histogram">4.3 — Histograms</a> and <a href="/courses/observability-monitoring/learn?lessonSlug=obs-5-1-tre-vong-lap">5.1 — Event loop delay</a> (plus <a href="/courses/observability-monitoring/learn?lessonSlug=obs-5-2-bo-nho">5.2 — Memory</a> and <a href="/courses/observability-monitoring/learn?lessonSlug=obs-5-3-thu-gom-rac">5.3 — Garbage collection</a>): you already know why averages hide tail latency, how Prometheus histograms compute p95/p99, and why <code>monitorEventLoopDelay</code> beats machine-wide CPU% for Node.js. Here we do not re-teach metric collection — we drive stepped traffic into a live server and read client latency side-by-side with server metrics to pinpoint the exact saturation point.</p></div>

<p><strong>Starting from zero?</strong> Three metrics are all you need for Demo 1. First, <strong>p50 / p95 / p99</strong> (percentiles): sort 100 response times from fastest to slowest; p50 is the 50th (typical user), p95 is the 95th, and p99 is the 99th (the unlucky 1 in 100 user). Second, <strong>event loop lag</strong>: Node.js runs your JavaScript on one main thread; if a handler hogs that thread, timers and incoming requests wait in line, and that extra wait is event loop lag. Third, <strong>heapUsed</strong>: the RAM currently occupied by live JavaScript objects in V8.</p>
<p>Demo 1 below uses <strong>zero external packages</strong> and runs directly on Node 22+. It launches a separate child-process HTTP server (<code>127.0.0.1:19711</code>) exposing a realistic LabFlow route <code>/api/labflow/schedule</code> (1.5 ms CPU normally, 8 ms on every 10th request, plus 5 ms async I/O wait) alongside a <code>/metrics</code> endpoint. Why an <strong>open arrival-rate model</strong> here (unlike the closed loops in Demos 3 and 4)? Because we want traffic to keep firing on a fixed schedule (50, 150, 300, 420 and 520 RPS) regardless of whether the server has finished earlier requests — exposing real queue buildup as the server crosses its saturation knee:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-0-1-neu-da-hoc/01-obs-duoi-tai.mjs (core excerpt — full script in chay/perf-0-1-neu-da-hoc/)</span>
<span class="tok-comment">// Runs with zero external packages on Node 22+: node chay/perf-0-1-neu-da-hoc/01-obs-duoi-tai.mjs</span>
import http from &#39;node:http&#39;;
import { performance, monitorEventLoopDelay } from &#39;node:perf_hooks&#39;;

<span class="tok-comment">// Inside the child-process server (--server):</span>
const elDelay = monitorEventLoopDelay({ resolution: 10 });
elDelay.enable();

<span class="tok-comment">// /metrics returns a snapshot of server-side Observability gauges for the current load step</span>
<span class="tok-comment">// /api/labflow/schedule does 1.5 ms CPU (8 ms on 10% of requests) + 5 ms async wait</span>

<span class="tok-comment">// Inside the parent process: open arrival-rate step runner</span>
async function runOpenStep(targetRps, durationSec) {
  await getJson(&#39;/metrics&#39;); <span class="tok-comment">// reset window before measuring</span>
  const latencies = [];
  let errors = 0;
  const inflight = [];
  const totalToSend = Math.round(targetRps * durationSec);
  const intervalMs = 1000 / targetRps;
  const start = performance.now();

  for (let i = 0; i &lt; totalToSend; i++) {
    const due = start + i * intervalMs;
    const wait = due - performance.now();
    if (wait &gt; 1) await new Promise((r) =&gt; setTimeout(r, wait));
    inflight.push(
      getJson(&#39;/api/labflow/schedule&#39;).then((r) =&gt; {
        <span class="tok-comment">// Measure from intended send time (due) to include generator timer slip</span>
        const fromDueMs = Math.max(r.ms, performance.now() - due);
        if (r.ok) latencies.push(fromDueMs);
        else errors++;
      }),
    );
  }
  await Promise.all(inflight);
  const metrics = JSON.parse((await getJson(&#39;/metrics&#39;)).body);
  <span class="tok-comment">// sort latencies and report p50, p95, p99 alongside evLoopP99Ms, maxActive, heapUsedMb</span>
}</code></pre>

<p><em>Measurement caveat:</em> Even though <code>runOpenStep</code> measures each request&#39;s latency from its scheduled <code>due</code> timestamp (to account for loop timer slip), both the load generator and server are still Node.js processes sharing one laptop and relying on coarse <code>setTimeout</code> scheduling — so mild generator-side delay or coordinated omission can still appear at high rates. We will unpack coordinated omission and dedicated open-model load generators properly in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-5-coordinated-omission">Lesson 1.5</a>.</p>

<p>Real output measured on the authoring machine (macOS arm64, Node v26.8.1, one run, 2 seconds per step — numbers on your machine will differ):</p>

<div class="out">=== DEMO 1: OBSERVABILITY METRICS UNDER STEPPED OPEN LOAD ===
Env: darwin arm64 | Node v26.8.1 | 1 server process on 127.0.0.1:19711
Model: open arrival rate (requests sent on schedule; latency measured from due time)

target_rps | done_rps |  p50_ms |  p95_ms |  p99_ms | evloop_p99 | max_act | heap_mb | err
-----------+----------+---------+---------+---------+------------+---------+---------+----
        50 |     50.1 |     9.1 |    16.4 |    19.4 |     17.7ms |       1 |     8.2 |   0
       150 |    149.5 |     8.4 |    15.3 |    16.0 |     16.0ms |       3 |     9.1 |   0
       300 |    298.5 |     8.6 |    14.7 |    15.5 |     14.1ms |       5 |     9.1 |   0
       420 |    417.3 |    11.2 |    14.9 |    16.2 |     14.5ms |       7 |     9.7 |   0
       520 |    453.5 |    80.1 |   936.8 |  1328.2 |     65.7ms |      37 |     9.0 |   0</div>

<p>Read those five rows carefully — this single table reveals why collecting metrics alone is only half the job:</p>
<ul>
  <li><strong>50 → 300 RPS (the comfort zone):</strong> Every gauge looks calm. Client p99 sits around 15.5–19.4 ms, <code>evloop_p99</code> hovers around 14.1–17.7 ms (reflecting our 10 ms timer resolution plus the 8 ms heavy requests), and <code>max_act</code> never exceeds 5. If your staging site only gets 50 RPS, your Grafana board stays solid green and tells you nothing about where the cliff is.</li>
  <li><strong>420 RPS (approaching the knee):</strong> Achieved RPS still keeps pace (417.3 RPS), while p50 nudges upward from 8.6 → 11.2 ms and active requests climb to 7. You are right next to the <strong>knee of the curve</strong>.</li>
  <li><strong>520 RPS (past saturation):</strong> At 520 RPS the request queue backs up, so the short 2-second step has to run longer to drain all <code>inflight</code> requests (<code>await Promise.all</code>), bringing measured <code>done_rps</code> to <strong>453.5 RPS</strong> (which includes drain time and is therefore not a measured sustainable ceiling; for intuition, average CPU per request is <code>0.9 × 1.5 + 0.1 × 8 = 2.15 ms</code>, giving a rough <em>theoretical estimate</em> around <code>1000 / 2.15 ≈ 465 RPS</code> minus HTTP/JSON overhead). Now client p99 explodes <strong>85×</strong> (15.5 → <strong>1,328.2 ms</strong>) even though <code>err = 0</code>!</li>
  <li><strong>The diagnostic win from pairing client + server gauges:</strong> Look at the last three columns at 520 RPS. <code>evloop_p99</code> jumped 4.5× (14.5 → 65.7 ms) and <code>max_act</code> surged from 7 → 37, while <code>heap_mb</code> stayed flat at <strong>9.0 MB</strong>. Because heap stayed flat, there is <strong>no sign of a memory leak within this short 2-second window</strong> (concluding whether a leak exists requires tracking post-GC heap across a long soak run in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-6-5-bo-nho">Chapter 6</a>), while the sharp jump in event loop lag points straight to main-thread CPU saturation — ready for <code>node --cpu-prof</code> in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-6-2-cpu-prof">Lesson 6.2</a>.</li>
</ul>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Ramp load in steps</span><span class="lz-d">Send open-model traffic (50 → 150 → 300 → 420 → 520 RPS) until client p99 bends.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Read client tail</span><span class="lz-d">Spot where p99 diverges sharply from p50 (here 15.5 ms → 1,328 ms at 520 RPS).</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Correlate server metrics</span><span class="lz-d">Check event loop lag, active count, heap and DB wait at that exact timestamp.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Pick the right profiler</span><span class="lz-d">Lag spikes + flat heap ⇒ CPU profiler (Ch 6). Flat lag + DB wait ⇒ pg_stat_statements (Ch 8).</span></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — treating green Observability dashboards at low traffic as proof of readiness.</strong> An API running at 20 RPS can show p99 = 15 ms, 5% CPU and 0 errors for months, then collapse the moment an enrolment window opens at 500 RPS. Observability tells you how the system behaves under <em>yesterday&#39;s</em> traffic; load testing forces the system to show how it behaves under <em>tomorrow&#39;s</em> peak while you still have time to fix it.</p></div>

<h3>3. If you took PostgreSQL (Ch9, Ch10, Ch14): from one EXPLAIN to pgbench and pg_stat_statements under load (Demo 2)</h3>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/postgresql/learn?lessonSlug=postgresql-10-1-doc-explain">PostgreSQL 10.1 — Reading a plan: EXPLAIN vs EXPLAIN ANALYZE</a>, <a href="/courses/postgresql/learn?lessonSlug=postgresql-9-1-chi-muc-la-gi">9.1 — What an index is</a>, <a href="/courses/postgresql/learn?lessonSlug=postgresql-14-2-pool-pgbouncer">14.2 — Connection pooling and PgBouncer</a> and <a href="/courses/postgresql/learn?lessonSlug=postgresql-14-4-giam-sat">14.4 — Monitoring PostgreSQL</a>: you already know how B-tree indexes eliminate <code>Seq Scan</code>, how to read plan trees bottom-up, and why connection pools stay small. Here we focus on what changes when traffic hits concurrently: ranking queries by <strong>total execution time under load</strong> and proving an index fix with real TPS before and after.</p></div>

<p><strong>Starting from zero?</strong> <code>EXPLAIN (ANALYZE, BUFFERS)</code> runs a SQL query once and shows both the exact execution plan (whether PostgreSQL scanned the whole table — <code>Seq Scan</code> — or jumped directly via an index — <code>Index Scan</code> / <code>Bitmap Index Scan</code>) and how many 8 KB memory/disk pages (<code>Buffers</code>) it touched. <code>pg_stat_statements</code> is a built-in PostgreSQL extension that tracks call counts and cumulative time for every query pattern, while <code>pgbench</code> is PostgreSQL&#39;s official multi-client benchmark tool.</p>
<p><em>Lab setup note:</em> Demo 2 below runs against a real temporary <strong>PostgreSQL 14</strong> cluster started via <code>cong-cu/pg-tam.mjs</code>. You will build <code>cong-cu/pg-tam.mjs</code> step by step in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-3-cai-lab">Lesson 0.3 — Building the lab</a>. For now, read the real numbers below to see the exact difference between an idle <code>EXPLAIN</code> and concurrent load — then re-run this script on your own laptop right after Lesson 0.3.</p>
<p>Suppose LabFlow has a table <code>lab_bookings</code> with 80,000 rows and two queries: a frequent room-schedule lookup filtering by <code>(room_code, slot_date)</code>, and a rare admin summary running <code>GROUP BY status</code> twice per minute:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-0-1-neu-da-hoc/02-pg-explain-vs-duoi-tai.mjs (core excerpt)</span>
<span class="tok-comment">// Needs cong-cu/pg-tam.mjs built in Lesson 0.3 (perf-0-3-cai-lab)</span>
import { batPgTam } from &#39;../../cong-cu/pg-tam.mjs&#39;;

const pg = await batPgTam(19712, {
  conf: [&#39;shared_preload_libraries=pg_stat_statements&#39;, &#39;pg_stat_statements.track=all&#39;],
});
<span class="tok-comment">// 1. Seed 80,000 rows into lab_bookings (no secondary index yet)</span>
<span class="tok-comment">// 2. Run single EXPLAIN (ANALYZE, BUFFERS) on idle DB</span>
<span class="tok-comment">// 3. Reset pg_stat_statements, run rare admin report twice, hammer lookup with:</span>
<span class="tok-comment">//    pgbench -n -c 12 -j 4 -T 4 -f .tmp-labflow-query.sql postgres</span>
<span class="tok-comment">// 4. Add ONE composite index:</span>
<span class="tok-comment">//    CREATE INDEX idx_bookings_room_date ON lab_bookings (room_code, slot_date);</span>
<span class="tok-comment">// 5. Reset stats and re-run the exact same EXPLAIN + pgbench + pg_stat_statements</span></code></pre>

<p>Real output measured on the authoring machine (macOS arm64, Node v26.8.1, PostgreSQL 14.19 — <strong>4 seconds per phase, single run, no dedicated warm-up phase</strong>; your hardware will yield different absolute numbers, and we list the cache/duration caveats right below):</p>

<div class="out">=== DEMO 2: POSTGRESQL SINGLE EXPLAIN VS CONCURRENT LOAD (BEFORE / AFTER INDEX) ===
Env: darwin arm64 | Node v26.8.1 | PostgreSQL 14 on 127.0.0.1:19712
Table: lab_bookings (80,000 rows)

--- PHASE 1: BEFORE INDEX ---
[Single EXPLAIN (ANALYZE, BUFFERS) on idle DB]
Seq Scan on lab_bookings  (cost=0.00..2431.00 rows=6 width=23) (actual time=0.382..7.051 rows=6 loops=1)
  Filter: ((room_code = &#39;LAB-042&#39;::text) AND (slot_date = &#39;2026-09-15&#39;::date))
  Rows Removed by Filter: 79994
  Buffers: shared hit=1231
Planning:
  Buffers: shared hit=73 read=5
Planning Time: 0.376 ms
Execution Time: 7.079 ms

[pgbench -c 12 -j 4 -T 4] tx=2800 | tps=699.307511 | latency_avg=17.160 ms
[pg_stat_statements ranked by total_exec_time]
 calls | total_ms | mean_ms | query
-------+----------+---------+---------------------------------------------------------------
2800 |  33456.9 |   11.95 | SELECT id, student_code, status FROM lab_bookings WHERE room_c
     2 |     23.0 |   11.50 | SELECT status, count(*), min(slot_date), max(slot_date) FROM l

--- PHASE 2: AFTER CREATE INDEX idx_bookings_room_date ON (room_code, slot_date) ---
[Single EXPLAIN (ANALYZE, BUFFERS) after index]
Bitmap Heap Scan on lab_bookings  (cost=4.35..27.19 rows=6 width=23) (actual time=0.016..0.032 rows=6 loops=1)
  Recheck Cond: ((room_code = &#39;LAB-042&#39;::text) AND (slot_date = &#39;2026-09-15&#39;::date))
  Heap Blocks: exact=6
  Buffers: shared hit=6 read=2
  -&gt;  Bitmap Index Scan on idx_bookings_room_date  (cost=0.00..4.35 rows=6 width=0) (actual time=0.011..0.011 rows=6 loops=1)
        Index Cond: ((room_code = &#39;LAB-042&#39;::text) AND (slot_date = &#39;2026-09-15&#39;::date))
        Buffers: shared read=2
Planning:
  Buffers: shared hit=111 read=1
Planning Time: 0.297 ms
Execution Time: 0.060 ms

[pgbench -c 12 -j 4 -T 4] tx=182763 | tps=45824.350895 | latency_avg=0.262 ms
[pg_stat_statements ranked by total_exec_time]
 calls | total_ms | mean_ms | query
-------+----------+---------+---------------------------------------------------------------
182763 |   2073.0 |    0.01 | SELECT id, student_code, status FROM lab_bookings WHERE room_c
     2 |     25.2 |   12.58 | SELECT status, count(*), min(slot_date), max(slot_date) FROM l</div>

<p><strong>How to read this output (since you don&#39;t have <code>cong-cu/</code> yet to run it locally, check these four lines first):</strong></p>
<ul>
  <li><code>Seq Scan on lab_bookings</code> (Phase 1) vs <code>Bitmap Index Scan on idx_bookings_room_date</code> (Phase 2): shows whether PostgreSQL scanned every row or jumped via the index.</li>
  <li><code>Rows Removed by Filter: 79994</code>: out of 80,000 scanned rows, PostgreSQL threw away 79,994 just to return 6.</li>
  <li><code>Buffers: shared hit=1231</code> (Phase 1) vs <code>Buffers: shared hit=6 read=2</code> (Phase 2): number of 8 KB pages touched — <code>hit</code> means found in PostgreSQL&#39;s RAM cache (<code>shared_buffers</code>), while <code>read</code> means fetched from OS cache/disk.</li>
  <li><code>[pgbench ...] tps=...</code> and <code>[pg_stat_statements] total_ms</code>: compares concurrent throughput and ranks queries by <em>cumulative</em> DB time, not single-call average.</li>
</ul>

<p>Look at the three lessons you only discover when PostgreSQL is put under concurrent load:</p>
<ol>
  <li><strong>Idle <code>EXPLAIN</code> lulls you into a false sense of security:</strong> On an empty database, scanning 80,000 rows took <strong>7.079 ms</strong> — fast enough that a developer testing solo in Postman clicks past it. Yet it touched <strong>1,231 shared buffers</strong> and discarded 79,994 rows to return just 6!</li>
  <li><strong>Concurrency multiplies hidden costs:</strong> With 12 concurrent clients in <code>pgbench</code>, average latency more than doubled from 7.08 ms → <strong>17.160 ms</strong>, throughput capped at <strong>699.3 TPS</strong>, and <code>pg_stat_statements</code> caught the real culprit: the booking lookup consumed <strong>33,456.9 ms</strong> of total database time (1,455× more than the 23.0 ms admin report, even though both had nearly identical ~11.5–11.9 ms mean times!).</li>
  <li><strong>One targeted index changes the ceiling by an order of magnitude:</strong> Adding <code>idx_bookings_room_date (room_code, slot_date)</code> cut buffers from 1,231 pages → 8 pages, dropped single execution from 7.079 ms → <strong>0.060 ms</strong>, and lifted concurrent throughput from <strong>699.3 → 45,824.4 TPS (65.5× in this run)</strong> while slashing average latency to <strong>0.262 ms</strong>. In <a href="/courses/performance-load-testing/learn?lessonSlug=perf-8-4-pool">Chapter 8</a> we will push this further by sweeping connection pool sizes under load and catching Prisma/JPA N+1 storms.</li>
</ol>

<div class="callout warn"><p><strong>Measurement caveats for Demo 2 (cold cache, <code>shared_buffers</code> and short duration):</strong> This demo ran <code>pgbench</code> for only <strong>4 seconds, once, with no dedicated warm-up phase</strong> — too short to draw production capacity conclusions on its own. Notice also the cache state difference in <code>Buffers</code>: Phase 1 showed <code>shared hit=1231</code> (0 reads) because the freshly inserted table was already hot in <code>shared_buffers</code>, whereas Phase 2 showed <code>shared hit=6 read=2</code> because the newly created index pages had not been warmed into <code>shared_buffers</code> yet. Finally, the <strong>65.5×</strong> ratio depends heavily on this small 80,000-row table (~10 MB) fitting completely in RAM — larger-than-RAM tables hitting disk I/O behave differently. In real benchmarks, always add a warm-up, run longer steady-state windows, and repeat multiple runs to verify variance (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-5-coordinated-omission">Lesson 1.5</a>).</p></div>

<h3>4. If you took Redis (Ch6): why 100% cache hit ratio can still fail your end-to-end p95 (Demo 3)</h3>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/redis/learn?lessonSlug=rd-6-5-do-bo-dem">Redis 6.5 — Measuring your cache</a>, <a href="/courses/redis/learn?lessonSlug=rd-6-1-bon-khuon">6.1 — Four caching patterns</a> and <a href="/courses/redis/learn?lessonSlug=rd-6-3-giam-dap">6.3 — Cache stampedes</a>: you already know cache-aside, TTL jitter and single-flight locks to protect the database when hot keys expire. Here we move one level up: measuring whether Redis actually improves <strong>end-to-end HTTP p95/p99</strong> — and proving how a non-DB bottleneck completely erases a 100% cache hit rate.</p></div>

<p><strong>Starting from zero?</strong> In <strong>cache-aside</strong>, your API checks Redis (an in-memory key-value store) first; on a <strong>cache hit</strong> it returns immediately without querying PostgreSQL; on a <strong>cache miss</strong> it queries PostgreSQL, stores the result in Redis with a TTL (Time To Live — expiration time), and returns it. <strong>Hit ratio</strong> is the percentage of requests answered by Redis.</p>
<p><em>Lab setup note:</em> Demo 3 starts a real temporary <strong>PostgreSQL 14</strong> (<code>:19714</code>), a real temporary <strong>Redis 8.2.2</strong> (<code>:19715</code>) via <code>cong-cu/pg-tam.mjs</code> and <code>cong-cu/redis-tam.mjs</code> (both built in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-3-cai-lab">Lesson 0.3</a>), and a Node.js HTTP API (<code>:19713</code>). Each mode discards a warm-up batch first (eliminating cold V8 JIT skew) and then records <strong>1,000 measured requests</strong> so p95/p99 are real percentiles. Because our zero-install lab has no <code>pg</code> npm driver yet, Mode A spawns a fresh <code>psql</code> process per request — so most of Mode A&#39;s latency is OS process-spawn overhead rather than pure SQL query time. Treat Mode A only as a rough uncached reference, and focus the quantitative conclusion strictly on <strong>Mode B vs Mode C</strong>, where both hit Redis 100% of the time and make 0 database or <code>psql</code> calls:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-0-1-neu-da-hoc/03-redis-ca-duong-di.mjs (core excerpt)</span>
<span class="tok-comment">// Needs cong-cu/pg-tam.mjs &amp; cong-cu/redis-tam.mjs from Lesson 0.3 + ioredis</span>
<span class="tok-comment">// benchClosed(label, mode, warmupReq, totalReq, concurrency) discards warm-up before measuring</span>
const rows = [
  await benchClosed(&#39;A. No cache (direct PG/psql)&#39;, &#39;nocache&#39;, 24, 1000, 8),
  await benchClosed(&#39;B. Redis HIT + clean API&#39;, &#39;cache_clean&#39;, 200, 1000, 8),
  await benchClosed(&#39;C. Redis HIT + Node CPU bug&#39;, &#39;cache_cpu_bug&#39;, 40, 1000, 8),
];
<span class="tok-comment">// Mode B serves the cached JSON directly from Redis.</span>
<span class="tok-comment">// Mode C gets the EXACT same 100% Redis HIT, then runs an unoptimized JSON parse + sort in Node.js.</span></code></pre>

<p>Real output measured on the authoring machine (macOS arm64, Node v26.8.1, PostgreSQL 14.19, Redis 8.2.2 — 1,000 measured requests per mode after discarded warm-up, one run; numbers on your machine will differ):</p>

<div class="out">=== DEMO 3: REDIS CACHE IMPACT ACROSS THE FULL HTTP REQUEST PATH ===
Env: darwin arm64 | Node v26.8.1 | PG 14 (:19714) + Redis 8 (:19715) + HTTP (:19713)
Model: closed loop, concurrency=8, 1000 measured reqs/mode after discarded warm-up
Note: Mode A spawns psql per request (includes process-spawn cost); focus on B vs C

scenario                        |     rps |  p50_ms |  p95_ms |  p99_ms | hit%  | db_calls
--------------------------------+---------+---------+---------+---------+-------+---------
A. No cache (direct PG/psql)    |   186.7 |    41.0 |    57.7 |    70.9 |    0% |     1000
B. Redis HIT + clean API        | 15476.8 |     0.5 |     0.6 |     0.9 |  100% |        0
C. Redis HIT + Node CPU bug     |   662.2 |    12.0 |    13.0 |    14.4 |  100% |        0</div>

<p><strong>How to read this output (before running locally after Lesson 0.3):</strong> First check the last two columns (<code>hit%</code> and <code>db_calls</code>) to confirm that Rows B and C both hit Redis 100% and make 0 DB calls; then compare <code>rps</code>, <code>p95_ms</code> and <code>p99_ms</code> strictly between Row B and Row C:</p>
<ul>
  <li><strong>Why we do NOT quote A → B as "cache speedup":</strong> Row A shows <strong>186.7 RPS</strong> / <strong>41.0 ms p50</strong>, but because Mode A spawns a fresh <code>psql</code> process on every request, most of that 41.0 ms is OS process startup rather than PostgreSQL query execution. Quoting A → B as an "83× cache win" would exaggerate Redis&#39;s real impact.</li>
  <li><strong>B → C (100% Redis HIT, yet 23.4× slower!):</strong> Look at Row B vs Row C — identical warm cache, <code>hit% = 100%</code>, <code>db_calls = 0</code>, zero <code>psql</code> overhead. A Redis dashboard alone screams "Mission accomplished!" Yet end-to-end throughput collapses from <strong>15,476.8 → 662.2 RPS (23.4× slower)</strong>, p95 jumps <strong>21.7×</strong> (0.6 → <strong>13.0 ms</strong>) and p99 jumps <strong>16×</strong> (0.9 → <strong>14.4 ms</strong>) because the Node.js handler spends its time parsing, expanding and sorting objects after the cache hit.</li>
</ul>

<p><em>Why a closed model (<code>c = 8</code>) here — and its coordinated-omission caveat:</em> Demo 1 used an open arrival rate to expose unbounded queue growth, whereas Demo 3 uses a closed loop of 8 workers so we can compare three code paths of vastly different speeds without pre-tuning separate target RPS rates. Keep in mind, however, that a closed loop <strong>automatically throttles itself</strong> whenever the server slows down (like Mode C), because each worker waits for its previous response before sending the next request — so reported p95/p99 underestimates the queueing delay real open-world traffic would experience (<strong>coordinated omission</strong>). We will study this bias in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-5-coordinated-omission">Lesson 1.5</a> and learn how to pick open vs closed models in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-2-mo-dong">Chapter 2 (Lesson 2.2)</a>.</p>

<div class="note-ct"><p><strong>Real lesson from cuongthai.com:</strong> Even when your application sets the right <code>Cache-Control</code> header, an intermediate layer can quietly undo it — on cuongthai.com, nginx once stripped Next.js&#39;s <code>Cache-Control</code> header so Cloudflare could not cache responses at the edge (see <a href="/courses/deploy-vps/learn?lessonSlug=deploy-12-4-cdn-tep-tinh">Deploy VPS 12.4 — CDN &amp; static files</a> and <a href="/courses/performance-load-testing/learn?lessonSlug=perf-9-3-cdn">Lesson 9.3</a> here). You only catch cross-layer surprises by measuring from the outside in, across the entire path.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Trap — celebrating a 99% Redis hit ratio or a fast single <code>EXPLAIN</code> without measuring full-path p95.</strong> Caching can even <em>hide</em> a slow database query during warm-cache tests, only for your API to crash when Redis restarts cold or a TTL expires. Always test both warm-cache and cold-cache states in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-9-4-do-cache">Lesson 9.4</a>, and always grade success by the client-facing p95/p99.</p></div>

<h3>5. If you took System Design (Ch1): paper estimates narrow the ballpark — the real machine decides (Demo 4)</h3>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/system-design/learn?lessonSlug=sysd-1-2-nut-that">System Design 1.2 — Finding bottlenecks</a> and <a href="/courses/system-design/learn?lessonSlug=sysd-1-1-uoc-luong">1.1 — Back-of-the-envelope estimates with real hardware numbers</a>: you already know Little&#39;s Law (<code>L = &lambda; &times; W</code>), hockey-stick saturation curves and how to convert DAU into peak QPS. Here we take a paper calculation and collide it head-on with a live HTTP server on real hardware so you see exactly where paper math stops and measurement takes over.</p></div>

<p><strong>Starting from zero?</strong> A <strong>back-of-the-envelope estimate</strong> is a quick mental or whiteboard calculation before you write code (for example: "if 1 request takes 12 ms and 20 users call at once, throughput should be <code>20 / 0.012 ≈ 1,667 RPS</code>"). <strong>Little&#39;s Law</strong> (<code>L = &lambda; &times; W</code>) relates average concurrency <code>L</code>, throughput <code>&lambda;</code> (req/s) and average latency <code>W</code> (seconds).</p>
<p>Demo 4 below uses <strong>zero external packages</strong> and runs right now on Node 22+. Its child-process HTTP server (<code>127.0.0.1:19716</code>) simulates a realistic LabFlow equipment endpoint: <strong>8 ms async DB wait</strong> plus <strong>2.5 ms synchronous Node.js CPU</strong> (validation + JSON serialization). First it measures 1 solo user (<code>c = 1</code>), then compares two paper models against real HTTP measurements at concurrency 1, 4, 10, 20 and 40 (closed-loop workload):</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-0-1-neu-da-hoc/04-giay-vs-may-that.mjs (core excerpt)</span>
<span class="tok-comment">// Zero external packages: node chay/perf-0-1-neu-da-hoc/04-giay-vs-may-that.mjs</span>
<span class="tok-comment">// Endpoint /api/equipment: 8 ms async DB wait + 2.5 ms sync Node.js CPU + JSON stringify</span>

const single = await measureClosed(1, 30);
const singleMs = single.p50;

for (const c of [1, 4, 10, 20, 40]) {
  const m = await measureClosed(c, Math.max(80, c * 15));
  const paperA = c / (singleMs / 1000);          <span class="tok-comment">// Naive linear scaling from solo latency</span>
  const paperB = Math.min(paperA, 1000 / 2.5);   <span class="tok-comment">// Refined cap: 1 Node thread max 400 RPS</span>
  <span class="tok-comment">// Print paper_A_rps, paper_B_rps vs real_rps, real_p50, real_p95, real_p99</span>
}</code></pre>

<p>Real output measured on the authoring machine (macOS arm64, Node v26.8.1, one run — numbers on your machine will differ):</p>

<div class="out">=== DEMO 4: PAPER ESTIMATE VS REAL MACHINE UNDER CONCURRENCY ===
Env: darwin arm64 | Node v26.8.1 | 1 server process on 127.0.0.1:19716
Single-user baseline (c=1): p50=11.92 ms (8 ms async wait + ~2.5 ms CPU + HTTP/JSON)
Paper model A (naive):  RPS_naive  = concurrency / (single_p50 / 1000)
Paper model B (capped): RPS_capped = min(RPS_naive, 1000 / 2.5 ms CPU = 400 RPS)

conc | paper_A_rps | paper_B_rps | real_rps | real_p50 | real_p95 | real_p99
-----+-------------+-------------+----------+----------+----------+---------
   1 |        83.9 |        83.9 |     85.9 |   11.8ms |   12.0ms |   12.2ms
   4 |       335.6 |       335.6 |    249.0 |   16.1ms |   19.6ms |   20.6ms
  10 |       839.0 |       400.0 |    361.1 |   26.0ms |   34.1ms |   34.2ms
  20 |      1678.0 |       400.0 |    383.0 |   51.6ms |   52.0ms |   52.2ms
  40 |      3355.9 |       400.0 |    385.3 |  103.0ms |  104.2ms |  104.9ms</div>

<p>Look at how cleanly System Design and Performance Testing complement each other here:</p>
<ul>
  <li><strong>Naive Paper Model A fails by 8.7×:</strong> Multiplying solo speed linearly predicted <strong>3,355.9 RPS</strong> at <code>c = 40</code>, while the real server topped out at <strong>385.3 RPS</strong> — because async waits overlap, but the 2.5 ms synchronous CPU work serializes on Node.js&#39;s single main thread.</li>
  <li><strong>Refined Paper Model B lands in the right ballpark:</strong> Accounting for the single-thread CPU cap (<code>1000 / 2.5 = 400 RPS</code>) tells you <em>before writing production code</em> that one Node process will be measured in hundreds of RPS, not thousands.</li>
  <li><strong>Only the real machine reveals the true gap and latency curve:</strong> Even at <code>c = 4</code> (well below 400 RPS), real throughput is <strong>249.0 vs 335.6 RPS</strong> because synchronous bursts collide on the event loop; at <code>c = 40</code>, real throughput settles at <strong>385.3 RPS</strong> (the ~15 RPS gap below 400 RPS is HTTP parsing, TCP sockets, JSON serialization and timer scheduling), and p50 climbs from 11.8 → <strong>103.0 ms</strong> (note: in a closed-loop model, <code>N = X &times; R</code> — here <code>40 / 0.103 ≈ 388</code> vs <code>385.3 RPS</code> — is a mathematical identity for self-consistency; use it to catch broken measurements, <strong>not</strong> to "verify" or prove system capacity).</li>
</ul>

<p><em>Why a closed model (<code>c = 1..40</code>) here — and its coordinated-omission caveat:</em> Demo 4 uses a closed loop because Paper Model A (<code>c / single_p50</code>) takes fixed concurrency <code>c</code> directly as its input, making a head-to-head table straightforward. Notice the trade-off: because at most <code>c</code> requests can ever be in flight, the closed loop self-throttles once the server hits ~385 RPS, keeping p95/p99 artificially bounded around ~104–105 ms instead of exploding as it would under an open arrival rate (coordinated omission — see <a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-5-coordinated-omission">Lesson 1.5</a> and <a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-2-mo-dong">Chapter 2, Lesson 2.2</a>).</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Paper estimate</span><span class="lz-d">Use System Design math to narrow architecture choices (400 RPS vs 40,000 RPS) before coding.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Real load test</span><span class="lz-d">Run stepped traffic against the actual stack to find real breakpoint RPS and p95/p99.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Explain the delta</span><span class="lz-d">Find why reality lagged paper (CPU cap, HTTP/JSON overhead, pool lock, GC).</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Calibrate capacity</span><span class="lz-d">Feed measured ceiling back into your capacity plan with 60–70% headroom (Ch 12).</span></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — promising production SLA numbers straight from a whiteboard division.</strong> Saying "1 request takes 12 ms so 40 concurrent users give 3,300 RPS" ignores shared locks, single-threaded event loops, connection pools and network serialization. Use System Design to choose the architecture; use load testing to sign off the number.</p></div>

<h3>6. What if you skip the bridge? Real-world lessons, the attacker&#39;s angle and safe testing</h3>
<p><strong>What if</strong> you finish a team capstone or an internship sprint, add Prometheus metrics, slap an index on one table, drop Redis in front of the home page, and ship straight to launch without load testing? Three failure modes appear almost immediately:</p>
<ul>
  <li><strong>Cross-layer timeout cascades (real cuongthai.com lesson):</strong> On a single 6 GB VPS behind Cloudflare, Cloudflare cuts requests after roughly <strong>100–125 seconds</strong> (HTTP 524). If an unindexed query or slow AI job queues behind a saturated pool, your app keeps burning CPU long after Cloudflare has already shown the user a 524 error.</li>
  <li><strong>Self-inflicted load from inside the system (real incident — AWS us-east-1, 07/12/2021):</strong> According to AWS&#39;s official post-event summary, an automated activity to scale capacity in one service on the main network triggered unexpected behavior from a large number of clients inside the internal network, congesting the network devices between the two networks. The load-testing lesson: overwhelming traffic does not come only from external users — it can also be self-generated by internal clients and automation when system state changes.</li>
  <li><strong>Resource contention on shared hardware (real cuongthai.com lesson):</strong> Building Next.js directly on cuongthai.com&#39;s 6 GB VPS triggered the OS OOM killer (<code>exit 137</code>) and grew build cache to 7.6 GB on the same disk as PostgreSQL — forcing the switch to building Docker images on a separate build machine and pulling prebuilt images to the VPS.</li>
</ul>

<p><strong>The attacker&#39;s angle — exploiting the exact gaps between those four courses:</strong> An attacker does not need a giant botnet to take down an untested API. Two low-bandwidth tricks target the exact blind spots we just measured:</p>
<ul>
  <li><strong>Cache-busting + unindexed-filter amplification:</strong> If your cache key includes raw query strings, an attacker sends random parameters (<code>?room=LAB-042&amp;date=2026-09-15&amp;nocache=98123</code>) to force a 0% Redis hit rate, pushing every request straight into an unindexed PostgreSQL <code>Seq Scan</code> — similar to Demo 2 Phase 1, where TPS sat around ~700 instead of ~45,800 (an illustration from Demo 2, not a separate cache-busting benchmark).</li>
  <li><strong>CPU-path targeting behind a "100% cache hit":</strong> An attacker discovers an endpoint like Demo 3 Mode C that performs heavy synchronous JSON/sorting/crypto work on every request even after a Redis HIT, saturating the Node.js event loop and freezing unrelated endpoints.</li>
</ul>
<p><strong>Defenses:</strong> Normalize and allow-list query parameters before constructing cache keys, put composite indexes on every user-filterable column, move heavy CPU work off the request thread (or behind rate limits), and load-test <em>both</em> warm-cache and cache-miss paths. You will learn web input defenses in <a href="/courses/web-security">Web Security</a> and traffic-level flood defense in <a href="/courses/ddos-protection">DDoS Protection</a> (to be covered in depth there).</p>

<div class="callout warn"><p><strong>Lawful testing boundary:</strong> Every demo in this course targets <code>127.0.0.1</code> only. Never fire load tests at any server you do not own or lack written permission to test — full safety rules, staging notice and third-party API exclusions are covered next in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-2-an-toan">Lesson 0.2 — Safe and legitimate load testing</a>.</p></div>

<h3>How teams do this at work</h3>
<p>In a mature engineering team, Observability, PostgreSQL, Redis, System Design and Load Testing do not live in five separate silos — they meet inside one <strong>Performance Test Plan</strong> reviewed by the tech lead before any major launch or peak sale:</p>
<ol>
  <li><strong>Start from the System Design RFC &amp; SLO:</strong> The team takes the expected peak RPS and writes explicit pass/fail thresholds before running anything (for example: <code>p95 &lt; 250 ms</code>, <code>http_req_failed &lt; 0.5%</code> at 300 RPS).</li>
  <li><strong>Run approved traffic on staging with dashboards open side-by-side:</strong> A load generator such as Grafana k6 streams client latency into the exact same Grafana board showing Node.js event loop lag, Redis hit ratio and PostgreSQL <code>pg_stat_statements</code> (you will wire this up in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-4-4-xuat-so-lieu">Chapter 4</a>; k6 is not run in this lesson because the authoring sandbox runs Node/<code>pgbench</code> directly, while equivalent behavior ran in Demos 1–4 above).</li>
  <li><strong>One hypothesis, one fix, one before/after table:</strong> Instead of changing an index, a Redis TTL and a pool size in one PR, the engineer isolates each bottleneck, records the before/after numbers in the PR description, and promotes a lightweight smoke threshold into CI so future PRs cannot silently reintroduce the regression.</li>
</ol>

<h3>What interviewers will ask</h3>
<ul>
  <li><strong>Intern / Fresher:</strong> <em>"We already added Prometheus dashboards, Postgres indexes and Redis caching. Why spend time running load tests before launch?"</em><br>
    <strong>Model answer:</strong> Dashboards at low traffic only confirm the app works when idle, indexes tested solo can still saturate pools or miss a high-frequency query, and Redis only accelerates the DB portion of the path. Load testing verifies the whole request path under peak concurrency and reveals the true saturation knee before users hit it.<br>
    <strong>Follow-up "why":</strong> <em>"Why isn&#39;t checking a single request in DevTools enough?"</em> → Solo requests hide queueing delay, event loop contention and lock/pool exhaustion.<br>
    <strong>Common mistake:</strong> Answering "to see if the server crashes" without mentioning SLOs, p95/p99 tail latency or identifying which layer saturates first.</li>
  <li><strong>Junior (1–2 years):</strong> <em>"In <code>pg_stat_statements</code>, Query A averages 5 ms with 50,000 calls/minute, while Query B averages 800 ms with 2 calls/hour. Which one do you optimize first and how do you prove the gain?"</em><br>
    <strong>Model answer:</strong> Rank by <code>total_exec_time</code> first: Query A burns <code>50,000 × 5 ms = 250,000 ms/min</code> of DB time, whereas Query B burns only ~1,600 ms/hour (~27 ms/min). I check <code>EXPLAIN (ANALYZE, BUFFERS)</code> on Query A, apply one targeted fix (e.g., composite index or avoiding N+1), reset <code>pg_stat_statements</code>, and re-run the same load profile to compare TPS and API p95/p99 before and after.<br>
    <strong>Follow-up "why":</strong> <em>"When would you still investigate Query B?"</em> → If Query B holds long locks or pins a long transaction blocking <code>VACUUM</code> or user writes.<br>
    <strong>Common mistake:</strong> Jumping straight to Query B just because 800 ms looks scary in the slow query log.</li>
  <li><strong>Mid-level (2–3 years):</strong> <em>"Your dashboard shows 99% Redis cache hit ratio and PostgreSQL CPU under 10%, yet API p99 is 600 ms. Walk through your triage order."</em><br>
    <strong>Model answer:</strong> Because Redis and Postgres are healthy, the bottleneck sits outside the DB layer. I inspect client vs server timings, check Node.js event loop lag and GC pauses (or JVM thread pool/GC), capture a CPU profile under load to spot heavy JSON serialization/sorting/crypto, and inspect upstream proxy/nginx keep-alive and container CPU throttling.<br>
    <strong>Follow-up "why":</strong> <em>"Could the 1% cache misses still explain p99 = 600 ms?"</em> → Yes! Exactly 1 in 100 requests <em>is</em> p99, so I also separate latency histograms for cache-hit vs cache-miss paths.<br>
    <strong>Common mistake:</strong> Suggesting "increase Redis RAM" or "add a Postgres read replica" when neither layer is saturated.</li>
  <li><strong>Senior (3+ years):</strong> <em>"Your System Design RFC estimated 1,200 RPS per Node.js instance, but staging load tests hit a wall at 380 RPS. What explains a 3× gap and how do you update the capacity plan?"</em><br>
    <strong>Model answer:</strong> Paper models often divide concurrency by solo latency while underestimating single-thread synchronous CPU work (JSON, validation, TLS/HTTP overhead), GC pressure, connection pool queueing, or container CPU throttling (<code>nr_throttled</code>). I profile the staging run to distinguish fixable code bottlenecks from true hardware limits, re-test after targeted fixes, and rebuild the capacity plan from the <em>measured</em> SLO-compliant RPS with 30–40% headroom (target 60–70% peak utilization).<br>
    <strong>Follow-up "why":</strong> <em>"Why keep 30–40% headroom instead of running at 95% utilization?"</em> → Near 90–95% utilization, queueing delay grows non-linearly (hockey-stick curve), so a tiny traffic burst pushes p99 past SLO.<br>
    <strong>Common mistake:</strong> Blindly tripling server count before profiling whether a 1-line CPU or query bug caused the 380 RPS ceiling.</li>
</ul>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
  <li><strong>Run Demo 1 locally (Node 22+, zero packages):</strong> <code>node chay/perf-0-1-neu-da-hoc/01-obs-duoi-tai.mjs</code>. Note the <code>target_rps</code> step where <code>p99_ms</code> jumps sharply and check whether <code>evloop_p99</code> rises while <code>heap_mb</code> stays flat within that 2-second window.</li>
  <li><strong>Modify and re-run Demo 1:</strong> In a copy of <code>chay/perf-0-1-neu-da-hoc/01-obs-duoi-tai.mjs</code>, change the heavy branch inside <code>/api/labflow/schedule</code> from <code>cpuWorkMs(heavy ? 8 : 1.5)</code> to <code>cpuWorkMs(1.5)</code> (removing the 10% heavy CPU spikes), re-run, and record how much <code>done_rps</code> and <code>p99_ms</code> improve at <code>520 RPS</code>.</li>
  <li><strong>Run Demo 4 locally:</strong> <code>node chay/perf-0-1-neu-da-hoc/04-giay-vs-may-that.mjs</code>. Compute the ratio <code>paper_A_rps / real_rps</code> at <code>conc = 40</code>, then check measurement consistency via the closed-loop identity <code>N = X &times; R</code> (compare <code>40 / (real_p50 / 1000)</code> against <code>real_rps</code> — remember this only checks whether your metrics are self-consistent, not whether the server has enough capacity). Next, change <code>burnCpuMs(2.5)</code> to <code>burnCpuMs(1.0)</code>, predict the new <code>paper_B_rps</code> cap (<code>1000 / 1.0 = 1000 RPS</code>), and re-run to measure the real gap.</li>
  <li><strong>Read the recorded outputs of Demo 2 and Demo 3 (no <code>cong-cu/</code> setup needed yet):</strong> From the Demo 2 output above, write down <code>Rows Removed by Filter</code>, <code>Buffers</code> (<code>hit</code> vs <code>read</code>), and <code>total_ms</code> before vs after the index. From the Demo 3 output above, verify that Modes B and C both show <code>hit% = 100%</code> and <code>db_calls = 0</code>, and explain in one sentence why Mode C is still 23× slower. <em>(Optional after Lesson 0.3: once <code>cong-cu/pg-tam.mjs</code> and <code>cong-cu/redis-tam.mjs</code> are built, re-run <code>02-pg-explain-vs-duoi-tai.mjs</code> and <code>03-redis-ca-duong-di.mjs</code> on your own machine.)</em></li>
</ol>
<p><strong>Done when:</strong> You have a short before/after table of your own machine&#39;s numbers from <code>01-obs-duoi-tai.mjs</code> and <code>04-giay-vs-may-that.mjs</code>, plus a 4-line note summarizing what you read from the Demo 2 &amp; Demo 3 outputs and why <code>paper_A_rps</code> diverged from <code>real_rps</code> at <code>conc = 40</code>.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Saturation knee (Knee of the curve)</span><span class="v">The load level where queueing takes over and p95/p99 latency shoots upward while throughput flattens out.</span></div>
<div class="kv"><span class="k">Event loop lag</span><span class="v">Extra delay before Node.js executes a scheduled callback because synchronous JavaScript blocked the main thread.</span></div>
<div class="kv"><span class="k">Open workload model</span><span class="v">Traffic arrives at a fixed target rate regardless of server speed, exposing real queueing buildup.</span></div>
<div class="kv"><span class="k">Closed workload model</span><span class="v">A fixed number of virtual users wait for each response before sending the next request, self-throttling when the server slows down.</span></div>
<div class="kv"><span class="k">Coordinated omission</span><span class="v">Measurement bias where a load generator slows down or delays sending when the server stalls, hiding real queueing delay from p95/p99.</span></div>
<div class="kv"><span class="k">pg_stat_statements</span><span class="v">PostgreSQL extension tracking call count and cumulative execution time per normalized SQL query.</span></div>
<div class="kv"><span class="k">End-to-end latency</span><span class="v">Total time from client request start to response end across CDN, proxy, app, cache and database combined.</span></div>
<div class="kv"><span class="k">Cache-busting</span><span class="v">Varying URL/query parameters so requests miss the cache and strike the database directly.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>Observability, PostgreSQL, Redis and System Design teach individual instruments and paper models; this course runs all four together under controlled real load.</li>
  <li>Green dashboards at low traffic prove nothing about peak capacity — pair stepped open load with server metrics (<code>evloop_p99</code>, active count, heap) to pinpoint which layer saturates first.</li>
  <li>A single 7 ms <code>EXPLAIN</code> can dominate database CPU under concurrency; always rank queries by <code>total_exec_time</code> in <code>pg_stat_statements</code> and prove fixes with before/after load numbers.</li>
  <li>A 100% Redis hit ratio guarantees zero DB calls, not fast APIs — always judge caching by end-to-end client p95/p99 across the entire request path.</li>
  <li>Paper estimates narrow the order of magnitude before coding, while real-machine load tests uncover single-thread caps, serialization overhead and true queueing latency.</li>
  <li>Next step: learn how to run load tests safely and legally in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-2-an-toan">Lesson 0.2</a>, then assemble the full local lab in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-3-cai-lab">Lesson 0.3</a>.</li>
</ul>

<a class="link-card" href="https://sre.google/sre-book/monitoring-distributed-systems/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book — Monitoring Distributed Systems</span><span class="lc-sub">The official chapter defining the Four Golden Signals (latency, traffic, errors, saturation) that anchor our load-test dashboards.</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/pgstatstatements.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">PostgreSQL Documentation — pg_stat_statements</span><span class="lc-sub">Official reference for enabling, resetting and querying cumulative SQL execution statistics used in Demo 2.</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/pgbench.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">PostgreSQL Documentation — pgbench</span><span class="lc-sub">Official manual for running concurrent SQL workloads with custom scripts, client counts and thread counts.</span></span>
</a>
<a class="link-card" href="https://redis.io/docs/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Redis Official Documentation</span><span class="lc-sub">Reference for Redis commands, memory management and latency diagnostics when verifying cache impact along the full path.</span></span>
</a>
<a class="link-card" href="https://grafana.com/docs/k6/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Grafana k6 Documentation</span><span class="lc-sub">Official guide to scenarios, open/closed executors and thresholds that we will use from Chapter 3 onward.</span></span>
</a>
<a class="link-card" href="https://aws.amazon.com/message/12721/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">AWS Post-Event Summary — us-east-1 (07/12/2021)</span><span class="lc-sub">Official incident report documenting how automated capacity scaling triggered unexpected behavior from internal clients and congested network devices between two networks.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Mục 0 · Bài 0.1 · Điểm nối từ các khoá trước</span>
<h2>Observability, PostgreSQL, Redis và System Design đã cho bạn dụng cụ — khoá này mang cả bốn lên máy chạy bộ dưới tải thật</h2>
<p class="lead">Nếu bạn đã học cách thu chỉ số Prometheus, đọc <code>EXPLAIN ANALYZE</code>, dựng bộ đệm Redis hay ước lượng năng lực ở khoá System Design, hẳn bạn tự hỏi: khoá này có dạy lại kiến thức cũ không? Câu trả lời là KHÔNG: bốn khoá đó dạy từng công cụ riêng lẻ hoặc lúc hệ thống đang nghỉ, còn khoá này bơm lưu lượng thật xuyên qua cả đường đi cùng lúc để đo xem tầng nào gãy trước. Nếu bạn chưa học bốn khoá đó cũng không sao — mọi khái niệm dùng trong bài đều được giải thích ngay tại chỗ từ số 0.</p>

<h3>1. Khám tĩnh hay chạy gắng sức: bản đồ nối 4 khoá cũ với khoá hiệu năng</h3>
<p>Hãy hình dung buổi khám tim ở bệnh viện. Khi bạn nằm yên trên giường và gắn điện cực điện tâm đồ (ECG), máy báo nhịp tim 68 lần/phút, mọi chỉ số đều xanh đẹp. Nhưng một nhánh mạch vành bị hẹp thường hoàn toàn vô hình lúc nằm nghỉ — nó chỉ lộ ra trong bài <strong>chạy gắng sức trên máy chạy bộ</strong>, khi bác sĩ tăng dần tốc độ và độ dốc trong lúc vẫn nhìn đúng màn hình điện tâm đồ đó. Kỹ sư xây cầu cũng làm y hệt: tính toán kết cấu trên giấy giúp chọn độ dày dầm cầu trước khi đổ bê tông, nhưng trước ngày thông xe vẫn phải cho đoàn xe tải chở đầy hàng chạy thật lên nhịp cầu và đọc cảm biến độ võng.</p>
<p>Hiệu năng hệ thống phần mềm vận hành theo đúng nguyên lý ấy. Các khoá trước đã lắp sẵn cảm biến, trao cho bạn đồ nghề cơ sở dữ liệu, bộ đệm và công thức tính nhẩm. Khoá <strong>Performance &amp; Load Testing (Hiệu năng &amp; Kiểm thử tải)</strong> chính là chiếc máy chạy bộ và đoàn xe tải thử cầu. Bảng dưới đây vạch rõ ranh giới để bạn thấy phần nào đã học (chỉ nhắc ngắn kèm link) và phần nào khoá này đi sâu suốt 14 chương:</p>

<table>
<thead>
<tr><th>Khoá đã học</th><th>Họ đã dạy gì (không giảng lại ở đây)</th><th>Điểm mù nếu dừng ở đó</th><th>Khoá này thêm gì DƯỚI TẢI THẬT</th><th>Đi sâu ở chương</th></tr>
</thead>
<tbody>
<tr>
  <td><strong>Observability &amp; Monitoring</strong> (Ch4, Ch5)</td>
  <td>Thu phân vị, histogram, độ trễ vòng lặp sự kiện (event loop lag), bộ nhớ heap/RSS và thu gom rác (GC).</td>
  <td>Bảng theo dõi xanh rì lúc vắng; chỉ số báo <em>có chuyện</em> nhưng chưa chỉ ra mức tải nào gãy hay dòng code nào thủ phạm.</td>
  <td>Nhìn chỉ số biến dạng trực tiếp khi tăng tải qua đầu gối đường cong, rồi nối gai chỉ số xuống profiler CPU/heap.</td>
  <td><a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-1-do-tre">Ch 1</a>, <a href="/courses/performance-load-testing/learn?lessonSlug=perf-6-1-neu-da-hoc-obs">Ch 6</a></td>
</tr>
<tr>
  <td><strong>PostgreSQL</strong> (Ch9, Ch10, Ch14)</td>
  <td>Chỉ mục B-tree, đọc <code>EXPLAIN ANALYZE</code>, công thức connection pool và các chế độ PgBouncer (proxy gom kết nối trước PostgreSQL).</td>
  <td>Một câu <code>EXPLAIN</code> 7 ms trông rất vô hại lúc vắng khách, nhưng làm sập thông lượng khi 12–50 phiên gọi đồng thời.</td>
  <td>Xếp hạng truy vấn theo tổng thời gian (<code>total_exec_time</code>) trong <code>pg_stat_statements</code> dưới tải <code>pgbench</code>/k6, bắt N+1, chọn cỡ pool bằng số đo.</td>
  <td><a href="/courses/performance-load-testing/learn?lessonSlug=perf-8-1-neu-da-hoc-pg">Ch 8</a></td>
</tr>
<tr>
  <td><strong>Redis</strong> (Ch6)</td>
  <td>Khuôn cache-aside, chính sách đẩy khoá, TTL (thời gian sống của khoá), chống giẫm đạp (stampede — nhiều request cùng trượt cache đánh dồn xuống DB) và đo tỉ lệ trúng bộ đệm.</td>
  <td>Redis trúng 100% vẫn có thể làm người dùng chờ lâu nếu nút thắt nằm ở CPU Node.js, serialize JSON hay header ở nginx.</td>
  <td>Đo p95/p99 toàn đường đi (end-to-end) từ client tới server khi bộ đệm nóng vs nguội, kết hợp CDN + Redis + app.</td>
  <td><a href="/courses/performance-load-testing/learn?lessonSlug=perf-9-2-neu-da-hoc-redis">Ch 9</a></td>
</tr>
<tr>
  <td><strong>System Design</strong> (Ch1)</td>
  <td>Ước lượng nhanh trên giấy (DAU → QPS), Định luật Little và mô hình nút thắt trên bảng trắng.</td>
  <td>Phép tính trên giấy dễ bỏ sót trần một luồng của Node.js, chi phí JSON/TCP, lần dừng GC và tranh chấp xuyên tầng.</td>
  <td>Bắn tải thật vào máy thật để tìm điểm gãy RPS thực tế, rồi hiệu chỉnh lại kế hoạch năng lực (capacity planning).</td>
  <td><a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-2-thong-luong">Ch 1</a>, <a href="/courses/performance-load-testing/learn?lessonSlug=perf-12-1-uoc-luong">Ch 12</a></td>
</tr>
</tbody>
</table>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Observability Ch4–Ch5 → Đọc chỉ số sống dưới tải</div><div class="lz-nsub">Bạn đã gắn đồng hồ đo (p99, event loop lag, heap). Ở đây bạn bơm tải theo bậc cho tới khi kim nhảy và lần ngược về đúng dòng code.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">PostgreSQL Ch9/10/14 → Tối ưu CSDL khi đang chịu tải</div><div class="lz-nsub">Bạn đã biết Seq Scan vs Index Scan và pool. Ở đây bạn săn truy vấn ngốn tổng thời gian lớn nhất dưới tải đồng thời rồi đo TPS trước/sau.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Redis Ch6 → Kiểm chứng bộ đệm trên cả đường đi</div><div class="lz-nsub">Bạn đã biết cache-aside và stampede. Ở đây bạn đo xem bộ đệm có thật sự hạ p95 phía người dùng qua Cloudflare, nginx, Node và DB không.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">System Design Ch1 → Đưa ước lượng giấy lên máy thật</div><div class="lz-nsub">Bạn đã biết tính nhẩm QPS và nút thắt. Ở đây bạn kiểm chứng bằng máy thật để kế hoạch năng lực đứng trên trần đo được, không đoán mò.</div></div></div>
</div>

<p>Hãy nhìn đúng đường đi một request (yêu cầu HTTP) trên <strong>cuongthai.com</strong> hoặc dự án xuyên suốt <strong>LabFlow</strong>. Một cú bấm nút của sinh viên đi qua đủ sáu tầng; tối ưu mỗi một tầng mà quên năm tầng kia chẳng khác gì mở rộng một cây cầu trên tuyến đường có sáu cây cầu hẹp:</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Trình duyệt / Client</span><span class="lz-v">Cảm nhận tổng độ trễ p95/p99 cả đường đi và Core Web Vitals (bộ chỉ số tốc độ/độ mượt trên trình duyệt của Google, Ch 11) — người dùng không quan tâm riêng Redis nhanh bao nhiêu.</span></div>
<div class="lz-layer"><span class="lz-k">Cloudflare CDN</span><span class="lz-v">Bộ đệm biên (header <code>cf-cache-status</code> báo trúng/trượt cache ở biên) và ngưỡng cắt request ~100–125 giây (lỗi 524) — đo ở Ch 9 &amp; Ch 10.</span></div>
<div class="lz-layer"><span class="lz-k">nginx Proxy</span><span class="lz-v">Giữ kết nối (keep-alive), nén dữ liệu, chuyển tiếp header (coi chừng nuốt <code>Cache-Control</code>) — Ch 9 &amp; Ch 10.</span></div>
<div class="lz-layer"><span class="lz-k">Node.js / Spring App</span><span class="lz-v">Event loop lag, thu gom rác (GC — tự dọn vùng nhớ không còn dùng), JSON, thread pool — gắn cảm biến từ Observability Ch5, soi profiler ở Ch 6–Ch 7.</span></div>
<div class="lz-layer"><span class="lz-k">Bộ đệm Redis</span><span class="lz-v">Đọc nóng dưới 1 ms kèm hạn sống TTL — khuôn cache từ Redis Ch6, đo tác động toàn đường đi ở Ch 9.</span></div>
<div class="lz-layer"><span class="lz-k">PostgreSQL + VPS OS</span><span class="lz-v">Chỉ mục, <code>pg_stat_statements</code>, cỡ pool (trong app / PgBouncer), CPU/RAM/đĩa Linux — PostgreSQL Ch9/10/14 + Ch 8 &amp; Ch 10 ở đây.</span></div>
</div>

<div class="callout ok"><p><strong>Mới gặp các thuật ngữ trên lần đầu? Chú giải nhanh 1 dòng cho bảng và sơ đồ 6 tầng:</strong> <strong>GC (Garbage Collection — thu gom rác)</strong> là cơ chế runtime tự thu hồi đối tượng không còn dùng trong RAM (có thể gây khựng ngắn hoặc tốn CPU); <strong>PgBouncer</strong> là proxy nhẹ đứng trước PostgreSQL để gom nhiều kết nối từ app vào một nhóm kết nối nhỏ tới DB; <strong>TTL (Time To Live — thời gian sống)</strong> là thời hạn một khoá cache còn hiệu lực trước khi tự hết hạn; <strong>stampede (giẫm đạp bộ đệm)</strong> là hiện tượng nhiều request cùng lúc trượt một khoá nóng vừa hết hạn và đánh dồn xuống DB; <strong>Core Web Vitals</strong> là bộ chỉ số trải nghiệm tốc độ phía trình duyệt của Google (LCP, INP, CLS); còn <strong><code>cf-cache-status</code></strong> là header HTTP do Cloudflare gắn thêm để báo phản hồi lấy từ cache biên (<code>HIT</code>) hay phải về máy chủ gốc (<code>MISS</code>/<code>DYNAMIC</code>).</p></div>

<h3>2. Nếu đã học Observability (Ch4–Ch5): từ thu thập chỉ số sang đọc chúng khi bơm tải thật (Demo 1)</h3>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/observability-monitoring/learn?lessonSlug=obs-4-2-trung-binh-noi-doi">Observability 4.2 — Trung bình là một lời nói dối</a>, <a href="/courses/observability-monitoring/learn?lessonSlug=obs-4-3-histogram">4.3 — Histogram</a> và <a href="/courses/observability-monitoring/learn?lessonSlug=obs-5-1-tre-vong-lap">5.1 — Độ trễ vòng lặp sự kiện</a> (cùng <a href="/courses/observability-monitoring/learn?lessonSlug=obs-5-2-bo-nho">5.2 — Bộ nhớ</a> và <a href="/courses/observability-monitoring/learn?lessonSlug=obs-5-3-thu-gom-rac">5.3 — Thu gom rác</a>): bạn đã biết vì sao trung bình che giấu đuôi chậm, cách histogram tính phân vị p95/p99 và vì sao <code>monitorEventLoopDelay</code> phản ánh đúng độ đơ của Node.js hơn %CPU toàn máy. Bài này không giảng lại cách thu chỉ số — ta bơm tải tăng dần theo bậc vào một server sống và đặt độ trễ phía client ngay cạnh chỉ số phía server để bắt đúng khoảnh khắc bão hoà.</p></div>

<p><strong>Nếu bạn học từ số 0:</strong> Demo 1 chỉ cần nắm ba con số. Thứ nhất, <strong>p50 / p95 / p99</strong> (percentile — phân vị): xếp 100 thời gian phản hồi từ nhanh tới chậm; p50 là người thứ 50 (trải nghiệm điển hình), p95 là người thứ 95, còn p99 là người thứ 99 (1 khách xui nhất trong 100 khách). Thứ hai, <strong>event loop lag (độ trễ vòng lặp sự kiện)</strong>: Node.js chạy JavaScript trên một luồng chính duy nhất; nếu một hàm giữ chặt luồng đó, mọi timer và request đến sau phải đứng chờ — khoảng chờ dôi ra chính là event loop lag. Thứ ba, <strong>heapUsed (bộ nhớ heap đang dùng)</strong>: lượng RAM các đối tượng JavaScript sống đang chiếm trong V8.</p>
<p>Demo 1 dưới đây <strong>không cần cài bất kỳ gói npm nào</strong> và chạy thẳng trên máy bạn với Node 22+. Kịch bản tự bật một server HTTP ở tiến trình con riêng (<code>127.0.0.1:19711</code>) có route giống LabFlow là <code>/api/labflow/schedule</code> (tốn 1,5 ms CPU bình thường, cứ 10 request có 1 request lọc nặng 8 ms CPU, cộng 5 ms chờ I/O bất đồng bộ) cùng route <code>/metrics</code> trả chỉ số server. Vì sao ở đây ta chọn <strong>mô hình tải mở (open arrival rate)</strong> (khác với mô hình đóng ở Demo 3 và 4)? Vì ta muốn request vẫn tiếp tục bắn theo đúng nhịp đồng hồ (50, 150, 300, 420 và 520 RPS) bất kể server đã kịp trả lời lượt trước hay chưa — nhờ vậy hàng đợi thật mới bùng lên lộ rõ điểm bão hoà:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-0-1-neu-da-hoc/01-obs-duoi-tai.mjs (trích phần lõi — bản đầy đủ trong chay/perf-0-1-neu-da-hoc/)</span>
<span class="tok-comment">// Chạy thẳng không cần cài gói trên Node 22+: node chay/perf-0-1-neu-da-hoc/01-obs-duoi-tai.mjs</span>
import http from &#39;node:http&#39;;
import { performance, monitorEventLoopDelay } from &#39;node:perf_hooks&#39;;

<span class="tok-comment">// Trong tiến trình server con (--server):</span>
const elDelay = monitorEventLoopDelay({ resolution: 10 });
elDelay.enable();

<span class="tok-comment">// /metrics trả ảnh chụp chỉ số Observability của server cho đúng bậc tải đang chạy</span>
<span class="tok-comment">// /api/labflow/schedule chạy 1,5 ms CPU (8 ms ở 10% request) + 5 ms chờ bất đồng bộ</span>

<span class="tok-comment">// Trong tiến trình cha: hàm chạy một bậc tải mô hình mở</span>
async function runOpenStep(targetRps, durationSec) {
  await getJson(&#39;/metrics&#39;); <span class="tok-comment">// đặt lại cửa sổ chỉ số trước khi đo</span>
  const latencies = [];
  let errors = 0;
  const inflight = [];
  const totalToSend = Math.round(targetRps * durationSec);
  const intervalMs = 1000 / targetRps;
  const start = performance.now();

  for (let i = 0; i &lt; totalToSend; i++) {
    const due = start + i * intervalMs;
    const wait = due - performance.now();
    if (wait &gt; 1) await new Promise((r) =&gt; setTimeout(r, wait));
    inflight.push(
      getJson(&#39;/api/labflow/schedule&#39;).then((r) =&gt; {
        <span class="tok-comment">// Tính độ trễ từ mốc đáng ra phải gửi (due) để gộp cả độ trễ timer phía máy phát</span>
        const fromDueMs = Math.max(r.ms, performance.now() - due);
        if (r.ok) latencies.push(fromDueMs);
        else errors++;
      }),
    );
  }
  await Promise.all(inflight);
  const metrics = JSON.parse((await getJson(&#39;/metrics&#39;)).body);
  <span class="tok-comment">// sắp xếp độ trễ và in p50, p95, p99 cạnh evLoopP99Ms, maxActive, heapUsedMb</span>
}</code></pre>

<p><em>Lưu ý hạn chế phép đo:</em> Dù <code>runOpenStep</code> đã tính độ trễ từ mốc đáng ra phải gửi (<code>due</code>) để bù phần vòng <code>await setTimeout</code> bị trễ nhịp, cả máy phát tải lẫn server vẫn đều là Node.js chạy chung một máy và phụ thuộc độ phân giải thô của <code>setTimeout</code> — nên ở tải cao vẫn có thể xuất hiện sai lệch nhẹ từ phía máy phát (coordinated omission nhẹ). Ta sẽ mổ xẻ kỹ hiện tượng coordinated omission và công cụ phát tải mô hình mở chuẩn ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-5-coordinated-omission">Bài 1.5</a>.</p>

<p>Kết quả đo thật trên máy soạn (macOS arm64, Node v26.8.1, một lần chạy, mỗi bậc 2 giây — số trên máy bạn sẽ khác):</p>

<div class="out">=== DEMO 1: OBSERVABILITY METRICS UNDER STEPPED OPEN LOAD ===
Env: darwin arm64 | Node v26.8.1 | 1 server process on 127.0.0.1:19711
Model: open arrival rate (requests sent on schedule; latency measured from due time)

target_rps | done_rps |  p50_ms |  p95_ms |  p99_ms | evloop_p99 | max_act | heap_mb | err
-----------+----------+---------+---------+---------+------------+---------+---------+----
        50 |     50.1 |     9.1 |    16.4 |    19.4 |     17.7ms |       1 |     8.2 |   0
       150 |    149.5 |     8.4 |    15.3 |    16.0 |     16.0ms |       3 |     9.1 |   0
       300 |    298.5 |     8.6 |    14.7 |    15.5 |     14.1ms |       5 |     9.1 |   0
       420 |    417.3 |    11.2 |    14.9 |    16.2 |     14.5ms |       7 |     9.7 |   0
       520 |    453.5 |    80.1 |   936.8 |  1328.2 |     65.7ms |      37 |     9.0 |   0</div>

<p>Hãy đọc chậm 5 dòng số trên — chỉ một bảng này giải thích vì sao thu thập chỉ số mới là nửa đầu của công việc:</p>
<ul>
  <li><strong>Từ 50 tới 300 RPS (vùng an toàn):</strong> Mọi đồng hồ đều đứng im đầy yên tâm. p99 phía client quanh 15,5–19,4 ms, <code>evloop_p99</code> nằm quanh 14,1–17,7 ms (do độ phân giải bộ đếm 10 ms cộng các lượt 8 ms), và số request xử lý đồng thời tối đa (<code>max_act</code>) chỉ là 1–5. Nếu web staging của bạn chỉ chạy 50 RPS, bảng Grafana sẽ xanh rì quanh năm và không hề báo trước vách đá phía trước.</li>
  <li><strong>420 RPS (sát đầu gối đường cong):</strong> Thông lượng hoàn thành vẫn bám sát (417,3 RPS), nhưng p50 đã bắt đầu nhích từ 8,6 → 11,2 ms và <code>max_act</code> tăng lên 7. Bạn đang đứng ngay sát <strong>đầu gối của đường cong (knee of the curve)</strong>.</li>
  <li><strong>520 RPS (vượt ngưỡng bão hoà):</strong> Ở 520 RPS hàng đợi dồn ứ, bậc chạy ngắn 2 giây phải kéo dài thêm để xả hết các request đang bay (<code>await Promise.all</code>), nên <code>done_rps</code> đo được trên toàn bậc là <strong>453,5 RPS</strong> (con số này bao gồm thời gian xả hàng đợi chứ không phải trần thông lượng bền vững đo được; để dễ hình dung, CPU trung bình mỗi request là <code>0,9 × 1,5 + 0,1 × 8 = 2,15 ms</code>, cho một <em>ước lượng lý thuyết</em> quanh <code>1000 / 2,15 ≈ 465 RPS</code> trừ đi chi phí HTTP/JSON — đó là ước lượng, không phải số đo). Lúc này p99 phía client bùng nổ <strong>85 lần</strong> (15,5 → <strong>1.328,2 ms</strong>) dù <code>err = 0</code> (chưa hề có lỗi 500)!</li>
  <li><strong>Sức mạnh khi ghép chỉ số client + server:</strong> Nhìn ba cột cuối ở mức 520 RPS. <code>evloop_p99</code> nhảy vọt 4,5 lần (14,5 → 65,7 ms) và <code>max_act</code> tăng vọt từ 7 → 37, trong khi <code>heap_mb</code> nằm phẳng quanh <strong>9,0 MB</strong>. Vì heap phẳng nên <strong>chưa có dấu hiệu rò rỉ bộ nhớ trong cửa sổ ngắn 2 giây này</strong> (muốn kết luận có rò rỉ hay không cần theo dõi heap sau các chu kỳ GC trong lần chạy dài ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-6-5-bo-nho">Chương 6</a>), còn gai event loop lag chỉ thẳng về bão hoà CPU trên luồng chính — sẵn sàng bật <code>node --cpu-prof</code> ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-6-2-cpu-prof">Bài 6.2</a>.</li>
</ul>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Tăng tải theo bậc</span><span class="lz-d">Bơm tải mô hình mở (50 → 150 → 300 → 420 → 520 RPS) cho tới khi p99 client bẻ gập.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Bắt điểm gãy đuôi</span><span class="lz-d">Tìm đúng mức tải p99 tách xa p50 (ở đây là 15,5 ms → 1.328 ms tại 520 RPS).</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Đối chiếu chỉ số server</span><span class="lz-d">Soi event loop lag, số request đang chạy, heap và chờ CSDL tại đúng giây đó.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Chọn đúng công cụ soi</span><span class="lz-d">Lag vọt + heap phẳng ⇒ CPU profiler (Ch 6). Lag phẳng + DB chậm ⇒ pg_stat_statements (Ch 8).</span></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — thấy bảng Observability xanh lúc ít khách rồi tin hệ thống chịu được ngày cao điểm.</strong> Một API chạy ở 20 RPS có thể giữ p99 = 15 ms, CPU 5% và 0 lỗi suốt nhiều tháng, rồi sập ngay phút đầu mở đăng ký môn học ở 500 RPS. Observability cho bạn biết hệ thống chạy thế nào dưới tải <em>hôm qua</em>; load test ép hệ thống lộ ra nó sẽ sống hay chết dưới tải <em>ngày mai</em> khi bạn vẫn còn thời gian sửa.</p></div>

<h3>3. Nếu đã học PostgreSQL (Ch9, Ch10, Ch14): từ một lần EXPLAIN lẻ sang tìm và sửa khi đang chịu tải (Demo 2)</h3>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/postgresql/learn?lessonSlug=postgresql-10-1-doc-explain">PostgreSQL 10.1 — Đọc một plan: EXPLAIN vs EXPLAIN ANALYZE</a>, <a href="/courses/postgresql/learn?lessonSlug=postgresql-9-1-chi-muc-la-gi">9.1 — Chỉ mục là gì</a>, <a href="/courses/postgresql/learn?lessonSlug=postgresql-14-2-pool-pgbouncer">14.2 — Pool trong app và PgBouncer</a> và <a href="/courses/postgresql/learn?lessonSlug=postgresql-14-4-giam-sat">14.4 — Giám sát PostgreSQL</a>: bạn đã biết chỉ mục B-tree triệt tiêu <code>Seq Scan</code> ra sao, cách đọc cây kế hoạch từ trong ra và vì sao cỡ pool nên giữ nhỏ. Ở đây ta không nhắc lại cơ chế index — ta đi thẳng vào chuyện xảy ra khi hàng chục phiên gọi đồng thời: xếp hạng truy vấn theo <strong>tổng thời gian thực thi dưới tải</strong> và chứng minh hiệu quả bằng TPS đo trước/sau.</p></div>

<p><strong>Nếu bạn học từ số 0:</strong> Lệnh <code>EXPLAIN (ANALYZE, BUFFERS)</code> chạy thật một câu SQL một lần rồi in ra kế hoạch thực thi — cho biết PostgreSQL phải đọc tuần tự cả bảng (<code>Seq Scan</code> — quét tuần tự) hay nhảy thẳng tới dòng cần tìm qua chỉ mục (<code>Index Scan</code> / <code>Bitmap Index Scan</code>) — kèm số trang 8 KB đã đọc (<code>Buffers</code>). Phần mở rộng <code>pg_stat_statements</code> ghi sổ số lần gọi và tổng thời gian chạy của mọi mẫu câu SQL, còn <code>pgbench</code> là công cụ tạo tải nhiều kết nối chính chủ của PostgreSQL.</p>
<p><em>Lưu ý bộ công cụ lab:</em> Demo 2 chạy trên cụm <strong>PostgreSQL 14 thật</strong> dựng tạm bằng <code>cong-cu/pg-tam.mjs</code>. Bạn sẽ tự dựng trọn tệp <code>cong-cu/pg-tam.mjs</code> ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-3-cai-lab">Bài 0.3 — Dựng lab</a>; ở bài 0.1 này hãy đọc trước kết quả đo thật bên dưới để thấy rõ khoảng cách giữa một lần <code>EXPLAIN</code> đơn lẻ và đo dưới tải, rồi quay lại chạy trên máy mình ngay sau bài 0.3.</p>
<p>Giả sử LabFlow có bảng <code>lab_bookings</code> gồm 80.000 lượt đặt phòng và hai truy vấn: một câu tra cứu lịch phòng thường xuyên theo <code>(room_code, slot_date)</code>, và một câu báo cáo quản trị <code>GROUP BY status</code> hiếm khi chạy (chỉ 2 lần trong cửa sổ đo):</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-0-1-neu-da-hoc/02-pg-explain-vs-duoi-tai.mjs (trích phần lõi)</span>
<span class="tok-comment">// Cần cong-cu/pg-tam.mjs dựng ở bài 0.3 (perf-0-3-cai-lab)</span>
import { batPgTam } from &#39;../../cong-cu/pg-tam.mjs&#39;;

const pg = await batPgTam(19712, {
  conf: [&#39;shared_preload_libraries=pg_stat_statements&#39;, &#39;pg_stat_statements.track=all&#39;],
});
<span class="tok-comment">// 1. Nạp 80.000 dòng vào lab_bookings (chưa có chỉ mục phụ)</span>
<span class="tok-comment">// 2. Chạy EXPLAIN (ANALYZE, BUFFERS) lẻ trên CSDL rảnh</span>
<span class="tok-comment">// 3. Đặt lại pg_stat_statements, chạy báo cáo hiếm 2 lần, bơm tải tra cứu bằng:</span>
<span class="tok-comment">//    pgbench -n -c 12 -j 4 -T 4 -f .tmp-labflow-query.sql postgres</span>
<span class="tok-comment">// 4. Thêm ĐÚNG MỘT chỉ mục tổ hợp:</span>
<span class="tok-comment">//    CREATE INDEX idx_bookings_room_date ON lab_bookings (room_code, slot_date);</span>
<span class="tok-comment">// 5. Đặt lại thống kê và chạy lại y hệt EXPLAIN + pgbench + pg_stat_statements</span></code></pre>

<p>Kết quả đo thật trên máy soạn (macOS arm64, Node v26.8.1, PostgreSQL 14.19 — <strong>chạy 4 giây mỗi pha, một lần, không có pha warm-up riêng</strong>; máy bạn sẽ cho con số tuyệt đối khác và các giới hạn về bộ đệm/thời lượng được ghi rõ ngay bên dưới):</p>

<div class="out">=== DEMO 2: POSTGRESQL SINGLE EXPLAIN VS CONCURRENT LOAD (BEFORE / AFTER INDEX) ===
Env: darwin arm64 | Node v26.8.1 | PostgreSQL 14 on 127.0.0.1:19712
Table: lab_bookings (80,000 rows)

--- PHASE 1: BEFORE INDEX ---
[Single EXPLAIN (ANALYZE, BUFFERS) on idle DB]
Seq Scan on lab_bookings  (cost=0.00..2431.00 rows=6 width=23) (actual time=0.382..7.051 rows=6 loops=1)
  Filter: ((room_code = &#39;LAB-042&#39;::text) AND (slot_date = &#39;2026-09-15&#39;::date))
  Rows Removed by Filter: 79994
  Buffers: shared hit=1231
Planning:
  Buffers: shared hit=73 read=5
Planning Time: 0.376 ms
Execution Time: 7.079 ms

[pgbench -c 12 -j 4 -T 4] tx=2800 | tps=699.307511 | latency_avg=17.160 ms
[pg_stat_statements ranked by total_exec_time]
 calls | total_ms | mean_ms | query
-------+----------+---------+---------------------------------------------------------------
2800 |  33456.9 |   11.95 | SELECT id, student_code, status FROM lab_bookings WHERE room_c
     2 |     23.0 |   11.50 | SELECT status, count(*), min(slot_date), max(slot_date) FROM l

--- PHASE 2: AFTER CREATE INDEX idx_bookings_room_date ON (room_code, slot_date) ---
[Single EXPLAIN (ANALYZE, BUFFERS) after index]
Bitmap Heap Scan on lab_bookings  (cost=4.35..27.19 rows=6 width=23) (actual time=0.016..0.032 rows=6 loops=1)
  Recheck Cond: ((room_code = &#39;LAB-042&#39;::text) AND (slot_date = &#39;2026-09-15&#39;::date))
  Heap Blocks: exact=6
  Buffers: shared hit=6 read=2
  -&gt;  Bitmap Index Scan on idx_bookings_room_date  (cost=0.00..4.35 rows=6 width=0) (actual time=0.011..0.011 rows=6 loops=1)
        Index Cond: ((room_code = &#39;LAB-042&#39;::text) AND (slot_date = &#39;2026-09-15&#39;::date))
        Buffers: shared read=2
Planning:
  Buffers: shared hit=111 read=1
Planning Time: 0.297 ms
Execution Time: 0.060 ms

[pgbench -c 12 -j 4 -T 4] tx=182763 | tps=45824.350895 | latency_avg=0.262 ms
[pg_stat_statements ranked by total_exec_time]
 calls | total_ms | mean_ms | query
-------+----------+---------+---------------------------------------------------------------
182763 |   2073.0 |    0.01 | SELECT id, student_code, status FROM lab_bookings WHERE room_c
     2 |     25.2 |   12.58 | SELECT status, count(*), min(slot_date), max(slot_date) FROM l</div>

<p><strong>Cách đọc nhanh output này (khi bạn chưa có <code>cong-cu/</code> để tự chạy, hãy nhìn đúng 4 dòng sau trước khi rút kết luận):</strong></p>
<ul>
  <li><code>Seq Scan on lab_bookings</code> (Giai đoạn 1) vs <code>Bitmap Index Scan on idx_bookings_room_date</code> (Giai đoạn 2): cho biết PostgreSQL quét cả bảng hay nhảy thẳng qua chỉ mục.</li>
  <li><code>Rows Removed by Filter: 79994</code>: trong 80.000 dòng đọc lên, PostgreSQL phải lọc bỏ 79.994 dòng chỉ để giữ lại 6 dòng.</li>
  <li><code>Buffers: shared hit=1231</code> (Giai đoạn 1) vs <code>Buffers: shared hit=6 read=2</code> (Giai đoạn 2): số trang 8 KB bị đụng tới — <code>hit</code> là tìm thấy ngay trong bộ đệm RAM <code>shared_buffers</code> của PostgreSQL, còn <code>read</code> là phải đọc thêm từ OS cache/đĩa.</li>
  <li><code>[pgbench ...] tps=...</code> và <code>[pg_stat_statements] total_ms</code>: so sánh thông lượng đồng thời và xếp hạng truy vấn theo <em>tổng</em> thời gian CSDL chứ không theo trung bình một lần chạy.</li>
</ul>

<p>Ba bài học thực chiến chỉ hiện nguyên hình khi bạn cho PostgreSQL chịu tải đồng thời:</p>
<ol>
  <li><strong>Một lần <code>EXPLAIN</code> lúc rảnh rất dễ ru ngủ:</strong> Quét cả 80.000 dòng chỉ mất <strong>7,079 ms</strong> — đủ nhanh để dev bấm thử trong Postman rồi gật đầu "ổn rồi!". Nhưng thực chất nó đã chạm <strong>1.231 trang buffer</strong> và vứt bỏ 79.994 dòng chỉ để lấy đúng 6 dòng!</li>
  <li><strong>Chạy đồng thời khuếch đại cái giá ẩn:</strong> Khi 12 client cùng chạy trong <code>pgbench</code>, độ trễ trung bình phình hơn gấp đôi từ 7,08 ms → <strong>17,160 ms</strong>, thông lượng kẹt cứng ở <strong>699,3 TPS</strong> (transactions per second — giao dịch/giây), và <code>pg_stat_statements</code> bóc trần thủ phạm: câu tra cứu phòng ngốn <strong>33.456,9 ms</strong> tổng thời gian CSDL — nặng gấp <strong>1.455 lần</strong> câu báo cáo quản trị (chỉ 23,0 ms tổng), dù thời gian trung bình mỗi lần gọi của hai câu gần ngang nhau (~11,5–11,9 ms)!</li>
  <li><strong>Đúng một chỉ mục đổi hẳn trần chịu tải:</strong> Thêm <code>idx_bookings_room_date (room_code, slot_date)</code> kéo số trang đọc từ 1.231 → 8 trang, hạ thời gian chạy lẻ từ 7,079 ms → <strong>0,060 ms</strong>, và đẩy thông lượng đồng thời từ <strong>699,3 → 45.824,4 TPS (tăng 65,5 lần trong lần chạy này)</strong> cùng độ trễ trung bình tụt xuống <strong>0,262 ms</strong>. Sang <a href="/courses/performance-load-testing/learn?lessonSlug=perf-8-4-pool">Chương 8</a>, ta còn quét cỡ connection pool dưới tải và bắt gọn lỗi N+1 trong Prisma/JPA.</li>
</ol>

<div class="callout warn"><p><strong>Lưu ý giới hạn phép đo của Demo 2 (khởi động nguội, <code>shared_buffers</code> và thời lượng ngắn):</strong> Demo này chạy <code>pgbench</code> chỉ trong <strong>4 giây, một lần, không có pha warm-up riêng</strong> — quá ngắn để rút kết luận năng lực production. Hãy để ý trạng thái bộ đệm khác nhau ở dòng <code>Buffers</code>: Giai đoạn 1 hiện <code>shared hit=1231</code> (0 lượt đọc đĩa) vì bảng vừa nạp xong đã nằm sẵn trong <code>shared_buffers</code>, còn Giai đoạn 2 hiện <code>shared hit=6 read=2</code> vì các trang chỉ mục vừa tạo xong chưa nằm ấm trong <code>shared_buffers</code>. Ngoài ra, con số tăng <strong>65,5 lần</strong> phụ thuộc rất mạnh vào việc bảng 80.000 dòng (~10 MB) này nhỏ và nằm trọn trong RAM — với bảng thật lớn hơn RAM phải đụng I/O đĩa, mức chênh lệch sẽ khác. Khi đo thật, luôn có pha khởi động (warm-up), chạy đủ lâu ở trạng thái ổn định và lặp lại nhiều lần để kiểm tra độ dao động (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-5-coordinated-omission">Bài 1.5</a>).</p></div>

<h3>4. Nếu đã học Redis (Ch6): vì sao 100% tỉ lệ trúng bộ đệm vẫn có thể làm hỏng p95 cả đường đi (Demo 3)</h3>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/redis/learn?lessonSlug=rd-6-5-do-bo-dem">Redis 6.5 — Đo bộ đệm: nó có giúp gì không đã?</a>, <a href="/courses/redis/learn?lessonSlug=rd-6-1-bon-khuon">6.1 — Bốn khuôn làm bộ đệm</a> và <a href="/courses/redis/learn?lessonSlug=rd-6-3-giam-dap">6.3 — Giẫm đạp bộ đệm</a>: bạn đã biết khuôn cache-aside, rắc nhiễu TTL và khoá đơn luồng để bảo vệ CSDL khi khoá nóng hết hạn. Ở đây ta bước lên một tầng cao hơn: đo xem Redis có thật sự hạ <strong>p95/p99 toàn đường đi HTTP</strong> hay không — và chứng minh một nút thắt ngoài CSDL có thể xoá sạch thành quả của 100% cache hit.</p></div>

<p><strong>Nếu bạn học từ số 0:</strong> Trong khuôn <strong>cache-aside (đệm bên cạnh)</strong>, API kiểm tra Redis (kho dữ liệu trong RAM) trước; nếu thấy dữ liệu (<strong>cache hit — trúng đệm</strong>) thì trả ngay mà không hỏi PostgreSQL; nếu không thấy (<strong>cache miss — trượt đệm</strong>) thì truy vấn PostgreSQL, lưu kết quả vào Redis kèm hạn sống TTL (Time To Live) rồi trả về. <strong>Hit ratio (tỉ lệ trúng)</strong> là phần trăm request được Redis trả thẳng.</p>
<p><em>Lưu ý bộ công cụ lab:</em> Demo 3 dựng cùng lúc <strong>PostgreSQL 14 thật</strong> (<code>:19714</code>), <strong>Redis 8.2.2 thật</strong> (<code>:19715</code>) qua <code>cong-cu/pg-tam.mjs</code> và <code>cong-cu/redis-tam.mjs</code> (sẽ dựng ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-3-cai-lab">Bài 0.3</a>), cùng API HTTP Node.js (<code>:19713</code>). Mỗi chế độ đều có một pha khởi động (warm-up) bỏ đi trước (tránh nhiễu JIT nguội của V8) rồi mới ghi nhận đúng <strong>1.000 request</strong> để p95/p99 thật sự là phân vị có ý nghĩa. Vì phòng lab không cài sẵn gói npm <code>pg</code>, Chế độ A mở tiến trình <code>psql</code> mới cho từng request — nên phần lớn độ trễ của Chế độ A là chi phí mở tiến trình hệ điều hành chứ không phải chi phí truy vấn SQL thuần. Hãy coi Chế độ A chỉ là mốc tham chiếu thô khi chưa dùng cache, và tập trung kết luận định lượng vào đối chiếu <strong>Chế độ B vs Chế độ C</strong> — cả hai đều trúng Redis 100%, gọi PostgreSQL đúng 0 lần và không mở <code>psql</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-0-1-neu-da-hoc/03-redis-ca-duong-di.mjs (trích phần lõi)</span>
<span class="tok-comment">// Cần cong-cu/pg-tam.mjs &amp; cong-cu/redis-tam.mjs từ Bài 0.3 + gói ioredis</span>
<span class="tok-comment">// benchClosed(label, mode, warmupReq, totalReq, concurrency) bỏ qua pha warm-up trước khi đo</span>
const rows = [
  await benchClosed(&#39;A. No cache (direct PG/psql)&#39;, &#39;nocache&#39;, 24, 1000, 8),
  await benchClosed(&#39;B. Redis HIT + clean API&#39;, &#39;cache_clean&#39;, 200, 1000, 8),
  await benchClosed(&#39;C. Redis HIT + Node CPU bug&#39;, &#39;cache_cpu_bug&#39;, 40, 1000, 8),
];
<span class="tok-comment">// Chế độ B trả thẳng chuỗi JSON đã đệm từ Redis.</span>
<span class="tok-comment">// Chế độ C trúng Redis 100% Y HỆT, rồi chạy bước giải mã JSON + sắp xếp chưa tối ưu trong Node.js.</span></code></pre>

<p>Kết quả đo thật trên máy soạn (macOS arm64, Node v26.8.1, PostgreSQL 14.19, Redis 8.2.2 — 1.000 request đo thật mỗi chế độ sau pha warm-up bỏ đi, một lần chạy; máy bạn sẽ cho con số khác):</p>

<div class="out">=== DEMO 3: REDIS CACHE IMPACT ACROSS THE FULL HTTP REQUEST PATH ===
Env: darwin arm64 | Node v26.8.1 | PG 14 (:19714) + Redis 8 (:19715) + HTTP (:19713)
Model: closed loop, concurrency=8, 1000 measured reqs/mode after discarded warm-up
Note: Mode A spawns psql per request (includes process-spawn cost); focus on B vs C

scenario                        |     rps |  p50_ms |  p95_ms |  p99_ms | hit%  | db_calls
--------------------------------+---------+---------+---------+---------+-------+---------
A. No cache (direct PG/psql)    |   186.7 |    41.0 |    57.7 |    70.9 |    0% |     1000
B. Redis HIT + clean API        | 15476.8 |     0.5 |     0.6 |     0.9 |  100% |        0
C. Redis HIT + Node CPU bug     |   662.2 |    12.0 |    13.0 |    14.4 |  100% |        0</div>

<p><strong>Cách đọc nhanh output này (trước khi tự chạy sau Bài 0.3):</strong> Trước hết nhìn hai cột cuối (<code>hit%</code> và <code>db_calls</code>) để xác nhận Dòng B và Dòng C đều trúng Redis 100% và gọi DB 0 lần; sau đó đặt <code>rps</code>, <code>p95_ms</code> và <code>p99_ms</code> của Dòng B ngay cạnh Dòng C:</p>
<ul>
  <li><strong>Vì sao KHÔNG lấy A → B làm tỉ lệ tăng tốc của cache:</strong> Dòng A cho <strong>186,7 RPS</strong> / <strong>p50 41,0 ms</strong>, nhưng vì Chế độ A mở tiến trình <code>psql</code> mới mỗi request nên phần lớn 41,0 ms đó là chi phí khởi tạo tiến trình chứ không phải chi phí câu SQL. Nếu tuyên bố "Redis tăng tốc 83 lần từ A → B" sẽ thổi phồng tác dụng thật của bộ đệm.</li>
  <li><strong>B → C (trúng Redis 100%, nhưng chậm hơn 23,4 lần!):</strong> Đặt Dòng B cạnh Dòng C — cùng bộ đệm nóng, cùng <code>hit% = 100%</code>, <code>db_calls = 0</code> và không hề mở <code>psql</code>. Nếu chỉ nhìn dashboard Redis, bạn sẽ vỗ tay "tối ưu xong rồi!". Nhưng thông lượng thực tế phía client sụp từ <strong>15.476,8 → 662,2 RPS (chậm 23,4 lần)</strong>, p95 vọt lên <strong>21,7 lần</strong> (0,6 → <strong>13,0 ms</strong>) và p99 tăng <strong>16 lần</strong> (0,9 → <strong>14,4 ms</strong>) vì nút thắt đã dịch chuyển sang bước xử lý CPU phía sau trong Node.js.</li>
</ul>

<p><em>Vì sao dùng mô hình đóng (<code>c = 8</code>) ở đây — và cảnh báo coordinated omission:</em> Demo 1 dùng mô hình mở để thấy hàng đợi phình không giới hạn khi vượt trần, còn Demo 3 chọn mô hình đóng với 8 luồng chờ tuần tự để dễ so tốc độ ba nhánh code chênh nhau hàng chục lần mà không phải dò trước mức RPS riêng cho từng nhánh. Tuy nhiên, hãy nhớ rằng mô hình đóng <strong>tự hãm tải</strong> khi server chậm đi (như Chế độ C), vì mỗi luồng đều chờ phản hồi trước xong mới gửi lượt kế tiếp — do đó p95/p99 đo được thấp hơn thực tế hàng đợi mà người dùng ngoài đời phải chịu (hiện tượng <strong>coordinated omission</strong>). Ta sẽ học kỹ sai lệch này ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-5-coordinated-omission">Bài 1.5</a> và cách chọn giữa mô hình mở và đóng ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-2-mo-dong">Chương 2 (Bài 2.2)</a>.</p>

<div class="note-ct"><p><strong>Bài học thật từ cuongthai.com:</strong> Ngay cả khi ứng dụng đã đặt đúng header <code>Cache-Control</code>, một tầng trung gian vẫn có thể âm thầm phá hỏng nó — trên cuongthai.com, nginx từng nuốt mất header <code>Cache-Control</code> của Next.js khiến Cloudflare không đệm được ở biên (xem <a href="/courses/deploy-vps/learn?lessonSlug=deploy-12-4-cdn-tep-tinh">Deploy VPS 12.4 — CDN và tệp tĩnh</a> và <a href="/courses/performance-load-testing/learn?lessonSlug=perf-9-3-cdn">Bài 9.3</a> của khoá này). Chỉ khi đo từ ngoài vào trong dọc cả đường đi bạn mới bắt được những lỗi xuyên tầng như vậy.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — ăn mừng vì tỉ lệ trúng Redis đạt 99% hoặc một câu <code>EXPLAIN</code> nhanh mà quên đo p95 toàn đường đi.</strong> Tệ hơn, bộ đệm nóng còn có thể <em>che khuất</em> một truy vấn CSDL chậm kinh khủng trong lúc test, để rồi API sập ngay khi Redis khởi động lại ở trạng thái nguội hoặc khoá hết hạn. Luôn đo cả hai trạng thái cache nóng và nguội ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-9-4-do-cache">Bài 9.4</a>, và luôn chấm điểm bằng p95/p99 phía người dùng.</p></div>

<h3>5. Nếu đã học System Design (Ch1): ước lượng trên giấy khoanh vùng — máy thật mới chốt con số (Demo 4)</h3>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/system-design/learn?lessonSlug=sysd-1-2-nut-that">System Design 1.2 — Tìm nút thắt: CPU, bộ nhớ, đĩa, mạng, kết nối</a> và <a href="/courses/system-design/learn?lessonSlug=sysd-1-1-uoc-luong">1.1 — Ước lượng nhanh bằng số đo thật</a>: bạn đã biết Định luật Little (<code>L = &lambda; &times; W</code>), đường cong bão hoà gậy khúc côn cầu và cách đổi DAU sang QPS giờ cao điểm. Ở đây ta đem một phép ước lượng trên giấy đụng trực diện vào server HTTP chạy trên máy thật để thấy rõ ranh giới giữa tính toán thiết kế và phép đo thực nghiệm.</p></div>

<p><strong>Nếu bạn học từ số 0:</strong> <strong>Ước lượng nhanh trên giấy (back-of-the-envelope estimation)</strong> là phép tính nhẩm quy mô trước khi viết code (ví dụ: "1 request mất 12 ms, vậy 20 người gọi đồng thời chắc đạt <code>20 / 0,012 ≈ 1.667 RPS</code>"). <strong>Định luật Little</strong> (<code>L = &lambda; &times; W</code>) nối ba đại lượng: số request đồng thời trung bình <code>L</code>, thông lượng <code>&lambda;</code> (req/giây) và thời gian lưu trung bình <code>W</code> (giây).</p>
<p>Demo 4 dưới đây <strong>không cần cài gói ngoài</strong> và chạy ngay trên Node 22+. Server HTTP ở tiến trình con (<code>127.0.0.1:19716</code>) mô phỏng endpoint kiểm tra thiết bị của LabFlow: <strong>8 ms chờ DB bất đồng bộ</strong> cộng <strong>2,5 ms CPU đồng bộ trong Node.js</strong> (kiểm tra dữ liệu + chuyển sang JSON). Script đo trước mốc 1 người dùng đơn lẻ (<code>c = 1</code>), rồi đặt hai mô hình ước lượng trên giấy cạnh kết quả chạy thật ở độ đồng thời 1, 4, 10, 20 và 40 (mô hình tải đóng — closed loop):</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-0-1-neu-da-hoc/04-giay-vs-may-that.mjs (trích phần lõi)</span>
<span class="tok-comment">// Không cần gói ngoài: node chay/perf-0-1-neu-da-hoc/04-giay-vs-may-that.mjs</span>
<span class="tok-comment">// Route /api/equipment: 8 ms chờ DB bất đồng bộ + 2,5 ms CPU đồng bộ Node.js + JSON.stringify</span>

const single = await measureClosed(1, 30);
const singleMs = single.p50;

for (const c of [1, 4, 10, 20, 40]) {
  const m = await measureClosed(c, Math.max(80, c * 15));
  const paperA = c / (singleMs / 1000);          <span class="tok-comment">// Ước lượng ngây thơ: nhân tuyến tính từ 1 người</span>
  const paperB = Math.min(paperA, 1000 / 2.5);   <span class="tok-comment">// Ước lượng có trần: 1 luồng Node tối đa 400 RPS</span>
  <span class="tok-comment">// In paper_A_rps, paper_B_rps đối chiếu với real_rps, real_p50, real_p95, real_p99</span>
}</code></pre>

<p>Kết quả đo thật trên máy soạn (macOS arm64, Node v26.8.1, một lần chạy — máy bạn sẽ cho số khác):</p>

<div class="out">=== DEMO 4: PAPER ESTIMATE VS REAL MACHINE UNDER CONCURRENCY ===
Env: darwin arm64 | Node v26.8.1 | 1 server process on 127.0.0.1:19716
Single-user baseline (c=1): p50=11.92 ms (8 ms async wait + ~2.5 ms CPU + HTTP/JSON)
Paper model A (naive):  RPS_naive  = concurrency / (single_p50 / 1000)
Paper model B (capped): RPS_capped = min(RPS_naive, 1000 / 2.5 ms CPU = 400 RPS)

conc | paper_A_rps | paper_B_rps | real_rps | real_p50 | real_p95 | real_p99
-----+-------------+-------------+----------+----------+----------+---------
   1 |        83.9 |        83.9 |     85.9 |   11.8ms |   12.0ms |   12.2ms
   4 |       335.6 |       335.6 |    249.0 |   16.1ms |   19.6ms |   20.6ms
  10 |       839.0 |       400.0 |    361.1 |   26.0ms |   34.1ms |   34.2ms
  20 |      1678.0 |       400.0 |    383.0 |   51.6ms |   52.0ms |   52.2ms
  40 |      3355.9 |       400.0 |    385.3 |  103.0ms |  104.2ms |  104.9ms</div>

<p>Hãy xem System Design và Load Testing bổ sung cho nhau nhịp nhàng thế nào qua 5 dòng số trên:</p>
<ul>
  <li><strong>Mô hình giấy ngây thơ A lệch tới 8,7 lần:</strong> Lấy độ đồng thời chia cho độ trễ 1 người cho ra <strong>3.355,9 RPS</strong> ở <code>c = 40</code>, nhưng máy thật đụng tường ở <strong>385,3 RPS</strong> — vì phần chờ bất đồng bộ chồng lên nhau được, còn 2,5 ms CPU đồng bộ buộc phải xếp hàng nối đuôi trên một luồng chính của Node.js.</li>
  <li><strong>Mô hình giấy tinh chỉnh B khoanh đúng bậc độ lớn:</strong> Khi đưa thêm trần CPU một luồng (<code>1000 / 2,5 = 400 RPS</code>), giấy đã giúp bạn thấy <em>ngay từ lúc thiết kế</em> rằng một tiến trình Node chỉ gánh hàng trăm RPS chứ không phải hàng nghìn.</li>
  <li><strong>Chỉ máy thật mới cho thấy khoảng hụt và đường cong độ trễ thật:</strong> Ngay từ <code>c = 4</code> (còn cách xa trần 400 RPS), tốc độ thật chỉ đạt <strong>249,0 thay vì 335,6 RPS</strong> vì các đoạn CPU đồng bộ va nhau trên vòng lặp sự kiện; ở <code>c = 40</code>, máy thật dừng ở <strong>385,3 RPS</strong> (khoảng hụt ~15 RPS so với trần 400 là chi phí phân tích HTTP, socket TCP, serialize JSON và lập lịch timer), còn p50 phình từ 11,8 → <strong>103,0 ms</strong> (lưu ý: trong mô hình tải đóng, <code>N = X &times; R</code> — ở đây <code>40 / 0,103 ≈ 388</code> so với <code>385,3 RPS</code> — là hằng đẳng thức nhất quán theo công thức, chỉ dùng để phát hiện số đo sai chứ <strong>không</strong> dùng để "kiểm chứng" hay chứng minh năng lực hệ thống).</li>
</ul>

<p><em>Vì sao dùng mô hình đóng (<code>c = 1..40</code>) ở đây — và cảnh báo coordinated omission:</em> Demo 4 chọn mô hình đóng vì Mô hình giấy A (<code>c / single_p50</code>) lấy trực tiếp độ đồng thời cố định <code>c</code> làm đầu vào, giúp đối chiếu từng dòng rất trực quan. Nhưng đánh đổi là tại mọi thời điểm chỉ có tối đa <code>c</code> request đang chạy, nên khi server đụng trần ~385 RPS, mô hình đóng tự hãm tốc độ gửi khiến p95/p99 bị chặn giả tạo quanh ~104–105 ms thay vì vọt dựng đứng như mô hình mở ở Demo 1 (coordinated omission — xem <a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-5-coordinated-omission">Bài 1.5</a> và <a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-2-mo-dong">Chương 2, Bài 2.2</a>).</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Ước lượng trên giấy</span><span class="lz-d">Dùng toán System Design khoanh vùng kiến trúc (400 RPS hay 40.000 RPS) trước khi viết code.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Đo tải trên máy thật</span><span class="lz-d">Bơm tải theo bậc vào đúng ứng dụng để tìm điểm gãy RPS và p95/p99 thực tế.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Giải thích độ lệch</span><span class="lz-d">Tìm xem khoảng hụt đến từ trần CPU, HTTP/JSON, khoá pool hay GC.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Hiệu chỉnh dung lượng</span><span class="lz-d">Đưa trần đo được ngược về bảng tính năng lực với khoảng trống 30–40% (Ch 12).</span></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — lấy phép chia tuyến tính trên giấy đi cam kết năng lực chạy production.</strong> Câu nói "1 request hết 12 ms nên 40 user đồng thời gánh được 3.300 RPS" bỏ qua toàn bộ khoá chia sẻ, giới hạn một luồng event loop, connection pool và chi phí tuần tự hoá mạng. Dùng System Design để chọn hướng thiết kế; dùng load test trên máy thật để chốt cam kết con số.</p></div>

<h3>6. "Nếu… thì sao?": bài học sự cố thật, góc kẻ xấu và giới hạn an toàn</h3>
<p><strong>Nếu… thì sao?</strong> Điều gì xảy ra nếu trong đồ án nhóm hoặc kỳ thực tập, bạn đã gắn Prometheus, tạo vài index PostgreSQL, thêm Redis cho trang chủ và có sẵn bảng ước lượng System Design, nên quyết định bỏ qua bước load test trước khi mở cửa cho người dùng?</p>
<ul>
  <li><strong>Hiệu ứng domino timeout xuyên tầng (tình huống thật của cuongthai.com):</strong> Trên một VPS 6 GB đứng sau Cloudflare, Cloudflare tự cắt các request quá khoảng <strong>100–125 giây</strong> (lỗi 524). Nếu một truy vấn chậm hoặc tác vụ AI xếp hàng sau một pool đã bão hoà, backend vẫn tiếp tục đốt CPU xử lý dù người dùng đã nhận màn hình lỗi 524 từ lâu.</li>
  <li><strong>Tải tự sinh từ chính hệ thống (sự cố thật — AWS us-east-1 ngày 07/12/2021):</strong> Theo báo cáo chính thức của AWS, một hoạt động tự động tăng dung lượng của một dịch vụ trên mạng chính đã kích hoạt hành vi bất thường của rất nhiều client trong mạng nội bộ, làm nghẽn các thiết bị mạng nối giữa hai mạng. Bài học ở góc độ tải: lưu lượng gây quá tải không chỉ đến từ người dùng bên ngoài mà còn có thể tự sinh từ chính các client và cơ chế tự động bên trong hệ thống.</li>
  <li><strong>Tranh chấp tài nguyên trên cùng một máy (tình huống thật của cuongthai.com):</strong> Build Next.js ngay trên VPS 6 GB của cuongthai.com từng bị OOM killer (bộ diệt tiến trình khi hết RAM) giết (<code>exit 137</code>) và làm bộ đệm build phình 7,6 GB trên đúng ổ đĩa chứa PostgreSQL — dẫn tới quyết định tách sang build ảnh Docker ở một máy build riêng rồi VPS chỉ kéo ảnh về tráo container.</li>
</ul>

<p><strong>Góc kẻ xấu — đánh đúng vào khe hở giữa bốn khoá học:</strong> Kẻ tấn công không cần mạng botnet khổng lồ để hạ một API chưa từng đo tải xuyên tầng. Hai chiêu tốn rất ít băng thông nhưng đánh thẳng vào hai điểm mù ta vừa đo:</p>
<ul>
  <li><strong>Phá bộ đệm kết hợp truy vấn thiếu chỉ mục (cache-busting amplification):</strong> Nếu khoá Redis ghép nguyên chuỗi query từ người dùng, kẻ xấu gửi tham số ngẫu nhiên (<code>?room=LAB-042&amp;date=2026-09-15&amp;nocache=98123</code>) để kéo tỉ lệ trúng Redis về 0%, dồn toàn bộ request xuyên thẳng vào <code>Seq Scan</code> — tương tự Demo 2 Giai đoạn 1, khi TPS ở mức ~700 thay vì ~45.800 (đây là so sánh minh hoạ từ Demo 2, không phải thí nghiệm cache-busting riêng).</li>
  <li><strong>Đánh vào đường CPU nặng đứng sau lớp "100% cache hit":</strong> Kẻ xấu dò ra endpoint giống Demo 3 Chế độ C — nơi vẫn chạy xử lý JSON/sắp xếp/mã hoá đồng bộ nặng ngay cả khi trúng Redis — để bóp nghẹt vòng lặp sự kiện Node.js và làm treo lây toàn bộ các route khác.</li>
</ul>
<p><strong>Cách phòng:</strong> Chuẩn hoá và lọc danh sách cho phép (allow-list) tham số trước khi tạo khoá cache, đánh chỉ mục tổ hợp cho mọi cột người dùng được phép lọc, đẩy việc CPU nặng ra khỏi luồng request (hoặc giới hạn tốc độ — rate limit), và luôn load test cả kịch bản cache nóng lẫn kịch bản trượt cache. Bạn có thể đọc thêm phòng thủ đầu vào ở <a href="/courses/web-security">Web Security</a> và sẽ học kỹ về phòng chống lưu lượng tấn công ở <a href="/courses/ddos-protection">DDoS Protection</a>.</p>

<div class="callout warn"><p><strong>Ranh giới an toàn và pháp lý:</strong> Toàn bộ demo trong khoá chỉ bắn vào <code>127.0.0.1</code> trên máy của bạn. Tuyệt đối không chạy test tải lên máy chủ không thuộc quyền sở hữu hoặc chưa có văn bản đồng ý — bộ quy tắc an toàn, báo trước khi chạy staging và ngoại lệ với API bên thứ ba sẽ học kỹ ngay ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-2-an-toan">Bài 0.2 — Load test an toàn và hợp lệ</a>.</p></div>

<h3>Ở công ty làm thế nào</h3>
<p>Ở đội ngũ kỹ thuật bài bản, Observability, PostgreSQL, Redis, System Design và Load Testing không nằm ở năm phòng ban tách rời — cả năm gặp nhau trong một <strong>Kế hoạch kiểm thử tải (Performance Test Plan)</strong> có tech lead duyệt trước mỗi đợt ra mắt lớn hoặc mùa cao điểm:</p>
<ol>
  <li><strong>Lấy ngưỡng từ System Design RFC và SLO:</strong> Đội lấy mức RPS cao điểm dự kiến và chốt sẵn tiêu chí đạt/không đạt trước khi bấm chạy (ví dụ: <code>p95 &lt; 250 ms</code>, tỉ lệ lỗi <code>&lt; 0,5%</code> ở 300 RPS).</li>
  <li><strong>Chạy tải trên staging trong khi mở song song bảng chỉ số:</strong> Máy phát tải như Grafana k6 đẩy độ trễ phía client lên đúng bảng Grafana đang hiển thị event loop lag của Node.js, tỉ lệ trúng Redis và <code>pg_stat_statements</code> của PostgreSQL (bạn sẽ nối mạch này ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-4-4-xuat-so-lieu">Chương 4</a>; k6 không chạy trực tiếp trong bài này vì máy soạn dùng Node/<code>pgbench</code>, còn hành vi tương đương đã đo thật ở 4 demo phía trên).</li>
  <li><strong>Một giả thuyết, một sửa đổi, một bảng trước–sau:</strong> Thay vì gộp sửa index, đổi TTL Redis và tăng cỡ pool vào chung một PR, kỹ sư tách từng thay đổi, đính bảng số trước–sau vào mô tả PR, rồi đưa một bài kiểm tra khói (smoke perf test) nhẹ vào CI để chặn các PR về sau làm chậm hệ thống âm thầm.</li>
</ol>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ul>
  <li><strong>Intern / Fresher:</strong> <em>"Team đã gắn Prometheus, đánh index PostgreSQL và thêm Redis rồi — tại sao vẫn phải chạy load test trước khi release?"</em><br>
    <strong>Trả lời mẫu:</strong> Bảng theo dõi lúc ít khách chỉ xác nhận app ổn khi nhàn rỗi; index kiểm tra đơn lẻ vẫn có thể bỏ sót câu truy vấn gọi dày hoặc cạn pool khi chạy đồng thời; còn Redis chỉ tăng tốc chặng CSDL chứ không che được nút thắt CPU hay proxy. Load test kiểm chứng toàn bộ đường đi dưới tải cao điểm và lộ đúng điểm gãy trước khi người dùng gặp sự cố.<br>
    <strong>Câu hỏi đào sâu "vì sao":</strong> <em>"Tại sao đo thử 1 request trên DevTools chưa đủ?"</em> → Một request lẻ không tạo ra hàng đợi, tranh chấp vòng lặp sự kiện hay cạn pool kết nối.<br>
    <strong>Lỗi hay gặp:</strong> Trả lời chung chung "để xem server có sập không" mà không nhắc tới SLO, phân vị p95/p99 và việc khoanh vùng tầng nào bão hoà trước.</li>
  <li><strong>Junior (1–2 năm):</strong> <em>"Trong <code>pg_stat_statements</code>, câu A trung bình 5 ms nhưng chạy 50.000 lần/phút, câu B trung bình 800 ms nhưng chạy 2 lần/giờ. Em tối ưu câu nào trước và chứng minh kết quả ra sao?"</em><br>
    <strong>Trả lời mẫu:</strong> Xếp ưu tiên theo tổng thời gian (<code>total_exec_time</code>): câu A ngốn <code>50.000 × 5 ms = 250.000 ms/phút</code> thời gian CSDL, còn câu B chỉ ngốn ~1.600 ms/giờ (~27 ms/phút). Em soi <code>EXPLAIN (ANALYZE, BUFFERS)</code> của câu A, sửa đúng một điểm (như index tổ hợp hoặc bỏ N+1), reset <code>pg_stat_statements</code> rồi chạy lại cùng kịch bản tải để so TPS và p95/p99 API trước–sau.<br>
    <strong>Câu hỏi đào sâu "vì sao":</strong> <em>"Khi nào câu B vẫn đáng lo ngay?"</em> → Khi câu B giữ khoá bảng/dòng lâu hoặc mở giao dịch dài chặn <code>VACUUM</code> và các lệnh ghi của người dùng.<br>
    <strong>Lỗi hay gặp:</strong> Lao vào sửa câu B ngay chỉ vì con số 800 ms trông nổi bật trên log truy vấn chậm.</li>
  <li><strong>Mid (2–3 năm):</strong> <em>"Dashboard báo tỉ lệ trúng Redis 99% và CPU PostgreSQL dưới 10%, nhưng p99 API vẫn 600 ms. Bạn khoanh vùng theo thứ tự nào?"</em><br>
    <strong>Trả lời mẫu:</strong> Redis và PostgreSQL đều rảnh nên nút thắt nằm ngoài tầng dữ liệu. Em đối chiếu độ trễ client vs server, xem event loop lag và GC của Node.js (hoặc thread pool/GC của JVM), chạy CPU profiler dưới tải để tìm đoạn serialize JSON/sắp xếp/mã hoá nặng, đồng thời kiểm tra keep-alive của nginx và giới hạn CPU container (CPU throttling).<br>
    <strong>Câu hỏi đào sâu "vì sao":</strong> <em>"1% lượt trượt Redis có đủ gây p99 = 600 ms không?"</em> → Có! Đúng 1 trong 100 request chính là p99, nên em luôn tách riêng biểu đồ độ trễ cho nhánh cache-hit và cache-miss.<br>
    <strong>Lỗi hay gặp:</strong> Đề xuất tăng RAM Redis hoặc thêm read replica PostgreSQL trong khi cả hai tầng đó không hề bão hoà.</li>
  <li><strong>Senior (3+ năm):</strong> <em>"Bản thiết kế System Design RFC ước lượng một instance Node.js gánh được 1.200 RPS, nhưng load test trên staging đụng tường ở 380 RPS. Những nguyên nhân nào gây lệch 3 lần như vậy và bạn cập nhật kế hoạch dung lượng thế nào?"</em><br>
    <strong>Trả lời mẫu:</strong> Ước lượng giấy hay chia độ đồng thời cho thời gian 1 request lẻ mà đánh giá thấp phần CPU đồng bộ trên một luồng (JSON, validate, HTTP/TLS), áp lực GC, xếp hàng ở connection pool hoặc bị cgroups bóp CPU (<code>nr_throttled</code>). Em chạy profile trên staging để tách lỗi code sửa được với trần phần cứng thật, sửa rồi đo lại, và dựng lại bảng dung lượng từ mức RPS <em>đo được</em> đạt SLO kèm 30–40% khoảng trống an toàn (vận hành cao điểm quanh 60–70%).<br>
    <strong>Câu hỏi đào sâu "vì sao":</strong> <em>"Sao phải chừa 30–40% khoảng trống thay vì chạy sát 95%?"</em> → Sát 90–95%, độ trễ hàng đợi tăng phi tuyến theo hình gậy khúc côn cầu — chỉ một cụm lưu lượng nhỏ cũng đẩy p99 vượt SLO.<br>
    <strong>Lỗi hay gặp:</strong> Vội nhân ba số máy chủ trước khi đo xem trần 380 RPS là do phần cứng hay do một lỗi code chặn luồng.</li>
</ul>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
  <li><strong>Tự chạy Demo 1 trên máy bạn (Node 22+, không cần cài gói):</strong> <code>node chay/perf-0-1-neu-da-hoc/01-obs-duoi-tai.mjs</code>. Ghi lại mức <code>target_rps</code> mà <code>p99_ms</code> nhảy vọt và kiểm tra xem <code>evloop_p99</code> có tăng mạnh trong khi <code>heap_mb</code> vẫn phẳng trong cửa sổ 2 giây này hay không.</li>
  <li><strong>Sửa mã và chạy lại Demo 1:</strong> Trên một bản sao của <code>chay/perf-0-1-neu-da-hoc/01-obs-duoi-tai.mjs</code>, đổi dòng xử lý nặng trong <code>/api/labflow/schedule</code> từ <code>cpuWorkMs(heavy ? 8 : 1.5)</code> thành <code>cpuWorkMs(1.5)</code> (bỏ nhánh 10% CPU nặng), chạy lại và ghi nhận <code>done_rps</code> cùng <code>p99_ms</code> ở mức <code>520 RPS</code> cải thiện bao nhiêu.</li>
  <li><strong>Tự chạy Demo 4 trên máy bạn:</strong> <code>node chay/perf-0-1-neu-da-hoc/04-giay-vs-may-that.mjs</code>. Tính tỉ số lệch <code>paper_A_rps / real_rps</code> ở dòng <code>conc = 40</code>, rồi kiểm tra tính nhất quán của số đo bằng hằng đẳng thức mô hình đóng <code>N = X &times; R</code> (đối chiếu <code>40 / (real_p50 / 1000)</code> với <code>real_rps</code> — nhớ rằng phép kiểm này chỉ dùng để phát hiện số đo sai chứ không chứng minh năng lực hệ thống). Sau đó đổi <code>burnCpuMs(2.5)</code> thành <code>burnCpuMs(1.0)</code>, dự đoán trước trần <code>paper_B_rps</code> mới (<code>1000 / 1,0 = 1000 RPS</code>), rồi chạy lại đo khoảng cách thực tế.</li>
  <li><strong>Đọc output của Demo 2 và Demo 3 ngay trong bài (chưa cần dựng <code>cong-cu/</code>):</strong> Từ output Demo 2 phía trên, chép ra giá trị <code>Rows Removed by Filter</code>, <code>Buffers</code> (<code>hit</code> vs <code>read</code>) và <code>total_ms</code> trước–sau khi thêm chỉ mục. Từ output Demo 3 phía trên, xác nhận Chế độ B và C cùng có <code>hit% = 100%</code> và <code>db_calls = 0</code>, rồi viết 1 câu giải thích vì sao Chế độ C vẫn chậm hơn 23 lần. <em>(Tuỳ chọn sau khi học xong Bài 0.3: khi đã dựng <code>cong-cu/pg-tam.mjs</code> và <code>cong-cu/redis-tam.mjs</code>, chạy lại <code>02-pg-explain-vs-duoi-tai.mjs</code> và <code>03-redis-ca-duong-di.mjs</code> trên máy bạn.)</em></li>
</ol>
<p><strong>Đạt khi:</strong> Bạn có bảng so sánh trước–sau chạy trên chính máy mình cho <code>01-obs-duoi-tai.mjs</code> và <code>04-giay-vs-may-that.mjs</code>, kèm ghi chú 4 dòng tóm tắt các dòng số đọc được từ output Demo 2 &amp; Demo 3 và lý do <code>paper_A_rps</code> lệch xa <code>real_rps</code> ở <code>conc = 40</code>.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Knee of the curve (Đầu gối đường cong)</span><span class="v">Ngưỡng tải mà hàng đợi bắt đầu bùng lên khiến p95/p99 dựng đứng trong khi thông lượng đi ngang.</span></div>
<div class="kv"><span class="k">Event loop lag (Độ trễ vòng lặp sự kiện)</span><span class="v">Thời gian trễ thêm trước khi Node.js chạy callback đã hẹn vì mã đồng bộ chiếm luồng chính.</span></div>
<div class="kv"><span class="k">Open workload model (Mô hình tải mở)</span><span class="v">Request gửi theo nhịp cố định bất kể server chậm hay nhanh, bộc lộ đúng hàng đợi thật ngoài đời.</span></div>
<div class="kv"><span class="k">Closed workload model (Mô hình tải đóng)</span><span class="v">Số người dùng ảo cố định, mỗi người chờ phản hồi xong mới gửi lượt kế tiếp — tự hãm tải khi server chậm.</span></div>
<div class="kv"><span class="k">Coordinated omission (Bỏ sót đồng bộ)</span><span class="v">Sai lệch phép đo khi máy phát tải chậm lại hoặc gửi trễ theo server đang nghẽn, làm che giấu độ trễ hàng đợi thật ở p95/p99.</span></div>
<div class="kv"><span class="k">pg_stat_statements (Thống kê câu lệnh PostgreSQL)</span><span class="v">Phần mở rộng ghi số lượt gọi và tổng thời gian chạy của từng mẫu truy vấn SQL.</span></div>
<div class="kv"><span class="k">End-to-end latency (Độ trễ toàn đường đi)</span><span class="v">Tổng thời gian từ lúc client gửi request tới khi nhận đủ phản hồi xuyên qua CDN, proxy, app, cache và DB.</span></div>
<div class="kv"><span class="k">Cache-busting (Phá bộ đệm)</span><span class="v">Thay đổi tham số URL/query khiến request trượt bộ đệm và đánh thẳng xuống cơ sở dữ liệu.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Observability, PostgreSQL, Redis và System Design dạy từng công cụ và mô hình giấy riêng lẻ; khoá này chạy cả bốn cùng lúc dưới tải thật có kiểm soát.</li>
  <li>Bảng chỉ số xanh lúc vắng khách không chứng minh năng lực cao điểm — phải tăng tải theo bậc và đối chiếu p99 client với chỉ số server (<code>evloop_p99</code>, số kết nối đang chạy, heap).</li>
  <li>Một câu <code>EXPLAIN</code> 7 ms trông vô hại có thể nuốt sạch CPU CSDL khi chạy đồng thời; luôn xếp ưu tiên theo <code>total_exec_time</code> trong <code>pg_stat_statements</code> và chứng minh bằng TPS trước–sau.</li>
  <li>Tỉ lệ trúng Redis 100% chỉ bảo đảm 0 truy vấn DB chứ không bảo đảm API nhanh — luôn chấm điểm bộ đệm bằng p95/p99 toàn đường đi phía người dùng.</li>
  <li>Ước lượng trên giấy khoanh vùng bậc độ lớn trước khi code, còn đo tải trên máy thật mới chốt được trần CPU, chi phí tuần tự hoá và đường cong độ trễ thật.</li>
  <li>Bước tiếp theo: nắm luật đo tải an toàn và hợp lệ ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-2-an-toan">Bài 0.2</a>, rồi dựng trọn bộ phòng lab cục bộ ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-3-cai-lab">Bài 0.3</a>.</li>
</ul>

<a class="link-card" href="https://sre.google/sre-book/monitoring-distributed-systems/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book — Monitoring Distributed Systems</span><span class="lc-sub">Chương gốc định nghĩa Bốn tín hiệu vàng (độ trễ, lưu lượng, lỗi, bão hoà) làm nền cho bảng theo dõi khi chạy test tải.</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/pgstatstatements.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu PostgreSQL — pg_stat_statements</span><span class="lc-sub">Hướng dẫn chính thức bật, đặt lại và truy vấn thống kê tổng thời gian thực thi SQL dùng trong Demo 2.</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/pgbench.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu PostgreSQL — pgbench</span><span class="lc-sub">Tài liệu gốc về tạo tải SQL nhiều kết nối với kịch bản tuỳ chỉnh, số client và số luồng.</span></span>
</a>
<a class="link-card" href="https://redis.io/docs/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Redis</span><span class="lc-sub">Tham khảo lệnh Redis, quản lý bộ nhớ và chẩn đoán độ trễ khi đo tác động bộ đệm trên cả đường đi.</span></span>
</a>
<a class="link-card" href="https://grafana.com/docs/k6/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu Grafana k6</span><span class="lc-sub">Hướng dẫn chính thức về scenario, executor mô hình mở/đóng và threshold sẽ dùng từ Chương 3 trở đi.</span></span>
</a>
<a class="link-card" href="https://aws.amazon.com/message/12721/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Báo cáo sự cố AWS — us-east-1 (07/12/2021)</span><span class="lc-sub">Báo cáo chính thức ghi nhận hoạt động tự động tăng dung lượng đã kích hoạt hành vi bất thường của nhiều client nội bộ và gây nghẽn thiết bị mạng giữa hai mạng.</span></span>
</a>
</div>
`,
    },
    {
      title: "0.2 — Safe and legitimate load testing: your systems, staging, advance notice|||0.2 — Load test an toàn và hợp lệ: hệ thống của mình, staging, báo trước",
      slug: "perf-0-2-an-toan",
      type: "LESSON",
      isFreePreview: true,
      description: "Ranh giới pháp lý giữa load test và DoS, ưu tiên staging, nút dừng khẩn cấp, điều khoản Cloudflare/VPS và cách cô lập API bên thứ ba bằng hộp cát.",
      content: `
<div class="ml-en">
<span class="eyebrow">Section 0 · Lesson 0.2 · Safety, legality and isolation</span>
<h2>A load test and a DoS attack send the exact same packets — permission, staging, a kill switch and sandboxing are what separate engineering from an incident</h2>
<p class="lead">Before you install k6 or build your local lab in the next lesson, you need the rules of engagement. One wrong URL in a script can turn a harmless student benchmark into an unauthorized attack on someone else&#39;s server, trigger a Cloudflare or VPS account suspension, or burn real money and domain reputation on payment, LLM and email APIs. In this lesson you will learn the exact legal and operational checklist used in industry, and run three local Node.js demos that turn safety rules into executable code.</p>

<h3>1. The legal and technical line: why "just testing someone else&#39;s site" looks identical to a DoS attack</h3>
<p>Think of a <strong>fire drill</strong> in an apartment building. You are allowed to pull the alarm and time the evacuation only inside <em>your own</em> building — or after the building manager signs off in writing, notifies every resident and security guard in advance, keeps a switch ready to silence the bell, and makes sure nobody actually lights a fire or dials emergency ambulances. Walking into a neighboring apartment complex unannounced and pulling their alarm to "measure how fast their security responds" is not a drill; it is a disruption that gets the police called.</p>
<p>On the network wire, a load generator (<code>k6</code>, <code>ab</code>, <code>JMeter</code>, or a 30-line Node.js script) produces the exact same HTTP/TCP traffic pattern as a <strong>DoS (Denial of Service)</strong> flood: hundreds or thousands of requests per second hitting one endpoint from a narrow set of IPs. The receiving server cannot read your good intentions inside a TCP packet. The difference between legitimate load testing and an attack is never the tool — it is the four operational controls wrapped around it:</p>

<table>
<thead>
<tr><th>Dimension</th><th>Legitimate load test</th><th>Unauthorized test / DoS attack</th></tr>
</thead>
<tbody>
<tr>
  <td><strong>Ownership &amp; consent</strong></td>
  <td>Target belongs solely to you (<code>127.0.0.1</code>, your own VPS/staging) OR you hold explicit written authorization from the system owner.</td>
  <td>Pointed at a university portal, a competitor&#39;s site, a public demo, or a client&#39;s server without written sign-off.</td>
</tr>
<tr>
  <td><strong>Declared scope</strong></td>
  <td>Exact hostname, allowed endpoints, start/end time window, source IP, and ceiling RPS/VUs written down before starting.</td>
  <td>"Let&#39;s see how much it can take" with no ceiling, no time window, and no named owner on standby.</td>
</tr>
<tr>
  <td><strong>Visibility &amp; coordination</strong></td>
  <td>On-call engineers and monitoring teams know the test is running, and requests carry an agreed identifier (such as a ticket header) when appropriate.</td>
  <td>Triggers PagerDuty pages, wakes up on-call engineers, or activates automated WAF/DDoS bans.</td>
</tr>
<tr>
  <td><strong>Stop mechanism</strong></td>
  <td>Pre-agreed abort thresholds (error rate, latency) and an instant kill switch that stops load within seconds.</td>
  <td>Runs blindly until the target crashes, rate-limits the source IP, or the operator notices too late.</td>
</tr>
</tbody>
</table>

<p><strong>What happens in real life if you cross that line?</strong> Even a "curious" benchmark from a student laptop against a school portal or a third-party SaaS site can trigger automated IP bans, ISP or university disciplinary warnings, cloud account termination under Acceptable Use Policies, and potential legal liability for service disruption. In Vietnam (as under computer-misuse laws worldwide), unauthorized access to or disruption of another organization&#39;s network or information system can lead to administrative penalties or criminal liability under the Law on Cybersecurity and the Penal Code (exact article numbers and thresholds are omitted here without checking the current statutory text — always verify against official legal publications). As a student, also read your university&#39;s internal campus network and IT regulations before running any load tool on campus Wi-Fi, because school disciplinary rules apply even when no criminal charge is filed. We will explore how real DoS/DDoS attacks work and how defenders detect and block them in <a href="/courses/ddos-protection">DDoS Protection &amp; Traffic Defense</a> (especially the legal boundary in <a href="/courses/ddos-protection/learn?lessonSlug=ddos-0-1-phap-ly">Lesson 0.1</a>).</p>

<p><strong>Minimum five fields in a written Load Test Authorization (even for a student capstone or internship ticket):</strong> These five fields map directly onto the four controls in the table above so there is no mismatch between "four controls" and "five fields" — <em>Ownership &amp; consent</em> ↔ <strong>(1) Owner &amp; target</strong>; <em>Declared scope</em> splits into two concrete bounds ↔ <strong>(2) Time window</strong> and <strong>(3) Load ceiling</strong>; <em>Visibility &amp; coordination</em> ↔ <strong>(4) Source &amp; contact</strong>; and <em>Stop mechanism</em> ↔ <strong>(5) Abort criteria</strong>:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1. Owner &amp; target</span><span class="lz-t">Exact host &amp; routes</span><span class="lz-d">Name the exact staging URL and endpoints (e.g., <code>staging-api.labflow.internal</code>), never a vague "the app".</span></div>
<div class="lz-step"><span class="lz-k">2. Time window</span><span class="lz-t">Start &amp; end timestamp</span><span class="lz-d">Fixed UTC/local window (e.g., 02:00–02:30) so on-call knows when traffic should stop.</span></div>
<div class="lz-step"><span class="lz-k">3. Load ceiling</span><span class="lz-t">Max RPS &amp; duration</span><span class="lz-d">Hard upper bound on arrival rate, VUs and test length — never an unbounded loop.</span></div>
<div class="lz-step"><span class="lz-k">4. Source &amp; contact</span><span class="lz-t">Who is running it</span><span class="lz-d">Source IP/runner identity plus a live Slack/phone contact who can kill the job immediately.</span></div>
<div class="lz-step"><span class="lz-k">5. Abort criteria</span><span class="lz-t">Written stop thresholds</span><span class="lz-d">Exact error-rate or p95 ceiling that triggers an immediate stop without asking for permission.</span></div>
</div>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/deploy-vps/learn?lessonSlug=deploy-7-3-tu-choi">Deploy to VPS 7.3 — Refusing to run</a>: well-engineered operational scripts fail closed and refuse to execute when preconditions are missing or mismatched. Here we apply that exact "refuse to run" discipline to your load generator: build an executable <strong>preflight safety guard</strong> right into the runner so a typo in <code>TARGET_URL</code> or a misconfigured <code>.env</code> is blocked before a single network packet leaves your machine.</p></div>

<h4>Demo 1 (real run): Preflight target allow-list &amp; environment handshake guard</h4>
<p>Demo 1 below uses <strong>zero external packages</strong> and runs directly on Node 22+ against a local server on <code>127.0.0.1:19721</code>. Before firing a single benchmark request, <code>preflightCheck()</code> enforces three hard gates: (1) hostname allow-list checked <em>before</em> opening any socket, (2) valid approval ticket ID plus RPS/duration ceiling, and (3) a live <code>/healthz</code> handshake verifying the target returns HTTP <code>200</code> with <code>x-env</code> set to <code>staging</code> or <code>local</code> — explicitly refusing <code>production</code> and failing closed with <code>UNKNOWN_ENV</code> for any missing or unrecognized value unless <code>allowProd</code> is explicitly enabled:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-0-2-an-toan/01-cong-chan-muc-tieu.mjs (core excerpt — full script in chay/perf-0-2-an-toan/)</span>
<span class="tok-comment">// Runs with zero external packages on Node 22+: node chay/perf-0-2-an-toan/01-cong-chan-muc-tieu.mjs</span>
const ALLOW_HOSTS = new Set([&#39;127.0.0.1&#39;, &#39;localhost&#39;]);
const MAX_ALLOWED_RPS = 150;
const MAX_ALLOWED_DURATION_SEC = 10;

async function preflightCheck({ targetUrl, plannedRps, durationSec, ticketId, allowProd = false }) {
  const parsed = new URL(targetUrl);

  <span class="tok-comment">// Gate 1: Block any host outside the explicit allow-list BEFORE opening a socket</span>
  if (!ALLOW_HOSTS.has(parsed.hostname)) {
    return { allowed: false, reason: &#39;BLOCKED_HOST: &#39; + parsed.hostname + &#39; not in allow-list&#39; };
  }

  <span class="tok-comment">// Gate 2: Require an approval ticket ID and enforce hard RPS / duration caps</span>
  if (!ticketId || !/^PERF-&#92;d+$/.test(ticketId)) {
    return { allowed: false, reason: &#39;MISSING_TICKET&#39; };
  }
  if (plannedRps &gt; MAX_ALLOWED_RPS || durationSec &gt; MAX_ALLOWED_DURATION_SEC) {
    return { allowed: false, reason: &#39;EXCEEDS_CAP&#39; };
  }

  <span class="tok-comment">// Gate 3: Verify target /healthz reports staging or local (refuse production and unknown envs by default)</span>
  const res = await httpGet(parsed.origin + &#39;/healthz&#39;, { &#39;x-load-test-ticket&#39;: ticketId });
  const envHeader = String(res.headers[&#39;x-env&#39;] || &#39;unknown&#39;).toLowerCase();
  if (res.status !== 200) {
    return { allowed: false, reason: &#39;UNHEALTHY_TARGET: /healthz returned &#39; + res.status };
  }
  if (envHeader === &#39;production&#39; &amp;&amp; !allowProd) {
    return { allowed: false, reason: &#39;BLOCKED_ENV: target reports x-env=production&#39; };
  }
  if (envHeader !== &#39;staging&#39; &amp;&amp; envHeader !== &#39;local&#39; &amp;&amp; !allowProd) {
    return { allowed: false, reason: &#39;UNKNOWN_ENV: x-env=&#39; + envHeader };
  }
  return { allowed: true, reason: &#39;PASSED&#39; };
}</code></pre>

<p>Real output measured on the authoring machine (macOS arm64, Node v26.8.1, one run — timings on your machine will differ):</p>

<div class="out">=== DEMO 1: PREFLIGHT SAFETY GUARD BEFORE LOAD TESTING ===
Env: darwin arm64 | Node v26.8.1 | Local target 127.0.0.1:19721
Policy: allow-list=[127.0.0.1, localhost], cap=150 RPS / 10s, require x-env in [staging, local]

[Case A - Public domain typo]   allowed=false | BLOCKED_HOST: &#39;cuongthai.com&#39; khong nam trong allow-list (127.0.0.1, localhost) — KHONG mo ket noi mang
[Case B - Prod env mismatch]    allowed=false | BLOCKED_ENV: muc tieu khai bao x-env=production nhung allowProd=false — DUNG ngay truoc khi phat tai
[Case C - Over RPS ceiling]     allowed=false | EXCEEDS_CAP: ke hoach 500 RPS / 5s vuot tran an toan (150 RPS / 10s)
[Case D - Approved staging run] allowed=true | PASSED (host=127.0.0.1, x-env=staging, ticket=PERF-104)

--- Authorized smoke run on 127.0.0.1:19721 (closed model, c=8, n=200) ---
reqs=200 | rps=675.3 | p50=6.9ms | p95=39.1ms | p99=51.8ms | err=0</div>

<p>Notice how three classic human mistakes — pasting a production domain (Case A), pointing a staging URL at a misconfigured production container (Case B), and typing <code>500</code> instead of <code>50</code> RPS (Case C) — are all caught automatically with zero harmful traffic sent. Only Case D reaches the actual smoke test (200 requests, <code>p99 = 51.8 ms</code>, <code>0</code> errors). Note that this tiny liveness check uses a simple <strong>closed model</strong> (<code>c = 8</code> workers each wait for a reply before sending the next request); we explain open vs closed workload models in Demo 2 below and study why closed loops can hide slowdowns (<strong>coordinated omission</strong>) in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-5-coordinated-omission">Lesson 1.5</a> and <a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-2-mo-dong">Lesson 2.2</a>.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — "I only sent 50 RPS for 10 seconds to a public site to see how fast it is, that&#39;s not a DoS."</strong> Five hundred uncached requests to a heavy search or login endpoint on a small VPS can saturate its PostgreSQL pool and take down real users — and legally, lack of consent matters far more than whether your laptop crashed their site. Always keep your test targets strictly inside your own allow-list or written scope.</p></div>

<h3>2. Choose the right playground: local → staging → off-peak production (and why a kill switch is non-negotiable)</h3>
<p>Automakers do not test whether brake pads melt at 180 km/h on a packed city highway during rush hour; they use a closed proving ground first. Software teams follow the exact same <strong>environment ladder</strong>, moving up only when a lower tier cannot answer the question:</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Tier 1: Local lab (127.0.0.1)</span><span class="lz-v"><strong>Default for learning &amp; profiling (Ch 0–Ch 11).</strong> Zero blast radius, instant reset, free, works offline. Limitation: shares laptop CPU/RAM with the load generator (we isolate this carefully in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-3-cai-lab">Lesson 0.3</a>).</span></div>
<div class="lz-layer"><span class="lz-k">Tier 2: Dedicated staging</span><span class="lz-v"><strong>Default for company pre-release load tests.</strong> Same app version, same nginx/Docker/PostgreSQL config, synthetic test accounts, isolated DB &amp; sandboxed third-party APIs. Never disturbs live customers. (We compare staging parity limits in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-5-moi-truong">Lesson 2.5</a>.)</span></div>
<div class="lz-layer"><span class="lz-k">Tier 3: Off-peak production</span><span class="lz-v"><strong>Last resort, strictly controlled.</strong> Only used when staging cannot replicate real scale/CDN routing. Mandatory controls: off-peak hours (e.g., 02:00–04:00 local), advance notice to engineering/on-call/support, synthetic test tenants, gradual step ramp, and an automated + manual <strong>kill switch</strong>.</span></div>
</div>

<p><strong>Real public incident — why safety checks and out-of-band kill switches matter (Meta/Facebook, 04/10/2021):</strong> According to Meta&#39;s official engineering postmortem (<a href="https://engineering.fb.com/2021/10/05/networking-traffic/outage-details/" target="_blank" rel="noopener">engineering.fb.com</a>), during routine maintenance an engineer ran a command intended to <em>assess global backbone network capacity</em> — a classic capacity-verification task. The command unintentionally disconnected all backbone connections; the automated <strong>audit tool</strong> meant to catch dangerous commands had a bug and failed to stop it. Without backbone connectivity, DNS servers withdrew BGP routes, making Facebook vanish from the Internet for roughly six hours. Worse still, the internal recovery tools depended on the exact same broken network, forcing engineers to travel physically to data centers. Two timeless rules for performance engineers come straight from that incident:</p>
<ol>
  <li><strong>Test your safety guardrails before trusting them:</strong> an audit check or kill switch that has never been tested in staging can fail silently on the one day you need it.</li>
  <li><strong>Keep your kill switch out-of-band (independent of the target):</strong> if your stop button is an HTTP endpoint hosted <em>inside</em> the server you are overloading, it will time out precisely when the server is drowning. The stop control must live on the load generator (and/or an independent control plane) so cutting load takes milliseconds even if the target is completely frozen.</li>
</ol>

<h4>Demo 2 (real run): Blind ramp vs automated kill switch (Before / After measurement)</h4>
<p>Demo 2 launches a child-process LabFlow API server on <code>127.0.0.1:19722</code> that can comfortably handle roughly 120 RPS before its concurrency slots fill up and it begins rejecting excess traffic with HTTP <code>503 Service Unavailable</code>. We run the exact same <strong>open-model</strong> stepped ramp (<code>60 → 120 → 240 → 360 RPS</code>) twice. <em>Quick definition before Chapter 2:</em> in an <strong>open model</strong>, requests arrive at a fixed target rate regardless of how slow the server gets (just like real web traffic); in a <strong>closed model</strong> (used in Demo 1 for a tiny liveness check and Demo 3 to compare vendor vs stub routing cleanly), <code>N</code> virtual users each wait for a response before sending the next request — so when the server slows down, a closed generator slows itself down too and can mask overload or tail latency (<strong>coordinated omission</strong>, covered in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-5-coordinated-omission">Lesson 1.5</a> and <a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-2-mo-dong">Lesson 2.2</a>). Here we need an open model so overload actually piles up and tests the kill switch:</p>
<ul>
  <li><strong>Run A (Before — blind ramp, no kill switch):</strong> pushes through every step regardless of errors or latency.</li>
  <li><strong>Run B (After — with automated kill switch):</strong> inspects a rolling 400 ms window and aborts immediately if <code>error rate &gt; 5%</code> <strong>OR</strong> <code>p95 &gt; 250 ms</code>.</li>
</ul>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-0-2-an-toan/02-nut-dung-khan-cap.mjs (core excerpt — full script in chay/perf-0-2-an-toan/)</span>
<span class="tok-comment">// Inside the open-model ramp loop (checks rolling 400 ms window on the load generator side):</span>
const now = performance.now();
if (useKillSwitch &amp;&amp; now - lastCheck &gt;= 400 &amp;&amp; winTotal &gt;= 20) {
  const errPct = (winErr / winTotal) * 100;
  const sortedWin = [...winLat].sort((a, b) =&gt; a - b);
  const winP95 = pct(sortedWin, 95);
  lastCheck = now;
  winTotal = 0; winErr = 0; winLat = [];
  if (errPct &gt; maxErrPct || winP95 &gt; maxP95Ms) {
    aborted = true;
    abortReason = &#39;step=&#39; + step.rps + &#39; RPS -&gt; err=&#39; + errPct.toFixed(1) + &#39;%, p95=&#39; + winP95.toFixed(0) + &#39;ms&#39;;
    break; <span class="tok-comment">// Immediately stop firing new traffic without calling the overloaded target</span>
  }
}</code></pre>

<p>Real output measured on the authoring machine (macOS arm64, Node v26.8.1, one run — numbers on your machine will vary):</p>

<div class="out">=== DEMO 2: BLIND RAMP (NO KILL SWITCH) VS AUTOMATED KILL SWITCH ===
Env: darwin arm64 | Node v26.8.1 | Target 127.0.0.1:19722
Model: open arrival rate (steps: 60 -&gt; 120 -&gt; 240 -&gt; 360 RPS)
Kill-switch rule (Run B): abort immediately if 400ms window err &gt; 5% OR p95 &gt; 250ms

mode                      | time_s | sent | err_503 | err_% |  p95_ms |  p99_ms | peak_q | stopped_early
--------------------------+--------+------+---------+-------+---------+---------+--------+--------------
A. Blind (no kill switch) |   6.43 | 1176 |     797 |  67.8 |   405.9 |   406.8 |     17 | NO
B. With kill switch       |   3.23 |  313 |      60 |  19.2 |   316.2 |   406.6 |     17 | YES

Kill-switch trigger detail: step=240 RPS -&gt; err=73.8% (limit 5%), p95=181ms (limit 250ms)
Impact cut: avoided 737 HTTP 503 errors (797 -&gt; 60) and saved 3.20s of overload</div>

<p>Read two critical details in that real output:</p>
<ol>
  <li><strong>Huge blast-radius reduction:</strong> Run B cut overload errors by <strong>92.5%</strong> (from <strong>797</strong> down to <strong>60</strong> HTTP 503s), never even entered the destructive <code>360 RPS</code> step, and returned the server to calm <strong>3.20 seconds earlier</strong> — yet it STILL gave you the actionable signal you needed: the kill switch triggered during the <code>240 RPS</code> step after <code>120 RPS</code> completed, <strong>suggesting the breaking point lies above 120 RPS</strong> (because this is a single quick run with coarse steps, you still need to repeat the test multiple times and probe smaller steps — e.g., 140, 160, 180 RPS — before concluding an exact capacity limit).</li>
  <li><strong>Look closely at the trigger line:</strong> <code>err=73.8% (limit 5%), p95=181ms (limit 250ms)</code>. Why was window <code>p95</code> only <strong>181 ms</strong> (still below the 250 ms limit!) while 73.8% of requests were failing? Two effects combine here: the queue at the 240 RPS step had only just started forming inside that first 400 ms window, and fast HTTP <code>503</code> rejections (~1–5 ms) flooded nearly three-quarters of the sample set. Even though ~26% of requests still succeeded slowly and the window&#39;s 95th percentile falls inside that slower group, <strong>fast errors dilute the distribution, so the whole-window p95 is lower than the p95 of successful requests alone — which is why you must always include an error-rate abort rule</strong>. Also remember two measurement fundamentals (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-1-do-tre">Lesson 1.1</a>): percentiles cannot be added or averaged across windows, and a 400 ms window with as few as <code>&gt;= 20</code> samples is inherently noisy — which is why production tools like k6 use longer evaluation windows (e.g., <code>delayAbortEval: &#39;10s&#39;</code>).</li>
</ol>

<p>In Grafana k6 (starting in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-3-3-threshold">Lesson 3.3</a>), you declare the exact same automated kill switch natively using <code>abortOnFail: true</code> on <strong>both</strong> error rate and latency thresholds:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Equivalent Grafana k6 kill-switch configuration (thresholds + abortOnFail)</span>
<span class="tok-comment">// (Not executed in this lesson — requires k6 installed; equivalent behavior measured in Demo 2 above)</span>
import http from &#39;k6/http&#39;;

export const options = {
  thresholds: {
    http_req_failed: [{ threshold: &#39;rate&lt;0.05&#39;, abortOnFail: true, delayAbortEval: &#39;10s&#39; }],
    http_req_duration: [{ threshold: &#39;p(95)&lt;250&#39;, abortOnFail: true, delayAbortEval: &#39;10s&#39; }],
  },
};

export default function () {
  http.get(&#39;https://staging-api.labflow.internal/api/bookings&#39;);
}</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Trap — wiring a kill switch on latency alone, or relying on the overloaded app to stop the test.</strong> Fast <code>500</code>/<code>502</code>/<code>503</code>/<code>429</code> errors often complete in 1–5 ms and dilute the sample distribution, making the combined p95 lower than the true p95 of successful requests (as Demo 2 just showed). Always pair <em>both</em> error rate and latency in <code>abortOnFail</code>, and keep a manual out-of-band stop (<code>Ctrl+C</code>, CI cancel button, or separate runner host) ready.</p></div>

<h3>3. Check provider terms before firing: Cloudflare, hyperscale clouds and shared VPS hosts</h3>
<p>Even when you own the domain and the app code, your traffic rarely travels over private fiber that you own. Look at the real production architecture of <strong>cuongthai.com</strong> — a single request passes through multiple third-party infrastructure operators before touching your Express handler:</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Load generator</span><span class="lz-v">Your laptop, CI runner, or dedicated load-test VPS. Its own ISP/cloud provider also has outbound abuse rules against sudden traffic floods.</span></div>
<div class="lz-layer"><span class="lz-k">Cloudflare Edge</span><span class="lz-v">Proxy + WAF + DDoS Managed Rules + Rate Limiting + default origin read timeout of ~125 s (HTTP 524; adjustable on Enterprise — check current Cloudflare docs). Sees sudden bursts from one IP as potential HTTP flood.</span></div>
<div class="lz-layer"><span class="lz-k">VPS / Cloud Network</span><span class="lz-v">Shared physical host, hypervisor CPU and shared uplink NIC. Sustained traffic or CPU spikes can trigger "noisy neighbor" throttling or abuse tickets.</span></div>
<div class="lz-layer"><span class="lz-k">nginx + Docker (6 GB VPS)</span><span class="lz-v">Your own reverse proxy (<code>limit_req</code>, <code>limit_conn</code>), Next.js, Express, PostgreSQL, Redis. On a single VPS, load testing production also competes for RAM/disk with PostgreSQL.</span></div>
</div>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/nginx/learn?lessonSlug=nginx-7-1-limit-req">Nginx 7.1 — limit_req</a>, <a href="/courses/api-design/learn?lessonSlug=api-5-3-rate-limit">API Design 5.3 — Rate limiting</a> and <a href="/courses/cloud-aws/learn?lessonSlug=aws-5-5-waf-ddos">Cloud AWS 5.5 — WAF, Shield and DDoS</a>: you already know how rate limiters return HTTP <code>429</code> and how cloud WAFs filter abusive bursts. Here we focus on the operational and contractual consequences when <em>your own</em> load test hits those defenses — and why testing through a shared proxy without reading terms first often measures the proxy&#39;s block page instead of your app.</p></div>

<p>Provider policies change over time, so never rely on hearsay or old forum posts — always check the provider&#39;s <strong>current official Acceptable Use Policy (AUP) and load/penetration-testing policy</strong> before running traffic across their network. The table below summarizes what to watch for across the three main hosting layers:</p>

<table>
<thead>
<tr><th>Infrastructure layer</th><th>What trips during an unannounced load test</th><th>What to check &amp; do BEFORE running</th></tr>
</thead>
<tbody>
<tr>
  <td><strong>Cloudflare (CDN / WAF / Proxy)</strong></td>
  <td>Automated DDoS Managed Rules, Bot Fight Mode, or WAF Rate Limiting may challenge (<code>403</code>/JS challenge) or block your load runner IP; slow endpoints hit Cloudflare&#39;s default origin read timeout (~125 s, HTTP <code>524</code>; adjustable on Enterprise plans — check current docs).</td>
  <td>Read Cloudflare&#39;s current Terms/Load-Testing guidance. For backend bottleneck hunting, test an isolated staging origin directly (keeping its IP private/firewalled to your runner IP) rather than blasting a shared proxy. If you must test edge caching/WAF rules (Ch 9), keep traffic modest, notify enterprise support if on an Enterprise plan, and never leave permanent WAF bypass rules open.</td>
</tr>
<tr>
  <td><strong>Hyperscale Cloud (AWS, GCP, Azure)</strong></td>
  <td>Simulated DDoS / volumetric network floods are typically prohibited without explicit approval; unexpected egress traffic or autoscaling loops can generate surprise bills.</td>
  <td>Read the cloud&#39;s current Penetration / Simulated Event / Acceptable Use policy (for example, AWS distinguishes permitted testing on your own resources from prohibited DDoS simulation). Set billing alerts, cap autoscaling max instances, and run load generators inside the same VPC/region on staging to avoid cross-region egress charges.</td>
</tr>
<tr>
  <td><strong>Shared VPS providers</strong></td>
  <td>Shared hypervisor CPU steal, shared bandwidth caps, or automated anti-abuse systems flagging sudden packet/connection spikes as outbound attacks or DoS targets (risking VPS suspension).</td>
  <td>Read your VPS host&#39;s Acceptable Use Policy. Never run heavy load tests from a shared VPS against external hosts. Keep staging on a separate VPS (or local Docker Compose) so a test cannot starve or OOM-kill your production PostgreSQL container.</td>
</tr>
</tbody>
</table>

<div class="note-ct"><p><strong>Real architecture note from cuongthai.com:</strong> Because <code>cuongthai.com</code> runs Next.js, Express, PostgreSQL and Redis together inside Docker Compose on a <strong>single 6 GB VPS</strong> behind Cloudflare (where a parallel Next.js build once triggered an OOM kill <code>exit 137</code> and bloated build cache by 7.6 GB on the same disk as PostgreSQL), running a stress or breakpoint test directly against the live VPS would risk OOM-killing production PostgreSQL and hitting Cloudflare&#39;s default origin timeout (HTTP <code>524</code>, ~125 s on standard plans; Enterprise plans can adjust it — check current docs) for real readers. That is why every load test for this stack belongs on a local lab or a separate staging instance first.</p></div>

<h3>4. Forbidden zones in every load test: third-party APIs (payments, LLMs, email, live object storage)</h3>
<p>Imagine training a new cashier to scan 500 items per minute using <strong>real customer credit cards</strong> instead of dummy training barcodes. Even if the cash register software is yours, every scan hits an external bank that charges real fees, flags fraud, and locks your merchant account. In web backends, four external dependencies are strict <strong>no-fire zones</strong> during load tests:</p>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Payment gateways (VNPay, MoMo, Stripe)</div><div class="lz-nsub">Real charges, strict rate limits, automated fraud/compliance account locks. Always route load tests to a local latency-matched stub (never live keys; even vendor sandboxes have low rate limits). You will study payment integrations in <a href="/courses/online-payments">Online Payments</a>.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">LLM &amp; AI gateways (OpenAI, Anthropic, Gemini)</div><div class="lz-nsub">Per-token billing explodes at 100 RPS (especially agent loops with hidden/reasoning tokens), plus strict TPM/RPM rate limits return 429 immediately. Always mock/stub AI calls during load tests and enforce hard daily spend caps.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Email &amp; SMS/OTP providers</div><div class="lz-nsub">Sending thousands of test emails to fake addresses causes massive bounce rates that destroy your domain&#39;s sender reputation and get your account suspended. Use a local sink (e.g., Mailpit/stub) in staging/load tests. Covered in <a href="/courses/email-infrastructure">Email Infrastructure</a>.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Production object storage (Cloudflare R2 / AWS S3)</div><div class="lz-nsub">Uploading load-test files with live credentials pollutes production buckets and risks overwriting or bloating real user assets. Always bind non-prod/load-test runs to a dedicated sandbox bucket or local stub.</div></div></div>
</div>

<div class="note-ct"><p><strong>A common real-world incident:</strong> While running dev/test from a personal laptop with live Cloudflare R2 credentials configured, test uploads landed directly inside the <strong>production bucket</strong> (requiring manual cleanup of <strong>test files</strong>); separately, an automated run sent <strong>real report emails</strong> outward and caused dozens of bounced emails to fake addresses. The permanent fix was engineering an automatic <strong>storage + email sandbox</strong> that turns on whenever the environment is not production (mandatory and auto-enabled in test mode). On the AI side, <code>cuongthai.com</code> also enforces per-user daily token ceilings, two-tier daily spend caps (soft cap stops background jobs, hard cap stops everything), and keeps background AI generation OFF by default — and once nearly misdiagnosed an <code>Upstream stream ended without a terminal response event</code> error as a broken LLM model before discovering a concurrent load test was running on top of it.</p></div>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/testing/learn?lessonSlug=tst-3-1-phan-loai">Testing 3.1 — Stub, mock, spy, fake</a>, <a href="/courses/llm-apps/learn?lessonSlug=llm-6-2-uoc-luong-chi-phi">LLM Apps 6.2 — Estimating and capping cost</a> and <a href="/courses/background-jobs/learn?lessonSlug=job-5-2-rate-limit">Background Jobs 5.2 — Rate-limited queues for third-party APIs</a>: you already know what a stub is and how to cap LLM spend. Here we add the <strong>performance-testing twist</strong>: when stubbing a third-party API for a load test, do <em>not</em> return in 0 ms! Return with a <strong>realistic latency distribution</strong> (e.g., 18 ms or the vendor&#39;s observed p50/p95) so your backend&#39;s sockets, concurrency and connection pools experience realistic hold times — while sending <strong>zero</strong> real external requests.</p></div>

<h4>Demo 3 (real run): Live rate-limited vendor simulation vs latency-realistic local sandbox stub</h4>
<p>Demo 3 runs 100% locally on <code>127.0.0.1</code> across three ports so it is completely safe: LabFlow API (<code>:19723</code>) calls either a simulated third-party vendor (<code>:19724</code>, enforcing a 20 req/s rate limit and charging a simulated <code>$0.005</code>/call) or a local latency-realistic sandbox stub (<code>:19725</code>, fixed 18 ms realistic delay, <code>$0.00</code> cost, no rate-limit ban). We fire 240 closed-model requests (<code>c = 12</code>) in each mode:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-0-2-an-toan/03-hop-cat-ben-thu-ba.mjs (core excerpt — full script in chay/perf-0-2-an-toan/)</span>
<span class="tok-comment">// Recommended boot-time safety check in your own Express/Spring Boot app:</span>
function assertSafeThirdPartyConfig(env) {
  if (env.NODE_ENV !== &#39;production&#39; &amp;&amp; env.SANDBOX_MODE !== &#39;true&#39;) {
    throw new Error(&#39;REFUSED TO START: non-production must enable SANDBOX_MODE=true for payment/LLM/email/R2&#39;);
  }
}

<span class="tok-comment">// Local latency-realistic sandbox stub (:19725): keeps 18 ms hold time, spends $0, never triggers 429</span>
const sandboxServer = http.createServer((req, res) =&gt; {
  if (req.url === &#39;/charge-and-notify&#39;) {
    sandboxCalls++;
    setTimeout(() =&gt; {
      res.writeHead(200, { &#39;content-type&#39;: &#39;application/json&#39;, &#39;x-sandbox&#39;: &#39;true&#39; });
      res.end(JSON.stringify({ receipt: &#39;SANDBOX-&#39; + sandboxCalls, billed: 0 }));
    }, 18);
  }
});</code></pre>

<p>Real output measured on the authoring machine (macOS arm64, Node v26.8.1, one run, 100% local on <code>127.0.0.1</code> — numbers on your machine will differ):</p>

<div class="out">=== DEMO 3: THIRD-PARTY VENDOR API VS LATENCY-REALISTIC SANDBOX STUB ===
Env: darwin arm64 | Node v26.8.1
Local topology: App :19723 -&gt; Vendor-Sim :19724 (20 req/s cap, $0.005/call) OR Sandbox :19725 (18ms stub, $0)
Load: closed model, c=12, 240 requests per mode (100% local on 127.0.0.1)

mode                          |    rps | ok_200 | fail_502 | p50_ms | p95_ms | p99_ms | vendor_calls | vendor_429 | fake_cost
------------------------------+--------+--------+----------+--------+--------+--------+--------------+------------+----------
A. Live vendor (UNSAFE)       | 1456.5 |     20 |      220 |    6.1 |   24.2 |   30.1 |          240 |        220 |     $0.10
B. Local sandbox stub (SAFE)  |  468.4 |    240 |        0 |   21.2 |   37.6 |   65.9 |            0 |          0 |     $0.00

Sandbox stub intercepted 240 calls locally (0 real external requests, 0 vendor 429s, $0.00 spent).</div>

<p>Look closely at the subtle engineering trap exposed by those two lines:</p>
<ul>
  <li><strong>Mode A looks "3× faster" — and is completely bogus:</strong> Mode A printed <strong>1,456.5 RPS</strong> and <code>p50 = 6.1 ms</code> ONLY because 220 out of 240 requests slammed into the vendor&#39;s 20 req/s wall, received HTTP <code>429</code> immediately, and caused LabFlow to fail fast with HTTP <code>502</code>! On top of polluting your benchmark with vendor rate limits, Mode A leaked 240 calls and racked up simulated billing (<code>$0.10</code> for just 20 accepted calls — scale that to 50,000 requests in a 10-minute test and you have a painful invoice or banned API key).</li>
  <li><strong>Mode B measures your actual application safely:</strong> With the local 18 ms sandbox stub, LabFlow sent <strong>0</strong> external vendor calls, spent <strong>$0.00</strong>, hit <strong>0</strong> vendor <code>429</code>s, returned <code>240/240</code> HTTP <code>200</code>s, and exposed its true concurrency behavior under realistic downstream hold time (<code>468.4 RPS</code>, <code>p50 = 21.2 ms</code>, <code>p95 = 37.6 ms</code>, <code>p99 = 65.9 ms</code>).</li>
</ul>

<p><em>Measurement note:</em> Demo 3 uses a closed concurrency model (<code>c = 12</code> workers waiting for each response before sending the next) purely to compare downstream routing (vendor vs stub) cleanly. Because closed loops throttle themselves when latency rises — hiding real overload and tail-latency spikes via <strong>coordinated omission</strong> (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-5-coordinated-omission">Lesson 1.5</a>) — you will pair latency-realistic stubs with <strong>open-model</strong> load in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-2-mo-dong">Lesson 2.2</a> and <a href="/courses/performance-load-testing/learn?lessonSlug=perf-4-1-executor">Chapter 4</a>.</p>

<h3>5. "What if…?" and the attacker angle: when load-testing shortcuts create security holes</h3>
<p><strong>What if…?</strong> Think through three common shortcuts teams take under deadline pressure before a launch (or during a team-project / internship sprint):</p>
<ul>
  <li><strong>What if you copy <code>.env</code> from production onto staging to "save time"?</strong> The moment your load test starts, staging writes into the production database or R2 bucket, sends thousands of real verification emails, and drains your LLM quota — an exact replay of the common lesson.</li>
  <li><strong>What if you turn off Cloudflare WAF or nginx <code>limit_req</code> globally during a test and forget to re-enable it?</strong> Your production site sits naked until someone notices — or until an attacker scans it first.</li>
  <li><strong>What if two tests run at the same time without advance notice?</strong> Just like the overlapping load measurement on <code>cuongthai.com</code> that caused <code>Upstream stream ended without a terminal response event</code>, your teammates will waste hours debugging phantom bugs or filing false P1 incident pages.</li>
</ul>

<p><strong>Attacker angle — exploiting your load-test bypasses:</strong></p>
<ul>
  <li><strong>Forging a naive bypass header:</strong> Some teams add a Cloudflare WAF or Express middleware rule saying "if request has header <code>X-Load-Test: true</code>, skip rate limiting and bot checks." If that secret string leaks in a repo, log, or HAR file, any attacker can attach that header and bypass your entire rate-limiting defense at zero cost.</li>
  <li><strong>Origin IP leakage during direct-to-origin tests:</strong> If you temporarily open ports 80/443 on your VPS firewall to the whole Internet (<code>0.0.0.0/0</code>) so your laptop can bypass Cloudflare and test nginx directly, automated scanners harvest that origin IP within minutes — letting future DDoS attackers hit your VPS directly and bypass Cloudflare completely.</li>
</ul>

<p><strong>How to defend:</strong></p>
<ul>
  <li>Never use a static header alone to bypass WAF or rate limits; bind any temporary exception to a <strong>strict source IP</strong> (or mTLS client certificate) and attach an <strong>expiration reminder/ticket</strong> so it is deleted right after the test window.</li>
  <li>When testing an origin directly, allowlist ONLY the load-generator&#39;s exact IP in the VPS firewall — never open <code>0.0.0.0/0</code>.</li>
  <li>Enforce a boot-time guard (like <code>assertSafeThirdPartyConfig</code> in Demo 3) so staging refuses to start unless storage, email, payment and LLM clients point to sandboxes. Read more on safe input/DoS coding in <a href="/courses/web-security/learn?lessonSlug=sec-6-4-redos">Web Security 6.4</a>, and we will dive deeper into origin locking and incident coordination in <a href="/courses/ddos-protection">DDoS Protection</a> and <a href="/courses/incident-response">Incident Response</a>.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap — whitelisting a permanent <code>X-Load-Test: secret</code> bypass header or leaving staging connected to live third-party keys.</strong> A load-testing shortcut that disables security controls or shares production credentials turns a routine benchmark into either a live data/billing incident or a permanent backdoor around your rate limiter.</p></div>

<h3>How companies do this in practice</h3>
<p>On mature engineering teams (including enterprise outsourcing projects and high-traffic product companies), running a load test above a tiny local smoke test follows a lightweight, repeatable ritual:</p>
<ol>
  <li><strong>1-page Performance Test Plan (ticket/RFC) signed by tech lead:</strong> Lists target environment (staging by default), exact endpoints, synthetic test user accounts (never real customer accounts — see <a href="/courses/performance-load-testing/learn?lessonSlug=perf-3-5-auth-data">Lesson 3.5</a>), ceiling RPS, SLO pass/fail thresholds (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-4-tieu-chi">Lesson 2.4</a>), and confirmation that payment/LLM/email/storage are stubbed.</li>
  <li><strong>Advance notice in team &amp; ops channel (e.g., <code>#ops-announce</code>):</strong> Posted 24 hours ahead for scheduled staging runs (and days ahead with manager sign-off for any off-peak production test): <em>"Load test PERF-104 on staging-api, 02:00–02:30 UTC, max 300 RPS from runner IP x.x.x.x, owner @khanh, auto-abort if 5xx &gt; 2% or p95 &gt; 300 ms."</em></li>
  <li><strong>Two-tier CI automation:</strong> Every PR runs a tiny, isolated <strong>smoke perf test</strong> against an ephemeral test container (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-4-5-ci">Lesson 4.5</a>); full load/soak tests run on a scheduled off-peak window against dedicated staging, with dashboards open and <code>abortOnFail: true</code> armed.</li>
  <li><strong>Clean teardown &amp; log verification:</strong> Immediately after the run, verify synthetic test rows are cleaned, any temporary firewall/WAF rules are removed, and zero calls escaped to external vendors. Peak-day production readiness drills will be covered further in <a href="/courses/van-hanh-he-thong-lon">Operating Systems at Millions-of-Users Scale</a>.</li>
</ol>

<h3>What interviewers will ask</h3>
<ul>
  <li><strong>Intern / Fresher:</strong> <em>"Your manager asks you to benchmark the team&#39;s API before release. What checks do you do BEFORE running k6 or ApacheBench?"</em><br>
    <strong>Sample answer:</strong> First verify I am targeting an authorized staging or local environment (never production by accident and never any external site without written permission). Second confirm third-party APIs (payments, LLM, email, live storage buckets) are mocked/sandboxed with realistic latency. Third notify the team of the time window and RPS ceiling, and configure automatic abort thresholds (both error rate and p95 latency) before starting.<br>
    <strong>Follow-up "why":</strong> <em>"Why not just run a quick 30-second test on production during lunch to see real numbers?"</em> → Lunch is often peak traffic; even 30 seconds can exhaust the DB connection pool, trigger 5xx for real users, or pollute live analytics/billing.<br>
    <strong>Common mistake:</strong> Jumping straight to tool flags (<code>k6 run -u 100</code>) without mentioning environment isolation, permission, third-party stubs, or stop criteria.</li>
  <li><strong>Junior (1–2 years):</strong> <em>"During a load test on staging, your checkout endpoint suddenly shows 1,500 RPS and p50 = 5 ms — way faster than expected — while hitting a third-party payment/email gateway. What probably just happened?"</em><br>
    <strong>Sample answer:</strong> We likely hit the third-party vendor&#39;s rate limit (HTTP 429) or auth block, causing fast-fail errors (502/500) that return in a few milliseconds and artificially inflate RPS while shrinking p50. I would immediately stop the test, check the error rate and downstream status codes, and replace the live vendor endpoint with a local latency-realistic stub so we measure our own API accurately without risking vendor bans or billing.<br>
    <strong>Follow-up "why":</strong> <em>"Why should the local stub sleep ~20–100 ms instead of returning in 0 ms?"</em> → A 0 ms stub hides how long sockets, worker threads, and DB/HTTP pools stay occupied while waiting on a real downstream call.<br>
    <strong>Common mistake:</strong> Celebrating the 1,500 RPS number without inspecting HTTP status codes or realizing the vendor API was being hammered.</li>
  <li><strong>Mid (2–3 years):</strong> <em>"Our staging site sits behind Cloudflare and keeps returning 403/429 challenges during k6 runs. A teammate proposes adding a WAF rule that bypasses security whenever header <code>X-Load-Test: true</code> is present. What is wrong with that and what would you do instead?"</em><br>
    <strong>Sample answer:</strong> A static header bypass is a severe security hole: anyone who discovers or guesses the header can bypass WAF and rate limits in production. Instead, for backend performance profiling I would test the staging origin directly over a private network or firewall rule restricted strictly to the load runner&#39;s IP; if we specifically need to test through Cloudflare, we check Cloudflare&#39;s current policy, scope any temporary exception to the runner&#39;s dedicated IP + mTLS/token, and remove it immediately after the scheduled window.<br>
    <strong>Follow-up "why":</strong> <em>"Why shouldn&#39;t you just open port 443 on the VPS to 0.0.0.0/0 temporarily to bypass Cloudflare?"</em> → Automated Internet scanners discover exposed origin IPs quickly, undermining Cloudflare DDoS protection permanently until you rotate the IP.<br>
    <strong>Common mistake:</strong> Turning off Cloudflare WAF or nginx rate limiting globally and treating it as a minor convenience.</li>
  <li><strong>Senior (3+ years):</strong> <em>"How do you design a safe production load-testing protocol when staging cannot replicate full scale (e.g., before a major flash sale)?"</em><br>
    <strong>Sample answer:</strong> Treat it like a controlled game day: written scope and executive/SRE sign-off; schedule in the lowest-traffic window; isolate test data via synthetic tenant IDs/canary flags and route all external side effects (payments, emails, notifications, LLM calls) to no-op latency stubs; review cloud/CDN terms and quotas beforehand; ramp traffic in small, observable steps with dashboards up; arm dual automated abort thresholds (both error budget and latency) plus an out-of-band kill switch independent of the target; and keep rollback/shedding runbooks and on-call engineers live throughout.<br>
    <strong>Follow-up "why":</strong> <em>"Why must the kill switch be out-of-band from the system under test?"</em> → As seen in major outages like Meta 2021, when the target system or its network saturates, any control plane sharing that same path becomes unreachable right when you need to stop.<br>
    <strong>Common mistake:</strong> Relying on "we&#39;ll watch Grafana and press Ctrl+C if it looks bad" without automated thresholds, synthetic data isolation, or a rehearsed abort path.</li>
</ul>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
  <li><strong>Run Demo 1 and extend the allow-list guard (Node 22+, zero packages):</strong> Execute <code>node chay/perf-0-2-an-toan/01-cong-chan-muc-tieu.mjs</code>. Verify Cases A, B and C all return <code>allowed=false</code> and Case D runs the 200-request smoke test. Then on a copy of the script, add a fifth test case (Case E) where <code>ticketId</code> is empty (<code>&#39;&#39;</code>) or malformed (<code>&#39;TEST-1&#39;</code>) and confirm Gate 2 blocks it with <code>MISSING_TICKET</code> before opening any connection.</li>
  <li><strong>Run Demo 2 and tune the kill switch:</strong> Execute <code>node chay/perf-0-2-an-toan/02-nut-dung-khan-cap.mjs</code>. Note how many HTTP <code>503</code> errors Run B avoided compared to Run A, and remember that a single coarse stepped run only suggests the breaking point lies above <code>120 RPS</code>. On a copy of the script, tighten <code>maxErrPct</code> from <code>5</code> to <code>2</code> and <code>maxP95Ms</code> from <code>250</code> to <code>150</code> (optionally adding finer steps such as <code>150</code> and <code>180 RPS</code> and repeating 2–3 runs), then compare <code>time_s</code>, <code>sent</code>, and <code>err_503</code> across runs to verify both the tighter kill switch and run-to-run variance.</li>
  <li><strong>Run Demo 3 and prove why stub latency matters:</strong> Execute <code>node chay/perf-0-2-an-toan/03-hop-cat-ben-thu-ba.mjs</code>. Record <code>rps</code>, <code>ok_200</code>, <code>fail_502</code>, <code>p50_ms</code> and <code>vendor_429</code> for Mode A vs Mode B. Then on a copy of the script, change the sandbox stub delay from <code>18</code> ms to <code>0</code> ms and run again — notice how unrealistically high RPS shoots up when you forget to simulate downstream latency, explaining why 0 ms mocks hide concurrency bugs.</li>
  <li><strong>Draft a 5-line Load Test Notice for your course project (LabFlow or your chosen topic):</strong> Write a short notice containing all five mandatory fields (exact local/staging URL, time window, max RPS/duration, owner contact, and dual abort criteria for error rate + p95). Keep this template for your Milestone 0 lab in Lesson 0.4.</li>
</ol>
<p><strong>Done when:</strong> You have real terminal outputs from all three scripts on your own machine, observed Case E blocked by <code>MISSING_TICKET</code>, recorded the before/after error savings in Demo 2 and the 18 ms vs 0 ms stub difference in Demo 3, and saved your 5-line Load Test Notice.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">DoS (Denial of Service)</span><span class="v">Flooding a target so legitimate users cannot access it; on the wire, an unauthorized load test looks identical to a DoS attack.</span></div>
<div class="kv"><span class="k">Staging environment</span><span class="v">A dedicated pre-production copy of your stack used for safe testing without touching live users or production data.</span></div>
<div class="kv"><span class="k">Kill switch (Abort threshold)</span><span class="v">An automatic or manual emergency stop that halts load generation immediately when error rate or latency crosses a safety limit.</span></div>
<div class="kv"><span class="k">Out-of-band control</span><span class="v">A control path independent of the overloaded system so you can still abort or recover even if the target freezes completely.</span></div>
<div class="kv"><span class="k">Target allow-list</span><span class="v">An explicit list of permitted hostnames checked in code before opening any network socket, preventing accidental production hits.</span></div>
<div class="kv"><span class="k">Blast radius</span><span class="v">The maximum scope of users, services, data or budget that can be harmed if a test or change goes wrong.</span></div>
<div class="kv"><span class="k">Noisy neighbor</span><span class="v">A tenant on shared VPS/cloud hardware whose heavy CPU, disk or network burst degrades other customers and triggers provider limits.</span></div>
<div class="kv"><span class="k">Latency-realistic sandbox stub</span><span class="v">A local stand-in for a third-party API that mimics real response time without spending money, sending emails, or hitting vendor rate limits.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>On the network wire, a load test and a DoS attack look identical — only test systems you own or have explicit written authorization (host, window, RPS cap, owner, stop rules) to test.</li>
  <li>Bake safety into code: a preflight allow-list, ticket check and <code>/healthz</code> environment handshake stop URL typos and prod mix-ups before a single packet leaves your machine (Demo 1).</li>
  <li>Follow the environment ladder (local → staging → off-peak production as a last resort), and always arm an out-of-band kill switch watching <strong>both</strong> error rate and latency (Demo 2) — fast errors can fool latency-only checks.</li>
  <li>Read the current Acceptable Use / Load Testing policies of Cloudflare, your cloud provider and your VPS host before generating traffic, and never leave permanent WAF/rate-limit bypass headers open.</li>
  <li>Never fire load tests into live third-party APIs (payments, LLMs, email/SMS, production R2/S3); replace them with local latency-realistic stubs and enforce a boot-time sandbox guard (Demo 3).</li>
  <li>Next step: now that you know how to test safely, build your complete local measurement lab (target stack, isolated load runner, dashboards and <code>cong-cu/</code> helpers) in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-3-cai-lab">Lesson 0.3 — Building the lab</a>.</li>
</ul>

<a class="link-card" href="https://engineering.fb.com/2021/10/05/networking-traffic/outage-details/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Meta Engineering — More details about the October 4 outage (2021)</span><span class="lc-sub">Official postmortem showing how a capacity-assessment command bypassed a buggy audit check and broke out-of-band recovery tools.</span></span>
</a>
<a class="link-card" href="https://grafana.com/docs/k6/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Grafana k6 Official Documentation</span><span class="lc-sub">Authoritative reference for thresholds, abortOnFail kill switches, scenarios and safe CI execution used from Chapter 3 onward.</span></span>
</a>
<a class="link-card" href="https://docs.aws.amazon.com/wellarchitected/latest/reliability-pillar/welcome.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">AWS Well-Architected Framework — Reliability Pillar</span><span class="lc-sub">Official cloud reliability guidance covering safe game days, blast-radius containment and load testing best practices.</span></span>
</a>
<a class="link-card" href="https://principlesofchaos.org/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Principles of Chaos Engineering</span><span class="lc-sub">Concise principles for minimizing blast radius, verifying steady-state hypotheses and aborting experiments safely.</span></span>
</a>
<a class="link-card" href="https://sre.google/workbook/alerting-on-slos/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Google SRE Workbook — Alerting on SLOs</span><span class="lc-sub">How production teams define error budgets and fast-burn alerts that serve as objective stop criteria during controlled tests.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/postmortem-culture/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book — Postmortem Culture</span><span class="lc-sub">How engineering teams turn safety slip-ups (like accidental prod traffic or leaked test data) into permanent technical guardrails.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Mục 0 · Bài 0.2 · An toàn, pháp lý và cô lập</span>
<h2>Load test và tấn công DoS gửi đi đúng cùng một kiểu gói tin — sự đồng ý, staging, nút dừng và hộp cát là ranh giới giữa kỹ thuật và sự cố</h2>
<p class="lead">Trước khi cài k6 và dựng phòng lab cục bộ ở bài tiếp theo, bạn bắt buộc phải nắm luật chơi an toàn. Chỉ cần gõ nhầm một tên miền trong kịch bản là bài thực hành vô hại của sinh viên có thể biến thành cú đánh trái phép vào máy chủ người khác, làm khoá tài khoản Cloudflare/VPS, hoặc đốt tiền thật và phá uy tín tên miền trên các API thanh toán, LLM và email. Bài này đưa bạn đi qua đầy đủ ranh giới pháp lý, quy trình vận hành chuẩn ở công ty, và chạy thật 3 demo Node.js biến các quy tắc an toàn thành rào chắn bằng mã.</p>

<h3>1. Lằn ranh pháp lý và kỹ thuật: vì sao "bắn thử tải lên trang người khác" trông y hệt tấn công DoS?</h3>
<p>Hãy tưởng tượng một buổi <strong>diễn tập phòng cháy chữa cháy (fire drill)</strong> ở khu chung cư. Bạn chỉ được kéo chuông báo cháy và bấm giờ sơ tán trong <em>toà nhà của chính mình</em> — hoặc khi ban quản lý đã ký văn bản đồng ý, thông báo trước cho cư dân và bảo vệ, giữ sẵn công tắc tắt chuông, và tuyệt đối không châm lửa thật hay gọi xe cứu hoả thật. Nếu bạn tự ý sang chung cư hàng xóm kéo chuông để "đo xem bảo vệ họ phản ứng nhanh cỡ nào", đó không còn là diễn tập mà là hành vi gây rối có thể bị báo công an.</p>
<p>Trên đường truyền mạng, một công cụ phát tải (<code>k6</code>, <code>ab</code>, <code>JMeter</code> hay đoạn script Node.js 30 dòng) bắn ra đúng cùng một kiểu gói tin HTTP/TCP với một cuộc tấn công <strong>DoS (Denial of Service — tấn công từ chối dịch vụ)</strong>: hàng trăm tới hàng nghìn request mỗi giây dội vào một endpoint từ một vài địa chỉ IP. Máy chủ nhận gói tin không thể đọc được "ý tốt muốn học" bên trong gói TCP. Thứ phân biệt load test hợp lệ với tấn công chưa bao giờ là tên công cụ — mà là bốn rào chắn vận hành bọc quanh nó:</p>

<table>
<thead>
<tr><th>Tiêu chí</th><th>Load test hợp lệ</th><th>Đo tải trái phép / tấn công DoS</th></tr>
</thead>
<tbody>
<tr>
  <td><strong>Quyền sở hữu &amp; đồng ý</strong></td>
  <td>Mục tiêu là hệ thống của chính bạn (<code>127.0.0.1</code>, VPS/staging riêng) HOẶC có văn bản đồng ý rõ ràng từ chủ hệ thống.</td>
  <td>Bắn vào cổng thông tin trường, trang của đối thủ, bản demo công khai hay máy chủ khách hàng khi chưa được ký duyệt.</td>
</tr>
<tr>
  <td><strong>Phạm vi công bố</strong></td>
  <td>Ghi rõ tên miền, các endpoint được phép đo, khung giờ bắt đầu–kết thúc, IP nguồn và trần RPS/VU trước khi chạy.</td>
  <td>"Cứ bắn thử xem chịu được tới đâu", không trần tải, không khung giờ, không người chịu trách nhiệm.</td>
</tr>
<tr>
  <td><strong>Phối hợp &amp; minh bạch</strong></td>
  <td>Đội trực sự cố (on-call) và giám sát biết trước lịch đo; request mang định danh đã thoả thuận (ví dụ header mã phiếu) khi cần.</td>
  <td>Kích hoạt cảnh báo đánh thức kỹ sư trực đêm hoặc làm hệ thống tường lửa WAF/DDoS tự động chặn IP.</td>
</tr>
<tr>
  <td><strong>Cơ chế dừng</strong></td>
  <td>Có sẵn ngưỡng dừng (tỉ lệ lỗi, độ trễ) và nút dừng khẩn cấp cắt toàn bộ tải trong vài giây.</td>
  <td>Chạy mù cho tới khi máy mục tiêu sập, IP nguồn bị khoá, hoặc người chạy phát hiện muộn.</td>
</tr>
</tbody>
</table>

<p><strong>Chuyện gì xảy ra ngoài đời nếu bạn bước qua lằn ranh này?</strong> Ngay cả một lần "chạy thử cho biết" từ laptop sinh viên vào cổng đăng ký môn học của trường hay một trang SaaS công khai cũng có thể khiến IP nhà/mạng trường bị chặn, nhận cảnh cáo kỷ luật từ nhà trường hoặc nhà mạng (ISP), bị khoá tài khoản VPS/cloud vì vi phạm chính sách sử dụng hợp lệ (Acceptable Use Policy), thậm chí đối mặt với rủi ro pháp lý vì làm gián đoạn dịch vụ. Tại Việt Nam (cũng như theo luật chống xâm phạm hệ thống máy tính ở nhiều quốc gia khác), hành vi truy cập trái phép hoặc cản trở, làm gián đoạn hoạt động mạng máy tính, hệ thống thông tin người khác có thể bị xử lý hành chính hoặc truy cứu trách nhiệm theo Luật An ninh mạng và Bộ luật Hình sự (bài chưa trích số điều khoản cụ thể vì chưa đối chiếu văn bản quy phạm hiện hành — bạn cần kiểm tra nguồn văn bản pháp luật chính thức khi cần dẫn chiếu). Là sinh viên, bạn cũng cần đọc kỹ quy định sử dụng mạng nội bộ và nội quy CNTT của trường trước khi chạy bất kỳ công cụ phát tải nào trên Wi-Fi giảng đường hay ký túc xá, vì kỷ luật nội bộ vẫn áp dụng ngay cả khi chưa tới mức xử lý hình sự. Bạn sẽ học kỹ về cơ chế tấn công DoS/DDoS và ranh giới pháp lý ở khoá <a href="/courses/ddos-protection">DDoS Protection &amp; Traffic Defense</a> (đặc biệt là <a href="/courses/ddos-protection/learn?lessonSlug=ddos-0-1-phap-ly">Bài 0.1 — Pháp lý và lằn ranh không được bước qua</a>).</p>

<p><strong>Năm thông tin tối thiểu trong văn bản đồng ý / phiếu duyệt Load Test (áp cả cho đồ án nhóm lẫn kỳ thực tập):</strong> Năm trường này ánh xạ trực tiếp vào bốn rào chắn ở bảng trên để hai con số 4 và 5 không gây nhầm lẫn — <em>Quyền sở hữu &amp; đồng ý</em> ↔ <strong>(1) Chủ sở hữu &amp; mục tiêu</strong>; <em>Phạm vi công bố</em> tách thành hai giới hạn cụ thể ↔ <strong>(2) Khung giờ</strong> và <strong>(3) Trần tải</strong>; <em>Phối hợp &amp; minh bạch</em> ↔ <strong>(4) Nguồn &amp; liên hệ</strong>; và <em>Cơ chế dừng</em> ↔ <strong>(5) Tiêu chí dừng</strong>:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1. Chủ sở hữu &amp; mục tiêu</span><span class="lz-t">Đúng host &amp; route</span><span class="lz-d">Ghi rõ URL staging và danh sách endpoint (vd <code>staging-api.labflow.internal</code>), không ghi chung chung "hệ thống".</span></div>
<div class="lz-step"><span class="lz-k">2. Khung giờ</span><span class="lz-t">Giờ bắt đầu &amp; kết thúc</span><span class="lz-d">Chốt khung giờ cố định (vd 02:00–02:30) để đội trực biết chính xác lúc nào tải phải dừng.</span></div>
<div class="lz-step"><span class="lz-k">3. Trần tải</span><span class="lz-t">RPS tối đa &amp; thời lượng</span><span class="lz-d">Đặt trần cứng cho tốc độ gửi, số VU và thời gian chạy — không bao giờ thả vòng lặp vô hạn.</span></div>
<div class="lz-step"><span class="lz-k">4. Nguồn &amp; liên hệ</span><span class="lz-t">Ai là người bấm chạy</span><span class="lz-d">Ghi IP nguồn/máy chạy và kênh liên lạc tức thì (Slack/điện thoại) để gọi dừng ngay khi cần.</span></div>
<div class="lz-step"><span class="lz-k">5. Tiêu chí dừng</span><span class="lz-t">Ngưỡng cắt tải bằng số</span><span class="lz-d">Chốt rõ mức tỉ lệ lỗi hoặc p95 vượt bao nhiêu thì lập tức huỷ bài đo mà không cần chờ xin ý kiến.</span></div>
</div>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/deploy-vps/learn?lessonSlug=deploy-7-3-tu-choi">Deploy lên VPS 7.3 — TỪ CHỐI chạy</a>: một script vận hành tốt phải có chế độ <em>đóng mặc định (fail-closed)</em> — tự từ chối chạy ngay khi thiếu hoặc lệch điều kiện tiên quyết. Ở đây ta mang đúng tư duy đó vào máy phát tải: nhúng một <strong>cổng chặn tiền kiểm (preflight safety guard)</strong> ngay trong mã nguồn để lỗi gõ nhầm <code>TARGET_URL</code> hay lệch tệp <code>.env</code> bị chặn đứng trước khi một gói tin nào kịp rời máy bạn.</p></div>

<h4>Demo 1 (chạy thật): Cổng chặn danh sách cho phép (allow-list) và bắt tay xác minh môi trường</h4>
<p>Demo 1 dưới đây <strong>không dùng gói ngoài</strong>, chạy trực tiếp bằng Node 22+ trên server cục bộ <code>127.0.0.1:19721</code>. Trước khi phát bất kỳ request đo tải nào, hàm <code>preflightCheck()</code> kiểm tra 3 chốt cứng: (1) tên miền mục tiêu phải nằm trong <strong>allow-list (danh sách cho phép)</strong> — chặn <em>trước khi</em> mở socket, (2) có mã phiếu duyệt hợp lệ và nằm trong trần RPS/thời lượng, và (3) gọi bắt tay <code>/healthz</code> xác minh mục tiêu trả HTTP <code>200</code> cùng header <code>x-env</code> là <code>staging</code> hoặc <code>local</code> — từ chối rõ <code>production</code> và tự đóng mặc định với mã <code>UNKNOWN_ENV</code> cho mọi giá trị lạ/thiếu trừ khi bật <code>allowProd</code> tường minh:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-0-2-an-toan/01-cong-chan-muc-tieu.mjs (trích lõi — bản đầy đủ ở chay/perf-0-2-an-toan/)</span>
<span class="tok-comment">// Chạy không cần gói ngoài trên Node 22+: node chay/perf-0-2-an-toan/01-cong-chan-muc-tieu.mjs</span>
const ALLOW_HOSTS = new Set([&#39;127.0.0.1&#39;, &#39;localhost&#39;]);
const MAX_ALLOWED_RPS = 150;
const MAX_ALLOWED_DURATION_SEC = 10;

async function preflightCheck({ targetUrl, plannedRps, durationSec, ticketId, allowProd = false }) {
  const parsed = new URL(targetUrl);

  <span class="tok-comment">// Chốt 1: Chặn mọi host ngoài allow-list TRƯỚC KHI mở socket mạng</span>
  if (!ALLOW_HOSTS.has(parsed.hostname)) {
    return { allowed: false, reason: &#39;BLOCKED_HOST: &#39; + parsed.hostname + &#39; not in allow-list&#39; };
  }

  <span class="tok-comment">// Chốt 2: Bắt buộc có mã phiếu duyệt và nằm trong trần RPS / thời lượng</span>
  if (!ticketId || !/^PERF-&#92;d+$/.test(ticketId)) {
    return { allowed: false, reason: &#39;MISSING_TICKET&#39; };
  }
  if (plannedRps &gt; MAX_ALLOWED_RPS || durationSec &gt; MAX_ALLOWED_DURATION_SEC) {
    return { allowed: false, reason: &#39;EXCEEDS_CAP&#39; };
  }

  <span class="tok-comment">// Chốt 3: Bắt tay /healthz xác minh mục tiêu là staging hoặc local (mặc định từ chối production và môi trường lạ)</span>
  const res = await httpGet(parsed.origin + &#39;/healthz&#39;, { &#39;x-load-test-ticket&#39;: ticketId });
  const envHeader = String(res.headers[&#39;x-env&#39;] || &#39;unknown&#39;).toLowerCase();
  if (res.status !== 200) {
    return { allowed: false, reason: &#39;UNHEALTHY_TARGET: /healthz returned &#39; + res.status };
  }
  if (envHeader === &#39;production&#39; &amp;&amp; !allowProd) {
    return { allowed: false, reason: &#39;BLOCKED_ENV: target reports x-env=production&#39; };
  }
  if (envHeader !== &#39;staging&#39; &amp;&amp; envHeader !== &#39;local&#39; &amp;&amp; !allowProd) {
    return { allowed: false, reason: &#39;UNKNOWN_ENV: x-env=&#39; + envHeader };
  }
  return { allowed: true, reason: &#39;PASSED&#39; };
}</code></pre>

<p>Kết quả chạy thật đo trên máy soạn (macOS arm64, Node v26.8.1, một lần chạy — số mili-giây trên máy bạn sẽ khác):</p>

<div class="out">=== DEMO 1: PREFLIGHT SAFETY GUARD BEFORE LOAD TESTING ===
Env: darwin arm64 | Node v26.8.1 | Local target 127.0.0.1:19721
Policy: allow-list=[127.0.0.1, localhost], cap=150 RPS / 10s, require x-env in [staging, local]

[Case A - Public domain typo]   allowed=false | BLOCKED_HOST: &#39;cuongthai.com&#39; khong nam trong allow-list (127.0.0.1, localhost) — KHONG mo ket noi mang
[Case B - Prod env mismatch]    allowed=false | BLOCKED_ENV: muc tieu khai bao x-env=production nhung allowProd=false — DUNG ngay truoc khi phat tai
[Case C - Over RPS ceiling]     allowed=false | EXCEEDS_CAP: ke hoach 500 RPS / 5s vuot tran an toan (150 RPS / 10s)
[Case D - Approved staging run] allowed=true | PASSED (host=127.0.0.1, x-env=staging, ticket=PERF-104)

--- Authorized smoke run on 127.0.0.1:19721 (closed model, c=8, n=200) ---
reqs=200 | rps=675.3 | p50=6.9ms | p95=39.1ms | p99=51.8ms | err=0</div>

<p>Hãy nhìn ba tai nạn con người hay mắc nhất — dán nhầm tên miền production (Case A), trỏ nhầm vào container đang cấu hình <code>x-env=production</code> (Case B), và gõ thừa một số 0 thành <code>500 RPS</code> thay vì <code>50 RPS</code> (Case C) — cả ba đều bị chặn đứng tự động với <strong>0 request tải</strong> phát đi. Chỉ Case D hợp lệ mới đi qua để chạy bài đo khói (smoke run) 200 request (<code>p99 = 51,8 ms</code>, <code>0</code> lỗi). Lưu ý bài đo khói nhỏ này dùng <strong>mô hình tải đóng</strong> (<code>c = 8</code> luồng, mỗi luồng chờ phản hồi xong mới gửi tiếp); ta giải nghĩa ngay mô hình mở vs đóng ở Demo 2 bên dưới và học sâu vì sao mô hình đóng có thể che giấu chậm đuôi (<strong>coordinated omission</strong>) ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-5-coordinated-omission">Bài 1.5</a> và <a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-2-mo-dong">Bài 2.2</a>.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — "Em chỉ bắn 50 RPS trong 10 giây vào trang công khai xem họ nhanh cỡ nào thôi, đâu phải DoS."</strong> Năm trăm request không trúng bộ đệm đánh vào một endpoint tìm kiếm hay đăng nhập nặng vẫn đủ làm cạn connection pool PostgreSQL của một VPS nhỏ và đá văng người dùng thật — và về mặt pháp lý/điều khoản, việc <em>không có sự đồng ý</em> quan trọng hơn nhiều chuyện laptop bạn có đánh sập được họ hay không. Luôn giữ mục tiêu đo nằm gọn trong allow-list của chính bạn hoặc văn bản đã ký duyệt.</p></div>

<h3>2. Chọn đúng sân chơi: local → staging → production giờ thấp điểm (và vì sao nút dừng là bắt buộc)</h3>
<p>Hãng ô tô không bao giờ thử xem má phanh có cháy ở 180 km/h trên đường cao tốc giờ tan tầm; họ chạy trên đường thử kín trước. Đội kỹ thuật phần mềm đi theo đúng <strong>bậc thang môi trường (environment ladder)</strong> đó — chỉ leo lên bậc cao hơn khi bậc thấp không trả lời được câu hỏi:</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Bậc 1: Lab cục bộ (127.0.0.1)</span><span class="lz-v"><strong>Mặc định để học &amp; chạy profiler (Ch 0–Ch 11).</strong> Bán kính ảnh hưởng (blast radius) bằng 0, reset trong 1 giây, miễn phí, không cần mạng. Giới hạn: chia sẻ CPU/RAM laptop với máy phát tải (ta sẽ học cách tách rõ ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-3-cai-lab">Bài 0.3</a>).</span></div>
<div class="lz-layer"><span class="lz-k">Bậc 2: Staging tách riêng</span><span class="lz-v"><strong>Mặc định cho load test trước phát hành ở công ty.</strong> Cùng phiên bản mã, cùng cấu hình nginx/Docker/PostgreSQL, dùng tài khoản giả lập, CSDL tách biệt và API bên thứ ba đã đưa vào hộp cát — không bao giờ làm phiền khách thật. (Ta bàn kỹ giới hạn giống thật của staging ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-5-moi-truong">Bài 2.5</a>.)</span></div>
<div class="lz-layer"><span class="lz-k">Bậc 3: Production giờ thấp điểm</span><span class="lz-v"><strong>Phương án cuối, kiểm soát cực chặt.</strong> Chỉ dùng khi staging không tái lập được quy mô/định tuyến CDN thật. Bắt buộc đủ 5 chốt: chọn giờ thấp điểm (vd 02:00–04:00), báo trước cho dev/on-call/CSKH, dùng tài khoản/dữ liệu giả lập riêng, tăng tải từng bậc nhỏ, và gắn sẵn <strong>nút dừng khẩn cấp (kill switch)</strong> cả tự động lẫn bằng tay.</span></div>
</div>

<p><strong>Sự cố thật có nguồn — vì sao chốt kiểm an toàn và nút dừng độc lập sống còn (Meta/Facebook, 04/10/2021):</strong> Theo báo cáo kỹ thuật chính thức của Meta (<a href="https://engineering.fb.com/2021/10/05/networking-traffic/outage-details/" target="_blank" rel="noopener">engineering.fb.com</a>), trong đợt bảo trì định kỳ, một lệnh nhằm <em>đánh giá dung lượng mạng xương sống toàn cầu</em> đã vô tình cắt toàn bộ kết nối xương sống. Công cụ kiểm tra tự động (audit tool) vốn sinh ra để chặn lệnh nguy hiểm lại bị lỗi nên không chặn được. Khi mất mạng xương sống, máy chủ DNS tự rút quảng bá BGP khiến Facebook biến mất khỏi Internet khoảng sáu giờ. Nghiêm trọng hơn, chính công cụ nội bộ dùng để khắc phục lại phụ thuộc vào mạng đang đứt đó, buộc kỹ sư phải tới tận trung tâm dữ liệu để xử lý. Hai bài học xương máu cho người làm hiệu năng rút thẳng từ sự cố này:</p>
<ol>
  <li><strong>Phải kiểm thử chính chốt an toàn trước khi tin nó:</strong> một công cụ chặn hay nút dừng chưa từng chạy thử trên staging có thể hỏng im lặng đúng hôm bạn cần nó nhất.</li>
  <li><strong>Nút dừng phải nằm ngoài băng (out-of-band — độc lập với mục tiêu bị đo):</strong> nếu công tắc dừng lại là một API nằm <em>bên trong</em> máy chủ đang bị bơm tải quá ngưỡng, nó sẽ timeout đúng lúc máy chủ đang ngộp. Công tắc cắt tải phải nằm trên máy phát tải (hoặc mặt phẳng điều khiển tách riêng) để cắt lưu lượng trong vài mili-giây ngay cả khi mục tiêu đã đơ hẳn.</li>
</ol>

<h4>Demo 2 (chạy thật): Tăng tải mù vs Nút dừng khẩn cấp tự động (đo trước / sau)</h4>
<p>Demo 2 bật tiến trình con server LabFlow API trên <code>127.0.0.1:19722</code> có trần chịu tải quanh ~120 RPS; vượt trần, hàng đợi phình lên và server bắt đầu trả lỗi quá tải HTTP <code>503 Service Unavailable</code>. Ta chạy đúng cùng một kịch bản tăng bậc theo <strong>mô hình tải mở</strong> (<code>60 → 120 → 240 → 360 RPS</code>) hai lượt. <em>Giải nghĩa nhanh trước Chương 2:</em> <strong>mô hình mở (open model)</strong> gửi request theo tốc độ đến cố định bất kể server đang chậm hay nghẽn (giống người dùng Internet thật); ngược lại, <strong>mô hình đóng (closed model)</strong> (dùng ở Demo 1 để chạy kiểm tra khói nhanh và Demo 3 để so nhánh định tuyến đối tác vs hộp cát) giữ cố định <code>N</code> người dùng ảo, mỗi người chờ phản hồi xong mới gửi tiếp — nên khi server chậm lại, máy phát tải cũng tự chậm theo và có thể che giấu lỗi quá tải hay độ trễ đuôi (hiện tượng <strong>coordinated omission</strong>, sẽ học kỹ ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-5-coordinated-omission">Bài 1.5</a> và <a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-2-mo-dong">Bài 2.2</a>). Demo 2 bắt buộc dùng mô hình mở để quá tải thực sự dồn ứ và thử lửa nút dừng:</p>
<ul>
  <li><strong>Lượt A (Trước — chạy mù, không nút dừng):</strong> cứ đẩy hết cả 4 bậc bất chấp tỉ lệ lỗi và độ trễ.</li>
  <li><strong>Lượt B (Sau — có nút dừng tự động):</strong> soi cửa sổ trượt mỗi 400 ms và cắt tải ngay lập tức nếu <code>tỉ lệ lỗi &gt; 5%</code> <strong>HOẶC</strong> <code>p95 &gt; 250 ms</code>.</li>
</ul>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-0-2-an-toan/02-nut-dung-khan-cap.mjs (trích lõi — bản đầy đủ ở chay/perf-0-2-an-toan/)</span>
<span class="tok-comment">// Bên trong vòng lặp phát tải mô hình mở (kiểm tra cửa sổ 400 ms ngay phía máy phát tải):</span>
const now = performance.now();
if (useKillSwitch &amp;&amp; now - lastCheck &gt;= 400 &amp;&amp; winTotal &gt;= 20) {
  const errPct = (winErr / winTotal) * 100;
  const sortedWin = [...winLat].sort((a, b) =&gt; a - b);
  const winP95 = pct(sortedWin, 95);
  lastCheck = now;
  winTotal = 0; winErr = 0; winLat = [];
  if (errPct &gt; maxErrPct || winP95 &gt; maxP95Ms) {
    aborted = true;
    abortReason = &#39;step=&#39; + step.rps + &#39; RPS -&gt; err=&#39; + errPct.toFixed(1) + &#39;%, p95=&#39; + winP95.toFixed(0) + &#39;ms&#39;;
    break; <span class="tok-comment">// Cắt ngay lập tức phía máy phát, không phụ thuộc server đang ngộp</span>
  }
}</code></pre>

<p>Kết quả đo thật trên máy soạn (macOS arm64, Node v26.8.1, một lần chạy — số trên máy bạn sẽ khác):</p>

<div class="out">=== DEMO 2: BLIND RAMP (NO KILL SWITCH) VS AUTOMATED KILL SWITCH ===
Env: darwin arm64 | Node v26.8.1 | Target 127.0.0.1:19722
Model: open arrival rate (steps: 60 -&gt; 120 -&gt; 240 -&gt; 360 RPS)
Kill-switch rule (Run B): abort immediately if 400ms window err &gt; 5% OR p95 &gt; 250ms

mode                      | time_s | sent | err_503 | err_% |  p95_ms |  p99_ms | peak_q | stopped_early
--------------------------+--------+------+---------+-------+---------+---------+--------+--------------
A. Blind (no kill switch) |   6.43 | 1176 |     797 |  67.8 |   405.9 |   406.8 |     17 | NO
B. With kill switch       |   3.23 |  313 |      60 |  19.2 |   316.2 |   406.6 |     17 | YES

Kill-switch trigger detail: step=240 RPS -&gt; err=73.8% (limit 5%), p95=181ms (limit 250ms)
Impact cut: avoided 737 HTTP 503 errors (797 -&gt; 60) and saved 3.20s of overload</div>

<p>Hãy đọc kỹ hai phát hiện rất giá trị ngay trong bảng số thật vừa đo:</p>
<ol>
  <li><strong>Giảm mạnh bán kính ảnh hưởng:</strong> Lượt B giảm tới <strong>92,5%</strong> số lỗi quá tải (từ <strong>797</strong> xuống còn <strong>60</strong> lỗi HTTP 503), không hề bước sang bậc phá hoại <code>360 RPS</code>, và trả máy chủ về trạng thái rảnh sớm hơn <strong>3,20 giây</strong> — trong khi bạn VẪN thu được tín hiệu kỹ thuật quan trọng: nút dừng kích hoạt ở bậc <code>240 RPS</code> sau khi bậc <code>120 RPS</code> đã chạy qua, <strong>gợi ý điểm gãy nằm trên 120 RPS</strong> (vì đây mới là một lần chạy nhanh với các bậc nhảy lớn, bạn vẫn cần lặp lại nhiều lần và đo các bậc nhỏ hơn — ví dụ 140, 160, 180 RPS — trước khi kết luận ngưỡng chịu tải chính xác).</li>
  <li><strong>Nhìn kỹ dòng kích hoạt nút dừng:</strong> <code>err=73.8% (limit 5%), p95=181ms (limit 250ms)</code>. Vì sao <code>p95</code> cửa sổ chỉ có <strong>181 ms</strong> (vẫn thấp hơn ngưỡng 250 ms!) trong khi 73,8% request đang lỗi? Hai yếu tố xảy ra cùng lúc: hàng đợi ở bậc 240 RPS mới bắt đầu hình thành trong cửa sổ 400 ms đầu tiên, và các lỗi HTTP <code>503</code> trả rất nhanh (~1–5 ms) chiếm gần ba phần tư đầu tập mẫu. Dù vẫn còn khoảng 26% request thành công chạy chậm và <code>p95</code> của cả cửa sổ rơi vào nhóm này, <strong>lỗi nhanh pha loãng phân phối, nên p95 của cả cửa sổ thấp hơn p95 của riêng các request thành công; vì vậy bắt buộc phải có luật dừng theo tỉ lệ lỗi</strong>. Đồng thời nhớ hai nguyên tắc đo đạc (học sâu ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-1-do-tre">Bài 1.1</a>): phân vị (percentile) không cộng hay lấy trung bình được giữa các cửa sổ, và cửa sổ 400 ms chỉ có tối thiểu 20 mẫu (<code>&gt;= 20</code>) nên rất nhiễu — đó là lý do công cụ thực tế như k6 dùng khoảng đánh giá dài hơn (ví dụ <code>delayAbortEval: &#39;10s&#39;</code>).</li>
</ol>

<p>Khi dùng Grafana k6 (bắt đầu từ <a href="/courses/performance-load-testing/learn?lessonSlug=perf-3-3-threshold">Bài 3.3</a>), bạn bật chính cơ chế nút dừng tự động này bằng cờ <code>abortOnFail: true</code> trên <strong>cả hai</strong> chỉ số tỉ lệ lỗi và độ trễ:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Cấu hình nút dừng tự động tương đương trong Grafana k6 (thresholds + abortOnFail)</span>
<span class="tok-comment">// (Đoạn này không chạy trong bài — cần cài k6; hành vi tương đương đã chạy và đo thật ở Demo 2 phía trên)</span>
import http from &#39;k6/http&#39;;

export const options = {
  thresholds: {
    http_req_failed: [{ threshold: &#39;rate&lt;0.05&#39;, abortOnFail: true, delayAbortEval: &#39;10s&#39; }],
    http_req_duration: [{ threshold: &#39;p(95)&lt;250&#39;, abortOnFail: true, delayAbortEval: &#39;10s&#39; }],
  },
};

export default function () {
  http.get(&#39;https://staging-api.labflow.internal/api/bookings&#39;);
}</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — chỉ đặt nút dừng theo độ trễ p95 mà quên tỉ lệ lỗi, hoặc đặt công tắc dừng bên trong chính server đang bị đo.</strong> Lỗi trả nhanh (<code>500</code>/<code>502</code>/<code>503</code>/<code>429</code>) thường chỉ mất 1–5 ms và làm pha loãng phân phối độ trễ, khiến p95 gộp của cả cửa sổ thấp hơn p95 thực của các request thành công như Demo 2 vừa cho thấy. Luôn kẹp <em>cả</em> tỉ lệ lỗi lẫn độ trễ trong <code>abortOnFail</code>, và giữ sẵn đường cắt tải ngoài băng (<code>Ctrl+C</code>, nút huỷ CI hoặc máy phát tải riêng).</p></div>

<h3>3. Đọc điều khoản trước khi nổ súng: Cloudflare, cloud lớn và VPS dùng chung</h3>
<p>Ngay cả khi bạn sở hữu tên miền và mã nguồn, gói tin từ máy phát tải hiếm khi chạy trên sợi cáp quang riêng của bạn. Hãy nhìn kiến trúc thật của <strong>cuongthai.com</strong> — một request phải đi qua nhiều nhà cung cấp hạ tầng trung gian trước khi chạm tới Express:</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Máy phát tải</span><span class="lz-v">Laptop, CI runner hay VPS phát tải riêng. Chính nhà mạng/nhà cung cấp của máy phát cũng có luật chống lạm dụng băng thông ra (outbound abuse).</span></div>
<div class="lz-layer"><span class="lz-k">Biên Cloudflare (Edge)</span><span class="lz-v">Proxy + WAF (tường lửa ứng dụng web) + DDoS Managed Rules + Rate Limiting + ngưỡng chờ phản hồi mặc định khoảng 125 giây (HTTP 524; gói Enterprise chỉnh được — xem tài liệu hiện hành của Cloudflare). Một IP bắn dồn dập dễ bị nhận diện là HTTP flood.</span></div>
<div class="lz-layer"><span class="lz-k">Mạng nhà cung cấp VPS / Cloud</span><span class="lz-v">Máy vật lý dùng chung CPU hypervisor và card mạng. Bắn lưu lượng lớn kéo dài dễ dính bóp băng thông "hàng xóm ồn ào" (noisy neighbor) hoặc nhận ticket cảnh báo lạm dụng.</span></div>
<div class="lz-layer"><span class="lz-k">nginx + Docker (VPS 6 GB)</span><span class="lz-v">Reverse proxy của bạn (<code>limit_req</code>, <code>limit_conn</code>), Next.js, Express, PostgreSQL, Redis. Trên một VPS duy nhất, đo tải production còn tranh RAM/đĩa trực tiếp với PostgreSQL.</span></div>
</div>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/nginx/learn?lessonSlug=nginx-7-1-limit-req">Nginx 7.1 — limit_req</a>, <a href="/courses/api-design/learn?lessonSlug=api-5-3-rate-limit">API Design 5.3 — Giới hạn tần suất</a> và <a href="/courses/cloud-aws/learn?lessonSlug=aws-5-5-waf-ddos">Cloud AWS 5.5 — WAF, Shield và DDoS</a>: bạn đã biết cơ chế bộ giới hạn tần suất trả HTTP <code>429</code> và cách WAF chặn lũ request. Ở đây ta đi sâu vào góc <strong>điều khoản &amp; thực thi load test</strong>: chuyện gì xảy ra khi chính bài đo tải của bạn đâm vào các lớp phòng thủ đó, và vì sao bắn qua proxy dùng chung khi chưa đọc điều khoản thường khiến bạn đo nhầm trang chặn thay vì đo app của mình.</p></div>

<p>Điều khoản của các nhà cung cấp thay đổi theo từng thời kỳ, nên đừng bao giờ nghe truyền miệng từ bài viết cũ — hãy luôn đọc <strong>chính sách sử dụng hợp lệ (Acceptable Use Policy — AUP) và hướng dẫn kiểm thử tải hiện hành chính thức</strong> của nhà cung cấp trước khi chạy. Bảng dưới đây tóm tắt những thứ dễ vướng ở ba tầng hạ tầng phổ biến:</p>

<table>
<thead>
<tr><th>Tầng hạ tầng</th><th>Điều gì dễ bị kích hoạt khi đo tải không báo trước</th><th>Cần kiểm tra &amp; làm gì TRƯỚC khi chạy</th></tr>
</thead>
<tbody>
<tr>
  <td><strong>Cloudflare (CDN / WAF / Proxy)</strong></td>
  <td>Bộ luật DDoS Managed Rules, Bot Fight Mode hoặc WAF Rate Limiting có thể bật thử thách (<code>403</code>/JS challenge) hoặc chặn IP máy phát tải; request chạy lâu đụng ngưỡng chờ phản hồi mặc định khoảng 125 giây (HTTP <code>524</code>; gói Enterprise chỉnh được — xem tài liệu hiện hành).</td>
  <td>Đọc điều khoản và hướng dẫn kiểm thử tải hiện hành của Cloudflare. Để săn nút thắt backend, hãy đo trực tiếp một máy gốc staging tách riêng (khoá tường lửa chỉ cho IP máy phát tải) thay vì nã đạn qua proxy dùng chung. Nếu cần kiểm tra quy tắc cache biên (Ch 9), giữ tải vừa phải, liên hệ hỗ trợ nếu dùng gói doanh nghiệp, và không bao giờ mở lỗ hổng bỏ qua WAF vĩnh viễn.</td>
</tr>
<tr>
  <td><strong>Cloud lớn (AWS, GCP, Azure)</strong></td>
  <td>Các bài mô phỏng tấn công DDoS/lũ mạng cỡ lớn thường bị cấm nếu không xin phép trước; lưu lượng băng thông ra (egress) hoặc autoscale tăng đột biến có thể tạo hoá đơn bất ngờ.</td>
  <td>Đọc chính sách kiểm thử xâm nhập / mô phỏng sự kiện (Penetration / Simulated Event Policy) hiện hành của hãng cloud (ví dụ AWS phân tách rõ phần được tự kiểm thử trên tài nguyên của mình với phần mô phỏng DDoS bị cấm). Đặt cảnh báo chi phí, đặt trần số máy autoscale, và đặt máy phát tải trong cùng VPC/region staging để tránh cước băng thông liên vùng.</td>
</tr>
<tr>
  <td><strong>Nhà cung cấp VPS dùng chung</strong></td>
  <td>Tranh chấp CPU trên máy chủ vật lý (noisy neighbor — hàng xóm ồn ào), chạm trần băng thông, hoặc hệ thống chống lạm dụng tự động gắn cờ lưu lượng bất thường là tấn công/bị tấn công (có nguy cơ bị tạm khoá VPS).</td>
  <td>Đọc Acceptable Use Policy của hãng VPS. Tuyệt đối không dùng VPS thuê để bắn tải sang máy chủ ngoài. Tách staging sang VPS riêng (hoặc Docker Compose cục bộ) để bài đo không làm nghẽn hay khiến OOM killer giết PostgreSQL đang chạy thật.</td>
</tr>
</tbody>
</table>

<div class="note-ct"><p><strong>Ghi chú kiến trúc thật từ cuongthai.com:</strong> Vì <code>cuongthai.com</code> chạy chung Next.js, Express, PostgreSQL và Redis trong Docker Compose trên <strong>một VPS 6 GB duy nhất</strong> phía sau Cloudflare (nơi một lần build Next.js song song từng bị hệ điều hành giết vì hết RAM — <code>exit 137</code> — và bộ đệm build phình 7,6 GB trên đúng ổ đĩa chứa PostgreSQL), việc chạy stress test hay breakpoint test thẳng lên VPS production sẽ có nguy cơ làm chết PostgreSQL thật và khiến độc giả thật gặp lỗi quá thời gian chờ mặc định của Cloudflare (HTTP <code>524</code>, mặc định khoảng 125 giây ở gói tiêu chuẩn; gói Enterprise chỉnh được — xem tài liệu hiện hành). Do đó mọi bài đo tải cho kiến trúc này phải chạy trên lab cục bộ hoặc một máy staging riêng trước.</p></div>

<h3>4. Cấm địa của mọi bài load test: API bên thứ ba (thanh toán, LLM, email, lưu trữ thật)</h3>
<p>Hãy hình dung cảnh đào tạo nhân viên thu ngân mới tập quét 500 sản phẩm/phút nhưng lại quẹt <strong>thẻ tín dụng thật của khách hàng</strong> thay vì mã vạch tập huấn. Dù máy tính tiền là của bạn, mỗi lượt quẹt lại gọi sang ngân hàng thật: trừ tiền thật, kích hoạt hệ thống chống gian lận và làm khoá luôn tài khoản cửa hàng. Trong hệ thống backend, có bốn nhóm API bên thứ ba là <strong>vùng cấm tuyệt đối</strong> khi chạy load test:</p>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Cổng thanh toán (VNPay, MoMo, Stripe)</div><div class="lz-nsub">Nguy cơ tạo giao dịch/trừ tiền thật, đụng giới hạn tần suất gắt và bị khoá tài khoản đối tác do nghi gian lận. Luôn chuyển sang stub cục bộ giữ đúng độ trễ khi load test (ngay cả sandbox của cổng thanh toán cũng có giới hạn tần suất thấp). Sẽ học kỹ tích hợp thanh toán ở <a href="/courses/online-payments">Online Payments</a>.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Cổng LLM &amp; AI (OpenAI, Anthropic, Gemini)</div><div class="lz-nsub">Tính tiền theo token bùng nổ ngay ở mức 100 RPS (nhất là vòng lặp agent có token ẩn/token suy luận), chưa kể đụng trần TPM/RPM và ăn HTTP 429 tức thì. Luôn cô lập bằng stub khi load test và luôn đặt trần chi phí ngày.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Dịch vụ Email &amp; SMS/OTP</div><div class="lz-nsub">Bắn hàng nghìn email/SMS tới địa chỉ giả gây tỉ lệ trả lại (bounce) khổng lồ, phá hỏng uy tín tên miền gửi thư và khiến nhà cung cấp khoá tài khoản. Luôn dùng hộp cát cục bộ (Mailpit/stub) trong môi trường test. Sẽ học kỹ ở <a href="/courses/email-infrastructure">Email Infrastructure</a>.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Kho lưu trữ thật (Cloudflare R2 / AWS S3)</div><div class="lz-nsub">Dùng khoá thật khi đo tải sẽ xả rác hàng nghìn tệp giả vào bucket production, có nguy cơ ghi đè dữ liệu người dùng và đội chi phí thao tác ghi. Luôn buộc staging/test trỏ sang bucket hộp cát riêng hoặc stub cục bộ.</div></div></div>
</div>

<div class="note-ct"><p><strong>Sự cố hay gặp ngoài đời:</strong> Chạy dev/test từ máy cá nhân nhưng để sót khoá Cloudflare R2 thật khiến rác test đổ thẳng lên <strong>bucket production</strong> (phải dọn tay<strong></strong>); cùng đợt đó, một lượt chạy tự động gửi <strong>email báo cáo thật</strong> ra ngoài và gây hàng chục thư bị trả về (bounce) tới các địa chỉ giả. Cách sửa triệt để: xây cơ chế <strong>hộp cát (sandbox) lưu trữ + email</strong> tự động bật mỗi khi không phải production (bắt buộc trong môi trường test). Ở mảng AI, <code>cuongthai.com</code> cũng đặt trần token theo người/ngày, trần tiền theo ngày hai mức (mức mềm cắt việc chạy nền, mức cứng cắt tất cả) và mặc định TẮT tác vụ AI chạy nền — ngoài ra từng có lần suýt ghi nhầm lỗi <code>Upstream stream ended without a terminal response event</code> thành "model hỏng" trước khi phát hiện nguyên nhân thật là do có phép đo tải khác đang chạy chồng.</p></div>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/testing/learn?lessonSlug=tst-3-1-phan-loai">Testing 3.1 — Stub, mock, spy, fake</a>, <a href="/courses/llm-apps/learn?lessonSlug=llm-6-2-uoc-luong-chi-phi">LLM Apps 6.2 — Ước lượng và đặt trần chi phí</a> và <a href="/courses/background-jobs/learn?lessonSlug=job-5-2-rate-limit">Background Jobs 5.2 — Hàng đợi giới hạn tần suất cho API bên thứ ba</a>: bạn đã biết stub là gì và cách khống chế chi phí LLM. Ở bài này có thêm <strong>chi tiết sống còn của load testing</strong>: khi thay API bên thứ ba bằng stub để đo tải, <em>đừng</em> cho stub trả về trong 0 ms! Hãy cho stub giữ <strong>độ trễ mô phỏng sát thực tế</strong> (vd 18 ms hoặc p50/p95 thật của đối tác) để socket, độ đồng thời và connection pool của backend vẫn chịu áp lực giữ kết nối như ngoài đời — trong khi số request gửi ra ngoài bằng <strong>0</strong>.</p></div>

<h4>Demo 3 (chạy thật): Bắn vào cổng đối tác có giới hạn tần suất vs Hộp cát cục bộ giữ đúng độ trễ</h4>
<p>Demo 3 chạy 100% cục bộ trên <code>127.0.0.1</code> qua ba cổng nên hoàn toàn an toàn: LabFlow API (<code>:19723</code>) gọi sang một trong hai đích — hoặc cổng giả lập API bên thứ ba (<code>:19724</code>, giới hạn 20 req/giây và tính phí mô phỏng <code>$0.005</code>/lượt), hoặc hộp cát cục bộ giữ độ trễ thật (<code>:19725</code>, độ trễ 18 ms, phí <code>$0.00</code>, không chặn 429). Ta bơm 240 request mô hình đóng (<code>c = 12</code>) cho từng chế độ:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-0-2-an-toan/03-hop-cat-ben-thu-ba.mjs (trích lõi — bản đầy đủ ở chay/perf-0-2-an-toan/)</span>
<span class="tok-comment">// Chốt chặn lúc khởi động app khuyến nghị cho Express / Spring Boot của bạn:</span>
function assertSafeThirdPartyConfig(env) {
  if (env.NODE_ENV !== &#39;production&#39; &amp;&amp; env.SANDBOX_MODE !== &#39;true&#39;) {
    throw new Error(&#39;REFUSED TO START: non-production must enable SANDBOX_MODE=true for payment/LLM/email/R2&#39;);
  }
}

<span class="tok-comment">// Hộp cát cục bộ giữ độ trễ thật (:19725): giữ thời gian chờ 18 ms, tốn $0, không bao giờ ăn 429</span>
const sandboxServer = http.createServer((req, res) =&gt; {
  if (req.url === &#39;/charge-and-notify&#39;) {
    sandboxCalls++;
    setTimeout(() =&gt; {
      res.writeHead(200, { &#39;content-type&#39;: &#39;application/json&#39;, &#39;x-sandbox&#39;: &#39;true&#39; });
      res.end(JSON.stringify({ receipt: &#39;SANDBOX-&#39; + sandboxCalls, billed: 0 }));
    }, 18);
  }
});</code></pre>

<p>Kết quả đo thật trên máy soạn (macOS arm64, Node v26.8.1, một lần chạy, 100% cục bộ trên <code>127.0.0.1</code> — máy bạn sẽ cho số khác):</p>

<div class="out">=== DEMO 3: THIRD-PARTY VENDOR API VS LATENCY-REALISTIC SANDBOX STUB ===
Env: darwin arm64 | Node v26.8.1
Local topology: App :19723 -&gt; Vendor-Sim :19724 (20 req/s cap, $0.005/call) OR Sandbox :19725 (18ms stub, $0)
Load: closed model, c=12, 240 requests per mode (100% local on 127.0.0.1)

mode                          |    rps | ok_200 | fail_502 | p50_ms | p95_ms | p99_ms | vendor_calls | vendor_429 | fake_cost
------------------------------+--------+--------+----------+--------+--------+--------+--------------+------------+----------
A. Live vendor (UNSAFE)       | 1456.5 |     20 |      220 |    6.1 |   24.2 |   30.1 |          240 |        220 |     $0.10
B. Local sandbox stub (SAFE)  |  468.4 |    240 |        0 |   21.2 |   37.6 |   65.9 |            0 |          0 |     $0.00

Sandbox stub intercepted 240 calls locally (0 real external requests, 0 vendor 429s, $0.00 spent).</div>

<p>Hãy soi kỹ cái bẫy tinh vi lộ ra qua hai dòng số trên:</p>
<ul>
  <li><strong>Chế độ A trông "nhanh gấp 3 lần" — nhưng là số đo hoàn toàn rác:</strong> Chế độ A in ra <strong>1.456,5 RPS</strong> và <code>p50 = 6,1 ms</code> CHỈ VÌ 220 trên 240 request đâm sầm vào tường 20 req/giây của đối tác, bị từ chối HTTP <code>429</code> ngay lập tức, khiến LabFlow trả lỗi <code>502</code> siêu nhanh! Không chỉ làm sai lệch toàn bộ kết quả đo vì đang đo tường 429 của đối tác, Chế độ A còn làm rò 240 lượt gọi ra ngoài và phát sinh cước mô phỏng (<code>$0.10</code> chỉ cho 20 lượt lọt qua — nhân lên 50.000 request trong bài đo 10 phút là đủ nhận hoá đơn đau ví hoặc bị khoá API key).</li>
  <li><strong>Chế độ B đo đúng năng lực app của chính bạn một cách an toàn:</strong> Nhờ hộp cát cục bộ giữ độ trễ 18 ms, LabFlow gửi <strong>0</strong> lượt gọi ra đối tác, tốn <strong>$0.00</strong>, dính <strong>0</strong> lỗi <code>429</code>, trả đủ <code>240/240</code> mã <code>200</code>, và cho ra số đo thực chất dưới áp lực giữ kết nối đồng thời thật (<code>468,4 RPS</code>, <code>p50 = 21,2 ms</code>, <code>p95 = 37,6 ms</code>, <code>p99 = 65,9 ms</code>).</li>
</ul>

<p><em>Lưu ý phương pháp đo:</em> Demo 3 dùng mô hình tải đóng (<code>c = 12</code> luồng chờ phản hồi rồi mới gửi tiếp) chỉ để đối chiếu gọn nhẹ hai nhánh định tuyến (đối tác vs hộp cát). Vì mô hình đóng tự hãm tốc độ khi độ trễ tăng — có thể che giấu quá tải và chậm đuôi do <strong>coordinated omission</strong> (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-5-coordinated-omission">Bài 1.5</a>) — sang <a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-2-mo-dong">Bài 2.2</a> và <a href="/courses/performance-load-testing/learn?lessonSlug=perf-4-1-executor">Chương 4</a> bạn sẽ ghép hộp cát giữ độ trễ này với <strong>mô hình tải mở</strong>.</p>

<h3>5. "Nếu… thì sao?" và góc kẻ xấu lợi dụng đường tắt của quy trình load test</h3>
<p><strong>Nếu… thì sao?</strong> Thử đặt mình vào ba đường tắt rất hay gặp lúc cận deadline đồ án nhóm hoặc sprint thực tập:</p>
<ul>
  <li><strong>Nếu bạn chép nguyên tệp <code>.env</code> từ production sang staging cho "đỡ mất công cấu hình lại"?</strong> Ngay giây đầu tiên bật load test, staging sẽ ghi rác vào CSDL hoặc bucket R2 thật, bắn hàng nghìn email xác thực ra ngoài và đốt sạch hạn mức LLM — lặp lại đúng sự cố hay gặp.</li>
  <li><strong>Nếu bạn tắt tạm Cloudflare WAF hoặc <code>limit_req</code> của nginx trên toàn trang để chạy bài đo rồi quên bật lại?</strong> Trang production sẽ đứng trần trụi cho tới khi có người nhớ ra — hoặc cho tới khi bot tấn công quét thấy trước.</li>
  <li><strong>Nếu hai thành viên cùng chạy test tải chồng lên nhau mà không báo trước?</strong> Y như sự cố phép đo chạy chồng gây lỗi <code>Upstream stream ended without a terminal response event</code> trên <code>cuongthai.com</code>, cả đội sẽ mất hàng giờ đi săn "lỗi ma" hoặc bật báo động sự cố giả.</li>
</ul>

<p><strong>Góc kẻ xấu — khai thác chính lỗ hổng mở ra để phục vụ load test:</strong></p>
<ul>
  <li><strong>Giả mạo header bỏ qua bảo vệ (bypass header):</strong> Một số đội viết luật ở Cloudflare WAF hoặc middleware Express rằng "nếu request có header <code>X-Load-Test: true</code> thì bỏ qua rate limit và bot check". Chỉ cần chuỗi bí mật đó lọt vào repo, log hay tệp HAR, bất kỳ kẻ xấu nào cũng gắn đúng header ấy để xuyên thủng toàn bộ lớp giới hạn tần suất với chi phí bằng 0.</li>
  <li><strong>Lộ IP gốc (origin IP) khi mở cổng đo trực tiếp:</strong> Nếu bạn tạm mở cổng 80/443 trên tường lửa VPS ra toàn Internet (<code>0.0.0.0/0</code>) để laptop bắn thẳng vào nginx bỏ qua Cloudflare, các máy quét tự động sẽ thu thập IP gốc đó trong vài phút — về sau kẻ tấn công DDoS sẽ đánh thẳng vào VPS, vô hiệu hoá tấm khiên Cloudflare.</li>
</ul>

<p><strong>Cách phòng thủ:</strong></p>
<ul>
  <li>Không bao giờ dùng mỗi một header tĩnh để bỏ qua WAF hay rate limit; mọi ngoại lệ tạm thời phải khoá chặt theo <strong>đúng IP nguồn</strong> (hoặc chứng chỉ mTLS) và gắn <strong>hạn hết hiệu lực theo mã phiếu</strong> để gỡ ngay sau khung giờ đo.</li>
  <li>Khi đo trực tiếp máy gốc staging, tường lửa VPS chỉ cho phép duy nhất IP máy phát tải — tuyệt đối không mở <code>0.0.0.0/0</code>.</li>
  <li>Cài chốt kiểm lúc khởi động app (như <code>assertSafeThirdPartyConfig</code> ở Demo 3) để môi trường không phải production tự từ chối khởi chạy nếu lưu trữ, email, thanh toán hoặc LLM chưa trỏ về hộp cát. Bạn có thể đọc thêm về tự gây DoS trong mã ở <a href="/courses/web-security/learn?lessonSlug=sec-6-4-redos">Web Security 6.4</a>, và sẽ học sâu về khoá IP gốc cùng xử lý sự cố ở <a href="/courses/ddos-protection">DDoS Protection</a> và <a href="/courses/incident-response">Incident Response</a>.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — tạo luật bỏ qua WAF vĩnh viễn bằng header <code>X-Load-Test: secret</code> hoặc để staging dùng chung khoá API bên thứ ba của production.</strong> Một đường tắt để "đo cho tiện" có thể biến bài test định kỳ thành sự cố mất tiền/rác dữ liệu thật, hoặc để lại một cửa hậu vĩnh viễn vượt qua lớp chống lạm dụng của hệ thống.</p></div>

<h3>Ở công ty làm thế nào</h3>
<p>Ở các đội ngũ kỹ thuật bài bản (từ dự án outsourcing ở doanh nghiệp lớn tới công ty sản phẩm có lưu lượng cao), mọi bài load test vượt quá mức smoke test cục bộ đều đi qua một nghi thức gọn nhẹ nhưng kỷ luật:</p>
<ol>
  <li><strong>Kế hoạch Load Test 1 trang (ticket/RFC) có tech lead duyệt:</strong> Ghi rõ môi trường mục tiêu (mặc định staging), danh sách endpoint, bộ tài khoản test riêng (không dùng tài khoản khách thật — xem <a href="/courses/performance-load-testing/learn?lessonSlug=perf-3-5-auth-data">Bài 3.5</a>), trần RPS, tiêu chí đạt/không đạt lấy từ SLO (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-4-tieu-chi">Bài 2.4</a>), và xác nhận thanh toán/LLM/email/lưu trữ đã trỏ vào hộp cát.</li>
  <li><strong>Báo trước trên kênh vận hành (ví dụ <code>#ops-announce</code>):</strong> Đăng trước ít nhất 24 giờ với bài đo staging định kỳ (và báo sớm nhiều ngày kèm duyệt quản lý nếu đo production giờ thấp điểm): <em>"Load test PERF-104 trên staging-api, 02:00–02:30 UTC, trần 300 RPS từ IP x.x.x.x, người chạy @khanh, tự dừng nếu 5xx &gt; 2% hoặc p95 &gt; 300 ms."</em></li>
  <li><strong>Tự động hoá hai tầng trong CI:</strong> Mỗi PR chỉ chạy <strong>smoke perf test</strong> rất nhẹ trên container tạm cô lập (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-4-5-ci">Bài 4.5</a>); bài đo đầy đủ hoặc ngâm dài (soak test) chạy theo lịch ngoài giờ trên staging tách riêng, mở sẵn bảng chỉ số và bật <code>abortOnFail: true</code>.</li>
  <li><strong>Dọn sạch và đối chiếu sau khi đo:</strong> Xong bài đo thì dọn dữ liệu test sinh ra, gỡ ngay mọi ngoại lệ tường lửa/WAF tạm thời, và xác nhận 0 lượt gọi lọt sang đối tác bên ngoài. Quy trình diễn tập vận hành ngày cao điểm trên production sẽ được đào sâu thêm ở <a href="/courses/van-hanh-he-thong-lon">Vận hành hệ thống lớn</a>.</li>
</ol>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ul>
  <li><strong>Intern / Fresher:</strong> <em>"Sếp nhờ em đo tải cho API của team trước khi release. Em cần kiểm tra những gì TRƯỚC KHI chạy k6 hay ApacheBench?"</em><br>
    <strong>Trả lời mẫu:</strong> Thứ nhất, xác nhận đúng mục tiêu staging hoặc local được phép đo (tuyệt đối không bắn nhầm production và không bắn hệ thống bên ngoài khi chưa có văn bản đồng ý). Thứ hai, chắc chắn mọi API bên thứ ba (thanh toán, LLM, email, bucket lưu trữ thật) đã chuyển sang hộp cát giữ độ trễ thật. Thứ ba, báo trước khung giờ và trần RPS cho cả đội, đồng thời cài sẵn ngưỡng tự dừng cho cả tỉ lệ lỗi lẫn p95 trước khi bấm chạy.<br>
    <strong>Câu hỏi đào sâu "vì sao":</strong> <em>"Sao không đo nhanh 30 giây trên production giờ nghỉ trưa để lấy số thật luôn?"</em> → Giờ trưa thường là giờ cao điểm; chỉ 30 giây quá tải cũng đủ làm cạn pool PostgreSQL, trả 5xx cho khách thật hoặc làm bẩn dữ liệu/hoá đơn thật.<br>
    <strong>Lỗi hay gặp:</strong> Nhảy thẳng vào lệnh công cụ (<code>k6 run -u 100</code>) mà không nhắc tới cô lập môi trường, sự đồng ý, hộp cát bên thứ ba hay tiêu chí dừng.</li>
  <li><strong>Junior (1–2 năm):</strong> <em>"Khi đo tải trên staging, endpoint thanh toán bất ngờ đạt 1.500 RPS và p50 = 5 ms — nhanh bất thường — trong khi đang gọi cổng thanh toán/email bên thứ ba. Khả năng cao chuyện gì vừa xảy ra?"</em><br>
    <strong>Trả lời mẫu:</strong> Nhiều khả năng bài đo đã đụng tường giới hạn tần suất (HTTP 429) hoặc bị đối tác chặn, khiến API trả lỗi nhanh (502/500) trong vài mili-giây làm RPS vọt cao ảo và p50 tụt thấp giả tạo. Em sẽ dừng bài đo ngay, kiểm tra tỉ lệ lỗi và mã trạng thái từ phía đối tác, rồi thay đầu gọi đối tác bằng một stub cục bộ có độ trễ sát thực tế để đo đúng năng lực backend mà không bị khoá tài khoản hay tốn tiền.<br>
    <strong>Câu hỏi đào sâu "vì sao":</strong> <em>"Tại sao stub cục bộ nên ngủ 20–100 ms thay vì trả về trong 0 ms?"</em> → Stub 0 ms giấu sạch thời gian giữ socket, worker và connection pool trong lúc chờ I/O mạng, khiến kết quả đo lạc quan giả tạo.<br>
    <strong>Lỗi hay gặp:</strong> Vội báo cáo kết quả "1.500 RPS" mà không nhìn cột tỉ lệ lỗi và không nhận ra mình đang nã tải vào máy chủ đối tác.</li>
  <li><strong>Mid (2–3 năm):</strong> <em>"Staging đi qua Cloudflare cứ bị chặn 403/429 lúc chạy k6. Có bạn đề xuất thêm luật WAF bỏ qua kiểm tra nếu có header <code>X-Load-Test: true</code>. Cách này có rủi ro gì và bạn sẽ xử lý ra sao?"</em><br>
    <strong>Trả lời mẫu:</strong> Luật bỏ qua dựa trên header tĩnh là lỗ hổng bảo mật lớn: bất kỳ ai đoán hoặc lấy được chuỗi header đó đều có thể xuyên qua WAF và rate limit. Thay vào đó, để tìm nút thắt backend em sẽ đo trực tiếp máy gốc staging qua mạng riêng hoặc tường lửa chỉ mở đúng IP máy phát tải; nếu bắt buộc đo xuyên qua Cloudflare, em kiểm tra điều khoản hiện hành của Cloudflare, khoá ngoại lệ tạm thời chặt theo IP nguồn riêng + mTLS/token, và gỡ ngay sau khung giờ đo.<br>
    <strong>Câu hỏi đào sâu "vì sao":</strong> <em>"Sao không mở tạm cổng 443 VPS ra 0.0.0.0/0 cho tiện?"</em> → Bot quét Internet sẽ ghi lại IP gốc chỉ sau vài phút, khiến lớp bảo vệ DDoS của Cloudflare về sau bị vượt qua cho tới khi bạn đổi IP VPS.<br>
    <strong>Lỗi hay gặp:</strong> Tắt thẳng Cloudflare WAF hay rate limit toàn cục và coi đó là thao tác bình thường.</li>
  <li><strong>Senior (3+ năm):</strong> <em>"Nếu staging không đủ lớn để mô phỏng quy mô flash sale và bắt buộc phải kiểm chứng trên production, bạn thiết kế quy trình an toàn thế nào?"</em><br>
    <strong>Trả lời mẫu:</strong> Tổ chức như một buổi diễn tập có kiểm soát (game day): có văn bản phạm vi và duyệt của quản lý/SRE; chạy ở khung giờ thấp điểm nhất; cô lập dữ liệu bằng cờ tài khoản giả lập (synthetic tenant) và bẻ mọi tác dụng phụ bên ngoài (thanh toán, email, thông báo, LLM) sang hộp cát giữ độ trễ; rà trước điều khoản và hạn mức cloud/CDN; tăng tải từng bậc nhỏ song song với bảng chỉ số mở trực tiếp; lắp nút dừng tự động kép (cả tỉ lệ lỗi lẫn độ trễ) cộng công tắc cắt tải ngoài băng độc lập với hệ thống đích; và bố trí sẵn kỹ sư trực cùng sổ tay lùi/cắt tải.<br>
    <strong>Câu hỏi đào sâu "vì sao":</strong> <em>"Vì sao nút dừng bắt buộc phải nằm ngoài băng (out-of-band)?"</em> → Như sự cố Meta 2021 cho thấy, khi mục tiêu hoặc mạng đích bão hoà, mọi công cụ điều khiển dùng chung đường đó đều tê liệt đúng lúc cần dừng khẩn cấp.<br>
    <strong>Lỗi hay gặp:</strong> Dựa vào cảm tính "ngồi nhìn Grafana thấy chậm thì bấm Ctrl+C" mà không có ngưỡng tự dừng, cô lập dữ liệu test hay quy trình cắt tải đã diễn tập.</li>
</ul>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
  <li><strong>Chạy Demo 1 và bổ sung chốt kiểm (Node 22+, không cần cài gói):</strong> Chạy lệnh <code>node chay/perf-0-2-an-toan/01-cong-chan-muc-tieu.mjs</code>. Xác nhận Case A, B và C đều trả <code>allowed=false</code> và chỉ Case D chạy smoke run 200 request. Sau đó trên một bản sao của tệp, thêm Case E truyền <code>ticketId</code> rỗng (<code>&#39;&#39;</code>) hoặc sai định dạng (<code>&#39;TEST-1&#39;</code>) và xác nhận Chốt 2 chặn ngay với <code>MISSING_TICKET</code> trước khi mở bất kỳ kết nối nào.</li>
  <li><strong>Chạy Demo 2 và tinh chỉnh nút dừng khẩn cấp:</strong> Chạy lệnh <code>node chay/perf-0-2-an-toan/02-nut-dung-khan-cap.mjs</code>. Ghi lại số lỗi HTTP <code>503</code> mà Lượt B tránh được so với Lượt A, và lưu ý rằng một lần chạy tăng bậc thưa duy nhất mới chỉ gợi ý điểm gãy nằm trên <code>120 RPS</code>. Trên một bản sao của tệp, siết <code>maxErrPct</code> từ <code>5</code> xuống <code>2</code> và <code>maxP95Ms</code> từ <code>250</code> xuống <code>150</code> (có thể thêm các bậc nhỏ hơn như <code>150</code> và <code>180 RPS</code> rồi chạy lặp lại 2–3 lần), sau đó đối chiếu <code>time_s</code>, <code>sent</code> và <code>err_503</code> giữa các lần chạy để kiểm chứng cả hiệu quả nút dừng lẫn độ biến thiên giữa các lượt đo.</li>
  <li><strong>Chạy Demo 3 và tự chứng minh vì sao stub phải có độ trễ:</strong> Chạy lệnh <code>node chay/perf-0-2-an-toan/03-hop-cat-ben-thu-ba.mjs</code>. Ghi lại <code>rps</code>, <code>ok_200</code>, <code>fail_502</code>, <code>p50_ms</code> và <code>vendor_429</code> của Chế độ A vs Chế độ B. Sau đó trên bản sao của tệp, đổi độ trễ hộp cát từ <code>18</code> ms thành <code>0</code> ms rồi chạy lại — quan sát RPS tăng ảo mạnh thế nào khi quên mô phỏng độ trễ đối tác, từ đó hiểu vì sao mock 0 ms giấu mất lỗi đồng thời.</li>
  <li><strong>Soạn Thông báo Load Test 5 dòng cho dự án xuyên suốt của bạn (LabFlow hoặc đề tài bạn chọn):</strong> Viết một mẫu thông báo đủ 5 trường bắt buộc (đúng URL local/staging, khung giờ, trần RPS/thời lượng, người phụ trách và ngưỡng dừng kép cho cả tỉ lệ lỗi + p95). Giữ mẫu này để dùng lại trong bài Lab Mốc dự án 0 ở Bài 0.4.</li>
</ol>
<p><strong>Đạt khi:</strong> Bạn có output chạy thật trên máy mình cho cả ba kịch bản, chụp/ghi lại được Case E bị chặn bởi <code>MISSING_TICKET</code>, bảng so sánh giảm lỗi 503 ở Demo 2, sự chênh lệch giữa stub 18 ms và 0 ms ở Demo 3, cùng mẫu Thông báo Load Test 5 dòng cho dự án của bạn.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">DoS (Tấn công từ chối dịch vụ)</span><span class="v">Làm ngập tài nguyên khiến người dùng thật không truy cập được; trên đường mạng, đo tải trái phép trông y hệt DoS.</span></div>
<div class="kv"><span class="k">Staging (Môi trường tiền phát hành)</span><span class="v">Bản sao tách biệt của hệ thống production dùng để đo tải và kiểm thử an toàn mà không chạm người dùng thật.</span></div>
<div class="kv"><span class="k">Kill switch (Nút dừng khẩn cấp)</span><span class="v">Cơ chế tự động hoặc thủ công cắt phát tải ngay lập tức khi tỉ lệ lỗi hoặc độ trễ vượt ngưỡng an toàn.</span></div>
<div class="kv"><span class="k">Out-of-band control (Điều khiển ngoài băng)</span><span class="v">Kênh điều khiển độc lập với hệ thống bị đo để vẫn dừng/phục hồi được ngay cả khi mục tiêu đã đơ hẳn.</span></div>
<div class="kv"><span class="k">Target allow-list (Danh sách đích cho phép)</span><span class="v">Danh sách host được phép bắn tải kiểm ngay trong mã nguồn trước khi mở socket, chặn nhầm production.</span></div>
<div class="kv"><span class="k">Blast radius (Bán kính ảnh hưởng)</span><span class="v">Phạm vi tối đa người dùng, dịch vụ, dữ liệu hoặc ngân sách có thể bị ảnh hưởng nếu phép đo gặp trục trặc.</span></div>
<div class="kv"><span class="k">Noisy neighbor (Hàng xóm ồn ào)</span><span class="v">Khách thuê chung máy vật lý VPS/cloud dùng quá tải CPU/đĩa/mạng làm ảnh hưởng người khác và dính giới hạn nhà cung cấp.</span></div>
<div class="kv"><span class="k">Latency-realistic sandbox stub (Hộp cát giữ độ trễ thật)</span><span class="v">Máy chủ giả lập cục bộ thay thế API bên thứ ba, giữ đúng thời gian chờ nhưng tốn $0, không gửi email và không ăn 429.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Trên đường mạng, load test và tấn công DoS gửi cùng một kiểu gói tin — chỉ đo tải hệ thống của chính bạn hoặc có văn bản đồng ý ghi rõ mục tiêu, khung giờ, trần tải, người chạy và ngưỡng dừng.</li>
  <li>Biến luật an toàn thành mã chạy thật: allow-list tên miền, kiểm mã phiếu duyệt và bắt tay <code>/healthz</code> chặn lỗi gõ nhầm URL hay lệch production trước khi gói tin rời máy (Demo 1).</li>
  <li>Đi đúng bậc thang môi trường (local → staging → production giờ thấp điểm là phương án cuối), và luôn trang bị nút dừng ngoài băng theo dõi <strong>cả</strong> tỉ lệ lỗi lẫn độ trễ (Demo 2) — lỗi trả nhanh có thể đánh lừa ngưỡng chỉ nhìn độ trễ.</li>
  <li>Đọc điều khoản sử dụng hợp lệ hiện hành của Cloudflare, nhà cung cấp cloud và VPS trước khi phát tải, đồng thời tuyệt đối không mở luật bỏ qua WAF vĩnh viễn bằng header tĩnh.</li>
  <li>Không bao giờ bắn load test vào API bên thứ ba thật (thanh toán, LLM, email/SMS, R2/S3 production); luôn thay bằng hộp cát cục bộ giữ độ trễ sát thực tế và cài chốt chặn khi khởi động app (Demo 3).</li>
  <li>Bước tiếp theo: khi đã nắm chắc luật chơi an toàn, hãy dựng trọn bộ phòng lab đo tải cục bộ (hệ thống mục tiêu, máy phát tải tách riêng, bảng chỉ số và thư mục <code>cong-cu/</code>) ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-3-cai-lab">Bài 0.3 — Dựng lab</a>.</li>
</ul>

<a class="link-card" href="https://engineering.fb.com/2021/10/05/networking-traffic/outage-details/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Meta Engineering — Chi tiết sự cố ngày 04/10/2021</span><span class="lc-sub">Báo cáo chính thức cho thấy một lệnh đánh giá dung lượng vượt qua công cụ audit bị lỗi và làm tê liệt chính công cụ phục hồi dùng chung mạng.</span></span>
</a>
<a class="link-card" href="https://grafana.com/docs/k6/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Grafana k6</span><span class="lc-sub">Tài liệu gốc về threshold, nút dừng abortOnFail, scenario và chạy an toàn trong CI sẽ dùng từ Chương 3 trở đi.</span></span>
</a>
<a class="link-card" href="https://docs.aws.amazon.com/wellarchitected/latest/reliability-pillar/welcome.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">AWS Well-Architected — Trụ cột Độ tin cậy (Reliability Pillar)</span><span class="lc-sub">Hướng dẫn chính thức về diễn tập an toàn (game day), giới hạn bán kính ảnh hưởng và thực hành kiểm thử tải trên cloud.</span></span>
</a>
<a class="link-card" href="https://principlesofchaos.org/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Principles of Chaos Engineering</span><span class="lc-sub">Các nguyên tắc cô đọng về thu nhỏ bán kính ảnh hưởng, kiểm chứng trạng thái ổn định và dừng thí nghiệm an toàn.</span></span>
</a>
<a class="link-card" href="https://sre.google/workbook/alerting-on-slos/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Google SRE Workbook — Cảnh báo dựa trên SLO</span><span class="lc-sub">Cách các đội vận hành định nghĩa ngân sách lỗi và cảnh báo đốt nhanh làm tiêu chí dừng khách quan khi kiểm thử có kiểm soát.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/postmortem-culture/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book — Văn hoá hậu kiểm (Postmortem Culture)</span><span class="lc-sub">Cách đội ngũ biến những sự cố an toàn (như bắn nhầm production hay rò dữ liệu test) thành rào chắn kỹ thuật vĩnh viễn.</span></span>
</a>
</div>
`,
    },
    {
      title: "0.3 — Building the lab: a target stack, a load machine and dashboards|||0.3 — Dựng lab: hệ thống mục tiêu, máy phát tải và bảng số liệu",
      slug: "perf-0-3-cai-lab",
      type: "LESSON",
      isFreePreview: true,
      description: "Dựng phòng lab đo hiệu năng tái lập được gồm Docker Compose (nginx, Express/Spring Boot, PostgreSQL, Redis), máy phát tải tách riêng, k6 + Prometheus + Grafana, bộ cong-cu/pg-tam.mjs và redis-tam.mjs chạy thật, dữ liệu mẫu 200.000 dòng và biên bản lần đo.",
      content: `
<div class="ml-en">
<span class="eyebrow">Section 0 · Lesson 0.3 · Building a reproducible performance lab</span>
<h2>A reliable benchmark needs three separate rooms: a realistic target stack, an isolated load generator, and live dashboards</h2>
<p class="lead">You cannot measure how fast a car climbs a hill if the stopwatch sits on the accelerator pedal and the test track is only ten meters long. In this lesson you will design the three-zone lab architecture used across industry (Docker Compose target stack, isolated load generator, and k6 + Prometheus + Grafana dashboards), build the exact local <code>cong-cu/</code> harness used by every hands-on demo in Chapters 1–14, and run three real local experiments proving why separation, production-scale datasets (200,000 rows in our local demo), and automated run manifests turn guesses into trustworthy numbers.</p>

<h3>1. The three-zone lab architecture (and why putting everything on one box makes numbers lie)</h3>
<p>Picture an <strong>athletic treadmill test</strong> in a sports clinic. The runner sprints on the treadmill (the system being tested), a coach stands beside the belt with a stopwatch and adjusts the speed (the load generator), and a wall monitor graphs heart rate and oxygen intake in real time (the observability stack). Now imagine forcing the coach and the heavy wall monitor onto the <em>same treadmill belt</em> right behind the runner. When the belt slows down or trips, you no longer know whether the runner ran out of breath or the coach bumped into their heels.</p>
<p>Load testing suffers from the exact same physical interference. When you run <code>k6</code> (or <code>ab</code>, or a Node load script), <code>Prometheus</code>, <code>Grafana</code>, <code>PostgreSQL</code>, and your API on the same narrow CPU pool, the load generator steals CPU cycles, memory bandwidth, and loopback/ephemeral sockets from the very server it is trying to measure. A proper performance lab therefore splits responsibilities into <strong>three isolated zones</strong>:</p>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Zone 1 — System Under Test (SUT)</div><div class="lz-nsub"><code>nginx</code> → <code>Express / Spring Boot</code> → <code>PostgreSQL</code> + <code>Redis</code>. Strictly capped CPU and RAM limits (matching your real VPS or staging slice) so bottlenecks appear predictably instead of borrowing 12 host cores.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Zone 2 — Isolated Load Generator</div><div class="lz-nsub"><code>k6</code>, <code>ab</code>, or a Node load script on a <strong>separate host</strong> (or at minimum a separate OS process / pinned CPU cores when learning on one laptop). Never shares the SUT&#39;s container quota or event loop.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Zone 3 — Observability &amp; Dashboards</div><div class="lz-nsub"><code>Prometheus</code> scrapes <code>/metrics</code> and ingests live k6 results; <code>Grafana</code> overlays client latency on top of server CPU, event loop lag, and DB stats on one timeline without taxing the SUT.</div></div></div>
</div>

<div class="note-ct"><p><strong>Real lesson from cuongthai.com:</strong> <code>cuongthai.com</code> runs <code>Cloudflare → nginx → Docker Compose</code> on a single 6 GB RAM VPS. Earlier, building Next.js images directly on that same VPS caused parallel builds to collide with live containers: the Linux OOM killer terminated processes with <code>exit 137</code>, and Docker build cache swelled to 7.6 GB on the exact same disk holding PostgreSQL. The fix was moving builds off the VPS onto a separate build machine so the VPS only pulls and swaps containers. Running a heavy load generator on the same VPS you are benchmarking recreates that exact resource-contention failure.</p></div>

<h4>Demo 1 (real run): Measuring how co-locating the load generator distorts the exact same API</h4>
<p>Demo 1 below requires <strong>zero external packages</strong> (Node 22+) and benchmarks the <strong>exact same HTTP API handler</strong> on <code>127.0.0.1:19731</code> under three setups: (A) server and load generator sharing one Node.js process (the classic quick-script mistake), (B) server isolated in a dedicated child process on a clean host, and (C) server in a separate process while 10 background CPU workers compete for the same host (simulating k6 + Prometheus + Grafana + browser tabs sharing one box with the SUT):</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-0-3-cai-lab/01-tach-may-phat-tai.mjs (core excerpt — full script in chay/perf-0-3-cai-lab/)</span>
<span class="tok-comment">// Runs with zero external packages on Node 22+: node chay/perf-0-3-cai-lab/01-tach-may-phat-tai.mjs</span>
const TOTAL = 2400;
const CONC = 16;
const NOISE_WORKERS = Math.max(4, os.cpus().length);

<span class="tok-comment">// Track Event Loop Utilization (ELU) via performance.eventLoopUtilization() on BOTH server and generator,</span>
<span class="tok-comment">// and subtract monitorEventLoopDelay({ resolution: 1 })&#39;s ~1.2–1.4 ms idle timer floor for net lag.</span>
<span class="tok-comment">// Mode A: Target HTTP server and load generator share the SAME Node.js event loop</span>
const sameSrv = await startSameProcessServer();
await runClosedLoad(PORT, { total: 300, concurrency: CONC, generatorCpuWork: true }); <span class="tok-comment">// warm-up</span>
await httpGetJson(PORT, '/metrics-reset');
const a = await runClosedLoad(PORT, { total: TOTAL, concurrency: CONC, generatorCpuWork: true });

<span class="tok-comment">// Mode B: Target HTTP server runs in an isolated child process on a quiet host</span>
const child = await startChildServer();
await runClosedLoad(PORT, { total: 300, concurrency: CONC, generatorCpuWork: true }); <span class="tok-comment">// warm-up</span>
await httpGetJson(PORT, '/metrics-reset');
const b = await runClosedLoad(PORT, { total: TOTAL, concurrency: CONC, generatorCpuWork: true });

<span class="tok-comment">// Mode C: Isolated child server, but host CPU is contested by noisy neighbors</span>
const noise = spawnNoiseWorkers(NOISE_WORKERS);
await httpGetJson(PORT, '/metrics-reset');
const c = await runClosedLoad(PORT, { total: TOTAL, concurrency: CONC, generatorCpuWork: true });</code></pre>

<p>Real output measured on the authoring machine (macOS arm64, 10 CPUs, Node v26.8.1, one run — numbers on your machine will differ; note that this comparison uses a <strong>closed workload model</strong> with <code>c=16</code> workers strictly for apples-to-apples relative comparison across topologies):</p>

<div class="out">=== DEMO 1: TACH MAY PHAT TAI KHOI HE THONG MUC TIEU (SUT) ===
Env: darwin arm64 | 10 CPU | Node v26.8.1 | 127.0.0.1:19731
Workload: closed model (c=16, n=2400 req/che do sau warm-up 300 req), cung 1 code API

[A. Chung tien trinh (SAI)]      rps=14865.9 | p50= 0.89ms | p95= 1.67ms | p99= 4.12ms | srv_elu=100.0% | gen_elu=100.0% | net_lag=0.71ms | err=0
[B. Tach tien trinh (SACH)]      rps=27866.6 | p50= 0.47ms | p95= 1.09ms | p99= 1.63ms | srv_elu= 95.5% | gen_elu= 98.0% | net_lag=0.00ms | err=0
[C. Chung may tranh CPU (10w)]   rps=17934.7 | p50= 0.66ms | p95= 1.95ms | p99= 2.74ms | srv_elu= 90.1% | gen_elu= 93.9% | net_lag=0.60ms | err=0</div>

<p>Read those three rows closely — <strong>not a single line of API code changed</strong> between A, B, and C (note first that every row below has <code>gen_elu &gt; 90%</code>, so read the percentages as <em>relative educational distortion</em>, not valid server capacity — explained in the last bullet):</p>
<ul>
  <li><strong>A vs B (same process vs separate process):</strong> in this demo run, putting the generator inside the target process cut measured throughput by <strong>46.7%</strong> (<code>27,866.6 → 14,865.9 RPS</code>), nearly doubled median latency (<code>0.47 → 0.89 ms</code>), pushed <code>p99</code> up <strong>2.5×</strong> (<code>1.63 → 4.12 ms</code>), and pinned event-loop utilization at <code>100.0%</code> because client and server fought over the exact same Node.js event loop.</li>
  <li><strong>C vs B (clean host vs contended host):</strong> even with separate OS processes, CPU contention from 10 background workers dropped measured RPS in this demo by <strong>35.6%</strong> relative to Mode B (<code>27,866.6 → 17,934.7 RPS</code>), pushed <code>p95</code> from <code>1.09 → 1.95 ms</code> and <code>p99</code> from <code>1.63 → 2.74 ms</code>, and lifted net event-loop lag above the idle floor from <code>0.00 → 0.60 ms</code>.</li>
  <li><strong>How to measure Node.js event-loop pressure accurately:</strong> never trust raw <code>monitorEventLoopDelay({ resolution: 1 })</code> numbers on their own — the API includes its own <code>1 ms</code> sampling interval plus OS timer jitter (~<code>1.2–1.4 ms</code> even on a completely idle loop). Subtract the idle floor to estimate net lag (<code>net_lag ≈ 0.0–0.7 ms</code> above), and rely primarily on <code>performance.eventLoopUtilization()</code> (<code>ELU</code>, 0%–100%), which directly reports what fraction of time the event loop spent busy rather than idle.</li>
  <li><strong>Generator saturation across all three modes (<code>gen_elu = 100.0% / 98.0% / 93.9%</code>):</strong> check the <code>gen_elu</code> column against the <strong>70–80% invalidity rule</strong> below — not just Mode B, but <em>all three modes</em> sit deep inside load-generator saturation (<code>100.0%</code> in A, <code>98.0%</code> in B, and <code>93.9%</code> in C). Because the single-threaded Node.js load generator is already saturated in all three modes, the percentages above (<code>46.7%</code> and <code>35.6%</code>) only show <strong>relative orders of magnitude in an educational demo, not true server capacity</strong>. To measure actual server capacity cleanly, split the load generator across multiple OS processes/machines or use a multi-threaded native generator such as <code>k6</code> or <code>wrk</code> while keeping generator CPU under 70–80%.</li>
</ul>

<div class="callout warn"><p><strong>Two mandatory run rules before recording any benchmark (never skip):</strong> (1) <strong>Always run a warm-up pass and discard its metrics</strong> (e.g., 300 requests in a micro-demo, or 30–60 seconds in staging) so JIT compilers (V8/JVM), TCP connection pools, and caches stabilize before measurement starts. (2) <strong>Always monitor the load generator&#39;s own CPU, ELU, file descriptors (<code>ulimit -n</code>), and ephemeral ports:</strong> if load-generator CPU/ELU exceeds <strong>70–80%</strong> (as in all three modes of Demo 1 above, where <code>gen_elu</code> hit <code>93.9%–100.0%</code>) or sockets/FDs saturate, <strong>the benchmark result is invalid as a server-capacity measurement</strong> because you are measuring the generator&#39;s bottleneck rather than the SUT&#39;s capacity. Scale out the generator (split across multiple OS processes/hosts, or use multi-threaded <code>k6</code>/<code>wrk</code>) before trusting the ceiling.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Trap — "I ran k6 on my laptop while Chrome had 40 tabs open and Docker had no CPU caps, so my API handles 4,000 RPS."</strong> That single run breaks two rules at once: without container CPU/RAM limits, your API borrows all host cores (giving fake rosy capacity numbers you will never see on a 2-vCPU VPS), while background apps and the co-located k6 binary inject random <code>p99</code> spikes that disappear or shift every time you re-run. Cap SUT containers explicitly, close heavy desktop apps, and treat single-laptop benchmarks strictly as <strong>relative before/after comparisons</strong> — never as production capacity guarantees.</p></div>

<h3>2. The target stack with Docker Compose: nginx + Express/Spring Boot + PostgreSQL + Redis</h3>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/docker/learn?lessonSlug=dk-9-1-file-dau-tien">Docker 9.1 — Your first Compose file</a>, <a href="/courses/docker/learn?lessonSlug=dk-10-1-ban-ve">Docker 10.1 — Architecture of a real stack</a>, <a href="/courses/docker/learn?lessonSlug=dk-2-5-gioi-han-restart">Docker 2.5 — Limits, restart policies and healthchecks</a>, and <a href="/courses/deploy-vps/learn?lessonSlug=deploy-13-1-compose-tren-vps">Deploy to VPS 13.1 — Compose on a VPS</a>: you already know how to wire containers, networks, and healthchecks. Here we focus on the <strong>performance-lab additions</strong> that turn an ordinary dev Compose file into a repeatable benchmark target: pinned image versions (never <code>:latest</code>), strict CPU/RAM caps mimicking a real VPS, <code>pg_stat_statements</code> enabled at PostgreSQL boot, <code>nginx</code> upstream keep-alive, and a side-by-side Spring Boot profile.</p></div>

<p>Every request in our LabFlow (and <code>cuongthai.com</code>-style) target stack crosses four layers before returning a response. Knowing the exact stack makes it possible to measure <em>each layer</em> individually when latency climbs:</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Load Generator</span><span class="lz-v"><code>k6</code> or <code>ab</code> sends HTTP traffic to <code>http://127.0.0.1:8080</code> (never directly to internal DB/Redis ports).</span></div>
<div class="lz-layer"><span class="lz-k">nginx (:8080)</span><span class="lz-v">Reverse proxy with upstream <code>keepalive</code>, HTTP/1.1 connection reuse, and timing logs separating total <code>$request_time</code> from backend <code>$upstream_response_time</code>.</span></div>
<div class="lz-layer"><span class="lz-k">API (:3000 / :8080)</span><span class="lz-v"><strong>Express / Node.js 22</strong> (<code>api:3000</code>, default, <code>1.0 CPU / 512 MB</code>, <code>/metrics</code>) or <strong>Spring Boot / Java 21</strong> (<code>api-spring:8080</code> added via <code>--profile spring</code>, <code>1.0 CPU / 768 MB</code>, <code>/actuator/prometheus</code>).</span></div>
<div class="lz-layer"><span class="lz-k">Redis (:6379) &amp; PostgreSQL (:5432)</span><span class="lz-v"><code>Redis 7</code> for hot-path caching (capped memory) and <code>PostgreSQL 16</code> with <code>pg_stat_statements</code> enabled and 200,000+ seeded rows.</span></div>
</div>

<p>Now write <code>docker-compose.lab.yml</code> for your own machine. You get the requirements and hints, not the finished file. Three choices keep the lab safe and repeatable: (1) every published port binds strictly to <code>127.0.0.1</code> so nothing leaks to LAN/Internet, (2) every image uses a pinned version tag rather than <code>:latest</code>, and (3) both <code>api-spring</code> and <code>k6</code> sit behind Compose <code>profiles</code> so you start only what you need:</p>

<ul>
  <li><code>docker compose -f docker-compose.lab.yml config</code> prints no error.</li>
  <li>After <code>up -d</code>, <code>docker compose -f docker-compose.lab.yml ps</code> shows <code>healthy</code> for the API, PostgreSQL and Redis.</li>
  <li><code>curl -i http://127.0.0.1:8080/api/rooms</code> answers <code>200</code> through nginx.</li>
  <li>Every published port starts with <code>127.0.0.1</code>. Every image has a fixed version. Every container has a CPU and a memory limit.</li>
  <li><code>SELECT count(*) FROM pg_stat_statements;</code> works in the lab database.</li>
</ul>
<details><summary><strong>Hint 1 of 3 — how to think</strong></summary>
<ul>
  <li>List the containers in the order in which they must be ready.</li>
  <li>For each container, ask who needs to reach it: your browser, or only other containers? Only the first group needs a port.</li>
  <li>Which tools do you not need all the time? A profile keeps them off.</li>
</ul>
</details>

<details><summary><strong>Hint 2 of 3 — APIs and lessons to reread</strong></summary>
<p>Use <code>healthcheck</code>, <code>depends_on</code> with <code>condition: service_healthy</code>, <code>cpus</code>, <code>mem_limit</code> and <code>profiles</code>. For PostgreSQL look up <code>shared_preload_libraries</code>; for Redis <code>--maxmemory</code> and <code>--maxmemory-policy</code>; for Prometheus <code>--web.enable-remote-write-receiver</code>. Read <a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-5-moi-truong">Lesson 2.5</a> on making the lab similar to production.</p>
</details>

<details><summary><strong>Hint 3 of 3 — code frame with TODOs</strong></summary>
<pre><code class="language-yaml"><span class="tok-comment"># docker-compose.lab.yml — frame</span>
services:
  nginx:
    image: nginx:1.27-alpine
    cpus: "0.5"
    mem_limit: 128m
    ports: [] <span class="tok-comment"># TODO 1: port 8080 of your machine only, not of the whole network</span>
    volumes:
      - ./nginx.conf:/etc/nginx/nginx.conf:ro
    depends_on: {} <span class="tok-comment"># TODO 2: wait until the API is healthy, not only started</span>

  api:
    build: ./labflow-express
    cpus: null <span class="tok-comment"># TODO 3: the limits of the server you want to imitate</span>
    mem_limit: null <span class="tok-comment"># TODO 3</span>
    environment:
      NODE_ENV: production
      PORT: "3000"
      DATABASE_URL: null <span class="tok-comment"># TODO 4: which host name do containers use for PostgreSQL?</span>
      REDIS_URL: null <span class="tok-comment"># TODO 4</span>
    healthcheck: null <span class="tok-comment"># TODO 5: call /healthz from inside the container</span>

  postgres:
    image: postgres:16-alpine
    environment:
      POSTGRES_USER: labflow
      POSTGRES_PASSWORD: labflow
      POSTGRES_DB: labflow
    volumes:
      - ./init-pg.sql:/docker-entrypoint-initdb.d/01-extensions.sql:ro
    command: [] <span class="tok-comment"># TODO 6: load pg_stat_statements when the server starts</span>
    healthcheck: null <span class="tok-comment"># TODO 5</span>

  <span class="tok-comment"># TODO 7: redis with a memory limit and an eviction policy, and no disk writes</span>
  <span class="tok-comment"># TODO 8: prometheus. Which flag lets it accept data pushed by k6?</span>
  <span class="tok-comment"># TODO 9: grafana on 127.0.0.1:3001</span>
  <span class="tok-comment"># TODO 10: api-spring, only started with the profile spring</span>

  k6:
    profiles: ["loadgen"]
    image: grafana/k6:0.54.0
    volumes:
      - ./k6:/scripts:ro
    environment:
      BASE_URL: null <span class="tok-comment"># TODO 11: what does 127.0.0.1 mean inside this container?</span>
      K6_PROMETHEUS_RW_SERVER_URL: null <span class="tok-comment"># TODO 11</span>
      K6_PROMETHEUS_RW_TREND_STATS: null <span class="tok-comment"># TODO 12: p50, p95 and p99</span>
    command: ["run", "-o", "experimental-prometheus-rw", "/scripts/lab-smoke.js"]</code></pre>
</details>

<p><em>(The stack was not run while writing this lesson. Demos 1, 2 and 3 below run PostgreSQL, Redis, HTTP and <code>/metrics</code> for real without Docker.)</em> Three details are easy to forget:</p>
<ul>
  <li><strong>Enabling <code>pg_stat_statements</code> completely:</strong> passing <code>shared_preload_libraries=pg_stat_statements</code> only loads the shared library into memory — Panel 5 will stay empty until you create the extension inside the database. Put a single line <code>CREATE EXTENSION IF NOT EXISTS pg_stat_statements;</code> in <code>./init-pg.sql</code> (PostgreSQL runs scripts in <code>/docker-entrypoint-initdb.d/</code> on a fresh data volume; on an existing database, run that <code>CREATE EXTENSION</code> statement manually once via <code>psql</code>).</li>
  <li><strong>Running <code>k6</code> via Compose and why it needs <code>BASE_URL=http://nginx:80</code> + <code>K6_PROMETHEUS_RW_TREND_STATS</code>:</strong> because <code>k6</code> is gated behind <code>profiles: ["loadgen"]</code>, invoke it on demand with <code>docker compose -f docker-compose.lab.yml --profile loadgen run --rm k6</code> (or <code>docker compose --profile loadgen run --rm k6</code> if the file is named <code>docker-compose.yml</code>). Inside the <code>k6</code> container, <code>127.0.0.1</code> refers to the <code>k6</code> container itself and would fail with <code>connection refused</code>; setting <code>BASE_URL=http://nginx:80</code> routes over Docker&#39;s internal network, while running <code>k6</code> from your host defaults to <code>http://127.0.0.1:8080</code>. Meanwhile, <code>K6_PROMETHEUS_RW_TREND_STATS="p(50),p(95),p(99)"</code> ensures Prometheus receives all three percentiles rather than only <code>p(99)</code>.</li>
  <li><strong>How to actually switch traffic &amp; metrics to Spring Boot (<code>api-spring</code>):</strong> passing <code>--profile spring</code> only <em>adds</em> <code>api-spring</code> alongside <code>api</code> — it does <strong>not</strong> replace <code>api</code> automatically, because <code>nginx.conf</code> still points to <code>server api:3000</code> and <code>prometheus.yml</code> still scrapes <code>api:3000/metrics</code>. To route load and metrics through Spring Boot: (1) start it with <code>docker compose -f docker-compose.lab.yml --profile spring up -d</code> (and optionally stop Express with <code>docker compose -f docker-compose.lab.yml stop api</code> so Node.js is not sitting idle, or change <code>nginx.depends_on</code> to <code>api-spring</code>), (2) change the upstream in <code>nginx.conf</code> to <code>server api-spring:8080;</code> and restart <code>nginx</code>, and (3) point <code>prometheus.yml</code> to <code>metrics_path: /actuator/prometheus</code> and <code>targets: ["api-spring:8080"]</code> (or add a second scrape job), then restart <code>prometheus</code>. Give <code>api-spring</code> a <code>healthcheck</code> against <code>/actuator/health</code>, cap the JVM heap via <code>-XX:MaxRAMPercentage=75.0</code> instead of a hardcoded <code>-Xmx</code> (see <a href="/courses/performance-load-testing/learn?lessonSlug=perf-7-3-gc">Lesson 7.3</a>), and expose its metrics via Micrometer (already covered in <a href="/courses/spring-boot/learn?lessonSlug=sb-15-2-micrometer-prometheus">Spring Boot 15.2 — Metrics with Micrometer and Prometheus</a>).</li>
</ul>

<div class="callout warn"><p><strong>Single-laptop learning layout vs Zones 1–3 (and the Docker Desktop VM caveat):</strong> This layout puts <code>k6</code>, <code>prometheus</code>, and <code>grafana</code> on the same host as the SUT, which intentionally relaxes Zone 2/3 physical separation <strong>strictly for single-laptop learning convenience</strong>, partially offset by explicit <code>cpus</code>/<code>mem_limit</code> caps. For real capacity measurements (matching Zones 1–3 and the Senior interview standard below), run <code>k6</code> from a separate load-generator machine and host Prometheus/Grafana off the SUT. Also note that on <strong>macOS and Windows</strong>, Docker Desktop runs all containers inside a Linux VM — so container <code>cpus</code> and <code>mem_limit</code> caps slice out of <em>that VM&#39;s</em> configured budget (Settings → Resources), not raw host hardware. Ensure the VM budget exceeds the sum of your containers, and treat laptop Docker runs strictly as relative before/after comparisons.</p></div>

<p>Next to it, write a small <code>nginx.conf</code> that keeps upstream TCP connections alive and logs both total request time and backend response time (building on <a href="/courses/nginx/learn?lessonSlug=nginx-9-1-khoi-upstream">Nginx 9.1 — The upstream block</a> and <a href="/courses/nginx/learn?lessonSlug=nginx-10-1-log-mac-dinh-bo-sot">Nginx 10.1 — What default logs miss</a>; we will tune proxy buffers, compression, and timeouts under load in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-10-4-mang-nginx">Lesson 10.4</a>):</p>

<ul>
  <li><code>nginx -t</code> inside the container is green.</li>
  <li>Each log line shows two times: the total and the backend time.</li>
  <li>The connection to the API is reused under load.</li>
</ul>
<details><summary><strong>Hint 1 of 3 — how to think</strong></summary>
<ul>
  <li>Without keep-alive, what does nginx have to do before every single request?</li>
</ul>
</details>

<details><summary><strong>Hint 2 of 3 — APIs and lessons to reread</strong></summary>
<p>Use <code>log_format</code> with <code>$request_time</code> and <code>$upstream_response_time</code>, <code>keepalive</code> in the <code>upstream</code> block, <code>proxy_http_version</code> and an empty <code>Connection</code> header. <a href="/courses/performance-load-testing/learn?lessonSlug=perf-10-4-mang-nginx">Lesson 10.4</a> explains why.</p>
</details>

<details><summary><strong>Hint 3 of 3 — code frame with TODOs</strong></summary>
<pre><code class="language-nginx"><span class="tok-comment"># nginx.conf — frame</span>
events { worker_connections 2048; }

http {
  <span class="tok-comment"># TODO 1: a log format with the total time and the time of the backend</span>

  upstream labflow_api {
    <span class="tok-comment"># TODO 2: the API server, and how many idle connections to keep open</span>
  }

  server {
    listen 80;
    location / {
      <span class="tok-comment"># TODO 3: pass the request on. Which two settings are needed before keep-alive really works?</span>
    }
  }
}</code></pre>
</details>
<p><em>(Why <code>keepalive</code> and an empty <code>Connection</code> header prevent ephemeral-port exhaustion under load is examined in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-10-4-mang-nginx">Lesson 10.4</a>.)</em></p>

<h3>3. Live observability dashboards: k6 + Prometheus + Grafana</h3>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/observability-monitoring/learn?lessonSlug=obs-0-3-dung-moi-truong">Observability 0.3 — Building the measurement toolkit</a> and <a href="/courses/observability-monitoring/learn?lessonSlug=obs-10-1-danh-cho-ai">Observability 10.1 — Who is this dashboard for?</a>: you already know how Prometheus scrapes metrics and how Grafana displays panels. What changes in load testing is <strong>time-axis correlation</strong>: putting the load generator&#39;s view (RPS, client p95/p99, error rate) directly above the target system&#39;s internals (CPU, event loop lag, DB active connections) on the exact same timeline.</p></div>

<p>Why is a k6 terminal summary alone not enough? Because k6 only sees the <em>outside</em> of the restaurant ("customers waited 420 ms at 14:05"). It cannot tell you <em>which kitchen station stalled</em> at 14:05 — was it Node.js CPU, PostgreSQL locking, Redis evictions, or container CPU throttling? Streaming k6 metrics into Prometheus via Remote Write lets Grafana plot both sides together:</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">k6 pushes client metrics</span><span class="lz-d"><code>k6 run -o experimental-prometheus-rw</code> streams <code>http_req_duration</code>, VUs, and error rates to Prometheus every 5 seconds by default (configurable via <code>K6_PROMETHEUS_RW_PUSH_INTERVAL</code>).</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Prometheus scrapes SUT</span><span class="lz-d">Every 5 seconds, Prometheus pulls <code>/metrics</code> from Express/Spring Boot (plus optional Postgres/Redis/cAdvisor exporters).</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Grafana aligns both</span><span class="lz-d">One dashboard page places client p95 right above API event-loop lag, CPU usage, and DB query latency on the exact same timestamps.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Annotate start &amp; end</span><span class="lz-d">Mark the run ID and exact start/stop time so you can compare Run #1 (before fix) and Run #2 (after fix) side by side.</span></div>
</div>

<p>Configure Prometheus with a short 5-second scrape interval during short lab runs (production typically uses 15–30 seconds to save storage, but a 30-second interval misses a 20-second spike test!):</p>

<ul>
  <li><code>http://127.0.0.1:9090/targets</code> shows both jobs as <code>UP</code>.</li>
  <li>A new value arrives every 5 seconds.</li>
</ul>
<details><summary><strong>Hint 1 of 3 — how to think</strong></summary>
<ul>
  <li>Prometheus runs in a container too. Which name does it know for the API?</li>
</ul>
</details>

<details><summary><strong>Hint 2 of 3 — APIs and lessons to reread</strong></summary>
<p>Use <code>scrape_interval</code>, <code>metrics_path</code> and <code>static_configs.targets</code>. Read <a href="/courses/performance-load-testing/learn?lessonSlug=perf-4-4-xuat-so-lieu">Lesson 4.4</a> for the way from k6 to Prometheus.</p>
</details>

<details><summary><strong>Hint 3 of 3 — code frame with TODOs</strong></summary>
<pre><code class="language-yaml"><span class="tok-comment"># prometheus.yml — frame</span>
global:
  scrape_interval: null <span class="tok-comment"># TODO 1: short enough to see a spike of 20 seconds</span>

scrape_configs:
  - job_name: "labflow-api"
    metrics_path: /metrics
    static_configs:
      - targets: [] <span class="tok-comment"># TODO 2: the name of the service, not localhost</span>
  <span class="tok-comment"># TODO 3: a second job for Prometheus itself</span></code></pre>
</details>
<p><em>(Demo 3 below runs a real Node.js <code>/metrics</code> endpoint in the text format that Prometheus reads.)</em></p>

<p>Now write a tiny <code>k6</code> script (<code>k6/lab-smoke.js</code>) that verifies your entire lab pipeline (load generator → nginx → API → Prometheus → Grafana) before you ever run a heavy benchmark. We cover k6 scenarios, executors, and Prometheus streaming in full detail in Chapter 3 and <a href="/courses/performance-load-testing/learn?lessonSlug=perf-4-4-xuat-so-lieu">Lesson 4.4</a>:</p>

<ul>
  <li>The run lasts 30 seconds with 5 virtual users.</li>
  <li>k6 exits with code <code>0</code> when both thresholds pass. Set the p95 limit to 1 ms once: the exit code must change to <code>99</code>.</li>
  <li>The requests appear in Grafana with the tag <code>endpoint=list_rooms</code>.</li>
</ul>
<details><summary><strong>Hint 1 of 3 — how to think</strong></summary>
<ul>
  <li>This script does not measure capacity. It only answers: does every part of the line work?</li>
</ul>
</details>

<details><summary><strong>Hint 2 of 3 — APIs and lessons to reread</strong></summary>
<p>Use <code>http.get</code>, <code>check</code>, <code>sleep</code> and <code>thresholds</code>. Read <a href="/courses/performance-load-testing/learn?lessonSlug=perf-3-2-script-dau">Lesson 3.2</a> for the first script and <a href="/courses/performance-load-testing/learn?lessonSlug=perf-3-3-threshold">Lesson 3.3</a> for thresholds.</p>
</details>

<details><summary><strong>Hint 3 of 3 — code frame with TODOs</strong></summary>
<pre><code class="language-javascript"><span class="tok-comment">// k6/lab-smoke.js — frame</span>
import http from 'k6/http';
import { check, sleep } from 'k6';

const BASE_URL = __ENV.BASE_URL || 'http://127.0.0.1:8080';

export const options = {
  vus: 5,
  duration: '30s',
  thresholds: {
    <span class="tok-comment">// TODO 1: fewer than 1% failed requests</span>
    <span class="tok-comment">// TODO 2: p95 under your target</span>
  },
};

export default function () {
  <span class="tok-comment">// TODO 3: GET the list of rooms and give the request the tag endpoint=list_rooms</span>
  <span class="tok-comment">// TODO 4: check the status code</span>
  <span class="tok-comment">// TODO 5: a short pause, like a real person</span>
  throw new Error('TODO');
}</code></pre>
</details>

<h4>Common mistakes</h4>
<ul>
  <li>The k6 container calls <code>127.0.0.1</code> and gets <code>connection refused</code>. Inside a container that address is the container itself.</li>
  <li><code>pg_stat_statements</code> is loaded, but nobody ran <code>CREATE EXTENSION</code>. The panel stays empty.</li>
  <li>The p50 and p95 panels are empty, because k6 sends only p99 unless you ask for more.</li>
  <li>A port without <code>127.0.0.1</code> opens your test database to the whole network.</li>
</ul>
<p><em>(k6 was not run while writing this lesson. Demo 3 below sends load and checks a limit for real, with <code>ab</code>.)</em></p>

<p><strong>Your 1-page Grafana Lab Dashboard — 6 panels to pin from Day 1</strong> (we formalize these into USE, RED, and the Four Golden Signals in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-4-use-red">Lesson 1.4</a>):</p>
<table>
<thead>
<tr><th>Panel</th><th>Source</th><th>What sudden movement tells you immediately</th></tr>
</thead>
<tbody>
<tr><td><strong>1. Client RPS &amp; Active VUs</strong></td><td>k6 (Remote Write)</td><td>Confirms load actually ramped as planned — if RPS flattens while VUs climb, the SUT (or load generator) has hit saturation.</td></tr>
<tr><td><strong>2. Client Latency (p50 / p95 / p99)</strong></td><td>k6 (Remote Write)</td><td>Separates normal speed (<code>p50</code>) from tail-latency pain (<code>p99</code>); watch where the "knee" bends upward. <em>Note:</em> set <code>K6_PROMETHEUS_RW_TREND_STATS="p(50),p(95),p(99)"</code> — by default <code>experimental-prometheus-rw</code> only exports <code>p(99)</code>, leaving <code>p50</code>/<code>p95</code> panels blank.</td></tr>
<tr><td><strong>3. HTTP Error Rate (4xx / 5xx)</strong></td><td>k6 + nginx / API</td><td>Distinguishes client rejections (429 rate limits) from server collapse (502/503/504 timeouts).</td></tr>
<tr><td><strong>4. API CPU, RAM &amp; Event Loop / Threads</strong></td><td>API <code>/metrics</code></td><td>Shows whether Node.js event loop lag or JVM busy threads/GC pauses are causing the API itself to stall.</td></tr>
<tr><td><strong>5. PostgreSQL Connections &amp; Query Time</strong></td><td><code>pg_stat_statements</code> / exporter</td><td>Reveals pool exhaustion, lock waits, or one heavy query eating 80% of total DB execution time.</td></tr>
<tr><td><strong>6. Redis Hit Ratio &amp; Evictions</strong></td><td>Redis <code>INFO</code> / exporter</td><td>Verifies cache is warm and not evicting hot keys under memory pressure.</td></tr>
</tbody>
</table>

<h3>4. Lightweight lab harness without heavy Docker: creating the exact cong-cu/ folder on your machine</h3>
<p>Running full Docker Compose is ideal for whole-stack integration tests, but during Chapters 1–14 you will run dozens of focused 5-second experiments (testing index impact, connection pool sizes, Redis cache hits, replication lag, and profiling). Spinning up a brand-new, empty PostgreSQL cluster or Redis instance in under one second — and deleting all temporary files automatically on exit — makes every experiment fast and spotless.</p>
<p>Every hands-on demo in this course imports two tiny zero-magic helper modules from <code>cong-cu/pg-tam.mjs</code> and <code>cong-cu/redis-tam.mjs</code>. Because you do <strong>not</strong> start with those files on your laptop, create a folder named <code>cong-cu/</code> at the root of your lab workspace and save both files <strong>verbatim</strong> below (so later lessons never fail with <code>Cannot find module</code>).</p>

<h4>File 1: <code>cong-cu/pg-tam.mjs</code> (verbatim source)</h4>
<pre><code class="language-javascript">// cong-cu/pg-tam.mjs — bật một cụm PostgreSQL TẠM (chỉ TCP 127.0.0.1, không unix socket) cho demo, tắt + xoá khi xong. Dựng 06/12/2026.
//   import { batPgTam, taoReplica } from '../../cong-cu/pg-tam.mjs';
//   const pg = await batPgTam(19710);                                  // cổng TRONG dải của khoá; mặc định PostgreSQL 14 (bản trên PATH)
//   const pg18 = await batPgTam(19711, { phienBan: 18 });              // PostgreSQL 18 (bản ở /opt/homebrew/opt/postgresql@18/bin)
//   const pg2 = await batPgTam(19712, { conf: ['wal_level=replica', 'archive_mode=on', "archive_command='cp %p /duong/dan/%f'"] });
//   console.log(pg.psql('SELECT version();'));                         // chạy psql đồng bộ, trả stdout (đã trim); lỗi SQL ⇒ ném lỗi kèm stderr
//   pg.psql('…', { db: 'labflow' }) ; pg.chay('pgbench', ['-i', '-s', '5', 'postgres'])   // chạy công cụ cùng phiên bản (tự thêm -h/-p/-U)
//   const rep = await taoReplica(pg, 19713);                           // pg_basebackup -R ⇒ bản sao streaming chạy ở cổng 19713
//   … demo …
//   await rep.tat(); await pg.tat();                                   // LUÔN tắt (đặt trong finally) — tắt nhanh (SIGINT) rồi xoá thư mục dữ liệu
// Thư mục dữ liệu: &lt;thư mục làn&gt;/tmp/pg-&lt;cổng&gt;-&lt;ngẫu nhiên&gt;/ (giữ lại sau khi tắt nếu batPgTam(…, { giu: true })).
// pg.thuMuc = thư mục dữ liệu; pg.bin(ten) = đường dẫn tuyệt đối tới công cụ cùng phiên bản (pg_ctl, pg_basebackup, pg_upgrade, pgbench…).
// Người dùng siêu cấp: postgres, xác thực trust (CHỈ cho lab trên máy — production KHÔNG BAO GIỜ trust).
import { spawn, execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const LAN = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
// Thư mục chứa postgres/initdb/psql: biến môi trường PG_BIN (hoặc PG_BIN_14 / PG_BIN_18) thắng; không có thì thử thư mục Homebrew,
// cuối cùng hỏi &#96;pg_config --bindir&#96; của bản PostgreSQL trên PATH (Linux: /usr/lib/postgresql/&lt;bản&gt;/bin; Windows: …&#92;&#92;PostgreSQL&#92;&#92;&lt;bản&gt;&#92;&#92;bin).
function timBin(phienBan) {
  const env = process.env[&#96;PG_BIN_&#36;{phienBan}&#96;] || (phienBan === 14 || !phienBan ? process.env.PG_BIN : undefined);
  if (env) return env;
  const brew = &#96;/opt/homebrew/opt/postgresql@&#36;{phienBan}/bin&#96;;
  if (phienBan &amp;&amp; fs.existsSync(&#96;&#36;{brew}/postgres&#96;)) return brew;
  try { return execFileSync('pg_config', ['--bindir'], { encoding: 'utf8' }).trim(); } catch {}
  throw new Error(&#96;không tìm thấy PostgreSQL &#36;{phienBan ?? ''} — đặt PG_BIN=&lt;thư mục chứa postgres, initdb, psql&gt;&#96;);
}
const ngu = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));

function khoiDong(bin, thuMuc, port, conf) {
  const args = ['-D', thuMuc, '-p', String(port), '-c', 'listen_addresses=127.0.0.1', '-c', 'unix_socket_directories=', ...conf.flatMap((c) =&gt; ['-c', c])];
  const p = spawn(&#96;&#36;{bin}/postgres&#96;, args, { stdio: ['ignore', 'pipe', 'pipe'] });
  let log = ''; p.stdout.on('data', (d) =&gt; (log += d)); p.stderr.on('data', (d) =&gt; (log += d));
  return { p, log: () =&gt; log };
}
async function choSan(bin, port, tt) {
  const han = Date.now() + 20000;
  for (;;) {
    try { execFileSync(&#96;&#36;{bin}/pg_isready&#96;, ['-h', '127.0.0.1', '-p', String(port), '-q']); return; } catch {}
    if (/&#69;PERM|Operation not permitted/.test(tt.log())) { tt.p.kill('SIGINT'); throw new Error('Kết nối/khởi động PostgreSQL bị SANDBOX chặn (&#69;PERM) — không phải lỗi demo; chạy lệnh này ngoài sandbox rồi mới chép output'); }
    if (tt.p.exitCode !== null || Date.now() &gt; han) { tt.p.kill('SIGINT'); throw new Error('postgres không lên: ' + tt.log().slice(-600)); }
    await ngu(100);
  }
}
function vo(bin, thuMuc, port, tt, giu) {
  const coBan = ['-h', '127.0.0.1', '-p', String(port), '-U', 'postgres'];
  return {
    port, thuMuc, url: &#96;postgresql://postgres@127.0.0.1:&#36;{port}/postgres&#96;,
    bin: (ten) =&gt; &#96;&#36;{bin}/&#36;{ten}&#96;,
    log: () =&gt; tt.log(),
    psql(sql, { db = 'postgres', them = [] } = {}) {
      try { return execFileSync(&#96;&#36;{bin}/psql&#96;, [...coBan, '-X', '-q', '-A', '-t', '-v', 'ON_ERROR_STOP=1', ...them, '-d', db, '-c', sql], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim(); }
      catch (e) { throw new Error(&#96;psql lỗi: &#36;{String(e.stderr || e.message).trim()}&#96;); }
    },
    chay(ten, args = [], { coBanTruoc = true } = {}) {
      return execFileSync(&#96;&#36;{bin}/&#36;{ten}&#96;, coBanTruoc ? [...coBan, ...args] : args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
    },
    tat: () =&gt; new Promise((r) =&gt; {
      const xong = () =&gt; { if (!giu) fs.rmSync(thuMuc, { recursive: true, force: true }); r(); };
      if (tt.p.exitCode !== null) return xong();
      tt.p.once('exit', xong); tt.p.kill('SIGINT');   // SIGINT = fast shutdown
    }),
  };
}
export async function batPgTam(port, { phienBan = 14, conf = [], giu = false } = {}) {
  const bin = timBin(phienBan);
  fs.mkdirSync(&#96;&#36;{LAN}/tmp&#96;, { recursive: true });
  const thuMuc = &#96;&#36;{LAN}/tmp/pg-&#36;{port}-&#36;{crypto.randomBytes(3).toString('hex')}&#96;;
  execFileSync(&#96;&#36;{bin}/initdb&#96;, ['-D', thuMuc, '-U', 'postgres', '-A', 'trust', '-E', 'UTF8', '--locale=C', '--no-sync'], { stdio: 'ignore' });
  const tt = khoiDong(bin, thuMuc, port, conf);
  await choSan(bin, port, tt);
  return vo(bin, thuMuc, port, tt, giu);
}
// taoReplica(chinh, cổng) — bản sao streaming của cụm &#96;chinh&#96; (cùng phiên bản), dựng bằng pg_basebackup -R (tự ghi primary_conninfo + standby.signal).
export async function taoReplica(chinh, port, { conf = [], giu = false } = {}) {
  const bin = path.dirname(chinh.bin('postgres'));
  const thuMuc = &#96;&#36;{LAN}/tmp/pg-&#36;{port}-&#36;{crypto.randomBytes(3).toString('hex')}&#96;;
  execFileSync(&#96;&#36;{bin}/pg_basebackup&#96;, ['-h', '127.0.0.1', '-p', String(chinh.port), '-U', 'postgres', '-D', thuMuc, '-R', '-X', 'stream', '--no-sync'], { stdio: 'ignore' });
  fs.chmodSync(thuMuc, 0o700);
  const tt = khoiDong(bin, thuMuc, port, conf);
  await choSan(bin, port, tt);
  return vo(bin, thuMuc, port, tt, giu);
}</code></pre>

<p><strong>How each piece of <code>pg-tam.mjs</code> works:</strong></p>
<ul>
  <li><code>timBin(phienBan)</code> locates your local PostgreSQL binaries in strict priority order: <code>PG_BIN_&lt;version&gt;</code> → <code>PG_BIN</code> → Homebrew path on Apple Silicon (<code>/opt/homebrew/opt/postgresql@&lt;v&gt;/bin</code>) → <code>pg_config --bindir</code> on your <code>PATH</code>.</li>
  <li><code>batPgTam(port, { conf })</code> initializes a disposable data directory under <code>tmp/pg-&lt;port&gt;-&lt;hex&gt;</code> using <code>initdb -A trust --no-sync</code>, then boots <code>postgres</code> listening <strong>only</strong> on <code>127.0.0.1</code> with Unix sockets disabled so it never clashes with your host PostgreSQL service on port 5432. <em>Remember: <code>trust</code> authentication is strictly for loopback disposable labs — never use it on staging or production.</em></li>
  <li><code>choSan()</code> polls <code>pg_isready</code> every 100 ms until PostgreSQL accepts queries (typically under 1 second).</li>
  <li><code>vo()</code> returns clean helpers: <code>pg.psql(sql)</code> runs SQL synchronously and throws on error (<code>ON_ERROR_STOP=1</code>), <code>pg.chay('pgbench', [...])</code> invokes matching-version tools automatically wired with <code>-h 127.0.0.1 -p &lt;port&gt; -U postgres</code>, and <code>await pg.tat()</code> sends <code>SIGINT</code> (fast shutdown) and removes the temporary folder so your disk stays clean.</li>
  <li><code>taoReplica(chinh, port)</code> clones a running cluster via <code>pg_basebackup -R -X stream</code> for replication demos.</li>
</ul>

<h4>File 2: <code>cong-cu/redis-tam.mjs</code> (verbatim source)</h4>
<pre><code class="language-javascript">// cong-cu/redis-tam.mjs — bật một redis-server TẠM (chỉ 127.0.0.1, không lưu đĩa) cho demo, tắt khi xong.
//   import { batRedisTam } from '../../cong-cu/redis-tam.mjs';
//   const r = await batRedisTam(18610);            // cổng trong dải của khoá
//   const connection = { host: '127.0.0.1', port: r.port, maxRetriesPerRequest: null };   // BullMQ Worker BẮT BUỘC maxRetriesPerRequest: null
//   … demo …
//   await r.tat();                                  // LUÔN tắt (đặt trong finally)
// Tham số thêm: batRedisTam(cong, ['--maxmemory', '2mb', '--maxmemory-policy', 'noeviction']) để demo bộ nhớ/chính sách đẩy khoá.
import { spawn } from 'node:child_process';
import net from 'node:net';
export async function batRedisTam(port, them = []) {
  const p = spawn('redis-server', ['--port', String(port), '--bind', '127.0.0.1', '--save', '', '--appendonly', 'no', '--protected-mode', 'yes', ...them], { stdio: ['ignore', 'pipe', 'pipe'] });
  let log = ''; p.stdout.on('data', (d) =&gt; (log += d)); p.stderr.on('data', (d) =&gt; (log += d));
  const han = Date.now() + 5000;
  for (;;) {
    const ok = await new Promise((r) =&gt; { const c = net.connect(port, '127.0.0.1', () =&gt; { c.destroy(); r(true); }); c.on('error', (e) =&gt; r(e.code)); });
    if (ok === true) break;
    if (ok === '&#69;PERM') { p.kill(); throw new Error('Kết nối 127.0.0.1 bị SANDBOX chặn (&#69;PERM) — đây không phải lỗi của demo; phải chạy lệnh này ngoài sandbox rồi mới chép output'); }
    if (p.exitCode !== null || Date.now() &gt; han) { p.kill(); throw new Error('redis-server không lên: ' + log.slice(-400)); }
    await new Promise((r) =&gt; setTimeout(r, 50));
  }
  return { port, tat: () =&gt; new Promise((r) =&gt; { if (p.exitCode !== null) return r(); p.once('exit', () =&gt; r()); p.kill('SIGTERM'); }) };
}</code></pre>

<p><strong>How <code>redis-tam.mjs</code> works:</strong> It spawns <code>redis-server</code> bound strictly to <code>127.0.0.1</code> with RDB snapshots (<code>--save ""</code>) and AOF (<code>--appendonly no</code>) disabled so benchmarks never leave <code>dump.rdb</code> files in your project, probes the TCP socket every 50 ms until ready, and shuts down cleanly via <code>SIGTERM</code> in <code>finally</code>. You can pass extra flags in <code>them</code> such as <code>['--maxmemory', '2mb', '--maxmemory-policy', 'allkeys-lru']</code> to test cache evictions.</p>

<h4>Installing dependencies &amp; pointing <code>PG_BIN</code> — or swapping for Docker containers</h4>
<p>Install <code>ioredis</code> once in your lab folder (<code>npm init -y &amp;&amp; npm install ioredis</code>), install PostgreSQL (with <code>pgbench</code> and <code>pg_stat_statements</code>), <code>redis-server</code>, and <code>ab</code> for your OS, then set <code>PG_BIN</code>. <strong>Windows users:</strong> run the <code>cong-cu/</code> scripts inside <strong>WSL2 (Ubuntu)</strong> or use <strong>Option B (Docker)</strong> instead of native Windows PowerShell — <code>pg-tam.mjs</code> uses <code>new URL(import.meta.url).pathname</code> (which yields <code>/C:/…</code> on native Windows) and POSIX <code>SIGINT</code> shutdown, and <code>redis-server</code> has no official native Windows build:</p>

<pre><code class="language-bash"><span class="tok-comment"># Option A: Native PostgreSQL + Redis (works directly with cong-cu/pg-tam.mjs &amp; redis-tam.mjs)</span>
<span class="tok-comment"># macOS (Apple Silicon Homebrew — pgbench comes with postgresql@14, /usr/sbin/ab is built into macOS):</span>
brew install postgresql@14 redis
export PG_BIN=/opt/homebrew/opt/postgresql@14/bin

<span class="tok-comment"># Linux (Ubuntu/Debian) &amp; Windows WSL2 (Ubuntu) — installs postgres/pgbench, pg_stat_statements, redis-server, and ab:</span>
sudo apt update &amp;&amp; sudo apt install -y postgresql postgresql-contrib redis-server apache2-utils
export PG_BIN=/usr/lib/postgresql/16/bin   <span class="tok-comment"># adjust version folder to match: ls /usr/lib/postgresql/</span>

<span class="tok-comment"># Option B: Prefer Docker (works on macOS, Linux, and Windows without WSL2 native binaries)?</span>
docker run --rm -d --name lab-pg -p 127.0.0.1:19732:5432 &#92;
  -e POSTGRES_HOST_AUTH_METHOD=trust postgres:16-alpine &#92;
  postgres -c shared_preload_libraries=pg_stat_statements
docker run --rm -d --name lab-redis -p 127.0.0.1:19733:6379 &#92;
  redis:7-alpine redis-server --save "" --appendonly no</code></pre>
<p><em>(The shell commands above are environment setup references for your own machine and are not executed inside the sandbox; Demos 2 and 3 below run live against the local PostgreSQL 14.19 and Redis 8.2.2 binaries on the authoring machine.)</em></p>

<h3>5. Realistic dataset volume (matching production scale): why a 500-row table lies completely (Demo 2)</h3>
<p>Think of searching for a student&#39;s lab reservation in a <strong>stack of 20 index cards</strong> versus a <strong>warehouse of 200,000 paper folders</strong>. With 20 cards, flipping through every single card from top to bottom without an alphabetical index takes two seconds — practically instant! You might even brag that you do not need a filing index. On launch day, when the warehouse holds 200,000 folders, that exact same "flip every folder" strategy brings the entire office to a halt.</p>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/postgresql/learn?lessonSlug=postgresql-10-3-thong-ke-uoc-luong">PostgreSQL 10.3 — Statistics: how the planner estimates, and when it gets it wrong</a>: PostgreSQL&#39;s query planner picks Sequential Scan vs Index Scan based on actual table page counts and column distributions updated by <code>ANALYZE</code>. Here we prove under real <code>pgbench</code> concurrency what happens when your performance lab only seeds 500 rows versus 200,000 rows.</p></div>

<h4>Demo 2 (real run): End-to-end lab check (PostgreSQL 14 + Redis 8) and 500 vs 200,000 rows</h4>
<p>Demo 2 boots both <code>cong-cu/pg-tam.mjs</code> (with <code>shared_preload_libraries=pg_stat_statements</code>) and <code>cong-cu/redis-tam.mjs</code>, verifies Redis round-trip health, then runs the exact same LabFlow query (<code>SELECT id, student_code, start_at FROM lab_bookings WHERE room_code = 'LAB-A101' AND status = 'CONFIRMED' ORDER BY start_at DESC LIMIT 20</code>) under <code>pgbench -n -c 8 -j 2 -T 2</code> across three stages: (A) toy 500-row table without index, (B) realistic 200,000-row table without index, and (C) realistic 200,000-row table with a composite index:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-0-3-cai-lab/02-du-lieu-nho-vs-lon.mjs (core excerpt — full script in chay/perf-0-3-cai-lab/)</span>
<span class="tok-comment">// Requires cong-cu/pg-tam.mjs and cong-cu/redis-tam.mjs created in Section 4 above</span>
pg = await batPgTam(19732, { conf: ['shared_preload_libraries=pg_stat_statements'] });
redisSrv = await batRedisTam(19733);
redis = new Redis({ host: '127.0.0.1', port: 19733, maxRetriesPerRequest: 1 });

<span class="tok-comment">// Deterministic realistic seed via generate_series(1, rowCount) + ANALYZE</span>
<span class="tok-comment">// Note: room_code uses (g % 23) while status uses (g % 5) and (g % 7) so every room has CONFIRMED rows</span>
const QUERY = &#96;SELECT id, student_code, start_at FROM lab_bookings
  WHERE room_code = 'LAB-A101' AND status = 'CONFIRMED'
  ORDER BY start_at DESC LIMIT 20;&#96;;

<span class="tok-comment">// Stage A: 500 rows, NO index</span>
<span class="tok-comment">// Stage B: 200,000 rows, NO index</span>
<span class="tok-comment">// Stage C: 200,000 rows + CREATE INDEX idx_lab_bookings_room_status_start ON lab_bookings (room_code, status, start_at DESC)</span>
const pbOut = pg.chay('pgbench', ['-n', '-c', '8', '-j', '2', '-T', '2', '-f', benchFile, 'postgres']);</code></pre>

<p>Real output measured on the authoring machine (macOS arm64, Node v26.8.1, PostgreSQL 14.19, Redis 8.2.2, one run — numbers on your machine will differ):</p>

<div class="out">=== DEMO 2: LAB THAT (POSTGRESQL 14 + REDIS 8) VA BAI HOC DU LIEU 500 vs 200.000 DONG ===
Env: darwin arm64 | Node v26.8.1 | PG 127.0.0.1:19732 | Redis 127.0.0.1:19733
[Health] PostgreSQL=14.19 (Homebrew) (pg_stat_statements=ON) | Redis=PONG (set+get=ok, 3.13ms)

[A. Du lieu do choi (KHONG index)] rows=500 | total_size=152 kB
  EXPLAIN : -&gt;  Seq Scan on lab_bookings  (cost=0.00..18.50 rows=14 width=25) (actual time=0.006..0.052 rows=14 loops=1)
  BUFFERS : Buffers: shared hit=14 | Execution Time: 0.079 ms
  pgbench : c=8, T=2s -&gt; tps=61088.961476 | latency_avg=0.131 ms | tx=122088
[B. Du lieu that     (KHONG index)] rows=200000 | total_size=36 MB
  EXPLAIN : -&gt;  Parallel Seq Scan on lab_bookings  (cost=0.00..5332.00 rows=2542 width=25) (actual time=0.007..7.501 rows=1987 loops=3)
  BUFFERS : Buffers: shared hit=4158 | Execution Time: 11.029 ms
  pgbench : c=8, T=2s -&gt; tps=300.020660 | latency_avg=26.665 ms | tx=607
[C. Du lieu that     (CO index)   ] rows=200000 | total_size=41 MB
  EXPLAIN : -&gt;  Index Scan using idx_lab_bookings_room_status_start on lab_bookings  (cost=0.42..13765.06 rows=5820 width=25) (actual time=0.017..0.065 rows=20 loops=1)
  BUFFERS : Buffers: shared hit=20 read=3 | Execution Time: 0.077 ms
  pgbench : c=8, T=2s -&gt; tps=63514.870382 | latency_avg=0.126 ms | tx=126956

[pg_stat_statements sau pha C] 126956 calls | total=2132.1ms | mean=0.017ms</div>

<p>Look at the dramatic collapse side by side:</p>
<table>
<thead>
<tr><th>Stage</th><th>Rows &amp; Size</th><th>Plan &amp; Buffers</th><th>Single Query</th><th><code>pgbench</code> (c=8, 2s)</th></tr>
</thead>
<tbody>
<tr><td><strong>A. Toy data (no index)</strong></td><td>500 (152 kB)</td><td><code>Seq Scan</code> · 14 buffers</td><td>0.079 ms</td><td><strong>61,089 TPS</strong> (0.131 ms avg)</td></tr>
<tr><td><strong>B. Realistic data (no index)</strong></td><td>200,000 (36 MB)</td><td><code>Parallel Seq Scan</code> · 4,158 buffers</td><td>11.029 ms</td><td><strong>300.0 TPS</strong> (26.665 ms avg) — <strong>down 203.6×</strong></td></tr>
<tr><td><strong>C. Realistic data (with index)</strong></td><td>200,000 (41 MB)</td><td><code>Index Scan</code> · 23 buffers</td><td>0.077 ms</td><td><strong>63,515 TPS</strong> (0.126 ms avg) — <strong>up 211.7×</strong></td></tr>
</tbody>
</table>

<p>If your lab only contained 500 rows (Stage A), you would ship a missing-index bug straight to production thinking your query sustains 61,000 TPS! Notice also a subtle detail in Stage B: the 200,000-row table is only <code>36 MB</code> and <code>EXPLAIN (ANALYZE, BUFFERS)</code> reports <code>shared hit=4158</code> with <strong>zero <code>read</code></strong> — meaning the entire table sat inside memory cache, so Stage B tested <strong>CPU and buffer-scan overhead</strong> rather than real disk I/O. Follow these <strong>four dataset rules</strong> for every lab:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Rule 1</span><span class="lz-t">Same order of magnitude as prod</span><span class="lz-d">Size hot tables to the same order of magnitude as production (e.g., 2 million rows as in the Junior interview scenario below); to benchmark real disk I/O rather than in-memory CPU scans, the active working set must exceed <code>shared_buffers</code> and host RAM.</span></div>
<div class="lz-step"><span class="lz-k">Rule 2</span><span class="lz-t">Realistic skew &amp; cardinality</span><span class="lz-d">Avoid identical dummy strings; mirror real ratios (e.g., 70% confirmed, 20% cancelled, 10% pending, popular rooms vs quiet rooms).</span></div>
<div class="lz-step"><span class="lz-k">Rule 3</span><span class="lz-t">Run ANALYZE after seeding</span><span class="lz-d">Freshly inserted rows have stale planner statistics until <code>ANALYZE</code> runs (or autovacuum catches up).</span></div>
<div class="lz-step"><span class="lz-k">Rule 4</span><span class="lz-t">Synthetic &amp; deterministic</span><span class="lz-d">Generate data with scripts (<code>generate_series</code> / fixed PRNG seed) so every teammate reproduces the exact table without touching real user PII.</span></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — "I dumped the real production database into my laptop lab so the data is 100% realistic."</strong> Copying unmasked production dumps onto developer laptops or staging servers exposes real user emails, phone numbers, password hashes, and tokens — and risks triggering background jobs that email or bill real customers (just like the common test-key incident in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-2-an-toan">Lesson 0.2</a>). Always generate <strong>synthetic datasets</strong> or run an automated anonymization pipeline before loading staging.</p></div>

<h3>6. Recording versions, configuration and timestamps for every run: the Run Manifest (Demo 3)</h3>
<p>A hospital lab never hands you a slip of paper that merely says <code>"140/90"</code> with no patient name, no timestamp, and no note of whether the reading was taken at rest or right after running up five flights of stairs. Yet junior developers routinely paste <code>"p95 = 42 ms"</code> into Slack with zero context — and two weeks later nobody can tell which Git commit, which PostgreSQL version, how many rows, or which CPU limit produced that number.</p>

<p><strong>Real public incident — why version parity and exact logging are non-negotiable (GitLab.com, 31/01/2017):</strong> According to GitLab&#39;s official database outage postmortem (<a href="https://about.gitlab.com/blog/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">about.gitlab.com</a>), heavy spam load caused database replication lag; while troubleshooting, an engineer accidentally deleted the data directory on the primary server instead of the replica. When the team tried to restore, their regular <code>pg_dump</code> backups had been <strong>failing silently due to a PostgreSQL version mismatch</strong> (and failure alert emails were blocked), forcing recovery from a staging LVM snapshot and losing roughly six hours of production data. The operational takeaway applies directly to performance labs: <strong>version drift silently invalidates both backups and benchmarks</strong> if you do not pin and record exact versions on every run.</p>

<div class="note-ct"><p><strong>Real lessons from cuongthai.com (18/08/2026):</strong> On 18/08/2026, building the backend image with the wrong Dockerfile (Alpine/musl instead of Prisma&#39;s glibc runtime) passed build and push checks but caused an infinite restart loop and a ~7-minute 502 API outage. Another time, pushing floating <code>HEAD</code> instead of a pinned commit SHA leaked undeployed commits. Your performance runner must follow the exact same rule: <strong>pin and log the exact <code>git_sha</code>, runtime versions, target config, and UTC timestamp automatically</strong> — never rely on memory.</p></div>

<h4>Demo 3 (real run): Automated Run Manifest format + live Prometheus <code>/metrics</code> + ApacheBench verification</h4>
<p>Demo 3 boots an isolated LabFlow mini API on <code>127.0.0.1:19735</code> that serves <code>/api/rooms</code> (plus real HTTP 500 error counting on <code>res.on('finish')</code>, testable via <code>/api/rooms?fail=1</code>) and exports real <strong>Prometheus text exposition format</strong> at <code>/metrics</code> (request counters split by <code>200</code>/<code>5xx</code>, an in-process handler-duration histogram, and an Event Loop Utilization gauge from <code>performance.eventLoopUtilization()</code>). The runner executes a 300-request warm-up, resets <code>/metrics</code>, drives 3,000 requests at concurrency 15 via ApacheBench (<code>ab</code>, parsing both <code>Failed requests</code> and <code>Non-2xx responses</code>, with automatic Node.js fallback if <code>ab</code> is absent), evaluates the SLO, and prints the JSON <strong>Run Manifest</strong>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-0-3-cai-lab/03-bien-ban-lan-do.mjs (core excerpt — full script in chay/perf-0-3-cai-lab/)</span>
<span class="tok-comment">// Runs with zero external packages on Node 22+: node chay/perf-0-3-cai-lab/03-bien-ban-lan-do.mjs</span>
const WARMUP = 300, N = 3000, C = 15;
const abInfo = findAb();
if (abInfo) runAb(abInfo, WARMUP, C); else await runNodeFallback(WARMUP, C); <span class="tok-comment">// warm-up</span>
await fetchText('/metrics?reset=1');

<span class="tok-comment">// runAb() parses BOTH "Failed requests" (connect/length) AND "Non-2xx responses" (HTTP 4xx/5xx)</span>
const res = abInfo ? runAb(abInfo, N, C) : await runNodeFallback(N, C);
const metricsRaw = await fetchText('/metrics');

const slo = { p95_max_ms: 50, max_failed: 0 };
const passed = res.p95_ms &lt;= slo.p95_max_ms &amp;&amp; res.failed &lt;= slo.max_failed;

const manifest = {
  run_id: &#96;labflow-&#36;{Date.now()}&#96;, timestamp_utc: new Date().toISOString(), git_sha: gitInfo(),
  host: { os: &#96;&#36;{os.platform()} &#36;{os.arch()}&#96;, cpus: os.cpus().length, ram_gb: Number((os.totalmem() / 1024 ** 3).toFixed(1)), node: process.version },
  tools: { load_generator: res.tool, load_generator_version: res.toolVersion, database: 'none (in-memory mock; log PostgreSQL/Redis versions on full stack)' },
  target: { service: 'labflow-api', url: &#96;http://127.0.0.1:&#36;{PORT}/api/rooms&#96;, isolated_process: true, sut_limits: 'uncapped-local-process (pin Docker cpus/mem_limit in real runs)', dataset_rows: 0 },
  workload: { model: 'closed (ab waits for reply)', warmup_requests: WARMUP, total_requests: N, concurrency: C, duration_sec: res.durationSec },
  slo, result: { rps: res.rps, p50_ms: res.p50_ms, p95_ms: res.p95_ms, p99_ms: res.p99_ms, failed_connect: res.failedConnect, non_2xx: res.non2xx, failed: res.failed },
  verdict: passed ? 'PASS' : 'FAIL',
};</code></pre>

<p>Real output measured on the authoring machine (macOS arm64, Node v26.8.1, ApacheBench 2.3, one run — numbers on your machine will differ; note that <code>ab</code> uses a closed workload model and rounds percentiles to whole integers in milliseconds):</p>

<div class="out">=== DEMO 3: BIEN BAN LAN DO (RUN MANIFEST) + /metrics PROMETHEUS ===
{
  "run_id": "labflow-1796572801472",
  "timestamp_utc": "2026-12-06T16:00:01.472Z",
  "git_sha": "no-git",
  "host": {
    "os": "darwin arm64",
    "cpus": 10,
    "ram_gb": 32,
    "node": "v26.8.1"
  },
  "tools": {
    "load_generator": "ApacheBench (ab)",
    "load_generator_version": "2.3",
    "database": "none (in-memory mock; log PostgreSQL/Redis versions on full stack)"
  },
  "target": {
    "service": "labflow-api",
    "url": "http://127.0.0.1:19735/api/rooms",
    "isolated_process": true,
    "sut_limits": "uncapped-local-process (pin Docker cpus/mem_limit in real runs)",
    "dataset_rows": 0
  },
  "workload": {
    "model": "closed (ab waits for reply)",
    "warmup_requests": 300,
    "total_requests": 3000,
    "concurrency": 15,
    "duration_sec": 0.206
  },
  "slo": {
    "p95_max_ms": 50,
    "max_failed": 0
  },
  "result": {
    "rps": 14575.35,
    "p50_ms": 1,
    "p95_ms": 2,
    "p99_ms": 4,
    "failed_connect": 0,
    "non_2xx": 0,
    "failed": 0
  },
  "verdict": "PASS"
}

--- Mau /metrics tra ve cho Prometheus scrape ---
# HELP labflow_http_requests_total Total HTTP requests handled by LabFlow API
# TYPE labflow_http_requests_total counter
labflow_http_requests_total{route="/api/rooms",status="200"} 3000
labflow_http_requests_total{route="/api/rooms",status="5xx"} 0
# HELP labflow_http_handler_duration_ms In-process handler execution time in ms (excludes TCP/OS queue and network RTT)
# TYPE labflow_http_handler_duration_ms histogram
labflow_http_handler_duration_ms_bucket{route="/api/rooms",le="0.1"} 2966
labflow_http_handler_duration_ms_bucket{route="/api/rooms",le="0.5"} 2998
labflow_http_handler_duration_ms_bucket{route="/api/rooms",le="1"} 2999
labflow_http_handler_duration_ms_bucket{route="/api/rooms",le="5"} 3000
labflow_http_handler_duration_ms_bucket{route="/api/rooms",le="10"} 3000
labflow_http_handler_duration_ms_bucket{route="/api/rooms",le="50"} 3000
labflow_http_handler_duration_ms_bucket{route="/api/rooms",le="+Inf"} 3000
labflow_http_handler_duration_ms_sum{route="/api/rooms"} 53.01
labflow_http_handler_duration_ms_count{route="/api/rooms"} 3000
# HELP labflow_eventloop_utilization_ratio Node.js event loop utilization (0.0=idle, 1.0=saturated)
# TYPE labflow_eventloop_utilization_ratio gauge
labflow_eventloop_utilization_ratio 0.855</div>

<p>Read this output with a critical engineer&#39;s eye — four nuances matter here:</p>
<ul>
  <li><strong>Format &amp; plumbing demo, NOT performance proof:</strong> this <code>0.206 s</code> run hits an in-memory mock handler with <code>ab</code> rounding <code>p95</code> to whole integers (<code>2 ms &lt;= 50 ms</code>), so <code>verdict = PASS</code> is nearly guaranteed. Its purpose is to verify the <em>manifest schema</em>, warm-up + reset flow, and Prometheus scrape contract — real benchmarks run for minutes against capped Docker containers and real database volume.</li>
  <li><strong>Why we parse <code>ab</code>&#39;s <code>Non-2xx responses</code> separately:</strong> ApacheBench&#39;s <code>Failed requests</code> line only counts connection, receive, or length mismatches — HTTP 4xx/5xx responses appear on a separate <code>Non-2xx responses</code> line. Summing <code>failed = failed_connect + non_2xx</code> ensures HTTP 500s actually trip <code>max_failed: 0</code>.</li>
  <li><strong>Server handler-time vs client latency:</strong> <code>labflow_http_handler_duration_ms</code> measures <em>in-process handler execution time only</em> (<code>53.01 ms / 3,000 ≈ 0.018 ms</code> mean; <code>2,966/3,000</code> finished inside <code>0.1 ms</code>), excluding TCP connection setup/teardown, OS accept queues, loopback network RTT, and <code>ab</code>&#39;s 1 ms rounding. That gap explains why <code>ab</code> sees <code>p50 = 1 ms</code> and <code>p95 = 2 ms</code> while the server handler itself averages <code>0.018 ms</code>. Meanwhile, <code>status="5xx"</code> increments on real HTTP <code>&gt;= 500</code> responses (wired in <code>res.on('finish')</code>), and <code>labflow_eventloop_utilization_ratio 0.855</code> (85.5% ELU) measures real event-loop load without the idle-timer floor of <code>monitorEventLoopDelay</code>.</li>
  <li><strong>Honest manifest slots:</strong> <code>git_sha</code> prints <code>"no-git"</code> here because the standalone demo folder is not a Git repository, and <code>dataset_rows: 0</code> / <code>sut_limits: "uncapped-local-process"</code> reflect this lightweight mock. In your full LabFlow Docker repo, those exact fields capture the real Git commit SHA, PostgreSQL/Redis versions, Docker CPU/RAM caps, and seeded table counts automatically.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap — Using <code>:latest</code> Docker tags and skipping the Run Manifest.</strong> If your <code>docker-compose.lab.yml</code> specifies <code>postgres:latest</code> or <code>node:lts</code>, a routine <code>docker compose pull</code> next month silently upgrades major versions, changing query planner defaults or V8 JIT behavior. Suddenly last month&#39;s baseline and today&#39;s measurement are no longer comparable, and you waste hours chasing a "regression" caused purely by an unrecorded version bump. Pin every image tag and save a Run Manifest JSON for every run.</p></div>

<h3>7. "What if…?" scenarios and the attacker&#39;s view of your performance lab</h3>
<p>Before moving to Lab 0, walk through three real operational "what if" questions and see how an attacker views a sloppy staging lab:</p>
<ul>
  <li><strong>What if you only own one laptop and cannot rent two separate VPS instances?</strong> You can still do 90% of this course accurately! Cap your Docker SUT containers strictly (<code>cpus: "1.0"</code>, <code>mem_limit: "512m"</code>), close browsers/IDEs/downloads, run the load generator in a separate process outside the SUT container, run a warm-up pass before recording, and compare <strong>before vs after on that same laptop</strong> (never extrapolate raw laptop RPS to a cloud server).</li>
  <li><strong>What if two back-to-back runs on the exact same code differ by 25%?</strong> Check four usual suspects in order: (1) cold cache/JIT warm-up was skipped, (2) laptop CPU thermal throttling kicked in after back-to-back runs, (3) an OS background job (Spotlight, antivirus, Time Machine, Docker build) ran during one pass, or (4) on shared staging, a teammate ran a test at the same time. Take the median of 3–5 clean runs.</li>
  <li><strong>What if you publish staging/lab ports (<code>5432</code>, <code>6379</code>, <code>9090</code>, <code>3001</code>) on <code>0.0.0.0</code> on a public VPS?</strong> Automated scanners sweep cloud IP blocks constantly and find exposed databases and dashboards within minutes.</li>
</ul>

<p><strong>The attacker&#39;s view — how poorly isolated labs get abused (and how to defend):</strong></p>
<ul>
  <li><strong>Passwordless DB/Redis takeover:</strong> A staging PostgreSQL using <code>trust</code> or a Redis container exposed on <code>0.0.0.0:6379</code> without authentication is trivial to hijack for crypto-mining, data extortion, or pivoting into internal networks.</li>
  <li><strong>Reconnaissance via public <code>/metrics</code> and Grafana:</strong> Exposed Prometheus/Grafana dashboards hand attackers a complete map of your exact route paths, slow endpoints, software versions, and capacity ceilings — ideal intelligence for launching a targeted application-layer DoS (you will study defense mechanisms in <a href="/courses/ddos-protection">DDoS Protection &amp; Traffic Defense</a>).</li>
  <li><strong>Hijacked load generator:</strong> An exposed, unauthenticated load-testing runner (e.g., an open JMeter/Locust web UI or CI runner) can be hijacked to attack third-party websites using your VPS&#39;s IP address.</li>
  <li><strong>Concrete defenses:</strong> Always bind local and Docker lab ports to <code>127.0.0.1</code> (<code>127.0.0.1:5432:5432</code>, never bare <code>5432:5432</code> — as covered in <a href="/courses/deploy-vps/learn?lessonSlug=deploy-12-3-cong-mo-ra-internet">Deploy to VPS 12.3 — Exposing only the right ports</a>); place staging Prometheus/Grafana behind SSH tunnels or VPN; require strong passwords even on staging; and never load unmasked production PII into a lab.</li>
</ul>

<h3>How companies do this in practice</h3>
<p>In both product and outsourcing engineering organizations, a performance lab is treated as repeatable infrastructure, not a developer&#39;s ad-hoc laptop setup:</p>
<ul>
  <li><strong>Dedicated Perf/Staging environment provisioned as code:</strong> The SUT mirrors production topology at a fixed scale ratio relative to production via Infrastructure as Code (which you will learn in <a href="/courses/infrastructure-as-code">Infrastructure as Code</a> and <a href="/courses/kubernetes">Kubernetes</a>) so configuration stays identical across releases.</li>
  <li><strong>Separate Load Generator pool:</strong> Load generators run on dedicated cloud instances or a separate Kubernetes node pool (e.g., <code>k6-operator</code>) in the same region/VPC as staging — close enough that public Internet jitter does not skew measurements, yet physically separate so CPU/RAM never contend.</li>
  <li><strong>Nightly synthetic data seeder:</strong> An automated job resets staging tables, loads hundreds of thousands to millions of anonymized/synthetic rows, and executes <code>ANALYZE</code> before scheduled benchmark windows.</li>
  <li><strong>Immutable Run Manifests in CI/release tickets:</strong> Every performance run archives a JSON manifest (Git SHA, image digests, DB schema migration version, workload profile, SLO verdict) alongside a Grafana time-range link so the team detects gradual performance regressions release over release.</li>
</ul>

<h3>What interviewers will ask</h3>
<ol>
  <li><strong>[Intern / Fresher] "Why shouldn&#39;t you run k6 or JMeter on the same server as the API you are benchmarking?"</strong>
    <p><em>Sample answer:</em> Because the load generator competes with the API for CPU cores, memory, and network sockets. When latency rises or RPS plateaus, you cannot tell whether the API is saturated or the load generator itself ran out of CPU — in Demo 1, sharing the same process/event loop (Mode A) cut measured RPS by 46.7%, while noisy neighbors competing for host CPU across separate processes (Mode C) dropped RPS by 35.6% and raised <code>p99</code> from 1.63 to 2.74 ms (both are relative educational illustrations because the single-threaded generator already hit <code>93.9%–100%</code> ELU in all three modes). Always monitor load-generator CPU/ELU too — if the generator hits 70–80%+, the run is invalid as a server-capacity measurement; split the generator across multiple processes/hosts or use multi-threaded <code>k6</code>/<code>wrk</code>.</p>
    <p><em>Follow-up "why":</em> "What if you only have one laptop for a university project?" → Cap SUT Docker containers to small explicit CPU/RAM limits, close background apps, separate processes, and use the laptop strictly for relative before/after comparisons rather than absolute capacity claims.</p>
    <p><em>Common mistake:</em> Answering only "because it uses extra RAM" without mentioning CPU scheduling contention, loopback socket limits, or misattributing client bottlenecks to the server.</p>
  </li>
  <li><strong>[Junior · 0–1 yr] "Your API hits p95 = 3 ms on local dev with 500 rows, then times out in production with 2 million rows. How would you prepare test data in a performance lab?"</strong>
    <p><em>Sample answer:</em> Seed realistic table volume (hundreds of thousands to millions of rows), match real data skew/cardinality (hot users/rooms and status distributions), run <code>ANALYZE</code> so PostgreSQL&#39;s query planner has accurate statistics, and use deterministic synthetic or properly anonymized data — never raw production PII.</p>
    <p><em>Follow-up "why":</em> "Why did PostgreSQL still look blazingly fast on 500 rows without an index?" → Because 500 rows fit in 14 8 kB pages ≈ 112 kB of table heap (152 kB total relation size including the primary-key index and FSM/VM metadata) inside shared buffers, so a Sequential Scan finishes in under 0.1 ms; at 200,000 rows (36 MB), scanning 4,158 pages per query collapsed TPS by over 200× in Demo 2.</p>
    <p><em>Common mistake:</em> Suggesting "just copy the production DB dump onto my laptop" without mentioning PII security risks or sandboxed external webhooks/emails.</p>
  </li>
  <li><strong>[Mid · 1–2 yrs] "You send your Tech Lead a message: &#39;p95 dropped from 180 ms to 45 ms&#39;. They ask how they can trust and reproduce that result. What must accompany your numbers?"</strong>
    <p><em>Sample answer:</em> A complete Run Manifest: exact Git commit SHA, runtime/DB/Docker image versions (pinned, never <code>:latest</code>), container CPU/RAM limits, dataset row count, workload model and concurrency/RPS profile, warm-up procedure, UTC timestamp, and both client-side and server-side metrics.</p>
    <p><em>Follow-up "why":</em> "Why is using <code>postgres:latest</code> in Compose dangerous for performance regression tracking?" → A silent minor/major image update changes planner or runtime behavior between runs, making before/after numbers incomparable.</p>
    <p><em>Common mistake:</em> Sharing only a screenshot of a single terminal table with no commit hash, no dataset size, and no mention of warm-up or workload model.</p>
  </li>
  <li><strong>[Senior · 3+ yrs] "In a k6 + Prometheus + Grafana lab, why is k6&#39;s final summary insufficient, and how do you stop the monitoring stack itself from distorting your benchmark?"</strong>
    <p><em>Sample answer:</em> k6 only reports external symptoms (client latency, RPS, error rate); correlating k6&#39;s timeline with server-side metrics (CPU, event loop lag, GC, DB connections, Redis hit ratio) in Grafana pinpoints <em>which layer</em> saturated first. To prevent monitoring overhead from skewing results, host Prometheus and Grafana off the SUT, keep scrape intervals reasonable (5s in short labs, 15s in prod), and strictly bound metric label cardinality (covered in <a href="/courses/observability-monitoring/learn?lessonSlug=obs-4-4-luc-luong-nhan">Observability 4.4</a>).</p>
    <p><em>Follow-up "why":</em> "What would the graphs look like if the load generator itself ran out of ephemeral ports or file descriptors?" → Client-side connection errors/timeouts spike and RPS flattens while the SUT&#39;s CPU, memory, and DB load remain suspiciously low and healthy.</p>
    <p><em>Common mistake:</em> Logging every individual request ID or user ID as a Prometheus label, causing label-cardinality explosion that crashes Prometheus during a load test.</p>
  </li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
  <li><strong>Create your reusable <code>cong-cu/</code> folder:</strong> In your local performance lab workspace, create <code>cong-cu/pg-tam.mjs</code> and <code>cong-cu/redis-tam.mjs</code> verbatim from Section 4, run <code>npm init -y &amp;&amp; npm install ioredis</code>, and install PostgreSQL/Redis/<code>ab</code> + set <code>PG_BIN</code> (on macOS, Linux, or Windows WSL2; or use the Docker containers in Option B).</li>
  <li><strong>Reproduce load-generator contention (Demo 1):</strong> Run <code>node chay/perf-0-3-cai-lab/01-tach-may-phat-tai.mjs</code>. Then edit <code>NOISE_WORKERS</code> from <code>Math.max(4, os.cpus().length)</code> to <code>2</code> and re-run to observe how lighter vs heavier CPU contention shifts Mode C&#39;s <code>p99</code> and RPS relative to Mode B (and check <code>gen_elu</code> to see that the single-threaded generator is already saturated above 90% in all three modes, proving why valid capacity benchmarks require multi-process generators or multi-threaded <code>k6</code>/<code>wrk</code>).</li>
  <li><strong>Reproduce the 500 vs 200,000-row trap (Demo 2):</strong> Run <code>node chay/perf-0-3-cai-lab/02-du-lieu-nho-vs-lon.mjs</code> and confirm both <code>PostgreSQL</code> (<code>pg_stat_statements=ON</code>) and <code>Redis=PONG</code> pass healthcheck, and Stage B collapses while Stage C recovers with <code>Index Scan</code>.</li>
  <li><strong>Tighten an SLO in the Run Manifest (Demo 3):</strong> Run <code>node chay/perf-0-3-cai-lab/03-bien-ban-lan-do.mjs</code>, inspect the JSON manifest and <code>/metrics</code> histogram buckets, then temporarily change <code>slo = { p95_max_ms: 50, max_failed: 0 }</code> to <code>p95_max_ms: 0.1</code> (since <code>p95 &gt;= 1 ms &gt; 0.1 ms</code>, <code>verdict</code> flips to <code>FAIL</code>). Optionally pass <code>'/api/rooms?fail=1'</code> to <code>runAb</code> to watch <code>non_2xx</code> and <code>status="5xx"</code> count real HTTP 500 failures.</li>
</ol>
<p><strong>Done when:</strong> All three scripts execute cleanly on your machine with zero errors, your <code>cong-cu/</code> directory boots and shuts down temporary PostgreSQL + Redis instances leaving <code>tmp/</code> empty, and you have saved your first JSON Run Manifest output for your LabFlow capstone baseline.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">SUT — System Under Test</span><span class="v">The exact application stack being measured (nginx + API + PostgreSQL + Redis), isolated with fixed resource limits.</span></div>
<div class="kv"><span class="k">Load Generator</span><span class="v">The separate tool or machine (k6, ab, JMeter) that sends traffic and records client-side latency and errors.</span></div>
<div class="kv"><span class="k">Resource Isolation</span><span class="v">Separating CPU, RAM, disk, and network quotas between SUT, load generator, and monitoring so measurements stay uncorrupted.</span></div>
<div class="kv"><span class="k">Synthetic Dataset</span><span class="v">Script-generated production-scale test data containing zero real customer PII.</span></div>
<div class="kv"><span class="k">Data Skew</span><span class="v">Uneven real-world value distribution (hot rooms, active users, majority status) that directly affects query plans and cache hit ratios.</span></div>
<div class="kv"><span class="k">Run Manifest</span><span class="v">A structured record of Git SHA, versions, hardware/container limits, workload config, timestamp, and SLO verdict saved for every benchmark run.</span></div>
<div class="kv"><span class="k">Prometheus Exposition Format</span><span class="v">The plain-text <code>/metrics</code> format (counters, gauges, histogram buckets) scraped by Prometheus and charted in Grafana.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>A trustworthy performance lab separates <strong>three zones</strong>: the capped System Under Test (SUT), an isolated Load Generator, and an Observability stack (Prometheus + Grafana).</li>
  <li>Demo 1 illustrated relative distortion on the exact same API code (sharing one process/event loop dropped measured RPS by <strong>46.7%</strong>, and host CPU contention dropped it by <strong>35.6%</strong> while raising <code>p99</code>), while <code>performance.eventLoopUtilization()</code> exposed that <strong>all three modes</strong> exceeded the 70–80% generator limit (<code>gen_elu = 100.0% / 98.0% / 93.9%</code>) — so those percentages are educational orders of magnitude rather than server capacity, and real capacity benchmarks must use multi-process generators or multi-threaded <code>k6</code>/<code>wrk</code>.</li>
  <li>Always pin Docker image versions (never <code>:latest</code>), set explicit CPU/RAM limits, load <code>pg_stat_statements</code> plus <code>CREATE EXTENSION</code>, set <code>K6_PROMETHEUS_RW_TREND_STATS</code> and <code>BASE_URL</code>, and bind lab ports strictly to <code>127.0.0.1</code>.</li>
  <li>Your local <code>cong-cu/pg-tam.mjs</code> and <code>cong-cu/redis-tam.mjs</code> harness spins up disposable PostgreSQL and Redis instances in under a second and will power hands-on labs across Chapters 1–14.</li>
  <li>Demo 2 proved that 500 toy rows hide missing-index bugs (61,089 TPS), whereas 200,000 realistic rows exposed a <strong>203.6×</strong> collapse (300 TPS) that a single composite index restored to 63,515 TPS.</li>
  <li>Never report bare latency numbers: always attach an automated <strong>Run Manifest</strong> (commit SHA, versions, config, dataset size, workload model, UTC timestamp, and SLO verdict) alongside server-side <code>/metrics</code>.</li>
</ul>

<a class="link-card" href="https://grafana.com/docs/k6/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Grafana k6 Official Documentation</span><span class="lc-sub">Reference for k6 scripts, thresholds, executors, and streaming metrics via Prometheus Remote Write.</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/pgbench.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">PostgreSQL Documentation — pgbench</span><span class="lc-sub">Official manual for running concurrent SQL benchmarks with custom scripts (-f), clients (-c), and threads (-j).</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/pgstatstatements.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">PostgreSQL Documentation — pg_stat_statements</span><span class="lc-sub">How to preload and query normalized SQL execution statistics across your entire lab database.</span></span>
</a>
<a class="link-card" href="https://httpd.apache.org/docs/2.4/programs/ab.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Apache HTTP Server — ab (ApacheBench)</span><span class="lc-sub">Flags, output interpretation, and limitations of ApacheBench for quick single-endpoint checks.</span></span>
</a>
<a class="link-card" href="https://redis.io/docs/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Redis Official Documentation</span><span class="lc-sub">Memory limits, eviction policies (maxmemory-policy), and disabling persistence for ephemeral cache labs.</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">GitLab.com Postmortem — Database Outage of January 31, 2017</span><span class="lc-sub">Real-world postmortem showing how silent PostgreSQL version mismatches and staging/prod drift compound incidents.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Mục 0 · Bài 0.3 · Dựng phòng lab đo hiệu năng tái lập được</span>
<h2>Một phép đo đáng tin cần ba căn phòng tách biệt: hệ thống mục tiêu sát thực tế, máy phát tải đứng riêng và bảng số liệu trực tiếp</h2>
<p class="lead">Bạn không thể đo chính xác tốc độ một chiếc xe leo dốc nếu đồng hồ bấm giờ nằm đè lên chân ga và đường thử chỉ dài đúng mười mét. Trong bài này, bạn sẽ nắm kiến trúc phòng lab ba vùng chuẩn thực chiến (stack mục tiêu bằng Docker Compose, máy phát tải tách riêng, và bộ bảng số liệu k6 + Prometheus + Grafana), dựng trọn thư mục <code>cong-cu/</code> chạy thật được dùng xuyên suốt Chương 1–14, và tự tay chạy ba thí nghiệm thật chứng minh vì sao tách máy, dữ liệu mẫu sát quy mô production (200.000 dòng trong demo cục bộ) và biên bản lần đo biến số liệu đoán mò thành bằng chứng kỹ thuật đáng tin.</p>

<h3>1. Kiến trúc 3 vùng của một phòng lab đo tải (và vì sao đặt chung 1 máy làm con số nói dối)</h3>
<p>Hãy tưởng tượng một buổi <strong>đo sức bền vận động viên trên máy chạy bộ</strong> ở trung tâm thể thao. Vận động viên chạy trên băng chuyền (hệ thống mục tiêu), huấn luyện viên đứng <em>ngoài</em> băng chuyền cầm đồng hồ bấm giờ và tăng tốc độ dần (máy phát tải), còn màn hình treo tường vẽ nhịp tim và lượng oxy theo thời gian thực (hệ thống quan sát). Giờ hãy thử bắt cả huấn luyện viên lẫn màn hình nặng trịch kia <em>leo lên đứng chung trên băng chuyền</em> ngay sau lưng vận động viên: khi băng chuyền khựng lại, bạn chẳng còn biết vận động viên hụt hơi hay do ông huấn luyện viên giẫm vào gót chân họ.</p>
<p>Đo tải phần mềm dính đúng hiện tượng nhiễu vật lý đó. Khi bạn chạy <code>k6</code> (hoặc <code>ab</code>, hay script Node phát tải), <code>Prometheus</code>, <code>Grafana</code>, <code>PostgreSQL</code> và API chung một nhóm nhân CPU chật hẹp, chính máy phát tải sẽ giành CPU, băng thông RAM và cổng kết nối tạm (ephemeral port) của server mà nó đang đo. Một phòng lab đúng chuẩn luôn tách làm <strong>ba vùng cô lập</strong>:</p>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Vùng 1 — Hệ thống mục tiêu (SUT — System Under Test)</div><div class="lz-nsub"><code>nginx</code> → <code>Express / Spring Boot</code> → <code>PostgreSQL</code> + <code>Redis</code>. Bị ghim chặt trần CPU và RAM (sát với VPS hoặc lát staging thật) để nút thắt lộ ra ổn định thay vì mượn tạm cả 12 nhân của máy tính cá nhân.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Vùng 2 — Máy phát tải tách riêng (Load Generator)</div><div class="lz-nsub"><code>k6</code>, <code>ab</code> hoặc script phát tải chạy trên <strong>máy riêng</strong> (hoặc tối thiểu là tiến trình/container tách rời khi học trên một laptop). Không bao giờ dùng chung hạn mức CPU hay event loop (vòng lặp sự kiện) với SUT.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Vùng 3 — Phòng quan sát &amp; bảng số liệu (Observability)</div><div class="lz-nsub"><code>Prometheus</code> kéo <code>/metrics</code> và nhận chỉ số trực tiếp từ k6; <code>Grafana</code> xếp chồng độ trễ phía khách lên CPU, độ trễ vòng lặp và CSDL trên cùng một trục thời gian mà không đè tài nguyên lên SUT.</div></div></div>
</div>

<div class="note-ct"><p><strong>Bài học thật từ cuongthai.com:</strong> <code>cuongthai.com</code> vận hành <code>Cloudflare → nginx → Docker Compose</code> trên một VPS duy nhất có 6 GB RAM. Trước đây, khi dựng ảnh Next.js song song ngay trên chính VPS đó, trình build đã giành RAM làm hệ điều hành giết tiến trình (<code>exit 137</code>) và bộ nhớ đệm build phình lên 7,6 GB trên đúng ổ đĩa chứa PostgreSQL — buộc phải dời bước build sang một máy build riêng để VPS chỉ việc kéo ảnh về và tráo container. Đặt máy phát tải (<code>k6</code>) chung trên chính VPS đang bị đo cũng lặp lại y hệt lỗi "hai việc nặng đánh nhau trên cùng CPU và ổ đĩa" đó.</p></div>

<h4>Demo 1 (chạy thật): Đo tận mắt chuyện đặt chung máy phát tải làm méo cùng một API thế nào</h4>
<p>Demo 1 dưới đây <strong>không cần gói npm ngoài</strong> (chạy thẳng trên Node 22+) và đo <strong>đúng một hàm API HTTP duy nhất</strong> trên <code>127.0.0.1:19731</code> ở ba cách bố trí: (A) server và máy phát tải chạy chung một tiến trình Node.js (lỗi kinh điển khi mới viết script tự đo), (B) server tách sang tiến trình con riêng trên máy sạch, và (C) server ở tiến trình riêng nhưng có 10 worker CPU nền tranh tài nguyên trên cùng máy (mô phỏng chạy k6 + Prometheus + Grafana + trình duyệt chung một máy với SUT):</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-0-3-cai-lab/01-tach-may-phat-tai.mjs (trích phần cốt lõi — bản đủ ở chay/perf-0-3-cai-lab/)</span>
<span class="tok-comment">// Chạy không cần gói ngoài trên Node 22+: node chay/perf-0-3-cai-lab/01-tach-may-phat-tai.mjs</span>
const TOTAL = 2400;
const CONC = 16;
const NOISE_WORKERS = Math.max(4, os.cpus().length);

<span class="tok-comment">// Theo dõi Event Loop Utilization (ELU) qua performance.eventLoopUtilization() ở CẢ server lẫn máy phát tải,</span>
<span class="tok-comment">// đồng thời trừ mức nền ~1,2–1,4 ms của monitorEventLoopDelay({ resolution: 1 }) để ra độ trễ ròng (net_lag).</span>
<span class="tok-comment">// Chế độ A: Server HTTP mục tiêu và máy phát tải dùng CHUNG 1 vòng lặp sự kiện Node.js</span>
const sameSrv = await startSameProcessServer();
await runClosedLoad(PORT, { total: 300, concurrency: CONC, generatorCpuWork: true }); <span class="tok-comment">// chạy ấm (warm-up)</span>
await httpGetJson(PORT, '/metrics-reset');
const a = await runClosedLoad(PORT, { total: TOTAL, concurrency: CONC, generatorCpuWork: true });

<span class="tok-comment">// Chế độ B: Server HTTP mục tiêu tách sang tiến trình con riêng, máy sạch</span>
const child = await startChildServer();
await runClosedLoad(PORT, { total: 300, concurrency: CONC, generatorCpuWork: true }); <span class="tok-comment">// chạy ấm (warm-up)</span>
await httpGetJson(PORT, '/metrics-reset');
const b = await runClosedLoad(PORT, { total: TOTAL, concurrency: CONC, generatorCpuWork: true });

<span class="tok-comment">// Chế độ C: Server tiến trình riêng, nhưng CPU máy chủ bị 10 worker nền giành giật</span>
const noise = spawnNoiseWorkers(NOISE_WORKERS);
await httpGetJson(PORT, '/metrics-reset');
const c = await runClosedLoad(PORT, { total: TOTAL, concurrency: CONC, generatorCpuWork: true });</code></pre>

<p>Output thật đo trên máy soạn (macOS arm64, 10 CPU, Node v26.8.1, một lần chạy — máy bạn sẽ khác; lưu ý demo này dùng <strong>mô hình tải đóng</strong> với <code>c=16</code> worker thuần tuý để so sánh tương đối trên cùng một đoạn mã API giữa ba cách bố trí):</p>

<div class="out">=== DEMO 1: TACH MAY PHAT TAI KHOI HE THONG MUC TIEU (SUT) ===
Env: darwin arm64 | 10 CPU | Node v26.8.1 | 127.0.0.1:19731
Workload: closed model (c=16, n=2400 req/che do sau warm-up 300 req), cung 1 code API

[A. Chung tien trinh (SAI)]      rps=14865.9 | p50= 0.89ms | p95= 1.67ms | p99= 4.12ms | srv_elu=100.0% | gen_elu=100.0% | net_lag=0.71ms | err=0
[B. Tach tien trinh (SACH)]      rps=27866.6 | p50= 0.47ms | p95= 1.09ms | p99= 1.63ms | srv_elu= 95.5% | gen_elu= 98.0% | net_lag=0.00ms | err=0
[C. Chung may tranh CPU (10w)]   rps=17934.7 | p50= 0.66ms | p95= 1.95ms | p99= 2.74ms | srv_elu= 90.1% | gen_elu= 93.9% | net_lag=0.60ms | err=0</div>

<p>Nhìn kỹ ba dòng kết quả — <strong>không hề sửa lấy một dấu chấm phẩy trong mã API</strong> giữa A, B và C (lưu ý trước rằng cả ba dòng đều có <code>gen_elu &gt; 90%</code>, nên hãy đọc các tỉ lệ phần trăm dưới đây như <em>mức méo tương đối trong demo giáo dục</em>, không phải năng lực thật của server — giải thích chi tiết ở gạch đầu dòng cuối):</p>
<ul>
  <li><strong>A so với B (chung tiến trình vs tách tiến trình):</strong> trong lượt chạy demo này, nhét máy phát tải vào chung tiến trình mục tiêu làm thông lượng đo được tụt <strong>46,7%</strong> (<code>27.866,6 → 14.865,9 RPS</code>), độ trễ trung vị tăng gần gấp đôi (<code>0,47 → 0,89 ms</code>), <code>p99</code> tăng <strong>2,5×</strong> (<code>1,63 → 4,12 ms</code>) và độ bận vòng lặp (<code>ELU</code>) chạm kịch trần <code>100,0%</code> vì phía phát tải và server tranh đúng một event loop Node.js.</li>
  <li><strong>C so với B (máy sạch vs máy bị tranh CPU):</strong> dù đã tách tiến trình hệ điều hành, việc chia sẻ CPU với 10 worker nền trong demo này vẫn làm tụt <strong>35,6%</strong> RPS so với Chế độ B (<code>27.866,6 → 17.934,7 RPS</code>), đẩy <code>p95</code> từ <code>1,09 → 1,95 ms</code>, <code>p99</code> từ <code>1,63 → 2,74 ms</code>, và nâng độ trễ vòng lặp ròng (<code>net_lag</code>, đã trừ mức nền rảnh) từ <code>0,00 → 0,60 ms</code>.</li>
  <li><strong>Cách đo áp lực event loop Node.js cho đúng:</strong> đừng tin số thô từ <code>monitorEventLoopDelay({ resolution: 1 })</code> — API này cộng cả chu kỳ hẹn giờ <code>1 ms</code> lẫn sai số đánh thức của HĐH (trên vòng lặp hoàn toàn rảnh đã ra nền ~<code>1,2–1,4 ms</code>, không phải độ trễ thật!). Hãy trừ mức nền rảnh để ước lượng độ trễ ròng (<code>net_lag ≈ 0,0–0,7 ms</code> ở trên), và ưu tiên dùng <code>performance.eventLoopUtilization()</code> (<code>ELU</code>, 0%–100%) — thước đo chuẩn chỉ rõ tỉ lệ thời gian vòng lặp thực sự bận so với lúc rảnh.</li>
  <li><strong>Cảnh báo máy phát tải bão hoà ở cả ba chế độ (<code>gen_elu = 100,0% / 98,0% / 93,9%</code>):</strong> đối chiếu cột <code>gen_elu</code> với quy tắc <strong>vượt 70–80% ⇒ vô hiệu</strong> ngay bên dưới — không chỉ riêng Chế độ B, mà <em>cả ba chế độ</em> đều nằm sâu trong vùng bão hoà của máy phát tải (<code>100,0%</code> ở A, <code>98,0%</code> ở B và <code>93,9%</code> ở C). Vì máy phát tải Node.js đơn luồng đã bão hoà ở cả ba chế độ, các phần trăm ở trên (<code>46,7%</code> và <code>35,6%</code>) <strong>chỉ là thứ tự độ lớn tương đối trong demo giáo dục, không phải năng lực thật của server</strong>. Cách làm đúng để đo năng lực server là tách máy phát tải ra đa tiến trình/nhiều máy, hoặc dùng máy phát tải đa luồng như <code>k6</code> hay <code>wrk</code> sao cho CPU máy phát tải giữ dưới 70–80%.</li>
</ul>

<div class="callout warn"><p><strong>Hai quy tắc bắt buộc trước khi tin bất kỳ kết quả đo tải nào (không bao giờ bỏ qua):</strong> (1) <strong>Luôn chạy ấm (warm-up) rồi bỏ số liệu pha ấm</strong> (vd 300 request ở demo nhỏ, hoặc 30–60 giây trên staging) để JIT (V8/JVM), connection pool và bộ đệm ổn định trước khi bắt đầu ghi. (2) <strong>Luôn theo dõi CPU, ELU, file descriptor (<code>ulimit -n</code>) và cổng tạm của CHÍNH máy phát tải:</strong> nếu CPU/ELU máy phát tải vượt <strong>70–80%</strong> (như ở cả ba chế độ của Demo 1 phía trên khi <code>gen_elu</code> đạt <code>93,9%–100,0%</code>) hoặc cạn FD/cổng tạm, <strong>con số đo lập tức vô hiệu nếu dùng làm số đo năng lực server</strong> vì bạn đang đo trần của máy phát tải chứ không phải SUT. Hãy tách máy phát tải ra đa tiến trình/nhiều máy hoặc dùng <code>k6</code>/<code>wrk</code> đa luồng trước khi chốt ngưỡng.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — "Em chạy k6 trên laptop đang mở 40 tab Chrome và Docker không giới hạn CPU, thấy API chịu được 4.000 RPS ngon ơ."</strong> Một lần đo như vậy dính hai sai số ngược chiều cùng lúc: không đặt trần CPU/RAM cho container thì API mượn hết toàn bộ nhân CPU của laptop (tạo ảo giác chịu tải cao mà VPS 2 vCPU ngoài đời không bao giờ đạt được), trong khi tab Chrome và chính tiến trình k6 lại bơm nhiễu <code>p99</code> ngẫu nhiên khiến lần đo sau lệch hẳn lần trước. Hãy ghim chặt giới hạn container SUT, tắt ứng dụng nền nặng, và luôn coi số đo trên một laptop là <strong>so sánh tương đối trước/sau</strong> — tuyệt đối không mang đi cam kết dung lượng production.</p></div>

<h3>2. Hệ thống mục tiêu bằng Docker Compose: nginx + Express/Spring Boot + PostgreSQL + Redis</h3>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/docker/learn?lessonSlug=dk-9-1-file-dau-tien">Docker 9.1 — File compose đầu tiên của bạn</a>, <a href="/courses/docker/learn?lessonSlug=dk-10-1-ban-ve">Docker 10.1 — Bản vẽ của stack</a>, <a href="/courses/docker/learn?lessonSlug=dk-2-5-gioi-han-restart">Docker 2.5 — Giới hạn, chính sách khởi động lại và healthcheck</a> và <a href="/courses/deploy-vps/learn?lessonSlug=deploy-13-1-compose-tren-vps">Deploy lên VPS 13.1 — Compose trên VPS</a>: bạn đã biết cách ghép container, đặt mạng nội bộ và healthcheck. Ở bài này ta đi sâu vào những tinh chỉnh <strong>riêng cho phòng lab hiệu năng</strong>: khoá cứng phiên bản ảnh (không bao giờ dùng <code>:latest</code>), ghim chặt trần CPU/RAM sát VPS thật, bật sẵn <code>pg_stat_statements</code> lúc PostgreSQL khởi động, bật <code>keepalive</code> trong <code>nginx</code> và gắn thêm hồ sơ Spring Boot chạy song song.</p></div>

<p>Mỗi yêu cầu đi vào hệ thống LabFlow (và kiến trúc giống <code>cuongthai.com</code>) đều đi qua bốn tầng trước khi trả kết quả. Nhìn rõ chồng tầng giúp bạn đo tách bạch từng chặng khi độ trễ tăng:</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Máy phát tải</span><span class="lz-v"><code>k6</code> hoặc <code>ab</code> bắn HTTP vào <code>http://127.0.0.1:8080</code> (không chọc thẳng vào cổng CSDL/Redis nội bộ).</span></div>
<div class="lz-layer"><span class="lz-k">nginx (:8080)</span><span class="lz-v">Reverse proxy (máy chủ đại diện ngược) bật <code>keepalive</code> tới upstream, dùng lại kết nối HTTP/1.1 và ghi log tách <code>$request_time</code> (tổng thời gian) khỏi <code>$upstream_response_time</code> (thời gian riêng của backend).</span></div>
<div class="lz-layer"><span class="lz-k">API (:3000 / :8080)</span><span class="lz-v"><strong>Express / Node.js 22</strong> (<code>api:3000</code>, mặc định, <code>1.0 CPU / 512 MB</code>, <code>/metrics</code>) hoặc <strong>Spring Boot / Java 21</strong> (<code>api-spring:8080</code> bật thêm qua <code>--profile spring</code>, <code>1.0 CPU / 768 MB</code>, <code>/actuator/prometheus</code>).</span></div>
<div class="lz-layer"><span class="lz-k">Redis (:6379) &amp; PostgreSQL (:5432)</span><span class="lz-v"><code>Redis 7</code> làm bộ đệm nóng (có trần bộ nhớ) và <code>PostgreSQL 16</code> bật sẵn <code>pg_stat_statements</code> với bảng mẫu từ 200.000 dòng trở lên.</span></div>
</div>

<p>Giờ bạn tự viết tệp <code>docker-compose.lab.yml</code> cho máy mình. Bài đưa yêu cầu và gợi ý, không đưa tệp hoàn chỉnh. Ba quyết định giúp lab an toàn và chạy lại được: (1) mọi cổng mở ra máy chủ đều gắn chặt vào <code>127.0.0.1</code> để không lộ ra mạng LAN/Internet, (2) mọi ảnh đều khoá số phiên bản cố định thay vì <code>:latest</code>, và (3) <code>api-spring</code> cùng <code>k6</code> đặt trong <code>profiles</code> để chỉ bật đúng thứ cần dùng:</p>

<ul>
  <li><code>docker compose -f docker-compose.lab.yml config</code> không báo lỗi.</li>
  <li>Sau <code>up -d</code>, <code>docker compose -f docker-compose.lab.yml ps</code> hiện <code>healthy</code> cho API, PostgreSQL và Redis.</li>
  <li><code>curl -i http://127.0.0.1:8080/api/rooms</code> trả <code>200</code> qua nginx.</li>
  <li>Mọi cổng mở ra đều bắt đầu bằng <code>127.0.0.1</code>. Mọi ảnh có phiên bản cố định. Mọi container có trần CPU và RAM.</li>
  <li><code>SELECT count(*) FROM pg_stat_statements;</code> chạy được trong CSDL lab.</li>
</ul>
<details><summary><strong>Gợi ý nấc 1/3 — hướng nghĩ</strong></summary>
<ul>
  <li>Liệt kê các container theo thứ tự phải sẵn sàng.</li>
  <li>Với từng container, hỏi xem ai cần chạm vào nó: trình duyệt của bạn, hay chỉ các container khác? Chỉ nhóm đầu mới cần mở cổng.</li>
  <li>Công cụ nào không cần bật suốt? Profile giúp chúng tắt sẵn.</li>
</ul>
</details>

<details><summary><strong>Gợi ý nấc 2/3 — API cần dùng và bài cần ôn</strong></summary>
<p>Dùng <code>healthcheck</code>, <code>depends_on</code> với <code>condition: service_healthy</code>, <code>cpus</code>, <code>mem_limit</code> và <code>profiles</code>. Với PostgreSQL, tra <code>shared_preload_libraries</code>; với Redis, tra <code>--maxmemory</code> và <code>--maxmemory-policy</code>; với Prometheus, tra <code>--web.enable-remote-write-receiver</code>. Đọc <a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-5-moi-truong">Bài 2.5</a> để biết cách làm lab giống production.</p>
</details>

<details><summary><strong>Gợi ý nấc 3/3 — khung mã có TODO</strong></summary>
<pre><code class="language-yaml"><span class="tok-comment"># docker-compose.lab.yml — khung</span>
services:
  nginx:
    image: nginx:1.27-alpine
    cpus: "0.5"
    mem_limit: 128m
    ports: [] <span class="tok-comment"># TODO 1: cổng 8080 của riêng máy bạn, không phải của cả mạng</span>
    volumes:
      - ./nginx.conf:/etc/nginx/nginx.conf:ro
    depends_on: {} <span class="tok-comment"># TODO 2: chờ tới khi API khoẻ, không chỉ là đã khởi động</span>

  api:
    build: ./labflow-express
    cpus: null <span class="tok-comment"># TODO 3: giới hạn giống máy chủ bạn muốn mô phỏng</span>
    mem_limit: null <span class="tok-comment"># TODO 3</span>
    environment:
      NODE_ENV: production
      PORT: "3000"
      DATABASE_URL: null <span class="tok-comment"># TODO 4: các container gọi PostgreSQL bằng tên máy nào?</span>
      REDIS_URL: null <span class="tok-comment"># TODO 4</span>
    healthcheck: null <span class="tok-comment"># TODO 5: gọi /healthz từ bên trong container</span>

  postgres:
    image: postgres:16-alpine
    environment:
      POSTGRES_USER: labflow
      POSTGRES_PASSWORD: labflow
      POSTGRES_DB: labflow
    volumes:
      - ./init-pg.sql:/docker-entrypoint-initdb.d/01-extensions.sql:ro
    command: [] <span class="tok-comment"># TODO 6: nạp pg_stat_statements ngay khi server khởi động</span>
    healthcheck: null <span class="tok-comment"># TODO 5</span>

  <span class="tok-comment"># TODO 7: redis có trần bộ nhớ, có chính sách đẩy khoá, không ghi đĩa</span>
  <span class="tok-comment"># TODO 8: prometheus. Cờ nào cho phép nó nhận số liệu k6 đẩy sang?</span>
  <span class="tok-comment"># TODO 9: grafana ở 127.0.0.1:3001</span>
  <span class="tok-comment"># TODO 10: api-spring, chỉ bật khi dùng profile spring</span>

  k6:
    profiles: ["loadgen"]
    image: grafana/k6:0.54.0
    volumes:
      - ./k6:/scripts:ro
    environment:
      BASE_URL: null <span class="tok-comment"># TODO 11: bên trong container này, 127.0.0.1 là máy nào?</span>
      K6_PROMETHEUS_RW_SERVER_URL: null <span class="tok-comment"># TODO 11</span>
      K6_PROMETHEUS_RW_TREND_STATS: null <span class="tok-comment"># TODO 12: p50, p95 và p99</span>
    command: ["run", "-o", "experimental-prometheus-rw", "/scripts/lab-smoke.js"]</code></pre>
</details>

<p><em>(Cụm này không chạy khi soạn bài. Demo 1, 2 và 3 bên dưới chạy thật PostgreSQL, Redis, HTTP và <code>/metrics</code> mà không cần Docker.)</em> Ba chi tiết rất dễ quên:</p>
<ul>
  <li><strong>Bật đủ <code>pg_stat_statements</code>:</strong> cờ <code>shared_preload_libraries=pg_stat_statements</code> mới chỉ nạp thư viện vào bộ nhớ PostgreSQL — khung 5 trên Grafana sẽ trống trơn nếu chưa tạo extension trong CSDL. Đặt đúng một dòng <code>CREATE EXTENSION IF NOT EXISTS pg_stat_statements;</code> vào tệp <code>./init-pg.sql</code> (ảnh Docker PostgreSQL tự chạy các tệp trong <code>/docker-entrypoint-initdb.d/</code> khi khởi tạo volume mới; nếu dùng volume cũ, hãy chạy tay lệnh <code>CREATE EXTENSION</code> đó một lần qua <code>psql</code>).</li>
  <li><strong>Cách chạy <code>k6</code> qua Compose và vì sao đặt <code>BASE_URL=http://nginx:80</code> cùng <code>K6_PROMETHEUS_RW_TREND_STATS</code>:</strong> vì dịch vụ <code>k6</code> nằm trong <code>profiles: ["loadgen"]</code>, bạn kích hoạt nó theo từng lượt bằng lệnh <code>docker compose -f docker-compose.lab.yml --profile loadgen run --rm k6</code> (hoặc <code>docker compose --profile loadgen run --rm k6</code> nếu đặt tên tệp là <code>docker-compose.yml</code>). Bên trong container <code>k6</code>, <code>127.0.0.1</code> là chính container đó nên gọi vào sẽ báo <code>connection refused</code>; đặt <code>BASE_URL=http://nginx:80</code> giúp k6 gọi qua mạng nội bộ của Compose, còn chạy k6 ngoài máy chủ (host) thì mặc định trỏ <code>http://127.0.0.1:8080</code>. Biến <code>K6_PROMETHEUS_RW_TREND_STATS="p(50),p(95),p(99)"</code> bảo đảm k6 xuất đủ cả ba phân vị thay vì chỉ xuất <code>p(99)</code> mặc định.</li>
  <li><strong>Cách đổi lưu lượng và số liệu sang Spring Boot (<code>api-spring</code>):</strong> thêm cờ <code>--profile spring</code> chỉ <em>bật thêm</em> <code>api-spring</code> chạy song song với <code>api</code> — nó <strong>không tự thay thế</strong> <code>api</code>, vì <code>nginx.conf</code> vẫn trỏ <code>server api:3000</code> và <code>prometheus.yml</code> vẫn kéo <code>api:3000/metrics</code>. Để lưu lượng và số liệu đi qua Spring Boot thật sự: (1) bật thêm bằng <code>docker compose -f docker-compose.lab.yml --profile spring up -d</code> (và tuỳ chọn dừng Express bằng <code>docker compose -f docker-compose.lab.yml stop api</code> để khỏi chiếm tài nguyên nhàn rỗi, hoặc đổi <code>nginx.depends_on</code> sang <code>api-spring</code>), (2) sửa upstream trong <code>nginx.conf</code> sang <code>server api-spring:8080;</code> rồi khởi động lại <code>nginx</code>, và (3) đổi <code>prometheus.yml</code> sang <code>metrics_path: /actuator/prometheus</code> cùng <code>targets: ["api-spring:8080"]</code> (hoặc thêm job scrape thứ hai) rồi khởi động lại <code>prometheus</code>. Hãy cho <code>api-spring</code> một <code>healthcheck</code> gọi <code>/actuator/health</code>, đặt trần vùng nhớ heap bằng <code>-XX:MaxRAMPercentage=75.0</code> thay vì <code>-Xmx</code> cứng (sẽ đi sâu ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-7-3-gc">Bài 7.3</a>) và xuất chỉ số qua Micrometer (đã học ở <a href="/courses/spring-boot/learn?lessonSlug=sb-15-2-micrometer-prometheus">Spring Boot 15.2 — Số đo với Micrometer và Prometheus</a>).</li>
</ul>

<div class="callout warn"><p><strong>Cấu hình học trên một laptop vs Vùng 1–3 (và lưu ý VM của Docker Desktop):</strong> Cách bố trí này gom cả <code>k6</code>, <code>prometheus</code> và <code>grafana</code> chung một máy với SUT — đây là <strong>cấu hình rút gọn để học trên duy nhất một laptop</strong>, tạm bù bằng trần <code>cpus</code>/<code>mem_limit</code> trên từng container. Khi đo thật để chốt dung lượng (đúng kiến trúc Vùng 1–3 và tiêu chuẩn phỏng vấn Senior bên dưới), phải tách <code>k6</code> sang máy phát tải riêng và đặt Prometheus/Grafana ngoài máy SUT. Ngoài ra, trên <strong>macOS và Windows</strong>, Docker Desktop chạy toàn bộ container bên trong một máy ảo Linux (VM) nên trần <code>cpus</code>/<code>mem_limit</code> của container được chia từ <em>hạn mức của chính VM đó</em> (Docker Desktop → Settings → Resources) chứ không trực tiếp từ phần cứng thật — hãy cấp VM lớn hơn tổng giới hạn các container, và chỉ dùng số đo Docker trên laptop để so sánh tương đối trước/sau.</p></div>

<p>Bên cạnh đó, bạn viết một tệp <code>nginx.conf</code> nhỏ để giữ kết nối sống tới backend và ghi riêng thời gian phản hồi của từng tầng (nối tiếp <a href="/courses/nginx/learn?lessonSlug=nginx-9-1-khoi-upstream">Nginx 9.1 — Khối upstream</a> và <a href="/courses/nginx/learn?lessonSlug=nginx-10-1-log-mac-dinh-bo-sot">Nginx 10.1 — Định dạng log mặc định bỏ sót cái gì</a>; ta sẽ tối ưu sâu bộ đệm, nén và timeout ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-10-4-mang-nginx">Bài 10.4</a>):</p>

<ul>
  <li><code>nginx -t</code> trong container xanh.</li>
  <li>Mỗi dòng log có hai con số thời gian: tổng cộng và riêng của backend.</li>
  <li>Kết nối tới API được dùng lại khi có tải.</li>
</ul>
<details><summary><strong>Gợi ý nấc 1/3 — hướng nghĩ</strong></summary>
<ul>
  <li>Không có keep-alive thì trước mỗi request nginx phải làm thêm việc gì?</li>
</ul>
</details>

<details><summary><strong>Gợi ý nấc 2/3 — API cần dùng và bài cần ôn</strong></summary>
<p>Dùng <code>log_format</code> với <code>$request_time</code> và <code>$upstream_response_time</code>, <code>keepalive</code> trong khối <code>upstream</code>, <code>proxy_http_version</code> và header <code>Connection</code> rỗng. <a href="/courses/performance-load-testing/learn?lessonSlug=perf-10-4-mang-nginx">Bài 10.4</a> giải thích vì sao.</p>
</details>

<details><summary><strong>Gợi ý nấc 3/3 — khung mã có TODO</strong></summary>
<pre><code class="language-nginx"><span class="tok-comment"># nginx.conf — khung</span>
events { worker_connections 2048; }

http {
  <span class="tok-comment"># TODO 1: định dạng log có tổng thời gian và thời gian riêng của backend</span>

  upstream labflow_api {
    <span class="tok-comment"># TODO 2: server API, và giữ sẵn bao nhiêu kết nối rảnh</span>
  }

  server {
    listen 80;
    location / {
      <span class="tok-comment"># TODO 3: chuyển request đi. Cần hai thiết lập nào thì keep-alive mới thật sự có tác dụng?</span>
    }
  }
}</code></pre>
</details>
<p><em>(Vì sao <code>keepalive</code> và header <code>Connection</code> rỗng chống cạn cổng kết nối tạm dưới tải sẽ được phân tích kỹ ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-10-4-mang-nginx">Bài 10.4</a>.)</em></p>

<h3>3. Bảng số liệu quan sát trực tiếp: k6 + Prometheus + Grafana</h3>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/observability-monitoring/learn?lessonSlug=obs-0-3-dung-moi-truong">Observability 0.3 — Dựng bộ đồ nghề để đo</a> và <a href="/courses/observability-monitoring/learn?lessonSlug=obs-10-1-danh-cho-ai">Observability 10.1 — Cái bảng này dành cho ai?</a>: bạn đã quen cách Prometheus kéo chỉ số và nguyên tắc vẽ bảng Grafana. Điểm khác biệt sống còn khi đo tải là <strong>đối chiếu cùng trục thời gian</strong>: đặt đồ thị phía khách hàng (RPS, p95/p99, tỉ lệ lỗi từ k6) ngay phía trên đồ thị bên trong máy chủ (CPU, độ trễ vòng lặp, kết nối CSDL) để nhìn thấy ngay giây nào khách chờ lâu thì bộ phận nào vừa nghẽn.</p></div>

<p>Vì sao chỉ đọc bảng tóm tắt cuối cùng mà k6 in ra terminal là chưa đủ? Vì k6 chỉ đứng ở <em>cửa quán</em> ("lúc 14:05 khách chờ 420 ms"), nó không biết <em>bếp nào bên trong đang kẹt</em> lúc 14:05 — CPU của Node.js, khoá dòng ở PostgreSQL, đẩy khoá ở Redis, hay container bị bóp CPU? Đẩy luồng chỉ số từ k6 thẳng vào Prometheus qua Remote Write (ghi từ xa) giúp Grafana vẽ hai góc nhìn chồng khớp trên cùng trục thời gian:</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">k6 đẩy chỉ số phía khách</span><span class="lz-d"><code>k6 run -o experimental-prometheus-rw</code> gửi liên tục <code>http_req_duration</code>, số VU và tỉ lệ lỗi sang Prometheus mỗi 5 giây theo mặc định (chỉnh được qua <code>K6_PROMETHEUS_RW_PUSH_INTERVAL</code>).</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Prometheus kéo từ SUT</span><span class="lz-d">Cứ 5 giây, Prometheus kéo <code>/metrics</code> của Express/Spring Boot (cộng thêm exporter PostgreSQL/Redis/cAdvisor nếu bật).</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Grafana ghép chung 1 trang</span><span class="lz-d">Đặt biểu đồ p95 phía khách ngay trên độ trễ vòng lặp, mức dùng CPU và thời gian truy vấn DB trên cùng mốc giờ.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Đánh dấu mốc đầu/cuối</span><span class="lz-d">Ghi chú mã lần đo và thời điểm bắt đầu/kết thúc để đặt Lần #1 (trước sửa) cạnh Lần #2 (sau sửa) mà không nhầm.</span></div>
</div>

<p>Đặt nhịp kéo (<code>scrape_interval</code>) ngắn 5 giây cho các bài test lab ngắn (production thường đặt 15–30 giây để tiết kiệm ổ đĩa, nhưng nhịp 30 giây sẽ bỏ lọt trọn một cú sốc tải kéo dài 20 giây!):</p>

<ul>
  <li><code>http://127.0.0.1:9090/targets</code> hiện cả hai job là <code>UP</code>.</li>
  <li>Cứ 5 giây có một giá trị mới.</li>
</ul>
<details><summary><strong>Gợi ý nấc 1/3 — hướng nghĩ</strong></summary>
<ul>
  <li>Prometheus cũng chạy trong container. Nó biết API qua tên nào?</li>
</ul>
</details>

<details><summary><strong>Gợi ý nấc 2/3 — API cần dùng và bài cần ôn</strong></summary>
<p>Dùng <code>scrape_interval</code>, <code>metrics_path</code> và <code>static_configs.targets</code>. Đọc <a href="/courses/performance-load-testing/learn?lessonSlug=perf-4-4-xuat-so-lieu">Bài 4.4</a> để hiểu đường đi từ k6 sang Prometheus.</p>
</details>

<details><summary><strong>Gợi ý nấc 3/3 — khung mã có TODO</strong></summary>
<pre><code class="language-yaml"><span class="tok-comment"># prometheus.yml — khung</span>
global:
  scrape_interval: null <span class="tok-comment"># TODO 1: đủ ngắn để thấy một cú sốc 20 giây</span>

scrape_configs:
  - job_name: "labflow-api"
    metrics_path: /metrics
    static_configs:
      - targets: [] <span class="tok-comment"># TODO 2: tên dịch vụ, không phải localhost</span>
  <span class="tok-comment"># TODO 3: job thứ hai cho chính Prometheus</span></code></pre>
</details>
<p><em>(Demo 3 bên dưới chạy thật một endpoint <code>/metrics</code> bằng Node.js, đúng định dạng văn bản mà Prometheus đọc.)</em></p>

<p>Tiếp theo, bạn viết kịch bản <code>k6</code> nhỏ đầu tiên (<code>k6/lab-smoke.js</code>) để kiểm tra thông suốt toàn tuyến (máy phát tải → nginx → API → Prometheus → Grafana) trước khi chạy tải nặng. Chi tiết kịch bản k6, executor và xuất số liệu bạn sẽ học kỹ ở Chương 3 và <a href="/courses/performance-load-testing/learn?lessonSlug=perf-4-4-xuat-so-lieu">Bài 4.4</a>:</p>

<ul>
  <li>Lượt chạy kéo dài 30 giây với 5 người dùng ảo.</li>
  <li>k6 thoát với mã <code>0</code> khi cả hai ngưỡng đạt. Thử hạ giới hạn p95 xuống 1 ms một lần: mã thoát phải đổi thành <code>99</code>.</li>
  <li>Các yêu cầu hiện trên Grafana với nhãn <code>endpoint=list_rooms</code>.</li>
</ul>
<details><summary><strong>Gợi ý nấc 1/3 — hướng nghĩ</strong></summary>
<ul>
  <li>Kịch bản này không đo sức chứa. Nó chỉ trả lời một câu: mọi mắt xích trên đường đi có chạy không?</li>
</ul>
</details>

<details><summary><strong>Gợi ý nấc 2/3 — API cần dùng và bài cần ôn</strong></summary>
<p>Dùng <code>http.get</code>, <code>check</code>, <code>sleep</code> và <code>thresholds</code>. Đọc <a href="/courses/performance-load-testing/learn?lessonSlug=perf-3-2-script-dau">Bài 3.2</a> về kịch bản đầu tiên và <a href="/courses/performance-load-testing/learn?lessonSlug=perf-3-3-threshold">Bài 3.3</a> về ngưỡng.</p>
</details>

<details><summary><strong>Gợi ý nấc 3/3 — khung mã có TODO</strong></summary>
<pre><code class="language-javascript"><span class="tok-comment">// k6/lab-smoke.js — khung</span>
import http from 'k6/http';
import { check, sleep } from 'k6';

const BASE_URL = __ENV.BASE_URL || 'http://127.0.0.1:8080';

export const options = {
  vus: 5,
  duration: '30s',
  thresholds: {
    <span class="tok-comment">// TODO 1: dưới 1% yêu cầu lỗi</span>
    <span class="tok-comment">// TODO 2: p95 dưới mục tiêu của bạn</span>
  },
};

export default function () {
  <span class="tok-comment">// TODO 3: GET danh sách phòng và gắn nhãn endpoint=list_rooms cho yêu cầu</span>
  <span class="tok-comment">// TODO 4: check mã trạng thái</span>
  <span class="tok-comment">// TODO 5: nghỉ một chút như người thật</span>
  throw new Error('TODO');
}</code></pre>
</details>

<h4>Lỗi hay gặp</h4>
<ul>
  <li>Container k6 gọi <code>127.0.0.1</code> và nhận <code>connection refused</code>. Bên trong container, địa chỉ đó là chính container.</li>
  <li>Đã nạp <code>pg_stat_statements</code> nhưng chưa ai chạy <code>CREATE EXTENSION</code>. Khung biểu đồ sẽ trống.</li>
  <li>Khung p50 và p95 trống, vì k6 chỉ gửi p99 nếu bạn không yêu cầu thêm.</li>
  <li>Cổng không có <code>127.0.0.1</code> ở trước sẽ mở CSDL thử nghiệm ra cả mạng.</li>
</ul>
<p><em>(k6 không chạy khi soạn bài. Demo 3 bên dưới phát tải và chấm theo ngưỡng thật bằng <code>ab</code>.)</em></p>

<p><strong>Bảng Grafana một trang cho phòng lab — 6 khung hình cần ghim từ ngày đầu</strong> (ta sẽ hệ thống hoá thành phương pháp USE, RED và Bốn tín hiệu vàng ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-4-use-red">Bài 1.4</a>):</p>
<table>
<thead>
<tr><th>Khung biểu đồ</th><th>Nguồn dữ liệu</th><th>Biến động đột ngột cho bạn biết điều gì ngay lập tức</th></tr>
</thead>
<tbody>
<tr><td><strong>1. RPS phía khách &amp; số VU đang chạy</strong></td><td>k6 (Remote Write)</td><td>Xác nhận tải thực sự tăng đúng kịch bản — nếu số VU tăng mà RPS đi ngang, SUT (hoặc chính máy phát tải) đã chạm ngưỡng bão hoà.</td></tr>
<tr><td><strong>2. Độ trễ phía khách (p50 / p95 / p99)</strong></td><td>k6 (Remote Write)</td><td>Tách tốc độ bình thường (<code>p50</code>) khỏi nỗi đau đuôi phân phối (<code>p99</code>); nhìn rõ điểm "đầu gối" bắt đầu vọt lên. <em>Lưu ý:</em> phải đặt <code>K6_PROMETHEUS_RW_TREND_STATS="p(50),p(95),p(99)"</code> — mặc định <code>experimental-prometheus-rw</code> chỉ xuất <code>p(99)</code> nên khung <code>p50</code>/<code>p95</code> sẽ trống.</td></tr>
<tr><td><strong>3. Tỉ lệ lỗi HTTP (4xx / 5xx)</strong></td><td>k6 + nginx / API</td><td>Phân biệt từ chối chủ động (429 giới hạn tốc độ) với sập thật phía máy chủ (502/503/504 quá hạn).</td></tr>
<tr><td><strong>4. CPU, RAM &amp; Event Loop / Thread của API</strong></td><td><code>/metrics</code> của API</td><td>Chỉ rõ độ trễ vòng lặp sự kiện Node.js hay luồng/GC của JVM đang làm bản thân tầng ứng dụng khựng lại.</td></tr>
<tr><td><strong>5. Kết nối &amp; thời gian truy vấn PostgreSQL</strong></td><td><code>pg_stat_statements</code> / exporter</td><td>Lộ cạn connection pool, chờ khoá dòng, hoặc một câu SQL nặng nuốt 80% tổng thời gian CSDL.</td></tr>
<tr><td><strong>6. Tỉ lệ trúng &amp; đẩy khoá của Redis</strong></td><td>Redis <code>INFO</code> / exporter</td><td>Xác nhận bộ đệm đã ấm và không bị đẩy mất khoá nóng do tràn trần <code>maxmemory</code>.</td></tr>
</tbody>
</table>

<h3>4. Bộ công cụ chạy lab không cần Docker nặng: dựng trọn thư mục cong-cu/ trên máy bạn</h3>
<p>Docker Compose rất tuyệt cho các bài đo ghép đủ tầng, nhưng xuyên suốt Chương 1–14 bạn sẽ chạy hàng chục thí nghiệm ngắn 5 giây (đo tác động chỉ mục, cỡ connection pool, bộ đệm Redis, nhân bản streaming, profiling). Việc dựng một cụm PostgreSQL hoặc Redis mới tinh trên <code>127.0.0.1</code> trong chưa đầy một giây — rồi tự tắt và xoá sạch thư mục tạm lúc kết thúc — giúp mọi thí nghiệm chạy nhanh và không bao giờ dính dữ liệu rác từ lần trước.</p>
<p>Mọi demo thực hành trong khoá này đều gọi hai tệp tiện ích nhỏ gọn nằm ở <code>cong-cu/pg-tam.mjs</code> và <code>cong-cu/redis-tam.mjs</code>. Vì máy bạn <strong>chưa có sẵn</strong> thư mục <code>cong-cu/</code> này, hãy tạo ngay thư mục <code>cong-cu/</code> ở gốc dự án học của bạn và lưu <strong>nguyên văn</strong> hai tệp dưới đây (nhờ đó từ Chương 1 đến Chương 14 bạn sẽ không bao giờ gặp lỗi <code>Cannot find module</code>).</p>

<h4>Tệp 1: <code>cong-cu/pg-tam.mjs</code> (chép nguyên văn)</h4>
<pre><code class="language-javascript">// cong-cu/pg-tam.mjs — bật một cụm PostgreSQL TẠM (chỉ TCP 127.0.0.1, không unix socket) cho demo, tắt + xoá khi xong. Dựng 06/12/2026.
//   import { batPgTam, taoReplica } from '../../cong-cu/pg-tam.mjs';
//   const pg = await batPgTam(19710);                                  // cổng TRONG dải của khoá; mặc định PostgreSQL 14 (bản trên PATH)
//   const pg18 = await batPgTam(19711, { phienBan: 18 });              // PostgreSQL 18 (bản ở /opt/homebrew/opt/postgresql@18/bin)
//   const pg2 = await batPgTam(19712, { conf: ['wal_level=replica', 'archive_mode=on', "archive_command='cp %p /duong/dan/%f'"] });
//   console.log(pg.psql('SELECT version();'));                         // chạy psql đồng bộ, trả stdout (đã trim); lỗi SQL ⇒ ném lỗi kèm stderr
//   pg.psql('…', { db: 'labflow' }) ; pg.chay('pgbench', ['-i', '-s', '5', 'postgres'])   // chạy công cụ cùng phiên bản (tự thêm -h/-p/-U)
//   const rep = await taoReplica(pg, 19713);                           // pg_basebackup -R ⇒ bản sao streaming chạy ở cổng 19713
//   … demo …
//   await rep.tat(); await pg.tat();                                   // LUÔN tắt (đặt trong finally) — tắt nhanh (SIGINT) rồi xoá thư mục dữ liệu
// Thư mục dữ liệu: &lt;thư mục làn&gt;/tmp/pg-&lt;cổng&gt;-&lt;ngẫu nhiên&gt;/ (giữ lại sau khi tắt nếu batPgTam(…, { giu: true })).
// pg.thuMuc = thư mục dữ liệu; pg.bin(ten) = đường dẫn tuyệt đối tới công cụ cùng phiên bản (pg_ctl, pg_basebackup, pg_upgrade, pgbench…).
// Người dùng siêu cấp: postgres, xác thực trust (CHỈ cho lab trên máy — production KHÔNG BAO GIỜ trust).
import { spawn, execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const LAN = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
// Thư mục chứa postgres/initdb/psql: biến môi trường PG_BIN (hoặc PG_BIN_14 / PG_BIN_18) thắng; không có thì thử thư mục Homebrew,
// cuối cùng hỏi &#96;pg_config --bindir&#96; của bản PostgreSQL trên PATH (Linux: /usr/lib/postgresql/&lt;bản&gt;/bin; Windows: …&#92;&#92;PostgreSQL&#92;&#92;&lt;bản&gt;&#92;&#92;bin).
function timBin(phienBan) {
  const env = process.env[&#96;PG_BIN_&#36;{phienBan}&#96;] || (phienBan === 14 || !phienBan ? process.env.PG_BIN : undefined);
  if (env) return env;
  const brew = &#96;/opt/homebrew/opt/postgresql@&#36;{phienBan}/bin&#96;;
  if (phienBan &amp;&amp; fs.existsSync(&#96;&#36;{brew}/postgres&#96;)) return brew;
  try { return execFileSync('pg_config', ['--bindir'], { encoding: 'utf8' }).trim(); } catch {}
  throw new Error(&#96;không tìm thấy PostgreSQL &#36;{phienBan ?? ''} — đặt PG_BIN=&lt;thư mục chứa postgres, initdb, psql&gt;&#96;);
}
const ngu = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));

function khoiDong(bin, thuMuc, port, conf) {
  const args = ['-D', thuMuc, '-p', String(port), '-c', 'listen_addresses=127.0.0.1', '-c', 'unix_socket_directories=', ...conf.flatMap((c) =&gt; ['-c', c])];
  const p = spawn(&#96;&#36;{bin}/postgres&#96;, args, { stdio: ['ignore', 'pipe', 'pipe'] });
  let log = ''; p.stdout.on('data', (d) =&gt; (log += d)); p.stderr.on('data', (d) =&gt; (log += d));
  return { p, log: () =&gt; log };
}
async function choSan(bin, port, tt) {
  const han = Date.now() + 20000;
  for (;;) {
    try { execFileSync(&#96;&#36;{bin}/pg_isready&#96;, ['-h', '127.0.0.1', '-p', String(port), '-q']); return; } catch {}
    if (/&#69;PERM|Operation not permitted/.test(tt.log())) { tt.p.kill('SIGINT'); throw new Error('Kết nối/khởi động PostgreSQL bị SANDBOX chặn (&#69;PERM) — không phải lỗi demo; chạy lệnh này ngoài sandbox rồi mới chép output'); }
    if (tt.p.exitCode !== null || Date.now() &gt; han) { tt.p.kill('SIGINT'); throw new Error('postgres không lên: ' + tt.log().slice(-600)); }
    await ngu(100);
  }
}
function vo(bin, thuMuc, port, tt, giu) {
  const coBan = ['-h', '127.0.0.1', '-p', String(port), '-U', 'postgres'];
  return {
    port, thuMuc, url: &#96;postgresql://postgres@127.0.0.1:&#36;{port}/postgres&#96;,
    bin: (ten) =&gt; &#96;&#36;{bin}/&#36;{ten}&#96;,
    log: () =&gt; tt.log(),
    psql(sql, { db = 'postgres', them = [] } = {}) {
      try { return execFileSync(&#96;&#36;{bin}/psql&#96;, [...coBan, '-X', '-q', '-A', '-t', '-v', 'ON_ERROR_STOP=1', ...them, '-d', db, '-c', sql], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim(); }
      catch (e) { throw new Error(&#96;psql lỗi: &#36;{String(e.stderr || e.message).trim()}&#96;); }
    },
    chay(ten, args = [], { coBanTruoc = true } = {}) {
      return execFileSync(&#96;&#36;{bin}/&#36;{ten}&#96;, coBanTruoc ? [...coBan, ...args] : args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
    },
    tat: () =&gt; new Promise((r) =&gt; {
      const xong = () =&gt; { if (!giu) fs.rmSync(thuMuc, { recursive: true, force: true }); r(); };
      if (tt.p.exitCode !== null) return xong();
      tt.p.once('exit', xong); tt.p.kill('SIGINT');   // SIGINT = fast shutdown
    }),
  };
}
export async function batPgTam(port, { phienBan = 14, conf = [], giu = false } = {}) {
  const bin = timBin(phienBan);
  fs.mkdirSync(&#96;&#36;{LAN}/tmp&#96;, { recursive: true });
  const thuMuc = &#96;&#36;{LAN}/tmp/pg-&#36;{port}-&#36;{crypto.randomBytes(3).toString('hex')}&#96;;
  execFileSync(&#96;&#36;{bin}/initdb&#96;, ['-D', thuMuc, '-U', 'postgres', '-A', 'trust', '-E', 'UTF8', '--locale=C', '--no-sync'], { stdio: 'ignore' });
  const tt = khoiDong(bin, thuMuc, port, conf);
  await choSan(bin, port, tt);
  return vo(bin, thuMuc, port, tt, giu);
}
// taoReplica(chinh, cổng) — bản sao streaming của cụm &#96;chinh&#96; (cùng phiên bản), dựng bằng pg_basebackup -R (tự ghi primary_conninfo + standby.signal).
export async function taoReplica(chinh, port, { conf = [], giu = false } = {}) {
  const bin = path.dirname(chinh.bin('postgres'));
  const thuMuc = &#96;&#36;{LAN}/tmp/pg-&#36;{port}-&#36;{crypto.randomBytes(3).toString('hex')}&#96;;
  execFileSync(&#96;&#36;{bin}/pg_basebackup&#96;, ['-h', '127.0.0.1', '-p', String(chinh.port), '-U', 'postgres', '-D', thuMuc, '-R', '-X', 'stream', '--no-sync'], { stdio: 'ignore' });
  fs.chmodSync(thuMuc, 0o700);
  const tt = khoiDong(bin, thuMuc, port, conf);
  await choSan(bin, port, tt);
  return vo(bin, thuMuc, port, tt, giu);
}</code></pre>

<p><strong>Giải thích từng phần của <code>pg-tam.mjs</code>:</strong></p>
<ul>
  <li><code>timBin(phienBan)</code> tìm thư mục chứa bộ lệnh PostgreSQL theo thứ tự ưu tiên: biến <code>PG_BIN_&lt;phiên-bản&gt;</code> → biến <code>PG_BIN</code> → đường dẫn Homebrew trên Mac Apple Silicon (<code>/opt/homebrew/opt/postgresql@&lt;v&gt;/bin</code>) → lệnh <code>pg_config --bindir</code> trên <code>PATH</code>.</li>
  <li><code>batPgTam(port, { conf })</code> khởi tạo thư mục dữ liệu dùng một lần trong <code>tmp/pg-&lt;cổng&gt;-&lt;ngẫu-nhiên&gt;</code> bằng <code>initdb -A trust --no-sync</code>, rồi bật <code>postgres</code> chỉ lắng nghe trên <code>127.0.0.1</code> và tắt Unix socket để không đụng độ dịch vụ PostgreSQL chính đang chạy ở cổng 5432 trên máy bạn. <em>Lưu ý: xác thực <code>trust</code> CHỈ dùng cho lab tạm trên <code>127.0.0.1</code> — tuyệt đối không dùng trên staging hay production.</em></li>
  <li><code>choSan()</code> gọi <code>pg_isready</code> mỗi 100 ms cho tới khi cụm sẵn sàng nhận truy vấn (thường chưa đầy 1 giây).</li>
  <li><code>vo()</code> trả về bộ hàm gọn tay: <code>pg.psql(sql)</code> chạy SQL đồng bộ và ném lỗi ngay khi câu lệnh hỏng (<code>ON_ERROR_STOP=1</code>), <code>pg.chay('pgbench', [...])</code> gọi công cụ cùng phiên bản kèm sẵn <code>-h 127.0.0.1 -p &lt;cổng&gt; -U postgres</code>, còn <code>await pg.tat()</code> gửi tín hiệu <code>SIGINT</code> (tắt nhanh) và xoá sạch thư mục tạm để đĩa không bị rác.</li>
  <li><code>taoReplica(chinh, port)</code> nhân bản nóng cụm chính bằng <code>pg_basebackup -R -X stream</code> cho các thí nghiệm đọc từ bản sao.</li>
</ul>

<h4>Tệp 2: <code>cong-cu/redis-tam.mjs</code> (chép nguyên văn)</h4>
<pre><code class="language-javascript">// cong-cu/redis-tam.mjs — bật một redis-server TẠM (chỉ 127.0.0.1, không lưu đĩa) cho demo, tắt khi xong.
//   import { batRedisTam } from '../../cong-cu/redis-tam.mjs';
//   const r = await batRedisTam(18610);            // cổng trong dải của khoá
//   const connection = { host: '127.0.0.1', port: r.port, maxRetriesPerRequest: null };   // BullMQ Worker BẮT BUỘC maxRetriesPerRequest: null
//   … demo …
//   await r.tat();                                  // LUÔN tắt (đặt trong finally)
// Tham số thêm: batRedisTam(cong, ['--maxmemory', '2mb', '--maxmemory-policy', 'noeviction']) để demo bộ nhớ/chính sách đẩy khoá.
import { spawn } from 'node:child_process';
import net from 'node:net';
export async function batRedisTam(port, them = []) {
  const p = spawn('redis-server', ['--port', String(port), '--bind', '127.0.0.1', '--save', '', '--appendonly', 'no', '--protected-mode', 'yes', ...them], { stdio: ['ignore', 'pipe', 'pipe'] });
  let log = ''; p.stdout.on('data', (d) =&gt; (log += d)); p.stderr.on('data', (d) =&gt; (log += d));
  const han = Date.now() + 5000;
  for (;;) {
    const ok = await new Promise((r) =&gt; { const c = net.connect(port, '127.0.0.1', () =&gt; { c.destroy(); r(true); }); c.on('error', (e) =&gt; r(e.code)); });
    if (ok === true) break;
    if (ok === '&#69;PERM') { p.kill(); throw new Error('Kết nối 127.0.0.1 bị SANDBOX chặn (&#69;PERM) — đây không phải lỗi của demo; phải chạy lệnh này ngoài sandbox rồi mới chép output'); }
    if (p.exitCode !== null || Date.now() &gt; han) { p.kill(); throw new Error('redis-server không lên: ' + log.slice(-400)); }
    await new Promise((r) =&gt; setTimeout(r, 50));
  }
  return { port, tat: () =&gt; new Promise((r) =&gt; { if (p.exitCode !== null) return r(); p.once('exit', () =&gt; r()); p.kill('SIGTERM'); }) };
}</code></pre>

<p><strong>Giải thích <code>redis-tam.mjs</code>:</strong> Hàm này bật <code>redis-server</code> chỉ nghe trên <code>127.0.0.1</code>, tắt lưu RDB (<code>--save ""</code>) và tắt AOF (<code>--appendonly no</code>) để không sinh tệp <code>dump.rdb</code> bừa bãi trong thư mục bài học, kiểm cổng TCP mỗi 50 ms cho tới khi mở được rồi tắt gọn bằng <code>SIGTERM</code> trong khối <code>finally</code>. Tham số mảng <code>them</code> cho phép truyền thêm cờ như <code>['--maxmemory', '2mb', '--maxmemory-policy', 'allkeys-lru']</code> khi thí nghiệm bộ nhớ đầy.</p>

<h4>Cài công cụ &amp; trỏ <code>PG_BIN</code> tới PostgreSQL — hoặc thay bằng Docker nếu thích</h4>
<p>Cài gói <code>ioredis</code> một lần trong thư mục học của bạn (<code>npm init -y &amp;&amp; npm install ioredis</code>), cài PostgreSQL (kèm <code>pgbench</code> và <code>pg_stat_statements</code>), <code>redis-server</code> cùng <code>ab</code> theo hệ điều hành, rồi đặt biến <code>PG_BIN</code>. <strong>Người dùng Windows:</strong> hãy chạy các tệp <code>cong-cu/</code> bên trong <strong>WSL2 (Ubuntu)</strong> hoặc dùng <strong>Cách B (Docker)</strong> thay vì PowerShell thuần trên Windows — vì <code>pg-tam.mjs</code> dùng <code>new URL(import.meta.url).pathname</code> (trên Windows thuần sẽ ra đường dẫn lỗi dạng <code>/C:/…</code>) và tắt cụm bằng tín hiệu <code>SIGINT</code> kiểu POSIX, đồng thời <code>redis-server</code> không có bản phát hành chính thức cho Windows thuần:</p>

<pre><code class="language-bash"><span class="tok-comment"># Cách A: Dùng PostgreSQL + Redis cài trên máy (chạy thẳng với cong-cu/pg-tam.mjs &amp; redis-tam.mjs)</span>
<span class="tok-comment"># macOS (Apple Silicon Homebrew — pgbench đi kèm postgresql@14, /usr/sbin/ab đã có sẵn trên macOS):</span>
brew install postgresql@14 redis
export PG_BIN=/opt/homebrew/opt/postgresql@14/bin

<span class="tok-comment"># Linux (Ubuntu/Debian) &amp; Windows WSL2 (Ubuntu) — cài đủ postgres/pgbench, pg_stat_statements, redis-server và ab:</span>
sudo apt update &amp;&amp; sudo apt install -y postgresql postgresql-contrib redis-server apache2-utils
export PG_BIN=/usr/lib/postgresql/16/bin   <span class="tok-comment"># đổi số phiên bản khớp với lệnh: ls /usr/lib/postgresql/</span>

<span class="tok-comment"># Cách B: Thích dùng Docker (chạy được trên macOS, Linux và cả Windows mà không cần cài nhị phân gốc)?</span>
docker run --rm -d --name lab-pg -p 127.0.0.1:19732:5432 &#92;
  -e POSTGRES_HOST_AUTH_METHOD=trust postgres:16-alpine &#92;
  postgres -c shared_preload_libraries=pg_stat_statements
docker run --rm -d --name lab-redis -p 127.0.0.1:19733:6379 &#92;
  redis:7-alpine redis-server --save "" --appendonly no</code></pre>
<p><em>(Các lệnh shell trên là hướng dẫn thiết lập môi trường trên máy người học, không chạy trực tiếp trong bài; Demo 2 và Demo 3 phía dưới đã chạy thật trên PostgreSQL 14.19 và Redis 8.2.2 cài cục bộ tại máy soạn.)</em></p>

<h3>5. Dữ liệu mẫu đủ lớn (cùng bậc độ lớn với production): vì sao bảng 500 dòng đánh lừa hoàn toàn phép đo (Demo 2)</h3>
<p>Hãy liên tưởng tới việc tìm hồ sơ đặt phòng trong <strong>một xấp 20 tờ giấy</strong> so với <strong>một kho 200.000 hồ sơ</strong>. Với 20 tờ giấy, bạn cứ lật từ tờ đầu tới tờ cuối mà không cần tủ mục lục cũng chỉ mất hai giây — nhanh chẳng kém gì tra mục lục! Bạn dễ dàng tự tin rằng "chẳng cần mục lục". Tới ngày mở đăng ký thật khi kho phình thành 200.000 tờ, đúng kiểu lật từng tờ đó sẽ làm cả văn phòng tắc cứng.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/postgresql/learn?lessonSlug=postgresql-10-3-thong-ke-uoc-luong">PostgreSQL 10.3 — Thống kê: bộ lập kế hoạch ước lượng ra sao, và khi nào sai</a>: bộ lập kế hoạch truy vấn (query planner) chọn quét tuần tự (Seq Scan) hay quét chỉ mục (Index Scan) dựa trên số trang vật lý của bảng và thống kê sau lệnh <code>ANALYZE</code>. Dưới đây ta chứng minh thẳng dưới tải <code>pgbench</code> chuyện gì xảy ra khi phòng lab chỉ có 500 dòng so với 200.000 dòng.</p></div>

<h4>Demo 2 (chạy thật): Kiểm thông tuyến lab (PostgreSQL 14 + Redis 8) và bài học 500 vs 200.000 dòng</h4>
<p>Demo 2 bật cả <code>cong-cu/pg-tam.mjs</code> (với <code>shared_preload_libraries=pg_stat_statements</code>) và <code>cong-cu/redis-tam.mjs</code>, kiểm kết nối Redis, rồi chạy đúng một câu truy vấn của LabFlow (<code>SELECT id, student_code, start_at FROM lab_bookings WHERE room_code = 'LAB-A101' AND status = 'CONFIRMED' ORDER BY start_at DESC LIMIT 20</code>) dưới tải <code>pgbench -n -c 8 -j 2 -T 2</code> qua ba pha: (A) bảng đồ chơi 500 dòng không chỉ mục, (B) bảng sát thực tế 200.000 dòng không chỉ mục, và (C) bảng 200.000 dòng có chỉ mục tổ hợp:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-0-3-cai-lab/02-du-lieu-nho-vs-lon.mjs (trích phần cốt lõi — bản đủ ở chay/perf-0-3-cai-lab/)</span>
<span class="tok-comment">// Cần cong-cu/pg-tam.mjs và cong-cu/redis-tam.mjs vừa dựng ở Mục 4 phía trên</span>
pg = await batPgTam(19732, { conf: ['shared_preload_libraries=pg_stat_statements'] });
redisSrv = await batRedisTam(19733);
redis = new Redis({ host: '127.0.0.1', port: 19733, maxRetriesPerRequest: 1 });

<span class="tok-comment">// Gieo dữ liệu mẫu xác định bằng generate_series(1, rowCount) + ANALYZE</span>
<span class="tok-comment">// Lưu ý: room_code chia lấy dư 23 trong khi status chia 5 và 7 để mọi phòng đều có dòng CONFIRMED</span>
const QUERY = &#96;SELECT id, student_code, start_at FROM lab_bookings
  WHERE room_code = 'LAB-A101' AND status = 'CONFIRMED'
  ORDER BY start_at DESC LIMIT 20;&#96;;

<span class="tok-comment">// Pha A: 500 dòng, KHÔNG index</span>
<span class="tok-comment">// Pha B: 200.000 dòng, KHÔNG index</span>
<span class="tok-comment">// Pha C: 200.000 dòng + CREATE INDEX idx_lab_bookings_room_status_start ON lab_bookings (room_code, status, start_at DESC)</span>
const pbOut = pg.chay('pgbench', ['-n', '-c', '8', '-j', '2', '-T', '2', '-f', benchFile, 'postgres']);</code></pre>

<p>Output thật đo trên máy soạn (macOS arm64, Node v26.8.1, PostgreSQL 14.19, Redis 8.2.2, một lần chạy — máy bạn sẽ khác):</p>

<div class="out">=== DEMO 2: LAB THAT (POSTGRESQL 14 + REDIS 8) VA BAI HOC DU LIEU 500 vs 200.000 DONG ===
Env: darwin arm64 | Node v26.8.1 | PG 127.0.0.1:19732 | Redis 127.0.0.1:19733
[Health] PostgreSQL=14.19 (Homebrew) (pg_stat_statements=ON) | Redis=PONG (set+get=ok, 3.13ms)

[A. Du lieu do choi (KHONG index)] rows=500 | total_size=152 kB
  EXPLAIN : -&gt;  Seq Scan on lab_bookings  (cost=0.00..18.50 rows=14 width=25) (actual time=0.006..0.052 rows=14 loops=1)
  BUFFERS : Buffers: shared hit=14 | Execution Time: 0.079 ms
  pgbench : c=8, T=2s -&gt; tps=61088.961476 | latency_avg=0.131 ms | tx=122088
[B. Du lieu that     (KHONG index)] rows=200000 | total_size=36 MB
  EXPLAIN : -&gt;  Parallel Seq Scan on lab_bookings  (cost=0.00..5332.00 rows=2542 width=25) (actual time=0.007..7.501 rows=1987 loops=3)
  BUFFERS : Buffers: shared hit=4158 | Execution Time: 11.029 ms
  pgbench : c=8, T=2s -&gt; tps=300.020660 | latency_avg=26.665 ms | tx=607
[C. Du lieu that     (CO index)   ] rows=200000 | total_size=41 MB
  EXPLAIN : -&gt;  Index Scan using idx_lab_bookings_room_status_start on lab_bookings  (cost=0.42..13765.06 rows=5820 width=25) (actual time=0.017..0.065 rows=20 loops=1)
  BUFFERS : Buffers: shared hit=20 read=3 | Execution Time: 0.077 ms
  pgbench : c=8, T=2s -&gt; tps=63514.870382 | latency_avg=0.126 ms | tx=126956

[pg_stat_statements sau pha C] 126956 calls | total=2132.1ms | mean=0.017ms</div>

<p>Đặt ba pha cạnh nhau để thấy cú sập kinh khủng cỡ nào:</p>
<table>
<thead>
<tr><th>Pha đo</th><th>Số dòng &amp; dung lượng</th><th>Kế hoạch &amp; số trang đệm</th><th>1 câu lẻ</th><th><code>pgbench</code> (c=8, 2 giây)</th></tr>
</thead>
<tbody>
<tr><td><strong>A. Dữ liệu đồ chơi (không index)</strong></td><td>500 (152 kB)</td><td><code>Seq Scan</code> · 14 trang</td><td>0,079 ms</td><td><strong>61.089 TPS</strong> (TB 0,131 ms)</td></tr>
<tr><td><strong>B. Dữ liệu thật (không index)</strong></td><td>200.000 (36 MB)</td><td><code>Parallel Seq Scan</code> · 4.158 trang</td><td>11,029 ms</td><td><strong>300,0 TPS</strong> (TB 26,665 ms) — <strong>tụt 203,6×</strong></td></tr>
<tr><td><strong>C. Dữ liệu thật (có index)</strong></td><td>200.000 (41 MB)</td><td><code>Index Scan</code> · 23 trang</td><td>0,077 ms</td><td><strong>63.515 TPS</strong> (TB 0,126 ms) — <strong>bật lại 211,7×</strong></td></tr>
</tbody>
</table>

<p>Nếu phòng lab chỉ có 500 dòng (Pha A), bạn sẽ ung dung đưa lỗi thiếu chỉ mục lên production với niềm tin truy vấn đạt 61.000 TPS! Để ý thêm một chi tiết kỹ thuật ở Pha B: bảng 200.000 dòng chỉ nặng <code>36 MB</code> và <code>EXPLAIN (ANALYZE, BUFFERS)</code> ghi <code>shared hit=4158</code>, hoàn toàn <strong>không có <code>read</code></strong> — tức cả bảng vẫn nằm gọn trong bộ đệm RAM, nên Pha B đang thử <strong>chi phí CPU và quét trang trong bộ nhớ</strong> chứ chưa chạm tới I/O đĩa thật. Hãy giữ <strong>bốn nguyên tắc gieo dữ liệu mẫu</strong> cho mọi bài đo:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Luật 1</span><span class="lz-t">Cùng bậc độ lớn với production</span><span class="lz-d">Gieo các bảng nóng cùng bậc độ lớn với production (ví dụ 2 triệu dòng như tình huống phỏng vấn Junior cuối bài) để kế hoạch truy vấn sát thực tế; nếu muốn thử cả I/O đĩa thay vì chỉ quét CPU trong RAM, tập dữ liệu nóng phải lớn hơn <code>shared_buffers</code>/RAM.</span></div>
<div class="lz-step"><span class="lz-k">Luật 2</span><span class="lz-t">Có độ lệch phân bố thật</span><span class="lz-d">Tránh nhồi chuỗi giống hệt nhau; giữ đúng tỉ lệ thực tế (vd 70% đã duyệt, 20% huỷ, 10% chờ; có phòng nóng, có phòng vắng).</span></div>
<div class="lz-step"><span class="lz-k">Luật 3</span><span class="lz-t">Chạy ANALYZE sau khi gieo</span><span class="lz-d">Dữ liệu vừa chèn xong sẽ làm bộ lập kế hoạch đoán sai nếu bạn quên chạy <code>ANALYZE</code> để cập nhật thống kê.</span></div>
<div class="lz-step"><span class="lz-k">Luật 4</span><span class="lz-t">Tổng hợp &amp; tái lập được</span><span class="lz-d">Sinh dữ liệu bằng script (<code>generate_series</code> / seed cố định) để cả nhóm dựng được bảng y hệt mà không đụng dữ liệu cá nhân thật.</span></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — "Em kéo thẳng bản dump CSDL production về laptop đo cho giống thật 100%."</strong> Mang nguyên dump production chưa ẩn danh về máy cá nhân hay staging sẽ làm rò rỉ dữ liệu cá nhân (PII: email, số điện thoại, mật khẩu băm, token) — và rất dễ khiến job chạy nền bắn email hoặc webhook thật ra ngoài (đúng bài học sự cố khoá R2/email hay gặp ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-2-an-toan">Bài 0.2</a>). Luôn sinh <strong>dữ liệu mẫu tổng hợp (synthetic dataset)</strong> hoặc qua bước ẩn danh hoá tự động trước khi nạp vào lab.</p></div>

<h3>6. Ghi phiên bản, cấu hình và thời điểm cho mỗi lần đo: Biên bản lần đo (Run Manifest) (Demo 3)</h3>
<p>Phòng khám không bao giờ trả bạn tờ giấy ghi trơ trọi <code>"140/90"</code> mà thiếu tên bệnh nhân, thiếu ngày giờ, và không ghi lúc đó bệnh nhân đang ngồi nghỉ hay vừa chạy năm tầng cầu thang. Vậy mà lập trình viên rất hay dán lên nhóm chat câu <code>"p95 = 42 ms"</code> không đầu không đuôi — hai tuần sau quay lại, chẳng ai nhớ số đó đo ở commit Git nào, PostgreSQL bản mấy, bảng bao nhiêu dòng hay container bị giới hạn bao nhiêu CPU.</p>

<p><strong>Sự cố công khai thật — vì sao đồng bộ phiên bản và ghi chép rõ ràng là sống còn (GitLab.com, 31/01/2017):</strong> Theo báo cáo hậu sự cố chính thức của GitLab (<a href="https://about.gitlab.com/blog/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">about.gitlab.com</a>), tải spam lớn làm bản sao CSDL bị trễ; trong lúc xử lý, kỹ sư xoá nhầm thư mục dữ liệu trên máy chính vì tưởng là máy phụ. Lúc cần khôi phục, các bản sao lưu <code>pg_dump</code> hoá ra đã <strong>hỏng im lặng vì lệch phiên bản PostgreSQL</strong> (và email báo lỗi bị chặn), buộc phải phục hồi từ một bản chụp LVM của staging và mất khoảng sáu giờ dữ liệu. Bài học cho người làm hiệu năng rất rõ: <strong>lệch phiên bản làm hỏng âm thầm cả sao lưu lẫn phép đo</strong> nếu bạn không khoá và ghi lại phiên bản ở mọi lần chạy.</p>

<div class="note-ct"><p><strong>Bài học thật từ cuongthai.com (18/08/2026):</strong> Ngày 18/08/2026, dựng ảnh backend bằng nhầm Dockerfile (nền Alpine/musl trong khi Prisma dùng glibc) làm quy trình build và đẩy vẫn xanh, nhưng khi tráo container API chết 502 khoảng bảy phút. Có lần đẩy nhánh nổi <code>HEAD</code> thay vì chốt mã commit (SHA) làm các commit chưa deploy lọt ra ngoài. Script chạy load test phải tuân đúng kỷ luật đó: <strong>tự động ghi lại <code>git_sha</code>, phiên bản công cụ, cấu hình mục tiêu và thời điểm UTC</strong> — đừng trông chờ trí nhớ.</p></div>

<h4>Demo 3 (chạy thật): Định dạng Biên bản lần đo tự động + endpoint <code>/metrics</code> Prometheus + kiểm chứng <code>ab</code></h4>
<p>Demo 3 khởi chạy API LabFlow mini tách tiến trình ở <code>127.0.0.1:19735</code> có đường dẫn <code>/api/rooms</code> (kèm đếm lỗi HTTP 5xx thật trong <code>res.on('finish')</code>, thử được bằng <code>/api/rooms?fail=1</code>) và xuất đúng <strong>định dạng văn bản Prometheus (Prometheus Exposition Format)</strong> tại <code>/metrics</code> (counter tách <code>200</code>/<code>5xx</code>, histogram thời gian chạy riêng trong handler và gauge độ bận vòng lặp từ <code>performance.eventLoopUtilization()</code>). Trình điều khiển chạy ấm 300 request, đặt lại <code>/metrics</code>, bắn 3.000 request ở mức đồng thời 15 bằng ApacheBench (<code>ab</code>, đọc cả <code>Failed requests</code> lẫn <code>Non-2xx responses</code>, có nhánh Node.js dự phòng nếu thiếu <code>ab</code>), chấm đạt/không đạt theo SLO và in trọn <strong>Biên bản lần đo (Run Manifest)</strong> dạng JSON:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-0-3-cai-lab/03-bien-ban-lan-do.mjs (trích phần cốt lõi — bản đủ ở chay/perf-0-3-cai-lab/)</span>
<span class="tok-comment">// Chạy không cần gói ngoài trên Node 22+: node chay/perf-0-3-cai-lab/03-bien-ban-lan-do.mjs</span>
const WARMUP = 300, N = 3000, C = 15;
const abInfo = findAb();
if (abInfo) runAb(abInfo, WARMUP, C); else await runNodeFallback(WARMUP, C); <span class="tok-comment">// chạy ấm (warm-up)</span>
await fetchText('/metrics?reset=1');

<span class="tok-comment">// runAb() đọc CẢ "Failed requests" (lỗi kết nối/độ dài) LẪN "Non-2xx responses" (HTTP 4xx/5xx)</span>
const res = abInfo ? runAb(abInfo, N, C) : await runNodeFallback(N, C);
const metricsRaw = await fetchText('/metrics');

const slo = { p95_max_ms: 50, max_failed: 0 };
const passed = res.p95_ms &lt;= slo.p95_max_ms &amp;&amp; res.failed &lt;= slo.max_failed;

const manifest = {
  run_id: &#96;labflow-&#36;{Date.now()}&#96;, timestamp_utc: new Date().toISOString(), git_sha: gitInfo(),
  host: { os: &#96;&#36;{os.platform()} &#36;{os.arch()}&#96;, cpus: os.cpus().length, ram_gb: Number((os.totalmem() / 1024 ** 3).toFixed(1)), node: process.version },
  tools: { load_generator: res.tool, load_generator_version: res.toolVersion, database: 'none (in-memory mock; log PostgreSQL/Redis versions on full stack)' },
  target: { service: 'labflow-api', url: &#96;http://127.0.0.1:&#36;{PORT}/api/rooms&#96;, isolated_process: true, sut_limits: 'uncapped-local-process (pin Docker cpus/mem_limit in real runs)', dataset_rows: 0 },
  workload: { model: 'closed (ab waits for reply)', warmup_requests: WARMUP, total_requests: N, concurrency: C, duration_sec: res.durationSec },
  slo, result: { rps: res.rps, p50_ms: res.p50_ms, p95_ms: res.p95_ms, p99_ms: res.p99_ms, failed_connect: res.failedConnect, non_2xx: res.non2xx, failed: res.failed },
  verdict: passed ? 'PASS' : 'FAIL',
};</code></pre>

<p>Output thật đo trên máy soạn (macOS arm64, Node v26.8.1, ApacheBench 2.3, một lần chạy — máy bạn sẽ khác; lưu ý <code>ab</code> dùng mô hình tải đóng và làm tròn các phân vị ra số nguyên mili-giây):</p>

<div class="out">=== DEMO 3: BIEN BAN LAN DO (RUN MANIFEST) + /metrics PROMETHEUS ===
{
  "run_id": "labflow-1796572801472",
  "timestamp_utc": "2026-12-06T16:00:01.472Z",
  "git_sha": "no-git",
  "host": {
    "os": "darwin arm64",
    "cpus": 10,
    "ram_gb": 32,
    "node": "v26.8.1"
  },
  "tools": {
    "load_generator": "ApacheBench (ab)",
    "load_generator_version": "2.3",
    "database": "none (in-memory mock; log PostgreSQL/Redis versions on full stack)"
  },
  "target": {
    "service": "labflow-api",
    "url": "http://127.0.0.1:19735/api/rooms",
    "isolated_process": true,
    "sut_limits": "uncapped-local-process (pin Docker cpus/mem_limit in real runs)",
    "dataset_rows": 0
  },
  "workload": {
    "model": "closed (ab waits for reply)",
    "warmup_requests": 300,
    "total_requests": 3000,
    "concurrency": 15,
    "duration_sec": 0.206
  },
  "slo": {
    "p95_max_ms": 50,
    "max_failed": 0
  },
  "result": {
    "rps": 14575.35,
    "p50_ms": 1,
    "p95_ms": 2,
    "p99_ms": 4,
    "failed_connect": 0,
    "non_2xx": 0,
    "failed": 0
  },
  "verdict": "PASS"
}

--- Mau /metrics tra ve cho Prometheus scrape ---
# HELP labflow_http_requests_total Total HTTP requests handled by LabFlow API
# TYPE labflow_http_requests_total counter
labflow_http_requests_total{route="/api/rooms",status="200"} 3000
labflow_http_requests_total{route="/api/rooms",status="5xx"} 0
# HELP labflow_http_handler_duration_ms In-process handler execution time in ms (excludes TCP/OS queue and network RTT)
# TYPE labflow_http_handler_duration_ms histogram
labflow_http_handler_duration_ms_bucket{route="/api/rooms",le="0.1"} 2966
labflow_http_handler_duration_ms_bucket{route="/api/rooms",le="0.5"} 2998
labflow_http_handler_duration_ms_bucket{route="/api/rooms",le="1"} 2999
labflow_http_handler_duration_ms_bucket{route="/api/rooms",le="5"} 3000
labflow_http_handler_duration_ms_bucket{route="/api/rooms",le="10"} 3000
labflow_http_handler_duration_ms_bucket{route="/api/rooms",le="50"} 3000
labflow_http_handler_duration_ms_bucket{route="/api/rooms",le="+Inf"} 3000
labflow_http_handler_duration_ms_sum{route="/api/rooms"} 53.01
labflow_http_handler_duration_ms_count{route="/api/rooms"} 3000
# HELP labflow_eventloop_utilization_ratio Node.js event loop utilization (0.0=idle, 1.0=saturated)
# TYPE labflow_eventloop_utilization_ratio gauge
labflow_eventloop_utilization_ratio 0.855</div>

<p>Đọc kết quả này bằng con mắt kỹ sư phản biện — có bốn điểm cốt lõi cần hiểu đúng:</p>
<ul>
  <li><strong>Demo định dạng &amp; đường ống, KHÔNG phải bằng chứng hiệu năng:</strong> lần chạy dài chỉ <code>0,206 giây</code> vào một handler mô phỏng trên RAM, lại so <code>p95 = 2 ms</code> (làm tròn số nguyên của <code>ab</code>) với ngưỡng <code>50 ms</code> nên <code>verdict = PASS</code> gần như chắc chắn. Mục đích của demo này là kiểm tra <em>lược đồ biên bản</em>, quy trình warm-up + reset và định dạng <code>/metrics</code> — bài đo thật phải chạy nhiều phút trên container có giới hạn tài nguyên và CSDL thật.</li>
  <li><strong>Vì sao phải đọc riêng dòng <code>Non-2xx responses</code> của <code>ab</code>:</strong> dòng <code>Failed requests</code> của ApacheBench chỉ đếm lỗi kết nối/nhận gói/lệch độ dài chứ <em>không</em> tính HTTP 4xx/5xx — chúng nằm ở dòng <code>Non-2xx responses</code> riêng. Cộng <code>failed = failed_connect + non_2xx</code> bảo đảm lỗi HTTP 500 thật sẽ làm sập ngưỡng <code>max_failed: 0</code>.</li>
  <li><strong>Thời gian chạy trong handler vs độ trễ phía khách:</strong> histogram <code>labflow_http_handler_duration_ms</code> chỉ đo <em>thời gian xử lý nội bộ trong hàm handler</em> (trung bình <code>53,01 ms / 3.000 ≈ 0,018 ms</code>; <code>2.966/3.000</code> xong trong <code>0,1 ms</code>), KHÔNG bao gồm bắt tay/đóng TCP, hàng đợi socket của HĐH, vòng mạng loopback hay bước làm tròn 1 ms của <code>ab</code> — đó là lý do <code>ab</code> ghi <code>p50 = 1 ms</code>, <code>p95 = 2 ms</code> trong khi handler chỉ tốn trung bình <code>0,018 ms</code>. Song song đó, bộ đếm <code>status="5xx"</code> tăng thật khi phản hồi có mã <code>&gt;= 500</code> (gắn trong <code>res.on('finish')</code>), còn <code>labflow_eventloop_utilization_ratio 0.855</code> (85,5% ELU) phản ánh đúng mức bận của vòng lặp thay vì bị nhiễu nền bởi <code>monitorEventLoopDelay</code>.</li>
  <li><strong>Các trường biên bản trung thực với thực tế chạy:</strong> <code>git_sha</code> in <code>"no-git"</code> vì thư mục bài mẫu độc lập không khởi tạo kho Git, còn <code>dataset_rows: 0</code> và <code>sut_limits: "uncapped-local-process"</code> phản ánh đúng bản mock nhẹ này. Khi đưa vào repo Docker LabFlow thật của bạn, đúng các trường đó sẽ tự động ghi mã commit ngắn, phiên bản PostgreSQL/Redis, trần CPU/RAM Docker và số dòng dữ liệu đã gieo.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Dùng nhãn ảnh Docker <code>:latest</code> và quên lưu Biên bản lần đo.</strong> Nếu tệp <code>docker-compose.lab.yml</code> ghi <code>postgres:latest</code> hay <code>node:lts</code>, chỉ một lệnh <code>docker compose pull</code> tháng sau sẽ âm thầm nâng phiên bản chính, đổi hành vi bộ lập kế hoạch SQL hoặc trình biên dịch V8 JIT. Khi đó số mốc tháng trước và số đo hôm nay không còn cùng hệ quy chiếu, khiến bạn mất cả buổi truy lùng một lỗi "tụt hiệu năng" thực ra chỉ do lệch phiên bản không ai ghi lại. Luôn khoá chặt tag phiên bản và lưu Biên bản lần đo JSON sau mỗi lượt chạy.</p></div>

<h3>7. "Nếu… thì sao?" và góc kẻ xấu nhìn vào phòng lab đo tải</h3>
<p>Trước khi bước sang Lab 0, hãy soát nhanh ba tình huống "nếu… thì sao?" hay gặp nhất và góc nhìn của kẻ xấu với một phòng lab dựng cẩu thả:</p>
<ul>
  <li><strong>Nếu bạn chỉ có duy nhất một chiếc laptop (chưa thuê được 2 VPS tách biệt) thì đo sao cho đỡ sai?</strong> Bạn vẫn học và làm tốt 90% khoá này! Hãy ghim chặt giới hạn container SUT (<code>cpus: "1.0"</code>, <code>mem_limit: "512m"</code>), tắt trình duyệt/IDE/tải file nền, chạy máy phát tải ở tiến trình ngoài container SUT, luôn có pha chạy ấm trước khi ghi số, và chỉ dùng số đo laptop để so sánh <strong>trước/sau trên chính chiếc máy đó</strong> (không lấy RPS của laptop đi đoán dung lượng VPS thật).</li>
  <li><strong>Nếu hai lần chạy liên tiếp trên cùng một đoạn mã lại lệch nhau tới 25%?</strong> Kiểm lần lượt bốn thủ phạm quen mặt: (1) bỏ qua pha chạy ấm nên lần đầu dính khởi động nguội JIT/bộ đệm, (2) laptop bị nóng và hạ xung nhịp (thermal throttling), (3) tiến trình nền hệ điều hành (Spotlight, quét virus, sao lưu, Docker build) vừa chạy đúng lúc đó, hoặc (4) trên staging dùng chung đang có đồng đội chạy test chồng lên. Hãy lấy trung vị (median) của 3–5 lần chạy sạch.</li>
  <li><strong>Nếu bạn mở cổng staging/lab (<code>5432</code>, <code>6379</code>, <code>9090</code>, <code>3001</code>) ra <code>0.0.0.0</code> trên VPS công khai?</strong> Các bot quét tự động rà dải IP cloud liên tục và phát hiện cổng CSDL/bảng điều khiển hở chỉ trong vài phút.</li>
</ul>

<p><strong>Góc kẻ xấu — phòng lab sơ hở bị lợi dụng ra sao (và cách phòng thủ):</strong></p>
<ul>
  <li><strong>Chiếm CSDL/Redis không mật khẩu:</strong> Một PostgreSQL staging bật <code>trust</code> hoặc Redis mở <code>0.0.0.0:6379</code> không mật khẩu bị kẻ xấu chiếm cực nhanh để đào tiền ảo, xoá/tống tiền dữ liệu, hoặc làm bàn đạp vào mạng nội bộ.</li>
  <li><strong>Trinh sát qua <code>/metrics</code> và Grafana công khai:</strong> Bảng Prometheus/Grafana hở trao tận tay kẻ xấu danh sách tuyến API nội bộ, endpoint nào đang chậm, phiên bản phần mềm và trần chịu tải — đúng mảnh ghép để tung đòn DoS tầng ứng dụng đánh trúng chỗ yếu nhất (bạn sẽ học cách phòng thủ kỹ ở <a href="/courses/ddos-protection">DDoS Protection &amp; Traffic Defense</a>).</li>
  <li><strong>Lợi dụng máy phát tải làm "pháo bắn thuê":</strong> Một máy phát tải mở giao diện web không xác thực (như JMeter/Locust UI hoặc runner CI hở) có thể bị chiếm để bắn tấn công từ chối dịch vụ sang trang của người khác bằng chính IP VPS của bạn.</li>
  <li><strong>Cách phòng cụ thể:</strong> Luôn gắn cổng lab vào <code>127.0.0.1</code> (<code>127.0.0.1:5432:5432</code>, không viết trần <code>5432:5432</code> — đã học ở <a href="/courses/deploy-vps/learn?lessonSlug=deploy-12-3-cong-mo-ra-internet">Deploy lên VPS 12.3 — Chỉ mở đúng cổng</a>); đặt Prometheus/Grafana staging sau đường hầm SSH hoặc VPN; đặt mật khẩu mạnh ngay cả trên staging; và không bao giờ đổ dữ liệu cá nhân (PII) thật vào phòng lab.</li>
</ul>

<h3>Ở công ty làm thế nào</h3>
<p>Ở các công ty sản phẩm lẫn công ty gia công phần mềm, phòng lab hiệu năng là hạ tầng được chuẩn hoá chứ không phải laptop cá nhân mạnh ai nấy chạy:</p>
<ul>
  <li><strong>Môi trường Perf/Staging tách riêng, dựng bằng mã:</strong> Hệ thống mục tiêu mô phỏng đúng kiến trúc production theo một tỉ lệ cố định so với production bằng hạ tầng dạng mã (bạn sẽ học kỹ ở <a href="/courses/infrastructure-as-code">Infrastructure as Code</a> và <a href="/courses/kubernetes">Kubernetes</a>) để mọi bản phát hành đều đo trên cùng nền.</li>
  <li><strong>Cụm máy phát tải tách hẳn nhóm nút:</strong> Máy phát tải chạy trên máy chủ riêng hoặc nhóm nút Kubernetes riêng (như <code>k6-operator</code>) nằm cùng vùng mạng nội bộ với staging — đủ gần để không bị nhiễu Internet công cộng, nhưng tách biệt phần cứng để không giành CPU/RAM của SUT.</li>
  <li><strong>Job gieo dữ liệu tổng hợp chạy đêm:</strong> Một tác vụ tự động dọn bảng staging, nạp lại hàng trăm nghìn tới hàng triệu dòng dữ liệu ẩn danh/tổng hợp và chạy <code>ANALYZE</code> trước mỗi khung giờ đo tải định kỳ.</li>
  <li><strong>Lưu Biên bản lần đo bất biến gắn vào phiếu phát hành:</strong> Mỗi lần chạy lưu tệp JSON manifest (Git SHA, mã băm ảnh Docker, phiên bản migration CSDL, cấu hình tải, kết quả đạt/không đạt SLO) kèm link khung giờ Grafana để đội phát hiện sớm thoái lui hiệu năng qua từng bản phát hành.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>[Intern / Fresher] "Vì sao không nên chạy công cụ phát tải (k6/JMeter) trên cùng máy chủ với API đang cần đo?"</strong>
    <p><em>Trả lời mẫu:</em> Vì máy phát tải sẽ giành CPU, bộ nhớ và cổng mạng với chính API đang đo. Khi độ trễ tăng hoặc RPS chững lại, ta không phân biệt được API chạm trần hay chính máy phát tải đang nghẽn — ở Demo 1, chạy chung tiến trình/event loop (Chế độ A) làm RPS đo được tụt 46,7%, còn hàng xóm ồn ào tranh CPU trên cùng máy dù đã tách tiến trình (Chế độ C) vẫn làm RPS tụt 35,6% và kéo <code>p99</code> từ 1,63 lên 2,74 ms (cả hai chỉ là minh hoạ thứ tự độ lớn tương đối vì máy phát tải đơn luồng đã chạm <code>93,9%–100%</code> ELU ở cả ba chế độ). Ngoài ra phải luôn giám sát CPU/ELU của chính máy phát tải — hễ vượt 70–80% là kết quả vô hiệu về mặt năng lực server, cần tách máy phát tải ra đa tiến trình/nhiều máy hoặc dùng <code>k6</code>/<code>wrk</code> đa luồng.</p>
    <p><em>Câu hỏi đào sâu "vì sao":</em> "Nếu làm đồ án chỉ có 1 laptop thì bạn giảm sai số thế nào?" → Ghim trần CPU/RAM chặt cho container SUT, tắt ứng dụng nền nặng, tách tiến trình và chỉ dùng kết quả laptop để so sánh tương đối trước/sau chứ không suy ra dung lượng thật trên VPS.</p>
    <p><em>Lỗi hay gặp:</em> Chỉ trả lời chung chung "vì tốn thêm RAM" mà quên tranh chấp lịch CPU, giới hạn socket và rủi ro chẩn đoán nhầm nút thắt của máy phát tải thành lỗi của server.</p>
  </li>
  <li><strong>[Junior · 0–1 năm] "API chạy trên máy cá nhân với 500 dòng đạt p95 = 3 ms, lên production 2 triệu dòng lại timeout. Khi dựng lab đo lại, bạn chuẩn bị dữ liệu mẫu thế nào?"</strong>
    <p><em>Trả lời mẫu:</em> Gieo dữ liệu đủ lớn (hàng trăm nghìn tới hàng triệu dòng), giữ đúng độ lệch phân bố thật (dòng nóng/trạng thái thật thay vì dữ liệu đều tăm tắp), chạy <code>ANALYZE</code> để bộ lập kế hoạch PostgreSQL có thống kê đúng, và chỉ dùng dữ liệu tổng hợp hoặc đã ẩn danh triệt để — không lấy dữ liệu cá nhân thật.</p>
    <p><em>Câu hỏi đào sâu "vì sao":</em> "Tại sao 500 dòng không có chỉ mục vẫn chạy cực nhanh?" → Vì 500 dòng nằm gọn trong 14 trang 8 kB ≈ 112 kB phần bảng chính (heap; tổng dung lượng 152 kB gồm cả chỉ mục khoá chính và các phần phụ FSM/VM) ngay trong bộ đệm RAM nên quét toàn bảng xong dưới 0,1 ms; lên 200.000 dòng (36 MB), mỗi truy vấn phải quét 4.158 trang làm TPS tụt hơn 200 lần ở Demo 2.</p>
    <p><em>Lỗi hay gặp:</em> Đề xuất "kéo thẳng dump DB production về laptop cho giống" mà bỏ quên rủi ro lộ PII và kích hoạt nhầm email/webhook thật.</p>
  </li>
  <li><strong>[Mid · 1–2 năm] "Bạn báo Tech Lead: &#39;p95 giảm từ 180 ms xuống 45 ms&#39;. Tech Lead hỏi làm sao tin và tái lập được con số này — bạn phải nộp kèm những gì?"</strong>
    <p><em>Trả lời mẫu:</em> Đính kèm Biên bản lần đo (Run Manifest) đầy đủ: mã commit Git (SHA), phiên bản runtime/CSDL/ảnh Docker đã khoá cứng (không <code>:latest</code>), giới hạn CPU/RAM của container, số dòng dữ liệu mẫu, mô hình tải và mức đồng thời/RPS, quy trình chạy ấm, mốc thời gian UTC, cùng chỉ số cả phía khách lẫn phía máy chủ.</p>
    <p><em>Câu hỏi đào sâu "vì sao":</em> "Vì sao dùng tag <code>postgres:latest</code> trong file Compose của lab lại nguy hiểm cho việc theo dõi thoái lui hiệu năng?" → Một lần kéo ảnh mới có thể âm thầm nâng phiên bản CSDL và đổi kế hoạch truy vấn giữa hai lần đo, khiến số trước và số sau không còn so được với nhau.</p>
    <p><em>Lỗi hay gặp:</em> Chỉ gửi một ảnh chụp màn hình terminal cụt lủn, không có mã commit, không rõ kích thước bảng và không ghi mô hình tải.</p>
  </li>
  <li><strong>[Senior · 3+ năm] "Trong lab có k6 + Prometheus + Grafana, vì sao bảng tóm tắt cuối của k6 là chưa đủ, và làm sao để chính hệ thống giám sát không bóp nghẹt hệ thống đang đo?"</strong>
    <p><em>Trả lời mẫu:</em> Bảng k6 chỉ báo triệu chứng bên ngoài (độ trễ phía khách, RPS, tỉ lệ lỗi); ghép chung trục thời gian với chỉ số bên trong máy chủ (CPU, event loop lag, GC, kết nối DB, tỉ lệ trúng Redis) trên Grafana mới chỉ ra tầng nào chạm trần đầu tiên. Để tránh giám sát làm méo phép đo, đặt Prometheus/Grafana tách khỏi SUT, giữ nhịp kéo hợp lý (5 giây ở lab ngắn, 15 giây ở production) và kiểm soát chặt lực lượng nhãn (label cardinality — đã học ở <a href="/courses/observability-monitoring/learn?lessonSlug=obs-4-4-luc-luong-nhan">Observability 4.4</a>).</p>
    <p><em>Câu hỏi đào sâu "vì sao":</em> "Nếu chính máy phát tải cạn cổng tạm (ephemeral port) hoặc file descriptor thì đồ thị trông ra sao?" → Lỗi kết nối/timeout phía máy phát tăng vọt và RPS đi ngang, trong khi CPU, RAM và tải CSDL của máy chủ mục tiêu lại thấp và nhàn một cách bất thường.</p>
    <p><em>Lỗi hay gặp:</em> Gắn <code>user_id</code> hoặc <code>request_id</code> làm nhãn Prometheus, gây bùng nổ chuỗi thời gian làm chính Prometheus quá tải giữa buổi đo.</p>
  </li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
  <li><strong>Dựng thư mục <code>cong-cu/</code> dùng xuyên suốt khoá:</strong> Tại thư mục dự án học của bạn, tạo hai tệp <code>cong-cu/pg-tam.mjs</code> và <code>cong-cu/redis-tam.mjs</code> nguyên văn từ Mục 4, chạy <code>npm init -y &amp;&amp; npm install ioredis</code>, cài PostgreSQL/Redis/<code>ab</code> và đặt biến môi trường <code>PG_BIN</code> (trên macOS, Linux hoặc Windows WSL2; hoặc dùng hai container Docker ở Cách B).</li>
  <li><strong>Tái hiện nhiễu do đặt chung máy phát tải (Demo 1):</strong> Chạy <code>node chay/perf-0-3-cai-lab/01-tach-may-phat-tai.mjs</code>. Sau đó thử đổi biến <code>NOISE_WORKERS</code> từ <code>Math.max(4, os.cpus().length)</code> xuống <code>2</code> rồi chạy lại để quan sát mức độ biến dạng của <code>p99</code> và RPS ở Chế độ C so với Chế độ B thay đổi thế nào (và nhìn cột <code>gen_elu</code> để thấy máy phát tải đơn luồng đã bão hoà vượt 90% ở cả ba chế độ, giải thích vì sao đo năng lực thật phải tách đa tiến trình hoặc dùng <code>k6</code>/<code>wrk</code> đa luồng).</li>
  <li><strong>Tái hiện bẫy 500 vs 200.000 dòng (Demo 2):</strong> Chạy <code>node chay/perf-0-3-cai-lab/02-du-lieu-nho-vs-lon.mjs</code>, kiểm tra dòng <code>[Health]</code> báo cả <code>PostgreSQL</code> (<code>pg_stat_statements=ON</code>) lẫn <code>Redis=PONG</code> đều lên xanh, và quan sát Pha B tụt hàng trăm lần rồi Pha C bật lại nhờ <code>Index Scan</code>.</li>
  <li><strong>Siết ngưỡng SLO trong Biên bản lần đo (Demo 3):</strong> Chạy <code>node chay/perf-0-3-cai-lab/03-bien-ban-lan-do.mjs</code>, đọc JSON manifest và các thùng histogram ở <code>/metrics</code>, rồi thử sửa <code>slo = { p95_max_ms: 50, max_failed: 0 }</code> thành <code>p95_max_ms: 0.1</code> (vì <code>p95 &gt;= 1 ms &gt; 0,1 ms</code> nên <code>verdict</code> tự đổi sang <code>FAIL</code>). Có thể thử đổi đường dẫn trong <code>runAb</code> sang <code>'/api/rooms?fail=1'</code> để thấy <code>non_2xx</code> và bộ đếm <code>status="5xx"</code> bắt lỗi HTTP 500 thật.</li>
</ol>
<p><strong>Đạt khi:</strong> Cả ba tệp demo chạy ra kết quả xanh trên máy bạn không có lỗi, thư mục <code>cong-cu/</code> bật và tắt cụm PostgreSQL + Redis tạm để lại thư mục <code>tmp/</code> trống sạch, và bạn lưu được bản JSON Biên bản lần đo đầu tiên cho dự án xuyên suốt LabFlow.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">SUT — System Under Test (Hệ thống mục tiêu)</span><span class="v">Toàn bộ stack ứng dụng đang được đo (nginx + API + PostgreSQL + Redis), được ghim chặt giới hạn tài nguyên.</span></div>
<div class="kv"><span class="k">Load Generator (Máy phát tải)</span><span class="v">Công cụ hoặc máy chủ đứng tách riêng (k6, ab, JMeter) chuyên phát yêu cầu và ghi lại độ trễ, tỉ lệ lỗi phía khách.</span></div>
<div class="kv"><span class="k">Resource Isolation (Cô lập tài nguyên)</span><span class="v">Tách biệt hạn mức CPU, RAM, ổ đĩa và mạng giữa SUT, máy phát tải và hệ giám sát để kết quả không bị nhiễu chéo.</span></div>
<div class="kv"><span class="k">Synthetic Dataset (Dữ liệu mẫu tổng hợp)</span><span class="v">Dữ liệu sinh bằng script có quy mô sát production mà không chứa dữ liệu cá nhân (PII) của người dùng thật.</span></div>
<div class="kv"><span class="k">Data Skew (Độ lệch phân bố dữ liệu)</span><span class="v">Tính không đồng đều ngoài đời thật (phòng nóng, người dùng tích cực, tỉ lệ trạng thái) ảnh hưởng trực tiếp tới kế hoạch SQL và tỉ lệ trúng cache.</span></div>
<div class="kv"><span class="k">Run Manifest (Biên bản lần đo)</span><span class="v">Bản ghi cấu trúc lưu mã commit Git, phiên bản phần mềm, giới hạn máy/container, cấu hình tải, mốc thời gian và kết quả đạt/không đạt SLO cho mỗi lần chạy.</span></div>
<div class="kv"><span class="k">Prometheus Exposition Format (Định dạng xuất chỉ số Prometheus)</span><span class="v">Định dạng văn bản chuẩn trả về ở <code>/metrics</code> (counter, gauge, histogram bucket) để Prometheus kéo và Grafana vẽ biểu đồ.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Một phòng lab đo hiệu năng đáng tin luôn tách làm <strong>ba vùng riêng biệt</strong>: Hệ thống mục tiêu (SUT) có giới hạn chặt, Máy phát tải đứng riêng, và Phòng quan sát (Prometheus + Grafana).</li>
  <li>Demo 1 minh hoạ mức méo tương đối trên đúng một mã API (nhét máy phát tải chung tiến trình làm RPS đo được tụt <strong>46,7%</strong>, tranh chấp CPU nền làm tụt <strong>35,6%</strong> và đẩy <code>p99</code> tăng), đồng thời đo <code>performance.eventLoopUtilization()</code> lộ rõ <strong>cả ba chế độ</strong> đều vượt ngưỡng 70–80% của máy phát tải (<code>gen_elu = 100,0% / 98,0% / 93,9%</code>) — vì vậy các phần trăm chỉ là thứ tự độ lớn giáo dục chứ không phải năng lực server, và muốn đo năng lực thật phải tách máy phát tải đa tiến trình hoặc dùng <code>k6</code>/<code>wrk</code> đa luồng.</li>
  <li>Trong Docker Compose cho lab: luôn khoá cứng phiên bản ảnh (không <code>:latest</code>), đặt rõ trần <code>cpus</code>/<code>mem_limit</code>, nạp <code>pg_stat_statements</code> kèm <code>CREATE EXTENSION</code>, đặt <code>K6_PROMETHEUS_RW_TREND_STATS</code> cùng <code>BASE_URL</code>, và gắn mọi cổng vào <code>127.0.0.1</code>.</li>
  <li>Thư mục <code>cong-cu/pg-tam.mjs</code> và <code>cong-cu/redis-tam.mjs</code> giúp bật cụm PostgreSQL và Redis dùng một lần trong chưa đầy một giây, là đồ nghề chạy demo xuyên suốt Chương 1–14.</li>
  <li>Demo 2 chứng minh bảng đồ chơi 500 dòng che giấu hoàn toàn lỗi thiếu chỉ mục (61.089 TPS), còn bảng 200.000 dòng làm lộ cú sập <strong>203,6 lần</strong> (300 TPS) trước khi một chỉ mục tổ hợp kéo lại lên 63.515 TPS.</li>
  <li>Đừng bao giờ báo cáo con số độ trễ trơ trọi: luôn đính kèm <strong>Biên bản lần đo</strong> tự động (commit SHA, phiên bản, cấu hình, số dòng dữ liệu, mô hình tải, thời điểm UTC và phán quyết SLO) cùng số liệu <code>/metrics</code> bên trong server.</li>
</ul>

<a class="link-card" href="https://grafana.com/docs/k6/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Grafana k6</span><span class="lc-sub">Tham chiếu cú pháp kịch bản k6, ngưỡng threshold, executor và đẩy chỉ số qua Prometheus Remote Write.</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/pgbench.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu PostgreSQL — pgbench</span><span class="lc-sub">Hướng dẫn chính thức chạy đo tải SQL đồng thời với tệp truy vấn riêng (-f), số kết nối (-c) và luồng (-j).</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/pgstatstatements.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu PostgreSQL — pg_stat_statements</span><span class="lc-sub">Cách nạp trước thư viện và truy vấn thống kê thời gian chạy SQL trên toàn cụm CSDL lab.</span></span>
</a>
<a class="link-card" href="https://httpd.apache.org/docs/2.4/programs/ab.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Apache HTTP Server — ab (ApacheBench)</span><span class="lc-sub">Các cờ lệnh, cách đọc kết quả và giới hạn của ApacheBench khi đo nhanh một endpoint đơn lẻ.</span></span>
</a>
<a class="link-card" href="https://redis.io/docs/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Redis</span><span class="lc-sub">Cấu hình trần bộ nhớ, chính sách đẩy khoá (maxmemory-policy) và tắt ghi đĩa cho lab bộ đệm tạm.</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Báo cáo hậu sự cố GitLab.com (31/01/2017)</span><span class="lc-sub">Sự cố thật cho thấy lệch phiên bản PostgreSQL và sai lệch staging/production gây hậu quả dây chuyền ra sao.</span></span>
</a>
</div>
`,
    },
    {
      title: "0.4 — 🧪 Lab 0: Safe performance lab & Project Milestone 0|||0.4 — 🧪 Lab chương 0 + 🛠 Mốc dự án 0",
      slug: "perf-0-4-lab",
      type: "EXERCISE",
      isFreePreview: true,
      description: "Bài lab tổng hợp Chương 0 và Mốc dự án 0: dựng rào an toàn fail-closed, đo trước–sửa một thứ–đo lại theo Luật vàng trên LabFlow Mini API, kiểm chứng PostgreSQL 100.000 dòng cùng Redis và xuất Biên bản Mốc ban đầu cho đề tài xuyên suốt khoá.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 0 · Lab 0.4 &amp; Project Milestone 0 · Full-stack performance lab &amp; baseline</span>
<h2>Build a safe performance lab, isolate the real bottleneck, and lock in Milestone 0</h2>
<p class="lead">This lab brings together every lesson in Chapter 0 into one real workflow: putting fail-closed safety gates and a verified kill switch on your load generator, measuring a slow API cleanly at matching concurrency, applying the Golden Rule (one change, one measurement, one number), verifying PostgreSQL on 100,000 rows with real query plans, and locking in Milestone 0 for your course-long project.</p>

<div class="callout ok"><p><strong>🧭 Chapter 0 synthesis:</strong> This lab connects all five Chapter 0 lessons — <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-8-bat-dau-tai-day">0.8 Start here (1/2)</a> (throughput, latency, p99, bottleneck), <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-9-bat-dau-hoc-xong">0.9 Start here (2/2)</a> (Golden Rule &amp; perf log), <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-1-neu-da-hoc">0.1 Connecting prior courses</a> (metrics, PostgreSQL, Redis under load), <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-2-an-toan">0.2 Safe load testing</a> (allow-list, ticket, kill switch, sandbox), and <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-3-cai-lab">0.3 Building the lab</a> (process separation, large dataset, Run Manifest).</p></div>
<div class="callout ok"><p>↪ Already covered in foundational courses (optional refresher): <a href="/courses/deploy-vps/learn?lessonSlug=deploy-7-3-tu-choi">Deploy VPS 7.3</a> (fail-closed scripts), <a href="/courses/nodejs/learn?lessonSlug=nodejs-2-4-chan-event-loop">Node.js 2.4</a> (blocking the event loop), <a href="/courses/observability-monitoring/learn?lessonSlug=obs-4-2-trung-binh-noi-doi">Observability 4.2</a> (why averages lie), and <a href="/courses/postgresql/learn?lessonSlug=postgresql-10-1-doc-explain">PostgreSQL 10.1</a> (reading EXPLAIN plans). Here we combine all four under real concurrent load.</p></div>

<h3>1. Context and real-world assignment</h3>
<p>Imagine you are preparing your team’s team capstone — or taking your very first performance ticket during an internship. The <strong>LabFlow</strong> room-booking API just passed functional QA: every endpoint returns HTTP 200 when clicked one by one in Postman. Next Monday at 07:00, students will rush in to register lab slots. Your Tech Lead assigns you Ticket <strong>PERF-004</strong> with one clear mission: <em>“Before we open registration, build a safe local load-testing harness, establish a reproducible Baseline Run Manifest, prove what the real bottleneck is with before/after numbers, and make sure a 100,000-row PostgreSQL table does not collapse under load.”</em></p>
<p>Think of this lab like a <strong>pre-opening dress rehearsal for a busy pho shop plus a full medical check-up</strong>. You do not wait until 100 hungry customers pack the doorway to discover which burner is clogged — and you do not randomly buy new tables when the broth pot is the bottleneck. You rope off a safe test area (no real customers hurt), warm up the stove, record vitals before changing anything, change <em>one</em> thing at a time, and write down a signed report.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Stage 1 · Safety</span><span class="lz-t">Fail-closed Safety Gate &amp; Kill Switch (Lesson 0.2)</span><span class="lz-d">Allow-list <code>127.0.0.1</code> only, require ticket <code>PERF-004</code>, check <code>x-env: staging</code> on <code>/healthz</code>, enforce open/shared RPS cap, prove the 5xx kill switch fires, and keep live third-party calls at zero.</span></div>
  <div class="lz-step"><span class="lz-k">Stage 2 · Baseline</span><span class="lz-t">Separate processes &amp; same-concurrency control (Lessons 0.8 &amp; 0.3)</span><span class="lz-d">Run the starter API in its own child process, compare <code>/api/rooms</code> alone at <code>c=12</code> vs mixed traffic at <code>c=12</code> (80% rooms + 20% search), and read client p95/p99 alongside server <code>/metrics</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Stage 3 · Golden Rule</span><span class="lz-t">One change, one measurement (Lesson 0.9)</span><span class="lz-d">Warm up first (JIT + sockets), then test <code>baseline</code> vs <code>fix_A_guess</code> (guessing) vs <code>fix_B_real</code> (real bottleneck) in 3 interleaved rounds, checking both <code>srv_elu</code> and <code>gen_elu</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Stage 4 · Data Layer</span><span class="lz-t">PostgreSQL 100,000 rows + Redis (Lessons 0.1 &amp; 0.3)</span><span class="lz-d">Seed 100,000 rows in <code>lab_bookings</code>, capture the SQL query, full <code>EXPLAIN (ANALYZE, BUFFERS)</code> plans, <code>pgbench</code>, and <code>pg_stat_statements</code> before/after one composite index, plus Redis health.</span></div>
  <div class="lz-step"><span class="lz-k">Stage 5 · Milestone 0</span><span class="lz-t">Run Manifest &amp; Project Baseline (All of Ch 0)</span><span class="lz-d">Export a structured JSON Run Manifest, log the numbers into <code>perf-log.md</code>, and apply the exact same discipline to your chosen course project.</span></div>
</div>

<h3>2. Numbered requirements</h3>
<p>Complete these <strong>five mandatory requirements</strong> before reading the reference solution:</p>
<ol>
  <li><strong>Install and verify a fail-closed Safety Gate + Kill Switch:</strong> Your load runner must refuse to open a single load socket unless the target hostname is in an explicit allow-list (<code>127.0.0.1</code>), a valid ticket ID (<code>PERF-004</code>) is passed, planned RPS for shared/open-model tests does not exceed your cap (<code>300</code> RPS), and <code>GET /healthz</code> returns header <code>x-env: staging</code> (or <code>local</code>). Add a kill switch that aborts early if the 5xx error rate crosses 5% after 60 requests, and prove it triggers in Stage 1 with simulated 5xx responses (<code>killTriggered=true</code>). Explicitly mark any local loopback closed-model burst (<code>c=12</code> on <code>127.0.0.1</code>) as an intentional loopback exception in the manifest rather than pretending the 300 RPS open cap constrained it.</li>
  <li><strong>Diagnose the starter API with controlled numbers, not guesses:</strong> Run <code>chay/perf-0-4-lab/01-labflow-starter.mjs</code>. Compare <code>/api/rooms</code> alone at <code>c=12</code> against mixed traffic at the <em>same</em> <code>c=12</code> concurrency to separate concurrency overhead from event-loop blocking, and explain why <code>labflow_handler_p95_ms</code> on the server looks much smaller than client-side p95.</li>
  <li><strong>Apply the Golden Rule (one change at a time):</strong> The starter endpoint <code>/api/bookings/search</code> contains a decoy micro-optimisation (<code>formatRoomBadge</code>) and a real synchronous CPU bottleneck (<code>signBookingReceiptSync</code> calling <code>crypto.pbkdf2Sync</code> with 80,000 iterations). Measure <code>baseline</code>, then measure <em>only</em> optimising the decoy (<code>fix_A_guess</code>), then revert the decoy and measure <em>only</em> replacing the blocking KDF with fast <code>HMAC-SHA256</code> (<code>fix_B_real</code>). Warm up before measuring, run 3 interleaved rounds, take the median, and inspect both <code>srv_elu</code> and generator Event Loop Utilization (<code>gen_elu</code>).</li>
  <li><strong>Verify the database layer at realistic scale:</strong> Using <code>cong-cu/pg-tam.mjs</code> and <code>cong-cu/redis-tam.mjs</code> (built in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-3-cai-lab">Lesson 0.3</a>), seed <strong>100,000 rows</strong> into <code>lab_bookings</code>, enable <code>pg_stat_statements</code>, print the exact SQL query and <code>EXPLAIN (ANALYZE, BUFFERS)</code> plans alongside <code>pgbench</code> before and after adding a single composite index <code>(room_code, status, slot_start)</code>, and verify Redis <code>PING</code> + <code>SET/GET</code> health.</li>
  <li><strong>Produce a reproducible Run Manifest and cross-check with <code>ab</code>:</strong> Emit a JSON Run Manifest containing safety-gate proof, environment versions, workload model, warm-up count, dataset rows, pre-declared SLO (<code>mixed_p95_ms &lt;= 25</code>, <code>error_rate_max &lt;= 0.01</code>), before/after metrics, and a <code>PASS/FAIL</code> verdict. Cross-check the API gain using an independent tool (ApacheBench <code>ab</code>).</li>
</ol>

<div class="callout danger"><p><strong>Legal &amp; safety reminder (mandatory):</strong> Every script in this lab targets <code>127.0.0.1</code> only. Never point <code>ab</code>, <code>k6</code>, or any custom load script at an external website, a university portal, or even your own production domain without written authorization and an approved window (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-2-an-toan">Lesson 0.2</a>).</p></div>

<h3>3. Starter code (runs for real — no external packages needed)</h3>
<p>The starter file <code>chay/perf-0-4-lab/01-labflow-starter.mjs</code> uses built-in Node.js modules only, so you can run it immediately on Node 22+ (macOS, Linux, or Windows). Notice that the API server runs in a separate child process (<code>--server</code>) on <code>127.0.0.1:19741</code>, and three typical beginner flaws are intentionally built in: missing safety gate, missing warm-up/manifest, and a blocking synchronous CPU call inside <code>/api/bookings/search</code>.</p>

<pre><code class="language-javascript">// chay/perf-0-4-lab/01-labflow-starter.mjs (key sections — full file is in chay/perf-0-4-lab/)
import http from 'node:http';
import crypto from 'node:crypto';
import { performance, monitorEventLoopDelay } from 'node:perf_hooks';

const PORT = 19741;
const HOST = '127.0.0.1';

function formatRoomBadge(room) {
  return &#96;[&#36;{room.building.toUpperCase()}] &#36;{room.code} (&#36;{room.seats} seats) - &#36;{room.status}&#96;;
}

function signBookingReceiptSync(queryText) {
  // Synchronous CPU bottleneck: blocks the entire Node.js event loop!
  return crypto.pbkdf2Sync(queryText, 'labflow-salt-m0', 80000, 32, 'sha256')
    .toString('hex').slice(0, 16);
}

// Inside HTTP server (--server child process):
// - GET /healthz              -&gt; 200 + header x-env: staging
// - GET /metrics              -&gt; Prometheus text metrics (requests, 5xx, handler_p95, server_elu, eld_p99)
// - GET /api/rooms            -&gt; lightweight JSON list of 24 rooms
// - GET /api/bookings/search  -&gt; calls formatRoomBadge() + signBookingReceiptSync()
// - SIGTERM / SIGINT handler  -&gt; server.close(() =&gt; process.exit(0)) so --cpu-prof flushes cleanly</code></pre>

<p>Run the starter script on your machine to capture the unfixed baseline (including a same-concurrency <code>c=12</code> rooms-only control run):</p>
<pre><code class="language-bash">node chay/perf-0-4-lab/01-labflow-starter.mjs</code></pre>

<p>Real output measured on the authoring machine (macOS arm64, Node v26.8.1, single run — your machine’s exact milliseconds will differ):</p>
<div class="out">=== Lab 0.4 Starter — Baseline chua sua (127.0.0.1:19741, closed model, 1 run) ===
Env: darwin arm64 | Node v26.8.1
[1] Solo /api/rooms (c=1, n=40): avg=1.91ms | p50=1.54ms | p95=2.15ms | p99=2.16ms | rps=522.8
[2] Rooms-only /api/rooms (c=12, n=240): avg=1.81ms | p50=1.56ms | p95=3.38ms | p99=3.95ms | rps=6349.7
[3] Mixed peak (80% rooms + 20% search, c=12, n=240):
    ALL    : rps=518.4 | avg=22.76ms | p50=19.70ms | p95=37.86ms | p99=38.22ms | err=0
    rooms  : n=192 | p50=19.63ms | p95=37.62ms | p99=38.22ms
    search : n=48 | p50=28.03ms | p95=38.00ms | p99=38.18ms
--- /metrics snapshot ---
    labflow_http_requests_total 520
    labflow_http_errors_5xx_total 0
    labflow_handler_p95_ms 9.35
    labflow_server_elu_ratio 0.840
    labflow_eventloop_delay_p99_ms 19.96
Starter check: safety_gate=MISSING | warmup=MISSING | manifest=MISSING | slo_verdict=UNKNOWN</div>

<div class="callout ok"><p><strong>Quick metric guide (at first sight):</strong> <strong><code>labflow_server_elu_ratio</code> (ELU — Event Loop Utilization, shown as <code>srv_elu</code> later)</strong> is the share of time Node.js’s single event loop spends actively running code rather than waiting for I/O (<code>0.840</code> = 84.0% busy). <strong><code>labflow_eventloop_delay_p99_ms</code> (ELD p99 — Event Loop Delay)</strong> measures how late a scheduled timer callback actually runs compared to when it was due: a healthy idle loop sits near &lt; 1 ms, so <code>19.96 ms</code> proves synchronous code froze the event loop and forced incoming requests to wait in line (refresher: <a href="/courses/nodejs/learn?lessonSlug=nodejs-2-4-chan-event-loop">Node.js 2.4 — Blocking the event loop</a>).</p></div>

<p><strong>Look closely at three clues hidden in that output:</strong></p>
<ul>
  <li><strong>Collateral damage on a fast route (apples-to-apples at <code>c=12</code>):</strong> Comparing Solo <code>c=1</code> (<code>2.16 ms</code>) straight to Mixed <code>c=12</code> (<code>38.22 ms</code>) would mix two variables at once (higher concurrency <em>and</em> the 20% search route). Adding control run <code>[2]</code> removes that ambiguity: running <code>/api/rooms</code> <em>alone</em> at the exact same concurrency <code>c=12</code> and request count <code>n=240</code> keeps <code>p99 = 3.95 ms</code> (<code>p95 = 3.38 ms</code>, <code>6,349.7 RPS</code>). Simply swapping 20% of those <code>c=12</code> requests to <code>/api/bookings/search</code> sends <code>/api/rooms</code> to <code>p99 = 38.22 ms</code> — <strong>9.7× slower at p99 (11.1× at p95) at the exact same concurrency</strong>, without changing a single line of <code>/api/rooms</code>! (Stage 2 confirms this again: once <code>pbkdf2Sync</code> is replaced in <code>fix_B_real</code>, <code>rooms_p99</code> at <code>c=12</code> drops right back to <code>3.62 ms</code>.)</li>
  <li><strong>Server handler time vs client latency gap:</strong> <code>labflow_handler_p95_ms</code> is only <code>9.35 ms</code>, yet clients waited <code>37.86 ms</code> at p95. Where did the missing ~28 ms go? <strong>Queueing behind a blocked event loop</strong> — confirmed by <code>labflow_server_elu_ratio = 0.840</code> (84.0% busy across all 520 requests, even including the fast solo/rooms-only runs!) and <code>labflow_eventloop_delay_p99_ms = 19.96 ms</code>.</li>
  <li><strong>Missing guardrails:</strong> The final line flags four gaps you must close in this lab: <code>safety_gate=MISSING</code>, <code>warmup=MISSING</code>, <code>manifest=MISSING</code>, and <code>slo_verdict=UNKNOWN</code>.</li>
</ul>
<p><em>Sample-size &amp; percentile note:</em> To keep every lab script under 15 seconds, the starter runs <code>n = 240</code> mixed requests (192 <code>/api/rooms</code>, 48 <code>/api/bookings/search</code>). Remember an important mathematical fact about percentiles: <strong>a subset’s p99 is not bounded by the combined p99</strong>. If an 80% subset (<code>rooms</code>) has a slightly heavier extreme tail while the 20% subset (<code>search</code>) has a lower extreme tail, mixing them pulls the combined tail down so <code>rooms p99</code> can exceed <code>ALL p99</code> (you can see this exact effect in Stage 2 <code>fix_A_guess</code>, where <code>rooms_p99 = 41.75 ms</code> &gt; overall <code>p99 = 41.74 ms</code>, and on other runs the gap can be several milliseconds). Furthermore, with <code>n = 192</code>, p99 is determined by just the <strong>~2 slowest requests</strong> (and with <code>n = 48</code>, essentially the single slowest request), so these p99 values are noisy. Treat them as a quick tail-latency signal; in real staging tests collect thousands of requests per endpoint so p99 stabilizes (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-1-do-tre">Lesson 1.1</a>).</p>

<h3>4. Three-tier hints (read one level at a time)</h3>
<p>Try solving the lab yourself before reading further. Only read Tier 1 if you are stuck, then Tier 2, then Tier 3.</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Tier 1 · Direction</span><span class="lz-v">Never trust an endpoint name or average latency alone. Check why <code>labflow_server_elu_ratio</code> sits at 0.840 and <code>labflow_eventloop_delay_p99_ms</code> hits 19.96 ms while only 20% of mixed traffic hits <code>/api/bookings/search</code>. Ask yourself: in Node.js, what kind of function freezes the single event loop thread so that <code>/api/rooms</code> cannot even write its tiny JSON response? For the safety gate, check host + ticket + RPS cap <em>before</em> sending any HTTP request, handshake <code>/healthz</code>, and add a Case E that injects 5xx errors so you actually prove your kill switch stops early.</span></div>
  <div class="lz-layer"><span class="lz-k">Tier 2 · Structure</span><span class="lz-v">Add a <code>?mode=</code> query switch on the server with isolated branches: <code>baseline</code>, <code>fix_A_guess</code> (precompute room badges once at startup while keeping <code>signHeavySync</code>), <code>fix_B_real</code> (keep <code>formatRoomBadge</code> untouched, replace <code>pbkdf2Sync</code> with <code>crypto.createHmac('sha256', key)</code>), and <code>fail_5xx</code> (returns HTTP 503 on 25% of requests to test Case E). Add <code>/metrics/reset</code> so you can discard a 60-request warm-up per mode, then run 3 interleaved rounds (<code>baseline → fix_A_guess → fix_B_real</code> repeated 3 times) and take the median.</span></div>
  <div class="lz-layer"><span class="lz-k">Tier 3 · Almost the answer</span><span class="lz-v">In Stage 3, import <code>batPgTam</code> from <code>../../cong-cu/pg-tam.mjs</code> with <code>conf: ['shared_preload_libraries=pg_stat_statements', 'pg_stat_statements.track=all']</code> and <code>batRedisTam</code> from <code>../../cong-cu/redis-tam.mjs</code>. Seed 100,000 rows with <code>generate_series(1, 100000)</code> followed by <code>ANALYZE lab_bookings;</code>. Print the key <code>EXPLAIN (ANALYZE, BUFFERS)</code> lines before/after, reset stats with <code>SELECT pg_stat_statements_reset();</code> right before each <code>pgbench -n -c 8 -j 4 -T 2</code> run, add <code>CREATE INDEX idx_lab_bookings_room_status_start ON lab_bookings (room_code, status, slot_start);</code>, and clean up PostgreSQL, Redis, and the child server inside <code>finally</code>.</span></div>
</div>

<p><strong>Why warm-up + 3 interleaved rounds instead of running sequentially?</strong> The very first requests pay cold-start overhead — V8’s <strong>JIT</strong> (Just-In-Time compiler) has not yet compiled hot JavaScript functions into optimized machine code, TCP connections are still opening, and CPU caches are cold — so discarding a 60-request warm-up per mode avoids startup bias. Running modes sequentially (<code>B-B-B</code>, then <code>A-A-A</code>, then <code>F-F-F</code>) lets laptop CPU thermal throttling, OS background jobs, or warm caches unfairly tilt whichever mode runs last; <strong>interleaving</strong> (<code>B → A → F</code> repeated 3 times) spreads environmental drift evenly across all three modes, and taking the <strong>median</strong> discards a one-off noise spike:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Warm-up (discard)</span><span class="lz-t">60 req/mode</span><span class="lz-d">Warms V8 JIT, HTTP keep-alive sockets, and CPU caches; results thrown away via <code>/metrics/reset</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Round 1</span><span class="lz-t">B → A → F</span><span class="lz-d"><code>baseline</code> → <code>fix_A_guess</code> → <code>fix_B_real</code> (240 req each at <code>c=12</code>).</span></div>
  <div class="lz-step"><span class="lz-k">Round 2</span><span class="lz-t">B → A → F</span><span class="lz-d">Same interleaved order so thermal/OS drift hits all three modes equally.</span></div>
  <div class="lz-step"><span class="lz-k">Round 3</span><span class="lz-t">B → A → F</span><span class="lz-d">Third interleaved pass before aggregating.</span></div>
  <div class="lz-step"><span class="lz-k">Aggregate</span><span class="lz-t">Median of 3</span><span class="lz-d">Pick the middle value of the 3 rounds per mode to reject single-round OS jitter.</span></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — Bundling the Node.js fix and the PostgreSQL index into one run.</strong> Many beginners fix <code>pbkdf2Sync</code>, precompute room badges, and add a database index all at once, then celebrate “20× faster!” without knowing which change delivered the gain or whether one change secretly introduced a regression. Follow the Golden Rule from <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-9-bat-dau-hoc-xong">Lesson 0.9</a>: change one variable, measure, record the number, then move to the next.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Trap — Trusting a 500-row table or a saturated load generator.</strong> A 500-row table stays in a handful of memory pages and hides missing indexes completely (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-3-cai-lab">Lesson 0.3</a>). Equally dangerous: if your load generator becomes busier than your server (or approaches saturation), your measured RPS reflects the generator’s overhead instead of your server’s ceiling. Always log <code>dataset_rows</code>, <code>srv_elu</code>, and <code>gen_elu</code> in your Run Manifest.</p></div>

<h3>5. Grading rubric (10 points total)</h3>
<p>Grade your own submission honestly against this rubric before marking the lab done:</p>
<table>
  <thead>
    <tr><th>Criterion</th><th>Pass criteria (full marks)</th><th>Points</th></tr>
  </thead>
  <tbody>
    <tr><td>1. Fail-closed Safety Gate &amp; Kill Switch</td><td>Blocks non-allow-listed host, non-staging <code>x-env</code>, missing ticket, and over-cap open/shared RPS (Cases A–D); proves the 5xx &gt; 5% kill switch aborts early in Case E (<code>killTriggered=true</code>); zero live third-party calls; explicitly labels any loopback closed burst.</td><td>2.0</td></tr>
    <tr><td>2. Measurement hygiene</td><td>Server runs in a separate process; warm-up discarded before measurement; 3 interleaved rounds with median; both <code>srv_elu</code> and <code>gen_elu</code> reported and interpreted honestly (flagging when generator overhead limits peak RPS).</td><td>2.0</td></tr>
    <tr><td>3. Golden Rule isolation</td><td>Separately measures <code>baseline</code>, <code>fix_A_guess</code> (~1.0×), and <code>fix_B_real</code> (clear multi-fold gain) without bundling changes; compares <code>/api/rooms</code> at the same <code>c=12</code> concurrency to prove event-loop collateral damage.</td><td>2.0</td></tr>
    <tr><td>4. PostgreSQL 100k + Redis</td><td>Seeds 100,000 rows + <code>ANALYZE</code>; prints the SQL query and <code>EXPLAIN (ANALYZE, BUFFERS)</code> plans alongside <code>pgbench</code> and <code>pg_stat_statements</code> before/after 1 composite index; explains column order; verifies Redis health; cleans up in <code>finally</code>.</td><td>2.0</td></tr>
    <tr><td>5. Run Manifest &amp; <code>ab</code> cross-check</td><td>Outputs complete JSON Run Manifest with pre-declared SLO verdict (<code>PASS/FAIL</code>) and <code>kill_switch_verified</code>, logs to <code>perf-log.md</code>, and cross-checks with <code>ab</code> (noting closed model, traffic mix, and integer-ms rounding).</td><td>2.0</td></tr>
  </tbody>
</table>

<h3>✅ Reference solution (read after trying)</h3>
<p><em>Prerequisite:</em> <code>chay/perf-0-4-lab/02-labflow-solution-e2e.mjs</code> requires <code>cong-cu/pg-tam.mjs</code> and <code>cong-cu/redis-tam.mjs</code> created in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-3-cai-lab">Lesson 0.3</a> (plus <code>ioredis</code> installed, local PostgreSQL 14+ and Redis). If you have not built <code>cong-cu/</code> yet, jump back to Section 4 of Lesson 0.3 first — or run <code>03-ab-baseline-check.mjs</code> which needs Node.js + <code>ab</code> only.</p>

<h4>Core logic of the 4-stage solution (<code>02-labflow-solution-e2e.mjs</code>)</h4>
<pre><code class="language-javascript">// chay/perf-0-4-lab/02-labflow-solution-e2e.mjs (core excerpts — full runnable file in chay/perf-0-4-lab/)
const ALLOW_HOSTS = new Set(['127.0.0.1']);
const MAX_RPS_CAP = 300; // policy cap for open-model / shared staging targets
const SLO = { mixed_p95_ms: 25, error_rate_max: 0.01 };

async function checkSafetyGate({ targetUrl, ticket, plannedRps, simEnv }) {
  const u = new URL(targetUrl);
  if (!ALLOW_HOSTS.has(u.hostname))
    return { ok: false, code: 'BLOCKED_HOST', reason: &#96;host &#36;{u.hostname} not in allow-list&#96; };
  if (!/^PERF-&#92;d+$/.test(ticket || ''))
    return { ok: false, code: 'MISSING_TICKET', reason: 'invalid or missing ticket ID' };
  if (plannedRps &gt; MAX_RPS_CAP)
    return { ok: false, code: 'EXCEEDS_CAP', reason: &#96;&#36;{plannedRps} &gt; cap &#36;{MAX_RPS_CAP}&#96; };
  const r = await fetch(&#96;&#36;{u.origin}/healthz&#36;{simEnv ? &#96;?sim_env=&#36;{simEnv}&#96; : ''}&#96;);
  const envHeader = r.headers.get('x-env');
  if (envHeader !== 'staging' &amp;&amp; envHeader !== 'local')
    return { ok: false, code: 'BLOCKED_ENV', reason: &#96;x-env=&#36;{envHeader} is not staging/local&#96; };
  return { ok: true, code: 'PASSED', env: envHeader };
}

// Kill switch inside measureRound() — verified in Stage 1 Case E with simulated 503s:
// if (latAll.length &gt;= 60 &amp;&amp; errors / latAll.length &gt; 0.05) killTriggered = true;

// Golden Rule on the server:
// fix_A_guess -&gt; only precomputes badges (decoy), keeps blocking pbkdf2Sync(80000)
// fix_B_real  -&gt; keeps formatRoomBadge untouched, swaps pbkdf2Sync for fast HMAC-SHA256
const badges = mode === 'fix_A_guess' ? PRECOMPUTED_BADGES : ROOMS.map(formatRoomBadge);
const sig = (mode === 'fix_B_real' || mode === 'fail_5xx')
  ? signFastHmac(&#96;&#36;{room}:&#36;{reqTotal}&#96;)
  : signHeavySync(&#96;&#36;{room}:&#36;{reqTotal}&#96;);</code></pre>

<h4>Stage 3 PostgreSQL query (<code>pgbench -f q.sql</code>) and composite index</h4>
<p>Here is the exact query executed by both <code>EXPLAIN (ANALYZE, BUFFERS)</code> and <code>pgbench</code> on the 100,000-row <code>lab_bookings</code> table, plus the single composite index added between the two runs:</p>
<pre><code class="language-sql">-- Query run by pgbench (q.sql) and EXPLAIN (ANALYZE, BUFFERS):
SELECT id, student_id, slot_start
FROM lab_bookings
WHERE room_code = 'LAB-07'
  AND status = 'BOOKED'
  AND slot_start &gt;= TIMESTAMPTZ '2026-11-20 00:00:00+07'
ORDER BY slot_start
LIMIT 20;

-- Single change added before the "After" run:
CREATE INDEX idx_lab_bookings_room_status_start
  ON lab_bookings (room_code, status, slot_start);</code></pre>
<p><strong>Why column order <code>(room_code, status, slot_start)</code> works:</strong> In a B-Tree composite index, put <strong>equality filters (<code>=</code>) first</strong> (<code>room_code</code>, <code>status</code>) and the <strong>range/sort column (<code>&gt;=</code> and <code>ORDER BY slot_start</code>) last</strong>. PostgreSQL jumps directly to the narrow <code>('LAB-07', 'BOOKED')</code> slice, reads entries already ordered by <code>slot_start</code> starting at <code>2026-11-20</code>, and stops immediately after <code>LIMIT 20</code> — eliminating both the 100,000-row <code>Seq Scan</code> and the <code>Sort</code> step completely.</p>

<pre><code class="language-bash">node chay/perf-0-4-lab/02-labflow-solution-e2e.mjs</code></pre>

<p>Real output measured on the authoring machine (macOS arm64, 10 CPU, Node v26.8.1, PostgreSQL 14.19, Redis 8.2.2, single run — your machine will differ):</p>
<div class="out">=== Lab 0.4 Reference Solution — Full Chapter 0 Pipeline ===
Env: darwin arm64 (10 CPU) | Node v26.8.1

--- [Stage 1] Safety Gate (fail-closed, open/shared cap=300 RPS) + Kill Switch ---
  Case A (external host)     -&gt; BLOCKED_HOST (host cuongthai.com not in allow-list)
  Case B (production env)    -&gt; BLOCKED_ENV (x-env=production is not staging/local)
  Case C (over RPS cap)      -&gt; EXCEEDS_CAP (800 &gt; cap 300)
  Case D (authorized local)  -&gt; PASSED (env=staging)
  Case E (kill switch &gt;5%)   -&gt; ABORTED (killTriggered=true, stopped=65/240, 5xx=16, errRate=24.6%)

--- [Stage 2] Golden Rule: 1 change, 1 measurement (loopback closed-burst exception c=12, 240 req/round, median of 3 interleaved rounds after 60-req warm-up) ---
  baseline     | rps=  493.9 | p50=21.05ms | p95=39.65ms | p99=46.36ms | rooms_p99=46.36ms | srv_elu= 99.4% | gen_elu=    9% | slo=FAIL
  fix_A_guess  | rps=  502.5 | p50= 20.4ms | p95=40.28ms | p99=41.74ms | rooms_p99=41.75ms | srv_elu= 99.4% | gen_elu=  7.7% | slo=FAIL
  fix_B_real   | rps= 6224.1 | p50= 1.97ms | p95= 3.08ms | p99= 3.62ms | rooms_p99= 3.62ms | srv_elu= 29.9% | gen_elu= 43.9% | slo=PASS
  Comparison: fix_A_guess vs baseline = 1.02x RPS | fix_B_real vs baseline = 12.60x RPS

--- [Stage 3] PostgreSQL 14 (100,000 rows, pgbench c=8 T=2s) + Redis 8 health ---
  Infra health: PostgreSQL=14.19 (Homebrew) | Redis=8.2.2 PONG (set+get=ok, 0.30ms)
  Dataset : 100000 rows (12 MB)
  DB Before (no index) : plan=Seq Scan | explain=6.854 ms | shared hit=1238
    EXPLAIN: Limit  (cost=2996.12..2996.17 rows=20 width=20) (actual time=6.839..6.841 rows=20 loops=1)
    EXPLAIN:   Buffers: shared hit=1238
    EXPLAIN:   -&gt;  Sort  (cost=2996.12..2997.17 rows=418 width=20) (actual time=6.839..6.839 rows=20 loops=1)
    EXPLAIN:         Sort Key: slot_start
    EXPLAIN:         Sort Method: top-N heapsort  Memory: 26kB
    EXPLAIN:         Buffers: shared hit=1238
    EXPLAIN:         -&gt;  Seq Scan on lab_bookings  (cost=0.00..2985.00 rows=418 width=20) (actual time=0.016..6.810 rows=278 loops=1)
    EXPLAIN:               Filter: ((slot_start &gt;= '2026-11-20 00:00:00+07'::timestamp with time zone) AND (room_code = 'LAB-07'::text) AND (status = 'BOOKED'::text))
    EXPLAIN:               Rows Removed by Filter: 99722
    EXPLAIN:               Buffers: shared hit=1235
    EXPLAIN: Execution Time: 6.854 ms
    pgbench            : tps=939.4 | avg=8.516ms | tx=1883
    pg_stat_statements : 1883 calls | total=13952.6ms | mean=7.410ms
  DB After  (composite): plan=Index Scan | explain=0.057 ms | shared hit=20 read=2
    EXPLAIN: Limit  (cost=0.29..69.11 rows=20 width=20) (actual time=0.013..0.046 rows=20 loops=1)
    EXPLAIN:   Buffers: shared hit=20 read=2
    EXPLAIN:   -&gt;  Index Scan using idx_lab_bookings_room_status_start on lab_bookings  (cost=0.29..1473.00 rows=428 width=20) (actual time=0.013..0.044 rows=20 loops=1)
    EXPLAIN:         Index Cond: ((room_code = 'LAB-07'::text) AND (status = 'BOOKED'::text) AND (slot_start &gt;= '2026-11-20 00:00:00+07'::timestamp with time zone))
    EXPLAIN:         Buffers: shared hit=20 read=2
    EXPLAIN: Execution Time: 0.057 ms
    pgbench            : tps=57811.5 | avg=0.138ms | tx=115452
    pg_stat_statements : 115452 calls | total=1860.4ms | mean=0.016ms
  DB speedup           : 61.5x TPS (table in RAM — tests CPU/scan cost, not disk I/O)

--- [Stage 4] Run Manifest JSON ---
{
  "run_id": "m0-labflow-baseline-001",
  "ticket": "PERF-004",
  "timestamp_utc": "2026-12-06T19:02:29.228Z",
  "safety_gate": {
    "shared_open_rps_cap": 300,
    "loopback_closed_burst_exception": true,
    "kill_switch_verified": true
  },
  "environment": {
    "os": "darwin arm64",
    "cpu_cores": 10,
    "node": "v26.8.1",
    "postgresql": "14.19 (Homebrew)",
    "redis": "8.2.2 (local temp)",
    "third_party_calls": 0
  },
  "workload": {
    "model": "closed (c=12, 240 req/round, 80% /api/rooms + 20% /api/bookings/search)",
    "warmup_requests_per_mode": 60,
    "rounds_interleaved": 3,
    "dataset_rows": 100000
  },
  "slo_target": {
    "mixed_p95_ms": 25,
    "error_rate_max": 0.01
  },
  "api_results": {
    "baseline": {
      "rps": 493.9,
      "p50_ms": 21.05,
      "p95_ms": 39.65,
      "p99_ms": 46.36,
      "rooms_p99_ms": 46.36,
      "search_p99_ms": 40.34,
      "errors": 0,
      "srv_elu_pct": 99.4,
      "gen_elu_pct": 9,
      "verdict": "FAIL"
    },
    "fix_A_guess": {
      "rps": 502.5,
      "p50_ms": 20.4,
      "p95_ms": 40.28,
      "p99_ms": 41.74,
      "rooms_p99_ms": 41.75,
      "search_p99_ms": 41.3,
      "errors": 0,
      "srv_elu_pct": 99.4,
      "gen_elu_pct": 7.7,
      "verdict": "FAIL"
    },
    "fix_B_real": {
      "rps": 6224.1,
      "p50_ms": 1.97,
      "p95_ms": 3.08,
      "p99_ms": 3.62,
      "rooms_p99_ms": 3.62,
      "search_p99_ms": 3.59,
      "errors": 0,
      "srv_elu_pct": 29.9,
      "gen_elu_pct": 43.9,
      "verdict": "PASS"
    }
  },
  "db_results": {
    "before_tps": 939.4,
    "after_tps": 57811.5,
    "speedup_x": 61.5
  },
  "overall_verdict": "PASS"
}</div>

<h4>Reading the before/after table like a senior engineer</h4>
<table>
  <thead>
    <tr><th>Layer &amp; Mode</th><th>Throughput</th><th>p95 / avg</th><th>Server ELU / Scan Plan</th><th>SLO / Gain</th></tr>
  </thead>
  <tbody>
    <tr><td>API · <code>baseline</code></td><td>493.9 RPS</td><td>p95 39.65 ms</td><td><code>srv_elu 99.4%</code> (gen 9.0%)</td><td><strong>FAIL</strong> (&gt; 25 ms)</td></tr>
    <tr><td>API · <code>fix_A_guess</code> (decoy)</td><td>502.5 RPS</td><td>p95 40.28 ms</td><td><code>srv_elu 99.4%</code> (gen 7.7%)</td><td><strong>FAIL</strong> (1.02× — noise)</td></tr>
    <tr><td>API · <code>fix_B_real</code> (HMAC)</td><td>6,224.1 RPS</td><td>p95 3.08 ms</td><td><code>srv_elu 29.9%</code> (gen 43.9%)</td><td><strong>PASS</strong> (<strong>&ge; 12.60× RPS</strong>, gen-limited)</td></tr>
    <tr><td>PostgreSQL · 100k no index</td><td>939.4 TPS</td><td>avg 8.516 ms</td><td><code>Seq Scan</code> + <code>Sort</code> (1,238 hit; <code>6.854 ms</code>)</td><td>Baseline DB</td></tr>
    <tr><td>PostgreSQL · 100k composite index</td><td>57,811.5 TPS</td><td>avg 0.138 ms</td><td><code>Index Scan</code>, no sort (20 hit, 2 read; <code>0.057 ms</code>)</td><td><strong>61.5× TPS</strong> (in-RAM scan only)</td></tr>
  </tbody>
</table>
<p>Notice three critical details that separate real engineering from hand-waving:</p>
<ol>
  <li><strong><code>12.60×</code> is a lower bound because the bottleneck started shifting to the generator:</strong> On <code>baseline</code>, the server was pegged at <code>srv_elu = 99.4%</code> while the generator loafed at <code>gen_elu = 9.0%</code>. On <code>fix_B_real</code>, <code>srv_elu</code> fell to <code>29.9%</code> while <code>gen_elu</code> jumped to <code>43.9%</code> (and can reach 55–60% on other runs) — the Node.js <code>fetch</code> client is now <strong>busier than the server</strong>! Even though <code>gen_elu</code> stayed below our 70% hard alert, JavaScript HTTP client overhead (parsing headers, creating promises, reading response bodies) is already limiting how fast the closed loop can turn around. Treat <code>12.60×</code> as a <strong>generator-dependent lower bound</strong>, not the server’s true ceiling.</li>
  <li><strong>Why Stage 2 ran 6,224 RPS despite Stage 1’s <code>MAX_RPS_CAP = 300</code>:</strong> Let us state this plainly instead of hand-waving it. <code>MAX_RPS_CAP = 300</code> is the policy cap for <strong>open-model rate-limited tests and shared staging environments</strong> (where the runner paces arrival rate directly, e.g. k6 <code>constant-arrival-rate</code> in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-2-mo-dong">Lesson 2.2</a> and <a href="/courses/performance-load-testing/learn?lessonSlug=perf-4-1-executor">Lesson 4.1</a>). Stage 2 is an <strong>intentional loopback-only closed-burst exception</strong> (<code>127.0.0.1</code>, 240 requests total, logged as <code>loopback_closed_burst_exception: true</code> in the manifest) so fixed concurrency <code>c=12</code> can reveal peak headroom. Notice Little’s Law in action (<code>RPS ≈ c / latency</code>): in an unpaced closed loop, cutting latency by ~12× automatically multiplies RPS by ~12× — which is why on real staging servers you either cap concurrency for closed tests or bind the gate’s RPS cap straight into an open-model rate limiter!</li>
  <li><strong>In-RAM PostgreSQL scope:</strong> In Stage 3, the 12 MB table fit completely in RAM (<code>shared hit=1238</code>, zero disk reads before indexing; <code>Rows Removed by Filter: 99722</code>). The <code>61.5×</code> <code>pgbench</code> jump (<code>6.854 ms → 0.057 ms</code> in <code>EXPLAIN</code>) measures eliminating in-memory page scans and sorting — <strong>do not carry that multiplier over to production tables larger than RAM</strong>, where disk I/O and index write overhead change the picture completely.</li>
</ol>

<div class="callout warn"><p><strong>Security distinction — Why swapping <code>pbkdf2Sync</code> for <code>HMAC-SHA256</code> is safe HERE, and when it is FORBIDDEN:</strong> In LabFlow, <code>signBookingReceiptSync</code> creates a server-side receipt integrity tag (MAC — Message Authentication Code) using a high-entropy secret key, so a slow password KDF (Key Derivation Function) like PBKDF2 with 80,000 iterations was the wrong primitive and <code>HMAC-SHA256</code> is both faster and cryptographically appropriate. <strong>Never</strong> do this swap for <em>user password hashing</em>: passwords require slow, salted KDFs (<code>scrypt</code>, <code>pbkdf2</code>, or Argon2) — keep the strong algorithm and call its <strong>asynchronous</strong> version (<code>crypto.pbkdf2</code> / <code>crypto.scrypt</code>) or offload to worker threads (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-6-6-sua-thuong-gap">Lesson 6.6</a>; security foundations in <a href="/courses/authentication">Authentication</a>).</p></div>

<h4>Independent cross-check with ApacheBench (<code>03-ab-baseline-check.mjs</code>)</h4>
<p>Whenever a custom Node.js load script reports a dramatic improvement — especially when <code>gen_elu</code> rises above <code>srv_elu</code> — cross-check it with an independent binary tool written in C (like ApacheBench <code>ab</code>) so you know your own measurement code is neither buggy nor hiding the server’s headroom behind Node client overhead. Remember from <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-8-bat-dau-tai-day">Lesson 0.8</a> that <code>ab</code> uses a <strong>closed model</strong> (prone to coordinated omission — covered deeply in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-5-coordinated-omission">Lesson 1.5</a>) and rounds percentiles to whole milliseconds:</p>

<pre><code class="language-bash">node chay/perf-0-4-lab/03-ab-baseline-check.mjs</code></pre>

<div class="out">=== Lab 0.4 Cross-check with ApacheBench (ab) — closed model, 127.0.0.1:19745 ===
Env: darwin arm64 | Node v26.8.1 | Tool: ab
[1] ab -n 120  -c 10 (baseline)   : rps=101.7 | mean=98.36ms | p50=98ms | p95=101ms | p99=102ms | failed=0 | non2xx=0
[2] ab -n 2000 -c 10 (fix_B_real) : rps=14223.6 | mean=0.70ms | p50=1ms | p95=1ms | p99=2ms | failed=0 | non2xx=0
Cross-check gain: 139.9x RPS (note: ab rounds percentiles to integer ms and uses closed model)</div>

<p>Why is the gain <strong>139.9×</strong> here versus <strong>12.60×</strong> in Stage 2? Two reasons work together: (1) <code>03-ab-baseline-check.mjs</code> hits <code>/api/bookings/search</code> on <strong>100%</strong> of requests (instead of a 20% search / 80% rooms mix), and (2) <code>ab</code> is written in C with minimal client overhead, confirming that Stage 2’s <code>6,224 RPS</code> (<code>12.60×</code>) was indeed a generator-bounded lower bound while the server itself easily handles over <code>14,000 RPS</code> on the fixed route.</p>

<h3>🚀 Stretch challenges</h3>
<ul>
  <li><strong>Stretch 1 — Catch the culprit with CPU profiling on the server child:</strong> Because the HTTP server runs inside a spawned child process (<code>--server</code>), running <code>node --cpu-prof chay/perf-0-4-lab/01-labflow-starter.mjs</code> only profiles the <em>load generator</em> parent — not the server! To profile the server child, either pass <code>'--cpu-prof'</code> in the child’s spawn arguments (<code>spawn(process.execPath, ['--cpu-prof', '--cpu-prof-dir=./tmp', scriptPath, '--server'])</code> — or via <code>execArgv</code> if using <code>fork()</code>) or start the server directly in Terminal 1 with <code>node --cpu-prof chay/perf-0-4-lab/01-labflow-starter.mjs --server</code>. Crucially, V8 only writes the <code>.cpuprofile</code> file on a <strong>clean exit</strong> (if a runner kills the child with <code>SIGKILL</code>, no profile is written!): keep the <code>SIGINT</code>/<code>SIGTERM</code> handler calling <code>server.close(() =&gt; process.exit(0))</code> already wired in <code>01-labflow-starter.mjs</code>. To inspect the generated <code>CPU.*.cpuprofile</code> file, open <strong>Chrome DevTools</strong> (<code>F12</code> / <code>Cmd+Option+I</code>) → <strong>Performance</strong> tab → click <strong>Load profile…</strong> (up-arrow icon) → switch to <strong>Bottom-Up</strong> or <strong>Flame Chart</strong> to see <code>pbkdf2Sync</code> dominating CPU time (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-9-bat-dau-hoc-xong">Lesson 0.9</a>, deep dive in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-6-2-cpu-prof">Lesson 6.2</a>).</li>
  <li><strong>Stretch 2 — Add a latency-based kill switch:</strong> Stage 1 Case E already proves the 5xx &gt; 5% kill switch. Extend <code>measureRound()</code> with a <em>second</em> circuit breaker that aborts early if rolling <code>p95</code> exceeds <code>100 ms</code> after 60 requests (mirroring k6 <code>thresholds</code> with <code>abortOnFail: true</code>), and verify it trips automatically when you add an artificial 120 ms delay route.</li>
  <li><strong>Stretch 3 — Switch to Docker Compose + k6:</strong> Wire your API into <code>docker-compose.lab.yml</code> you wrote in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-3-cai-lab">Lesson 0.3</a> with explicit <code>cpus</code> and <code>mem_limit</code>, and run a 15-second k6 smoke script with <code>constant-arrival-rate</code> bound to your <code>300 RPS</code> cap, pushing metrics to Prometheus and Grafana.</li>
</ul>

<h3>🛠 Project Milestone 0: Lock your topic, build the lab, and record Baseline</h3>
<p>This milestone officially launches your <strong>course-long performance engineering project</strong> (first introduced in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-8-bat-dau-tai-day">Lesson 0.8</a>). At the end of every chapter from Chapter 0 through Chapter 13, you will add one milestone to the same repository; in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-14-1-moc">Chapter 14</a>, everything comes together as a portfolio-ready performance report and CI guard.</p>

<h4>What Milestone 0 means for each topic</h4>
<table>
  <thead>
    <tr><th>Chosen topic</th><th>Target 5 endpoints &amp; Milestone 0 focus</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>LabFlow (Default)</strong></td><td>List rooms, search slots, create booking, login, usage report · 100k rows in <code>lab_bookings</code> · baseline p95/p99 before peak 07:00 opening.</td></tr>
    <tr><td><strong>Mini E-commerce Flash Sale</strong></td><td>Catalog list, product search, product detail, add to cart, checkout · 100k products/orders · sandbox payment gateway stub (zero live payment calls).</td></tr>
    <tr><td><strong>Event Ticketing / Clinic Booking</strong></td><td>Event/doctor list, slot search, seat/slot detail, reserve slot, login · 100k bookings · strict Safety Gate &amp; zero real SMS/email notifications.</td></tr>
    <tr><td><strong>Online Quiz Platform (Submit rush)</strong></td><td>Exam list, fetch questions, save draft answer, submit exam, score board · 100k submissions · baseline p95 under mixed read + submit traffic.</td></tr>
    <tr><td><strong>Community Blog &amp; API (like cuongthai.com)</strong></td><td>Post feed, full-text search, post detail, login, AI Q&amp;A endpoint · 100k posts/comments · mandatory local stub for AI gateway &amp; R2 storage.</td></tr>
    <tr><td><strong>Self-chosen (team project / Personal API)</strong></td><td>Pick 4–5 real HTTP endpoints + your local PostgreSQL schema · seed at least 100k synthetic rows (no real user PII) · follow the exact same deliverables.</td></tr>
  </tbody>
</table>

<h4>Repository layout for your course-long project</h4>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle"><code>docs/perf-plan-m0.md</code> — 1-page Test Plan &amp; SLO</div><div class="lz-nsub">Records chosen topic, 5 target endpoints, traffic mix guess (later calibrated from logs in Ch 2), pre-declared SLOs, allow-list rules, and sandbox list for third-party APIs.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle"><code>cong-cu/</code> — Local lab helpers</div><div class="lz-nsub">Contains <code>pg-tam.mjs</code> and <code>redis-tam.mjs</code> (or <code>docker-compose.lab.yml</code> you wrote in Lesson 0.3) with pinned image/engine versions and ports strictly bound to <code>127.0.0.1</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle"><code>scripts/baseline-m0.mjs</code> — Safe baseline runner</div><div class="lz-nsub">Implements fail-closed Safety Gate, verified kill switch, warm-up discard, separate server process, and JSON Run Manifest export.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle"><code>perf-log.md</code> &amp; <code>manifests/m0-baseline.json</code></div><div class="lz-nsub">Every run appends one row to <code>perf-log.md</code> (commit SHA, change made, RPS, p50/p95/p99, ELU, verdict) and saves the raw JSON Run Manifest for future comparison.</div></div></div>
</div>

<div class="note-ct"><p><strong>Real-world lessons (safety, deploy, AND performance) to bake into Milestone 0 right now:</strong> (1) <strong>Safety &amp; sandboxes (a common mistake):</strong> a local test run pointed at real Cloudflare R2 keys and live email left garbage files in the production bucket and sent dozens of bounced emails to fake addresses — so your Milestone 0 plan <em>must</em> list every external service and prove it is sandboxed locally; (2) <strong>Reproducibility (<code>cuongthai.com</code>):</strong> a deploy script pushed moving <code>HEAD</code> instead of a pinned commit SHA — so always record <code>git rev-parse --short HEAD</code> inside every Run Manifest, and check nothing else is running concurrently (on <code>cuongthai.com</code>, an overlapping load test once triggered <code>Upstream stream ended without a terminal response event</code> that nearly blamed the AI model by mistake); (3) <strong>Pre-launch load &amp; CPU-blocking outages:</strong> recall <strong>HealthCare.gov (01/10/2013)</strong> from <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-8-bat-dau-tai-day">Lesson 0.8</a> — launching without end-to-end integration load tests collapsed enrollment on day one — and <strong>Cloudflare (02/07/2019)</strong>, where a single faulty WAF regex drove CPU to 100% and stalled traffic across servers (a textbook real-world case of synchronous CPU work blocking everything else; covered further in Incident Response). On <code>cuongthai.com</code> itself, Cloudflare hard-cuts requests exceeding ~100–125 seconds with HTTP 524. <strong>Prevention:</strong> test end-to-end before launch on realistic data, keep heavy CPU or long work off synchronous request paths, profile hot routes before release, and never expose local lab ports (5432, 6379, Grafana) on <code>0.0.0.0</code>.</p></div>

<div class="callout ok"><p><strong>🎯 Milestone 0 — Done when:</strong></p><ul><li><code>docs/perf-plan-m0.md</code> is committed with your chosen topic, 5 endpoints, pre-declared SLOs, and third-party sandbox checklist.</li><li>Your Safety Gate test proves it blocks an external host and a <code>production</code> environment header, and triggers the 5xx kill switch (<code>killTriggered=true</code>) in a simulated failure test.</li><li>Your database holds at least 100,000 synthetic rows (zero real PII) and <code>pg_stat_statements</code> + <code>EXPLAIN (ANALYZE, BUFFERS)</code> are verified active.</li><li><code>manifests/m0-baseline.json</code> and the first entry of <code>perf-log.md</code> record your real baseline numbers (RPS, p50, p95, p99, error rate, <code>srv_elu</code>, <code>gen_elu</code>, commit SHA) and are tagged <code>milestone-0</code> in Git.</li></ul></div>

<div class="callout ok"><p><strong>💼 Presenting Milestone 0 to a Tech Lead or interviewer:</strong> Do not just say “I made the API 12× faster and the database 61× faster.” Frame it in four crisp lines: (1) <em>Guardrails first</em> — fail-closed Safety Gate, verified kill switch, and local sandboxes; (2) <em>Evidence before code</em> — controlled <code>c=12</code> rooms-only vs mixed baseline, separated server ELU (99.4%) from generator ELU (9.0%), and disproved a tempting guess (1.02×); (3) <em>Honest scope</em> — noted that Stage 2’s <code>12.60×</code> is a generator-bounded lower bound (<code>gen_elu 43.9%</code> &gt; <code>srv_elu 29.9%</code>, confirmed by C-based <code>ab</code>), closed-model caveats, small-sample p99 noise, and 12 MB in-RAM PostgreSQL scan scope; (4) <em>Reproducibility</em> — pinned commit SHA and JSON Run Manifest committed under tag <code>milestone-0</code>.</p></div>

<p><strong>Submit Milestone 0:</strong> Push your project repository, create tag <code>milestone-0</code>, paste your repository link + tag and a screenshot/excerpt of <code>manifests/m0-baseline.json</code> into your project notes, tick every item in “Done when”, and move on to the Chapter 0 quiz.</p>

<h3>How teams do this at work</h3>
<p>In real engineering teams (from enterprise outsourcing teams to product startups), running a performance test follows a strict 5-step change workflow — never an ad-hoc script launched from a developer laptop against a shared server:</p>
<ol>
  <li><strong>Ticket &amp; written plan:</strong> Open a tracked ticket (like <code>PERF-004</code>) stating target endpoints, expected traffic mix, pre-declared SLO pass/fail thresholds, maximum RPS/concurrency cap, and who approved the run.</li>
  <li><strong>Dedicated staging environment:</strong> Run against an isolated staging stack seeded with realistic row counts (100k+ rows, zero real user PII) and local/sandboxed stubs for payment, SMS, email, storage, and AI APIs.</li>
  <li><strong>Advance notice to the team:</strong> Post the time window, target host, ticket ID, and kill-switch owner in the team/on-call channel before firing a single request so nobody mistakes planned load for a real outage or DDoS.</li>
  <li><strong>Guarded execution:</strong> Run behind fail-closed safety gates and an automatic kill switch while watching both server metrics (p95/p99, 5xx, CPU/ELU, DB slow queries) and load-generator saturation (<code>gen_elu</code> / CPU).</li>
  <li><strong>Before/after report &amp; PR attachment:</strong> Commit the Run Manifest JSON and append one row to <code>perf-log.md</code> (commit SHA, single change tested, before/after table, honest scope caveats like in-RAM vs disk or closed vs open model) so reviewers can reproduce the exact claim.</li>
</ol>

<h3>What interviewers will ask</h3>
<p>Almost every backend, QA, or SRE interview probes whether you truly understand what happened in this lab rather than memorizing tool commands:</p>
<ol>
  <li><strong>“Why did a lightweight route like <code>/api/rooms</code> get almost 10× slower at p99 when 20% of traffic hit another endpoint?”</strong><br/>
    <em>Short answer:</em> Because both routes share the same single Node.js event loop. Synchronous CPU work (<code>pbkdf2Sync</code>) on <code>/api/bookings/search</code> blocks the loop, forcing <code>/api/rooms</code> callbacks to queue (proven by comparing <code>/api/rooms</code> alone at <code>c=12</code> — <code>3.95 ms</code> — against mixed traffic at the same <code>c=12</code> — <code>38.22 ms</code>, plus <code>srv_elu &gt; 84%</code> and <code>ELD p99 = 19.96 ms</code>). In multi-threaded backends, a shared DB connection pool causes the same collateral damage via pool starvation.</li>
  <li><strong>“How do you know whether your load generator is the bottleneck instead of the server?”</strong><br/>
    <em>Short answer:</em> Run the server and generator in separate processes and measure saturation on <em>both</em>. In Stage 2’s <code>fix_B_real</code>, <code>srv_elu</code> dropped to <code>29.9%</code> while <code>gen_elu</code> rose to <code>43.9%</code> (busier than the server!) — a clear sign that Node’s <code>fetch</code> client overhead was capping measured RPS. Confirm by cross-checking with a lower-overhead C/Go tool (like <code>ab</code> or k6) or adding generator capacity: if server CPU/ELU still has headroom while RPS plateaus, the generator is the bottleneck.</li>
  <li><strong>“Why measure before fixing, and why isolate one change at a time?”</strong><br/>
    <em>Short answer:</em> Intuition often picks the wrong culprit — here <code>fix_A_guess</code> (precomputing room badges) looked neat in code review but gave only <code>1.02×</code> (pure noise). Measuring a baseline first and changing one variable per run proves which fix actually moved p95/RPS and catches hidden regressions immediately.</li>
  <li><strong>“What goes wrong when someone benchmarks PostgreSQL on a 500-row dev table?”</strong><br/>
    <em>Short answer:</em> A 500-row table occupies only a few 8 KB pages in memory, so PostgreSQL’s planner chooses a <code>Seq Scan</code> that still finishes in under a millisecond — completely hiding missing indexes and bad sort orders. Seeding 100,000+ rows exposes the <code>Seq Scan + Sort</code> cost (<code>6.854 ms → 0.057 ms</code> after indexing), while still reminding you to state honestly whether the test dataset fits in RAM or exercises real disk I/O.</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Run the starter baseline script on your machine: <code>node chay/perf-0-4-lab/01-labflow-starter.mjs</code>. Compare <code>/api/rooms</code> p99 between control run <code>[2]</code> (rooms-only at <code>c=12</code>) and <code>[3]</code> (mixed at <code>c=12</code>), plus <code>labflow_server_elu_ratio</code> and <code>labflow_eventloop_delay_p99_ms</code>.</li>
<li>Run the ApacheBench cross-check: <code>node chay/perf-0-4-lab/03-ab-baseline-check.mjs</code>. Record the RPS ratio between <code>baseline</code> and <code>fix_B_real</code> on your hardware.</li>
<li>Ensure <code>cong-cu/pg-tam.mjs</code> and <code>cong-cu/redis-tam.mjs</code> are in place (from <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-3-cai-lab">Lesson 0.3</a>), then run <code>node chay/perf-0-4-lab/02-labflow-solution-e2e.mjs</code> and inspect all four stages (Safety Gate Cases A–E including kill switch, Golden Rule, PostgreSQL 100k SQL/EXPLAIN + Redis, and Run Manifest JSON).</li>
<li>In <code>02-labflow-solution-e2e.mjs</code>, temporarily change <code>SLO.mixed_p95_ms</code> from <code>25</code> to <code>2</code>, re-run, and confirm <code>fix_B_real</code> flips from <code>PASS</code> to <code>FAIL</code> (then restore <code>25</code>).</li>
<li>Initialize your own course project folder with <code>docs/perf-plan-m0.md</code> and <code>perf-log.md</code>, and tag your first commit <code>milestone-0</code>.</li>
</ol>
<pre><code class="language-bash">node chay/perf-0-4-lab/01-labflow-starter.mjs
node chay/perf-0-4-lab/03-ab-baseline-check.mjs
node chay/perf-0-4-lab/02-labflow-solution-e2e.mjs</code></pre>
<p><strong>Done when:</strong> All three scripts exit with code <code>0</code> and zero unhandled errors on your machine, <code>02-labflow-solution-e2e.mjs</code> outputs <code>BLOCKED_HOST</code>/<code>BLOCKED_ENV</code>/<code>EXCEEDS_CAP</code>/<code>PASSED</code>/<code>ABORTED (killTriggered=true)</code> in Stage 1, shows <code>fix_A_guess</code> near <code>1.0×</code> vs <code>fix_B_real</code> multi-fold higher with both <code>srv_elu</code> and <code>gen_elu</code> logged in Stage 2, prints real <code>Seq Scan → Index Scan</code> EXPLAIN plans on <code>100000 rows</code> in Stage 3, emits <code>overall_verdict: "PASS"</code> in Stage 4, and your <code>milestone-0</code> plan file is created.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Safety Gate (fail-closed)</span><span class="v">A pre-flight guard in the load runner that aborts by default unless allow-list host, ticket ID, open/shared RPS cap, and staging environment header all match.</span></div>
  <div class="kv"><span class="k">Kill switch</span><span class="v">An automated circuit breaker that stops load generation immediately when error rates (e.g. 5xx &gt; 5% after 60 requests) or latency cross a pre-set danger threshold.</span></div>
  <div class="kv"><span class="k">Event Loop Utilization (ELU)</span><span class="v">The fraction of time Node.js’s event loop spends actively running code rather than waiting for I/O; high server ELU signals CPU saturation, while high generator ELU warns that the load tool itself is limiting measured RPS.</span></div>
  <div class="kv"><span class="k">Event Loop Delay (ELD)</span><span class="v">How late a scheduled timer callback fires compared to its expected time (measured via <code>monitorEventLoopDelay</code>); a high p99 directly exposes synchronous event-loop blocking.</span></div>
  <div class="kv"><span class="k">Golden Rule (1 change, 1 measurement)</span><span class="v">Isolating a single modification per experiment with warm-up and interleaved rounds so gains and regressions can be attributed with certainty.</span></div>
  <div class="kv"><span class="k">Run Manifest</span><span class="v">A machine-readable JSON record of safety-gate verification, versions, dataset size, workload model, SLO target, and metrics that makes any performance test reproducible.</span></div>
  <div class="kv"><span class="k">Milestone 0 (Baseline)</span><span class="v">The verified starting measurement and test plan for your course project before any optimization begins.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>A single blocking function (<code>pbkdf2Sync</code>) on a 20% endpoint saturated the Node.js event loop (<code>srv_elu 99.4%</code>) and slowed the lightweight <code>/api/rooms</code> route by <strong>9.7× at p99 at the exact same concurrency <code>c=12</code></strong> (<code>3.95 ms</code> rooms-only → <code>38.22 ms</code> mixed in the starter, returning to <code>3.62 ms</code> after the fix in Stage 2).</li>
  <li>Testing changes one at a time with warm-up and 3 interleaved rounds proved that guessing (<code>fix_A_guess</code>, <code>1.02×</code> RPS) wasted effort while fixing the measured bottleneck (<code>fix_B_real</code>) delivered at least <code>12.60×</code> RPS (a generator-dependent lower bound as <code>gen_elu</code> rose to <code>43.9%</code> vs <code>srv_elu 29.9%</code>; C-based <code>ab</code> measured <code>139.9×</code> on 100% search) and dropped p95 from <code>39.65 ms</code> to <code>3.08 ms</code>.</li>
  <li>Fail-closed Safety Gates (allow-list, ticket, open/shared RPS cap with explicit loopback closed-burst labeling, <code>x-env</code> handshake, verified 5xx kill switch, and local sandboxes) turn load testing into a safe engineering workflow.</li>
  <li>Seeding 100,000 rows in PostgreSQL exposed a real <code>Seq Scan + Sort</code> bottleneck (<code>6.854 ms → 0.057 ms</code> after composite index <code>(room_code, status, slot_start)</code>, boosting <code>pgbench</code> by <code>61.5×</code>) — <strong>remember that this 12 MB table fits completely in RAM, so this multiplier measures CPU/scan savings and cannot be extrapolated to production datasets larger than RAM</strong>.</li>
  <li>Always cross-check major gains with an independent tool (<code>ab</code>), monitor both <code>srv_elu</code> and <code>gen_elu</code>, follow the company workflow (ticket → staging → notice → guarded run → report), and save a JSON Run Manifest + commit SHA for Milestone 0.</li>
</ul>

<a class="link-card" href="https://grafana.com/docs/k6/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Grafana k6 Official Documentation</span><span class="lc-sub">Reference for moving your Milestone 0 harness to k6 scripts, thresholds with abortOnFail, and Prometheus Remote Write.</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/pgbench.html" target="_blank" rel="noopener">
  <span class="lc-ico">🐘</span>
  <span class="lc-body"><span class="lc-title">PostgreSQL Documentation — pgbench</span><span class="lc-sub">Official flags and custom SQL script options used in Stage 3 of this lab.</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/pgstatstatements.html" target="_blank" rel="noopener">
  <span class="lc-ico">🔍</span>
  <span class="lc-body"><span class="lc-title">PostgreSQL Documentation — pg_stat_statements</span><span class="lc-sub">How to track total execution time across queries and reset counters cleanly between runs.</span></span>
</a>
<a class="link-card" href="https://httpd.apache.org/docs/2.4/programs/ab.html" target="_blank" rel="noopener">
  <span class="lc-ico">🛠️</span>
  <span class="lc-body"><span class="lc-title">Apache HTTP Server — ab (ApacheBench)</span><span class="lc-sub">Reference for the independent cross-check tool used in 03-ab-baseline-check.mjs.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/monitoring-distributed-systems/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book — Monitoring Distributed Systems</span><span class="lc-sub">The Four Golden Signals framework behind the metrics and SLO verdicts in your Run Manifest.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/en/learn/getting-started/profiling" target="_blank" rel="noopener">
  <span class="lc-ico">🟢</span>
  <span class="lc-body"><span class="lc-title">Node.js Learn — Profiling Node.js Applications</span><span class="lc-sub">Official guide for Stretch Challenge 1 using --cpu-prof to confirm blocking functions.</span></span>
</a>
<div class="note-ct"><p><strong>Next up:</strong> Test your Chapter 0 instincts in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-5-quiz">0.5 — Chapter 0 Quiz (8 questions)</a>, then dive into <a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-1-do-tre">Chapter 1 — Measuring correctly</a>.</p></div>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 0 · Lab 0.4 &amp; Mốc dự án 0 · Phòng lab hiệu năng &amp; Mốc ban đầu</span>
<h2>Dựng phòng lab an toàn, tìm đúng nút thắt và chốt Mốc ban đầu cho dự án</h2>
<p class="lead">Bài lab này nối trọn toàn bộ kiến thức Chương 0 thành một quy trình thực chiến duy nhất: lắp rào an toàn tự đóng kèm nút dừng khẩn cấp đã kiểm chứng vào máy phát tải, đo đúng một API đang chậm ở cùng mức đồng thời, áp Luật vàng (một thay đổi, một phép đo, một con số), kiểm chứng PostgreSQL trên 100.000 dòng kèm kế hoạch truy vấn thật và chốt Mốc dự án 0 cho đề tài xuyên suốt khoá của bạn.</p>

<div class="callout ok"><p><strong>🧭 Tổng hợp trọn Chương 0:</strong> Bài lab này ghép đủ năm bài học Chương 0 — <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-8-bat-dau-tai-day">0.8 Bắt đầu tại đây (1/2)</a> (thông lượng, độ trễ, p99, nút thắt), <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-9-bat-dau-hoc-xong">0.9 Bắt đầu tại đây (2/2)</a> (Luật vàng &amp; nhật ký đo), <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-1-neu-da-hoc">0.1 Nếu đã học khoá cũ</a> (chỉ số, PostgreSQL, Redis dưới tải), <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-2-an-toan">0.2 Load test an toàn</a> (allow-list, mã phiếu, nút dừng, hộp cát), và <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-3-cai-lab">0.3 Dựng lab</a> (tách tiến trình, dữ liệu lớn, Biên bản lần đo).</p></div>
<div class="callout ok"><p>↪ Đã học ở các khoá nền (ôn nhanh nếu cần): <a href="/courses/deploy-vps/learn?lessonSlug=deploy-7-3-tu-choi">Deploy VPS 7.3</a> (script tự từ chối chạy), <a href="/courses/nodejs/learn?lessonSlug=nodejs-2-4-chan-event-loop">Node.js 2.4</a> (chặn vòng lặp sự kiện), <a href="/courses/observability-monitoring/learn?lessonSlug=obs-4-2-trung-binh-noi-doi">Observability 4.2</a> (trung bình nói dối), và <a href="/courses/postgresql/learn?lessonSlug=postgresql-10-1-doc-explain">PostgreSQL 10.1</a> (đọc kế hoạch EXPLAIN). Ở bài lab này ta ghép cả bốn dưới tải đồng thời thật.</p></div>

<h3>1. Bối cảnh và đề bài như việc thật</h3>
<p>Hãy đặt mình vào đúng hai tình huống rất thật: bạn đang chuẩn bị buổi bảo vệ đồ án nhóm<strong></strong>, hoặc nhận ticket hiệu năng đầu tiên khi đi thực tập ở công ty. API đặt phòng lab <strong>LabFlow</strong> vừa vượt qua toàn bộ kiểm thử chức năng (QA): bấm từng request lẻ trên Postman đều trả HTTP 200 ngon lành. Thứ Hai tuần sau lúc 07:00, hàng trăm sinh viên sẽ ùa vào đăng ký phòng lab cùng lúc. Tech Lead giao cho bạn phiếu việc <strong>PERF-004</strong>: <em>"Trước ngày mở đăng ký, hãy dựng bộ công cụ đo tải an toàn trên máy cục bộ, lập Biên bản Mốc ban đầu (Baseline Run Manifest), chứng minh đâu là nút thắt thật bằng số đo trước–sau, và kiểm tra xem bảng PostgreSQL 100.000 dòng có trụ được dưới tải hay không."</em></p>
<p>Hãy hình dung bài lab này như <strong>buổi tổng duyệt trước ngày khai trương quán phở kết hợp khám sức khoẻ tổng quát</strong>. Bạn không đợi 100 khách đói đứng chật cửa mới phát hiện bếp nào nghẽn — và cũng không tự ý mua thêm bàn ghế khi nồi nước dùng mới là chỗ chậm. Bạn rào khu vực thử an toàn (không ảnh hưởng khách thật), đun ấm bếp trước, đo đủ chỉ số sinh tồn trước khi sửa, sửa <em>từng thứ một</em>, rồi ký tên vào biên bản trước–sau.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Chặng 1 · An toàn</span><span class="lz-t">Cổng chặn tự đóng &amp; Nút dừng khẩn cấp (Bài 0.2)</span><span class="lz-d">Chỉ cho phép danh sách trắng (allow-list) <code>127.0.0.1</code>, bắt buộc mã phiếu <code>PERF-004</code>, bắt tay <code>x-env: staging</code> ở <code>/healthz</code>, trần RPS cho tải mở/đích dùng chung, chứng minh nút dừng 5xx tự ngắt và 0 lời gọi bên thứ ba thật.</span></div>
  <div class="lz-step"><span class="lz-k">Chặng 2 · Mốc gốc</span><span class="lz-t">Tách tiến trình &amp; đối chứng cùng concurrency (Bài 0.8 &amp; 0.3)</span><span class="lz-d">Chạy server khởi đầu ở tiến trình con riêng, so sánh <code>/api/rooms</code> chạy riêng ở <code>c=12</code> với tải pha trộn cùng <code>c=12</code> (80% rooms + 20% search), đối chiếu p95/p99 phía client với <code>/metrics</code> phía server.</span></div>
  <div class="lz-step"><span class="lz-k">Chặng 3 · Luật vàng</span><span class="lz-t">Một thay đổi, một phép đo (Bài 0.9)</span><span class="lz-d">Chạy ấm (warm-up JIT + kết nối) trước rồi đo xen kẽ 3 vòng <code>baseline</code> vs <code>fix_A_guess</code> (đoán mò) vs <code>fix_B_real</code> (sửa đúng nút thắt) lấy trung vị, đồng thời kiểm cả <code>srv_elu</code> lẫn <code>gen_elu</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Chặng 4 · Dữ liệu</span><span class="lz-t">PostgreSQL 100.000 dòng + Redis (Bài 0.1 &amp; 0.3)</span><span class="lz-d">Nạp 100.000 dòng vào <code>lab_bookings</code>, in rõ câu SQL, kế hoạch <code>EXPLAIN (ANALYZE, BUFFERS)</code>, <code>pgbench</code> và <code>pg_stat_statements</code> trước–sau một chỉ mục tổ hợp, kèm kiểm sức khoẻ Redis.</span></div>
  <div class="lz-step"><span class="lz-k">Chặng 5 · Mốc 0</span><span class="lz-t">Biên bản lần đo &amp; Mốc dự án 0 (Trọn Ch 0)</span><span class="lz-d">Xuất Biên bản lần đo (Run Manifest) dạng JSON, ghi dòng đầu tiên vào <code>perf-log.md</code> và áp đúng quy trình này lên đề tài dự án xuyên suốt của riêng bạn.</span></div>
</div>

<h3>2. Yêu cầu bắt buộc (đánh số)</h3>
<p>Hoàn thành đủ <strong>5 yêu cầu bắt buộc</strong> dưới đây trước khi mở phần lời giải tham khảo:</p>
<ol>
  <li><strong>Lắp và kiểm chứng cổng chặn tự đóng (fail-closed Safety Gate) + nút dừng khẩn cấp:</strong> Máy phát tải phải từ chối mở bất kỳ kết nối đo tải nào nếu tên máy chủ mục tiêu không nằm trong danh sách trắng (<code>127.0.0.1</code>), thiếu mã phiếu hợp lệ (<code>PERF-004</code>), tốc độ dự kiến cho kịch bản mô hình mở/đích dùng chung vượt trần (<code>300</code> RPS), hoặc <code>GET /healthz</code> không trả header <code>x-env: staging</code> (hoặc <code>local</code>). Thêm nút dừng khẩn cấp (kill switch) tự ngắt sớm nếu tỉ lệ lỗi 5xx vượt 5% sau 60 request và chứng minh nó kích hoạt ngay ở Chặng 1 bằng lỗi 5xx giả lập (<code>killTriggered=true</code>). Ghi rõ trong biên bản mọi ngoại lệ bắn loạt đóng cục bộ trên loopback (<code>c=12</code> trên <code>127.0.0.1</code>) thay vì coi trần 300 RPS của test mở đang giới hạn nó.</li>
  <li><strong>Chẩn đoán mã khởi đầu bằng con số có đối chứng, không đoán mò:</strong> Chạy tệp khởi đầu <code>chay/perf-0-4-lab/01-labflow-starter.mjs</code>. So sánh <code>/api/rooms</code> chạy riêng ở <code>c=12</code> với tải pha trộn ở <em>cùng</em> mức đồng thời <code>c=12</code> để tách ảnh hưởng của concurrency khỏi ảnh hưởng chặn vòng lặp sự kiện, và giải thích vì sao <code>labflow_handler_p95_ms</code> trên server nhỏ hơn rất nhiều so với p95 đo ở phía client.</li>
  <li><strong>Áp dụng Luật vàng (một thay đổi mỗi lần):</strong> Endpoint khởi đầu <code>/api/bookings/search</code> cố tình chứa một "mồi nhử" tối ưu vặt (<code>formatRoomBadge</code>) và một nút thắt CPU đồng bộ thật (<code>signBookingReceiptSync</code> gọi <code>crypto.pbkdf2Sync</code> 80.000 vòng). Hãy đo <code>baseline</code>, rồi đo khi <em>chỉ</em> tối ưu mồi nhử (<code>fix_A_guess</code>), rồi trả mồi nhử về nguyên gốc và đo khi <em>chỉ</em> thay hàm băm chặn event loop bằng <code>HMAC-SHA256</code> nhanh (<code>fix_B_real</code>). Phải có pha chạy ấm bỏ đi, chạy 3 vòng xen kẽ lấy trung vị và theo dõi cả <code>srv_elu</code> lẫn mức dùng vòng lặp máy phát tải (<code>gen_elu</code>).</li>
  <li><strong>Kiểm chứng tầng CSDL ở quy mô dữ liệu thật:</strong> Dùng <code>cong-cu/pg-tam.mjs</code> và <code>cong-cu/redis-tam.mjs</code> (đã dựng trọn vẹn ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-3-cai-lab">Bài 0.3</a>), nạp <strong>100.000 dòng</strong> vào bảng <code>lab_bookings</code>, bật <code>pg_stat_statements</code>, in rõ câu SQL và kế hoạch <code>EXPLAIN (ANALYZE, BUFFERS)</code> cùng <code>pgbench</code> trước và sau khi thêm đúng một chỉ mục tổ hợp <code>(room_code, status, slot_start)</code>, đồng thời kiểm chứng Redis <code>PING</code> + <code>SET/GET</code>.</li>
  <li><strong>Xuất Biên bản lần đo tái lập được và kiểm chéo bằng <code>ab</code>:</strong> Xuất Biên bản lần đo (Run Manifest) dạng JSON ghi đủ bằng chứng Safety Gate/kill switch, phiên bản môi trường, mô hình tải, số request chạy ấm, số dòng dữ liệu, SLO (Service Level Objective — mục tiêu mức dịch vụ) đặt trước (<code>mixed_p95_ms &lt;= 25</code>, <code>error_rate_max &lt;= 0.01</code>), số đo trước/sau và kết luận <code>PASS/FAIL</code>. Kiểm chéo kết quả API bằng một công cụ độc lập (ApacheBench <code>ab</code>).</li>
</ol>

<div class="callout danger"><p><strong>Nhắc lại luật an toàn &amp; pháp lý (bắt buộc):</strong> Mọi chương trình trong bài lab này chỉ bắn vào <code>127.0.0.1</code>. Tuyệt đối không chĩa <code>ab</code>, <code>k6</code> hay script tạo tải tự viết vào website người khác, cổng thông tin trường, hay ngay cả tên miền production của chính bạn khi chưa có văn bản cho phép và khung giờ đã báo trước (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-2-an-toan">Bài 0.2</a>).</p></div>

<h3>3. Mã khởi đầu (chạy thật ngay — không cần cài gói ngoài)</h3>
<p>Tệp khởi đầu <code>chay/perf-0-4-lab/01-labflow-starter.mjs</code> chỉ dùng các module có sẵn trong Node.js nên bạn chạy được ngay trên Node 22+ (macOS, Linux hoặc Windows). Chú ý server API chạy ở một tiến trình con tách riêng (<code>--server</code>) trên <code>127.0.0.1:19741</code>, và có 3 lỗi kinh điển của người mới được cài sẵn: thiếu cổng an toàn, thiếu chạy ấm/biên bản, và một hàm CPU đồng bộ chặn vòng lặp sự kiện trong <code>/api/bookings/search</code>.</p>

<pre><code class="language-javascript">// chay/perf-0-4-lab/01-labflow-starter.mjs (phần cốt lõi — tệp đầy đủ nằm trong chay/perf-0-4-lab/)
import http from 'node:http';
import crypto from 'node:crypto';
import { performance, monitorEventLoopDelay } from 'node:perf_hooks';

const PORT = 19741;
const HOST = '127.0.0.1';

function formatRoomBadge(room) {
  return &#96;[&#36;{room.building.toUpperCase()}] &#36;{room.code} (&#36;{room.seats} seats) - &#36;{room.status}&#96;;
}

function signBookingReceiptSync(queryText) {
  // Nút thắt CPU đồng bộ: chặn toàn bộ event loop (vòng lặp sự kiện) của Node.js!
  return crypto.pbkdf2Sync(queryText, 'labflow-salt-m0', 80000, 32, 'sha256')
    .toString('hex').slice(0, 16);
}

// Bên trong server HTTP (tiến trình con --server):
// - GET /healthz              -&gt; 200 + header x-env: staging
// - GET /metrics              -&gt; Chỉ số chuẩn Prometheus (requests, 5xx, handler_p95, server_elu, eld_p99)
// - GET /api/rooms            -&gt; Danh sách 24 phòng dạng JSON rất nhẹ
// - GET /api/bookings/search  -&gt; Gọi formatRoomBadge() + signBookingReceiptSync()
// - Handler SIGTERM / SIGINT  -&gt; server.close(() =&gt; process.exit(0)) để ghi sạch tệp --cpu-prof</code></pre>

<p>Chạy tệp khởi đầu ngay trên máy bạn để lấy mốc ban đầu chưa sửa (gồm cả lượt đối chứng <code>/api/rooms</code> chạy riêng ở cùng mức đồng thời <code>c=12</code>):</p>
<pre><code class="language-bash">node chay/perf-0-4-lab/01-labflow-starter.mjs</code></pre>

<p>Output chạy thật đo trên máy soạn (macOS arm64, Node v26.8.1, một lần chạy — số mili-giây trên máy bạn sẽ khác):</p>
<div class="out">=== Lab 0.4 Starter — Baseline chua sua (127.0.0.1:19741, closed model, 1 run) ===
Env: darwin arm64 | Node v26.8.1
[1] Solo /api/rooms (c=1, n=40): avg=1.91ms | p50=1.54ms | p95=2.15ms | p99=2.16ms | rps=522.8
[2] Rooms-only /api/rooms (c=12, n=240): avg=1.81ms | p50=1.56ms | p95=3.38ms | p99=3.95ms | rps=6349.7
[3] Mixed peak (80% rooms + 20% search, c=12, n=240):
    ALL    : rps=518.4 | avg=22.76ms | p50=19.70ms | p95=37.86ms | p99=38.22ms | err=0
    rooms  : n=192 | p50=19.63ms | p95=37.62ms | p99=38.22ms
    search : n=48 | p50=28.03ms | p95=38.00ms | p99=38.18ms
--- /metrics snapshot ---
    labflow_http_requests_total 520
    labflow_http_errors_5xx_total 0
    labflow_handler_p95_ms 9.35
    labflow_server_elu_ratio 0.840
    labflow_eventloop_delay_p99_ms 19.96
Starter check: safety_gate=MISSING | warmup=MISSING | manifest=MISSING | slo_verdict=UNKNOWN</div>

<div class="callout ok"><p><strong>Giải nghĩa nhanh 2 chỉ số lạ vừa xuất hiện:</strong> <strong><code>labflow_server_elu_ratio</code> (ELU — Event Loop Utilization, phía sau viết gọn là <code>srv_elu</code>)</strong> là tỉ lệ thời gian vòng lặp sự kiện duy nhất của Node.js bận chạy mã thay vì rảnh chờ I/O (<code>0.840</code> = bận 84,0%). <strong><code>labflow_eventloop_delay_p99_ms</code> (ELD p99 — Event Loop Delay, độ trễ vòng lặp sự kiện)</strong> đo xem một timer đã hẹn bị chạy <em>muộn</em> hơn lịch hẹn bao nhiêu mili-giây: vòng lặp khoẻ chỉ trễ &lt; 1 ms, nên <code>19,96 ms</code> chứng tỏ mã đồng bộ đang khoá cứng event loop và bắt các request khác xếp hàng chờ (ôn kỹ ở <a href="/courses/nodejs/learn?lessonSlug=nodejs-2-4-chan-event-loop">Node.js 2.4 — Chặn vòng lặp sự kiện</a>).</p></div>

<p><strong>Hãy đọc kỹ ba manh mối giấu trong bảng số liệu trên:</strong></p>
<ul>
  <li><strong>Route nhẹ bị vạ lây nặng nề (so công bằng ở cùng <code>c=12</code>):</strong> Nếu so thẳng Solo <code>c=1</code> (<code>2,16 ms</code>) với Mixed <code>c=12</code> (<code>38,22 ms</code>), bạn đã đổi cùng lúc hai biến (vừa tăng concurrency vừa thêm 20% search) nên chưa tách được nguyên nhân. Lượt đối chứng <code>[2]</code> tách sạch hai yếu tố đó: khi chỉ chạy <code>/api/rooms</code> ở đúng <code>c=12</code>, <code>n=240</code>, p99 chỉ ở mức <code>3,95 ms</code> (<code>p95 = 3,38 ms</code>, <code>6.349,7 RPS</code>). Chỉ cần pha thêm 20% <code>/api/bookings/search</code> ở <em>đúng cùng</em> <code>c=12</code>, <code>/api/rooms</code> nhảy vọt lên <code>p99 = 38,22 ms</code> — <strong>chậm đi 9,7 lần ở p99 (11,1 lần ở p95) trong cùng mức đồng thời</strong> dù không sửa một dòng code nào của <code>/api/rooms</code>! (Chặng 2 xác nhận lại lần nữa: ngay khi bỏ <code>pbkdf2Sync</code> ở <code>fix_B_real</code>, <code>rooms_p99</code> ở <code>c=12</code> tụt thẳng về <code>3,62 ms</code>.)</li>
  <li><strong>Khoảng vênh giữa thời gian handler trên server và độ trễ client:</strong> <code>labflow_handler_p95_ms</code> chỉ báo <code>9,35 ms</code>, nhưng khách ở ngoài lại phải đợi <code>37,86 ms</code> ở p95. Gần 28 ms biến đi đâu? <strong>Nằm trong hàng đợi chờ vòng lặp sự kiện được giải phóng</strong> — bằng chứng rõ ràng là <code>labflow_server_elu_ratio = 0.840</code> (bận 84,0% tính trên cả 520 request, kể cả hai lượt nhẹ phía trước!) và <code>labflow_eventloop_delay_p99_ms = 19,96 ms</code>.</li>
  <li><strong>Thiếu hàng rào kỷ luật:</strong> Dòng cuối chỉ rõ bốn lỗ hổng bạn phải bịt trong bài lab này: <code>safety_gate=MISSING</code>, <code>warmup=MISSING</code>, <code>manifest=MISSING</code> và <code>slo_verdict=UNKNOWN</code>.</li>
</ul>
<p><em>Lưu ý về cỡ mẫu và phân vị p99:</em> Để mỗi bài chạy lab gọn dưới 15 giây, bản khởi đầu bắn <code>n = 240</code> request pha trộn (192 cho <code>/api/rooms</code>, 48 cho <code>/api/bookings/search</code>). Hãy nhớ một tính chất thống kê quan trọng: <strong>p99 của một tập con không hề bị chặn bởi p99 của cả tập gộp chung</strong>. Khi tập con 80% (<code>rooms</code>) có vài mẫu đuôi cao hơn trong khi tập con 20% (<code>search</code>) có đuôi thấp hơn kéo phân vị chung xuống, p99 của <code>rooms</code> hoàn toàn có thể cao hơn p99 của <code>ALL</code> (bạn thấy đúng hiện tượng này ở Chặng 2 nhánh <code>fix_A_guess</code>: <code>rooms_p99 = 41,75 ms</code> &gt; p99 chung <code>41,74 ms</code>, và ở nhiều lượt chạy khác độ chênh có thể tới vài mili-giây). Hơn nữa, với <code>n = 192</code> thì p99 chỉ được quyết định bởi <strong>~2 mẫu chậm nhất</strong> (với <code>n = 48</code> thì gần như chỉ 1 mẫu chậm nhất), nên con số rất nhiễu. Hãy coi p99 ở đây là tín hiệu nhanh nhận diện độ trễ đuôi; ở staging thật bạn cần thu hàng nghìn mẫu mỗi endpoint để p99 ổn định (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-1-do-tre">Bài 1.1</a>).</p>

<h3>4. Gợi ý theo 3 bậc (tự làm trước, kẹt mới đọc từng bậc)</h3>
<p>Hãy tự suy nghĩ và sửa code trước. Kẹt ở đâu thì đọc Gợi ý bậc 1, thật sự bí mới xem tiếp bậc 2 rồi bậc 3.</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Bậc 1 · Hướng nghĩ</span><span class="lz-v">Đừng bao giờ tin tên endpoint hay độ trễ trung bình. Nhìn vào <code>labflow_server_elu_ratio = 0.840</code> và <code>labflow_eventloop_delay_p99_ms = 19,96 ms</code> dù chỉ 20% tải pha trộn đi vào <code>/api/bookings/search</code>. Tự hỏi: trong Node.js, loại hàm nào khoá cứng luồng vòng lặp sự kiện duy nhất khiến ngay cả <code>/api/rooms</code> cũng không ghi nổi mẩu JSON nhỏ ra mạng? Với cổng an toàn, hãy kiểm host + mã phiếu + trần RPS <em>trước khi</em> gửi bất kỳ request HTTP nào, bắt tay <code>/healthz</code>, và thêm Case E bơm lỗi 5xx để chứng minh nút dừng khẩn cấp thật sự ngắt sớm.</span></div>
  <div class="lz-layer"><span class="lz-k">Bậc 2 · Khung triển khai</span><span class="lz-v">Thêm tham số <code>?mode=</code> trên server với các nhánh tách biệt: <code>baseline</code>, <code>fix_A_guess</code> (tính sẵn nhãn phòng lúc khởi động nhưng giữ nguyên <code>signHeavySync</code>), <code>fix_B_real</code> (giữ nguyên <code>formatRoomBadge</code>, chỉ thay <code>pbkdf2Sync</code> bằng <code>crypto.createHmac('sha256', key)</code>) và <code>fail_5xx</code> (trả HTTP 503 trên 25% request để kiểm Case E). Thêm route <code>/metrics/reset</code> để chạy ấm 60 request mỗi chế độ rồi xoá sạch bộ đếm trước khi chạy 3 vòng xen kẽ (<code>baseline → fix_A_guess → fix_B_real</code> lặp 3 lượt) lấy trung vị.</span></div>
  <div class="lz-layer"><span class="lz-k">Bậc 3 · Gần lời giải</span><span class="lz-v">Ở Chặng 3, import <code>batPgTam</code> từ <code>../../cong-cu/pg-tam.mjs</code> với <code>conf: ['shared_preload_libraries=pg_stat_statements', 'pg_stat_statements.track=all']</code> và <code>batRedisTam</code> từ <code>../../cong-cu/redis-tam.mjs</code>. Gieo 100.000 dòng bằng <code>generate_series(1, 100000)</code> rồi chạy <code>ANALYZE lab_bookings;</code>. In các dòng kế hoạch chính của <code>EXPLAIN (ANALYZE, BUFFERS)</code> trước/sau, gọi <code>SELECT pg_stat_statements_reset();</code> ngay trước mỗi lượt <code>pgbench -n -c 8 -j 4 -T 2</code>, tạo chỉ mục <code>CREATE INDEX idx_lab_bookings_room_status_start ON lab_bookings (room_code, status, slot_start);</code>, và luôn tắt PostgreSQL, Redis, server con trong <code>finally</code>.</span></div>
</div>

<p><strong>Vì sao phải chạy ấm + xen kẽ 3 vòng thay vì chạy lần lượt từng chế độ?</strong> Những request đầu tiên dính chi phí khởi động nguội — trình biên dịch <strong>JIT</strong> (Just-In-Time) của V8 chưa kịp biên dịch hàm JavaScript nóng sang mã máy tối ưu, kết nối TCP mới mở và cache CPU còn trống — nên bỏ đi 60 request chạy ấm giúp tránh lệch số liệu. Nếu chạy lần lượt (<code>B-B-B</code> rồi <code>A-A-A</code> rồi <code>F-F-F</code>), hiện tượng nóng máy giảm xung CPU (thermal throttling), tác vụ nền của hệ điều hành hay độ ấm cache sẽ thiên vị một nhánh; <strong>chạy xen kẽ</strong> (<code>B → A → F</code> lặp 3 lượt) rải đều độ trôi môi trường lên cả ba nhánh, còn lấy <strong>trung vị</strong> loại bỏ cú nhiễu đột xuất ở một vòng lẻ:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Chạy ấm (bỏ)</span><span class="lz-t">60 req/chế độ</span><span class="lz-d">Làm nóng V8 JIT, kết nối HTTP keep-alive và cache CPU; xoá bộ đếm qua <code>/metrics/reset</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Vòng 1</span><span class="lz-t">B → A → F</span><span class="lz-d"><code>baseline</code> → <code>fix_A_guess</code> → <code>fix_B_real</code> (mỗi nhánh 240 req ở <code>c=12</code>).</span></div>
  <div class="lz-step"><span class="lz-k">Vòng 2</span><span class="lz-t">B → A → F</span><span class="lz-d">Lặp đúng thứ tự xen kẽ để nhiệt CPU và nhiễu hệ điều hành rải đều lên cả ba nhánh.</span></div>
  <div class="lz-step"><span class="lz-k">Vòng 3</span><span class="lz-t">B → A → F</span><span class="lz-d">Lượt xen kẽ thứ ba trước khi tổng hợp kết quả.</span></div>
  <div class="lz-step"><span class="lz-k">Tổng hợp</span><span class="lz-t">Trung vị 3 vòng</span><span class="lz-d">Lấy giá trị đứng giữa trong 3 vòng của từng nhánh để gạt nhiễu đột xuất.</span></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Gộp sửa code Node.js với tạo chỉ mục PostgreSQL vào chung một lần đo.</strong> Rất nhiều bạn mới học sửa một lèo cả <code>pbkdf2Sync</code>, tính sẵn badge, lẫn thêm index CSDL rồi ăn mừng "nhanh gấp 20 lần!" mà không hề biết thay đổi nào thật sự mang lại tốc độ hay có thay đổi nào âm thầm làm chậm lại. Hãy giữ kỷ luật Luật vàng của <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-9-bat-dau-hoc-xong">Bài 0.9</a>: đổi đúng một thứ, đo, ghi con số, rồi mới sang bước tiếp.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Tin vào bảng 500 dòng hoặc máy phát tải đang tự nghẽn.</strong> Bảng 500 dòng nằm gọn trong vài trang nhớ và che kín hoàn toàn lỗi thiếu index (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-3-cai-lab">Bài 0.3</a>). Nguy hiểm không kém: nếu máy phát tải bận hơn cả server (hoặc tiến sát bão hoà), con số RPS bạn thấy phản ánh giới hạn của máy phát tải chứ không phải trần năng lực server. Luôn ghi đủ <code>dataset_rows</code>, <code>srv_elu</code> và <code>gen_elu</code> vào Biên bản lần đo.</p></div>

<h3>5. Rubric chấm điểm (Tổng 10 điểm)</h3>
<p>Tự chấm bài làm của mình thật trung thực theo bảng dưới đây trước khi đánh dấu hoàn thành lab:</p>
<table>
  <thead>
    <tr><th>Tiêu chí</th><th>Mức đạt tối đa</th><th>Điểm</th></tr>
  </thead>
  <tbody>
    <tr><td>1. Cổng an toàn tự đóng &amp; Kill Switch</td><td>Chặn được host ngoài allow-list, header <code>x-env</code> không phải staging, thiếu mã phiếu và vượt trần RPS tải mở/đích dùng chung (Case A–D); chứng minh kill switch 5xx &gt; 5% ngắt sớm ở Case E (<code>killTriggered=true</code>); 0 cuộc gọi bên thứ ba thật; ghi rõ ngoại lệ loopback closed burst.</td><td>2,0</td></tr>
    <tr><td>2. Vệ sinh phép đo</td><td>Server chạy tiến trình tách riêng; bỏ qua pha chạy ấm; chạy 3 vòng xen kẽ lấy trung vị; in đủ <code>srv_elu</code> và <code>gen_elu</code> và đọc trung thực khi máy phát tải bắt đầu giới hạn RPS.</td><td>2,0</td></tr>
    <tr><td>3. Cô lập theo Luật vàng</td><td>Đo riêng <code>baseline</code>, <code>fix_A_guess</code> (~1,0×) và <code>fix_B_real</code> (tăng nhiều lần) không gộp thay đổi; so sánh <code>/api/rooms</code> ở cùng <code>c=12</code> để chứng minh vạ lây do chặn event loop.</td><td>2,0</td></tr>
    <tr><td>4. PostgreSQL 100.000 dòng + Redis</td><td>Gieo đủ 100.000 dòng + <code>ANALYZE</code>; in câu SQL và kế hoạch <code>EXPLAIN (ANALYZE, BUFFERS)</code> cùng <code>pgbench</code>, <code>pg_stat_statements</code> trước–sau 1 chỉ mục tổ hợp; giải thích thứ tự cột; kiểm sức khoẻ Redis; dọn sạch trong <code>finally</code>.</td><td>2,0</td></tr>
    <tr><td>5. Biên bản lần đo &amp; kiểm chéo <code>ab</code></td><td>Xuất đủ Run Manifest JSON có kết luận SLO đặt trước (<code>PASS/FAIL</code>) và <code>kill_switch_verified</code>, cập nhật <code>perf-log.md</code>, kiểm chéo bằng <code>ab</code> (ghi chú mô hình đóng, tỉ lệ route và làm tròn ms nguyên).</td><td>2,0</td></tr>
  </tbody>
</table>

<h3>✅ Lời giải tham khảo (làm xong mới đọc)</h3>
<p><em>Điều kiện trước khi chạy:</em> Tệp <code>chay/perf-0-4-lab/02-labflow-solution-e2e.mjs</code> cần <code>cong-cu/pg-tam.mjs</code> và <code>cong-cu/redis-tam.mjs</code> đã dựng ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-3-cai-lab">Bài 0.3</a> (kèm gói <code>ioredis</code>, PostgreSQL 14+ và Redis trên máy bạn). Nếu bạn chưa dựng thư mục <code>cong-cu/</code>, hãy xem Mục 4 của Bài 0.3 trước — hoặc chạy tệp <code>03-ab-baseline-check.mjs</code> chỉ cần Node.js và <code>ab</code>.</p>

<h4>Phần cốt lõi của lời giải 4 chặng (<code>02-labflow-solution-e2e.mjs</code>)</h4>
<pre><code class="language-javascript">// chay/perf-0-4-lab/02-labflow-solution-e2e.mjs (trích phần cốt lõi — bản chạy đầy đủ ở chay/perf-0-4-lab/)
const ALLOW_HOSTS = new Set(['127.0.0.1']);
const MAX_RPS_CAP = 300; // trần chính sách cho test mô hình mở / đích staging dùng chung
const SLO = { mixed_p95_ms: 25, error_rate_max: 0.01 };

async function checkSafetyGate({ targetUrl, ticket, plannedRps, simEnv }) {
  const u = new URL(targetUrl);
  if (!ALLOW_HOSTS.has(u.hostname))
    return { ok: false, code: 'BLOCKED_HOST', reason: &#96;host &#36;{u.hostname} not in allow-list&#96; };
  if (!/^PERF-&#92;d+$/.test(ticket || ''))
    return { ok: false, code: 'MISSING_TICKET', reason: 'invalid or missing ticket ID' };
  if (plannedRps &gt; MAX_RPS_CAP)
    return { ok: false, code: 'EXCEEDS_CAP', reason: &#96;&#36;{plannedRps} &gt; cap &#36;{MAX_RPS_CAP}&#96; };
  const r = await fetch(&#96;&#36;{u.origin}/healthz&#36;{simEnv ? &#96;?sim_env=&#36;{simEnv}&#96; : ''}&#96;);
  const envHeader = r.headers.get('x-env');
  if (envHeader !== 'staging' &amp;&amp; envHeader !== 'local')
    return { ok: false, code: 'BLOCKED_ENV', reason: &#96;x-env=&#36;{envHeader} is not staging/local&#96; };
  return { ok: true, code: 'PASSED', env: envHeader };
}

// Nút dừng khẩn cấp trong measureRound() — được chứng minh ngay ở Chặng 1 Case E với lỗi 503 giả lập:
// if (latAll.length &gt;= 60 &amp;&amp; errors / latAll.length &gt; 0.05) killTriggered = true;

// Luật vàng trên server:
// fix_A_guess -&gt; chỉ tính sẵn badge (mồi nhử), giữ nguyên pbkdf2Sync(80000) chặn event loop
// fix_B_real  -&gt; giữ nguyên formatRoomBadge, chỉ đổi pbkdf2Sync sang HMAC-SHA256 nhanh
const badges = mode === 'fix_A_guess' ? PRECOMPUTED_BADGES : ROOMS.map(formatRoomBadge);
const sig = (mode === 'fix_B_real' || mode === 'fail_5xx')
  ? signFastHmac(&#96;&#36;{room}:&#36;{reqTotal}&#96;)
  : signHeavySync(&#96;&#36;{room}:&#36;{reqTotal}&#96;);</code></pre>

<h4>Câu truy vấn PostgreSQL ở Chặng 3 (<code>pgbench -f q.sql</code>) và chỉ mục tổ hợp</h4>
<p>Dưới đây là đúng câu SQL mà cả <code>EXPLAIN (ANALYZE, BUFFERS)</code> lẫn <code>pgbench</code> chạy trên bảng 100.000 dòng <code>lab_bookings</code>, cùng đúng một lệnh tạo chỉ mục tổ hợp giữa hai lượt đo:</p>
<pre><code class="language-sql">-- Câu SQL được pgbench (q.sql) và EXPLAIN (ANALYZE, BUFFERS) thực thi:
SELECT id, student_id, slot_start
FROM lab_bookings
WHERE room_code = 'LAB-07'
  AND status = 'BOOKED'
  AND slot_start &gt;= TIMESTAMPTZ '2026-11-20 00:00:00+07'
ORDER BY slot_start
LIMIT 20;

-- Một thay đổi duy nhất thêm trước lượt đo "After":
CREATE INDEX idx_lab_bookings_room_status_start
  ON lab_bookings (room_code, status, slot_start);</code></pre>
<p><strong>Vì sao thứ tự cột <code>(room_code, status, slot_start)</code> hợp lý?</strong> Với chỉ mục B-Tree nhiều cột, ta đặt <strong>các cột lọc bằng dấu <code>=</code> đứng trước</strong> (<code>room_code</code>, <code>status</code>) rồi mới tới <strong>cột lọc theo khoảng/sắp xếp (<code>&gt;=</code> và <code>ORDER BY slot_start</code>) đứng cuối</strong>. PostgreSQL nhảy thẳng vào đúng lát cắt <code>('LAB-07', 'BOOKED')</code>, đọc các dòng vốn đã được sắp sẵn theo <code>slot_start</code> từ mốc <code>2026-11-20</code> rồi dừng ngay sau <code>LIMIT 20</code> — xoá sổ cả bước quét toàn bảng (<code>Seq Scan</code>) lẫn bước sắp xếp (<code>Sort</code>).</p>

<pre><code class="language-bash">node chay/perf-0-4-lab/02-labflow-solution-e2e.mjs</code></pre>

<p>Output chạy thật đo trên máy soạn (macOS arm64, 10 CPU, Node v26.8.1, PostgreSQL 14.19, Redis 8.2.2, một lần chạy — máy bạn sẽ khác):</p>
<div class="out">=== Lab 0.4 Reference Solution — Full Chapter 0 Pipeline ===
Env: darwin arm64 (10 CPU) | Node v26.8.1

--- [Stage 1] Safety Gate (fail-closed, open/shared cap=300 RPS) + Kill Switch ---
  Case A (external host)     -&gt; BLOCKED_HOST (host cuongthai.com not in allow-list)
  Case B (production env)    -&gt; BLOCKED_ENV (x-env=production is not staging/local)
  Case C (over RPS cap)      -&gt; EXCEEDS_CAP (800 &gt; cap 300)
  Case D (authorized local)  -&gt; PASSED (env=staging)
  Case E (kill switch &gt;5%)   -&gt; ABORTED (killTriggered=true, stopped=65/240, 5xx=16, errRate=24.6%)

--- [Stage 2] Golden Rule: 1 change, 1 measurement (loopback closed-burst exception c=12, 240 req/round, median of 3 interleaved rounds after 60-req warm-up) ---
  baseline     | rps=  493.9 | p50=21.05ms | p95=39.65ms | p99=46.36ms | rooms_p99=46.36ms | srv_elu= 99.4% | gen_elu=    9% | slo=FAIL
  fix_A_guess  | rps=  502.5 | p50= 20.4ms | p95=40.28ms | p99=41.74ms | rooms_p99=41.75ms | srv_elu= 99.4% | gen_elu=  7.7% | slo=FAIL
  fix_B_real   | rps= 6224.1 | p50= 1.97ms | p95= 3.08ms | p99= 3.62ms | rooms_p99= 3.62ms | srv_elu= 29.9% | gen_elu= 43.9% | slo=PASS
  Comparison: fix_A_guess vs baseline = 1.02x RPS | fix_B_real vs baseline = 12.60x RPS

--- [Stage 3] PostgreSQL 14 (100,000 rows, pgbench c=8 T=2s) + Redis 8 health ---
  Infra health: PostgreSQL=14.19 (Homebrew) | Redis=8.2.2 PONG (set+get=ok, 0.30ms)
  Dataset : 100000 rows (12 MB)
  DB Before (no index) : plan=Seq Scan | explain=6.854 ms | shared hit=1238
    EXPLAIN: Limit  (cost=2996.12..2996.17 rows=20 width=20) (actual time=6.839..6.841 rows=20 loops=1)
    EXPLAIN:   Buffers: shared hit=1238
    EXPLAIN:   -&gt;  Sort  (cost=2996.12..2997.17 rows=418 width=20) (actual time=6.839..6.839 rows=20 loops=1)
    EXPLAIN:         Sort Key: slot_start
    EXPLAIN:         Sort Method: top-N heapsort  Memory: 26kB
    EXPLAIN:         Buffers: shared hit=1238
    EXPLAIN:         -&gt;  Seq Scan on lab_bookings  (cost=0.00..2985.00 rows=418 width=20) (actual time=0.016..6.810 rows=278 loops=1)
    EXPLAIN:               Filter: ((slot_start &gt;= '2026-11-20 00:00:00+07'::timestamp with time zone) AND (room_code = 'LAB-07'::text) AND (status = 'BOOKED'::text))
    EXPLAIN:               Rows Removed by Filter: 99722
    EXPLAIN:               Buffers: shared hit=1235
    EXPLAIN: Execution Time: 6.854 ms
    pgbench            : tps=939.4 | avg=8.516ms | tx=1883
    pg_stat_statements : 1883 calls | total=13952.6ms | mean=7.410ms
  DB After  (composite): plan=Index Scan | explain=0.057 ms | shared hit=20 read=2
    EXPLAIN: Limit  (cost=0.29..69.11 rows=20 width=20) (actual time=0.013..0.046 rows=20 loops=1)
    EXPLAIN:   Buffers: shared hit=20 read=2
    EXPLAIN:   -&gt;  Index Scan using idx_lab_bookings_room_status_start on lab_bookings  (cost=0.29..1473.00 rows=428 width=20) (actual time=0.013..0.044 rows=20 loops=1)
    EXPLAIN:         Index Cond: ((room_code = 'LAB-07'::text) AND (status = 'BOOKED'::text) AND (slot_start &gt;= '2026-11-20 00:00:00+07'::timestamp with time zone))
    EXPLAIN:         Buffers: shared hit=20 read=2
    EXPLAIN: Execution Time: 0.057 ms
    pgbench            : tps=57811.5 | avg=0.138ms | tx=115452
    pg_stat_statements : 115452 calls | total=1860.4ms | mean=0.016ms
  DB speedup           : 61.5x TPS (table in RAM — tests CPU/scan cost, not disk I/O)

--- [Stage 4] Run Manifest JSON ---
{
  "run_id": "m0-labflow-baseline-001",
  "ticket": "PERF-004",
  "timestamp_utc": "2026-12-06T19:02:29.228Z",
  "safety_gate": {
    "shared_open_rps_cap": 300,
    "loopback_closed_burst_exception": true,
    "kill_switch_verified": true
  },
  "environment": {
    "os": "darwin arm64",
    "cpu_cores": 10,
    "node": "v26.8.1",
    "postgresql": "14.19 (Homebrew)",
    "redis": "8.2.2 (local temp)",
    "third_party_calls": 0
  },
  "workload": {
    "model": "closed (c=12, 240 req/round, 80% /api/rooms + 20% /api/bookings/search)",
    "warmup_requests_per_mode": 60,
    "rounds_interleaved": 3,
    "dataset_rows": 100000
  },
  "slo_target": {
    "mixed_p95_ms": 25,
    "error_rate_max": 0.01
  },
  "api_results": {
    "baseline": {
      "rps": 493.9,
      "p50_ms": 21.05,
      "p95_ms": 39.65,
      "p99_ms": 46.36,
      "rooms_p99_ms": 46.36,
      "search_p99_ms": 40.34,
      "errors": 0,
      "srv_elu_pct": 99.4,
      "gen_elu_pct": 9,
      "verdict": "FAIL"
    },
    "fix_A_guess": {
      "rps": 502.5,
      "p50_ms": 20.4,
      "p95_ms": 40.28,
      "p99_ms": 41.74,
      "rooms_p99_ms": 41.75,
      "search_p99_ms": 41.3,
      "errors": 0,
      "srv_elu_pct": 99.4,
      "gen_elu_pct": 7.7,
      "verdict": "FAIL"
    },
    "fix_B_real": {
      "rps": 6224.1,
      "p50_ms": 1.97,
      "p95_ms": 3.08,
      "p99_ms": 3.62,
      "rooms_p99_ms": 3.62,
      "search_p99_ms": 3.59,
      "errors": 0,
      "srv_elu_pct": 29.9,
      "gen_elu_pct": 43.9,
      "verdict": "PASS"
    }
  },
  "db_results": {
    "before_tps": 939.4,
    "after_tps": 57811.5,
    "speedup_x": 61.5
  },
  "overall_verdict": "PASS"
}</div>

<h4>Đọc bảng trước–sau đúng chuẩn kỹ sư hiệu năng</h4>
<table>
  <thead>
    <tr><th>Tầng &amp; Chế độ</th><th>Thông lượng</th><th>p95 / trung bình</th><th>Server ELU / Kế hoạch quét</th><th>SLO / Mức cải thiện</th></tr>
  </thead>
  <tbody>
    <tr><td>API · <code>baseline</code></td><td>493,9 RPS</td><td>p95 39,65 ms</td><td><code>srv_elu 99,4%</code> (gen 9,0%)</td><td><strong>FAIL</strong> (&gt; 25 ms)</td></tr>
    <tr><td>API · <code>fix_A_guess</code> (đoán mò)</td><td>502,5 RPS</td><td>p95 40,28 ms</td><td><code>srv_elu 99,4%</code> (gen 7,7%)</td><td><strong>FAIL</strong> (1,02× — nhiễu)</td></tr>
    <tr><td>API · <code>fix_B_real</code> (HMAC)</td><td>6.224,1 RPS</td><td>p95 3,08 ms</td><td><code>srv_elu 29,9%</code> (gen 43,9%)</td><td><strong>PASS</strong> (<strong>&ge; 12,60× RPS</strong>, phụ thuộc generator)</td></tr>
    <tr><td>PostgreSQL · 100k không index</td><td>939,4 TPS</td><td>avg 8,516 ms</td><td><code>Seq Scan</code> + <code>Sort</code> (1.238 hit; <code>6,854 ms</code>)</td><td>Mốc gốc CSDL</td></tr>
    <tr><td>PostgreSQL · 100k có chỉ mục tổ hợp</td><td>57.811,5 TPS</td><td>avg 0,138 ms</td><td><code>Index Scan</code>, không sort (20 hit, 2 read; <code>0,057 ms</code>)</td><td><strong>61,5× TPS</strong> (chỉ quét trong RAM)</td></tr>
  </tbody>
</table>
<p>Chú ý ba chi tiết chuyên nghiệp làm nên chất lượng báo cáo:</p>
<ol>
  <li><strong><code>12,60×</code> là cận dưới phụ thuộc máy phát tải vì cổ chai đã bắt đầu chuyển sang generator:</strong> Ở <code>baseline</code>, server nghẽn cứng <code>srv_elu = 99,4%</code> còn máy phát tải rảnh rỗi ở <code>gen_elu = 9,0%</code>. Sang <code>fix_B_real</code>, <code>srv_elu</code> tụt xuống <code>29,9%</code> nhưng <code>gen_elu</code> vọt lên <code>43,9%</code> (và ở các lần chạy khác có thể chạm 55–60%) — tức là máy phát tải Node.js giờ đã <strong>bận hơn cả server</strong>! Dù dưới ngưỡng cảnh báo đỏ 70%, chi phí xử lý HTTP phía client JavaScript (<code>fetch</code>, phân tích header, tạo Promise, đọc body) đã bắt đầu hãm tốc độ vòng lặp đóng. Vì vậy hãy đọc <code>12,60×</code> là <strong>cận dưới phụ thuộc generator</strong>, không phải trần năng lực thật của server.</li>
  <li><strong>Vì sao Chặng 2 chạy 6.224 RPS dù Chặng 1 đặt trần <code>MAX_RPS_CAP = 300</code>?</strong> Ta cần nói thẳng thay vì lướt qua: <code>MAX_RPS_CAP = 300</code> áp cho <strong>test mô hình mở có bộ điều tốc và đích staging dùng chung</strong> (như <code>constant-arrival-rate</code> của k6 ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-2-mo-dong">Bài 2.2</a> và <a href="/courses/performance-load-testing/learn?lessonSlug=perf-4-1-executor">Bài 4.1</a>). Chặng 2 là <strong>ngoại lệ có chủ đích cho loạt bắn đóng cục bộ trên loopback</strong> (<code>127.0.0.1</code>, chỉ 240 request mỗi vòng, được ghi rõ <code>loopback_closed_burst_exception: true</code> trong Biên bản) nhằm để cố định <code>c=12</code> phơi bày chênh lệch công suất trước–sau sửa. Chú ý Định luật Little (<code>RPS ≈ c / độ trễ</code>): với vòng lặp đóng không có bộ điều tốc, hễ độ trễ giảm ~12 lần thì RPS tự động vọt gấp ~12 lần — đó là lý do trên staging thật bạn phải đặt trần concurrency riêng cho test đóng hoặc nối trực tiếp trần RPS của Safety Gate vào bộ điều tốc mô hình mở!</li>
  <li><strong>Phạm vi bảng PostgreSQL nằm trong RAM:</strong> Ở Chặng 3, bảng 12 MB nằm gọn trong RAM (<code>shared hit=1238</code>, không có <code>read</code> đĩa trước khi tạo index; <code>Rows Removed by Filter: 99722</code>). Mức nhảy <code>61,5×</code> TPS (<code>EXPLAIN</code> tụt từ <code>6,854 ms</code> xuống <code>0,057 ms</code>) đo việc bỏ quét trang nhớ và bước sắp xếp trong RAM — <strong>tuyệt đối không bê nguyên con số này sang bảng production lớn hơn RAM</strong>, nơi I/O đĩa và chi phí ghi chỉ mục thay đổi hoàn toàn bức tranh.</li>
</ol>

<div class="callout warn"><p><strong>Phân biệt bảo mật cực quan trọng — Vì sao đổi <code>pbkdf2Sync</code> sang <code>HMAC-SHA256</code> là ĐÚNG ở đây, nhưng CẤM ở chỗ băm mật khẩu:</strong> Trong LabFlow, <code>signBookingReceiptSync</code> tạo mã xác thực tính toàn vẹn cho biên nhận đặt phòng (MAC — Message Authentication Code) bằng khoá bí mật đủ mạnh phía server, nên dùng hàm dẫn xuất khoá chậm (KDF — Key Derivation Function) như PBKDF2 80.000 vòng là chọn sai công cụ; đổi sang <code>HMAC-SHA256</code> vừa nhanh vừa đúng chuẩn mật mã. <strong>Tuyệt đối không</strong> áp dụng cách đổi này cho <em>băm mật khẩu người dùng</em>: mật khẩu bắt buộc phải dùng KDF chậm có muối (<code>scrypt</code>, <code>pbkdf2</code> hoặc Argon2) — khi đó bạn giữ nguyên thuật toán mạnh nhưng gọi bản <strong>bất đồng bộ</strong> (<code>crypto.pbkdf2</code> / <code>crypto.scrypt</code>) hoặc đẩy sang worker thread (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-6-6-sua-thuong-gap">Bài 6.6</a>; nền tảng mật khẩu ở khoá <a href="/courses/authentication">Authentication</a>).</p></div>

<h4>Kiểm chéo độc lập bằng ApacheBench (<code>03-ab-baseline-check.mjs</code>)</h4>
<p>Mỗi khi máy tạo tải tự viết bằng Node.js cho thấy bước nhảy lớn — đặc biệt khi <code>gen_elu</code> đã cao hơn <code>srv_elu</code> — hãy kiểm chéo bằng một công cụ độc lập viết bằng C (như ApacheBench <code>ab</code>) để chắc chắn code đo không có lỗi và nhìn rõ trần thật của server khi bớt chi phí client Node. Nhớ lại từ <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-8-bat-dau-tai-day">Bài 0.8</a> rằng <code>ab</code> dùng <strong>mô hình tải đóng</strong> (dễ dính coordinated omission — học sâu ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-5-coordinated-omission">Bài 1.5</a>) và làm tròn phân vị ra số mili-giây nguyên:</p>

<pre><code class="language-bash">node chay/perf-0-4-lab/03-ab-baseline-check.mjs</code></pre>

<div class="out">=== Lab 0.4 Cross-check with ApacheBench (ab) — closed model, 127.0.0.1:19745 ===
Env: darwin arm64 | Node v26.8.1 | Tool: ab
[1] ab -n 120  -c 10 (baseline)   : rps=101.7 | mean=98.36ms | p50=98ms | p95=101ms | p99=102ms | failed=0 | non2xx=0
[2] ab -n 2000 -c 10 (fix_B_real) : rps=14223.6 | mean=0.70ms | p50=1ms | p95=1ms | p99=2ms | failed=0 | non2xx=0
Cross-check gain: 139.9x RPS (note: ab rounds percentiles to integer ms and uses closed model)</div>

<p>Vì sao ở đây RPS tăng <strong>139,9 lần</strong> còn ở Chặng 2 tăng <strong>12,60 lần</strong>? Có hai lý do cộng hưởng: (1) <code>03-ab-baseline-check.mjs</code> bắn <strong>100%</strong> request thẳng vào <code>/api/bookings/search</code> (thay vì pha trộn 20% search / 80% rooms), và (2) <code>ab</code> viết bằng C nên chi phí phía máy phát tải rất nhỏ, xác nhận con số <code>6.224 RPS</code> (<code>12,60×</code>) ở Chặng 2 đúng là cận dưới bị hãm bởi generator Node.js trong khi bản thân server sau khi sửa dư sức đạt trên <code>14.000 RPS</code>.</p>

<h3>🚀 Thử thách thêm</h3>
<ul>
  <li><strong>Thử thách 1 — Bắt tận tay thủ phạm bằng CPU profile trên tiến trình con server:</strong> Vì server HTTP chạy ở một tiến trình con (<code>--server</code>), chạy lệnh <code>node --cpu-prof chay/perf-0-4-lab/01-labflow-starter.mjs</code> chỉ thu profile của tiến trình <em>máy phát tải cha</em> — không có profile của server! Để profile đúng tiến trình con server, bạn truyền <code>'--cpu-prof'</code> vào tham số spawn của con (<code>spawn(process.execPath, ['--cpu-prof', '--cpu-prof-dir=./tmp', scriptPath, '--server'])</code> — hoặc qua <code>execArgv</code> nếu dùng <code>fork()</code>) hoặc tự bật server ở Terminal 1 bằng <code>node --cpu-prof chay/perf-0-4-lab/01-labflow-starter.mjs --server</code>. Điểm sống còn: V8 chỉ ghi tệp <code>.cpuprofile</code> ra đĩa khi tiến trình <strong>thoát sạch</strong> (nếu runner giết con bằng <code>SIGKILL</code> thì không có tệp nào được ghi!): hãy giữ nguyên handler <code>SIGINT</code>/<code>SIGTERM</code> gọi <code>server.close(() =&gt; process.exit(0))</code> đã cài sẵn trong <code>01-labflow-starter.mjs</code>. Để xem tệp <code>CPU.*.cpuprofile</code> sinh ra, mở <strong>Chrome DevTools</strong> (<code>F12</code> / <code>Cmd+Option+I</code>) → tab <strong>Performance</strong> → bấm <strong>Load profile…</strong> (biểu tượng mũi tên lên) → chuyển sang góc nhìn <strong>Bottom-Up</strong> hoặc <strong>Flame Chart</strong> để thấy <code>pbkdf2Sync</code> chiếm áp đảo thời gian CPU (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-9-bat-dau-hoc-xong">Bài 0.9</a>, học kỹ ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-6-2-cpu-prof">Bài 6.2</a>).</li>
  <li><strong>Thử thách 2 — Thêm nút dừng khẩn cấp theo độ trễ:</strong> Chặng 1 Case E đã kiểm chứng nút dừng theo lỗi 5xx &gt; 5%. Hãy bổ sung vào <code>measureRound()</code> chốt ngắt <em>thứ hai</em> tự dừng sớm nếu p95 trượt vượt quá <code>100 ms</code> sau 60 request (tương tự <code>thresholds</code> với <code>abortOnFail: true</code> của k6), rồi kiểm chứng nó tự ngắt khi gắn thêm một route cố tình trễ 120 ms.</li>
  <li><strong>Thử thách 3 — Đưa lên Docker Compose + k6:</strong> Nối API của bạn vào tệp <code>docker-compose.lab.yml</code> bạn đã viết ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-3-cai-lab">Bài 0.3</a> có đặt trần <code>cpus</code> và <code>mem_limit</code>, rồi chạy một kịch bản k6 smoke 15 giây dùng <code>constant-arrival-rate</code> gắn đúng trần <code>300 RPS</code>, đẩy chỉ số sang Prometheus và Grafana.</li>
</ul>

<h3>🛠 Mốc dự án 0: Chốt đề tài, dựng lab và lập Biên bản Mốc ban đầu</h3>
<p>Đây là mốc khởi hành chính thức cho <strong>dự án xuyên suốt khoá học</strong> (đã giới thiệu ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-8-bat-dau-tai-day">Bài 0.8</a>). Cuối mỗi chương từ Chương 0 tới Chương 13, bạn sẽ bồi thêm một mốc đo vào đúng cùng một kho mã nguồn (repository); sang <a href="/courses/performance-load-testing/learn?lessonSlug=perf-14-1-moc">Chương 14</a>, toàn bộ ghép thành báo cáo hiệu năng hoàn chỉnh kèm chốt chặn CI sẵn sàng đưa vào CV và phỏng vấn.</p>

<h4>Mốc 0 nghĩa là gì với từng đề tài</h4>
<table>
  <thead>
    <tr><th>Đề tài bạn chọn</th><th>5 endpoint mục tiêu &amp; trọng tâm Mốc 0</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>LabFlow (Mặc định)</strong></td><td>Danh sách phòng, tìm kiếm khung giờ, đặt phòng, đăng nhập, báo cáo sử dụng · 100.000 dòng <code>lab_bookings</code> · lập mốc p95/p99 trước 07:00 mở đăng ký.</td></tr>
    <tr><td><strong>Sàn thương mại điện tử mini Flash Sale</strong></td><td>Danh mục sản phẩm, tìm kiếm, chi tiết sản phẩm, thêm giỏ hàng, chốt đơn · 100.000 sản phẩm/đơn · bắt buộc hộp cát cổng thanh toán (0 gọi cổng thật).</td></tr>
    <tr><td><strong>Bán vé sự kiện / Đặt lịch phòng khám</strong></td><td>Danh sách sự kiện/bác sĩ, tìm khung giờ, chi tiết chỗ, giữ chỗ, đăng nhập · 100.000 lượt đặt · Safety Gate chặt &amp; 0 gửi SMS/email thật.</td></tr>
    <tr><td><strong>Thi trắc nghiệm trực tuyến (Giờ nộp bài)</strong></td><td>Danh sách bài thi, tải đề, lưu nháp, nộp bài, bảng điểm · 100.000 bài nộp · mốc p95 dưới tải pha trộn đọc đề + nộp bài.</td></tr>
    <tr><td><strong>Blog &amp; API cộng đồng (kiểu cuongthai.com)</strong></td><td>Feed bài viết, tìm kiếm toàn văn, chi tiết bài, đăng nhập, endpoint AI · 100.000 bài/bình luận · bắt buộc hộp cát cho cổng AI và kho R2.</td></tr>
    <tr><td><strong>Ô tự chọn (Đồ án nhóm / API riêng)</strong></td><td>Chọn 4–5 endpoint HTTP thật + schema PostgreSQL cục bộ · gieo tối thiểu 100.000 dòng giả lập (không dùng PII — dữ liệu định danh cá nhân thật) · nộp đúng bộ tệp đầu ra như nhau.</td></tr>
  </tbody>
</table>

<h4>Cấu trúc thư mục repo cho dự án xuyên suốt khoá</h4>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle"><code>docs/perf-plan-m0.md</code> — Kế hoạch đo 1 trang &amp; SLO</div><div class="lz-nsub">Chốt tên đề tài, 5 endpoint mục tiêu, tỉ lệ tải dự kiến (sẽ hiệu chỉnh từ log ở Ch 2), ngưỡng SLO đặt trước, quy tắc allow-list và danh sách dịch vụ ngoài được đưa vào hộp cát.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle"><code>cong-cu/</code> — Bộ đồ nghề lab cục bộ</div><div class="lz-nsub">Chứa <code>pg-tam.mjs</code> và <code>redis-tam.mjs</code> (hoặc <code>docker-compose.lab.yml</code> bạn đã viết ở Bài 0.3) khoá cứng phiên bản và gắn mọi cổng chặt vào <code>127.0.0.1</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle"><code>scripts/baseline-m0.mjs</code> — Bộ chạy mốc ban đầu an toàn</div><div class="lz-nsub">Tích hợp sẵn Safety Gate tự đóng, kill switch đã kiểm chứng, pha chạy ấm bỏ đi, tách tiến trình server và xuất Biên bản lần đo JSON.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle"><code>perf-log.md</code> &amp; <code>manifests/m0-baseline.json</code></div><div class="lz-nsub">Mỗi lần đo ghi thêm một dòng vào <code>perf-log.md</code> (mã commit SHA, thay đổi đã làm, RPS, p50/p95/p99, ELU, kết luận) và lưu trọn tệp JSON Biên bản để so sánh qua các chương sau.</div></div></div>
</div>

<div class="note-ct"><p><strong>Bài học thật (cả an toàn, triển khai LẪN hiệu năng) cần đưa ngay vào Mốc 0:</strong> (1) <strong>An toàn &amp; hộp cát (lỗi hay gặp):</strong> một lượt chạy test trên máy cá nhân còn giữ khoá Cloudflare R2 và cấu hình email thật đã đẩy tệp rác lên bucket production và gửi hàng chục email thật bị trả về — nên bản kế hoạch Mốc 0 <em>bắt buộc</em> liệt kê mọi dịch vụ ngoài và chứng minh chúng đã vào hộp cát cục bộ; (2) <strong>Tái lập &amp; cô lập phép đo (<code>cuongthai.com</code>):</strong> script deploy đẩy nhầm nhánh <code>HEAD</code> đang chạy thay vì chốt mã commit SHA — nên mọi Biên bản phải ghi kèm <code>git rev-parse --short HEAD</code>, đồng thời kiểm xem có phép đo khác chạy chồng không (trên <code>cuongthai.com</code>, lỗi <code>Upstream stream ended without a terminal response event</code> từng suýt bị đổ oan cho model AI khi nguyên nhân thật là một lượt đo khác chạy chồng); (3) <strong>Sự cố hiệu năng khi ra mắt &amp; CPU đồng bộ làm nghẽn cả server:</strong> nhớ lại <strong>HealthCare.gov (01/10/2013)</strong> ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-8-bat-dau-tai-day">Bài 0.8</a> — mở cửa mà chưa load test đầu-cuối khiến hệ thống sập ngay ngày đầu — và sự cố <strong>Cloudflare (02/07/2019)</strong> khi một biểu thức chính quy (regex) WAF lỗi kéo CPU lên 100%, làm tê liệt lưu lượng qua server (ví dụ kinh điển ngoài đời thật về tác vụ CPU đồng bộ chặn cả hệ thống; sẽ học kỹ hơn ở khoá Incident Response). Trên chính <code>cuongthai.com</code>, Cloudflare cắt cứng mọi request quá ~100–125 giây bằng lỗi 524. <strong>Cách phòng:</strong> load test đầu-cuối trên dữ liệu sát thật trước khi mở cửa, tách tác vụ CPU nặng/chạy lâu khỏi luồng request đồng bộ, profile các route nóng trước khi phát hành và không bao giờ mở cổng lab (5432, 6379, Grafana) ra <code>0.0.0.0</code>.</p></div>

<div class="callout ok"><p><strong>🎯 Mốc dự án 0 — Đạt khi:</strong></p><ul><li>Đã commit tệp <code>docs/perf-plan-m0.md</code> ghi rõ đề tài chọn, 5 endpoint, SLO đặt trước và danh sách hộp cát cho bên thứ ba.</li><li>Kiểm thử Safety Gate chứng minh chặn được host ngoài và header <code>production</code>, đồng thời kích hoạt thành công nút dừng 5xx (<code>killTriggered=true</code>) trong lượt giả lập lỗi.</li><li>CSDL có tối thiểu 100.000 dòng giả lập (0 dữ liệu cá nhân thật — PII) và đã xác nhận <code>pg_stat_statements</code> cùng <code>EXPLAIN (ANALYZE, BUFFERS)</code> hoạt động.</li><li><code>manifests/m0-baseline.json</code> và dòng đầu tiên của <code>perf-log.md</code> ghi đủ số đo mốc ban đầu thật (RPS, p50, p95, p99, tỉ lệ lỗi, <code>srv_elu</code>, <code>gen_elu</code>, commit SHA) và được gắn thẻ Git <code>milestone-0</code>.</li></ul></div>

<div class="callout ok"><p><strong>💼 Cách trình bày Mốc 0 với Tech Lead hoặc khi phỏng vấn thực tập:</strong> Đừng chỉ khoe "em tối ưu API nhanh gấp 12 lần, DB nhanh gấp 61 lần". Hãy kể gọn theo 4 ý sắc bén: (1) <em>Rào an toàn trước</em> — Safety Gate tự đóng, kill switch đã kiểm chứng và hộp cát bên thứ ba; (2) <em>Bằng chứng trước khi sửa</em> — đối chứng cùng <code>c=12</code> giữa rooms-only và mixed, tách ELU server (99,4%) khỏi ELU máy phát tải (9,0%) và bác bỏ phương án đoán mò (1,02×); (3) <em>Phạm vi trung thực</em> — nêu rõ <code>12,60×</code> ở Chặng 2 là cận dưới phụ thuộc generator (<code>gen_elu 43,9%</code> &gt; <code>srv_elu 29,9%</code>, đã kiểm chéo bằng <code>ab</code> viết bằng C), giới hạn mô hình đóng, nhiễu p99 cỡ mẫu nhỏ và bảng 12 MB nằm trong RAM; (4) <em>Tái lập được</em> — gắn chặt mã commit SHA và Biên bản JSON dưới thẻ <code>milestone-0</code>.</p></div>

<p><strong>Nộp Mốc dự án 0:</strong> Đẩy kho mã nguồn lên Git, tạo thẻ <code>milestone-0</code>, dán link repo + thẻ tag cùng ảnh chụp/trích đoạn <code>manifests/m0-baseline.json</code> vào ghi chú dự án của bạn, tick đủ các ô "Đạt khi", rồi bước sang bài kiểm tra Chương 0.</p>

<h3>Ở công ty làm thế nào</h3>
<p>Trong đội kỹ thuật thực tế (từ công ty outsourcing tới công ty sản phẩm), đo tải đi theo quy trình 5 bước rõ ràng — không bao giờ chạy lệnh tự phát từ máy cá nhân vào server dùng chung:</p>
<ol>
  <li><strong>Mở ticket &amp; kế hoạch 1 trang:</strong> Tạo phiếu việc (như <code>PERF-004</code>) nêu rõ danh sách endpoint, tỉ lệ lưu lượng dự kiến, ngưỡng SLO đạt/không đạt, trần RPS/concurrency tối đa và người phê duyệt.</li>
  <li><strong>Chạy trên staging tách biệt:</strong> Dùng môi trường staging riêng đã nạp dữ liệu sát quy mô thật (từ 100.000 dòng trở lên, 0 dữ liệu cá nhân thật) và đóng hộp cát toàn bộ cổng thanh toán, SMS, email, lưu trữ và AI.</li>
  <li><strong>Báo trước lên kênh nhóm:</strong> Nhắn rõ khung giờ chạy, tên miền staging, mã ticket và người giữ nút dừng khẩn cấp cho đội vận hành/on-call trước khi bắn request đầu tiên để không ai tưởng nhầm là sự cố thật hay DDoS.</li>
  <li><strong>Chạy có rào chắn &amp; giám sát hai đầu:</strong> Bắn tải qua Safety Gate tự đóng cùng nút dừng khẩn cấp, theo dõi song song chỉ số server (p95/p99, 5xx, CPU/ELU, truy vấn chậm) và sức tải của chính máy phát tải (<code>gen_elu</code> / CPU).</li>
  <li><strong>Gửi báo cáo trước–sau gắn vào PR:</strong> Lưu tệp Run Manifest JSON và ghi thêm một dòng vào <code>perf-log.md</code> (mã commit SHA, một thay đổi duy nhất, bảng số liệu trước–sau kèm phạm vi trung thực như trong RAM hay trên đĩa, mô hình đóng hay mở) để người duyệt có thể tái lập đúng kết quả.</li>
</ol>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p>Hầu hết buổi phỏng vấn backend, QA hoặc SRE đều xoay quanh 4 câu hỏi ngắn kiểm tra xem bạn có thật sự hiểu bản chất bài lab hay chỉ học thuộc lệnh:</p>
<ol>
  <li><strong>"Vì sao p99 của một route rất nhẹ như <code>/api/rooms</code> lại tệ đi gần 10 lần khi 20% lưu lượng gọi sang endpoint khác?"</strong><br/>
    <em>Đáp án ngắn:</em> Vì cả hai route dùng chung một luồng vòng lặp sự kiện duy nhất của Node.js. Hàm CPU đồng bộ (<code>pbkdf2Sync</code>) ở <code>/api/bookings/search</code> khoá cứng event loop khiến callback của <code>/api/rooms</code> phải xếp hàng chờ (chứng minh bằng cách so <code>/api/rooms</code> chạy riêng ở <code>c=12</code> là <code>3,95 ms</code> với chạy pha trộn cùng <code>c=12</code> là <code>38,22 ms</code>, kèm <code>srv_elu &gt; 84%</code> và <code>ELD p99 = 19,96 ms</code>). Ở backend đa luồng, bể kết nối CSDL dùng chung cũng gây vạ lây tương tự khi bị cạn kết nối.</li>
  <li><strong>"Làm sao biết chính máy phát tải (generator) đang là nút thắt thay vì server?"</strong><br/>
    <em>Đáp án ngắn:</em> Tách server và máy phát tải ra hai tiến trình/máy riêng rồi đo mức bão hoà của <em>cả hai</em>. Ở nhánh <code>fix_B_real</code> Chặng 2, <code>srv_elu</code> tụt xuống <code>29,9%</code> trong khi <code>gen_elu</code> vọt lên <code>43,9%</code> (bận hơn cả server!) — dấu hiệu rõ ràng cho thấy chi phí client <code>fetch</code> của Node đang kìm RPS đo được. Kiểm chứng bằng cách đổi sang công cụ C/Go nhẹ hơn (như <code>ab</code> hoặc k6) hoặc tăng tài nguyên máy phát tải: nếu server vẫn còn dư CPU/ELU mà RPS đứng im thì nút thắt nằm ở generator.</li>
  <li><strong>"Vì sao phải đo trước khi sửa và chỉ sửa từng thứ một?"</strong><br/>
    <em>Đáp án ngắn:</em> Cảm tính rất hay đoán nhầm chỗ — trong bài lab, <code>fix_A_guess</code> (tính sẵn nhãn phòng) nhìn rất hợp lý khi đọc code nhưng chỉ cho <code>1,02×</code> (nhiễu thuần tuý). Đo mốc gốc trước rồi cô lập đúng một thay đổi mỗi lượt mới chứng minh được thay đổi nào thật sự cải thiện p95/RPS và bắt ngay lỗi thoái lui nếu có.</li>
  <li><strong>"Đo hiệu năng PostgreSQL trên bảng mẫu 500 dòng sai ở đâu?"</strong><br/>
    <em>Đáp án ngắn:</em> Bảng 500 dòng chỉ chiếm vài trang 8 KB trong RAM nên PostgreSQL chọn <code>Seq Scan</code> vẫn chạy xong dưới 1 mili-giây — che giấu hoàn toàn lỗi thiếu chỉ mục và chi phí sắp xếp. Gieo từ 100.000 dòng trở lên mới làm lộ <code>Seq Scan + Sort</code> (<code>6,854 ms → 0,057 ms</code> sau khi tạo chỉ mục tổ hợp), đồng thời vẫn phải ghi rõ bảng thử nằm trong RAM hay đã lớn hơn RAM để không nói quá ra production.</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Chạy mã khởi đầu trên máy bạn: <code>node chay/perf-0-4-lab/01-labflow-starter.mjs</code>. So sánh p99 của <code>/api/rooms</code> giữa lượt đối chứng <code>[2]</code> (chỉ rooms ở <code>c=12</code>) và lượt <code>[3]</code> (pha trộn ở <code>c=12</code>), cùng hai chỉ số <code>labflow_server_elu_ratio</code> và <code>labflow_eventloop_delay_p99_ms</code>.</li>
<li>Chạy kiểm chéo bằng ApacheBench: <code>node chay/perf-0-4-lab/03-ab-baseline-check.mjs</code>. Ghi lại tỉ số RPS giữa <code>baseline</code> và <code>fix_B_real</code> trên chính máy bạn.</li>
<li>Đảm bảo đã có <code>cong-cu/pg-tam.mjs</code> và <code>cong-cu/redis-tam.mjs</code> (từ <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-3-cai-lab">Bài 0.3</a>), rồi chạy <code>node chay/perf-0-4-lab/02-labflow-solution-e2e.mjs</code> và đọc kỹ đủ 4 chặng (Safety Gate Case A–E gồm cả kill switch, Luật vàng, PostgreSQL 100.000 dòng kèm SQL/EXPLAIN + Redis, Biên bản JSON).</li>
<li>Trong <code>02-labflow-solution-e2e.mjs</code>, tạm đổi <code>SLO.mixed_p95_ms</code> từ <code>25</code> xuống <code>2</code>, chạy lại và xác nhận kết luận của <code>fix_B_real</code> tự đổi từ <code>PASS</code> sang <code>FAIL</code> (sau đó trả lại <code>25</code>).</li>
<li>Khởi tạo thư mục dự án xuyên suốt khoá của riêng bạn với <code>docs/perf-plan-m0.md</code> và <code>perf-log.md</code>, rồi gắn tag <code>milestone-0</code> cho commit đầu tiên.</li>
</ol>
<pre><code class="language-bash">node chay/perf-0-4-lab/01-labflow-starter.mjs
node chay/perf-0-4-lab/03-ab-baseline-check.mjs
node chay/perf-0-4-lab/02-labflow-solution-e2e.mjs</code></pre>
<p><strong>Đạt khi:</strong> Cả 3 lệnh thoát với mã <code>0</code> và không có lỗi chưa bắt trên máy bạn; <code>02-labflow-solution-e2e.mjs</code> in đủ <code>BLOCKED_HOST</code>/<code>BLOCKED_ENV</code>/<code>EXCEEDS_CAP</code>/<code>PASSED</code>/<code>ABORTED (killTriggered=true)</code> ở Chặng 1, cho thấy <code>fix_A_guess</code> quanh mức <code>1,0×</code> còn <code>fix_B_real</code> cao hơn nhiều lần kèm cả <code>srv_elu</code> lẫn <code>gen_elu</code> ở Chặng 2, in kế hoạch <code>Seq Scan → Index Scan</code> thật trên <code>100000 rows</code> ở Chặng 3, báo <code>overall_verdict: "PASS"</code> ở Chặng 4, và bạn đã tạo xong tệp kế hoạch <code>milestone-0</code>.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Safety Gate (cổng chặn tự đóng / fail-closed)</span><span class="v">Lớp kiểm tra trước khi bắn tải, mặc định từ chối chạy trừ khi host allow-list, mã phiếu, trần RPS tải mở/đích dùng chung và header môi trường staging đều khớp.</span></div>
  <div class="kv"><span class="k">Kill switch (nút dừng khẩn cấp)</span><span class="v">Cơ chế cầu dao tự động ngắt máy phát tải ngay khi tỉ lệ lỗi (ví dụ 5xx &gt; 5% sau 60 request) hoặc độ trễ vượt ngưỡng nguy hiểm đã định trước.</span></div>
  <div class="kv"><span class="k">Event Loop Utilization — ELU (mức bận vòng lặp sự kiện)</span><span class="v">Tỉ lệ thời gian vòng lặp sự kiện Node.js bận chạy mã thay vì chờ I/O; ELU server cao báo CPU bão hoà, còn ELU máy phát tải cao cảnh báo chính máy đo đang kìm RPS.</span></div>
  <div class="kv"><span class="k">Event Loop Delay — ELD (độ trễ vòng lặp sự kiện)</span><span class="v">Khoảng thời gian một timer chạy muộn hơn lịch hẹn (đo bằng <code>monitorEventLoopDelay</code>); p99 cao cho thấy mã đồng bộ đang khoá cứng event loop.</span></div>
  <div class="kv"><span class="k">Golden Rule (Luật vàng: 1 thay đổi, 1 phép đo)</span><span class="v">Cô lập đúng một thay đổi cho mỗi thí nghiệm kèm chạy ấm và vòng đo xen kẽ để biết chắc chắn tác động thật của từng lần sửa.</span></div>
  <div class="kv"><span class="k">Run Manifest (biên bản lần đo)</span><span class="v">Bản ghi JSON chuẩn chứa bằng chứng Safety Gate, phiên bản hệ thống, cỡ dữ liệu, mô hình tải, ngưỡng SLO và số đo giúp mọi lần đo tải tái lập được.</span></div>
  <div class="kv"><span class="k">Milestone 0 — Baseline (Mốc dự án 0 / mốc ban đầu)</span><span class="v">Bộ số đo xuất phát điểm và bản kế hoạch đã kiểm chứng của dự án xuyên suốt khoá trước khi bắt đầu tối ưu.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Chỉ một hàm CPU đồng bộ (<code>pbkdf2Sync</code>) trên endpoint chiếm 20% lưu lượng đã làm bão hoà vòng lặp sự kiện Node.js (<code>srv_elu 99,4%</code>) và kéo chậm p99 của route nhẹ <code>/api/rooms</code> lên <strong>9,7 lần ở cùng mức đồng thời <code>c=12</code></strong> (<code>3,95 ms</code> khi chạy riêng rooms → <code>38,22 ms</code> khi pha trộn ở bản khởi đầu, và tụt về <code>3,62 ms</code> sau khi sửa ở Chặng 2).</li>
  <li>Đo tách từng thay đổi kèm chạy ấm và 3 vòng xen kẽ chứng minh đoán mò (<code>fix_A_guess</code>, <code>1,02×</code> RPS) là công cốc, còn sửa đúng nút thắt (<code>fix_B_real</code>) đạt tối thiểu <code>12,60×</code> RPS (cận dưới phụ thuộc máy phát tải khi <code>gen_elu</code> tăng lên <code>43,9%</code> vượt <code>srv_elu 29,9%</code>; công cụ C <code>ab</code> đo <code>139,9×</code> trên 100% route search) và kéo p95 từ <code>39,65 ms</code> xuống <code>3,08 ms</code>.</li>
  <li>Cổng an toàn tự đóng (allow-list, mã phiếu, trần RPS tải mở/đích dùng chung kèm ghi rõ ngoại lệ loopback closed burst, bắt tay <code>x-env</code>, nút dừng 5xx đã kiểm chứng và hộp cát cục bộ) biến load test thành quy trình kỹ thuật an toàn.</li>
  <li>Gieo 100.000 dòng vào PostgreSQL làm lộ nút thắt <code>Seq Scan + Sort</code> (<code>6,854 ms → 0,057 ms</code> sau chỉ mục tổ hợp <code>(room_code, status, slot_start)</code>, tăng thông lượng <code>pgbench</code> lên <code>61,5×</code>) — <strong>cần nhớ bảng 12 MB này nằm gọn trong RAM nên hệ số tăng này chỉ phản ánh chi phí CPU/quét bộ nhớ và không dùng để suy ra cho dữ liệu production lớn hơn RAM</strong>.</li>
  <li>Luôn kiểm chéo kết quả quan trọng bằng công cụ độc lập (<code>ab</code>), theo dõi cả <code>srv_elu</code> lẫn <code>gen_elu</code>, bám đúng quy trình công ty (ticket → staging → báo trước → chạy có rào → báo cáo) và lưu trọn Biên bản JSON + mã commit SHA cho Mốc dự án 0.</li>
</ul>

<a class="link-card" href="https://grafana.com/docs/k6/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Grafana k6</span><span class="lc-sub">Tham khảo để nâng bộ đo Mốc 0 lên kịch bản k6 có threshold abortOnFail và đẩy số liệu sang Prometheus.</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/pgbench.html" target="_blank" rel="noopener">
  <span class="lc-ico">🐘</span>
  <span class="lc-body"><span class="lc-title">Tài liệu PostgreSQL — pgbench</span><span class="lc-sub">Hướng dẫn chính thức các cờ chạy tải và tệp SQL tuỳ biến dùng ở Chặng 3 của bài lab.</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/pgstatstatements.html" target="_blank" rel="noopener">
  <span class="lc-ico">🔍</span>
  <span class="lc-body"><span class="lc-title">Tài liệu PostgreSQL — pg_stat_statements</span><span class="lc-sub">Cách theo dõi tổng thời gian chạy theo từng truy vấn và reset thống kê sạch giữa các lượt đo.</span></span>
</a>
<a class="link-card" href="https://httpd.apache.org/docs/2.4/programs/ab.html" target="_blank" rel="noopener">
  <span class="lc-ico">🛠️</span>
  <span class="lc-body"><span class="lc-title">Tài liệu Apache — ab (ApacheBench)</span><span class="lc-sub">Tài liệu chính thức của công cụ kiểm chéo độc lập dùng trong 03-ab-baseline-check.mjs.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/monitoring-distributed-systems/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book — Monitoring Distributed Systems</span><span class="lc-sub">Nền tảng Bốn Tín Hiệu Vàng đằng sau các chỉ số và kết luận SLO trong Biên bản lần đo của bạn.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/en/learn/getting-started/profiling" target="_blank" rel="noopener">
  <span class="lc-ico">🟢</span>
  <span class="lc-body"><span class="lc-title">Node.js Learn — Profiling Node.js Applications</span><span class="lc-sub">Hướng dẫn chính thức cho Thử thách 1: dùng --cpu-prof xác nhận hàm đang chặn CPU.</span></span>
</a>
<div class="note-ct"><p><strong>Bài tiếp theo:</strong> Kiểm tra phản xạ Chương 0 của bạn với <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-5-quiz">0.5 — Kiểm tra chương 0 (8 câu)</a>, rồi bước vào <a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-1-do-tre">Chương 1 — Đo cho đúng</a>.</p></div>
</div>
`,
    },
    {
      title: "0.5 — Chapter 0 quiz|||0.5 — Kiểm tra Chương 0",
      slug: "perf-0-5-quiz",
      type: "QUIZ",
      isFreePreview: true,
      description: "Tám câu tình huống tổng hợp Chương 0: đọc phân vị và nút thắt, Luật vàng một thay đổi một phép đo, đối chiếu chỉ số dưới tải, load test an toàn và dựng phòng lab tái lập.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 0 · Lesson 0.5 · Chapter 0 Quiz</span>
<h2>Check your Chapter 0 foundation before measuring real load</h2>
<p class="lead">Eight scenario questions in 12 minutes covering every lesson in Chapter 0 — from reading tail latency and applying the Golden Rule to setting fail-closed safety gates and diagnosing generator bottlenecks. Answer from real numbers and operational judgment, not memorized textbook definitions.</p>

<div class="callout ok">
<p><strong>Target: 7/8.</strong> The two instincts that matter most in real work and backend interviews: (1) isolate <em>one change per measurement</em> and verify the load generator is not saturated before trusting RPS, and (2) enforce <em>fail-closed safety gates, out-of-band kill switches, and third-party sandboxes</em> so a load test never becomes a production outage or a DoS incident.</p>
</div>

<h3>Self-check before you start</h3>
<ul>
<li>I can explain why a single 5 ms local request and an overall mean hide queueing at <code>p99</code>, and remember the rule against averaging percentiles across endpoints (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-8-bat-dau-tai-day">Start here 1/2</a> — covered in depth in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-1-do-tre">Lesson 1.1</a>).</li>
<li>I can apply the Golden Rule (one change, one measurement, one number) on a quiet machine so a big optimization never conceals a hidden regression (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-9-bat-dau-hoc-xong">Start here 2/2</a>).</li>
<li>I can explain how load testing connects to <a href="/courses/observability-monitoring">Observability</a>, <a href="/courses/postgresql">PostgreSQL</a> (<code>pg_stat_statements</code> ranked by total time), <a href="/courses/redis">Redis</a> (why 100% hit ratio still stalls if Node.js CPU is blocked), and <a href="/courses/system-design">System Design</a> (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-1-neu-da-hoc">Lesson 0.1</a>).</li>
<li>I can design a safe test plan: written authorization, staging first, out-of-band kill switch checking both error rate and <code>p95</code>, and realistic-latency sandboxes instead of live third-party APIs (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-2-an-toan">Lesson 0.2</a>).</li>
<li>I can build a reproducible lab with separated load generation, production-scale synthetic data (never raw PII dumps), pinned container tags, and a Run Manifest (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-3-cai-lab">Lesson 0.3</a>).</li>
<li>I can diagnose event-loop spillover (20% heavy route dragging down 80% fast route) and read server Event Loop Utilization (<code>srv_elu</code>) alongside load-generator ELU (<code>gen_elu</code>) before claiming a server ceiling (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-4-lab">Lab 0</a>).</li>
</ul>

<div class="callout ok">
<p><strong>What interviewers ask — and what engineering teams do in production:</strong></p>
<ul>
<li><em>"Why does <code>p99</code> matter more than average latency?"</em> — Thousands of fast requests pull the mean down while a real bottleneck piles up a slow tail, and any user triggering multiple API calls per screen hits <code>p99</code> far more often than 1% of the time.</li>
<li><em>"How do you know the load generator is not the bottleneck?"</em> — Isolate the generator from the target process/host and compare <code>gen_elu</code> (or generator CPU) with <code>srv_elu</code>; if server utilization stays low while the generator works hard, re-test with higher concurrency or additional generators before claiming a server ceiling.</li>
<li><em>"Where should a kill switch live, and what must it watch?"</em> — Out-of-band on the load runner or CI control plane (never inside the overloaded target API), watching <strong>both</strong> error rate (<code>5xx</code>/<code>429</code>) and tail latency (<code>p95</code>) so fast failures cannot mask an outage.</li>
<li><em>"Which SQL query do you optimize first under load?"</em> — Rank <code>pg_stat_statements</code> by <code>total_exec_time</code> (<code>calls × mean_exec_time</code>), not by the single slowest rare query's <code>mean</code>.</li>
</ul>
<p><strong>In real companies:</strong> Teams open a tracked ticket with a written Load Test Notice before running staging or off-peak tests, enforce fail-closed target allow-lists and latency-realistic third-party sandboxes in CI scripts, archive a Run Manifest (git SHA, row count, container limits, <code>srv_elu</code>/<code>gen_elu</code>), and isolate one change per run against pre-declared SLOs.</p>
</div>

<h3>Chapter 0 arc at a glance</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1. Start 1/2</span><span class="lz-t">Tail &amp; bottleneck</span><span class="lz-d">One fast click and a low average hide queues at p99; locate the real bottleneck before editing code.</span></div>
<div class="lz-step"><span class="lz-k">2. Start 2/2</span><span class="lz-t">Golden Rule</span><span class="lz-d">Change one thing, warm up, measure on a quiet host, and log every run so wins never mask regressions.</span></div>
<div class="lz-step"><span class="lz-k">3. Lesson 0.1</span><span class="lz-t">4 foundations under load</span><span class="lz-d">Rank SQL by total time, check the whole path even at 100% Redis hit, and validate paper math on real iron.</span></div>
<div class="lz-step"><span class="lz-k">4. Lesson 0.2</span><span class="lz-t">Safe &amp; legal testing</span><span class="lz-d">Written approval, staging first, out-of-band kill switch on errors + p95, and latency-matched third-party stubs.</span></div>
<div class="lz-step"><span class="lz-k">5. Lessons 0.3–0.4</span><span class="lz-t">Reproducible lab</span><span class="lz-d">Separate the generator, seed synthetic scale, pin image tags, record a Run Manifest, and watch gen_elu vs srv_elu.</span></div>
</div>

<h3>Review map by question</h3>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">Q1</span><div class="lz-nbody"><div class="lz-ntitle">Tail latency &amp; guessing vs measuring</div><div class="lz-nsub">Missed this? Revisit <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-8-bat-dau-tai-day">Start here 1/2</a> (pho-shop queueing, p99 vs mean, Demo 2).</div></div></div>
<div class="lz-node"><span class="lz-badge">Q2</span><div class="lz-nbody"><div class="lz-ntitle">Bundled PRs &amp; background noise</div><div class="lz-nsub">Missed this? Revisit <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-9-bat-dau-hoc-xong">Start here 2/2</a> (Golden Rule Demo 1 &amp; background noise Demo 3).</div></div></div>
<div class="lz-node"><span class="lz-badge">Q3–4</span><div class="lz-nbody"><div class="lz-ntitle">PostgreSQL total time, Redis full path &amp; paper math</div><div class="lz-nsub">Missed this? Revisit <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-1-neu-da-hoc">Lesson 0.1</a> (<code>pg_stat_statements</code> Demo 2, Redis path Demo 3, paper vs real Demo 4).</div></div></div>
<div class="lz-node"><span class="lz-badge">Q5–6</span><div class="lz-nbody"><div class="lz-ntitle">Kill switch design &amp; third-party API sandboxes</div><div class="lz-nsub">Missed this? Revisit <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-2-an-toan">Lesson 0.2</a> (out-of-band kill switch Demo 2, vendor sandbox Demo 3, and <a href="/courses/ddos-protection">DDoS Protection</a> preview).</div></div></div>
<div class="lz-node"><span class="lz-badge">Q7–8</span><div class="lz-nbody"><div class="lz-ntitle">Dataset scale, Run Manifest &amp; generator vs server ELU</div><div class="lz-nsub">Missed this? Revisit <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-3-cai-lab">Lesson 0.3</a> (500 vs 200k rows, Run Manifest) and <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-4-lab">Lab 0</a> (<code>srv_elu</code> vs <code>gen_elu</code>).</div></div></div>
</div>

<div class="pitfall co-tieu-de">
<p><strong>Trap — The two most-missed questions in this quiz.</strong> First, celebrating a single green layer (<code>avg = 24 ms</code>, <code>Redis HIT = 100%</code>, <code>500 rows = 60,000 TPS</code>, or fast-failing <code>429/502</code> responses inflating RPS) without checking the full path and error rate. Second, forgetting to check <code>srv_elu</code> and <code>gen_elu</code> together — when <code>srv_elu</code> is still low while <code>gen_elu</code> is already high or approaching saturation, you have not proven the server's true capacity ceiling yet and must re-measure with higher concurrency or additional generators.</p>
</div>

<div class="pitfall co-tieu-de">
<p><strong>Trap — Treating staging safety shortcuts as harmless.</strong> A kill switch that only checks <code>p95</code> misses fast <code>5xx</code> crashes, a kill switch hosted inside the target API dies together with the target, and leaving real storage/email keys in staging repeats the common incident (junk files on production R2 and dozens of bounced emails).</p>
</div>

<h3>Where to go next</h3>
<p>Score 7/8 or higher and you are ready to start measuring rigorously in Chapter 1: <a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-1-do-tre">1.1 — Latency: p50, p95, p99 and why the average lies</a>. If you score below 6/8, read the explanation on every missed question, jump back to the exact lesson in the map above, and retake the quiz before moving on.</p>

<a class="link-card" href="https://sre.google/sre-book/monitoring-distributed-systems/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book — Monitoring Distributed Systems</span><span class="lc-sub">Official reference for the Four Golden Signals (latency, traffic, errors, saturation) and why tail latency matters under load.</span></span>
</a>
<a class="link-card" href="https://grafana.com/docs/k6/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Grafana k6 Official Documentation</span><span class="lc-sub">Reference for load scenarios, thresholds, and out-of-band abortOnFail safety stops used throughout this course.</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/pgstatstatements.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">PostgreSQL Documentation — pg_stat_statements</span><span class="lc-sub">Official guide to tracking query call counts and total execution time under real database load.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 0 · Bài 0.5 · Kiểm tra Chương 0</span>
<h2>Kiểm tra nền tảng Chương 0 trước khi bước vào đo tải thật</h2>
<p class="lead">Tám câu hỏi tình huống trong 12 phút phủ trọn mọi bài của Chương 0 — từ đọc độ trễ đuôi và áp dụng Luật vàng cho tới dựng rào an toàn tự chặn (fail-closed) và chẩn đoán máy phát tải bị nghẽn. Trả lời bằng cách đọc số liệu và phán đoán vận hành thật, không học thuộc lòng định nghĩa.</p>

<div class="callout ok">
<p><strong>Mục tiêu: đạt từ 7/8 trở lên.</strong> Hai phản xạ quan trọng nhất khi đi làm và phỏng vấn backend: (1) cô lập <em>một thay đổi cho mỗi phép đo</em> và kiểm xem máy phát tải có đang bị nghẽn không trước khi tin con số RPS, và (2) luôn có <em>rào an toàn tự chặn, nút dừng ngoài băng và hộp cát cho API bên thứ ba</em> để bài đo tải không bao giờ biến thành sự cố production hay vụ tấn công từ chối dịch vụ (DoS).</p>
</div>

<h3>Tự kiểm trước khi làm</h3>
<ul>
<li>Tôi giải thích được vì sao một request đơn lẻ 5 ms và số trung bình lại che giấu hàng đợi ở <code>p99</code>, và nhớ nguyên tắc không lấy trung bình các phân vị giữa các endpoint (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-8-bat-dau-tai-day">Bắt đầu tại đây 1/2</a> — sẽ học kỹ hơn ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-1-do-tre">Bài 1.1</a>).</li>
<li>Tôi áp dụng được Luật vàng (một thay đổi — một phép đo — một con số) trên máy sạch để một sửa đổi tốt không che khuất lỗi thoái lui hiệu năng ẩn chung trong PR (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-9-bat-dau-hoc-xong">Bắt đầu tại đây 2/2</a>).</li>
<li>Tôi nối được kỹ thuật đo dưới tải với 4 khoá nền <a href="/courses/observability-monitoring">Observability</a>, <a href="/courses/postgresql">PostgreSQL</a> (xếp <code>pg_stat_statements</code> theo tổng thời gian), <a href="/courses/redis">Redis</a> (vì sao 100% trúng bộ đệm vẫn chậm nếu CPU Node.js bị chặn) và <a href="/courses/system-design">System Design</a> (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-1-neu-da-hoc">Bài 0.1</a>).</li>
<li>Tôi lập được kế hoạch đo tải an toàn: có văn bản đồng ý, ưu tiên staging, nút dừng khẩn cấp nằm ngoài server mục tiêu canh cả tỉ lệ lỗi lẫn <code>p95</code>, và dùng hộp cát giữ độ trễ sát thực tế thay vì gọi API bên thứ ba thật (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-2-an-toan">Bài 0.2</a>).</li>
<li>Tôi dựng được phòng lab tái lập được: tách riêng máy phát tải, gieo dữ liệu tổng hợp cùng bậc độ lớn production (tuyệt đối không kéo dump PII gốc), khoá cứng phiên bản ảnh container và lưu Biên bản lần đo (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-3-cai-lab">Bài 0.3</a>).</li>
<li>Tôi đọc ra được hiệu ứng vạ lây trên event loop (20% nhánh nặng kéo chậm 80% nhánh nhẹ) và đối chiếu tỉ lệ bận event loop phía server (<code>srv_elu</code>) với phía máy phát tải (<code>gen_elu</code>) trước khi kết luận trần năng lực (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-4-lab">Lab 0</a>).</li>
</ul>

<div class="callout ok">
<p><strong>Phỏng vấn viên sẽ hỏi — và ở công ty thật làm thế nào:</strong></p>
<ul>
<li><em>"Tại sao <code>p99</code> quan trọng hơn độ trễ trung bình?"</em> — Hàng nghìn request nhanh kéo số trung bình xuống trong khi nút thắt thật đang dồn hàng đợi ở đuôi, và một người dùng mở màn hình gọi nhiều API sẽ chạm <code>p99</code> thường xuyên hơn rất nhiều so với con số 1%.</li>
<li><em>"Làm sao biết máy phát tải không phải là nút thắt?"</em> — Tách riêng máy phát tải khỏi tiến trình/máy chủ mục tiêu rồi đọc chéo <code>gen_elu</code> (hoặc CPU máy phát) với <code>srv_elu</code>; nếu server còn nhàn trong khi máy phát đã bận cao, phải đo lại với độ đồng thời cao hơn hoặc thêm máy phát tải trước khi kết luận trần server.</li>
<li><em>"Nút dừng khẩn cấp (kill switch) đặt ở đâu và canh chỉ số nào?"</em> — Đặt ngoài băng (out-of-band) phía máy phát tải hoặc CI (không đặt trong API đang chịu tải), canh <strong>đồng thời</strong> tỉ lệ lỗi (<code>5xx</code>/<code>429</code>) và độ trễ đuôi (<code>p95</code>) để lỗi trả nhanh không che mất sự cố.</li>
<li><em>"Dưới tải thật, chọn câu SQL nào để tối ưu trước?"</em> — Xếp <code>pg_stat_statements</code> theo <code>total_exec_time</code> (<code>calls × mean_exec_time</code>), không chạy theo một câu hiếm có <code>mean</code> lớn nhất.</li>
</ul>
<p><strong>Ở công ty thật làm thế nào:</strong> Trước mỗi đợt đo tải trên staging hay giờ thấp điểm, đội kỹ thuật mở phiếu theo dõi kèm Thông báo đo tải bằng văn bản, khoá cứng danh sách đích hợp lệ (fail-closed) và hộp cát giữ độ trễ cho API bên thứ ba ngay trong kịch bản CI, lưu Biên bản lần đo (git SHA, số dòng dữ liệu, trần container, <code>srv_elu</code>/<code>gen_elu</code>), và đo tách từng thay đổi một theo SLO chốt trước.</p>
</div>

<h3>Ôn nhanh mạch Chương 0</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1. Bắt đầu 1/2</span><span class="lz-t">Đuôi p99 &amp; nút thắt</span><span class="lz-d">Một cú bấm nhanh và số trung bình thấp che giấu hàng đợi ở p99; luôn tìm đúng nút thắt trước khi sửa mã.</span></div>
<div class="lz-step"><span class="lz-k">2. Bắt đầu 2/2</span><span class="lz-t">Luật vàng đo tải</span><span class="lz-d">Đổi một thứ, chạy ấm, đo trên máy sạch và ghi nhật ký từng lần chạy để không che khuất lỗi thoái lui.</span></div>
<div class="lz-step"><span class="lz-k">3. Bài 0.1</span><span class="lz-t">4 khoá nền dưới tải</span><span class="lz-d">Xếp SQL theo tổng thời gian, đo cả đường đi kể cả khi 100% Redis HIT, và kiểm lại phép tính giấy trên máy thật.</span></div>
<div class="lz-step"><span class="lz-k">4. Bài 0.2</span><span class="lz-t">An toàn &amp; hợp lệ</span><span class="lz-d">Có văn bản đồng ý, đo staging trước, nút dừng ngoài băng canh lỗi + p95, và hộp cát giữ độ trễ cho API bên ngoài.</span></div>
<div class="lz-step"><span class="lz-k">5. Bài 0.3–0.4</span><span class="lz-t">Phòng lab tái lập</span><span class="lz-d">Tách máy phát tải, gieo dữ liệu tổng hợp đủ lớn, khoá tag ảnh, xuất Biên bản lần đo và soi gen_elu vs srv_elu.</span></div>
</div>

<h3>Bản đồ ôn lại theo từng câu hỏi</h3>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">Câu 1</span><div class="lz-nbody"><div class="lz-ntitle">Độ trễ đuôi và tối ưu đoán mò</div><div class="lz-nsub">Sai câu này? Xem lại <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-8-bat-dau-tai-day">Bắt đầu tại đây 1/2</a> (quán phở giờ trưa, p99 vs trung bình, Demo 2).</div></div></div>
<div class="lz-node"><span class="lz-badge">Câu 2</span><div class="lz-nbody"><div class="lz-ntitle">Gộp nhiều sửa đổi trong một PR và nhiễu nền</div><div class="lz-nsub">Sai câu này? Xem lại <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-9-bat-dau-hoc-xong">Bắt đầu tại đây 2/2</a> (Luật vàng Demo 1 và nhiễu nền Demo 3).</div></div></div>
<div class="lz-node"><span class="lz-badge">Câu 3–4</span><div class="lz-nbody"><div class="lz-ntitle">Tổng thời gian SQL, Redis toàn đường đi và tính giấy</div><div class="lz-nsub">Sai câu này? Xem lại <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-1-neu-da-hoc">Bài 0.1</a> (<code>pg_stat_statements</code> Demo 2, đường đi Redis Demo 3, giấy vs máy thật Demo 4).</div></div></div>
<div class="lz-node"><span class="lz-badge">Câu 5–6</span><div class="lz-nbody"><div class="lz-ntitle">Thiết kế nút dừng khẩn cấp và hộp cát API bên thứ ba</div><div class="lz-nsub">Sai câu này? Xem lại <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-2-an-toan">Bài 0.2</a> (nút dừng ngoài băng Demo 2, hộp cát đối tác Demo 3; phần phòng thủ sẽ học kỹ ở <a href="/courses/ddos-protection">DDoS Protection</a>).</div></div></div>
<div class="lz-node"><span class="lz-badge">Câu 7–8</span><div class="lz-nbody"><div class="lz-ntitle">Quy mô dữ liệu, Biên bản lần đo và ELU máy phát vs server</div><div class="lz-nsub">Sai câu này? Xem lại <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-3-cai-lab">Bài 0.3</a> (500 vs 200.000 dòng, Biên bản lần đo) và <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-4-lab">Lab 0</a> (<code>srv_elu</code> vs <code>gen_elu</code>).</div></div></div>
</div>

<div class="pitfall co-tieu-de">
<p><strong>Bẫy — Hai lỗi hay mất điểm nhất trong bài kiểm tra này.</strong> Thứ nhất là ăn mừng quá sớm vì một tầng đơn lẻ đang xanh (<code>avg = 24 ms</code>, <code>Redis HIT = 100%</code>, <code>500 dòng = 60.000 TPS</code>, hoặc lỗi <code>429/502</code> trả nhanh làm RPS tăng vọt giả tạo) mà quên kiểm tra toàn đường đi và tỉ lệ lỗi. Thứ hai là quên đối chiếu đồng thời <code>srv_elu</code> và <code>gen_elu</code> — khi <code>srv_elu</code> còn thấp trong khi <code>gen_elu</code> đã cao hoặc tiến gần bão hoà, con số RPS đo được chưa chứng minh được trần năng lực thật của server và cần đo lại với độ đồng thời cao hơn hoặc thêm máy phát tải.</p>
</div>

<div class="pitfall co-tieu-de">
<p><strong>Bẫy — Coi nhẹ các đường tắt an toàn trên staging.</strong> Nút dừng chỉ canh <code>p95</code> sẽ bỏ lọt lỗi <code>5xx</code> trả nhanh, nút dừng đặt ngay trong API mục tiêu sẽ chết theo đúng lúc server quá tải, còn để lộ khoá lưu trữ/email thật trong môi trường test sẽ lặp lại đúng sự cố hay gặp (tệp rác lọt bucket R2 production và hàng chục email báo lỗi trả về).</p>
</div>

<h3>Bước tiếp theo sau bài kiểm tra</h3>
<p>Đạt từ 7/8 trở lên là bạn đã sẵn sàng bước vào Chương 1 để học cách đo chuẩn xác: <a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-1-do-tre">1.1 — Độ trễ: p50, p95, p99 và vì sao trung bình nói dối</a>. Nếu dưới 6/8, hãy đọc kỹ giải thích ở từng câu sai, mở đúng bài tương ứng trong bản đồ phía trên để ôn lại rồi làm lại một lượt trước khi đi tiếp.</p>

<a class="link-card" href="https://sre.google/sre-book/monitoring-distributed-systems/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book — Monitoring Distributed Systems</span><span class="lc-sub">Tài liệu gốc về Bốn tín hiệu vàng (độ trễ, lưu lượng, lỗi, bão hoà) và lý do phải theo dõi độ trễ đuôi khi chịu tải.</span></span>
</a>
<a class="link-card" href="https://grafana.com/docs/k6/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Grafana k6</span><span class="lc-sub">Tham khảo chuẩn về kịch bản tải, ngưỡng threshold và chốt dừng ngoài băng abortOnFail dùng xuyên suốt khoá học.</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/pgstatstatements.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu PostgreSQL — pg_stat_statements</span><span class="lc-sub">Hướng dẫn chính thức theo dõi số lượt gọi và tổng thời gian chạy của từng câu SQL dưới tải thật.</span></span>
</a>
</div>
`,
      quiz: {
        "timeLimitSeconds": 720,
        "questions": [
          {
            "question": "Before a LabFlow demo, a teammate hits GET /api/rooms once on their laptop (5 ms) and checks a mixed-traffic staging report showing avg = 24 ms, p50 = 12 ms, p95 = 48 ms, p99 = 640 ms, and 5xx = 0%. They say: \"Average is 24 ms with zero errors — let's optimize string formatting in /api/rooms to save 0.2 ms and ship.\" What is the biggest flaw in their reasoning?|||Trước buổi demo LabFlow, một bạn cùng nhóm bấm gọi GET /api/rooms một lần trên laptop (5 ms) rồi xem báo cáo staging dưới tải hỗn hợp: avg = 24 ms, p50 = 12 ms, p95 = 48 ms, p99 = 640 ms, 5xx = 0%. Bạn đó nói: \"Trung bình 24 ms và không lỗi — sửa đoạn nối chuỗi trong /api/rooms cho nhanh thêm 0,2 ms rồi giao bài thôi.\" Lỗ hổng lớn nhất trong lập luận này là gì?",
            "options": [
              "Because p50 (12 ms) is lower than the average (24 ms), the load tool must be broken and the entire dataset must be discarded before you can investigate anything.|||Vì p50 (12 ms) nhỏ hơn trung bình (24 ms), công cụ đo chắc chắn bị lỗi và bạn phải bỏ toàn bộ bộ số liệu trước khi điều tra thêm.",
              "Because p99 (640 ms) affects only 1% of requests, it is negligible and can simply be averaged with other endpoints to estimate the true latency of the whole API.|||Vì p99 (640 ms) chỉ ảnh hưởng 1% số request, nó không đáng kể và chỉ cần lấy trung bình p99 với các endpoint khác để ước lượng độ trễ thật.",
              "A solo click and an average hide queueing at p99 (640 ms), and tuning a 0.2 ms string operation guesses at a non-bottleneck instead of locating the real cause.|||Một request đơn và số trung bình đã che hàng đợi ở p99 (640 ms), còn sửa đoạn nối chuỗi 0,2 ms chỉ là đoán mò thay vì đo tìm đúng nút thắt.",
              "Because 5xx = 0%, the backend has plenty of headroom; putting a CDN cache in front of every dynamic route will remove the 640 ms tail without needing any profile.|||Vì 5xx = 0%, backend vẫn còn rất dư tải; chỉ cần đặt CDN cache trước mọi route động là đuôi 640 ms sẽ tự biến mất mà không cần đo profile."
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "C is right (Start here 1/2): a single request only proves functional correctness, and the mean (24 ms) masks severe tail latency (p99 = 640 ms) where requests queue behind a real bottleneck; optimizing a 0.2 ms string operation before locating that bottleneck is pure guesswork. B is the most tempting trap: you must never average percentiles across endpoints (covered in depth in Lesson 1.1), and 1% of requests impacts far more than 1% of users who trigger multiple API calls per session. (Note: p50 < avg is normal in right-skewed latency distributions, so A is false.)|||C đúng (Bắt đầu tại đây 1/2): một request đơn lẻ chỉ chứng minh code chạy đúng chức năng, còn số trung bình (24 ms) che lấp hoàn toàn đuôi phân phối (p99 = 640 ms) nơi request đang xếp hàng sau nút thắt thật; tối ưu đoạn nối chuỗi 0,2 ms trước khi tìm ra nút thắt chỉ là đoán mò. B là phương án bẫy hấp dẫn nhất: tuyệt đối không được lấy trung bình các phân vị giữa các endpoint (sẽ học kỹ hơn ở Bài 1.1), và 1% số request chậm sẽ đánh trúng nhiều hơn 1% người dùng vì một phiên dùng gọi nhiều API. (Lưu ý: p50 < avg là bình thường với phân phối lệch phải, nên A sai.)"
          },
          {
            "question": "To speed up LabFlow's booking API, a developer bundles three edits into one PR: (A) removes a synchronous crypto hash from the handler, (B) rewrites JSON field ordering, and (C) adds a synchronous full-payload audit log on every request. After running one quick benchmark while Docker builds images in the background, RPS rises from 2,500 to 3,800 (+52%), so they merge. What went wrong under the Golden Rule?|||Để tăng tốc API đặt phòng của LabFlow, một lập trình viên gộp ba thay đổi vào một PR: (A) bỏ hàm băm mật mã đồng bộ trong handler, (B) sửa lại thứ tự trường JSON, và (C) thêm ghi log kiểm toán toàn bộ payload đồng bộ trên mỗi request. Sau một lần chạy đo nhanh trong lúc máy đang build ảnh Docker chạy nền, RPS tăng từ 2.500 lên 3.800 (+52%) nên họ gộp PR. Chuyện gì đã sai theo Luật vàng?",
            "options": [
              "Bundling A+B+C let the gain from A mask a regression added by C, and running one benchmark during a background Docker build polluted the result with noise.|||Gộp A+B+C khiến mức tăng từ A che khuất lỗi thoái lui do C gây ra, còn đo một lần lúc đang build Docker nền làm kết quả bị nhiễu CPU và đĩa.",
              "They should also have bundled a new PostgreSQL index as edit (D) in the same PR so that one combined benchmark run measures every improvement at the same time.|||Họ đáng ra nên gộp thêm luôn một chỉ mục PostgreSQL làm sửa đổi (D) vào cùng PR để một lần đo tổng hợp duy nhất đo trọn mọi cải tiến cùng lúc.",
              "A +52% RPS jump is far larger than normal run-to-run variance, so splitting individual edits is unnecessary unless total RPS drops below the 2,500 baseline.|||Mức tăng +52% RPS đã lớn hơn rất nhiều so với sai số giữa các lần chạy, nên không cần tách từng thay đổi trừ khi RPS tụt dưới mốc 2.500 ban đầu.",
              "Background Docker builds only consume disk storage and local image cache, so they cannot interfere with HTTP throughput or tail latency on the same machine.|||Quá trình build Docker chạy nền chỉ tiêu tốn dung lượng đĩa và cache ảnh cục bộ, nên không thể làm méo thông lượng HTTP hay độ trễ đuôi trên máy."
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "A is right (Start here 2/2): the Golden Rule is one change, one measurement, one number on a clean machine with warm-up and repeated runs. Note that this scenario uses illustrative numbers (+52%, different from Demo 1) to show the exact same failure mode: in Start here 2/2 Demo 1, bundling A+B+C rose from 2,580.5 to 3,794.5 RPS (+47%), yet isolating A alone (1. Chi sua A) hit 6,624.1 RPS — 1.75x higher than the bundled PR because C silently dragged performance down. C is the most tempting trap: a positive net delta (+52%) does not prove every change inside the PR helped — a huge win often conceals a costly regression and dead code.|||A đúng (Bắt đầu tại đây 2/2): Luật vàng là một thay đổi — một phép đo — một con số trên máy sạch, có khởi động ấm và chạy lặp. Lưu ý đề bài dùng số minh hoạ (+52%, khác bộ số Demo 1) để nêu đúng cùng bẫy của Demo 1 trong Bắt đầu tại đây 2/2: khi gộp A+B+C (X. Gộp 3 sửa), RPS tăng từ 2.580,5 lên 3.794,5 (+47%), nhưng tách riêng A (1. Chỉ sửa A) đạt tới 6.624,1 RPS — cao hơn 1,75× so với bản gộp vì C đã âm thầm kéo chậm hệ thống. C là bẫy hấp dẫn nhất: tổng kết quả tăng (+52%) không hề chứng minh mọi thay đổi trong PR đều có ích — một thắng lợi lớn rất hay che khuất một thay đổi gây thoái lui và mã thừa."
          },
          {
            "question": "After resetting pg_stat_statements and running a load test against PostgreSQL, you see two entries (note: total_exec_time = calls x mean_exec_time is the total time PostgreSQL spent on that query during the test): Query X (GET /api/rooms/availability) has calls = 40,000, mean_exec_time = 7.1 ms, total_exec_time = 284,000 ms; Query Y (GET /api/admin/monthly-export) has calls = 3, mean_exec_time = 115.0 ms, total_exec_time = 345 ms. Which query should you optimize FIRST to relieve database load, and why?|||Sau khi đặt lại pg_stat_statements và chạy load test vào PostgreSQL, bạn thấy hai dòng (lưu ý: total_exec_time = calls x mean_exec_time là tổng thời gian PostgreSQL tiêu tốn cho truy vấn đó suốt bài đo): Truy vấn X (GET /api/rooms/availability) có calls = 40.000, mean_exec_time = 7,1 ms, total_exec_time = 284.000 ms; Truy vấn Y (GET /api/admin/monthly-export) có calls = 3, mean_exec_time = 115,0 ms, total_exec_time = 345 ms. Bạn nên tối ưu truy vấn nào TRƯỚC để giải toả tải cho CSDL, và vì sao?",
            "options": [
              "Optimize Query Y first because its mean_exec_time (115 ms) is over 16x slower than Query X, making it the single worst query inside PostgreSQL.|||Tối ưu Truy vấn Y trước vì mean_exec_time của nó (115 ms) chậm hơn Truy vấn X hơn 16 lần, chứng tỏ đây là câu truy vấn tệ nhất trong PostgreSQL.",
              "Leave both queries untouched for now because neither takes more than 1 second per execution, so PostgreSQL is not yet a real bottleneck under load.|||Chưa cần sửa cả hai vì không câu nào mất quá 1 giây cho mỗi lượt chạy, chứng tỏ PostgreSQL chưa phải là nút thắt thực sự khi hệ thống chịu tải.",
              "Increase the database connection pool size first so PostgreSQL can run more copies of Query X and Query Y in parallel before touching SQL or indexes.|||Tăng kích thước connection pool trước để PostgreSQL chạy song song nhiều bản sao của X và Y hơn rồi mới bắt đầu kiểm tra lại SQL hay đánh chỉ mục.",
              "Optimize Query X first because under load you rank by total_exec_time (calls x mean), where Query X consumes over 99% of database execution time.|||Tối ưu Truy vấn X trước vì dưới tải phải xếp hạng theo total_exec_time (số lần gọi x trung bình), nơi Truy vấn X chiếm hơn 99% tổng thời gian CSDL."
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "D is right (Lesson 0.1): a single EXPLAIN on Query Y looks scarier (115 ms vs 7.1 ms), but under load PostgreSQL CPU and buffer pressure are governed by total_exec_time — Query X accounts for 284,000 ms out of 284,345 ms (>99%). A is the most tempting mistake: optimizing a rare 115 ms admin export frees almost zero capacity for normal traffic, whereas indexing Query X can transform overall TPS. (Increasing the pool in C only queues more heavy scans onto CPU.)|||D đúng (Bài 0.1): chạy một lệnh EXPLAIN lẻ trên Truy vấn Y trông đáng sợ hơn (115 ms so với 7,1 ms), nhưng khi đang chịu tải, áp lực CPU và bộ đệm của PostgreSQL nằm ở total_exec_time — Truy vấn X chiếm 284.000 ms trên tổng 284.345 ms (>99%). A là bẫy dễ dính nhất: tối ưu một câu xuất báo cáo hiếm gặp tốn 115 ms gần như không giải phóng thêm năng lực nào cho lưu lượng chính, còn đánh chỉ mục cho X sẽ đổi hẳn TPS toàn hệ thống. (Tăng pool ở C chỉ đẩy thêm các lượt quét nặng vào tranh CPU.)"
          },
          {
            "question": "You add Redis caching to a Node.js endpoint and run a load test. Telemetry reports redis_hit_ratio = 100% and db_queries = 0, yet end-to-end throughput stalls at 660 RPS with p99 = 14.4 ms — far below a linear paper estimate (0.5 ms solo x 40 concurrent users = 80,000 RPS). What is the most accurate conclusion?|||Bạn thêm bộ đệm Redis cho một endpoint Node.js rồi chạy load test. Số liệu cho thấy redis_hit_ratio = 100% và db_queries = 0, nhưng thông lượng cả đường đi chỉ dừng ở 660 RPS với p99 = 14,4 ms — thấp hơn rất xa ước lượng tuyến tính trên giấy (0,5 ms đơn lẻ x 40 người dùng đồng thời = 80.000 RPS). Kết luận nào chính xác nhất?",
            "options": [
              "Redis itself has hit its hard throughput ceiling at 660 operations per second, so you must shard Redis into a multi-node cluster before inspecting Node.js.|||Chính Redis đã chạm trần thông lượng cứng ở 660 thao tác mỗi giây, nên bạn phải chia mảnh Redis thành cụm nhiều nút trước khi kiểm tra tiến trình Node.js.",
              "A 100% hit ratio only proves PostgreSQL was bypassed; the bottleneck moved elsewhere on the path (such as Node.js event-loop CPU), which linear math ignores.|||100% trúng bộ đệm chỉ chứng minh đã né được PostgreSQL; nút thắt đã chuyển sang khâu khác trên đường đi (như CPU event loop Node.js) mà tính giấy bỏ qua.",
              "Because db_queries = 0, all remaining latency must come from the TCP loopback hop to Redis, so switching to an in-memory JavaScript Map guarantees 80,000 RPS.|||Vì db_queries = 0, toàn bộ độ trễ còn lại chắc chắn do chặng mạng TCP loopback sang Redis, nên đổi sang Map trong bộ nhớ JavaScript sẽ đạt đủ 80.000 RPS.",
              "The hit-ratio counter must be misconfigured, because any endpoint with 100% Redis cache hits and zero database queries always scales linearly with concurrency.|||Bộ đếm tỉ lệ trúng bộ đệm chắc chắn bị cấu hình sai, vì mọi endpoint đạt 100% Redis HIT và 0 truy vấn CSDL luôn tăng thông lượng tuyến tính theo tải đồng thời."
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "B is right (Lesson 0.1 Demos 3 & 4): a green Redis hit ratio never guarantees fast end-to-end p95/RPS if the bottleneck moved to CPU-bound work (serialization, hashing, parsing) on the Node.js event loop, and linear paper scaling ignores single-thread ceilings, queueing, and HTTP overhead. C is the most tempting trap: blaming the local Redis hop without profiling misses the actual CPU hotspot inside Node.js — moving to an in-memory Map will still stall at ~660 RPS if the handler CPU bug remains.|||B đúng (Bài 0.1 Demo 3 & 4): tỉ lệ trúng Redis xanh 100% không hề bảo đảm p95/RPS toàn đường đi tốt nếu nút thắt đã dịch sang công việc nặng CPU (tuần tự hoá, băm, xử lý chuỗi) ngay trên event loop Node.js; còn phép nhân tuyến tính trên giấy đã bỏ qua trần đơn luồng, hàng đợi và chi phí HTTP. C là bẫy hấp dẫn nhất: đổ lỗi cho chặng mạng sang Redis mà không đo profile sẽ bỏ sót nút thắt CPU trong Node.js — dù đổi sang Map trong RAM thì API vẫn kẹt quanh 660 RPS nếu lỗi CPU trong handler vẫn còn."
          },
          {
            "question": "Your team receives written approval for an off-peak load test on a staging API behind Cloudflare. An engineer proposes two shortcuts: (1) trigger the automatic kill switch ONLY when p95 > 400 ms, and (2) host the kill switch as POST /internal/stop-test inside the same API server being tested. Why are BOTH shortcuts dangerous?|||Đội của bạn đã có văn bản đồng ý chạy load test giờ thấp điểm trên API staging đứng sau Cloudflare. Một kỹ sư đề xuất hai đường tắt: (1) chỉ kích hoạt nút dừng tự động (kill switch) khi p95 > 400 ms, và (2) đặt nút dừng dưới dạng endpoint POST /internal/stop-test ngay bên trong chính server API đang bị bắn tải. Vì sao CẢ HAI đường tắt đều nguy hiểm?",
            "options": [
              "Staging environments do not need a kill switch because real users are absent, and Cloudflare automatically aborts any load test whose latency exceeds 400 ms.|||Môi trường staging không cần nút dừng vì không có người dùng thật, còn Cloudflare sẽ tự động ngắt mọi bài đo tải ngay khi độ trễ phản hồi vượt quá 400 ms.",
              "400 ms is far too strict for a staging API; raise the kill-switch threshold to the proxy's origin read timeout so staging only stops once requests time out.|||Ngưỡng 400 ms quá khắt khe cho API staging; nên nâng ngưỡng nút dừng lên bằng hẳn thời gian chờ đọc origin của proxy/CDN để chỉ dừng khi request đã quá giờ.",
              "Fast 5xx/429 failures (1–5 ms) can keep p95 deceptively low while the API is failing, and a kill switch inside the overloaded server can itself become unreachable.|||Lỗi 5xx/429 trả nhanh (1–5 ms) có thể giữ p95 thấp giả tạo khi API đang hỏng nặng, còn nút dừng nằm ngay trong server quá tải rất dễ tê liệt lúc cần bấm.",
              "Hosting the kill switch inside the target server is safe as long as you add a permanent WAF bypass rule matching a static header such as X-Load-Test: secret.|||Đặt nút dừng trong server đang bị đo vẫn hoàn toàn an toàn miễn là bạn tạo luật bỏ qua WAF vĩnh viễn cho một header tĩnh cố định kiểu X-Load-Test: secret."
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "C is right (Lesson 0.2): an automatic kill switch must guard BOTH error rate (e.g., 5xx/429) AND tail latency (p95), because fast error responses dilute latency percentiles; and the kill switch must run out-of-band (on the load generator/CI side, e.g. k6 abortOnFail), never depending on the overloaded target — the same out-of-band lesson from the Meta 04/10/2021 outage. D is a dangerous trap: a permanent static WAF bypass header creates a backdoor attackers can abuse to bypass rate limits.|||C đúng (Bài 0.2): nút dừng tự động phải canh ĐỒNG THỜI tỉ lệ lỗi (5xx/429) và độ trễ đuôi (p95) vì lỗi trả nhanh làm pha loãng phân vị độ trễ; đồng thời nút dừng phải nằm ngoài băng (out-of-band, phía máy phát tải/CI như abortOnFail của k6), tuyệt đối không phụ thuộc vào chính mục tiêu đang nghẽn — đúng bài học từ sự cố Meta 04/10/2021. D là bẫy cực nguy hiểm: luật bỏ qua WAF vĩnh viễn theo header tĩnh sẽ tạo ra cửa hậu cho kẻ xấu vượt giới hạn tốc độ."
          },
          {
            "question": "LabFlow's booking endpoint calls an external email/payment provider. Before a 200 RPS staging load test, a teammate offers two options: keep the live vendor credentials so the test stays \"100% realistic\", or replace the vendor call with a local stub that replies 200 OK in 0 ms. What is the right setup, and why do BOTH suggestions fail?|||Endpoint đặt phòng của LabFlow gọi tới nhà cung cấp email/thanh toán bên ngoài. Trước bài load test 200 RPS trên staging, một đồng đội đưa ra hai phương án: giữ nguyên khoá thật của nhà cung cấp để đo \"giống thật 100%\", hoặc thay bằng một stub cục bộ trả 200 OK trong 0 ms. Cách dựng đúng là gì, và vì sao CẢ HAI phương án kia đều hỏng?",
            "options": [
              "Use a local sandbox stub with realistic vendor latency (~20 ms): live keys cause real charges, bans, junk emails, and fake RPS from fast 429s; 0 ms hides concurrency pressure.|||Dùng hộp cát cục bộ giữ độ trễ sát thực tế (~20 ms): khoá thật gây tốn tiền, khoá tài khoản, rác email và RPS ảo từ lỗi 429; còn stub 0 ms che áp lực đồng thời.",
              "Keep the live vendor API in staging with a separate account key, because fast third-party HTTP 429 rate-limit replies accurately measure your backend's maximum RPS.|||Giữ gọi API bên thứ ba thật trên staging bằng một tài khoản phụ, vì phản hồi HTTP 429 trả nhanh từ đối tác giúp đo chính xác đỉnh thông lượng RPS của backend.",
              "Always use a 0 ms stub for every external dependency during load tests, because time spent waiting on external HTTP calls never affects open sockets, memory, or pool usage.|||Luôn dùng stub 0 ms cho mọi dịch vụ bên ngoài khi load test, vì thời gian chờ HTTP bên ngoài không hề ảnh hưởng tới số socket đang mở, RAM hay mức chiếm pool.",
              "Keep production R2 and email credentials during small smoke tests under 50 requests, since small runs cannot pollute production buckets or deliver real outbound emails.|||Giữ nguyên khoá R2 và email production cho các bài smoke test nhỏ dưới 50 request, vì chạy ít như vậy không thể làm rác bucket production hay gửi email thật ra ngoài."
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "A is right (Lesson 0.2 Demo 3 & cuongthai.com): live third-party endpoints must never be hit by load tests (in Lesson 0.2 Demo 3, hitting the simulated rate-limited vendor printed 1,456.5 RPS with 220/240 fast 429/502 failures versus 468.4 RPS with 240/240 HTTP 200s on the 18 ms local sandbox stub — plus real cost; and even small non-prod runs can pollute production R2 with junk files and send dozens of bounced emails). C is the most tempting engineering mistake: a 0 ms stub frees requests instantaneously, hiding the real in-flight socket, RAM, and thread/pool pressure your server experiences when waiting ~20–200 ms on an upstream vendor.|||A đúng (Bài 0.2 Demo 3 & sự cố hay gặp): tuyệt đối không bắn tải vào API bên thứ ba thật (ở Demo 3 Bài 0.2, gọi API đối tác bị giới hạn tốc độ in ra 1.456,5 RPS ảo với 220/240 lỗi 429/502 trả nhanh so với 468,4 RPS và 240/240 HTTP 200 khi dùng hộp cát 18 ms — kèm chi phí thật; và ngay cả lượt test nhỏ cũng có thể để lại tệp rác trên R2 production cùng hàng chục email trả lại). C là bẫy kỹ thuật hấp dẫn nhất: stub 0 ms giải phóng request ngay lập tức, che khuất toàn bộ áp lực socket mở song song, RAM và thread/connection pool mà server phải gánh khi chờ đối tác 20–200 ms."
          },
          {
            "question": "An intern benchmarks a LabFlow SQL query in a Docker Compose lab with 500 seeded rows, postgres:latest, and no container CPU limit, and reports \"60,000 TPS — no index needed.\" To make the next run realistic, they ask to copy a raw dump of the production database onto their laptop. Which action plan fixes ALL mistakes here?|||Một bạn thực tập đo truy vấn SQL của LabFlow trong phòng lab Docker Compose có 500 dòng mẫu, dùng ảnh postgres:latest, không đặt trần CPU container rồi báo cáo \"60.000 TPS — không cần đánh chỉ mục.\" Để lần đo sau sát thực tế hơn, bạn đó xin kéo thẳng bản dump gốc của CSDL production về laptop. Phương án nào sửa ĐỦ mọi lỗi ở đây?",
            "options": [
              "Keep the 500-row table because PostgreSQL picks the exact same query plan regardless of table size, and only add a cpus: \"1.0\" cap to the Postgres container.|||Giữ nguyên bảng 500 dòng vì PostgreSQL luôn chọn đúng một kế hoạch thực thi bất kể số dòng, chỉ cần thêm giới hạn cpus: \"1.0\" cho container Postgres là đủ.",
              "Copy the raw production dump onto the laptop so row counts and real skew match production 100%, while pinning postgres to a fixed major and minor version tag.|||Kéo thẳng bản dump production gốc về laptop để số dòng và độ lệch dữ liệu khớp production 100%, đồng thời khoá cứng thẻ phiên bản chính và phụ của postgres.",
              "Seed 200,000 synthetic rows, keep postgres:latest so the lab automatically pulls the newest planner updates, and skip writing a Run Manifest for local lab runs.|||Gieo 200.000 dòng dữ liệu tổng hợp, giữ postgres:latest để lab tự cập nhật tối ưu planner mới nhất, và bỏ qua Biên bản lần đo vì chỉ chạy thử cục bộ trên máy.",
              "Seed production-scale synthetic rows (never raw PII dumps), pin exact image tags and CPU/RAM limits, and save a Run Manifest (SHA, rows, config) for every run.|||Gieo dữ liệu tổng hợp đủ quy mô production (cấm dump PII gốc), khoá cứng thẻ ảnh cùng trần CPU/RAM, và lưu Biên bản lần đo (SHA, số dòng, cấu hình) mỗi lần chạy."
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "D is right (Lesson 0.3): in Demo 2, 500 rows fit in a few memory pages and gave 61,089 TPS without an index, then collapsed 203.6x to 300 TPS at 200,000 rows; raw production dumps leak PII (emails, phone numbers, password hashes) and risk triggering real jobs; :latest silently changes versions across runs; and without a Run Manifest you cannot explain or reproduce a result next week. B is the most tempting trap: matching production row counts is vital, but you achieve it with synthetic or properly anonymized data — never a raw production dump on a laptop.|||D đúng (Bài 0.3): ở Demo 2, bảng 500 dòng nằm gọn trong vài trang nhớ nên đạt 61.089 TPS dù không có index, nhưng tăng lên 200.000 dòng thì sụp tới 203,6 lần còn 300 TPS; kéo dump production gốc làm lộ PII (email, số điện thoại, mật khẩu băm) và dễ kích hoạt job gửi ra ngoài; thẻ :latest âm thầm đổi phiên bản giữa các lần đo; thiếu Biên bản lần đo thì tuần sau không thể giải thích hay tái lập số liệu. B là bẫy hấp dẫn nhất: đúng là cần quy mô dữ liệu sát production, nhưng phải dùng dữ liệu tổng hợp hoặc đã ẩn danh chuẩn — tuyệt đối không mang dump production gốc về laptop."
          },
          {
            "question": "You run a mixed load test (80% lightweight GET /api/rooms, 20% heavy GET /api/bookings/search) against a single-process Node.js server separated into its own child process, and compare two runs at the same concurrency (ELU = Event Loop Utilization, the share of time the event loop is busy; 100% = fully saturated; srv_elu = server, gen_elu = load generator): Run 1 (before fix): rps = 494, rooms_p99 = 46.4 ms (vs 3.95 ms when testing /api/rooms alone), srv_elu = 99.4%, gen_elu = 9.0%. Run 2 (after fixing /api/bookings/search): rps = 6,224, rooms_p99 = 3.6 ms, srv_elu = 29.9%, gen_elu = 43.9%. How should you interpret BOTH runs?|||Bạn chạy bài đo tải hỗn hợp (80% GET /api/rooms nhẹ, 20% GET /api/bookings/search nặng) vào một server Node.js đơn tiến trình đã tách riêng sang tiến trình con, và so hai lần chạy cùng độ đồng thời (ELU = Event Loop Utilization — tỉ lệ thời gian event loop bận, 100% = hết chỗ; srv_elu phía server, gen_elu phía máy phát tải): Lần 1 (trước khi sửa): rps = 494, rooms_p99 = 46,4 ms (so với 3,95 ms khi đo riêng /api/rooms), srv_elu = 99,4%, gen_elu = 9,0%. Lần 2 (sau khi sửa /api/bookings/search): rps = 6.224, rooms_p99 = 3,6 ms, srv_elu = 29,9%, gen_elu = 43,9%. Bạn nên đọc kết quả CẢ HAI lần chạy thế nào cho đúng?",
            "options": [
              "In Run 1, /api/rooms itself must have a slow database query causing 46.4 ms; in Run 2, 6,224 RPS measures the exact maximum throughput ceiling of the Node.js server.|||Ở Lần 1, chính /api/rooms phải đang có truy vấn CSDL chậm gây ra 46,4 ms; ở Lần 2, 6.224 RPS là con số đo chính xác trần thông lượng tối đa của server Node.js.",
              "In Run 1, the 20% heavy route saturates the event loop (srv_elu 99.4%) and slows /api/rooms; in Run 2, srv_elu (29.9%) vs gen_elu (43.9%) has not proven the server's ceiling yet.|||Ở Lần 1, 20% nhánh nặng làm bão hoà event loop (srv_elu 99,4%) kéo vạ lây /api/rooms; ở Lần 2, srv_elu (29,9%) và gen_elu (43,9%) chưa chứng minh được trần thật của server.",
              "In Run 1, the load generator was the bottleneck because gen_elu = 9.0% is too low to generate traffic; in Run 2, srv_elu = 29.9% proves the server wastes 70% CPU on a memory leak.|||Ở Lần 1, máy phát tải là nút thắt vì gen_elu = 9,0% quá thấp để tạo đủ tải; ở Lần 2, srv_elu = 29,9% chứng tỏ server đang lãng phí 70% CPU vì lỗi rò rỉ bộ nhớ.",
              "Because Run 2 increased throughput by more than 12x over baseline, you can safely promise that a 2-core production VPS will sustain exactly 12,448 RPS under live internet traffic.|||Vì Lần 2 tăng thông lượng hơn 12 lần so với mốc ban đầu, bạn có thể yên tâm cam kết một VPS production 2 nhân sẽ gánh đúng 12.448 RPS dưới lưu lượng Internet thật."
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "B is right (Lesson 0.3 & Lab 0): in Run 1, srv_elu = 99.4% while gen_elu = 9.0% proves the server's single-threaded event loop was saturated by the 20% heavy route, dragging even the fast 80% /api/rooms route from 3.95 ms to 46.4 ms; in Run 2, the fix cleared server saturation (srv_elu dropped to 29.9%), while gen_elu = 43.9% is already notable and above srv_elu (though still >55% idle, so it is not saturated yet). That means 6,224 RPS has NOT proven the server's real throughput ceiling — re-testing with more connections/concurrency or additional/faster generators (such as ab or k6) may yield higher RPS, and you must measure again to know the true ceiling. A is the most tempting trap: it blames /api/rooms for spillover delay and treats an unverified lower bound as the server's maximum capacity.|||B đúng (Bài 0.3 & Lab 0): ở Lần 1, srv_elu = 99,4% trong khi gen_elu = 9,0% chứng minh event loop đơn luồng của server đã bão hoà vì 20% nhánh nặng, kéo vạ lây cả 80% route /api/rooms nhẹ từ 3,95 ms lên 46,4 ms; ở Lần 2, bản sửa đã giải phóng server (srv_elu tụt còn 29,9%), còn gen_elu = 43,9% đã cao và lớn hơn srv_elu (dù vẫn nhàn rỗi hơn 55% nên chưa bão hoà hẳn). Do đó 6.224 RPS chưa chứng minh được trần thông lượng thật của server — cần đo lại với nhiều kết nối/độ đồng thời hơn hoặc nhiều máy phát tải / công cụ nhanh hơn (như ab hay k6) mới biết có thể đạt cao hơn bao nhiêu. A là bẫy dễ dính nhất: vừa đổ oan cho /api/rooms vì lỗi vạ lây, vừa nhầm mức cận dưới chưa xác nhận thành trần tối đa của server."
          }
        ]
      },
    },
  ],
};
