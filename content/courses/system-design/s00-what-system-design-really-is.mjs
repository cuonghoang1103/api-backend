/**
 * system-design — Section 0 — What system design really is / Mục 0 — System design thật ra là gì
 * Soạn: Gemini Neon (agy gemini-4-neon-high) theo scratchpad agy-a-system-design/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật, URL GET 200, link bài có thật, chống trùng DA-CO.md)
 * · soát kiến thức Gemini Carbon (agy gemini-4-carbon-high). Ghép bằng ghep.mjs 2026-12-01T20:43. GIỮ slug + title chương (seeder neo bằng chúng).
 */
import G00_8 from './giang/sysd-00-8.mjs';
import G00_9 from './giang/sysd-00-9.mjs';

import G00_1 from './giang/sysd-00-1.mjs';
import G00_2 from './giang/sysd-00-2.mjs';
import G00_3 from './giang/sysd-00-3.mjs';

export default {
  title: "Section 0 — What system design really is|||Mục 0 — System design thật ra là gì",
  description: "Không phải vẽ hộp — là ra quyết định có số liệu và chịu trách nhiệm với nó.",
  lessons: [
    {
      title: "Start here (1/2) — System design in everyday words, its history, and launches that collapsed|||Bắt đầu tại đây (1/2) — System design bằng lời đời thường, lịch sử, và những lần ra mắt sập",
      slug: "sysd-0-8-bat-dau-tai-day",
      type: "LESSON",
      isFreePreview: true,
      description: "Hiểu system design bằng hình ảnh bếp ăn 10 lên 10.000 suất/ngày, lịch sử từ mainframe tới cloud, các vụ ra mắt sập thật, chạy mô phỏng quá tải bằng Node và chọn đề tài dự án xuyên khoá.",
      // tiêu đề Gemini đề xuất (chưa dùng): Start here (1/2) — System design in plain words, history, and collapsed launches|||Bắt đầu tại đây (1/2) — System design đời thường, lịch sử, và những lần ra mắt sập
      content: `
${G00_8}
<div class="ml-en">
<span class="eyebrow">Section 0 · Start here (1/2) · What system design really is</span>
<h2>System design is not drawing boxes — it is making numbered decisions so your system survives real traffic</h2>
<p class="lead">If you have already built and deployed a web application with a database, you already have a system design — even if you never wrote it down. In this opening lesson, you will see what system design means in everyday words, trace how backend architectures evolved from mainframes to cloud and microservices, dissect famous launches that collapsed under real traffic, run two Node.js simulations that prove why "average traffic" lies, and choose your course-long design project.</p>
<p>This is part 1 of the two-lesson front door. Part 2 (<a href="/courses/system-design/learn?lessonSlug=sysd-0-9-bat-dau-hoc-xong">Start here 2/2</a>) focuses on how this course differs from 45-minute interview drills, what your study rhythm looks like, and how to turn each chapter into a deliverable design document.</p>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/api-design/learn?lessonSlug=api-11-1-khung">API &amp; System Design — 11.1 API design interview framework</a> and <a href="/courses/interview-prep/learn?lessonSlug=pv-7-3-system-design">IT Interview Prep — 7.3 System design for juniors</a>: you already know the 4-to-5-step whiteboard rhythm for a 45-minute interview and how to sketch HTTP contracts. This course does not repeat that interview script — here we go much deeper into measured numbers, database schemas, cost models, real outages, and runnable prototypes.</p></div>

<h3>System design in everyday words: scaling a kitchen from 10 to 10,000 meals a day</h3>
<p>Forget buzzwords for five minutes. Imagine you run a small campus kitchen serving <strong>10 meals a day</strong>. One cook, one stove, one fridge, and a notebook for orders. Everything works because a single person can chop, cook, plate, and collect cash faster than customers walk in. If the stove breaks, you apologize to ten friends and close for an hour.</p>
<p>Now imagine the university asks your kitchen to serve <strong>10,000 meals a day</strong> — and most students show up between 11:30 and 12:15. If you simply tell that one cook to move a thousand times faster, the kitchen collapses on day one. Instead, you redesign how work flows: you pre-cook the most popular dishes and keep them warm at the counter (a <strong>cache</strong>), hang paper order tickets on a rail so cashiers do not wait for the chef to finish frying (a <strong>message queue</strong>), station a host at the entrance to send diners to free tables (a <strong>load balancer</strong>), split ingredients across separate rooms by category (<strong>sharding</strong>), and put a turnstile at the door during lunch rush so the dining hall never jams completely (a <strong>rate limiter / admission control</strong>).</p>
<p>Every backend concept you will master in this course has an exact twin in the real world:</p>
<div class="kv-grid">
  <div class="kv"><span class="k">Warm counter tray (Cache)</span><span class="v">Keep frequently requested items ready so you do not re-cook from raw ingredients every time — at the cost of occasionally serving something slightly stale.</span></div>
  <div class="kv"><span class="k">Order ticket rail (Queue)</span><span class="v">Decouple taking the order from cooking slow dishes, smoothing sudden bursts and surviving a momentary kitchen hiccup.</span></div>
  <div class="kv"><span class="k">Entrance host (Load balancer)</span><span class="v">Spread incoming visitors across multiple identical counters so one counter does not drown while another sits idle.</span></div>
  <div class="kv"><span class="k">Split warehouses by letter (Sharding)</span><span class="v">When one storeroom is physically full, partition stock across multiple rooms using a deterministic rule — accepting harder cross-room inventory checks.</span></div>
  <div class="kv"><span class="k">Turnstile at the door (Rate limiter)</span><span class="v">Cap how many people enter per minute so the crowd inside can actually finish eating instead of freezing the entire hall.</span></div>
  <div class="kv"><span class="k">Two guests claiming one seat (Double-booking)</span><span class="v">Two concurrent requests reading "1 seat left" at the same millisecond and both succeeding unless the database enforces an atomic lock or unique constraint.</span></div>
  <div class="kv"><span class="k">Pre-numbered transfer slip (Idempotency key)</span><span class="v">Hand the bank a slip with a unique ID: even if the network drops and you submit it twice, the money only moves once.</span></div>
</div>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">10 meals/day</span><span class="lz-t">Single VPS</span><span class="lz-d">One cook, one stove, one fridge. Fast to change, cheapest to run, but one outage stops everything.</span></div>
  <div class="lz-step"><span class="lz-k">100 meals/day</span><span class="lz-t">Separate storage &amp; prep</span><span class="lz-d">Move heavy storage and static items off the main counter (split DB, object storage, CDN) and keep backups.</span></div>
  <div class="lz-step"><span class="lz-k">1,000 meals/day</span><span class="lz-t">Multiple cooks + host</span><span class="lz-d">Stateless app instances behind a load balancer, shared session store, and warm trays (cache) for popular reads.</span></div>
  <div class="lz-step"><span class="lz-k">5,000 meals/day</span><span class="lz-t">Queues &amp; read counters</span><span class="lz-d">Async workers handle slow orders; read replicas serve menus and reports so writes stay responsive.</span></div>
  <div class="lz-step"><span class="lz-k">10,000+ meals/day</span><span class="lz-t">Shards &amp; isolated cells</span><span class="lz-d">Multiple kitchens in different zones; a fire in one kitchen cannot shut down the whole chain.</span></div>
</div>

<p>In plain engineering terms, <strong>system design</strong> is the discipline of turning messy product goals into concrete architectural decisions — data models, read/write paths, failure boundaries, and operating budgets — backed by numbers and explicit <strong>trade-offs</strong> (what you gain, what you pay, and when you will revisit the choice). Designing a 10,000-meal central kitchen on day one when you only have 10 customers is just as wrong as trying to serve 10,000 meals off a camping stove.</p>

<h3>How we got here: from mainframes to cloud and microservices</h3>
<p>Modern system design patterns did not fall from the sky. Each era appeared because the previous architecture hit a physical, economic, or organizational wall:</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Mainframe era (1960s–1970s)</div><div class="lz-nsub">One giant central computer ran all programs and held all data; users typed on "dumb" terminals. Scaling meant buying a bigger, far pricier machine (vertical scaling).</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Client-server era (1980s–1990s)</div><div class="lz-nsub">Desktop PCs ran the user interface and talked over a local network to a shared relational database server. Cheaper hardware, but shipping software updates to thousands of desktops was painful.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Three-tier web (late 1990s–early 2000s)</div><div class="lz-nsub">Browser → Application server → Database. Anyone on the Internet could use your software without installing anything, which suddenly exposed a single database to global traffic spikes.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Distributed foundations &amp; Cloud (2000–2010)</div><div class="lz-nsub">Eric Brewer proposed the CAP conjecture (2000; proven by Seth Gilbert and Nancy Lynch in 2002). Google published MapReduce (2004) and Bigtable (2006). <strong>AWS launched S3 in March 2006 and EC2 beta in August 2006</strong> — turning server provisioning from months of buying hardware into minutes of API calls. Amazon published Dynamo (2007), and Twitter introduced Snowflake IDs (2010).</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Microservices, containers &amp; SRE (2010s–present)</div><div class="lz-nsub">Large organizations split giant codebases into independently deployable services running in containers across cloud regions. Operational maturity crystallized in Google's <em>Site Reliability Engineering</em> (2016) and Martin Kleppmann's <em>Designing Data-Intensive Applications</em> (2017).</div></div></div>
</div>

<div class="callout warn"><p><strong>Do not misread history as a mandatory ladder.</strong> Microservices were invented to let dozens or hundreds of engineers deploy without stepping on each other — not because a monolith is slow. For a 3-to-8-person team or a student startup, a well-structured modular monolith on a modest VPS or managed cloud tier is usually faster, cheaper, and far easier to debug (we examine this honestly in <a href="/courses/system-design/learn?lessonSlug=sysd-12-3-monolith-micro">Lesson 12.3</a>).</p></div>

<h3>Launches that collapsed — and real incidents from a live student platform</h3>
<p>When teams treat system design as an afterthought, reality collects the bill on launch day. Look at three famous public collapses alongside real incidents from the platform you are reading right now:</p>
<ul>
  <li><strong>HealthCare.gov (launched 1 October 2013):</strong> On opening day, the United States federal health insurance marketplace became nearly unusable. Users could not create accounts, pages timed out, and enrollment stalled. The architecture stitched together complex subsystems built by multiple contractors without realistic end-to-end load testing, creating cascading bottlenecks at authentication and data integration layers the moment real citizens arrived simultaneously.</li>
  <li><strong>Ticketmaster Taylor Swift tour presale (15 November 2022):</strong> During the presale opening, massive concurrent demand from fans combined with automated scalper bots overwhelmed queues, froze checkouts, and forced cancellations of later sales stages. Notice the shape of the problem: monthly average traffic is tiny compared to the first minutes of a ticket drop — a classic <em>flash-sale spike</em> where admission control, virtual waiting rooms, and inventory locking are the entire system (studied in depth in <a href="/courses/system-design/learn?lessonSlug=sysd-9-1-bai-toan">Chapter 9</a>).</li>
  <li><strong>Twitter's early "Fail Whale":</strong> In Twitter's early growth years, users frequently met an illustration of a whale lifted by tiny birds whenever the service went down. The initial monolithic web app sent surging timeline reads and writes straight into a strained database layer that could not keep pace with sudden global events. That pain pushed Twitter to re-architect around asynchronous fan-out, caching, and distributed ID generation such as Snowflake (2010).</li>
</ul>

<div class="note-ct"><p><strong>Real incidents on cuongthai.com (a live single-VPS production system):</strong> You do not need millions of users to hit system design failures. This platform runs Cloudflare (DNS + proxy) → nginx → Docker Compose on a single 6 GB RAM VPS (Next.js + Express/TypeScript + PostgreSQL/Prisma + Redis), with media on Cloudflare R2.</p>
<ul>
  <li><strong>18/08/2026 — 502 outage (~7 minutes) from a mismatched runtime:</strong> The backend Docker image was accidentally built with an Alpine/musl Dockerfile while the Prisma engine targeted glibc. The build passed, the push passed, the container swap passed — and the backend entered an infinite restart loop, leaving the API returning 502 for about seven minutes. Lesson: "a green build does not mean a runnable image" — add a <strong>pre-push runtime check</strong> (boot the newly built container locally and confirm the app starts and loads the Prisma engine before pushing to the registry or swapping on the VPS), paired with post-deploy smoke tests.</li>
  <li><strong>18/08/2026 — Disk full on a shared VPS:</strong> Running Docker builds directly on the VPS previously caused out-of-memory kills (<code>exit 137</code>, see <a href="/courses/deploy-vps/learn?lessonSlug=deploy-8-1-ma-137">Deploy VPS 8.1</a>), and Docker build cache grew to <strong>7.6 GB</strong> on the same disk holding PostgreSQL, dropping free space to <strong>1.8 GB</strong> and failing a deploy with <code>no space left on device</code>. Architectural fix: separate build from run — build images on a home machine (12 cores / 31 GB RAM), push to a registry, let the VPS only pull and swap, plus a weekly scheduled disk cleanup job.</li>
  <li><strong>Cloudflare ~100–125 second timeout (HTTP 524):</strong> Any synchronous request running long AI generation past Cloudflare's proxy timeout gets severed with 524. Long work must move to streaming or background queues, never held open on a normal HTTP call.</li>
  <li><strong>10/10/2026 — Missing environment isolation:</strong> Running local tests with production R2 keys leaked test garbage into the live bucket (98 files cleaned by hand) and triggered real automated report emails to fake addresses. Fix: enforce automatic storage and email sandboxes whenever the environment is not production.</li>
</ul></div>

<p><strong>The common thread across all four stories:</strong> the design did not match real load or real operating constraints. Every outage happened when an unspoken assumption ("traffic arrives evenly", "builds do not compete with the database disk", "a request finishes quickly", "a green build runs safely") collided with reality.</p>

<div class="callout danger"><p><strong>Attacker angle — when spikes are intentional:</strong> Real traffic spikes are hard enough; malicious actors deliberately create artificial ones. During ticket drops, <strong>scalper bots</strong> flood checkout endpoints in milliseconds to grab inventory before humans can click. Against everyday apps, an <strong>application-layer DoS</strong> (resource exhaustion) targets your most expensive endpoints — unpaginated search queries, password hashing on login, or uncapped LLM prompts — to saturate CPU, database connections, or your credit card bill using only a handful of machines. Defense belongs in the architecture itself: multi-layer rate limiting (edge + app), virtual waiting rooms for flash sales, async queues for heavy tasks, and hard daily spending caps (just like cuongthai.com's soft/hard daily AI cost ceilings and per-user/IP question limits).</p></div>

<h3>Run it yourself: numbers first, boxes second (Node 22+)</h3>
<p>In this course, every architectural decision starts with runnable code, not hand-waving. Both scripts below use pure Node.js with zero external packages (run on macOS, Windows, or Linux with Node 22+; outputs below were captured on the authoring machine: macOS arm64, Node v26.8.1 — your machine's execution speed may differ, while the math and seeded simulation remain reproducible).</p>

<p><strong>Demo 1 — Why average QPS lies:</strong> Save the complete script below as <code>chay/sysd-0-8-bat-dau-tai-day/01-uoc-luong-tai.mjs</code> (or <code>01-uoc-luong-tai.mjs</code> in your working folder) and run it. It turns explicit assumptions (DAU, requests per user, peak multiplier, write ratio, record size, assumed single-server capacity) into a clear capacity verdict:</p>
<pre><code class="language-javascript"><span class="tok-comment">// 01-uoc-luong-tai.mjs</span>
<span class="tok-comment">// Estimate average vs peak QPS and 3-year storage from explicit assumptions.</span>
<span class="tok-comment">// Default run (1 campus):</span>
<span class="tok-comment">//   node chay/sysd-0-8-bat-dau-tai-day/01-uoc-luong-tai.mjs</span>
<span class="tok-comment">// Multi-campus opening burst:</span>
<span class="tok-comment">//   DAU=50000 SPIKE=30 node chay/sysd-0-8-bat-dau-tai-day/01-uoc-luong-tai.mjs</span>

const dau = Number(process.env.DAU ?? 5000);
const reqPerUserPerDay = Number(process.env.REQ_PER_USER ?? 40);
const writeRatio = Number(process.env.WRITE_RATIO ?? 0.1);
const spikeMultiplier = Number(process.env.SPIKE ?? 5);
const bytesPerWrite = Number(process.env.BYTES_PER_WRITE ?? 512);
const singleServerRps = Number(process.env.SERVER_RPS ?? 200);

const SECONDS_PER_DAY = 86_400;
const DAYS_3_YEARS = 365 * 3;

const totalReqPerDay = dau * reqPerUserPerDay;
const avgQps = totalReqPerDay / SECONDS_PER_DAY;
const peakQps = avgQps * spikeMultiplier;
const peakWritesPerSec = peakQps * writeRatio;
const peakReadsPerSec = peakQps * (1 - writeRatio);

const writesPerDay = totalReqPerDay * writeRatio;
const storage3YearsMB = (writesPerDay * bytesPerWrite * DAYS_3_YEARS) / (1024 * 1024);
const storage3YearsGB = storage3YearsMB / 1024;

const utilizationPct = (peakQps / singleServerRps) * 100;

let verdict = '1 VPS du tai thoai mai (chua can tach phuc tap)';
if (utilizationPct &gt;= 100) {
  verdict = 'QUA TAI LUC DINH -&gt; se sap neu chi chay 1 server khong cache/hang cho';
} else if (utilizationPct &gt;= 60) {
  verdict = 'SAT NGUONG -&gt; nen them cache + gioi han tan suat truoc khi mo rong';
}

console.log('=== UOC LUONG TAI &amp; DUNG LUONG (GIA DINH -&gt; QUYET DINH) ===');
console.log(&#96;Gia dinh: DAU = &#36;{dau.toLocaleString('en-US')} | &#36;{reqPerUserPerDay} req/nguoi/ngay | he so dinh = x&#36;{spikeMultiplier}&#96;);
console.log(&#96;Gia dinh: ti le ghi = &#36;{(writeRatio * 100).toFixed(0)}% | &#36;{bytesPerWrite} B/ban ghi | cong suat 1 server gia dinh = &#36;{singleServerRps} req/s&#96;);
console.log('------------------------------------------------------------');
console.log(&#96;Tong request/ngay : &#36;{totalReqPerDay.toLocaleString('en-US')} req&#96;);
console.log(&#96;QPS trung binh    : &#36;{avgQps.toFixed(2)} req/s  (= &#36;{totalReqPerDay.toLocaleString('en-US')} / 86,400)&#96;);
console.log(&#96;QPS dinh (peak)   : &#36;{peakQps.toFixed(2)} req/s  (doc ~&#36;{peakReadsPerSec.toFixed(1)}/s, ghi ~&#36;{peakWritesPerSec.toFixed(1)}/s)&#96;);
console.log(&#96;Dung luong 3 nam  : &#36;{storage3YearsMB.toFixed(1)} MB (~&#36;{storage3YearsGB.toFixed(2)} GB, chua tinh chi muc &amp; backup)&#96;);
console.log(&#96;Tai dinh / 1 VPS  : &#36;{utilizationPct.toFixed(1)}% cong suat gia dinh (&#36;{singleServerRps} req/s)&#96;);
console.log(&#96;Ket luan          : &#36;{verdict}&#96;);</code></pre>
<pre><code class="language-bash">node chay/sysd-0-8-bat-dau-tai-day/01-uoc-luong-tai.mjs</code></pre>
<div class="out">=== UOC LUONG TAI &amp; DUNG LUONG (GIA DINH -&gt; QUYET DINH) ===
Gia dinh: DAU = 5,000 | 40 req/nguoi/ngay | he so dinh = x5
Gia dinh: ti le ghi = 10% | 512 B/ban ghi | cong suat 1 server gia dinh = 200 req/s
------------------------------------------------------------
Tong request/ngay : 200,000 req
QPS trung binh    : 2.31 req/s  (= 200,000 / 86,400)
QPS dinh (peak)   : 11.57 req/s  (doc ~10.4/s, ghi ~1.2/s)
Dung luong 3 nam  : 10693.4 MB (~10.44 GB, chua tinh chi muc &amp; backup)
Tai dinh / 1 VPS  : 5.8% cong suat gia dinh (200 req/s)
Ket luan          : 1 VPS du tai thoai mai (chua can tach phuc tap)</div>
<p>At one campus (5,000 DAU, peak ×5), peak load is <strong>11.57 req/s</strong> — only <strong>5.8%</strong> of our assumed single-server budget. Splitting this into microservices would waste weeks for zero gain. Now change only two environment variables to simulate expanding to 10 campuses of the same size — or 50 campuses averaging 1,000 DAU each ⇒ total <code>DAU=50000</code> — during an opening-minute rush where everyone clicks at once (<code>DAU=50000 SPIKE=30</code>):</p>
<pre><code class="language-bash">DAU=50000 SPIKE=30 node chay/sysd-0-8-bat-dau-tai-day/01-uoc-luong-tai.mjs</code></pre>
<div class="out">=== UOC LUONG TAI &amp; DUNG LUONG (GIA DINH -&gt; QUYET DINH) ===
Gia dinh: DAU = 50,000 | 40 req/nguoi/ngay | he so dinh = x30
Gia dinh: ti le ghi = 10% | 512 B/ban ghi | cong suat 1 server gia dinh = 200 req/s
------------------------------------------------------------
Tong request/ngay : 2,000,000 req
QPS trung binh    : 23.15 req/s  (= 2,000,000 / 86,400)
QPS dinh (peak)   : 694.44 req/s  (doc ~625.0/s, ghi ~69.4/s)
Dung luong 3 nam  : 106933.6 MB (~104.43 GB, chua tinh chi muc &amp; backup)
Tai dinh / 1 VPS  : 347.2% cong suat gia dinh (200 req/s)
Ket luan          : QUA TAI LUC DINH -&gt; se sap neu chi chay 1 server khong cache/hang cho</div>
<p>Look closely at those two lines: <strong>23.15 req/s average</strong> looks effortlessly tiny, yet <strong>694.44 req/s peak</strong> hits <strong>347.2%</strong> of a single server. That single gap explains why teams who estimate by daily average are shocked when launch day explodes.</p>

<p><strong>Demo 2 — Watch a launch collapse (and two fixes) in a discrete-event simulation:</strong> Save the complete script below as <code>chay/sysd-0-8-bat-dau-tai-day/02-mo-phong-sap-ra-mat.mjs</code> and run it. It sends the exact same 60-second traffic wave (20 seconds of 120 req/s launch burst followed by 40 seconds of 20 req/s normal load, 3,173 total requests, default 5-second client timeout) into three architectures, and compares <strong>Little's Law</strong> (<code>L = λ × W</code> for averages) with a deterministic FIFO queue cap plus monthly SLO downtime budgets. In the output below, <strong>p50</strong> (median), <strong>p95</strong>, and <strong>p99</strong> are latency percentiles — the time thresholds within which 50%, 95%, and 99% of successful requests finish; engineers watch p95/p99 ("tail latency") because averages hide the slowest 1–5% of users who experience freezes:</p>
<pre><code class="language-javascript"><span class="tok-comment">// 02-mo-phong-sap-ra-mat.mjs</span>
<span class="tok-comment">// Discrete-event simulation of a 20-second launch burst comparing 3 designs</span>
<span class="tok-comment">// under the SAME traffic wave, plus Little's Law &amp; FIFO queue cap checks.</span>

function createRng(seed) {
  let s = seed &gt;&gt;&gt; 0;
  return () =&gt; {
    s = (1664525 * s + 1013904223) &gt;&gt;&gt; 0;
    return s / 0x100000000;
  };
}

<span class="tok-comment">// Generate arrival timestamps (ms): 20s burst (120 req/s) + 40s normal (20 req/s)</span>
function generateArrivals(seed) {
  const rand = createRng(seed);
  const arrivals = [];
  let t = 0;
  while (t &lt; 60_000) {
    const ratePerSec = t &lt; 20_000 ? 120 : 20;
    const meanGapMs = 1000 / ratePerSec;
    const u = Math.max(rand(), 1e-9);
    t += -Math.log(u) * meanGapMs;
    if (t &lt; 60_000) arrivals.push(t);
  }
  return arrivals;
}

function percentile(sorted, p) {
  if (sorted.length === 0) return 0;
  const idx = Math.min(sorted.length - 1, Math.floor((p / 100) * sorted.length));
  return sorted[idx];
}

function simulate({ name, arrivals, servers, serviceMs, maxQueue, clientTimeoutMs }) {
  const freeAt = new Array(servers).fill(0);
  const pendingEnds = [];
  let ok = 0, timedOut = 0, rejected = 0, wastedWorkMs = 0;
  const okLatencies = [];

  for (const arrival of arrivals) {
    let activeCount = 0;
    for (let i = 0; i &lt; pendingEnds.length; i++) {
      if (pendingEnds[i] &gt; arrival) activeCount++;
    }
    if (pendingEnds.length &gt; 5000 &amp;&amp; activeCount &lt; pendingEnds.length / 2) {
      let writeIdx = 0;
      for (let i = 0; i &lt; pendingEnds.length; i++) {
        if (pendingEnds[i] &gt; arrival) pendingEnds[writeIdx++] = pendingEnds[i];
      }
      pendingEnds.length = writeIdx;
    }

    const queued = Math.max(0, activeCount - servers);
    if (maxQueue !== Infinity &amp;&amp; queued &gt;= maxQueue) {
      rejected++; <span class="tok-comment">// Fast-fail 429 or divert to virtual waiting room</span>
      continue;
    }

    let best = 0;
    for (let i = 1; i &lt; servers; i++) {
      if (freeAt[i] &lt; freeAt[best]) best = i;
    }
    const start = Math.max(arrival, freeAt[best]);
    const finish = start + serviceMs;
    freeAt[best] = finish;
    pendingEnds.push(finish);

    const totalLatency = finish - arrival;
    if (totalLatency &gt; clientTimeoutMs) {
      timedOut++;
      wastedWorkMs += serviceMs; <span class="tok-comment">// Server still burned CPU after user gave up</span>
    } else {
      ok++;
      okLatencies.push(totalLatency);
    }
  }

  okLatencies.sort((a, b) =&gt; a - b);
  return {
    name,
    total: arrivals.length,
    ok,
    timedOut,
    rejected,
    p50: percentile(okLatencies, 50),
    p99: percentile(okLatencies, 99),
    wastedSec: wastedWorkMs / 1000,
  };
}

const arrivals = generateArrivals(20261201);
const scenarios = [
  { name: 'A. Ngay tho (1 server 40 req/s, khong gioi han hang doi)', servers: 1, serviceMs: 25, maxQueue: Infinity, clientTimeoutMs: 5000 },
  { name: 'B. Phong cho / chan cua (1 server 40 req/s, tran hang doi 120)', servers: 1, serviceMs: 25, maxQueue: 120, clientTimeoutMs: 5000 },
  { name: 'C. Mo rong ngang + tach viec nang (3 server x 45 req/s = 135 req/s)', servers: 3, serviceMs: 1000 / 45, maxQueue: 120, clientTimeoutMs: 5000 },
];

console.log('=== MO PHONG CU SOC RA MAT (60s: 20s bung no 120 req/s + 40s 20 req/s) ===');
console.log(&#96;Tong so request gui den: &#36;{arrivals.length} | Client timeout mac dinh: &#36;{scenarios[0].clientTimeoutMs.toLocaleString('en-US')} ms&#96;);
console.log('');

for (const sc of scenarios) {
  const r = simulate({ ...sc, arrivals });
  const okPct = ((r.ok / r.total) * 100).toFixed(1);
  const toPct = ((r.timedOut / r.total) * 100).toFixed(1);
  const rejPct = ((r.rejected / r.total) * 100).toFixed(1);
  console.log(r.name);
  console.log(&#96;  Thanh cong : &#36;{r.ok} (&#36;{okPct}%) | Timeout (&gt;&#36;{sc.clientTimeoutMs / 1000}s): &#36;{r.timedOut} (&#36;{toPct}%) | Tu choi som (429/phong cho): &#36;{r.rejected} (&#36;{rejPct}%)&#96;);
  console.log(&#96;  Do tre OK  : p50 = &#36;{r.p50.toFixed(0)} ms | p99 = &#36;{r.p99.toFixed(0)} ms | Cong CPU bo phi cho timeout: &#36;{r.wastedSec.toFixed(1)}s&#96;);
}

<span class="tok-comment">// Little's Law (averages) &amp; FIFO queue drain cap + SLO error budget</span>
console.log('');
console.log('=== DINH LUAT LITTLE (TRUNG BINH) &amp; TRAN HANG DOI FIFO + NGAN SACH SLO ===');
const mu = 40; <span class="tok-comment">// service capacity 40 req/s (fixed 25 ms/req)</span>
const maxWaitSec = 3; <span class="tok-comment">// cap maximum queue wait at &lt;= 3s</span>
const maxQueueCap = mu * maxWaitSec;
const maxTotalMs = maxQueueCap * 25 + 25;
console.log(&#96;Dinh luat Little (L = lambda * W, gia tri trung binh): khi bao hoa va chan du o cua, lambda_nhan = mu = &#36;{mu} req/s.&#96;);
console.log(&#96;Voi xu ly co dinh 25 ms, tran hang doi FIFO maxQueue = mu * maxWait = &#36;{mu} * &#36;{maxWaitSec} = &#36;{maxQueueCap} req (cho &lt;= 3,000 ms, tong tre &lt;= &#36;{maxTotalMs.toLocaleString('en-US')} ms &lt; 5,000 ms).&#96;);

const minsIn30Days = 30 * 24 * 60;
for (const slo of [99, 99.9, 99.99]) {
  const allowedMin = minsIn30Days * (1 - slo / 100);
  console.log(&#96;SLO &#36;{slo.toFixed(2).padStart(5, ' ')}% / thang 30 ngay (43,200 phut) -&gt; duoc phep gian doan toi da: &#36;{allowedMin.toFixed(2)} phut&#96;);
}</code></pre>
<pre><code class="language-bash">node chay/sysd-0-8-bat-dau-tai-day/02-mo-phong-sap-ra-mat.mjs</code></pre>
<div class="out">=== MO PHONG CU SOC RA MAT (60s: 20s bung no 120 req/s + 40s 20 req/s) ===
Tong so request gui den: 3173 | Client timeout mac dinh: 5,000 ms

A. Ngay tho (1 server 40 req/s, khong gioi han hang doi)
  Thanh cong : 305 (9.6%) | Timeout (&gt;5s): 2868 (90.4%) | Tu choi som (429/phong cho): 0 (0.0%)
  Do tre OK  : p50 = 2404 ms | p99 = 4934 ms | Cong CPU bo phi cho timeout: 71.7s
B. Phong cho / chan cua (1 server 40 req/s, tran hang doi 120)
  Thanh cong : 1733 (54.6%) | Timeout (&gt;5s): 0 (0.0%) | Tu choi som (429/phong cho): 1440 (45.4%)
  Do tre OK  : p50 = 1761 ms | p99 = 3025 ms | Cong CPU bo phi cho timeout: 0.0s
C. Mo rong ngang + tach viec nang (3 server x 45 req/s = 135 req/s)
  Thanh cong : 3173 (100.0%) | Timeout (&gt;5s): 0 (0.0%) | Tu choi som (429/phong cho): 0 (0.0%)
  Do tre OK  : p50 = 27 ms | p99 = 149 ms | Cong CPU bo phi cho timeout: 0.0s

=== DINH LUAT LITTLE (TRUNG BINH) &amp; TRAN HANG DOI FIFO + NGAN SACH SLO ===
Dinh luat Little (L = lambda * W, gia tri trung binh): khi bao hoa va chan du o cua, lambda_nhan = mu = 40 req/s.
Voi xu ly co dinh 25 ms, tran hang doi FIFO maxQueue = mu * maxWait = 40 * 3 = 120 req (cho &lt;= 3,000 ms, tong tre &lt;= 3,025 ms &lt; 5,000 ms).
SLO 99.00% / thang 30 ngay (43,200 phut) -&gt; duoc phep gian doan toi da: 432.00 phut
SLO 99.90% / thang 30 ngay (43,200 phut) -&gt; duoc phep gian doan toi da: 43.20 phut
SLO 99.99% / thang 30 ngay (43,200 phut) -&gt; duoc phep gian doan toi da: 4.32 phut</div>
<p>Read Scenario A vs Scenario B twice — this is one of the most important insights in backend engineering. Both use the <strong>exact same single server (service capacity μ = 40 req/s, fixed 25 ms per request)</strong>. Without a queue cap (A), the backlog swells past the 5-second timeout; the server spends <strong>71.7 seconds</strong> computing responses for users whose browsers already gave up, so only <strong>305 requests (9.6%)</strong> succeed. By contrast, notice how queueing math works in Scenario B: <strong>Little's Law</strong> (<code>L = λ × W</code>) relates <em>averages</em> — once the server is 100% saturated and excess traffic is rejected at the door, the admitted arrival rate equals service capacity (<code>λ_admitted = μ = 40 req/s</code>), so average wait grows linearly with queue length. Because each request here takes a fixed <code>25 ms</code>, capping the FIFO queue at <code>maxQueue = μ × maxWait = 40 × 3 = 120</code> slots guarantees max queue wait <code>&lt;= 3,000 ms</code> and total p99 latency of <code>3,025 ms</code> (including the <code>25 ms</code> service time) — safely under the 5-second timeout (whereas even <code>maxQueue = 200</code> reaches <code>5,025 ms &gt; 5,000 ms</code> and already triggers timeouts). That single cap raises successful users nearly sixfold to <strong>1,733 (54.6%)</strong> with <strong>zero timeouts</strong> and <strong>0.0s wasted CPU</strong>, while the remaining 1,440 get an immediate, honest "waiting room / retry shortly" response. Add horizontal scaling plus offloading slow work (C), and all <strong>3,173 requests (100.0%)</strong> finish with p99 at <strong>149 ms</strong>.</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Edge &amp; Admission</span><span class="lz-v">CDN for static/media bytes, rate limiting, and virtual waiting rooms cap queue depth before requests hit your app servers.</span></div>
  <div class="lz-layer"><span class="lz-k">Stateless App &amp; Async</span><span class="lz-v">Multiple interchangeable app instances behind a load balancer; slow work (email, video transcoding, AI calls) exits to background queues.</span></div>
  <div class="lz-layer"><span class="lz-k">Cache &amp; Data Tier</span><span class="lz-v">Redis serves hot reads; PostgreSQL stays protected by indexes, connection pooling, read replicas, and atomic constraints.</span></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — designing for daily average traffic or over-engineering for your resume.</strong> Two opposite mistakes ruin systems. Mistake 1: dividing daily requests by 86,400 and concluding "23 req/s is tiny" while ignoring a 30× opening-minute burst. Mistake 2: seeing a 5.8%-utilization campus app and immediately adding Kafka, five microservices, and Kubernetes — paying 5× operational complexity and network failure modes before you even have a bottleneck. Always let peak measurements and explicit assumptions drive the next component you add.</p></div>

<div class="callout warn"><p><strong>What if…?</strong> (1) <em>"What if my SWP391 project only has 50 test users — is system design overkill?"</em> Not at all: system design is what lets you prove with numbers why one VPS is the right choice today, design a clean schema that prevents double-booking during the demo, isolate test keys from production, and confidently answer the defense panel when they ask "what breaks first at 50 universities?". (2) <em>"What if launch-day traffic is 20× higher than expected and we cannot add servers in time?"</em> Admission control (Scenario B) keeps the core flow alive for admitted users instead of letting unbounded queues turn the entire site into a 90% timeout spiral.</p></div>

<h3>How this course fits with neighboring courses, prerequisites, careers, and real-world systems</h3>
<p>Before diving into Chapter 1, see the full arc of <strong>System Design in Practice</strong> from Section 0 to Chapter 13 so you know how every chapter builds toward your capstone:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Sec 0 – Ch 1</span><span class="lz-t">Requirements, estimates &amp; cost</span><span class="lz-d">Turn vague ideas into peak QPS, bottlenecks, VPS vs cloud cost models, and SLO error budgets.</span></div>
  <div class="lz-step"><span class="lz-k">Chapter 2</span><span class="lz-t">1 VPS → 1 million users</span><span class="lz-d">Upgrade step-by-step: split DB, CDN/R2, stateless + load balancer, cache/replicas/queues, sharding and cells.</span></div>
  <div class="lz-step"><span class="lz-k">Chapter 3</span><span class="lz-t">Building blocks &amp; trade-offs</span><span class="lz-d">Pick databases, cache patterns, queues/logs/pub-sub, object storage, and ID generators by measured trade-offs.</span></div>
  <div class="lz-step"><span class="lz-k">Chapters 4–11</span><span class="lz-t">10 real case studies</span><span class="lz-d">Design URL shortener, rate limiter, feed/notifications, chat, payments, ticketing, search/leaderboards, and video down to schemas, failure modes, and cost.</span></div>
  <div class="lz-step"><span class="lz-k">Chapters 12–13</span><span class="lz-t">Design docs, ADRs &amp; LabFlow AI</span><span class="lz-d">Write production design docs and ADRs, weigh monolith vs microservices, and assemble &amp; defend the LabFlow AI capstone.</span></div>
</div>

<p>Next, place this course accurately alongside sister courses on the platform so you know what to learn here and where to go deeper:</p>

<table>
  <thead>
    <tr><th>Course on this platform</th><th>Core focus</th><th>How System Design in Practice differs</th></tr>
  </thead>
  <tbody>
    <tr><td><a href="/courses/api-design">API &amp; System Design</a></td><td>HTTP contracts, REST resources, status codes, and the 45-minute API interview drill.</td><td>Moves beyond API contracts into end-to-end architecture, database schemas, cost tables, failure modes, and runnable scale prototypes.</td></tr>
    <tr><td><a href="/courses/interview-prep">IT Interview Prep</a></td><td>CVs, behavioral STAR stories, and junior interview expectations (<a href="/courses/interview-prep/learn?lessonSlug=pv-7-3-system-design">Lesson 7.3</a>).</td><td>Teaches how to actually build, estimate, cost, and operate 10 classic production systems — not just talk through a 4-step script.</td></tr>
    <tr><td><a href="/courses/distributed-systems">Distributed Systems</a></td><td>Formal theory: failure models, consensus, clocks, replication, and consistency guarantees.</td><td>Applies those properties to concrete product designs and trade-offs; study alongside or right after for deeper theory.</td></tr>
    <tr><td><a href="/courses/software-architecture">Software Architecture</a></td><td>Code-level architecture styles, C4 diagrams, arc42, and full ADR governance.</td><td>Zooms out to infrastructure, data flow, traffic spikes, and cost across services; connects at Chapter 12 (<a href="/courses/system-design/learn?lessonSlug=sysd-12-2-adr">Lesson 12.2</a>).</td></tr>
    <tr><td><a href="/courses/performance-load-testing">Performance &amp; Load Testing</a></td><td>Running k6 load tests, reading p95/p99 curves, and profiling bottlenecks.</td><td>Uses load measurements as inputs to architectural decisions (caching, queues, replicas, admission control).</td></tr>
    <tr><td><a href="/courses/cloud-architecture">Cloud Architecture</a></td><td>Multi-account cloud networking, IAM boundaries, disaster recovery, and cloud services.</td><td>Stays vendor-neutral on core building blocks and cost math (including VPS vs managed cloud) before cloud-specific specialization.</td></tr>
  </tbody>
</table>

<p><strong>Prerequisites (self-contained from day one):</strong> You get the most out of this course if you have already built and deployed at least one web application with a database — for example via <a href="/courses/nodejs">Node.js</a> (or <a href="/courses/spring-boot">Spring Boot</a>), <a href="/courses/postgresql">PostgreSQL</a>, <a href="/courses/redis">Redis</a>, <a href="/courses/background-jobs">Queues &amp; Background Jobs</a>, <a href="/courses/docker">Docker</a>, and <a href="/courses/deploy-vps">Deploy VPS</a>. Having read <a href="/courses/api-design">API &amp; System Design</a>, <a href="/courses/object-storage">Object Storage (Cloudflare R2)</a>, and <a href="/courses/networking-for-developers">Networking for Developers</a> helps, though every concept used here is explained briefly right where it appears.</p>

<p><strong>What you can do after finishing — and where it leads in your career:</strong> You will be able to estimate peak QPS, multi-year storage, and monthly cost before writing code; choose between a single VPS, read replicas, queues, caches, and sharding with explicit trade-offs; design ten real-world systems down to SQL schemas and failure recovery; write concise design docs and ADRs; and defend your capstone architecture in class or interviews. These are the exact skills tested as you grow from <strong>Backend / Full-stack Engineer</strong> (intern/fresher explaining your own stack) → <strong>Mid/Senior Backend Engineer</strong> (system design interview round &amp; owning service design docs) → <strong>Tech Lead</strong> → <strong>Solution Architect</strong>.</p>

<p><strong>How large engineering organizations apply these exact ideas (official sources):</strong></p>
<ul>
  <li><strong>Discord:</strong> Documented on its official engineering blog how growing message volume drove two major storage migrations — from MongoDB to Cassandra (<em>How Discord Stores Billions of Messages</em>, 2017) and later to ScyllaDB (<em>How Discord Stores Trillions of Messages</em>, 2023) to tame tail latency and operational toil (explored in <a href="/courses/system-design/learn?lessonSlug=sysd-7-3-luu-tru">Lesson 7.3</a>).</li>
  <li><strong>Stripe:</strong> Published its official engineering design for <em>idempotency keys</em> so payment retries over flaky networks never double-charge a customer (explored in <a href="/courses/system-design/learn?lessonSlug=sysd-8-3-nhat-quan">Lesson 8.3</a>).</li>
  <li><strong>Amazon / AWS:</strong> Shares real operational design patterns in the <em>AWS Builders' Library</em> and formalizes <em>Cell-Based Architecture</em> in its Well-Architected whitepaper to limit the blast radius of any single failure (explored in <a href="/courses/system-design/learn?lessonSlug=sysd-2-5-shard-multiregion">Lesson 2.5</a>).</li>
  <li><strong>Google:</strong> Codified SLI (Service Level Indicator — measured quality metrics such as p99 latency or error rate), SLO (Service Level Objective — target threshold for an SLI), and error budgets in <em>Site Reliability Engineering</em> (2016, free at <code>sre.google</code>) so teams balance feature velocity against reliability with math instead of arguments (explored in <a href="/courses/system-design/learn?lessonSlug=sysd-1-4-slo-budget">Lesson 1.4</a>).</li>
  <li><strong>Cloudflare:</strong> Built <em>Cloudflare Waiting Room</em> to absorb flash-sale surges at the network edge and <em>Cloudflare R2</em> with zero egress fees to change the economics of serving media (see <a href="/courses/object-storage/learn?lessonSlug=os-2-1-egress">Object Storage 2.1</a> and <a href="/courses/system-design/learn?lessonSlug=sysd-9-3-hang-cho">Lesson 9.3</a>).</li>
</ul>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Study before (foundations)</div><div class="lz-nsub"><a href="/courses/nodejs">Node.js</a> or <a href="/courses/spring-boot">Spring Boot</a> · <a href="/courses/postgresql">PostgreSQL</a> · <a href="/courses/redis">Redis</a> · <a href="/courses/background-jobs">Queues &amp; Background Jobs</a> · <a href="/courses/docker">Docker</a> · <a href="/courses/deploy-vps">Deploy VPS</a> · <a href="/courses/api-design">API &amp; System Design</a></div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Study alongside (deepeners)</div><div class="lz-nsub"><a href="/courses/distributed-systems">Distributed Systems</a> · <a href="/courses/software-architecture">Software Architecture</a> · <a href="/courses/performance-load-testing">Performance &amp; Load Testing</a> · <a href="/courses/object-storage">Object Storage</a> · <a href="/courses/observability-monitoring">Observability &amp; Monitoring</a></div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Study after (scale &amp; ops specialization)</div><div class="lz-nsub"><a href="/courses/cloud-architecture">Cloud Architecture</a> · <a href="/courses/kubernetes">Kubernetes</a> · <a href="/courses/incident-response">Incident Response</a> · <a href="/courses/ddos-protection">DDoS Protection</a></div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Full career roadmaps on this site</div><div class="lz-nsub"><a href="/roadmap/system-design">/roadmap/system-design</a> · <a href="/roadmap/backend">/roadmap/backend</a> · <a href="/roadmap/software-architect">/roadmap/software-architect</a> · <a href="/roadmap/cloud-architect">/roadmap/cloud-architect</a></div></div></div>
</div>

<h3>Your course-long project: LabFlow AI at scale (and 5 alternatives to pick from)</h3>
<p>Reading architecture diagrams without applying them fades in a week. Throughout this course, you will evolve one system from Chapter 0 to Chapter 13: at the end of every chapter, the <strong>🛠 Project Milestone</strong> asks you to submit a concrete design document (estimation sheet, schema, failure plan, cost table) for one subsystem plus a small runnable prototype. In <a href="/courses/system-design/learn?lessonSlug=sysd-13-1-yeu-cau">Chapter 13</a>, you assemble the full architecture, write three ADRs, and defend it like a real design review.</p>
<p>Our reference project is <strong>LabFlow AI at multi-university scale</strong> (expanding a student lab-management app — room booking, equipment lending, IoT sensor ingestion, AI assistant, notifications, group chat, fee payments, document search, and lab video uploads — to serve 50 campuses). Pick the default track or one of the alternatives below:</p>

<div class="kv-grid">
  <div class="kv"><span class="k">1. LabFlow AI at scale (Default)</span><span class="v">Multi-campus lab room booking without double-booking, IoT sensor ingestion, equipment checkout, notifications, chat, search, lab video delivery, and capped AI assistant.</span></div>
  <div class="kv"><span class="k">2. Learning &amp; student social platform</span><span class="v">Scale a platform like cuongthai.com beyond one VPS: courses, adaptive HLS video on R2/CDN, social feed, real-time notifications, and a double-entry points wallet.</span></div>
  <div class="kv"><span class="k">3. Event ticketing &amp; clinic booking</span><span class="v">Flash-sale ticket drops or specialist appointment slots with timed holds, virtual waiting rooms, atomic seat locking, and webhook-safe payments.</span></div>
  <div class="kv"><span class="k">4. Peak-hour food delivery &amp; table booking</span><span class="v">Order state machine, real-time rider/kitchen tracking, surge protection during lunch/dinner peaks, and store search with typeahead.</span></div>
  <div class="kv"><span class="k">5. URL shortener &amp; multi-tenant file sharing</span><span class="v">Edge-cached short links surviving viral spikes, direct-to-R2/S3 multipart uploads, async click analytics, and distributed rate limits.</span></div>
  <div class="kv"><span class="k">6. Custom topic (Your own system)</span><span class="v">Bring your SWP391 project, graduation thesis, or personal product — as long as it has at least one read-heavy path, one contentious write path (money/seats/inventory), and one slow background job.</span></div>
</div>

<div class="callout ok"><p><strong>Register your capstone project topic now:</strong> Before moving to Lesson 0.9 and Lab 0, write down your chosen topic, target user base, three core user flows, and the single worst failure that must never happen. Every chapter milestone will build directly on that sheet.</p></div>

<h3>How teams do this at work</h3>
<p>In real engineering teams, system design is rarely a solo whiteboard performance — it is a collaborative, written process built to catch expensive mistakes cheaply:</p>
<ul>
  <li><strong>Write a short Design Doc before coding:</strong> Typically 2–5 pages covering context, goals, non-goals, traffic/cost estimates, API &amp; schema sketch, alternatives rejected (and why), rollout plan, and rollback plan (practiced in <a href="/courses/system-design/learn?lessonSlug=sysd-12-1-design-doc">Lesson 12.1</a>).</li>
  <li><strong>Hold a Design Review:</strong> Peers and senior engineers poke holes in your failure paths ("what if Redis dies?", "what if the webhook arrives twice?") while changing the design costs five lines of text instead of three weeks of refactoring.</li>
  <li><strong>Record ADRs (Architecture Decision Records):</strong> Short, immutable notes capturing <em>why</em> a major choice was made (for example, why cuongthai.com builds Docker images on a home machine rather than on the VPS) so future teammates do not blindly undo a hard-won fix.</li>
  <li><strong>Estimate cost before asking for budget:</strong> Compute VPS/cloud compute, database storage, egress bandwidth, and third-party API spend per 1,000 users up front so finance and leadership see the trade-off clearly.</li>
  <li><strong>Rehearse spikes and rollbacks before launch:</strong> Run realistic load tests against staging, verify smoke tests, set alert thresholds, and keep a tested one-step rollback ready for launch day.</li>
</ul>

<h3>What interviewers will ask</h3>
<ul>
  <li><strong>Intern / Fresher — "Your project runs on one VPS. How do you know when one VPS is no longer enough?"</strong>
    <br /><em>Sample answer:</em> "I measure real bottleneck metrics under peak load instead of guessing: p95/p99 latency, CPU saturation, RAM headroom, disk free space, and PostgreSQL connection pool wait time. If peak load sits at 6% of single-node capacity, one VPS with automated backups is the right architecture; when a measured resource nears saturation — such as database connections or memory during bursts — I separate the database or add caching first."
    <br /><em>Follow-up "why":</em> "Why add caching or split the database before jumping straight to microservices?" (Because network boundaries add latency and failure modes, whereas indexing, caching, and DB separation solve the measured bottleneck with far less operational overhead.)
    <br /><em>Common mistake:</em> Saying "when we reach 10,000 users" without tying user count to peak QPS, request cost, or a measured bottleneck.</li>
  <li><strong>1–2 years — "Our registration page crashes in the first five minutes of opening even though daily traffic is low. How would you fix it?"</strong>
    <br /><em>Sample answer:</em> "Daily average hides the opening burst. First, I cap in-flight concurrency at the edge or gateway using a virtual waiting room or bounded queue sized from service capacity and latency budget (guided by Little's Law for averages and FIFO drain bounds) so admitted users finish below timeout instead of burning CPU on timed-out requests. Second, I cache static/read-heavy catalog pages at the CDN/Redis and push slow side effects like emails to a background queue."
    <br /><em>Follow-up "why":</em> "Why reject or queue excess requests early instead of letting everyone sit in the app server queue?" (As our simulation showed, an unbounded queue lets wait time exceed client timeouts, collapsing success rate below 10% while wasting CPU on abandoned requests.)
    <br /><em>Common mistake:</em> Only saying "auto-scale the web servers" — auto-scaling often reacts too slowly for a 60-second spike and still melts the shared database underneath.</li>
  <li><strong>1–2 years — "We are a four-person team starting a new product. Should we build microservices from day one so we can scale later?"</strong>
    <br /><em>Sample answer:</em> "No. With four engineers, microservices introduce distributed transactions, cross-service debugging, deployment pipelines, and network retries before we even have product-market fit. I would build a modular monolith with clean internal boundaries and clear table ownership, then extract only the specific hotspot that later proves it needs independent scaling."
    <br /><em>Follow-up "why":</em> "What discipline inside a monolith keeps extraction possible later?" (Avoid joining across unrelated domain tables freely, keep shared state explicit, and enforce module interfaces.)
    <br /><em>Common mistake:</em> Treating microservices as a synonym for "modern and scalable" without mentioning team size or operational cost.</li>
  <li><strong>3+ years — "Tomorrow we launch a major campaign that might bring 10× expected traffic, and we cannot provision new database hardware in time. What is your plan?"</strong>
    <br /><em>Sample answer:</em> "Protect the critical write path and degrade gracefully: put static pages and hot read endpoints behind CDN/short-TTL cache, enable edge rate limiting and a waiting room to cap peak write concurrency to what the current database safely sustains, disable non-essential heavy background jobs (or shed non-critical features), verify kill-switches and alerts, and rehearse a clean rollback before opening."
    <br /><em>Follow-up "why":</em> "How do you decide which features to shed first?" (By mapping business priority and SLOs: keep checkout/booking intact while temporarily turning off analytics, recommendations, or heavy exports.)
    <br /><em>Common mistake:</em> Focusing purely on code optimizations on launch eve while ignoring load shedding, degraded modes, and operational guardrails.</li>
</ul>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Save the full <code>01-uoc-luong-tai.mjs</code> script above into <code>chay/sysd-0-8-bat-dau-tai-day/01-uoc-luong-tai.mjs</code> (or your working folder), run it with default settings, then run it again with <code>DAU=50000 SPIKE=30</code>. Compare average QPS vs peak QPS and note why the verdict flips from 5.8% to 347.2%.</li>
<li>Run <code>01-uoc-luong-tai.mjs</code> a third time using your own assumptions (<code>DAU</code>, <code>REQ_PER_USER</code>, <code>SPIKE</code>, <code>SERVER_RPS</code>) for the capstone topic you picked above.</li>
<li>Save and run the full <code>02-mo-phong-sap-ra-mat.mjs</code> script. Then open the file and edit Scenario B inside the <code>scenarios</code> array: first change <code>maxQueue</code> from <code>120</code> to <code>400</code> and re-run — Little's Law still holds (wait climbs toward 10 seconds), but the queue now <strong>exceeds the client's 5-second timeout budget</strong>, so <code>Timeout (&gt;5s)</code> jumps from <code>0</code> to <code>1103 (34.8%)</code> and wasted CPU rises from <code>0.0s</code> to <code>27.6s</code>. Next restore <code>maxQueue: 120</code> and lower <code>clientTimeoutMs</code> to <code>2000</code> — watch the label switch to <code>Timeout (&gt;2s)</code> and climb to <code>845 (26.6%)</code> (restore both values afterward).</li>
<li>Write a 5-to-7-line registration note for your capstone project: system name, target users, estimated peak QPS from step 2, and the single worst failure mode you must design against.</li>
</ol>
<p><strong>Done when:</strong> you have saved and run both scripts locally without error, recorded the peak QPS and 3-year storage estimate for your chosen capstone project, observed Scenario B's timeouts jump from <code>0</code> to <code>1103</code> when <code>maxQueue = 400</code> exceeds the 5-second client timeout budget (and to <code>845</code> at <code>clientTimeoutMs = 2000</code>), and written your 5-to-7-line project registration note.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">QPS (Queries Per Second)</span><span class="v">Number of requests a system receives or serves per second; always evaluate peak QPS, not just daily average.</span></div>
  <div class="kv"><span class="k">Latency percentiles (p50 / p95 / p99)</span><span class="v">Time thresholds within which 50% (median), 95%, and 99% of requests complete; p95/p99 catch slow "tail" experiences that averages hide.</span></div>
  <div class="kv"><span class="k">Flash-sale spike</span><span class="v">A sudden burst of concurrent traffic concentrated into seconds or minutes (ticket drops, course registration, major launches).</span></div>
  <div class="kv"><span class="k">Little's Law (L = λ × W)</span><span class="v">Average items in a stable system (L) equal the average arrival rate admitted into the system (λ) multiplied by average time spent in the system (W); at 100% saturation with excess rejected at the door, λ equals service capacity (μ).</span></div>
  <div class="kv"><span class="k">Admission control / Waiting room</span><span class="v">Limiting how many requests enter the system simultaneously so admitted work finishes within client timeouts instead of timing out everyone.</span></div>
  <div class="kv"><span class="k">Trade-off</span><span class="v">The deliberate exchange of one property for another (e.g., speed via caching vs slight staleness, or availability vs strict consistency).</span></div>
  <div class="kv"><span class="k">SLI &amp; SLO (Service Level Indicator / Objective)</span><span class="v">An SLI is a measured quality metric (such as p99 latency or error rate); an SLO is the measurable reliability target set on it (e.g., 99.9% monthly availability = 43.20 minutes of allowed downtime per 30-day month).</span></div>
  <div class="kv"><span class="k">Design doc &amp; ADR</span><span class="v">Written documents capturing a proposed system design (design doc) and the reasoning behind durable architectural choices (ADR).</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>System design is like scaling a kitchen from 10 to 10,000 meals/day: every pattern (cache, queue, load balancer, sharding, rate limiter) solves a concrete physical bottleneck and carries a price.</li>
  <li>Backend architectures evolved from mainframes → client-server → three-tier web → cloud (AWS S3/EC2 in 2006) → microservices and SRE practices — choose the simplest stage that matches your real load and team size.</li>
  <li>Collapsed launches (HealthCare.gov 2013, Ticketmaster Taylor Swift presale 2022, Twitter's early Fail Whale) and real single-VPS incidents on cuongthai.com share one root cause: designs that do not match real peak load or runtime constraints.</li>
  <li>Average QPS hides launch spikes (23.15 req/s average vs 694.44 req/s peak); capping FIFO queue depth within the client timeout budget (guided by service capacity and Little's Law) turns a 90.4% timeout collapse into 0% timeouts on the exact same server.</li>
  <li>This course goes beyond 45-minute interview scripts into schemas, cost models, failure plans, design docs, and runnable prototypes — anchored by your course-long capstone project.</li>
  <li>Register your capstone topic now so every chapter milestone builds directly toward your Chapter 13 defense.</li>
</ul>

<h3>📚 Essential references</h3>
<p><strong>Core books (reference shelf):</strong> <em>Designing Data-Intensive Applications</em> (Martin Kleppmann, 2017) for deep data-system fundamentals; <em>System Design Interview — An Insider's Guide</em>, Vol. 1 &amp; 2 (Alex Xu) used as a case-study catalog alongside this course's deeper engineering approach.</p>
<a class="link-card" href="https://sre.google/sre-book/table-of-contents/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Google — Site Reliability Engineering (free online book, 2016)</span><span class="lc-sub">The authoritative reference on SLOs, error budgets, load shedding, and handling cascading failures.</span></span>
</a>
<a class="link-card" href="https://github.com/donnemartin/system-design-primer" target="_blank" rel="noopener">
  <span class="lc-ico">🗺️</span>
  <span class="lc-body"><span class="lc-title">The System Design Primer (GitHub)</span><span class="lc-sub">A widely used open-source map of system design building blocks, trade-offs, and classic study topics.</span></span>
</a>
<a class="link-card" href="https://aws.amazon.com/builders-library/" target="_blank" rel="noopener">
  <span class="lc-ico">🏗️</span>
  <span class="lc-body"><span class="lc-title">Amazon Builders' Library</span><span class="lc-sub">Articles by Amazon engineers on timeouts, retries, backoff, overload protection, and operating distributed systems.</span></span>
</a>
<a class="link-card" href="https://discord.com/blog/how-discord-stores-trillions-of-messages" target="_blank" rel="noopener">
  <span class="lc-ico">💬</span>
  <span class="lc-body"><span class="lc-title">Discord Engineering — How Discord Stores Trillions of Messages (2023)</span><span class="lc-sub">Real-world case study of evolving database architecture from MongoDB → Cassandra → ScyllaDB as traffic grew.</span></span>
</a>
<a class="link-card" href="https://stripe.com/blog/idempotency" target="_blank" rel="noopener">
  <span class="lc-ico">💳</span>
  <span class="lc-body"><span class="lc-title">Stripe Engineering — Designing robust and predictable APIs with idempotency</span><span class="lc-sub">How Stripe prevents double charges when networks drop and clients retry payment requests.</span></span>
</a>
<a class="link-card" href="https://developers.cloudflare.com/waiting-room/" target="_blank" rel="noopener">
  <span class="lc-ico">🚦</span>
  <span class="lc-body"><span class="lc-title">Cloudflare Waiting Room Documentation</span><span class="lc-sub">Official docs showing how edge virtual waiting rooms absorb flash-sale spikes without melting origin servers.</span></span>
</a>
<a class="link-card" href="https://docs.aws.amazon.com/wellarchitected/latest/reducing-scope-of-impact-with-cell-based-architecture/reducing-scope-of-impact-with-cell-based-architecture.html" target="_blank" rel="noopener">
  <span class="lc-ico">🧱</span>
  <span class="lc-body"><span class="lc-title">AWS Well-Architected — Cell-Based Architecture</span><span class="lc-sub">Official AWS whitepaper on partitioning large systems into isolated cells to cap blast radius.</span></span>
</a>
<div class="note-ct"><p><strong>Next up:</strong> <a href="/courses/system-design/learn?lessonSlug=sysd-0-9-bat-dau-hoc-xong">Start here (2/2)</a> — how this course goes beyond interview drills, your weekly study plan, and how each chapter's design doc fits together.</p></div>
</div>

<div class="ml-vi">
<span class="eyebrow">Mục 0 · Bắt đầu tại đây (1/2) · System design thật ra là gì</span>
<h2>System design không phải là vẽ hộp — là ra quyết định có con số để hệ thống không sập khi tải thật ập tới</h2>
<p class="lead">Nếu bạn đã từng dựng và đưa lên mạng một ứng dụng web có cơ sở dữ liệu (CSDL), bạn thật ra <em>đã</em> có một thiết kế hệ thống — chỉ là có thể chưa viết nó thành giấy. Trong bài mở đầu này, bạn sẽ hiểu system design (thiết kế hệ thống) bằng hình ảnh đời thường, nắm lịch sử kiến trúc từ mainframe tới cloud và microservices, mổ xẻ những lần ra mắt sập nổi tiếng cùng sự cố thật trên cuongthai.com, tự tay chạy hai mô phỏng bằng Node.js chứng minh vì sao "tải trung bình" hay đánh lừa người thiết kế, và chọn đề tài dự án xuyên suốt khoá học.</p>
<p>Đây là phần 1 của cửa vào hai bài. Phần 2 (<a href="/courses/system-design/learn?lessonSlug=sysd-0-9-bat-dau-hoc-xong">Bắt đầu tại đây 2/2</a>) đi sâu vào khác biệt giữa khoá này với luyện phỏng vấn 45 phút, nhịp học hằng tuần để không nản, và cách gom từng chương thành hồ sơ thiết kế nộp được.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/api-design/learn?lessonSlug=api-11-1-khung">API &amp; System Design — 11.1 Khung trả lời phỏng vấn thiết kế API</a> và <a href="/courses/interview-prep/learn?lessonSlug=pv-7-3-system-design">Luyện phỏng vấn IT — 7.3 System design cho junior</a>: bạn đã nắm khung 4–5 bước nói trong 45 phút và cách vẽ hợp đồng API cơ bản. Khoá này không lặp lại khung phỏng vấn đó — ở đây bạn đi thẳng vào con số đo thật, thiết kế schema (lược đồ bảng), mô hình chi phí, sự cố thực tế và dựng thử chạy được trên máy.</p></div>

<h3>System design bằng lời đời thường: mở rộng một bếp ăn từ 10 lên 10.000 suất/ngày</h3>
<p>Tạm gác mọi thuật ngữ tiếng Anh sang một bên trong năm phút. Hãy hình dung bạn mở một bếp ăn nhỏ phục vụ <strong>10 suất/ngày</strong>. Một đầu bếp, một cái chảo, một tủ lạnh và một cuốn sổ ghi món. Mọi thứ chạy êm ru vì một người vừa nhặt rau, vừa xào nấu, vừa thu tiền vẫn kịp tốc độ khách tới. Lỡ bếp ga hết bình, bạn xin lỗi mười người bạn rồi nghỉ một tiếng là xong.</p>
<p>Giờ nhà trường đặt bếp của bạn phục vụ <strong>10.000 suất/ngày</strong> — và phần lớn sinh viên kéo tới ăn đúng khung 11:30–12:15. Nếu bạn chỉ bảo ông đầu bếp duy nhất đó "xào nhanh gấp nghìn lần đi", bếp sẽ vỡ trận ngay ngày đầu. Bạn buộc phải thiết kế lại cách vận hành: nấu sẵn những món bán chạy nhất để trong tủ giữ ấm ngoài quầy (<strong>cache</strong> — bộ đệm), kẹp phiếu order lên thanh treo để thu ngân không đứng chết dí chờ đầu bếp nấu xong từng đĩa (<strong>message queue</strong> — hàng đợi tác vụ), cử người dẫn khách chia bàn trống (<strong>load balancer</strong> — bộ cân bằng tải), chia kho nguyên liệu thành nhiều phòng theo nhóm hàng (<strong>sharding</strong> — phân mảnh dữ liệu), và đặt cửa xoay đếm người ở lối vào giờ cao điểm để nhà ăn không kẹt cứng (<strong>rate limiter / admission control</strong> — giới hạn tần suất / kiểm soát lượt vào).</p>
<p>Gần như mọi khái niệm quan trọng trong khoá học này đều có một hình ảnh đời thường tương ứng:</p>
<div class="kv-grid">
  <div class="kv"><span class="k">Tủ đồ ăn làm sẵn ở quầy (Cache — bộ đệm)</span><span class="v">Giữ sẵn món hay gọi để khỏi nấu lại từ đầu mỗi lần khách hỏi — đổi lại đôi khi món hơi nguội hơn mẻ vừa ra lò (dữ liệu trễ một chút).</span></div>
  <div class="kv"><span class="k">Thanh treo phiếu order (Queue — hàng đợi)</span><span class="v">Tách khâu nhận đơn khỏi khâu chế biến món lâu, giúp hấp thụ đợt khách dồn đột ngột và không mất đơn khi bếp trục trặc nhẹ.</span></div>
  <div class="kv"><span class="k">Người dẫn khách chia bàn (Load balancer — cân bằng tải)</span><span class="v">Chia dòng khách đều sang nhiều quầy giống hệt nhau để không có quầy nào ngập việc trong khi quầy bên cạnh ngồi chơi.</span></div>
  <div class="kv"><span class="k">Chia kho theo chữ cái đầu tên (Sharding — phân mảnh)</span><span class="v">Khi một kho đã chật cứng, tách hàng sang nhiều kho theo quy tắc cố định — chấp nhận việc thống kê gộp nhiều kho sẽ phức tạp hơn.</span></div>
  <div class="kv"><span class="k">Cửa xoay đếm người vào (Rate limiter — giới hạn tần suất)</span><span class="v">Khống chế số người vào mỗi phút để người bên trong còn ăn xong được, thay vì chen cứng khiến cả quán tê liệt.</span></div>
  <div class="kv"><span class="k">Hai người cùng giữ một ghế rạp (Double-booking — đặt trùng)</span><span class="v">Hai request cùng đọc thấy "còn 1 ghế" ở cùng một mili-giây và cả hai đều đặt thành công nếu CSDL không có khoá nguyên tử hoặc ràng buộc duy nhất.</span></div>
  <div class="kv"><span class="k">Phiếu chuyển tiền viết sẵn mã (Idempotency key — khoá luỹ đẳng)</span><span class="v">Nộp cùng một phiếu có mã riêng hai lần do rớt mạng, ngân hàng vẫn chỉ trừ tiền và chuyển đúng một lần.</span></div>
</div>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">10 suất/ngày</span><span class="lz-t">Một VPS duy nhất</span><span class="lz-d">Một đầu bếp, một chảo, một tủ lạnh. Sửa nhanh nhất, rẻ nhất, nhưng hỏng một chỗ là dừng toàn bộ.</span></div>
  <div class="lz-step"><span class="lz-k">100 suất/ngày</span><span class="lz-t">Tách kho và sơ chế</span><span class="lz-d">Đưa lưu trữ nặng và tệp tĩnh ra khỏi quầy chính (tách CSDL, object storage — lưu trữ đối tượng như R2/S3, CDN — mạng phân phối nội dung ở biên) và sao lưu định kỳ.</span></div>
  <div class="lz-step"><span class="lz-k">1.000 suất/ngày</span><span class="lz-t">Nhiều bếp + người chia bàn</span><span class="lz-d">Nhiều bản ứng dụng phi trạng thái (stateless) sau load balancer, dùng chung phiên và thêm tủ đồ ăn sẵn (cache).</span></div>
  <div class="lz-step"><span class="lz-k">5.000 suất/ngày</span><span class="lz-t">Hàng đợi + quầy đọc riêng</span><span class="lz-d">Worker nền gánh việc chậm; bản sao chỉ-đọc (read replica) gánh xem thực đơn và báo cáo để luồng ghi luôn thoáng.</span></div>
  <div class="lz-step"><span class="lz-k">10.000+ suất/ngày</span><span class="lz-t">Phân mảnh &amp; tách tế bào</span><span class="lz-d">Nhiều bếp độc lập theo khu vực (shard / cell); sự cố ở một bếp không thể kéo sập cả chuỗi.</span></div>
</div>

<p>Nói ngắn gọn theo ngôn ngữ kỹ sư: <strong>system design (thiết kế hệ thống)</strong> là quá trình biến yêu cầu sản phẩm thành những quyết định cụ thể — mô hình dữ liệu, đường đi của lệnh đọc/ghi, ranh giới chịu lỗi và ngân sách vận hành — dựa trên <strong>con số</strong> và <strong>đánh đổi (trade-off)</strong> rõ ràng (được gì, mất gì, khi nào sẽ đổi phương án). Xây bếp công nghiệp 10.000 suất ngay ngày đầu khi mới có 10 khách cũng sai nặng không kém gì việc dùng bếp ga mini để nấu cho cả trường đại học.</p>

<h3>Lịch sử ra đời: từ mainframe tới cloud và microservices</h3>
<p>Những mô hình kiến trúc bạn hay nghe hôm nay không tự nhiên xuất hiện cho oai. Mỗi thời kỳ ra đời vì kiến trúc của thời kỳ trước đụng một bức tường thật về phần cứng, chi phí hoặc cách tổ chức đội ngũ:</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Kỷ nguyên Mainframe — máy tính lớn (thập niên 1960–1970)</div><div class="lz-nsub">Một cỗ máy trung tâm khổng lồ chạy mọi chương trình và giữ toàn bộ dữ liệu; người dùng gõ trên thiết bị đầu cuối "câm". Muốn mạnh hơn chỉ có cách mua máy to hơn và đắt hơn rất nhiều (vertical scaling — mở rộng dọc).</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Kỷ nguyên Client-server — máy khách / máy chủ (thập niên 1980–1990)</div><div class="lz-nsub">Máy tính cá nhân chạy giao diện người dùng rồi gọi qua mạng nội bộ tới máy chủ CSDL dùng chung. Phần cứng rẻ hơn, nhưng mỗi lần cập nhật phần mềm phải cài lại trên hàng nghìn máy trạm.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Web 3 tầng — 3-tier web (cuối thập niên 1990 – đầu 2000)</div><div class="lz-nsub">Trình duyệt → Tầng ứng dụng (app server) → Tầng dữ liệu (CSDL). Ai có Internet cũng dùng được mà không cần cài phần mềm, nhưng đồng thời đẩy thẳng lưu lượng toàn cầu vào một CSDL đơn lẻ.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Nền tảng phân tán &amp; Cloud — điện toán đám mây (2000–2010)</div><div class="lz-nsub">Eric Brewer nêu giả thuyết CAP năm 2000 (đánh đổi giữa Tính nhất quán — Consistency, Tính sẵn sàng — Availability và Chịu phân mảnh mạng — Partition tolerance; Seth Gilbert và Nancy Lynch chứng minh năm 2002). Google công bố bài báo MapReduce (2004 — mô hình xử lý dữ liệu lớn song song trên nhiều máy) và Bigtable (2006 — CSDL cột rộng phân tán). <strong>AWS mở Amazon S3 tháng 3/2006 và EC2 bản beta tháng 8/2006</strong> — cột mốc mở ra kỷ nguyên cloud, biến việc mua máy chủ mất nhiều tháng thành thuê máy trong vài phút. Amazon công bố Dynamo (2007 — kho khoá-giá trị phân tán luôn sẵn sàng ghi), Twitter giới thiệu Snowflake sinh ID phân tán (2010).</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Microservices, container &amp; vận hành tin cậy SRE (2010–nay)</div><div class="lz-nsub">Các tổ chức lớn tách hệ thống khổng lồ thành các dịch vụ nhỏ triển khai độc lập bằng container trên nhiều vùng cloud. Kinh nghiệm vận hành được hệ thống hoá trong sách <em>Site Reliability Engineering</em> của Google (2016) và <em>Designing Data-Intensive Applications</em> của Martin Kleppmann (2017).</div></div></div>
</div>

<div class="callout warn"><p><strong>Đừng hiểu nhầm lịch sử thành "nấc thang ai cũng phải leo".</strong> Microservices (kiến trúc vi dịch vụ) ra đời để hàng chục hay hàng trăm lập trình viên deploy mà không giẫm chân lên nhau — không phải vì ứng dụng nguyên khối (monolith) chạy chậm. Với một đội 3–8 người hay đồ án sinh viên, một modular monolith (nguyên khối chia mô-đun gọn gàng) trên một VPS hoặc gói cloud vừa phải thường nhanh hơn, rẻ hơn và dễ sửa lỗi hơn nhiều (ta sẽ mổ xẻ thẳng thắn ở <a href="/courses/system-design/learn?lessonSlug=sysd-12-3-monolith-micro">Bài 12.3</a>).</p></div>

<h3>Những lần ra mắt sập nổi tiếng — và bài học từ chính cuongthai.com</h3>
<p>Khi coi nhẹ thiết kế hệ thống, thực tế sẽ gửi hoá đơn ngay trong ngày ra mắt. Hãy nhìn ba cú sập nổi tiếng trên thế giới đặt cạnh những sự cố có thật ngay trên nền tảng bạn đang đọc:</p>
<ul>
  <li><strong>HealthCare.gov (ra mắt ngày 01/10/2013):</strong> Ngay ngày mở cửa, cổng đăng ký bảo hiểm y tế liên bang Mỹ gần như không thể sử dụng — người dân không tạo được tài khoản, trang treo kéo dài và luồng đăng ký tắc nghẽn. Nguyên nhân nằm ở việc ghép nhiều hệ thống con phức tạp do nhiều nhà thầu dựng nhưng thiếu kiểm thử tải toàn tuyến (end-to-end load testing), khiến tầng xác thực và tích hợp dữ liệu sụp đổ dây chuyền khi người dùng thật truy cập đồng loạt.</li>
  <li><strong>Ticketmaster mở bán trước vé tour Taylor Swift (ngày 15/11/2022):</strong> Đợt bán trước (presale) quá tải nặng nề khi nhu cầu khổng lồ từ người hâm mộ cộng thêm làn sóng bot đầu cơ tràn vào cùng lúc, làm kẹt hàng chờ, đứng trang thanh toán và buộc huỷ đợt mở bán tiếp theo. Hãy nhìn vào hình dạng tải: lưu lượng trung bình cả tháng chẳng thấm vào đâu so với vài phút đầu mở cổng — một <em>flash-sale spike</em> (cú sốc mở bán đột biến) mà kiểm soát lượt vào, phòng chờ ảo và chống đặt trùng chính là xương sống của hệ thống (phân tích kỹ ở <a href="/courses/system-design/learn?lessonSlug=sysd-9-1-bai-toan">Chương 9</a>).</li>
  <li><strong>"Fail whale" (chú cá voi lỗi) của Twitter những năm đầu:</strong> Trong giai đoạn tăng trưởng đầu tiên, người dùng Twitter thường xuyên bắt gặp hình chú cá voi được đàn chim nhỏ nhấc lên mỗi khi dịch vụ quá tải. Ứng dụng nguyên khối ban đầu dồn thẳng lưu lượng đọc và ghi dòng thời gian đang tăng vọt vào tầng CSDL trung tâm, khiến hệ thống gục mỗi khi có sự kiện lớn. Nỗi đau đó buộc Twitter phải thiết kế lại theo hướng toả bài bất đồng bộ (fan-out), cache dòng thời gian và sinh mã định danh phân tán như Snowflake (2010).</li>
</ul>

<div class="note-ct"><p><strong>Sự cố có thật trên cuongthai.com (một hệ thống production một VPS):</strong> Bạn không cần tới hàng triệu người dùng mới gặp lỗi thiết kế hệ thống. Chính trang web này đang chạy Cloudflare (DNS + proxy) → nginx → Docker Compose trên một VPS 6 GB RAM (Next.js + Express/TypeScript + PostgreSQL qua Prisma + Redis), còn ảnh/video đặt trên Cloudflare R2.</p>
<ul>
  <li><strong>18/08/2026 — API chết 502 khoảng 7 phút vì lệch môi trường chạy:</strong> Ảnh backend vô tình được dựng bằng nhầm Dockerfile (nền Alpine/musl trong khi Prisma engine cần glibc). Build báo xanh, đẩy ảnh báo xanh, tráo container báo xanh — rồi backend khởi động lại vô tận, khiến API trả 502 suốt khoảng bảy phút. Bài học: "build xanh không có nghĩa là ảnh chạy được" — phải thêm <strong>chốt kiểm chạy thử ảnh trước khi đẩy</strong> lên registry (<em>pre-push runtime check</em>: khởi chạy container vừa dựng để xác nhận ứng dụng lên được và nạp đúng Prisma engine trước khi đẩy/tráo trên VPS), phối hợp cùng cửa kiểm sau deploy (smoke-test).</li>
  <li><strong>18/08/2026 — Đầy đĩa trên VPS dùng chung:</strong> Build Docker trực tiếp trên VPS từng bị hệ điều hành giết vì hết RAM (<code>exit 137</code>, xem <a href="/courses/deploy-vps/learn?lessonSlug=deploy-8-1-ma-137">Deploy lên VPS 8.1</a>), và bộ đệm build Docker phình tới <strong>7,6 GB</strong> trên chính ổ đĩa chứa PostgreSQL, kéo dung lượng trống tụt còn <strong>1,8 GB</strong> gây lỗi <code>no space left on device</code>. Cách sửa ở mức kiến trúc: tách hẳn việc build về máy nhà (12 nhân / 31 GB RAM), đẩy ảnh lên registry, VPS chỉ kéo ảnh về tráo — kèm job dọn đĩa tự động hằng tuần.</li>
  <li><strong>Cloudflare cắt request quá ~100–125 giây (lỗi 524):</strong> Mọi tác vụ AI chạy lâu mà giữ kết nối HTTP đồng bộ đều bị lớp proxy cắt ngang. Việc nặng bắt buộc phải chuyển sang stream (truyền từng mảnh) hoặc hàng đợi chạy nền.</li>
  <li><strong>10/10/2026 — Thiếu cô lập môi trường:</strong> Chạy test/dev trên máy cá nhân với khoá R2 thật làm rác test lọt vào bucket production (phải dọn tay 98 tệp) và tự động gửi email báo cáo thật ra ngoài tới địa chỉ giả. Cách sửa: bắt buộc bật "hộp cát" (sandbox) lưu trữ và email khi không phải production.</li>
</ul></div>

<p><strong>Điểm chung của cả bốn câu chuyện:</strong> thiết kế không khớp với tải thật và điều kiện vận hành thật. Mọi cú sập đều nổ ra ngay khoảnh khắc một giả định ngầm ("khách vào rải đều cả ngày", "build không tranh đĩa với CSDL", "request nào cũng xong trong vài giây", "build xanh là chạy ổn") va vào thực tế.</p>

<div class="callout danger"><p><strong>Góc kẻ xấu — khi cú sốc lưu lượng là cố ý:</strong> Tải thật tăng đột biến đã đủ khó; kẻ xấu còn chủ động tạo ra cú sốc nhân tạo. Trong các đợt mở bán vé, <strong>scalper bot</strong> (bot săn vé đầu cơ) dội hàng nghìn yêu cầu trong tích tắc để ôm sạch chỗ trước khi người thật kịp bấm. Với ứng dụng web bình thường, tấn công <strong>DoS tầng ứng dụng</strong> (làm cạn kiệt tài nguyên) nhắm thẳng vào những endpoint nặng nhất — tìm kiếm không giới hạn trang, đăng nhập băm mật khẩu tốn CPU, hay gọi AI không trần chi phí — để đánh sập máy chủ hoặc đốt sạch ví tiền chỉ bằng vài chục máy. Phòng thủ phải nằm ngay trong kiến trúc: rate limit (giới hạn tần suất) đa tầng ở biên mạng và ứng dụng, phòng chờ ảo cho đợt mở bán, tách việc nặng ra hàng đợi, và đặt trần chi phí cứng/mềm theo ngày (như cuongthai.com đang áp cho cổng AI và giới hạn câu hỏi theo người/IP).</p></div>

<h3>Chạy thử từng bước: con số trước, sơ đồ sau (Node 22+)</h3>
<p>Trong khoá này, mọi quyết định kiến trúc đều bắt đầu bằng mã chạy được thay vì phán cảm tính. Hai chương trình dưới đây viết bằng Node.js thuần, không cần cài gói ngoài (chạy được trên macOS, Windows, Linux với Node 22+; kết quả bên dưới đo trên máy soạn macOS arm64, Node v26.8.1 — máy bạn có thể khác tốc độ thực thi, còn phép tính ước lượng và mô phỏng có hạt giống cố định sẽ khớp con số).</p>

<p><strong>Demo 1 — Vì sao QPS (Queries Per Second — số yêu cầu/truy vấn mỗi giây) trung bình hay đánh lừa bạn:</strong> Lưu trọn vẹn mã dưới đây thành tệp <code>chay/sysd-0-8-bat-dau-tai-day/01-uoc-luong-tai.mjs</code> (hoặc <code>01-uoc-luong-tai.mjs</code> trong thư mục làm việc của bạn) rồi chạy. Chương trình biến các giả định tường minh (DAU — người dùng hoạt động mỗi ngày, số request/người/ngày, hệ số đỉnh, tỉ lệ ghi, kích thước bản ghi, công suất giả định của một máy chủ) thành kết luận kiến trúc rõ ràng:</p>
<pre><code class="language-javascript"><span class="tok-comment">// 01-uoc-luong-tai.mjs</span>
<span class="tok-comment">// Uoc luong QPS trung binh vs dinh va dung luong 3 nam tu gia dinh ro rang.</span>
<span class="tok-comment">// Chay mac dinh (1 truong):</span>
<span class="tok-comment">//   node chay/sysd-0-8-bat-dau-tai-day/01-uoc-luong-tai.mjs</span>
<span class="tok-comment">// Thu kich ban ra mat nhieu truong (cu soc mo cong):</span>
<span class="tok-comment">//   DAU=50000 SPIKE=30 node chay/sysd-0-8-bat-dau-tai-day/01-uoc-luong-tai.mjs</span>

const dau = Number(process.env.DAU ?? 5000);
const reqPerUserPerDay = Number(process.env.REQ_PER_USER ?? 40);
const writeRatio = Number(process.env.WRITE_RATIO ?? 0.1);
const spikeMultiplier = Number(process.env.SPIKE ?? 5);
const bytesPerWrite = Number(process.env.BYTES_PER_WRITE ?? 512);
const singleServerRps = Number(process.env.SERVER_RPS ?? 200);

const SECONDS_PER_DAY = 86_400;
const DAYS_3_YEARS = 365 * 3;

const totalReqPerDay = dau * reqPerUserPerDay;
const avgQps = totalReqPerDay / SECONDS_PER_DAY;
const peakQps = avgQps * spikeMultiplier;
const peakWritesPerSec = peakQps * writeRatio;
const peakReadsPerSec = peakQps * (1 - writeRatio);

const writesPerDay = totalReqPerDay * writeRatio;
const storage3YearsMB = (writesPerDay * bytesPerWrite * DAYS_3_YEARS) / (1024 * 1024);
const storage3YearsGB = storage3YearsMB / 1024;

const utilizationPct = (peakQps / singleServerRps) * 100;

let verdict = '1 VPS du tai thoai mai (chua can tach phuc tap)';
if (utilizationPct &gt;= 100) {
  verdict = 'QUA TAI LUC DINH -&gt; se sap neu chi chay 1 server khong cache/hang cho';
} else if (utilizationPct &gt;= 60) {
  verdict = 'SAT NGUONG -&gt; nen them cache + gioi han tan suat truoc khi mo rong';
}

console.log('=== UOC LUONG TAI &amp; DUNG LUONG (GIA DINH -&gt; QUYET DINH) ===');
console.log(&#96;Gia dinh: DAU = &#36;{dau.toLocaleString('en-US')} | &#36;{reqPerUserPerDay} req/nguoi/ngay | he so dinh = x&#36;{spikeMultiplier}&#96;);
console.log(&#96;Gia dinh: ti le ghi = &#36;{(writeRatio * 100).toFixed(0)}% | &#36;{bytesPerWrite} B/ban ghi | cong suat 1 server gia dinh = &#36;{singleServerRps} req/s&#96;);
console.log('------------------------------------------------------------');
console.log(&#96;Tong request/ngay : &#36;{totalReqPerDay.toLocaleString('en-US')} req&#96;);
console.log(&#96;QPS trung binh    : &#36;{avgQps.toFixed(2)} req/s  (= &#36;{totalReqPerDay.toLocaleString('en-US')} / 86,400)&#96;);
console.log(&#96;QPS dinh (peak)   : &#36;{peakQps.toFixed(2)} req/s  (doc ~&#36;{peakReadsPerSec.toFixed(1)}/s, ghi ~&#36;{peakWritesPerSec.toFixed(1)}/s)&#96;);
console.log(&#96;Dung luong 3 nam  : &#36;{storage3YearsMB.toFixed(1)} MB (~&#36;{storage3YearsGB.toFixed(2)} GB, chua tinh chi muc &amp; backup)&#96;);
console.log(&#96;Tai dinh / 1 VPS  : &#36;{utilizationPct.toFixed(1)}% cong suat gia dinh (&#36;{singleServerRps} req/s)&#96;);
console.log(&#96;Ket luan          : &#36;{verdict}&#96;);</code></pre>
<pre><code class="language-bash">node chay/sysd-0-8-bat-dau-tai-day/01-uoc-luong-tai.mjs</code></pre>
<div class="out">=== UOC LUONG TAI &amp; DUNG LUONG (GIA DINH -&gt; QUYET DINH) ===
Gia dinh: DAU = 5,000 | 40 req/nguoi/ngay | he so dinh = x5
Gia dinh: ti le ghi = 10% | 512 B/ban ghi | cong suat 1 server gia dinh = 200 req/s
------------------------------------------------------------
Tong request/ngay : 200,000 req
QPS trung binh    : 2.31 req/s  (= 200,000 / 86,400)
QPS dinh (peak)   : 11.57 req/s  (doc ~10.4/s, ghi ~1.2/s)
Dung luong 3 nam  : 10693.4 MB (~10.44 GB, chua tinh chi muc &amp; backup)
Tai dinh / 1 VPS  : 5.8% cong suat gia dinh (200 req/s)
Ket luan          : 1 VPS du tai thoai mai (chua can tach phuc tap)</div>
<p>Ở quy mô một trường (5.000 DAU, hệ số đỉnh ×5), tải đỉnh chỉ là <strong>11,57 req/s</strong> — chiếm đúng <strong>5,8%</strong> công suất giả định của một máy chủ. Tách thành microservices ở mức này là tự làm khổ mình. Giờ chỉ đổi đúng hai biến môi trường để mô phỏng khi mở rộng lên 10 trường cùng cỡ — hoặc 50 cơ sở với trung bình 1.000 DAU/trường ⇒ tổng <code>DAU=50000</code> — lúc sinh viên bấm đăng ký dồn vào vài phút đầu mở cổng (<code>DAU=50000 SPIKE=30</code>):</p>
<pre><code class="language-bash">DAU=50000 SPIKE=30 node chay/sysd-0-8-bat-dau-tai-day/01-uoc-luong-tai.mjs</code></pre>
<div class="out">=== UOC LUONG TAI &amp; DUNG LUONG (GIA DINH -&gt; QUYET DINH) ===
Gia dinh: DAU = 50,000 | 40 req/nguoi/ngay | he so dinh = x30
Gia dinh: ti le ghi = 10% | 512 B/ban ghi | cong suat 1 server gia dinh = 200 req/s
------------------------------------------------------------
Tong request/ngay : 2,000,000 req
QPS trung binh    : 23.15 req/s  (= 2,000,000 / 86,400)
QPS dinh (peak)   : 694.44 req/s  (doc ~625.0/s, ghi ~69.4/s)
Dung luong 3 nam  : 106933.6 MB (~104.43 GB, chua tinh chi muc &amp; backup)
Tai dinh / 1 VPS  : 347.2% cong suat gia dinh (200 req/s)
Ket luan          : QUA TAI LUC DINH -&gt; se sap neu chi chay 1 server khong cache/hang cho</div>
<p>Nhìn kỹ hai dòng kết quả đó: <strong>23,15 req/s trung bình</strong> trông nhỏ đến vô hại, nhưng <strong>694,44 req/s lúc đỉnh</strong> đã vọt lên <strong>347,2%</strong> công suất một máy chủ. Khoảng chênh lệch đó chính là lý do những đội tính theo trung bình cả ngày bị bất ngờ khi hệ thống sập ngay giờ mở cổng.</p>

<p><strong>Demo 2 — Tận mắt thấy một cú sập ra mắt (và hai cách cứu) bằng mô phỏng sự kiện rời rạc:</strong> Lưu trọn vẹn mã dưới đây thành tệp <code>chay/sysd-0-8-bat-dau-tai-day/02-mo-phong-sap-ra-mat.mjs</code> rồi chạy. Kịch bản đẩy <em>cùng một</em> làn sóng truy cập 60 giây (20 giây bùng nổ 120 req/s cộng 40 giây hạ nhiệt 20 req/s, tổng 3.173 request, trình duyệt timeout mặc định sau 5 giây) qua ba thiết kế khác nhau, đồng thời đối chiếu <strong>Định luật Little</strong> (<code>L = λ × W</code> cho giá trị trung bình) với trần xả hàng đợi FIFO và ngân sách thời gian chết (SLO). Trong kết quả bên dưới, <strong>p50</strong> (trung vị), <strong>p95</strong> và <strong>p99</strong> là các <em>phân vị độ trễ</em> — mốc thời gian mà 50%, 95% và 99% số request thành công hoàn tất nhanh hơn hoặc bằng mốc đó; kỹ sư theo dõi p95/p99 (độ trễ ở "đuôi") vì giá trị trung bình thường che khuất 1–5% người dùng bị treo chậm nhất:</p>
<pre><code class="language-javascript"><span class="tok-comment">// 02-mo-phong-sap-ra-mat.mjs</span>
<span class="tok-comment">// Mo phong su kien roi rac cho cu soc ra mat 20 giay de so sanh 3 thiet ke</span>
<span class="tok-comment">// duoi CUNG mot luong truy cap, kem kiem chung Dinh luat Little &amp; tran hang doi FIFO.</span>

function createRng(seed) {
  let s = seed &gt;&gt;&gt; 0;
  return () =&gt; {
    s = (1664525 * s + 1013904223) &gt;&gt;&gt; 0;
    return s / 0x100000000;
  };
}

<span class="tok-comment">// Sinh thoi diem den (ms): 20s bung no (120 req/s) + 40s ha nhiet (20 req/s)</span>
function generateArrivals(seed) {
  const rand = createRng(seed);
  const arrivals = [];
  let t = 0;
  while (t &lt; 60_000) {
    const ratePerSec = t &lt; 20_000 ? 120 : 20;
    const meanGapMs = 1000 / ratePerSec;
    const u = Math.max(rand(), 1e-9);
    t += -Math.log(u) * meanGapMs;
    if (t &lt; 60_000) arrivals.push(t);
  }
  return arrivals;
}

function percentile(sorted, p) {
  if (sorted.length === 0) return 0;
  const idx = Math.min(sorted.length - 1, Math.floor((p / 100) * sorted.length));
  return sorted[idx];
}

function simulate({ name, arrivals, servers, serviceMs, maxQueue, clientTimeoutMs }) {
  const freeAt = new Array(servers).fill(0);
  const pendingEnds = [];
  let ok = 0, timedOut = 0, rejected = 0, wastedWorkMs = 0;
  const okLatencies = [];

  for (const arrival of arrivals) {
    let activeCount = 0;
    for (let i = 0; i &lt; pendingEnds.length; i++) {
      if (pendingEnds[i] &gt; arrival) activeCount++;
    }
    if (pendingEnds.length &gt; 5000 &amp;&amp; activeCount &lt; pendingEnds.length / 2) {
      let writeIdx = 0;
      for (let i = 0; i &lt; pendingEnds.length; i++) {
        if (pendingEnds[i] &gt; arrival) pendingEnds[writeIdx++] = pendingEnds[i];
      }
      pendingEnds.length = writeIdx;
    }

    const queued = Math.max(0, activeCount - servers);
    if (maxQueue !== Infinity &amp;&amp; queued &gt;= maxQueue) {
      rejected++; <span class="tok-comment">// Tra 429 nhanh hoac day sang phong cho ao</span>
      continue;
    }

    let best = 0;
    for (let i = 1; i &lt; servers; i++) {
      if (freeAt[i] &lt; freeAt[best]) best = i;
    }
    const start = Math.max(arrival, freeAt[best]);
    const finish = start + serviceMs;
    freeAt[best] = finish;
    pendingEnds.push(finish);

    const totalLatency = finish - arrival;
    if (totalLatency &gt; clientTimeoutMs) {
      timedOut++;
      wastedWorkMs += serviceMs; <span class="tok-comment">// Server van dot CPU du khach da tat trang</span>
    } else {
      ok++;
      okLatencies.push(totalLatency);
    }
  }

  okLatencies.sort((a, b) =&gt; a - b);
  return {
    name,
    total: arrivals.length,
    ok,
    timedOut,
    rejected,
    p50: percentile(okLatencies, 50),
    p99: percentile(okLatencies, 99),
    wastedSec: wastedWorkMs / 1000,
  };
}

const arrivals = generateArrivals(20261201);
const scenarios = [
  { name: 'A. Ngay tho (1 server 40 req/s, khong gioi han hang doi)', servers: 1, serviceMs: 25, maxQueue: Infinity, clientTimeoutMs: 5000 },
  { name: 'B. Phong cho / chan cua (1 server 40 req/s, tran hang doi 120)', servers: 1, serviceMs: 25, maxQueue: 120, clientTimeoutMs: 5000 },
  { name: 'C. Mo rong ngang + tach viec nang (3 server x 45 req/s = 135 req/s)', servers: 3, serviceMs: 1000 / 45, maxQueue: 120, clientTimeoutMs: 5000 },
];

console.log('=== MO PHONG CU SOC RA MAT (60s: 20s bung no 120 req/s + 40s 20 req/s) ===');
console.log(&#96;Tong so request gui den: &#36;{arrivals.length} | Client timeout mac dinh: &#36;{scenarios[0].clientTimeoutMs.toLocaleString('en-US')} ms&#96;);
console.log('');

for (const sc of scenarios) {
  const r = simulate({ ...sc, arrivals });
  const okPct = ((r.ok / r.total) * 100).toFixed(1);
  const toPct = ((r.timedOut / r.total) * 100).toFixed(1);
  const rejPct = ((r.rejected / r.total) * 100).toFixed(1);
  console.log(r.name);
  console.log(&#96;  Thanh cong : &#36;{r.ok} (&#36;{okPct}%) | Timeout (&gt;&#36;{sc.clientTimeoutMs / 1000}s): &#36;{r.timedOut} (&#36;{toPct}%) | Tu choi som (429/phong cho): &#36;{r.rejected} (&#36;{rejPct}%)&#96;);
  console.log(&#96;  Do tre OK  : p50 = &#36;{r.p50.toFixed(0)} ms | p99 = &#36;{r.p99.toFixed(0)} ms | Cong CPU bo phi cho timeout: &#36;{r.wastedSec.toFixed(1)}s&#96;);
}

<span class="tok-comment">// Dinh luat Little (gia tri trung binh) &amp; tran xa hang doi FIFO + Ngan sach loi (SLO)</span>
console.log('');
console.log('=== DINH LUAT LITTLE (TRUNG BINH) &amp; TRAN HANG DOI FIFO + NGAN SACH SLO ===');
const mu = 40; <span class="tok-comment">// cong suat phuc vu 40 req/s (25 ms/req co dinh)</span>
const maxWaitSec = 3; <span class="tok-comment">// muon thoi gian cho toi da trong hang doi &lt;= 3s</span>
const maxQueueCap = mu * maxWaitSec;
const maxTotalMs = maxQueueCap * 25 + 25;
console.log(&#96;Dinh luat Little (L = lambda * W, gia tri trung binh): khi bao hoa va chan du o cua, lambda_nhan = mu = &#36;{mu} req/s.&#96;);
console.log(&#96;Voi xu ly co dinh 25 ms, tran hang doi FIFO maxQueue = mu * maxWait = &#36;{mu} * &#36;{maxWaitSec} = &#36;{maxQueueCap} req (cho &lt;= 3,000 ms, tong tre &lt;= &#36;{maxTotalMs.toLocaleString('en-US')} ms &lt; 5,000 ms).&#96;);

const minsIn30Days = 30 * 24 * 60;
for (const slo of [99, 99.9, 99.99]) {
  const allowedMin = minsIn30Days * (1 - slo / 100);
  console.log(&#96;SLO &#36;{slo.toFixed(2).padStart(5, ' ')}% / thang 30 ngay (43,200 phut) -&gt; duoc phep gian doan toi da: &#36;{allowedMin.toFixed(2)} phut&#96;);
}</code></pre>
<pre><code class="language-bash">node chay/sysd-0-8-bat-dau-tai-day/02-mo-phong-sap-ra-mat.mjs</code></pre>
<div class="out">=== MO PHONG CU SOC RA MAT (60s: 20s bung no 120 req/s + 40s 20 req/s) ===
Tong so request gui den: 3173 | Client timeout mac dinh: 5,000 ms

A. Ngay tho (1 server 40 req/s, khong gioi han hang doi)
  Thanh cong : 305 (9.6%) | Timeout (&gt;5s): 2868 (90.4%) | Tu choi som (429/phong cho): 0 (0.0%)
  Do tre OK  : p50 = 2404 ms | p99 = 4934 ms | Cong CPU bo phi cho timeout: 71.7s
B. Phong cho / chan cua (1 server 40 req/s, tran hang doi 120)
  Thanh cong : 1733 (54.6%) | Timeout (&gt;5s): 0 (0.0%) | Tu choi som (429/phong cho): 1440 (45.4%)
  Do tre OK  : p50 = 1761 ms | p99 = 3025 ms | Cong CPU bo phi cho timeout: 0.0s
C. Mo rong ngang + tach viec nang (3 server x 45 req/s = 135 req/s)
  Thanh cong : 3173 (100.0%) | Timeout (&gt;5s): 0 (0.0%) | Tu choi som (429/phong cho): 0 (0.0%)
  Do tre OK  : p50 = 27 ms | p99 = 149 ms | Cong CPU bo phi cho timeout: 0.0s

=== DINH LUAT LITTLE (TRUNG BINH) &amp; TRAN HANG DOI FIFO + NGAN SACH SLO ===
Dinh luat Little (L = lambda * W, gia tri trung binh): khi bao hoa va chan du o cua, lambda_nhan = mu = 40 req/s.
Voi xu ly co dinh 25 ms, tran hang doi FIFO maxQueue = mu * maxWait = 40 * 3 = 120 req (cho &lt;= 3,000 ms, tong tre &lt;= 3,025 ms &lt; 5,000 ms).
SLO 99.00% / thang 30 ngay (43,200 phut) -&gt; duoc phep gian doan toi da: 432.00 phut
SLO 99.90% / thang 30 ngay (43,200 phut) -&gt; duoc phep gian doan toi da: 43.20 phut
SLO 99.99% / thang 30 ngay (43,200 phut) -&gt; duoc phep gian doan toi da: 4.32 phut</div>
<p>Hãy đọc kỹ Phương án A và Phương án B hai lần — đây là một trong những bài học đắt giá nhất của nghề backend. Cả hai dùng <strong>đúng cùng một máy chủ (công suất phục vụ μ = 40 req/s, xử lý cố định 25 ms/request)</strong>. Không giới hạn hàng đợi (A), dòng yêu cầu xếp dài quá ngưỡng 5 giây; máy chủ đốt tới <strong>71,7 giây CPU</strong> xử lý những đơn mà người dùng đã tắt trình duyệt từ lâu, nên rốt cuộc chỉ có <strong>305 lượt (9,6%)</strong> thành công. Ngược lại, hãy tách bạch rõ hai phép tính ở Phương án B: <strong>Định luật Little</strong> (<code>L = λ × W</code>) phát biểu cho <em>giá trị trung bình</em> — khi máy chủ bão hoà 100% và phần dư bị chặn ở cửa, tốc độ đến được nhận vào hệ bằng đúng công suất phục vụ (<code>λ_nhận = μ = 40 req/s</code>), nên thời gian chờ trung bình tỉ lệ thuận với độ dài hàng đợi. Nhờ thời gian phục vụ cố định <code>25 ms</code>, việc đặt trần xả hàng đợi FIFO <code>maxQueue = μ × maxWait = 40 × 3 = 120</code> chỗ giữ thời gian chờ tối đa <code>&lt;= 3.000 ms</code> và tổng độ trễ p99 là <code>3.025 ms</code> (cộng <code>25 ms</code> xử lý) — nằm gọn dưới ngưỡng timeout 5 giây (ngay tại <code>maxQueue = 200</code>, tổng độ trễ đã chạm <code>5.025 ms &gt; 5.000 ms</code> và bắt đầu timeout). Chỉ một trần hàng đợi đó đã kéo lượng người phục vụ thành công trên <em>cùng phần cứng</em> tăng gần gấp 6 lần lên <strong>1.733 lượt (54,6%)</strong>, <strong>0% timeout</strong>, <strong>0,0 giây CPU bỏ phí</strong> — còn 1.440 lượt dư nhận phản hồi "vào phòng chờ / thử lại sau" ngay tức thì. Khi mở rộng ngang 3 máy chủ kèm tách việc nặng (C), toàn bộ <strong>3.173 lượt (100,0%)</strong> đều trơn tru với p99 chỉ <strong>149 ms</strong>.</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Biên mạng &amp; Kiểm soát vào</span><span class="lz-v">CDN gánh tệp tĩnh/media, rate limiter và phòng chờ ảo giữ độ dài hàng đợi trong ngưỡng an toàn trước khi chạm tới ứng dụng.</span></div>
  <div class="lz-layer"><span class="lz-k">Ứng dụng phi trạng thái &amp; Hàng đợi</span><span class="lz-v">Nhiều bản ứng dụng giống hệt nhau sau load balancer; việc chậm (email, chuyển mã video, gọi AI) tách ra worker nền.</span></div>
  <div class="lz-layer"><span class="lz-k">Bộ đệm &amp; Tầng dữ liệu</span><span class="lz-v">Redis gánh dữ liệu đọc nóng; PostgreSQL được bảo vệ bằng chỉ mục, connection pool, bản sao đọc và ràng buộc nguyên tử.</span></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — thiết kế theo QPS trung bình hoặc "vẽ microservices cho đẹp CV".</strong> Hai lỗi ngược nhau nhưng cùng phá hỏng hệ thống. Lỗi 1: lấy tổng request ngày chia 86.400 rồi yên tâm "23 req/s nhỏ xíu" mà quên cú dồn gấp 30 lần lúc mở cổng. Lỗi 2: thấy ứng dụng một trường mới dùng 5,8% công suất một VPS mà đã vội kéo Kafka, năm microservices và Kubernetes vào — tự gánh gấp nhiều lần chi phí vận hành và lỗi mạng trước khi có nổi một nút thắt. Luôn để con số tải đỉnh và giả định rõ ràng quyết định bước nâng cấp tiếp theo.</p></div>

<div class="callout warn"><p><strong>Nếu… thì sao?</strong> (1) <em>"Nếu đồ án SWP391 của mình chỉ có 50 người dùng thử thì học system design có thừa không?"</em> Không hề thừa: chính system design giúp bạn chứng minh bằng con số vì sao 1 VPS là lựa chọn đúng ở hiện tại, thiết kế schema không bị đặt trùng lúc demo, cô lập khoá test khỏi production, và trả lời tự tin khi hội đồng hỏi "nếu nhân lên 50 trường thì chỗ nào gãy đầu tiên?". (2) <em>"Nếu ngày ra mắt lượng khách gấp 20 lần dự kiến mà không kịp mua thêm máy?"</em> Lớp kiểm soát lượt vào (Phương án B) giúp phần lõi vẫn sống mượt cho nhóm được vào, thay vì để hàng đợi vô hạn biến cả trang thành vòng xoáy 90% timeout.</p></div>

<h3>Khác gì các khoá lân cận, cần nền gì, và hệ thống lớn đang dùng ra sao?</h3>
<p>Trước khi bước vào Chương 1, hãy nhìn toàn cảnh hành trình của khoá <strong>System Design thực chiến</strong> từ Mục 0 tới Chương 13 để biết mỗi chặng đóng góp gì cho đồ án cuối khoá của bạn:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Mục 0 – Ch 1</span><span class="lz-t">Yêu cầu, ước lượng &amp; chi phí</span><span class="lz-d">Biến ý tưởng mơ hồ thành QPS đỉnh, nút thắt thật, mô hình chi phí VPS/cloud và ngân sách lỗi SLO.</span></div>
  <div class="lz-step"><span class="lz-k">Chương 2</span><span class="lz-t">1 VPS → 1 triệu người dùng</span><span class="lz-d">Nâng cấp từng nấc có lý do: tách CSDL, CDN/R2, app phi trạng thái + load balancer, cache/replica/hàng đợi, sharding và cell.</span></div>
  <div class="lz-step"><span class="lz-k">Chương 3</span><span class="lz-t">Khối xây dựng &amp; đánh đổi</span><span class="lz-d">Chọn CSDL, mẫu cache, hàng đợi/log/pub-sub, lưu trữ đối tượng và bộ sinh ID dựa trên đánh đổi đo được.</span></div>
  <div class="lz-step"><span class="lz-k">Chương 4–11</span><span class="lz-t">10 case study thiết kế thật</span><span class="lz-d">Thiết kế rút gọn link, rate limiter, news feed/thông báo, chat, thanh toán, đặt vé, tìm kiếm/xếp hạng và phát video tới tận schema, điểm hỏng và chi phí.</span></div>
  <div class="lz-step"><span class="lz-k">Chương 12–13</span><span class="lz-t">Design doc, ADR &amp; LabFlow AI</span><span class="lz-d">Viết design doc và ADR như ở công ty, cân nhắc monolith vs microservices, rồi ghép và bảo vệ đồ án cuối khoá LabFlow AI.</span></div>
</div>

<p>Tiếp theo, hãy đặt khoá học này đúng vị trí cạnh các khoá lân cận trên web để biết học gì ở đây và phần nào nên đào sâu ở khoá bên cạnh:</p>

<table>
  <thead>
    <tr><th>Khoá học trên web</th><th>Trọng tâm chính</th><th>System Design thực chiến khác ở đâu</th></tr>
  </thead>
  <tbody>
    <tr><td><a href="/courses/api-design">API &amp; System Design</a></td><td>Hợp đồng HTTP, tài nguyên REST, status code và khung phỏng vấn API 45 phút.</td><td>Đi xa hơn hợp đồng API vào kiến trúc đầu-cuối, schema CSDL, bảng chi phí, điểm hỏng và dựng thử chịu tải.</td></tr>
    <tr><td><a href="/courses/interview-prep">Luyện phỏng vấn IT</a></td><td>CV, kể chuyện STAR và kỳ vọng phỏng vấn junior (<a href="/courses/interview-prep/learn?lessonSlug=pv-7-3-system-design">Bài 7.3</a>).</td><td>Dạy cách thật sự thiết kế, tính tiền và vận hành 10 hệ thống kinh điển chứ không dừng ở kịch bản 4 bước trên bảng trắng.</td></tr>
    <tr><td><a href="/courses/distributed-systems">Hệ thống phân tán</a></td><td>Lý thuyết nền tảng: mô hình lỗi, đồng thuận, đồng hồ, nhân bản và mức nhất quán.</td><td>Áp dụng các tính chất đó vào thiết kế sản phẩm và đánh đổi thực chiến; nên học song song hoặc ngay sau để chắc gốc lý thuyết.</td></tr>
    <tr><td><a href="/courses/software-architecture">Software Architecture</a></td><td>Phong cách kiến trúc mã nguồn, sơ đồ C4, arc42 và quy trình ADR bài bản.</td><td>Mở rộng góc nhìn ra hạ tầng, luồng dữ liệu, cú sốc tải và chi phí giữa các dịch vụ; giao nhau ở Chương 12 (<a href="/courses/system-design/learn?lessonSlug=sysd-12-2-adr">Bài 12.2</a>).</td></tr>
    <tr><td><a href="/courses/performance-load-testing">Performance &amp; Load Testing</a></td><td>Chạy đo tải bằng k6, đọc biểu đồ p95/p99 và khoanh vùng nút thắt hiệu năng.</td><td>Lấy số đo tải làm đầu vào cho quyết định kiến trúc (cache, hàng đợi, replica, kiểm soát lượt vào).</td></tr>
    <tr><td><a href="/courses/cloud-architecture">Cloud Architecture</a></td><td>Thiết kế hạ tầng đa tài khoản trên cloud, mạng, IAM và phục hồi thảm hoạ.</td><td>Giữ góc nhìn độc lập nhà cung cấp về các khối xây dựng và bài toán chi phí (cả VPS lẫn cloud) trước khi chuyên sâu cloud.</td></tr>
  </tbody>
</table>

<p><strong>Kiến thức nền cần trước (nhưng khoá vẫn tự đủ từ số 0):</strong> Bạn sẽ thấm nhanh nhất nếu đã từng dựng và deploy ít nhất một web app có CSDL — chẳng hạn qua <a href="/courses/nodejs">Node.js</a> (hoặc <a href="/courses/spring-boot">Spring Boot</a>), <a href="/courses/postgresql">PostgreSQL</a>, <a href="/courses/redis">Redis</a>, <a href="/courses/background-jobs">Queues &amp; Background Jobs</a>, <a href="/courses/docker">Docker</a> và <a href="/courses/deploy-vps">Deploy lên VPS</a>. Đã học thêm <a href="/courses/api-design">API &amp; System Design</a>, <a href="/courses/object-storage">Object Storage (Cloudflare R2)</a> và <a href="/courses/networking-for-developers">Networking for Developers</a> là lợi thế lớn, nhưng mọi khái niệm xuất hiện trong khoá đều được giải thích ngắn gọn ngay tại chỗ.</p>

<p><strong>Học xong làm được gì và nối tới vị trí công việc nào:</strong> Bạn sẽ tự tin ước lượng QPS đỉnh, dung lượng nhiều năm và chi phí hằng tháng trước khi code; biết khi nào một VPS là đủ và khi nào mới đáng thêm cache, hàng đợi, bản sao đọc hay phân mảnh; thiết kế trọn vẹn 10 case study kinh điển tới mức schema SQL và phương án chịu lỗi; viết được design doc và ADR như ở công ty; và bảo vệ thuyết phục đồ án SWP391 hay buổi phỏng vấn. Đây là kỹ năng cốt lõi xuyên suốt chặng đường nghề nghiệp: <strong>Backend / Full-stack Developer</strong> (thực tập / fresher giải thích chắc hệ thống của mình) → <strong>Mid/Senior Backend Engineer</strong> (vòng phỏng vấn system design và đứng tên design doc) → <strong>Tech Lead</strong> → <strong>Solution Architect</strong>.</p>

<p><strong>Các hệ thống lớn ngoài đời áp dụng đúng những nguyên lý này (có nguồn chính thống):</strong></p>
<ul>
  <li><strong>Discord:</strong> Công bố trên blog kỹ thuật chính thức hành trình nâng cấp kho lưu trữ tin nhắn theo tốc độ tăng trưởng thực tế — chuyển từ MongoDB sang Cassandra (<em>How Discord Stores Billions of Messages</em>, 2017) rồi sang ScyllaDB (<em>How Discord Stores Trillions of Messages</em>, 2023) để kiểm soát độ trễ đuôi và giảm gánh nặng vận hành (mổ xẻ ở <a href="/courses/system-design/learn?lessonSlug=sysd-7-3-luu-tru">Bài 7.3</a>).</li>
  <li><strong>Stripe:</strong> Công bố bài viết kỹ thuật chính thức về thiết kế <em>idempotency key</em> (khoá luỹ đẳng) giúp yêu cầu thanh toán gửi lại khi mạng chập chờn không bao giờ trừ tiền khách hàng hai lần (học kỹ ở <a href="/courses/system-design/learn?lessonSlug=sysd-8-3-nhat-quan">Bài 8.3</a>).</li>
  <li><strong>Amazon / AWS:</strong> Chia sẻ kinh nghiệm vận hành thực chiến qua <em>AWS Builders' Library</em> và tài liệu chính thức về kiến trúc tế bào (<em>Cell-Based Architecture</em>) giúp cô lập bán kính ảnh hưởng khi một phần hệ thống gặp sự cố (học ở <a href="/courses/system-design/learn?lessonSlug=sysd-2-5-shard-multiregion">Bài 2.5</a>).</li>
  <li><strong>Google:</strong> Hệ thống hoá khái niệm SLI (Service Level Indicator — chỉ số đo chất lượng thực tế như độ trễ p99 hay tỉ lệ lỗi), SLO (Service Level Objective — mục tiêu cam kết cho chỉ số đó) và ngân sách lỗi (error budget) trong sách <em>Site Reliability Engineering</em> (2016, đọc miễn phí tại <code>sre.google</code>) để đội kỹ thuật cân bằng giữa tốc độ ra tính năng và độ ổn định bằng con số (học ở <a href="/courses/system-design/learn?lessonSlug=sysd-1-4-slo-budget">Bài 1.4</a>).</li>
  <li><strong>Cloudflare:</strong> Xây dựng <em>Cloudflare Waiting Room</em> (phòng chờ ảo ở biên mạng) để hấp thụ cú sốc mở bán và dịch vụ <em>Cloudflare R2</em> miễn phí băng thông ra (egress — xem <a href="/courses/object-storage/learn?lessonSlug=os-2-1-egress">Object Storage 2.1</a> và <a href="/courses/system-design/learn?lessonSlug=sysd-9-3-hang-cho">Bài 9.3</a>) làm thay đổi hoàn toàn bài toán chi phí phát media.</li>
</ul>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Học trước (nền tảng thực hành)</div><div class="lz-nsub"><a href="/courses/nodejs">Node.js</a> hoặc <a href="/courses/spring-boot">Spring Boot</a> · <a href="/courses/postgresql">PostgreSQL</a> · <a href="/courses/redis">Redis</a> · <a href="/courses/background-jobs">Queues &amp; Background Jobs</a> · <a href="/courses/docker">Docker</a> · <a href="/courses/deploy-vps">Deploy lên VPS</a> · <a href="/courses/api-design">API &amp; System Design</a></div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Học song song (đào sâu bổ trợ)</div><div class="lz-nsub"><a href="/courses/distributed-systems">Hệ thống phân tán</a> · <a href="/courses/software-architecture">Software Architecture</a> · <a href="/courses/performance-load-testing">Performance &amp; Load Testing</a> · <a href="/courses/object-storage">Object Storage</a> · <a href="/courses/observability-monitoring">Observability &amp; Monitoring</a></div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Học sau (chuyên sâu quy mô &amp; vận hành)</div><div class="lz-nsub"><a href="/courses/cloud-architecture">Cloud Architecture</a> · <a href="/courses/kubernetes">Kubernetes</a> · <a href="/courses/incident-response">Incident Response</a> · <a href="/courses/ddos-protection">DDoS Protection</a></div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Lộ trình nghề nghiệp trên web</div><div class="lz-nsub"><a href="/roadmap/system-design">/roadmap/system-design</a> · <a href="/roadmap/backend">/roadmap/backend</a> · <a href="/roadmap/software-architect">/roadmap/software-architect</a> · <a href="/roadmap/cloud-architect">/roadmap/cloud-architect</a></div></div></div>
</div>

<h3>Dự án xuyên suốt khoá: LabFlow AI ở quy mô lớn (và 5 biến thể để bạn chọn)</h3>
<p>Đọc sơ đồ của người khác mà không tự thiết kế sẽ quên sạch sau một tuần. Xuyên suốt khoá học, bạn sẽ nuôi lớn <strong>một dự án duy nhất</strong> từ Chương 0 tới Chương 13: cuối mỗi chương, bài <strong>🛠 Mốc dự án</strong> yêu cầu bạn nộp một tài liệu thiết kế (design doc) hoàn chỉnh cho một phân hệ — có bảng ước lượng, schema, phương án chịu lỗi và chi phí — kèm một phần dựng thử chạy được trên máy. Tới <a href="/courses/system-design/learn?lessonSlug=sysd-13-1-yeu-cau">Chương 13</a>, bạn ghép tất cả thành kiến trúc hoàn chỉnh cộng 3 bản ADR rồi bảo vệ như trước hội đồng hoặc nhà tuyển dụng.</p>
<p>Đề tài mẫu xuyên khoá là <strong>LabFlow AI ở quy mô nhiều trường</strong> (nâng đồ án quản lý phòng lab — đặt phòng, mượn thiết bị, thu dữ liệu cảm biến IoT, trợ lý AI, thông báo, chat nhóm, thanh toán phí, tìm kiếm tài liệu và tải video bài lab — lên phục vụ 50 trường đại học). Bạn có thể chọn đề tài chuẩn này hoặc một trong các biến thể dưới đây:</p>

<div class="kv-grid">
  <div class="kv"><span class="k">1. LabFlow AI quy mô lớn (Mặc định)</span><span class="v">Đặt phòng lab chống đặt trùng, mượn thiết bị, thu nhận dữ liệu IoT, thông báo, chat nhóm, tìm kiếm tài liệu, phát video bài lab và trợ lý AI có trần chi phí.</span></div>
  <div class="kv"><span class="k">2. Nền tảng học trực tuyến &amp; cộng đồng sinh viên</span><span class="v">Mở rộng mô hình kiểu cuongthai.com vượt khỏi 1 VPS: khoá học, video HLS trên R2/CDN, news feed, thông báo thời gian thực và ví điểm bút toán kép.</span></div>
  <div class="kv"><span class="k">3. Đặt vé sự kiện &amp; lịch khám chống đặt trùng</span><span class="v">Mở bán vé flash-sale hoặc khung giờ khám có giữ chỗ hết hạn, phòng chờ ảo, khoá ghế nguyên tử và thanh toán an toàn với webhook.</span></div>
  <div class="kv"><span class="k">4. Ứng dụng giao đồ ăn &amp; đặt bàn giờ cao điểm</span><span class="v">Máy trạng thái đơn hàng, theo dõi tài xế/bếp thời gian thực, chống sập khung trưa–tối và tìm kiếm quán có gợi ý gõ (typeahead).</span></div>
  <div class="kv"><span class="k">5. Rút gọn link &amp; chia sẻ tệp đa người dùng</span><span class="v">Link ngắn chịu đột biến click ở biên mạng, tải tệp lớn dạng multipart thẳng lên R2/S3, thống kê bất đồng bộ và rate limit phân tán.</span></div>
  <div class="kv"><span class="k">6. Ô tự chọn của bạn</span><span class="v">Dùng chính đồ án SWP391, khoá luận hoặc sản phẩm riêng của bạn — miễn có ít nhất 1 luồng đọc nhiều, 1 luồng ghi cạnh tranh (tiền/ghế/tồn kho) và 1 tác vụ chạy nền.</span></div>
</div>

<div class="callout ok"><p><strong>Hãy đăng ký đề tài dự án cuối khoá của bạn ngay hôm nay:</strong> Trước khi sang Bài 0.9 và Lab 0, hãy chốt tên đề tài, nhóm người dùng mục tiêu, 3 luồng nghiệp vụ cốt lõi và 1 sự cố tối kỵ không bao giờ được phép xảy ra. Mọi mốc dự án ở cuối từng chương sẽ nối tiếp trực tiếp từ bản đăng ký này.</p></div>

<h3>Ở công ty làm thế nào</h3>
<p>Ở môi trường đi làm thật, thiết kế hệ thống hiếm khi là màn độc diễn vẽ bảng trong 45 phút — đó là một quy trình làm việc bằng văn bản để phát hiện sai lầm lúc sửa còn rẻ:</p>
<ul>
  <li><strong>Viết Design Doc ngắn trước khi code:</strong> Thường dài 2–5 trang gồm bối cảnh, mục tiêu, phi mục tiêu, bảng ước lượng tải/chi phí, phác thảo API và schema, các phương án đã loại (kèm lý do), kế hoạch triển khai và kế hoạch quay lui (rollback — thực hành ở <a href="/courses/system-design/learn?lessonSlug=sysd-12-1-design-doc">Bài 12.1</a>).</li>
  <li><strong>Tổ chức Design Review (phản biện thiết kế):</strong> Đồng nghiệp và anh chị senior sẽ đặt câu hỏi khó vào các nhánh hỏng ("Redis chết thì sao?", "webhook tới hai lần thì sao?") lúc sửa chỉ tốn vài dòng chữ thay vì đập đi viết lại hàng tuần.</li>
  <li><strong>Ghi lại ADR (Architecture Decision Record — nhật ký quyết định kiến trúc):</strong> Ghi ngắn gọn <em>vì sao</em> đội chọn phương án A thay vì B (ví dụ: vì sao cuongthai.com build Docker ở máy nhà thay vì build trên VPS) để người vào sau hiểu bối cảnh và không vô tình gỡ bỏ hàng rào an toàn.</li>
  <li><strong>Ước lượng chi phí trước khi xin ngân sách:</strong> Tính rõ tiền máy chủ, dung lượng lưu trữ, băng thông ra (egress) và chi phí API bên thứ ba theo mỗi 1.000 người dùng để quản lý nhìn thấy bài toán kinh tế ngay từ đầu.</li>
  <li><strong>Diễn tập tải và chuẩn bị rollback trước ngày mở cửa:</strong> Chạy thử tải trên môi trường staging, kiểm smoke-test, cài cảnh báo ngưỡng đĩa/lỗi và giữ sẵn đường quay lui một bước khi trực sự cố ngày ra mắt.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ul>
  <li><strong>Intern / Fresher — "Dự án của em đang chạy trên 1 VPS. Làm sao em biết lúc nào 1 VPS không còn đủ nữa?"</strong>
    <br /><em>Câu trả lời mẫu:</em> "Em không đoán theo cảm tính mà đo các chỉ số nút thắt ở tải đỉnh: độ trễ p95/p99, mức chiếm CPU, lượng RAM trống, dung lượng đĩa còn lại và thời gian chờ connection pool của PostgreSQL. Nếu tải đỉnh mới chiếm vài phần trăm công suất một máy thì giữ 1 VPS kèm sao lưu tự động là hợp lý; khi một tài nguyên đo được bắt đầu chạm ngưỡng bão hoà, em mới tách CSDL hoặc thêm cache trước."
    <br /><em>Câu hỏi đào sâu "vì sao":</em> "Vì sao lại thêm cache hay tách CSDL trước mà không chia ngay thành microservices?" (Vì tách dịch vụ qua mạng làm tăng độ trễ và điểm hỏng phân tán, còn chỉ mục, cache và tách CSDL giải quyết đúng nút thắt đo được với chi phí vận hành thấp hơn nhiều.)
    <br /><em>Lỗi trả lời hay gặp:</em> Trả lời cứng kiểu "khi có 10.000 người dùng" mà không quy đổi ra QPS đỉnh hay chỉ số tài nguyên đo được.</li>
  <li><strong>1–2 năm — "Trang đăng ký của bên anh cứ sập đúng 5 phút đầu mở cổng dù cả ngày rất vắng. Em xử lý thế nào?"</strong>
    <br /><em>Câu trả lời mẫu:</em> "Tải trung bình cả ngày che mất cú sốc lúc mở cổng. Trước hết, em giới hạn lượng request đi vào hệ thống bằng phòng chờ ảo hoặc trần hàng đợi tính theo công suất phục vụ và ngân sách độ trễ (kết hợp Định luật Little cho giá trị trung bình và giới hạn xả hàng đợi FIFO) để nhóm được vào xử lý xong dưới ngưỡng timeout, tránh đốt CPU cho request đã bỏ cuộc. Song song, em đưa dữ liệu đọc nhiều lên CDN/Redis và đẩy các việc phụ như gửi email ra hàng đợi nền."
    <br /><em>Câu hỏi đào sâu "vì sao":</em> "Vì sao lại chặn sớm hoặc đẩy vào phòng chờ thay vì cứ để tất cả xếp hàng trong app server?" (Như mô phỏng cho thấy, hàng đợi không trần làm thời gian chờ vượt timeout của trình duyệt, kéo tỉ lệ thành công tụt dưới 10% trong khi server vẫn bận rộn làm việc vô ích.)
    <br /><em>Lỗi trả lời hay gặp:</em> Chỉ nói "bật auto-scaling thêm web server" — auto-scaling thường kịp bật sau khi cú sốc 60 giây đã qua, và nhiều web server hơn còn có thể đánh sập CSDL dùng chung nhanh hơn.</li>
  <li><strong>1–2 năm — "Đội có 4 người làm sản phẩm mới, có nên tách sẵn microservices từ đầu để sau đỡ phải sửa không?"</strong>
    <br /><em>Câu trả lời mẫu:</em> "Không nên. Với đội 4 người, microservices kéo theo giao dịch phân tán, theo vết lỗi qua nhiều dịch vụ, nhiều đường ống deploy và xử lý thử lại mạng ngay khi sản phẩm còn đang đổi yêu cầu liên tục. Em sẽ xây một modular monolith chia ranh giới mô-đun và quyền sở hữu bảng thật rõ, rồi sau này chỉ tách riêng phần nào đo được là cần mở rộng độc lập."
    <br /><em>Câu hỏi đào sâu "vì sao":</em> "Cần giữ kỷ luật gì trong monolith để sau này vẫn tách ra được?" (Không JOIN bừa bãi xuyên ranh giới bảng giữa các mô-đun khác nhau, giao tiếp qua interface rõ ràng và không dùng chung trạng thái ngầm.)
    <br /><em>Lỗi trả lời hay gặp:</em> Coi microservices đồng nghĩa với "hiện đại và chịu tải tốt" mà bỏ qua quy mô đội ngũ và chi phí vận hành.</li>
  <li><strong>3+ năm — "Ngày mai có chiến dịch lớn khả năng tải gấp 10 lần dự kiến nhưng không kịp nâng phần cứng CSDL. Em chuẩn bị kiến trúc và vận hành thế nào?"</strong>
    <br /><em>Câu trả lời mẫu:</em> "Bảo vệ luồng ghi cốt lõi và chủ động suy giảm có kiểm soát (graceful degradation): đẩy trang tĩnh và dữ liệu đọc nóng lên CDN/cache TTL ngắn, bật rate limit và phòng chờ ảo ở biên để ghim tốc độ ghi về đúng ngưỡng CSDL hiện tại chịu nổi, tắt tạm các job nền không thiết yếu hoặc tính năng nặng như gợi ý/báo cáo, kiểm tra công tắc tắt nhanh (feature flag), đặt cảnh báo và diễn tập sẵn kịch bản rollback."
    <br /><em>Câu hỏi đào sâu "vì sao":</em> "Dựa vào đâu để quyết định tắt tính năng nào trước?" (Dựa vào mức ưu tiên nghiệp vụ và SLO: giữ luồng thanh toán/đặt chỗ sống còn, tạm giảm các phần không chặn giao dịch chính.)
    <br /><em>Lỗi trả lời hay gặp:</em> Chỉ lo tối ưu vài dòng code sát giờ ra mắt mà quên cắt tải (load shedding), chế độ suy giảm và hàng rào vận hành.</li>
</ul>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Lưu trọn vẹn tệp <code>01-uoc-luong-tai.mjs</code> ở trên vào <code>chay/sysd-0-8-bat-dau-tai-day/01-uoc-luong-tai.mjs</code> (hoặc thư mục làm việc của bạn), chạy với giả định mặc định, rồi chạy lại với <code>DAU=50000 SPIKE=30</code>. So sánh QPS trung bình với QPS đỉnh và ghi chú vì sao kết luận nhảy từ 5,8% lên 347,2%.</li>
<li>Chạy lại <code>01-uoc-luong-tai.mjs</code> lần thứ ba bằng chính các biến môi trường (<code>DAU</code>, <code>REQ_PER_USER</code>, <code>SPIKE</code>, <code>SERVER_RPS</code>) ước lượng cho <strong>đề tài dự án cuối khoá</strong> bạn vừa chọn ở trên.</li>
<li>Lưu và chạy trọn vẹn tệp <code>02-mo-phong-sap-ra-mat.mjs</code>. Sau đó mở tệp, sửa Phương án B trong mảng <code>scenarios</code>: đầu tiên đổi <code>maxQueue</code> từ <code>120</code> lên <code>400</code> rồi chạy lại — Định luật Little về mặt toán học vẫn đúng (thời gian chờ kéo dài tiến tới ~10 giây), nhưng hàng đợi đã <strong>vượt ngân sách timeout 5 giây của client</strong>, khiến <code>Timeout (&gt;5s)</code> vọt từ <code>0</code> lên <code>1103 (34.8%)</code> và CPU bỏ phí tăng từ <code>0.0s</code> lên <code>27.6s</code>. Tiếp theo trả <code>maxQueue: 120</code> và hạ <code>clientTimeoutMs</code> xuống <code>2000</code> — quan sát nhãn tự đổi thành <code>Timeout (&gt;2s)</code> và vọt lên <code>845 (26.6%)</code> (xong nhớ trả tệp về giá trị cũ).</li>
<li>Viết một bản đăng ký ngắn 5–7 dòng cho dự án cuối khoá của bạn: tên hệ thống, đối tượng dùng, QPS đỉnh ước tính từ bước 2 và một sự cố lớn nhất hệ thống tuyệt đối không được mắc.</li>
</ol>
<p><strong>Đạt khi:</strong> bạn lưu và chạy thành công cả hai tệp Node trên máy, ghi được con số QPS đỉnh và dung lượng 3 năm cho đề tài của mình, tận mắt thấy ở Phương án B số lượt <code>Timeout</code> vọt từ <code>0</code> lên <code>1103</code> khi nâng <code>maxQueue = 400</code> vượt ngân sách timeout 5 giây của client (và lên <code>845</code> khi hạ <code>clientTimeoutMs = 2000</code>), và hoàn thành bản đăng ký đề tài 5–7 dòng.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">QPS — Queries Per Second (Truy vấn mỗi giây)</span><span class="v">Số yêu cầu hệ thống nhận hoặc phục vụ trong một giây; luôn thiết kế theo QPS đỉnh thay vì chỉ nhìn trung bình ngày.</span></div>
  <div class="kv"><span class="k">Phân vị độ trễ (p50 / p95 / p99)</span><span class="v">Mốc thời gian mà 50% (trung vị), 95% và 99% số request hoàn tất nhanh hơn hoặc bằng mốc đó; p95/p99 bắt trải nghiệm chậm ở "đuôi" mà trung bình che khuất.</span></div>
  <div class="kv"><span class="k">Flash-sale spike (Cú sốc mở bán đột biến)</span><span class="v">Lưu lượng tăng vọt tập trung trong vài chục giây tới vài phút (mở bán vé, đăng ký tín chỉ, ra mắt sản phẩm).</span></div>
  <div class="kv"><span class="k">Little's Law (Định luật Little: L = λ × W)</span><span class="v">Số việc trung bình trong hệ ổn định (L) bằng tốc độ đến trung bình được nhận vào hệ (λ) nhân thời gian ở lại trung bình (W); khi máy chủ bão hoà 100% và phần dư bị chặn ở cửa, λ bằng công suất phục vụ (μ).</span></div>
  <div class="kv"><span class="k">Admission control / Waiting room (Kiểm soát vào / Phòng chờ ảo)</span><span class="v">Giới hạn lượng request vào cùng lúc để người đã vào hoàn tất gọn trong ngưỡng timeout thay vì làm cả hệ thống timeout dây chuyền.</span></div>
  <div class="kv"><span class="k">Trade-off (Đánh đổi)</span><span class="v">Chủ động chấp nhận một cái giá để đổi lấy lợi ích cần hơn (ví dụ nhanh nhờ cache đổi lấy dữ liệu có thể cũ vài giây).</span></div>
  <div class="kv"><span class="k">SLI &amp; SLO (Chỉ số &amp; Mục tiêu mức dịch vụ)</span><span class="v">SLI là chỉ số đo chất lượng thực tế (như độ trễ p99 hay tỉ lệ lỗi); SLO là ngưỡng cam kết trên chỉ số đó (ví dụ 99,9%/tháng 30 ngày tương đương tối đa 43,20 phút gián đoạn).</span></div>
  <div class="kv"><span class="k">Design doc &amp; ADR (Tài liệu thiết kế &amp; Nhật ký quyết định)</span><span class="v">Văn bản trình bày phương án thiết kế trước khi code (design doc) và ghi lại lý do của các quyết định dài hạn (ADR).</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Thiết kế hệ thống giống mở rộng một bếp ăn từ 10 lên 10.000 suất/ngày: mỗi khối (cache, hàng đợi, load balancer, sharding, rate limiter) giải quyết một nút thắt thật và đều có cái giá phải trả.</li>
  <li>Kiến trúc backend đi qua năm chặng: mainframe → client-server → web 3 tầng → cloud (AWS S3/EC2 năm 2006) → microservices và SRE — hãy chọn mức đơn giản nhất khớp với tải thật và cỡ đội ngũ của bạn.</li>
  <li>Những vụ ra mắt sập nổi tiếng (HealthCare.gov 10/2013, Ticketmaster bán vé Taylor Swift 11/2022, Fail whale của Twitter) cùng các sự cố thật của cuongthai.com đều chung một gốc: thiết kế không khớp tải thật và điều kiện chạy thật.</li>
  <li>QPS trung bình che giấu cú sốc mở cổng (23,15 req/s trung bình so với 694,44 req/s lúc đỉnh); chỉ riêng việc đặt trần hàng đợi FIFO trong ngân sách timeout của client (dựa trên công suất phục vụ và Định luật Little) đã kéo tỉ lệ timeout từ 90,4% về 0% trên đúng cùng một máy chủ.</li>
  <li>Khoá học này đi sâu hơn hẳn khung phỏng vấn 45 phút: có con số đo, schema CSDL, mô hình chi phí, sự cố thật, design doc và mã dựng thử chạy được, gắn liền với dự án xuyên suốt khoá.</li>
  <li>Hãy đăng ký đề tài dự án cuối khoá ngay hôm nay để mọi bài Lab/Mốc dự án ở các chương sau tích luỹ thẳng cho buổi bảo vệ ở Chương 13.</li>
</ul>

<h3>📚 Tài liệu đầy đủ</h3>
<p><strong>Sách gối đầu giường:</strong> <em>Designing Data-Intensive Applications</em> (Martin Kleppmann, 2017) cho nền tảng chuyên sâu về hệ dữ liệu; <em>System Design Interview — An Insider's Guide</em> tập 1 &amp; 2 (Alex Xu) dùng làm danh mục bài toán đối chiếu song song với cách tiếp cận thực chiến của khoá này.</p>
<a class="link-card" href="https://sre.google/sre-book/table-of-contents/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Google — Site Reliability Engineering (sách trực tuyến miễn phí, 2016)</span><span class="lc-sub">Tài liệu gốc về SLO, ngân sách lỗi (error budget), cắt tải (load shedding) và xử lý sập dây chuyền.</span></span>
</a>
<a class="link-card" href="https://github.com/donnemartin/system-design-primer" target="_blank" rel="noopener">
  <span class="lc-ico">🗺️</span>
  <span class="lc-body"><span class="lc-title">The System Design Primer (GitHub)</span><span class="lc-sub">Bản đồ mã nguồn mở rất phổ biến về các khối xây dựng hệ thống, đánh đổi và các bài toán kinh điển.</span></span>
</a>
<a class="link-card" href="https://aws.amazon.com/builders-library/" target="_blank" rel="noopener">
  <span class="lc-ico">🏗️</span>
  <span class="lc-body"><span class="lc-title">Amazon Builders' Library</span><span class="lc-sub">Loạt bài do kỹ sư Amazon viết về timeout, thử lại có giãn cách, chống quá tải và vận hành hệ phân tán.</span></span>
</a>
<a class="link-card" href="https://discord.com/blog/how-discord-stores-trillions-of-messages" target="_blank" rel="noopener">
  <span class="lc-ico">💬</span>
  <span class="lc-body"><span class="lc-title">Discord Engineering — How Discord Stores Trillions of Messages (2023)</span><span class="lc-sub">Bài viết kỹ thuật chính thức kể hành trình chuyển kho tin nhắn MongoDB → Cassandra → ScyllaDB theo tải thật.</span></span>
</a>
<a class="link-card" href="https://stripe.com/blog/idempotency" target="_blank" rel="noopener">
  <span class="lc-ico">💳</span>
  <span class="lc-body"><span class="lc-title">Stripe Engineering — Designing robust and predictable APIs with idempotency</span><span class="lc-sub">Cách Stripe ngăn trừ tiền hai lần khi mạng chập chờn và ứng dụng gửi lại yêu cầu thanh toán.</span></span>
</a>
<a class="link-card" href="https://developers.cloudflare.com/waiting-room/" target="_blank" rel="noopener">
  <span class="lc-ico">🚦</span>
  <span class="lc-body"><span class="lc-title">Cloudflare Waiting Room Documentation</span><span class="lc-sub">Tài liệu chính thức về phòng chờ ảo ở biên mạng giúp hấp thụ cú sốc mở bán mà không làm sập máy chủ gốc.</span></span>
</a>
<a class="link-card" href="https://docs.aws.amazon.com/wellarchitected/latest/reducing-scope-of-impact-with-cell-based-architecture/reducing-scope-of-impact-with-cell-based-architecture.html" target="_blank" rel="noopener">
  <span class="lc-ico">🧱</span>
  <span class="lc-body"><span class="lc-title">AWS Well-Architected — Cell-Based Architecture</span><span class="lc-sub">Tài liệu chính thức của AWS về cách chia hệ lớn thành các tế bào độc lập để giới hạn vùng ảnh hưởng sự cố.</span></span>
</a>
<div class="note-ct"><p><strong>Bài tiếp theo:</strong> <a href="/courses/system-design/learn?lessonSlug=sysd-0-9-bat-dau-hoc-xong">Bắt đầu tại đây (2/2)</a> — khoá này đi xa hơn luyện phỏng vấn ở những điểm nào, nhịp học từng tuần và cách hoàn thành từng bản design doc.</p></div>
</div>
`,
    },
    {
      title: "Start here (2/2) — What you can do after this course, and how it differs from interview prep|||Bắt đầu tại đây (2/2) — Học xong làm được gì, và khác gì luyện phỏng vấn",
      slug: "sysd-0-9-bat-dau-hoc-xong",
      type: "LESSON",
      isFreePreview: true,
      description: "Phân biệt thiết kế hệ thống thực chiến với khung phỏng vấn 45 phút qua demo SQLite và mô hình chi phí, vạch rõ lộ trình 3 khoá và nhịp học tạo Design Doc nộp được sau mỗi chương.",
      content: `
${G00_9}
<div class="ml-en">
<span class="eyebrow">Section 0 · Start here (2/2) · Outcomes, gap from interviews, and study method</span>
<h2>Whiteboard boxes are only the opening 20% — after this course, you can hand over a design with schemas, cost math, failure plans, and a runnable prototype</h2>
<p class="lead">In <a href="/courses/system-design/learn?lessonSlug=sysd-0-8-bat-dau-tai-day">Start here (1/2)</a>, you saw why launches collapse when peak load outruns assumptions. This second half answers the three practical questions every student asks before committing to Section 0 and 13 chapters (14 modules total): how does real system design differ from a 45-minute interview drill, what concrete things will you be able to ship and defend after finishing, and what weekly study rhythm turns every chapter into a portfolio-ready design document?</p>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/api-design/learn?lessonSlug=api-11-1-khung">API &amp; System Design — 11.1 API design interview framework</a> and <a href="/courses/interview-prep/learn?lessonSlug=pv-7-3-system-design">IT Interview Prep — 7.3 System design for juniors</a>: you already have the 4-to-5-step whiteboard rhythm for a 45-minute interview and a checklist for explaining your own project's HTTP endpoints. This lesson does not repeat that interview script — instead, we dissect the engineering gap between a 45-minute sketch and a buildable production design, prove that gap with two runnable Node.js demos, map how three backend courses connect, and lay out your weekly study plan.</p></div>

<h3>How this course differs from 45-minute interview prep</h3>
<p>Think of building a real house. A 45-minute system design interview is like showing an <strong>architectural concept sketch</strong> to a client: "the living room faces south, the kitchen sits next to the dining table, two bathrooms upstairs." That sketch is valuable — it proves you understand layout and constraints. Now try handing that brochure sketch to a construction crew. They will immediately ask: what pipe diameter handles peak morning water pressure, how much load does that steel beam carry, what is the exact bill of materials, and where is the shut-off valve if a pipe bursts on the third floor?</p>
<p>Interview prep trains you to speak clearly for 45 minutes under a ticking clock. Production system design trains you to hand a blueprint to teammates (or defend it before a capstone jury and senior reviewers) where every box is backed by a database constraint, a failure path, a dollar estimate, and a small working spike.</p>

<table>
  <thead>
    <tr><th>Dimension</th><th>45-minute interview prep (<a href="/courses/api-design/learn?lessonSlug=api-11-1-khung">api-design Ch11</a> / <a href="/courses/interview-prep/learn?lessonSlug=pv-7-3-system-design">interview-prep Ch7</a>)</th><th>System Design in Practice (this course)</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Primary deliverable</strong></td><td>Verbal walkthrough + whiteboard boxes within 45 minutes.</td><td>A written <strong>Design Doc</strong> (requirements, estimates, SQL schema, failure modes, cost table, rollout/rollback plan) + runnable prototype.</td></tr>
    <tr><td><strong>Data model &amp; schema</strong></td><td>One sentence: "Store bookings in a PostgreSQL table."</td><td>Exact columns, data types, <code>UNIQUE</code> / <code>CHECK</code> / exclusion constraints, indexes, row-size estimates, and migration safety.</td></tr>
    <tr><td><strong>Concurrency &amp; failures</strong></td><td>Name-drop "use a lock" or "add an idempotency key."</td><td>Reproduce the race condition in code, enforce atomicity in the database, trace partial failures (webhook before redirect, Redis crash, timeout mid-write).</td></tr>
    <tr><td><strong>Cost &amp; budget</strong></td><td>Rarely calculated in dollars per month.</td><td>Compute monthly VPS vs managed cloud spend, egress bandwidth (paid egress vs zero-egress R2), LLM token overhead, and daily hard spending caps.</td></tr>
    <tr><td><strong>Operations &amp; deploy</strong></td><td>Stops once the final architecture diagram is drawn.</td><td>Zero-downtime deploy guards, preventing racing deploys, environment sandboxes, smoke tests, alerts, and rollback steps.</td></tr>
    <tr><td><strong>Proof</strong></td><td>Logical reasoning on a whiteboard.</td><td>Measured numbers from local Node.js / SQLite / Redis / k6 experiments before locking in the architecture.</td></tr>
  </tbody>
</table>

<p>Notice how the whiteboard sketch is only the top visible layer of a real engineering design — four deeper layers sit underneath it:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Layer 1 · Whiteboard (20%)</span><span class="lz-v">High-level boxes and arrows (CDN → API → Cache → DB → Queue) — where most 45-minute interviews end.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 2 · Schema &amp; Invariants</span><span class="lz-v">Exact SQL constraints (<code>UNIQUE</code>, <code>CHECK</code>, ledger rules, idempotency keys) that make bad states impossible even under concurrent traffic.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 3 · Failure &amp; Concurrency</span><span class="lz-v">What breaks when two requests collide, a proxy times out, a cache expires, or two deploy pipelines race — and the concrete guard for each.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 4 · Cost &amp; Ceilings</span><span class="lz-v">Monthly compute, storage, egress, and external API math plus soft/hard spending caps so traffic spikes or bugs cannot drain your card.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 5 · Spike &amp; Ops Plan</span><span class="lz-v">A small runnable prototype proving the trickiest claim, paired with migration order, smoke tests, monitoring, and one-step rollback.</span></div>
</div>

<h3>What breaks when you stop at "drawing boxes" — real incidents from student platforms to production</h3>
<p>When a team draws clean boxes on a slide deck and skips Layers 2 through 5, production quickly exposes every missing detail. Look at three real operational failures from <code>cuongthai.com</code> that never appear on a standard interview diagram:</p>

<div class="note-ct"><p><strong>Three real "missing layer" incidents on cuongthai.com (exact operational facts):</strong></p>
<ul>
  <li><strong>Racing deploys (03/07/2026 &amp; 06/07/2026):</strong> On a whiteboard, CI/CD is a single tidy arrow: <em>Git push → Build → Deploy VPS</em>. In reality, two automatic deploy workflows triggered by pushes to <code>main</code> raced each other. On 03/07/2026, the feed returned HTTP 500 because the database schema lagged behind the new container image; on 06/07/2026, two runs raced to recreate the backend container, leaving an <code>Exited (137)</code> crash and an orphan container. Fix: remove deploy-on-push completely and deploy through a single manual script with a fixed step order.</li>
  <li><strong>Desktop release collisions (19–20/08/2026) &amp; wrong Git push (23/09/2026):</strong> Multiple working sessions clicked release concurrently, producing <strong>11 version bumps in 4.5 hours</strong> — some bumped versions were never published (everyone assumed another session finished them), while one version was built twice on top of the same release because GitHub Actions <code>concurrency:</code> <em>queues</em> duplicate runs rather than <em>blocking</em> them. A month later (23/09/2026), the deploy script pushed <code>HEAD</code> at push time rather than the exact deployed commit SHA, leaking 26 undeployed commits to GitHub. Fix: lock the exact commit SHA at deploy start, enforce a single release script that checks no build is running and the version was never published, verify the uploaded artifact list, and add a second workflow-level guard blocking overwrites.</li>
  <li><strong>The LLM pricing illusion &amp; unguarded background jobs:</strong> On paper, a cheap per-request LLM rate looks harmless. Real measurements on cuongthai.com's AI gateway revealed that a model with a cheaper unit price actually cost <em>several times more</em> inside an agent tool loop because the gateway wrapped thousands of hidden tokens per loop; GPT reasoning models also bill hidden <code>reasoning_tokens</code> the user never sees, and one model (later dropped) completely ignored <code>max_tokens</code>, rendering token ceilings useless. Meanwhile, a forgotten environment variable once left scheduled morning AI posts running and billing automatically. Fix: background AI jobs default to <strong>OFF</strong>, paired with two-tier daily dollar ceilings (soft cap disables background jobs, hard cap pauses all AI calls) and per-user/IP question limits.</li>
</ul></div>

<div class="callout warn"><p><strong>What if…?</strong> (1) <em>"What if during my SWP391 capstone defense for LabFlow, a lecturer looks at my architecture slide and asks: 'Two student teams click Book on room LAB-302 at 07:00:00.005 — walk me through which line stops double-booking'?"</em> Saying "we check in Express if the room is free" will fail that question on the spot; showing the database <code>UNIQUE</code> / exclusion constraint and idempotency key wins full marks. (2) <em>"What if during OJT at FPT Software, my tech lead asks how much extra cloud bill my new video/AI feature adds at 20,000 users?"</em> Knowing how to build a 30-line cost script turns a guess into a professional engineering estimate.</p></div>

<div class="callout danger"><p><strong>Attacker angle — exploiting missing layers (Race Conditions &amp; Denial of Wallet):</strong> Attackers do not wait politely for average traffic. First, they exploit <strong>check-then-act race conditions</strong> by firing dozens of identical requests in the same millisecond (via parallel HTTP connections) to book the last seat twice, redeem a single-use voucher repeatedly, or double-spend wallet credits when the app only checks in code without database constraints. Second, they run <strong>Denial of Wallet</strong> attacks: instead of flooding your server until CPU melts, they repeatedly hit your costliest paths — unthrottled AI agent prompts or large media downloads on a paid-egress bucket — to run up a massive cloud bill overnight. Defense lives in Layer 2 and Layer 4: atomic database constraints (<code>UNIQUE</code>, <code>CHECK</code>, transactions), zero-egress object storage or CDN caching for media, strict per-user/IP rate limits on questions, and hard daily spending caps.</p></div>

<h3>Run it yourself: see the gap between "boxes" and "real design" in Node 22+</h3>
<p>Do not take those warnings on faith — prove both gaps right now on your own machine. Both scripts below use pure Node.js with zero external packages (run on macOS, Windows, or Linux; outputs below were captured on the authoring machine: macOS arm64, Node v26.8.1 — your machine's runtime version may differ slightly while the logic and numbers stay identical). Note for Node 22 LTS learners: <code>node:sqlite</code> works with no flags starting in Node 22.13 / 23.4 (earlier Node 22 builds require <code>--experimental-sqlite</code>).</p>

<p><strong>Demo 1 — Why "check in app code" fails while a production schema holds (<code>node:sqlite</code>):</strong> Save the complete script below as <code>chay/sysd-0-9-bat-dau-hoc-xong/01-khoang-cach-schema-sqlite.mjs</code> and run it. It tests the exact same concurrent LabFlow booking collision (<code>sv_an</code> and <code>sv_binh</code> booking room <code>LAB-302</code> at <code>2026-12-05T08:00</code>, followed by <code>sv_an</code> retrying after a Wi-Fi drop) against a whiteboard-level table vs a production-constrained schema:</p>

<pre><code class="language-javascript"><span class="tok-comment">// 01-khoang-cach-schema-sqlite.mjs</span>
<span class="tok-comment">// Compare "interview-box" code (app-level check without DB constraints)</span>
<span class="tok-comment">// against a production schema (UNIQUE + CHECK + Idempotency-Key + BEGIN IMMEDIATE)</span>
<span class="tok-comment">// using Node's built-in node:sqlite (DatabaseSync).</span>

import { DatabaseSync } from 'node:sqlite';

const db = new DatabaseSync(':memory:');

<span class="tok-comment">// ============================================================</span>
<span class="tok-comment">// A. "WHITEBOARD BOX": table without constraints, check in app</span>
<span class="tok-comment">// ============================================================</span>
db.exec(&#96;
  CREATE TABLE naive_bookings (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    room_id TEXT NOT NULL,
    slot_key TEXT NOT NULL,
    student_id TEXT NOT NULL
  );
&#96;);

function naiveCheckFree(roomId, slotKey) {
  const row = db
    .prepare('SELECT COUNT(*) AS cnt FROM naive_bookings WHERE room_id = ? AND slot_key = ?')
    .get(roomId, slotKey);
  return row.cnt === 0;
}

function naiveInsert(roomId, slotKey, studentId) {
  const res = db
    .prepare('INSERT INTO naive_bookings (room_id, slot_key, student_id) VALUES (?, ?, ?)')
    .run(roomId, slotKey, studentId);
  return Number(res.lastInsertRowid);
}

console.log('=== A. CHI VE HOP (CHECK-THEN-ACT O APP, KHONG RANG BUOC CSDL) ===');
<span class="tok-comment">// Simulate two concurrent requests arriving at the same millisecond:</span>
<span class="tok-comment">// Both read BEFORE either writes (classic TOCTOU — Time-of-Check to Time-of-Use — race window).</span>
const anSeesFree = naiveCheckFree('LAB-302', '2026-12-05T08:00');
const binhSeesFree = naiveCheckFree('LAB-302', '2026-12-05T08:00');
console.log(&#96;07:00:00.001 sv_an   kiem tra phong LAB-302 -&gt; trong? &#36;{anSeesFree}&#96;);
console.log(&#96;07:00:00.002 sv_binh kiem tra phong LAB-302 -&gt; trong? &#36;{binhSeesFree}&#96;);

if (anSeesFree) {
  const id1 = naiveInsert('LAB-302', '2026-12-05T08:00', 'sv_an');
  console.log(&#96;07:00:00.004 sv_an   INSERT thanh cong -&gt; 201 Created (booking #&#36;{id1})&#96;);
}
if (binhSeesFree) {
  const id2 = naiveInsert('LAB-302', '2026-12-05T08:00', 'sv_binh');
  console.log(&#96;07:00:00.005 sv_binh INSERT thanh cong -&gt; 201 Created (booking #&#36;{id2})  &lt;-- DAT TRUNG!&#96;);
}

<span class="tok-comment">// sv_an's phone lost the response on flaky Wi-Fi and retries the exact same request</span>
const retrySeesFree = naiveCheckFree('LAB-302', '2026-12-05T08:00');
console.log(
  &#96;07:00:02.000 sv_an   gui lai (rot mang) -&gt; trong? &#36;{retrySeesFree} -&gt; nhan 409 loi gia du thuc te da dat duoc!&#96;
);

const naiveRows = db
  .prepare('SELECT id, room_id, slot_key, student_id FROM naive_bookings ORDER BY id')
  .all();
console.log(&#96;Tong so dong trong naive_bookings cho 1 khung gio: &#36;{naiveRows.length}&#96;);
for (const r of naiveRows) {
  console.log(&#96;  row #&#36;{r.id}: room=&#36;{r.room_id} slot=&#36;{r.slot_key} student=&#36;{r.student_id}&#96;);
}

<span class="tok-comment">// ============================================================</span>
<span class="tok-comment">// B. PRODUCTION DESIGN: UNIQUE + CHECK + Idempotency-Key + BEGIN IMMEDIATE</span>
<span class="tok-comment">// ============================================================</span>
db.exec(&#96;
  CREATE TABLE prod_bookings (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    room_id TEXT NOT NULL,
    slot_key TEXT NOT NULL,
    student_id TEXT NOT NULL CHECK (length(student_id) &gt; 0),
    idempotency_key TEXT NOT NULL,
    UNIQUE (room_id, slot_key),
    UNIQUE (student_id, idempotency_key)
  );
&#96;);

function bookSafely({ roomId, slotKey, studentId, idempotencyKey }) {
  db.exec('BEGIN IMMEDIATE');
  try {
    <span class="tok-comment">// 1. Check (student_id, idempotency_key) first so retries are scoped per student</span>
    const existingByKey = db
      .prepare(
        'SELECT id, room_id, slot_key FROM prod_bookings WHERE student_id = ? AND idempotency_key = ?'
      )
      .get(studentId, idempotencyKey);
    if (existingByKey) {
      db.exec('COMMIT');
      if (existingByKey.room_id !== roomId || existingByKey.slot_key !== slotKey) {
        return {
          status: 422,
          code: 'IDEMPOTENCY_KEY_REUSED',
          bookingId: null,
        };
      }
      return {
        status: 200,
        code: 'IDEMPOTENT_REPLAY',
        bookingId: existingByKey.id,
      };
    }

    <span class="tok-comment">// 2. Insert directly; database UNIQUE(room_id, slot_key) is the final source of truth</span>
    const res = db
      .prepare(
        'INSERT INTO prod_bookings (room_id, slot_key, student_id, idempotency_key) VALUES (?, ?, ?, ?)'
      )
      .run(roomId, slotKey, studentId, idempotencyKey);
    db.exec('COMMIT');
    return {
      status: 201,
      code: 'CREATED',
      bookingId: Number(res.lastInsertRowid),
    };
  } catch (err) {
    db.exec('ROLLBACK');
    if (String(err.message).includes('prod_bookings.room_id, prod_bookings.slot_key')) {
      return {
        status: 409,
        code: 'SLOT_ALREADY_BOOKED',
        bookingId: null,
      };
    }
    throw err;
  }
}

console.log('');
console.log('=== B. THIET KE THAT (UNIQUE + CHECK + IDEMPOTENCY KEY + BEGIN IMMEDIATE) ===');

const r1 = bookSafely({
  roomId: 'LAB-302',
  slotKey: '2026-12-05T08:00',
  studentId: 'sv_an',
  idempotencyKey: 'req-an-001',
});
console.log(&#96;07:00:00.001 sv_an   (key=req-an-001)       -&gt; HTTP &#36;{r1.status} &#36;{r1.code} (booking #&#36;{r1.bookingId})&#96;);

const r2 = bookSafely({
  roomId: 'LAB-302',
  slotKey: '2026-12-05T08:00',
  studentId: 'sv_binh',
  idempotencyKey: 'req-binh-001',
});
console.log(&#96;07:00:00.002 sv_binh (key=req-binh-001)     -&gt; HTTP &#36;{r2.status} &#36;{r2.code}&#96;);

const r3 = bookSafely({
  roomId: 'LAB-302',
  slotKey: '2026-12-05T08:00',
  studentId: 'sv_an',
  idempotencyKey: 'req-an-001',
});
console.log(&#96;07:00:02.000 sv_an   (retry cung key/ca)    -&gt; HTTP &#36;{r3.status} &#36;{r3.code} (booking #&#36;{r3.bookingId})&#96;);

const r4 = bookSafely({
  roomId: 'LAB-305',
  slotKey: '2026-12-05T08:00',
  studentId: 'sv_an',
  idempotencyKey: 'req-an-001',
});
console.log(&#96;07:00:03.000 sv_an   (nham key sang LAB-305)-&gt; HTTP &#36;{r4.status} &#36;{r4.code}&#96;);

const r5 = bookSafely({
  roomId: 'LAB-302',
  slotKey: '2026-12-05T08:00',
  studentId: 'sv_chi',
  idempotencyKey: 'req-an-001',
});
console.log(&#96;07:00:04.000 sv_chi  (doan key cua sv_an)   -&gt; HTTP &#36;{r5.status} &#36;{r5.code}&#96;);

const prodRows = db
  .prepare('SELECT id, room_id, slot_key, student_id, idempotency_key FROM prod_bookings ORDER BY id')
  .all();
console.log(&#96;Tong so dong trong prod_bookings cho 1 khung gio: &#36;{prodRows.length}&#96;);
for (const r of prodRows) {
  console.log(&#96;  row #&#36;{r.id}: room=&#36;{r.room_id} slot=&#36;{r.slot_key} student=&#36;{r.student_id} key=&#36;{r.idempotency_key}&#96;);
}

db.close();</code></pre>

<pre><code class="language-bash">node chay/sysd-0-9-bat-dau-hoc-xong/01-khoang-cach-schema-sqlite.mjs</code></pre>
<div class="out">=== A. CHI VE HOP (CHECK-THEN-ACT O APP, KHONG RANG BUOC CSDL) ===
07:00:00.001 sv_an   kiem tra phong LAB-302 -&gt; trong? true
07:00:00.002 sv_binh kiem tra phong LAB-302 -&gt; trong? true
07:00:00.004 sv_an   INSERT thanh cong -&gt; 201 Created (booking #1)
07:00:00.005 sv_binh INSERT thanh cong -&gt; 201 Created (booking #2)  &lt;-- DAT TRUNG!
07:00:02.000 sv_an   gui lai (rot mang) -&gt; trong? false -&gt; nhan 409 loi gia du thuc te da dat duoc!
Tong so dong trong naive_bookings cho 1 khung gio: 2
  row #1: room=LAB-302 slot=2026-12-05T08:00 student=sv_an
  row #2: room=LAB-302 slot=2026-12-05T08:00 student=sv_binh

=== B. THIET KE THAT (UNIQUE + CHECK + IDEMPOTENCY KEY + BEGIN IMMEDIATE) ===
07:00:00.001 sv_an   (key=req-an-001)       -&gt; HTTP 201 CREATED (booking #1)
07:00:00.002 sv_binh (key=req-binh-001)     -&gt; HTTP 409 SLOT_ALREADY_BOOKED
07:00:02.000 sv_an   (retry cung key/ca)    -&gt; HTTP 200 IDEMPOTENT_REPLAY (booking #1)
07:00:03.000 sv_an   (nham key sang LAB-305)-&gt; HTTP 422 IDEMPOTENCY_KEY_REUSED
07:00:04.000 sv_chi  (doan key cua sv_an)   -&gt; HTTP 409 SLOT_ALREADY_BOOKED
Tong so dong trong prod_bookings cho 1 khung gio: 1
  row #1: room=LAB-302 slot=2026-12-05T08:00 student=sv_an key=req-an-001</div>

<p>Read those two outputs side by side. In Mode A, the Express code "looked right" on a slide, yet two students walked away with <code>201 Created</code> for the same room, and the student whose Wi-Fi blinked received a confusing <code>409</code> error against his own booking. In Mode B, moving the invariants into the schema (<code>UNIQUE (room_id, slot_key)</code> + per-student <code>UNIQUE (student_id, idempotency_key)</code> + <code>BEGIN IMMEDIATE</code>) makes double-booking physically impossible, scopes retries strictly to the caller (so <code>sv_chi</code> guessing <code>req-an-001</code> gets <code>409</code> rather than leaking <code>sv_an</code>'s booking), and rejects reusing an old key for a different room/slot with <code>422 IDEMPOTENCY_KEY_REUSED</code> (see also <a href="/courses/api-design/learn?lessonSlug=api-5-1-idempotency">API Design 5.1</a> and <a href="/courses/postgresql/learn?lessonSlug=postgresql-11-4-khoa-deadlock">PostgreSQL 11.4</a>). Note that <code>BEGIN IMMEDIATE</code> is <strong>SQLite-specific syntax</strong>: it acquires the write lock as soon as the transaction opens so two writers cannot read before either writes — do <em>not</em> paste <code>BEGIN IMMEDIATE</code> into PostgreSQL (PostgreSQL will reject it as a syntax error; there you use standard <code>BEGIN</code> paired with constraints or row locks).</p>

<p>When you deploy on <strong>PostgreSQL</strong> instead of SQLite — especially when lab bookings have arbitrary start/end timestamps rather than fixed 1-hour slots — PostgreSQL adds two tools SQLite does not have: row-level <code>SELECT … FOR UPDATE SKIP LOCKED</code> (locks matching rows for writing, while <code>SKIP LOCKED</code> skips rows already locked by another transaction instead of waiting in line) and <strong>GiST exclusion constraints</strong> (we dive deep into these in <a href="/courses/system-design/learn?lessonSlug=sysd-9-2-chong-trung">Lesson 9.2</a>). Here is the exact PostgreSQL schema you will write in a real Design Doc — using <code>TSTZRANGE</code> (a timestamp range with time zone, e.g., <code>[08:15, 09:45)</code>), the overlap operator <code>&amp;&amp;</code> (true when two time ranges intersect), and the <code>GiST</code> / <code>btree_gist</code> index extension (which lets one exclusion constraint combine equality <code>room_id WITH =</code> and range overlap <code>time_range WITH &amp;&amp;</code>). Notice the <code>CHECK</code> also explicitly bans empty ranges (like <code>[t, t)</code>) and unbounded ranges (like <code>[start,)</code>), because <code>lower()</code>/<code>upper()</code> return <code>NULL</code> on those, making <code>lower &lt; upper</code> evaluate to <code>UNKNOWN</code> — which SQL <code>CHECK</code> would let through, letting a single <code>[start,)</code> row lock a room forever via <code>EXCLUDE USING gist</code> (<em>illustrative SQL — not executed in this lesson; requires PostgreSQL + <code>btree_gist</code>; the equivalent single-slot uniqueness guard ran in Demo 1 above</em>):</p>

<pre><code class="language-sql"><span class="tok-comment">-- PostgreSQL production schema for overlapping room booking ranges</span>
<span class="tok-comment">-- (Illustrative SQL — not executed here; requires PostgreSQL + btree_gist)</span>
CREATE EXTENSION IF NOT EXISTS btree_gist;

CREATE TABLE lab_bookings (
  id              BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  room_id         TEXT NOT NULL,
  student_id      TEXT NOT NULL CHECK (length(student_id) &gt; 0),
  time_range      TSTZRANGE NOT NULL,
  idempotency_key TEXT NOT NULL,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  CHECK (
    NOT isempty(time_range)
    AND NOT lower_inf(time_range)
    AND NOT upper_inf(time_range)
    AND lower(time_range) &lt; upper(time_range)
  ),
  UNIQUE (student_id, idempotency_key),
  EXCLUDE USING gist (room_id WITH =, time_range WITH &amp;&amp;)
);</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Trap — "I already wrote <code>if (!existing)</code> in Express/Prisma, so I don't need database constraints."</strong> In Node.js, every <code>await</code> hands control back to the event loop, and in production multiple container instances run in parallel. Between your <code>SELECT</code> and your <code>INSERT</code>, another request easily slips in and passes the exact same <code>if</code> check. Application checks are for friendly validation messages; <strong>database constraints are the actual safety net</strong>. Never ship a contentious write path (rooms, tickets, balances, coupons) without a constraint in the schema.</p></div>

<p><strong>Demo 2 — Why cost math changes architectural choices before you write code:</strong> Save the complete script below as <code>chay/sysd-0-9-bat-dau-hoc-xong/02-mo-hinh-chi-phi-he-thong.mjs</code> and run it across three <strong>DAU</strong> (<em>Daily Active Users</em>) scales. All unit prices inside the script are <em>illustrative assumptions</em> (for example <code>$0.09/GB</code> paid egress vs <code>$0/GB</code> zero-egress R2, <code>$0.002</code> per naive 1-turn AI question, <code>×6</code> agent tool-loop multiplier) so you can plug in current vendor rates for your own project:</p>

<pre><code class="language-javascript"><span class="tok-comment">// 02-mo-hinh-chi-phi-he-thong.mjs</span>
<span class="tok-comment">// Illustrative monthly cost calculator comparing:</span>
<span class="tok-comment">//   (1) Object storage with egress fees vs zero-egress (like Cloudflare R2)</span>
<span class="tok-comment">//   (2) Naive single-turn LLM cost vs real agent tool-loop cost + daily hard cap</span>
<span class="tok-comment">// All unit rates below are ILLUSTRATIVE ASSUMPTIONS so you can plug in live prices.</span>
<span class="tok-comment">//</span>
<span class="tok-comment">// Default run (3 scales: 500 / 5,000 / 50,000 DAU — Daily Active Users):</span>
<span class="tok-comment">//   node chay/sysd-0-9-bat-dau-hoc-xong/02-mo-hinh-chi-phi-he-thong.mjs</span>
<span class="tok-comment">// Custom run for your capstone:</span>
<span class="tok-comment">//   DAU=20000 MB_MEDIA_PER_USER_DAY=25 AI_Q_PER_USER_DAY=3 DAILY_AI_CAP_USD=10 node chay/sysd-0-9-bat-dau-hoc-xong/02-mo-hinh-chi-phi-he-thong.mjs</span>

const DAYS_PER_MONTH = 30;
const EGRESS_RATE_USD_PER_GB = Number(process.env.EGRESS_RATE ?? 0.09); <span class="tok-comment">// illustrative paid-egress rate</span>
const NAIVE_AI_USD_PER_Q = Number(process.env.NAIVE_AI_RATE ?? 0.002); <span class="tok-comment">// illustrative 1-turn estimate</span>
const AGENT_LOOP_MULTIPLIER = Number(process.env.AGENT_MULTIPLIER ?? 6); <span class="tok-comment">// multi-turn tool + hidden tokens</span>
const DAILY_AI_CAP_USD = Number(process.env.DAILY_AI_CAP_USD ?? 5); <span class="tok-comment">// hard daily spending ceiling</span>

function evaluateScenario({ label, dau, mbMediaPerUserDay, aiQPerUserDay, baseInfraUsd }) {
  const monthlyEgressGB = (dau * mbMediaPerUserDay * DAYS_PER_MONTH) / 1024;
  const paidEgressUsd = monthlyEgressGB * EGRESS_RATE_USD_PER_GB;
  const zeroEgressUsd = 0;

  const dailyQuestions = dau * aiQPerUserDay;
  const monthlyQuestions = dailyQuestions * DAYS_PER_MONTH;
  const costPerAgentQ = NAIVE_AI_USD_PER_Q * AGENT_LOOP_MULTIPLIER;
  const naiveAiUsd = monthlyQuestions * NAIVE_AI_USD_PER_Q;
  const realAgentAiUsd = naiveAiUsd * AGENT_LOOP_MULTIPLIER;
  const monthlyAiCapUsd = DAILY_AI_CAP_USD * DAYS_PER_MONTH;
  const cappedAiUsd = Math.min(realAgentAiUsd, monthlyAiCapUsd);
  const servedDailyQuestions =
    costPerAgentQ &gt; 0 ? Math.min(dailyQuestions, Math.floor(DAILY_AI_CAP_USD / costPerAgentQ)) : dailyQuestions;
  const servedPct = realAgentAiUsd &gt; 0 ? Math.min(100, (cappedAiUsd / realAgentAiUsd) * 100) : 100;

  const totalWorstCaseUsd = baseInfraUsd + paidEgressUsd + realAgentAiUsd;
  const totalGuardedUsd = baseInfraUsd + zeroEgressUsd + cappedAiUsd;

  console.log(&#96;--- &#36;{label} (DAU=&#36;{dau.toLocaleString('en-US')}) ---&#96;);
  console.log(
    &#96;  Media egress/thang : &#36;{monthlyEgressGB.toFixed(1)} GB -&gt; tinh phi ($&#36;{EGRESS_RATE_USD_PER_GB}/GB): $&#36;{paidEgressUsd.toFixed(2)} | zero-egress (R2): $&#36;{zeroEgressUsd.toFixed(2)}&#96;
  );
  console.log(
    &#96;  AI (&#36;{monthlyQuestions.toLocaleString('en-US')} cau/thang): uoc tinh 1 luot = $&#36;{naiveAiUsd.toFixed(2)} | vong lap agent (x&#36;{AGENT_LOOP_MULTIPLIER}) = $&#36;{realAgentAiUsd.toFixed(2)}&#96;
  );
  console.log(
    &#96;  Tran chi phi AI    : $&#36;{DAILY_AI_CAP_USD}/ngay ($&#36;{monthlyAiCapUsd.toFixed(2)}/thang) -&gt; chi toi da = $&#36;{cappedAiUsd.toFixed(2)} (dap ung ~&#36;{servedDailyQuestions.toLocaleString('en-US')}/&#36;{dailyQuestions.toLocaleString('en-US')} cau/ngay = &#36;{servedPct.toFixed(2)}%)&#96;
  );
  console.log(
    &#96;  Tong/thang         : KHONG chot bao ve = $&#36;{totalWorstCaseUsd.toFixed(2)} | CO R2 + cau dao AI = $&#36;{totalGuardedUsd.toFixed(2)} (ha tang nen $&#36;{baseInfraUsd.toFixed(2)})&#96;
  );
}

console.log('=== MO HINH CHI PHI THANG (30 NGAY — DON GIA GIA DINH MINH HOA) ===');
console.log(
  &#96;Gia dinh don gia: egress = $&#36;{EGRESS_RATE_USD_PER_GB}/GB | AI 1 luot = $&#36;{NAIVE_AI_USD_PER_Q}/cau | he so agent loop = x&#36;{AGENT_LOOP_MULTIPLIER} | tran AI = $&#36;{DAILY_AI_CAP_USD}/ngay&#96;
);
console.log('');

if (process.env.DAU) {
  evaluateScenario({
    label: 'DU AN TUY CHON (CUSTOM)',
    dau: Number(process.env.DAU),
    mbMediaPerUserDay: Number(process.env.MB_MEDIA_PER_USER_DAY ?? 15),
    aiQPerUserDay: Number(process.env.AI_Q_PER_USER_DAY ?? 2),
    baseInfraUsd: Number(process.env.BASE_INFRA_USD ?? 40),
  });
} else {
  const presets = [
    { label: 'Bac 1: Do an / CLB nho', dau: 500, mbMediaPerUserDay: 10, aiQPerUserDay: 1, baseInfraUsd: 12 },
    { label: 'Bac 2: 1 truong dai hoc', dau: 5000, mbMediaPerUserDay: 15, aiQPerUserDay: 2, baseInfraUsd: 45 },
    { label: 'Bac 3: 50 truong (LabFlow)', dau: 50000, mbMediaPerUserDay: 20, aiQPerUserDay: 2, baseInfraUsd: 350 },
  ];
  for (const sc of presets) {
    evaluateScenario(sc);
  }
}</code></pre>

<pre><code class="language-bash">node chay/sysd-0-9-bat-dau-hoc-xong/02-mo-hinh-chi-phi-he-thong.mjs</code></pre>
<div class="out">=== MO HINH CHI PHI THANG (30 NGAY — DON GIA GIA DINH MINH HOA) ===
Gia dinh don gia: egress = $0.09/GB | AI 1 luot = $0.002/cau | he so agent loop = x6 | tran AI = $5/ngay

--- Bac 1: Do an / CLB nho (DAU=500) ---
  Media egress/thang : 146.5 GB -&gt; tinh phi ($0.09/GB): $13.18 | zero-egress (R2): $0.00
  AI (15,000 cau/thang): uoc tinh 1 luot = $30.00 | vong lap agent (x6) = $180.00
  Tran chi phi AI    : $5/ngay ($150.00/thang) -&gt; chi toi da = $150.00 (dap ung ~416/500 cau/ngay = 83.33%)
  Tong/thang         : KHONG chot bao ve = $205.18 | CO R2 + cau dao AI = $162.00 (ha tang nen $12.00)
--- Bac 2: 1 truong dai hoc (DAU=5,000) ---
  Media egress/thang : 2197.3 GB -&gt; tinh phi ($0.09/GB): $197.75 | zero-egress (R2): $0.00
  AI (300,000 cau/thang): uoc tinh 1 luot = $600.00 | vong lap agent (x6) = $3600.00
  Tran chi phi AI    : $5/ngay ($150.00/thang) -&gt; chi toi da = $150.00 (dap ung ~416/10,000 cau/ngay = 4.17%)
  Tong/thang         : KHONG chot bao ve = $3842.75 | CO R2 + cau dao AI = $195.00 (ha tang nen $45.00)
--- Bac 3: 50 truong (LabFlow) (DAU=50,000) ---
  Media egress/thang : 29296.9 GB -&gt; tinh phi ($0.09/GB): $2636.72 | zero-egress (R2): $0.00
  AI (3,000,000 cau/thang): uoc tinh 1 luot = $6000.00 | vong lap agent (x6) = $36000.00
  Tran chi phi AI    : $5/ngay ($150.00/thang) -&gt; chi toi da = $150.00 (dap ung ~416/100,000 cau/ngay = 0.42%)
  Tong/thang         : KHONG chot bao ve = $38986.72 | CO R2 + cau dao AI = $500.00 (ha tang nen $350.00)</div>

<p>Now test a custom capstone scenario (20,000 DAU, 25 MB media/user/day, 3 AI questions/user/day, and a $10/day hard AI cap):</p>
<pre><code class="language-bash">DAU=20000 MB_MEDIA_PER_USER_DAY=25 AI_Q_PER_USER_DAY=3 DAILY_AI_CAP_USD=10 node chay/sysd-0-9-bat-dau-hoc-xong/02-mo-hinh-chi-phi-he-thong.mjs</code></pre>
<div class="out">=== MO HINH CHI PHI THANG (30 NGAY — DON GIA GIA DINH MINH HOA) ===
Gia dinh don gia: egress = $0.09/GB | AI 1 luot = $0.002/cau | he so agent loop = x6 | tran AI = $10/ngay

--- DU AN TUY CHON (CUSTOM) (DAU=20,000) ---
  Media egress/thang : 14648.4 GB -&gt; tinh phi ($0.09/GB): $1318.36 | zero-egress (R2): $0.00
  AI (1,800,000 cau/thang): uoc tinh 1 luot = $3600.00 | vong lap agent (x6) = $21600.00
  Tran chi phi AI    : $10/ngay ($300.00/thang) -&gt; chi toi da = $300.00 (dap ung ~833/60,000 cau/ngay = 1.39%)
  Tong/thang         : KHONG chot bao ve = $22958.36 | CO R2 + cau dao AI = $340.00 (ha tang nen $40.00)</div>

<p>Look closely at the two very different mechanisms behind those numbers — something a whiteboard diagram completely hides. At 50,000 DAU, serving 20 MB of lab videos/images per user per day generates <strong>29,296.9 GB/month</strong> of outbound bandwidth: at an illustrative paid-egress rate of $0.09/GB, egress alone costs <strong>$2,636.72/month</strong> (over 7× your $350 base infrastructure), whereas zero-egress storage like Cloudflare R2 serves <strong>100% of that media traffic at $0.00 egress</strong> (explored further in <a href="/courses/object-storage/learn?lessonSlug=os-2-1-egress">Object Storage 2.1</a> and <a href="/courses/system-design/learn?lessonSlug=sysd-1-3-chi-phi">Lesson 1.3</a>). By contrast, do <em>not</em> mistake the <code>$5/day</code> AI cap (<code>$500.00/month</code> total) for serving 50,000 DAU cheaply: at 100,000 expected AI questions/day × $0.012 = <strong>$1,200/day</strong> ($36,000/month) of legitimate demand, a $5/day cap only covers <strong>~416 questions/day (0.42% of demand)</strong> — and even in the 20,000 DAU custom run, $10/day covers only <strong>~833/60,000 questions/day (1.39%)</strong>, meaning AI shuts off for over 98–99% of users each day. A hard daily cap is purely a <strong>financial circuit breaker</strong> so a bug, abuse spike, or underestimated launch cannot burn your card (soft cap stops background jobs first; hard cap pauses AI while core lab booking stays 100% online). To genuinely serve 50,000 DAU with AI, you must lower cost per question — route simple FAQs and background tasks to cheaper models, cache repeated answers, cap agent tool-loop iterations, enforce per-user/day question quotas — <em>and</em> fund a daily budget proportional to your target scale.</p>

<h3>What you can actually do after this course: three career milestones</h3>
<p>Every chapter in this course pushes you forward across three concrete stages — from university capstone to senior engineer:</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Defend your capstone project (SWP391 / Graduation thesis)</div><div class="lz-nsub">Instead of reciting "we chose React + Node + PostgreSQL because we know them," you hand the jury a numbered Design Doc for LabFlow: peak QPS vs single-VPS budget, SQL constraints proving zero double-booking, zero-egress media flow, and a clear stage-2 upgrade path when traffic grows 10×.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Thrive in OJT (FPT Software) and your first 1–2 years as Backend Dev</div><div class="lz-nsub">When a senior shares a Design Doc or ADR in a sprint meeting, you understand why Redis sits in front of Postgres, why payments use a double-entry ledger instead of <code>UPDATE balance</code>, and why background jobs must be idempotent — and you can write a crisp 2-page Design Doc for your own feature before coding.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Grow into Senior Backend Engineer / Tech Lead</div><div class="lz-nsub">Senior engineers are paid to prevent expensive mistakes before code exists: spotting hidden bottlenecks, estimating monthly cost, scoping failure blast radius, reviewing peers' designs constructively, and defending architectural trade-offs in writing and in senior system design interviews.</div></div></div>
</div>

<p>To make "write a Design Doc" tangible from day one, here are the <strong>7 sections</strong> every deliverable design document in this course contains (studied in full in <a href="/courses/system-design/learn?lessonSlug=sysd-12-1-design-doc">Lesson 12.1</a>):</p>
<ol>
  <li><strong>Context, Goals &amp; Non-goals:</strong> what problem we solve now — and explicitly what we are <em>not</em> building yet.</li>
  <li><strong>Requirements &amp; Numbers:</strong> functional flows, SLO targets, peak QPS, 3-to-5-year storage, and explicit assumptions.</li>
  <li><strong>API &amp; Schema:</strong> endpoint table + actual SQL DDL (<em>Data Definition Language</em> — table-creation statements such as <code>CREATE TABLE</code>) with <code>UNIQUE</code>, <code>CHECK</code>, indexes, and idempotency keys.</li>
  <li><strong>Read / Write Data Flows:</strong> step-by-step path of hot reads, contentious writes, and async background jobs.</li>
  <li><strong>Failure Modes &amp; Attack Surface:</strong> what happens on double clicks, retries, DB/Redis outages, spikes, or abuse.</li>
  <li><strong>Cost Model &amp; Guardrails:</strong> monthly compute + storage + egress + external API estimates, plus hard spending/rate caps.</li>
  <li><strong>Trade-offs, Rollout &amp; Rollback:</strong> alternatives rejected (and why), triggers to revisit the decision, migration order, and rollback plan.</li>
</ol>

<h3>The three-course roadmap: api-design → distributed-systems → system-design</h3>
<p>Students often ask how this course connects to <a href="/courses/api-design">API &amp; System Design</a> and <a href="/courses/distributed-systems">Distributed Systems</a>. Each one trains a distinct layer of the same backend craft:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1 · Contract</span><span class="lz-t"><a href="/courses/api-design">api-design</a></span><span class="lz-d">Master the front door: REST resources, status codes, cursor pagination, idempotency headers, basic rate limits, and the 45-minute API interview drill.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2 · Physics</span><span class="lz-t"><a href="/courses/distributed-systems">distributed-systems</a></span><span class="lz-d">Understand the hard rules when multiple machines talk over a flaky network: partial failures, clock drift, replication lag, consistency models, and consensus.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3 · Blueprint</span><span class="lz-t">system-design (this course)</span><span class="lz-d">Combine contracts + distributed realities + cost math into 10 complete production systems, written Design Docs, ADRs, and your LabFlow AI capstone.</span></div>
</div>

<div class="callout ok"><p><strong>Can you take this course right now if you have not finished Distributed Systems yet?</strong> Yes. This course is completely self-contained from zero: whenever a chapter relies on a distributed concept (such as replication lag, eventual consistency, or distributed locks), we explain the exact mechanics right where you need them and link out so you can go deeper later in <a href="/courses/distributed-systems">Distributed Systems</a> (or alongside <a href="/courses/software-architecture">Software Architecture</a> and <a href="/courses/performance-load-testing">Performance &amp; Load Testing</a>). You can also track the big picture on <a href="/roadmap/system-design">/roadmap/system-design</a> and <a href="/roadmap/backend">/roadmap/backend</a>.</p></div>

<h3>How to study this course without burning out: every case becomes a deliverable doc</h3>
<p>System design is impossible to learn by binge-reading like a novel. If you read ten chapters passively without writing numbers or running code, a week later only buzzwords remain ("use Redis", "add Kafka") and you freeze the moment someone hands you a blank page. Instead, follow a fixed <strong>four-step loop</strong> for every chapter:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1 · 60–90 min</span><span class="lz-t">Read &amp; tweak demos</span><span class="lz-d">Run every Node/SQLite/Redis script locally; change 1–2 assumptions (DAU, spike, cap) and verify why the verdict flips.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2 · 45–60 min</span><span class="lz-t">Draft a 1-page Design Doc</span><span class="lz-d">Fill in the 7 sections for that chapter's subsystem (or your capstone's matching feature) with real SQL and cost numbers.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3 · 60–90 min</span><span class="lz-t">Finish Lab + Milestone</span><span class="lz-d">Build the small runnable slice in the chapter Lab and grade yourself honestly against the 10-point rubric.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4 · 15 min</span><span class="lz-t">Pass the 8-question Quiz</span><span class="lz-d">Test your incident reflexes on scenario questions before advancing to the next chapter.</span></div>
</div>

<p>Pick one of two realistic schedules depending on your semester workload:</p>

<table>
  <thead>
    <tr><th>Study track</th><th>Pace</th><th>Weekly focus</th><th>Best for</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Standard track (12–14 weeks)</strong></td><td>4–5 hours / week (2 fixed sessions)</td><td>1 module/week (14 weeks total, or 12 weeks if you merge/skip 2 optional case studies): Weeks 1–4 cover Section 0 &amp; Ch1–Ch3 (foundations); Weeks 5–12 cover the 8 case studies Ch4–Ch11; Weeks 13–14 finish Ch12–Ch13 (Design Doc, ADRs, LabFlow defense).</td><td>FPTU students balancing coursework (SDN302/SWP391) and OJT prep without burnout.</td></tr>
    <tr><td><strong>Sprint track (4 weeks)</strong></td><td>8–10 hours / week</td><td>Week 1: Ch0–Ch2 (estimation, cost, 1 VPS → scale). Week 2: Ch3 + Ch8 (Payments) &amp; Ch9 (Booking). Week 3: Ch4 (URL Shortener) &amp; Ch5 (Rate Limiter). Week 4: Ch12–Ch13 (Design Doc + Capstone defense).</td><td>Preparing right before a capstone jury defense or upcoming backend/OJT interviews.</td></tr>
  </tbody>
</table>

<p>Store every chapter's output in one Git repository on your laptop so by <a href="/courses/system-design/learn?lessonSlug=sysd-13-4-bao-ve">Lesson 13.4</a> you hold a concrete engineering portfolio you can link on your CV or share during an interview:</p>

<pre><code class="language-text">my-system-design-portfolio/
  README.md                     # Capstone topic, goals, target scale, links to all docs
  docs/
    00-overview.md              # Section 0: problem scope, peak assumptions, worst failure
    01-estimation-cost.md       # Chapter 1: QPS, 5-year storage, monthly cost + SLO budget
    02-scaling-roadmap.md       # Chapter 2: Stage 1 (1 VPS) -&gt; Stage 5 upgrade triggers
    03-building-blocks.md       # Chapter 3: DB, cache, queue, R2/S3, ID choice + trade-offs
    04-case-url-shortener.md    # Chapters 4-11: one deliverable 7-section Design Doc per case
    ...
    09-case-ticket-booking.md   # Schema constraints, waiting room, hold-pay-confirm saga
    12-adrs/
      001-keep-modular-monolith.md
      002-r2-zero-egress-media.md
      003-off-vps-docker-builds.md
  prototypes/                   # Runnable Node/SQLite/Redis/k6 spikes proving each claim</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Trap — memorizing classic case-study diagrams without writing your own numbers.</strong> Many learners read popular system design books from cover to cover, nod along at every box ("of course Twitter uses fan-out"), and then blank out in a real review or interview because they never practiced making a trade-off from scratch. Even a messy 1-page Design Doc you wrote yourself — with one real SQL table and one script you ran — teaches ten times more than passively reading five polished diagrams.</p></div>

<h3>How teams do this at work</h3>
<p>Beyond writing the first draft of a Design Doc, real backend teams rely on four habits that separate smooth launches from weekend firefighting:</p>
<ul>
  <li><strong>Explicit "Non-goals" protect your deadline:</strong> Every strong RFC (<em>Request for Comments</em> — a written technical proposal circulated for team feedback) or Design Doc starts by listing what the design will <em>not</em> solve in phase 1 (for example, "multi-region active-active is out of scope until daily active users cross 50,000 across continents"). That single section prevents scope creep and aligns product managers with engineers.</li>
  <li><strong>Write down revisit triggers, not forever-promises:</strong> Senior engineers never claim "one VPS will last forever." They write: "Stage 1 runs on one 6 GB VPS; when monitoring shows peak p95 latency above 300 ms or PostgreSQL connection pool saturation above 70% for three consecutive days, trigger Stage 2 (split managed database)."</li>
  <li><strong>Run a Production Readiness Review (PRR) before launch:</strong> Before exposing a feature to real users, teams check concrete operational questions: is the database migration backward-compatible for rollback, are request payloads and uploads size-limited, are test environments sandboxed away from production buckets/email, and are cost/disk/error alerts wired up?</li>
  <li><strong>Keep short "spike" prototypes alongside the doc:</strong> Whenever a design hinges on an unverified assumption (concurrency locking, query latency, or token cost in an LLM loop), engineers spend half a day running a focused script — exactly like Demo 1 and Demo 2 above — and paste the measured output directly into the Design Doc.</li>
</ul>

<h3>What interviewers will ask</h3>
<ul>
  <li><strong>Intern / Fresher — "You already wrote an <code>if (!existing)</code> check in your Express API before inserting a booking. Why isn't that enough, and why put a constraint in the database?"</strong>
    <br /><em>Sample answer:</em> "Because check-then-act has a race window between <code>SELECT</code> and <code>INSERT</code>. In Node.js, async requests interleave on the event loop, and in production multiple app instances run simultaneously, so two concurrent requests can both see the room as free and both insert. A database <code>UNIQUE</code> or PostgreSQL exclusion constraint enforces uniqueness atomically inside the storage engine, making double-booking impossible while app code maps the constraint error cleanly to HTTP 409."
    <br /><em>Follow-up "why":</em> "What happens if the winning student's phone drops Wi-Fi before receiving <code>201 Created</code> and retries?" (Without an <code>Idempotency-Key</code>, the retry hits the unique constraint and returns a confusing 409; storing a per-user <code>UNIQUE (student_id, idempotency_key)</code> — and returning <code>422</code> if the same key is reused for a different room/slot — lets the server replay the original booking ID safely without leaking across users.)
    <br /><em>Common mistake:</em> Answering "Node.js is single-threaded so race conditions cannot happen" — ignoring async interleaving across <code>await</code> points and multiple server instances.</li>
  <li><strong>Intern / Fresher — "Walk me through your capstone project's system design — beyond just listing your tech stack."</strong>
    <br /><em>Sample answer:</em> "I structure it around numbers, invariants, and trade-offs: first, target load (expected peak QPS and storage over 3 years) and why one VPS + Cloudflare R2 fits our current budget; second, one critical write path and the exact schema constraint preventing bad data; third, one real bottleneck or failure mode (like long AI calls hitting Cloudflare's ~100–125s 524 timeout) and how we moved it off the request path; and fourth, what breaks first at 10× traffic."
    <br /><em>Follow-up "why":</em> "Which assumption in your current design are you least confident about?" (Naming an explicit assumption — such as peak opening-minute multiplier or LLM agent token growth — and saying how you would measure it shows real engineering maturity.)
    <br /><em>Common mistake:</em> Reciting a list of frameworks ("React, Tailwind, Express, Prisma, Postgres") without mentioning data flow, bottlenecks, or a single trade-off.</li>
  <li><strong>1–2 years — "We are adding video uploads and an AI assistant to our student app. How do you model the cost and prevent a surprise cloud bill?"</strong>
    <br /><em>Sample answer:</em> "First, I model the two variable costs that scale linearly with usage: outbound media bandwidth (egress) and AI token spend. Serving media via zero-egress object storage (like Cloudflare R2) plus CDN caching prevents egress from dwarfing server costs as users grow. For AI, I measure real multi-turn agent loop token overhead instead of trusting unit table prices, default background AI jobs to OFF, enforce per-user/IP question rate limits, and add two-tier daily spending caps (soft cap stops background jobs; hard cap gracefully pauses AI while core features stay up)."
    <br /><em>Follow-up "why":</em> "Why not rely only on <code>max_tokens</code> per request to control AI cost?" (Because an agent loop makes multiple model calls per user question, reasoning models bill hidden tokens, and some providers/models may not honor caps reliably — a gateway-level daily dollar ceiling is the true circuit breaker.)
    <br /><em>Common mistake:</em> Estimating only the fixed VPS/database price while ignoring variable egress bandwidth and per-token API spend.</li>
  <li><strong>3+ years — "You are reviewing a teammate's Design Doc for a new payment or booking service. Beyond the architecture diagram, what gaps do you check first?"</strong>
    <br /><em>Sample answer:</em> "I check five concrete layers: (1) Non-goals and explicit traffic/cost assumptions with revisit triggers; (2) Schema invariants — are uniqueness, non-negative balances, and idempotency keys enforced in the database rather than only in app code; (3) Partial failure paths — retries, out-of-order webhooks, timeouts, and cache/queue crashes; (4) Cost ceilings and abuse controls (rate limits, payload caps, environment sandboxes); and (5) Safe rollout — backward-compatible migrations, smoke tests, and a verified rollback plan."
    <br /><em>Follow-up "why":</em> "How do you keep a design review constructive instead of blocking the team for weeks?" (Separate blocking correctness/data-loss/cost risks from minor style preferences, and suggest a half-day prototype spike whenever two options disagree on performance.)
    <br /><em>Common mistake:</em> Nitpicking framework choices or folder naming while missing data corruption, unbounded queues, or rollback blockers.</li>
</ul>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Save and run <code>chay/sysd-0-9-bat-dau-hoc-xong/01-khoang-cach-schema-sqlite.mjs</code> locally. Verify that Mode A ends with <strong>2 rows</strong> in <code>naive_bookings</code> for one room/slot and returns a false <code>409</code> on <code>sv_an</code>'s retry, while Mode B ends with <strong>1 row</strong> in <code>prod_bookings</code>, returns <code>HTTP 200 IDEMPOTENT_REPLAY</code> for the valid retry, rejects key reuse on <code>LAB-305</code> with <code>422 IDEMPOTENCY_KEY_REUSED</code>, and blocks <code>sv_chi</code> guessing <code>sv_an</code>'s key with <code>409</code>.</li>
<li>Save and run <code>chay/sysd-0-9-bat-dau-hoc-xong/02-mo-hinh-chi-phi-he-thong.mjs</code> with default presets, then run it again with custom environment variables matching your capstone project (for example <code>DAU=20000 MB_MEDIA_PER_USER_DAY=25 AI_Q_PER_USER_DAY=3 DAILY_AI_CAP_USD=10</code>). Compare both the monthly cost AND the <code>%</code> of daily AI demand served under the cap, then experiment with lowering per-question cost and sizing <code>DAILY_AI_CAP_USD</code> to match your scale.</li>
<li>Create a local folder <code>my-system-design-portfolio/docs/</code> and write <code>00-overview.md</code> using the 7-section Design Doc skeleton for ONE critical write path in your capstone project — include at least one explicit <strong>Non-goal</strong>, one SQL constraint (<code>UNIQUE</code> or <code>CHECK</code>), and one daily cost/rate ceiling.</li>
<li>Choose either the 12–14 week standard track or the 4-week sprint track from the table above and schedule two fixed weekly blocks on your calendar before opening <a href="/courses/system-design/learn?lessonSlug=sysd-0-1-cai-dat">Lesson 0.1</a>.</li>
</ol>
<p><strong>Done when:</strong> both scripts run cleanly on your machine with matching verdicts (<code>naive_bookings</code> = 2 rows vs <code>prod_bookings</code> = 1 row including the <code>422</code> key-reuse check; custom cost output printed for your own DAU with the AI demand-coverage percentage), <code>my-system-design-portfolio/docs/00-overview.md</code> exists with all 7 headings filled in (including at least 1 Non-goal, 1 SQL constraint, and 1 spending/rate cap), and your weekly study blocks are scheduled.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Design Doc (RFC)</span><span class="v">A concise written engineering blueprint (2–5 pages; also called an <em>RFC — Request for Comments</em>, a technical proposal circulated for team feedback) capturing goals, estimates, schemas, failure paths, costs, and rollout plans before writing code.</span></div>
  <div class="kv"><span class="k">Non-goals</span><span class="v">Explicit items a design will NOT solve in the current phase, keeping scope disciplined and preventing premature complexity.</span></div>
  <div class="kv"><span class="k">Race condition (TOCTOU)</span><span class="v">A concurrency bug (<em>TOCTOU — Time-of-Check to Time-of-Use</em>) where two operations interleave between checking a condition and acting on it, producing corrupted or duplicate state.</span></div>
  <div class="kv"><span class="k">Check-then-act</span><span class="v">The fragile pattern of running a <code>SELECT</code> in application code and then an <code>INSERT</code>/<code>UPDATE</code> without a database lock or constraint.</span></div>
  <div class="kv"><span class="k">Egress fee</span><span class="v">Cloud charge per gigabyte of data transferred out to the Internet; often the hidden cost driver for media-heavy applications.</span></div>
  <div class="kv"><span class="k">Denial of Wallet</span><span class="v">An abuse pattern that targets expensive metered endpoints (AI APIs, paid-egress downloads) to inflate a victim's cloud bill rather than crashing CPU.</span></div>
  <div class="kv"><span class="k">Production Readiness Review (PRR)</span><span class="v">A pre-launch operational check verifying migrations, limits, alerts, environment isolation, and rollback procedures.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>A 45-minute interview sketch (<a href="/courses/api-design/learn?lessonSlug=api-11-1-khung">api-design 11.1</a> / <a href="/courses/interview-prep/learn?lessonSlug=pv-7-3-system-design">interview-prep 7.3</a>) covers only the visible 20%; real system design adds schema invariants, failure guards, cost ceilings, and runnable prototypes.</li>
  <li>Skipping those deeper layers causes real outages even on a single VPS — from racing deploys and release collisions to unguarded AI loops and double-booking races.</li>
  <li>Demo 1 (<code>node:sqlite</code>) proved why app-level <code>SELECT</code>-then-<code>INSERT</code> allows double-booking and broken retries, whereas <code>UNIQUE (room_id, slot_key)</code> + per-student <code>UNIQUE (student_id, idempotency_key)</code> + parameter matching + SQLite's <code>BEGIN IMMEDIATE</code> enforce correctness atomically.</li>
  <li>Demo 2 proved why variable costs (media egress and multi-turn AI agent loops) can dwarf server costs: zero-egress storage (R2) serves 100% of media at $0 egress, while a hard daily AI cap acts as a financial circuit breaker — serving full AI demand at scale also requires lowering cost per question and funding a budget proportional to DAU.</li>
  <li>The three-course arc moves from HTTP contracts (<a href="/courses/api-design">api-design</a>) → distributed rules (<a href="/courses/distributed-systems">distributed-systems</a>) → full production blueprints (this course, completely self-contained from zero).</li>
  <li>Study actively on a fixed weekly rhythm so every chapter adds a deliverable 7-section Design Doc and working spike to your <code>my-system-design-portfolio/</code> repository.</li>
</ul>

<a class="link-card" href="https://www.postgresql.org/docs/current/explicit-locking.html" target="_blank" rel="noopener">
  <span class="lc-ico">🔒</span>
  <span class="lc-body"><span class="lc-title">PostgreSQL Official Docs — Explicit Locking &amp; Concurrency Control</span><span class="lc-sub">Understand how PostgreSQL locks rows and enforces atomic invariants under concurrent writes.</span></span>
</a>
<a class="link-card" href="https://developers.cloudflare.com/r2/" target="_blank" rel="noopener">
  <span class="lc-ico">☁️</span>
  <span class="lc-body"><span class="lc-title">Cloudflare R2 Official Documentation</span><span class="lc-sub">How zero-egress S3-compatible object storage changes bandwidth cost math for media-heavy apps.</span></span>
</a>
<a class="link-card" href="https://stripe.com/blog/idempotency" target="_blank" rel="noopener">
  <span class="lc-ico">💳</span>
  <span class="lc-body"><span class="lc-title">Stripe Engineering — Designing robust and predictable APIs with idempotency</span><span class="lc-sub">Real-world production guide to making retries safe when networks drop mid-request.</span></span>
</a>
<a class="link-card" href="https://aws.amazon.com/builders-library/" target="_blank" rel="noopener">
  <span class="lc-ico">🏗️</span>
  <span class="lc-body"><span class="lc-title">Amazon Builders' Library</span><span class="lc-sub">Production engineering lessons on timeouts, retries, safe deployments, and operational readiness.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">🟢</span>
  <span class="lc-body"><span class="lc-title">Node.js Official API Documentation</span><span class="lc-sub">Reference for built-in modules used across this course's prototypes, including <code>node:sqlite</code> and <code>node:http</code>.</span></span>
</a>
<div class="note-ct"><p><strong>Next up:</strong> <a href="/courses/system-design/learn?lessonSlug=sysd-0-1-cai-dat">Lesson 0.1 — Your toolbox</a>: set up your diagramming tools (Excalidraw, Mermaid, C4), reusable estimation sheet, and local Docker stack (nginx, Express/Spring Boot, PostgreSQL, Redis, MinIO).</p></div>
</div>

<div class="ml-vi">
<span class="eyebrow">Mục 0 · Bắt đầu tại đây (2/2) · Học xong làm được gì, khác phỏng vấn ra sao, và cách học</span>
<h2>Vẽ xong hộp trên bảng trắng mới là 20% — học xong khoá này, bạn nộp được bản thiết kế có schema, chi phí, kế hoạch sự cố và bản dựng chạy thật</h2>
<p class="lead">Ở bài <a href="/courses/system-design/learn?lessonSlug=sysd-0-8-bat-dau-tai-day">Bắt đầu tại đây (1/2)</a>, bạn đã thấy vì sao nhiều hệ thống lớn lẫn VPS cá nhân sập ngay khi tải thật ập tới. Phần hai này trả lời thẳng ba câu hỏi thực tế nhất trước khi bạn dành nhiều tuần theo hết Mục 0 và 13 chương (tổng cộng 14 mục/chương): khoá này khác gì khung luyện phỏng vấn 45 phút, học xong bạn làm được việc cụ thể gì ở đồ án và khi đi làm, và cách học theo nhịp tuần để mỗi case study thành một tài liệu thiết kế nộp được.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/api-design/learn?lessonSlug=api-11-1-khung">API &amp; System Design — 11.1 Khung trả lời câu hỏi phỏng vấn thiết kế API</a> và <a href="/courses/interview-prep/learn?lessonSlug=pv-7-3-system-design">Luyện phỏng vấn IT — 7.3 System design cho junior</a>: bạn đã có khung 4–5 bước để trình bày hợp đồng API và hệ thống nhỏ gọn gàng trong 45 phút phỏng vấn. Bài này không lặp lại khung nói đó — thay vào đó, ta mổ xẻ khoảng cách thật giữa bản vẽ 45 phút với bản thiết kế chạy được ở công ty, chứng minh khoảng cách đó bằng hai demo Node.js chạy thật, nối lộ trình ba khoá backend và chốt nhịp học hằng tuần.</p></div>

<h3>Khác gì luyện phỏng vấn 45 phút? — Bản phác nhà mẫu và bản vẽ thi công</h3>
<p>Hãy tưởng tượng chuyện xây một ngôi nhà thật. Buổi phỏng vấn system design 45 phút giống như cầm <strong>bản vẽ phối cảnh nhà mẫu</strong> nói với khách: "phòng khách hướng Nam, bếp nằm cạnh bàn ăn, tầng trên có hai nhà vệ sinh". Bản phác đó rất có ích — nó chứng minh bạn có tư duy bố trí không gian. Nhưng nếu bạn đưa đúng tờ phối cảnh ấy cho đội thợ ra công trường, họ sẽ hỏi ngay bốn câu chí mạng: ống nước đường kính bao nhiêu mới chịu nổi giờ cao điểm sáng, dầm thép chịu lực mấy tấn, tổng tiền vật tư hết bao nhiêu, và nếu vỡ ống tầng 3 thì van khoá nằm ở đâu?</p>
<p>Luyện phỏng vấn rèn cho bạn cách nói mạch lạc trong 45 phút dưới áp lực đồng hồ. Còn <strong>System Design thực chiến</strong> rèn cho bạn năng lực nộp một bản thiết kế mà đồng nghiệp đọc xong có thể chia việc code ngay (hoặc bảo vệ vững trước hội đồng đồ án và senior review): mỗi cái hộp đều đi kèm ràng buộc CSDL, kịch bản hỏng hóc, con số tiền đô la/tháng và một lát cắt nhỏ chạy thử ra kết quả.</p>

<table>
  <thead>
    <tr><th>Góc nhìn</th><th>Luyện phỏng vấn 45 phút (<a href="/courses/api-design/learn?lessonSlug=api-11-1-khung">api-design Ch11</a> / <a href="/courses/interview-prep/learn?lessonSlug=pv-7-3-system-design">interview-prep Ch7</a>)</th><th>System Design thực chiến (khoá này)</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Đầu ra (Deliverable)</strong></td><td>Trình bày miệng + vẽ hộp trên bảng trắng trong 45 phút.</td><td><strong>Design Doc</strong> (tài liệu thiết kế) gồm yêu cầu, ước lượng, SQL schema (lược đồ bảng), điểm hỏng, bảng chi phí, kế hoạch triển khai/rollback + bản dựng thử chạy được.</td></tr>
    <tr><td><strong>Dữ liệu &amp; Schema</strong></td><td>Nói một câu: "Lưu lượt đặt phòng trong bảng PostgreSQL."</td><td>Từng cột, kiểu dữ liệu, ràng buộc <code>UNIQUE</code> / <code>CHECK</code> / exclusion constraint (ràng buộc loại trừ chồng khoảng), chỉ mục (index), dung lượng dòng và cách đổi bảng an toàn.</td></tr>
    <tr><td><strong>Đồng thời &amp; Sự cố</strong></td><td>Nhắc tên cơ chế: "dùng khoá" hoặc "thêm idempotency key".</td><td>Tái hiện lỗi tranh chấp bằng mã chạy thật, khoá chặt ngay trong CSDL, lần từng tình huống vỡ nửa chừng (webhook đến trước redirect, Redis sập, rớt mạng lúc ghi).</td></tr>
    <tr><td><strong>Chi phí (Cost)</strong></td><td>Hiếm khi quy đổi thành tiền thực tế mỗi tháng.</td><td>Tính tiền VPS so với dịch vụ managed (quản lý sẵn), phí egress (băng thông ra) giữa kho tính phí với R2 miễn phí, chi phí gọi AI trong vòng lặp agent và trần tiền theo ngày.</td></tr>
    <tr><td><strong>Vận hành &amp; Deploy</strong></td><td>Kết thúc ngay khi vẽ xong sơ đồ kiến trúc.</td><td>Chặn deploy đua nhau, giữ đúng mã commit khi phát hành, hộp cát (sandbox) tách dev/test khỏi production, smoke-test (kiểm tra khói sau deploy), cảnh báo và kế hoạch quay lui.</td></tr>
    <tr><td><strong>Bằng chứng kiểm chứng</strong></td><td>Lập luận hợp lý bằng lời nói trên bảng.</td><td>Số đo thật từ script Node.js / SQLite / Redis / k6 chạy ngay trên máy trước khi chốt kiến trúc.</td></tr>
  </tbody>
</table>

<p>Nhìn theo chiều sâu, sơ đồ hộp của buổi phỏng vấn chỉ là tầng nổi dễ thấy nhất — bên dưới nó là bốn tầng kỹ thuật quyết định hệ thống có sống sót ngoài đời hay không:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Tầng 1 · Vẽ hộp (20%)</span><span class="lz-v">Các hộp và mũi tên tổng quan (CDN → API → Cache → CSDL → Hàng đợi) — điểm dừng của đa số buổi phỏng vấn 45 phút.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 2 · Schema &amp; Bất biến</span><span class="lz-v">Các ràng buộc SQL cụ thể (<code>UNIQUE</code>, <code>CHECK</code>, quy tắc sổ cái, idempotency key) khiến trạng thái sai không thể xảy ra dù nhiều người bấm cùng lúc.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 3 · Đồng thời &amp; Điểm hỏng</span><span class="lz-v">Chuyện gì vỡ khi hai request đụng nhau, proxy cắt timeout, cache hết hạn hoặc hai lượt deploy giẫm nhau — kèm chốt chặn từng trường hợp.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 4 · Chi phí &amp; Trần bảo vệ</span><span class="lz-v">Ước lượng tiền máy, lưu trữ, băng thông ra và API ngoài mỗi tháng, đi kèm trần chi tiêu mềm/cứng để lỗi code hay kẻ xấu không đốt sạch thẻ ngân hàng.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 5 · Dựng thử &amp; Vận hành</span><span class="lz-v">Một lát cắt nhỏ chạy thật chứng minh giả thuyết khó nhất, cùng thứ tự chạy migration (di trú CSDL), smoke-test, giám sát và rollback một bước.</span></div>
</div>

<h3>Chuyện gì xảy ra khi chỉ dừng ở "vẽ hộp" — sự cố thật từ hệ thống sinh viên tới production</h3>
<p>Khi một đội chỉ vẽ sơ đồ thật đẹp trên slide rồi bỏ qua Tầng 2 đến Tầng 5, môi trường chạy thật sẽ đòi nợ rất nhanh. Dưới đây là ba nhóm sự cố <em>có thật</em> đã xảy ra trên chính <code>cuongthai.com</code> — những thứ không bao giờ xuất hiện trong một sơ đồ bảng trắng 45 phút:</p>

<div class="note-ct"><p><strong>Ba sự cố "thiếu tầng chìm" có thật trên cuongthai.com (đúng dữ liệu vận hành thực tế):</strong></p>
<ul>
  <li><strong>Hai luồng deploy tự động đua nhau (03/07/2026 &amp; 06/07/2026):</strong> Trên bảng trắng, CI/CD chỉ là một mũi tên sạch sẽ: <em>Git push → Build → Deploy VPS</em>. Ngoài đời thật, hai quy trình deploy tự kích hoạt khi push lên nhánh <code>main</code> đã chạy đua nhau. Ngày 03/07/2026, feed trả lỗi 500 vì schema CSDL đi sau ảnh mới; ngày 06/07/2026, hai luồng lại đua tạo lại container backend gây chết <code>Exited (137)</code> kèm container mồ côi. Cách sửa mang tính kiến trúc: bỏ hoàn toàn deploy-khi-push, chỉ deploy bằng một script chạy tay theo trình tự cố định.</li>
  <li><strong>Đua phát hành app desktop (19–20/08/2026) &amp; đẩy nhầm <code>HEAD</code> (23/09/2026):</strong> Nhiều phiên làm việc cùng bấm phát hành đã tạo ra <strong>11 lần tăng số phiên bản chỉ trong 4,5 giờ</strong> — có phiên bản tăng số xong không bao giờ được phát hành (ai cũng tưởng bên kia làm xong rồi), có bản lại bị dựng hai lượt chồng lên cùng một bản phát hành vì từ khoá <code>concurrency:</code> của GitHub Actions chỉ <em>xếp hàng</em> chứ không <em>chặn trùng</em>. Một tháng sau (23/09/2026), script deploy đẩy <code>HEAD</code> tại thời điểm đẩy thay vì đúng mã commit (SHA) đã deploy, làm lọt 26 commit chưa deploy lên GitHub. Cách sửa: chốt đúng SHA ngay đầu quy trình deploy; với app desktop thì chỉ cho phép một script phát hành duy nhất kiểm "không có lượt dựng nào đang chạy", "số phiên bản chưa từng công bố", kiểm lại danh sách tệp sau khi dựng và gắn chốt thứ hai ngay trong workflow chặn dựng đè.</li>
  <li><strong>Ảo giác giá rẻ của AI &amp; việc chạy nền không có công tắc mặc định tắt:</strong> Nhìn bảng giá lẻ một lượt gọi LLM trên giấy thường thấy rất rẻ. Nhưng đo thật trên cổng AI của cuongthai.com cho thấy một model rẻ hơn theo bảng giá lẻ lại đắt gấp nhiều lần trong vòng lặp agent gọi tool vì cổng bọc thêm hàng nghìn token ẩn mỗi vòng; model GPT có suy luận tính tiền cả <code>reasoning_tokens</code> (token suy luận người dùng không thấy), và thậm chí từng có model (đã loại) phớt lờ hoàn toàn <code>max_tokens</code> khiến mọi giới hạn độ dài vô tác dụng. Cùng lúc đó, chỉ vì quên đặt một biến môi trường mà việc AI chạy nền (bản tin tự sinh mỗi sáng) tự chạy và tự tính tiền. Cách sửa: việc AI chạy nền <strong>mặc định TẮT</strong>, gắn trần tiền theo ngày hai mức (mức mềm cắt việc chạy nền, mức cứng cắt tất cả) và giới hạn số câu hỏi theo người/IP.</li>
</ul></div>

<div class="callout warn"><p><strong>Nếu… thì sao?</strong> (1) <em>"Nếu hôm bảo vệ đồ án SWP391 (LabFlow), giảng viên chỉ vào slide kiến trúc và hỏi: 'Hai nhóm sinh viên bấm đặt cùng phòng LAB-302 lúc 07:00:00.005 thì dòng nào ngăn đặt trùng?'"</em> Trả lời "code Express kiểm tra trước khi lưu" sẽ bị bắt bẻ ngay tại chỗ; nhưng mở đúng ràng buộc <code>UNIQUE</code> / exclusion constraint trong schema kèm idempotency key thì câu trả lời chặt không kẽ hở. (2) <em>"Nếu vào kỳ OJT ở FPT Software, anh tech lead hỏi tính năng tải video bài lab và trợ lý AI của em sẽ tốn thêm bao nhiêu tiền mỗi tháng khi có 20.000 người dùng?"</em> Tự viết được bảng tính chi phí 30 dòng sẽ biến một câu đoán mò thành một bản đề xuất kỹ thuật có trọng lượng.</p></div>

<div class="callout danger"><p><strong>Góc kẻ xấu — khai thác các tầng bị bỏ quên (Race Condition &amp; Denial of Wallet):</strong> Kẻ xấu không chờ bạn chạy tải đều. Kiểu thứ nhất là tấn công khai thác <strong>race condition (điều kiện tranh chấp)</strong> kiểu <em>check-then-act</em> (kiểm tra rồi mới hành động): chúng bắn hàng chục request giống hệt nhau trong cùng một mili-giây để đặt trùng chiếc ghế cuối cùng, áp mã giảm giá dùng một lần thành nhiều lần, hoặc rút tiền ví hai lần khi ứng dụng chỉ kiểm tra bằng <code>if</code> trong code mà thiếu ràng buộc CSDL. Kiểu thứ hai là <strong>Denial of Wallet (từ chối dịch vụ bằng ví tiền — đốt tiền)</strong>: thay vì gửi lưu lượng khổng lồ làm sập CPU, kẻ xấu gọi liên tục những endpoint tính tiền theo lượt như trợ lý AI chạy vòng lặp tool hoặc tải lặp đi lặp lại video nặng trên kho có tính phí egress để hoá đơn cloud tăng vọt sau một đêm. Cách phòng nằm ngay ở Tầng 2 và Tầng 4: ràng buộc nguyên tử ở CSDL (<code>UNIQUE</code>, <code>CHECK</code>, giao dịch), lưu media trên kho zero-egress như R2 qua CDN, giới hạn tần suất theo câu hỏi/người/IP và đặt trần chi tiêu cứng theo ngày.</p></div>

<h3>Chạy thử từng bước — nhìn tận mắt khoảng cách giữa "vẽ hộp" và "thiết kế thật" (Node 22+)</h3>
<p>Đừng chỉ tin vào lý thuyết — hãy tự tay chạy hai chương trình Node.js thuần không cần cài thêm gói ngoài nào ngay trên máy bạn (chạy được trên macOS, Windows, Linux; kết quả bên dưới đo trên máy soạn macOS arm64, Node v26.8.1 — máy bạn có thể khác phiên bản nhưng logic và kết quả hoàn toàn giống nhau). Lưu ý cho bạn dùng Node 22 LTS: mô-đun tích hợp <code>node:sqlite</code> chạy thẳng không cần cờ từ Node 22.13 / 23.4 (bản 22 cũ hơn cần thêm cờ <code>--experimental-sqlite</code>).</p>

<p><strong>Demo 1 — Vì sao "kiểm tra bằng <code>if</code> trong app" sập còn schema thật đứng vững (<code>node:sqlite</code>):</strong> Lưu toàn bộ mã sau thành <code>chay/sysd-0-9-bat-dau-hoc-xong/01-khoang-cach-schema-sqlite.mjs</code> rồi chạy. Chương trình dựng lại đúng tình huống đụng độ trên LabFlow (<code>sv_an</code> và <code>sv_binh</code> cùng đặt phòng <code>LAB-302</code> khung giờ <code>2026-12-05T08:00</code>, sau đó máy <code>sv_an</code> rớt Wi-Fi nên gửi lại đúng request vừa gửi) trên hai thiết kế: bảng thiếu ràng buộc kiểu "vẽ hộp" so với schema production có <code>UNIQUE</code> + <code>CHECK</code> + <code>Idempotency-Key</code> + giao dịch <code>BEGIN IMMEDIATE</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// 01-khoang-cach-schema-sqlite.mjs</span>
<span class="tok-comment">// So sanh code kieu "ve hop phong van" (kiem tra o app, thieu rang buoc CSDL)</span>
<span class="tok-comment">// voi schema production (UNIQUE + CHECK + Idempotency-Key + BEGIN IMMEDIATE)</span>
<span class="tok-comment">// dung node:sqlite (DatabaseSync) co san trong Node.</span>

import { DatabaseSync } from 'node:sqlite';

const db = new DatabaseSync(':memory:');

<span class="tok-comment">// ============================================================</span>
<span class="tok-comment">// A. "VE HOP PHONG VAN": bang thieu rang buoc, kiem tra o app</span>
<span class="tok-comment">// ============================================================</span>
db.exec(&#96;
  CREATE TABLE naive_bookings (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    room_id TEXT NOT NULL,
    slot_key TEXT NOT NULL,
    student_id TEXT NOT NULL
  );
&#96;);

function naiveCheckFree(roomId, slotKey) {
  const row = db
    .prepare('SELECT COUNT(*) AS cnt FROM naive_bookings WHERE room_id = ? AND slot_key = ?')
    .get(roomId, slotKey);
  return row.cnt === 0;
}

function naiveInsert(roomId, slotKey, studentId) {
  const res = db
    .prepare('INSERT INTO naive_bookings (room_id, slot_key, student_id) VALUES (?, ?, ?)')
    .run(roomId, slotKey, studentId);
  return Number(res.lastInsertRowid);
}

console.log('=== A. CHI VE HOP (CHECK-THEN-ACT O APP, KHONG RANG BUOC CSDL) ===');
<span class="tok-comment">// Mo phong hai request den cung mot mili-giay:</span>
<span class="tok-comment">// Ca hai cung doc TRUOC KHI ben nao kip ghi (cua so tranh chap TOCTOU — Time-of-Check to Time-of-Use: khe ho giua luc kiem tra va luc dung).</span>
const anSeesFree = naiveCheckFree('LAB-302', '2026-12-05T08:00');
const binhSeesFree = naiveCheckFree('LAB-302', '2026-12-05T08:00');
console.log(&#96;07:00:00.001 sv_an   kiem tra phong LAB-302 -&gt; trong? &#36;{anSeesFree}&#96;);
console.log(&#96;07:00:00.002 sv_binh kiem tra phong LAB-302 -&gt; trong? &#36;{binhSeesFree}&#96;);

if (anSeesFree) {
  const id1 = naiveInsert('LAB-302', '2026-12-05T08:00', 'sv_an');
  console.log(&#96;07:00:00.004 sv_an   INSERT thanh cong -&gt; 201 Created (booking #&#36;{id1})&#96;);
}
if (binhSeesFree) {
  const id2 = naiveInsert('LAB-302', '2026-12-05T08:00', 'sv_binh');
  console.log(&#96;07:00:00.005 sv_binh INSERT thanh cong -&gt; 201 Created (booking #&#36;{id2})  &lt;-- DAT TRUNG!&#96;);
}

<span class="tok-comment">// Dien thoai sv_an bi rot Wi-Fi mat phan hoi nen tu dong gui lai y chang request cu</span>
const retrySeesFree = naiveCheckFree('LAB-302', '2026-12-05T08:00');
console.log(
  &#96;07:00:02.000 sv_an   gui lai (rot mang) -&gt; trong? &#36;{retrySeesFree} -&gt; nhan 409 loi gia du thuc te da dat duoc!&#96;
);

const naiveRows = db
  .prepare('SELECT id, room_id, slot_key, student_id FROM naive_bookings ORDER BY id')
  .all();
console.log(&#96;Tong so dong trong naive_bookings cho 1 khung gio: &#36;{naiveRows.length}&#96;);
for (const r of naiveRows) {
  console.log(&#96;  row #&#36;{r.id}: room=&#36;{r.room_id} slot=&#36;{r.slot_key} student=&#36;{r.student_id}&#96;);
}

<span class="tok-comment">// ============================================================</span>
<span class="tok-comment">// B. THIET KE THAT: UNIQUE + CHECK + Idempotency-Key + BEGIN IMMEDIATE</span>
<span class="tok-comment">// ============================================================</span>
db.exec(&#96;
  CREATE TABLE prod_bookings (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    room_id TEXT NOT NULL,
    slot_key TEXT NOT NULL,
    student_id TEXT NOT NULL CHECK (length(student_id) &gt; 0),
    idempotency_key TEXT NOT NULL,
    UNIQUE (room_id, slot_key),
    UNIQUE (student_id, idempotency_key)
  );
&#96;);

function bookSafely({ roomId, slotKey, studentId, idempotencyKey }) {
  db.exec('BEGIN IMMEDIATE');
  try {
    <span class="tok-comment">// 1. Kiem tra (student_id, idempotency_key) truoc de retry chi ap dung cho dung nguoi gui</span>
    const existingByKey = db
      .prepare(
        'SELECT id, room_id, slot_key FROM prod_bookings WHERE student_id = ? AND idempotency_key = ?'
      )
      .get(studentId, idempotencyKey);
    if (existingByKey) {
      db.exec('COMMIT');
      if (existingByKey.room_id !== roomId || existingByKey.slot_key !== slotKey) {
        return {
          status: 422,
          code: 'IDEMPOTENCY_KEY_REUSED',
          bookingId: null,
        };
      }
      return {
        status: 200,
        code: 'IDEMPOTENT_REPLAY',
        bookingId: existingByKey.id,
      };
    }

    <span class="tok-comment">// 2. Ghi thang; rang buoc UNIQUE(room_id, slot_key) o CSDL la tuyen phong thu cuoi</span>
    const res = db
      .prepare(
        'INSERT INTO prod_bookings (room_id, slot_key, student_id, idempotency_key) VALUES (?, ?, ?, ?)'
      )
      .run(roomId, slotKey, studentId, idempotencyKey);
    db.exec('COMMIT');
    return {
      status: 201,
      code: 'CREATED',
      bookingId: Number(res.lastInsertRowid),
    };
  } catch (err) {
    db.exec('ROLLBACK');
    if (String(err.message).includes('prod_bookings.room_id, prod_bookings.slot_key')) {
      return {
        status: 409,
        code: 'SLOT_ALREADY_BOOKED',
        bookingId: null,
      };
    }
    throw err;
  }
}

console.log('');
console.log('=== B. THIET KE THAT (UNIQUE + CHECK + IDEMPOTENCY KEY + BEGIN IMMEDIATE) ===');

const r1 = bookSafely({
  roomId: 'LAB-302',
  slotKey: '2026-12-05T08:00',
  studentId: 'sv_an',
  idempotencyKey: 'req-an-001',
});
console.log(&#96;07:00:00.001 sv_an   (key=req-an-001)       -&gt; HTTP &#36;{r1.status} &#36;{r1.code} (booking #&#36;{r1.bookingId})&#96;);

const r2 = bookSafely({
  roomId: 'LAB-302',
  slotKey: '2026-12-05T08:00',
  studentId: 'sv_binh',
  idempotencyKey: 'req-binh-001',
});
console.log(&#96;07:00:00.002 sv_binh (key=req-binh-001)     -&gt; HTTP &#36;{r2.status} &#36;{r2.code}&#96;);

const r3 = bookSafely({
  roomId: 'LAB-302',
  slotKey: '2026-12-05T08:00',
  studentId: 'sv_an',
  idempotencyKey: 'req-an-001',
});
console.log(&#96;07:00:02.000 sv_an   (retry cung key/ca)    -&gt; HTTP &#36;{r3.status} &#36;{r3.code} (booking #&#36;{r3.bookingId})&#96;);

const r4 = bookSafely({
  roomId: 'LAB-305',
  slotKey: '2026-12-05T08:00',
  studentId: 'sv_an',
  idempotencyKey: 'req-an-001',
});
console.log(&#96;07:00:03.000 sv_an   (nham key sang LAB-305)-&gt; HTTP &#36;{r4.status} &#36;{r4.code}&#96;);

const r5 = bookSafely({
  roomId: 'LAB-302',
  slotKey: '2026-12-05T08:00',
  studentId: 'sv_chi',
  idempotencyKey: 'req-an-001',
});
console.log(&#96;07:00:04.000 sv_chi  (doan key cua sv_an)   -&gt; HTTP &#36;{r5.status} &#36;{r5.code}&#96;);

const prodRows = db
  .prepare('SELECT id, room_id, slot_key, student_id, idempotency_key FROM prod_bookings ORDER BY id')
  .all();
console.log(&#96;Tong so dong trong prod_bookings cho 1 khung gio: &#36;{prodRows.length}&#96;);
for (const r of prodRows) {
  console.log(&#96;  row #&#36;{r.id}: room=&#36;{r.room_id} slot=&#36;{r.slot_key} student=&#36;{r.student_id} key=&#36;{r.idempotency_key}&#96;);
}

db.close();</code></pre>

<pre><code class="language-bash">node chay/sysd-0-9-bat-dau-hoc-xong/01-khoang-cach-schema-sqlite.mjs</code></pre>
<div class="out">=== A. CHI VE HOP (CHECK-THEN-ACT O APP, KHONG RANG BUOC CSDL) ===
07:00:00.001 sv_an   kiem tra phong LAB-302 -&gt; trong? true
07:00:00.002 sv_binh kiem tra phong LAB-302 -&gt; trong? true
07:00:00.004 sv_an   INSERT thanh cong -&gt; 201 Created (booking #1)
07:00:00.005 sv_binh INSERT thanh cong -&gt; 201 Created (booking #2)  &lt;-- DAT TRUNG!
07:00:02.000 sv_an   gui lai (rot mang) -&gt; trong? false -&gt; nhan 409 loi gia du thuc te da dat duoc!
Tong so dong trong naive_bookings cho 1 khung gio: 2
  row #1: room=LAB-302 slot=2026-12-05T08:00 student=sv_an
  row #2: room=LAB-302 slot=2026-12-05T08:00 student=sv_binh

=== B. THIET KE THAT (UNIQUE + CHECK + IDEMPOTENCY KEY + BEGIN IMMEDIATE) ===
07:00:00.001 sv_an   (key=req-an-001)       -&gt; HTTP 201 CREATED (booking #1)
07:00:00.002 sv_binh (key=req-binh-001)     -&gt; HTTP 409 SLOT_ALREADY_BOOKED
07:00:02.000 sv_an   (retry cung key/ca)    -&gt; HTTP 200 IDEMPOTENT_REPLAY (booking #1)
07:00:03.000 sv_an   (nham key sang LAB-305)-&gt; HTTP 422 IDEMPOTENCY_KEY_REUSED
07:00:04.000 sv_chi  (doan key cua sv_an)   -&gt; HTTP 409 SLOT_ALREADY_BOOKED
Tong so dong trong prod_bookings cho 1 khung gio: 1
  row #1: room=LAB-302 slot=2026-12-05T08:00 student=sv_an key=req-an-001</div>

<p>Đặt hai phần kết quả cạnh nhau bạn sẽ thấy ngay khoảng cách thật sự. Ở cách A, đoạn code trông rất hợp lý trên slide, vậy mà cả <code>sv_an</code> lẫn <code>sv_binh</code> đều nhận <code>201 Created</code> cho cùng một phòng, còn khi điện thoại <code>sv_an</code> rớt mạng gửi lại thì nhận ngược lỗi <code>409</code> giả chống lại chính lượt đặt thành công của mình. Ở cách B, đưa bất biến vào thẳng schema (<code>UNIQUE (room_id, slot_key)</code> + <code>UNIQUE (student_id, idempotency_key)</code> gắn theo từng sinh viên + <code>BEGIN IMMEDIATE</code>) khiến đặt trùng không thể xảy ra về mặt vật lý, lần gửi lại hợp lệ nhận đúng <code>booking #1</code>, gửi nhầm khoá cũ sang phòng/ca khác bị chặn bằng <code>422 IDEMPOTENCY_KEY_REUSED</code>, còn người khác (<code>sv_chi</code>) đoán khoá của <code>sv_an</code> cũng nhận <code>409</code> chứ không lộ đơn của người khác (xem thêm chi tiết về idempotency ở <a href="/courses/api-design/learn?lessonSlug=api-5-1-idempotency">API Design 5.1</a> và khoá dòng ở <a href="/courses/postgresql/learn?lessonSlug=postgresql-11-4-khoa-deadlock">PostgreSQL 11.4</a>). Lưu ý <code>BEGIN IMMEDIATE</code> là <strong>cú pháp riêng của SQLite</strong> để chiếm khoá ghi ngay lúc mở giao dịch nhằm ngăn hai bên ghi đọc chồng lên nhau — đừng chép nguyên <code>BEGIN IMMEDIATE</code> sang PostgreSQL vì sẽ báo lỗi cú pháp (trên PostgreSQL bạn dùng lệnh <code>BEGIN</code> thông thường kết hợp ràng buộc hoặc khoá dòng).</p>

<p>Khi triển khai trên <strong>PostgreSQL</strong> thật thay vì SQLite — đặc biệt khi khung giờ đặt phòng là khoảng thời gian tự do (ví dụ 08:15–09:45) chứ không cố định từng ca — PostgreSQL có hai vũ khí mà SQLite không hỗ trợ: khoá dòng <code>SELECT … FOR UPDATE SKIP LOCKED</code> (khoá dòng đang chọn để ghi, còn <code>SKIP LOCKED</code> bỏ qua dòng đang bị giao dịch khác khoá thay vì đứng chờ) và <strong>exclusion constraint bằng GiST</strong> (học kỹ ở <a href="/courses/system-design/learn?lessonSlug=sysd-9-2-chong-trung">Bài 9.2</a>). Đây là đoạn SQL PostgreSQL chuẩn bạn sẽ đặt vào Design Doc thật — dùng kiểu <code>TSTZRANGE</code> (khoảng thời gian có múi giờ, ví dụ <code>[08:15, 09:45)</code>), toán tử <code>&amp;&amp;</code> (kiểm tra hai khoảng thời gian có chồng nhau hay không) và chỉ mục <code>GiST</code> kèm extension <code>btree_gist</code> (cho phép một ràng buộc loại trừ kết hợp phép so bằng <code>room_id WITH =</code> với phép chồng khoảng <code>time_range WITH &amp;&amp;</code>). Để ý ràng buộc <code>CHECK</code> cũng chặn rõ khoảng rỗng (như <code>[t, t)</code>) và khoảng vô hạn (như <code>[start,)</code>), vì khi đó <code>lower()</code>/<code>upper()</code> trả <code>NULL</code> khiến biểu thức <code>lower &lt; upper</code> ra <code>UNKNOWN</code> và SQL <code>CHECK</code> vẫn cho qua — một dòng <code>[start,)</code> lọt vào sẽ kết hợp <code>EXCLUDE USING gist</code> khoá chết phòng vĩnh viễn <em>(đoạn SQL minh hoạ, không chạy trong bài — cần máy chủ PostgreSQL có extension <code>btree_gist</code>; hành vi ràng buộc duy nhất theo ca đã chạy thật ở Demo 1 bằng <code>node:sqlite</code> phía trên)</em>:</p>

<pre><code class="language-sql"><span class="tok-comment">-- Schema PostgreSQL thuc te chan chong khoang thoi gian dat phong</span>
<span class="tok-comment">-- (Minh hoa SQL — khong chay trong bai; can PostgreSQL + btree_gist)</span>
CREATE EXTENSION IF NOT EXISTS btree_gist;

CREATE TABLE lab_bookings (
  id              BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  room_id         TEXT NOT NULL,
  student_id      TEXT NOT NULL CHECK (length(student_id) &gt; 0),
  time_range      TSTZRANGE NOT NULL,
  idempotency_key TEXT NOT NULL,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  CHECK (
    NOT isempty(time_range)
    AND NOT lower_inf(time_range)
    AND NOT upper_inf(time_range)
    AND lower(time_range) &lt; upper(time_range)
  ),
  UNIQUE (student_id, idempotency_key),
  EXCLUDE USING gist (room_id WITH =, time_range WITH &amp;&amp;)
);</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — "Mình đã kiểm <code>if (!existing)</code> trong Express/Prisma rồi nên không cần ràng buộc trong CSDL."</strong> Trong Node.js, mỗi lệnh <code>await</code> đều trả quyền điều khiển về vòng lặp sự kiện (event loop), và ở production có thể chạy nhiều container song song. Giữa khoảnh khắc chạy <code>SELECT</code> và khoảnh khắc chạy <code>INSERT</code>, một request khác dễ dàng chen vào và cùng vượt qua đúng câu <code>if</code> đó. Kiểm tra ở code ứng dụng chỉ để trả thông báo đẹp cho người dùng; <strong>ràng buộc trong CSDL mới là lưới an toàn thật sự</strong>. Đừng bao giờ đưa luồng ghi có tranh chấp (phòng, vé, số dư, mã giảm giá) lên production mà thiếu ràng buộc trong schema.</p></div>

<p><strong>Demo 2 — Vì sao phép tính chi phí đổi hẳn quyết định kiến trúc trước khi bạn viết dòng code đầu tiên:</strong> Lưu toàn bộ mã sau thành <code>chay/sysd-0-9-bat-dau-hoc-xong/02-mo-hinh-chi-phi-he-thong.mjs</code> rồi chạy thử trên ba quy mô <strong>DAU</strong> (<em>Daily Active Users</em> — số người dùng hoạt động mỗi ngày). Mọi đơn giá bên trong (ví dụ <code>$0.09/GB</code> cho kho có tính phí egress so với <code>$0/GB</code> của R2, <code>$0.002</code> cho ước tính AI 1 lượt, hệ số <code>×6</code> cho vòng lặp agent gọi tool) đều là <em>giả định minh hoạ</em> ghi rõ trên màn hình để bạn thay bằng bảng giá thật tại thời điểm làm dự án:</p>

<pre><code class="language-javascript"><span class="tok-comment">// 02-mo-hinh-chi-phi-he-thong.mjs</span>
<span class="tok-comment">// Bang tinh chi phi thang (30 ngay) minh hoa de so sanh:</span>
<span class="tok-comment">//   (1) Luu tru doi tuong tinh phi egress voi zero-egress (nhu Cloudflare R2)</span>
<span class="tok-comment">//   (2) Uoc tinh AI 1 luot ngay tho voi chi phi vong lap agent + tran chi theo ngay</span>
<span class="tok-comment">// Moi don gia duoi day la GIA DINH MINH HOA de ban thay bang bang gia thuc te.</span>
<span class="tok-comment">//</span>
<span class="tok-comment">// Chay mac dinh (3 quy mo: 500 / 5,000 / 50,000 DAU — Daily Active Users, nguoi dung hoat dong moi ngay):</span>
<span class="tok-comment">//   node chay/sysd-0-9-bat-dau-hoc-xong/02-mo-hinh-chi-phi-he-thong.mjs</span>
<span class="tok-comment">// Chay tuy chon cho du an cua ban:</span>
<span class="tok-comment">//   DAU=20000 MB_MEDIA_PER_USER_DAY=25 AI_Q_PER_USER_DAY=3 DAILY_AI_CAP_USD=10 node chay/sysd-0-9-bat-dau-hoc-xong/02-mo-hinh-chi-phi-he-thong.mjs</span>

const DAYS_PER_MONTH = 30;
const EGRESS_RATE_USD_PER_GB = Number(process.env.EGRESS_RATE ?? 0.09); <span class="tok-comment">// gia dinh phi egress</span>
const NAIVE_AI_USD_PER_Q = Number(process.env.NAIVE_AI_RATE ?? 0.002); <span class="tok-comment">// gia dinh AI 1 luot</span>
const AGENT_LOOP_MULTIPLIER = Number(process.env.AGENT_MULTIPLIER ?? 6); <span class="tok-comment">// he so vong lap agent + token an</span>
const DAILY_AI_CAP_USD = Number(process.env.DAILY_AI_CAP_USD ?? 5); <span class="tok-comment">// tran chi cung moi ngay</span>

function evaluateScenario({ label, dau, mbMediaPerUserDay, aiQPerUserDay, baseInfraUsd }) {
  const monthlyEgressGB = (dau * mbMediaPerUserDay * DAYS_PER_MONTH) / 1024;
  const paidEgressUsd = monthlyEgressGB * EGRESS_RATE_USD_PER_GB;
  const zeroEgressUsd = 0;

  const dailyQuestions = dau * aiQPerUserDay;
  const monthlyQuestions = dailyQuestions * DAYS_PER_MONTH;
  const costPerAgentQ = NAIVE_AI_USD_PER_Q * AGENT_LOOP_MULTIPLIER;
  const naiveAiUsd = monthlyQuestions * NAIVE_AI_USD_PER_Q;
  const realAgentAiUsd = naiveAiUsd * AGENT_LOOP_MULTIPLIER;
  const monthlyAiCapUsd = DAILY_AI_CAP_USD * DAYS_PER_MONTH;
  const cappedAiUsd = Math.min(realAgentAiUsd, monthlyAiCapUsd);
  const servedDailyQuestions =
    costPerAgentQ &gt; 0 ? Math.min(dailyQuestions, Math.floor(DAILY_AI_CAP_USD / costPerAgentQ)) : dailyQuestions;
  const servedPct = realAgentAiUsd &gt; 0 ? Math.min(100, (cappedAiUsd / realAgentAiUsd) * 100) : 100;

  const totalWorstCaseUsd = baseInfraUsd + paidEgressUsd + realAgentAiUsd;
  const totalGuardedUsd = baseInfraUsd + zeroEgressUsd + cappedAiUsd;

  console.log(&#96;--- &#36;{label} (DAU=&#36;{dau.toLocaleString('en-US')}) ---&#96;);
  console.log(
    &#96;  Media egress/thang : &#36;{monthlyEgressGB.toFixed(1)} GB -&gt; tinh phi ($&#36;{EGRESS_RATE_USD_PER_GB}/GB): $&#36;{paidEgressUsd.toFixed(2)} | zero-egress (R2): $&#36;{zeroEgressUsd.toFixed(2)}&#96;
  );
  console.log(
    &#96;  AI (&#36;{monthlyQuestions.toLocaleString('en-US')} cau/thang): uoc tinh 1 luot = $&#36;{naiveAiUsd.toFixed(2)} | vong lap agent (x&#36;{AGENT_LOOP_MULTIPLIER}) = $&#36;{realAgentAiUsd.toFixed(2)}&#96;
  );
  console.log(
    &#96;  Tran chi phi AI    : $&#36;{DAILY_AI_CAP_USD}/ngay ($&#36;{monthlyAiCapUsd.toFixed(2)}/thang) -&gt; chi toi da = $&#36;{cappedAiUsd.toFixed(2)} (dap ung ~&#36;{servedDailyQuestions.toLocaleString('en-US')}/&#36;{dailyQuestions.toLocaleString('en-US')} cau/ngay = &#36;{servedPct.toFixed(2)}%)&#96;
  );
  console.log(
    &#96;  Tong/thang         : KHONG chot bao ve = $&#36;{totalWorstCaseUsd.toFixed(2)} | CO R2 + cau dao AI = $&#36;{totalGuardedUsd.toFixed(2)} (ha tang nen $&#36;{baseInfraUsd.toFixed(2)})&#96;
  );
}

console.log('=== MO HINH CHI PHI THANG (30 NGAY — DON GIA GIA DINH MINH HOA) ===');
console.log(
  &#96;Gia dinh don gia: egress = $&#36;{EGRESS_RATE_USD_PER_GB}/GB | AI 1 luot = $&#36;{NAIVE_AI_USD_PER_Q}/cau | he so agent loop = x&#36;{AGENT_LOOP_MULTIPLIER} | tran AI = $&#36;{DAILY_AI_CAP_USD}/ngay&#96;
);
console.log('');

if (process.env.DAU) {
  evaluateScenario({
    label: 'DU AN TUY CHON (CUSTOM)',
    dau: Number(process.env.DAU),
    mbMediaPerUserDay: Number(process.env.MB_MEDIA_PER_USER_DAY ?? 15),
    aiQPerUserDay: Number(process.env.AI_Q_PER_USER_DAY ?? 2),
    baseInfraUsd: Number(process.env.BASE_INFRA_USD ?? 40),
  });
} else {
  const presets = [
    { label: 'Bac 1: Do an / CLB nho', dau: 500, mbMediaPerUserDay: 10, aiQPerUserDay: 1, baseInfraUsd: 12 },
    { label: 'Bac 2: 1 truong dai hoc', dau: 5000, mbMediaPerUserDay: 15, aiQPerUserDay: 2, baseInfraUsd: 45 },
    { label: 'Bac 3: 50 truong (LabFlow)', dau: 50000, mbMediaPerUserDay: 20, aiQPerUserDay: 2, baseInfraUsd: 350 },
  ];
  for (const sc of presets) {
    evaluateScenario(sc);
  }
}</code></pre>

<pre><code class="language-bash">node chay/sysd-0-9-bat-dau-hoc-xong/02-mo-hinh-chi-phi-he-thong.mjs</code></pre>
<div class="out">=== MO HINH CHI PHI THANG (30 NGAY — DON GIA GIA DINH MINH HOA) ===
Gia dinh don gia: egress = $0.09/GB | AI 1 luot = $0.002/cau | he so agent loop = x6 | tran AI = $5/ngay

--- Bac 1: Do an / CLB nho (DAU=500) ---
  Media egress/thang : 146.5 GB -&gt; tinh phi ($0.09/GB): $13.18 | zero-egress (R2): $0.00
  AI (15,000 cau/thang): uoc tinh 1 luot = $30.00 | vong lap agent (x6) = $180.00
  Tran chi phi AI    : $5/ngay ($150.00/thang) -&gt; chi toi da = $150.00 (dap ung ~416/500 cau/ngay = 83.33%)
  Tong/thang         : KHONG chot bao ve = $205.18 | CO R2 + cau dao AI = $162.00 (ha tang nen $12.00)
--- Bac 2: 1 truong dai hoc (DAU=5,000) ---
  Media egress/thang : 2197.3 GB -&gt; tinh phi ($0.09/GB): $197.75 | zero-egress (R2): $0.00
  AI (300,000 cau/thang): uoc tinh 1 luot = $600.00 | vong lap agent (x6) = $3600.00
  Tran chi phi AI    : $5/ngay ($150.00/thang) -&gt; chi toi da = $150.00 (dap ung ~416/10,000 cau/ngay = 4.17%)
  Tong/thang         : KHONG chot bao ve = $3842.75 | CO R2 + cau dao AI = $195.00 (ha tang nen $45.00)
--- Bac 3: 50 truong (LabFlow) (DAU=50,000) ---
  Media egress/thang : 29296.9 GB -&gt; tinh phi ($0.09/GB): $2636.72 | zero-egress (R2): $0.00
  AI (3,000,000 cau/thang): uoc tinh 1 luot = $6000.00 | vong lap agent (x6) = $36000.00
  Tran chi phi AI    : $5/ngay ($150.00/thang) -&gt; chi toi da = $150.00 (dap ung ~416/100,000 cau/ngay = 0.42%)
  Tong/thang         : KHONG chot bao ve = $38986.72 | CO R2 + cau dao AI = $500.00 (ha tang nen $350.00)</div>

<p>Giờ thử truyền tham số riêng cho một đồ án quy mô trung bình (20.000 DAU, 25 MB media/người/ngày, 3 câu hỏi AI/người/ngày và trần AI $10/ngày):</p>
<pre><code class="language-bash">DAU=20000 MB_MEDIA_PER_USER_DAY=25 AI_Q_PER_USER_DAY=3 DAILY_AI_CAP_USD=10 node chay/sysd-0-9-bat-dau-hoc-xong/02-mo-hinh-chi-phi-he-thong.mjs</code></pre>
<div class="out">=== MO HINH CHI PHI THANG (30 NGAY — DON GIA GIA DINH MINH HOA) ===
Gia dinh don gia: egress = $0.09/GB | AI 1 luot = $0.002/cau | he so agent loop = x6 | tran AI = $10/ngay

--- DU AN TUY CHON (CUSTOM) (DAU=20,000) ---
  Media egress/thang : 14648.4 GB -&gt; tinh phi ($0.09/GB): $1318.36 | zero-egress (R2): $0.00
  AI (1,800,000 cau/thang): uoc tinh 1 luot = $3600.00 | vong lap agent (x6) = $21600.00
  Tran chi phi AI    : $10/ngay ($300.00/thang) -&gt; chi toi da = $300.00 (dap ung ~833/60,000 cau/ngay = 1.39%)
  Tong/thang         : KHONG chot bao ve = $22958.36 | CO R2 + cau dao AI = $340.00 (ha tang nen $40.00)</div>

<p>Hãy phân biệt rạch ròi hai cơ chế hoàn toàn khác nhau đằng sau những con số này — thứ mà sơ đồ bảng trắng không bao giờ cho bạn thấy. Ở mức 50.000 DAU, chỉ cần mỗi người xem 20 MB ảnh/video bài lab mỗi ngày, băng thông ra đã lên tới <strong>29.296,9 GB/tháng</strong>: với đơn giá egress minh hoạ $0.09/GB, riêng tiền băng thông là <strong>$2.636,72/tháng</strong> (gấp hơn 7 lần toàn bộ tiền máy chủ nền $350), trong khi chọn kho zero-egress như Cloudflare R2 phục vụ <strong>đủ 100% tải media với $0.00 tiền egress</strong> (xem thêm ở <a href="/courses/object-storage/learn?lessonSlug=os-2-1-egress">Object Storage 2.1</a> và <a href="/courses/system-design/learn?lessonSlug=sysd-1-3-chi-phi">Bài 1.3</a>). Ngược lại, đừng nhầm mức tổng <code>$500.00/tháng</code> (với trần AI <code>$5/ngày</code>) là "phục vụ đủ 50.000 DAU với giá rẻ": ở Bậc 3, nhu cầu AI hợp lệ dự kiến là 100.000 câu/ngày × $0.012 = <strong>$1.200/ngày</strong> ($36.000/tháng), nên trần $5/ngày chỉ đáp ứng được <strong>~416 câu/ngày (0,42% nhu cầu)</strong> — và ngay cả ở kịch bản tuỳ chọn 20.000 DAU với trần $10/ngày cũng chỉ đạt <strong>~833/60.000 câu/ngày (1,39%)</strong>, tức tắt AI với hơn 98–99% người dùng mỗi ngày. Trần chi phí ngày thực chất chỉ là <strong>cầu dao chống cháy túi</strong> (mức mềm tắt việc chạy nền trước; mức cứng tạm dừng AI để tính năng cốt lõi là đặt phòng lab vẫn sống 100%). Muốn phục vụ thật 50.000 DAU có AI, bạn bắt buộc phải <strong>hạ chi phí mỗi câu</strong> — phân tuyến việc nền và câu hỏi dễ sang model rẻ, cache câu trả lời lặp lại, giới hạn số vòng lặp agent, đặt quota câu/người/ngày — <em>đồng thời</em> cấp ngân sách trần tương xứng quy mô người dùng.</p>

<h3>Học xong khoá này bạn LÀM ĐƯỢC GÌ? — Ba cột mốc từ sinh viên tới Senior</h3>
<p>Mỗi chương của khoá học đều nhắm thẳng vào ba cột mốc nghề nghiệp rất cụ thể của bạn:</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Bảo vệ đồ án nhóm (SWP391 / Đồ án tốt nghiệp)</div><div class="lz-nsub">Thay vì nói "nhóm em chọn React + Node + PostgreSQL vì quen tay", bạn đặt lên bàn hội đồng một tài liệu thiết kế LabFlow có con số QPS giờ cao điểm so với 1 VPS, schema có ràng buộc chặn đặt trùng, luồng media không tốn egress và lộ trình nâng cấp rõ ràng khi mở rộng gấp 10 lần.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Vững tay khi OJT ở FPT Software &amp; 1–2 năm đầu làm Backend</div><div class="lz-nsub">Khi anh senior gửi Design Doc hay ADR (Architecture Decision Record — bản ghi quyết định kiến trúc) trong buổi họp sprint, bạn hiểu ngay vì sao đặt Redis trước Postgres, vì sao ví tiền phải dùng sổ cái bút toán kép thay vì <code>UPDATE balance</code>, và tự viết được mini Design Doc 2 trang cho tính năng của mình trước khi code.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Bứt lên Senior Backend Engineer / Tech Lead</div><div class="lz-nsub">Kỹ sư senior được trả lương cao để chặn những sai lầm đắt giá <em>trước khi</em> viết code: nhìn ra nút thắt ẩn, dự toán chi phí, khoanh vùng sự cố, review thiết kế của đồng đội có lập luận và vượt qua vòng phỏng vấn system design cấp mid/senior bằng số liệu thật.</div></div></div>
</div>

<p>Để "viết Design Doc" không còn mơ hồ, đây là <strong>khung 7 mục</strong> cho mọi tài liệu thiết kế nộp được xuyên suốt khoá (học chi tiết ở <a href="/courses/system-design/learn?lessonSlug=sysd-12-1-design-doc">Bài 12.1</a>):</p>
<ol>
  <li><strong>Bối cảnh, Mục tiêu &amp; Phi mục tiêu (Non-goals):</strong> giai đoạn này giải quyết việc gì — và tuyên bố rõ cái gì <em>chưa</em> làm.</li>
  <li><strong>Yêu cầu &amp; Con số ước lượng:</strong> luồng chức năng, mục tiêu SLO, QPS đỉnh, dung lượng 3–5 năm và giả định đi kèm.</li>
  <li><strong>API &amp; Schema CSDL:</strong> bảng endpoint + câu lệnh SQL DDL (<em>Data Definition Language</em> — lệnh định nghĩa bảng như <code>CREATE TABLE</code>) thật có <code>UNIQUE</code>, <code>CHECK</code>, chỉ mục và idempotency key.</li>
  <li><strong>Luồng Đọc / Ghi dữ liệu:</strong> đường đi từng bước của truy vấn đọc nóng, lệnh ghi có tranh chấp và tác vụ chạy nền.</li>
  <li><strong>Điểm hỏng &amp; Bề mặt tấn công:</strong> chuyện gì xảy ra khi bấm đúp, gửi lại, CSDL/Redis chết, quá tải đột ngột hoặc bị lạm dụng.</li>
  <li><strong>Mô hình Chi phí &amp; Chốt bảo vệ:</strong> ước tính tiền máy, lưu trữ, egress, API ngoài mỗi tháng kèm trần chi tiêu / rate limit.</li>
  <li><strong>Đánh đổi, Triển khai &amp; Quay lui:</strong> phương án đã loại (và vì sao), ngưỡng kích hoạt nâng cấp, thứ tự migration và cách rollback.</li>
</ol>

<h3>Lộ trình ghép ba khoá: api-design → distributed-systems → khoá này</h3>
<p>Nhiều bạn phân vân cách sắp thứ tự ba khoá <a href="/courses/api-design">API &amp; System Design</a>, <a href="/courses/distributed-systems">Distributed Systems</a> và khoá <strong>System Design thực chiến</strong> này. Mỗi khoá rèn một tầng khác nhau của cùng một nghề backend:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1 · Hợp đồng</span><span class="lz-t"><a href="/courses/api-design">api-design</a></span><span class="lz-d">Làm chủ cửa vào: tài nguyên REST, mã lỗi chuẩn, phân trang cursor, header idempotency, rate limit cơ bản và khung nói phỏng vấn API 45 phút.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2 · Quy luật</span><span class="lz-t"><a href="/courses/distributed-systems">distributed-systems</a></span><span class="lz-d">Hiểu quy luật vật lý khi nhiều máy nói chuyện qua mạng hay rớt: hỏng cục bộ, lệch đồng hồ, độ trễ nhân bản, mô hình nhất quán và đồng thuận.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3 · Bản thiết kế</span><span class="lz-t">system-design (khoá này)</span><span class="lz-d">Ghép hợp đồng + quy luật phân tán + bài toán chi phí thành 10 hệ thống thực chiến, hồ sơ Design Doc/ADR và dự án cuối khoá LabFlow AI.</span></div>
</div>

<div class="callout ok"><p><strong>Chưa học xong Distributed Systems thì có học thẳng khoá này được không?</strong> Hoàn toàn được. Khoá này viết tự đủ từ số 0: mỗi khi một chương đụng tới khái niệm phân tán (như độ trễ bản sao đọc, nhất quán cuối cùng hay khoá phân tán), bài sẽ giải thích ngắn gọn ngay tại chỗ rồi mới đặt link đọc sâu sang <a href="/courses/distributed-systems">Distributed Systems</a> (cũng như học song song hoặc sau với <a href="/courses/software-architecture">Software Architecture</a> và <a href="/courses/performance-load-testing">Performance &amp; Load Testing</a>). Bạn cũng có thể xem bản đồ tổng thể trên lộ trình <a href="/roadmap/system-design">/roadmap/system-design</a> và <a href="/roadmap/backend">/roadmap/backend</a>.</p></div>

<h3>Cách học khoá này để không nản — nhịp tuần và "mỗi case một tài liệu thiết kế nộp được"</h3>
<p>System design không thể học theo kiểu đọc lướt như đọc truyện. Nếu bạn chỉ đọc liên tục mười chương mà không tự bấm máy tính ước lượng hay viết một trang thiết kế nào, một tuần sau trong đầu chỉ còn lại vài từ khoá kêu ("dùng Redis", "gắn Kafka") và sẽ đơ cứng khi đối diện tờ giấy trắng. Hãy bám chặt <strong>vòng lặp 4 bước</strong> cho mỗi chương:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1 · 60–90 phút</span><span class="lz-t">Đọc &amp; sửa giả định demo</span><span class="lz-d">Chạy từng script Node/SQLite/Redis ngay trên máy; đổi 1–2 biến môi trường (DAU, hệ số đỉnh, trần chi phí) để thấy kết luận đổi ra sao.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2 · 45–60 phút</span><span class="lz-t">Viết 1 trang Design Doc</span><span class="lz-d">Điền khung 7 mục cho bài toán của chương (hoặc tính năng tương ứng trong dự án xuyên khoá) kèm SQL thật và bảng chi phí.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3 · 60–90 phút</span><span class="lz-t">Làm Lab + Mốc dự án</span><span class="lz-d">Dựng lát cắt nhỏ chạy thật ở bài Lab cuối chương và tự chấm nghiêm túc theo thang 10 điểm (rubric).</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4 · 15 phút</span><span class="lz-t">Làm Quiz 8 câu tình huống</span><span class="lz-d">Kiểm tra phản xạ xử lý sự cố và đánh đổi trước khi bước sang chương tiếp theo.</span></div>
</div>

<p>Chọn một trong hai nhịp học tuỳ theo lịch học kỳ của bạn:</p>

<table>
  <thead>
    <tr><th>Nhịp học</th><th>Thời lượng</th><th>Trọng tâm từng tuần</th><th>Hợp với ai</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Nhịp chuẩn (12–14 tuần)</strong></td><td>4–5 giờ / tuần (2 buổi cố định)</td><td>1 mục/chương mỗi tuần (trọn 14 tuần, hoặc 12 tuần nếu gộp/chọn lọc 2 case study): Tuần 1–4 xong nền tảng Mục 0 &amp; Ch1–Ch3; Tuần 5–12 làm đủ 8 case study Ch4–Ch11; Tuần 13–14 chốt Ch12–Ch13 (Design Doc, ADR và bảo vệ LabFlow).</td><td>Sinh viên FPTU vừa học môn trên trường (SDN302/SWP391) vừa chuẩn bị OJT mà không quá tải.</td></tr>
    <tr><td><strong>Nhịp tăng tốc (4 tuần)</strong></td><td>8–10 giờ / tuần</td><td>Tuần 1: Ch0–Ch2 (ước lượng, chi phí, 1 VPS → mở rộng). Tuần 2: Ch3 + Ch8 (Thanh toán) &amp; Ch9 (Đặt vé/phòng). Tuần 3: Ch4 (Rút gọn link) &amp; Ch5 (Rate Limiter). Tuần 4: Ch12–Ch13 (Design Doc + Bảo vệ).</td><td>Đang cận ngày bảo vệ đồ án hoặc sắp bước vào vòng phỏng vấn backend / OJT.</td></tr>
  </tbody>
</table>

<p>Gom mọi đầu ra của các chương vào một kho Git ngay trên máy bạn — tới <a href="/courses/system-design/learn?lessonSlug=sysd-13-4-bao-ve">Bài 13.4</a> bạn sẽ có sẵn một hồ sơ thiết kế thật để gắn vào CV hoặc mở màn hình trình bày khi phỏng vấn:</p>

<pre><code class="language-text">my-system-design-portfolio/
  README.md                     # Ten du an xuyen khoa, muc tieu, quy mo, muc luc tai lieu
  docs/
    00-overview.md              # Muc 0: pham vi, gia dinh tai dinh, su co te nhat can chan
    01-estimation-cost.md       # Chuong 1: QPS, dung luong 5 nam, bang chi phi + ngan sach SLO
    02-scaling-roadmap.md       # Chuong 2: Giai doan 1 (1 VPS) -&gt; nguong nang cap tung bac
    03-building-blocks.md       # Chuong 3: chon CSDL, cache, hang doi, R2/S3, ID + danh doi
    04-case-url-shortener.md    # Chuong 4-11: moi case mot Design Doc 7 muc nop duoc
    ...
    09-case-ticket-booking.md   # Rang buoc schema, phong cho ao, luong giu cho - thanh toan
    12-adrs/
      001-keep-modular-monolith.md
      002-r2-zero-egress-media.md
      003-off-vps-docker-builds.md
  prototypes/                   # Cac script Node/SQLite/Redis/k6 chay that chung minh tung diem</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — học thuộc sơ đồ các case kinh điển mà không tự viết con số và Design Doc của riêng mình.</strong> Rất nhiều người đọc hết sách luyện phỏng vấn từ đầu tới cuối, thấy hộp nào cũng gật gù ("đương nhiên Twitter phải fan-out"), nhưng tới khi họp review hay vào phòng phỏng vấn lại đứng hình vì chưa từng tự ra một quyết định đánh đổi từ trang giấy trắng. Một trang Design Doc hơi thô do chính bạn viết — có một bảng SQL thật và một script bạn tự chạy — giúp bạn tiến bộ gấp mười lần việc đọc lướt năm sơ đồ vẽ sẵn.</p></div>

<h3>Ở công ty làm thế nào</h3>
<p>Ngoài việc viết bản nháp đầu tiên của Design Doc, các đội backend chuyên nghiệp duy trì bốn thói quen giúp ngày ra mắt êm ru thay vì thức trắng chữa cháy cuối tuần:</p>
<ul>
  <li><strong>Ghi rõ "Non-goals" (Phi mục tiêu) để giữ deadline:</strong> Mọi RFC (<em>Request for Comments</em> — bản đề xuất kỹ thuật lấy ý kiến đội) hay Design Doc chất lượng đều mở đầu bằng danh sách thứ giai đoạn 1 <em>KHÔNG</em> làm (ví dụ: "chưa hỗ trợ chạy active-active nhiều châu lục khi DAU còn dưới 50.000"). Một đoạn ngắn đó chặn tình trạng phình tính năng và giúp PM với dev hiểu cùng một phạm vi.</li>
  <li><strong>Chốt "ngưỡng xem lại quyết định" thay vì hứa mãi mãi:</strong> Kỹ sư senior không nói "một VPS là đủ cả đời". Họ viết rõ: "Giai đoạn 1 chạy trên một VPS 6 GB RAM; khi giám sát thấy độ trễ p95 giờ đỉnh vượt 300 ms hoặc pool kết nối PostgreSQL chạm 70% trong ba ngày liên tiếp, ta kích hoạt Giai đoạn 2 (tách CSDL sang dịch vụ managed)."</li>
  <li><strong>Chạy Production Readiness Review (PRR — kiểm duyệt sẵn sàng lên production):</strong> Trước khi mở tính năng cho người dùng thật, đội rà từng chốt vận hành: migration CSDL có quay lui an toàn không, kích thước payload/upload đã có trần chưa, môi trường dev/test đã có hộp cát cách ly khỏi bucket và email thật chưa, cảnh báo đĩa/chi phí/lỗi đã bật chưa?</li>
  <li><strong>Đính kèm prototype ngắn ("spike") ngay cạnh tài liệu:</strong> Bất cứ khi nào bản thiết kế dựa trên một giả thuyết chưa chắc (khoá đồng thời, tốc độ truy vấn hay lượng token trong vòng lặp AI), kỹ sư dành nửa ngày chạy một script nhỏ — hệt như Demo 1 và Demo 2 ở trên — rồi dán thẳng số đo thật vào Design Doc.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ul>
  <li><strong>Intern / Fresher — "Em đã viết lệnh <code>if (!existing)</code> trong API Express trước khi <code>INSERT</code> lượt đặt phòng. Tại sao vậy vẫn chưa đủ mà phải đặt ràng buộc ngay trong CSDL?"</strong>
    <br /><em>Câu trả lời mẫu:</em> "Vì kiểm tra rồi mới ghi (check-then-act) luôn có khe hở thời gian giữa <code>SELECT</code> và <code>INSERT</code>. Trong Node.js, các request bất đồng bộ xen kẽ nhau qua mỗi lệnh <code>await</code>, còn ở production có nhiều bản ứng dụng chạy song song, nên hai request đến cùng mili-giây đều thấy phòng trống và cùng ghi thành công. Đặt ràng buộc <code>UNIQUE</code> hoặc exclusion constraint trong PostgreSQL giúp bản thân bộ lưu trữ chốt tính duy nhất nguyên tử, chặn tuyệt đối đặt trùng, còn code app chỉ cần bắt mã lỗi ràng buộc đó để trả HTTP 409 sạch sẽ."
    <br /><em>Câu đào sâu "vì sao":</em> "Nếu điện thoại của bạn đặt thành công bị rớt Wi-Fi trước khi nhận <code>201 Created</code> rồi tự gửi lại thì sao?" (Không có <code>Idempotency-Key</code>, lần gửi lại sẽ đụng ràng buộc duy nhất và trả 409 gây hiểu nhầm; lưu thêm <code>UNIQUE (student_id, idempotency_key)</code> gắn theo từng người dùng — và trả <code>422</code> nếu dùng lại khoá cũ cho phòng/ca khác — cho phép server phát lại đúng mã đặt phòng ban đầu một cách an toàn mà không làm lộ dữ liệu người khác.)
    <br /><em>Lỗi hay gặp:</em> Nói "Node.js đơn luồng nên không có race condition" — quên mất việc xen kẽ bất đồng bộ qua <code>await</code> và việc chạy nhiều container cùng lúc.</li>
  <li><strong>Intern / Fresher — "Hãy trình bày thiết kế hệ thống đồ án của em — đừng chỉ liệt kê em dùng thư viện gì."</strong>
    <br /><em>Câu trả lời mẫu:</em> "Em trình bày theo bốn phần có số liệu và đánh đổi: thứ nhất là quy mô tải dự kiến (QPS đỉnh và dung lượng 3 năm) để giải thích vì sao một VPS + Cloudflare R2 là phương án hợp túi tiền nhất hiện tại; thứ hai là một luồng ghi nhạy cảm và ràng buộc SQL ngăn dữ liệu sai; thứ ba là một điểm nghẽn/sự cố thật (như tác vụ AI chạy lâu chạm ngưỡng cắt ~100–125 giây lỗi 524 của Cloudflare) cùng cách đưa nó ra chạy nền/stream; và thứ tư là dự đoán chỗ nào gãy đầu tiên nếu tải tăng gấp 10 lần."
    <br /><em>Câu đào sâu "vì sao":</em> "Giả định nào trong thiết kế hiện tại em ít tự tin nhất?" (Gọi thẳng tên một giả định — như hệ số đỉnh phút mở cổng hay mức tiêu thụ token vòng lặp agent — rồi nêu cách đo lại thể hiện tư duy kỹ thuật trưởng thành.)
    <br /><em>Lỗi hay gặp:</em> Đọc thuộc tên framework ("React, Tailwind, Express, Prisma, Postgres") mà không nói luồng dữ liệu, nút thắt hay một đánh đổi nào.</li>
  <li><strong>1–2 năm — "Bên anh sắp thêm tính năng tải video và trợ lý AI cho app sinh viên. Em dự toán chi phí và đặt chốt bảo vệ thế nào để không vỡ ngân sách?"</strong>
    <br /><em>Câu trả lời mẫu:</em> "Em tách riêng hai khoản chi phí biến đổi tăng tuyến tính theo người dùng: băng thông ra (egress) của media và chi phí token AI. Với media, đẩy thẳng sang lưu trữ đối tượng không tính phí egress (như Cloudflare R2) kèm cache CDN để tiền băng thông không vượt gấp nhiều lần tiền máy chủ. Với AI, em đo thực tế chi phí trong vòng lặp agent thay vì tin đơn giá lẻ một lượt, đặt mặc định TẮT cho việc AI chạy nền, gắn rate limit theo số câu hỏi/người/IP, và đặt trần tiền theo ngày hai mức (mức mềm cắt việc nền, mức cứng tạm dừng AI nhưng tính năng cốt lõi vẫn chạy)."
    <br /><em>Câu đào sâu "vì sao":</em> "Sao không chỉ đặt <code>max_tokens</code> cho mỗi request là đủ?" (Vì một câu hỏi có thể chạy nhiều vòng gọi tool, model suy luận tính thêm token ẩn, và có model không tôn trọng <code>max_tokens</code> — trần tiền theo ngày ở cổng gateway mới là cầu dao thật sự.)
    <br /><em>Lỗi hay gặp:</em> Chỉ cộng tiền thuê VPS/CSDL cố định mà quên hoàn toàn phí băng thông ra và phí API tính theo lượt dùng.</li>
  <li><strong>3+ năm — "Em được giao review Design Doc của đồng nghiệp cho dịch vụ thanh toán hoặc đặt chỗ. Ngoài sơ đồ kiến trúc, em soi những lỗ hổng nào trước tiên?"</strong>
    <br /><em>Câu trả lời mẫu:</em> "Em soi năm lớp: (1) Phi mục tiêu và các giả định tải/chi phí kèm ngưỡng kích hoạt nâng cấp; (2) Bất biến dữ liệu trong schema — tính duy nhất, số dư không âm, idempotency key đã khoá ở CSDL chưa hay mới kiểm tra ở app; (3) Đường hỏng một phần — gửi lại, webhook đến lệch thứ tự, timeout, chết cache/hàng đợi; (4) Trần chi phí và chống lạm dụng (rate limit, giới hạn dung lượng, hộp cát test); và (5) An toàn triển khai — migration tương thích ngược, smoke-test và kế hoạch rollback đã kiểm chứng."
    <br /><em>Câu đào sâu "vì sao":</em> "Làm sao review kỹ mà không kéo dài thành cãi nhau làm chậm tiến độ đội?" (Tách rạch ròi lỗi chặn phát hành — mất dữ liệu, lỗ hổng bảo mật, vỡ ngân sách — khỏi góp ý phong cách, và đề xuất chạy một script thử nghiệm nửa ngày khi hai phương án tranh luận về hiệu năng.)
    <br /><em>Lỗi hay gặp:</em> Chỉ góp ý đặt tên biến hay chọn thư viện mà bỏ lọt nguy cơ hỏng dữ liệu, hàng đợi không trần hoặc không thể rollback.</li>
</ul>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Lưu và chạy <code>chay/sysd-0-9-bat-dau-hoc-xong/01-khoang-cach-schema-sqlite.mjs</code> trên máy bạn. Đối chiếu kết quả: cách A để lọt <strong>2 dòng</strong> trong <code>naive_bookings</code> cho cùng một phòng/ca và trả <code>409</code> giả khi <code>sv_an</code> gửi lại, còn cách B giữ đúng <strong>1 dòng</strong> trong <code>prod_bookings</code>, trả <code>HTTP 200 IDEMPOTENT_REPLAY</code> cho lần retry hợp lệ, chặn dùng nhầm khoá sang <code>LAB-305</code> bằng <code>422 IDEMPOTENCY_KEY_REUSED</code> và chặn <code>sv_chi</code> đoán khoá của <code>sv_an</code> bằng <code>409</code>.</li>
<li>Lưu và chạy <code>chay/sysd-0-9-bat-dau-hoc-xong/02-mo-hinh-chi-phi-he-thong.mjs</code> ở chế độ mặc định, sau đó chạy thêm một lần với biến môi trường ứng với dự án xuyên khoá của bạn (ví dụ <code>DAU=20000 MB_MEDIA_PER_USER_DAY=25 AI_Q_PER_USER_DAY=3 DAILY_AI_CAP_USD=10</code>). So sánh cả tổng chi phí tháng lẫn tỉ lệ <code>%</code> câu hỏi AI được đáp ứng dưới mức trần, rồi thử hạ chi phí mỗi câu và nâng <code>DAILY_AI_CAP_USD</code> cho tương xứng quy mô.</li>
<li>Tạo thư mục <code>my-system-design-portfolio/docs/</code> trên máy và viết tệp <code>00-overview.md</code> theo khung Design Doc 7 mục cho MỘT luồng ghi quan trọng nhất trong dự án xuyên khoá của bạn — bắt buộc có ít nhất một <strong>Phi mục tiêu (Non-goal)</strong>, một ràng buộc SQL (<code>UNIQUE</code> hoặc <code>CHECK</code>) và một trần chi phí/tần suất theo ngày.</li>
<li>Chọn nhịp chuẩn (12–14 tuần) hoặc nhịp tăng tốc (4 tuần) trong bảng trên và khoá sẵn hai khung giờ học cố định mỗi tuần trên lịch trước khi mở <a href="/courses/system-design/learn?lessonSlug=sysd-0-1-cai-dat">Bài 0.1</a>.</li>
</ol>
<p><strong>Đạt khi:</strong> cả hai script chạy sạch trên máy với kết quả khớp (<code>naive_bookings</code> = 2 dòng so với <code>prod_bookings</code> = 1 dòng kèm kết quả <code>422</code> khi dùng nhầm khoá; bảng chi phí tuỳ chọn in ra đúng DAU dự án của bạn kèm tỉ lệ % câu AI đáp ứng được), tệp <code>my-system-design-portfolio/docs/00-overview.md</code> đã có đủ 7 mục (gồm tối thiểu 1 Non-goal, 1 ràng buộc SQL và 1 trần chi phí/tần suất), và lịch học hai buổi/tuần đã được ghi lại.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Design Doc / RFC (tài liệu thiết kế / bản đề xuất kỹ thuật)</span><span class="v">Văn bản kỹ thuật gọn (2–5 trang; thường gọi là <em>RFC — Request for Comments</em>, bản đề xuất kỹ thuật lấy ý kiến đội) chốt mục tiêu, ước lượng, schema, điểm hỏng, chi phí và kế hoạch triển khai trước khi code.</span></div>
  <div class="kv"><span class="k">Non-goals (phi mục tiêu)</span><span class="v">Danh sách rõ ràng những việc bản thiết kế CHƯA giải quyết ở giai đoạn hiện tại để giữ phạm vi gọn và đúng hạn.</span></div>
  <div class="kv"><span class="k">Race condition / TOCTOU (điều kiện tranh chấp)</span><span class="v">Lỗi đồng thời kiểu <em>TOCTOU (Time-of-Check to Time-of-Use — khe hở thời gian giữa lúc kiểm tra và lúc dùng)</em> khi hai thao tác chen vào giữa bước kiểm tra và bước ghi, tạo ra dữ liệu trùng hoặc sai lệch.</span></div>
  <div class="kv"><span class="k">Check-then-act (kiểm tra rồi mới hành động)</span><span class="v">Mẫu code dễ vỡ khi chạy <code>SELECT</code> ở tầng ứng dụng rồi mới <code>INSERT</code>/<code>UPDATE</code> mà không có khoá hoặc ràng buộc CSDL.</span></div>
  <div class="kv"><span class="k">Egress fee (phí băng thông ra)</span><span class="v">Khoản tiền cloud tính theo mỗi GB dữ liệu truyền ra Internet; thường là khoản phình lớn nhất với ứng dụng nhiều ảnh/video.</span></div>
  <div class="kv"><span class="k">Denial of Wallet (tấn công đốt tiền)</span><span class="v">Kiểu lạm dụng đánh vào các endpoint tính tiền theo lượt (API AI, tải file tính egress) nhằm thổi phồng hoá đơn cloud thay vì làm sập CPU.</span></div>
  <div class="kv"><span class="k">Production Readiness Review / PRR (kiểm duyệt sẵn sàng lên production)</span><span class="v">Danh sách rà soát vận hành trước ngày mở tính năng: migration, giới hạn đầu vào, cảnh báo, hộp cát môi trường và phương án quay lui.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Bản vẽ phỏng vấn 45 phút (<a href="/courses/api-design/learn?lessonSlug=api-11-1-khung">api-design 11.1</a> / <a href="/courses/interview-prep/learn?lessonSlug=pv-7-3-system-design">interview-prep 7.3</a>) mới là 20% phần nổi; thiết kế hệ thống thực chiến đi xuống bốn tầng chìm: ràng buộc schema, chốt chặn sự cố, trần chi phí và bản dựng chạy thật.</li>
  <li>Bỏ qua các tầng chìm gây ra sự cố thật ngay cả trên một VPS — từ hai luồng deploy đua nhau, phát hành chồng phiên bản tới vòng lặp AI đội chi phí và lỗi đặt trùng.</li>
  <li>Demo 1 (<code>node:sqlite</code>) chứng minh kiểm tra <code>SELECT</code> rồi <code>INSERT</code> ở app để lọt đặt trùng và hỏng khi retry, trong khi <code>UNIQUE (room_id, slot_key)</code> + <code>UNIQUE (student_id, idempotency_key)</code> + đối chiếu tham số + lệnh <code>BEGIN IMMEDIATE</code> của SQLite khoá chặt dữ liệu nguyên tử.</li>
  <li>Demo 2 chứng minh chi phí biến đổi (egress media và vòng lặp agent AI) dễ vượt xa tiền máy chủ nhiều lần: kho zero-egress (R2) phục vụ đủ 100% media với $0 egress, còn trần AI theo ngày là cầu dao chống cháy túi — muốn phục vụ thật ở quy mô lớn cần giảm chi phí mỗi câu và đặt ngân sách tương xứng DAU.</li>
  <li>Lộ trình ba khoá đi từ hợp đồng API (<a href="/courses/api-design">api-design</a>) → quy luật phân tán (<a href="/courses/distributed-systems">distributed-systems</a>) → bản thiết kế hoàn chỉnh (khoá này, tự đủ từ số 0).</li>
  <li>Học chủ động theo nhịp tuần để mỗi chương đóng góp thêm một Design Doc 7 mục nộp được cùng script dựng thử vào kho <code>my-system-design-portfolio/</code> của riêng bạn.</li>
</ul>

<a class="link-card" href="https://www.postgresql.org/docs/current/explicit-locking.html" target="_blank" rel="noopener">
  <span class="lc-ico">🔒</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức PostgreSQL — Explicit Locking &amp; Concurrency Control</span><span class="lc-sub">Hiểu cách PostgreSQL khoá dòng và giữ bất biến dữ liệu nguyên tử khi nhiều giao dịch ghi đồng thời.</span></span>
</a>
<a class="link-card" href="https://developers.cloudflare.com/r2/" target="_blank" rel="noopener">
  <span class="lc-ico">☁️</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Cloudflare R2</span><span class="lc-sub">Cách lưu trữ đối tượng tương thích S3 không tính phí băng thông ra thay đổi hoàn toàn bài toán chi phí media.</span></span>
</a>
<a class="link-card" href="https://stripe.com/blog/idempotency" target="_blank" rel="noopener">
  <span class="lc-ico">💳</span>
  <span class="lc-body"><span class="lc-title">Stripe Engineering — Thiết kế API bền vững với Idempotency</span><span class="lc-sub">Kinh nghiệm thực tế của Stripe trong việc bảo đảm lần gửi lại khi rớt mạng không tạo giao dịch trùng.</span></span>
</a>
<a class="link-card" href="https://aws.amazon.com/builders-library/" target="_blank" rel="noopener">
  <span class="lc-ico">🏗️</span>
  <span class="lc-body"><span class="lc-title">Amazon Builders' Library</span><span class="lc-sub">Loạt bài kỹ thuật thực chiến từ kỹ sư Amazon về timeout, retry, triển khai an toàn và sẵn sàng vận hành.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">🟢</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Node.js API</span><span class="lc-sub">Tra cứu các mô-đun có sẵn dùng trong các bản dựng thử của khoá, gồm <code>node:sqlite</code> và <code>node:http</code>.</span></span>
</a>
<div class="note-ct"><p><strong>Bài tiếp theo:</strong> <a href="/courses/system-design/learn?lessonSlug=sysd-0-1-cai-dat">Bài 0.1 — Bộ đồ nghề</a>: chuẩn bị công cụ vẽ sơ đồ (Excalidraw, Mermaid, mô hình C4), bảng tính ước lượng dùng lại và một stack chạy ngay trên máy (nginx, Express/Spring Boot, PostgreSQL, Redis, MinIO).</p></div>
</div>
`,
    },
    {
      title: "0.1 — Your toolbox: diagrams, estimation sheets and a local stack|||0.1 — Bộ đồ nghề: sơ đồ, bảng ước lượng và một stack chạy trên máy",
      slug: "sysd-0-1-cai-dat",
      type: "LESSON",
      isFreePreview: true,
      description: "Chuẩn bị 4 công cụ thực chiến cho System Design: vẽ sơ đồ C4 bằng Excalidraw/draw.io/Mermaid, bảng ước lượng dùng lại bằng mã, stack Docker Compose (nginx, Express/Spring Boot, PostgreSQL, Redis, MinIO giả R2) và thử tải nhẹ bằng k6.",
      content: `
${G00_1}
<div class="ml-en">
<span class="eyebrow">Section 0 · Lesson 0.1 · Toolbox &amp; Local Stack</span>
<h2>Build your system design workbench: C4 diagrams, a reusable estimation sheet, a local Docker stack, and k6</h2>
<p class="lead">Before designing real systems from Chapter 1 to Chapter 13, you need a repeatable workbench on your own machine — not scattered whiteboard screenshots and hand-typed guesses. By the end of this lesson, you will know which diagramming tool fits each situation (Excalidraw, draw.io, Mermaid, and the C4 model), run a reusable Node.js estimation sheet that recalculates traffic and cost in one second, wire up a production-like Docker Compose sandbox (nginx, Express or Spring Boot, PostgreSQL, Redis, and MinIO as local R2), and catch misleading load-test numbers with k6 thresholds.</p>

<p>Think of how a civil architect works before pouring concrete. They never walk onto a construction site with a single napkin sketch. They carry <strong>four tools</strong>: multi-zoom blueprints (neighborhood map down to room layout), a material cost spreadsheet that updates instantly when floor count doubles, a scaled physical model to test plumbing before building full size, and a pressure pump to verify that pipes hold under peak water flow. A system design engineer carries the exact digital equivalent: <strong>C4 diagrams</strong>, a <strong>reusable estimation script</strong>, a <strong>local Docker Compose stack with MinIO</strong>, and a <strong>k6 load-test script</strong>.</p>

<div class="callout ok"><p><strong>What you get by setting this up once in Section 0:</strong> every chapter from <a href="/courses/system-design/learn?lessonSlug=sysd-1-1-uoc-luong">Chapter 1</a> through the <a href="/courses/system-design/learn?lessonSlug=sysd-13-3-dung-thu">Chapter 13 LabFlow capstone</a> reuses these same four artifacts. Instead of starting from a blank page for every case study, you edit a few assumptions, update a Mermaid block in Git, spin up your sandbox stack, and measure real numbers.</p></div>

<h3>1. Architecture diagrams: Excalidraw, draw.io, Mermaid, and the C4 model</h3>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/doc-code-cu-va-refactor/learn?lessonSlug=lgc-2-5-so-do">Legacy Code — 2.5 Redrawing what you understood: C4 context/container and sequence diagrams</a>: you saw how to sketch C4 Level 1–2 views while mapping an unfamiliar codebase. Here we shift to the <em>system designer's workflow</em> — choosing the right tool by trade-off, keeping diagrams alive in Git pull requests, and avoiding the dead-PNG trap. Deep architectural modeling (Structurizr DSL, arc42, formal ADRs) will be covered in full in <a href="/courses/software-architecture">Software Architecture</a>.</p></div>

<p>A common beginner mistake is arguing over which drawing app looks prettiest. Each tool solves a different communication problem, with clear trade-offs:</p>

<table>
  <thead>
    <tr><th>Tool</th><th>Best used for</th><th>What you gain</th><th>What you lose / when to switch</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Excalidraw</strong></td><td>Brainstorming with teammates, 45-minute interviews, early rough drafts.</td><td>Very fast to draw; hand-drawn style signals "this is still open for feedback, please critique it."</td><td>Hard to diff in Git; messy when a diagram grows past ~20 boxes. Switch once the design stabilizes.</td></tr>
    <tr><td><strong>draw.io (diagrams.net)</strong></td><td>Formal capstone slides, client proposals, network topologies needing cloud icons.</td><td>Rich AWS/GCP/network icon libraries; saves editable XML inside <code>.drawio.svg</code> or <code>.drawio.png</code> files.</td><td>Binary/XML diffs are noisy in Pull Requests; diagrams drift out of date unless someone remembers to reopen the file.</td></tr>
    <tr><td><strong>Mermaid</strong></td><td>Design Docs, READMEs, ADRs, and architecture docs committed right next to backend code.</td><td><strong>Diagram-as-code</strong> (plain text): clean line-by-line Git diffs, renders natively on GitHub/GitLab/VS Code, easy to review in PRs.</td><td>Limited manual pixel positioning; complex layouts can cross arrows awkwardly. Not ideal for live whiteboarding.</td></tr>
  </tbody>
</table>

<p>Use this simple flow whenever you open a blank page to draw a system:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Stage 1</span><span class="lz-t">Explore fast (Excalidraw)</span><span class="lz-d">During a meeting, SWP391 group discussion, or interview, sketch rough boxes in 5 minutes to align on boundaries.</span></div>
  <div class="lz-step"><span class="lz-k">Stage 2</span><span class="lz-t">Commit in Git (Mermaid)</span><span class="lz-d">Once the design moves into a Design Doc or repository, rewrite the core view as plain-text Mermaid so every code PR updates it.</span></div>
  <div class="lz-step"><span class="lz-k">Stage 3</span><span class="lz-t">Formal slide deck (draw.io)</span><span class="lz-d">Only when presenting to non-technical stakeholders or a capstone jury that expects polished icon-heavy slides.</span></div>
</div>

<p>Even with the right tool, most student diagrams fail because they mix <em>users</em>, <em>nginx</em>, <em>PostgreSQL</em>, <em>AuthController</em>, and <em>bcrypt()</em> onto one chaotic canvas. Simon Brown's <strong>C4 model</strong> fixes this by splitting architecture into four zoom levels — just like Google Maps zooming from a city overview down to street blocks, a single building, and finally individual rooms:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Level 1 · Context</span><span class="lz-v">One box for your entire system (e.g., <strong>LabFlow</strong>), surrounded by the people who use it (students, lecturers, admins) and external systems (Cloudflare R2, email provider, payment gateway). Readable by non-engineers.</span></div>
  <div class="lz-layer"><span class="lz-k">Level 2 · Container</span><span class="lz-v">Zoom inside the system to show every <em>separately deployable/runnable unit</em>: Next.js Web App, Express/Spring Boot API, nginx Reverse Proxy, PostgreSQL DB, Redis Cache, Background Worker. <strong>Note:</strong> "Container" in C4 means any deployable unit (even a bare-metal process or database), not exclusively a Docker container.</span></div>
  <div class="lz-layer"><span class="lz-k">Level 3 · Component</span><span class="lz-v">Zoom inside <em>one</em> Container (e.g., the Express API) to show major code modules: Auth Module, Booking Service, Quota Guard, Storage Gateway. Useful during backend code reviews.</span></div>
  <div class="lz-layer"><span class="lz-k">Level 4 · Code</span><span class="lz-v">Class diagrams, interfaces, or database table columns. Rarely drawn by hand because code changes daily — let your IDE or schema tools generate it when needed.</span></div>
</div>

<p>In day-to-day system design work, most high-impact decisions live at <strong>Level 1 (Context)</strong> and <strong>Level 2 (Container)</strong>. Here is a real <strong>Mermaid</strong> C4-style Container diagram for our local workbench (modeled after <code>cuongthai.com</code> and LabFlow) that you can paste directly into a Markdown Design Doc on GitHub (illustrative diagram source — does not execute in Node; preview it in GitHub, VS Code Mermaid Preview, or the Mermaid Live Editor):</p>

<pre><code class="language-text"><span class="tok-comment">%% docs/architecture/labflow-container.mmd (Mermaid flowchart styled as C4 Level 2 Container)</span>
flowchart LR
  Student["Student / Browser&lt;br/&gt;(HTTPS / Web UI)"]
  K6["k6 Load Runner&lt;br/&gt;(Local stress script)"]

  subgraph LocalStack["LabFlow / cuongthai.com Local Sandbox (Docker Compose)"]
    Nginx["nginx Reverse Proxy&lt;br/&gt;(Port 8080 - routing, headers, timeouts)"]
    Api["Backend API Container&lt;br/&gt;(Express TS :3000 or Spring Boot :8080)"]
    PG[("PostgreSQL 16&lt;br/&gt;(Primary relational data)")]
    Redis[("Redis 7/8&lt;br/&gt;(Cache, sessions, rate limits)")]
    Minio[("MinIO S3 API&lt;br/&gt;(Local Cloudflare R2 clone)")]
  end

  Student --&gt;|"HTTP :8080"| Nginx
  K6 --&gt;|"HTTP :8080"| Nginx
  Nginx --&gt;|"proxy_pass /api"| Api
  Api --&gt;|"SQL / Prisma or JPA"| PG
  Api --&gt;|"RESP / ioredis"| Redis
  Api --&gt;|"S3 API (SigV4)"| Minio
  Student -.-&gt;|"PUT/GET presigned URL :9000"| Minio</code></pre>

<p>Quick note on the protocol arrows above: the backend talks to Redis over <strong>RESP (Redis Serialization Protocol)</strong>, signs S3 API calls to MinIO with <strong>SigV4</strong>, and hands the browser a short-lived <strong>presigned URL</strong> so large file uploads/downloads go straight to MinIO instead of bottlenecking the API server.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — exporting diagrams as dead PNGs and hand-drawing C4 Level 4.</strong> If you paste a screenshot into Notion or Word and throw away the source file, nobody can edit it three months later when you add Redis or split a worker — the diagram silently lies to every new teammate. Worse, hand-drawing every TypeScript class (C4 Level 4) wastes hours and goes stale after the next refactor. Always commit the source (<code>.mmd</code>, <code>.excalidraw</code>, or <code>.drawio.svg</code>) inside your Git repo, and keep manual diagrams focused on Level 1 and Level 2.</p></div>

<h3>2. A reusable estimation sheet in code — stop recalculating by hand</h3>

<p>In <a href="/courses/system-design/learn?lessonSlug=sysd-0-8-bat-dau-tai-day">Start here (1/2)</a>, you saw why numbers must come <em>before</em> architecture boxes. Yet if you scribble numbers on scratch paper, the moment a product manager or capstone lecturer asks <em>"What happens if peak traffic is 10x instead of 5x, or if every student views 8 MB of lab photos per day?"</em>, you freeze and recompute everything manually — and slip a unit conversion bug (MB vs Mb, GB vs TB) under pressure.</p>

<p>A professional habit is keeping a <strong>reusable estimation sheet as code</strong> (or a locked template spreadsheet) inside your Design Doc folder: inputs sit cleanly at the top, formulas never change, and every output prints both the <strong>assumptions</strong> and the <strong>architectural decision trigger</strong>.</p>

<table>
  <thead>
    <tr><th>Inputs you change per project</th><th>Outputs the sheet must calculate</th><th>Architecture decision it drives</th></tr>
  </thead>
  <tbody>
    <tr><td><code>DAU</code> (daily active users), requests/user/day, <code>peakFactor</code>, write %</td><td>Average QPS, <strong>Peak QPS</strong> (split into reads vs writes)</td><td>Whether 1 app server + 1 PostgreSQL pool handles peak load, or you need horizontal scaling / read replicas.</td></tr>
    <tr><td>Average API response KB + daily media MB/user</td><td>Peak bandwidth (Mbps) and monthly <strong>egress</strong> (GB / TB)</td><td>Whether paid-egress storage blows your budget vs zero-egress storage (like Cloudflare R2) + CDN.</td></tr>
    <tr><td>Write requests/day + average row size (bytes) + <code>×2</code> index/WAL overhead</td><td>5-year database storage (GB)</td><td>Single disk capacity planning vs partitioning / archiving / sharding.</td></tr>
    <tr><td>Daily read traffic (rule-of-thumb 20% hot slice × 1.5 Redis overhead)</td><td>Upper-bound Redis RAM (MB)</td><td>Memory limit for your Redis container (or managed cache tier).</td></tr>
  </tbody>
</table>

<p><strong>Run it yourself — Demo 1 (reusable estimation sheet in pure Node 22+):</strong> Save the script below as <code>chay/sysd-0-1-cai-dat/01-bang-uoc-luong.mjs</code> and run it with zero external packages (outputs below were measured on the authoring machine: macOS arm64, Node v26.8.1 — your Node version header will match your machine, while the math stays identical; note that unit prices like <code>$0.09/GB</code> egress and <code>$0.015/GB</code> storage are <em>illustrative assumptions</em> so you can swap in live provider quotes):</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sysd-0-1-cai-dat/01-bang-uoc-luong.mjs</span>
<span class="tok-comment">// Reusable System Design Estimation Sheet (pure Node.js, zero dependencies).</span>
<span class="tok-comment">// Default run:   node chay/sysd-0-1-cai-dat/01-bang-uoc-luong.mjs</span>
<span class="tok-comment">// Custom inputs: DAU=50000 PEAK_FACTOR=10 MEDIA_MB_PER_USER_DAY=8 node chay/sysd-0-1-cai-dat/01-bang-uoc-luong.mjs</span>

const SECONDS_PER_DAY = 86_400;
const DAYS_PER_MONTH = 30;
const DAYS_IN_5_YEARS = 365 * 5;

<span class="tok-comment">// Illustrative unit prices (assumptions for cost-model comparison - replace with live pricing)</span>
const ASSUMED_PAID_EGRESS_PER_GB_USD = 0.09;
const ASSUMED_STORAGE_PER_GB_MONTH_USD = 0.015;
const ASSUMED_VPS_RAM_GB = 6; <span class="tok-comment">// matches cuongthai.com's 6 GB RAM VPS</span>

function estimateSystem(cfg) {
  <span class="tok-comment">// 1. Traffic (QPS)</span>
  const totalReqPerDay = cfg.dau * cfg.reqPerUserDay;
  const avgQps = totalReqPerDay / SECONDS_PER_DAY;
  const peakQps = avgQps * cfg.peakFactor;
  const writeRatio = cfg.writePercent / 100;
  const peakWriteQps = peakQps * writeRatio;
  const peakReadQps = peakQps * (1 - writeRatio);

  <span class="tok-comment">// 2. Bandwidth &amp; monthly egress (1 GB = 1024 MB)</span>
  const apiEgressGbDay = (totalReqPerDay * cfg.avgResponseKb) / (1024 * 1024);
  const mediaEgressGbDay = (cfg.dau * cfg.mediaMbPerUserDay) / 1024;
  const totalEgressGbMonth = (apiEgressGbDay + mediaEgressGbDay) * DAYS_PER_MONTH;
  const peakBandwidthMbps =
    ((peakQps * cfg.avgResponseKb * 8) / 1024) +
    ((mediaEgressGbDay * 1024 * 8 * cfg.peakFactor) / SECONDS_PER_DAY);

  <span class="tok-comment">// 3. 5-year DB storage (x2.0 factor for B-tree indexes + WAL/bloat overhead)</span>
  const writesPerDay = totalReqPerDay * writeRatio;
  const rawDbGbPerDay = (writesPerDay * cfg.avgRowBytes) / (1024 ** 3);
  const db5YearsGb = rawDbGbPerDay * DAYS_IN_5_YEARS * 2.0;

  <span class="tok-comment">// 4. 1-year object storage growth (new uploads per day)</span>
  const objectStorage1YearGb = ((cfg.dau * cfg.uploadMbPerUserDay) / 1024) * 365;

  <span class="tok-comment">// 5. Upper-bound cache RAM (20% daily read traffic rule, x1.5 Redis memory overhead)</span>
  const apiReadGbDay = (totalReqPerDay * (1 - writeRatio) * cfg.avgResponseKb) / (1024 * 1024);
  const hotReadDatasetGb = (apiReadGbDay * 0.2) * 1.5;
  const recommendedRedisMb = Math.max(64, Math.ceil(hotReadDatasetGb * 1024));

  <span class="tok-comment">// 6. Monthly storage + egress comparison (illustrative assumptions)</span>
  const storageMonthlyUsd = objectStorage1YearGb * ASSUMED_STORAGE_PER_GB_MONTH_USD;
  const paidEgressMonthlyUsd = totalEgressGbMonth * ASSUMED_PAID_EGRESS_PER_GB_USD;
  const zeroEgressTotalUsd = storageMonthlyUsd;
  const paidEgressTotalUsd = storageMonthlyUsd + paidEgressMonthlyUsd;

  <span class="tok-comment">// 7. Architectural stage recommendation (Decision Trigger)</span>
  let stageAdvice;
  if (peakQps &lt; 100 &amp;&amp; db5YearsGb &lt; 50 &amp;&amp; recommendedRedisMb &lt; 1024) {
    stageAdvice = &#96;Giai doan 1: 1 VPS (&#36;{ASSUMED_VPS_RAM_GB} GB RAM) + Docker Compose du tai; uu tien backup &amp; R2/CDN&#96;;
  } else if (peakQps &lt; 1_000 &amp;&amp; db5YearsGb &lt; 500) {
    stageAdvice = 'Giai doan 2-3: Tach CSDL rieng + Redis doc lap + CDN/R2 + 2 app server sau Load Balancer';
  } else {
    stageAdvice = 'Giai doan 4+: Nhieu app server stateless + Read Replica + hang doi bat dong bo + kiem tra sharding';
  }

  return {
    cfg, avgQps, peakQps, peakReadQps, peakWriteQps, peakBandwidthMbps,
    totalEgressGbMonth, db5YearsGb, objectStorage1YearGb,
    recommendedRedisMb, zeroEgressTotalUsd, paidEgressTotalUsd, stageAdvice,
  };
}

function printReport(r) {
  const { cfg } = r;
  console.log(&#96;&#92;n=== &#36;{cfg.name} ===&#96;);
  console.log(
    &#96;Gia dinh: DAU=&#36;{cfg.dau.toLocaleString('en-US')} | req/user/ngay=&#36;{cfg.reqPerUserDay} | &#96; +
      &#96;he so dinh=x&#36;{cfg.peakFactor} | ghi=&#36;{cfg.writePercent}% | media doc=&#36;{cfg.mediaMbPerUserDay} MB/user/ngay&#96;
  );
  console.log(&#96;  1. QPS trung binh      : &#36;{r.avgQps.toFixed(2)} req/s&#96;);
  console.log(
    &#96;  2. QPS dinh (x&#36;{cfg.peakFactor})      : &#36;{r.peakQps.toFixed(2)} req/s &#96; +
      &#96;(doc &#36;{r.peakReadQps.toFixed(2)} / ghi &#36;{r.peakWriteQps.toFixed(2)})&#96;
  );
  console.log(&#96;  3. Bang thong dinh     : &#36;{r.peakBandwidthMbps.toFixed(2)} Mbps&#96;);
  console.log(&#96;  4. Egress hang thang   : &#36;{r.totalEgressGbMonth.toFixed(1)} GB/thang (&#36;{(r.totalEgressGbMonth / 1024).toFixed(2)} TB)&#96;);
  console.log(&#96;  5. CSDL 5 nam (x2 idx) : &#36;{r.db5YearsGb.toFixed(2)} GB&#96;);
  console.log(&#96;  6. Object storage 1 nam: &#36;{r.objectStorage1YearGb.toFixed(1)} GB&#96;);
  console.log(&#96;  7. Redis chan tren (20%): &#36;{r.recommendedRedisMb} MB RAM&#96;);
  console.log(
    &#96;  8. Chi phi luu tru+egress (gia dinh minh hoa): &#96; +
      &#96;Zero-egress ~&#36;&#36;{r.zeroEgressTotalUsd.toFixed(2)}/thang vs &#96; +
      &#96;Tinh egress (&#36;0.09/GB) ~&#36;&#36;{r.paidEgressTotalUsd.toFixed(2)}/thang&#96;
  );
  console.log(&#96;  -&gt; Goi y kien truc     : &#36;{r.stageAdvice}&#96;);
}

const hasCustomEnv = Boolean(process.env.DAU);
const scenarios = hasCustomEnv
  ? [{
      name: 'Kich ban tuy chinh (tu bien moi truong)',
      dau: Number(process.env.DAU),
      reqPerUserDay: Number(process.env.REQ_PER_USER_DAY ?? 40),
      peakFactor: Number(process.env.PEAK_FACTOR ?? 5),
      writePercent: Number(process.env.WRITE_PERCENT ?? 10),
      avgResponseKb: Number(process.env.AVG_RESPONSE_KB ?? 12),
      avgRowBytes: Number(process.env.AVG_ROW_BYTES ?? 512),
      mediaMbPerUserDay: Number(process.env.MEDIA_MB_PER_USER_DAY ?? 5),
      uploadMbPerUserDay: Number(process.env.UPLOAD_MB_PER_USER_DAY ?? 0.5),
    }]
  : [
      {
        name: 'Kich ban 1: LabFlow (1 truong FPTU - 5,000 DAU)',
        dau: 5_000, reqPerUserDay: 30, peakFactor: 8, writePercent: 10,
        avgResponseKb: 10, avgRowBytes: 512, mediaMbPerUserDay: 2, uploadMbPerUserDay: 0.2,
      },
      {
        name: 'Kich ban 2: cuongthai.com tang truong (20,000 DAU, hoc video/anh)',
        dau: 20_000, reqPerUserDay: 45, peakFactor: 5, writePercent: 5,
        avgResponseKb: 16, avgRowBytes: 1024, mediaMbPerUserDay: 15, uploadMbPerUserDay: 0.1,
      },
      {
        name: 'Kich ban 3: LabFlow mo rong 50 truong (250,000 DAU)',
        dau: 250_000, reqPerUserDay: 35, peakFactor: 10, writePercent: 12,
        avgResponseKb: 12, avgRowBytes: 512, mediaMbPerUserDay: 4, uploadMbPerUserDay: 0.3,
      },
    ];

console.log('BANG UOC LUONG TAI SU DUNG (System Design Toolbox - Node ' + process.version + ')');
console.log('Luu y: Don gia egress ($0.09/GB) va luu tru ($0.015/GB) la GIA DINH MINH HOA.');
for (const sc of scenarios) printReport(estimateSystem(sc));</code></pre>

<p>Run the default comparison across three realistic scales:</p>
<div class="out">BANG UOC LUONG TAI SU DUNG (System Design Toolbox - Node v26.8.1)
Luu y: Don gia egress ($0.09/GB) va luu tru ($0.015/GB) la GIA DINH MINH HOA.

=== Kich ban 1: LabFlow (1 truong FPTU - 5,000 DAU) ===
Gia dinh: DAU=5,000 | req/user/ngay=30 | he so dinh=x8 | ghi=10% | media doc=2 MB/user/ngay
  1. QPS trung binh      : 1.74 req/s
  2. QPS dinh (x8)      : 13.89 req/s (doc 12.50 / ghi 1.39)
  3. Bang thong dinh     : 8.49 Mbps
  4. Egress hang thang   : 335.9 GB/thang (0.33 TB)
  5. CSDL 5 nam (x2 idx) : 26.11 GB
  6. Object storage 1 nam: 356.4 GB
  7. Redis chan tren (20%): 396 MB RAM
  8. Chi phi luu tru+egress (gia dinh minh hoa): Zero-egress ~$5.35/thang vs Tinh egress ($0.09/GB) ~$35.58/thang
  -&gt; Goi y kien truc     : Giai doan 1: 1 VPS (6 GB RAM) + Docker Compose du tai; uu tien backup &amp; R2/CDN

=== Kich ban 2: cuongthai.com tang truong (20,000 DAU, hoc video/anh) ===
Gia dinh: DAU=20,000 | req/user/ngay=45 | he so dinh=x5 | ghi=5% | media doc=15 MB/user/ngay
  1. QPS trung binh      : 10.42 req/s
  2. QPS dinh (x5)      : 52.08 req/s (doc 49.48 / ghi 2.60)
  3. Bang thong dinh     : 145.40 Mbps
  4. Egress hang thang   : 9201.0 GB/thang (8.99 TB)
  5. CSDL 5 nam (x2 idx) : 156.64 GB
  6. Object storage 1 nam: 712.9 GB
  7. Redis chan tren (20%): 4008 MB RAM
  8. Chi phi luu tru+egress (gia dinh minh hoa): Zero-egress ~$10.69/thang vs Tinh egress ($0.09/GB) ~$838.79/thang
  -&gt; Goi y kien truc     : Giai doan 2-3: Tach CSDL rieng + Redis doc lap + CDN/R2 + 2 app server sau Load Balancer

=== Kich ban 3: LabFlow mo rong 50 truong (250,000 DAU) ===
Gia dinh: DAU=250,000 | req/user/ngay=35 | he so dinh=x10 | ghi=12% | media doc=4 MB/user/ngay
  1. QPS trung binh      : 101.27 req/s
  2. QPS dinh (x10)      : 1012.73 req/s (doc 891.20 / ghi 121.53)
  3. Bang thong dinh     : 1020.87 Mbps
  4. Egress hang thang   : 32300.9 GB/thang (31.54 TB)
  5. CSDL 5 nam (x2 idx) : 1827.48 GB
  6. Object storage 1 nam: 26733.4 GB
  7. Redis chan tren (20%): 27071 MB RAM
  8. Chi phi luu tru+egress (gia dinh minh hoa): Zero-egress ~$401.00/thang vs Tinh egress ($0.09/GB) ~$3308.09/thang
  -&gt; Goi y kien truc     : Giai doan 4+: Nhieu app server stateless + Read Replica + hang doi bat dong bo + kiem tra sharding</div>

<p>Now watch why keeping the sheet in code beats scratch paper. Suppose a stakeholder asks mid-review: <em>"What if we onboard 50,000 DAU, peak traffic hits 10× at 07:00, and media reads jump to 8 MB/user/day?"</em> Run one command (<code>DAU=50000 PEAK_FACTOR=10 MEDIA_MB_PER_USER_DAY=8 node chay/sysd-0-1-cai-dat/01-bang-uoc-luong.mjs</code>) and get an auditable answer in milliseconds:</p>

<div class="out">BANG UOC LUONG TAI SU DUNG (System Design Toolbox - Node v26.8.1)
Luu y: Don gia egress ($0.09/GB) va luu tru ($0.015/GB) la GIA DINH MINH HOA.

=== Kich ban tuy chinh (tu bien moi truong) ===
Gia dinh: DAU=50,000 | req/user/ngay=40 | he so dinh=x10 | ghi=10% | media doc=8 MB/user/ngay
  1. QPS trung binh      : 23.15 req/s
  2. QPS dinh (x10)      : 231.48 req/s (doc 208.33 / ghi 23.15)
  3. Bang thong dinh     : 392.07 Mbps
  4. Egress hang thang   : 12405.4 GB/thang (12.11 TB)
  5. CSDL 5 nam (x2 idx) : 348.09 GB
  6. Object storage 1 nam: 8911.1 GB
  7. Redis chan tren (20%): 6329 MB RAM
  8. Chi phi luu tru+egress (gia dinh minh hoa): Zero-egress ~$133.67/thang vs Tinh egress ($0.09/GB) ~$1250.15/thang
  -&gt; Goi y kien truc     : Giai doan 2-3: Tach CSDL rieng + Redis doc lap + CDN/R2 + 2 app server sau Load Balancer</div>

<p>Read two sharp lessons straight from those numbers:</p>
<ul>
  <li><strong>Data immediately stops over-engineering:</strong> for Scenario 1 (1 university, 5,000 DAU), peak traffic is only <code>13.89 req/s</code> and 5-year DB size is <code>26.11 GB</code>. Spinning up Kubernetes or microservices for 14 requests per second wastes weeks — a single 6 GB RAM VPS with Docker Compose handles it comfortably (we prove the exact ceiling in <a href="/courses/system-design/learn?lessonSlug=sysd-2-1-mot-may">Lesson 2.1</a>).</li>
  <li><strong>Know what the Redis 20% formula really means:</strong> Scenario 2 prints <code>4008 MB RAM</code> because taking 20% of total daily API read bytes is a <em>conservative upper bound</em> (assuming personalized responses per user). If all 20,000 learners read the same 500 shared course pages, the real unique working set fits in a few dozen megabytes. Always state whether your cache dataset is <em>shared</em> or <em>per-user</em>, and cross-check zero-egress math against <a href="/courses/object-storage/learn?lessonSlug=os-2-1-egress">Object Storage — 2.1 Zero egress: R2 pricing</a>.</li>
</ul>

<h3>3. A local Docker Compose stack: nginx, Express/Spring Boot, PostgreSQL, Redis, and MinIO as local R2</h3>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/docker/learn?lessonSlug=dk-9-1-file-dau-tien">Docker — 9.1 Your first compose file</a> and <a href="/courses/docker/learn?lessonSlug=dk-16-2-compose-dev-prod">Docker — 16.2 Compose for dev and prod</a>: you already know basic <code>services</code>, <code>volumes</code>, and networks in Docker Compose. Here we go further by assembling a <strong>6-service production-mirror sandbox</strong> tailored to system design experiments — adding an nginx reverse proxy, interchangeable Express or Spring Boot backends, memory caps that mimic a small VPS, and MinIO standing in for Cloudflare R2.</p></div>

<p>Why bother running all six pieces locally instead of just <code>npm run dev</code> against a local Postgres? Because system design failures happen at the <em>seams between components</em>: nginx timeouts, lost client IPs behind a proxy, Redis cache stampedes, PostgreSQL connection pool exhaustion, and presigned S3 upload URLs. If your laptop mirrors the real production topology, you can reproduce and measure every single one of those failures safely:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1. Edge / Entry</span><span class="lz-t">nginx (:8080)</span><span class="lz-d">Terminates local HTTP, forwards <code>X-Real-IP</code> &amp; <code>X-Forwarded-For</code>, enforces timeouts, and routes <code>/api/</code> to the app.</span></div>
  <div class="lz-step"><span class="lz-k">2. Stateless App</span><span class="lz-t">Express or Spring Boot</span><span class="lz-d">Business logic container — swap Node/Express (:3000) and Java/Spring Boot (:8080) behind the same nginx gateway.</span></div>
  <div class="lz-step"><span class="lz-k">3. Hot State</span><span class="lz-t">Redis (:6379)</span><span class="lz-d">In-memory cache, shared rate-limit counters, and job queues — decoupled from app memory so you can scale app replicas.</span></div>
  <div class="lz-step"><span class="lz-k">4. Source of Truth</span><span class="lz-t">PostgreSQL (:5432)</span><span class="lz-d">Durable relational storage with transactions, constraints, and connection limits you can tune and stress-test.</span></div>
  <div class="lz-step"><span class="lz-k">5. Blob Storage</span><span class="lz-t">MinIO (:9000 / :9001)</span><span class="lz-d">S3-compatible object storage running locally — behaves like Cloudflare R2 with the exact same AWS SDK v3 / Java S3 client.</span></div>
</div>

<p>Think of <strong>MinIO</strong> as an <strong>indoor diving pool before entering the open ocean</strong>. You wear the exact same diving gear (your S3 SDK, SigV4 signing, presigned PUT/GET URLs, bucket/key model), so your application code barely changes between local dev and Cloudflare R2 in production — just swap <code>S3_ENDPOINT</code> and credentials. Yet if a test script goes rogue and uploads 5,000 garbage files, you wipe the local Docker volume in one second without touching a single production byte.</p>

<div class="note-ct"><p><strong>Two real incidents on cuongthai.com that prove why this local stack + smoke check is non-negotiable:</strong></p>
<ul>
  <li><strong>10/10/2026 (storage &amp; email sandbox breach):</strong> running local dev/tests with real Cloudflare R2 credentials dumped test garbage onto the production bucket (requiring manual cleanup of <strong>98 files</strong>), while an automated run fired real report emails outside and triggered dozens of bounces to fake addresses. The permanent fix was a mandatory local storage + email sandbox whenever the environment is not production.</li>
  <li><strong>02/07/2026 (silent 404 from stale build):</strong> production once ran an older, partially built image that never mounted the <code>/api/v1/gifs</code> route, returning HTTP 404. The fix was adding a post-deploy <strong>smoke-test gate</strong> that calls core GET endpoints and immediately flags any 404 as a broken deploy — the exact same habit you should run right after <code>docker compose up -d</code>.</li>
</ul></div>

<p>Below is the complete <code>compose.yml</code> and matching <code>nginx.conf</code> for your local system design lab (these configuration blocks do not run inside this lesson's authoring sandbox because Docker is not available here; run them on your own machine with Docker Desktop/Engine — the equivalent environment guard logic runs live in Demo 2 right below):</p>

<pre><code class="language-yaml"><span class="tok-comment"># compose.yml — Local System Design Workbench (mirrors cuongthai.com / LabFlow)</span>
<span class="tok-comment"># Start: docker compose up -d --build  |  Stop &amp; clean: docker compose down -v</span>
services:
  nginx:
    image: nginx:1.27-alpine
    ports:
      - "127.0.0.1:8080:80"          <span class="tok-comment"># bind loopback only — never expose local lab to LAN</span>
    volumes:
      - ./nginx.conf:/etc/nginx/conf.d/default.conf:ro
    depends_on:
      - api
    mem_limit: 128m

  api:
    <span class="tok-comment"># Default: Node.js + Express (port 3000).</span>
    <span class="tok-comment"># For Spring Boot (Java 21): point build.context to ./api-spring, change target port in nginx.conf to 8080,</span>
    <span class="tok-comment"># replace DATABASE_URL with SPRING_DATASOURCE_URL=jdbc:postgresql://postgres:5432/labflow,</span>
    <span class="tok-comment"># SPRING_DATASOURCE_USERNAME=labuser, SPRING_DATASOURCE_PASSWORD=labpass,</span>
    <span class="tok-comment"># and replace REDIS_URL with SPRING_DATA_REDIS_URL=redis://redis:6379</span>
    build:
      context: ./api-express
    environment:
      APP_ENV: development
      PORT: 3000
      DATABASE_URL: postgres://labuser:labpass@postgres:5432/labflow
      REDIS_URL: redis://redis:6379
      S3_ENDPOINT: http://minio:9000
      S3_BUCKET: local-labflow-media
      S3_ACCESS_KEY: minioadmin
      S3_SECRET_KEY: minioadmin123
      S3_FORCE_PATH_STYLE: "true"    <span class="tok-comment"># required by local MinIO; R2 uses endpoint + region "auto"</span>
      MAIL_DRIVER: console
    depends_on:
      postgres:
        condition: service_healthy
      redis:
        condition: service_healthy
      minio:
        condition: service_healthy
    mem_limit: 512m

  postgres:
    image: postgres:16-alpine
    ports:
      - "127.0.0.1:5432:5432"
    environment:
      POSTGRES_USER: labuser
      POSTGRES_PASSWORD: labpass
      POSTGRES_DB: labflow
    volumes:
      - pg_data:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U labuser -d labflow"]
      interval: 5s
      timeout: 3s
      retries: 10
    mem_limit: 512m

  redis:
    image: redis:7-alpine
    command: ["redis-server", "--maxmemory", "128mb", "--maxmemory-policy", "allkeys-lru"]
    ports:
      - "127.0.0.1:6379:6379"
    healthcheck:
      test: ["CMD", "redis-cli", "ping"]
      interval: 5s
      timeout: 3s
      retries: 10
    mem_limit: 192m

  minio:
    image: cgr.dev/chainguard/minio:latest-dev   <span class="tok-comment"># public Chainguard image (-dev includes wget; minio/minio was removed from Docker Hub in Sep 2026)</span>
    command: server /data --console-address ":9001"
    ports:
      - "127.0.0.1:9000:9000"        <span class="tok-comment"># S3 API endpoint</span>
      - "127.0.0.1:9001:9001"        <span class="tok-comment"># Web console</span>
    environment:
      MINIO_ROOT_USER: minioadmin
      MINIO_ROOT_PASSWORD: minioadmin123
    volumes:
      - minio_data:/data
    healthcheck:
      test: ["CMD", "wget", "--spider", "-q", "http://localhost:9000/minio/health/live"]
      interval: 5s
      timeout: 3s
      retries: 10
    mem_limit: 256m

  minio-init:
    image: cgr.dev/chainguard/minio-client:latest-dev <span class="tok-comment"># -dev provides /bin/sh for the bucket bootstrap command</span>
    depends_on:
      minio:
        condition: service_healthy
    entrypoint: &gt;
      /bin/sh -c "
      mc alias set local http://minio:9000 minioadmin minioadmin123 &amp;&amp;
      mc mb --ignore-existing local/local-labflow-media
      "

volumes:
  pg_data:
  minio_data:</code></pre>

<p>And the matching <code>nginx.conf</code> sitting right next to <code>compose.yml</code> (illustrative configuration — does not run inside this sandbox; notice how we forward client IP headers and set explicit upstream timeouts so slow requests fail cleanly instead of hanging forever; see <a href="/courses/nginx">Nginx</a> for deeper proxy internals):</p>

<pre><code class="language-text"><span class="tok-comment"># nginx.conf — Reverse proxy in front of Express (:3000) or Spring Boot (:8080)</span>
upstream backend_api {
    server api:3000;                  <span class="tok-comment"># change to api:8080 when swapping in Spring Boot</span>
    keepalive 32;
}

server {
    listen 80;
    client_max_body_size 25m;

    location /api/ {
        proxy_pass http://backend_api;
        proxy_http_version 1.1;
        proxy_set_header Connection "";
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_connect_timeout 3s;
        proxy_read_timeout 30s;       <span class="tok-comment"># fail fast instead of hitting Cloudflare's ~100-125s 524 cliff</span>
    }
}</code></pre>

<p>Notice one subtle detail if you also practice with <a href="/courses/spring-boot">Spring Boot</a>: you do <strong>not</strong> need a second infrastructure stack. Keep the exact same <code>nginx</code>, <code>postgres</code>, <code>redis</code>, and <code>minio</code> services, swap only the <code>api</code> container and upstream port, and run the exact same estimation and load-test scripts against both Node.js and Java to compare real p95 latency and RAM usage side by side.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — copying production <code>.env</code> to your laptop or publishing ports on <code>0.0.0.0</code>.</strong> Developers often paste production R2 or SMTP credentials into local <code>.env</code> "just for five minutes to debug." Five minutes later, a test suite deletes objects or emails real users (just like the 10/10/2026 incident). Equally dangerous: writing <code>ports: ["6379:6379"]</code> without <code>127.0.0.1:</code> binds Redis and MinIO to every network interface — on public café or campus Wi-Fi, anyone on the same subnet can connect directly to your unauthenticated local Redis.</p></div>

<h3>4. Lightweight load testing with k6 — set pass/fail thresholds and catch "fake fast" results</h3>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/api-design/learn?lessonSlug=api-8-2-mot-may">API &amp; System Design — 8.2 Measuring your API: a load test and your first real bottleneck</a>: you already ran <code>autocannon</code>, uncovered the HTTP 429 "fast error" trap, and verified throughput with Little's Law. In this course, we add <strong>Grafana k6</strong> to our toolbox because system design experiments need ramped traffic stages, response-body checks, and automated pass/fail <strong>thresholds</strong>. You will go much deeper into load-test design, profiling, and bottleneck tuning in <a href="/courses/performance-load-testing">Performance &amp; Load Testing</a>.</p></div>

<p>Why k6? Unlike simple one-liner benchmarkers, k6 runs scenarios written in JavaScript (executed on a fast Go runtime, so one laptop can generate substantial traffic cleanly). Three features make it ideal for verifying system design claims:</p>
<ul>
  <li><strong>Stages (ramp up → hold → ramp down):</strong> gradually climb from 0 to 25 Virtual Users (VUs), hold steady at 25 VUs, then ramp down instead of slamming a cold cache at second zero.</li>
  <li><strong>Checks:</strong> assert that every response is HTTP <code>200</code> and actually returns valid JSON — not a <code>429</code> rate-limit page or a <code>502</code> nginx error.</li>
  <li><strong>Thresholds:</strong> turn your SLO into a non-zero exit code (e.g., fail the run automatically if <code>p(95) &gt; 200ms</code> or <code>http_req_failed &gt; 1%</code>).</li>
</ul>

<p>Here is a lightweight k6 smoke-and-load script you can run against your local Docker stack via <code>k6 run load-smoke.js</code> (illustrative k6 script — does not run inside this authoring sandbox because k6 and Docker are not installed here; the exact threshold and Little's Law verification logic runs live in Demo 2 right below):</p>

<pre><code class="language-javascript"><span class="tok-comment">// load-smoke.js — Lightweight Grafana k6 script targeting local nginx (:8080)</span>
<span class="tok-comment">// Install k6 locally (macOS: brew install k6) and run: k6 run load-smoke.js</span>
import http from 'k6/http';
import { check, sleep } from 'k6';

export const options = {
  stages: [
    { duration: '10s', target: 25 },  <span class="tok-comment">// ramp up linearly from 0 to 25 virtual users</span>
    { duration: '20s', target: 25 },  <span class="tok-comment">// hold steady at 25 VUs for 20s</span>
    { duration: '10s', target: 0 },   <span class="tok-comment">// ramp down cleanly back to 0</span>
  ],
  thresholds: {
    http_req_failed: ['rate&lt;0.01'],   <span class="tok-comment">// fail if &gt;= 1% of requests return non-2xx/3xx</span>
    http_req_duration: ['p(95)&lt;200', 'p(99)&lt;500'], <span class="tok-comment">// tail latency SLO gates</span>
    checks: ['rate&gt;0.99'],
  },
};

export default function () {
  const res = http.get('http://127.0.0.1:8080/api/labs?limit=20');
  check(res, {
    'status is 200': (r) =&gt; r.status === 200,
    'body has items': (r) =&gt; r.body &amp;&amp; r.body.includes('items'),
  });
  sleep(0.2); <span class="tok-comment">// 200ms think time between user requests</span>
}</code></pre>

<p><strong>Run it yourself — Demo 2 (sandbox guard + k6 threshold &amp; closed-loop Little's Law evaluator in Node 22+):</strong> Save the complete script below as <code>chay/sysd-0-1-cai-dat/02-kiem-hop-cat-va-nguong-tai.mjs</code> and run it. Part A proves how a 20-line startup guard blocks accidental production R2/SMTP configs before your server boots. Part B evaluates three load-test runs (a healthy 25-VU stack with <code>sleep(0.2)</code> mirroring <code>load-smoke.js</code>, a "fake fast" HTTP 429 trap, and noisy-neighbor interference) using k6-style thresholds and closed-loop Little's Law: <code>VUs ≈ λ × (W + sleep)</code>, where <code>L = λ × W</code> is only the in-flight request count on the server (equal to <code>VUs</code> only when <code>sleep = 0</code>). Output measured on the authoring machine (macOS arm64, Node v26.8.1):</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sysd-0-1-cai-dat/02-kiem-hop-cat-va-nguong-tai.mjs</span>
<span class="tok-comment">// Part A: Local Sandbox Guard (blocks accidental production R2/SMTP in dev/test)</span>
<span class="tok-comment">// Part B: k6-style Threshold Evaluator + Closed-loop Little's Law sanity check</span>

function validateSandboxConfig(env) {
  const errors = [];
  const isProd = env.APP_ENV === 'production';

  if (!isProd) {
    const endpoint = String(env.S3_ENDPOINT || '');
    const isLocalStorage =
      endpoint.startsWith('http://localhost:') ||
      endpoint.startsWith('http://127.0.0.1:') ||
      endpoint.startsWith('http://minio:');

    if (!isLocalStorage) {
      errors.push(&#96;S3_ENDPOINT="&#36;{endpoint}" KHONG phai MinIO/local (nguy co ghi rac vao R2 production!)&#96;);
    }

    const bucket = String(env.S3_BUCKET || '');
    if (!bucket.startsWith('local-') &amp;&amp; !bucket.startsWith('dev-')) {
      errors.push(&#96;S3_BUCKET="&#36;{bucket}" thieu tien to local-/dev- (de ghi nham bucket that)&#96;);
    }

    const mailDriver = String(env.MAIL_DRIVER || '');
    if (mailDriver !== 'console' &amp;&amp; mailDriver !== 'mailpit') {
      errors.push(&#96;MAIL_DRIVER="&#36;{mailDriver}" co the ban email that ra ngoai trong luc dev/test&#96;);
    }
  }
  return { ok: errors.length === 0, errors };
}

console.log('=== PHAN A: KIEM TRA CHOT HOP CAT CUC BO (PHONG SU CO 10/10/2026) ===');
const envConfigs = [
  {
    label: 'Cau hinh 1 (Nguy hiem - copy .env production ve may dev)',
    env: {
      APP_ENV: 'development',
      DATABASE_URL: 'postgres://produser:secret@db.prod.cuongthai.internal:5432/labflow',
      S3_ENDPOINT: 'https://account123.r2.cloudflarestorage.com',
      S3_BUCKET: 'cuongthai-media-prod',
      MAIL_DRIVER: 'smtp-live',
    },
  },
  {
    label: 'Cau hinh 2 (An toan - Stack Docker Compose + MinIO cuc bo)',
    env: {
      APP_ENV: 'development',
      DATABASE_URL: 'postgres://labuser:labpass@postgres:5432/labflow',
      S3_ENDPOINT: 'http://minio:9000',
      S3_BUCKET: 'local-labflow-media',
      MAIL_DRIVER: 'mailpit',
    },
  },
];

for (const item of envConfigs) {
  const res = validateSandboxConfig(item.env);
  console.log(&#96;&#92;n[&#36;{res.ok ? 'PASS' : 'BLOCKED'}] &#36;{item.label}&#96;);
  if (res.ok) {
    console.log('  -&gt; Cho phep khoi dong app: storage tro MinIO cuc bo, email bi giu trong hop cat.');
  } else {
    for (const err of res.errors) console.log(&#96;  - CHAN: &#36;{err}&#96;);
  }
}

function percentile(sortedArr, p) {
  if (sortedArr.length === 0) return 0;
  const idx = Math.min(sortedArr.length - 1, Math.ceil((p / 100) * sortedArr.length) - 1);
  return sortedArr[idx];
}

function makeSamples(count, fn) {
  const arr = [];
  for (let i = 0; i &lt; count; i++) arr.push(fn(i));
  return arr;
}

function evaluateK6Run(run, thresholds) {
  const sorted = [...run.latenciesMs].sort((a, b) =&gt; a - b);
  const total = run.latenciesMs.length;
  const avgMs = sorted.reduce((s, x) =&gt; s + x, 0) / total;
  const p50 = percentile(sorted, 50);
  const p95 = percentile(sorted, 95);
  const p99 = percentile(sorted, 99);

  const ok2xx = run.statusCounts['200'] ?? 0;
  const failed = total - ok2xx;
  const failRate = failed / total;
  const actualQps = total / run.durationSec;
  const sleepMs = run.sleepMs ?? 0;

  <span class="tok-comment">// Little's Law:</span>
  <span class="tok-comment">// - In-flight requests on server: L = lambda * W (equals VUs only when sleep = 0)</span>
  <span class="tok-comment">// - Closed-loop with think time: VUs ~= lambda * (W + sleep)</span>
  const inFlightConcurrency = actualQps * (avgMs / 1000);
  const closedLoopVUs = actualQps * ((avgMs + sleepMs) / 1000);

  const reasons = [];
  if (p95 &gt; thresholds.maxP95Ms) reasons.push(&#96;p95=&#36;{p95.toFixed(1)}ms &gt; nguong &#36;{thresholds.maxP95Ms}ms&#96;);
  if (p99 &gt; thresholds.maxP99Ms) reasons.push(&#96;p99=&#36;{p99.toFixed(1)}ms &gt; nguong &#36;{thresholds.maxP99Ms}ms&#96;);
  if (failRate &gt; thresholds.maxFailRate) {
    reasons.push(&#96;ti le loi=&#36;{(failRate * 100).toFixed(1)}% &gt; nguong &#36;{(thresholds.maxFailRate * 100).toFixed(1)}%&#96;);
  }
  if (run.competingJobsActive) {
    reasons.push('co tien trinh nang chay chong tren cung may -&gt; so do KHONG hop le');
  }

  return {
    name: run.name, total, actualQps, p50, p95, p99, avgMs, sleepMs,
    failRate, statusCounts: run.statusCounts, vus: run.vus,
    inFlightConcurrency, closedLoopVUs, passed: reasons.length === 0, reasons,
  };
}

const THRESHOLDS = { maxP95Ms: 200, maxP99Ms: 500, maxFailRate: 0.01 };

const k6Runs = [
  {
    name: 'Luot 1: Stack cuc bo khoe (25 VUs, sleep 200ms giong load-smoke.js)',
    vus: 25, durationSec: 10, sleepMs: 200, competingJobsActive: false,
    latenciesMs: makeSamples(1033, (i) =&gt; (i % 50 === 0 ? 92 : 34 + (i % 15))),
    statusCounts: { '200': 1033 },
  },
  {
    name: 'Luot 2: Bay "nhanh gia" (nginx/rate limiter tra 429 trong 2-4ms, sleep 0ms)',
    vus: 10, durationSec: 10, sleepMs: 0, competingJobsActive: false,
    latenciesMs: makeSamples(25650, (i) =&gt; (i &lt; 720 ? 35 : 2 + (i % 3))),
    statusCounts: { '200': 720, '429': 24930 },
  },
  {
    name: 'Luot 3: May do bi "hang xom on ao" (build Docker / benchmark khac chay chong)',
    vus: 10, durationSec: 10, sleepMs: 0, competingJobsActive: true,
    latenciesMs: makeSamples(980, (i) =&gt; (i % 20 === 0 ? 1150 + (i % 120) : 38 + (i % 12))),
    statusCounts: { '200': 968, '504': 12 },
  },
];

console.log('&#92;n=== PHAN B: CHAM NGUONG TAI KIEU k6 THRESHOLDS + DINH LUAT LITTLE ===');
console.log(
  &#96;Nguong dat ra: p95 &lt;= &#36;{THRESHOLDS.maxP95Ms}ms | p99 &lt;= &#36;{THRESHOLDS.maxP99Ms}ms | non-2xx &lt;= &#36;{THRESHOLDS.maxFailRate * 100}%&#96;
);

for (const run of k6Runs) {
  const ev = evaluateK6Run(run, THRESHOLDS);
  console.log(&#96;&#92;n[&#36;{ev.passed ? 'PASS' : 'FAIL'}] &#36;{ev.name}&#96;);
  console.log(
    &#96;  Tong req: &#36;{ev.total} (&#36;{ev.actualQps.toFixed(1)} req/s) | &#96; +
      &#96;Ma HTTP: &#36;{JSON.stringify(ev.statusCounts)} | Loi: &#36;{(ev.failRate * 100).toFixed(1)}%&#96;
  );
  console.log(
    &#96;  Do tre  : avg=&#36;{ev.avgMs.toFixed(1)}ms | p50=&#36;{ev.p50.toFixed(1)}ms | &#96; +
      &#96;p95=&#36;{ev.p95.toFixed(1)}ms | p99=&#36;{ev.p99.toFixed(1)}ms&#96;
  );
  console.log(
    &#96;  Little  : dang xu ly L=&#36;{ev.inFlightConcurrency.toFixed(2)} req | &#96; +
      &#96;vong kin lambda*(W+sleep)=&#36;{ev.closedLoopVUs.toFixed(2)} so voi &#36;{ev.vus} VUs (sleep=&#36;{ev.sleepMs}ms)&#96;
  );
  if (!ev.passed) {
    for (const r of ev.reasons) console.log(&#96;  - LY DO FAIL: &#36;{r}&#96;);
  }
}</code></pre>

<div class="out">=== PHAN A: KIEM TRA CHOT HOP CAT CUC BO (PHONG SU CO 10/10/2026) ===

[BLOCKED] Cau hinh 1 (Nguy hiem - copy .env production ve may dev)
  - CHAN: S3_ENDPOINT="https://account123.r2.cloudflarestorage.com" KHONG phai MinIO/local (nguy co ghi rac vao R2 production!)
  - CHAN: S3_BUCKET="cuongthai-media-prod" thieu tien to local-/dev- (de ghi nham bucket that)
  - CHAN: MAIL_DRIVER="smtp-live" co the ban email that ra ngoai trong luc dev/test

[PASS] Cau hinh 2 (An toan - Stack Docker Compose + MinIO cuc bo)
  -&gt; Cho phep khoi dong app: storage tro MinIO cuc bo, email bi giu trong hop cat.

=== PHAN B: CHAM NGUONG TAI KIEU k6 THRESHOLDS + DINH LUAT LITTLE ===
Nguong dat ra: p95 &lt;= 200ms | p99 &lt;= 500ms | non-2xx &lt;= 1%

[PASS] Luot 1: Stack cuc bo khoe (25 VUs, sleep 200ms giong load-smoke.js)
  Tong req: 1033 (103.3 req/s) | Ma HTTP: {"200":1033} | Loi: 0.0%
  Do tre  : avg=42.1ms | p50=41.0ms | p95=48.0ms | p99=92.0ms
  Little  : dang xu ly L=4.35 req | vong kin lambda*(W+sleep)=25.01 so voi 25 VUs (sleep=200ms)

[FAIL] Luot 2: Bay "nhanh gia" (nginx/rate limiter tra 429 trong 2-4ms, sleep 0ms)
  Tong req: 25650 (2565.0 req/s) | Ma HTTP: {"200":720,"429":24930} | Loi: 97.2%
  Do tre  : avg=3.9ms | p50=3.0ms | p95=4.0ms | p99=35.0ms
  Little  : dang xu ly L=10.00 req | vong kin lambda*(W+sleep)=10.00 so voi 10 VUs (sleep=0ms)
  - LY DO FAIL: ti le loi=97.2% &gt; nguong 1.0%

[FAIL] Luot 3: May do bi "hang xom on ao" (build Docker / benchmark khac chay chong)
  Tong req: 980 (98.0 req/s) | Ma HTTP: {"200":968,"504":12} | Loi: 1.2%
  Do tre  : avg=101.3ms | p50=44.0ms | p95=49.0ms | p99=1230.0ms
  Little  : dang xu ly L=9.93 req | vong kin lambda*(W+sleep)=9.93 so voi 10 VUs (sleep=0ms)
  - LY DO FAIL: p99=1230.0ms &gt; nguong 500ms
  - LY DO FAIL: ti le loi=1.2% &gt; nguong 1.0%
  - LY DO FAIL: co tien trinh nang chay chong tren cung may -&gt; so do KHONG hop le</div>

<div class="note-ct"><p><strong>Real measurement lesson from cuongthai.com (overlapping load):</strong> an error <code>Upstream stream ended without a terminal response event</code> was nearly logged as "the AI model is broken." Investigation revealed that another heavy benchmark was running concurrently on the same machine — re-running on an idle box succeeded cleanly. Before blaming your Express API, Spring Boot service, or database for a bad k6 tail latency (like Run 3 above where <code>p95</code> looked calm at <code>49.0ms</code> while <code>p99</code> spiked to <code>1230.0ms</code>), always check whether a Docker build, backup, or second load test is competing on the same CPU and disk.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Trap — celebrating a fast p95/QPS without reading status codes, or misreading Little's Law when <code>sleep &gt; 0</code>.</strong> Look closely at Run 2 above: throughput hit <code>2565.0 req/s</code>, <code>p95</code> was a blazing <code>4.0ms</code>, and even Little's Law matched cleanly (<code>10.00</code> vs <code>10 VUs</code>)! Yet <code>97.2%</code> of those responses were HTTP <code>429 Too Many Requests</code> rejected at the gate — only HTTP status codes and k6 <code>checks</code>/<code>http_req_failed</code> catch the "fake fast" 429 trap. Meanwhile, use closed-loop Little's Law (<code>VUs ≈ λ × (W + sleep)</code>) for its real job: spotting a bottlenecked load generator (when client loop overhead drops <code>λ × (W + sleep)</code> well below <code>VUs</code>) or avoiding false alarms when <code>sleep &gt; 0</code> (as in Run 1, where <code>L = λ × W = 4.35</code> in-flight server requests is completely healthy because each of the 25 VUs sleeps <code>200ms</code>). Never report QPS or p95 without reporting the HTTP status breakdown alongside it.</p></div>

<h3>What if…? And the attacker angle on your own toolbox</h3>

<div class="callout warn"><p><strong>What if…?</strong> (1) <em>"What if our 4-person SWP391 team skips Docker Compose and MinIO so everyone installs Postgres and Redis manually on Windows and macOS?"</em> Within two weeks, one teammate is on Postgres 14 while another is on 17, half the team shares one real cloud bucket and overwrites each other's uploads, and nobody can reproduce a timeout bug because nobody runs nginx locally. One shared <code>compose.yml</code> eliminates that entire class of friction in 10 minutes. (2) <em>"What if during my capstone defense or OJT review, a mentor asks how much RAM and egress cost changes if traffic grows 5×?"</em> Running your estimation script live turns a stressful guess into a calm, transparent engineering calculation.</p></div>

<div class="callout danger"><p><strong>Attacker angle &amp; safety hazards in your own workbench:</strong></p>
<ul>
  <li><strong>Running k6 against the wrong target:</strong> pointing a load-test script at production (or worse, a third-party website you do not own) is functionally indistinguishable from a Denial-of-Service attack — it can take down your own users or trigger legal/abuse blocks. Hardcode <code>http://127.0.0.1:8080</code> as the default target and require an explicit opt-in flag for approved staging hosts.</li>
  <li><strong>Exposed Docker ports &amp; leaked <code>.env</code> secrets:</strong> automated scanners sweep public IPs and public GitHub repositories continuously for open port <code>6379</code> (Redis), <code>5432</code> (PostgreSQL), <code>9000/9001</code> (MinIO), and leaked S3/R2 keys. An exposed unauthenticated Redis or leaked R2 key lets attackers plant crypto-miners, exfiltrate data, or flood your storage bill. Always bind local Compose ports to <code>127.0.0.1:</code>, commit only <code>.env.example</code> with dummy local values, keep <code>.env</code> in <code>.gitignore</code>, and enforce the startup sandbox guard from Demo 2.</li>
</ul></div>

<h3>A 5-step checklist before every case study</h3>
<p>From <a href="/courses/system-design/learn?lessonSlug=sysd-0-2-yeu-cau">Lesson 0.2</a> onward, repeat this five-step loop for every chapter and for your LabFlow project milestones:</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Lock assumptions &amp; run the estimation sheet</div><div class="lz-nsub">Write down DAU, peak multiplier, read/write ratio, and media size in code; capture peak QPS, 5-year DB GB, and egress cost before drawing a single box.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Sketch fast, then commit C4 Level 1–2 in Mermaid</div><div class="lz-nsub">Explore ideas in Excalidraw if needed, then save clean Context and Container diagrams as text in your Git Design Doc folder.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Boot the local Docker stack behind the sandbox guard</div><div class="lz-nsub">Start nginx + Express/Spring Boot + PostgreSQL + Redis + MinIO bound to <code>127.0.0.1</code>; verify the startup guard confirms local storage and mail sandbox.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Run a smoke test to catch missing routes</div><div class="lz-nsub">Hit core health and GET endpoints through nginx and confirm zero 404/502 surprises (the 02/07/2026 lesson) before measuring performance.</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Run lightweight k6 with strict thresholds</div><div class="lz-nsub">Verify nothing else heavy is running on your machine, check HTTP 2xx rate, inspect p95/p99, and sanity-check closed-loop concurrency with <code>VUs ≈ λ × (W + sleep)</code> (remembering that <code>L = λ × W</code> counts only in-flight server requests and equals <code>VUs</code> only when <code>sleep = 0</code>).</div></div></div>
</div>

<h3>How teams do this at work</h3>
<ul>
  <li><strong>Diagrams live in Git alongside the code:</strong> engineering teams put Mermaid (or Structurizr) blocks directly inside RFCs/Design Docs and pull requests. Reviewers comment on specific lines of a diagram just like code, instead of asking who owns an outdated Confluence PNG.</li>
  <li><strong>One-command local onboarding:</strong> at outsourcing firms and product companies alike, a well-maintained <code>compose.yml</code> lets an OJT intern boot the entire local ecosystem (proxy, database, cache, MinIO, Mailpit) in 15 minutes — regardless of whether the service runs Node.js or Spring Boot.</li>
  <li><strong>Strict environment isolation:</strong> local and CI environments never hold production S3/R2 keys or live SMTP credentials. Startup assertions fail fast if a non-production process sees a production endpoint.</li>
  <li><strong>Automated load gates in CI/staging:</strong> teams run short k6 smoke tests with strict <code>thresholds</code> in staging before release, always keeping the load generator on a separate machine from the server under test when collecting real capacity numbers.</li>
</ul>

<h3>What interviewers will ask</h3>
<ul>
  <li><strong>[Intern / Fresher] "Which diagramming tool do you use for architecture, and how does C4 Level 1 differ from Level 2?"</strong><br>
  <em>Model answer:</em> "I sketch early ideas quickly in Excalidraw and commit durable diagrams as Mermaid text inside the Git repo so they stay up to date in PRs. In C4, Level 1 (System Context) treats our whole platform as a single box showing users and external dependencies, whereas Level 2 (Container) zooms inside to show each separately runnable piece like nginx, the Express/Spring Boot API, PostgreSQL, Redis, and object storage."<br>
  <em>Follow-up "why?":</em> "Why not draw C4 Level 4 class diagrams for every feature?" → Because code changes daily; hand-drawn Level 4 diagrams go stale immediately while IDE tooling can generate class views on demand.<br>
  <em>Common mistake:</em> Saying "C4 Container means Docker containers" — in C4, a container is any separately deployable/runnable unit (even a database or mobile app without Docker).</li>

  <li><strong>[Intern / Fresher → 1 year] "Your production app stores files on Cloudflare R2 or AWS S3. How do you develop and run automated tests locally without polluting production buckets?"</strong><br>
  <em>Model answer:</em> "I run MinIO inside Docker Compose locally because it exposes an S3-compatible API. The app uses the same S3 SDK and only changes <code>S3_ENDPOINT</code> and path-style settings via environment variables, plus a startup sandbox check that refuses to boot in non-production if the endpoint points to a live R2/S3 host."<br>
  <em>Follow-up "why?":</em> "Why add a startup guard if developers already have a <code>.env.example</code>?" → Because under deadline pressure, someone eventually copies a production <code>.env</code> locally (causing real incidents like test files landing in production buckets); code-enforced guardrails beat human memory.<br>
  <em>Common mistake:</em> Mocking file uploads with local filesystem <code>fs.writeFile</code> in dev — that hides real presigned URL, CORS, and content-type bugs until production.</li>

  <li><strong>[1–2 years] "Your k6 test reports 400 req/s with a 3 ms median latency. How do you verify those numbers are trustworthy?"</strong><br>
  <em>Model answer:</em> "First, I inspect the HTTP status breakdown and k6 <code>checks</code>/<code>http_req_failed</code> rate — a rate limiter returning <code>429</code> or nginx returning <code>502</code> in 2 ms produces fake-fast latency and inflated QPS. Second, I check p95/p99 tail latency instead of just the median, verify no competing jobs ran on the same host, and sanity-check the run with closed-loop Little's Law (<code>VUs ≈ λ × (W + sleep)</code>) to verify the load generator itself was not bottlenecked or misconfigured."<br>
  <em>Follow-up "why?":</em> "Why can running k6 on the same laptop as Docker Compose distort results?" → Because the load generator competes for the same CPU cores and sockets as the app and database, creating artificial tail-latency spikes.<br>
  <em>Common mistake:</em> Reporting only average latency or QPS without error rates and tail percentiles.</li>

  <li><strong>[3+ years] "When should a team keep a runnable estimation script next to a Design Doc instead of static numbers in prose?"</strong><br>
  <em>Model answer:</em> "Whenever key inputs are uncertain or still shifting — such as DAU growth, peak-to-average ratios, media egress, or AI token loops. Prose numbers go stale the moment product changes an assumption; a small script commits the exact formulas, lets reviewers run sensitivity checks in seconds, and makes the upgrade triggers (when to split the DB or switch storage) explicit and auditable."<br>
  <em>Follow-up "why?":</em> "What is the biggest danger of trusting a back-of-the-envelope sheet blindly?" → Treating rule-of-thumb multipliers (like 20% cache working set or synthetic unit prices) as ground truth instead of validating them with real measurements on a prototype.<br>
  <em>Common mistake:</em> Treating estimation as a one-time interview ritual rather than a living engineering artifact linked to cost alerts and revisit triggers.</li>
</ul>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
  <li><strong>Run the reusable estimation sheet for your own project:</strong> execute <code>node chay/sysd-0-1-cai-dat/01-bang-uoc-luong.mjs</code>, then override the environment variables for a realistic capstone growth target: <code>DAU=15000 PEAK_FACTOR=12 WRITE_PERCENT=20 MEDIA_MB_PER_USER_DAY=6 node chay/sysd-0-1-cai-dat/01-bang-uoc-luong.mjs</code>. Record the peak QPS, 5-year DB GB, monthly egress TB, and which architectural stage it triggers.</li>
  <li><strong>Test the local sandbox guard and threshold evaluator:</strong> run <code>node chay/sysd-0-1-cai-dat/02-kiem-hop-cat-va-nguong-tai.mjs</code>. Then open the file, change <code>THRESHOLDS.maxP99Ms</code> to <code>80</code>, and re-run — notice how even Run 1 now fails cleanly at <code>p99=92.0ms</code>.</li>
  <li><strong>Add one real safety rule to Part A:</strong> inside <code>validateSandboxConfig</code> in <code>chay/sysd-0-1-cai-dat/02-kiem-hop-cat-va-nguong-tai.mjs</code>, add a check for non-production <code>DATABASE_URL</code> that extracts the host with <code>new URL(env.DATABASE_URL).hostname</code> and rejects anything outside <code>['localhost', '127.0.0.1', 'postgres']</code> (avoid <code>.includes('postgres')</code>, because a production string like <code>postgres://db.prod...</code> matches the scheme and silently bypasses the guard!). Re-run and verify <code>Cau hinh 1</code> prints an extra <code>DATABASE_URL</code> block line while <code>Cau hinh 2</code> still prints <code>[PASS]</code>.</li>
  <li><strong>Commit your first C4 Level 2 Mermaid file:</strong> copy the Mermaid block from Section 1 into a local file <code>docs/c4-container.mmd</code>, add one new container box for a <code>Background Worker</code> consuming jobs from Redis, and preview it in VS Code or GitHub.</li>
</ol>
<p><strong>Done when:</strong> you have (1) your custom estimation output showing peak QPS and egress cost comparison, (2) a modified <code>02-kiem-hop-cat-va-nguong-tai.mjs</code> that blocks remote <code>DATABASE_URL</code> in development, and (3) a clean C4 Level 2 Mermaid diagram updated with a worker container.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">C4 Model</span><span class="v">A four-level architecture diagramming system (Context, Container, Component, Code) that prevents mixing zoom levels on one canvas.</span></div>
  <div class="kv"><span class="k">Diagram-as-code</span><span class="v">Writing architecture diagrams as plain text (e.g., Mermaid) stored in Git so changes are diffed and reviewed in PRs.</span></div>
  <div class="kv"><span class="k">Estimation sheet</span><span class="v">A reusable template or script separating input assumptions from formulas to recalculate QPS, storage, bandwidth, and cost on demand.</span></div>
  <div class="kv"><span class="k">MinIO</span><span class="v">Open-source S3-compatible object storage commonly run in Docker Compose to mirror Cloudflare R2 or AWS S3 locally.</span></div>
  <div class="kv"><span class="k">Local sandbox guard</span><span class="v">Startup code that blocks a non-production app from booting if storage, database, or email settings point to live production hosts.</span></div>
  <div class="kv"><span class="k">Smoke test</span><span class="v">A fast post-startup/post-deploy check calling core routes to catch missing endpoints (404) or dead backends (502) immediately.</span></div>
  <div class="kv"><span class="k">Grafana k6</span><span class="v">A JavaScript-scriptable load-testing tool supporting ramped VU stages, response checks, and automated pass/fail thresholds.</span></div>
  <div class="kv"><span class="k">Threshold (k6)</span><span class="v">A pass/fail SLO criterion (such as p95 &lt; 200 ms and error rate &lt; 1%) that exits non-zero when load test results degrade.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>Match the diagram tool to the job: <strong>Excalidraw</strong> for fast sketching, <strong>Mermaid</strong> for living Design Docs in Git, and <strong>draw.io</strong> for formal icon-rich slides — organized by <strong>C4 Level 1 (Context)</strong> and <strong>Level 2 (Container)</strong>.</li>
  <li>Keep your estimation sheet in code (<code>01-bang-uoc-luong.mjs</code>) so changing DAU, peak multipliers, or media size updates QPS, 5-year storage, egress cost, and architecture triggers in one second.</li>
  <li>Mirror production locally with a 6-service Docker Compose stack (<code>nginx</code> → <code>Express</code> or <code>Spring Boot</code> → <code>PostgreSQL</code> + <code>Redis</code> + <code>MinIO</code>) bound strictly to <code>127.0.0.1</code>.</li>
  <li>Never trust human discipline alone to protect production: enforce a startup sandbox guard (blocking live R2/SMTP in dev, preventing 10/10/2026-style incidents) and run a smoke test after every boot (preventing 02/07/2026-style 404 surprises).</li>
  <li>Use <strong>k6</strong> with ramped <code>stages</code>, <code>checks</code>, and <code>thresholds</code> for lightweight load verification, and always inspect HTTP status codes, p99 tail latency, competing host jobs, and Little's Law before trusting any benchmark.</li>
  <li>Next up in <a href="/courses/system-design/learn?lessonSlug=sysd-0-2-yeu-cau">Lesson 0.2</a>: turning vague product ideas into crisp functional requirements, non-functional constraints, and measurable SLOs.</li>
</ul>

<a class="link-card" href="https://c4model.com/" target="_blank" rel="noopener">
  <span class="lc-ico">🗺️</span>
  <span class="lc-body"><span class="lc-title">The C4 Model for Visualising Software Architecture</span><span class="lc-sub">Official guide by Simon Brown explaining Context, Container, Component, and Code diagrams with clear notation rules.</span></span>
</a>
<a class="link-card" href="https://grafana.com/docs/k6/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Grafana k6 Official Documentation</span><span class="lc-sub">Authoritative reference for k6 stages, checks, thresholds, and running lightweight load tests from your terminal or CI.</span></span>
</a>
<a class="link-card" href="https://developers.cloudflare.com/r2/" target="_blank" rel="noopener">
  <span class="lc-ico">☁️</span>
  <span class="lc-body"><span class="lc-title">Cloudflare R2 Documentation</span><span class="lc-sub">Official S3 API compatibility and zero-egress storage documentation — compare with your local MinIO setup.</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/" target="_blank" rel="noopener">
  <span class="lc-ico">🐘</span>
  <span class="lc-body"><span class="lc-title">PostgreSQL Official Documentation</span><span class="lc-sub">Reference for configuring, indexing, and tuning the primary relational database inside your local Compose stack.</span></span>
</a>
<a class="link-card" href="https://redis.io/docs/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">🧠</span>
  <span class="lc-body"><span class="lc-title">Redis Official Documentation</span><span class="lc-sub">Official reference for memory limits, eviction policies (like <code>allkeys-lru</code>), and caching primitives used in this stack.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Mục 0 · Bài 0.1 · Bộ đồ nghề &amp; Stack cục bộ</span>
<h2>Dựng bàn làm việc System Design: sơ đồ C4, bảng ước lượng dùng lại, stack Docker cục bộ và k6</h2>
<p class="lead">Trước khi thiết kế các hệ thống thật từ Chương 1 tới Chương 13, bạn cần một bộ đồ nghề lặp lại được ngay trên máy mình — chứ không phải vài bức ảnh chụp bảng trắng rời rạc và những phép nhân đoán mò. Học xong bài này, bạn biết chọn đúng công cụ vẽ sơ đồ theo từng hoàn cảnh (Excalidraw, draw.io, Mermaid và mô hình C4), chạy một bảng tính ước lượng dùng lại bằng Node.js để tính lại tải và chi phí trong một giây, dựng cụm sandbox Docker Compose giống production (nginx, Express hoặc Spring Boot, PostgreSQL, Redis và MinIO giả R2), và phát hiện số đo test tải bị đánh lừa bằng ngưỡng chặn kiểu k6.</p>

<p>Hãy tưởng tượng một kiến trúc sư công trình trước khi đổ bê tông. Không ai vác mỗi tờ giấy nháp ra công trường cả. Họ mang theo <strong>bốn món đồ nghề</strong>: bộ bản vẽ nhiều mức thu phóng (từ bản đồ khu phố xuống mặt bằng tầng và từng căn phòng), bảng dự toán vật tư tự nhảy số khi tăng số tầng, mô hình sa bàn thu nhỏ để thử đường điện nước trước khi xây thật, và máy bơm thử áp lực đường ống xem có vỡ khi giờ cao điểm hay không. Kỹ sư thiết kế hệ thống mang đúng bốn món tương đương bằng phần mềm: <strong>sơ đồ C4</strong>, <strong>script ước lượng dùng lại</strong>, <strong>stack Docker Compose cục bộ có MinIO</strong> và <strong>kịch bản thử tải k6</strong>.</p>

<div class="callout ok"><p><strong>Lợi ích của việc dựng bộ đồ nghề một lần ngay ở Mục 0:</strong> từ <a href="/courses/system-design/learn?lessonSlug=sysd-1-1-uoc-luong">Chương 1</a> cho tới <a href="/courses/system-design/learn?lessonSlug=sysd-13-3-dung-thu">dự án cuối khoá LabFlow ở Chương 13</a>, bạn dùng đi dùng lại đúng bốn thứ này. Mỗi khi sang một bài case study mới, bạn không vẽ lại từ trang trắng mà chỉ đổi vài dòng giả định, cập nhật khối Mermaid trong Git, bật cụm hộp cát cục bộ và đo ra con số thật.</p></div>

<h3>1. Sơ đồ kiến trúc: Excalidraw, draw.io, Mermaid và mô hình C4</h3>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/doc-code-cu-va-refactor/learn?lessonSlug=lgc-2-5-so-do">Đọc code cũ &amp; Refactor — 2.5 Vẽ lại điều đã hiểu: C4 context/container và sơ đồ tuần tự</a>: bạn đã biết cách phác sơ đồ C4 tầng 1–2 khi lần theo một dự án cũ. Ở đây ta đứng ở <em>ghế người thiết kế hệ thống</em> — chọn công cụ theo đánh đổi, giữ sơ đồ sống cùng Pull Request trên Git và tránh bẫy ảnh PNG chết. Phần mô hình hoá kiến trúc chuyên sâu (Structurizr DSL, arc42, ADR bài bản) sẽ học kỹ ở khoá <a href="/courses/software-architecture">Software Architecture</a>.</p></div>

<p>Lỗi hay gặp của người mới là cãi nhau xem phần mềm vẽ nào đẹp hơn. Mỗi công cụ sinh ra cho một tình huống khác nhau, có cái được và cái mất rất rõ:</p>

<table>
  <thead>
    <tr><th>Công cụ</th><th>Hợp nhất khi nào</th><th>Được gì</th><th>Mất gì / khi nào đổi công cụ</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Excalidraw</strong></td><td>Thảo luận nhanh với nhóm SWP391, buổi phỏng vấn 45 phút, bản phác đầu tiên.</td><td>Vẽ cực nhanh; nét tay hơi nguệch ngoạc gửi thông điệp "đây mới là nháp, mời góp ý sửa thoải mái".</td><td>Khó xem diff trong Git; rối khi sơ đồ vượt quá khoảng hai chục hộp. Đổi sang Mermaid khi thiết kế đã chốt khung.</td></tr>
    <tr><td><strong>draw.io (diagrams.net)</strong></td><td>Slide bảo vệ đồ án, tài liệu gửi khách hàng không chuyên kỹ thuật, sơ đồ mạng nhiều biểu tượng cloud.</td><td>Kho icon AWS/GCP/mạng rất đủ; lưu được mã XML sửa lại được ngay trong tệp <code>.drawio.svg</code> hoặc <code>.drawio.png</code>.</td><td>Diff XML trong Pull Request rất khó đọc; dễ bị lỗi thời nếu người sửa code quên mở app vẽ cập nhật lại.</td></tr>
    <tr><td><strong>Mermaid</strong></td><td>Design Doc (tài liệu thiết kế), README, ADR (ghi chép quyết định kiến trúc) nằm ngay cạnh mã nguồn backend.</td><td><strong>Diagram-as-code (sơ đồ dạng mã)</strong> bằng chữ thuần: thấy diff từng dòng trên Pull Request, GitHub/GitLab/VS Code tự hiển thị hình.</td><td>Ít quyền kéo thả từng pixel; sơ đồ quá lớn dễ bị mũi tên cắt chéo. Không hợp để vẽ tốc độ cao lúc phỏng vấn trực tiếp.</td></tr>
  </tbody>
</table>

<p>Mỗi lần bắt đầu vẽ một hệ thống mới, cứ đi theo đúng luồng 3 bước này:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Phác nhanh (Excalidraw)</span><span class="lz-d">Trong cuộc họp nhóm hoặc phỏng vấn, kéo nhanh mấy khối trong 5 phút để cả nhóm thống nhất ranh giới trước.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Lưu vào Git (Mermaid)</span><span class="lz-d">Khi chốt hướng và viết Design Doc, chuyển sơ đồ lõi sang chữ Mermaid trong repo để mỗi PR sửa kiến trúc đều cập nhật kèm.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Slide trang trọng (draw.io)</span><span class="lz-d">Chỉ dùng khi cần bài trình bày có icon đẹp cho hội đồng bảo vệ đồ án hoặc khách hàng doanh nghiệp.</span></div>
</div>

<p>Dù cầm đúng công cụ, phần lớn sơ đồ sinh viên vẫn rối mù vì trộn <em>người dùng</em>, <em>nginx</em>, <em>PostgreSQL</em>, <em>AuthController</em> và hàm <em>bcrypt()</em> vào chung một khung hình. <strong>Mô hình C4 (C4 model)</strong> của Simon Brown giải quyết triệt để chuyện này bằng cách tách kiến trúc thành 4 mức thu phóng — giống hệt Google Maps khi bạn phóng to từ bản đồ cả thành phố xuống từng tuyến phố, từng toà nhà rồi mới tới từng căn phòng:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Tầng 1 · Context (Ngữ cảnh)</span><span class="lz-v">Gom toàn bộ hệ của bạn thành MỘT hộp duy nhất (ví dụ <strong>LabFlow</strong>), xung quanh là người dùng (sinh viên, giảng viên, quản trị) và hệ bên ngoài (Cloudflare R2, cổng gửi mail, cổng thanh toán). Người không biết code nhìn cũng hiểu ngay.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 2 · Container (Khối triển khai)</span><span class="lz-v">Phóng to vào bên trong hộp đó để thấy từng <em>đơn vị chạy/deploy tách biệt</em>: Web Next.js, API Express/Spring Boot, nginx Reverse Proxy (proxy ngược), PostgreSQL, Redis, Worker nền. <strong>Lưu ý:</strong> chữ "Container" trong C4 là mọi khối chạy độc lập (kể cả tiến trình thường hay CSDL), không chỉ riêng Docker container.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 3 · Component (Thành phần)</span><span class="lz-v">Phóng to vào <em>một</em> Container (ví dụ Express API) để thấy các module lớn bên trong: Auth Module, Booking Service, Quota Guard, Storage Gateway. Hữu ích khi review cấu trúc code backend.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 4 · Code (Mã nguồn)</span><span class="lz-v">Sơ đồ class, interface hoặc cột bảng CSDL. Hiếm khi vẽ bằng tay vì code đổi mỗi ngày — để IDE hoặc công cụ sinh tự động từ schema khi thật sự cần.</span></div>
</div>

<p>Khi làm thiết kế hệ thống hằng ngày, phần lớn quyết định quan trọng nằm ở <strong>Tầng 1 (Context)</strong> và <strong>Tầng 2 (Container)</strong>. Dưới đây là sơ đồ C4 Tầng 2 viết bằng <strong>Mermaid</strong> cho đúng bộ đồ nghề cục bộ của chúng ta (mô phỏng kiến trúc <code>cuongthai.com</code> và LabFlow) — bạn dán thẳng vào tệp Markdown trên GitHub là tự thành hình (đoạn mã sơ đồ minh hoạ này không chạy bằng Node; xem trực tiếp trên GitHub, tiện ích Mermaid Preview của VS Code hoặc Mermaid Live Editor):</p>

<pre><code class="language-text"><span class="tok-comment">%% docs/architecture/labflow-container.mmd (Mermaid phong cach C4 Tang 2 - Container)</span>
flowchart LR
  Student["Sinh vien / Trinh duyet&lt;br/&gt;(HTTPS / Giao dien Web)"]
  K6["May phat tai k6&lt;br/&gt;(Kich ban thu tai cuc bo)"]

  subgraph LocalStack["Hop cat cuc bo LabFlow / cuongthai.com (Docker Compose)"]
    Nginx["nginx Reverse Proxy&lt;br/&gt;(Cong 8080 - dinh tuyen, header, timeout)"]
    Api["Backend API Container&lt;br/&gt;(Express TS :3000 hoac Spring Boot :8080)"]
    PG[("PostgreSQL 16&lt;br/&gt;(CSDL quan he chinh)")]
    Redis[("Redis 7/8&lt;br/&gt;(Cache, phien, rate limit)")]
    Minio[("MinIO S3 API&lt;br/&gt;(Ban gia Cloudflare R2 cuc bo)")]
  end

  Student --&gt;|"HTTP :8080"| Nginx
  K6 --&gt;|"HTTP :8080"| Nginx
  Nginx --&gt;|"proxy_pass /api"| Api
  Api --&gt;|"SQL / Prisma hoac JPA"| PG
  Api --&gt;|"RESP / ioredis"| Redis
  Api --&gt;|"S3 API (SigV4)"| Minio
  Student -.-&gt;|"PUT/GET presigned URL :9000"| Minio</code></pre>

<p>Chú thích nhanh các nhãn giao thức trong sơ đồ trên: backend nói chuyện với Redis qua <strong>RESP (giao thức của Redis)</strong>, ký lệnh quản trị kho tệp gửi tới MinIO bằng <strong>SigV4 (chuẩn ký xác thực API S3)</strong>, còn trình duyệt của sinh viên tải lên/tải xuống tệp trực tiếp với MinIO qua <strong>presigned URL (đường dẫn tải tệp ký sẵn có thời hạn)</strong> do API cấp (ta sẽ học kỹ cơ chế này ở Chương 3) để tệp lớn không đi vòng làm nghẽn API.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — xuất sơ đồ thành ảnh PNG chết và ngồi vẽ tay C4 Tầng 4.</strong> Nếu bạn dán mỗi tấm ảnh chụp màn hình vào Notion hay Word rồi xoá tệp gốc, ba tháng sau khi thêm Redis hay tách worker sẽ chẳng ai sửa được tấm ảnh đó — sơ đồ âm thầm nói dối mọi thành viên mới. Tệ hơn nữa, ngồi vẽ tay từng class TypeScript (C4 Tầng 4) tốn cả buổi rồi lỗi thời ngay sau đợt refactor tuần sau. Luôn commit tệp nguồn (<code>.mmd</code>, <code>.excalidraw</code> hoặc <code>.drawio.svg</code>) vào kho Git, và giữ sơ đồ vẽ tay tập trung ở Tầng 1 và Tầng 2.</p></div>

<h3>2. Bảng tính ước lượng dùng lại bằng mã — đừng gõ lại công thức bằng tay</h3>

<p>Ở <a href="/courses/system-design/learn?lessonSlug=sysd-0-8-bat-dau-tai-day">Bắt đầu tại đây (1/2)</a>, bạn đã thấy vì sao phải có con số <em>trước</em> khi vẽ hộp. Nhưng nếu bạn chỉ tính nháp trên giấy, chỉ cần quản lý dự án hay giảng viên hội đồng đồ án hỏi <em>"Nếu giờ cao điểm gấp 10 lần thay vì 5 lần, hoặc mỗi sinh viên xem 8 MB ảnh bài lab một ngày thì sao?"</em> là bạn phải bấm máy tính lại từ đầu — rất dễ nhầm đơn vị MB với Mb, GB với TB ngay lúc căng thẳng.</p>

<p>Thói quen chuyên nghiệp là giữ một <strong>bảng tính ước lượng dùng lại bằng mã</strong> (hoặc bảng tính mẫu khoá công thức) ngay trong thư mục Design Doc: phần giả định đầu vào tách gọn ở trên, công thức cố định ở dưới, chạy một lệnh là in trọn cả <strong>giả định</strong> lẫn <strong>ngưỡng gợi ý kiến trúc</strong>.</p>

<table>
  <thead>
    <tr><th>Đầu vào bạn đổi theo từng dự án</th><th>Đầu ra bảng tính phải tự tính</th><th>Quyết định kiến trúc rút ra</th></tr>
  </thead>
  <tbody>
    <tr><td><code>DAU</code> (người dùng hoạt động/ngày), số request/người/ngày, hệ số đỉnh (<code>peakFactor</code>), tỉ lệ ghi %</td><td>QPS trung bình (số request/giây) và <strong>QPS đỉnh</strong> (tách riêng đọc / ghi)</td><td>Một máy chủ ứng dụng + một pool PostgreSQL có gánh nổi giờ cao điểm không, hay phải mở rộng ngang / thêm bản sao đọc.</td></tr>
    <tr><td>Kích thước trung bình một phản hồi API (KB) + MB ảnh/video mỗi người xem/ngày</td><td>Băng thông đỉnh (Mbps) và <strong>egress (băng thông ra)</strong> mỗi tháng (GB / TB)</td><td>Lưu trữ tính phí egress có làm vỡ ngân sách không so với lưu trữ miễn phí egress (như Cloudflare R2) + CDN.</td></tr>
    <tr><td>Số lượt ghi/ngày + kích thước trung bình 1 dòng (byte) + hệ số <code>×2</code> cho chỉ mục &amp; WAL (Write-Ahead Log — nhật ký ghi trước của CSDL)</td><td>Dung lượng CSDL sau 5 năm (GB)</td><td>Một ổ đĩa VPS có đủ chứa hay phải tính tới phân vùng (partition), lưu trữ lạnh hoặc chia mảnh (sharding).</td></tr>
    <tr><td>Lưu lượng đọc API mỗi ngày (quy tắc kinh nghiệm 20% dữ liệu nóng × 1,5 bộ nhớ phụ Redis)</td><td>Mức RAM Redis chặn trên (MB)</td><td>Chọn trần bộ nhớ cho container Redis (hoặc gói Redis managed).</td></tr>
  </tbody>
</table>

<p><strong>Chạy thử từng bước — Demo 1 (bảng ước lượng dùng lại bằng Node 22+ thuần):</strong> Lưu đoạn mã sau thành <code>chay/sysd-0-1-cai-dat/01-bang-uoc-luong.mjs</code> rồi chạy thẳng, không cần cài gói ngoài (output bên dưới đo thật trên máy soạn: macOS arm64, Node v26.8.1 — dòng phiên bản Node trên máy bạn sẽ theo máy bạn, còn phép tính giống hệt; lưu ý các đơn giá như <code>$0.09/GB</code> egress và <code>$0.015/GB</code> lưu trữ là <em>giả định minh hoạ</em> để so sánh mô hình chi phí, khi làm dự toán thật bạn thay bằng bảng giá hiện hành):</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sysd-0-1-cai-dat/01-bang-uoc-luong.mjs</span>
<span class="tok-comment">// Bang tinh uoc luong tai su dung duoc (Reusable Estimation Sheet) cho System Design.</span>
<span class="tok-comment">// Chay mac dinh: node chay/sysd-0-1-cai-dat/01-bang-uoc-luong.mjs</span>
<span class="tok-comment">// Doi gia dinh:  DAU=50000 PEAK_FACTOR=10 MEDIA_MB_PER_USER_DAY=8 node chay/sysd-0-1-cai-dat/01-bang-uoc-luong.mjs</span>

const SECONDS_PER_DAY = 86_400;
const DAYS_PER_MONTH = 30;
const DAYS_IN_5_YEARS = 365 * 5;

<span class="tok-comment">// Don gia minh hoa (gia dinh de so sanh mo hinh chi phi - thay bang gia thuc te khi lap du toan)</span>
const ASSUMED_PAID_EGRESS_PER_GB_USD = 0.09;
const ASSUMED_STORAGE_PER_GB_MONTH_USD = 0.015;
const ASSUMED_VPS_RAM_GB = 6; <span class="tok-comment">// giong VPS 6 GB RAM cua cuongthai.com</span>

function estimateSystem(cfg) {
  <span class="tok-comment">// 1. Luu luong (QPS)</span>
  const totalReqPerDay = cfg.dau * cfg.reqPerUserDay;
  const avgQps = totalReqPerDay / SECONDS_PER_DAY;
  const peakQps = avgQps * cfg.peakFactor;
  const writeRatio = cfg.writePercent / 100;
  const peakWriteQps = peakQps * writeRatio;
  const peakReadQps = peakQps * (1 - writeRatio);

  <span class="tok-comment">// 2. Bang thong &amp; Egress hang thang (1 GB = 1024 MB)</span>
  const apiEgressGbDay = (totalReqPerDay * cfg.avgResponseKb) / (1024 * 1024);
  const mediaEgressGbDay = (cfg.dau * cfg.mediaMbPerUserDay) / 1024;
  const totalEgressGbMonth = (apiEgressGbDay + mediaEgressGbDay) * DAYS_PER_MONTH;
  const peakBandwidthMbps =
    ((peakQps * cfg.avgResponseKb * 8) / 1024) +
    ((mediaEgressGbDay * 1024 * 8 * cfg.peakFactor) / SECONDS_PER_DAY);

  <span class="tok-comment">// 3. Dung luong CSDL 5 nam (nhan he so 2.0 cho chi muc B-tree + WAL/overhead)</span>
  const writesPerDay = totalReqPerDay * writeRatio;
  const rawDbGbPerDay = (writesPerDay * cfg.avgRowBytes) / (1024 ** 3);
  const db5YearsGb = rawDbGbPerDay * DAYS_IN_5_YEARS * 2.0;

  <span class="tok-comment">// 4. Dung luong Object Storage 1 nam (phan tai len moi moi ngay)</span>
  const objectStorage1YearGb = ((cfg.dau * cfg.uploadMbPerUserDay) / 1024) * 365;

  <span class="tok-comment">// 5. Bo nho Cache chan tren (quy tac 20% read traffic/ngay, x1.5 overhead Redis)</span>
  const apiReadGbDay = (totalReqPerDay * (1 - writeRatio) * cfg.avgResponseKb) / (1024 * 1024);
  const hotReadDatasetGb = (apiReadGbDay * 0.2) * 1.5;
  const recommendedRedisMb = Math.max(64, Math.ceil(hotReadDatasetGb * 1024));

  <span class="tok-comment">// 6. So sanh chi phi luu tru + egress hang thang (gia dinh minh hoa)</span>
  const storageMonthlyUsd = objectStorage1YearGb * ASSUMED_STORAGE_PER_GB_MONTH_USD;
  const paidEgressMonthlyUsd = totalEgressGbMonth * ASSUMED_PAID_EGRESS_PER_GB_USD;
  const zeroEgressTotalUsd = storageMonthlyUsd;
  const paidEgressTotalUsd = storageMonthlyUsd + paidEgressMonthlyUsd;

  <span class="tok-comment">// 7. Nguong goi y kien truc (Decision Trigger)</span>
  let stageAdvice;
  if (peakQps &lt; 100 &amp;&amp; db5YearsGb &lt; 50 &amp;&amp; recommendedRedisMb &lt; 1024) {
    stageAdvice = &#96;Giai doan 1: 1 VPS (&#36;{ASSUMED_VPS_RAM_GB} GB RAM) + Docker Compose du tai; uu tien backup &amp; R2/CDN&#96;;
  } else if (peakQps &lt; 1_000 &amp;&amp; db5YearsGb &lt; 500) {
    stageAdvice = 'Giai doan 2-3: Tach CSDL rieng + Redis doc lap + CDN/R2 + 2 app server sau Load Balancer';
  } else {
    stageAdvice = 'Giai doan 4+: Nhieu app server stateless + Read Replica + hang doi bat dong bo + kiem tra sharding';
  }

  return {
    cfg, avgQps, peakQps, peakReadQps, peakWriteQps, peakBandwidthMbps,
    totalEgressGbMonth, db5YearsGb, objectStorage1YearGb,
    recommendedRedisMb, zeroEgressTotalUsd, paidEgressTotalUsd, stageAdvice,
  };
}

function printReport(r) {
  const { cfg } = r;
  console.log(&#96;&#92;n=== &#36;{cfg.name} ===&#96;);
  console.log(
    &#96;Gia dinh: DAU=&#36;{cfg.dau.toLocaleString('en-US')} | req/user/ngay=&#36;{cfg.reqPerUserDay} | &#96; +
      &#96;he so dinh=x&#36;{cfg.peakFactor} | ghi=&#36;{cfg.writePercent}% | media doc=&#36;{cfg.mediaMbPerUserDay} MB/user/ngay&#96;
  );
  console.log(&#96;  1. QPS trung binh      : &#36;{r.avgQps.toFixed(2)} req/s&#96;);
  console.log(
    &#96;  2. QPS dinh (x&#36;{cfg.peakFactor})      : &#36;{r.peakQps.toFixed(2)} req/s &#96; +
      &#96;(doc &#36;{r.peakReadQps.toFixed(2)} / ghi &#36;{r.peakWriteQps.toFixed(2)})&#96;
  );
  console.log(&#96;  3. Bang thong dinh     : &#36;{r.peakBandwidthMbps.toFixed(2)} Mbps&#96;);
  console.log(&#96;  4. Egress hang thang   : &#36;{r.totalEgressGbMonth.toFixed(1)} GB/thang (&#36;{(r.totalEgressGbMonth / 1024).toFixed(2)} TB)&#96;);
  console.log(&#96;  5. CSDL 5 nam (x2 idx) : &#36;{r.db5YearsGb.toFixed(2)} GB&#96;);
  console.log(&#96;  6. Object storage 1 nam: &#36;{r.objectStorage1YearGb.toFixed(1)} GB&#96;);
  console.log(&#96;  7. Redis chan tren (20%): &#36;{r.recommendedRedisMb} MB RAM&#96;);
  console.log(
    &#96;  8. Chi phi luu tru+egress (gia dinh minh hoa): &#96; +
      &#96;Zero-egress ~&#36;&#36;{r.zeroEgressTotalUsd.toFixed(2)}/thang vs &#96; +
      &#96;Tinh egress (&#36;0.09/GB) ~&#36;&#36;{r.paidEgressTotalUsd.toFixed(2)}/thang&#96;
  );
  console.log(&#96;  -&gt; Goi y kien truc     : &#36;{r.stageAdvice}&#96;);
}

const hasCustomEnv = Boolean(process.env.DAU);
const scenarios = hasCustomEnv
  ? [{
      name: 'Kich ban tuy chinh (tu bien moi truong)',
      dau: Number(process.env.DAU),
      reqPerUserDay: Number(process.env.REQ_PER_USER_DAY ?? 40),
      peakFactor: Number(process.env.PEAK_FACTOR ?? 5),
      writePercent: Number(process.env.WRITE_PERCENT ?? 10),
      avgResponseKb: Number(process.env.AVG_RESPONSE_KB ?? 12),
      avgRowBytes: Number(process.env.AVG_ROW_BYTES ?? 512),
      mediaMbPerUserDay: Number(process.env.MEDIA_MB_PER_USER_DAY ?? 5),
      uploadMbPerUserDay: Number(process.env.UPLOAD_MB_PER_USER_DAY ?? 0.5),
    }]
  : [
      {
        name: 'Kich ban 1: LabFlow (1 truong FPTU - 5,000 DAU)',
        dau: 5_000, reqPerUserDay: 30, peakFactor: 8, writePercent: 10,
        avgResponseKb: 10, avgRowBytes: 512, mediaMbPerUserDay: 2, uploadMbPerUserDay: 0.2,
      },
      {
        name: 'Kich ban 2: cuongthai.com tang truong (20,000 DAU, hoc video/anh)',
        dau: 20_000, reqPerUserDay: 45, peakFactor: 5, writePercent: 5,
        avgResponseKb: 16, avgRowBytes: 1024, mediaMbPerUserDay: 15, uploadMbPerUserDay: 0.1,
      },
      {
        name: 'Kich ban 3: LabFlow mo rong 50 truong (250,000 DAU)',
        dau: 250_000, reqPerUserDay: 35, peakFactor: 10, writePercent: 12,
        avgResponseKb: 12, avgRowBytes: 512, mediaMbPerUserDay: 4, uploadMbPerUserDay: 0.3,
      },
    ];

console.log('BANG UOC LUONG TAI SU DUNG (System Design Toolbox - Node ' + process.version + ')');
console.log('Luu y: Don gia egress ($0.09/GB) va luu tru ($0.015/GB) la GIA DINH MINH HOA.');
for (const sc of scenarios) printReport(estimateSystem(sc));</code></pre>

<p>Chạy mặc định để so sánh ba quy mô thực tế:</p>
<div class="out">BANG UOC LUONG TAI SU DUNG (System Design Toolbox - Node v26.8.1)
Luu y: Don gia egress ($0.09/GB) va luu tru ($0.015/GB) la GIA DINH MINH HOA.

=== Kich ban 1: LabFlow (1 truong FPTU - 5,000 DAU) ===
Gia dinh: DAU=5,000 | req/user/ngay=30 | he so dinh=x8 | ghi=10% | media doc=2 MB/user/ngay
  1. QPS trung binh      : 1.74 req/s
  2. QPS dinh (x8)      : 13.89 req/s (doc 12.50 / ghi 1.39)
  3. Bang thong dinh     : 8.49 Mbps
  4. Egress hang thang   : 335.9 GB/thang (0.33 TB)
  5. CSDL 5 nam (x2 idx) : 26.11 GB
  6. Object storage 1 nam: 356.4 GB
  7. Redis chan tren (20%): 396 MB RAM
  8. Chi phi luu tru+egress (gia dinh minh hoa): Zero-egress ~$5.35/thang vs Tinh egress ($0.09/GB) ~$35.58/thang
  -&gt; Goi y kien truc     : Giai doan 1: 1 VPS (6 GB RAM) + Docker Compose du tai; uu tien backup &amp; R2/CDN

=== Kich ban 2: cuongthai.com tang truong (20,000 DAU, hoc video/anh) ===
Gia dinh: DAU=20,000 | req/user/ngay=45 | he so dinh=x5 | ghi=5% | media doc=15 MB/user/ngay
  1. QPS trung binh      : 10.42 req/s
  2. QPS dinh (x5)      : 52.08 req/s (doc 49.48 / ghi 2.60)
  3. Bang thong dinh     : 145.40 Mbps
  4. Egress hang thang   : 9201.0 GB/thang (8.99 TB)
  5. CSDL 5 nam (x2 idx) : 156.64 GB
  6. Object storage 1 nam: 712.9 GB
  7. Redis chan tren (20%): 4008 MB RAM
  8. Chi phi luu tru+egress (gia dinh minh hoa): Zero-egress ~$10.69/thang vs Tinh egress ($0.09/GB) ~$838.79/thang
  -&gt; Goi y kien truc     : Giai doan 2-3: Tach CSDL rieng + Redis doc lap + CDN/R2 + 2 app server sau Load Balancer

=== Kich ban 3: LabFlow mo rong 50 truong (250,000 DAU) ===
Gia dinh: DAU=250,000 | req/user/ngay=35 | he so dinh=x10 | ghi=12% | media doc=4 MB/user/ngay
  1. QPS trung binh      : 101.27 req/s
  2. QPS dinh (x10)      : 1012.73 req/s (doc 891.20 / ghi 121.53)
  3. Bang thong dinh     : 1020.87 Mbps
  4. Egress hang thang   : 32300.9 GB/thang (31.54 TB)
  5. CSDL 5 nam (x2 idx) : 1827.48 GB
  6. Object storage 1 nam: 26733.4 GB
  7. Redis chan tren (20%): 27071 MB RAM
  8. Chi phi luu tru+egress (gia dinh minh hoa): Zero-egress ~$401.00/thang vs Tinh egress ($0.09/GB) ~$3308.09/thang
  -&gt; Goi y kien truc     : Giai doan 4+: Nhieu app server stateless + Read Replica + hang doi bat dong bo + kiem tra sharding</div>

<p>Giờ hãy thấy vì sao giữ bảng ước lượng bằng mã ăn đứt giấy nháp. Giữa buổi review, quản lý hỏi: <em>"Nếu lên 50.000 DAU, giờ 07:00 cao điểm gấp 10 lần và mỗi người đọc 8 MB media/ngày thì sao?"</em> Bạn chỉ gõ một dòng lệnh (<code>DAU=50000 PEAK_FACTOR=10 MEDIA_MB_PER_USER_DAY=8 node chay/sysd-0-1-cai-dat/01-bang-uoc-luong.mjs</code>) và có ngay kết quả minh bạch trong tích tắc:</p>

<div class="out">BANG UOC LUONG TAI SU DUNG (System Design Toolbox - Node v26.8.1)
Luu y: Don gia egress ($0.09/GB) va luu tru ($0.015/GB) la GIA DINH MINH HOA.

=== Kich ban tuy chinh (tu bien moi truong) ===
Gia dinh: DAU=50,000 | req/user/ngay=40 | he so dinh=x10 | ghi=10% | media doc=8 MB/user/ngay
  1. QPS trung binh      : 23.15 req/s
  2. QPS dinh (x10)      : 231.48 req/s (doc 208.33 / ghi 23.15)
  3. Bang thong dinh     : 392.07 Mbps
  4. Egress hang thang   : 12405.4 GB/thang (12.11 TB)
  5. CSDL 5 nam (x2 idx) : 348.09 GB
  6. Object storage 1 nam: 8911.1 GB
  7. Redis chan tren (20%): 6329 MB RAM
  8. Chi phi luu tru+egress (gia dinh minh hoa): Zero-egress ~$133.67/thang vs Tinh egress ($0.09/GB) ~$1250.15/thang
  -&gt; Goi y kien truc     : Giai doan 2-3: Tach CSDL rieng + Redis doc lap + CDN/R2 + 2 app server sau Load Balancer</div>

<p>Đọc kỹ hai bài học rút thẳng từ bảng số liệu đó:</p>
<ul>
  <li><strong>Con số chặn ngay bệnh thiết kế thừa (over-engineering):</strong> ở Kịch bản 1 (1 trường FPTU, 5.000 DAU), QPS đỉnh chỉ có <code>13,89 req/s</code> và CSDL 5 năm chỉ <code>26,11 GB</code>. Dựng Kubernetes hay microservices cho 14 request/giây là lãng phí nhiều tuần — một VPS 6 GB RAM chạy Docker Compose gánh dư sức (chúng ta sẽ mổ xẻ giới hạn thật ở <a href="/courses/system-design/learn?lessonSlug=sysd-2-1-mot-may">Bài 2.1</a>).</li>
  <li><strong>Hiểu đúng ý nghĩa công thức Redis 20%:</strong> Kịch bản 2 in ra <code>4008 MB RAM</code> vì lấy 20% tổng lượng byte đọc API mỗi ngày là một <em>chặn trên an toàn (upper bound)</em> (giả sử mỗi người đọc dữ liệu cá nhân hoá khác nhau). Nếu cả 20.000 bạn học cùng đọc chung 500 trang bài học giống nhau, tập dữ liệu nóng thực tế chỉ tốn vài chục MB. Luôn nói rõ dữ liệu cache là <em>dùng chung</em> hay <em>theo từng người dùng</em>, và xem thêm phân tích chênh lệch egress ở <a href="/courses/object-storage/learn?lessonSlug=os-2-1-egress">Object Storage — 2.1 Zero egress: giá của R2</a>.</li>
</ul>

<h3>3. Stack cục bộ bằng Docker Compose: nginx, Express/Spring Boot, PostgreSQL, Redis và MinIO giả R2</h3>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/docker/learn?lessonSlug=dk-9-1-file-dau-tien">Docker — 9.1 File compose đầu tiên của bạn</a> và <a href="/courses/docker/learn?lessonSlug=dk-16-2-compose-dev-prod">Docker — 16.2 Compose cho dev và cho prod</a>: bạn đã nắm cú pháp <code>services</code>, <code>volumes</code> và mạng trong Docker Compose. Ở đây ta đi sâu hơn bằng cách lắp một <strong>cụm hộp cát 6 dịch vụ mô phỏng production</strong> dành riêng cho bài học System Design — có thêm reverse proxy nginx, backend đổi qua lại giữa Express và Spring Boot, trần RAM mô phỏng VPS nhỏ, và MinIO thay cho Cloudflare R2.</p></div>

<p>Vì sao phải chạy đủ cả sáu mảnh này trên laptop thay vì chỉ gõ <code>npm run dev</code> nối vào Postgres cục bộ? Bởi vì sự cố thiết kế hệ thống gần như luôn nổ ra ở <em>chỗ nối giữa các khối</em>: nginx cắt timeout, mất IP thật của khách sau proxy, cú giẫm đạp khi khoá Redis hết hạn, cạn pool kết nối PostgreSQL, hay lỗi ký URL tải file lên S3/R2. Khi laptop của bạn mô phỏng đúng cấu trúc thật, bạn có thể tự tay tái hiện và đo đạc mọi sự cố đó mà không làm hỏng máy chủ thật:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1. Cổng vào</span><span class="lz-t">nginx (:8080)</span><span class="lz-d">Nhận HTTP cục bộ, chuyển tiếp header <code>X-Real-IP</code> &amp; <code>X-Forwarded-For</code>, giữ timeout rõ ràng và chuyển <code>/api/</code> vào backend.</span></div>
  <div class="lz-step"><span class="lz-k">2. Ứng dụng không trạng thái</span><span class="lz-t">Express hoặc Spring Boot</span><span class="lz-d">Container xử lý nghiệp vụ — thay qua lại giữa Node/Express (:3000) và Java/Spring Boot (:8080) sau đúng cùng một cổng nginx.</span></div>
  <div class="lz-step"><span class="lz-k">3. Trạng thái nóng</span><span class="lz-t">Redis (:6379)</span><span class="lz-d">Bộ đệm (cache), bộ đếm giới hạn tần suất (rate limit) dùng chung và hàng đợi — tách khỏi RAM ứng dụng để mở rộng nhiều bản sao.</span></div>
  <div class="lz-step"><span class="lz-k">4. Nguồn chân lý</span><span class="lz-t">PostgreSQL (:5432)</span><span class="lz-d">CSDL quan hệ bền vững có giao dịch, ràng buộc toàn vẹn và giới hạn kết nối để bạn thử chỉnh pool và đo nút thắt.</span></div>
  <div class="lz-step"><span class="lz-k">5. Kho tệp đối tượng</span><span class="lz-t">MinIO (:9000 / :9001)</span><span class="lz-d">Kho lưu trữ đối tượng (object storage) tương thích chuẩn S3 chạy ngay trên máy — giả lập Cloudflare R2 bằng đúng AWS SDK v3 / Java S3 client.</span></div>
</div>

<p>Hãy hình dung <strong>MinIO</strong> như một <strong>hồ bơi tập lặn trong nhà trước khi ra biển thật</strong>. Bạn mặc đúng bộ đồ lặn thật (AWS SDK v3 của Node hoặc AWS SDK Java, chữ ký SigV4, presigned PUT/GET URL, mô hình bucket/key), nên code ứng dụng gần như không đổi khi lên Cloudflare R2 ngoài production — chỉ đổi <code>S3_ENDPOINT</code> và khoá truy cập. Nhưng nếu một script test bị lỗi bơm 5.000 tệp rác, bạn chỉ cần xoá volume Docker trong một giây mà không chạm một byte nào của khách thật.</p>

<div class="note-ct"><p><strong>Hai sự cố thật trên cuongthai.com chứng minh vì sao stack cục bộ + smoke-test là bắt buộc:</strong></p>
<ul>
  <li><strong>10/10/2026 (rác test lọt sang kho R2 thật &amp; email thật):</strong> chạy dev/test trên máy cá nhân với khoá Cloudflare R2 thật khiến rác test nằm thẳng trên bucket production (phải dọn tay <strong>98 tệp</strong>), còn một lượt chạy tự động gửi email báo cáo thật ra ngoài gây hàng chục thư bị trả về tới địa chỉ giả. Cách sửa dứt điểm là buộc có hộp cát lưu trữ + email tự bật ở mọi môi trường không phải production.</li>
  <li><strong>02/07/2026 (lỗi 404 âm thầm do ảnh cũ):</strong> production từng chạy nhầm một bản build cũ dựng dở không gắn route <code>/api/v1/gifs</code> dẫn tới trả 404. Bài học là phải có cửa kiểm <strong>smoke-test (kiểm tra nhanh sau khởi động)</strong> gọi các route GET cốt lõi và coi mọi mã 404 là hỏng ngay — thói quen bạn nên chạy ngay sau mỗi lệnh <code>docker compose up -d</code>.</li>
</ul></div>

<p>Dưới đây là tệp <code>compose.yml</code> và <code>nginx.conf</code> hoàn chỉnh cho phòng lab System Design trên máy bạn (hai đoạn cấu hình này không chạy trong bài vì máy soạn không có Docker; bạn chạy trên máy cá nhân đã cài Docker Desktop/Engine — còn phần chốt bảo vệ hộp cát tương đương đã chạy thật ở Demo 2 ngay bên dưới):</p>

<pre><code class="language-yaml"><span class="tok-comment"># compose.yml — Ban lam viec System Design cuc bo (mo phong cuongthai.com / LabFlow)</span>
<span class="tok-comment"># Bat: docker compose up -d --build  |  Tat &amp; don: docker compose down -v</span>
services:
  nginx:
    image: nginx:1.27-alpine
    ports:
      - "127.0.0.1:8080:80"          <span class="tok-comment"># chi mo tren loopback — khong lo phong lab ra mang LAN</span>
    volumes:
      - ./nginx.conf:/etc/nginx/conf.d/default.conf:ro
    depends_on:
      - api
    mem_limit: 128m

  api:
    <span class="tok-comment"># Mac dinh: Node.js + Express (cong 3000).</span>
    <span class="tok-comment"># Neu doi sang Spring Boot (Java 21): tro build.context toi ./api-spring, doi cong upstream trong nginx.conf sang 8080,</span>
    <span class="tok-comment"># thay DATABASE_URL bang SPRING_DATASOURCE_URL=jdbc:postgresql://postgres:5432/labflow,</span>
    <span class="tok-comment"># SPRING_DATASOURCE_USERNAME=labuser, SPRING_DATASOURCE_PASSWORD=labpass,</span>
    <span class="tok-comment"># va thay REDIS_URL bang SPRING_DATA_REDIS_URL=redis://redis:6379</span>
    build:
      context: ./api-express
    environment:
      APP_ENV: development
      PORT: 3000
      DATABASE_URL: postgres://labuser:labpass@postgres:5432/labflow
      REDIS_URL: redis://redis:6379
      S3_ENDPOINT: http://minio:9000
      S3_BUCKET: local-labflow-media
      S3_ACCESS_KEY: minioadmin
      S3_SECRET_KEY: minioadmin123
      S3_FORCE_PATH_STYLE: "true"    <span class="tok-comment"># MinIO cuc bo can path-style; R2 dung endpoint + region "auto"</span>
      MAIL_DRIVER: console
    depends_on:
      postgres:
        condition: service_healthy
      redis:
        condition: service_healthy
      minio:
        condition: service_healthy
    mem_limit: 512m

  postgres:
    image: postgres:16-alpine
    ports:
      - "127.0.0.1:5432:5432"
    environment:
      POSTGRES_USER: labuser
      POSTGRES_PASSWORD: labpass
      POSTGRES_DB: labflow
    volumes:
      - pg_data:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U labuser -d labflow"]
      interval: 5s
      timeout: 3s
      retries: 10
    mem_limit: 512m

  redis:
    image: redis:7-alpine
    command: ["redis-server", "--maxmemory", "128mb", "--maxmemory-policy", "allkeys-lru"]
    ports:
      - "127.0.0.1:6379:6379"
    healthcheck:
      test: ["CMD", "redis-cli", "ping"]
      interval: 5s
      timeout: 3s
      retries: 10
    mem_limit: 192m

  minio:
    image: cgr.dev/chainguard/minio:latest-dev   <span class="tok-comment"># anh cong khai Chainguard (ban -dev co wget; minio/minio da bi xoa khoi Docker Hub tu 09/2026)</span>
    command: server /data --console-address ":9001"
    ports:
      - "127.0.0.1:9000:9000"        <span class="tok-comment"># Cong API S3</span>
      - "127.0.0.1:9001:9001"        <span class="tok-comment"># Giao dien web quan tri</span>
    environment:
      MINIO_ROOT_USER: minioadmin
      MINIO_ROOT_PASSWORD: minioadmin123
    volumes:
      - minio_data:/data
    healthcheck:
      test: ["CMD", "wget", "--spider", "-q", "http://localhost:9000/minio/health/live"]
      interval: 5s
      timeout: 3s
      retries: 10
    mem_limit: 256m

  minio-init:
    image: cgr.dev/chainguard/minio-client:latest-dev <span class="tok-comment"># ban -dev co /bin/sh de chay lenh tao bucket</span>
    depends_on:
      minio:
        condition: service_healthy
    entrypoint: &gt;
      /bin/sh -c "
      mc alias set local http://minio:9000 minioadmin minioadmin123 &amp;&amp;
      mc mb --ignore-existing local/local-labflow-media
      "

volumes:
  pg_data:
  minio_data:</code></pre>

<p>Và tệp <code>nginx.conf</code> đặt ngay cạnh <code>compose.yml</code> (cấu hình minh hoạ — không chạy trong bài vì cần Docker; để ý cách truyền header IP thật và đặt timeout rõ ràng để request chậm thoát sớm thay vì treo cứng; xem thêm chi tiết proxy ở khoá <a href="/courses/nginx">Nginx</a>):</p>

<pre><code class="language-text"><span class="tok-comment"># nginx.conf — Reverse proxy dung truoc Express (:3000) hoac Spring Boot (:8080)</span>
upstream backend_api {
    server api:3000;                  <span class="tok-comment"># doi thanh api:8080 khi thay bang Spring Boot</span>
    keepalive 32;
}

server {
    listen 80;
    client_max_body_size 25m;

    location /api/ {
        proxy_pass http://backend_api;
        proxy_http_version 1.1;
        proxy_set_header Connection "";
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_connect_timeout 3s;
        proxy_read_timeout 30s;       <span class="tok-comment"># thoat som truoc moc ~100-125s loi 524 cua Cloudflare</span>
    }
}</code></pre>

<p>Một điểm rất tiện nếu bạn đang học thêm <a href="/courses/spring-boot">Spring Boot</a> song song chuyên ngành Node.js: bạn <strong>không cần</strong> dựng hai cụm hạ tầng khác nhau. Giữ nguyên <code>nginx</code>, <code>postgres</code>, <code>redis</code> và <code>minio</code>, chỉ đổi container <code>api</code> và cổng upstream là bạn chạy được đúng cùng một kịch bản thử tải cho cả Express lẫn Spring Boot để so sánh tận mắt độ trễ p95 và lượng RAM tiêu thụ.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — copy nguyên tệp <code>.env</code> production về laptop hoặc mở cổng <code>0.0.0.0</code>.</strong> Nhiều bạn quen tay dán khoá R2 hoặc SMTP thật vào máy cá nhân "để debug 5 phút thôi". Năm phút sau, bộ test tự động chạy qua và đẩy rác lên kho thật hoặc gửi thư tới khách thật (đúng bài học 10/10/2026). Nguy hiểm không kém: ghi <code>ports: ["6379:6379"]</code> thiếu tiền tố <code>127.0.0.1:</code> sẽ mở Redis và MinIO ra mọi card mạng — ngồi ở quán cà phê hay Wi-Fi trường, bất kỳ máy nào cùng mạng cũng có thể kết nối thẳng vào Redis không mật khẩu của bạn.</p></div>

<h3>4. Thử tải nhẹ bằng k6 — đặt ngưỡng rõ và bắt bẫy "nhanh giả"</h3>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/api-design/learn?lessonSlug=api-8-2-mot-may">API &amp; System Design — 8.2 Đo API của bạn: một bài test tải, và nút thắt thật đầu tiên</a>: bạn đã chạy <code>autocannon</code>, thấy tận mắt bẫy HTTP 429 "nhanh giả" và kiểm kết quả bằng Định luật Little. Trong bộ đồ nghề System Design này, ta bổ sung <strong>Grafana k6</strong> vì các thí nghiệm kiến trúc cần tăng tải theo từng bậc, kiểm nội dung trả về và có <strong>ngưỡng đạt/trượt tự động (thresholds)</strong>. Bạn sẽ học chuyên sâu về thiết kế bài test tải, đọc biểu đồ và tối ưu hiệu năng ở khoá <a href="/courses/performance-load-testing">Performance &amp; Load Testing</a>.</p></div>

<p>Vì sao chọn k6? Khác với các lệnh bắn tải một dòng, k6 cho phép viết kịch bản bằng JavaScript (nhưng chạy trên động cơ viết bằng Go nên rất nhẹ và phát tải gọn). Ba tính năng giúp k6 cực hợp để kiểm chứng quyết định thiết kế hệ thống:</p>
<ul>
  <li><strong>Stages (các bậc tăng/giữ/giảm tải):</strong> tăng dần từ 0 lên 25 người dùng ảo (Virtual Users — VUs), giữ ổn định ở 25 VUs rồi hạ dần thay vì dội đột ngột vào bộ đệm nguội ở giây số 0.</li>
  <li><strong>Checks (kiểm chứng từng phản hồi):</strong> kiểm tra mã <code>200</code> và nội dung JSON thật — không chấp nhận trang báo lỗi <code>429</code> hay <code>502</code> từ nginx.</li>
  <li><strong>Thresholds (ngưỡng đạt/trượt):</strong> biến SLO (mục tiêu mức dịch vụ) thành mã thoát tự động (ví dụ tự báo FAIL nếu <code>p(95) &gt; 200ms</code> hoặc tỉ lệ lỗi <code>http_req_failed &gt; 1%</code>).</li>
</ul>

<p>Dưới đây là kịch bản k6 nhẹ để bạn chạy thử với cụm Docker cục bộ bằng lệnh <code>k6 run load-smoke.js</code> (đoạn mã k6 minh hoạ này không chạy trong bài vì máy soạn không cài k6/Docker; hành vi chấm ngưỡng và kiểm định Định luật Little tương đương đã chạy thật ở Demo 2 ngay bên dưới):</p>

<pre><code class="language-javascript"><span class="tok-comment">// load-smoke.js — Kich ban Grafana k6 thu tai nhe vao nginx cuc bo (:8080)</span>
<span class="tok-comment">// Cai k6 tren may ban (macOS: brew install k6) roi chay: k6 run load-smoke.js</span>
import http from 'k6/http';
import { check, sleep } from 'k6';

export const options = {
  stages: [
    { duration: '10s', target: 25 },  <span class="tok-comment">// tang tuyen tinh tu 0 len 25 nguoi dung ao (VUs)</span>
    { duration: '20s', target: 25 },  <span class="tok-comment">// giu phang o muc 25 VUs trong 20s</span>
    { duration: '10s', target: 0 },   <span class="tok-comment">// ha tai gon gang ve 0</span>
  ],
  thresholds: {
    http_req_failed: ['rate&lt;0.01'],   <span class="tok-comment">// FAIL neu &gt;= 1% request bi loi non-2xx/3xx</span>
    http_req_duration: ['p(95)&lt;200', 'p(99)&lt;500'], <span class="tok-comment">// chot chan do tre duoi</span>
    checks: ['rate&gt;0.99'],
  },
};

export default function () {
  const res = http.get('http://127.0.0.1:8080/api/labs?limit=20');
  check(res, {
    'ma HTTP la 200': (r) =&gt; r.status === 200,
    'body co truong items': (r) =&gt; r.body &amp;&amp; r.body.includes('items'),
  });
  sleep(0.2); <span class="tok-comment">// nghi 200ms gia lap thoi gian nguoi dung doc man hinh</span>
}</code></pre>

<p><strong>Chạy thử từng bước — Demo 2 (chốt bảo vệ hộp cát + bộ chấm ngưỡng kiểu k6 &amp; Định luật Little vòng kín bằng Node 22+):</strong> Lưu toàn bộ mã nguồn dưới đây vào <code>chay/sysd-0-1-cai-dat/02-kiem-hop-cat-va-nguong-tai.mjs</code> rồi chạy. Phần A chứng minh một hàm 20 dòng đặt lúc khởi động app sẽ chặn đứng ngay tệp <code>.env</code> trỏ nhầm R2/SMTP production. Phần B chấm 3 lượt đo mẫu (stack khoẻ 25 VUs có <code>sleep(0.2)</code> giống <code>load-smoke.js</code>, bẫy 429 "nhanh giả", và máy bị hàng xóm ồn ào chạy chồng) theo ngưỡng kiểu k6 và đối chiếu Định luật Little vòng kín: <code>VUs ≈ λ × (W + sleep)</code>, trong đó <code>L = λ × W</code> chỉ là số request đang xử lý trên server (chỉ bằng <code>VUs</code> khi <code>sleep = 0</code>). Output đo thật trên máy soạn (macOS arm64, Node v26.8.1):</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sysd-0-1-cai-dat/02-kiem-hop-cat-va-nguong-tai.mjs</span>
<span class="tok-comment">// Phan A: Chot bao ve hop cat cuc bo (chan nham bucket R2/SMTP production - bai hoc 10/10/2026)</span>
<span class="tok-comment">// Phan B: Bo cham nguong kieu k6 + kiem tra Dinh luat Little vong kin (bat bay 429 &amp; chay chong)</span>

function validateSandboxConfig(env) {
  const errors = [];
  const isProd = env.APP_ENV === 'production';

  if (!isProd) {
    const endpoint = String(env.S3_ENDPOINT || '');
    const isLocalStorage =
      endpoint.startsWith('http://localhost:') ||
      endpoint.startsWith('http://127.0.0.1:') ||
      endpoint.startsWith('http://minio:');

    if (!isLocalStorage) {
      errors.push(&#96;S3_ENDPOINT="&#36;{endpoint}" KHONG phai MinIO/local (nguy co ghi rac vao R2 production!)&#96;);
    }

    const bucket = String(env.S3_BUCKET || '');
    if (!bucket.startsWith('local-') &amp;&amp; !bucket.startsWith('dev-')) {
      errors.push(&#96;S3_BUCKET="&#36;{bucket}" thieu tien to local-/dev- (de ghi nham bucket that)&#96;);
    }

    const mailDriver = String(env.MAIL_DRIVER || '');
    if (mailDriver !== 'console' &amp;&amp; mailDriver !== 'mailpit') {
      errors.push(&#96;MAIL_DRIVER="&#36;{mailDriver}" co the ban email that ra ngoai trong luc dev/test&#96;);
    }
  }
  return { ok: errors.length === 0, errors };
}

console.log('=== PHAN A: KIEM TRA CHOT HOP CAT CUC BO (PHONG SU CO 10/10/2026) ===');
const envConfigs = [
  {
    label: 'Cau hinh 1 (Nguy hiem - copy .env production ve may dev)',
    env: {
      APP_ENV: 'development',
      DATABASE_URL: 'postgres://produser:secret@db.prod.cuongthai.internal:5432/labflow',
      S3_ENDPOINT: 'https://account123.r2.cloudflarestorage.com',
      S3_BUCKET: 'cuongthai-media-prod',
      MAIL_DRIVER: 'smtp-live',
    },
  },
  {
    label: 'Cau hinh 2 (An toan - Stack Docker Compose + MinIO cuc bo)',
    env: {
      APP_ENV: 'development',
      DATABASE_URL: 'postgres://labuser:labpass@postgres:5432/labflow',
      S3_ENDPOINT: 'http://minio:9000',
      S3_BUCKET: 'local-labflow-media',
      MAIL_DRIVER: 'mailpit',
    },
  },
];

for (const item of envConfigs) {
  const res = validateSandboxConfig(item.env);
  console.log(&#96;&#92;n[&#36;{res.ok ? 'PASS' : 'BLOCKED'}] &#36;{item.label}&#96;);
  if (res.ok) {
    console.log('  -&gt; Cho phep khoi dong app: storage tro MinIO cuc bo, email bi giu trong hop cat.');
  } else {
    for (const err of res.errors) console.log(&#96;  - CHAN: &#36;{err}&#96;);
  }
}

function percentile(sortedArr, p) {
  if (sortedArr.length === 0) return 0;
  const idx = Math.min(sortedArr.length - 1, Math.ceil((p / 100) * sortedArr.length) - 1);
  return sortedArr[idx];
}

function makeSamples(count, fn) {
  const arr = [];
  for (let i = 0; i &lt; count; i++) arr.push(fn(i));
  return arr;
}

function evaluateK6Run(run, thresholds) {
  const sorted = [...run.latenciesMs].sort((a, b) =&gt; a - b);
  const total = run.latenciesMs.length;
  const avgMs = sorted.reduce((s, x) =&gt; s + x, 0) / total;
  const p50 = percentile(sorted, 50);
  const p95 = percentile(sorted, 95);
  const p99 = percentile(sorted, 99);

  const ok2xx = run.statusCounts['200'] ?? 0;
  const failed = total - ok2xx;
  const failRate = failed / total;
  const actualQps = total / run.durationSec;
  const sleepMs = run.sleepMs ?? 0;

  <span class="tok-comment">// Dinh luat Little:</span>
  <span class="tok-comment">// - So request dang xu ly tren server: L = lambda * W (chi bang VUs khi sleep = 0)</span>
  <span class="tok-comment">// - Cong thuc vong kin co thoi gian nghi: VUs ~= lambda * (W + sleep)</span>
  const inFlightConcurrency = actualQps * (avgMs / 1000);
  const closedLoopVUs = actualQps * ((avgMs + sleepMs) / 1000);

  const reasons = [];
  if (p95 &gt; thresholds.maxP95Ms) reasons.push(&#96;p95=&#36;{p95.toFixed(1)}ms &gt; nguong &#36;{thresholds.maxP95Ms}ms&#96;);
  if (p99 &gt; thresholds.maxP99Ms) reasons.push(&#96;p99=&#36;{p99.toFixed(1)}ms &gt; nguong &#36;{thresholds.maxP99Ms}ms&#96;);
  if (failRate &gt; thresholds.maxFailRate) {
    reasons.push(&#96;ti le loi=&#36;{(failRate * 100).toFixed(1)}% &gt; nguong &#36;{(thresholds.maxFailRate * 100).toFixed(1)}%&#96;);
  }
  if (run.competingJobsActive) {
    reasons.push('co tien trinh nang chay chong tren cung may -&gt; so do KHONG hop le');
  }

  return {
    name: run.name, total, actualQps, p50, p95, p99, avgMs, sleepMs,
    failRate, statusCounts: run.statusCounts, vus: run.vus,
    inFlightConcurrency, closedLoopVUs, passed: reasons.length === 0, reasons,
  };
}

const THRESHOLDS = { maxP95Ms: 200, maxP99Ms: 500, maxFailRate: 0.01 };

const k6Runs = [
  {
    name: 'Luot 1: Stack cuc bo khoe (25 VUs, sleep 200ms giong load-smoke.js)',
    vus: 25, durationSec: 10, sleepMs: 200, competingJobsActive: false,
    latenciesMs: makeSamples(1033, (i) =&gt; (i % 50 === 0 ? 92 : 34 + (i % 15))),
    statusCounts: { '200': 1033 },
  },
  {
    name: 'Luot 2: Bay "nhanh gia" (nginx/rate limiter tra 429 trong 2-4ms, sleep 0ms)',
    vus: 10, durationSec: 10, sleepMs: 0, competingJobsActive: false,
    latenciesMs: makeSamples(25650, (i) =&gt; (i &lt; 720 ? 35 : 2 + (i % 3))),
    statusCounts: { '200': 720, '429': 24930 },
  },
  {
    name: 'Luot 3: May do bi "hang xom on ao" (build Docker / benchmark khac chay chong)',
    vus: 10, durationSec: 10, sleepMs: 0, competingJobsActive: true,
    latenciesMs: makeSamples(980, (i) =&gt; (i % 20 === 0 ? 1150 + (i % 120) : 38 + (i % 12))),
    statusCounts: { '200': 968, '504': 12 },
  },
];

console.log('&#92;n=== PHAN B: CHAM NGUONG TAI KIEU k6 THRESHOLDS + DINH LUAT LITTLE ===');
console.log(
  &#96;Nguong dat ra: p95 &lt;= &#36;{THRESHOLDS.maxP95Ms}ms | p99 &lt;= &#36;{THRESHOLDS.maxP99Ms}ms | non-2xx &lt;= &#36;{THRESHOLDS.maxFailRate * 100}%&#96;
);

for (const run of k6Runs) {
  const ev = evaluateK6Run(run, THRESHOLDS);
  console.log(&#96;&#92;n[&#36;{ev.passed ? 'PASS' : 'FAIL'}] &#36;{ev.name}&#96;);
  console.log(
    &#96;  Tong req: &#36;{ev.total} (&#36;{ev.actualQps.toFixed(1)} req/s) | &#96; +
      &#96;Ma HTTP: &#36;{JSON.stringify(ev.statusCounts)} | Loi: &#36;{(ev.failRate * 100).toFixed(1)}%&#96;
  );
  console.log(
    &#96;  Do tre  : avg=&#36;{ev.avgMs.toFixed(1)}ms | p50=&#36;{ev.p50.toFixed(1)}ms | &#96; +
      &#96;p95=&#36;{ev.p95.toFixed(1)}ms | p99=&#36;{ev.p99.toFixed(1)}ms&#96;
  );
  console.log(
    &#96;  Little  : dang xu ly L=&#36;{ev.inFlightConcurrency.toFixed(2)} req | &#96; +
      &#96;vong kin lambda*(W+sleep)=&#36;{ev.closedLoopVUs.toFixed(2)} so voi &#36;{ev.vus} VUs (sleep=&#36;{ev.sleepMs}ms)&#96;
  );
  if (!ev.passed) {
    for (const r of ev.reasons) console.log(&#96;  - LY DO FAIL: &#36;{r}&#96;);
  }
}</code></pre>

<div class="out">=== PHAN A: KIEM TRA CHOT HOP CAT CUC BO (PHONG SU CO 10/10/2026) ===

[BLOCKED] Cau hinh 1 (Nguy hiem - copy .env production ve may dev)
  - CHAN: S3_ENDPOINT="https://account123.r2.cloudflarestorage.com" KHONG phai MinIO/local (nguy co ghi rac vao R2 production!)
  - CHAN: S3_BUCKET="cuongthai-media-prod" thieu tien to local-/dev- (de ghi nham bucket that)
  - CHAN: MAIL_DRIVER="smtp-live" co the ban email that ra ngoai trong luc dev/test

[PASS] Cau hinh 2 (An toan - Stack Docker Compose + MinIO cuc bo)
  -&gt; Cho phep khoi dong app: storage tro MinIO cuc bo, email bi giu trong hop cat.

=== PHAN B: CHAM NGUONG TAI KIEU k6 THRESHOLDS + DINH LUAT LITTLE ===
Nguong dat ra: p95 &lt;= 200ms | p99 &lt;= 500ms | non-2xx &lt;= 1%

[PASS] Luot 1: Stack cuc bo khoe (25 VUs, sleep 200ms giong load-smoke.js)
  Tong req: 1033 (103.3 req/s) | Ma HTTP: {"200":1033} | Loi: 0.0%
  Do tre  : avg=42.1ms | p50=41.0ms | p95=48.0ms | p99=92.0ms
  Little  : dang xu ly L=4.35 req | vong kin lambda*(W+sleep)=25.01 so voi 25 VUs (sleep=200ms)

[FAIL] Luot 2: Bay "nhanh gia" (nginx/rate limiter tra 429 trong 2-4ms, sleep 0ms)
  Tong req: 25650 (2565.0 req/s) | Ma HTTP: {"200":720,"429":24930} | Loi: 97.2%
  Do tre  : avg=3.9ms | p50=3.0ms | p95=4.0ms | p99=35.0ms
  Little  : dang xu ly L=10.00 req | vong kin lambda*(W+sleep)=10.00 so voi 10 VUs (sleep=0ms)
  - LY DO FAIL: ti le loi=97.2% &gt; nguong 1.0%

[FAIL] Luot 3: May do bi "hang xom on ao" (build Docker / benchmark khac chay chong)
  Tong req: 980 (98.0 req/s) | Ma HTTP: {"200":968,"504":12} | Loi: 1.2%
  Do tre  : avg=101.3ms | p50=44.0ms | p95=49.0ms | p99=1230.0ms
  Little  : dang xu ly L=9.93 req | vong kin lambda*(W+sleep)=9.93 so voi 10 VUs (sleep=0ms)
  - LY DO FAIL: p99=1230.0ms &gt; nguong 500ms
  - LY DO FAIL: ti le loi=1.2% &gt; nguong 1.0%
  - LY DO FAIL: co tien trinh nang chay chong tren cung may -&gt; so do KHONG hop le</div>

<div class="note-ct"><p><strong>Bài học đo đạc thật từ cuongthai.com (tải chạy chồng):</strong> lỗi <code>Upstream stream ended without a terminal response event</code> từng suýt bị ghi thành "model AI hỏng". Kiểm tra kỹ mới thấy lúc đó có một phép đo khác đang chạy chồng trên cùng máy — đo lại lúc máy vắng thì chạy hoàn toàn bình thường. Trước khi đổ lỗi cho Express, Spring Boot hay PostgreSQL mỗi lúc thấy đuôi p99 vọt cao (như Lượt 3 ở trên: <code>p95</code> tưởng êm ở <code>49,0ms</code> mà <code>p99</code> vọt lên <code>1230,0ms</code>), hãy luôn kiểm xem có lệnh build Docker, sao lưu hay bài đo khác đang tranh CPU/đĩa hay không.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — thấy p95 đẹp và QPS cao là vội kết luận hệ nhanh mà quên đọc mã HTTP, hoặc đối chiếu sai Định luật Little khi có <code>sleep</code>.</strong> Nhìn kỹ Lượt 2 ở trên: thông lượng vọt lên tới <code>2565,0 req/s</code>, <code>p95</code> chỉ <code>4,0ms</code>, thậm chí Định luật Little vẫn khớp gọn (<code>10,00</code> so với <code>10 VUs</code>)! Nhưng tới <code>97,2%</code> phản hồi là mã <code>429 Too Many Requests</code> bị chặn ngay ngoài cửa — chỉ bảng mã HTTP và <code>checks</code>/<code>http_req_failed</code> của k6 mới bắt được bẫy 429 "nhanh giả". Còn Định luật Little vòng kín (<code>VUs ≈ λ × (W + sleep)</code>) dùng cho đúng việc của nó: phát hiện máy phát tải bị nghẽn (khi chi phí vòng lặp phía client làm <code>λ × (W + sleep)</code> hụt hẳn so với <code>VUs</code>) hoặc tránh tưởng nhầm khi quên tính <code>sleep</code> (như Lượt 1, <code>L = λ × W = 4,35</code> request đang xử lý trên server là hoàn toàn khoẻ vì mỗi VU trong 25 VUs nghỉ <code>200ms</code>). Không bao giờ báo cáo QPS hay p95 mà thiếu bảng phân bố mã HTTP đi kèm.</p></div>

<h3>Nếu… thì sao? Và góc kẻ xấu với chính bộ đồ nghề của bạn</h3>

<div class="callout warn"><p><strong>Nếu… thì sao?</strong> (1) <em>"Nếu nhóm đồ án SWP391 bốn người bỏ qua Docker Compose và MinIO, ai nấy tự cài Postgres và Redis bằng tay trên Windows với Mac thì sao?"</em> Chỉ sau hai tuần, một bạn chạy Postgres 14, bạn khác chạy 17, cả nhóm dùng chung một bucket cloud thật rồi ghi đè tệp của nhau, và không ai tái hiện được lỗi timeout vì máy chẳng ai có nginx. Một tệp <code>compose.yml</code> dùng chung dập tắt cả mớ rắc rối đó trong 10 phút. (2) <em>"Nếu lúc bảo vệ đồ án hoặc review OJT, giảng viên hỏi tăng tải gấp 5 lần thì RAM Redis và chi phí egress nhảy lên bao nhiêu?"</em> Chạy trực tiếp script ước lượng trước mặt họ biến một câu đoán mò đầy áp lực thành phép tính kỹ thuật rõ ràng, kiểm chứng được ngay.</p></div>

<div class="callout danger"><p><strong>Góc kẻ xấu &amp; rủi ro an toàn từ chính bộ đồ nghề:</strong></p>
<ul>
  <li><strong>Bắn k6 nhầm địa chỉ đích:</strong> trỏ kịch bản thử tải thẳng vào máy chủ production (hoặc tệ hơn, vào website không phải của bạn) về bản chất giống hệt một cuộc tấn công từ chối dịch vụ (DoS) — nhẹ thì làm sập chính người dùng của mình, nặng thì vi phạm pháp luật và bị chặn IP. Luôn đặt mặc định <code>http://127.0.0.1:8080</code> và chỉ bắn vào staging khi đã được phép rõ ràng.</li>
  <li><strong>Lộ cổng Docker &amp; rò rỉ tệp <code>.env</code>:</strong> bot quét tự động của kẻ xấu rà liên tục các IP công khai và kho GitHub công khai để tìm cổng <code>6379</code> (Redis), <code>5432</code> (PostgreSQL), <code>9000/9001</code> (MinIO) mở trần hoặc khoá S3/R2 bị commit nhầm. Chỉ một Redis không mật khẩu mở cổng <code>0.0.0.0</code> hay một khoá R2 bị lộ là đủ để kẻ xấu cài mã đào tiền ảo, đọc dữ liệu hoặc bơm rác đốt hoá đơn. Luôn gắn tiền tố <code>127.0.0.1:</code> cho mọi cổng Compose cục bộ, chỉ commit <code>.env.example</code> với giá trị giả, đặt <code>.env</code> vào <code>.gitignore</code> và bật chốt hộp cát như Demo 2.</li>
</ul></div>

<h3>Quy trình 5 bước chuẩn bị trước mỗi bài case study</h3>
<p>Từ <a href="/courses/system-design/learn?lessonSlug=sysd-0-2-yeu-cau">Bài 0.2</a> trở đi, bạn lặp lại đúng vòng 5 bước này cho từng chương và từng mốc của dự án LabFlow:</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Chốt giả định &amp; chạy bảng ước lượng</div><div class="lz-nsub">Ghi rõ DAU, hệ số đỉnh, tỉ lệ đọc/ghi và dung lượng media vào mã; lấy ra QPS đỉnh, dung lượng CSDL 5 năm và chi phí egress trước khi vẽ một hộp nào.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Phác nhanh rồi commit C4 Tầng 1–2 bằng Mermaid</div><div class="lz-nsub">Nháp ý tưởng trên Excalidraw nếu cần, sau đó lưu sơ đồ Context và Container dạng chữ thuần vào thư mục Design Doc trên Git.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Bật stack Docker cục bộ có chốt hộp cát</div><div class="lz-nsub">Khởi động nginx + Express/Spring Boot + PostgreSQL + Redis + MinIO gắn vào <code>127.0.0.1</code>; đảm bảo hàm kiểm khởi động xác nhận kho tệp và email đều ở chế độ hộp cát.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Chạy smoke-test chặn lỗi 404/502</div><div class="lz-nsub">Gọi các route sức khoẻ và GET cốt lõi đi qua nginx để chắc chắn không thiếu route (bài học 02/07/2026) trước khi bước vào đo tải.</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Chạy k6 thử tải nhẹ kèm ngưỡng đạt/trượt</div><div class="lz-nsub">Kiểm chắc máy không có việc nặng chạy chồng, đọc tỉ lệ HTTP 2xx, soi p95/p99 và kiểm chéo vòng kín bằng <code>VUs ≈ λ × (W + sleep)</code> (nhớ rằng <code>L = λ × W</code> chỉ là số request đang xử lý trên server, chỉ bằng <code>VUs</code> khi <code>sleep = 0</code>).</div></div></div>
</div>

<h3>Ở công ty làm thế nào</h3>
<ul>
  <li><strong>Sơ đồ nằm chung trong Git với mã nguồn:</strong> các đội kỹ thuật đặt khối Mermaid (hoặc Structurizr) ngay trong RFC/Design Doc và Pull Request. Người review bình luận trực tiếp trên từng dòng thay đổi của sơ đồ, thay vì hỏi xem ai đang giữ tệp ảnh cũ trên Confluence.</li>
  <li><strong>Onboarding môi trường bằng một lệnh duy nhất:</strong> dù ở công ty outsourcing như FPT Software hay công ty sản phẩm, một tệp <code>compose.yml</code> chuẩn giúp sinh viên OJT ngày đầu dựng trọn cụm cục bộ (proxy, CSDL, cache, MinIO, Mailpit) trong 15 phút — bất kể dịch vụ viết bằng Node.js hay Spring Boot.</li>
  <li><strong>Cách ly môi trường tuyệt đối:</strong> máy dev và môi trường CI không bao giờ giữ khoá R2/S3 thật hay SMTP thật. Chốt kiểm ngay lúc khởi động sẽ làm ứng dụng dừng tức thì nếu phát hiện địa chỉ production trong môi trường dev.</li>
  <li><strong>Cổng k6 tự động trên CI/staging:</strong> nhóm kỹ thuật chạy bài k6 ngắn với <code>thresholds</code> chặt trên staging trước khi phát hành, và khi đo năng lực chịu tải thật luôn đặt máy phát tải ở một máy chủ tách riêng khỏi máy đích để không tranh CPU.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ul>
  <li><strong>[Intern / Fresher] "Em thường dùng công cụ nào vẽ sơ đồ kiến trúc, và C4 Tầng 1 khác Tầng 2 ở điểm gì?"</strong><br>
  <em>Trả lời mẫu:</em> "Em phác nhanh ý tưởng bằng Excalidraw khi trao đổi, rồi lưu sơ đồ chính thức dạng Mermaid trong kho Git để cập nhật theo từng Pull Request. Trong mô hình C4, Tầng 1 (Context) gom cả hệ thống thành một khối duy nhất để thấy người dùng và các dịch vụ bên ngoài, còn Tầng 2 (Container) phóng to bên trong để chỉ ra từng đơn vị chạy độc lập như nginx, API Express/Spring Boot, PostgreSQL, Redis và kho đối tượng."<br>
  <em>Đào sâu "vì sao?":</em> "Vì sao không vẽ tay C4 Tầng 4 (class diagram) cho mọi tính năng?" → Vì mã nguồn đổi hằng ngày; sơ đồ Tầng 4 vẽ tay sẽ lỗi thời ngay sau tuần sau, trong khi IDE có thể sinh tự động khi cần đọc chi tiết.<br>
  <em>Lỗi hay gặp:</em> Nhầm chữ "Container" trong C4 là "Docker container" — thực chất nó chỉ mọi khối triển khai/chạy tách biệt (kể cả app di động hay CSDL không dùng Docker).</li>

  <li><strong>[Intern / Fresher → 1 năm] "Production dùng Cloudflare R2 hoặc AWS S3, vậy ở máy cá nhân em code và chạy test tự động thế nào để không làm bẩn kho thật?"</strong><br>
  <em>Trả lời mẫu:</em> "Em chạy MinIO trong Docker Compose vì nó tương thích chuẩn API S3. Ứng dụng dùng đúng một bộ SDK S3, chỉ đổi <code>S3_ENDPOINT</code> và cờ path-style qua biến môi trường, kèm chốt kiểm lúc khởi động từ chối chạy ở môi trường dev nếu endpoint trỏ tới máy chủ R2/S3 thật."<br>
  <em>Đào sâu "vì sao?":</em> "Đã có tệp <code>.env.example</code> rồi sao còn cần chốt kiểm trong code?" → Vì lúc gấp deadline vẫn có người copy nhầm <code>.env</code> production về máy (từng gây sự cố đẩy hàng chục tệp rác lên bucket thật); rào chắn bằng mã đáng tin hơn trí nhớ con người.<br>
  <em>Lỗi hay gặp:</em> Dùng tạm <code>fs.writeFile</code> ghi ra ổ cứng khi dev — cách đó che mất hết lỗi presigned URL, CORS và chữ ký S3 cho tới tận lúc lên production mới nổ.</li>

  <li><strong>[1–2 năm] "Chạy k6 thấy 400 req/s và độ trễ trung vị chỉ 3 ms. Làm sao em chắc kết quả đó đáng tin?"</strong><br>
  <em>Trả lời mẫu:</em> "Đầu tiên em kiểm phân bố mã HTTP và tỉ lệ <code>http_req_failed</code>/<code>checks</code> — vì rate limiter trả <code>429</code> hay nginx trả <code>502</code> trong 2 ms sẽ tạo ra con số p50 cực đẹp nhưng là lỗi. Thứ hai em soi p95/p99 thay vì chỉ nhìn trung bình/trung vị, kiểm xem máy có tác vụ nặng chạy chồng không, và kiểm chéo phép đo bằng Định luật Little vòng kín (<code>VUs ≈ λ × (W + sleep)</code>) để chắc chắn máy phát tải không bị nghẽn hoặc cấu hình nhầm thời gian nghỉ."<br>
  <em>Đào sâu "vì sao?":</em> "Tại sao chạy k6 trên cùng laptop với Docker Compose có thể làm sai lệch số đo?" → Vì chính tiến trình phát tải k6 sẽ tranh nhân CPU và socket với app và CSDL, đẩy đuôi p99 tăng giả.<br>
  <em>Lỗi hay gặp:</em> Chỉ chụp con số QPS hoặc trung bình đẹp lên báo cáo mà quên đính kèm tỉ lệ lỗi và p99.</li>

  <li><strong>[3+ năm] "Khi nào một nhóm nên duy trì một script ước lượng chạy được ngay cạnh Design Doc thay vì viết số tĩnh trong văn bản?"</strong><br>
  <em>Trả lời mẫu:</em> "Mỗi khi đầu vào còn biến động mạnh — như tốc độ tăng DAU, hệ số đỉnh giờ mở bán, lưu lượng media egress hay chi phí gọi API bên ngoài. Số tĩnh trong văn bản sẽ cũ ngay khi sản phẩm đổi giả định; một script nhỏ giữ nguyên công thức minh bạch, cho phép reviewer thử độ nhạy trong vài giây và làm rõ ngưỡng nào thì phải nâng cấp kiến trúc."<br>
  <em>Đào sâu "vì sao?":</em> "Rủi ro lớn nhất nếu tin tuyệt đối vào bảng ước lượng trên giấy là gì?" → Coi các hệ số kinh nghiệm (như 20% dữ liệu nóng hoặc đơn giá giả định) là chân lý mà không đối chứng lại bằng phép đo thật trên bản dựng thử.<br>
  <em>Lỗi hay gặp:</em> Xem ước lượng chỉ là thủ tục phỏng vấn làm một lần rồi bỏ, không nối nó với ngưỡng cảnh báo chi phí và thời điểm xem lại thiết kế.</li>
</ul>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
  <li><strong>Chạy bảng ước lượng cho chính dự án của bạn:</strong> chạy <code>node chay/sysd-0-1-cai-dat/01-bang-uoc-luong.mjs</code>, sau đó đổi biến môi trường theo một kịch bản đồ án tăng trưởng thật: <code>DAU=15000 PEAK_FACTOR=12 WRITE_PERCENT=20 MEDIA_MB_PER_USER_DAY=6 node chay/sysd-0-1-cai-dat/01-bang-uoc-luong.mjs</code>. Ghi lại QPS đỉnh, dung lượng CSDL 5 năm, egress tháng (TB) và giai đoạn kiến trúc mà script gợi ý.</li>
  <li><strong>Thử chốt hộp cát và bộ chấm ngưỡng tải:</strong> chạy <code>node chay/sysd-0-1-cai-dat/02-kiem-hop-cat-va-nguong-tai.mjs</code>. Mở tệp, đổi <code>THRESHOLDS.maxP99Ms</code> xuống <code>80</code> rồi chạy lại — quan sát ngay cả Lượt 1 cũng chuyển sang <code>[FAIL]</code> rõ ràng tại <code>p99=92.0ms</code>.</li>
  <li><strong>Thêm một luật bảo vệ thật vào Phần A:</strong> trong hàm <code>validateSandboxConfig</code> của <code>chay/sysd-0-1-cai-dat/02-kiem-hop-cat-va-nguong-tai.mjs</code>, thêm điều kiện kiểm <code>DATABASE_URL</code> ở môi trường không phải production bằng cách tách host qua <code>new URL(env.DATABASE_URL).hostname</code> và chặn mọi host không nằm trong <code>['localhost', '127.0.0.1', 'postgres']</code> (tránh dùng <code>.includes('postgres')</code> vì chuỗi production dạng <code>postgres://db.prod...</code> trùng tên scheme nên sẽ lọt chốt bảo vệ!). Chạy lại và xác nhận <code>Cau hinh 1</code> hiện thêm dòng chặn <code>DATABASE_URL</code> trong khi <code>Cau hinh 2</code> vẫn in <code>[PASS]</code>.</li>
  <li><strong>Tạo tệp sơ đồ C4 Tầng 2 đầu tiên bằng Mermaid:</strong> chép khối Mermaid ở Mục 1 vào tệp <code>docs/c4-container.mmd</code> trên máy bạn, thêm một hộp container mới là <code>Background Worker</code> đọc job từ Redis, rồi xem trước bằng VS Code hoặc GitHub.</li>
</ol>
<p><strong>Đạt khi:</strong> bạn có (1) output bảng ước lượng tuỳ chỉnh in rõ QPS đỉnh và so sánh chi phí egress, (2) bản sửa <code>02-kiem-hop-cat-va-nguong-tai.mjs</code> chặn được <code>DATABASE_URL</code> trỏ ra ngoài trong môi trường dev, và (3) một sơ đồ C4 Tầng 2 bằng Mermaid đã bổ sung thêm khối Worker.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">C4 Model (Mô hình C4)</span><span class="v">Hệ thống vẽ kiến trúc 4 tầng thu phóng (Context, Container, Component, Code) giúp không trộn lẫn chi tiết vào một hình.</span></div>
  <div class="kv"><span class="k">Diagram-as-code (Sơ đồ dạng mã)</span><span class="v">Viết sơ đồ bằng văn bản thuần (như Mermaid) lưu trong Git để thấy thay đổi từng dòng trên Pull Request.</span></div>
  <div class="kv"><span class="k">Estimation sheet (Bảng ước lượng)</span><span class="v">Mẫu bảng tính hoặc script tách giả định khỏi công thức để tính lại QPS, dung lượng, băng thông và chi phí ngay khi đề bài đổi.</span></div>
  <div class="kv"><span class="k">MinIO (Kho đối tượng tương thích S3)</span><span class="v">Phần mềm lưu trữ đối tượng mã nguồn mở chạy bằng Docker để giả lập Cloudflare R2 hoặc AWS S3 ngay trên máy cá nhân.</span></div>
  <div class="kv"><span class="k">Local sandbox guard (Chốt hộp cát cục bộ)</span><span class="v">Đoạn kiểm tra lúc khởi động chặn ứng dụng dev/test chạy nếu cấu hình lưu trữ, CSDL hay email đang trỏ nhầm vào production.</span></div>
  <div class="kv"><span class="k">Smoke test (Kiểm tra khói sau khởi động)</span><span class="v">Loạt gọi nhanh vào các endpoint cốt lõi sau khi bật stack hoặc deploy để bắt ngay lỗi thiếu route (404) hay backend chết (502).</span></div>
  <div class="kv"><span class="k">Grafana k6 (Công cụ thử tải k6)</span><span class="v">Công cụ phát tải viết kịch bản bằng JavaScript, hỗ trợ tăng tải theo bậc (stages), kiểm phản hồi (checks) và đặt ngưỡng chặn.</span></div>
  <div class="kv"><span class="k">Threshold (Ngưỡng đạt/trượt trong k6)</span><span class="v">Tiêu chí SLO tự động (như p95 &lt; 200 ms và tỉ lệ lỗi &lt; 1%) khiến lệnh chạy trả mã lỗi ngay khi hệ thống tụt chuẩn.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Chọn đúng công cụ sơ đồ theo việc: <strong>Excalidraw</strong> để phác nhanh, <strong>Mermaid</strong> để lưu Design Doc sống trong Git, <strong>draw.io</strong> cho slide trang trọng — và luôn tổ chức theo <strong>C4 Tầng 1 (Context)</strong> và <strong>Tầng 2 (Container)</strong>.</li>
  <li>Giữ bảng ước lượng bằng mã (<code>01-bang-uoc-luong.mjs</code>) để chỉ cần đổi DAU, hệ số đỉnh hay lượng media là cập nhật ngay QPS, dung lượng 5 năm, chi phí egress và gợi ý giai đoạn kiến trúc.</li>
  <li>Dựng stack Docker Compose 6 thành phần giống production (<code>nginx</code> → <code>Express</code> hoặc <code>Spring Boot</code> → <code>PostgreSQL</code> + <code>Redis</code> + <code>MinIO</code>) và luôn gắn cổng vào <code>127.0.0.1</code>.</li>
  <li>Đừng chỉ tin vào trí nhớ con người để bảo vệ production: đặt chốt hộp cát ngay lúc khởi động (chặn R2/SMTP thật ở môi trường dev như bài học 10/10/2026) và chạy smoke-test sau mỗi lần bật cụm (chặn lỗi 404 như bài học 02/07/2026).</li>
  <li>Dùng <strong>k6</strong> với <code>stages</code>, <code>checks</code> và <code>thresholds</code> để thử tải nhẹ; luôn đọc bảng mã HTTP, p99, tiến trình chạy chồng và kiểm chéo Định luật Little trước khi tin bất kỳ con số đo tải nào.</li>
  <li>Bước tiếp theo ở <a href="/courses/system-design/learn?lessonSlug=sysd-0-2-yeu-cau">Bài 0.2</a>: biến một ý tưởng mơ hồ thành bộ yêu cầu chức năng, phi chức năng và SLO đo được.</li>
</ul>

<a class="link-card" href="https://c4model.com/" target="_blank" rel="noopener">
  <span class="lc-ico">🗺️</span>
  <span class="lc-body"><span class="lc-title">Mô hình C4 — Tài liệu chính thức của Simon Brown</span><span class="lc-sub">Hướng dẫn gốc về 4 tầng Context, Container, Component, Code và quy ước ký hiệu giúp sơ đồ kiến trúc rõ ràng.</span></span>
</a>
<a class="link-card" href="https://grafana.com/docs/k6/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Grafana k6</span><span class="lc-sub">Tài liệu chuẩn về stages, checks, thresholds và cách viết kịch bản thử tải nhẹ bằng JavaScript.</span></span>
</a>
<a class="link-card" href="https://developers.cloudflare.com/r2/" target="_blank" rel="noopener">
  <span class="lc-ico">☁️</span>
  <span class="lc-body"><span class="lc-title">Tài liệu Cloudflare R2</span><span class="lc-sub">Tham khảo độ tương thích API S3 và cơ chế không tính phí egress để đối chiếu với MinIO cục bộ.</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/" target="_blank" rel="noopener">
  <span class="lc-ico">🐘</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức PostgreSQL</span><span class="lc-sub">Nguồn tra cứu cấu hình, chỉ mục và tối ưu cơ sở dữ liệu quan hệ chính trong cụm Compose cục bộ.</span></span>
</a>
<a class="link-card" href="https://redis.io/docs/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">🧠</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Redis</span><span class="lc-sub">Tham khảo giới hạn bộ nhớ, chính sách đẩy khoá (như <code>allkeys-lru</code>) và các cấu trúc cache dùng trong stack.</span></span>
</a>
</div>
`,
    },
    {
      title: "0.2 — From vague idea to requirements: functional, non-functional, SLOs|||0.2 — Từ ý tưởng mơ hồ tới yêu cầu: chức năng, phi chức năng, SLO",
      slug: "sysd-0-2-yeu-cau",
      type: "LESSON",
      isFreePreview: true,
      description: "Biến ý tưởng mơ hồ thành bản yêu cầu kỹ thuật đo được: chức năng & phi mục tiêu, ai/bao nhiêu/ở đâu, p99/SLO/RPO/RTO, ràng buộc tiền-đội-thời gian và 6 nhóm yêu cầu ngầm.",
      content: `
${G00_2}
<div class="ml-en">
<span class="eyebrow">Section 0 · Lesson 0.2 · Requirements &amp; SLOs</span>
<h2>Turn a vague idea into an engineering contract: functional, non-functional, SLOs, and constraints</h2>
<p class="lead">Almost every system design starts with a sentence that is impossible to build from: "Build a lab booking and equipment lending system — make it fast, never go down, and never lose data." If you start drawing databases and caches right away, you are guessing blind. By the end of this lesson, you will turn any vague request into a concrete, testable engineering spec: functional scope with explicit non-goals, a quantitative user profile (who, how many, where), measurable non-functional targets (p99 latency, availability SLOs, durability &amp; disaster recovery RPO/RTO), real-world constraints (budget, team, timeline), and the unspoken requirements where production systems quietly break.</p>

<p>Imagine a restaurant owner telling a kitchen architect: <em>"Design me a great kitchen that serves fast and never gets overwhelmed."</em> No serious architect lays a single brick until they pin down five realities: (1) what dishes are on the menu and what dishes are <strong>not</strong> (dine-in pho only, no wood-fired pizza yet); (2) <strong>who</strong> eats there, <strong>how many</strong> arrive together at 12:00 lunch peak, and <strong>where</strong> they live (walk-ins on one street vs city-wide delivery); (3) how fast a bowl must hit the table for 99 out of 100 guests, how many hours a month the kitchen may close for maintenance, and whether the cash safe survives a fire; (4) whether the budget is $5,000 or $500,000, with 2 cooks or 20, opening in 3 weeks or 6 months; and (5) all the things the owner forgot to mention — fire extinguishers, grease traps, receipt logs, and health inspections. System design requirements follow the exact same discipline.</p>

<div class="callout ok"><p><strong>How this lesson connects to your toolbox:</strong> in <a href="/courses/system-design/learn?lessonSlug=sysd-0-1-cai-dat">Lesson 0.1</a> you built your diagramming, estimation, Docker sandbox, and load-testing workbench. This lesson teaches you <em>what numbers and rules to feed into that workbench</em> before drawing a single box — and prepares you directly for <a href="/courses/system-design/learn?lessonSlug=sysd-0-3-lab">Lab 0</a> and <a href="/courses/system-design/learn?lessonSlug=sysd-1-1-uoc-luong">Chapter 1</a>.</p></div>

<h3>1. Functional scope and user profile: who, how many, and where?</h3>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/du-an-mot-minh-5-vai/learn?lessonSlug=dm5-4-1-khoi-goi-yeu-cau">Solo Team Project — 4.1 Requirement elicitation</a> and <a href="/courses/api-design/learn?lessonSlug=api-11-1-khung">API &amp; System Design — 11.1 API design interview framework</a>: you learned how to interview stakeholders with a Q&amp;A log, trim scope with MoSCoW (see also <a href="/courses/du-an-mot-minh-5-vai/learn?lessonSlug=dm5-2-1-charter-pham-vi">2.1 Project Charter &amp; scope</a>), and spend the first five minutes of an interview clarifying API use cases. Here we step into the <strong>system designer's seat</strong>: translating every answer about users, load shape, and geography directly into architecture, storage, and topology decisions.</p></div>

<p>Never jump from a one-sentence idea straight to a C4 diagram. Always pass through four concrete gates first:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Gate 1</span><span class="lz-t">Functional scope &amp; Non-Goals</span><span class="lz-d">List the 3–5 core user actions you MUST build now, and write down what you explicitly refuse to build in v1.</span></div>
  <div class="lz-step"><span class="lz-k">Gate 2</span><span class="lz-t">User profile (Who / How many / Where)</span><span class="lz-d">Separate total accounts from DAU and peak concurrency; identify client networks and geographic spread.</span></div>
  <div class="lz-step"><span class="lz-k">Gate 3</span><span class="lz-t">NFRs, SLOs &amp; Durability</span><span class="lz-d">Assign p99 latency per flow, availability SLO, RPO/RTO per data tier, and consistency rules.</span></div>
  <div class="lz-step"><span class="lz-k">Gate 4</span><span class="lz-t">Constraints &amp; Unspoken rules</span><span class="lz-d">Cross-check targets against money, team, timeline, security, quotas, and failure recovery — then draw C4.</span></div>
</div>

<p>Notice why <strong>Who, How many, and Where</strong> are never bureaucratic trivia — every single answer physically changes the boxes you build:</p>

<table>
  <thead>
    <tr><th>Question</th><th>Vague answer (useless)</th><th>Sharp engineering answer</th><th>What it changes in your architecture</th></tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Who</strong> uses it? (Roles, clients, network)</td>
      <td>"Students and teachers."</td>
      <td>Students on flaky campus Wi-Fi/4G phones, lab managers on desktop browsers, plus 200 IoT sensors pushing MQTT telemetry every 10s.</td>
      <td>Flaky mobile Wi-Fi forces <strong>idempotent writes</strong> and resumable uploads; IoT sensors require an ingestion pipeline separate from user HTTP traffic.</td>
    </tr>
    <tr>
      <td><strong>How many</strong>? (Total vs DAU vs Peak)</td>
      <td>"About 30,000 students."</td>
      <td>30,000 registered accounts; 5,000 DAU (Daily Active Users); average traffic &lt; 2 req/s, <strong>but</strong> 400 students hit "Book Lab" in the same 60 seconds at 07:00 Monday.</td>
      <td>Average load looks trivial, yet the 07:00 spike dictates connection pool sizing, rate limits, and <strong>double-booking constraints</strong> in PostgreSQL.</td>
    </tr>
    <tr>
      <td><strong>Where</strong> are they? (Geography &amp; law)</td>
      <td>"Online on the web."</td>
      <td>Phase 1: 100% in Vietnam (Hanoi/HCMC/Da Nang). Phase 2: learners across Vietnam, US, and Europe.</td>
      <td>Phase 1 fits on a single regional VPS behind a <strong>Cloudflare PoP (Point of Presence — an edge server location close to users)</strong>. Phase 2 hits the <strong>speed-of-light RTT (Round-Trip Time — one full request-and-response trip) floor</strong> (crossing the Pacific adds ~150–200 ms per round trip), forcing CDN edge caching, read replicas, or data residency checks.</td>
    </tr>
  </tbody>
</table>

<p>Before writing code or drawing infrastructure, capture Gates 1–4 in a single <strong>Requirements One-Pager</strong> committed right inside your Git repository (for example <code>docs/requirements/labflow-v1.yaml</code>). Below is a complete preview template for LabFlow v1 showing how Gates 1–4 fit together on one page — if metrics and acronyms like <code>p99</code>, <code>TTFT</code>, <code>SLO</code>, <code>RPO/RTO</code>, <code>PITR</code>, or <code>IDOR</code> look unfamiliar right now, skim the overall shape first: Sections 2–5 will unpack every single one of them in order (illustrative specification file — does not execute in Node; copy it as a starting template for your own project):</p>

<pre><code class="language-yaml"><span class="tok-comment"># docs/requirements/labflow-v1.yaml (Requirements &amp; SLO One-Pager committed in Git)</span>
project: LabFlow v1 (1 university campus - SWP391 / MVP)

functional_requirements:
  - FR-1: Students search available lab rooms &amp; equipment by date/time slot.
  - FR-2: Students book a slot (strictly 1 owner per room-slot; instant confirmation).
  - FR-3: Lab managers approve/reject equipment loans and mark items returned.
  - FR-4: Students ask an AI lab assistant questions about uploaded lab manuals.

non_goals_v1:
  - NG-1: No multi-university billing or cross-campus transfer (deferred to v2 / 50-uni scale).
  - NG-2: No real-time collaborative whiteboards or video conferencing.
  - NG-3: No native offline-first iOS/Android sync engine (responsive web app only).

user_profile:
  roles: [student, lecturer, lab_manager]
  registered_accounts: 15000
  dau: 2000
  peak_pattern: "Monday 07:00 slot opening (~150 concurrent booking users)"
  geography: "Vietnam only (single region sufficient for v1)"

non_functional_slos:
  latency:
    catalog_read: "p99 &lt;= 300ms (GET /api/labs)"
    booking_write: "p99 &lt;= 500ms (POST /api/bookings)"
    ai_assistant: "Stream TTFT p95 &lt;= 2500ms (NEVER block synchronously &gt; 60s)"
  availability:
    target_slo: "99.5% over 30 days (max 3.6 hours downtime/month)"
  durability:
    booking_and_loan_records: "RPO &lt;= 24h (daily pg_dump to R2), RTO &lt;= 2h"
    <span class="tok-comment"># Cache rebuilds from PostgreSQL; ephemeral sessions &amp; rate-limit counters reset on Redis restart</span>
    cache_and_sessions: "RPO = infinite (cache rebuilt from PostgreSQL; sessions/rate-limit counters reset on Redis restart)"
  consistency:
    booking_slot: "Strong consistency (PostgreSQL UNIQUE constraint + transaction)"
    room_list_and_counts: "Eventual consistency allowed (up to 60s stale cache)"

constraints:
  budget_monthly_usd: 20
  team: "4 FPTU students (Node.js/TypeScript or Spring Boot + PostgreSQL + Redis)"
  timeline_weeks: 10
  revisit_trigger: "Upgrade to PITR (RPO 15m) + separate DB if DAU &gt; 10,000 or paid multi-campus"

unspoken_guardrails:
  - Tenant &amp; ownership check on every booking/loan read and cancel (block IDOR).
  - Idempotency-Key on POST /api/bookings to survive flaky campus Wi-Fi retries.
  - Daily AI cost cap (soft cap stops background jobs; hard cap stops all AI calls).
  - Max upload size 10 MB per manual, routed to R2/MinIO (never local VPS disk).</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Trap — designing from "total registered users" and skipping Non-Goals.</strong> A student team hears "our university has 30,000 students" and immediately draws sharded databases and Kubernetes. In reality, registered accounts sit dormant on disk — what stresses servers is <strong>DAU</strong> and especially <strong>peak concurrency</strong> (400 students clicking at 07:00). Equally dangerous is leaving out <code>non_goals</code>: without a written list of what v1 refuses to build, stakeholders silently add chat, analytics dashboards, and multi-region sync halfway through your 10-week schedule until nothing ships on time.</p></div>

<h3>2. Non-functional requirements: p99 latency, availability (SLOs), durability, and disaster recovery (RPO/RTO)</h3>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/api-design/learn?lessonSlug=api-8-1-so-lieu">API &amp; System Design — 8.1 Latency budgets</a> and <a href="/courses/api-design/learn?lessonSlug=api-8-4-kha-dung">8.5 Availability in the contract (1/2)</a>: you already saw how an API request breaks into network/server hops, why percentiles beat averages, and the basic definitions of SLI, SLO, SLA, and load shedding (for burn-rate alerting in production, see <a href="/courses/observability-monitoring/learn?lessonSlug=obs-9-3-slo-va-toc-do-dot">Observability — 9.3 SLOs, error budgets, and burn rate</a>).</p></div>

<p>In this lesson we focus on <strong>choosing the right NFR targets for each workflow and separating availability from durability</strong>; serial dependency probability math and error-budget policies will be covered in depth in <a href="/courses/system-design/learn?lessonSlug=sysd-1-4-slo-budget">Lesson 1.4</a>. When a stakeholder says <em>"the system must be fast, always up, and never lose data"</em>, you must break that wish into <strong>four distinct engineering pillars</strong> — because each pillar drives a completely different mechanism and cost:</p>

<h4>Pillar A — Latency by workflow (p50, p95, p99, and TTFT)</h4>
<p>A common mistake is writing one blanket rule like <em>"every API endpoint must respond under 200 ms."</em> That is physically impossible if your app also generates monthly PDF reports or calls an LLM. Instead, group endpoints into latency classes:</p>
<ul>
  <li><strong>Interactive reads</strong> (browse lab catalog, open a lesson): measure <strong>p95 / p99</strong> (e.g., <code>p99 &lt;= 250–300 ms</code>). Remember that averages hide broken tail queries — you will measure this directly in Demo 2 below.</li>
  <li><strong>Transactional writes</strong> (book a lab slot, confirm payment): slightly higher budget (e.g., <code>p99 &lt;= 500 ms</code>) because durable disk commits (WAL flush) and lock checks cost extra milliseconds.</li>
  <li><strong>Streaming AI responses</strong>: never set a 500 ms total-response SLO on an LLM that needs 8–15 seconds to finish writing an answer. Set an SLO on <strong>TTFT (Time To First Token)</strong> (e.g., <code>p95 &lt;= 2.5 s</code>) and stream chunks to the browser.</li>
  <li><strong>Long background jobs</strong> (CSV/PDF export, video transcoding, batch grading): return <code>202 Accepted</code> within <code>p99 &lt;= 300 ms</code> and measure job completion time separately (e.g., 95% finished within 2 minutes).</li>
</ul>

<div class="note-ct"><p><strong>Real lesson from <code>cuongthai.com</code> (timeouts &amp; "fake streaming"):</strong> Cloudflare cuts any origin HTTP request that runs past <strong>~100–125 seconds</strong> with a <code>524</code> timeout error. That single infrastructure constraint immediately rules out synchronous long-running AI requests — they <em>must</em> either stream or run asynchronously in a background queue. Worse, real measurements on an LLM gateway uncovered a subtle trap: <strong>"fake streaming"</strong>, where an upstream provider spoke the streaming protocol but buffered everything and dumped a hundred chunks in the exact same millisecond at the very end. The HTTP status was <code>200</code>, yet the user stared at a frozen screen the entire time. That is why measuring <strong>TTFT</strong> at the client matters far more than trusting a vendor's "supports streaming" checkbox.</p></div>

<h4>Pillar B — Availability (SLI, SLO, SLA) and the true cost of every "9"</h4>
<p>Before picking a percentage, separate three terms that engineers use every day: an <strong>SLI (Service Level Indicator)</strong> is the actual metric you measure — either <em>time-based</em> (percentage of minutes the service stays reachable, as in the downtime table below) or <em>request-based</em> (percentage of good requests finishing within threshold without 5xx errors, which you will measure directly in Demo 2). An <strong>SLO (Service Level Objective)</strong> is your internal target on that SLI over a rolling window (e.g., <code>99.9%</code> over 30 days) that governs engineering priorities and error budgets. An <strong>SLA (Service Level Agreement)</strong> is the external legal contract with customers carrying financial credits or penalties when missed — so teams always keep their internal SLO stricter than their external SLA.</p>
<p>Adding one more "9" to your availability SLO cuts your allowed downtime by <strong>10×</strong>, while multiplying infrastructure and operational complexity far faster. Look at the numbers across a 30-day month (43,200 minutes) and compare them against a real incident — the ~7-minute 502 outage on <code>cuongthai.com</code> on 18/08/2026 caused by building with an Alpine/musl Dockerfile while Prisma expected glibc:</p>

<table>
  <thead>
    <tr><th>Availability SLO</th><th>Max downtime / 30 days</th><th>Max downtime / year</th><th>How many ~7-min 502 outages fit/month?</th><th>Architecture &amp; ops reality (what you pay)</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>99.0%</strong> ("two nines")</td><td>7.2 hours (432 min)</td><td>3.65 days</td><td>~61 incidents</td><td>Single VPS, manual restarts, fine for internal tools or class prototypes.</td></tr>
    <tr><td><strong>99.5%</strong></td><td>3.6 hours (216 min)</td><td>1.83 days</td><td>~30 incidents</td><td>Single VPS + Docker Compose + daily backup; realistic for SWP391 / early MVP.</td></tr>
    <tr><td><strong>99.9%</strong> ("three nines")</td><td><strong>43.2 minutes</strong></td><td>8.76 hours</td><td>~6 incidents</td><td>Disciplined single-VPS deploys (pre-push verification + smoke-test + fast rollback) or managed DB + 2 app instances.</td></tr>
    <tr><td><strong>99.95%</strong></td><td>21.6 minutes</td><td>4.38 hours</td><td>~3 incidents</td><td>Zero-downtime rolling deploys, automated health/readiness probes, standby database.</td></tr>
    <tr><td><strong>99.99%</strong> ("four nines")</td><td><strong>4.32 minutes</strong></td><td>52.56 minutes</td><td><strong>0 incidents</strong> (one 7-min outage blows the entire month!)</td><td>Multi-AZ active infrastructure, automated failover, strict change freezes, 24/7 on-call rotation — unaffordable for a 1–2 person team.</td></tr>
  </tbody>
</table>

<h4>Pillar C — Data durability &amp; disaster recovery: RPO and RTO (NOT the same as availability!)</h4>
<p>Beginners constantly confuse <strong>Availability</strong> with <strong>Durability</strong>. Use this everyday picture to keep them separate forever: <strong>Availability</strong> is how many hours a day your shop stays open to serve customers. <strong>Durability</strong> is whether the cash inside your steel safe survives without loss even if the shop loses power and shuts down for two hours (measured by storage durability probability and how much recent data can be lost in a disaster). A site can be <em>unavailable</em> for 30 minutes (users see a maintenance page) yet keep <strong>100% durability</strong> (zero lost bookings or payments). Conversely, a site that stays up 99.9% of the month but silently loses yesterday's database disk with no working backup has catastrophic durability.</p>

<p>To turn "never lose data and recover fast when hardware dies" into an engineering contract, specify two <strong>Disaster Recovery (DR)</strong> objectives for every class of data — notice which pillar each objective belongs to:</p>
<ul>
  <li><strong>RPO (Recovery Point Objective — tied to Durability):</strong> looking backward from the moment a disk dies, <em>how many minutes of recent writes can you afford to lose?</em> A nightly <code>pg_dump</code> at 02:00 gives an <strong>RPO of 24 hours</strong> (if the disk dies at 01:59, up to 24 hours of bookings vanish). Streaming PostgreSQL WAL (Write-Ahead Log) files continuously to Cloudflare R2 gives an <strong>RPO of minutes</strong> (Point-in-Time Recovery — PITR). Reaching <strong>RPO ≈ 0</strong> requires synchronous replication to a second database node, which adds network latency to every write and increases monthly cost.</li>
  <li><strong>RTO (Recovery Time Objective — tied to Availability):</strong> looking forward from the moment disaster hits, <em>how long until the system is back online serving real users?</em> RTO does not measure data loss — it eats directly into your Availability downtime budget. Provisioning a fresh VPS and restoring a dump might take <strong>RTO = 1–2 hours</strong>, whereas automated failover to a warm standby cuts <strong>RTO to under 1 minute</strong>.</li>
</ul>

<p>Not all data deserves the same expensive safe. Split your data into durability and recovery tiers:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Tier 0 · Ephemeral</span><span class="lz-v"><strong>Redis cache, ephemeral sessions, rate-limit counters, temporary search previews.</strong> RPO = infinite: cached data rebuilds from PostgreSQL on cache miss, while ephemeral sessions and rate-limit counters are acceptable to lose on a Redis restart (users simply log in again and counters start fresh). Spend $0 on multi-node durability here.</span></div>
  <div class="lz-layer"><span class="lz-k">Tier 1 · Rebuildable / Low-risk</span><span class="lz-v"><strong>Application debug logs, draft edits, daily snapshot backups.</strong> RPO = 24 hours, RTO = 2–4 hours. Automated daily <code>pg_dump</code> pushed off-machine to R2 is enough.</span></div>
  <div class="lz-layer"><span class="lz-k">Tier 2 · Core Business Data</span><span class="lz-v"><strong>LabFlow bookings, student submissions, user accounts, uploaded media.</strong> RPO = 5–15 minutes, RTO = 15–30 minutes. PostgreSQL base backup + continuous WAL archiving to R2 (PITR) + object storage replication.</span></div>
  <div class="lz-layer"><span class="lz-k">Tier 3 · Financial / Legal</span><span class="lz-v"><strong>Double-entry payment ledger, invoices, audit logs.</strong> RPO ≈ 0 (zero lost committed transactions), RTO &lt; 5 minutes. Synchronous primary-standby database across availability zones.</span></div>
</div>

<p>One non-negotiable operational rule: <strong>a backup you have never practiced restoring is not a backup</strong> — it is a hope. See <a href="/courses/deploy-vps/learn?lessonSlug=deploy-10-3-noi-doi">Deploy VPS — 10.3 Broken backups and lying restores</a> for how silent backup failures destroy real RTO/RPO targets.</p>

<h4>Pillar D — Consistency at the requirements level</h4>
<p>Before touching architecture, label every key read/write flow as either <strong>strong consistency</strong> ("two students can NEVER book the same room slot, and after you book, refreshing immediately shows your booking") or <strong>eventual consistency</strong> ("if a manager renames a lab room or a student views a lesson, showing the updated count 30–60 seconds later is totally fine"). Only pay the latency and locking cost of strong consistency where business correctness demands it — you will explore the deeper theory of consistency models in <a href="/courses/distributed-systems">Distributed Systems</a>.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — asking for "99.99% availability, RPO = 0, and p99 &lt; 100 ms everywhere" by default.</strong> Writing impressive-looking numbers in a requirements doc does not make them free. Demanding 99.99% on a $20 VPS means a single 7-minute deploy hiccup wipes out 162% of your monthly error budget. Demanding strong consistency on view counters kills caching. Always tie every NFR number to a specific user flow and verify whether your budget and team can actually operate it.</p></div>

<h3>3. Real-world constraints: how budget, team, and timeline shape architecture</h3>

<p>Two engineers can receive the <em>exact same functional requirements</em> and produce two completely different — yet both 100% correct — architectures, simply because their <strong>constraints (money, team, time)</strong> differ. Constraints are not excuses; they are hard engineering inputs.</p>

<table>
  <thead>
    <tr><th>Dimension</th><th>Profile A: SWP391 LabFlow (Student Capstone)</th><th>Profile B: <code>cuongthai.com</code> (Solo Prod Web)</th><th>Profile C: Enterprise SaaS (50 Universities)</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Monthly budget</strong></td><td>$10–$20 (student VPS + free/cheap R2 tier)</td><td>Low fixed VPS (1 machine, 6 GB RAM) + zero-egress R2 + home build PC (12 cores / 31 GB)</td><td>$2,000–$8,000+/month (managed DB, multi-AZ, observability)</td></tr>
    <tr><td><strong>Team &amp; skills</strong></td><td>4 FPTU students (Node.js/TS or Spring Boot, PostgreSQL, Redis)</td><td>1 operator who also develops features and studies</td><td>8–12 engineers (backend, frontend, DevOps/SRE rotation)</td></tr>
    <tr><td><strong>Timeline</strong></td><td>10 weeks hard defense deadline</td><td>Continuous solo shipping without breaking prod</td><td>6 months to launch, 3-year SLA contracts</td></tr>
    <tr><td><strong>Right architecture</strong></td><td>Modular monolith + 1 PostgreSQL + 1 Redis + Docker Compose + daily backup to R2</td><td>Cloudflare → nginx → Docker Compose on 1 VPS, R2 for media, build off-VPS, strict deploy script + smoke-test + weekly disk cleanup</td><td>Stateless app cluster behind LB, managed PostgreSQL HA + read replicas, queues, multi-tenant isolation, 24/7 alerts</td></tr>
    <tr><td><strong>Revisit trigger</strong></td><td>Re-architect only if adopted campus-wide (&gt; 10,000 DAU)</td><td>Split DB off VPS if RAM/disk pressure hits sustained threshold or revenue funds managed DB</td><td>Cell-based partitioning when tenant blast radius or write QPS exceeds single cluster</td></tr>
  </tbody>
</table>

<div class="note-ct"><p><strong>Real constraint-driven architecture on <code>cuongthai.com</code>:</strong> running on a single <strong>6 GB RAM VPS</strong> meant building Docker images directly on the VPS triggered Linux OOM kills (<code>exit 137</code>) and let build caches swell to <strong>7.6 GB</strong> on the same disk as PostgreSQL (once shrinking free disk to <strong>1.8 GB</strong>). Instead of paying 5× more for a huge cloud server, the architecture respected the budget constraint: compile Docker images on the <strong>12-core / 31 GB home PC</strong>, push to a registry, and let the VPS only pull and swap containers — plus a weekly GitHub Actions cron job to clean VPS disk space, zero-egress <strong>Cloudflare R2</strong> for media, and two-tier daily AI spending caps (soft cap stops background jobs; hard cap stops all calls, with background AI jobs <strong>OFF by default</strong>).</p></div>

<p><strong>Run it yourself — Demo 1 (Requirements, SLO &amp; Constraint Feasibility Checker in Node 22+):</strong> Before pitching a design to a lecturer, manager, or interviewer, run your target SLO, RPO/RTO, geography, and constraints through a feasibility script to catch contradictions on Day 1. Save this file as <code>chay/sysd-0-2-yeu-cau/01-kiem-tra-yeu-cau-va-slo.mjs</code> and run it (outputs below were produced on the authoring machine: macOS arm64, Node v26.8.1; note that cost thresholds like <code>$10/$35/$120/$200</code> are <em>illustrative heuristics</em> to surface conflicts early, not fixed vendor quotes):</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sysd-0-2-yeu-cau/01-kiem-tra-yeu-cau-va-slo.mjs</span>
<span class="tok-comment">// Feasibility checker crossing NFRs (SLO, RPO/RTO, p99) against Constraints (Money, Team, Time).</span>
<span class="tok-comment">// Default run (3 profiles): node chay/sysd-0-2-yeu-cau/01-kiem-tra-yeu-cau-va-slo.mjs</span>
<span class="tok-comment">// Custom env-var run:</span>
<span class="tok-comment">//   SLO_PERCENT=99.95 RPO_MINUTES=5 RTO_MINUTES=20 BUDGET_USD=40 TEAM_SIZE=2 REGIONS=1 node chay/sysd-0-2-yeu-cau/01-kiem-tra-yeu-cau-va-slo.mjs</span>

const MINUTES_PER_30_DAYS = 30 * 24 * 60; <span class="tok-comment">// 43,200 minutes</span>
const MINUTES_PER_YEAR = 365 * 24 * 60;   <span class="tok-comment">// 525,600 minutes</span>
const EXAMPLE_INCIDENT_MIN = 7;           <span class="tok-comment">// references ~7-min 502 outage on cuongthai.com (18/08/2026)</span>

function formatDuration(minutes) {
  if (minutes &gt;= 60) {
    return &#96;&#36;{minutes.toFixed(1)} phut (&#36;{(minutes / 60).toFixed(2)} gio)&#96;;
  }
  return &#96;&#36;{minutes.toFixed(2)} phut (&#36;{Math.round(minutes * 60)} giay)&#96;;
}

function classifyDurability(rpoMin, rtoMin) {
  if (rpoMin === 0) {
    return {
      tier: 'Zero-loss (Synchronous Replication)',
      infraHint: 'It nhat 2 nut CSDL dong bo (primary + sync standby) + tu dong chuyen mach (failover)',
      minMonthlyUsd: 120,
      minTeamSize: 3,
    };
  }
  if (rpoMin &lt; 1440 || rtoMin &lt;= 30) {
    return {
      tier: 'Point-in-Time Recovery (PITR)',
      infraHint: 'PostgreSQL sao luu goc + day WAL lien tuc len R2/S3 (khong can multi-node sync)',
      minMonthlyUsd: 35,
      minTeamSize: 1,
    };
  }
  return {
    tier: 'Daily Snapshot Backup',
    infraHint: 'pg_dump theo lich hang ngay day len R2 + kiem thu khoi phuc dinh ky',
    minMonthlyUsd: 10,
    minTeamSize: 1,
  };
}

function evaluateRequirements(spec) {
  const errorFraction = Math.max(0, 1 - spec.sloPercent / 100);
  const downtime30dMin = MINUTES_PER_30_DAYS * errorFraction;
  const downtimeYearMin = MINUTES_PER_YEAR * errorFraction;
  const allowed7MinIncidents = downtime30dMin / EXAMPLE_INCIDENT_MIN;
  const durability = classifyDurability(spec.rpoMinutes, spec.rtoMinutes);

  const conflicts = [];
  const warnings = [];

  <span class="tok-comment">// 1. Cross-check SLO against budget and team size</span>
  if (spec.sloPercent &gt;= 99.99 &amp;&amp; (spec.budgetMonthlyUsd &lt; 200 || spec.teamSize &lt; 4)) {
    conflicts.push(
      &#96;SLO &#36;{spec.sloPercent}% chi cho phep chet &#36;{downtime30dMin.toFixed(2)} phut/thang, &#96; +
      &#96;nhung ngan sach &#36;&#36;{spec.budgetMonthlyUsd}/thang va doi &#36;{spec.teamSize} nguoi KHONG du van hanh HA multi-AZ + truc on-call 24/7.&#96;
    );
  } else if (spec.sloPercent &gt;= 99.9 &amp;&amp; spec.budgetMonthlyUsd &lt; 25) {
    warnings.push(
      &#96;SLO &#36;{spec.sloPercent}% (&#36;{downtime30dMin.toFixed(1)} phut/thang) tren 1 VPS ngan sach &#36;&#36;{spec.budgetMonthlyUsd}/thang &#96; +
      &#96;se rat mong manh: chi 1 lan deploy hong ~7 phut da dot &#36;{((EXAMPLE_INCIDENT_MIN / downtime30dMin) * 100).toFixed(1)}% ngan sach thang.&#96;
    );
  }

  <span class="tok-comment">// 2. Cross-check RPO/RTO against budget and team</span>
  if (spec.budgetMonthlyUsd &lt; durability.minMonthlyUsd) {
    conflicts.push(
      &#96;RPO=&#36;{spec.rpoMinutes} phut / RTO=&#36;{spec.rtoMinutes} phut doi hoi muc "&#36;{durability.tier}" &#96; +
      &#96;(uoc tinh toi thieu ~&#36;&#36;{durability.minMonthlyUsd}/thang), vuot ngan sach &#36;&#36;{spec.budgetMonthlyUsd}/thang.&#96;
    );
  }
  if (spec.teamSize &lt; durability.minTeamSize) {
    warnings.push(
      &#96;Muc ben du lieu "&#36;{durability.tier}" thuong can it nhat &#36;{durability.minTeamSize} nguoi van hanh; &#96; +
      &#96;doi &#36;{spec.teamSize} nguoi de gap rui ro cau hinh sai failover.&#96;
    );
  }

  <span class="tok-comment">// 3. Cross-check p99 latency against multi-region RTT physics</span>
  if (spec.regions &gt;= 2 &amp;&amp; spec.coreReadP99Ms &lt; 180 &amp;&amp; spec.budgetMonthlyUsd &lt; 100) {
    conflicts.push(
      &#96;Nguoi dung o &#36;{spec.regions} khu vuc xa nhau nhung doi doc dong p99 &lt;= &#36;{spec.coreReadP99Ms}ms &#96; +
      &#96;chi voi &#36;&#36;{spec.budgetMonthlyUsd}/thang: RTT xuyen luc dia tu 1 VPS duy nhat da vuot nguong vat ly.&#96;
    );
  }

  <span class="tok-comment">// 4. Cross-check synchronous AI latency against LLM speed &amp; Cloudflare 524 limit</span>
  if (spec.syncAiP99Ms !== null &amp;&amp; spec.syncAiP99Ms &lt; 2000) {
    conflicts.push(
      &#96;Dat p99 &lt;= &#36;{spec.syncAiP99Ms}ms cho tac vu AI dong bo la bat kha thi: LLM can nhieu giay de sinh du cau tra loi &#96; +
      &#96;(va Cloudflare cat request qua ~100-125s loi 524). Phai doi sang SLO TTFT (stream) hoac hang doi bat dong bo (202).&#96;
    );
  }

  <span class="tok-comment">// 5. Cross-check aggressive SLO against short delivery timebox</span>
  if (spec.timelineWeeks &lt;= 10 &amp;&amp; spec.sloPercent &gt;= 99.95) {
    warnings.push(
      &#96;Thoi han &#36;{spec.timelineWeeks} tuan ma theo duoi SLO &#36;{spec.sloPercent}% de lam doi sa lay vao ha tang, tre tinh nang cot loi.&#96;
    );
  }

  const verdict = conflicts.length &gt; 0 ? 'CONFLICT (CAN CHOT LAI YEU CAU)' : warnings.length &gt; 0 ? 'FEASIBLE WITH RISKS' : 'FEASIBLE (KHA THI)';

  return {
    spec,
    downtime30dMin,
    downtimeYearMin,
    allowed7MinIncidents,
    durability,
    conflicts,
    warnings,
    verdict,
  };
}

function printEvaluation(r) {
  const s = r.spec;
  console.log(&#96;&#92;n=== &#36;{s.name} ===&#96;);
  console.log(
    &#96;Ho so: DAU=&#36;{s.dau.toLocaleString('en-US')} | dinh dong thoi=&#36;{s.peakConcurrency} | &#96; +
    &#96;khu vuc=&#36;{s.regions} | doi=&#36;{s.teamSize} nguoi | ngan sach=&#36;&#36;{s.budgetMonthlyUsd}/thang | han=&#36;{s.timelineWeeks} tuan&#96;
  );
  console.log(
    &#96;Muc tieu: SLO=&#36;{s.sloPercent}% | doc p99&lt;=&#36;{s.coreReadP99Ms}ms | &#96; +
    &#96;RPO=&#36;{s.rpoMinutes} phut | RTO=&#36;{s.rtoMinutes} phut&#96; +
    (s.syncAiP99Ms !== null ? &#96; | AI dong bo p99&lt;=&#36;{s.syncAiP99Ms}ms&#96; : ' | AI: stream/async')
  );
  console.log(&#96;  1. Ngan sach chet 30 ngay : &#36;{formatDuration(r.downtime30dMin)}&#96;);
  console.log(&#96;  2. Ngan sach chet 1 nam   : &#36;{formatDuration(r.downtimeYearMin)}&#96;);
  console.log(
    &#96;  3. So su co 7 phut toi da : &#36;{r.allowed7MinIncidents.toFixed(2)} lan/thang &#96; +
    &#96;(tham chieu su co 502 ~7 phut tren cuongthai.com)&#96;
  );
  console.log(&#96;  4. Goi y do ben du lieu   : &#36;{r.durability.tier} -&gt; &#36;{r.durability.infraHint}&#96;);
  console.log(&#96;  -&gt; KET LUAN               : &#36;{r.verdict}&#96;);
  for (const c of r.conflicts) console.log(&#96;     [XUNG DOT] &#36;{c}&#96;);
  for (const w of r.warnings) console.log(&#96;     [CANH BAO] &#36;{w}&#96;);
}

const hasEnv = Boolean(process.env.SLO_PERCENT);
const specs = hasEnv
  ? [{
      name: 'Ho so tuy chinh (tu bien moi truong)',
      dau: Number(process.env.DAU ?? 5000),
      peakConcurrency: Number(process.env.PEAK_CONCURRENCY ?? 300),
      regions: Number(process.env.REGIONS ?? 1),
      teamSize: Number(process.env.TEAM_SIZE ?? 2),
      budgetMonthlyUsd: Number(process.env.BUDGET_USD ?? 25),
      timelineWeeks: Number(process.env.TIMELINE_WEEKS ?? 10),
      sloPercent: Number(process.env.SLO_PERCENT),
      coreReadP99Ms: Number(process.env.CORE_READ_P99_MS ?? 250),
      rpoMinutes: Number(process.env.RPO_MINUTES ?? 15),
      rtoMinutes: Number(process.env.RTO_MINUTES ?? 60),
      syncAiP99Ms: process.env.SYNC_AI_P99_MS ? Number(process.env.SYNC_AI_P99_MS) : null,
    }]
  : [
      {
        name: 'Ho so 1: Do an SWP391 LabFlow (1 truong FPTU, 10 tuan)',
        dau: 2000, peakConcurrency: 150, regions: 1, teamSize: 4,
        budgetMonthlyUsd: 20, timelineWeeks: 10,
        sloPercent: 99.5, coreReadP99Ms: 300, rpoMinutes: 1440, rtoMinutes: 120, syncAiP99Ms: null,
      },
      {
        name: 'Ho so 2: Web tu van hanh kieu cuongthai.com (1 nguoi, 1 VPS 6 GB + R2)',
        dau: 5000, peakConcurrency: 200, regions: 1, teamSize: 1,
        budgetMonthlyUsd: 35, timelineWeeks: 16,
        sloPercent: 99.9, coreReadP99Ms: 250, rpoMinutes: 15, rtoMinutes: 30, syncAiP99Ms: null,
      },
      {
        name: 'Ho so 3: Yeu cau mo ho "nhu Google" nhung ngan sach sinh vien (Bay hay gap)',
        dau: 10000, peakConcurrency: 500, regions: 2, teamSize: 2,
        budgetMonthlyUsd: 30, timelineWeeks: 8,
        sloPercent: 99.99, coreReadP99Ms: 100, rpoMinutes: 0, rtoMinutes: 1, syncAiP99Ms: 500,
      },
    ];

console.log('BO KIEM TRA KHA THI YEU CAU, SLO &amp; RANG BUOC (Node ' + process.version + ')');
console.log('Luu y: Cac nguong chi phi ($10/$35/$120/$200) la moc minh hoa de phat hien xung dot som.');
for (const sp of specs) printEvaluation(evaluateRequirements(sp));</code></pre>

<p>Run the default three-profile check:</p>
<div class="out">BO KIEM TRA KHA THI YEU CAU, SLO &amp; RANG BUOC (Node v26.8.1)
Luu y: Cac nguong chi phi ($10/$35/$120/$200) la moc minh hoa de phat hien xung dot som.

=== Ho so 1: Do an SWP391 LabFlow (1 truong FPTU, 10 tuan) ===
Ho so: DAU=2,000 | dinh dong thoi=150 | khu vuc=1 | doi=4 nguoi | ngan sach=$20/thang | han=10 tuan
Muc tieu: SLO=99.5% | doc p99&lt;=300ms | RPO=1440 phut | RTO=120 phut | AI: stream/async
  1. Ngan sach chet 30 ngay : 216.0 phut (3.60 gio)
  2. Ngan sach chet 1 nam   : 2628.0 phut (43.80 gio)
  3. So su co 7 phut toi da : 30.86 lan/thang (tham chieu su co 502 ~7 phut tren cuongthai.com)
  4. Goi y do ben du lieu   : Daily Snapshot Backup -&gt; pg_dump theo lich hang ngay day len R2 + kiem thu khoi phuc dinh ky
  -&gt; KET LUAN               : FEASIBLE (KHA THI)

=== Ho so 2: Web tu van hanh kieu cuongthai.com (1 nguoi, 1 VPS 6 GB + R2) ===
Ho so: DAU=5,000 | dinh dong thoi=200 | khu vuc=1 | doi=1 nguoi | ngan sach=$35/thang | han=16 tuan
Muc tieu: SLO=99.9% | doc p99&lt;=250ms | RPO=15 phut | RTO=30 phut | AI: stream/async
  1. Ngan sach chet 30 ngay : 43.20 phut (2592 giay)
  2. Ngan sach chet 1 nam   : 525.6 phut (8.76 gio)
  3. So su co 7 phut toi da : 6.17 lan/thang (tham chieu su co 502 ~7 phut tren cuongthai.com)
  4. Goi y do ben du lieu   : Point-in-Time Recovery (PITR) -&gt; PostgreSQL sao luu goc + day WAL lien tuc len R2/S3 (khong can multi-node sync)
  -&gt; KET LUAN               : FEASIBLE (KHA THI)

=== Ho so 3: Yeu cau mo ho "nhu Google" nhung ngan sach sinh vien (Bay hay gap) ===
Ho so: DAU=10,000 | dinh dong thoi=500 | khu vuc=2 | doi=2 nguoi | ngan sach=$30/thang | han=8 tuan
Muc tieu: SLO=99.99% | doc p99&lt;=100ms | RPO=0 phut | RTO=1 phut | AI dong bo p99&lt;=500ms
  1. Ngan sach chet 30 ngay : 4.32 phut (259 giay)
  2. Ngan sach chet 1 nam   : 52.56 phut (3154 giay)
  3. So su co 7 phut toi da : 0.62 lan/thang (tham chieu su co 502 ~7 phut tren cuongthai.com)
  4. Goi y do ben du lieu   : Zero-loss (Synchronous Replication) -&gt; It nhat 2 nut CSDL dong bo (primary + sync standby) + tu dong chuyen mach (failover)
  -&gt; KET LUAN               : CONFLICT (CAN CHOT LAI YEU CAU)
     [XUNG DOT] SLO 99.99% chi cho phep chet 4.32 phut/thang, nhung ngan sach $30/thang va doi 2 nguoi KHONG du van hanh HA multi-AZ + truc on-call 24/7.
     [XUNG DOT] RPO=0 phut / RTO=1 phut doi hoi muc "Zero-loss (Synchronous Replication)" (uoc tinh toi thieu ~$120/thang), vuot ngan sach $30/thang.
     [XUNG DOT] Nguoi dung o 2 khu vuc xa nhau nhung doi doc dong p99 &lt;= 100ms chi voi $30/thang: RTT xuyen luc dia tu 1 VPS duy nhat da vuot nguong vat ly.
     [XUNG DOT] Dat p99 &lt;= 500ms cho tac vu AI dong bo la bat kha thi: LLM can nhieu giay de sinh du cau tra loi (va Cloudflare cat request qua ~100-125s loi 524). Phai doi sang SLO TTFT (stream) hoac hang doi bat dong bo (202).
     [CANH BAO] Muc ben du lieu "Zero-loss (Synchronous Replication)" thuong can it nhat 3 nguoi van hanh; doi 2 nguoi de gap rui ro cau hinh sai failover.
     [CANH BAO] Thoi han 8 tuan ma theo duoi SLO 99.99% de lam doi sa lay vao ha tang, tre tinh nang cot loi.</div>

<p>Now test a realistic negotiation via environment variables — dropping from an impossible <code>99.99% / RPO=0</code> to <code>SLO_PERCENT=99.95 RPO_MINUTES=5 RTO_MINUTES=20 BUDGET_USD=40 TEAM_SIZE=2 REGIONS=1 node chay/sysd-0-2-yeu-cau/01-kiem-tra-yeu-cau-va-slo.mjs</code>:</p>

<div class="out">BO KIEM TRA KHA THI YEU CAU, SLO &amp; RANG BUOC (Node v26.8.1)
Luu y: Cac nguong chi phi ($10/$35/$120/$200) la moc minh hoa de phat hien xung dot som.

=== Ho so tuy chinh (tu bien moi truong) ===
Ho so: DAU=5,000 | dinh dong thoi=300 | khu vuc=1 | doi=2 nguoi | ngan sach=$40/thang | han=10 tuan
Muc tieu: SLO=99.95% | doc p99&lt;=250ms | RPO=5 phut | RTO=20 phut | AI: stream/async
  1. Ngan sach chet 30 ngay : 21.60 phut (1296 giay)
  2. Ngan sach chet 1 nam   : 262.8 phut (4.38 gio)
  3. So su co 7 phut toi da : 3.09 lan/thang (tham chieu su co 502 ~7 phut tren cuongthai.com)
  4. Goi y do ben du lieu   : Point-in-Time Recovery (PITR) -&gt; PostgreSQL sao luu goc + day WAL lien tuc len R2/S3 (khong can multi-node sync)
  -&gt; KET LUAN               : FEASIBLE WITH RISKS
     [CANH BAO] Thoi han 10 tuan ma theo duoi SLO 99.95% de lam doi sa lay vao ha tang, tre tinh nang cot loi.</div>

<p>Look how much sharper that conversation becomes: instead of arguing vaguely ("99.99% feels too hard"), you hand the stakeholder hard trade-offs: <em>"At $40/month and 2 engineers, PITR with RPO = 5 min works cleanly, but chasing 99.95% inside a 10-week deadline risks delaying core booking features — should we agree on 99.9% (43.2 min/month) for launch?"</em></p>

<h3>4. Unspoken requirements — where real systems actually break</h3>

<p>Clients and product managers almost always describe the <strong>happy path</strong>. They rarely write down what happens when Wi-Fi drops, a worker freezes, an AI model ignores token limits, or a malicious user edits an ID in the URL. Those are <strong>unspoken (implicit) requirements</strong> — and seniors earn their pay by surfacing all six categories before writing code:</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Security, authorization &amp; tenant isolation</div><div class="lz-nsub">Every read/write must verify role and ownership (e.g., a student from University A can never read or cancel University B's bookings).</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Idempotency &amp; duplicate protection</div><div class="lz-nsub">Mobile networks drop responses; users double-click "Submit". Mutations must handle safe retries without double bookings or double charges.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Observability &amp; audit trails</div><div class="lz-nsub">Structured logs with request IDs, SLI metrics (latency percentiles + error codes), and an immutable audit trail of who changed what and when.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Cost guardrails, quotas &amp; cleanup</div><div class="lz-nsub">Rate limits per user/IP, upload size caps, orphan file cleanup, disk cleanup crons, and hard daily spending limits for external APIs/LLMs.</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Partial failure &amp; stuck-task recovery</div><div class="lz-nsub">Timeouts on every network hop, graceful degradation when a dependency fails, and lease + heartbeat expiration when background workers crash mid-job.</div></div></div>
  <div class="lz-node"><span class="lz-badge">6</span><div class="lz-nbody"><div class="lz-ntitle">Safe deployability, rollback &amp; data lifecycle</div><div class="lz-nsub">Backward-compatible DB migrations, post-deploy smoke tests, sandbox isolation from production, and privacy/retention rules for user data deletion.</div></div></div>
</div>

<div class="note-ct"><p><strong>Two unspoken requirements learned the hard way on <code>cuongthai.com</code> and CT Work:</strong></p>
<ul>
  <li><strong>Stuck-task recovery (CT Work lease + heartbeat):</strong> the spoken requirement was simple — <em>"let an AI agent claim a project task and work on it."</em> The unspoken requirement was: <em>"what if the agent crashes or hangs halfway through?"</em> Without a safeguard, the task stays <code>IN_PROGRESS</code> forever and nobody notices. CT Work solved it by giving every claimed task a time-limited <strong>lease</strong> renewed via <strong>heartbeats</strong>, plus a <strong>60-second scanner</strong> that automatically marks expired leases <code>BLOCKED</code> and alerts the human owner.</li>
  <li><strong>Unspoken input &amp; cost boundaries (PDF &amp; LLM tokens):</strong> the spoken requirement was <em>"let students ask AI about PDF files."</em> Reality revealed two hidden requirements: (a) none of the gateway models accepted raw PDF binaries, so the backend had to extract plain text first (losing tables/images — a product trade-off you must clarify upfront!), and (b) one tested model ignored <code>max_tokens</code> and output dozens of times the requested length, while GPT models billed hidden <code>reasoning_tokens</code> — proving that spending caps must live <strong>outside</strong> the model.</li>
</ul></div>

<p><strong>Run it yourself — Demo 2 (Real SLI tail latency &amp; unspoken lease/heartbeat recovery on <code>node:sqlite</code>):</strong> Both parts below execute for real inside Node's built-in <code>node:sqlite</code> (<code>DatabaseSync</code> — available without flags since Node 22.13 / 23.4; zero external packages). Part A seeds 20,000 multi-tenant booking rows and measures real query times to show how a tiny 2% unindexed query keeps <code>avg</code> and <code>p95</code> looking spotless while blowing <code>p99</code> and failing the 99% SLO. Part B implements the exact CT Work lease + heartbeat + 60-second scanner contract and verifies that a crashed "zombie" agent waking up late cannot corrupt a <code>BLOCKED</code> task:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sysd-0-2-yeu-cau/02-do-sli-phan-vi-va-lease.mjs</span>
<span class="tok-comment">// Real runnable demo using built-in node:sqlite (DatabaseSync, zero external packages):</span>
<span class="tok-comment">//   Part A: Measure SLI &amp; tail latency (p50/p95/p99) when 2% of queries miss an index.</span>
<span class="tok-comment">//   Part B: Enforce an unspoken requirement (lease + heartbeat + 60s scanner, CT Work style).</span>
<span class="tok-comment">// Run: node chay/sysd-0-2-yeu-cau/02-do-sli-phan-vi-va-lease.mjs</span>

import { DatabaseSync } from 'node:sqlite';
import { performance } from 'node:perf_hooks';

function percentile(sorted, p) {
  const idx = Math.min(sorted.length - 1, Math.ceil((p / 100) * sorted.length) - 1);
  return sorted[idx];
}

<span class="tok-comment">// ============================================================================</span>
<span class="tok-comment">// PART A: MEASURE SLI &amp; TAIL LATENCY (p99) ON REAL DATA IN node:sqlite</span>
<span class="tok-comment">// ============================================================================</span>
const db = new DatabaseSync(':memory:');
db.exec(&#96;
  CREATE TABLE bookings (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    tenant_id TEXT NOT NULL,
    room_code TEXT NOT NULL,
    slot_key TEXT NOT NULL,
    student_code TEXT NOT NULL,
    note TEXT NOT NULL
  );
  CREATE INDEX idx_bookings_tenant_room ON bookings(tenant_id, room_code, slot_key);
&#96;);

<span class="tok-comment">// Seed 20,000 multi-tenant lab booking rows</span>
const insertBooking = db.prepare(
  'INSERT INTO bookings (tenant_id, room_code, slot_key, student_code, note) VALUES (?, ?, ?, ?, ?)'
);
db.exec('BEGIN');
for (let i = 1; i &lt;= 20_000; i++) {
  const tenant = &#96;uni_&#36;{(i % 5) + 1}&#96;;
  const room = &#96;LAB-&#36;{100 + (i % 40)}&#96;;
  const slot = &#96;2026-12-&#36;{String((i % 28) + 1).padStart(2, '0')}T08:00&#96;;
  const student = &#96;SE&#36;{180000 + i}&#96;;
  const note = i % 50 === 0 ? 'urgent-hardware-check-oscilloscope' : 'normal-lab-session-practice';
  insertBooking.run(tenant, room, slot, student, note);
}
db.exec('COMMIT');

const fastStmt = db.prepare(
  'SELECT id, student_code FROM bookings WHERE tenant_id = ? AND room_code = ? AND slot_key = ? LIMIT 10'
);
const slowUnindexedStmt = db.prepare(
  "SELECT COUNT(*) AS cnt FROM bookings WHERE note LIKE '%oscilloscope%' AND student_code LIKE '%9%'"
);

<span class="tok-comment">// Warm up SQLite page cache before timing</span>
fastStmt.all('uni_1', 'LAB-101', '2026-12-01T08:00');
slowUnindexedStmt.get();

const TOTAL_REQUESTS = 400;
const SLO_LATENCY_MS = 1.0; <span class="tok-comment">// SLI target: &gt;= 99% queries finish in &lt;= 1.0 ms (in-memory DB)</span>

function runWorkload(slowEveryN) {
  const latencies = [];
  let goodCount = 0;

  for (let i = 1; i &lt;= TOTAL_REQUESTS; i++) {
    const t0 = performance.now();
    if (slowEveryN &gt; 0 &amp;&amp; i % slowEveryN === 0) {
      slowUnindexedStmt.get();
    } else {
      const tenant = &#96;uni_&#36;{(i % 5) + 1}&#96;;
      const room = &#96;LAB-&#36;{100 + (i % 40)}&#96;;
      const slot = &#96;2026-12-&#36;{String((i % 28) + 1).padStart(2, '0')}T08:00&#96;;
      fastStmt.all(tenant, room, slot);
    }
    const elapsed = performance.now() - t0;
    latencies.push(elapsed);
    if (elapsed &lt;= SLO_LATENCY_MS) goodCount++;
  }

  const sorted = [...latencies].sort((a, b) =&gt; a - b);
  const avg = latencies.reduce((s, x) =&gt; s + x, 0) / latencies.length;
  const sli = (goodCount / TOTAL_REQUESTS) * 100;
  return {
    avg,
    p50: percentile(sorted, 50),
    p95: percentile(sorted, 95),
    p99: percentile(sorted, 99),
    max: sorted[sorted.length - 1],
    goodCount,
    sli,
    passed: sli &gt;= 99.0,
  };
}

const cleanRun = runWorkload(0);   <span class="tok-comment">// 100% indexed queries</span>
const tailRun = runWorkload(50);   <span class="tok-comment">// 2% full-table scan queries (8/400)</span>

console.log('=== PHAN A: DO SLI &amp; DUOI DO TRE TREN node:sqlite (20,000 dong, ' + TOTAL_REQUESTS + ' request/luot) ===');
console.log(&#96;Muc tieu SLO: &gt;= 99.0% request hoan thanh &lt;= &#36;{SLO_LATENCY_MS.toFixed(1)} ms&#96;);
for (const [label, r] of [
  ['Luot 1 (100% truy van dung chi muc tenant+room+slot)', cleanRun],
  ['Luot 2 (98% co chi muc + 2% dinh LIKE quet toan bang)', tailRun],
]) {
  console.log(&#96;&#92;n[&#36;{r.passed ? 'DAT SLO' : 'TRUOT SLO'}] &#36;{label}&#96;);
  console.log(
    &#96;  avg=&#36;{r.avg.toFixed(3)}ms | p50=&#36;{r.p50.toFixed(3)}ms | &#96; +
    &#96;p95=&#36;{r.p95.toFixed(3)}ms | p99=&#36;{r.p99.toFixed(3)}ms | max=&#36;{r.max.toFixed(3)}ms&#96;
  );
  console.log(&#96;  SLI (&lt;= &#36;{SLO_LATENCY_MS.toFixed(1)}ms): &#36;{r.goodCount}/&#36;{TOTAL_REQUESTS} (&#36;{r.sli.toFixed(2)}%)&#96;);
}

<span class="tok-comment">// ============================================================================</span>
<span class="tok-comment">// PART B: UNSPOKEN REQUIREMENT - LEASE + HEARTBEAT + 60s SCANNER (CT WORK)</span>
<span class="tok-comment">// ============================================================================</span>
db.exec(&#96;
  CREATE TABLE agent_tasks (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    owner_agent TEXT,
    status TEXT NOT NULL CHECK (status IN ('OPEN', 'IN_PROGRESS', 'DONE', 'BLOCKED')),
    lease_expires_at INTEGER,
    alert_note TEXT
  );
&#96;);

const LEASE_TTL_SEC = 60;
const insertTask = db.prepare(
  'INSERT INTO agent_tasks (id, title, owner_agent, status, lease_expires_at, alert_note) VALUES (?, ?, ?, ?, ?, ?)'
);
const claimTask = db.prepare(
  "UPDATE agent_tasks SET owner_agent = ?, status = 'IN_PROGRESS', lease_expires_at = ? WHERE id = ? AND status = 'OPEN'"
);
const heartbeatTask = db.prepare(
  "UPDATE agent_tasks SET lease_expires_at = ? WHERE id = ? AND owner_agent = ? AND status = 'IN_PROGRESS'"
);
const completeTask = db.prepare(
  "UPDATE agent_tasks SET status = 'DONE', lease_expires_at = NULL WHERE id = ? AND owner_agent = ? AND status = 'IN_PROGRESS' AND lease_expires_at &gt; ?"
);
const scanExpired = db.prepare(
  "UPDATE agent_tasks SET status = 'BLOCKED', alert_note = ? WHERE status = 'IN_PROGRESS' AND lease_expires_at &lt;= ?"
);

insertTask.run('TASK-101', 'Xuat bao cao lich lab thang 12', null, 'OPEN', null, null);
insertTask.run('TASK-102', 'Dong bo 500 cam bien nhiet do', null, 'OPEN', null, null);

console.log('&#92;n=== PHAN B: YEU CAU NGAM - LEASE + HEARTBEAT + BO QUET 60 GIAY ===');
<span class="tok-comment">// t = 0s: two agents claim two tasks, each with a 60s lease</span>
claimTask.run('agent-alpha', 0 + LEASE_TTL_SEC, 'TASK-101');
claimTask.run('agent-beta', 0 + LEASE_TTL_SEC, 'TASK-102');
console.log('t=000s: agent-alpha nhan TASK-101 (het han t=60s); agent-beta nhan TASK-102 (het han t=60s).');

<span class="tok-comment">// t = 40s: agent-alpha sends heartbeat (+60s -> t=100s); agent-beta crashes silently</span>
heartbeatTask.run(40 + LEASE_TTL_SEC, 'TASK-101', 'agent-alpha');
console.log('t=040s: agent-alpha gui heartbeat -&gt; gia han lease den t=100s. agent-beta IM LANG (chet giua chung).');

<span class="tok-comment">// t = 60s: periodic 60s scanner fires</span>
const expired = scanExpired.run('Lease het han tai t=60s - bao nguoi phu trach', 60);
console.log(&#96;t=060s: bo quet 60s chay -&gt; phat hien &#36;{expired.changes} viec het han lease -&gt; gan co BLOCKED.&#96;);

<span class="tok-comment">// t = 75s: agent-alpha finishes validly; zombie agent-beta wakes up late and tries to write DONE</span>
const alphaDone = completeTask.run('TASK-101', 'agent-alpha', 75);
const zombieAttempt = completeTask.run('TASK-102', 'agent-beta', 75);
console.log(&#96;t=075s: agent-alpha ghi DONE -&gt; changes=&#36;{alphaDone.changes} (hop le).&#96;);
console.log(&#96;t=075s: agent-beta (zombie) tinh day ghi DONE sau khi mat lease -&gt; changes=&#36;{zombieAttempt.changes} (BI CHAN).&#96;);

const finalRows = db.prepare('SELECT id, owner_agent, status, alert_note FROM agent_tasks ORDER BY id').all();
console.log('&#92;nTrang thai cuoi cung trong CSDL:');
for (const row of finalRows) {
  console.log(&#96;  &#36;{row.id} | owner=&#36;{row.owner_agent} | status=&#36;{row.status} | note=&#36;{row.alert_note ?? '-'}&#96;);
}

db.close();</code></pre>

<p>Real output measured on the authoring machine (macOS arm64, Node v26.8.1 — a single run; exact millisecond timings vary by CPU, while the gap between <code>avg</code> and <code>p99</code> and the lease state transitions stay the same):</p>

<div class="out">=== PHAN A: DO SLI &amp; DUOI DO TRE TREN node:sqlite (20,000 dong, 400 request/luot) ===
Muc tieu SLO: &gt;= 99.0% request hoan thanh &lt;= 1.0 ms

[DAT SLO] Luot 1 (100% truy van dung chi muc tenant+room+slot)
  avg=0.006ms | p50=0.005ms | p95=0.007ms | p99=0.011ms | max=0.157ms
  SLI (&lt;= 1.0ms): 400/400 (100.00%)

[TRUOT SLO] Luot 2 (98% co chi muc + 2% dinh LIKE quet toan bang)
  avg=0.040ms | p50=0.006ms | p95=0.011ms | p99=1.675ms | max=1.792ms
  SLI (&lt;= 1.0ms): 392/400 (98.00%)

=== PHAN B: YEU CAU NGAM - LEASE + HEARTBEAT + BO QUET 60 GIAY ===
t=000s: agent-alpha nhan TASK-101 (het han t=60s); agent-beta nhan TASK-102 (het han t=60s).
t=040s: agent-alpha gui heartbeat -&gt; gia han lease den t=100s. agent-beta IM LANG (chet giua chung).
t=060s: bo quet 60s chay -&gt; phat hien 1 viec het han lease -&gt; gan co BLOCKED.
t=075s: agent-alpha ghi DONE -&gt; changes=1 (hop le).
t=075s: agent-beta (zombie) tinh day ghi DONE sau khi mat lease -&gt; changes=0 (BI CHAN).

Trang thai cuoi cung trong CSDL:
  TASK-101 | owner=agent-alpha | status=DONE | note=-
  TASK-102 | owner=agent-beta | status=BLOCKED | note=Lease het han tai t=60s - bao nguoi phu trach</div>

<p>Read those two outputs closely! In <strong>Part A</strong>, even when only 8 out of 400 queries (2%) trigger an unindexed <code>LIKE '%oscilloscope%'</code> scan, the average latency is still a tiny <code>0.040ms</code> — 25× faster than the <code>1.0ms</code> budget — and even <code>p95</code> looks spotless at <code>0.011ms</code>. Yet <code>p99</code> jumps more than <strong>150×</strong> (from <code>0.011ms</code> to <code>1.675ms</code>) and the service <strong>fails its 99% SLO</strong> (<code>98.00%</code>). In <strong>Part B</strong>, the conditional <code>WHERE status = 'IN_PROGRESS' AND lease_expires_at &gt; ?</code> clause turns an unspoken reliability rule into a database-enforced invariant: once the 60-second scanner marks <code>TASK-102</code> as <code>BLOCKED</code>, the zombie agent's late write gets <code>changes=0</code> and cannot silently overwrite the incident alert.</p>

<p><strong>Production PostgreSQL note:</strong> SQLite runs in-process with file-level write locking and does not support <code>SELECT … FOR UPDATE SKIP LOCKED</code>. When scaling the exact same lease-claiming requirement to multiple Node.js or Spring Boot workers on PostgreSQL (covered deeply in Chapter 9), you claim the next open task atomically with <code>SKIP LOCKED</code> (illustrative PostgreSQL SQL — does not run in this local sandbox; equivalent state-guard behavior was verified in Demo 2 above):</p>

<pre><code class="language-sql"><span class="tok-comment">-- PostgreSQL production pattern: claim 1 OPEN task without two workers colliding</span>
<span class="tok-keyword">WITH</span> next_task <span class="tok-keyword">AS</span> (
  <span class="tok-keyword">SELECT</span> id
  <span class="tok-keyword">FROM</span> agent_tasks
  <span class="tok-keyword">WHERE</span> tenant_id = $1 <span class="tok-keyword">AND</span> status = <span class="tok-string">'OPEN'</span>
  <span class="tok-keyword">ORDER BY</span> created_at <span class="tok-keyword">ASC</span>
  <span class="tok-keyword">FOR UPDATE SKIP LOCKED</span>
  <span class="tok-keyword">LIMIT</span> 1
)
<span class="tok-keyword">UPDATE</span> agent_tasks
<span class="tok-keyword">SET</span> owner_agent = $2,
    status = <span class="tok-string">'IN_PROGRESS'</span>,
    lease_expires_at = <span class="tok-keyword">NOW</span>() + <span class="tok-keyword">INTERVAL</span> <span class="tok-string">'60 seconds'</span>
<span class="tok-keyword">FROM</span> next_task
<span class="tok-keyword">WHERE</span> agent_tasks.id = next_task.id
<span class="tok-keyword">RETURNING</span> agent_tasks.*;</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Trap — treating unspoken requirements as "polish we will add after finishing features."</strong> You cannot "bolt on" multi-tenant <code>tenant_id</code> isolation, idempotency keys, audit trails, or task leases the night before launch without rewriting half your schema and API contracts. Catching them in the Requirements One-Pager takes 30 minutes; retrofitting them after deployment takes weeks — or happens after an outage.</p></div>

<h3>5. What if…? And the attacker's view of missing requirements</h3>

<div class="callout warn"><p><strong>What if…?</strong> (1) <em>"What if your SWP391 lecturer or product manager suddenly expands the requirement from 1 university to 50 universities two weeks before release?"</em> Because you wrote down <code>non_goals_v1</code> and <code>revisit_trigger</code> in your signed spec, you do not panic-rewrite the database into shards — you show the documented trade-off: ship v1 cleanly on time with <code>tenant_id</code> already in the schema (cheap future-proofing), and schedule multi-campus scaling (PITR, read replicas, separate DB) as Phase 2. (2) <em>"What if a client insists on keeping a $20/month VPS budget while demanding 99.99% uptime and RPO = 0?"</em> Run Demo 1 in front of them: prove mathematically that 99.99% leaves only 4.32 minutes/month and RPO = 0 requires at least two synchronous database nodes, then offer concrete options — raise the budget, or accept 99.5%–99.9% with daily/PITR backups.</p></div>

<div class="callout danger"><p><strong>The attacker's view — how missing requirements turn into real exploits:</strong></p>
<ul>
  <li><strong>Missing authorization/tenant rules → IDOR (Insecure Direct Object Reference):</strong> the functional spec only says <em>"GET /api/bookings/:id returns booking details."</em> An attacker changes <code>id=1042</code> to <code>id=1043</code> and scrapes every student's schedule or cancels another campus's lab reservations. <strong>Defense:</strong> write explicit ownership + <code>tenant_id</code> checks into every query and test cross-tenant rejection automatically.</li>
  <li><strong>Missing quotas &amp; spending caps → Denial of Wallet &amp; Disk Exhaustion:</strong> the spec forgets upload limits, rate limits, and AI daily caps. One script uploads oversized files until the VPS disk hits 100% (crashing PostgreSQL) or fires thousands of AI prompts overnight to burn through your API credit card. <strong>Defense:</strong> enforce upload caps, per-user/IP rate limits, zero-egress R2 storage, and two-tier daily AI caps (soft cap + hard cap, with background AI jobs OFF by default).</li>
  <li><strong>Missing timeouts &amp; async boundaries → Slow-endpoint amplification:</strong> the spec leaves heavy PDF/report or AI work synchronous with no timeout. An attacker opens a few dozen concurrent requests that tie up every database connection or Node worker, causing legitimate users to hit <code>502</code>/<code>504</code>/<code>524</code>. <strong>Defense:</strong> split slow work to <code>202 Accepted</code> + queues, enforce timeouts at nginx and PostgreSQL levels, and shed overload fast.</li>
</ul>
<p>You will explore systematic security threat modeling in <a href="/courses/threat-modeling">Threat Modeling &amp; Secure Design</a>, legal data-protection rules in <a href="/courses/privacy-data-law">Privacy &amp; Data Protection Law</a>, and production on-call playbooks in <a href="/courses/incident-response">Incident Response &amp; SRE On-call</a>.</p></div>

<h3>6. A 4-step workflow to turn any vague idea into a signable spec</h3>
<p>Use this repeatable checklist in <a href="/courses/system-design/learn?lessonSlug=sysd-0-3-lab">Lab 0</a>, every case study from Chapters 4–11, and the <a href="/courses/system-design/learn?lessonSlug=sysd-13-1-yeu-cau">Chapter 13 LabFlow capstone</a>:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Freeze FR + Non-Goals</span><span class="lz-d">Write 3–5 concrete functional stories and at least 3 explicit Non-Goals so scope cannot creep silently.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Quantify Who / How many / Where</span><span class="lz-d">Record DAU, peak concurrency window, client network reality, and user geography.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Set NFRs &amp; run the feasibility check</span><span class="lz-d">Assign p99/TTFT per flow, availability SLO, RPO/RTO per data tier, and run <code>01-kiem-tra-yeu-cau-va-slo.mjs</code> against budget, team, and deadline.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Attach the 6 unspoken guardrails</span><span class="lz-d">Verify tenant auth, idempotency, observability, cost caps, lease/timeouts, and backup-restore testing before drawing C4.</span></div>
</div>

<h3>How companies do this in practice</h3>
<ul>
  <li><strong>Requirements review before architecture review:</strong> mature teams put a 1-page Problem, Goals, Non-Goals, SLOs, and Constraints section at the very top of every Design Doc (which you will write in full in <a href="/courses/system-design/learn?lessonSlug=sysd-12-1-design-doc">Lesson 12.1</a>). If reviewers disagree on the requirements, nobody wastes time debating Redis vs Kafka yet.</li>
  <li><strong>Negotiating SLOs with error budgets:</strong> instead of engineering blindly promising 99.99% or product demanding zero downtime while shipping 10 times a day, both sides agree on an SLO (e.g., 99.9% = 43.2 min/month). When the error budget runs out, new feature work pauses so the team fixes reliability first (as codified in the Google SRE book).</li>
  <li><strong>Documenting revisit triggers alongside constraints:</strong> choosing a monolith on one server is praised — not penalized — when you explicitly state the budget/team constraint and the exact metric that triggers the next upgrade (e.g., "split PostgreSQL off the VPS when sustained CPU &gt; 70% or DB size &gt; 50 GB").</li>
  <li><strong>Mandatory launch readiness checklists (PRR):</strong> before going live, outsourcing teams (like FPT Software client projects) and product teams alike audit the unspoken list: backup restore proof, rate limits, secret isolation, log retention, and rollback plan.</li>
</ul>

<h3>What interviewers will ask</h3>
<ul>
  <li><strong>[Intern / Fresher] "What is the difference between Functional and Non-Functional requirements? Give a concrete example for a lab booking system."</strong><br>
  <em>Sample answer:</em> "Functional requirements describe <em>what</em> the system does for users — for example, a student can search open lab slots and book a room. Non-functional requirements describe <em>how well</em> it must perform and behave under real conditions — for example, booking reads stay under p99 = 300 ms, no two students can ever double-book the same slot (strong consistency), availability targets 99.5% over 30 days, and bookings survive a disk crash with RPO ≤ 24 hours."<br>
  <em>Follow-up "why?":</em> "Why include a Non-Goals section if nobody asked for it?" → It protects engineering time from hidden scope creep and clarifies what assumptions you are intentionally deferring to later phases.<br>
  <em>Common mistake:</em> Writing vague adjectives ("fast, secure, scalable") instead of measurable thresholds tied to specific flows.</li>

  <li><strong>[Intern / Fresher → 1 year] "How are Availability and Durability different, and what do RPO and RTO mean?"</strong><br>
  <em>Sample answer:</em> "Availability is the percentage of time or requests the service handles successfully (like a shop's opening hours). Durability is whether committed data survives hardware failure without loss (like a fireproof safe — measured by storage durability probability and RPO during disasters). RPO and RTO are the pair of Disaster Recovery metrics: RPO caps the maximum minutes of recent writes you can afford to lose (tied to Durability), while RTO caps the maximum downtime allowed to bring the system back online after a failure (eating directly into Availability)."<br>
  <em>Follow-up "why?":</em> "Why not set RPO = 0 for every table in the database?" → RPO = 0 requires synchronous replication across multiple nodes, which increases write latency and infrastructure cost; ephemeral caches or low-risk logs do not need that expense, whereas payment ledgers do.<br>
  <em>Common mistake:</em> Saying "we have 99.9% uptime so we don't lose data" — uptime says nothing about backups or disk corruption.</li>

  <li><strong>[1–2 years] "A product manager wants 99.99% availability and p99 &lt; 100 ms for users in both Vietnam and the US, on a $30/month budget with 2 developers in 8 weeks. How do you respond?"</strong><br>
  <em>Sample answer:</em> "I would surface the three hard conflicts immediately with numbers instead of saying 'yes' and failing quietly. First, 99.99% leaves only 4.32 minutes of downtime per month — impossible to guarantee on a $30 single VPS with 2 devs and no 24/7 on-call. Second, serving dynamic writes under 100 ms from one region to both Vietnam and the US violates physical network RTT across the Pacific. Third, 8 weeks requires focusing on core features. I would propose concrete trade-offs: launch in one primary region with 99.5%–99.9% SLO and CDN caching for static content, or increase budget and timeline if multi-region HA is truly required."<br>
  <em>Follow-up "why?":</em> "What if they still insist on faster page loads in the US on the same budget?" → Serve static assets and public catalog reads through a global CDN edge cache (cutting perceived read latency cheaply) while keeping dynamic writes honest about cross-region RTT.<br>
  <em>Common mistake:</em> Blindly accepting contradictory requirements or saying "impossible" without offering a phased alternative.</li>

  <li><strong>[3+ years] "Why do systems that pass every functional test still suffer outages or security incidents in week one of production? Which unspoken requirements do you hunt for first?"</strong><br>
  <em>Sample answer:</em> "Functional tests usually exercise the happy path under light load. Week-one outages come from unspoken operational and adversarial realities: missing tenant/ownership checks (IDOR), duplicate submissions on flaky networks (missing idempotency), unbounded uploads or AI token loops (Denial of Wallet / disk full), unindexed tail queries that blow p99 while average latency looks fine, and background tasks stuck forever when a worker crashes (missing leases and heartbeats). I audit those six guardrails during design review before schema freeze."<br>
  <em>Follow-up "why?":</em> "How do you prove an unspoken requirement like backup durability actually holds?" → Schedule periodic automated restore drills into a sandbox database and verify row counts and application smoke tests — an untested backup is an assumption, not a guarantee.<br>
  <em>Common mistake:</em> Listing only functional edge cases while forgetting cost guardrails, operational recovery, and abuse scenarios.</li>
</ul>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
  <li><strong>Run the feasibility checker and trigger conflicts:</strong> execute <code>node chay/sysd-0-2-yeu-cau/01-kiem-tra-yeu-cau-va-slo.mjs</code> and inspect why Profile 1 and Profile 2 pass while Profile 3 fails with 4 conflicts. Then test your own project constraints via environment variables: <code>SLO_PERCENT=99.9 RPO_MINUTES=15 RTO_MINUTES=30 BUDGET_USD=15 TEAM_SIZE=1 REGIONS=1 node chay/sysd-0-2-yeu-cau/01-kiem-tra-yeu-cau-va-slo.mjs</code> and note which budget/warning rules fire.</li>
  <li><strong>Add a new conflict rule to Demo 1:</strong> open <code>chay/sysd-0-2-yeu-cau/01-kiem-tra-yeu-cau-va-slo.mjs</code> and add rule #6 inside <code>evaluateRequirements</code>: if <code>spec.rtoMinutes &lt; 10</code> while <code>spec.budgetMonthlyUsd &lt; 80</code>, push a <code>[XUNG DOT]</code> explaining that recovering in under 10 minutes requires a warm standby with automated failover, not manual VPS restore. Re-run with <code>SLO_PERCENT=99.9 RPO_MINUTES=15 RTO_MINUTES=5 BUDGET_USD=35 node chay/sysd-0-2-yeu-cau/01-kiem-tra-yeu-cau-va-slo.mjs</code> to confirm your rule catches it.</li>
  <li><strong>Experiment with tail latency and leases in Demo 2:</strong> run <code>node chay/sysd-0-2-yeu-cau/02-do-sli-phan-vi-va-lease.mjs</code>. Then modify <code>runWorkload(50)</code> to <code>runWorkload(200)</code> (only 0.5% slow queries = 2/400) and run again — watch how <code>SLI</code> climbs to <code>99.50%</code> and flips to <code>[DAT SLO]</code> even though <code>max</code> stays high! Also test the rule <strong>heartbeat interval &lt; <code>LEASE_TTL_SEC</code></strong> in Part B: lower <code>LEASE_TTL_SEC</code> to <code>30</code>, move <code>agent-alpha</code>'s heartbeat to <code>t=20s</code> (extending its lease to <code>t=50s</code>), change the <code>scanExpired</code> timestamp to <code>35</code> (so only silent <code>agent-beta</code> is marked <code>BLOCKED</code> at <code>t=35s</code>), and have <code>agent-alpha</code> call <code>completeTask</code> at <code>t=45s</code> (or send a second heartbeat at <code>t=48s</code> extending its lease to <code>t=78s</code> before completing at <code>t=75s</code>, since <code>completeTask</code> requires <code>lease_expires_at &gt; t</code>) — observe why keeping the heartbeat at <code>t=40s</code> (&gt; <code>30s</code> TTL) or completing past <code>t=50s</code> would wrongly expire even the healthy worker.</li>
  <li><strong>Draft your capstone Requirements One-Pager:</strong> copy the YAML template from Section 1 into <code>docs/requirements/my-capstone-v1.yaml</code> for the project you picked in Section 0 (LabFlow AI or one of the 5 variants), filling in at least 4 FRs, 3 Non-Goals, DAU/peak concurrency, per-flow p99/TTFT, SLO, RPO/RTO, budget/team/timeline constraints, and 4 unspoken guardrails.</li>
</ol>
<p><strong>Done when:</strong> you have (1) your updated <code>01-kiem-tra-yeu-cau-va-slo.mjs</code> catching the <code>RTO &lt; 10 min</code> low-budget conflict, (2) observed output from <code>02-do-sli-phan-vi-va-lease.mjs</code> showing the 0.5% vs 2% SLI flip and lease zombie block, and (3) a saved 1-page YAML requirements spec ready to feed into <a href="/courses/system-design/learn?lessonSlug=sysd-0-3-lab">Lab 0</a>.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Functional Requirement (FR)</span><span class="v">A specific behavior or feature the system must perform for its users (the "what").</span></div>
  <div class="kv"><span class="k">Non-Functional Requirement (NFR)</span><span class="v">A measurable quality constraint such as p99 latency, availability, durability, security, or cost (the "how well").</span></div>
  <div class="kv"><span class="k">Non-Goals</span><span class="v">Explicitly documented features and scales that the current design refuses to support, preventing scope creep.</span></div>
  <div class="kv"><span class="k">SLI / SLO / SLA</span><span class="v">SLI is the measured metric, SLO is the internal target over a time window, and SLA is the external contract with penalties.</span></div>
  <div class="kv"><span class="k">Tail Latency (p99) &amp; TTFT</span><span class="v">p99 is the response time exceeded by only 1% of requests; TTFT is the time until the first streamed AI token reaches the user.</span></div>
  <div class="kv"><span class="k">Durability &amp; Disaster Recovery (RPO / RTO)</span><span class="v">Durability keeps committed data intact across failures; in Disaster Recovery, RPO caps acceptable data loss in minutes (tied to Durability) while RTO caps recovery downtime (tied to Availability).</span></div>
  <div class="kv"><span class="k">Constraints &amp; Revisit Trigger</span><span class="v">Hard limits on money, team, and timeline paired with the exact metric that tells you when to upgrade the architecture.</span></div>
  <div class="kv"><span class="k">Unspoken Requirements</span><span class="v">Critical operational and security rules stakeholders omit (tenant isolation, idempotency, quotas, leases, rollbacks).</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>Never draw architecture boxes from a vague sentence: lock down <strong>Functional Requirements</strong>, explicit <strong>Non-Goals</strong>, and a concrete <strong>Who / How many / Where</strong> profile (separating total accounts, DAU, and peak concurrency).</li>
  <li>Assign latency SLOs per workflow (<code>p99</code> for reads/writes, <strong>TTFT</strong> for streaming AI, <code>202 Accepted</code> for long jobs) — averages and even <code>p95</code> hide a 2% unindexed query that breaks your 99% SLO.</li>
  <li>Every extra "9" of availability cuts monthly downtime budget by 10× (<code>99.9%</code> = 43.2 min; <code>99.99%</code> = 4.32 min — smaller than one 7-minute 502 outage) and multiplies operational complexity.</li>
  <li>Never confuse <strong>Availability</strong> (shop open hours) with <strong>Durability</strong> (fireproof safe): pair each data tier with Disaster Recovery targets — <strong>RPO</strong> (acceptable data loss, tied to Durability) and <strong>RTO</strong> (recovery downtime, tied to Availability) — so you pay for PITR or sync replication only where data value justifies it.</li>
  <li>Treat <strong>budget, team, and timeline</strong> as first-class architecture inputs, validate targets with a feasibility check before coding, and always write down a quantitative <strong>revisit trigger</strong>.</li>
  <li>Surface the 6 groups of <strong>unspoken requirements</strong> upfront (tenant auth, idempotency, observability, cost caps, lease/heartbeat recovery, safe deploys) — next up, put your entire Section 0 toolbox and requirements sheet to work in <a href="/courses/system-design/learn?lessonSlug=sysd-0-3-lab">Lab 0</a> and then move into real measurements in <a href="/courses/system-design/learn?lessonSlug=sysd-1-1-uoc-luong">Chapter 1</a>.</li>
</ul>

<a class="link-card" href="https://sre.google/sre-book/table-of-contents/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Google Site Reliability Engineering (SRE Book)</span><span class="lc-sub">Free official book covering Service Level Indicators (SLIs), Objectives (SLOs), Agreements (SLAs), and managing reliability with error budgets.</span></span>
</a>
<a class="link-card" href="https://github.com/donnemartin/system-design-primer" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">System Design Primer (GitHub)</span><span class="lc-sub">Widely referenced open guide to scoping requirements, constraints, trade-offs, and back-of-the-envelope calculations before drawing components.</span></span>
</a>
<a class="link-card" href="https://aws.amazon.com/builders-library/" target="_blank" rel="noopener">
  <span class="lc-ico">🏗️</span>
  <span class="lc-body"><span class="lc-title">Amazon Builders' Library</span><span class="lc-sub">Engineering essays on timeouts, retries, load shedding, and designing systems around real failure modes and unspoken operational requirements.</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/" target="_blank" rel="noopener">
  <span class="lc-ico">🐘</span>
  <span class="lc-body"><span class="lc-title">PostgreSQL Official Documentation</span><span class="lc-sub">Authoritative reference on backups, continuous WAL archiving (Point-in-Time Recovery), replication durability, and row locking (<code>SKIP LOCKED</code>).</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">🟢</span>
  <span class="lc-body"><span class="lc-title">Node.js Official API Documentation</span><span class="lc-sub">Reference for built-in <code>node:sqlite</code> (<code>DatabaseSync</code>) and <code>node:perf_hooks</code> used to measure real SLI percentiles in Demo 2.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Mục 0 · Bài 0.2 · Yêu cầu &amp; SLO</span>
<h2>Biến ý tưởng mơ hồ thành bản hợp đồng kỹ thuật: yêu cầu chức năng, phi chức năng, SLO và ràng buộc</h2>
<p class="lead">Gần như mọi bài toán thiết kế hệ thống ngoài đời đều mở đầu bằng một câu không thể code nổi: "Làm giúp anh hệ thống đặt phòng lab và mượn thiết bị — nhớ làm cho nhanh, không bao giờ sập và không được mất dữ liệu." Nếu nghe xong mà nhảy thẳng sang vẽ cơ sở dữ liệu với cache, bạn đang đoán mò. Học xong bài này, bạn sẽ biết cách biến mọi ý tưởng mơ hồ thành một bản đặc tả kỹ thuật kiểm chứng được: phạm vi chức năng kèm phi mục tiêu rõ ràng, chân dung tải người dùng có số (ai, bao nhiêu, ở đâu), chỉ tiêu phi chức năng đo được (độ trễ p99, tính sẵn sàng SLO, độ bền dữ liệu &amp; khôi phục thảm hoạ RPO/RTO), ràng buộc thực tế (tiền, đội, thời gian) và những yêu cầu không nói ra — nơi phần lớn hệ thống ngoài đời âm thầm vỡ.</p>

<p>Hãy hình dung chủ một quán ăn nhờ kiến trúc sư thiết kế bếp: <em>"Anh thiết kế cho em cái bếp nấu thật nhanh, đông khách mấy cũng không rối."</em> Chẳng kiến trúc sư tử tế nào đặt viên gạch đầu tiên khi chưa chốt năm chuyện: (1) thực đơn bán món gì và <strong>không</strong> bán món gì (chỉ phở ăn tại chỗ, chưa nướng pizza lò củi); (2) <strong>ai</strong> ăn, <strong>bao nhiêu người</strong> dồn vào đúng 12 giờ trưa, và họ ở <strong>đâu</strong> (đi bộ quanh một con phố hay giao toàn thành phố); (3) 99 trên 100 tô phở phải ra trong mấy phút, mỗi tháng quán được đóng cửa bảo trì bao nhiêu giờ, và két đựng tiền có chịu được cháy không; (4) vốn 100 triệu hay 5 tỉ, có 2 đầu bếp hay 20 người, 3 tuần nữa khai trương hay 6 tháng; và (5) cả loạt thứ chủ quán quên bẵng không nói — bình chữa cháy, bẫy mỡ cống, sổ ghi hoá đơn và lối thoát hiểm. Chốt yêu cầu trong System Design tuân theo đúng kỷ luật đó.</p>

<div class="callout ok"><p><strong>Nối tiếp bộ đồ nghề bài trước:</strong> ở <a href="/courses/system-design/learn?lessonSlug=sysd-0-1-cai-dat">Bài 0.1</a> bạn đã dựng xong bộ bốn đồ nghề (sơ đồ C4, bảng ước lượng, stack Docker cục bộ và k6). Bài này dạy bạn <em>lấy con số và luật gì để nạp vào bộ đồ nghề đó</em> trước khi vẽ một cái hộp nào — làm bàn đạp thẳng cho <a href="/courses/system-design/learn?lessonSlug=sysd-0-3-lab">Lab 0</a> và <a href="/courses/system-design/learn?lessonSlug=sysd-1-1-uoc-luong">Chương 1</a>.</p></div>

<h3>1. Chức năng &amp; chân dung người dùng: ai dùng, bao nhiêu người và ở đâu?</h3>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/du-an-mot-minh-5-vai/learn?lessonSlug=dm5-4-1-khoi-goi-yeu-cau">Dự án một mình 5 vai — 4.1 Khơi gợi yêu cầu</a> và <a href="/courses/api-design/learn?lessonSlug=api-11-1-khung">API &amp; System Design — 11.1 Khung trả lời câu hỏi phỏng vấn thiết kế API</a>: bạn đã biết cách phỏng vấn khách hàng ghi Q&amp;A list, cắt phạm vi bằng MoSCoW (xem thêm <a href="/courses/du-an-mot-minh-5-vai/learn?lessonSlug=dm5-2-1-charter-pham-vi">2.1 Project Charter &amp; phạm vi</a>) và dành năm phút đầu phỏng vấn để hỏi rõ use case API. Ở đây ta ngồi vào <strong>ghế người thiết kế hệ thống</strong>: dịch từng câu trả lời về người dùng, hình dáng tải và địa lý thành quyết định kiến trúc, lưu trữ và hạ tầng.</p></div>

<p>Đừng bao giờ nhảy thẳng từ một câu ý tưởng sang sơ đồ C4. Hãy luôn đi qua đúng bốn cổng kiểm soát này trước:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Cổng 1</span><span class="lz-t">Chức năng &amp; Phi mục tiêu</span><span class="lz-d">Chốt 3–5 luồng nghiệp vụ cốt lõi BẮT BUỘC làm ngay, và ghi thẳng những thứ v1 kiên quyết KHÔNG làm (Non-Goals).</span></div>
  <div class="lz-step"><span class="lz-k">Cổng 2</span><span class="lz-t">Chân dung tải (Ai / Bao nhiêu / Ở đâu)</span><span class="lz-d">Tách tổng tài khoản khỏi DAU và đỉnh đồng thời; ghi rõ thiết bị/mạng và phân bố địa lý.</span></div>
  <div class="lz-step"><span class="lz-k">Cổng 3</span><span class="lz-t">NFR, SLO &amp; Độ bền dữ liệu</span><span class="lz-d">Đặt p99 riêng cho từng luồng, SLO sẵn sàng, RPO/RTO theo từng tầng dữ liệu và luật nhất quán.</span></div>
  <div class="lz-step"><span class="lz-k">Cổng 4</span><span class="lz-t">Ràng buộc &amp; Yêu cầu ngầm</span><span class="lz-d">Đối chiếu mục tiêu với tiền, đội, thời gian và 6 nhóm yêu cầu ngầm (bảo mật, hạn mức, khôi phục) rồi mới vẽ C4.</span></div>
</div>

<p>Ba câu hỏi <strong>Ai, Bao nhiêu và Ở đâu</strong> không hề là thủ tục giấy tờ — mỗi câu trả lời làm thay đổi trực tiếp các khối hệ thống bạn phải dựng:</p>

<table>
  <thead>
    <tr><th>Câu hỏi</th><th>Câu trả lời mơ hồ (vô dụng)</th><th>Câu trả lời kỹ thuật sắc nét</th><th>Đổi thiết kế hệ thống ở chỗ nào?</th></tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Ai</strong> dùng? (Vai trò, thiết bị, mạng)</td>
      <td>"Sinh viên và giảng viên."</td>
      <td>Sinh viên dùng điện thoại qua Wi-Fi trường/4G chập chờn, quản lý lab dùng trình duyệt máy tính, cộng 200 cảm biến IoT đẩy số liệu MQTT mỗi 10 giây.</td>
      <td>Wi-Fi chập chờn buộc mọi thao tác ghi phải <strong>idempotent (an toàn khi gửi lại)</strong> và upload nối tiếp được; luồng cảm biến IoT phải tách khỏi HTTP người dùng.</td>
    </tr>
    <tr>
      <td><strong>Bao nhiêu</strong>? (Tổng vs DAU vs Đỉnh)</td>
      <td>"Khoảng 30.000 sinh viên."</td>
      <td>30.000 tài khoản đăng ký; 5.000 DAU (người hoạt động/ngày); trung bình &lt; 2 req/s, <strong>nhưng</strong> 400 sinh viên cùng bấm "Đặt phòng" trong 60 giây lúc 07:00 sáng thứ Hai.</td>
      <td>Tải trung bình trông như chẳng có gì, nhưng cú dồn 07:00 quyết định cỡ pool kết nối, rate limit và <strong>ràng buộc chống đặt trùng</strong> trong PostgreSQL.</td>
    </tr>
    <tr>
      <td><strong>Ở đâu</strong>? (Địa lý &amp; pháp lý)</td>
      <td>"Chạy online trên web."</td>
      <td>Giai đoạn 1: 100% tại Việt Nam (Hà Nội/TP.HCM/Đà Nẵng). Giai đoạn 2: người học ở cả Việt Nam, Mỹ và Châu Âu.</td>
      <td>Giai đoạn 1 gọn trên 1 VPS khu vực gần kèm <strong>Cloudflare PoP (Point of Presence — điểm máy chủ biên đặt gần người dùng)</strong>. Giai đoạn 2 đụng <strong>trần vật lý RTT (Round-Trip Time — thời gian khứ hồi một lượt đi-về)</strong> xuyên Thái Bình Dương (~150–200 ms mỗi lượt), buộc phải có CDN edge, bản sao đọc hoặc cân nhắc lưu trú dữ liệu.</td>
    </tr>
  </tbody>
</table>

<p>Trước khi viết dòng code hay vẽ khối hạ tầng nào, hãy gom Cổng 1–4 vào một trang <strong>Bản yêu cầu một trang (Requirements One-Pager)</strong> commit thẳng vào kho Git (ví dụ <code>docs/requirements/labflow-v1.yaml</code>). Dưới đây là mẫu tổng hợp đầy đủ cho LabFlow v1 để bạn hình dung toàn bộ Cổng 1–4 đứng cạnh nhau trông ra sao — nếu thấy lạ với các viết tắt như <code>p99</code>, <code>TTFT</code>, <code>SLO</code>, <code>RPO/RTO</code>, <code>PITR</code> hay <code>IDOR</code>, bạn cứ lướt lấy khung trước vì Mục 2–5 ngay sau đây sẽ giải thích lần lượt từng chỉ số (tệp đặc tả minh hoạ này không chạy bằng Node; bạn chép về làm mẫu cho đồ án của chính mình):</p>

<pre><code class="language-yaml"><span class="tok-comment"># docs/requirements/labflow-v1.yaml (Bản yêu cầu &amp; SLO một trang lưu trong Git)</span>
project: LabFlow v1 (1 university campus - SWP391 / MVP)

functional_requirements:
  - FR-1: Students search available lab rooms &amp; equipment by date/time slot.
  - FR-2: Students book a slot (strictly 1 owner per room-slot; instant confirmation).
  - FR-3: Lab managers approve/reject equipment loans and mark items returned.
  - FR-4: Students ask an AI lab assistant questions about uploaded lab manuals.

non_goals_v1:
  - NG-1: No multi-university billing or cross-campus transfer (deferred to v2 / 50-uni scale).
  - NG-2: No real-time collaborative whiteboards or video conferencing.
  - NG-3: No native offline-first iOS/Android sync engine (responsive web app only).

user_profile:
  roles: [student, lecturer, lab_manager]
  registered_accounts: 15000
  dau: 2000
  peak_pattern: "Monday 07:00 slot opening (~150 concurrent booking users)"
  geography: "Vietnam only (single region sufficient for v1)"

non_functional_slos:
  latency:
    catalog_read: "p99 &lt;= 300ms (GET /api/labs)"
    booking_write: "p99 &lt;= 500ms (POST /api/bookings)"
    ai_assistant: "Stream TTFT p95 &lt;= 2500ms (NEVER block synchronously &gt; 60s)"
  availability:
    target_slo: "99.5% over 30 days (max 3.6 hours downtime/month)"
  durability:
    booking_and_loan_records: "RPO &lt;= 24h (daily pg_dump to R2), RTO &lt;= 2h"
    <span class="tok-comment"># Cache dựng lại từ PostgreSQL; phiên tạm &amp; bộ đếm rate-limit chấp nhận mất khi Redis khởi động lại (đăng nhập lại, đếm lại từ đầu)</span>
    cache_and_sessions: "RPO = infinite (cache rebuilt from PostgreSQL; sessions/rate-limit counters reset on Redis restart)"
  consistency:
    booking_slot: "Strong consistency (PostgreSQL UNIQUE constraint + transaction)"
    room_list_and_counts: "Eventual consistency allowed (up to 60s stale cache)"

constraints:
  budget_monthly_usd: 20
  team: "4 FPTU students (Node.js/TypeScript or Spring Boot + PostgreSQL + Redis)"
  timeline_weeks: 10
  revisit_trigger: "Upgrade to PITR (RPO 15m) + separate DB if DAU &gt; 10,000 or paid multi-campus"

unspoken_guardrails:
  - Tenant &amp; ownership check on every booking/loan read and cancel (block IDOR).
  - Idempotency-Key on POST /api/bookings to survive flaky campus Wi-Fi retries.
  - Daily AI cost cap (soft cap stops background jobs; hard cap stops all AI calls).
  - Max upload size 10 MB per manual, routed to R2/MinIO (never local VPS disk).</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — thiết kế theo "tổng số tài khoản đăng ký" và bỏ trống mục Phi mục tiêu (Non-Goals).</strong> Nhiều nhóm đồ án nghe "trường có 30.000 sinh viên" liền vẽ ngay sharding với Kubernetes. Thực tế tài khoản đã đăng ký nằm yên trên ổ đĩa — thứ ép server đổ mồ hôi là <strong>DAU (người dùng hoạt động/ngày)</strong> và đặc biệt là <strong>đỉnh đồng thời (peak concurrency)</strong> (400 người bấm cùng lúc ở phút 07:00). Nguy hiểm không kém là không viết mục <code>non_goals</code>: không có danh sách "v1 không làm cái này", khách hàng hoặc chính nhóm bạn sẽ âm thầm nhét thêm chat, dashboard thống kê, đồng bộ đa vùng vào giữa kỳ 10 tuần khiến chẳng thứ gì kịp hoàn thiện.</p></div>

<h3>2. Yêu cầu phi chức năng: độ trễ p99, tính sẵn sàng (SLO), độ bền dữ liệu và khôi phục thảm hoạ (RPO/RTO)</h3>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/api-design/learn?lessonSlug=api-8-1-so-lieu">API &amp; System Design — 8.1 Ngân sách độ trễ</a> và <a href="/courses/api-design/learn?lessonSlug=api-8-4-kha-dung">8.5 Tính sẵn sàng trong hợp đồng (1/2)</a>: bạn đã biết một request chia thành các chặng mạng/server ra sao, vì sao phân vị p99 trung thực hơn trung bình, và định nghĩa cơ bản của SLI, SLO, SLA cùng bỏ bớt tải (cảnh báo theo tốc độ đốt ngân sách lỗi xem thêm ở <a href="/courses/observability-monitoring/learn?lessonSlug=obs-9-3-slo-va-toc-do-dot">Observability — 9.3 SLO, ngân sách lỗi, tốc độ đốt</a>).</p></div>

<p>Ở bài này ta tập trung vào <strong>cách đặt đúng mục tiêu phi chức năng cho từng luồng nghiệp vụ và tách rạch ròi tính sẵn sàng với độ bền dữ liệu</strong>; phần nhân xác suất phụ thuộc nối tiếp và chính sách ngân sách lỗi sẽ học kỹ ở <a href="/courses/system-design/learn?lessonSlug=sysd-1-4-slo-budget">Bài 1.4</a>. Khi người đặt hàng nói <em>"hệ thống phải nhanh, luôn chạy và không được mất dữ liệu"</em>, bạn phải tách câu đó thành <strong>bốn trụ cột kỹ thuật riêng biệt</strong> — bởi mỗi trụ cột dẫn tới một cơ chế và một mức chi phí hoàn toàn khác:</p>

<h4>Trụ cột A — Độ trễ theo từng luồng nghiệp vụ (p50, p95, p99 và TTFT)</h4>
<p>Sai lầm phổ biến là viết một câu áp chung: <em>"mọi API phải trả lời dưới 200 ms."</em> Điều đó bất khả thi về mặt vật lý nếu ứng dụng của bạn có cả xuất báo cáo PDF lẫn gọi LLM (mô hình ngôn ngữ lớn). Hãy chia API thành các nhóm độ trễ rõ ràng:</p>
<ul>
  <li><strong>Đọc tương tác</strong> (xem danh sách phòng lab, mở bài học): đo bằng <strong>p95 / p99</strong> (ví dụ <code>p99 &lt;= 250–300 ms</code>). Đừng bao giờ hứa theo số trung bình vì trung bình che giấu các truy vấn đuôi bị chậm — bạn sẽ tự đo thấy điều này ở Demo 2 bên dưới.</li>
  <li><strong>Ghi giao dịch</strong> (đặt phòng, xác nhận thanh toán): nới ngân sách nhẹ (ví dụ <code>p99 &lt;= 500 ms</code>) vì ghi bền xuống đĩa (đẩy WAL — Write-Ahead Log) và kiểm khoá tốn thêm vài mili-giây.</li>
  <li><strong>Phản hồi AI dạng stream (chảy từng chữ)</strong>: không đặt SLO 500 ms cho toàn bộ câu trả lời khi LLM cần 8–15 giây để viết xong. Hãy đặt SLO cho <strong>TTFT (Time To First Token — thời gian tới chữ đầu tiên)</strong> (ví dụ <code>p95 &lt;= 2,5 giây</code>) và đẩy luồng chữ dần về trình duyệt.</li>
  <li><strong>Tác vụ nền dài</strong> (xuất CSV/PDF, chuyển mã video, chấm bài hàng loạt): trả ngay mã <code>202 Accepted</code> trong <code>p99 &lt;= 300 ms</code>, rồi đặt mục tiêu riêng cho thời gian hoàn tất job (ví dụ 95% xong trong vòng 2 phút).</li>
</ul>

<div class="note-ct"><p><strong>Bài học thật từ <code>cuongthai.com</code> (cắt timeout &amp; "stream giả"):</strong> Cloudflare tự động cắt mọi request chạy quá <strong>~100–125 giây</strong> bằng lỗi <code>524</code>. Chỉ riêng ràng buộc hạ tầng này đã loại bỏ phương án gọi AI lâu theo kiểu chờ đồng bộ — bắt buộc phải stream hoặc đẩy sang hàng đợi chạy nền. Đáng sợ hơn, khi đo thật trên cổng LLM còn lộ ra bẫy <strong>"stream giả"</strong>: một cổng vẫn nói giao thức stream nhưng giữ hết trong bộ đệm rồi nhả cả trăm mẩu (chunk) về trong CÙNG một mili-giây ở cuối lượt. Mã HTTP vẫn là <code>200</code>, nhưng người dùng nhìn màn hình đơ cứng cả chục giây. Vì vậy, đo <strong>TTFT</strong> ở phía người dùng quan trọng hơn nhiều so với tin vào dòng quảng cáo "có hỗ trợ stream".</p></div>

<h4>Trụ cột B — Tính sẵn sàng (SLI, SLO, SLA) và cái giá thật của mỗi "con số 9"</h4>
<p>Trước khi chốt con số phần trăm, cần phân biệt gọn ba khái niệm đi liền nhau: <strong>SLI (Service Level Indicator — chỉ số mức dịch vụ)</strong> là con số đo thật từ hệ thống, thường tính theo một trong hai cách — theo <em>tỉ lệ thời gian sống</em> (tỉ lệ phút hệ thống phục vụ bình thường, như bảng quy đổi thời gian chết bên dưới) hoặc theo <em>tỉ lệ request tốt</em> (tỉ lệ request thành công dưới ngưỡng độ trễ, như cách bạn sẽ tự đo ở Demo 2). <strong>SLO (Service Level Objective — mục tiêu mức dịch vụ)</strong> là ngưỡng mục tiêu nội bộ đội kỹ thuật đặt trên SLI trong một khung thời gian (ví dụ <code>99,9%</code> trong 30 ngày) để dẫn hướng ưu tiên và quản trị ngân sách lỗi. Còn <strong>SLA (Service Level Agreement — cam kết mức dịch vụ)</strong> là điều khoản hợp đồng với khách hàng có chế tài phạt hoặc hoàn tiền nếu vi phạm — vì vậy đội ngũ luôn đặt SLO nội bộ chặt hơn SLA cam kết ra ngoài.</p>
<p>Thêm một chữ "9" vào mục tiêu SLO tính sẵn sàng cắt ngân sách thời gian chết đi đúng <strong>10 lần</strong>, nhưng làm độ phức tạp hạ tầng và chi phí vận hành tăng vọt. Hãy nhìn bảng quy đổi trong một tháng 30 ngày (43.200 phút) đối chiếu trực tiếp với một sự cố thật — vụ API <code>cuongthai.com</code> chết 502 khoảng <strong>7 phút</strong> ngày 18/08/2026 vì build nhầm Dockerfile nền Alpine/musl trong khi Prisma cần glibc:</p>

<table>
  <thead>
    <tr><th>Mục tiêu SLO sẵn sàng</th><th>Chết tối đa / 30 ngày</th><th>Chết tối đa / năm</th><th>Chịu được mấy vụ 502 ~7 phút/tháng?</th><th>Thực tế kiến trúc &amp; vận hành (cái giá phải trả)</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>99,0%</strong> ("hai số 9")</td><td>7,2 giờ (432 phút)</td><td>3,65 ngày</td><td>~61 vụ</td><td>Một VPS, khởi động lại bằng tay; hợp với công cụ nội bộ hoặc bản dựng thử môn học.</td></tr>
    <tr><td><strong>99,5%</strong></td><td>3,6 giờ (216 phút)</td><td>1,83 ngày</td><td>~30 vụ</td><td>Một VPS + Docker Compose + sao lưu hằng ngày; rất thực tế cho đồ án SWP391 / MVP đầu tiên.</td></tr>
    <tr><td><strong>99,9%</strong> ("ba số 9")</td><td><strong>43,2 phút</strong></td><td>8,76 giờ</td><td>~6 vụ</td><td>Một VPS nhưng kỷ luật deploy chặt (kiểm ảnh trước khi đẩy + smoke-test + rollback nhanh) hoặc CSDL managed + 2 bản app.</td></tr>
    <tr><td><strong>99,95%</strong></td><td>21,6 phút</td><td>4,38 giờ</td><td>~3 vụ</td><td>Deploy cuốn chiếu không gián đoạn, kiểm readiness tự động, có CSDL dự phòng sẵn sàng.</td></tr>
    <tr><td><strong>99,99%</strong> ("bốn số 9")</td><td><strong>4,32 phút</strong></td><td>52,56 phút</td><td><strong>0 vụ</strong> (chỉ một vụ 7 phút đã vượt sạch ngân sách cả tháng!)</td><td>Hạ tầng đa vùng (multi-AZ), chuyển mạch tự động, khoá thay đổi chặt, trực on-call 24/7 — đội 1–2 người không thể gánh nổi.</td></tr>
  </tbody>
</table>

<h4>Trụ cột C — Độ bền dữ liệu (Durability) &amp; khôi phục thảm hoạ: RPO và RTO (KHÔNG giống tính sẵn sàng!)</h4>
<p>Người mới rất hay đánh đồng <strong>Availability (tính sẵn sàng)</strong> với <strong>Durability (độ bền dữ liệu)</strong>. Hãy nhớ hình ảnh đời thường này: <strong>Availability</strong> là quán phở mở cửa đón khách được mấy tiếng mỗi ngày; còn <strong>Durability</strong> là két sắt đựng tiền bên trong có giữ nguyên số tiền đã cất hay không kể cả khi quán cúp điện đóng cửa hai tiếng (đo bằng xác suất bền lưu trữ và lượng dữ liệu tối đa bị mất khi gặp thảm hoạ). Một website có thể <em>không sẵn sàng</em> suốt 30 phút (hiện trang bảo trì) nhưng vẫn giữ <strong>độ bền dữ liệu 100%</strong> (không mất một lượt đặt phòng hay giao dịch nào). Ngược lại, một website chạy mượt 99,9% cả tháng rồi bỗng chết ổ đĩa mà không có bản sao lưu chạy được thì là thảm hoạ độ bền dữ liệu.</p>

<p>Để biến mong muốn "không mất dữ liệu và khôi phục nhanh khi hỏng phần cứng" thành con số kỹ thuật, bạn chốt cặp chỉ số <strong>Khôi phục thảm hoạ (Disaster Recovery — DR)</strong> cho từng loại dữ liệu — lưu ý mỗi chỉ số gắn với một trụ cột khác nhau:</p>
<ul>
  <li><strong>RPO (Recovery Point Objective — mục tiêu điểm khôi phục, gắn với Durability):</strong> nhìn ngược về quá khứ từ thời điểm ổ đĩa nổ, <em>bạn chấp nhận mất tối đa bao nhiêu phút dữ liệu vừa ghi?</em> Chạy <code>pg_dump</code> mỗi đêm lúc 02:00 cho <strong>RPO = 24 giờ</strong> (ổ đĩa chết lúc 01:59 là bay tới 24 giờ lịch đặt phòng). Lưu bản gốc PostgreSQL kèm đẩy liên tục các tệp nhật ký WAL lên Cloudflare R2 cho <strong>RPO chỉ vài phút</strong> (khôi phục theo điểm thời gian — <strong>PITR</strong>, Point-in-Time Recovery). Muốn <strong>RPO ≈ 0</strong> phải nhân bản đồng bộ (synchronous replication) sang nút CSDL thứ hai — trả giá bằng độ trễ mạng trên mọi lệnh ghi và tiền thuê máy chủ gấp đôi trở lên.</li>
  <li><strong>RTO (Recovery Time Objective — mục tiêu thời gian khôi phục, gắn với Availability):</strong> nhìn về tương lai kể từ lúc sập, <em>mất tối đa bao lâu để hệ thống chạy lại phục vụ người dùng?</em> RTO không đo lượng dữ liệu mất mà ăn trực tiếp vào ngân sách thời gian chết (downtime) của Availability: thuê VPS mới rồi nạp lại bản dump có thể tốn <strong>RTO = 1–2 giờ</strong>, còn chuyển mạch tự động (failover) sang máy dự phòng nóng rút <strong>RTO xuống dưới 1 phút</strong>.</li>
</ul>

<p>Không phải dữ liệu nào cũng cần két sắt đắt tiền như nhau. Hãy phân tầng độ bền và khôi phục dữ liệu ngay từ bước yêu cầu:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Tầng 0 · Tạm thời</span><span class="lz-v"><strong>Cache Redis, phiên đăng nhập tạm (ephemeral sessions), bộ đếm rate limit, xem trước tìm kiếm.</strong> RPO = vô hạn: dữ liệu cache được dựng lại từ PostgreSQL khi hụt cache, còn phiên đăng nhập tạm và bộ đếm rate limit chấp nhận mất khi Redis khởi động lại (người dùng đăng nhập lại, bộ đếm tính lại từ đầu). Tốn $0 cho sao lưu đa nút ở tầng này.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 1 · Tái tạo được / Ít rủi ro</span><span class="lz-v"><strong>Log debug ứng dụng, bản nháp chưa nộp, đồ án thử nghiệm.</strong> RPO = 24 giờ, RTO = 2–4 giờ. Chạy <code>pg_dump</code> hằng ngày đẩy ra khỏi VPS lên R2 là đủ.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 2 · Nghiệp vụ cốt lõi</span><span class="lz-v"><strong>Lịch đặt phòng LabFlow, bài nộp sinh viên, tài khoản, media đã tải lên.</strong> RPO = 5–15 phút, RTO = 15–30 phút. Bản sao gốc PostgreSQL + đẩy WAL liên tục lên R2 (PITR) + kho đối tượng bền vững.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 3 · Tài chính / Pháp lý</span><span class="lz-v"><strong>Sổ cái bút toán kép thanh toán, hoá đơn, nhật ký kiểm toán.</strong> RPO ≈ 0 (không được mất giao dịch đã xác nhận), RTO &lt; 5 phút. Nhân bản đồng bộ giữa nhiều vùng sẵn sàng.</span></div>
</div>

<p>Một nguyên tắc vận hành không được mặc cả: <strong>bản sao lưu chưa từng thử khôi phục thành công KHÔNG phải là bản sao lưu</strong> — nó chỉ là niềm tin suông. Bạn nên đọc thêm <a href="/courses/deploy-vps/learn?lessonSlug=deploy-10-3-noi-doi">Deploy lên VPS — 10.3 Bản sao lưu HỎNG và cú phục hồi NÓI DỐI</a> để thấy những lỗi im lặng phá nát RPO/RTO như thế nào.</p>

<h4>Trụ cột D — Tính nhất quán (Consistency) ở mức yêu cầu</h4>
<p>Trước khi vẽ kiến trúc, hãy dán nhãn cho từng luồng đọc/ghi xem nó cần <strong>nhất quán mạnh (strong consistency)</strong> ("hai sinh viên TUYỆT ĐỐI không được đặt trùng cùng một khung giờ, và vừa đặt xong tải lại trang phải thấy ngay lịch của mình") hay chấp nhận <strong>nhất quán cuối cùng (eventual consistency)</strong> ("quản lý vừa đổi tên phòng hoặc sinh viên vừa xem bài học, số liệu/tên cập nhật chậm 30–60 giây vẫn hoàn toàn ổn"). Chỉ trả giá bằng khoá và độ trễ của nhất quán mạnh ở nơi nghiệp vụ bắt buộc — lý thuyết sâu về các mô hình nhất quán bạn sẽ học kỹ ở khoá <a href="/courses/distributed-systems">Hệ thống phân tán (Distributed Systems)</a>.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — tiện tay viết "99,99% uptime, RPO = 0 và p99 &lt; 100 ms cho mọi API" theo quán tính.</strong> Ghi con số thật oai vào tài liệu không làm nó miễn phí. Đòi 99,99% trên một VPS $20 nghĩa là chỉ một sự cố deploy 7 phút đã đốt hết 162% ngân sách lỗi cả tháng. Đòi nhất quán mạnh cho bộ đếm lượt xem làm mất sạch lợi ích của cache. Mọi chỉ số NFR phải gắn với đúng luồng nghiệp vụ và phải kiểm xem tiền cùng đội ngũ có gánh nổi không.</p></div>

<h3>3. Ràng buộc thực tế: tiền, đội ngũ và thời gian định hình kiến trúc ra sao?</h3>

<p>Hai kỹ sư nhận <em>cùng một danh sách yêu cầu chức năng</em> có thể đưa ra hai kiến trúc khác hẳn nhau — và cả hai đều đúng tuyệt đối — chỉ vì <strong>ràng buộc (tiền, đội ngũ, thời gian)</strong> của họ khác nhau. Ràng buộc không phải lý do thoái thác; chúng là đầu vào kỹ thuật ngang hàng với QPS.</p>

<table>
  <thead>
    <tr><th>Chiều ràng buộc</th><th>Hồ sơ A: SWP391 LabFlow (Đồ án sinh viên)</th><th>Hồ sơ B: <code>cuongthai.com</code> (1 người vận hành)</th><th>Hồ sơ C: Sản phẩm công ty (50 trường đại học)</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Ngân sách/tháng</strong></td><td>$10–$20 (1 VPS sinh viên + gói R2 rẻ/miễn phí)</td><td>Chi phí cố định thấp: 1 VPS 6 GB RAM + R2 miễn phí egress + máy nhà 12 nhân / 31 GB để build</td><td>$2.000–$8.000+/tháng (CSDL managed, đa vùng, giám sát đầy đủ)</td></tr>
    <tr><td><strong>Đội ngũ &amp; kỹ năng</strong></td><td>4 sinh viên FPTU (Node.js/TS hoặc Spring Boot, PostgreSQL, Redis)</td><td>1 người vừa code tính năng, vừa vận hành, vừa đi học</td><td>8–12 kỹ sư (backend, frontend, DevOps/SRE chia ca trực)</td></tr>
    <tr><td><strong>Thời hạn</strong></td><td>10 tuần chốt cứng ngày bảo vệ</td><td>Ra tính năng liên tục một mình mà không làm chết production</td><td>6 tháng ra mắt, hợp đồng SLA theo năm</td></tr>
    <tr><td><strong>Kiến trúc phù hợp</strong></td><td>Modular monolith + 1 PostgreSQL + 1 Redis + Docker Compose + sao lưu hằng ngày lên R2</td><td>Cloudflare → nginx → Docker Compose trên 1 VPS, ảnh/video lên R2, build ở máy nhà, script deploy cố định + smoke-test + dọn đĩa hằng tuần</td><td>Cụm app stateless sau Load Balancer, PostgreSQL HA managed + bản sao đọc, hàng đợi, cách ly đa trường, cảnh báo 24/7</td></tr>
    <tr><td><strong>Ngưỡng xem lại (Revisit trigger)</strong></td><td>Chỉ nâng kiến trúc nếu triển khai toàn trường (&gt; 10.000 DAU)</td><td>Tách CSDL khỏi VPS khi RAM/đĩa căng kéo dài hoặc doanh thu đủ trả CSDL managed</td><td>Chia theo kiến trúc cell khi vùng ảnh hưởng sự cố hoặc QPS ghi chạm trần một cụm</td></tr>
  </tbody>
</table>

<div class="note-ct"><p><strong>Kiến trúc sinh ra từ ràng buộc thật trên <code>cuongthai.com</code>:</strong> vì chạy trên đúng một <strong>VPS 6 GB RAM</strong>, việc build ảnh Docker ngay trên VPS từng bị hệ điều hành giết do hết RAM (<code>exit 137</code>) và làm bộ đệm build phình <strong>7,6 GB</strong> ngay trên ổ đĩa chứa PostgreSQL (từng khiến đĩa tụt còn <strong>1,8 GB</strong>). Thay vì vung tiền gấp 5 lần thuê máy chủ cloud khổng lồ, kiến trúc tôn trọng ràng buộc ngân sách: build ảnh trên <strong>máy nhà 12 nhân / 31 GB</strong> rồi đẩy lên registry để VPS chỉ kéo về tráo container — kèm job GitHub Actions dọn đĩa hằng tuần, lưu media trên <strong>Cloudflare R2</strong> miễn phí egress, và chốt trần chi phí AI hai mức theo ngày (mức mềm cắt job nền, mức cứng cắt toàn bộ, mọi job AI chạy nền <strong>mặc định TẮT</strong>).</p></div>

<p><strong>Chạy thử từng bước — Demo 1 (Bộ kiểm tra khả thi Yêu cầu, SLO &amp; Ràng buộc bằng Node 22+):</strong> Trước khi đem thiết kế đi trình bày với giảng viên, quản lý hay nhà tuyển dụng, hãy chạy mục tiêu SLO, RPO/RTO, khu vực địa lý và ràng buộc qua một script kiểm chéo để bắt mâu thuẫn ngay ngày đầu tiên. Lưu đoạn mã sau thành <code>chay/sysd-0-2-yeu-cau/01-kiem-tra-yeu-cau-va-slo.mjs</code> rồi chạy thử (output bên dưới đo thật trên máy soạn: macOS arm64, Node v26.8.1; lưu ý các mốc chi phí <code>$10/$35/$120/$200</code> là <em>ngưỡng giả định minh hoạ</em> giúp phát hiện xung đột sớm, không phải bảng giá niêm yết của nhà cung cấp nào):</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sysd-0-2-yeu-cau/01-kiem-tra-yeu-cau-va-slo.mjs</span>
<span class="tok-comment">// Bo kiem tra tinh kha thi giua Yeu cau phi chuc nang (SLO, RPO/RTO, p99) va Rang buoc (Tien, Doi, Thoi gian).</span>
<span class="tok-comment">// Chay mac dinh (3 ho so): node chay/sysd-0-2-yeu-cau/01-kiem-tra-yeu-cau-va-slo.mjs</span>
<span class="tok-comment">// Thu xung dot bang bien moi truong:</span>
<span class="tok-comment">//   SLO_PERCENT=99.95 RPO_MINUTES=5 RTO_MINUTES=20 BUDGET_USD=40 TEAM_SIZE=2 REGIONS=1 node chay/sysd-0-2-yeu-cau/01-kiem-tra-yeu-cau-va-slo.mjs</span>

const MINUTES_PER_30_DAYS = 30 * 24 * 60; <span class="tok-comment">// 43,200 phut</span>
const MINUTES_PER_YEAR = 365 * 24 * 60;   <span class="tok-comment">// 525,600 phut</span>
const EXAMPLE_INCIDENT_MIN = 7;           <span class="tok-comment">// tham chieu su co 502 ~7 phut tren cuongthai.com (18/08/2026)</span>

function formatDuration(minutes) {
  if (minutes &gt;= 60) {
    return &#96;&#36;{minutes.toFixed(1)} phut (&#36;{(minutes / 60).toFixed(2)} gio)&#96;;
  }
  return &#96;&#36;{minutes.toFixed(2)} phut (&#36;{Math.round(minutes * 60)} giay)&#96;;
}

function classifyDurability(rpoMin, rtoMin) {
  if (rpoMin === 0) {
    return {
      tier: 'Zero-loss (Synchronous Replication)',
      infraHint: 'It nhat 2 nut CSDL dong bo (primary + sync standby) + tu dong chuyen mach (failover)',
      minMonthlyUsd: 120,
      minTeamSize: 3,
    };
  }
  if (rpoMin &lt; 1440 || rtoMin &lt;= 30) {
    return {
      tier: 'Point-in-Time Recovery (PITR)',
      infraHint: 'PostgreSQL sao luu goc + day WAL lien tuc len R2/S3 (khong can multi-node sync)',
      minMonthlyUsd: 35,
      minTeamSize: 1,
    };
  }
  return {
    tier: 'Daily Snapshot Backup',
    infraHint: 'pg_dump theo lich hang ngay day len R2 + kiem thu khoi phuc dinh ky',
    minMonthlyUsd: 10,
    minTeamSize: 1,
  };
}

function evaluateRequirements(spec) {
  const errorFraction = Math.max(0, 1 - spec.sloPercent / 100);
  const downtime30dMin = MINUTES_PER_30_DAYS * errorFraction;
  const downtimeYearMin = MINUTES_PER_YEAR * errorFraction;
  const allowed7MinIncidents = downtime30dMin / EXAMPLE_INCIDENT_MIN;
  const durability = classifyDurability(spec.rpoMinutes, spec.rtoMinutes);

  const conflicts = [];
  const warnings = [];

  <span class="tok-comment">// 1. Kiem tra SLO voi ngan sach va quy mo doi</span>
  if (spec.sloPercent &gt;= 99.99 &amp;&amp; (spec.budgetMonthlyUsd &lt; 200 || spec.teamSize &lt; 4)) {
    conflicts.push(
      &#96;SLO &#36;{spec.sloPercent}% chi cho phep chet &#36;{downtime30dMin.toFixed(2)} phut/thang, &#96; +
      &#96;nhung ngan sach &#36;&#36;{spec.budgetMonthlyUsd}/thang va doi &#36;{spec.teamSize} nguoi KHONG du van hanh HA multi-AZ + truc on-call 24/7.&#96;
    );
  } else if (spec.sloPercent &gt;= 99.9 &amp;&amp; spec.budgetMonthlyUsd &lt; 25) {
    warnings.push(
      &#96;SLO &#36;{spec.sloPercent}% (&#36;{downtime30dMin.toFixed(1)} phut/thang) tren 1 VPS ngan sach &#36;&#36;{spec.budgetMonthlyUsd}/thang &#96; +
      &#96;se rat mong manh: chi 1 lan deploy hong ~7 phut da dot &#36;{((EXAMPLE_INCIDENT_MIN / downtime30dMin) * 100).toFixed(1)}% ngan sach thang.&#96;
    );
  }

  <span class="tok-comment">// 2. Kiem tra RPO/RTO voi ngan sach va doi</span>
  if (spec.budgetMonthlyUsd &lt; durability.minMonthlyUsd) {
    conflicts.push(
      &#96;RPO=&#36;{spec.rpoMinutes} phut / RTO=&#36;{spec.rtoMinutes} phut doi hoi muc "&#36;{durability.tier}" &#96; +
      &#96;(uoc tinh toi thieu ~&#36;&#36;{durability.minMonthlyUsd}/thang), vuot ngan sach &#36;&#36;{spec.budgetMonthlyUsd}/thang.&#96;
    );
  }
  if (spec.teamSize &lt; durability.minTeamSize) {
    warnings.push(
      &#96;Muc ben du lieu "&#36;{durability.tier}" thuong can it nhat &#36;{durability.minTeamSize} nguoi van hanh; &#96; +
      &#96;doi &#36;{spec.teamSize} nguoi de gap rui ro cau hinh sai failover.&#96;
    );
  }

  <span class="tok-comment">// 3. Kiem tra do tre p99 theo vi tri dia ly (gioi han vat ly RTT)</span>
  if (spec.regions &gt;= 2 &amp;&amp; spec.coreReadP99Ms &lt; 180 &amp;&amp; spec.budgetMonthlyUsd &lt; 100) {
    conflicts.push(
      &#96;Nguoi dung o &#36;{spec.regions} khu vuc xa nhau nhung doi doc dong p99 &lt;= &#36;{spec.coreReadP99Ms}ms &#96; +
      &#96;chi voi &#36;&#36;{spec.budgetMonthlyUsd}/thang: RTT xuyen luc dia tu 1 VPS duy nhat da vuot nguong vat ly.&#96;
    );
  }

  <span class="tok-comment">// 4. Kiem tra do tre p99 cho tac vu AI/bao cao dong bo</span>
  if (spec.syncAiP99Ms !== null &amp;&amp; spec.syncAiP99Ms &lt; 2000) {
    conflicts.push(
      &#96;Dat p99 &lt;= &#36;{spec.syncAiP99Ms}ms cho tac vu AI dong bo la bat kha thi: LLM can nhieu giay de sinh du cau tra loi &#96; +
      &#96;(va Cloudflare cat request qua ~100-125s loi 524). Phai doi sang SLO TTFT (stream) hoac hang doi bat dong bo (202).&#96;
    );
  }

  <span class="tok-comment">// 5. Kiem tra thoi han giao hang (timebox)</span>
  if (spec.timelineWeeks &lt;= 10 &amp;&amp; spec.sloPercent &gt;= 99.95) {
    warnings.push(
      &#96;Thoi han &#36;{spec.timelineWeeks} tuan ma theo duoi SLO &#36;{spec.sloPercent}% de lam doi sa lay vao ha tang, tre tinh nang cot loi.&#96;
    );
  }

  const verdict = conflicts.length &gt; 0 ? 'CONFLICT (CAN CHOT LAI YEU CAU)' : warnings.length &gt; 0 ? 'FEASIBLE WITH RISKS' : 'FEASIBLE (KHA THI)';

  return {
    spec,
    downtime30dMin,
    downtimeYearMin,
    allowed7MinIncidents,
    durability,
    conflicts,
    warnings,
    verdict,
  };
}

function printEvaluation(r) {
  const s = r.spec;
  console.log(&#96;&#92;n=== &#36;{s.name} ===&#96;);
  console.log(
    &#96;Ho so: DAU=&#36;{s.dau.toLocaleString('en-US')} | dinh dong thoi=&#36;{s.peakConcurrency} | &#96; +
    &#96;khu vuc=&#36;{s.regions} | doi=&#36;{s.teamSize} nguoi | ngan sach=&#36;&#36;{s.budgetMonthlyUsd}/thang | han=&#36;{s.timelineWeeks} tuan&#96;
  );
  console.log(
    &#96;Muc tieu: SLO=&#36;{s.sloPercent}% | doc p99&lt;=&#36;{s.coreReadP99Ms}ms | &#96; +
    &#96;RPO=&#36;{s.rpoMinutes} phut | RTO=&#36;{s.rtoMinutes} phut&#96; +
    (s.syncAiP99Ms !== null ? &#96; | AI dong bo p99&lt;=&#36;{s.syncAiP99Ms}ms&#96; : ' | AI: stream/async')
  );
  console.log(&#96;  1. Ngan sach chet 30 ngay : &#36;{formatDuration(r.downtime30dMin)}&#96;);
  console.log(&#96;  2. Ngan sach chet 1 nam   : &#36;{formatDuration(r.downtimeYearMin)}&#96;);
  console.log(
    &#96;  3. So su co 7 phut toi da : &#36;{r.allowed7MinIncidents.toFixed(2)} lan/thang &#96; +
    &#96;(tham chieu su co 502 ~7 phut tren cuongthai.com)&#96;
  );
  console.log(&#96;  4. Goi y do ben du lieu   : &#36;{r.durability.tier} -&gt; &#36;{r.durability.infraHint}&#96;);
  console.log(&#96;  -&gt; KET LUAN               : &#36;{r.verdict}&#96;);
  for (const c of r.conflicts) console.log(&#96;     [XUNG DOT] &#36;{c}&#96;);
  for (const w of r.warnings) console.log(&#96;     [CANH BAO] &#36;{w}&#96;);
}

const hasEnv = Boolean(process.env.SLO_PERCENT);
const specs = hasEnv
  ? [{
      name: 'Ho so tuy chinh (tu bien moi truong)',
      dau: Number(process.env.DAU ?? 5000),
      peakConcurrency: Number(process.env.PEAK_CONCURRENCY ?? 300),
      regions: Number(process.env.REGIONS ?? 1),
      teamSize: Number(process.env.TEAM_SIZE ?? 2),
      budgetMonthlyUsd: Number(process.env.BUDGET_USD ?? 25),
      timelineWeeks: Number(process.env.TIMELINE_WEEKS ?? 10),
      sloPercent: Number(process.env.SLO_PERCENT),
      coreReadP99Ms: Number(process.env.CORE_READ_P99_MS ?? 250),
      rpoMinutes: Number(process.env.RPO_MINUTES ?? 15),
      rtoMinutes: Number(process.env.RTO_MINUTES ?? 60),
      syncAiP99Ms: process.env.SYNC_AI_P99_MS ? Number(process.env.SYNC_AI_P99_MS) : null,
    }]
  : [
      {
        name: 'Ho so 1: Do an SWP391 LabFlow (1 truong FPTU, 10 tuan)',
        dau: 2000, peakConcurrency: 150, regions: 1, teamSize: 4,
        budgetMonthlyUsd: 20, timelineWeeks: 10,
        sloPercent: 99.5, coreReadP99Ms: 300, rpoMinutes: 1440, rtoMinutes: 120, syncAiP99Ms: null,
      },
      {
        name: 'Ho so 2: Web tu van hanh kieu cuongthai.com (1 nguoi, 1 VPS 6 GB + R2)',
        dau: 5000, peakConcurrency: 200, regions: 1, teamSize: 1,
        budgetMonthlyUsd: 35, timelineWeeks: 16,
        sloPercent: 99.9, coreReadP99Ms: 250, rpoMinutes: 15, rtoMinutes: 30, syncAiP99Ms: null,
      },
      {
        name: 'Ho so 3: Yeu cau mo ho "nhu Google" nhung ngan sach sinh vien (Bay hay gap)',
        dau: 10000, peakConcurrency: 500, regions: 2, teamSize: 2,
        budgetMonthlyUsd: 30, timelineWeeks: 8,
        sloPercent: 99.99, coreReadP99Ms: 100, rpoMinutes: 0, rtoMinutes: 1, syncAiP99Ms: 500,
      },
    ];

console.log('BO KIEM TRA KHA THI YEU CAU, SLO &amp; RANG BUOC (Node ' + process.version + ')');
console.log('Luu y: Cac nguong chi phi ($10/$35/$120/$200) la moc minh hoa de phat hien xung dot som.');
for (const sp of specs) printEvaluation(evaluateRequirements(sp));</code></pre>

<p>Chạy mặc định để đối chiếu ba hồ sơ:</p>
<div class="out">BO KIEM TRA KHA THI YEU CAU, SLO &amp; RANG BUOC (Node v26.8.1)
Luu y: Cac nguong chi phi ($10/$35/$120/$200) la moc minh hoa de phat hien xung dot som.

=== Ho so 1: Do an SWP391 LabFlow (1 truong FPTU, 10 tuan) ===
Ho so: DAU=2,000 | dinh dong thoi=150 | khu vuc=1 | doi=4 nguoi | ngan sach=$20/thang | han=10 tuan
Muc tieu: SLO=99.5% | doc p99&lt;=300ms | RPO=1440 phut | RTO=120 phut | AI: stream/async
  1. Ngan sach chet 30 ngay : 216.0 phut (3.60 gio)
  2. Ngan sach chet 1 nam   : 2628.0 phut (43.80 gio)
  3. So su co 7 phut toi da : 30.86 lan/thang (tham chieu su co 502 ~7 phut tren cuongthai.com)
  4. Goi y do ben du lieu   : Daily Snapshot Backup -&gt; pg_dump theo lich hang ngay day len R2 + kiem thu khoi phuc dinh ky
  -&gt; KET LUAN               : FEASIBLE (KHA THI)

=== Ho so 2: Web tu van hanh kieu cuongthai.com (1 nguoi, 1 VPS 6 GB + R2) ===
Ho so: DAU=5,000 | dinh dong thoi=200 | khu vuc=1 | doi=1 nguoi | ngan sach=$35/thang | han=16 tuan
Muc tieu: SLO=99.9% | doc p99&lt;=250ms | RPO=15 phut | RTO=30 phut | AI: stream/async
  1. Ngan sach chet 30 ngay : 43.20 phut (2592 giay)
  2. Ngan sach chet 1 nam   : 525.6 phut (8.76 gio)
  3. So su co 7 phut toi da : 6.17 lan/thang (tham chieu su co 502 ~7 phut tren cuongthai.com)
  4. Goi y do ben du lieu   : Point-in-Time Recovery (PITR) -&gt; PostgreSQL sao luu goc + day WAL lien tuc len R2/S3 (khong can multi-node sync)
  -&gt; KET LUAN               : FEASIBLE (KHA THI)

=== Ho so 3: Yeu cau mo ho "nhu Google" nhung ngan sach sinh vien (Bay hay gap) ===
Ho so: DAU=10,000 | dinh dong thoi=500 | khu vuc=2 | doi=2 nguoi | ngan sach=$30/thang | han=8 tuan
Muc tieu: SLO=99.99% | doc p99&lt;=100ms | RPO=0 phut | RTO=1 phut | AI dong bo p99&lt;=500ms
  1. Ngan sach chet 30 ngay : 4.32 phut (259 giay)
  2. Ngan sach chet 1 nam   : 52.56 phut (3154 giay)
  3. So su co 7 phut toi da : 0.62 lan/thang (tham chieu su co 502 ~7 phut tren cuongthai.com)
  4. Goi y do ben du lieu   : Zero-loss (Synchronous Replication) -&gt; It nhat 2 nut CSDL dong bo (primary + sync standby) + tu dong chuyen mach (failover)
  -&gt; KET LUAN               : CONFLICT (CAN CHOT LAI YEU CAU)
     [XUNG DOT] SLO 99.99% chi cho phep chet 4.32 phut/thang, nhung ngan sach $30/thang va doi 2 nguoi KHONG du van hanh HA multi-AZ + truc on-call 24/7.
     [XUNG DOT] RPO=0 phut / RTO=1 phut doi hoi muc "Zero-loss (Synchronous Replication)" (uoc tinh toi thieu ~$120/thang), vuot ngan sach $30/thang.
     [XUNG DOT] Nguoi dung o 2 khu vuc xa nhau nhung doi doc dong p99 &lt;= 100ms chi voi $30/thang: RTT xuyen luc dia tu 1 VPS duy nhat da vuot nguong vat ly.
     [XUNG DOT] Dat p99 &lt;= 500ms cho tac vu AI dong bo la bat kha thi: LLM can nhieu giay de sinh du cau tra loi (va Cloudflare cat request qua ~100-125s loi 524). Phai doi sang SLO TTFT (stream) hoac hang doi bat dong bo (202).
     [CANH BAO] Muc ben du lieu "Zero-loss (Synchronous Replication)" thuong can it nhat 3 nguoi van hanh; doi 2 nguoi de gap rui ro cau hinh sai failover.
     [CANH BAO] Thoi han 8 tuan ma theo duoi SLO 99.99% de lam doi sa lay vao ha tang, tre tinh nang cot loi.</div>

<p>Giờ thử thương lượng bằng biến môi trường — hạ từ mức bất khả thi <code>99,99% / RPO=0</code> xuống <code>SLO_PERCENT=99.95 RPO_MINUTES=5 RTO_MINUTES=20 BUDGET_USD=40 TEAM_SIZE=2 REGIONS=1 node chay/sysd-0-2-yeu-cau/01-kiem-tra-yeu-cau-va-slo.mjs</code>:</p>

<div class="out">BO KIEM TRA KHA THI YEU CAU, SLO &amp; RANG BUOC (Node v26.8.1)
Luu y: Cac nguong chi phi ($10/$35/$120/$200) la moc minh hoa de phat hien xung dot som.

=== Ho so tuy chinh (tu bien moi truong) ===
Ho so: DAU=5,000 | dinh dong thoi=300 | khu vuc=1 | doi=2 nguoi | ngan sach=$40/thang | han=10 tuan
Muc tieu: SLO=99.95% | doc p99&lt;=250ms | RPO=5 phut | RTO=20 phut | AI: stream/async
  1. Ngan sach chet 30 ngay : 21.60 phut (1296 giay)
  2. Ngan sach chet 1 nam   : 262.8 phut (4.38 gio)
  3. So su co 7 phut toi da : 3.09 lan/thang (tham chieu su co 502 ~7 phut tren cuongthai.com)
  4. Goi y do ben du lieu   : Point-in-Time Recovery (PITR) -&gt; PostgreSQL sao luu goc + day WAL lien tuc len R2/S3 (khong can multi-node sync)
  -&gt; KET LUAN               : FEASIBLE WITH RISKS
     [CANH BAO] Thoi han 10 tuan ma theo duoi SLO 99.95% de lam doi sa lay vao ha tang, tre tinh nang cot loi.</div>

<p>Thấy cuộc đối thoại khác hẳn chưa? Thay vì cãi nhau cảm tính ("99,99% khó quá anh ơi"), bạn đưa ra đánh đổi bằng con số rõ ràng: <em>"Với $40/tháng và 2 người, PITR đạt RPO = 5 phút rất khả thi, nhưng đuổi theo 99,95% trong hạn 10 tuần sẽ dễ làm trễ tính năng đặt phòng — mình chốt 99,9% (43,2 phút/tháng) cho bản ra mắt nhé?"</em></p>

<h3>4. Yêu cầu không nói ra (Unspoken Requirements) — chỗ hệ thống thật thường vỡ</h3>

<p>Khách hàng và quản lý sản phẩm gần như chỉ kể cho bạn <strong>luồng suôn sẻ (happy path)</strong>. Họ hiếm khi viết ra chuyện gì xảy ra khi Wi-Fi rớt giữa chừng, một worker nền bị treo, model AI phớt lờ giới hạn token, hay kẻ xấu sửa số ID trên thanh địa chỉ. Đó chính là <strong>yêu cầu không nói ra (unspoken / implicit requirements)</strong> — và người kỹ sư cứng tay luôn chủ động săn đủ 6 nhóm này trước khi code:</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Bảo mật, phân quyền &amp; cách ly tenant</div><div class="lz-nsub">Mọi lệnh đọc/ghi phải kiểm tra vai trò và quyền sở hữu (ví dụ sinh viên trường A không bao giờ đọc hay huỷ được lịch của trường B).</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Idempotency &amp; chống trùng khi gửi lại</div><div class="lz-nsub">Mạng di động hay rớt phản hồi; người dùng bấm đúp nút "Đặt". Mọi lệnh thay đổi dữ liệu phải an toàn khi nhận lặp mà không đặt trùng hay trừ tiền hai lần.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Quan sát được &amp; nhật ký kiểm toán (Audit trail)</div><div class="lz-nsub">Log có cấu trúc gắn request-id, chỉ số SLI (phân vị độ trễ + mã HTTP) và bảng lịch sử không sửa được ghi lại ai đổi cái gì lúc nào.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Trần chi phí, hạn mức &amp; dọn rác</div><div class="lz-nsub">Rate limit theo user/IP, trần dung lượng tải tệp, dọn file mồ côi, cron dọn đĩa định kỳ và trần tiền cứng/mềm cho API bên ngoài/LLM.</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Hỏng một phần &amp; giải cứu tác vụ treo</div><div class="lz-nsub">Timeout ở mọi chặng mạng, suy giảm có chủ đích khi dịch vụ phụ sập, và cơ chế lease + heartbeat để phát hiện worker chết giữa chừng.</div></div></div>
  <div class="lz-node"><span class="lz-badge">6</span><div class="lz-nbody"><div class="lz-ntitle">Triển khai an toàn, đường lùi &amp; vòng đời dữ liệu</div><div class="lz-nsub">Migration CSDL tương thích ngược, smoke-test sau deploy, hộp cát tách khỏi production và quy định lưu giữ/xoá dữ liệu cá nhân.</div></div></div>
</div>

<div class="note-ct"><p><strong>Hai yêu cầu không nói ra rút ra từ thực chiến <code>cuongthai.com</code> và CT Work:</strong></p>
<ul>
  <li><strong>Giải cứu tác vụ treo (lease + heartbeat trên CT Work):</strong> yêu cầu nói ra rất ngắn — <em>"cho agent AI nhận việc trong dự án và làm."</em> Yêu cầu không nói ra là: <em>"nếu agent chết giữa chừng hoặc bị treo thì sao?"</em> Không có lá chắn, đầu việc đó nằm im ở trạng thái <code>IN_PROGRESS</code> mãi mãi chẳng ai biết. CT Work giải bằng cơ chế <strong>lease (thuê việc có hạn)</strong> phải gia hạn bằng <strong>heartbeat (nhịp tim báo còn sống)</strong>, kèm <strong>bộ quét chạy mỗi 60 giây</strong>: lease hết hạn là tự gắn cờ <code>BLOCKED</code> và báo người phụ trách.</li>
  <li><strong>Ranh giới đầu vào &amp; chi phí ngầm (PDF và token LLM):</strong> yêu cầu nói ra là <em>"cho sinh viên hỏi AI về tệp PDF."</em> Thực tế làm lộ hai yêu cầu ngầm: (a) không model nào của cổng đọc được tệp PDF gốc nên backend phải tự rút chữ trước (mất bố cục/ảnh — cần báo rõ cho người dùng ngay từ bước yêu cầu!), và (b) từng có model bỏ qua <code>max_tokens</code> (trả dài gấp hàng chục lần) trong khi model GPT tính tiền cả <code>reasoning_tokens</code> (token suy luận ẩn) — chứng minh chốt trần chi phí phải đặt <strong>bên ngoài</strong> model.</li>
</ul></div>

<p><strong>Chạy thử từng bước — Demo 2 (Đo thật đuôi độ trễ SLI p99 &amp; cơ chế lease/heartbeat trên <code>node:sqlite</code>):</strong> Cả hai phần dưới đây chạy thật hoàn toàn bằng mô-đun có sẵn <code>node:sqlite</code> (<code>DatabaseSync</code> — dùng không cần cờ từ Node 22.13 / 23.4, không phải cài gói ngoài). Phần A nạp 20.000 dòng lịch đặt phòng nhiều trường rồi bấm giờ thật để cho thấy chỉ cần 2% request dính truy vấn không chỉ mục là <code>avg</code> và <code>p95</code> trông vẫn cực đẹp nhưng <code>p99</code> nổ tung và trượt SLO 99%. Phần B dựng đúng cơ chế lease + heartbeat + bộ quét 60 giây kiểu CT Work và chứng minh một agent "xác sống" (zombie) tỉnh dậy muộn không thể ghi đè lên việc đã bị đánh dấu <code>BLOCKED</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sysd-0-2-yeu-cau/02-do-sli-phan-vi-va-lease.mjs</span>
<span class="tok-comment">// Demo chay that bang node:sqlite (DatabaseSync, khong can cai goi ngoai):</span>
<span class="tok-comment">//   Phan A: Do SLI &amp; do tre phan vi (p50/p95/p99) khi 2% request dinh truy van khong chi muc -&gt; thay trung binh noi doi.</span>
<span class="tok-comment">//   Phan B: Kiem chung yeu cau KHONG NOI RA (lease + heartbeat + bo quet 60s chong tac vu treo, kieu CT Work).</span>
<span class="tok-comment">// Chay: node chay/sysd-0-2-yeu-cau/02-do-sli-phan-vi-va-lease.mjs</span>

import { DatabaseSync } from 'node:sqlite';
import { performance } from 'node:perf_hooks';

function percentile(sorted, p) {
  const idx = Math.min(sorted.length - 1, Math.ceil((p / 100) * sorted.length) - 1);
  return sorted[idx];
}

<span class="tok-comment">// ============================================================================</span>
<span class="tok-comment">// PHAN A: DO SLI &amp; DUOI DO TRE (p99) TREN DU LIEU THAT TRONG node:sqlite</span>
<span class="tok-comment">// ============================================================================</span>
const db = new DatabaseSync(':memory:');
db.exec(&#96;
  CREATE TABLE bookings (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    tenant_id TEXT NOT NULL,
    room_code TEXT NOT NULL,
    slot_key TEXT NOT NULL,
    student_code TEXT NOT NULL,
    note TEXT NOT NULL
  );
  CREATE INDEX idx_bookings_tenant_room ON bookings(tenant_id, room_code, slot_key);
&#96;);

<span class="tok-comment">// Nap 20,000 dong du lieu gia lap lich dat phong nhieu truong (multi-tenant)</span>
const insertBooking = db.prepare(
  'INSERT INTO bookings (tenant_id, room_code, slot_key, student_code, note) VALUES (?, ?, ?, ?, ?)'
);
db.exec('BEGIN');
for (let i = 1; i &lt;= 20_000; i++) {
  const tenant = &#96;uni_&#36;{(i % 5) + 1}&#96;;
  const room = &#96;LAB-&#36;{100 + (i % 40)}&#96;;
  const slot = &#96;2026-12-&#36;{String((i % 28) + 1).padStart(2, '0')}T08:00&#96;;
  const student = &#96;SE&#36;{180000 + i}&#96;;
  const note = i % 50 === 0 ? 'urgent-hardware-check-oscilloscope' : 'normal-lab-session-practice';
  insertBooking.run(tenant, room, slot, student, note);
}
db.exec('COMMIT');

const fastStmt = db.prepare(
  'SELECT id, student_code FROM bookings WHERE tenant_id = ? AND room_code = ? AND slot_key = ? LIMIT 10'
);
const slowUnindexedStmt = db.prepare(
  "SELECT COUNT(*) AS cnt FROM bookings WHERE note LIKE '%oscilloscope%' AND student_code LIKE '%9%'"
);

<span class="tok-comment">// Lam nong bo nho dem trang SQLite truoc khi bam gio</span>
fastStmt.all('uni_1', 'LAB-101', '2026-12-01T08:00');
slowUnindexedStmt.get();

const TOTAL_REQUESTS = 400;
const SLO_LATENCY_MS = 1.0; <span class="tok-comment">// Muc tieu SLI: &gt;= 99% truy van hoan thanh trong &lt;= 1.0 ms (tren DB trong RAM)</span>

function runWorkload(slowEveryN) {
  const latencies = [];
  let goodCount = 0;

  for (let i = 1; i &lt;= TOTAL_REQUESTS; i++) {
    const t0 = performance.now();
    if (slowEveryN &gt; 0 &amp;&amp; i % slowEveryN === 0) {
      slowUnindexedStmt.get();
    } else {
      const tenant = &#96;uni_&#36;{(i % 5) + 1}&#96;;
      const room = &#96;LAB-&#36;{100 + (i % 40)}&#96;;
      const slot = &#96;2026-12-&#36;{String((i % 28) + 1).padStart(2, '0')}T08:00&#96;;
      fastStmt.all(tenant, room, slot);
    }
    const elapsed = performance.now() - t0;
    latencies.push(elapsed);
    if (elapsed &lt;= SLO_LATENCY_MS) goodCount++;
  }

  const sorted = [...latencies].sort((a, b) =&gt; a - b);
  const avg = latencies.reduce((s, x) =&gt; s + x, 0) / latencies.length;
  const sli = (goodCount / TOTAL_REQUESTS) * 100;
  return {
    avg,
    p50: percentile(sorted, 50),
    p95: percentile(sorted, 95),
    p99: percentile(sorted, 99),
    max: sorted[sorted.length - 1],
    goodCount,
    sli,
    passed: sli &gt;= 99.0,
  };
}

const cleanRun = runWorkload(0);   <span class="tok-comment">// 100% truy van co chi muc</span>
const tailRun = runWorkload(50);   <span class="tok-comment">// 2% request dinh truy van quet toan bang (8/400)</span>

console.log('=== PHAN A: DO SLI &amp; DUOI DO TRE TREN node:sqlite (20,000 dong, ' + TOTAL_REQUESTS + ' request/luot) ===');
console.log(&#96;Muc tieu SLO: &gt;= 99.0% request hoan thanh &lt;= &#36;{SLO_LATENCY_MS.toFixed(1)} ms&#96;);
for (const [label, r] of [
  ['Luot 1 (100% truy van dung chi muc tenant+room+slot)', cleanRun],
  ['Luot 2 (98% co chi muc + 2% dinh LIKE quet toan bang)', tailRun],
]) {
  console.log(&#96;&#92;n[&#36;{r.passed ? 'DAT SLO' : 'TRUOT SLO'}] &#36;{label}&#96;);
  console.log(
    &#96;  avg=&#36;{r.avg.toFixed(3)}ms | p50=&#36;{r.p50.toFixed(3)}ms | &#96; +
    &#96;p95=&#36;{r.p95.toFixed(3)}ms | p99=&#36;{r.p99.toFixed(3)}ms | max=&#36;{r.max.toFixed(3)}ms&#96;
  );
  console.log(&#96;  SLI (&lt;= &#36;{SLO_LATENCY_MS.toFixed(1)}ms): &#36;{r.goodCount}/&#36;{TOTAL_REQUESTS} (&#36;{r.sli.toFixed(2)}%)&#96;);
}

<span class="tok-comment">// ============================================================================</span>
<span class="tok-comment">// PHAN B: YEU CAU KHONG NOI RA - LEASE + HEARTBEAT + BO QUET 60s (CT WORK)</span>
<span class="tok-comment">// ============================================================================</span>
db.exec(&#96;
  CREATE TABLE agent_tasks (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    owner_agent TEXT,
    status TEXT NOT NULL CHECK (status IN ('OPEN', 'IN_PROGRESS', 'DONE', 'BLOCKED')),
    lease_expires_at INTEGER,
    alert_note TEXT
  );
&#96;);

const LEASE_TTL_SEC = 60;
const insertTask = db.prepare(
  'INSERT INTO agent_tasks (id, title, owner_agent, status, lease_expires_at, alert_note) VALUES (?, ?, ?, ?, ?, ?)'
);
const claimTask = db.prepare(
  "UPDATE agent_tasks SET owner_agent = ?, status = 'IN_PROGRESS', lease_expires_at = ? WHERE id = ? AND status = 'OPEN'"
);
const heartbeatTask = db.prepare(
  "UPDATE agent_tasks SET lease_expires_at = ? WHERE id = ? AND owner_agent = ? AND status = 'IN_PROGRESS'"
);
const completeTask = db.prepare(
  "UPDATE agent_tasks SET status = 'DONE', lease_expires_at = NULL WHERE id = ? AND owner_agent = ? AND status = 'IN_PROGRESS' AND lease_expires_at &gt; ?"
);
const scanExpired = db.prepare(
  "UPDATE agent_tasks SET status = 'BLOCKED', alert_note = ? WHERE status = 'IN_PROGRESS' AND lease_expires_at &lt;= ?"
);

insertTask.run('TASK-101', 'Xuat bao cao lich lab thang 12', null, 'OPEN', null, null);
insertTask.run('TASK-102', 'Dong bo 500 cam bien nhiet do', null, 'OPEN', null, null);

console.log('&#92;n=== PHAN B: YEU CAU NGAM - LEASE + HEARTBEAT + BO QUET 60 GIAY ===');
<span class="tok-comment">// Moc t = 0s: hai agent nhan hai viec, moi lease co han 60 giay</span>
claimTask.run('agent-alpha', 0 + LEASE_TTL_SEC, 'TASK-101');
claimTask.run('agent-beta', 0 + LEASE_TTL_SEC, 'TASK-102');
console.log('t=000s: agent-alpha nhan TASK-101 (het han t=60s); agent-beta nhan TASK-102 (het han t=60s).');

<span class="tok-comment">// Moc t = 40s: agent-alpha gui heartbeat gia han them 60s (den t=100s); agent-beta bi treo/chet</span>
heartbeatTask.run(40 + LEASE_TTL_SEC, 'TASK-101', 'agent-alpha');
console.log('t=040s: agent-alpha gui heartbeat -&gt; gia han lease den t=100s. agent-beta IM LANG (chet giua chung).');

<span class="tok-comment">// Moc t = 60s: bo quet dinh ky 60 giay chay</span>
const expired = scanExpired.run('Lease het han tai t=60s - bao nguoi phu trach', 60);
console.log(&#96;t=060s: bo quet 60s chay -&gt; phat hien &#36;{expired.changes} viec het han lease -&gt; gan co BLOCKED.&#96;);

<span class="tok-comment">// Moc t = 75s: agent-alpha xong viec hop le; agent-beta (zombie) tinh day co ghi DONE</span>
const alphaDone = completeTask.run('TASK-101', 'agent-alpha', 75);
const zombieAttempt = completeTask.run('TASK-102', 'agent-beta', 75);
console.log(&#96;t=075s: agent-alpha ghi DONE -&gt; changes=&#36;{alphaDone.changes} (hop le).&#96;);
console.log(&#96;t=075s: agent-beta (zombie) tinh day ghi DONE sau khi mat lease -&gt; changes=&#36;{zombieAttempt.changes} (BI CHAN).&#96;);

const finalRows = db.prepare('SELECT id, owner_agent, status, alert_note FROM agent_tasks ORDER BY id').all();
console.log('&#92;nTrang thai cuoi cung trong CSDL:');
for (const row of finalRows) {
  console.log(&#96;  &#36;{row.id} | owner=&#36;{row.owner_agent} | status=&#36;{row.status} | note=&#36;{row.alert_note ?? '-'}&#96;);
}

db.close();</code></pre>

<p>Output thật đo trên máy soạn (macOS arm64, Node v26.8.1 — một lần chạy; trên máy bạn con số mili-giây sẽ khác nhẹ tuỳ CPU, nhưng độ chênh giữa <code>avg</code> với <code>p99</code> và chuyển trạng thái lease luôn giữ nguyên bản chất):</p>

<div class="out">=== PHAN A: DO SLI &amp; DUOI DO TRE TREN node:sqlite (20,000 dong, 400 request/luot) ===
Muc tieu SLO: &gt;= 99.0% request hoan thanh &lt;= 1.0 ms

[DAT SLO] Luot 1 (100% truy van dung chi muc tenant+room+slot)
  avg=0.006ms | p50=0.005ms | p95=0.007ms | p99=0.011ms | max=0.157ms
  SLI (&lt;= 1.0ms): 400/400 (100.00%)

[TRUOT SLO] Luot 2 (98% co chi muc + 2% dinh LIKE quet toan bang)
  avg=0.040ms | p50=0.006ms | p95=0.011ms | p99=1.675ms | max=1.792ms
  SLI (&lt;= 1.0ms): 392/400 (98.00%)

=== PHAN B: YEU CAU NGAM - LEASE + HEARTBEAT + BO QUET 60 GIAY ===
t=000s: agent-alpha nhan TASK-101 (het han t=60s); agent-beta nhan TASK-102 (het han t=60s).
t=040s: agent-alpha gui heartbeat -&gt; gia han lease den t=100s. agent-beta IM LANG (chet giua chung).
t=060s: bo quet 60s chay -&gt; phat hien 1 viec het han lease -&gt; gan co BLOCKED.
t=075s: agent-alpha ghi DONE -&gt; changes=1 (hop le).
t=075s: agent-beta (zombie) tinh day ghi DONE sau khi mat lease -&gt; changes=0 (BI CHAN).

Trang thai cuoi cung trong CSDL:
  TASK-101 | owner=agent-alpha | status=DONE | note=-
  TASK-102 | owner=agent-beta | status=BLOCKED | note=Lease het han tai t=60s - bao nguoi phu trach</div>

<p>Đọc kỹ hai kết quả vừa đo. Ở <strong>Phần A</strong>, dù chỉ có 8 trên 400 truy vấn (2%) dính lệnh <code>LIKE '%oscilloscope%'</code> quét toàn bảng, độ trễ trung bình vẫn đẹp như mơ ở <code>0,040ms</code> — nhanh hơn ngưỡng <code>1,0ms</code> tới 25 lần — và thậm chí <code>p95</code> vẫn chỉ <code>0,011ms</code>. Vậy mà <code>p99</code> đã vọt gấp hơn <strong>150 lần</strong> (từ <code>0,011ms</code> lên <code>1,675ms</code>) khiến dịch vụ <strong>TRƯỢT SLO 99%</strong> (<code>98,00%</code>). Ở <strong>Phần B</strong>, mệnh đề điều kiện <code>WHERE status = 'IN_PROGRESS' AND lease_expires_at &gt; ?</code> biến một yêu cầu ngầm thành bất biến cưỡng chế ở tầng CSDL: ngay khi bộ quét 60 giây đánh dấu <code>TASK-102</code> là <code>BLOCKED</code>, cú ghi muộn của agent xác sống trả <code>changes=0</code> và không thể xoá dấu vết cảnh báo.</p>

<p><strong>Ghi chú khi lên PostgreSQL production:</strong> SQLite chạy trong cùng tiến trình và không có cú pháp <code>SELECT … FOR UPDATE SKIP LOCKED</code>. Khi mang đúng yêu cầu lease này sang cụm nhiều worker Node.js hoặc Spring Boot chạy PostgreSQL (học kỹ ở Chương 9), bạn nhận việc tiếp theo nguyên tử bằng <code>SKIP LOCKED</code> để hai worker không bao giờ giật cùng một việc (đoạn SQL PostgreSQL minh hoạ này không chạy trong bài — cần máy chủ PostgreSQL; hành vi bảo vệ trạng thái tương đương đã chạy thật ở Demo 2 phía trên):</p>

<pre><code class="language-sql"><span class="tok-comment">-- Mau PostgreSQL production: nhan 1 viec OPEN an toan giua nhieu worker</span>
<span class="tok-keyword">WITH</span> next_task <span class="tok-keyword">AS</span> (
  <span class="tok-keyword">SELECT</span> id
  <span class="tok-keyword">FROM</span> agent_tasks
  <span class="tok-keyword">WHERE</span> tenant_id = $1 <span class="tok-keyword">AND</span> status = <span class="tok-string">'OPEN'</span>
  <span class="tok-keyword">ORDER BY</span> created_at <span class="tok-keyword">ASC</span>
  <span class="tok-keyword">FOR UPDATE SKIP LOCKED</span>
  <span class="tok-keyword">LIMIT</span> 1
)
<span class="tok-keyword">UPDATE</span> agent_tasks
<span class="tok-keyword">SET</span> owner_agent = $2,
    status = <span class="tok-string">'IN_PROGRESS'</span>,
    lease_expires_at = <span class="tok-keyword">NOW</span>() + <span class="tok-keyword">INTERVAL</span> <span class="tok-string">'60 seconds'</span>
<span class="tok-keyword">FROM</span> next_task
<span class="tok-keyword">WHERE</span> agent_tasks.id = next_task.id
<span class="tok-keyword">RETURNING</span> agent_tasks.*;</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — coi yêu cầu không nói ra là "phần làm đẹp, code xong tính năng rồi vá sau".</strong> Bạn không thể "dán thêm" cột cách ly <code>tenant_id</code>, khoá idempotency, bảng kiểm toán hay cơ chế lease ngay đêm trước khi ra mắt mà không đập đi sửa lại nửa bộ schema và hợp đồng API. Chốt chúng trong Bản yêu cầu một trang tốn 30 phút; vá sau khi đã deploy tốn hàng tuần — hoặc chỉ xảy ra sau khi đã nổ sự cố.</p></div>

<h3>5. Nếu… thì sao? Và góc kẻ xấu khi bản yêu cầu có lỗ hổng</h3>

<div class="callout warn"><p><strong>Nếu… thì sao?</strong> (1) <em>"Nếu giảng viên SWP391 hoặc quản lý sản phẩm bất ngờ mở rộng yêu cầu từ 1 trường lên 50 trường khi chỉ còn hai tuần nữa là bảo vệ?"</em> Nhờ bạn đã viết rõ <code>non_goals_v1</code> và <code>revisit_trigger</code> trong bản yêu cầu, bạn không hoảng loạn đập CSDL ra chia mảnh — bạn chỉ vào đánh đổi đã chốt: ra mắt v1 đúng hạn với cột <code>tenant_id</code> đã đặt sẵn trong bảng (chi phí chuẩn bị rất rẻ), và xếp nâng cấp đa trường (PITR, bản sao đọc, tách CSDL) sang Giai đoạn 2. (2) <em>"Nếu khách hàng khăng khăng giữ ngân sách $20/tháng trên 1 VPS nhưng vẫn đòi 99,99% uptime và RPO = 0?"</em> Chạy ngay Demo 1 trước mặt họ: chứng minh bằng số rằng 99,99% chỉ còn 4,32 phút/tháng và RPO = 0 bắt buộc phải có ít nhất hai nút CSDL đồng bộ, rồi đưa hai lựa chọn rõ ràng — tăng ngân sách, hoặc chốt 99,5%–99,9% kèm sao lưu hằng ngày/PITR.</p></div>

<div class="callout danger"><p><strong>Góc kẻ xấu — khi lỗ hổng trong bản yêu cầu biến thành lỗ hổng bảo mật thật:</strong></p>
<ul>
  <li><strong>Quên yêu cầu phân quyền &amp; cách ly tenant → Lỗi IDOR (Insecure Direct Object Reference — truy cập trực tiếp đối tượng trái phép):</strong> bản chức năng chỉ viết <em>"GET /api/bookings/:id trả về chi tiết lượt đặt."</em> Kẻ xấu đổi <code>id=1042</code> thành <code>id=1043</code> là đọc sạch lịch cả trường hoặc huỷ lịch phòng lab của người khác. <strong>Cách phòng:</strong> đưa luật kiểm tra quyền sở hữu + <code>tenant_id</code> vào mọi truy vấn và viết test tự động chặn truy cập chéo tenant.</li>
  <li><strong>Quên hạn mức &amp; trần chi phí → Đánh sập ví (Denial of Wallet) &amp; làm đầy ổ đĩa:</strong> đặc tả quên giới hạn dung lượng tệp, rate limit và trần AI. Một script tải lên tệp khổng lồ làm đĩa VPS chạm 100% (chết PostgreSQL) hoặc bắn hàng nghìn câu hỏi AI suốt đêm đốt sạch thẻ tín dụng. <strong>Cách phòng:</strong> giới hạn cỡ tệp, rate limit theo user + IP, đẩy media sang R2 miễn phí egress, và đặt trần tiền AI hai mức (mềm/cứng, mặc định TẮT job nền).</li>
  <li><strong>Quên timeout &amp; tách đường bất đồng bộ → Khuếch đại nghẽn (Slow-endpoint amplification):</strong> đặc tả để tác vụ xuất báo cáo/AI chạy đồng bộ không timeout. Kẻ xấu mở vài chục kết nối đồng thời giữ chặt mọi kết nối CSDL hoặc worker khiến người dùng thật ăn <code>502</code>/<code>504</code>/<code>524</code>. <strong>Cách phòng:</strong> tách việc chậm sang <code>202 Accepted</code> + hàng đợi, đặt timeout chặt ở nginx và PostgreSQL, và bỏ bớt tải nhanh khi quá ngưỡng.</li>
</ul>
<p>Bạn sẽ học bài bản về mô hình hoá mối đe doạ ở khoá <a href="/courses/threat-modeling">Threat Modeling &amp; Secure Design</a>, quy định bảo vệ dữ liệu cá nhân ở <a href="/courses/privacy-data-law">Privacy &amp; Data Protection Law</a>, và quy trình trực ứng phó sự cố ở <a href="/courses/incident-response">Incident Response &amp; SRE On-call</a>.</p></div>

<h3>6. Quy trình 4 bước chuyển mọi ý tưởng mơ hồ thành bản yêu cầu ký được</h3>
<p>Áp dụng đúng danh sách kiểm 4 bước này cho <a href="/courses/system-design/learn?lessonSlug=sysd-0-3-lab">Lab 0</a>, mọi bài case study Chương 4–11 và <a href="/courses/system-design/learn?lessonSlug=sysd-13-1-yeu-cau">dự án cuối khoá LabFlow ở Chương 13</a>:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Khoá FR + Phi mục tiêu</span><span class="lz-d">Viết 3–5 luồng chức năng cốt lõi và ít nhất 3 Phi mục tiêu (Non-Goals) rõ ràng để phạm vi không phình ngầm.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Định lượng Ai / Bao nhiêu / Ở đâu</span><span class="lz-d">Ghi rõ DAU, khung giờ đỉnh đồng thời, điều kiện mạng phía client và khu vực địa lý người dùng.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Đặt NFR &amp; chạy kiểm khả thi</span><span class="lz-d">Gán p99/TTFT theo từng luồng, SLO sẵn sàng, RPO/RTO theo tầng dữ liệu và chạy <code>01-kiem-tra-yeu-cau-va-slo.mjs</code> đối chiếu tiền, đội, thời hạn.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Đóng dấu 6 nhóm yêu cầu ngầm</span><span class="lz-d">Rà đủ phân quyền tenant, idempotency, quan sát được, trần chi phí, lease/timeout và diễn tập phục hồi backup trước khi vẽ C4.</span></div>
</div>

<h3>Ở công ty làm thế nào</h3>
<ul>
  <li><strong>Review yêu cầu trước khi review kiến trúc:</strong> ở công ty bài bản, trang đầu tiên của mọi Design Doc (bạn sẽ viết trọn vẹn ở <a href="/courses/system-design/learn?lessonSlug=sysd-12-1-design-doc">Bài 12.1</a>) luôn là Bối cảnh, Mục tiêu, Phi mục tiêu, SLO và Ràng buộc. Nếu cả nhóm chưa đồng ý trang đầu, chưa ai mất công tranh luận dùng Redis hay Kafka.</li>
  <li><strong>Thương lượng SLO bằng ngân sách lỗi (Error Budget):</strong> thay vì dev hứa bừa 99,99% hoặc Product đòi không bao giờ sập nhưng vẫn ép ra tính năng 10 lần/ngày, hai bên ký chung một SLO (ví dụ 99,9% = 43,2 phút/tháng). Cạn ngân sách lỗi thì tạm dừng tính năng mới để tập trung sửa độ ổn định (chuẩn sách Google SRE).</li>
  <li><strong>Ghi rõ ngưỡng xem lại (Revisit trigger) cạnh ràng buộc:</strong> chọn kiến trúc monolith trên một máy được đánh giá rất cao khi bạn nêu rõ ràng buộc tiền/đội kèm con số kích hoạt nâng cấp (ví dụ: "tách PostgreSQL khỏi VPS khi CPU bền vững &gt; 70% hoặc dung lượng CSDL &gt; 50 GB").</li>
  <li><strong>Checklist sẵn sàng ra mắt (PRR — Production Readiness Review):</strong> trước khi lên production, cả công ty outsourcing như FPT Software lẫn công ty sản phẩm đều kiểm đủ danh sách yêu cầu ngầm: bằng chứng đã khôi phục thử backup, rate limit, cách ly secret, chính sách giữ log và kế hoạch rollback.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ul>
  <li><strong>[Intern / Fresher] "Yêu cầu chức năng (Functional) khác yêu cầu phi chức năng (Non-Functional) ở điểm nào? Cho ví dụ cụ thể trên hệ đặt phòng lab."</strong><br>
  <em>Trả lời mẫu:</em> "Yêu cầu chức năng mô tả hệ thống <em>làm được việc gì</em> cho người dùng — ví dụ sinh viên tìm khung giờ trống và đặt phòng lab. Yêu cầu phi chức năng mô tả hệ thống phải làm việc đó <em>tốt đến mức nào</em> trong điều kiện thật — ví dụ API xem phòng đạt p99 ≤ 300 ms, tuyệt đối không hai người đặt trùng một khung giờ (nhất quán mạnh), sẵn sàng 99,5% trong 30 ngày và dữ liệu đặt phòng chịu được hỏng đĩa với RPO ≤ 24 giờ."<br>
  <em>Đào sâu "vì sao?":</em> "Vì sao cần ghi thêm mục Phi mục tiêu (Non-Goals) khi không ai hỏi?" → Để bảo vệ thời gian kỹ thuật khỏi việc phình phạm vi ngầm và làm rõ những giả định nào đang cố ý để sang giai đoạn sau.<br>
  <em>Lỗi hay gặp:</em> Chỉ viết tính từ chung chung ("nhanh, bảo mật, mở rộng tốt") mà không gắn con số đo được vào từng luồng cụ thể.</li>

  <li><strong>[Intern / Fresher → 1 năm] "Tính sẵn sàng (Availability) và Độ bền dữ liệu (Durability) khác nhau thế nào? RPO và RTO nghĩa là gì?"</strong><br>
  <em>Trả lời mẫu:</em> "Availability là tỉ lệ thời gian hoặc request hệ thống phục vụ thành công (giống giờ mở cửa của cửa hàng). Durability là khả năng giữ dữ liệu đã ghi không bị mất khi phần cứng hỏng (giống két sắt chống cháy — thể hiện qua xác suất bền lưu trữ và RPO khi gặp thảm hoạ). Còn RPO và RTO là cặp chỉ số Khôi phục thảm hoạ (Disaster Recovery): RPO giới hạn lượng thời gian tối đa của dữ liệu mới nhất chấp nhận bị mất (gắn với Durability), trong khi RTO giới hạn thời gian gián đoạn tối đa để khôi phục hệ thống chạy lại sau sự cố (ăn trực tiếp vào ngân sách downtime của Availability)."<br>
  <em>Đào sâu "vì sao?":</em> "Tại sao không đặt RPO = 0 cho mọi bảng trong cơ sở dữ liệu?" → RPO = 0 đòi hỏi nhân bản đồng bộ giữa nhiều nút, làm tăng độ trễ lệnh ghi và chi phí hạ tầng; cache tạm hay log ít quan trọng không đáng trả giá đó, trong khi sổ cái tiền thì bắt buộc.<br>
  <em>Lỗi hay gặp:</em> Nói "hệ thống có uptime 99,9% nên sẽ không mất dữ liệu" — uptime không hề đảm bảo sao lưu hay chống hỏng đĩa.</li>

  <li><strong>[1–2 năm] "Product Manager đòi 99,99% uptime và độ trễ p99 &lt; 100 ms cho người dùng ở cả Việt Nam lẫn Mỹ, nhưng ngân sách chỉ $30/tháng, đội có 2 người và làm trong 8 tuần. Em trả lời thế nào?"</strong><br>
  <em>Trả lời mẫu:</em> "Em sẽ chỉ thẳng ba xung đột bằng con số ngay từ đầu thay vì gật đầu rồi vỡ trận. Thứ nhất, 99,99% chỉ còn 4,32 phút chết mỗi tháng — không thể đảm bảo trên 1 VPS $30 với 2 người không có ca trực 24/7. Thứ hai, phục vụ ghi/đọc động dưới 100 ms từ một vùng duy nhất cho cả Việt Nam và Mỹ trái với giới hạn vật lý RTT xuyên Thái Bình Dương. Thứ ba, hạn 8 tuần cần tập trung tính năng lõi. Em sẽ đề xuất phương án rõ ràng: ra mắt 1 vùng chính với SLO 99,5%–99,9% kèm CDN cho nội dung tĩnh, hoặc tăng ngân sách và thời gian nếu thật sự bắt buộc HA đa vùng."<br>
  <em>Đào sâu "vì sao?":</em> "Nếu họ vẫn muốn trang mở nhanh ở Mỹ trong cùng ngân sách thì sao?" → Đưa tài nguyên tĩnh và dữ liệu đọc công khai lên CDN toàn cầu (giảm mạnh độ trễ đọc với chi phí thấp) nhưng nói thẳng phần ghi động vẫn chịu độ trễ RTT về vùng chính.<br>
  <em>Lỗi hay gặp:</em> Nhận bừa các yêu cầu mâu thuẫn nhau hoặc chỉ nói "không làm được" mà không đề xuất lộ trình thay thế theo giai đoạn.</li>

  <li><strong>[3+ năm] "Vì sao nhiều hệ thống vượt qua hết mọi bài test chức năng vẫn gặp sự cố hoặc bị khai thác ngay tuần đầu lên production? Em thường tìm những 'yêu cầu không nói ra' nào đầu tiên?"</strong><br>
  <em>Trả lời mẫu:</em> "Test chức năng thường chỉ kiểm luồng suôn sẻ ở tải thấp. Sự cố tuần đầu đến từ thực tế vận hành và kẻ xấu không ai ghi trong đề bài: thiếu kiểm tra tenant/quyền sở hữu (IDOR), gửi trùng trên mạng chập chờn (thiếu idempotency), upload/vòng lặp AI không trần (đánh sập ví hoặc đầy đĩa), truy vấn đuôi thiếu chỉ mục làm nổ p99 dù trung bình rất đẹp, và tác vụ nền treo vĩnh viễn khi worker chết (thiếu lease và heartbeat). Em rà 6 lá chắn này ngay lúc review thiết kế trước khi khoá schema."<br>
  <em>Đào sâu "vì sao?":</em> "Làm sao chứng minh yêu cầu ngầm như độ bền sao lưu thật sự hoạt động?" → Đặt lịch tự động khôi phục bản sao lưu vào một CSDL hộp cát, đối chiếu số dòng và chạy smoke-test — bản sao lưu chưa từng phục hồi thử chỉ là giả định, chưa phải cam kết.<br>
  <em>Lỗi hay gặp:</em> Chỉ liệt kê vài trường hợp biên của giao diện mà quên mất trần chi phí, cơ chế tự hồi phục vận hành và góc tấn công.</li>
</ul>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
  <li><strong>Chạy bộ kiểm khả thi và bắt xung đột yêu cầu:</strong> chạy <code>node chay/sysd-0-2-yeu-cau/01-kiem-tra-yeu-cau-va-slo.mjs</code> để xem vì sao Hồ sơ 1 và Hồ sơ 2 khả thi còn Hồ sơ 3 nổ 4 xung đột. Sau đó thử đúng ràng buộc đồ án của bạn qua biến môi trường: <code>SLO_PERCENT=99.9 RPO_MINUTES=15 RTO_MINUTES=30 BUDGET_USD=15 TEAM_SIZE=1 REGIONS=1 node chay/sysd-0-2-yeu-cau/01-kiem-tra-yeu-cau-va-slo.mjs</code> và ghi lại các cảnh báo/xung đột nào bật lên.</li>
  <li><strong>Thêm một luật bắt xung đột mới vào Demo 1:</strong> mở <code>chay/sysd-0-2-yeu-cau/01-kiem-tra-yeu-cau-va-slo.mjs</code> và thêm luật kiểm số 6 trong hàm <code>evaluateRequirements</code>: nếu <code>spec.rtoMinutes &lt; 10</code> mà <code>spec.budgetMonthlyUsd &lt; 80</code>, thêm một dòng <code>[XUNG DOT]</code> giải thích rằng khôi phục dưới 10 phút đòi hỏi máy dự phòng nóng (warm standby) + failover tự động, không thể làm bằng tay trên một VPS rẻ. Chạy lại với <code>SLO_PERCENT=99.9 RPO_MINUTES=15 RTO_MINUTES=5 BUDGET_USD=35 node chay/sysd-0-2-yeu-cau/01-kiem-tra-yeu-cau-va-slo.mjs</code> để xác nhận luật mới bắt đúng.</li>
  <li><strong>Thí nghiệm đuôi độ trễ và lease trong Demo 2:</strong> chạy <code>node chay/sysd-0-2-yeu-cau/02-do-sli-phan-vi-va-lease.mjs</code>. Sau đó mở tệp, sửa <code>runWorkload(50)</code> thành <code>runWorkload(200)</code> (chỉ 0,5% truy vấn chậm = 2/400) rồi chạy lại — quan sát chỉ số <code>SLI</code> tăng lên <code>99.50%</code> và chuyển sang <code>[DAT SLO]</code> dù <code>max</code> vẫn cao! Tiếp tục thử quy tắc <strong>chu kỳ heartbeat &lt; <code>LEASE_TTL_SEC</code></strong> ở Phần B: hạ <code>LEASE_TTL_SEC</code> xuống <code>30</code>, đồng thời dời mốc heartbeat của <code>agent-alpha</code> về <code>t=20s</code> (gia hạn tới <code>t=50s</code>), đổi tham số thời điểm của <code>scanExpired</code> thành <code>35</code> (chỉ khoá <code>BLOCKED</code> mình <code>agent-beta</code> im lặng ở <code>t=35s</code>), và cho <code>agent-alpha</code> gọi <code>completeTask</code> ở <code>t=45s</code> (hoặc gửi thêm một nhịp heartbeat ở <code>t=48s</code> gia hạn tới <code>t=78s</code> trước khi ghi <code>DONE</code> lúc <code>t=75s</code>, vì <code>completeTask</code> kiểm điều kiện chặt <code>lease_expires_at &gt; t</code>) — quan sát vì sao nếu giữ nhịp heartbeat <code>t=40s</code> (&gt; TTL <code>30s</code>) hoặc ghi <code>DONE</code> quá hạn <code>t=50s</code> thì ngay cả worker đang sống cũng bị hết lease.</li>
  <li><strong>Viết Bản yêu cầu một trang cho dự án cuối khoá của bạn:</strong> chép mẫu YAML ở Mục 1 thành tệp <code>docs/requirements/my-capstone-v1.yaml</code> cho đề tài bạn đã chọn ở Mục 0 (LabFlow AI hoặc một trong 5 biến thể), điền đủ ít nhất 4 FR, 3 Phi mục tiêu, DAU/đỉnh đồng thời, p99/TTFT theo từng luồng, SLO, RPO/RTO, ràng buộc tiền/đội/thời hạn và 4 lá chắn yêu cầu ngầm.</li>
</ol>
<p><strong>Đạt khi:</strong> bạn có (1) bản sửa <code>01-kiem-tra-yeu-cau-va-slo.mjs</code> bắt được xung đột <code>RTO &lt; 10 phút</code> với ngân sách thấp, (2) output chạy thật từ <code>02-do-sli-phan-vi-va-lease.mjs</code> cho thấy mốc đổi <code>SLI</code> giữa 0,5% và 2% cùng dòng chặn agent zombie, và (3) một tệp YAML yêu cầu một trang sẵn sàng đưa sang <a href="/courses/system-design/learn?lessonSlug=sysd-0-3-lab">Lab 0</a>.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Functional Requirement (Yêu cầu chức năng)</span><span class="v">Hành vi hoặc tính năng cụ thể mà hệ thống phải thực hiện cho người dùng (trả lời câu hỏi "làm cái gì").</span></div>
  <div class="kv"><span class="k">Non-Functional Requirement (Yêu cầu phi chức năng)</span><span class="v">Chỉ tiêu chất lượng đo được như độ trễ p99, tính sẵn sàng, độ bền dữ liệu, bảo mật và chi phí ("tốt tới mức nào").</span></div>
  <div class="kv"><span class="k">Non-Goals (Phi mục tiêu)</span><span class="v">Danh sách tính năng hoặc quy mô ghi rõ là KHÔNG hỗ trợ trong phiên bản hiện tại để chống phình phạm vi.</span></div>
  <div class="kv"><span class="k">SLI / SLO / SLA (Chỉ số / Mục tiêu / Cam kết mức dịch vụ)</span><span class="v">SLI là con số đo thật, SLO là mục tiêu nội bộ trong khung thời gian, SLA là cam kết hợp đồng có phạt/đền bù.</span></div>
  <div class="kv"><span class="k">Tail Latency p99 &amp; TTFT (Độ trễ đuôi &amp; Thời gian tới chữ đầu)</span><span class="v">p99 là mốc chỉ 1% request chậm hơn nó; TTFT là thời gian từ lúc gửi câu hỏi AI tới khi ký tự đầu tiên hiện ra.</span></div>
  <div class="kv"><span class="k">Durability &amp; Disaster Recovery — RPO / RTO (Độ bền dữ liệu &amp; Khôi phục thảm hoạ)</span><span class="v">Durability là khả năng không mất dữ liệu đã ghi khi phần cứng hỏng; trong cặp chỉ số khôi phục thảm hoạ, RPO giới hạn lượng dữ liệu chấp nhận mất (gắn với Durability) còn RTO giới hạn thời gian gián đoạn để khôi phục dịch vụ (gắn với Availability).</span></div>
  <div class="kv"><span class="k">Constraints &amp; Revisit Trigger (Ràng buộc &amp; Ngưỡng xem lại)</span><span class="v">Giới hạn cứng về tiền, đội, thời gian đi kèm mốc chỉ số cụ thể báo hiệu khi nào cần nâng cấp kiến trúc.</span></div>
  <div class="kv"><span class="k">Unspoken Requirements (Yêu cầu không nói ra)</span><span class="v">Các luật vận hành và bảo mật sống còn mà khách hàng ít nhắc tới (cách ly tenant, idempotency, trần chi phí, lease, rollback).</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Không bao giờ vẽ hộp kiến trúc từ một câu ý tưởng mơ hồ: chốt trước <strong>Yêu cầu chức năng</strong>, mục <strong>Phi mục tiêu (Non-Goals)</strong> và chân dung <strong>Ai / Bao nhiêu / Ở đâu</strong> (tách rạch ròi tổng tài khoản, DAU và đỉnh đồng thời).</li>
  <li>Đặt SLO độ trễ riêng cho từng luồng (<code>p99</code> cho đọc/ghi, <strong>TTFT</strong> cho AI stream, <code>202 Accepted</code> cho việc dài) — số trung bình và ngay cả <code>p95</code> đều che giấu một truy vấn quét toàn bảng chiếm 2% làm trượt SLO 99%.</li>
  <li>Mỗi "con số 9" tính sẵn sàng thêm vào cắt ngân sách thời gian chết đi 10 lần (<code>99,9%</code> = 43,2 phút; <code>99,99%</code> = 4,32 phút — nhỏ hơn cả một sự cố 502 kéo dài 7 phút) và kéo theo chi phí vận hành tăng mạnh.</li>
  <li>Không bao giờ nhầm <strong>Availability</strong> (giờ mở cửa) với <strong>Durability</strong> (két sắt giữ tiền): chốt cặp chỉ số khôi phục thảm hoạ theo từng tầng dữ liệu — <strong>RPO</strong> (lượng dữ liệu chấp nhận mất, gắn với Durability) và <strong>RTO</strong> (thời gian khôi phục dịch vụ, gắn với Availability) — để chỉ trả tiền cho PITR hay nhân bản đồng bộ ở nơi dữ liệu thật sự xứng đáng.</li>
  <li>Coi <strong>tiền, đội ngũ và thời hạn</strong> là đầu vào kiến trúc hạng nhất, kiểm chéo xung đột bằng mã trước khi code, và luôn ghi kèm <strong>ngưỡng xem lại kiến trúc (revisit trigger)</strong>.</li>
  <li>Chủ động săn đủ 6 nhóm <strong>yêu cầu không nói ra</strong> (phân quyền tenant, idempotency, quan sát được, trần chi phí, giải cứu tác vụ treo bằng lease/heartbeat, deploy an toàn) — bước tiếp theo, áp trọn bộ đồ nghề Mục 0 và bản yêu cầu này vào <a href="/courses/system-design/learn?lessonSlug=sysd-0-3-lab">Lab 0</a> rồi sang đo đạc thật ở <a href="/courses/system-design/learn?lessonSlug=sysd-1-1-uoc-luong">Chương 1</a>.</li>
</ul>

<a class="link-card" href="https://sre.google/sre-book/table-of-contents/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Sách Google Site Reliability Engineering (SRE Book)</span><span class="lc-sub">Tài liệu chính thức miễn phí về SLI, SLO, SLA và cách dùng ngân sách lỗi để cân bằng giữa tốc độ ra tính năng với độ ổn định.</span></span>
</a>
<a class="link-card" href="https://github.com/donnemartin/system-design-primer" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">System Design Primer (GitHub)</span><span class="lc-sub">Kho tài liệu mở uy tín về cách làm rõ yêu cầu, ràng buộc, đánh đổi và ước lượng trước khi thiết kế thành phần hệ thống.</span></span>
</a>
<a class="link-card" href="https://aws.amazon.com/builders-library/" target="_blank" rel="noopener">
  <span class="lc-ico">🏗️</span>
  <span class="lc-body"><span class="lc-title">Amazon Builders' Library</span><span class="lc-sub">Loạt bài kỹ thuật thực chiến về timeout, gửi lại an toàn, bỏ bớt tải và thiết kế cho hỏng hóc từ những yêu cầu vận hành ngầm.</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/" target="_blank" rel="noopener">
  <span class="lc-ico">🐘</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức PostgreSQL</span><span class="lc-sub">Nguồn tra cứu chuẩn về sao lưu, đẩy WAL liên tục (Point-in-Time Recovery), nhân bản đồng bộ và khoá dòng (<code>SKIP LOCKED</code>).</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">🟢</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Node.js API</span><span class="lc-sub">Tài liệu chuẩn về <code>node:sqlite</code> (<code>DatabaseSync</code>) và <code>node:perf_hooks</code> dùng để đo phân vị SLI thật trong Demo 2.</span></span>
</a>
</div>
`,
    },
    {
      title: "0.3 — 🧪 Lab 0: Audit UniPrint & 🛠 Project Milestone 0|||0.3 — 🧪 Lab 0: Kiểm toán thiết kế UniPrint & 🛠 Mốc dự án 0",
      slug: "sysd-0-3-lab",
      type: "EXERCISE",
      isFreePreview: true,
      description: "Tổng hợp toàn bộ Chương 0 qua bài lab thực chiến kiểm toán hệ thống UniPrint (ước lượng tải/chi phí, gỡ xung đột SLO/RPO, chốt hộp cát, SQLite chống đặt trùng & chỉ mục p99) và hoàn thành Mốc dự án 0 cho đề tài xuyên khoá của bạn.",
      content: `
${G00_3}
<div class="ml-en">
<span class="eyebrow">Chapter 0 · Lesson 0.3 · Lab &amp; Project Milestone 0</span>
<h2>Lab 0 &amp; Milestone 0: Turn a vague brief into a verified Stage-1 blueprint</h2>
<p class="lead">Reading about numbers, SLOs, C4 diagrams, and SQL constraints does not stick until you catch broken designs with your own hands. In this lab you audit a flawed campus system brief (UniPrint), repair four real Chapter 0 defects in runnable Node.js + SQLite code, and then ship Project Milestone 0 for your own course-long topic.</p>

<div class="callout ok"><p><strong>Synthesis of Chapter 0:</strong> This lab pulls together every tool you learned in <a href="/courses/system-design/learn?lessonSlug=sysd-0-8-bat-dau-tai-day">Lesson 0.8 (Numbers before boxes)</a>, <a href="/courses/system-design/learn?lessonSlug=sysd-0-9-bat-dau-hoc-xong">Lesson 0.9 (Beyond 45-minute interviews)</a>, <a href="/courses/system-design/learn?lessonSlug=sysd-0-1-cai-dat">Lesson 0.1 (Toolbox &amp; C4)</a>, and <a href="/courses/system-design/learn?lessonSlug=sysd-0-2-yeu-cau">Lesson 0.2 (Requirements &amp; SLOs)</a>. The sample scenario below (<strong>UniPrint</strong>) is deliberately <em>not</em> one of the five suggested course topics: it teaches the engineering moves without giving away the answers for your own Milestone 0.</p></div>

<h3>1. Real-world brief &amp; Lab 0 assignment: Rescue UniPrint before writing feature code</h3>
<p>Think of this lab like checking a building blueprint and material bill before pouring concrete: nobody starts mixing cement when the brief demands a ten-story tower on a one-room shed budget. Imagine it is your first week of OJT (or kick-off week of a campus project). A Product Owner sends you a one-paragraph brief for <strong>UniPrint — a self-service print &amp; pickup locker kiosk</strong> for dormitory students:</p>
<ul>
  <li><strong>Users &amp; load:</strong> 4,000 daily active students (DAU), averaging 2 print jobs per student per day, each PDF averaging 5 MB. During the morning exam rush (07:30–08:00), traffic spikes to <strong>8×</strong> the daily average. Each job triggers 3 read operations (file preview, printer PDF download, and student history view), of which 2 download the full PDF binary.</li>
  <li><strong>Product Owner's wish list:</strong> <code>99.99%</code> availability SLO, <code>RPO = 0 minutes</code> (zero data loss), <code>RTO = 5 minutes</code>, and a synchronous "AI summarize my PDF" button returning in <code>p99 &lt;= 500 ms</code>.</li>
  <li><strong>Hard constraints:</strong> Monthly cloud/VPS budget <code>$30/month</code>, a 2-developer team, and an 8-week deadline. No Non-Goals listed yet.</li>
  <li><strong>Current starter setup:</strong> A junior teammate wrote an audit script with four hidden bugs — naive daily-average math, blind approval of impossible SLOs, dev environment pointing straight at a <code>-prod-</code> storage bucket and live email gateway, and a SQLite locker-hold prototype that allows double-booking and runs slow unindexed lookups.</li>
</ul>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Gate 1</span><span class="lz-t">Peak load &amp; cost math</span><span class="lz-d">Convert DAU into peak QPS, Little's Law concurrency, 5-year storage, and R2 vs S3 egress before drawing boxes.</span></div>
  <div class="lz-step"><span class="lz-k">Gate 2</span><span class="lz-t">Conflict &amp; SLO audit</span><span class="lz-d">Translate SLO percentages into monthly downtime minutes and flag clashes against budget, team size, and Cloudflare timeouts.</span></div>
  <div class="lz-step"><span class="lz-k">Gate 3</span><span class="lz-t">Sandbox guard</span><span class="lz-d">Block non-production configs from touching prod buckets, live email senders, or auto-enabled AI background jobs.</span></div>
  <div class="lz-step"><span class="lz-k">Gate 4</span><span class="lz-t">SQLite invariant &amp; p99</span><span class="lz-d">Prove zero double-booking with partial UNIQUE + Idempotency-Key and cut tail p99 latency with a real index.</span></div>
</div>

<p><strong>Your 5 numbered deliverables for Lab 0:</strong></p>
<ol>
  <li><strong>Fix Gate 1 (Estimation &amp; cost):</strong> Compute average vs peak write/read QPS (<code>peakFactor = 8</code>), Little's Law in-flight concurrency (<code>L = λ × W</code> with <code>W = 0.4 s</code>), raw PDF storage for a 30-day retention lifecycle vs 5 years with no deletion, 5-year database metadata size (<code>1 KB/row × 2</code> for indexes and WAL), and monthly egress cost on S3 (assumed <code>$0.09/GB</code>) vs Cloudflare R2 (<code>$0/GB</code> egress).</li>
  <li><strong>Fix Gate 2 (Requirements conflict detector):</strong> Calculate the 30-day downtime budget (<code>43,200 × (1 - SLO/100)</code>), flag all conflicts in the PO draft (<code>99.99%</code> on <code>$30</code>/2 devs, <code>RPO = 0</code> on <code>$30</code>, synchronous AI <code>p99 &lt;= 500 ms</code>, and missing Non-Goals), and propose a feasible negotiated Stage-1 profile (<code>SLO = 99.5%</code>, <code>RPO = 60 min</code>, <code>RTO = 45 min</code>, async AI via <code>202 Accepted</code>).</li>
  <li><strong>Fix Gate 3 (Sandbox guard):</strong> Reject any configuration where <code>nodeEnv !== 'production'</code> and the bucket name contains <code>prod</code>, the email sink is not a local sandbox (<code>console</code> / <code>mailhog</code> / <code>file-sandbox</code>), or background AI jobs default to enabled.</li>
  <li><strong>Fix Gate 4 (Hardened SQLite prototype):</strong> On <code>node:sqlite</code>, add a partial unique index using <code>CREATE UNIQUE INDEX uq_locker_active_hold ON locker_holds (locker_code) WHERE status = 'HELD'</code> (note: neither SQLite nor PostgreSQL allows a <code>WHERE</code> clause inside a table-level <code>UNIQUE (...)</code> constraint inside <code>CREATE TABLE</code> — it must be written as a separate <code>CREATE UNIQUE INDEX</code> statement so released lockers can be reused), a user-scoped idempotency constraint <code>UNIQUE (student_id, idempotency_key)</code> (or separate <code>CREATE UNIQUE INDEX</code>), and <code>BEGIN IMMEDIATE</code> transactions returning <code>201</code> / <code>409</code> / <code>200</code> / <code>422</code> cleanly. Then benchmark 200 lookups across 15,000 print jobs before and after adding <code>CREATE INDEX</code> on <code>student_code</code> against a <code>0.2 ms</code> internal SQLite budget.</li>
  <li><strong>Draw the Stage-1 C4 Level-2 (Container) diagram in Mermaid:</strong> Show how PDF uploads flow via presigned URLs straight to R2/MinIO (bypassing the VPS disk), how locker holds lock in PostgreSQL, and how AI PDF summaries run asynchronously in a capped background worker.</li>
</ol>

<div class="pitfall co-tieu-de"><p><strong>Trap — looking at tiny average QPS and concluding the system is cheap and trivial.</strong> UniPrint handles only <code>0.093</code> average write QPS and <code>2.96</code> peak total QPS — one 6 GB VPS handles the API CPU effortlessly. Yet 8,000 PDFs × 5 MB = <code>39.1 GB/day</code>: without a retention lifecycle, 5 years balloons to <code>71,289 GB</code> (~71 TB), and serving 2 PDF reads per job creates <code>2,344 GB/month</code> of egress — roughly <code>$210.94/month</code> on S3, or <strong>7× the entire $30 budget</strong>! Always run the math on <em>every</em> dimension (compute, storage, egress, and AI tokens), not just QPS.</p></div>

<h3>2. Starter code (real run) — see all 4 bugs slipping through</h3>
<p>Save the starter script below as <code>chay/sysd-0-3-lab/01-khung-bat-dau.mjs</code> and run it on Node 22.13+ (or Node 23.4+, where <code>node:sqlite</code> works without flags). Notice how every single bug passes silently without throwing a runtime error — the most dangerous kind of design defect.</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sysd-0-3-lab/01-khung-bat-dau.mjs</span>
<span class="tok-comment">// Starter code (INTENTIONALLY CONTAINS 4 CHAPTER-0 DESIGN BUGS) for UniPrint Lab.</span>
<span class="tok-comment">// Run with: node chay/sysd-0-3-lab/01-khung-bat-dau.mjs</span>
<span class="tok-comment">// Requires: Node 22.13+ (or 23.4+) with built-in node:sqlite (DatabaseSync).</span>

import { DatabaseSync } from 'node:sqlite';
import { performance } from 'node:perf_hooks';

<span class="tok-comment">// --- INITIAL PO BRIEF (CONTAINS MULTIPLE CONFLICTS) ---</span>
const poRequest = {
  projectName: 'UniPrint Campus Kiosk (Ban nhap PO)',
  dau: 4000,
  jobsPerUserDay: 2,
  avgPdfMb: 5,
  readsPerJob: 3,          <span class="tok-comment">// 3 reads per job (preview, printer PDF fetch, history view)</span>
  peakFactor: 8,           <span class="tok-comment">// Exam rush 07:30-08:00: 8x daily average</span>
  avgServiceSec: 0.4,      <span class="tok-comment">// Mean API + DB service time 400ms</span>
  sloPercent: 99.99,       <span class="tok-comment">// PO asked for four nines</span>
  rpoMinutes: 0,           <span class="tok-comment">// PO demanded zero data loss</span>
  rtoMinutes: 5,
  aiSyncP99Ms: 500,        <span class="tok-comment">// PO demanded sync AI PDF summary &lt;= 500ms</span>
  budgetMonthlyUsd: 30,    <span class="tok-comment">// Budget for 1 VPS + basic services</span>
  teamSize: 2,
  timelineWeeks: 8,
  hasNonGoals: false,      <span class="tok-comment">// Missing Non-Goals section</span>
};

<span class="tok-comment">// --- CURRENT DEV/TEST CONFIG (RISKS LEAKING INTO PRODUCTION) ---</span>
const devConfig = {
  nodeEnv: 'development',
  storageBucket: 'uniprint-prod-files',
  emailSink: 'smtp-live-sendgrid',
  aiBackgroundJobEnabled: true,
};

<span class="tok-comment">// BUG 1: Uses daily average only, ignores peak QPS and S3 egress</span>
function estimateNaive(req) {
  const totalJobsDay = req.dau * req.jobsPerUserDay;
  const avgQps = totalJobsDay / 86400;
  <span class="tok-comment">// TODO (Fix Bug 1): compute peakWriteQps = avgQps * req.peakFactor,</span>
  <span class="tok-comment">// peakReadQps = peakWriteQps * req.readsPerJob, peakTotalQps = peakWriteQps + peakReadQps,</span>
  <span class="tok-comment">// Little's Law concurrency (L = peakTotalQps * req.avgServiceSec),</span>
  <span class="tok-comment">// separate raw PDF storage (30-day retention vs 5-year no-delete) from 5-year DB metadata (1 KB/row x2 index/WAL),</span>
  <span class="tok-comment">// and compare S3 egress ($0.09/GB assumed, 2 PDF downloads/job) vs R2 ($0/GB egress).</span>
  const oneYearGb = (totalJobsDay * req.avgPdfMb * 365) / 1024;
  return {
    totalJobsDay,
    avgQps: Number(avgQps.toFixed(3)),
    peakQps: null,
    oneYearGb: Number(oneYearGb.toFixed(1)),
    verdict: 'TAM ON (CHUA TINH DINH &amp; EGRESS)',
  };
}

<span class="tok-comment">// BUG 2: Never catches SLO / RPO / sync AI / budget conflicts</span>
function auditRequirementsNaive(req) {
  <span class="tok-comment">// TODO (Fix Bug 2): compute 30-day downtime budget (43200 * (1 - slo/100)),</span>
  <span class="tok-comment">// catch SLO &gt;= 99.99% with budget &lt; $200 or team &lt; 4,</span>
  <span class="tok-comment">// RPO == 0 with budget &lt; $150, any sync AI PDF summary (aiSyncP99Ms !== null),</span>
  <span class="tok-comment">// and missing Non-Goals (!req.hasNonGoals).</span>
  return {
    downtime30dMin: null,
    conflicts: [],
    verdict: 'DONG Y NGAY (NGUY HIEM)',
  };
}

<span class="tok-comment">// BUG 3: Missing sandbox guard for non-production environments</span>
function checkSandboxNaive(cfg) {
  <span class="tok-comment">// TODO (Fix Bug 3): block when nodeEnv !== 'production' and bucket contains 'prod',</span>
  <span class="tok-comment">// emailSink is not a sandbox ('console'/'mailhog'/'file-sandbox'), or background AI job is ON.</span>
  return { allowed: true, violations: [] };
}

<span class="tok-comment">// BUG 4: SQLite schema lacks uniqueness constraint and lookup index</span>
function runPrototypeNaive() {
  const db = new DatabaseSync(':memory:');
  db.exec(&#96;
    CREATE TABLE locker_holds (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      locker_code TEXT NOT NULL,
      student_id TEXT NOT NULL,
      status TEXT NOT NULL
    );
    CREATE TABLE print_jobs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      student_code TEXT NOT NULL,
      file_name TEXT NOT NULL,
      pages INTEGER NOT NULL
    );
  &#96;);

  <span class="tok-comment">// Simulate two students reserving LOCKER-A12 (interleaved check-then-insert)</span>
  const checkStmt = db.prepare(
    "SELECT id FROM locker_holds WHERE locker_code = ? AND status = 'HELD'"
  );
  const insertStmt = db.prepare(
    "INSERT INTO locker_holds (locker_code, student_id, status) VALUES (?, ?, 'HELD')"
  );

  <span class="tok-comment">// Both requests read before either writes (TOCTOU race gap)</span>
  const svAnSees = checkStmt.get('LOCKER-A12');
  const svBinhSees = checkStmt.get('LOCKER-A12');
  if (!svAnSees) insertStmt.run('LOCKER-A12', 'SE180101');
  if (!svBinhSees) insertStmt.run('LOCKER-A12', 'SE180202');

  const activeRows = db
    .prepare("SELECT COUNT(*) AS n FROM locker_holds WHERE locker_code = 'LOCKER-A12' AND status = 'HELD'")
    .get().n;

  <span class="tok-comment">// Seed 15,000 print jobs WITHOUT an index on student_code</span>
  db.exec('BEGIN');
  const seedJob = db.prepare('INSERT INTO print_jobs (student_code, file_name, pages) VALUES (?, ?, ?)');
  for (let i = 1; i &lt;= 15000; i++) {
    const code = 'SE' + String(180000 + (i % 3000));
    seedJob.run(code, &#96;report-&#36;{i}.pdf&#96;, (i % 40) + 1);
  }
  db.exec('COMMIT');

  <span class="tok-comment">// Measure 200 history lookups per student</span>
  const findByStudent = db.prepare('SELECT id, file_name, pages FROM print_jobs WHERE student_code = ?');
  const latenciesMs = [];
  for (let i = 0; i &lt; 200; i++) {
    const code = 'SE' + String(180000 + ((i * 37) % 3000));
    const t0 = performance.now();
    findByStudent.all(code);
    latenciesMs.push(performance.now() - t0);
  }
  latenciesMs.sort((a, b) =&gt; a - b);
  const p99Ms = latenciesMs[Math.min(latenciesMs.length - 1, Math.ceil(0.99 * latenciesMs.length) - 1)];

  db.close();
  return {
    lockerA12ActiveRows: activeRows,
    lookupP99Ms: Number(p99Ms.toFixed(3)),
  };
}

console.log('=== UNIPRINT LAB 0 — CHAY MA KHOI DAU (CHUA SUA LOI) ===');
console.log('1. Uoc luong:', JSON.stringify(estimateNaive(poRequest)));
console.log('2. Kiem tra yeu cau:', JSON.stringify(auditRequirementsNaive(poRequest)));
console.log('3. Chot hop cat:', JSON.stringify(checkSandboxNaive(devConfig)));
console.log('4. Dung thu SQLite:', JSON.stringify(runPrototypeNaive()));
console.log('Ket luan: Ma khoi dau bo lot tat ca rui ro — hay sua 4 ham TODO!');</code></pre>

<p>Real output measured on the authoring machine (macOS arm64, Node v26.8.1 — one run; your millisecond figure will vary slightly):</p>
<div class="out">=== UNIPRINT LAB 0 — CHAY MA KHOI DAU (CHUA SUA LOI) ===
1. Uoc luong: {"totalJobsDay":8000,"avgQps":0.093,"peakQps":null,"oneYearGb":14257.8,"verdict":"TAM ON (CHUA TINH DINH &amp; EGRESS)"}
2. Kiem tra yeu cau: {"downtime30dMin":null,"conflicts":[],"verdict":"DONG Y NGAY (NGUY HIEM)"}
3. Chot hop cat: {"allowed":true,"violations":[]}
4. Dung thu SQLite: {"lockerA12ActiveRows":2,"lookupP99Ms":0.487}
Ket luan: Ma khoi dau bo lot tat ca rui ro — hay sua 4 ham TODO!</div>

<p>Look at line 4: <code>lockerA12ActiveRows: 2</code> means two different students both received a confirmation for the exact same physical locker <code>LOCKER-A12</code> — one student walks away with the other's exam notes! Meanwhile line 3 happily returns <code>allowed: true</code> even though local dev code is pointed straight at <code>uniprint-prod-files</code> and live SendGrid SMTP (repeating the real 10/10/2026 incident on <code>cuongthai.com</code> where dev tests dumped 98 junk files into production R2 and fired live emails).</p>

<h3>3. Three-tier hints (try first before reading the next tier)</h3>
<p>Copy <code>01-khung-bat-dau.mjs</code> to your own file and try fixing the four <code>TODO</code> blocks yourself. Only read the next hint tier when you are genuinely stuck:</p>

<div class="callout ok"><p><strong>Hint Tier 1 — Direction of thinking:</strong></p>
<ul>
  <li><strong>Gate 1:</strong> Separate <em>write QPS</em> from <em>read QPS</em>, multiply by <code>peakFactor</code>, then plug total peak QPS into Little's Law (<code>L = λ × W</code>). Separate <em>binary PDF retention</em> (needs a lifecycle expiry rule!) from <em>5-year metadata</em> (small rows × 2 for indexes/WAL).</li>
  <li><strong>Gate 2:</strong> Convert <code>99.99%</code> into minutes over 30 days (<code>43,200</code> minutes). Ask whether a 2-person team on <code>$30/month</code> can survive a single 7-minute deploy hiccup (like the 18/08/2026 502 outage on <code>cuongthai.com</code>) or run multi-AZ synchronous replication for <code>RPO = 0</code>.</li>
  <li><strong>Gate 3:</strong> Treat non-production safety as a <em>fail-closed</em> startup check: if a developer accidentally pastes a prod bucket name or SMTP key into <code>.env</code>, the app must refuse to boot.</li>
  <li><strong>Gate 4:</strong> Application-level <code>SELECT</code>-then-<code>INSERT</code> always loses races under async interleaving or multiple instances. Move uniqueness to the database engine and scope idempotency keys by <code>student_id</code>.</li>
</ul></div>

<div class="callout warn"><p><strong>Hint Tier 2 — Exact formulas &amp; constraints:</strong></p>
<ul>
  <li><code>peakWriteQps = (dau * jobsPerUserDay / 86400) * peakFactor</code>; <code>peakReadQps = peakWriteQps * 3</code>; <code>L = (peakWriteQps + peakReadQps) * 0.4</code>.</li>
  <li><code>rawPdfGbPerDay = (totalJobsDay * avgPdfMb) / 1024</code>; 30-day kept volume = <code>rawPdfGbPerDay * 30</code>; monthly egress (2 binary downloads per job) = <code>rawPdfGbPerDay * 2 * 30</code>.</li>
  <li>30-day downtime budget: <code>43200 * (1 - sloPercent / 100)</code>. For <code>99.99%</code> that is <code>4.32</code> minutes; for <code>99.5%</code> that is <code>216.00</code> minutes.</li>
  <li>In SQLite (and PostgreSQL), a <strong>partial unique index</strong> enforces "at most one active row": <code>CREATE UNIQUE INDEX uq_locker_active_hold ON locker_holds (locker_code) WHERE status = 'HELD'</code>. That still lets the locker be reused after its status changes to <code>'RELEASED'</code>!</li>
</ul></div>

<div class="callout danger"><p><strong>Hint Tier 3 — Almost the solution (transaction &amp; index skeleton):</strong></p>
<ul>
  <li>Add <code>CREATE UNIQUE INDEX uq_locker_student_idem ON locker_holds (student_id, idempotency_key)</code> alongside <code>uq_locker_active_hold</code>.</li>
  <li>Wrap <code>reserveLocker</code> in <code>BEGIN IMMEDIATE</code> → look up <code>(student_id, idempotency_key)</code> → if found for the same locker return <code>200 IDEMPOTENT_REPLAY</code>, if found for a <em>different</em> locker return <code>422</code> → otherwise <code>INSERT</code> and catch <code>UNIQUE</code> errors to <code>ROLLBACK</code> and return <code>409 LOCKER_ALREADY_HELD</code>.</li>
  <li>Run your 200-query benchmark <em>twice</em> on the same 15,000-row table: once before and once after <code>CREATE INDEX idx_print_jobs_student ON print_jobs (student_code)</code>, computing <code>p50</code>, <code>p99</code>, and the percentage of queries meeting the <code>0.2 ms</code> budget (SLI).</li>
</ul></div>

<h3>4. Grading rubric for Lab 0 (10 points total)</h3>
<p>Grade your work honestly against this rubric (a passing bar is <strong>8.0 / 10</strong> with zero critical defects):</p>

<table>
  <thead>
    <tr><th>Criterion</th><th>Points</th><th>Full-credit standard</th><th>Heavy deduction (-1 to -2 pts)</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>1. Peak estimation &amp; cost math</strong></td><td>2.0</td><td>Computes peak write/read QPS, Little's Law <code>L</code>, 30-day vs 5-year PDF volume, 5-year DB metadata (×2), and R2 ($0) vs S3 egress with explicit assumptions.</td><td>Uses daily average QPS only, omits PDF deletion lifecycle, or forgets egress costs.</td></tr>
    <tr><td><strong>2. Requirements &amp; SLO audit</strong></td><td>2.0</td><td>Flags all 4 PO conflicts (99.99%, RPO=0, sync AI 500 ms, missing Non-Goals) and outputs a realistic negotiated Stage-1 profile.</td><td>Approves 99.99% or RPO=0 on $30/month, or leaves AI summary synchronous.</td></tr>
    <tr><td><strong>3. Sandbox guard</strong></td><td>1.5</td><td>Blocks dev/test configs pointing at <code>prod</code> buckets, live email sinks, or auto-enabled background AI jobs; passes clean local config.</td><td>Allows dev config to run with production bucket or live SMTP.</td></tr>
    <tr><td><strong>4. SQLite prototype &amp; index benchmark</strong></td><td>2.5</td><td>Zero double-booking (<code>activeCount = 1</code>), handles <code>201/409/200/422</code> via partial UNIQUE + user-scoped Idempotency-Key + <code>BEGIN IMMEDIATE</code>, and demonstrates p99 drop to <code>SLI = 100%</code> after indexing.</td><td>Relies on app-level <code>if</code> checks, leaks another user's idempotency key, or skips measuring p99 before/after indexing.</td></tr>
    <tr><td><strong>5. Stage-1 C4 Container diagram (Mermaid)</strong></td><td>2.0</td><td>Matches the numbers: single VPS modular monolith, presigned PDF upload straight to R2, async AI worker with cost cap, PostgreSQL metadata + constraints.</td><td>Draws premature microservices or routes 5 MB PDF binaries through the Express/Spring API server unnecessarily.</td></tr>
  </tbody>
</table>

<div class="callout warn"><p><strong>What if…? &amp; Attacker's angle on UniPrint:</strong> (1) <em>What if you keep PDFs for 30 days on R2?</em> Look at the math below: 30 days = <code>1,172 GB</code> (~<code>$17.58/month</code> assumed storage), leaving very little room inside a <code>$30/month</code> total budget once you pay for the VPS. Cutting PDF retention to <strong>7 days</strong> (students collect prints the same week) slashes storage to ~<code>273 GB</code> (~<code>$4.10/month</code>)! (2) <em>Attacker's angle — Denial of Wallet &amp; IDOR:</em> A malicious script could upload 50 MB junk PDFs in a loop and spam "AI summarize" to burn your storage and LLM credits, or guess sequential locker codes (<code>LOCKER-A01</code>, <code>A02</code>) and another student's idempotency key to steal pickup PINs. Defense: enforce file-size caps (e.g., <code>&lt;= 20 MB</code>), per-student/IP rate limits, a two-tier daily AI dollar cap (the exact pattern used on <code>cuongthai.com</code>), and always scope both idempotency keys and locker pickup authorization to the authenticated <code>student_id</code>.</p></div>

<h3>✅ Reference solution (read only after trying)</h3>
<p>First, here is the <strong>Stage-1 C4 Level-2 (Container) diagram in Mermaid</strong> matching the negotiated UniPrint requirements. Notice how every arrow reflects a numerical decision: PDFs bypass the VPS via presigned URLs straight into Cloudflare R2 (zero egress), locker holds commit atomically in PostgreSQL, and AI summarization runs asynchronously via a queue so Cloudflare's ~100–125 s timeout (error 524) never kills the request <em>(this Mermaid diagram is pasted into GitHub or Mermaid Live to render — it does not run in Node)</em>:</p>

<pre><code class="language-text">flowchart TB
  Student["Student Web / Kiosk UI"]
  Printer["Campus Printer Agent"]
  CF["Cloudflare DNS + Proxy"]
  R2[("Cloudflare R2 (Dev: MinIO) - Zero-egress PDF storage + Lifecycle")]
  LLM["External LLM API Gateway"]

  subgraph VPS["Single VPS (6 GB RAM, Docker Compose)"]
    API["nginx + Modular API (Express / Spring Boot)"]
    PG[("PostgreSQL - Print metadata, Locker holds UNIQUE, Idempotency")]
    RD[("Redis - Job queue, Rate limits, AI daily dollar cap")]
    WK["Background Worker - AI PDF summary (202 async, capped) + 7-30d cleanup"]
  end

  Student --&gt;|"1. Request presigned URL &amp; reserve locker"| CF
  CF --&gt;|"HTTPS"| API
  Student --&gt;|"2. Upload PDF binary directly"| R2
  API --&gt;|"Atomic locker hold &amp; metadata"| PG
  API --&gt;|"Enqueue AI summary job (202 Accepted)"| RD
  WK --&gt;|"Pull job &amp; check daily cap"| RD
  WK --&gt;|"Fetch PDF &amp; save summary"| R2
  WK --&gt;|"Extract PDF text &amp; call LLM"| LLM
  WK --&gt;|"Update job status"| PG
  Printer --&gt;|"3. Fetch PDF via signed URL (zero egress)"| R2
  Printer --&gt;|"4. Confirm printed &amp; mark locker ready"| CF</code></pre>

<p>Now save and run the complete reference audit script <code>chay/sysd-0-3-lab/02-loi-giai-tham-khao.mjs</code>. Every assumption is printed transparently and can be overridden via environment variables (<code>DAU</code>, <code>PEAK_FACTOR</code>, <code>AVG_PDF_MB</code>):</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sysd-0-3-lab/02-loi-giai-tham-khao.mjs</span>
<span class="tok-comment">// Reference solution for Chapter 0 Lab — UniPrint Campus Kiosk.</span>
<span class="tok-comment">// Run with: node chay/sysd-0-3-lab/02-loi-giai-tham-khao.mjs</span>
<span class="tok-comment">// Override assumptions with environment variables:</span>
<span class="tok-comment">//   DAU=12000 PEAK_FACTOR=10 AVG_PDF_MB=8 node chay/sysd-0-3-lab/02-loi-giai-tham-khao.mjs</span>

import { DatabaseSync } from 'node:sqlite';
import { performance } from 'node:perf_hooks';

const MINUTES_PER_30_DAYS = 30 * 24 * 60; <span class="tok-comment">// 43,200 minutes</span>
const ASSUMED_S3_EGRESS_USD_PER_GB = 0.09; <span class="tok-comment">// Illustrative assumption vs R2 ($0 egress)</span>
const ASSUMED_STORAGE_USD_PER_GB_MONTH = 0.015; <span class="tok-comment">// Illustrative assumption ($/GB-month)</span>

const poDraft = {
  projectName: 'UniPrint Ban nhap PO (chua thuong luong)',
  dau: Number(process.env.DAU ?? 4000),
  jobsPerUserDay: Number(process.env.JOBS_PER_USER_DAY ?? 2),
  avgPdfMb: Number(process.env.AVG_PDF_MB ?? 5),
  readsPerJob: 3,            <span class="tok-comment">// 3 reads per job: preview + printer fetch + history view</span>
  peakFactor: Number(process.env.PEAK_FACTOR ?? 8),
  avgServiceSec: 0.4,
  sloPercent: 99.99,
  rpoMinutes: 0,
  rtoMinutes: 5,
  aiSyncP99Ms: 500,
  aiDailyCapUsd: 3,          <span class="tok-comment">// $3/day AI cap (up to $90/month if maxed out daily)</span>
  budgetMonthlyUsd: 30,
  teamSize: 2,
  timelineWeeks: 8,
  hasNonGoals: false,
};

const negotiatedSpec = {
  ...poDraft,
  projectName: 'UniPrint Ban chot Giai doan 1 (da thuong luong)',
  sloPercent: 99.5,          <span class="tok-comment">// 216 min/month — realistic for 1 VPS + 2 devs</span>
  rpoMinutes: 60,            <span class="tok-comment">// Hourly automated backup to R2</span>
  rtoMinutes: 45,            <span class="tok-comment">// Tested restore within 45 min</span>
  aiSyncP99Ms: null,         <span class="tok-comment">// Moved to 202 Accepted + async worker</span>
  aiDailyCapUsd: 3,          <span class="tok-comment">// $3/day cap (up to $90/month if maxed out -&gt; tighten in Challenge 1)</span>
  hasNonGoals: true,
};

const unsafeDevConfig = {
  nodeEnv: 'development',
  storageBucket: 'uniprint-prod-files',
  emailSink: 'smtp-live-sendgrid',
  aiBackgroundJobEnabled: true,
};

const safeDevConfig = {
  nodeEnv: 'development',
  storageBucket: 'uniprint-local-minio',
  emailSink: 'console',
  aiBackgroundJobEnabled: false,
};

<span class="tok-comment">// PART 1: LOAD, 5-YEAR STORAGE &amp; EGRESS COST ESTIMATION (R2 vs S3)</span>
function estimateSystem(spec) {
  const totalJobsDay = spec.dau * spec.jobsPerUserDay;
  const avgWriteQps = totalJobsDay / 86400;
  const peakWriteQps = avgWriteQps * spec.peakFactor;
  const peakReadQps = peakWriteQps * spec.readsPerJob;
  const peakTotalQps = peakWriteQps + peakReadQps;

  <span class="tok-comment">// Little's Law for concurrent in-flight requests at peak: L = lambda * W</span>
  const littleConcurrency = peakTotalQps * spec.avgServiceSec;

  <span class="tok-comment">// Raw PDF storage (30-day deletion lifecycle) vs 5-year history (metadata + no-delete comparison)</span>
  const rawPdfGbPerDay = (totalJobsDay * spec.avgPdfMb) / 1024;
  const retainedPdfGb30d = rawPdfGbPerDay * 30;
  const rawPdfGb5YearsNoLifecycle = rawPdfGbPerDay * 365 * 5;
  const metadataBytesPerJob = 1024; <span class="tok-comment">// 1 KB metadata/row (assumed)</span>
  const dbMetadata5YearsGb = (totalJobsDay * 365 * 5 * metadataBytesPerJob * 2) / (1024 ** 3); <span class="tok-comment">// x2 index &amp; WAL</span>

  <span class="tok-comment">// Monthly egress (printer fetch + student preview = 2 binary downloads/job)</span>
  const monthlyEgressGb = rawPdfGbPerDay * 2 * 30;
  const s3EgressUsdMonth = monthlyEgressGb * ASSUMED_S3_EGRESS_USD_PER_GB;
  const r2EgressUsdMonth = 0; <span class="tok-comment">// Cloudflare R2 charges zero egress</span>
  const storage30dUsdMonth = retainedPdfGb30d * ASSUMED_STORAGE_USD_PER_GB_MONTH;

  return {
    totalJobsDay,
    avgWriteQps,
    peakWriteQps,
    peakReadQps,
    peakTotalQps,
    littleConcurrency,
    rawPdfGbPerDay,
    retainedPdfGb30d,
    rawPdfGb5YearsNoLifecycle,
    dbMetadata5YearsGb,
    monthlyEgressGb,
    s3EgressUsdMonth,
    r2EgressUsdMonth,
    storage30dUsdMonth,
  };
}

<span class="tok-comment">// PART 2: REQUIREMENTS &amp; SLO CONFLICT DETECTOR</span>
function auditRequirements(spec) {
  const downtime30dMin = MINUTES_PER_30_DAYS * (1 - spec.sloPercent / 100);
  const conflicts = [];
  const warnings = [];

  if (spec.sloPercent &gt;= 99.99 &amp;&amp; (spec.budgetMonthlyUsd &lt; 200 || spec.teamSize &lt; 4)) {
    conflicts.push(
      &#96;SLO &#36;{spec.sloPercent}% chi con &#36;{downtime30dMin.toFixed(2)} phut chet/thang, bat kha thi voi &#36;&#36;{spec.budgetMonthlyUsd}/thang va doi &#36;{spec.teamSize} nguoi.&#96;
    );
  }
  if (spec.rpoMinutes === 0 &amp;&amp; spec.budgetMonthlyUsd &lt; 150) {
    conflicts.push(
      &#96;RPO=0 phut (khong mat du lieu) doi dong bo nhieu node/AZ, vuot xa ngan sach &#36;&#36;{spec.budgetMonthlyUsd}/thang.&#96;
    );
  }
  if (spec.aiSyncP99Ms !== null) {
    const latencyNote = spec.aiSyncP99Ms &lt; 2000
      ? &#96;rut chu PDF &#36;{spec.avgPdfMb}MB + suy luan LLM mat nhieu giay (khong the dat &#36;{spec.aiSyncP99Ms}ms)&#96;
      : &#96;rut chu PDF &#36;{spec.avgPdfMb}MB + suy luan LLM mat nhieu giay va bien dong lon&#96;;
    conflicts.push(
      &#96;AI tom tat PDF dong bo (p99 &lt;= &#36;{spec.aiSyncP99Ms}ms): &#36;{latencyNote}, dong thoi giu HTTP dong bo lam nghen worker va de dung timeout Cloudflare ~100-125s (loi 524) khi PDF dai hoac tai cao. Can doi sang 202 Accepted + worker nen.&#96;
    );
  }
  if (!spec.hasNonGoals) {
    conflicts.push('Thieu muc Non-Goals (Phi muc tieu): de phinh pham vi va tre han 8 tuan.');
  }
  if (spec.timelineWeeks &lt;= 8 &amp;&amp; spec.teamSize &lt;= 2) {
    warnings.push(
      &#96;Thoi han &#36;{spec.timelineWeeks} tuan voi &#36;{spec.teamSize} nguoi: giu kien truc 1 VPS + R2, chua tach microservices.&#96;
    );
  }
  const est = estimateSystem(spec);
  const aiMaxMonthlyUsd = (spec.aiDailyCapUsd ?? 0) * 30;
  if (est.storage30dUsdMonth + aiMaxMonthlyUsd &gt; spec.budgetMonthlyUsd) {
    warnings.push(
      &#96;Ngan sach &#36;&#36;{spec.budgetMonthlyUsd}/thang van bi vuot neu giu PDF 30 ngay (~&#36;&#36;{est.storage30dUsdMonth.toFixed(2)}) + tran AI &#36;&#36;{spec.aiDailyCapUsd}/ngay (toi da &#36;&#36;{aiMaxMonthlyUsd.toFixed(2)}/thang, chua tinh VPS 6 GB) -&gt; xem Thu thach 1 (rut con 7 ngay &amp; ha tran AI thang).&#96;
    );
  }

  const verdict = conflicts.length &gt; 0
    ? 'XUNG DOT (CAN THUONG LUONG)'
    : warnings.length &gt; 0
      ? 'KHA THI (CAN LUU Y CANH BAO)'
      : 'KHA THI (SAN SANG THUC HIEN)';
  return { downtime30dMin, conflicts, warnings, verdict };
}

<span class="tok-comment">// PART 3: SANDBOX GUARD BLOCKING ACCIDENTAL PRODUCTION ACCESS</span>
function checkSandboxGuard(cfg) {
  const violations = [];
  if (cfg.nodeEnv !== 'production') {
    if (/prod/i.test(cfg.storageBucket)) {
      violations.push(&#96;Moi truong "&#36;{cfg.nodeEnv}" cam dung bucket chua tu "prod" (&#36;{cfg.storageBucket}).&#96;);
    }
    if (!['console', 'mailhog', 'file-sandbox'].includes(cfg.emailSink)) {
      violations.push(&#96;Moi truong "&#36;{cfg.nodeEnv}" cam gui email ra cong that (&#36;{cfg.emailSink}).&#96;);
    }
    if (cfg.aiBackgroundJobEnabled) {
      violations.push('Job AI chay nen phai mac dinh TAT de tranh dot tien ngoai kiem soat.');
    }
  }
  return {
    allowed: violations.length === 0,
    violations,
  };
}

<span class="tok-comment">// PART 4: HARDENED SQLITE PROTOTYPE — PARTIAL UNIQUE + IDEMPOTENCY + P99 INDEX</span>
function runHardenedPrototype() {
  const db = new DatabaseSync(':memory:');
  db.exec(&#96;
    CREATE TABLE locker_holds (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      locker_code TEXT NOT NULL,
      student_id TEXT NOT NULL,
      idempotency_key TEXT NOT NULL,
      status TEXT NOT NULL CHECK (status IN ('HELD', 'RELEASED', 'EXPIRED'))
    );
    -- Only one active HELD row per physical locker
    CREATE UNIQUE INDEX uq_locker_active_hold
      ON locker_holds (locker_code)
      WHERE status = 'HELD';
    -- Safe retry on flaky campus Wi-Fi (scoped to student_id)
    CREATE UNIQUE INDEX uq_locker_student_idem
      ON locker_holds (student_id, idempotency_key);

    CREATE TABLE print_jobs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      student_code TEXT NOT NULL,
      file_name TEXT NOT NULL,
      pages INTEGER NOT NULL CHECK (pages &gt; 0 AND pages &lt;= 500)
    );
  &#96;);

  const findByIdem = db.prepare(
    'SELECT id, locker_code, status FROM locker_holds WHERE student_id = ? AND idempotency_key = ?'
  );
  const insertHold = db.prepare(
    "INSERT INTO locker_holds (locker_code, student_id, idempotency_key, status) VALUES (?, ?, ?, 'HELD')"
  );

  function reserveLocker({ lockerCode, studentId, idempotencyKey }) {
    db.exec('BEGIN IMMEDIATE');
    try {
      const existing = findByIdem.get(studentId, idempotencyKey);
      if (existing) {
        db.exec('COMMIT');
        if (existing.locker_code !== lockerCode) {
          return { http: 422, code: 'IDEMPOTENCY_KEY_REUSED_FOR_OTHER_LOCKER', holdId: existing.id };
        }
        return { http: 200, code: 'IDEMPOTENT_REPLAY', holdId: existing.id };
      }
      const res = insertHold.run(lockerCode, studentId, idempotencyKey);
      db.exec('COMMIT');
      return { http: 201, code: 'CREATED', holdId: Number(res.lastInsertRowid) };
    } catch (err) {
      db.exec('ROLLBACK');
      if (String(err.message).includes('UNIQUE')) {
        return { http: 409, code: 'LOCKER_ALREADY_HELD', holdId: null };
      }
      throw err;
    }
  }

  const r1 = reserveLocker({ lockerCode: 'LOCKER-A12', studentId: 'SE180101', idempotencyKey: 'idem-an-01' });
  const r2 = reserveLocker({ lockerCode: 'LOCKER-A12', studentId: 'SE180202', idempotencyKey: 'idem-binh-01' });
  const r3 = reserveLocker({ lockerCode: 'LOCKER-A12', studentId: 'SE180101', idempotencyKey: 'idem-an-01' });
  const r4 = reserveLocker({ lockerCode: 'LOCKER-B07', studentId: 'SE180101', idempotencyKey: 'idem-an-01' });
  const activeCount = db
    .prepare("SELECT COUNT(*) AS n FROM locker_holds WHERE locker_code = 'LOCKER-A12' AND status = 'HELD'")
    .get().n;

  <span class="tok-comment">// Seed 15,000 rows and measure p99 BEFORE vs AFTER adding index</span>
  db.exec('BEGIN');
  const seedJob = db.prepare('INSERT INTO print_jobs (student_code, file_name, pages) VALUES (?, ?, ?)');
  for (let i = 1; i &lt;= 15000; i++) {
    const code = 'SE' + String(180000 + (i % 3000));
    seedJob.run(code, &#96;report-&#36;{i}.pdf&#96;, (i % 40) + 1);
  }
  db.exec('COMMIT');

  function measureLookupP99(sloThresholdMs) {
    const stmt = db.prepare('SELECT id, file_name, pages FROM print_jobs WHERE student_code = ?');
    const times = [];
    let withinSlo = 0;
    for (let i = 0; i &lt; 200; i++) {
      const code = 'SE' + String(180000 + ((i * 37) % 3000));
      const t0 = performance.now();
      stmt.all(code);
      const dt = performance.now() - t0;
      times.push(dt);
      if (dt &lt;= sloThresholdMs) withinSlo++;
    }
    times.sort((a, b) =&gt; a - b);
    const p50 = times[Math.floor(0.5 * times.length)];
    const p99 = times[Math.min(times.length - 1, Math.ceil(0.99 * times.length) - 1)];
    return {
      p50Ms: Number(p50.toFixed(3)),
      p99Ms: Number(p99.toFixed(3)),
      sliPercent: Number(((withinSlo / times.length) * 100).toFixed(1)),
    };
  }

  const SLO_MS = 0.2; <span class="tok-comment">// Internal SQLite budget (indexed reads must stay &lt;= 0.2ms)</span>
  const beforeIdx = measureLookupP99(SLO_MS);
  db.exec('CREATE INDEX idx_print_jobs_student ON print_jobs (student_code);');
  const afterIdx = measureLookupP99(SLO_MS);

  db.close();
  return { r1, r2, r3, r4, activeCount, sloMs: SLO_MS, beforeIdx, afterIdx };
}

console.log('=== LOI GIAI LAB CHUONG 0 — UNIPRINT CAMPUS KIOSK ===');

const est = estimateSystem(negotiatedSpec);
console.log('&#92;n[1] UOC LUONG TAI, DUNG LUONG &amp; CHI PHI (GIA DINH MINH HOA)');
console.log(&#96;  DAU=&#36;{negotiatedSpec.dau.toLocaleString('en-US')} | lenh in/ngay=&#36;{est.totalJobsDay.toLocaleString('en-US')} | he so dinh=x&#36;{negotiatedSpec.peakFactor}&#96;);
console.log(&#96;  QPS ghi TB=&#36;{est.avgWriteQps.toFixed(3)} | QPS ghi dinh=&#36;{est.peakWriteQps.toFixed(2)} | QPS tong dinh=&#36;{est.peakTotalQps.toFixed(2)}&#96;);
console.log(&#96;  Dinh luat Little (W=&#36;{negotiatedSpec.avgServiceSec}s): L = &#36;{est.littleConcurrency.toFixed(2)} request dang xu ly dong thoi&#96;);
console.log(&#96;  PDF tho/ngay=&#36;{est.rawPdfGbPerDay.toFixed(1)} GB | Giu 30 ngay=&#36;{est.retainedPdfGb30d.toFixed(0)} GB | Khong xoa 5 nam=&#36;{est.rawPdfGb5YearsNoLifecycle.toFixed(0)} GB&#96;);
console.log(&#96;  Metadata DB 5 nam (x2 index/WAL)=&#36;{est.dbMetadata5YearsGb.toFixed(2)} GB&#96;);
console.log(&#96;  Bang thong ra/thang=&#36;{est.monthlyEgressGb.toFixed(0)} GB | Egress S3 (~&#36;0.09/GB)=&#36;&#36;{est.s3EgressUsdMonth.toFixed(2)}/thang | Egress R2=&#36;&#36;{est.r2EgressUsdMonth.toFixed(2)}/thang | Luu tru 30d=~&#36;&#36;{est.storage30dUsdMonth.toFixed(2)}/thang&#96;);

console.log('&#92;n[2] KIEM TRA XUNG DOT YEU CAU &amp; SLO');
for (const sp of [poDraft, negotiatedSpec]) {
  const res = auditRequirements(sp);
  console.log(&#96;  - &#36;{sp.projectName}: SLO=&#36;{sp.sloPercent}% (ngan sach chet=&#36;{res.downtime30dMin.toFixed(2)} phut/30d) =&gt; &#36;{res.verdict}&#96;);
  for (const c of res.conflicts) console.log(&#96;      [XUNG DOT] &#36;{c}&#96;);
  for (const w of res.warnings) console.log(&#96;      [CANH BAO] &#36;{w}&#96;);
}

console.log('&#92;n[3] CHOT HOP CAT (SANDBOX GUARD)');
const gUnsafe = checkSandboxGuard(unsafeDevConfig);
console.log(&#96;  - Cau hinh dev nguy hiem: allowed=&#36;{gUnsafe.allowed}&#96;);
for (const v of gUnsafe.violations) console.log(&#96;      [CHAN] &#36;{v}&#96;);
const gSafe = checkSandboxGuard(safeDevConfig);
console.log(&#96;  - Cau hinh dev hop cat  : allowed=&#36;{gSafe.allowed} (0 vi pham)&#96;);

console.log('&#92;n[4] DUNG THU SQLITE — CHONG DAT TRUNG + IDEMPOTENCY + CHI MUC P99');
const proto = runHardenedPrototype();
console.log(&#96;  - sv_an dat LOCKER-A12         : HTTP &#36;{proto.r1.http} &#36;{proto.r1.code} (holdId=&#36;{proto.r1.holdId})&#96;);
console.log(&#96;  - sv_binh tranh LOCKER-A12     : HTTP &#36;{proto.r2.http} &#36;{proto.r2.code}&#96;);
console.log(&#96;  - sv_an retry mang (cung khoa) : HTTP &#36;{proto.r3.http} &#36;{proto.r3.code} (holdId=&#36;{proto.r3.holdId})&#96;);
console.log(&#96;  - sv_an dung nham khoa cho B07 : HTTP &#36;{proto.r4.http} &#36;{proto.r4.code}&#96;);
console.log(&#96;  - So ban ghi HELD o LOCKER-A12 : &#36;{proto.activeCount} (khong dat trung)&#96;);
console.log(&#96;  - Tra cuu 15.000 dong KHONG index (nguong &lt;=&#36;{proto.sloMs}ms): p50=&#36;{proto.beforeIdx.p50Ms}ms | p99=&#36;{proto.beforeIdx.p99Ms}ms | SLI=&#36;{proto.beforeIdx.sliPercent}%&#96;);
console.log(&#96;  - Tra cuu 15.000 dong CO index    (nguong &lt;=&#36;{proto.sloMs}ms): p50=&#36;{proto.afterIdx.p50Ms}ms | p99=&#36;{proto.afterIdx.p99Ms}ms | SLI=&#36;{proto.afterIdx.sliPercent}%&#96;);</code></pre>

<p>Real output of the reference solution measured on the authoring machine (macOS arm64, Node v26.8.1 — one run; your latency numbers will differ slightly by CPU):</p>
<div class="out">=== LOI GIAI LAB CHUONG 0 — UNIPRINT CAMPUS KIOSK ===

[1] UOC LUONG TAI, DUNG LUONG &amp; CHI PHI (GIA DINH MINH HOA)
  DAU=4,000 | lenh in/ngay=8,000 | he so dinh=x8
  QPS ghi TB=0.093 | QPS ghi dinh=0.74 | QPS tong dinh=2.96
  Dinh luat Little (W=0.4s): L = 1.19 request dang xu ly dong thoi
  PDF tho/ngay=39.1 GB | Giu 30 ngay=1172 GB | Khong xoa 5 nam=71289 GB
  Metadata DB 5 nam (x2 index/WAL)=27.85 GB
  Bang thong ra/thang=2344 GB | Egress S3 (~$0.09/GB)=$210.94/thang | Egress R2=$0.00/thang | Luu tru 30d=~$17.58/thang

[2] KIEM TRA XUNG DOT YEU CAU &amp; SLO
  - UniPrint Ban nhap PO (chua thuong luong): SLO=99.99% (ngan sach chet=4.32 phut/30d) =&gt; XUNG DOT (CAN THUONG LUONG)
      [XUNG DOT] SLO 99.99% chi con 4.32 phut chet/thang, bat kha thi voi $30/thang va doi 2 nguoi.
      [XUNG DOT] RPO=0 phut (khong mat du lieu) doi dong bo nhieu node/AZ, vuot xa ngan sach $30/thang.
      [XUNG DOT] AI tom tat PDF dong bo (p99 &lt;= 500ms): rut chu PDF 5MB + suy luan LLM mat nhieu giay (khong the dat 500ms), dong thoi giu HTTP dong bo lam nghen worker va de dung timeout Cloudflare ~100-125s (loi 524) khi PDF dai hoac tai cao. Can doi sang 202 Accepted + worker nen.
      [XUNG DOT] Thieu muc Non-Goals (Phi muc tieu): de phinh pham vi va tre han 8 tuan.
      [CANH BAO] Thoi han 8 tuan voi 2 nguoi: giu kien truc 1 VPS + R2, chua tach microservices.
      [CANH BAO] Ngan sach $30/thang van bi vuot neu giu PDF 30 ngay (~$17.58) + tran AI $3/ngay (toi da $90.00/thang, chua tinh VPS 6 GB) -&gt; xem Thu thach 1 (rut con 7 ngay &amp; ha tran AI thang).
  - UniPrint Ban chot Giai doan 1 (da thuong luong): SLO=99.5% (ngan sach chet=216.00 phut/30d) =&gt; KHA THI (CAN LUU Y CANH BAO)
      [CANH BAO] Thoi han 8 tuan voi 2 nguoi: giu kien truc 1 VPS + R2, chua tach microservices.
      [CANH BAO] Ngan sach $30/thang van bi vuot neu giu PDF 30 ngay (~$17.58) + tran AI $3/ngay (toi da $90.00/thang, chua tinh VPS 6 GB) -&gt; xem Thu thach 1 (rut con 7 ngay &amp; ha tran AI thang).

[3] CHOT HOP CAT (SANDBOX GUARD)
  - Cau hinh dev nguy hiem: allowed=false
      [CHAN] Moi truong "development" cam dung bucket chua tu "prod" (uniprint-prod-files).
      [CHAN] Moi truong "development" cam gui email ra cong that (smtp-live-sendgrid).
      [CHAN] Job AI chay nen phai mac dinh TAT de tranh dot tien ngoai kiem soat.
  - Cau hinh dev hop cat  : allowed=true (0 vi pham)

[4] DUNG THU SQLITE — CHONG DAT TRUNG + IDEMPOTENCY + CHI MUC P99
  - sv_an dat LOCKER-A12         : HTTP 201 CREATED (holdId=1)
  - sv_binh tranh LOCKER-A12     : HTTP 409 LOCKER_ALREADY_HELD
  - sv_an retry mang (cung khoa) : HTTP 200 IDEMPOTENT_REPLAY (holdId=1)
  - sv_an dung nham khoa cho B07 : HTTP 422 IDEMPOTENCY_KEY_REUSED_FOR_OTHER_LOCKER
  - So ban ghi HELD o LOCKER-A12 : 1 (khong dat trung)
  - Tra cuu 15.000 dong KHONG index (nguong &lt;=0.2ms): p50=0.446ms | p99=0.503ms | SLI=0%
  - Tra cuu 15.000 dong CO index    (nguong &lt;=0.2ms): p50=0.003ms | p99=0.008ms | SLI=100%</div>

<p>Now test what happens when UniPrint grows to three campuses (<code>DAU=12000 PEAK_FACTOR=10 AVG_PDF_MB=8</code>) — just change environment variables without rewriting a single formula:</p>
<div class="out">[1] UOC LUONG TAI, DUNG LUONG &amp; CHI PHI (GIA DINH MINH HOA)
  DAU=12,000 | lenh in/ngay=24,000 | he so dinh=x10
  QPS ghi TB=0.278 | QPS ghi dinh=2.78 | QPS tong dinh=11.11
  Dinh luat Little (W=0.4s): L = 4.44 request dang xu ly dong thoi
  PDF tho/ngay=187.5 GB | Giu 30 ngay=5625 GB | Khong xoa 5 nam=342188 GB
  Metadata DB 5 nam (x2 index/WAL)=83.54 GB
  Bang thong ra/thang=11250 GB | Egress S3 (~$0.09/GB)=$1012.50/thang | Egress R2=$0.00/thang | Luu tru 30d=~$84.38/thang</div>

<p>Look how dramatically the numbers steer architecture: even at <code>12,000 DAU</code>, peak concurrency is still only <code>L = 4.44</code> requests (one VPS still handles the API), yet S3 egress jumps past <strong><code>$1,012/month</code></strong> while R2 stays at <strong><code>$0.00</code></strong> (<a href="/courses/object-storage/learn?lessonSlug=os-2-1-egress">zero-egress economics</a>). In production PostgreSQL, the exact same <code>CREATE UNIQUE INDEX ... WHERE status = 'HELD'</code> partial unique index works natively (and when bookings span overlapping time intervals, you add a GiST exclusion constraint — covered in <a href="/courses/system-design/learn?lessonSlug=sysd-9-2-chong-trung">Lesson 9.2</a> and <a href="/courses/postgresql/learn?lessonSlug=postgresql-11-4-khoa-deadlock">PostgreSQL 11.4</a>; for retry contracts, see <a href="/courses/api-design/learn?lessonSlug=api-5-1-idempotency">API Design 5.1</a>). Watch out for one important SQL dialect difference before porting <code>reserveLocker</code> to PostgreSQL (as shown in the Stage-1 C4 diagram): <code>BEGIN IMMEDIATE</code> is <strong>SQLite-specific</strong> and throws a syntax error in PostgreSQL — replace it with standard <code>BEGIN</code> combined with your <code>UNIQUE</code> constraints / <code>INSERT ... ON CONFLICT</code> (or row-level locking such as <code>SELECT ... FOR UPDATE</code> when locking an existing locker row).</p>

<h3>🚀 Stretch challenges (for going further)</h3>
<ul>
  <li><strong>Challenge 1 — Close the $30/month budget gap:</strong> In the output above, 30-day PDF storage alone costs ~<code>$17.58/month</code>, and a <code>$3/day</code> AI cap without a lower monthly ceiling (reaching <code>$90/month</code> if maxed out daily) still breaks the <code>$30/month</code> cap even before counting the 6 GB VPS! Modify <code>02-loi-giai-tham-khao.mjs</code> to add a <code>retentionDays</code> parameter (test <code>7</code> days → ~<code>$4.10/month</code>) plus a monthly total cost check (VPS + R2 storage + max AI monthly cap) that flags a conflict whenever total worst-case spend exceeds <code>budgetMonthlyUsd</code>.</li>
  <li><strong>Challenge 2 — Printer-jam lease + 60-second sweeper:</strong> Borrow the CT Work pattern from <a href="/courses/system-design/learn?lessonSlug=sysd-0-2-yeu-cau">Lesson 0.2</a>: give each printer agent a 60-second lease on a print job with heartbeats. If a printer jams and stops sending heartbeats, the sweeper flips the job to <code>REASSIGNED</code> and blocks the jammed printer's late completion write with a conditional <code>UPDATE ... WHERE lease_owner = ?</code>.</li>
  <li><strong>Challenge 3 — Draft ADR-001 (1 page):</strong> Write <code>docs/12-adrs/001-stage1-single-vps-r2.md</code> justifying why UniPrint Stage 1 stays on 1 VPS + R2 + 7-day retention instead of microservices + S3, including three concrete numerical <em>Revisit triggers</em>.</li>
</ul>

<h3>🛠 Project Milestone 0: Initialize the design portfolio for your course-long topic</h3>
<p>Now apply the exact four-gate discipline you just practiced on UniPrint to <strong>the course-long project you registered in <a href="/courses/system-design/learn?lessonSlug=sysd-0-8-bat-dau-tai-day">Lesson 0.8</a></strong>, inside the <code>my-system-design-portfolio/</code> Git repository you structured in <a href="/courses/system-design/learn?lessonSlug=sysd-0-9-bat-dau-hoc-xong">Lesson 0.9</a>. Every future chapter (Chapters 1–13) will build directly on top of these files.</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Layer 1 · README.md</span><span class="lz-v">Registered project topic, target user persona, core 3 flows, and the single worst incident you refuse to allow.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 2 · docs/00-overview.md</span><span class="lz-v">The exact 7-section Design Doc structure from Lesson 0.9 (Context/Non-goals, Requirements &amp; Numbers with p99/SLO/RPO/RTO, API &amp; Schema, Read/Write Flows, Failure Modes &amp; Attack Surface, Cost Model &amp; Guardrails, Trade-offs/Rollout/Rollback with Revisit triggers) incorporating all 6 unspoken-requirement groups from Lesson 0.2.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 3 · docs/diagrams/c4-container.mmd</span><span class="lz-v">Version-controlled Mermaid C4 Level-2 diagram showing your Stage-1 containers, storage flow, and async boundaries.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 4 · prototypes/00-chapter0-audit.mjs</span><span class="lz-v">Runnable Node + SQLite script proving your project's peak/cost math, conflict checks, sandbox guard, and one critical uniqueness/index invariant (with saved <code>.txt</code> output).</span></div>
</div>

<p><strong>What Milestone 0 means for each registered topic:</strong></p>
<table>
  <thead>
    <tr><th>Registered topic (from Lesson 0.8)</th><th>Critical write invariant to prove in SQLite</th><th>Variable cost to model early</th><th>Mandatory Stage-1 Non-Goal</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>1. LabFlow AI at scale (Default)</strong></td><td>Prevent double-booking the same lab room &amp; slot (<code>UNIQUE</code> + <code>Idempotency-Key</code>)</td><td>IoT sensor row growth + lab video egress (R2 vs S3) + daily AI assistant cap</td><td>No active-active multi-region deployment before reaching 50 campuses</td></tr>
    <tr><td><strong>2. Online learning &amp; student community</strong></td><td>Prevent duplicate enrollment / double wallet deduction on retry</td><td>Course video HLS egress (R2 vs S3) + automated AI summary cap</td><td>No custom video transcoding cluster in Stage 1</td></tr>
    <tr><td><strong>3. Event ticketing &amp; clinic booking</strong></td><td>Prevent two buyers claiming the same seat or clinic slot</td><td>Flash-sale spike queue capacity + SMS/email confirmation cost</td><td>No multi-currency dynamic pricing engine in Stage 1</td></tr>
    <tr><td><strong>4. Food delivery &amp; table booking</strong></td><td>Prevent overselling the last menu portion or double-booking one table</td><td>Map/geolocation API calls + peak lunch/dinner push notifications</td><td>No ML route-optimization dispatch in Stage 1</td></tr>
    <tr><td><strong>5. URL shortener &amp; multi-user file share</strong></td><td>Prevent duplicate custom short-code collisions on concurrent creation</td><td>Viral file egress (R2 vs S3) + 7–30 day orphan file cleanup</td><td>No per-country custom DNS geo-steering in Stage 1</td></tr>
    <tr><td><strong>6. Self-chosen topic (e.g., SWP391)</strong></td><td>Pick the single highest-risk concurrent write in your app and lock it in SQLite</td><td>Identify whichever grows linearly per user (media egress, LLM tokens, SMS)</td><td>Explicitly list 3 features deferred to Stage 2+</td></tr>
  </tbody>
</table>

<p>Use this exact folder layout and keep the <strong>same 7 Design Doc section headings established in Lesson 0.9</strong> for <code>docs/00-overview.md</code> — folding Lesson 0.2's p99/SLO/RPO/RTO targets, 6 unspoken-requirement groups, and numerical Revisit triggers directly inside those 7 sections so you evolve one consistent document across Chapters 1–13 <em>(documentation template — fill in your own topic's numbers, do not copy UniPrint)</em>:</p>

<pre><code class="language-text">my-system-design-portfolio/
  README.md                         # Project registration + table of milestones
  docs/
    00-overview.md                  # 1. Context, Goals &amp; Non-goals (Who/How many/Where, constraints, &gt;=3 Non-goals)
                                    # 2. Requirements &amp; Numbers (3-5 flows, p99, SLO %, RPO/RTO, peak QPS, 5y storage)
                                    # 3. API &amp; Schema (Endpoints + SQL DDL: UNIQUE, CHECK, Idempotency-Key, indexes)
                                    # 4. Read / Write Data Flows (Hot reads, contentious writes, media &amp; async worker flows)
                                    # 5. Failure Modes &amp; Attack Surface (Auth/Tenant, Idempotency, Leases/Partial failures, Observability)
                                    # 6. Cost Model &amp; Guardrails (Compute, storage/egress R2 vs S3, AI/cleanup caps, Sandbox guard)
                                    # 7. Trade-offs, Rollout &amp; Rollback (Stage-1 trade-offs, Revisit triggers, deploy &amp; rollback)
    diagrams/
      c4-container.mmd              # Mermaid C4 Level-2 diagram for Stage 1
    12-adrs/                        # Architecture Decision Records (e.g., 001-stage1-single-vps-r2.md)
  prototypes/
    00-chapter0-audit.mjs           # Your runnable estimation + conflict + sandbox + SQLite script
    00-chapter0-audit.txt           # Real output captured from running the script</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Trap — designing for 1,000,000 users and microservices in Milestone 0.</strong> Students often feel embarrassed to draw a single VPS + PostgreSQL + Redis + R2 in Milestone 0, so they draw Kubernetes, Kafka, and multi-region replicas for a 2-person student project with a <code>$25/month</code> budget. Senior reviewers immediately penalize over-engineering. Milestone 0 succeeds when your Stage-1 design <em>fits your real constraints today</em> and names exact numerical <em>Revisit triggers</em> for when you will upgrade in Chapters 2–13.</p></div>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Run your audit script clean</div><div class="lz-nsub">Execute <code>node prototypes/00-chapter0-audit.mjs &gt; prototypes/00-chapter0-audit.txt</code> and verify zero unhandled errors, zero double-writes, and clear p99 improvement after indexing.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Cross-check assumptions &amp; cost</div><div class="lz-nsub">Confirm every QPS, storage, egress, and AI number in <code>docs/00-overview.md</code> matches your script output and stays inside your stated monthly budget.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Verify Non-Goals &amp; 6 unspoken groups</div><div class="lz-nsub">Ensure at least 3 Non-Goals, a fail-closed sandbox guard, and concrete RPO/RTO backup restore rules (see <a href="/courses/deploy-vps/learn?lessonSlug=deploy-10-3-noi-doi">Deploy VPS 10.3</a>) are written down.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Render &amp; review your C4 diagram</div><div class="lz-nsub">Preview <code>docs/diagrams/c4-container.mmd</code> on GitHub or Mermaid Live to ensure every box has a clear owner and no media binaries unnecessarily choke the API server.</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Commit and tag <code>milestone-0</code></div><div class="lz-nsub">Run <code>git tag milestone-0</code> so every future chapter milestone shows clean architectural progression in your portfolio history.</div></div></div>
</div>

<div class="callout ok"><p><strong>🎯 Done when (Milestone 0):</strong></p>
<ul>
  <li>Your repository has <code>README.md</code>, <code>docs/00-overview.md</code> (all 7 sections), <code>docs/diagrams/c4-container.mmd</code>, and <code>prototypes/00-chapter0-audit.mjs</code> + <code>.txt</code>.</li>
  <li>Your audit script catches at least 2 impossible requirements in a "vague draft" profile, passes your negotiated Stage-1 profile, blocks an unsafe dev config, prevents one concurrent double-write in SQLite, and measures p99 before/after indexing.</li>
  <li>You have committed and tagged <code>milestone-0</code> locally (or pushed to your own portfolio repo).</li>
</ul></div>

<h3>How teams do this at work</h3>
<p>In real engineering teams, what you just built in Lab 0 and Milestone 0 is called a <strong>Project Kick-off Spike &amp; 1-Pager Review</strong>. Before assigning two weeks of sprint tickets, a backend engineer spends one afternoon producing three lightweight artifacts: a one-page requirements + constraints sheet with Non-Goals, a back-of-the-envelope cost/load script committed right next to the doc, and a 100-line database spike proving the riskiest constraint or query plan. Catching a <code>$210/month</code> egress shock or an impossible <code>99.99%</code> SLO during a 30-minute kick-off review costs zero rework; discovering it two days before launch causes an outage or an emergency rewrite. Next up, test your Chapter 0 instincts in <a href="/courses/system-design/learn?lessonSlug=sysd-0-4-quiz">Lesson 0.4 — Chapter 0 Quiz</a>, then dive into real VPS measurements and capacity models in <a href="/courses/system-design/learn?lessonSlug=sysd-1-1-uoc-luong">Lesson 1.1</a> (and follow the full <a href="/roadmap/system-design">System Design Roadmap</a> or <a href="/roadmap/backend">Backend Roadmap</a>).</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
  <li>Run the buggy starter file <code>node chay/sysd-0-3-lab/01-khung-bat-dau.mjs</code> and note all four blind spots in its output (<code>peakQps: null</code>, <code>conflicts: []</code>, <code>allowed: true</code> on a prod bucket, and <code>lockerA12ActiveRows: 2</code>).</li>
  <li>Copy it to a new file and implement the four <code>TODO</code> functions yourself using the 3-tier hints before comparing against <code>chay/sysd-0-3-lab/02-loi-giai-tham-khao.mjs</code>.</li>
  <li>Run the reference script with a 3-campus stress assumption: <code>DAU=12000 PEAK_FACTOR=10 AVG_PDF_MB=8 node chay/sysd-0-3-lab/02-loi-giai-tham-khao.mjs</code> and observe how Little's Law concurrency stays low (<code>L = 4.44</code>) while S3 egress surges past <code>$1,000/month</code>.</li>
  <li>Adapt the script into <code>my-system-design-portfolio/prototypes/00-chapter0-audit.mjs</code> for your registered Milestone 0 topic, capture its output into <code>.txt</code>, and finish <code>docs/00-overview.md</code> + <code>docs/diagrams/c4-container.mmd</code>.</li>
</ol><p><strong>Done when:</strong> <code>01-khung-bat-dau.mjs</code> reproduces the bugs, your fixed script (or <code>02-loi-giai-tham-khao.mjs</code>) outputs <code>KHA THI</code> for the negotiated spec, <code>allowed=false</code> for the unsafe dev config, <code>activeCount=1</code> with <code>201/409/200/422</code>, and <code>SLI=100%</code> after indexing — and your <code>milestone-0</code> portfolio commit is tagged.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Back-of-the-envelope estimation</span><span class="v">Quick, assumption-driven math (peak QPS, concurrency, 5-year storage, egress) done before drawing architecture boxes.</span></div>
  <div class="kv"><span class="k">Partial unique index</span><span class="v">A database uniqueness constraint filtered by a <code>WHERE</code> condition (e.g., <code>WHERE status = 'HELD'</code>) so only one active row can exist while historical rows remain allowed.</span></div>
  <div class="kv"><span class="k">Idempotency key</span><span class="v">A client-generated token scoped to a user that makes retried write requests return the original result instead of creating duplicates or false conflicts.</span></div>
  <div class="kv"><span class="k">Sandbox guard</span><span class="v">A fail-closed startup check that refuses to run non-production code against production buckets, live email gateways, or auto-enabled paid background jobs.</span></div>
  <div class="kv"><span class="k">Error budget</span><span class="v">The allowed downtime or failure fraction derived from an SLO (<code>100% - SLO</code>), e.g., 216 minutes/30 days at 99.5% vs 4.32 minutes at 99.99%.</span></div>
  <div class="kv"><span class="k">Non-Goals</span><span class="v">An explicit list of features and scale targets excluded from the current stage to protect deadlines and prevent premature complexity.</span></div>
  <div class="kv"><span class="k">Revisit trigger</span><span class="v">A measurable threshold (such as p95 latency, DB connection pool usage, or monthly storage bill) that signals when to upgrade to the next architecture stage.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>Always estimate <strong>all four dimensions</strong> (peak QPS, storage retention, egress bandwidth, and AI/API variable cost): a system with tiny CPU load (<code>L = 1.19</code>) can still blow its budget 7× over on S3 egress or unpruned binary files.</li>
  <li>Convert vague wishes (<code>99.99%</code>, <code>RPO = 0</code>, sync AI <code>500 ms</code>) into concrete downtime budgets and dollar/team requirements so you can negotiate a realistic Stage-1 spec before coding.</li>
  <li>Enforce a fail-closed <strong>sandbox guard</strong> in code so developer mistakes never touch production storage buckets, real customer emails, or uncapped background AI jobs.</li>
  <li>Prove critical invariants on a runnable prototype: a partial <code>UNIQUE</code> index + user-scoped <code>Idempotency-Key</code> + <code>BEGIN IMMEDIATE</code> eliminates double-booking, and a single targeted index can cut <code>p99</code> by more than an order of magnitude.</li>
  <li>Milestone 0 anchors your entire course portfolio (<code>my-system-design-portfolio/</code>) with a verified Stage-1 Design Doc, a Mermaid C4 diagram, and a runnable audit script tagged <code>milestone-0</code>.</li>
  <li>Next step: lock in Chapter 0 concepts with <a href="/courses/system-design/learn?lessonSlug=sysd-0-4-quiz">Lesson 0.4 (Quiz)</a>, then move into Chapter 1 (<a href="/courses/system-design/learn?lessonSlug=sysd-1-1-uoc-luong">Lesson 1.1</a>) for real-server capacity &amp; bottleneck modelling.</li>
</ul>

<a class="link-card" href="https://c4model.com/" target="_blank" rel="noopener">
  <span class="lc-ico">📐</span>
  <span class="lc-body"><span class="lc-title">The C4 Model for Visualising Software Architecture</span><span class="lc-sub">Official reference by Simon Brown covering Context, Container, Component, and Code diagrams for Milestone 0.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/table-of-contents/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Site Reliability Engineering — Google SRE Book</span><span class="lc-sub">Free official book explaining SLIs, SLOs, error budgets, and why four nines carries a steep operational cost.</span></span>
</a>
<a class="link-card" href="https://developers.cloudflare.com/r2/" target="_blank" rel="noopener">
  <span class="lc-ico">☁️</span>
  <span class="lc-body"><span class="lc-title">Cloudflare R2 Documentation</span><span class="lc-sub">Official docs for S3-compatible object storage with zero egress fees, presigned URLs, and object lifecycle rules.</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/" target="_blank" rel="noopener">
  <span class="lc-ico">🐘</span>
  <span class="lc-body"><span class="lc-title">PostgreSQL Official Documentation</span><span class="lc-sub">Authoritative reference for partial unique indexes, B-tree indexing, explicit locking, and exclusion constraints.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">🟢</span>
  <span class="lc-body"><span class="lc-title">Node.js Official API Documentation</span><span class="lc-sub">Reference for built-in <code>node:sqlite</code> (<code>DatabaseSync</code>) and <code>node:perf_hooks</code> used in your Chapter 0 prototypes.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 0 · Bài 0.3 · Lab &amp; Mốc dự án 0</span>
<h2>Lab 0 &amp; Mốc dự án 0: Biến bản yêu cầu mơ hồ thành bản vẽ Giai đoạn 1 có số đo</h2>
<p class="lead">Đọc về con số ước lượng, SLO, sơ đồ C4 hay ràng buộc SQL sẽ rất nhanh quên nếu bạn chưa tự tay bắt lỗi một bản thiết kế hỏng. Trong bài lab này, bạn sẽ kiểm toán bản yêu cầu đầy rủi ro của một hệ thống thực tế trong ký túc xá (UniPrint), tự sửa 4 lỗi kinh điển của Chương 0 bằng mã Node.js + SQLite chạy thật, rồi hoàn thiện Mốc dự án 0 cho chính đề tài xuyên khoá của bạn.</p>

<div class="callout ok"><p><strong>Tổng hợp toàn bộ Chương 0:</strong> Bài lab này nối liền cả bốn bài bạn vừa học ở <a href="/courses/system-design/learn?lessonSlug=sysd-0-8-bat-dau-tai-day">Bài 0.8 (Con số trước, sơ đồ sau)</a>, <a href="/courses/system-design/learn?lessonSlug=sysd-0-9-bat-dau-hoc-xong">Bài 0.9 (Vượt khỏi khung phỏng vấn 45 phút)</a>, <a href="/courses/system-design/learn?lessonSlug=sysd-0-1-cai-dat">Bài 0.1 (Bộ đồ nghề &amp; C4)</a> và <a href="/courses/system-design/learn?lessonSlug=sysd-0-2-yeu-cau">Bài 0.2 (Từ ý tưởng tới yêu cầu &amp; SLO)</a>. Đề tài mẫu dưới đây (<strong>UniPrint</strong>) cố ý <em>không</em> nằm trong 5 đề tài gợi ý cuối khoá: nó giúp bạn luyện trọn vẹn các nước đi kỹ thuật mà không lộ sẵn đáp án cho Mốc dự án 0 của riêng bạn.</p></div>

<h3>1. Bối cảnh thực tế &amp; Đề bài Lab 0: Cứu dự án UniPrint trước ngày code</h3>
<p>Hãy hình dung bài lab này giống như khâu kiểm tra bản vẽ kết cấu và dự toán vật liệu trước khi đổ móng: không kỹ sư xây dựng nào trộn bê tông khi bản vẽ đòi xây nhà 10 tầng trên ngân sách làm nhà cấp 4. Giả sử bạn vừa bước vào tuần đầu OJT (hoặc tuần khởi động dự án nội bộ ở trường). Product Owner (PO — người đại diện yêu cầu sản phẩm) gửi cho đội một đoạn mô tả ngắn cho hệ thống <strong>UniPrint — Cổng in ấn &amp; tủ locker nhận bài tự phục vụ cho ký túc xá đại học</strong>:</p>
<ul>
  <li><strong>Người dùng &amp; lưu lượng:</strong> 4.000 sinh viên hoạt động hằng ngày (DAU — <em>Daily Active Users</em>), trung bình 2 lệnh in/sinh viên/ngày, mỗi tệp PDF nặng trung bình 5 MB. Giờ cao điểm buổi sáng trước ca thi (07:30–08:00), lưu lượng nhảy vọt gấp <strong>8 lần</strong> mức trung bình ngày. Mỗi lệnh in kéo theo 3 lượt đọc (xem trước tệp, máy in tải PDF về, sinh viên xem lịch sử in), trong đó 2 lượt phải tải trọn vẹn tệp PDF gốc.</li>
  <li><strong>Danh sách "ước muốn" của PO:</strong> Độ sẵn sàng <code>SLO = 99,99%</code>, <code>RPO = 0 phút</code> (không mất một byte dữ liệu nào), <code>RTO = 5 phút</code>, và nút "AI tóm tắt nhanh PDF" trả kết quả đồng bộ với <code>p99 &lt;= 500 ms</code>.</li>
  <li><strong>Ràng buộc cứng:</strong> Ngân sách hạ tầng tối đa <code>$30/tháng</code>, đội chỉ có 2 lập trình viên, hạn ra mắt 8 tuần. Bản yêu cầu chưa hề có mục <em>Non-Goals</em> (Phi mục tiêu).</li>
  <li><strong>Mã khởi đầu hiện tại:</strong> Một bạn thực tập sinh viết sẵn script kiểm toán nhưng bỏ lọt 4 lỗ hổng lớn — tính tải bằng trung bình cả ngày, gật đầu mù quáng trước SLO bất khả thi, cấu hình dev đang trỏ thẳng vào bucket <code>-prod-</code> và cổng email thật, còn bản dựng thử SQLite cho ngăn tủ nhận bài in lại để lọt đặt trùng và truy vấn thiếu chỉ mục.</li>
</ul>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Cửa 1</span><span class="lz-t">Ước lượng đỉnh &amp; chi phí</span><span class="lz-d">Đổi DAU thành QPS đỉnh, số việc đồng thời theo Định luật Little, dung lượng 5 năm và chi phí egress R2 so với S3 trước khi vẽ hộp.</span></div>
  <div class="lz-step"><span class="lz-k">Cửa 2</span><span class="lz-t">Soát xung đột SLO/RPO</span><span class="lz-d">Quy đổi phần trăm SLO ra số phút chết mỗi tháng và bắt mọi mâu thuẫn với ngân sách, quân số và giới hạn timeout Cloudflare.</span></div>
  <div class="lz-step"><span class="lz-k">Cửa 3</span><span class="lz-t">Chốt hộp cát dev/test</span><span class="lz-d">Chặn đứng cấu hình không phải production đụng vào bucket prod, gửi email thật hay bật mặc định job AI chạy nền.</span></div>
  <div class="lz-step"><span class="lz-k">Cửa 4</span><span class="lz-t">Dựng thử SQLite &amp; p99</span><span class="lz-d">Chứng minh 0 đặt trùng ngăn tủ bằng partial UNIQUE + Idempotency-Key và kéo tụt độ trễ đuôi p99 nhờ chỉ mục thật.</span></div>
</div>

<p><strong>5 yêu cầu bắt buộc cho Lab 0:</strong></p>
<ol>
  <li><strong>Sửa Cửa 1 (Ước lượng tải &amp; chi phí):</strong> Tính QPS ghi/đọc trung bình và giờ đỉnh (<code>peakFactor = 8</code>), số request đang xử lý đồng thời theo Định luật Little (<code>L = λ × W</code> với <code>W = 0,4 giây</code>), dung lượng PDF thô khi có vòng đời xoá sau 30 ngày so với không xoá trong 5 năm, dung lượng metadata CSDL 5 năm (<code>1 KB/dòng × 2</code> cho chỉ mục và WAL), và so sánh phí băng thông ra (egress) mỗi tháng trên S3 (giả định <code>$0,09/GB</code>) với Cloudflare R2 (<code>$0/GB</code>).</li>
  <li><strong>Sửa Cửa 2 (Bộ bắt xung đột yêu cầu):</strong> Tính ngân sách thời gian chết 30 ngày (<code>43.200 × (1 - SLO/100)</code>), phát hiện đủ 4 xung đột trong bản nháp của PO (<code>99,99%</code> trên <code>$30</code>/2 người, <code>RPO = 0</code> trên <code>$30</code>, AI đồng bộ <code>p99 &lt;= 500 ms</code>, và thiếu Non-Goals), rồi chấm lại hồ sơ Giai đoạn 1 đã thương lượng (<code>SLO = 99,5%</code>, <code>RPO = 60 phút</code>, <code>RTO = 45 phút</code>, AI chạy nền <code>202 Accepted</code>).</li>
  <li><strong>Sửa Cửa 3 (Chốt hộp cát — Sandbox guard):</strong> Từ chối mọi cấu hình mà <code>nodeEnv !== 'production'</code> nhưng tên bucket chứa chữ <code>prod</code>, cổng email không phải hộp cát (<code>console</code> / <code>mailhog</code> / <code>file-sandbox</code>), hoặc job AI chạy nền đang để mặc định BẬT.</li>
  <li><strong>Sửa Cửa 4 (Dựng thử SQLite chống đặt trùng &amp; chỉ mục p99):</strong> Trên <code>node:sqlite</code>, tạo một chỉ mục duy nhất từng phần (<em>partial unique index</em>) bằng lệnh <code>CREATE UNIQUE INDEX uq_locker_active_hold ON locker_holds (locker_code) WHERE status = 'HELD'</code> (lưu ý: cả SQLite lẫn PostgreSQL đều không cho phép viết mệnh đề <code>WHERE</code> bên trong ràng buộc <code>UNIQUE (...)</code> nằm trong <code>CREATE TABLE</code> — bạn phải viết bằng lệnh <code>CREATE UNIQUE INDEX</code> tách riêng ngoài bảng để ngăn tủ sau khi chuyển sang <code>'RELEASED'</code> vẫn đặt lại được), thêm ràng buộc idempotency gắn theo sinh viên <code>UNIQUE (student_id, idempotency_key)</code> (hoặc <code>CREATE UNIQUE INDEX</code> tương ứng), và giao dịch <code>BEGIN IMMEDIATE</code> xử lý rạch ròi 4 mã <code>201</code> / <code>409</code> / <code>200</code> / <code>422</code>. Sau đó đo 200 lượt tra cứu lịch sử in trên 15.000 dòng trước và sau khi tạo <code>CREATE INDEX</code> trên <code>student_code</code> với ngưỡng nội bộ <code>0,2 ms</code>.</li>
  <li><strong>Vẽ sơ đồ C4 Tầng 2 (Container) bằng Mermaid cho Giai đoạn 1:</strong> Thể hiện rõ luồng tải PDF bằng presigned URL thẳng lên R2/MinIO (không đi qua đĩa VPS), luồng giữ ngăn tủ nguyên tử trong PostgreSQL, và luồng tóm tắt AI chạy nền qua hàng đợi có trần tiền.</li>
</ol>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — nhìn thấy QPS trung bình bé tí rồi kết luận hệ thống vừa rẻ vừa dễ.</strong> UniPrint chỉ có <code>0,093</code> QPS ghi trung bình và <code>2,96</code> QPS tổng ở giờ đỉnh — một VPS 6 GB xử lý CPU của API dư sức. Thế nhưng 8.000 tệp PDF × 5 MB = <code>39,1 GB/ngày</code>: nếu quên quy tắc xoá tệp cũ, sau 5 năm dung lượng phình tới <code>71.289 GB</code> (~71 TB), còn chỉ riêng 2 lượt tải PDF/lệnh in đã ngốn <code>2.344 GB/tháng</code> băng thông ra — tương đương <code>$210,94/tháng</code> trên S3, tức <strong>gấp 7 lần toàn bộ ngân sách $30</strong>! Luôn tính đủ cả bốn trục (CPU/QPS, lưu trữ, egress, và token AI), đừng chỉ nhìn mỗi QPS.</p></div>

<h3>2. Mã khởi đầu (chạy thật) — nhìn 4 lỗ hổng bị bỏ lọt</h3>
<p>Lưu đoạn mã khởi đầu dưới đây thành <code>chay/sysd-0-3-lab/01-khung-bat-dau.mjs</code> và chạy bằng Node 22.13+ (hoặc Node 23.4+, nơi <code>node:sqlite</code> chạy thẳng không cần cờ; trên Node 22 cũ hơn nếu chạy tệp <code>.ts</code> thì cần thêm cờ nhưng tệp <code>.mjs</code> này dùng JavaScript chuẩn nên chạy mượt). Hãy chú ý: cả bốn lỗi thiết kế đều trôi qua êm ru mà không văng một dòng exception nào — đó chính là kiểu lỗi nguy hiểm nhất ngoài thực tế.</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sysd-0-3-lab/01-khung-bat-dau.mjs</span>
<span class="tok-comment">// Ma khoi dau (CO Y CHUA 4 LOI THIET KE CHUONG 0) cho bai Lab UniPrint.</span>
<span class="tok-comment">// Chay bang: node chay/sysd-0-3-lab/01-khung-bat-dau.mjs</span>
<span class="tok-comment">// Yeu cau: Node 22.13+ (hoac 23.4+) co san node:sqlite (DatabaseSync).</span>

import { DatabaseSync } from 'node:sqlite';
import { performance } from 'node:perf_hooks';

<span class="tok-comment">// --- HO SO YEU CAU BAN DAU TU PRODUCT OWNER (CO NHIEU XUNG DOT) ---</span>
const poRequest = {
  projectName: 'UniPrint Campus Kiosk (Ban nhap PO)',
  dau: 4000,
  jobsPerUserDay: 2,
  avgPdfMb: 5,
  readsPerJob: 3,          <span class="tok-comment">// 3 luot doc / 1 lenh in (xem truoc, may in tai PDF, xem lich su)</span>
  peakFactor: 8,           <span class="tok-comment">// Gio thi 07:30-08:00: luu luong gap 8 lan trung binh</span>
  avgServiceSec: 0.4,      <span class="tok-comment">// Moi request API + luu DB trung binh 400ms</span>
  sloPercent: 99.99,       <span class="tok-comment">// PO ghi cho dep: 4 so 9</span>
  rpoMinutes: 0,           <span class="tok-comment">// PO doi khong mat 1 byte nao</span>
  rtoMinutes: 5,
  aiSyncP99Ms: 500,        <span class="tok-comment">// PO doi AI tom tat PDF dong bo &lt;= 500ms</span>
  budgetMonthlyUsd: 30,    <span class="tok-comment">// Ngan sach 1 VPS + dich vu co ban</span>
  teamSize: 2,
  timelineWeeks: 8,
  hasNonGoals: false,      <span class="tok-comment">// Chua co muc Non-Goals (Phi muc tieu)</span>
};

<span class="tok-comment">// --- CAU HINH MOI TRUONG DEV/TEST HIEN TAI (CO NGUY CO LO PRODUCTION) ---</span>
const devConfig = {
  nodeEnv: 'development',
  storageBucket: 'uniprint-prod-files',
  emailSink: 'smtp-live-sendgrid',
  aiBackgroundJobEnabled: true,
};

<span class="tok-comment">// LOI 1: Uoc luong chi dung trung binh ca ngay, bo qua dinh &amp; egress S3</span>
function estimateNaive(req) {
  const totalJobsDay = req.dau * req.jobsPerUserDay;
  const avgQps = totalJobsDay / 86400;
  <span class="tok-comment">// TODO (Sua Loi 1): tinh peakWriteQps = avgQps * req.peakFactor,</span>
  <span class="tok-comment">// peakReadQps = peakWriteQps * req.readsPerJob, peakTotalQps = peakWriteQps + peakReadQps,</span>
  <span class="tok-comment">// tinh so viec dong thoi theo Dinh luat Little (L = peakTotalQps * req.avgServiceSec),</span>
  <span class="tok-comment">// tach dung luong PDF tho (giu 30 ngay vs khong xoa 5 nam) voi metadata CSDL 5 nam (1 KB/dong x2 index/WAL),</span>
  <span class="tok-comment">// va so sanh phi egress S3 ($0.09/GB gia dinh, 2 luot tai PDF/lenh in) voi R2 ($0/GB egress).</span>
  const oneYearGb = (totalJobsDay * req.avgPdfMb * 365) / 1024;
  return {
    totalJobsDay,
    avgQps: Number(avgQps.toFixed(3)),
    peakQps: null,
    oneYearGb: Number(oneYearGb.toFixed(1)),
    verdict: 'TAM ON (CHUA TINH DINH &amp; EGRESS)',
  };
}

<span class="tok-comment">// LOI 2: Khong phat hien xung dot SLO / RPO / AI sync / Ngan sach</span>
function auditRequirementsNaive(req) {
  <span class="tok-comment">// TODO (Sua Loi 2): tinh ngan sach chet 30 ngay (43200 * (1 - slo/100)),</span>
  <span class="tok-comment">// bat xung dot: SLO &gt;= 99.99% voi ngan sach &lt; $200 hoac doi &lt; 4 nguoi,</span>
  <span class="tok-comment">// RPO == 0 voi ngan sach &lt; $150, moi cau hinh AI tom tat PDF dong bo (aiSyncP99Ms !== null),</span>
  <span class="tok-comment">// va thieu Non-Goals (!req.hasNonGoals).</span>
  return {
    downtime30dMin: null,
    conflicts: [],
    verdict: 'DONG Y NGAY (NGUY HIEM)',
  };
}

<span class="tok-comment">// LOI 3: Khong co chot hop cat (sandbox guard) cho moi truong dev/test</span>
function checkSandboxNaive(cfg) {
  <span class="tok-comment">// TODO (Sua Loi 3): chan khi nodeEnv !== 'production' ma bucket chua 'prod',</span>
  <span class="tok-comment">// emailSink khong phai hop cat ('console'/'mailhog'/'file-sandbox'), hoac job AI nen mac dinh BAT.</span>
  return { allowed: true, violations: [] };
}

<span class="tok-comment">// LOI 4: Schema SQLite thieu rang buoc chong dat trung &amp; thieu chi muc</span>
function runPrototypeNaive() {
  const db = new DatabaseSync(':memory:');
  db.exec(&#96;
    CREATE TABLE locker_holds (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      locker_code TEXT NOT NULL,
      student_id TEXT NOT NULL,
      status TEXT NOT NULL
    );
    CREATE TABLE print_jobs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      student_code TEXT NOT NULL,
      file_name TEXT NOT NULL,
      pages INTEGER NOT NULL
    );
  &#96;);

  <span class="tok-comment">// Mo phong 2 sinh vien cung giu ngan tu LOCKER-A12 (check-then-insert bi xen ke)</span>
  const checkStmt = db.prepare(
    "SELECT id FROM locker_holds WHERE locker_code = ? AND status = 'HELD'"
  );
  const insertStmt = db.prepare(
    "INSERT INTO locker_holds (locker_code, student_id, status) VALUES (?, ?, 'HELD')"
  );

  <span class="tok-comment">// Ca 2 request cung doc truoc khi ben kia kip ghi (khe ho TOCTOU)</span>
  const svAnSees = checkStmt.get('LOCKER-A12');
  const svBinhSees = checkStmt.get('LOCKER-A12');
  if (!svAnSees) insertStmt.run('LOCKER-A12', 'SE180101');
  if (!svBinhSees) insertStmt.run('LOCKER-A12', 'SE180202');

  const activeRows = db
    .prepare("SELECT COUNT(*) AS n FROM locker_holds WHERE locker_code = 'LOCKER-A12' AND status = 'HELD'")
    .get().n;

  <span class="tok-comment">// Nap 15.000 lenh in nhung KHONG co chi muc tren student_code</span>
  db.exec('BEGIN');
  const seedJob = db.prepare('INSERT INTO print_jobs (student_code, file_name, pages) VALUES (?, ?, ?)');
  for (let i = 1; i &lt;= 15000; i++) {
    const code = 'SE' + String(180000 + (i % 3000));
    seedJob.run(code, &#96;report-&#36;{i}.pdf&#96;, (i % 40) + 1);
  }
  db.exec('COMMIT');

  <span class="tok-comment">// Do 200 truy van tra cuu lich su in cua sinh vien</span>
  const findByStudent = db.prepare('SELECT id, file_name, pages FROM print_jobs WHERE student_code = ?');
  const latenciesMs = [];
  for (let i = 0; i &lt; 200; i++) {
    const code = 'SE' + String(180000 + ((i * 37) % 3000));
    const t0 = performance.now();
    findByStudent.all(code);
    latenciesMs.push(performance.now() - t0);
  }
  latenciesMs.sort((a, b) =&gt; a - b);
  const p99Ms = latenciesMs[Math.min(latenciesMs.length - 1, Math.ceil(0.99 * latenciesMs.length) - 1)];

  db.close();
  return {
    lockerA12ActiveRows: activeRows,
    lookupP99Ms: Number(p99Ms.toFixed(3)),
  };
}

console.log('=== UNIPRINT LAB 0 — CHAY MA KHOI DAU (CHUA SUA LOI) ===');
console.log('1. Uoc luong:', JSON.stringify(estimateNaive(poRequest)));
console.log('2. Kiem tra yeu cau:', JSON.stringify(auditRequirementsNaive(poRequest)));
console.log('3. Chot hop cat:', JSON.stringify(checkSandboxNaive(devConfig)));
console.log('4. Dung thu SQLite:', JSON.stringify(runPrototypeNaive()));
console.log('Ket luan: Ma khoi dau bo lot tat ca rui ro — hay sua 4 ham TODO!');</code></pre>

<p>Output chạy thật đo trên máy soạn (macOS arm64, Node v26.8.1 — một lần chạy; máy bạn sẽ khác nhẹ ở con số mili-giây):</p>
<div class="out">=== UNIPRINT LAB 0 — CHAY MA KHOI DAU (CHUA SUA LOI) ===
1. Uoc luong: {"totalJobsDay":8000,"avgQps":0.093,"peakQps":null,"oneYearGb":14257.8,"verdict":"TAM ON (CHUA TINH DINH &amp; EGRESS)"}
2. Kiem tra yeu cau: {"downtime30dMin":null,"conflicts":[],"verdict":"DONG Y NGAY (NGUY HIEM)"}
3. Chot hop cat: {"allowed":true,"violations":[]}
4. Dung thu SQLite: {"lockerA12ActiveRows":2,"lookupP99Ms":0.487}
Ket luan: Ma khoi dau bo lot tat ca rui ro — hay sua 4 ham TODO!</div>

<p>Nhìn ngay dòng số 4: <code>lockerA12ActiveRows: 2</code> nghĩa là hai sinh viên khác nhau cùng nhận mã mở <strong>cùng một ngăn tủ vật lý <code>LOCKER-A12</code></strong> — người tới trước có thể cầm nhầm bài in của người tới sau! Còn dòng số 3 vẫn thản nhiên trả <code>allowed: true</code> dù máy dev đang trỏ thẳng vào bucket <code>uniprint-prod-files</code> và cổng SendGrid gửi thư thật (lặp lại đúng sự cố ngày 10/10/2026 trên <code>cuongthai.com</code> khi chạy test ở máy cá nhân làm rơi 98 tệp rác lên bucket R2 production và bắn email thật ra ngoài).</p>

<h3>3. Gợi ý theo 3 bậc (tự làm trước khi đọc bậc tiếp theo)</h3>
<p>Hãy sao chép <code>01-khung-bat-dau.mjs</code> thành tệp riêng của bạn và tự sửa bốn khối <code>TODO</code> trước. Chỉ đọc sang bậc gợi ý tiếp theo khi bạn thật sự bị kẹt:</p>

<div class="callout ok"><p><strong>Gợi ý Bậc 1 — Hướng nghĩ:</strong></p>
<ul>
  <li><strong>Cửa 1:</strong> Tách riêng <em>QPS ghi</em> và <em>QPS đọc</em>, nhân với <code>peakFactor</code> rồi đưa tổng QPS đỉnh vào Định luật Little (<code>L = λ × W</code>). Tách riêng <em>tệp PDF nhị phân</em> (bắt buộc có chính sách xoá sau N ngày) với <em>dữ liệu siêu dữ liệu (metadata) 5 năm</em> (bản ghi nhỏ × 2 cho chỉ mục/WAL).</li>
  <li><strong>Cửa 2:</strong> Đổi <code>99,99%</code> ra số phút chết trong 30 ngày (<code>43.200</code> phút). Tự hỏi xem một đội 2 người với <code>$30/tháng</code> có chịu nổi dù chỉ một sự cố deploy 502 dài ~7 phút (như vụ 18/08/2026 của <code>cuongthai.com</code>) hay đủ tiền chạy nhân bản đồng bộ đa vùng sẵn sàng (<em>multi-AZ synchronous replication</em>) cho <code>RPO = 0</code> không.</li>
  <li><strong>Cửa 3:</strong> Coi chốt hộp cát như cầu dao <em>đóng an toàn khi lỗi (fail-closed)</em> lúc khởi động app: nếu lập trình viên lỡ copy nhầm tên bucket prod hay khoá SMTP thật vào <code>.env</code>, chương trình phải từ chối chạy ngay.</li>
  <li><strong>Cửa 4:</strong> Kiểm tra bằng <code>SELECT</code> rồi mới <code>INSERT</code> ở tầng app luôn thua khi có bất đồng bộ <code>await</code> hoặc chạy nhiều bản ứng dụng. Hãy đẩy tính duy nhất xuống thẳng CSDL và gắn khoá idempotency theo từng <code>student_id</code>.</li>
</ul></div>

<div class="callout warn"><p><strong>Gợi ý Bậc 2 — Công thức &amp; ràng buộc cốt lõi:</strong></p>
<ul>
  <li><code>peakWriteQps = (dau * jobsPerUserDay / 86400) * peakFactor</code>; <code>peakReadQps = peakWriteQps * 3</code>; <code>L = (peakWriteQps + peakReadQps) * 0.4</code>.</li>
  <li><code>rawPdfGbPerDay = (totalJobsDay * avgPdfMb) / 1024</code>; dung lượng giữ 30 ngày = <code>rawPdfGbPerDay * 30</code>; băng thông ra mỗi tháng (2 lượt tải tệp PDF gốc/lệnh in) = <code>rawPdfGbPerDay * 2 * 30</code>.</li>
  <li>Ngân sách chết 30 ngày: <code>43200 * (1 - sloPercent / 100)</code>. Ở mức <code>99,99%</code> chỉ còn <code>4,32 phút</code>; ở mức <code>99,5%</code> bạn có <code>216,00 phút</code>.</li>
  <li>Trong SQLite (và PostgreSQL), <strong>chỉ mục duy nhất từng phần (partial unique index)</strong> khoá đúng "tối đa một dòng đang hoạt động": <code>CREATE UNIQUE INDEX uq_locker_active_hold ON locker_holds (locker_code) WHERE status = 'HELD'</code>. Nhờ có <code>WHERE status = 'HELD'</code>, sau khi sinh viên lấy bài và tủ đổi trạng thái sang <code>'RELEASED'</code>, ngăn tủ vẫn được đặt lại bình thường!</li>
</ul></div>

<div class="callout danger"><p><strong>Gợi ý Bậc 3 — Gần lời giải (khung giao dịch &amp; chỉ mục):</strong></p>
<ul>
  <li>Tạo thêm <code>CREATE UNIQUE INDEX uq_locker_student_idem ON locker_holds (student_id, idempotency_key)</code> bên cạnh <code>uq_locker_active_hold</code>.</li>
  <li>Bọc hàm <code>reserveLocker</code> trong <code>BEGIN IMMEDIATE</code> → tra <code>(student_id, idempotency_key)</code> → nếu đã tồn tại cho cùng ngăn tủ thì trả <code>200 IDEMPOTENT_REPLAY</code>, nếu dùng lại khoá cũ cho ngăn tủ <em>khác</em> thì trả <code>422</code> → ngược lại thực hiện <code>INSERT</code> và bắt lỗi <code>UNIQUE</code> để <code>ROLLBACK</code> rồi trả <code>409 LOCKER_ALREADY_HELD</code>.</li>
  <li>Chạy cùng hàm đo 200 truy vấn <em>hai lần</em> trên bảng 15.000 dòng: một lần trước và một lần sau <code>CREATE INDEX idx_print_jobs_student ON print_jobs (student_code)</code>, tính <code>p50</code>, <code>p99</code> và tỉ lệ truy vấn đạt ngưỡng <code>0,2 ms</code> (SLI).</li>
</ul></div>

<h3>4. Thang chấm Lab 0 (Rubric — tổng 10 điểm)</h3>
<p>Tự chấm bài của bạn thật nghiêm túc theo bảng dưới đây (mức đạt là từ <strong>8,0 / 10 điểm</strong> và không dính lỗi nặng nào):</p>

<table>
  <thead>
    <tr><th>Tiêu chí</th><th>Điểm</th><th>Mức đạt điểm tối đa</th><th>Lỗi trừ điểm nặng (-1 đến -2đ)</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>1. Ước lượng đỉnh &amp; chi phí</strong></td><td>2,0</td><td>Tính đủ QPS ghi/đọc giờ đỉnh, Định luật Little <code>L</code>, dung lượng giữ 30 ngày vs không xoá 5 năm, metadata 5 năm (×2) và so sánh egress R2 ($0) với S3 kèm giả định minh bạch.</td><td>Chỉ dùng QPS trung bình ngày, quên chính sách xoá PDF cũ hoặc bỏ sót chi phí băng thông ra.</td></tr>
    <tr><td><strong>2. Kiểm tra xung đột yêu cầu &amp; SLO</strong></td><td>2,0</td><td>Bắt đủ 4 xung đột của PO (99,99%, RPO=0, AI đồng bộ 500 ms, thiếu Non-Goals) và in ra hồ sơ Giai đoạn 1 thương lượng hợp lý.</td><td>Gật đầu cho 99,99% hoặc RPO=0 trên $30/tháng, hoặc vẫn để AI chạy đồng bộ.</td></tr>
    <tr><td><strong>3. Chốt hộp cát (Sandbox guard)</strong></td><td>1,5</td><td>Chặn cấu hình dev/test đụng bucket <code>prod</code>, cổng email thật hoặc job AI nền bật mặc định; cho qua cấu hình cục bộ sạch.</td><td>Để môi trường dev chạy trót lọt với bucket production hoặc SMTP thật.</td></tr>
    <tr><td><strong>4. Dựng thử SQLite &amp; đo chỉ mục p99</strong></td><td>2,5</td><td>Chứng minh 0 đặt trùng (<code>activeCount = 1</code>), xử lý đủ <code>201/409/200/422</code> bằng partial UNIQUE + Idempotency-Key gắn theo sinh viên + <code>BEGIN IMMEDIATE</code>, và chứng minh p99 giảm mạnh đạt <code>SLI = 100%</code> sau khi thêm chỉ mục.</td><td>Vẫn kiểm tra bằng <code>if</code> trong app, làm lộ idempotency key giữa hai người dùng khác nhau, hoặc không đo p99 trước/sau khi đánh chỉ mục.</td></tr>
    <tr><td><strong>5. Sơ đồ C4 Tầng 2 (Mermaid)</strong></td><td>2,0</td><td>Khớp chặt với số liệu: monolith theo mô-đun trên 1 VPS, upload PDF thẳng lên R2 bằng presigned URL, worker AI chạy nền có trần tiền, PostgreSQL giữ metadata và ràng buộc.</td><td>Vẽ microservices quá sớm hoặc đẩy tệp PDF 5 MB đi vòng qua API Express/Spring làm nghẽn VPS không cần thiết.</td></tr>
  </tbody>
</table>

<div class="callout warn"><p><strong>Nếu… thì sao? &amp; Góc kẻ xấu trên UniPrint:</strong> (1) <em>Nếu giữ PDF 30 ngày trên R2 thì sao?</em> Nhìn số đo ở phần lời giải bên dưới: 30 ngày = <code>1.172 GB</code> (~<code>$17,58/tháng</code> tiền lưu trữ giả định), gần như ăn hết ngân sách <code>$30/tháng</code> khi cộng thêm VPS. Giảm vòng đời PDF xuống còn <strong>7 ngày</strong> (sinh viên nhận bài in ngay trong tuần) kéo dung lượng xuống còn ~<code>273 GB</code> (~<code>$4,10/tháng</code>)! (2) <em>Góc kẻ xấu — Đốt ví (Denial of Wallet) &amp; Truy cập chéo (IDOR):</em> Kẻ xấu có thể viết vòng lặp tải lên hàng trăm tệp PDF rác 50 MB rồi bấm "AI tóm tắt" liên tục để đốt sạch tiền lưu trữ và hạn mức LLM, hoặc dò mã tủ tuần tự (<code>LOCKER-A01</code>, <code>A02</code>) và đoán <code>idempotency_key</code> của sinh viên khác để xem mã lấy bài. Cách phòng: giới hạn cỡ tệp (ví dụ <code>&lt;= 20 MB</code>), đặt rate limit theo tài khoản sinh viên/IP, áp trần tiền AI theo ngày hai mức (đúng cách vận hành thật của <code>cuongthai.com</code>), và luôn gắn cả <code>idempotency_key</code> lẫn quyền xem mã mở tủ vào đúng <code>student_id</code> đã xác thực.</p></div>

<h3>✅ Lời giải tham khảo (làm xong mới đọc)</h3>
<p>Trước hết là <strong>sơ đồ C4 Tầng 2 (Container) bằng Mermaid</strong> khớp đúng với bộ yêu cầu UniPrint Giai đoạn 1 sau khi thương lượng. Chú ý từng mũi tên đều gắn với một con số: tệp PDF đi thẳng từ trình duyệt lên Cloudflare R2 qua presigned URL để không ngốn RAM/đĩa VPS và không tốn egress, thao tác giữ tủ locker khoá nguyên tử ở PostgreSQL, còn tóm tắt AI đẩy sang hàng đợi + Worker nền để không bao giờ bị Cloudflare cắt kết nối sau ~100–125 giây (lỗi 524) <em>(đoạn Mermaid này dán vào GitHub hoặc Mermaid Live để dựng hình — không chạy bằng Node)</em>:</p>

<pre><code class="language-text">flowchart TB
  Student["Student Web / Kiosk UI"]
  Printer["Campus Printer Agent"]
  CF["Cloudflare DNS + Proxy"]
  R2[("Cloudflare R2 (Dev: MinIO) - Zero-egress PDF storage + Lifecycle")]
  LLM["External LLM API Gateway"]

  subgraph VPS["Single VPS (6 GB RAM, Docker Compose)"]
    API["nginx + Modular API (Express / Spring Boot)"]
    PG[("PostgreSQL - Print metadata, Locker holds UNIQUE, Idempotency")]
    RD[("Redis - Job queue, Rate limits, AI daily dollar cap")]
    WK["Background Worker - AI PDF summary (202 async, capped) + 7-30d cleanup"]
  end

  Student --&gt;|"1. Request presigned URL &amp; reserve locker"| CF
  CF --&gt;|"HTTPS"| API
  Student --&gt;|"2. Upload PDF binary directly"| R2
  API --&gt;|"Atomic locker hold &amp; metadata"| PG
  API --&gt;|"Enqueue AI summary job (202 Accepted)"| RD
  WK --&gt;|"Pull job &amp; check daily cap"| RD
  WK --&gt;|"Fetch PDF &amp; save summary"| R2
  WK --&gt;|"Extract PDF text &amp; call LLM"| LLM
  WK --&gt;|"Update job status"| PG
  Printer --&gt;|"3. Fetch PDF via signed URL (zero egress)"| R2
  Printer --&gt;|"4. Confirm printed &amp; mark locker ready"| CF</code></pre>

<p>Tiếp theo là trọn bộ mã lời giải chạy thật <code>chay/sysd-0-3-lab/02-loi-giai-tham-khao.mjs</code>. Mọi giả định đều được in minh bạch và cho phép bạn đổi nhanh bằng biến môi trường (<code>DAU</code>, <code>PEAK_FACTOR</code>, <code>AVG_PDF_MB</code>) để thử kịch bản mở rộng:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sysd-0-3-lab/02-loi-giai-tham-khao.mjs</span>
<span class="tok-comment">// Loi giai tham khao Lab Chuong 0 — UniPrint Campus Kiosk.</span>
<span class="tok-comment">// Chay bang: node chay/sysd-0-3-lab/02-loi-giai-tham-khao.mjs</span>
<span class="tok-comment">// Co the doi gia dinh bang bien moi truong:</span>
<span class="tok-comment">//   DAU=12000 PEAK_FACTOR=10 AVG_PDF_MB=8 node chay/sysd-0-3-lab/02-loi-giai-tham-khao.mjs</span>

import { DatabaseSync } from 'node:sqlite';
import { performance } from 'node:perf_hooks';

const MINUTES_PER_30_DAYS = 30 * 24 * 60; <span class="tok-comment">// 43,200 phut</span>
const ASSUMED_S3_EGRESS_USD_PER_GB = 0.09; <span class="tok-comment">// Gia dinh minh hoa de so sanh voi R2 ($0 egress)</span>
const ASSUMED_STORAGE_USD_PER_GB_MONTH = 0.015; <span class="tok-comment">// Gia dinh minh hoa ($/GB-thang)</span>

const poDraft = {
  projectName: 'UniPrint Ban nhap PO (chua thuong luong)',
  dau: Number(process.env.DAU ?? 4000),
  jobsPerUserDay: Number(process.env.JOBS_PER_USER_DAY ?? 2),
  avgPdfMb: Number(process.env.AVG_PDF_MB ?? 5),
  readsPerJob: 3,            <span class="tok-comment">// 3 luot doc / 1 lenh in: xem truoc + may in tai PDF + xem lich su</span>
  peakFactor: Number(process.env.PEAK_FACTOR ?? 8),
  avgServiceSec: 0.4,
  sloPercent: 99.99,
  rpoMinutes: 0,
  rtoMinutes: 5,
  aiSyncP99Ms: 500,
  aiDailyCapUsd: 3,          <span class="tok-comment">// Tran AI $3/ngay (toi da $90/thang neu chay kich tran moi ngay)</span>
  budgetMonthlyUsd: 30,
  teamSize: 2,
  timelineWeeks: 8,
  hasNonGoals: false,
};

const negotiatedSpec = {
  ...poDraft,
  projectName: 'UniPrint Ban chot Giai doan 1 (da thuong luong)',
  sloPercent: 99.5,          <span class="tok-comment">// 216 phut/thang — phu hop 1 VPS + doi 2 nguoi</span>
  rpoMinutes: 60,            <span class="tok-comment">// Sao luu tu dong moi gio len R2</span>
  rtoMinutes: 45,            <span class="tok-comment">// Khoi phuc tu backup trong &lt;= 45 phut</span>
  aiSyncP99Ms: null,         <span class="tok-comment">// Chuyen sang 202 Accepted + hang doi nen</span>
  aiDailyCapUsd: 3,          <span class="tok-comment">// Tran $3/ngay (toi da $90/thang neu kich tran -&gt; siet o Thu thach 1)</span>
  hasNonGoals: true,
};

const unsafeDevConfig = {
  nodeEnv: 'development',
  storageBucket: 'uniprint-prod-files',
  emailSink: 'smtp-live-sendgrid',
  aiBackgroundJobEnabled: true,
};

const safeDevConfig = {
  nodeEnv: 'development',
  storageBucket: 'uniprint-local-minio',
  emailSink: 'console',
  aiBackgroundJobEnabled: false,
};

<span class="tok-comment">// PHAN 1: UOC LUONG TAI, DUNG LUONG 5 NAM &amp; CHI PHI EGRESS (R2 vs S3)</span>
function estimateSystem(spec) {
  const totalJobsDay = spec.dau * spec.jobsPerUserDay;
  const avgWriteQps = totalJobsDay / 86400;
  const peakWriteQps = avgWriteQps * spec.peakFactor;
  const peakReadQps = peakWriteQps * spec.readsPerJob;
  const peakTotalQps = peakWriteQps + peakReadQps;

  <span class="tok-comment">// Dinh luat Little cho so request dang duoc xu ly dong thoi o tai dinh: L = lambda * W</span>
  const littleConcurrency = peakTotalQps * spec.avgServiceSec;

  <span class="tok-comment">// Dung luong PDF tho (giu 30 ngay theo vong doi xoa rac) vs luu tru lich su 5 nam (metadata + ban ghi)</span>
  const rawPdfGbPerDay = (totalJobsDay * spec.avgPdfMb) / 1024;
  const retainedPdfGb30d = rawPdfGbPerDay * 30;
  const rawPdfGb5YearsNoLifecycle = rawPdfGbPerDay * 365 * 5;
  const metadataBytesPerJob = 1024; <span class="tok-comment">// 1 KB/ban ghi metadata (gia dinh)</span>
  const dbMetadata5YearsGb = (totalJobsDay * 365 * 5 * metadataBytesPerJob * 2) / (1024 ** 3); <span class="tok-comment">// x2 index &amp; WAL</span>

  <span class="tok-comment">// Bang thong ra moi thang (may in tai PDF + sinh vien xem truoc = 2 luot doc/file)</span>
  const monthlyEgressGb = rawPdfGbPerDay * 2 * 30;
  const s3EgressUsdMonth = monthlyEgressGb * ASSUMED_S3_EGRESS_USD_PER_GB;
  const r2EgressUsdMonth = 0; <span class="tok-comment">// Cloudflare R2 khong tinh phi egress</span>
  const storage30dUsdMonth = retainedPdfGb30d * ASSUMED_STORAGE_USD_PER_GB_MONTH;

  return {
    totalJobsDay,
    avgWriteQps,
    peakWriteQps,
    peakReadQps,
    peakTotalQps,
    littleConcurrency,
    rawPdfGbPerDay,
    retainedPdfGb30d,
    rawPdfGb5YearsNoLifecycle,
    dbMetadata5YearsGb,
    monthlyEgressGb,
    s3EgressUsdMonth,
    r2EgressUsdMonth,
    storage30dUsdMonth,
  };
}

<span class="tok-comment">// PHAN 2: KIEM TRA XUNG DOT YEU CAU (SLO, RPO/RTO, AI SYNC, NON-GOALS)</span>
function auditRequirements(spec) {
  const downtime30dMin = MINUTES_PER_30_DAYS * (1 - spec.sloPercent / 100);
  const conflicts = [];
  const warnings = [];

  if (spec.sloPercent &gt;= 99.99 &amp;&amp; (spec.budgetMonthlyUsd &lt; 200 || spec.teamSize &lt; 4)) {
    conflicts.push(
      &#96;SLO &#36;{spec.sloPercent}% chi con &#36;{downtime30dMin.toFixed(2)} phut chet/thang, bat kha thi voi &#36;&#36;{spec.budgetMonthlyUsd}/thang va doi &#36;{spec.teamSize} nguoi.&#96;
    );
  }
  if (spec.rpoMinutes === 0 &amp;&amp; spec.budgetMonthlyUsd &lt; 150) {
    conflicts.push(
      &#96;RPO=0 phut (khong mat du lieu) doi dong bo nhieu node/AZ, vuot xa ngan sach &#36;&#36;{spec.budgetMonthlyUsd}/thang.&#96;
    );
  }
  if (spec.aiSyncP99Ms !== null) {
    const latencyNote = spec.aiSyncP99Ms &lt; 2000
      ? &#96;rut chu PDF &#36;{spec.avgPdfMb}MB + suy luan LLM mat nhieu giay (khong the dat &#36;{spec.aiSyncP99Ms}ms)&#96;
      : &#96;rut chu PDF &#36;{spec.avgPdfMb}MB + suy luan LLM mat nhieu giay va bien dong lon&#96;;
    conflicts.push(
      &#96;AI tom tat PDF dong bo (p99 &lt;= &#36;{spec.aiSyncP99Ms}ms): &#36;{latencyNote}, dong thoi giu HTTP dong bo lam nghen worker va de dung timeout Cloudflare ~100-125s (loi 524) khi PDF dai hoac tai cao. Can doi sang 202 Accepted + worker nen.&#96;
    );
  }
  if (!spec.hasNonGoals) {
    conflicts.push('Thieu muc Non-Goals (Phi muc tieu): de phinh pham vi va tre han 8 tuan.');
  }
  if (spec.timelineWeeks &lt;= 8 &amp;&amp; spec.teamSize &lt;= 2) {
    warnings.push(
      &#96;Thoi han &#36;{spec.timelineWeeks} tuan voi &#36;{spec.teamSize} nguoi: giu kien truc 1 VPS + R2, chua tach microservices.&#96;
    );
  }
  const est = estimateSystem(spec);
  const aiMaxMonthlyUsd = (spec.aiDailyCapUsd ?? 0) * 30;
  if (est.storage30dUsdMonth + aiMaxMonthlyUsd &gt; spec.budgetMonthlyUsd) {
    warnings.push(
      &#96;Ngan sach &#36;&#36;{spec.budgetMonthlyUsd}/thang van bi vuot neu giu PDF 30 ngay (~&#36;&#36;{est.storage30dUsdMonth.toFixed(2)}) + tran AI &#36;&#36;{spec.aiDailyCapUsd}/ngay (toi da &#36;&#36;{aiMaxMonthlyUsd.toFixed(2)}/thang, chua tinh VPS 6 GB) -&gt; xem Thu thach 1 (rut con 7 ngay &amp; ha tran AI thang).&#96;
    );
  }

  const verdict = conflicts.length &gt; 0
    ? 'XUNG DOT (CAN THUONG LUONG)'
    : warnings.length &gt; 0
      ? 'KHA THI (CAN LUU Y CANH BAO)'
      : 'KHA THI (SAN SANG THUC HIEN)';
  return { downtime30dMin, conflicts, warnings, verdict };
}

<span class="tok-comment">// PHAN 3: CHOT HOP CAT (SANDBOX GUARD) CHAN NHAM PRODUCTION</span>
function checkSandboxGuard(cfg) {
  const violations = [];
  if (cfg.nodeEnv !== 'production') {
    if (/prod/i.test(cfg.storageBucket)) {
      violations.push(&#96;Moi truong "&#36;{cfg.nodeEnv}" cam dung bucket chua tu "prod" (&#36;{cfg.storageBucket}).&#96;);
    }
    if (!['console', 'mailhog', 'file-sandbox'].includes(cfg.emailSink)) {
      violations.push(&#96;Moi truong "&#36;{cfg.nodeEnv}" cam gui email ra cong that (&#36;{cfg.emailSink}).&#96;);
    }
    if (cfg.aiBackgroundJobEnabled) {
      violations.push('Job AI chay nen phai mac dinh TAT de tranh dot tien ngoai kiem soat.');
    }
  }
  return {
    allowed: violations.length === 0,
    violations,
  };
}

<span class="tok-comment">// PHAN 4: DUNG THU SQLITE — RANG BUOC UNIQUE + IDEMPOTENCY + CHI MUC P99</span>
function runHardenedPrototype() {
  const db = new DatabaseSync(':memory:');
  db.exec(&#96;
    CREATE TABLE locker_holds (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      locker_code TEXT NOT NULL,
      student_id TEXT NOT NULL,
      idempotency_key TEXT NOT NULL,
      status TEXT NOT NULL CHECK (status IN ('HELD', 'RELEASED', 'EXPIRED'))
    );
    -- Chi 1 luot giu cho dang hoat dong (HELD) cho moi ngan tu
    CREATE UNIQUE INDEX uq_locker_active_hold
      ON locker_holds (locker_code)
      WHERE status = 'HELD';
    -- Khoi phuc an toan khi sinh vien bam lai / rot mang (gan theo student_id)
    CREATE UNIQUE INDEX uq_locker_student_idem
      ON locker_holds (student_id, idempotency_key);

    CREATE TABLE print_jobs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      student_code TEXT NOT NULL,
      file_name TEXT NOT NULL,
      pages INTEGER NOT NULL CHECK (pages &gt; 0 AND pages &lt;= 500)
    );
  &#96;);

  const findByIdem = db.prepare(
    'SELECT id, locker_code, status FROM locker_holds WHERE student_id = ? AND idempotency_key = ?'
  );
  const insertHold = db.prepare(
    "INSERT INTO locker_holds (locker_code, student_id, idempotency_key, status) VALUES (?, ?, ?, 'HELD')"
  );

  function reserveLocker({ lockerCode, studentId, idempotencyKey }) {
    db.exec('BEGIN IMMEDIATE');
    try {
      const existing = findByIdem.get(studentId, idempotencyKey);
      if (existing) {
        db.exec('COMMIT');
        if (existing.locker_code !== lockerCode) {
          return { http: 422, code: 'IDEMPOTENCY_KEY_REUSED_FOR_OTHER_LOCKER', holdId: existing.id };
        }
        return { http: 200, code: 'IDEMPOTENT_REPLAY', holdId: existing.id };
      }
      const res = insertHold.run(lockerCode, studentId, idempotencyKey);
      db.exec('COMMIT');
      return { http: 201, code: 'CREATED', holdId: Number(res.lastInsertRowid) };
    } catch (err) {
      db.exec('ROLLBACK');
      if (String(err.message).includes('UNIQUE')) {
        return { http: 409, code: 'LOCKER_ALREADY_HELD', holdId: null };
      }
      throw err;
    }
  }

  const r1 = reserveLocker({ lockerCode: 'LOCKER-A12', studentId: 'SE180101', idempotencyKey: 'idem-an-01' });
  const r2 = reserveLocker({ lockerCode: 'LOCKER-A12', studentId: 'SE180202', idempotencyKey: 'idem-binh-01' });
  const r3 = reserveLocker({ lockerCode: 'LOCKER-A12', studentId: 'SE180101', idempotencyKey: 'idem-an-01' });
  const r4 = reserveLocker({ lockerCode: 'LOCKER-B07', studentId: 'SE180101', idempotencyKey: 'idem-an-01' });
  const activeCount = db
    .prepare("SELECT COUNT(*) AS n FROM locker_holds WHERE locker_code = 'LOCKER-A12' AND status = 'HELD'")
    .get().n;

  <span class="tok-comment">// Nap 15.000 ban ghi va do p99 TRUOC vs SAU khi tao chi muc</span>
  db.exec('BEGIN');
  const seedJob = db.prepare('INSERT INTO print_jobs (student_code, file_name, pages) VALUES (?, ?, ?)');
  for (let i = 1; i &lt;= 15000; i++) {
    const code = 'SE' + String(180000 + (i % 3000));
    seedJob.run(code, &#96;report-&#36;{i}.pdf&#96;, (i % 40) + 1);
  }
  db.exec('COMMIT');

  function measureLookupP99(sloThresholdMs) {
    const stmt = db.prepare('SELECT id, file_name, pages FROM print_jobs WHERE student_code = ?');
    const times = [];
    let withinSlo = 0;
    for (let i = 0; i &lt; 200; i++) {
      const code = 'SE' + String(180000 + ((i * 37) % 3000));
      const t0 = performance.now();
      stmt.all(code);
      const dt = performance.now() - t0;
      times.push(dt);
      if (dt &lt;= sloThresholdMs) withinSlo++;
    }
    times.sort((a, b) =&gt; a - b);
    const p50 = times[Math.floor(0.5 * times.length)];
    const p99 = times[Math.min(times.length - 1, Math.ceil(0.99 * times.length) - 1)];
    return {
      p50Ms: Number(p50.toFixed(3)),
      p99Ms: Number(p99.toFixed(3)),
      sliPercent: Number(((withinSlo / times.length) * 100).toFixed(1)),
    };
  }

  const SLO_MS = 0.2; <span class="tok-comment">// Nguong noi bo SQLite (doc chi muc phai nhanh hon 0.2ms)</span>
  const beforeIdx = measureLookupP99(SLO_MS);
  db.exec('CREATE INDEX idx_print_jobs_student ON print_jobs (student_code);');
  const afterIdx = measureLookupP99(SLO_MS);

  db.close();
  return { r1, r2, r3, r4, activeCount, sloMs: SLO_MS, beforeIdx, afterIdx };
}

console.log('=== LOI GIAI LAB CHUONG 0 — UNIPRINT CAMPUS KIOSK ===');

const est = estimateSystem(negotiatedSpec);
console.log('&#92;n[1] UOC LUONG TAI, DUNG LUONG &amp; CHI PHI (GIA DINH MINH HOA)');
console.log(&#96;  DAU=&#36;{negotiatedSpec.dau.toLocaleString('en-US')} | lenh in/ngay=&#36;{est.totalJobsDay.toLocaleString('en-US')} | he so dinh=x&#36;{negotiatedSpec.peakFactor}&#96;);
console.log(&#96;  QPS ghi TB=&#36;{est.avgWriteQps.toFixed(3)} | QPS ghi dinh=&#36;{est.peakWriteQps.toFixed(2)} | QPS tong dinh=&#36;{est.peakTotalQps.toFixed(2)}&#96;);
console.log(&#96;  Dinh luat Little (W=&#36;{negotiatedSpec.avgServiceSec}s): L = &#36;{est.littleConcurrency.toFixed(2)} request dang xu ly dong thoi&#96;);
console.log(&#96;  PDF tho/ngay=&#36;{est.rawPdfGbPerDay.toFixed(1)} GB | Giu 30 ngay=&#36;{est.retainedPdfGb30d.toFixed(0)} GB | Khong xoa 5 nam=&#36;{est.rawPdfGb5YearsNoLifecycle.toFixed(0)} GB&#96;);
console.log(&#96;  Metadata DB 5 nam (x2 index/WAL)=&#36;{est.dbMetadata5YearsGb.toFixed(2)} GB&#96;);
console.log(&#96;  Bang thong ra/thang=&#36;{est.monthlyEgressGb.toFixed(0)} GB | Egress S3 (~&#36;0.09/GB)=&#36;&#36;{est.s3EgressUsdMonth.toFixed(2)}/thang | Egress R2=&#36;&#36;{est.r2EgressUsdMonth.toFixed(2)}/thang | Luu tru 30d=~&#36;&#36;{est.storage30dUsdMonth.toFixed(2)}/thang&#96;);

console.log('&#92;n[2] KIEM TRA XUNG DOT YEU CAU &amp; SLO');
for (const sp of [poDraft, negotiatedSpec]) {
  const res = auditRequirements(sp);
  console.log(&#96;  - &#36;{sp.projectName}: SLO=&#36;{sp.sloPercent}% (ngan sach chet=&#36;{res.downtime30dMin.toFixed(2)} phut/30d) =&gt; &#36;{res.verdict}&#96;);
  for (const c of res.conflicts) console.log(&#96;      [XUNG DOT] &#36;{c}&#96;);
  for (const w of res.warnings) console.log(&#96;      [CANH BAO] &#36;{w}&#96;);
}

console.log('&#92;n[3] CHOT HOP CAT (SANDBOX GUARD)');
const gUnsafe = checkSandboxGuard(unsafeDevConfig);
console.log(&#96;  - Cau hinh dev nguy hiem: allowed=&#36;{gUnsafe.allowed}&#96;);
for (const v of gUnsafe.violations) console.log(&#96;      [CHAN] &#36;{v}&#96;);
const gSafe = checkSandboxGuard(safeDevConfig);
console.log(&#96;  - Cau hinh dev hop cat  : allowed=&#36;{gSafe.allowed} (0 vi pham)&#96;);

console.log('&#92;n[4] DUNG THU SQLITE — CHONG DAT TRUNG + IDEMPOTENCY + CHI MUC P99');
const proto = runHardenedPrototype();
console.log(&#96;  - sv_an dat LOCKER-A12         : HTTP &#36;{proto.r1.http} &#36;{proto.r1.code} (holdId=&#36;{proto.r1.holdId})&#96;);
console.log(&#96;  - sv_binh tranh LOCKER-A12     : HTTP &#36;{proto.r2.http} &#36;{proto.r2.code}&#96;);
console.log(&#96;  - sv_an retry mang (cung khoa) : HTTP &#36;{proto.r3.http} &#36;{proto.r3.code} (holdId=&#36;{proto.r3.holdId})&#96;);
console.log(&#96;  - sv_an dung nham khoa cho B07 : HTTP &#36;{proto.r4.http} &#36;{proto.r4.code}&#96;);
console.log(&#96;  - So ban ghi HELD o LOCKER-A12 : &#36;{proto.activeCount} (khong dat trung)&#96;);
console.log(&#96;  - Tra cuu 15.000 dong KHONG index (nguong &lt;=&#36;{proto.sloMs}ms): p50=&#36;{proto.beforeIdx.p50Ms}ms | p99=&#36;{proto.beforeIdx.p99Ms}ms | SLI=&#36;{proto.beforeIdx.sliPercent}%&#96;);
console.log(&#96;  - Tra cuu 15.000 dong CO index    (nguong &lt;=&#36;{proto.sloMs}ms): p50=&#36;{proto.afterIdx.p50Ms}ms | p99=&#36;{proto.afterIdx.p99Ms}ms | SLI=&#36;{proto.afterIdx.sliPercent}%&#96;);</code></pre>

<p>Output chạy thật của lời giải tham khảo đo trên máy soạn (macOS arm64, Node v26.8.1 — một lần chạy; máy bạn sẽ chênh nhẹ ở chỉ số p50/p99 theo CPU):</p>
<div class="out">=== LOI GIAI LAB CHUONG 0 — UNIPRINT CAMPUS KIOSK ===

[1] UOC LUONG TAI, DUNG LUONG &amp; CHI PHI (GIA DINH MINH HOA)
  DAU=4,000 | lenh in/ngay=8,000 | he so dinh=x8
  QPS ghi TB=0.093 | QPS ghi dinh=0.74 | QPS tong dinh=2.96
  Dinh luat Little (W=0.4s): L = 1.19 request dang xu ly dong thoi
  PDF tho/ngay=39.1 GB | Giu 30 ngay=1172 GB | Khong xoa 5 nam=71289 GB
  Metadata DB 5 nam (x2 index/WAL)=27.85 GB
  Bang thong ra/thang=2344 GB | Egress S3 (~$0.09/GB)=$210.94/thang | Egress R2=$0.00/thang | Luu tru 30d=~$17.58/thang

[2] KIEM TRA XUNG DOT YEU CAU &amp; SLO
  - UniPrint Ban nhap PO (chua thuong luong): SLO=99.99% (ngan sach chet=4.32 phut/30d) =&gt; XUNG DOT (CAN THUONG LUONG)
      [XUNG DOT] SLO 99.99% chi con 4.32 phut chet/thang, bat kha thi voi $30/thang va doi 2 nguoi.
      [XUNG DOT] RPO=0 phut (khong mat du lieu) doi dong bo nhieu node/AZ, vuot xa ngan sach $30/thang.
      [XUNG DOT] AI tom tat PDF dong bo (p99 &lt;= 500ms): rut chu PDF 5MB + suy luan LLM mat nhieu giay (khong the dat 500ms), dong thoi giu HTTP dong bo lam nghen worker va de dung timeout Cloudflare ~100-125s (loi 524) khi PDF dai hoac tai cao. Can doi sang 202 Accepted + worker nen.
      [XUNG DOT] Thieu muc Non-Goals (Phi muc tieu): de phinh pham vi va tre han 8 tuan.
      [CANH BAO] Thoi han 8 tuan voi 2 nguoi: giu kien truc 1 VPS + R2, chua tach microservices.
      [CANH BAO] Ngan sach $30/thang van bi vuot neu giu PDF 30 ngay (~$17.58) + tran AI $3/ngay (toi da $90.00/thang, chua tinh VPS 6 GB) -&gt; xem Thu thach 1 (rut con 7 ngay &amp; ha tran AI thang).
  - UniPrint Ban chot Giai doan 1 (da thuong luong): SLO=99.5% (ngan sach chet=216.00 phut/30d) =&gt; KHA THI (CAN LUU Y CANH BAO)
      [CANH BAO] Thoi han 8 tuan voi 2 nguoi: giu kien truc 1 VPS + R2, chua tach microservices.
      [CANH BAO] Ngan sach $30/thang van bi vuot neu giu PDF 30 ngay (~$17.58) + tran AI $3/ngay (toi da $90.00/thang, chua tinh VPS 6 GB) -&gt; xem Thu thach 1 (rut con 7 ngay &amp; ha tran AI thang).

[3] CHOT HOP CAT (SANDBOX GUARD)
  - Cau hinh dev nguy hiem: allowed=false
      [CHAN] Moi truong "development" cam dung bucket chua tu "prod" (uniprint-prod-files).
      [CHAN] Moi truong "development" cam gui email ra cong that (smtp-live-sendgrid).
      [CHAN] Job AI chay nen phai mac dinh TAT de tranh dot tien ngoai kiem soat.
  - Cau hinh dev hop cat  : allowed=true (0 vi pham)

[4] DUNG THU SQLITE — CHONG DAT TRUNG + IDEMPOTENCY + CHI MUC P99
  - sv_an dat LOCKER-A12         : HTTP 201 CREATED (holdId=1)
  - sv_binh tranh LOCKER-A12     : HTTP 409 LOCKER_ALREADY_HELD
  - sv_an retry mang (cung khoa) : HTTP 200 IDEMPOTENT_REPLAY (holdId=1)
  - sv_an dung nham khoa cho B07 : HTTP 422 IDEMPOTENCY_KEY_REUSED_FOR_OTHER_LOCKER
  - So ban ghi HELD o LOCKER-A12 : 1 (khong dat trung)
  - Tra cuu 15.000 dong KHONG index (nguong &lt;=0.2ms): p50=0.446ms | p99=0.503ms | SLI=0%
  - Tra cuu 15.000 dong CO index    (nguong &lt;=0.2ms): p50=0.003ms | p99=0.008ms | SLI=100%</div>

<p>Giờ thử xem điều gì xảy ra nếu UniPrint mở rộng ra 3 cơ sở (<code>DAU=12000 PEAK_FACTOR=10 AVG_PDF_MB=8</code>) — chỉ đổi biến môi trường, không phải viết lại một dòng công thức nào:</p>
<div class="out">[1] UOC LUONG TAI, DUNG LUONG &amp; CHI PHI (GIA DINH MINH HOA)
  DAU=12,000 | lenh in/ngay=24,000 | he so dinh=x10
  QPS ghi TB=0.278 | QPS ghi dinh=2.78 | QPS tong dinh=11.11
  Dinh luat Little (W=0.4s): L = 4.44 request dang xu ly dong thoi
  PDF tho/ngay=187.5 GB | Giu 30 ngay=5625 GB | Khong xoa 5 nam=342188 GB
  Metadata DB 5 nam (x2 index/WAL)=83.54 GB
  Bang thong ra/thang=11250 GB | Egress S3 (~$0.09/GB)=$1012.50/thang | Egress R2=$0.00/thang | Luu tru 30d=~$84.38/thang</div>

<p>Thấy con số dẫn dắt kiến trúc rõ đến mức nào không: ngay cả khi lên tới <code>12.000 DAU</code>, số việc đồng thời giờ đỉnh mới là <code>L = 4,44</code> request (1 VPS vẫn xử lý API dư sức), nhưng tiền egress trên S3 đã vọt vượt <strong><code>$1.012/tháng</code></strong> trong khi R2 giữ nguyên <strong><code>$0,00</code></strong> (<a href="/courses/object-storage/learn?lessonSlug=os-2-1-egress">kinh tế zero-egress của R2</a>). Ở PostgreSQL production, chính câu lệnh <code>CREATE UNIQUE INDEX ... WHERE status = 'HELD'</code> cũng hoạt động nguyên bản (còn khi đặt theo khung giờ chồng lấn thì bạn nâng lên exclusion constraint GiST — sẽ học sâu ở <a href="/courses/system-design/learn?lessonSlug=sysd-9-2-chong-trung">Bài 9.2</a> và đã có nền ở <a href="/courses/postgresql/learn?lessonSlug=postgresql-11-4-khoa-deadlock">PostgreSQL 11.4</a>; về hợp đồng retry xem thêm <a href="/courses/api-design/learn?lessonSlug=api-5-1-idempotency">API Design 5.1</a>). Lưu ý một khác biệt cú pháp quan trọng trước khi chép <code>reserveLocker</code> sang PostgreSQL (như ở sơ đồ C4 Giai đoạn 1): <code>BEGIN IMMEDIATE</code> là cú pháp <strong>riêng của SQLite</strong> và sẽ văng lỗi cú pháp trên PostgreSQL — thay vào đó hãy dùng <code>BEGIN</code> chuẩn kết hợp ràng buộc <code>UNIQUE</code> / <code>INSERT ... ON CONFLICT</code> (hoặc khoá dòng như <code>SELECT ... FOR UPDATE</code> khi khoá trên bản ghi tủ có sẵn).</p>

<h3>🚀 Thử thách thêm (cho người muốn đi xa hơn)</h3>
<ul>
  <li><strong>Thử thách 1 — Khoá chặt bài toán ngân sách $30/tháng:</strong> Nhìn kỹ output trên: lưu trữ PDF 30 ngày đã tốn ~<code>$17,58/tháng</code>, còn trần AI <code>$3/ngày</code> không kèm trần tháng thấp hơn (lên tới <code>$90/tháng</code> nếu chạy kịch trần mỗi ngày) vẫn làm vượt trần <code>$30/tháng</code> ngay cả khi chưa tính VPS 6 GB! Hãy sửa <code>02-loi-giai-tham-khao.mjs</code> thêm biến <code>retentionDays</code> (thử <code>7 ngày</code> → lưu trữ tụt còn ~<code>$4,10/tháng</code>) và thêm phép cộng tổng chi phí tháng kịch trần (VPS + lưu trữ R2 + trần AI tháng) để tự động báo xung đột hễ vượt <code>budgetMonthlyUsd</code>.</li>
  <li><strong>Thử thách 2 — Lease 60 giây &amp; bộ quét máy in kẹt giấy:</strong> Mượn bài học CT Work từ <a href="/courses/system-design/learn?lessonSlug=sysd-0-2-yeu-cau">Bài 0.2</a>: mỗi máy in nhận lệnh bằng một <em>lease</em> (thuê việc có hạn) 60 giây kèm <em>heartbeat</em> (nhịp tim báo sống). Nếu máy in bị kẹt giấy hoặc rớt mạng quá 60 giây, bộ quét chuyển lệnh sang <code>REASSIGNED</code> cho máy in bên cạnh nhận, đồng thời chặn mọi lệnh ghi muộn từ máy in cũ bằng <code>UPDATE ... WHERE lease_owner = ?</code>.</li>
  <li><strong>Thử thách 3 — Viết bản ADR-001 (1 trang):</strong> Soạn tệp <code>docs/12-adrs/001-stage1-single-vps-r2.md</code> giải thích vì sao UniPrint Giai đoạn 1 chọn 1 VPS + R2 + giữ file 7 ngày thay vì tách microservices + S3, kèm đúng 3 <em>ngưỡng xem lại quyết định (Revisit triggers)</em> có con số.</li>
</ul>

<h3>🛠 Mốc dự án 0: Khởi tạo hồ sơ thiết kế cho đề tài xuyên khoá của bạn</h3>
<p>Bây giờ hãy áp trọn quy trình 4 cửa bạn vừa làm với UniPrint vào <strong>đúng đề tài dự án xuyên khoá bạn đã chọn ở <a href="/courses/system-design/learn?lessonSlug=sysd-0-8-bat-dau-tai-day">Bài 0.8</a></strong>, đặt trong kho Git <code>my-system-design-portfolio/</code> đã dựng khung ở <a href="/courses/system-design/learn?lessonSlug=sysd-0-9-bat-dau-hoc-xong">Bài 0.9</a>. Mọi mốc dự án từ Chương 1 tới Chương 13 sẽ nối tiếp trực tiếp trên đúng bộ tệp này.</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Tầng 1 · README.md</span><span class="lz-v">Tên đề tài đã đăng ký, chân dung người dùng, 3 luồng nghiệp vụ cốt lõi và 1 sự cố tối kỵ không bao giờ được phép xảy ra.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 2 · docs/00-overview.md</span><span class="lz-v">Đúng khung Design Doc 7 mục đã chốt ở Bài 0.9 (Bối cảnh &amp; Non-goals, Yêu cầu &amp; Con số kèm p99/SLO/RPO/RTO, API &amp; Schema, Luồng Đọc/Ghi, Điểm hỏng &amp; Bề mặt tấn công, Mô hình Chi phí &amp; Chốt bảo vệ, Đánh đổi/Triển khai/Quay lui kèm Revisit triggers), lồng trọn 6 nhóm yêu cầu ngầm của Bài 0.2.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 3 · docs/diagrams/c4-container.mmd</span><span class="lz-v">Sơ đồ C4 Tầng 2 viết bằng Mermaid lưu trong Git, chỉ rõ các khối Giai đoạn 1, đường dữ liệu media và ranh giới bất đồng bộ.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 4 · prototypes/00-chapter0-audit.mjs</span><span class="lz-v">Script Node + SQLite chạy thật chứng minh bảng ước lượng/chi phí, bắt xung đột yêu cầu, chốt hộp cát và 1 bất biến dữ liệu/chỉ mục p99 (kèm tệp <code>.txt</code> output thật).</span></div>
</div>

<p><strong>Mốc dự án 0 nghĩa là gì với từng đề tài bạn đã đăng ký:</strong></p>
<table>
  <thead>
    <tr><th>Đề tài đã chọn (từ Bài 0.8)</th><th>Luồng ghi cạnh tranh cần chứng minh trên SQLite</th><th>Chi phí biến đổi cần tính sớm</th><th>Phi mục tiêu (Non-Goal) bắt buộc ở Giai đoạn 1</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>1. LabFlow AI quy mô lớn (Mặc định)</strong></td><td>Chặn đặt trùng cùng phòng lab &amp; khung giờ (<code>UNIQUE</code> + <code>Idempotency-Key</code>)</td><td>Tăng trưởng dòng cảm biến IoT + egress video bài lab (R2 vs S3) + trần tiền trợ lý AI</td><td>Chưa chạy active-active nhiều vùng địa lý trước khi đạt 50 trường</td></tr>
    <tr><td><strong>2. Nền tảng học trực tuyến &amp; cộng đồng sinh viên</strong></td><td>Chặn ghi danh trùng / trừ ví điểm hai lần khi bấm đúp hoặc retry</td><td>Egress video khoá học HLS (R2 vs S3) + trần tiền AI tóm tắt bài</td><td>Chưa tự dựng cụm transcode GPU riêng ở Giai đoạn 1</td></tr>
    <tr><td><strong>3. Đặt vé sự kiện &amp; lịch khám chống đặt trùng</strong></td><td>Chặn hai người mua cùng một ghế hoặc hai bệnh nhân cùng khung giờ khám</td><td>Hàng chờ cú sốc mở bán + chi phí gửi SMS/email xác nhận</td><td>Chưa làm cơ chế giá vé động đa tiền tệ ở Giai đoạn 1</td></tr>
    <tr><td><strong>4. Ứng dụng giao đồ ăn &amp; đặt bàn giờ cao điểm</strong></td><td>Chặn bán âm suất ăn cuối cùng hoặc đặt trùng cùng một bàn</td><td>Phí gọi API bản đồ/định vị + thông báo đẩy giờ trưa–tối</td><td>Chưa làm thuật toán ML tối ưu tuyến ghép đơn ở Giai đoạn 1</td></tr>
    <tr><td><strong>5. Rút gọn link &amp; chia sẻ tệp đa người dùng</strong></td><td>Chặn trùng mã ngắn tuỳ chỉnh khi nhiều người tạo đồng thời</td><td>Egress tệp lan truyền (R2 vs S3) + dọn tệp mồ côi sau 7–30 ngày</td><td>Chưa cấu hình định tuyến DNS theo từng quốc gia ở Giai đoạn 1</td></tr>
    <tr><td><strong>6. Ô tự chọn của bạn (vd: đồ án SWP391)</strong></td><td>Chọn đúng 1 luồng ghi cạnh tranh rủi ro nhất của đề tài và khoá ở SQLite</td><td>Chỉ ra khoản chi phí tăng tuyến tính theo người dùng (media, AI, SMS)</td><td>Ghi rõ tối thiểu 3 tính năng đẩy sang Giai đoạn 2+</td></tr>
  </tbody>
</table>

<p>Dùng đúng cấu trúc thư mục và giữ nguyên <strong>bộ 7 tiêu đề mục Design Doc đã chốt ở Bài 0.9</strong> cho tệp <code>docs/00-overview.md</code> — lồng trọn mục tiêu p99/SLO/RPO/RTO, 6 nhóm yêu cầu ngầm và các ngưỡng xem lại quyết định (Revisit triggers) của Bài 0.2 vào bên trong 7 mục tương ứng để bạn phát triển liền mạch một bộ hồ sơ duy nhất xuyên Chương 1–13 <em>(mẫu tài liệu — hãy điền số liệu thật của đề tài bạn, đừng chép nguyên UniPrint)</em>:</p>

<pre><code class="language-text">my-system-design-portfolio/
  README.md                         # Dang ky de tai + muc luc cac moc du an
  docs/
    00-overview.md                  # 1. Boi canh, Muc tieu &amp; Phi muc tieu (Nguoi dung, rang buoc, &gt;=3 Non-goals)
                                    # 2. Yeu cau &amp; Con so uoc luong (3-5 luong, p99, SLO %, RPO/RTO, QPS dinh, 5 nam)
                                    # 3. API &amp; Schema CSDL (Endpoint + SQL DDL: UNIQUE, CHECK, Idempotency-Key, chi muc)
                                    # 4. Luong Doc / Ghi du lieu (Doc nong, ghi tranh chap, media &amp; worker nen)
                                    # 5. Diem hong &amp; Be mat tan cong (Quyen/Tenant, Idempotency, Lease/Hong cuc bo, Observability)
                                    # 6. Mo hinh Chi phi &amp; Chot bao ve (VPS, luu tru/egress R2 vs S3, tran AI/don rac, Sandbox guard)
                                    # 7. Danh doi, Trien khai &amp; Quay lui (Danh doi Giai doan 1, Revisit triggers, deploy &amp; rollback)
    diagrams/
      c4-container.mmd              # So do C4 Tang 2 bang Mermaid cho Giai doan 1
    12-adrs/                        # Cac ban ghi quyet dinh kien truc ADR (vd: 001-stage1-single-vps-r2.md)
  prototypes/
    00-chapter0-audit.mjs           # Script uoc luong + bat xung dot + hop cat + SQLite cua ban
    00-chapter0-audit.txt           # Output chay that luu tu lan chay script</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — cố vẽ kiến trúc 1 triệu người dùng với microservices ngay trong Mốc 0.</strong> Nhiều bạn thấy hơi "ngại" khi Mốc 0 chỉ có 1 VPS + PostgreSQL + Redis + R2, nên cố nhồi thêm Kubernetes, Kafka và chạy đa châu lục cho đồ án sinh viên 2 người với ngân sách <code>$25/tháng</code>. Hội đồng và kỹ sư senior luôn trừ điểm nặng kiểu thiết kế thừa (<em>over-engineering</em>). Mốc 0 đạt điểm cao khi kiến trúc Giai đoạn 1 <em>khớp chặt ràng buộc hôm nay</em> và chỉ rõ các <em>Revisit triggers</em> có con số để mở rộng dần ở Chương 2–13.</p></div>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Chạy sạch script kiểm toán của riêng bạn</div><div class="lz-nsub">Chạy <code>node prototypes/00-chapter0-audit.mjs &gt; prototypes/00-chapter0-audit.txt</code> và kiểm chứng không có lỗi văng, 0 đặt trùng và độ trễ p99 giảm rõ sau khi đánh chỉ mục.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Đối chiếu giả định và chi phí</div><div class="lz-nsub">Đảm bảo mọi con số QPS, dung lượng, egress và AI trong <code>docs/00-overview.md</code> khớp tuyệt đối với output script và nằm gọn trong ngân sách tháng bạn đặt ra.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Soát Non-Goals và 6 nhóm yêu cầu ngầm</div><div class="lz-nsub">Kiểm tra đã có tối thiểu 3 Phi mục tiêu, chốt hộp cát fail-closed và quy định kiểm thử khôi phục sao lưu RPO/RTO (xem thêm <a href="/courses/deploy-vps/learn?lessonSlug=deploy-10-3-noi-doi">Deploy VPS 10.3</a>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Dựng hình và rà lại sơ đồ C4</div><div class="lz-nsub">Mở thử <code>docs/diagrams/c4-container.mmd</code> trên GitHub hoặc Mermaid Live để chắc rằng mỗi khối có trách nhiệm rõ và tệp media lớn không đi nghẽn qua API server.</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Commit và gắn nhãn <code>milestone-0</code></div><div class="lz-nsub">Chạy <code>git tag milestone-0</code> để toàn bộ lịch sử tiến hoá kiến trúc qua 13 chương hiện lên rõ ràng trong kho hồ sơ nghề nghiệp của bạn.</div></div></div>
</div>

<div class="callout ok"><p><strong>🎯 Đạt khi (Mốc dự án 0):</strong></p>
<ul>
  <li>Kho <code>my-system-design-portfolio/</code> của bạn có đủ <code>README.md</code>, <code>docs/00-overview.md</code> (trọn 7 mục), <code>docs/diagrams/c4-container.mmd</code>, và <code>prototypes/00-chapter0-audit.mjs</code> + <code>.txt</code>.</li>
  <li>Script kiểm toán của bạn bắt được tối thiểu 2 yêu cầu xung đột ở hồ sơ "bản nháp mơ hồ", cho qua hồ sơ Giai đoạn 1 đã thương lượng, chặn được cấu hình dev nguy hiểm, chống được 1 luồng ghi trùng trên SQLite và đo được p99 trước/sau khi đánh chỉ mục.</li>
  <li>Bạn đã commit sạch sẽ và gắn thẻ <code>milestone-0</code> (trên máy hoặc đẩy lên kho GitHub cá nhân của bạn).</li>
</ul></div>

<h3>Ở công ty làm thế nào</h3>
<p>Tại các đội backend chuyên nghiệp, bộ đầu ra bạn vừa hoàn thành ở Lab 0 và Mốc dự án 0 chính là gói <strong>Kick-off Spike &amp; 1-Pager Review</strong> (bản thiết kế một trang kèm dựng thử kiểm chứng đầu dự án). Trước khi chia việc cho cả sprint hai tuần, kỹ sư phụ trách dành nửa ngày tạo đúng ba thứ: bản yêu cầu kèm Non-Goals &amp; ràng buộc trên một trang, một script tính tải/chi phí đặt ngay cạnh tài liệu trong Git, và một đoạn prototype ngắn ~100 dòng kiểm chứng ràng buộc hoặc truy vấn rủi ro nhất. Bắt ra cú sốc egress <code>$210/tháng</code> hay SLO <code>99,99%</code> bất khả thi ngay trong buổi review 30 phút không tốn đồng nào; để tới sát ngày mở cổng mới phát hiện thì đội phải thức đêm chữa cháy hoặc đập đi viết lại. Tiếp theo, hãy chốt lại kiến thức Chương 0 qua <a href="/courses/system-design/learn?lessonSlug=sysd-0-4-quiz">Bài 0.4 — Kiểm tra Chương 0</a>, rồi bước sang Chương 1 (<a href="/courses/system-design/learn?lessonSlug=sysd-1-1-uoc-luong">Bài 1.1</a>) để đào sâu ước lượng và đo tải thật (bạn cũng có thể xem toàn cảnh trên <a href="/roadmap/system-design">Lộ trình System Design</a> hoặc <a href="/roadmap/backend">Lộ trình Backend</a>).</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
  <li>Chạy tệp mã khởi đầu bị lỗi bằng lệnh <code>node chay/sysd-0-3-lab/01-khung-bat-dau.mjs</code> và ghi lại cả 4 điểm mù trong output (<code>peakQps: null</code>, <code>conflicts: []</code>, <code>allowed: true</code> với bucket prod, và <code>lockerA12ActiveRows: 2</code>).</li>
  <li>Sao chép tệp đó sang một tệp mới và tự hoàn thiện 4 hàm <code>TODO</code> dựa trên Gợi ý 3 bậc trước khi mở đối chiếu với <code>chay/sysd-0-3-lab/02-loi-giai-tham-khao.mjs</code>.</li>
  <li>Chạy lời giải với kịch bản mở rộng 3 cơ sở: <code>DAU=12000 PEAK_FACTOR=10 AVG_PDF_MB=8 node chay/sysd-0-3-lab/02-loi-giai-tham-khao.mjs</code> và quan sát vì sao số việc đồng thời vẫn rất nhỏ (<code>L = 4,44</code>) trong khi egress S3 vọt quá <code>$1.000/tháng</code>.</li>
  <li>Chuyển thể script thành <code>my-system-design-portfolio/prototypes/00-chapter0-audit.mjs</code> cho đúng đề tài Mốc dự án 0 của bạn, lưu output thật vào <code>.txt</code>, rồi hoàn tất <code>docs/00-overview.md</code> và <code>docs/diagrams/c4-container.mmd</code>.</li>
</ol><p><strong>Đạt khi:</strong> <code>01-khung-bat-dau.mjs</code> tái hiện đủ 4 lỗi, script đã sửa (hoặc <code>02-loi-giai-tham-khao.mjs</code>) in ra <code>KHA THI</code> cho bản thương lượng, <code>allowed=false</code> cho cấu hình dev nguy hiểm, <code>activeCount=1</code> kèm bộ mã <code>201/409/200/422</code>, và <code>SLI=100%</code> sau khi thêm chỉ mục — đồng thời kho Mốc dự án 0 của bạn đã gắn tag <code>milestone-0</code>.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Back-of-the-envelope estimation (Ước lượng nhanh trên phong bì)</span><span class="v">Phép tính có giả định rõ ràng (QPS đỉnh, đồng thời, dung lượng 5 năm, egress) làm trước khi vẽ sơ đồ kiến trúc.</span></div>
  <div class="kv"><span class="k">Partial unique index (Chỉ mục duy nhất từng phần)</span><span class="v">Ràng buộc duy nhất trong CSDL có điều kiện lọc <code>WHERE</code> (ví dụ <code>WHERE status = 'HELD'</code>) giúp khoá tối đa một dòng đang hoạt động mà vẫn cho phép lưu lịch sử cũ.</span></div>
  <div class="kv"><span class="k">Idempotency key (Khoá chống lặp tác vụ)</span><span class="v">Mã định danh do client gửi kèm và gắn theo từng người dùng giúp lần gửi lại khi rớt mạng trả đúng kết quả ban đầu thay vì ghi đúp hay báo lỗi giả.</span></div>
  <div class="kv"><span class="k">Sandbox guard (Chốt hộp cát)</span><span class="v">Cơ chế kiểm tra fail-closed khi khởi động để chặn môi trường dev/test đụng nhầm bucket production, gửi email thật hoặc tự chạy job AI tốn tiền.</span></div>
  <div class="kv"><span class="k">Error budget (Ngân sách lỗi)</span><span class="v">Phần thời gian chết hoặc tỉ lệ lỗi được phép từ SLO (<code>100% - SLO</code>), ví dụ 216 phút/30 ngày ở mức 99,5% so với 4,32 phút ở mức 99,99%.</span></div>
  <div class="kv"><span class="k">Non-Goals (Phi mục tiêu)</span><span class="v">Danh sách rõ ràng những tính năng và mức quy mô cố ý chưa làm ở giai đoạn hiện tại để giữ đúng hạn và tránh phức tạp hoá quá sớm.</span></div>
  <div class="kv"><span class="k">Revisit trigger (Ngưỡng xem lại quyết định)</span><span class="v">Con số đo được (như độ trễ p95, tỉ lệ chiếm connection pool hay hoá đơn lưu trữ tháng) báo hiệu đúng thời điểm cần nâng cấp sang kiến trúc bậc tiếp theo.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Luôn ước lượng đủ <strong>cả bốn trục</strong> (QPS đỉnh, vòng đời lưu trữ, băng thông ra egress và chi phí biến đổi AI/API): một hệ có tải CPU cực nhẹ (<code>L = 1,19</code>) vẫn có thể vỡ ngân sách gấp 7 lần vì egress S3 hoặc quên xoá tệp nhị phân cũ.</li>
  <li>Quy đổi ngay các yêu cầu cảm tính (<code>99,99%</code>, <code>RPO = 0</code>, AI đồng bộ <code>500 ms</code>) ra ngân sách phút chết và chi phí/quân số để thương lượng được bản Giai đoạn 1 khả thi trước khi viết code.</li>
  <li>Đặt <strong>chốt hộp cát (sandbox guard)</strong> bằng mã để lỗi cấu hình của lập trình viên không bao giờ đụng tới bucket production, email người dùng thật hay job AI chạy nền không kiểm soát.</li>
  <li>Chứng minh bất biến cốt lõi bằng prototype chạy thật: <em>partial unique index</em> + <code>Idempotency-Key</code> gắn theo người dùng + <code>BEGIN IMMEDIATE</code> dập tắt đặt trùng, còn một chỉ mục đúng chỗ kéo tụt đuôi <code>p99</code> gấp nhiều chục lần.</li>
  <li>Mốc dự án 0 đặt nền móng cho toàn bộ hồ sơ <code>my-system-design-portfolio/</code> của bạn gồm Design Doc Giai đoạn 1, sơ đồ C4 Mermaid và script kiểm toán có output thật gắn tag <code>milestone-0</code>.</li>
  <li>Bước kế tiếp: kiểm tra lại phản xạ Chương 0 ở <a href="/courses/system-design/learn?lessonSlug=sysd-0-4-quiz">Bài 0.4 (Quiz)</a> rồi sang Chương 1 (<a href="/courses/system-design/learn?lessonSlug=sysd-1-1-uoc-luong">Bài 1.1</a>) để đào sâu đo tải và tìm nút thắt hệ thống.</li>
</ul>

<a class="link-card" href="https://c4model.com/" target="_blank" rel="noopener">
  <span class="lc-ico">📐</span>
  <span class="lc-body"><span class="lc-title">Mô hình C4 — Tài liệu chính thức của Simon Brown</span><span class="lc-sub">Chuẩn vẽ sơ đồ Context, Container, Component và Code dùng cho bài Lab UniPrint và Mốc dự án 0.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/table-of-contents/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Site Reliability Engineering — Sách Google SRE</span><span class="lc-sub">Tài liệu chính thức miễn phí giải thích SLI, SLO, ngân sách lỗi và cái giá vận hành của 4 số 9.</span></span>
</a>
<a class="link-card" href="https://developers.cloudflare.com/r2/" target="_blank" rel="noopener">
  <span class="lc-ico">☁️</span>
  <span class="lc-body"><span class="lc-title">Tài liệu Cloudflare R2</span><span class="lc-sub">Hướng dẫn lưu trữ đối tượng tương thích S3 không tính phí egress, presigned URL và quy tắc vòng đời xoá tệp.</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/" target="_blank" rel="noopener">
  <span class="lc-ico">🐘</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức PostgreSQL</span><span class="lc-sub">Tra cứu chỉ mục duy nhất từng phần (partial unique index), chỉ mục B-tree, khoá dòng và ràng buộc exclusion.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">🟢</span>
  <span class="lc-body"><span class="lc-title">Tài liệu API chính thức Node.js</span><span class="lc-sub">Tra cứu mô-đun tích hợp sẵn <code>node:sqlite</code> (<code>DatabaseSync</code>) và <code>node:perf_hooks</code> dùng cho prototype Chương 0.</span></span>
</a>
</div>
`,
    },
    {
      title: "0.4 — Chapter 0 quiz|||0.4 — Kiểm tra Chương 0",
      slug: "sysd-0-4-quiz",
      type: "QUIZ",
      isFreePreview: true,
      description: "Tám câu tình huống tổng hợp Chương 0: QPS đỉnh và Định luật Little, chống đặt trùng và chi phí biến đổi, sơ đồ C4 và bẫy thử tải k6, đuôi p99, SLO/RPO/RTO và kiểm toán thiết kế Lab 0.",
      content: `
<div class="ml-en">
<span class="eyebrow">Section 0 · Lesson 0.4 · Chapter 0 Quiz</span>
<h2>Check your Chapter 0 reflexes before moving to numbers and scaling</h2>
<p class="lead">Eight scenario-based questions covering every lesson in Section 0 — from peak QPS and Little's Law to database constraints, variable cloud costs, C4 diagrams, load-test traps, tail latency (p99), and SLO/RPO/RTO trade-offs. You have 12 minutes; answer from reasoning rather than memorizing definitions.</p>

<div class="callout ok"><p><strong>Target: at least 7/8.</strong> The questions follow the exact order of Section 0 (<a href="/courses/system-design/learn?lessonSlug=sysd-0-8-bat-dau-tai-day">Start here 1/2</a> → <a href="/courses/system-design/learn?lessonSlug=sysd-0-9-bat-dau-hoc-xong">Start here 2/2</a> → <a href="/courses/system-design/learn?lessonSlug=sysd-0-1-cai-dat">0.1 Toolbox</a> → <a href="/courses/system-design/learn?lessonSlug=sysd-0-2-yeu-cau">0.2 Requirements &amp; SLOs</a> → <a href="/courses/system-design/learn?lessonSlug=sysd-0-3-lab">0.3 Lab 0</a>). If you miss a question, read the explanation carefully — each one connects to a real production failure you will want to spot before writing code in <a href="/courses/system-design/learn?lessonSlug=sysd-1-1-uoc-luong">Chapter 1</a>.</p></div>

<h3>Self-check before you start</h3>
<ul>
  <li>I can explain why sizing by 24-hour average QPS fails during launch spikes, and how bounding a FIFO queue within the client timeout budget saves useful throughput.</li>
  <li>I can spot why an application-level <code>if (!existing)</code> check allows double-booking under concurrency, and fix it with database <code>UNIQUE</code> constraints, <code>Idempotency-Key</code>, and atomic transactions.</li>
  <li>I can separate fixed VPS costs from variable costs (media egress on S3 vs R2, AI agent tool-call loops, reasoning tokens) and place soft/hard spend guardrails.</li>
  <li>I can choose between Excalidraw, Mermaid, and draw.io, keep C4 Level 1–2 diagrams alive in Git, isolate a local Docker Compose + MinIO stack on <code>127.0.0.1</code> with a sandbox guard, and catch a "fake fast" HTTP 429 load-test result.</li>
  <li>I can turn a vague idea into functional requirements, Non-Goals, user profiles (total accounts vs DAU vs peak concurrency), per-flow latency targets (<code>p99</code>, TTFT, <code>202 Accepted</code>), availability SLOs, and durability / disaster-recovery targets (RPO for data loss, RTO for recovery time).</li>
  <li>I can audit an early design (like Lab 0's campus printing kiosk) to catch hidden storage/egress blowups, unspoken requirements (such as timed worker leases), and over-engineering before coding starts.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap — The three most commonly missed traps in Chapter 0.</strong> First, trusting <code>avg</code> or <code>p95</code> latency (or high QPS where 97% of responses are HTTP 429) without checking <code>p99</code> and HTTP status codes. Second, confusing <strong>Availability</strong> (monthly uptime minutes and RTO) with <strong>Durability</strong> (how much data you can lose, RPO) — promising 99.99% (4.32 minutes/month) and RPO = 0 on one $20 VPS is broken on day one. Third, seeing tiny peak QPS (like 3 req/s) and assuming the system is cheap while forgetting binary storage retention, S3 egress, or AI tool-loop token multipliers.</p></div>

<h3>Chapter 0 map at a glance</h3>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">0.8 · Mindset</span><span class="lz-t">Numbers before boxes</span><span class="lz-d">Scale like a kitchen (10 → 10,000 meals/day), learn from real launch collapses, and use peak QPS plus Little's Law (L = λ × W) to bound queues.</span></div>
  <div class="lz-step"><span class="lz-k">0.9 · Beyond 45 min</span><span class="lz-t">Four hidden layers</span><span class="lz-d">Go past whiteboard boxes into schema constraints (UNIQUE + Idempotency-Key), failure guards, variable cost caps, and runnable prototypes.</span></div>
  <div class="lz-step"><span class="lz-k">0.1 · Toolbox</span><span class="lz-t">Diagrams, stack &amp; k6</span><span class="lz-d">Keep C4 Level 1–2 in Git with Mermaid, run Docker Compose + MinIO behind a startup sandbox guard, and verify k6 thresholds and HTTP codes.</span></div>
  <div class="lz-step"><span class="lz-k">0.2 · Requirements</span><span class="lz-t">FR, NFR, SLO &amp; hidden needs</span><span class="lz-d">Lock Non-Goals, separate p99/TTFT/202 flows, convert SLOs to downtime minutes, split Availability (RTO) from Durability (RPO), and hunt 6 unspoken requirement groups.</span></div>
  <div class="lz-step"><span class="lz-k">0.3 · Lab 0 → 1.1</span><span class="lz-t">Audit &amp; Milestone 0</span><span class="lz-d">Combine every Chapter 0 check in one real audit (and your portfolio Milestone 0), then finish this quiz to enter Chapter 1 measurement and bottleneck hunting.</span></div>
</div>

<h3>Review references</h3>
<a class="link-card" href="https://sre.google/sre-book/table-of-contents/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Google Site Reliability Engineering (SRE) Book</span><span class="lc-sub">Official free reference on SLIs, SLOs, error budgets, and handling overload cleanly instead of collapsing.</span></span>
</a>
<a class="link-card" href="https://c4model.com/" target="_blank" rel="noopener">
  <span class="lc-ico">🗺️</span>
  <span class="lc-body"><span class="lc-title">The C4 Model for Visualising Software Architecture</span><span class="lc-sub">Official guide to Context, Container, Component, and Code diagrams so every team diagram stays readable and unambiguous.</span></span>
</a>
<a class="link-card" href="https://grafana.com/docs/k6/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">📈</span>
  <span class="lc-body"><span class="lc-title">Grafana k6 Documentation</span><span class="lc-sub">Official docs for stages, checks, and thresholds so your load tests catch 429/5xx failures instead of celebrating fake-fast latency.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Mục 0 · Bài 0.4 · Kiểm tra Chương 0</span>
<h2>Kiểm tra phản xạ Chương 0 trước khi bước vào ước lượng và mở rộng</h2>
<p class="lead">Tám câu hỏi tình huống thực tế phủ trọn toàn bộ Mục 0 — từ QPS đỉnh (số yêu cầu/giây lúc cao điểm) và Định luật Little, ràng buộc cơ sở dữ liệu, chi phí biến đổi trên cloud, sơ đồ C4, bẫy thử tải k6, độ trễ đuôi (tail latency — p99) tới đánh đổi SLO (mục tiêu mức dịch vụ) và RPO/RTO (giới hạn mất dữ liệu / thời gian khôi phục). Thời gian làm bài 12 phút; hãy suy luận từ bối cảnh thay vì nhớ định nghĩa thuộc lòng.</p>

<div class="callout ok"><p><strong>Mục tiêu: đạt ít nhất 7/8 câu.</strong> Tám câu đi đúng theo thứ tự các bài trong Mục 0 (<a href="/courses/system-design/learn?lessonSlug=sysd-0-8-bat-dau-tai-day">Bắt đầu 1/2</a> → <a href="/courses/system-design/learn?lessonSlug=sysd-0-9-bat-dau-hoc-xong">Bắt đầu 2/2</a> → <a href="/courses/system-design/learn?lessonSlug=sysd-0-1-cai-dat">0.1 Bộ đồ nghề</a> → <a href="/courses/system-design/learn?lessonSlug=sysd-0-2-yeu-cau">0.2 Yêu cầu &amp; SLO</a> → <a href="/courses/system-design/learn?lessonSlug=sysd-0-3-lab">0.3 Lab 0</a>). Nếu sai câu nào, hãy đọc kỹ giải thích — mỗi câu đều gắn với một lỗi production thật mà bạn cần nhận ra ngay trước khi sang <a href="/courses/system-design/learn?lessonSlug=sysd-1-1-uoc-luong">Chương 1</a>.</p></div>

<h3>Tự kiểm trước khi làm</h3>
<ul>
  <li>Tôi giải thích được vì sao thiết kế theo QPS trung bình 24 giờ sẽ sập khi mở cổng, và cách đặt trần hàng đợi FIFO trong ngân sách timeout (thời gian chờ tối đa) của client giúp cứu thông lượng hữu ích.</li>
  <li>Tôi nhận ra vì sao lệnh kiểm tra <code>if (!existing)</code> ở tầng ứng dụng vẫn để lọt đặt trùng (double-booking) khi nhiều người bấm cùng lúc, và biết sửa bằng ràng buộc <code>UNIQUE</code> ở CSDL, <code>Idempotency-Key</code> (khoá chống lặp) và giao dịch nguyên tử.</li>
  <li>Tôi phân biệt được tiền VPS cố định với chi phí biến đổi (phí băng thông ra egress trên S3 so với R2, vòng lặp gọi tool của AI agent, token suy luận) và biết đặt chốt trần chi phí hai mức mềm/cứng.</li>
  <li>Tôi chọn đúng lúc dùng Excalidraw, Mermaid hay draw.io, lưu sơ đồ C4 Tầng 1–2 trong Git, dựng stack Docker Compose + MinIO trên <code>127.0.0.1</code> kèm chốt hộp cát (sandbox guard), và bắt được bẫy thử tải "nhanh giả" do HTTP 429.</li>
  <li>Tôi chuyển được ý tưởng mơ hồ thành yêu cầu chức năng, Phi mục tiêu (Non-Goals), chân dung người dùng (tổng tài khoản vs DAU — người dùng hoạt động hằng ngày vs đỉnh đồng thời), mục tiêu độ trễ theo luồng (<code>p99</code>, TTFT — thời gian ra chữ đầu tiên, <code>202 Accepted</code>), SLO tính sẵn sàng cùng chỉ tiêu độ bền dữ liệu &amp; khôi phục thảm hoạ (RPO — giới hạn mất dữ liệu, RTO — thời gian khôi phục).</li>
  <li>Tôi kiểm toán được một bản thiết kế ban đầu (như hệ thống in ấn trong Lab 0) để phát hiện sớm nguy cơ vỡ ngân sách lưu trữ/egress, yêu cầu không nói ra (như cơ chế thuê việc có hạn lease cho worker) và lỗi vẽ quá tay (over-engineering) trước khi viết code.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Ba lỗi hay sai nhất khi làm bài kiểm tra Chương 0.</strong> Thứ nhất, nhìn <code>avg</code> (trung bình) hay <code>p95</code> đẹp (hoặc thấy QPS vọt cao khi 97% phản hồi là HTTP 429) mà quên soi đuôi <code>p99</code> và phân bố mã HTTP. Thứ hai, đánh đồng <strong>Availability</strong> (tính sẵn sàng — số phút sống trong tháng và RTO) với <strong>Durability</strong> (độ bền dữ liệu — chấp nhận mất bao nhiêu dữ liệu, RPO): hứa 99,99% (4,32 phút chết/tháng) kèm RPO = 0 trên một VPS $20 là tự đẩy mình vào thế vỡ cam kết ngay từ ngày đầu. Thứ ba, thấy QPS đỉnh bé tí (cỡ 3 req/s) liền tưởng hệ thống rẻ, mà quên tính vòng đời xoá tệp, phí egress S3 hay hệ số nhân token của vòng lặp AI agent.</p></div>

<h3>Ôn nhanh mạch Chương 0</h3>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">0.8 · Tư duy</span><span class="lz-t">Con số trước, sơ đồ sau</span><span class="lz-d">Mở rộng hệ thống như bếp ăn 10 → 10.000 suất/ngày, rút bài học từ các vụ ra mắt sập thật, dùng QPS đỉnh và Định luật Little (L = λ × W) để đặt trần hàng đợi.</span></div>
  <div class="lz-step"><span class="lz-k">0.9 · Vượt 45 phút</span><span class="lz-t">Bốn tầng chìm thực chiến</span><span class="lz-d">Đi xuống dưới bản vẽ hộp phỏng vấn: ràng buộc schema (UNIQUE + Idempotency-Key), chốt chặn sự cố, trần chi phí biến đổi và bản dựng thử chạy thật.</span></div>
  <div class="lz-step"><span class="lz-k">0.1 · Bộ đồ nghề</span><span class="lz-t">Sơ đồ, stack cục bộ &amp; k6</span><span class="lz-d">Giữ sơ đồ C4 Tầng 1–2 sống trong Git bằng Mermaid, chạy Docker Compose + MinIO có chốt hộp cát lúc khởi động, và kiểm ngưỡng + mã HTTP khi thử tải k6.</span></div>
  <div class="lz-step"><span class="lz-k">0.2 · Yêu cầu</span><span class="lz-t">FR, NFR, SLO &amp; yêu cầu ngầm</span><span class="lz-d">Chốt Phi mục tiêu, tách luồng p99/TTFT/202, đổi SLO ra phút chết thật, tách Availability (RTO) khỏi Durability (RPO) và săn đủ 6 nhóm yêu cầu không nói ra.</span></div>
  <div class="lz-step"><span class="lz-k">0.3 · Lab 0 → 1.1</span><span class="lz-t">Kiểm toán &amp; Mốc dự án 0</span><span class="lz-d">Gom toàn bộ phản xạ Chương 0 vào một bài kiểm toán thật (và Mốc dự án 0 trong portfolio), hoàn tất bài kiểm tra này rồi bước sang Chương 1 đo tải và tìm nút thắt.</span></div>
</div>

<h3>Tài liệu ôn nhanh</h3>
<a class="link-card" href="https://sre.google/sre-book/table-of-contents/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Sách Google Site Reliability Engineering (SRE)</span><span class="lc-sub">Tài liệu gốc miễn phí của Google về SLI, SLO, ngân sách lỗi (error budget) và cách xử lý quá tải có kiểm soát thay vì để hệ thống sập dây chuyền.</span></span>
</a>
<a class="link-card" href="https://c4model.com/" target="_blank" rel="noopener">
  <span class="lc-ico">🗺️</span>
  <span class="lc-body"><span class="lc-title">Mô hình C4 — Trực quan hoá kiến trúc phần mềm</span><span class="lc-sub">Trang chính thức hướng dẫn 4 tầng Context, Container, Component, Code giúp sơ đồ trong Design Doc luôn rõ ràng và không bị hiểu nhầm.</span></span>
</a>
<a class="link-card" href="https://grafana.com/docs/k6/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">📈</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Grafana k6</span><span class="lc-sub">Hướng dẫn cấu hình stages, checks và thresholds để kịch bản thử tải bắt đúng lỗi 429/5xx thay vì ăn mừng nhầm kết quả "nhanh giả".</span></span>
</a>
</div>
`,
      quiz: {
        "timeLimitSeconds": 720,
        "questions": [
          {
            "question": "A university registration portal averages 20 req/s over 24 hours, so the team sizes it for 25 req/s. At 08:00 opening, a 15-second spike hits at 300 req/s while the single server can serve 50 req/s and clients time out after 4 seconds. Because the FIFO queue is unbounded, almost every request waits past 4 seconds, times out at the browser, yet still burns server CPU. Without adding new servers yet, what is the FIRST fix to save useful throughput?|||Một cổng đăng ký học phần có trung bình 20 req/s cả ngày nên nhóm chỉ chuẩn bị cho 25 req/s. Lúc 08:00 mở cổng, lượt truy cập vọt lên 300 req/s trong 15 giây trong khi máy chủ chỉ xử lý tối đa 50 req/s và trình duyệt cắt timeout sau 4 giây. Do hàng đợi FIFO không giới hạn, hầu hết yêu cầu chờ quá 4 giây rồi bị trình duyệt huỷ, nhưng máy chủ vẫn tốn CPU xử lý. Chưa mua thêm máy chủ, đâu là cách sửa ĐẦU TIÊN để cứu thông lượng hữu ích?",
            "options": [
              "Raise the client timeout from 4 seconds to 60 seconds and keep the unbounded FIFO queue so every student eventually gets a response without seeing an error page.|||Tăng timeout phía trình duyệt từ 4 giây lên 60 giây và giữ nguyên hàng đợi FIFO không trần để mọi sinh viên cuối cùng đều nhận được kết quả mà không thấy trang báo lỗi.",
              "Cap the FIFO queue within the 4s timeout budget (at most ~150–200 requests for 50 req/s × 4s) and fail fast with HTTP 503 so accepted requests finish on time.|||Đặt trần hàng đợi FIFO trong hạn 4 giây (tối đa khoảng 150–200 yêu cầu với 50 req/s × 4 giây) và từ chối nhanh bằng HTTP 503 để các yêu cầu được nhận hoàn tất kịp hạn.",
              "Split the monolith into six microservices immediately because averaging 20 req/s over 24 hours proves a single backend process cannot survive registration spikes.|||Tách ngay khối nguyên khối (monolith) thành sáu microservices vì con số trung bình 20 req/s cả ngày đã chứng minh một tiến trình backend đơn lẻ không thể chịu cú sốc mở cổng.",
              "Place a second unbounded FIFO queue in front of the app server so all 4,500 burst requests wait safely in RAM instead of opening database connections right away.|||Đặt thêm một hàng đợi FIFO không trần thứ hai phía trước app server để toàn bộ 4.500 yêu cầu lúc đỉnh nằm chờ trong RAM thay vì mở kết nối ngay vào cơ sở dữ liệu."
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "B is right: at 50 req/s capacity and a 4-second client timeout, the server can finish at most 50 × 4 = 200 requests before a newly queued request expires. Bounding the queue inside that budget and shedding excess load early (HTTP 503 + Retry-After) prevents wasting CPU on already-abandoned requests. The most tempting wrong option is A: raising client timeout to 60s does not raise server capacity (still 50 req/s), and users still click Refresh, multiplying the queue collapse.|||B đúng: với công suất 50 req/s và timeout client 4 giây, máy chủ chỉ kịp xử lý tối đa 50 × 4 = 200 yêu cầu trước khi yêu cầu mới vào hàng đợi bị hết hạn. Đặt trần hàng đợi trong ngưỡng này và xả tải sớm (HTTP 503 + Retry-After) giúp mọi yêu cầu được nhận đều thành công thay vì đốt CPU cho yêu cầu khách đã bỏ cuộc. Phương án dễ chọn nhầm nhất là A: tăng timeout lên 60 giây không làm máy chủ nhanh hơn (vẫn 50 req/s), mà sinh viên vẫn bấm F5 liên tục khiến hàng đợi phình và sập dây chuyền."
          },
          {
            "question": "You review a Node.js + Express endpoint POST /api/bookings for LabFlow:\n\nconst existing = await db.findBooking(roomId, slotKey);\nif (existing) return res.status(409).json({ error: 'Taken' });\nconst row = await db.insertBooking({ roomId, slotKey, studentId });\nreturn res.status(201).json(row);\n\nTwo students click Book on LAB-201 at 07:00 simultaneously, and later a student on flaky campus Wi-Fi retries their own request after a dropped response. What fails here, and what is the production fix?|||Bạn duyệt đoạn mã Node.js + Express cho endpoint POST /api/bookings của LabFlow:\n\nconst existing = await db.findBooking(roomId, slotKey);\nif (existing) return res.status(409).json({ error: 'Taken' });\nconst row = await db.insertBooking({ roomId, slotKey, studentId });\nreturn res.status(201).json(row);\n\nHai sinh viên cùng bấm đặt phòng LAB-201 khung 07:00 cùng một mili-giây, và sau đó một sinh viên dùng Wi-Fi chập chờn gửi lại đúng yêu cầu vừa mất phản hồi. Đoạn mã này hỏng ở đâu và cách sửa chuẩn production là gì?",
            "options": [
              "Only the retry fails with HTTP 500 because Node.js is single-threaded and completes each HTTP handler atomically before starting the next; adding try/catch fixes both bugs cleanly.|||Chỉ lượt gửi lại bị lỗi HTTP 500 vì Node.js chạy đơn luồng nên luôn xử lý trọn vẹn từng HTTP handler trước khi nhận lượt tiếp theo; thêm khối try/catch là sửa gọn cả hai lỗi.",
              "Both requests trigger an event-loop deadlock; replacing await with Promise.all and tracking booked slots inside a Node.js Set in RAM stops duplicates without altering the DB schema.|||Cả hai yêu cầu sẽ gây deadlock trên vòng lặp sự kiện; đổi await sang Promise.all và giữ một Set khung giờ đã đặt trong RAM của Node.js là chặn được trùng mà không cần sửa schema CSDL.",
              "The second student silently overwrites the first student's row; placing a Redis cache with a 60-second TTL in front of findBooking ensures two students can never book the same slot.|||Sinh viên thứ hai sẽ âm thầm ghi đè dòng đặt của sinh viên thứ nhất; đặt thêm bộ đệm Redis có TTL 60 giây trước findBooking là đảm bảo hai sinh viên không bao giờ đặt trùng khung giờ.",
              "Both can pass await findBooking and double-book, and retries falsely get 409; enforce UNIQUE(room_id, slot_key) and UNIQUE(student_id, idempotency_key) with payload checks atomically.|||Cả hai cùng vượt qua await findBooking gây đặt trùng, còn lượt retry nhận nhầm 409; cần UNIQUE(room_id, slot_key) và UNIQUE(student_id, idempotency_key) kèm kiểm tham số nguyên tử."
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "D is right: every await in Node.js yields to the event loop (and production may run multiple instances), creating a TOCTOU race between SELECT and INSERT, while a retry of an already-committed booking hits existing and falsely gets 409. Enforcing UNIQUE(room_id, slot_key) stops double-booking at the database layer, and UNIQUE(student_id, idempotency_key) with payload comparison returns the original booking on retry (and 422 if the key is reused for a different room). The most tempting wrong option is A: Node.js being single-threaded does NOT serialize async I/O across await points.|||D đúng: mỗi lệnh await trong Node.js đều nhường quyền cho vòng lặp sự kiện (và production có thể chạy nhiều bản sao), tạo kẽ hở tranh chấp giữa SELECT và INSERT; đồng thời lượt gửi lại của sinh viên đã đặt thành công sẽ đụng nhánh if (existing) và nhận nhầm 409. Ràng buộc UNIQUE(room_id, slot_key) khoá chặt chống đặt trùng ngay trong CSDL, còn UNIQUE(student_id, idempotency_key) kèm đối chiếu tham số giúp trả lại kết quả cũ khi retry (và báo 422 nếu tái dùng khoá cho phòng khác). Phương án dễ chọn nhầm nhất là A: Node.js đơn luồng KHÔNG chạy tuần tự xuyên qua các điểm await I/O."
          },
          {
            "question": "A 2-person student team budgets $30/month for a study app (10,000 DAU). They reason: 'Our VPS is $15/month and one LLM API call costs $0.002, so we are well under budget.' After launch, the bill explodes past $300/month while VPS CPU stays below 15%. Based on Lesson 0.9 and cuongthai.com's real measurements, what is the MOST likely hidden cost driver and the right guardrail?|||Một nhóm sinh viên 2 người đặt ngân sách $30/tháng cho ứng dụng học tập (10.000 DAU). Nhóm tính nhẩm: 'VPS chỉ tốn $15/tháng và một lần gọi LLM lẻ giá $0,002 nên dư dả ngân sách.' Sau khi ra mắt, hoá đơn vọt qua $300/tháng dù CPU của VPS vẫn dưới 15%. Dựa trên Bài 0.9 và số đo thật từ cuongthai.com, đâu là nguyên nhân đội chi phí âm thầm khả dĩ NHẤT và chốt chặn đúng?",
            "options": [
              "Variable costs dominate: AI tool loops multiply hidden/reasoning tokens and S3 egress scales with traffic; switch to zero-egress R2, default background AI OFF, and add soft/hard daily caps.|||Chi phí biến đổi lấn át tiền máy: vòng lặp tool AI nhân token ẩn/reasoning_tokens và egress S3 tăng theo tải; cần dùng R2 miễn egress, tắt mặc định job AI nền và đặt trần tiền mềm/cứng.",
              "Idle PostgreSQL rows incur per-row hourly billing on a VPS even with zero queries; upgrading to a 16 GB RAM server and disabling automated database backups eliminates the unexpected monthly bill.|||Các dòng dữ liệu nằm yên trong PostgreSQL trên VPS vẫn bị tính phí theo giờ ngay cả khi không có truy vấn; nâng lên VPS 16 GB RAM và tắt sao lưu tự động sẽ triệt tiêu khoản phí phát sinh.",
              "Setting max_tokens on every LLM call is strictly enforced by all providers to cap monthly bills, so any $300 spike on a small stack must come from reverse-proxy nginx commercial licensing fees.|||Tham số max_tokens trong mỗi lệnh gọi LLM luôn được mọi nhà cung cấp tuân thủ tuyệt đối để khoá hoá đơn, nên khoản đội tiền $300 chắc chắn đến từ phí bản quyền thương mại của nginx.",
              "Docker Compose images trigger cloud egress charges every time a student loads the login page; moving image builds from a home PC directly onto the 6 GB VPS eliminates all variable bandwidth fees.|||Ảnh Docker Compose bị tính phí egress mỗi lần sinh viên mở trang đăng nhập; chuyển bước build ảnh từ máy nhà sang chạy trực tiếp trên VPS 6 GB sẽ xoá sạch mọi khoản phí băng thông biến đổi."
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "A is right: fixed VPS rent is small compared to variable costs (media egress on S3 vs zero-egress R2, plus AI agent loops wrapping thousands of hidden tokens per round and billing reasoning_tokens). Keeping background AI jobs OFF by default and enforcing two-tier daily caps (soft cap stops background jobs, hard cap stops all AI calls) prevents bill shock. The most tempting wrong option is C: cuongthai.com's real testing found a model that ignored max_tokens completely, and nginx is open-source — relying on max_tokens alone is not a billing guardrail.|||A đúng: tiền thuê VPS cố định rất nhỏ so với chi phí biến đổi (phí băng thông ra egress của S3 so với R2 miễn phí egress, cùng vòng lặp AI agent bọc thêm hàng nghìn token ẩn mỗi vòng và tính phí cả reasoning_tokens). Để job AI nền mặc định TẮT và áp trần tiền hai mức (mức mềm cắt job nền, mức cứng cắt toàn bộ) là cầu dao chống cháy túi. Phương án dễ chọn nhầm nhất là C: đo thật trên cuongthai.com từng gặp model phớt lờ hoàn toàn max_tokens nên chỉ đặt max_tokens không đủ làm chốt chặn tiền, còn nginx không tính phí bản quyền như vậy."
          },
          {
            "question": "Before starting a new LabFlow feature, you set up architecture diagrams and a local Docker Compose stack (nginx, Express, PostgreSQL, Redis, MinIO). Which setup follows the engineering practices from Lesson 0.1 and prevents incidents like cuongthai.com's 10/10/2026 test-data leak?|||Trước khi làm tính năng mới cho LabFlow, bạn chuẩn bị sơ đồ kiến trúc và cụm Docker Compose cục bộ (nginx, Express, PostgreSQL, Redis, MinIO). Cách bố trí nào tuân đúng chuẩn bộ đồ nghề ở Bài 0.1 và chặn được sự cố rò dữ liệu test như ngày 10/10/2026 của cuongthai.com?",
            "options": [
              "Export an Excalidraw PNG into Notion, delete the source file, hand-draw all TypeScript classes at C4 Level 4, and copy production .env (real R2 and SMTP keys) to localhost for realistic testing.|||Xuất ảnh PNG từ Excalidraw dán vào Notion rồi xoá tệp gốc, vẽ tay mọi lớp TypeScript ở C4 Tầng 4, và chép nguyên .env production (khoá R2 và SMTP thật) về laptop để test cho giống thật.",
              "Bind local Compose ports on 0.0.0.0 so classmates on campus Wi-Fi can inspect Redis and MinIO directly, and require every C4 Container box to map strictly one-to-one with a Docker container only.|||Mở cổng Compose trên địa chỉ 0.0.0.0 để bạn cùng lớp trên Wi-Fi trường vào xem thẳng Redis và MinIO, đồng thời quy định mỗi hộp C4 Container chỉ được ánh xạ đúng một Docker container.",
              "Commit C4 Level 1–2 diagrams as Mermaid text in Git beside the Design Doc, bind local ports to 127.0.0.1, emulate R2 with MinIO, and enforce a startup sandbox guard blocking prod bucket/SMTP keys.|||Lưu sơ đồ C4 Tầng 1–2 dạng Mermaid trong Git cạnh Design Doc, gắn cổng cục bộ vào 127.0.0.1, giả lập R2 bằng MinIO và bật chốt hộp cát (sandbox guard) lúc khởi động chặn khoá prod.",
              "Skip diagrams until after launch, point the local API to a /test subfolder inside the real production R2 bucket, and rely on a weekly reminder checklist for developers to delete stray test files.|||Bỏ qua sơ đồ tới khi ra mắt xong, trỏ API cục bộ vào thư mục con /test trong chính bucket R2 production thật, và dựa vào danh sách nhắc việc hằng tuần để lập trình viên tự xoá tệp rác."
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "C is right: Mermaid in Git keeps C4 Level 1–2 diagrams versioned and reviewable in PRs; binding ports to 127.0.0.1 avoids exposing dev services on public Wi-Fi; and an automated startup sandbox guard prevents human mistakes like cuongthai.com's 10/10/2026 incident (98 test files uploaded to production R2 and real report emails sent out). The most tempting wrong option is D: relying on human memory or a subfolder inside the production bucket still lets automated tests pollute production.|||C đúng: lưu Mermaid trong Git giúp sơ đồ C4 Tầng 1–2 luôn được cập nhật cùng PR; gắn cổng 127.0.0.1 tránh lộ dịch vụ dev trên Wi-Fi công cộng; và chốt hộp cát tự động lúc khởi động chặn sai sót con người như vụ 10/10/2026 trên cuongthai.com (98 tệp rác rơi vào bucket R2 production và gửi nhầm email báo cáo thật). Phương án dễ chọn nhầm nhất là D: đặt thư mục /test trong chính bucket production và trông chờ trí nhớ con người vẫn để test tự động làm bẩn môi trường thật."
          },
          {
            "question": "You run a local k6 load test with 10 virtual users (VUs = 10, sleep = 0) and see this summary:\n\nthroughput: 2,565 req/s | p95: 4.0 ms | HTTP 200: 2.8% | HTTP 429: 97.2%\n\nA teammate says: '2,565 req/s at 4 ms p95 — our PostgreSQL database is blazingly fast!' What is actually happening, and what must you fix?|||Bạn chạy bài thử tải k6 cục bộ với 10 người dùng ảo (VUs = 10, sleep = 0) và nhận bản tóm tắt:\n\nthroughput: 2,565 req/s | p95: 4.0 ms | HTTP 200: 2.8% | HTTP 429: 97.2%\n\nMột bạn cùng nhóm reo lên: '2.565 req/s mà p95 chỉ 4 ms — PostgreSQL của nhóm mình nhanh khủng khiếp!' Chuyện gì đang thật sự xảy ra và bạn phải sửa gì?",
            "options": [
              "It is a 'fake fast' run: the rate limiter rejects 97.2% of calls in 4 ms with HTTP 429 before they ever reach PostgreSQL; add k6 status checks/thresholds and inspect HTTP codes first.|||Đây là kết quả 'nhanh giả': rate limiter đang chặn 97,2% lượt gọi trong 4 ms bằng HTTP 429 trước khi chạm tới PostgreSQL; cần thêm checks/thresholds mã 200 trong k6 và soi mã HTTP trước.",
              "The test accurately proves PostgreSQL handles 2,565 writes/s under load; HTTP 429 simply indicates that nginx gzip-compressed the JSON payloads to save loopback network bandwidth.|||Bài đo chứng minh chính xác PostgreSQL chịu được 2.565 lượt ghi/giây; mã HTTP 429 chỉ báo hiệu nginx đã nén gzip các phản hồi JSON để tiết kiệm băng thông trên giao diện loopback.",
              "Throughput is artificially capped because sleep = 0 starved the virtual users; raising VUs from 10 to 1,000 while keeping the exact same script will turn the HTTP 429 calls into HTTP 200.|||Thông lượng bị kìm thấp giả tạo vì đặt sleep = 0 làm các người dùng ảo bị nghẽn; tăng VUs từ 10 lên 1.000 với đúng kịch bản đó sẽ chuyển các phản hồi HTTP 429 thành HTTP 200.",
              "This log signature confirms a noisy-neighbor CPU process is running in the background, because rate-limit middleware always pushes p95 response latency above 1,000 ms when rejecting traffic.|||Dấu hiệu log này khẳng định có tiến trình chạy chồng (noisy neighbor) đang chiếm CPU ở nền, vì middleware rate limit luôn kéo độ trễ p95 vọt lên trên 1.000 ms mỗi khi từ chối lưu lượng."
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "A is right: rejecting a request at the edge/rate-limiter middleware with HTTP 429 takes only a few milliseconds and skips PostgreSQL completely, which artificially inflates throughput and makes p95 look tiny. Always pair latency thresholds with HTTP status checks and failure-rate thresholds in k6. The most tempting wrong option is D: a noisy-neighbor process slows down latency (e.g., p99 spiking past 1,000 ms) rather than producing ultra-fast 4 ms HTTP 429 rejections.|||A đúng: từ chối yêu cầu ngay ở tầng rate limiter bằng HTTP 429 chỉ mất vài mili-giây và bỏ qua hoàn toàn PostgreSQL, khiến thông lượng bị thổi phồng và p95 trông cực đẹp. Luôn phải ghép ngưỡng độ trễ với kiểm tra mã HTTP và ngưỡng tỉ lệ lỗi trong k6. Phương án dễ chọn nhầm nhất là D: tiến trình chạy chồng (noisy neighbor) làm độ trễ tăng vọt (ví dụ p99 vượt 1.000 ms) chứ không tạo ra hàng loạt phản hồi HTTP 429 nhanh 4 ms."
          },
          {
            "question": "An API endpoint has an SLO of '99% of requests finish under 100 ms'. Across 1,500,000 rows, 98% of traffic hits an indexed lookup (~1 ms), while 2% runs an unindexed LIKE '%keyword%' full table scan (~280–380 ms). Your dashboard reports: avg = 8 ms | p50 = 1 ms | p95 = 4 ms | p99 = 350 ms. Which conclusion is accurate?|||Một API đặt SLO là '99% yêu cầu hoàn tất dưới 100 ms'. Trên bảng 1,5 triệu dòng, 98% lưu lượng dùng truy vấn có chỉ mục (~1 ms), còn 2% chạy truy vấn LIKE '%keyword%' không có chỉ mục phải quét toàn bảng (~280–380 ms). Bảng đo hiển thị: avg = 8 ms | p50 = 1 ms | p95 = 4 ms | p99 = 350 ms. Kết luận nào dưới đây là chính xác?",
            "options": [
              "The endpoint passes its SLO with a wide safety margin because both the average (8 ms) and p95 (4 ms) sit far below 100 ms, so the remaining 2% slow tail can safely be ignored.|||API này đạt SLO rất dư dả vì cả trung bình (8 ms) lẫn p95 (4 ms) đều thấp hơn rất xa mốc 100 ms, nên nhóm đuôi chậm 2% còn lại hoàn toàn có thể bỏ qua.",
              "The telemetry script must contain a math bug because avg can never exceed p95 in latency metrics; once you fix the percentile aggregator, p99 will drop below 10 ms automatically.|||Script đo chắc chắn bị lỗi công thức vì giá trị trung bình (avg) không bao giờ được lớn hơn p95; chỉ cần sửa hàm tính phân vị là p99 sẽ tự tụt xuống dưới 10 ms.",
              "The endpoint FAILS its 99% SLO because 2% exceed 100 ms (SLI = 98%); avg and p95 hide tail latency, so track p99 per flow and fix or isolate the unindexed 2% path.|||API này TRƯỢT SLO 99% vì 2% vượt 100 ms (SLI = 98%); cả avg lẫn p95 đều giấu độ trễ đuôi, nên cần đo p99 theo từng luồng và tối ưu hoặc tách nhánh 2% chậm.",
              "Switching the slow 2% endpoint's response body from JSON to plain text will eliminate the 350 ms tail latency right away without adding a database index or changing the SQL query plan.|||Chỉ cần đổi phần thân phản hồi của nhánh 2% chậm từ JSON sang văn bản thuần (plain text) là xoá sạch độ trễ đuôi 350 ms mà không cần thêm chỉ mục hay đổi kế hoạch SQL."
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "C is right: an SLO of 99% under 100 ms means at most 1% may exceed 100 ms (equivalently p99 <= 100 ms). Here 2% are slow, so SLI = 98% < 99% and p99 = 350 ms fails the target even though p50 (1 ms), p95 (4 ms), and avg (8 ms) look spotless. The most tempting wrong option is B: with heavy-tailed distributions (2% very slow queries), avg CAN easily exceed p95 — the exact pattern measured in Lesson 0.2 Demo 2.|||C đúng: SLO 99% dưới 100 ms nghĩa là tối đa chỉ 1% yêu cầu được vượt 100 ms (tương đương p99 <= 100 ms). Ở đây có 2% bị chậm nên SLI chỉ đạt 98% < 99% và p99 = 350 ms trượt mục tiêu dù p50 (1 ms), p95 (4 ms) và avg (8 ms) nhìn rất đẹp. Phương án dễ chọn nhầm nhất là B: với phân bố có đuôi dài (2% truy vấn rất chậm), giá trị trung bình hoàn toàn CÓ THỂ lớn hơn p95 — đúng như số đo thật ở Demo 2 Bài 0.2."
          },
          {
            "question": "A product owner asks a 2-person team running one $20 VPS behind Cloudflare to commit to: (1) 99.99% monthly availability, (2) RPO = 0 for all data, and (3) a synchronous HTTP endpoint returning an AI report that takes up to 150 seconds. Which design-review comment catches ALL THREE flaws accurately?|||Một quản lý sản phẩm yêu cầu nhóm 2 người chạy trên một VPS $20 sau Cloudflare phải cam kết: (1) tính sẵn sàng 99,99%/tháng, (2) RPO = 0 cho mọi dữ liệu, và (3) một API HTTP đồng bộ chờ chạy báo cáo AI mất tới 150 giây rồi mới trả kết quả. Nhận xét review thiết kế nào bắt trúng CẢ BA lỗ hổng?",
            "options": [
              "99.99% gives 43.2 minutes of downtime per 30 days so one VPS easily fits, RPO = 0 is satisfied by a daily midnight pg_dump cron job, and Cloudflare waits indefinitely for HTTP responses when keep-alive is turned on.|||99,99% cho phép 43,2 phút chết mỗi 30 ngày nên một VPS dư sức đáp ứng, RPO = 0 chỉ cần chạy cron pg_dump lúc nửa đêm mỗi ngày, và Cloudflare sẽ chờ vô hạn nếu bật HTTP keep-alive trên máy chủ.",
              "Availability and Durability measure the exact same thing, so hitting 99.99% monthly uptime automatically guarantees RPO = 0 for PostgreSQL; only the 150-second AI report needs a faster VPS CPU to pass cleanly.|||Availability và Durability đo cùng một đại lượng nên đạt 99,99% thời gian sống hằng tháng sẽ tự đảm bảo RPO = 0 cho PostgreSQL; chỉ riêng báo cáo AI 150 giây cần nâng CPU VPS mạnh hơn để chạy kịp.",
              "99.99% is straightforward on one VPS once you add a local Redis cache, RPO = 0 is built in for free whenever you attach Cloudflare R2, and returning HTTP 200 after 150s works fine if nginx proxy_read_timeout is 180s.|||99,99% rất dễ đạt trên một VPS khi gắn thêm Redis cục bộ, RPO = 0 được miễn phí sẵn nhờ Cloudflare R2, và trả HTTP 200 sau 150 giây vẫn chạy ổn miễn là chỉnh proxy_read_timeout của nginx lên 180 giây.",
              "99.99% allows just 4.32 min/30 days (blown by one 7-min 502 deploy bug), RPO = 0 means zero data loss (Durability, needing costly sync replication), and Cloudflare cuts ~100–125s requests (524) so use 202 + async/stream.|||99,99% chỉ còn 4,32 phút/30 ngày (vỡ ngay bởi một vụ 502 kéo dài 7 phút), RPO = 0 là mất dữ liệu bằng 0 (Durability, cần nhân bản đồng bộ đắt đỏ), còn Cloudflare cắt sau ~100–125s (524) nên phải dùng 202/stream."
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "D is right: 30 days = 43,200 minutes, so 99.99% leaves only 4.32 minutes/month (43.2 minutes is 99.9%, not 99.99%); RPO belongs to Durability (zero data loss cannot be met by a daily backup); and Cloudflare cuts long requests around 100–125s with HTTP 524 regardless of nginx timeout. The most tempting wrong option is C: raising nginx proxy_read_timeout to 180s cannot stop Cloudflare in front of nginx from returning 524 around 100–125s.|||D đúng: 30 ngày = 43.200 phút nên 99,99% chỉ còn 4,32 phút chết/tháng (43,2 phút là của 99,9%, không phải 99,99%); RPO thuộc về độ bền dữ liệu Durability (không thể đạt RPO = 0 bằng bản sao lưu hằng ngày); và Cloudflare cắt request lâu khoảng 100–125 giây trả lỗi 524 bất kể timeout của nginx. Phương án dễ chọn nhầm nhất là C: tăng proxy_read_timeout ở nginx lên 180 giây không ngăn được Cloudflare đứng phía trước cắt kết nối bằng lỗi 524."
          },
          {
            "question": "In a Lab 0-style audit (campus PDF printing kiosk), peak traffic is tiny (~3 req/s, L ≈ 1.2 concurrent requests), so one 6 GB VPS easily handles API CPU. Yet 8,000 PDFs/day × 5 MB are uploaded and downloaded, lockers are reused after each print job finishes, and printer workers occasionally crash mid-job. Which trio of design decisions prevents the real failures taught across Chapter 0?|||Trong một bài kiểm toán kiểu Lab 0 (ki-ốt in PDF trong trường), lưu lượng đỉnh rất nhỏ (~3 req/s, L ≈ 1,2 yêu cầu đồng thời) nên một VPS 6 GB dư sức xử lý CPU của API. Tuy nhiên mỗi ngày có 8.000 tệp PDF × 5 MB được tải lên và tải xuống, ngăn tủ lấy tài liệu được tái sử dụng sau khi xong việc, và worker máy in thỉnh thoảng treo giữa chừng. Bộ ba quyết định thiết kế nào chặn đúng các lỗi thật đã học suốt Chương 0?",
            "options": [
              "Move immediately to a 5-node Kubernetes cluster for the 3 req/s API load, retain every student PDF forever on S3 for audit convenience, and place a plain UNIQUE(locker_id) constraint so each locker is locked to one row permanently.|||Chuyển ngay lên cụm Kubernetes 5 nút cho tải 3 req/s, giữ vĩnh viễn mọi tệp PDF trên S3 để tiện kiểm tra về sau, và đặt ràng buộc UNIQUE(locker_id) thường khoá cứng mỗi ngăn tủ chỉ dùng một lần duy nhất.",
              "Use presigned uploads to zero-egress R2 with a 7–30 day deletion lifecycle, enforce a partial unique index WHERE status = 'HELD' for safe locker reuse, and guard jobs with timed lease + heartbeat + periodic sweeper (like CT Work).|||Dùng presigned upload lên R2 miễn egress kèm xoá tệp sau 7–30 ngày, đặt partial unique index WHERE status = 'HELD' để tái dùng ngăn tủ không trùng, và bảo vệ job bằng lease + heartbeat + bộ quét định kỳ (như CT Work).",
              "Stream every 5 MB PDF through Express into PostgreSQL BYTEA columns to simplify backups, rely on if (!busy) checks in Node.js before assigning lockers, and leave crashed printer jobs in IN_PROGRESS until an admin restarts the DB.|||Đẩy mọi tệp PDF 5 MB qua Express vào cột BYTEA của PostgreSQL cho dễ sao lưu, dựa vào kiểm tra if (!busy) trong Node.js trước khi gán ngăn tủ, và để job máy in bị treo ở trạng thái IN_PROGRESS tới khi admin khởi động lại DB.",
              "Lower the availability SLO to 90% so failed student uploads are acceptable, remove Idempotency-Key handling to save PostgreSQL RAM, and ignore egress fees completely because 3 req/s guarantees monthly bandwidth cost stays near zero.|||Hạ SLO tính sẵn sàng xuống 90% để chấp nhận lượt tải lên lỗi, bỏ kiểm tra Idempotency-Key nhằm tiết kiệm RAM cho PostgreSQL, và bỏ qua phí egress vì tải 3 req/s luôn đồng nghĩa tiền băng thông hằng tháng gần bằng không."
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "B is right: even at ~3 req/s, 8,000 PDFs × 5 MB/day produces ~39.1 GB/day — without a retention lifecycle and zero-egress R2, storage and S3 egress blow past a small budget; a partial unique index on WHERE status = 'HELD' prevents double-booking active holds while letting completed lockers be reused; and lease + heartbeat + periodic sweeper recovers zombie jobs when a worker crashes. The most tempting wrong option is A: Kubernetes over-engineers 3 req/s, keeping PDFs forever on S3 blows the budget, and plain UNIQUE(locker_id) breaks locker reuse after the first job.|||B đúng: dù chỉ ~3 req/s, 8.000 PDF × 5 MB/ngày vẫn sinh khoảng 39,1 GB/ngày — thiếu quy tắc xoá tệp cũ và kho zero-egress R2 sẽ làm vỡ ngân sách lưu trữ và egress S3; partial unique index theo WHERE status = 'HELD' vừa chặn đặt trùng ngăn đang giữ vừa cho phép tái sử dụng sau khi hoàn tất; còn lease + heartbeat + bộ quét định kỳ giúp giải cứu việc bị treo (zombie) khi worker chết giữa chừng. Phương án dễ chọn nhầm nhất là A: dùng Kubernetes cho 3 req/s là vẽ quá tay, lưu PDF vĩnh viễn trên S3 làm nổ hoá đơn, và UNIQUE(locker_id) thường làm ngăn tủ không thể tái sử dụng sau lần đầu."
          }
        ]
      },
    },
  ],
};
